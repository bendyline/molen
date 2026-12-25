/**
 * Wat Arun Ratchawararam, the Temple of Dawn, on the west bank of the Chao Phraya: the great central
 * prang on its stepped terraces with four steep flights, four corner prangs and four mondops on one
 * platform, all set with broken porcelain; the two small halls before them, the salas on the
 * riverside, the hall and the mondop of the Footprint with their four chedis behind, and to the north
 * the ordination hall in its cloister with the gate of the two giants.
 *
 * Frame (footprint.json): the middle of the central prang is the origin, +Z runs to the river (east by
 * north) and +X along the bank to the north. The court lies at Y = 0.3. Plans are the mapped ones;
 * heights are measured in photographs against them (see reference-observations.json). One recipe draws
 * four levels: 0 skyline, 1 district, 2 street, 3 closeup. The parts are in thai.mjs.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade, fbox, lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { PLANS, bearers, flight, needle, parapet, peristyle, podium, roofLength, skirt, slope, stack, tier, walls } from './thai.mjs';

export const surfaces = {
  porcelain: { slot: 'wall', graph: 'tile_mosaic', roughness: 0.62 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.6 },
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.5, metallic: 0.3 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.85 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
};

const CREAM = rgb('e2ddcf'),
  PALE = rgb('ece8dd'),
  GREY = rgb('a9aba0'),
  SAGE = rgb('9dab9b'),
  OCHRE = rgb('bca878'),
  RUST = rgb('8d4a38'),
  BLUE = rgb('7f97a0'),
  DEEP = rgb('55584f'),
  WHITE = rgb('eeebe3'),
  OLD = rgb('cdc8ba'),
  GOLD = rgb('c99b3d'),
  GILT = rgb('b59a45'),
  MOSS = rgb('5f6d4a'),
  PAVE = rgb('a39d92'),
  PAVE2 = rgb('b1aa9d'),
  GLASS = rgb('24463e'),
  IRON = rgb('7a2a2b');
const tones = {
  base: CREAM,
  edge: GREY,
  dado: (i) => [PALE, SAGE, CREAM, OCHRE][(i * 3) % 4],
  stripe: SAGE,
  crown: PALE,
};
const plain = { ...tones, dado: () => GREY };

const look = {
  border: rgb('4c7a52'),
  field: rgb('bb6436'),
  flat: rgb('ad6a3a'),
  trim: rgb('eae6db'),
  trimSlot: 'plaster',
  soffit: rgb('8a4231'),
  barge: rgb('c79a45'),
  bargeSlot: 'gold',
  pediment: rgb('9b6b2a'),
  relief: rgb('d0a54c'),
  pedimentSlot: 'gold',
  wall: rgb('ebe7dd'),
  shutter: rgb('3d3a2c'),
  frame: rgb('c09848'),
  frameSlot: 'gold',
  base: rgb('d6d1c4'),
};
const whiteRoof = { ...look, flat: undefined, border: rgb('e9e6de'), field: rgb('dcd8cd'), pediment: rgb('dedacf'), barge: WHITE, bargeSlot: 'plaster' };

const GROUND = -1.5,
  FLOOR = 0.3,
  DECK = 2.3,
  HEART = [0.2, 0];

// ---------------------------------------------------------------------------------- the great prang

/** Body of a prang: ribbed tiers between cornices, narrowing to the ribbed cap and the trident. */
function shaft(out, at, y, Y, w, top, count, d, plan) {
  const rows = [[y, w, CREAM]],
    h = Y - y,
    body = h * 0.86;
  const width = (t) => w + (top - w) * Math.pow(t, 1.35);
  const n = d === 0 ? 1 : d === 1 ? 2 : d === 2 ? Math.max(2, count - 1) : count;
  for (let i = 0; i < n; i++) {
    const lo = y + (body * i) / n,
      hi = y + (body * (i + 1)) / n,
      W = width((i + 1) / n);
    if (d < 2) rows.push([hi, W, i % 2 ? PALE : CREAM]);
    else
      if (d === 2) rows.push([lo + (hi - lo) * 0.78, W, (k) => (k % 3 === 1 ? OCHRE : CREAM)], [hi, W * 1.05, PALE]);
      else rows.push([lo + (hi - lo) * 0.76, W * 0.97, (k) => (k % 3 === 1 ? OCHRE : k % 2 ? CREAM : PALE)], [lo + (hi - lo) * 0.82, W * 1.07, GREY], [hi, W * 1.03, PALE]);
  }
  rows.push([y + h * 0.95, top * 0.72, PALE], [Y, top * 0.2, OLD]);
  stack(out, 'porcelain', at, plan, rows, { cap: d > 0 });
}

/** The gilded trident of many arms over a prang. */
function trident(out, [x, z], y, Y, d) {
  const h = Y - y;
  if (d < 3) {
    lathe(out, 'gold', [x, z], [[y, h * 0.09, h * 0.09], [Y, 0, 0]], 3, GOLD, { capTop: false });
    return;
  }
  lathe(out, 'gold', [x, z], [[y, h * 0.05, h * 0.05], [y + h * 0.76, h * 0.035, h * 0.035], [y + h * 0.82, h * 0.1, h * 0.1], [y + h * 0.88, h * 0.05, h * 0.05], [Y, 0, 0]], 5, GOLD, { capTop: false });
  for (const [b, reach, up] of [[0.12, 0.27, 0.2], [0.3, 0.21, 0.17], [0.48, 0.12, 0.16]])
    for (let q = 0; q < 4; q++) {
      const c = [[1, 0], [0, 1], [-1, 0], [0, -1]][q],
        s = [-c[1], c[0]];
      const p = (r, yy, t) => [x + c[0] * r * h + s[0] * t * h, y + yy * h, z + c[1] * r * h + s[1] * t * h];
      const k = 0.022;
      for (const f of [1, -1]) {
        const lower = [p(0.03, b, 0), p(reach * 0.7, b + 0.03, f * k), p(reach, b + up, 0)],
          upper = [p(0.03, b + 0.07, 0), p(reach * 0.62, b + 0.1, f * k), p(reach, b + up, 0)];
        const fine = (a, bb, cc) => tri(out, 'gold', ...(f < 0 ? [a, bb, cc] : [a, cc, bb]), GOLD);
        fine(lower[0], lower[1], upper[0]);
        fine(upper[0], lower[1], upper[1]);
        fine(lower[1], lower[2], upper[1]);
      }
    }
}

const SIDES = [
  [[1, 0], [0, 1]],
  [[0, -1], [1, 0]],
  [[-1, 0], [0, -1]],
  [[0, 1], [-1, 0]],
].map(([along, normal]) => ({ along, normal }));
/** The frame of a side of something centred at `at`, its wall line r out from the middle. */
const sideOf = (at, k, r) => facade([at[0] + SIDES[k].normal[0] * r, at[1] + SIDES[k].normal[1] * r], SIDES[k].along);

