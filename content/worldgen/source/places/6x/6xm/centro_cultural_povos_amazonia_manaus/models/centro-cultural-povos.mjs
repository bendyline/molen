/**
 * Main pavilion of the Centro Cultural dos Povos da Amazônia. A wide roof with a deep green rim stands on
 * white columns and red trusses. A round red arcade fills the middle, and white halls with rounded corners
 * and dark glass stand at both ends. Units are metres.
 */
import {
  extrude,
  facade,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { approach, outline, rim } from './site-outline.mjs';

export const surfaces = {
  roof: { slot: 'roof', graph: 'metal_painted', metallic: 0.25, roughness: 0.71 },
  frame: { slot: 'trim', graph: 'metal_painted', metallic: 0.35, roughness: 0.65 },
  deck: { slot: 'trim', graph: 'concrete_panel', roughness: 0.91 },
  walls: { slot: 'wall', graph: 'concrete_plain', roughness: 0.88 },
  base: { slot: 'foundation', graph: 'concrete_boardformed', roughness: 0.93 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.2, roughness: 0.4 },
};

const teal = rgb('46a184');
const seam = rgb('3a8a70');
const roofGreen = rgb('4c8d74');
const soffit = rgb('2c5f4c');
const red = rgb('9c302c');
const steel = rgb('8c2b2a');
const rail = rgb('c23a35');
const white = rgb('eceae4');
const paving = rgb('b9b6ae');
const tile = rgb('cfccc4');
const step = rgb('a9a9a6');
const skirt = rgb('8a8780');
const glass = rgb('2c363a');
const mullion = rgb('14181a');
const woven = rgb('5a4636');
const murals = ['6f7a64', '7d6a58', '5d6f78'].map(rgb);

const FLOOR = approach.platform;
const RIM = 8.95;
const TOP = 11.4;
const RIDGE = 11.88;
const [X0, X1] = [-76.6, 76.66];
const [REAR, FRONT] = [-21.12, 21];
const LINE = 15.4;
const COLUMNS = [-72, -36, 0, 36, 72];
const DRUM = { x: 0, z: 0.6, r: 13, bays: 18 };
const HALLS = [
  [-66, -23],
  [23, 66],
];
const HALL_Z = [-14.4, 13.2];
const HALL_TOP = FLOOR + 8;

function deck(out, tier) {
  const [a, b, c, d] = outline.map(([x, z]) => [x, FLOOR, z]);
  quad4(out, 'deck', d, c, b, a, paving);
  for (let i = 0; i < rim.length; i++) {
    const [p, q] = [rim[i], rim[(i + 1) % rim.length]];
    quad4(out, 'base', p, [p[0], FLOOR, p[2]], [q[0], FLOOR, q[2]], q, skirt);
  }
  if (tier) quad4(out, 'deck', [-22, FLOOR + 0.04, 20.6], [22, FLOOR + 0.04, 20.6], [22, FLOOR + 0.04, -20.6], [-22, FLOOR + 0.04, -20.6], tile);
}

const rimFaces = () => {
  const ring = outwardRing([
    [X0, FRONT],
    [X1, FRONT],
    [X1, REAR],
    [X0, REAR],
  ]);
  return ring.map((p, i) => wallFace(p, ring[(i + 1) % ring.length]));
};

function roof(out, tier) {
  for (const F of rimFaces()) {
    fbox(out, 'roof', F, 0, F.length, RIM, TOP, -0.16, 0, teal, { bottom: true });
    if (tier) fbox(out, 'frame', F, 0.2, F.length - 0.2, RIM + 0.02, RIM + 0.24, -0.42, -0.2, steel, { bottom: true });
    if (tier < 3) continue;
    const n = Math.round(F.length / 1.8);
    for (let i = 1; i < n; i++) {
      const u = (F.length * i) / n;
      quad4(out, 'roof', F.P(u - 0.04, RIM, 0.035), F.P(u + 0.04, RIM, 0.035), F.P(u + 0.04, TOP, 0.035), F.P(u - 0.04, TOP, 0.035), seam);
    }
  }
  const low = TOP - 0.15;
  const [xa, xb, za, zb] = [X0 + 0.1, X1 - 0.1, REAR + 0.1, FRONT - 0.1];
  quad4(out, 'roof', [xa, low, zb], [xb, low, zb], [xb, RIDGE, 0], [xa, RIDGE, 0], roofGreen);
  quad4(out, 'roof', [xb, low, za], [xa, low, za], [xa, RIDGE, 0], [xb, RIDGE, 0], roofGreen);
  tri(out, 'roof', [xb, low, zb], [xb, low, za], [xb, RIDGE, 0], teal);
  tri(out, 'roof', [xa, low, za], [xa, low, zb], [xa, RIDGE, 0], teal);
  const under = low - 0.12;
  quad4(out, 'roof', [xa, under, za], [xb, under, za], [xb, under, zb], [xa, under, zb], soffit);
  if (tier < 2) return;
  const n = tier === 2 ? 24 : 50;
  for (let i = 1; i < n; i++) {
    const x = xa + ((xb - xa) * i) / n;
    const y = (z) => RIDGE - ((RIDGE - low) * Math.abs(z)) / (z > 0 ? zb : -za) + 0.04;
    quad4(out, 'roof', [x - 0.06, y(zb), zb], [x + 0.06, y(zb), zb], [x + 0.06, RIDGE + 0.04, 0], [x - 0.06, RIDGE + 0.04, 0], teal);
    quad4(out, 'roof', [x + 0.06, y(za), za], [x - 0.06, y(za), za], [x - 0.06, RIDGE + 0.04, 0], [x + 0.06, RIDGE + 0.04, 0], teal);
  }
}

/** Flat truss between two plan points: two chords with a zigzag of bars. */
function truss(out, [xa, za], [xb, zb], panels, size, { top = true, bars = true } = {}) {
  const lower = RIM + 0.16;
  const upper = TOP - 0.42;
  const at = (t, y) => [xa + (xb - xa) * t, y, za + (zb - za) * t];
  beam(out, 'frame', at(0, lower), at(1, lower), size, size, steel);
  if (top) beam(out, 'frame', at(0, upper), at(1, upper), size, size, steel);
  if (!bars) return;
  for (let i = 0; i < panels; i++) {
    const [t0, t1] = [i / panels, (i + 1) / panels];
    beam(out, 'frame', at(t0, i % 2 ? upper : lower), at(t1, i % 2 ? lower : upper), size * 0.6, size * 0.6, steel);
  }
}

function structure(out, tier) {
  const [a, b] = [X0 + 0.5, X1 - 0.5];
  for (const s of [-1, 1]) {
    truss(out, [a, s * LINE], [b, s * LINE], [0, 16, 34, 34][tier], 0.3, { top: tier > 1, bars: tier > 0 });
    for (const x of COLUMNS) {
      box(out, 'walls', [x - 0.5, FLOOR - 0.02, s * LINE - 0.4], [x + 0.5, RIM + 0.02, s * LINE + 0.4], white);
      if (tier) box(out, 'frame', [x - 0.3, RIM, s * LINE - 0.3], [x + 0.3, TOP - 0.3, s * LINE + 0.3], steel);
    }
  }
  if (!tier) return;
  for (const x of COLUMNS)
    truss(out, [x, REAR + 0.4], [x, FRONT - 0.4], [0, 6, 10, 14][tier], 0.26, { top: tier > 1 });
  if (tier < 2) return;
  for (let i = -8; i <= 8; i++)
    if (i % 4) truss(out, [i * 9, REAR + 0.4], [i * 9, FRONT - 0.4], 10, 0.18, { bars: tier > 2 });
}

const polar = (angle, r) => [DRUM.x + r * Math.sin(angle), DRUM.z + r * Math.cos(angle)];

/** Round arcade: open ground floor, white band at the gallery floor, one closed arch in every bay above. */
function drum(out, tier) {
  const band = [FLOOR + 3.6, FLOOR + 4.65];
  const spring = FLOOR + 5.35;
  const top = FLOOR + 8;
  const segments = [2, 4, 6, 10][tier];
  for (let i = 0; i < DRUM.bays; i++) {
    const [t0, t1] = [i, i + 1].map((k) => ((k - 0.5) / DRUM.bays) * Math.PI * 2);
    const F = wallFace(polar(t0, DRUM.r), polar(t1, DRUM.r));
    const L = F.length;
    const edge = 0.34;
    const half = L / 2 - edge;
    const P = (u, y, d = 0) => F.P(u, y, d);
    const face = (u0, y0, u1, y1, d, slot, color) => quad4(out, slot, P(u0, y0, d), P(u1, y0, d), P(u1, y1, d), P(u0, y1, d), color);
    // Wall round the arch.
    face(0, band[1], edge, top, 0, 'walls', red);
    face(L - edge, band[1], L, top, 0, 'walls', red);
    const arch = Array.from({ length: segments + 1 }, (_, k) => {
      const a = Math.PI * (1 - k / segments);
      return [L / 2 + half * Math.cos(a), spring + Math.sin(a) * (half + 0.05)];
    });
    for (let k = 0; k < segments; k++) {
      const [p, q] = [arch[k], arch[k + 1]];
      quad4(out, 'walls', P(p[0], p[1]), P(q[0], q[1]), P(q[0], top), P(p[0], top), red);
      if (tier > 1) quad4(out, 'walls', P(q[0], q[1]), P(p[0], p[1]), P(p[0], p[1], -0.3), P(q[0], q[1], -0.3), red);
    }
    // Picture panel, set back in the arch.
    const back = tier > 1 ? -0.3 : 0;
    const color = murals[i % murals.length];
    face(edge, band[1], L - edge, spring, back, 'glazing', color);
    for (let k = 0; k < segments; k++)
      tri(out, 'glazing', P(L / 2, spring, back), P(arch[k + 1][0], arch[k + 1][1], back), P(arch[k][0], arch[k][1], back), color);
    if (tier > 1)
      for (const [u, s] of [
        [edge, 1],
        [L - edge, -1],
      ]) {
        const [d0, d1] = s > 0 ? [0, -0.3] : [-0.3, 0];
        quad4(out, 'walls', P(u, band[1], d0), P(u, band[1], d1), P(u, spring, d1), P(u, spring, d0), red);
      }
    // Gallery floor band, inner face, top and underside.
    face(0, band[0], L, band[1], tier ? 0.05 : 0, 'walls', white);
    const [ia, ib] = [polar(t0, DRUM.r - 0.6), polar(t1, DRUM.r - 0.6)];
    quad4(out, 'walls', [ib[0], band[0], ib[1]], [ia[0], band[0], ia[1]], [ia[0], top, ia[1]], [ib[0], top, ib[1]], red);
    quad4(out, 'walls', P(0, top), P(L, top), [ib[0], top, ib[1]], [ia[0], top, ia[1]], red);
    const reach = tier > 1 ? 3.6 : 0.6;
    const [ja, jb] = [polar(t0, DRUM.r - reach), polar(t1, DRUM.r - reach)];
    quad4(out, 'walls', [ja[0], band[0], ja[1]], [jb[0], band[0], jb[1]], P(L, band[0], 0.05), P(0, band[0], 0.05), white);
    if (tier > 1) {
      quad4(out, 'walls', [jb[0], band[0], jb[1]], [ja[0], band[0], ja[1]], [ja[0], band[0] + 0.5, ja[1]], [jb[0], band[0] + 0.5, jb[1]], white);
      quad4(out, 'walls', [ia[0], band[0] + 0.5, ia[1]], [ib[0], band[0] + 0.5, ib[1]], [jb[0], band[0] + 0.5, jb[1]], [ja[0], band[0] + 0.5, ja[1]], woven);
    }
    // Pier on the line between two bays.
    const a = t0;
    const G = facade(polar(a, DRUM.r), [Math.cos(a), -Math.sin(a)]);
    fbox(out, 'walls', G, -0.34, 0.34, FLOOR, tier ? band[1] + 0.1 : band[0], -0.62, 0.09, red);
    if (tier > 2) fbox(out, 'walls', G, -0.4, 0.4, FLOOR, FLOOR + 0.3, -0.66, 0.13, white);
  }
  // Woven brown room inside the ring.
  const n = [8, 10, 16, 24][tier];
  const at = (i, r, y) => {
    const a = (i / n) * Math.PI * 2;
    return [DRUM.x + r * Math.sin(a), y, DRUM.z - 1.5 + r * Math.cos(a)];
  };
  for (let i = 0; i < n; i++) {
    quad4(out, 'walls', at(i, 7.2, FLOOR), at(i + 1, 7.2, FLOOR), at(i + 1, 5.6, FLOOR + 5), at(i, 5.6, FLOOR + 5), woven);
    if (tier) tri(out, 'walls', at(i, 5.6, FLOOR + 5), at(i + 1, 5.6, FLOOR + 5), [DRUM.x, FLOOR + 5.6, DRUM.z - 1.5], woven);
  }
}

function glazed(out, F, u0, u1, y0, y1, tier) {
  quad4(out, 'glazing', F.P(u0, y0, 0.05), F.P(u1, y0, 0.05), F.P(u1, y1, 0.05), F.P(u0, y1, 0.05), glass);
  if (tier < 2) return;
  const columns = Math.max(1, Math.round((u1 - u0) / (tier === 2 ? 3 : 1.5)));
  const rows = tier === 2 ? 3 : 5;
  const strip = (a, b, c, d) => quad4(out, 'glazing', F.P(a, c, 0.09), F.P(b, c, 0.09), F.P(b, d, 0.09), F.P(a, d, 0.09), mullion);
  for (let i = 0; i <= columns; i++) {
    const u = u0 + 0.05 + ((u1 - u0 - 0.1) * i) / columns;
    strip(u - 0.05, u + 0.05, y0, y1);
  }
  for (let k = 1; k < rows; k++) {
    const y = y0 + ((y1 - y0) * k) / rows;
    strip(u0, u1, y - 0.04, y + 0.04);
  }
}

function halls(out, tier) {
  const r = 2.8;
  const n = [1, 3, 5, 8][tier];
  const [z0, z1] = HALL_Z;
  for (const [x0, x1] of HALLS) {
    const ring = [];
    for (const [cx, cz, start] of [
      [x1 - r, z1 - r, 0],
      [x0 + r, z1 - r, 1],
      [x0 + r, z0 + r, 2],
      [x1 - r, z0 + r, 3],
    ])
      for (let k = 0; k <= n; k++) {
        const a = (start + k / n) * (Math.PI / 2);
        ring.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]);
      }
    extrude(out, 'walls', ring, FLOOR - 0.02, HALL_TOP, white, { top: false });
    const cap = outwardRing(ring);
    for (let i = 1; i + 1 < cap.length; i++)
      tri(out, 'walls', [cap[0][0], HALL_TOP, cap[0][1]], [cap[i][0], HALL_TOP, cap[i][1]], [cap[i + 1][0], HALL_TOP, cap[i + 1][1]], white);
    const [y0, y1] = [FLOOR + 0.6, FLOOR + 7.2];
    const long = x1 - x0 - 2 * r;
    for (const F of [facade([x0 + r, z1], [1, 0]), facade([x1 - r, z0], [-1, 0])]) {
      const bays = 4;
      for (let i = 0; i < bays; i++) {
        const u = (long * i) / bays;
        glazed(out, F, u + (i ? 0.5 : 0.1), u + long / bays - (i < bays - 1 ? 0.5 : 0.1), y0, y1, tier);
      }
    }
    const depth = z1 - z0 - 2 * r;
    const ends = [facade([x1, z1 - r], [0, -1]), facade([x0, z0 + r], [0, 1])];
    const inner = x0 > 0 ? ends[1] : ends[0];
    const outer = x0 > 0 ? ends[0] : ends[1];
    glazed(out, inner, 0.6, depth - 0.6, FLOOR + 0.05, FLOOR + 6.6, tier);
    glazed(out, outer, 1.2, depth - 1.2, y0, y1, tier);
    // Gallery bridge between the ring and this hall.
    if (!tier) continue;
    const [a, b] = x0 > 0 ? [12.6, x0 + 0.05] : [x1 - 0.05, -12.6];
    box(out, 'walls', [a, FLOOR + 3.6, -1.6], [b, FLOOR + 4, 2.8], white);
    for (const z of [-1.6, 2.6]) box(out, 'walls', [a, FLOOR + 3.98, z], [b, FLOOR + 4.65, z + 0.2], white);
  }
}

