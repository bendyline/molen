/**
 * The Great Hall of the People on the west side of Tiananmen Square, Beijing (1959): the east front with
 * its twelve grey marble columns over a broad stair, the long wings with their pink columns, the taller
 * halls at the north and south ends behind porticoes of twelve columns, and the auditorium rising over the
 * west block. Every mass wears the same crown: a hollow band of green glazed tile, a jutting yellow eave
 * and a set-back yellow parapet.
 *
 * Frame (footprint.json): +Z is the east front, +X north; x = 0 is the axis of the front; Y = 0 is the
 * forecourt. The mapped outlines follow the edges of the eaves, so walls stand about three metres inside
 * them. Heights are the mapped ones (31 m wings, 39 m front, 45 m halls); bays, windows and mouldings are
 * read from the photographs in reference-observations.json. The south end repeats the north. Levels:
 * 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.9 },
  marble: { slot: 'foundation', graph: 'stone_marble', roughness: 0.6 },
  tile: { slot: 'roof', graph: 'tile_glazed', roughness: 0.45 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.18 },
};

const STONE = rgb('f6e4ce'),
  RECESS = rgb('e6cfb6'),
  FRAME = rgb('fbf0e1'),
  FRIEZE = rgb('cfd0bb'),
  RELIEF = rgb('c2ad8d'),
  GREY = rgb('c3cacf'),
  PALE = rgb('e3e1d6'),
  WHITE = rgb('d9d8d0'),
  PINK = rgb('dfab8f'),
  GRANITE = rgb('8d5a4c'),
  GREEN = rgb('3e6350'),
  GREEN_LIGHT = rgb('5a8069'),
  YELLOW = rgb('cf8236'),
  YELLOW_DEEP = rgb('9c5a28'),
  AMBER = rgb('b96f30'),
  ROOF = rgb('b4afa4'),
  GLASS = rgb('3f4d5a'),
  GLASS_HIGH = rgb('4a5a68'),
  BAR = rgb('6e3733'),
  GOLD = rgb('cda850'),
  RED = rgb('c02a20'),
  STEP = rgb('b2b1ac'),
  COURT = rgb('b9b4a8'),
  HEDGE = rgb('4c6b38');

const BASE = -1.2;
const FLOOR = 5;
const pick = (detail, ...values) => values[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

// ------------------------------------------------------------------------------- plans

const rect = (x0, z0, x1, z1) => [
  [x0, z1],
  [x1, z1],
  [x1, z0],
  [x0, z0],
];
/** The wall line of the 31 m building from behind the east front round by the north; the south mirrors it. */
const HALF = [
  [54, 40],
  [54, 56.4],
  [142, 56.4],
  [142, 82.4],
  [164, 82.4],
  [164, -81.4],
  [161.6, -81.4],
  [161.6, -88.4],
  [144.2, -88.4],
  [144.2, -81.4],
  [141.2, -81.4],
  [141.2, -53.2],
  [62.8, -53.2],
  [62.8, -83.4],
  [59.3, -83.4],
  [59.3, -120],
];
const BODY = [...HALF, ...HALF.map(([x, z]) => [-x, z]).reverse()];
const COURTYARD = [
  [-106, 39.5],
  [-71.7, 39.5],
  [-71.7, -35.1],
  [-106, -35.1],
];
const FRONT = { hx: 55.2, z0: -54.6, z1: 60, wall: 34 };

/** The ring moved out by d, corners mitred. */
function offsetRing(ring, d) {
  const n = ring.length;
  return ring.map((p, i) => {
    const A = wallFace(ring[(i + n - 1) % n], p),
      B = wallFace(p, ring[(i + 1) % n]);
    const k = 1 + A.normal[0] * B.normal[0] + A.normal[1] * B.normal[1];
    return [p[0] + ((A.normal[0] + B.normal[0]) * d) / k, p[1] + ((A.normal[1] + B.normal[1]) * d) / k];
  });
}
const cap = (out, slot, ring, y, color, holes = []) => {
  if (!out.addCap(slot, 'palette:#ffffff', ring, holes, () => y, [0, 1, 0], (p) => p, color)) throw new Error('cap');
};

// ------------------------------------------------------------------------------- walls

