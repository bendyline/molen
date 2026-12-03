import { readFileSync } from 'node:fs';
import {
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';

const stone = 'stone';
const marble = 'marble';
const bronze = 'bronze';
export const surfaces = {
  stone: surface('foundation', 'stone_limestone_weathered', 0.96),
  marble: surface('wall', 'stone_marble', 0.89),
  bronze: surface('trim', 'metal_bronze_cast', 0.87, 0.18),
};
const col = palette({
  rock: '837765',
  lightRock: 'c8bfab',
  dryRock: 'ae9d87',
  algae: '6c7756',
  marble: 'c3c3af',
  pale: 'd9d7c5',
  wetMarble: 'a9b098',
  inside: 'bec7a1',
  patina: 'b3beb0',
  bronze: '8e9f91',
  brightBronze: 'd0d6ca',
  fadedBronze: 'b5b19d',
});
const tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
const rockScale = ([x, y, z]) => [x * 0.66, y, z * 0.84];

function ellipse([x, y, z], [rx, ry, rz]) {
  return [x, y, z, 1 / rx, 1 / ry, 1 / rz, Math.min(rx, ry, rz), null];
}
function span(a, b, width, depth, pad) {
  const d = b.map((v, i) => v - a[i]),
    length = Math.hypot(...d),
    u = d.map((v) => v / length);
  const flat = Math.hypot(d[0], d[1]),
    v = flat > 0.001 ? [d[1] / flat, -d[0] / flat, 0] : [1, 0, 0];
  const w = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]];
  const part = ellipse(
    a.map((x, i) => mix(x, b[i], 0.5)),
    [width, length * 0.5 + pad, depth],
  );
  part[7] = [v, u, w];
  return part;
}
function distance([cx, cy, cz, ix, iy, iz, r, basis], x, y, z) {
  const a = x - cx,
    b = y - cy,
    c = z - cz;
  if (!basis) return (Math.hypot(a * ix, b * iy, c * iz) - 1) * r;
  const [u, v, w] = basis;
  return (
    (Math.hypot(
      (a * u[0] + b * u[1] + c * u[2]) * ix,
      (a * v[0] + b * v[1] + c * v[2]) * iy,
      (a * w[0] + b * w[1] + c * w[2]) * iz,
    ) -
      1) *
    r
  );
}
function union(a, b, r) {
  const h = Math.max(0, r - Math.abs(a - b)) / r;
  return Math.min(a, b) - h * h * r * 0.25;
}

