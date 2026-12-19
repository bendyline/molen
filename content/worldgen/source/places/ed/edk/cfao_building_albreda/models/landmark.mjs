import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  quad4,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  masonry: { slot: 'wall', graph: 'stone_drywall', roughness: 0.94 },
  brick: { slot: 'trim', graph: 'brick_flemish', roughness: 0.94 },
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.84 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.89 },
  footing: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.95 },
};
const mainStone = [0.581, 0.532, 0.469],
  wingStone = [0.559, 0.54, 0.495],
  redBrick = [0.481, 0.304, 0.213];
const white = [0.817, 0.775, 0.674],
  wornRender = [0.653, 0.61, 0.552],
  dark = [0.133, 0.097, 0.077];
const shutters = [0.274, 0.12, 0.1],
  wood = [0.371, 0.212, 0.158],
  tile = [0.666, 0.364, 0.238];
const footing = [0.502, 0.459, 0.397],
  worn = [0.608, 0.551, 0.477];
const { wide, mainWidth, deep, rearWidth, rearDepth } = site.dimensions;
const { base, u, v } = site.frame;
const xz = (x, z) => [base[0] + x * u[0] + z * v[0], base[1] + x * u[1] + z * v[1]];
const p = (x, y, z) => {
  const [a, b] = xz(x, z);
  return [a, y, b];
};
const facade = (a, z, b, q) => wallFace(xz(a, z), xz(b, q));
const main = facade(0, 0, mainWidth, 0);
const shade = (color, a) => color.map((n) => n * a);
const mix = (a, b, t) => a + (b - a) * t;
const mold = (i) => ((i * 59 + (i % 7) * 31 + 9) % 131) / 130;

function panel(out, mat, F, a, b, y, Y, z, tint) {
  quad4(out, mat, F.P(a, y, z), F.P(b, y, z), F.P(b, Y, z), F.P(a, Y, z), tint);
}

function archShape(a, height, n) {
  const spring = height - a * 0.61;
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = (Math.PI * i) / n;
    return [a * Math.cos(t), spring + (height - spring) * Math.sin(t)];
  }).reverse();
}

function curvedOpening(out, F, entry, detail) {
  const { x, w, h } = entry,
    half = w * 0.5;
  const [a, b] = [x - half, x + half];
  const depth = 0.36;
  const head = archShape(half, h, [4, 7, 12, 16][detail]).map(([u, y]) => [x + u, y]);
  const ring = [[a, 0.065], [b, 0.065], ...head.slice().reverse()];
  const top = 2.99;
  const f = (u, y, d = 0) => F.P(u, y, d);
  for (let i = 1; i < head.length; i++) {
    const [u, y] = head[i - 1],
      [v, Y] = head[i];
    quad4(out, 'masonry', f(u, y), f(v, Y), f(v, top), f(u, top), shade(mainStone, 0.965));
    if (detail >= 1) {
      const left = F.P(u, y, -depth),
        right = F.P(v, Y, -depth);
      quad4(
        out,
        'masonry',
        f(v, Y, -depth),
        f(u, y, -depth),
        f(u, top, -depth),
        f(v, top, -depth),
        shade(mainStone, 0.77),
      );
      const innerU = x + (u - x) * 1.14,
        innerV = x + (v - x) * 1.14;
      quad4(
        out,
        'brick',
        f(u, y, 0.02),
        f(v, Y, 0.02),
        f(innerV, Y + 0.088, 0.024),
        f(innerU, y + 0.088, 0.024),
        shade(redBrick, 0.93 + 0.17 * mold(i)),
      );
      if (detail >= 2) {
        quad4(
          out,
          'brick',
          f(innerU, y + 0.088, 0),
          f(innerV, Y + 0.088, 0),
          f(innerV, Y + 0.088, 0.024),
          f(innerU, y + 0.088, 0.024),
          shade(redBrick, 1.06),
        );
      }
    }
  }
  for (const [i, [u, y]] of ring.entries()) {
    const [v, Y] = ring[(i + 1) % ring.length];
    quad4(
      out,
      'brick',
      f(u, y),
      f(v, Y),
      f(v, Y, -depth),
      f(u, y, -depth),
      shade(redBrick, 0.79 + 0.17 * mold(i + 69)),
    );
  }
  if (entry.closed) {
    const core = f(x, 1.31, -0.1);
    for (const [i, node] of ring.entries())
      tri(out, 'wood', core, f(...node, -0.1), f(...ring[(i + 1) % ring.length], -0.1), shutters);
    if (detail >= 2) {
      panel(out, 'wood', F, x - 0.02, x + 0.02, 0.09, 2.42, -0.082, shade(wood, 0.75));
      for (const y of [0.6, 1.68])
        fbox(
          out,
          'wood',
          F,
          a + 0.11,
          b - 0.11,
          y,
          y + 0.062,
          -0.085,
          -0.043,
          shade(shutters, 0.81),
        );
    }
  }
}

