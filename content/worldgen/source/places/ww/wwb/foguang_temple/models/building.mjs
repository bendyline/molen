/**
 * Foguang Temple under Mount Wutai: the Great East Hall of 857 on its terrace, the retaining wall and the row of arched
 * rooms below it, the Manjusri Hall of 1137 in the first court, the Zushi Pagoda and two inscribed pillars.
 *
 * Frame (footprint.json): origin at the middle of the East Hall, +Z along the temple's axis down to the west, where the
 * hall faces; Y = 0 is the ground of the upper terrace. The middle court lies 10.4 m lower, the first court 12 m lower.
 * The East Hall: seven bays by four between columns 34 x 17.7 m, columns 5 m high, bracket sets half as high as the
 * columns, a low hipped roof 41.9 x 25.6 m over the eaves. Sizes are published figures or scaled from photographs.
 * hall.mjs draws roofs and bays, dougong.mjs the bracket sets.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { brackets } from './dougong.mjs';
import { bayWall, columns, roof, shape } from './hall.mjs';
import { around, bar, box, flat, flight, frame, lathe, patch, pick, quad, rgb, side, slab } from './wa.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.8 },
  stone: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.9 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.8 },
  rubble: { slot: 'door', graph: 'stone_drywall', roughness: 0.95 },
};

const REDWALL = rgb('94432c'),
  BASE = rgb('c3ab88'),
  CREAM = rgb('d9cdb2'),
  WOOD = rgb('5f4837'),
  TIP = rgb('7d6349'),
  RED = rgb('7c4235'),
  STONE = rgb('9a8872'),
  STEP = rgb('a79788'),
  PAVE = rgb('a39a8b'),
  RUBBLE = rgb('a89a86'),
  BRICK = rgb('948c7e'),
  GAP = rgb('37302a'),
  GREEN = rgb('5f7f69'),
  PILLAR = rgb('9b9890'),
  WARM = rgb('d8c19a'),
  WORN = rgb('8b7a60'),
  LIME = rgb('c6cac6');
const EAST = {
  tile: rgb('7f7b72'),
  rib: rgb('8f8b81'),
  disc: rgb('a19c91'),
  edge: rgb('6d685f'),
  ridge: rgb('87837a'),
  horn: GREEN,
  soffit: rgb('473628'),
  board: rgb('5a4535'),
  rafter: rgb('5a4535'),
  tip: rgb('80674e'),
  gable: REDWALL,
  wall: REDWALL,
  sill: BASE,
  wood: RED,
  leaf: rgb('713a2e'),
  frame: rgb('6b372b'),
  pane: rgb('241a16'),
  deep: rgb('15100e'),
  nail: rgb('4f2b23'),
  over: RED,
};
const NORTH = {
  ...EAST,
  tile: rgb('85837e'),
  rib: rgb('95938e'),
  disc: rgb('a5a39e'),
  ridge: rgb('8a8a88'),
  horn: rgb('9a9a97'),
  soffit: rgb('55302a'),
  board: rgb('7d4034'),
  rafter: rgb('7a3f34'),
  tip: rgb('8f5a48'),
  gable: BRICK,
  barge: rgb('7d4034'),
  verge: 0.9,
  wall: BRICK,
  sill: rgb('85847f'),
  wood: rgb('834a3b'),
  leaf: rgb('875041'),
  frame: rgb('784336'),
  nail: rgb('5b3229'),
  over: rgb('7d4538'),
};
const TIMBER = { wood: WOOD, tip: TIP, white: CREAM, dark: rgb('55402f') };
const PAINTED = { wood: rgb('6b3c30'), tip: rgb('9a8f82'), white: rgb('c9c4b8'), dark: rgb('6b3c30') };

const range = (n) => Array.from({ length: n }, (_, i) => i);
const G = frame(0, 0, 0);
/** Column marks along a wall from its bay widths. */
const marksOf = (bays) => bays.reduce((m, w) => { m.push(m.at(-1) + w); return m; }, [0]);
const MIDDLE = -10.4,
  FIRST = -12;

// ------------------------------------------------------------------------------------- the Great East Hall

