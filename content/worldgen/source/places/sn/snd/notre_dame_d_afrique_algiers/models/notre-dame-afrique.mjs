/**
 * Notre-Dame d'Afrique, Algiers: a short nave with two round front turrets, a trefoil of three domed
 * apses round a tall drum and dome, four corner buttresses set on the diagonals, a porch with three
 * bays and three small domes, and a sacristy with two slim turrets and a square belfry at the back.
 *
 * Plan from the mapped building parts. Heights are solved from two photographs taken by different
 * people, with the mapped plan as the scale and the horizon at eye level.
 * +Z is the front (north-east); y = 0 is the paving of the forecourt.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  opening,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { graph: 'stone_limestone', slot: 'wall', roughness: 0.88, metallic: 0 },
  base: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.92, metallic: 0 },
  dome: { graph: 'stucco', slot: 'roof', roughness: 0.86, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.85, metallic: 0 },
  tile: { graph: 'tile_glazed', slot: 'trim', roughness: 0.55, metallic: 0 },
  door: { graph: 'wood_vertical', slot: 'door', roughness: 0.8, metallic: 0 },
  iron: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.15 },
  window: {
    localRef: 'palette:#ffffff',
    name: 'windows and shadowed openings',
    slot: 'window',
    roughness: 0.5,
    metallic: 0.02,
  },
};
const stone = rgb('d9c5a2'),
  pale = rgb('e2d2b4'),
  dark = rgb('b8966c'),
  grey = rgb('b5a88f'),
  white = rgb('e6dcca'),
  panel = rgb('bdb096'),
  shade = rgb('9b8362'),
  blue = rgb('98abd0'),
  navy = rgb('3f4a74'),
  mint = rgb('bccdd6'),
  glass = rgb('2e3440'),
  wood = rgb('4a332a'),
  iron = rgb('2b2828');
const FACES = [0, 1, 2, 3];
/** The foundation reaches down the slope below the terrace walls. */
const FOOT = -13;
/** Heights shared by several parts. */
const EAVES = 19,
  TILE_LOW = 15.9,
  TILE_MID = 17.2,
  TILE_TOP = 18.6;
/** Rises of the arched gables: over the front, and over each arm of the crossing. */
const frontArch = (x) => 22 - 2.75 * Math.min(1, (x / 5.9) ** 2);
const armArch = (t) => 20.9 - 1.9 * Math.min(1, (t / 6) ** 2);

/** A turned part over `from..to` radians round a center; angle 0 looks along +x, PI/2 along +z. */
function turned(out, slot, [cx, cz], layers, n, color, from = 0, to = 2 * Math.PI) {
  const p = (a, [y, r]) => [cx + r * Math.cos(a), y, cz + r * Math.sin(a)];
  for (let i = 0; i < n; i++) {
    const a = from + ((to - from) * i) / n,
      b = from + ((to - from) * (i + 1)) / n;
    for (let j = 0; j + 1 < layers.length; j++) {
      const [l, h] = [layers[j], layers[j + 1]];
      if (l[1] < 1e-6 && h[1] < 1e-6) continue;
      if (h[1] < 1e-6) tri(out, slot, p(a, l), p(a, h), p(b, l), color);
      else if (l[1] < 1e-6) tri(out, slot, p(a, l), p(a, h), p(b, h), color);
      else quad4(out, slot, p(a, l), p(a, h), p(b, h), p(b, l), color);
    }
  }
}
/** Facade frame touching a circle at angle a. */
const tangentFrame = ([cx, cz], r, a) =>
  facade([cx + r * Math.cos(a), cz + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
/** A row of leaf-shaped merlons on a circle. */
function palmettes(out, center, r, y, h, n, from = 0, to = 2 * Math.PI) {
  for (let i = 0; i < n; i++) {
    const a = from + ((to - from) * (i + 0.5)) / n,
      w = ((to - from) * r * 0.38) / n;
    const F = tangentFrame(center, r, a);
    const leaf = [[-w * 0.55, 0], [w * 0.55, 0], [w, h * 0.5], [0, h], [-w, h * 0.5]];
    fan(out, 'trim', leaf.map(([u, v]) => F.P(u, y + v, 0.1)), pale);
    fan(out, 'trim', leaf.map(([u, v]) => F.P(-u, y + v, -0.1)), pale);
  }
}
/** Chequered blue tiles on a flat wall frame. */
function tileBand(out, F, u0, u1, level, yLow = TILE_LOW, yTop = TILE_TOP) {
  const mid = yLow + ((TILE_MID - TILE_LOW) / (TILE_TOP - TILE_LOW)) * (yTop - yLow);
  quad4(out, 'tile', F.P(u0, yLow, 0.05), F.P(u1, yLow, 0.05), F.P(u1, mid, 0.05), F.P(u0, mid, 0.05), mint);
  quad4(out, 'tile', F.P(u0, mid, 0.05), F.P(u1, mid, 0.05), F.P(u1, yTop, 0.05), F.P(u0, yTop, 0.05), blue);
  if (level < 2) return;
  const n = Math.max(2, Math.round((u1 - u0) / 0.46)),
    s = (u1 - u0) / n,
    rows = 3,
    r = (yTop - mid) / rows;
  const cell = (a, b, y0, y1, color) =>
    quad4(out, 'tile', F.P(a, y0, 0.09), F.P(b, y0, 0.09), F.P(b, y1, 0.09), F.P(a, y1, 0.09), color);
  for (let j = 0; j < rows; j++)
    for (let i = j % 2; i < n; i += 2) cell(u0 + i * s, u0 + (i + 1) * s, mid + j * r, mid + (j + 1) * r, navy);
  for (let i = 0; i + 1 < n; i += 2) {
    const u = u0 + (i + 1) * s,
      y = (yLow + mid) / 2;
    cell(u - 0.32, u + 0.32, y - 0.11, y + 0.11, navy);
    cell(u - 0.11, u + 0.11, y + 0.11, y + 0.34, navy);
    cell(u - 0.11, u + 0.11, y - 0.34, y - 0.11, navy);
  }
}
/** A round-headed window without a sill; the coarser levels keep only the dark shape. */
function lancet(out, F, u, y, w, h, level, color = glass) {
  if (level < 2) {
    const r = w / 2,
      pts = [[-r, 0], [r, 0], [r, h - r], [0, h], [-r, h - r]];
    fan(out, 'window', pts.map(([a, b]) => F.P(u + a, y + b, 0.06)), color);
    return;
  }
  opening(out, F, u, y, w, h, {
    head: 'round',
    glassSlot: 'window',
    frameSlot: 'trim',
    glass: color,
    frame: pale,
    frameWidth: 0.2,
    frameDepth: 0.14,
    sill: false,
    d: 0.05,
  });
}
/** A sloped capstone across a buttress: `lip` is its front, `back` where the wall goes on. */
function capstone(out, F, u0, u1, top, lip, back, rise, color) {
  const section = [[back - 0.3, top - 0.22], [lip, top - 0.22], [lip, top], [back, top + rise], [back - 0.3, top + rise]];
  const at = (u) => section.map(([d, y]) => F.P(u, y, d));
  const [a, b] = [at(u0), at(u1)];
  for (let i = 0; i < 4; i++) quad4(out, 'trim', a[i], b[i], b[i + 1], a[i + 1], color);
  fan(out, 'trim', b, color);
  fan(out, 'trim', [...a].reverse(), color);
}
/** Little merlons along the top of a wall. */
function merlons(out, F, length, y, h, pitch, level) {
  if (level < 2) return;
  const n = Math.round(length / pitch);
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) * length) / n;
    fbox(out, 'trim', F, u - pitch * 0.3, u + pitch * 0.3, y, y + h, -0.1, 0, pale);
  }
}

