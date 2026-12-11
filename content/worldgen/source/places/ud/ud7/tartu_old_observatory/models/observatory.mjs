import {
  beam,
  beamPath,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  render: { slot: 'wall', graph: 'plaster_lime', roughness: 0.91 },
  stone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.86 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.89 },
  painted: { slot: 'trim', graph: 'wood_plain', roughness: 0.87 },
  zinc: { slot: 'roof', graph: 'metal_painted', roughness: 0.69, metallic: 0.18 },
  windows: { slot: 'window', graph: 'window_punched', roughness: 0.4, metallic: 0.08 },
};
const tone = {
  plaster: rgb('e9e4d5'),
  ivory: rgb('f3f1e7'),
  base: rgb('a29e8d'),
  clay: rgb('b16e52'),
  wood: rgb('b17858'),
  cross: rgb('cda082'),
  dark: rgb('575a51'),
  glazed: rgb('4d5d6b'),
  jamb: rgb('7e7060'),
  door: rgb('8d5138'),
  flag: rgb('47658d'),
};
const foot = site.sampledTerrain.minimum - site.sampledTerrain.center - 0.42;
const eave = 5.25;
const profile = site.outline;
const white = (out, a, b, width = 0.12, depth = 0.11) =>
  beam(out, 'render', a, b, width, depth, tone.ivory);

function facade(out, height, top, material, tint, relief = 0) {
  for (let i = 0; i < profile.length; i++) {
    const [xa, za] = profile[i],
      [xb, zb] = profile[(i + 1) % profile.length];
    const len = Math.hypot(xb - xa, zb - za);
    const n = [(zb - za) / len, 0, -(xb - xa) / len];
    const point = (x, y, z) => [x + n[0] * relief, y, z + n[2] * relief];
    quad(
      out,
      material,
      [point(xb, height, zb), point(xa, height, za), point(xa, top, za), point(xb, top, zb)],
      n,
      tint,
    );
  }
}

function rect(x0, x1, z0, z1, y) {
  return [
    [x0, y, z0],
    [x0, y, z1],
    [x1, y, z1],
    [x1, y, z0],
  ];
}
function wing(out, x0, x1, centerEnd, detail) {
  const z0 = -6.29,
    z1 = 4.81,
    ridge = (z0 + z1) / 2;
  const rings = [
    rect(x0, x1, z0, z1, eave),
    rect(x0 + 0.23, x1 - 0.23, z0 + 0.18, z1 - 0.16, eave + 0.21),
    rect(
      x0 + (x0 === centerEnd ? 0.1 : 2.6),
      x1 - (x1 === centerEnd ? 0.1 : 2.6),
      ridge - 0.055,
      ridge + 0.055,
      7.96,
    ),
  ];
  loft(out, 'tile', rings, tone.clay);
  if (detail >= 2) beam(out, 'tile', rings.at(-1)[0], rings.at(-1)[3], 0.2, 0.18, tone.clay);
}

function sash(out, center, yaw, width, bottom, height, detail, door = false) {
  const axis = [Math.cos(yaw), Math.sin(yaw)],
    n = [-axis[1], axis[0]];
  const p = (u, y, d = 0) => [
    center[0] + u * axis[0] + d * n[0],
    y,
    center[1] + u * axis[1] + d * n[1],
  ];
  const frame = door ? tone.door : tone.jamb;
  const hw = width / 2,
    high = bottom + height;
  const clear = door ? bottom + height * 0.53 : bottom;
  const pts = [p(-hw, clear, 0.017), p(hw, clear, 0.017), p(hw, high, 0.017), p(-hw, high, 0.017)];
  quad(out, 'windows', pts, normalFor(...pts), tone.glazed);
  if (door) {
    const panels = [
      p(-hw, bottom, 0.033),
      p(hw, bottom, 0.033),
      p(hw, clear, 0.033),
      p(-hw, clear, 0.033),
    ];
    quad(out, 'painted', panels, normalFor(...panels), tone.door);
    beam(out, 'painted', p(-hw, clear, 0.066), p(hw, clear, 0.066), 0.105, 0.085, frame);
  }
  if (detail === 0) return;
  for (const u of [-hw, hw])
    beam(out, 'painted', p(u, bottom, 0.076), p(u, high, 0.076), 0.108, 0.068, frame);
  for (const y of [bottom, high])
    beam(out, 'painted', p(-hw, y, 0.076), p(hw, y, 0.076), 0.095, 0.07, frame);
  if (detail >= 2) {
    beam(out, 'painted', p(0, bottom, 0.084), p(0, high, 0.084), 0.067, 0.059, frame);
    for (const part of [1 / 3, 2 / 3]) {
      const y = clear + (high - clear) * part;
      beam(out, 'painted', p(-hw, y, 0.084), p(hw, y, 0.084), 0.066, 0.058, frame);
    }
    if (!door)
      white(
        out,
        p(-hw - 0.08, bottom - 0.06, 0.096),
        p(hw + 0.08, bottom - 0.06, 0.096),
        0.11,
        0.13,
      );
  }
}