/** Tang sets: two arms, two long beaks, 2 m out from the wall; between the columns two arms rising from the beams. */
const TANG = {
  column: {
    block: [0.64, 0.4],
    out: [[0.22, 0.52], [0.6, 1.0]],
    cross: [[1.0, 0.98, 0.62], [1.4, 0.98, 0.92], [1.72, 2.0, 0.6]],
    beaks: [[0.2, 1.42, 1.95, 0.98], [0.5, 1.82, 2.62, 1.3]],
    corner: [[1.0, 2.1, 3.1, 1.72]],
  },
  between: { out: [[0.76, 0.52], [1.12, 1.0]], cross: [[1.4, 0.98, 0.72]] },
  ties: [0.76, 1.14, 1.52, 1.9, 2.3],
  beams: [[1.78, 0.98], [2.12, 2.0]],
  top: 2.75,
  wall: 3.2,
  pale: 1.6,
};
function eastHall(out, detail) {
  const H = [17.0, 8.83],
    fl = 0.9,
    head = fl + 5.0,
    front = marksOf([4.4, 5.04, 5.04, 5.04, 5.04, 5.04, 4.4]),
    end = marksOf([4.415, 4.415, 4.415, 4.415]),
    marks = [front, end, front, end],
    S = around(G, ...H),
    c = EAST;
  // Platform and steps.
  const [px, pz] = [19.9, 11.8];
  if (detail) {
    box(out, 'stone', G, [-px, -3, -pz], [px, fl, pz], STONE, { topColor: PAVE });
    if (detail > 1) around(G, px, pz).forEach((s) => {
      slab(out, 'stone', s, -0.06, s.length + 0.06, fl - 0.2, fl + 0.02, 0, 0.06, STEP);
      if (detail > 2) slab(out, 'stone', s, -0.3, s.length + 0.3, -2, 0.12, 0, 0.35, STEP, { bottom: false });
    });
    flight(out, 'stone', G, 2.5, pz, fl, pz + 1.9, 0, 5, detail, STEP, { side: STONE, wall: detail > 1 ? 0.5 : 0 });
  } else box(out, 'stone', G, [-px, -3, -pz], [px, fl, pz], STONE, { topColor: PAVE });
  // Walls: timber in front, red plaster on a brick foot at the ends and behind.
  if (detail < 1) S.forEach((s, k) => flat(out, k ? 'plaster' : 'paint', s, 0, s.length, fl, head + 1, 0, k ? REDWALL : RED));
  else {
    const fr = S[0];
    bayWall(out, fr, front, ['bars', 'plank', 'plank', 'open', 'plank', 'plank', 'bars'], fl + 0.3, head - 0.42, detail, { ...c, sill: rgb('b8a488'), sillSlot: 'plaster' }, { sill: 1.35, post: 0.42, frame: 0.18, head: 3.95 });
    if (detail === 1) columns(out, fr, front, fl, head, 0.28, detail, c.wood, { d: 0.02 });
    if (detail > 1) {
      slab(out, 'paint', fr, 0, fr.length, fl, fl + 0.3, 0, 0.16, c.frame, { bottom: false, ends: false });
      slab(out, 'paint', fr, 0, fr.length, head - 0.43, head, -0.05, 0.16, c.wood, { ends: false });
      columns(out, fr, front, fl, head, 0.28, detail, c.wood, { d: 0.02, base: STONE });
    }
    for (const k of [1, 2, 3]) redWall(out, S[k], marks[k], k, fl, head, detail);
  }
  brackets(out, S, marks, head, detail, TIMBER, TANG);
  // The name board under the eaves of the middle bay.
  if (detail > 1) {
    const n = S[0],
      m = n.length / 2,
      p = (u, y, d) => n.q(m + u, head + y, d + y * 0.32);
    quad(out, 'paint', G, p(-0.85, -0.35, 0.75), p(0.85, -0.35, 0.75), p(1.0, 2.05, 0.75), p(-1.0, 2.05, 0.75), rgb('7a5a41'));
    quad(out, 'dark', G, p(-0.55, 0.0, 0.8), p(0.55, 0.0, 0.8), p(0.55, 1.75, 0.8), p(-0.55, 1.75, 0.8), rgb('4a3a30'));
  }
  const o = shape({ hx: 20.95, hz: 12.8, yE: 7.95, yR: 13.0, tx: 8.0, sag: 0.24, lift: 0.5, swing: 0.25 });
  roof(out, G, o, detail, { wall: [H[0] + 0.1, H[1] + 0.1, 9.02], c, gap: 0.42, thick: 0.34, ridge: 0.85, hip: 0.42, horn: 2.65, rafters: 0.34, beasts: 2 });
  if (detail < 3) return;
  // Green glazed dragon heads on the corner beams.
  for (const k of [0, 2])
    for (const e of [-1, 1]) {
      const p = o.at(k, 1, e, -0.3),
        q = o.at(k, 0.965, e, -0.36);
      bar(out, 'tile', G, q, [p[0] + (p[0] - q[0]) * 0.6, p[1] + 0.12, p[2] + (p[2] - q[2]) * 0.6], 0.3, 0.3, GREEN, 0.12);
    }
}
/** The masonry walls: a leaning brick foot, red plaster and a sloping top below the lintel. */
function redWall(out, S, marks, k, fl, head, detail) {
  const L = S.length,
    a = 0.3,
    top = head - 0.62,
    foot = fl + 1.35;
  const win = k === 1 ? [marks[3] + 0.5, marks[4] - 0.75] : k === 3 ? [marks[0] + 0.75, marks[1] - 0.5] : null,
    door = k === 2 ? [L / 2 - 1.3, L / 2 + 1.3] : null;
  if (detail < 2) {
    flat(out, 'plaster', S, -a, L + a, fl, foot, a, BASE);
    flat(out, 'plaster', S, -a, L + a, foot, top, a, REDWALL);
    quad(out, 'plaster', S.f, S.q(-a, top, a), S.q(L + a, top, a), S.q(L, head, 0), S.q(0, head, 0), REDWALL);
    return;
  }
  const cut = door ? [[-a, door[0]], [door[1], L + a]] : [[-a, L + a]];
  for (const [u, v] of cut) {
    quad(out, 'stone', S.f, S.q(u, fl, a + 0.16), S.q(v, fl, a + 0.16), S.q(v, foot, a + 0.05), S.q(u, foot, a + 0.05), BASE);
    quad(out, 'stone', S.f, S.q(u, foot, a + 0.05), S.q(v, foot, a + 0.05), S.q(v, foot, a), S.q(u, foot, a), BASE);
    if (u === -a) quad(out, 'stone', S.f, S.q(u, fl, 0), S.q(u, fl, a + 0.16), S.q(u, foot, a + 0.05), S.q(u, foot, 0), BASE);
    if (v === L + a) quad(out, 'stone', S.f, S.q(v, fl, a + 0.16), S.q(v, fl, 0), S.q(v, foot, 0), S.q(v, foot, a + 0.05), BASE);
  }
  const hole = win ? [...win, top - 1.75, top - 0.05] : door ? [...door, foot, fl + 3.3] : null;
  const [u0, u1, v0, v1] = hole;
  flat(out, 'plaster', S, -a, u0, foot, top, a, REDWALL);
  flat(out, 'plaster', S, u1, L + a, foot, top, a, REDWALL);
  if (v0 > foot) flat(out, 'plaster', S, u0, u1, foot, v0, a, REDWALL);
  flat(out, 'plaster', S, u0, u1, v1, top, a, REDWALL);
  quad(out, 'plaster', S.f, S.q(-a, top, a), S.q(L + a, top, a), S.q(L, top + 0.2, 0), S.q(0, top + 0.2, 0), BASE);
  slab(out, 'paint', S, 0, L, head - 0.43, head, 0, 0.12, WOOD, { ends: false });
  // The barred window or the back door, set in the wall.
  const b = door ? fl : v0;
  for (const [u, v, w0, w1] of [[u0, u0 + 0.22, b, v1], [u1 - 0.22, u1, b, v1], [u0, u1, v1 - 0.2, v1], [u0, u1, b, b + 0.2]]) slab(out, 'paint', S, u, v, w0, w1, 0, a + 0.04, EAST.frame);
  flat(out, door ? 'paint' : 'dark', S, u0, u1, b, v1, 0.12, door ? EAST.leaf : EAST.pane);
  if (door) return;
  const n = detail > 2 ? 13 : 7;
  for (let i = 0; i < n; i++) { const u = u0 + 0.22 + ((i + 0.5) / n) * (u1 - u0 - 0.44); flat(out, 'paint', S, u - 0.05, u + 0.05, v0 + 0.2, v1 - 0.2, 0.2, RED); }
}

