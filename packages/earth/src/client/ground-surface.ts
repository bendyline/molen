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
  keepTerrainFeatures,
  landcoverAppearance,
  orderLandcover,
  sampleTerrainBuildingCoverage,
  TERRAIN_URBAN_GROUND_CLASSES,
  TERRAIN_URBAN_GROUND_CLASSIFIED_CLASSES,
  type TerrainBuildingCoverage,
  type TerrainKeptFeatures,
  type TerrainLandcoverFeature,
  type TerrainPackedLines,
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
  bare_rock: 'dirt',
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

interface Land {
  feature: TerrainLandcoverFeature;
  /** Its place in the tile's kept land cover. */
  index: number;
  ground: string;
}
interface Road {
  /** Its place in the tile's kept roads. */
  index: number;
  ground: string;
  rank: number;
  /** Half the carriageway plus its margin, in tile units. */
  reach: number;
}
interface Tile {
  object: THREE.Object3D;
  origin: readonly [number, number];
  tileSize: number;
  landcover: TerrainKeptFeatures<TerrainLandcoverFeature>;
  transportation: TerrainKeptFeatures<TerrainTransportationFeature>;
  coverage: TerrainBuildingCoverage | undefined;
  /**
   * What its ground is by, worked out when a point of the tile is first asked about: a wheel is
   * on one tile, or two, of the hundred shown.
   */
  read: { land: readonly Land[]; roads: readonly Road[] } | undefined;
}

/** Whether (u, v) is within `reach` of line `i` of `lines`. */
function nearLine(
  u: number,
  v: number,
  lines: TerrainPackedLines,
  i: number,
  reach: number,
): boolean {
  const limit = reach * reach;
  const { points } = lines;
  for (let k = lines.start(i) + 1, end = lines.ends[i] as number; k < end; k++) {
    const au = points[k * 2 - 2] as number,
      av = points[k * 2 - 1] as number;
    const dx = (points[k * 2] as number) - au,
      dz = (points[k * 2 + 1] as number) - av;
    const t = Math.max(0, Math.min(1, ((u - au) * dx + (v - av) * dz) / (dx * dx + dz * dz || 1)));
    const ex = u - au - t * dx,
      ez = v - av - t * dz;
    if (ex * ex + ez * ez <= limit) return true;
  }
  return false;
}

/** Whether (u, v) is in polygon `p` of `kept`: inside its outline and outside every hole. */
function inPolygon(
  u: number,
  v: number,
  { rings, ringEnds }: TerrainKeptFeatures<object>,
  p: number,
): boolean {
  const outer = p === 0 ? 0 : (ringEnds[p - 1] as number);
  if (rings.boundsDistance(outer, u, v) > 0 || !rings.encloses(outer, u, v)) return false;
  for (let hole = outer + 1; hole < (ringEnds[p] as number); hole++)
    if (rings.encloses(hole, u, v)) return false;
  return true;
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
    return {
      object,
      origin: context.origin,
      tileSize: context.tileSize,
      landcover: keepTerrainFeatures(tile.landcover),
      transportation: keepTerrainFeatures(tile.transportation),
      // Unmapped ground is open ground, which paves over too, so every tile keeps its coverage: a
      // 16 x 16 grid, worked out once here rather than holding the tile's buildings.
      coverage: this.paveBuiltUp ? terrainUrbanGroundCoverage(tile) : undefined,
      read: undefined,
    };
  }
  /** The tile's land cover as painted, bottom first, and its roads: see `Tile.read`. */
  private reading(tile: Tile): NonNullable<Tile['read']> {
    if (tile.read !== undefined) return tile.read;
    // In painting order, which their areas decide.
    const features = tile.landcover.features();
    const places = new Map(features.map((feature, index) => [feature, index]));
    const land: Land[] = [];
    for (const feature of orderLandcover(features)) {
      if (isLandcoverDesignation(feature)) continue;
      const index = places.get(feature) as number;
      land.push({
        feature: tile.landcover.records[index] as TerrainLandcoverFeature,
        index,
        ground: landGround(landcoverAppearance(feature)),
      });
    }
    const roads: Road[] = [];
    tile.transportation.records.forEach((feature, index) => {
      if (feature.tunnel === true) return;
      const kind = transportKind(feature);
      roads.push({
        index,
        ground: roadGround(feature),
        rank: ROAD_RANK[kind],
        reach: (transportWidth(feature, kind) / 2 + PAVED_BESIDE[kind]) / tile.tileSize,
      });
    });
    tile.read = { land, roads };
    return tile.read;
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
    const { land, roads } = this.reading(best);
    const { lines, lineEnds } = best.transportation;
    let road: Road | undefined;
    for (const candidate of roads) {
      if (road !== undefined && candidate.rank <= road.rank) continue;
      const { index, reach } = candidate;
      const end = lineEnds[index] as number;
      for (let i = index === 0 ? 0 : (lineEnds[index - 1] as number); i < end; i++) {
        if (lines.boundsDistance(i, u, v) > reach) continue;
        if (nearLine(u, v, lines, i, reach)) {
          road = candidate;
          break;
        }
      }
    }
    if (road !== undefined) return road.ground;
    const { polygonEnds } = best.landcover;
    let top: Land | undefined;
    for (let i = land.length - 1; i >= 0 && top === undefined; i--) {
      const over = land[i] as Land;
      const end = polygonEnds[over.index] as number;
      for (let p = over.index === 0 ? 0 : (polygonEnds[over.index - 1] as number); p < end; p++)
        if (inPolygon(u, v, best.landcover, p)) {
          top = over;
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
