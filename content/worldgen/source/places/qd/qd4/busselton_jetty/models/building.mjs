/**
 * Busselton Jetty, Western Australia: 1.8 km of timber jetty on pairs of braced piles, bent once, with a narrow
 * railway in the deck, a white railing on the western side, four blue boat sheds (the Interpretive Centre) near the
 * beach, two more over the underwater observatory, and the unrestored end that is left to the birds.
 *
 * Frame: origin on the jetty at the coordinate of the story, +X out to sea along the line from the beach to the far
 * end, +Z to the east; Y = 0 is sea level, the deck lies at DECK. The plan follows the map; heights are scaled from
 * photographs by the mapped length of the sheds. One recipe draws four levels: 0 skyline, 1 district, 2 street,
 * 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { fan, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam, lerp, post, solid, stations, steps, sweep, through } from './span.mjs';

export const surfaces = {
  timber: { slot: 'foundation', graph: 'wood_plain', roughness: 0.93 },
  board: { slot: 'wall', graph: 'wood_weatherboard', roughness: 0.75 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.7 },
  roof: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.5, metallic: 0.2 },
  steel: { slot: 'door', graph: 'metal_painted', roughness: 0.7, metallic: 0.3 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2 },
};
const PLANK = ['b3b0a8', 'aaa79e', 'bab7af', 'a6a298'].map(rgb),
  OLD = ['7d7466', '6f675a', '877e70'].map(rgb),
  EDGE = rgb('6f6759'),
  PILE = rgb('6a6153'),
  WET = rgb('37332c'),
  BRACE = rgb('5c5447'),
  CAP = rgb('655c4e'),
  WHITE = rgb('e9e8e3'),
  RUST = rgb('5a4339'),
  NAVY = rgb('4a5c7d'),
  NAVY_DIM = rgb('3f4f6c'),
  YELLOW = rgb('d3a650'),
  ROOF = rgb('bcc0c3'),
  PANE = rgb('2c3238'),
  LAMP = rgb('9ba1a3'),
  CRANE = rgb('332c29'),
  BOLLARD = rgb('cfc9b8'),
  SHAFT = rgb('8b8f8c');

const DECK = 3.4,
  HALF = 2.3, // of the deck
  SHORE = -860.5,
  WIDE = 758.6, // where the broad head begins
  HEAD_END = 860.6,
  END = 951;
const middle = through([[-861, 93.9], [-789, 77], [-696.6, 57.4], [-572.4, 29.9], [-470, 6.7], [-362, -17.2], [-300, -22.3], [-245.5, -25.4], [-137.4, -14.8], [0, -0.1], [98.8, 10.8], [295.1, 32.3], [410.2, 46.2], [571.6, 64.1], [680, 76], [WIDE, 84]]);
const headZ = (x) => 80.3 + (x - WIDE) * 0.1165;
const on = (line) => (x) => {
  const slope = line(x + 0.5) - line(x - 0.5),
    l = Math.hypot(1, slope);
  return { x, z: line(x), dx: 1 / l, dz: slope / l };
};
const jetty = on(middle),
  head = on(headZ);
/** A point `u` east of a line and `f` further out to sea, at height `y`. */
const beside = (p, u, y, f = 0) => [p.x - p.dz * u + p.dx * f, y, p.z + p.dx * u + p.dz * f];
/** A strip of constant section along a line, clockwise seen from the shore. */
const run = (out, at, xs, key, [u0, u1], [y0, y1], color, cap = true) => sweep(out, xs, (x) => [[u0, y0], [u0, y1], [u1, y1], [u1, y0]].map(([u, y]) => beside(at(x), u, y)), Array(4).fill([key, color]), cap ? [key, color] : undefined);
/** A level block square to a line. */
const slab = (out, p, key, [f0, f1], [u0, u1], [y0, y1], color) => solid(out, key, [y0, y1].map((y) => [[f0, u0], [f1, u0], [f1, u1], [f0, u1]].map(([f, u]) => beside(p, u, y, f))), color, { bottom: true });

/** The rails keep to the middle of the deck, but swing toward the platforms near the sheds and at the head. */
const trackZ = (x) => (x < -780 ? lerp([[SHORE, 93.4], [-845.4, 90.6], [-806, 81.6], [-780, middle(-780)]], x) : x > WIDE ? lerp([[WIDE, 84], [777, 84], [796, 83.9], [834.8, 88.4]], x) : middle(x));
const track = on(trackZ);

