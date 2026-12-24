/**
 * Three-free grade separation shared by pavement and traffic: which way passes over which, how
 * high each deck stands, and how the roads joined to a raised deck climb to meet it.
 *
 * A bridge flag marks the structural span only. Many basemaps keep neither the OSM `layer` tag
 * nor any height, so a stack of ramps arrives as so many bridges with nothing to order them. The
 * inference here is that of the engineer who built them: a deck clears whatever it crosses by a
 * truck's height and its own depth, ramps fly over the roads they join, and nothing climbs
 * faster than its class of road can. It is an inference that yields a buildable interchange,
 * not a survey of the real one.
 *
 * Every rule reads only what lies near the thing it decides, so two tiles that both see a
 * crossing reach the same answer about it. What a tile cannot see (the far bank of a long
 * bridge, the ramp three hundred meters on that lifts a deck) it cannot answer for: whoever
 * grades tile by tile settles that between the tiles (see `road-grading`).
 */
import type {
  TerrainBridgeProfileSample,
  TerrainSemanticPoint,
  TerrainTransportationFeature,
} from './semantic-types';
import {
  isAeroway,
  isTracklessRail,
  isTransportLink,
  PATH_SURFACE_LIFT,
  ROAD_SURFACE_LIFT,
  type TransportKind,
  transportKind,
  transportWidth,
} from './transport-features';

/** What a way carries, for the room it needs overhead. */
export type TerrainGradeFamily = 'road' | 'rail' | 'path';

/**
 * Meters from the surface of a way to the surface of a deck crossing over it: the clear height
 * its traffic needs (5.1 m over a road, the 16 ft 9 in of US practice with resurfacing allowance
 * and well over the 14 ft legal minimum; 7 m over a railway, for double-stack trains and wires;
 * 3 m over a footpath) plus 1.4 m of girder and slab.
 */
export const TERRAIN_GRADE_SEPARATION: Readonly<Record<TerrainGradeFamily, number>> = {
  road: 6.5,
  rail: 8.4,
  path: 4.4,
};
/** Meters a deck stands over ground it spans with nothing mapped beneath (water, mostly). */
const FREE_CLEARANCE: Readonly<Record<TerrainGradeFamily, number>> = { road: 6, rail: 6, path: 3 };
/** A clipped or dangling end is taken to carry on as structure for this many meters. */
const FREE_END_DEPTH = 120;
/** Meters between a deck's end and a tunnel's within which the deck lands at the portal. */
const PORTAL_JOIN = 0.5;
/** No inferred deck stands higher than this above the profile its ends give it. */
const MAX_RISE = 30;
/** Meters a deck may rise above where it would stand alone to stay level with one beside it. */
const BESIDE_ALLOWANCE = 2.5;
/**
 * Meters between the paving of two decks running the same way under which they are one surface,
 * level throughout: carriageways mapped closer than they are wide, a ramp where it merges.
 */
const ABREAST_GAP = 1;
/** Meters along two decks from where they cross within which neither counts as beside the other. */
const STACKED_HOLD = 40;
/** Longest stretch (m), to either side of a crossing, that a deck is held clear of another. */
const LONGEST_HOLD = 120;
/** Meters along two decks from where they join within which their paving is one surface. */
const MERGE_REACH = 150;
/** Meters along two ways within which crossings of a way and its twin are one crossing. */
const TWIN_REACH = 80;
/** Times that decks crossing on the level are looked at for others they tie to them. */
const LEVEL_ROUNDS = 4;
/** Times a set of decks that cannot be placed is given another arrangement before it is left be. */
const MAX_REMEDIES = 24;
/** Meters from a bridge within which a way can cross it or climb to it, and the cell that sorts by. */
const BRIDGE_REACH = 260;
const BRIDGE_ZONE = 64;
/** Meters one deck's span must stand over another's, where they cross, to be taken as the upper. */
const SPAN_MARGIN = 3;
/** Meters along a structure past which its distance from the ground no longer orders decks. */
const LOCAL_DEPTH = 150;
/** Meters along a deck from its landing over which it stops following the ground drawn there. */
const ANCHOR_REACH = 40;
/** Meters along two ways within which a join between them makes a crossing a junction. */
const JUNCTION_REACH = 8;
/**
 * Meters along a deck from a join with a street within which what runs in that street, or on its
 * sidewalk, crosses the deck on the level: half a wide avenue and its far sidewalk.
 */
const STREET_REACH = 24;
/** Meters past the edge of a street's paving that a tram in it, or a footway along it, may lie. */
const IN_STREET: Readonly<Record<TerrainGradeFamily, number>> = { road: 0, rail: 1, path: 6 };
/** Share of a tram line's length in the paving of streets over which it is a street's tram. */
const STREET_TRAM_SHARE = 0.5;
/** Meters between the paving of a road's deck and of a sidewalk's under which the road carries it. */
const SIDEWALK_GAP = 10;
/** Lift (m) below which a ground road counts as lying on the ground. */
const LIFT_EPSILON = 0.02;
/** Lift (m) at which a climbing road's cross-section has left the ground's crossfall behind. */
const FLAT_LIFT = 0.6;
/**
 * Height (m) between the surfaces of two roads whose paving overlaps, up to which the one is laid
 * in the other's, and past which they are left as two: for roads joined nearby, and for others.
 * No two roads pass over each other with so little between them.
 */
const JOINED_LEVEL: readonly [within: number, beyond: number] = [2.5, 4];
const LOOSE_LEVEL: readonly [within: number, beyond: number] = [1, 1.6];
/**
 * Meters along a road over which it comes back to its own height from where it is laid in
 * another's: at least, for each meter between the two (which adds 0.04 to its grade), and at most.
 */
const EASE_LEAST = 10;
const EASE_RATE = 37;
const EASE_MOST = 45;
/** Meters past the end of a way within which another's paving still counts as over its own. */
const END_REACH = 0.5;
/** Meters a road at rest on the ground must be moved by to be given a profile for it. */
const MOVED_EPSILON = 0.05;
/**
 * Share of its class's grade by which a deck may fall steeper than the line between the ends of
 * its span, where that line is steep: what brings it back to the line after a crossing or the
 * ground has lifted it. A span less steep than the rest of its class's grade keeps that grade.
 */
const STEEP_SPAN_MARGIN = 0.5;

export interface GradeSeparationOptions {
  /**
   * Ways that cross, join and carry approaches like any other but are not returned: the
   * neighboring tiles' roads, in the frame of `features`.
   */
  context?: readonly TerrainTransportationFeature[];
  /**
   * Join line ends lying within this many meters of each other without sharing a vertex, as the
   * two halves of a road cut at a tile edge do (default 0: only shared vertices join).
   */
  endTolerance?: number;
  /** Meters between profile samples (default 4). */
  spacing?: number;
  /**
   * Carry each returned way's profile on into the context way joined to its end, this many
   * meters: a tile's road reaches a little past its edge, into the half its neighbor holds.
   */
  extend?: number;
  /**
   * `groundAt` is not the ground the roads will be drawn on (it reads one elevation level for
   * a tile and its neighbors alike): record with each sample the ground it was graded over, so
   * the profile can be moved onto the real ground where it rests on it. See
   * `TerrainBridgeProfileSample.anchor`.
   */
  anchored?: boolean;
  /**
   * Where tunnels open, in the frame of `features` (tile-normalized): a deck that ends at one
   * lands on the ground there, as a bore's floor begins at the ground at its portal
   * (tunnel-portals.ts). Tunnels take no part in the grading, so such an end was free and held a
   * clearance over the ground, a wall over the tunnel's mouth. Default: the ends of the tunnels
   * among `features` and `context`.
   */
  portals?: readonly TerrainSemanticPoint[];
  /**
   * Called with the profile of every way that was given one, the context's ways among them
   * (which are not returned): what this pass made of the roads around `features` as well as
   * of `features`. Each way's own stations only, in the frame of `features`.
   */
  profiled?: (
    feature: TerrainTransportationFeature,
    line: number,
    samples: readonly TerrainBridgeProfileSample[],
  ) => void;
}

interface Way {
  feature: TerrainTransportationFeature;
  /** Index into the returned features, or -1 for context. */
  output: number;
  line: number;
  bridge: boolean;
  family: TerrainGradeFamily;
  kind: TransportKind;
  lift: number;
  grade: number;
  halfWidth: number;
  layer: number | undefined;
  /**
   * Where a deck of this kind stands among decks that cross it with no layer mapped, lowest
   * first: footbridges and railways, freeway carriageways, streets, then ramps.
   */
  standing: number;
  /** A marked crossing of a road: part of the road it crosses, at that road's height. */
  crosswalk: boolean;
  /** The sidewalk of a road, mapped as a way of its own. */
  sidewalk: boolean;
  /** Rails that may be laid in a street's paving. */
  tram: boolean;
  /** A tram whose rails do lie in streets, for most of its length: it stands where they do. */
  inStreet: boolean;
  points: TerrainSemanticPoint[];
  /** Node of each point; nodes of a way are contiguous from `first`. */
  vertexNodes: number[];
  first: number;
  count: number;
}

interface Crossing {
  upper: number;
  /** Arc distance along the upper way. */
  at: number;
  lower: number;
  /** Arc distance along the lower way. */
  beneath: number;
  lowerNode: number;
  separation: number;
  /** Half-length (m) of the upper way held clear, and of the lower way kept beneath it. */
  hold: number;
  under: number;
  /** Waiting to be looked at again. */
  queued: boolean;
  /** Index of the meeting it was made from, and of this crossing. */
  meeting: number;
  /** Whether the meeting's first way is the upper. */
  first: boolean;
  /**
   * How surely the upper way is the upper: 5 a deck over a road on the ground, 4 the mapped
   * layer, 3 the ground the spans stand on, 2 what the decks carry, 1 how far each has come
   * from its landing, 0 their bearing.
   */
  confidence: number;
  /** Turned over after its first arrangement could not be placed. */
  flipped: boolean;
  /** Given up: the two ways meet on the level there. */
  dropped: boolean;
}

/** Steepest sustained grade of a class of way; stairs climb as stairs do. */
function maxGrade(feature: TerrainTransportationFeature, kind: TransportKind): number {
  const category = (feature.subclass ?? feature.class).toLowerCase();
  if (kind === 'rail') return /light|tram|subway|monorail|funicular/.test(category) ? 0.06 : 0.03;
  if (kind === 'path') return /steps/.test(category) ? 0.5 : 0.1;
  if (kind === 'service') return 0.1;
  const link = isTransportLink(feature);
  if (kind === 'motorway') return link ? 0.07 : 0.05;
  if (link) return 0.08;
  if (/^(trunk|primary)/.test(category)) return 0.06;
  if (/^(secondary|tertiary)/.test(category)) return 0.07;
  return 0.08;
}

/**
 * Whether a way takes part in grade separation at all: not a tunnel, a ferry or airside
 * pavement, not a railway line without a track (a station's outline is no railway to clear), and
 * not a way whose heights were surveyed or authored. Of a way that does, the
 * grading reads its lines and `class`, `subclass`, `service`, `link`, `width`, `lanes`, `oneway`,
 * `layer` and `bridge`, and nothing else: `RoadSeparationKind` (road-separation.ts) carries
 * exactly those to wherever a tile is graded, so a property read here must be added there.
 */
export function gradeSeparationEligible(feature: TerrainTransportationFeature): boolean {
  return (
    !feature.tunnel &&
    feature.deckElevation === undefined &&
    !feature.bridgeConnections?.length &&
    !feature.bridgeApproachProfile?.length &&
    feature.class !== 'ferry' &&
    feature.subclass !== 'ferry' &&
    !isAeroway(feature) &&
    !(transportKind(feature) === 'rail' && isTracklessRail(feature))
  );
}

/**
 * Which of two roads keeps its height where their paving meets, the greater first: a railway,
 * then roads by class, then what lies in a street or beside it.
 */
function precedence(way: Way): number {
  if (way.family === 'path') return way.crosswalk ? 0 : 1;
  if (way.family === 'rail') return way.inStreet ? 2 : 20;
  const detail = (way.feature.subclass ?? way.feature.class).toLowerCase();
  const order =
    way.kind === 'motorway'
      ? 9
      : /^trunk/.test(detail)
        ? 8
        : /^primary/.test(detail)
          ? 7
          : /^secondary/.test(detail)
            ? 6
            : /^tertiary/.test(detail)
              ? 5
              : way.kind === 'service' || /busway/.test(detail)
                ? 3
                : 4;
  return isTransportLink(way.feature) ? order - 0.5 : order;
}

/** A binary max-heap of node numbers by a key captured on insertion. */
class Heap {
  private readonly nodes: number[] = [];
  private readonly keys: number[] = [];
  get size(): number {
    return this.nodes.length;
  }
  push(node: number, key: number): void {
    let i = this.nodes.length;
    this.nodes.push(node);
    this.keys.push(key);
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if ((this.keys[parent] as number) >= key) break;
      this.nodes[i] = this.nodes[parent] as number;
      this.keys[i] = this.keys[parent] as number;
      i = parent;
    }
    this.nodes[i] = node;
    this.keys[i] = key;
  }
  pop(): [node: number, key: number] {
    const top: [number, number] = [this.nodes[0] as number, this.keys[0] as number];
    const node = this.nodes.pop() as number,
      key = this.keys.pop() as number;
    const size = this.nodes.length;
    if (size > 0) {
      let i = 0;
      for (;;) {
        let child = 2 * i + 1;
        if (child >= size) break;
        if (child + 1 < size && (this.keys[child + 1] as number) > (this.keys[child] as number))
          child++;
        if ((this.keys[child] as number) <= key) break;
        this.nodes[i] = this.nodes[child] as number;
        this.keys[i] = this.keys[child] as number;
        i = child;
      }
      this.nodes[i] = node;
      this.keys[i] = key;
    }
    return top;
  }
}

/**
 * Give every inferred bridge, and every road that must climb to one, a sampled height profile
 * (`bridgeApproachProfile`), leaving surveyed and authored heights alone.
 *
 * - A deck meets the roads at its ends where they stand, spans straight between them, and rises
 *   toward a free clearance over ground with nothing mapped beneath it.
 * - Wherever it crosses another way without sharing a vertex it clears that way's surface by
 *   `TERRAIN_GRADE_SEPARATION`, held across the lower way's width. Between two bridges the
 *   mapped `layer` decides which is on top; without one, the deck whose span already stands
 *   well above the other's, then what each carries (ramps over streets over freeway
 *   carriageways and railways), then the one farther along its structure from where it lands.
 *   Carriageways side by side are one road to what crosses them: over both, or under both.
 * - What belongs to a street is not separated from it: a crosswalk stands at the height of the
 *   road it crosses, and a tram in a street, or a footway along it, crosses on the level
 *   whatever the street itself is joined to there.
 * - Decks whose paving overlaps (carriageways mapped closer than they are wide, a ramp where
 *   it merges, the tram in a street and a road's own sidewalk) are one surface, level with each
 *   other; decks a little apart are level as far as a few meters' difference goes.
 * - Where roads meet, one surface: whichever ranks lower is laid in the plane of the other as far
 *   as their paving overlaps, tilted across its own line if the other slopes there, and comes
 *   back to its own height beyond it.
 * - A deck falls away from that height no faster than its class allows, or, between ends that
 *   stand farther apart than that grade covers, as steeply as the line between them and a margin
 *   more. Where it reaches its end still raised, the roads joined to it there carry the rest of
 *   the descent, each at its own grade. Such a road fits beneath every deck that passes over
 *   it: it never lifts one.
 * - Decks that no heights can satisfy (each must clear the other, or is tied to it, before it
 *   has the length to fall a story) are given another arrangement: a crossing turned over,
 *   two decks no longer held level, or at the last a crossing on the level.
 *
 * `groundAt` takes tile-local meters and, for callers that level roads along their own direction,
 * the unit direction of the way at that point (zero for the ground at the point itself).
 * Coordinates and profiles stay tile-normalized.
 */
