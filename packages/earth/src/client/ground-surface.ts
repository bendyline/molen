/**
 * What the ground under a wheel is made of, as the Earth view draws it, by the surface names of
 * `VEHICLE_SURFACES` (`@bendyline/molen-kernel/vehicles`): a car grips, drags and shakes by it.
 *
 * It reads the classification tiles the ground is painted from (land cover joined to the feature
 * tile's roads, buildings and built-up evidence), the finest one shown at the point, and answers
 * in this order:
 *
 * 1. A road at the point, out to the paved margin its kind keeps beside the carriageway (a street's
 *    sidewalk and curb, a motorway's shoulder): its mapped `surface`, else pavement, a track or a
 *    trail dirt, a railway's ballast gravel. A street crossing a railway or a path is the street.
 * 2. Else the topmost land cover there, in the order and by the appearance the ground paints
 *    (`orderLandcover`, `landcoverAppearance`): a forest floor, a field, scrub, sand, wetland, a
 *    lawn, a car park. Place and protection outlines say nothing about the ground and are passed
 *    over.
 * 3. Broad land uses (residential, a school's grounds) and unmapped ground are the region's open
 *    ground: paved where the painter paves built-up ground (`terrainUrbanGroundCoverage`, the
 *    share at which its blend toward paving passes half, on the class's own ramp,
 *    `terrainUrbanGroundRamp`: a street of detached houses keeps its yards), else grass where
 *    the region paints the class green (`grassAt`; a lawn under a land use, rough grass where
 *    nothing is mapped), else bare dirt. Classified woodland paves over the same way, as the
 *    painter does: a zoom-7 classification calls all of Seattle forest.
 *
 * Until a fine tile covers the point it answers undefined, which the kernel takes for pavement:
 * a car is not slowed by ground that has not arrived. Before this module, unmapped ground was
 * pavement everywhere, so a car crossed most fields and every unmapped verge at its road speed.
 *
 * Related: audio-terrain.ts (footsteps and soundscape, its own reading of the same tiles),
 * vehicles.ts (`EarthVehicles`, which caches these per two-meter cell and answers pavement inside
 * a tunnel's bore), regional-ground.ts (`createRegionalGrass`), molen-terrain's
 * landcover-appearance.ts and building-coverage.ts (the painter's rules), worldgen-earth's turf.ts
 * (`paintsGrass`, the same reading of a palette).
 */
import type { TerrainPyramidTileLayerContext } from '@bendyline/molen-terrain/client';
import {
  isAeroway,
  isTrackTransport,
  landcoverAppearance,
  orderLandcover,
  pointInPolygon,
  sampleTerrainBuildingCoverage,
  TERRAIN_URBAN_GROUND_CLASSES,
  TERRAIN_URBAN_GROUND_CLASSIFIED_CLASSES,
  type TerrainBuildingCoverage,
  type TerrainLandcoverFeature,
  type TerrainSemanticPolygon,
  type TerrainSemanticTile,
  type TerrainTransportationFeature,
  terrainUrbanGroundCoverage,
  terrainUrbanGroundRamp,
  transportKind,
  transportWidth,
} from '@bendyline/molen-terrain/kernel';
import { isLandcoverDesignation } from '@bendyline/molen-worldgen-earth/kernel';
import type * as THREE from 'three';
import type { SemanticTileObserver } from './ambient-tiles';
import { isFineTile } from './fine-tiles';

type Point = readonly [number, number];

