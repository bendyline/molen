import {
  abox,
  fan,
  fbox,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  masonry: { slot: 'wall', graph: 'brick', roughness: 0.96 },
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.95 },
  recess: { slot: 'trim', graph: 'plaster_lime', roughness: 0.98 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.9 },
};
const color = {
  brick: rgb('aa7863'),
  old: rgb('9c6a56'),
  baseBrick: rgb('a57560'),
  stone: rgb('cbbaa1'),
  cream: rgb('dfc59e'),
  sill: rgb('c6b49a'),
  mottled: rgb('b68b72'),
  dark: rgb('51463d'),
  window: rgb('665c50'),
  timber: rgb('776453'),
  terrace: rgb('ad9a85'),
};
const {
  axes: { u, v },
  plan,
  cornerElevations,
} = site;
const base = Math.min(...cornerElevations) - 0.17;
const point = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const edges = [plan[4], plan[3], plan[1], plan[0]];
const faces = edges.map((p, i) => wallFace(p, edges[(i + 1) % edges.length]));
const mix = (a, b, t) => a + (b - a) * t;
function tinted(c, seed, range = 0.09) {
  const n = (Math.imul(seed + 47, 0x3e85cc57) >>> 16) / 32767 - 1;
  return c.map((v) => v * (1 + n * range));
}
function flat(out, F, surface, a, b, low, high, thickness, tint) {
  if (b - a <= 0.002 || high - low <= 0.002) return;
  quad4(
    out,
    surface,
    F.P(a, low, thickness),
    F.P(b, low, thickness),
    F.P(b, high, thickness),
    F.P(a, high, thickness),
    tint,
  );
}
function horizontal(out, y, surface, tint) {
  fan(
    out,
    surface,
    edges.map(([x, z]) => [x, y, z]),
    tint,
  );
}
function archBand(
  out,
  F,
  stage,
  index,
  band,
  lower,
  spring,
  cap,
  specifications,
  surface = 'masonry',
  wall = color.brick,
) {
  const centers = specifications.map(([fraction, r, outer]) => [fraction * F.length, r, outer]);
  const segments = [3, 5, 8, 14][stage];
  if (stage === 0) {
    flat(out, F, surface, 0, F.length, lower, cap, 0, wall);
    centers.forEach(([center, r, outer], j) => {
      for (const [d, s, t] of outer
        ? [
            [0.011, outer, color.cream],
            [0.024, r, color.dark],
          ]
        : [[0.024, r, color.dark]]) {
        const shape = roundArch(s, segments).map(([x, y]) => F.P(center + x, spring + y, d));
        fan(
          out,
          'recess',
          [
            F.P(center - s, lower + 0.13, d),
            F.P(center + s, lower + 0.13, d),
            ...shape.toReversed(),
          ],
          tinted(t, index * 21 + j * 33),
        );
      }
    });
    return;
  }
  let start = 0;
  for (const [j, [center, r, outer]] of centers.entries()) {
    const inset = stage === 1 ? -0.23 : -0.48;
    const by = lower + 0.13;
    flat(out, F, surface, start, center - r, lower, cap, 0, wall);
    flat(out, F, surface, center - r, center + r, lower, by, 0, wall);
    const arch = roundArch(r, segments);
    const ring = roundArch(outer || r + 0.09, segments);
    const on = ([x, y], d) => F.P(center + x, spring + y, d);
    const depth = arch.map((p) => on(p, inset));
    fan(
      out,
      'recess',
      [F.P(center - r, by, inset), F.P(center + r, by, inset), ...depth.toReversed()],
      tinted(color.dark, index * 17 + band * 21 + j * 33, 0.15),
    );
    quad4(
      out,
      'stone',
      F.P(center - r, by, 0),
      F.P(center + r, by, 0),
      F.P(center + r, by, inset),
      F.P(center - r, by, inset),
      color.sill,
    );
    quad4(
      out,
      'recess',
      F.P(center - r, by, 0),
      F.P(center - r, by, inset),
      depth[0],
      on(arch[0], 0),
      color.window,
    );
    quad4(
      out,
      'recess',
      F.P(center + r, by, inset),
      F.P(center + r, by, 0),
      on(arch.at(-1), 0),
      depth.at(-1),
      color.window,
    );
    for (let k = 1; k < arch.length; k++) {
      const a = arch[k - 1],
        b = arch[k];
      quad4(
        out,
        surface,
        on(a, 0),
        on(b, 0),
        F.P(center + b[0], cap, 0),
        F.P(center + a[0], cap, 0),
        wall,
      );
      quad4(out, 'recess', on(b, 0), on(a, 0), depth[k - 1], depth[k], color.window);
      if (outer || stage >= 2)
        quad4(
          out,
          outer ? 'trim' : 'masonry',
          on(a, 0.027),
          on(b, 0.027),
          on(ring[k], 0.065),
          on(ring[k - 1], 0.065),
          tinted(outer ? color.cream : color.old, k * 17 + j * 339 + band * 42 + index * 137),
        );
    }
    if (stage >= 2) {
      if (outer)
        fbox(
          out,
          'trim',
          F,
          center - r - 0.081,
          center + r + 0.081,
          by - 0.09,
          by - 0.012,
          -0.032,
          0.077,
          color.sill,
        );
      for (const x of [center - r * 0.5, center + r * 0.5])
        fbox(
          out,
          'wood',
          F,
          x - 0.016,
          x + 0.016,
          by + 0.016,
          spring + 0.27 * r,
          inset + 0.01,
          inset + 0.04,
          color.timber,
        );
    }
    start = center + r;
  }
  flat(out, F, surface, start, F.length, lower, cap, 0, wall);
}
function bricks(out, F, stage, index, ranges) {
  if (stage < 2) return;
  const count = stage === 2 ? 23 : 48;
  for (const [j, [y0, y1]] of ranges.entries()) {
    for (let k = 0; k < count; k++) {
      const seed = 31 * k + 253 * j + 97 * index;
      const f = ((Math.imul(seed + 13, 0x26f1ab) >>> 12) % 65521) / 65521;
      const a = 0.11 + f * (F.length - 0.56);
      const h = mix(y0, y1, ((Math.imul(seed + 19, 0x725ab1) >>> 10) % 65419) / 65419);
      const width = 0.055 + 0.21 * ((seed % 37) / 37);
      flat(
        out,
        F,
        'masonry',
        a,
        a + width,
        h,
        h + 0.052 + 0.044 * (k % 3),
        0.009,
        tinted(color.mottled, seed, 0.16),
      );
    }
  }
}
function facade(out, F, stage, index) {
  const w = F.length,
    paint = tinted(color.brick, index * 419, 0.052);
  flat(out, F, 'stone', 0, w, base, 0.84, 0, tinted(color.stone, index * 27));
  flat(out, F, 'masonry', 0, w, 0.84, 3.15, 0, tinted(color.baseBrick, index * 63));
  if (stage) {
    const center = w * (index % 2 === 0 ? 0.36 : 0.56),
      half = 0.38,
      low = 3.15,
      high = 5.17;
    flat(out, F, 'masonry', 0, center - half, low, high, 0, color.baseBrick);
    flat(out, F, 'masonry', center + half, w, low, high, 0, color.baseBrick);
    fbox(out, 'recess', F, center - half, center + half, low, high, -0.38, -0.33, color.dark, {
      bottom: true,
    });
    fbox(out, 'trim', F, center - half - 0.075, center - half, low, high, -0.39, 0.051, color.sill);
    fbox(out, 'trim', F, center + half, center + half + 0.075, low, high, -0.39, 0.051, color.sill);
    fbox(
      out,
      'trim',
      F,
      center - half - 0.075,
      center + half + 0.075,
      high,
      high + 0.087,
      -0.39,
      0.052,
      color.sill,
    );
    fbox(
      out,
      'trim',
      F,
      center - half - 0.075,
      center + half + 0.075,
      low - 0.083,
      low,
      -0.39,
      0.052,
      color.sill,
    );
  } else flat(out, F, 'masonry', 0, w, 3.15, 5.17, 0, color.baseBrick);
  flat(out, F, 'masonry', 0, w, 5.17, 6.86, 0, tinted(color.baseBrick, index * 77));
  flat(out, F, 'stone', 0, w, 6.86, 7.63, 0, tinted(color.stone, index * 91));
  archBand(
    out,
    F,
    stage,
    index,
    0,
    7.63,
    8.42,
    9.54,
    [
      [0.28, 0.63, 0.77],
      [0.72, 0.64, 0.8],
    ],
    'stone',
    tinted(color.stone, index * 111),
  );
  flat(out, F, 'stone', 0, w, 9.54, 10.34, 0, tinted(color.stone, index * 131));
  flat(out, F, 'masonry', 0, w, 10.34, 13.29, 0, paint);
  archBand(
    out,
    F,
    stage,
    index,
    1,
    13.29,
    14.46,
    15.31,
    [
      [0.31, 0.4, 0],
      [0.68, 0.39, 0],
    ],
    'masonry',
    paint,
  );
  flat(out, F, 'masonry', 0, w, 15.31, 16.26, 0, paint);
  archBand(
    out,
    F,
    stage,
    index,
    2,
    16.26,
    17.29,
    18.15,
    [
      [0.31, 0.39, 0],
      [0.68, 0.39, 0],
    ],
    'masonry',
    paint,
  );
  flat(out, F, 'masonry', 0, w, 18.15, 19.73, 0, paint);
  fbox(out, 'masonry', F, 0, w, 19.72, 20.07, -0.13, 0.092, tinted(color.old, index * 225));
  flat(out, F, 'masonry', 0, w, 20.07, 23.3, 0, tinted(color.brick, index * 255, 0.07));
  if (stage >= 1) {
    for (let i = 1; i <= 7; i++) {
      const x = (w * i) / 8 + 0.032 * (i % 2);
      flat(
        out,
        F,
        'recess',
        x - 0.05,
        x + 0.05,
        5.83 + 0.065 * (i % 3),
        6.05 + 0.088 * (i % 3),
        0.015,
        tinted(color.dark, 17 * i + 91 * index),
      );
    }
    fbox(out, 'masonry', F, 0, w, 19.65, 19.81, -0.135, 0.097, tinted(color.old, 113 * index));
  }
  if (stage >= 2) {
    for (let i = 0; i < 15; i++) {
      const x = ((i + 0.5) * w) / 15;
      fbox(
        out,
        'masonry',
        F,
        x - 0.082,
        x + 0.082,
        19.43,
        19.67,
        -0.022,
        0.115,
        tinted(color.old, 319 * index + 31 * i),
      );
    }
    for (const a of [
      [0.05, 0.82, 1.83, 5.8],
      [w - 0.61, w - 0.065, 0.79, 2.23],
      [w * 0.57, w * 0.87, 9.9, 10.77],
      [0.051, w * 0.12, 10.01, 10.74],
    ]) {
      const [x0, x1, y0, y1] = a;
      flat(out, F, 'stone', x0, x1, y0, y1, 0.009, tinted(color.sill, index * 132 + y1 * 17, 0.11));
    }
  }
  bricks(out, F, stage, index, [
    [0.98, 3.07],
    [5.31, 6.77],
    [10.79, 13.2],
    [18.24, 19.55],
    [20.17, 23.04],
  ]);
}
function merlon(out, F, stage, index, j, a, b) {
  const low = 23.38,
    sill = 24.41 + 0.08 * ((index + j) % 3),
    shoulder = 25.82 + 0.05 * ((index + j + 1) % 4);
  const wide = b - a;
  const edge = [
    [a, low],
    [b, low],
    [b, shoulder],
    [b - wide * 0.12, shoulder + 0.02],
    [(a + b) / 2, sill],
    [a + wide * 0.12, shoulder + 0.03],
    [a, shoulder],
  ];
  const front = 0.043,
    back = -0.41;
  const P = (p, d) => F.P(...p, d);
  const tint = tinted(color.old, index * 385 + j * 789, 0.078);
  const E = edge.map((p) => P(p, front)),
    I = edge.map((p) => P(p, back));
  for (const [points, flip] of [
    [E, false],
    [I, true],
  ]) {
    const k = F.P((a + b) / 2, sill, flip ? back : front);
    const parts = [
      [points[0], points[1], points[4]],
      [points[1], points[2], points[3], k],
      [points[0], k, points[5], points[6]],
    ];
    for (const p of parts) fan(out, 'masonry', flip ? p.toReversed() : p, tint);
  }
  for (let i = 1; i <= 6; i++)
    quad4(
      out,
      'masonry',
      I[i - 1],
      I[i],
      E[i],
      E[i - 1],
      tinted(color.brick, 157 * index + 39 * j + i),
    );
  if (stage >= 2)
    flat(
      out,
      F,
      'masonry',
      a + 0.05,
      b - 0.05,
      22.45,
      22.61,
      0.055,
      tinted(color.mottled, j * 37 + index * 11),
    );
}
function build(out, stage) {
  const bind = (method) => (component, ref, points, normal, uv, tint) =>
    out[method](component, ref, points.map(point), point(normal), uv, tint);
  const target = {
    addTriangle: bind('addTriangle'),
    addQuad: bind('addQuad'),
    addConvexPolygon: bind('addConvexPolygon'),
  };
  horizontal(target, 23.29, 'stone', color.terrace);
  for (const [i, F] of faces.entries()) {
    facade(target, F, stage, i);
    fbox(target, 'masonry', F, 0, F.length, 23.16, 23.42, -0.42, 0.123, tinted(color.old, 419 * i));
    const n = F.length > 7.5 ? 5 : 4;
    const span = F.length / n;
    for (let j = 0; j < n; j++) {
      const a = j === 0 ? 0.005 : (j + 0.17) * span,
        b = j === n - 1 ? F.length - 0.005 : (j + 0.69) * span;
      merlon(target, F, stage, i, j, a, b);
    }
  }
  if (stage >= 2) {
    abox(target, 'stone', [-1.21, 23.25, -0.72], [0.85, 23.45, 0.66], color.terrace, {
      bottom: false,
    });
  }
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
