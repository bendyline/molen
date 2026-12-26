/**
 * The Sakyamuni Pagoda of Fogong Temple, Yingxian, 1056: an octagon of timber, five storeys and six roofs on a
 * stone platform of two steps. Every storey stands on a ring of brackets with a balcony; bracket sets carry the
 * eaves; an iron finial ends the top roof.
 *
 * Frame (footprint.json): origin on the axis of the tower, +X east, +Z south to the front; Y = 0 is the court. Heights are scaled
 * from a level aerial photograph by the published 67.31 m; the ring of outer columns is the published 30.27 m wide.
 * Eight equal sides are drawn from one description: a point is given by its side k, the distance u along the
 * side and the distance a of the side from the axis. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fbox, lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.85 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.85 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.8 },
  paint: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.7 },
};

const TILE = rgb('8b857a'),
  RIB = rgb('a29b8d'),
  EDGE = rgb('8f8778'),
  HIP = rgb('a9a192'),
  UNDER = rgb('4f362b'),
  RAFTER = rgb('80604b'),
  BRACKET = rgb('8a674f'),
  SHADE = rgb('5f4031'),
  RED = rgb('784336'),
  POST = rgb('6c3f34'),
  RAIL = rgb('824c3e'),
  PANEL = rgb('b9a27c'),
  WALL = rgb('97402f'),
  DADO = rgb('8b8880'),
  COLUMN = rgb('6a5145'),
  STONE = rgb('ab9f8c'),
  COPING = rgb('bdb3a2'),
  PAVE = rgb('a69d8e'),
  DARK = rgb('2a211d'),
  IRON = rgb('4b4640'),
  BRICK = rgb('97897a'),
  BOARD = rgb('c9c0ab'),
  INK = rgb('35312d'),
  BLUE = rgb('3f55a6');

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const N = 8,
  T = Math.tan(Math.PI / N),
  C = Math.cos(Math.PI / N);
/** The eight sides (k = 0 south, then toward the east) and the eight corners between them. */
const turned = (angle) => facade([0, 0], [Math.cos(angle), -Math.sin(angle)]);
const SIDES = range(N).map((k) => turned((k * 2 * Math.PI) / N));
const CORNERS = range(N).map((k) => turned(((k + 0.5) * 2 * Math.PI) / N));

const pane = (out, slot, F, u0, u1, y0, y1, a, color) =>
  quad4(out, slot, F.P(u0, y0, a), F.P(u1, y0, a), F.P(u1, y1, a), F.P(u0, y1, a), color);
/** A belt round the tower from the ring (a0, y0) up to the ring (a1, y1). */
function belt(out, slot, a0, y0, a1, y1, color) {
  for (const F of SIDES)
    quad4(out, slot, F.P(-a0 * T, y0, a0), F.P(a0 * T, y0, a0), F.P(a1 * T, y1, a1), F.P(-a1 * T, y1, a1), color);
}
/** A level ring between two distances, seen from above. */
const floor = (out, slot, a0, a1, y, color) => belt(out, slot, a1, y, a0, y, color);
/** A box standing out of a side: front, ends, top and bottom as asked. */
function stud(out, slot, F, u0, u1, y0, y1, a0, a1, color, { top = true, bottom = true, ends = true } = {}) {
  const P = F.P;
  pane(out, slot, F, u0, u1, y0, y1, a1, color);
  if (ends) {
    quad4(out, slot, P(u0, y0, a0), P(u0, y0, a1), P(u0, y1, a1), P(u0, y1, a0), color);
    quad4(out, slot, P(u1, y0, a1), P(u1, y0, a0), P(u1, y1, a0), P(u1, y1, a1), color);
  }
  if (top) quad4(out, slot, P(u0, y1, a1), P(u1, y1, a1), P(u1, y1, a0), P(u0, y1, a0), color);
  if (bottom) quad4(out, slot, P(u0, y0, a0), P(u1, y0, a0), P(u1, y0, a1), P(u0, y0, a1), color);
}

// ------------------------------------------------------------------------------------- roofs

/**
 * One skirt of roof: from the ring (top.a, top.y) down to the eave (a, y), a little hollow, its corners drawn out
 * and up. `wall` is the ring under it where the rafters end.
 */
