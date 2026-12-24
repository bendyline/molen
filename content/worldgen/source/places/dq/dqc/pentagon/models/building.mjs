/**
 * The Pentagon: five limestone fronts of 281 m round five concentric office rings, tied together by
 * ten gabled corridors, with narrow light wells between the rings and a five-acre courtyard in the
 * middle. The outer (E) and inner (A) rings and the corridors carry slate gables; the three rings
 * between them are flat. The Mall and River fronts have free-standing porticoes, the other three the
 * same fifteen bays as pilasters in the wall.
 *
 * Frame (footprint.json): the courtyard's centre is the origin and +Z points at the Mall front (about
 * north). Everything is drawn in "side" frames: side k looks outward at 72k degrees from +Z towards
 * +X (0 Mall, 1 heliport, 2 South Parking, 3 Concourse, 4 River); u runs to the right as seen from
 * outside and d is the distance from the centre. Rings, corridors, light wells and the fronts' steps
 * are the mapped ones; heights, windows and bays were read off three aerial photographs with cameras
 * fitted to that plan, which agree with the published height of about 77 ft (23.5 m) at the ridge.
 *
 * y = 0 is the ground at the South Parking corner. The ground really does differ by some 8 m round
 * the building, so the fronts run down to -7 and meet it wherever it is. One recipe draws all four
 * levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.9 },
  cream: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.85 },
  flat: { slot: 'roof', graph: 'membrane', roughness: 0.94 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  ground: { slot: 'foundation', graph: 'gravel', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const LIME = rgb('c6b8a4'),
  LIME_LIGHT = rgb('d2c5b1'),
  LIME_DARK = rgb('a99c8a'),
  RECESS = rgb('9a8d7d'),
  BAND = rgb('8e867c'),
  STEPS = rgb('c2ae9a');
const CREAM = rgb('cdc297'),
  CREAM_TRIM = rgb('dbd2ae'),
  CREAM_BAND = rgb('9f9a80');
const SLATE = rgb('7f8784'),
  SLATE_LINE = rgb('5f6664'),
  FLAT = rgb('6a6867'),
  FLAT_BLUE = rgb('7b8088'),
  FLAT_TAN = rgb('a08e6f'),
  GUTTER = rgb('4a4847'),
  WELL = rgb('57544e');
const COPING = rgb('b9b8b0'),
  WHITE = rgb('dcddd8'),
  STEEL = rgb('9aa1a4'),
  RAIL = rgb('8d877c');
const PANE = rgb('323b42'),
  PANE_WELL = rgb('4b5554'),
  SASH = rgb('cfcdc4'),
  BRONZE = rgb('7a4630');
const LAWN = rgb('6d7c48'),
  PAVING = rgb('b39e88'),
  WALK = rgb('c8bda9'),
  PATINA = rgb('6f8a86');

const T36 = Math.tan(Math.PI / 5);
const SIDES = [0, 1, 2, 3, 4].map((k) => {
  const a = (k * 72 * Math.PI) / 180;
  return facade([0, 0], [Math.cos(a), -Math.sin(a)]);
});
/** Point of side k (k may run past 4) at u, height y, distance d. */
const at = (k, u, y, d) => SIDES[((k % 5) + 5) % 5].P(u, y, d);

/* Distances from the centre. */
const COURT = 75.5,
  A_RIDGE = 84,
  A_OUT = 92.3,
  E_IN = 177.5,
  E_RIDGE = 185.5,
  E_FOOT = 192.7,
  WALL = 194.6,
  FRONT = 196.4,
  PORTICO = 203.4;
/* Heights. */
const RIDGE = 23.65,
  EAVE = 20.6,
  FLAT_Y = 20.2,
  PARAPET = 20.8,
  FOOT_Y = 20.9,
  HIGH = 21.4,
  CORNICE = 18.4,
  BELT = 6.2,
  FOUND = -7,
  COURT_Y = 1.35,
  WELL_Y = 3.6,
  RAISED = 22.7,
  HEAD = 15.9,
  PIER0 = 4.9;
/** Window rows on the fronts: [sill, head]. */
const ROWS = [
  [14.5, 16.4],
  [11.15, 13.05],
  [7.5, 9.4],
  [3.3, 5.1],
];
const PITCH = 3.055;
/** Half width of the projecting middle of each front, and where its corridors' ridges stand. */
const MID = [69.4, 69.3, 68.5, 57.3, 69.4];
const SPOKE = [61, 61, 61, 47.3, 61];
const HW = 7.5;

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const UP = [0, 1, 0];

/** A convex face turned towards `dir`. */
function face(out, slot, points, dir, color) {
  const n = cross(sub(points[1], points[0]), sub(points[2], points[0]));
  const p = dot(n, dir) < 0 ? points.slice().reverse() : points;
  if (p.length === 4) quad4(out, slot, p[0], p[1], p[2], p[3], color);
  else for (let i = 1; i + 1 < p.length; i++) tri(out, slot, p[0], p[i], p[i + 1], color);
}

function cap(out, slot, ring, y, color, holes = []) {
  const ok = out.addCap(
    slot,
    'palette:#ffffff',
    outwardRing(ring),
    holes.map((h) => outwardRing(h).reverse()),
    () => y,
    [0, 1, 0],
    (p) => p,
    color,
  );
  if (!ok) throw new Error('pentagon: cap failed');
}

const flatP = (p) => [p[0], p[2]];
const lift = (p, y) => [p[0], y, p[1]];

/** Walls of a ring, facing out or (inward) into it. */
function walls(out, slot, ring, y0, y1, color, inward = false) {
  const r = outwardRing(ring);
  r.forEach((a, i) => {
    const b = r[(i + 1) % r.length];
    if (inward) quad4(out, slot, lift(b, y0), lift(a, y0), lift(a, y1), lift(b, y1), color);
    else quad4(out, slot, lift(a, y0), lift(b, y0), lift(b, y1), lift(a, y1), color);
  });
}

/** A ring moved outwards by d. */
function offset(ring, d) {
  const r = outwardRing(ring);
  const n = r.length;
  return r.map((p, i) => {
    const a = r[(i + n - 1) % n],
      b = r[(i + 1) % n];
    const e = [p[0] - a[0], p[1] - a[1]],
      f = [b[0] - p[0], b[1] - p[1]];
    const el = Math.hypot(...e),
      fl = Math.hypot(...f);
    const n0 = [-e[1] / el, e[0] / el],
      n1 = [-f[1] / fl, f[0] / fl];
    const k = d / (1 + n0[0] * n1[0] + n0[1] * n1[1]);
    return [p[0] + (n0[0] + n1[0]) * k, p[1] + (n0[1] + n1[1]) * k];
  });
}

/** Rectangle on side k standing at distance d, facing out (or in). */
function panel(out, slot, k, u0, u1, y0, y1, d, color, inward = false) {
  const q = [at(k, u0, y0, d), at(k, u1, y0, d), at(k, u1, y1, d), at(k, u0, y1, d)];
  if (inward) q.reverse();
  quad4(out, slot, q[0], q[1], q[2], q[3], color);
}

/** Box on side k: front, ends, top (and underside), its back left to what it stands against. */
function box(out, slot, k, u0, u1, y0, y1, d0, d1, color, { bottom = false, top = true, back = false } = {}) {
  const p = (u, y, d) => at(k, u, y, d);
  panel(out, slot, k, u0, u1, y0, y1, d1, color);
  if (back) panel(out, slot, k, u0, u1, y0, y1, d0, color, true);
  quad4(out, slot, p(u0, y0, d0), p(u0, y0, d1), p(u0, y1, d1), p(u0, y1, d0), color);
  quad4(out, slot, p(u1, y0, d1), p(u1, y0, d0), p(u1, y1, d0), p(u1, y1, d1), color);
  if (top) quad4(out, slot, p(u0, y1, d1), p(u1, y1, d1), p(u1, y1, d0), p(u0, y1, d0), color);
  if (bottom) quad4(out, slot, p(u0, y0, d0), p(u1, y0, d0), p(u1, y0, d1), p(u0, y0, d1), color);
}

// --------------------------------------------------------------------------------------- the fronts

const range = (n, a, step) => Array.from({ length: n }, (_, i) => a + i * step);

/** Window columns of the end wings, from the middle outwards. */
const wingColumns = (k) => (k === 3 ? range(27, 58.6, PITCH) : range(23, 70.8, PITCH));

