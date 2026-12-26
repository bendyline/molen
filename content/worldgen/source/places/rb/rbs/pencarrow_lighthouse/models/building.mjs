/**
 * Pencarrow Lighthouse, lit on 1 January 1859: a tapering octagonal tower of cast-iron plates painted white, a
 * bracketed gallery with a perforated floor, and an octagonal lantern whose landward panes are painted over.
 *
 * Frame: origin on the tower's axis, +Z through the door; faces are named by their azimuth from +Z toward +X, so
 * the door is face 0 and the plaque face 45. Y = 0 is the ground at the foot of the plinth and the tower's plates
 * start at Y = 0.42. Heights and radii come from two photographs whose cameras were solved together over some
 * seventy points, scaled to the published height of 11.5 m; the plates then come out 0.76 m high.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { fan, fbox, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { bar, line, pane, pick, polar, RAD, range, revolve, wall } from './dome.mjs';

export const surfaces = {
  iron: { slot: 'wall', graph: 'metal_painted', roughness: 0.62 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.55 },
  slab: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.6 },
};

const WHITE = rgb('f0f0ec'),
  SHADE = rgb('d9d9d4'),
  JOINT = rgb('c9c9c4'),
  INNER = rgb('c4c9c6'),
  CLOTH = rgb('e6e7e4'),
  GREY = rgb('74747d'),
  STEP = rgb('5f5f67'),
  POST = rgb('2f443d'),
  ROOF = rgb('2c3234'),
  VERDIGRIS = rgb('9fb8ae'),
  BALL = rgb('24322f'),
  BLACK = rgb('1c2022'),
  GLASS = rgb('809a95'),
  DARK = rgb('262e31'),
  PLAQUE = rgb('3f5148');

const FACES = range(8).map((i) => i * 45);
const APOTHEM = Math.cos(22.5 * RAD),
  HALF = Math.sin(22.5 * RAD);
/** The corner after face k, radius r, height y. */
const corner = (k, r, y) => polar((k + 22.5) * RAD, y, r);
/** An octagon turned round the axis with its corners at 22.5 degrees and every 45 after. */
const octagon = (out, slot, profile, color, options) => revolve(out, slot, profile, 8, color, { a0: 22.5 * RAD, a1: 382.5 * RAD, ...options });

const BASE = 0.42,
  DECK = 6.2,
  RAIL = 7.12,
  LIP = 9.7;
/** Radius to the corners of the tapering tower. */
const shaft = (y) => 2.56 - 0.168 * (y - BASE);
const PLATE = 0.76;
const LANTERN = 1.65,
  LEVELS = { dado: 7.47, sill: 7.93, mid: 8.63, head: 9.46 };

/** Wall frame of face a with its origin on the axis: u to the viewer's right, d the distance from the axis. */
const face = (a) => wall(a * RAD, 0);

/** The concrete plinth, and the path that leaves its corner beside the door in two steps. */
function plinth(out, detail) {
  octagon(out, 'slab', [[-2, 3.5], [0.35, 3.5]], GREY, { top: true });
  const F = wall(37 * RAD, 0, [0.98, 1.3]);
  // Frame along the path: d outward from a point under the plinth.
  for (const [d0, d1, top] of [[1.2, 3.55, 0.31], [3.55, 4.6, 0.17]]) fbox(out, 'slab', F, -0.55, 0.55, -1, top, d0, d1, detail ? GREY : STEP);
  if (detail < 2) return;
  // Lines left by the formwork.
  for (const y of [0.12, 0.24]) octagon(out, 'slab', [[y - 0.012, 3.5], [y, 3.518], [y + 0.012, 3.5]], STEP);
}