function roof(out, { a, y, top, wall, sag = 0.14, lift = 0.5, ext = 0.35 }, detail) {
  const cols = pick(detail, 1, 1, 4, 8),
    rows = pick(detail, 1, 1, 2, 3),
    thick = pick(detail, 0.45, 0.45, 0.34, 0.3);
  const point = (F, t, s) => {
    const e = Math.pow(Math.abs(t), 5) * Math.pow(s, 3),
      d = top.a + (a - top.a) * s + ext * e;
    return F.P(t * d * T, top.y - (top.y - y) * (s + sag * s * (1 - s) * 2) + lift * e, d);
  };
  const across = range(cols + 1).map((i) => {
    const t = (i / cols) * 2 - 1;
    return cols > 2 ? Math.sign(t) * (1 - Math.pow(1 - Math.abs(t), 1.35)) : t;
  });
  const shift = (p, F, d, h) => [p[0] - F.normal[0] * d, p[1] - h, p[2] - F.normal[1] * d];
  for (const F of SIDES) {
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++)
        quad4(out, 'tile', point(F, across[i], (j + 1) / rows), point(F, across[i + 1], (j + 1) / rows), point(F, across[i + 1], j / rows), point(F, across[i], j / rows), TILE);
    const edge = across.map((t) => point(F, t, 1)),
      low = edge.map((p, i) => {
        const d = 0.25;
        const q = shift(p, F, d, thick),
          u = -across[i] * d * T;
        return [q[0] + F.along[0] * u, q[1], q[2] + F.along[1] * u];
      }),
      inner = across.map((t) => F.P(t * wall.a * T, wall.y, wall.a));
    for (let i = 0; i < cols; i++) {
      quad4(out, detail > 1 ? 'tile' : 'wood', low[i], low[i + 1], edge[i + 1], edge[i], detail > 1 ? EDGE : UNDER);
      quad4(out, 'wood', inner[i], inner[i + 1], low[i + 1], low[i], UNDER);
    }
    if (detail < 2) continue;
    // Barrel tiles: three-sided bars down the slope.
    const n = Math.round((2 * a * T) / pick(detail, 0, 0, 1.35, 0.68)),
      w = pick(detail, 0, 0, 0.26, 0.12),
      h = pick(detail, 0, 0, 0.12, 0.13),
      steps = pick(detail, 0, 0, 1, 2);
    for (let i = 0; i < n; i++) {
      const u = -a * T + ((i + 0.5) / n) * 2 * a * T;
      // A bar starts where the hip lets it.
      const s0 = Math.max(0, (Math.abs(u) / T - top.a) / (a - top.a));
      if (s0 > 0.9) continue;
      const at = (s, du, dy) => {
        const d = top.a + (a - top.a) * s,
          t = Math.max(-1, Math.min(1, u / (d * T)));
        const p = point(F, t, s);
        return [p[0] + F.along[0] * du, p[1] + dy, p[2] + F.along[1] * du];
      };
      for (let j = 0; j < steps; j++) {
        const s = s0 + ((1 - s0) * j) / steps,
          e = s0 + ((1 - s0) * (j + 1)) / steps;
        quad4(out, 'tile', at(e, -w, -0.07), at(e, 0, h), at(s, 0, h), at(s, -w, -0.07), RIB);
        quad4(out, 'tile', at(e, 0, h), at(e, w, -0.07), at(s, w, -0.07), at(s, 0, h), RIB);
      }
      if (detail === 3) tri(out, 'tile', at(1, -w, -0.1), at(1, w, -0.1), at(1, 0, h), HIP);
    }
    if (detail === 3) {
      // Rafters under the eave: pale strips on the dark boards.
      const m = Math.round((2 * a * T) / 0.75);
      const mix = (t) => {
        const x = ((t + 1) / 2) * cols;
        let i = 0;
        while (i + 1 < cols && across[i + 1] < t) i++;
        const f = (t - across[i]) / (across[i + 1] - across[i] || 1);
        const l = (p, q) => p.map((v, c) => v + (q[c] - v) * f);
        return [l(low[i], low[i + 1]), l(inner[i], inner[i + 1]), x];
      };
      for (let i = 0; i < m; i++) {
        const [p, q] = [mix(((i + 0.25) / m) * 2 - 1), mix(((i + 0.75) / m) * 2 - 1)];
        const d = (v) => [v[0], v[1] - 0.09, v[2]];
        quad4(out, 'wood', d(p[1]), d(q[1]), d(q[0]), d(p[0]), RAFTER);
        quad4(out, 'wood', d(p[0]), d(q[0]), q[0], p[0], BOARD);
      }
    }
  }
  if (detail < 2) return;
  // Hips with a raised end.
  const steps = pick(detail, 0, 0, 2, 4);
  for (const F of CORNERS) {
    const at = (s, du, dy) => {
      const e = Math.pow(s, 3),
        d = (top.a + (a - top.a) * s + ext * e) / C;
      return F.P(du, top.y - (top.y - y) * (s + sag * s * (1 - s) * 2) + lift * e + dy, d);
    };
    const w = 0.2,
      h = 0.34;
    for (let j = 0; j < steps; j++) {
      const s = j / steps,
        e = (j + 1) / steps;
      quad4(out, 'tile', at(e, -w, -0.1), at(e, -w, h), at(s, -w, h), at(s, -w, -0.1), HIP);
      quad4(out, 'tile', at(e, w, h), at(e, w, -0.1), at(s, w, -0.1), at(s, w, h), HIP);
      quad4(out, 'tile', at(e, -w, h), at(e, w, h), at(s, w, h), at(s, -w, h), HIP);
    }
    quad4(out, 'tile', at(1, -w, -0.1), at(1, w, -0.1), at(1, w, h), at(1, -w, h), HIP);
    if (detail === 3) {
      // The beast near the end of the hip, the bell under it.
      const d = (a + ext) / C;
      stud(out, 'tile', F, -0.13, 0.13, y + lift + 0.1, y + lift + 0.95, d - 1.25, d - 0.95, EDGE, { bottom: false });
      stud(out, 'tile', F, -0.1, 0.1, y + lift + 0.6, y + lift + 0.85, d - 0.95, d - 0.6, EDGE);
      lathe(out, 'dark', [F.P(0, 0, d - 0.7)[0], F.P(0, 0, d - 0.7)[2]], [[y + lift - 1.05, 0.16, 0.16], [y + lift - 0.6, 0.08, 0.08]], 5, IRON);
    }
  }
}

