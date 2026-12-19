import {
  abox,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'brick_flemish', roughness: 0.96 },
  paving: { slot: 'foundation', graph: 'brick', roughness: 0.96 },
  lime: { slot: 'trim', graph: 'plaster_lime', roughness: 0.88 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.81 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.94 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.68 },
};
const C = {
  wall: rgb('9b5e45'),
  shade: rgb('82523e'),
  brickWalk: rgb('a77b61'),
  lime: rgb('e2d8bf'),
  white: rgb('e9e4d7'),
  gray: rgb('b9b2a0'),
  slate: rgb('676d6b'),
  metal: rgb('9da19a'),
  glass: rgb('526069'),
  green: rgb('35413a'),
  door: rgb('694737'),
};
const { u, v } = site.axes;
const { zNorth, zSouth, northFloor, southFloor } = site.join;
const gradeSlope = (southFloor - northFloor) / (zSouth - zNorth);
const toWorld = ([x, y, z]) => [
  x * u[0] + z * v[0],
  y + gradeSlope * (z - zNorth) + northFloor,
  x * u[1] + z * v[1],
];
const normal = ([x, y, z]) => {
  const depth = z - gradeSlope * y,
    length = Math.hypot(x, y, depth);
  return [(x * u[0] + depth * v[0]) / length, y / length, (x * u[1] + depth * v[1]) / length];
};
const orient = (out) => ({
  addQuad(slot, mode, p, n, uv, c) {
    out.addQuad(slot, mode, p.map(toWorld), normal(n), uv, c);
  },
  addTriangle(slot, mode, p, n, uv, c) {
    out.addTriangle(slot, mode, p.map(toWorld), normal(n), uv, c);
  },
});
const bottom = -0.41,
  eave = 3.31,
  ridge = 5.42;
const [northWest, southWest, southEast, northEast] = [
  [-3.317, -15.04],
  [-2.713, 15.2687],
  [3.1758, 15.3511],
  [2.8518, zNorth],
];
const roofEdge = [
  [2.8518, zNorth],
  [3.1823, zSouth],
  [4.975, zSouth],
  [4.6511, zNorth],
];
const canopyDepth = 3.236;

function strip(out, slot, F, a, b, y, h, d, c) {
  if (b - a <= 0.002 || h - y <= 0.002) return;
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, h, d), F.P(a, h, d), c);
}

function window(out, F, l, r, y, h, d, detail) {
  out.addQuad(
    'glass',
    'metric:uv',
    [F.P(l, y, d), F.P(r, y, d), F.P(r, h, d), F.P(l, h, d)],
    [F.normal[0], 0, F.normal[1]],
    [
      [0.12, 0.15],
      [0.88, 0.15],
      [0.88, 0.85],
      [0.12, 0.85],
    ],
    C.glass,
  );
  if (!detail) return;
  const trim = (a, b, y, h) => strip(out, 'lime', F, a, b, y, h, d + 0.031, C.white);
  trim(l - 0.023, l + 0.047, y, h);
  trim(r - 0.047, r + 0.022, y, h);
  trim(l - 0.021, r + 0.022, y, y + 0.041);
  trim(l - 0.023, r + 0.023, h - 0.043, h + 0.022);
  const n = detail > 1 ? 6 : 3,
    m = (l + r) / 2;
  trim(m - 0.019, m + 0.019, y + 0.04, h - 0.04);
  for (let i = 1; i < n; i++) {
    const b = y + ((h - y) * i) / n;
    trim(l + 0.043, r - 0.043, b - 0.015, b + 0.015);
  }
  fbox(out, 'lime', F, l - 0.091, r + 0.091, y - 0.067, y + 0.023, d, 0.067, C.gray);
  if (detail > 1)
    for (const [a, b] of [
      [l - 0.409, l - 0.043],
      [r + 0.043, r + 0.409],
    ]) {
      fbox(out, 'wood', F, a, b, y + 0.014, h - 0.011, 0.003, 0.04, C.green);
      if (detail > 2)
        for (let j = 1; j < 8; j++) {
          const y0 = y + ((h - y) * j) / 9;
          strip(out, 'wood', F, a + 0.035, b - 0.034, y0, y0 + 0.018, 0.041, rgb('425049'));
        }
    }
}

