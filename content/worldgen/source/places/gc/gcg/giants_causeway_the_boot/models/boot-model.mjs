import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  face,
  floorSampler,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import fit from '../group-fit.json' with { type: 'json' };

export const surfaces = { basalt: surface('foundation', 'stone_basalt_raw', 0.93) };
const tint = palette({
  ash: '797c7e',
  olive: '848064',
  gray: '64696d',
  wet: '41474c',
  chalk: 'bdc0b4',
  lichen: 'a3a48a',
  oxide: '8a7060',
  cleft: '494846',
});
const ground = floorSampler(fit.groundGrid);
const basis = (a, b) => fit.modelForward.map((v, i) => v * a + fit.modelCross[i] * b);
const lerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const limit = (x) => Math.min(1, Math.max(0, x));
const TAU = 2 * Math.PI;
const rock = (out, points, n, color) => face(out, 'basalt', points, n, color);

// Longitudinal controls for the rounded sole, low rising toe and roughly fractured heel.
// Each row gives toe-axis position, lower/upper height, and the cross-axis radius and drift.
const profile = [
  [-1.24, 0.19, 0.5, 0.08, -0.04],
  [-1.16, 0.04, 1.01, 0.31, -0.03],
  [-1.03, -0.09, 1.48, 0.47, -0.04],
  [-0.88, -0.13, 1.78, 0.53, -0.05],
  [-0.71, -0.17, 1.96, 0.57, -0.02],
  [-0.57, -0.17, 1.98, 0.57, 0.0],
  [-0.42, -0.17, 1.91, 0.54, 0.03],
  [-0.3, -0.15, 1.72, 0.53, 0.02],
  [-0.18, -0.15, 1.37, 0.51, 0.02],
  [-0.03, -0.17, 1.04, 0.52, 0.04],
  [0.17, -0.14, 0.82, 0.53, 0.01],
  [0.39, -0.14, 0.68, 0.56, 0.02],
  [0.6, -0.14, 0.66, 0.57, 0.01],
  [0.78, -0.13, 0.71, 0.56, 0.02],
  [0.96, -0.12, 0.68, 0.5, 0.03],
  [1.1, -0.11, 0.6, 0.42, 0.035],
  [1.24, -0.02, 0.5, 0.3, 0.05],
  [1.34, 0.08, 0.37, 0.15, 0.02],
  [1.38, 0.16, 0.3, 0.06, 0.02],
];
const skylineSections = [0, 2, 4, 5, 7, 9, 11, 13, 15, 17, 18];
const jointAxes = [
  (angle) => 0.695 + 0.05 * Math.cos(angle) - 0.027 * Math.sin(3 * angle),
  (angle) => -0.63 + 0.128 * Math.cos(angle + 1.7) + 0.023 * Math.sin(5 * angle),
];

function rockPoint([x, lower, upper, radius, drift], angle) {
  const vertical = Math.sin(angle),
    side = Math.cos(angle);
  const ripple = 1 + 0.035 * Math.cos(3 * angle + 0.31 * x) + 0.032 * Math.sin(5 * angle - 2.5 * x);
  const joint = Math.max(...jointAxes.map((axis) => limit(1 - Math.abs(x - axis(angle)) / 0.06)));
  const offset =
    0.018 * Math.sin(13 * x - 4 * angle) + 0.009 * Math.cos(19 * x + 11 * angle) - joint * 0.031;
  const z = drift + (radius * ripple + offset) * side;
  const crown = 0.04 * Math.cos(3 * angle + 1.18) - 0.023 * Math.cos(5 * angle - 2.1 * x);
  const y =
    mix(lower, upper, vertical * 0.5 + 0.5) +
    crown * Math.max(0, vertical) * (upper - lower) +
    offset * vertical;
  const world = basis(x, z);
  return { point: [world[0], y + ground(world), world[1]], x, z, y, angle, joint };
}

// Lichen clusters follow the photographed exposed shoulders and toe flanks. Darker
// basalt stays visible around the rounded sole and where steep fractures retain damp.
const crust = [
  [-0.77, 1.11, 0.27, 0.43],
  [-0.77, 2.19, 0.24, 0.44],
  [-0.48, 0.59, 0.14, 0.29],
  [-0.57, 2.75, 0.18, 0.36],
  [-0.18, 1.64, 0.19, 0.3],
  [0.23, 1.03, 0.18, 0.37],
  [0.93, 0.9, 0.23, 0.51],
  [0.92, 2.49, 0.29, 0.41],
  [0.74, 5.98, 0.29, 0.26],
];
function shade(x, y, angle, joint, level) {
  const damp = limit((0.47 - y) / 0.47);
  const stripe = (Math.sin(5 * x + 3.2 * angle) + Math.cos(7 * x - 4.7 * angle) + 2) * 0.25;
  let color = lerp(tint.ash, tint.gray, 0.1 + 0.33 * stripe);
  color = lerp(color, tint.wet, 0.71 * damp);
  const distance = Math.min(
    ...crust.map(([cx, a, rx, ra]) => {
      const off = Math.abs(angle - a),
        angular = Math.min(off, TAU - off);
      return Math.hypot((x - cx) / rx, angular / ra);
    }),
  );
  const fleck = 0.11 * Math.cos(41 * x + 29 * angle) + 0.2 * Math.sin(25 * x - 13 * angle);
  const patch = limit((1.24 - distance + fleck) * 1.53);
  color = lerp(
    color,
    lerp(tint.lichen, tint.chalk, 0.4 + 0.32 * stripe),
    patch * (0.8 - 0.3 * damp),
  );
  const weather = 0.35 * limit(Math.sin(15 * x + 7 * angle)) * limit(Math.cos(11 * x - 3 * angle));
  color = lerp(color, y < 0.4 ? tint.olive : tint.oxide, weather * (1 - patch));
  if (level >= 2) color = lerp(color, tint.cleft, 0.51 * joint);
  return color;
}

