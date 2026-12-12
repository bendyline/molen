import type * as THREE from 'three';
import type { ScreenSpaceLod } from './screen-space-lod';

interface LightingCell {
  lod: ScreenSpaceLod;
  build(): THREE.Mesh[] | undefined;
  lights?: THREE.Mesh[] | undefined;
}

export interface BuildingDetailStats {
  pressured: boolean;
  windowCells: number;
  litCells: number;
  built: number;
  released: number;
}

/**
 * Keeps memory counters current as window lights come and go, without walking everything the
 * host holds around them again: a streaming host's `trackObjects`.
 */
export interface BuildingDetailAllocations {
  trackObjects(
    owner: THREE.Object3D,
    change: { attached?: readonly THREE.Object3D[]; detached?: readonly THREE.Object3D[] },
  ): boolean;
}

export interface BuildingDetailBudgetOptions {
  /**
   * When a cell's window lights exist (default `'night'`). `'night'`: built only after dark, for
   * cells on show, one cell a frame nearest the camera first, and let go in daylight and when
   * the cell leaves the screen; for a device short of memory. `'always'`: built with the cell, as
   * a view with no budget builds them, and let go only under memory pressure.
   */
  lights?: 'night' | 'always';
}

/** What `BuildingDetailBudget.update` may be told besides the pressure and the night. */
export interface BuildingDetailUpdate {
  /** The camera's world position: lights are built nearest it first. */
  camera?: { readonly x: number; readonly y: number; readonly z: number };
  /** Counts the lights' buffers as they come and go (a streaming host's `trackObjects`). */
  allocations?: BuildingDetailAllocations;
}

/** Cells looked at a frame, in each of the two passes. */
const VISITS = 24;
/** Lights let go a frame at most. */
const RELEASES = 4;
/** Least time between two orderings of the cells by distance, ms. */
const REORDER_MS = 1000;
/** Squared meters the camera moves before the cells are ordered again. */
const REORDER_MOVE_SQ = 80 * 80;

/**
 * One controller per view. Keep the structural building and its interaction geometry
 * throughout. Only the emitted-light overlay owns disposable extra buffers.
 *
 * Under memory pressure (the displayed share of the budget at 0.9 for 250 ms; back below 0.7
 * for 2 s ends it) distant facades hand over to coarser levels sooner (screen-space-lod.ts) and
 * cells not drawn at their finest level let their lights go, to be built again, nearest the
 * camera first, when it ends.
 */
export class BuildingDetailBudget {
  private readonly cells = new Set<LightingCell>();
  /** Where the release pass goes on from, through `cells`. */
  private cursor: IterableIterator<LightingCell> | undefined;
  /** The cells by distance from the camera when last ordered, and where the build pass is. */
  private order: LightingCell[] = [];
  private next = 0;
  private orderedAt = Number.NEGATIVE_INFINITY;
  private orderedFrom: { x: number; y: number; z: number } | undefined;
  /** Cells registered since the last ordering. */
  private arrived = false;
  private readonly changed = new Set<THREE.Object3D>();
  private readonly mode: 'night' | 'always';
  private transition: number | undefined;
  private limited = false;
  private lit = 0;
  private built = 0;
  private released = 0;

  constructor(options: BuildingDetailBudgetOptions = {}) {
    this.mode = options.lights ?? 'night';
  }

  get pressured(): boolean {
    return this.limited;
  }

  stats(): BuildingDetailStats {
    return {
      pressured: this.limited,
      windowCells: this.cells.size,
      litCells: this.lit,
      built: this.built,
      released: this.released,
    };
  }

  /** The base geometry owns this registration. Its usual teardown disposes attached
   * overlays in the same traversal, so never unlink children during that traversal.
   * With `lights: 'always'` the lights are built here, before the cell joins the scene. */
  register(lod: ScreenSpaceLod, owner: THREE.BufferGeometry, build: LightingCell['build']): void {
    const cell: LightingCell = { lod, build };
    if (this.mode === 'always') {
      cell.lights = build();
      // No illuminated panes at this address.
      if (cell.lights === undefined) return;
      this.lit++;
    }
    this.cells.add(cell);
    this.arrived = true;
    const remove = (): void => {
      owner.removeEventListener('dispose', remove);
      if (!this.cells.delete(cell)) return;
      this.changed.delete(lod);
      if (!this.cells.size) {
        this.cursor = undefined;
        this.order = [];
        this.next = 0;
      }
      if (cell.lights) this.lit--;
    };
    owner.addEventListener('dispose', remove);
  }

