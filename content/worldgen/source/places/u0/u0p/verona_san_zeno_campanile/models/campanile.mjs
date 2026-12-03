import {
  abox,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.96 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.95 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.91 },
};
const C = {
  stone: rgb('cdbfa9'),
  trim: rgb('dcd1bf'),
  warm: rgb('d6c5ac'),
  shade: rgb('9e9381'),
  brick: rgb('a57d6b'),
  fade: rgb('ae8c7c'),
  old: rgb('b2927e'),
  terracotta: rgb('875f51'),
  roof: rgb('957461'),
  ridge: rgb('7b6259'),
  metal: rgb('54493f'),
  base: rgb('baa98e'),
};
const {
  extent: [width, depth],
  axes: { u, v },
  cornerElevations,
} = site;
const base = Math.min(...cornerElevations) - 0.2;
const r = (a, b, t) => a + (b - a) * t;
const shades = (c, seed, d = 0.087) =>
  c.map((v) => v * (1 + d * ((Math.imul(seed + 73, 0x3b9aca07) >>> 16) / 32767 - 1)));
const point = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const footprint = [
  [-width / 2, depth / 2],
  [width / 2, depth / 2],
  [width / 2, -depth / 2],
  [-width / 2, -depth / 2],
];
const core = 38.8,
  step1 = 45.39,
  step2 = 51.2;
