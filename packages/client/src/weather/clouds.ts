// Volumetric cloud deck shared by both graphics backends: the cloud model (types, quality
// levels, uniform values computed on the CPU each frame), the textures it samples, the proxy
// geometry it is drawn on and the WebGL material. The WebGPU material builds the same model
// in three/webgpu-cloud-volume.ts, reading these same uniform objects.
//
// The deck is ray-marched through a slab between the cloud base and top. It is drawn on proxy
// geometry where a view ray first enters the slab (a camera-centred plane at the base from
// below, at the top from above), so the ordinary depth test hides it behind nearer terrain,
// buildings and aircraft under any depth convention. Inside the slab it is drawn on nested
// camera-centred shells, each marching its own range, so an aircraft a few metres away is only
// hidden by the cloud actually in front of it.

import {
  type CloudType,
  CONVECTION_MODULATION,
  CONVECTION_WAVES,
  convectionCells,
  convectionThreshold,
  convectionThresholdSlope,
  convectionTopMin,
  type ResolvedWeather,
  type Vec3,
} from '@bendyline/molen-schema';
import * as THREE from 'three';
import type { SkyFrame } from '../sky/visual';
import { CLOUD_OPTICAL_DEPTH_PER_METER } from './light';
import {
  CIRRUS_SIZE,
  CLOUD_DETAIL_SIZE,
  CLOUD_SHAPE_SIZE,
  CLOUD_SHEET_SIZE,
  CLOUD_WEATHER_SIZE,
  type CloudNoise,
} from './noise';

/**
 * How much work the cloud renderer does per pixel: ray-march steps, light samples, erosion
 * detail and, from 'high', cloud shadows on lit surfaces. Changing it never rebuilds a shader.
 */
export type CloudQuality = 'low' | 'medium' | 'high' | 'ultra';

interface QualitySettings {
  steps: number;
  lightSteps: number;
  /** The v2 volume's iterations: it skips clear air by distance, so it needs fewer. */
  volumeSteps: number;
  /**
   * The v2 volume's light toward the sun: 0 from the depth already read, 1 one probe toward the
   * sun, 2 and up that many marched steps.
   */
  volumeLight: number;
  detail: boolean;
  shadows: boolean;
}

const QUALITY: Record<CloudQuality, QualitySettings> = {
  low: { steps: 10, lightSteps: 2, volumeSteps: 6, volumeLight: 0, detail: false, shadows: false },
  medium: {
    steps: 20,
    lightSteps: 3,
    volumeSteps: 14,
    volumeLight: 1,
    detail: false,
    shadows: false,
  },
  high: { steps: 28, lightSteps: 4, volumeSteps: 22, volumeLight: 3, detail: true, shadows: true },
  ultra: { steps: 44, lightSteps: 5, volumeSteps: 32, volumeLight: 4, detail: true, shadows: true },
};

/** Upper bounds of the shader loops; QUALITY, deepened for thick layers, may not exceed them. */
export const CLOUD_MAX_STEPS = 64;
export const CLOUD_MAX_LIGHT_STEPS = 6;

export function cloudQualitySettings(quality: CloudQuality): Readonly<QualitySettings> {
  return QUALITY[quality];
}

interface TypeShape {
  /** Weather-map channel weights: cumulus cells, column height, stratocumulus, storm cells. */
  mix: [number, number, number, number];
  /** Weather-map repeats per `clouds.scale`. */
  frequency: number;
  /** Shortest column top, as a fraction of the layer thickness. */
  topMin: number;
  /** Height fraction over which the flat base fills in. */
  baseRise: number;
  /** Height fraction where tops begin to round off. */
  topSoft: number;
  /** Spread near the top, 0–1 (cumulonimbus anvils). */
  anvil: number;
  /** How much thinner a column is where the weather field is weak (lumps in a closed layer). */
  relief: number;
  /** How much a cloud narrows from base to top, in weather-field units (domes, towers). */
  taper: number;
  /** How strongly the 3D billow noise carves the body, 0 (sheet) to 1 (cauliflower). */
  shapeErosion: number;
  /** Fine wisps worn from edges at the higher qualities. */
  detailErosion: number;
  /** Billow noise repeat, meters. */
  shapeTile: number;
}

const TYPES: Record<CloudType, TypeShape> = {
  cumulus: {
    mix: [1, 0, 0, 0],
    frequency: 1,
    topMin: 0.45,
    baseRise: 0.06,
    topSoft: 0.3,
    anvil: 0,
    relief: 0.35,
    taper: 0.3,
    shapeErosion: 1,
    detailErosion: 0.3,
    shapeTile: 1700,
  },
  stratocumulus: {
    mix: [0, 0, 1, 0],
    frequency: 1,
    topMin: 0.7,
    baseRise: 0.12,
    topSoft: 0.5,
    anvil: 0,
    relief: 0.55,
    taper: 0.12,
    shapeErosion: 0.75,
    detailErosion: 0.22,
    shapeTile: 2000,
  },
  stratus: {
    mix: [0.5, 0, 0.5, 0],
    frequency: 0.5,
    topMin: 0.85,
    baseRise: 0.2,
    topSoft: 0.55,
    anvil: 0,
    relief: 0.3,
    taper: 0.04,
    shapeErosion: 0.3,
    detailErosion: 0.1,
    shapeTile: 4500,
  },
  // The reference v1 material draws nimbostratus as a deep, even stratus.
  nimbostratus: {
    mix: [0.5, 0, 0.5, 0],
    frequency: 0.5,
    topMin: 0.9,
    baseRise: 0.15,
    topSoft: 0.6,
    anvil: 0,
    relief: 0.2,
    taper: 0.03,
    shapeErosion: 0.25,
    detailErosion: 0.08,
    shapeTile: 6000,
  },
  cumulonimbus: {
    mix: [0, 0, 0, 1],
    frequency: 1,
    topMin: 0.6,
    baseRise: 0.04,
    topSoft: 0.8,
    anvil: 1,
    relief: 0.25,
    taper: 0.35,
    shapeErosion: 1,
    detailErosion: 0.28,
    shapeTile: 6000,
  },
};

/**
 * The v2 volume per type: an undisplaced body over the footprints, a dome whose shoulder
 * radius is `aspect` times the column's height, cut flat at the base, then displaced by the shape
 * noise. See CLOUDS-V2.md, "Density".
 */
interface VolumeShape {
  /** Footprints from the convective cell field (R), or from the layer field (B). */
  convective: boolean;
  /** Shortest column, as a fraction of the layer thickness. */
  topMin: number;
  /** Shoulder radius over column height: small for towers, large for sheets. */
  aspect: number;
  /** How sharply density sets in above the base, per meter (2: within a few tens of meters). */
  baseSharpness: number;
  /** Width over which a surface goes from clear to full density, meters. */
  edge: number;
  /** Displacement of the surface by the billow noise, as a fraction of the column height. */
  displacement: number;
  /** ...and at most this many meters. */
  displacementCap: number;
  /** Fine wisps worn from the surface at the qualities with detail, meters. */
  detail: number;
  /**
   * How far the base curves up at the edge of the footprint, as a fraction of the column height:
   * 0 is a base cut flat to the margin, more a rounder underside.
   */
  baseLift: number;
  /** Displacement at the base, as a share of the displacement higher up. */
  baseRipple: number;
  /** Anvil spread at the top of the layer (cumulonimbus), 0–1. */
  anvil: number;
  /** Repeat of the billow noise (the puffs), meters: its largest puffs are a third of it. */
  billowTile: number;
}

