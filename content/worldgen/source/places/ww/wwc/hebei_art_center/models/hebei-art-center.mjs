import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.79 },
  fair: { slot: 'trim', graph: 'metal_painted', roughness: 0.81 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.92 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'metal_stainless', roughness: 0.84 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};
const white = ['c5c6bd', 'c2c4bc', 'c7c8bc', 'c2c5c1'].map(rgb);
const zinc = ['b3b7b2', 'b5b8b0', 'afb4af', 'b2b6b1'].map(rgb);
const glazing = ['66777c', '677e83', '62747a', '6b7d7e', '65787d'].map(rgb);
const base = rgb('a7a79e'),
  shadow = rgb('949993');
function footprint(a, span, depth, shift = 0) {
  const x = span * Math.cos(a),
    z = depth * Math.sin(a) * (1 + 0.13 * Math.cos(a));
  return [x, z + shift];
}
function lift(a) {
  return 20.32 + 3.4 * Math.cos(a - 1.22) + 1.45 * Math.sin(2 * a - 0.41);
}
function bodyPoint(a, span, depth, shift, y) {
  const [x, z] = footprint(a, span, depth, shift);
  return [x, y, z];
}
function mainShell(out, n, detail) {
  const boundary = (a, r, off) => {
    const h = 23.2 + (lift(a) - 23.2) * r + 3.2 * (1 - r) * r;
    return bodyPoint(a, 69 * r, 42 * r, -2.1, h + off);
  };
  const levels = detail === 'master' ? [0.02, 0.23, 0.46, 0.66, 0.84, 1] : [0.02, 0.4, 0.72, 1];
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n;
    for (let j = 0; j < levels.length - 1; j++) {
      const r = levels[j],
        R = levels[j + 1];
      const p = boundary(a, r, 0),
        q = boundary(b, r, 0),
        s = boundary(b, R, 0),
        t = boundary(a, R, 0);
      const P = boundary(a, r, -0.75),
        Q = boundary(b, r, -0.75),
        S = boundary(b, R, -0.75),
        T = boundary(a, R, -0.75);
      tri(out, 'roof', p, q, s, zinc[(j + i) % 4]);
      tri(out, 'roof', p, s, t, zinc[(j + i) % 4]);
      tri(out, 'fair', P, S, Q, white[0]);
      tri(out, 'fair', P, T, S, white[0]);
      if (j === levels.length - 2) quad4(out, 'fair', s, t, T, S, white[i % 4]);
      if (j === 0) {
        tri(out, 'roof', [0, 23.2, -2.1], q, p, zinc[0]);
        tri(out, 'fair', [0, 22.45, -2.1], P, Q, white[1]);
      }
    }
  }
}
function glazingWall(out, n, detail) {
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n;
    const p = bodyPoint(a, 64, 36, -2.12, 1.12),
      q = bodyPoint(b, 64, 36, -2.12, 1.12);
    const r = bodyPoint(b, 67, 38, -2.12, lift(b) - 0.65),
      s = bodyPoint(a, 67, 38, -2.12, lift(a) - 0.65);
    const slot = Math.sin(a) > -0.2 ? 'glass' : 'wall';
    quad4(out, slot, p, s, r, q, slot === 'glass' ? glazing[i % 5] : white[i % 4]);
    if (detail === 'skyline') continue;
    const P = bodyPoint(a, 64.07, 36.06, -2.12, 1.13),
      S = bodyPoint(a, 67.07, 38.06, -2.12, lift(a) - 0.7);
    beam(out, 'trim', P, S, 0.16, 0.2, shadow);
    if (detail === 'master' && slot === 'glass') {
      for (const f of [0.28, 0.58, 0.79]) {
        const along = (A, B) => A.map((v, i) => v + (B[i] - v) * f);
        const Q = bodyPoint(b, 64.08, 36.06, -2.12, 1.1),
          R = bodyPoint(b, 67.08, 38.06, -2.12, lift(b) - 0.7);
        beam(out, 'fair', along(P, S), along(Q, R), 0.15, 0.15, shadow);
      }
    }
  }
}
function publicCanopy(out, detail) {
  const n = detail === 'master' ? 28 : detail === 'district' ? 15 : 8;
  function a(u, f, low) {
    const x = (2 * u - 1) * 67.4;
    const front = 42.3 + 11.6 * Math.sin(u * Math.PI);
    const y =
      12.03 + 2.7 * Math.sin(u * Math.PI) + 0.4 * Math.sin(u * Math.PI * 2) - 0.48 * f - low;
    return [x, y, 29.6 + (front - 29.6) * f];
  }
  for (let i = 0; i < n; i++) {
    const u = i / n,
      v = (i + 1) / n;
    const p = a(u, 0, 0),
      q = a(u, 1, 0),
      r = a(v, 1, 0),
      s = a(v, 0, 0);
    const P = a(u, 0, 0.83),
      Q = a(u, 1, 0.83),
      R = a(v, 1, 0.83),
      S = a(v, 0, 0.83);
    tri(out, 'roof', p, q, r, zinc[i % 4]);
    tri(out, 'roof', p, r, s, zinc[i % 4]);
    tri(out, 'fair', P, R, Q, white[1]);
    tri(out, 'fair', P, S, R, white[1]);
    quad4(out, 'fair', r, q, Q, R, white[i % 4]);
  }
  const nPosts = detail === 'master' ? 10 : detail === 'district' ? 7 : 5;
  for (let i = 0; i < nPosts; i++) {
    const u = 0.1 + (i * 0.8) / (nPosts - 1),
      b = a(u, 0.67, 0.82);
    const p = [b[0] - 0.65, 1.08, b[2] - 2.7];
    beam(out, 'fair', p, b, 0.56, 0.62, white[3]);
  }
}
// The two rounded roof parts on ways 965280388 and 965280389 rise in
// sequence behind the entrance canopy in the Commons view from Yuhua Road.
// Use estimated arch heights and panel divisions above the common lobby.
function vault(out, detail, rear) {
  const count = detail === 'master' ? 28 : detail === 'district' ? 14 : 7;
  const front = rear ? -15 : 24;
  const back = rear ? -45 : -14;
  const sample = (i, z) => {
    const angle = (i * Math.PI) / count;
    return [12 + (rear ? 35 : 33) * Math.cos(angle), 17 + (rear ? 29 : 18) * Math.sin(angle), z];
  };
  for (let i = 0; i < count; i++) {
    const a = sample(i, front),
      b = sample(i + 1, front);
    const c = sample(i + 1, back),
      d = sample(i, back);
    quad4(out, 'roof', a, b, c, d, zinc[i % 4]);
    tri(out, 'wall', [12, 16, front], a, b, white[i % 4]);
    tri(out, 'wall', [12, 16, back], c, d, white[i % 4]);
    if (detail !== 'skyline') {
      beam(out, 'fair', a, b, 1.1, 1.2, white[0]);
      if (detail === 'master') {
        beam(out, 'fair', d, a, 0.24, 0.36, white[0]);
        if (i % 2 && a[1] > 24) {
          beam(out, 'trim', [a[0], 22, front], a, 0.42, 0.64, shadow);
        }
      }
    }
  }
}
function make(out, detail) {
  const count = detail === 'master' ? 88 : detail === 'district' ? 44 : 20;
  const plinthSegments = detail === 'skyline' ? 14 : count / 2;
  lathe(
    out,
    'base',
    [0, -2.15],
    [
      [0, 69, 52],
      [0.31, 69, 52],
      [1.12, 68.8, 51.8],
    ],
    plinthSegments,
    base,
  );
  mainShell(out, count, detail);
  glazingWall(out, count, detail);
  publicCanopy(out, detail);
  // Back the rear vault down to the plinth where it projects past the elliptical lobby.
  abox(out, 'wall', [-22.8, 1.02, -44.95], [46.8, 17.1, -24], white[2]);
  vault(out, detail, true);
  vault(out, detail, false);
  for (let i = 0; i < 6; i++)
    abox(out, 'base', [-54.8, 0, 50.6 + i * 0.58], [54.8, 1.1 - i * 0.162, 51.24 + i * 0.58], base);
}
export const buildMaster = outward((out) => make(out, 'master'));
export const buildDistrict = outward((out) => make(out, 'district'));
export const buildSkyline = outward((out) => make(out, 'skyline'));
