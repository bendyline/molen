import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: {
    slot: 'wall',
    graph: 'brick_longformat',
    roughness: 0.96,
    repeatMeters: [1.22, 1.02],
  },
  stone: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.96 },
  base: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.98 },
  patina: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.98 },
};

const { east, south } = site.axes;
const clay = rgb('a47459'),
  red = rgb('92583f'),
  eroded = rgb('81634e');
const pale = rgb('999081'),
  wash = rgb('686356'),
  floor = rgb('8c7560');
const cut = rgb('524539'),
  moss = rgb('63744f');
const tint = (color, factor) => color.map((v) => Math.min(0.98, v * factor));
const rand = (index, salt) =>
  (((Math.imul(index + 29, 1597334677) ^ Math.imul(salt + 2, 3812015801)) >>> 0) % 8191) / 8190;
const world = (x, z) => [east[0] * x + south[0] * z, east[1] * x + south[1] * z];
const point = ([x, z], y) => [x, y, z];
const rect = (x, z) =>
  [
    [-x, -z],
    [-x, z],
    [x, z],
    [x, -z],
  ].map((p) => world(...p));
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const side = (ring, i) => wallFace(ring[i], ring[(i + 1) % ring.length]);
const planes = rect(site.controls.coreSpan[0] * 0.5, site.controls.coreSpan[1] * 0.5);
const chamberOpening = rect(3.02, 2.93);

function panel(out, slot, f, lo, hi, bottom, top, depth, color) {
  quad4(
    out,
    slot,
    f.P(lo, bottom, depth),
    f.P(hi, bottom, depth),
    f.P(hi, top, depth),
    f.P(lo, top, depth),
    color,
  );
}

function plinth(out, level) {
  const belt =
    level === 0
      ? [
          [6, -0.71, 0.26],
          [5.71, 0.26, 0.53],
          [5.4, 0.53, 0.8],
        ]
      : [
          [6, -0.71, 0.13],
          [6, 0.13, 0.25],
          [5.89, 0.25, 0.4],
          [5.69, 0.4, 0.57],
          [5.53, 0.57, 0.7],
          [5.4, 0.7, 0.8],
        ];
  for (const [i, [w, lo, hi]] of belt.entries()) {
    const color = tint(i % 2 ? pale : wash, 0.89 + rand(i, 3) * 0.15);
    if (lo < 0.01) {
      extrude(out, 'base', rect(w, w), lo, 0.04, color);
      extrude(out, 'base', rect(w, w), 0.04, hi, color, { holes: [chamberOpening] });
    } else extrude(out, 'base', rect(w, w), lo, hi, color, { holes: [chamberOpening] });
  }
  for (const i of [0, 2]) {
    const f = side(chamberOpening, i),
      m = f.length * 0.5,
      n = level === 0 ? 2 : 4;
    for (let j = 0; j < n - 1; j++) {
      fbox(
        out,
        'base',
        f,
        m - 1.23,
        m + 1.23,
        0.05,
        0.8 - ((j + 1) * 0.75) / n,
        -(j + 1) * 0.3,
        -j * 0.3,
        tint(j % 2 === 0 ? floor : pale, 0.86 + rand(i, j) * 0.14),
      );
    }
  }
  for (const i of [0, 2]) {
    const f = side(rect(5.405, 5.405), i),
      m = f.length * 0.5;
    const N = [2, 4, 6, 6][level];
    for (let j = 0; j < N; j++) {
      const h = 0.8 * (1 - j / N);
      const d0 = j * 0.295,
        d1 = (j + 1) * 0.295 + 0.012;
      fbox(
        out,
        'base',
        f,
        m - 1.59,
        m + 1.59,
        -0.15,
        h,
        d0,
        d1,
        tint(j % 2 ? pale : floor, 0.88 + rand(j, i) * 0.19),
      );
    }
    for (const k of [-1, 1]) {
      const u = m + k * 1.82;
      fbox(out, 'base', f, u - 0.22, u + 0.22, -0.15, 0.29, 0, d1(level), wash);
      fbox(out, 'stone', f, u - 0.19, u + 0.19, 0.22, 0.56, -0.02, 1.06, pale);
      fbox(out, 'stone', f, u - 0.12, u + 0.12, 0.52, 0.79, 0.04, 0.41, pale);
    }
  }
}
const d1 = (level) => [2, 4, 6, 6][level] * 0.295;