const VOLUME: Record<CloudType, VolumeShape> = {
  cumulus: {
    convective: true,
    topMin: convectionTopMin('cumulus'),
    aspect: 0.75,
    baseSharpness: 2,
    edge: 35,
    displacement: 0.45,
    displacementCap: 260,
    detail: 30,
    baseLift: 0.22,
    baseRipple: 0.4,
    anvil: 0,
    billowTile: 1500,
  },
  stratocumulus: {
    convective: false,
    topMin: 0.7,
    aspect: 1.2,
    baseSharpness: 1,
    edge: 80,
    displacement: 0.2,
    displacementCap: 140,
    detail: 25,
    baseLift: 0.15,
    baseRipple: 0.5,
    anvil: 0,
    billowTile: 1600,
  },
  stratus: {
    convective: false,
    topMin: 0.85,
    aspect: 2.5,
    baseSharpness: 0.6,
    edge: 150,
    displacement: 0.06,
    displacementCap: 60,
    detail: 15,
    baseLift: 0.08,
    baseRipple: 0.6,
    anvil: 0,
    billowTile: 2200,
  },
  // A deep rain layer: an even, soft base (ragged where the threshold dips), a broad top.
  nimbostratus: {
    convective: false,
    topMin: 0.9,
    aspect: 3,
    baseSharpness: 0.4,
    edge: 200,
    displacement: 0.05,
    displacementCap: 80,
    detail: 15,
    baseLift: 0.08,
    baseRipple: 0.6,
    anvil: 0,
    billowTile: 2600,
  },
  cumulonimbus: {
    convective: true,
    topMin: convectionTopMin('cumulonimbus'),
    aspect: 0.5,
    baseSharpness: 1,
    edge: 60,
    displacement: 0.25,
    displacementCap: 450,
    detail: 40,
    baseLift: 0.12,
    baseRipple: 0.35,
    anvil: 1,
    billowTile: 3200,
  },
};

/**
 * What a layer cloud (stratocumulus, stratus, nimbostratus) becomes as it breaks up: a closed deck
 * is soft-edged, smooth and as deep as the layer, but its last scattered pieces are crisp-edged,
 * billowed, dense-based heaps a fraction of that depth, as fractus and broken stratocumulus are.
 * Drawn with the closed deck's own settings, a few percent of a deep rain layer stood as hollow
 * looking smooth domes kilometers tall. See `brokenLayer`.
 */
const BROKEN: Pick<
  VolumeShape,
  'baseSharpness' | 'edge' | 'displacement' | 'displacementCap' | 'baseLift' | 'baseRipple'
> & { depth: number } = {
  baseSharpness: 2,
  edge: 45,
  displacement: 0.4,
  displacementCap: 300,
  baseLift: 0.2,
  baseRipple: 0.45,
  /** Column height as a share of the closed deck's. */
  depth: 0.4,
};

/** How far a layer cloud of this coverage is broken up: 1 scattered pieces, 0 a closed deck. */
function brokenLayer(coverage: number): number {
  return 1 - smooth(0.3, 0.85, coverage);
}

/**
 * How deep the creases between the v2 volume's puffs cut into a cloud, as a share of how far the
 * puffs bulge out of it: less than 1, so that where every scale of puff is low at once the
 * surface is creased rather than holed.
 */
export const CLOUD_CREASE_DEPTH = 0.5;

/** Extinction per meter at full density and `clouds.density` 1. */
const EXTINCTION = 0.08;
/** Coverage edge width in weather-map units: how gradually a cloud thins out at its margin. */
const SOFTNESS = 0.15;
/** At most how many times longer a view ray's last march step is than its first. */
export const CLOUD_STEP_GROWTH = 6;
/** Longest stretch of a view ray marched through the slab, meters. */
const MAX_PATH = 30_000;
/** Farthest drawn cloud, meters (also bounded by the camera's far plane). */
const MAX_DISTANCE = 140_000;
/** Shell radii for views inside the slab, meters; the last range ends at the draw distance. */
export const CLOUD_SHELLS: readonly number[] = [2, 20, 200, 2500];
/**
 * Each shell's share of the step budget: the near ones are short, and the march skips what is
 * clear. The third holds the nearest clouds seen from inside a layer, often grazed along their
 * tops; on half a march Balanced ran out of iterations there and its widened edges stippled. The
 * last reaches to the draw distance. Both get a full march.
 */
const SHELL_STEPS: readonly number[] = [0.2, 0.2, 1, 1];

