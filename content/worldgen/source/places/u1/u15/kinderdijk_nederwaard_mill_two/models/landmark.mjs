import {
  beam,
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.95 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.97 },
  cap: { slot: 'roof', graph: 'thatch', roughness: 0.97 },
  painted: { slot: 'trim', graph: 'wood_vertical', roughness: 0.84 },
  sails: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.39 },
};

const { outline, body } = site;
const { base, wallTop, capTop, shaftBearing, shaftY, hubD, reach, phase, shaftPitch } = body;
const radians = (degree) => (degree * Math.PI) / 180;
const phi = radians(shaftBearing);
const direction = [Math.sin(phi), -Math.cos(phi)];
const right = [direction[1], -direction[0]];
const rotate = (u, y, d) => [right[0] * u + direction[0] * d, y, right[1] * u + direction[1] * d];
const subtract = (a, b) => a.map((v, i) => v - b[i]);
const mean = (a, b, f = 0.5) => a.map((v, i) => v + (b[i] - v) * f);
const clamp = (v) => Math.min(Math.max(v, 0), 1);
const tone = (rgb, lum) => rgb.map((c) => c * lum);
const c = {
  antique: rgb('a18a69'),
  repair: rgb('c1aa7b'),
  damp: rgb('7a7159'),
  stone: rgb('797368'),
  straw: rgb('56504a'),
  black: rgb('383a30'),
  painted: rgb('3c5145'),
  green: rgb('566e5d'),
  lath: rgb('aaa18b'),
  brace: rgb('4a4940'),
  ivory: rgb('e6ddc8'),
  yellow: rgb('bc9255'),
  red: rgb('a34432'),
  glass: rgb('56696f'),
  ochre: rgb('988263'),
};
const ringEdges = outline.map((p, i) =>
  Math.hypot(...subtract(outline[(i + 1) % outline.length], p)),
);
const arc = [0];
for (const d of ringEdges) arc.push(arc.at(-1) + d);
const shellScale = (y) => 0.994 - Math.max(0, y - base) * 0.0243;
const shellRadius = (y) => 5.04 * shellScale(y);

function brickTint(k, y) {
  const [x, z] = mean(outline[k], outline[(k + 1) % outline.length]);
  const a = Math.atan2(z, x);
  const repairs = clamp(
    0.48 +
      0.49 * Math.cos(a - 1.63) +
      0.29 * Math.sin(y * 0.72 + 2 * a) -
      0.28 * Math.max(0, y - 8.6),
  );
  const damp = clamp((2.6 - y) / 3.2) * (0.63 + 0.29 * Math.cos(a + 0.36));
  return mean(mean(c.antique, c.repair, repairs), c.damp, damp);
}
function shell(out, level) {
  const heights =
    level === 0
      ? [-0.4, base, 3.56, 7.14, wallTop]
      : [-0.4, base, 1.95, 3.56, 5.06, 6.47, 8.1, 9.68, 10.65, 11.48, wallTop];
  for (let j = 1; j < heights.length; j++) {
    const lo = heights[j - 1],
      hi = heights[j];
    const floor = j === 1;
    const point = ([x, z], y) => [x * shellScale(y), y, z * shellScale(y)];
    for (let i = 0; i < outline.length; i++) {
      const A = outline[i],
        B = outline[(i + 1) % outline.length];
      const pts = [point(A, lo), point(A, hi), point(B, hi), point(B, lo)];
      const n = normalize(cross(subtract(pts[1], pts[0]), subtract(pts[2], pts[0])));
      const u = arc[i],
        v = arc[i + 1];
      const uv = [
        [u, lo],
        [u, hi],
        [v, hi],
        [v, lo],
      ];
      out.addQuad(
        floor ? 'stone' : 'brick',
        'metric:uv',
        pts,
        n,
        uv,
        floor ? c.stone : brickTint(i, (lo + hi) / 2),
      );
    }
  }
}

function profile(out, slot, rows, segments, tint, shape) {
  let lower;
  for (const [radius, y] of rows) {
    const upper = Array.from({ length: segments }, (_, i) => {
      const a = (i / segments) * Math.PI * 2;
      return shape(radius, y, a);
    });
    if (lower) {
      for (let i = 0; i < segments; i++) {
        const k = (i + 1) % segments;
        quad4(out, slot, lower[i], upper[i], upper[k], lower[k], tint);
      }
    }
    lower = upper;
  }
  fan(out, slot, [...lower].reverse(), tint);
}