/** One wall with rectangular recesses [{ a, b, lo, hi, depth }], sorted along it. */
function wall(out, F, length, y0, y1, recesses, color) {
  let u = 0;
  for (const r of recesses) {
    if (r.a > u + 0.01) flat(out, 'stone', F, u, r.a, y0, y1, 0, color);
    flat(out, 'stone', F, r.a, r.b, r.hi, y1, 0, color);
    flat(out, 'stone', F, r.a, r.b, y0, r.lo, 0, color);
    flat(out, 'stone', F, r.a, r.b, r.lo, r.hi, -r.depth, RECESS);
    const P = F.P;
    quad4(out, 'stone', P(r.a, r.lo, 0), P(r.a, r.lo, -r.depth), P(r.a, r.hi, -r.depth), P(r.a, r.hi, 0), RECESS);
    quad4(out, 'stone', P(r.b, r.lo, -r.depth), P(r.b, r.lo, 0), P(r.b, r.hi, 0), P(r.b, r.hi, -r.depth), RECESS);
    quad4(out, 'stone', P(r.a, r.hi, -r.depth), P(r.b, r.hi, -r.depth), P(r.b, r.hi, 0), P(r.a, r.hi, 0), RECESS);
    quad4(out, 'marble', P(r.a, r.lo, 0), P(r.b, r.lo, 0), P(r.b, r.lo, -r.depth), P(r.a, r.lo, -r.depth), STEP);
    u = r.b;
  }
  if (length > u + 0.01) flat(out, 'stone', F, u, length, y0, y1, 0, color);
}
/** Walls round a ring; `recesses[i]` belong to the wall leaving corner i. */
function shell(out, ring, y0, y1, recesses = {}, color = STONE) {
  ring.forEach((p, i) => {
    const F = wallFace(p, ring[(i + 1) % ring.length]);
    wall(out, F, F.length, y0, y1, recesses[i] ?? [], color);
  });
}

/** A window lying against a wall `d` in front of the frame's plane, with a stone frame and red bars. */
function pane(out, F, u, y, w, h, d, detail, { cols = 2, rows = 2, color = GLASS } = {}) {
  const a = u - w / 2,
    b = u + w / 2;
  flat(out, 'glass', F, a, b, y, y + h, d + pick(detail, 0.12, 0.12, 0.06, 0.04), color);
  if (detail < 2) return;
  const bar = (u0, u1, v0, v1) => flat(out, 'paint', F, u0, u1, v0, v1, d + 0.12, BAR);
  if (detail === 2) return cols > 2 ? bar(u - 0.12, u + 0.12, y, y + h) : undefined;
  const t = 0.09;
  for (let i = 1; i < cols; i++) bar(a + (w * i) / cols - t, a + (w * i) / cols + t, y, y + h);
  for (let i = 1; i < rows; i++) bar(a, b, y + (h * i) / rows - t, y + (h * i) / rows + t);
  // A moulded stone frame standing round it.
  const f = 0.3,
    e = d + 0.24,
    P = F.P;
  const inner = [[a, y], [b, y], [b, y + h], [a, y + h]],
    outer = [[a - f, y - f], [b + f, y - f], [b + f, y + h + f], [a - f, y + h + f]];
  for (let i = 0; i < 4; i++) {
    const k = (i + 1) % 4,
      [p, q, r, s] = [inner[i], inner[k], outer[k], outer[i]];
    quad4(out, 'stone', P(...s, e), P(...r, e), P(...q, e), P(...p, e), FRAME);
    quad4(out, 'stone', P(...p, e), P(...q, e), P(...q, d), P(...p, d), FRAME);
    quad4(out, 'stone', P(...s, d), P(...r, d), P(...r, e), P(...s, e), FRAME);
  }
}
/** The three rows of the 31 m building's end blocks. */
function rows(out, F, us, w, detail, d = 0) {
  for (const u of us) {
    pane(out, F, u, 22, w, 3.1, d, detail);
    pane(out, F, u, 13.2, w, 5.2, d, detail, { rows: 3 });
    if (detail > 1) pane(out, F, u, 5.4, w, 3.6, d, detail);
  }
}

// ------------------------------------------------------------------------------- crowns

