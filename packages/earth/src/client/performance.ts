import type { CloudQuality } from '@bendyline/molen-client';
import type { TerrainPyramidBudget, TerrainQualityPreset } from '@bendyline/molen-terrain/client';
import type { EarthAmbientBudget } from './ambient';

// Adaptive performance tiers for Earth views: explicit work and working-set budgets per level,
// driven by measured frame times (AdaptiveQualityController) rather than device names.

export interface EarthPerformanceTier {
  name: string;
  quality: TerrainQualityPreset;
  resolutionScale: number;
  maxPixels: number;
  objectPixelError: number;
  surfaceScale: number;
  cacheBytes: number;
  terrain: TerrainPyramidBudget;
  /** Ambient life caps: agents, full models, animated figures and activity radius. */
  ambient: EarthAmbientBudget;
  /**
   * Sun shadow map quality: high from Balanced up, medium at Medium, off at the two lowest
   * levels, where the extra shadow pass costs more than it shows.
   */
  shadows: 'off' | 'medium' | 'high';
  /**
   * Cloud ray-marching work (`renderer.setCloudQuality`): low at the two lowest levels, medium
   * through Balanced, then high and ultra, which also cast cloud shadows on the ground.
   */
  clouds: CloudQuality;
  /** Maximum glossy contributions per lamp grid cell and per headlight loop. */
  lampHighlights: number;
  /**
   * What the vehicle in hand reflects (`Renderer.setReflectionSubject`): its own surroundings from
   * Balanced up, where a face of a small cube map every fourth frame while it moves (3-7 ms of
   * main thread beside a P-51 on a busy airfield) fits; the shared sky map alone below.
   */
  reflections: 'sky' | 'surroundings';
  /**
   * Whether the camera lens a host asked for is drawn (`cameraLens`): High and Ultra only. Its
   * finishing pass, and on a canvas with float depth the frame's buffers drawn a second time,
   * cost more than the lower levels have to spare.
   */
  lens: boolean;
  /**
   * Whether the screen effects are drawn on WebGL, and the sun's shadows blur with distance
   * (`EarthViewEffects`): High and Ultra only. The effects are full-screen passes over a frame that
   * must then be drawn off the canvas, and the blur is some forty shadow lookups along an edge.
   */
  screenEffects: boolean;
  /**
   * The forms night light takes (`earthNightBudget`): points of light at every tier, reaching
   * farther from Balanced up and farthest at High and Ultra. Lights step down to a cheaper form;
   * they never go out.
   */
  nightLights: EarthNightLights;
  /**
   * Meters a pixel may span across a rail drawn in 3D before it gives way to the rails the
   * track's ballast draws (`setTerrainPavementRailFootprint`): 0.05 (the head about a pixel and
   * a half) up to Balanced, 0.08 at High and Ultra, which keeps the 3D rails and their polished
   * heads about 60% farther from the camera. A rail's few triangles cost little; it is held to
   * what multisampling draws steadily.
   */
  railFootprint: number;
}

/** The steps of `EarthPerformanceTier.nightLights`, cheapest first. */
export type EarthNightLights = 'glow' | 'spill' | 'full';

/** What a `nightLights` step draws. */
export interface EarthNightBudget {
  /** How far lamps are drawn as points of light, meters (`setNightGlow`). */
  glowReach: number;
  /** Street lamps whose light lands, in the renderer's lamp field (`EarthNightLighting`). */
  lamps: number;
  /** Lit signs whose coloured light lands round them, and how far from the camera, m. */
  accents: number;
  accentReach: number;
}

/** The night light a `nightLights` step draws. */
export function earthNightBudget(step: EarthNightLights): EarthNightBudget {
  if (step === 'full') return { glowReach: 12_000, lamps: 1536, accents: 384, accentReach: 250 };
  if (step === 'spill') return { glowReach: 6_000, lamps: 1024, accents: 128, accentReach: 120 };
  return { glowReach: 3_000, lamps: 1024, accents: 0, accentReach: 0 };
}
const MIB = 1024 * 1024;
const SPECS = [
  ['Minimum', 'economy', 0.5, 450_000, 8, 0.2, 24, 10, 12_000, 16, 17, 2, 1, 64, 96],
  ['Low', 'economy', 0.65, 700_000, 6, 0.35, 32, 7, 24_000, 24, 33, 2, 1, 96, 144],
  ['Medium', 'balanced', 0.8, 1_100_000, 4, 0.5, 48, 5, 40_000, 40, 33, 3, 3, 128, 208],
  ['Balanced', 'balanced', 1, 1_800_000, 2.5, 0.75, 64, 3.5, 60_000, 64, 65, 4, 4, 192, 288],
  // 2560 x 1440 pixels: a 1440p screen at its own, a 4K one at two thirds.
  ['High', 'high', 1, 3_700_000, 2, 1, 96, 2.4, 85_000, 96, 65, 6, 5, 288, 400],
  ['Ultra', 'high', 1.25, 4_000_000, 1.5, 1, 128, 1.75, 110_000, 128, 129, 8, 6, 384, 544],
] as const;

// cars, pedestrians, trains, aircraft, detailed cars, skinned figures, figure radius (m),
// activity radius (m), pose evaluations per frame, animals. Car and pedestrian caps are a third
// of what they were (High drew 320 cars and 40 people), matching the lower spawn density in
// ambient.ts. Trains count consists: a freight is a few locomotives and a score of cars, drawn
// far as instanced stand-ins and in full only near the camera. Animals are wildlife, one skinned
// draw each, with a count of their own: half the pedestrian cap left 4 to 7 of them, the
// nearest often too far to see. From Medium up, more cars are drawn in full, as many as a busy
// street holds within `CAR_MODEL_REACH`: at 8 the cap, not the reach, chose which cars had models.
const AMBIENT = [
  [8, 1, 0, 0, 2, 6, 60, 250, 4, 6],
  [16, 2, 1, 1, 4, 12, 80, 350, 8, 8],
  [32, 4, 2, 1, 10, 20, 100, 450, 12, 12],
  [54, 6, 3, 2, 14, 32, 120, 600, 20, 16],
  [80, 9, 4, 3, 22, 48, 150, 800, 32, 24],
  [108, 13, 6, 4, 30, 64, 180, 1000, 48, 32],
] as const;

