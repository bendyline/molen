/**
 * Castillo San Cristóbal, San Juan, Puerto Rico (1634-1783): the largest Spanish fort in the Americas, shield of the city's
 * land side. A high cavalier with a long embrasured parapet rises over the main battery; west of it lie the Plaza de Armas
 * with its arcaded casemates, the officers' quarters with the arched front and the curved entrance ramp. Landward stand the
 * ravelin of San Carlos and the lower plaza in a dry moat, the counterguard of La Trinidad, the battery of Santa Teresa, and
 * down on the shore the Devil's sentry box at the end of its wall.
 *
 * Frame (footprint.json, heading 0): +X east, +Z south, origin at the mapped point of the fort, Y = 0 mean sea level. Plan and
 * heights are read from an open lidar survey, faces from photographs. The model draws the floors of the moats and the walls
 * round them, so the World's ground is cut away inside. Levels: 0 skyline … 3 closeup.
 */
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.95 },
  plaster: { slot: 'trim', graph: 'plaster_lime', roughness: 0.92 },
  grass: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 1 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.6 },
};
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const STONE = rgb('8d8371'),
  GREY = rgb('7c7466'),
  OCHRE = rgb('b3925f'),
  PALE = rgb('b5aa92'),
  DECK = rgb('a59c8a'),
  WASH = rgb('d3cab6'),
  WHITE = rgb('e2dccd'),
  GRASS = rgb('74804c'),
  IRON = rgb('3a3a3b'),
  WOOD = rgb('4c4138'),
  DARK = rgb('2b2926'),
  BLUE = rgb('2c4f8f'),
  RED = rgb('b3343a');

const PLAZA = 34.2;
const MAIN = 39;
const HIGH = 45.6;
const LOWER = 30.3;
const MOAT = 25.6;

// ------------------------------------------------------------------------------------ vocabulary

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.4, steps);
  const top = head.map(([a, y]) => [u + a, spring + y]);
  return spring - low < 1e-3 ? top : [[u - half, low], ...top, [u + half, low]];
}

/** The outline filled in: glass, or a door's darkness. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** The band between two outlines of one arch, in a plane d out from the wall. */
function band(out, slot, F, inner, outer, d, color) {
  for (let i = 0; i + 1 < inner.length; i++)
    quad4(out, slot, F.P(...outer[i], d), F.P(...inner[i], d), F.P(...inner[i + 1], d), F.P(...outer[i + 1], d), color);
}

/** The faces joining two outlines of one arch at depths dA and dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

/** A mouldings run along a wall: a box standing out from it, open where it meets the wall. */
const course = (out, F, a, b, y, Y, d, color = PALE, slot = 'trim') => fbox(out, slot, F, a, b, y, Y, -0.05, d, color, { bottom: true });

/** A flight of steps in front of a wall: from depth d0 (height y1) out to d1 (height y0). */
function flight(out, slot, F, u0, u1, y0, y1, d0, d1, n, color, foot = y0) {
  for (let i = 0; i < n; i++) {
    const y = y1 - ((y1 - y0) * (i + 1)) / (n + 1),
      a = d0 + ((d1 - d0) * i) / n,
      b = d0 + ((d1 - d0) * (i + 1)) / n;
    fbox(out, slot, F, u0, u1, foot, y, a, b, color);
  }
}

const REF = 'palette:#ffffff';
const range = (n) => Array.from({ length: n }, (_, i) => i);
const tint = (c, k) => c.map((v) => Math.min(1, v * k));

/** A level surface over a ring, facing up. */
const floor = (out, slot, ring, y, color, holes = []) => out.addCap(slot, REF, outwardRing(ring), holes.map((h) => outwardRing(h).reverse()), () => y, [0, 1, 0], (p) => p, color);

/** The ring moved out by d (in when negative; a number, or one per edge from corner i to i + 1) with mitred corners; the ring runs as outwardRing leaves it. */
function grown(ring, d) {
  const n = ring.length,
    by = (i) => (typeof d === 'function' ? d(i) : d);
  return ring.map((p, i) => {
    const h = (i + n - 1) % n,
      a = ring[h],
      b = ring[(i + 1) % n];
    const u = [p[0] - a[0], p[1] - a[1]],
      v = [b[0] - p[0], b[1] - p[1]];
    const lu = Math.hypot(...u),
      lv = Math.hypot(...v);
    const m = [-u[1] / lu, u[0] / lu],
      k = [-v[1] / lv, v[0] / lv],
      [r, s] = [by(h), by(i)];
    const det = m[0] * k[1] - m[1] * k[0];
    if (Math.abs(det) < 0.3) return [p[0] + (m[0] * r + k[0] * s) / 2, p[1] + (m[1] * r + k[1] * s) / 2];
    return [p[0] + (r * k[1] - s * m[1]) / det, p[1] + (m[0] * s - k[0] * r) / det];
  });
}

/** A roll moulding along one wall edge. */
function cordon(out, slot, a, b, y, h, d, color, detail) {
  const F = wallFace(a, b);
  if (detail < 2) return;
  if (detail === 2) return quad4(out, slot, F.P(0, y, 0.12), F.P(F.length, y, 0.12), F.P(F.length, y + h, 0.12), F.P(0, y + h, 0.12), color);
  const p = [[y, 0], [y + h * 0.2, d], [y + h * 0.8, d], [y + h, 0]];
  for (let i = 0; i < 3; i++) quad4(out, slot, F.P(-d * 0.4, p[i][0], p[i][1]), F.P(F.length + d * 0.4, p[i][0], p[i][1]), F.P(F.length + d * 0.4, p[i + 1][0], p[i + 1][1]), F.P(-d * 0.4, p[i + 1][0], p[i + 1][1]), color);
}

/**
 * A walled platform: battered walls from `base` up to its floor `y`, a cordon and a parapet along the edges named in
 * `edges` (from corner i to i + 1, as the ring is written). `guns` gives embrasures an edge: { edge: count }.
 */
