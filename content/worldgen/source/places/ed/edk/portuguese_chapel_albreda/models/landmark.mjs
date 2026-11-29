import { createRequire } from 'node:module';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  quad4,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.98 },
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.98 },
  brick: { slot: 'trim', graph: 'brick_flemish', roughness: 0.96 },
  cap: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.98 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.81, metalness: 0.36 },
};
const gray = [0.451, 0.366, 0.291],
  brown = [0.541, 0.431, 0.334],
  stone = [0.575, 0.478, 0.365];
const lime = [0.714, 0.651, 0.526],
  brick = [0.487, 0.296, 0.22],
  iron = [0.232, 0.188, 0.148];
const { u, v } = site.frame;
const { length, width, center, wall } = site.plan;
const { eave, gable, sill, oculus } = site.surveyed;
const X = length * 0.5,
  Z = width * 0.5;
const local = (x, z) => [center[0] + x * u[0] + z * v[0], center[1] + x * u[1] + z * v[1]];
const p = (x, y, z) => {
  const [a, b] = local(x, z);
  return [a, y, b];
};
const side = (a, z, b, Q) => wallFace(local(a, z), local(b, Q));
const shade = (c, s) => c.map((n) => n * s);
const mix = (a, b, t) => a + (b - a) * t;
const jitter = (i) => ((i * 59 + (i % 9) * 31 + 48) % 139) / 138;

function texturePatch(out, F, ring, depth, tag, color, seed) {
  const idx = earcut(ring.flat());
  for (let i = 0; i < idx.length; i += 3) {
    const poly = idx.slice(i, i + 3).map((j) => F.P(...ring[j], depth));
    const normal = normalFor(...poly);
    if (normal[0] * F.normal[0] + normal[2] * F.normal[1] < 0) poly.reverse();
    tri(out, tag, ...poly, shade(color, 0.95 + 0.093 * jitter(seed + i)));
  }
}

