/**
 * The railway network of an Earth view, for trains that run on it: every streamed human-features
 * tile hands its live rail lines to a kernel {@link TrackNetwork} (one group per tile, ranked by
 * the tile's level so a finer tile's copy of a track wins), and its stations and platforms to a
 * list of places trains stop.
 *
 * Track in a tunnel runs where the terrain draws the tunnel's bore (and the trough down to its
 * portal), on the bore's floor (`EarthRailNetwork.bores`). A tunnel line joins the network only
 * once a bore is found along it: where the terrain draws none (a tile too coarse for bores, a
 * tunnel it could not follow to both portals) a train stops at the portal as at the end of the
 * line, rather than run on over the hill above or through it.
 *
 * A train that runs too fast off the end of a line leaves the rails there, so the network tells an
 * end the map has (a siding's buffer stop) from one it only has so far (`endsAt`): the edge of the
 * streamed tiles, a coarse tile's shortened copy, a tunnel with no bore yet, a gap in the mapping.
 */
import {
  type TrackLineInput,
  TrackNetwork,
  type TrackPose,
} from '@bendyline/molen-kernel/vehicles';
import type {
  TerrainPyramidTileLayerContext,
  TerrainSemanticTile,
} from '@bendyline/molen-terrain/client';
import {
  isTerrainMonorail,
  TERRAIN_RAIL_HEIGHT,
  transportKind,
} from '@bendyline/molen-terrain/kernel';
import type * as THREE from 'three';
import type { SemanticTileObserver } from './ambient-tiles';

/** Mapped railways that carry no trains (or are not running track at all). */
const NOT_LIVE =
  /^(disused|abandoned|razed|dismantled|construction|proposed|planned|station|platform|miniature|historic)$/;
/** Station-like places trains stop at. */
const STOP_KINDS = /^(station|halt|train_station|tram_stop|stop_position|platform)$/;

/**
 * Rail-head height above the ballast surface the terrain draws on a track (what a vehicle's
 * support probe meets between the rails), meters: the terrain's own rail height.
 */
export const EARTH_RAIL_TOP: number = TERRAIN_RAIL_HEIGHT;

/** Tags each track line carries in the network. */
export interface EarthTrackTags {
  /** OSM railway kind: `rail`, `light_rail`, `tram`, `subway`, `narrow_gauge`... */
  detail: string;
  /** OSM service: `yard`, `siding`, `spur`, `crossover`, or empty for a running line. */
  service: string;
  name: string;
  ref: string;
  bridge: string;
  /** '1' on track in a tunnel (or the trough down to its portal), which runs on a bore's floor. */
  tunnel: string;
}

/** A place on the network where passenger trains stop. */
export interface EarthRailStop {
  x: number;
  z: number;
  name: string;
}

/** Light rail and street running (electric, short trains), as opposed to heavy rail. */
export function isLightRailTrack(tags: Readonly<Record<string, string>>): boolean {
  return /^(light_rail|tram|subway|funicular)$/.test(tags.detail ?? '');
}
/** A monorail's guideway: straddle-beam trains only. */
export function isMonorailTrack(tags: Readonly<Record<string, string>>): boolean {
  return /monorail/.test(tags.detail ?? '');
}

/** What the network asks of the monorail guideways it carries trains on (`EarthGuideways`). */
export interface EarthRailGuideways {
  /** The beam top at world X/Z, undefined where it is not known yet. */
  topAt(x: number, z: number): number | undefined;
  /** The station whose pinned stretch holds world X/Z, if any. */
  stationAt(x: number, z: number): EarthRailGuidewayStation | undefined;
  /** Stations within `radius` world units of X/Z. */
  stationsNear(x: number, z: number, radius: number): readonly EarthRailGuidewayStation[];
}

/** A station on a guideway: its pinned stretch's outline (world X/Z) and its title. */
export interface EarthRailGuidewayStation {
  id: string;
  title: string;
  outline: readonly (readonly [number, number])[];
}
/** Track in a tunnel or the trough to its portal: it runs on the floor of a drawn bore. */
export function isTunnelTrack(tags: Readonly<Record<string, string>>): boolean {
  return tags.tunnel === '1';
}

/** Fractions along a tunnel line where a bore is looked for, before the line joins the network. */
const BORE_PROBES = [0.2, 0.4, 0.6, 0.8] as const;

/** An end of track this near its tile's edge (share of the tile) is where the tile was cut. */
const TILE_EDGE = 0.004;
/** Track that carries on within this of an end, straight ahead, is the same line mapped with a gap. */
const MAP_GAPS = [4, 9, 15] as const;
/** A tunnel line starting this near an end of track carries it on, meters. */
const PORTAL = 12;

/** A running line (not a yard, siding, spur or crossover). */
export function isRunningTrack(tags: Readonly<Record<string, string>>): boolean {
  return !tags.service;
}