/** Paved terrace before the roof edge and broad low steps down to the square. */
function approachSteps(out, tier) {
  const half = 16;
  const [left, right] = [approach.center - half, approach.center + half];
  const bottom = -4.4;
  const start = 24;
  const count = 7;
  const run = (approach.front - start) / count;
  const rise = 0.16;
  box(out, 'deck', [left, bottom, FRONT + 0.15], [right, FLOOR - 0.03, start], paving);
  const group = tier ? 1 : 7;
  for (let i = 0; i < count; i += group)
    box(out, 'deck', [left, bottom, start - 0.02 + run * i], [right, FLOOR - 0.03 - rise * (tier ? i + 1 : 4), start + run * (i + group)], step);
  if (!tier) return;
  const x = approach.center;
  const level = (i) => FLOOR - 0.03 - rise * i;
  const post = [0, 2, 4].map((i) => [start - 0.3 + run * i, level(i)]);
  beam(out, 'frame', [x, post[0][1] + 0.95, post[0][0] - 0.1], [x, post[2][1] + 0.95, post[2][0] + 0.1], 0.1, 0.1, rail);
  for (const [z, y] of post) box(out, 'frame', [x - 0.05, y - 0.05, z - 0.05], [x + 0.05, y + 0.95, z + 0.05], rail);
}