/** The crown on a wall line: green band, jutting eave, set-back parapet. Returns the roof's height. */
function crown(out, ring, y, s, detail, holes = []) {
  const at = (d) => offsetRing(ring, d * s);
  const band = (slot, d0, h0, d1, h1, color) => {
    const lo = at(d0),
      hi = at(d1);
    lo.forEach((p, i) => {
      const k = (i + 1) % lo.length,
        q = lo[k],
        r = hi[k],
        t = hi[i];
      quad4(out, slot, [p[0], y + h0 * s, p[1]], [q[0], y + h0 * s, q[1]], [r[0], y + h1 * s, r[1]], [t[0], y + h1 * s, t[1]], color);
    });
  };
  if (detail < 1) {
    band('tile', 0, 0, 3.4, 2.4, GREEN);
    band('tile', 3.4, 2.4, 1.2, 5.3, YELLOW);
    cap(out, 'stone', at(1.2), y + 5.3 * s, ROOF, holes);
    return y + 5.3 * s;
  }
  if (detail < 2) {
    band('tile', 0, 0, 1.4, 2.1, GREEN);
    band('tile', 1.4, 2.1, 3.3, 2.4, YELLOW_DEEP);
    band('tile', 3.3, 2.4, 3.4, 3.3, YELLOW);
    band('tile', 3.4, 3.3, 1.2, 4, YELLOW_DEEP);
    band('tile', 1.2, 4, 1.2, 5.3, AMBER);
    cap(out, 'stone', at(1.2), y + 5.3 * s, ROOF, holes);
    return y + 5.3 * s;
  }
  band('tile', 0, 0, 0.35, 0, GREEN);
  band('tile', 0.35, 0, 0.45, 0.6, GREEN_LIGHT);
  band('tile', 0.45, 0.6, 0.7, 1.4, GREEN);
  band('tile', 0.7, 1.4, 1.5, 2.1, GREEN);
  band('tile', 1.5, 2.1, 3.1, 2.3, YELLOW_DEEP);
  band('tile', 3.1, 2.3, 3.4, 2.5, YELLOW_DEEP);
  band('tile', 3.4, 2.5, 3.5, 3.3, YELLOW);
  band('tile', 3.5, 3.3, 1.3, 3.95, AMBER);
  band('tile', 1.3, 3.95, 1.2, 4.7, YELLOW_DEEP);
  band('tile', 1.2, 4.7, 1.5, 4.8, YELLOW);
  band('tile', 1.5, 4.8, 1.5, 5.3, YELLOW);
  band('tile', 1.5, 5.3, 0.5, 5.3, AMBER);
  cap(out, 'stone', at(0.5), y + 5.3 * s, ROOF, holes);
  if (detail > 2)
    ring.forEach((p, i) => {
      const F = wallFace(p, ring[(i + 1) % ring.length]);
      if (F.length < 12) return;
      const n = Math.round(F.length / 2.5);
      for (let k = 0; k < n; k++) {
        const u = ((k + 0.5) / n) * F.length;
        // Brackets hanging in the green hollow.
        const [a, b, lo, hi, near, far] = [u - 0.45, u + 0.45, y + 1.05 * s, y + 2.2 * s, 0.5 * s, 2.3 * s],
          P = F.P;
        quad4(out, 'tile', P(a, lo, far), P(b, lo, far), P(b, hi, far), P(a, hi, far), GREEN_LIGHT);
        quad4(out, 'tile', P(a, lo, near), P(a, lo, far), P(a, hi, far), P(a, hi, near), GREEN_LIGHT);
        quad4(out, 'tile', P(b, lo, far), P(b, lo, near), P(b, hi, near), P(b, hi, far), GREEN_LIGHT);
        quad4(out, 'tile', P(a, lo, near), P(b, lo, near), P(b, lo, far), P(a, lo, far), GREEN_LIGHT);
      }
    });
  return y + 5.3 * s;
}
/** Flagpoles along a roof edge. */
function poles(out, F, us, y, d, h) {
  for (const u of us) fbox(out, 'paint', F, u - 0.14, u + 0.14, y - 0.05, y + h, d - 0.14, d + 0.14, WHITE);
}

// ------------------------------------------------------------------------------- columns

/** A round column on a granite foot under a carved capital, from y0 to y1. */
function column(out, F, u, d, r, y0, y1, detail, color, foot = GRANITE) {
  const p = F.P(u, 0, d),
    c = [p[0], p[2]],
    fine = color === GREY,
    n = pick(detail, 4, 4, fine ? 8 : 6, fine ? 12 : 10);
  const lay = (slot, layers, tint, sides = n) =>
    lathe(out, slot, c, layers.map(([y, q]) => [y, q, q]), sides, tint, { rotation: sides === 4 ? Math.PI / 4 : 0, capTop: false });
  if (detail < 2) return lay('marble', [[y0, r * 1.15], [y1, r * 1.15]], color);
  const k = r;
  lay(foot === GRANITE ? 'stone' : 'marble', [[y0, k * 1.18], [y0 + k * 1.95, k * 1.14], [y0 + k * 2, k * 0.9]], foot);
  lay('marble', [[y0 + k * 2 - 0.02, k * 1.02], [y1 - k * 2, k * 0.94]], color);
  if (detail < 3) return lay('marble', [[y1 - k * 2.1, k * 0.9], [y1 - k * 2, k], [y1 - k * 0.5, k * 1.15], [y1, k * 1.42]], PALE);
  lay('marble', [[y1 - k * 2.2, k * 0.9], [y1 - k * 2.1, k * 1.05], [y1 - k * 0.8, k * 1.12], [y1 - k * 0.4, k * 1.42], [y1, k * 1.42]], PALE);
}

// ------------------------------------------------------------------------------- the east front

/** Column axes of the front, metres from its middle; the middle bay is the widest. */
const FRONT_COLUMNS = [5, 13, 20, 27.1, 34.1, 41.2];
const mirrored = (list) => [...list.map((v) => -v).reverse(), ...list];

