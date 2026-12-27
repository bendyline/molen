/** Silver stage-curtain envelope and lifted theatre over Xiqu Centre's entry. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.85, metallic: 0 },
  curtain: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.56, metallic: 0.21 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.84, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#505c62',
    name: 'recessed smoke glass',
    roughness: 0.31,
    metallic: 0.15,
  },
  lobby: {
    slot: 'trim',
    localRef: 'palette:#b09b76',
    name: 'warm atrium soffit',
    roughness: 0.77,
    metallic: 0,
  },
};
const pavement = [0.54, 0.54, 0.5];
const metal = [
  [0.66, 0.69, 0.69],
  [0.71, 0.73, 0.71],
  [0.58, 0.62, 0.63],
  [0.75, 0.76, 0.74],
];
const shadow = [0.42, 0.46, 0.48];
const roof = [0.51, 0.53, 0.5];
const glass = [0.24, 0.31, 0.34];
const bronze = [0.48, 0.41, 0.29];
function face(out, slot, q, color) {
  quad(out, slot, q, normalFor(...q.slice(0, 3)), color);
}
function around(a, y, offset = 0) {
  const grade = y / 51;
  const sx = 43 + 2.3 * Math.sin(grade * Math.PI) - 3 * grade + offset;
  const sz = 34 + 2.7 * Math.sin(grade * Math.PI) - 3.6 * grade + offset;
  const shape = (x) => Math.sign(x) * Math.pow(Math.abs(x), 0.51);
  return [shape(Math.cos(a)) * sx + 1.3 * grade, y, shape(Math.sin(a)) * sz + 5];
}
function mouth(a) {
  const height = Math.sin(a) > 0 && Math.cos(a) < 0 ? 29 : 19;
  const distance = Math.abs(Math.cos(2 * a));
  return 0.64 + height * Math.pow(Math.max(0, 1 - distance / 0.79), 1.42);
}
function envelope(out, detail) {
  const count = { master: 132, district: 69, skyline: 28 }[detail];
  const divisions = { master: 9, district: 5, skyline: 2 }[detail];
  const a = (i) => (-2 * Math.PI * i) / count;
  const p = (angle, t, offset = 0) => {
    const floor = mouth(angle);
    const crown = 51.5;
    return around(angle, floor + (crown - floor) * t, offset);
  };
  for (let i = 0; i < count; i++) {
    const left = a(i),
      right = a(i + 1);
    for (let j = 0; j < divisions; j++) {
      const low = j / divisions,
        high = (j + 1) / divisions;
      face(
        out,
        'curtain',
        [p(left, low), p(right, low), p(right, high), p(left, high)],
        metal[(i + (j % 2)) % metal.length],
      );
      if (detail === 'skyline') continue;
      const mid = left + (right - left) * (j % 2 === 0 ? 0.15 : 0.79);
      const next = mid + (right - left) * (detail === 'master' ? 0.08 : 0.16);
      face(
        out,
        'curtain',
        [p(mid, low, 0.46), p(next, low, 0.51), p(next, high, 0.52), p(mid, high, 0.42)],
        metal[(i + 1) % metal.length],
      );
    }
  }
  const rim = Array.from({ length: count }, (_, i) => p(a(i), 1));
  out.addConvexPolygon(
    'roof',
    'palette:#ffffff',
    rim,
    normalFor(...rim.slice(0, 3)),
    (v) => [v[0], v[2]],
    roof,
  );
  if (detail === 'skyline') return;
  for (let i = 0; i < count; i++) {
    if (mouth(a(i)) < 3) continue;
    const left = a(i),
      right = a(i + 1);
    face(out, 'lobby', [p(left, 0, -2.1), p(right, 0, -2.1), p(right, 0), p(left, 0)], bronze);
  }
}
function atrium(out, detail) {
  box(out, 'foundation', [-48, -0.625, -34], [49, 0.68, 46], pavement);
  box(out, 'wall', [-28, 12.12, -22], [29, 25.89, -12.3], shadow);
  box(out, 'wall', [-19, 24.2, -17], [21.1, 43.9, 22.9], shadow);
  box(out, 'lobby', [-24, 26.45, -22.7], [24, 27.02, 30.8], bronze);
  box(out, 'roof', [-17, 43.6, -11], [18, 52.1, 15], roof);
  box(out, 'glass', [-23, 5.9, -22.3], [23, 20.6, -21.8], glass);
  for (const sign of [-1, 1]) {
    const x = sign * 24;
    box(out, 'wall', [x - 5.85, 0.66, -9], [x + 5.85, 27.2, 14.8], shadow);
    box(out, 'lobby', [x - 6.44, 8.9, -16], [x + 6.44, 9.44, 21], bronze);
    if (detail === 'skyline') continue;
    for (const dz of [-8, 2, 13])
      box(out, 'wall', [x - 6.5, 0.67, dz - 0.49], [x + 6.5, 10.83, dz + 0.49], pavement);
  }
  for (let i = 0; i < 5; i++)
    box(
      out,
      'foundation',
      [-45, -0.625, 44 + i * 1.57],
      [-16, 0.63 - i * 0.12, 45.64 + i * 1.57],
      pavement,
    );
  if (detail !== 'skyline') {
    const top = around(0, 46);
    const deck = [
      [-30, 47.9, -17],
      [-30, 47.9, 15],
      [32, 47.9, 15],
      [32, 47.9, -17],
    ];
    const lower = deck.map(([x, , z]) => [x, 46.7, z]);
    loft(out, 'roof', [lower, deck], [top[0] * 0.01, 0.46, 0.45]);
  }
}
function build(out, detail) {
  atrium(out, detail);
  envelope(out, detail);
}
export const buildModel = outward((out) => build(out, 'master'));
export const buildDistrict = outward((out) => build(out, 'district'));
export const buildSkyline = outward((out) => build(out, 'skyline'));
