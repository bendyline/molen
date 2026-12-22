/**
 * Graphics both Earth hosts (`mountEarthView` and World Explorer) set up alike from one render
 * profile (see `earthRenderProfile`): the near-field water wakes, the cap on glossy lamp
 * highlights, the screen effects (ambient occlusion and bloom), and the tunnel fittings a
 * low-memory view builds only near the camera. Kept here so the two hosts cannot drift apart;
 * terrain fades are shared the same way by `earthTerrainFades`.
 */
import type { BloomSettings } from '@bendyline/molen-client';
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

/** The screen effects a host may leave out, for comparison or its own look: both by default. */
export interface EarthScreenEffects {
  /** Ambient occlusion: corners, ledges and the feet of walls lose the sky's light. */
  occlusion?: boolean;
  /** Bloom: lamps, lit windows and the sun on water glow a little. */
  bloom?: boolean;
}

/**
 * Bloom by `night`, 0 by day to 1 (`renderer.night`). By day only what outshines a white wall in
 * the sun glows, and faintly. At night a lit window is far below that, and the eye open to the
 * dark sees halos.
 */
export function earthBloom(night: number): BloomSettings {
  const dark = Math.min(1, Math.max(0, night));
  return { threshold: 1.1 - 0.6 * dark, strength: 0.12 + 0.38 * dark };
}

/**
 * Whether a view should draw its frames off the canvas from the start
 * (`RendererOptions.offscreenFrame`), given the highest level it may come to: from High up its
 * effects have it do so anyway, and what the canvas is made with cannot be changed later.
 */
export function earthDrawsOffscreen(
  highestLevel: number,
  lowMemory: boolean,
  effects: EarthScreenEffects | false = {},
): boolean {
  return (
    !lowMemory &&
    effects !== false &&
    (effects.occlusion !== false || effects.bloom !== false) &&
    earthPerformanceTier(highestLevel).screenEffects
  );
}

/** A water surface something can disturb (`WaterWakeField`). */
export interface EarthWakeTarget {
  disturb(x: number, z: number, strength: number): void;
}

export interface EarthViewEffectsOptions {
  /** The view's renderer: its lamp field takes the highlight cap, and it draws the effects. */
  renderer: EarthEffectsRenderer;
  /** The render profile's low-memory choice (`earthRenderProfile`). */
  lowMemory: boolean;
  /** The quality level the view mounts at: wakes are simulated from High (3) up. */
  level: number;
  /**
   * Whether semantic tunnels defer their fittings to `updateTunnels` (pass it on as
   * `tunnels.deferFittings`). Default `lowMemory`.
   */
  deferTunnelFittings?: boolean;
  /**
   * Screen effects on WebGL, drawn at High and Ultra without low memory. Default both; `false`
   * for neither. (On WebGPU a host turns occlusion on itself: `Renderer.setAmbientOcclusion`.)
   */
  screenEffects?: EarthScreenEffects | false;
}

/** What `EarthViewEffects` asks of a renderer. */
export interface EarthEffectsRenderer {
  readonly backend: 'webgl' | 'webgpu';
  readonly lampField: { setHighlights(limit: number): void };
  readonly night: { readonly molenNight: { readonly value: { readonly x: number } } };
  setAmbientOcclusion(enabled: boolean): void;
  setBloom(settings: BloomSettings | undefined): void;
}

export class EarthViewEffects {
  /** The near-field wake simulation, from High up without low memory; give it to the water
   * material (`wakes`) and to the harbors. */
  readonly wakes: WaterWakeField | undefined;
  /** Whether the view's tunnels build their fittings near the camera only. */
  readonly deferTunnelFittings: boolean;
  private readonly lowMemory: boolean;
  private readonly renderer: EarthEffectsRenderer;
  private readonly wanted: EarthScreenEffects;
  /** How dark it was when the bloom was last set; undefined while there is none. */
  private bloomNight: number | undefined;

  constructor(options: EarthViewEffectsOptions) {
    this.lowMemory = options.lowMemory;
    this.renderer = options.renderer;
    this.wanted =
      options.screenEffects === false
        ? { occlusion: false, bloom: false }
        : (options.screenEffects ?? {});
    this.deferTunnelFittings = options.deferTunnelFittings ?? options.lowMemory;
    this.wakes =
      !options.lowMemory && options.level >= WAKE_LEVEL ? new WaterWakeField() : undefined;
    this.setLevel(options.level);
  }

  /** A quality level's lamp highlights and effects: at mount, and whenever the level changes. */
  setLevel(level: number): void {
    const tier = earthPerformanceTier(level);
    this.renderer.lampField.setHighlights(
      this.lowMemory ? Math.min(LOW_MEMORY_HIGHLIGHTS, tier.lampHighlights) : tier.lampHighlights,
    );
    if (this.renderer.backend !== 'webgl') return;
    const drawn = tier.screenEffects && !this.lowMemory;
    this.renderer.setAmbientOcclusion(drawn && this.wanted.occlusion !== false);
    const bloom = drawn && this.wanted.bloom !== false;
    this.bloomNight = bloom ? this.renderer.night.molenNight.value.x : undefined;
    this.renderer.setBloom(this.bloomNight === undefined ? undefined : earthBloom(this.bloomNight));
  }

  /** Once a frame before drawing: the bloom follows the night. */
  updateScreen(): void {
    if (this.bloomNight === undefined) return;
    const night = this.renderer.night.molenNight.value.x;
    if (Math.abs(night - this.bloomNight) < 0.01) return;
    this.bloomNight = night;
    this.renderer.setBloom(earthBloom(night));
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