function eastFront(out, detail) {
  const { hx, z0, z1, wall: top } = FRONT;
  const ring = rect(-hx, z0, hx, z1);
  const deep = 6.4;
  shell(out, ring, BASE, top, { 0: [{ a: hx - 42.7, b: hx + 42.7, lo: FLOOR, hi: 29.7, depth: deep }] });
  const F = facade([0, z1], [1, 0]);
  const cols = mirrored(FRONT_COLUMNS);
  for (const u of cols) column(out, F, u, -1.35, 1.02, FLOOR, 29.72, detail, GREY);
  // Between the columns: five tall doorways in the middle, windows on both sides.
  for (let i = 0; i + 1 < cols.length; i++) {
    const u = (cols[i] + cols[i + 1]) / 2,
      w = cols[i + 1] - cols[i] - 2.5;
    if (Math.abs(i - 5) < 3) {
      pane(out, F, u, 10.8, w, 16.3, -deep, detail, { cols: w > 6 ? 6 : 4, rows: 7 });
      flat(out, 'paint', F, u - w / 2, u + w / 2, FLOOR, 10.8, -deep + 0.12, GOLD);
      if (detail > 1) for (let k = 0; k < 3; k++) flat(out, 'glass', F, u + (k - 1.5) * (w / 3) + 0.25, u + (k - 0.5) * (w / 3) - 0.25, FLOOR + 0.2, 8.6, -deep + 0.2, GLASS);
      if (detail > 2) {
        for (const y of [9, 10.7]) fbox(out, 'paint', F, u - w / 2, u + w / 2, y - 0.14, y + 0.14, -deep, -deep + 0.4, GOLD, { bottom: true });
        for (let k = 0; k < 4; k++) fbox(out, 'paint', F, u + (k - 1.5) * (w / 3) - 0.16, u + (k - 1.5) * (w / 3) + 0.16, FLOOR, 10.7, -deep, -deep + 0.34, GOLD);
      }
    } else {
      pane(out, F, u, 22.4, w * 0.86, 4.6, -deep, detail, { cols: 3, rows: 3 });
      pane(out, F, u, 6, w * 0.86, 12.9, -deep, detail, { cols: 3, rows: 6 });
    }
  }
  // The frieze with its carved panels, and the emblem as a plain roundel.
  if (detail > 0) {
    for (const [G, half] of [
      [F, hx],
      [facade([hx, (z0 + z1) / 2], [0, -1]), (z1 - z0) / 2],
      [facade([-hx, (z0 + z1) / 2], [0, 1]), (z1 - z0) / 2],
    ])
      fbox(out, 'stone', G, -half - 0.25, half + 0.25, 29.9, 34, -0.2, 0.25, FRIEZE, { bottom: true });
    const panels = cols.slice(0, -1).map((c, i) => [(c + cols[i + 1]) / 2, 2.1]);
    for (const [u, half] of [...panels, [-49, 3.2], [49, 3.2]])
      if (detail > 2) {
        fbox(out, 'stone', F, u - half, u + half, 30.9, 33.1, 0.2, 0.42, RELIEF, { bottom: true });
        for (let k = 0; k < 5; k++) for (const v of [31.45, 32.5]) fbox(out, 'stone', F, u + (k - 2) * half * 0.36 - 0.24, u + (k - 2) * half * 0.36 + 0.24, v - 0.24, v + 0.24, 0.4, 0.56, STONE, { bottom: true });
      } else flat(out, 'stone', F, u - half, u + half, 30.9, 33.1, 0.4, RELIEF);
  }
  emblem(out, F, 33.4, detail);
  const roof = crown(out, ring, top, 1, detail);
  if (detail > 1) poles(out, F, Array.from({ length: 17 }, (_, i) => (i - 8) * 6.7), roof, -1.2, 8);
}
function emblem(out, F, y, detail) {
  const n = pick(detail, 6, 8, 14, 24),
    disc = (r, d0, d1, color) => {
      const at = (i, d) => F.P(r * Math.cos((i / n) * Math.PI * 2), y + r * Math.sin((i / n) * Math.PI * 2), d);
      for (let i = 0; i < n; i++) {
        tri(out, 'paint', F.P(0, y, d1), at(i, d1), at(i + 1, d1), color);
        quad4(out, 'paint', at(i, d0), at(i + 1, d0), at(i + 1, d1), at(i, d1), color);
      }
    };
  disc(2.5, 0.2, 2.2, GOLD);
  disc(1.95, 2.1, 2.36, RED);
}