/** A porch on one side of a prang's chamber: pilasters, a dark niche with its rider, two gables. */
function niche(out, F, half, y, Y, depth, d, mount) {
  const h = Y - y;
  if (d === 0) return;
  const top = y + h * 0.66;
  fbox(out, 'porcelain', F, -half, half, y, top, -0.6, depth, CREAM);
  const gable = (w, y0, y1, D) => {
    const [l, r, t] = [F.P(-w, y0, D), F.P(w, y0, D), F.P(0, y1, D)],
      [L, R, T] = [F.P(-w, y0, -0.4), F.P(w, y0, -0.4), F.P(0, y1, -0.4)];
    tri(out, 'porcelain', l, r, t, OCHRE);
    quad4(out, 'porcelain', r, R, T, t, SAGE);
    quad4(out, 'porcelain', L, l, t, T, SAGE);
  };
  gable(half * 1.14, top, y + h * 0.9, depth + 0.1);
  if (d > 2) gable(half * 0.8, top + h * 0.12, Y, depth - half * 0.18);
  const pane = (a, b, lo, hi, D, c) => quad4(out, 'wood', F.P(a, lo, D), F.P(b, lo, D), F.P(b, hi, D), F.P(a, hi, D), c);
  pane(-half * 0.44, half * 0.44, y + h * 0.17, y + h * 0.6, depth + (d === 3 ? 0.05 : 0.12), rgb('2b2a28'));
  if (d < 3) return;
  for (const s of [-1, 1]) fbox(out, 'porcelain', F, s * half * 0.62 - half * 0.13, s * half * 0.62 + half * 0.13, y + h * 0.1, top, depth, depth + half * 0.14, PALE);
  fbox(out, 'porcelain', F, -half * 1.08, half * 1.08, top - h * 0.05, top, depth, depth + half * 0.18, SAGE);
  // The rider in the niche, on a horse or on three elephant heads.
  const m = half * 0.24;
  const block = (u0, u1, lo, hi, a, b, c) => fbox(out, 'porcelain', F, u0, u1, lo, hi, a, b, c);
  if (mount === 'elephant') {
    for (const s of [-1, 0, 1]) {
      block(s * m * 1.6 - m * 0.62, s * m * 1.6 + m * 0.62, y + h * 0.1, y + h * 0.24, depth, depth + m * 2.4, WHITE);
      block(s * m * 1.6 - m * 0.22, s * m * 1.6 + m * 0.22, y - h * 0.03, y + h * 0.12, depth, depth + m * 2.7, PALE);
    }
  } else {
    block(-m * 0.6, m * 0.6, y + h * 0.18, y + h * 0.33, depth, depth + m * 2, WHITE);
    block(-m * 0.32, m * 0.32, y + h * 0.3, y + h * 0.42, depth, depth + m * 2.6, WHITE);
  }
  block(-m * 0.5, m * 0.5, y + h * 0.26, y + h * 0.44, depth, depth + m * 1.2, SAGE);
  tri(out, 'porcelain', F.P(-m * 0.36, y + h * 0.44, depth + m), F.P(m * 0.36, y + h * 0.44, depth + m), F.P(0, y + h * 0.57, depth + m * 0.7), OCHRE);
}

function greatPrang(out, d) {
  const plan = [PLANS.octagon, PLANS.octagon, PLANS.simple, PLANS.fine][d];
  if (d === 0) {
    stack(out, 'porcelain', HEART, plan, [[DECK, 16.4, CREAM], [11.7, 13.6, OLD], [11.7, 10.9, CREAM], [18.3, 9.8, OLD], [18.3, 8, CREAM], [31.7, 4.5, OLD], [38.1, 4.1, PALE], [41.4, 2.5, OLD], [51.3, 1.75, CREAM], [52.9, 0.3, PALE]], { cap: false });
    trident(out, HEART, 52.7, 56.8, d);
    return;
  }
  if (d === 1) {
    stack(out, 'porcelain', HEART, plan, [[DECK, 16.2, CREAM], [6.7, 15.4, SAGE], [6.9, 14.8, PALE], [9, 14.6, GREY], [12.4, 13.6, CREAM], [12.4, 10.9, PAVE2], [15.4, 10.4, GREY], [19, 9.8, CREAM], [19, 7.9, PAVE2], [21.6, 7.4, SAGE], [24, 6.6, CREAM], [31.7, 4.45, OLD], [31.7, 3.75, PALE], [36.6, 3.6, PALE], [38.1, 4.3, SAGE], [38.1, 2.75, PAVE2], [39.6, 2.6, RUST], [41.4, 2.4, OLD]], { cap: true });
    shaft(out, HEART, 41.4, 52.9, 2.2, 1.75, 6, d, plan);
    trident(out, HEART, 52.6, 56.8, d);
  }
  const rows = [];
  const course = (y, Y, w, t = tones) => rows.push(...tier(y, Y, w, t, t === tones ? (d === 3 && y > 19 ? 1.5 : 2) : d, w > 9 ? 0.03 : 0.05));
  const FIG = { ...tones, dado: d === 3 ? () => DEEP : (i) => (i % 2 ? DEEP : CREAM), edge: SAGE };
  const upper = [[23.9, 25.1, 6.3], [25.1, 26.2, 5.85], [26.2, 27.3, 5.5], [27.3, 28.4, 5.2], [28.4, 29.6, 4.95], [29.6, 30.6, 4.75], [30.6, 31.7, 4.55]];
  if (d === 3) {
    course(DECK, 4.6, 16.3);
    course(4.6, 6.7, 15.6);
    course(6.7, 9.1, 15, FIG);
    course(9.1, 10.4, 14.2);
    course(10.4, 11.7, 13.7);
  } else {
    course(DECK, 6.7, 16);
    course(6.7, 9.1, 15, FIG);
    course(9.1, d === 1 ? 12.4 : 11.7, 14);
  }
  rows.push([d === 1 ? 12.4 : 11.7, 10.9, PAVE2]);
  if (d > 1) rows.push([14.1, 10.9, WHITE]);
  if (d === 3) {
    course(14.1, 16.3, 10.8, FIG);
    course(16.3, 17.3, 10.3);
    course(17.3, 18.3, 9.9);
  } else {
    course(d === 1 ? 12.4 : 14.1, 16.3, 10.8, FIG);
    course(16.3, d === 1 ? 19 : 18.3, 10);
  }
  rows.push([d === 1 ? 19 : 18.3, 7.9, PAVE2]);
  rows.push([19.5, 7.9, rgb('cf9a3a')]);
  course(19.5, 21.8, 7.7);
  if (d > 1) course(21.8, 23.9, 6.95, FIG);
  if (d === 3) for (const c of upper) course(...c);
  else if (d === 2) for (const i of [0, 2, 4]) course(upper[i][0], upper[i === 4 ? 6 : i + 1][1], upper[i][2]);
  else course(21.8, 31.7, 6.2);
  // The chamber with its pilastered corners, and the cornice over it.
  rows.push([31.7, 3.75, PALE], [36.6, 3.6, d === 3 ? (i) => [PALE, WHITE, BLUE, WHITE][i % 4] : PALE]);
  if (d === 3) rows.push([36.7, 3.95, SAGE], [37.3, 3.95, PALE], [37.6, 4.25, GREY]);
  rows.push([38.1, 4.3, d === 3 ? CREAM : SAGE], [38.1, 2.75, PAVE2], [39.4, 2.75, RUST]);
  if (d === 3) rows.push([39.5, 3, PALE], [39.5, 2.5, GREY], [41.1, 2.45, DEEP]);
  rows.push([41.4, 2.6, PALE]);
  if (d > 1) {
    stack(out, 'porcelain', HEART, plan, rows, { cap: true });
    shaft(out, HEART, 41.4, 52.9, 2.2, 1.75, 6, d, d === 3 ? PLANS.simple : plan);
    trident(out, HEART, 52.6, 56.8, d);
  }

  const clear = (half) => (x, z) => Math.min(Math.abs(x - HEART[0]), Math.abs(z - HEART[1])) < half;
  if (d > 2) {
    bearers(out, 'porcelain', HEART, plan, 14.55, 7.4, 1.25, 1.75, WHITE, d, { skip: clear(1.9) });
    bearers(out, 'porcelain', HEART, plan, 10.4, 14.75, 1.1, 1.4, WHITE, d, { skip: clear(1.7) });
    bearers(out, 'porcelain', HEART, plan, 6.55, 22.35, 1.15, 1.25, WHITE, d);
    bearers(out, 'porcelain', HEART, plan, 2.65, 38.2, 1.1, 0.85, RUST, d);
    bearers(out, 'porcelain', HEART, plan, 2.45, 39.6, 1.5, 0.95, WHITE, d);
  }
  if (d > 1) for (const [w, y, skip] of [[13.4, 11.7, 1.75], [9.75, 18.3, 1.45]]) {
    const ring = plan.map(([a, b]) => [HEART[0] + a * w, HEART[1] + b * w]);
    parapet(out, [...ring, ring[0]], y, { slot: 'porcelain', urnSlot: 'gold', wall: CREAM, post: PALE, urn: RUST, d, gap: w > 11 ? 2.4 : 2, skip: clear(skip) });
  }
  for (let k = 0; k < 4; k++) {
    const F = sideOf(HEART, k, 0);
    flight(out, 'stone', F, 1.25, { foot: 19.6, head: 13.5, y: DECK, Y: 11.7, tread: PAVE2, cheek: WHITE, cheekSlot: 'plaster', d });
    flight(out, 'stone', F, 1, { foot: 12.7, head: 9.95, y: 11.7, Y: 18.3, tread: PAVE2, cheek: WHITE, cheekSlot: 'plaster', d });
    niche(out, sideOf(HEART, k, 3.65), 1.35, 31.7, 37.9, 0.85, d, 'elephant');
    if (d > 0) {
      const at = [HEART[0] + SIDES[k].normal[0] * 3.35, HEART[1] + SIDES[k].normal[1] * 3.35];
      if (d > 2) stack(out, 'porcelain', at, PLANS.octagon, [[38.1, 0.78, RUST], [39.2, 0.66, RUST], [39.3, 0.55, PALE]], { cap: false });
      shaft(out, at, d > 2 ? 39.3 : 38.1, 42, d > 2 ? 0.52 : 0.6, 0.42, 3, d === 3 ? 2 : 0, d === 3 ? PLANS.octagon : PLANS.plain);
      if (d > 2) trident(out, at, 41.9, 43, 1);
    }
  }
}

