// Sky dome and distance haze for real-world views, matched across Three's two shader systems.
// The sky attaches to the scene (outside the rebased world root) and is pinned to the far plane
// under both depth conventions, so it can never cover terrain drawn before it.

import type { SkyVisual } from '@bendyline/molen-client';
import type { SkyData, SkyPalette, WeatherData } from '@bendyline/molen-schema';
import { Color, Fog, type IUniform, MathUtils, Vector3 } from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import type { SkyMesh } from 'three/addons/objects/SkyMesh.js';
import type { NodeBuilder } from 'three/webgpu';
import {
  EARTH_HAZE,
  EARTH_LIGHTING,
  EARTH_SKY_DOME,
  EARTH_SKY_PALETTE,
  earthHazeColor,
} from './look';

/** Shape the existing aerial perspective at weather changes. Humid air softens
 * successive ridges, dry heat warms the sunward side. Visibility remains the
 * weather's own, so the effect never asks the streamer for more terrain. */
export function earthWeatherHaze(weather?: WeatherData): typeof EARTH_HAZE {
  const moisture = MathUtils.clamp((weather?.atmosphere?.relativeHumidity ?? 0.5) - 0.5, -0.5, 0.5);
  const heat = MathUtils.smoothstep(weather?.atmosphere?.temperatureK ?? 288.15, 292, 309);
  return {
    density: EARTH_HAZE.density * (1 + 0.82 * moisture),
    scaleHeight: EARTH_HAZE.scaleHeight,
    warmth: EARTH_HAZE.warmth + heat * 0.18 - moisture * 0.32,
  };
}

/** The sky: where the sun stands, and which of the two sky models draws it. */
export interface EarthSkyStyle {
  /**
   * `physical` (default): three's scattering sky, tuned by the four fields below. `dome`:
   * molen's art-directed sky dome, the medium-fi sky (a saturated zenith over a pale horizon,
   * never white), lit by the shared rig (`EARTH_LIGHTING`) and drawn at `EARTH_SKY_DOME`'s
   * brightness. With the dome the sun's light comes from the sky itself, so `environment.sun`
   * and `environment.ambient` are not used, and the haze takes the dome's horizon.
   */
  model?: 'physical' | 'dome';
  turbidity?: number;
  rayleigh?: number;
  mieCoefficient?: number;
  mieDirectionalG?: number;
  /** Sun angle above the horizon in degrees (default 26). */
  sunElevation?: number;
  /** Sun compass bearing in degrees, 0 north, clockwise (default 138). */
  sunAzimuth?: number;
  /** `dome` only: palette entries over `EARTH_SKY_PALETTE` (the sun's color is `sun`). */
  palette?: Partial<SkyPalette>;
  /** `dome` only: light over `EARTH_LIGHTING` (sun and sky-fill intensities, fill saturation). */
  lighting?: Partial<typeof EARTH_LIGHTING>;
  /** `dome` only: the drawn dome's brightness, default `EARTH_SKY_DOME.brightness`. */
  domeBrightness?: number;
}

/**
 * The `dome` sky model as a sky component: an authored sun at `direction` (toward the sun), the
 * shared palette and rig with the style's entries over them. See `EarthSkyStyle.model`.
 */
export function earthDomeSky(
  style: EarthSkyStyle,
  direction: readonly [number, number, number],
): Extract<SkyData, { mode: 'custom' }> {
  return {
    mode: 'custom',
    sunBody: { direction: [direction[0], direction[1], direction[2]], angularDiameterDeg: 0.53 },
    palette: { ...EARTH_SKY_PALETTE, ...style.palette },
    lighting: { ...EARTH_LIGHTING, ...style.lighting },
    dome: { brightness: style.domeBrightness ?? EARTH_SKY_DOME.brightness },
  };
}