function platform(out, ring, { y, base, batter = 0.1, wall = 1.5, thick = 1.4, edges = [], guns = {}, sill = 0.6, half = 0.9, color, cap = color, crest = color, paint = () => color, slot = 'stone', roll = 0.3, holes = [] }, detail) {
  // From afar the parapet is a slightly higher deck.
  if (detail < 1 && edges.length) {
    y += wall * 0.6;
    edges = [];
  }
  const turned = outwardRing(ring),
    same = turned[0] === ring[0] || turned[0] === ring[ring.length - 1] ? turned[0] === ring[0] : false;
  const n = ring.length;
  const id = (i) => (same ? i : (2 * n - 2 - i) % n);
  const foot = grown(turned, batter * (y - base)),
    deep = (i) => (typeof thick === 'function' ? thick(id(i)) : thick),
    inner = grown(turned, (i) => -deep(i));
  floor(out, slot, turned, y, cap, holes);
  range(n).forEach((i) => {
    const j = (i + 1) % n,
      [a, b, c, d] = [turned[i], turned[j], foot[j], foot[i]],
      e = id(i);
    const paintwork = paint(e);
    const bands = Array.isArray(paintwork[0]) ? paintwork : [[y, paintwork]];
    let low = base;
    const at = (h, p, q) => p.map((v, k) => v + ((q[k] - v) * (h - base)) / (y - base));
    for (const [h, tone] of bands) {
      const [p, q, r, s] = [at(low, d, a), at(low, c, b), at(h, c, b), at(h, d, a)];
      quad4(out, slot, [p[0], low, p[1]], [q[0], low, q[1]], [r[0], h, r[1]], [s[0], h, s[1]], tone);
      low = h;
    }
    if (!edges.includes(e)) return;
    const F = wallFace(a, b),
      top = y + wall,
      L = F.length,
      T = deep(i);
    if (roll) cordon(out, slot, a, b, y - roll, roll, roll * 0.8, crest, detail);
    const run = (u0, u1, h) => {
      const A = u0 <= 0 ? a : [F.P(u0, 0, 0)[0], F.P(u0, 0, 0)[2]],
        B = u1 >= L ? b : [F.P(u1, 0, 0)[0], F.P(u1, 0, 0)[2]],
        p = u0 <= 0 ? inner[i] : [F.P(u0, 0, -T)[0], F.P(u0, 0, -T)[2]],
        q = u1 >= L ? inner[j] : [F.P(u1, 0, -T)[0], F.P(u1, 0, -T)[2]];
      const v = ([x, z], Y) => [x, Y, z];
      quad4(out, slot, v(A, y), v(B, y), v(B, h), v(A, h), crest);
      quad4(out, slot, v(A, h), v(B, h), v(q, h + 0.12), v(p, h + 0.12), cap);
      quad4(out, slot, v(q, y), v(p, y), v(p, h + 0.12), v(q, h + 0.12), crest);
      const prev = (i + n - 1) % n;
      if (u0 > 0 || !edges.includes(id(prev))) quad4(out, slot, v(p, y), v(A, y), v(A, h), v(p, h + 0.12), crest);
      if (u1 < L || !edges.includes(id(j))) quad4(out, slot, v(B, y), v(q, y), v(q, h + 0.12), v(B, h), crest);
    };
    const count = detail < 2 ? 0 : (guns[e] ?? 0);
    let at0 = 0;
    // Embrasures keep clear of the solid corners, wide where walls meet at a sharp angle.
    const along = ([x, z]) => (x - a[0]) * F.along[0] + (z - a[1]) * F.along[1];
    const from = Math.max(0, along(inner[i])),
      to = Math.min(L, along(inner[j]));
    for (let k = 0; k < count; k++) {
      const m = from + ((to - from) * (k + 0.5)) / count;
      run(at0, m - half, top);
      run(m - half, m + half, y + sill);
      at0 = m + half;
    }
    run(at0, L, top);
  });
}

/** A sentry box on its corbel at a corner: floor at y, radius r. */
function garita(out, [x, z], y, r, detail, { color, h = 2.5, face = 0, slot = 'stone', domed = color } = {}) {
  const n = [5, 6, 8, 14][detail];
  if (detail < 2) {
    lathe(out, slot, [x, z], [[y - r * 1.8, r * 0.2, r * 0.2], [y, r, r], [y + h, r, r], [y + h + r, 0.01, 0.01]], n, color, { capTop: false });
    return;
  }
  lathe(out, slot, [x, z], [[y - r * 2, r * 0.18, r * 0.18], [y - r * 1.2, r * 0.6, r * 0.6], [y - r * 0.7, r * 0.7, r * 0.7], [y - r * 0.5, r * 0.98, r * 0.98], [y - 0.05, r * 1.12, r * 1.12], [y + 0.2, r * 1.12, r * 1.12], [y + 0.2, r, r], [y + h, r, r], [y + h + 0.1, r * 1.18, r * 1.18], [y + h + 0.35, r * 1.18, r * 1.18], [y + h + 0.4, r * 0.96, r * 0.96]], n, color, { capTop: false });
  const q = detail === 3 ? 5 : 3;
  const dome = range(q + 1).map((i) => [y + h + 0.4 + r * 0.85 * Math.sin((i / q) * 1.5708), i === q ? 0 : r * 0.96 * Math.cos((i / q) * 1.5708), i === q ? 0 : r * 0.96 * Math.cos((i / q) * 1.5708)]);
  lathe(out, slot, [x, z], dome, n, domed, { capTop: false });
  lathe(out, slot, [x, z], [[y + h + r * 0.85 + 0.3, 0.12, 0.12], [y + h + r * 0.85 + 0.62, 0.22, 0.22], [y + h + r * 0.85 + 0.95, 0, 0]], detail === 3 ? 8 : 5, domed, { capTop: false });
  for (const a of [-1.15, 0, 1.15]) {
    const t = face + a,
      F = facade([x + Math.sin(t) * r * 1.0, z + Math.cos(t) * r * 1.0], [Math.cos(t), -Math.sin(t)]);
    quad4(out, 'dark', F.P(-0.17, y + 0.95, 0.05), F.P(0.17, y + 0.95, 0.05), F.P(0.17, y + 1.85, 0.05), F.P(-0.17, y + 1.85, 0.05), DARK);
  }
}

