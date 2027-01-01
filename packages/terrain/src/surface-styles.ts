import type { FontLibrary } from '@bendyline/molen-materials/text';
import type { VehicleSpec } from '@bendyline/molen-schema';
import type { TerrainRailElectrification } from './rail-features';
import type { TerrainRoadSignProfile } from './road-sign-styles';
import type { TerrainRouteShieldLibrary } from './route-shields';

/** Data-only surface art direction. The 1910 preset is an interpretation, not historical data. */
export type TerrainSurfaceStyleId = 'modern' | '1910' | 'minimal';

export interface TerrainSurfaceStyle {
  id: string;
  label: string;
  road: string;
  parking: string;
  dirt: string;
  path: string;
  /** Trodden earth of a hiking trail or another footpath surfaced with bare ground (trails.ts);
   * `path` where a style names none. */
  trail?: string;
  plaza: string;
  shoulder: string;
  sidewalk: string;
  curb: string;
  white: string;
  center: string;
  /** Applied to inferred widths; explicitly mapped widths remain authoritative. */
  roadWidthScale: number;
  sidewalkWidth: number;
  unpavedRoads: boolean;
  /**
   * Draw residential back alleys as dirt lanes, where most are unpaved (the desert Southwest of
   * the United States). Alleys are recognized from where they run: map tiles rarely tag a service
   * road as an alley, or its surface. Default false.
   */
  unpavedAlleys?: boolean;
  markings: boolean;
  sidewalks: boolean;
  crossings: boolean;
  streetlights: boolean;
  trafficSignals: boolean;
  /** Physical road signs. Optional on custom styles for source compatibility. */
  roadSigns?: boolean;
  parkingStalls: boolean;
  parkedCars: boolean;
  /**
   * Railway equipment: signals, switch stands, level-crossing signs, lights and gates, lineside
   * signs and overhead catenary. Track beds and rails are drawn regardless. Default true.
   */
  railEquipment?: boolean;
  /**
   * Which tracks carry overhead catenary (see `TerrainRailElectrification`); default `light`:
   * light rail, trams and open-air subways. Regions whose main lines are electrified use `all`.
   */
  railElectrification?: TerrainRailElectrification;
  /**
   * Gauge of the region's heavy-rail network, meters: standard 1.435 by default, 1.067 for
   * Japan's conventional lines, 1.676 for India's. Light rail, trams, subways and lines named as
   * Shinkansen stay standard gauge.
   */
  railGauge?: number;
  /**
   * How far a stretch of paved road or a parking lot may be drawn lighter or darker than `road`
   * or `parking`, in stops either way (0–2): fresh asphalt near black, weathered and patched
   * paving pale. Symmetric in stops, so the median stays the style's color (see
   * `terrainPavingTone`). Default `TERRAIN_PAVING_TONE` (1); 0 draws every stretch one tone.
   */
  pavingTone?: number;
}

/**
 * Asphalt some years old, bleached and polished: L* 52. Read over mapped roads in open aerial
 * photographs (57 square-kilometre tiles of 19 towns in the Netherlands, Germany, Switzerland and
 * Spain, and Qualla's area reviews of six American and two Japanese places), paving stands 10 to
 * 20 L* above the greenery beside it. Until December 2026 it was drawn L* 43, 5 above, and every
 * highway read as newly laid. Antwerp's narrow, shaded streets read darker, as they are in shade.
 */
export const TERRAIN_ASPHALT = '#7b7c7b';

/**
 * Weathered concrete and pavers, L* 64 (a curb 70): a city sidewalk is not much brighter than its
 * street. On open aerial photos of eleven towns in France, the Netherlands, Switzerland and Spain
 * the paving beside 1,500 stretches of street reflected 1.2 to 1.5 times as much light as the road
 * (the brightest quarter of them 1.9); until December 2026 it was drawn with 2.8, near white.
 */
const SIDEWALK = '#9d9b93';
const CURB = '#aeaba1';

const MODERN: Readonly<TerrainSurfaceStyle> = Object.freeze({
  id: 'modern',
  label: 'Modern traffic',
  road: TERRAIN_ASPHALT,
  parking: '#81817f',
  dirt: '#a18a64',
  path: '#a8a293',
  trail: '#8a785c',
  plaza: '#afa89b',
  shoulder: '#857f71',
  sidewalk: SIDEWALK,
  curb: CURB,
  white: '#cdcbbf',
  center: '#c3aa68',
  roadWidthScale: 1,
  sidewalkWidth: 1.8,
  unpavedRoads: false,
  markings: true,
  sidewalks: true,
  crossings: true,
  streetlights: true,
  trafficSignals: true,
  roadSigns: true,
  parkingStalls: true,
  parkedCars: true,
});