/** The `dome` sky's daytime horizon as drawn (scene-linear), for the haze to dissolve into. */
export function earthDomeHorizon(style: EarthSkyStyle, out: Color = new Color()): Color {
  return out
    .set(style.palette?.dayHorizon ?? EARTH_SKY_PALETTE.dayHorizon)
    .multiplyScalar(style.domeBrightness ?? EARTH_SKY_DOME.brightness);
}

const TWILIGHT = new Color(EARTH_SKY_PALETTE.twilight);

/**
 * The clocked Earth sky's horizon as the haze takes it through dusk and night (scene-linear; pass
 * it to `earthHazeColor`): the dome's horizon for this frame, lifted at night as the dome draws it
 * (`SkyVisual.horizonColor`), warmed through twilight, at the dome's drawn brightness. Distant
 * ground then dissolves into the sky behind it at any hour.
 */
export function earthHazeHorizon(
  sky: Pick<SkyVisual, 'horizonColor' | 'frame'>,
  out: Color = new Color(),
): Color {
  return sky
    .horizonColor(out)
    .lerp(TWILIGHT, Math.sin(Math.PI * sky.frame.daylight) * 0.35)
    .multiplyScalar(EARTH_SKY_DOME.brightness);
}

/**
 * Distance haze in the sky's horizon color (or `color`, read as a sky palette color), converted
 * for the backend so fully hazed ground matches the sky behind it; see `earthHazeColor`.
 */
export function createEarthFog(
  backend: 'webgl' | 'webgpu',
  color: string | Color = EARTH_SKY_PALETTE.dayHorizon,
  exposure?: number,
): Fog {
  const fog = new Fog(0xffffff, 2_000, 20_000);
  earthHazeColor(backend, color, fog.color, exposure);
  return fog;
}

/**
 * Keep neighborhoods clear and let haze build toward the horizon; recede at flight altitude.
 * With `hazed` (the renderer draws aerial perspective, `Renderer.setHaze`), the haze itself
 * shapes depth from a few hundred meters, and this linear fog only closes the far edge of what
 * streams, over its last 30%, so ground ends invisibly; its far distance is the same either way.
 * (Starting it at half the distance hid shores and ridges the haze alone left faintly readable.)
 */
export function updateEarthFog(
  fog: Fog,
  viewDistance: number,
  altitude: number,
  hazed = false,
  humidity = 0.5,
): void {
  fog.far = Math.min(viewDistance * 0.9, Math.max(20_000, altitude * 6));
  const clear = 1 - 0.85 * (MathUtils.clamp(humidity, 0, 1) - 0.5);
  fog.near = hazed
    ? fog.far * 0.7
    : Math.min(fog.far * 0.25, Math.max(2_000 * clear, altitude * 1.5));
}

/**
 * How far terrain needs streaming under `updateEarthFog`'s haze: to where the haze is complete in
 * every corner of the frame, and never past `viewDistance`. Below 3.3 km of altitude the haze is
 * complete at 20 km whatever the tier, while tiers select out to 60-110 km: flying at 900 m, 29%
 * of the tiles in view at Balanced and 43% at Ultra lay wholly behind it, each with its land
 * cover, water and building layers loaded. Use it only where the haze takes the drawn sky's
 * horizon color, so ground that ends inside the haze ends invisibly.
 *
 * three fogs by view depth, not distance, so ground toward a corner of the frame at depth `far`
 * is farther away than `far`: the reach is the fog's far distance over the cosine of the corner's
 * angle from the view axis. Rounded up to 2 km so a climbing camera replans in steps.
 */
export function earthStreamDistance(
  viewDistance: number,
  altitude: number,
  aspect: number,
  verticalFov: number = MathUtils.degToRad(60),
): number {
  if (!(viewDistance > 0) || !Number.isFinite(viewDistance))
    throw new RangeError('View distance must be finite and positive');
  const far = Math.min(viewDistance * 0.9, Math.max(20_000, altitude * 6));
  const half = Math.tan(verticalFov / 2);
  const corner = Math.sqrt(1 + half * half * (1 + Math.max(0, aspect) ** 2));
  return Math.min(viewDistance, Math.ceil((far * corner) / 2_000) * 2_000);
}