// ------------------------------------------------------------------------------------- brackets

/** One bracket set: arms stepping out of the wall, each carrying a cross arm. */
function set(out, F, u, a, y0, y1, reach, steps, detail, { wide = 1, color = BRACKET } = {}) {
  const h = (y1 - y0) / (steps + 0.6);
  if (detail === 2) {
    // A wedge that widens upward.
    const P = F.P,
      b = 0.22,
      w = 0.62 * wide;
    const A = [P(u - b, y0, a), P(u + b, y0, a), P(u + w, y1, a + reach), P(u - w, y1, a + reach)];
    quad4(out, 'wood', ...A, color);
    tri(out, 'wood', P(u + b, y0, a), P(u + w, y1, a), P(u + w, y1, a + reach), color);
    tri(out, 'wood', P(u - w, y1, a), P(u - b, y0, a), P(u - w, y1, a + reach), color);
    return;
  }
  stud(out, 'wood', F, u - 0.24, u + 0.24, y0, y0 + h * 0.6, a, a + 0.3, color, { top: false });
  for (let j = 0; j < steps; j++) {
    const y = y0 + h * (0.6 + j),
      d = a + (reach * (j + 1)) / steps;
    stud(out, 'wood', F, u - 0.12, u + 0.12, y, y + h * 0.62, a, d + 0.12, color, { top: false });
    const w = (0.55 + 0.17 * j) * wide;
    stud(out, 'wood', F, u - w, u + w, y + h * 0.45, y + h * 0.95, d - 0.12, d + 0.1, color, { top: false });
  }
}
/** Brackets all round: the dark hollow behind them, the sets on every side and the larger ones at the corners. */
function brackets(out, { a, y0, y1, reach, steps, bay, panel = 0 }, detail) {
  if (detail < 2) {
    belt(out, 'wood', a, y0, a + reach, y1, SHADE);
    return;
  }
  belt(out, 'wood', a, y0, a, y1 + 0.06, SHADE);
  // Boards over the sets, up to the feet of the rafters.
  belt(out, 'wood', a, y1 + 0.05, a + reach + 0.15, y1 + 0.05, UNDER);
  if (panel) for (const F of SIDES) pane(out, 'plaster', F, -a * T + 0.2, a * T - 0.2, y0 + 0.05, y0 + panel, a + 0.05, PANEL);
  const half = a * T,
    side = (half + bay) / 2;
  for (const F of SIDES) {
    for (const u of [-side, -bay, 0, bay, side]) {
      if (Math.abs(u) === side && half - bay < 1.7) continue;
      set(out, F, u, a, y0, y1, reach, steps, detail);
    }
    // The beam the sets carry.
    stud(out, 'wood', F, -(a + reach) * T, (a + reach) * T, y1 - 0.1, y1 + 0.14, a + reach - 0.12, a + reach + 0.1, SHADE, { ends: false, top: false });
  }
  for (const F of CORNERS) {
    set(out, F, 0, a / C - 0.1, y0, y1, reach * 1.12, steps, detail, { wide: 1.6 });
    if (detail === 3) stud(out, 'wood', F, -0.14, 0.14, y1 - 0.35, y1 + 0.05, a / C, (a + reach) / C + 0.7, BRACKET, { top: false });
  }
}

// ------------------------------------------------------------------------------------- the tower

const DECK = 4.25; // top of the platform
/** Eaves: distance of the edge from the axis and its height at mid side, bottom to top. */
const EAVES = [
  { a: 17.5, y: 9.55 },
  { a: 15.45, y: 14.75 },
  { a: 14.55, y: 23.45 },
  { a: 13.85, y: 32.4 },
  { a: 13.2, y: 40.85 },
  { a: 12.35, y: 48.85 },
];
/** Wall and balcony of the four upper storeys, counted from the eave below them. */
const STOREYS = [
  { wall: 11.3, deck: 12.75 },
  { wall: 10.95, deck: 12.3 },
  { wall: 10.45, deck: 11.7 },
  { wall: 9.95, deck: 11.05 },
];

