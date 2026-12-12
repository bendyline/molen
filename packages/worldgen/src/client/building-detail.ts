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

/** One controller per constrained view. Keep the structural building and its interaction
 * geometry throughout. Only the emitted-light overlay owns disposable extra buffers. */
export class BuildingDetailBudget {
  private readonly cells = new Set<LightingCell>();
  private cursor: IterableIterator<LightingCell> | undefined;
  private readonly changed = new Set<THREE.Object3D>();
  private transition: number | undefined;
  private limited = false;
  private lit = 0;
  private built = 0;
  private released = 0;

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
   * overlays in the same traversal, so never unlink children during that traversal. */
  register(lod: ScreenSpaceLod, owner: THREE.BufferGeometry, build: LightingCell['build']): void {
    const cell: LightingCell = { lod, build };
    this.cells.add(cell);
    const remove = (): void => {
      owner.removeEventListener('dispose', remove);
      this.cells.delete(cell);
      this.changed.delete(lod);
      if (!this.cells.size) this.cursor = undefined;
      if (cell.lights) this.lit--;
    };
    owner.addEventListener('dispose', remove);
  }

  /** Sample once per frame. The changed set is borrowed until the next update. A
   * bounded round robin gives every resident cell a turn without a scene walk. */
  update(
    ratio: number,
    night: number,
    now: number,
    root: THREE.Object3D,
  ): ReadonlySet<THREE.Object3D> {
    this.changed.clear();
    if (this.limited ? ratio < 0.7 : ratio >= 0.9) {
      this.transition ??= now;
      if (now - this.transition >= (this.limited ? 2000 : 250)) {
        this.limited = !this.limited;
        this.transition = undefined;
      }
    } else this.transition = undefined;
    if (!this.cells.size || (night <= 0 && !this.lit)) return this.changed;
    this.cursor ??= this.cells.values();
    for (let i = 0; i < 24; i++) {
      const step = this.cursor.next();
      if (step.done) {
        this.cursor = undefined;
        break;
      }
      const cell = step.value;
      const { lod, lights } = cell;
      // Detached groups can retain their parent pointer while hidden.
      let cursor: THREE.Object3D | null = lod;
      while (cursor && cursor !== root && cursor.visible) cursor = cursor.parent;
      if (lod.fading) {
        if (cursor === root) continue;
        // A detached group has no more camera updates to finish its fade.
        lod.cancelFade();
      }
      const wanted = night > 0 && cursor === root && (!this.limited || lod.getCurrentLevel() === 0);
      if (lights && !wanted) {
        for (const mesh of lights) mesh.removeFromParent();
        lights[0]?.geometry.dispose();
        cell.lights = undefined;
        this.lit--;
        this.released++;
        this.changed.add(lod);
        if (this.changed.size >= 4) break;
      } else if (!lights && wanted && this.changed.size === 0) {
        cell.lights = cell.build();
        if (cell.lights) {
          this.lit++;
          this.built++;
          this.changed.add(lod);
        } else this.cells.delete(cell); // No illuminated panes at this address.
        break; // At most one construction per frame, never alongside a release.
      }
    }
    return this.changed;
  }
}
