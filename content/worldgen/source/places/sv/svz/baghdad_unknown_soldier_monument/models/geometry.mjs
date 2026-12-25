/**
 * Monument to the Unknown Soldier, Baghdad: a paved conical hill with a folded, toothed rim, three
 * ramps, an oval of granite steps and the tilted shield over the cube.
 *
 * Meters. The origin is the middle of the platform, y = 0 the ground at the foot of the hill. +Z looks
 * down the ceremonial ramp (east-southeast), +X is close to north. Plan positions follow the outlines
 * and building parts mapped in OpenStreetMap; heights come from those parts and from a public-domain
 * photograph taken from the foot of the ceremonial ramp.
 */
import {
  abox,
  extrude,
  fan,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.9 },
  granite: { slot: 'trim', graph: 'stone_granite', roughness: 0.45 },
  copper: { slot: 'roof', graph: 'metal_painted', roughness: 0.5, metallic: 0.15 },
  dark: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};

const C = {
  slab: rgb('cfc4b4'),
  slabB: rgb('c8bcab'),
  tooth: rgb('cbbfad'),
  under: rgb('8d8274'),
  recess: rgb('3a342e'),
  ramp: rgb('d0c9bd'),
  parapet: rgb('d6c5ab'),
  platform: rgb('d2c7b6'),
  step: rgb('7f605c'),
  stepB: rgb('765753'),
  dome: rgb('86694f'),
  lip: rgb('f4e6cf'),
  soffit: rgb('2c2521'),
  stud: rgb('8a7d6d'),
  fin: rgb('4b4038'),
  pane: rgb('c9d2cd'),
  canopy: rgb('86654f'),
  water: rgb('5f7f86'),
  green: rgb('2f5b41'),
  band: rgb('929a95'),
  mast: rgb('c6cbcc'),
  red: rgb('6d2320'),
  steel: rgb('aeb2b2'),
};

const TAU = Math.PI * 2;
/** Middle of the platform's edge and of the toothed rim, as mapped. */
const TOP = { c: [1, 1], r: 79, y: 6 };
const RIM = { c: [3, 3.8], notch: 109.6, tip: 124.4 };
const FOOT = -0.7;
/** Height of the paved cone at a distance from the middle. */
const coneY = (r) => TOP.y - ((r - TOP.r) / (124.5 - TOP.r)) * TOP.y;
const at = (c, r, a, y) => [c[0] + r * Math.cos(a), y, c[1] + r * Math.sin(a)];
/** A point of the cone between the platform's edge and the notches. */
const onCone = (r, a, lift = 0) => {
  const t = (r - TOP.r) / (RIM.notch - TOP.r);
  const c = [TOP.c[0] + (RIM.c[0] - TOP.c[0]) * t, TOP.c[1] + (RIM.c[1] - TOP.c[1]) * t];
  return at(c, r, a, coneY(r) + lift);
};

/** Paved cone in `n` sectors and the folded slabs that end it: tips on the ground, dark gaps between. */
function hill(out, n, rings, teeth) {
  const step = TAU / n;
  for (let i = 0; i < n; i++) {
    const a = i * step,
      b = a + step;
    for (let k = 0; k < rings; k++) {
      const r0 = TOP.r + ((RIM.notch - TOP.r) * k) / rings,
        r1 = TOP.r + ((RIM.notch - TOP.r) * (k + 1)) / rings;
      const p = [onCone(r0, a), onCone(r0, b), onCone(r1, b), onCone(r1, a)];
      const color = (i + k) % 2 ? C.slab : C.slabB;
      tri(out, 'concrete', p[0], p[1], p[2], color);
      tri(out, 'concrete', p[0], p[2], p[3], color);
    }
    const yN = coneY(RIM.notch);
    const L = at(RIM.c, RIM.notch, a, yN),
      R = at(RIM.c, RIM.notch, b, yN);
    if (!teeth) {
      const La = at(RIM.c, 118, a, 0.95),
        Ra = at(RIM.c, 118, b, 0.95);
      quad4(out, 'concrete', L, R, Ra, La, C.tooth);
      quad4(out, 'dark', La, Ra, [Ra[0], FOOT, Ra[2]], [La[0], FOOT, La[2]], C.under);
      continue;
    }
    const T = at(RIM.c, RIM.tip, a + step * 0.42, 0.18);
    const Lb = [L[0], yN - 1.15, L[2]],
      Rb = [R[0], yN - 1.15, R[2]],
      Tb = [T[0], FOOT, T[2]];
    tri(out, 'concrete', L, R, T, C.tooth);
    quad4(out, 'concrete', Lb, L, T, Tb, C.under);
    quad4(out, 'concrete', R, Rb, Tb, T, C.under);
    tri(out, 'dark', Lb, Tb, Rb, C.recess);
    quad4(out, 'dark', L, R, [R[0], FOOT, R[2]], [L[0], FOOT, L[2]], C.recess);
  }
  const ring = Array.from({ length: n }, (_, i) => onCone(TOP.r, i * step));
  fan(out, 'concrete', ring.slice().reverse(), C.platform);
}

