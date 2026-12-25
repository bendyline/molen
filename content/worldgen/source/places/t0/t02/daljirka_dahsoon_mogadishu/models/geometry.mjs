/**
 * Daljirka Dahsoon: a gray concrete obelisk on a block with a sky-blue star panel, in a walled
 * garden above the street. The mapped wall and steps give the plan.
 * Frame: +Z faces the broad steps and the street in the south, y = 0 lies under the wall's foot.
 */
import { loft, normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { box, prism, quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  pylon: { graph: 'concrete_plain', slot: 'wall', roughness: 0.88, metallic: 0 },
  apron: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92, metallic: 0 },
  paving: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.93, metallic: 0 },
  garden: { localRef: 'palette:#ffffff', name: 'dry garden soil and shrubs', slot: 'foundation', roughness: 1, metallic: 0 },
  emblem: { graph: 'metal_painted', slot: 'trim', roughness: 0.73, metallic: 0.1 },
};
const gray = [0.52, 0.51, 0.48],
  pale = [0.63, 0.62, 0.58],
  dark = [0.43, 0.42, 0.4],
  render = [0.46, 0.455, 0.43];
const white = [0.86, 0.85, 0.8],
  blue = [0.24, 0.5, 0.68],
  soil = [0.36, 0.36, 0.22],
  leaf = [0.2, 0.29, 0.13],
  brick = [0.57, 0.43, 0.37],
  stair = [0.7, 0.62, 0.58],
  stairMark = [0.52, 0.33, 0.31],
  joint = [0.33, 0.325, 0.31],
  hole = [0.2, 0.2, 0.19];

/** Garden level, and the mapped wall from the west side of the steps round to the east side. */
const G = 4.3;
const wall = [
  [-7.8, 27.1],
  [-12, 26.5],
  [-14.1, 25.4],
  [-30.5, 10],
  [-32.9, 4.4],
  [-33.3, 2.2],
  [-32.9, -1.2],
  [-31.1, -6.1],
  [-9.5, -29],
  [7.6, -30.2],
  [31.3, -7.1],
  [33.7, -2],
  [34, 1.2],
  [33.5, 4.9],
  [30.7, 9.1],
  [15.8, 24.6],
  [12.1, 27.2],
  [8.6, 27.2],
];
const notch = [
  [8.6, 15.7],
  [-7.8, 15.7],
];
/** Planting beds of the map around the monument. */
const beds = [
  [[3.9, -8.5], [6.1, -8.6], [8.1, -11.4], [7.4, -12.8], [3.8, -13.1]],
  [[-13.1, -7.9], [-10.3, -5.9], [-10.9, -10]],
  [[-7.8, -11.8], [-5.8, -8.3], [-4.4, -9.1], [-4.9, -13.2]],
  [[-15.8, -5.5], [-16.9, -1], [-13, -0.6], [-12, -3.4]],
  [[-16.1, 7.9], [-12.4, 6.1], [-13.9, 4.1], [-16.7, 4.5]],
  [[-13.4, 10.8], [-11.1, 13.7], [-10.8, 8.8]],
  [[9.8, -5], [12.8, -6.6], [10.9, -9.2], [8.9, -6.4]],
  [[11.9, -1.8], [12.4, -0.1], [16, -0.2], [14.9, -3.6]],
  [[12.8, 4], [11.9, 6.2], [14.7, 8.4], [15.5, 4.7]],
  [[9.5, 8.9], [9.1, 13.1], [9.5, 13.9], [12.3, 11]],
];

/** Mapped thickets nearer the wall. */
const thickets = [
  [[-21.1, 13.3], [-12.1, 23.6], [-11.7, 16.3], [-17, 11.1]],
  [[-25.5, 13.6], [-20.1, 10.9], [-21.8, 4.3], [-26.9, 3.9], [-28.2, 9.9]],
  [[-27.8, -0.8], [-22.2, -0.9], [-20.2, -7.5], [-23.2, -9.1], [-28, -4.1]],
  [[18.8, 11.1], [23.8, 14.5], [30.3, 7.5], [28, 5], [20.7, 4.8]],
  [[11.7, 18.3], [11.2, 26], [21, 17.1], [16.8, 13.9]],
  [[19.2, -6.3], [21.1, 0.3], [30.3, 0.5], [23.4, -8.5]],
];

