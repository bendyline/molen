import { readFileSync } from 'node:fs';
import {
  block,
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';

export const surfaces = {
  wall: surface('wall', 'stone_limestone_raw', 0.96),
  coarse: surface('wall', 'stone_drywall', 0.95),
  masonry: surface('trim', 'stone_limestone_weathered', 0.95),
  dressed: surface('trim', 'stone_ashlar', 0.93),
  floor: surface('foundation', 'earth_rammed', 0.97),
  gravel: surface('foundation', 'gravel', 0.98),
};
const C = palette({
  buff: 'b5ad94',
  sand: 'c5bba0',
  chalk: 'd0c8ad',
  mortar: 'aaa289',
  age: '948f7e',
  light: 'cbc5ad',
  green: '777f54',
  grass: '6c8750',
  sage: '899769',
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
const cutFloor = ([x, z]) =>
  ground(x, z) -
  1.49 -
  0.11 * Math.cos(x * 0.37 - z * 0.41) -
  0.085 * Math.sin(z * 0.83 + x * 0.44);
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
  const res = [7, 12, 20, 30][lod];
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
      const borderP = extend(p, inside, -0.02),
        borderQ = extend(q, inside, -0.02);
      const ledgeP = extend(p, inside, rim),
        ledgeQ = extend(q, inside, rim);
      const hp = contacts(borderP) + 0.1 * clay,
        hq = contacts(borderQ) + 0.1 * jitter(j + 1, i);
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
        shade(C.chalk, C.age, clay * 0.6),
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

const keep = [
  { a: [-8.04, -7.91], b: [5.31, -7.89], outer: true, height: 1.44, width: 1.17, decay: 0.45 },
  { a: [5.31, -7.89], b: [5.44, 5.93], outer: true, height: 2.14, width: 1.28, decay: 0.28 },
  { a: [5.44, 5.93], b: [-7.91, 6.06], outer: true, height: 1.61, width: 1.13, decay: 0.29 },
  { a: [-8.04, -7.91], b: [-8.02, -1.53], outer: true, height: 1.65, width: 1.16, decay: 0.35 },
  { a: [-7.98, 1.05], b: [-7.91, 6.06], outer: true, height: 1.27, width: 1.16, decay: 0.99 },
  { a: [-7.95, -3.1], b: [2.96, -3.02], height: 1.22, width: 0.69, decay: 0.59 },
  { a: [-7.94, 1.49], b: [3.09, 1.48], height: 1.62, width: 0.72, decay: 0.35 },
  { a: [-2.87, -7.9], b: [-2.8, 1.48], height: 1.62, width: 0.65, decay: 0.49 },
  { a: [1.07, -7.9], b: [1.13, -3.02], height: 1.48, width: 0.57, decay: 0.67 },
  { a: [3.02, -3.02], b: [3.1, 1.48], height: 1.45, width: 0.58, decay: 0.88 },
  { a: [-3.78, 1.48], b: [-3.74, 5.99], height: 1.15, width: 0.68, decay: 0.54 },
  { a: [1.47, 1.48], b: [1.48, 4.03], height: 0.91, width: 0.6, decay: 0.4 },
];

function ruinedFloors(out, lod) {
  const outlines = [
    [
      [-7.28, -7.07],
      [-3.28, -7.02],
      [-3.29, -3.57],
      [-7.27, -3.56],
    ],
    [
      [-2.43, -7.09],
      [0.69, -7.06],
      [0.7, -3.55],
      [-2.4, -3.56],
    ],
    [
      [-7.21, -2.67],
      [-3.35, -2.65],
      [-3.35, 0.95],
      [-7.2, 0.94],
    ],
    [
      [-2.37, -2.63],
      [2.54, -2.59],
      [2.62, 0.94],
      [-2.36, 0.94],
    ],
    [
      [-7.15, 1.93],
      [-4.19, 1.92],
      [-4.16, 5.48],
      [-7.14, 5.47],
    ],
  ];
  for (const [i, c] of outlines.entries()) {
    const pts = c.map((p) => pt(p, cutFloor(p) + 0.059));
    face(out, i === 2 ? 'wall' : 'gravel', pts, UP, shade(C.dust, C.sage, jitter(i, 5) * 0.76));
  }
  const entranceX = -7.87;
  const entranceZ = -0.24;
  for (let i = 0; i < (lod === 0 ? 2 : 4); i++) {
    const n = lod === 0 ? 2 : 4;
    const x = entranceX - 2.02 + (2.02 * i) / n;
    const p = [x, entranceZ];
    const y = cutFloor(p);
    const top = y + 0.12 + (i / n) * 0.63;
    block(
      out,
      'dressed',
      x,
      y - 0.11,
      entranceZ - 0.91,
      2.02 / n,
      top - y + 0.11,
      1.82,
      shade(C.buff, C.sand, (i / n) * 0.58),
    );
  }
}

function scatter(out, lod) {
  if (lod < 2) return;
  const count = lod === 2 ? 51 : 114;
  for (let i = 0; i < count; i++) {
    const x = mix(-10.48, 10.48, jitter(i, 30));
    const z = mix(-10.78, 10.78, jitter(i, 57));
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
    [-9.42, -8.3],
    [-9.24, 3.41],
    [-9.48, 6.74],
    [-5.42, -5.2],
    [-1.37, -4.79],
    [-4.39, -1.08],
    [-1.51, 0.49],
    [0.83, 3.97],
    [-5.33, 3.95],
    [7.57, -5.57],
    [7.25, 0.88],
    [7.67, 6.63],
    [-5.44, 8.87],
    [2.92, 8.77],
    [8.97, 9.09],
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
  for (const [i, [x, z]] of [
    [-8.04, -7.91],
    [5.31, -7.89],
    [5.44, 5.93],
    [-7.91, 6.06],
  ].entries()) {
    const center = [x, z],
      floor = cutFloor(center) - 0.13;
    const top = ground(x, z) + [1.37, 1.43, 1.55, 1.19][i];
    const b = 1.54,
      t = 1.22;
    const outline = (r, y) =>
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([a, c]) => [x + (a * r) / 2, y + c * 0.019, z + (c * r) / 2]);
    const lo = outline(b, floor),
      hi = outline(t, top);
    const normals = [
      [0, 0, -1],
      [1, 0, 0],
      [0, 0, 1],
      [-1, 0, 0],
    ];
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      face(out, 'coarse', [lo[j], lo[k], hi[k], hi[j]], normals[j], shade(C.buff, C.age, j * 0.07));
    }
    face(out, 'masonry', hi, UP, C.chalk);
  }
}

function build(out, lod) {
  const mesh = rotated(out);
  excavation(mesh, lod);
  for (const [tag, def] of keep.entries()) ruinWall(mesh, lod, def.a, def.b, { ...def, tag });
  connectedCorners(mesh);
  ruinedFloors(mesh, lod);
  scatter(mesh, lod);
  plantedEdges(mesh, lod);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