/** Raised skylights that run down the cone like combs, with a pale pane at the upper end. */
function skylights(out, slats) {
  const n = 110;
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * TAU;
    if (RAMPS.some((ramp) => inside(ramp, onCone(80, a)) || inside(ramp, onCone(95, a)))) continue;
    const t = [-Math.sin(a), Math.cos(a)];
    const P = (r, side, lift) => {
      const p = onCone(r, a, lift);
      return [p[0] + t[0] * side, p[1], p[2] + t[1] * side];
    };
    const beam = (r0, r1, w, l0, l1, color) => {
      const A = P(r0, -w, l0),
        B = P(r0, w, l0),
        D = P(r1, -w, l1),
        E = P(r1, w, l1);
      const a0 = P(r0, -w, -0.1),
        b0 = P(r0, w, -0.1),
        d0 = P(r1, -w, -0.1),
        e0 = P(r1, w, -0.1);
      quad4(out, 'copper', A, B, E, D, color);
      quad4(out, 'copper', a0, A, D, d0, color);
      quad4(out, 'copper', B, b0, e0, E, color);
      quad4(out, 'copper', D, E, e0, d0, color);
      return [a0, b0, B, A];
    };
    const end = beam(80.2, 95, 0.42, 0.78, 0.34, C.fin);
    quad4(out, 'glass', ...end, C.pane);
    for (let k = 0; k < slats; k++) {
      const r = 81.2 + (k / slats) * 13.4;
      const lift = 0.78 - ((r - 80.2) / 14.8) * 0.44;
      const A = P(r, -0.62, lift - 0.12),
        B = P(r, 0.62, lift - 0.12),
        D = P(r + 0.55, -0.62, lift + 0.26),
        E = P(r + 0.55, 0.62, lift + 0.26),
        F = P(r + 0.9, -0.62, lift - 0.14),
        G = P(r + 0.9, 0.62, lift - 0.14);
      quad4(out, 'copper', A, B, E, D, C.fin);
      quad4(out, 'copper', D, E, G, F, C.fin);
      tri(out, 'copper', A, D, F, C.fin);
      tri(out, 'copper', E, B, G, C.fin);
    }
  }
}