// ---------------------------------------------------------------------------------- corner prangs

const CORNERS = [
  [20.8, -21.6],
  [21, 20.4],
  [-20.5, 21.3],
  [-21.4, -20.3],
];
function cornerPrang(out, at, d) {
  const plan = [PLANS.plain, PLANS.octagon, PLANS.octagon, PLANS.simple][d];
  if (d === 0) {
    stack(out, 'porcelain', at, plan, [[1, 3.5, CREAM], [12.3, 1.5, OLD], [17.6, 1.4, PALE], [23, 0.75, CREAM], [26, 0, GOLD]], { cap: false });
    return;
  }
  if (d === 1) {
    stack(out, 'porcelain', at, plan, [[FLOOR, 4.2, WHITE], [DECK, 4.1, WHITE], [7.4, 2.95, SAGE], [12.3, 1.75, CREAM], [15.6, 1.4, PALE], [16.4, 1.7, CREAM], [18.1, 1.25, RUST]], { cap: false });
    shaft(out, at, 18.1, 23.7, 1.26, 0.98, 1, 0, plan);
    trident(out, at, 23.5, 26.3, d);
    return;
  }
  const rows = [[FLOOR, 4.3, WHITE], [DECK, 4.2, WHITE]];
  const course = (y, Y, w, t = tones) => rows.push(...tier(y, Y, w, t, 1.5, 0.06));
  const list = [[2.3, 3.8, 4], [3.8, 5.3, 3.62], [5.3, 6.8, 3.22], [6.8, 8.3, 2.82], [8.3, 9.7, 2.46], [9.7, 11, 2.14], [11, 12.3, 1.86]];
  if (d === 2) for (const i of [0, 2, 4]) course(list[i][0], list[i === 4 ? 6 : i + 1][1], list[i][2]);
  else for (const [y, Y, w] of list) course(y, Y, w);
  rows.push([12.3, 1.42, PALE], [15.6, 1.38, d === 3 ? (i) => (i % 3 === 1 ? BLUE : PALE) : PALE], [16.3, 1.72, CREAM], [16.3, 1.32, GREY], [17, 1.3, RUST]);
  if (d === 3) rows.push([17.1, 1.42, PALE], [18, 1.3, DEEP]);
  rows.push([18.1, 1.42, PALE]);
  stack(out, 'porcelain', at, plan, rows, { cap: true });
  shaft(out, at, 18.1, 23.7, 1.26, 0.98, 3, d, plan);
  trident(out, at, 23.5, 26.3, d);
  if (d > 1) for (let k = 0; k < 4; k++) niche(out, sideOf(at, k, 1.38), 0.62, 12.3, 16.6, 0.42, d, 'horse');
  bearers(out, 'porcelain', at, plan, 1.3, 16.35, 0.7, 0.62, RUST, d);
  bearers(out, 'porcelain', at, plan, 1.3, 17.1, 0.9, 0.62, WHITE, d);
}

// ---------------------------------------------------------------------------------- the four mondops

const MONDOPS = [
  [[0, 23.7], 0],
  [[24.3, -0.3], 1],
  [[0, -23.8], 2],
  [[-23.4, 0.9], 3],
];
function mondop(out, at, k, d) {
  const F = sideOf(at, k, 0),
    turned = k % 2 === 1;
  // stack() is square to the axes: the long side lies along X or Z by the ratio.
  const long = (rows, plan, ratio, opts) => {
    const K = turned ? rows.map(([y, w, c]) => [y, w * ratio, c]) : rows;
    stack(out, 'porcelain', at, plan, K, { ...opts, ratio: turned ? 1 / ratio : ratio });
  };
  if (d === 0) {
    long([[1, 5, CREAM], [7.5, 4, OLD], [12.4, 3.8, PALE], [17, 0, SAGE]], PLANS.plain, 0.52, { cap: false });
    return;
  }
  const plan = [0, PLANS.plain, PLANS.octagon, PLANS.simple][d],
    rows = [],
    ratio = 0.5;
  const list = d === 3 ? [[DECK, 3.3, 5.5], [3.3, 5, 5.2], [5, 6.3, 4.8], [6.3, 7.5, 4.4]] : [[DECK, 5, 5.4], [5, 7.5, 4.7]];
  if (d === 1) rows.push([DECK, 5.4, CREAM], [7.5, 4.2, CREAM]);
  else list.forEach(([y, Y, w], i) => rows.push(...tier(y, Y, w, i === 1 ? { ...tones, dado: () => DEEP } : tones, d === 3 ? 1.5 : d, 0.035)));
  rows.push([7.5, 3.75, PALE], [11.6, 3.7, PALE]);
  if (d === 3) rows.push([11.8, 3.95, SAGE]);
  rows.push([12.2, 4.05, CREAM]);
  long(rows, plan, ratio);
  if (d > 2) {
    // The figures along the second course.
    for (const s of [1, -1]) {
      const G = facade(F.P(0, 0, s * 2.5).filter((_, i) => i !== 1), F.along.map((v) => v * s));
      const n = 6;
      for (let i = 0; i < n; i++) {
        const u = -3.9 + (7.8 * (i + 0.5)) / n;
        fbox(out, 'porcelain', G, u - 0.2, u + 0.2, 3.75, 4.35, 0, 0.3, WHITE);
        if (d === 3) for (const e of [-1, 1]) fbox(out, 'porcelain', G, u + e * 0.34 - 0.09, u + e * 0.34 + 0.09, 4.05, 4.72, 0, 0.2, PALE);
      }
    }
  }
  // Middle bay, tall lattice windows, gables over the three bays, tiled slopes and the spire.
  for (const s of [1, -1]) {
    const G = facade(F.P(0, 0, s * 1.86).filter((_, i) => i !== 1), F.along.map((v) => v * s));
    fbox(out, 'porcelain', G, -1.45, 1.45, 7.5, 12, -0.3, 0.62, CREAM);
    const pane = (u, half, D) => {
      quad4(out, 'wood', G.P(u - half, 8, D), G.P(u + half, 8, D), G.P(u + half, 11.3, D), G.P(u - half, 11.3, D), GLASS);
      if (d === 3) for (const e of [-1, 1]) fbox(out, 'porcelain', G, u + e * (half + 0.14) - 0.13, u + e * (half + 0.14) + 0.13, 7.8, 11.5, D - 0.06, D + 0.12, PALE);
    };
    pane(0, 0.62, 0.62 + (d === 3 ? 0.06 : 0.12));
    if (d > 1) for (const e of [-1, 1]) pane(e * 2.35, 0.42, (d === 3 ? 0.06 : 0.12));
  }
  const mini = { ...look, border: rgb('5f6d4a'), field: rgb('b1933f'), pediment: rgb('a8843c'), flat: undefined, relief: PALE, barge: rgb('b3a878'), bargeSlot: 'porcelain', pedimentSlot: 'porcelain', trimSlot: 'porcelain', trim: PALE, soffitSlot: 'porcelain', soffit: GREY };
  const D = Math.min(d, d === 3 ? 2 : 1);
  roofLength(out, F, -4.1, 4.1, [[0, 13.7, 1.7, 12.1]], mini, D, { chofa: 1.1, eave: 0.16 });
  if (d > 1) roofLength(out, facade([at[0], at[1]], F.normal), -2.75, 2.75, [[0, 14.3, 1.65, 12.1]], mini, D, { chofa: 1.2, eave: 0.16 });
  // Four stepped courses of olive and gold tiles carry the slender spire.
  if (d > 1) {
    const steps = d === 3 ? 4 : 2;
    const rows = [];
    for (let i = 0; i < steps; i++) {
      const [y, w] = [13.2 + (2.3 * i) / steps, 1.95 - (1.05 * i) / steps];
      rows.push([y, w, MOSS], [y + 0.32, w * 0.97, MOSS], [y + 2.3 / steps, w - 1.05 / steps - 0.12, GILT]);
    }
    stack(out, 'tile', at, PLANS.square, rows, { cap: false });
  }
  needle(out, 'tile', at, PLANS.square, d > 1 ? 15.4 : 13, 18.9, d > 1 ? 0.86 : 1.55, [GILT, MOSS], d === 3 ? 3 : 1, { bell: 0.36, turns: 4 });
}

