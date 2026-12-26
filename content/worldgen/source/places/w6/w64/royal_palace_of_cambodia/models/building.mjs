/**
 * The Royal Palace in Phnom Penh: the Throne Hall (Preah Tineang Tevea Vinnichay) with its three tiered
 * spires, the Chanchhaya (Moonlight) Pavilion on the boulevard, the Phochani Pavilion, the Silver Pagoda,
 * the two small pavilions beside the Throne Hall, the yellow Damnak Chan and the iron Napoleon III Pavilion.
 *
 * Frame (footprint.json): the origin is under the central spire of the Throne Hall, +X runs along its nave
 * to the front, east-north-east to the river, and +Z to the Silver Pagoda. Plans are the mapped ones. The
 * Throne Hall was measured from two photographs solved together and scaled to its published 59 m; the
 * other halls come from one photograph each. One recipe draws four levels: 0 skyline, 1 district, 2 street,
 * 3 closeup. The parts are in khmer.mjs and thai.mjs.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { GROUND, at, balustrade, bands, block, columns, crown, dirIn, facade, fbox, gables, lathe, leanTo, offset, quad4, rect, rgb, terrace, tri, walls } from './khmer.mjs';
import { flight } from './thai.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.88 },
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.25 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.8 },
  stone: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.88 },
};

const YELLOW = rgb('e6c97c'),
  COPING = rgb('a6a9aa'),
  CREAM = rgb('ece6d6'),
  WHITE = rgb('eceae3'),
  GREY = rgb('918f8b'),
  BROWN = rgb('5d3622');
const base = {
  trim: rgb('d9b04e'),
  trimSlot: 'gold',
  barge: rgb('dcb250'),
  bargeSlot: 'gold',
  eave: rgb('cf9f3a'),
  soffit: rgb('e4dfd2'),
  soffitSlot: 'plaster',
  pediment: rgb('5c2324'),
  relief: rgb('c79a3c'),
  flower: rgb('d9b45a'),
  pedimentSlot: 'gold',
  drum: rgb('d8b45c'),
};
const roof = (field, border, distant, more) => ({ ...base, field, border, flat: distant, line: rgb('36426a'), ...more });
const L = {
  throne: roof(rgb('cf9130'), rgb('4c6a4a'), rgb('bf8a35'), { pediment: rgb('9c7034') }),
  red: roof(rgb('cf9130'), rgb('4c6a4a'), rgb('bf8a35')),
  low: roof(rgb('b9762c'), rgb('56603f'), rgb('b17a34'), { line: null }),
  chan: roof(rgb('c9782c'), rgb('46605a'), rgb('a9763f'), { pediment: rgb('8f6a30') }),
  phochani: roof(rgb('cc8436'), rgb('56704f'), rgb('9d7c44'), { pediment: rgb('a8813a') }),
  dark: roof(rgb('6e3a2c'), rgb('5b6340'), rgb('6e4632'), { line: null }),
  silver: roof(rgb('c07030'), rgb('35493d'), rgb('b0702f'), { pediment: rgb('7c2c22') }),
  damnak: roof(rgb('d79f2c'), rgb('3f7560'), rgb('c4952f')),
};
const SPIRE = { gold: rgb('d6aa4a'), tile: rgb('c4853a'), shade: rgb('b98d38') };
const PILLAR = { shaft: WHITE, cap: rgb('a4a5a3'), foot: rgb('e6cf8d') };
const WALL = { wall: rgb('ebe4d2'), leaf: BROWN, panel: rgb('7a4a2a'), frame: rgb('f0ebde'), crown: GREY, capital: GREY };
/** The frame of the model itself: u along +X, v along +Z. */
const PLAZA = facade([0, 0], [1, 0]);
const side = (ring, i) => [ring[i], ring[(i + 1) % ring.length]];

// ---------------------------------------------------------------------------------- the Throne Hall

/** Outline of the column line of nave, transept and west bay; the nave's front is +u. */
const plus = (E, W, a, b, c) => [[-b, c], [b, c], [b, a], [E, a], [E, -a], [b, -a], [b, -c], [-b, -c], [-b, -a], [-W, -a], [-W, a], [-b, a]];
const NAVE = { E: 48.4, a: 11.35, b: 12, c: 16.5 },
  FLOOR = 3.95;
