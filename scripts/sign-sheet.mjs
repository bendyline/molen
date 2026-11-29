// Review sheets for storefront signs, drawn in Node with no browser or GPU.
//
//   node scripts/sign-sheet.mjs --icons [--out .artifacts/signs/icons.png]
//
// --icons draws every pictogram of scripts/sign-icons.mjs the way a sign material would: from its
// distance field at the atlas's resolution, magnified, so what softens or closes up at 48 texels
// to the em shows here before the atlas is rebuilt.
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rasterizeSignIcon, SIGN_ICONS } from './sign-icons.mjs';
import { blend, createImage, encodePng, label, sampleField } from './sign-sheet-draw.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const option = (name, fallback) => {
  const at = args.indexOf(name);
  return at >= 0 && args[at + 1] !== undefined ? args[at + 1] : fallback;
};

async function iconSheet() {
  const EM = 48,
    RANGE = 4,
    PADDING = 5,
    CELL = 190,
    DRAWN = 150,
    COLUMNS = 8;
  const names = Object.keys(SIGN_ICONS);
  const rows = Math.ceil(names.length / COLUMNS);
  const image = createImage(COLUMNS * CELL, rows * (CELL + 22), [238, 232, 220]);
  names.forEach((name, index) => {
    const { size, image: field } = rasterizeSignIcon(SIGN_ICONS[name], EM, RANGE, PADDING);
    const left = (index % COLUMNS) * CELL + (CELL - DRAWN) / 2,
      top = Math.floor(index / COLUMNS) * (CELL + 22) + 12;
    // Alternate dark-on-light and light-on-dark plates, as signs do.
    const dark = (index + Math.floor(index / COLUMNS)) % 2 === 1;
    const plate = dark ? [38, 52, 68] : [246, 242, 232],
      ink = dark ? [248, 240, 220] : [40, 60, 52];
    const texels = EM / DRAWN;
    for (let y = -8; y < DRAWN + 8; y++)
      for (let x = -8; x < DRAWN + 8; x++) {
        blend(image, left + x, top + y, plate, 1);
        const value = sampleField(
          field,
          size,
          size,
          PADDING + (x + 0.5) * texels,
          PADDING + (y + 0.5) * texels,
        );
        // The sign material's coverage: distance in texels over the pixel's footprint.
        const distance = ((value / 255 - 0.5) * 2 * RANGE) / texels;
        blend(image, left + x, top + y, ink, Math.min(1, Math.max(0, distance + 0.5)));
      }
    // And at the size a sign across the street shows it.
    const small = 22;
    for (let y = 0; y < small; y++)
      for (let x = 0; x < small; x++) {
        const step = EM / small;
        const value = sampleField(
          field,
          size,
          size,
          PADDING + (x + 0.5) * step,
          PADDING + (y + 0.5) * step,
        );
        const distance = Math.max(1 / step, 0.5 / RANGE) * (value / 255 - 0.5) * 2 * RANGE;
        blend(image, left + DRAWN - small + 6 + x, top - 6 + y, plate, 1);
        blend(
          image,
          left + DRAWN - small + 6 + x,
          top - 6 + y,
          ink,
          Math.min(1, Math.max(0, distance + 0.5)),
        );
      }
    label(image, name, left - 6, top + DRAWN + 12);
  });
  return image;
}

const mode = args.includes('--icons') ? 'icons' : args.includes('--signs') ? 'signs' : undefined;
{
  if (mode === undefined) {
    console.error(
      'usage: node scripts/sign-sheet.mjs --icons | --signs [--filter text] [--start n] [--count n] [--view degrees] [--out file.png]',
    );
    process.exit(1);
  }
  const out = resolve(root, option('--out', `.artifacts/signs/${mode}.png`));
  await mkdir(dirname(out), { recursive: true });
  let sheet;
  if (mode === 'icons') sheet = await iconSheet();
  else {
    const { signSheet } = await import('./sign-sheet-signs.mjs');
    const filter = option('--filter', undefined);
    const drawn = await signSheet(root, {
      view: Number(option('--view', '24')),
      start: Number(option('--start', '0')),
      count: Number(option('--count', '44')),
      ...(filter !== undefined ? { filter: filter.toLowerCase() } : {}),
    });
    sheet = drawn.image;
    console.log(
      `${drawn.signs} signs, ${drawn.triangles} triangles, ${drawn.fallbacks} left to their models`,
    );
  }
  await writeFile(out, encodePng(sheet));
  console.log(`${out}: ${sheet.width}x${sheet.height}`);
}