// ---------------------------------------------------------------------------------- platform and court

const PLATFORM = [
  [17.8, 26.6], [15, 23.8], [7.3, 23.9], [7.3, 26.9], [-7.1, 27.2], [-7.1, 24.5], [-14.5, 24.6], [-17.6, 27.6], [-23.9, 27.4], [-26.9, 24.4], [-26.7, 18], [-23.6, 15.1], [-23.9, 8.3], [-27.3, 8.4], [-27.6, -6.3], [-24.5, -6.2], [-25, -14.3], [-27.7, -17.3], [-27.5, -23.9], [-24.5, -26.6], [-18.2, -26.4], [-15.2, -23.5], [-5.9, -23.8], [-6.2, -26.9], [5.6, -27.4], [5.9, -24.6], [14.5, -24.9], [17.6, -27.9], [24.2, -27.6], [26.9, -24.7], [26.7, -18.3], [23.9, -15.3], [24.2, -7.3], [27.2, -7.2], [27.1, 6.4], [24.4, 6.5], [24.4, 14.4], [27.3, 17.4], [27.4, 23.9], [24.4, 26.8],
];
const STEPS = [[12.9, -24.8, 2], [13.3, 23.8, 0], [-12.3, 24.5, 0], [-12.6, -23.6, 2], [24, -13.2, 1], [24.4, 11.5, 1], [-23.9, 13, 3], [-24.6, -12.6, 3]];
function terrace(out, d) {
  if (d === 0) {
    extrude(out, 'plaster', [[-27, -27], [27, -27], [27, 27], [-27, 27]], GROUND, DECK, WHITE, { topSlot: 'stone', topColor: PAVE2 });
    return;
  }
  extrude(out, 'plaster', PLATFORM, GROUND, DECK, WHITE, { topSlot: 'stone', topColor: PAVE2 });
  if (d < 2) return;
  const ring = [...PLATFORM].reverse();
  const near = (x, z) => STEPS.some(([a, b]) => Math.hypot(x - a, z - b) < 1.3);
  parapet(out, [...ring, ring[0]], DECK, { slot: 'porcelain', urnSlot: 'gold', wall: CREAM, post: PALE, urn: RUST, d, gap: 2.6, height: 0.8, skip: near });
  for (const [x, z, k] of STEPS) {
    const F = facade([x, z], SIDES[k].along);
    if (d > 1) flight(out, 'stone', F, 1.1, { foot: 2.5, head: 0, y: FLOOR, Y: DECK, tread: PAVE, cheek: WHITE, cheekSlot: 'plaster', d, step: 0.25, rail: 0.35 });
  }
}

const COURT = [-37.8, -38, 38.7, 40];
function court(out, d) {
  const [x0, z0, x1, z1] = COURT;
  const outer = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  if (d < 3) extrude(out, 'stone', outer, GROUND, FLOOR, PAVE);
  else {
    extrude(out, 'stone', outer, GROUND, FLOOR, PAVE, { top: false });
    const n = 10;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const [a, b] = [x0 + ((x1 - x0) * i) / n, x0 + ((x1 - x0) * (i + 1)) / n],
          [c, e] = [z0 + ((z1 - z0) * j) / n, z0 + ((z1 - z0) * (j + 1)) / n];
        if (Math.max(Math.abs(a), Math.abs(b), Math.abs(c), Math.abs(e)) < 23) continue;
        quad4(out, 'stone', [a, FLOOR, e], [b, FLOOR, e], [b, FLOOR, c], [a, FLOOR, c], (i + j) % 2 ? PAVE : rgb('a8a297'));
      }
  }
  if (d < 1) return;
  // The white plinth with its posts and dark red railings.
  const runs = [
    [[x1, z1], [x1, z0]],
    [[x0, z0], [x0, z1]],
    [[x0, z1], [-17.6, z1]],
    [[-13.6, z1], [-12.6, z1]],
    [[-1.6, z1], [4, z1]],
    [[14.8, z1], [15.6, z1]],
    [[19.8, z1], [x1, z1]],
    [[x1, z0], [13.4, z0]],
    [[-13.2, z0], [x0, z0]],
  ];
  for (const [a, b] of runs) {
    const F = facade(a, [b[0] - a[0], b[1] - a[1]]),
      length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const H = FLOOR + (d === 1 ? 1.5 : 0.75);
    quad4(out, 'plaster', F.P(0, FLOOR - 0.1, 0), F.P(length, FLOOR - 0.1, 0), F.P(length, H, 0), F.P(0, H, 0), WHITE);
    quad4(out, 'plaster', F.P(length, FLOOR - 0.1, -0.4), F.P(0, FLOOR - 0.1, -0.4), F.P(0, H, -0.4), F.P(length, H, -0.4), WHITE);
    quad4(out, 'plaster', F.P(0, H, 0), F.P(length, H, 0), F.P(length, H, -0.4), F.P(0, H, -0.4), WHITE);
    quad4(out, 'plaster', F.P(0, FLOOR - 0.1, -0.4), F.P(0, FLOOR - 0.1, 0), F.P(0, H, 0), F.P(0, H, -0.4), WHITE);
    quad4(out, 'plaster', F.P(length, FLOOR - 0.1, 0), F.P(length, FLOOR - 0.1, -0.4), F.P(length, H, -0.4), F.P(length, H, 0), WHITE);
    if (d === 2 && length > 3) fbox(out, 'wood', F, 0.2, length - 0.2, FLOOR + 1.3, FLOOR + 1.9, -0.28, -0.12, IRON);
    if (d < 2) continue;
    const n = Math.max(1, Math.round(length / 4));
    for (let i = 0; i <= n; i++) {
      const u = (length * i) / n,
        p = F.P(u, 0, -0.2);
      if (d === 3 || i % 2 === 0) abox(out, 'plaster', [p[0] - 0.24, FLOOR, p[2] - 0.24], [p[0] + 0.24, FLOOR + 2.3, p[2] + 0.24], WHITE, { bottom: false });
      if (d === 3) lathe(out, 'plaster', [p[0], p[2]], [[FLOOR + 2.3, 0.42, 0.42], [FLOOR + 2.9, 0, 0]], 4, WHITE, { rotation: Math.PI / 4, capTop: false });
      if (i === n) continue;
      const w = length / n - 0.5;
      if (d === 2) continue;
      for (const y of [0.95, 1.7])
        for (const D of [-0.15, -0.25]) {
          const [a, b] = D > -0.2 ? [u + 0.25, u + 0.25 + w] : [u + 0.25 + w, u + 0.25];
          quad4(out, 'wood', F.P(a, FLOOR + y, D), F.P(b, FLOOR + y, D), F.P(b, FLOOR + y + 0.09, D), F.P(a, FLOOR + y + 0.09, D), IRON);
        }
      const bars = 4;
      for (let b2 = 0; b2 < bars; b2++) {
        const c = u + 0.25 + (w * (b2 + 0.5)) / bars,
          top = FLOOR + 1.85 + 0.22 * Math.pow(Math.abs((b2 + 0.5) / bars - 0.5) * 2, 2);
        quad4(out, 'wood', F.P(c - 0.07, FLOOR + 0.75, -0.17), F.P(c + 0.07, FLOOR + 0.75, -0.17), F.P(c + 0.07, top, -0.17), F.P(c - 0.07, top, -0.17), IRON);
        quad4(out, 'wood', F.P(c + 0.07, FLOOR + 0.75, -0.23), F.P(c - 0.07, FLOOR + 0.75, -0.23), F.P(c - 0.07, top, -0.23), F.P(c + 0.07, top, -0.23), IRON);
      }
    }
  }
  // Two white arched gates to the riverside garden.
  for (const x of [-15.6, 17.7]) whiteGate(out, facade([x, z1], [1, 0]), d);
}
function whiteGate(out, F, d) {
  for (const s of [-1, 1]) fbox(out, 'plaster', F, s * 1.55 - 0.5, s * 1.55 + 0.5, FLOOR - 0.1, 3.6, -0.9, 0.3, WHITE);
  fbox(out, 'plaster', F, -2.05, 2.05, 3.6, 4.1, -0.9, 0.3, WHITE, { bottom: true });
  const prism = (w, y, Y, a, b) => {
    const [l, r, t, L, R, T] = [F.P(-w, y, b), F.P(w, y, b), F.P(0, Y, b), F.P(-w, y, a), F.P(w, y, a), F.P(0, Y, a)];
    tri(out, 'plaster', l, r, t, WHITE);
    tri(out, 'plaster', R, L, T, WHITE);
    quad4(out, 'plaster', r, R, T, t, OLD);
    quad4(out, 'plaster', L, l, t, T, OLD);
  };
  prism(2.35, 4.1, 5.7, -1, 0.4);
  if (d > 1) prism(1.7, 4.7, 6.3, -0.8, 0.2);
}

