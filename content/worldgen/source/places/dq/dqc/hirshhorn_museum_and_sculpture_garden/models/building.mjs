/**
 * The Hirshhorn Museum on the National Mall (Gordon Bunshaft of Skidmore, Owings & Merrill, 1974): a hollow drum of pinkish concrete,
 * 71 m across and 25 m high, blind outside but for one long window with a balcony toward the Mall, standing on four sculpted piers
 * over an open plaza. The round court through its middle, a little off centre, has three rings of deep windows and a black fountain.
 *
 * Frame (footprint.json): the origin is the drum's centre, +X east, +Z south; the balcony looks north. Angles are in degrees from
 * south toward east. Y = 0 is the plaza. Radii and heights are read off the 2014 airborne laser survey, the rest off photographs. The
 * sculpture on the plaza and the sunken garden across Jefferson Drive are left out. One recipe draws four levels: 0 skyline .. 3
 * closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const range = (n) => Array.from({ length: n }, (_, i) => i);
const DOWN = [0, -1, 0];
const out3 = (F, k = 1) => [F.normal[0] * k, 0, F.normal[1] * k];
/** A flat patch on a wall. */
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
/** A planar convex polygon turned to look the way `dir` points. */
function face(out, slot, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (p.length === 3) tri(out, slot, ...p, color);
  else if (p.length === 4) quad4(out, slot, ...p, color);
  else fan(out, slot, p, color);
}
/** A box growing out of a wall: front, ends and top, an underside when asked, no back. */
function stud(out, slot, F, a, b, y, Y, d0, d1, color, { bottom = false, top = true, ends = true } = {}) {
  const P = F.P;
  quad4(out, slot, P(a, y, d1), P(b, y, d1), P(b, Y, d1), P(a, Y, d1), color);
  if (ends) {
    quad4(out, slot, P(a, y, d0), P(a, y, d1), P(a, Y, d1), P(a, Y, d0), color);
    quad4(out, slot, P(b, y, d1), P(b, y, d0), P(b, Y, d0), P(b, Y, d1), color);
  }
  if (top) quad4(out, slot, P(a, Y, d1), P(b, Y, d1), P(b, Y, d0), P(a, Y, d0), color);
  if (bottom) quad4(out, slot, P(a, y, d0), P(b, y, d0), P(b, y, d1), P(a, y, d1), color);
}
/** A free-standing box; its underside only when it hangs over something. */
function block(out, slot, x0, z0, x1, z1, y, Y, color, { bottom = false, top = true, topSlot = slot, topColor = color } = {}) {
  const F = facade([x0, z1], [1, 0]);
  stud(out, slot, F, 0, x1 - x0, y, Y, z0 - z1, 0, color, { bottom, top: false });
  quad4(out, slot, [x1, y, z0], [x0, y, z0], [x0, Y, z0], [x1, Y, z0], color);
  if (top) quad4(out, topSlot, [x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0], topColor);
}
/** Walls along an open run of plan points (outside on the side wallFace looks). */
function wallRun(out, slot, points, y, Y, color) {
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]];
    quad4(out, slot, [a[0], y, a[1]], [b[0], y, b[1]], [b[0], Y, b[1]], [a[0], Y, a[1]], color);
  }
}
/** A horizontal cap over a closed plan ring, with courtyards. */
function cap(out, slot, outer, y, color, { holes = [], down = false } = {}) {
  const inner = holes.map((h) => outwardRing(h).reverse());
  if (!out.addCap(slot, 'palette:#ffffff', outwardRing(outer), inner, () => y, [0, down ? -1 : 1, 0], (p) => p, color))
    throw new Error('cap: triangulation failed');
}
/** Points of an ellipse on a wall, turned so `pane` and `reveal` take it. */
const ring = (u, y, r, h, n) =>
  range(n).map((i) => [u - r * Math.cos((i / n) * 2 * Math.PI), y + h * Math.sin((i / n) * 2 * Math.PI)]);