/** An iron gun on its carriage, muzzle towards heading t (0 = +Z). */
function cannon(out, [x, z], y, t, detail, { long = 3.2, r = 0.24 } = {}) {
  if (detail < 2) return;
  const s = [Math.sin(t), Math.cos(t)],
    P = (d, h, w = 0) => [x + s[0] * d + s[1] * w, y + h, z + s[1] * d - s[0] * w];
  const n = detail === 3 ? 8 : 4;
  const ringAt = (d, h, q) => range(n).map((i) => P(d, h + q * Math.sin((i / n) * 6.28318), q * Math.cos((i / n) * 6.28318)));
  const rings = [[-long * 0.36, 1.02, r * 1.3], [-long * 0.05, 1.12, r * 1.15], [long * 0.55, 1.3, r * 0.75], [long * 0.62, 1.32, r * 0.95]].map((a) => ringAt(...a));
  for (let k = 0; k + 1 < rings.length; k++) for (let i = 0; i < n; i++) quad4(out, 'dark', rings[k][i], rings[k + 1][i], rings[k + 1][(i + 1) % n], rings[k][(i + 1) % n], IRON);
  fan(out, 'dark', rings[0], IRON);
  fan(out, 'dark', rings.at(-1).slice().reverse(), DARK);
  const F = facade([P(0, 0)[0], P(0, 0)[2]], [s[1], -s[0]]);
  fbox(out, 'dark', F, -0.42, 0.42, y + 0.2, y + 0.85, -long * 0.42, long * 0.22, WOOD, { bottom: true });
  if (detail === 3) for (const w of [-0.42, 0.42]) for (const d of [-long * 0.32, long * 0.12]) fbox(out, 'dark', F, w - 0.08, w + 0.08, y, y + 0.45, d - 0.22, d + 0.22, IRON);
}

/** A window or door sunk in a wall: a stone surround and the dark behind it. */
function hole(out, F, u, y0, y1, half, detail, { frame = 0.18, color, d = 0.06, tone = DARK, slot = 'stone', round = false } = {}) {
  if (detail < 1) return;
  const o = round ? arch({ u, half, low: y0, spring: y1 - half, round: true }, detail === 3 ? 4 : 2) : [[u - half, y0], [u - half, y1], [u + half, y1], [u + half, y0]];
  pane(out, 'dark', F, o, d, tone);
  if (detail < 2 || !frame) return;
  const w = round ? arch({ u, half: half + frame, low: y0, spring: y1 - half, round: true }, detail === 3 ? 4 : 2) : [[u - half - frame, y0], [u - half - frame, y1 + frame], [u + half + frame, y1 + frame], [u + half + frame, y0]];
  band(out, slot, F, o, w, d + 0.1, color);
  if (detail < 3) return;
  reveal(out, slot, F, w, w, 0, d + 0.1, color);
  reveal(out, slot, F, o, o, d + 0.1, d, color);
}

/** A sheet between two lines of points [x, y, z], as many in each, facing up: walking along L, R lies to the right. */
function sheet(out, slot, L, R, color) {
  for (let i = 0; i + 1 < L.length; i++) {
    tri(out, slot, L[i], R[i], R[i + 1], color);
    tri(out, slot, L[i], R[i + 1], L[i + 1], color);
  }
}

/** A wall along points [x, z, top, foot], seen from the right-hand side of travel: face, coping and back; walls may slope. */
function scarp(out, slot, line, { color, cap = color, thick = 1.2, back = 1.5, paint = () => color }) {
  const N = line.map((_, i) => {
    const a = line[Math.max(0, i - 1)],
      b = line[Math.min(line.length - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  });
  const at = (i, d, y) => [line[i][0] + N[i][0] * d, y, line[i][1] + N[i][1] * d];
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]],
      j = i + 1;
    quad4(out, slot, at(i, 0, a[3]), at(j, 0, b[3]), at(j, 0, b[2]), at(i, 0, a[2]), paint(i));
    quad4(out, slot, at(i, 0, a[2]), at(j, 0, b[2]), at(j, -thick, b[2]), at(i, -thick, a[2]), cap);
    quad4(out, slot, at(j, -thick, b[2] - back), at(i, -thick, a[2] - back), at(i, -thick, a[2]), at(j, -thick, b[2]), color);
  }
  const e = line.length - 1;
  quad4(out, slot, at(0, -thick, line[0][3]), at(0, 0, line[0][3]), at(0, 0, line[0][2]), at(0, -thick, line[0][2]), color);
  quad4(out, slot, at(e, 0, line[e][3]), at(e, -thick, line[e][3]), at(e, -thick, line[e][2]), at(e, 0, line[e][2]), color);
}

/** A ramp: a way between the lines L and R (points [x, y, z], R on the right going along), its side walls down to `base`, low parapets on the sides named. */
function ramp(out, slot, L, R, { base, color, cap = color, wall = 0.9, thick = 0.5, sides = 'lr' }) {
  sheet(out, slot, L, R, cap);
  const down = (p) => [p[0], base, p[2]],
    up = (p) => [p[0], p[1] + wall, p[2]];
  const inTo = (a, b) => {
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    return [a[0] + ((b[0] - a[0]) / l) * thick, a[1], a[2] + ((b[2] - a[2]) / l) * thick];
  };
  for (let i = 0; i + 1 < L.length; i++) {
    const j = i + 1;
    const side = (p, q, r, s, on) => {
      // p → q runs left to right seen from outside; r and s are the same points on the other side.
      if (!on) return quad4(out, slot, down(p), down(q), q, p, color);
      quad4(out, slot, down(p), down(q), up(q), up(p), color);
      const [m, n] = [inTo(q, r), inTo(p, s)];
      quad4(out, slot, up(p), up(q), up(m), up(n), color);
      quad4(out, slot, m, n, up(n), up(m), color);
    };
    side(R[i], R[j], L[j], L[i], sides.includes('r'));
    side(L[j], L[i], R[i], R[j], sides.includes('l'));
  }
}

