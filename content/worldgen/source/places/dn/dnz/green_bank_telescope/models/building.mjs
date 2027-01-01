/**
 * The Robert C. Byrd Green Bank Telescope, tipped to 42 degrees: an unblocked dish of 100 m by 110 m cut from
 * one side of a 208 m paraboloid, on a deep white space frame; the two-legged feed arm that rises from its
 * upper edge and leans over it with the receiver room and the 8 m subreflector; the elevation wheel; and the
 * lattice alidade that turns on four trucks on a circular track 64 m across.
 *
 * Frame: +Z is the way the dish points (compass 190 degrees), X the elevation axle, Y = 0 the ground at the
 * track. The tipping part has the axes of its parent paraboloid: x across, p out from the parent's axis (the
 * arm stands near p = 0, the far rim at p = 104), q along the beam, the surface being q = (x² + p²) / 240
 * (`tip(x, p, q)`). `detail`: 0 skyline, 1 district, 2 street, 3 closeup; a strut names the first detail it
 * is drawn at and is drawn stouter from farther off.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.86 },
  dish: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.88 },
};
const WHITE = rgb('e9edef'),
  LIGHT = rgb('dfe4e6'),
  FACE = rgb('eef1f3'),
  SEAM = rgb('dfe3e5'),
  UNDER = rgb('eef1f3'),
  BOX = rgb('e6eaeb'),
  GREY = rgb('b9bdba'),
  DARK = rgb('454b4e'),
  RUST = rgb('7a6a56'),
  BED = rgb('b3aea2');

const TRACK = 0.65,
  AXLE = TRACK + 48.2,
  EL = (42 * Math.PI) / 180,
  CE = Math.cos(EL),
  SE = Math.sin(EL),
  P0 = 54,
  Q0 = -14.4;
const tip = (x, p, q) => [
  x,
  AXLE - (p - P0) * CE + (q - Q0) * SE,
  (p - P0) * SE + (q - Q0) * CE,
];
const sheet = (x, p) => (x * x + p * p) / 240;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** A strut without end faces: square up close, three-sided from farther off. */
const tube = (out, a, b, w, sides, color) => {
  const d = b.map((v, i) => v - a[i]),
    l = Math.hypot(...d),
    x = d.map((v) => v / l);
  const up = Math.abs(x[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0];
  const c = (p, q) => [
    p[1] * q[2] - p[2] * q[1],
    p[2] * q[0] - p[0] * q[2],
    p[0] * q[1] - p[1] * q[0],
  ];
  let s = c(x, up);
  const m = Math.hypot(...s);
  s = s.map((v) => v / m);
  const t = c(x, s);
  const r = sides === 4 ? w * 0.707 : w * 0.62,
    turn = sides === 4 ? Math.PI / 4 : -Math.PI / 2;
  const at = (p, k) => {
    const g = turn + (k / sides) * Math.PI * 2;
    return p.map((v, i) => v + r * (s[i] * Math.cos(g) + t[i] * Math.sin(g)));
  };
  for (let k = 0; k < sides; k++)
    quad4(out, 'steel', at(a, k), at(a, k + 1), at(b, k + 1), at(b, k), color);
};
const struts = (out, detail) => {
  const grow = [2.4, 1.6, 1.15, 1][detail];
  return (from, a, b, width, color = WHITE) => {
    if (detail < from) return;
    const w = Math.max(width * grow, detail > 2 ? 0.26 : 0.34);
    tube(out, a, b, w, detail > 2 ? 4 : 3, color);
  };
};
/** A box given by a corner function over the unit cube. */
const block = (out, slot, f, color, top = color) => {
  const p = (i) => f(i & 1, (i >> 1) & 1, (i >> 2) & 1);
  const sides = [
    [0, 1, 5, 4],
    [3, 2, 6, 7],
    [2, 0, 4, 6],
    [1, 3, 7, 5],
    [4, 5, 7, 6],
    [2, 3, 1, 0],
  ];
  const mid = mix(p(0), p(7), 0.5);
  for (const [k, side] of sides.entries()) {
    const q = side.map(p),
      c = mix(q[0], q[2], 0.5);
    const u = q[1].map((v, i) => v - q[0][i]),
      v = q[2].map((w, i) => w - q[0][i]);
    const n = [
      u[1] * v[2] - u[2] * v[1],
      u[2] * v[0] - u[0] * v[2],
      u[0] * v[1] - u[1] * v[0],
    ];
    const facesOut =
      n[0] * (c[0] - mid[0]) + n[1] * (c[1] - mid[1]) + n[2] * (c[2] - mid[2]) > 0;
    quad4(out, slot, ...(facesOut ? q : q.reverse()), k === 4 ? top : color);
  }
};

function dish(out, detail) {
  const n = [20, 32, 56, 128][detail],
    m = [2, 3, 7, 14][detail];
  // The panels step along the edge: a small sawtooth all round.
  const edge = (k) => (detail > 1 && k % 2 ? 51.2 : 49.7);
  const at = (j, k, d) => {
    const a = (k / n) * Math.PI * 2,
      r = Math.pow(j / m, 0.85) * (j === m ? edge(k % n) : 49.7);
    const x = r * Math.cos(a),
      p = P0 + r * Math.sin(a);
    return tip(x, p, sheet(x, p) + d);
  };
  for (let k = 0; k < n; k++)
    for (let j = 0; j < m; j++) {
      const f = [at(j, k, 0), at(j, k + 1, 0), at(j + 1, k + 1, 0), at(j + 1, k, 0)],
        b = [at(j, k, -0.35), at(j, k + 1, -0.35), at(j + 1, k + 1, -0.35), at(j + 1, k, -0.35)];
      if (j === 0) {
        tri(out, 'dish', f[0], f[3], f[2], FACE);
        tri(out, 'dish', b[0], b[2], b[3], UNDER);
      } else {
        quad4(out, 'dish', f[0], f[3], f[2], f[1], FACE);
        quad4(out, 'dish', b[0], b[1], b[2], b[3], UNDER);
      }
      if (j === m - 1) quad4(out, 'dish', b[3], b[2], f[2], f[3], LIGHT);
    }
  if (detail < 3) return;
  // Joints of the panels, which lie in arcs round the parent's axis; only just visible.
  for (let ring = 12; ring < 104; ring += 8) {
    const steps = 40;
    let last;
    for (let k = 0; k <= steps; k++) {
      const a = (k / steps) * Math.PI;
      const x = ring * Math.cos(a),
        p = ring * Math.sin(a);
      const inside = Math.hypot(x, p - P0) < 49;
      const q = (d) => {
        const s = (ring + d) / ring;
        return tip(x * s, p * s, sheet(x * s, p * s) + 0.05);
      };
      if (inside && last) quad4(out, 'dish', last[0], last[1], q(0.08), q(-0.08), SEAM);
      last = inside ? [q(-0.08), q(0.08)] : undefined;
    }
  }
}

/** The space frame that carries the panels, from about 9 m deep in the middle to 2.5 m at the rim. */
const deep = (x, p) => {
  const r = Math.min(1, Math.hypot(x, p - P0) / 50);
  return 9.4 - 6.6 * r * r;
};
function backing(out, detail) {
  const s = struts(out, detail);
  if (detail === 0) {
    // From kilometres away the frame reads as one pale body behind the panels.
    const m = 12;
    const at = (k, r, d) => {
      const a = (k / m) * Math.PI * 2,
        x = r * Math.cos(a),
        p = P0 + r * Math.sin(a);
      return tip(x, p, sheet(x, p) - d(x, p));
    };
    const top = (k) => at(k, 48.6, () => 0.5),
      low = (k) => at(k, 42, (x, p) => 0.7 + deep(x, p)),
      mid = (k) => at(k, 20, (x, p) => 0.7 + deep(x, p)),
      end = at(0, 0, (x, p) => 0.7 + deep(x, p));
    for (let k = 0; k < m; k++) {
      quad4(out, 'dish', top(k), low(k), low(k + 1), top(k + 1), UNDER);
      quad4(out, 'dish', low(k), mid(k), mid(k + 1), low(k + 1), UNDER);
      tri(out, 'dish', mid(k), end, mid(k + 1), UNDER);
    }
    return;
  }
  const cell = [25, 16, 10.4, 6.5][detail],
    N = Math.ceil(50 / cell) + 1;
  const held = (x, y, most) => {
    const r = Math.hypot(x, y),
      k = r > most ? most / r : 1;
    return [x * k, P0 + y * k];
  };
  const top = (i, j) => {
    const [x, p] = held(i * cell, j * cell, 50.4);
    return tip(x, p, sheet(x, p) - 0.7);
  };
  const low = (i, j) => {
    const [x, p] = held((i + 0.5) * cell, (j + 0.5) * cell, 47);
    return tip(x, p, sheet(x, p) - 0.7 - deep(x, p));
  };
  const inTop = (i, j) => Math.hypot(i, j) * cell < 50 + cell * 0.62,
    inLow = (i, j) => Math.hypot(i + 0.5, j + 0.5) * cell < 47 + cell * 0.45;
  for (let i = -N; i <= N; i++)
    for (let j = -N; j <= N; j++) {
      if (inTop(i, j)) {
        if (inTop(i + 1, j)) s(2, top(i, j), top(i + 1, j), 0.3, LIGHT);
        if (inTop(i, j + 1)) s(2, top(i, j), top(i, j + 1), 0.3, LIGHT);
      }
      if (inLow(i, j)) {
        if (inLow(i + 1, j)) s(1, low(i, j), low(i + 1, j), 0.4);
        if (inLow(i, j + 1)) s(1, low(i, j), low(i, j + 1), 0.4);
        if (inLow(i + 1, j + 1) && (i + j) % 2 === 0)
          s(3, low(i, j), low(i + 1, j + 1), 0.28, LIGHT);
        for (const [a, b] of [
          [0, 0],
          [1, 0],
          [0, 1],
          [1, 1],
        ])
          if (inTop(i + a, j + b)) s(1, low(i, j), top(i + a, j + b), 0.28, LIGHT);
      }
    }
  if (detail < 2) return;
  // Outriggers that stand out past the panels like teeth.
  const teeth = detail > 2 ? 64 : 40;
  const rim = (k, r, d) => {
    const a = (k / teeth) * Math.PI * 2,
      x = r * Math.cos(a),
      p = P0 + r * Math.sin(a);
    return tip(x, p, sheet(x, p) - d);
  };
  for (let k = 0; k < teeth; k++) {
    s(2, rim(k, 47, 3.4), rim(k + 0.5, 52.3, 1), 0.28, LIGHT);
    s(2, rim(k + 1, 47, 3.4), rim(k + 0.5, 52.3, 1), 0.28, LIGHT);
    s(3, rim(k + 0.5, 50.2, 0.5), rim(k + 0.5, 52.3, 1), 0.26, LIGHT);
    s(3, rim(k, 47, 3.4), rim(k + 1, 47, 3.4), 0.3);
  }
}

/** Nodes of the two long beams each side of the axle, to which box, wheel and arm all come. */
const BEAM_P = [36, 45, 54, 63, 72],
  BEAM_Q = [-10, -13, Q0, -11, -5];

/** The box between the space frame, the axle and the wheel. */
function cradle(out, detail) {
  const s = struts(out, detail);
  const under = (x, p) => tip(x, p, sheet(x, p) - 0.7 - deep(x, p));
  const X = [-22.8, -7.6, 7.6, 22.8],
    P = [23.6, 38.8, 54, 69.2, 84.4];
  const low = (i, j) => tip([-19, -6, 6, 19][i], BEAM_P[j], BEAM_Q[j]);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 5; j++) {
      const outer = i === 0 || i === 3,
        odd = j % 2;
      s(outer && !odd ? 0 : 2, under(X[i], P[j]), low(i, j), outer ? 0.8 : 0.55);
      if (j < 4) {
        s(1, low(i, j), low(i, j + 1), outer ? 0.9 : 0.6);
        s(outer ? 1 : 2, under(X[i], P[j + odd]), low(i, j + 1 - odd), 0.5, LIGHT);
        s(3, under(X[i], P[j + 1 - odd]), low(i, j + odd), 0.36, LIGHT);
        s(3, under(X[i], P[j]), under(X[i], P[j + 1]), 0.5);
      }
      if (i < 3) {
        s(2, low(i, j), low(i + 1, j), 0.5);
        s(2, under(X[i + odd], P[j]), low(i + 1 - odd, j), 0.4, LIGHT);
        s(3, under(X[i + 1 - odd], P[j]), low(i + odd, j), 0.34, LIGHT);
        if (j < 4) s(3, low(i, j), low(i + 1, j + 1), 0.36, LIGHT);
      }
    }
  // Axle stubs and their bearing housings.
  for (const x of [-1, 1]) {
    s(0, tip(x * 14, P0, Q0), tip(x * 25, P0, Q0), 1.7, BOX);
    if (detail > 0)
      block(
        out,
        'steel',
        (a, b, c) => [x * (19.4 + a * 5.4), AXLE - 2.1 + c * 4.2, -2.4 + b * 4.8],
        BOX,
      );
  }
}

