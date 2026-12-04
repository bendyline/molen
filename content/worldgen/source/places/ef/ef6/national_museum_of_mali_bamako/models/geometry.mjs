import {
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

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

const ochre = render('b48861');
const clay = render('c2986e');
const tawny = render('a67e53');
const stone = render('a89272');
const top = render('9b9279');
const dark = render('554f43');
const walk = render('baa88b');
const glass = render('727c6b');

function clayGallery(out, x, z, y, w, d, height, detail, tint, angle) {
  const n = detail === 2 ? 30 : detail ? 16 : 8;
  const q = (Cy, width, depth) =>
    Array.from({ length: n }, (_, i) => {
      const a = angle - (i * 2 * Math.PI) / n;
      const c = Math.cos(a);
      const s = Math.sin(a);
      const m = 1 / Math.sqrt(Math.sqrt(c * c * c * c + s * s * s * s));
      return [x + width * 0.5 * c * m, Cy, z + depth * 0.5 * s * m];
    });
  loft(out, 'stone', [q(-0.18, w + 0.67, d + 0.77), q(y + 0.51, w + 0.4, d + 0.52)], stone);
  loft(out, 'clay', [q(y + 0.46, w, d), q(y + height, w * 0.93, d * 0.97)], tint);
  loft(
    out,
    'roof',
    [q(y + height - 0.16, w * 0.951, d * 0.994), q(y + height + 0.31, w * 0.945, d * 0.982)],
    top,
  );
  if (detail) {
    const n = detail === 2 ? 9 : 5;
    for (let i = 0; i < n; i++) {
      const p0 = (i + 0.23) / n - 0.5;
      const p1 = (i + 0.57) / n - 0.5;
      const z0 = z + d * 0.5 * Math.sqrt(Math.sqrt(Math.max(0, 1 - Math.pow(p0 * 2, 4))));
      const z1 = z + d * 0.5 * Math.sqrt(Math.sqrt(Math.max(0, 1 - Math.pow(p1 * 2, 4))));
      const face = [
        [x + w * p0, y + height * 0.68, z0 + 0.065],
        [x + w * p1, y + height * 0.68, z1 + 0.065],
        [x + w * p1 * 0.95, y + height * 0.84, z + (z1 - z) * 0.97 + 0.065],
        [x + w * p0 * 0.95, y + height * 0.84, z + (z0 - z) * 0.97 + 0.065],
      ];
      quad(out, 'metal', face, normalFor(...face), dark);
    }
  }
}

function emit(out, detail) {
  B(out, 'stone', 0, -0.21, 0.73, 81.46, 0.48, 61.46, walk);
  clayGallery(out, -25.2, 3.67, 0.11, 26.33, 37.1, 8.18, detail, ochre, -0.11);
  clayGallery(out, 24.54, -10.42, 0.16, 25.91, 31.93, 7.41, detail, clay, -0.08);
  clayGallery(out, -3.89, -17.76, 0.14, 22.67, 20.73, 5.89, detail, tawny, -0.13);
  clayGallery(out, 20.6, 13.89, 0.11, 24.52, 13.9, 6.38, detail, ochre, -0.04);
  sculpt(
    out,
    'stone',
    21.08,
    24.64,
    [
      [0.26, 25.43, 10.1, 1.28],
      [9.38, 24.24, 8.26, 0.78],
    ],
    stone,
  );
  sculpt(
    out,
    'trim',
    21.08,
    24.72,
    [
      [9.18, 25.35, 9.4, 0.7],
      [9.77, 24.81, 9.21, 0.79],
    ],
    top,
  );
  B(out, 'stone', 21.14, -0.16, 30.61, 33.29, 0.96, 6.71, walk);
  stairs(out, 21.14, 33.66, 18.33, 0.8, 2.34, detail === 2 ? 7 : detail ? 5 : 3, walk);
  const frontage = (height, offset) => 29.69 - ((height - 0.26) * 0.92) / 9.12 + offset;
  const panel = (slot, x, width, low, high, offset, color) => {
    const left = x - width / 2;
    const right = x + width / 2;
    const face = [
      [left, low, frontage(low, offset)],
      [right, low, frontage(low, offset)],
      [right, high, frontage(high, offset)],
      [left, high, frontage(high, offset)],
    ];
    quad(out, slot, face, normalFor(...face), color);
  };
  for (const x of [12.94, 16.89, 21.1, 25.31, 29.35]) {
    panel('metal', x, 1.56, 0.83, 7.55, 0.026, dark);
    if (detail) {
      panel('metal', x + 0.18, 0.1, 1.07, 7.11, 0.051, glass);
      panel('trim', x, 1.66, 7.78, 7.94, 0.038, walk);
    }
  }
  const court = [
    [-12.11, -0.15, 12.52, 8.77, 0.51, 18.7],
    [3.21, -0.15, 6.71, 7.34, 0.35, 37.61],
    [8.42, -0.12, -22.89, 38.97, 0.34, 5.06],
  ];
  for (const [x, y, z, w, h, d] of court) B(out, 'stone', x, y, z, w, h, d, walk);
  B(out, 'clay', -4.86, 0.19, 20.91, 13.49, 2.12, 1.06, tawny);
  B(out, 'clay', -13.44, 0.18, 9.14, 0.88, 1.71, 16.52, tawny);
  B(out, 'clay', 13.13, 0.26, -8.93, 0.87, 2.12, 31.36, tawny);
  if (detail === 2)
    for (const x of [13.4, 17.1, 21.3, 25.18, 29.93]) {
      for (const y of [2.15, 3.34, 4.74, 6.28, 8.11])
        panel('stone', x + 0.68, 1.41, y, y + 0.24, 0.019, Math.round(x + y) % 2 ? stone : walk);
    }
}
export const buildSkyline = (out) => emit(out, 0);
export const buildDistrict = (out) => emit(out, 1);
export const buildMaster = (out) => emit(out, 2);