// ------------------------------------------------------------------------------------- the Manjusri Hall

const JIN = {
  column: { w: 0.2, h: 0.22, block: [0.5, 0.3], out: [[0.2, 0.55]], cross: [[0.62, 0.02, 0.6], [0.86, 0.55, 0.62], [1.2, 1.1, 0.55]], beaks: [[0.2, 1.05, 1.55, 0.72]] },
  between: { w: 0.2, h: 0.22, block: [0.46, 0.3], out: [[0.25, 0.55], [0.72, 1.1]], cross: [[0.62, 0.55, 0.85], [1.0, 1.05, 1.15]] },
  ties: [0.55, 1.05, 1.5],
  beams: [[1.45, 1.1]],
  h: 0.24,
  top: 1.95,
  wall: 2.35,
  pale: 1.1,
  corners: false,
  keep: (k) => k % 2 === 0,
};
function northHall(out, detail) {
  const f = frame(-29.6, 70.95, FIRST, [1, 0]),
    H = [15.5, 8.4],
    fl = 0.83,
    head = fl + 4.4,
    w = 31 / 7,
    marks = marksOf(range(7).map(() => w)),
    S = around(f, ...H),
    c = NORTH;
  box(out, 'stone', f, [-H[0] - 1.2, -3, -H[1] - 1.6], [H[0] + 1.2, fl, H[1] + 2.2], STONE, { topColor: PAVE });
  if (detail) flight(out, 'stone', f, 2.3, H[1] + 2.2, fl, H[1] + 4, 0, 5, detail, STEP, { side: STEP, wall: detail > 1 ? 0.45 : 0 });
  if (detail > 1) around(f, H[0] + 1.2, H[1] + 1.9).slice(0, 1).forEach((s) => slab(out, 'stone', s, 0, s.length, fl - 0.18, fl + 0.02, 0.3, 0.36, STEP, { ends: false }));
  const o = shape({ hx: 16.5, hz: 11.0, yE: 7.0, yR: 11.0, tx: 16.5, gable: 1, gv: 16.5, sag: 0.3, lift: 0.0, rise: 0.5 });
  if (detail < 1) S.forEach((s, k) => flat(out, k ? 'plaster' : 'paint', s, 0, s.length, fl, 7.2, 0, k ? c.wall : c.wood));
  else {
    S.forEach((s, k) => {
      const L = s.length;
      if (k % 2) flat(out, 'plaster', s, 0, L, fl, 7.6, 0, c.wall);
      else if (k === 2) {
        flat(out, 'plaster', s, 0, L, fl, head, 0, c.wall);
        if (detail > 1) {
          slab(out, 'paint', s, L / 2 - 1.5, L / 2 + 1.5, fl, fl + 3.4, 0, 0.1, c.frame, { bottom: false });
          flat(out, 'paint', s, L / 2 - 1.2, L / 2 + 1.2, fl + 0.2, fl + 3.1, 0.13, c.leaf);
        }
      } else {
        const wide = { sill: 1.9, post: 0.3, frame: 0.14, head: 3.85 };
        bayWall(out, s, marks, ['wall', 'bars', 'none', 'none', 'none', 'bars', 'wall'], fl, head, detail, c, wide);
        doors(out, s, marks, fl, head, detail, c);
        // Limewashed panels in the brick of the end bays.
        for (const i of [0, 6]) flat(out, 'plaster', s, marks[i] + 0.65, marks[i + 1] - 0.65, fl + 1.4, fl + 3.9, 0.02, LIME);
        if (detail > 1) {
          slab(out, 'paint', s, marks[1], marks[6], head - 0.3, head, 0, 0.12, c.over, { ends: false });
          columns(out, s, marks.slice(1, 7), fl, head, 0.24, detail, c.wood, { d: 0.02 });
        }
      }
    });
    brackets(out, S, [marks, [], marks, []], head, detail, PAINTED, JIN);
  }
  roof(out, f, o, detail, { wall: [H[0], H[1] + 0.05, 7.55], c, gap: 0.42, thick: 0.3, ridge: 0.62, hip: 0.3, horn: 1.5, rafters: 0.36, beasts: 0 });
  // The small glazed pavilion in the middle of the ridge.
  if (detail > 1) {
    const L = (list, col, n = 4) => lathe(out, 'tile', f.xz(0, 0), list.map(([y, r]) => [FIRST + 11.55 + y, r, r * 0.6]), n, col, { rotation: Math.PI / 4 });
    L([[0, 0.55], [0.2, 0.8], [0.5, 0.62], [0.55, 0.95], [0.75, 0.45]], GREEN);
    if (detail > 2) L([[0.72, 0.42], [1.0, 0.36], [1.02, 0.62], [1.16, 0.28], [1.5, 0.16], [1.75, 0.05]], NORTH.horn);
  }
}
/** The three doorways: board doors between panelled jambs, the middle one standing open. */
function doors(out, S, marks, fl, head, detail, c) {
  for (const i of [2, 3, 4]) {
    const [a, b] = [marks[i], marks[i + 1]],
      m = (a + b) / 2,
      [p, q] = [m - 1.18, m + 1.18],
      [y0, y1] = [fl + 0.24, fl + 3.15];
    if (detail < 2) {
      flat(out, 'paint', S, a, b, fl, head, 0, c.wood);
      if (i === 3) flat(out, 'dark', S, p, q, y0, y1, 0.05, c.deep);
      continue;
    }
    flat(out, 'paint', S, a, p, fl, head, 0, c.wood);
    flat(out, 'paint', S, q, b, fl, head, 0, c.wood);
    flat(out, 'paint', S, p, q, y1, head, 0, c.wood);
    slab(out, 'paint', S, a, b, fl, y0, 0, 0.12, c.frame, { bottom: false, ends: false });
    slab(out, 'paint', S, p - 0.14, q + 0.14, y1, y1 + 0.2, 0, 0.1, c.frame);
    for (const [u, v] of [[p - 0.14, p], [q, q + 0.14]]) slab(out, 'paint', S, u, v, y0, y1, -0.3, 0.1, c.frame, { bottom: false, top: false });
    if (i === 3) flat(out, 'dark', S, p, q, y0, y1 + 0.7, -0.28, c.deep);
    else {
      flat(out, 'paint', S, p, q, y0, y1 + 0.15, -0.05, c.leaf);
      flat(out, 'dark', S, m - 0.02, m + 0.02, y0, y1, -0.03, c.pane);
      if (detail > 2) for (const t of [0.1, 0.36, 0.63, 0.9]) for (const j of range(8)) { const u = p + ((j + 0.5) / 8) * (q - p), y = y0 + t * (y1 - y0); flat(out, 'paint', S, u - 0.045, u + 0.045, y - 0.045, y + 0.045, -0.02, c.nail); }
    }
    // Panels in the jambs, and the name board over the lintel.
    if (detail > 2) for (const [u, v] of [[a + 0.32, p - 0.3], [q + 0.3, b - 0.32]]) for (const [g, h] of [[y0 + 0.15, y0 + 1.6], [y0 + 1.75, y1 + 0.1]]) flat(out, 'paint', S, u, v, g, h, 0.03, c.leaf);
    slab(out, 'dark', S, m - 1.0, m + 1.0, head - 0.2, head + 0.55, 0.35, 0.45, rgb('39424c'));
  }
}

