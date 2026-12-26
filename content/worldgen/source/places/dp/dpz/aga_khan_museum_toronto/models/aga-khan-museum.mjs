/**
 * Aga Khan Museum, Toronto. Plan and heights from the mapped outline and the open 1 m surface model
 * of 2023; folds, openings and roof notches solved together from six openly licensed photographs.
 * Local +Z faces the reflecting pools of the park (southwest), +X the tree garden (southeast).
 * y = 0 is the paving in front of the entrance.
 */
import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.88, metallic: 0 },
  seam: { slot: 'trim', graph: 'metal_standing_seam', roughness: 0.55, metallic: 0.2 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.15 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.92, metallic: 0 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22, metallic: 0.12 },
};

const stone = rgb('dcdcd7');
const stoneShade = rgb('c9c9c4');
const joint = rgb('b4b4af');
const zinc = rgb('babab3');
const zincLine = rgb('8f8f89');
const coping = rgb('74756f');
const roofGray = rgb('c6c5be');
const plantGray = rgb('a9aba8');
const soffit = rgb('4d4e4c');
const steel = rgb('8d9090');
const frame = rgb('5c6263');
const white = rgb('e6e8e5');
const paving = rgb('b9b8b1');
const lettering = rgb('2d2e2f');
const glassDark = ['3a4648', '435154', '323d40'].map((c) => rgb(c));
const glassGreen = ['6d8683', '7a938f', '617976'].map((c) => rgb(c));
const glassBlue = ['5d7378', '6a8287', '526669'].map((c) => rgb(c));
const lattice = ['7f9a94', '8aa49d', '738e88'].map((c) => rgb(c));

const [XL, XR, ZF, ZB] = [-29.27, 28.37, 42.24, -43.31]; // top edges of the canted walls
const RT = 13.14; // parapet
const FO = 6.74; // fold line
const RY = 12.8; // roof
const FOOT = -1.6;
const TI = 2; // fold line behind the top edge
const BO = 0.37; // foot of the wall in front of the fold line

/** Horizontal distance of the wall face behind its top edge at height y. */
const inset = (y) => (y <= FO ? TI - BO + (BO * Math.max(0, y)) / FO : (TI * (RT - y)) / (RT - FO));
/** The four walls: frame at inset q with u rising to the right for a viewer outside. */
const WALLS = {
  front: { at: (q) => facade([0, ZF - q], [1, 0]), ends: (q) => [XL + q, XR - q] },
  left: { at: (q) => facade([XL + q, 0], [0, 1]), ends: (q) => [ZB + q, ZF - q] },
  rear: { at: (q) => facade([0, ZB + q], [-1, 0]), ends: (q) => [-(XR - q), -(XL + q)] },
  right: { at: (q) => facade([XR - q, 0], [0, -1]), ends: (q) => [-(ZF - q), -(ZB + q)] },
};
const on = (W, u, y, d = 0) => W.at(inset(y)).P(u, y, d);
const deep = (W, u, y, q) => W.at(q).P(u, y, 0);

const COURSES = [
  ...Array.from({ length: 14 }, (_, i) => ((i + 1) * FO) / 15),
  ...Array.from({ length: 13 }, (_, i) => FO + ((i + 1) * (RT - FO)) / 14),
];
const box = (a, b, y0, y1, extra = {}) => ({ a0: a, b0: b, a1: a, b1: b, y0, y1, ...extra });