const corners = [
  [0, 0, 0],
  [1, 0, 0],
  [0, 1, 0],
  [1, 1, 0],
  [0, 0, 1],
  [1, 0, 1],
  [0, 1, 1],
  [1, 1, 1],
];
const edges = corners.flatMap((corner, i) =>
  corners.flatMap((other, j) =>
    j > i && corner.reduce((n, v, k) => n + Math.abs(v - other[k]), 0) === 1 ? [[i, j]] : [],
  ),
);
const sides = [
  [0, 1, 0],
  [0, 0, 1],
  [1, 0, 0],
];
function meshOrganic(
  out,
  slot,
  pieces,
  transform,
  origin,
  extent,
  step,
  smoothing,
  ridges,
  tintAt,
  recesses = [],
) {
  const [nx, ny, nz] = extent.map((v) => Math.ceil(v / step));
  const row = nx + 1,
    layer = row * (ny + 1),
    get = (x, y, z) => x + row * y + layer * z;
  const scalar = new Float32Array(layer * (nz + 1));
  for (let z = 0; z <= nz; z++)
    for (let y = 0; y <= ny; y++)
      for (let x = 0; x <= nx; x++) {
        const [a, b, d] = [x, y, z].map((v, i) => origin[i] + v * step);
        let f = 10;
        for (const part of pieces) f = union(f, distance(part, a, b, d), smoothing);
        for (const recess of recesses) f = Math.max(f, -distance(recess, a, b, d));
        if (ridges > 0 && Math.abs(f) < 0.37)
          f += ridges * Math.sin(a * 13.9 + b * 7.3) * Math.sin(d * 14.2 - b * 12.1);
        scalar[get(x, y, z)] = f;
      }
  for (let z = 1; z < nz; z++)
    for (let y = 1; y < ny; y++)
      for (let x = 1; x < nx; x++) {
        const at = get(x, y, z);
        if (
          scalar[at] < 0 &&
          [1, -1, row, -row, layer, -layer].every((delta) => scalar[at + delta] >= 0)
        )
          scalar[at] = -scalar[at];
      }
  const point = new Array(nx * ny * nz),
    cell = (x, y, z) => x + nx * (y + ny * z);
  const offsets = corners.map(([x, y, z]) => get(x, y, z));
  for (let z = 0; z < nz; z++)
    for (let y = 0; y < ny; y++)
      for (let x = 0; x < nx; x++) {
        const k = get(x, y, z),
          lower = scalar[k] < 0,
          values = offsets.map((i) => scalar[k + i]);
        if (values.every((v) => v < 0 === lower)) continue;
        const sum = [0, 0, 0];
        let count = 0;
        for (const [a, b] of edges) {
          if (values[a] < 0 === values[b] < 0) continue;
          const t = values[a] / (values[a] - values[b]);
          for (let i = 0; i < 3; i++) sum[i] += mix(corners[a][i], corners[b][i], t);
          count++;
        }
        point[cell(x, y, z)] = sum.map((v, i) => origin[i] + ([x, y, z][i] + v / count) * step);
      }
  const stride = [1, row, layer];
  for (let z = 1; z < nz; z++)
    for (let y = 1; y < ny; y++)
      for (let x = 1; x < nx; x++) {
        const k = get(x, y, z),
          d = scalar[k];
        for (let axis = 0; axis < 3; axis++) {
          if (d < 0 === scalar[k + stride[axis]] < 0) continue;
          const u = sides[axis],
            v = sides[(axis + 1) % 3];
          const corner = (a, b) => point[cell(...[x, y, z].map((t, i) => t - a * u[i] - b * v[i]))];
          const quad = [corner(0, 0), corner(1, 0), corner(1, 1), corner(0, 1)];
          if (quad.some((p) => !p)) continue;
          const a = quad[0],
            oriented = [0, 0, 0];
          oriented[axis] = d < 0 ? 1 : -1;
          const world = quad.map(transform),
            origin = transform([0, 0, 0]),
            tip = transform(oriented);
          const normal = tip.map((v, i) => v - origin[i]);
          const color = tintAt(a);
          face(out, slot, [world[0], world[1], world[2]], normal, color);
          face(out, slot, [world[0], world[2], world[3]], normal, color);
        }
      }
}

const rockParts = [
  ellipse([-0.15, 0.41, -0.24], [2.95, 0.83, 2.48]),
  ellipse([-0.25, 1.37, -0.31], [2.1, 1.51, 1.28]),
  ellipse([0.53, 2.04, -0.64], [1.77, 1.09, 1.41]),
  ellipse([0.71, 2.81, -1.53], [1.51, 1.02, 1.34]),
  ellipse([-1.08, 2.18, -0.02], [1.36, 0.66, 0.99]),
  span([-2.82, 0.15, -0.4], [-1.48, 1.7, -0.12], 0.71, 0.88, 0.4),
  span([2.53, 0.14, -0.31], [1.68, 1.93, -0.82], 0.69, 0.78, 0.43),
  ellipse([-1.53, 0.25, 1.23], [1.56, 0.64, 0.96]),
  ellipse([1.69, 0.33, 1.04], [1.43, 0.69, 1.07]),
  ellipse([-1.5, 1.23, -1.22], [1.19, 0.83, 0.9]),
  ellipse([-1.61, 2.72, -1.06], [0.65, 0.5, 0.59]),
  ellipse([1.89, 2.29, -0.58], [0.74, 0.64, 0.48]),
  ellipse([-0.68, 2.64, 1.12], [0.66, 0.64, 0.74]),
  ellipse([0.44, 2.73, 0.49], [0.71, 0.52, 0.72]),
  ellipse([2.6, 0.61, -1.42], [0.65, 0.79, 0.72]),
  ellipse([-0.4, 0.12, 2.16], [1.65, 0.35, 0.83]),
  ellipse([0.8, 0.36, 2.02], [1.72, 0.25, 0.6]),
];
const recesses = [
  ellipse([-0.12, 1.1, 1.57], [0.84, 0.85, 1.22]),
  ellipse([0.87, 2.25, 1.01], [0.61, 0.42, 0.52]),
];

function rockTint([x, y, z]) {
  const veins = 0.5 + 0.5 * Math.sin(2.8 * x + 1.4 * y) * Math.cos(3.6 * z + 2.9 * y);
  const moisture = 0.45 + 0.43 * Math.cos(1.8 * x + 0.2) * Math.sin(1.6 * z + 1.4 * y);
  const damp = y < 0.29 ? 0.69 : 0;
  const varied = tint(col.rock, y > 1.9 ? col.dryRock : col.lightRock, 0.16 + veins * 0.79);
  return tint(varied, col.algae, Math.min(0.8, damp + Math.max(0, moisture - 0.55) * 0.47));
}