/** Ramps as mapped: the two corners at the foot, then the two at the platform. */
const RAMPS = [
  { foot: [[16.6, 187.7], [-9.6, 187.3]], head: [[4.9, 79.1], [-6.3, 78.9]] },
  { foot: [[136.9, -86], [144.1, -74]], head: [[65.9, -43.6], [70, -36.6]] },
  { foot: [[-135.9, -73], [-128.8, -84.6]], head: [[-68.9, -38.4], [-64.6, -45.3]] },
];
const mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
function inside(ramp, p) {
  const poly = [ramp.foot[0], ramp.foot[1], ramp.head[1], ramp.head[0]];
  let side = 0;
  for (let i = 0; i < 4; i++) {
    const a = poly[i],
      b = poly[(i + 1) % 4];
    const c = (b[0] - a[0]) * (p[2] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    if (Math.abs(c) < 1e-9) continue;
    if (side && Math.sign(c) !== side) return false;
    side = Math.sign(c);
  }
  return true;
}

/** A ramp that starts flat, climbs and rounds over at the top, between two swelling parapets. */
function ramp(out, { foot, head }, n, parapets) {
  const rise = (t) => 0.03 + (TOP.y + 0.08) * t * t * (3 - 2 * t);
  const wall = (t) => 0.75 + 1.25 * Math.sin(Math.min(t / 0.86, 1) * (Math.PI / 2)) ** 2;
  const section = (t) => {
    const a = mix(foot[0], head[0], t),
      b = mix(foot[1], head[1], t);
    const w = [b[0] - a[0], b[1] - a[1]],
      len = Math.hypot(...w);
    const u = [w[0] / len, w[1] / len];
    const P = (d, y) => [a[0] + u[0] * d, y, a[1] + u[1] * d];
    return { P, len, y: rise(t), top: rise(t) + wall(t) * (t > 0.94 ? 1 - 0.9 * ((t - 0.94) / 0.06) ** 2 : 1) };
  };
  const thick = 0.9;
  for (let k = 0; k < n; k++) {
    const s = section(k / n),
      e = section((k + 1) / n);
    quad4(out, 'concrete', s.P(0, s.y), s.P(s.len, s.y), e.P(e.len, e.y), e.P(0, e.y), C.ramp);
    for (const side of [0, 1]) {
      const o = (q) => (side ? q.len + thick : -thick),
        i = (q) => (side ? q.len : 0);
      const high = parapets ? (q) => q.top : (q) => q.y;
      const f = (...p) => quad4(out, 'concrete', ...(side ? p.reverse() : p), C.parapet);
      f(s.P(o(s), FOOT), s.P(o(s), high(s)), e.P(o(e), high(e)), e.P(o(e), FOOT));
      f(s.P(o(s), high(s)), s.P(i(s), high(s)), e.P(i(e), high(e)), e.P(o(e), high(e)));
      if (parapets) f(s.P(i(s), high(s)), s.P(i(s), s.y), e.P(i(e), e.y), e.P(i(e), high(e)));
    }
  }
  const s = section(0),
    e = section(1);
  quad4(out, 'concrete', s.P(s.len, FOOT), s.P(0, FOOT), s.P(0, s.y), s.P(s.len, s.y), C.ramp);
  if (!parapets) return;
  for (const [q, d] of [
    [s, 0],
    [e, 1],
  ])
    for (const [lo, hi] of [
      [-thick, 0],
      [q.len, q.len + thick],
    ]) {
      const p = [q.P(lo, FOOT), q.P(hi, FOOT), q.P(hi, q.top), q.P(lo, q.top)];
      quad4(out, 'concrete', ...(d ? p : p.reverse()), C.parapet);
    }
}

const ellipse = (cx, cz, a, b, n) =>
  Array.from({ length: n }, (_, i) => [
    cx + a * Math.cos((i / n) * TAU),
    cz + b * Math.sin((i / n) * TAU),
  ]);

/** Nine oval steps of red granite, half-axes and middles as mapped; the lowest is the longest. */
function steps(out, count, n) {
  for (let k = 0; k < count; k++) {
    const t = count === 1 ? 0.6 : k / (count - 1);
    const y0 = TOP.y - 0.1 + (k / count) * 2.7,
      y1 = TOP.y + ((k + 1) / count) * 2.7;
    extrude(
      out,
      'granite',
      ellipse(1.5 - 0.7 * t, 14.8 - 9.4 * t, 33 - 11.1 * t, 51.9 - 17.4 * t, n),
      y0,
      y1,
      k % 2 ? C.step : C.stepB,
    );
  }
}

/** The shield: a shallow dome tilted up toward the ceremonial ramp, its lip and its dark underside. */
const TILT = (16 * Math.PI) / 180;
const HUB = [0.7, 13.9, -2];
const onShield = (x, v, h) => [
  HUB[0] + x,
  HUB[1] + v * Math.sin(TILT) + h * Math.cos(TILT),
  HUB[2] + v * Math.cos(TILT) - h * Math.sin(TILT),
];
const EDGE = 19.5,
  LIP = 17.9;
const cap = (r, R, rise, base) => {
  const S = (R * R + rise * rise) / (2 * rise);
  return base + Math.sqrt(S * S - r * r) - (S - rise);
};
const domeH = (r) => cap(r, EDGE, 4.6, 0);
const soffitH = (r) => cap(r, LIP, 3.9, -1.2);
function shield(out, n, rings, studs) {
  const P = (r, i, h) => onShield(r * Math.cos((i / n) * TAU), r * Math.sin((i / n) * TAU), h);
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < rings; k++) {
      const r0 = (EDGE * k) / rings,
        r1 = (EDGE * (k + 1)) / rings;
      const s0 = (LIP * k) / rings,
        s1 = (LIP * (k + 1)) / rings;
      const a = P(r0, i, domeH(r0)),
        b = P(r1, i, domeH(r1)),
        c = P(r1, i + 1, domeH(r1)),
        d = P(r0, i + 1, domeH(r0));
      if (k) tri(out, 'copper', a, d, c, C.dome);
      tri(out, 'copper', a, c, b, C.dome);
      const e = P(s0, i, soffitH(s0)),
        f = P(s1, i, soffitH(s1)),
        g = P(s1, i + 1, soffitH(s1)),
        j = P(s0, i + 1, soffitH(s0));
      if (k) tri(out, 'dark', e, g, j, C.soffit);
      tri(out, 'dark', e, f, g, C.soffit);
    }
    quad4(out, 'concrete', P(EDGE, i, 0), P(EDGE, i + 1, 0), P(LIP, i + 1, -1.2), P(LIP, i, -1.2), C.lip);
  }
  if (!studs) return;
  // Rows of small metal pyramids that hang from the underside and run from front to back.
  const { across, along } = studs;
  for (let x = -LIP + across; x < LIP; x += across) {
    const half = Math.sqrt(Math.max(0, (LIP - 0.7) ** 2 - x * x));
    const count = Math.floor((2 * half) / along);
    for (let k = 0; k < count; k++) {
      const v = -half + (k + 0.5) * ((2 * half) / count);
      const w = across * 0.32,
        l = ((2 * half) / count) * 0.5;
      const q = (dx, dv, drop) =>
        onShield(x + dx, v + dv, soffitH(Math.min(LIP, Math.hypot(x + dx, v + dv))) - drop);
      const p = [q(-w, -l, 0.04), q(w, -l, 0.04), q(w, l, 0.04), q(-w, l, 0.04)];
      const tip = q(0, 0, 0.62);
      for (let i = 0; i < 4; i++) tri(out, 'copper', p[i], p[(i + 1) % 4], tip, C.stud);
    }
  }
}

