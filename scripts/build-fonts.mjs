// Rebuild the Earth lettering subset from pinned, licensed font sources; no network access.
// pnpm --filter @bendyline/molen-materials build && pnpm --filter @bendyline/molen-client build
// node scripts/build-fonts.mjs [--check]
//
// Writes the vector fonts (triangulated outlines for road signs and labels) and the storefront
// sign glyph atlas (distance fields; see scripts/glyph-atlas.mjs) into content/earth/fonts. The
// atlas also holds the display faces only storefronts use (source/sign-fonts, apart from
// source/fonts, which the asset build reads) and the sign pictograms (scripts/sign-icons.mjs).
// Beside the atlas it writes the same faces and pictograms as outlines (molen/glyph-outlines@1,
// scripts/glyph-outlines.mjs), for hosts that draw sign lettering themselves.
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'three/addons/libs/opentype.module.js';
import { TTFLoader } from 'three/addons/loaders/TTFLoader.js';
import { compileVectorFont } from '../packages/client/dist/text.mjs';
import { buildGlyphAtlas } from './glyph-atlas.mjs';
import { buildGlyphOutlines } from './glyph-outlines.mjs';
import { rasterizeSignIcon, SIGN_ICONS } from './sign-icons.mjs';

const root = fileURLToPath(new URL('../content/earth/', import.meta.url));
const source = resolve(root, 'source/fonts');
const signSource = resolve(root, 'source/sign-fonts');
const out = resolve(root, 'fonts');
const check = process.argv.includes('--check');
const chars = [
  ...Array.from({ length: 95 }, (_, i) => String.fromCodePoint(i + 32)),
  ...Array.from({ length: 224 }, (_, i) => String.fromCodePoint(i + 160)),
  ...Array.from('–—‘’“”…←↑→↓'),
].join('');
const specs = [
  ['overpass.semibold', 'Overpass-SemiBold.ttf', 600, 'Overpass', 'Overpass-OFL.txt'],
  ['overpass.regular', 'Overpass-Regular.ttf', 400, 'Overpass', 'Overpass-OFL.txt'],
  ['overpass.mono', 'OverpassMono-SemiBold.ttf', 600, 'Overpass Mono', 'Overpass-OFL.txt'],
  // OFL reserved family name: our compiled derivative has its own name.
  ['sign.serif', 'LibreBaskerville.ttf', 400, 'Molen Sign Serif', 'LibreBaskerville-OFL.txt'],
];
// Faces only storefront signs use: in the sign atlas, with no vector font. A family the OFL
// reserves the name of ships under a name of ours, as the serif does.
const signSpecs = [
  ['pacifico.regular', 'Pacifico-Regular.ttf', 400, 'Pacifico', 'Pacifico-OFL.txt', 'script'],
  ['sign.slab', 'AlfaSlabOne-Regular.ttf', 400, 'Molen Sign Slab', 'AlfaSlabOne-OFL.txt', 'slab'],
  ['anton.regular', 'Anton-Regular.ttf', 400, 'Anton', 'Anton-OFL.txt', 'condensed'],
  ['sign.round', 'LilitaOne-Regular.ttf', 400, 'Molen Sign Round', 'LilitaOne-OFL.txt', 'round'],
  [
    'sign.display',
    'AbrilFatface-Regular.ttf',
    400,
    'Molen Sign Display',
    'AbrilFatface-OFL.txt',
    'display',
  ],
  [
    'caveat-brush.regular',
    'CaveatBrush-Regular.ttf',
    400,
    'Caveat Brush',
    'CaveatBrush-OFL.txt',
    'brush',
  ],
  ['poppins.semibold', 'Poppins-SemiBold.ttf', 600, 'Poppins', 'Poppins-OFL.txt', 'geometric'],
];
/** The pictogram face: one private-use character per icon, in the order they are declared. */
const ICON_FACE = 'sign.icons';
const iconNames = Object.keys(SIGN_ICONS);
const iconChars = Object.fromEntries(
  iconNames.map((name, index) => [name, String.fromCodePoint(0xe000 + index)]),
);
await mkdir(out, { recursive: true });
async function emit(name, value, directory = out) {
  const path = resolve(directory, name);
  if (check) {
    const existing = await readFile(path).catch(() => undefined);
    const expected = typeof value === 'string' ? Buffer.from(value, 'utf8') : Buffer.from(value);
    if (existing === undefined || !existing.equals(expected))
      throw new Error(`Stale font asset: ${name}`);
  } else await writeFile(path, value);
}
const sha256 = (value) => createHash('sha256').update(value).digest('hex');
const provenance = [];
const parsedFonts = new Map();
for (const [id, file, weight, family, license] of specs) {
  const bytes = await readFile(resolve(source, file));
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  const parsed = opentype.parse(buffer);
  parsedFonts.set(id, { parsed, family, weight, file });
  const typeface = new TTFLoader().parse(buffer);
  typeface.familyName = family;
  // TTFLoader scales outlines by 100000/(unitsPerEm*72); normalize back to true em units.
  typeface.resolution = 100000 / 72;
  const supported = Array.from(chars).filter((char) => typeface.glyphs[char]);
  const kerning = {};
  // Pair adjustments use the original em, matching the normalized outlines.
  for (const left of supported)
    for (const right of supported) {
      const amount = parsed.getKerningValue(parsed.charToGlyph(left), parsed.charToGlyph(right));
      if (amount) kerning[left + right] = Math.round((amount / parsed.unitsPerEm) * 1e6) / 1e6;
    }
  const font = compileVectorFont(typeface, {
    id,
    weight,
    characters: chars,
    kerning,
    curveSegments: 6,
  });
  const serialized = `${JSON.stringify(font)}\n`;
  await emit(`${id}.json`, serialized);
  await emit(license, await readFile(resolve(source, license), 'utf8'));
  provenance.push({
    id,
    source: file,
    sourceSha256: createHash('sha256').update(bytes).digest('hex'),
    outputSha256: createHash('sha256').update(serialized).digest('hex'),
    glyphs: Object.keys(font.glyphs).length,
    triangles: Object.values(font.glyphs).reduce((sum, glyph) => sum + glyph.indices.length / 3, 0),
    license,
  });
  console.log(
    `${id}: ${Object.keys(font.glyphs).length} glyphs, ${(serialized.length / 1024).toFixed(0)} KB`,
  );
}
const signProvenance = [];
for (const [id, file, weight, family, license] of signSpecs) {
  const bytes = await readFile(resolve(signSource, file));
  const parsed = opentype.parse(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
  );
  parsedFonts.set(id, { parsed, family, weight, file });
  await emit(license, await readFile(resolve(signSource, license), 'utf8'));
  signProvenance.push({ id, family, source: file, sourceSha256: sha256(bytes), license });
}
// Storefront sign lettering: one distance-field atlas for the sign faces, shared by every sign.
// 48 texels per em keeps a sign's letters crisp at street distance; a 4-texel distance range
// antialiases them down to a few pixels tall, past which the renderer stops drawing them.
const signFaces = [
  'overpass.semibold',
  'overpass.regular',
  'sign.serif',
  ...signSpecs.map(([id]) => id),
].map((id) => {
  const { parsed, family, weight } = parsedFonts.get(id);
  return {
    id,
    font: parsed,
    family,
    weight,
    characters: chars,
    // Pair kerning for Basic Latin only: the accented pairs would treble the document.
    kerning: chars.slice(0, 95),
  };
});
const signRoles = {
  bold: 'overpass.semibold',
  sans: 'overpass.regular',
  serif: 'sign.serif',
  ...Object.fromEntries(signSpecs.map(([id, , , , , role]) => [role, id])),
};
const signAtlas = buildGlyphAtlas({
  id: 'molen.earth.signs',
  faces: [
    ...signFaces,
    {
      id: ICON_FACE,
      family: 'Molen Sign Icons',
      weight: 400,
      drawings: iconNames.map((name) => ({
        char: iconChars[name],
        draw: (emSize, range, padding) =>
          rasterizeSignIcon(SIGN_ICONS[name], emSize, range, padding),
      })),
    },
  ],
  emSize: 48,
  distanceRange: 4,
  pagePrefix: 'signs.glyphs',
  defaultFace: 'overpass.semibold',
  roles: signRoles,
  icons: { face: ICON_FACE, glyphs: iconChars },
});
// The same faces and pictograms as outlines: an index and one document per face, so a host fetches
// only the faces it draws with.
const signOutlines = buildGlyphOutlines({
  id: 'molen.earth.signs',
  faces: [
    ...signFaces,
    {
      id: ICON_FACE,
      family: 'Molen Sign Icons',
      weight: 400,
      drawings: iconNames.map((name) => ({ char: iconChars[name], shape: SIGN_ICONS[name] })),
    },
  ],
  pathPrefix: 'signs.outlines',
  defaultFace: 'overpass.semibold',
  roles: signRoles,
  icons: { face: ICON_FACE, glyphs: iconChars },
});
for (const record of signProvenance)
  record.glyphs = Object.keys(signAtlas.doc.faces[record.id].glyphs).length;
