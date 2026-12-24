/**
 * Three-free tunnel portals: where a mapped tunnel meets the way it continues, how far that way's
 * approach is cut down into the ground to meet it, and the floor a bore follows between portals.
 *
 * A map draws a tunnel as the stretch of road that is covered, and the road before it as an
 * ordinary one. The road before it is not on the ground: it runs down a cutting to the portal,
 * and the portal opens a clear height and some cover below the surface. An elevation model knows
 * nothing of either. Graded from the ground at one portal to the ground at the other, a bore under
 * a level city stood on the surface as a 6.5 m concrete box (the Eastern Distributor across
 * Sydney's Moore Park), and a street dipping under a motorway that sits on the ground was a box
 * across the motorway (every underpass of Alicante's ring road).
 *
 * So the approach is cut, as an engineer would cut it: down at its class's grade from the last
 * place it must stay on the ground (a junction, a crossing, a bridge) to the depth the bore needs,
 * and no deeper than the ground over the bore asks (a portal in a hillside has the hill over it
 * at once, and needs little or no cutting). The cutting is earthworks, applied by the road grading
 * (road-grading.ts) to the ground the approach is graded on, so the pavement, the traffic and
 * everything that drives agree. The bore (tunnels.ts) starts at the cutting's floor and keeps the
 * clear height and cover under the ground between its portals, as steeply as its class may climb.
 *
 * Every answer reads only what lies near the portal (its approach within `TERRAIN_TUNNEL_
 * CUTTING_REACH`, the bore within `TERRAIN_TUNNEL_INWARD_REACH`) and ground that is a function of
 * position alone, so two tiles that both see a portal cut it alike. It is an inference that yields
 * a buildable cutting, not a survey of the real one.
 *
 * The ground cannot end a cutting at a portal. It is drawn on a grid, and between the last vertex
 * the cutting holds down and the first one past the portal it slopes: across a cell, which is 16 m
 * on a city tile. So the first stretch of a bore stood bare in that slope, its roof and headwall
 * with nothing over or behind them, and a street or a railway crossing over the bore there was
 * drawn down the slope and through it. The cutting therefore stops short of the portal, by enough
 * that no vertex it holds shares a cell with ground past the portal (`terrainTunnelCutStart`),
 * and the last of the approach is the bore's to build: a trough, walled and open to the sky, down
 * to the portal (`terrainTunnelTrough`, `withTerrainTunnelApproaches`). The ground at the portal
 * and over the bore is then the ground the map has. The trough begins a cell and a half before
 * the cutting stops, where the ground has come down to its floor: begun where the cutting stopped,
 * the ground there still had a cell to fall, and the track stepped down metres into the trough.
 * Between two tunnels (an underground station's tracks, mapped without the tunnel) each end is a
 * trough, and neither cutting digs into the other's: a stretch shorter than two is all trough.
 *
 * Each portal is cut by what its own approach allows, and then no deeper than the next portal can
 * be reached from at the grade between them (`linkTerrainTunnelCuttings`): the two ends of a
 * tunnel a few meters long had floors meters apart. A tunnel that ends partway along a street (a
 * garage's ramp) opens on the ground there, with nothing dug; one that ends in the ground, where
 * nothing goes on above or below, has no bore and no approach.
 *
 * Related: tunnels.ts (the bores), road-grading.ts (where cuttings are found and applied),
 * road-earthworks.ts (`RoadEarthworkLine.depths`), underpasses.ts (tunnel ways that are streets).
 */
import {
  clipRoadLine,
  isRoadEarthworkGraded,
  type RoadEarthworkLine,
  roadProfileHeight,
} from './road-earthworks';
import { deriveTerrainSemanticTilePacket } from './semantic-packet';
import type {
  TerrainSemanticLine,
  TerrainSemanticPoint,
  TerrainSemanticTile,
  TerrainTransportationFeature,
} from './semantic-types';
import {
  isAeroway,
  type TransportKind,
  transportKind,
  transportSurfaceLift,
  transportWidth,
} from './transport-features';

/** What a tunnel carries, for how steeply it and its approach may climb. */
export type TerrainTunnelFamily = 'road' | 'rail' | 'path';

/** The family of a transport kind. */
export function terrainTunnelFamily(kind: TransportKind): TerrainTunnelFamily {
  return kind === 'rail' ? 'rail' : kind === 'path' ? 'path' : 'road';
}

/**
 * Steepest grade a portal's approach and its bore take, rise over run: 8% for a road (an urban
 * underpass ramp; motorway tunnels are gentler, but their approaches are rarely cut short), 4% for
 * a railway (a metro's steepest), and 1 in 12 for a path (an accessible ramp).
 */
export const TERRAIN_TUNNEL_GRADE: Readonly<Record<TerrainTunnelFamily, number>> = {
  road: 0.08,
  rail: 0.04,
  path: 0.083,
};
/** A flight of steps can drop a meter in two, starting at the entrance itself. */
export const TERRAIN_TUNNEL_STAIR_GRADE = 0.5;
/** Meters of ground a bore keeps over its roof once it is in: a cut-and-cover slab's fill. */
export const TERRAIN_TUNNEL_COVER = 1.5;
/**
 * Meters into a bore from a portal within which its roof may stand clear of the ground: the
 * portal's own structure, where a hillside closes over the bore. Past it the bore is under cover.
 */
export const TERRAIN_TUNNEL_PORTAL_ZONE = 15;
/** Meters of approach a portal looks along for the places it must stay on the ground. */
export const TERRAIN_TUNNEL_CUTTING_REACH = 250;
/** Meters into a bore a portal reads the ground over it, deciding how deep to cut. */
export const TERRAIN_TUNNEL_INWARD_REACH = 75;
/** Meters between the stations a graded way's profile is read at (road-earthworks.ts). */
const EARTHWORK_STATION = 5;
/** Meters within which two ends are one point (a shared map node, or a tile edge's cut). */
const JOIN = 0.5;
/** Meters from an approach's centerline within which another way's end joins it. */
const TEE = 0.75;
/** Meters from an approach's centerline within which a point is on it: two tiles' rounding. */
const ON_LINE = 0.35;
/** Cosine of the angle between two directions within which a line runs along an approach. */
const ALONG = 0.94;

/** Clear height inside a bore: surveyed, or 6.5 m for a road, 6 m for a railway, 3.5 m for a path. */
export function terrainTunnelClearance(
  feature: TerrainTransportationFeature,
  kind: TransportKind = transportKind(feature),
): number {
  return feature.tunnelClearance ?? (kind === 'path' ? 3.5 : kind === 'rail' ? 6 : 6.5);
}

/** A way the map calls a tunnel, with no surveyed floor: its bore and portals are inferred. */
export function isInferredTerrainTunnel(feature: TerrainTransportationFeature): boolean {
  return feature.tunnel === true && feature.tunnelFloorElevation === undefined;
}

/**
 * Where a road grading cut the approaches to portals: the ground a bore's road reaches its portal
 * at (world meters), so the bore begins at the cutting's floor. Undefined where no portal is known
 * at that point or that level's ground is not graded.
 */
export interface TerrainTunnelPortalSource {
  /**
   * `spacing` is the meters between vertices of the ground the asking tile draws: the last of a
   * cut approach is its bore's trough (`terrainTunnelTrough`), and the bore that includes it
   * begins at the trough's outer end, which this answers for too.
   */
  tunnelPortalGround(
    level: number,
    x: number,
    z: number,
    spacing?: number,
  ): Promise<number | undefined>;
  /**
   * `tile` (at `address`) with the troughs of the cuttings around it handed to their tunnels
   * (`withTerrainTunnelApproaches`), for a tile whose ground is drawn `spacing` meters between
   * vertices. The tile itself where it has none.
   */
  tunnelApproaches?(
    tile: TerrainSemanticTile,
    address: { level: number; x: number; z: number },
    spacing: number,
  ): Promise<TerrainSemanticTile>;
}

