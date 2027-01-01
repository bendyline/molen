/**
 * Land cover as a texture, for tiles far enough away that nothing finer than a few meters shows.
 *
 * The draped land cover mesh clips every polygon to the terrain grid and carries seven attributes
 * a vertex (88 bytes) for crop rows, class blends and ground detail. On a distant tile none of
 * that can be seen, yet it was the largest share of a view's triangles and geometry memory and its
 * slowest layer to build. Here the same classes are painted into a small texture, with the tile's
 * mapped roads and building footprints over them, and drawn on one copy of the terrain grid.
 *
 * The far ground is drawn to match what the near ground shows at the handover: roads in the
 * asphalt of the modern street style (lane paint is gone at that range), each footprint in one
 * roof color of a palette (the spread of roofs the default building styles draw, so a town keeps
 * its mix of dark and pale roofs rather than one neutral), and woods past the range of trees as a
 * canopy: tinted toward the crowns by their cover, in clumps a few tens of meters across with
 * gentle relief, lit from a fixed sun, so a forest reads as a mass of crowns and not flat paint.
 */
import * as THREE from 'three';
import { compactAttribute } from './compact-attributes';
import { cloneTerrainGroundMaterial } from './ground-material';
import type { Heightfield } from './heightfield';
import { hypot2 } from './hypot';
import { crispLandcover, landcoverAppearance } from './landcover-appearance';
import { nearBoundary } from './landcover-blend';
import { rasterizeLandcoverFeatures } from './landcover-cells';
import { chunkNormalAt, terrainSurfaceTopology } from './mesh';
import type {
  TerrainBuildingFeature,
  TerrainBuiltUpCoverage,
  TerrainLandcoverFeature,
  TerrainSemanticPolygon,
  TerrainTransportationFeature,
} from './semantic-types';
import { TERRAIN_SURFACE_STYLES } from './surface-styles';
import { transportKind, transportWidth } from './transport-features';

export interface TerrainLandcoverRasterOptions {
  /**
   * Tiles at least this many levels coarser than the pyramid's finest level draw the texture
   * (default 2). Nearer tiles keep the draped mesh, with its crop rows and soft class edges.
   */
  minDepth?: number;
  /** Texels across a tile (default 256, a power of two from 32 to 1024). */
  size?: number;
  /**
   * Paint the tile's mapped roads and building footprints over the land cover (default true), so
   * a town past the range of road and building geometry still reads as one.
   */
  features?: boolean;
  /** Road color for `features` (default the modern street style's asphalt). */
  roadColor?: string;
  /** One roof color for every footprint (default: `roofColors`'s palette). */
  roofColor?: string;
  /**
   * Roof colors for `features`, as they read from afar (sRGB): each footprint takes one, by its
   * id or its position, so the same building keeps its color across tiles and levels. Default
   * `TERRAIN_FAR_ROOF_COLORS`. A host whose buildings draw another palette passes its own.
   */
  roofColors?: readonly string[];
  /**
   * Tint wooded classes toward `color` (default a dark canopy green) by `cover` (default 0.6) on
   * average, in clumps of crowns with a gentle relief shade (`landcoverCanopyTint`), on tiles at
   * least `minDepth` levels coarser than the finest. For the
   * tiles past the range a host places trees in: a wood otherwise changed there from dark crowns
   * to its pale ground color, along the straight edge of a tile. Omitted, woods keep their color.
   */
  canopy?: { minDepth: number; color?: string; cover?: number };
}

/** What a worker returns for a raster tile: every array is transferable. */
export interface TerrainLandcoverRasterData {
  size: number;
  /** sRGB RGBA rows from the tile's z = 0 edge; alpha 0 where no land cover lies. */
  pixels: Uint8Array;
  /** Every texel is covered, so the tile draws without an alpha test. */
  opaque: boolean;
  /** Grid vertices per edge, then the grid itself in tile-local X/Z and world Y. */
  verts: number;
  positions: Float32Array;
  /** snorm8x4 and unorm16x2, aligned on both graphics backends. */
  normals: Int8Array;
  uvs: Uint16Array;
  height: [min: number, max: number];
}

