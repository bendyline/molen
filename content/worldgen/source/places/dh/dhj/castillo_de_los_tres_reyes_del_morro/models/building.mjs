/**
 * Castillo de los Tres Reyes del Morro, Havana (Bautista Antonelli, 1589-1630): the fort on the rock at the harbour mouth.
 * High battered walls follow the crag: two landward bastions (Austria with its sentry box, Tejeda) with a curtain and a dry
 * moat in front, a broad south rampart with casemate windows, sentry boxes and the signal house, gun platforms over the open
 * sea, barracks in a sunk court, and on the low western platform the stone lighthouse of 1845. Below the south wall lies the
 * Battery of the Twelve Apostles with its guns, tiled shed and round sentry box.
 *
 * Frame (footprint.json, heading 0): +X east, +Z south, origin at the mapped point of the castle, Y = 0 the sea. Outlines are
 * the mapped ones; heights are read from photographs against the 26 m lighthouse. The model draws the rock, the moat and its
 * outer wall, so the World's ground is cut away inside them. Levels: 0 skyline … 3 closeup.
 */
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.95 },
  rock: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.97 },
  plaster: { slot: 'trim', graph: 'plaster_lime', roughness: 0.92 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.9 },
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

const STONE = rgb('b5aa95'),
  OLD = rgb('9d9381'),
  PALE = rgb('c9bfab'),
  DECK = rgb('c4baa6'),
  WASH = rgb('cdbb98'),
  WHITE = rgb('dcd7cb'),
  ROCK = rgb('a0968a'),
  SAND = rgb('b7ab8d'),
  BRICK = rgb('b98468'),
  TILE = rgb('b0603f'),
  GLASS = rgb('66807c'),
  SILVER = rgb('b4bcc0'),
  IRON = rgb('3a3a3b'),
  WOOD = rgb('4c4138'),
  DARK = rgb('2b2926'),
  BLUE = rgb('26418f'),
  RED = rgb('b8302f');

const SEA = 16.3; // the low western platform, the court and the rock's crown
const HIGH = 25.4; // the terrace of the south rampart and of both bastions
const MOAT = 5.5;
const LAND = 16.2; // the esplanade outside the moat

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