  /**
   * Sample once per frame. Returns the cells whose lights changed and that `context.allocations`
   * could not count (all of them without it): pass them to the stream's `refreshMemoryUsage`.
   * The set is borrowed until the next update. Bounded passes give every resident cell a turn
   * without a scene walk: one lets go of lights no longer wanted, at most four a frame; the
   * other, in a frame that let none go, builds one cell's, the nearest the camera that wants them.
   */
  update(
    ratio: number,
    night: number,
    now: number,
    root: THREE.Object3D,
    context: BuildingDetailUpdate = {},
  ): ReadonlySet<THREE.Object3D> {
    this.changed.clear();
    if (this.limited ? ratio < 0.7 : ratio >= 0.9) {
      this.transition ??= now;
      if (now - this.transition >= (this.limited ? 2000 : 250)) {
        this.limited = !this.limited;
        this.transition = undefined;
      }
    } else this.transition = undefined;
    if (!this.cells.size) return this.changed;
    const dark = this.mode === 'always' || night > 0;
    const { allocations } = context;
    // Lights kept by every cell unless memory is short: nothing to let go of.
    if (this.lit > 0 && (this.mode === 'night' || this.limited)) {
      let visits = 0;
      let releases = 0;
      this.cursor ??= this.cells.values();
      while (visits < VISITS && releases < RELEASES) {
        const step = this.cursor.next();
        if (step.done) {
          this.cursor = undefined;
          break;
        }
        const cell = step.value;
        if (!cell.lights) continue;
        visits++;
        const shown = this.shown(cell, root);
        if (shown === undefined || this.keeps(cell, shown, dark)) continue;
        this.release(cell, allocations);
        releases++;
      }
      // Never a construction alongside a release.
      if (releases > 0) return this.changed;
    }
    if (!dark || this.lit >= this.cells.size) return this.changed;
    this.reorder(now, context.camera);
    for (let visits = 0; this.next < this.order.length && visits < VISITS; ) {
      const cell = this.order[this.next] as LightingCell;
      this.next++;
      if (cell.lights || !this.cells.has(cell)) continue;
      visits++;
      const shown = this.shown(cell, root);
      if (shown !== true || !this.wants(cell)) continue;
      cell.lights = cell.build();
      if (cell.lights === undefined) {
        // No illuminated panes at this address.
        this.cells.delete(cell);
        break;
      }
      this.lit++;
      this.built++;
      if (allocations?.trackObjects(cell.lod, { attached: cell.lights }) !== true)
        this.changed.add(cell.lod);
      break; // At most one construction per frame.
    }
    return this.changed;
  }

  /**
   * Whether the cell is on show (in the scene, every ancestor visible), or undefined while it is
   * mid-fade on show: its level is changing hands, so neither pass touches it yet.
   */
  private shown(cell: LightingCell, root: THREE.Object3D): boolean | undefined {
    const { lod } = cell;
    // Detached groups can retain their parent pointer while hidden.
    let cursor: THREE.Object3D | null = lod;
    while (cursor && cursor !== root && cursor.visible) cursor = cursor.parent;
    const shown = cursor === root;
    if (lod.fading) {
      if (shown) return undefined;
      // A detached group has no more camera updates to finish its fade.
      lod.cancelFade();
    }
    return shown;
  }

  /** Whether a lit cell keeps its lights. */
  private keeps(cell: LightingCell, shown: boolean, dark: boolean): boolean {
    // Out of pressure every cell keeps them: a hidden cell's come back on show with it.
    if (this.mode === 'always') return !this.limited || (shown && this.finest(cell));
    return dark && shown && this.wants(cell);
  }

  /** Whether a cell on show wants lights built (after dark, for `'night'`). */
  private wants(cell: LightingCell): boolean {
    return !this.limited || this.finest(cell);
  }

  private finest(cell: LightingCell): boolean {
    return cell.lod.getCurrentLevel() === 0;
  }

  private release(cell: LightingCell, allocations: BuildingDetailAllocations | undefined): void {
    const lights = cell.lights as THREE.Mesh[];
    // Counted out while the cell still holds them; their buffers are theirs alone.
    if (allocations?.trackObjects(cell.lod, { detached: lights }) !== true)
      this.changed.add(cell.lod);
    for (const mesh of lights) mesh.removeFromParent();
    // The levels' light meshes share one geometry.
    lights[0]?.geometry.dispose();
    cell.lights = undefined;
    this.lit--;
    this.released++;
  }

  /**
   * Order the cells nearest the camera first: when the last order has been gone through, or
   * at most once a second while cells arrive or the camera moves. Without a camera, in the
   * order the cells arrived.
   */
  private reorder(now: number, camera: BuildingDetailUpdate['camera']): void {
    const done = this.next >= this.order.length;
    const moved =
      camera !== undefined &&
      (this.orderedFrom === undefined ||
        (camera.x - this.orderedFrom.x) ** 2 +
          (camera.y - this.orderedFrom.y) ** 2 +
          (camera.z - this.orderedFrom.z) ** 2 >
          REORDER_MOVE_SQ);
    if (!done && !(now - this.orderedAt >= REORDER_MS && (this.arrived || moved))) return;
    if (done && now - this.orderedAt < REORDER_MS / 4) return;
    this.order = [];
    for (const cell of this.cells) if (!cell.lights) this.order.push(cell);
    if (camera !== undefined) {
      const distance = new Map<LightingCell, number>();
      for (const cell of this.order) {
        // The world matrix the last render left; a hidden cell's is stale, and passed over.
        const m = cell.lod.matrixWorld.elements;
        distance.set(
          cell,
          ((m[12] as number) - camera.x) ** 2 +
            ((m[13] as number) - camera.y) ** 2 +
            ((m[14] as number) - camera.z) ** 2,
        );
      }
      this.order.sort((a, b) => (distance.get(a) as number) - (distance.get(b) as number));
      this.orderedFrom = { x: camera.x, y: camera.y, z: camera.z };
    }
    this.next = 0;
    this.orderedAt = now;
    this.arrived = false;
  }
}