function gableWall(out, detail) {
  const front = side(X, Z, X, -Z),
    back = side(X - wall, -Z, X - wall, Z);
  const w = front.length;
  const outline = [
    [0, -0.4],
    [w, -0.4],
    [w, eave],
    [w * 0.49, gable],
    [0, eave - 0.053],
  ];
  const screen = [
    [w * 0.5 - 0.343, sill],
    [w * 0.5 + 0.343, sill],
    [w * 0.5 + 0.343, sill + 0.426],
    [w * 0.5 - 0.343, sill + 0.426],
  ];
  const n = [7, 10, 16, 22][detail];
  const ocy = 3.36,
    ocx = w * 0.49;
  const upper = Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n;
    return [ocx + Math.cos(a) * oculus * 0.5, ocy + Math.sin(a) * oculus * 0.5];
  });
  const holes = [screen, upper],
    all = [outline, ...holes].flat();
  const ix = earcut(all.flat(), [outline.length, outline.length + screen.length]);
  const f = ([x, y], d) => front.P(x, y, d);
  const p = ([x, y], backface) => f([x, y], backface ? -wall : 0);
  for (let j = 0; j < ix.length; j += 3) {
    const a = all[ix[j]],
      b = all[ix[j + 1]],
      c = all[ix[j + 2]];
    const pts = [p(a), p(b), p(c)];
    const n = normalFor(...pts);
    const reverse = n[0] * front.normal[0] + n[2] * front.normal[1] < 0;
    const order = reverse ? [a, c, b] : [a, b, c];
    tri(out, 'rubble', ...order.map((q) => p(q)), shade(gray, 0.94 + 0.1 * jitter(j + 15)));
    tri(
      out,
      'rubble',
      ...order
        .slice()
        .reverse()
        .map((q) => p(q, true)),
      shade(brown, 0.95 + 0.09 * jitter(j + 103)),
    );
  }
  for (const ring of [outline, ...holes]) {
    const material = ring === outline ? 'cap' : 'brick',
      color = ring === outline ? stone : brick;
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length];
      const q = [f(a, 0), f(b, 0), f(b, -wall), f(a, -wall)];
      quad4(
        out,
        material,
        ...(ring === outline ? q.reverse() : q),
        shade(color, 0.91 + 0.17 * jitter(i + 45)),
      );
    }
  }
  if (detail >= 1) {
    for (const [i, F] of [front, back].entries()) {
      texturePatch(
        out,
        F,
        [
          [0.12, 0.03],
          [w - 0.14, 0.03],
          [w - 0.18, 0.77],
          [w * 0.86, 0.84],
          [w * 0.74, 0.93],
          [w * 0.61, 0.83],
          [w * 0.53, 1.14],
          [w * 0.41, 0.88],
          [w * 0.31, 1.07],
          [w * 0.2, 0.87],
          [0.11, 0.95],
        ],
        0.015,
        'lime',
        shade(lime, 0.955 + i * 0.062),
        i + 12,
      );
      const center = i ? w * 0.51 : w * 0.49;
      const rings = Array.from({ length: n }, (_, k) => {
        const angle = (k * 2 * Math.PI) / n;
        return [Math.cos(angle), Math.sin(angle)];
      });
      for (const [i, a] of rings.entries()) {
        const b = rings[(i + 1) % rings.length],
          r = oculus * 0.5;
        const ap = (q, R) => F.P(center + q[0] * R, ocy + q[1] * R, 0.019);
        quad4(
          out,
          'brick',
          ap(a, r),
          ap(a, r + 0.083),
          ap(b, r + 0.083),
          ap(b, r),
          shade(brick, 0.91 + 0.15 * jitter(i + 42)),
        );
      }
      fbox(
        out,
        'brick',
        F,
        w * 0.5 - 0.395,
        w * 0.5 + 0.395,
        sill + 0.425,
        sill + 0.56,
        0,
        0.048,
        brick,
      );
      fbox(out, 'cap', F, w * 0.5 - 0.39, w * 0.5 + 0.39, sill - 0.055, sill, 0, 0.061, stone);
      if (detail >= 2)
        for (const [k, x, y, a, b] of [
          [8, w * 0.2, 2.87, 0.6, 0.55],
          [13, w * 0.73, 2.34, 0.61, 0.9],
          [20, w * 0.65, 3.13, 0.63, 0.51],
          [35, w * 0.22, 1.72, 0.54, 0.48],
        ]) {
          texturePatch(
            out,
            F,
            [
              [x - a * 0.45, y],
              [x + a * 0.43, y - 0.075],
              [x + a * 0.61, y + b * 0.48],
              [x + a * 0.36, y + b],
              [x - a * 0.42, y + b * 0.72],
            ],
            0.02,
            'lime',
            shade(lime, 0.74 + 0.17 * jitter(k)),
            k,
          );
        }
    }
  }
  const axis = front.P(w * 0.49, gable, -wall * 0.51);
  const x = axis[0],
    z = axis[2];
  tube(
    out,
    'iron',
    [x, gable + 0.035, z],
    [x, gable + 0.78, z],
    detail === 0 ? 0.04 : 0.024,
    iron,
    detail === 0 ? 4 : 7,
  );
  const q = front.P(w * 0.49 - 0.245, gable + 0.59, -wall * 0.51),
    r = front.P(w * 0.49 + 0.245, gable + 0.59, -wall * 0.51);
  tube(out, 'iron', q, r, detail === 0 ? 0.037 : 0.022, iron, detail === 0 ? 4 : 7);
}