// ---------------------------------------------------------------------------------- halls

/**
 * A temple hall in F, its middle at the origin: podium, walls or pillars, a roof telescoped toward both
 * ends, and a hipped skirt under the pediments when asked for.
 */
function hall(out, F, o, d, L = look) {
  const { length, width, base = 0.9, eave, slabs, steps = 1, stepIn = 2.2, stepDown = 0.55, windows = 0, doors = 1, wallHalf = width / 2 - 1.1, open = false, skirts, columns, head, sill } = o;
  const half = length / 2;
  if (d === 0) {
    const [, ridge] = slabs[0],
      [, , V, Y] = slabs.at(-1);
    const G = facade(F.P(-half, 0, wallHalf).filter((_, i) => i !== 1), F.along);
    fbox(out, 'plaster', G, 1, length - 1, GROUND, Y, -2 * wallHalf, 0, L.wall);
    roofLength(out, F, -half, half, [[0, ridge, V, Y]], L, 0, { field: false });
    return;
  }
  const inner = half - (o.porch ?? 1.6);
  podium(out, F, Math.max(inner, columns ? columns.a : 0) + 0.7, Math.max(wallHalf, columns ? columns.b : 0) + 0.7, GROUND, base, L, d);
  if (!open || d === 1) walls(out, F, [-inner, inner, wallHalf], base, eave + 0.6, L, d, { windows: d === 1 ? Math.min(windows, 1) : windows, doors, head, sill, wide: o.wide });
  if (columns && (d > 1 || o.colonnade)) peristyle(out, F, columns.a, columns.b, d === 1 ? Math.min(columns.n, 4) : columns.n, d === 1 ? Math.min(columns.m, 3) : columns.m, base, eave + 0.1, columns.r ?? 0.36, L, d);
  const top = skirts ? half - skirts.out : half;
  const n = d === 1 ? 0 : d === 2 ? Math.min(steps, 1) : steps;
  // The middle length highest, each length toward the ends a step lower.
  const cut = d === 1 && slabs.length > 2 ? [slabs[0], [slabs[1][0], slabs[1][1], slabs[2][2], slabs[2][3]]] : slabs;
  roofLength(out, F, -top + n * stepIn, top - n * stepIn, cut, L, d, { chofa: o.chofa });
  for (let i = 1; i <= n; i++) {
    const a = top - (n - i + 1) * stepIn,
      b = a + stepIn;
    for (const s of [1, -1]) {
      const shut = [s < 0, s > 0];
      roofLength(out, F, s > 0 ? a - 0.3 : -b, s > 0 ? b : -a + 0.3, slabs, L, d, { ends: shut, drop: i * stepDown, chofa: o.chofa });
    }
  }
  if (skirts) {
    // Lean-to roofs across both ends, hipped into the side eaves.
    const [, , V, Y] = slabs.at(-1);
    const y = skirts.y ?? Y + 1.6;
    skirt(out, F, [top - 0.7, V * 0.72, y], [half, V + 0.05, y - (skirts.fall ?? 1.7)], L, d, { sides: [0, 1, 0, 1] });
    const w = V * 0.72;
    // Tympanum wall between skirt and pediment.
    for (const s of [1, -1]) {
      const [p, q] = [F.P(s * (top - 0.75), y - 0.6, s * w), F.P(s * (top - 0.75), y - 0.6, -s * w)];
      const lift = slabs[0][3] - n * stepDown + 0.1 - (y - 0.6);
      quad4(out, 'plaster', p, q, [q[0], q[1] + lift, q[2]], [p[0], p[1] + lift, p[2]], L.wall);
    }
  }
}
const at = (x, z, along) => facade([x, z], along);
const alongZ = [0, 1],
  alongX = [1, 0];

function smallHalls(out, d) {
  // Plain brown lattice in white walls, without gilded frames.
  const brown = { ...look, shutter: rgb('4b372b'), frame: rgb('6f4a37'), frameSlot: 'wood' };
  const two = { length: 19.6, width: 9.8, base: 0.8, eave: 3.7, slabs: [[0, 9.7, 2.6, 6], [2.45, 5.7, 3.7, 4.7], [3.6, 4.5, 5, 3.6]], steps: 1, stepIn: 2.4, windows: 4, doors: 1, wallHalf: 3.9, head: 2.7, sill: 0.9, skirts: { out: 2.2, y: 5.2, fall: 1.5 } };
  hall(out, at(9.4, 46.7, alongZ), two, d, brown);
  hall(out, at(-7, 47.1, alongZ), two, d, brown);
  // The long sala behind the prang and the covered gallery along the southern wall.
  hall(out, at(0.2, -35, alongX), { length: 25.6, width: 5.4, base: 0.7, eave: 3.2, slabs: [[0, 5.6, 2.8, 3.2]], steps: 0, wallHalf: 1.9, open: d > 1, columns: { a: 11.6, b: 1.9, n: 7, m: 2, r: 0.2 } }, d === 3 ? 2 : Math.min(d, 1));
  const e = [[-51.4, -40.5], [-39.2, 66.4]],
    w = [[-41.1, -41.5], [-36.1, 66.2]];
  const m = e.map((p, i) => [(p[0] + w[i][0]) / 2, (p[1] + w[i][1]) / 2]);
  const v = ([x, z], y) => [x, y, z];
  slope(out, v(e[0], 3.3), v(e[1], 3.3), v(m[1], 5.2), v(m[0], 5.4), look, d);
  slope(out, v(w[1], 3.3), v(w[0], 3.3), v(m[0], 5.4), v(m[1], 5.2), look, d);
  extrude(out, 'plaster', [[-50.6, -39.8], [-41.8, -40.8], [-36.7, 65.5], [-38.7, 65.6]], GROUND, 3.45, look.wall, { top: false });
  for (const [a, b, c] of [[w[0], e[0], m[0]], [e[1], w[1], m[1]]]) tri(out, 'plaster', v(a, 3.3), v(b, 3.3), v(c, c === m[0] ? 5.38 : 5.18), look.wall);
  if (d > 1) quad4(out, 'plaster', v(e[0], 3.28), v(w[0], 3.28), v(w[1], 3.28), v(e[1], 3.28), look.wall);
}