/** One bent: piles with a cap on top, crossed braces and a tie near the water. `us` lists the piles. */
function bent(out, p, us, detail, seed) {
  const [a, b] = [us[0], us.at(-1)],
    top = DECK - 0.75,
    thick = [0.9, 0.55, 0.42, 0.36][detail],
    bed = p.x < -800 ? -1.5 : -5;
  us.forEach((u, i) => {
    const lean = i === 0 ? -0.25 : i === us.length - 1 ? 0.25 : 0,
      foot = beside(p, u + lean, bed),
      headAt = beside(p, u, top);
    if (detail === 3) {
      const mid = beside(p, u + lean * 0.62, 0.55);
      beam(out, 'timber', foot, mid, thick, thick, WET);
      beam(out, 'timber', mid, headAt, thick, thick, PILE);
    } else beam(out, 'timber', foot, headAt, thick, thick, PILE, { sides: 3 });
  });
  if (detail === 0) return;
  beam(out, 'timber', beside(p, a - 0.45, top - 0.02), beside(p, b + 0.45, top - 0.02), detail === 1 ? 0.6 : 0.32, 0.4, CAP, { sides: detail === 3 ? 4 : 3, ends: detail === 3 });
  const low = 0.75,
    high = top - 0.35,
    w = detail === 1 ? 0.35 : 0.24,
    o = { sides: detail === 3 ? 3 : 2 };
  const pairs = us.length > 2 ? [[us[0], us[2]], [us.at(-1), us.at(-3)]] : [[a, b], [b, a]];
  pairs.forEach(([from, to], i) => {
    if (detail === 2 && i !== seed % 2 && us.length === 2) return;
    beam(out, 'timber', beside(p, from, low, i ? 0.2 : -0.2), beside(p, to, high, i ? 0.2 : -0.2), 0.1, w, BRACE, o);
  });
  if (detail === 3) beam(out, 'timber', beside(p, a - 0.3, 0.62), beside(p, b + 0.3, 0.62), 0.14, 0.26, WET, { sides: 3 });
}

/** A post and rail fence along a line at `u`; it stands on the outer side of the deck. */
function railing(out, at, x0, x1, u, detail) {
  if (detail === 0) return;
  const xs = stations([x0, x1], detail === 3 ? 28 : detail === 2 ? 40 : 60),
    n = Math.max(1, Math.round((x1 - x0) / [0, 0, 6.8, 2.35][detail] || 1));
  if (detail === 1) return run(out, at, xs, 'paint', [u - 0.05, u + 0.05], [DECK + 0.72, DECK + 1.12], WHITE);
  run(out, at, xs, 'paint', [u - 0.09, u + 0.09], [DECK + 1.02, DECK + 1.13], WHITE);
  run(out, at, xs, 'paint', [u - 0.04, u + 0.04], [DECK + 0.45, DECK + 0.6], WHITE);
  for (let i = 0; i <= n; i++) {
    const p = at(x0 + 0.1 + (i * (x1 - x0 - 0.2)) / n);
    beam(out, 'paint', beside(p, u, DECK - 0.45), beside(p, u, DECK + 1.03), 0.13, detail === 3 ? 0.15 : 0.22, WHITE, { sides: 3 });
  }
}

/** Planked deck in bays of slightly different shade, on stringers. */
function deck(out, at, x0, x1, [u0, u1], tones, detail, bay = 4.75) {
  const xs = stations([x0, x1], [90, 45, 26, 20][detail]);
  if (detail === 0) return run(out, at, xs, 'timber', [u0, u1], [DECK - 1.15, DECK], tones[0]);
  run(out, at, xs, 'timber', [u0, u1], [DECK - 0.2, DECK - 0.012], EDGE);
  const n = Math.max(1, Math.round((x1 - x0) / (bay * [0, 6, 3, 1][detail])));
  for (let i = 0; i < n; i++) {
    const [p, q] = [i, i + 1].map((k) => at(x0 + (k * (x1 - x0)) / n));
    fan(out, 'timber', [beside(p, u0, DECK), beside(p, u1, DECK), beside(q, u1, DECK), beside(q, u0, DECK)], tones[(i * 7 + ((i * i) % 5)) % tones.length]);
  }
  const lines = detail === 1 ? [[u0 + 0.35, u1 - 0.35]] : (u1 - u0 > 7 ? [0.6, 3.4, 6, 8.6, 11] : [0.6, 2.3, 4]).filter((d) => u0 + d < u1).map((d) => [u0 + d - 0.15, u0 + d + 0.15]);
  for (const line of lines) run(out, at, xs, 'timber', line, [DECK - 0.62, DECK - 0.2], CAP);
}

