import { z } from 'zod';

const finite = z.number().finite();
const fraction = finite.min(0).max(1);
const vector = z.array(finite).length(3) as unknown as z.ZodType<[number, number, number]>;

/**
 * Cloud genera of the main layer, drawn as a volume: separate fair-weather heaps, a lumpy closed
 * layer, a flat grey sheet, a deep dark rain layer, and towering storm cells with anvil tops.
 */
export type CloudType = 'cumulus' | 'stratocumulus' | 'stratus' | 'nimbostratus' | 'cumulonimbus';
/** Genera of the middle layer: fields of small puffs, or an even grey sheet. */
export type MiddleCloudType = 'altocumulus' | 'altostratus';
/** Genera of the high layer: wind-combed fibres, fine ripples, or a thin veil with a halo. */
export type HighCloudType = 'cirrus' | 'cirrocumulus' | 'cirrostratus';

/** A middle or high layer of cloud, drawn as a shaded sheet. */
export type CloudSheetData<T extends string> = {
  type: T;
  coverage: number;
  density?: number;
  baseAltitude?: number;
  thickness?: number;
  scale?: number;
  virga?: number;
};

/** Independent atmospheric, cloud and precipitation parameters, in SI units. */
export type WeatherData = {
  atmosphere?: {
    model?: 'standard' | 'isothermal';
    moistAir?: boolean;
    temperatureK?: number;
    pressurePa?: number;
    relativeHumidity?: number;
    windVelocity?: [number, number, number];
    referenceAltitude?: number;
    gasConstant?: number;
  };
  visibility?: number;
  fogTop?: number;
  clouds?: {
    coverage?: number;
    density?: number;
    baseAltitude?: number;
    thickness?: number;
    scale?: number;
    type?: CloudType;
    virga?: number;
    caps?: number;
    cirrus?: number;
    cirrusAltitude?: number;
    middle?: CloudSheetData<MiddleCloudType>;
    high?: CloudSheetData<HighCloudType>;
  };
  precipitation?: { kind?: 'none' | 'rain' | 'snow'; intensity?: number };
  wind?: {
    referenceHeight?: number;
    shear?: number;
    turbulence?: number;
    gusts?: number;
    terrain?: number;
    convection?: number;
  };
  snowCover?: {
    level: number;
    transition?: number;
    depth?: number;
    depthGain?: number;
    maxDepth?: number;
  };
  seed?: number;
};

/** Snow lying on the ground above a snow line; see `snowCoverAt`. */
export type SnowCoverData = NonNullable<WeatherData['snowCover']>;

/** A middle or high layer's schema; the descriptions name its level's genera and defaults. */
function cloudSheet<T extends string>(
  types: readonly [T, ...T[]],
  typeDescription: string,
  baseDescription: string,
  thicknessDescription: string,
  scaleDescription: string,
) {
  return z.strictObject({
    type: z.enum(types).describe(typeDescription),
    coverage: fraction.describe('Share of the sky the layer covers, 0–1.'),
    density: fraction
      .optional()
      .describe('Optical density 0–1; default 0.6 (altocumulus, altostratus 0.7, high 0.5).'),
    baseAltitude: finite.optional().describe(baseDescription),
    thickness: finite.positive().optional().describe(thicknessDescription),
    scale: finite.positive().optional().describe(scaleDescription),
    virga: fraction.optional().describe('Fall streaks under the layer, 0–1, default 0.'),
  });
}