/** The elevation wheel: a deep box girder on an arc about the axle, with its spokes and end weights. */
function wheel(out, detail) {
  const s = struts(out, detail);
  const R = 30.6,
    D = 3.6,
    W = 1.5,
    A0 = -30,
    A1 = 102,
    n = [6, 10, 20, 34][detail];
  const at = (x, r, f) => tip(x, P0 + r * Math.sin(f), Q0 - r * Math.cos(f));
  const F = (k) => ((A0 + ((A1 - A0) * k) / n) * Math.PI) / 180;
  for (let k = 0; k < n; k++) {
    const [a, b] = [F(k), F(k + 1)];
    quad4(out, 'steel', at(W, R, a), at(-W, R, a), at(-W, R, b), at(W, R, b), GREY);
    quad4(out, 'steel', at(-W, R - D, a), at(W, R - D, a), at(W, R - D, b), at(-W, R - D, b), BOX);
    quad4(out, 'steel', at(W, R - D, a), at(W, R, a), at(W, R, b), at(W, R - D, b), BOX);
    quad4(out, 'steel', at(-W, R, a), at(-W, R - D, a), at(-W, R - D, b), at(-W, R, b), BOX);
    // Stiffeners on the plates.
    if (k % 2 === 0)
      for (const x of [-1, 1]) s(3, at(x * 1.62, R - D, a), at(x * 1.62, R, a), 0.26, LIGHT);
  }
  const end = (f) => [at(-W, R - D, f), at(W, R - D, f), at(W, R, f), at(-W, R, f)];
  quad4(out, 'steel', ...end(F(n)), BOX);
  quad4(out, 'steel', ...end(F(0)).reverse(), BOX);
  // Spokes to the beams on both sides of the axle.
  const low = (x, j) => tip(x, BEAM_P[j], BEAM_Q[j]);
  const spokes = [
    [-28, 0],
    [-14, 0],
    [0, 1],
    [16, 1],
    [33, 2],
    [50, 3],
    [66, 3],
    [82, 4],
    [98, 4],
  ];
  const foot = (i) => at(0, R - D, (spokes[i][0] * Math.PI) / 180);
  for (const [i, [, j]] of spokes.entries())
    for (const x of [-1, 1]) {
      s(i % 2 ? 2 : 0, foot(i), low(x * 6, j), 0.6);
      if (i < spokes.length - 1) s(2, foot(i + 1), low(x * 6, j), 0.42, LIGHT);
      s(3, foot(i), low(x * 19, j), 0.4, LIGHT);
    }
  // The ends of the wheel are tied to the foot of the arm and to the dish's frame.
  for (const x of [-1, 1]) {
    s(1, foot(0), tip(x * 19, 36.5, -19), 0.6);
    s(2, at(0, R, F(0)), tip(x * 19, 29, -19.5), 0.45, LIGHT);
    const d = (p, a) => tip(x * a, p, sheet(a, p) - 0.7 - deep(a, p));
    s(1, foot(8), d(84.4, 7.6), 0.6);
    s(2, at(0, R, F(n)), d(92, 12), 0.45, LIGHT);
    s(2, foot(7), d(84.4, 22.8), 0.45, LIGHT);
  }
  // Counterweights hung on the frame behind the wheel.
  if (detail > 0)
    for (const x of [-1, 1])
      block(out, 'steel', (a, b, c) => tip(x * (3 + a * 7), 69.5 + b * 9, -9.2 + c * 3.6), BOX);
}

