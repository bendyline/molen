import {
  type EarthObserver,
  type SkyData,
  type SkyPalette,
  skySchema,
  type Vec3,
} from '@bendyline/molen-schema';
import * as THREE from 'three';
import {
  groundBounce,
  luminance,
  type SkyReflectionState,
  skyFillColor,
  skyFillRadiance,
} from '../three/sky-reflections';
import {
  CLEAR_CLOUD_LIGHT,
  type CloudLight,
  type CloudLightLayer,
  cloudLight,
  cloudLightGains,
} from '../weather/light';
import { type EarthSkyState, evaluateEarthSky, skyDirection, skyTimeMs } from './astronomy';

const RAD = Math.PI / 180;
/** The sky fill's color under a closed deck. */
const CLOUD_GREY = new THREE.Color('#b9c2cb');
/** Sky motion (radians) before the dome and stars redraw: about half a pixel at 70 degrees. */
const SKY_REDRAW_ANGLE = 4e-4;
/** The dome's vertex grid, which `domeColor` samples. */
const DOME_COLUMNS = 96;
const DOME_ROWS = 48;
/** How far the Sun's glare reaches, in Sun disk radii. */
const GLARE_SPREAD = 16;
/**
 * The Sun's color multiplier, past what tone mapping can show. WebGPU blends before tone mapping,
 * so the glare needs it too: at plain Sun color it would top out grey around a white disk.
 */
const SUN_RADIANCE = 2.5;
const clamp = (x: number): number => Math.max(0, Math.min(1, x));
const rgb = (color: THREE.Color): [number, number, number] => [color.r, color.g, color.b];
function smooth(a: number, b: number, x: number): number {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

/** Below this sun elevation (degrees) the circumsolar share is off; it is full 12° higher. */
const CIRCUMSOLAR_FROM = 8;
/** The largest circumsolar share: the hemisphere's ground half is divided by `1 - share`. */
const CIRCUMSOLAR_MAX = 0.9;

/**
 * The share of the sky's light that comes from around the sun and is cast with it
 * (`lighting.circumsolar`), for a sun at `altitude` degrees whose beam cloud has dimmed from
 * `clearSun` to `sun` (light intensities): none from a low sun, where daylight fades and shadows
 * run long, and less as cloud takes the beam, since an overcast sky lights evenly from everywhere.
 * Daylight is full above 8°, so twilight and the night fill never see it.
 */
export function circumsolarShare(
  share: number | undefined,
  altitude: number,
  clearSun: number,
  sun: number,
): number {
  if (!(share !== undefined && share > 0) || !(clearSun > 0)) return 0;
  const beam = clamp(sun / clearSun);
  return (
    Math.min(CIRCUMSOLAR_MAX, share) *
    beam *
    smooth(CIRCUMSOLAR_FROM, CIRCUMSOLAR_FROM + 12, altitude)
  );
}

/** Add `weight` of the dome's color at `vertex` to `target` (see SkyVisual.domeColor). */
function addDomeCorner(
  target: THREE.Color,
  colors: THREE.BufferAttribute | THREE.InterleavedBufferAttribute,
  vertex: number,
  weight: number,
): void {
  target.r += colors.getX(vertex) * weight;
  target.g += colors.getY(vertex) * weight;
  target.b += colors.getZ(vertex) * weight;
}

export const defaultSkyPalette: Required<SkyPalette> = {
  dayZenith: '#2374c5',
  dayHorizon: '#b8d7eb',
  twilight: '#f78753',
  nightZenith: '#020510',
  nightHorizon: '#121c32',
  ground: '#18212c',
  sun: '#fff4dc',
  moon: '#dae5f5',
  glow: '#5f4c2c',
};

export interface SkyFrame {
  sunDirection: Vec3;
  moonDirection?: Vec3;
  sunDiameterDeg: number;
  moonDiameterDeg: number;
  moonIllumination: number;
  daylight: number;
  starVisibility: number;
  earth?: EarthSkyState;
  /**
   * The night fill's sky radiance (scene-linear), present only while a `lighting.nightFill` is
   * adding light: what clouds take as the sky above them at night.
   */
  nightSky?: Vec3;
  /**
   * The city sky glow's radiance (scene-linear), present only while `setSkyGlow` lights a
   * night: what cloud bases over a city take from below.
   */
  nightGlow?: Vec3;
}

/** The share of the night fill that level ground sends back up, onto walls and undersides. */
const NIGHT_GROUND_ALBEDO = 0.3;
/** How strongly a sky glow of 1 tints the drawn horizon, and how fast it fades upward. */
const GLOW_DOME = 0.22;
const GLOW_FALLOFF = 10;

export interface SkyStar {
  /** Unit direction in the unrotated star sphere. Earth skies use J2000 equatorial XYZ. */
  direction: Vec3;
  magnitude: number;
  color?: string;
}

export interface SkyVisualOptions {
  /**
   * The star catalog: `decodeStarCatalog` of the `molen.sky` pack for Earth, or an authored
   * world's own. Without one the sky has no stars.
   */
  stars?: readonly SkyStar[];
  shadows?: 'off' | 'low' | 'medium' | 'high';
}

function mesh(
  geometry: THREE.BufferGeometry,
  order: number,
  transparent = false,
): THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> {
  geometry.setAttribute(
    'color',
    new THREE.Float32BufferAttribute(
      new Float32Array(geometry.getAttribute('position').count * 4),
      4,
    ),
  );
  const result = new THREE.Mesh(
    geometry,
    new THREE.MeshBasicMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
      depthTest: false,
      depthWrite: false,
      fog: false,
      transparent,
    }),
  );
  result.renderOrder = order;
  result.frustumCulled = false;
  return result;
}

