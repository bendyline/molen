/**
 * Hejaz Railway Station, Damascus: Fernando de Aranda's station front on Hejaz Square.
 *
 * Meters. +Z is the front on the square (north), +X the viewer's right (west). y = 0 is the pavement in
 * front of the steps. The plan follows OpenStreetMap way 28843859; openings and heights are measured in
 * one open photograph of the whole front, scaled by the mapped length of 51 m.
 */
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
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { graph: 'stone_limestone', slot: 'wall', roughness: 0.88, metallic: 0 },
  pale: { graph: 'stone_marble', slot: 'trim', roughness: 0.7, metallic: 0 },
  basalt: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.9, metallic: 0 },
  roof: { graph: 'tile_ceramic', slot: 'roof', roughness: 0.85, metallic: 0 },
  frame: { graph: 'wood_plain', slot: 'trim', roughness: 0.75, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.4, metallic: 0 },
};

const C = {
  wall: rgb('b7ab97'),
  trim: rgb('c3b8a5'),
  shade: rgb('a79b87'),
  pale: rgb('d8d2c5'),
  basalt: rgb('55534f'),
  step: rgb('6b6862'),
  tile: rgb('5b8598'),
  roof: rgb('a25f49'),
  flat: rgb('a59d8f'),
  wood: rgb('5d3a2c'),
  glass: rgb('33291f'),
  dark: rgb('2f2b27'),
  clock: rgb('eef0ec'),
  pole: rgb('b9bbb8'),
};

/** The street level leaves out lattice bars, quoins and pierced panels. */
let lite = false;
const FOOT = -3;
/** Half-widths and front and rear wall lines of the three kinds of part, from the mapped outline. */
const PAV = { x0: 19.6, x1: 25.6, zf: 7.3, zr: -7.1, top: 12.7 };
const WING = { x0: 8.6, x1: 19.6, zf: 5.8, zr: -5.7, top: 11.7 };
const MID = { x0: 0, x1: 8.6, zf: 7.4, zr: -7.2, top: 12.5 };
const PLINTH = 1.15;
const STRING = [6.55, 6.85];

const rect = (x0, x1, z0, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];
const grow = ([a, , c], d) => rect(a[0] - d, c[0] + d, a[1] - d, c[1] + d);

/** A mass with its plinth, string course, cornice and thin parapet. */
function mass(out, ring, top, parapet, far) {
  extrude(out, 'wall', ring, FOOT, top, C.wall, { topSlot: 'wall', topColor: C.flat });
  extrude(out, 'basalt', grow(ring, 0.12), FOOT, PLINTH, C.basalt);
  if (!far) extrude(out, 'wall', grow(ring, 0.14), ...STRING, C.trim, { bottom: true });
  extrude(out, 'wall', grow(ring, far ? 0.2 : 0.24), top, top + 0.2, C.trim, { bottom: true });
  if (!far) extrude(out, 'wall', grow(ring, 0.42), top + 0.2, top + 0.42, C.trim, { bottom: true });
  extrude(out, 'wall', grow(ring, 0.06), top + (far ? 0.2 : 0.42), parapet, C.wall, {
    holes: [grow(ring, -0.36)],
  });
}

function vase(out, x, z, y, s = 1) {
  lathe(out, 'pale', [x, z], [[y, 0.2 * s, 0.2 * s], [y + 0.18 * s, 0.13 * s, 0.13 * s], [y + 0.5 * s, 0.3 * s, 0.3 * s], [y + 0.85 * s, 0.12 * s, 0.12 * s]], 6, C.trim);
}