/** Section of one leg of the arm at height q: middle and half width across, outer and inner side. */
const cut = (q) => ({
  c: q < 2 ? 20.5 : 20.5 - (16.1 * (q - 2)) / 52,
  h: 2.7 - (0.9 * (q + 24)) / 78,
  o: q < 0 ? -19 + (q + 24) * 0.12 : -16.1 + (q / 54) * 5.6,
  i: q < 2 ? -5.5 + (q + 24) * 0.16 : -1.4 - ((q - 2) / 52) * 2.4,
});

/** The feed arm: two lattice legs that lean together, the receiver room and the subreflector. */
function arm(out, detail) {
  const s = struts(out, detail);
  const levels = [
    [-24, 0, 54],
    [-24, 0, 22, 40, 54],
    [-24, -12, 0, 10, 20, 30, 39, 47, 54],
    [-24, -15, -6, 2, 9.5, 17, 24, 30.5, 37, 43, 48.5, 54],
  ][detail];
  for (const side of [-1, 1]) {
    const at = (q, k) => {
      const { c, h, o, i } = cut(q);
      return tip(side * (c + [-h, h, h, -h][k % 4]), [o, o, i, i][k % 4], q);
    };
    for (let j = 0; j + 1 < levels.length; j++)
      for (let k = 0; k < 4; k++) {
        const [a, b] = [levels[j], levels[j + 1]],
          odd = j % 2;
        if (detail > 0 || k % 2 === 0) s(0, at(a, k), at(b, k), detail ? 0.72 : 1.1);
        s(2, at(b, k), at(b, k + 1), 0.4);
        if (detail > 1 || k % 2) s(1, at(a, k + odd), at(b, k + 1 - odd), 0.42, LIGHT);
        s(3, at(a, k + 1 - odd), at(b, k + odd), 0.28, LIGHT);
      }
    for (let k = 0; k < 4; k++) s(2, at(-24, k), at(-24, k + 1), 0.6);
    // Horizontal foot of the arm: a deep truss back under the dish to the box round the axle.
    const foot = (t, up, w) =>
      tip(side * (20.5 + w * 2.4 - t * 1.5), -17.5 + 54 * t, up ? -6 - 4 * t : -24 + 5 * t);
    const bays = [3, 3, 6, 8][detail];
    for (const w of [-1, 1]) {
      if (detail < 2 && w < 0) continue;
      s(0, foot(0, 0, w), foot(1, 0, w), 0.85);
      s(1, foot(0.2, 1, w), foot(1, 1, w), 0.8);
      for (let j = 0; j < bays; j++) {
        const [a, b] = [j / bays, (j + 1) / bays];
        s(1, foot(a, j % 2, w), foot(b, (j + 1) % 2, w), 0.5, LIGHT);
        s(2, foot(b, 0, w), foot(b, 1, w), 0.42, LIGHT);
        s(3, foot(a, (j + 1) % 2, w), foot(b, j % 2, w), 0.32, LIGHT);
      }
    }
    for (let j = 0; j <= bays; j++) {
      s(2, foot(j / bays, 0, -1), foot(j / bays, 0, 1), 0.36, LIGHT);
      s(3, foot(j / bays, 1, -1), foot(j / bays, 1, 1), 0.32, LIGHT);
      if (j < bays)
        s(3, foot(j / bays, 0, j % 2 ? 1 : -1), foot((j + 1) / bays, 0, j % 2 ? -1 : 1), 0.3, LIGHT);
    }
    // Props from the leg to the edge of the space frame.
    const rim = (x, d) => {
      const p = P0 - Math.sqrt(47 * 47 - x * x);
      return tip(side * x, p, sheet(x, p) - d);
    };
    for (const [q, k, x] of [
      [-6, 2, 12],
      [-6, 3, 24],
      [2, 2, 18],
      [2, 3, 8],
      [9.5, 3, 14],
    ])
      s(2, at(q, k), rim(x, 3.2), 0.44, LIGHT);
    s(1, at(0, 3), rim(16, 1), 0.7);
  }
  // Ties between the legs, closer together where these close up.
  const tie = (a, b, k, edge, from, w, color) => {
    const [u, v] = [cut(a), cut(b)];
    s(from, tip(k * (u.c - u.h), u[edge], a), tip(-k * (v.c - v.h), v[edge], b), w, color);
  };
  for (const [q, from] of [
    [-24, 1],
    [-9, 2],
    [20, 2],
    [30, 1],
    [38, 2],
    [46, 2],
    [54, 1],
  ]) {
    tie(q, q, 1, 'o', from, 0.55);
    tie(q, q, 1, 'i', Math.max(2, from), 0.5);
  }
  for (const [a, b] of [
    [-24, -9],
    [20, 30],
    [30, 38],
    [38, 46],
  ])
    for (const k of [-1, 1]) {
      tie(a, b, k, 'o', 2, 0.4, LIGHT);
      tie(a, b, k, 'i', 3, 0.36, LIGHT);
    }
  // Receiver room between the legs' upper ends, its deck and the feeds on its roof.
  const room = ([x0, x1], [p0, p1], [q0, q1], c, t) =>
    block(out, 'steel', (a, b, d) => tip(a ? x1 : x0, b ? p1 : p0, d ? q1 : q0), c, t);
  room([-4.6, 4.6], [-11.5, 1.6], [46.2, 51.6], BOX, LIGHT);
  if (detail > 0) {
    room([-5.4, 5.4], [-12.4, 3.4], [45.6, 46.2], GREY);
    room([-3.4, 3.4], [-10.6, -4.6], [51.6, 54.8], LIGHT);
    room([-1.6, 1.6], [-1.2, 1.2], [51.6, 53.4], DARK, GREY);
  }
  // Head frame that holds the subreflector out over the feeds.
  const heads = [
    [-4.6, -10.4, 54],
    [4.6, -10.4, 54],
    [4.2, -3.8, 54],
    [-4.2, -3.8, 54],
  ];
  const crown = [
    [-3.6, -8.6, 63.6],
    [3.6, -8.6, 63.6],
    [3.4, -3.2, 64.8],
    [-3.4, -3.2, 64.8],
  ];
  const post = (k, t) => mix(tip(...heads[k % 4]), tip(...crown[k % 4]), t);
  const rise = [1, 1, 3, 4][detail];
  for (let k = 0; k < 4; k++) {
    s(k % 2, post(k, 0), post(k, 1), 0.6);
    s(1, post(k, 1), post(k + 1, 1), 0.5);
    for (let j = 0; j < rise; j++) {
      const [a, b] = [j / rise, (j + 1) / rise],
        odd = j % 2;
      s(2, post(k + odd, a), post(k + 1 - odd, b), 0.32, LIGHT);
      s(2, post(k, b), post(k + 1, b), 0.32, LIGHT);
    }
  }
  // The 8 m subreflector: a shallow bowl that looks back down past the room at the dish.
  const lean = 0.32,
    [cl, sl] = [Math.cos(lean), Math.sin(lean)];
  const sub = (r, a, d) => {
    const v = 4.1 * r * Math.sin(a),
      w = 1.05 * (1 - r * r) + d;
    return tip(4 * r * Math.cos(a), 2.8 + v * cl + w * sl, 62.4 - v * sl + w * cl);
  };
  const n = [8, 12, 24, 40][detail],
    rings = detail > 1 ? [0, 0.4, 0.75, 1] : [0, 1];
  for (let k = 0; k < n; k++) {
    const [a, b] = [(k / n) * Math.PI * 2, ((k + 1) / n) * Math.PI * 2];
    for (let j = 0; j + 1 < rings.length; j++) {
      const [r0, r1] = [rings[j], rings[j + 1]];
      if (j === 0) {
        tri(out, 'dish', sub(0, a, 0.5), sub(r1, a, 0.5), sub(r1, b, 0.5), BOX);
        tri(out, 'dish', sub(0, a, 0), sub(r1, b, 0), sub(r1, a, 0), FACE);
      } else {
        quad4(out, 'dish', sub(r0, a, 0.5), sub(r1, a, 0.5), sub(r1, b, 0.5), sub(r0, b, 0.5), BOX);
        quad4(out, 'dish', sub(r0, b, 0), sub(r1, b, 0), sub(r1, a, 0), sub(r0, a, 0), FACE);
      }
    }
    quad4(out, 'dish', sub(1, a, 0), sub(1, b, 0), sub(1, b, 0.5), sub(1, a, 0.5), LIGHT);
  }
  for (let k = 0; k < 4; k++) {
    s(2, post(2 + (k % 2), 1), sub(0.6, (k * Math.PI) / 2 + 0.6, 0.6), 0.36);
    s(2, post(2 + (k % 2), 0.55), sub(0.75, (k * Math.PI) / 2 + 3.6, 0.6), 0.34, LIGHT);
  }
  if (detail > 1) {
    // Lift up the inner side of one leg, and masts on the head.
    const lift = (q) => tip(cut(q).c - cut(q).h - 0.5, cut(q).o + 2.4, q);
    for (let j = 0; j + 1 < levels.length; j++)
      s(2, lift(levels[j]), lift(levels[j + 1]), 0.55, GREY);
    s(2, post(0, 1), tip(-3.6, -8.6, 65.4), 0.26);
    s(3, post(1, 1), tip(3.6, -8.6, 65), 0.26);
  }
}

