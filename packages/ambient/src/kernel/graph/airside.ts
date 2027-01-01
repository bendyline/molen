/**
 * The roads behind an airport's fence, told from the ones in front of it, so town traffic keeps to
 * the public side. Maps draw an airfield's own roads as ordinary service roads: they run beside
 * taxiways, cross them, and where vehicles share the pavement follow the taxiway's centre line.
 * Read as streets they put family cars on taxiways at most airports (124 of 160 sampled have a
 * drivable road on taxiway or runway pavement).
 *
 * `splitAirside` takes a tile's features apart, whole tile at a time, before any lane is made:
 *
 * 1. **Clearance.** A road that may be airside (a service road, or a minor road tagged as closed
 *    to the public) is cut where it comes within an aircraft's clearance of a runway or a taxiway:
 *    the runway's strip and the taxiway's wing clearance, the painter's own measures
 *    (molen-terrain's airfield-ground.ts).
 * 2. **Beyond the gate.** What is left of a cut road is airside too where it is tagged closed to
 *    the public, with every closed road it leads to; and, tagged or not, where no public road
 *    reaches it. So is any other closed road of the tile that no public road reaches (a stretch of
 *    perimeter road between two tiles that cut it). A service road that does lead to a public road
 *    stays open as far as the clearance, and its traffic turns round there as at any dead end.
 *
 * Public roads are never airside, whatever they cross: a few streets do cross a taxiway at grade
 * (East Marginal Way at Boeing Field), and motorways pass under others. Bridges and tunnels, of
 * roads and of taxiways, are never cut: they pass over or under. An airfield's own are still
 * airside with the roads they join.
 *
 * Airside lines are returned beside the open features. They carry no lanes, but a host may still
 * want the nearest road for a player's own car (`TransportNetwork.airsideRoadAt`).
 *
 * Gotcha: a tile is read alone. A road is followed as far as its tile's edge, so a neighbouring
 * tile with no runway or taxiway in it keeps its own part of the road open.
 */

import { dmath } from '@bendyline/molen-kernel/determinism';
import {
  type TerrainSemanticLine,
  type TerrainTransportationFeature,
  terrainRunwayStripHalfWidth,
  terrainTaxiwayReach,
} from '@bendyline/molen-terrain/kernel';
import type { RoadKind } from './types';

/** Metres between the points at which a road is tested against the clearances. */
const STEP = 4;
/** Two ways whose ends come within this many metres of each other meet. */
const TOUCH = 1;

/** Values of OSM `access` that keep the public out. */
const CLOSED = /^(no|private|restricted|military|permit|official)$/;
/** Road kinds small enough to be an airfield's own when they are closed to the public. */
const MINOR: ReadonlySet<RoadKind> = new Set(['service', 'street', 'living', 'tertiary']);

type Point = readonly [number, number];
type Box = [minX: number, minZ: number, maxX: number, maxZ: number];

/** A stretch of runway or taxiway and the metres either side of its centre line to keep clear. */
interface Clearance {
  ax: number;
  az: number;
  dx: number;
  dz: number;
  length: number;
  reach: number;
  box: Box;
}

/** A piece of a road left outside every clearance. */
interface Piece {
  /** The feature it came from, by position. */
  feature: number;
  line: TerrainSemanticLine;
  /** Tagged as closed to the public. */
  closed: boolean;
  /** One of its ends was cut at a clearance. */
  cut: boolean;
  airside: boolean;
  box: Box;
}

export interface AirsideSplit {
  /** The tile's features less the airside stretches of its roads (the input's own when none). */
  features: readonly TerrainTransportationFeature[];
  /** The airside stretches, in the tile's units. */
  airside: TerrainSemanticLine[];
}

/** Whether a feature is a runway, a taxiway or a taxilane at grade, and how much it keeps clear. */
function clearanceReach(feature: TerrainTransportationFeature): number | undefined {
  if (feature.bridge === true || feature.tunnel === true) return undefined;
  const kind = feature.subclass ?? feature.tags?.aeroway ?? feature.class;
  if (kind === 'runway') return terrainRunwayStripHalfWidth(feature.width);
  if (kind === 'taxiway' || kind === 'taxilane') return terrainTaxiwayReach(feature.width);
  return undefined;
}

