/**
 * The solid part of each building, for a renderer to leave out what stands behind it: its outline
 * as built, from the foot of its walls to its eaves (molen-client's `RenderSolids`, which this
 * packs without needing three.js).
 *
 * Only what is solid from every side is stated. On a slope a building stands on a level platform,
 * with a foundation wall from its edge down into the ground, so its solid begins where the ground is
 * lowest round it: higher up, what is under the platform is behind that wall or in the ground. A pitched roof stands above its solid, a stepped
 * tower is one solid a stage, and a car park open between its decks has none. A building with
 * rooms has real openings, closed by a cover until its rooms are shown; with two sides open it can
 * be seen through then, so its solid says from what height up it stays whole (`clear`).
 *
 * Related: building.ts (`BuildingResult.solids`), batch.ts (collects them),
 * molen-client's three/hidden-culling.ts (draws them).
 */
import { dmath } from '@bendyline/molen-kernel/determinism';
import type { BoxPlacement } from './building';
import { ringSignedArea } from './geometry2d';
import type { BuildingOpening } from './interior-types';
import type { Vec2 } from './types';

export interface BuildingSolid {
  ring: readonly Vec2[];
  bottom: number;
  top: number;
  /** Whole from here up even with its rooms shown; `bottom` when it is never seen through. */
  clear: number;
  /** Whether its roof has an opening down to a courtyard. */
  courtyard?: boolean;
}

/** A batch's solids, packed; see molen-client's `RenderSolids` for the layout. */
export interface BuildingSolids {
  data: Float32Array;
  starts: Uint32Array;
  /** Each solid's building, as an index into the batch's records; -1 for a stand-in. */
  records: Int32Array;
}

/** Smaller buildings hide too little to be worth stating, meters. */
const LEAST_HEIGHT = 2.2;
const LEAST_RADIUS = 2;

/** Above the openings of a building that can be seen through once its rooms are shown. */
export function clearHeight(openings: readonly BuildingOpening[], bottom: number): number {
  const edge = openings[0]?.edge;
  if (!openings.some((opening) => opening.edge !== edge)) return bottom;
  return openings.reduce((top, opening) => Math.max(top, opening.top), bottom);
}

/** The solid of a building's stand-in box (its walls, under any roof). */
export function boxSolid(box: BoxPlacement): BuildingSolid {
  const c = dmath.cos(box.yaw),
    s = dmath.sin(box.yaw);
  const ring = (
    [
      [-0.5, -0.5],
      [0.5, -0.5],
      [0.5, 0.5],
      [-0.5, 0.5],
    ] as const
  ).map(([u, v]): Vec2 => {
    const x = u * box.sx,
      z = v * box.sz;
    // three.js's rotation about +y.
    return [box.x + x * c + z * s, box.z - x * s + z * c];
  });
  return { ring, bottom: box.y, top: box.y + box.sy, clear: box.y };
}

interface PackedSolid {
  numbers: number[];
  record: number;
  size: number;
}

export class BuildingSolidsBuilder {
  private readonly solids: PackedSolid[] = [];

  add(solid: BuildingSolid, record: number): void {
    const { ring, bottom, top, clear } = solid;
    if (ring.length < 3 || !(top - bottom >= LEAST_HEIGHT)) return;
    let minX = Number.POSITIVE_INFINITY,
      minZ = Number.POSITIVE_INFINITY,
      maxX = Number.NEGATIVE_INFINITY,
      maxZ = Number.NEGATIVE_INFINITY;
    for (const [x, z] of ring) {
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minZ = Math.min(minZ, z);
      maxZ = Math.max(maxZ, z);
    }
    const x = (minX + maxX) / 2,
      z = (minZ + maxZ) / 2,
      radius = Math.hypot(maxX - minX, maxZ - minZ) / 2;
    if (!(radius >= LEAST_RADIUS)) return;
    // A header, then the outline.
    const numbers = [bottom, top, clear, x, z, radius, solid.courtyard === true ? 0 : 1];
    const turned = ringSignedArea(ring) > 0;
    for (let i = 0; i < ring.length; i++) {
      const point = ring[turned ? i : ring.length - 1 - i] as Vec2;
      numbers.push(point[0], point[1]);
    }
    // The renderer's `solidSize`: it looks at the largest first, and stops at what is too small.
    this.solids.push({ numbers, record, size: 2 * radius * Math.max(top - bottom, radius) });
  }

  finalize(): BuildingSolids | undefined {
    if (this.solids.length === 0) return undefined;
    this.solids.sort((a, b) => b.size - a.size);
    const starts = new Uint32Array(this.solids.length + 1);
    this.solids.forEach(({ numbers }, i) => {
      starts[i + 1] = (starts[i] as number) + numbers.length;
    });
    const data = new Float32Array(starts[this.solids.length] as number);
    this.solids.forEach(({ numbers }, i) => {
      data.set(numbers, starts[i]);
    });
    return { data, starts, records: Int32Array.from(this.solids, ({ record }) => record) };
  }
}