/** A riverside sala: slim pillars under a double roof of striped tiles, its corners turned up. */
function sala(out, x, z, a, b, d) {
  const red = rgb('b4533f'),
    stripe = { ...look, border: rgb('ece7dc'), field: rgb('c98a76'), flat: rgb('d3a898'), trim: WHITE, barge: WHITE, bargeSlot: 'plaster', soffit: rgb('d9d3c6') };
  const F = at(x, z, alongX);
  if (d === 0) {
    abox(out, 'plaster', [x - a, GROUND, z - b], [x + a, 3.3, z + b], WHITE, { bottom: false });
    skirt(out, F, [a * 0.35, b * 0.2, 5.9], [a + 0.6, b + 0.6, 3.2], { ...stripe, field: null }, 0);
    quad4(out, 'tile', [x - a * 0.35, 5.88, z + b * 0.2], [x + a * 0.35, 5.88, z + b * 0.2], [x + a * 0.35, 5.88, z - b * 0.2], [x - a * 0.35, 5.88, z - b * 0.2], stripe.flat);
    return;
  }
  podium(out, F, a, b, GROUND, 0.75, look, Math.min(d, 2));
  if (d === 1) abox(out, 'plaster', [x - a + 0.4, 0.7, z - b + 0.4], [x + a - 0.4, 3.4, z + b - 0.4], OLD, { bottom: false });
  else peristyle(out, F, a - 0.5, b - 0.5, a > b * 1.3 ? 4 : 3, b > a * 1.3 ? 4 : 3, 0.75, 3.4, 0.17, { ...look, wall: PALE }, Math.min(d, 2));
  if (d > 2) for (const s of [-1, 1]) fbox(out, 'plaster', at(x - a + 0.5, z + s * (b - 0.5) + 0.1, alongX), 0, 2 * a - 1, 0.75, 1.35, -0.2, 0, WHITE);
  skirt(out, F, [a * 0.66, b * 0.62, 4.6], [a + 0.55, b + 0.55, 3.3], stripe, d === 3 ? 2 : d === 2 ? 1 : 0, { eave: 0.16 });
  abox(out, 'plaster', [x - a * 0.62, 4.3, z - b * 0.58], [x + a * 0.62, 5, z + b * 0.58], red, { bottom: false });
  skirt(out, F, [Math.max(0.12, (a - b) * 0.6 + 0.12), Math.max(0.12, (b - a) * 0.6 + 0.12), 6.2], [a * 0.78, b * 0.74, 4.95], stripe, d === 3 ? 2 : d === 2 ? 1 : 0, { eave: 0.14 });
  if (d === 3) lathe(out, 'plaster', [x, z], [[6.1, 0.24, 0.24], [6.4, 0.12, 0.12], [6.6, 0.18, 0.18], [6.95, 0, 0]], 6, WHITE, { capTop: false });
}
const SALAS = [[0.9, 84.6, 3, 3], [-8.4, 75, 5.6, 2.8], [-22.7, 89.7, 3.3, 3], [47.9, 67.8, 3.1, 3.2], [87, 47.8, 4.7, 3], [96.7, 53.2, 3, 4.7], [105, 47.6, 4.4, 2.9], [114.2, 46.2, 3.6, 2.4]];

// ---------------------------------------------------------------------------------- behind the prang

const CHEDIS = [[64.6, -34], [64.8, -51], [64.7, -76], [64.9, -91.8]];
function chedi(out, p, r, h, d) {
  const s = h / 14,
    plan = [PLANS.plain, PLANS.plain, PLANS.octagon, PLANS.square][d];
  if (d < 2) return stack(out, 'porcelain', p, plan, [[GROUND, r * 0.9, OLD], [h * 0.42, r * 0.4, OLD], [h, 0, SAGE]], { cap: false });
  const rows = [[GROUND, r, WHITE], [1 * s, r, WHITE], [1.2 * s, r * 0.9, GREY]];
  if (d > 2) {
    rows.push(...tier(1.2 * s, 2.4 * s, r * 0.82, tones, 1.5), ...tier(2.4 * s, 3.5 * s, r * 0.7, tones, 1.5), ...tier(3.5 * s, 4.5 * s, r * 0.6, tones, 1.5));
    rows.push([5.6 * s, r * 0.46, SAGE], [7.1 * s, r * 0.25, PALE], [7.3 * s, r * 0.29, SAGE], [7.8 * s, r * 0.27, PALE]);
  } else rows.push([4.5 * s, r * 0.58, OLD], [7.6 * s, r * 0.24, SAGE]);
  stack(out, 'porcelain', p, plan, rows, { cap: true });
  needle(out, 'porcelain', p, PLANS.plain, 7.6 * s, h, r * 0.2, [PALE, SAGE], d === 3 ? 2 : 0, { bell: 0.5 });
}

/** The Footprint's mondop: twenty porcelain pillars under a white stepped pyramid with a gilded point. */
function footprintMondop(out, d) {
  const p = [57.5, -63.3],
    F = at(p[0], p[1], alongX);
  if (d === 0) return stack(out, 'plaster', p, PLANS.plain, [[GROUND, 4.6, WHITE], [7, 4.6, WHITE], [7, 5.2, OLD], [11, 1.4, WHITE], [15.4, 0, GOLD]], { cap: false });
  podium(out, F, 5, 5, GROUND, 1.4, look, d);
  if (d > 1) peristyle(out, F, 4.4, 4.4, d === 1 ? 2 : 5, d === 1 ? 2 : 5, 1.4, 7, 0.34, { ...look, wall: PALE }, d);
  abox(out, 'plaster', [p[0] - 3, 1.4, p[1] - 3], [p[0] + 3, 7, p[1] + 3], WHITE, { bottom: false });
  if (d > 1) for (let k = 0; k < 4; k++) { const G = sideOf(p, k, 3); quad4(out, 'wood', G.P(-0.8, 1.5, 0.12), G.P(0.8, 1.5, 0.12), G.P(0.8, 4.9, 0.12), G.P(-0.8, 4.9, 0.12), rgb('6d2a20')); }
  const roof = [[6.95, 5.35, OLD], [7.25, 5.35, WHITE], [7.7, 4.1, WHITE], [8.3, 3.7, OLD], [8.5, 3.9, WHITE], [9, 2.9, WHITE], [9.6, 2.5, OLD], [9.75, 2.7, WHITE], [10.4, 1.7, WHITE], [11.6, 1.15, WHITE], [12.2, 1.2, GOLD], [13, 0.55, GOLD], [13.6, 0.4, GOLD], [15.6, 0, GOLD]];
  stack(out, 'plaster', p, d === 1 ? PLANS.plain : PLANS.square, d === 1 ? roof.filter((_, i) => [0, 1, 2, 5, 8, 9, 13].includes(i)) : roof, { cap: false });
  stack(out, 'plaster', p, PLANS.plain, [[6.95, 3, OLD], [6.95, 5.35, OLD]].reverse().map(([y, w, c]) => [y, w, c]), { cap: false });
}

function viharn(out, d) {
  hall(
    out,
    at(36.4, -63.6, alongZ),
    { length: 33.4, width: 15.6, base: 1.5, eave: 7.2, slabs: [[0, 17.4, 3.9, 11.6], [3.7, 11.2, 5.7, 9.3], [5.5, 9, 7.8, 7.3]], steps: 2, stepIn: 2.1, stepDown: 0.75, windows: 7, doors: 2, wallHalf: 5.6, head: 4.6, sill: 1.5, wide: 1.2, porch: 4.4, chofa: 2.1, columns: { a: 15.4, b: 6.2, n: 2, m: 6, r: 0.42 }, skirts: { out: 3.4, y: 9.6, fall: 2.2 } },
    d,
  );
  // Low halls, twin bell chedis and gate rooms along the precinct wall.
  const low = { length: 16.2, width: 5.9, base: 0.6, eave: 3.4, slabs: [[0, 6.5, 1.8, 4.6], [1.7, 4.4, 3, 3.3]], steps: d > 1 ? 1 : 0, stepIn: 2, stepDown: 0.4, windows: 4, doors: 1, wallHalf: 2.3, head: 2.4, sill: 0.8, chofa: 1.1 };
  const D = d === 3 ? 2 : Math.min(d, 1);
  hall(out, at(19.3, -80.3, alongZ), low, D);
  hall(out, at(19.6, -52.3, alongZ), low, D);
  for (const [x, z] of [[21.2, -92.3], [52.5, -92.7]]) hall(out, at(x, z, alongX), { ...low, length: 9.8, width: 6.7, windows: 2, wallHalf: 2.6, slabs: [[0, 6.9, 2, 4.7], [1.9, 4.5, 3.4, 3.3]] }, D);
  if (d > 0) for (const [x, z] of [[42.3, -91.8], [30, -91.9]]) chedi(out, [x, z], 2.9, 11, d === 3 ? 2 : 0);
  for (const p of CHEDIS) chedi(out, p, 4.1, 14, d);
  footprintMondop(out, d);
  if (d > 0) {
    const wall = (a, b) => {
      const F = facade(a, [b[0] - a[0], b[1] - a[1]]);
      fbox(out, 'plaster', F, 0, Math.hypot(b[0] - a[0], b[1] - a[1]), GROUND, 2, -0.35, 0, WHITE);
    };
    wall([15.7, -96.4], [15.7, -43.6]);
    wall([57.6, -96.7], [47.4, -96.7]);
    wall([47, -96.4], [26.2, -96.4]);
  }
}