function steps(out, level) {
  const n = level > 1 ? 7 : level ? 3 : 1,
    rise = 0.85 / n;
  for (let i = 0; i < n; i++) {
    const t = (2 * i) / Math.max(1, n - 1) + (level ? 0 : 1);
    const [x, q, zb, zs, zf] = [12.1 - t, 8.6 - t * 0.6, 16.3 + t * 0.5, 29.8 - t, 32 - t];
    extrude(
      out,
      'base',
      [[-x, zb], [-x, zs], [-q, zs], [-q, zf], [q, zf], [q, zs], [x, zs], [x, zb]],
      i ? i * rise : FOOT,
      (i + 1) * rise,
      i % 2 ? pale : rgb('d8c2a0'),
    );
  }
}
/** The low panelled block beside the porch. */
function sideBlock(out, s, level) {
  const [x0, x1] = s > 0 ? [6.2, 9.45] : [-9.45, -6.2];
  abox(out, 'wall', [x0, 0.6, 18.3], [x1, 4.15, 27], stone);
  if (!level) return;
  const o = s > 0 ? [0, 0.3] : [-0.3, 0];
  abox(out, 'trim', [x0 + o[0], 0.6, 18], [x1 + o[1], 1.5, 27.3], pale);
  abox(out, 'trim', [x0 + o[0] * 0.6, 4.1, 18.1], [x1 + o[1] * 0.6, 4.42, 27.2], pale);
  const side = s > 0 ? facade([9.45, 27], [0, -1]) : facade([-9.45, 18.3], [0, 1]),
    front = facade([x0, 27], [1, 0]);
  const board = (F, u0, u1) => {
    quad4(out, 'trim', F.P(u0, 1.75, 0.04), F.P(u1, 1.75, 0.04), F.P(u1, 3.75, 0.04), F.P(u0, 3.75, 0.04), panel);
  };
  for (let i = 0; i < 3; i++) board(side, 0.6 + i * 2.6, 2.8 + i * 2.6);
  board(front, s > 0 ? 1 : 0.55, s > 0 ? 2.7 : 2.25);
  merlons(out, side, 8.7, 4.42, 0.5, 0.42, level);
  merlons(out, front, 3.2, 4.42, 0.5, 0.42, level);
  if (level > 1) turned(out, 'trim', [s * 9.3, 26.85], [[4.42, 0.24], [4.95, 0.24], [5.45, 0]], 4, pale, Math.PI / 4, 2.25 * Math.PI);
}
function porch(out, level) {
  const z = 27.2,
    bay = 4.13,
    F = facade([0, z], [1, 0]);
  abox(out, 'wall', [-6.45, 0.6, 21], [6.45, 8.2, z], stone);
  // Arched gables over the three bays and over the two flanks.
  const gable = (P, half, segments) => {
    const arc = Array.from({ length: segments + 1 }, (_, i) => {
      const u = -half + (2 * half * i) / segments;
      return [u, 9.5 - 1.35 * (u / half) ** 2];
    });
    const front = [[-half, 8.1], [half, 8.1], ...[...arc].reverse()];
    fan(out, 'wall', front.map(([u, y]) => P(u, y, 0)), stone);
    fan(out, 'wall', [...front].reverse().map(([u, y]) => P(u, y, -0.5)), stone);
    for (let i = 0; i < segments; i++) {
      const [a, b] = [arc[i], arc[i + 1]];
      quad4(out, 'trim', P(a[0], a[1], 0.18), P(b[0], b[1], 0.18), P(b[0], b[1], -0.5), P(a[0], a[1], -0.5), pale);
      quad4(out, 'trim', P(a[0], a[1] - 0.3, 0.18), P(b[0], b[1] - 0.3, 0.18), P(b[0], b[1], 0.18), P(a[0], a[1], 0.18), pale);
      if (level > 1)
        quad4(out, 'trim', P(b[0], b[1] - 0.3, 0.18), P(a[0], a[1] - 0.3, 0.18), P(a[0], a[1] - 0.3, 0), P(b[0], b[1] - 0.3, 0), pale);
    }
  };
  const seg = level > 1 ? 10 : level ? 4 : 2;
  for (const x of [-bay, 0, bay]) gable((u, y, d) => F.P(x + u, y, d), bay / 2, seg);
  const flanks = [facade([6.45, 24.1], [0, -1]), facade([-6.45, 24.1], [0, 1])];
  for (const G of flanks) gable(G.P, 2.6, seg);
  for (const x of level ? [-bay, 0, bay] : []) {
    turned(out, 'dome', [x, 24.4], [[8, 1.62], [10, 1.62], [10.9, 1.48], [11.6, 0.95], [12, 0]], level > 1 ? 18 : 8, white);
    if (level > 1) turned(out, 'dome', [x, 24.4], [[11.95, 0.12], [12.3, 0.16], [12.6, 0]], 6, dark);
  }
  if (!level) {
    abox(out, 'dome', [-5.6, 8, 23], [5.6, 11.2, 26], white);
    for (const x of [-bay, bay]) quad4(out, 'window', F.P(x - 0.95, 1.6, 0.06), F.P(x + 0.95, 1.6, 0.06), F.P(x + 0.95, 7, 0.06), F.P(x - 0.95, 7, 0.06), wood);
    return;
  }
  for (const x of [-bay, bay]) {
    if (level < 2) {
      lancet(out, F, x, 1.7, 1.9, 6, level, wood);
      continue;
    }
    opening(out, F, x, 1.7, 1.9, 6, {
      head: 'round',
      glassSlot: 'door',
      frameSlot: 'trim',
      glass: wood,
      frame: pale,
      frameWidth: 0.4,
      frameDepth: 0.3,
      sill: false,
      d: 0.06,
      mullions: 1,
      transoms: 1,
      mullionColor: iron,
    });
    for (let i = 0; i < 4; i++) abox(out, 'trim', [x - 1.5 + i * 0.12, 0.8, z], [x + 1.5 - i * 0.12, 0.85 + (4 - i) * 0.2, z + 0.35 + i * 0.3], rgb('e9e4da'));
    // Tracery wheel over the doors.
    turnedRing(out, F, x, 6.75, 0.62, iron);
  }
  opening(out, F, 0, 4.6, 1.95, 3.2, { head: 'round', glassSlot: 'trim', frameSlot: 'trim', glass: grey, frame: pale, frameWidth: 0.3, frameDepth: 0.2, sill: false, d: 0.05 });
  for (const G of flanks) opening(out, G, 0, 4.9, 2.3, 2.6, { head: 'round', glassSlot: 'trim', frameSlot: 'trim', glass: grey, frame: pale, frameWidth: level > 1 ? 0.3 : 0, frameDepth: 0.12, sill: false, d: 0.05 });
  // Outdoor pulpit between the doors.
  const box = (y0, y1, w, d, color) => fbox(out, 'trim', F, -w, w, y0, y1, 0, d, color, { bottom: true });
  box(3.1, 4.75, 0.62, 0.85, pale);
  box(4.75, 4.95, 0.75, 1, pale);
  box(2.8, 3.1, 0.8, 1.05, dark);
  if (level > 1) {
    box(2.4, 2.8, 0.55, 0.75, dark);
    box(1.9, 2.4, 0.3, 0.45, dark);
  }
  // Stepped piers at the corners and between the bays.
  for (const x of [-6.15, 6.15]) {
    fbox(out, 'base', F, x - 0.42, x + 0.42, 0.6, 3.3, 0, 0.75, dark);
    fbox(out, 'wall', F, x - 0.38, x + 0.38, 3.3, 5.2, 0, 0.62, stone);
    fbox(out, 'wall', F, x - 0.36, x + 0.36, 5.2, 7.4, 0, 0.42, stone);
  }
  for (const x of [-bay / 2, bay / 2]) {
    fbox(out, 'base', F, x - 0.45, x + 0.45, 0.6, 3.3, 0, 0.3, dark);
    if (level > 1) fbox(out, 'trim', F, x - 0.26, x + 0.26, 7.3, 8.2, 0, 0.35, pale);
  }
}
function turnedRing(out, F, x, y, r, color) {
  for (let i = 0; i < 12; i++) {
    const [a, b] = [(i * Math.PI) / 6, ((i + 1) * Math.PI) / 6];
    const p = (t, q) => F.P(x + q * Math.cos(t), y + q * Math.sin(t), 0.12);
    quad4(out, 'iron', p(a, r - 0.09), p(a, r), p(b, r), p(b, r - 0.09), color);
  }
}

