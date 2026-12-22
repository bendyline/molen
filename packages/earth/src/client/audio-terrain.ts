/**
 * Local sound context from displayed map tiles, independent of the wildlife graphics budget.
 *
 * Every displayed tile is kept and a sample reads those within 600 m, so what is kept of a tile is
 * its features as every reader of the map's tiles keeps them (`keepTerrainFeatures`), measured
 * where they lie rather than made into arrays of points again.
 */
import type {
  TerrainLandcoverFeature,
  TerrainPoiFeature,
  TerrainPyramidTileLayerContext,
  TerrainTrafficSignal,
  TerrainTransportationFeature,
  TerrainWaterFeature,
} from '@bendyline/molen-terrain/client';
import {
  keepTerrainFeatures,
  roadWidth,
  type TerrainKeptFeatures,
  type TerrainPackedLines,
} from '@bendyline/molen-terrain/kernel';
import type * as THREE from 'three';
import type { SemanticTileObserver } from './ambient-tiles';
import { isFineTile } from './fine-tiles';

interface Tile {
  object: THREE.Object3D;
  context: TerrainPyramidTileLayerContext;
  /** What a sample reads: never a features tile's buildings. */
  water: TerrainKeptFeatures<TerrainWaterFeature>;
  /**
   * The rest, of a tile fine enough to choose the surface underfoot (fine-tiles.ts): only its
   * water is read of a coarser one.
   */
  fine:
    | {
        landcover: TerrainKeptFeatures<TerrainLandcoverFeature>;
        transportation: TerrainKeptFeatures<TerrainTransportationFeature>;
        signals: readonly TerrainPoiFeature[];
      }
    | undefined;
}
export interface EarthAudioTerrainSample {
  /** Meters to a mapped ocean shore; Infinity when unknown or out of range. */
  coastDistance: number;
  riverDistance: number;
  /** Meters to the shore of mapped still water (a lake, pond or reservoir); Infinity if none. */
  lakeDistance?: number;
  streetDistance: number;
  /** Meters to a motorway or freeway; Infinity if none is near. */
  highwayDistance?: number;
  /** Meters to a mapped or rendered traffic signal; absent/Infinity means unknown. */
  intersectionDistance?: number;
  surface?: string;
  habitat?: string;
}

/** Where feature or polygon `i`'s run begins in a table of ends. */
function first(ends: Uint32Array, i: number): number {
  return i === 0 ? 0 : (ends[i - 1] as number);
}
/** Whether (x, z) is in polygon `p` of `kept`: inside its outline and outside every hole. */
function inside(x: number, z: number, kept: TerrainKeptFeatures<object>, p: number): boolean {
  const { rings, ringEnds } = kept;
  const outer = first(ringEnds, p);
  if (!rings.encloses(outer, x, z)) return false;
  for (let hole = outer + 1; hole < (ringEnds[p] as number); hole++)
    if (rings.encloses(hole, x, z)) return false;
  return true;
}
function lineDistance(
  x: number,
  z: number,
  lines: TerrainPackedLines,
  line: number,
  closed = false,
  shore = false,
): number {
  const { points } = lines;
  const from = lines.start(line),
    count = (lines.ends[line] as number) - from;
  let best = Infinity;
  for (let i = 1; i < count + (closed ? 1 : 0); i++) {
    const a = (from + i - 1) * 2,
      b = (from + (i % count)) * 2;
    const ax = points[a] as number,
      az = points[a + 1] as number,
      bx = points[b] as number,
      bz = points[b + 1] as number;
    // Water polygons include tile clipping edges (sometimes buffered beyond 0..1). Those
    // seams are not beaches; real shoreline beyond this tile belongs to its neighbor.
    if (
      shore &&
      ((ax <= 1e-5 && bx <= 1e-5) ||
        (ax >= 1 - 1e-5 && bx >= 1 - 1e-5) ||
        (az <= 1e-5 && bz <= 1e-5) ||
        (az >= 1 - 1e-5 && bz >= 1 - 1e-5))
    )
      continue;
    const dx = bx - ax,
      dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    best = Math.min(best, Math.hypot(x - ax - t * dx, z - az - t * dz));
  }
  return best;
}
const OCEAN = new Set(['ocean', 'sea']);
const RIVER_AREAS = new Set(['river', 'stream', 'canal']);
const RIVER_LINES = new Set(['river', 'stream', 'canal', 'waterway', 'ditch']);
/** Still water too small or too artificial to lap at a shore. */
const NOT_LAKES = /pool|fountain|basin_ornamental|wastewater|dock/;
const NOT_STREETS = new Set([
  'path',
  'footway',
  'cycleway',
  'steps',
  'track',
  'rail',
  'railway',
  'aeroway',
  'runway',
  'taxiway',
]);
function surfaceOf(value: string): string | undefined {
  return (
    {
      asphalt: 'concrete',
      paved: 'concrete',
      concrete: 'concrete',
      paving_stones: 'stone',
      cobblestone: 'stone',
      gravel: 'gravel',
      fine_gravel: 'gravel',
      pebblestone: 'gravel',
      dirt: 'dirt',
      earth: 'dirt',
      ground: 'dirt',
      unpaved: 'dirt',
      mud: 'mud',
      sand: 'sand',
      beach: 'sand',
      wood: 'wood',
      grass: 'grass',
      grassland: 'grass',
      meadow: 'grass',
      park: 'grass',
      forest: 'leaves',
      woodland: 'leaves',
      rock: 'stone',
      bare_rock: 'stone',
      snow: 'snow',
      ice: 'snow',
      glacier: 'snow',
      metal: 'metal',
      wetland: 'mud',
    } as Record<string, string>
  )[value];
}

