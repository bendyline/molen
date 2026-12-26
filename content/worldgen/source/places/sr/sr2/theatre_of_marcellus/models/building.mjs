/**
 * Theatre of Marcellus, Rome (dedicated 13 or 11 BC), with the Palazzo Orsini that Baldassarre Peruzzi built on it
 * for the Savelli in the 16th century: twelve worn travertine bays in two orders of arches, the bays rebuilt in
 * peperino in 1926-1932 beside them, the brick palace of two storeys that follows the curve above, the brick buttress
 * at the south end, and the ranges, wings and small gardens of the palace on the mound of the seats behind.
 *
 * Frame (footprint.json): +X is east, +Z south, the origin the middle of the mapped theatre and palace. Y = 0 is the
 * ground before the arches. The arcade lies on a circle of 59 m fitted to the map; bays are counted from its south
 * end, 4.36 degrees each. Buildings behind are laid out from the mapped outline, in the frame of the survey shifted by
 * SHIFT. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, fbox, lathe, opening, outwardRing, quad4, rgb, roundArch, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  travertine: { slot: 'wall', graph: 'stone_travertine', roughness: 0.92 },
  peperino: { slot: 'wall', graph: 'stone_travertine', roughness: 0.94 },
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.95 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.9 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.9 },
  green: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 1 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.75 },
};

const STONE = rgb('cbc3b3'),
  STONE2 = rgb('d8d0c1'),
  WORN = rgb('aaa191'),
  BROWN = rgb('958874'),
  BROWN2 = rgb('9d907b'),
  TUFA = rgb('665343'),
  BRICK = rgb('a08f80'),
  BRICK2 = rgb('b3a392'),
  RED = rgb('a58c7a'),
  ROSE = rgb('ae9b8c'),
  PALE = rgb('c0ae9d'),
  TILE = rgb('a08e7c'),
  FRAME = rgb('b9ad9b'),
  CORNICE = rgb('8b7664'),
  DEEP = rgb('5d5144'),
  SHADOW = rgb('453c33'),
  DARK = rgb('2f2a25'),
  GLASS = rgb('4d5559'),
  GRASS = rgb('7f8a57'),
  LEAF = rgb('566a41');
const DEG = Math.PI / 180;
const pick = (detail, ...values) => values[detail];
const box = (out, slot, lo, hi, color, bottom = false) => abox(out, slot, lo, hi, color, { bottom });
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const less = (a, b) => a.map((v, i) => v - b[i]);
/** A polygon turned to look along dir. */
function facing(out, slot, points, dir, color) {
  const n = cross(less(points[1], points[0]), less(points[2], points[0]));
  const list = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (list.length === 3) tri(out, slot, ...list, color);
  else if (list.length === 4) quad4(out, slot, ...list, color);
  else fan(out, slot, list, color);
}
/** An arched opening's outline: foot, head, foot. */
function arch(u, half, low, spring, steps, rise = 1) {
  return [[u - half, low], ...roundArch(half, steps).map(([a, y]) => [u + a, spring + y * rise]), [u + half, low]];
}
/** A wall panel u0..u1, y0..y1 with an arched hole. */
function pierced(out, slot, F, [u0, u1], [y0, y1], hole, d, color) {
  const inner = hole.slice(1, -1),
    [left, low] = hole[0],
    right = hole.at(-1)[0];
  if (left > u0 + 0.01) flat(out, slot, F, u0, left, y0, y1, d, color);
  if (u1 > right + 0.01) flat(out, slot, F, right, u1, y0, y1, d, color);
  if (low > y0 + 0.01) flat(out, slot, F, left, right, y0, low, d, color);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    if (b - a > 1e-3) quad4(out, slot, F.P(a, y, d), F.P(b, Y, d), F.P(b, y1, d), F.P(a, y1, d), color);
  }
}
/** The inside faces of a hole between two depths. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}
/** A flat band between two outlines, b outside a, with its outer edge. */
function band(out, slot, F, a, b, d, color, back) {
  for (let i = 0; i + 1 < a.length; i++) {
    quad4(out, slot, F.P(...b[i], d), F.P(...a[i], d), F.P(...a[i + 1], d), F.P(...b[i + 1], d), color);
    if (back !== undefined)
      quad4(out, slot, F.P(...b[i], back), F.P(...b[i], d), F.P(...b[i + 1], d), F.P(...b[i + 1], back), color);
  }
}

const dice = (i) => {
  const v = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};
const shade = (c, k) => c.map((v, i) => (i < 3 ? v * k : v));
function grain(out, slot, F, u, U, y, Y, d, color, n, [wide, high] = [1.6, 0.7]) {
  if (!fine) return;
  for (let i = 0; i < n; i++) {
    const s = seed + i,
      w = Math.min(U - u, wide * (0.6 + dice(s) * 0.8)),
      h = high * (0.6 + 0.6 * dice(s + 0.7)),
      a = u + dice(s + 0.3) * (U - u - w),
      b = y + dice(s + 0.5) * (Y - y - h);
    if (b >= y) flat(out, slot, F, a, a + w, b, b + h, d + 0.02 + (i % 3) * 0.008, shade(color, 0.86 + 0.2 * dice(s + 0.9)));
  }
  seed += n;
}
/** A mitred frame on a wall. */
let fine = false,
  seed = 0;

const C = [-11.886, 11.442], // center of the arcade's circle
  R = 59,
  BAYS = 19,
  OLD = 12, // the first twelve bays are ancient
  DEPTH = 2.4,
  WALK = 53, // the wall behind the ambulatory
  UP = 57.5, // face of the palace on top
  BACK = 41,
  LAST = 13.1; // the palace ends just past the ancient bays
const SHIFT = [4, -13];
const EAVES = 28.6,
  RIDGE = 31.7;
const angle = (b) => (0.2 - 4.358 * b) * DEG;
const P = (r, b, y) => [C[0] + r * Math.cos(angle(b)), y, C[1] + r * Math.sin(angle(b))];
const plan = (r, b) => {
  const p = P(r, b, 0);
  return [p[0], p[2]];
};
/** The flat face of a piece of the circle, seen from outside: u runs north from bay b. */
const chord = (b, r = R, w = 1) => wallFace(plan(r, b), plan(r, b + w));
const inward = (b, r, w = 1) => wallFace(plan(r, b + w), plan(r, b));