// ------------------------------------------------------------------------------------ parts

/** A plan point with its height last, as x, y, z. */
const high = ([x, z, y]) => [x, y, z];
const wallOpts = { batter: 0.11, color: STONE, cap: DECK, crest: PALE, sill: 0.7 };

/** The cavalier, the highest platform: thick embrasured parapet to the east, a plain wall to the plaza. */
function cavalier(out, detail) {
  const ring = [[3.1, -69.8], [21.6, -72.4], [28.3, -73.4], [27.6, -66.5], [26.2, -53.7], [26.6, -43.7], [25.4, -35], [23, -29.6], [20, -23.7], [13.2, -17], [13.6, 7.5], [14.2, 25], [7.5, 34.4], [-2.5, 24.4], [-4.4, 20], [-4.4, -17.4], [2.6, -22.4], [5.6, -26], [10.4, -37.5], [11.5, -46], [10.2, -57], [4.2, -61]];
  const o = { ...wallOpts, batter: 0.06, y: HIGH, base: 30, wall: 1.9, edges: range(22), half: 0.75, thick: (e) => (e > 1 && e < 11 ? 5.6 : 1), guns: { 3: 3, 4: 2, 5: 2, 6: 1, 7: 1, 8: 1, 9: 5, 10: 4 }, paint: (e) => (e > 12 ? WASH : e === 11 || e === 12 ? OCHRE : [[43.2, STONE], [HIGH, GREY]]) };
  platform(out, ring, o, detail);
  // Low openings of the casemates on to the main battery.
  if (detail > 0)
    for (const [a, b, n] of [[ring[10], ring[9], 6], [ring[4], ring[3], 3], [ring[5], ring[4], 2]]) {
      const F = wallFace(a, b);
      for (let i = 0; i < n; i++) hole(out, { ...F, P: (u, y, d) => F.P(u, y, d + (HIGH - y) * 0.06) }, (F.length * (i + 0.5)) / n, 40.1, 41.6, 0.65, detail, { color: OCHRE, d: 0.1, frame: 0.25 });
    }
  // The lookout at the north-east corner, the little cabin on the roof and the dome over the stair at the south end.
  extrude(out, 'stone', [[22, -72.6], [28.6, -73.6], [27.7, -67.4], [21.6, -66.9]], HIGH, 49, GREY, { topColor: PALE });
  if (detail > 0) {
    for (const [x, z] of [[23, -71.6], [27.1, -72], [22.8, -68.4]]) abox(out, 'stone', [x - 0.6, 49, z - 0.6], [x + 0.6, 50.4, z + 0.6], GREY, { bottom: false });
    extrude(out, 'plaster', [[8.3, -64], [12.3, -64.4], [12.6, -60], [8.6, -59.6]], HIGH, 48.6, WASH);
    lathe(out, 'plaster', [-0.3, 21.4], [[HIGH, 2.1, 2.1], [48.1, 2.1, 2.1], [49, 1.8, 1.8], [49.7, 1.1, 1.1], [49.95, 0, 0]], [6, 8, 10, 16][detail], WHITE, { capTop: false });
  }
  if (detail > 1) for (const [x, z, t] of [[14.5, -58, 1.6], [14.8, -44, 1.6], [3, -4, 1.57], [3, 10, 1.57]]) cannon(out, [x, z], HIGH, t, detail, { long: 3.4 });
}

/** The three flags on the plaza side of the cavalier: United States, Puerto Rico and the cross of Burgundy. */
function flags(out, detail) {
  if (detail < 1) return;
  const foot = [[-3.2, -14.6], [-3.2, -11], [-3.2, -7.4]];
  foot.forEach(([x, z], i) => {
    const Y = HIGH + 11;
    beam(out, 'plaster', [x, HIGH, z], [x, Y, z], 0.2, 0.2, WHITE);
    if (detail < 2) return;
    const F = facade([x + 0.1, z], [0.94, 0.34]),
      L = 4.4,
      h = 2.5,
      y = Y - 0.3 - h;
    for (const s of [1, -1]) {
      const P = (u, v, d = 0.03) => F.P(u, v, d * s);
      const Q = (u0, u1, y0, y1, c, d) => (s > 0 ? quad4(out, 'dark', P(u0, y0, d), P(u1, y0, d), P(u1, y1, d), P(u0, y1, d), c) : quad4(out, 'dark', P(u1, y0, d), P(u0, y0, d), P(u0, y1, d), P(u1, y1, d), c));
      const T = (a, b, c, col, d) => (s > 0 ? tri(out, 'dark', P(...a, d), P(...b, d), P(...c, d), col) : tri(out, 'dark', P(...c, d), P(...b, d), P(...a, d), col));
      if (i === 2) {
        Q(0, L, y, y + h, WHITE);
        for (const [a, b] of [[0, 1], [1, 0]]) {
          T([0.2, y + a * h * 0.9], [0.55, y + a * h * 0.9 + (a ? 0.2 : 0)], [L - 0.2, y + b * h * 0.92 + 0.1], RED, 0.07);
          T([L - 0.2, y + b * h * 0.92 + 0.1], [L - 0.6, y + b * h * 0.92 + 0.22], [0.2, y + a * h * 0.9], RED, 0.07);
        }
        continue;
      }
      const n = i ? 5 : 7;
      for (let k = 0; k < n; k++) Q(0, L, y + (h * k) / n, y + (h * (k + 1)) / n, k % 2 ? WHITE : RED);
      if (i) T([0, y], [2, y + h / 2], [0, y + h], BLUE, 0.07);
      else Q(0, 1.8, y + h * 0.43, y + h, BLUE, 0.07);
    }
  });
}