function throne(out, d) {
  const F = PLAZA,
    Q = plus(NAVE.E, 19.2, NAVE.a, NAVE.b, NAVE.c);
  terrace(out, F, offset(Q, 1.9), FLOOR, { wall: YELLOW, coping: COPING, vents: d > 1 ? 6.1 : 0 }, d);
  const W = offset(Q, -3.05);
  walls(out, F, W, FLOOR, d ? 12.4 : 13.2, { bay: 3.12, head: 3.7, look: WALL, crown: 1.75, pilasters: true }, d);
  // The lowest eave steps down toward the front, first on the long sides of the nave.
  const [back, mid, front] = [12, 11.5, 11.05];
  const steps = { 2: [[0.42, back], [0.76, mid], [1, front]], 3: [[1, front]], 4: [[0.24, front], [0.58, mid], [1, back]] };
  const low = [offset(Q, -2.4), offset(Q, 1.15)],
    high = [offset(Q, -5.5), offset(Q, -2.05)];
  if (d === 0) leanTo(out, F, offset(Q, -6.1), low[1], 15.6, 11.7, L.throne, 0);
  else {
    leanTo(out, F, ...low, 13.25, back, L.low, d, { ceiling: offset(Q, -3), steps, fringe: true });
    leanTo(out, F, ...high, 15.5, 13.55, L.low, d, { horns: true });
  }
  gables(
    out,
    F,
    [0, 0],
    {
      e: [[4.4, 30.6, 5.4, 20.4, 3], [5.9, 29.2, 5.6, 18.8, 2], [9.8, 27.4, 5.9, 16.8, 1], [40.3, 26.2, 6.05, 15.5], [43.7, 25.1, 5.7, 15.15, 1]],
      w: [[4.4, 30.6, 5.4, 20.4, 3], [5.9, 29.2, 5.6, 18.8, 2], [9.8, 27.6, 5.9, 16.8, 1], [14, 26.6, 6, 15.9]],
      s: [[4.4, 30.6, 5.4, 20.4, 3], [5.9, 29.2, 5.6, 18.8, 2], [9.7, 27.6, 5.9, 16.8, 1], [12.7, 26.6, 6, 15.9]],
      n: [[4.4, 30.6, 5.4, 20.4, 3], [5.9, 29.2, 5.6, 18.8, 2], [9.7, 27.6, 5.9, 16.8, 1], [12.7, 26.6, 6, 15.9]],
    },
    15.2,
    L.throne,
    d,
    { chofa: 3.6, recess: 0.95, band: 1.3 },
  );
  crown(out, [0, 0], { neck: [21, 2.3], cornice: [31, 32.7, 3.2], tiers: [[34, 2.6], [36, 2.1], [38.3, 1.72], [40.7, 1.42], [42.3, 1.24]], cap: [45.4, 1.06], faces: [46, 49.1, 1.05], ring: 55.4, tip: 59 }, SPIRE, d);
  for (const s of [1, -1]) pavilion(out, facade([0, s * 18.4], [s, 0]), d);
  rear(out, d);
  if (d < 1) return;
  // Columns: thirteen along each side of the nave, eight across the front, the galleries of the transept.
  const points = [],
    bay = (NAVE.E - NAVE.b) / 12;
  for (const s of [1, -1]) {
    for (let i = 0; i <= 12; i++) if (d > 1 || i % 2 === 0) points.push([NAVE.b + i * bay, s * NAVE.a, i === 12 ? 1 : 0, s]);
    for (const e of [1, -1]) points.push([e * NAVE.b, s * 14, e, 0], [e * NAVE.b, s * NAVE.c, e, s], [e * 8.7, s * NAVE.c, 0, s]);
    points.push([-NAVE.b, s * NAVE.a, -1, s], [-15.6, s * NAVE.a, 0, s]);
  }
  for (let i = 1; i < 7; i++) points.push([NAVE.E, NAVE.a - (i * 2 * NAVE.a) / 7, 1, 0]);
  const top = (u, v) => (Math.abs(v) > NAVE.a + 0.1 || u < 27 ? back : u < 39.5 ? mid : front) - 0.34;
  columns(out, F, points, FLOOR + 0.05, 11.7, 0.31, PILLAR, d, { top });
  // Balustrades between them, open at the stairs.
  const rail = { rail: YELLOW, gap: rgb('6d5630') };
  const run = (p, q, n) => {
    for (let k = 0; k < (d > 2 ? n : 1); k++) {
      const m = d > 2 ? n : 1,
        lerp = (t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      balustrade(out, F, lerp(k / m), lerp((k + 1) / m), FLOOR, 1.25, rail, d);
    }
  };
  const { E, a, b, c } = NAVE;
  run([b, a], [E, a], 12);
  run([E, -a], [b, -a], 12);
  run([E, a], [E, 4.6], 2);
  run([E, -4.6], [E, -a], 2);
  for (const s of [1, -1]) {
    run(s > 0 ? [b, c] : [b, -a], s > 0 ? [b, a] : [b, -c], 2);
    run(s > 0 ? [5.6, c] : [b, -c], s > 0 ? [b, c] : [5.6, -c], 2);
  }
  stairs(out, d);
}

function stairs(out, d) {
  const E = NAVE.E + 2.2,
    tread = rgb('7d4a40');
  const front = facade([E, 0], [0, -1]);
  flight(out, 'stone', front, 4.6, { foot: 6.4, head: 0, y: 0, Y: FLOOR, tread, cheek: YELLOW, cheekSlot: 'plaster', d, step: 0.2, rail: 0.25 });
  if (d > 1)
    for (const s of [1, -1]) {
      // The pale coping on the yellow cheeks: a band down the outer side and a top a little wider than the cheek.
      const [i, o] = [s * 4.56, s * 4.98],
        band = [front.P(o, -0.12, 6.6), front.P(o, FLOOR - 0.12, 0), front.P(o, FLOOR + 0.3, 0), front.P(o, 0.3, 6.6)],
        lid = [front.P(i, 0.3, 6.6), front.P(o, 0.3, 6.6), front.P(o, FLOOR + 0.3, 0), front.P(i, FLOOR + 0.3, 0)];
      for (const q of [band, lid]) quad4(out, 'plaster', ...(s > 0 ? q : q.reverse()), COPING);
    }
  // Two side flights that climb along the nave from beside the transept.
  for (const s of [1, -1]) {
    const n = d === 3 ? 18 : 1,
      z0 = NAVE.a + 2.2,
      z1 = z0 + 2.6;
    for (let i = 0; i < n; i++) {
      const [x, X] = [15.2 + (6.6 * i) / n, 15.2 + (6.6 * (i + 1)) / n],
        [y, Y] = [(FLOOR * i) / n, (FLOOR * (i + 1)) / n];
      const q = (xx, yy, z) => [xx, yy, s * z];
      if (n > 1) {
        const r = [q(x, y, z0), q(x, y, z1), q(x, Y, z1), q(x, Y, z0)],
          t = [q(x, Y, z0), q(x, Y, z1), q(X, Y, z1), q(X, Y, z0)];
        quad4(out, 'stone', ...(s > 0 ? r : r.reverse()), tread);
        quad4(out, 'stone', ...(s > 0 ? t : t.reverse()), tread);
      } else {
        const t = [q(x, y, z0), q(x, y, z1), q(X, Y, z1), q(X, Y, z0)];
        quad4(out, 'stone', ...(s > 0 ? t : t.reverse()), tread);
      }
    }
    // The outer cheek with its coping, and the landing.
    const o = (x, y, D) => [x, y, s * (z1 + D)];
    const face = [o(15, GROUND, 0.35), o(24.5, GROUND, 0.35), o(24.5, FLOOR + 0.3, 0.35), o(21.8, FLOOR + 0.3, 0.35), o(15, 0.7, 0.35)];
    const inner = face.map(([x, y]) => o(x, y, 0));
    const poly = (p, c, flip) => {
      for (let i = 1; i + 1 < p.length; i++) tri(out, 'plaster', ...(flip ? [p[0], p[i + 1], p[i]] : [p[0], p[i], p[i + 1]]), c);
    };
    poly(face, YELLOW, s < 0);
    poly(inner, YELLOW, s > 0);
    for (const [i, j] of [[4, 3], [3, 2]]) {
      const q = [face[i], face[j], inner[j], inner[i]];
      quad4(out, 'plaster', ...(s > 0 ? q : q.reverse()), COPING);
    }
    const e = [inner[0], face[0], face[4], inner[4]],
      g = [face[1], inner[1], inner[2], face[2]];
    quad4(out, 'plaster', ...(s > 0 ? e : e.reverse()), YELLOW);
    quad4(out, 'plaster', ...(s > 0 ? g : g.reverse()), YELLOW);
    const deck = [o(21.8, FLOOR, 0), o(24.5, FLOOR, 0), [24.5, FLOOR, s * z0], [21.8, FLOOR, s * z0]];
    quad4(out, 'plaster', ...(s > 0 ? deck : deck.reverse()), COPING);
  }
  if (d < 2) return;
  // Seated lions and the hooded nagas at the foot of the front stairs.
  for (const s of [1, -1]) {
    const x = E + 6.6,
      z = s * 5;
    lathe(out, 'stone', [x, z], [[GROUND, 0.75, 0.75], [0.7, 0.75, 0.75]], 4, YELLOW);
    const G = facade([x + 0.1, z], [0, -1]);
    const hood = [[-0.3, 0.7], [0.3, 0.7], [0.7, 1.8], [0.78, 2.6], [0.45, 3.4], [0, 3.8], [-0.45, 3.4], [-0.78, 2.6], [-0.7, 1.8]];
    for (let i = 1; i + 1 < hood.length; i++) tri(out, 'stone', G.P(...hood[0], 0.2), G.P(...hood[i], 0), G.P(...hood[i + 1], 0), WHITE);
    lathe(out, 'stone', [x + 0.25, z], [[0.7, 0.42, 0.42], [1.7, 0.3, 0.3], [2.7, 0.22, 0.22], [3, 0, 0]], d === 3 ? 6 : 4, WHITE, { capTop: false });
  }
}

/** The two-storeyed pavilion with its own spire at an end of the transept; F's normal faces outward. */
function pavilion(out, F, d) {
  const R = d ? [[-3.3, 4], [3.3, 4], [3.3, 2.9], [5, 2.9], [5, -3.6], [-5, -3.6], [-5, 2.9], [-3.3, 2.9]] : rect(5, 4.1, 0, -0.8);
  terrace(out, F, offset(R, 1.9), FLOOR, { wall: YELLOW, coping: COPING }, Math.min(d, 2));
  walls(out, F, R, FLOOR, 11.8, { bay: 5, sill: 1.1, head: 4, wide: 1.6, look: WALL, crown: 1.9, edges: d ? [0, 2, 3, 5, 6] : [] }, d);
  const up = offset(R, -0.15);
  if (d > 0) bands(out, 'plaster', F, up, [[11.6, 0, WALL.wall], [14.4, 0, WALL.wall]]);
  if (d > 2)
    for (const i of [0, 3, 5]) {
      // Barred openings under the upper eave.
      const [p, q] = side(up, i),
        l = Math.hypot(q[0] - p[0], q[1] - p[1]),
        W = facade([at(F, p, 0)[0], at(F, p, 0)[2]], dirIn(F, p, q));
      for (let k = 0; k < 9; k++) quad4(out, 'wood', W.P(l * 0.26 + k * l * 0.055, 12.9, 0.06), W.P(l * 0.26 + k * l * 0.055 + 0.16, 12.9, 0.06), W.P(l * 0.26 + k * l * 0.055 + 0.16, 13.9, 0.06), W.P(l * 0.26 + k * l * 0.055, 13.9, 0.06), BROWN);
    }
  if (d > 0) leanTo(out, F, offset(R, -0.1), offset(R, 1.35), 12.6, 11.75, L.low, d, { ceiling: R });
  leanTo(out, F, offset(R, -1.1), offset(R, 1.25), 15.9, d ? 14.3 : 11.9, L.red, d, { ceiling: up });
  const wing = [[3, 23.4, 3.1, 16.8, 2], [5.1, 22.8, 3.3, 15.7]];
  gables(out, F, [0, 0], { e: wing, w: wing, s: [[2.4, 23.4, 3.1, 16.8, 2], [4.5, 22.8, 3.2, 15.7]], n: [[4, 23.2, 3.1, 16]] }, 15.4, L.red, d, { chofa: 2.6, band: 0.7, recess: 0.75 });
  const o = F.P(0, 0, 0);
  crown(out, [o[0], o[2]], { neck: [20.5, 1.45], cornice: [23.4, 24.6, 2], tiers: [[25.7, 1.7], [27.1, 1.25], [28.6, 0.98], [30.1, 0.76]], cap: [31.8, 0.62], ring: 36.6, tip: 41.5 }, SPIRE, Math.max(0, d));
}

/** The rear wing of the Throne Hall, plain: no open photograph shows it. */
function rear(out, d) {
  const F = facade([-27.1, 0], [0, -1]),
    r = Math.min(d, 2),
    R = rect(18.4, 6.9);
  terrace(out, F, offset(R, 1), FLOOR, { wall: YELLOW, coping: COPING }, r);
  walls(out, F, R, FLOOR, 10.6, { bay: 4.6, sill: 1, head: 3.6, look: WALL, crown: 1.4, edges: [0, 2] }, r);
  leanTo(out, F, rect(14.6, 4.7), offset(R, 1), 13.3, 10.5, L.red, d);
  const arm = [[15.6, 19.6, 5, 13.2]];
  gables(out, F, [0, 0], { e: arm, w: arm }, 13, L.red, d, { chofa: 2.4 });
  const T = rect(6, 4.7, -40.9);
  block(out, 'plaster', PLAZA, T, GROUND, 8.4, WALL.wall);
  leanTo(out, PLAZA, rect(6.2, 0.6, -40.9), offset(T, 0.9), 12, 8.2, L.red, d, { horns: false });
  quad4(out, 'tile', ...rect(6.2, 0.6, -40.9).map((p) => at(PLAZA, p, 12)), rgb('b58a35'));
}

// ---------------------------------------------------------------------------------- the Chanchhaya Pavilion

function chanchhaya(out, d) {
  const F = facade([133.18, -76.25], [0.0883, -0.9961]),
    floor = 5.9,
    R = rect(23, 9.5);
  terrace(out, F, offset(R, 0.7), floor, { wall: rgb('e6cd92'), coping: CREAM }, Math.min(d, 2));
  if (d < 2) walls(out, F, rect(21, 7.6), floor, 13.4, { bay: 4, look: { ...WALL, wall: d ? rgb('b4aa94') : CREAM }, head: 5, wide: 2 }, 0);
  else {
    // An open hall: its core stands back between two rows of columns.
    const core = rect(d > 2 ? 9 : 9.4, 4.4, 0, -2.4);
    walls(out, F, core, floor, 14.6, { bay: 4.4, look: { ...WALL, wall: rgb('e5dbc2') }, head: 4.4, wide: 2, pilasters: false }, d);
    quad4(out, 'plaster', F.P(-21, 14.6, 7.6), F.P(-21, 14.6, -7.6), F.P(21, 14.6, -7.6), F.P(21, 14.6, 7.6), base.soffit);
  }
  const low = [rect(21.8, 7), rect(24.3, 11.1)],
    high = [rect(19.8, 5.1), rect(22.3, 7.5)];
  if (d === 0) leanTo(out, F, high[0], low[1], 17.9, 12.3, L.chan, 0);
  else {
    leanTo(out, F, ...low, 15.3, 12.3, L.chan, d, { ceiling: rect(20.5, 7) });
    leanTo(out, F, ...high, 17.9, 15.5, L.chan, d);
  }
  const wing = [[4.3, 26.2, 5, 19.6, 2], [8.6, 24.8, 5.3, 18.3, 1], [15.8, 23.7, 5.4, 17.9], [19.7, 22.7, 5.3, 17.6, 1]],
    front = [[4, 26.2, 4.4, 19.6, 2], [8.4, 24, 4.4, 17.6]];
  gables(out, F, [0, 0], { e: wing, w: wing, s: front, n: front }, 17.4, L.chan, d, { chofa: 2.8, band: 1.1 });
  const o = F.P(0, 0, 0);
  crown(out, [o[0], o[2]], { neck: [20, 2.7], cornice: [24.6, 25.9, 3.5], tiers: [[27.2, 2.9], [28.5, 2.45], [30.7, 1.75], [32.8, 1.28], [35, 0.95]], cap: [37.1, 0.68], ring: 42.3, tip: 46 }, SPIRE, d);
  // The low walled court before its north corner, with white battlements.
  const court = rect(4.1, 3.9, 19.6, 14.5);
  if (d) block(out, 'plaster', F, court, GROUND, d > 1 ? 2.7 : 4.1, d > 1 ? rgb('e6cd92') : CREAM, CREAM);
  if (d > 1) for (const i of [3, 0, 1]) balustrade(out, F, ...side(court, i), 2.7, 1.4, { rail: WHITE, gap: rgb('a9aca8') }, d);
  if (d < 1) return;
  const points = [],
    n = d > 1 ? 13 : 6;
  for (let i = 0; i <= n; i++) for (const s of [1, -1]) points.push([-22.6 + (45.2 * i) / n, s * 9.1, i === 0 ? -1 : i === n ? 1 : 0, s]);
  if (d > 1) for (const v of [-4.6, 0, 4.6]) for (const s of [1, -1]) points.push([s * 22.6, v, s, 0]);
  if (d > 1) for (let i = 1; i < 6; i++) for (const s of [1, -1]) if (d > 2 || i % 2) points.push([-22.6 + (45.2 * (i * 2 + 0.5)) / 13, s * 5.6]);
  columns(out, F, points, floor, 12, 0.32, { shaft: WHITE, cap: rgb('b9b6a8'), foot: WHITE }, d);
  const rail = { rail: rgb('e8e2d0'), gap: rgb('8f9a98') };
  R.forEach((_, i) => {
    const [p, q] = side(rect(22.6, 9.1), i);
    balustrade(out, F, p, q, floor, 1, rail, d);
  });
  if (d < 2) return;
  // The dancers' platform to the boulevard over its dark passage, and the blind panels of the base.
  const B = rect(8, 1.8, 0, 12);
  block(out, 'plaster', F, B, GROUND, 5, rgb('e6cd92'), CREAM);
  for (const i of [3, 0, 1]) {
    const [p, q] = side(B, i);
    balustrade(out, F, p, q, 5, 1, rail, d);
  }
  for (const u of [-3.1, 3.1]) quad4(out, 'wood', F.P(u - 2.4, 0, 13.86), F.P(u + 2.4, 0, 13.86), F.P(u + 2.4, 3.7, 13.86), F.P(u - 2.4, 3.7, 13.86), rgb('3d3a38'));
  for (const s of [1, -1])
    for (let i = 0; i < 6; i++) {
      const u = s * (9.6 + i * 2.35);
      quad4(out, 'plaster', F.P(u - 0.45, 1.2, 10.32), F.P(u + 0.45, 1.2, 10.32), F.P(u + 0.45, 3.7, 10.32), F.P(u - 0.45, 3.7, 10.32), rgb('9fb0a8'));
      tri(out, 'plaster', F.P(u - 0.45, 3.7, 10.32), F.P(u + 0.45, 3.7, 10.32), F.P(u, 4.5, 10.32), rgb('9fb0a8'));
    }
}

// ---------------------------------------------------------------------------------- the Phochani Pavilion

function phochani(out, d) {
  const F = facade([67.1, 81.5], [-0.99985, -0.0174]),
    floor = 1.7,
    wall = rgb('ecdba6');
  terrace(out, F, rect(17.6, 9.3), floor, { wall: rgb('e9ddb4'), coping: CREAM }, Math.min(d, 2));
  const look = { ...WALL, wall, leaf: rgb('b98f5c'), panel: rgb('8a5f38'), frame: rgb('f0e2b4') };
  if (d < 2) walls(out, F, rect(15.6, 7.6), floor, 7.3, { look: { ...look, wall: rgb('8c7656') } }, 0);
  else {
    // The closed room on the right of the front, the open floor on the left.
    walls(out, F, rect(4.25, 5.6, 8.05, 2.2), floor, 7.2, { bay: 4.1, sill: 0.9, head: 3.5, wide: 1.6, look, crown: 1.1, pilasters: false }, d);
    quad4(out, 'plaster', F.P(-15.6, 7.9, 7.6), F.P(-15.6, 7.9, -7.6), F.P(15.6, 7.9, -7.6), F.P(15.6, 7.9, 7.6), rgb('7c5a3c'));
  }
  leanTo(out, F, rect(13.1, 5), rect(18.4, 10.2), 11, 6.9, L.dark, d, { ceiling: rect(15.6, 7.6) });
  const wing = [[2.5, 20.1, 4.6, 12.6, 2], [4.9, 19.4, 5, 11.6, 1], [11.2, 18.6, 5.2, 11.2], [13.7, 17.9, 5.1, 11, 1]],
    front = [[2.5, 20.1, 4.6, 12.6, 2], [5.7, 18.6, 4.9, 12.4]];
  gables(out, F, [0, 0], { e: wing, w: wing, s: front, n: front }, 10.8, L.phochani, d, { chofa: 2.6, band: 0.6 });
  if (d > 1)
    for (const s of [1, -1]) {
      // The gilded frieze under the front pediment.
      const q = [F.P(-4.4, 10.8, s * 5.25), F.P(4.4, 10.8, s * 5.25), F.P(4.4, 12.5, s * 5.25), F.P(-4.4, 12.5, s * 5.25)];
      quad4(out, 'gold', ...(s > 0 ? q : q.reverse()), rgb('c0983f'));
    }
  const o = F.P(0, 0, 0);
  crown(out, [o[0], o[2]], { neck: [18.6, 1.9], cornice: [19.7, 20.2, 2.15], tiers: [[21, 1.75], [21.9, 1.4], [22.9, 1.08], [24.2, 0.84], [25.6, 0.66]], cap: [27.1, 0.56], ring: 30, tip: 31.4 }, SPIRE, d);
  if (d < 1) return;
  const points = [],
    r = 0.3;
  for (const s of [1, -1]) {
    for (const u of [-16.3, -12, -4, 4, 12.2, 16.3]) points.push([u, s * 8.3]);
    if (d > 1) for (const u of [-16.3, 16.3]) points.push([u, s * 2.8]);
    if (d > 1) for (const u of [-13, -8.5, -3.6, 1.5]) points.push([u, s * 5.2]);
  }
  columns(out, F, points, floor, 7, r, { shaft: rgb('ecd595'), cap: rgb('b88f5a'), foot: rgb('ecd595') }, Math.min(d, 2), { brackets: false });
  if (d < 2) return;
  const rail = { rail: rgb('dfe6e4'), gap: rgb('8fa3a4') };
  for (const s of [1, -1]) {
    const line = [[-16.3, 8.3], [-2.6, 8.3], [2.6, 8.3], [16.3, 8.3]].map(([u, v]) => [u * s, v * s]);
    balustrade(out, F, line[0], line[1], floor, 0.85, rail, d);
    balustrade(out, F, line[2], line[3], floor, 0.85, rail, d);
    balustrade(out, F, [16.3 * s, 8.3 * s], [16.3 * s, -8.3 * s], floor, 0.85, rail, d);
    const p = F.P(0, 0, s * 9.6);
    flight(out, 'stone', facade([p[0], p[2]], s > 0 ? F.along : F.along.map((c) => -c)), 2.4, { foot: 2.6, head: 0, y: 0, Y: floor, tread: rgb('b98e80'), cheek: CREAM, d, step: 0.17, rail: 0.35 });
  }
}

// ---------------------------------------------------------------------------------- the Silver Pagoda

function silver(out, d) {
  const F = facade([15.25, 160.4], [0.99999, 0.005]),
    floor = 3.2,
    marble = rgb('cbb6ab');
  // White terrace with its balustrade, wider under the porches at both ends.
  const T = [[-21.4, 12.2], [21.4, 12.2], [21.4, 8.2], [27.6, 8.2], [27.6, -8.2], [21.4, -8.2], [21.4, -12.2], [-21.4, -12.2], [-21.4, -8.2], [-27.6, -8.2], [-27.6, 8.2], [-21.4, 8.2]];
  terrace(out, F, T, floor, { wall: WHITE, coping: WHITE }, d);
  const look = { ...WALL, wall: WHITE, leaf: rgb('8e2128'), panel: rgb('a4472c'), frame: rgb('a9742d'), crown: rgb('8a4326'), capital: null };
  walls(out, F, rect(15.9, 6.6), floor, d ? 12.4 : 13.6, { bay: 3.05, sill: 0.8, head: 4.7, wide: 1.3, look, crown: 2.6, pilasters: false, tall: true }, d);
  const low = [rect(17.4, 7.8), rect(20.6, 11.1)],
    high = [rect(15, 5.4), rect(17.8, 8.2)];
  if (d === 0) leanTo(out, F, high[0], low[1], 15.9, 11.6, L.silver, 0);
  else {
    leanTo(out, F, ...low, 13.9, 11.6, L.silver, d, { ceiling: rect(15.9, 6.6), steps: d > 1 ? { 0: [[0.29, 11.6], [0.71, 12.2], [1, 11.6]], 2: [[0.29, 11.6], [0.71, 12.2], [1, 11.6]] } : {} });
    leanTo(out, F, ...high, 15.9, 14.1, L.silver, d);
  }
  const wing = [[2.5, 27.6, 4, 19.8, 2], [5.4, 26.3, 4.8, 18, 1], [12.3, 25, 5.6, 16], [15.6, 23.4, 5.4, 15.8, 1]],
    front = [[2.5, 27.6, 3.6, 19.8, 2], [6.1, 26.2, 4, 17.8]];
  gables(out, F, [0, 0], { e: wing, w: wing, s: front, n: front }, 15.6, L.silver, d, { chofa: 3, band: 0.8 });
  const o = F.P(0, 0, 0);
  crown(out, [o[0], o[2]], { neck: [21.5, 1.05], cornice: [28.5, 29.7, 1.65], tiers: [[30.9, 1.15], [32.4, 0.82]], cap: [35.1, 0.5], ring: 39, tip: 44 }, SPIRE, d);
  if (d < 1) return;
  // Flat-roofed porches before both ends.
  for (const s of [1, -1]) {
    const R = rect(3.9, 7, s * 23.2);
    block(out, 'gold', F, R, 10, 10.9, rgb('cf9f3a'));
    const points = [];
    for (const v of d > 1 ? [-6, -2.1, 2.1, 6] : [-6, 6]) points.push([s * 26.4, v], ...(d > 1 ? [[s * 22.8, v]] : []));
    columns(out, F, points, floor, 10, 0.4, { shaft: marble, cap: rgb('b4b3b0'), foot: WHITE }, d, { brackets: false });
  }
  const line = [];
  for (let k = 0; k < 6; k++) for (const s of [1, -1]) line.push(s * (3.05 + k * 3.2));
  const points = [];
  for (const s of [1, -1]) {
    for (const u of line) if (d > 1 || Math.abs(u) > 18 || Math.abs(Math.abs(u) - 9.45) < 0.1) points.push([u, s * 9.75, 0, s]);
    if (d > 1) for (const v of [-6.5, -2.2, 2.2, 6.5]) points.push([s * 19.05, v, s, 0]);
  }
  columns(out, F, points, floor, 11.4, 0.38, { shaft: marble, cap: rgb('a9a9a6'), foot: WHITE }, d, { top: (u, v) => (Math.abs(u) < 8.7 && Math.abs(v) > 9 ? 11.86 : 11.26) });
  if (d < 2) return;
  const rail = { rail: WHITE, gap: rgb('a9aca8') };
  T.forEach((_, i) => {
    const [p, q] = side(offset(T, -0.2), i);
    if (d > 2 || Math.hypot(q[0] - p[0], q[1] - p[1]) > 5) balustrade(out, F, p, q, floor, 1, rail, d);
  });
}

// ---------------------------------------------------------------------------------- smaller halls

/** One of the pair of small cross-gabled pavilions beside the Throne Hall; its front faces +X. */
function small(out, [x, z], d) {
  const F = facade([x, z], [1, 0]),
    r = Math.min(d, 2),
    R = rect(7.1, 3.9);
  terrace(out, F, offset(R, 0.35), 3.9, { wall: YELLOW, coping: CREAM, vents: d > 2 ? 4.7 : 0 }, r);
  walls(out, F, R, 3.9, 10.9, { bay: 2.75, sill: 0.9, head: 4.1, wide: 1.35, crown: 0.9, look: { ...WALL, wall: rgb('ead391'), frame: rgb('f0e0ac'), crown: rgb('d8b45c'), capital: GREY } }, d);
  if (d > 1) quad4(out, 'wood', F.P(7.5, 0, 1), F.P(7.5, 0, -1), F.P(7.5, 2.5, -1), F.P(7.5, 2.5, 1), rgb('4a3527'));
  leanTo(out, F, rect(5.8, 2.6), rect(8.4, 5.2), 12.9, 10.8, L.red, d, { ceiling: R });
  const front = [[3, 18.8, 2.8, 13.8, 2], [6.7, 18, 3, 13.1]],
    cross = [[4, 17.9, 2.8, 13.1]];
  gables(out, F, [0, 0], { e: front, w: front, s: cross, n: cross }, 12.7, L.red, d, { chofa: 2.1, band: 0.5 });
}

/** Damnak Chan: a long yellow hall on the south side of the court with two crossing wings. */
function damnak(out, d) {
  const F = PLAZA,
    R = [[-20, 99.6], [0.4, 100], [0.7, 89.1], [-3.4, 89.1], [-3.4, 66.8], [1.8, 67], [2.2, 50.8], [-2.3, 50.7], [-2.3, 45.8], [-16.1, 45.6], [-16.3, 50.2], [-29.5, 50.1], [-30, 65.8], [-19.4, 66.1]];
  const wall = rgb('dcae48'),
    look = { ...WALL, wall, leaf: rgb('4a2f22'), panel: rgb('5d3c2a'), frame: wall, crown: wall, capital: null };
  const W = offset(R, -1.9);
  walls(out, F, W, GROUND, d ? 9.9 : 10.4, { bay: 3.6, sill: 0, head: 0 + 0.01, look, edges: [] }, d);
  if (d > 1)
    W.forEach((p, i) => {
      // Two storeys of dark windows.
      const q = W[(i + 1) % W.length],
        l = Math.hypot(q[0] - p[0], q[1] - p[1]),
        n = Math.round(l / 3.4),
        G = facade(p, [(q[0] - p[0]) / l, (q[1] - p[1]) / l]);
      for (let k = 0; k < n; k++) for (const [y, Y] of [[1.1, 3.3], [6.1, 8]]) quad4(out, 'wood', G.P(((k + 0.5) * l) / n - 0.55, y, 0.08), G.P(((k + 0.5) * l) / n + 0.55, y, 0.08), G.P(((k + 0.5) * l) / n + 0.55, Y, 0.08), G.P(((k + 0.5) * l) / n - 0.55, Y, 0.08), look.leaf);
    });
  leanTo(out, F, offset(R, -2.3), offset(R, 0.4), 11.3, 9.8, L.damnak, d, { horns: d > 2 });
  // The level strip between the lean-to roof and the gabled roofs, which are narrower than the hall.
  const S = offset(R, -2.2),
    p = (i) => F.P(S[i][0], 11.28, S[i][1]);
  for (const [i, j, k] of [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 13], [4, 5, 6], [4, 6, 7], [4, 7, 13], [13, 7, 10], [13, 10, 11], [13, 11, 12], [7, 8, 9], [7, 9, 10]]) tri(out, 'tile', p(i), p(j), p(k), rgb('b58a35'));
  const w = 5,
    cut = (x) => [[x - 1.6, 20.9, w, 11.8], [x, 20.1, w - 0.1, 11.5, 2]];
  gables(out, F, [-9.4, 58.4], { n: cut(11.6), e: cut(10.4), w: cut(19), s: [[26, 20.9, w, 11.8]] }, 11, L.damnak, d, { chofa: 2.8, band: 0.7, recess: 1.3 });
  gables(out, F, [-9.8, 94.4], { e: [[9, 19.4, 4.4, 11.8]], w: [[9, 19.4, 4.4, 11.8]], s: [[4.8, 20.9, w, 11.8]], n: [[12, 20.9, w, 11.8]] }, 11, L.damnak, d, { chofa: 2.8, recess: 1.2 });
  if (d < 2) return;
  const points = [],
    C = offset(R, -0.5);
  C.forEach((p, i) => {
    const q = C[(i + 1) % C.length],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      n = Math.max(1, Math.round(l / (d > 2 ? 4 : 5.5)));
    for (let k = 0; k < n; k++) points.push([p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n]);
  });
  columns(out, F, points, GROUND, 9.5, 0.28, { shaft: wall, cap: rgb('e3b64e'), foot: wall }, 2);
}