/** The stair, spreading toward its foot, between pale cheeks; terraces and ramps on both sides. */
function stair(out, detail) {
  const top = FRONT.z1 + 2,
    foot = top + 16;
  const half = (z) => 41.6 + (z - top) * 0.32;
  abox(out, 'marble', [-44.6, BASE, FRONT.z1 - 0.3], [44.6, FLOOR, top], STEP, { bottom: false });
  // Two flights with a landing between them: [z, y] at each nosing.
  const n = pick(detail, 1, 1, 7, 15);
  const flight = (z0, z1, y0, y1) => Array.from({ length: n }, (_, i) => [z0 + ((z1 - z0) * i) / n, y0 + ((y1 - y0) * i) / n, z0 + ((z1 - z0) * (i + 1)) / n, y0 + ((y1 - y0) * (i + 1)) / n]);
  const low = 0.12;
  const steps = [...flight(top, top + 6.6, FLOOR, 2.6), [top + 6.6, 2.6, top + 9.2, 2.6], ...flight(top + 9.2, foot, 2.6, low)];
  const P = (e, y, z) => [e * half(z), y, z];
  for (const [za, ya, zb, yb] of steps) {
    if (detail < 2) {
      quad4(out, 'marble', P(-1, yb, zb), P(1, yb, zb), P(1, ya, za), P(-1, ya, za), STEP);
      continue;
    }
    // Riser down at the upper nosing, then the tread.
    if (ya > yb) quad4(out, 'marble', P(-1, yb, za), P(1, yb, za), P(1, ya, za), P(-1, ya, za), STEP);
    quad4(out, 'marble', P(-1, yb, zb), P(1, yb, zb), P(1, yb, za), P(-1, yb, za), STEP);
  }
  quad4(out, 'marble', P(-1, BASE, foot), P(1, BASE, foot), P(1, low, foot), P(-1, low, foot), STEP);
  // Closed below and at the sides, inside the cheeks.
  quad4(out, 'marble', P(-1, BASE, top), P(1, BASE, top), P(1, BASE, foot), P(-1, BASE, foot), STEP);
  for (const [za, ya, zb, yb] of steps) {
    const y = detail < 2 ? ya : yb;
    quad4(out, 'marble', P(1, BASE, zb), P(1, BASE, za), P(1, y, za), P(1, yb, zb), STEP);
    quad4(out, 'marble', P(-1, BASE, za), P(-1, BASE, zb), P(-1, yb, zb), P(-1, y, za), STEP);
  }
  for (const e of [-1, 1]) {
    // Cheek walls following the slope.
    const w = 1.1,
      ring = (z, y) => {
        const a = e * (half(z) - 0.1),
          b = e * (half(z) + w);
        const [l, r] = [Math.min(a, b), Math.max(a, b)];
        return [
          [l, BASE, z],
          [r, BASE, z],
          [r, y, z],
          [l, y, z],
        ];
      };
    loft(out, 'marble', [ring(foot + 0.4, 0.9), ring(top - 0.3, FLOOR + 0.5)], PALE);
    // Planted terrace beside the stair and the carriage ramp falling away along the wing.
    const x0 = e > 0 ? 42.2 : -56,
      x1 = e > 0 ? 56 : -42.2;
    abox(out, 'stone', [x0, BASE, FRONT.z1 - 0.3], [x1, FLOOR - 0.4, top + 7.4], STONE, { bottom: false });
    if (detail > 1) abox(out, 'marble', [x0 - 0.25, FLOOR - 0.6, FRONT.z1 - 0.3], [x1 + 0.25, FLOOR - 0.1, top + 7.7], PALE);
    if (detail > 1) abox(out, 'paint', [e > 0 ? 45.4 : -54.6, FLOOR - 0.2, top + 4.6], [e > 0 ? 54.6 : -45.4, FLOOR + 0.6, top + 6.6], HEDGE, { bottom: false });
    const slab = (x, y) => [
      [x, BASE, FRONT.z1 + 0.6],
      [x, BASE, top + 6.6],
      [x, y, top + 6.6],
      [x, y, FRONT.z1 + 0.6],
    ];
    loft(out, 'stone', e > 0 ? [slab(56, FLOOR - 0.4), slab(88, 0.1)] : [slab(-88, 0.1), slab(-56, FLOOR - 0.4)], STEP);
    if (detail > 2) lamp(out, e * 50, top + 1.6, FLOOR - 0.1);
  }
}
/** One of the tall white lamp clusters on the terraces. */
function lamp(out, x, z, y) {
  abox(out, 'marble', [x - 1.3, y - 0.05, z - 1.3], [x + 1.3, y + 1, z + 1.3], PALE);
  lathe(out, 'marble', [x, z], [[y + 0.95, 0.6, 0.6], [y + 2, 0.34, 0.34], [y + 7.4, 0.26, 0.26]], 8, PALE);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2,
      c = [x + 1.2 * Math.cos(a), z + 1.2 * Math.sin(a)];
    lathe(out, 'marble', c, [[y + 7.2, 0.1, 0.1], [y + 7.5, 0.42, 0.42], [y + 8.1, 0.42, 0.42], [y + 8.4, 0.1, 0.1]], 6, PALE, { capBottom: true });
  }
  abox(out, 'marble', [x - 1.3, y + 6.7, z - 0.14], [x + 1.3, y + 7.25, z + 0.14], PALE);
  abox(out, 'marble', [x - 0.14, y + 6.7, z - 1.3], [x + 0.14, y + 7.25, z + 1.3], PALE);
  lathe(out, 'marble', [x, z], [[y + 7.4, 0.3, 0.3], [y + 8.6, 0.5, 0.5], [y + 9.4, 0.12, 0.12]], 6, PALE);
}

// ------------------------------------------------------------------------------- the 31 m building