const arches = [
  { x: 0.98, w: 1.32, h: 2.6 },
  { x: 2.52, w: 1.33, h: 2.57 },
  { x: 5.38, w: 1.38, h: 2.64 },
  { x: 6.94, w: 1.36, h: 2.67 },
  { x: 8.47, w: 1.28, h: 2.61 },
  { x: 10.39, w: 1.5, h: 2.71 },
  { x: 12.56, w: 1.33, h: 2.72, closed: true },
];

function chippedRender(out, F, a, b, top, detail, seed) {
  const y = 0.033;
  const profile = [
    [a, y],
    [b, y],
    [b, top * 0.47],
    [mix(a, b, 0.78), top * 0.72],
    [mix(a, b, 0.54), top * 0.62],
    [mix(a, b, 0.37), top],
    [a, top * 0.86],
  ];
  const c = F.P((a + b) * 0.5, top * 0.37, 0.025);
  for (const [i, pt] of profile.entries()) {
    const next = profile[(i + 1) % profile.length];
    tri(
      out,
      'lime',
      c,
      F.P(...pt, 0.026),
      F.P(...next, 0.026),
      shade(wornRender, 0.94 + 0.113 * mold(seed + i)),
    );
  }
  if (detail >= 2) {
    panel(out, 'lime', F, a + 0.016, b - 0.021, 0.035, 0.32, 0.03, shade(white, 0.89));
  }
}

function window(out, F, x, y, w, h, detail, style = 'upper') {
  const a = x - w * 0.5,
    b = x + w * 0.5;
  panel(out, 'wood', F, a, b, y, y + h, 0.012, style === 'door' ? shade(shutters, 0.9) : shutters);
  if (detail === 0) return;
  fbox(out, 'brick', F, a - 0.052, b + 0.052, y + h, y + h + 0.105, 0.0, 0.036, redBrick);
  fbox(out, 'footing', F, a - 0.064, b + 0.064, y - 0.044, y, 0.0, 0.083, worn);
  for (const edge of [a, b - 0.037])
    fbox(out, 'wood', F, edge, edge + 0.037, y, y + h, 0.015, 0.048, shade(wood, 0.92));
  if (detail >= 2) {
    for (const u of [x - w * 0.22, x, x + w * 0.22])
      panel(
        out,
        'wood',
        F,
        u - 0.011,
        u + 0.01,
        y + 0.017,
        y + h - 0.013,
        0.028,
        shade(shutters, 0.76),
      );
    for (const ty of [0.2, 0.77])
      panel(out, 'wood', F, a, b, y + h * ty, y + h * ty + 0.033, 0.036, shade(shutters, 1.14));
  }
}

