import {
  abox,
  fbox,
  quad4,
  tri,
  facade,
  opening,
  rgb,
  lathe,
  outwardRing,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { outline } from './outline-data.mjs';
export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  stone: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.85 },
  metal: { slot: 'roof', graph: 'metal_bronze_cast', roughness: 0.7, metallic: 0.65 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4, metallic: 0.1 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.88 },
};
const B = rgb('c7a383'),
  B2 = rgb('b79275'),
  S = rgb('c9c8b1'),
  R = rgb('65796f'),
  M = rgb('51554e'),
  G = rgb('354c51'),
  W = rgb('51483d');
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
      [...a.slice(0, 1), low, a[1]],
      [b[0], low, b[1]],
      [b[0], high, b[1]],
      [a[0], high, a[1]],
      color,
    );
  }
  cap(out, slot, ring, high, color);
}

function ring(out, slot, x, z, y, r, h, color, n) {
  lathe(
    out,
    slot,
    [x, z],
    [
      [y, r, r],
      [y + h, r, r],
    ],
    n,
    color,
  );
}
function cross(out, x, y, z, h, tier) {
  abox(out, 'metal', [x - 0.055, y, z - 0.055], [x + 0.055, y + h, z + 0.055], M);
  abox(
    out,
    'metal',
    [x - h * 0.32, y + h * 0.58, z - 0.055],
    [x + h * 0.32, y + h * 0.65, z + 0.055],
    M,
  );
  if (tier > 1)
    for (const [dx, dy] of [
      [0, h],
      [h * 0.32, h * 0.615],
      [-h * 0.32, h * 0.615],
    ]) {
      ring(out, 'metal', x + dx, z, y + dy - 0.1, 0.11, 0.2, S, 6);
    }
}
function pane(out, F, u, y, w, h, tier) {
  if (tier === 0) {
    quad4(
      out,
      'glass',
      F.P(u - w / 2, y, 0.035),
      F.P(u + w / 2, y, 0.035),
      F.P(u + w / 2, y + h, 0.035),
      F.P(u - w / 2, y + h, 0.035),
      G,
    );
    return;
  }
  const r = w / 2,
    n = [3, 4, 6, 8][tier],
    Y = y + h - r,
    P = (a, R, d) => F.P(u + R * Math.cos(a), Y + R * Math.sin(a), d);
  quad4(
    out,
    'glass',
    F.P(u - r, y, 0.04),
    F.P(u + r, y, 0.04),
    F.P(u + r, Y, 0.04),
    F.P(u - r, Y, 0.04),
    G,
  );
  for (let j = 0; j < n; j++) {
    const a = (j * Math.PI) / n,
      b = ((j + 1) * Math.PI) / n;
    tri(out, 'glass', F.P(u, Y, 0.04), P(a, r, 0.04), P(b, r, 0.04), G);
    quad4(
      out,
      'stone',
      P(a, r + 0.12, 0.075),
      P(b, r + 0.12, 0.075),
      P(b, r, 0.075),
      P(a, r, 0.075),
      S,
    );
  }
  for (const q of [-1, 1])
    quad4(
      out,
      'stone',
      F.P(u + q * r - 0.06, y, 0.075),
      F.P(u + q * r + 0.06, y, 0.075),
      F.P(u + q * r + 0.06, Y, 0.075),
      F.P(u + q * r - 0.06, Y, 0.075),
      S,
    );
  if (tier >= 2) {
    const n = Math.max(2, Math.floor((h - 0.7) / 0.56));
    for (let j = 0; j < n; j++) {
      const cy = y + 0.5 + j * 0.57,
        r = w * 0.37,
        steps = tier === 3 ? 10 : 4;
      for (let k = 0; k < steps; k++) {
        const a = (k * 2 * Math.PI) / steps,
          b = ((k + 1) * 2 * Math.PI) / steps,
          P = (t, R) => F.P(u + Math.cos(t) * R, cy + Math.sin(t) * R, 0.09);
        quad4(out, 'stone', P(a, r + 0.035), P(b, r + 0.035), P(b, r - 0.03), P(a, r - 0.03), S);
      }
    }
  }
}
function curvedWindows(out, x, z, r, y, h, tier, n, full = true) {
  for (let j = 0; j < n; j++) {
    const t = full ? (2 * Math.PI * j) / n : (Math.PI * (j + 0.5)) / n;
    const F = facade([x + r * Math.cos(t), z + r * Math.sin(t)], [Math.sin(t), -Math.cos(t)]);
    pane(out, F, 0, y, tier ? 0.64 : 0.72, h, tier);
  }
}
function dome(out, x, z, y, r, height, tier, major = false) {
  const sides = [8, 10, 20, 32][tier],
    steps = [2, 3, 6, 10][tier],
    layers = [];
  for (let j = 0; j <= steps; j++) {
    const t = ((j / steps) * Math.PI) / 2;
    layers.push([y + height * Math.sin(t), r * Math.cos(t), r * Math.cos(t)]);
  }
  lathe(out, 'metal', [x, z], layers, sides, M);
  if (tier) {
    for (let j = 0; j <= steps; j++) {
      const [Y, rr] = layers[j];
      if (rr < 0.2) continue;
      lathe(
        out,
        'metal',
        [x, z],
        [
          [Y, rr + 0.035, rr + 0.035],
          [Y + 0.045, rr + 0.035, rr + 0.035],
        ],
        sides,
        major ? rgb('777c6c') : S,
      );
    }
    const ribs = tier >= 2 ? (major ? 12 : 8) : 0;
    for (let k = 0; k < ribs; k++) {
      const a = (k * 2 * Math.PI) / ribs,
        w = 0.04;
      for (let j = 0; j < layers.length - 1; j++) {
        const [y0, r0] = layers[j],
          [y1, r1] = layers[j + 1],
          P = (r, Y, ang) => [x + (r + 0.055) * Math.cos(ang), Y, z + (r + 0.055) * Math.sin(ang)];
        quad4(
          out,
          'metal',
          P(r0, y0, a - w / (r0 + 0.1)),
          P(r1, y1, a - w / (r1 + 0.1)),
          P(r1, y1, a + w / (r1 + 0.1)),
          P(r0, y0, a + w / (r0 + 0.1)),
          S,
        );
      }
    }
  }
  cross(out, x, y + height - 0.03, z, major ? 1.5 : 0.85, tier);
}
function drum(out, x, z, y, r, h, tier, major = false) {
  const sides = [8, 10, 20, 32][tier];
  ring(out, 'brick', x, z, y, r, h, B, sides);
  ring(out, 'stone', x, z, y - 0.22, r + 0.23, 0.24, S, sides);
  ring(out, 'stone', x, z, y + h - 0.15, r + 0.3, 0.38, S, sides);
  if (tier) {
    const n = tier === 1 ? (major ? 10 : 6) : major ? 12 : 8;
    curvedWindows(out, x, z, r + 0.035, y + 0.8, h - 1.6, tier, n);
    if (tier >= 2)
      for (let j = 0; j < n; j++) {
        const a = ((j + 0.5) * Math.PI * 2) / n;
        ring(
          out,
          'stone',
          x + (r + 0.13) * Math.cos(a),
          z + (r + 0.13) * Math.sin(a),
          y + 0.6,
          0.1,
          h - 1.1,
          S,
          6,
        );
      }
    if (tier >= 2)
      for (let j = 0; j < n * 3; j++) {
        const a = (j * Math.PI * 2) / (n * 3);
        ring(
          out,
          'stone',
          x + (r + 0.21) * Math.cos(a),
          z + (r + 0.21) * Math.sin(a),
          y + h + 0.25,
          0.09,
          0.27,
          S,
          5,
        );
      }
  }
  dome(out, x, z, y + h + 0.3, r + 0.12, major ? 4.3 : 1.9, tier, major);
}
function halfRoof(out, x, z, r, y, h, tier) {
  const n = [6, 10, 18, 28][tier];
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI) / n,
      b = ((i + 1) * Math.PI) / n,
      P = (t, R, Y) => [x + Math.cos(t) * R, Y, z + Math.sin(t) * R];
    tri(out, 'roof', P(a, r, y), [x, y + h, z], P(b, r, y), R);
  }
  if (tier)
    for (let j = 0; j < 5; j++) {
      const t = j / 5,
        rr = r * (1 - t),
        Y = y + h * t;
      for (let i = 0; i < n; i++) {
        const a = (i * Math.PI) / n,
          b = ((i + 1) * Math.PI) / n;
        quad4(
          out,
          'roof',
          [x + rr * Math.cos(a), Y, z + rr * Math.sin(a)],
          [x + (rr - 0.05) * Math.cos(a), Y + 0.06, z + (rr - 0.05) * Math.sin(a)],
          [x + (rr - 0.05) * Math.cos(b), Y + 0.06, z + (rr - 0.05) * Math.sin(b)],
          [x + rr * Math.cos(b), Y, z + rr * Math.sin(b)],
          R,
        );
      }
    }
}
function semi(out, x, z, r, y0, y1, tier) {
  const n = [6, 10, 18, 28][tier],
    ring = Array.from({ length: n + 1 }, (_, i) => [
      x + r * Math.cos((i * Math.PI) / n),
      z + r * Math.sin((i * Math.PI) / n),
    ]);
  extrude(out, 'brick', ring, y0, y1, B);
  curvedWindows(out, x, z, r + 0.04, 1.5, 3.7, tier, 3, false);
  if (y1 > 9) curvedWindows(out, x, z, r + 0.04, 7.5, 4.0, tier, 3, false);
  if (tier)
    for (const y of [0.55, 6.2, y1 - 0.3]) {
      const rr = r + 0.12;
      const ring = Array.from({ length: n + 1 }, (_, i) => [
        x + rr * Math.cos((i * Math.PI) / n),
        z + rr * Math.sin((i * Math.PI) / n),
      ]);
      extrude(out, 'stone', ring, y, y + 0.13, S);
    }
  halfRoof(out, x, z, r + 0.28, y1, 0.75 + r * 0.34, tier);
}
function building(out, tier) {
  extrude(out, 'stone', outline, -1.25, 0.45, rgb('aaa99a'));
  extrude(out, 'brick', outline, 0.45, 6.3, B);
  abox(out, 'brick', [-9.12, 0.4, -10.57], [10.15, 14.9, 8.6], B);
  abox(out, 'brick', [-4.32, 0.4, -13.8], [4.4, 9.1, -10.57], B);
  // Semicircular apses face the courtyard on the signed northeast elevation.
  semi(out, 0.5, 10.73, 3.65, 0.45, 12.75, tier);
  semi(out, -4.95, 8.6, 1.65, 0.45, 6.4, tier);
  semi(out, 5.95, 8.6, 1.65, 0.45, 6.4, tier);
  abox(out, 'roof', [-9.35, 14.9, -10.8], [10.38, 15.12, 8.85], R);
  abox(out, 'brick', [-5.2, 15, -6.1], [6.25, 17.2, 5.4], B);
  drum(out, 0.52, -0.35, 17.2, 4.05, 8.55, tier, true);
  for (const x of [-7.2, 8.25])
    for (const z of [-8.5, 6.35]) drum(out, x, z, 15.12, 1.52, 4.05, tier);
  if (tier) {
    for (const y of [6.25, 10.65, 14.68]) {
      abox(out, 'stone', [-9.33, y, -10.8], [10.36, y + 0.18, 8.83], S);
    }
    for (let x = -9; x < 10; x += 2.4) {
      const h = x > -3 && x < 4 ? 2.5 : 1.2;
      abox(out, 'brick', [x, 15.1, 8.3], [x + 0.55, 15.1 + h, 8.85], B2);
    }
    for (const sign of [-1, 1]) {
      const F = facade([sign > 0 ? 10.28 : -9.31, sign > 0 ? 8.6 : -10.57], [0, -sign]);
      for (const u of [2.1, 6.6, 11.1, 15.6]) {
        pane(out, F, u, 1.45, 0.75, 3.75, tier);
        pane(out, F, u, 7.3, 0.75, 3.75, tier);
      }
      if (tier >= 2)
        for (let u = 0.4; u < 19; u += 3.2)
          fbox(out, 'brick', F, u, u + 0.22, 0.5, 14.5, 0, 0.17, B2);
    }
    for (const sign of [-1, 1]) {
      const F = facade([sign > 0 ? -0.0 : 1.03, sign > 0 ? 8.72 : -10.85], [sign, 0]);
      for (const x of [-7.3, 7.3]) {
        pane(out, F, x, 1.5, 0.76, 3.7, tier);
        pane(out, F, x, 7.3, 0.76, 3.7, tier);
      }
    }
    if (tier >= 2) {
      const F = facade([0, 8.65], [1, 0]);
      for (const x of [-8, -5.6, 5.6, 8]) {
        fbox(out, 'brick', F, x - 0.48, x + 0.48, 11.5, 14.4, 0.015, 0.12, B2);
        quad4(
          out,
          'brick',
          F.P(x - 0.3, 11.7, 0.13),
          F.P(x + 0.3, 11.7, 0.13),
          F.P(x + 0.3, 14.05, 0.13),
          F.P(x - 0.3, 14.05, 0.13),
          B,
        );
      }
    }
    const F = facade([4.4, -13.83], [-1, 0]);
    opening(out, F, 4.36, 1.9, 2.1, 4.1, {
      head: 'round',
      glassSlot: 'wood',
      frameSlot: 'stone',
      glass: W,
      frame: S,
      frameWidth: 0.22,
      frameDepth: 0.12,
      sill: false,
    });
    for (let j = 0; j < 3; j++)
      abox(
        out,
        'stone',
        [-1.2, 1.7 + j * 0.07, -14.23 + j * 0.12],
        [1.3, 1.77 + j * 0.07, -13.78],
        S,
      );
    if (tier >= 2) {
      for (const sign of [-1, 1])
        for (let x = -8.8; x < 10; x += 0.44) {
          const z = sign > 0 ? 8.92 : -10.87;
          abox(out, 'stone', [x, 14.5, z - 0.08], [x + 0.19, 14.7, z + 0.08], S);
        }
      for (const x of [-8.8, 9.82])
        for (const z of [-10.33, 8.35]) ring(out, 'metal', x, z, 0, 0.075, 14.7, M, 6);
    }
  }
}
export const buildSkyline = (out) => building(out, 0);
export const buildDistrict = (out) => building(out, 1);
export const buildStreet = (out) => building(out, 2);
export const buildCloseup = (out) => building(out, 3);
export const buildMaster = buildCloseup;
