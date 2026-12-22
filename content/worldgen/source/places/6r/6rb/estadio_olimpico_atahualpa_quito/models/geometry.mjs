import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  body: { graph: 'concrete_panel', slot: 'wall', roughness: 0.91, metallic: 0 },
  deck: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  roof: { graph: 'metal_corrugated', slot: 'roof', roughness: 0.79, metallic: 0.23 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.72, metallic: 0.21 },
  sport: { localRef: 'palette:#ffffff', slot: 'foundation', roughness: 0.88, metallic: 0 },
};
const concrete = [0.69, 0.67, 0.62];
const pale = [0.8, 0.77, 0.69];
const ash = [0.52, 0.51, 0.46];
const roof = [0.67, 0.7, 0.67];
const iron = [0.48, 0.5, 0.45];
const track = [0.64, 0.31, 0.24];
const grass = [0.42, 0.59, 0.32];
const stripes = [0.51, 0.64, 0.35];
const white = [0.85, 0.83, 0.72];
const outline = [
  [-124.6, -7.96],
  [-121.66, 17.88],
  [-115.03, 37.29],
  [-97.93, 58.6],
  [-81.96, 70.83],
  [-72.83, 74.7],
  [-55.35, 82.11],
  [-35.55, 86.38],
  [-36.65, 91.91],
  [-25.82, 93.18],
  [-25.19, 98.44],
  [20.56, 98.85],
  [21.04, 93.18],
  [32.94, 92.84],
  [32.02, 86.38],
  [64.71, 75.95],
  [87.38, 63.35],
  [108.99, 42.51],
  [120.92, 15.36],
  [124.6, -5.9],
  [119.74, -32.27],
  [108.19, -53.52],
  [94.02, -70.96],
  [77.06, -81.81],
  [60.6, -88.8],
  [38.15, -95.59],
  [3, -98.85],
  [-31.75, -96.66],
  [-59.08, -89.59],
  [-85.7, -78.36],
  [-102.03, -62.52],
  [-112.73, -47.65],
  [-121.3, -27.87],
];
const roofOutline = [
  [21.04, 93.18],
  [20.56, 98.85],
  [-25.19, 98.44],
  [-25.82, 93.18],
  [-36.65, 91.91],
  [-35.55, 86.38],
  [-31.03, 54.19],
  [-19.68, 55.77],
  [0.29, 57.75],
  [18.05, 57.71],
  [28.86, 56.38],
  [32.02, 86.38],
  [32.94, 92.84],
];

function face(out, slot, p, tint) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), tint);
}

function trimFace(out, p, tint, normalUp) {
  const n = normalFor(...p);
  if (n[1] > 0 !== normalUp) p.reverse();
  out.addTriangle(
    'roof',
    'palette:#ffffff',
    p,
    normalFor(...p),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    tint,
  );
}

function trackPoint([x, z], radius, y) {
  const angle = Math.atan2(z, x),
    c = Math.cos(angle),
    s = Math.sin(angle);
  const segment = 42;
  const t = Math.abs(s) > 0.001 ? radius / Math.abs(s) : Infinity;
  const length =
    Math.abs(t * c) <= segment
      ? t
      : segment * Math.abs(c) + Math.sqrt(Math.max(0, radius * radius - segment * segment * s * s));
  return [length * c, y, length * s];
}

function bowl(out, detail) {
  const source = detail === 0 ? outline.filter((_, i) => i % 2 === 0) : outline;
  const order = [...source].sort((a, b) => Math.atan2(b[1], b[0]) - Math.atan2(a[1], a[0]));
  const y = ([x, z]) => 16.6 + (z > 73 && Math.abs(x) < 38 ? 7.7 : 0);
  const wall = (p, h) => [p[0], h, p[1]];
  for (let i = 0; i < source.length; i++) {
    const a = source[i],
      b = source[(i + 1) % source.length];
    for (const [low, hi, tint] of [
      [0, 4.38, ash],
      [4.38, 10.51, concrete],
    ]) {
      face(out, 'body', [wall(a, low), wall(b, low), wall(b, hi), wall(a, hi)], tint);
    }
    face(out, 'body', [wall(a, 10.51), wall(b, 10.51), wall(b, y(b)), wall(a, y(a))], pale);
    if (detail > 0 && i % 3 === 0) {
      const [x, z] = a;
      box(out, 'body', [x - 0.43, 0, z - 0.53], [x + 0.43, 11.54, z + 0.53], concrete);
    }
  }
  const steps = [4, 8, 14][detail];
  for (let i = 0; i < order.length; i++) {
    const a = order[i],
      b = order[(i + 1) % order.length];
    const a0 = trackPoint(a, 49.5, 0.72),
      b0 = trackPoint(b, 49.5, 0.72);
    const section = (inner, outer, t, lift) => [
      inner[0] + (outer[0] * 0.991 - inner[0]) * t,
      inner[1] + (y(outer) - inner[1]) * t + lift,
      inner[2] + (outer[1] * 0.991 - inner[2]) * t,
    ];
    for (let row = 0; row < steps; row++) {
      const u = row / steps,
        v = (row + 1) / steps;
      const p = section(a0, a, u, 0),
        q = section(b0, b, u, 0);
      const s = section(a0, a, v, (-0.51 * (y(a) - 0.72)) / steps),
        t = section(b0, b, v, (-0.51 * (y(b) - 0.72)) / steps);
      const col = row === 0 || (i % 7 === 0 && detail > 0) ? ash : concrete;
      face(out, 'deck', [p, s, t, q], col);
      face(out, 'body', [s, section(a0, a, v, 0), section(b0, b, v, 0), t], pale);
    }
  }
}

