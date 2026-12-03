import { readFileSync } from 'node:fs';
import {
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';

export const surfaces = {
  wall: surface('wall', 'stone_limestone_raw', 0.96),
  coarse: surface('wall', 'stone_drywall', 0.95),
  masonry: surface('trim', 'stone_limestone_weathered', 0.95),
  floor: surface('foundation', 'earth_rammed', 0.97),
  gravel: surface('foundation', 'gravel', 0.98),
};
const C = palette({
  buff: 'b2ad94',
  sand: 'c5bba0',
  chalk: 'd0c8ad',
  mortar: 'aaa289',
  age: '948f7e',
  light: 'cbc5ad',
  green: '777f54',
  grass: '6f8b55',
  sage: '86996a',
  darkGreen: '616845',
  fern: '4d6841',
  ochre: '999279',
  soil: '8e8764',
  dark: '797363',
  dust: 'b7b194',
  darkOchre: '85785f',
});
const {
  axis: [U, V],
  cutoutArch,
  cellGrid,
} = JSON.parse(readFileSync(new URL('../ramiers-plan.json', import.meta.url), 'utf8'));
const world = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const UP = [0, 1, 0];
const shade = (a, b, k) => a.map((c, i) => mix(c, b[i], k));
const sequence = (start, end, n) => Array.from({ length: n + 1 }, (_, i) => mix(start, end, i / n));
const jitter = (i, j) => {
  const n = Math.sin((i + 1) * 42.679 + (j + 9) * 159.317) * 43758.54849;
  return n - Math.floor(n);
};
const lerp2 = (a, b, t) => a.map((n, i) => mix(n, b[i], t));
const pt = ([x, z], y) => [x, y, z];
const extend = ([x, z], [a, b], f) => [x + a * f, z + b * f];
const normal3 = ([x, z]) => [x, 0, z];

export function ground(x, z) {
  const v = (x + 11.6) / 0.725,
    w = (z + 11.6) / 0.725;
  const a = Math.floor(v),
    b = Math.floor(w);
  const s = v - a,
    t = w - b;
  return mix(
    mix(cellGrid[b][a], cellGrid[b][a + 1], s),
    mix(cellGrid[b + 1][a], cellGrid[b + 1][a + 1], s),
    t,
  );
}
function cutFloor([x, z]) {
  const west = Math.max(0, Math.min(1, (-x - 2) / 7));
  const north = Math.max(0, Math.min(1, (-z - 2) / 8));
  const edge = Math.max(0, (x - 7.4) / 2.5, (z - 7.9) / 3.1);
  const depth = 0.16 + west * 0.87 + north * 0.45 + edge * 0.52;
  return (
    ground(x, z) -
    depth -
    0.085 * Math.cos(x * 0.45 - z * 0.36) -
    0.07 * Math.sin(z * 0.9 + x * 0.37)
  );
}
const contacts = ([x, z]) => ground(x, z) + 0.025;

function rotated(out) {
  const add = (method) => (slot, ref, points, normal, uv, color) =>
    out[method](slot, ref, points.map(world), world(normal), uv, color);
  return {
    addTriangle: add('addTriangle'),
    addQuad: add('addQuad'),
    addConvexPolygon: add('addConvexPolygon'),
  };
}

function excavation(out, lod) {
  const [a, b, c, d] = cutoutArch;
  const res = [7, 13, 23, 31][lod];
  const cross = sequence(a[0], b[0], res);
  const along = sequence(a[1], d[1], res);
  for (let j = 0; j < res; j++) {
    for (let i = 0; i < res; i++) {
      const pin = [
        [cross[i], along[j]],
        [cross[i + 1], along[j]],
        [cross[i + 1], along[j + 1]],
        [cross[i], along[j + 1]],
      ];
      const corners = pin.map((q) => pt(q, cutFloor(q)));
      const tone = shade(C.grass, C.soil, jitter(i, j) * 0.36);
      face(out, 'floor', corners, UP, tone);
    }
  }
  const rim = 0.19;
  const span = [9, 13, 23, 30][lod];
  for (const [i, start] of [a, b, c, d].entries()) {
    const end = [a, b, c, d][(i + 1) % 4];
    const len = Math.hypot(end[0] - start[0], end[1] - start[1]);
    const inside = [(start[1] - end[1]) / len, (end[0] - start[0]) / len];
    for (let j = 0; j < span; j++) {
      const p = lerp2(start, end, j / span),
        q = lerp2(start, end, (j + 1) / span);
      const clay = jitter(j, i);
      const brokenEdge = i === 1 || i === 2;
      const borderP = extend(p, inside, -0.02),
        borderQ = extend(q, inside, -0.02);
      const ledgeP = extend(p, inside, rim),
        ledgeQ = extend(q, inside, rim);
      const hp = contacts(borderP) + (brokenEdge ? 0.048 : 0.12) * clay,
        hq = contacts(borderQ) + (brokenEdge ? 0.048 : 0.12) * jitter(j + 1, i);
      const innerP = extend(p, inside, 0.23 + clay * 0.1);
      const innerQ = extend(q, inside, 0.23 + jitter(j + 1, i) * 0.1);
      face(
        out,
        'coarse',
        [
          pt(innerP, cutFloor(innerP) - 0.08),
          pt(innerQ, cutFloor(innerQ) - 0.08),
          pt(ledgeQ, hq),
          pt(ledgeP, hp),
        ],
        normal3(inside),
        shade(C.age, C.buff, clay * 0.57),
      );
      face(
        out,
        'masonry',
        [pt(borderP, hp), pt(borderQ, hq), pt(ledgeQ, hq), pt(ledgeP, hp)],
        UP,
        shade(C.sand, i === 1 || i === 2 ? C.green : C.age, clay * 0.73),
      );
    }
  }
}

function ruinWall(
  out,
  lod,
  a,
  b,
  { outer = false, height = 0.9, tag = 0, width = 0.71, decay = 0 } = {},
) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (len < 0.04) return;
  const side = [(b[1] - a[1]) / len, (a[0] - b[0]) / len];
  const topWidth = width + 0.18 * (outer ? 1 : 0);
  const baseWidth = width + (outer ? 0.58 : 0.17);
  const unit = [2.6, 1.55, 0.76, 0.49][lod];
  const n = Math.max(3, Math.ceil(len / unit));
  const topPoints = [];
  for (let i = 0; i <= n; i++) {
    const p = lerp2(a, b, i / n);
    const t = 1 - Math.abs(i / n - 0.57) * 2;
    const h = ground(...p) + height - decay * Math.max(0, t) ** 1.6;
    const crown = 0.066 * Math.sin(i * 1.41 + tag) + 0.052 * Math.cos(i * 0.65 + tag * 1.67);
    const y = h + crown + (jitter(tag, i) - 0.5) * [0.12, 0.16, 0.18, 0.2][lod];
    topPoints.push([p, y]);
  }
  for (let i = 0; i < n; i++) {
    const [p, y] = topPoints[i],
      [q, z] = topPoints[i + 1];
    const lo1 = cutFloor(p) - 0.14,
      lo2 = cutFloor(q) - 0.14;
    const variation = jitter(tag * 3, i + 12);
    for (const s of [-1, 1]) {
      const start = extend(p, side, (baseWidth * s) / 2),
        end = extend(q, side, (baseWidth * s) / 2);
      const pa = extend(p, side, (topWidth * s) / 2),
        qa = extend(q, side, (topWidth * s) / 2);
      const normal = normal3(side.map((n) => n * s));
      if (lod < 2) {
        face(
          out,
          outer ? 'wall' : 'coarse',
          [pt(start, lo1), pt(end, lo2), pt(qa, z), pt(pa, y)],
          normal,
          shade(C.buff, C.age, variation * 0.58),
        );
        continue;
      }
      const courses = [0, 0.17, 0.48, 0.79, 1];
      for (let j = 1; j < courses.length; j++) {
        const a = courses[j - 1],
          b = courses[j];
        const h1 = mix(lo1, y, a),
          h2 = mix(lo2, z, a);
        const d1 = mix(lo1, y, b),
          d2 = mix(lo2, z, b);
        const u = lerp2(start, pa, a),
          v = lerp2(end, qa, a);
        const t = lerp2(start, pa, b),
          w = lerp2(end, qa, b);
        const base =
          j === 1 ? shade(C.age, C.darkGreen, 0.46) : j === 4 ? C.buff : shade(C.buff, C.age, 0.24);
        const color = shade(base, shade(C.age, C.sage, 0.21), jitter(i + tag, j + s) * 0.43);
        face(
          out,
          j === 1 && !outer ? 'wall' : 'coarse',
          [pt(u, h1), pt(v, h2), pt(w, d2), pt(t, d1)],
          normal,
          color,
        );
      }
    }
    face(
      out,
      'masonry',
      [
        pt(extend(p, side, topWidth / 2), y),
        pt(extend(q, side, topWidth / 2), z),
        pt(extend(q, side, -topWidth / 2), z),
        pt(extend(p, side, -topWidth / 2), y),
      ],
      UP,
      shade(C.chalk, C.mortar, variation * 0.66),
    );
  }
  for (const [idx, sign] of [
    [0, -1],
    [n, 1],
  ]) {
    const [p, y] = topPoints[idx];
    const low = cutFloor(p) - 0.14;
    const dir = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    face(
      out,
      'masonry',
      [
        pt(extend(p, side, -baseWidth / 2), low),
        pt(extend(p, side, baseWidth / 2), low),
        pt(extend(p, side, topWidth / 2), y),
        pt(extend(p, side, -topWidth / 2), y),
      ],
      normal3(dir.map((k) => k * sign)),
      C.age,
    );
  }
}

