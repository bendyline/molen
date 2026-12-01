/** The Barnes Foundation's limestone galleries, Light Box and reflecting pool. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', metallic: 0, roughness: 0.86 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.16, roughness: 0.42 },
  lightbox: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    metallic: 0.06,
    roughness: 0.61,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.92],
    doubleSided: true,
  },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.88 },
  trim: { slot: 'trim', graph: 'metal_painted', metallic: 0.21, roughness: 0.63 },
  garden: { slot: 'trim', localRef: 'palette:#ffffff', metallic: 0, roughness: 0.92 },
};

const stone = ['bcae97', 'b8aa93', 'c3b7a0', 'b2a590', 'c3b69c'].map(rgb);
const seam = rgb('948b77');
const deck = rgb('a7a391');
const shade = rgb('686d65');
const grass = rgb('7d8966');
const dark = rgb('536463');
const teal = rgb('608785');
const pale = ['c6ccc2', 'c8ccbd', 'c2c7be', 'c6c9c2'].map(rgb);
const crown = ['8f6b56', '8e705a', '8d5d51'].map(rgb);

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function plates(out, block, divisions, rows) {
  const [x0, z0, x1, z1, top] = block;
  box(out, 'base', [x0 - 0.12, 0, z0 - 0.11], [x1 + 0.12, 0.62, z1 + 0.13], deck);
  box(out, 'stone', [x0, 0.5, z0], [x1, top, z1], stone[1]);
  box(
    out,
    'roof',
    [x0 + 0.31, top - 0.08, z0 + 0.23],
    [x1 - 0.31, top + 0.024, z1 - 0.23],
    z0 > 2 ? grass : shade,
  );
  const sides = [
    [x0, x1, z0, -1, true],
    [x0, x1, z1, 1, true],
    [z0, z1, x0, -1, false],
    [z0, z1, x1, 1, false],
  ];
  for (const [lo, hi, edge, side, alongX] of sides) {
    const count = Math.max(3, Math.round((divisions * (hi - lo)) / 72));
    for (let row = 0; row < rows; row++) {
      const y0 = 0.61 + ((top - 0.61) * row) / rows;
      const y1 = 0.61 + ((top - 0.61) * (row + 1)) / rows;
      for (let i = 0; i < count; i++) {
        const offset = (r) => (Math.sin(r * 1.7 + row * 1.6) * 0.21) / count;
        const a = lo + (hi - lo) * (i / count + (i === 0 ? 0 : offset(i)));
        const b = lo + (hi - lo) * ((i + 1) / count + (i + 1 === count ? 0 : offset(i + 1)));
        const p = (u, y) => (alongX ? [u, y, edge + side * 0.024] : [edge + side * 0.024, y, u]);
        const points = [
          p(a + 0.024, y0 + 0.02),
          p(b - 0.024, y0 + 0.02),
          p(b - 0.024, y1 - 0.025),
          p(a + 0.024, y1 - 0.025),
        ];
        if (alongX !== side > 0) points.reverse();
        face(out, 'stone', points, stone[(i * 3 + row + 2 * side + 4) % stone.length]);
      }
    }
  }
}

function lightbox(out, detail) {
  const a = [-35.8, 12.61, -5.77];
  const b = [49.544, 18.5928, 8.047];
  box(out, 'lightbox', a, b, pale[0]);
  box(out, 'roof', [-35.53, 18.46, -5.52], [49.29, 18.5828, 7.81], shade);
  box(out, 'trim', [-35.86, 12.54, -5.81], [49.57, 12.77, 8.09], pale[2]);
  const panes = detail.divisions > 10 ? detail.divisions : 10;
  for (const z of [a[2], b[2]]) {
    const s = Math.sign(z);
    for (let i = 0; i < panes; i++) {
      const x0 = a[0] + ((b[0] - a[0]) * i) / panes;
      const x1 = a[0] + ((b[0] - a[0]) * (i + 1)) / panes;
      const p = [
        [x0 + 0.034, a[1] + 0.19, z + s * 0.029],
        [x1 - 0.034, a[1] + 0.19, z + s * 0.029],
        [x1 - 0.034, b[1] - 0.06, z + s * 0.029],
        [x0 + 0.034, b[1] - 0.06, z + s * 0.029],
      ];
      if (s < 0) p.reverse();
      face(out, 'lightbox', p, pale[i % pale.length]);
      if (detail.divisions > 10)
        box(
          out,
          'trim',
          [x1 - 0.027, a[1] + 0.15, z - 0.04],
          [x1 + 0.027, b[1] - 0.04, z + 0.04],
          seam,
        );
    }
  }
}

function entry(out, detail) {
  box(out, 'glass', [-25.6, 0.65, 21.85], [-8.7, 7.8, 22.3], dark);
  box(out, 'stone', [-26.9, 6.75, 21.8], [-7.3, 7.26, 28.4], stone[2]);
  box(out, 'glass', [-26.8, 0.64, 22.19], [-8.0, 6.92, 22.35], dark);
  box(out, 'base', [-34.0, 0, 26.05], [33.9, 0.45, 40.2], deck);
  box(out, 'garden', [-30.8, 0.435, 28.93], [28.9, 0.52, 34.77], teal);
  for (const z of [28.62, 34.8]) box(out, 'base', [-31.25, 0.45, z], [29.31, 0.71, z + 0.25], deck);
  box(out, 'base', [-24.45, 0.48, 21.75], [-11.7, 0.91, 37.28], deck);
  if (detail.divisions < 10) return;
  for (let i = 1; i <= 8; i++) {
    const x = -26.47 + i * 2.02;
    box(out, 'trim', [x - 0.047, 0.68, 22.29], [x + 0.047, 6.9, 22.43], shade);
  }
}

function trees(out, detail) {
  if (detail.divisions < 10) return;
  const n = detail.divisions > 20 ? 9 : 6;
  for (let i = 0; i < 8; i++) {
    const x = -2.6 + i * 3.97;
    const z = 38.58 + Math.sin(i * 1.25) * 0.13;
    const h = 2.38 + Math.sin(i * 2.16) * 0.33;
    beam(out, 'trim', [x, 0.52, z], [x + 0.05, h + 1.62, z], 0.16, 0.15, shade);
    loft(
      out,
      'garden',
      [
        [h, 0.67],
        [h + 1.04, 1.42],
        [h + 1.84, 0.87],
        [h + 2.05, 0.18],
      ].map(([y, r]) => radialRing(y, r, r * 0.72, n, [x + Math.sin(i) * 0.28, z])),
      crown[i % crown.length],
    );
  }
}

function build(out, detail) {
  plates(out, [-47.2, -28.16, 39.3, -6.21, 13.93], detail.divisions, detail.rows);
  plates(out, [-46.5, 7.65, 32.3, 21.96, 12.89], detail.divisions, detail.rows);
  plates(out, [-48.7, -12.9, -36.0, 20.1, 12.89], detail.divisions, detail.rows);
  box(out, 'glass', [-35.54, 0.52, -6.3], [37.43, 12.66, 7.8], dark);
  lightbox(out, detail);
  entry(out, detail);
  trees(out, detail);
}

export const buildSkyline = (out) => build(out, { divisions: 5, rows: 1 });
export const buildDistrict = (out) => build(out, { divisions: 12, rows: 3 });
export const buildStreet = (out) => build(out, { divisions: 21, rows: 4 });
export const buildCloseup = (out) => build(out, { divisions: 35, rows: 6 });