/** The facade touching a circle round [x, z] at `turn` degrees from +Z toward +X; u = 0 is the touching point. */
function tangent([x, z], r, turn) {
  const a = (turn * Math.PI) / 180;
  return facade([x + r * Math.sin(a), z + r * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
}
/** Stairs climbing toward -d in front of a wall: `n` steps between two heights. */
function stairs(out, slot, F, a, b, y, Y, d0, d1, n, color) {
  for (const i of range(n)) {
    const lo = y + ((Y - y) * i) / n,
      hi = y + ((Y - y) * (i + 1)) / n,
      dA = d1 + ((d0 - d1) * i) / n,
      dB = d1 + ((d0 - d1) * (i + 1)) / n;
    flat(out, slot, F, a, b, i ? lo : lo - 1.2, hi, dA, color);
    quad4(out, slot, F.P(a, hi, dA), F.P(b, hi, dA), F.P(b, hi, dB), F.P(a, hi, dB), color);
    face(out, slot, [F.P(a, y - 1.2, dA), F.P(a, hi, dA), F.P(a, hi, dB), F.P(a, y - 1.2, dB)], [-F.along[0], 0, -F.along[1]], color);
    face(out, slot, [F.P(b, y - 1.2, dA), F.P(b, hi, dA), F.P(b, hi, dB), F.P(b, y - 1.2, dB)], [F.along[0], 0, F.along[1]], color);
  }
}
export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.88 },
  paving: { slot: 'trim', graph: 'stone_granite', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const WALL = rgb('beb5ab'),
  TINTS = ['beb5ab', 'c2b9af', 'bbb2a8', 'c4bbb1', 'b8afa5'].map((c) => rgb(c));
const PALE = rgb('c9c0b6'),
  SHADE = rgb('a59c93'),
  RIB = rgb('d6d2ca'),
  COFFER = rgb('a5a29c');
const PAVE = rgb('a9a39b'),
  STEP = rgb('b8afa6'),
  BLACK = rgb('2b2b2c'),
  HEDGE = rgb('465c33'),
  BED = rgb('6d7a4c');
const ROOF = rgb('c2c0ba'),
  GLASS = rgb('242c31'),
  FRAME = rgb('3a3b3c'),
  WATER = rgb('3c5450');

const R = 35.5, // the drum
  Q = 17.2, // the court
  COURT = [0, -1.2];
const [SOFFIT, FOOT, DECK, RIM] = [4.3, 5.9, 24.2, 24.9];
const BAYS = 24;

/** A point at `r` from a centre, `a` degrees from south toward east. */
const at = (r, a, y, c = [0, 0]) => {
  const t = (a * Math.PI) / 180;
  return [c[0] + r * Math.sin(t), y, c[1] + r * Math.cos(t)];
};
const circle = (r, n, c) => range(n).map((i) => at(r, (i * 360) / n, 0, c)).map(([x, , z]) => [x, z]);

/** A strip of wall round a centre through the given angles, from radius r0 at y to r1 at Y; `side` 1 looks outward. */
function band(out, slot, angles, r0, y, r1, Y, side, color, c) {
  for (let i = 0; i + 1 < angles.length; i++) {
    const [a, b] = side > 0 ? [angles[i], angles[i + 1]] : [angles[i + 1], angles[i]];
    quad4(out, slot, at(r0, a, y, c), at(r0, b, y, c), at(r1, b, Y, c), at(r1, a, Y, c), typeof color === 'function' ? color(i) : color);
  }
}
/** A flat strip of floor (dir 1) or ceiling (dir -1) between two radii. */
function shelf(out, slot, angles, r0, r1, y, dir, color, c) {
  for (let i = 0; i + 1 < angles.length; i++) face(out, slot, [at(r0, angles[i], y, c), at(r1, angles[i], y, c), at(r1, angles[i + 1], y, c), at(r0, angles[i + 1], y, c)], [0, dir, 0], color);
}
const spread = (a, b, n) => range(n + 1).map((i) => a + ((b - a) * i) / n);

/** The drum's outer wall, its one window and its balcony. */
function drum(out, detail) {
  const half = 17.2; // the window, in degrees either side of north
  const n = [18, 44, 60, 86][detail],
    m = [2, 6, 8, 10][detail];
  const rest = spread(180 + half, 540 - half, n),
    front = spread(180 - half, 180 + half, m);
  const rows = detail > 1 ? [FOOT, 7.25, 11.5, 12.7, 17.1, 18.3, 22.7, 24.1] : [FOOT, 12.7, 17.1, 24.1];
  rows.slice(0, -1).forEach((y, j) => {
    const Y = rows[j + 1];
    const tall = Y - y > 2;
    const tone = (shift) => (i) => {
      if (detail < 3) return detail < 2 ? WALL : TINTS[(j * 2 + 1) % 5];
      const k = Math.floor((i + shift + j) / (tall ? 2 : 3));
      const h = Math.sin(k * 12.99 + j * 78.23) * 43758.5;
      return TINTS[Math.floor((h - Math.floor(h)) * 5)];
    };
    band(out, 'concrete', rest, R, y, R, Y, 1, tone(0));
    if (y !== 12.7) band(out, 'concrete', front, R, y, R, Y, 1, tone(90));
  });
  const all = [...rest, ...front.slice(1).map((a) => a + 360)];
  band(out, 'concrete', all, R, 24.1, detail > 1 ? R - 0.08 : R, RIM, 1, SHADE);
  // The base ring, set back under the wall.
  shelf(out, 'concrete', all, R, R - 0.5, FOOT, -1, SHADE);
  band(out, 'concrete', all, R - 1, SOFFIT, R - 0.5, FOOT, 1, PALE);
  // The window.
  const back = R - 1.5;
  band(out, 'glass', front, back, 12.7, back, 17.1, 1, GLASS);
  shelf(out, 'concrete', front, R, back - 0.02, 17.1, -1, SHADE);
  shelf(out, 'concrete', front, R, back - 0.02, 12.7, 1, PALE);
  for (const [a, s] of [[180 - half, 1], [180 + half, -1]]) {
    const t = (a * Math.PI) / 180;
    face(out, 'concrete', [at(R, a, 12.7), at(back - 0.02, a, 12.7), at(back - 0.02, a, 17.1), at(R, a, 17.1)], [s * Math.cos(t), 0, -s * Math.sin(t)], SHADE);
  }
  if (detail > 1) {
    for (const a of front.slice(1, -1)) {
      const F = tangent([0, 0], back + 0.09, a);
      flat(out, 'glass', F, -0.05, 0.05, 12.7, 17.1, 0, FRAME);
    }
    band(out, 'glass', front, back + 0.09, 15, back + 0.09, 15.1, 1, FRAME);
  }
  // The balcony.
  const edge = R + 2.8,
    wide = 19.3;
  const arc = spread(180 - wide, 180 + wide, m);
  const caps = (r0, r1, y, Y) => {
    for (const [a, s] of [[180 - wide, -1], [180 + wide, 1]]) {
      const t = (a * Math.PI) / 180;
      face(out, 'concrete', [at(r0, a, y), at(r1, a, y), at(r1, a, Y), at(r0, a, Y)], [s * Math.cos(t), 0, -s * Math.sin(t)], WALL);
    }
  };
  if (detail < 2) {
    band(out, 'concrete', arc, edge - 0.6, 11.8, edge, 13.85, 1, PALE);
    shelf(out, 'concrete', arc, R - 0.1, edge - 0.6, 11.8, -1, SHADE);
    shelf(out, 'concrete', arc, R - 0.1, edge, 13.85, 1, WALL);
    caps(R - 0.1, edge, 11.8, 13.85);
    return;
  }
  shelf(out, 'concrete', arc, R - 0.1, edge - 0.3, 12.72, 1, WALL);
  shelf(out, 'concrete', arc, R - 0.1, edge - 0.5, 12.2, -1, SHADE);
  band(out, 'concrete', arc, edge - 0.5, 12.2, edge, 11.75, -1, SHADE);
  band(out, 'concrete', arc, edge, 11.75, edge, 13.05, 1, PALE);
  shelf(out, 'concrete', arc, edge - 0.3, edge, 13.05, 1, PALE);
  band(out, 'concrete', arc, edge - 0.3, 12.72, edge - 0.3, 13.05, -1, WALL);
  band(out, 'concrete', arc, edge + 0.05, 13.4, edge + 0.05, 13.85, 1, PALE);
  shelf(out, 'concrete', arc, edge - 0.35, edge + 0.05, 13.85, 1, PALE);
  shelf(out, 'concrete', arc, edge - 0.35, edge + 0.05, 13.4, -1, SHADE);
  band(out, 'concrete', arc, edge - 0.35, 13.4, edge - 0.35, 13.85, -1, WALL);
  caps(R - 0.1, edge, 12.2, 13.05);
  caps(R - 0.1, edge + 0.05, 13.4, 13.85);
  for (const a of arc) {
    const F = tangent([0, 0], R, a);
    stud(out, 'concrete', F, -0.16, 0.16, 13, 13.45, 2.5, 2.75, PALE, { top: false });
    // A tapering rib under the floor.
    const P = F.P;
    for (const s of [-1, 1]) face(out, 'concrete', [P(s * 0.13, 11.1, -0.1), P(s * 0.13, 11.8, 2.6), P(s * 0.13, 12.25, 2.6), P(s * 0.13, 12.25, -0.1)], [s * F.along[0], 0, s * F.along[1]], WALL);
    quad4(out, 'concrete', P(-0.13, 11.1, -0.1), P(0.13, 11.1, -0.1), P(0.13, 11.8, 2.6), P(-0.13, 11.8, 2.6), SHADE);
  }
}

/** The court's wall: three rings of deep windows between piers. */
function court(out, detail) {
  const rows = [[7.9, 11.3], [13.4, 16.9], [18.9, 22.2]];
  const per = [1, 1, 2, 3][detail];
  const all = spread(0, 360, detail ? BAYS * per : 14);
  const deep = Q + 1;
  shelf(out, 'concrete', all, Q, Q + 0.4, 6.1, -1, SHADE, COURT);
  band(out, 'concrete', all, Q + 0.6, SOFFIT, Q + 0.4, 6.1, -1, PALE, COURT);
  if (detail < 1) {
    band(out, 'concrete', all, Q, 6.1, Q, RIM, -1, WALL, COURT);
    for (const [y, Y] of rows) band(out, 'glass', all, Q - 0.12, y, Q - 0.12, Y, -1, GLASS, COURT);
    return;
  }
  const edges = [6.1, ...rows.flat(), RIM];
  for (const i of range(4)) band(out, 'concrete', all, Q, edges[i * 2], Q, edges[i * 2 + 1], -1, i % 2 ? TINTS[3] : WALL, COURT);
  for (const [y, Y] of rows) {
    band(out, 'glass', all, deep, y, deep, Y, -1, GLASS, COURT);
    shelf(out, 'concrete', all, Q, deep + 0.02, y, 1, PALE, COURT);
    shelf(out, 'concrete', all, Q, deep + 0.02, Y, -1, SHADE, COURT);
    for (const k of range(BAYS)) {
      const a = (k * 360) / BAYS,
        F = tangent(COURT, Q, a),
        P = F.P;
      face(out, 'concrete', [P(-0.34, y, 0), P(0.34, y, 0), P(0.34, Y, 0), P(-0.34, Y, 0)], out3(F, -1), WALL);
      for (const s of [-1, 1]) face(out, 'concrete', [P(s * 0.34, y, 0), P(s * 0.34, y, 1.05), P(s * 0.34, Y, 1.05), P(s * 0.34, Y, 0)], [s * F.along[0], 0, s * F.along[1]], s < 0 ? SHADE : PALE);
      if (detail < 3) continue;
      for (const v of [3.6, 7.5, 11.4]) {
        const G = tangent(COURT, deep - 0.08, a + v),
          g = G.P;
        face(out, 'glass', [g(-0.05, y, 0), g(0.05, y, 0), g(0.05, Y, 0), g(-0.05, Y, 0)], out3(G, -1), FRAME);
      }
    }
  }
}

/** The roof ring and the coffered ceiling over the plaza. */
function decks(out, detail) {
  const n = [20, 44, 60, 72][detail],
    m = [14, 24, 48, 72][detail];
  const [lip, court] = [R - 0.7, Q + 0.6];
  const outer = (r) => circle(r, n),
    inner = (r) => circle(r, m, COURT);
  cap(out, 'roof', outer(lip), DECK, ROOF, { holes: [inner(court)] });
  const [aa, bb] = [spread(0, 360, n), spread(0, 360, m)];
  shelf(out, 'concrete', aa, lip, detail > 1 ? R - 0.08 : R, RIM, 1, PALE);
  band(out, 'concrete', aa, lip, DECK, lip, RIM, -1, SHADE);
  shelf(out, 'concrete', bb, Q, court, RIM, 1, PALE, COURT);
  band(out, 'concrete', bb, court, DECK, court, RIM, 1, SHADE, COURT);
  if (detail) {
    const F = tangent([0, 0], 27.2, 47);
    stud(out, 'roof', F, -4, 4.2, DECK - 0.1, 25.6, -4.4, 4.2, ROOF);
    face(out, 'roof', [F.P(-4, DECK - 0.1, -4.4), F.P(4.2, DECK - 0.1, -4.4), F.P(4.2, 25.6, -4.4), F.P(-4, 25.6, -4.4)], out3(F, -1), ROOF);
  }
  // The ceiling: a flat one far off, a net of crossing ribs under coffers nearby.
  if (detail < 2) return cap(out, 'concrete', outer(R - 0.9), SOFFIT, COFFER, { holes: [inner(Q + 0.5)], down: true });
  const up = 5.75;
  cap(out, 'concrete', outer(R - 1.4), up, COFFER, { holes: [inner(Q + 1.1)], down: true });
  shelf(out, 'concrete', aa, R - 1, R - 1.5, SOFFIT, -1, RIB);
  band(out, 'concrete', aa, R - 1.5, SOFFIT, R - 1.5, up, -1, RIB);
  shelf(out, 'concrete', bb, Q + 0.6, Q + 1.2, SOFFIT, -1, RIB, COURT);
  band(out, 'concrete', bb, Q + 1.2, SOFFIT, Q + 1.2, up, 1, RIB, COURT);
  const y = SOFFIT + 0.04;
  for (const k of range(BAYS))
    for (const s of [-1, 1]) {
      const a = (k * 360) / BAYS;
      const [p, q] = [at(Q + 0.9, a, 0, COURT), at(R - 1.2, a + s * 15, 0)];
      const G = wallFace([p[0], p[2]], [q[0], q[2]]),
        g = G.P,
        w = 0.24;
      const h = s < 0 ? y : y + 0.03;
      face(out, 'concrete', [g(0, h, -w), g(G.length, h, -w), g(G.length, h, w), g(0, h, w)], DOWN, RIB);
      for (const e of [-1, 1]) face(out, 'concrete', [g(0, h, e * w), g(G.length, h, e * w), g(G.length, up, e * w), g(0, up, e * w)], out3(G, e), e < 0 ? RIB : COFFER);
    }
}

/** One of the four piers: two legs flaring into the ceiling, an arched niche at either end. */
function pier(out, angle, detail) {
  const t = (angle * Math.PI) / 180,
    [s, c] = [Math.sin(t), Math.cos(t)];
  const L = (r, v, y) => [r * s + v * c, y, r * c - v * s];
  const steps = detail > 2 ? 9 : detail > 1 ? 5 : 1 + detail;
  const ARCH = 4.02;
  const ys = [-1.2, ...spread(0, ARCH, steps), SOFFIT + 0.05];
  const flare = (y) => {
    const f = Math.min(1, Math.max(0, y) / SOFFIT);
    return 0.35 * f + (0.65 * (1 - Math.sqrt(1 - 0.95 * f * f))) / 0.776;
  };
  const rIn = (y) => 22.8 - 4.6 * flare(y),
    rOut = (y) => 30.8 + 3.4 * flare(y),
    half = (y) => 4.8 + 1.2 * flare(y),
    niche = (y) => (y >= ARCH ? 0 : 3.1 * Math.sqrt(1 - (Math.max(0, y) / ARCH) ** 2));
  const niches = detail > 0;
  for (let i = 0; i + 1 < ys.length; i++) {
    const [y, Y] = [ys[i], ys[i + 1]];
    for (const e of [-1, 1]) {
      face(out, 'concrete', [L(rIn(y), e * half(y), y), L(rOut(y), e * half(y), y), L(rOut(Y), e * half(Y), Y), L(rIn(Y), e * half(Y), Y)], [e * c, 0, -e * s], e < 0 ? WALL : TINTS[3]);
      for (const [r, dir] of [[rIn, -1], [rOut, 1]]) {
        if (!niches) {
          if (e > 0) face(out, 'concrete', [L(r(y), -half(y), y), L(r(y), half(y), y), L(r(Y), half(Y), Y), L(r(Y), -half(Y), Y)], [dir * s, 0, dir * c], PALE);
          continue;
        }
        const [n0, n1] = [niche(y), niche(Y)];
        face(out, 'concrete', n1 || n0 ? [L(r(y), e * n0, y), L(r(y), e * half(y), y), L(r(Y), e * half(Y), Y), L(r(Y), e * n1, Y)].filter((p, k, l) => k < 3 || n1 || Math.hypot(p[0] - l[2][0], p[2] - l[2][2]) > 0.01) : [L(r(y), 0, y), L(r(y), e * half(y), y), L(r(Y), e * half(Y), Y), L(r(Y), 0, Y)], [dir * s, 0, dir * c], PALE);
        if (!n0) continue;
        const wall = 26.8 + dir * 0.5;
        face(out, 'concrete', [L(r(y), e * n0, y), L(wall, e * n0, y), L(wall, e * n1, Y), L(r(Y), e * n1, Y)], [-e * c, -0.4, e * s], SHADE);
        if (e > 0) face(out, 'concrete', n1 ? [L(wall, -n0, y), L(wall, n0, y), L(wall, n1, Y), L(wall, -n1, Y)] : [L(wall, -n0, y), L(wall, n0, y), L(wall, 0, Y)], [dir * s, 0, dir * c], SHADE);
      }
    }
  }
  if (detail > 2) for (const dir of [-1, 1]) for (const v of [-0.62, 0.62]) face(out, 'concrete', [L(26.8 + dir * 0.58, v - 0.58, 0.05), L(26.8 + dir * 0.58, v + 0.58, 0.05), L(26.8 + dir * 0.58, v + 0.58, 2.3), L(26.8 + dir * 0.58, v - 0.58, 2.3)], [dir * s, 0, dir * c], PALE);
}

/** The glazed lobby between the two southern piers. */
function lobby(out, detail) {
  const [a, b] = [-33.5, 33.5];
  const n = [3, 6, 14, 14][detail];
  const arc = spread(a, b, n),
    top = detail > 1 ? SOFFIT + 0.02 : SOFFIT - 0.05;
  const [r0, r1] = [22.6, 32.4];
  band(out, 'glass', arc, r1, 0, r1, top, 1, GLASS);
  band(out, 'glass', arc, r0, 0, r0, top, -1, GLASS);
  for (const [e, s] of [[a, -1], [b, 1]]) {
    const t = (e * Math.PI) / 180;
    face(out, 'glass', [at(r0, e, 0), at(r1, e, 0), at(r1, e, top), at(r0, e, top)], [s * Math.cos(t), 0, -s * Math.sin(t)], GLASS);
  }
  if (detail < 2) return;
  for (const e of arc)
    for (const [r, dir] of [[r1, 1], [r0, -1]]) {
      const F = tangent([0, 0], r + dir * 0.1, e),
        P = F.P;
      face(out, 'glass', [P(-0.07, 0, 0), P(0.07, 0, 0), P(0.07, top, 0), P(-0.07, top, 0)], out3(F, dir), FRAME);
    }
  if (detail > 2) for (const [r, s] of [[r1 + 0.1, 1], [r0 - 0.1, -1]]) for (const y of [0.1, 2.5, 4.15]) band(out, 'glass', arc, r, y - 0.05, r, y + 0.05, s, FRAME);
}

/** The plaza, fountain, walls and beds. */
function plaza(out, detail) {
  const Y = 0.05;
  const n = [5, 16, 24, 30][detail];
  const arc = (a, b, k) => spread(a, b, k).map((e) => at(39, e, 0)).map(([x, , z]) => [x, z]);
  const plan = [...arc(16.4, 147.4, n), [21, -47.5], [-22, -47.5], ...arc(214.4, 340.5, n), [-13, 49], [11, 49]];
  cap(out, 'paving', plan, Y, PAVE);
  wallRun(out, 'paving', [...plan, plan[0]], -2.2, Y, STEP);
  const N = facade([0, 0], [-1, 0]);
  if (detail > 1) stairs(out, 'paving', N, -21, 22, -1, Y - 0.02, 47.4, 50.4, 6, STEP);
  else block(out, 'paving', -22, -50, 21, -47.5, -2.2, -0.5, STEP);
  if (!detail) return;
  // The fountain, off the court's centre.
  const f = [-0.4, -5.2],
    k = [12, 20, 32, 48][detail];
  const ring = spread(0, 360, k);
  band(out, 'paving', ring, 8.2, 0, 8.8, 0.35, 1, BLACK, f);
  band(out, 'paving', ring, 8.8, 0.35, 8.8, 0.6, 1, BLACK, f);
  shelf(out, 'paving', ring, 8.4, 8.8, 0.6, 1, BLACK, f);
  band(out, 'paving', ring, 8.4, 0.42, 8.4, 0.6, -1, BLACK, f);
  cap(out, 'glass', circle(8.4, k, f), 0.45, WATER);
  // Walls with hedges behind them.
  const wall = (x0, z0, x1, z1, h, c = WALL) => block(out, 'concrete', x0, z0, x1, z1, -2.5, h, c, { topColor: PALE });
  const hedge = (x0, z0, x1, z1, h) => block(out, 'paving', x0, z0, x1, z1, -1, h, HEDGE);
  for (const [x0, x1] of [[-55, -22.4], [21.4, 55]]) {
    wall(x0, -51.4, x1, -50.7, 2.4);
    hedge(x0 + 0.3, -50.6, x1 - 0.4, -48.3, 2.35);
  }
  for (const [x0, x1] of [[-55, -13.4], [11.4, 55]]) {
    wall(x0, 46.8, x1, 47.5, 2.5);
    hedge(x0 + 0.3, 43.4, x1 - 0.4, 46.7, 2.3);
  }
  wall(54.3, -46, 55, 46.8, 2.5);
  hedge(51.2, -31, 54.2, 32, 2.85);
  // Raised beds with a taller slanting wall.
  for (const e of [-1, 1])
    for (const [p, q] of [[[[37, -21.5], [49.6, -27.8], [49.6, -12.4], [39.6, -13.4]], 0], [[[39.6, 11.8], [49.6, 11.8], [49.6, 26.2], [37, 19.6]], 2]]) {
      const pts = p.map(([x, z]) => [e * x, z]);
      const signed = pts.reduce((v, a, i) => v + a[0] * pts[(i + 1) % 4][1] - pts[(i + 1) % 4][0] * a[1], 0);
      const bed = signed < 0 ? pts : pts.slice().reverse();
      wallRun(out, 'concrete', [...bed, bed[0]], -1.5, 0.95, WALL);
      cap(out, 'paving', bed, 0.95, BED);
      const [a, b] = q ? [pts[2], pts[3]] : [pts[0], pts[1]];
      const G = wallFace(a, b);
      stud(out, 'concrete', G, 0, G.length, -1.5, 2.75, -0.3, 0.3, WALL);
      face(out, 'concrete', [G.P(0, -1.5, -0.3), G.P(G.length, -1.5, -0.3), G.P(G.length, 2.75, -0.3), G.P(0, 2.75, -0.3)], out3(G, -1), WALL);
    }
  if (detail < 2) return;
  for (const i of range(9)) lathe(out, 'concrete', [-10.9 + i * 2.5, 47.4], [[0, 0.6, 0.6], [1.1, 0.62, 0.62]], detail > 2 ? 12 : 7, PALE, { capTop: true });
  if (detail > 2) for (const i of range(9)) lathe(out, 'paving', [-10.9 + i * 2.5, 47.4], [[1.08, 0.5, 0.5], [1.4, 0.42, 0.42], [1.6, 0.1, 0.1]], 7, HEDGE);
}

function build(out, detail) {
  drum(out, detail);
  court(out, detail);
  decks(out, detail);
  for (const a of [45, 135, 225, 315]) pier(out, a, detail);
  lobby(out, detail);
  plaza(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['concrete', 'paving', 'roof', 'glass'] });
export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
