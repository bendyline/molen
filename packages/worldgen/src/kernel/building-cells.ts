/**
 * Renderer-independent spatial partition and compact LOD buffers, prepared before transfer.
 *
 * Cells are quantized: positions are normalized 16-bit offsets from the cell's center, scaled by
 * one uniform `positionScale` (a step under a centimeter for a 512 m cell), and normals are
 * 8-bit. Positions, normals and colors are laid out GPU-ready, as normalized (x, y, z, pad)
 * vertices of {@link CELL_VERTEX_STRIDE} components, so a renderer wraps the transferred arrays
 * without copying and a cache of prepared cells shares one copy with live geometry. A building
 * vertex takes 20 bytes instead of 35. The padding is load-bearing: WebGPU accepts only
 * four-byte-aligned vertex strides, and three.js widens unnormalized 16-bit attributes to 32 bits
 * on WebGPU (on the GPU and in the CPU copy), so a bare Int16 vec3 would cost as much as Float32.
 * The scale is uniform so a renderer can apply it as an object scale without distorting normals,
 * collision or picking, all of which read attributes through their item accessors.
 *
 * Texture coordinates are half floats, which any material reads as they are. A half float keeps
 * eleven bits, so one far from 0 is coarse: a roof 200 repeats out would be placed to an eighth
 * of a repeat. Textures repeat, so each piece of surface first moves by whole repeats until it
 * lies around 0 (`wholeRepeats`). Over Osaka and Seattle that puts a texture within 2 mm of its
 * place at about nine in ten wall corners and within 2 cm at 99.9% of them; the rest are the ends
 * of walls a hundred meters long. Panes stay where they are: their corners are whole numbers,
 * which are exact, and name the cells whose lights the night picks.
 */
import { dmath } from '@bendyline/molen-kernel/determinism';
import { surfaceMeanFactor } from './distant-look';
import type { MeshBuffers, MeshGroup } from './types';

/** Components per quantized vertex: x, y, z and one padding component. */
export const CELL_VERTEX_STRIDE = 4;
/** Largest signed normalized 16-bit value; `snorm16` decodes as `max(value / 32767, -1)`. */
export const QUANTIZED_MAX = 32767;

/**
 * A cell's texture coordinates, (u, v) per vertex: a `Float16Array`, or a `Float32Array` in a
 * browser from before those. Both read as plain numbers. (Spelled by shape, so that a project
 * whose TypeScript library has no `Float16Array` can still compile against it.)
 */
export type CellTextureCoordinates = ArrayBufferView & {
  readonly length: number;
  readonly BYTES_PER_ELEMENT: number;
  [index: number]: number;
};

export interface PreparedBuildingCell {
  key: string;
  /**
   * Normalized offsets from `center`, (x, y, z, pad) per vertex, in units of `positionScale`.
   * The pad carries the vertex's night seed (`MeshBuffers.nightSeeds`, 0 for none) as its 16
   * bits: read it as `positions[v * 4 + 3] & 0xffff` (`cellNightSeed`). Nothing draws it.
   */
  positions: Int16Array;
  /** Meters per normalized unit (uniform on every axis): the object scale a renderer applies. */
  positionScale: number;
  /** Cell center in the batch's coordinates. */
  center: [number, number, number];
  /**
   * Unit normals as normalized signed bytes, (x, y, z, surface) per vertex. The fourth is the
   * place in `groups` of the first group that draws the vertex, less 128: what a renderer
   * that draws many surfaces with one material numbers them from. Past 255 it stays 255.
   */
  normals: Int8Array;
  /**
   * In texture repeats. Each piece of surface but the panes is moved by whole repeats toward 0,
   * so only a texture that repeats draws right, and `floor` of one names no particular repeat.
   */
  uvs: CellTextureCoordinates;
  /**
   * Normalized linear RGB, (r, g, b, pad) per vertex, decoded from the sRGB-encoded buffers and
   * multiplied by the vertex's surface mean (`surfaceMeanFactor`): the color the surface shows
   * on average up close. A flat level draws it as is; the textured level's materials divide
   * their textures by the same mean (the material sets' `meanColoredMaterialFor`).
   */
  colors: Uint8Array;
  indices: Uint16Array | Uint32Array;
  structuralIndices: Uint16Array | Uint32Array;
  groups: MeshGroup[];
  bounds: [number, number, number, number, number, number];
}

/** sRGB-encoded byte to linear value (the unrounded `SRGB_TO_LINEAR_BYTE`). */
const SRGB_TO_LINEAR: Float64Array = (() => {
  const table = new Float64Array(256);
  for (let i = 0; i < 256; i++) {
    const v = i / 255;
    table[i] = v <= 0.04045 ? v / 12.92 : dmath.pow((v + 0.055) / 1.055, 2.4);
  }
  return table;
})();