// The body leans across the shoulder as the raised hand and the lower hand hold the trident.
function standing(level) {
  const footL = [-0.32, 0.07, 0.33],
    footR = [0.46, 0.16, -0.38];
  const kneeL = [-0.27, 0.69, 0.36],
    kneeR = [0.23, 0.81, -0.22];
  const leftHip = [-0.02, 1.4, 0.12],
    rightHip = [0.33, 1.38, -0.05];
  const waist = [0.14, 1.62, 0.08],
    ribs = [0.03, 1.94, 0.15];
  const shoulderL = [-0.2, 2.12, 0.15],
    shoulderR = [0.39, 2.02, 0.18];
  const elbowL = [-0.58, 2.37, 0.14],
    elbowR = [0.42, 1.61, 0.45];
  const raised = [-0.96, 2.74, 0.2],
    lowered = [-0.28, 1.55, 0.49];
  const head = [0.07, 2.36, 0.29];
  const low = level === 0 ? 0.039 : 0;
  const parts = [
    ellipse([-0.31, 0.09, 0.43], [0.112 + low, 0.085, 0.215]),
    ellipse([0.45, 0.13, -0.23], [0.119 + low, 0.1, 0.234]),
    span(footL, kneeL, 0.104 + low, 0.108 + low, 0.09),
    span(kneeL, leftHip, 0.148 + low, 0.151 + low, 0.18),
    span(footR, kneeR, 0.097 + low, 0.111 + low, 0.1),
    span(kneeR, rightHip, 0.145 + low, 0.155 + low, 0.18),
    span(leftHip, rightHip, 0.174, 0.21, 0.13),
    span([0.14, 1.44, 0.03], waist, 0.235, 0.18, 0.18),
    span(waist, ribs, 0.265, 0.196, 0.2),
    span(shoulderL, shoulderR, 0.151, 0.164, 0.098),
    span(ribs, [0.105, 2.215, 0.18], 0.123, 0.129, 0.11),
    ellipse(head, [0.156, 0.207, 0.153]),
    ellipse([0.029, 2.319, 0.421], [0.098, 0.102, 0.084]),
    ellipse([0.052, 2.458, 0.364], [0.139, 0.091, 0.131]),
    span(shoulderL, elbowL, 0.103 + low, 0.104 + low, 0.075),
    span(elbowL, raised, 0.074 + low, 0.084 + low, 0.085),
    ellipse(raised, [0.076 + low, 0.096, 0.1 + low]),
    span(shoulderR, elbowR, 0.101 + low, 0.106 + low, 0.103),
    span(elbowR, lowered, 0.084 + low, 0.083 + low, 0.072),
    ellipse(lowered, [0.09 + low, 0.073, 0.08 + low]),
  ];
  if (level >= 2)
    parts.push(
      ellipse([-0.09, 1.971, 0.295], [0.153, 0.12, 0.067]),
      ellipse([0.24, 1.955, 0.308], [0.151, 0.123, 0.062]),
      ellipse([0.061, 2.356, 0.445], [0.043, 0.053, 0.054]),
      ellipse([-0.008, 2.278, 0.398], [0.091, 0.077, 0.085]),
      ellipse([-0.021, 2.49, 0.401], [0.066, 0.067, 0.083]),
      ellipse([0.15, 2.474, 0.345], [0.105, 0.071, 0.102]),
      ellipse([0.199, 2.397, 0.316], [0.052, 0.07, 0.064]),
      ellipse([-0.053, 2.43, 0.306], [0.059, 0.077, 0.078]),
    );
  return parts;
}

const statueY = 3.05;
const placeStatue = ([x, y, z]) => [x - 0.16, y + statueY, z + 0.61];
function bronzeTint([x, y, z]) {
  const trace = 0.5 + 0.5 * Math.sin(6.2 * x + 5.8 * y) * Math.cos(5.2 * z - 1.8 * y);
  return tint(tint(col.patina, col.brightBronze, trace * 0.35), col.bronze, 0.17 * (1 - trace));
}