const letters = {
  C: ['01110', '11011', '11000', '11000', '11000', '11011', '01110'],
  P: ['11110', '11011', '11011', '11110', '11000', '11000', '11000'],
  A: ['01110', '11011', '11011', '11111', '11011', '11011', '11011'],
  a: ['00000', '00000', '01110', '00011', '01111', '11011', '01111'],
  d: ['00011', '00011', '01111', '11011', '11011', '11011', '01111'],
  e: ['00000', '00000', '01110', '11011', '11111', '11000', '01111'],
  i: ['11', '00', '11', '11', '11', '11', '11'],
  l: ['11', '11', '11', '11', '11', '11', '11'],
  m: ['00000000', '00000000', '11111110', '11011011', '11011011', '11011011', '11011011'],
  n: ['00000', '00000', '11110', '11011', '11011', '11011', '11011'],
  o: ['00000', '00000', '01110', '11011', '11011', '11011', '01110'],
  ô: ['01110', '00000', '01110', '11011', '11011', '11011', '01110'],
  r: ['0000', '0000', '1111', '1100', '1100', '1100', '1100'],
  s: ['00000', '00000', '01111', '11100', '01110', '00111', '11110'],
  t: ['0110', '0110', '1111', '0110', '0110', '0110', '0011'],
  u: ['00000', '00000', '11011', '11011', '11011', '11011', '01111'],
  v: ['00000', '00000', '11011', '11011', '11011', '01110', '00100'],
  z: ['00000', '00000', '11111', '00110', '01100', '11000', '11111'],
};

