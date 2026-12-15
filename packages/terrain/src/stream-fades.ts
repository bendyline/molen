/**
 * Screen-door fades for a terrain stream's tile layers: detail changing hands between levels, and
 * layers arriving or leaving, dissolve over a few hundred milliseconds instead of popping.
 *
 * The pyramid stream decides which tiles' layers are on screen in each visibility pass; this
 * applies the changes. A pass's changes fade together, from one start: the layers leaving keep
 * drawing as they fade out and the layers arriving fade in, through complementary screen-door
 * twins of their materials (molen-client's `LodFade`), so a parent tile's buildings and the
 * buildings of the four tiles replacing it share every pixel between them and never show both or
 * neither. A tile whose layer is fading out stays on screen (`lingers`) until the fade ends.
 *
 * Independent changes can fade separately. A parent and its replacements in the same layer
 * stay together. A family fades only when all its objects can fade now (`lodFadeReady`,
 * which starts building the twins it lacks; `warm` starts them as soon as a layer is prepared);
 * otherwise its changes apply at once, as without fades. Meshes that can never fade (added to a
 * layer after it was prepared, with a program no twin was built for) do not hold a pass back:
 * they draw whole through its fade. A layer fading one way and wanted the other way cuts its fade: one fading out shows
 * again whole, one fading in goes at once.
 *
 * Related: pyramid-stream.ts (the visibility passes and `updateTransitions`, which calls `step`),
 * molen-client's three/lod-fade.ts (the twins and the shader test), docs-src/guide/terrain.md.
 * Gotcha: a ground cover (`TERRAIN_COVERS_GROUND`) fading in onto bare ground must not hide the
 * bare surface under it yet, or the pixels it leaves are holes; the stream asks `fadingIn` before
 * masking it. One taking over from covers fading out (`leavingWith`) must hide it at once: the
 * leaving covers draw those pixels, and the bare surface, at its own heights, would stand in front
 * of them wherever its ground rises above theirs.
 */
import {
  LodFade,
  lodFadeReady,
  markLodFadeVariants,
  RENDER_MATRICES_STALE,
} from '@bendyline/molen-client/instancing';
import type * as THREE from 'three';
import {
  type TerrainPyramidTileAddress,
  terrainPyramidAncestor,
  terrainPyramidTileKey,
} from './pyramid-types';

interface Change {
  layer: string | undefined;
  address: TerrainPyramidTileAddress | undefined;
  object: THREE.Object3D;
  visible: boolean;
  key: string;
  /** The tile's root, a render group whose kept draw list must be walked again. */
  root: THREE.Object3D;
}

/**
 * A layer replacing a parent shares its pixel mask with every changed descendant,
 * including when the view skipped a level. Find the highest changed ancestor
 * rather than splitting by the arriving tile or scanning every pair of changes.
 */
function families(changes: Change[]): Change[][] {
  const index = new Map<string, Change>();
  for (const c of changes) if (c.address) index.set(`${c.key}:${c.layer}`, c);
  const groups = new Map<Change | undefined, Change[]>();
  for (const c of changes) {
    let root: Change | undefined;
    if (c.address) {
      root = c;
      for (let level = c.address.level - 1; level >= 0; level--) {
        const ancestor = terrainPyramidTileKey(terrainPyramidAncestor(c.address, level));
        root = index.get(`${ancestor}:${c.layer}`) ?? root;
      }
    }
    const family = groups.get(root);
    if (family) family.push(c);
    else groups.set(root, [c]);
  }
  // Spend limited slots on actual replacements, then arrivals, then departures.
  const priority = (group: Change[]) => (group.length > 1 ? 2 : Number(group[0]?.visible));
  return [...groups.values()].sort((a, b) => priority(b) - priority(a));
}

interface Active {
  fade: LodFade;
  key: string;
  root: THREE.Object3D;
}

export class TerrainLayerFades {
  private readonly active = new Map<THREE.Object3D, Active>();
  /** Objects fading out, by tile key. */
  private readonly leaving = new Map<string, number>();
  /** Objects each fade still draws: a fade left with none gives its twins back. */
  private readonly members = new Map<LodFade, Set<THREE.Object3D>>();
  /**
   * A pass's fade in and fade out, each keyed to the other: started together over the same
   * length, their screen doors are complementary, sharing no pixel and leaving none.
   */
  private readonly partners = new Map<LodFade, LodFade>();
  private pending: Change[] = [];

  constructor(
    readonly durationMs: number,
    readonly capacity: number = Infinity,
    readonly tileCapacity: number = Infinity,
  ) {}

  /** Whether fades are on at all. */
  get enabled(): boolean {
    return this.durationMs > 0 && this.capacity > 0 && this.tileCapacity > 0;
  }

  /** Layers drawn by a fade now. */
  get size(): number {
    return this.active.size;
  }

  /** Mark a layer object for its twins to be built ahead, before a renderer prepares it. */
  prepare(object: THREE.Object3D): void {
    if (this.enabled) markLodFadeVariants(object);
  }

  /** Start building a prepared layer object's twins, so they are ready by its first change. */
  warm(object: THREE.Object3D): void {
    if (this.enabled) lodFadeReady(object);
  }

  /** Whether a layer of tile `key` is fading out, which keeps the tile on screen. */
  lingers(key: string): boolean {
    return (this.leaving.get(key) ?? 0) > 0;
  }

  /** Whether `object` is fading in. */
  fadingIn(object: THREE.Object3D): boolean {
    return this.active.get(object)?.fade.direction === 'in';
  }