const atlasJson = `${JSON.stringify(signAtlas.doc)}\n`;
await emit('signs.glyphs.json', atlasJson);
const atlasPages = [];
for (const [index, page] of signAtlas.pages.entries()) {
  const name = signAtlas.doc.pages[index].path;
  await emit(name, page);
  atlasPages.push({ path: name, sha256: sha256(page) });
}
console.log(
  `signs.glyphs: ${Object.values(signAtlas.doc.faces).reduce((n, f) => n + Object.keys(f.glyphs).length, 0)} glyphs, ` +
    `${signAtlas.doc.pages.map((p) => `${p.width}x${p.height}`).join(', ')}, ${(atlasJson.length / 1024).toFixed(0)} KB metrics`,
);
const outlinesJson = `${JSON.stringify(signOutlines.index)}\n`;
await emit('signs.outlines.json', outlinesJson);
const outlineFaces = [];
for (const { path, doc } of signOutlines.faces) {
  const json = `${JSON.stringify(doc)}\n`;
  await emit(path, json);
  outlineFaces.push({ id: doc.id, path, sha256: sha256(json) });
}
console.log(
  `signs.outlines: ${signOutlines.faces.length} faces, ` +
    `${(signOutlines.faces.reduce((n, f) => n + JSON.stringify(f.doc).length, 0) / 1024).toFixed(0)} KB`,
);
await emit(
  'build.json',
  `${JSON.stringify(
    {
      generator: 'scripts/build-fonts.mjs',
      fonts: provenance,
      signFaces: signProvenance,
      glyphAtlases: [
        {
          id: signAtlas.doc.id,
          faces: Object.keys(signAtlas.doc.faces),
          icons: { source: 'scripts/sign-icons.mjs', count: iconNames.length },
          outputSha256: sha256(atlasJson),
          pages: atlasPages,
        },
      ],
      glyphOutlines: [
        {
          id: signOutlines.index.id,
          generator: 'scripts/glyph-outlines.mjs',
          outputSha256: sha256(outlinesJson),
          faces: outlineFaces,
        },
      ],
    },
    null,
    2,
  )}\n`,
);