/** The alidade: a square lattice base on the four trucks and an A-frame up to each bearing. */
function alidade(out, detail) {
  const s = struts(out, detail);
  const L = detail === 1 ? [3.4, 9.6, 22.6, 46.4] : [3.4, 9.6, 16, 22.6, 30, 38, 46.4];
  const zAt = (y) =>
    y < 9.6 ? 22.4 + ((y - 3.4) / 6.2) * 1.2 : 23.6 - ((y - 9.6) / 36.8) * 20.9;
  // Outer and inner plane of each side frame.
  const xo = (y) => 24.4 - (Math.max(0, y - 9.6) / 36.8) * 1.2,
    xi = (y) => 13.6 + (Math.max(0, y - 9.6) / 36.8) * 6;
  const Y = (y) => y + TRACK;
  for (const side of [-1, 1]) {
    const N = (y, plane, z) => [side * (plane ? xo(y) : xi(y)), Y(y), z * zAt(y)];
    for (const plane of [1, 0]) {
      const lo = plane ? 1 : 2;
      if (detail === 0) {
        if (plane)
          for (const z of [-1, 1]) {
            s(0, N(3.4, 1, z), N(9.6, 1, z), 0.95);
            s(0, N(9.6, 1, z), N(46.4, 1, z), 0.95);
          }
        s(0, N(9.6, plane, -1), N(9.6, plane, 1), 0.95);
        continue;
      }
      for (let i = 0; i + 1 < L.length; i++) {
        const [a, b] = [L[i], L[i + 1]];
        for (const z of [-1, 1]) {
          s(1, N(a, plane, z), N(b, plane, z), 0.95);
          // Zigzag from the legs to the middle of each floor.
          s(lo, N(a, plane, z), N(b, plane, 0), 0.5, LIGHT);
          if (i > 0) s(3, N(b, plane, z), N(a, plane, 0), 0.4, LIGHT);
          if (i < 4) {
            s(3, N(a, plane, z * 0.5), N(b, plane, z * 0.5), 0.34, LIGHT);
            s(3, N(a, plane, z * 0.5), N(b, plane, z), 0.34, LIGHT);
          }
        }
        s(lo, N(b, plane, -1), N(b, plane, 1), 0.6);
        if (i < 3) s(3, N(a, plane, 0), N(b, plane, 0), 0.4, LIGHT);
      }
      s(1, N(3.4, plane, -1), N(3.4, plane, 1), 0.95);
    }
    // Between the two planes.
    for (let i = 0; i < L.length; i++)
      for (const z of [-1, 0, 1]) {
        s(z ? 1 : 2, N(L[i], 0, z), N(L[i], 1, z), 0.46);
        if (i + 1 < L.length) {
          s(2, N(L[i], i % 2, z), N(L[i + 1], (i + 1) % 2, z), 0.42, LIGHT);
          s(3, N(L[i], (i + 1) % 2, z), N(L[i + 1], i % 2, z), 0.32, LIGHT);
        }
      }
    for (const z of [-1, 1]) s(1, N(46.4, 1, z), [side * 22.8, AXLE - 1.6, 0], 0.7);
    if (detail > 0) {
      const [a, b] = side > 0 ? [18.6, 25] : [-25, -18.6];
      abox(out, 'steel', [a, AXLE - 2.8, -4], [b, AXLE - 2, 4], GREY);
    }
  }
  // Trusses across the base, front, middle and back, two storeys deep.
  const bays = [4, 4, 6, 8][detail];
  for (const z of [-1, 0, 1]) {
    const p = (t, y) => [-24.4 + 48.8 * t, Y(y), z * zAt(y)];
    s(z ? 0 : 2, p(0, 3.4), p(1, 3.4), 0.95);
    s(z ? 0 : 2, p(0, 9.6), p(1, 9.6), 0.85);
    s(2, p(0.1, 16), p(0.9, 16), 0.6);
    for (let j = 0; j < bays; j++) {
      const [a, b] = [j / bays, (j + 1) / bays],
        [u, v] = j % 2 ? [9.6, 3.4] : [3.4, 9.6];
      s(z ? 1 : 2, p(a, u), p(b, v), 0.5, LIGHT);
      s(3, p(a, v), p(b, u), 0.4, LIGHT);
      s(3, p(b, 3.4), p(b, 9.6), 0.36, LIGHT);
      if (j > 0 && j < bays - 1) {
        s(2, p(a, j % 2 ? 16 : 9.6), p(b, j % 2 ? 9.6 : 16), 0.42, LIGHT);
        s(3, p(a, j % 2 ? 9.6 : 16), p(b, j % 2 ? 16 : 9.6), 0.34, LIGHT);
      }
    }
  }
  // Floor bracing: from the corners and mid-sides to the pintle at the centre.
  for (const [x, z] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    s(1, [x * 24, Y(3.6), z * 22], [x * 3, Y(3.6), z * 3], 0.7);
    s(3, [x * 24.4, Y(3.6), 0], [x * 12, Y(3.6), z * 11], 0.4, LIGHT);
    s(3, [0, Y(3.6), z * 22.4], [x * 12, Y(3.6), z * 11], 0.4, LIGHT);
  }
  for (const k of [-1, 1]) {
    s(2, [k * 24.4, Y(3.6), 0], [k * 3, Y(3.6), 0], 0.5);
    s(2, [0, Y(3.6), k * 22.4], [0, Y(3.6), k * 3], 0.5);
  }
  // Drive under the elevation wheel, equipment rooms on the base, lift shaft up the east frame.
  abox(out, 'steel', [-3, Y(9.6), -5.5], [3, Y(15.4), 5.5], BOX);
  if (detail > 0) {
    for (const z of [-5, 5]) s(1, [-13.6, Y(9.6), z], [13.6, Y(9.6), z], 0.7);
    abox(out, 'steel', [6, Y(4), -19], [15.5, Y(8.4), -13], BOX);
    abox(out, 'steel', [-16, Y(4), 11], [-6.5, Y(8), 18], BOX);
  }
  if (detail > 1) {
    // The lift climbs an open shaft of its own.
    const shaft = (y, k) => [[25.4, 27.6, 27.6, 25.4][k % 4], Y(y), [-1.1, -1.1, 1.1, 1.1][k % 4]];
    const floors = [1, 5.3, 9.6, 16, 22.6, 30, 38, 44, 50];
    for (let k = 0; k < 4; k++) {
      s(2, shaft(1, k), shaft(50, k), 0.32, LIGHT);
      for (let j = 0; j + 1 < floors.length; j++) {
        s(3, shaft(floors[j], k + (j % 2)), shaft(floors[j + 1], k + 1 - (j % 2)), 0.26, LIGHT);
        s(3, shaft(floors[j + 1], k), shaft(floors[j + 1], k + 1), 0.26, LIGHT);
      }
    }
    for (const y of L.slice(1)) s(2, [25.4, Y(y), 0], [xo(y), Y(y), 0], 0.34, LIGHT);
    abox(out, 'steel', [25.5, Y(20), -1], [27.5, Y(23), 1], BOX);
  }
}