/** Ground a land-cover appearance names outright, by vehicle surface name. */
const LAND_GROUND: Readonly<Record<string, string>> = {
  pavement: 'paved',
  pedestrian: 'paved',
  parking: 'paved',
  platform: 'paved',
  apron: 'paved',
  runway: 'paved',
  taxiway: 'paved',
  helipad: 'paved',
  garages: 'paved',
  urban_ground: 'paved',
  sports_court: 'paved',
  sports_blacktop: 'paved',
  commercial: 'paved',
  retail: 'paved',
  dam: 'concrete',
  pier: 'wood',
  gravel: 'gravel',
  railway: 'gravel',
  quarry: 'gravel',
  industrial: 'gravel',
  barren: 'dirt',
  farmyard: 'dirt',
  brownfield: 'dirt',
  landfill: 'dirt',
  sports_dirt: 'dirt',
  rock: 'stone',
  sand: 'sand',
  beach: 'sand',
  dune: 'sand',
  golf_bunker: 'sand',
  grass: 'lawn',
  park: 'lawn',
  garden: 'lawn',
  cemetery: 'lawn',
  grave_yard: 'lawn',
  playground: 'lawn',
  pitch: 'lawn',
  dog_park: 'lawn',
  sports_turf: 'lawn',
  golf_fairway: 'lawn',
  golf_green: 'lawn',
  golf_tee: 'lawn',
  meadow: 'grass',
  grassland: 'grass',
  greenfield: 'grass',
  aerodrome: 'grass',
  airfield: 'grass',
  orchard: 'grass',
  fell: 'grass',
  farmland: 'field',
  crop: 'field',
  vineyard: 'field',
  scrub: 'scrub',
  heath: 'scrub',
  shrubland: 'scrub',
  forest: 'leaves',
  wood: 'leaves',
  trees: 'leaves',
  wetland: 'mud',
  marsh: 'mud',
  swamp: 'mud',
  bog: 'mud',
  fen: 'mud',
  mud: 'mud',
  saltmarsh: 'mud',
  reedbed: 'mud',
  mangrove: 'mud',
  tidalflat: 'mud',
  glacier: 'snow',
  snow: 'snow',
  ice: 'snow',
};

/** A road's mapped `surface` tag, by vehicle surface name. */
const ROAD_GROUND: Readonly<Record<string, string>> = {
  asphalt: 'asphalt',
  paved: 'paved',
  concrete: 'concrete',
  'concrete:plates': 'concrete',
  'concrete:lanes': 'concrete',
  chipseal: 'asphalt',
  paving_stones: 'stone',
  sett: 'stone',
  cobblestone: 'stone',
  unhewn_cobblestone: 'stone',
  bricks: 'stone',
  gravel: 'gravel',
  fine_gravel: 'gravel',
  pebblestone: 'gravel',
  compacted: 'gravel',
  unpaved: 'dirt',
  dirt: 'dirt',
  earth: 'dirt',
  ground: 'dirt',
  mud: 'mud',
  sand: 'sand',
  grass: 'grass',
  grass_paver: 'lawn',
  wood: 'wood',
  woodchips: 'leaves',
  metal: 'metal',
  snow: 'snow',
  ice: 'snow',
};

/**
 * Meters past a carriageway's edge that count as the road: a street's sidewalk and curb, a
 * motorway's shoulder, a railway's ballast, the worn edge of a service road or path. The turf mask
 * keeps grass off the same margins (worldgen-earth's turf.ts).
 */
const PAVED_BESIDE: Readonly<Record<ReturnType<typeof transportKind>, number>> = {
  street: 2.4,
  motorway: 3,
  rail: 1.8,
  service: 0.8,
  path: 0.5,
};
/** Which of two roads at one point is the one a wheel is on: a street over the railway it crosses. */
const ROAD_RANK: Readonly<Record<ReturnType<typeof transportKind>, number>> = {
  motorway: 4,
  street: 4,
  service: 3,
  path: 2,
  rail: 1,
};
/** Paths a city paves unless the map says otherwise; any other path is a trail. */
const PAVED_PATHS = /foot|cycle|pedestrian|steps|sidewalk|crossing|platform/;

/** The vehicle surface a road's carriageway is, from its tag or its kind. */
export function roadGround(road: TerrainTransportationFeature): string {
  const tagged = road.surface !== undefined ? ROAD_GROUND[road.surface] : undefined;
  if (tagged !== undefined) return tagged;
  // A runway or taxiway: OurAirports' surface codes, read as the airfield painter reads them
  // (terrain's airport-surfaces.ts): a grass strip is mown turf, anything sealed pavement.
  if (isAeroway(road)) {
    const code = road.surface ?? '';
    if (/^(GRS|TURF|GRE)|grass|turf/i.test(code)) return 'lawn';
    if (/^GRV|gravel/i.test(code)) return 'gravel';
    if (/^DIRT|ground|dirt/i.test(code)) return 'dirt';
    if (/sand/i.test(code)) return 'sand';
    return 'paved';
  }
  const kind = transportKind(road);
  if (kind === 'rail') return 'gravel';
  if (isTrackTransport(road)) return 'dirt';
  if (kind === 'path')
    return PAVED_PATHS.test(`${road.class} ${road.subclass ?? ''}`) ? 'paved' : 'dirt';
  return 'paved';
}