function door(out, F, l, r, y, h, d, detail) {
  strip(out, 'wood', F, l, r, y, h, d, C.door);
  if (!detail) return;
  fbox(out, 'lime', F, l - 0.059, l + 0.03, y, h, -0.093, 0.036, C.white);
  fbox(out, 'lime', F, r - 0.03, r + 0.059, y, h, -0.093, 0.036, C.white);
  fbox(out, 'lime', F, l - 0.059, r + 0.059, h, h + 0.072, -0.092, 0.052, C.white);
  fbox(out, 'paving', F, l - 0.015, r + 0.015, y - 0.112, y, -0.08, 0.196, C.brickWalk);
  if (detail > 1)
    for (const [a, b] of [
      [l + 0.116, (l + r) / 2 - 0.046],
      [(l + r) / 2 + 0.046, r - 0.116],
    ]) {
      for (let i = 0; i < 3; i++)
        strip(
          out,
          'wood',
          F,
          a,
          b,
          y + 0.26 + i * 0.47,
          y + 0.64 + i * 0.47,
          d + 0.018,
          rgb('553c32'),
        );
    }
}

function row(out, A, B, rooms, lower, top, detail, front) {
  const F = wallFace(A, B);
  if (detail === 0) {
    strip(out, 'wall', F, 0, F.length, lower, top, 0, C.wall);
    return;
  }
  const bays = [];
  for (let i = 0; i < rooms; i++) {
    const width = F.length / rooms;
    if (front) bays.push({ u: width * (i + 0.245), w: 0.88, y: 0.12, h: 2.22, door: true });
    bays.push({
      u: width * (i + (front ? 0.715 : 0.5)),
      w: front ? 1.08 : 0.78,
      y: front ? 0.64 : 0.8,
      h: front ? 2.22 : 2.15,
      door: false,
    });
  }
  let a = 0;
  for (const b of bays) {
    const l = b.u - b.w / 2,
      r = b.u + b.w / 2,
      d = detail > 1 ? -0.132 : -0.02;
    strip(out, 'wall', F, a, l, lower, top, 0, C.wall);
    strip(out, 'wall', F, l, r, lower, b.y, 0, C.wall);
    strip(out, 'wall', F, l, r, b.h, top, 0, C.wall);
    if (detail > 1) {
      quad4(out, 'wall', F.P(l, b.y, d), F.P(l, b.h, d), F.P(l, b.h, 0), F.P(l, b.y, 0), C.shade);
      quad4(out, 'wall', F.P(r, b.y, 0), F.P(r, b.h, 0), F.P(r, b.h, d), F.P(r, b.y, d), C.shade);
    }
    if (b.door) door(out, F, l, r, b.y, b.h, d, detail);
    else window(out, F, l, r, b.y, b.h, d, detail);
    a = r;
  }
  strip(out, 'wall', F, a, F.length, lower, top, 0, C.wall);
}

function rooms(out, detail) {
  row(out, southEast, northEast, 9, bottom, eave, detail, true);
  row(out, northWest, southWest, 9, bottom, eave, detail === 1 ? 0 : detail, false);
  const northMid = (northWest[0] + northEast[0]) / 2,
    southMid = (southWest[0] + southEast[0]) / 2;
  const p = ([x, z], y) => [x, y, z];
  for (const [A, B, mid] of [
    [northEast, northWest, northMid],
    [southWest, southEast, southMid],
  ]) {
    const F = wallFace(A, B);
    strip(out, 'wall', F, 0, F.length, bottom, eave, 0, C.wall);
    tri(out, 'wall', p(A, eave), p(B, eave), [mid, ridge, (A[1] + B[1]) / 2], C.wall);
  }
  const pN = [northMid, ridge, (northEast[1] + northWest[1]) / 2],
    pS = [southMid, ridge, (southEast[1] + southWest[1]) / 2];
  quad4(out, 'slate', p(northWest, eave), p(southWest, eave), pS, pN, C.slate);
  quad4(out, 'slate', p(northEast, eave), pN, pS, p(southEast, eave), C.slate);
  for (const q of [1, 3, 5, 7]) {
    const z = northWest[1] + ((southWest[1] - northWest[1]) * q) / 9;
    const x = northMid + ((southMid - northMid) * q) / 9;
    abox(
      out,
      'wall',
      [x - 0.321, ridge - 0.25, z - 0.341],
      [x + 0.32, ridge + 0.95, z + 0.34],
      C.wall,
      { bottom: false },
    );
    if (detail > 0)
      abox(
        out,
        'wall',
        [x - 0.375, ridge + 0.82, z - 0.382],
        [x + 0.376, ridge + 0.96, z + 0.38],
        C.shade,
        { bottom: false },
      );
  }
}