const fract = (x: number): number => x - Math.floor(x);
const clamp = (x: number): number => Math.max(0, Math.min(1, x));
function smooth(a: number, b: number, x: number): number {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
function hash(seed: number, salt: number): number {
  let h = Math.imul(seed ^ salt, 2654435761);
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

/**
 * GPU textures over the page's shared noise arrays (see noise.ts). One set per renderer: the
 * cloud-shadow uniforms of every lit shader keep the weather map for the renderer's lifetime.
 */
export class CloudTextures {
  readonly weather: THREE.DataTexture;
  /**
   * A permanently bound, filtered level of the cell field for WebGPU shadow receivers.
   * Its half floats preserve negative distances outside a convective footprint.
   */
  readonly shadow: THREE.DataTexture;
  readonly shape: THREE.Data3DTexture;
  readonly detail: THREE.Data3DTexture;
  /** Cirrus RGBA; its alpha is rewritten for each coverage (see WeatherVisual). */
  readonly cirrus: THREE.DataTexture;
  /**
   * The v2 volume's map: for convective types the cell field (R distance, G top, B the
   * stratiform field, A stage; see noise.ts `cellMap`), for layer types the v1 weather map.
   */
  readonly cells: THREE.DataTexture;
  /** Which cell count `cells` holds (0 for the layer map), once composed. */
  private cellsHeld: number | undefined;
  /** The middle and high layers' pattern (noise.ts sheetPattern), uploaded once built. */
  readonly sheets: THREE.DataTexture;
  private sheetsHeld = false;
  /**
   * Level of the shape noise's puffs (G) the v2 displacement is measured from (0–1): where the
   * bulges above it balance the creases below it, cut in by CLOUD_CREASE_DEPTH, so that on average
   * a displaced surface stays where its body is and a cloud keeps the size its coverage gives it.
   */
  shapeLevel = 0.6;
  /**
   * Median slope of the stratiform field: weather-map units per tile width. A field value above
   * the threshold by `x` is about `x / slope` tiles inside the cloud's edge.
   */
  stratiformSlope = 24;
  private uploaded = new Set<string>();

  constructor(readonly noise: CloudNoise) {
    this.weather = new THREE.DataTexture(noise.weather, CLOUD_WEATHER_SIZE, CLOUD_WEATHER_SIZE);
    this.weather.wrapS = this.weather.wrapT = THREE.RepeatWrapping;
    this.weather.magFilter = THREE.LinearFilter;
    // Blurred levels for soft cloud-shadow edges and distant march steps. Built on the CPU (see
    // sync): three r184's WebGPU backend allocates but never fills a data texture's levels.
    this.weather.minFilter = THREE.LinearMipmapLinearFilter;
    this.weather.generateMipmaps = false;
    this.weather.colorSpace = THREE.NoColorSpace;
    this.weather.name = 'molen:cloud-weather';
    const shadowSize = CLOUD_WEATHER_SIZE / 4;
    this.shadow = new THREE.DataTexture(
      new Uint16Array(shadowSize ** 2 * 4),
      shadowSize,
      shadowSize,
      THREE.RGBAFormat,
      THREE.HalfFloatType,
    );
    this.shadow.wrapS = this.shadow.wrapT = THREE.RepeatWrapping;
    this.shadow.magFilter = this.shadow.minFilter = THREE.LinearFilter;
    this.shadow.generateMipmaps = false;
    this.shadow.colorSpace = THREE.NoColorSpace;
    this.shadow.name = 'molen:cloud-shadow';
    // Upload it (clear) at once: every lit shader binds it from its first frame, and three r184's
    // WebGPU backend never rebinds a static material's texture that was unloaded when bound.
    // Later data is written into the same GPU texture (see the renderer's render()).
    this.shadow.needsUpdate = true;
    this.shape = volume(noise.shape, CLOUD_SHAPE_SIZE, 'molen:cloud-shape', THREE.RGFormat);
    this.detail = volume(noise.detail, CLOUD_DETAIL_SIZE, 'molen:cloud-detail');
    this.cirrus = new THREE.DataTexture(
      new Uint8Array(CIRRUS_SIZE ** 2 * 4),
      CIRRUS_SIZE,
      CIRRUS_SIZE,
    );
    this.cirrus.wrapS = this.cirrus.wrapT = THREE.RepeatWrapping;
    this.cirrus.magFilter = THREE.LinearFilter;
    this.cirrus.minFilter = THREE.LinearMipmapLinearFilter;
    // Seen edge-on toward the horizon; see the cirrus layer in visual.ts.
    this.cirrus.anisotropy = 8;
    this.cirrus.generateMipmaps = true;
    this.cirrus.colorSpace = THREE.LinearSRGBColorSpace;
    this.cirrus.name = 'molen:cirrus';
    // Half floats: 8-bit distances terraced the surfaces in steps of 1/255 of the range.
    this.cells = new THREE.DataTexture(
      new Uint16Array(CLOUD_WEATHER_SIZE ** 2 * 4),
      CLOUD_WEATHER_SIZE,
      CLOUD_WEATHER_SIZE,
      THREE.RGBAFormat,
      THREE.HalfFloatType,
    );
    this.cells.wrapS = this.cells.wrapT = THREE.RepeatWrapping;
    this.cells.magFilter = THREE.LinearFilter;
    // Bilinear in the nearest level: half the taps of trilinear, read every march iteration.
    this.cells.minFilter = THREE.LinearMipmapNearestFilter;
    this.cells.generateMipmaps = false;
    this.cells.colorSpace = THREE.NoColorSpace;
    this.cells.name = 'molen:cloud-cells';
    this.sheets = new THREE.DataTexture(noise.sheets, CLOUD_SHEET_SIZE, CLOUD_SHEET_SIZE);
    this.sheets.wrapS = this.sheets.wrapT = THREE.RepeatWrapping;
    this.sheets.magFilter = THREE.LinearFilter;
    this.sheets.minFilter = THREE.LinearMipmapLinearFilter;
    // Seen edge-on toward the horizon.
    this.sheets.anisotropy = 8;
    this.sheets.generateMipmaps = true;
    this.sheets.colorSpace = THREE.NoColorSpace;
    this.sheets.name = 'molen:cloud-sheets';
  }

  /** Upload the sheets' pattern once its noise is built. Returns whether it is ready. */
  syncSheets(): boolean {
    if (!this.sheetsHeld && this.noise.has('sheets')) {
      this.sheets.needsUpdate = true;
      this.sheetsHeld = true;
    }
    return this.sheetsHeld;
  }

  /**
   * Compose `cells` for a layer of `count` convective cells per tile (0: a layer cloud), once its
   * noise is built. Returns whether it holds that layer's map.
   */
  syncCells(count: number): boolean {
    if (this.cellsHeld === count) return true;
    if (!this.noise.has('weather')) return false;
    const raster = count > 0 ? this.noise.cells(count) : undefined;
    if (count > 0 && raster === undefined) return false;
    const weather = this.noise.weather;
    const data = new Float32Array(weather.length);
    for (let i = 0; i < data.length; i += 4) {
      data[i] = raster ? (raster[i] as number) : (weather[i] as number) / 255;
      data[i + 1] = raster ? (raster[i + 1] as number) : (weather[i + 1] as number) / 255;
      data[i + 2] = (weather[i + 2] as number) / 255;
      data[i + 3] = raster ? (raster[i + 3] as number) : (weather[i + 3] as number) / 255;
    }
    const levels = halfMipChain(data, CLOUD_WEATHER_SIZE);
    this.cells.image = {
      data: levels[0]?.data as Uint16Array,
      width: CLOUD_WEATHER_SIZE,
      height: CLOUD_WEATHER_SIZE,
    };
    this.cells.mipmaps = levels as unknown as THREE.CompressedTextureMipmap[];
    this.cells.needsUpdate = true;
    // The level's backing store is shared. Only the GPU copy is additional (32 KiB).
    this.shadow.image.data = levels[2]?.data as Uint16Array;
    this.shadow.needsUpdate = true;
    this.cellsHeld = count;
    return true;
  }

  /** Upload each field once its noise is complete. Returns whether the deck can draw. */
  sync(): boolean {
    for (const [name, texture] of [
      ['weather', this.weather],
      ['shape', this.shape],
      ['detail', this.detail],
    ] as const)
      if (!this.uploaded.has(name) && this.noise.has(name)) {
        if (texture === this.weather) {
          const levels = mipChain(this.noise.weather, CLOUD_WEATHER_SIZE);
          this.weather.mipmaps = levels as unknown as THREE.CompressedTextureMipmap[];
          this.stratiformSlope = medianSlope(this.noise.weather, CLOUD_WEATHER_SIZE, 2);
        }
        if (texture === this.shape)
          this.shapeLevel = balance(this.noise.shape, 1, 2, CLOUD_CREASE_DEPTH) / 255;
        texture.needsUpdate = true;
        this.uploaded.add(name);
      }
    return (
      this.uploaded.has('weather') && this.uploaded.has('shape') && this.uploaded.has('detail')
    );
  }

  dispose(): void {
    for (const texture of [
      this.weather,
      this.shadow,
      this.shape,
      this.detail,
      this.cirrus,
      this.cells,
      this.sheets,
    ])
      texture.dispose();
  }
}

/** Every level of a square wrapping RGBA float map as half floats, each a 2x2 box filter. */
function halfMipChain(
  base: Float32Array,
  size: number,
): { data: Uint16Array; width: number; height: number }[] {
  const half = (values: Float32Array): Uint16Array => {
    const out = new Uint16Array(values.length);
    for (let i = 0; i < values.length; i++)
      out[i] = THREE.DataUtils.toHalfFloat(values[i] as number);
    return out;
  };
  const levels = [{ data: half(base), width: size, height: size }];
  for (let from = base, n = size; n > 1; n /= 2) {
    const m = n / 2;
    const data = new Float32Array(m * m * 4);
    for (let y = 0; y < m; y++)
      for (let x = 0; x < m; x++)
        for (let c = 0; c < 4; c++) {
          const at = (dx: number, dy: number): number =>
            from[((2 * y + dy) * n + 2 * x + dx) * 4 + c] as number;
          data[(y * m + x) * 4 + c] = (at(0, 0) + at(1, 0) + at(0, 1) + at(1, 1)) / 4;
        }
    levels.push({ data: half(data), width: m, height: m });
    from = data;
  }
  return levels;
}

/**
 * The level (0–255) of one channel of an interleaved byte array of `stride` channels where what
 * lies above it balances `inward` times what lies below it.
 */
function balance(values: Uint8Array, channel: number, stride: number, inward: number): number {
  const counts = new Float64Array(256);
  for (let i = channel; i < values.length; i += stride) {
    const v = values[i] as number;
    counts[v] = (counts[v] as number) + 1;
  }
  // Above minus inward times below falls as the level rises: bisect for its zero.
  const excess = (level: number): number => {
    let sum = 0;
    for (let v = 0; v < 256; v++) {
      const d = v - level;
      sum += (counts[v] as number) * (d > 0 ? d : inward * d);
    }
    return sum;
  };
  let lo = 0;
  let hi = 255;
  for (let k = 0; k < 24; k++) {
    const mid = (lo + hi) / 2;
    if (excess(mid) > 0) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/**
 * Median gradient magnitude of one channel of a square wrapping RGBA8 map, in channel units
 * (0–1) per map width.
 */
function medianSlope(map: Uint8Array, size: number, channel: number): number {
  const counts = new Uint32Array(1024);
  const at = (x: number, y: number): number =>
    map[(((y + size) % size) * size + ((x + size) % size)) * 4 + channel] as number;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const gx = (at(x + 1, y) - at(x - 1, y)) / 2;
      const gy = (at(x, y + 1) - at(x, y - 1)) / 2;
      const bin = Math.min(1023, Math.round(Math.hypot(gx, gy) * 16));
      counts[bin] = (counts[bin] as number) + 1;
    }
  let below = 0;
  for (let v = 0; v < 1024; v++) {
    below += counts[v] as number;
    // Bytes per texel × texels per map, over 255 per unit.
    if (below * 2 >= size * size) return ((v / 16) * size) / 255;
  }
  return (64 * size) / 255;
}

/** Every level of a square RGBA8 texture, each a wrapping 2x2 box filter of the last. */
function mipChain(base: Uint8Array, size: number): { data: Uint8Array }[] {
  const levels = [{ data: base, width: size, height: size }];
  for (let from = base, n = size; n > 1; n /= 2) {
    const m = n / 2;
    const data = new Uint8Array(m * m * 4);
    for (let y = 0; y < m; y++)
      for (let x = 0; x < m; x++)
        for (let c = 0; c < 4; c++) {
          const at = (dx: number, dy: number): number =>
            from[((2 * y + dy) * n + 2 * x + dx) * 4 + c] as number;
          data[(y * m + x) * 4 + c] = (at(0, 0) + at(1, 0) + at(0, 1) + at(1, 1) + 2) >> 2;
        }
    levels.push({ data, width: m, height: m });
    from = data;
  }
  return levels;
}

function volume(
  data: Uint8Array,
  size: number,
  name: string,
  format: THREE.PixelFormat = THREE.RedFormat,
): THREE.Data3DTexture {
  const texture = new THREE.Data3DTexture(data, size, size, size);
  texture.format = format;
  texture.type = THREE.UnsignedByteType;
  texture.wrapS = texture.wrapT = texture.wrapR = THREE.RepeatWrapping;
  texture.magFilter = texture.minFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  texture.unpackAlignment = 1;
  texture.colorSpace = THREE.NoColorSpace;
  texture.name = name;
  return texture;
}

/**
 * The deck's uniform values, shared by reference with both backends' materials. Every
 * position is in rendered (floating-origin) coordinates; offsets into the tiling textures are
 * wrapped on the CPU in double precision, so the GPU never sees a large world coordinate.
 */
export class CloudUniforms {
  /** Base, top and 1 / thickness (rendered Y), and the draw distance. */
  readonly slab: THREE.Vector4 = new THREE.Vector4();
  /** Weather-map texels per meter, its wrapped UV offset, and coverage. */
  readonly field: THREE.Vector4 = new THREE.Vector4();
  readonly mix: THREE.Vector4 = new THREE.Vector4();
  /** Shortest column, base rise, top softness, anvil. */
  readonly form: THREE.Vector4 = new THREE.Vector4();
  /** Shape erosion, detail erosion (0 skips the detail lookup), coverage softness. */
  readonly erode: THREE.Vector4 = new THREE.Vector4();
  /** Field relief, taper, and the blurred weather level and lift that spread an anvil. */
  readonly relief: THREE.Vector4 = new THREE.Vector4();
  /** Billow noise repeats per meter and wrapped offset, in texture units. */
  readonly shape: THREE.Vector4 = new THREE.Vector4();
  readonly detail: THREE.Vector4 = new THREE.Vector4();
  /** Steps, light steps, longest marched path (m), extinction per meter at full density. */
  readonly march: THREE.Vector4 = new THREE.Vector4();
  /** Direction toward the light, and the farthest a light ray is marched, meters. */
  readonly sun: THREE.Vector4 = new THREE.Vector4();
  readonly sunColor: THREE.Vector3 = new THREE.Vector3();
  readonly ambientTop: THREE.Vector3 = new THREE.Vector3();
  readonly ambientBottom: THREE.Vector3 = new THREE.Vector3();
  /** Forward and back scattering asymmetry, back-lobe weight, edge fade start (of distance). */
  readonly phase: THREE.Vector4 = new THREE.Vector4(0.6, -0.25, 0.3, 0.7);
  /** The scene's fog for clouds: near, far, density and kind (0 none, 1 linear, 2 exp2). */
  readonly fog: THREE.Vector4 = new THREE.Vector4();
  /** Fog color, and how far haze also fades a cloud out (see setFog). */
  readonly fogColor: THREE.Vector4 = new THREE.Vector4();
  /**
   * The renderer's aerial perspective (three/haze.ts) for both decks, with density, 1 / scale
   * height, the camera's height, and 1 when on. Combined with `fog` as ground is: the stronger wins.
   */
  readonly haze: THREE.Vector4 = new THREE.Vector4();
  // v2 volume (see VOLUME and the marches in cloud-volume.ts and webgpu-cloud-volume.ts).
  /** Map repeats per meter, wrapped map offset, and twice the angle of one pixel (radians). */
  readonly map: THREE.Vector4 = new THREE.Vector4();
  /**
   * Convective (1) or layer (0) footprints, the channel's threshold, meters per channel unit, and
   * how far the threshold moves per unit of the slow coverage variation.
   */
  readonly body: THREE.Vector4 = new THREE.Vector4();
  /** Shortest column (fraction), shoulder aspect, base sharpness (1/m), edge width (m). */
  readonly column: THREE.Vector4 = new THREE.Vector4();
  /**
   * Displacement (fraction of column height), its cap (m), the puffs' level (shapeLevel), detail
   * wear (m).
   */
  readonly displace: THREE.Vector4 = new THREE.Vector4();
  /**
   * Base lift at the footprint's edge (fraction of the column), displacement share at the base,
   * and the column height's share of the layer's (below 1 for a broken layer cloud).
   */
  readonly round: THREE.Vector4 = new THREE.Vector4(0, 1, 1, 0);
  /** Billow noise repeats per meter and wrapped offset, in texture units (v2's own scale). */
  readonly billow: THREE.Vector4 = new THREE.Vector4();
  /** Iterations (x), radius of the fair-weather fade at the layer in metres (y, 0 off). */
  readonly volumeMarch: THREE.Vector4 = new THREE.Vector4();
  /** Phases (0–1) of the three slow coverage waves at the rendered origin. */
  readonly waves: THREE.Vector4 = new THREE.Vector4();
  /** Anvil: start height fraction, spread (m), downwind shift at full spread (m, X and Z). */
  readonly anvil: THREE.Vector4 = new THREE.Vector4();
  /** Crease shading floor, sun gain, liquid water at the base (fraction of the top's), ground light. */
  readonly scatter: THREE.Vector4 = new THREE.Vector4(0.62, 0.92, 0.35, 0.85);
  /**
   * Exposure of the cloud's light (the light budget's adaptation, for a camera under the layer),
   * weight of the sunlight diffused down through a column, the light's height (its sine), and
   * how the light toward the sun is found (QualitySettings.volumeLight).
   */
  readonly lighting: THREE.Vector4 = new THREE.Vector4(1, 0.16, 1, 0);
  /** Convective cells per tile for the current type (0 for layer clouds). */
  cells = 0;
  /** Shadow opacity of a fully cloudy column: -ln of the sunlight it lets through. */
  shadowDepth = 0;
  private readonly sunWarm = new THREE.Color('#fff3e2');
  private readonly sunLow = new THREE.Color('#ff9a5c');
  private readonly moon = new THREE.Color('#9fb3d6');
  // Linear radiance per unit of ambient: the sky above a cloud and the ground light below it.
  private readonly skyDay = new THREE.Color().setRGB(0.42, 0.52, 0.7);
  private readonly skyDusk = new THREE.Color().setRGB(0.36, 0.28, 0.4);
  private readonly skyNight = new THREE.Color().setRGB(0.004, 0.006, 0.014);
  private readonly groundDay = new THREE.Color().setRGB(0.22, 0.24, 0.27);
  private readonly groundNight = new THREE.Color().setRGB(0.002, 0.003, 0.006);
  private readonly scratch = new THREE.Color();
  private readonly nightFill = new THREE.Color();

  /**
   * Fog the clouds as the scene's `fog` fogs everything else (thinner looking up). Haze also
   * fades a cloud out by `fade` (0–1), so that a fully hazed cloud shows the sky's own horizon
   * behind it, whichever color space the backend fogs in; a closed deck (`fade` 0) has no sky
   * behind it to show and turns the fog's grey instead.
   */
  setFog(fog: THREE.Fog | THREE.FogExp2 | null, fade: number): void {
    if (fog instanceof THREE.Fog) this.fog.set(fog.near, fog.far, 0, 1);
    else if (fog instanceof THREE.FogExp2) this.fog.set(0, 0, fog.density, 2);
    else this.fog.set(0, 0, 0, 0);
    if (fog) this.fogColor.set(fog.color.r, fog.color.g, fog.color.b, fade);
  }

  /**
   * Recompute for one frame. `far` bounds the draw distance; `pixelAngle` is the angle one pixel
   * spans at the centre of the view, radians (the v2 volume's level of detail). `drift` is how far
   * the wind has carried the pattern, meters along world X and Z (CloudDrift; default the mean
   * wind times `seconds`, as the schema's `cloudPatternOffset`).
   */
  update(
    weather: ResolvedWeather,
    seconds: number,
    origin: Vec3,
    far: number,
    quality: CloudQuality,
    sky: SkyFrame | undefined,
    pixelAngle = 0.0015,
    drift?: readonly [number, number],
  ): void {
    const { clouds, atmosphere, seed } = weather;
    const type = TYPES[clouds.type];
    const settings = QUALITY[quality];
    const base = clouds.baseAltitude - origin[1];
    this.slab.set(base, base + clouds.thickness, 1 / clouds.thickness, Math.min(MAX_DISTANCE, far));
    // The pattern drifts with the wind; the seed picks where in the tiling fields it starts.
    const wind = atmosphere.windVelocity;
    const sx = hash(seed, 1) * 1e5,
      sy = hash(seed, 2) * 1e5,
      sz = hash(seed, 3) * 1e5;
    const ax = origin[0] - (drift ? drift[0] : wind[0] * seconds) + sx,
      az = origin[2] - (drift ? drift[1] : wind[2] * seconds) + sz;
    const perMeter = type.frequency / clouds.scale;
    this.field.set(perMeter, fract(ax * perMeter), fract(az * perMeter), clouds.coverage);
    this.updateVolume(weather, ax, az, perMeter, pixelAngle, quality);
    this.mix.fromArray(type.mix);
    this.form.set(type.topMin, type.baseRise, type.topSoft, type.anvil);
    this.erode.set(type.shapeErosion, settings.detail ? type.detailErosion : 0, SOFTNESS, 0);
    this.relief.set(type.relief, type.taper, 4, 0.22);
    // Cumulus tops slowly boil upward through the noise.
    const rise = seconds * 0.6 + sy;
    const shapeTile = Math.max(type.shapeTile, clouds.thickness * 0.5);
    const shape = 1 / shapeTile;
    this.shape.set(shape, fract(ax * shape), fract((origin[1] - rise) * shape), fract(az * shape));
    const detailTile = shapeTile / 5.3;
    const detail = 1 / detailTile;
    this.detail.set(
      detail,
      fract(ax * detail),
      fract((origin[1] - rise * 1.6) * detail),
      fract(az * detail),
    );
    const billow = 1 / VOLUME[clouds.type].billowTile;
    this.billow.set(
      billow,
      fract(ax * billow),
      fract((origin[1] - rise) * billow),
      fract(az * billow),
    );
    // A deep layer (towering cumulonimbus) needs more steps for the same detail, up to twice.
    const depth = Math.min(2, Math.max(1, Math.sqrt(clouds.thickness / 900)));
    this.march.set(
      Math.min(CLOUD_MAX_STEPS, Math.round(settings.steps * depth)),
      settings.lightSteps,
      MAX_PATH,
      EXTINCTION * Math.max(0.05, clouds.density),
    );

    // Light: the sun while it is near or above the horizon (low sun lights cloud bases from
    // below), then the moon, then only the night sky.
    const daylight = sky?.daylight ?? 1;
    const sun = sky?.sunDirection ?? [0.3, 0.8, 0.2];
    const moon = sky?.moonDirection;
    const lightReach = Math.max(200, Math.min(4000, clouds.thickness * 1.5));
    const sunUp = smooth(-0.1, 0.04, sun[1]);
    const cover = clouds.coverage * clouds.density;
    this.lighting.z = Math.max(0.05, sunUp > 0 || !moon || moon[1] <= 0 ? sun[1] : moon[1]);
    // A cloudy column takes the beam its optical depth takes along the slant path, as the light
    // budget counts it (weather/light.ts), so the shadowed mean matches the unshadowed light.
    this.shadowDepth = Math.min(
      3,
      (clouds.density * clouds.thickness * CLOUD_OPTICAL_DEPTH_PER_METER[clouds.type]) /
        Math.max(0.1, this.lighting.z),
    );
    if (sunUp > 0 || !moon || moon[1] <= 0) {
      this.sun.set(sun[0], sun[1], sun[2], lightReach);
      this.scratch.copy(this.sunLow).lerp(this.sunWarm, smooth(0.02, 0.35, sun[1]));
      this.sunColor.set(this.scratch.r, this.scratch.g, this.scratch.b).multiplyScalar(3.2 * sunUp);
    } else {
      this.sun.set(moon[0], moon[1], moon[2], lightReach);
      const lit = (sky?.moonIllumination ?? 0) * smooth(0, 0.15, moon[1]) * 0.12;
      this.sunColor.set(this.moon.r, this.moon.g, this.moon.b).multiplyScalar(lit);
    }
    const dusk = (1 - smooth(0, 0.3, Math.abs(sun[1]))) * smooth(-0.15, 0.05, sun[1]);
    // The sky's night fill (SkyFrame.nightSky) lights clouds as it lights the ground; without it
    // a cloud stood black against the lifted night sky. The night ambient below is a quarter, so
    // the fill's radiance comes through at its own level, and the ground under it sends back 0.3.
    const nightSky = sky?.nightSky;
    this.scratch.copy(this.skyNight);
    if (nightSky) this.scratch.add(this.nightFill.fromArray(nightSky).multiplyScalar(4));
    this.scratch.lerp(this.skyDay, daylight).lerp(this.skyDusk, dusk * 0.5);
    // A thick, closed deck darkens its own sky light: the light under an overcast is grey.
    const ambient = (0.25 + daylight * 0.85) * (1 - cover * 0.3);
    this.ambientTop.set(this.scratch.r, this.scratch.g, this.scratch.b).multiplyScalar(ambient);
    this.scratch.copy(this.groundNight);
    if (nightSky) this.scratch.add(this.nightFill.fromArray(nightSky).multiplyScalar(4 * 0.3));
    // A lit city lights the bases of the clouds over it (SkyFrame.nightGlow): an overcast night
    // over a town is its streets' color from below.
    if (sky?.nightGlow)
      this.scratch.add(this.nightFill.fromArray(sky.nightGlow).multiplyScalar(2.5));
    this.scratch.lerp(this.groundDay, daylight);
    this.ambientBottom
      .set(this.scratch.r, this.scratch.g, this.scratch.b)
      .multiplyScalar(ambient * (1 - cover * 0.3));
  }

  /**
   * The v2 volume's uniforms. `ax`, `az` are the pattern position of the rendered origin (world
   * origin plus the seed's offset less the wind's drift), in double precision.
   */
  private updateVolume(
    weather: ResolvedWeather,
    ax: number,
    az: number,
    perMeter: number,
    pixelAngle: number,
    quality: CloudQuality,
  ): void {
    const { clouds, atmosphere } = weather;
    const shape = VOLUME[clouds.type];
    this.map.set(perMeter, fract(ax * perMeter), fract(az * perMeter), 2 * pixelAngle);
    const tile = 1 / perMeter;
    const coverage = clouds.coverage;
    if (shape.convective) {
      const cells = convectionCells(clouds.type);
      this.cells = cells;
      this.body.set(
        1,
        convectionThreshold(cells, coverage),
        tile / cells,
        convectionThresholdSlope(cells, coverage) * CONVECTION_MODULATION,
      );
    } else {
      this.cells = 0;
      // The layer field is equalized: a share c of it lies above 1 - c. Toward full cover the
      // threshold sinks below the field's floor, so a closed deck has no holes.
      const threshold = 1 - coverage - 0.25 * clamp((coverage - 0.9) / 0.1);
      this.body.set(0, threshold, tile / this.stratiformSlope, -CONVECTION_MODULATION);
    }
    // Layer clouds take on BROKEN's look as they break up; convective clouds are always pieces.
    const broken = shape.convective ? 0 : brokenLayer(coverage);
    const blend = (closed: number, pieces: number): number => closed + (pieces - closed) * broken;
    this.column.set(
      shape.topMin,
      shape.aspect,
      blend(shape.baseSharpness, BROKEN.baseSharpness),
      blend(shape.edge, BROKEN.edge),
    );
    const settings = QUALITY[quality];
    this.lighting.w = settings.volumeLight;
    // A deep layer (towering cumulonimbus) needs somewhat more iterations, up to half again.
    const deep = Math.min(1.5, Math.max(1, Math.sqrt(clouds.thickness / 1200)));
    this.volumeMarch.x = Math.min(CLOUD_MAX_STEPS, Math.round(settings.volumeSteps * deep));
    // Past a few cells an unresolved cumulus edge breaks into horizontal terraces.
    // Both shaders extend this radius by three times the distance to the layer.
    this.volumeMarch.y =
      clouds.type === 'cumulus'
        ? Math.min(MAX_PATH, Math.max(6000, 11 * clouds.thickness, (4 * tile) / this.cells))
        : 0;
    this.displace.set(
      blend(shape.displacement, BROKEN.displacement),
      blend(shape.displacementCap, BROKEN.displacementCap),
      this.shapeLevel,
      settings.detail ? shape.detail : 0,
    );
    this.round.set(
      blend(shape.baseLift, BROKEN.baseLift),
      blend(shape.baseRipple, BROKEN.baseRipple),
      blend(1, BROKEN.depth),
      0,
    );
    const phase = (i: number): number => {
      const [period, dx, dz] = CONVECTION_WAVES[i] as readonly [number, number, number];
      return fract((ax * dx + az * dz) / period);
    };
    this.waves.set(phase(0), phase(1), phase(2), 0);
    // A storm's anvil spreads over its top quarter and leans downwind.
    const cellMeters = shape.convective ? tile / convectionCells(clouds.type) : tile;
    const wind = atmosphere.windVelocity;
    const speed = Math.hypot(wind[0], wind[2]);
    const lean = speed > 0.1 ? (0.6 * cellMeters) / speed : 0;
    this.anvil.set(
      0.72,
      shape.anvil * 0.5 * cellMeters,
      wind[0] * lean * shape.anvil,
      wind[2] * lean * shape.anvil,
    );
  }

  /** Shape-noise level and layer-field slope, from the textures once their noise is built. */
  shapeLevel = 0.6;
  stratiformSlope = 24;
}

/** Range attribute: where each proxy's march ends (m) and its share of the step count. */
const RANGE = 'cloudRange';

/** A camera-centred square in the XZ plane, unit size, marching to the far side of the slab. */
export function cloudDeckGeometry(): THREE.BufferGeometry {
  const geometry = new THREE.PlaneGeometry(1, 1, 16, 16);
  geometry.rotateX(-Math.PI / 2);
  const range = new Float32Array(geometry.getAttribute('position').count * 2);
  for (let i = 0; i < range.length; i += 2) range.set([1e9, 1], i);
  geometry.setAttribute(RANGE, new THREE.BufferAttribute(range, 2));
  return geometry;
}

/** Nested camera-centred spheres, far ones first so each draw blends over the one behind it. */
export function cloudShellGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = CLOUD_SHELLS.length - 1; i >= 0; i--) {
    const radius = CLOUD_SHELLS[i] as number;
    const sphere = new THREE.SphereGeometry(radius, 24, 12);
    const count = sphere.getAttribute('position').count;
    const range = new Float32Array(count * 2);
    const end = CLOUD_SHELLS[i + 1] ?? 1e9;
    const share = SHELL_STEPS[i] ?? 1;
    for (let j = 0; j < range.length; j += 2) range.set([end, share], j);
    sphere.deleteAttribute('normal');
    sphere.deleteAttribute('uv');
    sphere.setAttribute(RANGE, new THREE.BufferAttribute(range, 2));
    parts.push(sphere);
  }
  // A plain merge: concatenated vertices and offset indices, in the order above.
  const positions: number[] = [];
  const ranges: number[] = [];
  const indices: number[] = [];
  for (const part of parts) {
    const offset = positions.length / 3;
    positions.push(...(part.getAttribute('position').array as Float32Array));
    ranges.push(...(part.getAttribute(RANGE).array as Float32Array));
    for (const index of part.getIndex()?.array ?? []) indices.push(index + offset);
    part.dispose();
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute(RANGE, new THREE.Float32BufferAttribute(ranges, 2));
  geometry.setIndex(indices);
  return geometry;
}

/** Shared by both backends' shaders; kept as one string so the two stay in step. */
const GLSL_MODEL = /* glsl */ `
uniform sampler2D cloudWeather;
uniform highp sampler3D cloudShape;
uniform highp sampler3D cloudDetail;
uniform vec4 cloudSlab;
uniform vec4 cloudField;
uniform vec4 cloudMix;
uniform vec4 cloudForm;
uniform vec4 cloudErode;
uniform vec4 cloudRelief;
uniform vec4 cloudShapeUv;
uniform vec4 cloudDetailUv;
uniform vec4 cloudMarch;
uniform vec4 cloudSun;
uniform vec3 cloudSunColor;
uniform vec3 cloudAmbientTop;
uniform vec3 cloudAmbientBottom;
uniform vec4 cloudPhase;
uniform vec4 cloudFog;
uniform vec4 cloudFogColor;
uniform vec4 cloudHaze;

// Cloud density 0–1 at a rendered position; h receives the height fraction in the slab. A
// march step spanning many weather texels reads a blurred level (lod) and skips the billows,
// so a coarse step returns the average cloud over its length rather than a hit or a miss.
float cloudDensity(vec3 p, float lod, bool detailed, out float h) {
  h = (p.y - cloudSlab.x) * cloudSlab.z;
  if (h <= 0.0 || h >= 1.0) return 0.0;
  vec2 uv = p.xz * cloudField.x + cloudField.yz;
  vec4 w = textureLod(cloudWeather, uv, lod);
  float field = dot(w, cloudMix);
  // Wider margins for coarse steps, which then see a cloud's average rather than its edge.
  float soft = cloudErode.z * (1.0 + lod * 0.6);
  // Field values above this are cloud; coverage 1 puts it below 0, closing the layer.
  float threshold = 1.0 - cloudField.w * (1.0 + soft);
  // Each column's top: the height channel, lowered where the field is weak, so even a closed
  // layer is lumpy and lets more light through where it is thin.
  float hn = h / (mix(cloudForm.x, 1.0, w.g) * (1.0 - cloudRelief.x * (1.0 - field)));
  if (hn >= 1.0) return 0.0;
  // Anvils: near the top of a storm cell the cloud spreads well beyond its tower.
  float spread = cloudForm.w * smoothstep(0.55, 0.9, hn);
  if (spread > 0.0)
    field = mix(field, max(field, dot(textureLod(cloudWeather, uv, lod + cloudRelief.z), cloudMix) + cloudRelief.w), spread);
  // Clouds narrow toward their tops (domes, towers), but an anvil does not.
  float cover = clamp((field - threshold - cloudRelief.y * hn * (1.0 - spread)) / soft, 0.0, 1.0);
  if (cover <= 0.0) return 0.0;
  float profile = smoothstep(0.0, cloudForm.y, hn) * (1.0 - smoothstep(cloudForm.z, 1.0, hn));
  float body = cover * mix(profile, 1.0, spread * 0.5);
  if (body <= 0.0) return 0.0;
  // Flat bases: the billows carve the sides and tops, and the underside only a little.
  float carve = cloudErode.x * mix(0.3, 1.0, smoothstep(0.0, 0.3, hn)) *
    (1.0 - smoothstep(2.0, 4.5, lod));
  float s = 1.0;
  if (carve > 0.0) s = mix(1.0, textureLod(cloudShape, p * cloudShapeUv.x + cloudShapeUv.yzw, 0.0).r, carve);
  float d = clamp((s - 1.0 + body) / max(body, 0.001), 0.0, 1.0) * body;
  if (detailed && cloudErode.y > 0.0 && d > 0.0 && lod < 2.0) {
    float n = textureLod(cloudDetail, p * cloudDetailUv.x + cloudDetailUv.yzw, 0.0).r;
    // Wispy below, billowed above.
    float wear = mix(n, 1.0 - n, clamp(hn * 3.0, 0.0, 1.0)) * cloudErode.y;
    d = clamp((d - wear) / (1.0 - wear), 0.0, 1.0);
  }
  return d;
}

// Optical depth toward the light from p: doubling steps that together reach the edge of the
// layer along the light, or cloudSun.w meters if that is nearer.
float cloudLightDepth(vec3 p, float lod) {
  float edge = cloudSun.y > 0.0 ? cloudSlab.y : cloudSlab.x;
  float reach = abs(cloudSun.y) > 1e-4 ? min(cloudSun.w, (edge - p.y) / cloudSun.y) : cloudSun.w;
  float len = reach / (exp2(cloudMarch.y) - 1.0);
  float depth = 0.0;
  float along = 0.0;
  for (int k = 0; k < ${CLOUD_MAX_LIGHT_STEPS}; k++) {
    if (float(k) >= cloudMarch.y) break;
    float h;
    depth += cloudDensity(p + cloudSun.xyz * (along + len * 0.5), lod, false, h) * len;
    along += len;
    len *= 2.0;
  }
  return depth * cloudMarch.w;
}

float cloudPhaseHG(float c, float g) {
  float g2 = g * g;
  return (1.0 - g2) / pow(max(1.0 + g2 - 2.0 * g * c, 1e-4), 1.5);
}

// Premultiplied colour and opacity of the cloud along a ray from ro (unit rd), from the proxy
// at distance t0 to the end of its range; entry receives where the march starts.
vec4 cloudMarchRay(vec3 ro, vec3 rd, float t0, vec2 range, float jitter, out float entry) {
  entry = t0;
  float enter = 0.0;
  float leave = 1e9;
  if (abs(rd.y) > 1e-5) {
    float tb = (cloudSlab.x - ro.y) / rd.y;
    float tt = (cloudSlab.y - ro.y) / rd.y;
    enter = max(min(tb, tt), 0.0);
    leave = max(tb, tt);
  } else if (ro.y <= cloudSlab.x || ro.y >= cloudSlab.y) {
    return vec4(0.0);
  }
  float a = max(t0, enter);
  entry = a;
  float b = min(min(leave, range.x), min(cloudSlab.w, a + cloudMarch.z));
  if (b <= a) return vec4(0.0);
  float steps = max(2.0, floor(cloudMarch.x * range.y + 0.5));
  // Through the layer, steps grow geometrically, the last up to ${CLOUD_STEP_GROWTH} times the
  // first: what shows of a cloud is its first optical depth, so the budget goes there. Along
  // it (a ray grazing the layer toward the horizon) the next cloud may be anywhere, so they
  // stay nearly even.
  float span = mix(${CLOUD_STEP_GROWTH}.0, 1.5, smoothstep(2.0, 8.0, (b - a) * cloudSlab.z));
  float growth = pow(span, 1.0 / steps);
  float ds = (b - a) * (growth - 1.0) / (span - 1.0) * pow(growth, jitter);
  float t = a + ds / pow(growth, jitter) * (pow(growth, jitter) - 1.0) / (growth - 1.0);
  float c = dot(rd, cloudSun.xyz);
  // Two lobes: a bright silver lining toward the light, a little back-scatter away from it.
  float phase = mix(cloudPhaseHG(c, cloudPhase.x), cloudPhaseHG(c, cloudPhase.y), cloudPhase.z);
  float transmittance = 1.0;
  vec3 color = vec3(0.0);
  for (int i = 0; i < ${CLOUD_MAX_STEPS}; i++) {
    if (float(i) >= steps || transmittance < 0.01) break;
    vec3 p = ro + rd * t;
    float stepLength = ds;
    t += ds;
    ds *= growth;
    float lod = clamp(log2(stepLength * cloudField.x * ${CLOUD_WEATHER_SIZE}.0), 0.0, 6.0);
    float h;
    float d = cloudDensity(p, lod, true, h);
    if (d <= 0.0) continue;
    float depth = cloudLightDepth(p, lod);
    // Beer's law for light straight from the sun, and a diffusion term for light scattered on
    // through the cloud, which falls off slowly: even a thick deck is grey underneath, not black.
    float sunlight = exp(-depth) * phase + 0.3 / (1.0 + 0.08 * depth);
    vec3 light = cloudSunColor * sunlight + mix(cloudAmbientBottom, cloudAmbientTop, h);
    float stepTransmittance = exp(-d * cloudMarch.w * stepLength);
    color += transmittance * (1.0 - stepTransmittance) * light;
    transmittance *= stepTransmittance;
  }
  float alpha = (1.0 - transmittance) *
    (1.0 - smoothstep(cloudSlab.w * cloudPhase.w, cloudSlab.w, a));
  return vec4(color * (alpha / max(1.0 - transmittance, 1e-4)), alpha);
}

// Haze lies near the ground: a ray climbing to a cloud crosses less of it than its length.
float cloudFogFactor(float distance, vec3 rd) {
  float depth = distance * mix(1.0, 0.35, smoothstep(0.05, 0.5, abs(rd.y)));
  float fogged = 0.0;
  if (cloudFog.w > 1.5) fogged = 1.0 - exp(-cloudFog.z * cloudFog.z * depth * depth);
  else if (cloudFog.w > 0.5) fogged = smoothstep(cloudFog.x, cloudFog.y, depth);
  // The aerial perspective ground gets (three/haze.ts), along the ray to the cloud itself.
  if (cloudHaze.w > 0.0) {
    float a = max(cloudHaze.z, 0.0) * cloudHaze.y;
    float b = max(cloudHaze.z + rd.y * distance, 0.0) * cloudHaze.y;
    float column = abs(b - a) < 1e-4 ? exp(-a) : (exp(-a) - exp(-b)) / (b - a);
    fogged = max(fogged, 1.0 - exp(-cloudHaze.x * distance * column));
  }
  return fogged;
}
`;

const VERTEX = /* glsl */ `
attribute vec2 cloudRange;
varying vec3 vCloudWorld;
varying vec2 vCloudRange;
#include <common>
#include <logdepthbuf_pars_vertex>
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vCloudWorld = world.xyz;
  vCloudRange = cloudRange;
  vec4 mvPosition = viewMatrix * world;
  gl_Position = projectionMatrix * mvPosition;
  #include <logdepthbuf_vertex>
}
`;

const FRAGMENT = /* glsl */ `
varying vec3 vCloudWorld;
varying vec2 vCloudRange;
#include <common>
#include <logdepthbuf_pars_fragment>
${GLSL_MODEL}
void main() {
  #include <logdepthbuf_fragment>
  vec3 toProxy = vCloudWorld - cameraPosition;
  float t0 = length(toProxy);
  float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  vec3 rd = toProxy / t0;
  float entry;
  vec4 cloud = cloudMarchRay(cameraPosition, rd, t0, vCloudRange, jitter, entry);
  if (cloud.a < 0.002) discard;
  gl_FragColor = vec4(cloud.rgb / cloud.a, cloud.a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  // Where and how three fogs its own WebGL materials (after tone mapping, with the fog color in
  // the output color space), so hazed clouds match hazed ground.
  float hazed = cloudFogFactor(entry, rd);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, linearToOutputTexel(vec4(cloudFogColor.rgb, 1.0)).rgb, hazed);
  gl_FragColor.a *= 1.0 - hazed * cloudFogColor.w;
}
`;

/** WebGL deck material reading `uniforms` and `textures` by reference. */
export function createWebGlCloudMaterial(
  uniforms: CloudUniforms,
  textures: CloudTextures,
): THREE.ShaderMaterial {
  const material = new THREE.ShaderMaterial({
    name: 'molen:clouds',
    uniforms: {
      cloudWeather: { value: textures.weather },
      cloudShape: { value: textures.shape },
      cloudDetail: { value: textures.detail },
      cloudSlab: { value: uniforms.slab },
      cloudField: { value: uniforms.field },
      cloudMix: { value: uniforms.mix },
      cloudForm: { value: uniforms.form },
      cloudErode: { value: uniforms.erode },
      cloudRelief: { value: uniforms.relief },
      cloudShapeUv: { value: uniforms.shape },
      cloudDetailUv: { value: uniforms.detail },
      cloudMarch: { value: uniforms.march },
      cloudSun: { value: uniforms.sun },
      cloudSunColor: { value: uniforms.sunColor },
      cloudAmbientTop: { value: uniforms.ambientTop },
      cloudAmbientBottom: { value: uniforms.ambientBottom },
      cloudPhase: { value: uniforms.phase },
      cloudFog: { value: uniforms.fog },
      cloudFogColor: { value: uniforms.fogColor },
      cloudHaze: { value: uniforms.haze },
    },
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  // One pass: the front and back faces of a proxy are the same cloud.
  material.forceSinglePass = true;
  return material;
}
