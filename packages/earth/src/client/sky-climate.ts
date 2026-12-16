// A typical sky for a place, season and hour, from a small built-in climate table: no forecast
// service, no network, no host clock. The same place, time and seed always give the same sky, and
// every quantity changes smoothly with time, so a sky never pops (CLOUDS-V2.md, "Regional skies").
//
// A place belongs to one of ten climate classes. Each class has, per season, the share of days of
// six kinds (clear, fair cumulus, broken cumulus, overcast, rain, storm), the chance of a morning
// under a marine stratocumulus layer or in fog, how far cumulus build by mid-afternoon, humidity,
// how often cirrus stand high above, and the usual visibility. A slow "sky index" (four sinusoids
// of 3 to 14 days, their phases from the place and the seed) picks the kind of day; regimes last
// days, as weather does. Through the day cumulus grow from late morning, storms build in the
// afternoon, a marine layer burns off before noon and fog lifts after sunrise. About a third of
// broken days carry altocumulus above their cumulus.
//
// The figures are drafts from general climatology, to be checked against climate normals before
// they are relied on; see CLOUDS-V2.md.
//
// A host that keeps its own run of days (a game's calendar, where each day follows the one before)
// reads the season's shares with `earthSkySeason`, picks each day's kind itself, and hands it to
// `earthTypicalWeather` as `day`: the hours of that kind still come from here (the cumulus, the
// afternoon storm, the morning fog), and the sky changes over in the small hours when the day
// either side is of another kind.

import {
  type CloudType,
  cumulusBaseAltitude,
  type MiddleCloudType,
  type WeatherData,
} from '@bendyline/molen-schema';
import { climateTemperatureC } from './climate';
import { earthPrevailingMeanWind } from './sail-trim';

/** Climate classes, by their skies. */
export type SkyClimateClass =
  | 'tropical-wet'
  | 'tropical-wet-dry'
  | 'trade-wind'
  | 'desert'
  | 'mediterranean'
  | 'humid-subtropical'
  | 'temperate-oceanic'
  | 'continental'
  | 'boreal-polar'
  | 'highland';

/** One season of a class: shares of the six kinds of day and the class's habits. */
interface SeasonSky {
  /** Shares of clear, fair, broken, overcast, rain and storm days (summing to 1). */
  mix: readonly [number, number, number, number, number, number];
  /** Chance of a morning under a marine stratocumulus layer. */
  marine: number;
  /** Chance of a morning in fog. */
  fog: number;
  /** How far cumulus build by mid-afternoon, 0–1. */
  buildup: number;
  /** Mean relative humidity. */
  humidity: number;
  /** How often cirrus stand high above, 0–1. */
  high: number;
  /** Usual visibility, km. */
  visibility: number;
}

const S = (
  mix: SeasonSky['mix'],
  marine: number,
  fog: number,
  buildup: number,
  humidity: number,
  high: number,
  visibility: number,
): SeasonSky => ({ mix, marine, fog, buildup, humidity, high, visibility });

