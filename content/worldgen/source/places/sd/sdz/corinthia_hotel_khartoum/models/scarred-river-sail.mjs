/** The retained Corinthia sail profile with a schematic damaged curtain wall. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  frame: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.84 },
  edge: { graph: 'metal_painted', slot: 'trim', metallic: 0.27, roughness: 0.66 },
  podium: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.88 },
  interior: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.97 },
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'original blue curtain wall',
    slot: 'window',
    metallic: 0.24,
    roughness: 0.28,
  },
};
const pale = [0.78, 0.76, 0.67],
  stucco = [0.64, 0.62, 0.54],
  gray = [0.53, 0.53, 0.48];
const glass = [0.18, 0.31, 0.38],
  smoke = [0.3, 0.28, 0.25],
  deep = [0.12, 0.13, 0.12],
  steel = [0.41, 0.46, 0.45];
const tint = (v, f) => v.map((x) => x * f);
const tau = 2 * Math.PI;
const stations = [
  [6.8, 14.9, 10.8, -0.15],
  [15, 19.4, 13.95, -0.55],
  [30, 23.05, 16.9, -0.23],
  [43.06, 23.52, 18.15, 0.5],
  [55.8, 21.3, 16.96, 1.3],
  [65.7, 17.1, 14.12, 2.35],
  [74.0, 12.12, 10.18, 3.76],
  [80.4, 6.3, 5.85, 5.12],
  [83.67, 3.24, 3.75, 5.85],
  [85.0, 1.1, 2.14, 6.25],
];
function section(y) {
  const i = stations.findIndex((s) => s[0] >= y);
  if (i === 0) return stations[0].slice(1);
  const a = stations[i - 1],
    b = stations[i],
    t = (y - a[0]) / (b[0] - a[0]);
  return a.slice(1).map((n, j) => n + (b[j + 1] - n) * t);
}
function point(y, a, scale = 1) {
  const [rx, rz, center] = section(y);
  return [center + rx * scale * Math.cos(a), y, rz * scale * Math.sin(a)];
}
function surface(out, key, points, dir, color) {
  const n = normalFor(...points.slice(0, 3));
  const p = n.reduce((sum, v, i) => sum + v * dir[i], 0) >= 0 ? points : [...points].reverse();
  if (p.length === 3)
    out.addTriangle(
      key,
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  else quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}

function tower(out, tier) {
  const sides = [14, 33, 62][tier],
    floors = [10, 18, 25][tier];
  const ys = Array.from({ length: floors + 1 }, (_, i) => 6.8 + ((85 - 6.8) * i) / floors);
  // The affected bays summarize the appearance of the standing envelope.
  for (let j = 0; j < floors; j++) {
    const [y, h] = [ys[j], ys[j + 1]];
    for (let i = 0; i < sides; i++) {
      const a = (i * tau) / sides,
        b = ((i + 1) * tau) / sides,
        m = (a + b) / 2;
      const s = Math.sin(m),
        c = Math.cos(m),
        dir = [c, 0, s];
      const rim = Math.abs(s) < (tier === 0 ? 0.46 : 0.357) || y >= 80.4;
      const upper = 0.4 + 0.32 * Math.sin(m * 5.29) + 0.23 * Math.sin(m * 13.0 + j * 1.11);
      const front = s > 0.28 && y > 19.8 && y < 68.5 && upper > 0.42;
      const rear = s < -0.53 && y > 28.5 && y < 56.6 && upper > 0.45;
      const damaged = !rim && (front || rear);
      const face = (low, top, r) => [
        point(low, a, r),
        point(low, b, r),
        point(top, b, r),
        point(top, a, r),
      ];
      const color = rim
        ? tint(pale, 0.91 + 0.023 * (i % 4))
        : tint(glass, 0.86 + 0.029 * (i % 5) + 0.024 * (j % 4));
      if (!damaged) surface(out, rim ? 'frame' : 'glazing', face(y, h, 1), dir, color);
      else {
        surface(out, 'interior', face(y, h, 0.865), dir, tint(deep, 0.86 + 0.054 * ((i + j) % 6)));
        const sill = Math.min(y + 0.83, h - 0.08);
        surface(out, 'interior', face(y, sill, 1), dir, tint(smoke, 0.92 + 0.038 * (i % 5)));
        if (tier > 0) {
          surface(
            out,
            'interior',
            [point(sill, a, 1), point(sill, b, 1), point(sill, b, 0.865), point(sill, a, 0.865)],
            [0, 1, 0],
            smoke,
          );
          surface(
            out,
            'interior',
            [point(sill, a, 0.865), point(sill, a, 1), point(h, a, 1), point(h, a, 0.865)],
            [s, 0, -c],
            darkTone(i),
          );
        }
      }
      if (tier > 0 && !rim) {
        const sill = Math.min(y + 0.21, h);
        surface(out, 'edge', face(y, sill, 1.004), dir, damaged ? smoke : steel);
      }
    }
  }
  for (let i = 0; i < sides; i++) {
    const a = (i * tau) / sides,
      b = ((i + 1) * tau) / sides;
    surface(out, 'frame', [point(85, a), point(85, b), [6.25, 85, 0]], [0, 1, 0], pale);
  }
}
const darkTone = (i) => tint(smoke, 0.81 + 0.044 * (i % 4));
function wings(out, tier) {
  box(out, 'podium', [-28.8, 0, -23.45], [29.8, 1.3, 22.9], gray);
  box(out, 'frame', [-23.5, 1.3, -17.4], [23.8, 7.05, 17.4], stucco);
  box(out, 'glazing', [-21.3, 1.32, 15.3], [23.5, 5.64, 19.2], glass);
  box(out, 'frame', [-22.6, 5.62, 16.8], [25.1, 6.45, 22.68], pale);
  for (const sign of [-1, 1]) {
    const lo = sign === 1 ? 21.3 : -34.2,
      hi = sign === 1 ? 34.2 : -21.3;
    box(out, 'frame', [lo, 1.25, -11.5], [hi, 6.4, 13.85], stucco);
    box(out, 'glazing', [lo + 0.8, 2.3, 13.4], [hi - 0.66, 5.91, 14.0], glass);
    box(out, 'frame', [lo - 0.37, 6.33, -12.1], [hi + 0.52, 7.0, 14.62], pale);
  }
  if (tier > 0)
    for (const x of [-16.2, -7.7, 1.3, 9.4, 18.1]) {
      box(out, 'frame', [x - 0.22, 1.28, 20.0], [x + 0.22, 5.63, 20.48], stucco);
    }
}
function build(out, tier) {
  wings(out, tier);
  tower(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2));
