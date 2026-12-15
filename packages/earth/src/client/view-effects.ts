/**
 * Graphics both Earth hosts (`mountEarthView` and World Explorer) set up alike from one render
 * profile (see `earthRenderProfile`): the near-field water wakes, the cap on glossy lamp
 * highlights, and the tunnel fittings a low-memory view builds only near the camera. Kept here
 * so the two hosts cannot drift apart; terrain fades are shared the same way by
 * `earthTerrainFades`.
 */
import {
  type TerrainPyramidStream,
  updateTerrainTunnelFittings,
  WaterWakeField,
} from '@bendyline/molen-terrain/client';
import { earthPerformanceTier } from './performance';

/** The lowest quality level (High) that simulates wakes; low-memory views never do. */
const WAKE_LEVEL = 3;
/** Glossy lamp highlights a low-memory view allows, whatever its level. */
const LOW_MEMORY_HIGHLIGHTS = 1;
/** Wake strength per m/s a swimmer moves, and per m/s it falls into the water. */
const SWIM_WAKE = 0.24;
const FALL_WAKE = 0.14;

/** A water surface something can disturb (`WaterWakeField`). */
export interface EarthWakeTarget {
  disturb(x: number, z: number, strength: number): void;
}

export interface EarthViewEffectsOptions {
  /** The view's renderer: its lamp field takes the highlight cap. */
  renderer: { lampField: { setHighlights(limit: number): void } };
  /** The render profile's low-memory choice (`earthRenderProfile`). */
  lowMemory: boolean;
  /** The quality level the view mounts at: wakes are simulated from High (3) up. */
  level: number;
  /**
   * Whether semantic tunnels defer their fittings to `updateTunnels` (pass it on as
   * `tunnels.deferFittings`). Default `lowMemory`.
   */
  deferTunnelFittings?: boolean;
}

export class EarthViewEffects {
  /** The near-field wake simulation, from High up without low memory; give it to the water
   * material (`wakes`) and to the harbors. */
  readonly wakes: WaterWakeField | undefined;
  /** Whether the view's tunnels build their fittings near the camera only. */
  readonly deferTunnelFittings: boolean;
  private readonly lowMemory: boolean;
  private readonly lampField: { setHighlights(limit: number): void };

  constructor(options: EarthViewEffectsOptions) {
    this.lowMemory = options.lowMemory;
    this.lampField = options.renderer.lampField;
    this.deferTunnelFittings = options.deferTunnelFittings ?? options.lowMemory;
    this.wakes =
      !options.lowMemory && options.level >= WAKE_LEVEL ? new WaterWakeField() : undefined;
    this.setLevel(options.level);
  }

  /** A quality level's lamp highlights: at mount, and whenever the level changes. */
  setLevel(level: number): void {
    const highlights = earthPerformanceTier(level).lampHighlights;
    this.lampField.setHighlights(
      this.lowMemory ? Math.min(LOW_MEMORY_HIGHLIGHTS, highlights) : highlights,
    );
  }

  /** Someone in the water at absolute `x`, `z`, moving at `speed` m/s or falling in at `fall`. */
  disturbSwimmer(x: number, z: number, speed: number, fall = 0): void {
    this.wakes?.disturb(x, z, speed * SWIM_WAKE + fall * FALL_WAKE);
  }

  /**
   * Once a frame before drawing: the mounted boat's wake, then a step of the wake field around
   * the camera (absolute meters) on the world's clock. `origin` is the renderer's world origin.
   */
  updateWater(
    seconds: number,
    camera: readonly number[],
    origin: readonly number[],
    vehicles?: { disturbWater(wakes: EarthWakeTarget): void },
  ): void {
    const wakes = this.wakes;
    if (wakes === undefined) return;
    vehicles?.disturbWater(wakes);
    wakes.update(seconds, camera[0] ?? 0, camera[2] ?? 0, [origin[0] ?? 0, origin[2] ?? 0]);
  }

  /**
   * Once a frame with deferred fittings: build the nearest tunnel cell's fittings around the
   * camera (in the stream's frame) and let go of those left behind; `speed` adds lead.
   */
  updateTunnels(
    stream: Pick<TerrainPyramidStream, 'object' | 'trackObjects' | 'refreshMemoryUsage'>,
    camera: readonly number[],
    speed?: number,
  ): void {
    if (this.deferTunnelFittings) updateTerrainTunnelFittings(stream, camera, speed);
  }

  dispose(): void {
    this.wakes?.dispose();
  }
}