/**
 * Meters within which a car takes its full model, by level: traffic (`detailedCarReach`), parked
 * cars in lots (`parkedCarReach`), and cars parked along a curb (`curbCarReach`), of which a street
 * holds hundreds. At 45 m a car coming down the street changed from its box proxy to its model
 * while it still filled a good part of the screen, from a car's own seat or a chase camera, and
 * later still while driving, since a model takes about a second to load; Medium and up make the
 * change farther off. Traffic's models are merged (molen-ambient's
 * car-merge.ts), some 45 draws each and one for the shadow. A parked car can be boarded, so it keeps
 * its model's hundred and twenty meshes, and casts its shadow from some 17 (vehicles.ts,
 * `castInParts`): only Ultra reaches for them past where Balanced does.
 */
const CAR_MODEL_REACH = [45, 45, 70, 90, 120, 160] as const;
const PARKED_CAR_REACH = [45, 45, 45, 45, 45, 100] as const;
const CURB_CAR_REACH = [12, 12, 12, 12, 12, 22] as const;

/**
 * How long an adaptive level must hold once the view has settled (the Earth view holds its level
 * while a view first arrives) before the level is kept for good, ms. The quick defaults calibrate
 * a device within seconds, at the beginning; from then on Auto does not move. Every change swaps
 * resolution, shadows and building detail across the whole view (Low and Medium differ in
 * worldgen quality, so a step regenerates every resident town tile), and what a frame costs
 * follows the place and what else the machine is doing more than the level. Left adapting, a view
 * went down a level after 2.5 s under 50 frames a second and came back after 20 s of headroom, for
 * as long as it ran: over a city the ground under an aircraft gave way to the box shells of a
 * coarser level and was built again, time after time.
 */
export const EARTH_QUALITY_CALIBRATION_MS = 12_000;
/**
 * Controller timing while calibrating: the controller's quick recovery and cooldown, but down
 * only after 2.5 s of overload. Lifting off reveals a whole view at once, and the second of
 * streaming that follows lowered every takeoff a level, then rose again in flight, a rebuild each
 * way. Each step already waits out the cooldown, so a slow device settles as fast.
 */
export const EARTH_CALIBRATION_QUALITY = {
  decreaseDelayMs: 2_500,
} as const;
/**
 * How long a predicted step up (`earthUpgradeCost`) must look affordable before it is taken, ms.
 * Shorter than the controller's own ten seconds: it rests on measured work rather than on frames
 * that merely kept up, and the level a desktop starts at is kept after
 * `EARTH_QUALITY_CALIBRATION_MS`, so one hitch in those seconds still leaves time to look again.
 */
export const EARTH_UPGRADE_DELAY_MS = 5_000;

/** The level Balanced, from which the next one up is predicted (`earthUpgradeCost`). */
const PREDICTED_FROM = 3;
/**
 * What High costs against Balanced, as counted in December 2026 over downtown Seattle (standing on
 * a street, and from 140 and 1,600 m) and midtown Manhattan, everything loaded: a main thread
 * 1.25 to 1.3 times as busy (a third more draws), 1.2 to 2.2 times the triangles, and 1.7 to 2.3
 * times the ground on show in bytes. The GPU follows its pixels for most of a frame
 * (`PIXEL_SHARE`) and the triangles for the rest.
 */
const HIGH_CPU_COST = 1.3;
const HIGH_TRIANGLES = 2;
const HIGH_GROUND = 2;
const PIXEL_SHARE = 0.7;
/**
 * High's screen effects (`screenEffects`), which Balanced has not, as a share of Balanced's frame
 * at the same pixels: some 2.5 ms at High beside a Balanced frame of 6 over a city (M5 Max).
 */
const HIGH_EFFECTS = 0.2;

/**
 * What the level above `level` is expected to cost a view of this size, as multiples of the work
 * measured now (`AdaptiveQualitySample.upgradeCost`). Undefined below Balanced, where a step is
 * small enough to probe. From there up a step doubles the pixels of a large screen and builds every
 * town tile again at the high preset, so Auto takes it only where the frame it predicts still fits:
 * a discrete graphics card, not an integrated one that just keeps up at Balanced. `memoryPressure`
 * is what is on show over the memory budget; ground that would not fit it is not affordable either.
 */
export function earthUpgradeCost(
  level: number,
  view: { width: number; height: number; deviceRatio: number; maxPixelRatio: number },
  memoryPressure: number,
): { cpu: number; gpu: number } | undefined {
  if (level < PREDICTED_FROM) return undefined;
  if (memoryPressure * HIGH_GROUND > 1)
    return { cpu: Number.POSITIVE_INFINITY, gpu: Number.POSITIVE_INFINITY };
  const ratio = (at: number): number =>
    Math.min(view.maxPixelRatio, earthPixelRatio(at, view.width, view.height, view.deviceRatio));
  const pixels = (ratio(level + 1) / ratio(level)) ** 2;
  return {
    cpu: HIGH_CPU_COST,
    gpu: (1 - PIXEL_SHARE) * HIGH_TRIANGLES + (PIXEL_SHARE + HIGH_EFFECTS) * pixels,
  };
}

/** Displayed content over the memory budget for this long gives a level up, ms. */
const MEMORY_OVER_MS = 10_000;
/** Memory pressure past which it takes `MEMORY_URGENT_MS` instead. */
const MEMORY_URGENT_PRESSURE = 1.25;
const MEMORY_URGENT_MS = 2_000;
/**
 * After a step, how long before the budget is judged again, ms: the lower level's replacements
 * have to load before what is on show shrinks (what they replace stays until they arrive).
 */
const MEMORY_REST_MS = 30_000;

/**
 * The one thing that lowers the level an Auto view builds its world at once it is under way: what
 * is on show holding more than the device's memory budget (`earthMemoryBudget`, or a host's), which
 * left alone ends with the tab killed. `sample` takes each frame's length and the stream's
 * displayed bytes over that budget, and answers true when a level should be given up: after ten
 * seconds over the budget without a break, or two seconds a quarter past it. Shorter spells are
 * handovers, when a tile and what replaces it are both on show. The host keeps the lower level
 * for the rest of the session: nothing brings it back, since a level that came back would
 * outgrow the budget again over the same place, and each round is the whole view rebuilt.
 */