function blockWall(out, f, a, b, y0, y1, level, salt) {
  const depth = 1.44;
  fbox(out, 'brick', f, a, b, y0, y1, -depth, 0, tint(clay, 0.89 + rand(salt, 1) * 0.12));
  if (level < 2) return;
  const stride = level === 3 ? 0.34 : 0.62;
  for (let y = y0 + 0.18, course = 0; y < y1 - 0.12; y += stride, course++) {
    const start = a + 0.025 + rand(course, salt) * Math.min((b - a) * 0.29, 0.62);
    const end = b - 0.024 - rand(course, salt + 2) * Math.min((b - a) * 0.15, 0.59);
    if (end - start < 0.085) continue;
    const color = tint(course % 3 === 0 ? eroded : red, 1.01 + rand(course, salt + 5) * 0.17);
    panel(out, 'brick', f, start, end, y, y + 0.02, 0.004, color);
  }
  for (let j = 0; j < (level === 3 ? 16 : 8); j++) {
    const x = a + 0.11 + rand(j, salt) * Math.max(0.05, b - a - 0.36);
    const y = y0 + 0.09 + rand(j, salt + 9) * Math.max(0.04, y1 - y0 - 0.18);
    const width = Math.min(0.26 + rand(j, salt + 5) * 0.64, b - x - 0.015);
    const height = Math.min(0.086 + rand(j, salt + 16) * 0.13, y1 - y - 0.015);
    if (width > 0.044 && height > 0.025)
      panel(
        out,
        j % 3 === 0 ? 'patina' : 'brick',
        f,
        x,
        x + width,
        y,
        y + height,
        0.006 + rand(j, salt) * 0.014,
        tint(j % 4 === 0 ? wash : j % 3 === 0 ? eroded : red, 0.89 + rand(j, salt + 11) * 0.22),
      );
  }
}

const portal = { bottom: 0.8, top: 4.96, half: 1.24 };
const moulds = [
  [0.82, 1.05, 0.26],
  [1.05, 1.23, 0.21],
  [1.23, 1.39, 0.28],
  [1.39, 1.61, 0.17],
  [5.27, 5.48, 0.17],
  [5.48, 5.56, 0.26],
  [5.56, 5.75, 0.21],
  [5.75, 5.95, 0.33],
  [5.95, 6.12, 0.28],
  [6.12, 6.34, 0.35],
  [6.34, 6.48, 0.285],
  [6.48, 6.65, 0.41],
];
function columns(out, f, m, level, hasEntry) {
  const pillarX = hasEntry ? 1.79 : 1.3;
  for (const k of [-1, 1]) {
    const u = m + k * pillarX;
    fbox(out, 'brick', f, u - 0.33, u + 0.33, 1.61, 5.27, -0.035, 0.28, tint(red, 0.97));
    if (level === 0) continue;
    for (const [j, [lo, hi, d]] of moulds.entries()) {
      const w = j < 4 ? 0.37 : j > 8 ? 0.43 : 0.35;
      fbox(
        out,
        j % 3 === 1 ? 'stone' : 'brick',
        f,
        u - w,
        u + w,
        lo,
        hi,
        -0.02,
        d,
        tint(j % 3 === 1 ? pale : clay, 0.79 + rand(j, k + 4) * 0.21),
      );
    }
  }
}
function jamb(out, f, u, level) {
  const { bottom, top } = portal;
  fbox(out, 'stone', f, u - 0.147, u + 0.147, bottom, top + 0.04, -0.14, 0.19, pale);
  if (level < 2) return;
  for (const [y, height] of [
    [0.84, 0.18],
    [1.04, 0.11],
    [1.24, 0.045],
    [4.44, 0.072],
    [4.72, 0.09],
    [4.84, 0.15],
  ]) {
    fbox(
      out,
      'stone',
      f,
      u - 0.19,
      u + 0.19,
      y,
      y + height,
      0.095,
      0.229,
      tint(pale, 0.84 + rand(Math.round(y * 100), 2) * 0.16),
    );
  }
  const N = level === 3 ? 30 : 11;
  for (let j = 0; j < N; j++) {
    const y = 1.33 + j * (3.06 / N);
    panel(
      out,
      'patina',
      f,
      u - 0.093,
      u + 0.093,
      y,
      y + 0.019,
      0.193,
      tint(wash, 0.87 + rand(j, 2) * 0.19),
    );
  }
}

