/**
 * London Eye: a 120 m wheel of white tubes over the edge of the Thames, held from one side. The rim
 * is a triangular truss, two outer chords and one inner one, hung on cables from a hub at the end of
 * a tapering spindle; two leaning legs carry the spindle and six backstays tie its landward end down.
 * Thirty-two egg-shaped glass capsules stand outside the rim, always upright. Below, the boarding
 * platform with its glass canopy, four drive units on two portal frames in the river, and the pier:
 * two glazed gangways down to a pontoon under a scalloped white awning.
 *
 * Frame (footprint.json): origin under the hub, +X downstream (north) along the wheel, +Z inland,
 * Y 0 at the riverside walk; the river wall is at z = 14 and everything nearer the river stands on
 * piles. Plan and heights from the mapped parts, the published 135 m and 120 m, and the photographs
 * in reference-observations.json. One recipe draws all four levels (0 skyline to 3 closeup).
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  steel: { slot: 'wall', graph: 'metal_painted', roughness: 0.42, metallic: 0.1 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.5, metallic: 0.15 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22, metallic: 0.1 },
  deck: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  canopy: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.7 },
};

const WHITE = rgb('eceeee'),
  SHADED = rgb('d5dadb'),
  RAIL = rgb('3d4346'),
  GLASS = rgb('7f9ea6'),
  GLASS_TOP = rgb('a9c0c6'),
  GLASS_DARK = rgb('5b7880'),
  FLOOR = rgb('c3cbcd'),
  CANOPY = rgb('a5cbd3'),
  DRIVE = rgb('c5761f'),
  DRIVE_DARK = rgb('6e4a2a'),
  TYRE = rgb('2c2d2f'),
  DECK = rgb('a9a49a'),
  WALL = rgb('8f8a7e'),
  AWNING = rgb('f1f0ea'),
  HULL = rgb('34393c');

const YC = 68.4; // the hub
const RIM = { outer: 60, inner: 53.8, half: 3.3 };
const SEAT = 64.4; // circle of the capsules' centres
const BED = -9; // feet of the piles, under the river bed

const pick = (detail, ...v) => v[Math.min(detail, v.length - 1)];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => {
  const l = Math.hypot(...a);
  return a.map((v) => v / l);
};
/** A point of the wheel: `t` turns from the top towards +X, radius r, offset z. */
const at = (t, r, z = 0) => [r * Math.sin(t * 2 * Math.PI), YC + r * Math.cos(t * 2 * Math.PI), z];
const box = (out, slot, lo, hi, color, bottom = false) => abox(out, slot, lo, hi, color, { bottom });

/** A round bar from a to b, tapering from ra to rb; its ends stay open and are buried in what it joins. */
function rod(out, slot, a, b, ra, rb, sides, color, { cap = false } = {}) {
  const w = unit(sub(b, a));
  const u = unit(cross(Math.abs(w[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], w));
  const v = cross(w, u);
  const p = (c, r, i) => {
    const t = ((i + 0.5) / sides) * 2 * Math.PI,
      x = r * Math.cos(t),
      y = r * Math.sin(t);
    return [c[0] + u[0] * x + v[0] * y, c[1] + u[1] * x + v[1] * y, c[2] + u[2] * x + v[2] * y];
  };
  for (let i = 0; i < sides; i++) quad4(out, slot, p(a, ra, i), p(a, ra, i + 1), p(b, rb, i + 1), p(b, rb, i), color);
  if (cap) fan(out, slot, Array.from({ length: sides }, (_, i) => p(b, rb, i)), color);
  if (cap === true) {
    fan(out, slot, Array.from({ length: sides }, (_, i) => p(a, ra, i)).reverse(), color);
  }
}

/** A tube bent round the wheel at radius R and offset z. */
function hoop(out, slot, R, z, r, n, sides, color, squash = 1) {
  const p = (i, j) => {
    const f = ((j + 0.5) / sides) * 2 * Math.PI;
    return at((i % n) / n, R + r * Math.cos(f), z + r * squash * Math.sin(f));
  };
  for (let i = 0; i < n; i++) for (let j = 0; j < sides; j++) quad4(out, slot, p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), color);
}

