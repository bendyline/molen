import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.95 },
  footing: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.97 },
  supports: { slot: 'trim', graph: 'metal_painted', roughness: 0.86, metalness: 0.29 },
  cable: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.72, metalness: 0.51 },
};

const body = [0.584, 0.541, 0.464];
const rim = [0.634, 0.586, 0.512];
const groove = [0.394, 0.365, 0.319];
const cutStone = [0.574, 0.507, 0.402];
const poleMetal = [0.695, 0.643, 0.564];
const collar = [0.307, 0.286, 0.248];
const cableMetal = [0.412, 0.376, 0.31];
const sharedPalette = 'palette:#ffffff';
const { u, v } = site.frame;
const { height, width, depth, crownBase, lean } = site.stele;
const scale = (y) => 1 - (Math.max(y, 0) * 0.255) / crownBase;
const leanAt = (y) => Math.max(0, y) / height;
const local = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const offset = (point, y) => [point[0] + lean[0] * leanAt(y), y, point[1] + lean[1] * leanAt(y)];

function face(out, tag, points, color) {
  const [a, b, c] = points;
  const n = normalFor(a, b, c);
  const uv = points.map(([x, y, z]) =>
    Math.abs(n[1]) > 0.74 ? [x, z] : [x * u[0] + z * u[1] + x * v[0] + z * v[1], y],
  );
  if (points.length === 3) out.addTriangle(tag, sharedPalette, points, n, uv, color);
  else out.addQuad(tag, sharedPalette, points, n, uv, color);
}

const facades = [
  { a: [1, 0], n: [0, 1], half: width * 0.5, d: depth * 0.5, door: true },
  { a: [0, -1], n: [1, 0], half: depth * 0.5, d: width * 0.5 },
  { a: [-1, 0], n: [0, -1], half: width * 0.5, d: depth * 0.5, unfinished: true },
  { a: [0, 1], n: [-1, 0], half: depth * 0.5, d: width * 0.5 },
];
const paint = (color, amount) => color.map((c) => c * amount);

function facadePoint(f, x, y, setback = 0) {
  const w = x * scale(y),
    d = f.d * scale(y) + setback;
  return local(offset([f.a[0] * w + f.n[0] * d, f.a[1] * w + f.n[1] * d], y));
}

function patch(out, f, a, b, bottom, top, inset, tint) {
  const p = (x, y) => facadePoint(f, x, y, inset);
  face(out, 'granite', [p(a, bottom), p(b, bottom), p(b, top), p(a, top)], tint);
}

function rectangle(out, f, a, b, lo, hi, depth, tint, cap) {
  patch(out, f, a, b, lo, hi, depth, tint);
  if (!cap) return;
  const p = (x, y, d) => facadePoint(f, x, y, d);
  for (const [s, t] of [
    [
      [a, lo],
      [b, lo],
    ],
    [
      [b, lo],
      [b, hi],
    ],
    [
      [b, hi],
      [a, hi],
    ],
    [
      [a, hi],
      [a, lo],
    ],
  ]) {
    face(
      out,
      'granite',
      [p(...s, 0), p(...t, 0), p(...t, depth), p(...s, depth)],
      paint(tint, 0.93),
    );
  }
}

const windowCells = (f) =>
  f.half > 1
    ? [-0.72, 0, 0.72].map((x) => [x - 0.184, x + 0.184])
    : [
        [-0.34, -0.096],
        [0.096, 0.34],
      ];

function carvedRow(out, f, lo, hi, cells, level, tint) {
  let prev = -f.half;
  for (const [a, b] of cells) {
    if (level > 0) {
      patch(out, f, prev, a, lo, hi, 0, tint);
      rectangle(out, f, a, b, lo, hi, -0.065, groove, true);
    } else {
      patch(out, f, a, b, lo, hi, 0.007, paint(groove, 1.12));
    }
    prev = b;
  }
  if (level > 0) patch(out, f, prev, f.half, lo, hi, 0, tint);
}

