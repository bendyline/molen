import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.87 },
  stone: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.94 },
  glass: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.45 },
};
const warm = rgb('ae7060'),
  red = rgb('a26658'),
  ivory = rgb('d9c6ae');
const wheat = rgb('d1bba0'),
  pale = rgb('e5d5bb'),
  green = rgb('7b8783');
const granite = rgb('b1a99b'),
  dark = rgb('535958'),
  trim = rgb('a38770');

function bigWindow(out, x, y, z, w, h, n) {
  const e = y + h * 0.63;
  quad4(out, 'glass', [x - w, y, z], [x + w, y, z], [x + w, e, z], [x - w, e, z], dark);
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / n,
      b = (Math.PI * (i + 1)) / n;
    tri(
      out,
      'glass',
      [x, e, z],
      [x + w * Math.cos(a), e + h * 0.37 * Math.sin(a), z],
      [x + w * Math.cos(b), e + h * 0.37 * Math.sin(b), z],
      dark,
    );
  }
}
function pagoda(out, y, r, d, rise, tier) {
  const k = 0.71;
  profile(
    out,
    [
      [y, r, r * d],
      [y + 0.2, r + 0.08, (r + 0.08) * d, 'trim', pale],
      [y + rise * 0.27, r * 0.88, r * 0.88 * d, 'roof', green],
      [y + rise * 0.6, r * k, r * k * d, 'roof', green],
      [y + rise, r * 0.39, r * 0.39 * d, 'roof', green],
    ],
    4,
    [0, -1.3],
    Math.PI / 4,
  );
  if (tier === 2) {
    for (const i of [-1, 1]) {
      const z = -1.3 + (i * r * d) / Math.sqrt(2);
      box(
        out,
        'trim',
        [-r / Math.sqrt(2), y - 0.17, z - 0.14],
        [r / Math.sqrt(2), y + 0.2, z + 0.14],
        ivory,
      );
    }
  }
}
function build(out, tier) {
  // Way 169444000. Centre the stairs on the projecting entry. The last third of
  // the east range steps back behind the separate frontage of way 906707009.
  box(out, 'stone', [-33, 0, -13], [33, 0.71, 18.9], granite);
  box(out, 'brick', [-32.6, 0.71, -12.6], [32.6, 14.5, 15.9], warm);
  box(out, 'brick', [-30.9, 14.48, -11.8], [31.3, 16.41, 14.17], red);
  box(out, 'trim', [-32.85, 14.41, -12.67], [32.83, 14.83, 16.03], ivory);
  box(out, 'stone', [32.9, 0, -12.8], [66.5, 0.69, 8.5], granite);
  box(out, 'brick', [32.4, 0.68, -12.45], [66.1, 13.32, 8.1], warm);
  box(out, 'trim', [32.43, 13.2, -12.53], [66.23, 13.55, 8.19], ivory);
  if (tier) {
    for (const y of [3.32, 7.29, 11.19]) {
      for (let i = 0; i < 8; i++) {
        const x = 35.1 + i * 4.07;
        box(out, 'glass', [x - 1.03, y, 8.13], [x + 1.03, y + 1.87, 8.2], dark);
      }
    }
  }
  box(out, 'plaster', [-11.3, 0.72, 15.76], [11.3, 19.56, 18.72], wheat);
  box(out, 'trim', [-11.68, 18.9, 15.45], [11.68, 19.62, 19.09], pale);
  box(out, 'plaster', [-10.44, 14.83, -10.7], [10.44, 25.41, 14.75], ivory);
  box(out, 'trim', [-10.99, 24.75, -11.06], [10.99, 25.65, 15.08], pale);
  pagoda(out, 25.6, 17.1, 0.98, 4.4, tier);
  box(out, 'plaster', [-7.56, 29.84, -7.8], [7.56, 32.38, 4.8], ivory);
  pagoda(out, 32.22, 12.82, 0.93, 3.35, tier);
  const tx = 23.03,
    tz = -2.35;
  box(out, 'plaster', [tx - 3.36, 15.12, tz - 3.36], [tx + 3.36, 33.57, tz + 3.36], ivory);
  box(out, 'plaster', [tx - 2.5, 33.56, tz - 2.5], [tx + 2.5, 37.23, tz + 2.5], ivory);
  box(out, 'trim', [tx - 2.65, 36.78, tz - 2.65], [tx + 2.65, 37.32, tz + 2.65], pale);
  const stair = tier === 2 ? 16 : tier === 1 ? 9 : 4;
  for (let i = 0; i < stair; i++) {
    const z = 18.67 + 9.77 * (1 - i / stair);
    box(out, 'stone', [-10.35, 0, 17.53], [10.35, (3.01 * (i + 1)) / stair, z], granite);
  }
  if (!tier) return;
  const n = tier === 2 ? 18 : 9;
  bigWindow(out, 0, 4.31, 18.75, 4.25, 12.78, n);
  box(out, 'glass', [-3.43, 3.02, 18.745], [3.43, 4.35, 18.768], dark);
  for (const x of [-4.74, 4.74]) {
    box(out, 'trim', [x - 0.2, 3.03, 18.71], [x + 0.2, 19.42, 18.93], pale);
  }
  const mullions = tier === 2 ? 8 : 4;
  for (let i = 0; i < mullions; i++) {
    const x = ((i - (mullions - 1) / 2) * 7.45) / mullions;
    box(out, 'trim', [x - 0.057, 4.31, 18.77], [x + 0.057, 13.13, 18.88], trim);
  }
  for (const y of [8.05, 10.7, 13.68])
    box(out, 'trim', [-4.12, y, 18.79], [4.12, y + 0.093, 18.9], trim);
  for (const side of [-1, 1]) {
    for (const y of [3.32, 7.29, 11.19]) {
      const count = tier === 2 ? 5 : 3;
      for (let i = 0; i < count; i++) {
        const x = side * (12.1 + (19.9 * (i + 0.5)) / count);
        box(out, 'glass', [x - 1.03, y, 15.93], [x + 1.03, y + 1.87, 16.0], dark);
        if (tier === 2) box(out, 'trim', [x - 1.22, y - 0.12, 15.92], [x + 1.22, y, 16.12], ivory);
      }
    }
    for (const y of [6.31, 10.37]) {
      const a = side < 0 ? -32.65 : 11.4,
        b = side < 0 ? -11.4 : 32.65;
      box(out, 'trim', [a, y, 15.88], [b, y + 0.145, 16.22], wheat);
    }
  }
  if (tier === 2) {
    for (const x of [-1.7, 0, 1.7]) {
      box(out, 'glass', [tx + x - 0.29, 25.9, tz + 3.38], [tx + x + 0.29, 32.73, tz + 3.51], dark);
    }
  }
}
export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
