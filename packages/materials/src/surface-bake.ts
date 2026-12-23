// A material graph baked for a layer of a shared texture array (the client's `TextureLayers`):
// block-compressed with every mip level, so uploading it costs the page no decoding, no mipmap
// pass and no copy of the pixels. At 512 pixels a layer takes 350 KB, what the RGBA texture of the
// same surface takes at 256.

import { blockLevelBytes, encodeBc5, encodeBc7 } from './block-compression';
import { bakeMatGraph } from './matgraph';
import type { MatGraphDoc } from './matgraph-types';
import type { RGBAImage } from './types';

export interface SurfaceBake {
  /** Pixels along each side of the largest level, a power of two. */
  size: number;
  /** sRGB color with roughness in alpha, as BC7 blocks: every level, the largest first. */
  color: Uint8Array;
  /** Tangent-space normal x and y (BC5), likewise; none for a surface without relief. */
  normal?: Uint8Array;
  /** Multiplies the roughness in `color`'s alpha. */
  roughness: number;
  /** One value for the whole surface. */
  metalness: number;
  /** Mean linear color: what the surface shows from too far to tell its texture. */
  mean: [number, number, number];
}

/** Bytes of a full chain of 16-byte blocks: one layer of either texture. */
export function surfaceLayerBytes(size: number): number {
  let bytes = 0;
  for (let level = size; level >= 1; level >>= 1) bytes += blockLevelBytes(level, level);
  return bytes;
}

/**
 * Whether a validated graph bakes to a surface: opaque, with a color, square, and nothing a
 * surface has no place for (light of its own, occlusion). Anything else needs its own material.
 */
export function isSurfaceGraph(doc: MatGraphDoc): boolean {
  const { baseColor, emissive, ao } = doc.outputs;
  return (
    baseColor !== undefined &&
    emissive === undefined &&
    ao === undefined &&
    doc.alphaTest === undefined &&
    doc.alphaCoverage !== true &&
    doc.size[0] === doc.size[1]
  );
}

const SRGB_TO_LINEAR = Float32Array.from({ length: 256 }, (_, i) => {
  const v = i / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
});

/** Linear light in 4096ths to an sRGB byte: finer than the byte's own steps but in deep shade. */
const LINEAR_TO_SRGB = Uint8Array.from({ length: 4097 }, (_, i) => {
  const v = i / 4096;
  return Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055));
});

/** Halve a repeating four-channel level. */
function halve(level: Float32Array, size: number): Float32Array {
  const half = size >> 1;
  const out = new Float32Array(half * half * 4);
  for (let y = 0, to = 0; y < half; y++)
    for (let x = 0; x < half; x++)
      for (let c = 0; c < 4; c++, to++) {
        const a = (y * 2 * size + x * 2) * 4 + c;
        const b = a + size * 4;
        out[to] =
          ((level[a] as number) +
            (level[a + 4] as number) +
            (level[b] as number) +
            (level[b + 4] as number)) /
          4;
      }
  return out;
}

/** Encode a surface's level and every smaller one; `toBytes` writes a linear level as pixels. */
function encodeLevels(
  base: Uint8ClampedArray,
  size: number,
  toLinear: (rgba: Uint8ClampedArray) => Float32Array,
  toBytes: (level: Float32Array, out: Uint8ClampedArray) => void,
  encode: typeof encodeBc7,
): { blocks: Uint8Array; mean: Float32Array } {
  const out = new Uint8Array(surfaceLayerBytes(size));
  encode(base, size, size, out, 0);
  let offset = blockLevelBytes(size, size);
  let level = toLinear(base);
  for (let from = size; from > 1; from >>= 1) {
    const to = from >> 1;
    level = halve(level, from);
    const bytes = new Uint8ClampedArray(to * to * 4);
    toBytes(level, bytes);
    encode(bytes, to, to, out, offset);
    offset += blockLevelBytes(to, to);
  }
  return { blocks: out, mean: level };
}

/** One value for a channel, or undefined when it varies. */
function uniform(
  image: RGBAImage | undefined,
  channel: number,
  missing: number,
): number | undefined {
  if (image === undefined) return missing;
  const value = image.data[channel] as number;
  for (let i = channel; i < image.data.length; i += 4)
    if (image.data[i] !== value) return undefined;
  return value;
}

function mean(image: RGBAImage, channel: number): number {
  let sum = 0;
  for (let i = channel; i < image.data.length; i += 4) sum += image.data[i] as number;
  return sum / (image.data.length / 4);
}

/** Color with roughness in alpha: colors shrink in linear light, roughness as it is. */
function encodeColor(
  color: RGBAImage,
  roughness: RGBAImage | undefined,
): { blocks: Uint8Array; mean: Float32Array } {
  const pixels = new Uint8ClampedArray(color.data);
  // StandardMaterial reads roughness from green.
  for (let i = 0; i < pixels.length; i += 4)
    pixels[i + 3] = roughness === undefined ? 255 : (roughness.data[i + 1] as number);
  return encodeLevels(
    pixels,
    color.width,
    (rgba) => {
      const level = new Float32Array(rgba.length);
      for (let i = 0; i < rgba.length; i += 4) {
        for (let c = 0; c < 3; c++) level[i + c] = SRGB_TO_LINEAR[rgba[i + c] as number] as number;
        level[i + 3] = rgba[i + 3] as number;
      }
      return level;
    },
    (level, out) => {
      for (let i = 0; i < level.length; i += 4) {
        for (let c = 0; c < 3; c++)
          out[i + c] = LINEAR_TO_SRGB[Math.round((level[i + c] as number) * 4096)] as number;
        out[i + 3] = level[i + 3] as number;
      }
    },
    encodeBc7,
  );
}

function encodeNormal(normal: RGBAImage): Uint8Array {
  // Plain averages: opposing slopes cancel, which flattens the surface as it recedes.
  return encodeLevels(
    normal.data,
    normal.width,
    (rgba) => Float32Array.from(rgba),
    (level, out) => out.set(level),
    encodeBc5,
  ).blocks;
}

/** Bake a validated graph (see {@link isSurfaceGraph}) at `size` pixels, whatever its own size. */
export function bakeSurface(doc: MatGraphDoc, size: number): SurfaceBake {
  if (!Number.isInteger(Math.log2(size)) || size < 4 || size > 2048)
    throw new Error(`surface size must be a power of two from 4 to 2048, got ${size}`);
  if (!isSurfaceGraph(doc))
    throw new Error(
      'material graph does not bake to a surface: it is not opaque, square and unlit',
    );
  const { slots } = bakeMatGraph(doc, { size: [size, size] });
  const color = slots.baseColor as RGBAImage;
  const rough = uniform(slots.roughness, 1, 255);
  const relief = slots.normal;
  const flat =
    relief === undefined ||
    (uniform(relief, 0, 128) !== undefined && uniform(relief, 1, 128) !== undefined);
  const encoded = encodeColor(color, rough === undefined ? slots.roughness : undefined);
  return {
    size,
    color: encoded.blocks,
    ...(flat ? {} : { normal: encodeNormal(relief) }),
    roughness: rough === undefined ? 1 : rough / 255,
    metalness: slots.metalness === undefined ? 0 : mean(slots.metalness, 2) / 255,
    mean: [...encoded.mean.subarray(0, 3)] as [number, number, number],
  };
}
