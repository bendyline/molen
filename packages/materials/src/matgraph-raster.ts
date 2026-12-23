// Evaluates a material graph one node at a time over a band of rows, rather than one pixel at a
// time over the whole graph: each step is then a plain loop over typed arrays, which bakes a
// texture roughly ten times as fast and without garbage.

import type { MatNode } from './matgraph-types';
import { type FieldCoordinates, fillFbm, fillWorley } from './noise-field';
import { createImage, type MaterialSlot, type RGBAImage } from './types';

type Color = readonly [number, number, number, number];

/** Pixels per band: small enough that a graph's fields stay in the processor's cache. */
const BAND_PIXELS = 16_384;

/**
 * One node's values over a band. A scalar has one plane, a coordinate two and a color four. Step
 * 0 marks a value that is the same everywhere; its planes then hold one entry.
 */
interface Field {
  kind: 'scalar' | 'uv' | 'color';
  step: 0 | 1;
  planes: Float64Array[];
}

interface Operation {
  node: MatNode;
  seed: number;
  field: Field;
  input: Field | undefined;
  b: Field | undefined;
  /** See `FieldCoordinates.repeat`. */
  repeat: number | undefined;
  inputRepeat: number | undefined;
  /** A constant is worked out once. */
  done: boolean;
}

/** The part of the raster being worked on, with the margin that normal maps sample. */
interface Band {
  /** Pixels per row and rows, margins included. */
  width: number;
  height: number;
  length: number;
  /** Texture coordinates of each pixel. */
  u: Float64Array;
  v: Float64Array;
  /** Pixels between a normal and each height it is taken from. */
  reachX: number;
  reachY: number;
  /** That distance in texture coordinates. */
  du: number;
  dv: number;
}

const ZERO: Field = { kind: 'scalar', step: 0, planes: [new Float64Array(1)] };
const BLACK: Field = {
  kind: 'color',
  step: 0,
  planes: [new Float64Array(1), new Float64Array(1), new Float64Array(1), new Float64Array([1])],
};

function parseColor(hex: string): Color {
  const h = hex.slice(1);
  const r = Number.parseInt(h.slice(0, 2), 16) / 255;
  const g = Number.parseInt(h.slice(2, 4), 16) / 255;
  const b = Number.parseInt(h.slice(4, 6), 16) / 255;
  const a = h.length >= 8 ? Number.parseInt(h.slice(6, 8), 16) / 255 : 1;
  return [r, g, b, a];
}

