import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.96 },
  soffit: { slot: 'trim', graph: 'concrete_boardformed', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#e9eff1', roughness: 0.44 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.84 },
  terrace: { slot: 'roof', graph: 'stone_ashlar', roughness: 0.97 },
};
const C = {
  brick: rgb('a8807d'),
  lightBrick: rgb('b8918a'),
  darkBrick: rgb('9d7673'),
  mottled: rgb('b48b85'),
  pale: rgb('c9cbd0'),
  warm: rgb('c2bbb0'),
  concrete: rgb('b6b8bd'),
  edge: rgb('9d9b90'),
  terrace: rgb('afaca6'),
  cap: rgb('85847c'),
  glass: rgb('617178'),
  blind: rgb('a09c8d'),
  smoke: rgb('4a5559'),
  frame: rgb('dadad0'),
  rail: rgb('8f9695'),
  dark: rgb('676863'),
};
const offices = [
  [-27, 33, 19, 21, 19],
  [-17.1, 11.62, 21.7, 21.7, 22.5],
  [-4.1, -10.62, 23.14, 23.14, 26],
  [11, -31, 25, 25, 29.5],
  [36.73, -51, 28, 27, 33],
];
const hinges = [
  [-13.5, 26.11],
  [-2.5, 4.1],
  [12.45, -16.81],
  [32.86, -37],
];
const { plan } = site;
const podium = 4.34,
  first = podium + 0.15,
  step = 3.05,
  stories = 6,
  top = first + step * stories;
