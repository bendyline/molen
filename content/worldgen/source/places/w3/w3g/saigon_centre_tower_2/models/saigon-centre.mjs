/** Phase-two Saigon Centre office and residence tower with its retail podium. */
import {
  beam,
  chamferedRectangle,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.29, roughness: 0.29 },
  trim: { slot: 'trim', graph: 'metal_painted', metallic: 0.26, roughness: 0.49 },
  wall: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.87 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.88 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.86 },
};
const glazing = rgb('476f89');
const blue = rgb('5b849b');
const lobby = rgb('3e5763');
const white = rgb('e0e0d8');
const silver = rgb('a3b4b9');
const warm = rgb('cbc3ad');
const bronze = rgb('9c8c76');
const slate = rgb('747e83');
const green = rgb('788c6d');

function volume(out, slot, x, z, width, depth, low, high, tint, cut = 0.8) {
  loft(
    out,
    slot,
    [
      chamferedRectangle(x, low, z, width, depth, cut),
      chamferedRectangle(x, high, z, width, depth, cut),
    ],
    tint,
  );
}

function zone(out, detail, section) {
  const { x, z, width, depth, low, high, tint, courses } = section;
  volume(out, 'glass', x, z, width, depth, low, high, tint, 1.6);
  for (const side of [-1, 1]) {
    const zz = z + (side * depth) / 2;
    const edge = x + (side * width) / 2;
    for (let i = 0; i < detail.lines; i++) {
      const p = (i + 0.75) / detail.lines - 0.5;
      const px = x + p * (width - 6.0);
      const pz = z + p * (depth - 6.2);
      box(out, 'trim', [px - 0.047, low, zz - 0.062], [px + 0.047, high, zz + 0.062], silver);
      box(out, 'trim', [edge - 0.06, low, pz - 0.046], [edge + 0.06, high, pz + 0.046], silver);
    }
  }
  for (let k = detail.belts; k < courses; k += detail.belts) {
    const y = low + ((high - low) * k) / courses;
    volume(out, 'trim', x, z, width + 0.14, depth + 0.14, y, y + 0.13, slate, 1.6);
  }
}
function tower(out, detail) {
  zone(out, detail, {
    x: -0.4,
    z: 0.8,
    width: 44.7,
    depth: 46.1,
    low: 26.4,
    high: 113.3,
    tint: glazing,
    courses: 19,
  });
  zone(out, detail, {
    x: 0.62,
    z: 0.15,
    width: 46.5,
    depth: 43.0,
    low: 112.86,
    high: 187.7,
    tint: blue,
    courses: 17,
  });
  volume(out, 'roof', 0.6, 0.19, 45.4, 42.6, 187.55, 188.29, slate, 1.8);
  volume(out, 'trim', 1.9, -0.7, 31.1, 29.3, 187.6, 193.7, white, 1.7);
  volume(out, 'trim', 0.56, 0.18, 46.8, 43.3, 185.65, 186.16, white, 1.65);
  for (const edge of [
    { x: -20.75, z: 23.87, width: 1.58, depth: 0.89, low: 27.2, high: 112.96 },
    { x: -16.95, z: 23.87, width: 2.53, depth: 0.74, low: 47.8, high: 112.8 },
    { x: 17.4, z: 23.87, width: 1.11, depth: 0.64, low: 27.3, high: 112.9 },
    { x: 23.92, z: 14.4, width: 0.95, depth: 3.2, low: 111.9, high: 188.17 },
    { x: 23.92, z: 6.4, width: 0.82, depth: 2.6, low: 123.8, high: 188.17 },
    { x: -22.9, z: -14.1, width: 0.75, depth: 2.3, low: 114.1, high: 186.2 },
    { x: 16.4, z: -21.48, width: 1.66, depth: 0.79, low: 113.6, high: 187.3 },
  ]) {
    box(
      out,
      'trim',
      [edge.x - edge.width / 2, edge.low, edge.z - edge.depth / 2],
      [edge.x + edge.width / 2, edge.high, edge.z + edge.depth / 2],
      white,
    );
  }
  volume(out, 'wall', 0.3, 0.6, 46.9, 47.9, 111.75, 112.46, white, 1.8);
}

function podium(out, detail) {
  const x = 18.25,
    z = 1.4;
  volume(out, 'base', x, z, 95.1, 64.1, 0, 0.47, warm, 5.6);
  volume(out, 'glass', x, z, 91.7, 61.4, 0.45, 26.7, lobby, 5.7);
  volume(out, 'wall', x, z, 92.6, 62, 10.6, 23.95, bronze, 5.5);
  volume(out, 'roof', x, z, 91.6, 60.4, 26.18, 26.77, slate, 5.9);
  for (const y of [4.7, 9.8, 15.3, 20.6, 24.9])
    volume(out, 'trim', x, z, 93.05, 62.55, y, y + 0.44, white, 5.6);
  box(out, 'glass', [-13.2, 0.47, 32.0], [15.4, 10.55, 32.48], blue);
  box(out, 'trim', [-16.8, 6.21, 31.83], [18.8, 6.93, 37.4], white);
  for (const p of [-14.4, 16.8])
    box(out, 'wall', [p - 0.38, 0.47, 36.23], [p + 0.38, 6.29, 36.95], warm);
  const columns = detail.pattern;
  const step = 80 / columns;
  for (let i = 0; i < columns; i++) {
    const xx = x - 40 + i * step;
    box(out, 'trim', [xx - 0.095, 0.47, 32.11], [xx + 0.095, 10.55, 32.35], silver);
    if (columns < 10) continue;
    for (let j = 0; j < 3; j++) {
      const y = 12.0 + j * 4.25;
      const middle = xx + step / 2;
      beam(out, 'trim', [xx + 0.26, y, 32.665], [middle, y + 1.45, 32.665], 0.11, 0.17, white);
      beam(
        out,
        'trim',
        [middle, y + 1.45, 32.665],
        [xx + step - 0.26, y, 32.665],
        0.11,
        0.17,
        white,
      );
    }
  }
  if (columns < 10) return;
  for (const center of [34.7, 49.2]) {
    volume(out, 'wall', center, 16.3, 12.0, 8.5, 26.75, 27.25, silver, 1.2);
    volume(out, 'roof', center, 16.3, 11.65, 8.0, 27.25, 27.5, green, 1.1);
  }
}

function build(out, detail) {
  tower(out, detail);
  podium(out, detail);
}
export const buildSkyline = (out) => build(out, { lines: 2, belts: 10, pattern: 4 });
export const buildDistrict = (out) => build(out, { lines: 6, belts: 4, pattern: 11 });
export const buildStreet = (out) => build(out, { lines: 10, belts: 2, pattern: 15 });
export const buildCloseup = (out) => build(out, { lines: 15, belts: 1, pattern: 21 });