/** Winter, spring, summer, autumn of the hemisphere (drafts from general climatology). */
const CLIMATES: Record<SkyClimateClass, readonly [SeasonSky, SeasonSky, SeasonSky, SeasonSky]> = {
  'temperate-oceanic': [
    S([0.1, 0.05, 0.15, 0.3, 0.38, 0.02], 0.2, 0.15, 0.2, 0.85, 0.3, 12),
    S([0.15, 0.2, 0.25, 0.2, 0.18, 0.02], 0.25, 0.1, 0.5, 0.7, 0.4, 20),
    S([0.35, 0.3, 0.15, 0.1, 0.08, 0.02], 0.35, 0.05, 0.5, 0.6, 0.35, 30),
    S([0.15, 0.1, 0.2, 0.25, 0.28, 0.02], 0.25, 0.2, 0.3, 0.8, 0.3, 15),
  ],
  desert: [
    S([0.6, 0.15, 0.1, 0.08, 0.06, 0.01], 0, 0, 0.2, 0.3, 0.45, 60),
    S([0.65, 0.2, 0.08, 0.04, 0.02, 0.01], 0, 0, 0.3, 0.2, 0.4, 60),
    S([0.5, 0.25, 0.1, 0.02, 0.03, 0.1], 0, 0, 0.8, 0.2, 0.3, 50),
    S([0.65, 0.2, 0.08, 0.04, 0.02, 0.01], 0, 0, 0.3, 0.25, 0.4, 60),
  ],
  mediterranean: [
    S([0.3, 0.15, 0.2, 0.15, 0.18, 0.02], 0.05, 0.1, 0.2, 0.75, 0.35, 20),
    S([0.35, 0.3, 0.15, 0.08, 0.1, 0.02], 0.05, 0.05, 0.5, 0.65, 0.35, 25),
    S([0.7, 0.2, 0.05, 0.02, 0.01, 0.02], 0.1, 0, 0.4, 0.5, 0.2, 30),
    S([0.35, 0.25, 0.15, 0.1, 0.12, 0.03], 0.05, 0.1, 0.4, 0.7, 0.35, 20),
  ],
  'humid-subtropical': [
    S([0.4, 0.2, 0.15, 0.12, 0.12, 0.01], 0, 0.1, 0.3, 0.6, 0.35, 20),
    S([0.25, 0.25, 0.2, 0.12, 0.15, 0.03], 0, 0.05, 0.6, 0.65, 0.35, 20),
    S([0.15, 0.3, 0.25, 0.08, 0.12, 0.1], 0, 0.02, 0.9, 0.75, 0.3, 15),
    S([0.3, 0.3, 0.15, 0.1, 0.12, 0.03], 0, 0.08, 0.5, 0.7, 0.3, 20),
  ],
  'trade-wind': [
    S([0.1, 0.55, 0.25, 0.03, 0.06, 0.01], 0, 0, 0.5, 0.65, 0.2, 40),
    S([0.1, 0.55, 0.25, 0.03, 0.06, 0.01], 0, 0, 0.5, 0.65, 0.2, 40),
    S([0.1, 0.6, 0.22, 0.02, 0.05, 0.01], 0, 0, 0.5, 0.65, 0.2, 40),
    S([0.1, 0.5, 0.27, 0.04, 0.08, 0.01], 0, 0, 0.5, 0.68, 0.2, 40),
  ],
  'tropical-wet-dry': [
    S([0.6, 0.2, 0.08, 0.05, 0.04, 0.03], 0, 0.3, 0.3, 0.6, 0.3, 4),
    S([0.6, 0.2, 0.1, 0.03, 0.02, 0.05], 0, 0, 0.5, 0.35, 0.3, 6),
    S([0.05, 0.15, 0.25, 0.15, 0.25, 0.15], 0, 0, 0.9, 0.8, 0.3, 8),
    S([0.4, 0.3, 0.15, 0.05, 0.05, 0.05], 0, 0.1, 0.6, 0.65, 0.3, 8),
  ],
  'tropical-wet': [
    S([0.05, 0.35, 0.3, 0.05, 0.1, 0.15], 0, 0.05, 1, 0.8, 0.35, 15),
    S([0.05, 0.35, 0.3, 0.05, 0.1, 0.15], 0, 0.05, 1, 0.8, 0.35, 15),
    S([0.05, 0.35, 0.3, 0.05, 0.1, 0.15], 0, 0.05, 1, 0.8, 0.35, 15),
    S([0.05, 0.35, 0.3, 0.05, 0.1, 0.15], 0, 0.05, 1, 0.8, 0.35, 15),
  ],
  continental: [
    S([0.25, 0.1, 0.2, 0.25, 0.18, 0.02], 0, 0.1, 0.2, 0.75, 0.3, 20),
    S([0.25, 0.25, 0.2, 0.12, 0.15, 0.03], 0, 0.05, 0.6, 0.6, 0.35, 25),
    S([0.3, 0.3, 0.2, 0.05, 0.07, 0.08], 0, 0.02, 0.8, 0.6, 0.35, 25),
    S([0.3, 0.2, 0.2, 0.15, 0.13, 0.02], 0, 0.1, 0.4, 0.7, 0.3, 20),
  ],
  'boreal-polar': [
    S([0.2, 0.05, 0.2, 0.35, 0.2, 0], 0, 0.1, 0.1, 0.8, 0.25, 15),
    S([0.25, 0.2, 0.2, 0.2, 0.15, 0], 0, 0.05, 0.4, 0.7, 0.3, 25),
    S([0.2, 0.3, 0.25, 0.12, 0.12, 0.01], 0, 0.05, 0.6, 0.7, 0.3, 25),
    S([0.15, 0.1, 0.2, 0.3, 0.25, 0], 0, 0.1, 0.2, 0.8, 0.25, 15),
  ],
  highland: [
    S([0.35, 0.15, 0.2, 0.15, 0.13, 0.02], 0, 0.1, 0.4, 0.6, 0.35, 40),
    S([0.25, 0.25, 0.25, 0.1, 0.1, 0.05], 0, 0.05, 0.8, 0.55, 0.35, 40),
    S([0.2, 0.25, 0.25, 0.05, 0.1, 0.15], 0, 0.05, 1, 0.55, 0.3, 40),
    S([0.35, 0.25, 0.2, 0.08, 0.1, 0.02], 0, 0.1, 0.5, 0.55, 0.35, 40),
  ],
};