/** Track ring on its concrete wall, the four trucks with their wheels, and the pintle at the centre. */
function track(out, detail) {
  const n = [20, 32, 64, 120][detail];
  const circle = (r, q, m, y) => [
    r * Math.sin((q / m) * Math.PI * 2),
    y,
    r * Math.cos((q / m) * Math.PI * 2),
  ];
  const annulus = (r0, r1, y0, y1, color, slot, walls = true) => {
    for (let k = 0; k < n; k++) {
      const p = (r, q, y) => circle(r, q, n, y);
      quad4(out, slot, p(r0, k, y1), p(r1, k, y1), p(r1, k + 1, y1), p(r0, k + 1, y1), color);
      if (!walls) continue;
      quad4(out, slot, p(r1, k, y0), p(r1, k + 1, y0), p(r1, k + 1, y1), p(r1, k, y1), color);
      quad4(out, slot, p(r0, k + 1, y0), p(r0, k, y0), p(r0, k, y1), p(r0, k + 1, y1), color);
    }
  };
  annulus(30.2, 33.8, -1.2, TRACK - 0.1, BED, 'dish', detail > 0);
  if (detail > 0) annulus(31.4, 32.6, TRACK - 0.15, TRACK + 0.12, RUST, 'steel');
  // Pintle room.
  const c = detail > 1 ? 16 : 8;
  for (let k = 0; k < c; k++) {
    const p = (q, y) => circle(4.6, q, c, y);
    quad4(out, 'dish', p(k, -1.2), p(k + 1, -1.2), p(k + 1, 3.4), p(k, 3.4), GREY);
    tri(out, 'dish', p(k, 3.4), p(k + 1, 3.4), [0, 3.4, 0], GREY);
  }
  for (const [x, z] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    const a = Math.atan2(x, z),
      t = [Math.cos(a), -Math.sin(a)],
      r = [Math.sin(a), Math.cos(a)];
    const at = (i, y, j) => [
      r[0] * (32 + j) + t[0] * i,
      TRACK + y,
      r[1] * (32 + j) + t[1] * i,
    ];
    const box = ([i0, i1], [y0, y1], [j0, j1], color) =>
      block(
        out,
        'steel',
        (p, q, up) => at(p ? i1 : i0, up ? y1 : y0, q ? j1 : j0),
        color,
      );
    box([-5.6, 5.6], [1.5, 3.4], [-1.7, 1.7], BOX);
    if (detail > 0) box([-2.6, 2.6], [3.4, 4.6], [-1.9, 1.9], LIGHT);
    if (detail < 2) continue;
    const m = detail > 2 ? 12 : 8;
    for (const i of [-4.5, -1.9, 1.9, 4.5])
      for (let k = 0; k < m; k++) {
        const q = (e, j) =>
          at(
            i + 0.95 * Math.cos((e / m) * Math.PI * 2),
            1.05 + 0.95 * Math.sin((e / m) * Math.PI * 2),
            j,
          );
        quad4(out, 'steel', q(k, -0.6), q(k + 1, -0.6), q(k + 1, 0.6), q(k, 0.6), GREY);
        tri(out, 'steel', q(k, 0.6), q(k + 1, 0.6), at(i, 1.05, 0.6), GREY);
        tri(out, 'steel', q(k + 1, -0.6), q(k, -0.6), at(i, 1.05, -0.6), GREY);
      }
    for (const j of [-2.6, 2.6]) box([-1.4, 1.4], [1.2, 2.6], [j - 0.8, j + 0.8], LIGHT);
  }
}

