import type { Color } from 'three';

/**
 * The sky the Earth view's water shows at a slant (molen-terrain's `TerrainWaterMaterialOptions.sky`).
 *
 * The rig keeps most of the blue out of the light its sky casts (`skyLightSaturation`), since a
 * roof in shade is not navy, and the environment map water reflects is that same light. Real water
 * seen across is where the sky's blue does show: the colors here are the sky's light with its blue
 * given back, a little brighter for what the tone curve takes from dark surfaces. They follow the
 * hour and the clouds, as the light does: gray under overcast and nearly nothing at night.
 *
 * Related: molen-client's `Renderer.mirroredSky` (the source), regional-water.ts (the water's own
 * color), look.ts (`EARTH_LIGHTING`), docs-src/guide/terrain.md ("Water seen at a slant").
 */
export const EARTH_WATER_SKY: { gain: number; vividness: number } = {
  /** Times the light the sky casts. */
  gain: 3,
  /** The share of the withheld blue that is given back. */
  vividness: 1,
};

/** The two colors the water material reads. */
export interface EarthWaterSky {
  readonly horizon: Color;
  readonly zenith: Color;
}

/** `color` with its chroma divided by `saturation` (what the rig kept of it), and the gain. */
function vivid(color: Color, saturation: number): void {
  const { gain, vividness } = EARTH_WATER_SKY;
  const grey = color.r * 0.2126 + color.g * 0.7152 + color.b * 0.0722;
  const back = 1 + (1 / Math.max(0.2, Math.min(1, saturation)) - 1) * vividness;
  const channel = (value: number): number => Math.max(0, grey + (value - grey) * back) * gain;
  color.setRGB(channel(color.r), channel(color.g), channel(color.b));
}

/**
 * Take this frame's sky into the colors `sky` holds; `saturation` is the rig's
 * `skyLightSaturation`. Unchanged before a first frame, and without a reflection map.
 */
export function updateEarthWaterSky(
  source: { mirroredSky(horizon: Color, zenith: Color): boolean },
  sky: EarthWaterSky,
  saturation: number,
): void {
  if (!source.mirroredSky(sky.horizon, sky.zenith)) return;
  vivid(sky.horizon, saturation);
  vivid(sky.zenith, saturation);
}