const OPEN = {
  front: [
    { a0: -15.77, b0: -7.96, a1: -18, b1: -5.91, y0: FO, y1: RT, kind: 'notch' },
    box(4.24, 12.22, 0, 9.43, { kind: 'entrance' }),
    box(17.27, 24.27, FO, 9.47, { q: 2.55, tones: glassBlue, bars: 6 }),
    box(17.27, 24.27, 0.02, 2.8, { q: 2.3, tones: glassDark, bars: 4 }),
  ],
  left: [
    box(-39.17, 8.77, 7.7, 8.55, { q: 2.7, tones: glassDark, bars: 34 }),
    box(16.45, 30.82, 7.7, 8.55, { q: 2.7, tones: glassDark, bars: 10 }),
    box(-32.04, -25.98, 0.02, 2.65, { q: 2.6, tones: glassGreen, bars: 6, fins: true }),
    box(-22.78, -16.9, 0.02, 2.65, { q: 2.6, tones: glassGreen, bars: 6, fins: true }),
    box(-13.48, -5.77, 0.02, 2.65, { q: 2.6, tones: glassGreen, bars: 8, fins: true }),
    box(5.62, 9.33, 0.02, 2.65, { q: 3.6, tones: glassDark, bars: 2 }),
    box(16.91, 31.05, 0.02, 2.62, { q: 2.6, tones: glassGreen, bars: 14, fins: true }),
    box(34.15, 35.1, 0.02, 2.62, { q: 2.05, kind: 'door' }),
  ],
  rear: [
    ...[
      [-12.89, -9.32, -7.29],
      [-3.7, -0.38, 1.75],
      [5.26, 8.56, 10.79],
    ].map(([k, v, p]) => ({ a0: -v, b0: -k - 0.4, a1: -p, b1: -k + 0.35, y0: 10.75, y1: RT, kind: 'scoop', top: 13.4, back: 2.9 })),
    box(20.31, 21.34, 7.67, 9.85, { q: 2.7, tones: glassDark, bars: 1 }),
    box(10.61, 18.25, 0.02, 2.67, { q: 5.2, kind: 'door' }),
    ...[-6.11, -3.55, -0.58, 2.15, 5.48, 8.57, 18.82].map((x) => box(-x - 0.2, -x + 0.2, 0.02, 2.63, { q: 2.3, tones: glassDark, bars: 1 })),
  ],
  right: [
    ...[
      [11.03, 7.56, 5.39],
      [1.77, -1.47, -3.67],
      [-7.32, -10.65, -13.15],
    ].map(([k, v, p]) => ({ a0: -k + 0.4, b0: -v, a1: -k - 0.35, b1: -p, y0: 10.75, y1: RT, kind: 'scoop', top: 15, back: 4.2 })),
    box(-38.17, -31.2, FO, 9.47, { q: 2.9, tones: glassDark, bars: 6 }),
    box(-38.17, -31.2, 0.02, 2.69, { q: 2.6, tones: glassDark, bars: 5 }),
    box(-20.84, -13.85, 0.02, 2.69, { q: 2.6, tones: glassDark, bars: 5 }),
  ],
};

const levels = {
  skyline: { simple: true },
  district: { bars: true },
  street: { bars: true, relief: true },
  closeup: { bars: true, relief: true, fine: true },
};

const lerp = (a, b, t) => a + (b - a) * t;
const side = (o, y, k) => {
  const t = Math.min(1, Math.max(0, (y - o.y0) / (o.y1 - o.y0)));
  return lerp(o[`${k}0`], o[`${k}1`], t);
};
const used = (L, o) => !(L.simple && o.y1 - o.y0 < 3 && Math.abs(o.b0 - o.a0) < 2);

/** Runs of wall between the openings at height y0..y1, as [u at y0, u at y1] pairs of edges. */
function solids(W, list, y0, y1) {
  const mid = (y0 + y1) / 2;
  const cut = list.filter((o) => o.y0 < mid && o.y1 > mid).sort((p, q) => p.a0 - q.a0);
  const [l0, r0] = W.ends(inset(y0));
  const [l1, r1] = W.ends(inset(y1));
  const edges = [[l0, l1]];
  for (const o of cut) edges.push([side(o, y0, 'a'), side(o, y1, 'a')], [side(o, y0, 'b'), side(o, y1, 'b')]);
  edges.push([r0, r1]);
  const runs = [];
  for (let i = 0; i < edges.length; i += 2) runs.push([edges[i], edges[i + 1]]);
  return runs;
}

const flat = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