/** WGS84 boxes [west, south, east, north] for classes latitude alone does not give. */
const BOXES: readonly { box: [number, number, number, number]; climate: SkyClimateClass }[] = [
  { box: [-161, 18, -154, 23], climate: 'trade-wind' },
  { box: [-121, 30, -108, 38], climate: 'desert' },
  { box: [-17, 15, 60, 32], climate: 'desert' },
  { box: [115, -32, 145, -20], climate: 'desert' },
  { box: [-125, 32, -117, 40], climate: 'mediterranean' },
  { box: [-10, 30, 40, 42], climate: 'mediterranean' },
  { box: [-11, 42, 16, 72], climate: 'temperate-oceanic' },
  { box: [-135, 40, -121.5, 60], climate: 'temperate-oceanic' },
  { box: [165, -48, 179, -34], climate: 'temperate-oceanic' },
  { box: [100, 22, 145, 40], climate: 'humid-subtropical' },
  { box: [-100, 25, -75, 38], climate: 'humid-subtropical' },
  { box: [145, -39, 154, -25], climate: 'humid-subtropical' },
  { box: [68, 8, 90, 30], climate: 'tropical-wet-dry' },
];

/** Where a place is, for its climate class. */
export interface SkyClimatePlace {
  latitude: number;
  longitude: number;
  /** Ground height above sea level, m: high ground has its own skies. */
  elevationM?: number;
}

/** The climate class of a place, from latitude, a few regional boxes and its height. */
export function earthSkyClimate(place: SkyClimatePlace): SkyClimateClass {
  const lat = Math.max(-90, Math.min(90, place.latitude));
  const lon = ((((place.longitude + 180) % 360) + 360) % 360) - 180;
  if (Math.abs(lat) >= 60) return 'boreal-polar';
  if ((place.elevationM ?? 0) > 1500) return 'highland';
  for (const { box, climate } of BOXES)
    if (lat >= box[1] && lat < box[3] && lon >= box[0] && lon < box[2]) return climate;
  if (Math.abs(lat) < 12) return 'tropical-wet';
  if (Math.abs(lat) < 23) return 'tropical-wet-dry';
  return 'continental';
}

const clamp = (x: number, lo = 0, hi = 1): number => Math.max(lo, Math.min(hi, x));
function smooth(a: number, b: number, x: number): number {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
function hash(a: number, b: number, c: number): number {
  let h =
    Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b, 0xc2b2ae35) ^ Math.imul(c, 0x27d4eb2f);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
/** The standard normal distribution function (Abramowitz and Stegun 26.2.17). */
function normal(x: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(x));
  const d = 0.3989423 * Math.exp((-x * x) / 2);
  const p =
    d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return x > 0 ? 1 - p : p;
}

/**
 * Share of broken-cumulus days with an altocumulus layer above them. Altocumulus are common, but a
 * sky strewn with their small puffs read as too frequent when every broken day had them (owner,
 * 2026-12-16), so about a third of those days keep them.
 */
const ALTOCUMULUS_SHARE = 0.35;

const DAY_MS = 86_400_000;
const PERIODS = [3.1, 5.3, 8.7, 13.9] as const;
const WEIGHTS = [0.4, 0.3, 0.2, 0.1] as const;
const SPREAD = Math.sqrt(WEIGHTS.reduce((sum, w) => sum + (w * w) / 2, 0));

/** A slow index 0–1 over days, its phases from the place's 5° cell, the seed and `salt`. */
function skyIndex(days: number, cellX: number, cellY: number, seed: number, salt: number): number {
  let s = 0;
  PERIODS.forEach((period, i) => {
    const phase = hash(cellX * 31 + i + salt * 7, cellY, seed) * 2 * Math.PI;
    s += (WEIGHTS[i] as number) * Math.sin((2 * Math.PI * days) / period + phase);
  });
  return normal(s / SPREAD);
}