/**
 * The Sun's glare, which is what makes the real disk look far larger than its half degree: a unit
 * disk facing +Z whose vertex alpha falls with the inverse square of the angle, as veiling glare
 * does in the eye, windowed to reach zero at the rim. The material sets its color and strength.
 * It draws over the disk, which would otherwise tone map dimmer than the glare around it, and
 * under the Moon, which can cover it.
 */
function sunGlare(): ReturnType<typeof mesh> {
  const glare = mesh(new THREE.RingGeometry(0, 1, 32, 16), -65, true);
  glare.material.blending = THREE.AdditiveBlending;
  const positions = glare.geometry.getAttribute('position');
  const colors = glare.geometry.getAttribute('color');
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const y = positions.getY(i);
    // Squaring crowds the rings toward the center, where the falloff is steepest.
    const ring = Math.hypot(x, y);
    const r = ring * ring;
    positions.setXY(i, x * ring, y * ring);
    colors.setXYZW(i, 1, 1, 1, (1 - r * r) ** 2 / (1 + (r / 0.12) ** 2));
  }
  return glare;
}

interface CatalogStar {
  direction: THREE.Vector3;
  color: THREE.Color;
  magnitude: number;
}

/** Seven vertices per star (a centre and six rim points), fanned into six triangles. */
function starGeometry(count: number): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(new Float32Array(count * 7 * 3), 3),
  );
  const indices: number[] = [];
  for (let i = 0; i < count; i++) {
    for (let j = 0; j < 6; j++) indices.push(i * 7, i * 7 + j + 1, i * 7 + ((j + 1) % 6) + 1);
  }
  geometry.setIndex(indices);
  return geometry;
}

/** Star colour from its B−V colour index. */
export function starColor(bv: number): THREE.Color {
  return new THREE.Color('#b6d1ff')
    .lerp(new THREE.Color('#fff4e8'), smooth(-0.3, 0.5, bv))
    .lerp(new THREE.Color('#ffb46c'), smooth(0.5, 1.8, bv));
}

/**
 * Generic clear-sky dome, celestial spheres, batched stars and lighting, using standard
 * materials on WebGL and WebGPU. A separate background scene avoids far-plane, reverse-depth,
 * logarithmic-depth and floating-origin coupling. No textures, shaders or network requests.
 */
export class SkyVisual {
  readonly scene: THREE.Scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera = new THREE.PerspectiveCamera(60, 1, 0.01, 10);
  readonly lights: THREE.Group = new THREE.Group();
  readonly sunLight: THREE.DirectionalLight = new THREE.DirectionalLight();
  readonly moonLight: THREE.DirectionalLight = new THREE.DirectionalLight();
  readonly ambientLight: THREE.HemisphereLight = new THREE.HemisphereLight();
  readonly data: SkyData;
  private readonly dome = mesh(new THREE.SphereGeometry(2, DOME_COLUMNS, DOME_ROWS), -100);
  private readonly sun = mesh(new THREE.SphereGeometry(1, 32, 16), -70, true);
  private readonly glare = sunGlare();
  private readonly moon = mesh(new THREE.SphereGeometry(1, 64, 32), -60, true);
  private readonly stars: ReturnType<typeof mesh>;
  private catalog: readonly CatalogStar[];
  private readonly palette: Record<keyof Required<SkyPalette>, THREE.Color>;
  private lastTime: number | undefined;
  /**
   * What the dome's colors and the stars were last written for. The sun and the sky turn a
   * quarter of a degree a minute: rewriting the dome and every star each second cost a frame
   * 3-5 ms for changes far below a pixel, so they are rewritten once those changes could show.
   */
  private drawnDome:
    | { sun: THREE.Vector3; daylight: number; lift: number; glow: number }
    | undefined;
  /** This frame's night palette multiplier (see `nightLift`); exactly 1 by day. */
  private lift = 1;
  /** City sky glow, 0-1 in 32 steps (`setSkyGlow`), and whether it changed since `update`. */
  private skyGlow = 0;
  private glowChanged = false;
  private readonly scratchColor = new THREE.Color();
  /** This frame's glow on the drawn horizon (`skyGlow` at night, 0 by day). */
  private nightGlow = 0;
  /** `lighting.nightFillColor` (or the night horizon) at unit luminance. */
  private readonly nightFillColor: THREE.Color;
  /** `palette.glow` at unit luminance, the color of the glow's fill. */
  private readonly glowFillColor: THREE.Color;
  private drawnStars:
    | { rotation: THREE.Matrix4; visibility: number; moon: THREE.Vector3 | undefined }
    | undefined;
  private cloudAttenuation = 0;
  private directCloudAttenuation = 0;
  /** Set by `setCloudLayers`; replaces the attenuation above while present. */
  private cloudLayers: readonly CloudLightLayer[] | undefined;
  private currentCloudLight: CloudLight = CLEAR_CLOUD_LIGHT;
  private currentFrame!: SkyFrame;
  private currentReflections!: SkyReflectionState;
  private disposed = false;

