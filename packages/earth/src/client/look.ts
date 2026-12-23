// The Earth view's "medium-fi" look: one sky palette, light rig, tone mapping and haze that every
// Earth host shares, so procedural buildings, authored landmarks, vehicles and terrain are lit and
// graded alike. The goals and authoring rules behind these values are in the medium-fi style
// guide (https://molen.dev/guide/medium-fi).

import type { SkyPalette } from '@bendyline/molen-schema';
import { Color, type ColorRepresentation } from 'three';

/**
 * Clear-day sky: a saturated zenith over a pale horizon, and a warm earth tone below the horizon
 * that reaches walls as ground bounce through the sky reflection map. Both sky colors sit a step
 * deeper than they look, since ACES (see EARTH_TONE_MAPPING) lifts and pales them on screen.
 */
export const EARTH_SKY_PALETTE: Required<SkyPalette> = {
  dayZenith: '#2a6cc4',
  dayHorizon: '#b2cde4',
  twilight: '#f78753',
  nightZenith: '#020510',
  nightHorizon: '#121c32',
  ground: '#9a8f70',
  sun: '#fff8f0',
  moon: '#dae5f5',
  // A city's own night sky: the sodium and warm-white of its streets, scattered in the haze.
  glow: '#5f4c2c',
};

/**
 * The clear dome drawn at about half the palette's brightness. Lit by the palette, the sky
 * renders pale under ACES; a deeper blue reads as a clear day, and keeps white clouds bright
 * against it. Only the dome: sky light and reflections keep the palette.
 */
export const EARTH_SKY_DOME: { brightness: number; nightBrightness: number } = {
  brightness: 0.52,
  /**
   * The night palette drawn at 1.8: at the day's 0.52 ACES took the whole night sky to black but
   * for a navy band at the horizon (sRGB 1,4,16), so no skyline stood against it. Now the horizon
   * is about 8,22,55, a little brighter than night-filled ground, and the zenith stays near black
   * for the stars.
   */
  nightBrightness: 1.8,
};

/**
 * A strong sun over a moderate sky fill: lit faces sit near their authored color, and the sky
 * gives level ground a third of the light the same ground gets in sun, which the tone curve
 * shows at about half its value; a cast shadow keeps less of it (see `circumsolar` below). Slopes, cast shadows and darks read with
 * photographic contrast without swallowing the shaded side of a street seen against the sun. The
 * fill is cool but far less saturated than the zenith it comes from, as real skylight is: lit by
 * the dome colors themselves, a roof turned from the sun rendered navy whatever its palette.
 *
 * `dayAmbient` is what a level surface gets from the sky, over the horizon's color, whether the
 * hemisphere light or the sky reflection map carries it. Until November 2026 the map delivered 40%
 * of it, and shade was nearly black; the sun gave up what the fill gained, so ground in sun keeps
 * the light its palettes were matched under (sun x sin 26 degrees + fill = 2.97).
 *
 * The balance is authored at the default 26° sun (EARTH_SUN_ELEVATION). A higher sun puts up to
 * 1.6 times the light on level ground, so above it the rig adapts as a camera's exposure would:
 * aerial comparisons with midday orthophotos found flat ground rendering half again too bright.
 *
 * A clear sky does not light evenly: much of its light comes from the bright sky around the sun,
 * and whatever stands between a point and the sun hides that sky from it too. `circumsolar` casts
 * a fifth of the day's fill with the sunlight (molen-client's `lighting.circumsolar`, after Hay
 * and Davies' split of clear-sky light into a circumsolar and an even part), so level ground in sun
 * keeps its light while ground in a building's shadow keeps the rest: about a quarter of the
 * sunlit ground's light at the reference elevation. Faces turned from the sun keep
 * the light from sunlit ground below them, and the reflection map carries the even part, so glass
 * and water reflect the sky away from the sun a fifth less bright.
 *
 * How dark a shadow is differs by survey more than by place. Half the fill cast with the sun
 * (December 2026) was fitted to one of them, Seattle's NAIP flight of August 2017, whose downtown
 * shadows are near black (L* 7–12). Over 70 landmark sites in 16 areas from Washington to Nara
 * (NAIP, Flanders' and Japan's orthophotos; Qualla's area review), the darkest twentieth of the
 * picture has a median L* of 23 in the photographs, and under Antwerp's streets and Nara's eaves the
 * rig drew the darkest fiftieth at L* 7–13 where they show 22–26: from the air at a slant, crowns
 * and north walls were holes. The shares here draw it at about 13–19.
 *
 * Night keeps its shapes (the medium-fi guide). `nightAmbient` alone put level ground at 1/5000 of
 * day, about 30 times under the darkest value ACES shows as anything but black, so a moonless
 * street was black but for its lamps and windows. `nightFill` adds a deep blue fill under them:
 * ground of albedo 0.3 renders about sRGB 8,20,45, pale paving 21,41,80, asphalt 1,3,11, all
 * well under lamp-lit ground (about 62,57,44 between two lamps). A full Moon high in the sky
 * brings the fill to 1.6 times that (`moonFill`) and its own directional light (`moonIntensity`):
 * about twice the moonless light on level ground, still under a street lamp's.
 */