function portico(out, side, detail) {
  const north = side < 0;
  const z = side * (north ? 9.234 : 9.239);
  const y = north ? 0.59 : 0.43;
  const p = (x, h, d = 0) => [x, h, z + side * d];
  const x0 = -4.31,
    x1 = 4.37,
    rise = 7.18;
  const gable = [p(x0, eave, 0.19), p(x1, eave, 0.19), p(0, rise, 0.19)];
  if (north) gable.reverse();
  out.addTriangle(
    'render',
    'palette:#ffffff',
    gable,
    normalFor(...gable),
    [
      [0, 0],
      [8.6, 0],
      [4.3, 1.9],
    ],
    tone.plaster,
  );
  for (const [x, dx] of [
    [-3.79, -4.14],
    [3.86, 4.22],
  ]) {
    const a = Math.min(x, dx),
      b = Math.max(x, dx);
    box(
      out,
      'render',
      [a, y, z + Math.min(0, side * 0.16)],
      [b, eave - 0.052, z + Math.max(0, side * 0.16)],
      tone.ivory,
    );
  }
  white(out, p(x0, eave, 0.27), p(x1, eave, 0.27), 0.25, 0.17);
  for (const x of [x0, x1]) {
    white(out, p(x, eave, 0.24), p(0, rise, 0.24), 0.173, 0.15);
    beam(out, 'zinc', p(x, eave + 0.11, 0.24), p(0, rise + 0.12, 0.24), 0.084, 0.19, tone.dark);
  }
  const inside = side * (north ? 5.22 : 4.0);
  for (const [x, n] of [
    [x0, -1],
    [x1, 1],
  ]) {
    const points = [p(x, eave, 0.19), [x, eave, inside], [0, rise, inside], p(0, rise, 0.19)];
    if (side * n > 0) points.reverse();
    const normal = normalFor(...points);
    if (normal[1] < 0) points.reverse();
    quad(out, 'tile', points, normalFor(...points), tone.clay);
  }
  sash(out, [0.035, z + side * 0.046], north ? Math.PI : 0, 2.03, y, 3.47, detail, true);
  const stepZ = [z + side * 0.025, z + side * 0.52].sort((a, b) => a - b);
  box(out, 'stone', [-1.39, y - 0.36, stepZ[0]], [1.45, y - 0.045, stepZ[1]], tone.base);
}