  constructor(data: SkyData, options: SkyVisualOptions = {}) {
    this.data = skySchema.parse(data);
    if (this.data.mode === 'custom') {
      skyDirection(this.data.sunBody.direction);
      if (this.data.moonBody) skyDirection(this.data.moonBody.direction);
    }
    this.palette = Object.fromEntries(
      Object.entries({ ...defaultSkyPalette, ...data.palette }).map(([key, value]) => [
        key,
        new THREE.Color(value),
      ]),
    ) as typeof this.palette;
    this.nightFillColor = new THREE.Color(
      data.lighting?.nightFillColor ?? data.palette?.nightHorizon ?? defaultSkyPalette.nightHorizon,
    );
    const fillLuminance = luminance(this.nightFillColor);
    if (fillLuminance > 0) this.nightFillColor.multiplyScalar(1 / fillLuminance);
    this.glowFillColor = this.palette.glow.clone();
    const glowLuminance = luminance(this.glowFillColor);
    if (glowLuminance > 0) this.glowFillColor.multiplyScalar(1 / glowLuminance);
    this.scene.name = 'molen:sky';
    this.lights.name = 'molen:sky-lights';
    this.dome.name = 'molen:sky-dome';
    this.glare.name = 'molen:sky-sun-glare';
    this.sun.name = 'molen:sky-sun';
    this.moon.name = 'molen:sky-moon';
    // Each star is a small six-segment radial splat in one mesh, including a soft alpha edge.
    // Unlike GL_POINTS, this renders at the same angular size on native WebGPU.
    this.catalog = this.catalogFrom(options.stars);
    this.stars = mesh(starGeometry(this.catalog.length), -80, true);
    this.stars.material.blending = THREE.AdditiveBlending;
    this.stars.name = 'molen:sky-stars';
    this.scene.add(this.dome, this.stars, this.sun, this.glare, this.moon);
    this.lights.add(
      this.ambientLight,
      this.sunLight,
      this.sunLight.target,
      this.moonLight,
      this.moonLight.target,
    );
    const shadows = options.shadows ?? 'off';
    if (shadows !== 'off' && data.lighting?.castShadow !== false) {
      this.sunLight.castShadow = true;
      const size = { low: 1024, medium: 2048, high: 4096 }[shadows];
      this.sunLight.shadow.mapSize.set(size, size);
      Object.assign(this.sunLight.shadow.camera, {
        near: 0.5,
        far: 500,
        left: -50,
        right: 50,
        top: 50,
        bottom: -50,
      });
      this.sunLight.shadow.camera.updateProjectionMatrix();
    }
    this.update(0);
  }

  get frame(): SkyFrame {
    return this.currentFrame;
  }

  /**
   * Local mean solar time at the observer, 0-24 hours: an Earth sky's clock plus its longitude,
   * so night lights follow a place's own evening whatever the viewer's time zone. Undefined for
   * an authored sky.
   */
  get solarHour(): number | undefined {
    const earth = this.currentFrame.earth;
    if (earth === undefined || this.data.mode !== 'earth') return undefined;
    const hours = earth.utcMs / 3_600_000 + this.data.observer.longitude / 15;
    return ((hours % 24) + 24) % 24;
  }

  /**
   * The sky as the dome draws it, clear: the horizon's color into `horizon` and the zenith's into
   * `zenith`, between which it goes by the sine of the elevation to the power 0.45. Returns the
   * share of it that clouds cover.
   */
  drawnSky(horizon: THREE.Color, zenith: THREE.Color): number {
    const { daylight } = this.currentFrame;
    const brightness = this.data.dome?.brightness ?? 1;
    this.horizonColor(horizon).multiplyScalar(brightness);
    zenith
      .copy(this.palette.nightZenith)
      .multiplyScalar(this.lift)
      .lerp(this.palette.dayZenith, daylight)
      .multiplyScalar(brightness);
    return this.currentReflections?.clouds ?? 0;
  }

  /**
   * This frame's horizon palette color before the dome's drawn brightness: the night horizon
   * (lifted at night by `dome.nightBrightness` and the Moon) toward the day horizon by daylight.
   * Hosts that fog toward the drawn horizon start from it, so hazed ground meets the sky at night.
   */
  horizonColor(out: THREE.Color = new THREE.Color()): THREE.Color {
    out
      .copy(this.palette.nightHorizon)
      .multiplyScalar(this.lift)
      .lerp(this.palette.dayHorizon, this.currentFrame.daylight);
    // The city's glow, as the dome draws it on the horizon (before its brightness).
    if (this.nightGlow > 0)
      out.add(
        this.scratchColor
          .copy(this.palette.glow)
          .multiplyScalar((this.nightGlow * GLOW_DOME) / this.domeBrightness()),
      );
    return out;
  }

  private domeBrightness(): number {
    return this.data.dome?.brightness ?? 1;
  }

  /**
   * How much brighter the night palette is drawn than the day's `dome.brightness`: by
   * `dome.nightBrightness`, and more under a high bright Moon (`lighting.moonFill`).
   */
  private nightLift(moonUp: number): number {
    const brightness = this.data.dome?.brightness ?? 1;
    const night = this.data.dome?.nightBrightness ?? brightness;
    return (night / brightness) * (1 + (this.data.lighting?.moonFill ?? 0) * moonUp);
  }

  /** Sky radiance for the viewer's shared PBR environment, sampled with the celestial frame. */
  get reflectionState(): SkyReflectionState {
    return this.currentReflections;
  }

  /**
   * Diffuse cloud lighting; actual celestial occlusion comes from the cloud layer geometry.
   * `direct` dims the sun and moon (default `value`); with spatial cloud shadows it is 0, since
   * the shadows themselves take light away where clouds cover the sun.
   */
  setCloudAttenuation(value: number, direct: number = value): void {
    const next = clamp(value);
    const nextDirect = clamp(direct);
    if (
      this.cloudLayers === undefined &&
      next === this.cloudAttenuation &&
      nextDirect === this.directCloudAttenuation
    )
      return;
    this.cloudLayers = undefined;
    this.cloudAttenuation = next;
    this.directCloudAttenuation = nextDirect;
    this.lastTime = undefined;
  }

  /**
   * The sky's cloud layers (see `cloudLight` in weather/light.ts), in place of
   * `setCloudAttenuation`: the sun keeps the beam the clouds let through (less what spatial cloud
   * shadows take on the ground), the sky fill carries the light they scatter on, and both are held
   * near a clear day's brightness as the beam goes, as an eye adapts. `undefined` is a clear sky.
   * Pass the same array again for the same sky: a new array is taken as a change.
   */
  setCloudLayers(layers: readonly CloudLightLayer[] | undefined): void {
    if (layers === this.cloudLayers && this.cloudAttenuation === 0) return;
    this.cloudLayers = layers;
    this.cloudAttenuation = 0;
    this.directCloudAttenuation = 0;
    this.lastTime = undefined;
  }