function lamp(out, p, u, detail) {
  if (detail < 2) return;
  const points = [[0, DECK - 0.3], [0, DECK + 5.4], [0.25, DECK + 6.5], [0.9, DECK + 7.2], [1.9, DECK + 7.45]];
  for (let i = 1; i < points.length; i++) {
    if (detail === 2 && i === 2) continue;
    const a = points[detail === 2 && i === 3 ? 1 : i - 1],
      b = points[i];
    beam(out, 'steel', beside(p, u + a[0], a[1]), beside(p, u + b[0], b[1]), 0.12, 0.12, LAMP, { sides: 3 });
  }
  slab(out, p, 'steel', [-0.12, 0.12], [u + 1.8, u + 2.4], [DECK + 7.38, DECK + 7.5], LAMP);
}

/** A house in its own frame: `o` is a corner on the deck, `e` runs along the jetty, the depth goes to its left. */
const frame = ([ox, oz], [ex, ez]) => (a, y, b) => [ox + ex * a - ez * b, DECK + y, oz + ez * a + ex * b];
const block = (out, P, key, [a0, a1], [y0, y1], [b0, b1], color) => solid(out, key, [y0, y1].map((y) => [P(a0, y, b0), P(a1, y, b0), P(a1, y, b1), P(a0, y, b1)]), color, { bottom: true });

/** A window in a white frame. `side` 0 faces the jetty (b = 0), 1 the far side (b = d), 2 the shore (a = 0). */
function pane(out, P, side, d, [c, y, w, h], detail) {
  const at = (s, v, t) => (side === 2 ? P(-t, v, s) : side === 0 ? P(s, v, -t) : P(s, v, d + t));
  const box = (key, hw, hh, t, color) => solid(out, key, [-0.05, t].map((k) => [at(c - hw, y - hh, k), at(c + hw, y - hh, k), at(c + hw, y + hh, k), at(c - hw, y + hh, k)]), color);
  box('paint', w / 2 + 0.13, h / 2 + 0.13, 0.05, WHITE);
  box('glass', w / 2, h / 2, detail === 3 ? 0.075 : 0.08, PANE);
}
function diamond(out, P, side, d, c, y, r, detail) {
  const at = (s, v, t) => P(s, v, side === 0 ? -t : d + t);
  const box = (key, q, t, color) => solid(out, key, [-0.05, t].map((k) => [at(c - q, y, k), at(c, y - q, k), at(c + q, y, k), at(c, y + q, k)]), color);
  box('paint', r + 0.2, 0.05, WHITE);
  box('glass', r, 0.08, PANE);
  if (detail === 3) for (const s of [-1, 1]) beam(out, 'paint', at(c - (s > 0 ? r : 0), y - (s > 0 ? 0 : r), 0.1), at(c + (s > 0 ? r : 0), y + (s > 0 ? 0 : r), 0.1), 0.06, 0.07, WHITE);
}

/** A boat shed with its gables on b = 0 and b = d. */
function shed(out, P, a0, w, d, eave, ridge, detail, color = NAVY) {
  const mid = a0 + w / 2,
    lift = (ridge - eave) / (w / 2);
  solid(out, 'board', [0, d].map((b) => [P(a0, 0, b), P(a0, eave, b), P(mid, ridge, b), P(a0 + w, eave, b), P(a0 + w, 0, b)]), color, { bottom: true });
  const over = detail === 0 ? 0 : 0.22,
    t = 0.12;
  for (const s of [-1, 1]) {
    const foot = [mid + s * (w / 2 + over), eave - lift * over + 0.03];
    solid(out, 'roof', [-over, d + over].map((b) => [P(mid, ridge + 0.03, b), P(mid, ridge + 0.03 + t, b), P(foot[0], foot[1] + t, b), P(foot[0], foot[1], b)]), ROOF, { bottom: true });
    if (detail < 2) continue;
    for (const b of [-over - 0.03, d + over + 0.03]) beam(out, 'paint', P(mid, ridge - 0.05, b), P(foot[0], foot[1] - 0.08, b), 0.05, 0.26, WHITE, { sides: detail === 3 ? 4 : 2, ends: detail === 3 });
  }
}

