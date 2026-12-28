/** Helmet-profile white roof over the Tseung Kwan O indoor velodrome. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94, metallic: 0 },
  shell: { slot: 'roof', graph: 'metal_stainless_beadblasted', roughness: 0.61, metallic: 0.2 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.87, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.59, metallic: 0.17 },
  glass: {
    slot: 'window',
    localRef: 'palette:#55737c',
    name: 'lower hall glazing',
    roughness: 0.28,
    metallic: 0.13,
  },
  lawn: {
    slot: 'foundation',
    localRef: 'palette:#728353',
    name: 'landing garden',
    roughness: 0.94,
    metallic: 0,
  },
};
const stone = [0.55, 0.55, 0.5];
const white = [
  [0.68, 0.7, 0.69],
  [0.73, 0.75, 0.72],
  [0.7, 0.72, 0.72],
  [0.75, 0.76, 0.73],
];
const silver = [0.59, 0.63, 0.62];
const seam = [0.39, 0.46, 0.47];
const blue = [
  [0.052, 0.064, 0.08],
  [0.079, 0.097, 0.113],
  [0.065, 0.077, 0.102],
  [0.082, 0.103, 0.123],
];
function face(out, slot, q, color) {
  quad(out, slot, q, normalFor(...q.slice(0, 3)), color);
}
function capPoint(a, t) {
  const x = Math.cos(a),
    z = Math.sin(a);
  const length = 72 + 2 * z - 1.45 * x;
  const width = 51.5 + 1.9 * x;
  return [
    Math.sign(x) * Math.pow(Math.abs(x), 0.88) * length * t + 6 * (1 - t),
    28.7 - 16.2 * Math.pow(t, 2.7) + x * t * 2.5,
    z * width * t + 1.35 * t,
  ];
}
function cape(out, detail) {
  const sides = { master: 96, district: 50, skyline: 24 }[detail];
  const strips =
    detail === 'skyline'
      ? [0.045, 0.4, 0.71, 0.9, 1]
      : [0.035, 0.2, 0.36, 0.58, 0.73, 0.83, 0.93, 1];
  const rows = strips.map((t) =>
    Array.from({ length: sides }, (_, i) => capPoint((-2 * Math.PI * i) / sides, t)),
  );
  for (let j = 1; j < rows.length; j++) {
    const [lo, hi] = [rows[j - 1], rows[j]];
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides;
      const dark = j > 2 && i % Math.round(sides / 12) === 0;
      face(
        out,
        'shell',
        [lo[i], hi[i], hi[k], lo[k]],
        dark ? [0.57, 0.61, 0.6] : white[Math.floor(i / 4) % white.length],
      );
    }
  }
  out.addConvexPolygon(
    'shell',
    'palette:#fff',
    rows[0],
    normalFor(...rows[0].slice(0, 3)),
    (p) => [p[0], p[2]],
    white[1],
  );
  const outer = rows.at(-1);
  const fascia = (p) => [p[0], p[1] - 1.52, p[2]];
  const lower = outer.map(fascia);
  for (let i = 0; i < sides; i++) {
    const k = (i + 1) % sides;
    face(out, 'trim', [lower[i], lower[k], outer[k], outer[i]], silver);
  }
  const soffit = lower.slice().reverse();
  out.addConvexPolygon(
    'trim',
    'palette:#fff',
    soffit,
    normalFor(...soffit.slice(0, 3)),
    (p) => [p[0], p[2]],
    seam,
  );
}
function lowerHall(out, detail) {
  const n = { master: 64, district: 32, skyline: 16 }[detail];
  loft(out, 'foundation', [radialRing(-0.625, 73, 53, n), radialRing(1.88, 72.9, 52.6, n)], stone);
  const view = (y, t) =>
    Array.from({ length: n }, (_, i) => {
      const [x, , z] = capPoint((-2 * Math.PI * i) / n, t);
      return [x, y, z];
    });
  loft(out, 'wall', [view(1.86, 0.86), view(4.15, 0.86)], stone);
  const front = view(4.12, 0.857),
    middle = view(7.9, 0.875),
    top = view(13.08, 0.894);
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % n;
    face(out, 'glass', [front[i], front[k], middle[k], middle[i]], blue[i % blue.length]);
    face(out, 'glass', [middle[i], middle[k], top[k], top[i]], blue[(i + 1) % blue.length]);
    if (detail === 'skyline') continue;
    const raised = (p, y) => [p[0] * 1.003, p[1] + y, p[2] * 1.003];
    face(
      out,
      'trim',
      [
        raised(middle[i], -0.78),
        raised(middle[k], -0.78),
        raised(middle[k], 0.82),
        raised(middle[i], 0.82),
      ],
      silver,
    );
  }
  for (let i = 0; i < 6; i++) {
    const x0 = -35 + i * 11.8,
      x1 = x0 + 11.8;
    const dip = (x) => 9.28 + 1.4 * (x / 35) * (x / 35);
    face(
      out,
      'shell',
      [
        [x0, dip(x0), 36],
        [x0, dip(x0) - 0.27, 54],
        [x1, dip(x1) - 0.27, 54],
        [x1, dip(x1), 36],
      ],
      white[2],
    );
    face(
      out,
      'trim',
      [
        [x0, dip(x0) - 0.73, 54],
        [x1, dip(x1) - 0.73, 54],
        [x1, dip(x1) - 0.27, 54],
        [x0, dip(x0) - 0.27, 54],
      ],
      silver,
    );
  }
  box(out, 'foundation', [-30, -0.625, 33], [30, 2.85, 58], stone);
  for (let i = 0; i < 15; i++)
    box(
      out,
      'foundation',
      [-20, -0.625, 58 + i * 0.33],
      [20, 2.7 - i * 0.18, 58.34 + i * 0.33],
      stone,
    );
  box(out, 'foundation', [-68.7, 3.3, 39], [-26, 4.25, 44.7], stone);
  box(out, 'wall', [-62.9, -0.625, 39.2], [-60.3, 3.6, 44.4], stone);
  if (detail === 'skyline') return;
  for (const x of [-31, -19, 19, 31])
    beam(out, 'trim', [x, 2.83, 49], [x + 1.6, 9.5, 49], 0.28, 0.49, silver);
  loft(
    out,
    'lawn',
    [radialRing(-0.625, 18, 10, 18, [51, 51]), radialRing(1.42, 17, 9, 18, [51, 51])],
    [0.37, 0.43, 0.28],
  );
}
function build(out, detail) {
  lowerHall(out, detail);
  cape(out, detail);
}
export const buildModel = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