const floorColor = ['brick', 'lightBrick', 'brick', 'darkBrick', 'brick'];
function tinted(c, seed, f = 0.078) {
  const u = 1 + f * ((Math.imul(seed + 97, 0x3c8447d9) >>> 16) / 32767 - 1);
  return c.map((q) => q * u);
}
function shape(x, z, w, h, degrees) {
  const a = (degrees * Math.PI) / 180,
    co = Math.cos(a),
    si = Math.sin(a);
  return outwardRing(
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([i, j]) => [
      x + (w * i * co) / 2 + (h * j * si) / 2,
      z + (w * i * si) / 2 - (h * j * co) / 2,
    ]),
  );
}
function topSurface(out, slot, ring, holes, y, c) {
  const points = [ring, ...holes].flat(),
    starts = holes.map((_, i) => ring.length + holes.slice(0, i).reduce((n, a) => n + a.length, 0));
  const ix = earcut(points.flat(), starts);
  const p = (v) => [v[0], y, v[1]];
  for (let j = 0; j < ix.length; j += 3) {
    const a = points[ix[j]],
      b = points[ix[j + 1]],
      d = points[ix[j + 2]];
    const cross = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
    if (Math.abs(cross) < 0.000001) continue;
    if (cross > 0) tri(out, slot, p(a), p(d), p(b), c);
    else tri(out, slot, p(a), p(b), p(d), c);
  }
}
function line(out, F, slot, a, b, y0, y1, d, c) {
  if (b - a < 0.003 || y1 - y0 < 0.003) return;
  quad4(out, slot, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), c);
}
function roof(out, ring, y0, y1, stage) {
  topSurface(out, 'terrace', ring, [], y1, C.terrace);
  for (const [i, a] of ring.entries()) {
    const F = wallFace(a, ring[(i + 1) % ring.length]);
    line(out, F, 'concrete', 0, F.length, y0, y1, 0, tinted(C.edge, i * 43, 0.045));
    if (stage >= 1) line(out, F, 'metal', 0, F.length, y1 - 0.04, y1 + 0.085, 0.032, C.cap);
  }
}
function podiumWalls(out, stage) {
  const ring = outwardRing(plan);
  topSurface(out, 'terrace', ring, [], podium, C.terrace);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length],
      F = wallFace(a, b);
    const w = F.length;
    line(out, F, 'concrete', 0, w, -5, podium, 0, tinted(C.concrete, i * 219, 0.042));
    if (stage > 0 && (w > 5.7 || i % 4 === 0)) {
      for (const [j, y] of [-2.3, -0.65, 0.98, 2.59, 4.14].entries()) {
        line(out, F, 'soffit', 0, w, y, y + 0.043, 0.029, tinted(C.edge, 193 * i + 37 * j, 0.05));
      }
      if (w > 9.1) {
        const n = Math.floor(w / 8.9);
        for (let j = 1; j <= n; j++) {
          const x = (w * j) / (n + 1),
            height = 2.18;
          if (i < 8 && stage >= 1) {
            const G = wallFace(
              F.P(x - 0.8, 0, 0.034).filter((_, k) => k !== 1),
              F.P(x + 0.8, 0, 0.034).filter((_, k) => k !== 1),
            );
            porthole(out, G, 0.426, 1.97, stage);
            continue;
          }
          fbox(
            out,
            'soffit',
            F,
            x - 1.19,
            x + 1.19,
            -0.23,
            height,
            -0.016,
            0.04,
            tinted(C.edge, j * 113 + i * 29),
          );
          line(
            out,
            F,
            'glass',
            x - 1.08,
            x + 1.08,
            -0.09,
            height - 0.16,
            0.102,
            tinted(C.glass, j * 73 + i * 157),
          );
          if (stage >= 2) {
            for (const u of [x - 1.07, x, x + 1.07])
              line(out, F, 'metal', u - 0.035, u + 0.035, -0.09, height - 0.16, 0.134, C.frame);
          }
        }
      }
    }
    if (stage >= 2 && w > 2.6) {
      line(out, F, 'concrete', 0, w, podium - 0.13, podium + 0.15, 0.057, C.pale);
      if (i % 4 !== 1)
        line(out, F, 'metal', 0.04, w - 0.04, podium + 0.14, podium + 0.26, 0.085, C.rail);
    }
  }
}
function brickBlock(out, bounds, stage, i) {
  const polygon = shape(...bounds),
    upper = top + 0.15 * ((i + 2) % 3),
    basetint = C[floorColor[i]];
  for (const [j, a] of polygon.entries()) {
    const F = wallFace(a, polygon[(j + 1) % polygon.length]),
      w = F.length;
    const tint = tinted(basetint, j * 21 + i * 193, 0.035);
    let wallY = podium - 0.061;
    if (stage < 2) line(out, F, 'brick', 0, w, wallY, upper, 0, tint);
    const storiesStep = stage === 0 ? 2 : 1;
    for (let k = 0; k < stories; k += storiesStep) {
      const y = first + k * step,
        offset = stage >= 2 ? -0.155 : stage === 0 ? 0.045 : 0.083;
      const low = y + 0.52,
        high = y + (stage === 0 ? 2.21 : 2.38);
      if (stage >= 2) {
        const left = 0.72,
          right = w - 0.72;
        line(out, F, 'brick', 0, w, wallY, low, 0, tint);
        line(out, F, 'brick', 0, left, low, high, 0, tint);
        line(out, F, 'brick', right, w, low, high, 0, tint);
        wallY = high;
        if (stage >= 3) {
          quad4(
            out,
            'brick',
            F.P(left, low, 0),
            F.P(left, low, offset),
            F.P(left, high, offset),
            F.P(left, high, 0),
            C.darkBrick,
          );
          quad4(
            out,
            'brick',
            F.P(right, low, offset),
            F.P(right, low, 0),
            F.P(right, high, 0),
            F.P(right, high, offset),
            C.darkBrick,
          );
          quad4(
            out,
            'concrete',
            F.P(left, low, 0),
            F.P(right, low, 0),
            F.P(right, low, offset),
            F.P(left, low, offset),
            C.pale,
          );
          quad4(
            out,
            'brick',
            F.P(right, high, 0),
            F.P(left, high, 0),
            F.P(left, high, offset),
            F.P(right, high, offset),
            C.darkBrick,
          );
        }
      }
      line(
        out,
        F,
        'glass',
        0.72,
        w - 0.72,
        low,
        high,
        offset,
        tinted(C.glass, j * 93 + i * 47 + k * 119, 0.086),
      );
      if (stage === 0) continue;
      const openings = Math.round(w / (stage === 1 ? 4.9 : 1.35));
      const span = (w - 1.44) / openings;
      for (let t = 0; t < openings; t++) {
        const x = 0.72 + t * span;
        if (stage >= 2 && t % 7 === 3)
          line(
            out,
            F,
            'glass',
            x + 0.026,
            x + span - 0.026,
            low + 0.04,
            high - 0.039,
            offset + 0.027,
            tinted(C.blind, k * 47 + j * 419 + t * 7),
          );
        line(out, F, 'metal', x - 0.032, x + 0.033, low, high, offset + 0.083, C.frame);
      }
      line(out, F, 'metal', 0.68, w - 0.68, low - 0.043, low + 0.03, offset + 0.087, C.frame);
      if (stage >= 2)
        line(out, F, 'metal', 0.68, w - 0.68, high - 0.027, high + 0.044, offset + 0.087, C.frame);
      if (stage >= 2) {
        line(
          out,
          F,
          'metal',
          0.71,
          w - 0.71,
          low + 0.43,
          low + 0.469,
          offset + 0.097,
          tinted(C.frame, i * 79 + k * 43, 0.07),
        );
        for (const u of [0.715, w - 0.715])
          line(
            out,
            F,
            'brick',
            u - 0.071,
            u + 0.071,
            y + 0.32,
            y + 2.47,
            0.134,
            tinted(C.darkBrick, j * 91 + i * 23 + k * 113),
          );
      }
    }
    if (stage >= 2) {
      line(out, F, 'brick', 0, w, wallY, upper, 0, tint);
      for (let k = 0; k < (stage === 2 ? 18 : 37); k++) {
        const mix = ((Math.imul(k + 193 + i * 43 + j * 71, 0x472bc221) >>> 16) % 65521) / 65521;
        const x = 0.21 + (w - 0.83) * mix,
          y = first + 0.22 + step * (k % 6) + 0.11 * (k % 4) + (k % 3 === 1 ? 2.43 : 0);
        line(
          out,
          F,
          'brick',
          x,
          x + 0.11 + (k % 6) * 0.019,
          y,
          y + 0.045,
          0.015,
          tinted(C.mottled, i * 113 + j * 29 + k * 71, 0.075),
        );
      }
    }
  }
  roof(
    out,
    shape(bounds[0], bounds[1], bounds[2] + 0.16, bounds[3] + 0.16, bounds[4]),
    upper - 0.28,
    upper + 0.19,
    stage,
  );
  if (stage >= 2 && i % 2 === 0) {
    const [x, z] = bounds;
    roof(out, shape(x - 0.67, z + 0.61, 2.22, 2.59, bounds[4]), upper + 0.16, upper + 0.48, stage);
  }
}
function porthole(out, F, r, y, stage) {
  const u = F.length * 0.5,
    n = stage <= 1 ? 6 : 16;
  const dark = F.P(u, y, 0.062);
  for (let k = 0; k < n; k++) {
    const a = (k * 2 * Math.PI) / n,
      b = ((k + 1) * 2 * Math.PI) / n;
    const hole = (t, s, d) => F.P(u + r * s * Math.cos(t), y + r * s * Math.sin(t), d);
    tri(out, 'glass', dark, hole(a, 1, 0.064), hole(b, 1, 0.064), C.smoke);
    if (stage >= 1)
      quad4(
        out,
        'metal',
        hole(a, 1, 0.11),
        hole(a, 1.19, 0.13),
        hole(b, 1.19, 0.13),
        hole(b, 1, 0.11),
        C.frame,
      );
  }
}
function stairTower(out, [x, z], stage, index) {
  const r = 3.75,
    y = top + 1.72 + (index % 2) * 0.097,
    n = [10, 16, 24, 32][stage];
  const ring = outwardRing(
    Array.from({ length: n }, (_, i) => [
      x + r * Math.cos((2 * Math.PI * i) / n),
      z + r * Math.sin((2 * Math.PI * i) / n),
    ]),
  );
  for (const [i, p] of ring.entries()) {
    const F = wallFace(p, ring[(i + 1) % ring.length]);
    const select = i === 0 || i === Math.floor(0.19 * n) || i === Math.floor(0.81 * n);
    line(
      out,
      F,
      'brick',
      0,
      F.length,
      podium - 0.028,
      y,
      0,
      tinted(C.darkBrick, i * 37 + index * 191, 0.066),
    );
    line(
      out,
      F,
      'glass',
      0.006,
      F.length - 0.006,
      y - 0.88,
      y - 0.29,
      0.042,
      tinted(C.smoke, i * 13 + index * 53, 0.08),
    );
    if (stage >= 2 && i % 2 === 0)
      line(
        out,
        F,
        'metal',
        F.length * 0.51 - 0.024,
        F.length * 0.51 + 0.023,
        y - 0.88,
        y - 0.29,
        0.058,
        C.frame,
      );
    if (stage >= 1 && select) {
      const c = [x + (r + 0.018) * F.normal[0], z + (r + 0.018) * F.normal[1]];
      const a = c.map((v, k) => v - 1.02 * F.along[k]),
        b = c.map((v, k) => v + 1.02 * F.along[k]);
      const frame = wallFace(a, b);
      for (let floor = 0; floor < stories; floor += stage === 1 ? 3 : 1)
        porthole(out, frame, 0.649, first + floor * step + 1.23, stage);
    }
  }
  const ringSkirt = r + 0.13;
  lathe(
    out,
    'concrete',
    [x, z],
    [
      [y - 0.06, ringSkirt, ringSkirt],
      [y + 0.16, ringSkirt, ringSkirt],
      [y + 0.25, r - 0.21, r - 0.21],
    ],
    n,
    C.concrete,
  );
  topSurface(out, 'terrace', ring, [], y + 0.248, C.terrace);
}
function terraceRail(out, stage) {
  if (stage < 2) return;
  const ids = [22, 23, 24, 25, 26, 27, 28, 29, 30];
  for (let i = 1; i < ids.length; i++) {
    const a = plan[ids[i - 1]],
      b = plan[ids[i]],
      F = wallFace(a, b),
      len = F.length;
    const P = (t, y) => F.P(t, y, -0.105);
    for (const y of [0.91, 0.4])
      beam(out, 'metal', P(0.03, podium + y), P(len - 0.022, podium + y), 0.041, 0.047, C.rail);
    for (let k = 0; k <= Math.floor(len / 1.23); k++) {
      const t = Math.min(len - 0.07, 0.07 + 1.23 * k);
      beam(out, 'metal', P(t, podium), P(t, podium + 0.93), 0.038, 0.041, C.rail);
    }
  }
}
function circulation(out, stage) {
  for (let i = 1; i < offices.length; i++) {
    const [a, b] = [offices[i - 1], offices[i]];
    const x = b[0] - a[0],
      z = b[1] - a[1],
      bearing = (Math.atan2(x, -z) * 180) / Math.PI;
    const ring = shape((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 7.3, Math.hypot(x, z), bearing);
    for (const [j, p] of ring.entries()) {
      const F = wallFace(p, ring[(j + 1) % ring.length]);
      line(
        out,
        F,
        'brick',
        0,
        F.length,
        podium - 0.02,
        top - 0.33,
        0,
        tinted(C.darkBrick, 81 * i + 13 * j, 0.056),
      );
    }
    roof(out, ring, top - 0.38, top - 0.19, stage);
  }
}
function build(out, stage) {
  podiumWalls(out, stage);
  circulation(out, stage);
  offices.forEach((b, i) => {
    brickBlock(out, b, stage, i);
  });
  hinges.forEach((q, i) => {
    stairTower(out, q, stage, i);
  });
  terraceRail(out, stage);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