/** A window of upright bars: dark behind, a frame round it. */
function lattice(out, F, u0, u1, y0, y1, a, detail) {
  pane(out, 'dark', F, u0, u1, y0, y1, a + 0.05, DARK);
  if (detail < 3) return;
  const n = Math.max(3, Math.round((u1 - u0) / 0.2));
  for (let i = 0; i <= n; i++) {
    const u = u0 + ((u1 - u0) * i) / n;
    pane(out, 'wood', F, u - 0.035, u + 0.035, y0, y1, a + 0.09, RAIL);
  }
  for (const y of [y0 + (y1 - y0) * 0.34, y0 + (y1 - y0) * 0.67]) pane(out, 'wood', F, u0, u1, y - 0.03, y + 0.03, a + 0.1, RAIL);
}
/** The three bays of one side: posts, doors on the four main sides, latticed windows elsewhere. */
function wall(out, k, { a, y0, y1, bay }, detail) {
  const F = SIDES[k],
    half = a * T;
  pane(out, 'wood', F, -half, half, y0, y1, a, RED);
  if (detail === 1) {
    pane(out, 'dark', F, -half + 0.5, half - 0.5, y0 + 1.35, y1 - 0.25, a + 0.06, rgb('4d3029'));
    return;
  }
  const sill = y0 + 1.15,
    head = y1 - 0.18,
    door = k % 2 === 0;
  for (const s of [-1, 1]) lattice(out, F, s > 0 ? bay + 0.45 : -half + 0.42, s > 0 ? half - 0.42 : -bay - 0.45, sill, head, a, detail);
  if (door) {
    pane(out, 'dark', F, -0.72, 0.72, y0, head, a + 0.05, DARK);
    for (const s of [-1, 1]) lattice(out, F, s > 0 ? 0.95 : -bay + 0.3, s > 0 ? bay - 0.3 : -0.95, sill, head, a, detail);
  } else
    for (const s of [-1, 1]) lattice(out, F, s > 0 ? 0.2 : -bay + 0.3, s > 0 ? bay - 0.3 : -0.2, sill, head, a, detail);
  // Head beam and sill rail; round posts at the bays and at the corner.
  stud(out, 'wood', F, -half, half, y1 - 0.16, y1 + 0.1, a, a + 0.16, POST, { ends: false });
  if (detail === 3) stud(out, 'wood', F, -half, half, sill - 0.16, sill, a, a + 0.12, POST, { ends: false, bottom: false });
  const n = pick(detail, 0, 0, 4, 7);
  for (const u of [-bay, bay]) {
    const p = F.P(u, 0, a + 0.05);
    lathe(out, 'wood', [p[0], p[2]], [[y0, 0.26, 0.26], [y1 + 0.1, 0.24, 0.24]], n, POST, { capTop: false });
  }
  const q = CORNERS[k].P(0, 0, a / C);
  lathe(out, 'wood', [q[0], q[2]], [[y0, 0.3, 0.3], [y1 + 0.1, 0.27, 0.27]], n, POST, { capTop: false });
}
/** Edge of the balcony, its boards and the railing. */
function balcony(out, { a, y, wallA }, detail) {
  if (detail < 2) {
    belt(out, 'wood', a, y - 0.4, a, y + 1, RAIL);
    floor(out, 'wood', wallA, a, y + 0.02, SHADE);
    return;
  }
  belt(out, 'wood', wallA, y - 0.42, a, y - 0.42, SHADE);
  belt(out, 'wood', a, y - 0.42, a, y, RAIL);
  floor(out, 'wood', wallA, a, y, rgb('77594a'));
  const e = a - 0.16;
  for (const F of SIDES) {
    const half = e * T;
    if (detail === 2) pane(out, 'wood', F, -half, half, y, y + 0.62, e, RAIL);
    else {
      stud(out, 'wood', F, -half, half, y + 0.06, y + 0.5, e - 0.05, e + 0.04, RAIL, { ends: false });
      stud(out, 'wood', F, -half, half, y + 0.58, y + 0.68, e - 0.06, e + 0.06, RAIL, { ends: false });
    }
    stud(out, 'wood', F, -half - 0.05, half + 0.05, y + 1.02, y + 1.13, e - 0.06, e + 0.07, RAIL, { ends: false });
    const n = pick(detail, 0, 0, 3, 5);
    for (let i = 0; i < n; i++) {
      const u = -half + ((i + 0.5) / n) * 2 * half;
      stud(out, 'wood', F, u - 0.07, u + 0.07, y - 0.1, y + 1.05, e - 0.05, e + 0.1, RAIL, { top: false, bottom: false });
    }
  }
  for (const F of CORNERS) stud(out, 'wood', F, -0.12, 0.12, y - 0.1, y + 1.42, e / C - 0.12, e / C + 0.12, POST, { bottom: false });
}
/** A name board leaning out under an eave. */
function board(out, k, u, y0, y1, w, a, color, detail, { lean = 0.35, ink = INK } = {}) {
  if (detail < 2) return;
  const F = SIDES[k],
    P = F.P;
  const at = (x, t, d) => P(u + x, y0 + (y1 - y0) * t, a + lean * t + d);
  quad4(out, 'paint', at(-w, 0, 0.1), at(w, 0, 0.1), at(w, 1, 0.1), at(-w, 1, 0.1), color);
  quad4(out, 'paint', at(w, 0, 0), at(-w, 0, 0), at(-w, 1, 0), at(w, 1, 0), color);
  quad4(out, 'paint', at(-w, 0, 0), at(w, 0, 0), at(w, 0, 0.1), at(-w, 0, 0.1), color);
  for (const s of [-1, 1]) quad4(out, 'paint', at(s * w, 0, s > 0 ? 0.1 : 0), at(s * w, 0, s > 0 ? 0 : 0.1), at(s * w, 1, s > 0 ? 0 : 0.1), at(s * w, 1, s > 0 ? 0.1 : 0), color);
  if (detail < 3) return;
  // A moulded frame.
  const f = 0.09;
  const strip = (x0, x1, t0, t1) => quad4(out, 'paint', at(x0, t0, 0.15), at(x1, t0, 0.15), at(x1, t1, 0.15), at(x0, t1, 0.15), ink);
  const v = f / (y1 - y0);
  strip(-w, w, 0, v);
  strip(-w, w, 1 - v, 1);
  strip(-w, -w + f, v, 1 - v);
  strip(w - f, w, v, 1 - v);
}