/**
 * What a land-cover appearance says of the ground: a vehicle surface name, `'kept'` for a broad
 * land use whose open ground is a yard or a lawn, or `'open'` for unmapped ground and anything
 * not named here (the region decides both).
 */
export function landGround(appearance: string): string {
  if (appearance === 'open_ground') return 'open';
  return LAND_GROUND[appearance] ?? (URBAN_CLASSES.has(appearance) ? 'kept' : 'open');
}

const URBAN_CLASSES = new Set(TERRAIN_URBAN_GROUND_CLASSES);
const URBAN_CLASSIFIED = new Set(TERRAIN_URBAN_GROUND_CLASSIFIED_CLASSES);
/**
 * The building coverage at which the painter's blend toward paving passes half, for land-cover
 * appearance `appearance` (undefined: unmapped ground).
 */
function pavedCoverage(appearance: string | undefined): number {
  const { from, full } = terrainUrbanGroundRamp(appearance);
  return (from + full) / 2;
}
/**
 * The coarsest tile (m) whose land cover chooses the ground under a wheel, unless it is among
 * the package's finest tiles (fine-tiles.ts); as footsteps choose theirs (audio-terrain.ts).
 */
const FINE_TILE_SIZE = 2048;

export interface EarthGroundSurfaceOptions {
  /**
   * Whether the region paints land-cover appearance `appearance` as grass at a point (see
   * `createRegionalGrass`); undefined where it has no palette. Without it, open ground is grass.
   */
  grassAt?: (x: number, z: number, appearance: string) => boolean | undefined;
  /**
   * Built-up open ground is paving, as a renderer with `urbanGround` paints it (default true; the
   * worldgen renderers do). False leaves it to the region.
   */
  paveBuiltUp?: boolean;
}

interface LandPolygon {
  polygon: TerrainSemanticPolygon;
  bounds: [number, number, number, number];
}
interface Land {
  feature: TerrainLandcoverFeature;
  ground: string;
  polygons: LandPolygon[];
}
interface Road {
  feature: TerrainTransportationFeature;
  ground: string;
  rank: number;
  /** Half the carriageway plus its margin, in tile units. */
  reach: number;
  lines: { line: Point[]; bounds: [number, number, number, number] }[];
}
interface Tile {
  object: THREE.Object3D;
  origin: readonly [number, number];
  tileSize: number;
  /** Bottom first, as painted: the last that holds the point is its ground. */
  land: Land[];
  roads: Road[];
  coverage: TerrainBuildingCoverage | undefined;
}

function boundsOf(points: readonly Point[]): [number, number, number, number] {
  const box: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, z] of points) {
    if (x < box[0]) box[0] = x;
    if (z < box[1]) box[1] = z;
    if (x > box[2]) box[2] = x;
    if (z > box[3]) box[3] = z;
  }
  return box;
}
function nearLine(u: number, v: number, line: readonly Point[], reach: number): boolean {
  const limit = reach * reach;
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1] as Point,
      b = line[i] as Point;
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    const t = Math.max(
      0,
      Math.min(1, ((u - a[0]) * dx + (v - a[1]) * dz) / (dx * dx + dz * dz || 1)),
    );
    const ex = u - a[0] - t * dx,
      ez = v - a[1] - t * dz;
    if (ex * ex + ez * ez <= limit) return true;
  }
  return false;
}