function riverArcade(out, detail) {
  let prev = 0;
  for (const arch of arches) {
    const a = arch.x - arch.w * 0.5,
      b = arch.x + arch.w * 0.5;
    panel(
      out,
      'masonry',
      main,
      prev,
      a,
      0.01,
      2.99,
      0,
      shade(mainStone, 0.94 + 0.12 * mold(21 + arch.x)),
    );
    const back = facade(a, -0.36, prev, -0.36);
    panel(out, 'masonry', back, 0, back.length, 0.01, 2.99, 0, shade(mainStone, 0.76));
    curvedOpening(out, main, arch, detail);
    prev = b;
  }
  panel(out, 'masonry', main, prev, mainWidth, 0.01, 2.99, 0, mainStone);
  const rearBridge = facade(mainWidth, -0.36, prev, -0.36);
  panel(out, 'masonry', rearBridge, 0, rearBridge.length, 0.01, 2.99, 0, shade(mainStone, 0.77));
  panel(out, 'masonry', main, 0, mainWidth, 2.99, 5.13, 0, mainStone);
  for (const x of [1.21, 2.55, 5.44, 6.92, 8.41, 10.56, 12.61])
    window(out, main, x, 3.99, x > 10 ? 0.55 : 0.48, x > 10 ? 1.08 : 0.87, detail);
  fbox(out, 'brick', main, 0, mainWidth, 2.986, 3.071, -0.017, 0.062, redBrick);
  fbox(out, 'masonry', main, 0, mainWidth, 3.421, 3.477, -0.017, 0.023, shade(mainStone, 0.91));
  if (detail >= 1) {
    for (const [i, [a, b, t]] of [
      [0.02, 0.46, 1.42],
      [1.62, 1.82, 1.02],
      [3.21, 4.35, 1.87],
      [9.12, 9.64, 0.91],
      [11.3, 11.89, 1.42],
    ].entries())
      chippedRender(out, main, a, b, t, detail, i * 11);
  }
  const interior = facade(0, -2.82, mainWidth, -2.82);
  panel(out, 'lime', interior, 0, mainWidth, 0, 3.04, 0, shade(wornRender, 0.52));
  for (const x of [1.32, 5.51, 8.79, 11.52])
    window(out, interior, x, 0.036, 0.72, 2.33, detail, 'door');

  quad4(
    out,
    'wood',
    p(0, 2.97, -2.82),
    p(mainWidth, 2.97, -2.82),
    p(mainWidth, 2.97, -0.25),
    p(0, 2.97, -0.25),
    shade(wood, 0.69),
  );
  if (detail >= 2)
    for (let i = 1; i <= 12; i++) {
      const x = (i * mainWidth) / 13;
      fbox(out, 'wood', main, x - 0.061, x + 0.061, 2.88, 2.995, -2.82, -0.36, shade(wood, 0.85));
    }
}

function sideAndWings(out, detail) {
  const wall = (F, top, windows, color) => {
    panel(out, 'masonry', F, 0, F.length, 0, top, 0, color);
    for (const [x, y, w, h, d] of windows) window(out, F, x * F.length, y, w, h, detail, d);
  };
  wall(
    facade(0, -deep, 0, 0),
    5.13,
    [
      [0.22, 3.86, 0.51, 1.04],
      [0.54, 3.86, 0.51, 1.04],
      [0.78, 3.86, 0.51, 1.04],
      [0.51, 0.12, 0.77, 2.3, 'door'],
    ],
    mainStone,
  );
  wall(
    facade(mainWidth, 0, mainWidth, -deep),
    5.13,
    [
      [0.3, 3.92, 0.48, 0.98],
      [0.67, 3.9, 0.49, 0.98],
    ],
    mainStone,
  );
  wall(
    facade(mainWidth, -deep, 0, -deep),
    5.13,
    [
      [0.22, 3.7, 0.61, 1.1],
      [0.46, 3.84, 0.52, 1.1],
      [0.8, 3.77, 0.52, 1.14],
    ],
    shade(mainStone, 0.92),
  );
  const wing = facade(mainWidth, 0, wide, 0);
  wall(
    wing,
    3.02,
    [
      [0.2, 1.02, 0.91, 0.96],
      [0.49, 0.083, 0.88, 1.94, 'door'],
      [0.79, 1.03, 0.91, 0.95],
    ],
    wingStone,
  );
  wall(
    facade(wide, 0, wide, -deep),
    3.02,
    [
      [0.23, 1.1, 0.65, 0.87],
      [0.67, 1.1, 0.77, 0.89],
    ],
    wingStone,
  );
  wall(
    facade(wide, -deep, mainWidth, -deep),
    3.02,
    [[0.56, 1.04, 0.75, 1.03]],
    shade(wingStone, 0.95),
  );
  wall(facade(0, -rearDepth, 0, -deep), 3.18, [[0.52, 1.13, 0.77, 0.7]], mainStone);
  wall(
    facade(rearWidth, -deep, rearWidth, -rearDepth),
    3.18,
    [
      [0.35, 1.01, 0.71, 0.81],
      [0.7, 1.01, 0.71, 0.81],
    ],
    wingStone,
  );
  wall(
    facade(rearWidth, -rearDepth, 0, -rearDepth),
    3.18,
    [
      [0.28, 0.04, 0.98, 2.16, 'door'],
      [0.63, 1.17, 0.82, 0.83],
    ],
    wingStone,
  );
}