/** The main battery in front of the cavalier: long embrasured flanks, the landward salient and its sentry box. */
function battery(out, detail) {
  const ring = [[25, -73], [76.7, -98.9], [82.2, -98.9], [120.9, -87.2], [97, -66], [91.3, -71.4], [47, -24.2], [51, -19.6], [55.4, -19], [38.8, 15], [20, 44.4], [4, 31.2], [10, 20], [9, -15], [18, -30], [21, -50]];
  platform(out, ring, { ...wallOpts, y: MAIN, base: 8, wall: 1.7, edges: [0, 1, 2, 3, 4, 5, 8, 9], thick: (e) => [4.6, 3, 4.6, 6, 2, 6.4, 1, 0.4, 5.8, 5.8, 1][e] ?? 1, guns: { 0: 8, 2: 6, 3: 3, 5: 8, 8: 5, 9: 5 }, half: 0.8, paint: (e) => (e === 0 || e === 2 ? [[30, STONE], [MAIN, GREY]] : e > 9 ? STONE : [[MAIN - 9, STONE], [MAIN - 3, e % 2 ? GREY : STONE], [MAIN, GREY]]) }, detail);
  garita(out, [120.4, -87.2], MAIN + 0.2, 1.35, detail, { color: PALE, domed: PALE, h: 2.7, face: 1.2 });
  extrude(out, 'stone', [[75.6, -97.6], [81.8, -97.6], [83, -86], [80.4, -84.6], [76, -90]], MAIN, 41.6, GREY, { topColor: PALE });
  if (detail < 1) return;
  // The covered traverse and the round gun beds of the coast guns.
  scarp(out, 'stone', [[28.5, -65.4, 40.1, MAIN], [39.6, -63.4, 40.1, MAIN], [48, -68, 40.1, MAIN], [64, -72.6, 40.1, MAIN], [70, -74, 40.1, MAIN], [77.5, -81.5, 40.1, MAIN], [88.5, -87.6, 40.1, MAIN]], { color: GREY, cap: PALE, thick: 0.7, back: 1.1 });
  for (const [x, z] of [[49.5, -70.6], [77.4, -82]]) lathe(out, 'stone', [x, z], [[MAIN, 3, 3], [MAIN + 0.7, 3, 3]], [6, 8, 12, 20][detail], PALE, {});
  if (detail > 1) for (const [x, z, t] of [[36, -75, 3.6], [56, -82.5, 3.6], [100, -84, 2.8], [104, -76.5, 0.7], [70, -57, 0.79], [58, -44.6, 0.79], [43.5, 0, 1.1], [35.5, 14.6, 1.1], [27, 28, 1.0]]) cannon(out, [x - Math.sin(t) * 3, z - Math.cos(t) * 3], MAIN, t, detail, { long: 3.4 });
}

/** Casemates of the garrison along the sea, the stair wing, the officers' quarters and the plaza they frame. */
function plaza(out, detail) {
  floor(out, 'stone', [[-49, -34], [-40, -47], [5, -53], [11.6, -46], [10.6, -37], [5.8, -25.4], [-4, -17], [-4, 21], [-8, 24.6], [-20, 0.8], [-35.6, -30.4]], PLAZA, tint(PALE, 1.08));
  const o = { ...wallOpts, base: 9 };
  // The garrison's casemates, gun platform on their roof.
  const quarters = [[-59.8, -62.6], [3.2, -69.9], [6, -52.4], [-40.4, -45.8], [-41, -49.8], [-52.4, -48.4]];
  platform(out, quarters, { ...o, y: 41.4, wall: 1, thick: (e) => (e ? 0.9 : 5.2), edges: [0, 1, 2, 3, 4, 5], guns: { 0: 0 }, paint: (e) => (e === 2 ? WASH : [[30, STONE], [41.4, GREY]]) }, detail);
  if (detail > 0) {
    // The arcade on the plaza: six round arches with the rooms' doors and windows behind.
    const F = wallFace([-40.4, -45.8], [6, -52.4]);
    const n = 7,
      w = F.length / n;
    const G = { ...F, P: (u, y, d) => F.P(u, y, d + (41.4 - y) * 0.11) };
    for (let i = 0; i < n; i++) hole(out, G, w * (i + 0.5), PLAZA, PLAZA + 5, w * 0.36, detail, { color: WHITE, slot: 'plaster', round: true, frame: 0.35, d: 0.12, tone: tint(DARK, 1.7) });
    if (detail > 1) course(out, G, 0, F.length, 40.1, 40.5, 0.25, WHITE, 'plaster');
  }
  // The long stair down the west wall.
  const steps = [[[-59.6, -57.6, 41.4], [-52.6, -56, 41.4]], [[-58, -52, 40.6], [-51.6, -49.6, 40.6]], [[-54.6, -43, 37.4], [-48.4, -42.4, 37.4]], [[-50, -34, 34.4], [-44.6, -36, 34.4]]];
  ramp(out, 'stone', steps.map((s) => high(s[1])), steps.map((s) => high(s[0])), { base: 12, color: STONE, cap: DECK, wall: 1.1, sides: 'r' });
  if (detail > 0) extrude(out, 'plaster', [[-48.8, -46], [-39, -47.4], [-35.6, -40], [-45, -36.2]], PLAZA - 0.5, 38.9, WASH, { topSlot: 'stone', topColor: DECK });
  // The officers' quarters: a long block with arches to the town, windows above and a parapet.
  const west = [[-47.4, -26], [-35.4, -30.6], [-19.4, 0.6], [-29.4, 7]];
  platform(out, west, { ...o, base: 9, y: 39.4, batter: 0.02, wall: 1.1, thick: 0.6, edges: [0, 1, 2, 3], slot: 'plaster', color: WASH, cap: DECK, crest: WHITE, roll: 0.35, paint: (e) => (e === 3 ? [[22, STONE], [39.4, WASH]] : WASH) }, detail);
  platform(out, [[-29.4, 7], [-19.4, 0.6], [-6.7, 20.4], [-9.2, 24.6]], { ...o, y: 38.6, batter: 0.03, wall: 0.9, thick: 0.6, edges: [1, 2, 3], paint: (e) => (e === 3 ? OCHRE : WASH) }, detail);
  if (detail < 1) return;
  const W = wallFace(west[0], west[3]),
    V = { ...W, P: (u, y, d) => W.P(u, y, d + (39.4 - y) * 0.02) },
    n = 5,
    step = W.length / n;
  for (let i = 0; i < n; i++) {
    const u = step * (i + 0.5);
    hole(out, V, u, 25.5, 30.4, 2.3, detail, { color: WHITE, slot: 'plaster', round: true, frame: 0.4, d: 0.1 });
    hole(out, V, u, 32.9, 35.2, 0.6, detail, { color: WHITE, slot: 'plaster', round: true, frame: 0.3 });
    for (const s of [-0.25, 0.25]) hole(out, V, u + step * s, 37.2, 38.4, 0.42, detail, { color: WHITE, slot: 'plaster', frame: 0.2 });
  }
  if (detail > 1) for (const [y, h, d] of [[31.4, 0.5, 0.4], [36.3, 0.4, 0.3]]) course(out, V, 0, W.length, y, y + h, d, WHITE, 'plaster');
  // Plaza side: two rows of windows, the chapel's door and the little bell arch.
  const E = wallFace(west[2], west[1]),
    q = 9;
  for (let i = 0; i < q; i++) {
    const u = (E.length * (i + 0.5)) / q;
    hole(out, E, u, i === 4 ? PLAZA : PLAZA + 0.7, PLAZA + 2.3, i === 4 ? 0.8 : 0.5, detail, { color: WHITE, slot: 'plaster', frame: 0.25 });
    hole(out, E, u, PLAZA + 3.2, PLAZA + 4.6, 0.5, detail, { color: WHITE, slot: 'plaster', frame: 0.25 });
  }
  if (detail > 1) {
    lathe(out, 'stone', [-17.6, -26], [[PLAZA, 1.7, 1.7], [PLAZA + 1.4, 1.7, 1.7]], 14, GREY, { topColor: DARK });
    lathe(out, 'stone', [-15.2, -9.4], [[PLAZA, 1.7, 1.7], [PLAZA + 1.4, 1.7, 1.7]], 14, GREY, { topColor: DARK });
  }
  // The ramp from the plaza up to the cavalier.
  const up = [[[-9, -20.6, 35.4], [-10.6, -26.6, 35.4]], [[1, -23.4, 38], [-0.4, -29, 38]], [[5, -27.4, 39.6], [2, -31.6, 39.6]], [[10, -38, 41.6], [5.4, -40, 41.6]], [[11, -46, 43.2], [6.4, -46.4, 43.2]], [[9.6, -58, 45.6], [5, -57, 45.6]]];
  ramp(out, 'stone', up.map((s) => high(s[1])), up.map((s) => high(s[0])), { base: PLAZA - 0.4, color: OCHRE, cap: DECK, wall: 0.9, sides: 'l' });
  quad4(out, 'stone', [-9, PLAZA, -20.6], [-10.6, PLAZA, -26.6], [-10.6, 35.4, -26.6], [-9, 35.4, -20.6], OCHRE);
}