function canopySurface(out, slot, corners, y0, y1, color) {
  for (let i = 0; i < corners.length; i++) {
    const F = wallFace(corners[i], corners[(i + 1) % corners.length]);
    strip(out, slot, F, 0, F.length, y0, y1, 0, color);
  }
  const [a, b, c, d] = corners.map(([x, z]) => [x, y1, z]);
  quad4(out, slot, a, b, c, d, color);
  quad4(out, slot, ...[d, c, b, a].map(([x, _, z]) => [x, y0, z]), color);
}

function baluster(out, F, a, b, y, h, w = 0.024) {
  const dx = b - a,
    dy = h - y,
    length = Math.hypot(dx, dy),
    u = (dy * w) / length,
    v = (-dx * w) / length;
  for (const [depth, reverse, tint] of [
    [0.015, false, C.white],
    [-0.028, true, C.lime],
  ]) {
    const q = [
      F.P(a - u, y - v, depth),
      F.P(b - u, h - v, depth),
      F.P(b + u, h + v, depth),
      F.P(a + u, y + v, depth),
    ];
    quad4(out, 'lime', ...(reverse ? q.reverse() : q), tint);
  }
}

function canopy(out, detail) {
  canopySurface(out, 'paving', roofEdge, -0.25, 0.001, C.brickWalk);
  canopySurface(out, 'lime', roofEdge, 2.845, canopyDepth, C.lime);
  const street = wallFace(roofEdge[2], roofEdge[3]);
  fbox(out, 'lime', street, -0.032, street.length + 0.032, 3.053, 3.22, -0.064, 0.121, C.white);
  if (detail > 0)
    fbox(out, 'lime', street, -0.018, street.length + 0.028, 2.935, 3.027, -0.025, 0.087, C.lime);
  for (let i = 0; i <= 18; i++) {
    const t = 0.022 + (0.947 * i) / 18,
      z = zNorth + (zSouth - zNorth) * t,
      x = 4.6511 + 0.324 * t - 0.237;
    const profile =
      detail === 0
        ? [
            [0.002, 0.215],
            [2.845, 0.202],
          ]
        : detail === 1
          ? [
              [0.002, 0.241],
              [0.11, 0.211],
              [2.74, 0.178],
              [2.845, 0.24],
            ]
          : [
              [0.002, 0.248],
              [0.075, 0.248],
              [0.113, 0.216],
              [0.188, 0.204],
              [1.39, 0.219],
              [2.704, 0.174],
              [2.766, 0.204],
              [2.831, 0.239],
              [2.845, 0.241],
            ];
    lathe(
      out,
      'lime',
      [x, z],
      profile.map(([y, r]) => [y, r, r]),
      [5, 7, 10, 16][detail],
      C.lime,
      { capTop: false },
    );
  }
  for (const [h, d, r] of [
    [canopyDepth + 0.036, 0.059, 0.067],
    [canopyDepth + 0.845, 0.081, 0.08],
  ]) {
    fbox(out, 'lime', street, 0, street.length, h, h + r, -d, d, C.white);
  }
  const groups = 9;
  for (let i = 0; i <= groups; i++) {
    const at = (i * street.length) / groups;
    fbox(
      out,
      'lime',
      street,
      Math.max(0, at - 0.085),
      Math.min(street.length, at + 0.085),
      canopyDepth + 0.01,
      canopyDepth + 0.924,
      -0.071,
      0.09,
      C.white,
    );
  }
  if (detail === 0) return;
  for (let i = 0; i < groups; i++) {
    const a = (street.length * i) / groups + 0.093,
      b = (street.length * (i + 1)) / groups - 0.093,
      c = (a + b) / 2;
    const low = canopyDepth + 0.107,
      high = canopyDepth + 0.846,
      mid = (low + high) / 2;
    baluster(out, street, a, b, low, high);
    baluster(out, street, a, b, high, low);
    if (detail > 1)
      for (const x of [a, b]) {
        baluster(out, street, x, c, mid, low, 0.018);
        baluster(out, street, x, c, mid, high, 0.018);
      }
  }
}

function build(target, detail) {
  const out = orient(target);
  rooms(out, detail);
  canopy(out, detail);
}
export const buildSkyline = outward(function buildSkyline(out) {
  build(out, 0);
});
export const buildDistrict = outward(function buildDistrict(out) {
  build(out, 1);
});
export const buildStreet = outward(function buildStreet(out) {
  build(out, 2);
});
export const buildCloseup = outward(function buildCloseup(out) {
  build(out, 3);
});
export const buildMaster = outward(function buildMaster(out) {
  buildCloseup(out);
});
