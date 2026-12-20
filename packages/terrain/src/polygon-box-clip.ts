/**
 * A polygon with holes clipped to an axis-aligned box, as polygons a triangulator can fill.
 *
 * Clipping ring by ring (Sutherland–Hodgman, `clipTerrainSemanticRing`) is right for a plain ring,
 * but a hole across the box's edge comes out sharing that edge with the outer ring, and earcut
 * filled such a hole: an island across a tile's edge lay under the sea, its ground cut away
 * (Suomenlinna; one in sixteen of the zoom-15 tiles with an island round Helsinki). Here the parts
 * of every ring inside the box are joined along the box's edge instead, so a hole across the edge
 * becomes part of an outline, and only holes wholly inside stay holes.
 *
 * Each ring is walked with the polygon's inside on its left. It enters and leaves the box in turn;
 * from each way out the outline goes on round the box, inside on the left again, to the next way
 * in. Map coordinates are whole steps of the tile, so corners lie exactly on a box's edge all the
 * time, which would leave a crossing in doubt: the box is taken a hair larger, off every step.
 */

import { pointInRing, ringArea, ringSignedArea } from './polygon';
import type {
  TerrainSemanticPoint,
  TerrainSemanticPolygon,
  TerrainSemanticRing,
} from './semantic-types';

type Box = readonly [minU: number, minV: number, maxU: number, maxV: number];

/** The box's growth, in tile units: under a millimeter of a zoom-15 tile. */
const OFF_GRID = 1.3e-6;

/** A stretch of a ring inside the box, from where it comes in to where it goes out. */
interface Stretch {
  points: TerrainSemanticPoint[];
  /** Places on the box's edge, 0 to 4 round it: where the stretch starts and where it ends. */
  from: number;
  to: number;
  used: boolean;
}

/** How far round the box a point on its edge lies: 0 at (minU, minV), one unit a side, +u then +v. */
function placeOnEdge([u, v]: TerrainSemanticPoint, [u0, v0, u1, v1]: Box): number {
  const sides = [v - v0, u1 - u, v1 - v, u - u0].map(Math.abs);
  const side = sides.indexOf(Math.min(...sides));
  const along = [
    (u - u0) / (u1 - u0),
    (v - v0) / (v1 - v0),
    (u1 - u) / (u1 - u0),
    (v1 - v) / (v1 - v0),
  ][side] as number;
  return side + Math.min(1, Math.max(0, along));
}

const corner = (index: number, [u0, v0, u1, v1]: Box): TerrainSemanticPoint =>
  (
    [
      [u0, v0],
      [u1, v0],
      [u1, v1],
      [u0, v1],
    ] as TerrainSemanticPoint[]
  )[index % 4] as TerrainSemanticPoint;

/** The stretches of a closed ring inside the box; `undefined` when it never meets the edge. */
function stretchesInside(ring: TerrainSemanticRing, box: Box): Stretch[] | undefined {
  const [u0, v0, u1, v1] = box;
  const outside = ring.findIndex(([u, v]) => u < u0 || u > u1 || v < v0 || v > v1);
  if (outside < 0) return undefined;
  const stretches: Stretch[] = [];
  let current: TerrainSemanticPoint[] | undefined;
  for (let step = 0; step < ring.length; step++) {
    const a = ring[(outside + step) % ring.length] as TerrainSemanticPoint;
    const b = ring[(outside + step + 1) % ring.length] as TerrainSemanticPoint;
    const du = b[0] - a[0];
    const dv = b[1] - a[1];
    let t0 = 0;
    let t1 = 1;
    for (const [p, q] of [
      [-du, a[0] - u0],
      [du, u1 - a[0]],
      [-dv, a[1] - v0],
      [dv, v1 - a[1]],
    ] as const) {
      if (p === 0) {
        if (q < 0) t0 = 2;
      } else if (p < 0) t0 = Math.max(t0, q / p);
      else t1 = Math.min(t1, q / p);
    }
    if (t0 >= t1) continue;
    const at = (t: number): TerrainSemanticPoint => [a[0] + du * t, a[1] + dv * t];
    if (current === undefined) current = [t0 > 0 ? at(t0) : a];
    const last = t1 < 1 ? at(t1) : b;
    current.push(last);
    if (t1 < 1) {
      const points = current;
      stretches.push({
        points,
        from: placeOnEdge(points[0] as TerrainSemanticPoint, box),
        to: placeOnEdge(last, box),
        used: false,
      });
      current = undefined;
    }
  }
  return stretches.length > 0 ? stretches : undefined;
}

/** The outlines the stretches and the box's edge make, inside on the left. */
function joinRoundEdge(stretches: Stretch[], box: Box): TerrainSemanticRing[] {
  const starts = [...stretches].sort((a, b) => a.from - b.from);
  const rings: TerrainSemanticRing[] = [];
  for (const first of stretches) {
    if (first.used) continue;
    const ring: TerrainSemanticRing = [];
    for (let at = first; !at.used; ) {
      at.used = true;
      for (const point of at.points) ring.push(point);
      const end = at.to;
      const next = starts.find((s) => s.from >= end) ?? (starts[0] as Stretch);
      const reach = next.from >= end ? next.from : next.from + 4;
      for (let turn = Math.floor(end) + 1; turn < reach; turn++) ring.push(corner(turn, box));
      at = next;
    }
    rings.push(ring);
  }
  return rings;
}

const turned = (ring: TerrainSemanticRing, positive: boolean): TerrainSemanticRing =>
  ringSignedArea(ring) > 0 === positive ? ring : [...ring].reverse();

/** The parts of `polygon` inside `box`, each with the holes that lie wholly inside it. */
export function clipPolygonToBox(
  polygon: TerrainSemanticPolygon,
  box: Box,
): TerrainSemanticPolygon[] {
  const edge: Box = [box[0] - OFF_GRID, box[1] - OFF_GRID, box[2] + OFF_GRID, box[3] + OFF_GRID];
  const middle: TerrainSemanticPoint = [(edge[0] + edge[2]) / 2, (edge[1] + edge[3]) / 2];
  const within = (ring: TerrainSemanticRing): boolean =>
    ring.every(([u, v]) => u >= edge[0] && u <= edge[2] && v >= edge[1] && v <= edge[3]);

  const stretches: Stretch[] = [];
  const holes: TerrainSemanticRing[] = [];
  const outer = turned(polygon.outer, true);
  const outerInside = within(outer);
  if (!outerInside) {
    const found = stretchesInside(outer, edge);
    if (found) stretches.push(...found);
    else if (!pointInRing(middle, outer)) return [];
  }
  for (const source of polygon.holes ?? []) {
    const hole = turned(source, false);
    if (within(hole)) {
      holes.push(hole);
      continue;
    }
    const found = stretchesInside(hole, edge);
    if (found) stretches.push(...found);
    else if (pointInRing(middle, hole)) return [];
  }
  const outlines = outerInside
    ? [outer]
    : stretches.length > 0
      ? joinRoundEdge(stretches, edge)
      : [[0, 1, 2, 3].map((index) => corner(index, edge))];
  return outlines
    .filter((ring) => ring.length >= 3 && ringArea(ring) >= 1e-9)
    .map((ring) => {
      const own =
        outlines.length === 1
          ? holes
          : holes.filter((hole) => pointInRing(hole[0] as TerrainSemanticPoint, ring));
      return own.length > 0 ? { outer: ring, holes: own } : { outer: ring };
    });
}