function falseDoor(out, f, level) {
  const low = -0.25,
    high = 2.49;
  patch(out, f, -f.half, f.half, low, high, 0, body);
  if (!f.door) return;
  rectangle(out, f, -0.52, 0.52, 0.07, 2.11, 0.021, groove, false);
  rectangle(out, f, -0.433, 0.433, 0.08, 1.92, 0.035, paint(body, 0.94), false);
  for (const [a, b] of [
    [-0.54, -0.444],
    [0.444, 0.54],
  ])
    rectangle(out, f, a, b, 0.075, 2.13, 0.057, rim, level >= 2);
  rectangle(out, f, -0.62, 0.62, 2.107, 2.224, 0.069, rim, level >= 2);
  rectangle(out, f, -0.67, 0.67, 2.228, 2.284, 0.047, groove, level >= 2);
  if (level >= 1) {
    rectangle(out, f, -0.09, 0.078, 1.129, 1.27, 0.064, rim, level >= 2);
    rectangle(out, f, -0.28, 0.28, 1.775, 1.924, 0.066, paint(rim, 1.025), level >= 2);
  }
  if (level >= 2)
    for (const x of [-0.8, 0.8]) {
      rectangle(out, f, x - 0.093, x + 0.093, 0.58, 0.666, 0.037, rim, true);
      rectangle(out, f, x - 0.093, x + 0.093, 1.087, 1.18, 0.037, rim, true);
      rectangle(out, f, x - 0.093, x + 0.093, 1.606, 1.69, 0.036, rim, true);
    }
}

function course(out, f, y, level, tint) {
  const h = f.half - 0.016;
  if (level < 2) {
    rectangle(out, f, -h, h, y, y + 0.077, 0.018, paint(tint, 0.79), false);
    return;
  }
  const pegs = f.half > 1 ? 8 : 4;
  for (let i = 0; i < pegs; i++) {
    const a = -h + (2 * h * i) / pegs;
    const b = -h + (2 * h * (i + 1)) / pegs;
    const s = (b - a) * 0.21;
    rectangle(out, f, a, b, y + 0.034, y + 0.077, 0.03, paint(tint, 0.79), false);
    rectangle(out, f, a + s, b - s, y - 0.014, y + 0.073, 0.059, rim, level === 3);
  }
}

function shaft(out, f, level) {
  if (f.unfinished) {
    patch(out, f, -f.half, f.half, -0.25, crownBase, 0, paint(body, 0.94));
    if (level >= 2) {
      for (const [a, b, lo, hi] of [
        [-1.06, -0.97, 1.82, 13.5],
        [-0.43, -0.3, 4.53, 17.6],
        [0.24, 0.35, 1.21, 15.85],
        [0.88, 0.95, 7.12, 18.72],
      ])
        patch(out, f, a, b, lo, hi, 0.004, paint(body, 0.915));
    }
    return;
  }
  falseDoor(out, f, level);
  const { storeys, firstWindow, pitch } = site.stele;
  const cells = windowCells(f);
  let last = 2.49;
  for (let i = 0; i < storeys; i++) {
    const low = firstWindow + i * pitch,
      high = low + 0.61;
    const tint = paint(body, 0.97 + (i % 4) * 0.018);
    patch(out, f, -f.half, f.half, last, low, 0, tint);
    if (level === 0 || i === 0) patch(out, f, -f.half, f.half, low, high, 0, tint);
    if (level > 0 || i % 2 === 0) carvedRow(out, f, low, high, cells, i === 0 ? 0 : level, tint);
    course(out, f, low - 0.153, level, tint);
    course(out, f, high + 0.079, level, tint);
    if (level >= 2) {
      for (const [a, b] of cells) {
        rectangle(out, f, a - 0.05, b + 0.05, high, high + 0.057, 0.037, rim, level === 3);
        rectangle(out, f, a - 0.055, a, low, high, 0.039, rim, level === 3);
        rectangle(out, f, b, b + 0.055, low, high, 0.039, rim, level === 3);
        rectangle(out, f, a, b, low - 0.046, low, 0.045, rim, level === 3);
        rectangle(
          out,
          f,
          (a + b) * 0.5 - 0.024,
          (a + b) * 0.5 + 0.024,
          low + 0.379,
          high,
          0.016,
          paint(tint, 1.05),
          false,
        );
      }
    }
    last = high;
  }
  patch(out, f, -f.half, f.half, last, crownBase, 0, body);
}