/** The long pale metal shed south of the track, on ground 1.4 m above it (corners measured on the survey photo). */
function shed(out, detail) {
  const WALL = rgb('dcdad2'),
    ROOF = rgb('d2cfc8'),
    DOOR = rgb('b4b8b8');
  // Metres east and north of the track's centre, turned into the model's frame.
  const at = ([e, n], y) => [e * 0.9848 - n * 0.1736, y, -e * 0.1736 - n * 0.9848];
  const [A, B, C, D] = [
    [22.3, -100.4],
    [10.2, -90.1],
    [-13.4, -111.2],
    [-3.2, -122.7],
  ];
  const G = 1.4,
    EAVE = G + 6.4,
    RIDGE = G + 8.6,
    base = G - 2;
  const wall = (p, q, top) =>
    quad4(out, 'dish', at(p, base), at(q, base), at(q, top), at(p, top), WALL);
  for (const [p, q] of [
    [A, B],
    [B, C],
    [C, D],
    [D, A],
  ])
    wall(p, q, EAVE);
  const mid = (p, q) => mix(p, q, 0.5);
  const [M, N] = [mid(A, B), mid(C, D)];
  tri(out, 'dish', at(A, EAVE), at(B, EAVE), at(M, RIDGE), WALL);
  tri(out, 'dish', at(C, EAVE), at(D, EAVE), at(N, RIDGE), WALL);
  // Roof sheets with a small overhang along the eaves and gables.
  const past = (p, q, d) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return p.map((v, i) => v - ((q[i] - v) / l) * d);
  };
  const [Mo, No] = [past(M, N, 0.5), past(N, M, 0.5)];
  const eave = (p, along, over) => past(past(p, along, 0.5), over, 0.4);
  const slope = (p, q, u, v) => {
    const f = [at(p, EAVE - 0.05), at(q, EAVE - 0.05), at(v, RIDGE + 0.12), at(u, RIDGE + 0.12)];
    quad4(out, 'dish', ...f, ROOF);
    if (detail > 0) {
      const g = f.map(([x, y, z]) => [x, y - 0.25, z]);
      quad4(out, 'dish', g[1], g[0], g[3], g[2], UNDER);
      quad4(out, 'dish', g[0], g[1], f[1], f[0], ROOF);
      quad4(out, 'dish', g[1], g[2], f[2], f[1], ROOF);
      quad4(out, 'dish', g[3], g[0], f[0], f[3], ROOF);
    }
  };
  slope(eave(B, C, A), eave(C, B, D), Mo, No);
  slope(eave(D, A, C), eave(A, D, B), No, Mo);
  if (detail < 1) return;
  // Roll-up doors on the end and on the side towards the telescope.
  const door = (p, q, t0, t1, top) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      out1 = [(q[1] - p[1]) / l, -(q[0] - p[0]) / l];
    const c = (t, y) =>
      at(
        mix(p, q, t).map((v, i) => v + out1[i] * 0.06),
        y,
      );
    quad4(out, 'dish', c(t0, G), c(t1, G), c(t1, G + top), c(t0, G + top), DOOR);
  };
  door(A, B, 0.3, 0.7, 4.9);
  for (const t of [0.12, 0.42, 0.72]) door(B, C, t, t + 0.15, 4.4);
}