// The western and northern ranges survive beside a largely open grassed southern court.
const keep = [
  { a: [-8.7, -8.25], b: [-8.65, 0.85], outer: true, height: 1.88, width: 1.22, decay: 0.42 },
  { a: [-8.65, 0.85], b: [-8.55, 4.92], outer: true, height: 1.32, width: 1.07, decay: 0.48 },
  { a: [-8.55, 4.92], b: [-8.28, 7.23], height: 0.56, width: 0.88, decay: 0.31 },
  { a: [-8.7, -8.25], b: [-0.93, -8.13], outer: true, height: 1.42, width: 1.18, decay: 0.39 },
  { a: [-0.93, -8.13], b: [5.68, -8.28], outer: true, height: 0.88, width: 0.96, decay: 0.36 },
  { a: [5.68, -8.28], b: [7.28, -7.2], outer: true, height: 0.37, width: 0.76, decay: 0.17 },
  { a: [-8.64, -3.32], b: [-4.13, -3.49], height: 1.02, width: 0.79, decay: 0.4 },
  { a: [-4.37, -8.08], b: [-4.18, -3.36], height: 0.71, width: 0.74, decay: 0.26 },
  { a: [-4.02, -3.3], b: [-3.99, -0.67], height: 0.33, width: 0.64, decay: 0.21 },
  { a: [-8.59, 0.75], b: [-6.22, 0.67], height: 0.45, width: 0.78, decay: 0.23 },
  { a: [0.68, -8.16], b: [0.59, -5.1], height: 0.54, width: 0.72, decay: 0.29 },
  { a: [7.34, -6.34], b: [7.14, -1.71], height: 0.3, width: 0.66, decay: 0.22 },
  { a: [7.17, -0.42], b: [7.31, 2.18], height: 0.18, width: 0.58, decay: 0.11 },
];