export const EARTH_LIGHTING: {
  sunIntensity: number;
  moonIntensity: number;
  dayAmbient: number;
  nightAmbient: number;
  nightFill: number;
  nightFillColor: string;
  moonFill: number;
  glowFill: number;
  skyLightSaturation: number;
  referenceElevation: number;
  circumsolar: number;
} = {
  sunIntensity: 4.5,
  moonIntensity: 0.25,
  dayAmbient: 1.7,
  nightAmbient: 0.05,
  nightFill: 0.2,
  nightFillColor: '#5a78b4',
  moonFill: 0.6,
  // Under a lit city's glow (SkyVisual.setSkyGlow 1), a warm fill a quarter of the night's own.
  glowFill: 0.05,
  skyLightSaturation: 0.3,
  referenceElevation: 26,
  circumsolar: 0.2,
};

/**
 * Aerial perspective on a clear day (molen-client's `Renderer.setHaze`, meters): 4% at 500 m, 15%
 * at 2 km and about half at 8 km for ground at sea level, thinning with a 1.2 km scale height so a
 * ridge stands clear of the valley under it, and a little warmer toward the sun. The medium-fi
 * guide's "Air gives depth" rule; weather brings it closer through the fog it sets.
 */
export const EARTH_HAZE: { density: number; scaleHeight: number; warmth: number } = {
  density: 8.1e-5,
  scaleHeight: 1_200,
  warmth: 0.5,
};

/**
 * Open water: a deep teal-blue that stays blue under the sky's reflection. Water absorbs most of
 * the light entering it, so seen from above it is far darker than land; the earlier, lighter teal
 * read as a bright painted sheet beside matched orthophotos.
 */
export const EARTH_WATER_COLOR = '#1b4450';

/**
 * ACES filmic. Khronos PBR Neutral keeps base colors and saturation below the highlights, but its
 * toe subtracts nearly the whole darkest channel from dark colors: shade and asphalt in shadow
 * turned saturated navy, the opposite of a photograph. ACES keeps the palettes' hue and a little
 * extra mid-tone contrast, lets shade read as a cool grey, and pales the sky as a camera does.
 */
export const EARTH_TONE_MAPPING: 'aces' = 'aces';
export const EARTH_EXPOSURE = 1.05;

/** Artificial lights fade in through civil dusk: off at +2°, fully on at -6°. */
export function earthNightFactor(sunAltitudeDeg: number): number {
  if (!Number.isFinite(sunAltitudeDeg)) throw new Error('Sun altitude must be finite');
  const t = Math.max(0, Math.min(1, (2 - sunAltitudeDeg) / 8));
  return t * t * (3 - 2 * t);
}

/**
 * Layer meshes taller than this many meters cast sun shadows: buildings, trees and landmarks.
 * Shrubs, brambles and saplings (up to 3.4 m) stay out of the shadow pass over the whole map,
 * where they drew about a sixth of its triangles for shadows lost under the canopy's. On WebGL
 * those near the camera cast all the same (`SMALL_CASTER`).
 */
export const EARTH_SHADOW_CASTER_HEIGHT = 3.5;

/** three's ACESFilmicToneMapping (sRGB to AP1, the RRT+ODT fit, back), for colors the shader never sees. */
function acesToneMap(color: Color, exposure: number): Color {
  const scale = exposure / 0.6;
  const r = color.r * scale,
    g = color.g * scale,
    b = color.b * scale;
  const fit = (v: number): number =>
    (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.432951) + 0.238081);
  const ar = fit(0.59719 * r + 0.35458 * g + 0.04823 * b);
  const ag = fit(0.076 * r + 0.90834 * g + 0.01566 * b);
  const ab = fit(0.0284 * r + 0.13383 * g + 0.83777 * b);
  const clamp = (v: number): number => Math.min(1, Math.max(0, v));
  return color.setRGB(
    clamp(1.60475 * ar - 0.53108 * ag - 0.07367 * ab),
    clamp(-0.10208 * ar + 1.10813 * ag - 0.00605 * ab),
    clamp(-0.00327 * ar - 0.07276 * ag + 1.07602 * ab),
  );
}