function wall(out, L, W, list) {
  const shown = list.filter((o) => used(L, o));
  const levelsY = [...new Set([FOOT, 0, FO, RT, ...shown.flatMap((o) => [o.y0, o.y1])])].sort((a, b) => a - b);
  for (let i = 0; i + 1 < levelsY.length; i++) {
    const [y0, y1] = [levelsY[i], levelsY[i + 1]];
    if (y1 - y0 < 1e-6) continue;
    for (const [[a0, a1], [b0, b1]] of solids(W, shown, y0, y1))
      if (b0 - a0 > 1e-6 || b1 - a1 > 1e-6) quad4(out, 'stone', on(W, a0, y0), on(W, b0, y0), on(W, b1, y1), on(W, a1, y1), stone);
  }
  if (L.relief) {
    const h = L.fine ? 0.012 : 0.02;
    for (const y of [...COURSES, FO]) {
      const t = y === FO ? 0.035 : h;
      const [y0, y1] = [y - t, y + t];
      if (shown.some((o) => (o.y0 > y0 && o.y0 < y1) || (o.y1 > y0 && o.y1 < y1))) continue;
      for (const [[a0, a1], [b0, b1]] of solids(W, shown, y0, y1))
        quad4(out, 'stone', on(W, a0, y0, 0.03), on(W, b0, y0, 0.03), on(W, b1, y1, 0.03), on(W, a1, y1, 0.03), y === FO ? steel : joint);
    }
    if (L.fine) {
      const [l, r] = W.ends(TI);
      const n = Math.round((r - l) / 1.05);
      for (let i = 1; i < n; i++) {
        const u = l + ((r - l) * i) / n;
        for (const [lo, hi] of [
          [0, FO],
          [FO, RT],
        ]) {
          // the joint runs between the openings that cross it
          const cuts = shown.filter((o) => o.y0 < hi && o.y1 > lo && Math.min(o.a0, o.a1) < u + 0.03 && Math.max(o.b0, o.b1) > u - 0.03).sort((p, q) => p.y0 - q.y0);
          let y = lo + 0.02;
          for (const o of [...cuts, { y0: hi, y1: hi }]) {
            if (o.y0 - y > 0.3) quad4(out, 'stone', on(W, u - 0.012, y, 0.03), on(W, u + 0.012, y, 0.03), on(W, u + 0.012, o.y0 - 0.02, 0.03), on(W, u - 0.012, o.y0 - 0.02, 0.03), joint);
            y = Math.max(y, o.y1 + 0.02);
          }
        }
      }
    }
  }
  // parapet with dark coping, between the notches
  for (const [[, a], [, b]] of solids(W, shown, RT - 0.01, RT)) {
    const k = 0.42;
    const [l, r] = W.ends(0);
    const ca = a - l < 1e-3 ? k : 0;
    const cb = r - b < 1e-3 ? k : 0;
    quad4(out, 'metal', deep(W, a, RT, 0), deep(W, b, RT, 0), deep(W, b - cb, RT, k), deep(W, a + ca, RT, k), coping);
    quad4(out, 'metal', deep(W, b - cb, RY, k), deep(W, a + ca, RY, k), deep(W, a + ca, RT, k), deep(W, b - cb, RT, k), stoneShade);
  }
  for (const o of shown) {
    if (o.kind === 'notch') notch(out, L, W, o);
    else if (o.kind === 'scoop') scoop(out, L, W, o);
    else if (o.kind === 'entrance') entrance(out, L, W, o);
    else recess(out, L, W, o);
  }
}

/** Splayless reveal between the canted wall face and an upright plane at inset q. */
function reveal(out, W, o, q, colors) {
  const [a, b] = [o.a0, o.b0];
  const cuts = [o.y0, ...(o.y0 < FO && o.y1 > FO ? [FO] : []), o.y1];
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [y0, y1] = [cuts[i], cuts[i + 1]];
    quad4(out, 'stone', on(W, a, y0), deep(W, a, y0, q), deep(W, a, y1, q), on(W, a, y1), colors.jamb);
    quad4(out, 'stone', deep(W, b, y0, q), on(W, b, y0), on(W, b, y1), deep(W, b, y1, q), colors.jamb);
  }
  quad4(out, 'metal', deep(W, a, o.y1, q), deep(W, b, o.y1, q), on(W, b, o.y1), on(W, a, o.y1), colors.head);
  quad4(out, o.y0 < 0.1 ? 'paving' : 'stone', on(W, a, o.y0), on(W, b, o.y0), deep(W, b, o.y0, q), deep(W, a, o.y0, q), o.y0 < 0.1 ? paving : colors.jamb);
}

function recess(out, L, W, o) {
  const F = W.at(o.q);
  reveal(out, W, o, o.q, { jamb: stoneShade, head: o.kind === 'door' ? soffit : stoneShade });
  if (o.kind === 'door') {
    flat(out, 'metal', F, o.a0, o.b0, o.y0, o.y1, 0, o.b0 - o.a0 > 3 ? frame : steel);
    if (L.relief && o.b0 - o.a0 > 3)
      for (const t of [0.22, 0.5, 0.78]) {
        const u = lerp(o.a0, o.b0, t);
        flat(out, 'metal', F, u - 0.9, u + 0.9, o.y0, o.y0 + 2.2, 0.04, steel);
      }
    return;
  }
  const n = L.relief ? Math.min(o.bars, L.fine ? 99 : 17) : 1;
  const w = (o.b0 - o.a0) / n;
  for (let i = 0; i < n; i++) flat(out, 'glass', F, o.a0 + i * w, o.a0 + (i + 1) * w, o.y0, o.y1, 0, o.tones[(i * 5 + ((i * i) % 7)) % 3]);
  if (!L.bars) return;
  const m = L.relief ? n : Math.min(4, o.bars);
  for (let i = 1; i < m; i++) {
    const u = lerp(o.a0, o.b0, i / m);
    if (L.fine) fbox(out, 'metal', F, u - 0.03, u + 0.03, o.y0, o.y1, 0, o.fins ? 0.35 : 0.1, o.fins ? steel : frame, { bottom: false });
    else flat(out, 'metal', F, u - 0.05, u + 0.05, o.y0, o.y1, 0.05, o.fins ? steel : frame);
  }
}