/** The Interpretive Centre: four sheds on their own piles, the third one with the entrance. */
function centre(out, detail) {
  const P = frame([-814.7, 90.3], [0.9729, -0.2311]),
    [w, gap, d] = [5.83, 1.16, 11];
  // Platform and piles under the sheds.
  block(out, P, 'timber', [0, 26.8], [-0.4, -0.02], [0, d], EDGE);
  const rows = steps(0.3, 26.5, detail === 3 ? 3.3 : detail === 2 ? 5.2 : 9),
    cols = detail === 3 ? [0.4, 3.8, 7.2, 10.6] : [0.4, 5.5, 10.6],
    base = DECK - 0.4,
    drop = (a, b, y) => { const [x, , z] = P(a, 0, b); return [x, y, z]; };
  if (detail > 0) for (const a of rows) {
    for (const b of cols) beam(out, 'timber', drop(a, b, -3), drop(a, b, base), 0.36, 0.36, PILE, { sides: detail === 3 ? 4 : 3 });
    if (detail < 2) continue;
    beam(out, 'timber', drop(a, 0.1, base - 0.2), drop(a, d - 0.1, base - 0.2), 0.3, 0.4, CAP, { sides: 3 });
    for (let i = 1; i < cols.length; i++) beam(out, 'timber', drop(a, cols[i - 1], 0.7), drop(a, cols[i], base - 0.35), 0.1, 0.26, BRACE, { sides: detail === 3 ? 3 : 2 });
  }
  if (detail === 3) for (const b of [0.4, 10.6]) for (let i = 1; i < rows.length; i++) beam(out, 'timber', drop(rows[i - 1], b, base - 0.35), drop(rows[i], b, 0.7), 0.1, 0.2, BRACE, { sides: 3 });
  for (let i = 0; i < 4; i++) {
    const a = i * (w + gap),
      mid = a + w / 2;
    shed(out, P, a, w, d, 3.5, 6.45, detail, i % 2 ? NAVY_DIM : NAVY);
    if (i < 3) {
      // Recessed link between two sheds, yellow toward the jetty.
      block(out, P, 'board', [a + w - 0.05, a + w + gap + 0.05], [0, 3.35], [0.5, d - 0.5], detail > 0 ? YELLOW : NAVY);
    }
    if (detail < 2) continue;
    if (i === 1 || i === 2) for (const side of [0, 1]) diamond(out, P, side, d, mid, 4.75, 0.72, detail);
    const west = [[[1.1, 1.75], [2.25, 1.75]], [], [[0.95, 1.75], [2.1, 1.75], [3.3, 1.75], [4.7, 1.75]], [[1, 1.75], [2.2, 1.75]]][i];
    for (const [c, y] of west) pane(out, P, 0, d, [a + (i === 0 || i === 3 ? w - c : c), y + 0.15, 0.5, 0.62], detail);
    const east = [[[1.6, 0.62, 1.4], [2.7, 0.62, 1.4], [4.7, 0.62, 1.4]], [[2, 0.5, 0.7], [3.4, 0.5, 0.7]], [[2.9, 3.6, 1]], [[1.8, 0.5, 0.7], [3, 0.5, 0.7]]][i];
    for (const [c, ww, h] of east) pane(out, P, 1, d, [a + c, 1.85, ww, h], detail);
  }
  if (detail < 2) return;
  for (let i = 0; i < 5; i++) pane(out, P, 2, d, [2.9 + i * 1.3, 2, 0.5, 1.25], detail);
  // Entrance of the second shed from the shore: door, side windows, lean-to roof with yellow cheeks.
  const a = w + gap;
  pane(out, P, 0, d, [a + w / 2, 1.15, 1.5, 2.1], detail);
  for (const s of [-1, 1]) pane(out, P, 0, d, [a + w / 2 + s * 1.45, 1.35, 0.7, 1.5], detail);
  solid(out, 'roof', [a - 0.9, a + w + 0.9].map((s) => [P(s, 3.35, 0), P(s, 3.45, 0), P(s, 2.75, -2.1), P(s, 2.65, -2.1)]), ROOF, { bottom: true });
  for (const s of [a - 0.8, a + w + 0.75]) block(out, P, 'board', [s - 0.05, s + 0.1], [0, 2.75], [-1.9, 0.1], YELLOW);
}