// ------------------------------------------------------------------------------------- terraces

/** One stretch of rubble wall round an arched opening. */
function bay(out, S, [a, b], u, r, y0, spring, foot, h, detail) {
  const n = pick(detail, 2, 3, 6, 10),
    pts = range(n + 1).map((i) => { const t = Math.PI * (1 - i / n); return [u + r * Math.cos(t), spring + r * Math.sin(t)]; });
  flat(out, 'rubble', S, a, b, foot, y0, 0, RUBBLE);
  flat(out, 'rubble', S, a, u - r, y0, spring, 0, RUBBLE);
  flat(out, 'rubble', S, u + r, b, y0, spring, 0, RUBBLE);
  const over = [[a, h], ...pts.slice(1, -1).map(([x]) => [x, h]), [b, h]];
  pts[0][0] = u - r;
  for (let i = 0; i < n; i++) quad(out, 'rubble', S.f, S.q(...pts[i], 0), S.q(...pts[i + 1], 0), S.q(...over[i + 1], 0), S.q(...over[i], 0), RUBBLE);
  patch(out, 'rubble', S.f, S.q(a, spring, 0), S.q(u - r, spring, 0), S.q(a, h, 0), S.q(a, h, 0), RUBBLE);
  patch(out, 'rubble', S.f, S.q(u + r, spring, 0), S.q(b, spring, 0), S.q(b, h, 0), S.q(b, h, 0), RUBBLE);
}
/** An arched opening in a wall, seen from outside: a ring of stones, its reveal, and what fills it. */
function arch(out, S, u, r, y0, spring, detail, { deep = 0.35, fill = 'window' } = {}) {
  const n = pick(detail, 2, 3, 6, 10),
    f = S.f,
    pts = range(n + 1).map((i) => { const a = Math.PI * (1 - i / n); return [u + r * Math.cos(a), spring + r * Math.sin(a)]; });
  const face = (d, slot, col, k = 1) => fan(out, slot, [[u - r * k, y0], [u + r * k, y0], ...pts.map(([a, b]) => [u + (a - u) * k, spring + (b - spring) * k]).reverse()].map(([a, b]) => f.p(...S.q(a, b, d))), col);
  if (detail < 2) return face(0.04, fill === 'window' ? 'paint' : 'dark', fill === 'window' ? rgb('5e2c24') : GAP);
  const red = rgb('6d3429');
  for (let i = 0; i < n; i++) {
    const [a, b] = [pts[i], pts[i + 1]],
      k = 1.24,
      w = ([x, y]) => [u + (x - u) * k, spring + (y - spring) * k],
      [p, q] = [w(a), w(b)];
    quad(out, 'rubble', f, S.q(...a, 0.06), S.q(...b, 0.06), S.q(...q, 0.06), S.q(...p, 0.06), rgb('b1a593'));
    quad(out, 'rubble', f, S.q(...a, 0.06), S.q(...a, -deep), S.q(...b, -deep), S.q(...b, 0.06), RUBBLE);
  }
  for (const e of [-1, 1]) {
    const q = [S.q(u + e * r, y0, 0.06), S.q(u + e * r, y0, -deep), S.q(u + e * r, spring, -deep), S.q(u + e * r, spring, 0.06)];
    if (e > 0) q.reverse();
    quad(out, 'rubble', f, ...q, RUBBLE);
  }
  if (fill === 'window') {
    face(-deep, 'paint', red);
    for (const e of [-1, 1]) {
      const [a, b] = [u + (e < 0 ? -0.86 : 0.08) * r, u + (e < 0 ? -0.08 : 0.86) * r];
      flat(out, 'dark', S, a, b, y0 + 0.2, spring + r * 0.42, -deep + 0.04, rgb('6f6a45'));
      if (detail > 2) for (const j of range(4)) flat(out, 'paint', S, a + ((b - a) * (j + 0.7)) / 4.4, a + ((b - a) * (j + 0.9)) / 4.4, y0 + 0.2, spring + r * 0.42, -deep + 0.06, red);
    }
  } else {
    // The passage: steps climbing into the dark.
    face(-deep, 'dark', rgb('191412'));
    for (const e of [-1, 1]) slab(out, 'paint', S, u + (e < 0 ? -r : r - 0.2), u + (e < 0 ? -r + 0.2 : r), y0, spring + 0.3, -deep, -0.25, red);
    if (detail > 2) for (const j of range(6)) slab(out, 'stone', S, u - r + 0.2, u + r - 0.2, y0, y0 + 0.2 * (j + 1), -deep, -0.45 - j * 0.28, rgb('6d655b'), { bottom: false, ends: false });
  }
}
/** The parapet of openwork brick along the edge of a terrace. */
function parapet(out, a, b, y, detail) {
  const S = side(G, a, b),
    L = S.length;
  if (detail < 2) return flat(out, 'rubble', S, 0, L, y, y + 0.95, 0, BRICK);
  slab(out, 'rubble', S, 0, L, y, y + 0.83, -0.3, 0, BRICK, { bottom: false });
  flat(out, 'rubble', { f: G, q: (u, v, d) => S.q(L - u, v, -0.3 - d) }, 0, L, y, y + 0.83, 0, BRICK);
  slab(out, 'stone', S, -0.05, L + 0.05, y + 0.83, y + 0.95, -0.36, 0.06, rgb('8b8a84'));
  if (detail < 3) return;
  const n = Math.round(L / 0.5),
    B = { f: G, q: (u, v, d) => S.q(L - u, v, -0.3 - d) };
  for (const W of [S, B]) for (const i of range(n)) for (const j of [0, 1]) flat(out, 'dark', W, ((i + (j ? 0.72 : 0.22)) / n) * L - 0.09, ((i + (j ? 0.72 : 0.22)) / n) * L + 0.09, y + 0.28 + j * 0.22, y + 0.46 + j * 0.22, 0.012, GAP);
}
function terraces(out, detail) {
  // The retaining wall of the upper terrace, leaning a little.
  const z = 24.6,
    [x0, x1] = [-41, 41];
  const W = side(G, [x0, z], [x1, z]);
  const top = 0;
  quad(out, 'rubble', G, W.q(0, MIDDLE - 3, 0.7), W.q(W.length, MIDDLE - 3, 0.7), W.q(W.length, top, 0), W.q(0, top, 0), RUBBLE);
  quad(out, 'rubble', G, [x1, MIDDLE - 3, z + 0.7], [x1, MIDDLE - 3, z - 5], [x1, top, z - 5], [x1, top, z], RUBBLE);
  quad(out, 'rubble', G, [x0, MIDDLE - 3, z - 5], [x0, MIDDLE - 3, z + 0.7], [x0, top, z], [x0, top, z - 5], RUBBLE);
  if (detail) quad(out, 'stone', G, [x0, top + 0.02, z], [x1, top + 0.02, z], [x1, top + 0.02, z - 4.8], [x0, top + 0.02, z - 4.8], PAVE);
  if (detail) parapet(out, [x0, z], [x1, z], top, detail);
  // The row of arched rooms at its foot, with the passage up to the terrace.
  const f = frame(2.57, 32.73, MIDDLE, [-0.0426, 0.9991]),
    [hx, hz] = [13.72, 3.2],
    h = 5.3,
    R = around(f, hx, hz);
  R.forEach((S, k) => { if (k !== 2 && (k || detail < 2)) flat(out, 'rubble', S, 0, S.length, -3, h, 0, RUBBLE); });
  quad(out, 'stone', f, [-hx, h, hz], [hx, h, hz], [hx, h, -hz - 5], [-hx, h, -hz - 5], PAVE);
  for (const e of [-1, 1]) { const E = side(f, e > 0 ? [hx, -hz] : [-hx, -hz - 5], e > 0 ? [hx, -hz - 5] : [-hx, -hz]); flat(out, 'rubble', E, 0, 5, -3, h, 0, RUBBLE); }
  if (detail) {
    if (detail > 1) R.slice(0, 2).concat(R[3]).forEach((S) => { slab(out, 'rubble', S, -0.12, S.length + 0.12, h - 0.18, h + 0.02, 0, 0.12, BRICK); });
    if (detail > 1) R.forEach((S, k) => { if (k !== 2) slab(out, 'rubble', S, 0, S.length, h, h + 0.6, -0.25, 0, BRICK, { bottom: false }); });
    range(8).forEach((k) => {
      const u = -12 + 3.43 * k + hx,
        pass = k === 3;
      if (detail > 1) bay(out, R[0], [k ? u - 1.715 : 0, k < 7 ? u + 1.715 : 2 * hx], u, pass ? 1.2 : 1.12, pass ? 0.75 : 1.45, 2.35, -3, h, detail);
      arch(out, R[0], u, pass ? 1.2 : 1.12, pass ? 0.75 : 1.45, 2.35, detail, pass ? { deep: 2.2, fill: 'way' } : {});
      if (pass) flight(out, 'stone', frame(...f.xz(u - hx, 0), MIDDLE, [-0.0426, 0.9991]), 1.35, hz, 0.75, hz + 1.3, 0, 5, detail, STEP, { side: STEP, wall: detail > 1 ? 0.25 : 0 });
    });
  }
  // The step from the middle court down to the first.
  const y = [MIDDLE, FIRST];
  if (detail) {
    box(out, 'rubble', G, [-11, FIRST - 2, 51.8], [14, MIDDLE + 0.03, 54.6], RUBBLE, { topSlot: 'stone', topColor: PAVE });
    // Its parapet stops at the steps.
    if (detail > 1) for (const [a, b] of [[-10.9, -2.1], [3.7, 13.9]]) parapet(out, [a, 54.55], [b, 54.55], MIDDLE, detail);
    flight(out, 'stone', frame(0.8, 0, 0), 2.3, 54.6, y[0], 57.9, y[1], 11, detail, STEP, { side: STEP, wall: detail > 1 ? 0.5 : 0, base: 1.5 });
  }
}

