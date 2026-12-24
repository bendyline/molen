import { describe, expect, it, vi } from 'vitest';
import { generateBuilding } from '../../src/kernel/building';
import {
  CELL_VERTEX_STRIDE,
  type PreparedBuildingCell,
  prepareBuildingCells,
  QUANTIZED_MAX,
} from '../../src/kernel/building-cells';
import { MeshBufferBuilder } from '../../src/kernel/mesh-buffers';
import { FLAT_GROUND, type RGB, type Vec2 } from '../../src/kernel/types';
import { createTestPack } from '../helpers/pack';
import { SHAPES, translate } from '../helpers/shapes';

/** Node 22, which CI also runs, has no `Float16Array`: cells there keep 32-bit coordinates. */
const HALF_FLOATS = 'Float16Array' in globalThis;

const pack = await createTestPack();
const style = pack.archstyles['test.pack.house'];
if (style === undefined) throw new Error('test pack missing house style');

function street() {
  const out = new MeshBufferBuilder();
  for (let index = 0; index < 6; index++) {
    generateBuilding(
      {
        request: {
          identity: `house:${index}`,
          labels: ['house'],
          outline: translate(SHAPES.L as Vec2[], index * 90, 40),
          levels: 2,
        },
        style,
        pack: { name: pack.root.name, version: pack.root.version },
        ground: FLAT_GROUND,
        tier: 0,
      },
      out,
    );
  }
  return out.finalize();
}