/** The rim's truss: chords, cross struts, and bars from the outer chords to the inner one. */
function rim(out, detail) {
  const n = pick(detail, 20, 32, 64, 64);
  const { outer, inner, half } = RIM;
  const thick = pick(detail, 0.55, 0.45, 0.36, 0.3),
    thin = pick(detail, 0.3, 0.26, 0.2, 0.15);
  const sides = pick(detail, 3, 3, 4, 7),
    few = pick(detail, 3, 3, 3, 5);
  for (const z of [-half, half]) hoop(out, 'steel', outer, z, thick, n, sides, WHITE);
  hoop(out, 'steel', inner, 0, thick, n, sides, WHITE);
  const O = (i, s) => at(i / n, outer, s * half),
    I = (i) => at(i / n, inner);
  const bar = (a, b, r = thin) => rod(out, 'steel', a, b, r, r, few, WHITE);
  for (let i = 0; i < n; i++) {
    if (detail === 0) {
      bar(O(i, i % 2 ? 1 : -1), I(i + 1), 0.34);
      continue;
    }
    // A strut over the back at each panel point, a diagonal between, and a fan down to the inner chord.
    if (detail > 1 || i % 2 === 0) bar(O(i, -1), O(i, 1));
    bar(O(i, i % 2 ? 1 : -1), O(i + 1, i % 2 ? -1 : 1), thin * 0.9);
    if (detail > 2) bar(O(i, i % 2 ? -1 : 1), O(i + 1, i % 2 ? 1 : -1), thin * 0.9);
    for (const s of [-1, 1]) {
      if (detail > 1 || i % 2 === 0) bar(O(i, s), I(i));
      if (detail > 1) for (const e of [0, 1]) bar(O(i + e, s), I(i + 1 - e), thin * 0.9);
      else if (i % 2 === (s > 0 ? 0 : 1)) bar(O(i, s), I(i + 1));
    }
  }
  if (detail < 2) return;
  // Dark drive rails along the sides of the outer chords.
  for (const s of [-1, 1]) {
    const m = n,
      z = s * (half + thick + 0.05);
    for (let i = 0; i < m; i++) {
      const q = [at(i / m, outer - 0.17, z), at((i + 1) / m, outer - 0.17, z), at((i + 1) / m, outer + 0.17, z), at(i / m, outer + 0.17, z)];
      quad4(out, 'trim', ...(s > 0 ? q.reverse() : q), RAIL);
    }
  }
  if (detail > 2)
    for (let i = 0; i < n; i++) {
      // Cable knuckles on the inside of the rim.
      const a = at(i / n, inner - 0.1),
        b = at(i / n, inner - 0.95);
      rod(out, 'steel', a, b, 0.3, 0.16, 5, WHITE, { cap: 'tip' });
    }
}

/** Spokes from the hub's two flanges to the inner chord, and the crossed ones that turn the wheel. */
function cables(out, detail) {
  if (detail === 0) return;
  const n = pick(detail, 16, 32, 64, 64);
  const r = pick(detail, 0.16, 0.13, 0.1, 0.075),
    sides = 3;
  for (let i = 0; i < n; i++) {
    const s = i % 2 ? 1 : -1;
    rod(out, 'trim', at(i / n, detail > 1 ? 2.3 : 1.7, s * 4.4), at(i / n, RIM.inner - (detail > 2 ? 0.7 : 0.1), 0), r, r, sides, SHADED);
  }
  if (detail < 2) return;
  for (let i = 0; i < 16; i++) {
    const s = i % 2 ? 1 : -1,
      e = i % 4 < 2 ? 1 : -1;
    const t = (i + 0.5) / 16;
    rod(out, 'trim', at(t - e * 0.2, 2.5, s * 4.4), at(t, RIM.inner - 0.1, 0), r, r, sides, SHADED);
  }
}

