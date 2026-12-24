/**
 * The ground along a line: the area of a map override given as a line and a width (a race course,
 * a ski run, a parade route) rather than a rectangle. The line is cut into one piece for each of
 * its segments, a strip with rounded ends, so neighbors overlap at every bend and leave no gap;
 * the map edit clears piece by piece, and the ground left behind is their union.
 *
 * Pure plane geometry in an override's frame (meters, +x east and +z south); map-overrides.ts
 * validates the line and lays the pieces out on the map.
 */

import { dmath } from '@bendyline/molen-kernel/determinism';
import type { Vec2 } from '@bendyline/molen-worldgen/kernel';
import polygonClipping, { type MultiPolygon, type Polygon } from 'polygon-clipping';

/** One segment of a corridor. */
export interface CorridorPiece {
  /** The middle of the segment. */
  readonly center: Vec2;
  /** Unit vector along the segment; the piece's own z axis (its x axis is this turned a quarter). */
  readonly along: Vec2;
  /** Half its width, and half its length with the rounded ends. */
  readonly half: Vec2;
  /** Its outline: a strip with the ends of an octagon, open. */
  readonly ring: readonly Vec2[];
}

/** Bends flatter than this (meters off the straight) are drawn straight. */
const STRAIGHT = 0.05;
/** tan(22.5 degrees): where the corners of an octagon stand along its sides. */
const OCTAGON = 0.41421356237309503;

/** `line` without repeated points and points on the straight between their neighbors. */
function simplified(line: readonly Vec2[]): Vec2[] {
  const kept: Vec2[] = [];
  for (const point of line) {
    const last = kept.at(-1);
    if (last !== undefined && dmath.hypot(point[0] - last[0], point[1] - last[1]) < STRAIGHT)
      continue;
    kept.push(point);
  }
  for (let i = kept.length - 2; i > 0; i--) {
    const [ax, az] = kept[i - 1] as Vec2;
    const [px, pz] = kept[i] as Vec2;
    const [bx, bz] = kept[i + 1] as Vec2;
    const dx = bx - ax;
    const dz = bz - az;
    const length = dmath.hypot(dx, dz);
    // A line that turns back on itself keeps its far point.
    if (length === 0 || (px - ax) * dx + (pz - az) * dz < 0) continue;
    if ((px - ax) * dx + (pz - az) * dz > length * length) continue;
    if (dmath.abs((px - ax) * dz - (pz - az) * dx) / length < STRAIGHT) kept.splice(i, 1);
  }
  return kept;
}

/** The pieces of the ground within `width / 2` of `line`; none for a line without length. */
export function corridorPieces(line: readonly Vec2[], width: number): CorridorPiece[] {
  const points = simplified(line);
  const h = width / 2;
  const corner = h * OCTAGON;
  const pieces: CorridorPiece[] = [];
  for (let i = 1; i < points.length; i++) {
    const [ax, az] = points[i - 1] as Vec2;
    const [bx, bz] = points[i] as Vec2;
    const length = dmath.hypot(bx - ax, bz - az);
    const along: Vec2 = [(bx - ax) / length, (bz - az) / length];
    const center: Vec2 = [(ax + bx) / 2, (az + bz) / 2];
    // The piece's x axis is its z axis turned a quarter, so its frame turns as an override's does.
    const across: Vec2 = [along[1], -along[0]];
    const end = length / 2;
    const ring = (
      [
        [-h, -end - corner],
        [-corner, -end - h],
        [corner, -end - h],
        [h, -end - corner],
        [h, end + corner],
        [corner, end + h],
        [-corner, end + h],
        [-h, end + corner],
      ] as const
    ).map(
      ([x, z]): Vec2 => [
        center[0] + across[0] * x + along[0] * z,
        center[1] + across[1] * x + along[1] * z,
      ],
    );
    pieces.push({ center, along, half: [h, end + h], ring });
  }
  return pieces;
}

/**
 * The pieces as one shape: a strip, or a band around a hole where the line comes back to its
 * start. When the clipper cannot join them they stay as they are, overlapping, which covers the
 * same ground.
 */
export function corridorShape(pieces: readonly CorridorPiece[]): MultiPolygon {
  const polygons = pieces.map(
    ({ ring }): Polygon => [
      [...ring.map(([x, z]): [number, number] => [x, z]), [...(ring[0] as Vec2)]],
    ],
  );
  try {
    const [first, ...rest] = polygons;
    return first === undefined ? [] : polygonClipping.union(first, ...rest);
  } catch {
    return polygons;
  }
}
