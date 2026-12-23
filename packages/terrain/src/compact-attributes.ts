/**
 * Compact vertex attributes for the meshes terrain workers build.
 *
 * A draped road band or land cover patch stored every attribute as 32-bit floats: position,
 * normal and color alone took 36 bytes a vertex, land cover 88 with its blend and soil colors. A
 * unit normal and a [0, 1] color need no such range, so workers pack them into normalized bytes
 * before transferring (`packSnorm8x4`, `packUnorm8x4`) and the rendering thread wraps them as
 * normalized attributes (`compactAttribute`); the GPU expands them back to floats as it reads
 * them, so shaders are unchanged: a land cover vertex drops from 88 bytes to 36 where no field is
 * (`packUnit8x4`: a field's crop rows are measured in meters and stay floats). Positions stay
 * floats too.
 *
 * A band's coordinates (`surfaceDetail`: meters along it and across it, its kind and width, its
 * lane or fray) become four 16-bit numbers, which the pavement material's vertex shader reads
 * back (`SURFACE_DETAIL_GLSL`): a road vertex drops from 52 bytes to 28.
 *
 * Four components per vertex, always: WebGPU has no three-component 8-bit vertex format (three.js
 * pads the format but not the stride, which WebGPU rejects). A packed normal's fourth component
 * is 0 and a packed color's is 255 (opaque), so `vertexColors` materials see alpha 1. WebGL
 * shaders that declare a vec3 ignore the extra component.
 *
 * Related: surface-worker.ts and landcover-worker.ts (the producers), ground-cutout.ts (keeps the
 * packed types when it cuts openings).
 */

import * as THREE from 'three';

/** Values in [-1, 1] (unit normals) as signed normalized bytes, four to a vertex (w = 0). */
export function packSnorm8x4(values: ArrayLike<number>, itemSize: number): Int8Array {
  const count = Math.floor(values.length / itemSize);
  const out = new Int8Array(count * 4);
  const used = Math.min(itemSize, 4);
  for (let v = 0; v < count; v++)
    for (let c = 0; c < used; c++) {
      const value = values[v * itemSize + c] as number;
      out[v * 4 + c] = Math.round(Math.max(-1, Math.min(1, value)) * 127);
    }
  return out;
}

/**
 * Values in [0, 1] (linear colors, blend weights) as unsigned normalized bytes, four to a vertex.
 * A missing fourth component is 1 (255).
 */
export function packUnorm8x4(values: ArrayLike<number>, itemSize: number): Uint8Array {
  const count = Math.floor(values.length / itemSize);
  const out = new Uint8Array(count * 4);
  const used = Math.min(itemSize, 4);
  for (let v = 0; v < count; v++) {
    for (let c = 0; c < used; c++) {
      const value = values[v * itemSize + c] as number;
      out[v * 4 + c] = Math.round(Math.max(0, Math.min(1, value)) * 255);
    }
    if (used < 4) out[v * 4 + 3] = 255;
  }
  return out;
}

/** `packUnorm8x4`, for values that may not all be in [0, 1]: undefined when some are not. */
export function packUnit8x4(values: ArrayLike<number>, itemSize: number): Uint8Array | undefined {
  for (let i = 0; i < values.length; i++) {
    const value = values[i] as number;
    if (!(value >= 0 && value <= 1)) return undefined;
  }
  return packUnorm8x4(values, itemSize);
}

/** Units to the meter of a packed band's distances: 3 cm along it, 2 mm across it. */
const ALONG = 32;
const ACROSS = 512;
/** Steps to a unit of a band's `w` (a lane width, a fray mask). */
const OTHER = 128;
/** The widest band the code beside a kind holds, meters, and the steps that takes. */
const WIDEST = 127;
const WIDTH_STEPS = 2047;
const HALF = 32767;

/**
 * `surfaceDetail` (see `TERRAIN_SURFACE_KIND`) as normalized 16-bit numbers. A float's third
 * component is never negative and a packed one always is, so one material reads both. Undefined
 * when some value has no room: a path over two kilometers, or paint, whose `w` is a color.
 */