/** One capsule: an egg of glass 8 m long across the wheel, floor down, in its two mounting rings. */
function capsule(out, t, detail) {
  const [cx, cy] = at(t, SEAT);
  if (detail === 0) {
    const e = [[cx, cy, 4], [cx, cy, -4]],
      m = [[cx + 2, cy], [cx, cy + 2], [cx - 2, cy], [cx, cy - 2]].map(([x, y]) => [x, y, 0]);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4,
        c = i < 2 ? GLASS : GLASS_DARK;
      tri(out, 'glass', m[i], m[j], e[0], c);
      tri(out, 'glass', m[j], m[i], e[1], c);
    }
    return;
  }
  const sides = pick(detail, 4, 6, 8, 12);
  const z = pick(detail, 0, [-4, -1.6, 1.6, 4], [-4, -3.2, -1.3, 1.3, 3.2, 4], [-4, -3.75, -3.1, -1.9, 0, 1.9, 3.1, 3.75, 4]);
  const half = (v) => 2 * (1 - Math.pow(Math.abs(v / 4.02), 2.5)) ** 0.5;
  const p = (i, v, grow = 0) => {
    const a = ((i + 0.5) / sides) * 2 * Math.PI,
      r = half(v) + grow;
    return [cx + r * Math.sin(a), cy + r * Math.cos(a), v];
  };
  // Seen from +Z the angle runs clockwise from the top.
  const tone = (i) => {
    const up = Math.cos(((i + 1) / sides) * 2 * Math.PI);
    return up > 0.72 ? GLASS_TOP : up < -0.72 ? FLOOR : up < -0.2 ? GLASS_DARK : GLASS;
  };
  for (let k = 0; k + 1 < z.length; k++)
    for (let i = 0; i < sides; i++) {
      const [a, b] = [z[k], z[k + 1]];
      const slot = tone(i) === FLOOR ? 'trim' : 'glass';
      if (half(a) < 0.3) tri(out, slot, [cx, cy, a], p(i, b), p(i + 1, b), tone(i));
      else if (half(b) < 0.3) tri(out, slot, p(i + 1, a), p(i, a), [cx, cy, b], tone(i));
      else quad4(out, slot, p(i, a), p(i, b), p(i + 1, b), p(i + 1, a), tone(i));
    }
  // Mounting rings, and the arms that hold them to the rim.
  const [ux, uy] = [Math.sin(t * 2 * Math.PI), Math.cos(t * 2 * Math.PI)];
  for (const s of [-1, 1]) {
    const m = pick(detail, 0, 0, 8, 16),
      z0 = s * 1.35 - 0.14,
      z1 = s * 1.35 + 0.14,
      R = 2.14;
    const q = (i, r, v) => {
      const a = ((i + 0.5) / m) * 2 * Math.PI;
      return [cx + r * Math.sin(a), cy + r * Math.cos(a), v];
    };
    for (let i = 0; i < m; i++) {
      if (detail < 3) {
        // A ridge round the glass is enough from here.
        quad4(out, 'steel', q(i, 1.8, z0 - 0.1), q(i, R, s * 1.35), q(i + 1, R, s * 1.35), q(i + 1, 1.8, z0 - 0.1), WHITE);
        quad4(out, 'steel', q(i, R, s * 1.35), q(i, 1.8, z1 + 0.1), q(i + 1, 1.8, z1 + 0.1), q(i + 1, R, s * 1.35), WHITE);
        continue;
      }
      quad4(out, 'steel', q(i, R, z0), q(i, R, z1), q(i + 1, R, z1), q(i + 1, R, z0), WHITE);
      quad4(out, 'steel', q(i, R, z1), q(i, 1.8, z1), q(i + 1, 1.8, z1), q(i + 1, R, z1), WHITE);
      quad4(out, 'steel', q(i, 1.8, z0), q(i, R, z0), q(i + 1, R, z0), q(i + 1, 1.8, z0), WHITE);
    }
    const foot = at(t, RIM.outer - pick(detail, 0, 0.4, 0.1, 0.1), s * RIM.half); // on the chord, which is straight between its nodes
    if (detail === 1) rod(out, 'steel', foot, [cx - ux * 1.4, cy - uy * 1.4, s * 1.35], 0.3, 0.3, 3, WHITE);
    else
      for (const e of detail > 2 ? [-1, 1] : [0]) rod(out, 'steel', foot, [cx - ux * 1.6 + uy * e * 1.2, cy - uy * 1.6 - ux * e * 1.2, s * 1.35], 0.17, 0.17, detail > 2 ? 5 : 3, WHITE);
  }
  if (detail < 3) return;
  // Window frames: ribs along the egg and hoops round it.
  for (let i = 0; i < sides; i += 1) {
    if (tone(i) === FLOOR && tone((i + sides - 1) % sides) === FLOOR) continue;
    const w = 0.05;
    for (let k = 0; k + 1 < z.length; k++) {
      const [a, b] = [z[k], z[k + 1]];
      if (Math.min(half(a), half(b)) < 0.3) continue;
      const A = p(i, a, 0.05),
        B = p(i, b, 0.05),
        L = p(i, a, -0.03),
        M = p(i, b, -0.03),
        d = ((i + 0.5) / sides) * 2 * Math.PI,
        o = [w * Math.cos(d), -w * Math.sin(d)];
      quad4(out, 'trim', [L[0] - o[0], L[1] - o[1], a], [M[0] - o[0], M[1] - o[1], b], [...B], [...A], SHADED);
      quad4(out, 'trim', [...A], [...B], [M[0] + o[0], M[1] + o[1], b], [L[0] + o[0], L[1] + o[1], a], SHADED);
    }
  }
  // Floor beam and door sill at the landward end.
  box(out, 'trim', [cx - 0.75, cy - 1.25, 3.2], [cx + 0.75, cy - 1.05, 4.15], FLOOR, true);
}