/** Data-only weather shared by headless simulation, scripts and rendering. */
export const weatherSchema: z.ZodType<WeatherData> = z.strictObject({
  atmosphere: z
    .strictObject({
      model: z
        .enum(['standard', 'isothermal'])
        .optional()
        .describe(
          'Standard layered Earth lapse rates (default), or a uniform-temperature isothermal atmosphere.',
        ),
      moistAir: z
        .boolean()
        .optional()
        .describe(
          'Apply water-vapor ideal-gas density correction. Default false (dry reference air).',
        ),
      temperatureK: finite
        .positive()
        .optional()
        .describe('Temperature at referenceAltitude in kelvin; default 288.15 (15 °C).'),
      pressurePa: finite
        .nonnegative()
        .optional()
        .describe(
          'Absolute barometric pressure at referenceAltitude in pascals; default 101325. Zero permits vacuum.',
        ),
      relativeHumidity: fraction
        .optional()
        .describe(
          'Relative humidity 0–1, default 0.5. Stored independently; does not select precipitation.',
        ),
      windVelocity: vector
        .optional()
        .describe(
          'Air velocity [x,y,z] in world meters/second; default [0,0,0]. This is a velocity, not a meteorological FROM bearing.',
        ),
      referenceAltitude: finite
        .optional()
        .describe('World Y in meters where temperature and pressure apply; default 0.'),
      gasConstant: finite
        .positive()
        .optional()
        .describe(
          'Specific gas constant in J/(kg·K); default 287.05 for dry Earth air. Supports other atmospheres.',
        ),
    })
    .optional()
    .describe('Physical atmospheric state; independent of the visual weather profile.'),
  visibility: finite
    .positive()
    .optional()
    .describe(
      'Visual distance in meters; default 50000. Independent of clouds and precipitation. Renderer also respects a nearer authored fog limit.',
    ),
  fogTop: finite
    .optional()
    .describe(
      'Absolute world Y in meters where `visibility` ends: air below it has that visibility and air above it is clear, so fog fills valleys and lies on water while higher ground stands clear. Default: no top (visibility applies at every height).',
    ),
  clouds: z
    .strictObject({
      coverage: fraction
        .optional()
        .describe(
          'Sky coverage 0–1, default 0: the share of the sky the layer covers; 1 closes it.',
        ),
      density: fraction
        .optional()
        .describe('Cloud optical density 0–1, default 0.65; independent of coverage.'),
      baseAltitude: finite
        .optional()
        .describe('Cloud base at absolute world Y in meters, default 1800.'),
      thickness: finite
        .positive()
        .optional()
        .describe('Depth of the layer from base to top in meters, default 600.'),
      scale: finite
        .positive()
        .optional()
        .describe('Horizontal cloud-pattern repeat size in meters, default 16000.'),
      type: z
        .enum(['cumulus', 'stratocumulus', 'stratus', 'nimbostratus', 'cumulonimbus'])
        .optional()
        .describe(
          'Cloud type of the main layer, default cumulus: separate heaps; stratocumulus a lumpy closed layer; stratus a flat sheet; nimbostratus a deep, dark rain layer; cumulonimbus towering storm cells (give the last two a thick layer).',
        ),
      virga: fraction
        .optional()
        .describe(
          'Fall streaks under the main layer, 0–1, default 0: rain or snow that evaporates before the ground (or reaches it, under cells while `precipitation` falls). Drawn only.',
        ),
      caps: fraction
        .optional()
        .describe(
          'Lens-shaped cap clouds standing over the high peaks a host names, 0–1, default 0. They do not drift with the wind; without named peaks nothing is drawn.',
        ),
      cirrus: fraction
        .optional()
        .describe(
          'Coverage 0–1 of a plain cirrus layer, default 0: the short form of `high` with type cirrus. Give one or the other.',
        ),
      cirrusAltitude: finite
        .optional()
        .describe('Base of the `cirrus` short form at absolute world Y in meters, default 9000.'),
      middle: cloudSheet(
        ['altocumulus', 'altostratus'],
        'altocumulus: rows or fields of small white and grey puffs with sky between; altostratus: an even grey-blue sheet that shows the sun as through ground glass.',
        'Layer base at absolute world Y in meters, default 4000.',
        'Depth in meters; default 300 for altocumulus, 1500 for altostratus. Sets how much light the layer takes and how far one sees inside it.',
        'Horizontal pattern repeat size in meters, default 16000.',
      )
        .optional()
        .describe(
          'One middle-level layer, drawn as a shaded sheet. Independent of the main layer.',
        ),
      high: cloudSheet(
        ['cirrus', 'cirrocumulus', 'cirrostratus'],
        'cirrus: detached wind-combed fibres; cirrocumulus: a field of fine ripples; cirrostratus: a thin veil that rings the sun with a halo.',
        'Layer base at absolute world Y in meters, default 9000.',
        'Depth in meters; default 1000 for cirrus, 200 for cirrocumulus, 1500 for cirrostratus.',
        'Horizontal pattern repeat size in meters, default 25600.',
      )
        .optional()
        .describe(
          'One high layer, drawn as a shaded sheet. `cirrus` and `cirrusAltitude` are its short form for plain cirrus: give one or the other.',
        ),
    })
    .refine((clouds) => !(clouds.high !== undefined && (clouds.cirrus ?? 0) > 0), {
      message: 'Give either clouds.high or clouds.cirrus (its short form), not both',
      path: ['cirrus'],
    })
    .optional()
    .describe(
      'World-anchored, wind-advected clouds: a main volumetric layer of one type, and optional middle and high layers. Does not imply precipitation.',
    ),
  precipitation: z
    .strictObject({
      kind: z
        .enum(['none', 'rain', 'snow'])
        .optional()
        .describe(
          'Explicit precipitation phase, default none. Temperature never silently overrides it.',
        ),
      intensity: fraction
        .optional()
        .describe('Visual precipitation intensity 0–1, default 0. Not a calibrated rainfall rate.'),
    })
    .optional()
    .describe('Precipitation independent of cloud coverage and visibility.'),
  wind: z
    .strictObject({
      referenceHeight: finite
        .positive()
        .optional()
        .describe(
          'Height above ground in meters where atmosphere.windVelocity is measured; default 10.',
        ),
      shear: finite
        .min(0)
        .max(1)
        .optional()
        .describe(
          'Power-law exponent of mean wind speed with height above ground, up to 600 m; default 0 (uniform). About 0.14 over open country, 0.3 over cities.',
        ),
      turbulence: fraction
        .optional()
        .describe(
          'Turbulence intensity 0–1, default 0: about 0.15 light chop, 0.4 moderate, 0.8 severe. Grows with wind speed and fades above the 1 km boundary layer.',
        ),
      gusts: fraction
        .optional()
        .describe(
          'Gust factor 0–1, default 0: along-wind speed swings as a fraction of the mean wind, advected with it.',
        ),
      terrain: fraction
        .optional()
        .describe(
          'Strength 0–1 of wind deflected by terrain slopes: ridge lift upwind, sink in the lee. Default 0.',
        ),
      convection: fraction
        .optional()
        .describe(
          'Strength 0–1 of the air in and under cumulus and cumulonimbus: lift beneath each cloud, rough air inside it, gentle sink beside it. Default 0. 1 is the real air: about 2 m/s under a small cumulus, 8 m/s inside a towering one, 15 m/s and more in a storm cell.',
        ),
    })
    .optional()
    .describe(
      'Spatial and temporal structure of the wind around the mean atmosphere.windVelocity. Deterministic from seed and simulation time; consumes no simulation RNG.',
    ),
  snowCover: z
    .strictObject({
      level: finite.describe(
        'Snow line: the absolute world Y in meters where lying snow begins. Ground below it is bare.',
      ),
      transition: finite
        .nonnegative()
        .optional()
        .describe(
          'Height in meters above the snow line over which cover builds from none to complete; default 150. Zero is a hard line.',
        ),
      depth: finite
        .nonnegative()
        .optional()
        .describe(
          'Snow depth in meters where cover becomes complete, at the top of the transition; default 0.15.',
        ),
      depthGain: finite
        .nonnegative()
        .optional()
        .describe('Extra depth in meters for each 1000 m of height above that; default 0.6.'),
      maxDepth: finite
        .nonnegative()
        .optional()
        .describe('Greatest depth in meters at any height; default 1.5.'),
    })
    .optional()
    .describe(
      'Snow lying on the ground above a snow line, independent of whether snow is falling. Absent means bare ground. Slows walkers, bogs wheeled vehicles down and lets runners glide; renderers whiten ground, roofs and foliage above the line.',
    ),
  seed: finite
    .int()
    .min(0)
    .max(4294967295)
    .optional()
    .describe('Stable visual pattern seed, default 1. Does not consume simulation RNG.'),
});