export const TERRAIN_SURFACE_STYLES: Readonly<
  Record<TerrainSurfaceStyleId, Readonly<TerrainSurfaceStyle>>
> = Object.freeze({
  modern: MODERN,
  '1910': Object.freeze({
    ...MODERN,
    id: '1910',
    label: 'Circa 1910',
    road: '#a18b68',
    parking: '#ad9875',
    dirt: '#a18b68',
    path: '#bca681',
    trail: '#94805f',
    plaza: '#a49a86',
    shoulder: '#8c8866',
    roadWidthScale: 0.8,
    unpavedRoads: true,
    pavingTone: 0,
    markings: false,
    sidewalks: false,
    crossings: false,
    streetlights: false,
    trafficSignals: false,
    roadSigns: false,
    parkingStalls: false,
    parkedCars: false,
  }),
  minimal: Object.freeze({
    ...MODERN,
    id: 'minimal',
    label: 'Simple surfaces',
    markings: false,
    sidewalks: false,
    crossings: false,
    streetlights: false,
    trafficSignals: false,
    roadSigns: false,
    parkingStalls: false,
    parkedCars: false,
    railEquipment: false,
  }),
});

export interface TerrainSurfaceDetails {
  /** Suppress inferred lamps near mapped ones when a separate mapped-prop layer is active. */
  preferMappedProps?: boolean;
  /** Infer pavement from aisle patterns and bounded service-road courts near nonresidential buildings. Default true. */
  inferParking?: boolean;
  markings?: boolean;
  sidewalks?: boolean;
  crossings?: boolean;
  streetlights?: boolean;
  trafficSignals?: boolean;
  roadSigns?: boolean;
  /** Infer decorative stop controls where no mapped controls exist. Defaults to the sign profile. */
  inferStopSigns?: boolean;
  parkingStalls?: boolean;
  parkedCars?: boolean;
  /** Override the style's railway equipment (signals, crossing gear, signs, catenary). */
  railEquipment?: boolean;
  /** Override the style's railway electrification policy. */
  railElectrification?: TerrainRailElectrification;
  /** Override the style's heavy-rail gauge, meters. */
  railGauge?: number;
  /**
   * How mapped monorail lines are drawn: `bridge` (default) as rail bridges and track beds, as
   * any light railway; `host` leaves them out for a host that draws the guideway beams itself.
   */
  monorails?: 'bridge' | 'host';
  /** Fraction of valid parking bays occupied, [0,1], default 0.7. */
  parkingOccupancy?: number;
  /**
   * Cars parked along one curb of built-up residential streets (curb-parking.ts), where the
   * style parks cars. Default true; false leaves the curbs empty.
   */
  curbParking?: boolean;
  /** Fraction of curbside spaces taken, [0,1], default 0.45; block by block it varies about it. */
  curbParkingOccupancy?: number;
  /**
   * Limit of cars standing in lots per tile, default 4 × maxFixturesPerTile. A tile with more
   * bays taken keeps an even share of them in every lot.
   */
  maxLotCarsPerTile?: number;
  /** Curbside car limit per tile, default 2 × maxFixturesPerTile. */
  maxCurbCarsPerTile?: number;
  /**
   * Whether street trees stand beside these streets (molen-terrain's `planStreetTrees`, planted by
   * worldgen): utility poles, mailboxes and bins keep clear of their sites. Default true.
   */
  streetTrees?: boolean;
  /** Signal, sign and equipment limit per tile, default 160. */
  maxFixturesPerTile?: number;
  /** Separate lamp budget, default 1.5 × maxFixturesPerTile; lamps do not displace parked cars. */
  maxStreetlightsPerTile?: number;
  /** Marking/parking layout work limit per tile, default 16,000. */
  maxDetailElements?: number;
  /** Render details at this many levels below the finest level, default 0. */
  detailLevelsBelowMax?: number;
  /**
   * The vehicles parked cars are drawn from, in order: a kind id and its spec, such as the
   * vehicle types of the `molen.entities` content pack. Omitted or empty, no cars are parked.
   */
  parkedVehicles?: readonly TerrainParkedVehicle[];
  /**
   * Rolling stock that stands in yards and on sidings: rail vehicle types (specs with `rail`),
   * freight cars and locomotives for heavy rail, light-rail cars for light-rail yards. Omitted or
   * empty, the yards stand empty. Drawn when parked cars are.
   */
  railCars?: readonly TerrainParkedVehicle[];
  /** Scales how full yards and sidings are, 0 to about 1.3 (default 1). */
  railCarOccupancy?: number;
}