/** Which of the four rows have a window at u on side k. */
function rowsAt(k, u) {
  const a = Math.abs(u);
  if (a > MID[k]) {
    if (k === 0) return [0, 1, 2];
    if (k === 1) return [0, 1, 2, 3];
    if (k === 2) {
      if (u < 0) return [0, 1, 2, 3];
      const i = Math.round((u - 70.8) / PITCH);
      return [13, 14, 16, 17, 19, 20].includes(i) || i < 5 ? [0, 1, 2, 3] : [0, 1, 2];
    }
    if (k === 3) return a > 113 ? [0, 1, 2] : [0, 1];
    return u < 0 && a < 94 ? [0, 1, 2, 3] : [0, 1, 2];
  }
  if (k === 3) return [0, 1];
  return k === 2 ? [0, 1, 2] : [0, 1, 2, 3];
}

const HALF = 0.68;

/** Wall from u0 to u1 with openings cut in it; each cell is {u0,u1,y0,y1,depth,draw}. */
function piercedWall(out, k, u0, u1, y0, y1, d, cells, detail) {
  const columns = new Map();
  for (const c of cells) {
    const key = c.u0.toFixed(3);
    if (!columns.has(key)) columns.set(key, []);
    columns.get(key).push(c);
  }
  const list = [...columns.values()].sort((a, b) => a[0].u0 - b[0].u0);
  let u = u0;
  for (const column of list) {
    if (column[0].u0 - u > 0.01) panel(out, 'stone', k, u, column[0].u0, y0, y1, d, LIME);
    column.sort((a, b) => a.y0 - b.y0);
    let y = y0;
    for (const c of column) {
      if (c.y0 - y > 0.01) panel(out, 'stone', k, c.u0, c.u1, y, c.y0, d, LIME);
      const e = d - c.depth;
      const p = (uu, yy, dd) => at(k, uu, yy, dd);
      quad4(out, 'stone', p(c.u0, c.y0, d), p(c.u1, c.y0, d), p(c.u1, c.y0, e), p(c.u0, c.y0, e), LIME_LIGHT);
      quad4(out, 'stone', p(c.u0, c.y1, e), p(c.u1, c.y1, e), p(c.u1, c.y1, d), p(c.u0, c.y1, d), LIME);
      quad4(out, 'stone', p(c.u0, c.y0, d), p(c.u0, c.y0, e), p(c.u0, c.y1, e), p(c.u0, c.y1, d), LIME);
      quad4(out, 'stone', p(c.u1, c.y0, e), p(c.u1, c.y0, d), p(c.u1, c.y1, d), p(c.u1, c.y1, e), LIME);
      c.draw(e, detail);
      y = c.y1;
    }
    if (y1 - y > 0.01) panel(out, 'stone', k, column[0].u0, column[0].u1, y, y1, d, LIME);
    u = column[0].u1;
  }
  if (u1 - u > 0.01) panel(out, 'stone', k, u, u1, y0, y1, d, LIME);
}

/** A sash window's glass with its white meeting rail. */
function sash(out, k, u, y0, y1, d, half = HALF) {
  panel(out, 'glass', k, u - half, u + half, y0, y1, d, PANE);
  const m = (y0 + y1) / 2;
  panel(out, 'metal', k, u - half, u + half, m - 0.05, m + 0.05, d + 0.05, SASH);
}

/** What fills one tall bay between piers: three storeys of windows, or doors below them. */
function bayFill(out, k, u, half, y0, y1, d, detail, kind) {
  const w = half - (detail === 3 ? 0.22 : 0.1);
  if (kind === 'blank') return panel(out, 'stone', k, u - half, u + half, y0, y1, d, RECESS);
  if (kind === 'glass' || kind === 'doors') {
    panel(out, 'glass', k, u - half, u + half, 8.9, y1, d, PANE);
    panel(out, 'metal', k, u - half, u + half, y0, 8.9, d, BRONZE);
    if (detail >= 2) panel(out, 'metal', k, u - half, u + half, 11.9, 12.4, d + 0.06, RECESS);
    if (detail === 3) panel(out, 'glass', k, u - half + 0.25, u + half - 0.25, y0 + 0.2, y0 + 2.6, d + 0.05, PANE);
    return undefined;
  }
  panel(out, 'stone', k, u - half, u + half, y0, y1, d, RECESS);
  for (const [a, b] of ROWS.slice(0, 3)) {
    const top = Math.min(b, y1 - 0.15);
    if (a < y0 + 0.2) continue;
    if (detail === 3) sash(out, k, u, a, top, d + 0.05, w);
    else panel(out, 'glass', k, u - w, u + w, a, top, d + 0.12, PANE);
  }
  return undefined;
}

/** The three tall openings near each end of a front's middle, and the fifteen bays at its centre. */
function tallBays(k) {
  const bays = [];
  const c = k === 3 ? 49.5 : 61.6;
  const foot = [PIER0, BELT + 0.3, BELT + 0.3, 8.7, PIER0][k];
  for (const s of [-1, 1])
    for (const i of [-1, 0, 1]) bays.push({ u: s * c + i * 3.12, half: 0.95, y0: foot, y1: HEAD, kind: k % 4 === 0 ? 'doors' : 'windows', depth: 1.2 });
  for (let i = -7; i <= 7; i++) {
    if (k === 0) bays.push({ u: i * 3.06, half: 0.95, y0: PIER0, y1: 15.4, kind: Math.abs(i) > 3 ? 'blank' : 'glass', depth: 0.5 });
    else if (k === 4) bays.push({ u: i * 3.06, half: 0.95, y0: PIER0, y1: 15.4, kind: Math.abs(i) > 2 ? 'windows' : 'glass', depth: 0.5 });
    else bays.push({ u: i * 3.06, half: 0.93, y0: k === 3 ? 9.6 : BELT + 0.6, y1: 16.3, kind: 'windows', depth: 0.9 });
  }
  return bays;
}

const middleColumns = (k) => (k === 3 ? range(5, 27.4, 3.07) : range(9, 27.9, 3.06));

function fronts(out, detail) {
  for (let k = 0; k < 5; k++) {
    const mid = MID[k],
      edge = WALL * T36;
    // End wings.
    for (const s of [-1, 1]) {
      const u0 = s < 0 ? -edge : mid,
        u1 = s < 0 ? -mid : edge;
      const columns = wingColumns(k).map((u) => u * s);
      if (detail === 3) {
        const cells = columns.flatMap((u) =>
          rowsAt(k, u).map((r) => ({
            u0: u - HALF, u1: u + HALF, y0: ROWS[r][0], y1: ROWS[r][1], depth: 0.35,
            draw: (d) => sash(out, k, u, ROWS[r][0], ROWS[r][1], d),
          })));
        piercedWall(out, k, u0, u1, FOUND, PARAPET, WALL, cells, detail);
      } else {
        panel(out, 'stone', k, u0, u1, FOUND, PARAPET, WALL, LIME);
        rowStrips(out, k, columns, WALL, detail);
      }
      ledges(out, k, u0, u1, WALL, detail, s < 0 ? 1 : 0, s < 0 ? 0 : 1);
      // The step forward to the middle, up to the middle's own higher parapet.
      const u = s * mid;
      face(out, 'stone', [at(k, u, FOUND, WALL - 0.1), at(k, u, FOUND, FRONT), at(k, u, HIGH, FRONT), at(k, u, HIGH, WALL - 0.1)], sub(at(k, s, 0, 0), at(k, 0, 0, 0)), LIME);
    }
    middle(out, k, detail);
  }
}

/** Windows as flat panes, or as one toned strip per row far away. */
function rowStrips(out, k, columns, d, detail) {
  for (let r = 0; r < 4; r++) {
    const has = columns.filter((u) => rowsAt(k, u).includes(r));
    if (!has.length) continue;
    if (detail === 2) for (const u of has) panel(out, 'glass', k, u - HALF, u + HALF, ROWS[r][0], ROWS[r][1], d + 0.05, PANE);
    else if (detail === 1 || r < 3) {
      const a = Math.min(...has) - 1,
        b = Math.max(...has) + 1;
      if (b - a < 14 && detail === 0) continue;
      panel(out, 'stone', k, a, b, ROWS[r][0], ROWS[r][1], d + (detail ? 0.15 : 0.3), BAND);
    }
  }
}