function nave(out, level) {
  // Side walls carried past the crossing corners, front wall with its arched gable.
  abox(out, 'wall', [-6.9, 0, 5], [6.9, EAVES, 21.6], stone);
  const F = facade([0, 21.6], [1, 0]),
    n = level > 1 ? 20 : level ? 8 : 4;
  const xs = Array.from({ length: n + 1 }, (_, i) => -6.6 + (13.2 * i) / n);
  for (let i = 0; i < n; i++) {
    const [a, b] = [xs[i], xs[i + 1]],
      [ya, yb] = [frontArch(a), frontArch(b)];
    quad4(out, 'wall', F.P(a, 18.5, 0), F.P(b, 18.5, 0), F.P(b, yb, 0), F.P(a, ya, 0), stone);
    quad4(out, 'wall', F.P(b, 18.5, -0.7), F.P(a, 18.5, -0.7), F.P(a, ya, -0.7), F.P(b, yb, -0.7), stone);
    quad4(out, 'trim', F.P(a, ya, 0.3), F.P(b, yb, 0.3), F.P(b, yb, -0.7), F.P(a, ya, -0.7), pale);
    // The vault behind the gable.
    const v = (x) => 21.5 - 2.5 * (x / 6.9) ** 2,
      [ra, rb] = [(a * 6.9) / 6.6, (b * 6.9) / 6.6];
    quad4(out, 'dome', [ra, v(ra), 21], [rb, v(rb), 21], [rb, v(rb), 4], [ra, v(ra), 4], white);
    if (Math.abs(a + b) > 11.4) continue;
    quad4(out, 'trim', F.P(a, ya - 0.45, 0.3), F.P(b, yb - 0.45, 0.3), F.P(b, yb, 0.3), F.P(a, ya, 0.3), pale);
    quad4(out, 'trim', F.P(b, yb - 0.45, 0.3), F.P(a, ya - 0.45, 0.3), F.P(a, ya - 0.45, 0), F.P(b, yb - 0.45, 0), pale);
    const band = (y0, y1, d, color, s = 0) =>
      quad4(out, 'tile', F.P(a + s, ya - y0, d), F.P(b - s, yb - y0, d), F.P(b - s, yb - y1, d), F.P(a + s, ya - y1, d), color);
    band(2.65, 1.65, 0.05, mint);
    band(1.65, 0.45, 0.05, blue);
    if (level < 2) continue;
    const q = (k, y0, y1) => {
      const c = a + ((b - a) * k) / 2,
        e = c + (b - a) / 2;
      quad4(out, 'tile', F.P(c, frontArch(c) - y0, 0.09), F.P(e, frontArch(e) - y0, 0.09), F.P(e, frontArch(e) - y1, 0.09), F.P(c, frontArch(c) - y1, 0.09), navy);
    };
    q(0, 0.85, 0.45);
    q(1, 1.25, 0.85);
    q(0, 1.65, 1.25);
    q(i % 2, 2.3, 2);
    if (i % 4 === 1) for (const u of [a]) fbox(out, 'trim', F, u - 0.1, u + 0.1, frontArch(u) - 2.95, frontArch(u) - 2.65, 0, 0.1, pale);
  }
  const sides = [facade([6.9, 21.6], [0, -1]), facade([-6.9, 6.4], [0, 1])];
  for (const [k, G] of sides.entries()) {
    const at = (z) => (k ? z - 6.4 : 21.6 - z);
    const span = (z0, z1) => [Math.min(at(z0), at(z1)), Math.max(at(z0), at(z1))];
    fbox(out, 'trim', G, ...span(6.6, 20.6), 18.6, EAVES, 0, 0.35, pale, { bottom: true });
    tileBand(out, G, ...span(7.4, 20.5), level);
    if (!level) continue;
    fbox(out, 'base', G, ...span(7.6, 20.4), 0, 2.85, 0, 0.1, dark);
    for (const z of [15.1, 13.6]) lancet(out, G, at(z), 12.1, 0.8, 3.6, level);
    // The deep arch beside the corner buttress reads as a tall shadow.
    opening(out, G, at(8.9), 0.4, 1.7, 13.6, { head: 'round', glassSlot: 'trim', frameSlot: 'trim', glass: shade, frame: pale, frameWidth: level > 1 ? 0.25 : 0, frameDepth: 0.14, sill: false, d: 0.12 });
    // Buttress with three weatherings.
    let y = 0;
    for (const [top, d] of [[6.4, 1.45], [11, 1.05], [15.3, 0.65]]) {
      const [a, b] = span(17.1, 18.6);
      fbox(out, 'wall', G, a, b, y, top, 0, d, stone);
      capstone(out, G, a - 0.1, b + 0.1, top, d + 0.14, Math.max(0.05, d - 0.4), 0.75, pale);
      y = top;
    }
    // Small side chapel with a stepped cap.
    const c = [k ? -6.9 : 6.9, 14.3],
      [f, t] = k ? [Math.PI / 2, 1.5 * Math.PI] : [-Math.PI / 2, Math.PI / 2];
    const m = level > 1 ? 8 : 4;
    turned(out, 'base', c, [[0, 1.75], [2.85, 1.7]], m, dark, f, t);
    turned(out, 'wall', c, [[2.85, 1.6], [6.1, 1.6]], m, stone, f, t);
    turned(out, 'trim', c, [[6.1, 1.6], [6.15, 1.85], [6.45, 1.85], [6.5, 1.5]], m, pale, f, t);
    const cone = level > 1 ? [[6.5, 1.55], [6.95, 1.35], [7, 1.15], [7.5, 1], [7.55, 0.8], [8.1, 0.6], [8.15, 0.4], [8.7, 0]] : [[6.5, 1.5], [8.7, 0]];
    turned(out, 'trim', c, cone, m, pale, f, t);
  }
  if (!level) return;
  for (const x of [-0.85, 0.85]) lancet(out, F, x, 13.7, 0.85, 3.1, level);
  for (const x of [-3.9, 3.9]) if (level > 1) lancet(out, F, x, 12.3, 0.5, 1.7, 1);
}
/** Round front turret or slim back turret: shaft, tiled collar, open lantern, egg-shaped cap, vane. */
function turret(out, center, r, h, level, tiled) {
  const n = level > 1 ? 14 : 6;
  const { shaft, ring, cap, apex } = h;
  if (!level) {
    turned(out, 'wall', center, [[0, r], [ring, r], [ring + 0.6, r + 0.4], [cap, r], [apex, 0]], n, stone);
    return;
  }
  turned(out, 'wall', center, [[0, r], [tiled ? shaft : ring, r]], n, stone);
  if (tiled) {
    turned(out, 'tile', center, [[shaft, r + 0.03], [(shaft + ring) / 2, r + 0.03]], n, mint);
    turned(out, 'tile', center, [[(shaft + ring) / 2, r + 0.03], [ring, r + 0.03]], n, blue);
    if (level > 1)
      for (let j = 0; j < 6; j++)
        for (let i = j % 2; i < 16; i += 2) {
          const y = shaft + 0.15 + (j * (ring - shaft - 0.3)) / 6,
            a = (i * Math.PI) / 8;
          turned(out, 'tile', center, [[y, r + 0.07], [y + 0.42, r + 0.07]], 1, navy, a, a + Math.PI / 8);
        }
    turned(out, 'trim', center, [[shaft - 0.25, r], [shaft - 0.2, r + 0.14], [shaft, r + 0.14], [shaft + 0.02, r]], n, pale);
  }
  const wide = r + 0.4;
  turned(out, 'trim', center, [[ring - 0.05, r], [ring + 0.25, wide], [ring + 0.6, wide], [ring + 0.65, 0]], n, pale);
  if (level > 1) {
    turned(out, 'window', center, [[ring + 0.6, r * 0.45], [cap - 0.5, r * 0.45]], 8, shade);
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) * Math.PI) / 4,
        p = [center[0] + r * 0.84 * Math.cos(a), center[1] + r * 0.84 * Math.sin(a)];
      turned(out, 'trim', p, [[ring + 0.6, 0.11], [cap - 0.75, 0.1], [cap - 0.5, 0.2]], 5, pale);
    }
  } else turned(out, 'window', center, [[ring + 0.6, r * 0.75], [cap - 0.5, r * 0.75]], n, shade);
  turned(out, 'trim', center, [[cap - 0.52, 0], [cap - 0.5, r * 1.02], [cap, r * 1.05]], n, pale);
  const e = apex - cap;
  turned(out, 'dome', center, [[cap, r * 1.05], [cap + e * 0.2, r * 1.06], [cap + e * 0.5, r * 0.88], [cap + e * 0.78, r * 0.5], [apex, 0.05]], n, rgb('dcc9a6'));
  if (level > 1) {
    turned(out, 'iron', center, [[apex - 0.05, 0.05], [apex + 1.4, 0.03]], 4, iron);
    abox(out, 'iron', [center[0] - 0.05, apex + 0.95, center[1] - 0.03], [center[0] + 0.55, apex + 1.25, center[1] + 0.03], iron);
  }
}
/** The Virgin on the gable. */
function statue(out, level) {
  const c = [0, 21.75];
  if (level < 2) {
    turned(out, 'trim', c, [[21, 0.7], [23.3, 0.6], [26, 0]], 4, white);
    return;
  }
  fbox(out, 'trim', facade([0, 21.6], [1, 0]), -0.22, 0.22, 19.2, 22, 0, 0.42, pale, { bottom: true });
  abox(out, 'trim', [-0.5, 21.6, 21.2], [0.5, 23.1, 22.3], pale);
  abox(out, 'trim', [-0.68, 23.1, 21.05], [0.68, 23.3, 22.45], pale);
  turned(out, 'trim', c, [[23.3, 0.44], [24, 0.36], [24.9, 0.4], [25.35, 0.24], [25.45, 0.12]], 10, white);
  turned(out, 'trim', c, [[25.4, 0.12], [25.55, 0.19], [25.75, 0.17], [25.8, 0.24], [26, 0.2]], 8, white);
  for (const s of [-1, 1]) abox(out, 'trim', [Math.min(s * 0.3, s * 0.72), 24.3, 21.95], [Math.max(s * 0.3, s * 0.72), 24.46, 22.25], white);
}