function field(out, detail) {
  const n = [24, 48, 72][detail];
  const sample = (i) => [Math.cos((-2 * Math.PI * i) / n), Math.sin((-2 * Math.PI * i) / n)];
  for (let i = 0; i < n; i++) {
    const a = sample(i),
      b = sample(i + 1);
    out.addTriangle(
      'sport',
      'palette:#ffffff',
      [[0, 0.46, 0], trackPoint(a, 49.66, 0.46), trackPoint(b, 49.66, 0.46)],
      [0, 1, 0],
      [
        [0.5, 0.5],
        [0, 0],
        [1, 0],
      ],
      track,
    );
    if (detail > 0) {
      const lanes = detail === 2 ? 8 : 4;
      for (let lane = 0; lane < lanes; lane++) {
        const d = 37.2 + (lane * 11.8) / lanes;
        face(
          out,
          'sport',
          [
            trackPoint(a, d, 0.473),
            trackPoint(b, d, 0.473),
            trackPoint(b, d - 0.068, 0.473),
            trackPoint(a, d - 0.068, 0.473),
          ],
          white,
        );
      }
    }
  }
  const pitch = [4, 8, 12][detail];
  for (let i = 0; i < pitch; i++) {
    const x = -56 + (i * 112) / pitch;
    box(out, 'sport', [x, 0.47, -35.2], [x + 112 / pitch, 0.49, 35.2], i % 2 ? grass : stripes);
  }
  if (detail > 0) {
    for (const x of [-53.5, 0, 53.5])
      box(out, 'sport', [x - 0.065, 0.49, -34.22], [x + 0.065, 0.501, 34.22], white);
    for (const z of [-34.22, 34.22])
      box(out, 'sport', [-53.5, 0.49, z - 0.065], [53.5, 0.501, z + 0.065], white);
    if (detail === 2) {
      for (let i = 0; i < 28; i++) {
        const angle = (j) => (-2 * Math.PI * j) / 28;
        const p = (j, r) => [r * Math.cos(angle(j)), 0.501, r * Math.sin(angle(j))];
        face(out, 'sport', [p(i, 9.22), p(i + 1, 9.22), p(i + 1, 9.08), p(i, 9.08)], white);
      }
      for (const s of [-1, 1]) {
        const x0 = Math.min(s * 36.8, s * 53.5),
          x1 = Math.max(s * 36.8, s * 53.5);
        for (const z of [-20.18, 20.18])
          box(out, 'sport', [x0, 0.49, z - 0.065], [x1, 0.501, z + 0.065], white);
        box(
          out,
          'sport',
          [s * 36.8 - 0.065, 0.49, -20.18],
          [s * 36.8 + 0.065, 0.501, 20.18],
          white,
        );
      }
    }
  }
}

function cover(out, detail) {
  const outline = roofOutline;
  const heights = ([x, z]) => 33.1 - 0.017 * Math.abs(x) + 0.078 * (z - 55);
  const at = (a, d) => [a[0], heights(a) - d, a[1]];
  const idx = earcut(outline.flat(), [], 2);
  for (let i = 0; i < idx.length; i += 3) {
    for (const [d, up] of [
      [0, true],
      [0.69, false],
    ]) {
      const points = idx.slice(i, i + 3).map((j) => at(outline[j], d));
      trimFace(out, points, roof, up);
    }
  }
  for (let i = 0; i < outline.length; i++) {
    const j = (i + 1) % outline.length;
    face(
      out,
      'trim',
      [at(outline[j], 0), at(outline[i], 0), at(outline[i], 0.69), at(outline[j], 0.69)],
      iron,
    );
  }
  for (const x of detail === 0 ? [-30, 0, 30] : [-32, -22, -11, 0, 11, 22, 30]) {
    const z = 86.5;
    beam(out, 'body', [x, 17.1, z], [x, heights([x, z]) - 0.63, z], 0.57, 0.64, ash);
    if (detail > 0) beam(out, 'trim', [x, 27.4, z], [x, 31.5, 57.8], 0.38, 0.49, iron);
  }
  box(out, 'body', [-29, 0, 80.4], [32, 9.4, 89.6], concrete);
  if (detail > 0) {
    for (const x of [-26, -16, -6, 4, 14, 24]) {
      box(out, 'trim', [x - 1.98, 1.2, 89.59], [x + 1.98, 6.68, 89.69], ash);
    }
  }
  for (const [x, z] of [
    [-101, 59],
    [-97, -60],
    [102, 57],
    [101, -55],
  ]) {
    const ring = (y, r) => [
      [x - r, y, z + r],
      [x + r, y, z + r],
      [x + r, y, z - r],
      [x - r, y, z - r],
    ];
    loft(out, 'trim', [ring(0, 0.51), ring(37, 0.23), ring(43.2, 0.16)], iron);
    box(out, 'trim', [x - 2.73, 40.91, z - 0.49], [x + 2.73, 43.26, z + 0.49], iron);
    if (detail > 0) {
      for (const offset of [-2, -1, 0, 1, 2])
        box(
          out,
          'trim',
          [x + offset - 0.41, 41.22, z - 0.52],
          [x + offset + 0.41, 42.69, z + 0.52],
          pale,
        );
    }
  }
}

function stadium(out, detail) {
  bowl(out, detail);
  field(out, detail);
  cover(out, detail);
}

export const buildSkyline = outward((out) => stadium(out, 0));
export const buildDistrict = outward((out) => stadium(out, 1));
export const buildMaster = outward((out) => stadium(out, 2));
