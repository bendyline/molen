import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  outwardRing,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rock: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.99 },
  face: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.93 },
  dressed: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.91 },
};
const C = {
  rock: [rgb('ae7957'), rgb('a9714b'), rgb('b38260'), rgb('b68563'), rgb('ae7b56')],
  face: rgb('bc8f6c'),
  trim: rgb('c59770'),
  base: rgb('967052'),
};
const F = facade(site.origin, site.axis);
const grade = site.grade;

function monolith(out, detail) {
  const ring = outwardRing(site.cut);
  const doorHeight = 2.96;
  extrude(out, 'rock', site.base, grade - 1.9, grade + doorHeight, C.base, { top: false });
  const profiles =
    detail === 0
      ? [
          [doorHeight, 1, 0],
          [13.7, 1.02, 0.12],
          [22, 0.91, 0.42],
          [25.64, 0.49, 3.23],
        ]
      : [
          [doorHeight, 1, 0],
          [6.8, 1.06, -0.1],
          [11.4, 1.02, 0.12],
          [15.2, 1.01, 0.26],
          [18.1, 0.98, 0.25],
          [21.95, 0.933, 0.41],
          [23.21, 0.88, 0.67],
          [25.64, 0.49, 3.23],
        ];
  const mesh = profiles.map(([y, scale, setback], j) =>
    ring.map((p, i) => {
      const [u, v] = [site.axis, site.cross].map((axis) =>
        p.reduce((s, x, k) => s + (x - site.origin[k]) * axis[k], 0),
      );
      const carved = Math.abs(u) < 7.22 && v < 1.8;
      const n = (((i * 7 + j * 13) % 19) - 9) / 23;
      const edge = j === 0 || carved ? 0 : n * (detail > 1 ? 0.95 : 0.34);
      const push = carved && y < 22.1 ? Math.min(0.5, setback) : setback;
      return F.P(u * scale, grade + y + edge, v * scale + push + edge * 0.4);
    }),
  );
  for (let j = 1; j < mesh.length; j++) {
    const row = mesh[j - 1],
      next = mesh[j];
    for (let i = 0; i < row.length; i++) {
      const k = (i + 1) % row.length;
      const color = C.rock[(i + j * 2) % C.rock.length];
      tri(out, 'rock', row[i], row[k], next[k], color);
      tri(out, 'rock', row[i], next[k], next[i], color);
    }
  }
  const top = mesh.at(-1);
  const footprint = top.map(([x, , z]) => [x, z]);
  const height = new Map(top.map(([x, y, z]) => [x + ',' + z, y]));
  if (
    !out.addCap(
      'rock',
      'metric:uv',
      footprint,
      [],
      ([x, z]) => height.get(x + ',' + z),
      [0, 1, 0],
      (p) => p,
      C.rock[3],
    )
  )
    throw new Error('The sandstone crown could not be capped');
}

function carvedFacade(out, detail) {
  const block = (u0, u1, y0, y1, d0, d1, slot = 'face', color = C.face) =>
    fbox(out, slot, F, u0, u1, grade + y0, grade + y1, d0, d1, color);
  const band = (y, h, z) => block(-7.06, 7.06, y, y + h, z, 0.98, 'dressed', C.trim);
  block(-6.86, -0.76, 2.32, 18.24, -0.063, 1.38);
  block(0.87, 6.86, 2.32, 18.24, -0.063, 1.38);
  block(-0.76, 0.87, 3.04, 18.24, -0.065, 1.38);
  // The low opening is cut into both the carved plane and the unworked stone underneath.
  band(10.76, 0.47, -0.31);
  band(11.29, 0.18, -0.16);
  band(15.79, 0.54, -0.42);
  band(16.41, 0.22, -0.24);
  for (const u of [-6.06, -3.42, 3.42, 6.06]) {
    block(u - 0.22, u + 0.22, 3.41, 10.68, -0.28, 0.38, 'dressed', C.trim);
    block(u - 0.37, u + 0.37, 10.18, 10.72, -0.37, 0.22, 'dressed', C.trim);
  }
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const a = sign * (2.2 + i * 0.94),
        b = sign * 6.95;
      block(Math.min(a, b), Math.max(a, b), 16.54 + i * 1.084, 17.61 + i * 1.084, -0.1, 1.55);
    }
  }
  const pediment = [
    F.P(-1.67, grade + 4.3, -0.4),
    F.P(1.67, grade + 4.3, -0.4),
    F.P(0, grade + 5.36, -0.4),
  ];
  tri(out, 'dressed', pediment[0], pediment[2], pediment[1], C.trim);
  if (detail) {
    for (const u of [-1.12, 1.21])
      block(u - 0.19, u + 0.19, 1.55, 4.39, -0.34, 0.21, 'dressed', C.trim);
    block(-1.39, 1.39, 4.0, 4.28, -0.3, 0.16, 'dressed', C.trim);
    if (detail > 1) {
      for (let k = 0; k < 18; k++) {
        const u = -6.4 + 0.74 * k;
        if (Math.abs(u) < 1.42) continue;
        const y = 1.18 + ((k * 19) % 13) * 0.069;
        block(u, u + 0.29, y, y + 0.34, -0.21 + ((k * 9) % 7) * 0.027, 0.24, 'rock', C.rock[k % 5]);
      }
    }
  }
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  monolith(out, detail);
  carvedFacade(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