/** Buttress on a diagonal of the crossing; u runs across, d outward from the dome's axis. */
function cornerButtress(out, sx, sz, level) {
  const G = tangentFrame([0, 0], 0, Math.atan2(sz, sx)),
    n = G.normal;
  const block = (slot, w, y0, y1, d, color) => fbox(out, slot, G, -w, w, y0, y1, 8.4, d, color);
  block('wall', 1.15, 0, 20.1, 13.35, stone);
  if (level) {
    block('base', 1.6, FOOT, 0.45, 15, pale);
    block('base', 1.25, 0.45, 2.85, 14.45, dark);
  }
  let y = level ? 2.85 : FOOT;
  for (const [top, d] of level ? [[7.4, 14.25], [11, 13.95], [14.9, 13.65]] : [[11, 14.1]]) {
    block('wall', 1.15, y, top, d, stone);
    if (level) {
      capstone(out, G, -1.3, 1.3, top, d + 0.18, d - 0.3, 0.75, pale);
    }
    y = top;
  }
  // Tiles on both cheeks, a tiled niche between colonnettes, a small gable on top.
  if (level) for (const s of [-1, 1]) {
    const o = G.P(s * 1.15, 0, s < 0 ? 9.2 : 13.2),
      E = facade([o[0], o[2]], [-s * n[0], -s * n[1]]);
    tileBand(out, E, 0, 4, level > 1 ? 2 : 1);
  }
  quad4(out, 'tile', G.P(-0.55, 15.9, 13.42), G.P(0.55, 15.9, 13.42), G.P(0.55, 18.7, 13.42), G.P(-0.55, 18.7, 13.42), blue);
  if (level > 1) {
    for (const [a, b, c, d] of [[-0.5, 16.2, 0, 16.9], [0, 16.9, 0.5, 17.6], [-0.5, 17.6, 0, 18.3]])
      quad4(out, 'tile', G.P(a, b, 13.46), G.P(c, b, 13.46), G.P(c, d, 13.46), G.P(a, d, 13.46), navy);
    for (const u of [-0.85, 0.85]) {
      const c = G.P(u, 0, 13.6);
      turned(out, 'trim', [c[0], c[2]], [[15.7, 0.16], [18.3, 0.14], [18.6, 0.26]], 6, pale);
    }
  }
  if (level) fbox(out, 'trim', G, -1.25, 1.25, 18.6, 19.2, 8.4, 13.85, pale, { bottom: true });
  fan(out, 'trim', [G.P(-1.15, 19.2, 13.8), G.P(1.15, 19.2, 13.8), G.P(0.75, 20.2, 13.8), G.P(0, 20.7, 13.8), G.P(-0.75, 20.2, 13.8)], pale);
  if (level) fbox(out, 'trim', G, -0.4, 0.4, 20.1, 21, 12.6, 13.6, pale);
  // A low ridged roof runs from the pinnacle to the drum.
  const P = (u, yy, d) => G.P(u, yy, d);
  quad4(out, 'dome', P(-1.15, 20.12, 13.3), P(0, 20.7, 13.3), P(0, 20.7, 5.5), P(-1.15, 20.12, 5.5), white);
  quad4(out, 'dome', P(0, 20.7, 13.3), P(1.15, 20.12, 13.3), P(1.15, 20.12, 5.5), P(0, 20.7, 5.5), white);
}
/** One arm of the crossing with its apse; k turns it: 0 = +x, 1 = -x, 2 = -z. */
function apse(out, k, level) {
  const dir = [0, Math.PI, 1.5 * Math.PI][k],
    c = [Math.cos(dir), Math.sin(dir)];
  const face = 8.6,
    center = [c[0] * 9.3, c[1] * 9.3].map((v) => (k === 2 ? v * 0.83 : v));
  const F = tangentFrame([0, 0], k === 2 ? 7.9 : face, dir),
    n = level > 1 ? 24 : level ? 5 : 3;
  const D = k === 2 ? 7.9 : face;
  fbox(out, 'wall', F, -6.2, 6.2, 0, 18.6, 4 - D, 0, stone);
  for (let i = 0; i < n; i++) {
    const a = -6.3 + (12.6 * i) / n,
      b = -6.3 + (12.6 * (i + 1)) / n,
      [ya, yb] = [armArch(a), armArch(b)];
    quad4(out, 'wall', F.P(a, 18, 0), F.P(b, 18, 0), F.P(b, yb, 0), F.P(a, ya, 0), stone);
    quad4(out, 'dome', F.P(a, ya, 0), F.P(b, yb, 0), F.P(b, yb, 3.5 - D), F.P(a, ya, 3.5 - D), white);
    quad4(out, 'trim', F.P(a, ya - 0.4, 0.3), F.P(b, yb - 0.4, 0.3), F.P(b, yb, 0.3), F.P(a, ya, 0.3), pale);
    quad4(out, 'trim', F.P(a, ya, 0.3), F.P(b, yb, 0.3), F.P(b, yb, 0), F.P(a, ya, 0), pale);
    if (level > 1) quad4(out, 'trim', F.P(b, yb - 0.4, 0.3), F.P(a, ya - 0.4, 0.3), F.P(a, ya - 0.4, 0), F.P(b, yb - 0.4, 0), pale);
    const band = (y0, y1, d, color) => quad4(out, 'tile', F.P(a, ya - y0, d), F.P(b, yb - y0, d), F.P(b, yb - y1, d), F.P(a, ya - y1, d), color);
    band(2.8, 1.7, 0.05, mint);
    band(1.7, 0.4, 0.05, blue);
    if (level > 1) {
      band(i % 2 ? 1.05 : 1.7, i % 2 ? 0.4 : 1.05, 0.09, navy);
      if (i % 3 === 1) band(2.45, 2.05, 0.09, navy);
    }
  }
  const sides = level > 1 ? 22 : level ? 9 : 5,
    from = dir - Math.PI / 2 - 0.1,
    to = dir + Math.PI / 2 + 0.1;
  const T = (slot, layers, color) => turned(out, slot, center, layers, sides, color, from, to);
  if (level) {
    T('base', [[FOOT, 7.25], [0.45, 7.25], [0.46, 6.85]], pale);
    T('base', [[0.45, 6.88], [2.85, 6.8], [2.86, 6.7]], dark);
    T('wall', level > 1 ? [[2.85, 6.7], [5.9, 6.7]] : [[2.85, 6.7], [10.7, 6.7]], stone);
    if (level > 1) {
      T('trim', [[5.9, 6.7], [5.92, 6.78], [6.35, 6.78], [6.4, 6.7]], grey);
      T('wall', [[6.38, 6.7], [10.7, 6.7]], stone);
    }
    T('trim', [[10.6, 6.7], [10.85, 7], [11.25, 7.02], [11.3, 6.2]], pale);
  } else {
    T('base', [[FOOT, 6.9], [2.85, 6.8]], dark);
    T('wall', [[2.85, 6.7], [11.3, 6.85]], stone);
  }
  // The half dome turns on into the wall behind it, so that no slit stays open between them.
  const half = level > 1 ? [[11.25, 6.35], [12.6, 6.2], [14.2, 5.6], [15.8, 4.35], [17, 2.6], [17.6, 1], [17.75, 0]] : level ? [[11.25, 6.35], [13.4, 6], [15.8, 4.35], [17.75, 0]] : [[11.3, 6.6], [14.4, 5.5], [17.7, 0]];
  turned(out, 'dome', center, half, level > 1 ? 40 : level ? 14 : 8, white, dir - Math.PI, dir + Math.PI);
  if (!level) return;
  if (level > 1) palmettes(out, center, 6.9, 11.25, 1, 34, from, to);
  for (const g of [-0.92, 0, 0.92])
    for (const w of level > 1 ? [-0.2, 0, 0.2] : [0]) lancet(out, tangentFrame(center, 6.7, dir + g + w), 0, 8.1, level > 1 ? 0.72 : 2.4, 1.85, level);
  if (level > 1)
    for (let i = 0; i < 36; i++) {
      const a = from + ((to - from) * (i + 0.5)) / 36;
      fbox(out, 'trim', tangentFrame(center, 6.7, a), -0.13, 0.13, 10.35, 10.65, 0, 0.24, pale, { bottom: true });
    }
}
function dome(out, level) {
  const O = [0, 0],
    n = level > 1 ? 32 : level ? 16 : 8;
  turned(out, 'wall', O, [[18.5, 6.15], [23.2, 6.15]], n, stone);
  if (!level) {
    turned(out, 'wall', O, [[23.2, 6.3], [29, 6.8], [29.02, 5.95]], n, shade);
    turned(out, 'dome', O, [[29, 5.95], [33, 5.1], [36.6, 2.8], [38.5, 0]], n, white);
    abox(out, 'iron', [-0.12, 38, -0.12], [0.12, 42.3, 0.12], iron);
    abox(out, 'iron', [-0.95, 40.9, -0.12], [0.95, 41.2, 0.12], iron);
    return;
  }
  turned(out, 'trim', O, [[23.1, 6.15], [23.25, 6.45], [23.6, 6.45], [23.65, 5.9]], n, pale);
  turned(out, 'wall', O, [[23.6, 5.85], [28.1, 5.85]], n, stone);
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8,
      F = tangentFrame(O, 5.85, a),
      half = 1.27;
    lancet(out, F, 0, 24, 0.82, 3, level > 1 ? 2 : 1);
    // Arcade on colonnettes that stand on consoles.
    const C = tangentFrame(O, 6.45, a + Math.PI / 16);
    if (level > 1) fbox(out, 'trim', C, -0.18, 0.18, 24.4, 25.1, -0.62, 0.02, pale, { bottom: true });
    const p = C.P(0, 0, -0.18);
    turned(out, 'trim', [p[0], p[2]], level > 1 ? [[25.1, 0.15], [27, 0.13], [27.3, 0.26]] : [[24.4, 0.16], [27.3, 0.2]], level > 1 ? 6 : 3, pale);
    const A = tangentFrame(O, 6.5, a),
      k = level > 1 ? 6 : 2,
      soffit = level > 1;
    for (let j = 0; j < k; j++) {
      const t0 = Math.PI - (j * Math.PI) / k,
        t1 = Math.PI - ((j + 1) * Math.PI) / k,
        q = (t) => [Math.cos(t) * (half - 0.22), 27.25 + Math.sin(t) * 0.72];
      const [s, e] = [q(t0), q(t1)];
      quad4(out, 'trim', A.P(s[0] * (j ? 1 : 1.2), s[1], 0), A.P(e[0] * (j === k - 1 ? 1.2 : 1), e[1], 0), A.P(e[0] * (j === k - 1 ? 1.2 : 1), 28.15, 0), A.P(s[0] * (j ? 1 : 1.2), 28.15, 0), pale);
      if (soffit) quad4(out, 'trim', A.P(e[0], e[1], 0), A.P(s[0], s[1], 0), A.P(s[0], s[1], -0.6), A.P(e[0], e[1], -0.6), shade);
    }
  }
  turned(out, 'trim', O, [[28.1, 5.85], [28.12, 6.65], [28.45, 6.95], [28.95, 6.98], [29, 5.8]], n, pale);
  if (level > 1) palmettes(out, O, 6.8, 28.95, 0.95, 40);
  turned(
    out,
    'dome',
    O,
    level > 1
      ? [[28.95, 5.95], [30.3, 5.88], [31.7, 5.6], [33.1, 5.08], [34.4, 4.4], [35.6, 3.5], [36.6, 2.6], [37.4, 1.75]]
      : [[28.95, 5.95], [31.7, 5.6], [34.4, 4.4], [37.4, 1.75]],
    n,
    white,
  );
  turned(out, 'trim', O, [[36.9, 2.35], [36.95, 2.55], [37.25, 2.55], [37.3, 1.8]], n, pale);
  turned(out, 'dome', O, [[37.3, 1.9], [38.1, 1.2], [38.5, 0]], n, white);
  if (level > 1) palmettes(out, O, 2.5, 37.2, 0.45, 18);
  const bar = (lo, hi) => abox(out, 'iron', lo, hi, iron);
  bar([-0.13, 38.3, -0.13], [0.13, 42.3, 0.13]);
  bar([-0.95, 40.95, -0.11], [0.95, 41.2, 0.11]);
  if (level > 1) for (const x of [-0.95, 0.95]) bar([x - 0.12, 40.82, -0.13], [x + 0.12, 41.33, 0.13]);
}
function sacristy(out, level) {
  abox(out, 'wall', [-1.9, FOOT, -18.4], [1.9, 9.2, -13], stone);
  abox(out, 'wall', [-6.3, FOOT, -22.3], [6.3, 9.3, -18.2], stone);
  const sides = [
    [facade([6.3, -18.2], [0, -1]), 4.1],
    [facade([-6.3, -22.3], [0, 1]), 4.1],
    [facade([-6.3, -18.2], [1, 0]), 12.6],
    [facade([6.3, -22.3], [-1, 0]), 12.6],
  ];
  for (const [F, l] of level ? sides : []) {
    fbox(out, 'base', F, -0.1, l + 0.1, 0, 2.6, 0, 0.12, dark);
    fbox(out, 'trim', F, -0.2, l + 0.2, 9.1, 9.5, -0.4, 0.22, pale, { bottom: level > 1 });
    merlons(out, F, l, 9.5, 0.55, 0.45, level);
    for (const u of l > 10 ? [2.1, 10.5] : [2.05]) lancet(out, F, u, 4.4, 0.8, 2.6, level);
  }
  turned(out, 'dome', [0, -19.9], [[9.2, 1.9], [10.2, 1.9], [11.4, 1.6], [12.4, 0.9], [12.8, 0]], level > 1 ? 16 : level ? 8 : 5, white);
  for (const s of [-1, 1]) turret(out, [s * 2.95, -16.3], 0.95, { shaft: 13, ring: 16.1, cap: 18.9, apex: 21 }, level, false);
  // Belfry.
  const [x, z0, z1] = [2, -25.6, -21.8];
  abox(out, 'wall', [-x, FOOT, z0], [x, 25.4, z1], stone);
  const F4 = [facade([-x, z1], [1, 0]), facade([x, z1], [0, -1]), facade([x, z0], [-1, 0]), facade([-x, z0], [0, 1])];
  for (const i of FACES) {
    const F = F4[i],
      l = i % 2 ? z1 - z0 : 2 * x;
    if (!level) continue;
    for (const u of [l / 2 - 0.62, l / 2 + 0.62]) lancet(out, F, u, 17.4, 0.72, 4.8, level);
    if (level > 1) fbox(out, 'trim', F, -0.1, l + 0.1, 15.8, 16.15, 0, 0.14, pale);
    fbox(out, 'trim', F, -0.3, l + 0.3, 24.6, 25.45, -0.4, 0.35, pale, { bottom: true });
    if (level < 2) continue;
    for (let j = 0; j < 8; j++) fbox(out, 'trim', F, ((j + 0.5) * l) / 8 - 0.13, ((j + 0.5) * l) / 8 + 0.13, 24.1, 24.6, 0, 0.28, pale, { bottom: true });
    for (const u of [0.35, 1.2, l / 2, l - 1.2, l - 0.35]) fbox(out, 'trim', F, u - 0.27, u + 0.27, 25.45, u === l / 2 ? 26.5 : 26.05, 0, 0.3, pale);
  }
  const c = [0, (z0 + z1) / 2],
    n = level > 1 ? 14 : level ? 8 : 5;
  turned(out, 'trim', c, [[25.4, 1.5], [26.9, 1.45], [27, 1.65], [27.3, 1.65]], n, pale);
  turned(out, 'dome', c, [[27.3, 1.45], [28.3, 1.42], [29.4, 1.05], [30.3, 0.5], [30.8, 0]], n, rgb('dcc9a6'));
  if (level) {
    abox(out, 'iron', [-0.06, 30.6, c[1] - 0.06], [0.06, 32.6, c[1] + 0.06], iron);
    abox(out, 'iron', [-0.5, 31.8, c[1] - 0.05], [0.5, 31.95, c[1] + 0.05], iron);
  }
}
function build(out, level) {
  steps(out, level);
  // Foundation down the slope under the nave and the crossing.
  abox(out, 'base', [-6.7, FOOT, -7.5], [6.7, 0, 21.4], dark);
  for (const s of [-1, 1]) sideBlock(out, s, level);
  porch(out, level);
  nave(out, level);
  for (const s of [-1, 1]) turret(out, [s * 6.35, 21.5], 1.15, { shaft: 16.2, ring: 19.2, cap: 22.1, apex: 24.7 }, level, true);
  statue(out, level);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cornerButtress(out, sx, sz, level);
  for (const k of [0, 1, 2]) apse(out, k, level);
  dome(out, level);
  sacristy(out, level);
}
export const buildMaster = outward((out) => build(out, 2), { maxTriangles: 23600 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 3940 });
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 990 });
