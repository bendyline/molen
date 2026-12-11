import { readFileSync } from 'node:fs';
import { createGlyphAtlasSet } from '@bendyline/molen-materials/text';
import { describe, expect, it } from 'vitest';
import { buildPlateMesh, type PlateArt, type PlatePlacement } from '../../src/kernel/plate-mesh';

const glyphs = createGlyphAtlasSet([
  JSON.parse(
    readFileSync(
      new URL('../../../../content/earth/fonts/signs.glyphs.json', import.meta.url),
      'utf8',
    ),
  ),
]);

const art: PlateArt = {
  size: [0.305, 0.152],
  field: '#f6f7f4',
  layers: [
    {
      color: '#bcd0e6',
      polygon: [
        [0, 0.16],
        [1, 0.16],
        [1, 0.3],
        [0.5, 0.63],
        [0, 0.3],
      ],
    },
  ],
  texts: [{ text: 'WASHINGTON', font: 'bold', ink: '#c62a33', box: [0.2, 0.81, 0.8, 0.95] }],
  serial: { font: 'condensed', ink: '#1f2f63', box: [0.08, 0.2, 0.92, 0.77] },
};
const front: PlatePlacement = {
  holder: { end: 'front', at: [0, 0.3, 2.4], pitch: -0.35, size: [0.31, 0.15] },
  art,
  serial: 'ABC1234',
};
const rear: PlatePlacement = {
  holder: { end: 'rear', at: [0, 0.8, -2.3], pitch: 0.2, size: [0.31, 0.15] },
  art,
  serial: 'ABC1234',
};

describe('number plate meshes', () => {
  it('builds both ends as one sign mesh, faces before letters', () => {
    const built = buildPlateMesh([front, rear], glyphs);
    expect(built).toBeDefined();
    const { mesh, ranges } = built as NonNullable<typeof built>;
    expect(mesh.count).toBe(2);
    // Field, the mountain's triangles, then letters: WASHINGTON and ABC1234 on each plate.
    expect(mesh.plateIndexCount).toBeGreaterThan(0);
    expect(mesh.indices.length - mesh.plateIndexCount).toBe(2 * (10 + 7) * 6);
    for (let i = mesh.plateIndexCount; i < mesh.indices.length; i++) {
      const v = mesh.indices[i] as number;
      const u = mesh.uvs[2 * v] as number;
      const w = mesh.uvs[2 * v + 1] as number;
      expect(u).toBeGreaterThanOrEqual(0);
      expect(u).toBeLessThanOrEqual(1);
      expect(w).toBeGreaterThanOrEqual(0);
      expect(w).toBeLessThanOrEqual(1);
    }
    // Each placement's vertices are its own contiguous range.
    expect(ranges).toHaveLength(2);
    const [[s0, n0], [s1, n1]] = ranges as [[number, number], [number, number]];
    expect(s0).toBe(0);
    expect(s1).toBe(n0);
    expect(s1 + n1).toBe(mesh.positions.length / 3);
    // The serial's cap height decides when letters stop drawing.
    expect(mesh.capHeight).toBeGreaterThan(0.05);
    expect(mesh.capHeight).toBeLessThan(0.09);
    expect(mesh.plateHeight).toBeCloseTo(0.152, 6);
  });

  it('stands every plate in front of its holder, facing out of its end', () => {
    const { mesh, ranges } = buildPlateMesh([front, rear], glyphs) as NonNullable<
      ReturnType<typeof buildPlateMesh>
    >;
    for (const [index, placement] of [front, rear].entries()) {
      const [start, count] = ranges[index] as [number, number];
      const sign = placement.holder.end === 'front' ? 1 : -1;
      const normal = [0, Math.sin(placement.holder.pitch), sign * Math.cos(placement.holder.pitch)];
      const [hx, hy, hz] = placement.holder.at;
      for (let v = start; v < start + count; v++) {
        const lift =
          ((mesh.positions[3 * v] as number) - hx) * (normal[0] as number) +
          ((mesh.positions[3 * v + 1] as number) - hy) * (normal[1] as number) +
          ((mesh.positions[3 * v + 2] as number) - hz) * (normal[2] as number);
        // Field 2 mm out, a layer 1 mm further, letters 1 mm beyond that.
        expect(lift).toBeGreaterThanOrEqual(0.002 - 1e-6);
        expect(lift).toBeLessThanOrEqual(0.0045);
        const n = [
          (mesh.normals[4 * v] as number) / 127,
          (mesh.normals[4 * v + 1] as number) / 127,
          (mesh.normals[4 * v + 2] as number) / 127,
        ];
        expect(n[1]).toBeCloseTo(normal[1] as number, 1);
        expect(n[2]).toBeCloseTo(normal[2] as number, 1);
      }
    }
  });

  it('is deterministic', () => {
    const a = buildPlateMesh([front, rear], glyphs);
    const b = buildPlateMesh([front, rear], glyphs);
    expect(Array.from(a?.mesh.positions ?? [])).toEqual(Array.from(b?.mesh.positions ?? []));
    expect(Array.from(a?.mesh.indices ?? [])).toEqual(Array.from(b?.mesh.indices ?? []));
  });

  it('shrinks a car plate onto a small holder, and lets a long plate overhang', () => {
    const small = buildPlateMesh(
      [{ ...rear, holder: { ...rear.holder, size: [0.17, 0.115] } }],
      glyphs,
    );
    expect(small?.mesh.plateHeight).toBeCloseTo(0.152 * (0.17 / 0.305), 6);
    const long = buildPlateMesh([{ ...rear, art: { ...art, size: [0.52, 0.11] } }], glyphs);
    expect(long?.mesh.plateHeight).toBeCloseTo(0.11, 6);
    const xs = Array.from(long?.mesh.positions ?? []).filter((_, i) => i % 3 === 0);
    expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(0.52, 3);
  });

  it('leaves out a plate whose serial the atlas cannot set', () => {
    const built = buildPlateMesh([front, { ...rear, serial: '\u{1F697}' }], glyphs);
    expect(built?.mesh.count).toBe(1);
    expect(built?.ranges[1]).toEqual([0, 0]);
    expect(buildPlateMesh([{ ...rear, serial: '\u{1F697}' }], glyphs)).toBeUndefined();
  });
});