/** A middle or high layer with its defaults filled in. */
export type ResolvedCloudSheet<T extends string> = Required<CloudSheetData<T>>;

/** The clouds with their defaults filled in; see `resolveWeather`. */
export type ResolvedClouds = Required<
  Omit<NonNullable<WeatherData['clouds']>, 'middle' | 'high'>
> & {
  /** Present only while there is a middle layer. */
  middle?: ResolvedCloudSheet<MiddleCloudType>;
  /** Present only while there is a high layer, the `cirrus` short form included. */
  high?: ResolvedCloudSheet<HighCloudType>;
};

export type ResolvedWeather = {
  atmosphere: Required<NonNullable<WeatherData['atmosphere']>>;
  visibility: number;
  /** Present only when visibility has a top. */
  fogTop?: number;
  clouds: ResolvedClouds;
  precipitation: Required<NonNullable<WeatherData['precipitation']>>;
  wind: Required<NonNullable<WeatherData['wind']>>;
  /** Present only while snow lies on the ground. */
  snowCover?: ResolvedSnowCover;
  seed: number;
};

/** Default base, thickness and density of each sheet genus. */
const SHEETS: Record<
  MiddleCloudType | HighCloudType,
  { baseAltitude: number; thickness: number; density: number; scale: number }
> = {
  altocumulus: { baseAltitude: 4000, thickness: 300, density: 0.6, scale: 16000 },
  altostratus: { baseAltitude: 4000, thickness: 1500, density: 0.7, scale: 16000 },
  cirrus: { baseAltitude: 9000, thickness: 1000, density: 0.5, scale: 25600 },
  cirrocumulus: { baseAltitude: 9000, thickness: 200, density: 0.5, scale: 25600 },
  cirrostratus: { baseAltitude: 9000, thickness: 1500, density: 0.5, scale: 25600 },
};