function lintel(out, f, m, level) {
  const { half, top } = portal;
  fbox(
    out,
    'stone',
    f,
    m - half - 0.3,
    m + half + 0.3,
    top - 0.014,
    top + 0.51,
    -0.1,
    0.29,
    tint(pale, 0.95),
  );
  fbox(
    out,
    'stone',
    f,
    m - half - 0.37,
    m + half + 0.37,
    top + 0.474,
    top + 0.57,
    -0.05,
    0.35,
    pale,
  );
  if (level < 2) return;
  const N = level === 3 ? 23 : 11;
  const Y = top + 0.244;
  for (let i = 0; i < N; i++) {
    const x = m + (i - (N - 1) * 0.5) * (2.76 / N),
      k = i % 2 === 0 ? 1 : -1;
    const q = (dx, dy, d = 0.307) => f.P(x + dx, Y + dy, d);
    quad4(
      out,
      'patina',
      q(-0.069, 0),
      q(0, -0.132),
      q(0.069, 0),
      q(0, 0.132),
      tint(wash, 0.92 + rand(i, 7) * 0.25),
    );
    tri(
      out,
      'stone',
      q(-0.045, -0.057, 0.314),
      q(0.052, 0.035, 0.314),
      q(0.058 * k, 0.108, 0.315),
      tint(pale, 1.08),
    );
    if (level === 3)
      tri(
        out,
        'stone',
        q(-0.036, 0.108, 0.314),
        q(0.034, 0.108, 0.314),
        q(0.009, 0.166, 0.316),
        pale,
      );
  }
}

function entablature(out, f, level, ornate) {
  const profile =
    level < 2
      ? [
          [6.38, 6.75, 0.19],
          [6.75, 6.88, 0.31],
        ]
      : [
          [6.34, 6.46, 0.11],
          [6.46, 6.59, 0.22],
          [6.59, 6.7, 0.26],
          [6.7, 6.79, 0.2],
          [6.79, 6.88, 0.34],
          [6.88, 6.96, 0.27],
        ];
  for (const [j, [lo, hi, d]] of profile.entries()) {
    fbox(
      out,
      j === 3 ? 'stone' : 'brick',
      f,
      -0.06,
      f.length + 0.06,
      lo,
      hi,
      -0.1,
      d,
      tint(j === 3 ? pale : clay, 0.83 + rand(j, 9) * 0.17),
    );
  }
  if (level === 3 && ornate) {
    for (let j = 0; j < 28; j++) {
      const u = 0.24 + j * ((f.length - 0.52) / 28);
      const y = 6.635 + rand(j, 8) * 0.013;
      tri(
        out,
        'patina',
        f.P(u, y, 0.267),
        f.P(u + 0.131, y, 0.268),
        f.P(u + 0.069, y + 0.056, 0.27),
        eroded,
      );
    }
  }
}