/** A window cut through a sloping face: a vertical sash with a hood whose ends drop beside it, and a sill. */
function sash(out, detail, a, y0, y1) {
  const F = face(a),
    w = 0.18,
    at = (y) => shaft(y) * APOTHEM,
    d = at(y1) - 0.05;
  if (detail < 2) {
    quad4(out, 'glass', F.P(-w, y0, at(y0) + 0.03), F.P(w, y0, at(y0) + 0.03), F.P(w, y1, at(y1) + 0.03), F.P(-w, y1, at(y1) + 0.03), DARK);
    return;
  }
  pane(out, 'glass', F, -w, w, y0, y1, d, DARK);
  for (const s of [-1, 1]) {
    // Reveal, then the frame of the sash.
    quad4(out, 'iron', F.P(s * w, y0, d), F.P(s * w, y0, at(y0)), F.P(s * w, y1, at(y1)), F.P(s * w, y1, d), SHADE);
    const [p, q] = s < 0 ? [-w, -w + 0.035] : [w - 0.035, w];
    fbox(out, 'trim', F, p, q, y0, y1, d, d + 0.03, WHITE);
    const [m, n] = s < 0 ? [-0.34, -0.27] : [0.27, 0.34];
    fbox(out, 'trim', F, m, n, y1 - 0.32, y1 + 0.08, at(y1) - 0.05, at(y1 - 0.32) + 0.04, WHITE, { bottom: true });
  }
  quad4(out, 'iron', F.P(-w, y0, d), F.P(w, y0, d), F.P(w, y0, at(y0)), F.P(-w, y0, at(y0)), SHADE);
  quad4(out, 'iron', F.P(-w, y1, at(y1)), F.P(w, y1, at(y1)), F.P(w, y1, d), F.P(-w, y1, d), SHADE);
  fbox(out, 'trim', F, -w, w, y0, y0 + 0.04, d, d + 0.03, WHITE);
  fbox(out, 'trim', F, -0.34, 0.34, y1 + 0.08, y1 + 0.16, at(y1) - 0.06, at(y1) + 0.1, WHITE, { bottom: true });
  fbox(out, 'trim', F, -0.29, 0.29, y0 - 0.08, y0 - 0.02, at(y0) - 0.05, at(y0) + 0.09, WHITE, { bottom: true });
}
const LOW = [2.03, 2.58],
  HIGH = [5.15, 5.67];
const windows = (a) => (a === 0 ? [HIGH] : a % 90 ? [] : [LOW, HIGH]);

/** One face of the tower with its openings cut out, from the plinth to the gallery. */
function plate(out, detail, a) {
  const F = face(a),
    at = (y) => shaft(y) * APOTHEM,
    half = (y) => shaft(y) * HALF;
  const holes = detail < 2 ? [] : [...(a === 0 ? [[BASE, 2.32, 0.53]] : []), ...windows(a).map(([p, q]) => [p, q, 0.18])];
  const part = (y0, y1, u0, u1) => quad4(out, 'iron', F.P(u0(y0), y0, at(y0)), F.P(u1(y0), y0, at(y0)), F.P(u1(y1), y1, at(y1)), F.P(u0(y1), y1, at(y1)), WHITE);
  const left = (y) => -half(y);
  let y = BASE;
  for (const [y0, y1, w] of holes) {
    if (y0 > y) part(y, y0, left, half);
    part(y0, y1, left, () => -w);
    part(y0, y1, () => w, half);
    y = y1;
  }
  part(y, DECK - 0.06, left, half);
  if (detail < 2) return;
  // Joints between the rings of plates.
  for (const i of range(7)) {
    const h = BASE + PLATE * (i + 1) - 0.03,
      cut = holes.find(([p, q]) => h > p - 0.03 && h < q + 0.03);
    const strip = (u0, u1) => quad4(out, 'trim', F.P(u0, h - 0.012, at(h) + 0.012), F.P(u1, h - 0.012, at(h) + 0.012), F.P(u1, h + 0.012, at(h) + 0.01), F.P(u0, h + 0.012, at(h) + 0.01), JOINT);
    if (!cut) strip(-half(h), half(h));
    else for (const s of [-1, 1]) strip(...(s < 0 ? [-half(h), -cut[2] - 0.17] : [cut[2] + 0.17, half(h)]));
  }
}