function clamp01(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

// splitmix32 to derive a per-node sub-seed from the graph seed + node id.
function subSeed(graphSeed: number, id: string): number {
  let a = graphSeed >>> 0;
  for (let i = 0; i < id.length; i++) a = (Math.imul(a ^ id.charCodeAt(i), 0x9e3779b1) + 1) >>> 0;
  return a >>> 0;
}

/** Entries a field holds: one per pixel, or a single one. */
function entries(field: Field, band: Band): number {
  return field.step === 0 ? 1 : band.length;
}

function plane(field: Field, index: number): Float64Array {
  return field.planes[index] as Float64Array;
}

/** A field as one number per entry: a color as its mean, a coordinate as its u. */
function toScalar(field: Field, band: Band, scratch: Float64Array): Float64Array {
  if (field.kind !== 'color') return plane(field, 0);
  const [r, g, b] = field.planes as [Float64Array, Float64Array, Float64Array];
  const count = entries(field, band);
  for (let i = 0; i < count; i++)
    scratch[i] = ((r[i] as number) + (g[i] as number) + (b[i] as number)) / 3;
  return scratch;
}

/** The plane that gives a color channel of a field, and how to step through it. */
function channel(field: Field, index: number): { values: Float64Array; step: 0 | 1 } {
  if (field.kind === 'color') return { values: plane(field, index), step: field.step };
  if (index === 3) return { values: plane(BLACK, 3), step: 0 };
  if (field.kind === 'scalar') return { values: plane(field, 0), step: field.step };
  return index < 2
    ? { values: plane(field, index), step: field.step }
    : { values: plane(BLACK, 2), step: 0 };
}

const PLANES: Readonly<Record<Field['kind'], number>> = { scalar: 1, uv: 2, color: 4 };

function outputKind(node: MatNode, input: Field | undefined): Field['kind'] {
  switch (node.type) {
    case 'const':
      return typeof node.params.value === 'number' ? 'scalar' : 'color';
    case 'uv':
    case 'uv-transform':
      return 'uv';
    case 'ramp':
    case 'blend':
    case 'height-to-normal':
      return 'color';
    case 'invert':
      return input?.kind === 'color' ? 'color' : 'scalar';
    default:
      return 'scalar';
  }
}

/** Whether a node's value is the same at every pixel, given what it reads. */
function isUniform(node: MatNode, input: Field | undefined, b: Field | undefined): boolean {
  switch (node.type) {
    case 'const':
      return true;
    case 'ramp':
    case 'threshold':
    case 'invert':
    case 'levels':
      return (input ?? ZERO).step === 0;
    case 'blend':
      return (input ?? ZERO).step === 0 && (b ?? BLACK).step === 0;
    default:
      return false;
  }
}

function coordinates(operation: Operation, band: Band): FieldCoordinates {
  const { input, inputRepeat: repeat } = operation;
  if (input === undefined) return { x: band.u, y: band.v, step: 1, length: band.length, repeat: 1 };
  return {
    x: plane(input, 0),
    y: plane(input, input.kind === 'scalar' ? 0 : 1),
    step: input.step,
    length: band.length,
    repeat,
  };
}

function fillRamp(
  out: Field,
  t: Float64Array,
  stops: readonly { t: number; color: Color }[],
  count: number,
): void {
  const [r, g, b, a] = out.planes as [Float64Array, Float64Array, Float64Array, Float64Array];
  const first = stops[0] as { t: number; color: Color };
  const last = stops[stops.length - 1] as { t: number; color: Color };
  for (let i = 0; i < count; i++) {
    const at = clamp01(t[i] as number);
    let from = last;
    let to = last;
    let f = 0;
    if (at <= first.t) {
      from = first;
      to = first;
    } else if (at < last.t) {
      let s = 0;
      while (at > (stops[s + 1] as { t: number }).t) s++;
      from = stops[s] as { t: number; color: Color };
      to = stops[s + 1] as { t: number; color: Color };
      f = to.t > from.t ? (at - from.t) / (to.t - from.t) : 0;
    }
    const ca = from.color;
    const cb = to.color;
    r[i] = ca[0] + (cb[0] - ca[0]) * f;
    g[i] = ca[1] + (cb[1] - ca[1]) * f;
    b[i] = ca[2] + (cb[2] - ca[2]) * f;
    a[i] = ca[3] + (cb[3] - ca[3]) * f;
  }
}

function fillBlend(
  out: Field,
  a: Field,
  b: Field,
  mode: string,
  factor: number,
  count: number,
): void {
  for (let c = 0; c < 3; c++) {
    const target = plane(out, c);
    const { values: xs, step: xStep } = channel(a, c);
    const { values: ys, step: yStep } = channel(b, c);
    for (let i = 0; i < count; i++) {
      const x = xs[i * xStep] as number;
      const y = ys[i * yStep] as number;
      let m: number;
      switch (mode) {
        case 'multiply':
          m = x * y;
          break;
        case 'add':
          m = x + y;
          break;
        case 'screen':
          m = 1 - (1 - x) * (1 - y);
          break;
        case 'overlay':
          m = x < 0.5 ? 2 * x * y : 1 - 2 * (1 - x) * (1 - y);
          break;
        default:
          m = y; // 'mix'
          break;
      }
      target[i] = x + (m - x) * factor;
    }
  }
  const { values: alpha, step } = channel(a, 3);
  const target = plane(out, 3);
  for (let i = 0; i < count; i++) target[i] = alpha[i * step] as number;
}

function fillBricks(
  out: Float64Array,
  band: Band,
  params: {
    rows: number;
    cols: number;
    mortarWidth: number;
    offset: number;
    output: 'mask' | 'random' | 'row';
  },
  seed: number,
): void {
  const { rows, cols, mortarWidth, offset, output } = params;
  for (let i = 0; i < band.length; i++) {
    const u = band.u[i] as number;
    const ry = (band.v[i] as number) * rows;
    const row = Math.floor(ry);
    const shift = row % 2 === 0 ? 0 : offset;
    const rx = (u * cols + shift) % 1;
    const fy = ry - row;
    if (output === 'row') {
      out[i] = fy;
      continue;
    }
    const inMortar =
      rx < mortarWidth || rx > 1 - mortarWidth || fy < mortarWidth || fy > 1 - mortarWidth;
    if (output !== 'random' || inMortar) {
      out[i] = inMortar ? 0 : 1;
      continue;
    }
    // Wrap both indices so the texture stays seamless; the hash is integer-only, so the bytes
    // match in every environment.
    const col = (((Math.floor(u * cols + shift) % cols) + cols) % cols) >>> 0;
    const wrappedRow = (((row % rows) + rows) % rows) >>> 0;
    let h = (seed ^ Math.imul(wrappedRow + 1, 0x9e3779b1) ^ Math.imul(col + 1, 0x85ebca6b)) >>> 0;
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d) >>> 0;
    h = Math.imul(h ^ (h >>> 15), 0x846ca68b) >>> 0;
    out[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
}

function fillNormal(
  out: Field,
  height: Field,
  strength: number,
  band: Band,
  scratch: Float64Array,
) {
  const [nx, ny, nz, alpha] = out.planes as [
    Float64Array,
    Float64Array,
    Float64Array,
    Float64Array,
  ];
  alpha.fill(1, 0, band.length);
  const h = toScalar(height, band, scratch);
  const across = height.step * band.reachX;
  const down = height.step * band.reachY * band.width;
  // Pixels nearer the edge have no neighbors to read; the margin holds as many for each normal map
  // that reads another.
  for (let y = band.reachY; y < band.height - band.reachY; y++) {
    for (let x = band.reachX; x < band.width - band.reachX; x++) {
      const i = y * band.width + x;
      const at = i * height.step;
      const hx =
        (((h[at + across] as number) - (h[at - across] as number)) / (2 * band.du)) * strength;
      const hy = (((h[at + down] as number) - (h[at - down] as number)) / (2 * band.dv)) * strength;
      const len = Math.sqrt(hx * hx + hy * hy + 1) || 1;
      nx[i] = (-hx / len) * 0.5 + 0.5;
      ny[i] = (-hy / len) * 0.5 + 0.5;
      nz[i] = (1 / len) * 0.5 + 0.5;
    }
  }
}

function fill(operation: Operation, band: Band, scratch: Float64Array): void {
  const { node, seed, field } = operation;
  const input = operation.input ?? ZERO;
  const out = plane(field, 0);
  const count = entries(field, band);
  switch (node.type) {
    case 'const': {
      const { value } = node.params;
      if (typeof value === 'number') out[0] = value;
      else for (let c = 0; c < 4; c++) plane(field, c)[0] = value[c] as number;
      return;
    }
    case 'uv':
      out.set(band.u);
      plane(field, 1).set(band.v);
      return;
    case 'uv-transform': {
      const { x, y, step } = coordinates(operation, band);
      const { scale, offset, rotateDeg } = node.params;
      const rad = (rotateDeg * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const outV = plane(field, 1);
      for (let i = 0; i < count; i++) {
        const cx = (x[i * step] as number) - 0.5;
        const cy = (y[i * step] as number) - 0.5;
        out[i] = (cx * cos - cy * sin + 0.5) * scale + offset[0];
        outV[i] = (cx * sin + cy * cos + 0.5) * scale + offset[1];
      }
      return;
    }
    case 'noise':
      fillFbm(out, coordinates(operation, band), node.params, seed + node.params.seedOffset);
      return;
    case 'worley':
      fillWorley(out, coordinates(operation, band), node.params, seed);
      return;
    case 'gradient': {
      const rad = (node.params.angleDeg * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const radial = node.params.kind === 'radial';
      for (let i = 0; i < count; i++) {
        const u = band.u[i] as number;
        const v = band.v[i] as number;
        out[i] = clamp01(
          radial ? Math.sqrt((u - 0.5) * (u - 0.5) + (v - 0.5) * (v - 0.5)) * 2 : u * cos + v * sin,
        );
      }
      return;
    }
    case 'checker': {
      const { scale } = node.params;
      for (let i = 0; i < count; i++) {
        const cx = Math.floor((band.u[i] as number) * scale);
        const cy = Math.floor((band.v[i] as number) * scale);
        out[i] = (cx + cy) % 2 === 0 ? 0 : 1;
      }
      return;
    }
    case 'bricks':
      fillBricks(out, band, node.params, seed);
      return;
    case 'ramp': {
      const stops = node.params.stops
        .map(({ t, color }) => ({ t, color: parseColor(color) }))
        .sort((a, b) => a.t - b.t);
      fillRamp(field, toScalar(input, band, scratch), stops, count);
      return;
    }
    case 'blend':
      fillBlend(field, input, operation.b ?? BLACK, node.params.mode, node.params.factor, count);
      return;
    case 'threshold': {
      const x = toScalar(input, band, scratch);
      const { edge, smoothness } = node.params;
      const lo = edge - smoothness;
      const hi = edge + smoothness;
      for (let i = 0; i < count; i++) {
        const value = x[i] as number;
        const t = hi > lo ? clamp01((value - lo) / (hi - lo)) : value >= edge ? 1 : 0;
        out[i] = t * t * (3 - 2 * t);
      }
      return;
    }
    case 'invert': {
      const channels = field.kind === 'color' ? 3 : 1;
      for (let c = 0; c < channels; c++) {
        const from = plane(input, c);
        const to = plane(field, c);
        for (let i = 0; i < count; i++) to[i] = 1 - (from[i] as number);
      }
      if (channels === 3) plane(field, 3).set(plane(input, 3).subarray(0, count));
      return;
    }
    case 'levels': {
      const x = toScalar(input, band, scratch);
      const { inMin, inMax, gamma, outMin, outMax } = node.params;
      const power = gamma > 0 ? 1 / gamma : 1;
      for (let i = 0; i < count; i++) {
        const t = inMax > inMin ? clamp01(((x[i] as number) - inMin) / (inMax - inMin)) : 0;
        out[i] = outMin + (power === 1 ? t : t ** power) * (outMax - outMin);
      }
      return;
    }
    case 'height-to-normal':
      fillNormal(field, input, node.params.strength, band, scratch);
      return;
  }
}

/** How far a node's coordinates travel over one repeat of the texture, when they do so evenly. */
function repeatOf(node: MatNode, inputRepeat: number | undefined): number | undefined {
  if (node.type === 'uv') return 1;
  if (node.type !== 'uv-transform' || node.params.rotateDeg % 90 !== 0) return undefined;
  return inputRepeat === undefined ? undefined : inputRepeat * node.params.scale;
}

/** Only what the outputs read, inputs first, and how deep normal maps of normal maps go. */
function reachable(
  nodes: readonly MatNode[],
  outputs: readonly string[],
): { used: MatNode[]; margin: number } {
  // Rings around the texture each node is read in; walking backwards visits readers first.
  const rings = new Map<string, number>(outputs.map((id) => [id, 0]));
  let margin = 0;
  const used: MatNode[] = [];
  for (let i = nodes.length - 1; i >= 0; i--) {
    const node = nodes[i] as MatNode;
    const own = rings.get(node.id);
    if (own === undefined) continue;
    used.unshift(node);
    const read = own + (node.type === 'height-to-normal' ? 1 : 0);
    margin = Math.max(margin, read);
    for (const id of [node.input ?? node.inputs?.a, node.inputs?.b])
      if (id !== undefined) rings.set(id, Math.max(rings.get(id) ?? 0, read));
  }
  return { used, margin };
}

/**
 * Rasterize every output of a validated graph whose `nodes` are listed inputs first, at `size`
 * pixels. Normals take their heights one pixel of `authored` size apart, whatever the size, so a
 * joint's bevel is as wide and as deep in a finer raster as in the one its strength was set for.
 */
export function rasterizeGraph(
  nodes: readonly MatNode[],
  outputs: Partial<Record<MaterialSlot, string>>,
  seed: number,
  [width, height]: readonly [number, number],
  authored: readonly [number, number],
): Partial<Record<MaterialSlot, RGBAImage>> {
  const wanted = Object.entries(outputs).filter(
    (entry): entry is [MaterialSlot, string] => typeof entry[1] === 'string',
  );
  const slots: Partial<Record<MaterialSlot, RGBAImage>> = {};
  for (const [slot] of wanted) slots[slot] = createImage(width, height);

  const { used, margin: rings } = reachable(
    nodes,
    wanted.map(([, id]) => id),
  );
  const reachX = Math.max(1, Math.round(width / authored[0]));
  const reachY = Math.max(1, Math.round(height / authored[1]));
  const margin = rings * Math.max(reachX, reachY);
  const rowsPerBand = Math.min(height, Math.max(8, Math.floor(BAND_PIXELS / width)));
  const stride = width + margin * 2;
  const capacity = stride * (rowsPerBand + margin * 2);
  const band: Band = {
    width: stride,
    height: 0,
    length: 0,
    u: new Float64Array(capacity),
    v: new Float64Array(capacity),
    reachX,
    reachY,
    du: reachX / width,
    dv: reachY / height,
  };
  const scratch = new Float64Array(capacity);
  const operations = new Map<string, Operation>();
  for (const node of used) {
    const from = operations.get(node.input ?? node.inputs?.a ?? '');
    const input = from?.field;
    const b = operations.get(node.inputs?.b ?? '')?.field;
    const kind = outputKind(node, input);
    const step = isUniform(node, input, b) ? 0 : 1;
    const inputRepeat = from === undefined ? 1 : from.repeat;
    operations.set(node.id, {
      node,
      seed: subSeed(seed, node.id),
      field: {
        kind,
        step,
        planes: Array.from(
          { length: PLANES[kind] },
          () => new Float64Array(step === 0 ? 1 : capacity),
        ),
      },
      input,
      b,
      repeat: repeatOf(node, inputRepeat),
      inputRepeat,
      done: false,
    });
  }

  for (let top = 0; top < height; top += rowsPerBand) {
    const rows = Math.min(rowsPerBand, height - top);
    band.height = rows + margin * 2;
    band.length = stride * band.height;
    for (let y = 0, i = 0; y < band.height; y++) {
      const v = (top + y - margin + 0.5) / height;
      for (let x = 0; x < stride; x++, i++) {
        band.u[i] = (x - margin + 0.5) / width;
        band.v[i] = v;
      }
    }
    for (const operation of operations.values()) {
      if (operation.done) continue;
      fill(operation, band, scratch);
      operation.done = operation.field.step === 0;
    }
    for (const [slot, id] of wanted) {
      const { data } = slots[slot] as RGBAImage;
      const field = operations.get(id)?.field ?? ZERO;
      for (let c = 0; c < 4; c++) {
        const { values, step } = channel(field, c);
        for (let y = 0; y < rows; y++) {
          let from = (y + margin) * stride + margin;
          let to = (top + y) * width * 4 + c;
          for (let x = 0; x < width; x++, from++, to += 4)
            data[to] = Math.round(clamp01(values[from * step] as number) * 255);
        }
      }
    }
  }
  return slots;
}