/**
 * The coarsest tile (m) whose land cover and roads choose the surface underfoot, unless it is among
 * the package's finest tiles (fine-tiles.ts).
 */
const FINE_TILE_SIZE = 2048;

export class EarthAudioTerrain {
  private readonly tiles = new Map<THREE.Object3D, Tile>();
  readonly observer: SemanticTileObserver = {
    added: (object, tile, context) => {
      this.tiles.set(object, {
        object,
        context,
        water: keepTerrainFeatures(tile.water),
        fine: isFineTile(context, FINE_TILE_SIZE)
          ? {
              landcover: keepTerrainFeatures(tile.landcover),
              transportation: keepTerrainFeatures(tile.transportation),
              signals: (tile.pois ?? []).filter(
                (p) => (p.subclass ?? p.class) === 'traffic_signals',
              ),
            }
          : undefined,
      });
    },
    removed: (object) => {
      this.tiles.delete(object);
    },
  };
  sample(x: number, z: number): EarthAudioTerrainSample {
    const result: EarthAudioTerrainSample = {
      coastDistance: Infinity,
      riverDistance: Infinity,
      lakeDistance: Infinity,
      streetDistance: Infinity,
      highwayDistance: Infinity,
      intersectionDistance: Infinity,
    };
    let surfaceLevel = Infinity,
      roadLevel = Infinity;
    let roadSurface: string | undefined;
    for (const {
      object,
      water: waters,
      fine,
      context: { origin, tileSize },
    } of this.tiles.values()) {
      let visible = object.parent !== null;
      for (let p: THREE.Object3D | null = object; p !== null; p = p.parent)
        if (!p.visible) visible = false;
      if (
        !visible ||
        Math.hypot(
          Math.max(origin[0] - x, 0, x - origin[0] - tileSize),
          Math.max(origin[1] - z, 0, z - origin[1] - tileSize),
        ) > 600
      )
        continue;
      const u = (x - origin[0]) / tileSize,
        v = (z - origin[1]) / tileSize;
      const { rings, ringEnds } = waters;
      for (let f = 0; f < waters.records.length; f++) {
        const water = waters.records[f] as TerrainWaterFeature;
        const ocean = OCEAN.has(water.class ?? '');
        // Lakes are quiet; flowing-water beds require a mapped river/stream.
        const river = !ocean && RIVER_AREAS.has(water.class ?? '');
        const lake =
          !ocean &&
          !river &&
          !RIVER_LINES.has(water.class ?? '') &&
          !NOT_LAKES.test(water.class ?? '');
        const lastPolygon = waters.polygonEnds[f] as number;
        if (lake)
          for (let p = first(waters.polygonEnds, f); p < lastPolygon; p++) {
            const outer = first(ringEnds, p);
            if (rings.boundsDistance(outer, u, v) * tileSize >= (result.lakeDistance ?? Infinity))
              continue;
            const d = inside(u, v, waters, p)
              ? 0
              : lineDistance(u, v, rings, outer, true, true) * tileSize;
            result.lakeDistance = Math.min(result.lakeDistance ?? Infinity, d);
          }
        if (ocean || river)
          for (let p = first(waters.polygonEnds, f); p < lastPolygon; p++) {
            const outer = first(ringEnds, p),
              end = ringEnds[p] as number;
            // The outline and its holes: an island's shore is a shore.
            let near = Infinity;
            for (let ring = outer; ring < end; ring++)
              near = Math.min(near, rings.boundsDistance(ring, u, v));
            near *= tileSize;
            if (near >= (ocean ? result.coastDistance : result.riverDistance)) continue;
            if (river && inside(u, v, waters, p)) {
              result.riverDistance = 0;
              continue;
            }
            let d = Infinity;
            for (let ring = outer; ring < end; ring++)
              d = Math.min(d, lineDistance(u, v, rings, ring, true, ocean));
            if (ocean) result.coastDistance = Math.min(result.coastDistance, d * tileSize);
            else result.riverDistance = Math.min(result.riverDistance, d * tileSize);
          }
        if (RIVER_LINES.has(water.class ?? '')) {
          const half = (water.width ?? 3) / 2;
          const { lines, lineEnds } = waters;
          for (let line = first(lineEnds, f); line < (lineEnds[f] as number); line++) {
            if (lines.boundsDistance(line, u, v) * tileSize - half >= result.riverDistance)
              continue;
            result.riverDistance = Math.min(
              result.riverDistance,
              Math.max(0, lineDistance(u, v, lines, line) * tileSize - half),
            );
          }
        }
      }
      // Fine geometry is needed to choose the surface under a foot.
      if (fine === undefined) continue;
      for (const poi of fine.signals) {
        // A tunnel/overpass signal must not become a crossing on the street below.
        if (poi.tunnel || poi.bridge || (poi.layer ?? 0) !== 0) continue;
        result.intersectionDistance = Math.min(
          result.intersectionDistance ?? Infinity,
          Math.hypot((poi.point[0] - u) * tileSize, (poi.point[1] - v) * tileSize),
        );
      }
      // Surface workers may install inferred signal heads after the tile was observed. Read
      // their metadata live, only on tiles within audible range; no second junction solver.
      if (Math.hypot(Math.max(-u, 0, u - 1), Math.max(-v, 0, v - 1)) * tileSize < 80) {
        const visit = (node: THREE.Object3D): void => {
          if (!node.visible) return;
          const heads = node.userData.trafficSignalHeads as TerrainTrafficSignal[] | undefined;
          for (const head of heads ?? [])
            result.intersectionDistance = Math.min(
              result.intersectionDistance ?? Infinity,
              Math.max(0, Math.hypot(x - head.junction[0], z - head.junction[1]) - head.radius),
            );
          // Mesh geometry cannot contain a surface tile; skip the building/model subtrees.
          for (const child of node.children)
            if (child.type === 'Group' || child.type === 'Object3D') visit(child);
        };
        visit(object);
      }
      const { landcover, transportation } = fine;
      for (let f = 0; f < landcover.records.length && tileSize <= surfaceLevel; f++) {
        let over = false;
        for (
          let p = first(landcover.polygonEnds, f);
          p < (landcover.polygonEnds[f] as number) && !over;
          p++
        )
          over =
            landcover.rings.boundsDistance(first(landcover.ringEnds, p), u, v) === 0 &&
            inside(u, v, landcover, p);
        if (!over) continue;
        const land = landcover.records[f] as TerrainLandcoverFeature;
        const kind = land.subclass ?? land.class;
        const surface = surfaceOf(kind) ?? surfaceOf(land.class);
        if (surface) {
          result.surface = surface;
          surfaceLevel = tileSize;
        }
        result.habitat = kind;
      }
      const { lines, lineEnds } = transportation;
      for (let f = 0; f < transportation.records.length; f++) {
        const road = transportation.records[f] as TerrainTransportationFeature;
        if (road.tunnel) continue;
        const half = (road.width ?? roadWidth(road.class)) / 2;
        const street = !NOT_STREETS.has(road.class);
        const underfoot = tileSize <= roadLevel;
        const firstLine = first(lineEnds, f),
          lastLine = lineEnds[f] as number;
        let d = Infinity;
        for (let line = firstLine; line < lastLine; line++) {
          const near = lines.boundsDistance(line, u, v) * tileSize - half;
          // Measured only if it could be the nearest street or the road underfoot.
          if (near >= d) continue;
          if ((!street || near >= result.streetDistance) && (!underfoot || near > 0.6)) continue;
          d = Math.min(d, lineDistance(u, v, lines, line) * tileSize - half);
        }
        if (street) result.streetDistance = Math.min(result.streetDistance, Math.max(0, d));
        if (half * 2 >= 16) {
          let h = Infinity;
          for (let line = firstLine; line < lastLine; line++) {
            if (
              lines.boundsDistance(line, u, v) * tileSize - half >=
              (result.highwayDistance ?? Infinity)
            )
              continue;
            h = Math.min(h, lineDistance(u, v, lines, line) * tileSize - half);
          }
          result.highwayDistance = Math.min(result.highwayDistance ?? Infinity, Math.max(0, h));
        }
        if (d <= 0.6 && underfoot) {
          roadSurface =
            surfaceOf(road.surface ?? '') ??
            (['path', 'track'].includes(road.class) ? 'dirt' : 'concrete');
          roadLevel = tileSize;
        }
      }
    }
    if (roadSurface) result.surface = roadSurface;
    return result;
  }
  clear(): void {
    this.tiles.clear();
  }
}