const LOW = 26.5;
/** Edge index in BODY of the wall leaving HALF[i] on the north, and its mirror image on the south. */
const north = (i) => i;
const south = (i) => 2 * HALF.length - 2 - i;
const edge = (i) => {
  const F = wallFace(BODY[i], BODY[(i + 1) % BODY.length]);
  return { F, L: F.length };
};

function body(out, detail) {
  const recesses = {};
  const put = (i, list) => (recesses[i] = [...(recesses[i] ?? []), ...list].sort((p, q) => p.a - q.a));
  const wingE = { lo: 2.2, hi: 25.2, depth: 2.2 };
  put(north(1), [{ a: 2.6, b: 86.8, ...wingE }]);
  put(south(1), [{ a: 1.2, b: 85.4, ...wingE }]);
  for (const i of [north(11), south(11)]) put(i, [{ a: 1.2, b: edge(i).L - 1.2, ...wingE }]);
  for (const i of [north(12), south(12)]) put(i, [{ a: 3.2, b: edge(i).L - 4, ...wingE }]);
  const west = north(15);
  put(west, [{ a: 59.3 - 34.2, b: 59.3 + 34.2, lo: 2.4, hi: 25.3, depth: 5 }]);
  shell(out, BODY, BASE, LOW, recesses);
  // The inner court.
  const court = [...COURTYARD].reverse(),
    top = LOW + 5.3 * 0.85;
  court.forEach((p, i) => {
    const F = wallFace(p, court[(i + 1) % 4]);
    flat(out, 'stone', F, 0, F.length, BASE, top, 0, STONE);
    if (detail > 0) for (let k = 0, n = Math.round(F.length / 6); k < n; k++) {
      const u = ((k + 0.5) / n) * F.length;
      flat(out, 'glass', F, u - 1.2, u + 1.2, 21.5, 24.8, 0.12, GLASS);
      flat(out, 'glass', F, u - 1.2, u + 1.2, 12, 17.5, 0.12, GLASS);
      if (detail > 1) flat(out, 'glass', F, u - 1.2, u + 1.2, 4, 8.5, 0.12, GLASS);
    }
  });
  cap(out, 'marble', COURTYARD.map(([x, z]) => [x, z]), 0.35, COURT);
  const roof = crown(out, BODY, LOW, 0.85, detail, [court]);

  // Pink half-hidden columns along the wings, a window above and below in each bay.
  const wing = (F, a, b, n) => {
    const at = (k) => a + ((b - a) * k) / n;
    for (let k = 1; k < n; k++) column(out, F, at(k), -1.1, 0.86, 2.2, 25.22, detail, PINK, PINK);
    for (let k = 0; k < n; k++) {
      const u = (at(k) + at(k + 1)) / 2;
      pane(out, F, u, 21.4, 2.5, 3, -2.2, detail);
      pane(out, F, u, 12.6, 2.5, 5.6, -2.2, detail, { rows: 3 });
      if (detail > 1) pane(out, F, u, 4.6, 2.5, 4, -2.2, detail);
    }
  };
  wing(edge(north(1)).F, 2.6, 86.8, 15);
  wing(edge(south(1)).F, 1.2, 85.4, 15);
  for (const i of [north(11), south(11)]) wing(edge(i).F, 1.2, edge(i).L - 1.2, 13);
  for (const i of [north(12), south(12)]) wing(edge(i).F, 3.2, edge(i).L - 4, 5);
  // The end blocks: three window columns to the square, four round the corner, three to the west.
  for (const i of [north(3), south(3)]) rows(out, edge(i).F, [6, 11, 16], 2.4, detail);
  for (const i of [north(2), south(2)]) rows(out, edge(i).F, [6.5, 13, 19.5], 2.4, detail);
  for (const i of [north(4), south(4)]) {
    const { F, L } = edge(i),
      list = [5.6, 9.9, 14.2, 18.5];
    const all = [...list, L - 5.4, L - 10.4, L - 15.4];
    rows(out, F, i === north(4) ? all : all.map((u) => L - u), 2.2, detail);
  }
  for (const i of [north(7), south(7)]) rows(out, edge(i).F, [4.4, 8.7, 13], 2.2, detail);
  for (const i of [north(10), south(10)]) rows(out, edge(i).F, [6, 13.5, 21], 2.4, detail);
  for (const i of [north(14), south(14)]) {
    const { F, L } = edge(i),
      list = [24, 28.5, 33];
    rows(out, F, i === north(14) ? list : list.map((u) => L - u), 2.2, detail);
    rows(out, F, i === north(14) ? [8, 14] : [L - 8, L - 14], 2.6, detail);
  }
  // The west front: twelve pale columns between plain ends.
  const W = facade([0, -120], [-1, 0]);
  for (let k = 0; k < 12; k++) column(out, W, (k - 5.5) * 6, -1.3, 0.98, 2.4, 25.32, detail, WHITE, WHITE);
  for (let k = 0; k < 11; k++) {
    pane(out, W, (k - 5) * 6, 20.8, 2.6, 3.4, -5, detail);
    pane(out, W, (k - 5) * 6, 10.6, 2.6, 6.6, -5, detail, { rows: 3 });
  }
  rows(out, W, [-51.6, -46.6, -41.6, 41.6, 46.6, 51.6], 2.5, detail);
  if (detail > 2) {
    for (const i of [north(1), south(1)]) poles(out, edge(i).F, [8, 22, 36, 50, 64, 80], roof, -1, 7);
    poles(out, W, [-54, -36, -18, 0, 18, 36, 54], roof, -1, 7);
  }
  // Plant and skylights on the big flat roofs.
  if (detail > 0) for (const [x, z, a, b, h] of [[95, 0, 26, 40, 2.4], [122, -20, 10, 16, 3], [-90, -45, 24, 8, 2.2], [88, 34, 12, 10, 1.8]]) abox(out, 'stone', [x - a / 2, roof - 0.1, z - b / 2], [x + a / 2, roof + h, z + b / 2], PALE, { bottom: false });
}

