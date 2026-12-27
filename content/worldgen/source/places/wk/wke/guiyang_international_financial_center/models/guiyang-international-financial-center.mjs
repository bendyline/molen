import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  pane: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22 },
  screen: { slot: 'trim', graph: 'metal_painted', roughness: 0.78 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.79 },
  lobby: { slot: 'wall', graph: 'stone_limestone', roughness: 0.91 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
};
const frames = ['9da8a4', 'a5aeaa', 'a2a9a5', 'a3aeaa'].map(rgb);
const glass = ['446783', '486b87', '4c6680', '4c748e', '506c80', '4e6a86'].map(rgb);
const shadow = ['395671', '35506c', '324a63'].map(rgb);
const base = rgb('a3a49a'),
  stone = rgb('b5b1a4'),
  roof = rgb('9a9f98');
// The larger mapped footprint is 50.5 by 46.2 m. Hold the shaft nearly
// straight through the upper storeys, with a shallow folded corner.
const cuts = [13.6, 46, 86, 126, 166, 206, 246, 286, 326, 366, 390].map((y) => [
  y,
  y < 286 ? 34 : 34 - (y - 286) / 80,
  0,
]);
function profile(side, section, u) {
  const [y, r, shift] = section;
  const x = (u * 2 - 1) * r * 0.88,
    z = r * (0.97 + 0.04 * (1 - Math.pow(Math.abs(u * 2 - 1), 1.65)));
  const a = (side * Math.PI) / 2;
  return [
    Math.cos(a) * x + Math.sin(a) * z + shift,
    y,
    Math.cos(a) * z - Math.sin(a) * x + shift * 0.38,
  ];
}
function wallPixels(out, detail) {
  const nx = detail === 'master' ? 11 : detail === 'district' ? 6 : 3;
  const ny = detail === 'master' ? 6 : detail === 'district' ? 3 : 1;
  for (let side = 0; side < 4; side++) {
    for (let slot = 0; slot + 1 < cuts.length; slot++) {
      const low = cuts[slot],
        high = cuts[slot + 1];
      const stage = (t) => low.map((v, i) => v + (high[i] - v) * t);
      for (let i = 0; i < nx; i++) {
        const u = i / nx,
          U = (i + 1) / nx;
        for (let j = 0; j < ny; j++) {
          const s = stage(j / ny),
            t = stage((j + 1) / ny);
          const a = profile(side, s, u),
            b = profile(side, s, U),
            c = profile(side, t, U),
            d = profile(side, t, u);
          const color =
            slot === 5 ? shadow[(side + i) % 3] : glass[(side * 2 + Math.floor(i / 2)) % 6];
          tri(out, 'pane', a, b, c, color);
          tri(out, 'pane', a, c, d, color);
          if (detail === 'master' && i % 4 === 0 && j % 3 === 0)
            beam(out, 'screen', a, b, 0.13, 0.12, frames[1]);
        }
        if (detail !== 'skyline' && i % 2 === 0)
          beam(
            out,
            'screen',
            profile(side, low, u),
            profile(side, high, u),
            0.19,
            0.19,
            frames[(i + side) % 4],
          );
      }
      const A = profile(side, low, 1),
        B = profile((side + 1) % 4, low, 0),
        C = profile((side + 1) % 4, high, 0),
        D = profile(side, high, 1);
      tri(out, 'screen', A, B, C, frames[(side + slot) % 4]);
      tri(out, 'screen', A, C, D, frames[(side + slot) % 4]);
      if (detail !== 'skyline' && slot >= 3) {
        const p = A.map((v, i) => v + (B[i] - v) * (slot % 2 === 0 ? 0.12 : 0.88));
        const q = D.map((v, i) => v + (C[i] - v) * (slot % 2 === 0 ? 0.84 : 0.16));
        beam(out, 'screen', p, q, 0.36, 0.38, frames[2]);
      }
    }
  }
}
function crest(out, detail) {
  const n = detail === 'master' ? 10 : detail === 'district' ? 6 : 2;
  for (let side = 0; side < 4; side++) {
    for (let i = 0; i < n; i++) {
      const u = i / n,
        U = (i + 1) / n;
      const a = profile(side, cuts.at(-1), u),
        b = profile(side, cuts.at(-1), U);
      const y = 399.1 + 1.9 * Math.sin(u * Math.PI),
        Y = 399.1 + 1.9 * Math.sin(U * Math.PI);
      const c = profile(side, [Y, 32, 0], U),
        d = profile(side, [y, 32, 0], u);
      tri(out, 'screen', a, b, c, frames[(i + side) % 4]);
      tri(out, 'screen', a, c, d, frames[(i + side) % 4]);
      tri(out, 'roof', d, c, [0, 398.9, 0], roof);
      if (detail !== 'skyline')
        beam(out, 'screen', a, [d[0], d[1] - 0.14, d[2]], 0.23, 0.24, frames[2]);
    }
    const a = profile(side, cuts.at(-1), 1),
      b = profile((side + 1) % 4, cuts.at(-1), 0);
    const d = profile(side, [399.1, 32, 0], 1),
      c = profile((side + 1) % 4, [399.1, 32, 0], 0);
    quad4(out, 'screen', a, b, c, d, frames[0]);
    tri(out, 'roof', d, c, [0, 398.9, 0], roof);
  }
}
function podium(out, detail) {
  abox(out, 'base', [-38, -1.5, -38], [38, 0.89, 38], base);
  abox(out, 'lobby', [-36.4, 0.88, -36], [36.4, 13.61, 35.97], stone);
  abox(out, 'roof', [-36.5, 13.53, -36.21], [36.6, 14.17, 36.15], roof);
  const n = detail === 'master' ? 16 : detail === 'district' ? 10 : 6;
  for (let i = 0; i < n; i++) {
    const x = -33 + (i * 66) / n,
      X = x + 66 / n;
    quad4(
      out,
      'pane',
      [x, 0.9, 36.06],
      [X, 0.9, 36.06],
      [X, 12.91, 36.06],
      [x, 12.91, 36.06],
      glass[i % 6],
    );
    if (detail !== 'skyline')
      beam(out, 'screen', [x, 0.89, 36.11], [x, 12.89, 36.11], 0.15, 0.17, frames[1]);
  }
  abox(out, 'lobby', [-21, 8.98, 35.91], [21, 10.02, 40.16], stone);
}
function make(target, detail) {
  const sx = 50.5 / 76,
    sz = 46.2 / 76;
  const transfer = (op) => (slot, ref, pts, normal, uv, color) => {
    const n = [normal[0] / sx, normal[1], normal[2] / sz],
      len = Math.hypot(...n);
    target[op](
      slot,
      ref,
      pts.map(([x, y, z]) => [x * sx, y, z * sz]),
      n.map((q) => q / len),
      uv,
      color,
    );
  };
  const out = {
    addTriangle: transfer('addTriangle'),
    addQuad: transfer('addQuad'),
    addConvexPolygon: transfer('addConvexPolygon'),
  };
  podium(out, detail);
  wallPixels(out, detail);
  crest(out, detail);
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