function groundStorey(out, detail) {
  const a = 12.35, // face of the thick wall
    c = 15.13, // axis of the outer columns: 30.27 m across
    head = 8.15,
    bay = 2.35;
  if (detail < 2) {
    belt(out, 'plaster', a, DECK - 0.2, a, 9.6, detail ? WALL : rgb('86402f'));
    for (const k of [0, 4]) pane(out, 'dark', SIDES[k], -1.2, 1.2, DECK, 7.7, a + 0.06, DARK);
    if (detail === 1) {
      belt(out, 'plaster', a + 0.06, DECK - 0.2, a + 0.06, DECK + 1, DADO);
      for (const F of SIDES) for (const u of [-2.35, 2.35]) stud(out, 'wood', F, u - 0.28, u + 0.28, DECK - 0.1, head + 0.6, c - 0.28, c + 0.28, COLUMN, { top: false, bottom: false });
      for (const F of CORNERS) stud(out, 'wood', F, -0.3, 0.3, DECK - 0.1, head + 0.6, c / C - 0.3, c / C + 0.3, COLUMN, { top: false, bottom: false });
      belt(out, 'plaster', c, head - 0.2, c, head + 0.9, PANEL);
    }
    return;
  }
  belt(out, 'plaster', a, DECK, a, 9.6, WALL);
  belt(out, 'plaster', a + 0.07, DECK, a + 0.07, DECK + 0.95, DADO);
  floor(out, 'plaster', a, a + 0.07, DECK + 0.95, DADO);
  // Doorways to the south and the north, closed bays between their red posts.
  for (const k of [0, 4]) {
    const F = SIDES[k];
    stud(out, 'wood', F, -bay, bay, DECK, head, a, a + 0.5, RED);
    pane(out, 'dark', F, -0.15, 1.35, DECK + 0.25, 7.35, a + 0.55, DARK);
    pane(out, 'wood', F, -1.45, -0.15, DECK + 0.25, 7.35, a + 0.6, rgb('8c5145'));
    for (const [u0, u1, y0, y1] of [[-1.65, 1.55, 7.35, 7.65], [-1.7, -1.45, DECK, 7.65], [1.35, 1.6, DECK, 7.65], [-1.7, 1.6, DECK, DECK + 0.25]]) stud(out, 'wood', F, u0, u1, y0, y1, a + 0.5, a + 0.75, rgb('9a5546'));
    for (const s of [-1, 1]) {
      const p = F.P(s * bay, 0, a + 0.45);
      lathe(out, 'wood', [p[0], p[2]], [[DECK, 0.34, 0.34], [head, 0.32, 0.32]], pick(detail, 0, 0, 6, 10), rgb('9c4a3c'), { capTop: false });
    }
  }
  // The ring of outer columns, their tie beam and the pale panels over it.
  const n = pick(detail, 0, 0, 6, 10);
  for (const [k, F] of SIDES.entries()) {
    for (const u of [-bay, bay]) {
      const p = F.P(u, 0, c);
      lathe(out, 'wood', [p[0], p[2]], [[DECK, 0.31, 0.31], [head, 0.28, 0.28]], n, COLUMN, { capTop: false });
      if (detail === 3) lathe(out, 'stone', [p[0], p[2]], [[DECK, 0.48, 0.48], [DECK + 0.14, 0.42, 0.42]], n, COPING);
    }
    const q = CORNERS[k].P(0, 0, c / C);
    lathe(out, 'wood', [q[0], q[2]], [[DECK, 0.33, 0.33], [head, 0.3, 0.3]], n, COLUMN, { capTop: false });
    const half = c * T;
    stud(out, 'wood', F, -half, half, head - 0.35, head + 0.12, c - 0.16, c + 0.16, RED, { ends: false });
    // A ceiling behind the brackets closes the walk.
    quad4(out, 'wood', F.P(-a * T, head + 0.75, a), F.P(a * T, head + 0.75, a), F.P(half, head + 0.55, c - 0.05), F.P(-half, head + 0.55, c - 0.05), UNDER);
  }
  brackets(out, { a: c, y0: head + 0.1, y1: 9.5, reach: 0.95, steps: 2, bay, panel: 0.62 }, detail);
}