/** Pale balustrade panel pierced by a row of small dark openings. */
function balustrade(out, F, u0, u1, y0, y1, d0, d1, far) {
  fbox(out, 'pale', F, u0, u1, y0, y1, d0, d1, C.pale, { bottom: true });
  if (far) return;
  fbox(out, 'pale', F, u0 - 0.06, u1 + 0.06, y1, y1 + 0.12, d0, d1 + 0.08, C.pale, { bottom: true });
  if (lite) return;
  const n = Math.max(2, Math.round((u1 - u0) / 0.46));
  const my = (y0 + y1) / 2;
  for (let i = 0; i < n; i++) {
    const u = u0 + ((i + 0.5) / n) * (u1 - u0);
    const ring = Array.from({ length: 6 }, (_, k) => {
      const a = (k / 6) * Math.PI * 2;
      return F.P(u + 0.14 * Math.cos(a), my + 0.2 * Math.sin(a), d1 + 0.03);
    });
    fan(out, 'glass', ring, C.dark);
  }
}

const tall = (far) =>
  far
    ? { glassSlot: 'glass', glass: C.glass, frameWidth: 0, d: 0.05 }
    : {
        glassSlot: 'glass',
        glass: C.glass,
        frameSlot: 'wall',
        frame: C.trim,
        mullionColor: C.wood,
        frameWidth: 0.2,
        frameDepth: 0.14,
        d: 0.04,
      };

/** Window with dark timber lattice bars. */
function window(out, F, u, y, w, h, far, extra = {}) {
  opening(out, F, u, y, w, h, { ...tall(far), ...extra });
  if (far || lite) return;
  const spring = y + h - (extra.head ? w / 2 : 0);
  for (let i = 1; i < 3; i++)
    fbox(out, 'frame', F, u - w / 2 + (w * i) / 3 - 0.035, u - w / 2 + (w * i) / 3 + 0.035, y, spring, 0.04, 0.09, C.wood);
  const rows = Math.max(2, Math.round((spring - y) / 0.7));
  for (let i = 1; i <= rows; i++) {
    const v = y + ((spring - y) * i) / rows;
    fbox(out, 'frame', F, u - w / 2, u + w / 2, v - 0.035, v + 0.035, 0.04, 0.1, C.wood);
  }
}

/** Two arched windows with a slim column between them, over pale sill panels. */
function pair(out, F, u, far) {
  for (const s of [-1, 1]) {
    window(out, F, u + s * 0.74, 7.7, 0.95, 2.3, far, { head: 'round', sill: false });
    if (!far) balustrade(out, F, u + s * 0.74 - 0.5, u + s * 0.74 + 0.5, 6.95, 7.6, 0, 0.12, false);
  }
  if (far) return;
  fbox(out, 'pale', F, u - 0.1, u + 0.1, 7.7, 9.2, 0, 0.2, C.pale);
  fbox(out, 'pale', F, u - 0.17, u + 0.17, 9.2, 9.45, 0, 0.24, C.pale);
}

/** One wing front or rear: three ground windows, three pairs above and the blue tile band. */
function wingWall(out, F, level) {
  const far = level > 0;
  for (const u of [-4.05, 0.05, 4.1]) {
    window(out, F, u, 2.2, 1.3, 3.1, far, { sill: false });
    pair(out, F, u, far);
  }
  if (level > 1) return;
  fbox(out, 'glass', F, -5.2, 5.2, 10.45, 10.85, 0, 0.05, C.tile);
  if (far) return;
  for (const u of [-5.35, -2, 2.08, 5.35]) {
    fbox(out, 'wall', F, u - 0.42, u + 0.42, 10.0, 10.95, 0, 0.12, C.trim);
    fbox(out, 'wall', F, u - 0.24, u + 0.24, 10.2, 10.75, 0.12, 0.17, C.shade);
  }
}