export class EarthRailNetwork implements SemanticTileObserver {
  /**
   * The live tracks, as a track guide for rail vehicles. Monorail track rides the guideways'
   * beams (`elevation`) once {@link carry} has given them.
   */
  readonly network: TrackNetwork & {
    readonly railTop: number;
    elevation(x: number, z: number): number | undefined;
    endsAt(pose: TrackPose): boolean;
    captive(x: number, z: number): boolean;
  };
  /** The guideways monorail trains run on, when the host draws them. */
  guideways: EarthRailGuideways | undefined;
  /** The floor of the drawn bore a tunnel way runs along at world X/Z, when the host draws bores. */
  private floorAt: ((x: number, z: number) => number | undefined) | undefined;
  private readonly groups = new Map<THREE.Object3D, string>();
  private readonly stops = new Map<string, EarthRailStop[]>();
  /** Where each group's tile lies. */
  private readonly tiles = new Map<string, { x: number; z: number; size: number; level: number }>();
  /** Each group's tunnel lines not yet found to run in a drawn bore. */
  private readonly unbored = new Map<string, TrackLineInput[]>();
  /** Each group's tunnel lines that do, kept in a network group of their own. */
  private readonly bored = new Map<string, TrackLineInput[]>();
  private sequence = 0;

  constructor() {
    const network = new TrackNetwork();
    this.network = Object.assign(network, {
      railTop: EARTH_RAIL_TOP,
      // On a monorail the rail head is the beam's top, wherever the ground is; in a tunnel it is
      // the rail height over the bore's floor, wherever the hill over it is. NaN (hold the
      // height) while the beam or the bore there has not streamed in.
      elevation: (x: number, z: number): number | undefined => {
        const near = network.nearest(x, z, 0.75);
        if (!near) return undefined;
        if (isTunnelTrack(near.tags)) {
          const floor = this.floorAt?.(x, z);
          return floor === undefined ? Number.NaN : floor + EARTH_RAIL_TOP;
        }
        const guideways = this.guideways;
        if (!guideways || !isMonorailTrack(near.tags)) return undefined;
        return guideways.topAt(x, z) ?? Number.NaN;
      },
      endsAt: (pose: TrackPose): boolean => this.endsAt(pose),
      // A monorail straddles its beam.
      captive: (x: number, z: number): boolean => {
        const near = network.nearest(x, z, 1.5);
        return near !== undefined && isMonorailTrack(near.tags);
      },
    });
  }

  /** Whether the map's track ends at `pose`, looking on past it, rather than what has streamed in. */
  private endsAt(pose: TrackPose): boolean {
    if (this.tiles.size > 0) {
      // Only a tile about as fine as they come has every siding, and to its end.
      let finest = Number.NEGATIVE_INFINITY;
      for (const tile of this.tiles.values()) finest = Math.max(finest, tile.level);
      const mapped = [...this.tiles.values()].some((tile) => {
        const u = (pose.x - tile.x) / tile.size,
          v = (pose.z - tile.z) / tile.size;
        return tile.level >= finest - 1 && Math.min(u, v, 1 - u, 1 - v) > TILE_EDGE;
      });
      if (!mapped) return false;
    }
    const fx = Math.sin(pose.yaw),
      fz = Math.cos(pose.yaw);
    for (const d of MAP_GAPS)
      if (this.network.snap({ x: pose.x + fx * d, z: pose.z + fz * d, yaw: pose.yaw }, 2))
        return false;
    for (const lines of this.unbored.values())
      for (const { points } of lines)
        for (const point of [points[0], points[points.length - 1]])
          if (point && Math.hypot(point[0] - pose.x, point[1] - pose.z) < PORTAL) return false;
    return true;
  }

  /** Run monorail trains on these guideways' beams. */
  carry(guideways: EarthRailGuideways | undefined): void {
    this.guideways = guideways;
  }

  /**
   * Run trains through tunnels on the floors of the bores the terrain draws: `floorAt` answers
   * the floor of the bore a tunnel way runs along at world X/Z (`sampleTerrainTunnelFloor`), or
   * undefined where none is drawn. Without it no tunnel track joins the network.
   */
  bores(floorAt: ((x: number, z: number) => number | undefined) | undefined): void {
    this.floorAt = floorAt;
    if (floorAt) this.admitBored();
  }

  /** Whether `bores` was given a floor query. */
  get boring(): boolean {
    return this.floorAt !== undefined;
  }

  /**
   * Add to the network the tunnel lines that a drawn bore has been found along since they came:
   * a tile's bores are built after its lines are handed over, and shown later still. Cheap while
   * nothing waits; call it every so often (`EarthTrains.update` does).
   */
  admitBored(): void {
    const floorAt = this.floorAt;
    if (!floorAt || this.unbored.size === 0) return;
    for (const [group, waiting] of [...this.unbored]) {
      const found: TrackLineInput[] = [];
      const still: TrackLineInput[] = [];
      for (const line of waiting) (inBore(line, floorAt) ? found : still).push(line);
      if (found.length === 0) continue;
      const lines = [...(this.bored.get(group) ?? []), ...found];
      this.bored.set(group, lines);
      this.network.set(`${group}:bored`, lines);
      if (still.length) this.unbored.set(group, still);
      else this.unbored.delete(group);
    }
  }