/** Deep two-storey porch with its glass wall and the thin flat canopy. */
function entrance(out, L, W, o) {
  const q = 9.5;
  const F = W.at(q);
  const [a, b] = [o.a0, o.b0];
  reveal(out, W, o, q, { jamb: stoneShade, head: soffit });
  const split = 3.45;
  const n = L.relief ? 4 : 1;
  const w = (b - a) / n;
  for (let i = 0; i < n; i++) {
    flat(out, 'glass', F, a + i * w, a + (i + 1) * w, 0, split, 0, glassDark[(i * 2) % 3]);
    flat(out, 'glass', F, a + i * w, a + (i + 1) * w, split, 6.5, 0, glassDark[(i + 1) % 3]);
    flat(out, 'glass', F, a + i * w, a + (i + 1) * w, 6.5, o.y1, 0, glassDark[(i * 2 + 1) % 3]);
  }
  if (L.bars) {
    for (let i = 1; i < 4; i++) {
      const u = lerp(a, b, i / 4);
      if (L.fine) fbox(out, 'metal', F, u - 0.05, u + 0.05, 0, o.y1, 0, 0.18, frame, { bottom: false });
      else flat(out, 'metal', F, u - 0.06, u + 0.06, 0, o.y1, 0.06, frame);
    }
    flat(out, 'metal', F, a, b, 6.44, 6.56, 0.21, frame);
  }
  if (L.relief)
    for (const t of [0.32, 0.41, 0.59, 0.68]) {
      const u = lerp(a, b, t);
      flat(out, 'metal', F, u - 0.03, u + 0.03, 0.05, 2.5, 0.22, steel);
      flat(out, 'metal', F, u - 0.45, u + 0.45, 2.5, 2.58, 0.22, steel);
    }
  // canopy, thin at its free edges
  const G = facade([0, ZF + 3.3], [1, 0]);
  const back = ZF - q - (ZF + 3.3);
  const edge = 0.45;
  const y = 3.85;
  const p = (u, h, d) => G.P(u, h, d);
  quad4(out, 'metal', p(a, y, 0), p(b, y, 0), p(b, y, back), p(a, y, back), steel);
  quad4(out, 'metal', p(a, y - 0.12, 0), p(b, y - 0.12, 0), p(b, y, 0), p(a, y, 0), steel);
  quad4(out, 'metal', p(a + edge, y - 0.4, -1.6), p(b - edge, y - 0.4, -1.6), p(b, y - 0.12, 0), p(a, y - 0.12, 0), soffit);
  quad4(out, 'metal', p(a + edge, y - 0.4, back), p(b - edge, y - 0.4, back), p(b - edge, y - 0.4, -1.6), p(a + edge, y - 0.4, -1.6), soffit);
  const s = -4.9; // where the free ends meet the wall
  for (const [u, v, sign] of [
    [a, a + edge, -1],
    [b, b - edge, 1],
  ]) {
    const A = p(u, y - 0.12, s);
    const B = p(u, y - 0.12, 0);
    const C = p(u, y, 0);
    const D = p(u, y, s);
    if (sign > 0) quad4(out, 'metal', B, A, D, C, steel);
    else quad4(out, 'metal', A, B, C, D, steel);
    const E = p(v, y - 0.4, back);
    const G2 = p(v, y - 0.4, -1.6);
    const H = p(u, y - 0.12, back);
    if (sign > 0) quad4(out, 'metal', E, H, B, G2, soffit);
    else quad4(out, 'metal', H, E, G2, B, soffit);
  }
}

// hexagon over the auditorium: centre, sides of the top and of the foot on the roof
const CAP = { x: -12.35, z: 22.7, top: 6.2, foot: 11.7 };
const HALF = Math.sqrt(3) / 2;
const CAP_FRONT = CAP.z + CAP.foot * HALF;