function survivingFloors(out) {
  const outlines = [
    [
      [-7.86, -7.48],
      [-5.08, -7.52],
      [-4.93, -4.25],
      [-7.76, -4.15],
    ],
    [
      [-3.71, -7.53],
      [-0.34, -7.47],
      [-0.5, -5.31],
      [-3.32, -4.87],
    ],
    [
      [-7.81, -2.76],
      [-4.64, -2.93],
      [-4.7, -1.2],
      [-7.59, -0.31],
    ],
    [
      [6.32, -4.55],
      [6.73, -6.34],
      [6.92, -3.32],
      [6.57, -1.8],
    ],
  ];
  for (const [i, contour] of outlines.entries()) {
    const slab = contour.map((p) => pt(p, cutFloor(p) + 0.048));
    face(out, 'gravel', slab, UP, shade(C.soil, C.sage, 0.35 + jitter(i, 5) * 0.5));
  }
}

function scatter(out, lod) {
  if (lod < 2) return;
  const count = lod === 2 ? 53 : 127;
  for (let i = 0; i < count; i++) {
    const x = mix(-10.48, 9.29, jitter(i, 30));
    const z = mix(-10.4, 10.25, jitter(i, 57));
    const p = [x, z],
      g = cutFloor(p) + 0.012;
    const radius = mix(0.07, 0.42, jitter(i, 65));
    const colors = [C.age, C.chalk, C.dust, C.buff];
    if (i % 3 === 0) {
      const h = g + 0.08 + jitter(i, 23) * 0.15;
      const e = [
        pt([x - radius, z - radius * 0.65], g),
        pt([x + radius, z - radius * 0.51], g),
        pt([x + radius * 0.62, z + radius * 0.67], g),
        pt([x - radius * 0.61, z + radius * 0.51], g),
      ];
      const apex = [x + radius * 0.13, h, z + radius * 0.24];
      for (let k = 0; k < 4; k++)
        face(out, 'gravel', [e[k], e[(k + 1) % 4], apex], UP, colors[(i + k) % 4]);
    } else {
      const blades = lod === 2 ? 2 : 4;
      for (let j = 0; j < blades; j++) {
        const dir = (j * 2 * Math.PI) / blades + jitter(i, j) * 0.2;
        const d = [Math.cos(dir), Math.sin(dir)],
          s = [-d[1], d[0]];
        const a = extend(p, s, radius * 0.12);
        const b = extend(p, s, -radius * 0.11);
        const tip = extend(p, d, radius * 0.98);
        const shape = [pt(a, g), pt(b, g), pt(tip, g + radius * 0.8)];
        const color = shade(C.fern, C.sage, (jitter(i, j + 19) + 0.11) * 0.82);
        face(out, 'floor', shape, normal3(d), color);
        face(out, 'floor', shape, normal3(d.map((v) => -v)), color);
      }
    }
  }
}