/**
 * The fog color that makes fully hazed geometry match a sky color exactly. `color` is a sky
 * palette entry or scene-linear radiance, as the sky dome draws it. WebGPU fogs before tone
 * mapping, so the radiance is used as given; WebGL fogs after tone mapping (three uploads the
 * uniform in the output color space), so it receives the tone-mapped value. Distant terrain then
 * dissolves into the horizon instead of standing out as a pale band in front of it.
 */
export function earthHazeColor(
  backend: 'webgl' | 'webgpu',
  color: ColorRepresentation,
  out: Color = new Color(),
  exposure: number = EARTH_EXPOSURE,
): Color {
  out.set(color);
  if (backend === 'webgpu') return out;
  return acesToneMap(out, exposure);
}

/** Half-width of the focused shadow map around a walker: 8 cm texels on a 4096 map. */
const WALK_SHADOW_RADIUS = 160;
/** Widest near map: a free camera's from 30 m up. Past it the focused map is as fine by itself. */
const NEAR_SHADOW_REACH = WALK_SHADOW_RADIUS / 3;

/**
 * The square the sun's shadow map covers for a free camera: a little ahead of the walker, car or
 * aircraft, where most of the frame is, and wider the higher a flying camera is. Cast shadows are
 * part of the look (they seat buildings, trees and vehicles on the ground), so every host that
 * enables them should aim them with this. `far` is the wider map for scenery past it
 * (`Renderer.setFarShadowCasters`): around the camera itself, so turning does not move it, and at
 * least 2 km out. Low over a town the focused map is 60 to 400 m across, and without the far
 * one buildings gained their shadows in a ring around the aircraft.
 *
 * `nested` (a WebGL renderer, which can draw one) adds `near`, the finer map in front of a camera
 * close to the ground. The focused map then keeps a street's width down to eye level, where a
 * free camera's used to shrink to 60 m and left everything past that to the far map's 2 m texels.
 */
export function earthShadowFocus(
  mode: 'walk' | 'drive' | 'fly',
  position: readonly [number, number, number],
  direction: readonly [number, number, number],
  ground: number,
  /** Distance to the followed aircraft; zero for a free camera. */
  subjectDistance = 0,
  nested = false,
): {
  center: [number, number, number];
  radius: number;
  near?: { center: [number, number, number]; radius: number };
  far: { center: [number, number, number]; radius: number };
} {
  const [x, y, z] = position;
  const height = Math.max(0, y - ground);
  // What a camera close to the ground looks at: 24 m around it at eye level, more with height or
  // to take in the aircraft it follows.
  const close = Math.max(24 + height, subjectDistance);
  // Above rooftop height cover four times the altitude: the previous 2x footprint ended in the
  // middle of an aircraft's view, leaving a conspicuous boundary across sunlit neighborhoods.
  // Keep the same map resolution; the broader aerial coverage trades texel detail for range.
  const radius =
    mode === 'walk'
      ? WALK_SHADOW_RADIUS
      : mode === 'drive'
        ? 280
        : nested && close <= NEAR_SHADOW_REACH
          ? WALK_SHADOW_RADIUS
          : Math.min(5_000, Math.max(height * 4, close));
  // Texels of 1 to 3 cm on its 3072 map: the shadow of a railing, a ledge, a branch. From higher
  // up the focused map alone is as fine as the screen can show.
  const nearRadius = mode === 'walk' ? 20 : mode === 'drive' ? 32 : close;
  const near = nested && nearRadius <= NEAR_SHADOW_REACH ? nearRadius : undefined;
  const forward = Math.hypot(direction[0], direction[2]) || 1;
  const ahead = (reach: number): [number, number, number] => [
    x + (direction[0] / forward) * reach,
    ground,
    z + (direction[2] / forward) * reach,
  ];
  return {
    center: ahead(radius * 0.5),
    radius,
    ...(near !== undefined ? { near: { center: ahead(near * 0.6), radius: near } } : {}),
    // Texels of 2 to 6 m on its 2048 map: a house's shadow, not a chimney's.
    far: { center: [x, ground, z], radius: Math.min(6_000, Math.max(2_000, radius * 4)) },
  };
}