/** Cornice, frieze line and the belt over the ground storey. */
function ledges(out, k, u0, u1, d, detail, cornerLeft = 0, cornerRight = 0, belt = [[u0, u1]]) {
  if (detail === 0) return;
  if (detail === 1) {
    panel(out, 'stone', k, u0, u1, CORNICE - 0.35, CORNICE + 0.35, d + 0.15, LIME_DARK);
    return;
  }
  const run = (y0, y1, proud, color, from = u0, to = u1) => {
    const e = proud * T36;
    const a = from - cornerLeft * e,
      b = to + cornerRight * e;
    const p = (u, y, dd) => at(k, u, y, dd);
    quad4(out, 'stone', p(a, y0, d + proud), p(b, y0, d + proud), p(b, y1, d + proud), p(a, y1, d + proud), color);
    quad4(out, 'stone', p(a, y1, d + proud), p(b, y1, d + proud), p(to, y1, d), p(from, y1, d), LIME_LIGHT);
    quad4(out, 'stone', p(from, y0, d), p(to, y0, d), p(b, y0, d + proud), p(a, y0, d + proud), LIME_DARK);
  };
  run(CORNICE, CORNICE + 0.4, 0.42, LIME_LIGHT);
  if (detail === 3) run(CORNICE - 0.45, CORNICE, 0.18, LIME);
  for (const [a, b] of belt) run(BELT, BELT + 0.35, detail === 3 ? 0.14 : 0.2, LIME_LIGHT, a, b);
}

function middle(out, k, detail) {
  const mid = MID[k];
  const porch = k === 0 || k === 4;
  const bays = tallBays(k);
  const columns = middleColumns(k).flatMap((u) => [-u, u]);
  const cells = [];
  if (detail === 3) {
    for (const u of columns)
      for (const r of rowsAt(k, u))
        cells.push({ u0: u - HALF, u1: u + HALF, y0: ROWS[r][0], y1: ROWS[r][1], depth: 0.35, draw: (d) => sash(out, k, u, ROWS[r][0], ROWS[r][1], d) });
    for (const b of bays) {
      cells.push({ u0: b.u - b.half, u1: b.u + b.half, y0: b.y0, y1: b.y1, depth: b.depth, draw: (d) => bayFill(out, k, b.u, b.half, b.y0, b.y1, d, 3, b.kind) });
      if (k === 1 || k === 2) {
        const door = Math.abs(b.u) > 30;
        const y0 = door ? 1.2 : ROWS[3][0],
          y1 = door ? 4.3 : ROWS[3][1];
        if (door || k === 1)
          cells.push({
            u0: b.u - b.half, u1: b.u + b.half, y0, y1, depth: 0.4,
            draw: (d) => (door ? panel(out, 'metal', k, b.u - b.half, b.u + b.half, y0, y1, d, BRONZE) : sash(out, k, b.u, y0, y1, d, b.half)),
          });
      }
    }
    piercedWall(out, k, -mid, mid, FOUND, HIGH, FRONT, cells, detail);
  } else {
    panel(out, 'stone', k, -mid, mid, FOUND, HIGH, FRONT, LIME);
    const right = middleColumns(k);
    rowStrips(out, k, right, FRONT, detail);
    rowStrips(out, k, right.map((u) => -u), FRONT, detail);
    if (detail === 0) {
      for (const s of [-1, 1]) {
        const c = s * (k === 3 ? 49.5 : 61.6);
        panel(out, 'stone', k, c - 4, c + 4, k === 3 ? 8.7 : 5.5, HEAD, FRONT + 0.3, BAND);
      }
      if (!porch) panel(out, 'stone', k, -22.8, 22.8, k === 3 ? 9.6 : 6.8, 16.3, FRONT + 0.3, BAND);
    } else
      for (const b of bays) {
        if (porch && Math.abs(b.u) < 30 && detail === 1) continue;
        if (detail === 1) panel(out, 'stone', k, b.u - b.half, b.u + b.half, b.y0, b.y1, FRONT + 0.15, BAND);
        else {
          bayFill(out, k, b.u, b.half, b.y0, b.y1, FRONT + 0.06, 2, b.kind);
          if (k === 1 || k === 2) {
            if (Math.abs(b.u) > 30) panel(out, 'metal', k, b.u - b.half, b.u + b.half, 1.2, 4.3, FRONT + 0.06, BRONZE);
            else if (k === 1) panel(out, 'glass', k, b.u - b.half, b.u + b.half, ROWS[3][0], ROWS[3][1], FRONT + 0.06, PANE);
          }
        }
      }
  }
  if (porch) {
    // The belt stops at the tall side doors.
    ledges(out, k, -mid, -23.9, FRONT, detail, 0, 0, [[-mid, -66], [-57.2, -23.9]]);
    ledges(out, k, 23.9, mid, FRONT, detail, 0, 0, [[23.9, 57.2], [66, mid]]);
    portico(out, k, detail);
  } else ledges(out, k, -mid, mid, FRONT, detail);

  // Steps up to the side doors of the Mall and River fronts, between their cheek blocks.
  if (porch && detail >= 1)
    for (const s of [-1, 1]) flight(out, k, s * 61.6, 4.7, FRONT - 0.1, FRONT + 1.6, detail);
  // The loading dock's long canopy on the South Parking front, and the porch over a heliport door.
  if (k === 2 && detail >= 1) {
    box(out, 'flat', 2, -47, 56, 4.4, 4.9, FRONT, FRONT + 6.4, FLAT, { bottom: true });
    if (detail >= 2) for (let u = -45; u < 56; u += detail === 3 ? 6 : 12) box(out, 'stone', 2, u - 0.25, u + 0.25, -1.2, 4.4, FRONT + 5.7, FRONT + 6.2, LIME, { back: true, top: false });
  }
  if (k === 1 && detail >= 2) {
    box(out, 'stone', 1, -66.6, -56.6, 4.7, 5.15, FRONT - 0.1, FRONT + 4.6, LIME_LIGHT, { bottom: true });
    for (const u of [-65.9, -57.3]) box(out, 'stone', 1, u - 0.25, u + 0.25, -1, 4.7, FRONT + 3.8, FRONT + 4.3, LIME, { back: true, top: false });
  }
}

/** A flight of steps from the portico floor's height down to the drive, with cheek blocks. */
function flight(out, k, c, half, dWall, dTop, detail) {
  const low = 2.6;
  if (detail === 3) {
    const n = 7,
      rise = (PIER0 - low) / n;
    for (let i = 0; i < n; i++) {
      const y = PIER0 - i * rise,
        d = dTop + i * 0.36;
      panel(out, 'stone', k, c - half, c + half, i === n - 1 ? -1.2 : y - rise, y, d, STEPS);
      face(out, 'stone', [at(k, c - half, y, i ? d - 0.36 : dWall), at(k, c + half, y, i ? d - 0.36 : dWall), at(k, c + half, y, d), at(k, c - half, y, d)], UP, STEPS);
    }
  } else {
    const d1 = dTop + 2.4;
    face(out, 'stone', [at(k, c - half, PIER0, dWall), at(k, c + half, PIER0, dWall), at(k, c + half, PIER0, dTop), at(k, c - half, PIER0, dTop)], UP, STEPS);
    face(out, 'stone', [at(k, c - half, PIER0, dTop), at(k, c + half, PIER0, dTop), at(k, c + half, low, d1), at(k, c - half, low, d1)], UP, STEPS);
    panel(out, 'stone', k, c - half, c + half, -1.2, low, d1, STEPS);
  }
  for (const s of [-1, 1]) {
    const a = c + s * half,
      b = c + s * (half + 1.5);
    box(out, 'stone', k, Math.min(a, b), Math.max(a, b), -1.2, PIER0 + 0.02, dWall, dTop + 2.9, LIME_LIGHT);
  }
}