/** The cube under the shield: stacked metal grids with red between them. */
function cube(out, layers) {
  const x = 0.4,
    z = 1.2,
    y0 = 8.6,
    h = 4.6;
  abox(out, 'dark', [x - 1.6, y0, z - 1.6], [x + 1.6, y0 + h - 0.05, z + 1.6], C.red);
  for (let k = 0; k < layers; k++) {
    const y = y0 + 0.12 + (k / layers) * h;
    abox(
      out,
      'copper',
      [x - 1.78, y, z - 1.78],
      [x + 1.78, y + (h / layers) * 0.62, z + 1.78],
      C.steel,
    );
  }
}

/** The flag tower: a glass spiral that winds up and in, like the Samarra minaret, and a metal mast. */
const FLAG = [-38.8, 22];
const lerp = (table, t) => {
  let i = 0;
  while (i < table.length - 2 && t > table[i + 1][0]) i++;
  const [a, b] = [table[i], table[i + 1]];
  return a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0]);
};
const SPIRAL_Y = [[0, 6.3], [1, 12], [2, 16.3], [3.2, 20.1]];
const SPIRAL_R = [[0, 4.4], [1, 3.5], [2, 2.25], [3.2, 1.05]];
function flagTower(out, perTurn, base) {
  const turns = 3.2,
    n = Math.round(turns * perTurn);
  const start = (163 * Math.PI) / 180;
  const q = (t, y, inward = 0) =>
    at(FLAG, Math.max(0.5, lerp(SPIRAL_R, t) - inward), start - t * TAU, y);
  for (let i = 0; i < n; i++) {
    const s = (i / n) * turns,
      e = ((i + 1) / n) * turns;
    const ys = lerp(SPIRAL_Y, s),
      ye = lerp(SPIRAL_Y, e);
    const below = (t) => (t < 1 ? TOP.y - 0.2 : lerp(SPIRAL_Y, t - 1) - 0.4);
    const bs = Math.max(below(s) + 0.05, ys - 1.35),
      be = Math.max(below(e) + 0.05, ye - 1.35);
    quad4(out, 'copper', q(s, bs), q(s, ys), q(e, ye), q(e, be), C.band);
    quad4(out, 'glass', q(s, below(s)), q(s, bs), q(e, be), q(e, below(e)), C.green);
    quad4(out, 'copper', q(s, ys), q(s, ys, 1.5), q(e, ye, 1.5), q(e, ye), C.band);
  }
  const sides = Math.max(6, Math.min(12, perTurn));
  lathe(out, 'glass', FLAG, [[6, 0.75, 0.75], [20.1, 0.75, 0.75]], sides, C.green);
  lathe(out, 'copper', FLAG, [[20, 0.5, 0.5], [33.2, 0.46, 0.46]], sides, C.mast);
  if (base)
    extrude(out, 'concrete', ellipse(...FLAG, 7.3, 7.3, 40), 5.8, 6.6, C.parapet, {
      holes: [ellipse(...FLAG, 6.6, 6.6, 40)],
    });
}