const face = (out, slot, points, color) =>
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
const square = (y, r, z = r) => [
  [-r, y, z],
  [r, y, z],
  [r, y, -z],
  [-r, y, -z],
];
const area = (p) =>
  p.reduce((sum, a, i) => {
    const b = p[(i + 1) % p.length];
    return sum + a[0] * b[1] - b[0] * a[1];
  }, 0) / 2;

/** Flat polygon with any outline, cut into triangles from its convex corners. */
function flat(out, slot, outline, y, color) {
  const p = area(outline) > 0 ? outline.toReversed() : [...outline];
  const turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  while (p.length > 2) {
    const i = p.findIndex((b, k) => {
      const a = p[(k + p.length - 1) % p.length],
        c = p[(k + 1) % p.length];
      if (turn(a, b, c) >= 0) return false;
      return !p.some(
        (q) =>
          ![a, b, c].includes(q) && turn(a, b, q) <= 0 && turn(b, c, q) <= 0 && turn(c, a, q) <= 0,
      );
    });
    if (i < 0) throw new Error('The outline crosses itself');
    const corners = [p[(i + p.length - 1) % p.length], p[i], p[(i + 1) % p.length]];
    out.addTriangle(
      slot,
      'palette:#ffffff',
      corners.map(([x, z]) => [x, y, z]),
      [0, 1, 0],
      corners,
      color,
    );
    p.splice(i, 1);
  }
}

function star(out, x, y, z, r, color, back = false) {
  const point = (i) => {
    const angle = Math.PI / 2 + (Math.PI * i) / 5,
      radius = i % 2 ? r * 0.42 : r;
    return [x + radius * Math.cos(angle) * (back ? -1 : 1), y + radius * Math.sin(angle), z];
  };
  for (let i = 0; i < 10; i++)
    out.addTriangle(
      'emblem',
      'palette:#ffffff',
      [[x, y, z], point(i), point(i + 1)],
      [0, 0, back ? -1 : 1],
      [
        [0.5, 0.5],
        [0, 1],
        [1, 1],
      ],
      color,
    );
}

/** A straight wall slab along one side, `off` metres out from the mapped line. */
function slab(out, slot, a, b, y0, y1, thick, color) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = [((b[1] - a[1]) / d) * (thick / 2), (-(b[0] - a[0]) / d) * (thick / 2)];
  const foot = [
    [a[0] - n[0], a[1] - n[1]],
    [a[0] + n[0], a[1] + n[1]],
    [b[0] + n[0], b[1] + n[1]],
    [b[0] - n[0], b[1] - n[1]],
  ];
  prism(out, slot, area(foot) > 0 ? foot.toReversed() : foot, y0, y1, color);
}

/** Balustrade with a white pierced band between a gray base, a rail and piers. */
function balustrade(out, a, b, tier) {
  slab(out, 'pylon', a, b, G, G + 0.32, 0.34, render);
  slab(out, 'emblem', a, b, G + 0.32, G + 0.76, 0.16, white);
  slab(out, 'pylon', a, b, G + 0.76, G + 0.9, 0.36, gray);
  if (tier < 2) return;
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
    u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  const posts = Math.max(1, Math.round(d / 6));
  for (let i = 0; i <= posts; i++) {
    const t = Math.min(d - 0.2, Math.max(0.2, (d * i) / posts)),
      c = [a[0] + u[0] * t, a[1] + u[1] * t];
    slab(out, 'pylon', [c[0] - u[0] * 0.2, c[1] - u[1] * 0.2], [c[0] + u[0] * 0.2, c[1] + u[1] * 0.2], G, G + 0.96, 0.46, render);
  }
  // Openings of the lattice, on the outer face.
  const n = Math.floor(d / 0.42);
  for (let i = 1; i < n; i++)
    for (const [y, shift] of [[G + 0.44, 0], [G + 0.64, 0.5]]) {
      const t = ((i + shift) * d) / n;
      if (t > d - 0.25) continue;
      const at = (s, h) => [a[0] + u[0] * (t + s) - u[1] * -0.112, y + h, a[1] + u[1] * (t + s) + u[0] * -0.112];
      const p = [at(-0.11, 0), at(0, -0.08), at(0.11, 0), at(0, 0.08)];
      face(out, 'pylon', p.toReversed(), hole);
    }
}