function shaft(out, a, b, r, n, color, slot) {
  const delta = b.map((v, i) => v - a[i]);
  const length = Math.hypot(...delta),
    u = delta.map((v) => v / length);
  const lateral = Math.hypot(u[0], u[1]);
  const v = lateral > 0.02 ? [u[1] / lateral, -u[0] / lateral, 0] : [0, 1, 0];
  const w = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const off = (i, radius) =>
    v.map(
      (value, k) =>
        radius * (value * Math.cos((i * Math.PI * 2) / n) + w[k] * Math.sin((i * Math.PI * 2) / n)),
    );
  const pt = (o, off) => o.map((p, k) => p + off[k]);
  for (let i = 0; i < n; i++) {
    const k = i + 1,
      dr = off(i, r),
      er = off(k, r);
    const ax = pt(a, dr),
      ay = pt(a, er),
      bx = pt(b, dr),
      by = pt(b, er);
    face(out, slot, [ax, ay, by, bx], off(i + 0.5, 1), color);
    face(
      out,
      slot,
      [a, ax, ay],
      u.map((x) => -x),
      color,
    );
    face(out, slot, [b, by, bx], u, color);
  }
}

function prongs(out, level) {
  const a = placeStatue([-1.18, 3.145, 0.08]),
    b = placeStatue([0.021, 0.835, 0.684]);
  const n = [5, 7, 9, 11][level],
    r = level === 0 ? 0.046 : 0.029;
  shaft(out, a, b, r, n, col.patina, bronze);
  const u = [0.441, -0.856, 0.224],
    v = [0.889, 0.455, 0];
  const q = (along, width) => b.map((value, i) => value + u[i] * along + v[i] * width);
  shaft(out, q(0.034, -0.172), q(0.034, 0.172), r * 0.92, n, col.fadedBronze, bronze);
  for (const width of [-0.175, 0, 0.175]) {
    const length = width === 0 ? 0.36 : 0.27;
    const tip = q(length, width * 1.12);
    shaft(out, q(0.035, width), tip, r * 0.73, n, col.patina, bronze);
    if (level >= 2) {
      shaft(out, tip, q(length - 0.1, width * 1.12 - 0.031), r * 0.43, n, col.patina, bronze);
      shaft(out, tip, q(length - 0.1, width * 1.12 + 0.031), r * 0.43, n, col.patina, bronze);
    }
  }
}

function marineFigure(level) {
  const arm = [-0.4, 0.84, 0.13],
    armTop = [-0.59, 1.21, 0.39];
  const items = [
    span([-0.45, -0.77, 0.02], [0.14, -0.36, 0.09], 0.21, 0.22, 0.19),
    span([0.15, -0.38, 0.05], [0.23, 0.04, -0.28], 0.23, 0.24, 0.11),
    span([0.26, 0.04, -0.25], [0.02, 0.63, -0.01], 0.24, 0.2, 0.22),
    span([0.02, 0.56, -0.01], [0.03, 0.84, 0.17], 0.105, 0.13, 0.11),
    ellipse([0.045, 0.95, 0.19], [0.156, 0.186, 0.165]),
    ellipse([0.009, 0.91, 0.31], [0.105, 0.116, 0.08]),
    span([-0.18, 0.6, 0.01], arm, 0.122, 0.122, 0.13),
    span(arm, armTop, 0.098, 0.117, 0.11),
    span([0.24, 0.53, -0.03], [0.62, 0.34, 0.1], 0.125, 0.15, 0.15),
    span([0.62, 0.34, 0.1], [0.73, 0.54, 0.34], 0.091, 0.107, 0.095),
    ellipse([-0.56, 1.25, 0.4], [0.32, 0.075, 0.22]),
    ellipse([-0.58, -0.87, 0.17], [0.28, 0.2, 0.22]),
  ];
  if (level >= 2)
    items.push(
      ellipse([0.09, 1.04, 0.21], [0.139, 0.104, 0.146]),
      ellipse([-0.04, 0.984, 0.31], [0.065, 0.083, 0.053]),
      ellipse([0.11, 0.59, 0.129], [0.158, 0.144, 0.06]),
      span([-0.19, -0.76, 0.111], [0.16, -0.338, 0.193], 0.083, 0.087, 0.095),
      ellipse([0.62, 0.54, 0.386], [0.128, 0.09, 0.086]),
    );
  return items;
}