export function createEarthMemoryGuard(): {
  sample(frameMs: number, memoryPressure: number): boolean;
  reset(): void;
} {
  let overMs = 0;
  let urgentMs = 0;
  let restMs = 0;
  return {
    sample(frameMs, memoryPressure) {
      if (!(frameMs > 0) || !Number.isFinite(frameMs) || !Number.isFinite(memoryPressure))
        return false;
      // A pause (a hidden tab, a stall) is not a second of anything.
      const elapsed = Math.min(frameMs, 250);
      if (restMs > 0) {
        restMs -= elapsed;
        return false;
      }
      overMs = memoryPressure > 1 ? overMs + elapsed : 0;
      urgentMs = memoryPressure > MEMORY_URGENT_PRESSURE ? urgentMs + elapsed : 0;
      if (overMs < MEMORY_OVER_MS && urgentMs < MEMORY_URGENT_MS) return false;
      overMs = 0;
      urgentMs = 0;
      restMs = MEMORY_REST_MS;
      return true;
    },
    reset() {
      overMs = 0;
      urgentMs = 0;
      restMs = 0;
    },
  };
}

/**
 * Main-thread admission budget for an Earth view (`createViewer`'s `admission`, later
 * `renderer.admission.setLimits`). With frame time to spare, 8 MiB of uploads a frame and, on
 * WebGL, 4 ms of work: each terrain tile and layer passes several admission jobs, and at the
 * renderer's default of 2 MiB a building cell's upload filled a frame, everything behind it waited
 * 30 ms a job on average, and the ground and buildings beneath a jet appeared a second late.
 * Without spare time, the renderer's defaults (2 MiB, and 2 ms on WebGL): a render-bound frame
 * (High detail over a town) lost a sixth of its rate to the larger budget.
 * `createEarthAdmissionGovernor` chooses between them.
 *
 * Either one grows toward the arrival budget (`earthArrivalAdmission`) while work has been
 * waiting longer than `EARTH_BACKLOG_MS` (the queue's `backlog`). The busy budget assumes the
 * view keeps up on it. A P-51 at 290 kt over Seattle at High did not: its frames were always
 * busy, the 2 ms published a quarter of the layers the flight asked for, each job waited 3 s on
 * average (21 s at worst) for each of a layer's several turns, and beyond 2 km no tile had all
 * of its layers on show at any point of the flight. With 4 ms the same flight kept
 * its 30 frames a second and finished four fifths of the ground within 2 km; with 8 ms it
 * finished nearly all of the view at 22 frames a second, drawing three times the triangles.
 */
export function earthAdmission(
  backend: 'auto' | 'webgl' | 'webgpu' | undefined,
  spare: boolean,
): EarthAdmissionLimits {
  return {
    maxBytes: (spare ? 8 : 2) * MIB,
    ...(backend === 'webgl' ? { maxMilliseconds: spare ? 4 : 2 } : {}),
    backlog: { afterMs: EARTH_BACKLOG_MS, ...earthArrivalAdmission(backend) },
  };
}

/**
 * The low-memory profile's main-thread budget, arriving or not: a share of the frame, with no
 * larger budget for an arrival and none for a backlog. Admitted work is where the page makes its
 * garbage, and WebKit's heap grows by what is allocated while a collection runs and does not
 * shrink back: an arrival over Seattle at the arrival budget (8 ms a frame) peaked 130 to 150 MB
 * higher than at 2 ms, for ground that finished a few seconds sooner. The share (12% of the
 * frame: 2 ms at 60 frames a second, to 6 ms at 20 and below) keeps a slow phone from being
 * starved by its own frame rate; the time limit is what matters, not the bytes.
 */
export function earthLowMemoryAdmission(
  _backend: 'auto' | 'webgl' | 'webgpu' | undefined,
  frameMs: number,
): EarthAdmissionLimits {
  const share = Number.isFinite(frameMs) && frameMs > 0 ? frameMs * 0.12 : 2;
  // Half-millisecond steps: the caller sets limits only when the budget changes.
  const milliseconds = Math.round(Math.max(2, Math.min(6, share)) * 2) / 2;
  return {
    maxBytes: 8 * MIB,
    maxMilliseconds: milliseconds,
  };
}

/** A frame's streaming budget for an Earth view: `renderer.admission.setLimits` takes it. */
export interface EarthAdmissionLimits {
  maxBytes: number;
  maxMilliseconds?: number;
  backlog?: { afterMs: number; maxBytes: number; maxMilliseconds?: number };
}

/**
 * How long streamed work waits for a frame before the budget starts to grow, ms; it is at the
 * arrival budget at twice this. A view that keeps up publishes a job within a few frames.
 */
export const EARTH_BACKLOG_MS = 400;

/**
 * Main-thread admission budget while a view arrives (a first mount, a jump): from then until the
 * stream first has nothing left to load (see the Earth view's settling), whatever the frame costs.
 * The governor's busy budget (2 MiB and 2 ms a frame) let one 4-5 ms town job through a frame:
 * over a city, semantic objects, worldgen requests and building assembly each waited a median of
 * 1-14 s in the queue though all of the admitted work came to under a tenth of the time, and the
 * coarse ground stayed for minutes. Arrival trades a few frames a second for that work.
 */
export function earthArrivalAdmission(backend: 'auto' | 'webgl' | 'webgpu' | undefined): {
  maxBytes: number;
  maxMilliseconds?: number;
} {
  return {
    maxBytes: 16 * MIB,
    ...(backend === 'webgl' ? { maxMilliseconds: 8 } : {}),
  };
}

/** Frames a covered view draws: one at least this often (ms); see `EarthView.setCovered`. */
export const EARTH_COVERED_FRAME_MS = 250;

/**
 * The main-thread budget of a view its host has covered (`EarthView.setCovered`): nobody sees its
 * frame rate, so admitted work takes most of a frame rather than half of one. A page short of
 * memory keeps its own (`earthLowMemoryAdmission`): there the budget holds down garbage, not time.
 */
export function earthCoveredAdmission(backend: 'auto' | 'webgl' | 'webgpu' | undefined): {
  maxBytes: number;
  maxMilliseconds?: number;
} {
  return {
    maxBytes: 32 * MIB,
    ...(backend === 'webgl' ? { maxMilliseconds: 24 } : {}),
  };
}

/**
 * The shadow map to reserve before any shader is built: it stays resident even on tiers that park
 * shadows. WebGL builds it again at a new size, so a page short of memory starts at Low (1024
 * squared, 4 MiB of depth). WebGPU, whose maps have a color buffer beside their depth, keeps its
 * first allocation for good, so it reserves the most the view will draw, `maxShadows` (the shadows
 * of its highest level; default High): Medium (2048 squared, 32 MiB) where that is Medium or none,
 * rather than High's 4096 squared and 128 MiB. A WebGPU view then draws no finer shadows than it
 * reserved (`earthShadowCeiling`).
 */
