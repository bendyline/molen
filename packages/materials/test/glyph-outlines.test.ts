import { describe, expect, it } from 'vitest';
import {
  createGlyphOutlineSet,
  type GlyphOutlineFaceDoc,
  type GlyphOutlinesDoc,
  outlineBounds,
  outlinePolygons,
  outlineSvgPath,
  parseGlyphOutlineFace,
  parseGlyphOutlines,
  parseOutlinePath,
  transformOutline,
} from '../src/text';

// A square 'O' (outer ring and hole), an 'I', a round 'C' made of quadratics, and a space.
const O = 'M0 0 100 0 100 100 0 100ZM25 25 25 75 75 75 75 25Z';
const I = 'M0 0 20 0 20 100 0 100Z';
// A circle of radius 50 round (50, 50), four quadratics with control points on the square.
const ROUND = 'M100 50Q100 100 50 100 0 100 0 50 0 0 50 0 100 0 100 50Z';
const face: GlyphOutlineFaceDoc = {
  format: 'molen/glyph-outline-face@1',
  id: 'sans',
  unitsPerEm: 100,
  glyphs: { ' ': [30], C: [110, ROUND], I: [40, I], O: [120, O] },
  kerning: { OI: -10 },
};
const icons: GlyphOutlineFaceDoc = {
  format: 'molen/glyph-outline-face@1',
  id: 'icons',
  unitsPerEm: 100,
  glyphs: { ' ': [50], '': [100, O] },
};
const index: GlyphOutlinesDoc = {
  format: 'molen/glyph-outlines@1',
  id: 'test',
  unitsPerEm: 100,
  defaultFace: 'sans',
  faces: {
    sans: {
      family: 'Test Sans',
      weight: 400,
      style: 'normal',
      ascent: 90,
      descent: -20,
      lineHeight: 120,
      capHeight: 100,
      xHeight: 60,
      path: 'outlines.sans.json',
      glyphs: 4,
    },
    icons: {
      family: 'Test Icons',
      weight: 400,
      style: 'normal',
      ascent: 100,
      descent: 0,
      lineHeight: 120,
      capHeight: 100,
      xHeight: 100,
      path: 'outlines.icons.json',
      glyphs: 2,
    },
  },
  roles: { bold: 'sans' },
  icons: { face: 'icons', glyphs: { square: '' } },
};
const docs: Record<string, unknown> = {
  'outlines.sans.json': face,
  'outlines.icons.json': icons,
};

function set(reads: string[] = []) {
  return createGlyphOutlineSet([index], async (doc, path) => {
    expect(doc).toBe(0);
    reads.push(path);
    return docs[path];
  });
}