// ---------------------------------------------------------------------------------- the ordination hall

function ringRoof(out, O, M, I, y, Y, d, colours) {
  // Four mitred ranges between rectangles [x0, z0, x1, z1]: outer eaves, ridge, inner eaves.
  const c = ([a, b, e, f]) => [[a, f], [e, f], [e, b], [a, b]];
  const [o, m, i] = [c(O), c(M), c(I)],
    p = ([x, z], h) => [x, h, z];
  for (let k = 0; k < 4; k++) {
    const j = (k + 1) % 4;
    slope(out, p(o[k], y), p(o[j], y), p(m[j], Y), p(m[k], Y), colours, d);
    slope(out, p(i[j], y), p(i[k], y), p(m[k], Y), p(m[j], Y), colours, d);
    if (d < 1) continue;
    quad4(out, 'wood', p(o[j], y - 0.22), p(o[k], y - 0.22), p(i[k], y - 0.22), p(i[j], y - 0.22), look.soffit);
    quad4(out, 'plaster', p(o[k], y - 0.22), p(o[j], y - 0.22), p(o[j], y), p(o[k], y), look.trim);
    quad4(out, 'plaster', p(i[j], y - 0.22), p(i[k], y - 0.22), p(i[k], y), p(i[j], y), look.trim);
    const F = facade(m[k], [m[j][0] - m[k][0], m[j][1] - m[k][1]]);
    fbox(out, 'plaster', F, 0, Math.hypot(m[j][0] - m[k][0], m[j][1] - m[k][1]), Y - 0.12, Y + 0.24, -0.18, 0.18, look.trim);
  }
}
function ordination(out, d) {
  // The cloister: a white wall outside, pillars toward the court.
  const O = [72, -96.9, 120.8, -29.7],
    M = [74.9, -94.2, 118.2, -32.4],
    I = [77.9, -91.5, 115.6, -35.1];
  ringRoof(out, O, M, I, 4.1, 6.6, d, look);
  const outer = [[73, -96], [119.8, -96], [119.8, -30.7], [73, -30.7]],
    inner = [[73.4, -95.6], [119.4, -95.6], [119.4, -31.1], [73.4, -31.1]];
  extrude(out, 'plaster', outer, GROUND, 4, look.wall, d === 0 ? { top: false } : { holes: [inner] });
  extrude(out, 'stone', [[73.2, -95.8], [119.6, -95.8], [119.6, -30.9], [73.2, -30.9]], GROUND, FLOOR, PAVE2);
  if (d > 1) {
    const n = d === 3 ? [9, 14] : [6, 9];
    peristyle(out, at(96.75, -63.3, alongX), 18.4, 27.7, n[0], n[1], FLOOR, 4, 0.26, look, 2);
  }
  // A gateway with a stepped roof in the middle of each range.
  if (d > 0)
    for (const [x, z, along] of [[96.7, -30.3, [0, 1]], [96.7, -96.3, [0, -1]], [120.2, -63.3, [1, 0]], [72.6, -63.3, [-1, 0]]]) {
      const F = facade([x, z], along);
      roofLength(out, F, -4.6, 2.2, d === 1 ? [[0, 9.6, 3.4, 4.9]] : [[0, 9.6, 2.3, 6.3], [2.2, 6, 3.4, 4.9]], look, d === 3 ? 2 : 1, { chofa: 1.4 });
      const o = F.P(-3.6, 0, 2.3);
      fbox(out, 'plaster', facade([o[0], o[2]], along), 0, 5, GROUND, 5, -4.6, 0, look.wall);
      if (d > 1) quad4(out, 'wood', F.P(1.52, 0.4, 1), F.P(1.52, 0.4, -1), F.P(1.52, 3.6, -1), F.P(1.52, 3.6, 1), rgb('5f1f1a'));
    }
  hall(
    out,
    at(96.9, -63.2, alongZ),
    { length: 37.2, width: 19.6, base: 2.1, eave: 9.7, slabs: [[0, 20.2, 4.7, 13.4], [4.4, 13, 7, 10.9], [6.8, 10.6, 9.8, 9.2]], steps: d === 1 ? 0 : 1, stepIn: 4.2, stepDown: 1, windows: 7, doors: 2, wallHalf: 5.7, head: 5.2, sill: 1.6, wide: 1.3, porch: 5.8, chofa: 2.6, columns: { a: 17, b: 8.3, n: d === 3 ? 11 : 8, m: 6, r: 0.5 }, colonnade: true, skirts: { out: 2.6, y: 11.6, fall: 2.3 } },
    d,
    { ...look, wall: rgb('e6e2d8'), pediment: rgb('b98a35'), relief: rgb('e0c98a') },
  );
  if (d < 2) return;
  // The eight marble boundary-stone shrines round it, and the ranks of stone figures.
  for (const x of [84.4, 96.9, 109.4]) for (const z of [-84.6, -63.2, -41.8]) if (x !== 96.9 || z !== -63.2) {
    stack(out, 'stone', [x, z], PLANS.plain, [[FLOOR, 0.95, OLD], [1.1, 0.8, PAVE2], [1.2, 0.55, OLD], [2.5, 0.5, DEEP], [2.6, 0.75, PAVE2], [3.4, 0.2, OLD], [4.4, 0, OLD]], { cap: false });
  }
}