export function packSurfaceDetail(values: ArrayLike<number>): Int16Array | undefined {
  const out = new Int16Array(values.length);
  for (let i = 0; i + 3 < values.length; i += 4) {
    const along = Math.round((values[i] as number) * ALONG),
      across = Math.round((values[i + 1] as number) * ACROSS),
      code = values[i + 2] as number,
      other = Math.round((values[i + 3] as number) * OTHER);
    const kind = Math.floor(code / 128);
    const inRange =
      along >= 0 &&
      along <= HALF * 2 &&
      across >= 0 &&
      across <= HALF * 2 &&
      other >= 0 &&
      other <= HALF * 2 &&
      kind >= 0 &&
      kind < 15;
    if (!inRange) return undefined;
    out[i] = along - HALF;
    out[i + 1] = across - HALF;
    // Widths by their square root: a curb's to half a centimeter, a runway's to a few.
    const width = Math.round(Math.sqrt(Math.min(1, (code - kind * 128) / WIDEST)) * WIDTH_STEPS);
    out[i + 2] = -(kind * (WIDTH_STEPS + 1) + width) - 1;
    out[i + 3] = other - HALF;
  }
  return out;
}

/** What the shader makes of a vertex's `surfaceDetail`, packed (as it reads it) or not. */
export function readSurfaceDetail(
  x: number,
  y: number,
  z: number,
  w: number,
): [along: number, across: number, code: number, other: number] {
  if (z >= 0) return [x, y, z, w];
  const code = -Math.round(z * HALF) - 1;
  const kind = Math.floor(code / (WIDTH_STEPS + 1));
  const share = (code - kind * (WIDTH_STEPS + 1)) / WIDTH_STEPS;
  return [
    (Math.round(x * HALF) + HALF) / ALONG,
    (Math.round(y * HALF) + HALF) / ACROSS,
    kind * 128 + share * share * WIDEST,
    (Math.round(w * HALF) + HALF) / OTHER,
  ];
}

/** `readSurfaceDetail` for a vertex shader (its TSL twin is in ground-material.ts). */
export const SURFACE_DETAIL_GLSL: string = /* glsl */ `
  vec4 terrainReadSurfaceDetail(vec4 band) {
    if (band.z >= 0.0) return band;
    vec4 whole = floor(band * ${HALF}.0 + 0.5);
    float code = -whole.z - 1.0;
    float kind = floor(code / ${WIDTH_STEPS + 1}.0);
    float share = (code - kind * ${WIDTH_STEPS + 1}.0) / ${WIDTH_STEPS}.0;
    return vec4((whole.x + ${HALF}.0) / ${ALONG}.0, (whole.y + ${HALF}.0) / ${ACROSS}.0,
      kind * 128.0 + share * share * ${WIDEST}.0, (whole.w + ${HALF}.0) / ${OTHER}.0);
  }
`;

/** The numbers `SURFACE_DETAIL_GLSL` is made of, for its TSL twin. */
export const SURFACE_DETAIL_PACKING: {
  readonly half: number;
  readonly along: number;
  readonly across: number;
  readonly other: number;
  readonly widest: number;
  readonly widthSteps: number;
} = {
  half: HALF,
  along: ALONG,
  across: ACROSS,
  other: OTHER,
  widest: WIDEST,
  widthSteps: WIDTH_STEPS,
};

/** A packed attribute (from one of the functions here) as a normalized vec4 attribute. */
export function compactAttribute(
  packed: Int8Array | Uint8Array | Int16Array,
): THREE.BufferAttribute {
  return new THREE.BufferAttribute(packed, 4, true);
}

/** What a whole number of a packed array stands for 1 as. */
export function compactScale(array: ArrayLike<number>): number {
  return array instanceof Int16Array ? HALF : array instanceof Int8Array ? 127 : 255;
}

/** Whether an attribute holds packed normalized numbers (see this module). */
export function isCompactAttribute(
  attribute: THREE.BufferAttribute | THREE.InterleavedBufferAttribute,
): boolean {
  return (
    attribute.normalized &&
    (attribute.array instanceof Int8Array ||
      attribute.array instanceof Uint8Array ||
      attribute.array instanceof Int16Array)
  );
}
