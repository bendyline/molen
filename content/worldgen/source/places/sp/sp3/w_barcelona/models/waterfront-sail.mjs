/** Thin asymmetric glass sail and waterfront volumes at the W Barcelona hotel. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'concrete_plain', slot: 'wall', roughness: 0.84, metallic: 0 },
  ground: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.89, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.74, metallic: 0.08 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.43, metallic: 0.21 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.23, metallic: 0.19 },
  water: { localRef: 'palette:#baf8f3', slot: 'window', roughness: 0.26, metallic: 0 },
};
const tint = (color, value) => color.map((c) => c * value);
const glass = [0.16, 0.358, 0.393];
const pearl = [0.76, 0.769, 0.725];
const dark = [0.23, 0.313, 0.305];
const face = (out, slot, vertices, color) =>
  quad(out, slot, vertices, normalFor(...vertices.slice(0, 3)), color);
const triangle = (out, slot, vertices, color) =>
  out.addTriangle(
    slot,
    'palette:#ffffff',
    vertices,
    normalFor(...vertices),
    [
      [0, 0],
      [1, 0],
      [0, 1],
    ],
    color,
  );
const layout = {
  master: { rings: 27, bays: 27, side: 7, rows: 27, detail: true },
  district: { rings: 18, bays: 13, side: 4, rows: 18, detail: true },
  skyline: { rings: 11, bays: 7, side: 2, rows: 10, detail: false },
};

function profile(u, t, sign, offset = 0) {
  const left = -29.1 + 3.9 * t + 4.3 * Math.pow(t, 8);
  const right = 28.2 - 29.2 * t - 15.4 * Math.pow(t, 2.6);
  const x = left + (right - left) * u;
  const d = (0.84 + 0.16 * (1 - t)) * (8 + 2.25 * Math.sin(Math.PI * u));
  return [x, 9 + 89.8 * t, sign * (d + offset) - 2.4 * t];
}
function sail(out, tier) {
  const { rings, bays, side, rows, detail } = layout[tier];
  for (const sign of [-1, 1]) {
    const emit = (slot, points, color) =>
      face(out, slot, sign > 0 ? points : points.reverse(), color);
    for (let j = 0; j < rings; j++) {
      const lo = j / rings,
        hi = (j + 1) / rings;
      for (let i = 0; i < bays; i++) {
        const a = i / bays,
          b = (i + 1) / bays;
        const p = (u, t, d) => profile(u, t, sign, d);
        const value = (sign > 0 ? 0.81 : 1.04) + ((13 * i + 7 * j + 5 * sign + 13) % 11) * 0.023;
        emit('glass', [p(a, lo), p(b, lo), p(b, hi), p(a, hi)], tint(glass, value));
        if (!detail) continue;
        const width = Math.min(0.016, 0.061 / bays);
        emit(
          'trim',
          [p(a, lo, 0.105), p(a + width, lo, 0.105), p(a + width, hi, 0.105), p(a, hi, 0.105)],
          tint(dark, 0.91),
        );
      }
    }
    for (let j = 1; j < rows; j++) {
      const t = j / rows;
      for (let i = 0; i < bays; i++) {
        const a = i / bays,
          b = (i + 1) / bays;
        const p = (u, h) => profile(u, h, sign, 0.13);
        emit(
          'trim',
          [p(a, t - 0.0024), p(b, t - 0.0024), p(b, t + 0.0008), p(a, t + 0.0008)],
          tint(dark, 1.11),
        );
      }
    }
  }
  for (const u of [0, 1]) {
    for (let j = 0; j < rings; j++) {
      const lo = j / rings,
        hi = (j + 1) / rings;
      for (let i = 0; i < side; i++) {
        const edge = (v, t) => {
          const a = profile(u, t, 1),
            b = profile(u, t, -1);
          return [
            a[0] + (u === 0 ? -1 : 1) * 0.55 * Math.sin(Math.PI * v),
            a[1],
            a[2] + (b[2] - a[2]) * v,
          ];
        };
        const a = i / side,
          b = (i + 1) / side;
        const points = [edge(a, lo), edge(b, lo), edge(b, hi), edge(a, hi)];
        face(
          out,
          'glass',
          u === 1 ? points : points.reverse(),
          tint(glass, 0.64 + ((j + 3 * i) % 7) * 0.052),
        );
      }
    }
  }
  const center = profile(0.5, 1, 1);
  const hub = [center[0], center[1], -2.4];
  for (const sign of [-1, 1]) {
    for (let i = 0; i < bays; i++) {
      const a = profile(i / bays, 1, sign),
        b = profile((i + 1) / bays, 1, sign);
      triangle(out, 'roof', sign > 0 ? [hub, a, b] : [hub, b, a], tint(dark, 1.16));
    }
  }
  triangle(out, 'roof', [hub, profile(0, 1, -1), profile(0, 1, 1)], dark);
  triangle(out, 'roof', [hub, profile(1, 1, 1), profile(1, 1, -1)], dark);
}

function podium(out, tier) {
  box(out, 'ground', [-57, 0, -19], [51, 0.54, 40], tint(pearl, 0.89));
  box(out, 'glass', [-51, 0.54, -16], [46, 5.25, 22], tint(glass, 0.78));
  box(out, 'wall', [-55, 5.25, -18], [48, 6.23, 25], pearl);
  box(out, 'glass', [-42, 6.23, -15], [33, 10.9, 13.72], glass);
  box(out, 'wall', [-43, 10.9, -16], [35, 11.73, 14.15], tint(pearl, 1.01));
  box(out, 'roof', [29, 5.25, 4], [50, 6.03, 36], tint(pearl, 0.94));
  box(out, 'roof', [-44, 5.28, 25], [27, 5.63, 39], tint(pearl, 0.94));
  box(out, 'water', [-38, 5.64, 29], [4, 5.69, 36], [0.097, 0.46, 0.47]);
  box(out, 'wall', [-38, 5.63, 36], [4, 5.81, 36.3], tint(pearl, 0.8));
  box(out, 'wall', [-42, 0.53, 19.9], [-37, 5.27, 21.62], tint(pearl, 0.86));
  box(out, 'wall', [6, 0.53, 19.9], [10, 5.27, 21.62], tint(pearl, 0.86));
  box(out, 'wall', [29, 0.53, 19.9], [33, 5.27, 21.62], tint(pearl, 0.86));
  box(out, 'wall', [-43, 4.78, 22], [-5, 5.33, 28], tint(pearl, 0.82));
  if (tier === 'skyline') return;
  const n = tier === 'master' ? 45 : 20;
  for (let i = 0; i < n; i++) {
    const x = -50 + (95 * i) / n;
    for (const z of [-16.08, 22.08]) {
      face(
        out,
        'trim',
        [
          [x, 0.54, z],
          [x + 0.094, 0.54, z],
          [x + 0.094, 5.21, z],
          [x, 5.21, z],
        ],
        dark,
      );
    }
  }
  for (let i = 0; i < 6; i++) {
    const step = 0.35 * i;
    box(
      out,
      'ground',
      [35, 0.52 + step, 25 - 0.67 * i],
      [48, 0.87 + step, 29 - 0.54 * i],
      tint(pearl, 0.96),
    );
  }
}

const build = (out, tier) => {
  podium(out, tier);
  sail(out, tier);
};
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