/** Half a column standing out of the wall at bay line b. */
function half(out, slot, b, r, profile, sides, color, spread = 105) {
  const [x, , z] = P(r, b, 0),
    at = (k, [y, q]) => {
      const a = angle(b) + (spread - (2 * spread * k) / sides) * DEG;
      return [x + q * Math.cos(a), y, z + q * Math.sin(a)];
    };
  for (let i = 0; i + 1 < profile.length; i++)
    for (let k = 0; k < sides; k++) quad4(out, slot, at(k, profile[i]), at(k + 1, profile[i]), at(k + 1, profile[i + 1]), at(k, profile[i + 1]), color(i));
}

// The two orders: foot, top, sill, spring of the arch, half width, underside of the entablature.
const ORDER = [
  { y0: -2.6, y1: 9.5, sill: -0.8, spring: 5.05, half: 1.22, beam: 7.6 },
  { y0: 9.5, y1: 19.1, sill: 10.15, spring: 15, half: 1.2, beam: 17.25 },
];

function bay(out, detail, b, storey) {
  const o = ORDER[storey],
    old = b < OLD,
    slot = old ? 'travertine' : 'peperino',
    main = old ? shade(STONE, 0.95 + 0.09 * dice(b + storey * 31)) : BROWN,
    F = chord(b),
    L = F.length,
    m = L / 2;
  if (detail < 2) {
    flat(out, slot, F, 0, L, o.y0, o.y1, 0, main);
    const low = Math.max(o.sill, -0.8),
      open = detail ? arch(m, o.half, low, o.spring, 4) : [[m - o.half, low], [m - o.half, o.spring + 0.6], [m + o.half, o.spring + 0.6], [m + o.half, low]];
    fan(out, 'dark', open.map(([u, y]) => F.P(u, y, 0.14)).reverse(), SHADOW);
    if (!detail) return;
    half(out, slot, b, R, [[storey ? 10 : -0.8, 0.5], [o.beam, 0.45]], 3, () => (old ? STONE2 : BROWN2), 85);
    for (const [y, Y, d] of [[o.beam, o.y1 - 0.75, 0.2], [o.y1 - 0.75, o.y1 - (storey ? 0 : 0.3), 0.6]]) fbox(out, slot, F, -0.05, L + 0.05, y, Y, -0.1, d, old ? STONE2 : BROWN2, { bottom: true });
    return;
  }
  const steps = pick(detail, 0, 0, 4, 9),
    hole = arch(m, o.half, o.sill, o.spring, steps);
  pierced(out, slot, F, [0, L], [o.y0, o.y1], hole, 0, main);
  reveal(out, slot, F, hole, hole, -DEPTH, 0, shade(main, 0.86));
  if (detail > 2) {
  const G = inward(b, R - DEPTH),
    back = arch(G.length / 2, o.half, o.sill, o.spring, steps);
  pierced(out, slot, G, [0, G.length], [o.y0, o.y1], back, 0.02, shade(main, 0.8));
  }
  if (o.sill > 0) flat(out, slot, F, m - o.half, m + o.half, o.sill, o.sill, 0, main);
  if (storey) quad4(out, slot, F.P(m - o.half, o.sill, 0), F.P(m + o.half, o.sill, 0), F.P(m + o.half, o.sill, -DEPTH), F.P(m - o.half, o.sill, -DEPTH), WORN);
  // Voussoirs and imposts.
  const ring = arch(m, o.half, o.spring, o.spring, steps).slice(1, -1),
    big = arch(m, o.half + 0.5, o.spring, o.spring, steps).slice(1, -1);
  if (old && detail > 2)
    for (let i = 0; i + 1 < ring.length; i++) {
      const d = 0.06 + 0.13 * dice(b * 40 + i + storey * 17),
        tone = shade(STONE2, 0.88 + 0.14 * dice(b * 41 + i));
      band(out, slot, F, ring.slice(i, i + 2), big.slice(i, i + 2), d, tone, 0);
    }
  else band(out, slot, F, ring, big, 0.1, old ? STONE2 : BROWN2, 0);
  for (const s of detail > 2 ? [-1, 1] : []) {
    const a = s < 0 ? m - o.half - 0.55 : m + o.half - 0.1,
      z = s < 0 ? m - o.half + 0.1 : m + o.half + 0.55;
    fbox(out, slot, F, a, z, o.spring - 0.32, o.spring, -DEPTH + 0.2, old ? 0.1 + 0.1 * dice(b * 7 + s) : 0.16, old ? WORN : BROWN2, { bottom: true });
  }
  if (storey === 1 && b > 5 && b < 9) for (const y of [10.6, 11.15]) beam(out, 'dark', F.P(m - 1.2, y, -0.5), F.P(m + 1.2, y, -0.5), 0.07, 0.07, DARK);
  entablature(out, detail, F, b, storey, old, slot);
  if (detail < 3) return;
  // Weathered blocks: other tones, and faces that stand out or have been lost.
  fine = true;
  seed = b * 97 + storey * 1000;
  const w = m - o.half - 0.5;
  for (const u of [0.42, m + o.half + 0.08]) {
    const wide = w - 0.02;
    for (let i = 0; i < (old ? 5 : 4); i++) {
      const y = Math.max(o.y0, 0) + 0.4 + i * (old ? 0.93 : 1.15) + (storey ? 0.6 : 0),
        d = dice(seed + i * 3.3 + u);
      if (y + 0.6 > o.spring - 0.35 && old) continue;
      const tone = old ? shade(d > 0.5 ? STONE2 : WORN, 0.9 + 0.16 * d) : shade(BROWN, 0.85 + 0.25 * d);
      if (old && d > 0.35) fbox(out, slot, F, u + 0.1 * dice(seed + i), u + wide, y, y + 0.55 + 0.35 * d, 0, 0.04 + 0.1 * d, tone, { bottom: true });
      else flat(out, slot, F, u, u + wide, y, y + 0.6, 0.03, tone);
    }
  }
  grain(out, slot, F, 0.5, L - 0.5, o.spring + 1.75, o.beam - 0.05, 0.02, main, old ? 4 : 3, [1, 0.4]);
}