function brokenWall(out, a, b, H, h, ordinal, detail, sign) {
  const F = wallFace(local(...a), local(...b)),
    L = F.length;
  const n = detail === 0 ? 1 : Math.ceil(L / (detail === 1 ? 1.23 : detail === 2 ? 0.63 : 0.39));
  const g = (j) => mix(H, h, j / n) + (detail ? 0.27 * (jitter(j + ordinal * 13) - 0.5) : 0);
  const s = (x, y, d) => F.P(x, y, d);
  for (let j = 0; j < n; j++) {
    const a = (L * j) / n,
      b = (L * (j + 1)) / n;
    const y = g(j),
      Y = g(j + 1);
    const color = shade(brown, 0.92 + 0.125 * jitter(ordinal * 5 + j));
    const inD = sign * wall;
    quad4(out, 'rubble', s(a, -0.42, 0), s(b, -0.42, 0), s(b, Y, 0), s(a, y, 0), color);
    quad4(
      out,
      'rubble',
      s(b, -0.41, inD),
      s(a, -0.41, inD),
      s(a, y, inD),
      s(b, Y, inD),
      shade(color, 0.94),
    );
    const roof = [s(a, y, inD), s(a, y, 0), s(b, Y, 0), s(b, Y, inD)];
    quad4(
      out,
      'cap',
      ...(sign < 0 ? roof : roof.reverse()),
      shade(stone, 0.92 + 0.12 * jitter(ordinal + j)),
    );
    if (detail >= 2 && Y > 0.61) {
      const height = Math.min(Y - 0.09, y - 0.085, 0.95 + 0.14 * jitter(j * 7 + ordinal));
      const front =
        sign < 0
          ? [
              s(a, 0.025, inD - 0.014),
              s(a, height * 0.91, inD - 0.014),
              s(b, height, inD - 0.014),
              s(b, 0.025, inD - 0.014),
            ]
          : [
              s(a, 0.025, inD + 0.014),
              s(b, 0.025, inD + 0.014),
              s(b, height, inD + 0.014),
              s(a, height * 0.91, inD + 0.014),
            ];
      quad4(out, 'lime', ...front, shade(lime, 0.94 + 0.09 * jitter(j * 9 + ordinal)));
    }
  }
  for (const [i, x] of [0, L].entries()) {
    const height = g(i ? n : 0),
      d = sign * wall;
    const q = [s(x, -0.42, d), s(x, -0.42, 0), s(x, height, 0), s(x, height, d)];
    quad4(out, 'cap', ...(i ? q.reverse() : q), gray);
  }
}

function scatter(out, level) {
  const piles = [
    [-2.4, -1.7, 0.22, 0.3],
    [-1.62, -0.1, 0.48, 0.58],
    [-0.82, 0.44, 0.43, 0.31],
    [0.21, 0.36, 0.53, 0.43],
    [1.64, -1.93, 0.14, 0.28],
    [3.62, 2.26, 0.24, 0.25],
    [-3.47, 2.25, 0.31, 0.47],
    [-3.84, 0.63, 0.19, 0.32],
    [1.35, -2.46, 0.28, 0.44],
  ];
  for (const [i, [x, z, h, w]] of piles.entries()) {
    const F = side(x - w * 0.55, z + 0.14, x + w * 0.68, z - 0.02);
    fbox(
      out,
      'cap',
      F,
      0,
      F.length,
      -0.082,
      h,
      -w * 0.51,
      w * 0.34,
      shade(stone, 0.9 + 0.22 * jitter(i + 19)),
    );
  }
  if (level < 3) return;
  for (let j = 0; j < 45; j++) {
    const x = (jitter(j + 11) - 0.5) * (length - 0.5),
      z = (jitter(j * 19 + 33) - 0.5) * (width - 0.58);
    const r = 0.055 + 0.15 * jitter(j * 7 + 11);
    const F = side(x - r, z, x + r, z + 0.03);
    fbox(
      out,
      'cap',
      F,
      0,
      F.length,
      -0.079,
      0.046 + 0.063 * jitter(j * 8 + 19),
      -0.62 * r,
      0.68 * r,
      shade(stone, 0.85 + 0.25 * jitter(j + 69)),
    );
  }
}

function build(out, detail) {
  gableWall(out, detail);
  // The interior view and measured survey show the two side openings and the collapsed west end.
  brokenWall(out, [-1.18, -Z], [-X, -Z], 2.04, 2.16, 4, detail, -1);
  brokenWall(out, [X - 0.12, -Z], [0.31, -Z], 2.88, 2.31, 7, detail, -1);
  brokenWall(out, [2.86, Z], [X - 0.12, Z], 2.24, 2.85, 11, detail, -1);
  brokenWall(out, [-X, Z], [1.62, Z], 1.47, 0.84, 15, detail, -1);
  brokenWall(out, [-X, -Z], [-X, Z], 0.71, 0.37, 18, detail, -1);
  if (detail >= 1) scatter(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