/** The crescent canopy round the back of the platform on tapering columns, and the crescent pool. */
function crescents(out, n, columns, pool) {
  const from = Math.PI - 0.08,
    to = TAU + 0.05;
  const ring = (r0, r1, k) => {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = from + ((to - from) * i) / n;
      pts.push([k[0] + r1 * Math.cos(a), k[1] + r1 * Math.sin(a)]);
    }
    for (let i = n; i >= 0; i--) {
      const a = from + ((to - from) * i) / n;
      const r = typeof r0 === 'function' ? r0(a) : r0;
      pts.push([k[0] + r * Math.cos(a), k[1] + r * Math.sin(a)]);
    }
    return pts;
  };
  extrude(out, 'copper', ring(62.5, 75.5, [0, 0]), 8.4, 9.3, C.canopy, { bottom: true });
  for (let i = 0; i < columns; i++) {
    const a = from + 0.05 + ((to - from - 0.1) * i) / (columns - 1);
    const c = [73 * Math.cos(a), 73 * Math.sin(a)];
    lathe(out, 'concrete', c, [[5.7, 0.35, 0.35], [8.45, 1.5, 1.5]], 8, C.parapet, { capTop: false });
  }
  if (!pool) return;
  const inner = (a) => 40 + 14 * Math.abs(Math.cos(a)) ** 2;
  extrude(out, 'granite', ring((a) => inner(a) - 0.5, 55.5, [0, 0]), 5.8, 6.3, C.step, { top: true });
  extrude(out, 'glass', ring(inner, 55, [0, 0]), 6.2, 6.34, C.water);
}

/** Two long wedges of stone at the ends of the canopy, highest where they face the ramp. */
function wedges(out) {
  for (const ring of [
    [[51.5, 26.3], [48.8, 30.3], [67.1, 42], [70.4, 36.2]],
    [[-50.7, 30.9], [-53, 27.2], [-69.9, 36.5], [-66.4, 42.5]],
  ]) {
    const top = [9.1, 9.1, 7.2, 7.2];
    const p = ring.map(([x, z]) => [x, 5.7, z]),
      q = ring.map(([x, z], i) => [x, top[i], z]);
    const flip = ring[0][0] > 0;
    const f = (...c) => quad4(out, 'concrete', ...(flip ? c : c.reverse()), C.parapet);
    for (let i = 0; i < 4; i++) f(p[i], p[(i + 1) % 4], q[(i + 1) % 4], q[i]);
    f(...q);
  }
}

const finish = (build) => layered(outward(build), { over: ['dark', 'concrete', 'granite', 'copper', 'glass'], grade: 0 });

export const buildCloseup = finish((out) => {
  hill(out, 114, 5, true);
  skylights(out, 9);
  for (const r of RAMPS) ramp(out, r, 28, true);
  steps(out, 9, 72);
  shield(out, 72, 7, { across: 1.0, along: 1.05 });
  cube(out, 8);
  flagTower(out, 28, true);
  crescents(out, 64, 21, true);
  wedges(out);
});

export const buildStreet = finish((out) => {
  hill(out, 114, 1, true);
  skylights(out, 0);
  for (const r of RAMPS) ramp(out, r, 14, true);
  steps(out, 9, 36);
  shield(out, 48, 5, { across: 1.6, along: 2.1 });
  cube(out, 4);
  flagTower(out, 16, true);
  crescents(out, 32, 21, true);
  wedges(out);
});

export const buildDistrict = finish((out) => {
  hill(out, 114, 1, true);
  for (const r of RAMPS) ramp(out, r, 7, true);
  steps(out, 3, 24);
  shield(out, 28, 3, { across: 3.2, along: 5 });
  cube(out, 1);
  flagTower(out, 10, false);
  crescents(out, 18, 9, true);
  wedges(out);
});

export const buildSkyline = finish((out) => {
  hill(out, 38, 1, false);
  for (const r of RAMPS) ramp(out, r, 4, false);
  steps(out, 1, 16);
  shield(out, 18, 2);
  flagTower(out, 6, false);
  crescents(out, 10, 2, false);
  wedges(out);
});