/** Architrave, frieze and cornice of one bay: broken into stones on the ancient part, clean on the rebuilt one. */
function entablature(out, detail, F, b, storey, old, slot) {
  const o = ORDER[storey],
    L = F.length,
    n = old ? pick(detail, 1, 1, 2, 5) : 1,
    y = o.beam,
    H = o.y1 - y;
  const rows = [[0, 0.3, 0.1], [0.3, 0.62, 0.05], [0.62, 0.84, 0.5], [0.84, 1, 0.22]];
  rows.forEach(([a, z, d], r) => {
    for (let i = 0; i < n; i++) {
      const k = dice(b * 53 + i * 7.7 + r * 3.1 + storey * 90),
        u0 = (L * i) / n,
        u1 = (L * (i + 1)) / n;
      let out1 = d,
        top = y + H * z;
      if (old && detail > 1) {
        if (r === 2) out1 = k < 0.3 ? 0.18 : 0.3 + 0.35 * k;
        if (r === 3) {
          out1 = 0.08 + 0.3 * k;
          top += storey ? 0.55 * k - 0.15 : -0.12 * k;
        }
      }
      if (detail < 3 && r === 1) continue;
      fbox(out, slot, F, u0 - 0.02, u1 + 0.02, y + H * a, top, r === 3 ? -0.6 : -0.05, out1, old ? shade(r === 2 ? WORN : STONE2, 0.92 + 0.14 * k) : shade(r === 2 ? BROWN2 : BROWN, 1), { bottom: r !== 3 });
    }
  });
  if (detail < 3 || old) return;
  for (let i = 0; i < 9; i++) fbox(out, slot, F, 0.15 + i * 0.49, 0.38 + i * 0.49, y + H * 0.52, y + H * 0.62, 0, 0.34, BROWN2, { bottom: true });
}

/** The columns between the bays, with the entablature brought forward over them. */
function columns(out, detail) {
  if (detail < 2) return;
  const sides = pick(detail, 0, 0, 4, 9);
  for (let b = 0; b <= BAYS; b++) {
    const old = b <= OLD,
      slot = old ? 'travertine' : 'peperino';
    for (const [s, o] of ORDER.entries()) {
      const foot = s ? 10.35 : -0.8,
        n = old && detail > 2 ? 9 : 2,
        prof = [];
      if (s) prof.push([9.5, 0.66], [9.95, 0.66], [9.95, 0.6], [10.2, 0.6]);
      for (let i = 0; i < n; i++) {
        const k = old ? 0.055 * (dice(b * 19 + i * 3 + s * 77) - 0.5) * (detail - 1) : 0,
          y = foot + ((o.beam - 0.5 - foot) * i) / n,
          Y = foot + ((o.beam - 0.5 - foot) * (i + 1)) / n,
          q = 0.5 - 0.06 * (i / n) + k;
        prof.push([y, q], [Y - 0.02, q - 0.005]);
      }
      prof.push([o.beam - 0.5, 0.47], [o.beam - 0.4, 0.56], [o.beam - 0.2, 0.6], [o.beam - 0.15, 0.68], [o.beam, 0.68]);
      const list = detail > 2 ? prof : [[s ? 9.5 : foot, s ? 0.62 : 0.5], [foot, 0.5], [o.beam - 0.4, 0.45], [o.beam, 0.66]].slice(s ? 0 : 1);
      half(out, slot, b, R, list, sides, (i) => (old ? shade(STONE2, 0.9 + 0.13 * dice(b * 3 + i)) : BROWN2));
      // The block of entablature over the column.
      const p = plan(R, b),
        a = angle(b),
        t = [Math.sin(a), -Math.cos(a)],
        F = wallFace([p[0] - t[0] * 0.62, p[1] - t[1] * 0.62], [p[0] + t[0] * 0.62, p[1] + t[1] * 0.62]),
        H = o.y1 - o.beam,
        gone = old && dice(b * 5.5 + s * 13) < 0.3;
      fbox(out, slot, F, 0.08, F.length - 0.08, o.beam, o.beam + H * (detail > 2 ? 0.62 : 0.84), -0.1, 0.62, old ? STONE2 : BROWN2, { bottom: true });
      if (detail < 3) continue;
      fbox(out, slot, F, -0.1, F.length + 0.1, o.beam + H * 0.62, o.beam + H * (gone ? 0.74 : 0.84), -0.1, gone ? 0.7 : 0.95, old ? WORN : BROWN2, { bottom: true });
      fbox(out, slot, F, 0.05, F.length - 0.05, o.beam + H * 0.84, o.y1 - (old ? 0.1 * dice(b) : 0), -0.6, 0.62, old ? STONE : BROWN, { bottom: true });
    }
  }
}