/** Zeroed storage for texture coordinates: half floats wherever the engine has them. */
function textureCoordinates(length: number): CellTextureCoordinates {
  const { Float16Array: Half } = globalThis as {
    Float16Array?: new (length: number) => CellTextureCoordinates;
  };
  return Half === undefined ? new Float32Array(length) : new Half(length);
}

/**
 * The whole repeats, (u, v) per vertex, that bring each piece of surface nearest to 0: all of a
 * piece moves together, so its texture stays where it was. A piece is what shares vertices, a
 * wall's quad or a roof's cap. `source` is each vertex's place in `uvs`.
 */
function wholeRepeats(
  uvs: Float32Array,
  source: readonly number[],
  indices: readonly number[],
  groups: readonly MeshGroup[],
): Int32Array {
  const count = source.length;
  const parent = new Int32Array(count);
  for (let v = 0; v < count; v++) parent[v] = v;
  const root = (v: number): number => {
    let r = v;
    while (parent[r] !== r) {
      parent[r] = parent[parent[r] as number] as number;
      r = parent[r] as number;
    }
    return r;
  };
  const low = new Float32Array(count * 2).fill(Infinity),
    high = new Float32Array(count * 2).fill(-Infinity);
  const shifts = new Int32Array(count * 2);
  for (const { slot, start, count: length } of groups) {
    if (slot === 'window') continue;
    for (let i = start; i < start + length; i += 3) {
      const a = root(indices[i] as number);
      parent[root(indices[i + 1] as number)] = a;
      parent[root(indices[i + 2] as number)] = a;
    }
  }
  for (let v = 0; v < count; v++) {
    const r = root(v);
    for (let axis = 0; axis < 2; axis++) {
      const value = uvs[(source[v] as number) * 2 + axis] as number;
      const at = r * 2 + axis;
      if (value < (low[at] as number)) low[at] = value;
      if (value > (high[at] as number)) high[at] = value;
    }
  }
  for (const { slot, start, count: length } of groups) {
    if (slot === 'window') continue;
    for (let i = start; i < start + length; i++) {
      const v = indices[i] as number;
      const r = root(v);
      for (let axis = 0; axis < 2; axis++) {
        const at = r * 2 + axis;
        const middle = ((low[at] as number) + (high[at] as number)) / 2;
        // A piece from 0 to 1 stays: half a repeat rounds down.
        shifts[v * 2 + axis] = Math.ceil(middle - 0.5);
      }
    }
  }
  return shifts;
}

