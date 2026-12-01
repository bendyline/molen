import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { createGlyphOutlineSet, type GlyphAtlasDoc, parseGlyphAtlas } from '../src/text';

// The Earth pack's glyph outlines are generated beside its sign atlas (scripts/build-fonts.mjs);
// these checks catch a stale or hand-edited copy, and outlines that disagree with the atlas, without
// rebuilding anything. `node scripts/build-fonts.mjs --check` proves the bytes themselves.
const fonts = new URL('../../../content/earth/fonts/', import.meta.url);
const read = (path: string): Promise<Buffer> => readFile(new URL(path, fonts));
const json = async (path: string): Promise<unknown> =>
  JSON.parse((await read(path)).toString('utf8'));
const sha256 = (bytes: Buffer): string => createHash('sha256').update(bytes).digest('hex');

async function earth() {
  const atlas = parseGlyphAtlas(await json('signs.glyphs.json')) as GlyphAtlasDoc;
  const outlines = createGlyphOutlineSet([await json('signs.outlines.json')], (_doc, path) =>
    json(path),
  );
  return { atlas, outlines };
}

describe('Earth glyph outlines', () => {
  it('match their build record', async () => {
    const build = (await json('build.json')) as {
      glyphOutlines: {
        id: string;
        outputSha256: string;
        faces: { path: string; sha256: string }[];
      }[];
    };
    const record = build.glyphOutlines[0];
    expect(record?.outputSha256).toBe(sha256(await read('signs.outlines.json')));
    for (const face of record?.faces ?? []) expect(face.sha256).toBe(sha256(await read(face.path)));
  });

  it('hold the atlas faces, roles and icons', async () => {
    const { atlas, outlines } = await earth();
    const index = outlines.docs[0];
    expect(Object.keys(index?.faces ?? {}).sort()).toEqual(Object.keys(atlas.faces).sort());
    expect(index?.roles).toEqual(atlas.roles);
    expect(index?.icons).toEqual(atlas.icons);
    expect(index?.defaultFace).toBe(atlas.defaultFace);
    expect(outlines.icons()).toContain('plane');
    expect(outlines.icons()).toHaveLength(63);
  });

  it('set every face as the atlas does: characters, advances, kerning and ink', async () => {
    const { atlas, outlines } = await earth();
    for (const [id, atlasFace] of Object.entries(atlas.faces)) {
      const face = await outlines.face(id);
      expect(face.id).toBe(id);
      const doc = (await json(`signs.outlines.${id}.json`)) as {
        glyphs: Record<string, unknown>;
        kerning?: Record<string, number>;
      };
      expect(Object.keys(doc.glyphs).sort()).toEqual(Object.keys(atlasFace.glyphs).sort());
      expect(Object.keys(doc.kerning ?? {}).sort()).toEqual(
        Object.keys(atlasFace.kerning ?? {}).sort(),
      );
      for (const [char, box] of Object.entries(atlasFace.glyphs)) {
        const glyph = face.glyph(char);
        expect(glyph, `${id} ${char}`).toBeDefined();
        // Advances agree to a unit of 1000 to the em.
        expect(Math.abs((glyph?.advance ?? 0) - (box[0] as number))).toBeLessThan(0.0011);
        if (box.length === 1) continue;
        // Ink lies inside the atlas glyph's plane box, which pads the same ink by a few texels.
        const [, left, bottom, right, top] = box as number[];
        const bounds = glyph?.bounds;
        expect(bounds, `${id} ${char} has ink`).not.toBeNull();
        const [x0, y0, x1, y1] = bounds ?? [0, 0, 0, 0];
        const slack = 0.002;
        expect(x0).toBeGreaterThanOrEqual((left as number) - slack);
        expect(y0).toBeGreaterThanOrEqual((bottom as number) - slack);
        expect(x1).toBeLessThanOrEqual((right as number) + slack);
        expect(y1).toBeLessThanOrEqual((top as number) + slack);
      }
    }
  }, 30_000);

  it('draws every icon inside its em box', async () => {
    const { outlines } = await earth();
    for (const name of outlines.icons()) {
      const icon = await outlines.icon(name);
      expect(icon?.shapes.length, name).toBeGreaterThan(0);
      const [x0, y0, x1, y1] = icon?.bounds ?? [0, 0, 0, 0];
      expect(x0, name).toBeGreaterThanOrEqual(0.03);
      expect(y0, name).toBeGreaterThanOrEqual(0.03);
      expect(x1, name).toBeLessThanOrEqual(0.97);
      expect(y1, name).toBeLessThanOrEqual(0.97);
    }
  });
});