/** The body of the theatre behind the arches, its vault and the wall at each end. */
function body(out, detail) {
  const step = pick(detail, 3, 1, 1, 1),
    deep = detail < 2;
  for (let b = 0; b < BAYS; b += step) {
    const w = Math.min(step, BAYS - b),
      old = b < OLD,
      slot = old ? 'travertine' : 'peperino',
      e = b + w;
    if (detail === 0) {
      flat(out, slot, chord(b, R, w), 0, chord(b, R, w).length, -2.6, 19.1, 0, old ? STONE : BROWN);
      for (let i = 0; i < w; i++) {
        const F = chord(b + i);
        for (const o of ORDER) flat(out, 'dark', chord(b, R, w), (i + 0.5) * F.length - 1.2, (i + 0.5) * F.length + 1.2, Math.max(o.sill, 0), o.spring + 0.7, 0.35, SHADOW);
      }
    }
    quad4(out, slot, P(R + (old ? 0 : 0.4), b, 19.06), P(R + (old ? 0 : 0.4), e, 19.06), P(BACK, e, 19.06), P(BACK, b, 19.06), old ? WORN : shade(BROWN, 0.9));
    // Past the end of the palace the terrace needs an inner wall of its own towards the garden.
    const q = Math.max(b, LAST);
    if (e > q) {
      const I = inward(q, BACK, e - q);
      flat(out, 'plaster', I, 0, I.length, -2.6, 19.06, 0, PALE);
    }
    if (deep) continue;
    const F = chord(b, WALK);
    flat(out, 'plaster', F, 0, F.length, -2.6, 19.05, 0, DEEP);
    for (const [y, Y] of [[9.1, 9.52], [18.4, 19.02]]) {
      quad4(out, 'plaster', P(56.7, b, Y), P(56.7, e, Y), P(WALK - 0.1, e, Y), P(WALK - 0.1, b, Y), WORN);
      quad4(out, 'plaster', P(WALK - 0.1, b, y), P(WALK - 0.1, e, y), P(56.7, e, y), P(56.7, b, y), DEEP);
    }
  }
  // Ends of the arcade: solid at the south, the cut walls and floors at the north.
  const S = wallFace(plan(BACK, 0), plan(R, 0));
  flat(out, 'plaster', S, 0, S.length, -2.6, 19.06, 0, PALE);
  const E = wallFace(plan(R, BAYS), plan(BACK, BAYS));
  if (deep) flat(out, 'peperino', E, 0, E.length, -2.6, 19.06, 0, BROWN);
  else {
    fbox(out, 'peperino', E, 0, DEPTH, -2.6, 19.1, -0.3, 0, BROWN2);
    fbox(out, 'peperino', E, R - WALK, E.length, -2.6, 19.06, -0.3, 0, TUFA);
    for (const [y, Y] of [[9.05, 9.52], [18.3, 19.04]]) fbox(out, 'peperino', E, DEPTH, R - WALK, y, Y, -0.3, 0, STONE, { bottom: true });
  }
}

const FRONT = [
  // [bay, sill, width, height, hood] of the palace's windows, read from photographs of the curve
  ...[0.3, 1.45, 2.7, 3.4, 4.55, 5.25, 6.35, 7.6, 8.8, 10.05, 10.9, 11.8, 12.6].map((b) => [b, 20, 1.2, 2.45, true]),
  ...[0.3, 1.7, 2.75, 3.7, 4.25, 5.25, 6.3, 6.85, 7.45, 8.6, 9.5, 10.1, 10.9, 11.7, 12.6].map((b) => [b, 24.7, 1, 1.35, false]),
];

/** The two storeys of the palace that follow the curve, with their tiled roof. */
function palace(out, detail) {
  const step = pick(detail, 2.62, 1.31, 1, 1);
  for (let b = 0; b < LAST - 1e-6; b += step) {
    const e = Math.min(LAST, b + step),
      w = e - b,
      F = chord(b, UP, w),
      I = inward(b, BACK, w),
      tone = shade(BRICK, 0.94 + 0.12 * dice(b + 3));
    flat(out, 'brick', F, 0, F.length, 18.9, EAVES, 0, tone);
    flat(out, 'plaster', I, 0, I.length, -2.6, EAVES, 0, PALE);
    if (detail > 1) {
      fbox(out, 'brick', F, -0.02, F.length + 0.02, EAVES - 0.7, EAVES - 0.35, -0.1, 0.22, CORNICE, { bottom: true });
      fbox(out, 'brick', F, -0.02, F.length + 0.02, EAVES - 0.35, EAVES, -0.1, 0.42, CORNICE, { bottom: true });
    }
    if (detail > 2) {
      fine = true;
      seed = Math.round(b * 71) + 5000;
      for (let i = 0; i < 7; i++) {
        const q = dice(seed + i * 1.7),
          u = q * (F.length - 1.6),
          y = 19.3 + 8 * dice(seed + i * 2.9);
        flat(out, 'brick', F, u, u + 0.7 + 0.9 * dice(seed + i), y, y + 0.35 + 0.7 * dice(seed - i), 0.03 + 0.006 * i, i % 3 ? shade(BRICK2, 0.9 + 0.15 * q) : shade(BRICK, 0.82));
      }
    }
    const Q = [[UP + 0.65, EAVES], [49.3, RIDGE], [BACK - 0.6, EAVES]];
    quad4(out, 'tile', P(Q[0][0], b, Q[0][1]), P(Q[0][0], e, Q[0][1]), P(Q[1][0], e, Q[1][1]), P(Q[1][0], b, Q[1][1]), shade(TILE, 0.96 + 0.08 * dice(b)));
    quad4(out, 'tile', P(Q[2][0], e, Q[2][1]), P(Q[2][0], b, Q[2][1]), P(Q[1][0], b, Q[1][1]), P(Q[1][0], e, Q[1][1]), shade(TILE, 0.94 + 0.08 * dice(b + 9)));
    quad4(out, 'tile', P(Q[2][0], b, EAVES - 0.04), P(Q[2][0], e, EAVES - 0.04), P(Q[0][0], e, EAVES - 0.04), P(Q[0][0], b, EAVES - 0.04), CORNICE);
    // Nine rolls a bay; the short piece past the last bay takes its share only.
    const rolls = Math.max(1, Math.round(9 * w));
    if (detail > 2)
      for (let i = 0; i < rolls; i++) {
        const t = b + (w * (i + 0.5)) / rolls;
        beam(out, 'tile', P(UP + 0.68, t, EAVES + 0.08), P(49.4, t, RIDGE + 0.06), 0.16, 0.12, shade(TILE, i % 2 ? 1.08 : 0.92));
      }
  }
  // Gable ends.
  const S = wallFace(plan(BACK, 0), plan(UP, 0)),
    E = wallFace(plan(UP, LAST), plan(BACK, LAST)),
    peak = 49.3;
  fan(out, 'plaster', [S.P(0, 18.9, 0), S.P(S.length, 18.9, 0), S.P(S.length, EAVES, 0), S.P(peak - BACK, RIDGE, 0), S.P(0, EAVES, 0)], PALE);
  fan(out, 'plaster', [E.P(0, 18.9, 0), E.P(E.length, 18.9, 0), E.P(E.length, EAVES, 0), E.P(UP - peak, RIDGE, 0), E.P(0, EAVES, 0)], ROSE);
  if (detail) {
    for (const [u, y, w, h] of [[11.5, 20.2, 1.1, 2], [6.5, 20.2, 1.1, 2], [12.3, 25, 1, 1.4], [8.6, 25, 1, 1.4], [5.5, 25, 1, 1.4], [3, 14.5, 1.1, 1.6], [6.6, 14.5, 1.1, 1.6], [3, 8, 1, 1.6]]) glass(out, detail, S, u, y, w, h);
    for (const [u, y, w, h] of [[4, 20.4, 1, 1.9], [9, 20.4, 1, 1.9], [4, 25, 0.9, 1.3], [9, 25, 0.9, 1.3]]) glass(out, detail, E, u, y, w, h);
    for (const [b, y, w, h, hood] of FRONT) {
      const step2 = detail > 1 ? 1 : 1.31,
        k = Math.floor(b / step2 + 1e-6) * step2,
        F = chord(k, UP, Math.min(step2, LAST - k)),
        wide = w / 2 + 0.3,
        u = Math.min(F.length - wide, Math.max(wide, ((b - k) / Math.min(step2, LAST - k)) * F.length));
      glass(out, detail, F, u, y, w, h, hood);
    }
    for (let b = 0.5; b < LAST; b += pick(detail, 1, 2.5, 1.3, 1.3)) {
      const k = Math.floor(b),
        I = inward(k, BACK, Math.min(1, LAST - k));
      if (LAST - k < 1) continue;
      for (const [y, h] of [[14, 2.2], [19.5, 2.4], [24.4, 1.5]]) glass(out, detail, I, I.length / 2, y, 1, h, false, true);
    }
  }
  roofline(out, detail);
}