/** A line's bounds in metres, `pad` metres wider on every side. */
function lineBox(line: TerrainSemanticLine, scale: number, pad: number): Box {
  const box: Box = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [u, v] of line) {
    box[0] = dmath.min(box[0], u * scale - pad);
    box[1] = dmath.min(box[1], v * scale - pad);
    box[2] = dmath.max(box[2], u * scale + pad);
    box[3] = dmath.max(box[3], v * scale + pad);
  }
  return box;
}

const boxesMeet = (a: Box, b: Box): boolean =>
  a[0] <= b[2] && b[0] <= a[2] && a[1] <= b[3] && b[1] <= a[3];

function clearancesOf(
  features: readonly TerrainTransportationFeature[],
  scale: number,
): Clearance[] {
  const clearances: Clearance[] = [];
  for (const feature of features) {
    const reach = clearanceReach(feature);
    if (reach === undefined) continue;
    for (const line of feature.lines)
      for (let i = 1; i < line.length; i++) {
        const a = line[i - 1] as Point;
        const b = line[i] as Point;
        const dx = (b[0] - a[0]) * scale;
        const dz = (b[1] - a[1]) * scale;
        const length = dmath.hypot(dx, dz);
        if (length < 1e-6) continue;
        clearances.push({
          ax: a[0] * scale,
          az: a[1] * scale,
          dx: dx / length,
          dz: dz / length,
          length,
          reach,
          box: lineBox([a, b] as TerrainSemanticLine, scale, reach),
        });
      }
  }
  return clearances;
}

function within(clearances: readonly Clearance[], x: number, z: number): boolean {
  for (const c of clearances) {
    if (x < c.box[0] || x > c.box[2] || z < c.box[1] || z > c.box[3]) continue;
    const rx = x - c.ax;
    const rz = z - c.az;
    const along = dmath.clamp(rx * c.dx + rz * c.dz, 0, c.length);
    if (dmath.hypot(rx - c.dx * along, rz - c.dz * along) <= c.reach) return true;
  }
  return false;
}

/** A line's stretches inside and outside the clearances, in order, meeting where they change. */
function stretches(
  line: TerrainSemanticLine,
  clearances: readonly Clearance[],
  scale: number,
): { line: TerrainSemanticLine; inside: boolean }[] {
  const first = line[0] as Point;
  let inside = within(clearances, first[0] * scale, first[1] * scale);
  let current: [number, number][] = [[first[0], first[1]]];
  const out = [{ line: current as TerrainSemanticLine, inside }];
  const add = (p: Point): void => {
    const end = current[current.length - 1] as Point;
    if (end[0] !== p[0] || end[1] !== p[1]) current.push([p[0], p[1]]);
  };
  let last = first;
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1] as Point;
    const b = line[i] as Point;
    const steps = dmath.max(1, dmath.ceil((dmath.hypot(b[0] - a[0], b[1] - a[1]) * scale) / STEP));
    for (let k = 1; k <= steps; k++) {
      const p: Point =
        k === steps ? b : [a[0] + ((b[0] - a[0]) * k) / steps, a[1] + ((b[1] - a[1]) * k) / steps];
      const now = within(clearances, p[0] * scale, p[1] * scale);
      if (now !== inside) {
        // Cut on the clear side of the change, so no open piece reaches into a clearance.
        const at = now ? last : p;
        add(at);
        current = [[at[0], at[1]]];
        out.push({ line: current as TerrainSemanticLine, inside: now });
        inside = now;
      }
      last = p;
    }
    add(b);
  }
  return out.filter((s) => s.line.length >= 2);
}

/** Whether an end of `a` lies on `b`, in metres. */
function endsOn(a: TerrainSemanticLine, b: TerrainSemanticLine, scale: number): boolean {
  for (const end of [a[0] as Point, a[a.length - 1] as Point]) {
    const x = end[0] * scale;
    const z = end[1] * scale;
    for (let i = 1; i < b.length; i++) {
      const p = b[i - 1] as Point;
      const q = b[i] as Point;
      const ax = p[0] * scale;
      const az = p[1] * scale;
      const dx = q[0] * scale - ax;
      const dz = q[1] * scale - az;
      const squared = dx * dx + dz * dz;
      const t = squared < 1e-12 ? 0 : dmath.clamp(((x - ax) * dx + (z - az) * dz) / squared, 0, 1);
      if (dmath.hypot(x - ax - dx * t, z - az - dz * t) <= TOUCH) return true;
    }
  }
  return false;
}