// ------------------------------------------------------------------------------- the taller halls

const HIGH = 40.4;
/** The hall at one end (e = 1 north, -1 south) and the portico before it. */
function endHall(out, e, detail) {
  const mid = 4,
    x0 = 148,
    x1 = 164.8,
    half = 53.8;
  const ring = e > 0 ? rect(x0, mid - half, x1, mid + half) : rect(-x1, mid - half, -x0, mid + half);
  shell(out, ring, BASE, HIGH);
  const roof = crown(out, ring, HIGH, 1, detail);
  const F = e > 0 ? facade([x1, mid], [0, -1]) : facade([-x1, mid], [0, 1]);
  const B = e > 0 ? facade([x0, mid], [0, 1]) : facade([-x0, mid], [0, -1]);
  for (let k = -7; k <= 7; k++) {
    pane(out, F, k * 6, 34, 2.6, 3.8, 0, detail, { color: GLASS_HIGH });
    if (detail > 0) pane(out, B, k * 6, 34, 2.4, 3.2, 0, detail, { color: GLASS_HIGH });
  }
  for (const u of [-50, 50]) {
    pane(out, F, u, 34, 2.8, 3.8, 0, detail);
    pane(out, F, u, 21.4, 2.8, 6, 0, detail, { rows: 3 });
    pane(out, F, u, 12.4, 2.8, 5, 0, detail, { rows: 3 });
    if (detail > 1) pane(out, F, u, 5, 2.8, 4.4, 0, detail);
  }
  for (const v of [-1, 1]) {
    const G = v > 0 ? facade([(e * (x0 + x1)) / 2, mid + half], [1, 0]) : facade([(e * (x0 + x1)) / 2, mid - half], [-1, 0]);
    for (const u of [-4.5, 0, 4.5]) pane(out, G, u, 34, 2.4, 3.4, 0, detail);
  }
  // The portico: twelve grey columns between solid ends, under the crown of the lower building.
  const w = 45,
    z = x1 + 4.6;
  const porch = e > 0 ? rect(x1 - 1, mid - w, z, mid + w) : rect(-z, mid - w, 1 - x1, mid + w);
  const long = e > 0 ? 1 : 3;
  shell(out, porch, BASE, LOW, { [long]: [{ a: w - 36.4, b: w + 36.4, lo: 2.4, hi: 25.4, depth: 4.6 }] });
  crown(out, porch, LOW, 0.85, detail);
  const Q = e > 0 ? facade([z, mid], [0, -1]) : facade([-z, mid], [0, 1]);
  for (let k = 0; k < 12; k++) column(out, Q, (k - 5.5) * 6.4, -1.3, 1, 2.4, 25.42, detail, GREY);
  for (let k = 0; k < 11; k++) {
    pane(out, Q, (k - 5) * 6.4, 20.8, 2.8, 3.4, -4.6, detail);
    pane(out, Q, (k - 5) * 6.4, 10.6, 2.8, 6.6, -4.6, detail, { rows: 3 });
    if (detail > 1) flat(out, 'paint', Q, (k - 5) * 6.4 - 1.4, (k - 5) * 6.4 + 1.4, 2.4, 7, -4.48, Math.abs(k - 5) < 3 ? GOLD : BAR);
  }
  // Steps up to the portico.
  const n = pick(detail, 0, 1, 4, 8);
  for (let i = 0; i < n; i++) {
    const y = (2.4 * (n - i)) / n,
      out0 = z - 0.4,
      out1 = z + 1.2 + (i + 1) * (4.8 / n);
    abox(out, 'marble', [e > 0 ? out0 : -out1, BASE, mid - 38], [e > 0 ? out1 : -out0, y, mid + 38], STEP, { bottom: false });
  }
  if (detail > 1) poles(out, F, Array.from({ length: 15 }, (_, i) => (i - 7) * 7.2), roof, -1.2, 8);
}