function cap(out, level) {
  const count = [16, 24, 32, 40][level];
  const radius = shellRadius(wallTop);
  const ring = (r, y, a) => [r * Math.cos(a), y, r * Math.sin(a)];
  const rows = [
    [radius - 0.048, wallTop - 0.039],
    [radius + 0.146, wallTop + 0.133],
    [radius + 0.162, wallTop + 0.31],
    [radius + 0.301, wallTop + 0.37],
  ];
  profile(out, 'painted', rows, count, c.yellow, ring);
  const roof = [
    [radius + 0.12, wallTop + 0.047],
    [radius + 0.59, wallTop + 0.33],
    [radius + 0.52, wallTop + 0.53],
    [radius + 0.28, wallTop + 1.02],
    [radius - 0.38, wallTop + 1.61],
    [radius - 1.09, wallTop + 2.16],
    [radius - 2.2, capTop - 0.145],
    [0.22, capTop],
  ];
  profile(
    out,
    'cap',
    level === 0 ? [roof[0], roof[1], roof[3], roof[5], roof[7]] : roof,
    count,
    c.straw,
    (r, y, a) => {
      const u = r * Math.cos(a);
      const v = r * Math.sin(a);
      const shift = (y - wallTop) * 0.21;
      return rotate(u, y + 0.046 * v, 1.1 * v + shift);
    },
  );
  const hood = facade([direction[0] * 3.53, direction[1] * 3.53], right);
  fbox(out, 'painted', hood, -1.027, 1.027, wallTop + 0.43, shaftY + 0.07, -1.18, 0.29, c.painted);
  fbox(out, 'painted', hood, -1.11, 1.11, shaftY + 0.029, shaftY + 0.166, -0.73, 0.39, c.green);
  fbox(out, 'painted', hood, -0.922, 0.922, shaftY - 0.84, shaftY - 0.53, 0.271, 0.365, c.yellow);
  if (level > 0) {
    for (const u of [-0.9, 0.9]) {
      fbox(
        out,
        'painted',
        hood,
        u - 0.065,
        u + 0.065,
        wallTop + 0.45,
        shaftY - 0.875,
        0.3,
        0.38,
        c.red,
      );
    }
  }
  const pole = rotate(0, 0.76, -5.87);
  beam(out, 'sails', pole, rotate(0, wallTop + 0.49, -3.05), 0.245, 0.258, c.brace);
  for (const side of [-1, 1]) {
    const a = rotate(1.5 * side, wallTop + 0.75, -1.6);
    const b = rotate(3.72 * side, wallTop + 0.81, -3.89);
    beam(out, 'sails', a, b, 0.18, 0.207, c.black);
    beam(out, 'sails', pole, b, 0.149, 0.159, c.brace);
    if (level > 1)
      beam(
        out,
        'sails',
        rotate(0.28 * side, 3.02, -5.42),
        rotate(2.19 * side, wallTop + 0.21, -3.86),
        0.111,
        0.118,
        tone(c.brace, 0.94),
      );
  }
}

function fittedFace(bearing, height) {
  const a = radians(bearing);
  const normal = [Math.sin(a), -Math.cos(a)];
  let radius = Infinity;
  for (let i = 0; i < outline.length; i++) {
    const p = outline[i],
      q = outline[(i + 1) % outline.length];
    const [x, z] = subtract(q, p);
    const divisor = normal[0] * z - normal[1] * x;
    if (Math.abs(divisor) < 1e-9) continue;
    const k = (p[0] * normal[1] - p[1] * normal[0]) / divisor;
    const v = (p[0] * z - p[1] * x) / divisor;
    if (k >= 0 && k <= 1 && v > 0) radius = Math.min(radius, v);
  }
  const plane = facade(
    normal.map((v) => v * radius * shellScale(height)),
    [normal[1], -normal[0]],
  );
  return { P: (x, y, z = 0) => plane.P(x, y, z + radius * (shellScale(y) - shellScale(height))) };
}