function tower(out, detail) {
  const yt = 11.92,
    zb = -0.64;
  const round = (r, y, count, offset = 0) =>
    Array.from({ length: count }, (_, i) => {
      const a = offset - (i * 2 * Math.PI) / count;
      return [r * Math.cos(a), y, zb + r * Math.sin(a)];
    });
  const facets = [20, 32, 56, 88][detail];
  loft(out, 'render', [round(3.92, 5.15, facets), round(3.92, yt, facets)], tone.plaster);
  const band = (slot, color, rows) =>
    loft(
      out,
      slot,
      rows.map(([r, y]) => round(r, y, 12, Math.PI / 12)),
      color,
    );
  band('painted', tone.wood, [
    [4.52, 11.62],
    [5.19, 11.88],
    [5.13, 12.19],
  ]);
  band('painted', tone.wood, [
    [4.92, 12.19],
    [4.92, 12.98],
  ]);
  band('zinc', tone.dark, [
    [4.97, 12.96],
    [4.97, 13.06],
  ]);
  band('painted', tone.dark, [
    [3.43, 12.99],
    [3.43, 15.06],
  ]);
  band('zinc', tone.dark, [
    [3.53, 15.02],
    [3.53, 15.23],
    [2.9, 15.32],
  ]);
  const lower = round(5.05, 12.19, 12, Math.PI / 12),
    upper = round(3.41, 15.27, 12, Math.PI / 12);
  const mastTop = site.height;
  beam(out, 'zinc', [0, 15.21, zb], [0, mastTop, zb], 0.065, 0.065, tone.ivory);
  for (const [i, color] of [tone.ivory, tone.dark, tone.flag].entries()) {
    const y = 17.49 + i * 0.148;
    const flag = [
      [0, y, zb],
      [0.76, y + 0.04, zb + 0.12],
      [0.76, y + 0.188, zb + 0.12],
      [0, y + 0.148, zb],
    ];
    for (const face of [flag, [...flag].reverse()])
      quad(out, 'painted', face, normalFor(...face), color);
  }
  for (let i = 0; i < 12; i++) {
    const j = (i + 1) % 12,
      [a, b] = [lower[i], lower[j]],
      [u, v] = [upper[i], upper[j]];
    const high = (p, y) => [p[0], y, p[2]];
    if (detail >= 1) {
      beam(out, 'painted', a, high(b, 12.96), 0.064, 0.077, tone.cross);
      beam(out, 'painted', b, high(a, 12.96), 0.064, 0.077, tone.cross);
      beam(out, 'painted', a, high(a, 12.96), 0.104, 0.12, tone.cross);
      const bracket = (p, y) => [p * a[0], y, zb + p * (a[2] - zb)];
      beamPath(
        out,
        'painted',
        [bracket(0.773, 10.9), bracket(0.786, 11.33), bracket(0.832, 11.65), bracket(0.932, 11.84)],
        0.24,
        0.18,
        tone.dark,
      );
      beam(out, 'painted', u, high(u, 15.95), 0.21, 0.16, tone.ivory);
      beam(out, 'zinc', high(u, 13.08), high(u, 15.29), 0.13, 0.14, tone.ivory);
      beam(out, 'painted', high(u, 15.95), high(v, 15.95), 0.106, 0.082, tone.wood);
      if (detail >= 2) {
        beam(out, 'painted', u, high(v, 15.91), 0.052, 0.05, tone.cross);
        beam(out, 'painted', v, high(u, 15.91), 0.052, 0.05, tone.cross);
      }
    }
    if (i % 3 !== 2) {
      const mid = [(u[0] + v[0]) * 0.5, (u[2] + v[2]) * 0.5];
      sash(
        out,
        [mid[0] * 1.022, zb + (mid[1] - zb) * 1.022],
        Math.atan2(v[2] - u[2], v[0] - u[0]),
        0.84,
        13.28,
        1.49,
        detail,
      );
    }
  }
  for (const a of [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2]) {
    sash(
      out,
      [3.935 * Math.cos(a), zb + 3.935 * Math.sin(a)],
      a - Math.PI / 2,
      1.02,
      8.7,
      1.91,
      detail,
    );
  }
}

function build(out, detail) {
  facade(out, foot, 0.58, 'stone', tone.base);
  facade(out, 0.58, eave, 'render', tone.plaster);
  facade(out, eave - 0.35, eave + 0.035, 'render', tone.ivory, 0.064);
  wing(out, -16.9, -3.03, -3.03, detail);
  wing(out, 3.09, 16.62, 3.09, detail);
  portico(out, -1, detail);
  portico(out, 1, detail);
  for (const [x, facadeZ] of [
    [-13.3, -5.9],
    [-9.1, -5.95],
    [8, -6.08],
    [12.4, -6.08],
    [-13.3, 4.51],
    [-9.1, 4.48],
    [8.1, 4.52],
    [12.5, 4.47],
  ]) {
    const south = facadeZ > 0;
    sash(out, [x, facadeZ + (south ? 0.095 : -0.14)], south ? 0 : Math.PI, 1.31, 0.95, 3.1, detail);
  }
  for (const [x, side] of [
    [-16.63, -1],
    [16.21, 1],
  ]) {
    sash(
      out,
      [x + side * 0.065, -1.05],
      side === 1 ? -Math.PI / 2 : Math.PI / 2,
      1.34,
      1.02,
      2.85,
      detail,
    );
  }
  tower(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