/** The season blend at a time: weights of winter, spring, summer, autumn for the hemisphere. */
function seasonWeights(utcMs: number, latitude: number): [number, number, number, number] {
  const year = (((utcMs / DAY_MS / 365.2425) % 1) + 1) % 1;
  // Mid-January, -April, -July, -October; six months later in the south.
  const shift = latitude >= 0 ? 0 : 0.5;
  const weights = [0.04, 0.29, 0.54, 0.79].map((center) => {
    const d = Math.abs(((((year - center - shift) % 1) + 1.5) % 1) - 0.5);
    return Math.max(0, Math.cos(Math.min(Math.PI / 2, (d / 0.25) * (Math.PI / 2))));
  });
  const total = weights.reduce((sum, w) => sum + w, 0) || 1;
  return weights.map((w) => w / total) as [number, number, number, number];
}

function blendSeasons(climate: SkyClimateClass, weights: readonly number[]): SeasonSky {
  const seasons = CLIMATES[climate];
  const at = (pick: (s: SeasonSky) => number): number =>
    seasons.reduce((sum, season, i) => sum + pick(season) * (weights[i] ?? 0), 0);
  return {
    mix: [0, 1, 2, 3, 4, 5].map((k) =>
      at((s) => s.mix[k] as number),
    ) as unknown as SeasonSky['mix'],
    marine: at((s) => s.marine),
    fog: at((s) => s.fog),
    buildup: at((s) => s.buildup),
    humidity: at((s) => s.humidity),
    high: at((s) => s.high),
    visibility: at((s) => s.visibility),
  };
}

/** The kinds of day a season shares out, from the clearest to the stormiest. */
export type EarthDayKind = 'clear' | 'fair' | 'broken' | 'overcast' | 'rain' | 'storm';

/** The kinds of day, in the order of a season's mix. */
const KINDS = ['clear', 'fair', 'broken', 'overcast', 'rain', 'storm'] as const;

/** Every kind of day, from the clearest to the stormiest (the order of a season's shares). */
export const EARTH_DAY_KINDS: readonly EarthDayKind[] = KINDS;

/** A host's own kind of day for `earthTypicalWeather` (`day`). */
export interface EarthTypicalDay {
  /** The kind of the local day the sky's time falls in. */
  kind: EarthDayKind;
  /**
   * The kind of the day before. When it differs, this day's cloud grows from a clear sky over the
   * first two hours after local midnight.
   */
  previous?: EarthDayKind;
  /** The kind of the day after. When it differs, this day's cloud goes over the last two hours. */
  next?: EarthDayKind;
}

/** Options for a typical sky. */
export interface TypicalWeatherOptions extends SkyClimatePlace {
  /** The sky's time, UTC milliseconds. */
  utcMs: number;
  /** Varies the run of days and the cloud pattern; default 1. */
  seed?: number;
  /** Overrides the class `earthSkyClimate` would pick. */
  climate?: SkyClimateClass;
  /**
   * The host's kind of day in place of the climate's own run of days. The local day is the one
   * `Math.floor(utcMs / 86_400_000 + longitude / 360)` numbers (local mean solar time).
   */
  day?: EarthTypicalDay;
}

/** A place's season: its climate class and the share of each kind of day there now. */
export interface EarthSkySeason {
  climate: SkyClimateClass;
  /** Shares of each kind of day, summing to 1, blended across the seasons either side. */
  days: Readonly<Record<EarthDayKind, number>>;
}

/**
 * The season at a place and time as shares of the six kinds of day: Seattle's winter is mostly
 * overcast and rain, a desert's mostly clear. For a host that picks its own run of days (each
 * following the last) and hands each to `earthTypicalWeather` as `day`.
 */
export function earthSkySeason(
  options: SkyClimatePlace & { utcMs: number; climate?: SkyClimateClass },
): EarthSkySeason {
  const climate = options.climate ?? earthSkyClimate(options);
  const season = blendSeasons(climate, seasonWeights(options.utcMs, options.latitude));
  const total = season.mix.reduce((sum, share) => sum + share, 0) || 1;
  const days = {} as Record<EarthDayKind, number>;
  KINDS.forEach((kind, k) => {
    days[kind] = (season.mix[k] as number) / total;
  });
  return { climate, days };
}