export function earthShadowReservation(
  backend: 'webgl' | 'webgpu',
  lowMemory: boolean,
  maxShadows: 'off' | 'medium' | 'high' = 'high',
): 'low' | 'medium' | 'high' {
  if (backend === 'webgl') return lowMemory ? 'low' : 'high';
  return maxShadows === 'high' ? 'high' : 'medium';
}

/**
 * The shadows a view draws at a tier, held to what its backend can draw from the map it reserved
 * (`earthShadowReservation`): WebGPU never grows its map, so a view that reserved Medium draws
 * Medium where the tier asks for High. WebGL rebuilds its map at any size.
 */
export function earthShadowCeiling(
  wanted: 'off' | 'medium' | 'high',
  backend: 'webgl' | 'webgpu',
  reserved: 'low' | 'medium' | 'high',
): 'off' | 'medium' | 'high' {
  return backend === 'webgpu' && reserved !== 'high' && wanted === 'high' ? 'medium' : wanted;
}

/** Main-thread work per frame (ms, smoothed) below which a frame has time to spare, and above
 * which it has none; between the two the choice stands. */
const SPARE_WORK_MS = 10;
const BUSY_WORK_MS = 13;

/**
 * Chooses `earthAdmission`'s budget from the main-thread work each frame measures (not the frame
 * interval, which a 60 Hz display holds at 16.7 ms whatever the work). `sample` returns the new
 * limits when the choice changes; pass them to `renderer.admission.setLimits`. Starts busy.
 * On constrained devices start with `earthLowMemoryAdmission` and pace that budget throughout
 * arrival and motion. This avoids an extra burst of allocations as queues fill up.
 */
export function createEarthAdmissionGovernor(
  backend: 'auto' | 'webgl' | 'webgpu' | undefined,
  lowMemory = false,
): {
  sample(workMs: number, frameMs: number): EarthAdmissionLimits | undefined;
  readonly spare: boolean;
} {
  let smoothed: number | undefined;
  let pacedFrameMs = 1000 / 60;
  let pacedMilliseconds: number | undefined = 2;
  let spare = false;
  return {
    sample(workMs, frameMs) {
      if (!Number.isFinite(workMs) || workMs < 0 || !(frameMs > 0)) return undefined;
      if (lowMemory) {
        pacedFrameMs += (Math.min(250, frameMs) - pacedFrameMs) * 0.1;
        const paced = earthLowMemoryAdmission(backend, pacedFrameMs);
        if (paced.maxMilliseconds === pacedMilliseconds) return undefined;
        pacedMilliseconds = paced.maxMilliseconds;
        return paced;
      }
      // About a second of frames, whatever the refresh rate.
      const alpha = 1 - Math.exp(-Math.min(frameMs, 250) / 1000);
      smoothed = smoothed === undefined ? workMs : smoothed + alpha * (workMs - smoothed);
      const next = spare ? smoothed < BUSY_WORK_MS : smoothed < SPARE_WORK_MS;
      if (next === spare) return undefined;
      spare = next;
      return earthAdmission(backend, spare);
    },
    get spare() {
      return spare;
    },
  };
}

/** Explicit work/working-set budgets, driven by measurements instead of device names. */
export function earthPerformanceTier(level: number): EarthPerformanceTier {
  if (!Number.isFinite(level)) throw new RangeError('Performance level must be finite');
  const index = Math.max(0, Math.min(5, Math.floor(level)));
  const spec = SPECS[index] as (typeof SPECS)[number];
  const ambient = AMBIENT[index] as (typeof AMBIENT)[number];
  return {
    name: spec[0],
    quality: spec[1],
    resolutionScale: spec[2],
    maxPixels: spec[3],
    objectPixelError: spec[4],
    surfaceScale: spec[5],
    cacheBytes: spec[6] * MIB,
    terrain: {
      maxScreenSpaceError: spec[7],
      viewDistance: spec[8],
      maxSelectedTiles: spec[9],
      maxSurfaceTileResolution: spec[10],
      // Loading is asynchronous (archive reads, worker decoding and generation), and main-thread
      // publication has its own budget (earthAdmission), so these bound requests in flight. At 4
      // and 8 a jet's newly selected tiles waited in line rather than loading (ground a few
      // hundred milliseconds, landcover, water and buildings most of a second) while the
      // workers sat idle and the coarse parent stayed on screen.
      maxConcurrentLoads: Math.max(12, spec[11]),
      maxConcurrentLayerLoads: Math.max(24, spec[12]),
      maxResidentTiles: spec[13],
      maxResidentBytes: spec[14] * MIB,
      maxHiddenBytes: Math.max(WARM_FLOOR, spec[14] * MIB * WARM_TIER_SCALE),
    },
    ambient: {
      cars: ambient[0],
      pedestrians: ambient[1],
      trains: ambient[2],
      aircraft: ambient[3],
      boats: [0, 2, 4, 6, 8, 12][index] ?? 4,
      detailedCars: ambient[4],
      detailedCarReach: CAR_MODEL_REACH[index] ?? 45,
      parkedCarReach: PARKED_CAR_REACH[index] ?? 45,
      curbCarReach: CURB_CAR_REACH[index] ?? 12,
      skinnedFigures: ambient[5],
      figureRadius: ambient[6],
      activityRadius: ambient[7],
      posesPerFrame: ambient[8],
      animals: ambient[9],
      // Moored boats are instances (a proxy is about a hundred triangles, a model a few
      // thousand); boats under way are few, and the ferries keep their own count above.
      mooredBoats: [0, 300, 600, 900, 1400, 2000][index] ?? 900,
      mooredBoatModels: [0, 24, 48, 96, 144, 200][index] ?? 96,
      cruisingBoats: [0, 1, 2, 3, 4, 5][index] ?? 3,
    },
    shadows: index >= 3 ? 'high' : index === 2 ? 'medium' : 'off',
    clouds: index >= 5 ? 'ultra' : index === 4 ? 'high' : index >= 2 ? 'medium' : 'low',
    lampHighlights: index < 2 ? 0 : index === 5 ? 6 : index,
    reflections: index >= 3 ? 'surroundings' : 'sky',
    lens: index >= 4,
    screenEffects: index >= 4,
    nightLights: index >= 4 ? 'full' : index >= 2 ? 'spill' : 'glow',
    railFootprint: index >= 4 ? 0.08 : 0.05,
  };
}