/** The double door, upright in its recess, under a sloping canopy on two curved brackets. */
function entrance(out, detail) {
  const F = face(0),
    at = (y) => shaft(y) * APOTHEM,
    [w, top] = [0.53, 2.32],
    d = at(2.42);
  if (detail < 2) {
    quad4(out, 'door', F.P(-w, BASE, at(BASE) + 0.03), F.P(w, BASE, at(BASE) + 0.03), F.P(w, top, at(top) + 0.03), F.P(-w, top, at(top) + 0.03), SHADE);
  } else {
    pane(out, 'door', F, -w, w, BASE, top, d, SHADE);
    for (const s of [-1, 1]) quad4(out, 'iron', F.P(s * w, BASE, d), F.P(s * w, BASE, at(BASE)), F.P(s * w, top, at(top)), F.P(s * w, top, d), SHADE);
    quad4(out, 'iron', F.P(-w, top, at(top)), F.P(w, top, at(top)), F.P(w, top, d), F.P(-w, top, d), SHADE);
    fbox(out, 'slab', F, -w, w, 0.3, BASE + 0.18, d, at(BASE) - 0.04, STEP);
    for (const s of [-1, 1]) {
      const [p, q] = s < 0 ? [-0.43, -0.012] : [0.012, 0.43];
      fbox(out, 'door', F, p, q, BASE + 0.2, top - 0.06, d, d + 0.05, WHITE);
      if (detail < 3) continue;
      for (const y of [BASE + 0.45, top - 0.36]) bar(out, 'trim', F.P(s * 0.4, y, d + 0.065), F.P(s * 0.1, y - 0.01, d + 0.065), 0.018, SHADE);
      line(out, 'trim', [F.P(s * 0.05, 1.32, d + 0.05), F.P(s * 0.06, 1.35, d + 0.1), F.P(s * 0.06, 1.47, d + 0.1), F.P(s * 0.05, 1.5, d + 0.05)], 0.012, SHADE);
    }
    if (detail === 3) bar(out, 'trim', F.P(0.06, 1.08, d + 0.07), F.P(0.42, 1.08, d + 0.07), 0.02, SHADE);
  }
  // Canopy.
  const [back, front] = [2.68, 2.46],
    [b, f] = [at(back) - 0.02, at(back) + 0.36],
    u = 0.7;
  const P = (x, y, k) => F.P(x, y, k);
  quad4(out, 'trim', P(-u, front, f), P(u, front, f), P(u, back, b), P(-u, back, b), WHITE);
  quad4(out, 'trim', P(-u, back - 0.04, b), P(u, back - 0.04, b), P(u, front - 0.04, f), P(-u, front - 0.04, f), SHADE);
  quad4(out, 'trim', P(-u, front - 0.04, f), P(u, front - 0.04, f), P(u, front, f), P(-u, front, f), WHITE);
  for (const s of [-u, u]) quad4(out, 'trim', P(s, back - 0.04, b), P(s, front - 0.04, f), P(s, front, f), P(s, back, b), WHITE);
  if (detail < 2) return;
  for (const s of [-0.62, 0.62]) {
    const foot = at(2.14);
    line(out, 'trim', [P(s, 2.12, foot + 0.02), P(s, 2.26, foot + 0.05), P(s, 2.39, foot + 0.15), P(s, 2.44, foot + 0.3)], 0.022, WHITE);
    bar(out, 'trim', P(s, 2.1, foot + 0.02), P(s, 2.64, at(2.64) + 0.01), 0.022, WHITE);
  }
}

/** The bronze plaque of 1959. */
function plaque(out, detail) {
  if (!detail) return;
  const F = face(45),
    at = (y) => shaft(y) * APOTHEM;
  const P = (u, y, d) => F.P(u, y, at(y) + d);
  const [u, y0, y1] = [0.245, 1.34, 1.66];
  quad4(out, 'trim', P(-u, y0, 0.03), P(u, y0, 0.03), P(u, y1, 0.03), P(-u, y1, 0.03), PLAQUE);
  if (detail < 3) return;
  for (const [a, b, c, d] of [[-u, y0, u, y0], [u, y0, u, y1], [u, y1, -u, y1], [-u, y1, -u, y0]]) quad4(out, 'trim', P(a, b, 0), P(c, d, 0), P(c, d, 0.03), P(a, b, 0.03), PLAQUE);
}