/** Wedge cut in the upper wall in front of the auditorium, lined with sheet metal. */
function notch(out, L, W, o) {
  const q0 = ZF - CAP_FRONT;
  const at = (k, y, q) => deep(W, side(o, y, k), y, q);
  const yb = 11; // lower edge of the flared skirt
  const qb = ZF - 37.1;
  const qf = ZF - 39.95;
  // side cheeks: upright sheets that follow the slanted edges of the cut
  for (const k of ['a', 'b']) {
    const pts = [at(k, FO, TI), at(k, RT, 0), at(k, RT, q0), at(k, yb, q0), at(k, FO, qf)];
    const v = k === 'a' ? [pts[0], pts[4], pts[3], pts[2], pts[1]] : pts;
    for (let i = 1; i + 1 < v.length; i++) tri(out, 'seam', v[0], v[i], v[i + 1], zinc);
    curb(out, k, q0, (y, q, d) => deep(W, side(o, y, k) + d, y, q));
  }
  const row = (y0, q0_, y1, q1, slot, color) => quad4(out, slot, at('a', y0, q0_), at('b', y0, q0_), at('b', y1, q1), at('a', y1, q1), color);
  row(yb, qb, RT - 0.02, q0, 'seam', zinc);
  row(yb - 0.4, qb + 0.35, yb, qb + 0.35, 'metal', soffit);
  row(yb, qb + 0.35, yb, qb, 'metal', soffit);
  row(FO, qf, yb - 0.4, qb + 0.3, 'seam', zinc);
  row(FO, TI, FO, qf, 'metal', coping);
  if (L.relief) {
    row(yb - 0.03, qb - 0.05, yb + 0.12, qb - 0.02 + 0.2, 'metal', zincLine);
    for (let i = 1; i < 6; i++) {
      const u = (y) => lerp(side(o, y, 'a'), side(o, y, 'b'), i / 6);
      const s = (y0, a0, y1, a1) => quad4(out, 'metal', deep(W, u(y0) - 0.02, y0, a0 - 0.035), deep(W, u(y0) + 0.02, y0, a0 - 0.035), deep(W, u(y1) + 0.02, y1, a1 - 0.035), deep(W, u(y1) - 0.02, y1, a1 - 0.035), zincLine);
      s(FO + 0.05, qf, yb - 0.45, qb + 0.3);
      const skirt = (y) => lerp(qb, q0, (y - yb) / (RT - 0.02 - yb));
      s(yb + 0.15, skirt(yb + 0.15), RT - 0.1, skirt(RT - 0.1));
    }
  }
}

/** Upstand between a cut in the parapet and the roof, seen from the roof; at(y, q, d) is its corner. */
function curb(out, k, q, at) {
  const d = k === 'a' ? -0.03 : 0.03;
  const v = [at(RT, 0.42, d), at(RT, q, d), at(RY - 0.02, q, d), at(RY - 0.02, 0.42, d)];
  quad4(out, 'metal', ...(k === 'a' ? v : [v[3], v[2], v[1], v[0]]), stoneShade);
}

/** North-light notch in the parapet: a sheet-metal slope that climbs from the cut to a raised light. */
function scoop(out, L, W, o) {
  const s0 = inset(o.y0);
  const slope = (y) => s0 + ((o.back - s0) * (y - o.y0)) / (o.top - o.y0);
  const P = (k, y, q) => deep(W, side(o, y, k), y, q);
  quad4(out, 'seam', P('a', o.y0, s0), P('b', o.y0, s0), P('b', RT, slope(RT)), P('a', RT, slope(RT)), zinc);
  quad4(out, 'seam', P('a', RT, slope(RT)), P('b', RT, slope(RT)), P('b', o.top, slope(o.top)), P('a', o.top, slope(o.top)), zinc);
  for (const k of ['a', 'b']) {
    const v = [P(k, o.y0, s0), P(k, RT, slope(RT)), P(k, RT, 0)];
    tri(out, 'stone', ...(k === 'a' ? v : [v[2], v[1], v[0]]), stoneShade);
    if (o.top < 14) {
      curb(out, k, o.back, (y, q, d) => deep(W, side(o, y, k) + d, y, q));
      continue;
    }
    // raised part over the roof, seen from the side
    const r = [P(k, RY - 0.05, slope(RY)), P(k, o.top, slope(o.top)), P(k, RY - 0.05, o.back + 1.3)];
    tri(out, 'metal', ...(k === 'a' ? [r[0], r[1], r[2]] : [r[2], r[1], r[0]]), zinc);
    curb(out, k, slope(RY), (y, q, d) => deep(W, side(o, y, k) + d, y, q));
  }
  if (o.top < 14) return;
  quad4(out, 'glass', P('b', RY - 0.05, o.back + 1.3), P('a', RY - 0.05, o.back + 1.3), P('a', o.top, o.back), P('b', o.top, o.back), glassBlue[1]);
}