/** One way of a neighborhood, cut to its tile's square, in world meters. */
export interface TerrainTunnelWay {
  feature: TerrainTransportationFeature;
  /** World X/Z of each vertex: x0, z0, x1, z1, and so on. */
  points: Float64Array;
  /** Whether each end is where the tile's edge cut the line, rather than where the way ends. */
  cut: readonly [boolean, boolean];
}

/**
 * The ways of a tile and the tiles around it (`dx`, `dz` from it), each cut to its own tile's
 * square so neighbors' buffers do not overlap, in world meters (`origin` and `tileSize` are the
 * middle tile's). Airside pavement and ferries are left out.
 */
export function terrainTunnelWays(
  tiles: readonly {
    dx: number;
    dz: number;
    transportation: readonly TerrainTransportationFeature[];
  }[],
  origin: readonly [number, number],
  tileSize: number,
): TerrainTunnelWay[] {
  const ways: TerrainTunnelWay[] = [];
  const edge = (u: number, v: number): boolean =>
    u <= 1e-9 || u >= 1 - 1e-9 || v <= 1e-9 || v >= 1 - 1e-9;
  for (const { dx, dz, transportation } of tiles)
    for (const feature of transportation) {
      if (isAeroway(feature) || feature.class === 'ferry' || feature.subclass === 'ferry') continue;
      for (const line of feature.lines)
        for (const piece of clipRoadLine(line, [0, 0, 1, 1])) {
          if (piece.length < 2) continue;
          const points = new Float64Array(piece.length * 2);
          piece.forEach(([u, v], i) => {
            points[i * 2] = origin[0] + (u + dx) * tileSize;
            points[i * 2 + 1] = origin[1] + (v + dz) * tileSize;
          });
          const first = piece[0] as [number, number],
            last = piece.at(-1) as [number, number];
          ways.push({ feature, points, cut: [edge(...first), edge(...last)] });
        }
    }
  return ways;
}

/**
 * Whether `findTerrainTunnelPortals` could find a portal within `near` among the ways of these
 * tiles (`terrainTunnelWays`): false only when it would find none. A portal is where an inferred
 * tunnel's own line ends, so its few ends answer this, without the ways of nine tiles being cut
 * and indexed first; most tiles with a tunnel somewhere around them have no portal in reach.
 */
export function terrainTunnelEndsWithin(
  tiles: readonly {
    dx: number;
    dz: number;
    transportation: readonly TerrainTransportationFeature[];
  }[],
  origin: readonly [number, number],
  tileSize: number,
  near: readonly [number, number, number, number],
): boolean {
  // Past the tile's own square a line's end is another tile's, or where that tile cut the line.
  const inside = (value: number): boolean => value > 1e-9 && value < 1 - 1e-9;
  for (const { dx, dz, transportation } of tiles)
    for (const feature of transportation) {
      if (!isInferredTerrainTunnel(feature)) continue;
      for (const line of feature.lines)
        for (const point of [line[0], line.at(-1)]) {
          if (!point || !inside(point[0]) || !inside(point[1])) continue;
          const x = origin[0] + (point[0] + dx) * tileSize,
            z = origin[1] + (point[1] + dz) * tileSize;
          if (x >= near[0] && x <= near[2] && z >= near[1] && z <= near[3]) return true;
        }
    }
  return false;
}

/** A portal found in a neighborhood's ways: everything its cutting depends on but the ground. */
export interface TerrainTunnelPortalSeed {
  /** World X/Z of the portal. */
  x: number;
  z: number;
  /** The tunnel that opens here. */
  tunnel: TerrainTransportationFeature;
  /** The way that continues from the portal into the open. */
  approach: TerrainTransportationFeature;
  /** The bore from the portal inward, world X/Z pairs, as far as it was followed. */
  inward: Float64Array;
  /** The bore's length from this portal when its far portal lies within reach; else Infinity. */
  length: number;
  /** The approach from the portal outward, world X/Z pairs, and the distance from the portal at each. */
  chain: Float64Array;
  distances: Float64Array;
  /**
   * Meters from the portal at which the approach must be back on the ground: a junction, a way
   * crossing it at grade, a bridge, or the end of what the neighborhood shows. Infinity when
   * nothing within reach holds it there (it goes on into another tunnel, or ends).
   */
  limit: number;
  /** Which way the approach runs, where the tunnel ends partway along it (a unit direction). */
  along?: readonly [number, number];
}

/** Numeric key of an integer cell; cells stay well within +-2^25 of the origin. */
function cellKey(i: number, j: number): number {
  return (i + 2 ** 25) * 2 ** 26 + (j + 2 ** 25);
}

interface WayEnd {
  way: number;
  end: 0 | 1;
}

/**
 * The portals among `ways` (see `terrainTunnelWays`): ends of inferred tunnels where no other
 * tunnel goes on but an ordinary way does, from there or past it. With `near` (world `[minX, minZ, maxX, maxZ]`), only
 * portals within it. Each comes with its approach and the bore inward, as far as a cutting needs.
 */