/** One kind of parked car: the entity type id and the vehicle spec that sizes and seats it. */
export interface TerrainParkedVehicle {
  id: string;
  spec: VehicleSpec;
  /** Relative regional prevalence (default 1); zero excludes a vehicle. */
  weight?: number;
  /** Optional model-specific paint palette. */
  colors?: readonly string[];
}

export interface TerrainSurfaceOptions {
  /** Override regional handedness for road markings, signals and signs together. */
  drivingSide?: 'left' | 'right';
  /** Host-loaded font content, shared by direct rendering and workers. No font means unlettered panels. */
  fonts?: FontLibrary;
  /** Host-loaded vector route artwork, shared with workers once per change. */
  routeShields?: TerrainRouteShieldLibrary;
  /** Face id or semantic role; defaults to the library's highway role. */
  signFont?: string;
  /** Country-specific appearance and conservative stop inference; data-only for workers. */
  signProfile?: Readonly<TerrainRoadSignProfile>;
  style?: TerrainSurfaceStyleId | Readonly<TerrainSurfaceStyle>;
  details?: TerrainSurfaceDetails;
}

export function resolveTerrainSurfaceStyle(
  style: TerrainSurfaceOptions['style'] = 'modern',
  details: TerrainSurfaceDetails = {},
): TerrainSurfaceStyle {
  const source = typeof style === 'string' ? TERRAIN_SURFACE_STYLES[style] : style;
  if (!source) throw new Error(`Unknown terrain surface style: ${String(style)}`);
  const result = { ...source };
  for (const key of [
    'markings',
    'sidewalks',
    'crossings',
    'streetlights',
    'trafficSignals',
    'roadSigns',
    'parkingStalls',
    'parkedCars',
    'railEquipment',
  ] as const) {
    if (details[key] !== undefined) result[key] = details[key];
  }
  if (details.railElectrification !== undefined)
    result.railElectrification = details.railElectrification;
  if (details.railGauge !== undefined) result.railGauge = details.railGauge;
  if (
    result.pavingTone !== undefined &&
    (!Number.isFinite(result.pavingTone) || result.pavingTone < 0 || result.pavingTone > 2)
  )
    throw new Error('pavingTone must be between 0 and 2 stops');
  if (
    result.railGauge !== undefined &&
    (!Number.isFinite(result.railGauge) || result.railGauge < 0.5 || result.railGauge > 2)
  )
    throw new Error('railGauge must be between 0.5 and 2 meters');
  if (
    result.railElectrification !== undefined &&
    !['none', 'light', 'all'].includes(result.railElectrification)
  )
    throw new Error("railElectrification must be 'none', 'light' or 'all'");
  if (
    !Number.isFinite(result.roadWidthScale) ||
    result.roadWidthScale <= 0 ||
    !Number.isFinite(result.sidewalkWidth) ||
    result.sidewalkWidth < 0
  ) {
    throw new Error(
      'Surface widths must be finite; road scale positive and sidewalk width nonnegative',
    );
  }
  for (const key of [
    'maxFixturesPerTile',
    'maxStreetlightsPerTile',
    'maxCurbCarsPerTile',
    'maxLotCarsPerTile',
    'maxDetailElements',
    'detailLevelsBelowMax',
  ] as const) {
    const value = details[key];
    if (value !== undefined && (!Number.isSafeInteger(value) || value < 0)) {
      throw new Error(`${key} must be a nonnegative safe integer`);
    }
  }
  if (
    details.parkingOccupancy !== undefined &&
    (!Number.isFinite(details.parkingOccupancy) ||
      details.parkingOccupancy < 0 ||
      details.parkingOccupancy > 1)
  ) {
    throw new Error('parkingOccupancy must be between 0 and 1');
  }
  if (
    details.curbParkingOccupancy !== undefined &&
    (!Number.isFinite(details.curbParkingOccupancy) ||
      details.curbParkingOccupancy < 0 ||
      details.curbParkingOccupancy > 1)
  ) {
    throw new Error('curbParkingOccupancy must be between 0 and 1');
  }
  return result;
}
