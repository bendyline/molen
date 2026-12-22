import { readFileSync } from 'node:fs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  palette,
  shell,
  edge,
  areaSign,
  panel,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url)));
export const surfaces = {
  siding: { slot: 'wall', graph: 'wood_painted_lap', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'shingle_asphalt', roughness: 0.94 },
  deck: { slot: 'roof', graph: 'membrane', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'wood_plain', roughness: 0.86 },
  base: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.98 },
  glass: {
    slot: 'window',
    localRef: 'grand-pre-blue-gray-glazing',
    roughness: 0.24,
    metallic: 0.12,
  },
};
const C = palette({
  red: 'c47b7e',
  roof: '8d7661',
  cream: 'd7c8a4',
  dark: '3d4540',
  glass: '8faaa8',
  stone: 'a59b88',
  inner: '6b6051',
});
const B = (o, a, b, s = 'trim', c = C.cream) => box(o, s, a, b, c);
const R = (o, a, b, w = 0.1, s = 'trim', c = C.cream, d = w) => beam(o, s, a, b, w, d, c);
const P = (o, s, p, n, c) => face(o, s, p, n, c);
function clip(poly, z, keep) {
  const result = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i],
      b = poly[(i + 1) % poly.length],
      aa = keep * (a[1] - z) >= 0,
      bb = keep * (b[1] - z) >= 0;
    if (aa) result.push(a);
    if (aa !== bb) {
      const t = (z - a[1]) / (b[1] - a[1]);
      result.push([a[0] + (b[0] - a[0]) * t, z]);
    }
  }
  return result;
}
function hip(o, x0, x1, z0, z1, y, top, tier) {
  const mx = (x0 + x1) / 2,
    inset = Math.min((x1 - x0) * 0.5, (z1 - z0) * 0.35),
    a = [mx, top, z0 + inset],
    b = [mx, top, z1 - inset];
  const q = [
    [x0, y, z0],
    [x1, y, z0],
    [x1, y, z1],
    [x0, y, z1],
  ];
  P(o, 'roof', [q[0], q[1], a], [0, 1, -1], C.roof);
  P(o, 'roof', [q[1], q[2], b, a], [1, 1, 0], C.roof);
  P(o, 'roof', [q[2], q[3], b], [0, 1, 1], C.roof);
  P(o, 'roof', [q[3], q[0], a, b], [-1, 1, 0], C.roof);
  P(
    o,
    'trim',
    q.map((p) => [p[0], p[1] - 0.14, p[2]]),
    [0, -1, 0],
    C.inner,
  );
  for (let i = 0; i < 4; i++) {
    const p = q[i],
      r = q[(i + 1) % 4];
    P(
      o,
      'trim',
      [p, r, [r[0], r[1] - 0.14, r[2]], [p[0], p[1] - 0.14, p[2]]],
      [p[0] + r[0] - 2 * mx, 0, p[2] + r[2] - z0 - z1],
      C.cream,
    );
  }
  if (tier) {
    R(o, a, b, 0.14, 'roof', C.roof);
    for (const [p, r] of [
      [q[0], a],
      [q[1], a],
      [q[2], b],
      [q[3], b],
    ])
      R(o, p, r, 0.12, 'roof', C.roof);
  }
}
function window(o, w, u, width, tier) {
  const low = 1.35,
    high = 3.55;
  panel(o, 'glass', w, u - width / 2, u + width / 2, low, high, 0.018, C.glass);
  if (!tier) return;
  for (const x of [u - width / 2 - 0.06, u + width / 2 + 0.01])
    R(o, w.p(x, low - 0.06, 0.05), w.p(x, high + 0.08, 0.05), 0.09);
  for (const y of [low - 0.04, high + 0.04])
    R(o, w.p(u - width / 2 - 0.08, y, 0.05), w.p(u + width / 2 + 0.08, y, 0.05), 0.09);
  if (tier > 1) R(o, w.p(u, (low + high) / 2, 0.07), w.p(u, high, 0.07), 0.04);
  if (tier > 1) {
    for (const y of [low + 0.55, low + 1.1, low + 1.65])
      R(o, w.p(u - width / 2, y, 0.06), w.p(u + width / 2, y, 0.06), 0.035);
    R(o, w.p(u, low, 0.06), w.p(u, high, 0.06), 0.035);
  }
}
function entry(o, x, side, tier) {
  const zc = -0.85,
    half = 5.35,
    y = 4.25,
    top = 9.5;
  P(
    o,
    'glass',
    [
      [x, y, zc - half],
      [x, y, zc + half],
      [x, top, zc],
    ],
    [side, 0, 0],
    C.glass,
  );
  // Photo-visible red spandrel and sidelights; central mapped circulation remains open.
  B(o, [x - 0.08, 2.65, zc - half], [x + 0.08, y, zc + half], 'siding', C.red);
  for (const sign of [-1, 1]) {
    const a = zc + sign * 1.7,
      b = zc + sign * half;
    P(
      o,
      'glass',
      [
        [x + 0.1 * side, 0.05, Math.min(a, b)],
        [x + 0.1 * side, 0.05, Math.max(a, b)],
        [x + 0.1 * side, 2.65, Math.max(a, b)],
        [x + 0.1 * side, 2.65, Math.min(a, b)],
      ],
      [side, 0, 0],
      C.glass,
    );
  }
  const outline = [
    [x, y, zc - half],
    [x, top, zc],
    [x, y, zc + half],
  ];
  for (let j = 0; j < 2; j++) R(o, outline[j], outline[j + 1], tier ? 0.22 : 0.16, 'trim', C.cream);
  R(o, [x + 0.13 * side, y, zc - half], [x + 0.13 * side, y, zc + half], 0.17, 'trim', C.dark);
  R(o, [x + 0.13 * side, y, zc], [x + 0.13 * side, top - 0.2, zc], 0.17, 'trim', C.dark);
  if (tier)
    for (const yy of [5.25, 6.45, 7.65]) {
      const h = (half * (top - yy)) / (top - y);
      R(o, [x + 0.13 * side, yy, zc - h], [x + 0.13 * side, yy, zc + h], 0.11, 'trim', C.dark);
    }
  // The porch's willow-like branching truss is the centre's distinctive exterior signal.
  const front = x + side * 2.1,
    ph = 3.2,
    pr = 5.8,
    hw = 2.5;
  for (const zz of [zc - hw, zc + hw])
    B(o, [front - 0.13, -0.45, zz - 0.13], [front + 0.13, ph, zz + 0.13], 'trim', C.dark);
  R(o, [front, ph, zc - hw], [front, ph, zc + hw], 0.2, 'trim', C.dark);
  for (const sign of [-1, 1]) {
    P(
      o,
      'roof',
      [
        [x, ph, zc + sign * hw],
        [front + 0.2 * side, ph, zc + sign * hw],
        [front + 0.2 * side, pr, zc],
        [x, pr, zc],
      ],
      [0, 1, sign],
      C.roof,
    );
    R(o, [front, ph, zc + sign * hw], [front, pr, zc], 0.18, 'trim', C.dark);
  }
  if (tier) {
    R(o, [front, ph, zc], [front, pr, zc], 0.17, 'trim', C.dark);
    for (const sign of [-1, 1]) {
      R(o, [front, ph, zc], [front, ph + 1.05, zc + sign * 1.9], 0.14, 'trim', C.dark);
      R(o, [front, ph + 1.3, zc], [front, pr - 0.65, zc + sign * 0.6], 0.12, 'trim', C.dark);
    }
  }
  if (tier > 1) {
    for (const sign of [-1, 1]) {
      for (const off of [1.9, 3.4, 4.9]) {
        const z = zc + sign * off;
        R(o, [x + 0.13 * side, 0.1, z], [x + 0.13 * side, 2.65, z], 0.08, 'trim', C.dark);
      }
      const z = zc + sign * 1.7;
      P(
        o,
        'glass',
        [
          [x, 0.1, z],
          [x - side * 1.35, 0.1, z],
          [x - side * 1.35, 2.6, z],
          [x, 2.6, z],
        ],
        [0, 0, -sign],
        C.glass,
      );
      for (const y of [0.12, 2.58]) R(o, [x, y, z], [x - side * 1.35, y, z], 0.065, 'trim', C.dark);
      R(o, [x - side * 1.35, 0.1, z], [x - side * 1.35, 2.6, z], 0.065, 'trim', C.dark);
    }
    for (const z of [zc - half, zc + half])
      R(o, [x + 0.13 * side, 0.05, z], [x + 0.13 * side, y, z], 0.13, 'trim', C.dark);
  }
  if (tier > 2)
    for (const sign of [-1, 1]) {
      const z = zc + sign * 1.7;
      R(
        o,
        [x - side * 1.15, 1.0, z - sign * 0.08],
        [x - side * 1.15, 1.35, z - sign * 0.08],
        0.035,
        'trim',
        C.cream,
      );
    }
}
function build(o, tier) {
  const outline = site.outline,
    sign = areaSign(outline),
    height = 4.25;
  for (const poly of [clip(outline, -2.75, -1), clip(clip(outline, 1.25, 1), 23.3, -1)]) {
    shell(o, poly, () => -0.65, height, {
      wall: 'siding',
      color: C.red,
      roof: 'deck',
      roofColor: C.inner,
    });
    // A low rubble footing disappears beneath higher stock ground; no grading is authored.
    shell(o, poly, () => -0.8, 0.12, { wall: 'base', color: C.stone });
  }
  // Two longitudinal roofs and the perpendicular high glazed hall reflect the mapped H plan.
  hip(o, -18.4, -1.5, -27.0, 2.0, height, 8.5, tier);
  hip(o, -16.7, -1.4, 1.4, 23.8, height, 8.1, tier);
  hip(o, 5.2, 19.5, -25.1, 23.5, height, 8.0, tier);
  const zc = -0.85,
    h = 5.35;
  for (const side of [-1, 1])
    P(
      o,
      'roof',
      [
        [-18.4, height, zc + side * h],
        [19.5, height, zc + side * h],
        [19.5, 9.5, zc],
        [-18.4, 9.5, zc],
      ],
      [0, 1, side],
      C.roof,
    );
  P(
    o,
    'trim',
    [
      [-18.3, 4.08, zc - h],
      [19.4, 4.08, zc - h],
      [19.4, 4.08, zc + h],
      [-18.3, 4.08, zc + h],
    ],
    [0, -1, 0],
    C.inner,
  );
  // Short rear projection matches the separately notched south end in the exact owner.
  shell(
    o,
    [
      [-14.1, 23.3],
      [-6.9, 23.3],
      [-6.9, 26.1],
      [-14.1, 26.1],
    ],
    () => -0.8,
    2.9,
    { wall: 'siding', color: C.red },
  );
  hip(o, -14.5, -6.5, 23.1, 26.5, 2.9, 4.45, tier);
  for (const side of [-1, 1]) entry(o, side > 0 ? 19.06 : -17.95, side, tier);
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length],
      w = edge(a, b, sign),
      length = w.length;
    if (length < 7 || Math.max(a[1], b[1]) > 23.7) continue;
    const count = Math.floor(length / 3.5);
    for (let k = 0; k < count; k++) {
      const u = (length * (k + 0.5)) / count,
        p = w.p(u, 0);
      if (Math.abs(p[2] + 0.85) < 6) continue;
      window(o, w, u, tier === 0 ? 1.45 : 1.2, tier);
    }
    if (tier) for (const y of [0.14, 4.12]) R(o, w.p(0, y, 0.03), w.p(length, y, 0.03), 0.075);
    if (tier > 2) R(o, w.p(0, 4.16, 0.16), w.p(length, 4.16, 0.16), 0.065, 'trim', C.cream);
  }
  for (const [x, z] of [
    [-9.8, -15],
    [12.3, 12],
  ]) {
    B(o, [x - 0.7, 6.3, z - 0.65], [x + 0.7, 10.0, z + 0.65], 'siding', C.red);
    B(o, [x - 0.85, 9.95, z - 0.8], [x + 0.85, 10.12, z + 0.8], 'trim', C.cream);
    if (tier) {
      B(o, [x - 0.65, 10.12, z - 0.6], [x + 0.65, 10.35, z + 0.6], 'roof', C.dark);
      for (const u of [-0.62, 0.62]) R(o, [x + u, 8, z - 0.7], [x + u, 9.95, z - 0.7], 0.06);
    }
  }
  if (tier > 1) {
    for (const [x, z] of [
      [-18, -26.6],
      [19, -24.7],
      [19, 22.9],
      [-16.2, 23.2],
    ])
      B(o, [x - 0.065, -0.1, z - 0.065], [x + 0.065, 4.25, z + 0.065], 'trim', C.cream);
  }
}
export const buildSkyline = layered((o) => build(o, 0));
export const buildDistrict = layered((o) => build(o, 1));
export const buildStreet = layered((o) => build(o, 2));
export const buildCloseup = layered((o) => build(o, 3));
export const buildMaster = buildCloseup;