export function findTerrainTunnelPortals(
  ways: readonly TerrainTunnelWay[],
  near?: readonly [number, number, number, number],
): TerrainTunnelPortalSeed[] {
  if (!ways.some((way) => isInferredTerrainTunnel(way.feature))) return [];
  // Ends by one-meter cell, and segments by 32 m cell, for the questions the walks ask.
  const ends = new Map<number, WayEnd[]>();
  const endPoint = (e: WayEnd): [number, number] => {
    const points = (ways[e.way] as TerrainTunnelWay).points;
    const i = e.end === 0 ? 0 : points.length - 2;
    return [points[i] as number, points[i + 1] as number];
  };
  ways.forEach((_, way) => {
    for (const end of [0, 1] as const) {
      const [x, z] = endPoint({ way, end });
      const key = cellKey(Math.floor(x), Math.floor(z));
      const list = ends.get(key);
      if (list) list.push({ way, end });
      else ends.set(key, [{ way, end }]);
    }
  });
  const endsNear = (x: number, z: number, reach: number): WayEnd[] => {
    const found: WayEnd[] = [];
    const span = Math.ceil(reach);
    for (let i = Math.floor(x) - span; i <= Math.floor(x) + span; i++)
      for (let j = Math.floor(z) - span; j <= Math.floor(z) + span; j++)
        for (const e of ends.get(cellKey(i, j)) ?? []) {
          const [ex, ez] = endPoint(e);
          if (Math.hypot(ex - x, ez - z) <= reach) found.push(e);
        }
    return found;
  };
  const CELL = 32;
  // A segment is one number, `way * SEGMENT + station`: an array apiece, thousands of them for a
  // town's nine tiles, was the largest part of what this search allocated.
  const SEGMENT = 2 ** 21;
  let segments: Map<number, number[]> | undefined;
  const segmentsNear = (ax: number, az: number, bx: number, bz: number): number[] => {
    let index = segments;
    if (!index) {
      const built = new Map<number, number[]>();
      ways.forEach(({ points }, way) => {
        for (let s = 0; s + 3 < points.length; s += 2) {
          const x0 = Math.floor(Math.min(points[s] as number, points[s + 2] as number) / CELL),
            x1 = Math.floor(Math.max(points[s] as number, points[s + 2] as number) / CELL),
            z0 = Math.floor(Math.min(points[s + 1] as number, points[s + 3] as number) / CELL),
            z1 = Math.floor(Math.max(points[s + 1] as number, points[s + 3] as number) / CELL);
          for (let i = x0; i <= x1; i++)
            for (let j = z0; j <= z1; j++) {
              const key = cellKey(i, j);
              const list = built.get(key);
              if (list) list.push(way * SEGMENT + s);
              else built.set(key, [way * SEGMENT + s]);
            }
        }
      });
      segments = index = built;
    }
    const seen = new Set<number>();
    const found: number[] = [];
    for (let i = Math.floor(Math.min(ax, bx) / CELL); i <= Math.floor(Math.max(ax, bx) / CELL); i++)
      for (
        let j = Math.floor(Math.min(az, bz) / CELL);
        j <= Math.floor(Math.max(az, bz) / CELL);
        j++
      )
        for (const id of index.get(cellKey(i, j)) ?? []) {
          if (seen.has(id)) continue;
          seen.add(id);
          found.push(id);
        }
    return found;
  };
  /** The way's vertices from end `from`, in order. */
  const walk = (way: number, from: 0 | 1): [number, number][] => {
    const points = (ways[way] as TerrainTunnelWay).points;
    const list: [number, number][] = [];
    for (let i = 0; i < points.length; i += 2)
      list.push([points[i] as number, points[i + 1] as number]);
    return from === 0 ? list : list.reverse();
  };

  const seeds: TerrainTunnelPortalSeed[] = [];
  ways.forEach((tunnelWay, index) => {
    if (!isInferredTerrainTunnel(tunnelWay.feature)) return;
    for (const end of [0, 1] as const) {
      if (tunnelWay.cut[end]) continue;
      const [x, z] = endPoint({ way: index, end });
      if (near && (x < near[0] || x > near[2] || z < near[1] || z > near[3])) continue;
      const others = endsNear(x, z, JOIN).filter((e) => e.way !== index);
      if (others.some((e) => (ways[e.way] as TerrainTunnelWay).feature.tunnel)) continue;
      const open = others;
      if (open.length === 0) {
        // It may end partway along a way instead (a garage's ramp, a subway's stairs to a
        // sidewalk): on the ground there, as that way runs.
        const met = wayThrough(x, z, transportKind(tunnelWay.feature) === 'rail');
        const inward = met && followTunnel(index, end);
        if (met && inward && !inward.blind) {
          seeds.push({
            x,
            z,
            tunnel: tunnelWay.feature,
            approach: (ways[met.way] as TerrainTunnelWay).feature,
            inward: inward.points,
            length: inward.length,
            chain: Float64Array.of(x, z),
            distances: Float64Array.of(0),
            limit: 0,
            along: met.along,
          });
        }
        continue;
      }
      const inward = followTunnel(index, end);
      // No bore is built to nowhere, and no approach is dug to one: a station's entrance mapped
      // as a few meters of tunnel left a pit with nothing at the bottom of it.
      if (inward.blind) continue;
      const first = open[0] as WayEnd;
      const approach = (ways[first.way] as TerrainTunnelWay).feature;
      const seed: TerrainTunnelPortalSeed = {
        x,
        z,
        tunnel: tunnelWay.feature,
        approach,
        inward: inward.points,
        length: inward.length,
        chain: Float64Array.of(x, z),
        distances: Float64Array.of(0),
        limit: 0,
      };
      // Two ways leave the portal (a junction at its mouth), or the road goes on over a bridge:
      // it is on the ground, or above it, at the portal itself.
      if (open.length === 1 && !approach.bridge) Object.assign(seed, followApproach(first, index));
      seeds.push(seed);
    }
  });
  return seeds;

  /**
   * The way that passes within `TEE` of a point, the nearest, and which way it runs: one on the
   * ground, or with `tunnels` (not the tunnel `self`) one that is not.
   */
  function wayThrough(
    x: number,
    z: number,
    rail: boolean,
    tunnels = false,
    self = -1,
  ): { way: number; along: [number, number] } | undefined {
    let best: { way: number; along: [number, number] } | undefined;
    let nearest = TEE;
    for (const id of segmentsNear(x - TEE, z - TEE, x + TEE, z + TEE)) {
      const way = Math.floor(id / SEGMENT),
        s = id - way * SEGMENT;
      const { feature, points } = ways[way] as TerrainTunnelWay;
      if (way === self || (feature.tunnel === true) !== tunnels) continue;
      if (feature.bridge || (transportKind(feature) === 'rail') !== rail) continue;
      const ax = points[s] as number,
        az = points[s + 1] as number,
        sx = (points[s + 2] as number) - ax,
        sz = (points[s + 3] as number) - az;
      const span = Math.hypot(sx, sz);
      if (span < 1e-9) continue;
      const t = Math.max(0, Math.min(1, ((x - ax) * sx + (z - az) * sz) / (span * span)));
      const distance = Math.hypot(ax + sx * t - x, az + sz * t - z);
      if (distance >= nearest) continue;
      nearest = distance;
      best = { way, along: [sx / span, sz / span] };
    }
    return best;
  }

  /**
   * The bore from a portal inward, through the joints and tile edges of its pieces. `blind` when
   * it was followed to an end that nothing goes on from, on the ground or under it.
   */
  function followTunnel(
    way: number,
    from: 0 | 1,
  ): { points: Float64Array; length: number; blind?: boolean } {
    const out: number[] = [];
    let length = 0;
    let current = way,
      start = from;
    const visited = new Set<number>();
    for (;;) {
      visited.add(current);
      const vertices = walk(current, start);
      for (let i = 0; i < vertices.length; i++) {
        const [px, pz] = vertices[i] as [number, number];
        if (out.length) {
          const step = Math.hypot(px - (out.at(-2) as number), pz - (out.at(-1) as number));
          if (step < 1e-9) continue;
          length += step;
        }
        out.push(px, pz);
        if (length >= TERRAIN_TUNNEL_INWARD_REACH)
          return { points: Float64Array.from(out), length: Number.POSITIVE_INFINITY };
      }
      const far = (1 - start) as 0 | 1;
      const [fx, fz] = endPoint({ way: current, end: far });
      const next = endsNear(fx, fz, JOIN).filter((e) => e.way !== current);
      const tunnels = next.filter((e) => (ways[e.way] as TerrainTunnelWay).feature.tunnel);
      // The far portal (or the bore's dead end): the bore's whole length is known.
      if (tunnels.length === 0) {
        const { cut, feature } = ways[current] as TerrainTunnelWay;
        const points = Float64Array.from(out);
        if (cut[far]) return { points, length: Number.POSITIVE_INFINITY };
        const rail = transportKind(feature) === 'rail';
        const blind =
          next.length === 0 &&
          !wayThrough(fx, fz, rail) &&
          !wayThrough(fx, fz, rail, true, current);
        return { points, length, blind };
      }
      const onward = tunnels[0] as WayEnd;
      if (tunnels.length > 1 || visited.has(onward.way))
        return { points: Float64Array.from(out), length: Number.POSITIVE_INFINITY };
      current = onward.way;
      start = onward.end;
    }
  }

  /** The approach from a portal outward, to where it must be back on the ground. */
  function followApproach(
    first: WayEnd,
    tunnel: number,
  ): Pick<TerrainTunnelPortalSeed, 'chain' | 'distances' | 'limit'> {
    const chain: number[] = [];
    const distances: number[] = [];
    let distance = 0;
    let limit = Number.POSITIVE_INFINITY;
    let current = first.way,
      start = first.end;
    const visited = new Set<number>([tunnel]);
    const finish = (): Pick<TerrainTunnelPortalSeed, 'chain' | 'distances' | 'limit'> => ({
      chain: Float64Array.from(chain),
      distances: Float64Array.from(distances),
      limit,
    });
    for (;;) {
      visited.add(current);
      const vertices = walk(current, start);
      const [sx, sz] = vertices[0] as [number, number];
      const [ex, ez] = vertices.at(-1) as [number, number];
      if (!chain.length) {
        chain.push(sx, sz);
        distances.push(0);
      }
      for (let i = 1; i < vertices.length; i++) {
        const [ax, az] = vertices[i - 1] as [number, number];
        const [bx, bz] = vertices[i] as [number, number];
        const length = Math.hypot(bx - ax, bz - az);
        if (length < 1e-9) continue;
        // The first place along this stretch where the approach meets another way on the ground.
        let meet = Number.POSITIVE_INFINITY;
        // Ends that join it from the side, asked for ten meters of it at a time.
        const parts = Math.max(1, Math.ceil(length / 10));
        for (let part = 0; part < parts; part++) {
          const t0 = (part + 0.5) / parts;
          for (const e of endsNear(
            ax + (bx - ax) * t0,
            az + (bz - az) * t0,
            length / parts / 2 + TEE,
          )) {
            if (e.way === current || visited.has(e.way)) continue;
            const [px, pz] = endPoint(e);
            // This way's own ends are asked about where they are: at its far end, below.
            if (Math.hypot(px - sx, pz - sz) <= JOIN || Math.hypot(px - ex, pz - ez) <= JOIN)
              continue;
            const t = Math.max(
              0,
              Math.min(1, ((px - ax) * (bx - ax) + (pz - az) * (bz - az)) / (length * length)),
            );
            if (Math.hypot(ax + (bx - ax) * t - px, az + (bz - az) * t - pz) <= TEE)
              meet = Math.min(meet, t * length);
          }
        }
        for (const id of segmentsNear(ax, az, bx, bz)) {
          const w = Math.floor(id / SEGMENT),
            s = id - w * SEGMENT;
          if (w === current) continue;
          const other = ways[w] as TerrainTunnelWay;
          if (other.feature.tunnel || other.feature.bridge) continue;
          const cx = other.points[s] as number,
            cz = other.points[s + 1] as number,
            dx = other.points[s + 2] as number,
            dz = other.points[s + 3] as number;
          const rx = bx - ax,
            rz = bz - az,
            qx = dx - cx,
            qz = dz - cz;
          const denominator = rx * qz - rz * qx;
          if (Math.abs(denominator) < 1e-12) continue;
          const t = ((cx - ax) * qz - (cz - az) * qx) / denominator,
            u = ((cx - ax) * rz - (cz - az) * rx) / denominator;
          if (t <= 1e-9 || t >= 1 - 1e-9 || u <= 1e-9 || u >= 1 - 1e-9) continue;
          meet = Math.min(meet, t * length);
        }
        if (meet < Number.POSITIVE_INFINITY) {
          chain.push(ax + ((bx - ax) * meet) / length, az + ((bz - az) * meet) / length);
          distances.push(distance + meet);
          limit = distance + meet;
          return finish();
        }
        chain.push(bx, bz);
        distance += length;
        distances.push(distance);
        if (distance >= TERRAIN_TUNNEL_CUTTING_REACH) return finish();
      }
      const next = endsNear(ex, ez, JOIN).filter((e) => e.way !== current);
      if (next.length === 0) {
        // Where a way stops, it is on the ground: a map's dead end is most often a way that
        // goes on without a shared node (a footway beside a road, a sidewalk to a crossing),
        // and a tile's edge with nothing past it is not known. A cutting to it was a pit.
        limit = distance;
        return finish();
      }
      const onward = next[0] as WayEnd;
      const feature = (ways[onward.way] as TerrainTunnelWay).feature;
      // Into another tunnel: the stretch between two bores stays down in its cutting.
      if (next.length === 1 && feature.tunnel) return finish();
      if (next.length > 1 || feature.bridge || visited.has(onward.way)) {
        limit = distance;
        return finish();
      }
      current = onward.way;
      start = onward.end;
    }
  }
}

