import {
  beam,
  chamferedRectangle,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  clay: { slot: 'wall', graph: 'plaster_lime', roughness: 0.86 },
  stone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.83 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.51 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.87 },
};
const render = (s) => rgb(s);
function sculpt(out, slot, x, z, sections, tint) {
  loft(
    out,
    slot,
    sections.map(([y, w, d, c = 0.56]) => chamferedRectangle(x, y, z, w, d, c)),
    tint,
  );
}
function stairs(out, x, z, width, rise, run, count, tint) {
  for (let i = 0; i < count; i++) {
    const t = i / count;
    B(out, 'stone', x, -0.15, z + t * run, width, rise * (1 - t) + 0.15, run / count + 0.3, tint);
  }
}

const ivory = render('d9d2bb');
const cream = render('d0c1a5');
const mist = render('bdb29a');
const red = render('a37f67');
const roof = render('8f8d7e');
const glass = render('566b67');
const shade = render('62675b');
const walk = render('b7ab90');

function gate(out, detail) {
  const z = 44.6;
  B(out, 'stone', 0, -0.2, z, 26.45, 0.51, 6.28, walk);
  for (const side of [-1, 1]) {
    B(out, 'trim', side * 7.79, -0.14, z, 4.14, 9.27, 4.49, ivory);
    sculpt(
      out,
      'trim',
      side * 7.57,
      z,
      [
        [8.34, 4.38, 4.69],
        [11.18, 4.83, 4.61],
        [12.98, 3.73, 4.21],
      ],
      ivory,
    );
    beam(out, 'trim', [side * 7.86, 10.81, z], [side * 4.09, 13.02, z], 4.2, 3.22, ivory);
    if (detail) {
      B(out, 'clay', side * 7.77, 3.27, z + 2.26, 2.21, 4.15, 0.14, mist);
      B(out, 'stone', side * 7.77, -0.15, z, 5.12, 0.48, 5.22, walk);
    }
  }
  B(out, 'trim', 0, 11.55, z, 12.51, 2.45, 4.33, ivory);
  B(out, 'metal', 0, 12.38, z + 2.23, 9.49, 0.68, 0.17, shade);
}

function emit(out, detail) {
  B(out, 'stone', 0, -0.22, 0, 107.6, 0.49, 74.4, walk);
  sculpt(
    out,
    'clay',
    0,
    -17.48,
    [
      [0.19, 64.9, 44.03, 4.72],
      [10.9, 63.1, 44.0, 4.72],
      [19.5, 56.25, 38.69, 3.98],
    ],
    cream,
  );
  sculpt(
    out,
    'roof',
    0,
    -17.48,
    [
      [19.23, 57.1, 39.61, 4.5],
      [20.14, 54.8, 37.78, 4.1],
    ],
    roof,
  );
  sculpt(
    out,
    'clay',
    0,
    9.39,
    [
      [0.18, 75.2, 24.21, 1.0],
      [10.69, 73.8, 23.95, 1.14],
      [12.51, 65.49, 21.5, 1.32],
    ],
    ivory,
  );
  B(out, 'roof', 0, 12.42, 9.41, 64.69, 0.42, 21.08, roof);
  B(out, 'metal', 0, 1.0, 21.57, 28.72, 7.94, 0.69, glass);
  B(out, 'trim', 0, 8.26, 24.23, 36.9, 1.06, 8.1, ivory);
  B(out, 'stone', 0, -0.15, 26.86, 44.1, 1.13, 13.62, walk);
  stairs(out, 0, 32.78, 30.34, 0.97, 2.84, detail === 2 ? 8 : detail ? 5 : 3, walk);
  for (const x of [-16.4, -10.65, 10.65, 16.4])
    B(out, 'trim', x, 0.9, 26.32, 0.67, 7.55, 0.62, ivory);
  for (const side of [-1, 1]) {
    B(out, 'clay', side * 42.49, 0.17, 6.79, 21.86, 6.95, 34.36, red);
    B(out, 'trim', side * 42.48, 6.89, 6.84, 22.12, 0.67, 34.89, ivory);
    B(out, 'roof', side * 42.47, 7.47, 6.85, 21.92, 0.38, 34.37, roof);
    if (detail) {
      const n = detail === 2 ? 9 : 5;
      for (let j = 0; j < n; j++) {
        const x = side * (19.25 + (31.4 * j) / (n - 1));
        const front = Math.abs(x) < 31.5 ? 21.61 : 24.04;
        B(out, 'metal', x, 2.08, front, 2.44, 3.36, 0.2, glass);
        B(out, 'trim', x + side * 1.4, 1.4, front + 0.07, 0.21, 5.16, 0.35, ivory);
      }
      for (const x of [7.47, 14.02, 21.64])
        B(out, 'metal', side * x, 2.04, -39.45, 2.61, 4.34, 0.28, glass);
    }
  }
  if (detail)
    for (const x of [-12.22, -8.15, -4.1, 0, 4.1, 8.15, 12.22])
      B(out, 'trim', x, 1.03, 22.03, 0.16, 6.91, 0.22, ivory);
  B(out, 'stone', 0, -0.16, 39.1, 22.83, 0.36, 13.86, walk);
  gate(out, detail);
}
export const buildSkyline = (out) => emit(out, 0);
export const buildDistrict = (out) => emit(out, 1);
export const buildMaster = (out) => emit(out, 2);