function tower(out, detail) {
  groundStorey(out, detail);
  roof(out, { ...EAVES[0], top: { a: 12.2, y: 12.05 }, wall: { a: 15.6, y: 9.6 }, lift: 0.55 }, detail);
  // Storey one ends in a second eave over the first.
  brackets(out, { a: 11.95, y0: 12, y1: 14.75, reach: 1.65, steps: 3, bay: 2.3, panel: 0.75 }, detail);
  STOREYS.forEach(({ wall: w, deck }, i) => {
    const below = EAVES[i + 1],
      eave = EAVES[i + 2],
      topY = below.y + 2.55,
      deckY = below.y + 4.35,
      headY = below.y + 6.45,
      foot = w + 0.15,
      bay = w * 0.198;
    roof(out, { ...below, top: { a: foot, y: topY }, wall: { a: (i ? STOREYS[i - 1].wall : 11.95) + 1.6, y: below.y + 0.05 }, lift: 0.5 }, detail);
    brackets(out, { a: foot, y0: topY - 0.05, y1: deckY - 0.4, reach: deck - foot - 0.25, steps: 2, bay }, detail);
    balcony(out, { a: deck, y: deckY, wallA: w }, detail);
    for (let k = 0; k < N; k++) wall(out, k, { a: w, y0: deckY, y1: headY, bay }, detail);
    if (detail === 1) belt(out, 'plaster', w + 0.08, headY, w + 0.3, headY + 0.6, rgb('8f7558'));
    brackets(out, { a: w, y0: headY, y1: eave.y, reach: 1.55, steps: i < 2 ? 3 : 2, bay, panel: 0.62 }, detail);
  });
  // The top roof: a plain octagonal pyramid.
  roof(out, { ...EAVES[5], top: { a: 1.25, y: 55 }, wall: { a: 11.5, y: 48.9 }, sag: 0.17, lift: 0.5 }, detail);
  // Name boards of the sides seen in the photographs.
  board(out, 0, 0, 8.35, 9.45, 1.5, 16.35, BLUE, detail, { ink: rgb('24336e') });
  board(out, 1, 0, 8.4, 9.05, 0.95, 16.35, BLUE, detail, { ink: rgb('24336e') });
  board(out, 0, 0, 12.5, 13.95, 1.75, 13.35, BOARD, detail);
  board(out, 0, 0, 17.45, 18.55, 1.35, 12.55, rgb('9d9484'), detail);
  for (const k of [0, 2]) board(out, k, 0, 21.3, 22.65, 1.55, 12.75, BOARD, detail);
  board(out, 0, 0, 29.6, 32.2, 0.75, 12.35, BOARD, detail, { ink: rgb('8d94b8') });
  for (const k of [1, 2]) board(out, k, 0, 30, 31.2, 1.35, 12.35, BOARD, detail);
  for (const k of [0, 2]) board(out, k, 0, 38.5, 39.8, 1.45, 11.85, BOARD, detail);
  board(out, 1, 0, 38.8, 39.5, 0.8, 11.85, rgb('9d9484'), detail);
  board(out, 0, 0, 46.7, 47.9, 1.45, 11.3, BOARD, detail);
}