const REF = 'palette:#ffffff';
const range = (n) => Array.from({ length: n }, (_, i) => i);
/** A repeatable random number from 0 to 1. */
const chance = (i, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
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

/** Natural rock between an upper line and a lower one (points [x, y, z], as many in each): rows of broken faces. */
function crag(out, upper, lower, detail, { rows = 4, bulge = 2, color, slot = 'rock', seed = 1, split = 1 } = {}) {
  const lines = [upper, lower].map((l) => {
    const m = detail < 2 ? 1 : detail === 2 ? split : split * 2;
    return l.flatMap((p, i) => (i + 1 === l.length ? [p] : range(m).map((k) => p.map((v, a) => v + ((l[i + 1][a] - v) * k) / m))));
  });
  const R = [1, 2, Math.max(2, rows - 1), rows][detail],
    N = lines[0].length;
  const grid = range(R + 1).map((r) =>
    range(N).map((i) => {
      const t = r / R,
        a = lines[0][i],
        b = lines[1][i],
        k = r === 0 || r === R ? 0 : 1;
      const out2 = Math.sin(t * Math.PI) * bulge;
      const h = [b[0] - a[0], b[2] - a[2]],
        l = Math.hypot(...h) || 1;
      const push = k * (out2 * (0.35 + chance(i * 7 + r, seed) * 1.1) - bulge * 0.35);
      return [a[0] + h[0] * t + (h[0] / l) * push, a[1] + (b[1] - a[1]) * t + k * (chance(i * 3 + r * 11, seed + 1) - 0.5) * bulge * 0.7, a[2] + h[1] * t + (h[1] / l) * push];
    }),
  );
  for (let r = 0; r < R; r++)
    for (let i = 0; i + 1 < N; i++) {
      const c = tint(color, 0.86 + 0.26 * chance(i + r * 31, seed + 2)),
        [a, b, d, e] = [grid[r][i], grid[r][i + 1], grid[r + 1][i + 1], grid[r + 1][i]];
      tri(out, slot, a, e, d, c);
      tri(out, slot, a, d, b, tint(c, 0.95));
    }
}

/** A gabled roof over a line of points [x, z], half wide on each side: eaves at y, ridge at Y; walls under it down to base. */
function longHouse(out, line, half, { base, y, top, wall, tile, over = 0.35, slot = 'plaster' }, detail) {
  const n = line.length;
  const nor = line.map((p, i) => {
    const a = line[Math.max(0, i - 1)],
      b = line[Math.min(n - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  });
  const at = (i, d, h) => [line[i][0] + nor[i][0] * d, h, line[i][1] + nor[i][1] * d];
  const drop = (over * (top - y)) / half;
  for (let i = 0; i + 1 < n; i++) {
    quad4(out, slot, at(i, half, base), at(i + 1, half, base), at(i + 1, half, y), at(i, half, y), wall);
    quad4(out, slot, at(i + 1, -half, base), at(i, -half, base), at(i, -half, y), at(i + 1, -half, y), wall);
    quad4(out, 'tile', at(i, half + over, y - drop), at(i + 1, half + over, y - drop), at(i + 1, 0, top), at(i, 0, top), tile);
    quad4(out, 'tile', at(i + 1, -half - over, y - drop), at(i, -half - over, y - drop), at(i, 0, top), at(i + 1, 0, top), tile);
  }
  for (const [i, s] of [[0, 1], [n - 1, -1]]) {
    const p = [at(i, -half * s, base), at(i, half * s, base), at(i, half * s, y), at(i, 0, top), at(i, -half * s, y)];
    fan(out, slot, p, wall);
  }
  void detail;
}

// ------------------------------------------------------------------------------------ parts

const WEST = [[-61.4, -4.7], [-69.4, 5.2], [-63.9, 20.2], [-69.2, 23.5], [-74.5, 18.4], [-79.6, 25.7], [-81.1, 31.2], [-67.2, 31.7], [-58.4, 33.1], [-50.6, 35.2], [-42.6, 33.5], [-20, 42], [34, 12], [9, -48], [-30, -44], [-56, -20]];
const MAIN = [
  [-42.6, 33.5], [-38.4, 38.9], [-28.3, 46.5], [-17.9, 51.7], [-13, 55.4], [-10.5, 50.3], [29.5, 41.5], [40, 38.4], [74.4, 36.3], [98.6, 34.8],
  [56.6, -1.9], [48.7, -0.2], [49.3, 11.6], [41.4, 11.4], [11.3, -52.8], [20.1, -56.4], [26.6, -48.3], [34.5, -51.8], [28, -92.6], [-16, -83.6],
  [-17.4, -81.5], [-15.4, -67.6], [-2.1, -67.8], [-0.3, -58.3], [0.3, -49.3], [29.3, 7.9], [-23.5, 34.5], [-31, 33.5], [-36.5, 27.5],
];
const BARRACKS = [[-3.2, -36.3], [17.7, 4.8], [-23.7, 25.7], [-30, 13.2], [-45.1, 20.9], [-52.7, 5.9], [-44.5, 1.7], [-47.4, -4], [-40.9, -7.3], [-44.9, -15.2]];

/** The low platform at the tip of the rock, floor of the court too. */
function west(out, detail) {
  platform(out, WEST, { y: SEA, base: 6, batter: 0.12, wall: 1.25, thick: 1.5, edges: range(10), color: STONE, cap: DECK, crest: PALE, paint: () => STONE }, detail);
}

/** South rampart, bastion of Austria, curtain and bastion of Tejeda under one terrace. */
function main(out, detail) {
  const tone = (e) => {
    if (e >= 24) return WASH;
    if (e === 5 || e === 6 || e === 7) return [[17.6, OLD], [HIGH, WASH]];
    if (e === 8) return [[19, OLD], [HIGH, STONE]];
    return e < 4 ? STONE : [[13, OLD], [HIGH, STONE]];
  };
  platform(out, MAIN, { y: HIGH, base: 3, batter: 0.1, wall: 1.5, thick: 1.3, edges: range(23), guns: { 8: 3, 9: 5, 13: 3, 17: 4, 18: 4 }, half: 0.8, sill: 0.5, color: STONE, cap: DECK, crest: PALE, paint: tone }, detail);
  if (detail < 1) return;
  // Low walls along the court's edge.
  for (const [i, j] of [[24, 25], [25, 26], [26, 27], [27, 28]]) {
    const F = wallFace(MAIN[i], MAIN[j]);
    fbox(out, 'stone', F, 0.3, F.length - 0.3, HIGH, HIGH + 0.9, -0.7, 0, PALE);
  }
  // Casemate windows of the south wall and their doors to the court.
  const S = wallFace(MAIN[5], MAIN[6]);
  for (let i = 0; i < 8; i++) hole(out, { ...S, P: (u, y, d) => S.P(u, y, d + (HIGH - y) * 0.1) }, 3 + i * 4.9, 19.4, 21.1, 0.55, detail, { color: PALE, d: 0.09 });
  const Q = wallFace(MAIN[7], MAIN[8]);
  for (let i = 0; i < 3; i++) hole(out, { ...Q, P: (u, y, d) => Q.P(u, y, d + (HIGH - y) * 0.1) }, 4 + i * 7, 19.6, 21, 0.5, detail, { color: PALE, d: 0.09 });
  const C = wallFace(MAIN[25], MAIN[26]);
  const E = wallFace(MAIN[24], MAIN[25]);
  for (let i = 0; i < 6; i++) hole(out, C, 7 + i * 9, SEA, SEA + 3.4, 1.1, detail, { color: PALE, round: true });
  for (let i = 0; i < 5; i++) hole(out, E, 8 + i * 11, SEA, SEA + 3.4, 1.1, detail, { color: PALE, round: true });
  // Raised gun banks behind the landward parapets.
  if (detail < 2) return;
  for (const [a, b] of [[[88, 27], [62, 4.5]], [[36, -4], [16, -47]], [[29, -58], [24.5, -84]]]) {
    const F = facade(a, [b[0] - a[0], b[1] - a[1]]),
      L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    fbox(out, 'stone', F, 0, L, HIGH, HIGH + 0.45, -3.6, 1.2, DECK);
  }
}

/** The gun platforms over the open sea: the tower at the north-west and the long battery beside it, and the two thick magazines. */
function north(out, detail) {
  const o = { base: 4, batter: 0.13, wall: 1.3, thick: 1.6, color: STONE, cap: DECK, crest: PALE, paint: () => STONE };
  platform(out, [[-49.6, -31.5], [-61.5, -22.5], [-61.4, -4.7], [-57, -3.4], [-55.4, -14.5], [-49, -24.6]], { ...o, y: 24.2, edges: [0, 1, 2], wall: 1.6 }, detail);
  platform(out, [[-0.3, -58.3], [-10.4, -53.8], [-11.7, -56.9], [-48.6, -40], [-48.4, -24.6], [0.4, -49.2]], { ...o, y: 21.8, edges: [0, 1, 2, 3], guns: { 2: 3 }, half: 1.2, wall: 1.4 }, detail);
  // The step of the cliff beside Tejeda, close to the water.
  if (detail > 0) extrude(out, 'rock', [[-17, -68], [-13, -57], [1, -55], [1, -69]], 0, 7.4, ROCK);
  if (detail < 1) return;
  for (const [x, z, a, r, h] of [[-7, -77, 5.2, 3.6, 2.9], [17, -84, 5.6, 3.8, 3.1]]) {
    const n = [6, 8, 10, 14][detail];
    const ring = range(n).map((i) => {
      const t = (i / n) * 6.28318;
      return [x + Math.sign(Math.cos(t)) * (a - r) + r * Math.cos(t), z + r * Math.sin(t)];
    });
    extrude(out, 'stone', ring, HIGH - 0.2, HIGH + h, STONE, { topColor: WHITE });
    if (detail > 1) extrude(out, 'stone', ring.map(([p, q]) => [x + (p - x) * 1.05, z + (q - z) * 1.05]), HIGH + h - 0.35, HIGH + h + 0.12, PALE, { topColor: WHITE, bottom: true });
  }
  for (const s of [0.24, 0.5, 0.76]) cannon(out, [-11.7 - 36.9 * s + 2, -56.9 + 16.9 * s + 4.6], 21.8, 3.58, detail, { long: 4, r: 0.3 });
  for (const [x, z, t] of [[4, -79, 3.3], [-9, -72, 4.6], [24, -76, 1.8], [25, -66, 1.8]]) cannon(out, [x, z], HIGH + (x > 20 ? 0.45 : 0), t, detail, { long: 3.6 });
  for (const s of [0.2, 0.5, 0.8]) cannon(out, [85 - 24 * s, 24.4 - 21 * s], HIGH + 0.45, 2.42, detail);
}

/** The barracks in the middle of the court, three storeys under a terrace of red brick. */
function barracks(out, detail) {
  const top = 25.1;
  const ring = outwardRing(BARRACKS);
  extrude(out, 'plaster', ring, SEA - 0.5, top, WASH, { topSlot: 'plaster', topColor: BRICK });
  if (detail < 1) return;
  const inner = grown(ring, -0.7);
  ring.forEach((a, i) => {
    const j = (i + 1) % ring.length,
      F = wallFace(a, ring[j]),
      y = top + 0.95;
    const v = ([x, z], h) => [x, h, z];
    quad4(out, 'plaster', v(a, top), v(ring[j], top), v(ring[j], y), v(a, y), WHITE);
    quad4(out, 'plaster', v(a, y), v(ring[j], y), v(inner[j], y), v(inner[i], y), WHITE);
    quad4(out, 'plaster', v(inner[j], top), v(inner[i], top), v(inner[i], y), v(inner[j], y), WHITE);
    if (detail < 2) return;
    if (detail === 3) course(out, F, 0, F.length, top - 0.45, top, 0.25, WHITE, 'plaster');
    const n = Math.floor(F.length / 4.6);
    for (let k = 0; k < n; k++) {
      const u = (F.length * (k + 0.5)) / n;
      hole(out, F, u, SEA + 0.1, SEA + 1.9, 0.55, detail, { color: WHITE, slot: 'plaster', frame: detail === 3 ? 0.15 : 0 });
      hole(out, F, u, SEA + 3, SEA + 5.1, 0.6, detail, { color: WHITE, slot: 'plaster', frame: detail === 3 ? 0.15 : 0 });
      hole(out, F, u, SEA + 6.1, SEA + 7.9, 0.5, detail, { color: WHITE, slot: 'plaster', frame: detail === 3 ? 0.15 : 0 });
    }
  });
  // Louvred skylights in a row along the southern edge, one in the west.
  const F = facade([17.7, 4.8], [-41.4, 20.9]);
  if (detail > 1) for (let i = 0; i < 7; i++) fbox(out, 'plaster', F, 4 + i * 5.6, 6 + i * 5.6, top, top + 1, -4.6, -1.8, tint(DECK, 0.8));
  abox(out, 'plaster', [-41, top, 6], [-38.4, top + 0.9, 8.4], tint(DECK, 0.8), { bottom: false });
}

/** The lighthouse of 1845: a tapering stone shaft, a gallery on a cornice and a glazed lantern under a metal dome. */
function lighthouse(out, detail) {
  const at = [-55.5, 25.6],
    n = [6, 8, 14, 24][detail];
  const L = (list, color, slot = 'plaster', o = {}) => lathe(out, slot, at, list.map(([h, r]) => [SEA + h, r, r]), n, color, { capTop: false, ...o });
  if (detail < 1) {
    L([[-0.3, 2.65], [18.3, 2.1], [22.2, 1.7]], PALE);
    return L([[22.2, 1.7], [25, 1.4], [26.6, 0]], SILVER, 'dark');
  }
  L([[-0.3, 2.95], [0.9, 2.95], [1, 2.66], [17, 2.12]], PALE);
  L([[17, 2.12], [17.5, 2.3], [17.8, 2.75], [18.2, 2.95], [18.4, 2.95]], WHITE);
  L([[18.4, 2.95], [18.4, 1.72], [21.2, 1.72], [21.3, 1.95], [21.55, 1.95], [21.55, 1.62]], WHITE);
  L([[21.55, 1.62], [24.1, 1.62]], GLASS, 'dark');
  L([[24.1, 1.62], [24.1, 1.86], [24.4, 1.86], [24.9, 1.62], [25.4, 1.1], [25.75, 0.5], [25.8, 0.34], [26.2, 0.38], [26.5, 0.2], [26.7, 0]], SILVER, 'dark');
  if (detail < 2) return;
  const face = (a, r) => facade([at[0] + Math.sin(a) * r, at[1] + Math.cos(a) * r], [Math.cos(a), -Math.sin(a)]);
  // Five windows one over the other to the harbour and to the court, the door below.
  for (const a of [0.25, 0.25 + Math.PI, 1.8])
    for (const h of [3.6, 6.6, 9.6, 12.4, 15]) hole(out, face(a, 2.7 - h * 0.034 - 0.03), 0, SEA + h, SEA + h + 1, 0.34, detail, { color: WHITE, slot: 'plaster', frame: detail === 3 ? 0.14 : 0, d: 0.05 });
  hole(out, face(1.35, 2.95), 0, SEA, SEA + 2.4, 0.6, detail, { color: WHITE, slot: 'plaster', d: 0.04 });
  for (let i = 0; i < 8; i++) hole(out, face((i / 8) * 6.28318, 1.6), 0, SEA + 18.9, SEA + 20.8, 0.36, detail, { color: WHITE, slot: 'plaster', round: true, frame: 0, d: 0.13 });
  // Railing of the gallery, glazing bars of the lantern.
  const m = detail === 3 ? 16 : 8;
  for (const [h, w] of [[19.3, 0.1], [18.85, 0.07]]) if (detail === 3 || h > 19) torusRing(out, at, SEA + h, 2.82, w, n);
  for (let i = 0; i < m; i++) {
    const a = (i / m) * 6.28318,
      F = face(a, 2.82);
    if (detail === 3) fbox(out, 'dark', F, -0.04, 0.04, SEA + 18.4, SEA + 19.3, -0.04, 0.04, IRON);
    const G = face(a, 1.62);
    quad4(out, 'dark', G.P(-0.05, SEA + 21.55, 0.05), G.P(0.05, SEA + 21.55, 0.05), G.P(0.05, SEA + 24.1, 0.05), G.P(-0.05, SEA + 24.1, 0.05), SILVER);
  }
  if (detail === 3) for (const h of [22.4, 23.25]) torusRing(out, at, SEA + h, 1.66, 0.08, n, SILVER);
  // The keeper's hut at its foot.
  abox(out, 'plaster', [-51.6, SEA, 22.4], [-48.4, SEA + 3.2, 27.4], PALE, { bottom: false });
}

/** A thin round rail. */
function torusRing(out, [x, z], y, r, w, n, color = IRON) {
  const p = (i, R, h) => [x + R * Math.sin((i / n) * 6.28318), h, z + R * Math.cos((i / n) * 6.28318)];
  for (let i = 0; i < n; i++) {
    quad4(out, 'dark', p(i, r + w / 2, y - w / 2), p(i + 1, r + w / 2, y - w / 2), p(i + 1, r + w / 2, y + w / 2), p(i, r + w / 2, y + w / 2), color);
    quad4(out, 'dark', p(i, r + w / 2, y + w / 2), p(i + 1, r + w / 2, y + w / 2), p(i + 1, r - w / 2, y + w / 2), p(i, r - w / 2, y + w / 2), color);
    quad4(out, 'dark', p(i + 1, r - w / 2, y - w / 2), p(i, r - w / 2, y - w / 2), p(i, r - w / 2, y + w / 2), p(i + 1, r - w / 2, y + w / 2), color);
  }
}

/** The signal house on the south terrace with its lookout storey and hipped tile roof, and the mast with the flag. */
function signals(out, detail) {
  const F = facade([-17, 34.4], [2.1, 12.9]); // the long west side runs south
  const w = 13,
    d = 5.2;
  const B = (a, b, y, Y, e, c, slot = 'plaster') => fbox(out, slot, facade(F.P(w, 0, -d).filter((_, i) => i !== 1), [-F.along[0], -F.along[1]]), a - e, b + e, y, Y, -d - e, e, c, { bottom: true });
  B(0, w, HIGH - 0.3, HIGH + 3.1, 0, WASH);
  B(0, w, HIGH + 3.1, HIGH + 6.1, 0, WASH);
  const E = facade(F.P(w, 0, -d).filter((_, i) => i !== 1), [-F.along[0], -F.along[1]]); // the east side, seen from the land
  const eave = HIGH + 6.1,
    rise = 1.7,
    o = 0.8;
  const v = (u, y, k) => E.P(u, y, k);
  const [p, q, r, s] = [v(-o, eave, o), v(w + o, eave, o), v(w + o, eave, -d - o), v(-o, eave, -d - o)],
    [a, b] = [v(d / 2, eave + rise, -d / 2), v(w - d / 2, eave + rise, -d / 2)];
  quad4(out, 'tile', p, q, b, a, TILE);
  quad4(out, 'tile', r, s, a, b, TILE);
  tri(out, 'tile', q, r, b, TILE);
  tri(out, 'tile', s, p, a, TILE);
  quad4(out, 'plaster', s, r, q, p, WHITE);
  if (detail < 1) return;
  for (const [face, L] of [[E, w], [facade(v(w, 0, -d).filter((_, i) => i !== 1), F.along), w], [facade(v(0, 0, -d).filter((_, i) => i !== 1), [-E.normal[0] * -1, -E.normal[1] * -1]), d], [facade(v(w, 0, 0).filter((_, i) => i !== 1), [-E.normal[0], -E.normal[1]]), d]]) {
    const n = Math.round(L / 2.4);
    if (detail === 1) {
      quad4(out, 'dark', face.P(0.5, HIGH + 3.9, 0.12), face.P(L - 0.5, HIGH + 3.9, 0.12), face.P(L - 0.5, HIGH + 5.2, 0.12), face.P(0.5, HIGH + 5.2, 0.12), GLASS);
      continue;
    }
    for (let i = 0; i < n; i++) hole(out, face, (L * (i + 0.5)) / n, HIGH + 3.9, HIGH + 5.3, 0.8, detail, { color: WHITE, slot: 'plaster', tone: GLASS, frame: 0.12 });
    course(out, face, -0.1, L + 0.1, HIGH + 2.95, HIGH + 3.2, 0.2, WHITE, 'plaster');
    if (L > 6) for (const u of [3, 9.5]) hole(out, face, u, HIGH + 0.05, HIGH + 2.2, 0.5, detail, { color: WHITE, slot: 'plaster', frame: 0.12 });
  }
  const m = [-4.6, 45.2],
    t = detail === 1 ? 0.5 : 0.34;
  beam(out, 'plaster', [m[0], HIGH, m[1]], [m[0], HIGH + 18.5, m[1]], t, t, WHITE);
  beam(out, 'plaster', [m[0], HIGH + 18.5, m[1]], [m[0], HIGH + 29, m[1]], t * 0.6, t * 0.6, WHITE);
  beam(out, 'plaster', [m[0] - 5, HIGH + 17.9, m[1] + 2.2], [m[0] + 5, HIGH + 17.9, m[1] - 2.2], t * 0.55, t * 0.55, WHITE);
  if (detail < 2) return;
  lathe(out, 'plaster', m, [[HIGH + 17.4, 0.75, 0.75], [HIGH + 18.3, 0.75, 0.75]], 8, WHITE, { capBottom: true });
  if (detail === 3) for (const [x, z] of [[-9, 5], [8, 7], [7, -9], [-7, -10]]) beam(out, 'dark', [m[0], HIGH + 17.5, m[1]], [m[0] + x, HIGH + 0.1, m[1] + (z > 4 ? 3.4 : z)], 0.06, 0.06, IRON);
  // The flag of Cuba.
  const W = facade([m[0] + 0.15, m[1]], [0.86, -0.5]),
    h = HIGH + 24.2;
  for (const s of [1, -1]) {
    const P = (u, y) => W.P(u, y, 0.03 * s);
    const Q = (u0, u1, y0, y1, col) => (s > 0 ? quad4(out, 'dark', P(u0, y0), P(u1, y0), P(u1, y1), P(u0, y1), col) : quad4(out, 'dark', P(u1, y0), P(u0, y0), P(u0, y1), P(u1, y1), col));
    for (const i of range(5)) Q(0, 7, h + i * 0.72, h + (i + 1) * 0.72, i % 2 ? WHITE : BLUE);
    const T = [W.P(0, h, 0.09 * s), W.P(3, h + 1.8, 0.09 * s), W.P(0, h + 3.6, 0.09 * s)];
    tri(out, 'dark', ...(s > 0 ? T : [T[2], T[1], T[0]]), RED);
  }
}

/** Sentry boxes at the corners of the south wall and the bastions. */
function boxes(out, detail) {
  if (detail < 1) return garita(out, [98.2, 34.9], HIGH + 0.1, 1.55, 0, { color: WHITE, h: 3 });
  garita(out, [98.2, 34.9], HIGH + 0.1, 1.55, detail, { color: STONE, domed: WHITE, h: 3, face: 1.4 });
  garita(out, [-13, 55.8], HIGH - 0.4, 1.25, detail, { color: STONE, domed: WHITE, h: 2.8, face: 0 });
  garita(out, [28.2, -92.6], HIGH + 0.1, 1.3, detail, { color: STONE, domed: WHITE, h: 2.6, face: 2.6 });
  garita(out, [46.8, 115.4], 7.4, 2.0, detail, { color: OLD, domed: STONE, h: 3.1, face: 0.6 });
}

/** The low outwork before the south wall and the gabled guardhouse at the tip of Austria, where the way in begins. */
function works(out, detail) {
  if (detail > 0) platform(out, [[-12, 51], [-7.2, 51.6], [-0.8, 51.4], [8.4, 53.2], [19.6, 55.7], [19.8, 49], [19.5, 42], [-10, 48]], { y: 17.3, base: 3, batter: 0.06, wall: 1, thick: 0.8, edges: [0, 1, 2, 3, 4, 5], roll: 0.2, color: OLD, cap: DECK, crest: PALE, paint: () => OLD }, detail);
  if (detail > 0) hole(out, facade([19.95, 55], [0, -1]), 4.6, 13, 15, 0.8, detail, { color: PALE, d: 0.25 });
  longHouse(out, [[111, 38.6], [84, 40.6]], 3.7, { base: 3, y: LAND + 2.4, top: LAND + 6.2, wall: STONE, tile: WHITE, over: 0.1 }, detail);
  if (detail > 0) hole(out, facade([111, 42.3], [0, -1]), 3.6, LAND, LAND + 2.3, 0.7, detail, { color: WHITE, d: 0.1 });
}

/** The dry moat's floor, its outer wall, and the walled way that leads down to it. */
function moat(out, detail) {
  const outer = [[28, -103], [40, -106], [56.5, -97], [59.6, -62.8], [62.6, -53.8], [74.9, -38.8], [76.6, -22.3], [82.1, -16.6], [74.2, -10.3], [100.3, 10.9], [121.4, 28.3], [122.2, 32.2], [118.5, 35.8], [110.4, 36.2]];
  const ring = [...outer, [88, 36], [60, 30], [36, 14], [6, -50], [22, -70], [22, -95]];
  floor(out, 'rock', ring, MOAT, SAND);
  for (let i = 0; i + 1 < outer.length; i++) {
    const a = outer[i + 1],
      b = outer[i];
    const F = wallFace(a, b);
    // Seen from inside the moat: the wall, its coping, and a skirt sunk into the ground behind.
    const y = LAND + 0.35,
      par = i > 7 && i < 11 ? 1 : 0.1;
    fbox(out, 'stone', F, -0.4, F.length + 0.4, MOAT - 1, y + par, -1.5, 0, i % 2 ? OLD : STONE);
    // Paving behind it, out over the edge of the World's cut ground.
    fbox(out, 'stone', F, -0.6, F.length + 0.6, LAND - 1, LAND + 0.08, -0.2, 1.7, DECK);
  }
  if (detail < 1) return;
  // The way's far wall.
  const G = wallFace([80.9, -15.6], [135.4, 27.6]);
  fbox(out, 'stone', G, 0, G.length, LAND - 3, LAND + 1.2, -0.45, 0.45, PALE);
}

/** The rock from the northern moat round the tip to the Twelve Apostles. */
function cliff(out, detail) {
  const upper = [
    [57, 9, -99], [41, 9, -108], [28.5, 7, -96.5], [6, 6.5, -92], [-17, 6.5, -87], [-20.5, 7, -82], [-19.5, 7.4, -67], [-13, 7, -60.5], [-30, 7, -52], [-50.5, 7, -43], [-52, 7.5, -34],
    [-64.5, 8, -25.5], [-64.5, 8, -5.5], [-72.5, 8, 5], [-71, 8, 14], [-76, 8.5, 15.5], [-82, 8.5, 25], [-83.4, 8.5, 32.6], [-67, 9.5, 33.8], [-58, 11, 35.2], [-50, 12.5, 37], [-43.6, 13.6, 36], [-39.4, 14, 41], [-29, 14.4, 48.8], [-18.4, 15, 53.8], [-13.6, 15, 58], [-6, 14.4, 53], [8, 12, 53], [12.2, 7, 56.6],
    [15.2, 3.4, 71.4], [20.4, 3.2, 84.6], [25.3, 3, 93], [32.3, 3, 100.6], [39.4, 3, 106.8], [47.4, 3, 114.4], [62.9, 3.6, 104.4],
  ];
  const lower = [
    [56, -104], [38, -114], [25, -103], [4, -99], [-20, -94], [-27, -84], [-28, -70], [-24, -64], [-34, -60], [-57, -50], [-60, -40],
    [-72, -31], [-72, -8], [-80, 3], [-79, 9], [-84, 10], [-90, 23], [-91, 37], [-71, 41], [-60, 42], [-51, 45], [-45, 47], [-39, 48.5], [-32, 54], [-22, 61], [-14, 67.5], [-5, 74], [1, 79], [4, 82.5],
    [7, 86], [12, 92], [18, 98.6], [26, 106], [35, 115], [46, 125.6], [62.6, 121],
  ].map(([x, z], i) => [x, i < 1 ? 5 : x > 61 && z > 120 ? 2.4 : -1.6, z]);
  floor(out, 'rock', [[-50, -34], [-64.6, -25.6], [-64.6, -5.6], [-72.6, 5], [-71.1, 14.1], [-76.1, 15.6], [-82.1, 25], [-83.5, 32.7], [-67, 33.9], [-50, 30]], 7.7, ROCK);
  // Shelves of rock between the walls and the broken edge.
  floor(out, 'rock', [[24, -96], [6, -92.1], [-17, -87.1], [-20.6, -82], [-19.6, -66.9], [-13, -60.6], [-30, -52.1], [-50.6, -43.1], [-52.1, -34], [-64.6, -25.6], [-40, -20], [-5, -50], [0, -75], [24, -84]], 6.45, ROCK);
  floor(out, 'rock', [[36, -106], [41, -108.1], [57.2, -99.1], [55, -95], [36, -102]], 8.6, ROCK);
  floor(out, 'rock', [[-72, 28], [-42, 28], [-42, 38], [-50, 36.9], [-58, 35.1], [-67, 33.8], [-72, 33.4]], 9, ROCK);
  floor(out, 'rock', [[-16, 46], [6, 46], [6, 53.1], [-6, 53.1], [-13.6, 58.1]], 14, ROCK);
  floor(out, 'rock', [[16, 40], [34, 40], [34, 52], [16, 52]], 7.05, ROCK);
  const far = (l) => (detail < 1 ? l.filter((_, i) => i % 2 === 0) : l);
  crag(out, far(upper), far(lower), detail, { rows: 6, bulge: 2.6, color: ROCK, seed: 5 });
}

/** The Battery of the Twelve Apostles: a curved sea wall with twelve guns, the tiled shed behind them and white houses. */
function apostles(out, detail) {
  const deck = 7.2;
  const sea = [[10.9, 52.3], [11.1, 56.8], [13.8, 71.7], [19.1, 85.1], [24.2, 94], [31.4, 101.7], [38.5, 107.9], [47.3, 115.7], [62.8, 105.6]];
  platform(out, [...sea, [82, 79.4], [72, 72.5], [57, 70], [44, 49.5], [28, 47]], { y: deck, base: -1.5, batter: 0.08, wall: 1.3, thick: 1.7, edges: range(8), color: OLD, cap: DECK, crest: PALE, paint: () => OLD }, detail);
  longHouse(out, detail < 1 ? [[33, 65.8], [43.6, 85.4], [58.4, 98.6]] : [[33, 65.8], [37.6, 76.4], [43.6, 85.4], [51.4, 93.4], [58.4, 98.6]], 3.3, { base: deck - 2, y: deck + 2.7, top: deck + 4.4, wall: WHITE, tile: TILE }, detail);
  longHouse(out, [[62.5, 97.5], [75.8, 78]], 4.6, { base: 2, y: deck + 3.2, top: deck + 5.2, wall: WHITE, tile: TILE }, detail);
  if (detail > 0) longHouse(out, [[66.5, 86], [61.6, 78.4]], 3.6, { base: 2, y: deck + 2.9, top: deck + 4.3, wall: WHITE, tile: TILE }, detail);
  if (detail > 0) longHouse(out, [[40, 54], [26, 56.3]], 3.3, { base: 3, y: deck + 2.8, top: deck + 4.4, wall: WHITE, tile: TILE }, detail);
  if (detail > 0) longHouse(out, [[83.2, 99.6], [76.2, 105.4]], 3.4, { base: 1, y: 6.4, top: 7.9, wall: WHITE, tile: TILE }, detail);
  if (detail < 2) return;
  const guns = 12;
  const line = [[15.6, 58], [18.2, 71], [23.2, 83.4], [28, 91.6], [34.6, 98.6], [44, 107]];
  for (let k = 0; k < guns; k++) {
    const t = ((k + 0.5) / guns) * (line.length - 1),
      i = Math.min(line.length - 2, Math.floor(t)),
      f = t - i;
    const [a, b] = [line[i], line[i + 1]];
    cannon(out, [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], deck, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), detail, { long: 4, r: 0.3 });
  }
  for (const [a, b, n] of [[[37.8, 58.2], [26.2, 60], 2], [[66.6, 101], [80.4, 80.6], 4]]) {
    const H = wallFace(a, b);
    for (let i = 0; i < n; i++) hole(out, H, (H.length * (i + 0.5)) / n, deck + 0.9, deck + 2.2, 0.5, detail, { color: WHITE, slot: 'plaster', frame: 0 });
  }
}

const OVER = ['dark'],
  GROUND = ['rock'];
function build(out, detail) {
  west(out, detail);
  main(out, detail);
  north(out, detail);
  barracks(out, detail);
  lighthouse(out, detail);
  signals(out, detail);
  boxes(out, detail);
  works(out, detail);
  moat(out, detail);
  cliff(out, detail);
  apostles(out, detail);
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