/** The tall pointed window with its balcony that every pavilion side carries. */
function balconyWindow(out, F, u, far) {
  if (!far) opening(out, F, u, 7.0, 3.0, 4.9, { ...tall(false), glassSlot: 'wall', glass: C.shade, head: 'pointed', rise: 2.2, frameWidth: 0.16, sill: false, d: 0.02 });
  window(out, F, u, 7.8, 2, 3.1, far, { head: 'pointed', rise: 1.5, sill: false, d: 0.06 });
  balustrade(out, F, u - 1.4, u + 1.4, 6.95, 7.75, 0, 0.45, far);
  if (far) return;
  for (const s of [-1.1, 1.1]) fbox(out, 'pale', F, u + s - 0.13, u + s + 0.13, 6.3, 6.95, 0, 0.34, C.pale, { bottom: true });
}

function quoins(out, F, u, y0, y1, side) {
  if (lite) return;
  const n = Math.round((y1 - y0) / 0.62);
  for (let i = 0; i < n; i++) {
    const y = y0 + (i / n) * (y1 - y0);
    const w = i % 2 ? 0.55 : 0.85;
    const [a, b] = side < 0 ? [u, u + w] : [u - w, u];
    fbox(out, 'wall', F, a, b, y + 0.04, y + 0.56, 0, 0.07, C.trim);
  }
}

/** Low gable with a roundel on a parapet. */
function crest(out, F, u, half, y0, y1, far) {
  const peak = [
    [u - half, y0],
    [u + half, y0],
    [u + half, y0 + (y1 - y0) * 0.45],
    [u, y1],
    [u - half, y0 + (y1 - y0) * 0.45],
  ];
  const front = peak.map(([a, y]) => F.P(a, y, 0.16)),
    back = peak.map(([a, y]) => F.P(a, y, -0.32));
  fan(out, 'wall', front, C.trim);
  fan(out, 'wall', back.slice().reverse(), C.trim);
  for (let i = 1; i < 5; i++) {
    const j = (i + 1) % 5;
    quad4(out, 'wall', front[i], back[i], back[j], front[j], C.trim);
  }
  if (!far) disc(out, F, u, y0 + (y1 - y0) * 0.45, 0.42, 0.18, C.shade, 'wall');
}

function disc(out, F, u, y, r, d, color, slot, n = 16) {
  fan(out, slot, Array.from({ length: n }, (_, k) => F.P(u + r * Math.cos((k / n) * Math.PI * 2), y + r * Math.sin((k / n) * Math.PI * 2), d)), color);
}

/** Hipped tile roof behind the parapets. */
function hip(out, x0, x1, z0, z1, y0, y1) {
  const in0 = (z1 - z0) / 2,
    zm = (z0 + z1) / 2;
  const a = [x0, y0, z1],
    b = [x1, y0, z1],
    c = [x1, y0, z0],
    d = [x0, y0, z0];
  const r0 = [x0 + in0, y1, zm],
    r1 = [x1 - in0, y1, zm];
  quad4(out, 'roof', a, b, r1, r0, C.roof);
  quad4(out, 'roof', c, d, r0, r1, C.roof);
  tri(out, 'roof', d, a, r0, C.roof);
  tri(out, 'roof', b, c, r1, C.roof);
}