function resolveSheet<T extends MiddleCloudType | HighCloudType>(
  sheet: CloudSheetData<T>,
): ResolvedCloudSheet<T> {
  return { ...SHEETS[sheet.type], virga: 0, ...sheet };
}

export type ResolvedSnowCover = Required<SnowCoverData>;

/** A snow cover with its defaults filled in. */
export function resolveSnowCover(data: SnowCoverData): ResolvedSnowCover {
  return { transition: 150, depth: 0.15, depthGain: 0.6, maxDepth: 1.5, ...data };
}

/** How much of the ground snow covers at a height, and how deep it lies there. */
export interface SnowCoverSample {
  /** Share of the ground covered, 0 (bare) to 1. */
  coverage: number;
  /** Depth in meters; 0 where the ground is bare. */
  depth: number;
}

const BARE_GROUND: SnowCoverSample = { coverage: 0, depth: 0 };

/**
 * Snow on the ground at an absolute world height. Cover builds smoothly from the snow line to
 * complete at the top of the transition, where it is `depth` deep, and deepens by `depthGain` for
 * each 1000 m above that, up to `maxDepth`. Uses only arithmetic, so simulation and rendering
 * agree bit for bit on every platform.
 */
export function snowCoverAt(cover: SnowCoverData | undefined, altitude: number): SnowCoverSample {
  if (cover === undefined || !Number.isFinite(altitude)) return BARE_GROUND;
  const { level, transition, depth, depthGain, maxDepth } = resolveSnowCover(cover);
  const above = altitude - level;
  if (above < 0 || (above === 0 && transition > 0)) return BARE_GROUND;
  const t = transition > 0 ? Math.min(1, above / transition) : 1;
  const coverage = t * t * (3 - 2 * t);
  const extra = (Math.max(0, above - transition) * depthGain) / 1000;
  return { coverage, depth: Math.min(maxDepth, coverage * depth + extra) };
}

/**
 * Share of a person's pace left when wading through lying snow `depth` meters deep: all of it
 * up to boot-sole depth, about 70% at 30 cm, 40% from 60 cm on.
 */