describe('prepared building cells', () => {
  it('quantizes positions and normals compactly and within a fraction of a millimeter', () => {
    const buffers = street();
    const cells = prepareBuildingCells(buffers, 256);
    expect(cells.length).toBeGreaterThan(1);
    // snorm16 decoding, as WebGL2, WebGPU and three.js's accessors all perform it.
    const decode = (cell: PreparedBuildingCell, vertex: number): number[] =>
      [0, 1, 2].map(
        (axis) =>
          (cell.center[axis] as number) +
          Math.max(
            (cell.positions[vertex * CELL_VERTEX_STRIDE + axis] as number) / QUANTIZED_MAX,
            -1,
          ) *
            cell.positionScale,
      );
    let vertices = 0;
    let bytes = 0;
    for (const cell of cells) {
      expect(cell.positions).toBeInstanceOf(Int16Array);
      expect(cell.normals).toBeInstanceOf(Int8Array);
      const count = cell.positions.length / CELL_VERTEX_STRIDE;
      expect(cell.normals.length / CELL_VERTEX_STRIDE).toBe(count);
      expect(cell.colors.length / CELL_VERTEX_STRIDE).toBe(count);
      // Each GPU-ready vertex starts on a four-byte boundary, which WebGPU requires.
      for (const array of [cell.positions, cell.normals, cell.colors])
        expect((array.BYTES_PER_ELEMENT * CELL_VERTEX_STRIDE) % 4).toBe(0);
      vertices += count;
      bytes +=
        cell.positions.byteLength +
        cell.normals.byteLength +
        cell.uvs.byteLength +
        cell.colors.byteLength;
      // A 256 m cell resolves to well under a centimeter.
      const step = cell.positionScale / QUANTIZED_MAX;
      expect(step).toBeLessThan(0.01);
      for (let vertex = 0; vertex < count; vertex++) {
        const decoded = decode(cell, vertex);
        expect(decoded[1]).toBeGreaterThanOrEqual((cell.bounds[1] as number) - step);
        expect(decoded[1]).toBeLessThanOrEqual((cell.bounds[4] as number) + step);
        const length = Math.hypot(
          ...[0, 1, 2].map(
            (axis) => (cell.normals[vertex * CELL_VERTEX_STRIDE + axis] as number) / 127,
          ),
        );
        expect(length).toBeGreaterThan(0.98);
        expect(length).toBeLessThan(1.02);
      }
    }
    expect(bytes / vertices).toBe(HALF_FLOATS ? 20 : 24);
    // Every source position survives to within half a quantization step.
    const decodedSet: number[][] = cells.flatMap((cell) =>
      Array.from({ length: cell.positions.length / CELL_VERTEX_STRIDE }, (_, vertex) =>
        decode(cell, vertex),
      ),
    );
    const worstStep = Math.max(...cells.map((cell) => cell.positionScale / QUANTIZED_MAX));
    for (let vertex = 0; vertex < buffers.positions.length / 3; vertex += 7) {
      const source = [0, 1, 2].map((axis) => buffers.positions[vertex * 3 + axis] as number);
      const nearest = Math.min(
        ...decodedSet.map((point) =>
          Math.max(...point.map((value, axis) => Math.abs(value - (source[axis] as number)))),
        ),
      );
      expect(nearest).toBeLessThanOrEqual(worstStep / 2 + 1e-9);
    }
  });

  it('keeps windows in the far level with the walls, roofs and foundations', () => {
    const cells = prepareBuildingCells(street(), 256);
    const windows = cells.flatMap((cell) => cell.groups.filter((group) => group.slot === 'window'));
    expect(windows.length).toBeGreaterThan(0);
    for (const cell of cells) {
      const kept = new Set(cell.structuralIndices);
      for (const group of cell.groups) {
        const used = cell.indices.subarray(group.start, group.start + group.count);
        const keep = ['wall', 'roof', 'foundation', 'window'].includes(group.slot);
        if (keep) for (const index of used) expect(kept.has(index)).toBe(true);
      }
      const structural = cell.groups
        .filter((group) => ['wall', 'roof', 'foundation', 'window'].includes(group.slot))
        .reduce((sum, group) => sum + group.count, 0);
      expect(cell.structuralIndices.length).toBe(structural);
    }
  });

  describe('texture coordinates', () => {
    const color: RGB = [1, 1, 1];
    /** A wall's quad `width` x 3 m whose texture starts at (u, v), one repeat a meter. */
    function wall(out: MeshBufferBuilder, slot: 'wall' | 'window', x: number, u: number, v = 0) {
      const width = 4;
      out.addQuad(
        slot,
        `test:${slot}`,
        [
          [x, 0, 0],
          [x + width, 0, 0],
          [x + width, 3, 0],
          [x, 3, 0],
        ],
        [0, 0, 1],
        [
          [u, v],
          [u + width, v],
          [u + width, v + 3],
          [u, v + 3],
        ],
        color,
      );
    }
    /** Each vertex's coordinates in its cell, by the position it is at. */
    function coordinates(cell: PreparedBuildingCell, slot: string): Map<string, number[]> {
      const found = new Map<string, number[]>();
      for (const group of cell.groups.filter((g) => g.slot === slot))
        for (const v of cell.indices.subarray(group.start, group.start + group.count)) {
          const at = [0, 1].map((axis) =>
            Math.round(
              (cell.center[axis] as number) +
                ((cell.positions[v * CELL_VERTEX_STRIDE + axis] as number) / QUANTIZED_MAX) *
                  cell.positionScale,
            ),
          );
          found.set(at.join(), [cell.uvs[v * 2] as number, cell.uvs[v * 2 + 1] as number]);
        }
      return found;
    }
    const only = (cells: PreparedBuildingCell[]): PreparedBuildingCell => {
      expect(cells).toHaveLength(1);
      return cells[0] as PreparedBuildingCell;
    };

    it('moves each piece by whole repeats to around 0, and all of it together', () => {
      const out = new MeshBufferBuilder();
      wall(out, 'wall', 0, 1000.3, -700.6);
      wall(out, 'wall', 10, 0.25);
      const found = coordinates(only(prepareBuildingCells(out.finalize(), 512)), 'wall');
      expect(found.size).toBe(8);
      for (const [x, u, v] of [
        [0, 1000.3, -700.6],
        [10, 0.25, 0],
      ] as const) {
        const [u0, v0] = found.get(`${x},0`) as [number, number];
        // The same place in the texture, as near as a half float of a few repeats tells.
        expect(Math.abs(u0 - u - Math.round(u0 - u))).toBeLessThan(1 / 512);
        expect(Math.abs(v0 - v - Math.round(v0 - v))).toBeLessThan(1 / 512);
        const [u1, v1] = found.get(`${x + 4},3`) as [number, number];
        expect(u1 - u0).toBeCloseTo(4, 2);
        expect(v1 - v0).toBeCloseTo(3, 2);
        for (const value of [u0, v0, u1, v1]) expect(Math.abs(value)).toBeLessThanOrEqual(2.5);
      }
    });

    it('keeps the numbers of window cells, which the night lights by', () => {
      const out = new MeshBufferBuilder();
      wall(out, 'window', 0, 288, 41);
      wall(out, 'window', 10, -37, 0);
      const found = coordinates(only(prepareBuildingCells(out.finalize(), 512)), 'window');
      expect(found.get('0,0')).toEqual([288, 41]);
      expect(found.get('4,3')).toEqual([292, 44]);
      expect(found.get('10,0')).toEqual([-37, 0]);
      expect(found.get('14,3')).toEqual([-33, 3]);
    });

    it('keeps 32-bit coordinates where the engine has no half floats', () => {
      vi.stubGlobal('Float16Array', undefined);
      try {
        for (const cell of prepareBuildingCells(street(), 256))
          expect(cell.uvs).toBeInstanceOf(Float32Array);
      } finally {
        vi.unstubAllGlobals();
      }
    });
  });
});