export function gradeTransportSeparations(
  features: readonly TerrainTransportationFeature[],
  tileSize: number,
  groundAt: (x: number, z: number, dx: number, dz: number) => number,
  options: GradeSeparationOptions = {},
): readonly TerrainTransportationFeature[] {
  const steps = gradeTransportSeparationSteps(features, tileSize, groundAt, options);
  for (;;) {
    const step = steps.next();
    if (step.done) return step.value;
  }
}

/**
 * `gradeTransportSeparations` as resumable steps of a few milliseconds each: a host on the main
 * thread runs them until its time for the frame is up and carries on in the next. An interchange
 * with its neighbors is tens of thousands of stations, too long to hold a frame for.
 */
export function* gradeTransportSeparationSteps(
  features: readonly TerrainTransportationFeature[],
  tileSize: number,
  groundAt: (x: number, z: number, dx: number, dz: number) => number,
  options: GradeSeparationOptions = {},
): Generator<undefined, readonly TerrainTransportationFeature[], undefined> {
  const context = options.context ?? [];
  if (
    !features.some((f) => f.bridge && gradeSeparationEligible(f)) &&
    !context.some((f) => f.bridge && gradeSeparationEligible(f))
  )
    return features;
  const spacing = Math.max(1, options.spacing ?? 4);
  // A way far from every bridge neither crosses one nor climbs to one: leave it out. A tile
  // with one overpass among a thousand streets then costs little more than the overpass.
  const nearBridge = new Set<number>();
  const zone = (x: number, z: number): number =>
    (Math.floor(x / BRIDGE_ZONE) + 32768) * 65536 + Math.floor(z / BRIDGE_ZONE) + 32768;
  for (const list of [features, context])
    for (const feature of list) {
      if (!feature.bridge || !gradeSeparationEligible(feature)) continue;
      for (const line of feature.lines)
        for (let i = 0; i + 1 < line.length; i++) {
          const a = line[i] as TerrainSemanticPoint,
            b = line[i + 1] as TerrainSemanticPoint;
          const lowX = Math.floor((Math.min(a[0], b[0]) * tileSize - BRIDGE_REACH) / BRIDGE_ZONE),
            highX = Math.floor((Math.max(a[0], b[0]) * tileSize + BRIDGE_REACH) / BRIDGE_ZONE),
            lowZ = Math.floor((Math.min(a[1], b[1]) * tileSize - BRIDGE_REACH) / BRIDGE_ZONE),
            highZ = Math.floor((Math.max(a[1], b[1]) * tileSize + BRIDGE_REACH) / BRIDGE_ZONE);
          for (let x = lowX; x <= highX; x++)
            for (let z = lowZ; z <= highZ; z++)
              nearBridge.add(zone(x * BRIDGE_ZONE, z * BRIDGE_ZONE));
        }
    }

  // --- Ways and their stations. ---
  const ways: Way[] = [];
  const xs: number[] = [],
    zs: number[] = [],
    along: number[] = [],
    tangentX: number[] = [],
    tangentZ: number[] = [],
    wayOf: number[] = [];
  const addWays = (feature: TerrainTransportationFeature, output: number): void => {
    if (!gradeSeparationEligible(feature)) return;
    const kind = transportKind(feature);
    const family: TerrainGradeFamily = kind === 'rail' ? 'rail' : kind === 'path' ? 'path' : 'road';
    const detail = (feature.subclass ?? feature.class).toLowerCase();
    feature.lines.forEach((line, lineIndex) => {
      const points: TerrainSemanticPoint[] = [];
      for (const [u, v] of line) {
        const p: TerrainSemanticPoint = [u * tileSize, v * tileSize];
        const last = points.at(-1);
        if (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) >= 1e-4) points.push(p);
      }
      if (points.length < 2) return;
      if (!feature.bridge && !points.some((p) => nearBridge.has(zone(p[0], p[1])))) return;
      const way: Way = {
        feature,
        output,
        line: lineIndex,
        bridge: feature.bridge === true,
        family,
        kind,
        lift: kind === 'path' ? PATH_SURFACE_LIFT : ROAD_SURFACE_LIFT,
        grade: maxGrade(feature, kind),
        halfWidth: transportWidth(feature, kind) / 2,
        layer: feature.layer,
        standing:
          kind === 'path'
            ? 0
            : kind === 'rail' || (kind === 'motorway' && !isTransportLink(feature))
              ? 1
              : isTransportLink(feature)
                ? 3
                : 2,
        crosswalk: family === 'path' && detail === 'crossing',
        sidewalk: family === 'path' && detail === 'sidewalk',
        // Light rail shares a street on the ground; on a bridge it has a deck of its own, over
        // or under the road's.
        tram:
          family === 'rail' &&
          (/tram|streetcar/.test(detail) || (!feature.bridge && /light_rail/.test(detail))),
        inStreet: false,
        points,
        vertexNodes: [],
        first: xs.length,
        count: 0,
      };
      const index = ways.length;
      let distance = 0;
      const direction = (i: number): TerrainSemanticPoint => {
        const a = points[i] as TerrainSemanticPoint,
          b = points[i + 1] as TerrainSemanticPoint;
        const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
      };
      for (let i = 0; i + 1 < points.length; i++) {
        const a = points[i] as TerrainSemanticPoint,
          b = points[i + 1] as TerrainSemanticPoint;
        const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const [dx, dz] = direction(i);
        const steps = Math.max(1, Math.ceil(length / spacing));
        for (let j = i === 0 ? 0 : 1; j <= steps; j++) {
          const t = j / steps;
          let tx = dx,
            tz = dz;
          // A vertex takes the bisector of the segments it joins.
          if (j === steps && i + 2 < points.length) {
            const [nx, nz] = direction(i + 1);
            const sum = Math.hypot(dx + nx, dz + nz);
            if (sum > 1e-6) {
              tx = (dx + nx) / sum;
              tz = (dz + nz) / sum;
            }
          }
          if (j === 0 || j === steps) way.vertexNodes.push(xs.length);
          xs.push(a[0] + (b[0] - a[0]) * t);
          zs.push(a[1] + (b[1] - a[1]) * t);
          along.push(distance + length * t);
          tangentX.push(tx);
          tangentZ.push(tz);
          wayOf.push(index);
        }
        distance += length;
      }
      way.count = xs.length - way.first;
      ways.push(way);
    });
  };
  for (let index = 0; index < features.length; index++) {
    addWays(features[index] as TerrainTransportationFeature, index);
    if ((index & 255) === 255) yield;
  }
  for (let index = 0; index < context.length; index++) {
    addWays(context[index] as TerrainTransportationFeature, -1);
    if ((index & 255) === 255) yield;
  }
  yield;
  const nodeCount = xs.length;
  const wayAt = (node: number): Way => ways[wayOf[node] as number] as Way;

  // --- Joins: ways meet where they share a vertex. ---
  const links: (number[] | undefined)[] = new Array(nodeCount);
  const link = (a: number, b: number): void => {
    if (a === b) return;
    let list = links[a];
    if (!list) {
      list = [];
      links[a] = list;
    }
    if (!list.includes(b)) list.push(b);
    list = links[b];
    if (!list) {
      list = [];
      links[b] = list;
    }
    if (!list.includes(a)) list.push(a);
  };
  const effectiveLayer = (way: Way): number =>
    way.bridge ? Math.max(1, way.layer ?? 1) : (way.layer ?? 0);
  const joins = (a: Way, aEnd: boolean, b: Way, bEnd: boolean): boolean => {
    if (a.bridge === b.bridge) return effectiveLayer(a) === effectiveLayer(b);
    // A deck meets the ground only at an end: its own, or that of a way that climbs to it. A
    // vertex inside both is a road passing beneath that a mapper tied to the bridge.
    return aEnd || bEnd;
  };
  const vertexKey = (node: number): number =>
    (Math.round((xs[node] as number) * 10) + 0x2000000) * 0x4000000 +
    Math.round((zs[node] as number) * 10) +
    0x2000000;
  const shared = new Map<number, number[]>();
  for (const way of ways)
    for (const node of way.vertexNodes) {
      const key = vertexKey(node);
      const list = shared.get(key);
      if (list) list.push(node);
      else shared.set(key, [node]);
    }
  const isEnd = (node: number): boolean => {
    const way = wayAt(node);
    return node === way.first || node === way.first + way.count - 1;
  };
  for (const list of shared.values())
    for (let i = 0; i < list.length; i++)
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i] as number,
          b = list[j] as number;
        if (joins(wayAt(a), isEnd(a), wayAt(b), isEnd(b))) link(a, b);
      }
  yield;
  // Spatial index of every way's mapped segments, for loose ends and crossings.
  const cellSize = 24;
  type Segment = { way: number; index: number };
  const grid = new Map<number, Segment[]>();
  const cellKey = (x: number, z: number): number => (x + 0x100000) * 0x200000 + z + 0x100000;
  const segmentCells = (way: Way, index: number, visit: (key: number) => void, pad = 0): void => {
    const a = way.points[index] as TerrainSemanticPoint,
      b = way.points[index + 1] as TerrainSemanticPoint;
    const minX = Math.floor((Math.min(a[0], b[0]) - pad) / cellSize),
      maxX = Math.floor((Math.max(a[0], b[0]) + pad) / cellSize),
      minZ = Math.floor((Math.min(a[1], b[1]) - pad) / cellSize),
      maxZ = Math.floor((Math.max(a[1], b[1]) + pad) / cellSize);
    for (let x = minX; x <= maxX; x++) for (let z = minZ; z <= maxZ; z++) visit(cellKey(x, z));
  };
  ways.forEach((way, w) => {
    for (let index = 0; index + 1 < way.points.length; index++)
      segmentCells(way, index, (key) => {
        const list = grid.get(key);
        if (list) list.push({ way: w, index });
        else grid.set(key, [{ way: w, index }]);
      });
  });
  /** The node of `way` nearest arc distance `at`. */
  const nodeNear = (way: Way, at: number): number => {
    let low = way.first,
      high = way.first + way.count - 1;
    while (low + 1 < high) {
      const middle = (low + high) >> 1;
      if ((along[middle] as number) <= at) low = middle;
      else high = middle;
    }
    return at - (along[low] as number) <= (along[high] as number) - at ? low : high;
  };
  // An end that shares no vertex may still lie on another way: tile simplification drops the
  // vertex of a straight road where a side road meets it, and the two halves of a way cut at a
  // tile edge end a few decimeters apart. Join each loose end to the nearest way within reach,
  // one of its own kind before any other. Where that vertex joined several side roads, they
  // still share it with each other, and the road through it runs past them all: ends that meet
  // only ends, on the ground, are joined to a road on the ground that runs through them.
  const reach = Math.max(0.6, options.endTolerance ?? 0);
  const mended: [number, number][] = [];
  ways.forEach((way, w) => {
    for (const node of [way.first, way.first + way.count - 1]) {
      const met = links[node];
      if (met && (way.bridge || met.some((other) => !isEnd(other) || wayAt(other).bridge)))
        continue;
      const x = xs[node] as number,
        z = zs[node] as number;
      let best = -1,
        bestScore = Number.POSITIVE_INFINITY;
      const seen = new Set<Segment>();
      for (
        let cx = Math.floor((x - reach) / cellSize);
        cx <= Math.floor((x + reach) / cellSize);
        cx++
      )
        for (
          let cz = Math.floor((z - reach) / cellSize);
          cz <= Math.floor((z + reach) / cellSize);
          cz++
        )
          for (const segment of grid.get(cellKey(cx, cz)) ?? []) {
            if (segment.way === w || seen.has(segment)) continue;
            seen.add(segment);
            const other = ways[segment.way] as Way;
            const a = other.points[segment.index] as TerrainSemanticPoint,
              b = other.points[segment.index + 1] as TerrainSemanticPoint;
            const dx = b[0] - a[0],
              dz = b[1] - a[1];
            const length2 = dx * dx + dz * dz;
            const t = length2
              ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / length2))
              : 0;
            const distance = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
            if (distance > reach) continue;
            const target = nodeNear(
              other,
              (along[other.vertexNodes[segment.index] as number] as number) +
                t * Math.sqrt(length2),
            );
            // A deck's loose end lands on a road; a road's loose end never climbs onto a deck
            // it merely passes beneath.
            if (!joins(way, true, other, isEnd(target))) continue;
            if (met && (other.bridge || other.family !== way.family || isEnd(target))) continue;
            if (!way.bridge && other.bridge && !isEnd(target)) continue;
            const score =
              distance +
              (other.family === way.family ? 0 : reach) +
              (other.bridge === way.bridge ? 0 : reach);
            if (score < bestScore) {
              bestScore = score;
              best = target;
            }
          }
      if (best < 0) continue;
      if (met) mended.push([node, best]);
      else link(node, best);
    }
  });
  for (const [node, on] of mended) link(node, on);

  yield;
  // --- Streets and what lies in them. ---
  // Stations by cell, to find the roads around a point.
  const stationCell = 20;
  const stationCells = new Map<number, number[]>();
  const stationKey = (x: number, z: number): number =>
    (Math.floor(x / stationCell) + 0x100000) * 0x200000 + Math.floor(z / stationCell) + 0x100000;
  const hasTrams = ways.some((way) => way.tram);
  if (hasTrams || ways.some((way) => way.bridge && way.sidewalk))
    for (const way of ways) {
      if (way.family !== 'road') continue;
      for (let node = way.first; node < way.first + way.count; node++) {
        const key = stationKey(xs[node] as number, zs[node] as number);
        const list = stationCells.get(key);
        if (list) list.push(node);
        else stationCells.set(key, [node]);
      }
    }
  /**
   * The station of road `other` runs with way `node` lies on and has it within `margin` meters of
   * its paving: the distance between the paving of the two, else undefined.
   */
  const gapAlong = (node: number, other: number, margin: number): number | undefined => {
    const road = wayAt(other);
    const ox = (xs[other] as number) - (xs[node] as number),
      oz = (zs[other] as number) - (zs[node] as number);
    const tx = tangentX[other] as number,
      tz = tangentZ[other] as number;
    if (Math.abs(tx * (tangentX[node] as number) + tz * (tangentZ[node] as number)) < 0.9)
      return undefined;
    // Across from each other rather than ahead, to within a station's spacing.
    if (Math.abs(ox * tx + oz * tz) > spacing) return undefined;
    const gap = Math.abs(ox * tz - oz * tx) - road.halfWidth;
    return gap <= margin ? gap : undefined;
  };
  /** The road station nearest across from `node`, its way as `accept` wants, within `margin`. */
  const roadBeside = (node: number, margin: number, accept: (road: Way) => boolean): number => {
    const x = xs[node] as number,
      z = zs[node] as number;
    let best = -1,
      nearest = Number.POSITIVE_INFINITY;
    for (let dx = -1; dx <= 1; dx++)
      for (let dz = -1; dz <= 1; dz++)
        for (const other of stationCells.get(
          stationKey(x + dx * stationCell, z + dz * stationCell),
        ) ?? []) {
          if (!accept(wayAt(other))) continue;
          if (gapAlong(node, other, margin) === undefined) continue;
          const distance =
            Math.hypot((xs[other] as number) - x, (zs[other] as number) - z) -
            wayAt(other).halfWidth;
          if (distance >= nearest) continue;
          best = other;
          nearest = distance;
        }
    return best;
  };
  if (hasTrams)
    for (const way of ways) {
      if (!way.tram) continue;
      let within = 0;
      for (let node = way.first; node < way.first + way.count; node++)
        if (roadBeside(node, IN_STREET.rail, (road) => road.bridge === way.bridge) >= 0) within++;
      way.inStreet = within > way.count * STREET_TRAM_SHARE;
    }
  /**
   * Whether what crosses `way` at arc distance `at` (way `w`, at its `wAt`) does so in a street
   * that `way` is joined to there: the tram or the sidewalk of the avenue a bridge begins at runs
   * across the bridge's mouth, and no bridge climbs over those in the few meters it has. Asked to,
   * Seattle's 4th Avenue stood a railway's clearance over the streetcar in Jackson Street, 3 m
   * from where the two streets meet, and dragged every street around it four stories up.
   */
  const inStreetJoined = (way: Way, at: number, w: number, wAt: number): boolean => {
    const crossed = ways[w] as Way;
    if (crossed.family === 'road' || (crossed.family === 'rail' && !crossed.tram)) return false;
    const node = nodeNear(crossed, wAt);
    const margin = IN_STREET[crossed.family];
    const center = nodeNear(way, at);
    for (const step of [-1, 1])
      for (
        let own = step < 0 ? center : center + 1;
        own >= way.first &&
        own < way.first + way.count &&
        Math.abs((along[own] as number) - at) <= STREET_REACH;
        own += step
      )
        for (const target of links[own] ?? []) {
          const street = wayAt(target);
          // A street up on a deck does not carry what runs on the ground beneath it.
          if (street.family !== 'road' || street.bridge !== crossed.bridge) continue;
          // The street as far along as the crossing can be from the join.
          for (const side of [-1, 1])
            for (
              let n = side < 0 ? target : target + 1;
              n >= street.first &&
              n < street.first + street.count &&
              Math.abs((along[n] as number) - (along[target] as number)) <= STREET_REACH;
              n += side
            )
              if (gapAlong(node, n, margin) !== undefined) return true;
        }
    return false;
  };

  yield;
  // --- Heights: the ground, read only where something asks. ---
  const ground = new Float64Array(nodeCount).fill(Number.NaN);
  const groundOf = (node: number): number => {
    let value = ground[node] as number;
    if (Number.isNaN(value)) {
      value = groundAt(
        xs[node] as number,
        zs[node] as number,
        tangentX[node] as number,
        tangentZ[node] as number,
      );
      ground[node] = value;
    }
    return value;
  };
  /** Lowest surface a node may take: the ground road as mapped, or a deck's span. */
  const floor = new Float64Array(nodeCount).fill(Number.NaN);
  const floorOf = (node: number): number => {
    let value = floor[node] as number;
    if (Number.isNaN(value)) {
      value = groundOf(node) + wayAt(node).lift;
      floor[node] = value;
    }
    return value;
  };
  const height = new Float64Array(nodeCount).fill(Number.NaN);
  const heightOf = (node: number): number => {
    const value = height[node] as number;
    return Number.isNaN(value) ? floorOf(node) : value;
  };
  /** Each node's neighbors along its way and across joins, with the length between them. */
  const neighbors = (node: number, visit: (other: number, length: number) => void): void => {
    const way = wayAt(node);
    if (node > way.first) visit(node - 1, (along[node] as number) - (along[node - 1] as number));
    if (node < way.first + way.count - 1)
      visit(node + 1, (along[node + 1] as number) - (along[node] as number));
    for (const other of links[node] ?? []) visit(other, 0);
  };

  // --- Where tunnels open: a deck that ends at a portal lands on the ground there. ---
  const portalCells = new Map<number, [number, number][]>();
  const addPortal = (u: number, v: number): void => {
    const x = u * tileSize,
      z = v * tileSize;
    const key = (Math.floor(x) + 0x2000000) * 0x4000000 + Math.floor(z) + 0x2000000;
    const list = portalCells.get(key);
    if (list) list.push([x, z]);
    else portalCells.set(key, [[x, z]]);
  };
  if (options.portals) for (const [u, v] of options.portals) addPortal(u, v);
  else
    for (const list of [features, context])
      for (const feature of list) {
        if (!feature.tunnel) continue;
        for (const line of feature.lines) {
          const first = line[0],
            last = line.at(-1);
          if (first) addPortal(first[0], first[1]);
          if (last && line.length > 1) addPortal(last[0], last[1]);
        }
      }
  /** Whether a tunnel opens within half a meter of a node (a shared map node, or nearly). */
  const atPortal = (node: number): boolean => {
    if (portalCells.size === 0) return false;
    const x = xs[node] as number,
      z = zs[node] as number;
    for (let i = Math.floor(x) - 1; i <= Math.floor(x) + 1; i++)
      for (let j = Math.floor(z) - 1; j <= Math.floor(z) + 1; j++)
        for (const [px, pz] of portalCells.get((i + 0x2000000) * 0x4000000 + j + 0x2000000) ?? [])
          if (Math.hypot(px - x, pz - z) <= PORTAL_JOIN) return true;
    return false;
  };

  // --- Decks: spans between the roads at their ends. ---
  const depth = new Float64Array(nodeCount).fill(Number.POSITIVE_INFINITY);
  /**
   * For each deck node, the ground road's node where the structure lands nearest along it, or -1
   * where that is a tunnel's portal or a loose end. (A bore's floor begins at the ground graded
   * here, not at the ground a tile draws: a deck moved onto the drawn ground there, see
   * `anchorOf`, stood a step below the tunnel's mouth.)
   */
  const landing = new Int32Array(nodeCount).fill(-1);
  /** For each deck node, meters from that landing within which the deck stays in its tile. */
  const within = new Float64Array(nodeCount).fill(Number.POSITIVE_INFINITY);
  const sameTile = (a: number, b: number): boolean =>
    Math.floor((xs[a] as number) / tileSize) === Math.floor((xs[b] as number) / tileSize) &&
    Math.floor((zs[a] as number) / tileSize) === Math.floor((zs[b] as number) / tileSize);
  /** The ground at a node itself, not leveled along its way. */
  const spot = (node: number): number => groundAt(xs[node] as number, zs[node] as number, 0, 0);
  /**
   * Grade (m/m) at which a deck falls from each station to the next, where that is steeper than
   * its class allows (see `STEEP_SPAN_MARGIN`); zero elsewhere.
   */
  const steeper = new Float64Array(nodeCount);
  const component = new Int32Array(nodeCount).fill(-1);
  let components = 0;
  for (const seed of ways) {
    if (!seed.bridge || component[seed.first] !== -1) continue;
    const id = components++;
    if ((id & 7) === 7) yield;
    const members: number[] = [];
    const stack = [seed.first];
    component[seed.first] = id;
    while (stack.length) {
      const node = stack.pop() as number;
      members.push(node);
      neighbors(node, (other) => {
        if (component[other] !== -1 || !wayAt(other).bridge) return;
        component[other] = id;
        stack.push(other);
      });
    }
    // Points of the structure that matter to its shape: its ends and its joins. Joined points
    // are one point (`group`); those where it meets the ground, or where the map or the tile
    // stops short, have a known height.
    const group = new Map<number, number>();
    const find = (node: number): number => {
      let root = node;
      while (group.get(root) !== root) root = group.get(root) as number;
      group.set(node, root);
      return root;
    };
    const fixed = new Map<number, number>();
    const sources: { node: number; start: number; on: number }[] = [];
    for (const node of members) {
      const joined = links[node];
      if (!joined && !isEnd(node)) continue;
      if (!group.has(node)) group.set(node, node);
      for (const other of joined ?? []) {
        if (!wayAt(other).bridge) continue;
        if (!group.has(other)) group.set(other, other);
        group.set(find(node), find(other));
      }
    }
    for (const node of group.keys()) {
      let lands = Number.NEGATIVE_INFINITY,
        on = -1;
      for (const other of links[node] ?? []) {
        if (wayAt(other).bridge || floorOf(other) <= lands) continue;
        lands = floorOf(other);
        on = other;
      }
      // An end at a tunnel's portal lands on the ground there, where the bore's road begins: the
      // ground at the portal itself, since the ground leveled along the way reads the hill.
      const portal = lands === Number.NEGATIVE_INFINITY && isEnd(node) && atPortal(node);
      if (portal) lands = spot(node) + wayAt(node).lift;
      const free = lands === Number.NEGATIVE_INFINITY && !links[node];
      if (free) lands = groundOf(node) + FREE_CLEARANCE[wayAt(node).family];
      if (lands === Number.NEGATIVE_INFINITY) continue;
      const root = find(node);
      fixed.set(root, Math.max(fixed.get(root) ?? Number.NEGATIVE_INFINITY, lands));
      sources.push({ node, start: free ? FREE_END_DEPTH : 0, on });
    }
    // How far along the structure each point is from the ground.
    const heap = new Heap();
    for (const source of sources) {
      if (source.start >= (depth[source.node] as number)) continue;
      depth[source.node] = source.start;
      landing[source.node] = source.on;
      heap.push(source.node, -source.start);
    }
    while (heap.size) {
      const [node, key] = heap.pop();
      if (-key > (depth[node] as number)) continue;
      neighbors(node, (other, length) => {
        if (component[other] !== id) return;
        const next = -key + length;
        if (next >= (depth[other] as number)) return;
        depth[other] = next;
        const on = landing[node] as number;
        landing[other] = on;
        within[other] = Math.min(
          within[node] as number,
          on < 0 || sameTile(on, other) ? Number.POSITIVE_INFINITY : -key,
        );
        heap.push(other, -next);
      });
    }
    // Between its known heights the structure runs straight: along one span the chord between
    // its banks, and through a junction of spans the height that leaves every span straight
    // (each junction the average of its neighbors, weighted by how near they are).
    const spans: { from: number; to: number; a: number; b: number; length: number }[] = [];
    const structure = new Set<number>();
    for (const node of members) structure.add(wayOf[node] as number);
    for (const w of structure) {
      const way = ways[w] as Way;
      let previous = -1;
      for (let node = way.first; node < way.first + way.count; node++) {
        if (!group.has(node)) continue;
        if (previous >= 0)
          spans.push({
            from: previous,
            to: node,
            a: find(previous),
            b: find(node),
            length: Math.max(1e-3, (along[node] as number) - (along[previous] as number)),
          });
        previous = node;
      }
    }
    const level = new Map<number, number>(fixed);
    if (fixed.size > 0) {
      let mean = 0;
      for (const value of fixed.values()) mean += value / fixed.size;
      const free = [...new Set([...group.keys()].map(find))].filter((root) => !fixed.has(root));
      for (const root of free) level.set(root, mean);
      for (let pass = 0; pass < 200 && free.length > 0; pass++) {
        let moved = 0;
        for (const root of free) {
          let total = 0,
            weight = 0;
          for (const span of spans) {
            if (span.a === span.b || (span.a !== root && span.b !== root)) continue;
            const other = span.a === root ? span.b : span.a;
            total += (level.get(other) as number) / span.length;
            weight += 1 / span.length;
          }
          if (weight === 0) continue;
          const next = total / weight;
          moved = Math.max(moved, Math.abs(next - (level.get(root) as number)));
          level.set(root, next);
        }
        if (moved < 1e-3) break;
      }
    }
    const chord = new Map<number, number>();
    for (const span of spans) {
      const from = level.get(span.a),
        to = level.get(span.b);
      if (from === undefined || to === undefined) continue;
      for (let node = span.from; node <= span.to; node++)
        chord.set(
          node,
          from +
            ((to - from) * ((along[node] as number) - (along[span.from] as number))) / span.length,
        );
      // Where its ends lie so far apart that its class's grade would hardly bring it back to the
      // line between them (a viaduct down a hillside), the deck is as steep as that line, and
      // steeper by a margin to come back to it after whatever lifted it. Held to its class, it
      // could not come down: it reached its lower end stories up, and the streets there climbed
      // to meet it.
      const grade = wayAt(span.from).grade;
      const rate = Math.abs(to - from) / span.length + grade * STEEP_SPAN_MARGIN;
      if (rate > grade)
        for (let node = span.from; node < span.to; node++)
          steeper[node] = Math.max(steeper[node] as number, rate);
    }
    for (const node of members) {
      const way = wayAt(node);
      const clearance = FREE_CLEARANCE[way.family];
      const below = groundOf(node);
      const reach = depth[node] as number;
      const hump = Math.min(
        clearance,
        way.lift + way.grade * (Number.isFinite(reach) ? reach : FREE_END_DEPTH),
      );
      floor[node] = Math.max(chord.get(node) ?? below + clearance, below + hump);
    }
  }

  yield;
  // --- Crossings: where one way passes over another without meeting it. ---
  interface Meeting {
    a: number;
    aAt: number;
    /** East-west share of the way's direction at the crossing. */
    ax: number;
    b: number;
    bAt: number;
    bx: number;
    sine: number;
  }
  const meetings: Meeting[] = [];
  /** Decks that cross on the level, as the node of each, in turn. */
  const atGrade: number[] = [];
  // Each pair of segments is looked at once, however many cells they share.
  const seen = new Set<number>();
  const segmentBase: number[] = [];
  let segmentCount = 0;
  for (const way of ways) {
    segmentBase.push(segmentCount);
    segmentCount += way.points.length - 1;
  }
  /** Whether `way` near arc distance `at` is joined to way `other` near its `otherAt`. */
  const joinedNear = (way: Way, at: number, other: number, otherAt: number): boolean => {
    const center = nodeNear(way, at);
    for (const step of [-1, 1])
      for (
        let node = step < 0 ? center : center + 1;
        node >= way.first &&
        node < way.first + way.count &&
        Math.abs((along[node] as number) - at) <= JUNCTION_REACH;
        node += step
      )
        for (const target of links[node] ?? [])
          if (
            wayOf[target] === other &&
            Math.abs((along[target] as number) - otherAt) <= JUNCTION_REACH
          )
            return true;
    return false;
  };
  for (let w = 0, visited = 0; w < ways.length; w++) {
    const way = ways[w] as Way;
    if (!way.bridge) continue;
    if ((++visited & 15) === 0) yield;
    for (let index = 0; index + 1 < way.points.length; index++) {
      const a = way.points[index] as TerrainSemanticPoint,
        b = way.points[index + 1] as TerrainSemanticPoint;
      const rx = b[0] - a[0],
        rz = b[1] - a[1];
      const length = Math.hypot(rx, rz);
      const own = (segmentBase[w] as number) + index;
      segmentCells(way, index, (key) => {
        for (const candidate of grid.get(key) ?? []) {
          const other = ways[candidate.way] as Way;
          // Two decks meet once, whichever is visited first.
          if (other.bridge && candidate.way < w) continue;
          if (candidate.way === w && candidate.index <= index + 1) continue;
          const id = own * segmentCount + (segmentBase[candidate.way] as number) + candidate.index;
          if (seen.has(id)) continue;
          seen.add(id);
          const c = other.points[candidate.index] as TerrainSemanticPoint,
            d = other.points[candidate.index + 1] as TerrainSemanticPoint;
          const sx = d[0] - c[0],
            sz = d[1] - c[1];
          const cross = rx * sz - rz * sx;
          const otherLength = Math.hypot(sx, sz);
          const sine = Math.abs(cross) / (length * otherLength || 1);
          if (sine < 0.05) continue;
          const t = ((c[0] - a[0]) * sz - (c[1] - a[1]) * sx) / cross,
            u = ((c[0] - a[0]) * rz - (c[1] - a[1]) * rx) / cross;
          if (t < 0 || t > 1 || u < 0 || u > 1) continue;
          // Meeting at a vertex of both is a junction, or a mapper's tie, never a flyover.
          const nearEnd = (fraction: number, span: number): boolean =>
            Math.min(fraction, 1 - fraction) * span < 0.75;
          if (nearEnd(t, length) && nearEnd(u, otherLength)) continue;
          const aAt = (along[way.vertexNodes[index] as number] as number) + t * length,
            bAt = (along[other.vertexNodes[candidate.index] as number] as number) + u * otherLength;
          // A way looping over itself crosses there; a kink in it does not.
          if (candidate.way === w && Math.abs(aAt - bAt) < 30) continue;
          // Nor do two ways joined right there: a ramp's last segment often overshoots the
          // centerline of the road it merges into.
          if (joinedNear(way, aAt, candidate.way, bAt)) continue;
          // Nor does a road pass over what belongs to a street it meets there. A crosswalk
          // beneath a viaduct is part of the road beneath it, which the deck clears.
          if (!other.bridge) {
            if (other.crosswalk) continue;
            if (effectiveLayer(other) >= 0 && inStreetJoined(way, aAt, candidate.way, bAt))
              continue;
          } else if (
            effectiveLayer(other) === effectiveLayer(way) &&
            (other.crosswalk ||
              way.crosswalk ||
              inStreetJoined(way, aAt, candidate.way, bAt) ||
              inStreetJoined(other, bAt, w, aAt))
          ) {
            atGrade.push(nodeNear(way, aAt), nodeNear(other, bAt));
            continue;
          }
          meetings.push({
            a: w,
            aAt,
            ax: rx / (length || 1),
            b: candidate.way,
            bAt,
            bx: sx / (otherLength || 1),
            sine,
          });
        }
      });
    }
  }
  yield;
  const pairKey = (a: number, b: number): string => `${a}/${b}`;
  // Decks side by side (twin carriageways, a footway along a road bridge) stand level with each
  // other: they read as one structure, and crossing different things must not split them.
  const deckCells = new Map<string, number[]>();
  const deckCell = 20;
  for (const way of ways) {
    if (!way.bridge) continue;
    for (let node = way.first; node < way.first + way.count; node++) {
      const key = `${Math.floor((xs[node] as number) / deckCell)}/${Math.floor((zs[node] as number) / deckCell)}`;
      const list = deckCells.get(key);
      if (list) list.push(node);
      else deckCells.set(key, [node]);
    }
  }
  // A road is many ways end to end (its tags change, a tile cuts it): the deck that carries
  // each on is the same road, to what it crosses as much as to itself.
  const carried = new Int32Array(ways.length);
  for (let w = 0; w < ways.length; w++) carried[w] = w;
  const roadOf = (w: number): number => {
    let root = w;
    while (carried[root] !== root) root = carried[root] as number;
    carried[w] = root;
    return root;
  };
  ways.forEach((way, w) => {
    if (!way.bridge) return;
    for (const node of [way.first, way.first + way.count - 1]) {
      let ends = 0,
        onto = -1;
      for (const other of links[node] ?? []) {
        const peer = wayAt(other);
        if (peer === way || !peer.bridge || peer.family !== way.family || !isEnd(other)) continue;
        ends++;
        onto = wayOf[other] as number;
      }
      // Three ways meeting are a junction, not one road carrying on.
      if (ends === 1) carried[roadOf(w)] = roadOf(onto);
    }
  });
  /**
   * Meters to either side of where two ways cross that their paving overlaps, where they cross at
   * a slant; elsewhere none.
   */
  const slantOf = (meeting: Meeting): number =>
    meeting.sine < 0.25
      ? Math.min(
          LONGEST_HOLD,
          ((ways[meeting.a] as Way).halfWidth + (ways[meeting.b] as Way).halfWidth) /
            Math.max(0.05, meeting.sine),
        )
      : 0;
  /** Where each pair of roads cross, as x, z and how far along both the two are stacked. */
  const stackedAt = new Map<string, number[]>();
  const stack = (meeting: Meeting): void => {
    const node = nodeNear(ways[meeting.a] as Way, meeting.aAt);
    const a = roadOf(meeting.a),
      b = roadOf(meeting.b);
    for (const key of a === b ? [pairKey(a, b)] : [pairKey(a, b), pairKey(b, a)]) {
      const list = stackedAt.get(key);
      const at = [xs[node] as number, zs[node] as number, Math.max(STACKED_HOLD, slantOf(meeting))];
      if (list) list.push(...at);
      else stackedAt.set(key, at);
    }
  };
  for (const meeting of meetings) stack(meeting);
  /**
   * Whether two nodes lie where their roads cross: there the decks are stacked, however nearly
   * parallel they run, out to where the upper could have come down to the lower again.
   */
  const stackedNear = (node: number, other: number): boolean => {
    const list = stackedAt.get(
      pairKey(roadOf(wayOf[node] as number), roadOf(wayOf[other] as number)),
    );
    if (!list) return false;
    const a = wayAt(node),
      b = wayAt(other);
    const fall =
      Math.max(TERRAIN_GRADE_SEPARATION[a.family], TERRAIN_GRADE_SEPARATION[b.family]) /
      (a.grade + b.grade);
    for (let i = 0; i < list.length; i += 3) {
      const x = list[i] as number,
        z = list[i + 1] as number,
        reach = (list[i + 2] as number) + fall;
      if (
        Math.hypot((xs[node] as number) - x, (zs[node] as number) - z) < reach &&
        Math.hypot((xs[other] as number) - x, (zs[other] as number) - z) < reach
      )
        return true;
    }
    return false;
  };
  /** Where each pair of decks join: arc distances along the first and along the second, in turn. */
  const joinedAt = new Map<string, number[]>();
  for (const way of ways) {
    if (!way.bridge) continue;
    for (let node = way.first; node < way.first + way.count; node++)
      for (const other of links[node] ?? []) {
        if (!wayAt(other).bridge) continue;
        const key = pairKey(wayOf[node] as number, wayOf[other] as number);
        const list = joinedAt.get(key);
        if (list) list.push(along[node] as number, along[other] as number);
        else joinedAt.set(key, [along[node] as number, along[other] as number]);
      }
  }
  /** Whether two nodes lie within `MERGE_REACH` of where their ways join. */
  const mergingNear = (node: number, other: number): boolean => {
    const list = joinedAt.get(pairKey(wayOf[node] as number, wayOf[other] as number));
    if (!list) return false;
    for (let i = 0; i < list.length; i += 2)
      if (
        Math.abs((along[node] as number) - (list[i] as number)) < MERGE_REACH &&
        Math.abs((along[other] as number) - (list[i + 1] as number)) < MERGE_REACH
      )
        return true;
    return false;
  };
  /**
   * Decks whose paving overlaps or touches, as [node, meters along between the two, ...]: one
   * surface, level throughout. Carriageways are mapped closer than they are drawn wide, and a
   * ramp runs into the road it joins; at different heights each would stand in the other. Only
   * decks of one kind, or that join nearby: a railway bridge under a viaduct that follows the
   * same river crossing is another structure, a story below.
   */
  const abreast: (number[] | undefined)[] = new Array(nodeCount);
  /** Decks a little apart, in the same form: level as far as `BESIDE_ALLOWANCE` goes. */
  const beside: (number[] | undefined)[] = new Array(nodeCount);
  const relate = (
    lists: (number[] | undefined)[],
    node: number,
    other: number,
    offset: number,
  ): void => {
    for (const [from, to] of [
      [node, other],
      [other, node],
    ] as const) {
      const list = lists[from];
      if (list) list.push(to, offset);
      else lists[from] = [to, offset];
    }
  };
  /**
   * Stations that would be abreast or beside but that their roads cross nearby, as node, other,
   * meters along between the two and whether they would be one surface, in turn.
   */
  const apart: number[] = [];
  for (let i = 0; i < atGrade.length; i += 2)
    relate(abreast, atGrade[i] as number, atGrade[i + 1] as number, 0);
  // A road's own sidewalk is carried by its deck, across however wide a verge, bridge rail or
  // drawing error: by the nearest such deck only, or it would tie a ramp to the road beside it.
  const carriedByRoad = new Uint8Array(nodeCount);
  for (const way of ways) {
    if (!way.bridge || !way.sidewalk) continue;
    for (let node = way.first; node < way.first + way.count; node++) {
      const other = roadBeside(
        node,
        SIDEWALK_GAP + way.halfWidth,
        (road) => road.bridge && effectiveLayer(road) === effectiveLayer(way),
      );
      if (other < 0 || stackedNear(node, other)) continue;
      carriedByRoad[node] = 1;
      const ox = (xs[other] as number) - (xs[node] as number),
        oz = (zs[other] as number) - (zs[node] as number);
      relate(
        abreast,
        node,
        other,
        Math.abs(ox * (tangentX[node] as number) + oz * (tangentZ[node] as number)),
      );
    }
  }
  for (const way of ways) {
    if (!way.bridge) continue;
    for (let node = way.first; node < way.first + way.count; node++) {
      const x = xs[node] as number,
        z = zs[node] as number;
      const cx = Math.floor(x / deckCell),
        cz = Math.floor(z / deckCell);
      for (let dx = -1; dx <= 1; dx++)
        for (let dz = -1; dz <= 1; dz++)
          for (const other of deckCells.get(`${cx + dx}/${cz + dz}`) ?? []) {
            if (other <= node) continue;
            const peer = wayAt(other);
            if (effectiveLayer(peer) !== effectiveLayer(way)) continue;
            // The two sides of one way that doubles back on itself (the carriageways of a street
            // mapped as a ring) run against each other; the turns of a helix, one over another,
            // run the same way.
            if (
              peer === way &&
              (way.family === 'path' ||
                (tangentX[node] as number) * (tangentX[other] as number) +
                  (tangentZ[node] as number) * (tangentZ[other] as number) >
                  0)
            )
              continue;
            if (
              (carriedByRoad[node] && peer.family === 'road') ||
              (carriedByRoad[other] && way.family === 'road')
            )
              continue;
            const ox = (xs[other] as number) - x,
              oz = (zs[other] as number) - z;
            const distance = Math.hypot(ox, oz);
            const gap = distance - way.halfWidth - peer.halfWidth;
            if (gap > 4) continue;
            // One surface: the carriageways of one road, a ramp and the road it joins, or a
            // street and the tram in it.
            const one =
              gap < ABREAST_GAP &&
              (way.family !== 'path' || peer.family !== 'path') &&
              (way.kind === peer.kind ||
                (way.inStreet && peer.family === 'road') ||
                (peer.inStreet && way.family === 'road') ||
                mergingNear(node, other));
            if (gap < -1 && !one) continue;
            const tx = tangentX[node] as number,
              tz = tangentZ[node] as number;
            // Abreast: parallel, and across from each other rather than ahead.
            if (
              Math.abs(tx * (tangentX[other] as number) + tz * (tangentZ[other] as number)) < 0.94
            )
              continue;
            const offset = Math.abs(ox * tx + oz * tz);
            if (offset > 0.35 * distance + 1) continue;
            if (stackedNear(node, other)) {
              apart.push(node, other, offset, one ? 1 : 0);
              continue;
            }
            // (The legs of a footbridge's switchback ramp lie side by side a story apart: two
            // paths are never one surface.)
            relate(one ? abreast : beside, node, other, offset);
          }
    }
  }

  // A footway carried on a road's deck (its sidewalk, mapped on its own) stands where the road
  // does, not where a footbridge would, and the tram in a street where the street does.
  for (const way of ways) {
    if (!way.bridge || (way.family !== 'path' && !way.inStreet)) continue;
    let carried = 0,
      standing = 0;
    for (let node = way.first; node < way.first + way.count; node++) {
      let best = -1;
      for (const list of [abreast[node], beside[node]])
        if (list)
          for (let i = 0; i < list.length; i += 2) {
            const peer = wayAt(list[i] as number);
            if (peer.family === 'road' || (peer.family === 'rail' && way.family === 'path'))
              best = Math.max(best, peer.standing);
          }
      if (best < 0) continue;
      carried++;
      standing = Math.max(standing, best);
    }
    if (carried * 2.5 >= way.count) way.standing = standing;
  }
  // Which of two decks is on top where they cross. Nothing but the structures near the
  // crossing decides it, so every tile that sees the crossing decides alike: the mapped layer;
  // else the deck whose span already stands well above the other's; else what the decks carry
  // (ramps fly over streets, streets over freeway carriageways and railways); else the one
  // farther from where it lands, which has had the length to climb; else the one running more
  // nearly north and south.
  //
  // Carriageways side by side are one road to whatever crosses them: a ramp passes over both or
  // under both. So the crossings of a way with decks that run beside each other there are
  // decided as one, on what they find between them. Decided each on its own, a ramp went over
  // one carriageway of a freeway and under the other wherever the ground under the two
  // differed by the width of a threshold, and the three then chased each other upward.
  const group = new Int32Array(meetings.length);
  /** Whether a meeting's first way stands for its group's second. */
  const turned = new Uint8Array(meetings.length);
  for (let m = 0; m < meetings.length; m++) group[m] = m;
  const rootOf = (m: number): [root: number, turned: number] => {
    let root = m,
      parity = 0;
    while (group[root] !== root) {
      parity ^= turned[root] as number;
      root = group[root] as number;
    }
    if (root !== m) {
      group[m] = root;
      turned[m] = parity;
    }
    return [root, parity];
  };
  const stackedDecks = (meeting: Meeting): boolean =>
    meeting.a !== meeting.b && (ways[meeting.a] as Way).bridge && (ways[meeting.b] as Way).bridge;
  const meetingsOf = new Map<string, number[]>();
  meetings.forEach((meeting, m) => {
    if (!stackedDecks(meeting)) return;
    for (const key of [pairKey(meeting.a, meeting.b), pairKey(meeting.b, meeting.a)]) {
      const list = meetingsOf.get(key);
      if (list) list.push(m);
      else meetingsOf.set(key, [m]);
    }
  });
  /** The decks running beside way `w` near arc distance `at`, each with where along it. */
  const twinsNear = (w: number, at: number): Map<number, number> => {
    const way = ways[w] as Way;
    const found = new Map<number, number>();
    const visit = (node: number): void => {
      for (const list of [abreast[node], beside[node]])
        if (list)
          for (let i = 0; i < list.length; i += 2) {
            const other = list[i] as number;
            const peer = wayOf[other] as number;
            if (!found.has(peer)) found.set(peer, along[other] as number);
          }
    };
    const center = nodeNear(way, at);
    for (let node = center; node >= way.first && at - (along[node] as number) <= 24; node--)
      visit(node);
    for (
      let node = center + 1;
      node < way.first + way.count && (along[node] as number) - at <= 24;
      node++
    )
      visit(node);
    return found;
  };
  meetings.forEach((meeting, m) => {
    if (!stackedDecks(meeting)) return;
    for (const [own, ownAt, other, otherAt] of [
      [meeting.a, meeting.aAt, meeting.b, meeting.bAt],
      [meeting.b, meeting.bAt, meeting.a, meeting.aAt],
    ] as const)
      for (const [twin, twinAt] of twinsNear(other, otherAt)) {
        if (twin === own) continue;
        for (const n of meetingsOf.get(pairKey(own, twin)) ?? []) {
          if (n === m) continue;
          const peer = meetings[n] as Meeting;
          const first = peer.a === own;
          if (
            Math.abs((first ? peer.aAt : peer.bAt) - ownAt) > TWIN_REACH ||
            Math.abs((first ? peer.bAt : peer.aAt) - twinAt) > TWIN_REACH
          )
            continue;
          const [rootM, turnedM] = rootOf(m),
            [rootN, turnedN] = rootOf(n);
          if (rootM === rootN) continue;
          group[rootN] = rootM;
          turned[rootN] = turnedM ^ turnedN ^ ((own === meeting.a) === first ? 0 : 1);
        }
      }
  });
  const reachOf = (node: number): number => Math.min(LOCAL_DEPTH, depth[node] as number);
  interface Vote {
    layer: number;
    floor: number;
    standing: number;
    reach: number;
    bearing: number;
    count: number;
  }
  const votes = new Map<number, Vote>();
  meetings.forEach((meeting, m) => {
    if (!stackedDecks(meeting)) return;
    const [root, parity] = rootOf(m);
    const sign = parity ? -1 : 1;
    const a = ways[meeting.a] as Way,
      b = ways[meeting.b] as Way;
    const na = nodeNear(a, meeting.aAt),
      nb = nodeNear(b, meeting.bAt);
    let vote = votes.get(root);
    if (!vote) {
      vote = { layer: 0, floor: 0, standing: 0, reach: 0, bearing: 0, count: 0 };
      votes.set(root, vote);
    }
    vote.layer += sign * Math.sign(effectiveLayer(a) - effectiveLayer(b));
    // The ground has a say: a bridge between two hilltops is over a ramp in the valley,
    // whatever each carries.
    vote.floor += sign * (floorOf(na) - floorOf(nb));
    vote.standing += sign * Math.sign(a.standing - b.standing);
    vote.reach += sign * (reachOf(na) - reachOf(nb));
    vote.bearing += sign * (Math.abs(meeting.bx) - Math.abs(meeting.ax));
    vote.count++;
  });
  /** Whether a meeting's first way is the upper, and how surely (see `Crossing.confidence`). */
  const over = (meeting: Meeting, m: number): [first: boolean, confidence: number] => {
    const a = ways[meeting.a] as Way,
      b = ways[meeting.b] as Way;
    if (!b.bridge) return [true, 5];
    if (meeting.a === meeting.b)
      return [
        (depth[nodeNear(a, meeting.aAt)] as number) >= (depth[nodeNear(b, meeting.bAt)] as number),
        1,
      ];
    const [root, parity] = rootOf(m);
    const vote = votes.get(root) as Vote;
    const [first, confidence]: [boolean, number] =
      vote.layer !== 0
        ? [vote.layer > 0, 4]
        : Math.abs(vote.floor) > SPAN_MARGIN * vote.count
          ? [vote.floor > 0, 3]
          : vote.standing !== 0
            ? [vote.standing > 0, 2]
            : Math.abs(vote.reach) > 12 * vote.count
              ? [vote.reach > 0, 1]
              : [vote.bearing >= 0, 0];
    return [first !== (parity === 1), confidence];
  };
  const crossings: Crossing[] = [];
  /** The crossings each node lies beneath, to look at again when it rises. */
  const above = new Map<number, Crossing[]>();
  /** Put the first way of a crossing's meeting on top, or the second. */
  const orient = (crossing: Crossing, first: boolean): void => {
    const meeting = meetings[crossing.meeting] as Meeting;
    const upper = first ? meeting.a : meeting.b,
      lower = first ? meeting.b : meeting.a;
    const beneath = ways[lower] as Way;
    const skew = Math.max(0.25, meeting.sine);
    // At a slant their paving overlaps far to either side of where they cross. Held clear for
    // less of it, a ramp that crossed a freeway at 6° came down through its deck.
    const slant = slantOf(meeting);
    crossing.first = first;
    crossing.upper = upper;
    crossing.at = first ? meeting.aAt : meeting.bAt;
    crossing.lower = lower;
    crossing.beneath = first ? meeting.bAt : meeting.aAt;
    crossing.lowerNode = nodeNear(beneath, crossing.beneath);
    crossing.separation = TERRAIN_GRADE_SEPARATION[beneath.family];
    crossing.hold = Math.max(slant, Math.min(40, (beneath.halfWidth + 1.5) / skew));
    crossing.under = Math.max(slant, Math.min(40, ((ways[upper] as Way).halfWidth + 1.5) / skew));
  };
  /** Let the two ways of a crossing meet on the level there. */
  const meetLevel = (crossing: Crossing): void => {
    crossing.dropped = true;
    const upper = nodeNear(ways[crossing.upper] as Way, crossing.at);
    if (upper === crossing.lowerNode) return;
    for (const [from, to] of [
      [upper, crossing.lowerNode],
      [crossing.lowerNode, upper],
    ] as const) {
      const list = abreast[from];
      if (list) list.push(to, 0);
      else abreast[from] = [to, 0];
    }
  };
  /**
   * Whether the two decks of a crossing are joined so near it that neither could stand a
   * story over the other there: a crossover between two tracks, a ramp across the road it
   * has only just left. Followed along the decks, through their joins and from each to those it
   * is one surface with, every meter costs what its deck may fall in it; reaching the lower way
   * for less than the clearance, the two cannot be separated, and cross on the level. (I-90's
   * carriageways into Seattle are mapped 5 m apart and paved as one deck; a ramp leaving the one
   * across the other was put a story above it, and all three then climbed each other.)
   */
  const tied = (crossing: Crossing): boolean => {
    const from = nodeNear(ways[crossing.upper] as Way, crossing.at);
    const cost = new Map<number, number>([[from, 0]]);
    const heap = new Heap();
    heap.push(from, 0);
    while (heap.size) {
      const [node, key] = heap.pop();
      if (-key > (cost.get(node) as number)) continue;
      if (node === crossing.lowerNode) return true;
      const grade = wayAt(node).grade;
      neighbors(node, (other, length) => {
        if (!wayAt(other).bridge) return;
        const next = -key + grade * length;
        if (next >= crossing.separation || next >= (cost.get(other) ?? Number.POSITIVE_INFINITY))
          return;
        cost.set(other, next);
        heap.push(other, -next);
      });
      const level = abreast[node];
      if (level)
        for (let i = 0; i < level.length; i += 2) {
          const other = level[i] as number;
          const next = -key + grade * (level[i + 1] as number);
          if (next >= crossing.separation || next >= (cost.get(other) ?? Number.POSITIVE_INFINITY))
            continue;
          cost.set(other, next);
          heap.push(other, -next);
        }
    }
    return false;
  };
  const indexCrossings = (): void => {
    above.clear();
    for (const crossing of crossings) {
      if (crossing.dropped) continue;
      const list = above.get(crossing.lowerNode);
      if (list) list.push(crossing);
      else above.set(crossing.lowerNode, [crossing]);
    }
  };
  meetings.forEach((meeting, m) => {
    const [first, confidence] = over(meeting, m);
    const crossing: Crossing = {
      upper: 0,
      at: 0,
      lower: 0,
      beneath: 0,
      lowerNode: 0,
      separation: 0,
      hold: 0,
      under: 0,
      queued: false,
      meeting: m,
      first,
      confidence,
      flipped: false,
      dropped: false,
    };
    orient(crossing, first);
    crossings.push(crossing);
  });
  // Decks that cross on the level are one surface for as long as their paving overlaps, which may
  // tie others to them in turn. Each round is found whole before any of it is leveled, so the
  // order crossings are looked at in decides nothing.
  for (let round = 0; round < LEVEL_ROUNDS; round++) {
    const level = crossings.filter(
      (crossing) => !crossing.dropped && (ways[crossing.lower] as Way).bridge && tied(crossing),
    );
    if (level.length === 0) break;
    for (const crossing of level) meetLevel(crossing);
    stackedAt.clear();
    for (const crossing of crossings)
      if (!crossing.dropped) stack(meetings[crossing.meeting] as Meeting);
    let kept = 0;
    for (let i = 0; i < apart.length; i += 4) {
      const node = apart[i] as number,
        other = apart[i + 1] as number,
        offset = apart[i + 2] as number,
        one = apart[i + 3] as number;
      if (stackedNear(node, other)) {
        apart[kept++] = node;
        apart[kept++] = other;
        apart[kept++] = offset;
        apart[kept++] = one;
      } else relate(one ? abreast : beside, node, other, offset);
    }
    apart.length = kept;
  }
  indexCrossings();

  yield;
  // --- Decks: each clears what it crosses, and falls away no faster than its class. ---
  const queue: number[] = [];
  const queued = new Uint8Array(nodeCount);
  const waiting: Crossing[] = [];
  const recheck = (crossing: Crossing): void => {
    if (crossing.queued) return;
    crossing.queued = true;
    waiting.push(crossing);
  };
  /** Grade at which a deck falls from `node` to `other`, the next station along its way. */
  const fallBetween = (node: number, other: number): number =>
    Math.max(wayAt(node).grade, steeper[Math.min(node, other)] as number);
  /** Steepest grade at which a deck falls to either side of `node`. */
  const fallAt = (node: number): number => {
    const way = wayAt(node);
    return Math.max(
      way.grade,
      steeper[node] as number,
      node > way.first ? (steeper[node - 1] as number) : 0,
    );
  };
  /** Deck heights before decks side by side are leveled with each other. */
  let alone: Float64Array | undefined;
  // What last raised each node: the node it took its height from, how (0 along its way or
  // through a join, 1 from a deck abreast, 2 from a deck beside, 3 from the way beneath a
  // crossing), and for a crossing which one. Read back from a crossing, the chain shows decks
  // that chase each other upward (see `chasing`).
  const causeNode = new Int32Array(nodeCount).fill(-1);
  const causeKind = new Uint8Array(nodeCount);
  const causeRef = new Int32Array(nodeCount).fill(-1);
  /** Pairs of ways whose decks are no longer held level with each other. */
  const parted = new Set<string>();
  /** Grade (m/m) at which a lift may fall to a point that holds it down: a ramp, or stairs. */
  const steep = (way: Way): number => (way.family === 'path' ? 0.5 : 0.25);
  // Where decks land on roads on the ground, as the road's node and the deck's, in turn. A road
  // stands where a deck lands on it, and no lower than a steep ramp's fall from there along it:
  // a deck that crosses it there must clear that, or the road climbing from the landing would
  // have to drop a story in a few meters to pass beneath (an I-90 ramp left a deck 19 m up and
  // met a light rail viaduct 10 m on).
  const landings = new Map<number, number[]>();
  for (let w = 0; w < ways.length; w++) {
    const way = ways[w] as Way;
    if (way.bridge) continue;
    for (let node = way.first; node < way.first + way.count; node++)
      for (const other of links[node] ?? []) {
        if (!wayAt(other).bridge) continue;
        const list = landings.get(w);
        if (list) list.push(node, other);
        else landings.set(w, [node, other]);
      }
  }
  /** Crossings to look at again when a deck's landing rises, by the deck's node. */
  const landingCrossings = new Map<number, Crossing[]>();
  for (const crossing of crossings) {
    const lower = ways[crossing.lower] as Way;
    const list = lower.bridge ? undefined : landings.get(crossing.lower);
    if (!list) continue;
    for (let i = 0; i < list.length; i += 2) {
      const distance = Math.abs((along[list[i] as number] as number) - crossing.beneath);
      if (steep(lower) * (distance - crossing.under) > MAX_RISE) continue;
      const deck = list[i + 1] as number;
      const known = landingCrossings.get(deck);
      if (known) known.push(crossing);
      else landingCrossings.set(deck, [crossing]);
    }
  }
  /** Crossings whose lower road is cleared where it lies, whatever lands on it nearby. */
  const loose = new Set<Crossing>();
  const raise = (node: number, value: number, from = -1, kind = 0, ref = -1): boolean => {
    const next = Math.min(value, floorOf(node) + MAX_RISE);
    if (next <= heightOf(node) + 1e-3) return false;
    height[node] = next;
    causeNode[node] = from;
    causeKind[node] = kind;
    causeRef[node] = ref;
    if (!queued[node]) {
      queued[node] = 1;
      queue.push(node);
    }
    for (const crossing of above.get(node) ?? []) recheck(crossing);
    for (const crossing of landingCrossings.get(node) ?? []) recheck(crossing);
    return true;
  };
  const settle = (): void => {
    for (let head = 0; head < queue.length; head++) {
      const node = queue[head] as number;
      queued[node] = 0;
      const value = heightOf(node);
      const fall = fallAt(node);
      neighbors(node, (other, length) => {
        if (!wayAt(other).bridge) return;
        raise(other, length === 0 ? value : value - fallBetween(node, other) * length, node, 0);
      });
      // One surface with the deck abreast of it. The two stations are seldom square across
      // from each other: a deck gives the other what it would give its own station that far
      // along, or two decks on a slope would lift each other, station by station, to its top.
      const level = abreast[node];
      if (level)
        for (let i = 0; i < level.length; i += 2) {
          const other = level[i] as number;
          if (parted.size > 0 && parted.has(pairKey(wayOf[node] as number, wayOf[other] as number)))
            continue;
          raise(other, value - fall * (level[i + 1] as number), node, 1);
        }
      // Level with the deck beside it, but only so far above where it stood alone: twins
      // differ by decimeters, while a ramp's switchback legs run side by side a story apart.
      const near = alone ? beside[node] : undefined;
      if (near && alone)
        for (let i = 0; i < near.length; i += 2) {
          const other = near[i] as number;
          raise(
            other,
            Math.min(
              value - fall * (near[i + 1] as number),
              (alone[other] as number) + BESIDE_ALLOWANCE,
            ),
            node,
            2,
          );
        }
    }
    queue.length = 0;
  };
  // Vertical curves round every break in grade over about this far, so a crossing is held that
  // much wider than the way beneath it.
  const rounding = spacing * 2;
  /**
   * Visit the nodes of `way` within `half` of `at`, and the first beyond each end of that
   * stretch with how far beyond it lies: a stretch is a length of road, not a set of stations,
   * and two tiles that station the same road differently must hold the same length of it.
   */
  const held = (
    way: Way,
    at: number,
    half: number,
    visit: (node: number, beyond: number) => void,
  ): void => {
    const center = nodeNear(way, at);
    for (let node = center; node >= way.first; node--) {
      const beyond = Math.max(0, at - (along[node] as number) - half);
      visit(node, beyond);
      if (beyond > 0) break;
    }
    for (let node = center + 1; node < way.first + way.count; node++) {
      const beyond = Math.max(0, (along[node] as number) - at - half);
      visit(node, beyond);
      if (beyond > 0) break;
    }
  };
  /**
   * The surface a crossing's deck must clear, and the node that holds it there: the deck beneath
   * as it stands, or the road beneath as it lies on the ground. A road climbing to some other
   * deck is not cleared where it stands: it comes down to fit beneath (see `roofOf`). Cleared
   * where they stood, such roads lifted every deck over them, whose ends lifted more roads, and
   * a viaduct's surface streets finished four stories up with the interchange above them. It
   * comes down no faster than a steep ramp, though: near where a deck lands on it, it is
   * cleared that far below the landing (see `landings`), unless the deck that lands there is
   * the one crossing over it, which it passes under on the ground.
   */
  const beneathOf = (crossing: Crossing): [height: number, by: number] => {
    const lower = ways[crossing.lower] as Way;
    if (lower.bridge) return [heightOf(crossing.lowerNode), crossing.lowerNode];
    let value = floorOf(crossing.lowerNode),
      by = crossing.lowerNode;
    const list = loose.has(crossing) ? undefined : landings.get(crossing.lower);
    if (!list) return [value, by];
    const own = component[(ways[crossing.upper] as Way).first];
    for (let i = 0; i < list.length; i += 2) {
      const ground = list[i] as number,
        deck = list[i + 1] as number;
      if (component[deck] === own) continue;
      const distance = Math.max(
        0,
        Math.abs((along[ground] as number) - crossing.beneath) - crossing.under,
      );
      // Its lift at the landing, less what a steep ramp falls in the distance.
      const least =
        floorOf(crossing.lowerNode) + heightOf(deck) - floorOf(ground) - steep(lower) * distance;
      if (least > value) {
        value = least;
        by = deck;
      }
    }
    return [value, by];
  };
  const visited = new Int32Array(nodeCount);
  let traces = 0;
  /**
   * Whether the way beneath a crossing stands where it does because of that same crossing:
   * its height came, deck by deck, from the deck this crossing raised over it. Then the decks
   * chase each other upward. A must clear B here and B is tied to A (it joins it, lies abreast
   * of it, or must itself clear something A is tied to) before either has the length to fall a
   * story: no heights satisfy that, and raising them in turn only ends at `MAX_RISE`. Returns
   * the crossings on the way round and the pairs of nodes held abreast, else undefined.
   */
  const chasing = (
    crossing: Crossing,
    start: number,
  ): { crossings: number[]; level: number[] } | undefined => {
    const found = [crossing.meeting];
    const level: number[] = [];
    traces++;
    for (let node = start; ; ) {
      if (visited[node] === traces) return undefined;
      visited[node] = traces;
      const from = causeNode[node] as number;
      // Its own span, or as far as a deck beside it could take it: no farther.
      if (from < 0 || causeKind[node] === 2) return undefined;
      if (causeKind[node] === 3) {
        if (causeRef[node] === crossing.meeting) return { crossings: found, level };
        found.push(causeRef[node] as number);
      } else if (causeKind[node] === 1) level.push(from, node);
      node = from;
    }
  };
  let remedies = 0;
  /**
   * Give decks that chase each other upward another arrangement, trying what costs the look
   * of the interchange least first: turn over a crossing that was decided on little (how far
   * each deck had come, or its bearing); stop holding two decks abreast level with each other;
   * turn over a crossing decided on what the decks carry or the ground they span; and at the
   * last let two decks meet on the level where they cross. False when there is nothing to try.
   */
  const rearrange = (cycle: { crossings: number[]; level: number[] }): boolean => {
    if (remedies >= MAX_REMEDIES) return false;
    // The same choice whichever tile looks: how surely each was decided, then where it lies.
    const open = cycle.crossings
      .map((m) => crossings[m] as Crossing)
      .filter((crossing) => !crossing.dropped && crossing.confidence < 5)
      .sort(
        (a, b) =>
          a.confidence - b.confidence ||
          (xs[a.lowerNode] as number) - (xs[b.lowerNode] as number) ||
          (zs[a.lowerNode] as number) - (zs[b.lowerNode] as number),
      );
    const turnOver = (most: number): boolean => {
      const chosen = open.find((crossing) => !crossing.flipped && crossing.confidence <= most);
      if (!chosen) return false;
      // With every crossing decided along with it.
      const [root] = rootOf(chosen.meeting);
      for (const crossing of crossings) {
        if (rootOf(crossing.meeting)[0] !== root) continue;
        orient(crossing, !crossing.first);
        crossing.flipped = true;
      }
      return true;
    };
    if (turnOver(1)) {
      // Done.
    } else if (cycle.level.length > 0) {
      const a = wayOf[cycle.level[0] as number] as number,
        b = wayOf[cycle.level[1] as number] as number;
      parted.add(pairKey(a, b));
      parted.add(pairKey(b, a));
    } else if (!turnOver(3)) {
      const chosen = open[0];
      if (chosen) meetLevel(chosen);
      else {
        // Only decks over roads they cross near a landing: clear one where it lies.
        const over = cycle.crossings
          .map((m) => crossings[m] as Crossing)
          .find((crossing) => !(ways[crossing.lower] as Way).bridge && !loose.has(crossing));
        if (!over) return false;
        loose.add(over);
      }
    }
    remedies++;
    indexCrossings();
    return true;
  };
  // Work through the crossings whose lower way has moved, each raising its upper way and that
  // in turn whatever crosses over it. Stops, returning false, when decks that chased each other
  // upward were given another arrangement: nothing placed so far stands then. Bounded, in case
  // an arrangement that cannot be placed is all that is left.
  const clear = (rearranging = true): boolean => {
    settle();
    for (let budget = crossings.length * 24 + 64; waiting.length > 0 && budget > 0; budget--) {
      const crossing = waiting.pop() as Crossing;
      crossing.queued = false;
      if (crossing.dropped) continue;
      const [below, by] = beneathOf(crossing);
      const need = below + crossing.separation;
      const upper = ways[crossing.upper] as Way;
      let raised = false;
      held(upper, crossing.at, crossing.hold + rounding, (node, beyond) => {
        if (raise(node, need - fallAt(node) * beyond, by, 3, crossing.meeting)) raised = true;
      });
      if (raised && rearranging) {
        const cycle = chasing(crossing, by);
        if (cycle && rearrange(cycle)) return false;
      }
      settle();
    }
    for (const crossing of waiting) crossing.queued = false;
    waiting.length = 0;
    return true;
  };
  const bridgeNodes: number[] = [];
  for (const way of ways)
    if (way.bridge)
      for (let node = way.first; node < way.first + way.count; node++) bridgeNodes.push(node);
  /** Place the decks over what stands now; false when they must be placed afresh (see `clear`). */
  const placeDecks = (): boolean => {
    for (const node of bridgeNodes)
      if (!queued[node]) {
        queued[node] = 1;
        queue.push(node);
      }
    for (const crossing of crossings) recheck(crossing);
    if (!clear()) return false;
    if (alone !== undefined || !beside.some((list) => list !== undefined)) return true;
    alone = new Float64Array(nodeCount);
    for (const node of bridgeNodes) alone[node] = heightOf(node);
    for (const node of bridgeNodes)
      if (beside[node] && !queued[node]) {
        queued[node] = 1;
        queue.push(node);
      }
    return clear();
  };

  // --- Approaches: the roads at a raised deck's ends carry the rest of the descent. ---
  // Lift passes down the ranks only: a road rises to stay with a railway it crosses on the
  // level and a footpath with the road it crosses, never the other way round, so a footbridge's
  // steps come down to the street rather than lifting the street to the footbridge. The tram in
  // a street climbs with the street, as its sidewalks do.
  const rank = (way: Way): number =>
    way.family === 'road' ? 1 : way.family === 'path' || way.inStreet ? 2 : 0;
  const lift = new Float64Array(nodeCount);
  /** Held to its lift: at a deck's end, or where it meets a way that outranks it. */
  const fixed = new Uint8Array(nodeCount);
  // A road that climbs fits beneath every deck that passes over it: it stands no higher there
  // than leaves the deck its clearance (on the ground, under a deck that only just clears the
  // ground), and falls to that at a steep ramp's grade. An approach never lifts what a bridge
  // has to clear, its own bridge or any other, or the two would chase each other upward.
  const under = new Map<number, { crossing: Crossing; from: number; to: number; room: number }[]>();
  for (const crossing of crossings) {
    if ((ways[crossing.lower] as Way).bridge) continue;
    const spans = under.get(crossing.lower) ?? [];
    spans.push({
      crossing,
      from: crossing.beneath - crossing.under,
      to: crossing.beneath + crossing.under,
      room: 0,
    });
    under.set(crossing.lower, spans);
  }
  /** Measure the room under each deck as it stands now. */
  const measureRoom = (): void => {
    for (const spans of under.values())
      for (const span of spans) {
        const { crossing } = span;
        let lowest = Number.POSITIVE_INFINITY;
        held(ways[crossing.upper] as Way, crossing.at, crossing.hold, (node, beyond) => {
          if (beyond === 0) lowest = Math.min(lowest, heightOf(node));
        });
        if (lowest === Number.POSITIVE_INFINITY)
          lowest = heightOf(nodeNear(ways[crossing.upper] as Way, crossing.at));
        span.room = Math.max(0, lowest - crossing.separation - floorOf(crossing.lowerNode));
      }
  };
  /** How high a lift may stand at `node` for the decks that pass over its way. */
  const roofOf = (node: number): number => {
    const spans = under.get(wayOf[node] as number);
    if (!spans) return Number.POSITIVE_INFINITY;
    const slope = steep(wayAt(node));
    const at = along[node] as number;
    let roof = Number.POSITIVE_INFINITY;
    for (const span of spans)
      roof = Math.min(roof, span.room + slope * Math.max(0, span.from - at, at - span.to));
    return roof;
  };
  /** Whether any structure passes over `node`. */
  const beneathDeck = (node: number): boolean => {
    const at = along[node] as number;
    return (under.get(wayOf[node] as number) ?? []).some(
      (span) => at >= span.from && at <= span.to,
    );
  };
  /** Where each node being rounded sits in the list, else -1. */
  const slot = new Int32Array(nodeCount).fill(-1);
  // A road is many ways end to end (its tags change, a tile cuts it): the curve runs on through
  // each join, or every join would be a kink.
  const onward = new Int32Array(nodeCount).fill(-2);
  /** The node one station past `node` in the way that carries on from its end, else -1. */
  const onwardOf = (node: number): number => {
    let known = onward[node] as number;
    if (known !== -2) return known;
    known = -1;
    const way = wayAt(node);
    if (isEnd(node)) {
      let ends = 0;
      for (const other of links[node] ?? []) {
        const peer = wayAt(other);
        if (peer === way || peer.bridge !== way.bridge || peer.family !== way.family) continue;
        if (!isEnd(other) || peer.count < 2) continue;
        ends++;
        known = other === peer.first ? other + 1 : other - 1;
      }
      // Three ways meeting are a junction, not one road carrying on.
      if (ends !== 1) known = -1;
    }
    onward[node] = known;
    return known;
  };
  /** Round `nodes` over a few stations (a vertical curve at each break in grade). */
  const round = (
    nodes: readonly number[],
    pinned: (node: number) => boolean,
    read: (node: number) => number,
    write: (node: number, value: number) => void,
  ): void => {
    if (nodes.length === 0) return;
    nodes.forEach((node, i) => {
      slot[node] = i;
    });
    let values = Float64Array.from(nodes, read);
    for (let pass = 0; pass < 3; pass++) {
      const next = values.slice();
      nodes.forEach((node, i) => {
        if (pinned(node)) return;
        const way = wayAt(node);
        let total = 2 * (values[i] as number),
          count = 2;
        for (const other of [node - 1, node + 1, onwardOf(node)]) {
          if (other < 0) continue;
          if (other !== onward[node] && (other < way.first || other >= way.first + way.count))
            continue;
          const j = slot[other] as number;
          total += j < 0 ? read(other) : (values[j] as number);
          count++;
        }
        next[i] = total / count;
      });
      values = next;
    }
    nodes.forEach((node, i) => {
      slot[node] = -1;
      write(node, values[i] as number);
    });
  };
  let climbed: number[] = [];
  const touched = new Uint8Array(nodeCount);
  const touch = (node: number): void => {
    if (touched[node]) return;
    touched[node] = 1;
    climbed.push(node);
  };
  // The ground nodes joined to something, by rank: only they can be held to a lift.
  const joined: number[][] = [[], [], []];
  const pathCells = new Map<number, number[]>();
  const roadCell = 16;
  const roadCellKey = (x: number, z: number): number =>
    (Math.floor(x / roadCell) + 0x100000) * 0x200000 + Math.floor(z / roadCell) + 0x100000;
  for (const way of ways) {
    if (way.bridge) continue;
    const tier = rank(way);
    for (let node = way.first; node < way.first + way.count; node++) {
      if (links[node]) (joined[tier] as number[]).push(node);
      if (tier !== 2) continue;
      const key = roadCellKey(xs[node] as number, zs[node] as number);
      const list = pathCells.get(key);
      if (list) list.push(node);
      else pathCells.set(key, [node]);
    }
  }
  /** Put every road that climbed back on the ground. */
  const groundApproaches = (): void => {
    for (const node of climbed) {
      touched[node] = 0;
      height[node] = Number.NaN;
      lift[node] = 0;
      fixed[node] = 0;
    }
    climbed = [];
  };
  const placeApproaches = (): void => {
    groundApproaches();
    measureRoom();
    // Lifted roads, for the footpaths beside them: a sidewalk shares no vertex with the street
    // it follows, and would otherwise stay in the ditch while the street climbed.
    const roadCells = new Map<number, number[]>();
    for (let tier = 0; tier < 3; tier++) {
      // Where this rank is held: at a deck's end to the deck, and where it meets a way that
      // outranks it to that way's lift (the ground, if that way does not climb).
      const sources: number[] = [];
      for (const node of joined[tier] as number[]) {
        let value = Number.NEGATIVE_INFINITY;
        for (const other of links[node] as number[]) {
          const peer = wayAt(other);
          value = Math.max(
            value,
            peer.bridge
              ? heightOf(other) - floorOf(node)
              : rank(peer) < tier
                ? (lift[other] as number)
                : Number.NEGATIVE_INFINITY,
          );
        }
        if (value === Number.NEGATIVE_INFINITY) continue;
        fixed[node] = 1;
        lift[node] = Math.max(0, value);
        touch(node);
        if ((lift[node] as number) > LIFT_EPSILON) sources.push(node);
      }
      // How high a lift may stand on each node of a way: no more than a steep ramp above the
      // nearest point of that way that is held to a lower lift of its own.
      const ramp = (way: Way): Float64Array | null => {
        const held = (node: number): number | undefined =>
          fixed[node] ? (lift[node] as number) : undefined;
        let any = false;
        for (let n = way.first; n < way.first + way.count && !any; n++) any = held(n) !== undefined;
        if (!any) return null;
        const cap = new Float64Array(way.count);
        const slope = steep(way);
        let bound = Number.POSITIVE_INFINITY;
        for (let n = way.first; n < way.first + way.count; n++) {
          if (n > way.first) bound += slope * ((along[n] as number) - (along[n - 1] as number));
          bound = Math.min(bound, held(n) ?? Number.POSITIVE_INFINITY);
          cap[n - way.first] = bound;
        }
        bound = Number.POSITIVE_INFINITY;
        for (let n = way.first + way.count - 1; n >= way.first; n--) {
          if (n < way.first + way.count - 1)
            bound += slope * ((along[n + 1] as number) - (along[n] as number));
          bound = Math.min(bound, held(n) ?? Number.POSITIVE_INFINITY);
          cap[n - way.first] = Math.min(cap[n - way.first] as number, bound);
        }
        return cap;
      };
      const pinnedCaps = new Map<number, Float64Array | null>();
      const wayCap = (node: number): number => {
        const w = wayOf[node] as number;
        const way = ways[w] as Way;
        let pinned = pinnedCaps.get(w);
        if (pinned === undefined) {
          pinned = ramp(way);
          pinnedCaps.set(w, pinned);
        }
        return Math.min(
          pinned ? (pinned[node - way.first] as number) : Number.POSITIVE_INFINITY,
          roofOf(node),
        );
      };
      // A join is one point of every road through it: what holds one of them down holds all.
      // Capped each on its own, a ramp arrived at a merge stories above the road it merged
      // into, and the two were then made to agree at that one station: a spike in the road.
      const capOf = (node: number): number => {
        let cap = wayCap(node);
        for (const other of links[node] ?? []) {
          const peer = wayAt(other);
          if (!peer.bridge && rank(peer) === tier && fixed[other] === 0)
            cap = Math.min(cap, wayCap(other));
        }
        return cap;
      };
      if (tier === 2 && roadCells.size > 0) {
        // Footpaths beside a lifted road, within a sidewalk's reach of its edge and running
        // with it, and trams in it, ride on its embankment (as far as the points holding them
        // down allow).
        const candidates = new Set<number>();
        for (const key of roadCells.keys())
          for (let dx = -1; dx <= 1; dx++)
            for (let dz = -1; dz <= 1; dz++)
              for (const node of pathCells.get(key + dx * 0x200000 + dz) ?? [])
                candidates.add(node);
        for (const node of candidates) {
          if (fixed[node] !== 0) continue;
          const x = xs[node] as number,
            z = zs[node] as number;
          let nearest = Number.POSITIVE_INFINITY,
            value = 0;
          for (let dx = -1; dx <= 1; dx++)
            for (let dz = -1; dz <= 1; dz++)
              for (const other of roadCells.get(roadCellKey(x, z) + dx * 0x200000 + dz) ?? []) {
                const peer = wayAt(other);
                const ox = (xs[other] as number) - x,
                  oz = (zs[other] as number) - z;
                const distance = Math.hypot(ox, oz);
                if (distance >= nearest || distance > peer.halfWidth + 6) continue;
                const tx = tangentX[node] as number,
                  tz = tangentZ[node] as number;
                if (
                  Math.abs(tx * (tangentX[other] as number) + tz * (tangentZ[other] as number)) <
                  0.9
                )
                  continue;
                if (Math.abs(ox * tx + oz * tz) > 0.5 * distance + 2) continue;
                nearest = distance;
                value = lift[other] as number;
              }
          value = Math.min(value, capOf(node));
          if (value <= Math.max(LIFT_EPSILON, lift[node] as number)) continue;
          lift[node] = value;
          touch(node);
          sources.push(node);
        }
      }
      const spread: number[] = [...sources];
      for (let head = 0; head < spread.length; head++) {
        const node = spread[head] as number;
        const way = wayAt(node);
        const value = lift[node] as number;
        neighbors(node, (other, length) => {
          const peer = wayAt(other);
          if (peer.bridge || rank(peer) !== tier || fixed[other] !== 0) return;
          const next = Math.min(
            length === 0 ? value : value - way.grade * length,
            capOf(other),
            MAX_RISE,
          );
          if (next <= (lift[other] as number) + 1e-3 || next <= LIFT_EPSILON) return;
          touch(other);
          lift[other] = next;
          spread.push(other);
        });
      }
      const climbing: number[] = [];
      for (const node of climbed)
        if ((lift[node] as number) > LIFT_EPSILON && rank(wayAt(node)) === tier)
          climbing.push(node);
      if (climbing.length) {
        // Round the breaks in grade, holding every held point, then let joined roads agree.
        const rounded = new Set<number>(climbing);
        for (const node of climbing) {
          const way = wayAt(node);
          for (const other of [node - 1, node + 1])
            if (other >= way.first && other < way.first + way.count && !rounded.has(other)) {
              rounded.add(other);
              touch(other);
            }
        }
        round(
          [...rounded],
          (node) => fixed[node] !== 0 || (lift[node] === 0 && beneathDeck(node)),
          (node) => lift[node] as number,
          (node, value) => {
            // Rounding spreads a lift a little: not past what holds the road down.
            lift[node] = fixed[node] !== 0 ? value : Math.min(value, capOf(node));
          },
        );
        for (let pass = 0; pass < 2; pass++)
          for (const node of rounded)
            for (const other of links[node] ?? []) {
              const peer = wayAt(other);
              if (peer.bridge || rank(peer) !== tier || fixed[other] !== 0) continue;
              const next = Math.min(lift[node] as number, capOf(other));
              if (next > (lift[other] as number) + 1e-6) {
                touch(other);
                lift[other] = next;
                rounded.add(other);
              }
            }
        for (const node of rounded) if ((lift[node] as number) > LIFT_EPSILON) climbing.push(node);
      }
      for (const node of climbing) {
        height[node] = floorOf(node) + (lift[node] as number);
        if (tier !== 1) continue;
        const key = roadCellKey(xs[node] as number, zs[node] as number);
        const list = roadCells.get(key);
        if (list) list.push(node);
        else roadCells.set(key, [node]);
      }
    }
  };

  // Decks that could not be placed are given another arrangement (see `rearrange`) and placed
  // afresh.
  for (;;) {
    yield;
    if (placeDecks()) break;
    for (const node of bridgeNodes) {
      height[node] = Number.NaN;
      causeNode[node] = -1;
      queued[node] = 0;
    }
    queue.length = 0;
    for (const crossing of waiting) crossing.queued = false;
    waiting.length = 0;
    alone = undefined;
  }
  // Vertical curves on the decks: round their heights, holding each where it lands on a road.
  // A cut end holds its height too: the tile beside this one assumes the same of its half.
  const lands = (node: number): boolean =>
    links[node] === undefined
      ? isEnd(node)
      : (links[node] as number[]).some((other) => !wayAt(other).bridge);
  round(bridgeNodes, lands, heightOf, (node, value) => {
    // Never into the ground it spans.
    height[node] = Math.max(value, groundOf(node) + wayAt(node).lift);
  });
  yield;
  // Make good what rounding took from a crossing: each deck falls away from there at its grade
  // again, never a step. Then let joined decks agree, and decks abreast: the higher holds.
  for (const crossing of crossings) {
    if (crossing.dropped) continue;
    const [below, by] = beneathOf(crossing);
    const need = below + crossing.separation;
    const upper = ways[crossing.upper] as Way;
    held(upper, crossing.at, crossing.hold, (node, beyond) => {
      raise(node, need - fallAt(node) * beyond, by, 3, crossing.meeting);
    });
  }
  clear(false);
  for (let pass = 0; pass < 2; pass++)
    for (const node of bridgeNodes) {
      for (const other of links[node] ?? [])
        if (wayAt(other).bridge && heightOf(node) > heightOf(other) + 1e-6)
          height[other] = heightOf(node);
      const level = abreast[node];
      if (!level) continue;
      for (let i = 0; i < level.length; i += 2) {
        const other = level[i] as number;
        if (parted.has(pairKey(wayOf[node] as number, wayOf[other] as number))) continue;
        const least = heightOf(node) - fallAt(node) * (level[i + 1] as number);
        if (heightOf(other) < least - 1e-6) height[other] = least;
      }
    }
  // Last, the roads at the decks' ends: they take the decks as they stand.
  yield;
  placeApproaches();
  yield;

  // --- Junctions: where roads run into each other, one surface. ---
  // Each road so far is level across its own line, so two that meet agree at the point they
  // share and nowhere else: a street that climbs to a junction stood half a meter out of the
  // avenue it joins at the avenue's edge, and the barriers along both, which open only where
  // paving meets paving at one height, ran on across the junction.
  //
  // Roads are taken in order of precedence, and each is laid in the surface of those before it
  // wherever their paving overlaps. So the surface of a junction is that of the one road through
  // it that outranks the rest, and every road there reads the same one.
  const climbsAt = (way: Way): boolean => {
    if (way.bridge) return true;
    for (let node = way.first; node < way.first + way.count; node++)
      if ((lift[node] as number) > LIFT_EPSILON) return true;
    return false;
  };
  const climbs = Uint8Array.from(ways, (way) => (climbsAt(way) ? 1 : 0));
  const bankX = new Float64Array(nodeCount);
  const bankZ = new Float64Array(nodeCount);
  /** How level a road's cross-section is where it is laid in another's, else NaN. */
  const laid = new Float64Array(nodeCount).fill(Number.NaN);
  const flatnessOf = (node: number): number => {
    if (wayAt(node).bridge) return 1;
    const value = laid[node] as number;
    return Number.isNaN(value)
      ? Math.max(0, Math.min(1, (heightOf(node) - floorOf(node)) / FLAT_LIFT))
      : value;
  };
  // What each station rests on, for whoever draws the roads on other ground than this (see
  // `sampleOf`): how far it moves with that ground, the height of the ground here, and where that
  // is, from the station. A road laid in another's surface rests on what the other rests on.
  const anchor = new Float64Array(nodeCount).fill(Number.NaN);
  const restsOn = new Float64Array(nodeCount);
  const restX = new Float64Array(nodeCount);
  const restZ = new Float64Array(nodeCount);
  const anchorOf = (node: number): number => {
    let value = anchor[node] as number;
    if (!Number.isNaN(value)) return value;
    if (wayAt(node).bridge) {
      // A deck moves with the ground drawn where it lands, so that it lands on the road there,
      // and less with it the farther along: read under each of its stations, the ground of the
      // cutting a bridge spans moved the deck about with it. By the edge of the landing's tile
      // it no longer moves, for the tile beyond cannot see the ground there. Nor does it move
      // where it lands at a portal: the bore's floor does not either.
      const on = landing[node] as number;
      const far = depth[node] as number;
      const reach =
        far <= 0 ? 0 : Math.min(1, far / Math.min(ANCHOR_REACH, within[node] as number));
      value = on < 0 ? 0 : 1 - reach * reach * (3 - 2 * reach);
      if (on < 0) restsOn[node] = spot(node);
      else {
        restsOn[node] = groundOf(on);
        restX[node] = (xs[on] as number) - (xs[node] as number);
        restZ[node] = (zs[on] as number) - (zs[node] as number);
      }
    } else {
      // A road on the ground moves with the ground under each station.
      value = 1;
      restsOn[node] = groundOf(node);
    }
    anchor[node] = value;
    return value;
  };
  // Where each pair of ways join: arc distances along the one and along the other, in turn.
  const meets = new Map<number, number[]>();
  /** Ways that climb, and those joined to them: the rest lie on the ground, all of them alike. */
  const near = Uint8Array.from(climbs);
  for (let w = 0; w < ways.length; w++) {
    const way = ways[w] as Way;
    for (let node = way.first; node < way.first + way.count; node++)
      for (const other of links[node] ?? []) {
        const peer = wayOf[other] as number;
        if (climbs[peer]) near[w] = 1;
        if (!climbs[w] && !climbs[peer]) continue;
        const list = meets.get(w * ways.length + peer);
        if (list) list.push(along[node] as number, along[other] as number);
        else meets.set(w * ways.length + peer, [along[node] as number, along[other] as number]);
      }
  }
  yield;
  const order = ways
    .map((_, w) => w)
    .sort((a, b) => {
      const p = ways[a] as Way,
        q = ways[b] as Way;
      return (
        precedence(q) - precedence(p) ||
        q.halfWidth - p.halfWidth ||
        Number(q.bridge) - Number(p.bridge) ||
        (xs[p.first] as number) - (xs[q.first] as number) ||
        (zs[p.first] as number) - (zs[q.first] as number)
      );
    });
  /** Where each way comes in that order. */
  const place = new Int32Array(ways.length);
  order.forEach((w, i) => {
    place[w] = i;
  });
  const layCell = 24;
  // The stations of ways that climb, and of those at rest on the ground that they join: a way on
  // the ground, as most are, is looked at for the first alone.
  const liftedCells = new Map<number, number[]>();
  const restingCells = new Map<number, number[]>();
  const layKey = (cx: number, cz: number): number => (cx + 0x100000) * 0x200000 + cz + 0x100000;
  /** For each way, its station nearest the one being looked at, and which look that was. */
  const nearestNode = new Int32Array(ways.length);
  const nearestAway = new Float64Array(ways.length);
  const looked = new Int32Array(ways.length);
  let look = 0;
  let widest = 0;
  /** What laying a station in another road's surface comes to. */
  interface Lay {
    /** Meters up to it from where the station stands. */
    by: number;
    bankX: number;
    bankZ: number;
    flatness: number;
    /** Whether the station is past the other's end. */
    ended?: boolean;
    /** What it rests on there. */
    anchor: number;
    ground: number;
    restX: number;
    restZ: number;
  }
  /** What a station rests on for itself. */
  const ownRest = (node: number): Pick<Lay, 'anchor' | 'ground' | 'restX' | 'restZ'> =>
    options.anchored
      ? {
          anchor: anchorOf(node),
          ground: restsOn[node] as number,
          restX: restX[node] as number,
          restZ: restZ[node] as number,
        }
      : { anchor: 0, ground: 0, restX: 0, restZ: 0 };
  /**
   * The surface of road `other`, by its station `at`, at station `node`; `onto` for a station
   * just past the edge of its paving, whose neighbor lies on it. Undefined when they are apart.
   * Joined at those very stations, the two stand at one height there, though a tile's edge may
   * have cut the road between them a few decimeters apart.
   */
  const layIn = (node: number, at: number, onto: boolean): Lay | undefined => {
    const met = links[node]?.includes(at) === true;
    const way = wayAt(node),
      other = wayAt(at);
    const x = xs[node] as number,
      z = zs[node] as number;
    const ux = tangentX[node] as number,
      uz = tangentZ[node] as number;
    // The nearest point of its line, on either segment at its nearest station.
    let best = Number.POSITIVE_INFINITY,
      a = -1,
      t = 0,
      ended = false;
    for (const from of [at - 1, at]) {
      if (from < other.first || from + 1 >= other.first + other.count) continue;
      const dx = (xs[from + 1] as number) - (xs[from] as number),
        dz = (zs[from + 1] as number) - (zs[from] as number);
      const length2 = dx * dx + dz * dz;
      if (length2 < 1e-9) continue;
      const s = ((x - (xs[from] as number)) * dx + (z - (zs[from] as number)) * dz) / length2;
      const length = Math.sqrt(length2);
      // Beyond its last station there is no road to lie in, but for what this road's own width
      // reaches back over it, crossing past the end at a slant.
      const beyond =
        from === other.first && s < 0
          ? -s * length
          : from + 2 === other.first + other.count && s > 1
            ? (s - 1) * length
            : 0;
      if (
        beyond > END_REACH &&
        beyond > way.halfWidth * Math.min(1, Math.abs(dx * uz - dz * ux) / length)
      )
        continue;
      const clamped = Math.max(0, Math.min(1, s));
      const away = Math.hypot(
        x - (xs[from] as number) - dx * clamped,
        z - (zs[from] as number) - dz * clamped,
      );
      if (away >= best) continue;
      best = away;
      a = from;
      // Past the end its surface is carried on as it was.
      t = beyond > 0 ? s : clamped;
      ended = beyond > END_REACH;
    }
    if (a < 0) return undefined;
    if (met) t = a === at ? 0 : 1;
    const b = a + 1;
    const tx =
        ((xs[b] as number) - (xs[a] as number)) / ((along[b] as number) - (along[a] as number)),
      tz = ((zs[b] as number) - (zs[a] as number)) / ((along[b] as number) - (along[a] as number));
    const cosine = Math.min(1, Math.abs(tx * ux + tz * uz));
    if (!onto && best > other.halfWidth + way.halfWidth * cosine) return undefined;
    const mix = (values: (n: number) => number): number => values(a) + (values(b) - values(a)) * t;
    const flat = mix(flatnessOf);
    const flatness = way.bridge ? 1 : flat;
    const length = (along[b] as number) - (along[a] as number);
    // Its fall along its line, less what the ground under this road's own cross-section gives.
    const slope =
      (heightOf(b) - heightOf(a) - (1 - flatness) * (groundOf(b) - groundOf(a))) / length;
    const ox = met ? 0 : x - (xs[a] as number) - tx * t * length,
      oz = met ? 0 : z - (zs[a] as number) - tz * t * length;
    const theirX = mix((n) => bankX[n] as number),
      theirZ = mix((n) => bankZ[n] as number);
    const height =
      mix(heightOf) +
      theirX * ox +
      theirZ * oz +
      (met ? 0 : (1 - flat) * (groundOf(node) - mix(groundOf))) +
      way.lift -
      other.lift;
    const by = height - heightOf(node);
    // Two roads one over the other are not one surface.
    const pair = meets.get((wayOf[node] as number) * ways.length + (wayOf[at] as number));
    let joined = false;
    if (pair)
      for (let i = 0; i < pair.length && !joined; i += 2)
        joined =
          Math.abs((along[node] as number) - (pair[i] as number)) < MERGE_REACH &&
          Math.abs((along[at] as number) - (pair[i + 1] as number)) < MERGE_REACH;
    // What lies in a street is part of it, joined or not; a railway beside a road is not.
    if (!joined && other.family === 'rail' && !other.inStreet) return undefined;
    // Nor are two roadways of a kind side by side, in each other's paving but nowhere crossing.
    const level =
      joined ||
      way.family === 'path' ||
      way.inStreet ||
      (way.kind === other.kind && cosine > 0.94 && !stackedNear(node, at));
    const [whole, none] = level ? JOINED_LEVEL : LOOSE_LEVEL;
    const share = Math.max(0, Math.min(1, (none - Math.abs(by)) / (none - whole)));
    if (share <= 0) return undefined;
    const rest = ownRest(node);
    if (options.anchored) {
      const from = ownRest(a),
        to = ownRest(b);
      const toward = (own: number, first: number, second: number): number =>
        own + (first + (second - first) * t - own) * share;
      rest.anchor = toward(rest.anchor, from.anchor, to.anchor);
      rest.ground = toward(rest.ground, from.ground, to.ground);
      rest.restX = toward(
        rest.restX,
        (xs[a] as number) - x + from.restX,
        (xs[b] as number) - x + to.restX,
      );
      rest.restZ = toward(
        rest.restZ,
        (zs[a] as number) - z + from.restZ,
        (zs[b] as number) - z + to.restZ,
      );
    }
    // Tilted across its own line only: along it, its stations have the height.
    let tiltX = tx * slope + theirX,
      tiltZ = tz * slope + theirZ;
    const lengthwise = tiltX * ux + tiltZ * uz;
    tiltX -= lengthwise * ux;
    tiltZ -= lengthwise * uz;
    // Less than a millimeter at its edge is none: a road carrying straight on is not tilted.
    if (Math.hypot(tiltX, tiltZ) * way.halfWidth < 1e-3) tiltX = tiltZ = 0;
    return {
      by: by * share,
      bankX: tiltX * share,
      bankZ: tiltZ * share,
      flatness: way.bridge ? 1 : flatnessOf(node) + (flatness - flatnessOf(node)) * share,
      ended,
      ...rest,
    };
  };
  const ease = (distance: number, by: number): number => {
    const v = 1 - distance / Math.max(EASE_LEAST, Math.min(EASE_MOST, EASE_RATE * Math.abs(by)));
    return v <= 0 ? 0 : v * v * (3 - 2 * v);
  };
  for (let i = 0; i < order.length; i++) {
    if ((i & 63) === 63) yield;
    const w = order[i] as number;
    const way = ways[w] as Way;
    const lays: (Lay | undefined)[] = [];
    let any = false;
    const reach = widest + way.halfWidth + spacing;
    const searched = climbs[w] ? [liftedCells, restingCells] : [liftedCells];
    /** For each station, the station of the road it is laid in. */
    const into: number[] = [];
    for (let node = way.first; node < way.first + way.count; node++) {
      const x = xs[node] as number,
        z = zs[node] as number;
      look++;
      const found: number[] = [];
      if (widest > 0)
        for (
          let cx = Math.floor((x - reach) / layCell);
          cx <= Math.floor((x + reach) / layCell);
          cx++
        )
          for (
            let cz = Math.floor((z - reach) / layCell);
            cz <= Math.floor((z + reach) / layCell);
            cz++
          )
            for (const cells of searched)
              for (const at of cells.get(layKey(cx, cz)) ?? []) {
                const dx = (xs[at] as number) - x,
                  dz = (zs[at] as number) - z;
                const away = dx * dx + dz * dz;
                if (away > reach * reach) continue;
                const peer = wayOf[at] as number;
                if (looked[peer] !== look) {
                  looked[peer] = look;
                  nearestNode[peer] = at;
                  nearestAway[peer] = away;
                  found.push(peer);
                } else if (away < (nearestAway[peer] as number)) {
                  nearestNode[peer] = at;
                  nearestAway[peer] = away;
                }
              }
      let lay: Lay | undefined,
        chosen = -1;
      // The first of them in order of precedence: the others lie in its surface themselves.
      // One that ends short of here comes after any that does not.
      let first = Number.POSITIVE_INFINITY;
      for (const peer of found) {
        if ((place[peer] as number) >= first) continue;
        const candidate = layIn(node, nearestNode[peer] as number, false);
        if (!candidate) continue;
        const rank = (place[peer] as number) + (candidate.ended ? ways.length : 0);
        if (rank >= first) continue;
        first = rank;
        lay = candidate;
        chosen = nearestNode[peer] as number;
      }
      lays.push(lay);
      into.push(chosen);
      if (lay) any = true;
    }
    if (any) {
      // The edge of the other's paving falls between two stations: the one past it lies in the
      // same surface, carried on, so that the road reaches the edge in it.
      const count = way.count;
      const past: (Lay | undefined)[] = new Array(count);
      for (let k = 0; k < count; k++) {
        if (lays[k]) continue;
        for (const step of [-1, 1]) {
          const at = lays[k + step] ? (into[k + step] as number) : -1;
          if (at < 0) continue;
          const other = wayAt(at);
          let closest = at;
          for (const next of [at - 2, at - 1, at + 1, at + 2])
            if (
              next >= other.first &&
              next < other.first + other.count &&
              Math.hypot(
                (xs[next] as number) - (xs[way.first + k] as number),
                (zs[next] as number) - (zs[way.first + k] as number),
              ) <
                Math.hypot(
                  (xs[closest] as number) - (xs[way.first + k] as number),
                  (zs[closest] as number) - (zs[way.first + k] as number),
                )
            )
              closest = next;
          past[k] = layIn(way.first + k, closest, true) ?? past[k];
        }
      }
      for (let k = 0; k < count; k++) lays[k] ??= past[k];
      // Between, each comes back to its own height from the nearest such station to either side.
      const before = new Int32Array(count).fill(-1);
      const after = new Int32Array(count).fill(-1);
      for (let k = 0, last = -1; k < count; k++) {
        if (lays[k]) last = k;
        before[k] = last;
      }
      for (let k = count - 1, last = -1; k >= 0; k--) {
        if (lays[k]) last = k;
        after[k] = last;
      }
      let moved = 0;
      const results: Lay[] = [];
      for (let k = 0; k < count; k++) {
        const node = way.first + k;
        let result = lays[k];
        if (!result) {
          // It rests on its own ground again: between that and the other's lies ground that is
          // neither's.
          result = { by: 0, bankX: 0, bankZ: 0, flatness: flatnessOf(node), ...ownRest(node) };
          const sides: [Lay, number][] = [];
          let total = 0;
          for (const side of [before[k] as number, after[k] as number]) {
            if (side < 0) continue;
            const lay = lays[side] as Lay;
            const share = ease(
              Math.abs((along[way.first + side] as number) - (along[node] as number)),
              lay.by,
            );
            if (share <= 0) continue;
            sides.push([lay, share]);
            total += share;
          }
          for (const [lay, share] of sides) {
            const part = share / Math.max(1, total);
            result.by += lay.by * part;
            result.bankX += lay.bankX * part;
            result.bankZ += lay.bankZ * part;
            result.flatness += (lay.flatness - flatnessOf(node)) * part;
          }
        }
        results.push(result);
        moved = Math.max(
          moved,
          Math.abs(result.by),
          Math.hypot(result.bankX, result.bankZ) * way.halfWidth,
        );
      }
      if (climbs[w] || moved > MOVED_EPSILON) {
        climbs[w] = 1;
        near[w] = 1;
        results.forEach((result, k) => {
          const node = way.first + k;
          const flatness = result.flatness;
          height[node] = heightOf(node) + result.by;
          bankX[node] = result.bankX;
          bankZ[node] = result.bankZ;
          laid[node] = Math.max(0, Math.min(1, flatness));
          if (!options.anchored) return;
          anchor[node] = Math.max(0, Math.min(1, result.anchor));
          restsOn[node] = result.ground;
          restX[node] = result.restX;
          restZ[node] = result.restZ;
        });
      }
    }
    if (!near[w]) continue;
    widest = Math.max(widest, way.halfWidth);
    const cells = climbs[w] ? liftedCells : restingCells;
    for (let node = way.first; node < way.first + way.count; node++) {
      const key = layKey(
        Math.floor((xs[node] as number) / layCell),
        Math.floor((zs[node] as number) / layCell),
      );
      const list = cells.get(key);
      if (list) list.push(node);
      else cells.set(key, [node]);
    }
  }
  yield;

  // --- Profiles for the decks and for every road that climbs. ---
  const profiled = new Map<number, Map<number, Way>>();
  const wanted: Way[] = [];
  for (let w = 0; w < ways.length; w++) {
    if (!climbs[w]) continue;
    const way = ways[w] as Way;
    wanted.push(way);
    if (way.output < 0) continue;
    const lines = profiled.get(way.output) ?? new Map<number, Way>();
    lines.set(way.line, way);
    profiled.set(way.output, lines);
  }
  const sampleOf = (node: number): TerrainBridgeProfileSample => {
    return {
      point: [(xs[node] as number) / tileSize, (zs[node] as number) / tileSize],
      elevation: heightOf(node),
      flatness: flatnessOf(node),
      ...(bankX[node] !== 0 || bankZ[node] !== 0
        ? { bankX: bankX[node] as number, bankZ: bankZ[node] as number }
        : {}),
      ...(options.anchored
        ? {
            anchor: anchorOf(node),
            ground: restsOn[node] as number,
            ...(restX[node] !== 0 || restZ[node] !== 0
              ? { anchorX: restX[node] as number, anchorZ: restZ[node] as number }
              : {}),
          }
        : {}),
    };
  };
  if (options.profiled)
    for (const way of wanted) {
      const samples: TerrainBridgeProfileSample[] = [];
      for (let node = way.first; node < way.first + way.count; node++) samples.push(sampleOf(node));
      options.profiled(way.feature, way.line, samples);
    }
  if (profiled.size === 0) return features;
  /**
   * The nodes of the context way that carries `way` on past its end `end` (the other half of a
   * way cut at a tile edge), nearest first, out to `options.extend` meters.
   */
  const carriedOn = (way: Way, end: number): number[] => {
    const reach = options.extend ?? 0;
    if (reach <= 0) return [];
    for (const other of links[end] ?? []) {
      const peer = wayAt(other);
      if (peer.output >= 0 || peer.bridge !== way.bridge || peer.family !== way.family) continue;
      if (!isEnd(other)) continue;
      const step = other === peer.first ? 1 : -1;
      const nodes: number[] = [];
      for (
        let node = other + step;
        node >= peer.first &&
        node < peer.first + peer.count &&
        Math.abs((along[node] as number) - (along[other] as number)) <= reach;
        node += step
      )
        nodes.push(node);
      return nodes;
    }
    return [];
  };
  return features.flatMap((feature, index) => {
    const lines = profiled.get(index);
    if (!lines) return [feature];
    return feature.lines.map((line, lineIndex) => {
      const way = lines.get(lineIndex);
      if (!way) return { ...feature, lines: [line] };
      const last = way.first + way.count - 1;
      const nodes = carriedOn(way, way.first).reverse();
      for (let node = way.first; node <= last; node++) nodes.push(node);
      for (const node of carriedOn(way, last)) nodes.push(node);
      return { ...feature, lines: [line], bridgeApproachProfile: nodes.map(sampleOf) };
    });
  });
}
