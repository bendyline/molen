/** Shallow diamond curtainwall folds over the two sides of the Union Station rail corridor. */
import {
  abox,
  facade,
  fbox,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.34, metallic: 0.14 },
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.88, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.73, metallic: 0.16 },
  decks: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  green: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 1, metallic: 0 },
};

const concrete = rgb('a6aaa2');
const paving = rgb('a8a99a');
const light = rgb('aeb7ae');
const steel = rgb('788b89');
const screen = rgb('657976');
const lobby = rgb('4c6062');
const planted = rgb('727b5b');
const lawn = rgb('818967');
const glass = ['617b80', '648087', '688286', '697c7e', '556d73', '5c767a', '5f7778'].map(rgb);

const towers = [
  { x: 0, z: 0, width: 44.4, length: 65, bottom: 22.5, height: 236 },
  { x: 31.4, z: 145.9, width: 60.9, length: 43.7, bottom: 23.15, height: 241 },
];

const levels = {
  skyline: { subdivision: 1, bays: 2, trees: 2, trim: false },
  district: { subdivision: 2, bays: 8, trees: 4, trim: false },
  street: { subdivision: 3, bays: 14, trees: 6, trim: true },
  closeup: { subdivision: 5, bays: 20, trees: 9, trim: true },
};

function subdivide(out, a, b, c, index, steps) {
  const P = (u, v) => a.map((n, i) => n + (b[i] - n) * (u / steps) + (c[i] - n) * (v / steps));
  for (let row = 0; row < steps; row++) {
    for (let col = 0; col < steps - row; col++) {
      const tint = glass[(index + ((row + col * 3) % 2)) % glass.length];
      tri(out, 'glass', P(col, row), P(col + 1, row), P(col, row + 1), tint);
      if (col + row < steps - 1) {
        tri(out, 'glass', P(col + 1, row), P(col + 1, row + 1), P(col, row + 1), tint);
      }
    }
  }
}

function diamond(out, F, u, y, width, height, scale, shade, options) {
  const P = (dx, dy, depth = 0) => F.P(u + dx * width, y + dy * height, depth * scale);
  const a = P(0, 0);
  const b = P(1, 0);
  const c = P(1, 1);
  const d = P(0, 1);
  const left = P(0, 0.5);
  const right = P(1, 0.5);
  const low = P(0.5, 0);
  const high = P(0.5, 1);
  const peak = P(0.5, 0.5, 1);
  const n = options.subdivision;
  subdivide(out, a, low, left, shade, n);
  subdivide(out, b, right, low, shade, n);
  subdivide(out, c, high, right, shade, n);
  subdivide(out, d, left, high, shade, n);
  subdivide(out, low, right, peak, shade + 1, n);
  subdivide(out, right, high, peak, shade + 2, n);
  subdivide(out, high, left, peak, shade + 3, n);
  subdivide(out, left, low, peak, shade + 4, n);
}

function shaft(out, t, options) {
  const x0 = t.x - t.width / 2;
  const x1 = t.x + t.width / 2;
  const z0 = t.z - t.length / 2;
  const z1 = t.z + t.length / 2;
  const faces = [
    [facade([x0, z1], [1, 0]), t.width],
    [facade([x1, z1], [0, -1]), t.length],
    [facade([x1, z0], [-1, 0]), t.width],
    [facade([x0, z0], [0, 1]), t.length],
  ];
  const towerTop = t.height - 1.29;
  const foldStep = (towerTop - t.bottom) / 5;
  for (const [index, [F, run]] of faces.entries()) {
    const strips = run > 55 ? 2 : 1;
    const width = run / strips;
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < strips; col++) {
        const phase = 5 + ((row + index + col * 3) % 3);
        diamond(
          out,
          F,
          col * width,
          t.bottom + row * foldStep,
          width,
          foldStep,
          strips === 1 ? 1.65 : 1.31,
          phase,
          options,
        );
      }
    }
    fbox(out, 'trim', F, 0, run, towerTop - 0.02, t.height, -0.3, 0.22, steel);
    if (options.trim) {
      const edge = Math.max(2, Math.round(run / 5.1));
      for (let u = 1; u < edge; u++) {
        const x = (run * u) / edge;
        fbox(
          out,
          'glass',
          F,
          x - 0.04,
          x + 0.04,
          t.height - 1.26,
          t.height - 0.17,
          0.22,
          0.246,
          light,
        );
      }
    }
  }
  abox(out, 'trim', [x0 + 0.1, towerTop - 0.32, z0 + 0.1], [x1 - 0.1, t.height, z1 - 0.1], screen);
}