function body(out, level) {
  const sides = [10, 16, 24, 40][level],
    n = [1, 1, 2, 4][level];
  const sections = level === 0 ? skylineSections.map((i) => profile[i]) : profile;
  const rows = [sections[0]];
  for (let i = 1; i < sections.length; i++)
    for (let j = 1; j <= n; j++) rows.push(lerp(sections[i - 1], sections[i], j / n));
  const rings = rows.map((row) =>
    Array.from({ length: sides }, (_, j) => rockPoint(row, (j * TAU) / sides)),
  );
  const triangle = (a, b, c) => {
    const angles = [a.angle, b.angle, c.angle];
    const crossesSeam = Math.max(...angles) - Math.min(...angles) > Math.PI;
    const angle = angles.reduce((sum, v) => sum + (crossesSeam && v === 0 ? TAU : v) / 3, 0);
    const cross = basis(0, Math.cos(angle));
    const color = shade(
      (a.x + b.x + c.x) / 3,
      (a.y + b.y + c.y) / 3,
      angle,
      (a.joint + b.joint + c.joint) / 3,
      level,
    );
    rock(out, [a.point, b.point, c.point], [cross[0], Math.sin(angle), cross[1]], color);
  };
  for (let i = 1; i < rings.length; i++) {
    const a = rings[i - 1],
      b = rings[i];
    for (let j = 0; j < sides; j++) {
      const k = (j + 1) % sides;
      triangle(a[j], b[j], b[k]);
      triangle(a[j], b[k], a[k]);
    }
  }
  for (const [row, axis] of [
    [rings[0], -1],
    [rings.at(-1), 1],
  ]) {
    const [x, z] = basis(axis, 0);
    const points = row.map((p) => p.point),
      centre = points.reduce((sum, p) => sum.map((v, i) => v + p[i] / sides), [0, 0, 0]);
    for (let i = 0; i < sides; i++)
      rock(
        out,
        [centre, points[i], points[(i + 1) % sides]],
        [x, 0, z],
        lerp(tint.wet, tint.gray, 0.32),
      );
  }
}

// These few visible stones are the contact under the sole. The neighbouring free
// boulder and the wider intertidal cobble field are independent geography.
function contact(out, level) {
  const stones = [
    [-0.97, 0.26, 0.23, 0.26, 0.22],
    [-0.63, -0.36, 0.35, 0.26, 0.14],
    [-0.34, 0.32, 0.38, 0.24, 0.13],
    [0.41, -0.3, 0.38, 0.29, 0.14],
    [0.97, 0.22, 0.3, 0.31, 0.18],
    [-0.08, -0.02, 0.33, 0.32, 0.15],
  ];
  const sides = [5, 6, 7, 8][level];
  for (const [x, z, rx, rz, h] of stones) {
    const levels = [-0.14, 0.035, h].map((height, i) =>
      Array.from({ length: sides }, (_, j) => {
        const a = (j * TAU) / sides;
        const swell = [0.88, 1, 0.48][i] * (0.9 + 0.14 * Math.cos(3 * a + 11 * x));
        const p = basis(x + rx * swell * Math.cos(a) + 0.06 * i, z + rz * swell * Math.sin(a));
        return [p[0], ground(p) + height + Math.sin(2 * a + z) * 0.025, p[1]];
      }),
    );
    for (let i = 1; i < levels.length; i++)
      for (let j = 0; j < sides; j++) {
        const k = (j + 1) % sides,
          a = ((j + 0.5) * TAU) / sides;
        const n = basis(Math.cos(a), Math.sin(a));
        rock(
          out,
          [levels[i - 1][j], levels[i - 1][k], levels[i][k], levels[i][j]],
          [n[0], 0.12, n[1]],
          lerp(tint.wet, tint.gray, 0.24 + 0.35 * i + 0.11 * Math.cos(j + x)),
        );
      }
    rock(out, levels[0], [0, -1, 0], tint.wet);
    rock(out, levels.at(-1), [0, 1, 0], lerp(tint.gray, tint.lichen, 0.19));
  }
}

function build(out, level) {
  body(out, level);
  contact(out, level);
}
export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export const buildMaster = buildCloseup;
