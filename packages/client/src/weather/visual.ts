import {
  convectionAt,
  convectionCells,
  type ResolvedWeather,
  resolveWeather,
  type Vec3,
  type WeatherData,
  weatherSchema,
} from '@bendyline/molen-schema';
import * as THREE from 'three';
import { SLOW_FRAMES, slowFrameBudget } from '../frame-admission';
import type { SkyFrame } from '../sky/visual';
import { CloudDrift } from './cloud-drift';
import { CloudFormations, type CloudPeak } from './cloud-formations';
import type { CloudShadowUniforms } from './cloud-shadows';
import { CloudSheet, type SheetLight, type SheetMaterialFactory } from './cloud-sheets';
import { createWebGlCloudVolumeMaterial } from './cloud-volume';
import {
  type CloudQuality,
  CloudTextures,
  CloudUniforms,
  cloudDeckGeometry,
  cloudQualitySettings,
  cloudShellGeometry,
} from './clouds';
import {
  CLOUD_OPTICAL_DEPTH_PER_METER,
  type CloudLightLayer,
  cloudLight,
  weatherLightLayers,
} from './light';
import { cloudNoise } from './noise';

const clamp = (x: number): number => Math.max(0, Math.min(1, x));
const wrap = (x: number, size: number): number => ((x % size) + size) % size;
function smooth(a: number, b: number, x: number): number {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
function hash(x: number, y: number, seed: number): number {
  let h = Math.imul(x ^ seed, 374761393) ^ Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const PARTICLE_LIMIT = 1400;
/** Visibility below which murk veils the sky as well as the ground, meters. */
const VEIL_VISIBILITY = 20000;
/** Depth of the hazy air a view looking straight up crosses, meters. */
const HAZE_DEPTH = 1500;

export interface WeatherVisualOptions {
  /** Cloud textures to draw with. A renderer passes its own; by default the visual makes some. */
  textures?: CloudTextures;
  /** The cloud deck's material for the renderer's backend; the WebGL material by default. */
  createCloudMaterial?: (uniforms: CloudUniforms, textures: CloudTextures) => THREE.Material;
  /** Backend material for the middle and high layers. */
  createSheetMaterial?: SheetMaterialFactory;
  /** Per-pixel cloud work; default 'medium'. See `setCloudQuality`. */
  quality?: CloudQuality;
  /**
   * Milliseconds of cloud noise generation per `update` until it is complete (default 3); the
   * clouds appear once it is. Infinity builds it all in the first update. Built once per page.
   * Sustained software-rendering frames build the same share of theirs (see slowFrameBudget):
   * at least one slice runs per update, and with only that the volume's ~300 slices took 291
   * frames, 100 s at 350 ms a frame.
   */
  noiseBudgetMs?: number;
  /**
   * The renderer's backend, which decides how the sky veil matches its fog (three fogs WebGL
   * materials after tone mapping, WebGPU's before). Default 'webgl'.
   */
  backend?: 'webgl' | 'webgpu';
}

/**
 * Volumetric clouds, middle and high sheets and local precipitation on both graphics backends.
 * Patterns are seeded and sampled at absolute simulation time, not integrated frames. Cloud
 * layers use absolute world altitudes; particles are visual and do not accumulate or collide.
 */
export class WeatherVisual {
  readonly object: THREE.Group = new THREE.Group();
  readonly fog: THREE.Fog = new THREE.Fog('#c1c9cd', 0, 50000);
  private state: ResolvedWeather;
  private readonly textures: CloudTextures;
  private readonly ownsTextures: boolean;
  private readonly createSheetMaterial: SheetMaterialFactory | undefined;
  private readonly createCloudMaterial: WeatherVisualOptions['createCloudMaterial'];
  private readonly noiseBudgetMs: number;
  /** This update's noise budget: `noiseBudgetMs`, grown for slow frames. */
  private frameNoiseBudgetMs: number;
  /** Lengths of the last few frames (the time between updates), newest last, ms. */
  private readonly frameLengths: number[] = [];
  private lastUpdateAt: number | undefined;
  private readonly uniforms = new CloudUniforms();
  /** How far the wind has carried the clouds, carried on across changes of wind (cloud-drift.ts). */
  private readonly drift = new CloudDrift();
  private quality: CloudQuality;
  private cloudMaterial: THREE.Material | undefined;
  private deck: THREE.Mesh | undefined;
  private shells: THREE.Mesh | undefined;
  private deckReady = false;
  /** The camera is so deep in murk below the layer that none of it shows. */
  private murkHidesDeck = false;
  /** Rain shafts, virga and cap clouds. */
  private readonly formations = new CloudFormations();
  /** The middle and high layers, made when first needed. */
  private readonly sheets: (CloudSheet | undefined)[] = [undefined, undefined];
  private readonly sheetLit = new THREE.Color();
  private readonly sheetShade = new THREE.Color();
  private readonly sheetSun = new THREE.Color();
  private readonly sheetDay = new THREE.Color('#eef2f6');
  private readonly sheetSunset = new THREE.Color('#ffb48f');
  private readonly sheetGrey = new THREE.Color('#7d848d');
  private readonly backend: 'webgl' | 'webgpu';
  /** Murk over the sky in poor visibility; see updateVeil. */
  private veil: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial> | undefined;
  private veilVisibility: number | undefined;
  private veilDepth = HAZE_DEPTH;
  /** The camera's absolute height at the last update, meters. */
  private cameraAltitude = 0;
  /** The weather time of the last update, seconds. */
  private lastSeconds = 0;
  private particles: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> | undefined;
  private particleTexture: THREE.DataTexture | undefined;
  private readonly cameraPosition = new THREE.Vector3();
  private readonly right = new THREE.Vector3();
  private readonly up = new THREE.Vector3();
  private readonly color = new THREE.Color();
  /** Height of the drawing in pixels, for the clouds' level of detail (see setViewportHeight). */
  private viewportHeight = 720;
  private lightExposure = 1;
  /** The light budget's layers for the current data, per shadow state (see lightLayers). */
  private layers: { shadowed: boolean; list: CloudLightLayer[]; cover: number } | undefined;
  private disposed = false;

  constructor(data: WeatherData, options: WeatherVisualOptions = {}) {
    this.state = resolveWeather(weatherSchema.parse(data));
    this.drift.set(this.state.atmosphere.windVelocity, this.state.seed, 0);
    this.object.name = 'molen:weather';
    this.object.add(this.formations.object);
    this.ownsTextures = options.textures === undefined;
    this.textures = options.textures ?? new CloudTextures(cloudNoise());
    this.createCloudMaterial = options.createCloudMaterial;
    this.createSheetMaterial = options.createSheetMaterial;
    this.quality = options.quality ?? 'medium';
    this.noiseBudgetMs = options.noiseBudgetMs ?? 3;
    this.frameNoiseBudgetMs = this.noiseBudgetMs;
    this.backend = options.backend ?? 'webgl';
  }

  /** Resolved copy; editing it does not change the visual. */
  get data(): ResolvedWeather {
    return resolveWeather(this.state);
  }

  /**
   * Replace weather while retaining geometry, particles and cached noise. A new wind carries the
   * clouds on from where they stand at the last update's weather time; a new seed is a new sky.
   */
  setData(data: WeatherData): void {
    if (this.disposed) throw new Error('WeatherVisual has been disposed');
    this.state = resolveWeather(weatherSchema.parse(data));
    this.drift.set(this.state.atmosphere.windVelocity, this.state.seed, this.lastSeconds);
    this.layers = undefined;
  }

  /**
   * Coverage times density of the main layer: the single figure lights were dimmed by before the
   * light budget (see `lightLayers`). Kept for hosts that read it.
   */
  get cloudAttenuation(): number {
    return this.state.clouds.coverage * this.state.clouds.density;
  }

  /**
   * The sky's cloud layers for the light budget (weather/light.ts), the murk of poor visibility
   * included. `shadowed` marks the main layer whose shadow the renderer draws on the ground. The
   * same array is returned until the weather or `shadowed` changes.
   */
  lightLayers(shadowed: boolean = this.shadowsActive): readonly CloudLightLayer[] {
    if (this.layers?.shadowed !== shadowed) {
      const list = weatherLightLayers(this.state, shadowed);
      this.layers = { shadowed, list, cover: cloudLight(list, 1).cover };
    }
    return this.layers.list;
  }

  /**
   * How deep in cloud or fog an absolute world position is, 0–1, at the last update's weather
   * time: inside a convective cloud (the field the volume is drawn from), within a closed layer's
   * slab, or in thick murk under the fog's top. Audio's `listener.inCloud`.
   */
  cloudAt(position: readonly [number, number, number]): number {
    const { clouds, visibility, fogTop } = this.state;
    const [x, y, z] = position;
    let depth = 0;
    if (
      this.deckVisible() &&
      y > clouds.baseAltitude &&
      y < clouds.baseAltitude + clouds.thickness
    ) {
      const column = convectionAt(
        this.state,
        x,
        z,
        this.lastSeconds,
        this.drift.at(this.lastSeconds),
      );
      if (column) {
        if (y < column.top) depth = smooth(0, 150, column.inside);
      } else depth = smooth(0.5, 0.95, clouds.coverage);
    }
    for (const sheet of [clouds.middle, clouds.high])
      if (sheet && y > sheet.baseAltitude && y < sheet.baseAltitude + sheet.thickness)
        depth = Math.max(
          depth,
          smooth(0.5, 0.95, sheet.coverage) * smooth(0, 4, sheet.density * 8),
        );
    if (fogTop === undefined || y < fogTop) depth = Math.max(depth, smooth(1500, 300, visibility));
    return depth;
  }

  /** Where the visibility ends, absolute world Y (`fogTop`); undefined for fog at every height. */
  get fogTop(): number | undefined {
    return this.state.fogTop;
  }

  /** Share of the sky dome hidden by cloud and murk, weighted by opacity, 0–1. */
  get skyCover(): number {
    this.lightLayers();
    return this.layers?.cover ?? 0;
  }

  /**
   * Peaks cap clouds may stand over (absolute world X, Z and summit height), drawn while
   * `clouds.caps` is above 0. Empty removes them.
   */
  setCloudPeaks(peaks: readonly CloudPeak[]): void {
    this.formations.setPeaks(peaks);
  }

  /** The drawing's height in pixels (default 720): how fine a pixel is, for the clouds' detail. */
  setViewportHeight(pixels: number): void {
    if (Number.isFinite(pixels) && pixels > 0) this.viewportHeight = pixels;
  }

  /**
   * The light budget's exposure (`cloudExposure` in weather/light.ts): seen from under the layer,
   * the clouds' own light is raised by it as the ground's is; from above it, not.
   */
  setLightExposure(exposure: number): void {
    if (Number.isFinite(exposure) && exposure > 0) this.lightExposure = exposure;
  }

  /** Per-pixel cloud work. Uniform-driven: changing it rebuilds nothing. */
  setCloudQuality(quality: CloudQuality): void {
    this.quality = quality;
  }

  get cloudQuality(): CloudQuality {
    return this.quality;
  }

  /**
   * Whether lit surfaces get spatial cloud shadows this frame: from 'high' quality, once the
   * clouds have appeared. While they do, direct light needs no uniform cloud dimming.
   */
  get shadowsActive(): boolean {
    return (
      cloudQualitySettings(this.quality).shadows &&
      this.deckVisible() &&
      this.deckReady &&
      !this.murkHidesDeck
    );
  }

  /** Write this frame's cloud shadow into a renderer's lit-shader uniforms. */
  writeShadows(uniforms: CloudShadowUniforms, active: boolean = this.shadowsActive): void {
    const u = this.uniforms;
    uniforms.molenCloudShadow.value.set(active ? 1 : 0, u.slab.x, u.slab.y, 0);
    uniforms.molenCloudField.value.copy(u.field);
    uniforms.molenCloudMix.value.copy(u.mix);
    uniforms.molenCloudFit.value.set(u.erode.z, u.shadowDepth, 0.35, u.relief.x);
    // The volume's own footprints on both backends.
    uniforms.molenCloudCellMap.value.set(u.map.x, u.map.y, u.map.z, 80);
    uniforms.molenCloudBody.value.copy(u.body);
    uniforms.molenCloudWaves.value.copy(u.waves).setW(u.column.x);
  }

  /** Cloud layers drawn (the volume, the middle and high sheets) and precipitation particles. */
  get stats(): { cloudLayers: number; particles: number } {
    return {
      cloudLayers:
        Number(this.deck?.visible === true || this.shells?.visible === true) +
        this.sheets.filter((sheet) => sheet?.mesh.visible === true).length,
      particles: this.particles?.visible ? this.particles.geometry.drawRange.count / 6 : 0,
    };
  }

  /** Update camera-relative geometry using the renderer's absolute floating origin. */
  update(seconds: number, camera: THREE.Camera, origin: Vec3, sky?: SkyFrame): void {
    if (this.disposed) throw new Error('WeatherVisual has been disposed');
    if (!Number.isFinite(seconds)) throw new Error('Weather time must be finite');
    this.lastSeconds = seconds;
    // A renderer updates once a frame. Wall time, not `seconds`: frozen weather time still draws.
    const now = performance.now();
    if (this.lastUpdateAt !== undefined) {
      this.frameLengths.push(now - this.lastUpdateAt);
      if (this.frameLengths.length > SLOW_FRAMES) this.frameLengths.shift();
    }
    this.lastUpdateAt = now;
    this.frameNoiseBudgetMs = slowFrameBudget(this.frameLengths, this.noiseBudgetMs);
    camera.updateWorldMatrix(true, false);
    camera.getWorldPosition(this.cameraPosition);
    this.right.setFromMatrixColumn(camera.matrixWorld, 0).normalize();
    this.up.setFromMatrixColumn(camera.matrixWorld, 1).normalize();
    const daylight = sky?.daylight ?? 1;
    this.updateClouds(seconds, camera, origin, daylight, sky);
    this.updateParticles(seconds, origin, daylight);
    this.object.updateMatrixWorld(true);
  }

  /**
   * Combine weather visibility with an authored/streaming fog limit without mutating it. The
   * clouds are fogged with the result (see CloudUniforms.setFog), and with the renderer's aerial
   * perspective when `haze` is given (`HazeUniforms.molenHaze`'s value, three/haze.ts).
   */
  fogFor(
    base: THREE.Fog | THREE.FogExp2 | null,
    sky?: SkyFrame,
    haze?: THREE.Vector4,
  ): THREE.Fog | THREE.FogExp2 {
    if (haze !== undefined) this.uniforms.haze.copy(haze);
    else this.uniforms.haze.set(0, 0, 0, 0);
    const fog = this.limitFog(base, sky);
    this.veil?.material.color.copy(fog.color);
    // Above a fog's top, the clouds are seen through clear air.
    const top = this.state.fogTop;
    const aboveFog = top !== undefined && this.cameraAltitude > top && fog === this.fog;
    this.uniforms.setFog(aboveFog ? null : fog, 1 - smooth(0.5, 0.9, this.deckCover()));
    return fog;
  }

  private limitFog(
    base: THREE.Fog | THREE.FogExp2 | null,
    sky: SkyFrame | undefined,
  ): THREE.Fog | THREE.FogExp2 {
    const visibility = this.state.visibility;
    // Clear weather must preserve the authored clear foreground as well as the far limit.
    // Only bring the fade closer when weather actually reduces the scene's visibility.
    if (base instanceof THREE.Fog && base.far <= visibility) return base;
    // Preserve an explicitly authored exponential fog when it is already denser.
    if (base instanceof THREE.FogExp2 && base.density >= 2 / visibility) return base;
    this.fog.near = Math.min(visibility * 0.035, base instanceof THREE.Fog ? base.near : 400);
    this.fog.far = Math.min(visibility, base instanceof THREE.Fog ? base.far : Infinity);
    this.fog.near = Math.min(this.fog.near, this.fog.far * 0.1);
    if (base) this.fog.color.copy(base.color);
    else this.fog.color.set('#0b1220').lerp(this.color.set('#c1c9cd'), sky?.daylight ?? 1);
    // Under a closed deck the murk is grey, not the clear sky's blue.
    const overcast = smooth(0.5, 0.9, this.deckCover());
    if (overcast > 0) {
      const { r, g, b } = this.fog.color;
      const grey = (r * 0.2126 + g * 0.7152 + b * 0.0722) * 0.85;
      this.fog.color.lerp(this.color.setRGB(grey, grey, grey), overcast * 0.8);
    }
    return this.fog;
  }

  private deckVisible(): boolean {
    const { coverage, density } = this.state.clouds;
    return coverage > 0 && density > 0;
  }

  /**
   * Whether the murk under a layer at `base` hides it from a camera at `altitude`. Looking
   * straight up, a view crosses about a third of the haze its length would suggest (see the
   * deck's fog), or only the fog under its top: when even that is more than the visibility,
   * nothing of the layer shows, and drawing it is wasted.
   */
  private murkHides(base: number, altitude: number): boolean {
    const top = this.state.fogTop;
    const fog = top === undefined ? (base - altitude) * 0.35 : Math.min(base, top) - altitude;
    return fog >= this.state.visibility;
  }

  /** Share of the sky the main layer hides, weighted by its opacity. */
  private deckCover(): number {
    if (!this.deckVisible()) return 0;
    const { coverage, density, thickness, type } = this.state.clouds;
    return coverage * (1 - Math.exp(-density * thickness * CLOUD_OPTICAL_DEPTH_PER_METER[type]));
  }

  private buildDeck(): void {
    const material =
      this.createCloudMaterial?.(this.uniforms, this.textures) ??
      createWebGlCloudVolumeMaterial(this.uniforms, this.textures);
    this.cloudMaterial = material;
    this.deck = new THREE.Mesh(cloudDeckGeometry(), material);
    this.deck.name = 'molen:cloud-deck';
    this.shells = new THREE.Mesh(cloudShellGeometry(), material);
    this.shells.name = 'molen:cloud-shells';
    for (const mesh of [this.deck, this.shells]) {
      mesh.frustumCulled = false;
      mesh.visible = false;
      this.object.add(mesh);
    }
  }

  private updateClouds(
    seconds: number,
    camera: THREE.Camera,
    origin: Vec3,
    daylight: number,
    sky: SkyFrame | undefined,
  ): void {
    const { clouds } = this.state;
    const deck = this.deckVisible();
    const cells = convectionCells(clouds.type);
    const wanted = [
      ...(deck ? (['weather', 'shape', 'detail'] as const) : []),
      ...(deck && cells > 0 ? ([`cells:${cells}`] as const) : []),
    ];
    if (wanted.length > 0) this.textures.noise.build(wanted, this.frameNoiseBudgetMs);
    this.deckReady = this.textures.sync() && this.textures.syncCells(cells);
    this.uniforms.shapeLevel = this.textures.shapeLevel;
    this.uniforms.stratiformSlope = this.textures.stratiformSlope;
    const far =
      camera instanceof THREE.PerspectiveCamera || camera instanceof THREE.OrthographicCamera
        ? camera.far
        : 50000;
    // The angle one pixel spans at the centre of the view, for the volume's level of detail.
    const pixelAngle =
      camera instanceof THREE.PerspectiveCamera
        ? (2 * Math.tan((camera.fov * Math.PI) / 360)) / (camera.zoom * this.viewportHeight)
        : 0.0015;
    const drift = this.drift.at(seconds);
    this.uniforms.update(this.state, seconds, origin, far, this.quality, sky, pixelAngle, drift);
    if (deck && this.deckReady && !this.deck) this.buildDeck();
    const altitude = this.cameraPosition.y + origin[1];
    this.uniforms.lighting.x =
      1 +
      (this.lightExposure - 1) *
        (1 - smooth(clouds.baseAltitude, clouds.baseAltitude + clouds.thickness, altitude));
    // Looking straight up, a view crosses about a third of the haze its length would suggest
    // (see the deck's fog): when even that much murk is more than the visibility, nothing of the
    // layer shows, and marching it is wasted.
    this.cameraAltitude = altitude;
    this.murkHidesDeck = this.murkHides(clouds.baseAltitude, altitude);
    if (this.deck && this.shells) {
      const shown = deck && this.deckReady && !this.murkHidesDeck;
      const top = clouds.baseAltitude + clouds.thickness;
      // Inside the layer every view ray starts in cloud: draw the shells around the camera.
      const inside = altitude > clouds.baseAltitude && altitude < top;
      this.deck.visible = shown && !inside;
      this.shells.visible = shown && inside;
      const slab = this.uniforms.slab;
      this.deck.position.set(
        this.cameraPosition.x,
        altitude <= clouds.baseAltitude ? slab.x : slab.y,
        this.cameraPosition.z,
      );
      this.deck.scale.set(2 * slab.w, 1, 2 * slab.w);
      this.shells.position.copy(this.cameraPosition);
    }
    const light = this.sheetLight(daylight, sky?.sunDirection ?? [0.3, 0.8, 0.2]);
    this.formations.update(
      this.state,
      seconds,
      this.cameraPosition,
      origin,
      light.lit,
      drift,
      light.shade,
    );
    this.updateSheets(drift, origin, far, daylight, sky?.sunDirection ?? [0.3, 0.8, 0.2], altitude);
    this.updateVeil(far, altitude);
  }

  /**
   * The middle and high layers (cloud-sheets.ts). A sheet is hidden where a closed, opaque main
   * layer lies between it and the camera, or where the murk below it is too deep to see through.
   */
  private updateSheets(
    drift: readonly [number, number],
    origin: Vec3,
    far: number,
    daylight: number,
    sun: Vec3,
    altitude: number,
  ): void {
    const { clouds } = this.state;
    const layers = [clouds.middle, clouds.high] as const;
    if (layers.every((layer) => (layer?.coverage ?? 0) <= 0)) {
      for (const sheet of this.sheets) if (sheet) sheet.mesh.visible = false;
      return;
    }
    this.textures.noise.build(['cirrus', 'sheets'], this.frameNoiseBudgetMs);
    this.textures.syncSheets();
    const main = this.deckVisible() ? this.deckCover() : 0;
    const closed =
      main > 0.98 &&
      clouds.density * clouds.thickness * CLOUD_OPTICAL_DEPTH_PER_METER[clouds.type] >= 10;
    const top = clouds.baseAltitude + clouds.thickness;
    const light = this.sheetLight(daylight, sun);
    const fine = cloudQualitySettings(this.quality).detail;
    layers.forEach((layer, i) => {
      if (layer === undefined) {
        if (this.sheets[i]) (this.sheets[i] as CloudSheet).mesh.visible = false;
        return;
      }
      let sheet = this.sheets[i];
      if (!sheet) {
        sheet = new CloudSheet(
          i === 0 ? 'molen:cloud-middle' : 'molen:cloud-high',
          this.textures.sheets,
          this.textures.noise,
          this.createSheetMaterial,
          this.uniforms.fog,
          this.uniforms.fogColor,
        );
        this.sheets[i] = sheet;
        this.object.add(sheet.mesh);
      }
      const between =
        closed &&
        ((altitude < clouds.baseAltitude && layer.baseAltitude > top) ||
          (altitude > top && layer.baseAltitude < clouds.baseAltitude));
      const murk = this.murkHides(layer.baseAltitude, altitude);
      sheet.update(
        layer,
        this.cameraPosition,
        origin,
        drift,
        this.drift.axis,
        far,
        light,
        fine,
        between || murk,
      );
    });
  }

  /** The middle and high layers' light this frame: thin sheets white, thick ones grey below. */
  private sheetLight(daylight: number, sun: Vec3): SheetLight {
    const sunset = (1 - smooth(0, 0.3, Math.abs(sun[1]))) * smooth(-0.2, 0.05, sun[1]);
    this.sheetLit
      .set('#101829')
      .lerp(this.sheetDay, daylight)
      .lerp(this.sheetSunset, sunset * 0.7)
      .multiplyScalar(1 + daylight * 0.9);
    this.sheetShade
      .copy(this.sheetLit)
      .multiplyScalar(0.3)
      .lerp(this.sheetGrey, 0.35 * daylight);
    const u = this.uniforms;
    this.sheetSun.setRGB(u.sunColor.x, u.sunColor.y, u.sunColor.z);
    return {
      sun: [u.sun.x, u.sun.y, u.sun.z],
      sunColor: this.sheetSun,
      lit: this.sheetLit,
      shade: this.sheetShade,
    };
  }

  /**
   * In fog, rain or snow the murk hides the sky too, not only the ground: a camera-centred
   * dome in the fog color, behind everything nearer, opaque toward the horizon and thinner
   * overhead, where a view crosses less hazy air. Clouds draw over it, and a fully hazed cloud
   * shows it. Absent in clear air (visibility from 20 km).
   */
  private updateVeil(far: number, altitude: number): void {
    const visibility = this.state.visibility;
    // Fog with a top: as deep as the air under it here, and nothing once above it.
    const top = this.state.fogTop;
    const depth = top === undefined ? HAZE_DEPTH : Math.max(0, top - altitude);
    const shown = visibility < VEIL_VISIBILITY && depth > 1;
    if (this.veil) this.veil.visible = shown;
    if (!shown) return;
    if (!this.veil) {
      const geometry = new THREE.SphereGeometry(1, 32, 16);
      geometry.setAttribute(
        'color',
        new THREE.BufferAttribute(new Float32Array(geometry.getAttribute('position').count * 4), 4),
      );
      this.veil = new THREE.Mesh(
        geometry,
        new THREE.MeshBasicMaterial({
          vertexColors: true,
          transparent: true,
          depthWrite: false,
          side: THREE.BackSide,
          fog: false,
          // WebGPU fogs before tone mapping, so a fogged surface is tone mapped; WebGL after.
          toneMapped: this.backend === 'webgpu',
        }),
      );
      this.veil.name = 'molen:visibility-veil';
      // Behind every other transparent weather surface, though it is centred on the camera.
      this.veil.renderOrder = -1;
      this.veil.frustumCulled = false;
      this.object.add(this.veil);
    }
    // Rewritten when the visibility changes, or the fog's depth overhead by a tenth.
    if (
      visibility !== this.veilVisibility ||
      Math.abs(depth - this.veilDepth) > Math.max(2, this.veilDepth * 0.1)
    ) {
      this.veilVisibility = visibility;
      this.veilDepth = depth;
      const positions = this.veil.geometry.getAttribute('position');
      const colors = this.veil.geometry.getAttribute('color');
      const strength = smooth(VEIL_VISIBILITY, VEIL_VISIBILITY * 0.4, visibility);
      for (let i = 0; i < positions.count; i++) {
        const path = depth / Math.max(Math.abs(positions.getY(i)), 0.03);
        colors.setXYZW(i, 1, 1, 1, (1 - Math.exp((-3 * path) / visibility)) * strength);
      }
      colors.needsUpdate = true;
    }
    // Beyond twice the visibility everything is fully fogged anyway.
    this.veil.scale.setScalar(Math.min(far * 0.9, Math.max(1500, visibility * 2)));
    this.veil.position.copy(this.cameraPosition);
  }

  private buildParticles(): void {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array(PARTICLE_LIMIT * 4 * 3), 3).setUsage(
        THREE.DynamicDrawUsage,
      ),
    );
    const uv = new Float32Array(PARTICLE_LIMIT * 4 * 2);
    const indices: number[] = [];
    for (let i = 0; i < PARTICLE_LIMIT; i++) {
      uv.set([0, 0, 1, 0, 1, 1, 0, 1], i * 8);
      const n = i * 4;
      indices.push(n, n + 1, n + 2, n, n + 2, n + 3);
    }
    geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geometry.setIndex(indices);
    const pixels = new Uint8Array(32 * 32 * 4);
    for (let y = 0; y < 32; y++)
      for (let x = 0; x < 32; x++) {
        const r = Math.hypot((x - 15.5) / 15.5, (y - 15.5) / 15.5);
        pixels.set([255, 255, 255, (1 - smooth(0.15, 1, r)) * 255], (y * 32 + x) * 4);
      }
    this.particleTexture = new THREE.DataTexture(pixels, 32, 32);
    this.particleTexture.magFilter = THREE.LinearFilter;
    this.particleTexture.needsUpdate = true;
    this.particles = new THREE.Mesh(
      geometry,
      new THREE.MeshBasicMaterial({
        map: this.particleTexture,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        opacity: 0.65,
      }),
    );
    this.particles.name = 'molen:precipitation';
    this.particles.frustumCulled = false;
    this.object.add(this.particles);
  }

  private updateParticles(seconds: number, origin: Vec3, daylight: number): void {
    const { precipitation: p, seed, atmosphere: a } = this.state;
    const count = p.kind === 'none' ? 0 : Math.round(PARTICLE_LIMIT * p.intensity);
    if (count > 0 && !this.particles) this.buildParticles();
    if (!this.particles) return;
    this.particles.visible = count > 0;
    this.particles.geometry.setDrawRange(0, count * 6);
    if (!count) return;
    const rain = p.kind === 'rain';
    this.particles.material.color.set('#6c809c').lerp(this.color.set('#f2f6ff'), daylight);
    this.particles.material.color.multiplyScalar(1 + daylight * 2);
    this.particles.material.opacity = rain ? 0.42 : 0.85;
    const positions = this.particles.geometry.getAttribute('position');
    const c = this.cameraPosition;
    const width = 52,
      height = 34;
    const absolute = [c.x + origin[0], c.y + origin[1], c.z + origin[2]];
    const [driftX, driftZ] = this.drift.at(seconds);
    for (let i = 0; i < count; i++) {
      const r = hash(i, 0, seed),
        s = hash(i, 1, seed),
        t = hash(i, 2, seed);
      const fall = rain ? 13 + r * 7 : 0.8 + r * 0.8;
      const x = c.x + wrap(r * width + driftX - (absolute[0] ?? 0) + width / 2, width) - width / 2;
      const y =
        c.y +
        wrap(
          t * height + (a.windVelocity[1] - fall) * seconds - (absolute[1] ?? 0) + height / 2,
          height,
        ) -
        height / 2;
      const z = c.z + wrap(s * width + driftZ - (absolute[2] ?? 0) + width / 2, width) - width / 2;
      const halfWidth = rain ? 0.009 + r * 0.009 : 0.035 + r * 0.055;
      const halfLength = rain ? 0.35 + r * 0.25 : halfWidth;
      const ux = rain ? -a.windVelocity[0] / fall : this.up.x;
      const uy = rain ? 1 : this.up.y;
      const uz = rain ? -a.windVelocity[2] / fall : this.up.z;
      const flutterX = rain ? 0 : Math.sin(seconds * 1.2 + r * 30) * 0.7;
      const flutterZ = rain ? 0 : Math.cos(seconds * 0.8 + s * 30) * 0.6;
      for (let j = 0; j < 4; j++) {
        const side = j === 0 || j === 3 ? -1 : 1,
          top = j < 2 ? -1 : 1;
        positions.setXYZ(
          i * 4 + j,
          x + flutterX + this.right.x * halfWidth * side + ux * halfLength * top,
          y + this.right.y * halfWidth * side + uy * halfLength * top,
          z + flutterZ + this.right.z * halfWidth * side + uz * halfLength * top,
        );
      }
    }
    positions.needsUpdate = true;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.deck?.geometry.dispose();
    this.shells?.geometry.dispose();
    this.cloudMaterial?.dispose();
    for (const sheet of this.sheets) sheet?.dispose();
    this.formations.dispose();
    this.veil?.geometry.dispose();
    this.veil?.material.dispose();
    if (this.ownsTextures) this.textures.dispose();
    this.particles?.geometry.dispose();
    this.particles?.material.dispose();
    this.particleTexture?.dispose();
    this.object.removeFromParent();
    this.object.clear();
  }
}