/** The curved way in from the street to the gate, and the bastion with its lawn beside it. */
function entrance(out, detail) {
  const mid = [[-90.4, -39, 28], [-87.6, -33.6, 28.8], [-83.4, -28, 29.8], [-78, -23.6, 30.8], [-71, -21.6, 31.9], [-63.4, -22.4, 32.8], [-55.6, -26, 33.6], [-48.6, -30, 34.2]].filter((_, i) => detail > 0 || i % 2 === 1 || !i);
  const nor = mid.map((_, i) => {
    const a = mid[Math.max(0, i - 1)],
      b = mid[Math.min(mid.length - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  });
  const at = (s) => mid.map(([x, z, y], i) => [x + nor[i][0] * s, y, z + nor[i][1] * s]);
  ramp(out, 'stone', at(-2.6), at(2.6), { base: 12, color: WASH, cap: DECK, wall: 1, thick: 0.6 });
  if (detail > 0) {
    // The gate in the west wall.
    const F = facade([-50.4, -34], [3.2, 5.6]);
    fbox(out, 'stone', F, 0, 6.6, 33, 39.6, -1.2, 0, OCHRE);
    hole(out, F, 3.4, PLAZA, PLAZA + 3.6, 1.3, detail, { color: PALE, round: true, frame: 0.4 });
  }
  scarp(out, 'stone', [[-108, -58.4, 28.4, 10], [-93, -71.4, 28.4, 8], [-59, -63.4, 28.4, 8]].reverse(), { color: STONE, cap: PALE, thick: 1.6, back: 3 });
}

/** The lower plaza between main wall and ravelin, the ravelin of San Carlos with its sentry box. */
function ravelin(out, detail) {
  platform(out, [[91.3, -71.4], [111, -47.7], [94, -33.4], [72.4, -5.6], [55.4, -18.4], [47, -24.2]], { ...wallOpts, y: LOWER, base: 14, batter: 0.02, wall: 0.9, thick: 0.6, edges: [0, 3] }, detail);
  if (detail > 0) extrude(out, 'plaster', [[64.4, -40.6], [73, -32.4], [67, -26], [58.6, -34]], LOWER - 0.3, 34, WASH, { topSlot: 'stone', topColor: DECK });
  platform(out, [[111, -47.6], [139, 5.4], [65.4, 11.3], [72.4, -6.2], [74.4, -8.2], [98, -9.2], [100.4, -14.6], [92.8, -33.8]], { ...wallOpts, y: 35.4, base: 14, batter: 0.09, wall: 1.7, thick: (e) => (e < 2 ? 7 : 0.6), edges: [0, 1], guns: { 0: 7, 1: 7 }, half: 0.8, paint: (e) => (e < 2 ? [[31, STONE], [35.4, GREY]] : STONE) }, detail);
  floor(out, 'stone', [[74.4, -8.2], [98, -9.2], [100.4, -14.6], [93.6, -33.4]], LOWER, tint(DECK, 0.95));
  garita(out, [138.2, 4.9], 35.7, 1.3, detail, { color: PALE, domed: PALE, h: 2.6, face: 0.8 });
  if (detail < 1) return;
  // Stairs from the moat to the lower plaza and a ramp up on to the ravelin.
  const S = facade([101, -60.6], [9.4, 12]);
  flight(out, 'stone', S, 1, 6, MOAT, LOWER, 0, 6, detail > 1 ? 14 : 4, PALE);
  ramp(out, 'stone', [[99.6, LOWER, -27], [106, 35.4, -13]], [[95, LOWER, -25], [101, 35.4, -10.6]], { base: LOWER - 0.4, color: STONE, cap: DECK, wall: 0.05, sides: '' });
  if (detail > 1) for (const [x, z, t] of [[118, -28, 2.05], [125, -14, 2.05], [112, 5, 0.08], [94, 6.6, 0.08]]) cannon(out, [x - Math.sin(t) * 4, z - Math.cos(t) * 4], 35.4, t, detail, { long: 3.4 });
}

/** The counterguard of La Trinidad south of the moat: an upper gun platform and a lower one. */
function trinidad(out, detail) {
  platform(out, [[62.5, 23.4], [82, 21.4], [83.8, 49.5], [50.5, 49.5]], { ...wallOpts, y: 30.6, base: 6, wall: 1.3, thick: (e) => (e === 1 ? 5.6 : 0.9), edges: [0, 1, 2, 3], guns: { 1: 5 }, half: 0.75 }, detail);
  platform(out, [[50.5, 49.6], [83.8, 49.6], [86.4, 70], [68.4, 82.4], [59, 70.4], [39.6, 68.4]], { ...wallOpts, y: 22.6, base: 4, wall: 1.2, thick: 1, edges: [2, 3, 4, 5] }, detail);
  if (detail > 0) platform(out, [[76.6, 49.8], [83.4, 49.8], [85.8, 69.6], [77.6, 67.6]], { ...wallOpts, y: 26, base: 22, batter: 0.02, wall: 1.3, thick: (e) => (e === 1 ? 4 : 0.6), edges: [1, 2], guns: { 1: 3 }, half: 0.7 }, detail);
}

/** Floors of the dry moats with the walls that hold the ground round them, and the terrace of Santa Teresa. */
function moats(out, detail) {
  // Over the cliff at the north end the floor stands on a high wall of its own.
  platform(out, [[120.9, -87.2], [127, -97], [136, -101.3], [141.4, -100.2], [145.6, -88]], { ...wallOpts, y: MOAT, base: 1, batter: 0.16, wall: 0.8, thick: 0.6, edges: [0, 1, 2], paint: () => GREY }, detail);
  floor(out, 'grass', [[120.9, -87.2], [145.6, -88], [145, -82], [143, -74], [137, -66], [128, -58], [129, -53], [137, -40], [146, -22], [153, -8], [156, 1], [139.6, 5.6], [110.6, -48], [100, -61], [96, -67]], MOAT, GRASS);
  const R = [[156, MOAT, 1], [153, 24.8, 10], [146, 24.5, 15.5], [92, 24, 19.5], [82, 23.4, 21]],
    L = [[139.6, MOAT, 5.6], [137, 24.8, 5.4], [130, 24.5, 6], [92, 24, 9], [82, 23.4, 9.8]];
  sheet(out, 'grass', [...L, [65, 22.4, 11]].reverse(), [...R, [62.5, 21.6, 23]].reverse(), GRASS);
  sheet(out, 'grass', [[73, 23.6, -5], [65, 22.4, 11], [62.5, 21.6, 23], [50.5, 18, 49.5], [39.6, 14, 68.4], [38.6, 12.2, 73]], [[55, 23.8, -20], [40, 22.4, 12], [34, 20.8, 22], [19, 17, 44.4], [9, 13, 62], [8, 11, 66]], GRASS);
  sheet(out, 'grass', [[92, 24, 19.5], [93.5, 19.4, 45], [95, 15.4, 68], [92, 12.6, 80], [85.5, 10.8, 88], [82, 8.8, 92]], [[82, 23.4, 21], [84, 18.8, 49.5], [86.8, 14.6, 70], [79.6, 13.8, 75.5], [73, 13.2, 80], [70, 10.6, 84.5]], GRASS);
  // The outer wall of the moat, running round from the sea to the street.
  const rim = [[141.4, -100.2, 28.6, 24], [145.6, -88, 28.6, 24], [145, -82, 28.6, 24], [143, -74, 28.6, 24], [137, -66, 28.6, 24], [128, -58, 28.6, 24], [129, -53, 28.6, 24], [137, -40, 28.6, 24], [146, -22, 28.6, 24], [153, -8, 28.6, 24], [156, 1, 28.6, 24], [153, 10, 28.6, 23], [146, 15.5, 28.6, 23], [92, 19.5, 28.6, 22], [93.5, 45, 25, 17], [95, 68, 18, 13], [92, 80, 14.6, 10], [85.5, 88, 11.6, 8]];
  scarp(out, 'stone', detail > 0 ? rim : rim.filter((_, i) => i % 2 === 0 || i > 11), { color: STONE, cap: PALE, thick: 0.9, back: 4 });
  platform(out, [[141.4, -100.2], [157.4, -104], [157.6, -70.4], [134.2, -47.8], [128, -58], [137, -66], [143, -74], [145, -82], [145.6, -88]], { ...wallOpts, y: 30.4, base: 6, batter: 0.03, wall: 1.3, thick: (e) => (e ? 1.6 : 1), edges: [0, 1, 2], slot: 'stone', color: OCHRE, cap: GRASS, paint: () => STONE }, detail);
}

/**
 * The outer work over the avenue: the grassed terrace beyond the moat with its breast wall, the traverse at its end, and
 * east of it the long wedge of masonry, a wall to the open ground, a stone slope falling from its crest and a battered wall
 * to the street.
 */
function outwork(out, detail) {
  // x, z and y of the crest, y at its foot; then z and y of the lower edge, y at its foot.
  const rows = [[143.6, 28.6, 32.3, 25, 37.6, 28.5, 19], [152.4, 27.4, 32.4, 25, 36.2, 28.6, 19], [153.2, 25.4, 32.4, 24, 36, 28.6, 19], [160, 23.6, 32.3, 24, 34.6, 28.8, 19], [180, 17.6, 32.4, 24, 30.6, 28.2, 18.5], [190, 13.6, 32.4, 24, 28.8, 27.7, 18.5], [210, 12, 30.4, 23.4, 25.2, 26.2, 18], [230, 10.5, 28.6, 21.6, 21.6, 24.5, 17.6], [250, 8, 26.4, 20.6, 17, 23.6, 17.4], [260.4, 7, 25.7, 20.6, 14.6, 23.3, 17.6], [260.6, 8.4, 25.7, 20.6, 14.5, 23.3, 17.6], [270.6, 7.4, 25.4, 20.6, 11.6, 23.3, 17.6], [270.8, 4.2, 25.4, 20.8, 11.5, 23.3, 17.6], [290.4, 0, 25, 20.6, 5, 23.6, 17.8]].filter((_, i) => detail > 0 || [0, 3, 5, 7, 13].includes(i));
  const crest = rows.map(([x, z, y]) => [x, y, z]),
    edge = rows.map(([x, , , , z, y]) => [x, y, z]),
    foot = rows.map(([x, , , , z, y, f]) => [x, f, z + (y - f) * 0.12]),
    back = rows.map(([x, z, , f]) => [x, f, z - 0.3]);
  sheet(out, 'stone', edge, foot, STONE);
  sheet(out, 'stone', [...crest].reverse(), [...back].reverse(), GREY);
  if (detail > 1) {
    // Pale coping along the crest, the weathered slope below it.
    const lip = rows.map(([x, z, y, , w, v]) => [x, y - ((y - v) * 1.1) / (w - z), z + 1.1]);
    sheet(out, 'stone', crest, lip, PALE);
    sheet(out, 'stone', lip, edge, DECK);
  } else sheet(out, 'stone', crest, edge, DECK);
  quad4(out, 'stone', back[0], foot[0], edge[0], crest[0], STONE);
  quad4(out, 'stone', foot.at(-1), back.at(-1), crest.at(-1), edge.at(-1), STONE);
  // The terrace, drawn because its ground is cut away with the moat's, its breast wall and the traverse.
  sheet(out, 'grass', [[92.4, 28.4, 20], [145.4, 28.4, 16]], [[93.6, 26.8, 42], [143.6, 26.8, 37.4]], GRASS);
  scarp(out, 'stone', [[93.4, 42.6, 27.5, 16], [142, 38, 27.5, 18], [143.8, 37.8, 28.4, 18]], { color: STONE, cap: PALE, thick: 1.5, back: 2 });
  extrude(out, 'stone', [[139.6, 17.4], [146.4, 17], [152, 27.6], [145, 29]], 24, 31.6, STONE, { topColor: DECK });
  // Level ground between the block and the edge of the cut.
  floor(out, 'grass', [[143, 11], [157, 0], [157, 14], [152, 27.6], [146, 28]], 28.45, GRASS);
}

/** The bastion of the south-west corner, stepping down the hill, with the grass banks beside it. */
function corner(out, detail) {
  platform(out, [[-3, 23.6], [20, 44.4], [10.6, 60], [-7, 46.6]], { ...wallOpts, y: 32, base: 6, wall: 1.3, thick: 1.6, edges: [1, 2], guns: { 1: 2 }, half: 0.8 }, detail);
  scarp(out, 'stone', [[-36, 28, 16.5, 8], [-18, 41, 24, 8], [-7.4, 46.4, 31.6, 8]], { color: STONE, cap: PALE, thick: 1.2, back: 4 });
  sheet(out, 'grass', [[-30, 26.6, 6.4], [-9, 29.4, 24.4], [-3, 31.4, 24.4]], [[-36, 15.6, 28], [-18, 24, 40.6], [-7, 31.6, 46]], GRASS);
  sheet(out, 'grass', [[-48, 27, -24.4], [-30, 26.6, 6.4]], [[-45.4, 17, -6], [-36, 15.6, 28]], GRASS);
  platform(out, [[-9.4, 55.4], [5.6, 56.6], [12, 61], [5, 70.2], [0, 70.6], [-9.4, 65.6]], { ...wallOpts, y: 22, base: 5, wall: 1, thick: 1.2, edges: [1, 2, 3, 4, 5] }, detail);
  sheet(out, 'grass', [[-36, 15.4, 28.6], [-18, 21, 41.6], [10, 22, 61]], [[-32, 11, 52], [-20, 11.5, 60], [-9, 11.5, 66]], GRASS);
}

/** The outwork on the shore: a walled spit of rock with the Devil's sentry box at its point. */
function devil(out, detail) {
  platform(out, [[84.6, -144.4], [88, -121], [70, -126.6]], { ...wallOpts, y: 5.6, base: -2, batter: 0.1, wall: 0.9, thick: 0.7, edges: [0, 2], cap: GRASS, crest: OCHRE, paint: () => tint(OCHRE, 0.95) }, detail);
  ramp(out, 'stone', [[88.2, 6.4, -122], [88, 12, -114], [84, 27, -99]], [[86, 6.4, -122], [85.6, 12, -113.4], [81.8, 27, -98.6]], { base: 0, color: STONE, cap: PALE, wall: 0.05, sides: '' });
  garita(out, [84.6, -142.8], 6.4, 1.35, detail, { color: PALE, domed: tint(PALE, 1.06), h: 2.7, face: 3.14 });
}

const OVER = ['dark'],
  GROUND = ['grass'];
function build(out, detail) {
  battery(out, detail);
  cavalier(out, detail);
  flags(out, detail);
  plaza(out, detail);
  entrance(out, detail);
  ravelin(out, detail);
  trinidad(out, detail);
  moats(out, detail);
  outwork(out, detail);
  corner(out, detail);
  devil(out, detail);
}
const skyline = (out) => build(out, 0);

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles, ground: GROUND }), { over: OVER });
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