/** A window: a pane, and closer by a stone frame, a hood and its bars. */
function glass(out, detail, F, u, y, w, h, hood = false, plain = false) {
  if (detail < 2) {
    flat(out, 'dark', F, u - w / 2, u + w / 2, y, y + h, 0.12, GLASS);
    return;
  }
  if (detail < 3) {
    flat(out, 'trim', F, u - w / 2 - 0.2, u + w / 2 + 0.2, y - 0.2, y + h + (hood ? 0.5 : 0.2), 0.07, FRAME);
    flat(out, 'dark', F, u - w / 2, u + w / 2, y, y + h, 0.16, GLASS);
    return;
  }
  opening(out, F, u, y, w, h, { glassSlot: 'dark', frameSlot: 'trim', glass: GLASS, frame: FRAME, frameWidth: 0.2, frameDepth: 0.13, d: 0.05, mullions: plain ? 0 : 1, transoms: !plain && h > 2 ? 1 : 0, mullionColor: DARK, sill: !plain });
  if (hood) fbox(out, 'trim', F, u - w / 2 - 0.38, u + w / 2 + 0.38, y + h + 0.32, y + h + 0.58, 0, 0.42, FRAME, { bottom: true });
}

/** A block turned with the curve: bay, radius, half length along the curve, depth, height. */
function onRoof(out, slot, b, r, half2, deep, y, Y, color) {
  const w = half2 / (R * 4.358 * DEG);
  const F = wallFace(plan(r, b - w), plan(r, b + w));
  fbox(out, slot, F, 0, F.length, y, Y, -deep, 0, color);
  return F;
}

function roofline(out, detail) {
  // The roof terrace over the south third, seen in every view of the curve.
  const T = onRoof(out, 'plaster', 2.9, 53.6, 2.6, 7, 28.8, 32.6, ROSE);
  if (detail) {
    glass(out, detail, T, 1.2, 30.7, 1.2, 1.1);
    for (const y of detail > 1 ? [33.1, 33.6] : [33.6]) for (const [a, b] of [[[0.1, 0], [T.length - 0.1, 0]], [[0.1, -6.9], [T.length - 0.1, -6.9]], [[0.1, 0], [0.1, -6.9]], [[T.length - 0.1, 0], [T.length - 0.1, -6.9]]]) beam(out, 'dark', T.P(a[0], y, a[1] - 0.06), T.P(b[0], y, b[1] - 0.06), 0.08, 0.08, DARK);
    for (const u of [0.2, 2.6, T.length - 0.2]) for (const d of [-0.2, -6.8]) beam(out, 'plaster', T.P(u, 32.5, d), T.P(u, 33.7, d), 0.3, 0.3, ROSE);
  }
  for (const [b, r, h] of [[0.45, 50, 33], [1.4, 54.5, 31.8], [2.1, 54, 32.4], [4.6, 53, 33.6], [6.9, 54.6, 32.2], [7.6, 50, 33], [9.7, 55, 31.4], [10.4, 50.5, 32.9], [11.9, 53, 32.6], [12.6, 47, 32.8]]) {
    onRoof(out, 'plaster', b, r, 0.42, 0.9, 28.8, h, ROSE);
    if (detail > 1) {
      const F = onRoof(out, 'plaster', b, r + 0.12, 0.52, 1.14, h, h + 0.18, PALE),
        c = F.P(F.length / 2, 0, -0.57);
      lathe(out, 'tile', [c[0], c[2]], [[h + 0.18, 0.5, 0.5], [h + 0.8, 0.06, 0.06]], 4, TILE, { rotation: angle(b) + Math.PI / 4 });
    }
  }
  if (detail < 1) return;
  // Dormers.
  for (const b of [4.05, 8.4, 9.2, 10.9, 11.6]) {
    const F = onRoof(out, 'plaster', b, 56, 0.95, 3.6, 28.9, 30.75, PALE),
      L = F.length;
    glass(out, Math.min(detail, 2), F, L / 2, 29.55, 1, 0.95);
    if (detail < 2) continue;
    const q = (u, y, d) => F.P(u, y, d);
    quad4(out, 'tile', q(-0.25, 30.7, 0.3), q(L / 2, 31.35, 0.3), q(L / 2, 31.35, -5.6), q(-0.25, 30.7, -3.8), TILE);
    quad4(out, 'tile', q(L / 2, 31.35, 0.3), q(L + 0.25, 30.7, 0.3), q(L + 0.25, 30.7, -3.8), q(L / 2, 31.35, -5.6), TILE);
    tri(out, 'plaster', q(0, 30.7, 0.02), q(L, 30.7, 0.02), q(L / 2, 31.3, 0.02), PALE);
    tri(out, 'tile', q(L + 0.25, 30.68, 0.28), q(-0.25, 30.68, 0.28), q(-0.25, 30.68, -3.6), CORNICE);
    tri(out, 'tile', q(L + 0.25, 30.68, 0.28), q(-0.25, 30.68, -3.6), q(L + 0.25, 30.68, -3.6), CORNICE);
  }
}

