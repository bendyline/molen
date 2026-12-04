/** Hans Hollein's 2001 Interbank headquarters, curved metallic screen and stone podium. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  prism,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.89, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.42, metallic: 0.29 },
  deck: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.86, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.84, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.31, metallic: 0.17 },
};

const silver = [0.733, 0.76, 0.759];
const shadowSilver = [0.503, 0.56, 0.555];
const stone = [0.414, 0.412, 0.372];
const grayDeck = [0.55, 0.555, 0.515];
const glass = [0.189, 0.31, 0.346];
const paleGlass = [0.314, 0.438, 0.458];
const tint = (color, factor) => color.map((v) => v * factor);
const towerBottom = 6;
const screenTop = 85.8;
const angle0 = -1.21;
const angle1 = 1.21;

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

function shift(y) {
  return 5 * Math.max(0, (y - 13) / (88 - 13));
}

function curve(t, y, offset = 0) {
  const a = angle0 + (angle1 - angle0) * t;
  return [(22.4 + offset) * Math.sin(a), y, 5.3 + shift(y) + (12.1 + offset) * Math.cos(a)];
}

function nose(out, tier, count) {
  const floorCount = tier === 'skyline' ? 6 : 20;
  const floorHeight = (screenTop - towerBottom) / floorCount;
  for (let level = 0; level < floorCount; level++) {
    const bottom = towerBottom + level * floorHeight;
    const top = bottom + floorHeight;
    for (let i = 0; i < count; i++) {
      const a = i / count,
        b = (i + 1) / count;
      const tone = tint(glass, 0.93 + ((i + level * 2) % 9) * 0.034);
      face(out, 'glass', [curve(a, bottom), curve(b, bottom), curve(b, top), curve(a, top)], tone);
      const cap = tier === 'skyline' ? 0.32 : 0.2;
      face(
        out,
        'metal',
        [
          curve(a, top - cap, 0.14),
          curve(b, top - cap, 0.14),
          curve(b, top, 0.14),
          curve(a, top, 0.14),
        ],
        shadowSilver,
      );
      if (tier === 'skyline') continue;
      const c = a + 0.003;
      face(
        out,
        'metal',
        [curve(a, bottom, 0.21), curve(c, bottom, 0.21), curve(c, top, 0.21), curve(a, top, 0.21)],
        silver,
      );
    }
  }
  if (tier === 'skyline') return;
  const lines = tier === 'master' ? 39 : 22;
  for (let i = 0; i < lines; i++) {
    const y0 = 9.15 + i * (72.1 / lines);
    for (let segment = 0; segment < count; segment++) {
      const a = segment / count,
        b = (segment + 1) / count;
      const y1 = y0 + 4.08 * a - 0.9 * a * a;
      const y2 = y0 + 4.08 * b - 0.9 * b * b;
      face(
        out,
        'metal',
        [
          curve(a, y1, 0.51),
          curve(b, y2, 0.51),
          curve(b, y2 + 0.12, 0.51),
          curve(a, y1 + 0.12, 0.51),
        ],
        silver,
      );
    }
  }
}

function shoulders(out, count, tier) {
  const contour = (y) => [
    curve(1, y),
    [20.35, y, 1.45 + shift(y)],
    [16.55, y, -11.1 + shift(y)],
    [12.8, y, -14.2 + shift(y)],
    [-13.9, y, -14.2 + shift(y)],
    [-16.8, y, -10.6 + shift(y)],
    [-20.85, y, 0.25 + shift(y)],
    curve(0, y),
  ];
  const bottom = contour(towerBottom);
  const top = contour(screenTop);
  for (let i = 0; i < bottom.length - 1; i++) {
    face(
      out,
      'glass',
      [bottom[i], bottom[i + 1], top[i + 1], top[i]],
      tint(glass, 0.97 + (i % 3) * 0.1),
    );
  }
  const n = tier === 'skyline' ? 5 : 19;
  for (let level = 1; level <= n; level++) {
    const y = towerBottom + (level * (screenTop - towerBottom)) / (n + 1);
    const lo = contour(y),
      hi = contour(y + 0.18);
    for (let i = 0; i < lo.length - 1; i++) {
      const p = (q) => [q[0] + Math.sign(q[0]) * 0.05, q[1], q[2] - 0.043];
      face(out, 'metal', [lo[i], lo[i + 1], hi[i + 1], hi[i]].map(p), shadowSilver);
    }
  }
  const roofOutline = (y) => [
    ...Array.from({ length: count }, (_, i) => curve(i / count, y)),
    ...contour(y).slice(0, -1),
  ];
  const band0 = roofOutline(screenTop - 0.04),
    band1 = roofOutline(86.9);
  for (let i = 0; i < band0.length; i++) {
    const j = (i + 1) % band0.length;
    face(out, 'metal', [band0[i], band0[j], band1[j], band1[i]], silver);
  }
  out.addConvexPolygon('roof', 'palette:#ffffff', band1, [0, 1, 0], (p) => [p[0], p[2]], grayDeck);
  const points = [
    [-8.2, -0.7],
    [-5.9, 5.83],
    [5.9, 5.83],
    [8.2, -0.7],
    [5.9, -7.4],
    [-5.9, -7.4],
  ];
  prism(out, 'deck', points.reverse(), 86.84, 88, grayDeck);
}

function lowWing(out, tier) {
  box(out, 'stone', [-23.8, 0, -19.6], [42.8, 3.75, 20.9], stone);
  box(out, 'stone', [-19.4, 0, -30.5], [43.2, 2.4, -19.6], stone);
  box(out, 'deck', [-8.5, 3.75, -27.6], [39.8, 6.2, -6.5], grayDeck);
  box(out, 'glass', [10.2, 6.2, -30.65], [39.85, 24.6, -3.1], paleGlass);
  box(out, 'glass', [30.8, 10.1, -28.2], [46.8, 25.96, -12.2], glass);
  box(out, 'metal', [9.8, 24.68, -30.71], [39.95, 26, -3.05], silver);
  box(out, 'metal', [30.8, 10.05, -28.4], [46.82, 10.62, -12.1], silver);
  box(out, 'metal', [30.8, 25.75, -28.4], [46.82, 26, -12.1], silver);
  box(out, 'glass', [-16.87, 3.76, -9.23], [21.62, 6.08, 12.31], glass);
  if (tier === 'skyline') return;
  for (const z of [-30.74, -3.02]) {
    for (let i = 0; i < (tier === 'master' ? 14 : 7); i++) {
      const x = 10.25 + i * (tier === 'master' ? 2.14 : 4.28);
      box(out, 'metal', [x - 0.047, 6.21, z - 0.055], [x + 0.047, 24.68, z + 0.055], shadowSilver);
    }
    for (let i = 1; i < 6; i++) {
      const y = 6.2 + 3.06 * i;
      box(out, 'metal', [10.25, y - 0.052, z - 0.046], [39.81, y + 0.052, z + 0.046], shadowSilver);
    }
  }
  for (let i = 0; i < 5; i++) {
    const y = 0.47 + i * 0.57;
    box(out, 'stone', [-23.84, y, 20.86], [42.84, y + 0.059, 20.93], tint(stone, 0.79));
  }
}

function interbank(out, tier) {
  const count = tier === 'skyline' ? 6 : tier === 'district' ? 9 : 17;
  lowWing(out, tier);
  nose(out, tier, count);
  shoulders(out, count, tier);
}

export const buildMaster = (out) => interbank(out, 'master');
export const buildDistrict = (out) => interbank(out, 'district');
export const buildSkyline = (out) => interbank(out, 'skyline');