// Region glyph packs (content/glyphs-*): the letters a region's place names use beyond the Latin
// faces, from a pinned font and the region's character set (scripts/build-glyph-charset.mjs).
// Each pack ships its atlas in glyphs/, with the font's license and the build's provenance.
const contentRoot = resolve(root, '..');
for (const dir of (await readdir(contentRoot))
  .filter((name) => name.startsWith('glyphs-'))
  .sort()) {
  const sourceDir = resolve(contentRoot, dir, 'source');
  const spec = JSON.parse(await readFile(resolve(sourceDir, 'glyphs.json'), 'utf8'));
  const charset = JSON.parse(await readFile(resolve(sourceDir, spec.charset), 'utf8'));
  const fontBytes = await readFile(resolve(sourceDir, spec.font));
  const font = opentype.parse(
    fontBytes.buffer.slice(fontBytes.byteOffset, fontBytes.byteOffset + fontBytes.byteLength),
  );
  const atlas = buildGlyphAtlas({
    id: spec.id,
    faces: [
      {
        id: spec.face,
        font,
        family: spec.family,
        weight: spec.weight,
        characters: charset.characters,
      },
    ],
    emSize: spec.emSize,
    distanceRange: spec.distanceRange,
    pagePrefix: spec.prefix,
    defaultFace: spec.face,
  });
  const glyphsDir = resolve(contentRoot, dir, 'glyphs');
  await mkdir(glyphsDir, { recursive: true });
  const json = `${JSON.stringify(atlas.doc)}\n`;
  await emit(`${spec.prefix}.json`, json, glyphsDir);
  const pages = [];
  for (const [index, page] of atlas.pages.entries()) {
    const name = atlas.doc.pages[index].path;
    await emit(name, page, glyphsDir);
    pages.push({ path: name, sha256: sha256(page) });
  }
  await emit('OFL.txt', await readFile(resolve(sourceDir, spec.license), 'utf8'), glyphsDir);
  const glyphs = atlas.doc.faces[spec.face].glyphs;
  // Letters the name list has and the font does not (Thai, Hangul, rare forms): those names fall
  // back to an English name or their category sign.
  const missing = Array.from(charset.characters).filter((char) => !Object.hasOwn(glyphs, char));
  await emit(
    'build.json',
    `${JSON.stringify(
      {
        generator: 'scripts/build-fonts.mjs',
        id: spec.id,
        face: spec.face,
        source: spec.font,
        sourceSha256: sha256(fontBytes),
        upstream: spec.upstream,
        charsetSha256: sha256(await readFile(resolve(sourceDir, spec.charset))),
        glyphs: Object.keys(glyphs).length,
        missing: missing.join(''),
        outputSha256: sha256(json),
        pages,
      },
      null,
      2,
    )}\n`,
    glyphsDir,
  );
  console.log(
    `${spec.prefix}: ${Object.keys(glyphs).length} glyphs (${missing.length} not in the font), ` +
      `${atlas.doc.pages.map((p) => `${p.width}x${p.height}`).join(', ')}`,
  );
}