/** Shrubs on one bed: a low mass that draws in toward its top. */
function shrubs(out, bed, height, color) {
  const p = area(bed) > 0 ? bed.toReversed() : bed;
  const c = [0, 1].map((k) => p.reduce((sum, v) => sum + v[k], 0) / p.length);
  const ring = (y, f) => p.map(([x, z]) => [c[0] + (x - c[0]) * f, y, c[1] + (z - c[1]) * f]);
  loft(out, 'garden', [ring(G - 0.2, 0.96), ring(G + height * 0.55, 1), ring(G + height, 0.7)], color);
}

function flag(out, x, z, top, tier, colors) {
  tube(out, 'emblem', [x, G, z], [x, top, z], 0.06, [0.72, 0.73, 0.72], tier ? 5 : 3);
  if (tier === 0) return;
  const high = 1.25 / colors.length;
  colors.forEach((color, i) => {
    const y = top - 0.35 - i * high;
    loft(
      out,
      'emblem',
      [
        [[x + 0.05, y - high, z + 0.02], [x + 0.05, y, z + 0.02], [x + 0.05, y, z - 0.02], [x + 0.05, y - high, z - 0.02]],
        [[x + 1.95, y - high - 0.35, z + 0.32], [x + 1.95, y - 0.35, z + 0.32], [x + 1.95, y - 0.35, z + 0.28], [x + 1.95, y - high - 0.35, z + 0.28]],
      ],
      color,
    );
  });
}

function steps(out, tier) {
  const count = [3, 9, 18][tier],
    foot = 0.9;
  for (let i = 0; i < count; i++) {
    const y1 = foot + ((G - foot) * (i + 1)) / count,
      y0 = i ? foot + ((G - foot) * i) / count : 0;
    const z0 = 28.4 - (12.7 * (i + 1)) / count,
      z1 = 28.4 - (12.7 * i) / count;
    face(out, 'paving', [[-7.6, y0, z1], [8.4, y0, z1], [8.4, y1, z1], [-7.6, y1, z1]], stair);
    face(out, 'paving', [[-7.6, y1, z1], [8.4, y1, z1], [8.4, y1, z0], [-7.6, y1, z0]], [0.6, 0.57, 0.53]);
    if (tier === 2)
      for (let k = 0; k < 20; k++) {
        const x = -7.2 + k * 0.8 + (i % 2) * 0.4;
        if (x > 8) continue;
        face(out, 'paving', [[x - 0.2, y1 - 0.15, z1 + 0.03], [x + 0.2, y1 - 0.15, z1 + 0.03], [x + 0.2, y1 - 0.04, z1 + 0.03], [x - 0.2, y1 - 0.04, z1 + 0.03]], stairMark);
      }
  }
  // Outer cheeks close the flight, and two sloping white cheeks divide it.
  for (const x of tier ? [-7.8, -4.6, 5.4, 8.6] : [-7.8, 8.6]) {
    const inner = Math.abs(x - 0.4) < 6,
      up = inner ? 0.55 : 0.02,
      w = inner ? 0.16 : 0.2;
    const side = (dx) => [
      [x + dx, 0, 28.5],
      [x + dx, 0.9 + up, 28.5],
      [x + dx, G + up, 15.7],
      [x + dx, 0, 15.7],
    ];
    loft(out, inner ? 'emblem' : 'apron', [side(-w).toReversed(), side(w).toReversed()], inner ? white : render);
  }
}