/** The porch: eight steps on three sides, four marble columns, flat arches and a pierced balcony. */
function porch(out, level) {
  const far = level > 0;
  const z0 = MID.zf,
    zc = 11.4,
    half = 5.35,
    floor = PLINTH;
  const n = level === 0 ? 8 : level === 1 ? 4 : 1;
  for (let i = 0; i < n; i++) {
    const run = ((n - 1 - i + (n === 1 ? 0.5 : 0)) / n) * 2.6;
    const y = (floor * (i + 1)) / n;
    abox(out, 'basalt', [-half - 0.3 - run, FOOT, z0 - 0.4], [half + 0.3 + run, y, zc + 0.5 + run], C.step, { bottom: false });
  }
  const spots = [
    [-4.65, zc], [-1.55, zc], [1.55, zc], [4.65, zc],
  ];
  for (const c of spots) {
    if (far) {
      lathe(out, 'pale', c, [[floor, 0.27, 0.27], [4.95, 0.27, 0.27]], 6, C.pale);
      continue;
    }
    abox(out, 'pale', [c[0] - 0.36, floor, c[1] - 0.36], [c[0] + 0.36, floor + 0.3, c[1] + 0.36], C.pale);
    lathe(out, 'pale', c, [[floor + 0.3, 0.29, 0.29], [4.35, 0.25, 0.25], [4.5, 0.3, 0.3], [4.8, 0.42, 0.42]], 12, C.pale);
    abox(out, 'pale', [c[0] - 0.42, 4.8, c[1] - 0.42], [c[0] + 0.42, 5, c[1] + 0.42], C.pale);
  }
  // Flat arches between the columns and back to the wall, 0.7 m deep.
  const arch = (p, q) => {
    const F = facade(p, [q[0] - p[0], q[1] - p[1]]);
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const steps = far ? 2 : 8;
    const low = (t) => 4.95 + 0.62 * (1 - (2 * t - 1) ** 2) ** 0.6;
    for (let i = 0; i < steps; i++) {
      const a = i / steps,
        b = (i + 1) / steps;
      const u0 = len * a,
        u1 = len * b;
      const [ya, yb] = [low(a), low(b)];
      quad4(out, 'wall', F.P(u0, ya, 0.35), F.P(u1, yb, 0.35), F.P(u1, 5.75, 0.35), F.P(u0, 5.75, 0.35), C.wall);
      quad4(out, 'wall', F.P(u1, yb, -0.35), F.P(u0, ya, -0.35), F.P(u0, 5.75, -0.35), F.P(u1, 5.75, -0.35), C.wall);
      quad4(out, 'wall', F.P(u0, ya, -0.35), F.P(u1, yb, -0.35), F.P(u1, yb, 0.35), F.P(u0, ya, 0.35), C.shade);
    }
  };
  for (let i = 0; i < 3; i++) arch(spots[i], spots[i + 1]);
  arch([4.65, zc], [4.65, z0]);
  arch([-4.65, z0], [-4.65, zc]);
  abox(out, 'wall', [-half, 5.75, z0 - 0.1], [half, 6.2, zc + 0.6], C.trim);
  const F = facade([0, zc + 0.45], [1, 0]),
    R = facade([half - 0.15, (z0 + zc) / 2], [0, -1]),
    L = facade([-half + 0.15, (z0 + zc) / 2], [0, 1]);
  balustrade(out, F, -half + 0.1, half - 0.1, 6.2, 7.5, -0.22, 0, far);
  balustrade(out, R, -2.3, 2, 6.2, 7.5, -0.22, 0, far);
  balustrade(out, L, -2, 2.3, 6.2, 7.5, -0.22, 0, far);
  if (far) return;
  for (const x of [-half + 0.2, -1.8, 1.8, half - 0.2]) {
    fbox(out, 'pale', F, x - 0.24, x + 0.24, 6.2, 7.75, -0.3, 0.1, C.pale);
    vase(out, x, zc + 0.35, 7.75, 0.75);
  }
  crest(out, facade([0, zc + 0.4], [1, 0]), 0, 0.75, 7.6, 8.5, true);
}