  /**
   * How much a city lights its own night sky, 0-1: a warm glow on the horizon (`palette.glow`),
   * in the haze and on cloud bases, and a little fill (`lighting.glowFill`), at night only. A
   * host measures it from lit streets around the camera; it changes in steps of 1/32, so a slowly
   * moving value redraws the dome now and then, never the stars.
   */
  setSkyGlow(value: number): void {
    if (!Number.isFinite(value)) throw new Error('Sky glow must be finite');
    const next = Math.round(clamp(value) * 32) / 32;
    if (next === this.skyGlow) return;
    this.skyGlow = next;
    this.glowChanged = true;
  }

  /** How this frame's clouds pass the light, at the sun's current height (clear without layers). */
  get cloudLight(): CloudLight {
    return this.currentCloudLight;
  }

  /** Move an Earth observer without rebuilding the dome, bodies or star catalog. */
  setObserver(observer: EarthObserver): void {
    if (this.disposed) throw new Error('SkyVisual has been disposed');
    if (this.data.mode !== 'earth') throw new Error('Only Earth skies have an observer');
    const next = skySchema.parse({ ...this.data, observer });
    if (next.mode === 'earth') this.data.observer = next.observer;
    this.lastTime = undefined;
  }

  /** Seek in simulation seconds. Earth render samples use a stable one-second UTC grid. */
  update(simulationSeconds: number): SkyFrame {
    if (this.disposed) throw new Error('SkyVisual has been disposed');
    if (!Number.isFinite(simulationSeconds)) throw new Error('Sky simulation time must be finite');
    const data = this.data;
    const time =
      data.mode === 'earth' ? Math.floor(skyTimeMs(data.time, simulationSeconds) / 1000) * 1000 : 0;
    if (time === this.lastTime && !this.glowChanged) return this.currentFrame;
    this.glowChanged = false;
    // A forced update (a new observer, star catalog or cloud cover) rewrites everything.
    if (this.lastTime === undefined) {
      this.drawnDome = undefined;
      this.drawnStars = undefined;
    }
    this.lastTime = time;
    const earth = data.mode === 'earth' ? evaluateEarthSky(time, data.observer) : undefined;
    const sunDirection =
      earth?.sun.direction ??
      skyDirection(data.mode === 'custom' ? data.sunBody.direction : [0, 1, 0]);
    const moonDirection =
      earth?.moon.direction ??
      (data.mode === 'custom' && data.moonBody ? skyDirection(data.moonBody.direction) : undefined);
    const sunVector = new THREE.Vector3(...sunDirection);
    const moonVector = moonDirection ? new THREE.Vector3(...moonDirection) : undefined;
    const moonIllumination =
      earth?.moon.illuminatedFraction ?? (moonVector ? (1 - moonVector.dot(sunVector)) / 2 : 0);
    const altitude = Math.asin(sunDirection[1]) / RAD;
    const daylight = smooth(-12, 8, altitude);
    // A bright Moon well up lifts the night sky and its fill (lighting.moonFill).
    const moonUp = moonIllumination * smooth(0, 0.3, moonDirection?.[1] ?? -1);
    this.lift = daylight < 1 ? this.nightLift(moonUp) : 1;
    this.nightGlow = daylight < 1 ? this.skyGlow * (1 - daylight) : 0;
    const starVisibility =
      (1 - smooth(-18, -4, altitude)) *
      (1 - 0.65 * moonIllumination * smooth(0, 0.5, moonDirection?.[1] ?? -1));
    const sunDiameterDeg =
      earth?.sun.angularDiameterDeg ??
      (data.mode === 'custom' ? (data.sunBody.angularDiameterDeg ?? 0.53) : 0.53);
    const moonDiameterDeg =
      earth?.moon.angularDiameterDeg ??
      (data.mode === 'custom' ? (data.moonBody?.angularDiameterDeg ?? 0.53) : 0.53);
    this.currentFrame = {
      sunDirection,
      ...(moonDirection ? { moonDirection } : {}),
      sunDiameterDeg,
      moonDiameterDeg,
      moonIllumination,
      daylight,
      starVisibility,
      ...(earth ? { earth } : {}),
    };
    this.updateDome(altitude, sunVector, daylight);
    this.updateBody(this.sun, sunVector, sunDiameterDeg * (data.sun?.size ?? 1), sunVector, false);
    this.sun.visible = data.sun?.visible !== false && this.sun.visible;
    this.updateGlare(sunVector, altitude);
    this.moon.visible = false;
    if (moonVector && data.moon?.visible !== false)
      this.updateBody(
        this.moon,
        moonVector,
        moonDiameterDeg * (data.moon?.size ?? 1),
        sunVector,
        true,
      );
    const rotation = new THREE.Matrix4();
    if (earth)
      rotation.makeBasis(
        ...(earth.starBasis.map((v) => new THREE.Vector3(...v)) as [
          THREE.Vector3,
          THREE.Vector3,
          THREE.Vector3,
        ]),
      );
    else if (data.mode === 'custom')
      rotation.makeRotationFromEuler(
        new THREE.Euler(
          ...((data.starRotationDeg ?? [0, 0, 0]).map((v) => v * RAD) as [number, number, number]),
        ),
      );
    this.updateStars(
      rotation,
      starVisibility,
      moonVector,
      moonDiameterDeg * (data.moon?.size ?? 1),
    );

    const light = data.lighting;
    this.sunLight.color
      .copy(this.palette.sun)
      .lerp(this.palette.twilight, 1 - smooth(0, 18, altitude));
    this.sunLight.intensity = (light?.sunIntensity ?? 3) * smooth(-0.8, 8, altitude);
    this.moonLight.color.copy(this.palette.moon);
    this.moonLight.intensity =
      (light?.moonIntensity ?? 0.12) *
      moonIllumination *
      smooth(0, 0.2, moonDirection?.[1] ?? -1) *
      (1 - daylight);
    this.ambientLight.color.copy(this.palette.nightHorizon).lerp(this.palette.dayHorizon, daylight);
    this.ambientLight.groundColor.copy(this.palette.ground);
    this.ambientLight.intensity =
      (light?.nightAmbient ?? 0.025) * (1 - daylight) + (light?.dayAmbient ?? 0.6) * daylight;
    // Exposure adaptation: above the reference elevation a level surface in sun keeps the light
    // it gets at that elevation, so a midday scene is not brighter than its authored colors.
    const reference = light?.referenceElevation;
    if (reference !== undefined && altitude > reference) {
      // What the sky gives a level surface: the hemisphere's intensity times its sky color.
      const fill = this.ambientLight.intensity * luminance(this.ambientLight.color);
      const level = (degrees: number): number =>
        fill + this.sunLight.intensity * Math.sin(degrees * RAD);
      const scale = level(reference) / level(altitude);
      this.sunLight.intensity *= scale;
      this.ambientLight.intensity *= scale;
    }
    // The sun before cloud dims its beam: what survives is how much circumsolar sky there is.
    const clearSun = this.sunLight.intensity;
    let cover = this.cloudAttenuation;
    this.currentCloudLight =
      this.cloudLayers === undefined
        ? CLEAR_CLOUD_LIGHT
        : cloudLight(this.cloudLayers, Math.sin(altitude * RAD));
    if (this.cloudLayers !== undefined) {
      const light = this.currentCloudLight;
      // Level ground under this clear rig: the sun's share and the sky fill's.
      const fill = this.ambientLight.intensity * luminance(this.ambientLight.color);
      const sun = this.sunLight.intensity * Math.max(0, Math.sin(altitude * RAD));
      const gains = cloudLightGains(light, sun, fill);
      this.sunLight.intensity *= gains.direct;
      this.moonLight.intensity *= light.unshadowedBeam;
      cover = light.cover;
      // An overcast sky is grey: keep the fill's level-ground light as the color greys.
      this.ambientLight.color.lerp(CLOUD_GREY, cover * daylight * 0.6);
      const greyed = luminance(this.ambientLight.color);
      this.ambientLight.intensity = greyed > 1e-6 ? (gains.diffuse * fill) / greyed : 0;
    } else {
      this.sunLight.intensity *= 1 - this.directCloudAttenuation * 0.92;
      this.moonLight.intensity *= 1 - this.directCloudAttenuation * 0.9;
      this.ambientLight.intensity *= 1 - this.cloudAttenuation * 0.2;
      this.ambientLight.color.lerp(CLOUD_GREY, this.cloudAttenuation * daylight * 0.6);
    }
    // Ground bounce comes from sunlit ground, whose light the circumsolar share below does not
    // change: measure it, and the map's ground half, before the share moves.
    const bounce = groundBounce(
      this.ambientLight.intensity,
      this.sunLight.intensity,
      Math.sin(altitude * RAD),
    );
    const groundRadiance = this.ambientLight.intensity / Math.PI;
    // The dome keeps its art-directed colors; the light it casts can be less saturated, since a
    // deep zenith blue would otherwise tint every face in shade (most of all roofs) navy.
    const saturation = Math.max(0, Math.min(1, light?.skyLightSaturation ?? 1));
    const cast = (color: THREE.Color): THREE.Color => {
      const grey = luminance(color);
      return color.setRGB(
        grey + (color.r - grey) * saturation,
        grey + (color.g - grey) * saturation,
        grey + (color.b - grey) * saturation,
      );
    };
    const skyZenith = cast(this.palette.nightZenith.clone().lerp(this.palette.dayZenith, daylight));
    const skyHorizon = cast(
      this.palette.nightHorizon.clone().lerp(this.palette.dayHorizon, daylight),
    );
    this.moveCircumsolarSky(
      circumsolarShare(light?.circumsolar, altitude, clearSun, this.sunLight.intensity),
      altitude,
      skyFillColor(skyZenith, skyHorizon),
    );
    // While the filtered map is active it replaces the hemisphere's diffuse light (see the
    // renderer), so it must carry the same irradiance: the PBR shader integrates radiance over the
    // hemisphere (π), as in reflectionStateFromLights. Unscaled palette radiance made the sky
    // light about three times `dayAmbient`, a flat blue fill that washed out sunlit contrast, and
    // radiance graded to the palette's dark zenith less than half of it (see skyFillRadiance).
    const radiance = this.ambientLight.intensity / Math.PI;
    const sky = skyFillRadiance(skyZenith, skyHorizon, radiance);
    this.currentReflections = {
      zenith: sky.zenith,
      horizon: sky.horizon,
      ground: rgb(
        this.palette.ground
          .clone()
          .multiplyScalar((0.08 + daylight * 0.92) * bounce * groundRadiance),
      ),
      twilight: rgb(this.palette.twilight.clone().multiplyScalar(radiance)),
      twilightStrength: smooth(-18, -4, altitude) * (1 - smooth(0, 16, altitude)),
      sunDirection,
      sunColor: rgb(this.palette.sun.clone().multiplyScalar(radiance)),
      sunGlow: smooth(-2, 5, altitude) * 0.22,
      clouds: cover,
    };
    if (daylight < 1) this.addNightFill(daylight, moonUp * (1 - 0.85 * cover), cover);
    return this.currentFrame;
  }