function build(out, detail) {
  dish(out, detail);
  backing(out, detail);
  cradle(out, detail);
  wheel(out, detail);
  arm(out, detail);
  alidade(out, detail);
  track(out, detail);
  shed(out, detail);
}

/**
 * White steel seen from below. The World lights faces that look down from the ground, whose light is a deep
 * yellow, and plain white came out tan; such faces are authored cooler, so that they read as shaded white.
 */
const cooler = (draw) => (out) => {
  const tint = (n, c) => {
    const d = Math.min(1, Math.max(0, -n[1]) * 1.4);
    if (d === 0 || Math.min(...c) < 0.3) return c;
    return [c[0] * (1 - 0.24 * d), c[1] * (1 - 0.16 * d), Math.min(1, c[2] * (1 + 0.08 * d))];
  };
  const down = {
    addQuad: (slot, ref, points, n, uv, c) => out.addQuad(slot, ref, points, n, uv, tint(n, c)),
    addTriangle: (slot, ref, points, n, uv, c) =>
      out.addTriangle(slot, ref, points, n, uv, tint(n, c)),
    addConvexPolygon: (slot, ref, points, n, uv, c) =>
      out.addConvexPolygon(slot, ref, points, n, uv, tint(n, c)),
  };
  draw(
    new Proxy(out, {
      get: (target, key) => {
        if (key in down) return down[key];
        const value = target[key];
        return typeof value === 'function' ? value.bind(target) : value;
      },
    }),
  );
};

const wrap = (draw, maxTriangles) =>
  cooler(layered(outward(draw, { maxTriangles }), { over: ['dish', 'steel'] }));
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