/** Two sheds side by side over the round shaft of the underwater observatory. */
function observatory(out, detail) {
  const P = frame([845.9, 85.1], [0.9933, 0.1158]),
    [w, l] = [5.5, 13.2];
  // The gables look along the jetty, so the frame of each shed is turned by a quarter.
  for (const k of [0, 1]) {
    const Q = (a, y, b) => P(b, y, k * (w + 0.4) + a);
    shed(out, Q, 0, w, l, 3, 5.6, detail, k ? NAVY_DIM : NAVY);
    if (detail < 2) continue;
    for (const c of [1.5, 4]) for (const side of [0, 1]) pane(out, Q, side, l, [c, 1.7, 0.6, 0.9], detail);
  }
  if (detail > 0) block(out, P, 'board', [0.5, l - 0.5], [0, 2.9], [w - 0.05, w + 0.45], YELLOW);
  if (detail < 1) return;
  const [cx, , cz] = P(l / 2, 0, w + 0.2);
  post(out, 'steel', [cx, cz], -8, DECK - 0.65, 4.75, [0, 8, 12, 20][detail], SHAFT);
}

/** The timber hand crane on its small platform beside the start of the jetty. */
function crane(out, detail) {
  const P = frame([-857.6, 98.6], [0.973, -0.231]);
  block(out, P, 'timber', [0, 14.2], [-0.55, 0], [0, 6.6], PLANK[3]);
  if (detail === 0) return;
  for (const a of [7, 13.8]) for (const b of [0.4, 6.2]) beam(out, 'timber', P(a, -5.4, b), P(a, -0.5, b), 0.36, 0.36, PILE, { sides: 3 });
  const [m, n] = [8, 3.4];
  solid(out, 'timber', [[0, 0.42], [5.3, 0.36], [5.7, 0.05]].map(([y, r]) => [P(m - r, y, n - r), P(m + r, y, n - r), P(m + r, y, n + r), P(m - r, y, n + r)]), CRANE);
  beam(out, 'timber', P(m, 0.9, n - 0.4), P(m, 6.7, n - 2.2), 0.3, 0.34, CRANE, { ends: true });
  beam(out, 'steel', P(m, 5.3, n - 0.3), P(m, 6.5, n - 2.1), 0.1, 0.1, CRANE, { sides: 3 });
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    beam(out, 'steel', P(m - 0.6, 1.1, n + s * 0.62), P(m + 0.6, 1.1, n + s * 0.62), 0.12, 0.9, CRANE, { ends: true });
    beam(out, 'steel', P(m, 0.5, n + s * 0.64), P(m, 1.7, n + s * 0.64), 0.12, 0.9, CRANE, { ends: true });
  }
  const fence = [[0, 6.5], [14.1, 6.5], [14.1, 0.1], [4.5, 0.1]];
  for (let i = 1; i < fence.length; i++) {
    const [p, q] = [fence[i - 1], fence[i]];
    for (const y of [0.52, 1.07]) beam(out, 'paint', P(p[0], y, p[1]), P(q[0], y, q[1]), 0.09, 0.13, WHITE);
    const count = Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 2.3);
    for (let k = 0; k <= count; k++) {
      const [a, b] = [0, 1].map((j) => p[j] + ((q[j] - p[j]) * k) / count);
      beam(out, 'paint', P(a, -0.4, b), P(a, 1.05, b), 0.13, 0.14, WHITE, { sides: 3 });
    }
  }
}

/** Bays where the deck is wider: [from, to, u from, u to]. */
const BAYS = [
  [-697.5, -678.5, -HALF - 5.6, -HALF],
  [-675.5, -639.5, HALF, HALF + 5.3],
  [-320.7, -281.8, HALF, HALF + 4.1],
  [572, 599.6, -HALF - 3.4, -HALF],
];

function decks(out, detail) {
  deck(out, jetty, SHORE, WIDE, [-HALF, HALF], PLANK, detail);
  // Broad start beside the sheds, with the low platform for the train.
  deck(out, jetty, SHORE, -788, [HALF, 7.1], PLANK, Math.max(1, detail));
  deck(out, head, WIDE, HEAD_END, [-5.9, 5.9], PLANK, detail);
  deck(out, head, HEAD_END + 3, END, [-5.8, 5.8], OLD, detail);
  if (detail > 0) for (const [a, b, u0, u1] of BAYS) deck(out, jetty, a, b, [u0, u1], PLANK, detail);
}