export function prepareBuildingCells(buffers: MeshBuffers, cellSize = 512): PreparedBuildingCell[] {
  if (!Number.isFinite(cellSize) || cellSize <= 0)
    throw new RangeError('Building cell size must be finite and positive');
  const cells = new Map<string, Map<number, number[]>>();
  // Each vertex's surface mean, from the first group that draws it.
  const factors = buffers.groups.map((group) => surfaceMeanFactor(group.slot, group.materialRef));
  const groupOf = new Int32Array(buffers.colors.length / 3).fill(-1);
  for (let g = 0; g < buffers.groups.length; g++) {
    const group = buffers.groups[g] as MeshGroup;
    for (let i = group.start; i < group.start + group.count; i += 3) {
      const a = buffers.indices[i] as number,
        b = buffers.indices[i + 1] as number,
        c = buffers.indices[i + 2] as number;
      if (groupOf[a] === -1) groupOf[a] = g;
      if (groupOf[b] === -1) groupOf[b] = g;
      if (groupOf[c] === -1) groupOf[c] = g;
      const x =
        ((buffers.positions[a * 3] as number) +
          (buffers.positions[b * 3] as number) +
          (buffers.positions[c * 3] as number)) /
        3;
      const z =
        ((buffers.positions[a * 3 + 2] as number) +
          (buffers.positions[b * 3 + 2] as number) +
          (buffers.positions[c * 3 + 2] as number)) /
        3;
      const key = `${Math.floor(x / cellSize)}/${Math.floor(z / cellSize)}`;
      let cell = cells.get(key);
      if (cell === undefined) {
        cell = new Map();
        cells.set(key, cell);
      }
      let indices = cell.get(g);
      if (indices === undefined) {
        indices = [];
        cell.set(g, indices);
      }
      indices.push(a, b, c);
    }
  }
  return [...cells].map(([key, groups]) => {
    const remap = new Map<number, number>();
    const indices: number[] = [],
      structural: number[] = [],
      ranges: MeshGroup[] = [],
      surfaces: number[] = [];
    // Glass last: a renderer that draws every other surface with one material, and glass with
    // another, then needs no copy of the indices in an order of its own.
    const glass = ([g]: [number, number[]]): number =>
      buffers.groups[g]?.slot === 'window' ? 1 : 0;
    for (const [g, values] of [...groups].sort((a, b) => glass(a) - glass(b))) {
      const source = buffers.groups[g] as MeshGroup;
      const start = indices.length;
      // Windows stay too: they are flat quads, and a facade without them reads as a blank box.
      const keep =
        source.slot === 'wall' ||
        source.slot === 'roof' ||
        source.slot === 'foundation' ||
        source.slot === 'window';
      for (const old of values) {
        let index = remap.get(old);
        if (index === undefined) {
          index = remap.size;
          remap.set(old, index);
          surfaces.push(Math.min(ranges.length, 255));
        }
        indices.push(index);
        if (keep) structural.push(index);
      }
      ranges.push({ ...source, start, count: indices.length - start });
    }
    const positions = new Int16Array(remap.size * CELL_VERTEX_STRIDE),
      normals = new Int8Array(remap.size * CELL_VERTEX_STRIDE);
    const uvs = textureCoordinates(remap.size * 2),
      shifts = wholeRepeats(buffers.uvs, [...remap.keys()], indices, ranges),
      colors = new Uint8Array(remap.size * CELL_VERTEX_STRIDE);
    const bounds: PreparedBuildingCell['bounds'] = [
      Infinity,
      Infinity,
      Infinity,
      -Infinity,
      -Infinity,
      -Infinity,
    ];
    for (const old of remap.keys()) {
      for (let axis = 0; axis < 3; axis++) {
        const value = buffers.positions[old * 3 + axis] as number;
        bounds[axis] = Math.min(bounds[axis] as number, value);
        bounds[axis + 3] = Math.max(bounds[axis + 3] as number, value);
      }
    }
    const center: [number, number, number] = [
      ((bounds[0] as number) + (bounds[3] as number)) / 2,
      ((bounds[1] as number) + (bounds[4] as number)) / 2,
      ((bounds[2] as number) + (bounds[5] as number)) / 2,
    ];
    const reach = Math.max(
      (bounds[3] as number) - center[0],
      (bounds[4] as number) - center[1],
      (bounds[5] as number) - center[2],
      1e-3,
    );
    // Offsets are within `reach` up to float rounding, far below half a step, so values stay
    // within ±QUANTIZED_MAX; that matters because an Int16Array wraps an overflow, not clamps it.
    for (const [old, index] of remap) {
      const factor = factors[groupOf[old] as number] as readonly number[];
      for (let axis = 0; axis < 3; axis++) {
        const value = buffers.positions[old * 3 + axis] as number;
        const target = index * CELL_VERTEX_STRIDE + axis;
        positions[target] = Math.round(
          ((value - (center[axis] as number)) / reach) * QUANTIZED_MAX,
        );
        normals[target] = Math.round((buffers.normals[old * 3 + axis] as number) * 127);
        colors[target] = Math.min(
          255,
          Math.round(
            255 *
              (SRGB_TO_LINEAR[buffers.colors[old * 3 + axis] as number] as number) *
              (factor[axis] as number),
          ),
        );
      }
      normals[index * CELL_VERTEX_STRIDE + 3] = (surfaces[index] as number) - 128;
      for (let axis = 0; axis < 2; axis++)
        uvs[index * 2 + axis] =
          (buffers.uvs[old * 2 + axis] as number) - (shifts[index * 2 + axis] as number);
      // The position's pad component carries its night seed (which of its windows are lit); an
      // Int16Array keeps all 16 bits, as two's complement past 32767.
      if (buffers.nightSeeds !== undefined)
        positions[index * CELL_VERTEX_STRIDE + 3] = buffers.nightSeeds[old] as number;
      // The color's pad component carries the vertex's night row (who lives behind it).
      if (buffers.rows !== undefined)
        colors[index * CELL_VERTEX_STRIDE + 3] = buffers.rows[old] as number;
    }
    const Index = remap.size <= 65535 ? Uint16Array : Uint32Array;
    return {
      key,
      positions,
      positionScale: reach,
      center,
      normals,
      uvs,
      colors,
      indices: new Index(indices),
      structuralIndices: new Index(structural),
      groups: ranges,
      bounds,
    };
  });
}

/** A prepared cell vertex's night seed, 0 for none (see `PreparedBuildingCell.positions`). */
export function cellNightSeed(positions: Int16Array, vertex: number): number {
  return (positions[vertex * CELL_VERTEX_STRIDE + 3] as number) & 0xffff;
}

export function buildingCellTransferables(cells: readonly PreparedBuildingCell[]): ArrayBuffer[] {
  return cells.flatMap((c) => [
    c.positions.buffer,
    c.normals.buffer,
    c.uvs.buffer,
    c.colors.buffer,
    c.indices.buffer,
    c.structuralIndices.buffer,
  ]) as ArrayBuffer[];
}