/** Hub, spindle, legs and backstays. */
function frame(out, detail) {
  const n = pick(detail, 5, 8, 12, 24);
  const turn = (slot, p, color, m = n) => {
    // A lathe about the axle: p = [[z, r], …] from the river inland.
    for (let k = 0; k + 1 < p.length; k++) {
      const [a, ra] = p[k],
        [b, rb] = p[k + 1];
      const q = (i, r, v) => {
        const f = (i / m) * 2 * Math.PI;
        return [r * Math.sin(f), YC + r * Math.cos(f), v];
      };
      for (let i = 0; i < m; i++) {
        if (ra < 0.01) tri(out, slot, [0, YC, a], q(i, rb, b), q(i + 1, rb, b), color);
        else if (rb < 0.01) tri(out, slot, q(i + 1, ra, a), q(i, ra, a), [0, YC, b], color);
        else quad4(out, slot, q(i, ra, a), q(i, rb, b), q(i + 1, rb, b), q(i + 1, ra, a), color);
      }
    }
  };
  if (detail < 2) turn('steel', detail ? [[-5.4, 0], [-5.2, 1.9], [5, 2.1], [5, 1.5], [19, 1], [19, 0]] : [[-5.3, 0], [-5.2, 2], [5, 2], [19, 1], [19, 0]], WHITE);
  else {
    turn('trim', [[-6.4, 0], [-6.4, 0.55], [-5.2, 0.7]], RAIL, Math.max(8, n / 2));
    turn('steel', [[-5.25, 0], [-5.2, 1.75], [-4.9, 1.95], [-4.9, 2.75], [-4.1, 2.75], [-4.1, 2.02], [4.1, 2.02], [4.1, 2.75], [4.9, 2.75], [4.9, 1.9], [5.6, 1.75], [9.4, 1.7], [18.6, 0.95], [19.3, 0.8], [19.3, 0]], WHITE);
    if (detail > 2)
      for (const s of [-1, 1])
        for (let i = 0; i < 40; i++) {
          const t = (i + 0.5) / 40;
          rod(out, 'steel', at(t, 2.6, s * 4.5), at(t, 3.5, s * 4.35), 0.13, 0.06, 4, WHITE, { cap: 'tip' });
        }
  }
  // Legs: cigars, thickest above the middle, on hinged feet.
  const top = detail > 1 ? [1.25, YC - 1.2, 7.4] : [0.6, YC - 0.4, 7.4],
    foot = [13.7, 0.9, 39.3];
  const m = pick(detail, 4, 7, 10, 18);
  const thick = [[0, 0.95], [0.08, 1.15], [0.35, 1.5], [0.6, 1.42], [0.8, 1.12], [0.93, 0.8], [1, 0.55]];
  const steps = pick(detail, [0, 3, 6], [0, 2, 4, 6], [0, 1, 2, 3, 4, 5, 6], [0, 1, 2, 3, 4, 5, 6]);
  for (const s of [-1, 1]) {
    const P = (k) => [s * (top[0] + (foot[0] - top[0]) * k), top[1] + (foot[1] - top[1]) * k, top[2] + (foot[2] - top[2]) * k];
    for (let j = 0; j + 1 < steps.length; j++) {
      const [a, ra] = thick[steps[j]],
        [b, rb] = thick[steps[j + 1]];
      rod(out, 'steel', P(a), P(b), ra, rb, m, WHITE);
    }
    if (detail > 1) for (const k of [0.045, 0.8]) rod(out, 'steel', P(k - 0.006), P(k + 0.006), detail > 2 ? 1.42 : 1.4, detail > 2 ? 1.42 : 1.4, m, SHADED, { cap: true });
    // Flared fin over the hinge, then the plinth.
    const [x, , z] = foot;
    if (detail > 0) {
      const w = (dx, y, dz) => [s * x + dx, y, z + dz];
      for (const e of [-1, 1]) {
        const a = [w(e * 0.45, 0.2, 1.1), w(e * 0.45, 0.2, -1), w(e * 0.45 - s * 0.95, 5.4, -3.1), w(e * 0.45 - s * 0.95, 5.4, -1.3)];
        quad4(out, 'steel', ...(e > 0 ? a : a.reverse()), WHITE);
      }
      quad4(out, 'steel', w(-0.45, 0.2, 1.1), w(0.45, 0.2, 1.1), w(0.45 - s * 0.95, 5.4, -1.3), w(-0.45 - s * 0.95, 5.4, -1.3), WHITE);
      quad4(out, 'steel', w(0.45, 0.2, -1), w(-0.45, 0.2, -1), w(-0.45 - s * 0.95, 5.4, -3.1), w(0.45 - s * 0.95, 5.4, -3.1), WHITE);
      quad4(out, 'steel', w(-0.45 - s * 0.95, 5.4, -1.3), w(0.45 - s * 0.95, 5.4, -1.3), w(0.45 - s * 0.95, 5.4, -3.1), w(-0.45 - s * 0.95, 5.4, -3.1), WHITE);
    }
    box(out, 'deck', [s * x - 1.9, -1.2, z - 2.2], [s * x + 1.9, 0.35, z + 2.4], DECK);
    if (detail > 2) box(out, 'steel', [s * x - 1.1, 0.35, z - 1.4], [s * x + 1.1, 0.62, z + 1.5], SHADED);
  }
  // Saddle under the spindle where the legs meet.
  if (detail > 1) box(out, 'steel', [-1.9, YC - 2.3, 6.2], [1.9, YC - 1, 8.7], WHITE, true);
  // Backstays to the anchor block.
  const ropes = detail > 1 ? [-1.5, -0.9, -0.3, 0.3, 0.9, 1.5] : detail ? [-0.9, 0.9] : [0];
  const r = pick(detail, 0.24, 0.18, 0.13, 0.09);
  for (const x of ropes) rod(out, 'trim', [x * 0.45, YC - 0.2, 18.7], [x, 1.6, 75.2], r, r, pick(detail, 3, 3, 3, 5), WHITE);
  box(out, 'deck', [-2.3, -1.2, 73], [2.3, 0.7, 78], DECK);
  if (detail > 0) for (const x of ropes) box(out, 'steel', [x - 0.22, 0.7, 74.4], [x + 0.22, 1.9, 76.2], SHADED);
}