/** One of the two demon guardians, his club planted before him. */
function giant(out, x, z, skin, d) {
  const y = 0.9,
    c = [x, z],
    n = d === 3 ? 8 : 5,
    coat = OCHRE;
  if (d === 1) return lathe(out, 'porcelain', c, [[y, 0.95, 0.7], [y + 3.7, 1, 0.7], [y + 4.8, 0.35, 0.35], [y + 6.6, 0, 0]], 5, coat, { capTop: false });
  abox(out, 'stone', [x - 1.3, GROUND, z - 0.9], [x + 1.3, y, z + 1.1], OLD, { bottom: false });
  for (const s of [-1, 1]) {
    lathe(out, 'porcelain', [x + s * 0.55, z], [[y, 0.42, 0.55], [y + 0.25, 0.34, 0.42], [y + 0.9, 0.36, 0.36], [y + 2, 0.45, 0.45]], n, skin);
    // Flared coat tails and arms folded onto the club.
    const F = facade([x, z + 0.35], [1, 0]);
    tri(out, 'porcelain', F.P(s * 0.5, y + 2, 0), F.P(s * 1.5, y + 1.25, -0.1), F.P(s * 0.8, y + 0.8, 0.1), coat);
    tri(out, 'porcelain', F.P(s * 1.5, y + 1.25, -0.1), F.P(s * 0.5, y + 2, 0), F.P(s * 0.6, y + 2.2, -0.5), coat);
    const p = [[s * 1.05, 4.3, -0.35], [s * 1.15, 3.3, 0.15], [s * 0.12, 3.05, 0.62]];
    for (let i = 0; i < 2; i++) {
      const [a, b] = [p[i], p[i + 1]],
        r = 0.27;
      for (const [u, v, e, g] of [[0, -r, 0, r], [0, r, r * 0.9, 0], [r * 0.9, 0, 0, -r]]) quad4(out, 'porcelain', F.P(a[0] + e * s, y + a[1] + g, a[2]), F.P(a[0] + u * s, y + a[1] + v, a[2] + 0.05), F.P(b[0] + u * s, y + b[1] + v, b[2] + 0.05), F.P(b[0] + e * s, y + b[1] + g, b[2]), i ? skin : coat);
    }
  }
  lathe(out, 'porcelain', c, [[y + 1.5, 1.02, 0.78], [y + 2.6, 0.74, 0.56], [y + 3.2, 0.8, 0.56], [y + 4.2, 0.95, 0.56], [y + 4.65, 0.5, 0.4]], n, coat);
  lathe(out, 'porcelain', c, [[y + 4.55, 0.3, 0.3], [y + 4.8, 0.5, 0.48], [y + 5.3, 0.5, 0.48], [y + 5.6, 0.36, 0.36]], n, skin);
  lathe(out, 'gold', c, [[y + 5.45, 0.52, 0.5], [y + 5.7, 0.4, 0.4], [y + 6.05, 0.3, 0.3], [y + 6.2, 0.16, 0.16], [y + 7.1, 0, 0]], n, GOLD, { capTop: false });
  lathe(out, 'porcelain', [x, z + 1.02], [[y, 0.17, 0.17], [y + 2.2, 0.13, 0.13], [y + 3.3, 0.17, 0.17]], d === 3 ? 6 : 4, RUST);
}
function giantsGate(out, d) {
  const F = at(97.2, -8.6, alongZ),
    G = at(97.2, -8.6, alongX);
  const wing = d < 2 ? [[0, 9, 4.6, 3.9]] : [[0, 9, 2.7, 5.4], [2.5, 5.1, 4.6, 3.9]],
    nave = d < 2 ? [[0, 11.4, 5, 4.3]] : [[0, 11.4, 3, 6.6], [2.8, 6.2, 5, 4.3]];
  const L = { ...look, flat: undefined, border: rgb('a8512c'), field: d > 1 ? rgb('b85f34') : rgb('b4592f'), pediment: OCHRE, relief: PALE };
  if (d === 0) {
    abox(out, 'plaster', [88, GROUND, -13], [106.5, 5, -4], WHITE, { bottom: false });
    roofLength(out, G, -9.4, 9.4, [[0, 9, 4.6, 4]], L, 0, { field: false });
    needle(out, 'porcelain', [97.2, -8.6], PLANS.plain, 8.5, 20.8, 1.9, [CREAM, OCHRE], 0);
    return;
  }
  abox(out, 'plaster', [88.4, GROUND, -12.4], [106.2, 5.1, -4.8], WHITE, { bottom: false });
  abox(out, 'plaster', [92.7, GROUND, -16.8], [101.7, 6.4, -0.4], WHITE, { bottom: false });
  roofLength(out, G, -9.7, 9.7, wing, L, d, { chofa: 1.4 });
  roofLength(out, F, -8.9, 9, nave, L, d, { chofa: 1.7 });
  if (d > 1) roofLength(out, F, -6.6, 6.7, nave.map(([v, y, V, Y]) => [v * 0.9, y + 0.9, V * 0.85, Y + 1.1]).slice(0, 1), L, d, { chofa: 1.6 });
  for (const s of [1, -1]) {
    const W = facade([97.2, s > 0 ? -0.4 : -16.8], [s, 0]);
    quad4(out, 'wood', W.P(-1.7, 0.4, 0.1), W.P(1.7, 0.4, 0.1), W.P(1.7, 3.9, 0.1), W.P(-1.7, 3.9, 0.1), rgb('27503f'));
    if (d > 1) {
      for (const e of [-1, 1]) fbox(out, 'plaster', W, e * 2 - 0.25, e * 2 + 0.25, 0, 4.3, 0, 0.22, look.wall);
      fbox(out, 'plaster', W, -2.3, 2.3, 4, 4.35, 0, 0.3, look.wall, { bottom: true });
    }
  }
  needle(out, 'porcelain', [97.2, -8.6], PLANS.simple, 9.4, 20.8, 2.5, [CREAM, OCHRE], d === 3 ? 3 : 1, { bell: 0.42, turns: 5 });
  giant(out, 92.9, 2.1, rgb('6f9b76'), d);
  giant(out, 101.5, 2.1, PALE, d);
  // The two little white buildings beside it.
  for (const x of [81.8, 111.5]) {
    const p = [x, -14.1],
      H = at(...p, alongX);
    abox(out, 'plaster', [x - 2.8, GROUND, -16.9], [x + 2.8, 3.6, -11.3], WHITE, { bottom: false });
    skirt(out, H, [1.9, 1.9, 5], [3.6, 3.6, 3.6], whiteRoof, d === 3 ? 2 : 0, { eave: 0.16 });
    abox(out, 'plaster', [x - 1.8, 4.6, -15.9], [x + 1.8, 5.7, -12.3], WHITE, { bottom: false });
    skirt(out, H, [0.7, 0.7, 7.3], [2.4, 2.4, 5.7], whiteRoof, d === 3 ? 2 : 0, { eave: 0.14 });
    needle(out, 'plaster', p, PLANS.octagon, 7.2, 9.6, 0.7, [WHITE, OLD], d === 3 ? 1 : 0);
  }
}
function crossHall(out, d) {
  // The cruciform gate hall by the prang's court, and the sala beside it.
  const [x, z] = [60, -13.3];
  const L = look;
  if (d === 0) {
    hall(out, at(x, z, alongZ), { length: 24.6, width: 6.6, eave: 4, slabs: [[0, 8.2, 3.3, 4.2]], wallHalf: 2.8 }, 0);
    return;
  }
  const D = d === 3 ? 2 : 1;
  abox(out, 'plaster', [57, GROUND, -24.6], [62.1, 4.4, -2], look.wall, { bottom: false });
  abox(out, 'plaster', [53.8, GROUND, -16], [66.4, 4.4, -10.6], look.wall, { bottom: false });
  roofLength(out, at(x, z, alongZ), -12.6, 12.6, [[0, 8, 2.1, 5.2], [2, 4.9, 3.5, 4]], L, D, { chofa: 1.3 });
  roofLength(out, at(x, z, alongX), -7.4, 7.4, [[0, 8.6, 2.3, 5.2], [2.2, 4.9, 3.7, 4]], L, D, { chofa: 1.3 });
  if (d > 1) for (const [F, r] of [[at(x, z, alongX), 11.3], [at(x, z, [-1, 0]), 11.3]]) quad4(out, 'wood', F.P(-1, 0.4, r + 0.12), F.P(1, 0.4, r + 0.12), F.P(1, 3.2, r + 0.12), F.P(-1, 3.2, r + 0.12), rgb('5f1f1a'));
  hall(out, at(55.7, 2.8, alongX), { length: 11.6, width: 6, base: 0.6, eave: 3.3, slabs: [[0, 6.2, 1.8, 4.4], [1.7, 4.2, 3.1, 3.3]], steps: 0, wallHalf: 2.2, open: d > 1, columns: { a: 4.8, b: 2.1, n: 4, m: 2, r: 0.18 }, chofa: 1.1 }, D);
}

// ----------------------------------------------------------------------------------

function draw(out, d) {
  court(out, d);
  terrace(out, d);
  greatPrang(out, d);
  for (const p of CORNERS) cornerPrang(out, p, d);
  for (const [p, k] of MONDOPS) mondop(out, p, k, d);
  smallHalls(out, d);
  for (const s of SALAS) sala(out, ...s, d);
  viharn(out, d);
  ordination(out, d);
  giantsGate(out, d);
  crossHall(out, d);
}
export const raw = { skyline: (out) => draw(out, 0), district: (out) => draw(out, 1), street: (out) => draw(out, 2), closeup: (out) => draw(out, 3) };
const over = ['stone', 'plaster', 'porcelain', 'wood', 'tile', 'gold'];
const wrap = (build, maxTriangles) => layered(outward(build, { maxTriangles }), { over });
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 3990);
export const buildStreet = wrap(raw.street, 15900);
export const buildCloseup = wrap(raw.closeup, 63900);
/** The parts by name, for counting. */
export const parts = {
  court,
  terrace,
  greatPrang,
  cornerPrang: (out, d) => cornerPrang(out, CORNERS[0], d),
  mondop: (out, d) => mondop(out, ...MONDOPS[0], d),
  smallHalls,
  sala: (out, d) => sala(out, ...SALAS[0], d),
  viharn,
  footprintMondop,
  chedi: (out, d) => chedi(out, CHEDIS[0], 4.1, 14, d),
  ordination,
  giantsGate,
  crossHall,
};