/** Folded hexagonal cap over the auditorium. */
function cap(out, L) {
  const { x, z } = CAP;
  // corners from the front left, counterclockwise seen from above
  const hex = (r, y) => [4, 5, 0, 1, 2, 3].map((k) => [x + r * Math.cos((k * Math.PI) / 3), y, z - r * Math.sin((k * Math.PI) / 3)]);
  const top = hex(CAP.top, 19.25);
  const low = hex(CAP.foot, RY - 0.05);
  const apex = [x, 19.95, z];
  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6;
    const [a, b, c, d] = [low[i], low[j], top[j], top[i]];
    quad4(out, 'seam', a, b, c, d, zinc);
    tri(out, 'seam', d, c, apex, zinc);
    if (!L.relief) continue;
    const F = wallFace([a[0], a[2]], [b[0], b[2]]);
    const o = (p) => [p[0] + F.normal[0] * 0.03, p[1] + 0.025, p[2] + F.normal[1] * 0.03];
    const mix = (p, q, r) => [lerp(p[0], q[0], r), lerp(p[1], q[1], r), lerp(p[2], q[2], r)];
    const n = 6;
    for (let r = 1; r < n; r++) {
      const [g, h] = [r / n - 0.0025, r / n + 0.0025];
      quad4(out, 'metal', o(mix(a, b, g)), o(mix(a, b, h)), o(mix(d, c, h)), o(mix(d, c, g)), zincLine);
    }
    quad4(out, 'metal', o(mix(a, d, 0.555)), o(mix(b, c, 0.555)), o(mix(b, c, 0.565)), o(mix(a, d, 0.565)), zincLine);
  }
}

const COURT = { x0: -9.9, x1: 5.4, z0: -13.7, z1: 1.6, rim: [-14, 9, -17.3, 6], top: 13.7, floor: 0.15 };
const PLANT = [-17, 14.2, -40.41, -21.7];
const STAIR = [17.3, 24.5, 29.5, 37.3];

/** Roof deck in cells around the court, the notch and the raised lights. */
function roofDeck(out, L) {
  const [x0, x1, z0, z1] = [XL + 0.42, XR - 0.42, ZB + 0.42, ZF - 0.42];
  const holes = [
    [COURT.x0, COURT.x1, COURT.z0, COURT.z1],
    [-18, -5.91, CAP_FRONT, z1],
  ];
  for (const o of OPEN.right) if (o.kind === 'scoop') holes.push([XR - 2.42, x1, -o.b1, -o.a1]);
  for (const o of OPEN.rear) if (o.kind === 'scoop') holes.push([-o.b1, -o.a1, z0, PLANT[2]]);
  const xs = [...new Set([x0, x1, ...holes.flatMap((h) => [h[0], h[1]])])].sort((a, b) => a - b);
  const zs = [...new Set([z0, z1, ...holes.flatMap((h) => [h[2], h[3]])])].sort((a, b) => a - b);
  for (let j = 0; j + 1 < zs.length; j++) {
    const mz = (zs[j] + zs[j + 1]) / 2;
    let from = null;
    for (let i = 0; i < xs.length; i++) {
      const open = i + 1 < xs.length && !holes.some((h) => (xs[i] + xs[i + 1]) / 2 > h[0] && (xs[i] + xs[i + 1]) / 2 < h[1] && mz > h[2] && mz < h[3]);
      if (open && from === null) from = xs[i];
      if (!open && from !== null) {
        quad4(out, 'roof', [from, RY, zs[j + 1]], [xs[i], RY, zs[j + 1]], [xs[i], RY, zs[j]], [from, RY, zs[j]], roofGray);
        from = null;
      }
    }
  }
}

/** Four upright walls round a rectangle, facing out. */
const ringWalls = ([x0, x1, z0, z1]) => [
  wallFace([x0, z1], [x1, z1]),
  wallFace([x1, z1], [x1, z0]),
  wallFace([x1, z0], [x0, z0]),
  wallFace([x0, z0], [x0, z1]),
];
const lid = (out, slot, [x0, x1, z0, z1], y, color) => quad4(out, slot, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color);