/** Brick foot, lotus, bowl, ringed neck, moon and pearls of the iron finial. */
function finial(out, detail) {
  const n = pick(detail, 5, 6, 10, 16);
  const turn = Math.PI / 8;
  lathe(out, 'stone', [0, 0], [[54.6, 1.5, 1.5], [56.4, 1.3, 1.3]], 8, BRICK, { rotation: turn });
  if (detail < 2) {
    lathe(out, 'dark', [0, 0], [[56.3, 1.7, 1.7], [57.6, 1.7, 1.7], [58.8, 1.35, 1.35], [60.1, 0.95, 0.95], [62, 0.95, 0.95], [62.4, 0.25, 0.25]], n, IRON);
  } else {
    lathe(out, 'stone', [0, 0], [[56.35, 1.35, 1.35], [56.8, 1.85, 1.85], [57, 1.85, 1.85], [57.05, 1.35, 1.35], [57.35, 1.4, 1.4], [57.65, 1.75, 1.75], [57.85, 1.7, 1.7], [57.9, 1.15, 1.15]], n, BRICK);
    lathe(out, 'dark', [0, 0], [[57.8, 1.05, 1.05], [58.5, 1.3, 1.3], [59.2, 1.3, 1.3], [59.8, 1.05, 1.05], [60.15, 0.85, 0.85]], n, IRON);
    const rings = pick(detail, 0, 0, 3, 5);
    const layers = [];
    for (let i = 0; i < rings; i++) {
      const y = 60.1 + (1.75 * i) / rings,
        s = 1.75 / rings,
        r = 1.1 - 0.05 * i;
      layers.push([y, r - 0.18, r - 0.18], [y + s * 0.15, r, r], [y + s * 0.7, r, r], [y + s * 0.85, r - 0.18, r - 0.18]);
    }
    layers.push([61.95, 0.85, 0.85], [62.1, 0.95, 0.95], [62.25, 0.3, 0.3]);
    lathe(out, 'dark', [0, 0], layers, n, IRON);
    // The openwork moon, an upright ring across the axis.
    const m = pick(detail, 0, 0, 8, 16),
      F = SIDES[0],
      p = (r, i, d) => F.P(r * Math.cos((i / m) * 2 * Math.PI), 63.1 + r * Math.sin((i / m) * 2 * Math.PI), d);
    for (let i = 0; i < m; i++) {
      quad4(out, 'dark', p(0.42, i + 1, 0.05), p(0.42, i, 0.05), p(0.72, i, 0.05), p(0.72, i + 1, 0.05), IRON);
      quad4(out, 'dark', p(0.42, i, -0.05), p(0.42, i + 1, -0.05), p(0.72, i + 1, -0.05), p(0.72, i, -0.05), IRON);
    }
  }
  const r = pick(detail, 0.14, 0.12, 0.09, 0.07);
  lathe(out, 'dark', [0, 0], [[62, r, r], [67.31, r * 0.4, r * 0.4]], pick(detail, 3, 4, 5, 6), IRON);
  if (detail > 1)
    for (const [y, s] of [[64.35, 0.2], [65.1, 0.17], [66, 0.15], [66.9, 0.12]])
      lathe(out, 'dark', [0, 0], [[y - s, 0.02, 0.02], [y - s * 0.5, s * 0.87, s * 0.87], [y + s * 0.5, s * 0.87, s * 0.87], [y + s, 0.02, 0.02]], pick(detail, 0, 0, 5, 8), IRON);
  else lathe(out, 'dark', [0, 0], [[62.4, 0.2, 0.2], [63.1, 0.6, 0.6], [63.8, 0.15, 0.15]], n, IRON);
  if (detail === 3)
    // Iron stays down to the corners of the roof.
    for (const F of CORNERS) {
      const a = F.P(0, 62.2, 0.5),
        b = F.P(0, 49.75, 11.6);
      for (const s of [1, -1]) {
        const o = (p) => [p[0] + F.along[0] * 0.03 * s, p[1], p[2] + F.along[1] * 0.03 * s];
        const o2 = (p) => [p[0] - F.along[0] * 0.03 * s, p[1], p[2] - F.along[1] * 0.03 * s];
        quad4(out, 'dark', o2(b), o(b), o(a), o2(a), IRON);
      }
    }
}

// ------------------------------------------------------------------------------------- platform