/** A portal's cutting: how far its approach goes down, and to what. */
export interface TerrainTunnelCutting {
  /** World X/Z of the portal. */
  x: number;
  z: number;
  /**
   * Height of the approach's graded ground at the portal once it is cut, world Y: where the
   * bore's road begins, a pavement's lift below its floor.
   */
  ground: number;
  /** Meters the approach is cut below its ordinary profile at the portal (0: not at all). */
  depth: number;
  /** Rise over run of the cutting, climbing away from the portal. */
  grade: number;
  /** The approach from the portal outward: world X/Z pairs, and the distance from the portal at each. */
  chain: Float64Array;
  distances: Float64Array;
  /**
   * The approach itself, for an approach the ground is not graded for of its own (a path):
   * without its lines (empty), as the tunnel is. A map joins every street of a kind in a tile
   * into one feature, and a cutting is kept long after the tiles it was found in.
   */
  approach: TerrainTransportationFeature;
  /** The tunnel that opens at the portal, without its lines. */
  tunnel: TerrainTransportationFeature;
  /**
   * The approach's own profile `along` meters out from the portal, as the earthworks read it
   * there (`roadProfileHeight`): the ground it is graded to before its cutting takes it down.
   */
  profileAt(along: number): number;
}

/** What a way is, without where it runs. */
function withoutLines(feature: TerrainTransportationFeature): TerrainTransportationFeature {
  const { bridgeApproachProfile: _profile, ...rest } = feature;
  return { ...rest, lines: [] };
}

/**
 * How deep a portal's approach is cut, reading `reference`: the natural ground as a function of
 * world position alone (the one road grading reads). Deep enough for the bore's clear height,
 * pavement and cover under the ground over its first stretch, as far down as the approach can
 * reach at its grade before the place it must stay on the ground, and never more.
 */
export function terrainTunnelCutting(
  seed: TerrainTunnelPortalSeed,
  reference: (x: number, z: number) => number,
  /**
   * The approach's graded profile at a point of it, along a unit direction out from the portal,
   * `behind` meters out: `roadProfileHeight` of `reference` unless the earthworks read it
   * otherwise (`RoadProfiles.at`: the approach stops at its portal, or is part of a divided road).
   */
  profileOf: (x: number, z: number, dx: number, dz: number, behind: number) => number = (
    x,
    z,
    dx,
    dz,
  ) => roadProfileHeight(reference, x, z, dx, dz),
): TerrainTunnelCutting {
  const kind = transportKind(seed.tunnel);
  const grade = TERRAIN_TUNNEL_GRADE[terrainTunnelFamily(kind)];
  const full =
    terrainTunnelClearance(seed.tunnel, kind) + TERRAIN_TUNNEL_COVER + transportSurfaceLift(kind);
  // Along the approach, as the earthworks read its profile there; along the bore without one.
  let dx: number, dz: number;
  if (seed.along) [dx, dz] = seed.along;
  else if (seed.chain.length >= 4) {
    dx = (seed.chain[2] as number) - seed.x;
    dz = (seed.chain[3] as number) - seed.z;
  } else if (seed.inward.length >= 4) {
    dx = seed.x - (seed.inward[2] as number);
    dz = seed.z - (seed.inward[3] as number);
  } else {
    dx = 1;
    dz = 0;
  }
  const norm = Math.hypot(dx, dz) || 1;
  const profile = profileOf(seed.x, seed.z, dx / norm, dz / norm, 0);
  // Where the ground over the bore is read: past the portal's own structure, or the middle of a
  // bore too short to have one.
  const known = Math.min(seed.length, lineLength(seed.inward));
  const samples: number[] = [];
  if (seed.length < 2 * TERRAIN_TUNNEL_PORTAL_ZONE) samples.push(seed.length / 2);
  else
    for (
      let s = TERRAIN_TUNNEL_PORTAL_ZONE;
      s <= Math.min(60, seed.length - TERRAIN_TUNNEL_PORTAL_ZONE);
      s += 15
    )
      samples.push(s);
  let need = Number.NEGATIVE_INFINITY;
  for (const s of samples) {
    if (s > known + 1e-6) continue;
    const [px, pz] = pointAlong(seed.inward, s);
    // The bore runs level through the portal zone, then may fall at its grade.
    const fall = grade * Math.max(0, s - TERRAIN_TUNNEL_PORTAL_ZONE);
    need = Math.max(need, profile - reference(px, pz) + full - fall);
  }
  if (need === Number.NEGATIVE_INFINITY) need = full;
  const depth = Math.min(Math.max(0, Math.min(full, need)), grade * seed.limit);
  const { chain, distances } = seed;
  let lastReach = Number.NaN,
    lastProfile = profile;
  return {
    x: seed.x,
    z: seed.z,
    ground: profile - depth,
    depth,
    grade,
    chain,
    distances,
    approach: withoutLines(seed.approach),
    tunnel: withoutLines(seed.tunnel),
    profileAt(along) {
      if (distances.length < 2) return profile;
      const reach = Math.max(0, Math.min(distances.at(-1) as number, along));
      // Asked again and again for where its trough ends, once for every portal near it.
      if (reach === lastReach) return lastProfile;
      let k = 1;
      while (k + 1 < distances.length && (distances[k] as number) < reach) k++;
      const ax = chain[k * 2 - 2] as number,
        az = chain[k * 2 - 1] as number,
        sx = (chain[k * 2] as number) - ax,
        sz = (chain[k * 2 + 1] as number) - az;
      const span = Math.hypot(sx, sz) || 1;
      const t = (reach - (distances[k - 1] as number)) / span;
      lastProfile = profileOf(ax + sx * t, az + sz * t, sx / span, sz / span, reach);
      lastReach = reach;
      return lastProfile;
    },
  };
}