/** Sixteen square piers under a deep entablature and attic, on a stepped base. */
function portico(out, k, detail) {
  const w = 23.6;
  const soffit = 15.6;
  // Entablature and attic.
  const e = 0.35;
  panel(out, 'stone', k, -w, w, soffit, HIGH, PORTICO, LIME);
  for (const s of [-1, 1]) {
    const dir = sub(at(k, s, 0, 0), at(k, 0, 0, 0));
    face(out, 'stone', [at(k, s * w, soffit, FRONT - 0.1), at(k, s * w, soffit, PORTICO), at(k, s * w, HIGH, PORTICO), at(k, s * w, HIGH, FRONT - 0.1)], dir, LIME);
  }
  face(out, 'stone', [at(k, -w, soffit, FRONT - 0.1), at(k, w, soffit, FRONT - 0.1), at(k, w, soffit, PORTICO), at(k, -w, soffit, PORTICO)], [0, -1, 0], LIME_DARK);
  if (detail >= 1) {
    const y0 = 17.75,
      y1 = 18.25;
    if (detail === 1) panel(out, 'stone', k, -w, w, y0 - 0.2, y1 + 0.2, PORTICO + 0.15, LIME_DARK);
    else {
      box(out, 'stone', k, -w - e, w + e, y0, y1, FRONT - 0.1, PORTICO + e, LIME_LIGHT, { bottom: true });
      if (detail === 3) box(out, 'stone', k, -w - 0.12, w + 0.12, y0 - 0.45, y0, FRONT - 0.1, PORTICO + 0.12, LIME, { bottom: true, top: false });
    }
  }
  // Base and floor.
  const floor = PORTICO + 0.7;
  panel(out, 'stone', k, -w - 0.5, w + 0.5, FOUND + 4, PIER0, floor, LIME);
  for (const s of [-1, 1])
    face(out, 'stone', [at(k, s * (w + 0.5), FOUND + 4, FRONT - 0.1), at(k, s * (w + 0.5), FOUND + 4, floor), at(k, s * (w + 0.5), PIER0, floor), at(k, s * (w + 0.5), PIER0, FRONT - 0.1)], sub(at(k, s, 0, 0), at(k, 0, 0, 0)), LIME);
  face(out, 'stone', [at(k, -w - 0.5, PIER0, FRONT - 0.6), at(k, w + 0.5, PIER0, FRONT - 0.6), at(k, w + 0.5, PIER0, floor), at(k, -w - 0.5, PIER0, floor)], UP, STEPS);
  if (detail === 0) {
    panel(out, 'stone', k, -w + 0.4, w - 0.4, PIER0, soffit, PORTICO - 1.2, BAND);
    for (const s of [-1, 1])
      face(out, 'stone', [at(k, s * (w - 0.4), PIER0, FRONT), at(k, s * (w - 0.4), PIER0, PORTICO - 1.2), at(k, s * (w - 0.4), soffit, PORTICO - 1.2), at(k, s * (w - 0.4), soffit, FRONT)], sub(at(k, s, 0, 0), at(k, 0, 0, 0)), LIME_DARK);
    return;
  }
  flight(out, k, 0, 12.2, floor - 0.1, floor + 0.3, detail);
  if (detail === 1) panel(out, 'stone', k, -w + 1, w - 1, PIER0, soffit - 0.2, FRONT + 0.2, k === 0 ? RECESS : BAND);
  // Piers: a row along the front and one more behind each corner, a half pier against the wall.
  const pier = (u, d0, d1, half = 0.5) => {
    const y0 = PIER0 - 0.02,
      y1 = soffit + 0.05;
    box(out, 'stone', k, u - half, u + half, y0, y1, d0, d1, LIME_LIGHT, { back: true, top: false });
    if (detail === 3) {
      box(out, 'stone', k, u - half - 0.1, u + half + 0.1, y0, y0 + 0.3, d0 - 0.1, d1 + 0.1, LIME_LIGHT, { back: true });
      box(out, 'stone', k, u - half - 0.09, u + half + 0.09, soffit - 0.3, y1, d0 - 0.09, d1 + 0.09, LIME_LIGHT, { back: true, top: false, bottom: true });
    }
  };
  for (let i = 0; i < 16; i++) pier((i - 7.5) * 3.06, PORTICO - 1.25, PORTICO - 0.15);
  if (detail >= 2)
    for (const s of [-1, 1]) {
      pier(s * 22.95, PORTICO - 4, PORTICO - 2.9);
      pier(s * 22.95, FRONT - 0.05, FRONT + 0.45);
    }
}

// ----------------------------------------------------------------------------------------- the roofs

function roofs(out, detail) {
  for (let k = 0; k < 5; k++) {
    const s = SPOKE[k];
    const P = (u, y, d) => at(k, u, y, d);
    const slope = (pts, color = SLATE) => face(out, 'slate', pts.map(([u, y, d]) => P(u, y, d)), UP, color);
    const mirror = (pts) => {
      slope(pts);
      slope(pts.map(([u, y, d]) => [-u, y, d]));
    };
    // E ring: outer slope from corner to corner, inner slope between the corridors.
    slope([[-E_RIDGE * T36, RIDGE, E_RIDGE], [E_RIDGE * T36, RIDGE, E_RIDGE], [E_FOOT * T36, FOOT_Y, E_FOOT], [-E_FOOT * T36, FOOT_Y, E_FOOT]]);
    slope([[-s, RIDGE, E_RIDGE], [s, RIDGE, E_RIDGE], [s - HW, EAVE, E_IN], [HW - s, EAVE, E_IN]]);
    mirror([[s, RIDGE, E_RIDGE], [E_RIDGE * T36, RIDGE, E_RIDGE], [E_IN * T36, EAVE, E_IN], [s + HW, EAVE, E_IN]]);
    // Corridors and the A ring.
    const ar = A_RIDGE * T36,
      ac = COURT * T36;
    if (k !== 3) {
      const corner = (s + HW) / T36;
      mirror([[s, RIDGE, A_RIDGE], [s + HW, EAVE, corner], [s + HW, EAVE, E_IN], [s, RIDGE, E_RIDGE]]);
      mirror([[s, RIDGE, A_RIDGE], [s, RIDGE, E_RIDGE], [s - HW, EAVE, E_IN], [s - HW, EAVE, A_OUT]]);
      slope([[-ar, RIDGE, A_RIDGE], [ar, RIDGE, A_RIDGE], [s - HW, EAVE, A_OUT], [HW - s, EAVE, A_OUT]]);
      slope([[-ar, RIDGE, A_RIDGE], [ar, RIDGE, A_RIDGE], [ac, EAVE, COURT], [-ac, EAVE, COURT]]);
    } else {
      const inner = s - HW;
      mirror([[s, RIDGE, A_RIDGE], [s + HW, EAVE, A_OUT], [s + HW, EAVE, E_IN], [s, RIDGE, E_RIDGE]]);
      mirror([[s, RIDGE, A_RIDGE], [s, RIDGE, E_RIDGE], [inner, EAVE, E_IN], [inner, EAVE, A_RIDGE]]);
      mirror([[s, RIDGE, A_RIDGE], [ar, RIDGE, A_RIDGE], [A_OUT * T36, EAVE, A_OUT], [s + HW, EAVE, A_OUT]]);
      mirror([[inner, RIDGE, A_RIDGE], [ar, RIDGE, A_RIDGE], [ac, EAVE, COURT], [inner, EAVE, COURT]]);
    }
    parapets(out, k, detail);
    if (detail >= 2) roofLines(out, k, detail);
  }
}