function plantedEdges(out, lod) {
  if (lod < 2) return;
  const clusters = [
    [-9.38, -8.97],
    [-10.14, -5.3],
    [-9.44, -2.21],
    [-9.14, 5.17],
    [-7.38, 8.33],
    [-5.37, -2.95],
    [-2.32, -6.67],
    [-3.55, -0.95],
    [-2.48, 4.9],
    [-4.13, 8.12],
    [0.66, 2.9],
    [1.06, 7.42],
    [3.22, 4.93],
    [5.73, 7.12],
    [5.15, -3.12],
    [6.81, 1.42],
    [8.33, -6.69],
    [8.61, 8.77],
  ];
  for (const [i, [x, z]] of clusters.entries()) {
    const y = cutFloor([x, z]) + 0.025;
    const n = lod === 3 ? 11 : 6;
    const r = 0.44 + jitter(i, 43) * 0.35;
    for (let j = 0; j < n; j++) {
      const az = (2 * Math.PI * j) / n;
      const axis = [Math.cos(az), Math.sin(az)];
      const cross = [-axis[1], axis[0]];
      const c = extend([x, z], axis, 0.35 * r);
      const tip = extend([x, z], axis, (0.99 + jitter(i, j) * 0.43) * r);
      const w = 0.055 + 0.029 * jitter(i, j + 40);
      const shape = [
        [x, y, z],
        pt(extend(c, cross, w), y + 0.29 * r),
        pt(tip, y + (0.6 + jitter(j, i) * 0.4) * r),
        pt(extend(c, cross, -w), y + 0.35 * r),
      ];
      const color = shade(C.fern, C.grass, jitter(i, j) * 0.59);
      face(out, 'floor', shape, UP, color);
      face(out, 'floor', shape, [0, -1, 0], color);
    }
  }
}

function connectedCorners(out) {
  const junctions = [
    [-8.7, -8.25, 1.44, 1.52],
    [-8.64, -3.32, 1.37, 1.21],
    [-8.65, 0.85, 1.3, 1.11],
    [-4.37, -8.08, 0.91, 0.77],
    [-0.93, -8.13, 1.11, 0.91],
  ];
  for (const [i, [x, z, width, height]] of junctions.entries()) {
    const low = cutFloor([x, z]) - 0.11;
    const high = ground(x, z) + height;
    const outline = (r, y) =>
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([a, c]) => [x + (a * r) / 2, y + c * 0.038, z + (c * r) / 2]);
    const lower = outline(width + 0.3, low);
    const upper = outline(width, high);
    const normals = [
      [0, 0, -1],
      [1, 0, 0],
      [0, 0, 1],
      [-1, 0, 0],
    ];
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      face(
        out,
        'coarse',
        [lower[j], lower[k], upper[k], upper[j]],
        normals[j],
        shade(C.buff, C.age, jitter(i, j) * 0.44),
      );
    }
    face(out, 'masonry', upper, UP, shade(C.chalk, C.mortar, jitter(i, 30) * 0.46));
  }
}

function build(out, lod) {
  const mesh = rotated(out);
  excavation(mesh, lod);
  for (const [tag, def] of keep.entries()) ruinWall(mesh, lod, def.a, def.b, { ...def, tag });
  connectedCorners(mesh);
  survivingFloors(mesh);
  scatter(mesh, lod);
  plantedEdges(mesh, lod);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