/** Open court: raised curb on the roof, patterned glass on four sides and the stone floor. */
function court(out, L) {
  const { x0, x1, z0, z1, rim, top, floor } = COURT;
  for (const F of ringWalls(rim)) flat(out, 'metal', F, 0, F.length, RY - 0.05, top, 0, plantGray);
  lid(out, 'roof', [rim[0], x0, rim[2], rim[3]], top, roofGray);
  lid(out, 'roof', [x1, rim[1], rim[2], rim[3]], top, roofGray);
  lid(out, 'roof', [x0, x1, rim[2], z0], top, roofGray);
  lid(out, 'roof', [x0, x1, z1, rim[3]], top, roofGray);
  lid(out, 'paving', [x0, x1, z0, z1], floor, rgb('cfccc2'));
  const inner = [
    wallFace([x0, z0], [x1, z0]),
    wallFace([x1, z0], [x1, z1]),
    wallFace([x1, z1], [x0, z1]),
    wallFace([x0, z1], [x0, z0]),
  ];
  const rows = [floor, 3.7, 5.6, 7.5, 9.4, 11.3, 13.2];
  const n = 9;
  for (const F of inner) {
    flat(out, 'metal', F, 0, F.length, 13.2, top, 0, white);
    if (!L.relief) {
      flat(out, 'glass', F, 0, F.length, floor, 3.7, 0, glassDark[1]);
      flat(out, 'glass', F, 0, F.length, 3.7, 13.2, 0, lattice[0]);
    } else
      for (let j = 0; j + 1 < rows.length; j++)
        for (let i = 0; i < n; i++)
          flat(out, 'glass', F, (F.length * i) / n, (F.length * (i + 1)) / n, rows[j], rows[j + 1], 0, j === 0 ? glassDark[(i * 2) % 3] : lattice[(i * 2 + j * 5) % 3]);
    if (!L.bars) continue;
    const step = L.relief ? 1 : 3;
    for (let i = step; i < n; i += step) flat(out, 'metal', F, (F.length * i) / n - 0.05, (F.length * i) / n + 0.05, floor, 13.2, 0.05, white);
    for (let j = 1; j + 1 < rows.length; j++) if (L.relief || j === 1) flat(out, 'metal', F, 0.05, F.length - 0.05, rows[j] - 0.05, rows[j] + 0.05, 0.08, white);
  }
  if (!L.fine) return;
  // dark star points of the paving
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 5; j++) {
      const cx = lerp(x0, x1, (i + 0.5) / 5);
      const cz = lerp(z0, z1, (j + 0.5) / 5);
      for (const [dx, dz] of [
        [1, 0],
        [0, 1],
        [-1, 0],
        [0, -1],
      ]) {
        const y = floor + 0.03;
        tri(out, 'paving', [cx + dx * 0.75, y, cz + dz * 0.75], [cx + dx * 0.3 + dz * 0.3, y, cz + dz * 0.3 - dx * 0.3], [cx + dx * 0.3 - dz * 0.3, y, cz + dz * 0.3 + dx * 0.3], rgb('55524f'));
      }
    }
}

/** Plant enclosure, glazed stair head and the small hexagonal skylight. */
function roofBoxes(out, L) {
  const [x0, x1, z0, z1] = PLANT;
  for (const F of ringWalls(PLANT)) flat(out, 'metal', F, 0, F.length, F.normal[1] < -0.5 ? 10.7 : RY - 0.05, 15.35, 0, plantGray);
  if (L.simple) lid(out, 'roof', PLANT, 15.35, roofGray);
  else {
    const k = 1.6;
    const deck = [x0 + k, x1 - k, z0 + k, z1 - k];
    lid(out, 'metal', [x0, deck[0], z0, z1], 15.35, plantGray);
    lid(out, 'metal', [deck[1], x1, z0, z1], 15.35, plantGray);
    lid(out, 'metal', [deck[0], deck[1], z0, deck[2]], 15.35, plantGray);
    lid(out, 'metal', [deck[0], deck[1], deck[3], z1], 15.35, plantGray);
    lid(out, 'roof', deck, 14.7, roofGray);
    const [a, b, c, d] = deck;
    for (const F of [wallFace([a, c], [b, c]), wallFace([b, c], [b, d]), wallFace([b, d], [a, d]), wallFace([a, d], [a, c])]) flat(out, 'metal', F, 0, F.length, 14.7, 15.35, 0, plantGray);
  }
  for (const F of ringWalls(STAIR)) {
    flat(out, 'glass', F, 0, F.length, RY - 0.05, 15.1, 0, rgb('8fa3a2'));
    flat(out, 'metal', F, 0, F.length, 15.1, 15.4, 0, frame);
    if (L.relief) for (const t of [1 / 3, 2 / 3]) flat(out, 'metal', F, F.length * t - 0.04, F.length * t + 0.04, RY, 15.1, 0.04, frame);
  }
  lid(out, 'roof', STAIR, 15.4, roofGray);
  const ring = (r, y) => Array.from({ length: 6 }, (_, i) => [-2.2 + r * Math.cos((i * Math.PI) / 3), y, 11.2 + r * Math.sin((i * Math.PI) / 3)]);
  const [p, q] = [ring(3, RY - 0.05), ring(1.3, 14.15)];
  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6;
    quad4(out, 'seam', p[j], p[i], q[i], q[j], zinc);
    tri(out, 'glass', q[j], q[i], [-2.2, 14.25, 11.2], glassBlue[2]);
  }
}