  /**
   * `lighting.circumsolar`: move `share` of the sky's light on a level surface into the sunlight,
   * which casts shadows, so whatever shadows the sun shadows the bright sky around it too. Level
   * ground in sun receives the same light as before, in the same color while the reflection map
   * lights the scene: the moved light keeps `skyColor`, the color the map's sky lights a level
   * surface with (`skyFillColor`), so the sun's color becomes a blend of its own and the sky's, at
   * the sun's luminance. Ground in a cast shadow, and a face turned from the sun, keep
   * `1 - share` of the sky's light. The hemisphere's ground half (light from sunlit ground below)
   * is kept as it was, in the hemisphere light and in the reflection map.
   */
  private moveCircumsolarSky(share: number, altitude: number, skyColor: THREE.Color): void {
    if (!(share > 0)) return;
    const sinAltitude = Math.sin(altitude * RAD);
    const sun = this.sunLight;
    const sunLuminance = luminance(sun.color);
    const ambient = this.ambientLight;
    const sky = ambient.intensity * luminance(ambient.color);
    const skyLuminance = luminance(skyColor);
    if (!(sinAltitude > 0) || !(sunLuminance > 0) || !(skyLuminance > 0)) return;
    // The moved light per unit of N·L (on a face square to the sun), as luminance and as a color.
    const moved = (share * sky) / sinAltitude;
    const light = sun.color
      .clone()
      .multiplyScalar(sun.intensity)
      .add(skyColor.clone().multiplyScalar(moved / skyLuminance));
    sun.intensity += moved / sunLuminance;
    sun.color.copy(light.multiplyScalar(1 / sun.intensity));
    ambient.intensity *= 1 - share;
    ambient.groundColor.multiplyScalar(1 / (1 - share));
  }