  added(
    object: THREE.Object3D,
    tile: TerrainSemanticTile,
    context: TerrainPyramidTileLayerContext,
  ): void {
    const group = this.groups.get(object) ?? `rail-${++this.sequence}`;
    this.groups.set(object, group);
    const [ox, oz] = context.origin;
    const size = context.tileSize;
    this.tiles.set(group, { x: ox, z: oz, size, level: context.address.level });
    const lines: TrackLineInput[] = [];
    const tunnels: TrackLineInput[] = [];
    for (const feature of tile.transportation) {
      if (transportKind(feature) !== 'rail') continue;
      const detail = feature.subclass ?? feature.class;
      if (NOT_LIVE.test(detail) || NOT_LIVE.test(feature.service ?? '')) continue;
      // A monorail's "tunnel" is its passage through a building, still on its beam.
      const tunnel = feature.tunnel === true && !isTerrainMonorail(feature);
      const tags: EarthTrackTags = {
        detail,
        service: feature.service ?? '',
        name: feature.name ?? '',
        ref: feature.ref ?? '',
        bridge: feature.bridge ? '1' : '',
        tunnel: tunnel ? '1' : '',
      };
      for (const line of feature.lines)
        (tunnel ? tunnels : lines).push({
          points: line.map(([u, v]) => [ox + u * size, oz + v * size] as const),
          rank: context.address.level,
          tags: tags as unknown as Record<string, string>,
        });
    }
    this.network.set(group, lines);
    // Tunnel lines wait for their bores, which this tile builds after handing them over.
    this.network.delete(`${group}:bored`);
    this.bored.delete(group);
    if (tunnels.length) this.unbored.set(group, tunnels);
    else this.unbored.delete(group);
    this.admitBored();
    const stops: EarthRailStop[] = [];
    for (const poi of tile.pois ?? []) {
      if (!STOP_KINDS.test(poi.class)) continue;
      stops.push({
        x: ox + poi.point[0] * size,
        z: oz + poi.point[1] * size,
        name: poi.name ?? '',
      });
    }
    for (const cover of tile.landcover) {
      if ((cover.subclass ?? cover.class) !== 'platform' && cover.class !== 'platform') continue;
      for (const polygon of cover.polygons) {
        let x = 0,
          z = 0;
        for (const [u, v] of polygon.outer) {
          x += ox + u * size;
          z += oz + v * size;
        }
        const n = polygon.outer.length || 1;
        stops.push({ x: x / n, z: z / n, name: '' });
      }
    }
    if (stops.length) this.stops.set(group, stops);
    else this.stops.delete(group);
  }

  removed(object: THREE.Object3D): void {
    const group = this.groups.get(object);
    if (group === undefined) return;
    this.groups.delete(object);
    this.tiles.delete(group);
    this.network.delete(group);
    this.network.delete(`${group}:bored`);
    this.unbored.delete(group);
    this.bored.delete(group);
    this.stops.delete(group);
  }

  /** Stations and platforms within `radius` of X/Z, nearest first. */
  stopsNear(x: number, z: number, radius: number): EarthRailStop[] {
    const found: EarthRailStop[] = [];
    for (const list of this.stops.values())
      for (const stop of list)
        if (Math.hypot(stop.x - x, stop.z - z) <= radius && !found.some((s) => near(s, stop)))
          found.push(stop);
    return found.sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z));
  }

  /** Forget every tile. */
  clear(): void {
    this.network.clear();
    this.stops.clear();
    this.tiles.clear();
    this.groups.clear();
    this.unbored.clear();
    this.bored.clear();
  }
}

/** Whether a drawn bore runs along most of a tunnel line (probed at a few points along it). */
function inBore(
  line: TrackLineInput,
  floorAt: (x: number, z: number) => number | undefined,
): boolean {
  const points = line.points;
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1] as readonly [number, number],
      b = points[i] as readonly [number, number];
    lengths.push((lengths[i - 1] as number) + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const total = lengths.at(-1) as number;
  if (!(total > 0)) return false;
  let found = 0;
  for (const fraction of BORE_PROBES) {
    const at = total * fraction;
    let i = 1;
    while (i < points.length - 1 && (lengths[i] as number) < at) i++;
    const a = points[i - 1] as readonly [number, number],
      b = points[i] as readonly [number, number];
    const span = (lengths[i] as number) - (lengths[i - 1] as number);
    const t = span > 0 ? (at - (lengths[i - 1] as number)) / span : 0;
    if (floorAt(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) !== undefined) found++;
  }
  return found * 2 >= BORE_PROBES.length;
}

/** The same stop seen in two tiles (or as a node and a platform): within 30 m. */
function near(a: EarthRailStop, b: EarthRailStop): boolean {
  return Math.hypot(a.x - b.x, a.z - b.z) < 30;
}