/** White name in the middle of the green rim; from far away one paler strip. */
function sign(out, tier) {
  const z = FRONT + 0.07;
  const width = 28.6;
  const put = (xa, xb, ya, yb, color) => quad4(out, 'roof', [xa, ya, z], [xb, ya, z], [xb, yb, z], [xa, yb, z], color);
  if (tier < 2) {
    if (tier) put(-width / 2, width / 2, 9.95, 10.45, rgb('86c2ae'));
    return;
  }
  const title = 'Centro Cultural dos Povos da Amazônia';
  const advance = (key) => (key === ' ' ? 3 : letters[key][0].length + 1);
  const size = width / [...title].reduce((sum, key) => sum + advance(key), 0);
  const high = 0.155;
  let offset = -width / 2;
  for (const key of title) {
    const shape = letters[key];
    if (shape) {
      // Join equal rows into tall bars, so that a letter needs few faces.
      const open = new Map();
      for (let y = 0; y <= shape.length; y++) {
        const runs = new Set();
        for (const m of (shape[y] ?? '').matchAll(/1+/g)) runs.add(`${m.index},${m.index + m[0].length}`);
        for (const [run, from] of open)
          if (!runs.has(run)) {
            const [a, b] = run.split(',').map(Number);
            put(offset + a * size, offset + b * size, 9.6 + (7 - y) * high, 9.6 + (7 - from) * high, white);
            open.delete(run);
          }
        for (const run of runs) if (!open.has(run)) open.set(run, y);
      }
    }
    offset += advance(key) * size;
  }
}

function build(out, tier) {
  deck(out, tier);
  roof(out, tier);
  structure(out, tier);
  drum(out, tier);
  halls(out, tier);
  approachSteps(out, tier);
  sign(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