  /**
   * `lighting.nightFill` on top of the rig's own night light, in both of the forms the sky's
   * light takes (the hemisphere light, and the reflection map that replaces it while active), so
   * the two agree. Only below full daylight, so a day frame is untouched.
   */
  private addNightFill(daylight: number, moonUp: number, cover: number): void {
    const light = this.data.lighting;
    const fill = (light?.nightFill ?? 0) * (1 + (light?.moonFill ?? 0) * moonUp) * (1 - daylight);
    // A city's glow lights the ground too, more under cloud, which sends it back down.
    const glow = (light?.glowFill ?? 0) * this.nightGlow * (1 + 0.8 * cover);
    if (this.nightGlow > 0) {
      const g = this.palette.glow;
      this.currentFrame.nightGlow = [
        g.r * this.nightGlow,
        g.g * this.nightGlow,
        g.b * this.nightGlow,
      ];
    }
    if (!(fill > 0) && !(glow > 0)) return;
    // The fill and the glow as one color: each normalized to unit luminance, weighted.
    const color = this.nightFillColor
      .clone()
      .multiplyScalar(fill)
      .add(this.glowFillColor.clone().multiplyScalar(glow));
    const total = fill + glow;
    color.multiplyScalar(1 / total);
    const ambient = this.ambientLight;
    // Sky and ground irradiance, the rig's plus the fill's. The rig's ground dims as the map's
    // does (it is the sunlit ground's color); the fill's ground sends back what it receives.
    const sky = ambient.color.clone().multiplyScalar(ambient.intensity);
    sky.add(color.clone().multiplyScalar(total));
    const ground = this.palette.ground
      .clone()
      .multiplyScalar(ambient.intensity * (0.08 + daylight * 0.92));
    ground.add(color.clone().multiplyScalar(total * NIGHT_GROUND_ALBEDO));
    const intensity = ambient.intensity + total;
    ambient.intensity = intensity;
    ambient.color.copy(sky).multiplyScalar(1 / intensity);
    ambient.groundColor.copy(ground).multiplyScalar(1 / intensity);
    // The map: a uniform sky of the fill's radiance lights a level surface with exactly `total`.
    const radiance = total / Math.PI;
    const add = (
      base: readonly [number, number, number],
      scale: number,
    ): [number, number, number] => [
      base[0] + color.r * scale,
      base[1] + color.g * scale,
      base[2] + color.b * scale,
    ];
    const state = this.currentReflections;
    this.currentReflections = {
      ...state,
      zenith: add(state.zenith, radiance),
      horizon: add(state.horizon, radiance),
      ground: add(state.ground, radiance * NIGHT_GROUND_ALBEDO),
      fill: [color.r * radiance, color.g * radiance, color.b * radiance],
    };
    this.currentFrame.nightSky = [color.r * radiance, color.g * radiance, color.b * radiance];
  }

  /** Copy view orientation/projection only; celestial bodies never translate with the camera. */
  prepareCamera(camera: THREE.Camera): void {
    camera.updateWorldMatrix(true, false);
    camera.getWorldQuaternion(this.camera.quaternion);
    if (camera instanceof THREE.PerspectiveCamera) {
      this.camera.projectionMatrix.copy(camera.projectionMatrix);
      // A sky has its own safe clip range; copy lens/view-offset settings, not scene distances.
      this.camera.fov = camera.fov;
      this.camera.aspect = camera.aspect;
      this.camera.zoom = camera.zoom;
      this.camera.filmGauge = camera.filmGauge;
      this.camera.filmOffset = camera.filmOffset;
      this.camera.view = camera.view ? { ...camera.view } : null;
    } else if (camera instanceof THREE.OrthographicCamera) {
      this.camera.fov = 60;
      this.camera.aspect = (camera.right - camera.left) / (camera.top - camera.bottom);
      this.camera.zoom = 1;
      this.camera.filmOffset = 0;
      this.camera.view = null;
    }
    this.camera.coordinateSystem = camera.coordinateSystem;
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld();
    // Lights and targets follow the rebased camera together, preserving the celestial direction
    // while keeping the finite shadow frustum near the viewer in large worlds.
    const center = camera.getWorldPosition(new THREE.Vector3());
    this.sunLight.target.position.copy(center);
    this.sunLight.position
      .copy(center)
      .addScaledVector(new THREE.Vector3(...this.frame.sunDirection), 200);
    this.moonLight.target.position.copy(center);
    this.moonLight.position
      .copy(center)
      .addScaledVector(new THREE.Vector3(...(this.frame.moonDirection ?? [0, -1, 0])), 200);
  }

