import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  wall: { graph: 'concrete_panel', slot: 'wall', roughness: 0.86, metallic: 0 },
  blue: { graph: 'metal_painted', slot: 'trim', roughness: 0.85, metallic: 0.06 },
  roof: { graph: 'metal_corrugated', slot: 'roof', roughness: 0.8, metallic: 0.14 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.78, metallic: 0.18 },
  turf: {
    localRef: 'palette:#ffffff',
    slot: 'foundation',
    roughness: 0.91,
    metallic: 0,
    name: 'Striped green football field',
  },
};

const concrete = [0.62, 0.62, 0.58];
const apron = [0.57, 0.5, 0.42];
const stone = [0.62, 0.61, 0.54];
const blue = [0.12, 0.3, 0.52];
const blueAlt = [0.16, 0.35, 0.55];
const dark = [0.27, 0.32, 0.33];
const tin = [0.61, 0.64, 0.64];
const turf = [0.2, 0.36, 0.19];
const stripes = [0.25, 0.41, 0.22];
const line = [0.82, 0.82, 0.72];
const tau = 2 * Math.PI;

function stadiumPoint(angle, width, length, height) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [
    width * Math.sign(c) * Math.pow(Math.abs(c), 0.69),
    height,
    length * Math.sign(s) * Math.pow(Math.abs(s), 0.69),
  ];
}

function triangle(out, slot, points, color) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    points,
    normalFor(...points),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    color,
  );
}

function panel(out, slot, points, color) {
  triangle(out, slot, points.slice(0, 3), color);
  triangle(out, slot, [points[0], points[2], points[3]], color);
}

function bowl(out, detail) {
  const segments = [32, 48, 64][detail];
  const rows = [4, 10, 18][detail];
  const width = 40.8;
  const length = 59.5;
  const height = (t, f) => 0.72 + f * (12.8 - 3.2 * Math.sin(t) * Math.sin(t));
  const p = (t, f, h) => stadiumPoint(t, width + 34 * f, length + 37.7 * f, h);
  const at = (t, f) => p(t, f, height(t, f));
  for (let section = 0; section < segments; section++) {
    const a = (tau * section) / segments;
    const b = (tau * (section + 1)) / segments;
    const mid = (a + b) / 2;
    const aisle = section % (segments / 8) === 0;
    panel(
      out,
      'wall',
      [p(a, 1, 0.03), p(a, 1.01, height(a, 1)), p(b, 1.01, height(b, 1)), p(b, 1, 0.03)],
      concrete,
    );
    panel(out, 'wall', [p(b, 0, 0.31), p(b, 0, 0.73), p(a, 0, 0.73), p(a, 0, 0.31)], stone);
    for (let row = 0; row < rows; row++) {
      const s = row / rows;
      const t = (row + 1) / rows;
      const qa = p(a, t, height(a, s));
      const qb = p(b, t, height(b, s));
      const pa = at(a, s);
      const pb = at(b, s);
      const color = !aisle && row % 4 !== 0 ? [blue, blueAlt][(section + row) % 2] : concrete;
      panel(out, !aisle && row % 4 !== 0 ? 'blue' : 'concrete', [pb, qb, qa, pa], color);
      panel(out, 'concrete', [qb, at(b, t), at(a, t), qa], stone);
    }
    panel(
      out,
      'concrete',
      [at(b, 1), p(b, 1.028, height(b, 1) + 0.42), p(a, 1.028, height(a, 1) + 0.42), at(a, 1)],
      concrete,
    );
    if (detail === 2 && section % 4 === 2) {
      const x = Math.cos(mid);
      const z = Math.sin(mid);
      const a0 = p(mid, 1.012, 0.19);
      const b0 = [a0[0] + x * 0.043, a0[1] + 4.1, a0[2] + z * 0.043];
      tube(out, 'frame', a0, b0, 0.12, dark, 4);
    }
  }
  const verts = Array.from({ length: segments }, (_, i) =>
    p((tau * (segments - i)) / segments, 1.025, 0),
  );
  out.addConvexPolygon(
    'concrete',
    'palette:#ffffff',
    verts,
    [0, 1, 0],
    (v) => [v[0] / 6, v[2] / 6],
    apron,
  );
}