function chamber(out, level) {
  const h = 6.92;
  for (const i of [0, 1, 2, 3]) {
    const f = side(planes, i),
      m = f.length * 0.5;
    if (i % 2 === 0) {
      // Open east and west, with a deep stone-lined portal and a continuous chamber.
      blockWall(out, f, 0, m - portal.half, 0.8, h, level, i + 10);
      blockWall(out, f, m + portal.half, f.length, 0.8, h, level, i + 14);
      blockWall(out, f, m - portal.half, m + portal.half, portal.top, h, level, i + 18);
      for (const k of [-1, 1]) jamb(out, f, m + k * (portal.half + 0.125), level);
      lintel(out, f, m, level);
      columns(out, f, m, level, true);
    } else {
      blockWall(out, f, 0, f.length, 0.8, h, level, i + 28);
      // The low north and south arms survived only as broken stepped brick.
      const rising = [
        [1.78, 0.91, 2.22, 1.18],
        [1.62, 2.22, 3.32, 1.02],
        [1.49, 3.32, 4.27, 0.77],
        [1.29, 4.27, 5.04, 0.41],
      ];
      for (const [j, [w, lo, hi, d]] of rising.entries()) {
        fbox(
          out,
          'brick',
          f,
          m - w,
          m + w,
          lo,
          hi,
          -0.07,
          d,
          tint(j % 2 ? eroded : clay, 0.89 + rand(i, j) * 0.17),
        );
      }
      columns(out, f, m, level, false);
      if (level >= 1) {
        for (const k of [-1, 1])
          fbox(
            out,
            'brick',
            f,
            m + k * 0.76 - 0.14,
            m + k * 0.76 + 0.14,
            1.7,
            3.8,
            0.98,
            1.06,
            red,
          );
        fbox(out, 'stone', f, m - 0.96, m + 0.96, 3.3, 3.52, 0.782, 0.92, tint(pale, 0.83));
      }
    }
    entablature(out, f, level, i % 2 === 0);
  }
}