  private updateDome(altitude: number, sun: THREE.Vector3, daylight: number): void {
    const drawn = this.drawnDome;
    const lift = this.lift;
    const nightGlow = this.nightGlow;
    // About 0.02 degrees of sun, a few seconds of its travel.
    if (
      drawn !== undefined &&
      drawn.sun.distanceToSquared(sun) < SKY_REDRAW_ANGLE ** 2 &&
      Math.abs(drawn.daylight - daylight) < 1e-3 &&
      Math.abs(drawn.lift - lift) < 1e-3 * lift &&
      drawn.glow === nightGlow
    )
      return;
    this.drawnDome = { sun: sun.clone(), daylight, lift, glow: nightGlow };
    const colors = this.dome.geometry.getAttribute('color');
    const positions = this.dome.geometry.getAttribute('position');
    // `lift` is exactly 1 by day, so these are the palette's own lerps there.
    const horizon = this.palette.nightHorizon
      .clone()
      .multiplyScalar(lift)
      .lerp(this.palette.dayHorizon, daylight);
    const zenith = this.palette.nightZenith
      .clone()
      .multiplyScalar(lift)
      .lerp(this.palette.dayZenith, daylight);
    const twilight = smooth(-18, -4, altitude) * (1 - smooth(0, 16, altitude));
    // The drawn dome only: the sky light and reflections keep the palette's brightness.
    const brightness = this.data.dome?.brightness ?? 1;
    const color = new THREE.Color();
    const dir = new THREE.Vector3();
    for (let i = 0; i < positions.count; i++) {
      dir.fromBufferAttribute(positions, i).normalize();
      color.copy(horizon).lerp(zenith, clamp(dir.y) ** 0.45);
      const nearSun = clamp((dir.dot(sun) + 1) / 2) ** 8;
      color.lerp(
        this.palette.twilight,
        twilight * Math.exp(-Math.abs(dir.y) * 7) * (0.25 + 0.7 * nearSun),
      );
      if (dir.y < 0)
        color.lerp(
          this.palette.ground.clone().multiplyScalar(0.08 + daylight * 0.92),
          smooth(0, 0.2, -dir.y),
        );
      // Clear-sky forward glow. Distance haze and volumetric scattering are separate concerns.
      const glow = clamp(dir.dot(sun)) ** 96 * smooth(-2, 5, altitude) * 0.22;
      color.lerp(this.palette.sun, glow).multiplyScalar(brightness);
      // A lit city's glow on the horizon, warm and low, fading below it into the ground.
      if (nightGlow > 0 && dir.y > -0.2)
        color.add(
          this.scratchColor
            .copy(this.palette.glow)
            .multiplyScalar(
              nightGlow *
                GLOW_DOME *
                Math.exp(-Math.abs(dir.y) * GLOW_FALLOFF) *
                smooth(-0.2, 0, dir.y),
            ),
        );
      colors.setXYZW(i, color.r, color.g, color.b, 1);
    }
    colors.needsUpdate = true;
  }

  private updateBody(
    body: ReturnType<typeof mesh>,
    direction: THREE.Vector3,
    diameter: number,
    sun: THREE.Vector3,
    lunar: boolean,
  ): void {
    const radius = Math.sin((Math.min(170, diameter) * RAD) / 2);
    body.position.copy(direction);
    body.scale.setScalar(radius);
    body.visible = direction.y + radius > 0;
    const positions = body.geometry.getAttribute('position');
    const colors = body.geometry.getAttribute('color');
    const base = lunar ? this.palette.moon : this.sunColor(direction);
    const earthshine = (this.data.moon?.earthshine ?? 0.025) * (1 - this.currentFrame.daylight);
    const normal = new THREE.Vector3();
    const toward = new THREE.Vector3();
    const behind = new THREE.Color(0, 0, 0);
    for (let i = 0; i < positions.count; i++) {
      normal.fromBufferAttribute(positions, i).normalize();
      const illumination = lunar ? earthshine + Math.max(0, normal.dot(sun)) * 0.975 : SUN_RADIANCE;
      // Subtle procedural albedo variation; an artistic moon surface, not a lunar atlas.
      const albedo = lunar
        ? 0.85 +
          0.15 * Math.sin(normal.x * 27 + Math.sin(normal.y * 19) * 2) * Math.sin(normal.z * 21)
        : 1;
      // The bright air in front of the Moon adds to its light, so a daytime Moon's unlit side
      // matches the sky beside it. It stays opaque, and so still covers the Sun and stars.
      if (lunar) {
        toward.copy(direction).addScaledVector(normal, radius).normalize();
        this.domeColor(toward, behind);
      }
      colors.setXYZW(
        i,
        behind.r + base.r * illumination * albedo,
        behind.g + base.g * illumination * albedo,
        behind.b + base.b * illumination * albedo,
        smooth(-0.0003, 0.0003, direction.y + normal.y * radius),
      );
    }
    colors.needsUpdate = true;
    // A sphere must show only its near-facing surface for correct lunar phases.
    body.material.side = THREE.FrontSide;
  }

  private sunColor(direction: THREE.Vector3): THREE.Color {
    return this.palette.sun.clone().lerp(this.palette.twilight, 1 - smooth(0, 0.2, direction.y));
  }