/** Gallery: floor plate, edge beam, brackets at the corners, joists between them and the railing. */
function gallery(out, detail) {
  const R = 2.73,
    under = DECK - 0.03;
  const r = shaft(DECK) - 0.02;
  octagon(out, 'iron', [[under, r], [under, R - 0.06], [DECK - 0.1, R - 0.06], [DECK - 0.1, R], [DECK + 0.03, R], [DECK + 0.03, R - 0.06], [DECK, R - 0.06], [DECK, LANTERN - 0.02]], WHITE);
  const sides = detail === 3 ? 13 : pick(detail, 0, 2, 6);
  for (const k of FACES) {
    const outer = (y, q = R - 0.04) => corner(k, q, y),
      next = (y, q = R - 0.04) => corner(k + 45, q, y);
    const mix = (t, y) => outer(y).map((v, i) => v + (next(y)[i] - v) * t);
    if (!detail) {
      // A single light band stands for the railing.
      for (const y of [RAIL]) bar(out, 'trim', outer(y), next(y), 0.05, WHITE);
      continue;
    }
    bar(out, 'trim', outer(RAIL), next(RAIL), pick(detail, 0, 0.03, 0.024, 0.022), WHITE);
    if (detail > 1) bar(out, 'trim', outer(DECK + 0.1), next(DECK + 0.1), 0.014, WHITE);
    bar(out, 'trim', outer(DECK), outer(RAIL), 0.026, WHITE);
    for (const i of range(sides)) bar(out, 'trim', mix((i + 1) / (sides + 1), DECK), mix((i + 1) / (sides + 1), RAIL), detail === 3 ? 0.012 : 0.016, WHITE, detail === 3 ? 4 : 3);
    if (detail === 3) bar(out, 'trim', outer(RAIL - 0.08), corner(k, R - 0.36, DECK), 0.012, WHITE);
    if (detail < 2) {
      bar(out, 'trim', corner(k, shaft(5.45), 5.45), corner(k, R - 0.35, under), 0.04, WHITE);
      continue;
    }
    // Bracket: a strap down the corner of the tower, an arm under the floor and a curved brace.
    const n = pick(detail, 0, 0, 4, 9),
      foot = 5.42,
      reach = R - 0.3;
    const w = (y) => shaft(y) + 0.03;
    bar(out, 'trim', corner(k, w(foot - 0.03), foot - 0.03), corner(k, w(under), under), 0.045, WHITE);
    bar(out, 'trim', corner(k, w(under), under - 0.05), corner(k, R - 0.08, under - 0.05), 0.045, WHITE);
    const curve = range(n + 1).map((i) => {
      const t = ((i / n) * Math.PI) / 2;
      return corner(k, w(foot) + (reach - w(foot)) * (1 - Math.cos(t)), foot + (under - 0.08 - foot) * Math.sin(t));
    });
    line(out, 'trim', curve, 0.032, WHITE);
    const F = face(k),
      in0 = shaft(under) * APOTHEM;
    bar(out, 'trim', F.P(0, under - 0.04, in0), F.P(0, under - 0.04, (R - 0.06) * APOTHEM), 0.036, WHITE);
    if (detail < 3) continue;
    const boss = corner(k, w(foot) + 0.02, foot - 0.05);
    fbox(out, 'trim', wall((k + 22.5) * RAD, w(foot) - 0.03), -0.11, 0.11, foot - 0.09, foot - 0.02, 0, 0.09, WHITE, { bottom: true });
    bar(out, 'trim', boss, [boss[0], boss[1] - 0.09, boss[2]], 0.03, WHITE);
    // The perforated floor plate, as fine rows of holes seen from below.
    for (const s of [-1, 1])
      for (const i of range(7)) {
        const d = in0 + 0.1 + i * 0.118,
          half = (d / APOTHEM) * HALF - 0.09;
        if (half < 0.16) continue;
        const m = Math.max(2, Math.round((half - 0.06) / 0.12));
        for (const j of range(m)) {
          const u = s * (0.09 + ((half - 0.09) * (j + 0.5)) / m);
          quad4(out, 'trim', F.P(u - 0.028, under - 0.012, d + 0.028), F.P(u - 0.028, under - 0.012, d - 0.028), F.P(u + 0.028, under - 0.012, d - 0.028), F.P(u + 0.028, under - 0.012, d + 0.028), JOINT);
        }
      }
  }
}

/** Faces of the lantern painted over on the landward side; the others are clear. */
const BLANK = new Set([0, 315]);