function monument(out, tier) {
  const P = G + 0.36;
  box(out, 'paving', [-4.6, G - 0.2, -4.6], [4.6, G + 0.18, 4.6], [0.66, 0.64, 0.59]);
  box(out, 'paving', [-3.5, G, -3.5], [3.5, P, 3.5], [0.69, 0.67, 0.62]);
  const shoulder = P + 3.3,
    foot = shoulder + 0.55,
    top = P + 20;
  loft(out, 'pylon', [square(P, 2.2), square(shoulder, 2.2), square(foot, 1.3)], render);
  const courses = [2, 8, 34][tier];
  const half = (t) => 1.05 - 0.65 * t;
  for (let i = 0; i < courses; i++) {
    const [a, b] = [i / courses, (i + 1) / courses];
    const y = (t) => foot + (top - foot) * t;
    const base = a < 0.36 ? (i % 3 === 1 ? gray : dark) : i % 4 === 2 ? gray : pale;
    // Close by, a thin dark joint fills the foot of each course.
    const seam = tier === 2 && i ? a + 0.045 / (top - foot) : a;
    if (seam > a)
      loft(out, 'pylon', [square(y(a), half(a)), square(y(seam), half(seam))], joint, { cap: false });
    loft(out, 'pylon', [square(y(seam), half(seam)), square(y(b), half(b))], base, { cap: false });
  }
  const cap = square(top, 0.4);
  for (let i = 0; i < 4; i++) {
    const p = [cap[i], cap[(i + 1) % 4], [0, top + 0.42, 0]];
    out.addTriangle('pylon', 'palette:#ffffff', p, normalFor(...p), [[0, 0], [1, 0], [0.5, 1]], pale);
  }
  // Star panel in front, plain recessed panels on the other sides.
  const y0 = P + 0.05,
    y1 = P + 2.85;
  box(out, 'emblem', [-1.05, y0, 2.15], [1.05, y1, 2.26], white);
  box(out, 'emblem', [-0.93, y0 + 0.08, 2.2], [0.93, y1 - 0.1, 2.31], blue);
  star(out, 0, P + 1.65, 2.35, 0.36, white);
  if (tier < 1) return;
  for (const [n, u] of [[[1, 0], [0, 1]], [[-1, 0], [0, 1]], [[0, -1], [1, 0]]]) {
    const at = (s, y) => [n[0] * 2.24 + u[0] * s, y, n[1] * 2.24 + u[1] * s];
    const p = [at(-0.95, y0), at(0.95, y0), at(0.95, y1), at(-0.95, y1)];
    const m = normalFor(...p.slice(0, 3));
    face(out, 'pylon', m[0] * n[0] + m[2] * n[1] > 0 ? p : p.toReversed(), dark);
  }
}

function memorial(out, tier) {
  const sides = wall.slice(0, -1).map((a, i) => [a, wall[i + 1]]);
  flat(out, 'garden', [...wall, ...notch], G - 0.12, soil);
  for (const [a, b] of sides) {
    slab(out, 'apron', a, b, 0, G, 0.5, render);
    if (tier) balustrade(out, a, b, tier);
    else slab(out, 'emblem', a, b, G, G + 0.88, 0.3, [0.66, 0.65, 0.61]);
  }
  steps(out, tier);
  // Returns of the garden wall beside the steps.
  for (const [a, b] of [[[-7.8, 27.1], [-7.8, 15.9]], [[8.6, 15.9], [8.6, 27.2]]]) {
    slab(out, 'apron', a, b, 0, G, 0.5, render);
    if (tier) balustrade(out, a, b, tier);
  }
  // Brick walks: from the steps to the monument, and round it.
  box(out, 'paving', [-3.6, G - 0.4, 4.6], [4.4, G - 0.04, 15.75], brick);
  box(out, 'paving', [-7.4, G - 0.4, -7], [7.4, G - 0.07, 6.6], brick);
  if (tier) for (const bed of beds) shrubs(out, bed, 0.7, leaf);
  if (tier) for (const bed of thickets) shrubs(out, bed, 1.7, [0.17, 0.26, 0.12]);
  monument(out, tier);
  // Corner piers with the two tall flags, and lower flags along the wall.
  const somali = [blue];
  for (const [x, z, colors] of [[-7.8, 27.1, somali], [8.6, 27.2, [[0.62, 0.1, 0.14], [0.1, 0.13, 0.36]]]]) {
    box(out, 'pylon', [x - 0.55, G - 0.1, z - 0.55], [x + 0.55, G + 1.15, z + 0.55], white);
    if (tier) box(out, 'emblem', [x - 0.38, G + 0.3, z + 0.5], [x + 0.38, G + 1, z + 0.6], blue);
    flag(out, x, z, G + 8, tier, colors);
  }
  if (tier) for (const i of [3, 5, 7, 8, 9, 10, 12, 14]) flag(out, wall[i][0] * 0.985, wall[i][1] * 0.985, G + 5.2, tier, somali);
}

export const buildSkyline = outward((out) => memorial(out, 0));
export const buildDistrict = outward((out) => memorial(out, 1));
export const buildMaster = outward((out) => memorial(out, 2));