/** Keep recently visible ground and the approaching route warm across render-quality changes.
 * Earth uses bounded worker pools and frame admission downstream; its request window covers
 * fetch, decode, generation and upload. Manual quality needs the same preparation capacity as
 * automatic quality, or slow stages occupy the window while other workers sit idle. */
export function earthTerrainCacheBudget(
  budget: TerrainPyramidBudget,
  memoryBytes: number,
  lowMemory = false,
): TerrainPyramidBudget {
  if (!(memoryBytes > 0) || !Number.isFinite(memoryBytes))
    throw new RangeError('Terrain memory budget must be finite and positive');
  return {
    ...budget,
    maxConcurrentLoads: lowMemory
      ? LOW_MEMORY_LOADS.tiles
      : Math.max(12, budget.maxConcurrentLoads),
    maxConcurrentLayerLoads: lowMemory
      ? LOW_MEMORY_LOADS.layers
      : Math.max(24, budget.maxConcurrentLayerLoads),
    maxResidentBytes: Math.max(budget.maxResidentBytes ?? 0, memoryBytes),
    maxResidentTiles: Math.max(
      budget.maxResidentTiles,
      Math.min(512, Math.round(memoryBytes / (2 * MIB))),
    ),
  };
}

/** What a device reports about its memory; see `earthMemoryBudget`. */
export interface EarthDeviceMemory {
  /** `navigator.deviceMemory` in GiB (Chromium reports at most 8), when the browser gives it. */
  deviceMemory?: number;
  /** A touch-first device (phone or tablet), whose tabs are killed early under memory pressure. */
  touch?: boolean;
  /** `navigator.hardwareConcurrency`, logical cores. */
  cores?: number;
  /** The view draws through a software rasterizer (molen-client's `Renderer.softwareRasterizer`). */
  softwareRasterizer?: boolean;
}

function browserDeviceMemory(): EarthDeviceMemory {
  const reported =
    typeof navigator !== 'undefined'
      ? (navigator as Navigator & { deviceMemory?: number }).deviceMemory
      : undefined;
  const touch = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  const cores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency : undefined;
  return {
    ...(reported !== undefined ? { deviceMemory: reported } : {}),
    touch,
    ...(cores !== undefined ? { cores } : {}),
  };
}

/** Logical cores past which a desktop reporting the browser's 8 GiB ceiling is a workstation. */
const WORKSTATION_CORES = 16;

/**
 * Terrain and layer geometry a device can keep on screen, bytes. Adaptive quality measures memory
 * pressure against this fixed budget, so stepping down (which selects fewer, coarser tiles)
 * relieves it; a budget that shrank with each level would cascade to the minimum level while the
 * view's geometry stayed the same. The terrain cache also keeps at least this much, so ground
 * just left is still warm when the view pans back. 96 MiB per reported GiB within 192–768 MiB;
 * without a report, 256 MiB on touch devices and 512 MiB elsewhere.
 *
 * Chromium reports at most 8 GiB, so 8 means "8 or more", and a workstation got a laptop's budget.
 * A dense city at High displays more than 768 MiB on its own (Seattle about 1.5-2 GiB), which left
 * no room for hidden ground: every tile left the cache the moment it left the view. A desktop at
 * that ceiling with WORKSTATION_CORES or more logical cores gets 2 GiB.
 */
export function earthMemoryBudget(device: EarthDeviceMemory = browserDeviceMemory()): number {
  const { deviceMemory, touch, cores } = device;
  const reported = deviceMemory !== undefined && Number.isFinite(deviceMemory) && deviceMemory > 0;
  if (reported && deviceMemory >= 8 && touch !== true && (cores ?? 0) >= WORKSTATION_CORES)
    return 2048 * MIB;
  const mib = reported ? Math.min(768, Math.max(192, deviceMemory * 96)) : touch ? 256 : 512;
  return mib * MIB;
}

/**
 * Whether to run the Earth view in its low-memory profile (`EarthViewOptions.lowMemory`): a
 * touch-first device that does not report 8 GiB or more. Phones and tablets give a page far less
 * memory than a desktop tab, and say nothing about it: Safari and the iOS web views report no
 * `deviceMemory`, and iOS ends a web view's page the moment it passes its limit (about 1.5 GB on
 * an iPhone 14 Pro Max, Dec 2026), with no warning the page could act on.
 */
export function earthLowMemoryDevice(device: EarthDeviceMemory = browserDeviceMemory()): boolean {
  const { deviceMemory, touch } = device;
  const large = deviceMemory !== undefined && Number.isFinite(deviceMemory) && deviceMemory >= 8;
  return touch === true && !large;
}

/** `memoryBudget`'s default in the low-memory profile, bytes. */
export const EARTH_LOW_MEMORY_BUDGET: number = 128 * MIB;

/**
 * Loads in flight in the low-memory profile (`earthTerrainCacheBudget`). Every tile or layer being
 * read, decoded, generated and uploaded holds its intermediate buffers until it lands; at the
 * desktop's 12 and 24 an arrival on a phone held hundreds of megabytes of them at once, and that
 * burst (not what stayed on screen) is what crossed iOS's limit.
 */
const LOW_MEMORY_LOADS = { tiles: 4, layers: 6 } as const;
/**
 * In the low-memory profile: the scale of terrain's decoded map-tile caches (`decodedTileCache`).
 * Each keeps whole tiles as objects on the page for the camera's return: over Seattle in flight
 * a quarter of the default sizes held about 40 MiB less live data in WebKit, where every such
 * megabyte costs the page more than two of its limit.
 */
export const LOW_MEMORY_TILE_CACHE: number = 0.25;
/** In the low-memory profile: decoded height tiles the elevation source keeps (64 otherwise). */
export const LOW_MEMORY_HEIGHT_TILES: number = 12;
/** In the low-memory profile: ground past the view, its detail, and the warm cache's share. */
const LOW_MEMORY_PERIPHERAL_DEGREES = 10;
const LOW_MEMORY_PERIPHERAL_DETAIL = 0.25;
const LOW_MEMORY_WARM_SHARE = 0.25;

/** Ground kept loaded past each side of the view, degrees, so a turn reveals terrain at once. */
const PERIPHERAL_DEGREES = 20;
/** How much of the view's detail that ground keeps, so it stays a level or two coarser. */
const PERIPHERAL_DETAIL = 0.4;
/** Tiles the terrain cache keeps at most; bytes normally stop it first. */
const MAX_RESIDENT_TILES = 1024;
/**
 * Detail kept for ground the rest of the way round the camera, and how far (meters). A look to
 * the side takes a third of a second; the ground it faces took 3 s to finish at Balanced on a
 * fast desktop and 20 s on a slow main thread, and until then was bare terrain with straight
 * tile edges. At this weight the circle holds a dozen or so tiles, three or more levels coarser
 * than the view, with water and land cover on them (see `EARTH_INDEPENDENT_LAYERS`).
 */