/** River wall, boarding deck, glass canopies. */
function platform(out, detail) {
  // The walk's edge over the river wall.
  box(out, 'deck', [-33.5, BED, 13.6], [33.5, 0.3, 18.4], WALL);
  if (detail === 0) return box(out, 'glass', [-31.4, -0.5, 4.3], [31.3, 4.5, 13.7], CANOPY, true);
  box(out, 'deck', [-31.6, -0.5, 4.3], [31.3, 0.32, 13.8], DECK, true);
  if (detail > 0) box(out, 'deck', [-15, 0.3, 4.4], [15, 2.3, 9.6], DECK);
  if (detail > 1) for (let i = 0; i < 6; i++) for (const z of [5.2, 11]) box(out, 'steel', [-30.4 + i * 12.1 - 0.35, BED, z - 0.35], [-30.4 + i * 12.1 + 0.35, -0.45, z + 0.35], SHADED);
  if (detail > 0)
    for (const s of [-1, 1]) {
      // Ramps up to the boarding deck.
      const q = [[s * 15, 2.3, 9.6], [s * 21, 0.32, 9.6], [s * 21, 0.32, 5.7], [s * 15, 2.3, 5.7]];
      quad4(out, 'deck', ...(s > 0 ? q : q.slice().reverse()), DECK);
      for (const z of [5.7, 9.6]) {
        const t = [[s * 15, 0.3, z], [s * 21, 0.3, z], [s * 15, 2.3, z]];
        tri(out, 'deck', ...((s > 0) === (z > 9) ? t : t.reverse()), DECK);
      }
    }
  // Long canopy, its raised middle, and the hoods over the way on and off.
  const roof = (x0, x1, z0, z1, y, h, color = CANOPY) => box(out, 'glass', [x0, y, z0], [x1, y + h, z1], color, true);
  roof(-31.4, 29.3, 7.2, 12.9, 4.35, 0.22);
  roof(-6, 6, 4.5, 13.7, 5.2, 1.0);
  for (const s of [-1, 1]) {
    const n = pick(detail, 1, 2, 3, 6),
      [a, b] = s > 0 ? [6.1, 15] : [-15, -6.1];
    for (let i = 0; i < n; i++) {
      const g = (k) => {
        const f = (k / n) * Math.PI;
        return [4.45 + 1.4 - 1.4 * Math.cos(f), 4.6 + 1.5 * Math.sin(f)];
      };
      const [z0, y0] = g(i),
        [z1, y1] = g(i + 1);
      quad4(out, 'glass', [b, y0, z0], [a, y0, z0], [a, y1, z1], [b, y1, z1], CANOPY);
    }
  }
  if (detail < 2) return;
  const post = (x, z, y0, y1, r = 0.09) => box(out, 'steel', [x - r, y0, z - r], [x + r, y1, z + r], WHITE);
  for (let i = 0; i <= 10; i++) {
    const x = -31 + i * 6;
    post(x, 12.7, 0.3, 4.4, detail > 2 ? 0.08 : 0.12);
    post(x, 7.5, Math.abs(x) < 15 ? 2.3 : 0.3, 4.4, detail > 2 ? 0.08 : 0.12);
    if (detail > 2) box(out, 'steel', [x - 0.06, 4.5, 7.2], [x + 0.06, 4.66, 12.9], WHITE);
  }
  for (const x of [-6, 6]) for (const z of [4.8, 13.4]) post(x, z, 0.3, 5.3);
  for (const s of [-1, 1]) for (const x of [6.4, 10.6, 14.8]) post(s * x, 4.6, 2.2, 4.75);
  // Glass screens at the back, with a rail along the river wall.
  for (const [a, b] of [[-31, -7], [7, 29]]) {
    box(out, 'glass', [a, 0.3, 12.95], [b, 2.4, 13.05], GLASS_TOP);
    box(out, 'steel', [a, 2.4, 12.93], [b, 2.5, 13.07], WHITE);
  }
  box(out, 'glass', [-15, 2.3, 9.5], [15, 3.4, 9.6], GLASS_TOP);
  // Kiosk on the downriver end.
  box(out, 'trim', [23, 0.3, 7.6], [29, 3.6, 12], rgb('56666a'));
}

