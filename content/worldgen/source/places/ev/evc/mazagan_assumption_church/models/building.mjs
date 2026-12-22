import {
  abox,
  fbox,
  quad4,
  tri,
  facade,
  opening,
  rgb,
  gableRoof,
  outwardRing,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { parts } from './outline-data.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
export const surfaces = {
  render: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  stone: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.9 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.9 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.83, metallic: 0.25 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45, metallic: 0.1 },
};
const C = rgb('e3dcc9'),
  S = rgb('e6d9c0'),
  R = rgb('8f5039'),
  W = rgb('514033'),
  M = rgb('49473f'),
  G = rgb('373934');
function cap(out, slot, ring, y, color) {
  const ids = earcut(ring.flat(), [], 2);
  for (let i = 0; i < ids.length; i += 3) {
    const p = ids.slice(i, i + 3).map((n) => [ring[n][0], y, ring[n][1]]);
    const c = (p[1][2] - p[0][2]) * (p[2][0] - p[0][0]) - (p[1][0] - p[0][0]) * (p[2][2] - p[0][2]);
    if (c < 0) [p[1], p[2]] = [p[2], p[1]];
    tri(out, slot, ...p, color);
  }
}
function extrude(out, slot, ring, low, high, color) {
  const r = outwardRing(ring);
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length];
    quad4(
      out,
      slot,
      [a[0], low, a[1]],
      [b[0], low, b[1]],
      [b[0], high, b[1]],
      [a[0], high, a[1]],
      color,
    );
  }
  cap(out, slot, ring, high, color);
}
function slant(out, F, a, b, width, depth, color) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]),
    nx = (-(b[1] - a[1]) / len) * width,
    ny = ((b[0] - a[0]) / len) * width;
  const ps = [
      [a[0], a[1]],
      [b[0], b[1]],
      [b[0] + nx, b[1] + ny],
      [a[0] + nx, a[1] + ny],
    ],
    f = ps.map((p) => F.P(...p, depth)),
    r = ps.map((p) => F.P(...p, 0));
  quad4(out, 'stone', ...f, color);
  for (let j = 0; j < 4; j++)
    quad4(out, 'stone', r[j], r[(j + 1) % 4], f[(j + 1) % 4], f[j], color);
}
function patch(out, F, x, y, w, h, seed) {
  const ps = [
    [x - w / 2, y],
    [x - w * 0.41, y + h * 0.33],
    [x - w * 0.5, y + h * 0.6],
    [x - w * 0.16, y + h * 0.96],
    [x + w * 0.17, y + h],
    [x + w * 0.44, y + h * 0.74],
    [x + w * 0.38, y + h * 0.35],
    [x + w / 2, y + h * 0.04],
  ].reverse();
  const ids = earcut(ps.flat(), [], 2),
    col = rgb(seed % 2 ? 'e1d2b9' : 'd9cbb3');
  for (let j = 0; j < ids.length; j += 3)
    tri(out, 'stone', ...ids.slice(j, j + 3).map((k) => F.P(...ps[k], 0.012)), col);
}
function window(out, F, u, y, w, h, tier, shutter = true) {
  opening(out, F, u, y, w, h, {
    head: 'round',
    glassSlot: shutter ? 'wood' : 'glass',
    frameSlot: 'render',
    glass: shutter ? W : G,
    frame: C,
    frameWidth: tier ? 0.14 : 0,
    frameDepth: 0.095,
    d: 0.025,
    sill: tier > 0,
    mullions: !shutter && tier > 1 ? 1 : 0,
    transoms: !shutter && tier > 1 ? 3 : 0,
    mullionColor: W,
  });
  if (tier >= 2 && shutter) {
    for (let Y = y + 0.18; Y < y + h - w / 2; Y += 0.24)
      fbox(
        out,
        'wood',
        F,
        u - w / 2 + 0.02,
        u + w / 2 - 0.02,
        Y,
        Y + 0.055,
        0.035,
        0.075,
        rgb('624c3c'),
      );
  }
  if (tier > 1) {
    for (const sy of [y + h - w / 2 - 0.09, y - 0.02])
      fbox(out, 'render', F, u - w / 2 - 0.22, u + w / 2 + 0.22, sy, sy + 0.15, 0.04, 0.18, C);
  }
}
function roof(out, x0, x1, z0, z1, eave, ridge, tier) {
  const mid = (x0 + x1) / 2;
  quad4(out, 'render', [x0, eave, z0], [x1, eave, z0], [x1, eave, z1], [x0, eave, z1], C);
  quad4(out, 'roof', [x0, eave, z0], [x0, eave, z1], [mid, ridge, z1], [mid, ridge, z0], R);
  quad4(out, 'roof', [mid, ridge, z0], [mid, ridge, z1], [x1, eave, z1], [x1, eave, z0], R);
  tri(out, 'render', [x0, eave, z1], [x1, eave, z1], [mid, ridge, z1], C);
  tri(out, 'render', [x1, eave, z0], [x0, eave, z0], [mid, ridge, z0], C);
  if (tier >= 2) {
    for (const x of [x0, x1])
      for (let z = z0; z < z1; z += 0.32) {
        const n = tier === 3 ? 6 : 3,
          rad = 0.11,
          sign = x === x0 ? -1 : 1;
        for (let j = 0; j < n; j++) {
          const a = (Math.PI * j) / n,
            b = (Math.PI * (j + 1)) / n;
          quad4(
            out,
            'roof',
            [x + sign * 0.04, eave + Math.sin(a) * rad, z + Math.cos(a) * rad],
            [x + sign * 0.04, eave + Math.sin(b) * rad, z + Math.cos(b) * rad],
            [x - sign * 0.2, eave + 0.13 + Math.sin(b) * rad, z + Math.cos(b) * rad],
            [x - sign * 0.2, eave + 0.13 + Math.sin(a) * rad, z + Math.cos(a) * rad],
            R,
          );
        }
      }
  }
}
function tower(out, tier) {
  const x0 = -6.42,
    x1 = -1.15,
    z0 = 11.08,
    z1 = 16.4;
  abox(out, 'render', [x0, 0.1, z0], [x1, 23.5, z1], C);
  const faces = [
    facade([x0, z1], [1, 0]),
    facade([x1, z1], [0, -1]),
    facade([x1, z0], [-1, 0]),
    facade([x0, z0], [0, 1]),
  ];
  for (const F of faces) {
    const w = 5.27;
    for (const Y of [10.4, 16.05]) window(out, F, w / 2, Y, 1.6, 3.7, tier, true);
    for (const u of [1.0, 2.635, 4.27]) {
      fbox(out, 'wood', F, u - 0.46, u + 0.46, 21.06, 22.55, 0.018, 0.028, W);
      if (tier) {
        fbox(out, 'render', F, u - 0.58, u - 0.46, 20.98, 22.68, 0, 0.15, C);
        fbox(out, 'render', F, u + 0.46, u + 0.58, 20.98, 22.68, 0, 0.15, C);
        fbox(out, 'render', F, u - 0.58, u + 0.58, 22.55, 22.7, 0, 0.15, C);
        fbox(out, 'render', F, u - 0.58, u + 0.58, 20.98, 21.06, 0, 0.15, C);
      }
    }
    if (tier) {
      for (const Y of [20.25, 20.45, 23.0, 23.23])
        fbox(out, 'render', F, -0.08, w + 0.08, Y, Y + 0.1, 0, 0.15, C);
    }
    if (tier >= 2) {
      for (let y = 1.0; y < 20; y += 0.56)
        for (const u of [0.06, w - 0.5])
          fbox(
            out,
            'render',
            F,
            u,
            u + (Math.round(y / 0.56) % 2 ? 0.48 : 0.3),
            y,
            y + 0.5,
            0,
            0.035,
            rgb('cbbba1'),
          );
      for (let u = 0.2; u < w; u += 0.52)
        fbox(out, 'render', F, u, u + 0.15, 23.15, 23.5, 0.06, 0.27, S);
    }
  }
  roof(out, x0 - 0.32, x1 + 0.32, z0 - 0.3, z1 + 0.3, 23.5, 24.42, tier);
}
function building(out, tier) {
  extrude(out, 'stone', parts[0].outline, -0.55, 0.08, S);
  // Long single nave, with an open southwest vestibule in the independently mapped envelope.
  abox(out, 'render', [-6.43, 0.08, -20.1], [6.43, 8.0, 16.4], C);
  abox(out, 'render', [-6.43, 0.08, 16.4], [-2.15, 8.0, 20.38], C);
  abox(out, 'render', [2.15, 0.08, 16.4], [6.43, 8.0, 20.38], C);
  const F = facade([0, 20.4], [1, 0]),
    r = 2.15,
    spring = 4.6,
    top = 8.05,
    n = [5, 8, 14, 22][tier];
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI) / n,
      b = ((i + 1) * Math.PI) / n,
      u0 = r * Math.cos(b),
      u1 = r * Math.cos(a),
      y0 = spring + r * Math.sin(b),
      y1 = spring + r * Math.sin(a);
    quad4(out, 'render', F.P(u0, y0), F.P(u1, y1), F.P(u1, top), F.P(u0, top), C);
    quad4(out, 'render', F.P(u0, y0, -4), F.P(u0, y0), F.P(u1, y1), F.P(u1, y1, -4), C);
    if (tier) {
      const Rr = r + 0.34;
      quad4(
        out,
        'stone',
        F.P(Rr * Math.cos(a), spring + Rr * Math.sin(a), 0.09),
        F.P(Rr * Math.cos(b), spring + Rr * Math.sin(b), 0.09),
        F.P(u0, y0, 0.09),
        F.P(u1, y1, 0.09),
        S,
      );
    }
  }
  for (const x of [-r, r])
    fbox(out, 'stone', F, x < 0 ? x - 0.34 : x, x < 0 ? x : x + 0.34, 0.08, spring, 0, 0.09, S);
  quad4(
    out,
    'stone',
    [-2.15, 0.08, 20.42],
    [2.15, 0.08, 20.42],
    [2.15, 0.08, 16.35],
    [-2.15, 0.08, 16.35],
    S,
  );
  opening(out, facade([0, 16.43], [1, 0]), 0, 0.11, 2.55, 4.2, {
    head: 'round',
    glassSlot: 'wood',
    frameSlot: 'stone',
    glass: W,
    frame: S,
    frameWidth: 0.14,
    frameDepth: 0.08,
    sill: false,
  });
  abox(out, 'render', [-6.43, 7.95, -20.1], [6.43, 8.06, 20.38], C);
  roof(out, -6.7, 6.7, -20.4, 20.38, 8.05, 12.0, tier);
  // Three round-headed choir openings and a stone-edged triangular front pediment.
  for (const [u, h] of [
    [-1.75, 1.7],
    [0, 2.4],
    [1.75, 1.7],
  ])
    window(out, F, u, 8.2, 0.95, h, tier, false);
  if (tier) {
    slant(out, F, [-6.65, 8.02], [0, 12.0], 0.22, 0.18, S);
    slant(out, F, [0, 12.0], [6.65, 8.02], 0.22, 0.18, S);
    for (const y of [3.5, 3.72, 7.8]) {
      for (const [u0, u1] of [
        [-6.45, -2.5],
        [2.5, 6.45],
      ])
        fbox(out, 'stone', F, u0, u1, y, y + 0.13, 0, 0.12, S);
    }
    for (const x of [-6.3, -2.9, 2.9, 6.12])
      fbox(out, 'stone', F, x - 0.18, x + 0.18, 0.1, 8.0, 0.01, 0.07, S);
  }
  if (tier >= 2) {
    for (const s of [-1, 1])
      for (const y of [0.5, 4.4]) {
        const x = s * 4.4;
        for (const yy of [y, y + 2.5])
          fbox(out, 'render', F, x - 1.1, x + 1.1, yy, yy + 0.045, 0.015, 0.04, C);
        for (const xx of [x - 1.1, x + 1.1])
          fbox(out, 'render', F, xx, xx + 0.045, y, y + 2.5, 0.015, 0.04, C);
      }
    for (const x of [-5.9, -2.8, 2.8, 5.9]) patch(out, F, x, 0.1, 0.7, 3.4, Math.round(x));
    // Low dark iron gate, behind the outer arch, leaves the vestibule's genuine depth visible.
    const gate = facade([0, 20.14], [1, 0]);
    for (let x = -2.05; x < 2.1; x += 0.22)
      fbox(out, 'metal', gate, x - 0.018, x + 0.018, 0.12, 2.1, 0, 0.036, M);
    for (const y of [0.18, 1.25, 1.8])
      fbox(out, 'metal', gate, -2.08, 2.08, y, y + 0.04, 0, 0.04, M);
  }
  // The southeast street elevation carries pilasters and shuttered high windows.
  for (const sign of [-1, 1]) {
    const F = facade([sign * 6.45, sign > 0 ? 20.3 : -20.1], [0, -sign]);
    const length = 40.4;
    for (let j = 0; j < 6; j++) {
      const u = 4 + j * 6.4;
      if (tier || j % 2 === 0) {
        if (j === 3)
          opening(out, F, u, 0.15, 1.5, 3.1, {
            head: 'flat',
            glassSlot: 'wood',
            frameSlot: 'stone',
            glass: W,
            frame: S,
            frameWidth: tier ? 0.17 : 0,
            frameDepth: 0.12,
            sill: false,
          });
        window(out, F, u, 5.15, 1.05, 1.9, tier, true);
      }
    }
    if (tier) {
      for (const y of [4.25, 4.47, 7.85]) fbox(out, 'stone', F, 0, length, y, y + 0.12, 0, 0.12, S);
      for (let u = 0; u < length; u += 6.4)
        fbox(out, 'stone', F, u, u + 0.34, 0.08, 7.8, 0, 0.055, S);
    }
    if (tier >= 2)
      for (let j = 0; j < 10; j++) {
        patch(out, F, j * 4 + 0.5, 0.15, 1.2 + (j % 3) * 0.55, 1.5 + (j % 4) * 0.4, j);
        if (j % 2 === 0) patch(out, F, j * 4 + 1.4, 6.3, 1.25, 1.4, j + 1);
      }
  }
  tower(out, tier);
}
export const buildSkyline = outward((out) => building(out, 0));
export const buildDistrict = outward((out) => building(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => building(out, 2));
export const buildCloseup = outward((out) => building(out, 3));
export const buildMaster = buildCloseup;