const faces = footprint.map((p, i) => wallFace(p, footprint[(i + 1) % footprint.length]));
function strip(out, slot, F, a, b, y0, y1, d, tint) {
  if (b - a < 0.007 || y1 - y0 < 0.007) return;
  quad4(out, slot, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), tint);
}
function lowerShaft(out, F, stage, index) {
  const w = F.length,
    h = w * 0.5;
  strip(out, 'stone', F, 0, w, base, core, 0, shades(C.stone, index * 157, 0.025));
  if (stage === 0) {
    strip(out, 'trim', F, 0.52, w - 0.52, base, 1.21, 0.13, C.trim);
  } else {
    fbox(out, 'trim', F, 0, w, base, 1.25, -0.032, 0.154, C.base);
    fbox(out, 'trim', F, 0, w, 1.25, 1.52, -0.02, 0.197, C.trim);
  }
  for (const [j, y0, y1] of [
    [0, 5.47, 11.88],
    [1, 12.28, 23.24],
    [2, 23.69, 35.53],
    [3, 35.91, 38.18],
  ]) {
    const step = [2.35, 0.86, 0.72, 0.63][stage];
    for (let n = 0, y = y0 + 0.25; y < y1 - 0.37; n++, y += step) {
      const c = shades(n % 3 ? C.brick : C.fade, index * 879 + j * 201 + n * 31, 0.091);
      for (const [a, b] of [
        [0.71, h - 0.191],
        [h + 0.22, w - 0.72],
      ]) {
        strip(out, 'brick', F, a, b, y, y + (stage === 0 ? 0.288 : 0.243), 0.029, c);
        if (stage >= 2 && n % 4 === 1)
          strip(
            out,
            'brick',
            F,
            a,
            b,
            y + 0.239,
            y + 0.293,
            0.031,
            shades(C.old, n * 151 + index * 85, 0.08),
          );
      }
    }
    if (stage === 0) strip(out, 'trim', F, 0.04, w - 0.03, y1, y1 + 0.19, 0.085, C.trim);
    else fbox(out, 'trim', F, 0, w, y1 - 0.01, y1 + 0.148, 0.012, 0.111, shades(C.trim, j * 17));
    if (stage < 2) continue;
    for (let k = 1; k <= 10; k++) {
      const width = w * 0.065,
        a = (w * k) / 11,
        rise = width * 0.5,
        y = y1 + 0.162;
      const h = roundArch(rise, stage === 3 ? 7 : 5).map(([u, v]) =>
        F.P(a + u, y + 0.013 + v, 0.069),
      );
      fan(
        out,
        'stone',
        [F.P(a - rise, y, 0.059), F.P(a + rise, y, 0.059), ...h.reverse()],
        C.shade,
      );
      fbox(
        out,
        'trim',
        F,
        a - width * 0.61,
        a - width * 0.45,
        y + 0.009,
        y + 0.22,
        0.039,
        0.136,
        C.trim,
      );
    }
  }
  for (const [j, a, b] of [
    [0, 0.031, 0.61],
    [1, h - 0.165, h + 0.165],
    [2, w - 0.62, w - 0.028],
  ]) {
    if (stage <= 1)
      strip(out, 'trim', F, a, b, 1.49, core + 0.025, 0.072, shades(C.trim, index * 32 + j * 11));
    else
      fbox(
        out,
        'trim',
        F,
        a,
        b,
        1.48,
        core + 0.005,
        -0.003,
        0.138,
        shades(C.trim, index * 31 + j * 77, 0.05),
      );
  }
}
function openings(out, F, stage, tier, index) {
  const b = tier === 0 ? 39.57 : 46.15,
    spring = tier === 0 ? 43.61 : 49.38,
    cap = tier === 0 ? step1 - 0.17 : step2 - 0.2;
  const w = F.length,
    center = w * 0.5,
    radius = tier === 0 ? 0.744 : 0.724,
    facing = tier === 0 ? 1.03 : 1.01;
  const dark = shades(C.shade, index * 139 + tier * 9, 0.11);
  const gap = 1.89,
    targets = [center - gap, center, center + gap];
  const ends = targets.flatMap((t) => [t - radius, t + radius]);
  for (const [a, c] of [
    [0, ends[0]],
    [ends[1], ends[2]],
    [ends[3], ends[4]],
    [ends[5], w],
  ]) {
    if (stage >= 2) fbox(out, 'stone', F, a, c, b - 0.04, cap, 0.001 - facing, 0.019, C.trim);
    else {
      strip(out, 'stone', F, a, c, b - 0.03, cap, 0.009, C.stone);
      quad4(
        out,
        'stone',
        F.P(c, b - 0.03, -facing),
        F.P(a, b - 0.03, -facing),
        F.P(a, cap, -facing),
        F.P(c, cap, -facing),
        dark,
      );
    }
  }
  for (let j = 0; j < 3; j++) {
    const X = targets[j],
      segments = [3, 6, 12, 16][stage];
    const inner = roundArch(radius, segments);
    const outer = roundArch(radius + 0.185, segments);
    const P = ([x, y], d) => F.P(X + x, spring + y, d);
    if (stage === 1) {
      for (const [sign, x] of [
        [-1, X - radius],
        [1, X + radius],
      ]) {
        const points = [
          F.P(x, b, 0.005),
          F.P(x, b, -facing),
          F.P(x, spring, -facing),
          F.P(x, spring, 0.005),
        ];
        if (sign > 0) points.reverse();
        quad4(out, 'stone', ...points, dark);
      }
    }
    for (let i = 1; i < inner.length; i++) {
      const p = inner[i - 1],
        q = inner[i],
        t = outer[i - 1],
        s = outer[i];
      quad4(
        out,
        'stone',
        P(p, 0.008),
        P(q, 0.008),
        F.P(X + q[0], cap, 0.008),
        F.P(X + p[0], cap, 0.008),
        C.stone,
      );
      if (stage >= 1)
        quad4(
          out,
          'stone',
          P(q, -facing),
          P(p, -facing),
          F.P(X + p[0], cap, -facing),
          F.P(X + q[0], cap, -facing),
          dark,
        );
      quad4(out, 'stone', P(q, 0.015), P(p, 0.015), P(p, -facing), P(q, -facing), dark);
      if (stage >= 1)
        quad4(
          out,
          'trim',
          P(p, 0.036),
          P(q, 0.036),
          P(s, 0.116),
          P(t, 0.116),
          shades(C.trim, index * 55 + j * 91 + i * 43),
        );
    }
  }
  if (stage >= 1)
    for (const x of [center - gap * 0.5, center + gap * 0.5]) {
      const [a, , z] = F.P(x, 0, 0.067);
      const profile = [
        [b, 0.268, 0.205],
        [b + 0.168, 0.249, 0.185],
        [b + 0.33, 0.171, 0.151],
        [spring - 0.45, 0.167, 0.149],
        [spring - 0.28, 0.227, 0.175],
        [spring - 0.19, 0.262, 0.223],
        [spring, 0.257, 0.222],
      ];
      lathe(
        out,
        'trim',
        [a, z],
        stage === 1 ? profile.filter((_, i) => i === 0 || i === 2 || i === 3 || i === 6) : profile,
        [5, 7, 9, 12][stage],
        shades(C.warm, index * 17 + tier * 84),
      );
    }
  if (stage >= 2) {
    const extra = F.length * 0.03;
    for (const [a, b] of [
      [0.68, 0.93],
      [w - 0.94, w - 0.66],
    ])
      fbox(out, 'trim', F, a, b, tier === 0 ? core : step1, cap, 0.015, 0.095, C.trim);
    for (const [j, y] of [
      [0, b - 0.31],
      [1, cap + 0.027],
    ])
      fbox(
        out,
        'brick',
        F,
        extra,
        w - extra,
        y,
        y + 0.11,
        0.025,
        0.092,
        shades(C.brick, j * 331 + index * 217),
      );
  }
}
function floorRing(out, from, to, stage) {
  // Slab rims align each belfry's open arches with the same four masonry planes.
  for (const [i, F] of faces.entries()) {
    if (stage >= 1)
      fbox(out, 'trim', F, 0, F.length, from, to, -0.21, 0.235, shades(C.trim, i * 13));
    else strip(out, 'trim', F, 0, F.length, from, to, 0.054, C.trim);
  }
  const h = width * 0.5 - 0.08,
    d = depth * 0.5 - 0.08;
  abox(out, 'stone', [-h, from, -d], [h, to, d], C.stone);
}
function roof(out, stage) {
  const count = [12, 18, 27, 36][stage],
    side = 3.34,
    y0 = 51.32,
    top = 60.92;
  const spans = [2, 4, 9, 13][stage],
    layers = Array.from({ length: spans + 1 }, (_, i) => {
      const f = i / spans;
      const k = i === 0 ? 1 : i === spans ? 0.032 : 1 - f;
      return [r(y0, top, f), side * k, side * k];
    });
  lathe(out, 'tile', [0, 0], layers, count, shades(C.terracotta, 47, 0.08));
  if (stage >= 2) {
    lathe(
      out,
      'trim',
      [0, 0],
      [
        [y0 - 0.05, 3.45, 3.45],
        [y0 + 0.128, 3.37, 3.37],
        [y0 + 0.25, 3.28, 3.28],
      ],
      count,
      C.shade,
    );
    lathe(
      out,
      'trim',
      [0, 0],
      [
        [60.88, 0.18, 0.18],
        [61.06, 0.29, 0.28],
        [61.25, 0.18, 0.17],
        [61.42, 0.073, 0.073],
      ],
      10,
      C.trim,
    );
    abox(out, 'bronze', [-0.052, 61.3, -0.046], [0.052, 62, 0.046], C.metal);
    abox(out, 'bronze', [-0.245, 61.68, -0.032], [0.245, 61.76, 0.032], C.metal);
  } else abox(out, 'trim', [-0.052, 60.89, -0.055], [0.052, 62, 0.055], C.trim);
  for (const [j, [x, z]] of [
    [-2.95, -2.94],
    [2.95, -2.94],
    [2.95, 2.94],
    [-2.95, 2.94],
  ].entries()) {
    const s = stage === 0 ? 0.61 : 0.662,
      b = 51.26,
      e = 53.48;
    abox(out, 'brick', [x - s, b, z - s], [x + s, e, z + s], shades(C.brick, j * 71));
    if (stage >= 1)
      abox(
        out,
        'trim',
        [x - s - 0.052, e - 0.13, z - s - 0.052],
        [x + s + 0.052, e + 0.04, z + s + 0.052],
        C.shade,
      );
    lathe(
      out,
      'tile',
      [x, z],
      [
        [e, 0.791, 0.791],
        [e + 0.55, 0.575, 0.575],
        [55.86, 0.029, 0.029],
      ],
      stage === 0 ? 5 : 10,
      shades(C.roof, j * 221),
    );
    if (stage >= 2) {
      const F = wallFace([x - s, z + s], [x + s, z + s]);
      strip(out, 'trim', F, 0.14, 1.19, 52.49, 52.59, 0.028, C.warm);
    }
  }
}
function build(out, stage) {
  const bind = (method) => (component, ref, points, normal, uv, color) =>
    out[method](component, ref, points.map(point), point(normal), uv, color);
  const target = {
    addTriangle: bind('addTriangle'),
    addQuad: bind('addQuad'),
    addConvexPolygon: bind('addConvexPolygon'),
  };
  for (const [i, F] of faces.entries()) {
    lowerShaft(target, F, stage, i);
    openings(target, F, stage, 0, i);
    openings(target, F, stage, 1, i);
  }
  floorRing(target, core - 0.17, 39.61, stage);
  floorRing(target, step1 - 0.22, 46.18, stage);
  floorRing(target, step2 - 0.23, 51.45, stage);
  roof(target, stage);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