/** One pair of drive units on its portal frame; `s` is the end of the platform it stands at. */
function drive(out, s, detail) {
  const X = 25;
  const legs = [21.6, 28.4];
  for (const k of [-1, 1]) {
    for (const x of legs) {
      if (detail === 0 && x !== legs[1]) continue;
      box(out, 'steel', [s * x - 0.55, BED, k * 6.4 - 0.55], [s * x + 0.55, 8.6 + (x - 21.6) * 0.42, k * 6.4 + 0.55], WHITE);
    }
    if (detail === 0) {
      // From afar one orange bar along the rim.
      const e = (x, z) => [s * x, YC - Math.sqrt(3600 - x * x) + 0.2, k * z];
      const q = [e(18.5, 5.8), e(30.5, 5.8)];
      rod(out, 'trim', q[0], q[1], 1.8, 1.8, 4, DRIVE, { cap: true });
      continue;
    }
    // Tray under the machines, bent with the rim, with a rail along its outer edge.
    const n = pick(detail, 1, 2, 3, 5);
    const T = (i) => 0.5 - (s * (17.2 + (14.2 * i) / n)) / (2 * Math.PI * RIM.outer);
    const R = 62.6;
    const [zi, zo] = [4.3, 8.3];
    for (let i = 0; i < n; i++) {
      const c = (j, r, z) => at(0.5 - s * (Math.asin((17.2 + (14.2 * j) / n) / 61.2) / (2 * Math.PI)), r, k * z);
      const [a, b] = s * k > 0 ? [i, i + 1] : [i + 1, i];
      // top, underside, outer and inner edges
      quad4(out, 'steel', c(b, R - 0.7, zo), c(b, R - 0.7, zi), c(a, R - 0.7, zi), c(a, R - 0.7, zo), SHADED);
      quad4(out, 'steel', c(a, R, zo), c(a, R, zi), c(b, R, zi), c(b, R, zo), WHITE);
      quad4(out, 'steel', c(a, R, zo), c(b, R, zo), c(b, R - 0.7, zo), c(a, R - 0.7, zo), WHITE);
      quad4(out, 'steel', c(b, R, zi), c(a, R, zi), c(a, R - 0.7, zi), c(b, R - 0.7, zi), WHITE);
      if (detail > 1) {
        rod(out, 'steel', c(i, R - 1.8, zo - 0.1), c(i + 1, R - 1.8, zo - 0.1), 0.05, 0.05, 3, WHITE);
        rod(out, 'steel', c(i + 1, R - 0.6, zo - 0.1), c(i + 1, R - 1.85, zo - 0.1), 0.05, 0.05, 3, WHITE);
      }
    }
    for (const j of [0, n]) {
      const c = (r, z) => at(0.5 - s * (Math.asin((17.2 + (14.2 * j) / n) / 61.2) / (2 * Math.PI)), r, k * z);
      const q = [c(R, zi), c(R, zo), c(R - 0.7, zo), c(R - 0.7, zi)];
      quad4(out, 'steel', ...((s * k > 0) === (j === 0) ? q : q.reverse()), WHITE);
    }
    // The machines: orange carriages pressing tyres against the rim.
    const units = pick(detail, 1, 1, 4, 4);
    for (let i = 0; i < units; i++) {
      const x = units === 1 ? 24.4 : 18.9 + i * 3.6;
      const a = Math.asin(x / 60);
      const L = units === 1 ? 5.4 : 1.45;
      const u = [Math.cos(a), Math.sin(a)], // along the rim
        v = [-Math.sin(a), Math.cos(a)]; // towards the hub
      const block = (l0, l1, h0, h1, z0, z1, color) => {
        const c = (l, h) => [s * (60 * Math.sin(a) + u[0] * l + v[0] * h), YC - 60 * Math.cos(a) + u[1] * l + v[1] * h];
        const ring = [c(l0, h0), c(l1, h0), c(l1, h1), c(l0, h1)];
        const o = s > 0 ? ring : ring.slice().reverse();
        const [za, zb] = k > 0 ? [z0, z1] : [-z1, -z0];
        fan(out, 'trim', o.map(([x, y]) => [x, y, zb]), color);
        fan(out, 'trim', o.map(([x, y]) => [x, y, za]).reverse(), color);
        for (let q = 0; q < 4; q++) {
          const [x0, y0] = o[q],
            [x1, y1] = o[(q + 1) % 4];
          quad4(out, 'trim', [x0, y0, zb], [x0, y0, za], [x1, y1, za], [x1, y1, zb], color);
        }
      };
      if (detail === 0) {
        block(-L, L, -1.6, 1.4, 4.4, 7.2, DRIVE);
        continue;
      }
      block(-L, L, -1.95, -0.5, 4.5, 7.6, units > 1 && i % 2 ? DRIVE_DARK : DRIVE);
      block(-L * 0.72, L * 0.72, -0.5, 1.3, 4.9, 6.4, DRIVE);
      if (detail > 2) {
        block(-0.3, 0.3, 1.3, 2.1, 4.2, 7, DRIVE);
        block(-L * 0.5, L * 0.5, -0.5, 0.5, 6.4, 7.5, RAIL);
      }
      if (detail > 1)
        for (const e of [-0.75, 0.75]) {
          // A tyre lying on the rail.
          const c = [s * (60 * Math.sin(a) + u[0] * e), YC - 60 * Math.cos(a) + u[1] * e];
          const h = 0.32;
          const p = (g) => [c[0] + s * v[0] * g, c[1] + v[1] * g, k * 4.28];
          rod(out, 'trim', p(-h), p(h), 0.62, 0.62, detail > 2 ? 10 : 6, TYRE, { cap: true });
        }
    }
  }
  if (detail > 0) {
    // Cross beams and braces of the portal, clear of the capsules.
    for (const x of legs) box(out, 'steel', [s * x - 0.35, 2.6, -6.4], [s * x + 0.35, 3.5, 6.4], WHITE, true);
    for (const k of [-1, 1]) box(out, 'steel', [s * X - 3.4, 2.6, k * 6.4 - 0.3], [s * X + 3.4, 3.4, k * 6.4 + 0.3], WHITE, true);
  }
  if (detail > 1) {
    for (const k of [-1, 1]) for (const e of [-1, 1]) rod(out, 'steel', [s * X - e * 3.4, 3, k * 6.4], [s * X + e * 3.4, 8.9 + (e * s > 0 ? 1.8 : 0), k * 6.4], 0.16, 0.16, detail > 2 ? 6 : 3, WHITE);
    for (const x of legs) rod(out, 'steel', [s * x, -5, -6.4], [s * x, 2.8, 6.4], 0.16, 0.16, detail > 2 ? 6 : 3, WHITE);
    box(out, 'trim', [s * X - 3, -0.6, -5.2], [s * X + 3, 2.6, 1.5], rgb('56666a'), true);
  }
}