function hip(out, x0, x1, z0, z1, eave, ridgeY, detail, kind) {
  const dz = z1 - z0,
    dx = x1 - x0;
  const short = Math.min(dz, dx),
    shift = short * 0.37;
  const [a, b, c, d] = [p(x0, eave, z1), p(x1, eave, z1), p(x1, eave, z0), p(x0, eave, z0)];
  const midZ = (z0 + z1) * 0.5,
    midX = (x0 + x1) * 0.5;
  const r0 = dx >= dz ? p(x0 + shift, ridgeY, midZ) : p(midX, ridgeY, z1 - shift);
  const r1 = dx >= dz ? p(x1 - shift, ridgeY, midZ) : p(midX, ridgeY, z0 + shift);
  const slopes =
    dx >= dz
      ? [
          [a, b, r1, r0],
          [d, r0, r1, c],
          [a, r0, d],
          [b, c, r1],
        ]
      : [
          [a, b, r0],
          [d, r1, c],
          [a, r0, r1, d],
          [b, c, r1, r0],
        ];
  for (const [i, r] of slopes.entries()) {
    const P = normalFor(r[0], r[1], r[2])[1] > 0 ? r : [...r].reverse();
    const fall = shade(tile, 0.92 + 0.065 * i + kind * 0.04);
    if (P.length === 3) tri(out, 'tile', ...P, fall);
    else quad4(out, 'tile', ...P, fall);
  }
  for (const F of [
    facade(x0, z1, x1, z1),
    facade(x1, z1, x1, z0),
    facade(x1, z0, x0, z0),
    facade(x0, z0, x0, z1),
  ]) {
    fbox(out, 'wood', F, 0, F.length, eave - 0.109, eave + 0.002, -0.27, 0.021, shade(wood, 0.87));
  }
  if (detail >= 1) {
    tube(out, 'tile', r0, r1, 0.069, shade(tile, 1.11), detail === 1 ? 5 : 7);
    const ridges =
      dx >= dz
        ? [
            [a, r0],
            [d, r0],
            [b, r1],
            [c, r1],
          ]
        : [
            [a, r0],
            [b, r0],
            [c, r1],
            [d, r1],
          ];
    if (detail >= 2)
      for (const [A, B] of ridges) tube(out, 'tile', A, B, 0.058, shade(tile, 1.05), 7);
  }
}

function buttress(out, x, detail) {
  const b = 0.26,
    t = 0.185,
    y = 2.81;
  const a = [
    p(x - b, 0.025, 0.72),
    p(x + b, 0.025, 0.72),
    p(x + b, 0.025, -0.049),
    p(x - b, 0.025, -0.049),
  ];
  const c = [p(x - t, y, 0.067), p(x + t, y, 0.067), p(x + t, y, -0.052), p(x - t, y, -0.052)];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, 'lime', a[i], a[j], c[j], c[i], shade(white, 0.94 + 0.13 * mold(i + 36)));
  }
  quad4(out, 'footing', c[0], c[1], c[2], c[3], worn);
  if (detail >= 2) {
    const q = (left, alpha) => p(x + (left ? -0.16 : 0.14), alpha * y, mix(0.733, 0.073, alpha));
    tri(out, 'lime', q(true, 0.07), q(false, 0.18), q(false, 0.43), shade(wornRender, 0.92));
    tri(out, 'lime', q(true, 0.58), q(false, 0.69), q(false, 0.87), shade(wornRender, 1.01));
  }
}

function foundation(out, detail) {
  fbox(out, 'footing', main, 0, wide, -1.64, 0.049, -deep, 0.037, footing);
  const extra = facade(0, -deep, rearWidth, -deep);
  fbox(out, 'footing', extra, 0, extra.length, -1.64, 0.044, -rearDepth + deep, 0, footing);
  if (detail >= 1) {
    fbox(out, 'footing', main, 0.01, mainWidth, -0.27, 0.071, -0.051, 0.2, worn);
    for (const [x, w] of [
      [10.1, 0.68],
      [12.09, 0.66],
    ])
      fbox(out, 'footing', main, x - w * 0.5, x + w * 0.5, -0.3, 0.061, -0.05, 0.83, footing);
  }
}

function build(out, detail) {
  foundation(out, detail);
  riverArcade(out, detail);
  sideAndWings(out, detail);
  hip(out, -0.48, mainWidth + 0.43, -deep - 0.43, 0.5, 5.17, 7.3, detail, 0);
  hip(out, mainWidth - 0.15, wide + 0.38, -deep - 0.38, 0.36, 3.07, 4.12, detail, 1);
  hip(out, -0.35, rearWidth + 0.24, -rearDepth - 0.35, -deep + 0.26, 3.23, 4.29, detail, 0);
  for (const x of [10.11, 12.1]) buttress(out, x, detail);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