/** The strip between the slate and the front's parapet. */
function parapets(out, k, detail) {
  const mid = MID[k],
    P = (u, y, d) => at(k, u, y, d);
  const level = (u0, u1, U0, U1, y, d0, d1, slot, color) => face(out, slot, [P(u0, y, d0), P(u1, y, d0), P(U1, y, d1), P(U0, y, d1)], UP, color);
  const porch = k === 0 || k === 4;
  if (detail < 2) {
    for (const s of [-1, 1])
      face(out, 'stone', [P(s * mid, FOOT_Y, E_FOOT), P(s * E_FOOT * T36, FOOT_Y, E_FOOT), P(s * WALL * T36, PARAPET, WALL), P(s * mid, PARAPET, WALL)], UP, LIME_DARK);
    const back = 191.4;
    level(-mid, mid, -mid, mid, HIGH, back, FRONT, 'flat', FLAT);
    for (const s of [-1, 1]) face(out, 'stone', [P(s * mid, PARAPET - 0.4, back), P(s * mid, PARAPET - 0.4, WALL), P(s * mid, HIGH, WALL), P(s * mid, HIGH, back)], sub(P(s, 0, 0), P(0, 0, 0)), LIME);
    if (porch) level(-23.6, 23.6, -23.6, 23.6, HIGH, FRONT, PORTICO, 'flat', FLAT);
    return;
  }
  const t = 0.45,
    g = 20.4;
  for (const s of [-1, 1]) {
    const c = (d) => s * d * T36,
      m = s * mid,
      wi = WALL - t;
    face(out, 'slate', [P(m, g, E_FOOT), P(c(E_FOOT), g, E_FOOT), P(c(E_FOOT), FOOT_Y, E_FOOT), P(m, FOOT_Y, E_FOOT)], sub(P(0, 0, 1), P(0, 0, 0)), SLATE_LINE);
    face(out, 'flat', [P(m, g, E_FOOT), P(c(E_FOOT), g, E_FOOT), P(c(wi), g, wi), P(m, g, wi)], UP, GUTTER);
    face(out, 'stone', [P(m, g, wi), P(c(wi), g, wi), P(c(wi), PARAPET, wi), P(m, PARAPET, wi)], sub(P(0, 0, 0), P(0, 0, 1)), LIME_DARK);
    face(out, 'stone', [P(m, PARAPET, wi), P(c(wi), PARAPET, wi), P(c(WALL), PARAPET, WALL), P(m, PARAPET, WALL)], UP, LIME_LIGHT);
    // The middle's parapet turned back to the slate.
    box(out, 'stone', k, Math.min(m, m - s * t), Math.max(m, m - s * t), g - 0.1, HIGH, 191.6, FRONT - t + 0.01, LIME, { back: true });
  }
  const roof = 20.95,
    a = mid - t;
  level(-a, a, -a, a, roof, 192.4, FRONT - t, 'flat', FLAT);
  const rim = (u0, u1, d) => {
    panel(out, 'stone', k, u0, u1, roof, HIGH, d - t, LIME_DARK, true);
    level(u0, u1, u0, u1, HIGH, d - t, d, 'metal', COPING);
  };
  if (!porch) rim(-mid, mid, FRONT);
  else {
    const w = 23.6;
    rim(-mid, -w, FRONT);
    rim(w, mid, FRONT);
    rim(-w, w, PORTICO);
    level(-w + t, w - t, -w + t, w - t, roof, FRONT - t, PORTICO - t, 'flat', FLAT);
    for (const s of [-1, 1]) box(out, 'metal', k, Math.min(s * w, s * (w - t)), Math.max(s * w, s * (w - t)), roof - 0.05, HIGH, FRONT - t, PORTICO - t, COPING, { back: true });
  }
}

/** Expansion joints on the slate, and the catwalks with their stairs along the corridor ridges. */
function roofLines(out, k, detail) {
  const P = (u, y, d) => at(k, u, y, d);
  const ey = (d) => RIDGE - ((d - E_RIDGE) * (RIDGE - FOOT_Y)) / (E_FOOT - E_RIDGE);
  const iy = (d) => RIDGE - ((E_RIDGE - d) * (RIDGE - EAVE)) / (E_RIDGE - E_IN);
  const w = detail === 3 ? 0.3 : 0.5;
  for (const u of [-103, -34, 0, 34, 103]) {
    const h = 0.08;
    face(out, 'metal', [P(u - w, ey(E_RIDGE) + h, E_RIDGE), P(u + w, ey(E_RIDGE) + h, E_RIDGE), P(u + w, ey(192.3) + h, 192.3), P(u - w, ey(192.3) + h, 192.3)], UP, SLATE_LINE);
    if (detail === 3) face(out, 'metal', [P(u - w, iy(E_RIDGE) + h, E_RIDGE), P(u + w, iy(E_RIDGE) + h, E_RIDGE), P(u + w, iy(177.9) + h, 177.9), P(u - w, iy(177.9) + h, 177.9)], UP, SLATE_LINE);
  }
  // Ridge capping of the E ring.
  const r = E_RIDGE * T36 - 0.4;
  box(out, 'metal', k, -r, r, RIDGE - 0.1, RIDGE + 0.18, E_RIDGE - 0.3, E_RIDGE + 0.3, COPING, { back: true });
  for (const s of [-1, 1]) {
    const c = s * SPOKE[k];
    const wide = 0.75;
    box(out, 'metal', k, c - wide, c + wide, RIDGE - 0.3, RIDGE + 0.35, A_RIDGE + 1, E_RIDGE - 0.4, RAIL, { back: true });
    if (detail < 3) continue;
    // Handrails on the catwalk and stairs down both slopes.
    for (const e of [-1, 1]) {
      box(out, 'metal', k, c + e * wide - 0.07, c + e * wide + 0.07, RIDGE + 1.05, RIDGE + 1.2, A_RIDGE + 1, E_RIDGE - 0.4, RAIL, { back: true, bottom: true });
      for (let d = A_RIDGE + 2; d < E_RIDGE - 1; d += 4.5) box(out, 'metal', k, c + e * wide - 0.08, c + e * wide + 0.08, RIDGE + 0.3, RIDGE + 1.1, d - 0.08, d + 0.08, RAIL, { back: true, top: false });
      for (const d of [107, 134, 161]) {
        const u0 = c + e * wide,
          u1 = c + e * (HW - 0.3);
        const y = (u) => RIDGE + 0.3 - (Math.abs(u - c) / HW) * (RIDGE - EAVE);
        const q = [P(u0, y(u0), d - 0.6), P(u0, y(u0), d + 0.6), P(u1, y(u1), d + 0.6), P(u1, y(u1), d - 0.6)];
        face(out, 'metal', q, UP, RAIL);
        for (const dd of [-0.6, 0.6]) face(out, 'metal', [P(u0, y(u0) - 0.3, d + dd), P(u0, y(u0) + 0.5, d + dd), P(u1, y(u1) + 0.5, d + dd), P(u1, y(u1) - 0.3, d + dd)], sub(P(0, 0, dd), P(0, 0, 0)), RAIL);
      }
    }
  }
}

// ------------------------------------------------------------------ flat rings and their light wells

/** Light wells between the corridors: side → [d0, d1, u0, u1], as mapped. */
const WELLS = [
  [[93, 101.3, -43.3, 52.6], [117.3, 128.6, -52.7, 53], [144.6, 153, -52.7, 53], [169, 177, -52.8, 52.7]],
  [[93, 100.7, -43.8, -6], [93, 100.7, 8, 47.6], [116.2, 127.6, -52.7, 53], [144.2, 152.6, -52.8, -4.8], [144.2, 152.6, 8.2, 44], [168.4, 176.6, -52.9, -4.9], [168.4, 176.6, 7.9, 44]],
  [[93, 101, -46.4, -7.5], [93, 101.2, 4.8, 43.6], [117.7, 128.5, -52.9, 53], [144.7, 153, -46.5, -7.6], [144.7, 153, 6, 53], [169.6, 177, -46.4, -7.6], [169.6, 177, 5.8, 53]],
  [[120.4, 125.2, -38.1, -8.2], [120.4, 125.2, 7.3, 37.1], [144.6, 152.2, -38.3, 38.2], [169, 177, -38.5, 37.1]],
  [[93.4, 101.4, -52.9, 52.4], [144.2, 152.4, -52.8, 52.3], [168.4, 176.9, -52.9, 52.8]],
];
/** Wells bent round the corner between side j and j + 1: [d0, d1, u on side j, u on side j + 1]; 'a' or 'b' keeps to one side. */
const BENT = [
  [[117.2, 128.4, 69.4, -69.4], [144.6, 153, 69.4, -69.4], [169, 177, 75, -80]],
  [[117.7, 128.7, 69.3, -69.4], [144.8, 153, 69.4, -73.4], ['a', 168.4, 176.5, 70.7, 119.5], ['b', 169.7, 177, -116.4, -73.8]],
  [['a', 117.7, 129, 69.3, 88.5], [145.4, 152.8, 73.4, -57.2], [169.1, 177, 73.8, -64.2]],
  [[144.8, 153, 56.2, -69.4], [169, 177, 62.4, -69.4], ['b', 116.4, 128, -89.2, -69.4]],
  [[117, 128.4, 70.5, -69.2], [144.7, 153, 69.4, -69.2], [169.1, 177, 69.4, -69.4]],
];

function bentRing(j, [d0, d1, uA, uB], chamfer) {
  const p = (k, u, d) => flatP(at(k, u, 0, d));
  if (!chamfer) return [p(j, uA, d0), p(j, uA, d1), p(j, d1 * T36, d1), p(j + 1, uB, d1), p(j + 1, uB, d0), p(j, d0 * T36, d0)];
  const c = 2.4;
  return [
    p(j, uA, d0), p(j, uA, d1), p(j, d1 * T36 - c, d1), p(j + 1, c - d1 * T36, d1),
    p(j + 1, uB, d1), p(j + 1, uB, d0), p(j + 1, c - d0 * T36, d0), p(j, d0 * T36 - c, d0),
  ];
}
const straightRing = (k, [d0, d1, u0, u1]) => [[u0, d0], [u1, d0], [u1, d1], [u0, d1]].map(([u, d]) => flatP(at(k, u, 0, d)));