/** Default sun height above the horizon, degrees. */
export const EARTH_SUN_ELEVATION = 26;
/** Default sun compass bearing, degrees (0 north, clockwise): the south-east. */
export const EARTH_SUN_AZIMUTH = 138;

/**
 * Unit vector toward the sun in the Earth frame (+X east, +Y up, +Z south) for a compass
 * bearing and an elevation, both in degrees.
 */
export function earthSunDirection(elevation: number, azimuth: number): [number, number, number] {
  // three's spherical azimuth runs from +Z toward +X; +Z is south here, so bearing b is 180° - b.
  const sun = new Vector3().setFromSphericalCoords(
    1,
    MathUtils.degToRad(90 - elevation),
    MathUtils.degToRad(180 - azimuth),
  );
  return [sun.x, sun.y, sun.z];
}

/** A clear physical sky dome for either backend. Add it to `renderer.scene`, not the world root. */
export async function createEarthSky(
  backend: 'webgl' | 'webgpu',
  style: EarthSkyStyle = {},
): Promise<Sky | SkyMesh> {
  const sun = new Vector3(
    ...earthSunDirection(
      style.sunElevation ?? EARTH_SUN_ELEVATION,
      style.sunAzimuth ?? EARTH_SUN_AZIMUTH,
    ),
  );
  const turbidity = style.turbidity ?? 4.2;
  const rayleigh = style.rayleigh ?? 2.15;
  const mieCoefficient = style.mieCoefficient ?? 0.0035;
  const mieDirectionalG = style.mieDirectionalG ?? 0.78;
  let sky: Sky | SkyMesh;
  if (backend === 'webgpu') {
    const { SkyMesh } = await import('three/addons/objects/SkyMesh.js');
    const { Fn, float } = await import('three/tsl');
    const nodeSky = new SkyMesh();
    nodeSky.turbidity.value = turbidity;
    nodeSky.rayleigh.value = rayleigh;
    nodeSky.mieCoefficient.value = mieCoefficient;
    nodeSky.mieDirectionalG.value = mieDirectionalG;
    nodeSky.sunPosition.value.copy(sun);
    // SkyMesh adds animated clouds by default; keep a clear sky.
    nodeSky.cloudCoverage.value = 0;
    // Keep SkyMesh's vertex stack intact (wrapping it loses its varyings in r184); override only
    // the tested depth so it sits on the far plane under either depth convention.
    nodeSky.material.depthNode = Fn((_inputs: unknown[], builder: NodeBuilder) =>
      float(builder.renderer.reversedDepthBuffer ? 0 : 1),
    )();
    sky = nodeSky;
  } else {
    const legacySky = new Sky();
    const uniforms = legacySky.material.uniforms;
    (uniforms.turbidity as IUniform<number>).value = turbidity;
    (uniforms.rayleigh as IUniform<number>).value = rayleigh;
    (uniforms.mieCoefficient as IUniform<number>).value = mieCoefficient;
    (uniforms.mieDirectionalG as IUniform<number>).value = mieDirectionalG;
    (uniforms.sunPosition as IUniform<Vector3>).value.copy(sun);
    legacySky.material.vertexShader = legacySky.material.vertexShader.replace(
      'gl_Position.z = gl_Position.w;',
      '#ifdef USE_REVERSED_DEPTH_BUFFER\n gl_Position.z = 0.0;\n#else\n gl_Position.z = gl_Position.w;\n#endif',
    );
    sky = legacySky;
  }
  sky.name = 'earth-atmosphere';
  sky.scale.setScalar(450_000);
  sky.material.depthTest = true;
  sky.material.depthWrite = false;
  sky.renderOrder = -1_000;
  return sky;
}