  private updateGlare(sun: THREE.Vector3, altitude: number): void {
    this.glare.visible = this.sun.visible;
    this.glare.position.copy(sun);
    this.glare.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), sun);
    this.glare.scale.setScalar(this.sun.scale.x * GLARE_SPREAD);
    this.glare.material.color.copy(this.sunColor(sun)).multiplyScalar(SUN_RADIANCE);
    this.glare.material.opacity = smooth(-2, 5, altitude);
  }

  /** The drawn dome's color toward a unit direction, interpolated across its vertex grid. */
  private domeColor(direction: THREE.Vector3, target: THREE.Color): void {
    const colors = this.dome.geometry.getAttribute('color');
    const across = ((Math.atan2(direction.z, -direction.x) / (2 * Math.PI) + 1) % 1) * DOME_COLUMNS;
    const down = (Math.acos(Math.max(-1, Math.min(1, direction.y))) / Math.PI) * DOME_ROWS;
    const column = Math.floor(across);
    const row = Math.min(DOME_ROWS - 1, Math.floor(down));
    const right = across - column;
    const lower = down - row;
    target.setRGB(0, 0, 0);
    // The four corners in turn, without a list of them: asked for every vertex of the moon each
    // frame, those lists were among the main thread's largest per-frame garbage.
    addDomeCorner(target, colors, row * (DOME_COLUMNS + 1) + column, (1 - right) * (1 - lower));
    addDomeCorner(target, colors, row * (DOME_COLUMNS + 1) + column + 1, right * (1 - lower));
    addDomeCorner(target, colors, (row + 1) * (DOME_COLUMNS + 1) + column, (1 - right) * lower);
    addDomeCorner(target, colors, (row + 1) * (DOME_COLUMNS + 1) + column + 1, right * lower);
  }

  /**
   * Replace the star catalog, e.g. once a catalog loaded from a content pack arrives. `undefined`
   * removes the stars. Takes effect on the next update.
   */
  setStars(stars: readonly SkyStar[] | undefined): void {
    if (this.disposed) throw new Error('SkyVisual has been disposed');
    this.catalog = this.catalogFrom(stars);
    const previous = this.stars.geometry;
    this.stars.geometry = starGeometry(this.catalog.length);
    const colors = this.stars.geometry.getAttribute('position').count * 4;
    this.stars.geometry.setAttribute(
      'color',
      new THREE.Float32BufferAttribute(new Float32Array(colors), 4),
    );
    previous.dispose();
    // Force the next update to rewrite star positions even at an unchanged time.
    this.lastTime = undefined;
  }

  private catalogFrom(stars: readonly SkyStar[] | undefined): readonly CatalogStar[] {
    const limit = this.data.stars?.magnitudeLimit ?? 6;
    if (this.data.stars?.enabled === false || stars === undefined) return [];
    return stars
      .filter((s) => s.magnitude <= limit)
      .map((s) => {
        if (!Number.isFinite(s.magnitude)) throw new Error('Star magnitude must be finite');
        return {
          direction: new THREE.Vector3(...skyDirection(s.direction)),
          color: new THREE.Color(s.color ?? '#ffffff'),
          magnitude: s.magnitude,
        };
      });
  }

  private updateStars(
    rotation: THREE.Matrix4,
    visibility: number,
    moon: THREE.Vector3 | undefined,
    moonDiameter: number,
  ): void {
    this.stars.visible = visibility > 0 && this.catalog.length > 0;
    if (!this.stars.visible) return;
    const drawn = this.drawnStars;
    if (
      drawn !== undefined &&
      Math.abs(drawn.visibility - visibility) < 1e-3 &&
      drawn.rotation.elements.every(
        (value, i) => Math.abs(value - (rotation.elements[i] as number)) < SKY_REDRAW_ANGLE,
      ) &&
      (moon === undefined
        ? drawn.moon === undefined
        : drawn.moon !== undefined && drawn.moon.distanceToSquared(moon) < SKY_REDRAW_ANGLE ** 2)
    )
      return;
    this.drawnStars = { rotation: rotation.clone(), visibility, moon: moon?.clone() };
    const positions = this.stars.geometry.getAttribute('position');
    const colors = this.stars.geometry.getAttribute('color');
    const d = new THREE.Vector3(),
      right = new THREE.Vector3(),
      up = new THREE.Vector3(),
      p = new THREE.Vector3();
    const pole = new THREE.Vector3(0, 1, 0);
    for (const [i, star] of this.catalog.entries()) {
      d.copy(star.direction).applyMatrix4(rotation).normalize();
      right.crossVectors(Math.abs(d.y) > 0.99 ? new THREE.Vector3(1, 0, 0) : pole, d).normalize();
      up.crossVectors(d, right);
      const size =
        (0.0008 + 0.00045 * Math.max(0, 6 - star.magnitude)) * (this.data.stars?.size ?? 1);
      const occluded =
        moon &&
        this.data.moon?.visible !== false &&
        d.dot(moon) > Math.cos((Math.min(170, moonDiameter) * RAD) / 2);
      const alpha = occluded
        ? 0
        : visibility * smooth(0, 0.06, d.y) * (this.data.stars?.intensity ?? 1);
      const brightness = Math.min(3, 10 ** (-0.2 * (star.magnitude - 2)));
      for (let j = 0; j < 7; j++) {
        p.copy(d);
        if (j > 0)
          p.addScaledVector(right, size * Math.cos(((j - 1) * Math.PI) / 3)).addScaledVector(
            up,
            size * Math.sin(((j - 1) * Math.PI) / 3),
          );
        positions.setXYZ(i * 7 + j, p.x, p.y, p.z);
        colors.setXYZW(
          i * 7 + j,
          star.color.r * brightness,
          star.color.g * brightness,
          star.color.b * brightness,
          j === 0 ? alpha : 0,
        );
      }
    }
    positions.needsUpdate = true;
    colors.needsUpdate = true;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    for (const object of [this.dome, this.sun, this.glare, this.moon, this.stars]) {
      object.geometry.dispose();
      object.material.dispose();
    }
    for (const light of [this.sunLight, this.moonLight, this.ambientLight]) light.dispose();
    this.lights.removeFromParent();
    this.lights.clear();
    this.scene.clear();
  }
}
