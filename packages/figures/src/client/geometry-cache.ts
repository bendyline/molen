/**
 * Refcounted figure geometry keyed by body content key: a crowd of identical NPCs shares one
 * `BufferGeometry` (and the kernel-side generation cost) while each entity keeps its own bones.
 */

import type * as THREE from 'three';
import { type FigureBody, figureBodyKey, generateFigureBody } from '../kernel/body';
import { deriveRig, type FigureRig } from '../kernel/rig';
import type { FigureTier } from '../kernel/skinned-mesh-builder';
import type { ResolvedFigureDescriptor } from '../kernel/types';
import { attachFaceMorphs } from './face-morphs';
import { figureGeometry } from './upload';

export interface CachedFigureGeometry {
  key: string;
  body: FigureBody;
  geometry: THREE.BufferGeometry;
}

interface Entry extends CachedFigureGeometry {
  refs: number;
}

/** The descriptor part of a body key (`<descriptor>|<tier>`): what a rig is cached by. */
function rigKeyOf(bodyKey: string): string {
  return bodyKey.split('|')[0] as string;
}

export class FigureGeometryCache {
  private readonly entries = new Map<string, Entry>();
  private readonly rigs = new Map<string, FigureRig>();
  /** Live geometry entries per rig key: a rig is dropped with its descriptor's last entry. */
  private readonly rigEntries = new Map<string, number>();

  /**
   * The rig of a descriptor (cached by descriptor key). A rig is kept while any tier of its
   * descriptor is acquired; one asked for without acquiring geometry stays until `dispose`.
   */
  rigFor(descriptor: ResolvedFigureDescriptor): FigureRig {
    const key = rigKeyOf(figureBodyKey(descriptor, 0));
    let rig = this.rigs.get(key);
    if (rig === undefined) {
      rig = deriveRig(descriptor);
      this.rigs.set(key, rig);
    }
    return rig;
  }

  /**
   * Acquire (generating on a miss) the geometry of a descriptor at a tier. `face` asks for one
   * with its face as morph targets (`attachFaceMorphs`), kept apart from the plain one under a key
   * of its own, so a crowd of the same body does not carry them.
   */
  acquire(
    descriptor: ResolvedFigureDescriptor,
    tier: FigureTier,
    options: { face?: boolean } = {},
  ): CachedFigureGeometry {
    const face = options.face === true;
    const key = `${figureBodyKey(descriptor, tier)}${face ? '|face' : ''}`;
    let entry = this.entries.get(key);
    if (entry === undefined) {
      const body = generateFigureBody(descriptor, tier, this.rigFor(descriptor));
      entry = { key, body, geometry: figureGeometry(body.buffers), refs: 0 };
      if (face) attachFaceMorphs(entry.geometry, body);
      this.entries.set(key, entry);
      const rigKey = rigKeyOf(key);
      this.rigEntries.set(rigKey, (this.rigEntries.get(rigKey) ?? 0) + 1);
    }
    entry.refs++;
    return entry;
  }

  release(key: string): void {
    const entry = this.entries.get(key);
    if (entry === undefined) return;
    entry.refs--;
    if (entry.refs <= 0) {
      entry.geometry.dispose();
      this.entries.delete(key);
      // A host that changes a character's look leaves old descriptors behind: drop their rigs.
      const rigKey = rigKeyOf(key);
      const left = (this.rigEntries.get(rigKey) ?? 1) - 1;
      if (left > 0) this.rigEntries.set(rigKey, left);
      else {
        this.rigEntries.delete(rigKey);
        this.rigs.delete(rigKey);
      }
    }
  }

  get size(): number {
    return this.entries.size;
  }

  /** Cached rigs (diagnostics: a rig per descriptor in use). */
  get rigCount(): number {
    return this.rigs.size;
  }

  dispose(): void {
    for (const entry of this.entries.values()) entry.geometry.dispose();
    this.entries.clear();
    this.rigs.clear();
    this.rigEntries.clear();
  }
}