  /**
   * The objects, with their tile keys, fading out in the pass `object` is fading in with: they
   * draw exactly the pixels its screen door leaves. Empty unless `object` is fading in beside
   * layers leaving.
   */
  leavingWith(object: THREE.Object3D): Array<{ object: THREE.Object3D; key: string }> {
    const fade = this.active.get(object)?.fade;
    if (fade?.direction !== 'in') return [];
    const partner = this.partners.get(fade);
    const leaving = partner === undefined ? undefined : this.members.get(partner);
    if (leaving === undefined) return [];
    const result: Array<{ object: THREE.Object3D; key: string }> = [];
    for (const other of leaving) {
      const entry = this.active.get(other);
      if (entry !== undefined) result.push({ object: other, key: entry.key });
    }
    return result;
  }

  /** Ask for `object` (a layer of tile `key`, under `root`) to be shown or hidden by `commit`. */
  request(
    object: THREE.Object3D,
    visible: boolean,
    key: string,
    root: THREE.Object3D,
    layer?: string,
    address?: TerrainPyramidTileAddress,
  ): void {
    const running = this.active.get(object);
    if (running !== undefined) {
      if ((running.fade.direction === 'in') === visible) return;
      // Turned back: a layer fading out shows whole again, one fading in goes at once.
      this.forget(object);
      if (visible) return;
      object.visible = false;
      root.userData[RENDER_MATRICES_STALE] = true;
      return;
    }
    if (object.visible === visible) return;
    this.pending.push({ object, visible, key, root, layer, address });
  }

  /**
   * Apply the changes since the last commit together when possible, then try independent
   * families if needed. Returns whether any object's visibility changed.
   */
  commit(nowMs: number = performance.now()): boolean {
    const changes = this.pending;
    if (changes.length === 0) return false;
    this.pending = [];
    if (!this.enabled || this.size >= this.capacity) {
      for (const { object, visible } of changes) object.visible = visible;
    } else if (!this.tryFade(changes, nowMs)) {
      for (const group of families(changes)) {
        if (group.length === changes.length || !this.tryFade(group, nowMs))
          for (const { object, visible } of group) object.visible = visible;
      }
    }
    return true;
  }

  private tryFade(changes: Change[], nowMs: number): boolean {
    // A parent and four children can swap roads, cover and vegetation in
    // one pass. Bound how many distinct tile roots can be drawn twice,
    // while allowing those layers to share the same transition clock.
    if (Number.isFinite(this.tileCapacity) && this.size + changes.length > this.tileCapacity) {
      const keys = new Set(changes.map((c) => c.key));
      for (const entry of this.active.values()) keys.add(entry.key);
      if (keys.size > this.tileCapacity) return false;
    }
    if (
      this.size + changes.length > this.capacity ||
      !lodFadeReady(
        changes.map((c) => c.object),
        { skipUnfadeable: true },
      )
    )
      return false;
    let fadeIn: LodFade | undefined;
    let fadeOut: LodFade | undefined;
    for (const { object, visible, key, root } of changes) {
      let fade: LodFade;
      if (visible) {
        fadeIn ??= new LodFade('in', nowMs, this.durationMs);
        fade = fadeIn;
        object.visible = true;
      } else {
        fadeOut ??= new LodFade('out', nowMs, this.durationMs);
        fade = fadeOut;
        this.leaving.set(key, (this.leaving.get(key) ?? 0) + 1);
      }
      // Meshes that can never fade (added after the layer was prepared) draw whole meanwhile.
      fade.attach(object, { builtOnly: true });
      this.active.set(object, { fade, key, root });
      let members = this.members.get(fade);
      if (members === undefined) {
        members = new Set();
        this.members.set(fade, members);
      }
      members.add(object);
      // Drawn from a kept list, the tile would show its old materials until its next walk.
      root.userData[RENDER_MATRICES_STALE] = true;
    }
    if (fadeIn !== undefined && fadeOut !== undefined) {
      this.partners.set(fadeIn, fadeOut);
      this.partners.set(fadeOut, fadeIn);
    }
    return true;
  }

  /**
   * End the fades that are done: layers faded out are hidden. Returns the keys of the tiles whose
   * layers changed, for the stream to settle what they show.
   */
  step(nowMs: number = performance.now()): Set<string> {
    const touched = new Set<string>();
    if (this.active.size === 0) return touched;
    for (const [object, entry] of this.active) {
      if (!entry.fade.done(nowMs)) continue;
      if (entry.fade.direction === 'out') object.visible = false;
      this.forget(object);
      touched.add(entry.key);
    }
    return touched;
  }

  /** Take `object` out of its fade at once (it is being replaced, dropped or disposed). */
  forget(object: THREE.Object3D): void {
    const entry = this.active.get(object);
    if (entry === undefined) return;
    this.active.delete(object);
    entry.fade.release(object);
    entry.root.userData[RENDER_MATRICES_STALE] = true;
    const members = this.members.get(entry.fade);
    members?.delete(object);
    if (members === undefined || members.size === 0) {
      this.members.delete(entry.fade);
      // Its partner, if still running, finds no one left beside it.
      this.partners.delete(entry.fade);
      entry.fade.detach();
    }
    if (entry.fade.direction === 'out') {
      const count = (this.leaving.get(entry.key) ?? 1) - 1;
      if (count > 0) this.leaving.set(entry.key, count);
      else this.leaving.delete(entry.key);
    }
  }

  /** Take every layer of tile `key` out of its fade at once. */
  forgetTile(key: string): void {
    for (const [object, entry] of this.active) if (entry.key === key) this.forget(object);
    this.pending = this.pending.filter((change) => change.key !== key);
  }

  dispose(): void {
    for (const object of [...this.active.keys()]) this.forget(object);
    this.pending = [];
  }
}