/** One light well: cream walls with their windows, a paved floor and a coping round the top. */
function well(out, ring, detail) {
  walls(out, 'cream', ring, WELL_Y - 0.1, FLAT_Y, CREAM, true);
  cap(out, 'flat', ring, WELL_Y, WELL);
  if (detail >= 2) {
    const rim = offset(ring, 0.4),
      y = FLAT_Y + 0.22;
    cap(out, 'metal', rim, y, COPING, [ring]);
    walls(out, 'metal', rim, FLAT_Y - 0.02, y, COPING);
    walls(out, 'metal', ring, FLAT_Y, y, COPING, true);
  }
  const r = outwardRing(ring);
  r.forEach((a, i) => {
    const b = r[(i + 1) % r.length];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (length < 13) return;
    // Seen from inside the well the wall runs from b to a.
    const F = facade(b, [a[0] - b[0], a[1] - b[1]]);
    const pane = (slot, u0, u1, y0, y1, d, color) => quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
    if (detail === 1) {
      pane('cream', 1.5, length - 1.5, 17.3, 19, 0.15, CREAM_BAND);
      return;
    }
    const n = Math.floor((length - 1.5) / 6.1);
    const start = (length - n * 6.1) / 2;
    const rows = detail === 3 ? [[17.35, 19], [13.8, 15.45], [10.3, 11.9]] : [[17.35, 19]];
    for (let j = 0; j < n; j++)
      for (const [y0, y1] of rows)
        if (detail === 3) for (const c of [1.75, 4.35]) pane('glass', start + j * 6.1 + c - 0.8, start + j * 6.1 + c + 0.8, y0, y1, 0.05, PANE_WELL);
        else pane('glass', start + j * 6.1 + 1.1, start + j * 6.1 + 5, y0, y1, 0.08, PANE_WELL);
  });
}

function flatRings(out, detail) {
  for (let k = 0; k < 5; k++) {
    const s = SPOKE[k] - HW;
    const inner = k === 3 ? 107 : A_OUT;
    const bay = [[-s, inner], [s, inner], [s, E_IN], [-s, E_IN]];
    let wells = WELLS[k];
    if (detail < 2) {
      // Far away the bridges between the halves of a well are left out.
      const merged = new Map();
      for (const [d0, d1, u0, u1] of wells) {
        const m = merged.get(d0) ?? [d0, d1, u0, u1];
        merged.set(d0, [d0, d1, Math.min(m[2], u0), Math.max(m[3], u1)]);
      }
      wells = [...merged.values()];
    }
    const color = k === 1 ? FLAT_BLUE : FLAT;
    bayRoof(out, bay.map(([u, d]) => flatP(at(k, u, 0, d))), wells.map((w) => straightRing(k, w)), color, detail);
    if (k === 3) raisedBlock(out, detail);

    // The corner between this side and the next.
    const j = k,
      n = (k + 1) % 5;
    const a = SPOKE[j] + HW,
      b = SPOKE[n] + HW;
    const da = j === 3 ? A_OUT : a / T36,
      db = n === 3 ? A_OUT : b / T36;
    const outline = [];
    if (j === 3) outline.push([j, A_OUT * T36, A_OUT], [j, a, A_OUT]);
    else outline.push([j, a, da]);
    outline.push([j, a, E_IN], [j, E_IN * T36, E_IN], [n, -b, E_IN]);
    if (n === 3) outline.push([n, -b, A_OUT], [n, -A_OUT * T36, A_OUT]);
    else if (j === 3) outline.push([n, -b, db]);
    const rings = BENT[j].map((w) => {
      if (w[0] === 'a') return straightRing(j, w.slice(1));
      if (w[0] === 'b') return straightRing(n, w.slice(1));
      return bentRing(j, w, detail >= 2);
    });
    bayRoof(out, outline.map(([kk, u, d]) => flatP(at(kk, u, 0, d))), rings, FLAT, detail);
    penthouse(out, j, detail);
    if (detail >= 1 && j === 1) {
      // The one corner that was filled in, with its tan gravel roof.
      const q = [[1, 121, 169.5], [1, 127.5, E_IN - 0.6], [2, -118, E_IN - 0.6], [2, -118, 169.5]].map(([kk, u, d]) => at(kk, u, FLAT_Y + 0.15, d));
      face(out, 'flat', q, UP, FLAT_TAN);
    }
  }
}

function bayRoof(out, ring, wells, color, detail) {
  if (detail === 0) {
    cap(out, 'flat', ring, FLAT_Y, color);
    for (const w of wells) {
      const y = FLAT_Y + 0.35;
      if (w.length === 4) face(out, 'cream', w.map((p) => lift(p, y)), UP, WELL);
      else {
        face(out, 'cream', [w[0], w[1], w[2], w[5]].map((p) => lift(p, y)), UP, WELL);
        face(out, 'cream', [w[5], w[2], w[3], w[4]].map((p) => lift(p, y)), UP, WELL);
      }
    }
  } else {
    cap(out, 'flat', ring, FLAT_Y, color, wells);
    for (const w of wells) well(out, w, detail);
  }
  walls(out, 'cream', ring, FLAT_Y - 0.02, EAVE, CREAM, true);
}

/** The Concourse side's inner block, a storey higher than its neighbours, right to the courtyard. */
function raisedBlock(out, detail) {
  const s = SPOKE[3] - HW;
  const p = (u, d) => flatP(at(3, u, 0, d));
  const ring = [p(-s, COURT), p(s, COURT), p(s, 107), p(7.3, 107), p(7.3, 125.2), p(-8.2, 125.2), p(-8.2, 107), p(-s, 107)];
  const y0 = 19.9;
  walls(out, 'cream', ring, y0, RAISED, CREAM);
  // Two rectangles: four of the outline's corners lie on one line.
  cap(out, 'flat', [p(-s, COURT), p(s, COURT), p(s, 107), p(-s, 107)], RAISED, FLAT);
  cap(out, 'flat', [p(-8.2, 107), p(7.3, 107), p(7.3, 125.2), p(-8.2, 125.2)], RAISED, FLAT);
  if (detail >= 2) {
    const rim = offset(ring, 0.12);
    cap(out, 'metal', rim, RAISED + 0.2, COPING, [offset(ring, -0.35)]);
    walls(out, 'metal', rim, RAISED - 0.15, RAISED + 0.2, COPING);
    walls(out, 'metal', offset(ring, -0.35), RAISED - 0.02, RAISED + 0.2, COPING, true);
  }
}

/** The hipped lift house on the flat roof just outside each corner of the A ring. */
function penthouse(out, j, detail) {
  const a = ((72 * j + 36) * Math.PI) / 180;
  const F = facade([0, 0], [Math.cos(a), -Math.sin(a)]);
  const half = 5.2,
    d0 = 131.5,
    d1 = 142,
    y1 = 24.6,
    top = 26.6;
  const cut = detail >= 2 ? 1.8 : 0;
  const pts = cut
    ? [[-half + cut, d1], [half - cut, d1], [half, d1 - cut], [half, d0 + cut], [half - cut, d0], [-half + cut, d0], [-half, d0 + cut], [-half, d1 - cut]]
    : [[-half, d1], [half, d1], [half, d0], [-half, d0]];
  const ring = pts.map(([u, d]) => flatP(F.P(u, 0, d)));
  walls(out, 'cream', ring, FLAT_Y - 0.1, y1, CREAM);
  const apex = F.P(0, top, (d0 + d1) / 2);
  const eave = detail >= 2 ? offset(ring, 0.35) : outwardRing(ring);
  eave.forEach((p, i) => {
    const q = eave[(i + 1) % eave.length];
    face(out, 'slate', [lift(p, y1), lift(q, y1), apex], UP, SLATE);
  });
  if (detail >= 2) {
    cap(out, 'metal', eave, y1 + 0.02, COPING);
    const r = outwardRing(ring);
    eave.forEach((p, i) => {
      const m = (i + 1) % eave.length;
      face(out, 'metal', [lift(p, y1), lift(eave[m], y1), lift(r[m], y1), lift(r[i], y1)], [0, -1, 0], COPING);
    });
  }
}