export function snowWalkingPace(depth: number): number {
  const t = Math.min(1, Math.max(0, (depth - 0.03) / 0.57));
  return 1 - 0.6 * t * t * (3 - 2 * t);
}

/**
 * Expand validated weather data without changing or retaining its mutable nested values. The
 * `cirrus` short form becomes the `high` layer, and `cirrus` itself resolves to 0, so resolved
 * weather is valid input that resolves to itself.
 */
export function resolveWeather(data: WeatherData = {}): ResolvedWeather {
  const { middle, high, ...main } = data.clouds ?? {};
  const scale = main.scale ?? 16000;
  const cirrus = main.cirrus ?? 0;
  const highLayer: CloudSheetData<HighCloudType> | undefined =
    high ??
    (cirrus > 0
      ? {
          type: 'cirrus',
          coverage: cirrus,
          baseAltitude: main.cirrusAltitude ?? 9000,
          scale: scale * 1.6,
        }
      : undefined);
  return {
    ...(data.snowCover ? { snowCover: resolveSnowCover(data.snowCover) } : {}),
    ...(data.fogTop !== undefined ? { fogTop: data.fogTop } : {}),
    atmosphere: {
      temperatureK: 288.15,
      model: 'standard',
      moistAir: false,
      pressurePa: 101325,
      relativeHumidity: 0.5,
      referenceAltitude: 0,
      gasConstant: 287.05,
      ...data.atmosphere,
      windVelocity: [...(data.atmosphere?.windVelocity ?? [0, 0, 0])],
    },
    visibility: data.visibility ?? 50000,
    clouds: {
      coverage: 0,
      density: 0.65,
      baseAltitude: 1800,
      thickness: 600,
      scale: 16000,
      type: 'cumulus',
      virga: 0,
      caps: 0,
      cirrusAltitude: 9000,
      ...main,
      cirrus: 0,
      ...(middle ? { middle: resolveSheet(middle) } : {}),
      ...(highLayer ? { high: resolveSheet(highLayer) } : {}),
    },
    precipitation: { kind: 'none', intensity: 0, ...data.precipitation },
    wind: {
      referenceHeight: 10,
      shear: 0,
      turbulence: 0,
      gusts: 0,
      terrain: 0,
      convection: 0,
      ...data.wind,
    },
    seed: data.seed ?? 1,
  };
}

/**
 * The base of cumulus over ground at `surfaceAltitude` (absolute world Y; default the
 * atmosphere's reference altitude), from the air's temperature and humidity there: the lifting
 * condensation level, about 125 m for each kelvin the dew point lies below the temperature. Humid
 * air gives low bases (500-800 m in the tropics), dry air high ones (2-4 km over deserts).
 */
export function cumulusBaseAltitude(weather: WeatherData, surfaceAltitude?: number): number {
  const { atmosphere } = resolveWeather(weather);
  const ground = surfaceAltitude ?? atmosphere.referenceAltitude;
  const temperature = atmosphere.temperatureK - 0.0065 * (ground - atmosphere.referenceAltitude);
  const dry = 1 - Math.max(0.01, Math.min(1, atmosphere.relativeHumidity));
  // Dew-point depression in kelvin: a rational fit to the Magnus formula, within about 9% from
  // 10% to 100% humidity, a little wider in warm air and narrower in cold.
  const scale = temperature / 293.15;
  const depression = ((16 * dry) / (1 - 0.62 * dry)) * scale * scale;
  return ground + 125 * depression;
}

export type WeatherProfile =
  | 'sunny'
  | 'partly-cloudy'
  | 'overcast'
  | 'rain'
  | 'storm'
  | 'snow'
  | 'fog';

/**
 * Presets are starting points, not a mutually exclusive weather model. Returns fresh data. Each
 * sky follows the WMO cloud atlas: real genera at their usual bases and depths, the cumulus bases
 * at the condensation level of the preset's air (`cumulusBaseAltitude`).
 */