/** The great auditorium over the west block, with its loggia of square piers. */
function auditorium(out, detail) {
  const ring = rect(-36.6, -101.9, 34, -21);
  const mid = -1.3,
    y0 = 29;
  const W = facade([mid, -101.9], [-1, 0]);
  shell(out, ring, y0, HIGH, { 2: [{ a: 35.3 - 29.2, b: 35.3 + 29.2, lo: 31.2, hi: 39, depth: 2.6 }] });
  crown(out, ring, HIGH, 1, detail);
  for (let k = 1; k < 10; k++) {
    const u = -29.2 + k * 5.84;
    fbox(out, 'stone', W, u - 0.9, u + 0.9, 31.2, 39.05, -2.7, -0.1, STONE, { bottom: false });
    if (detail > 1) for (const s of [-1, 1]) fbox(out, 'stone', W, u + s * 0.9 - 0.45, u + s * 0.9 + 0.45, 38.1, 39.02, -2.6, -0.2, STONE, { bottom: true });
  }
  for (const [x, along] of [
    [34, -1],
    [-36.6, 1],
  ]) {
    const G = facade([x, -61.4], [0, along]);
    for (let k = -4; k <= 4; k++) flat(out, 'glass', G, k * 7.6 - 0.7, k * 7.6 + 0.7, 37.4, 39.2, 0.12, GLASS);
  }
  // The stage house south of the court.
  const stage = rect(-139.4, -33, -111.6, 41.8);
  shell(out, stage, y0, 33.4);
  crown(out, stage, 33.4, 0.8, detail);
}

function build(out, detail) {
  eastFront(out, detail);
  stair(out, detail);
  body(out, detail);
  endHall(out, 1, detail);
  endHall(out, -1, detail);
  auditorium(out, detail);
}

/** From afar: the masses, their dark and yellow crowns, and the colonnades as pale bars on shade. */
function skyline(out) {
  const box = (x0, z0, x1, z1, y0, y1, s) => {
    const ring = rect(x0, z0, x1, z1);
    shell(out, ring, y0, y1);
    crown(out, ring, y1, s, 0);
  };
  shell(out, BODY, BASE, LOW);
  const court = [...COURTYARD].reverse();
  court.forEach((p, i) => {
    const F = wallFace(p, court[(i + 1) % 4]);
    flat(out, 'stone', F, 0, F.length, BASE, LOW + 4.505, 0, STONE);
  });
  cap(out, 'marble', COURTYARD, 0.35, COURT);
  crown(out, BODY, LOW, 0.85, 0, [court]);
  box(-FRONT.hx, FRONT.z0, FRONT.hx, FRONT.z1, BASE, FRONT.wall, 1);
  box(-36.6, -101.9, 34, -21, 29, HIGH, 1);
  box(-139.4, -33, -111.6, 41.8, 29, 33.4, 0.8);
  const bars = (F, us, w, y0, y1, reach, shade, color) => {
    flat(out, 'glass', F, -reach, reach, y0, y1, 0.3, shade);
    for (const u of us) flat(out, 'marble', F, u - w, u + w, y0, y1, 0.7, color);
  };
  const twelve = (s) => Array.from({ length: 12 }, (_, k) => (k - 5.5) * s);
  const SHADE = rgb('6d6560');
  bars(facade([0, FRONT.z1], [1, 0]), mirrored(FRONT_COLUMNS), 1.1, FLOOR, 29.7, 42.7, SHADE, GREY);
  bars(facade([0, -120], [-1, 0]), twelve(6), 1.1, 2.4, 25.3, 34.2, SHADE, WHITE);
  for (const e of [-1, 1]) {
    box(e > 0 ? 148 : -164.8, -49.8, e > 0 ? 164.8 : -148, 57.8, BASE, HIGH, 1);
    const ring = e > 0 ? rect(163.8, -41, 169.4, 49) : rect(-169.4, -41, -163.8, 49);
    shell(out, ring, BASE, LOW);
    crown(out, ring, LOW, 0.85, 0);
    bars(e > 0 ? facade([169.4, 4], [0, -1]) : facade([-169.4, 4], [0, 1]), twelve(6.4), 1.1, 2.4, 25.4, 36.4, SHADE, GREY);
    // Wings: a band of shade with the pink columns.
    for (const F of [facade([e * 98.6, 56.4], [1, 0]), facade([e * 102, -53.2], [-1, 0])]) {
      flat(out, 'glass', F, -38, 38, 3, 25.2, 0.3, rgb('8f8076'));
      for (let k = 0; k < 7; k++) flat(out, 'marble', F, (k - 3) * 11.4 - 2.6, (k - 3) * 11.4 + 2.6, 3, 25.2, 0.7, PINK);
    }
  }
  stair(out, 0);
  emblem(out, facade([0, FRONT.z1], [1, 0]), 33.4, 0);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'marble', 'tile', 'paint', 'glass'] });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