/** Clock gable with stepped scrolls and the flagstaff behind it. */
function clockGable(out, level) {
  const F = facade([0, MID.zf - 0.1], [1, 0]);
  crest(out, F, 0, 1.45, 14.2, 16.5, true);
  if (level < 2) {
    disc(out, F, 0, 15.35, 0.78, 0.2, C.shade, 'wall');
    disc(out, F, 0, 15.35, 0.62, 0.24, C.clock, 'pale');
    if (level === 0) {
      fbox(out, 'glass', F, -0.03, 0.03, 15.33, 15.86, 0.24, 0.28, C.dark);
      const [a, b] = [F.P(0, 15.31, 0.27), F.P(-0.36, 15.6, 0.27)];
      quad4(out, 'glass', a, F.P(0, 15.39, 0.27), F.P(-0.36, 15.66, 0.27), b, C.dark);
    }
  }
  for (const s of [-1, 1]) {
    const steps = level === 0 ? 5 : level === 1 ? 2 : 1;
    for (let i = 0; i < steps; i++) {
      const a = 1.45 + (2.6 * i) / steps,
        b = 1.45 + (2.6 * (i + 1)) / steps;
      const top = 15.35 - 0.95 * ((i + (steps === 1 ? 0.6 : 0.2)) / steps) ** 0.7;
      fbox(out, 'wall', F, Math.min(s * a, s * b), Math.max(s * a, s * b), 14.2, top, -0.3, 0.1, C.trim);
    }
  }
  lathe(out, 'pale', [0, MID.zf - 0.9], [[14, 0.06, 0.06], [21.5, 0.035, 0.035]], level ? 3 : 6, C.pole);
  if (level) return;
  vase(out, 0, MID.zf - 0.15, 16.35, 0.8);
  for (const x of [-1.45, 1.45]) vase(out, x, MID.zf - 0.15, 15.2, 0.8);
}

function middle(out, level) {
  const far = level > 0;
  mass(out, rect(-MID.x1, MID.x1, MID.zr, MID.zf), MID.top, 14.3, level > 1);
  hip(out, -8, 8, MID.zr + 0.6, MID.zf - 0.6, 12.8, 15.4);
  const F = facade([0, MID.zf], [1, 0]),
    B = facade([0, MID.zr], [-1, 0]);
  for (const u of [-3.05, 0, 3.05]) {
    window(out, F, u, 7.3, 1.9, 3.45, far, { head: 'pointed', rise: 1.45, sill: false });
    window(out, F, u, PLINTH + 0.05, 1.8, 3.9, far, { sill: false });
    window(out, B, u, 7.5, 1.7, 3.1, far, { head: 'pointed', rise: 1.35, sill: false });
    window(out, B, u, PLINTH + 0.05, 1.8, 3.7, far, { sill: false });
  }
  for (const s of [-1, 1]) {
    window(out, F, s * 6.7, 2.2, 0.85, 3.1, far, { sill: false });
    window(out, F, s * 6.7, 7.8, 0.8, 2.5, far, { head: 'pointed', rise: 0.8, sill: false });
    window(out, B, s * 6.7, 2.2, 0.85, 3.1, far, { sill: false });
    window(out, B, s * 6.7, 7.8, 0.8, 2.4, far, { head: 'pointed', rise: 0.8, sill: false });
    if (far) continue;
    balustrade(out, F, s * 6.7 - 0.5, s * 6.7 + 0.5, 6.95, 7.7, 0, 0.12, false);
    fbox(out, 'wall', F, s * 6.7 - 0.6, s * 6.7 + 0.6, 10.9, 12.1, 0, 0.12, C.trim);
    disc(out, F, s * 6.7, 11.5, 0.4, 0.15, C.shade, 'wall');
    // Flat piers that divide the front and carry the vases on the parapet.
    for (const u of [8.2, 4.95]) {
      fbox(out, 'wall', F, s * u - 0.36, s * u + 0.36, 6.85, MID.top, 0, 0.16, C.trim);
      fbox(out, 'wall', F, s * u - 0.36, s * u + 0.36, 12.92, 14.65, -0.5, 0.2, C.trim);
      vase(out, s * u, MID.zf - 0.15, 14.65, 1.05);
    }
    fbox(out, 'wall', F, s * 1.53 - 0.16, s * 1.53 + 0.16, 7.3, 12.4, 0, 0.14, C.trim);
  }
  if (!far) {
    for (let i = 0; i < 9; i++) {
      const u = -8 + i * 2;
      if (Math.abs(u) > 1.9 && Math.abs(u) < 4.6) balustrade(out, F, u - 0.7, u + 0.7, 13.15, 13.95, 0.05, 0.11, false);
      fbox(out, 'wall', F, u - 0.12, u + 0.12, 11.95, 12.5, 0, 0.3, C.trim, { bottom: true });
    }
    balustrade(out, F, -1.35, 1.35, 13.15, 13.95, 0.05, 0.11, false);
  }
  porch(out, level);
  clockGable(out, level);
}