function lantern(out, detail) {
  const { dado, sill, mid, head } = LEVELS,
    d = LANTERN * APOTHEM,
    half = LANTERN * HALF;
  for (const a of FACES) {
    const F = face(a),
      blank = BLANK.has(a),
      low = a === 90 || a === 135 || a === 180 ? dado : sill;
    const white = blank ? head : low;
    pane(out, 'iron', F, -half, half, DECK, detail ? Math.min(white, dado) : white, d, WHITE);
    if (detail && white > dado) pane(out, 'iron', F, -half, half, dado, white, d, CLOTH);
    if (detail < 2) {
      if (!blank) pane(out, 'glass', F, -half, half, low, head, d, GLASS);
    } else {
      // Inside of the lantern, seen through the clear panes.
      const e = d - 0.05,
        h = (e / APOTHEM) * HALF;
      quad4(out, 'iron', F.P(h, DECK, e), F.P(-h, DECK, e), F.P(-h, white, e), F.P(h, white, e), INNER);
      quad4(out, 'iron', F.P(-half, white, d), F.P(half, white, d), F.P(h, white, e), F.P(-h, white, e), WHITE);
      // Raised panel and moulding on the iron below the panes.
      fbox(out, 'trim', F, -half + 0.05, half - 0.05, dado - 0.035, dado + 0.015, d, d + 0.04, WHITE, { bottom: true });
      for (const [u0, u1, y0, y1] of [[-0.48, 0.48, 7.28, 7.32], [-0.48, 0.48, 6.4, 6.44], [-0.48, -0.44, 6.44, 7.28], [0.44, 0.48, 6.44, 7.28]]) if (a !== 0) fbox(out, 'trim', F, u0, u1, y0, y1, d, d + 0.02, WHITE, { bottom: true });
    }
    if (detail) {
      const bars = [mid, head - 0.03, ...(blank || low === dado ? [sill] : []), ...(low === sill && !blank ? [sill] : [])];
      for (const y of bars) fbox(out, 'trim', F, -half, half, y - 0.022, y + 0.022, d - (detail > 1 ? 0.05 : 0), d + 0.03, POST, { bottom: true });
      const g = corner(a, LANTERN + 0.005, 0);
      const foot = a === 0 ? DECK : dado - 0.1;
      bar(out, 'trim', [g[0], foot, g[2]], [g[0], head, g[2]], 0.045, POST, detail === 3 ? 6 : 4);
    }
    if (detail > 1 && !blank) {
      // Thin tie rods cross the clear panes from corner to corner.
      const s = a % 90 ? 1 : -1,
        k = half - 0.08;
      bar(out, 'trim', F.P(-s * k, head - 0.05, d - 0.07), F.P(s * k * 0.8, low + 0.03, d - 0.07), 0.01, CLOTH, 3);
    }
  }
  if (detail > 1) {
    // Hatch to the gallery on the door side.
    const F = face(0);
    fbox(out, 'iron', F, -0.29, 0.29, DECK + 0.06, 8.26, d, d + 0.045, CLOTH);
    fbox(out, 'trim', F, -0.33, 0.33, 8.26, 8.31, d, d + 0.06, WHITE, { bottom: true });
    if (detail === 3) {
      bar(out, 'trim', F.P(-0.12, 8.06, d + 0.08), F.P(0.33, 8.1, d + 0.08), 0.02, WHITE);
      bar(out, 'trim', F.P(-0.18, 7.38, d + 0.09), F.P(-0.1, 7.55, d + 0.09), 0.016, WHITE);
      for (const y of [6.7, 7.75]) bar(out, 'trim', F.P(0.31, y - 0.07, d + 0.05), F.P(0.31, y + 0.07, d + 0.05), 0.025, WHITE);
    }
    // Ceiling of the lantern.
    fan(out, 'iron', FACES.map((k) => corner(k, LANTERN - 0.02, head)).reverse(), INNER);
    octagon(out, 'iron', [[DECK + 0.01, LANTERN - 0.05], [DECK + 0.012, 0]], INNER);
  }
}