const SURROUND_DETAIL = 0.1;
const SURROUND_DISTANCE = 12_000;
/** The surround needs tiles to spare: tiers below this many selected tiles go without. */
const SURROUND_MIN_TILES = 40;

/**
 * Layers an Earth terrain stream builds outside the view and shows as each is ready: water, and
 * land cover, which is the ground's color (pass as the stream's `independentLayers`). Buildings,
 * roads and trees stay with the view.
 */
export const EARTH_INDEPENDENT_LAYERS: readonly ['hydrology', 'classification'] = [
  'hydrology',
  'classification',
];

/**
 * Share of the memory budget that ground the camera has left may keep (the warm cache). The rest
 * is for what is on screen and coming up. Without a share of its own the warm cache filled the
 * whole budget: in Seattle at 384 MiB, 370 MB resident with 127 MB on screen, and a larger budget,
 * meant to show more, mostly kept more hidden (2 GiB ran a tab out of memory within minutes).
 */
const WARM_SHARE = 0.5;
/**
 * What a tier lets that cache keep whatever the budget, in proportion to the tier's own geometry
 * cap, and the least a tier allows: on a workstation's 2 GiB budget half was 1 GiB at every level,
 * more than twice what Balanced shows over a city, and it was always full. Balanced keeps 504 MiB,
 * High 700 and Ultra 952; budgets up to 768 MiB keep the half they had.
 */
const WARM_TIER_SCALE = 1.75;
const WARM_FLOOR = 384 * MIB;
/**
 * Share of that cache for ground ahead of a moving camera (the stream's `maxAheadBytes`). Left to
 * the stream's 20 s look-ahead, a fast computer held a second view's worth of finished tiles:
 * 595 MiB over Seattle at Balanced, the largest part of the page's memory. A flight there at
 * 110 m/s with 240 MiB had the detail in view complete as often (99.5% of tiles within 2 km, and
 * all of them past it). The rest is for ground left behind, for a turn.
 */
const AHEAD_SHARE = 0.5;

/**
 * Fade limits shared by Earth hosts. A parent and four children often swap
 * three layers just as a smaller two-tile change is finishing. Leave room
 * for both without extending the time that outgoing tiles stay resident.
 */
export function earthTerrainFades(
  lowMemory = false,
  freeze = false,
): {
  fadeMilliseconds: number;
  maxFadingLayers: number;
  maxFadingTiles?: number;
} {
  return {
    fadeMilliseconds: freeze ? 0 : lowMemory ? 180 : 340,
    maxFadingLayers: lowMemory ? 18 : 48,
    ...(lowMemory ? { maxFadingTiles: 7 } : {}),
  };
}

/**
 * How firmly an Earth view's ground keeps the level it is drawn at (the stream's `hysteresis` and
 * `refinementReserve`). Every tier's view wants more tiles than it may select (Balanced over
 * Seattle from 300 m selects all 59 it has, at 4 to 8 pixels of error against the 3.5 it aims
 * for), so the tile budget decides what refines, and what the nearest ground needs changes by a
 * refinement or two as the camera moves. At the stream's own 15% and no reserve, those tiles
 * came out of ground elsewhere on screen and went back seconds later. In a 90 s circle at 100 m/s
 * (2.5 km radius, Balanced), ground in view stepped down a level 29 times, 19 of them within 8 s
 * of refining, and whole areas kilometers off went finer, coarser and finer again 29 times; with
 * these, twice, and never back again. The price is about three tiles in sixty left unspent on
 * average: the finest ground arrives 100 to 200 m later (721 m off rather than 934 m in that
 * circle, 781 m rather than 894 m in a straight flight).
 */
const SELECTION_HYSTERESIS = 0.3;
const REFINEMENT_RESERVE = 0.1;

/**
 * A terrain budget for an Earth view, from a tier's or a preset's. Ground just left must stay warm
 * within the device's memory budget, whatever the level: a dense city's view alone can pass a
 * tier's own byte cap, and with no room for hidden tiles everything leaves the cache the moment it
 * leaves the view (a circle at 250 m/s then rebuilt 70% of its tiles, and the capacity that took
 * was not spent on the ground ahead). It keeps up to `WARM_SHARE` of the budget, or
 * the tier's own allowance where that is less (`WARM_TIER_SCALE`), and `AHEAD_SHARE` of that is
 * for ground the camera is coming to.
 */
export function earthTerrainBudget(
  base: TerrainPyramidBudget,
  memoryBudget: number,
  lowMemory = false,
): TerrainPyramidBudget {
  // The low-memory profile keeps less ground the camera cannot see: a narrower, coarser margin
  // past the view, no surround, and a smaller warm cache.
  const maxHiddenBytes = Math.round(
    lowMemory
      ? memoryBudget * LOW_MEMORY_WARM_SHARE
      : Math.min(memoryBudget * WARM_SHARE, base.maxHiddenBytes ?? Infinity),
  );
  return {
    ...base,
    hysteresis: SELECTION_HYSTERESIS,
    refinementReserve: REFINEMENT_RESERVE,
    peripheralDegrees: lowMemory ? LOW_MEMORY_PERIPHERAL_DEGREES : PERIPHERAL_DEGREES,
    peripheralDetail: lowMemory ? LOW_MEMORY_PERIPHERAL_DETAIL : PERIPHERAL_DETAIL,
    ...(!lowMemory && base.maxSelectedTiles >= SURROUND_MIN_TILES
      ? { surroundDetail: SURROUND_DETAIL, surroundDistance: SURROUND_DISTANCE }
      : {}),
    maxResidentBytes: Math.max(base.maxResidentBytes ?? 0, memoryBudget),
    maxHiddenBytes,
    // The low-memory profile bounds its forecasts by count below, within the total cap.
    ...(lowMemory ? {} : { maxAheadBytes: Math.round(maxHiddenBytes * AHEAD_SHARE) }),
    ...(lowMemory
      ? {
          reserveForLoads: true,
          // Bound both forecasts together. Usually two to four upcoming
          // families, leaving space for the outgoing and incoming detail.
          maxSpeculativeTiles: Math.max(4, Math.min(16, Math.floor(memoryBudget / (8 * MIB)))),
          maxPendingBytes: Math.max(1, Math.min(4 * MIB, Math.floor(memoryBudget / 16))),
          // Keep street contact at Low's density. With 17 samples the ground can swallow
          // entrance steps even though the building and its interior are present.
          finestSurfaceTileResolution: Math.max(33, base.maxSurfaceTileResolution),
        }
      : {}),
    maxResidentTiles: Math.max(
      base.maxResidentTiles,
      Math.min(MAX_RESIDENT_TILES, Math.round(memoryBudget / MIB)),
    ),
  };
}