// strokes of the letters on a 4 x 6 grid
const FONT = {
  A: [[0, 0, 2, 6], [2, 6, 4, 0], [1, 2, 3, 2]],
  G: [[4, 5, 3, 6], [3, 6, 1, 6], [1, 6, 0, 4], [0, 4, 0, 2], [0, 2, 1, 0], [1, 0, 4, 0], [4, 0, 4, 2.6], [4, 2.6, 2.6, 2.6]],
  K: [[0, 0, 0, 6], [0, 2.4, 4, 6], [1.4, 3.6, 4, 0]],
  H: [[0, 0, 0, 6], [4, 0, 4, 6], [0, 3, 4, 3]],
  N: [[0, 0, 0, 6], [0, 6, 4, 0], [4, 0, 4, 6]],
  M: [[0, 0, 0, 6], [0, 6, 2, 1], [2, 1, 4, 6], [4, 6, 4, 0]],
  U: [[0, 6, 0, 1], [0, 1, 1, 0], [1, 0, 3, 0], [3, 0, 4, 1], [4, 1, 4, 6]],
  S: [[4, 5, 3, 6], [3, 6, 1, 6], [1, 6, 0, 4.6], [0, 4.6, 4, 1.6], [4, 1.6, 3, 0], [3, 0, 0, 0.6]],
  E: [[0, 0, 0, 6], [0, 6, 4, 6], [0, 3, 3, 3], [0, 0, 4, 0]],
  '\u00c9': [[0, 0, 0, 6], [0, 6, 4, 6], [0, 3, 3, 3], [0, 0, 4, 0], [1.6, 7, 3, 8.2]],
  '|': [[2, -1, 2, 7]],
};

function sign(out) {
  const text = 'AGA KHAN MUSEUM | MUS\u00c9E AGA KHAN';
  const [u0, u1] = [-5.6, 1.6];
  const step = (u1 - u0) / text.length;
  const y0 = 2.35;
  const h = 0.34;
  const W = WALLS.front;
  const P = (u, y) => on(W, u, y, 0.06);
  [...text].forEach((ch, i) => {
    for (const [ax, ay, bx, by] of FONT[ch] ?? []) {
      const s = (step * 0.72) / 4;
      const a = [u0 + i * step + ax * s, y0 + (ay / 6) * h];
      const b = [u0 + i * step + bx * s, y0 + (by / 6) * h];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const [nx, ny] = [(-(b[1] - a[1]) / l) * 0.02, ((b[0] - a[0]) / l) * 0.02];
      quad4(out, 'metal', P(a[0] - nx, a[1] - ny), P(b[0] - nx, b[1] - ny), P(b[0] + nx, b[1] + ny), P(a[0] + nx, a[1] + ny), lettering);
    }
  });
}

function build(out, level) {
  const L = levels[level];
  for (const [name, W] of Object.entries(WALLS)) wall(out, L, W, OPEN[name]);
  roofDeck(out, L);
  cap(out, L);
  court(out, L);
  roofBoxes(out, L);
  if (L.relief) sign(out);
}

export const buildSkyline = (out) => build(out, 'skyline');
export const buildDistrict = (out) => build(out, 'district');
export const buildStreet = (out) => build(out, 'street');
export const buildCloseup = (out) => build(out, 'closeup');