// ------------------------------------------------------------------------------------- small monuments

/** An upright solid of n sides from a profile of [height, radius, colour]. */
function turned(out, slot, [x, z], y, list, n, color, rotation = 0) {
  list.slice(1).forEach(([h, r, c], i) => { if (h > list[i][0] || r !== list[i][1]) lathe(out, slot, [x, z], [[y + list[i][0], list[i][1], list[i][1]], [y + h, r, r]], n, c ?? color, { rotation, capTop: false }); });
}
/** The Zushi Pagoda: two six-sided storeys of plastered brick under a lotus and a bud, a door in its west face. */
function pagoda(out, detail) {
  if (!detail) return turned(out, 'plaster', [31, -4.6], 0, [[-1, 1.7], [2.2, 1.55], [2.8, 2.0], [3.2, 1.0], [4.6, 0.95], [6.4, 0.02]], 6, WARM);
  const at = [31, -4.6],
    p = [
      [-1.5, 2.3], [0.12, 2.3, WORN], [0.12, 1.95], [0.32, 1.95, WORN], [0.32, 1.72], [0.62, 1.72, WARM], [0.62, 1.58],
      [2.22, 1.5, WARM], [2.3, 1.56, WARM], ...(detail > 1 ? [[2.38, 1.62, WORN], [2.42, 1.72, WARM], [2.52, 1.76, WORN], [2.56, 1.84, WARM], [2.66, 1.88, WORN], [2.7, 1.98, WARM]] : []),
      [2.84, 2.04, WARM], [2.9, 2.04, WORN], [3.2, 1.12, WORN], [3.2, 1.0], [3.42, 0.97, WARM], [3.46, 1.06, WARM], [3.62, 1.16, WORN], [3.74, 1.24, WORN], [3.78, 0.98, WARM],
      [3.8, 0.88], [4.52, 0.84, rgb('a5977f')], [4.58, 0.94, WARM], ...(detail > 1 ? [[4.66, 0.96, WORN], [4.7, 1.04, WARM]] : []), [4.88, 1.12, WORN], [4.92, 1.12, WORN], [4.98, 0.52, WORN],
      [5.12, 0.5, WARM], [5.18, 0.46, WARM], [5.42, 0.68, WORN], [5.42, 0.44], [5.62, 0.5, WORN], [5.64, 0.26],
    ];
  turned(out, 'plaster', at, 0, p, 6, WARM);
  const n = pick(detail, 4, 5, 8, 12);
  turned(out, 'plaster', at, 0, [[5.6, 0.24], [5.74, 0.34], [5.88, 0.32], [5.94, 0.2], [5.98, 0.33], [6.06, 0.3], [6.22, 0.22], [6.27, 0.08], [6.32, 0.1], [6.45, 0.01]], n, rgb('958a78'));
  if (detail < 2) return;
  const f = frame(...at, 0),
    ap = Math.cos(Math.PI / 6);
  // Face k of the hexagon at circumradius q, as a wall run.
  const face = (k, q) => { const a = (k * Math.PI) / 3, c = [Math.sin(a) * q * ap, Math.cos(a) * q * ap], t = [Math.cos(a) * q * 0.5, -Math.sin(a) * q * 0.5]; return side(f, [c[0] - t[0], c[1] - t[1]], [c[0] + t[0], c[1] + t[1]]); };
  // The doorway under its flame-shaped surround.
  const D = face(0, 1.62),
    m = D.length / 2;
  const flame = (k, d, slot, col) => {
    const e = detail > 2 ? 10 : 6,
      top = range(e + 1).map((i) => { const a = Math.PI * (i / e); return [m + 0.33 * k * Math.cos(a), 1.42 + 0.33 * k * Math.sin(a) + (k > 1 ? 0.1 * Math.pow(Math.sin(a), 8) : 0)]; });
    fan(out, slot, [[m - 0.33 * k, k > 1 ? 1.2 : 0.62], [m + 0.33 * k, k > 1 ? 1.2 : 0.62], ...top].map(([a, b]) => f.p(...D.q(a, b, d))), col);
  };
  flame(1.4, 0.03, 'plaster', rgb('e2cfab'));
  flame(1, 0.05, 'dark', rgb('3a2f26'));
  if (detail < 3) return;
  // Teeth of brick in the cornices.
  for (const k of range(6)) {
    for (const [y, q, h, num] of [[2.28, 1.72, 0.09, 9], [2.44, 1.84, 0.09, 13], [2.6, 1.96, 0.09, 15], [4.6, 1.02, 0.09, 8], [4.74, 1.12, 0.09, 9], [3.5, 1.16, 0.1, 9], [3.63, 1.24, 0.1, 10]]) {
      const S = face(k, q);
      for (const i of range(num)) { const u = ((i + 0.5) / num) * S.length, w = (S.length / num) * 0.28; slab(out, 'plaster', S, u - w, u + w, y, y + h, -0.1, 0.02, WARM, { top: false }); }
    }
    // The upper storey: a small post with lotus rings at each corner, a blind door and blind windows.
    const S = face(k, 0.88),
      c = S.q(0, 0, 0.02);
    turned(out, 'plaster', [c[0] + at[0], c[2] + at[1]], 0, [[3.78, 0.13], [3.84, 0.08], [4.1, 0.07], [4.14, 0.14], [4.2, 0.07], [4.44, 0.07], [4.48, 0.14], [4.58, 0.07]], 5, WARM);
    const M = S.length / 2;
    if (k % 2 === 0) fan(out, 'plaster', [[M - 0.2, 3.8], [M + 0.2, 3.8], [M + 0.2, 4.15], [M + 0.12, 4.3], [M, 4.35], [M - 0.12, 4.3], [M - 0.2, 4.15]].map(([a, b]) => f.p(...S.q(a, b, 0.03))), rgb('dcc7a0'));
    else { flat(out, 'plaster', S, M - 0.17, M + 0.17, 3.98, 4.36, 0.03, WORN); for (const i of range(4)) flat(out, 'plaster', S, M - 0.13 + i * 0.075, M - 0.095 + i * 0.075, 4.0, 4.33, 0.045, WARM); }
  }
}
/** The inscribed pillars: 3.24 m high before the East Hall (857), and the taller one of 877 in the first court. */
function pillars(out, detail) {
  if (!detail) return;
  const o = Math.PI / 8,
    T = (at, y, list) => turned(out, 'stone', at, y, detail > 1 ? list : list.filter((_, i) => i === 0 || i === list.length - 1 || i % 3 === 0), detail > 1 ? 8 : 4, PILLAR, o);
  T([0, 16.4], 0, [[-1, 0.62], [0.05, 0.62], [0.05, 0.46], [0.34, 0.45], [0.44, 0.38], [0.5, 0.33], [0.78, 0.3], [0.8, 0.24], [0.88, 0.32], [1.0, 0.36], [1.02, 0.27], [2.48, 0.26], [2.48, 0.38], [2.6, 0.38], [2.86, 0.31], [2.86, 0.2], [3.29, 0.18], [3.3, 0.02]]);
  T([3.4, 70], FIRST, [[-1, 0.6], [0.12, 0.6], [0.3, 0.46], [0.32, 0.34], [0.58, 0.33], [0.6, 0.42], [0.74, 0.54], [0.92, 0.5], [0.94, 0.32], [2.78, 0.3], [2.78, 0.46], [2.86, 0.5], [3.12, 0.44], [3.14, 0.21], [3.78, 0.21], [3.72, 0.44], [3.8, 0.42], [3.98, 0.2], [4.02, 0.2], [4.14, 0.28], [4.2, 0.18], [4.32, 0.22], [4.4, 0.16], [4.52, 0.2], [4.9, 0.01]]);
}

function build(out, detail) {
  eastHall(out, detail);
  northHall(out, detail);
  terraces(out, detail);
  pagoda(out, detail);
  pillars(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['plaster', 'stone', 'rubble', 'tile', 'paint', 'dark'] });
export const buildSkyline = wrap((out) => build(out, 0), 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);