/**
 * Take a tile's airside roads out of its features (see the file header). `kindOf` names the road
 * kind a feature is driven as, or undefined for one no car drives. A tile with no runway or
 * taxiway, or whose roads all keep clear of them, gets its own features back.
 */
export function splitAirside(
  features: readonly TerrainTransportationFeature[],
  tileSize: number,
  kindOf: (feature: TerrainTransportationFeature) => RoadKind | undefined,
): AirsideSplit {
  const clearances = clearancesOf(features, tileSize);
  if (clearances.length === 0) return { features, airside: [] };

  const airside: TerrainSemanticLine[] = [];
  const pieces: Piece[] = [];
  const open: { line: TerrainSemanticLine; box: Box }[] = [];
  const candidates = new Set<number>();
  features.forEach((feature, index) => {
    const kind = kindOf(feature);
    if (kind === undefined) return;
    const closed = CLOSED.test(feature.access ?? '') && MINOR.has(kind);
    if (!closed && kind !== 'service') {
      for (const line of feature.lines) open.push({ line, box: lineBox(line, tileSize, TOUCH) });
      return;
    }
    const separated = feature.bridge === true || feature.tunnel === true;
    candidates.add(index);
    for (const line of feature.lines) {
      if (line.length < 2) continue;
      const box = lineBox(line, tileSize, TOUCH);
      const near = separated ? [] : clearances.filter((c) => boxesMeet(c.box, box));
      const parts = near.length === 0 ? [{ line, inside: false }] : stretches(line, near, tileSize);
      const cut = parts.some((part) => part.inside);
      for (const part of parts)
        if (part.inside) airside.push(part.line);
        else
          pieces.push({
            feature: index,
            line: part.line,
            closed,
            cut,
            airside: false,
            box: cut ? lineBox(part.line, tileSize, TOUCH) : box,
          });
    }
  });

  const meet = (a: { line: TerrainSemanticLine; box: Box }, b: typeof a): boolean =>
    boxesMeet(a.box, b.box) &&
    (endsOn(a.line, b.line, tileSize) || endsOn(b.line, a.line, tileSize));
  /** Every piece reached from `from` through pieces `through` accepts, `from` included. */
  const reached = (from: Piece[], through: (piece: Piece) => boolean): Set<Piece> => {
    const seen = new Set(from);
    for (const piece of seen)
      for (const other of pieces)
        if (!seen.has(other) && through(other) && meet(piece, other)) seen.add(other);
    return seen;
  };

  // Past the gate: closed roads that lead off a cut one.
  for (const piece of reached(
    pieces.filter((p) => p.closed && p.cut),
    (p) => p.closed,
  ))
    piece.airside = true;
  // And what no public road reaches: roads only the airfield leads to, and closed ones.
  const settled = new Set<Piece>();
  const shut = pieces.filter((p) => p.airside);
  for (const piece of pieces) {
    if (piece.airside || settled.has(piece)) continue;
    const group = reached([piece], (p) => !p.airside);
    for (const member of group) settled.add(member);
    const members = [...group];
    if (
      !members.every((m) => m.closed) &&
      !members.some((m) => m.cut || shut.some((other) => meet(m, other)))
    )
      continue;
    if (members.some((m) => open.some((road) => meet(m, road)))) continue;
    for (const member of members) member.airside = true;
  }

  if (airside.length === 0 && !pieces.some((p) => p.airside)) return { features, airside };
  const kept = new Map<number, TerrainSemanticLine[]>();
  for (const piece of pieces)
    if (piece.airside) airside.push(piece.line);
    else kept.set(piece.feature, [...(kept.get(piece.feature) ?? []), piece.line]);
  return {
    features: features.flatMap((feature, index) => {
      if (!candidates.has(index)) return [feature];
      const lines = kept.get(index);
      return lines === undefined ? [] : [{ ...feature, lines }];
    }),
    airside,
  };
}