const DEFAULT_SIZE = 256;
/** Lane paint fades out below a pixel (ground-material.ts): asphalt is what the far road shows. */
const DEFAULT_ROAD = TERRAIN_SURFACE_STYLES.modern.road;
/**
 * Roofs as the default building styles draw them from afar (their distant looks: the roof
 * material's mean color times its tint), sampled over a neighbourhood's mix of houses, flats,
 * shops and offices in Seattle, London, Rome, Paris, Tokyo and Phoenix, then moved with those
 * styles' roof tints when they were set against orthophotos (2026-12: lighter by 6 L*, cooler by
 * 5 b*; content/ecology/source/roof-tones.mjs). Cool and neutral grays, the mean about #818485.
 */
export const TERRAIN_FAR_ROOF_COLORS: readonly string[] = Object.freeze([
  '#7d7e80',
  '#a9a8a4',
  '#87898a',
  '#737b79',
  '#767d7e',
  '#6a7078',
  '#807e7a',
  '#909192',
  '#61666d',
  '#a0a09b',
]);
const DEFAULT_CANOPY = '#27452f';
const DEFAULT_CANOPY_COVER = 0.6;
/** Crown clumps, meters: two octaves of world-space noise, the finer one faded on coarse texels. */
const CLUMP_COARSE = 140;
const CLUMP_FINE = 45;
/** How far relief lightens and darkens the canopy, and the fixed light it is shaded by (x, z). */
const RELIEF = 0.22;
const RELIEF_LIGHT: readonly [number, number] = [-0.6, -0.8];

/**
 * The canopy tint for a tile `depth` levels coarser than the finest: a function blending a wooded
 * class's color toward the canopy at a world position, or undefined where woods keep their color.
 * A measured cover overrides the fallback blend in the absence of an authored cover.
 * Changes and returns the color it is given.
 */
export function landcoverCanopyTint(
  raster: TerrainLandcoverRasterOptions | undefined,
  depth: number,
  texel = 0,
):
  | ((color: THREE.Color, worldX: number, worldZ: number, observed?: number) => THREE.Color)
  | undefined {
  const canopy = raster?.canopy;
  if (canopy === undefined || depth < canopy.minDepth) return undefined;
  const crown = new THREE.Color(canopy.color ?? DEFAULT_CANOPY);
  const coverage = (observed?: number) =>
    Math.min(1, Math.max(0, canopy.cover ?? observed ?? DEFAULT_CANOPY_COVER));
  // The finer octave only where a texel resolves it; past that it would alias into speckle.
  const fine = Math.min(1, Math.max(0, 2 - (2 * texel) / CLUMP_FINE));
  // Unresolved clumps still cover ground. Fade each octave toward its mean
  // instead of zero so the woods keep their mass across tile changes. Skip
  // the fine lattice entirely once a texel is wider than a clump.
  const coarse = Math.min(1, Math.max(0, 2 - (2 * texel) / CLUMP_COARSE));
  const step = Math.max(1, texel * 0.5);
  const height = (x: number, z: number): number =>
    0.5 +
    (coarse > 0 ? (valueNoise(x / CLUMP_COARSE, z / CLUMP_COARSE) - 0.5) * 0.65 * coarse : 0) +
    (fine > 0 ? (valueNoise(x / CLUMP_FINE + 17.3, z / CLUMP_FINE - 4.1) - 0.5) * 0.35 * fine : 0);
  if (coarse === 0) return (color, _x, _z, observed) => color.lerp(crown, coverage(observed));
  return (color, worldX, worldZ, observed) => {
    const cover = coverage(observed);
    if (cover === 0) return color;
    // Clumps of crowns and gaps: 0.7 to 1.3 of the cover where the canopy stands higher.
    const h = height(worldX, worldZ);
    const tinted = color.lerp(crown, Math.min(1, cover * (0.7 + 0.6 * h)));
    // Relief: the slope of the canopy toward a fixed light, a gentle shade over the clumps.
    const dx = (height(worldX + step, worldZ) - height(worldX - step, worldZ)) / (2 * step);
    const dz = (height(worldX, worldZ + step) - height(worldX, worldZ - step)) / (2 * step);
    const slope = (dx * RELIEF_LIGHT[0] + dz * RELIEF_LIGHT[1]) * CLUMP_FINE;
    return tinted.multiplyScalar(1 + RELIEF * Math.max(-1, Math.min(1, slope)) * cover);
  };
}