/**
 * Most generated buildings kept, whatever the memory budget, unless the tier asks for more. Tiles
 * still loaded share their buffers with this cache, so it costs only what it holds of tiles that
 * are not: at a quarter of a workstation's 2 GiB that came to 227 MiB over Seattle.
 */
const WORLDGEN_CACHE_LIMIT = 320 * MIB;

/**
 * Generated buildings kept in CPU memory: what a tile's return needs after leaving the cache. In
 * the low-memory profile it is the tier's own allowance, no more (a returning tile is generated
 * again rather than kept). None where `releaseUploads` frees geometry once it is on the GPU: a
 * tile draws from the very arrays kept here, so by the time it returned they would be empty.
 */
export function earthWorldgenCacheBytes(
  tierBytes: number,
  memoryBudget: number,
  lowMemory = false,
  releaseUploads = false,
): number {
  if (releaseUploads) return 0;
  return lowMemory
    ? Math.min(tierBytes, memoryBudget / 8)
    : Math.max(tierBytes, Math.min(memoryBudget / 4, WORLDGEN_CACHE_LIMIT));
}

/**
 * The adaptive level a view starts at before measuring frames: 0 (Economy) on a software
 * rasterizer, 1 (Low) on touch devices and at 2 GiB or less, 2 (Medium) at 4 GiB, otherwise 3
 * (Balanced). Calibration then moves it, so a phone does not first stream a desktop's detail. A
 * software rasterizer starts lowest because frame time does not lower detail while a view
 * settles (AdaptiveQualitySample.settling): held at a desktop level it drew about a frame a
 * second, which starved the per-frame streaming the arrival was waiting on.
 */
export function earthInitialQualityLevel(
  device: EarthDeviceMemory = browserDeviceMemory(),
): number {
  const { deviceMemory, touch } = device;
  if (device.softwareRasterizer === true) return 0;
  if (touch === true || (deviceMemory !== undefined && deviceMemory <= 2)) return 1;
  if (deviceMemory !== undefined && deviceMemory <= 4) return 2;
  return 3;
}

/**
 * The highest level Auto may reach unless the host says (`maxQualityLevel`): Medium in the
 * low-memory profile, Balanced on other touch devices (they throttle as they warm, minutes after
 * calibration is over), and High elsewhere, where it has to be earned (`earthUpgradeCost`). Ultra is
 * only ever chosen by hand.
 */
function defaultQualityCeiling(lowMemory: boolean): number {
  if (lowMemory) return 2;
  return browserDeviceMemory().touch === true ? 3 : 4;
}

/**
 * How near the camera is, in meters, to tiles that keep the page's copy of their geometry, and how
 * far from it they give it up. Collision reads it, within some 100 m of what flies or walks; the
 * rest is for the time a tile's copy takes to read back (a second or so for a jet at 250 m/s).
 * The low-memory profile leaves positions in place: reading buffers back is not proven on phones.
 */
const EARTH_PAGE_COPIES = { near: 250, far: 400 };

/** Resolve startup and streaming policy before opening any terrain or allocating the first shadow map.
 * Explicit quality choices are independent of Auto's starting level and ceiling. */
export function earthRenderProfile(
  options: {
    lowMemory?: boolean;
    memoryBudget?: number;
    maxQualityLevel?: number;
    releaseUploadedGeometry?: boolean;
    backend?: 'auto' | 'webgl' | 'webgpu';
  } = {},
): {
  lowMemory: boolean;
  initialLevel: number;
  qualityCeiling: number;
  memoryBudget: number;
  releaseUploads: boolean;
  /** Where tiles keep the page's copy of their geometry (terrain's `pageCopies`). */
  pageCopies?: { near: number; far: number };
  semanticCache: { decodedTileCache?: number };
  heightCache: { maxDecodedArchiveTiles?: number };
  admission: EarthAdmissionLimits;
} {
  const lowMemory = options.lowMemory ?? earthLowMemoryDevice();
  const backend = options.backend ?? 'webgl';
  const releaseUploads = options.releaseUploadedGeometry ?? true;
  const qualityCeiling = Math.max(
    0,
    Math.min(5, Math.floor(options.maxQualityLevel ?? defaultQualityCeiling(lowMemory))),
  );
  return {
    lowMemory,
    qualityCeiling,
    initialLevel: Math.min(qualityCeiling, earthInitialQualityLevel(), lowMemory ? 1 : 3),
    memoryBudget:
      options.memoryBudget ?? (lowMemory ? EARTH_LOW_MEMORY_BUDGET : earthMemoryBudget()),
    releaseUploads,
    ...(releaseUploads && !lowMemory ? { pageCopies: EARTH_PAGE_COPIES } : {}),
    semanticCache: lowMemory ? { decodedTileCache: LOW_MEMORY_TILE_CACHE } : {},
    heightCache: lowMemory ? { maxDecodedArchiveTiles: LOW_MEMORY_HEIGHT_TILES } : {},
    admission: lowMemory
      ? earthLowMemoryAdmission(backend, 1000 / 60)
      : earthAdmission(backend, false),
  };
}

/** Cap total pixels as well as pixel ratio, including ultrawide and high-DPI screens. */
export function earthPixelRatio(
  level: number,
  width: number,
  height: number,
  deviceRatio: number,
): number {
  const tier = earthPerformanceTier(level);
  if (
    !Number.isFinite(width) ||
    width < 0 ||
    !Number.isFinite(height) ||
    height < 0 ||
    !Number.isFinite(deviceRatio) ||
    deviceRatio <= 0
  ) {
    throw new RangeError(
      'Viewport dimensions must be finite and nonnegative, and pixel ratio positive',
    );
  }
  return Math.min(
    Math.max(0.25, Math.max(1, Math.min(deviceRatio, 2)) * tier.resolutionScale),
    Math.sqrt(tier.maxPixels / Math.max(1, width * height)),
  );
}