/**
 * `cuttings` (one for each of `seeds`, in order) with each cut no deeper than what it leads to
 * can be reached from. A portal is cut by what its own approach allows, but two portals can lie a
 * few meters apart, at either end of a short bore or of an open stretch between two bores: where
 * a junction held one on the ground and nothing held the other, a bore three meters long fell
 * seven. So a portal's floor lies no more than the grade between them below any portal it leads
 * to, and through it below the next; never above the ground, whatever that leaves.
 *
 * What a portal gives up falls off with the distance at the grade the cutting itself does, so
 * tiles that see a portal see every other that can matter to the ground it cuts there.
 */
export function linkTerrainTunnelCuttings(
  seeds: readonly TerrainTunnelPortalSeed[],
  cuttings: readonly TerrainTunnelCutting[],
): TerrainTunnelCutting[] {
  const cells = new Map<number, number[]>();
  cuttings.forEach(({ x, z }, i) => {
    const key = cellKey(Math.floor(x), Math.floor(z));
    const list = cells.get(key);
    if (list) list.push(i);
    else cells.set(key, [i]);
  });
  /** The portal at the last point of a line of X/Z pairs, other than `self`. */
  const portalAt = (points: Float64Array, self: number): number | undefined => {
    const x = points[points.length - 2] as number,
      z = points[points.length - 1] as number;
    for (let i = Math.floor(x) - 1; i <= Math.floor(x) + 1; i++)
      for (let j = Math.floor(z) - 1; j <= Math.floor(z) + 1; j++)
        for (const other of cells.get(cellKey(i, j)) ?? []) {
          const portal = cuttings[other] as TerrainTunnelCutting;
          if (other !== self && Math.hypot(portal.x - x, portal.z - z) <= JOIN) return other;
        }
    return undefined;
  };
  const links: { a: number; b: number; fall: number }[] = [];
  seeds.forEach((seed, a) => {
    const { grade } = cuttings[a] as TerrainTunnelCutting;
    const link = (
      points: Float64Array,
      length: number,
      way: TerrainTransportationFeature,
    ): void => {
      const b = portalAt(points, a);
      if (b === undefined) return;
      const steps = (way.subclass ?? way.class) === 'steps';
      links.push({
        a,
        b,
        fall: (steps ? Math.max(grade, TERRAIN_TUNNEL_STAIR_GRADE) : grade) * length,
      });
    };
    if (Number.isFinite(seed.length)) link(seed.inward, seed.length, seed.tunnel);
    if (seed.limit === Number.POSITIVE_INFINITY && seed.distances.length > 1)
      link(seed.chain, seed.distances.at(-1) as number, seed.approach);
  });
  if (links.length === 0) return [...cuttings];
  const floors = Float64Array.from(cuttings, (cutting) => cutting.ground);
  const raise = (i: number, least: number): boolean => {
    const { ground, depth } = cuttings[i] as TerrainTunnelCutting;
    const floor = Math.min(ground + depth, least);
    if (floor <= (floors[i] as number) + 1e-6) return false;
    floors[i] = floor;
    return true;
  };
  // Each pass carries a held portal's floor one link on: as many as there are portals, at most.
  for (let pass = 0, moved = true; moved && pass < cuttings.length; pass++) {
    moved = false;
    for (const { a, b, fall } of links) {
      if (raise(a, (floors[b] as number) - fall)) moved = true;
      if (raise(b, (floors[a] as number) - fall)) moved = true;
    }
  }
  return cuttings.map((cutting, i) => {
    const ground = floors[i] as number;
    return ground === cutting.ground
      ? cutting
      : { ...cutting, ground, depth: Math.max(0, cutting.depth - (ground - cutting.ground)) };
  });
}

/** Cells of ground a trough and its cutting share, where the ground comes down to the floor. */
const TROUGH_OVERLAP = 1.5;

/**
 * Meters short of its portal a cutting stops in ground drawn `spacing` meters between vertices,
 * for an approach `halfWidth` meters either side of its centerline (ignoring how long the cutting
 * is: see `terrainTunnelCutStart`). The earthworks hold down every vertex within the cutting's
 * footprint (and at least three quarters of a cell) of a stretch they sink, the last stretch
 * reaching the station after the last sunk one (stations stand 5 m apart); and a vertex moves
 * the ground a cell every way round it. So the last sunk station lies farther from the portal
 * than all of that and a cell's diagonal, and no ground past the portal moves.
 */
function cutReach(spacing: number, halfWidth: number): number {
  const holds = Math.max(halfWidth + 2, spacing * 0.75);
  return EARTHWORK_STATION + holds + spacing * Math.SQRT2 + 1;
}

/** The longest trough at any portal, meters: past that the grid is seen from too far to tell. */
export const TERRAIN_TUNNEL_TROUGH_MAX = 96;

/**
 * Meters of trough at a portal in ground drawn `spacing` meters between vertices, for an approach
 * `halfWidth` meters either side of its centerline, where the cutting is long enough to need it
 * all: as far as the cutting stops short of the portal (`terrainTunnelCutStart`), and a cell and
 * a half more, over which the ground comes down to the cutting's floor. Never more than
 * {@link TERRAIN_TUNNEL_TROUGH_MAX}.
 */
export function terrainTunnelTroughLength(spacing: number, halfWidth = 0): number {
  return Math.min(
    TERRAIN_TUNNEL_TROUGH_MAX,
    Math.max(10, cutReach(spacing, halfWidth) + TROUGH_OVERLAP * spacing),
  );
}

/**
 * Meters of a cutting's approach, from its portal outward, that are its bore's trough in ground
 * drawn `spacing` meters between vertices: 0 for a portal that needs no cutting (the hill is over
 * it at once), and the whole cutting where it is shorter than a trough.
 */
export function terrainTunnelTrough(cutting: TerrainTunnelCutting, spacing: number): number {
  if (!(cutting.depth > 0.05) || !(spacing > 0) || cutting.distances.length < 2) return 0;
  return Math.min(
    cutting.distances.at(-1) as number,
    cutting.depth / cutting.grade,
    terrainTunnelTroughLength(spacing, transportWidth(cutting.approach) / 2),
  );
}

/**
 * Meters out from its portal at which a cutting begins to dig in ground drawn `spacing` meters
 * between vertices: a cell and a half inside the trough, so that by the trough's outer end the
 * ground has come down to the cutting's floor. 0 for a portal with no cutting.
 */
export function terrainTunnelCutStart(cutting: TerrainTunnelCutting, spacing: number): number {
  const trough = terrainTunnelTrough(cutting, spacing);
  return trough > 0 ? Math.max(0, trough - TROUGH_OVERLAP * spacing) : 0;
}

/** The cut ground at the outer end of a cutting's trough: where the bore that includes it begins. */
export function terrainTunnelTroughEnd(
  cutting: TerrainTunnelCutting,
  spacing: number,
): { x: number; z: number; ground: number } | undefined {
  const trough = terrainTunnelTrough(cutting, spacing);
  if (trough <= 0) return undefined;
  const [x, z] = pointAlong(cutting.chain, trough);
  return {
    x,
    z,
    ground: cutting.profileAt(trough) - Math.max(0, cutting.depth - cutting.grade * trough),
  };
}

/** Length of a polyline of X/Z pairs. */
function lineLength(points: Float64Array): number {
  let length = 0;
  for (let i = 2; i + 1 < points.length; i += 2)
    length += Math.hypot(
      (points[i] as number) - (points[i - 2] as number),
      (points[i + 1] as number) - (points[i - 1] as number),
    );
  return length;
}