describe('glyph outlines', () => {
  it('validates documents and refuses broken ones', () => {
    expect(parseGlyphOutlines(index)).toEqual(index);
    expect(parseGlyphOutlineFace(face)).toEqual(face);
    expect(() => parseGlyphOutlines({ ...index, defaultFace: 'missing' })).toThrow();
    expect(() => parseGlyphOutlines({ ...index, roles: { bold: 'missing' } })).toThrow();
    expect(() =>
      parseGlyphOutlines({
        ...index,
        faces: { ...index.faces, sans: { ...index.faces.sans, path: '../x.json' } },
      }),
    ).toThrow();
    expect(() => parseGlyphOutlineFace({ ...face, glyphs: { AB: [10] } })).toThrow();
    expect(() =>
      parseGlyphOutlineFace({ ...face, glyphs: { A: [10, 'M0 0 <script>'] } }),
    ).toThrow();
  });

  it('parses path data with implicit repeats into an outer ring and its holes', () => {
    const shape = parseOutlinePath(O, 0.01);
    expect(shape?.outer.start).toEqual([0, 0]);
    expect(shape?.outer.segments).toEqual([
      [1, 0],
      [1, 1],
      [0, 1],
    ]);
    expect(shape?.holes).toHaveLength(1);
    expect(parseOutlinePath('M0 0Q50 100 100 0Z')?.outer.segments).toEqual([[50, 100, 100, 0]]);
    expect(parseOutlinePath('M0 0 L5')).toBeUndefined();
    expect(parseOutlinePath('10 10')).toBeUndefined();
  });

  it('lists faces with their roles and metrics in em, and icons by name', () => {
    const outlines = set();
    expect(outlines.faces().map((f) => [f.id, f.roles])).toEqual([
      ['sans', ['bold']],
      ['icons', []],
    ]);
    expect(outlines.faces()[0]?.capHeight).toBe(1);
    expect(outlines.faces()[0]?.descent).toBeCloseTo(-0.2);
    expect(outlines.icons()).toEqual(['square']);
    expect(outlines.resolve('bold')).toBe('sans');
    expect(outlines.resolve('sans')).toBe('sans');
    expect(outlines.resolve('nope')).toBeUndefined();
  });

  it('fetches a face once, and falls back to the default face for an unknown name', async () => {
    const reads: string[] = [];
    const outlines = set(reads);
    const [a, b, c] = await Promise.all([
      outlines.face('bold'),
      outlines.face(),
      outlines.face('nope'),
    ]);
    expect(a).toBe(b);
    expect(c).toBe(a);
    expect(reads).toEqual(['outlines.sans.json']);
    expect(a.has('OI C')).toBe(true);
    expect(a.has('OX')).toBe(false);
  });

  it('retries a face whose fetch failed', async () => {
    let fail = true;
    const outlines = createGlyphOutlineSet([index], async (_doc, path) => {
      if (fail) throw new Error('offline');
      return docs[path];
    });
    await expect(outlines.face()).rejects.toThrow('offline');
    fail = false;
    expect((await outlines.face()).id).toBe('sans');
  });

  it('sets a line with advances, kerning and letter spacing', async () => {
    const sans = await set().face();
    const line = sans.line('OI O');
    expect(line?.glyphs.map((g) => g.char).join('')).toBe('OI O');
    const pens = line?.glyphs.map((g) => g.x) ?? [];
    for (const [i, x] of [0, 1.1, 1.5, 1.8].entries()) expect(pens[i]).toBeCloseTo(x, 9);
    expect(line?.advance).toBeCloseTo(3);
    expect(line?.bounds?.map((v) => Math.round(v * 1e9) / 1e9)).toEqual([0, 0, 2.8, 1]);
    expect(sans.line('OI', { letterSpacing: 0.05 })?.advance).toBeCloseTo(1.2 - 0.1 + 0.4 + 0.05);
    expect(sans.line('OX')).toBeUndefined();
    expect(sans.line(' ')?.bounds).toBeNull();
  });

  it('bounds curves by their extremes, not their control points', async () => {
    const sans = await set().face();
    expect(sans.glyph('C')?.bounds).toEqual([0, 0, 1, 1]);
    // A bulge whose control point lies at y 1: the curve's top is at 0.5.
    const bulge = parseOutlinePath('M0 0Q50 100 100 0Z', 0.01);
    expect(outlineBounds(bulge ? [bulge] : [])).toEqual([0, 0, 1, 0.5]);
  });

  it('draws an icon in its unit box', async () => {
    const square = await set().icon('square');
    expect(square?.advance).toBe(1);
    expect(square?.bounds).toEqual([0, 0, 1, 1]);
    expect(await set().icon('missing')).toBeUndefined();
  });

  it('flattens curves within the tolerance, through a transform', async () => {
    const round = (await set().face()).glyph('C');
    const shapes = round?.shapes ?? [];
    for (const tolerance of [0.01, 0.001]) {
      const [polygon] = outlinePolygons(shapes, [2, 0, 0, 2, 10, 0], tolerance);
      expect(polygon?.holes).toEqual([]);
      const points = polygon?.points ?? [];
      // Every vertex lies on the curve's own path, scaled by 2 and moved 10 right; between them
      // the chords stay within the tolerance of a parabola, a little off the true circle.
      for (const [x, y] of points) {
        expect(x).toBeGreaterThanOrEqual(10 - 1e-9);
        expect(x).toBeLessThanOrEqual(12 + 1e-9);
        expect(y).toBeGreaterThanOrEqual(-1e-9);
        expect(y).toBeLessThanOrEqual(2 + 1e-9);
      }
      expect(points[0]).toEqual([12, 1]);
      expect(points.at(-1)).not.toEqual(points[0]);
    }
    const coarse = outlinePolygons(shapes, undefined, 0.01)[0]?.points.length ?? 0;
    const fine = outlinePolygons(shapes, undefined, 0.0001)[0]?.points.length ?? 0;
    expect(fine).toBeGreaterThan(coarse);
  });

  it('keeps holes as holes in polygons and in SVG path data', async () => {
    const o = (await set().face()).glyph('O');
    const [polygon] = outlinePolygons(o?.shapes ?? []);
    expect(polygon?.points).toEqual([
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ]);
    expect(polygon?.holes).toHaveLength(1);
    // Flipped for a page: 100 px to the em, baseline at y 100.
    expect(outlineSvgPath(o?.shapes ?? [], [100, 0, 0, -100, 0, 100])).toBe(
      'M0 100L100 100L100 0L0 0ZM25 75L25 25L75 25L75 75Z',
    );
    const c = (await set().face()).glyph('C');
    expect(outlineSvgPath(c?.shapes ?? [], [1, 0, 0, 1, 0, 0], 1)).toMatch(/^M1 0\.5Q1 1 0\.5 1Q/);
  });

  it('moves shapes without flattening their curves', async () => {
    const c = (await set().face()).glyph('C');
    const moved = transformOutline(c?.shapes ?? [], [1, 0, 0, 1, 5, 0]);
    expect(moved[0]?.outer.segments[0]).toEqual([6, 1, 5.5, 1]);
    expect(outlineBounds(moved)).toEqual([5, 0, 6, 1]);
  });
});