export function weatherProfile(profile: WeatherProfile): WeatherData {
  const profiles: Record<WeatherProfile, WeatherData> = {
    sunny: {
      atmosphere: {
        temperatureK: 295.15,
        pressurePa: 102000,
        relativeHumidity: 0.4,
        windVelocity: [2, 0, 1],
      },
      wind: { shear: 0.14, turbulence: 0.2, gusts: 0.25, terrain: 0.6 },
    },
    // Scattered fair-weather cumulus about as deep as they are wide, under thin cirrus.
    'partly-cloudy': {
      atmosphere: {
        temperatureK: 291.15,
        pressurePa: 101500,
        relativeHumidity: 0.55,
        windVelocity: [5, 0, 2],
      },
      wind: { shear: 0.16, turbulence: 0.2, gusts: 0.3, terrain: 0.7, convection: 0.6 },
      clouds: {
        coverage: 0.42,
        density: 0.65,
        type: 'cumulus',
        baseAltitude: 1250,
        thickness: 900,
        high: { type: 'cirrus', coverage: 0.3, baseAltitude: 9500 },
      },
    },
    // A closed stratocumulus deck: low, a few hundred meters deep, lumpy and grey underneath.
    overcast: {
      atmosphere: {
        temperatureK: 286.15,
        pressurePa: 100900,
        relativeHumidity: 0.8,
        windVelocity: [6, 0, 2],
      },
      wind: { shear: 0.2, turbulence: 0.15, gusts: 0.3, terrain: 0.7 },
      clouds: {
        coverage: 1,
        density: 0.85,
        baseAltitude: 800,
        thickness: 400,
        type: 'stratocumulus',
      },
      visibility: 12000,
    },
    // Steady rain falls from nimbostratus: a deep, dark layer, with altostratus above it.
    rain: {
      atmosphere: {
        temperatureK: 282.15,
        pressurePa: 100200,
        relativeHumidity: 0.95,
        windVelocity: [7, 0, 3],
      },
      wind: { shear: 0.22, turbulence: 0.35, gusts: 0.45, terrain: 0.8 },
      clouds: {
        coverage: 1,
        density: 0.95,
        baseAltitude: 600,
        thickness: 3000,
        type: 'nimbostratus',
        middle: { type: 'altostratus', coverage: 1, baseAltitude: 4200, thickness: 2000 },
      },
      precipitation: { kind: 'rain', intensity: 0.7 },
      visibility: 4500,
    },
    // Storm cells towering to the tropopause, their anvils spread as cirrostratus.
    storm: {
      atmosphere: {
        temperatureK: 297.15,
        pressurePa: 100500,
        relativeHumidity: 0.7,
        windVelocity: [9, 0, 4],
      },
      wind: { shear: 0.22, turbulence: 0.55, gusts: 0.6, terrain: 0.8, convection: 0.6 },
      clouds: {
        coverage: 0.5,
        density: 0.95,
        baseAltitude: 750,
        thickness: 10000,
        scale: 30000,
        type: 'cumulonimbus',
        high: { type: 'cirrostratus', coverage: 0.5, baseAltitude: 10500 },
      },
      precipitation: { kind: 'rain', intensity: 0.9 },
      visibility: 9000,
    },
    // Snow falls from nimbostratus too, lower and a little thinner than rain's.
    snow: {
      atmosphere: {
        temperatureK: 270.15,
        pressurePa: 100700,
        relativeHumidity: 0.9,
        windVelocity: [2, 0, 1],
      },
      wind: { shear: 0.2, turbulence: 0.2, gusts: 0.35, terrain: 0.7 },
      clouds: {
        coverage: 1,
        density: 0.8,
        baseAltitude: 500,
        thickness: 2500,
        type: 'nimbostratus',
      },
      precipitation: { kind: 'snow', intensity: 0.65 },
      visibility: 1200,
    },
    // Radiation fog forms under a clear sky in near-calm air: no cloud above it.
    fog: {
      atmosphere: {
        temperatureK: 280.15,
        pressurePa: 101400,
        relativeHumidity: 1,
        windVelocity: [0.3, 0, 0.2],
      },
      wind: { shear: 0.3, turbulence: 0.03, gusts: 0.1, terrain: 0.3 },
      visibility: 450,
    },
  };
  return profiles[profile];
}