/** The point `distance` along a polyline of X/Z pairs (its last point past its end). */
function pointAlong(points: Float64Array, distance: number): [number, number] {
  let walked = 0;
  for (let i = 2; i + 1 < points.length; i += 2) {
    const ax = points[i - 2] as number,
      az = points[i - 1] as number,
      bx = points[i] as number,
      bz = points[i + 1] as number;
    const step = Math.hypot(bx - ax, bz - az);
    if (walked + step >= distance && step > 0) {
      const t = (distance - walked) / step;
      return [ax + (bx - ax) * t, az + (bz - az) * t];
    }
    walked += step;
  }
  return [points[points.length - 2] as number, points[points.length - 1] as number];
}

/**
 * How far out from `cutting`'s portal the point `x`, `z` lies along its approach, when it lies on
 * the approach's centerline within `reach` meters of the portal; undefined otherwise. With `lx`,
 * `lz` (the direction of the line the point is on), only when that line runs along the approach.
 */
function alongApproach(
  cutting: TerrainTunnelCutting,
  x: number,
  z: number,
  reach: number,
  lx = 0,
  lz = 0,
): number | undefined {
  const { chain, distances } = cutting;
  const lineLength = Math.hypot(lx, lz);
  for (let k = 1; k < distances.length; k++) {
    if ((distances[k - 1] as number) > reach + 1e-6) break;
    const ax = chain[k * 2 - 2] as number,
      az = chain[k * 2 - 1] as number,
      sx = (chain[k * 2] as number) - ax,
      sz = (chain[k * 2 + 1] as number) - az;
    const span = Math.hypot(sx, sz);
    if (span < 1e-9) continue;
    const t = ((x - ax) * sx + (z - az) * sz) / (span * span);
    if (t < -1e-6 || t > 1 + 1e-6) continue;
    if (Math.hypot(ax + sx * t - x, az + sz * t - z) > ON_LINE) continue;
    if (lineLength > 0 && Math.abs(lx * sx + lz * sz) / (lineLength * span) < ALONG) continue;
    const along = (distances[k - 1] as number) + Math.max(0, Math.min(1, t)) * span;
    return along <= reach + 1e-6 ? along : undefined;
  }
  return undefined;
}

/**
 * The part of the segment from `a` to `b` (world X/Z) that lies along the first `reach` meters of
 * `cutting`'s approach, as fractions of it; undefined where none does. The two are compared as
 * lines, never vertex by vertex: the approach is known by the pieces its tiles' own squares cut
 * it to, and only as far as the first way that joins it, while a tile's line runs on past both.
 * Asked for the line's next vertex instead, an approach whose trough ended short of a tile's edge
 * or a side street with that vertex beyond it was never handed over: its road ran on over the
 * ground to the portal, meters above the bore that opened there.
 */
function approachSpan(
  cutting: TerrainTunnelCutting,
  reach: number,
  ax: number,
  az: number,
  bx: number,
  bz: number,
): [from: number, to: number] | undefined {
  const { chain, distances } = cutting;
  const dx = bx - ax,
    dz = bz - az;
  const length = Math.hypot(dx, dz);
  if (length < 1e-9) return undefined;
  let from = Number.POSITIVE_INFINITY,
    to = Number.NEGATIVE_INFINITY;
  for (let k = 1; k < distances.length; k++) {
    const start = distances[k - 1] as number;
    if (start >= reach - 1e-6) break;
    const px = chain[k * 2 - 2] as number,
      pz = chain[k * 2 - 1] as number,
      sx = (chain[k * 2] as number) - px,
      sz = (chain[k * 2 + 1] as number) - pz;
    const span = Math.hypot(sx, sz);
    if (span < 1e-9) continue;
    if (Math.abs(sx * dx + sz * dz) / (span * length) < ALONG) continue;
    // The stretch's ends (its far one where the trough ends) on the segment, as fractions of it.
    const part = Math.min(1, (reach - start) / span);
    const t0 = ((px - ax) * dx + (pz - az) * dz) / (length * length),
      t1 = ((px + sx * part - ax) * dx + (pz + sz * part - az) * dz) / (length * length);
    const low = Math.max(0, Math.min(t0, t1)),
      high = Math.min(1, Math.max(t0, t1));
    if ((high - low) * length < 1e-4) continue;
    // Along it, not beside it, at both ends of what they share.
    const beside = (t: number): number =>
      Math.abs((ax + dx * t - px) * sz - (az + dz * t - pz) * sx) / span;
    if (beside(low) > ON_LINE || beside(high) > ON_LINE) continue;
    from = Math.min(from, low);
    to = Math.max(to, high);
  }
  return to > from ? [from, to] : undefined;
}

/** A cutting as `terrainTunnelCuttingDepths` reads it for every line of a tile, worked out once. */
interface PreparedCutting {
  cutting: TerrainTunnelCutting;
  /** Meters out from the portal at which it starts to dig (0 without a spacing). */
  start: number;
  /** Whether it has a trough at this spacing, whose stations no cutting digs. */
  troughed: boolean;
  /** The stretch of its chain that digs (to its segment `last`), or 0 when it digs nothing. */
  last: number;
  minX: number;
  minZ: number;
  maxX: number;
  maxZ: number;
}

function prepareCuttings(
  cuttings: readonly TerrainTunnelCutting[],
  spacing: number | undefined,
): PreparedCutting[] {
  return cuttings.map((cutting) => {
    const start = spacing === undefined ? 0 : terrainTunnelCutStart(cutting, spacing);
    const prepared: PreparedCutting = {
      cutting,
      start,
      troughed: spacing !== undefined && start > 0,
      last: 0,
      minX: Number.POSITIVE_INFINITY,
      minZ: Number.POSITIVE_INFINITY,
      maxX: Number.NEGATIVE_INFINITY,
      maxZ: Number.NEGATIVE_INFINITY,
    };
    if (cutting.depth <= 0) return prepared;
    const reach = cutting.depth / cutting.grade;
    if (start >= reach - 1e-6) return prepared;
    const { chain, distances } = cutting;
    for (let k = 0; k < distances.length; k++) {
      prepared.minX = Math.min(prepared.minX, chain[k * 2] as number);
      prepared.maxX = Math.max(prepared.maxX, chain[k * 2] as number);
      prepared.minZ = Math.min(prepared.minZ, chain[k * 2 + 1] as number);
      prepared.maxZ = Math.max(prepared.maxZ, chain[k * 2 + 1] as number);
      prepared.last = k;
      if ((distances[k] as number) >= reach) break;
    }
    return prepared;
  });
}

/**
 * Which stations of a graded line lie short of where a cutting begins to dig
 * (`terrainTunnelCutStart`): no cutting digs there.
 */
function troughStations(
  points: Float64Array,
  bounds: readonly [number, number, number, number],
  prepared: readonly PreparedCutting[],
): Uint8Array | undefined {
  let found: Uint8Array | undefined;
  const stations = points.length >> 1;
  for (const { cutting, start: trough, troughed } of prepared) {
    if (!troughed) continue;
    const reach = trough + 1;
    if (
      bounds[0] > cutting.x + reach ||
      bounds[2] < cutting.x - reach ||
      bounds[1] > cutting.z + reach ||
      bounds[3] < cutting.z - reach
    )
      continue;
    for (let i = 0; i < stations; i++) {
      const x = points[i * 2] as number,
        z = points[i * 2 + 1] as number;
      if (Math.abs(x - cutting.x) > reach || Math.abs(z - cutting.z) > reach) continue;
      const before = Math.max(0, i - 1),
        after = Math.min(stations - 1, i + 1);
      const along = alongApproach(
        cutting,
        x,
        z,
        trough,
        (points[after * 2] as number) - (points[before * 2] as number),
        (points[after * 2 + 1] as number) - (points[before * 2 + 1] as number),
      );
      if (along === undefined || along > trough - 1e-6) continue;
      found ??= new Uint8Array(stations);
      found[i] = 1;
    }
  }
  return found;
}

/**
 * `terrainTunnelCuttingDepths` for many lines against the same cuttings: each cutting's trough
 * and the bounds of the stretch it digs are worked out once, not once a line. A tile of central
 * Seattle has thousands of ways and hundreds of portals around it; asked a line at a time, the
 * page's thread spent an arrival's largest share of its grading there.
 */