/** Interpolate evidence between cell centres for the far raster. Point decisions
 * such as planting keep using the source cell, without this display filter. */
export function rasterCover(grid: TerrainBuiltUpCoverage, u: number, v: number): number {
  const { box, columns, rows, values } = grid;
  const x = Math.max(0, Math.min(columns - 1, ((u - box[0]) * columns) / (box[2] - box[0]) - 0.5));
  const z = Math.max(0, Math.min(rows - 1, ((v - box[1]) * rows) / (box[3] - box[1]) - 0.5));
  const left = Math.floor(x);
  const right = Math.min(left + 1, columns - 1);
  const top = Math.floor(z);
  const bottom = Math.min(top + 1, rows - 1);
  const a = THREE.MathUtils.lerp(
    values[top * columns + left] ?? 0,
    values[top * columns + right] ?? 0,
    x - left,
  );
  const b = THREE.MathUtils.lerp(
    values[bottom * columns + left] ?? 0,
    values[bottom * columns + right] ?? 0,
    x - left,
  );
  return THREE.MathUtils.lerp(a, b, z - top);
}

/** Smooth value noise in 0..1 over a unit lattice (deterministic, no state). */
function valueNoise(x: number, z: number): number {
  const x0 = Math.floor(x),
    z0 = Math.floor(z);
  const fx = x - x0,
    fz = z - z0;
  const u = fx * fx * (3 - 2 * fx),
    v = fz * fz * (3 - 2 * fz);
  const a = latticeHash(x0, z0),
    b = latticeHash(x0 + 1, z0),
    c = latticeHash(x0, z0 + 1),
    d = latticeHash(x0 + 1, z0 + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function latticeHash(x: number, z: number): number {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/** Share of a fully covered texel a road or roof takes: some ground shows between at this scale. */
const ROAD_SHARE = 0.9;
const ROOF_SHARE = 0.8;

/** The texture size for `context`'s tile, or undefined where the draped mesh is drawn. */
export function landcoverRasterSize(
  raster: TerrainLandcoverRasterOptions | undefined,
  level: number,
  maxLevel: number,
): number | undefined {
  if (raster === undefined || maxLevel - level < (raster.minDepth ?? 2)) return undefined;
  const size = raster.size ?? DEFAULT_SIZE;
  if (!Number.isInteger(size) || size < 32 || size > 1024 || (size & (size - 1)) !== 0)
    throw new RangeError('Land cover raster size must be a power of two from 32 to 1024');
  return size;
}

const srgb = (linear: number): number => {
  const c = Math.min(1, Math.max(0, linear));
  return Math.round((c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055) * 255);
};

/**
 * Paint ordered land cover features (later ones over earlier, as the draped mesh resolves them).
 * `colors[i]` is feature i's linear color, or a function of normalized tile coordinates.
 */
export function paintLandcoverRaster(
  features: readonly TerrainLandcoverFeature[],
  size: number,
  colors: ReadonlyArray<THREE.Color | ((u: number, v: number) => THREE.Color)>,
  frame?: { origin: readonly [number, number]; tileSize: number },
): { pixels: Uint8Array; opaque: boolean } {
  // Use the source's buffered polygons when available, without keeping a
  // second texture or ever painting into an uncovered texel.
  const texel = frame ? frame.tileSize / size : 0;
  const radius = frame ? Math.min(4, Math.max(1, Math.ceil(16 / texel))) : 0;
  const stride = size + radius * 2;
  const cells = rasterizeLandcoverFeatures(features, stride, radius / size);
  const natural = features.map(
    (f) =>
      !crispLandcover(f) &&
      !['water', 'beach', 'wetland_water', 'runway', 'railway'].includes(landcoverAppearance(f)),
  );
  const boundary = frame && features.length > 1 ? nearBoundary(cells, stride, radius) : undefined;
  const offsets: number[] = [];
  const weights: number[] = [];
  for (let dz = -radius; dz <= radius; dz++)
    for (let dx = -radius; dx <= radius; dx++) {
      const d = (dx * dx + dz * dz) / (radius + 0.5) ** 2;
      if (d >= 1) continue;
      offsets.push(dz * stride + dx);
      weights.push((1 - d) ** 2);
    }
  const contributions = new Float64Array(features.length);
  const touched: number[] = [];
  const center = new THREE.Color();
  const mixed = new THREE.Color();
  const colorOf = (id: number, u: number, v: number) => {
    const p = colors[id] as (typeof colors)[number];
    return typeof p === 'function' ? p(u, v) : p;
  };
  const pixels = new Uint8Array(size * size * 4);
  const fixed = colors.map((color) =>
    typeof color === 'function' ? undefined : [srgb(color.r), srgb(color.g), srgb(color.b)],
  );
  let opaque = true;
  for (let row = 0; row < size; row++)
    for (let col = 0; col < size; col++) {
      const index = row * size + col;
      const atCell = (row + radius) * stride + col + radius;
      const feature = cells[atCell] as number;
      if (feature < 0) {
        opaque = false;
        continue;
      }
      const at = index * 4;
      const constant = fixed[feature];
      if (constant !== undefined) {
        pixels[at] = constant[0] as number;
        pixels[at + 1] = constant[1] as number;
        pixels[at + 2] = constant[2] as number;
      } else {
        const color = (colors[feature] as (u: number, v: number) => THREE.Color)(
          (col + 0.5) / size,
          (row + 0.5) / size,
        );
        pixels[at] = srgb(color.r);
        pixels[at + 1] = srgb(color.g);
        pixels[at + 2] = srgb(color.b);
      }
      pixels[at + 3] = 255;
      if (!frame || !boundary?.[atCell] || !natural[feature]) continue;
      const u = (col + 0.5) / size,
        v = (row + 0.5) / size;
      const x = frame.origin[0] + u * frame.tileSize,
        z = frame.origin[1] + v * frame.tileSize;
      // Broad variation can survive a change of level. Fade it to its mean
      // when texels grow larger than the pattern.
      const broad = (valueNoise(x / 114, z / 114) - 0.5) * 0.105 * Math.min(1, 64 / texel);
      const fringe = (valueNoise(x / 18 + 9.2, z / 18 - 5.8) - 0.5) * Math.min(1, 12 / texel);
      center.copy(colorOf(feature, u, v));
      mixed.setRGB(0, 0, 0);
      let others = 0,
        own = 0;
      for (let k = 0; k < offsets.length; k++) {
        const id = cells[atCell + (offsets[k] as number)] as number;
        const weight = weights[k] as number;
        if (id === feature) {
          own += weight;
          continue;
        }
        if (id < 0 || !natural[id]) continue;
        const previous = contributions[id] as number;
        if (previous === 0) touched.push(id);
        contributions[id] = previous + weight;
        others += weight;
      }
      if (!others) continue;
      for (const id of touched) {
        const weight = contributions[id] as number;
        contributions[id] = 0;
        // Evaluate at this position, not the neighbour's, so cover evidence
        // and canopy detail stay in place. A painter may reuse a scratch color.
        const c = colorOf(id, u, v);
        mixed.r += c.r * weight;
        mixed.g += c.g * weight;
        mixed.b += c.b * weight;
      }
      touched.length = 0;
      {
        const t = others / (own + others);
        const sign = center.g - center.r > (mixed.g - mixed.r) / others ? 1 : -1;
        const share = t * (1 + sign * 1.5 * fringe * (1 - t)) * Math.min(1, 24 / texel);
        center.lerp(mixed.multiplyScalar(1 / others), share);
      }
      center.multiplyScalar(
        1 + (broad + 0.036 * fringe) * Math.min(1, (4 * others) / (own + others)),
      );
      pixels[at] = srgb(center.r);
      pixels[at + 1] = srgb(center.g);
      pixels[at + 2] = srgb(center.b);
    }
  if (!opaque) bleed(pixels, size);
  return { pixels, opaque };
}

/**
 * Give each uncovered texel beside a covered one its neighbor's color (alpha stays 0): bilinear
 * filtering reads across the edge, and black there drew a dark fringe round every gap.
 */
function bleed(pixels: Uint8Array, size: number): void {
  const source = pixels.slice();
  for (let row = 0; row < size; row++)
    for (let col = 0; col < size; col++) {
      const at = (row * size + col) * 4;
      if (source[at + 3] !== 0) continue;
      for (const [dc, dr] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const) {
        const c = col + dc,
          r = row + dr;
        if (c < 0 || r < 0 || c >= size || r >= size) continue;
        const from = (r * size + c) * 4;
        if (source[from + 3] === 0) continue;
        pixels[at] = source[from] as number;
        pixels[at + 1] = source[from + 1] as number;
        pixels[at + 2] = source[from + 2] as number;
        break;
      }
    }
}

/** Blend `color` over the covered texels by `cover` (0..255 a texel) times `share`. */
function composite(pixels: Uint8Array, cover: Uint8Array, color: THREE.Color, share: number): void {
  const r = srgb(color.r),
    g = srgb(color.g),
    b = srgb(color.b);
  for (let i = 0; i < cover.length; i++) {
    const amount = ((cover[i] as number) / 255) * share;
    if (amount <= 0 || pixels[i * 4 + 3] === 0) continue;
    const at = i * 4;
    pixels[at] = Math.round((pixels[at] as number) * (1 - amount) + r * amount);
    pixels[at + 1] = Math.round((pixels[at + 1] as number) * (1 - amount) + g * amount);
    pixels[at + 2] = Math.round((pixels[at + 2] as number) * (1 - amount) + b * amount);
  }
}

/**
 * Roads as lines of their mapped width, each texel taking the share of it the road covers: a
 * street narrower than a texel tints it rather than filling it, so a street grid reads as a
 * texture and not as a net of thick lines. Paths, railways and tunnels are left out.
 */
function roadCover(
  roads: readonly TerrainTransportationFeature[],
  size: number,
  tileSize: number,
): Uint8Array | undefined {
  const cover = new Uint8Array(size * size);
  const texel = tileSize / size;
  let any = false;
  for (const road of roads) {
    if (road.tunnel === true || (road.layer ?? 0) < 0) continue;
    const kind = transportKind(road);
    if (kind === 'path' || kind === 'rail') continue;
    const width = transportWidth(road, kind) / texel;
    const half = width / 2;
    const most = Math.min(1, width);
    for (const line of road.lines)
      for (let i = 0; i + 1 < line.length; i++) {
        const a = line[i] as readonly [number, number],
          b = line[i + 1] as readonly [number, number];
        const ax = a[0] * size - 0.5,
          ay = a[1] * size - 0.5,
          bx = b[0] * size - 0.5,
          by = b[1] * size - 0.5;
        const reach = half + 1;
        const col0 = Math.max(0, Math.floor(Math.min(ax, bx) - reach)),
          col1 = Math.min(size - 1, Math.ceil(Math.max(ax, bx) + reach)),
          row0 = Math.max(0, Math.floor(Math.min(ay, by) - reach)),
          row1 = Math.min(size - 1, Math.ceil(Math.max(ay, by) + reach));
        const dx = bx - ax,
          dy = by - ay,
          length = dx * dx + dy * dy;
        for (let row = row0; row <= row1; row++)
          for (let col = col0; col <= col1; col++) {
            const t =
              length > 0
                ? Math.max(0, Math.min(1, ((col - ax) * dx + (row - ay) * dy) / length))
                : 0;
            const distance = hypot2(col - ax - t * dx, row - ay - t * dy);
            const amount = Math.min(most, Math.max(0, half + 0.5 - distance));
            if (amount <= 0) continue;
            const index = row * size + col;
            const value = Math.round(amount * 255);
            if (value > (cover[index] as number)) {
              cover[index] = value;
              any = true;
            }
          }
      }
  }
  return any ? cover : undefined;
}

/** Which of `count` roof colors a footprint takes: by its id, else by where it stands. */
export function landcoverRoofPick(building: TerrainBuildingFeature, count: number): number {
  let key: string;
  if (building.id !== undefined) key = String(building.id);
  else {
    const ring = building.polygons[0]?.outer ?? [];
    let x = 0,
      z = 0;
    for (const point of ring) {
      x += point[0];
      z += point[1];
    }
    // Normalized tile coordinates, rounded: neighbors in one tile differ, and no id is needed.
    key = `${Math.round((x / Math.max(1, ring.length)) * 4096)},${Math.round((z / Math.max(1, ring.length)) * 4096)}`;
  }
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  return ((h >>> 0) % Math.max(1, count)) as number;
}

/**
 * Footprints sampled twice a texel each way, so a house smaller than a texel still tints it,
 * each in its own roof color: a texel takes the mean of the roofs over it, by the share they
 * cover (see `ROOF_SHARE`).
 */
function paintRoofs(
  pixels: Uint8Array,
  buildings: readonly TerrainBuildingFeature[],
  size: number,
  colors: readonly string[],
): void {
  const groups: { polygons: TerrainSemanticPolygon[] }[] = colors.map(() => ({ polygons: [] }));
  let any = false;
  for (const building of buildings) {
    if ((building.layer ?? 0) < 0) continue;
    (
      groups[landcoverRoofPick(building, colors.length)] as { polygons: TerrainSemanticPolygon[] }
    ).polygons.push(...building.polygons);
    any = true;
  }
  if (!any) return;
  const palette = colors.map((color) => {
    const c = new THREE.Color(color);
    return [srgb(c.r), srgb(c.g), srgb(c.b)] as const;
  });
  const fine = size * 2;
  const cells = rasterizeLandcoverFeatures(groups, fine, 0);
  for (let row = 0; row < size; row++)
    for (let col = 0; col < size; col++) {
      const at = (row * size + col) * 4;
      if (pixels[at + 3] === 0) continue;
      const base = row * 2 * fine + col * 2;
      let hits = 0,
        r = 0,
        g = 0,
        b = 0;
      // Four subtexels per roof pixel, without a temporary array at every texel.
      for (let sample = 0; sample < 4; sample++) {
        const pick = cells[base + (sample & 1) + (sample >> 1) * fine] as number;
        if (pick < 0) continue;
        const roof = palette[pick] as readonly [number, number, number];
        r += roof[0];
        g += roof[1];
        b += roof[2];
        hits++;
      }
      if (hits === 0) continue;
      const amount = (hits / 4) * ROOF_SHARE;
      pixels[at] = Math.round((pixels[at] as number) * (1 - amount) + (r / hits) * amount);
      pixels[at + 1] = Math.round((pixels[at + 1] as number) * (1 - amount) + (g / hits) * amount);
      pixels[at + 2] = Math.round((pixels[at + 2] as number) * (1 - amount) + (b / hits) * amount);
    }
}

/** Paint a tile's roads, then its roofs, over `pixels` (see `TerrainLandcoverRasterOptions`). */
export function paintLandcoverFeatures(
  pixels: Uint8Array,
  size: number,
  tileSize: number,
  roads: readonly TerrainTransportationFeature[],
  buildings: readonly TerrainBuildingFeature[],
  options: Pick<TerrainLandcoverRasterOptions, 'roadColor' | 'roofColor' | 'roofColors'> = {},
): void {
  const road = roadCover(roads, size, tileSize);
  if (road !== undefined)
    composite(pixels, road, new THREE.Color(options.roadColor ?? DEFAULT_ROAD), ROAD_SHARE);
  const roofs =
    options.roofColors !== undefined && options.roofColors.length > 0
      ? options.roofColors
      : options.roofColor !== undefined
        ? [options.roofColor]
        : TERRAIN_FAR_ROOF_COLORS;
  paintRoofs(pixels, buildings, size, roofs);
}

/**
 * The terrain grid a raster tile is drawn on: the vertices of the tile's rendered surface, lifted
 * by `offset` like draped land cover, with texture coordinates across the tile.
 */
export function landcoverRasterGrid(
  heightfield: Heightfield,
  origin: readonly [number, number],
  tileSize: number,
  verts: number,
  offset: number,
): Pick<TerrainLandcoverRasterData, 'verts' | 'positions' | 'normals' | 'uvs' | 'height'> {
  const positions = new Float32Array(verts * verts * 3);
  const normals = new Int8Array(verts * verts * 4);
  const uvs = new Uint16Array(verts * verts * 2);
  const cell = tileSize / (verts - 1);
  let min = Number.POSITIVE_INFINITY,
    max = Number.NEGATIVE_INFINITY;
  for (let row = 0; row < verts; row++)
    for (let col = 0; col < verts; col++) {
      const index = row * verts + col;
      const x = col * cell,
        z = row * cell;
      const y = heightfield.sampleHeight(origin[0] + x, origin[1] + z) + offset;
      positions[index * 3] = x;
      positions[index * 3 + 1] = y;
      positions[index * 3 + 2] = z;
      const n = chunkNormalAt(heightfield, origin[0] + x, origin[1] + z);
      normals[index * 4] = Math.round(127 * n[0]);
      normals[index * 4 + 1] = Math.round(127 * n[1]);
      normals[index * 4 + 2] = Math.round(127 * n[2]);
      uvs[index * 2] = Math.round((65535 * col) / (verts - 1));
      uvs[index * 2 + 1] = Math.round((65535 * row) / (verts - 1));
      if (y < min) min = y;
      if (y > max) max = y;
    }
  return { verts, positions, normals, uvs, height: [min, max] };
}

/**
 * The mesh for one raster tile. `material` is the host's shared ground texture material
 * (`createTerrainGroundTextureMaterial`); the tile draws with a copy carrying its own texture,
 * which the mesh owns together with its geometry.
 */
export function createLandcoverRasterMesh(
  data: TerrainLandcoverRasterData,
  tileSize: number,
  material: THREE.Material,
): THREE.Mesh {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(data.positions, 3));
  geometry.setAttribute('normal', compactAttribute(data.normals));
  geometry.setAttribute('uv', new THREE.BufferAttribute(data.uvs, 2, true));
  // Split cell by cell as the ground beneath is (its heights less one offset choose alike).
  geometry.setIndex(
    new THREE.BufferAttribute(terrainSurfaceTopology(data.verts, false, data.positions), 1),
  );
  geometry.boundingBox = new THREE.Box3(
    new THREE.Vector3(0, data.height[0], 0),
    new THREE.Vector3(tileSize, data.height[1], tileSize),
  );
  geometry.boundingSphere = geometry.boundingBox.getBoundingSphere(new THREE.Sphere());
  const texture = new THREE.DataTexture(data.pixels, data.size, data.size, THREE.RGBAFormat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  const own = cloneTerrainGroundMaterial(material) as THREE.MeshStandardMaterial;
  own.map = texture;
  own.alphaTest = data.opaque ? 0 : 0.5;
  const mesh = new THREE.Mesh(geometry, own);
  mesh.name = 'semantic:landcover';
  mesh.receiveShadow = true;
  mesh.userData.shadowCaster = false;
  mesh.renderOrder = 1;
  mesh.userData.terrainOwnedGeometry = true;
  mesh.userData.terrainOwnedMaterial = true;
  mesh.userData.terrainOwnedTexture = true;
  mesh.userData.terrainLandcoverRaster = true;
  return mesh;
}