/** Plant on the flat roofs. */
function equipment(out, detail) {
  // White plant rooms standing across the ends of the outer wells.
  const rooms = [
    [0, 69.8, 82, 156, 168.6], [0, -53, -41, 170, 177], [1, 45, 53, 168, 177], [1, -80, -69, 157, 168.6],
    [2, -53, -47, 169, 177], [2, 70, 73.4, 169, 177], [3, -52.8 - 9, -56, 165, 177], [3, 55.5, 64, 157, 168.6],
    [4, -52.6, -41, 154.2, 167.6], [4, 41, 52.6, 154.2, 167.6], [4, 53, 41, 104, 112],
  ];
  for (const [k, a, b, d0, d1] of rooms) box(out, 'metal', k, Math.min(a, b), Math.max(a, b), FLAT_Y - 0.05, k === 4 ? 23.4 : 22.9, d0, d1, k % 2 ? WHITE : STEEL, { back: true });
  if (detail < 2) return;
  // The Concourse side's ducts and cooling plant, over the inner block.
  for (const [a, b, d0, d1, h] of [[-12, 12, 88, 90.5, 2.6], [-20, -17.4, 93, 95.6, 2.2], [-14, -11.4, 93, 95.6, 2.2], [15, 17.6, 93, 95.6, 2.2]]) box(out, 'cream', 3, a, b, RAISED - 0.02, RAISED + h, d0, d1, CREAM, { back: true });
  box(out, 'metal', 3, 24, 38, RAISED - 0.02, RAISED + 2.8, 79, 83.5, STEEL, { back: true });
  const flats = [];
  for (let k = 0; k < 5; k++)
    for (const [d0, d1] of k === 3 ? [[96, 105], [128, 143], [154, 167]] : k === 4 ? [[103, 142], [154, 167]] : [[103, 115], [130, 143], [154.5, 167]])
      for (const u of k === 3 ? [-31, -19, 13, 26] : [-44, -31, -17, 14, 25, 38]) flats.push([k, u, d0, d1]);
  for (let k = 0; k < 5; k++) for (const u of [-108, -96, -84, 84, 97]) if (Math.abs(u) + 6 < 156 * T36) flats.push([k, u, 155, 167]);
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  flats.forEach(([k, u, d0, d1], i) => {
    const y = k === 3 && d1 < 106 ? RAISED : FLAT_Y;
    const uu = u + (rand() - 0.5) * 6,
      d = d0 + 2 + rand() * (d1 - d0 - 4);
    const kind = rand();
    if (kind < 0.45) {
      const w = 0.8 + rand() * 1.6,
        l = 0.8 + rand() * 1.4,
        h = 0.8 + rand() * 1.2;
      box(out, 'metal', k, uu - w, uu + w, y - 0.02, y + h, d - l, d + l, i % 3 ? STEEL : WHITE, { back: true });
    } else if (detail === 3) {
      const c = at(k, uu, 0, d);
      lathe(out, 'metal', [c[0], c[2]], [[0.45, y - 0.02], [0.45, y + 0.8], [0.8, y + 0.85], [0.8, y + 1.2], [0, y + 1.35]], 8, WHITE);
    }
    // Pale joints across the membrane.
    if (detail === 3 && kind > 0.6) {
      const c = uu + 4;
      const q = [at(k, c - 0.15, y + 0.07, d0 + 0.3), at(k, c + 0.15, y + 0.07, d0 + 0.3), at(k, c + 0.15, y + 0.07, d1 - 0.3), at(k, c - 0.15, y + 0.07, d1 - 0.3)];
      if (k !== 4 || d0 > 110) face(out, 'metal', q, UP, COPING);
    }
  });
}

// -------------------------------------------------------------------------------------- the courtyard

function courtyard(out, detail) {
  const eave = EAVE;
  for (let k = 0; k < 5; k++) {
    const c = COURT * T36;
    const s = SPOKE[3] - HW;
    panel(out, 'cream', k, -c, c, 0, eave, COURT, CREAM, true);
    const inside = (slot, u0, u1, y0, y1, d, color) => panel(out, slot, k, u0, u1, y0, y1, d, color, true);
    if (detail === 0) continue;
    // Blank stair block in the middle of each side, up to the string course.
    const bw = 7.7,
      bd = COURT - 3.8,
      by = 17.2;
    inside('cream', -bw, bw, 0, by, bd, CREAM);
    for (const e of [-1, 1]) face(out, 'cream', [at(k, e * bw, 0, COURT), at(k, e * bw, 0, bd), at(k, e * bw, by, bd), at(k, e * bw, by, COURT)], sub(at(k, e, 0, 0), at(k, 0, 0, 0)), CREAM);
    face(out, 'cream', [at(k, -bw, by, COURT), at(k, bw, by, COURT), at(k, bw, by, bd), at(k, -bw, by, bd)], UP, CREAM_TRIM);
    const columns = range(16, -45.75, 6.1);
    const rows = [[17.7, 19.3], [14.2, 15.9], [10.8, 12.5], [7.3, 9], [3.6, 5.3]];
    if (detail === 1) {
      rows.slice(0, 4).forEach(([y0, y1], r) => {
        for (const [a, b] of r ? [[-46.5, -8.5], [8.5, 46.5]] : [[-46.5, 46.5]]) inside('cream', a, b, y0, y1, COURT - 0.15, rgb('b1a985'));
      });
      continue;
    }
    for (const u of columns)
      rows.forEach(([y0, y1], r) => {
        if (r && Math.abs(u) < 8.8) return;
        inside('glass', u - 0.62, u + 0.62, y0, y1, COURT - 0.06, PANE);
        if (detail === 3) {
          inside('metal', u - 0.62, u + 0.62, (y0 + y1) / 2 - 0.05, (y0 + y1) / 2 + 0.05, COURT - 0.12, SASH);
          inside('cream', u - 0.8, u + 0.8, y0 - 0.2, y0, COURT - 0.12, CREAM_TRIM);
        }
      });
    // String course under the top floor.
    const y = 17.05;
    for (const [a, b] of [[-c + 0.2, -bw], [bw, c - 0.2]]) {
      inside('cream', a, b, y, y + 0.4, COURT - 0.3, CREAM_TRIM);
      face(out, 'cream', [at(k, a, y + 0.4, COURT), at(k, b, y + 0.4, COURT), at(k, b, y + 0.4, COURT - 0.3), at(k, a, y + 0.4, COURT - 0.3)], UP, CREAM_TRIM);
      face(out, 'cream', [at(k, a, y, COURT), at(k, b, y, COURT), at(k, b, y, COURT - 0.3), at(k, a, y, COURT - 0.3)], [0, -1, 0], CREAM_TRIM);
    }
    if (k === 3) continue;
    void s;
  }
  // Corner blocks with the doors to the courtyard.
  for (let j = 0; j < 5; j++) {
    const a = ((72 * j + 36) * Math.PI) / 180;
    const F = facade([0, 0], [Math.cos(a), -Math.sin(a)]);
    const ring = [[-7.2, 88.1], [-4.5, 84.5], [4.5, 84.5], [7.2, 88.1], [5, 96], [-5, 96]].map(([u, d]) => flatP(F.P(u, 0, d)));
    walls(out, 'cream', ring, 0, 21.9, CREAM);
    cap(out, 'flat', ring, 21.9, FLAT);
    if (detail < 2) continue;
    const pane = (slot, u0, u1, y0, y1, color, d = 84.5) => quad4(out, slot, F.P(u1, y0, d), F.P(u0, y0, d), F.P(u0, y1, d), F.P(u1, y1, d), color);
    for (const y0 of [17.7, 14.2, 10.8]) pane('glass', -0.65, 0.65, y0, y0 + 1.7, PANE, 84.42);
    // Stone doorcase.
    for (const e of [-1, 1]) extrude(out, 'cream', [[e * 2.6, 84.6], [e * 3.7, 84.6], [e * 3.7, 82.4], [e * 2.6, 82.4]].map(([u, d]) => flatP(F.P(u, 0, d))), 0, 6.2, CREAM_TRIM);
    extrude(out, 'cream', [[-3.9, 84.6], [3.9, 84.6], [3.9, 82.2], [-3.9, 82.2]].map(([u, d]) => flatP(F.P(u, 0, d))), 6.2, 7.1, CREAM_TRIM, { bottom: true });
    pane('metal', -2.6, 2.6, COURT_Y, 6.2, rgb('5a4a3c'), 84.4);
    const rim = offset(ring, 0.15);
    walls(out, 'cream', rim, 21.6, 22.2, CREAM_TRIM);
    cap(out, 'cream', rim, 22.2, CREAM_TRIM, [offset(ring, -0.35)]);
    walls(out, 'cream', offset(ring, -0.35), 21.88, 22.2, CREAM_TRIM, true);
    if (detail === 3)
      for (const e of [-1, 1]) {
        // One window on each splayed cheek.
        const A = [e * 7.2, 88.1],
          B = [e * 4.5, 84.5];
        const m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2],
          l = Math.hypot(A[0] - B[0], A[1] - B[1]);
        const t = [(A[0] - B[0]) / l, (A[1] - B[1]) / l];
        const nrm = [t[1] * e, -t[0] * e].map((v) => v * 0.07);
        for (const y0 of [17.7, 14.2, 10.8, 7.3]) {
          const q = [-0.6, 0.6].map((w) => [m[0] + t[0] * w + nrm[0], m[1] + t[1] * w + nrm[1]]);
          face(out, 'glass', [F.P(q[0][0], y0, q[0][1]), F.P(q[1][0], y0, q[1][1]), F.P(q[1][0], y0 + 1.7, q[1][1]), F.P(q[0][0], y0 + 1.7, q[0][1])], sub(F.P(nrm[0], 0, nrm[1]), F.P(0, 0, 0)), PANE);
        }
      }
  }
  // Drive round the edge, five lawns and the walks between them.
  const pent = (d) => range(5, 0, 1).map((j) => flatP(at(j, d * T36, 0, d)));
  cap(out, 'ground', pent(COURT + 0.3), COURT_Y, PAVING);
  const lawnY = COURT_Y + (detail < 2 ? 0.2 : 0.12);
  for (let k = 0; k < 5; k++) {
    const lawn = (d0, d1, gap, color, y) => {
      const u = (d) => d * T36 - gap / Math.cos(Math.PI / 5);
      face(out, 'ground', [at(k, -u(d0), y, d0), at(k, u(d0), y, d0), at(k, u(d1), y, d1), at(k, -u(d1), y, d1)], UP, color);
    };
    lawn(17, 57, 1.8, LAWN, lawnY);
    if (detail >= 1) lawn(66, 72.5, 14, LAWN, lawnY);
  }
  if (detail >= 2)
    for (let j = 0; j < 5; j++) {
      const a = ((72 * j + 36) * Math.PI) / 180;
      const F = facade([0, 0], [Math.cos(a), -Math.sin(a)]);
      face(out, 'ground', [F.P(-1.7, COURT_Y + 0.06, 16), F.P(1.7, COURT_Y + 0.06, 16), F.P(1.7, COURT_Y + 0.06, 82), F.P(-1.7, COURT_Y + 0.06, 82)], UP, WALK);
    }
  cafe(out, detail, pent);
}