function podium(out, x0, x1, z0, z1, options, tall) {
  abox(out, 'decks', [x0 - 3.5, 0, z0 - 3.5], [x1 + 3.9, 0.52, z1 + 3.5], paving);
  abox(out, 'glass', [x0, 0.5, z0], [x1, 22.45, z1], lobby);
  abox(out, 'concrete', [x0 - 0.81, 22.04, z0 - 0.85], [x1 + 0.83, 24.51, z1 + 0.84], concrete);
  abox(out, 'decks', [x0 + 2.27, 24.45, z0 + 2.14], [x1 - 3.09, 24.83, z1 - 1.96], paving);
  const faces = [
    [facade([x0, z1], [1, 0]), x1 - x0],
    [facade([x1, z1], [0, -1]), z1 - z0],
    [facade([x1, z0], [-1, 0]), x1 - x0],
    [facade([x0, z0], [0, 1]), z1 - z0],
  ];
  for (const [F, run] of faces) {
    const count = Math.max(1, Math.round((options.bays * run) / 105));
    const pitch = run / (count + 1);
    for (let i = 1; i <= count; i++) {
      const u = i * pitch;
      if (tall && i > count * 0.35 && i < count * 0.65) continue;
      fbox(out, 'trim', F, u - 0.19, u + 0.19, 0.62, 22.4, 0.015, 0.28, steel);
    }
    if (options.trim) {
      for (const y of [5.97, 10.88, 17.32]) {
        fbox(out, 'trim', F, 0, run, y - 0.09, y + 0.09, 0.015, 0.308, steel);
      }
    }
  }
}

function park(out, options) {
  const x0 = -18.7;
  const x1 = 43.28;
  const z0 = 38.75;
  const z1 = 106.73;
  abox(out, 'concrete', [x0, 21.71, z0], [x1, 24.95, z1], concrete);
  const lanes = [
    [-16.43, -7.8, 41.1, 101.22],
    [10.12, 22.4, 52.18, 102.2],
    [28.26, 40.79, 47.77, 96.9],
  ];
  for (const [i, [a, b, low, high]] of lanes.entries()) {
    abox(out, 'green', [a, 24.94, low], [b, 25.47, high], i === 1 ? lawn : planted);
    for (let j = 1; j <= options.trees; j++) {
      if (options.subdivision === 1 && i === 1) continue;
      const z = low + ((high - low) * j) / (options.trees + 1);
      const x = a + (b - a) * (j % 2 === 0 ? 0.73 : 0.33);
      abox(out, 'green', [x - 1.59, 25.47, z - 1.12], [x + 1.59, 25.93, z + 1.12], lawn);
    }
  }
  for (const x of [x0, x1]) {
    abox(out, 'trim', [x - 0.35, 20.86, z0], [x + 0.35, 22.77, z1], steel);
    abox(out, 'glass', [x - 0.13, 25.0, z0], [x + 0.13, 26.03, z1], screen);
  }
}

function build(out, options) {
  podium(out, -58.4, 47.9, -53.5, 39.8, options, false);
  podium(out, -14.2, 76.8, 105.3, 182.6, options, true);
  park(out, options);
  for (const tower of towers) shaft(out, tower, options);
}

export const buildSkyline = (out) => build(out, levels.skyline);
export const buildDistrict = (out) => build(out, levels.district);
export const buildStreet = (out) => build(out, levels.street);
export const buildCloseup = (out) => build(out, levels.closeup);