/**
 * A fixed Earth view quality (`EarthViewOptions.quality` other than `'auto'`): one of the terrain
 * presets, `'ultra'`, the high preset drawn sharper (see `earthFixedPixelRatio` and
 * `earthFixedObjectPixelError`), or `'cinema'`, Ultra with the finer detail kept much farther out
 * (`earthFixedTerrainBudget`): for frames rendered offline, where no frame rate is at stake and a
 * level of detail changing on screen (a pop) shows in every video.
 */
export type EarthFixedQuality = TerrainQualityPreset | 'ultra' | 'cinema';

/**
 * The performance level a fixed quality corresponds to: `'high'` is the High tier (4), `'ultra'` and
 * `'cinema'` the top (5). High once took the top tier too, at the device's own ratio: a third more
 * ground, the deepest clouds and the most traffic over every pixel of a 4K screen, which fast
 * desktop cards drew slowly, with nothing between it and Balanced.
 */
export function earthQualityLevel(quality: EarthFixedQuality): number {
  return FIXED_LEVEL[quality];
}

const FIXED_LEVEL: Record<EarthFixedQuality, number> = {
  economy: 1,
  balanced: 3,
  high: 4,
  ultra: 5,
  cinema: 5,
};

/** The terrain preset a fixed quality streams and builds with: `'ultra'` and `'cinema'` build as `'high'`. */
export function earthFixedPreset(quality: EarthFixedQuality): TerrainQualityPreset {
  return quality === 'ultra' || quality === 'cinema' ? 'high' : quality;
}

/**
 * How far `'cinema'` keeps detail out, against the high preset: tiles refined to a little over half
 * the screen error, ground drawn half as far again, and room for two and a half times the tiles in
 * view and twice the tiles held.
 */
const CINEMA_TERRAIN = {
  screenError: 0.55,
  viewDistance: 1.5,
  selected: 2.5,
  resident: 2,
} as const;
/** `'cinema'` draws models at this share of Ultra's screen error before a finer level loads. */
const CINEMA_OBJECT_ERROR = 0.5;

/**
 * The terrain budget a fixed quality streams with: the High tier's for `'high'` (the same ground
 * adaptive quality draws there), the high preset's for `'ultra'`, that preset with its detail kept
 * farther out (`CINEMA_TERRAIN`) for `'cinema'`, and otherwise the quality's own preset's.
 */
export function earthFixedTerrainBudget(
  quality: EarthFixedQuality,
  presetBudget: (preset: TerrainQualityPreset) => TerrainPyramidBudget,
): TerrainPyramidBudget {
  if (quality === 'high') return earthPerformanceTier(earthQualityLevel(quality)).terrain;
  const base = presetBudget(earthFixedPreset(quality));
  if (quality !== 'cinema') return base;
  return {
    ...base,
    maxScreenSpaceError: base.maxScreenSpaceError * CINEMA_TERRAIN.screenError,
    viewDistance: base.viewDistance * CINEMA_TERRAIN.viewDistance,
    maxSelectedTiles: Math.round(base.maxSelectedTiles * CINEMA_TERRAIN.selected),
    maxResidentTiles: Math.round(base.maxResidentTiles * CINEMA_TERRAIN.resident),
  };
}

/** Screen error, px, a model may show before a finer level loads at the presets' fixed quality. */
const FIXED_OBJECT_PIXEL_ERROR = 2;

/**
 * Screen error, px, a fixed quality draws models with before loading a finer level: 2 at the
 * terrain presets, and the Ultra tier's finer error at `'ultra'`.
 */
export function earthFixedObjectPixelError(quality: EarthFixedQuality): number {
  if (quality === 'cinema') return earthPerformanceTier(5).objectPixelError * CINEMA_OBJECT_ERROR;
  return quality === 'ultra' ? earthPerformanceTier(5).objectPixelError : FIXED_OBJECT_PIXEL_ERROR;
}

/**
 * The sun's far shadow map for frames drawn without a frame rate to keep: 24 km round the camera
 * at 8192 texels (about 6 m each). The view's own far map is 2 to 6 km across at 2048 texels:
 * past it nothing casts, so in a film buildings, trees and ridges gained their shadows as the
 * camera came within a few kilometers, a ring of shadow travelling with it. Drawn this wide, every
 * shadow a viewer can make out is there from the first frame. The map takes 256 MB of graphics
 * memory, and each redraw draws all the scenery within 24 km.
 */
export const EARTH_WIDE_FAR_SHADOW = { radius: 24_000, mapSize: 8_192 } as const;

/**
 * The far shadow map a fixed quality draws with when it is wider than the view's own
 * (`EARTH_WIDE_FAR_SHADOW`): always at `'cinema'`, and at `'ultra'` while an export draws frame by
 * frame (`offline`). Undefined: the view's own.
 */
export function earthFixedFarShadow(
  quality: EarthFixedQuality,
  offline: boolean,
): { radius: number; mapSize: number } | undefined {
  return quality === 'cinema' || (offline && quality === 'ultra')
    ? EARTH_WIDE_FAR_SHADOW
    : undefined;
}

/**
 * Pixel ratio for a fixed quality, before the view's `maxPixelRatio`. The terrain presets draw at
 * the device's ratio within the High tier's pixel budget (2560 x 1440): a frame's cost follows its
 * pixels first, and a 4K screen at its own ratio has four times a 1080p one's. Balanced and Economy
 * keep the same limit, so neither draws more pixels than High. `'ultra'` supersamples by the Ultra
 * tier's resolution scale (1.25×) as far as that tier's pixel budget allows, and never draws below
 * the device's ratio: a 1080p screen renders at 1.25×, a 4K screen at its own ratio, whatever it
 * costs.
 */
export function earthFixedPixelRatio(
  quality: EarthFixedQuality,
  width: number,
  height: number,
  deviceRatio: number,
): number {
  if (
    !Number.isFinite(width) ||
    width < 0 ||
    !Number.isFinite(height) ||
    height < 0 ||
    !Number.isFinite(deviceRatio) ||
    deviceRatio <= 0
  ) {
    throw new RangeError(
      'Viewport dimensions must be finite and nonnegative, and pixel ratio positive',
    );
  }
  const sharper = quality === 'ultra' || quality === 'cinema';
  const tier = earthPerformanceTier(sharper ? 5 : 4);
  const budget = Math.sqrt(tier.maxPixels / Math.max(1, width * height));
  return sharper
    ? Math.max(deviceRatio, Math.min(deviceRatio * tier.resolutionScale, budget))
    : Math.min(deviceRatio, budget);
}