function pitch(out, detail) {
  const wx = 34;
  const dz = 52.5;
  box(out, 'turf', [-35.6, 0, -53.9], [35.6, 0.21, 53.9], turf);
  const sections = detail ? 11 : 6;
  for (let s = 0; s < sections; s++) {
    const z0 = -dz + (2 * dz * s) / sections;
    const z1 = -dz + (2 * dz * (s + 1)) / sections;
    const points = [
      [-wx, 0.23, z1],
      [wx, 0.23, z1],
      [wx, 0.23, z0],
      [-wx, 0.23, z0],
    ];
    quad(out, 'turf', points, [0, 1, 0], s % 2 === 0 ? turf : stripes);
  }
  const y = 0.241;
  const paint = (x0, x1, z0, z1) =>
    quad(
      out,
      'turf',
      [
        [x0, y, z1],
        [x1, y, z1],
        [x1, y, z0],
        [x0, y, z0],
      ],
      [0, 1, 0],
      line,
    );
  const thickness = 0.147;
  for (const x of [-wx, wx]) paint(x - thickness / 2, x + thickness / 2, -dz, dz);
  for (const z of [-dz, 0, dz]) paint(-wx, wx, z - thickness / 2, z + thickness / 2);
  const count = detail ? 24 : 12;
  for (let i = 0; i < count; i++) {
    const a = (tau * i) / count;
    const b = (tau * (i + 1)) / count;
    const p = (r, t) => [r * Math.cos(t), y, r * Math.sin(t)];
    quad(out, 'turf', [p(9.08, b), p(9.23, b), p(9.23, a), p(9.08, a)], [0, 1, 0], line);
  }
  for (const z of [-dz, dz]) {
    for (const [width, depth] of [
      [20.16, 16.5],
      [9.16, 5.5],
    ]) {
      const a = Math.min(z, z - Math.sign(z) * depth);
      const b = Math.max(z, z - Math.sign(z) * depth);
      const edge = z - Math.sign(z) * depth;
      for (const x of [-width, width]) paint(x - 0.074, x + 0.074, a, b);
      paint(-width, width, edge - 0.074, edge + 0.074);
    }
    const post = 0.085;
    for (const x of [-3.66, 3.66])
      box(out, 'frame', [x - post, 0.22, z - post], [x + post, 2.54, z + post], line);
    box(out, 'frame', [-3.66, 2.41, z - post], [3.66, 2.57, z + post], line);
  }
}

function canopy(out, detail) {
  const low = -74.2;
  const high = -56.9;
  const back = 18.1;
  const front = 17.25;
  const points = [
    [low, back, 28],
    [high, front, 28],
    [high, front, -28],
    [low, back, -28],
  ];
  panel(out, 'roof', points, tin);
  panel(out, 'roof', points.map(([x, y, z]) => [x, y - 0.36, z]).reverse(), dark);
  for (const z of detail ? [-26, -17.5, -8.75, 0, 8.75, 17.5, 26] : [-25, -8, 8, 25]) {
    box(out, 'frame', [low - 0.23, 10.58, z - 0.24], [low + 0.23, 18.05, z + 0.24], dark);
    if (detail) tube(out, 'frame', [low, 16.65, z], [high + 0.02, 17.06, z], 0.12, dark, 4);
  }
  box(out, 'roof', [high - 0.18, 16.89, -28.02], [high + 0.15, 17.32, 28.02], blue);
  box(out, 'wall', [-73.5, 12.79, -18], [-66.2, 14.25, 18], stone);
}

function build(out, detail) {
  bowl(out, detail);
  pitch(out, detail);
  canopy(out, detail);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1));
export const buildMaster = outward((out) => build(out, 2));
