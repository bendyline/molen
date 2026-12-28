/** Curved civic galleries, rooftop planting and the independently mapped science pavilion. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.56, metallic: 0.16 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.86, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#607b83',
    name: 'silver-blue civic curtain wall',
    roughness: 0.27,
    metallic: 0.16,
  },
  grass: {
    slot: 'roof',
    localRef: 'palette:#738153',
    name: 'planted civic terraces',
    roughness: 0.92,
    metallic: 0,
  },
};
const stone = [0.56, 0.55, 0.5];
const metal = [0.67, 0.68, 0.65];
const zinc = [
  [0.58, 0.62, 0.61],
  [0.61, 0.65, 0.63],
  [0.63, 0.67, 0.65],
];
const glass = [
  [0.28, 0.38, 0.42],
  [0.31, 0.43, 0.46],
  [0.29, 0.41, 0.44],
  [0.34, 0.45, 0.46],
];
const green = [
  [0.33, 0.42, 0.26],
  [0.39, 0.46, 0.29],
  [0.37, 0.44, 0.28],
];
function face(out, slot, q, color) {
  quad(out, slot, q, normalFor(...q.slice(0, 3)), color);
}
function up(out, slot, q, color) {
  face(out, slot, normalFor(...q.slice(0, 3))[1] < 0 ? q.reverse() : q, color);
}
function lerp(a, b, t) {
  return a.map((v, i) => v + (b[i] - v) * t);
}
function track(t, u, v) {
  const a = -Math.PI * t;
  const rx = 72.5 + (44 + 6 * Math.sin(a * 2)) * u;
  const rz = 119 + 42 * u;
  const height = 22 + 16 * Math.sin(Math.PI * (t * 0.96 + 0.16)) + 6.4 * u * Math.sin(Math.PI * t);
  const x = rx * Math.cos(a);
  const z = 62 + rz * Math.sin(a) + 7 * Math.sin(t * 4.5) * u;
  // OSM way 919204769 spans about 292 by 141 m and opens to the east.
  const taper = (v - 1) * 1.8 * Math.cos(a);
  const east = 1.42 * z - 3;
  const south = -0.59 * (x + taper);
  return [east, 1.08 + (height - 1.08) * v, south];
}
function gallery(out, detail) {
  const count = { master: 72, district: 35, skyline: 18 }[detail];
  const rows = { master: 8, district: 4, skyline: 1 }[detail];
  for (let i = 0; i < count; i++) {
    const a = i / count,
      b = (i + 1) / count;
    for (const exterior of [0, 1]) {
      const boundary = (u, v, off = 0) =>
        track(a + (b - a) * u, exterior + (exterior === 1 ? off : -off), v);
      for (let j = 0; j < rows; j++) {
        const low = j / rows,
          high = (j + 1) / rows;
        const q = [boundary(0, low), boundary(1, low), boundary(1, high), boundary(0, high)];
        face(
          out,
          'glass',
          exterior === 0 ? q.reverse() : q,
          glass[(i + 2 * j + exterior) % glass.length],
        );
        if (detail === 'skyline') continue;
        const top = j % 2 === 0 ? 0.87 : 0.13;
        const bottom = j % 2 === 0 ? 0.13 : 0.87;
        const frame = [
          boundary(bottom - 0.036, low, 0.013),
          boundary(bottom + 0.036, low, 0.013),
          boundary(top + 0.036, high, 0.013),
          boundary(top - 0.036, high, 0.013),
        ];
        face(out, 'trim', exterior === 0 ? frame.reverse() : frame, metal);
        const back = [
          boundary(1 - bottom - 0.035, low, 0.014),
          boundary(1 - bottom + 0.035, low, 0.014),
          boundary(1 - top + 0.035, high, 0.014),
          boundary(1 - top - 0.035, high, 0.014),
        ];
        face(out, 'trim', exterior === 0 ? back.reverse() : back, metal);
      }
    }
    for (const [u, v, slot, color] of [
      [0, 0.28, 'grass', green[i % green.length]],
      [0.28, 0.92, 'roof', zinc[i % zinc.length]],
      [0.92, 1, 'trim', metal],
    ])
      up(out, slot, [track(a, u, 1), track(a, v, 1), track(b, v, 1), track(b, u, 1)], color);
  }
  for (const t of [0, 1]) {
    const end = [track(t, 0, 0), track(t, 1, 0), track(t, 1, 1), track(t, 0, 1)];
    face(out, 'glass', t === 1 ? end.reverse() : end, glass[1]);
  }
}
function terrace(out, detail) {
  box(out, 'foundation', [-146, 0, -71], [119, 1.1, 72], stone);
  const sides = detail === 'skyline' ? 8 : 20;
  for (const [x, z, w, d, y] of [
    [-52, -24, 19, 13, 1.55],
    [43, -26, 20, 12, 3.8],
    [-45, 19, 18, 12, 6.3],
    [39, 24, 16, 13, 7.6],
  ]) {
    loft(
      out,
      'foundation',
      [radialRing(1.07, w + 0.32, d + 0.5, sides, [x, z]), radialRing(y, w, d, sides, [x, z])],
      stone,
    );
    loft(
      out,
      'grass',
      [
        radialRing(y, w - 0.66, d - 0.73, sides, [x, z]),
        radialRing(y + 0.17, w - 0.8, d - 1, sides, [x, z]),
      ],
      green[1],
    );
  }
  for (let i = 0; i < 7; i++)
    box(
      out,
      'foundation',
      [-20, 1.06, -34 + i * 7.1],
      [20, 5.34 - i * 0.6, -26.75 + i * 7.1],
      stone,
    );
  if (detail === 'skyline') return;
  box(out, 'foundation', [-10.8, 5.2, -46], [11, 5.63, -31], stone);
  box(out, 'foundation', [28, 1.04, -14], [118, 1.52, 12], stone);
}
function science(out, detail) {
  const count = { master: 55, district: 27, skyline: 16 }[detail];
  const center = [196, -18];
  // Keep the separate pavilion within its mapped 104 by 90 m envelope (way 919204770).
  const ring = (y, rx, rz) => radialRing(y, rx * 0.72, rz * 0.62, count, center);
  loft(out, 'foundation', [ring(0, 72, 72), ring(1.04, 72, 72)], stone);
  const low = ring(1.03, 60, 62),
    mid = ring(17.6, 63, 65),
    high = ring(31.2, 58, 59),
    top = ring(36.2, 48, 50);
  for (let i = 0; i < count; i++) {
    const k = (i + 1) % count;
    face(out, 'glass', [low[i], low[k], mid[k], mid[i]], glass[i % 4]);
    face(out, 'glass', [mid[i], mid[k], high[k], high[i]], glass[(i + 1) % 4]);
    if (detail !== 'skyline') {
      const q = [
        lerp(low[i], low[k], 0.18),
        lerp(low[i], low[k], 0.29),
        lerp(high[i], high[k], 0.74),
        lerp(high[i], high[k], 0.63),
      ];
      const n = normalFor(...q.slice(0, 3));
      face(
        out,
        'trim',
        q.map((p) => p.map((v, k) => v + n[k] * 0.26)),
        metal,
      );
    }
  }
  loft(out, 'roof', [high, top], zinc[1]);
}
function build(out, detail) {
  terrace(out, detail);
  gallery(out, detail);
  science(out, detail);
}
export const buildModel = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