function wing(out, s, level) {
  const xm = (s * (WING.x0 + WING.x1)) / 2;
  mass(out, rect(xm - 5.6, xm + 5.6, WING.zr, WING.zf), WING.top, 12.4, level > 1);
  hip(out, xm - 5.5, xm + 5.5, WING.zr + 0.5, WING.zf - 0.5, 11.95, 13.3);
  if (level > 1) return windowsFar(out, xm);
  wingWall(out, facade([xm, WING.zf], [1, 0]), level);
  wingWall(out, facade([xm, WING.zr], [-1, 0]), level);
}
function windowsFar(out, xm) {
  for (const F of [facade([xm, WING.zf], [1, 0]), facade([xm, WING.zr], [-1, 0])])
    for (const u of [-4.05, 0.05, 4.1]) {
      opening(out, F, u, 2.2, 1.3, 3.1, tall(true));
      opening(out, F, u, 7.7, 2.2, 2.2, tall(true));
    }
}

function pavilion(out, s, level) {
  const xm = (s * (PAV.x0 + PAV.x1)) / 2,
    xo = s * PAV.x1;
  const far = level > 0;
  mass(out, rect(xm - 3, xm + 3, PAV.zr, PAV.zf), PAV.top, 14.4, level > 1);
  const F = facade([xm, PAV.zf], [1, 0]),
    B = facade([xm, PAV.zr], [-1, 0]),
    S = facade([xo, (PAV.zf + PAV.zr) / 2], [0, -s]);
  for (const [G, spots] of [
    [F, [0]],
    [B, [0]],
    [S, [-4.4, 0, 4.4]],
  ]) {
    for (const u of spots) {
      window(out, G, u, 2.3, 1.3, 3.1, far, { sill: false });
      if (u === 0) balconyWindow(out, G, u, far);
      else window(out, G, u, 7.7, 1.2, 2.6, far, { head: 'round', sill: false });
    }
    if (level < 2) crest(out, G, 0, 1.25, 14.2, 15.5, far);
    if (far) continue;
    const half = G === S ? 7.2 : 3;
    quoins(out, G, -half, PLINTH + 0.1, 6.5, -1);
    quoins(out, G, half, PLINTH + 0.1, 6.5, 1);
    quoins(out, G, -half, 6.9, 12.6, -1);
    quoins(out, G, half, 6.9, 12.6, 1);
    for (const u of [-half + 0.8, half - 0.8]) disc(out, G, u, 13.8, 0.2, 0.09, C.dark, 'glass', 8);
    for (let u = -half + 0.5; u < half; u += 1) fbox(out, 'wall', G, u - 0.1, u + 0.1, 12.2, 12.7, 0, 0.3, C.trim, { bottom: true });
  }
  if (level < 2)
    for (const x of [xm - 2.85, xm + 2.85])
      for (const z of [PAV.zr + 0.15, PAV.zf - 0.15]) vase(out, x, z, 14.4, 1.1);
}

function station(out, level, plain = false) {
  lite = plain;
  for (const s of [-1, 1]) {
    wing(out, s, level);
    pavilion(out, s, level);
  }
  middle(out, level);
}

const over = ['basalt', 'wall', 'pale', 'roof', 'glass', 'frame'];
const finish = (build) => layered(outward(build), { over, grade: 0 });
export const buildMaster = finish((out) => station(out, 0));
export const buildStreet = finish((out) => station(out, 0, true));
export const buildDistrict = finish((out) => station(out, 1));
export const buildSkyline = finish((out) => station(out, 2));