function crown(out, level) {
  const half = (width / 2) * scale(crownBase);
  const length = (depth / 2) * scale(crownBase);
  const step = [8, 12, 18, 24][level];
  const spring = 19.8;
  const profile = [
    [-half, crownBase],
    [half, crownBase],
    [0.67 * half, spring - 0.2],
    [0.76 * half, spring - 0.025],
    [half, spring],
  ];
  for (let i = 1; i < step; i++) {
    const a = (Math.PI * i) / step;
    profile.push([Math.cos(a) * half, spring + (height - spring) * Math.sin(a)]);
  }
  profile.push([-half, spring], [-0.76 * half, spring - 0.025], [-0.67 * half, spring - 0.2]);
  const p = (x, y, z) => local(offset([x, z], y));
  const center = 19.78;
  for (const [i, [ax, ay]] of profile.entries()) {
    const [bx, by] = profile[(i + 1) % profile.length];
    face(
      out,
      'granite',
      [p(ax, ay, length), p(ax, ay, -length), p(bx, by, -length), p(bx, by, length)],
      paint(rim, 0.95),
    );
    face(out, 'granite', [p(0, center, length), p(ax, ay, length), p(bx, by, length)], body);
    face(out, 'granite', [p(0, center, -length), p(bx, by, -length), p(ax, ay, -length)], body);
  }
  const side = 1;
  const x = 0.6 * half,
    y = 0.31,
    h = 20.0;
  for (let i = 0; i < step; i++) {
    const a = (Math.PI * i) / step,
      b = (Math.PI * (i + 1)) / step;
    const at = (t) => p(x * Math.cos(t), h + y * Math.sin(t), side * (length + 0.012));
    const points = [p(0, h, side * (length + 0.012)), at(a), at(b)];
    face(out, 'granite', points, paint(groove, 0.95));
  }
  if (level >= 1) {
    for (const x of [-0.31, 0, 0.31]) {
      const d = side * (length + 0.02);
      const band = [
        p(x - 0.045, 19.9, d),
        p(x + 0.045, 19.9, d),
        p(x + 0.045, 20.025, d),
        p(x - 0.045, 20.025, d),
      ];
      face(out, 'granite', band, rim);
    }
  }
}

function boxInSite(out, tag, lo, hi, color) {
  box(
    {
      addQuad(slot, mat, points, normal, uv, tint) {
        out.addQuad(slot, mat, points.map(local), local(normal), uv, tint);
      },
    },
    tag,
    lo,
    hi,
    color,
  );
}

function plinth(out, level) {
  boxInSite(out, 'footing', [-1.64, -0.48, -1.26], [1.61, 0.08, 1.54], cutStone);
  const steps = [
    [-1.46, -0.8, 1.34, 1.55, -0.184, 2.13],
    [-1.47, -0.93, 1.82, 1.55, -0.38, 2.57],
    [-1.48, -1.05, 2.31, 1.56, -0.582, 2.99],
  ];
  steps.forEach(([, , , , , end], i) => {
    const [a, y, start, b, top] = steps[i];
    boxInSite(out, 'footing', [a, y, start], [b, top, end], paint(cutStone, 1.06 - 0.043 * i));
    if (level >= 2)
      for (const r of [-0.43, 0.47]) {
        boxInSite(
          out,
          'footing',
          [r - 0.011, top - 0.036, start + 0.13],
          [r + 0.011, top + 0.001, end - 0.011],
          paint(cutStone, 0.79),
        );
      }
  });
}

function bracing(out, level) {
  const sides = [5, 7, 10, 14][level];
  for (const [i, { base, top, tie }] of site.supports.entries()) {
    boxInSite(
      out,
      'footing',
      [base[0] - 0.34, base[1] - 0.39, base[2] - 0.34],
      [base[0] + 0.34, base[1] + 0.113, base[2] + 0.34],
      cutStone,
    );
    const radius = i === 0 ? 0.13 : 0.147;
    tube(out, 'supports', local(base), local(top), radius, poleMetal, sides);
    const [x, y, z] = top,
      bend = [x * 0.63, y * 0.64 + tie[1] * 0.36 - 0.08, z * 0.64 + tie[2] * 0.36];
    tube(out, 'cable', local(top), local(bend), level === 0 ? 0.032 : 0.017, cableMetal, sides);
    tube(out, 'cable', local(bend), local(tie), level === 0 ? 0.032 : 0.017, cableMetal, sides);
    if (level >= 2) {
      tube(
        out,
        'supports',
        local([x, y - 0.15, z]),
        local([x, y + 0.12, z]),
        radius * 1.12,
        collar,
        sides,
      );
      tube(
        out,
        'cable',
        local([tie[0] - 0.24, tie[1] - 0.04, tie[2] + 0.03]),
        local([tie[0] + 0.09, tie[1] + 0.009, tie[2] - 0.012]),
        0.036,
        cableMetal,
        sides,
      );
    }
    const H = tie[1] - 0.067,
      w = (width / 2) * scale(H),
      d = (depth / 2) * scale(H);
    const rim = [
      [-w, H, -d],
      [w, H, -d],
      [w, H, d],
      [-w, H, d],
    ].map(([a, b, c]) => local(offset([a, c], b)));
    for (const [j, p] of rim.entries())
      tube(
        out,
        'supports',
        p,
        rim[(j + 1) % rim.length],
        level === 0 ? 0.108 : 0.08,
        collar,
        sides,
      );
  }
}

function build(out, level) {
  for (const f of facades) shaft(out, f, level);
  crown(out, level);
  plinth(out, level);
  bracing(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