/** Reads the classification tiles the ground is painted from: see the module notes. */
export class EarthGroundSurface {
  private readonly tiles = new Map<THREE.Object3D, Tile>();
  private readonly grassAt: EarthGroundSurfaceOptions['grassAt'];
  private readonly paveBuiltUp: boolean;
  constructor(options: EarthGroundSurfaceOptions = {}) {
    this.grassAt = options.grassAt;
    this.paveBuiltUp = options.paveBuiltUp ?? true;
  }
  /** Observe the classification (land cover) layer's tiles with this. */
  readonly observer: SemanticTileObserver = {
    added: (object, tile, context) => {
      if (!isFineTile(context, FINE_TILE_SIZE)) return;
      this.tiles.set(object, this.prepare(object, tile, context));
    },
    removed: (object) => {
      this.tiles.delete(object);
    },
  };
  private prepare(
    object: THREE.Object3D,
    tile: TerrainSemanticTile,
    context: Pick<TerrainPyramidTileLayerContext, 'origin' | 'tileSize'>,
  ): Tile {
    const land: Land[] = [];
    for (const feature of orderLandcover(tile.landcover)) {
      if (isLandcoverDesignation(feature)) continue;
      land.push({
        feature,
        ground: landGround(landcoverAppearance(feature)),
        polygons: feature.polygons.map((polygon) => ({
          polygon,
          bounds: boundsOf(polygon.outer),
        })),
      });
    }
    const roads: Road[] = [];
    for (const feature of tile.transportation) {
      if (feature.tunnel === true) continue;
      const kind = transportKind(feature);
      roads.push({
        feature,
        ground: roadGround(feature),
        rank: ROAD_RANK[kind],
        reach: (transportWidth(feature, kind) / 2 + PAVED_BESIDE[kind]) / context.tileSize,
        lines: feature.lines.map((line) => ({ line, bounds: boundsOf(line) })),
      });
    }
    // Unmapped ground is open ground, which paves over too, so every tile keeps its coverage: a
    // 16 x 16 grid, worked out once here rather than holding the tile's buildings.
    const coverage = this.paveBuiltUp ? terrainUrbanGroundCoverage(tile) : undefined;
    return {
      object,
      origin: context.origin,
      tileSize: context.tileSize,
      land,
      roads,
      coverage,
    };
  }
  /** Whether built-up ground paves over this feature's ground, as the painter does. */
  private paves(feature: TerrainLandcoverFeature): boolean {
    if (feature.cultivation !== undefined) return false;
    const appearance = landcoverAppearance(feature);
    return (
      URBAN_CLASSES.has(appearance) ||
      (feature.evidence === 'classified' && URBAN_CLASSIFIED.has(appearance))
    );
  }
  /**
   * The vehicle surface name of the ground at X/Z, or undefined where no fine classification
   * tile is shown there yet (pavement to the kernel).
   */
  at(x: number, z: number): string | undefined {
    // The finest tile shown at the point: the one whose ground is painted there.
    let best: Tile | undefined;
    for (const tile of this.tiles.values()) {
      const [ox, oz] = tile.origin;
      if (x < ox || z < oz || x > ox + tile.tileSize || z > oz + tile.tileSize) continue;
      if (best !== undefined && tile.tileSize >= best.tileSize) continue;
      let visible = tile.object.parent !== null;
      for (let p: THREE.Object3D | null = tile.object; p !== null && visible; p = p.parent)
        if (!p.visible) visible = false;
      if (visible) best = tile;
    }
    if (best === undefined) return undefined;
    const u = (x - best.origin[0]) / best.tileSize,
      v = (z - best.origin[1]) / best.tileSize;
    let road: Road | undefined;
    for (const candidate of best.roads) {
      if (road !== undefined && candidate.rank <= road.rank) continue;
      const reach = candidate.reach;
      for (const { line, bounds } of candidate.lines) {
        if (
          u < bounds[0] - reach ||
          u > bounds[2] + reach ||
          v < bounds[1] - reach ||
          v > bounds[3] + reach
        )
          continue;
        if (nearLine(u, v, line, reach)) {
          road = candidate;
          break;
        }
      }
    }
    if (road !== undefined) return road.ground;
    let top: Land | undefined;
    for (let i = best.land.length - 1; i >= 0 && top === undefined; i--) {
      const land = best.land[i] as Land;
      for (const { polygon, bounds } of land.polygons)
        if (
          u >= bounds[0] &&
          u <= bounds[2] &&
          v >= bounds[1] &&
          v <= bounds[3] &&
          pointInPolygon([u, v], polygon)
        ) {
          top = land;
          break;
        }
    }
    const ground = top?.ground ?? 'open';
    const paves = top === undefined || this.paves(top.feature);
    const appearance = top !== undefined ? landcoverAppearance(top.feature) : 'open_ground';
    if (
      paves &&
      best.coverage !== undefined &&
      sampleTerrainBuildingCoverage(best.coverage, u, v) >= pavedCoverage(appearance)
    )
      return 'paved';
    if (ground !== 'open' && ground !== 'kept') return ground;
    if (this.grassAt?.(x, z, appearance) === false) return 'dirt';
    return ground === 'kept' ? 'lawn' : 'grass';
  }
  clear(): void {
    this.tiles.clear();
  }
}