/** Moulded eaves, the low dark roof, the ventilator ball with its cowl and the wind vane. */
function crown(out, detail) {
  const { head } = LEVELS;
  const eaves = detail > 1 ? [[head, LANTERN - 0.02], [head + 0.02, 1.69], [head + 0.1, 1.71], [head + 0.12, 1.77], [head + 0.18, 1.78], [head + 0.2, 1.81], [LIP, 1.82]] : [[head, LANTERN - 0.02], [head + 0.08, 1.8], [LIP, 1.82]];
  octagon(out, 'trim', eaves, WHITE);
  const roof = pick(detail, [[LIP, 1.82], [10.25, 0.98], [11.0, 0.2]], [[LIP, 1.82], [10.1, 1.2], [10.5, 0.66], [11.0, 0.2]], [[LIP + 0.03, 1.8], [9.92, 1.45], [10.14, 1.13], [10.38, 0.8], [10.65, 0.5], [10.95, 0.24]], [[LIP + 0.03, 1.8], [9.92, 1.45], [10.14, 1.13], [10.38, 0.8], [10.65, 0.5], [10.95, 0.24]]);
  if (detail > 1) octagon(out, 'trim', [[LIP, 1.82], [LIP + 0.03, 1.8]], VERDIGRIS);
  octagon(out, 'roof', roof, ROOF);
  const n = pick(detail, 5, 8, 12, 20);
  revolve(out, 'trim', detail > 1 ? [[10.86, 0.27], [10.98, 0.27], [11.03, 0.2], [11.3, 0.165], [11.36, 0.2], [11.42, 0.165]] : [[10.9, 0.22], [11.4, 0.17]], n, BALL);
  const ball = pick(detail, 2, 4, 7, 12);
  revolve(out, 'trim', range(ball + 1).map((i) => {
    const t = -Math.PI / 2 + (Math.PI * i) / ball;
    return [11.6 + 0.225 * Math.sin(t), Math.max(0, 0.225 * Math.cos(t))];
  }), n, BALL);
  bar(out, 'trim', [0, 11.78, 0], [0, 12.42, 0], detail > 1 ? 0.014 : 0.03, BLACK, 3);
  if (!detail) return;
  // Arrow of the vane.
  const A = (s, y) => polar(55 * RAD, y, s),
    y = 12.16;
  bar(out, 'trim', A(-0.32, y), A(0.3, y), 0.018, BLACK, 4);
  const plateAt = (points) => {
    for (let i = 1; i + 1 < points.length; i++) {
      const [p, q, r] = [points[0], points[i], points[i + 1]].map(([s, h]) => A(s, y + h));
      const o = [0.008 * Math.cos(55 * RAD), 0, -0.008 * Math.sin(55 * RAD)];
      const up = (v) => v.map((c, k) => c + o[k]),
        down = (v) => v.map((c, k) => c - o[k]);
      tri(out, 'trim', up(p), up(q), up(r), BLACK);
      tri(out, 'trim', down(p), down(r), down(q), BLACK);
    }
  };
  plateAt([[0.27, -0.075], [0.42, 0], [0.27, 0.075]]);
  if (detail > 1) for (const i of range(4)) plateAt([[-0.18 - i * 0.05, 0], [-0.25 - i * 0.05, -0.075], [-0.222 - i * 0.05, -0.075], [-0.152 - i * 0.05, 0], [-0.222 - i * 0.05, 0.075], [-0.25 - i * 0.05, 0.075]]);
  else plateAt([[-0.18, 0], [-0.36, -0.07], [-0.36, 0.07]]);
  // Cowl on the side of the ventilator and the two iron bars that lie over the roof from it.
  const C = wall(-64 * RAD, 0);
  fbox(out, 'trim', C, -0.12, 0.12, 11.22, 11.5, 0.12, 0.4, BALL, { bottom: true });
  for (const u of [-0.13, 0.13]) bar(out, 'trim', C.P(u, 10.98, 0.2), C.P(u, 9.93, 2.12), 0.03, BLACK);
}

function draw(out, detail) {
  plinth(out, detail);
  if (detail > 1) octagon(out, 'iron', [[0.34, 2.67], [0.38, 2.67], [BASE + 0.03, shaft(BASE + 0.03) - 0.001]], WHITE);
  for (const a of FACES) {
    plate(out, detail, a);
    if (detail) for (const [p, q] of windows(a)) sash(out, detail, a, p, q);
  }
  if (detail < 2) octagon(out, 'iron', [[0, 2.62], [BASE, 2.56]], WHITE);
  entrance(out, detail);
  plaque(out, detail);
  gallery(out, detail);
  lantern(out, detail);
  crown(out, detail);
}

const level = (detail, maxTriangles) => layered(outward((out) => draw(out, detail), { maxTriangles }), { over: ['slab', 'iron', 'roof', 'door', 'glass', 'trim'] });
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildStreet = level(2, 16000);
export const buildCloseup = level(3, 64000);