export function terrainTunnelCuttingDepthsFor(
  cuttings: readonly TerrainTunnelCutting[],
  spacing?: number,
): (
  points: Float64Array,
  bounds: readonly [number, number, number, number],
) => Float32Array | undefined {
  const prepared = prepareCuttings(cuttings, spacing);
  const anyTrough = prepared.some((entry) => entry.troughed);
  const digging = prepared.filter((entry) => entry.last > 0);
  return (points, bounds) => {
    if (digging.length === 0) return undefined;
    let depths: Float32Array | undefined;
    const stations = points.length >> 1;
    // Stations short of where any cutting digs: between two tunnels, the far portal's cutting
    // reached this one's trough and took its ground down again. Found when a cutting first
    // reaches this line: most lines meet none.
    let troughed: Uint8Array | undefined;
    let troughsKnown = !anyTrough;
    for (const { cutting, start: trough, last, minX, minZ, maxX, maxZ } of digging) {
      if (
        bounds[0] > maxX + 1 ||
        bounds[2] < minX - 1 ||
        bounds[1] > maxZ + 1 ||
        bounds[3] < minZ - 1
      )
        continue;
      if (!troughsKnown) {
        troughed = troughStations(points, bounds, prepared);
        troughsKnown = true;
      }
      const { chain, distances } = cutting;
      for (let i = 0; i < stations; i++) {
        if (troughed?.[i]) continue;
        const x = points[i * 2] as number,
          z = points[i * 2 + 1] as number;
        if (x < minX - 1 || x > maxX + 1 || z < minZ - 1 || z > maxZ + 1) continue;
        // The line's direction here, as the earthworks read its profile.
        const before = Math.max(0, i - 1),
          after = Math.min(stations - 1, i + 1);
        const lx = (points[after * 2] as number) - (points[before * 2] as number),
          lz = (points[after * 2 + 1] as number) - (points[before * 2 + 1] as number);
        const lineLength = Math.hypot(lx, lz);
        for (let k = 1; k <= last; k++) {
          const ax = chain[k * 2 - 2] as number,
            az = chain[k * 2 - 1] as number,
            bx = chain[k * 2] as number,
            bz = chain[k * 2 + 1] as number;
          const sx = bx - ax,
            sz = bz - az;
          const span = Math.hypot(sx, sz);
          if (span < 1e-9) continue;
          const t = ((x - ax) * sx + (z - az) * sz) / (span * span);
          if (t < -1e-6 || t > 1 + 1e-6) continue;
          if (Math.hypot(ax + sx * t - x, az + sz * t - z) > ON_LINE) continue;
          if (lineLength > 0 && Math.abs(lx * sx + lz * sz) / (lineLength * span) < ALONG) continue;
          const along = (distances[k - 1] as number) + Math.max(0, Math.min(1, t)) * span;
          if (along < trough - 1e-6) continue;
          const depth = cutting.depth - cutting.grade * along;
          if (depth <= 0) continue;
          depths ??= new Float32Array(stations);
          depths[i] = Math.max(depths[i] as number, depth);
        }
      }
    }
    return depths;
  };
}

/**
 * How far below its profile each station of a graded line (`points`, world X/Z pairs) is cut,
 * where it is the approach to one of `cuttings`; undefined when none of it is. A station belongs
 * to an approach when it lies on the approach's centerline, running along it. With `spacing`
 * (meters between vertices of the ground being graded), nothing is cut short of where a cutting
 * begins to dig (`terrainTunnelCutStart`): the ground nearer the portal is its bore's trough.
 */
export function terrainTunnelCuttingDepths(
  points: Float64Array,
  bounds: readonly [number, number, number, number],
  cuttings: readonly TerrainTunnelCutting[],
  spacing?: number,
): Float32Array | undefined {
  return terrainTunnelCuttingDepthsFor(cuttings, spacing)(points, bounds);
}

/**
 * Graded lines for the cuttings whose approach the ground is not otherwise graded for (a path,
 * which takes the ground as it finds it): the stretch from the portal (or, with `spacing`, from
 * the outer end of the cutting's trough) to where the cutting meets the ground, cut by its depth
 * there.
 */
export function terrainTunnelCuttingLines(
  cuttings: readonly TerrainTunnelCutting[],
  spacing?: number,
): RoadEarthworkLine[] {
  const lines: RoadEarthworkLine[] = [];
  // Where each cutting begins to dig, once: asked for every station against every other cutting,
  // it was most of this (17 of 21 ms each second of a flight over Amsterdam's tunnels).
  const starts =
    spacing === undefined ? [] : cuttings.map((cutting) => terrainTunnelCutStart(cutting, spacing));
  for (const cutting of cuttings) {
    if (cutting.depth <= 0 || isRoadEarthworkGraded(cutting.approach)) continue;
    const reach = cutting.depth / cutting.grade;
    const trough = spacing === undefined ? 0 : terrainTunnelCutStart(cutting, spacing);
    const { chain, distances } = cutting;
    const stations: number[] = [];
    const along: number[] = [];
    for (let k = 1; k < distances.length; k++) {
      const start = distances[k - 1] as number;
      if (start >= reach) break;
      const span = (distances[k] as number) - start;
      if (span < 1e-9) continue;
      const from = Math.max(start, trough),
        to = Math.min(reach, distances[k] as number);
      if (to - from < 1e-6) continue;
      const ax = chain[k * 2 - 2] as number,
        az = chain[k * 2 - 1] as number,
        bx = chain[k * 2] as number,
        bz = chain[k * 2 + 1] as number;
      const steps = Math.max(1, Math.ceil((to - from) / 5));
      for (let j = stations.length ? 1 : 0; j <= steps; j++) {
        const d = from + ((to - from) * j) / steps;
        const t = (d - start) / span;
        stations.push(ax + (bx - ax) * t, az + (bz - az) * t);
        along.push(d);
      }
    }
    // A path between two tunnels: no further than the other portal's trough.
    if (spacing !== undefined)
      for (let i = 2; i < stations.length; i += 2) {
        const x = stations[i] as number,
          z = stations[i + 1] as number;
        if (
          cuttings.some(
            (other, k) =>
              other !== cutting &&
              (alongApproach(other, x, z, starts[k] as number) ?? Infinity) <
                (starts[k] as number) - 1e-6,
          )
        ) {
          stations.length = i;
          along.length = i / 2;
          break;
        }
      }
    if (stations.length < 4) continue;
    let minX = Number.POSITIVE_INFINITY,
      minZ = Number.POSITIVE_INFINITY,
      maxX = Number.NEGATIVE_INFINITY,
      maxZ = Number.NEGATIVE_INFINITY;
    for (let i = 0; i < stations.length; i += 2) {
      minX = Math.min(minX, stations[i] as number);
      maxX = Math.max(maxX, stations[i] as number);
      minZ = Math.min(minZ, stations[i + 1] as number);
      maxZ = Math.max(maxZ, stations[i + 1] as number);
    }
    lines.push({
      points: Float64Array.from(stations),
      halfWidth: transportWidth(cutting.approach) / 2 + 0.6,
      bounds: [minX, minZ, maxX, maxZ],
      heights: new Float32Array(along.length).fill(Number.NaN),
      depths: Float32Array.from(along, (d) => Math.max(0, cutting.depth - cutting.grade * d)),
    });
  }
  return lines;
}

/**
 * `tile` with the troughs of `cuttings` handed to their tunnels, for ground drawn `spacing` meters
 * between vertices: each way that runs along a cutting's approach is cut where the trough ends,
 * and the part within it becomes a piece of the tunnel that opens there, marked `tunnelOpen`.
 * Everything that reads the tile then treats that stretch as the bore's: the painter leaves it,
 * the bore is built out along it, and traffic runs on the bore's floor. `origin` is the tile's
 * corner in the world and `tileSize` its side. The tile itself when none of its ways is in a
 * trough; given the result again, the same result (a piece that is already a tunnel is left).
 */