/** The brick buttress that holds the south end, as thick as an arcade pier. */
function buttress(out, detail) {
  const line = [[-0.2, -2.6], [8, -2.6], [5.3, 9.5], [-0.2, 26]],
    [x] = plan(58.6, 0),
    z = C[1] + 0.15,
    at = (d, [u, y]) => [x - d, y, z + u];
  fan(out, 'brick', line.map((p) => at(0, p)).reverse(), RED);
  fan(out, 'brick', line.map((p) => at(2.2, p)), RED);
  for (let i = 0; i < 4; i++) {
    const p = line[i],
      q = line[(i + 1) % 4];
    quad4(out, 'brick', at(0, p), at(0, q), at(2.2, q), at(2.2, p), shade(RED, 1.04));
  }
  if (detail < 2) return;
  const F = wallFace([x, z + 8], [x, z]);
  fbox(out, 'travertine', F, 2.72, 7.9, 9.3, 9.9, -0.3, 0.16, STONE2, { bottom: true });
  fbox(out, 'travertine', F, 4.1, 5.5, 0, 2.5, 0, 0.16, STONE2);
  fbox(out, 'travertine', F, 4.65, 5, 2.5, 3.3, 0, 0.2, STONE);
  fbox(out, 'travertine', F, 5, 5.9, 6.9, 8.5, 0, 0.12, STONE, { bottom: true });
  if (detail > 2) for (let i = 0; i < 4; i++) fbox(out, 'travertine', F, 5.1 + i * 0.2, 5.22 + i * 0.2, 7.05, 8.3, 0.1, 0.24, STONE2, { bottom: true });
}

/** The inner ring of tufa arches laid bare at the north, with its white imposts and keystones. */
function innerArches(out, detail) {
  const r = 54.1;
  for (let i = 0; i < 4; i++) {
    const b = BAYS + i,
      F = chord(b, r),
      L = F.length,
      m = L / 2,
      top = [22, 20.5, 19.5, 18.6][i];
    if (detail < 2) flat(out, 'peperino', F, 0, L, -2.6, 16, 0, TUFA);
    for (const [low, spring, y0, y1, q] of [[-0.8, 5, -2.6, 8.6, 1.2], [9.3, 12.6, 8.6, 16, 1.05]]) {
      const hole = arch(m, q, low, spring, pick(detail, 2, 3, 5, 8));
      if (detail < 2) {
        fan(out, 'dark', hole.map(([u, y]) => F.P(u, y, 0.12)).reverse(), SHADOW);
        continue;
      }
      pierced(out, 'peperino', F, [0, L], [y0, y1], hole, 0, TUFA);
      reveal(out, 'peperino', F, hole, hole, -2, 0, shade(TUFA, 0.8));
      fan(out, 'dark', hole.map(([u, y]) => F.P(u, y, -1.98)).reverse(), DARK);
      for (const s of [-1, 1]) fbox(out, 'travertine', F, s < 0 ? m - q - 0.8 : m + q - 0.12, s < 0 ? m - q + 0.12 : m + q + 0.8, spring - 0.75, spring, -1, 0.2, STONE2, { bottom: true });
      fbox(out, 'travertine', F, m - 0.24, m + 0.24, spring + q - 0.15, spring + q + 0.95, -0.3, 0.16, STONE2, { bottom: true });
    }
    flat(out, 'brick', F, 0, L, 16, top, 0, i > 2 ? RED : BRICK);
    quad4(out, 'tile', F.P(-0.05, top, 0.35), F.P(L + 0.05, top, 0.35), F.P(L + 0.05, top + 1.2, -4), F.P(-0.05, top + 1.2, -4), TILE);
    if (detail > 1) fbox(out, 'travertine', F, -0.02, L + 0.02, 8.45, 8.95, -0.1, 0.24, STONE, { bottom: true });
    if (detail > 2) {
      fine = true;
      seed = 9000 + i * 40;
      grain(out, 'peperino', F, 0, m - 1.25, 0.3, 4, 0.02, TUFA, 5, [0.8, 0.5]);
      grain(out, 'peperino', F, m + 1.25, L, 0.3, 4, 0.02, TUFA, 5, [0.8, 0.5]);
      grain(out, 'brick', F, 0, L, 16.2, top - 0.2, 0.02, BRICK, 5, [1.4, 0.7]);
    }
  }
}