/** The pavilion cafe in the middle: a low skirt roof, a raised hipped lantern and a finial. */
function cafe(out, detail, pent) {
  if (detail === 0) return;
  const lo = pent(9),
    hi = pent(5.4);
  const e0 = 4.7,
    e1 = 5.7,
    e2 = 6.9,
    top = 9.3;
  walls(out, 'glass', lo.map((p) => [p[0] * 0.94, p[1] * 0.94]), COURT_Y - 0.3, e0, detail === 1 ? CREAM_BAND : PANE);
  const L = outwardRing(lo),
    H = outwardRing(hi);
  L.forEach((p, i) => {
    const q = L[(i + 1) % 5],
      a = H[i],
      b = H[(i + 1) % 5];
    face(out, 'slate', [lift(p, e0), lift(q, e0), lift(b, e1), lift(a, e1)], UP, PATINA);
    face(out, 'slate', [lift(a, e2), lift(b, e2), [0, top, 0]], UP, PATINA);
    if (detail === 1) return;
    face(out, 'metal', [lift(p, e0 - 0.35), lift(q, e0 - 0.35), lift(q, e0), lift(p, e0)], [p[0] + q[0], 0, p[1] + q[1]], WHITE);
    face(out, 'metal', [lift(p, e0 - 0.35), lift(q, e0 - 0.35), [q[0] * 0.9, e0 - 0.35, q[1] * 0.9], [p[0] * 0.9, e0 - 0.35, p[1] * 0.9]], [0, -1, 0], WHITE);
    face(out, 'metal', [lift(a, e2 - 0.3), lift(b, e2 - 0.3), lift(b, e2), lift(a, e2)], [a[0] + b[0], 0, a[1] + b[1]], WHITE);
    for (const t of [0, 1 / 3, 2 / 3]) {
      const x = (p[0] + (q[0] - p[0]) * t) * 0.945,
        z = (p[1] + (q[1] - p[1]) * t) * 0.945;
      extrude(out, 'metal', [[x - 0.22, z - 0.22], [x + 0.22, z - 0.22], [x + 0.22, z + 0.22], [x - 0.22, z + 0.22]], COURT_Y - 0.3, e0 - 0.3, WHITE, { top: false });
    }
  });
  walls(out, 'glass', H.map((p) => [p[0] * 0.96, p[1] * 0.96]), e1 - 0.4, e2, detail === 1 ? CREAM_BAND : PANE);
  if (detail >= 2) lathe(out, 'metal', [0, 0], [[0.55, top - 0.4], [0.55, top + 0.7], [0.75, top + 0.75], [0, top + 1.5]], 8, WHITE);
}

// ---------------------------------------------------------------- the library and conference centre

/** The three pale blocks built against the Concourse front, the middle one with a glazed porch. */
function annex(out, detail) {
  const back = FRONT - 0.1;
  const block = (u0, u1, d1, y1) => {
    box(out, 'stone', 3, u0, u1, FOUND, y1, back, d1, LIME, { top: detail < 2 });
    if (detail < 2) return;
    const t = 0.5;
    const p = (u, d) => flatP(at(3, u, 0, d));
    const outer = [p(u0, back), p(u1, back), p(u1, d1), p(u0, d1)],
      inner = [p(u0 + t, back + 0.02), p(u1 - t, back + 0.02), p(u1 - t, d1 - t), p(u0 + t, d1 - t)];
    cap(out, 'metal', outer, y1, COPING, [inner]);
    walls(out, 'stone', inner, y1 - 0.6, y1, LIME, true);
    cap(out, 'flat', inner, y1 - 0.55, WHITE);
  };
  block(-42.5, -12.4, 220.2, 7.2);
  block(9.8, 40, 219.5, 7.2);
  block(-12.5, 9.9, 227.8, 10.6);
  if (detail < 2) {
    if (detail === 1) {
      face(out, 'flat', [at(3, -42, 7.4, FRONT + 0.4), at(3, 39.5, 7.4, FRONT + 0.4), at(3, 39.5, 7.4, 219), at(3, -42, 7.4, 219)], UP, WHITE);
      face(out, 'flat', [at(3, -12, 10.8, FRONT + 0.4), at(3, 9.4, 10.8, FRONT + 0.4), at(3, 9.4, 10.8, 227.3), at(3, -12, 10.8, 227.3)], UP, WHITE);
    }
    return;
  }
  panel(out, 'glass', 3, -10.3, 7.7, 0.4, 6.6, 227.86, PANE);
  for (let i = 0; i <= 8; i++) {
    const u = -10.3 + i * 2.25;
    box(out, 'stone', 3, u - 0.32, u + 0.32, -1.2, 6.8, 227.7, 228.7, LIME_LIGHT);
  }
  box(out, 'stone', 3, -11, 8.4, 6.8, 7.5, 227.7, 229, LIME_LIGHT, { bottom: true });
}

export function build(out, detail) {
  fronts(out, detail);
  roofs(out, detail);
  flatRings(out, detail);
  if (detail >= 1) equipment(out, detail);
  courtyard(out, detail);
  annex(out, detail);
  // Underside, far below the ground: closes the plan so nothing inside shows through it.
  const base = [0, 1, 2, 3, 4].map((k) => at(k, WALL * T36, FOUND, WALL));
  face(out, 'stone', base, [0, -1, 0], LIME_DARK);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: Object.keys(surfaces) });
export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