const roofProfile = [
  [6.89, 0.997],
  [7.23, 0.972],
  [8.06, 0.942],
  [8.21, 0.953],
  [8.36, 0.895],
  [9.09, 0.858],
  [9.21, 0.867],
  [9.37, 0.819],
  [10.14, 0.772],
  [10.32, 0.776],
  [10.48, 0.728],
  [11.21, 0.674],
  [11.36, 0.685],
  [11.55, 0.615],
  [12.19, 0.579],
  [12.39, 0.595],
  [12.55, 0.527],
  [13.31, 0.467],
  [13.47, 0.481],
  [13.69, 0.413],
  [14.37, 0.356],
  [14.55, 0.375],
  [14.71, 0.324],
  [15.47, 0.264],
  [15.66, 0.272],
  [15.88, 0.217],
  [16.42, 0.159],
  [16.58, 0.168],
  [16.72, 0.126],
  [16.87, 0.104],
  [17, 0.071],
];
const lowProfile = [0, 1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 30];
const midProfile = [0, 1, 2, 4, 5, 7, 8, 10, 11, 13, 14, 16, 17, 19, 20, 22, 23, 25, 26, 28, 30];
const fx = site.controls.coreSpan[0] * 0.5;
const fz = site.controls.coreSpan[1] * 0.5;
function roofPoint(i, j, n, t) {
  const [y, scale] = roofProfile[i];
  const local = [
    [-fx, -fz],
    [-fx, fz],
    [fx, fz],
    [fx, -fz],
  ];
  const [x, z] = lerp(local[j], local[(j + 1) % 4], n);
  const shape = 1 + (rand(Math.round(n * 310) + j * 617, i + 8) - 0.5) * t * 0.039;
  const driftX = (y - 6.9) * -0.031,
    driftZ = (y - 6.9) * 0.043;
  const stepAbove = (roofProfile[i + 1]?.[0] ?? y + 0.2) - y;
  const stepBelow = y - (roofProfile[i - 1]?.[0] ?? y - 0.2);
  const distortion =
    i === 0
      ? 0
      : (0.5 - rand(Math.round(n * 400) + j * 701, i + 17)) *
        Math.min(stepAbove, stepBelow) *
        t *
        0.48;
  return point(world(x * scale * shape + driftX, z * scale * shape + driftZ), y + distortion);
}
function taper(out, level) {
  const selection =
    level === 0 ? lowProfile : level === 1 ? midProfile : roofProfile.map((_, i) => i);
  const count = [1, 3, 6, 11][level];
  const effect = [0, 0, 0.72, 1][level];
  const pointOn = (i, j, k) =>
    k === count ? roofPoint(i, (j + 1) % 4, 0, effect) : roofPoint(i, j, k / count, effect);
  for (const [ii, b] of selection.entries()) {
    if (!ii) continue;
    const a = selection[ii - 1];
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < count; k++) {
        const g = pointOn(a, j, k),
          h = pointOn(a, j, k + 1),
          p = pointOn(b, j, k + 1),
          q = pointOn(b, j, k);
        const baseCol = iRoofBrick(b, j, k);
        if (level < 2) quad4(out, 'brick', g, h, p, q, baseCol);
        else {
          tri(out, 'brick', g, h, p, baseCol);
          tri(out, 'brick', g, p, q, baseCol);
        }
        if (level >= 2 && b > 5 && (k + b + j * 2) % 5 === 0) {
          const [dx, dz] = side(planes, j).normal.map((v) => v * 0.012);
          const center = lerp(lerp(g, h, 0.5), lerp(q, p, 0.5), 0.5);
          const blend = (v, t) =>
            lerp(center, v, t).map((c, i) => c + (i === 0 ? dx : i === 2 ? dz : 0));
          const color = tint((k + b) % 3 === 0 ? moss : eroded, 0.89 + rand(j + k, b) * 0.17);
          const a = blend(g, 0.6),
            b1 = blend(h, 0.54),
            c = blend(p, 0.37),
            d = blend(q, 0.45);
          tri(out, 'patina', a, b1, c, color);
          tri(out, 'patina', a, c, d, color);
        }
      }
  }
  const top = selection.at(-1);
  const corners = [0, 1, 2, 3].map((j) => pointOn(top, j, 0));
  // An uneven broken crown, with the dark surviving corbelled shaft beneath.
  const center = point(world(-0.31, 0.43), 16.38);
  for (let i = 0; i < 4; i++) tri(out, 'brick', corners[i], corners[(i + 1) % 4], center, cut);
}
const iRoofBrick = (b, j, k) =>
  tint(b % 5 === 0 ? eroded : b % 3 === 0 ? red : clay, 0.88 + rand(b + 109 * j, 43 + k) * 0.23);

function debris(out, level) {
  if (level < 2) return;
  // Loose fragments remain against the plinth so nearby ruins stay independent.
  const count = level === 3 ? 17 : 8;
  for (let i = 0; i < count; i++) {
    const k = i % 2 === 0 ? 1 : -1;
    const x = k * (4.5 + rand(i, 2) * 1.54),
      z = (rand(i, 4) - 0.5) * 9.9;
    if (Math.abs(z) < 1.95) continue;
    const size = 0.19 + rand(i, 1) * 0.31;
    const origin = world(x, z),
      theta = (rand(i, 5) - 0.5) * 0.8;
    const [a, b] = east;
    const along = [
      a * Math.cos(theta) - b * Math.sin(theta),
      b * Math.cos(theta) + a * Math.sin(theta),
    ];
    const f = facade(origin, along);
    fbox(
      out,
      i % 3 === 0 ? 'brick' : 'base',
      f,
      -size * 0.53,
      size * 0.59,
      -0.08,
      0.18 + rand(i, 8) * 0.3,
      -size * 0.55,
      size * 0.31,
      tint(i % 3 === 0 ? clay : wash, 0.85 + rand(i, 5) * 0.27),
    );
  }
}

function build(out, level) {
  plinth(withFootprintCaps(out), level);
  chamber(out, level);
  taper(out, level);
  debris(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