/** The Napoleon III Pavilion: a white iron house of two galleried storeys with a clock dome. */
function napoleon(out, d) {
  const F = PLAZA,
    iron = rgb('e3e6e6'),
    red = rgb('8d3b32'),
    glass = rgb('4f5a60'),
    lead = rgb('9aa5ab');
  const M = rect(9.6, 11.6, 14.2, 82.4),
    core = offset(M, -2);
  block(out, 'stone', F, M, GROUND, 1.3, red, rgb('a9a59b'));
  walls(out, F, core, 1.3, 11.4, { look: { ...WALL, wall: rgb('dfe0dc') } }, 0);
  // The red back building.
  const back = rect(3.6, 8.5, 1.6, 78.3);
  block(out, 'plaster', F, back, GROUND, 11.2, red, red);
  leanTo(out, F, rect(1.4, 6.2, 1.6, 78.3), back, 12.7, 11.2, { ...L.dark, barge: iron, eave: iron, soffit: iron }, Math.min(d, 1), { horns: false });
  leanTo(out, F, rect(3.2, 4.4, 14.2, 82.4), offset(M, 0.15), 14, 11.5, { ...L.dark, border: rgb('8f4632'), field: null, flat: rgb('8f4632'), barge: iron, eave: iron, soffit: iron }, d, { horns: false, ceiling: core });
  quad4(out, 'stone', F.P(11, 14, 86.8), F.P(17.4, 14, 86.8), F.P(17.4, 14, 78), F.P(11, 14, 78), rgb('9c9c98'));
  const dome = (p, y, r, h, drum) => {
    const n = d === 3 ? 12 : d === 2 ? 8 : 4;
    lathe(out, 'plaster', p, [[y, r, r], [y + drum, r, r]], n, iron, { capTop: false });
    lathe(out, 'gold', p, d > 1 ? [[y + drum, r * 1.08, r * 1.08], [y + drum + h * 0.4, r * 0.92, r * 0.92], [y + drum + h * 0.8, r * 0.5, r * 0.5], [y + drum + h, 0.06, 0.06]] : [[y + drum, r, r], [y + drum + h, 0, 0]], n, lead, { capTop: false });
  };
  dome([23.4, 82.4], 11.2, 2.3, 2.6, 0.7);
  if (d < 1) return;
  // The lookout on the roof: a little dome on thin posts.
  if (d > 1) {
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      lathe(out, 'plaster', [14.2 + Math.cos(a) * 1.05, 82.4 + Math.sin(a) * 1.05], [[14, 0.09, 0.09], [16.6, 0.09, 0.09]], 3, iron, { capTop: false });
    }
    dome([14.2, 82.4], 16.6, 1.25, 1.1, 0.3);
    for (let i = 0; i < 4; i++) balustrade(out, F, ...side(rect(3, 4.2, 14.2, 82.4), i), 14, 0.9, { rail: iron, gap: glass }, 2);
  }
  if (d < 2) return;
  // Bow under the clock, galleries on both floors, iron posts, arched windows.
  const ring = [[-9.6, 11.6], [9.6, 11.6], [9.6, 2.6], [11.4, 1.6], [11.4, -1.6], [9.6, -2.6], [9.6, -11.6], [-9.6, -11.6]].map(([u, v]) => [u + 14.2, v + 82.4]);
  const deck = (y, Y) => bands(out, 'plaster', F, ring, [[y, 0.1, iron], [Y, 0.1, iron]]);
  deck(5.9, 6.5);
  deck(10.7, 11.75);
  quad4(out, 'plaster', F.P(4.6, 6.5, 94), F.P(23.8, 6.5, 94), F.P(23.8, 6.5, 70.8), F.P(4.6, 6.5, 70.8), rgb('c9cbc7'));
  quad4(out, 'plaster', F.P(23.8, 6.5, 85), F.P(25.6, 6.5, 84), F.P(25.6, 6.5, 80.8), F.P(23.8, 6.5, 79.8), rgb('c9cbc7'));
  quad4(out, 'plaster', F.P(23.8, 1.3, 85), F.P(25.6, 1.3, 84), F.P(25.6, 1.3, 80.8), F.P(23.8, 1.3, 79.8), rgb('c9cbc7'));
  ring.slice(0, 7).forEach((p, i) => {
    const q = ring[i + 1],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      n = Math.max(1, Math.round(l / 2.9));
    for (let k = 0; k < n; k++) lathe(out, 'plaster', [p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n], [[GROUND, 0.1, 0.1], [11, 0.1, 0.1]], d > 2 ? 4 : 3, iron, { capTop: false });
    for (const y of [1.3, 6.5]) {
      const G = facade(p, [(q[0] - p[0]) / l, (q[1] - p[1]) / l]);
      quad4(out, 'plaster', G.P(0, y + 0.8, 0), G.P(l, y + 0.8, 0), G.P(l, y + 1, 0), G.P(0, y + 1, 0), iron);
      if (d > 2) for (let k = 0; k < Math.round(l / 0.55); k++) quad4(out, 'plaster', G.P(k * 0.55 + 0.1, y, 0), G.P(k * 0.55 + 0.2, y, 0), G.P(k * 0.55 + 0.2, y + 0.8, 0), G.P(k * 0.55 + 0.1, y + 0.8, 0), iron);
    }
  });
  core.forEach((p, i) => {
    if (i === 3) return;
    const q = core[(i + 1) % 4],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      n = Math.round(l / 3.2),
      G = facade(p, [(q[0] - p[0]) / l, (q[1] - p[1]) / l]);
    for (let k = 0; k < n; k++)
      for (const y of [1.4, 6.6]) {
        const u = ((k + 0.5) * l) / n,
          a = [[-0.75, 0.2], [0.75, 0.2], [0.75, 2.5], [0.5, 3.05], [0, 3.3], [-0.5, 3.05], [-0.75, 2.5]];
        for (let e = 1; e + 1 < a.length; e++) tri(out, 'wood', G.P(u + a[0][0], y + a[0][1], 0.06), G.P(u + a[e][0], y + a[e][1], 0.06), G.P(u + a[e + 1][0], y + a[e + 1][1], 0.06), glass);
      }
  });
  // The clock.
  const G = facade([25.75, 82.4], [0, -1]);
  const c = d > 2 ? 10 : 6;
  for (let i = 0; i < c; i++) {
    const [a, b] = [(i * 2 * Math.PI) / c, ((i + 1) * 2 * Math.PI) / c];
    tri(out, 'plaster', G.P(0, 12.8, 0.05), G.P(Math.cos(a) * 0.75, 12.8 + Math.sin(a) * 0.75, 0.05), G.P(Math.cos(b) * 0.75, 12.8 + Math.sin(b) * 0.75, 0.05), WHITE);
  }
}

function draw(out, d) {
  throne(out, d);
  chanchhaya(out, d);
  phochani(out, d);
  silver(out, d);
  small(out, [37.9, 42.2], d);
  small(out, [35.5, -40.8], d);
  damnak(out, d);
  napoleon(out, d);
}

const over = ['stone', 'plaster', 'wood', 'tile', 'gold'];
export const buildSkyline = layered(outward((out) => draw(out, 0), { maxTriangles: 1000 }), { over });
export const buildDistrict = layered(outward((out) => draw(out, 1), { maxTriangles: 3990 }), { over });
export const buildStreet = layered(outward((out) => draw(out, 2), { maxTriangles: 15900 }), { over });
export const buildCloseup = layered(outward((out) => draw(out, 3), { maxTriangles: 63600 }), { over });
