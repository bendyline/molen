/**
 * The ground a batch's buildings stand on, for what is set out on the ground beside them: a
 * building's foundation plantings (`ground-any` props) keep out of every other footprint and
 * clear of its walls. A building sets them out against its own outline alone, and in a row of
 * houses sharing walls, or across an alley narrower than a shrub, one set out from a wall stood
 * inside the house next door: in a New Delhi street, 396 of the 675 within 200 m of the viewer,
 * each drawn every frame and seen only by someone walking in at the door.
 */

import { distancePointToRing, pointInPolygon } from './geometry2d';
import type { Vec2 } from './types';

/** A footprint on the ground, in the batch's frame: a building request has this shape. */
export interface GroundFootprint {
  outline: readonly Vec2[];
  holes?: readonly (readonly Vec2[])[];
}

/** Meters a grid cell spans. */
const CELL = 16;
/** The most clearance a query may ask for: each footprint is filed this far past its bounds. */
export const GROUND_FOOTPRINT_REACH = 2;

/** Footprints filed on a grid, so a point meets only those near it. */
export class GroundFootprintIndex {
  private readonly cells = new Map<number, GroundFootprint[]>();

  constructor(footprints: Iterable<GroundFootprint>) {
    for (const footprint of footprints) {
      if (footprint.outline.length < 3) continue;
      let minX = Number.POSITIVE_INFINITY,
        minZ = Number.POSITIVE_INFINITY,
        maxX = Number.NEGATIVE_INFINITY,
        maxZ = Number.NEGATIVE_INFINITY;
      for (const [x, z] of footprint.outline) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
      const i0 = cellOf(minX - GROUND_FOOTPRINT_REACH),
        i1 = cellOf(maxX + GROUND_FOOTPRINT_REACH);
      const j0 = cellOf(minZ - GROUND_FOOTPRINT_REACH),
        j1 = cellOf(maxZ + GROUND_FOOTPRINT_REACH);
      for (let j = j0; j <= j1; j++)
        for (let i = i0; i <= i1; i++) {
          const key = cellKey(i, j);
          const list = this.cells.get(key);
          if (list === undefined) this.cells.set(key, [footprint]);
          else list.push(footprint);
        }
    }
  }

  /**
   * Whether (x, z) lies in a footprint other than `except`, or within `clearance` meters (at most
   * `GROUND_FOOTPRINT_REACH`) of one's walls, a courtyard's included.
   */
  blocks(x: number, z: number, clearance: number, except?: GroundFootprint): boolean {
    const list = this.cells.get(cellKey(cellOf(x), cellOf(z)));
    if (list === undefined) return false;
    const reach = Math.min(clearance, GROUND_FOOTPRINT_REACH);
    const point: Vec2 = [x, z];
    for (const footprint of list) {
      if (footprint === except) continue;
      const holes = footprint.holes ?? [];
      if (pointInPolygon(point, footprint.outline, holes)) return true;
      if (reach <= 0) continue;
      if (distancePointToRing(point, footprint.outline) < reach) return true;
      for (const hole of holes) if (distancePointToRing(point, hole) < reach) return true;
    }
    return false;
  }
}

function cellOf(value: number): number {
  return Math.floor(value / CELL);
}

/** One number per cell; exact for cells within ±2^20 of the origin (±16,000 km). */
function cellKey(i: number, j: number): number {
  return (i + 1_048_576) * 2_097_152 + (j + 1_048_576);
}