function shutterOrWindow(out, level, { bearing, y, w, h, mode }) {
  const F = fittedFace(bearing, y);
  const main = mode === 'door';
  const capY = y + h - w * 0.33;
  const radius = w * 0.5;
  const shape = (depth, expansion) => [
    F.P(-radius - expansion, y - expansion, depth),
    F.P(radius + expansion, y - expansion, depth),
    ...Array.from({ length: [4, 6, 9, 12][level] + 1 }, (_, i) => {
      const a = (Math.PI * i) / [4, 6, 9, 12][level];
      return F.P(
        (radius + expansion) * Math.cos(a),
        capY + (w * 0.33 + expansion) * Math.sin(a),
        depth,
      );
    }),
  ];
  const dep = main ? 0.128 : 0.094;
  fan(out, 'brick', shape(dep - 0.004, main ? 0.155 : 0.116), c.ochre);
  fan(out, 'painted', shape(dep + 0.016, 0.029), c.ivory);
  fan(out, main ? 'painted' : 'glass', shape(dep + 0.025, -0.053), main ? c.painted : c.glass);
  if (level === 0) return;
  fbox(
    out,
    'stone',
    F,
    -radius - 0.1,
    radius + 0.1,
    y - 0.069,
    y - 0.015,
    -0.13,
    dep + 0.092,
    c.stone,
  );
  if (main) {
    for (const u of [-0.32, 0.0, 0.32]) {
      fbox(
        out,
        'painted',
        F,
        u - 0.007,
        u + 0.011,
        y + 0.09,
        capY - 0.061,
        dep + 0.025,
        dep + 0.036,
        c.green,
      );
    }
    fbox(out, 'metal', F, 0.244, 0.341, y + 0.76, y + 0.823, dep + 0.02, dep + 0.099, c.black);
  } else {
    const crossHeight = y + (capY - y) * 0.57;
    fbox(
      out,
      'painted',
      F,
      -0.018,
      0.018,
      y + 0.06,
      y + h - 0.048,
      dep + 0.024,
      dep + 0.037,
      c.ivory,
    );
    fbox(
      out,
      'painted',
      F,
      -radius + 0.053,
      radius - 0.053,
      crossHeight,
      crossHeight + 0.032,
      dep + 0.024,
      dep + 0.037,
      c.ivory,
    );
    if (level > 1) {
      for (const u of [-1, 1])
        beam(
          out,
          'painted',
          F.P(0, capY - 0.025, dep + 0.042),
          F.P(u * (radius - 0.082), capY + 0.157, dep + 0.042),
          0.035,
          0.027,
          c.ivory,
        );
    }
  }
}
const elevations = [
  { bearing: 117, y: 0.13, w: 1.19, h: 2.29, mode: 'door' },
  { bearing: 145, y: 4.36, w: 0.92, h: 1.58 },
  { bearing: 208, y: 5.04, w: 0.79, h: 1.35 },
  { bearing: 271, y: 4.49, w: 0.83, h: 1.42 },
  { bearing: 322, y: 3.92, w: 0.81, h: 1.45 },
];
function details(out, level) {
  for (const rule of elevations) shutterOrWindow(out, level, rule);
  const F = fittedFace(145, 7.36);
  if (level > 0) {
    fbox(out, 'painted', F, -0.226, 0.226, 7.32, 7.91, -0.134, 0.112, c.ivory);
    fbox(out, 'painted', F, -0.137, 0.137, 7.451, 7.72, 0.108, 0.134, c.brace);
  }
}

function rotor(out, level) {
  const tilt = radians(shaftPitch);
  const R = (u, v, d = 0) => rotate(u, shaftY + v * Math.cos(tilt), hubD - v * Math.sin(tilt) + d);
  beam(out, 'metal', rotate(0, shaftY - 0.42, 2.46), R(0, 0, 0.31), 0.38, 0.37, c.black);
  const headFrame = facade([direction[0] * hubD, direction[1] * hubD], right);
  fbox(out, 'metal', headFrame, -0.43, 0.43, shaftY - 0.385, shaftY + 0.385, -0.265, 0.2, c.red);
  fbox(
    out,
    'painted',
    headFrame,
    -0.35,
    0.35,
    shaftY - 0.263,
    shaftY + 0.263,
    0.21,
    0.317,
    c.yellow,
  );
  if (level > 1)
    fbox(
      out,
      'metal',
      headFrame,
      -0.013,
      0.013,
      shaftY - 0.265,
      shaftY + 0.268,
      0.31,
      0.337,
      c.brace,
    );
  const inner = 2.1;
  const width = (f) => 1.55 + 0.66 * f - 0.105 * f * f;
  for (let i = 0; i < 4; i++) {
    const a = radians(phase + 90 * i),
      cos = Math.cos(a),
      sin = Math.sin(a);
    const P = (r, t, d = 0) => R(r * cos - t * sin, r * sin + t * cos, d + r * 0.011);
    beam(out, 'sails', P(0.24, 0), P(reach, 0), 0.255, 0.244, c.black);
    beam(
      out,
      'painted',
      P(1.23, -0.19, 0.093),
      P(reach - 0.08, -0.29, 0.406),
      0.234,
      0.067,
      c.green,
    );
    beam(out, 'sails', P(inner, width(0)), P(reach, width(1)), 0.09, 0.085, c.lath);
    const n = [3, 9, 19, 25][level];
    for (let j = 0; j <= n; j++) {
      const t = j / n;
      const u = inner + (reach - inner) * t;
      beam(
        out,
        'sails',
        P(u, 0.031),
        P(u, width(t) + 0.014, -0.045),
        0.048,
        0.061,
        tone(c.lath, 0.94 + 0.062 * Math.sin(j * 0.91 + i)),
      );
    }
    for (const p of level === 0 ? [] : level === 1 ? [0.53] : [0.32, 0.65]) {
      beam(
        out,
        'sails',
        P(inner, width(0) * p, 0.041),
        P(reach, width(1) * p, 0.013),
        0.048,
        0.052,
        c.lath,
      );
    }
    if (level > 1)
      beam(out, 'metal', P(0.27, 0.01, 0.141), P(1.52, 0.01, 0.159), 0.093, 0.077, c.red);
  }
}

function build(out, level) {
  shell(out, level);
  cap(out, level);
  details(out, level);
  rotor(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