/** Ranges of the palace behind: corners in the survey's frame, eaves, kind of roof, tone, rows of windows. */
const T3 = [[13.6, 2.2], [17.2, 1.8]];
const BLOCKS = [
  { q: [[-12.8, -17], [3, -12.4], [-8.1, 10.6], [-22.6, 9.5]], eaves: 24.4, rise: 2.6, color: PALE, rows: [[13.4, 2], [17, 2.4], [21.4, 1.5]] },
  { q: [[-22.6, 9.4], [-8.1, 10.4], [-3.3, 26], [-24.8, 16.9]], eaves: 23.6, rise: 2.3, color: PALE, rows: [[13.4, 2], [17, 2.4]] },
  { q: [[-39.6, -6.8], [-19.6, -0.2], [-23.9, 14.2], [-39, 7.2]], eaves: 22, rise: 2.4, color: ROSE, rows: T3 },
  { q: [[0.7, 13.9], [9.9, 11.1], [25.9, 17.8], [21.5, 23.8]], eaves: 20.6, rise: 1.8, color: ROSE, rows: T3 },
  { q: [[-9.3, -26.4], [-27, -25.8], [-33.5, -22], [-11.6, -16.4]], eaves: 22.6, rise: 2.6, color: ROSE, rows: [[13.6, 2], [18, 2.2]] },
  { q: [[-25.6, -31.2], [-33.2, -32.5], [-35.2, -22.4], [-25, -21]], eaves: 18.4, rise: 1.8, color: RED, slot: 'brick', rows: [[14.4, 1.4]], big: true },
  { q: [[-34.3, -30], [-48.6, -23.7], [-44.6, -4.5], [-37.5, -4.5]], eaves: 19.6, rise: 2.4, color: ROSE, rows: [[6, 1.7], [10.4, 2], [14.8, 1.9]] },
  { q: [[-38.4, -5.4], [-44.3, -2.2], [-50.4, 14.9], [-42.5, 18.8]], eaves: 16.4, rise: 1.9, color: BRICK2, rows: [[5.6, 1.7], [10.6, 2]] },
  { q: [[21.8, 22.8], [28.1, 22.7], [24.2, 36], [18.4, 36]], eaves: 21.6, rise: 0, color: RED, slot: 'brick', rows: [[15.2, 1.7], [19, 1.2]], arches: true },
  { q: [[18.6, 35.4], [29.7, 35.5], [28.3, 44.2], [15.8, 44.2]], eaves: 17.6, rise: 1.8, color: ROSE, rows: [[10.6, 1.6], [14.4, 1.9]], arches: true },
  { q: [[15.2, 44.6], [30.8, 44.4], [28.6, 54.7], [18.3, 59.7]], eaves: 22.4, rise: 1.9, color: ROSE, rows: [[10.4, 1.7], [14.2, 2], [18.4, 2]], arches: true },
  { q: [[6.4, 43], [15.9, 45.9], [18.6, 59.6], [2.2, 54.9]], eaves: 16.8, rise: 1.9, color: BRICK2, rows: [[5, 1.7], [9.4, 1.9], [13.4, 1.7]] },
];
const inside = (p, ring) => {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i],
      [c, d] = ring[j];
    if (b > p[1] !== d > p[1] && p[0] < ((c - a) * (p[1] - b)) / (d - b) + a) hit = !hit;
  }
  return hit;
};
const moved = (q) => q.map(([x, z]) => [x + SHIFT[0], z + SHIFT[1]]);
/** Whether a place on the plan at a height lies within another range or under the curved palace. */
function covered([x, z], y, self) {
  const r = Math.hypot(x - C[0], z - C[1]),
    b = (0.2 - Math.atan2(z - C[1], x - C[0]) / DEG) / 4.358;
  if (r > BACK && r < 54 && b > 0 && b < (y > 19 ? LAST : BAYS + 5)) return true;
  return BLOCKS.some((k) => k !== self && y < k.eaves && inside([x, z], moved(k.q)));
}

function ranges(out, detail) {
  for (const K of BLOCKS) {
    const ring = outwardRing(moved(K.q)),
      mid = [0, 1].map((i) => ring.reduce((s, p) => s + p[i], 0) / 4),
      slot = K.slot ?? 'plaster',
      top = K.eaves + (K.rise ? 0 : 1);
    const side = ring.map((p, i) => wallFace(p, ring[(i + 1) % 4]));
    for (const F of side) {
      flat(out, slot, F, 0, F.length, -3.2, top, 0, K.color);
      if (detail < 1) continue;
      const n = Math.max(1, Math.round((F.length - 1.6) / pick(detail, 9, 5.2, 3.7, 3.6)));
      for (const [y, h] of K.rows)
        for (let i = 0; i < n; i++) {
          const u = 0.8 + ((F.length - 1.6) * (i + 0.5)) / n,
            c = F.P(u, 0, 0.9);
          if (F.length < 3.5 || covered([c[0], c[2]], y + 1, K)) continue;
          glass(out, detail, F, u, y, 1.05, h, false, true);
        }
      if (K.arches) undercroft(out, detail, F, K);
      if (K.big) {
        const c = F.P(F.length / 2, 0, 1);
        if (!covered([c[0], c[2]], 12, K) && F.length > 7) opening(out, F, F.length / 2, 7.2, 4.2, 6, { head: 'round', glassSlot: 'dark', frameSlot: 'trim', glass: GLASS, frame: RED, frameWidth: detail > 1 ? 0.35 : 0, mullions: detail > 2 ? 4 : 0, transoms: detail > 2 ? 3 : 0, mullionColor: DARK, sill: false, d: 0.08 });
      }
      if (detail > 1 && K.rise) fbox(out, 'trim', F, -0.1, F.length + 0.1, top - 0.28, top - 0.02, 0, 0.25, CORNICE, { bottom: true });
    }
    if (!K.rise) {
      fan(out, 'plaster', ring.map(([x, z]) => [x, K.eaves, z]).reverse(), WORN);
      for (const F of side) fbox(out, slot, F, 0, F.length, K.eaves - 0.3, top, -0.35, 0.02, K.color);
      continue;
    }
    // A hipped roof along the longer way.
    const len = (i) => Math.hypot(ring[(i + 1) % 4][0] - ring[i][0], ring[(i + 1) % 4][1] - ring[i][1]),
      s = len(0) + len(2) >= len(1) + len(3) ? 0 : 1, // edge s is a long one
      e = ring.map(([x, z]) => {
        const d = Math.hypot(x - mid[0], z - mid[1]);
        return [mid[0] + ((x - mid[0]) * (d + 0.7)) / d, K.eaves, mid[1] + ((z - mid[1]) * (d + 0.7)) / d];
      }),
      half2 = (i) => [0, 1, 2].map((k) => (e[i % 4][k] + e[(i + 1) % 4][k]) / 2),
      a = half2(s + 3),
      b = half2(s + 1),
      width = (len(s + 1 > 3 ? 0 : s + 1) + len((s + 3) % 4)) / 2,
      t = Math.min(0.45, (width * 0.45) / Math.hypot(b[0] - a[0], b[2] - a[2])),
      ra = [a[0] + (b[0] - a[0]) * t, K.eaves + K.rise, a[2] + (b[2] - a[2]) * t],
      rb = [b[0] + (a[0] - b[0]) * t, K.eaves + K.rise, b[2] + (a[2] - b[2]) * t],
      E = (i) => e[(s + i) % 4],
      up = [0, 1, 0];
    facing(out, 'tile', [E(0), E(1), rb], up, TILE);
    facing(out, 'tile', [E(0), rb, ra], up, TILE);
    facing(out, 'tile', [E(2), E(3), ra], up, shade(TILE, 0.95));
    facing(out, 'tile', [E(2), ra, rb], up, shade(TILE, 0.95));
    facing(out, 'tile', [E(1), E(2), rb], up, shade(TILE, 1.05));
    facing(out, 'tile', [E(3), E(0), ra], up, shade(TILE, 1.05));
    facing(out, 'tile', e, [0, -1, 0], CORNICE);
    if (detail > 2)
      for (const [p, q] of [[ra, rb], [E(0), ra], [E(3), ra], [E(1), rb], [E(2), rb]]) beam(out, 'tile', [p[0], p[1] + 0.05, p[2]], [q[0], q[1] + 0.05, q[2]], 0.3, 0.22, shade(TILE, 1.08));
    if (detail > 1) {
      const c = [(ra[0] * 2 + rb[0]) / 3, (ra[2] * 2 + rb[2]) / 3];
      abox(out, 'plaster', [c[0] - 0.4, K.eaves, c[1] - 0.4], [c[0] + 0.4, K.eaves + K.rise + 1.2, c[1] + 0.4], ROSE, { bottom: false });
      abox(out, 'tile', [c[0] - 0.55, K.eaves + K.rise + 1.2, c[1] - 0.55], [c[0] + 0.55, K.eaves + K.rise + 1.4, c[1] + 0.55], TILE);
    }
  }
}

