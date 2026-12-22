import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.89 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.76 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.84 },
  seat: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.94 },
  pitch: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.95 },
};
const white = rgb('dddfd3'),
  concrete = rgb('b6baaf'),
  hard = rgb('b8b7aa');
const seats = ['6f8e9e', '7894a4', '7495a9', '88a5b1', '7093a2'].map(rgb);
const sheet = ['c5d2cc', 'd0ddd6', 'b6c8c7', 'cbd7d0'].map(rgb);
const track = rgb('a66556');
const turf = rgb('8a9c67');
const box = (out, slot, x, z, w, d, y0, y1, tint) =>
  abox(out, slot, [x - w / 2, y0, z - d / 2], [x + w / 2, y1, z + d / 2], tint);
const quad = (out, slot, a, b, c, d, tint) => {
  tri(out, slot, a, b, c, tint);
  tri(out, slot, a, c, d, tint);
};

function band(out, slot, from, to, n, tint, underside = false) {
  const at = ([rx, rz, y], a) => [rx * Math.cos(a), y, rz * Math.sin(a)];
  for (let i = 0; i < n; i++) {
    const u = (2 * Math.PI * i) / n,
      v = (2 * Math.PI * (i + 1)) / n;
    if (underside) quad(out, slot, at(from, u), at(from, v), at(to, v), at(to, u), tint);
    else quad(out, slot, at(from, u), at(to, u), at(to, v), at(from, v), tint);
  }
}
function field(out, detail) {
  const n = detail === 0 ? 12 : detail === 1 ? 24 : 40;
  box(out, 'pitch', 0, 0, 105, 68, 1.18, 1.29, turf);
  const capsule = (r, a) => {
    const cos = Math.cos(a);
    return [(cos < 0 ? -42.195 : 42.195) + cos * r, 1.31, r * Math.sin(a)];
  };
  for (let i = 0; i < n; i++) {
    const u = (2 * Math.PI * i) / n,
      v = (2 * Math.PI * (i + 1)) / n;
    quad(
      out,
      'pitch',
      capsule(36.5, u),
      capsule(36.5, v),
      capsule(46.25, v),
      capsule(46.25, u),
      track,
    );
    tri(out, 'pitch', [0, 1.3, 0], capsule(36.5, v), capsule(36.5, u), turf);
  }
  if (detail) {
    const lanes = detail === 1 ? 4 : 9;
    for (let j = 0; j < lanes; j++) {
      const r = 37.26 + (j * 8.64) / lanes;
      for (let i = 0; i < n; i++) {
        const u = (i * 2 * Math.PI) / n,
          v = ((i + 1) * 2 * Math.PI) / n;
        const top = ([x, y, z]) => [x, y + 0.041, z];
        quad(
          out,
          'pitch',
          top(capsule(r, u)),
          top(capsule(r, v)),
          top(capsule(r + 0.09, v)),
          top(capsule(r + 0.09, u)),
          white,
        );
      }
    }
    for (const z of [-33.88, 33.88]) box(out, 'pitch', 0, z, 104.89, 0.16, 1.344, 1.39, white);
    for (const x of [-52.1, 0, 52.1]) box(out, 'pitch', x, 0, 0.16, 67.8, 1.344, 1.39, white);
  }
}
function roofArc(x, side, height, zMid, zEnd) {
  const rise = 1 - Math.pow(x / 152, 2);
  return [x, 7 + height * rise, side * (zEnd + (zMid - zEnd) * rise)];
}
function roof(out, detail) {
  const n = detail === 0 ? 10 : detail === 1 ? 23 : 34;
  const arch = (x, side) => roofArc(x, side, 63.34, 87.42, 68.19);
  const lower = (x, side) => roofArc(x, side, 26.5, 82.13, 68.19);
  const inner = (x, side) => {
    const f = Math.max(0, 1 - Math.pow(x / 152, 2));
    return [x, 9 + 29 * Math.pow(f, 0.5), side * (67.9 - 34.9 * Math.pow(f, 0.5))];
  };
  for (const side of [-1, 1]) {
    for (const x of [-152, 152]) {
      box(out, 'base', x, side * 68.19, 8.7, 13.54, 0, 6.92, concrete);
      box(out, 'trim', x, side * 68.19, 7.42, 7.99, 6.72, 7.63, white);
    }
    for (let i = 0; i < n; i++) {
      const x = -152 + (304 * i) / n,
        u = -152 + (304 * (i + 1)) / n;
      const A = arch(x, side),
        B = arch(u, side),
        L = lower(x, side),
        M = lower(u, side),
        I = inner(x, side),
        J = inner(u, side);
      beam(out, 'trim', A, B, 3.3, 3.13, white);
      beam(out, 'trim', L, M, 2.75, 2.69, white);
      const color = sheet[(i + (side < 0 ? 1 : 0)) % sheet.length];
      quad(out, 'roof', L, M, J, I, color);
      quad(out, 'roof', I, J, M, L, color);
      if (detail) {
        beam(out, 'trim', L, I, 0.23, 0.27, white);
        if (i > 0 && i % 2 === 0) beam(out, 'trim', A, I, 0.15, 0.18, white);
        if (i > 0 && i % 3 === 0) beam(out, 'trim', A, L, 0.16, 0.19, white);
      }
    }
  }
}
function make(out, detail) {
  const n = detail === 0 ? 14 : detail === 1 ? 44 : 64;
  band(out, 'base', [150, 103, 0], [150, 103, 2.6], n, hard);
  band(out, 'wall', [150, 103, 2.6], [133.9, 89.5, 23.1], n, concrete);
  band(out, 'base', [133.9, 89.5, 23.1], [128, 85.8, 23.84], n, hard);
  const tiers = detail === 0 ? 2 : detail === 1 ? 7 : 14;
  if (detail)
    for (let i = 0; i < 20; i++) {
      const angle = (2 * Math.PI * (i + 0.5)) / 20,
        x = Math.cos(angle),
        z = Math.sin(angle);
      box(out, 'wall', 145.7 * x, 100.7 * z, 2.6, 2.6, 2.5, 11.67, concrete);
    }
  for (let i = 0; i < tiers; i++) {
    const u = i / tiers,
      v = (i + 1) / tiers;
    const a = [95 + 33 * u, 48 + 37.8 * u, 2.4 + 21.44 * u],
      b = [95 + 33 * v, 48 + 37.8 * v, 2.4 + 21.44 * v];
    band(out, 'seat', b, a, n, seats[i % seats.length]);
  }
  band(out, 'base', [95, 48, 2.4], [91.5, 46.5, 1.32], n, hard);
  field(out, detail);
  roof(out, detail);
}
export const buildSkyline = outward((out) => make(out, 0));
export const buildDistrict = outward((out) => make(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => make(out, 2));