/** Steps up along a side from u0 (foot) to u1 (head) between two distances. */
function steps(out, F, u0, u1, y0, y1, a0, a1, detail) {
  const n = pick(detail, 1, 1, 6, 12),
    s = Math.sign(u1 - u0);
  if (n === 1) {
    const q = [F.P(u0, y0, a0), F.P(u0, y0, a1), F.P(u1, y1, a1), F.P(u1, y1, a0)];
    if (s < 0) q.reverse();
    quad4(out, 'stone', ...q, PAVE);
    const t = [F.P(u0, y0 - 0.5, a1), F.P(u1, y0 - 0.5, a1), F.P(u1, y1, a1), F.P(u0, y0, a1)];
    if (s < 0) t.reverse();
    quad4(out, 'stone', ...t, STONE);
    return;
  }
  for (let i = 0; i < n; i++) {
    const a = u0 + ((u1 - u0) * i) / n,
      b = u1,
      y = y0 + ((y1 - y0) * (i + 1)) / n;
    stud(out, 'stone', F, Math.min(a, b), Math.max(a, b), y - (y1 - y0) / n - (i ? 0 : 1), y, a0, a1 - 0.35, PAVE, { bottom: false });
  }
  // The sloping cheek.
  const w = 0.35,
    q = (u, y, d) => F.P(u, y, d);
  const lo = y0 + 0.25,
    hi = y1 + 0.25;
  const top = [q(u0, lo, a1 - w), q(u0, lo, a1), q(u1, hi, a1), q(u1, hi, a1 - w)],
    front = [q(u0, y0 - 1, a1), q(u1, y0 - 1, a1), q(u1, hi, a1), q(u0, lo, a1)],
    back = [q(u1, y0 - 1, a1 - w), q(u0, y0 - 1, a1 - w), q(u0, lo, a1 - w), q(u1, hi, a1 - w)],
    end = [q(u0, y0 - 1, a1 - w), q(u0, y0 - 1, a1), q(u0, lo, a1), q(u0, lo, a1 - w)];
  for (const [f, c] of [[top, COPING], [front, STONE], [back, STONE], [end, STONE]]) {
    if (s < 0) f.reverse();
    quad4(out, 'stone', ...f, c);
  }
}
function platform(out, detail) {
  const low = 2.1,
    A = 17.73, // the published 35.47 m across
    H = 20;
  // The lower step is square, the upper follows the tower.
  abox(out, 'stone', [-H, -3, -H], [H, low, H], STONE, { bottom: false });
  if (detail) floor(out, 'stone', A - 0.6, H, low + 0.03, PAVE);
  belt(out, 'stone', A, low - 0.2, A, DECK, STONE);
  floor(out, 'stone', 0.01, A, DECK, PAVE);
  if (detail > 1) {
    belt(out, 'stone', A + 0.1, DECK - 0.22, A + 0.1, DECK + 0.03, COPING);
    floor(out, 'stone', A - 0.5, A + 0.1, DECK + 0.03, COPING);
    belt(out, 'stone', A, DECK - 0.22, A + 0.1, DECK - 0.22, COPING);
  }
  for (const k of [0, 2, 4, 6]) {
    const F = SIDES[k];
    // Terraces reached by stairs from both flanks: below on all four sides, above on three.
    if (k !== 4) {
      stud(out, 'stone', F, -4.4, 4.4, low - 0.2, DECK + 0.01, A - 0.4, A + 2.2, STONE, { bottom: false });
      pane(out, 'stone', F, -4.4, 4.4, DECK - 0.22, DECK + 0.01, A + 2.24, COPING);
      if (detail) for (const s of [-1, 1]) steps(out, F, s * 7.9, s * 4.4, low, DECK, A, A + 2, detail);
    }
    if (!detail) continue;
    stud(out, 'stone', F, -5.2, 5.2, -3, low + 0.01, H - 0.2, H + 3.2, STONE, { bottom: false });
    for (const s of [-1, 1]) steps(out, F, s * 8.7, s * 5.2, 0, low, H, H + 2.4, detail);
  }
  if (detail > 1) {
    for (const k of [0, 2, 4, 6]) {
      const F = SIDES[k];
      for (const s of [-1, 1]) stud(out, 'stone', F, s > 0 ? 5.2 : -H - 0.08, s > 0 ? H + 0.08 : -5.2, low - 0.2, low + 0.05, H - 0.4, H + 0.08, COPING, { ends: false });
    }
  }
}

function build(out, detail) {
  platform(out, detail);
  tower(out, detail);
  finial(out, detail);
}

function skyline(out) {
  platform(out, 0);
  belt(out, 'plaster', 12.35, 4, 12.35, 10.2, rgb('86402f'));
  EAVES.forEach((e, i) => {
    const last = i === 5,
      foot = i === 0 ? 12 : last ? 1.25 : STOREYS[i - 1].wall + 0.6,
      topY = i === 0 ? 12.05 : last ? 55 : e.y + 2.55;
    belt(out, 'tile', e.a + 0.1, e.y + 0.05, foot, topY, TILE);
    const under = i < 2 ? 12 : STOREYS[i - 2].wall;
    belt(out, 'wood', under + 0.2, e.y - 1.7, e.a + 0.1, e.y + 0.05, UNDER);
    if (i > 0 && !last) {
      belt(out, 'wood', foot, topY, STOREYS[i - 1].deck, topY + 1.4, SHADE);
      belt(out, 'wood', STOREYS[i - 1].deck, topY + 1.4, STOREYS[i - 1].deck, topY + 2.8, RAIL);
      belt(out, 'wood', STOREYS[i - 1].deck, topY + 2.8, STOREYS[i - 1].wall, topY + 2.7, RAIL);
      belt(out, 'wood', STOREYS[i - 1].wall, topY + 2.6, STOREYS[i - 1].wall, EAVES[i + 1].y - 1.5, rgb('5d352b'));
    }
  });
  belt(out, 'wood', 12, 11.9, 12.2, 13.2, SHADE);
  finial(out, 0);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'plaster', 'wood', 'tile', 'dark', 'paint'] });
export const buildSkyline = wrap(skyline, 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);