function attendants(out, level) {
  for (const sign of [-1, 1]) {
    const theta = sign * 0.37 - 0.11,
      c = Math.cos(theta),
      s = Math.sin(theta);
    const position = ([x, y, z]) => [
      (sign * 1.77 + (x * c + z * s) * sign) * 0.7,
      0.91 + y,
      (1.18 - x * s + z * c) * 0.84,
    ];
    meshOrganic(
      out,
      marble,
      marineFigure(level),
      position,
      [-1.0, -1.27, -0.65],
      [2.03, 2.93, 1.47],
      [0.39, 0.231, 0.104, 0.067][level],
      0.075,
      level >= 2 ? 0.008 : 0,
      ([x, y, z]) =>
        tint(col.wetMarble, col.pale, 0.15 + 0.55 * Math.max(0, Math.min(1, (y + 1.03) / 2.1))),
    );
  }
}

function scallop(out, level) {
  const count = [9, 23, 39, 65][level];
  const sample = (ring, arc) => {
    const theta = (arc - 0.5) * Math.PI * 1.32;
    const ripple = 1 + (level === 0 ? 0.016 : 0.043) * Math.sin(arc * Math.PI * 26);
    return [
      Math.sin(theta) * ring * 1.1 * ripple,
      0.21 +
        ring * 0.3 +
        0.06 * Math.cos(theta) * ring +
        0.017 * Math.sin(arc * Math.PI * 26) * ring,
      1.7 + ring * 1.39 * (0.6 + 0.4 * Math.cos(theta)) * ripple,
    ];
  };
  const pivot = sample(0, 0.5);
  for (let i = 0; i < count; i++) {
    const a = i / count,
      b = (i + 1) / count;
    const p = sample(0.49, a),
      q = sample(0.49, b),
      u = sample(1, a),
      v = sample(1, b);
    const white = i % 4 === 0 ? col.marble : col.pale;
    face(out, marble, [pivot, p, q], up, col.inside);
    face(out, marble, [p, u, v, q], up, white);
    const lowU = [u[0], u[1] - 0.075, u[2]],
      lowV = [v[0], v[1] - 0.075, v[2]];
    face(out, marble, [u, lowU, lowV, v], [u[0] + v[0], -0.13, u[2] + v[2] - 3], col.wetMarble);
    face(
      out,
      marble,
      [[pivot[0], pivot[1] - 0.105, pivot[2]], lowU, lowV],
      [0, -1, 0.1],
      col.wetMarble,
    );
  }
}

function rockFoot(out) {
  const shoreline = site.outline;
  for (let i = 0; i < shoreline.length; i++) {
    const a = shoreline[i],
      b = shoreline[(i + 1) % shoreline.length];
    const outside = [a[0] + b[0], 0, a[1] + b[1]];
    const cuff = (p, scale, y) => [p[0] * scale, y, p[1] * scale];
    face(
      out,
      stone,
      [cuff(a, 0.95, -0.35), cuff(b, 0.95, -0.35), cuff(b, 1.013, 0.014), cuff(a, 1.013, 0.014)],
      outside,
      col.algae,
    );
    face(
      out,
      stone,
      [cuff(a, 1.013, 0.014), cuff(b, 1.013, 0.014), cuff(b, 0.9, 0.35), cuff(a, 0.9, 0.35)],
      outside,
      rockTint([a[0], 0.19, a[1]]),
    );
    face(
      out,
      stone,
      [cuff(a, 0.9, 0.35), cuff(b, 0.9, 0.35), [0, 0.46, 0]],
      up,
      rockTint([b[0], 0.3, b[1]]),
    );
  }
}

function build(out, level) {
  rockFoot(out);
  meshOrganic(
    out,
    stone,
    rockParts,
    rockScale,
    [-3.85, -0.64, -3.35],
    [7.7, 4.9, 6.92],
    [0.72, 0.385, 0.215, 0.139][level],
    0.34,
    [0, 0.047, 0.084, 0.111][level],
    rockTint,
    recesses,
  );
  meshOrganic(
    out,
    bronze,
    standing(level),
    placeStatue,
    [-1.3, -0.26, -0.64],
    [2.18, 3.48, 1.48],
    [0.276, 0.153, 0.077, 0.048][level],
    0.081,
    level >= 2 ? 0.004 : 0,
    bronzeTint,
  );
  // The coarse body grid does not resolve the thin underside of the feet.
  if (level === 0)
    for (const [x, z] of [
      [-0.31, 0.43],
      [0.45, -0.23],
    ])
      shaft(
        out,
        placeStatue([x, -0.062, z]),
        placeStatue([x, 0.36, z - 0.05]),
        0.113,
        6,
        col.patina,
        bronze,
      );
  prongs(out, level);
  attendants(out, level);
  scallop(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