/** The pier: two gangways and a pontoon under its awning. */
function pier(out, detail) {
  const deck = -4.2,
    z1 = -46.4;
  for (const s of [-1, 1]) {
    const x0 = s * 34 - 1.6,
      x1 = s * 34 + 1.6;
    const y = (z) => 0.3 + ((deck + 0.5 - 0.3) * (13.8 - z)) / (13.8 - z1);
    const h = 2.9;
    const c = (x, z, k) => [x, y(z) + k, z];
    // Floor slab, glazed roof, truss sides.
    const slab = (k0, k1, color, slot) => {
      quad4(out, slot, c(x0, 13.8, k1), c(x1, 13.8, k1), c(x1, z1, k1), c(x0, z1, k1), color);
      quad4(out, slot, c(x0, z1, k0), c(x1, z1, k0), c(x1, 13.8, k0), c(x0, 13.8, k0), color);
      quad4(out, slot, c(x1, 13.8, k0), c(x1, z1, k0), c(x1, z1, k1), c(x1, 13.8, k1), color);
      quad4(out, slot, c(x0, z1, k0), c(x0, 13.8, k0), c(x0, 13.8, k1), c(x0, z1, k1), color);
      quad4(out, slot, c(x0, 13.8, k0), c(x1, 13.8, k0), c(x1, 13.8, k1), c(x0, 13.8, k1), color);
      quad4(out, slot, c(x1, z1, k0), c(x0, z1, k0), c(x0, z1, k1), c(x1, z1, k1), color);
    };
    if (detail === 0) {
      slab(-0.35, h, CANOPY, 'glass');
      continue;
    }
    slab(-0.35, 0, SHADED, 'steel');
    slab(h, h + 0.2, CANOPY, 'glass');
    const n = pick(detail, 1, 6, 12, 18);
    for (const x of [x0 + 0.08, x1 - 0.08])
      for (let i = 0; i < n; i++) {
        const za = 13.7 + ((z1 - 13.7) * i) / n,
          zb = 13.7 + ((z1 - 13.7) * (i + 1)) / n;
        const r = pick(detail, 0.1, 0.12, 0.09, 0.07),
          m = detail > 2 ? 4 : 3;
        rod(out, 'steel', c(x, za, i % 2 ? h : 0), c(x, zb, i % 2 ? 0 : h), r, r, m, WHITE);
        if (detail > 1) rod(out, 'steel', c(x, zb, -0.1), c(x, zb, h + 0.1), r, r, m, WHITE);
        if (detail > 2 && i % 3 === 0) box(out, 'steel', [x0, y(za) + h + 0.18, za - 0.07], [x1, y(za) + h + 0.28, za + 0.07], WHITE);
      }
  }
  // Pontoon.
  box(out, 'trim', [-47.8, BED, -56], [50.2, deck, -46], HULL);
  if (detail > 0) box(out, 'deck', [-47.4, deck, -55.6], [49.8, deck + 0.08, -46.4], DECK);
  // Scalloped awning: each bay sags between white arches.
  const n = pick(detail, 1, 6, 12, 12),
    a = -32.5,
    b = 33.5;
  const [zn, zf] = [-46.6, -51.8];
  if (detail === 0) return box(out, 'canopy', [a, deck + 2.9, zf], [b, deck + 3.6, zn], AWNING, true);
  for (let i = 0; i < n; i++) {
    const x0 = a + ((b - a) * i) / n,
      x1 = a + ((b - a) * (i + 1)) / n,
      m = (x0 + x1) / 2,
      zm = (zn + zf) / 2;
    const e = deck + 2.9,
      r = deck + 3.9,
      v = deck + 3.45;
    const P = [[x0, r, zm], [x1, r, zm], [m, v, zm]];
    // Ridge points on the arches, a valley point at the middle of the bay, scalloped edges.
    tri(out, 'canopy', [x0, e, zn], [m, e + 0.35, zn], P[2], AWNING);
    tri(out, 'canopy', [m, e + 0.35, zn], [x1, e, zn], P[2], AWNING);
    tri(out, 'canopy', [x0, e, zn], P[2], P[0], AWNING);
    tri(out, 'canopy', [x1, e, zn], P[1], P[2], AWNING);
    tri(out, 'canopy', [m, e + 0.35, zf], [x0, e, zf], P[2], AWNING);
    tri(out, 'canopy', [x1, e, zf], [m, e + 0.35, zf], P[2], AWNING);
    tri(out, 'canopy', P[0], P[2], [x0, e, zf], AWNING);
    tri(out, 'canopy', P[2], P[1], [x1, e, zf], AWNING);
    if (detail > 1) for (const z of [zn + 0.15, zf - 0.15 + 0.3]) box(out, 'steel', [x0 - 0.08, deck, z - 0.08], [x0 + 0.08, e + 0.1, z + 0.08], WHITE);
    if (detail > 2) box(out, 'glass', [x0 + 0.2, deck + 0.05, zn - 0.35], [x1 - 0.2, deck + 2.1, zn - 0.25], GLASS_TOP);
  }
  if (detail > 1) {
    for (const x of [-46, -38, 40, 48.4]) lathe(out, 'trim', [x, -57.2], [[BED, 0.5, 0.5], [2.4, 0.5, 0.5], [3, 0, 0]], detail > 2 ? 10 : 6, HULL);
    for (const [x0, x1] of [[-47.2, -36], [36, 49.6]]) {
      const Z = -55.4;
      box(out, 'steel', [x0, deck + 1.05, Z - 0.05], [x1, deck + 1.15, Z + 0.05], WHITE, true);
      for (let x = x0; x <= x1; x += 2.2) box(out, 'steel', [x - 0.05, deck, Z - 0.05], [x + 0.05, deck + 1.1, Z + 0.05], WHITE);
    }
  }
}

function build(out, detail) {
  rim(out, detail);
  cables(out, detail);
  for (let i = 0; i < 32; i++) capsule(out, (i + 0.5) / 32, detail);
  frame(out, detail);
  platform(out, detail);
  for (const s of [-1, 1]) drive(out, s, detail);
  pier(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: Object.keys(surfaces) });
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