/**
 * A typical sky for a place and time: deterministic in place, time and seed, and smooth in time.
 * A cloud genus changes only while its cover is near zero; cover changes by at most about 1.5% a
 * minute of sky time. The wind is the latitude's prevailing mean, the same at every hour, so a host
 * that asks again as its clock runs moves no cloud. Cloud bases stand on `elevationM`: a host
 * following a traveller should hand it a ground that changes slowly, not every hill beneath them.
 */
export function earthTypicalWeather(options: TypicalWeatherOptions): WeatherData {
  const { latitude, longitude, utcMs } = options;
  const seed = options.seed ?? 1;
  const ground = Math.max(0, options.elevationM ?? 0);
  const climate = options.climate ?? earthSkyClimate(options);
  const season = blendSeasons(climate, seasonWeights(utcMs, latitude));
  const days = utcMs / DAY_MS;
  const cellX = Math.floor((longitude + 180) / 5);
  const cellY = Math.floor((latitude + 90) / 5);
  const hour = (((utcMs / 3_600_000 + longitude / 15) % 24) + 24) % 24;
  const day = Math.floor(days + longitude / 360);

  // The kind of day: where the sky index falls in the season's mix. Near a boundary the cover
  // fades to nothing, so the next kind's cloud grows from a clear sky.
  let kind: EarthDayKind = 'clear';
  let fade = 1;
  if (options.day !== undefined) {
    // The host's day: its cloud grows after midnight from a day of another kind, and goes before
    // midnight into one.
    kind = options.day.kind;
    const { previous, next } = options.day;
    const into = previous !== undefined && previous !== kind ? smooth(0, 2, hour) : 1;
    const out = next !== undefined && next !== kind ? 1 - smooth(22, 24, hour) : 1;
    fade = Math.min(into, out);
  } else {
    const index = skyIndex(days, cellX, cellY, seed, 0);
    let below = 0;
    let edge = 1;
    for (let k = 0; k < KINDS.length; k++) {
      const share = season.mix[k] as number;
      if (index < below + share || k === KINDS.length - 1) {
        kind = KINDS[k] as EarthDayKind;
        edge = Math.min(index - below, below + share - index);
        break;
      }
      below += share;
    }
    // About an hour or two to clear or form, as the index crosses the zone.
    fade = smooth(0, 0.1, edge);
  }

  // The air: temperature by season and hour, humidity highest before dawn.
  const temperatureC = climateTemperatureC({
    latitude,
    longitude,
    utcMs,
    solarHour: hour,
    elevationM: ground,
  });
  const wet = kind === 'rain' ? 0.2 : kind === 'overcast' ? 0.1 : 0;
  const humidity = clamp(
    season.humidity + wet + 0.15 * Math.cos((2 * Math.PI * (hour - 5)) / 24),
    0.1,
    1,
  );
  const atmosphere = {
    temperatureK: 273.15 + temperatureC,
    relativeHumidity: humidity,
    referenceAltitude: ground,
    // The prevailing wind's mean, steady: the clouds drift on it. (The breeze a view sails by
    // veers by minutes; as a weather's wind, re-sent every few seconds, it moved the whole sky.)
    windVelocity: earthPrevailingMeanWind(latitude),
  };

  // Cumulus grow from late morning to mid-afternoon and are gone after sunset.
  const growth = smooth(9.5, 14, hour) * (1 - smooth(17, 19.5, hour));
  const buildup = season.buildup * growth;
  // Mornings under a marine layer (burning off between 09:30 and 13:30) or in fog (lifting
  // one to three and a half hours after sunrise).
  const marineDay = hash(day, cellX * 7 + 1, seed) < season.marine;
  const burnOff = 9.5 + 4 * hash(day, cellX * 7 + 2, seed);
  // Both form in the small hours and are gone by midnight, so a new day's draw never pops.
  const marine = marineDay ? smooth(1, 3.5, hour) * (1 - smooth(burnOff, burnOff + 2.5, hour)) : 0;
  const fogDay = hash(day, cellX * 7 + 3, seed) < season.fog;
  const lift = 7 + 2.5 * hash(day, cellX * 7 + 4, seed);
  const fog = fogDay ? smooth(2, 4, hour) * (1 - smooth(lift, lift + 2.5, hour)) : 0;

  const base = (): number =>
    Math.round(
      cumulusBaseAltitude({ atmosphere: { ...atmosphere, relativeHumidity: humidity } }, ground),
    );
  let clouds: NonNullable<WeatherData['clouds']> = {};
  let precipitation: WeatherData['precipitation'];
  let visibility = season.visibility * 1000;
  let convection = 0;
  const main = (
    type: CloudType,
    coverage: number,
    baseAltitude: number,
    thickness: number,
    extra: object = {},
  ): void => {
    clouds = { type, coverage: clamp(coverage * fade), baseAltitude, thickness, ...extra };
  };
  // Under a marine layer the cumulus wait for it to burn off.
  const sunAfterMarine = marineDay ? smooth(burnOff + 2.6, burnOff + 4, hour) : 1;
  switch (kind) {
    case 'fair':
      main('cumulus', 0.3 * buildup * sunAfterMarine, base(), 300 + 900 * buildup, {
        density: 0.55,
        scale: 24000,
      });
      convection = 0.6;
      break;
    case 'broken': {
      main(
        'cumulus',
        (0.25 + 0.3 * buildup) * sunAfterMarine * smooth(7, 10, hour) * (1 - smooth(19, 22, hour)),
        base(),
        500 + 1500 * buildup,
        { scale: 20000 },
      );
      // Altocumulus on some broken days, by a slow index of their own. The layer fades through
      // nothing as that index crosses the share, as the day's cloud does at a change of kind.
      const index = skyIndex(days, cellX, cellY, seed, 2);
      clouds.middle = {
        type: 'altocumulus',
        coverage: 0.3 * fade * smooth(0, 0.1, ALTOCUMULUS_SHARE - index),
      };
      convection = 0.6;
      break;
    }
    case 'overcast':
      main('stratocumulus', 0.97, ground + 700, 450, { density: 0.85 });
      visibility = Math.min(visibility, 14000);
      break;
    case 'rain': {
      main('nimbostratus', 1, ground + 550, 2800, { density: 0.95 });
      clouds.middle = { type: 'altostratus', coverage: fade, baseAltitude: ground + 4200 };
      precipitation = { kind: temperatureC < 1 ? 'snow' : 'rain', intensity: 0.6 * fade };
      visibility = temperatureC < 1 ? 1500 : 5000;
      break;
    }
    case 'storm': {
      const storm = smooth(11, 15, hour) * (1 - smooth(20.5, 23.5, hour));
      main('cumulonimbus', 0.45 * storm, base(), 9000, { density: 0.95, scale: 30000 });
      precipitation = { kind: 'rain', intensity: 0.8 * smooth(13, 16, hour) * storm * fade };
      visibility = Math.min(visibility, 10000);
      convection = 0.6;
      break;
    }
    default:
      break;
  }
  // A marine layer takes the place of the day's own low cloud while it lasts.
  // (The cumulus wait until it is gone, so the two never share the sky.)
  if (marine > 0.001 && (kind === 'clear' || kind === 'fair' || kind === 'broken')) {
    const coverage = clamp(marine) * 0.98 * fade;
    if (coverage > 0.001)
      clouds = {
        ...clouds,
        type: 'stratocumulus',
        coverage,
        baseAltitude: ground + 400,
        thickness: 350,
        density: 0.8,
      };
  }
  // Cirrus stand high above on some days, over all but the deepest rain.
  const cirrus = skyIndex(days, cellX, cellY, seed, 1) < season.high;
  if (cirrus && kind !== 'rain' && kind !== 'storm')
    clouds.high = { type: 'cirrus', coverage: 0.3, baseAltitude: ground + 9000 };
  if (kind === 'storm') clouds.high = { type: 'cirrostratus', coverage: 0.4, baseAltitude: 10500 };
  if (clouds.middle && clouds.middle.coverage <= 0) delete clouds.middle;
  if (clouds.high && clouds.high.coverage <= 0) delete clouds.high;
  const weather: WeatherData = {
    atmosphere,
    wind: { shear: 0.16, turbulence: 0.2, gusts: 0.3, terrain: 0.6, convection },
    visibility: fog > 0 ? Math.max(300, visibility * (1 - fog) + 300 * fog) : visibility,
    clouds,
    seed: Math.floor(hash(cellX, cellY, seed) * 4294967295),
  };
  if (fog > 0.01) weather.fogTop = ground + 150;
  if (precipitation && (precipitation.intensity ?? 0) > 0.001)
    weather.precipitation = precipitation;
  return weather;
}

/** The genera a middle layer may take here, for hosts that edit a typical sky. */
export const TYPICAL_MIDDLE: readonly MiddleCloudType[] = ['altocumulus', 'altostratus'];