function bents(out, detail) {
  const step = [54, 27, 8.8, 4.75][detail];
  steps(SHORE + 1, WIDE - 2, step).forEach((x, i) => {
    const bay = BAYS.find(([a, b]) => x > a && x < b),
      us = [-1.8, 1.8];
    if (detail > 1 && bay) us.push(bay[2] < 0 ? bay[2] + 0.5 : bay[3] - 0.5);
    if (detail > 0 && x < -789) us.push(6.4);
    us.sort((p, q) => p - q);
    bent(out, jetty(x), us, detail, i);
  });
  const row = detail < 2 ? [-5, 5] : [-5.2, -2.6, 0, 2.6, 5.2];
  for (const x of [...steps(WIDE + 1.5, HEAD_END - 0.8, step), ...steps(HEAD_END + 4, END - 1, step)])
    // The shaft of the observatory stands where the bents under it would be.
    if (detail < 2 || Math.abs(x - 852.5) > 4.6) bent(out, head(x), row, detail, 1);
}

/** Railings along the whole western side; on the eastern side only near the shore and round the head. */
function railings(out, detail) {
  const west = BAYS.filter((b) => b[2] < 0),
    ends = [SHORE + 1, ...west.flatMap(([a, b]) => [a, b]), WIDE];
  for (let i = 0; i < ends.length; i += 2) railing(out, jetty, ends[i], ends[i + 1], -HALF - 0.05, detail);
  for (const [a, b, u] of west) railing(out, jetty, a, b, u - 0.03, detail);
  railing(out, jetty, -842, -815.5, 7.1, detail);
  railing(out, jetty, -786, -776, HALF + 0.05, detail);
  railing(out, head, WIDE, 844, -5.95, detail);
  if (detail < 2) return;
  const p = head(HEAD_END - 0.1);
  for (const y of [0.55, 1.07]) beam(out, 'paint', beside(p, -5.9, DECK + y), beside(p, 5.9, DECK + y), 0.08, 0.1, WHITE, { ends: true });
  for (let k = 0; k <= 5; k++) beam(out, 'paint', beside(p, -5.9 + 2.36 * k, DECK - 0.2), beside(p, -5.9 + 2.36 * k, DECK + 1.05), 0.12, 0.12, WHITE, { sides: 3 });
}

/** Kerb on the open eastern edge, the rails and the two low platforms beside them. */
function railway(out, detail) {
  if (detail === 0) return;
  if (detail > 1) for (const [a, b] of [[-775, -676], [-639, -321], [-281, WIDE]]) run(out, jetty, stations([a, b], detail === 3 ? 28 : 50), 'timber', [HALF - 0.25, HALF], [DECK - 0.01, DECK + 0.16], EDGE);
  const xs = stations([SHORE, -806, -780, WIDE, 777, 796, 834], detail === 3 ? 24 : detail === 2 ? 36 : 70);
  for (const u of [-0.55, 0.55]) run(out, track, xs, 'steel', detail === 1 ? [u - 0.08, u + 0.08] : [u - 0.04, u + 0.04], [DECK - 0.02, DECK + 0.1], RUST);
  slab(out, track(-822), 'timber', [-16.5, 16.5], [1.6, 3.3], [DECK, DECK + 0.3], PLANK[2]);
  slab(out, head(819), 'timber', [-14.6, 14.6], [0.4, 2], [DECK, DECK + 0.3], PLANK[2]);
}

function furniture(out, detail) {
  if (detail < 2) return;
  for (let x = SHORE + 6; x < WIDE; x += 42) lamp(out, jetty(x), -HALF - 0.25, detail);
  for (const x of [775, 805, 835]) lamp(out, head(x), -6.1, detail);
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) {
    const [x, , z] = beside(head(HEAD_END + 7 + i * 13.4), s * 5.2, 0);
    post(out, 'timber', [x, z], DECK - 0.1, DECK + 0.75, 0.26, detail === 3 ? 8 : 5, BOLLARD, { r1: 0.22, top: true });
  }
}

function build(out, detail) {
  decks(out, detail);
  bents(out, detail);
  railings(out, detail);
  railway(out, detail);
  furniture(out, detail);
  centre(out, detail);
  observatory(out, detail);
  crane(out, detail);
}
const LIMITS = [1000, 4000, 16000, 64000];
const levels = [0, 1, 2, 3].map((detail) => layered(outward((out) => build(out, detail), { maxTriangles: LIMITS[detail] }), { over: ['timber', 'board', 'roof', 'steel', 'paint', 'glass'] }));
export const [buildSkyline, buildDistrict, buildStreet, buildCloseup] = levels;