export function withTerrainTunnelApproaches(
  tile: TerrainSemanticTile,
  origin: readonly [number, number],
  tileSize: number,
  cuttings: readonly TerrainTunnelCutting[],
  spacing: number,
): TerrainSemanticTile {
  const troughs = cuttings.flatMap((cutting) => {
    const length = terrainTunnelTrough(cutting, spacing);
    return length > 0
      ? [{ cutting, length, rail: transportKind(cutting.approach) === 'rail' }]
      : [];
  });
  if (troughs.length === 0) return tile;
  type Trough = (typeof troughs)[number];
  type Point = TerrainSemanticPoint;
  let changed = false;
  const transportation: TerrainTransportationFeature[] = [];
  for (const feature of tile.transportation) {
    if (
      feature.tunnel ||
      feature.bridge ||
      isAeroway(feature) ||
      feature.class === 'ferry' ||
      feature.subclass === 'ferry'
    ) {
      transportation.push(feature);
      continue;
    }
    const rail = transportKind(feature) === 'rail';
    const kept: TerrainSemanticLine[] = [];
    const handed = new Map<Trough, TerrainSemanticLine[]>();
    // An approach may go on as a road of another kind (a service road off a street) within its
    // trough: what runs along it is the approach, but a track is never a road's.
    const own = troughs.filter((trough) => trough.rail === rail);
    let cut = false;
    for (const line of feature.lines) {
      // Runs of the line that are in one trough, and runs that are not, sharing their ends.
      let run: Point[] = [line[0] as Point];
      let owner: Trough | undefined;
      const close = (): void => {
        if (run.length < 2) return;
        if (owner === undefined) kept.push(run);
        else {
          const list = handed.get(owner);
          if (list) list.push(run);
          else handed.set(owner, [run]);
          cut = true;
        }
      };
      const step = (to: Point, next: Trough | undefined): void => {
        if (next !== owner) {
          if (run.length > 1) {
            close();
            run = [run.at(-1) as Point];
          }
          owner = next;
        }
        run.push(to);
      };
      for (let i = 1; i < line.length; i++) {
        const a = line[i - 1] as Point,
          b = line[i] as Point;
        const ax = origin[0] + a[0] * tileSize,
          az = origin[1] + a[1] * tileSize,
          bx = origin[0] + b[0] * tileSize,
          bz = origin[1] + b[1] * tileSize;
        const spans: { trough: Trough; from: number; to: number }[] = [];
        for (const trough of own) {
          const { x, z } = trough.cutting;
          // No nearer the portal than the trough is long: not in it.
          const reach = trough.length + 1;
          if (
            Math.max(ax, bx) < x - reach ||
            Math.min(ax, bx) > x + reach ||
            Math.max(az, bz) < z - reach ||
            Math.min(az, bz) > z + reach
          )
            continue;
          const span = approachSpan(trough.cutting, trough.length, ax, az, bx, bz);
          if (span) spans.push({ trough, from: span[0], to: span[1] });
        }
        if (spans.length === 0) {
          step(b, undefined);
          continue;
        }
        // Cut wherever a trough begins or ends along it, ends within a millimeter being one.
        // Between two tunnels the troughs from either end can overlap: the stretch they share
        // stays with the one it was in, so it is cut only where one of them ends.
        const least = 1e-3 / Math.max(1e-3, Math.hypot(bx - ax, bz - az));
        const at = [0];
        for (const t of spans.flatMap((span) => [span.from, span.to]).sort((p, q) => p - q))
          if (t > (at.at(-1) as number) + least && t < 1 - least) at.push(t);
        at.push(1);
        for (let k = 1; k < at.length; k++) {
          const middle = ((at[k - 1] as number) + (at[k] as number)) / 2;
          const over = spans.filter((span) => span.from < middle && span.to > middle);
          const next = (over.find((span) => span.trough === owner) ?? over[0])?.trough;
          const t = at[k] as number;
          step(t === 1 ? b : [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], next);
        }
      }
      close();
    }
    if (!cut) {
      transportation.push(feature);
      continue;
    }
    changed = true;
    if (kept.length) transportation.push({ ...feature, lines: kept });
    for (const [trough, lines] of handed) {
      // A piece of the tunnel, so the two join into one bore; no identity of its own (a model
      // that supplies a tunnel's walls by its map ID does not supply its trough).
      const {
        id: _id,
        lines: _lines,
        tunnelFloorElevation: _floor,
        bridgeApproachProfile: _profile,
        bridgeConnections: _connections,
        ...tunnel
      } = trough.cutting.tunnel;
      transportation.push({ ...tunnel, tunnel: true, tunnelOpen: true, lines });
    }
  }
  if (!changed) return tile;
  const approached: TerrainSemanticTile = { ...tile, transportation };
  deriveTerrainSemanticTilePacket(tile, approached);
  return approached;
}

/** A bore's floor along it, and the ground over it as the floor was fitted to. */
export interface TerrainTunnelBoreProfile {
  /** Height of the bore's pavement `distance` meters from its first portal. */
  floorAt(distance: number): number;
  /** Height of the ground over the bore there; NaN where it is not known. */
  groundAt(distance: number): number;
}

/** Meters between the stations a bore's profile is fitted at. */
const BORE_STATION = 6;

/**
 * The floor of a bore `length` meters long from `startFloor` to `endFloor` (pavement heights at
 * its portals). Past each portal's zone it keeps its clear height and the cover under the ground
 * (`ground`, read at a distance along it; undefined where unknown), climbing and falling no more
 * steeply than `grade` allows (or than the portals' own difference asks). Where the ground is
 * high over it, as in a hill, it runs straight between its portals as it always did; a bore under
 * level ground goes down at its grade and back up.
 */
export function terrainTunnelBoreProfile(
  length: number,
  ground: (distance: number) => number | undefined,
  startFloor: number,
  endFloor: number,
  options: { grade: number; clearance: number; cover?: number; zone?: number },
): TerrainTunnelBoreProfile {
  const cover = options.cover ?? TERRAIN_TUNNEL_COVER;
  const n = Math.max(1, Math.ceil(length / BORE_STATION));
  const step = length / n;
  const zone = Math.max(
    0,
    Math.min(options.zone ?? TERRAIN_TUNNEL_PORTAL_ZONE, length / 2 - BORE_STATION),
  );
  const grade =
    length > 0 ? Math.max(options.grade, Math.abs(endFloor - startFloor) / length) : options.grade;
  const grounds = new Float64Array(n + 1);
  const floors = new Float64Array(n + 1);
  const envelope = new Float64Array(n + 1);
  for (let k = 0; k <= n; k++) {
    const s = k * step;
    const g = ground(s);
    grounds[k] = g === undefined || !Number.isFinite(g) ? Number.NaN : g;
    envelope[k] =
      s >= zone - 1e-9 && s <= length - zone + 1e-9 && !Number.isNaN(grounds[k] as number)
        ? (grounds[k] as number) - options.clearance - cover
        : Number.POSITIVE_INFINITY;
  }
  // As low as the cover needs anywhere, but never falling faster than the grade toward it.
  for (let k = 1; k <= n; k++)
    envelope[k] = Math.min(envelope[k] as number, (envelope[k - 1] as number) + grade * step);
  for (let k = n - 1; k >= 0; k--)
    envelope[k] = Math.min(envelope[k] as number, (envelope[k + 1] as number) + grade * step);
  for (let k = 0; k <= n; k++) {
    const s = k * step;
    const straight = length > 0 ? startFloor + ((endFloor - startFloor) * s) / length : startFloor;
    const lowest = Math.max(startFloor - grade * s, endFloor - grade * (length - s));
    floors[k] = Math.max(lowest, Math.min(straight, envelope[k] as number));
  }
  const at = (values: Float64Array, distance: number): number => {
    if (!(length > 0)) return values[0] as number;
    const u = Math.max(0, Math.min(n, distance / step));
    const k = Math.min(n - 1, Math.floor(u));
    const t = u - k;
    return (values[k] as number) + ((values[k + 1] as number) - (values[k] as number)) * t;
  };
  return { floorAt: (d) => at(floors, d), groundAt: (d) => at(grounds, d) };
}