/** The tall dark arches and brick buttresses along the foot of the south wing. */
function undercroft(out, detail, F, K) {
  const c = F.P(F.length / 2, 0, 1.5);
  if (F.length < 8 || covered([c[0], c[2]], 5, K)) return;
  const n = Math.max(2, Math.round(F.length / 4.4)),
    w = F.length / n;
  for (let i = 0; i < n; i++) {
    const u = w * (i + 0.5),
      hole = arch(u, 1.15, -0.8, 5.2 + (i % 2) * 0.5, pick(detail, 2, 3, 5, 8));
    fan(out, 'dark', hole.map(([a, y]) => F.P(a, y, 0.06)).reverse(), DARK);
    if (detail > 1) band(out, K.slot ?? 'plaster', F, hole, arch(u, 1.5, -0.8, 5.2 + (i % 2) * 0.5, pick(detail, 2, 3, 5, 8)), 0.16, shade(K.color, 1.08), 0);
    if (i === 0 || detail < 1) continue;
    const a = w * i - 0.5,
      z = w * i + 0.5;
    const s = [[-2.6, 1.15], [5.2, 0.45], [5.2, 0], [-2.6, 0]];
    quad4(out, 'brick', F.P(a, s[0][0], s[0][1]), F.P(z, s[0][0], s[0][1]), F.P(z, s[1][0], s[1][1]), F.P(a, s[1][0], s[1][1]), RED);
    quad4(out, 'brick', F.P(z, -2.6, 1.15), F.P(z, -2.6, 0), F.P(z, 5.2, 0), F.P(z, 5.2, 0.45), RED);
    quad4(out, 'brick', F.P(a, -2.6, 0), F.P(a, -2.6, 1.15), F.P(a, 5.2, 0.45), F.P(a, 5.2, 0), RED);
    fbox(out, 'travertine', F, a - 0.05, z + 0.05, 5.15, 5.65, 0, 0.55, STONE, { bottom: true });
  }
}

/** The two small gardens on the mound, with their trees. The edges run in under the ranges and the curved palace. */
function gardens(out, detail) {
  const beds = [
    [[-36.5, -23], [-20, -18.5], [-12, -17], [-18.5, 1], [-40, -5]],
    [[-9, 14.4], [-7, 4], [-3.5, -4], [1, -11], [7, -15], [21, -3], [3, 14.3]],
    [[3, 14.3], [21, -3], [29, 12], [25, 19.5]],
  ];
  for (const q of beds) {
    const ring = outwardRing(moved(q));
    // The beds have inward corners: a fan of triangles would reach over them.
    out.addCap('green', 'palette:#ffffff', ring, [], () => 12, [0, 1, 0], (p) => p, GRASS);
  }
  // The wall that holds the inner garden up where two ranges leave a gap to the south.
  const [[x0, z1], [x1]] = moved([[-9, 14.6], [3, 14.6]]);
  box(out, 'plaster', [x0, -3.2, z1 - 0.4], [x1, 12.9, z1], ROSE);
  const trees = [[-29, -14, 6], [-24, -9, 7], [-31, -8.5, 5.5], [3, -1, 6], [6, 5, 7.5], [-1, 6.5, 5.5]];
  trees.forEach(([x, z, h], i) => {
    if (!detail && i % 2) return;
    const X = x + SHIFT[0],
      Z = z + SHIFT[1],
      w = h * 0.36,
      n = pick(detail, 4, 5, 7, 10);
    if (detail > 1) lathe(out, 'green', [X, Z], [[11.9, 0.2, 0.2], [12.2 + h * 0.4, 0.15, 0.15]], 5, rgb('6f5d49'), { capTop: false });
    lathe(out, 'green', [X, Z], [[12 + h * 0.3, w * 0.35, w * 0.35], [12 + h * 0.45, w * 0.95, w * 0.95], [12 + h * 0.7, w, w], [12 + h * 0.9, w * 0.6, w * 0.6], [12 + h, 0.1, 0.1]], n, shade(LEAF, 0.9 + 0.06 * i), { rotation: i, capBottom: true });
  });
}

function build(out, detail) {
  if (detail) for (let b = 0; b < BAYS; b++) for (const s of [0, 1]) bay(out, detail, b, s);
  columns(out, detail);
  body(out, detail);
  palace(out, detail);
  buttress(out, detail);
  innerArches(out, detail);
  ranges(out, detail);
  gardens(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['travertine', 'peperino', 'brick', 'plaster', 'tile', 'trim', 'green', 'dark'] });
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
