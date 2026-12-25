/**
 * Rinku Gate Tower Building, Izumisano, Osaka (Nikken Sekkei and Yasui Architects, 1996): three slabs of the same
 * width, each set back and to the side of the one in front of it, on a granite base with blue balconies. The highest
 * carries the hotel; its wide hood stops short of the right end, where the roof falls to a lower step.
 *
 * Frame (footprint.json): origin at the story's point, +X along the mapped long side (north-west), +Z to the front
 * (north-east), Y = 0 the street. Plan from the mapped outline; the two setbacks and all heights come from cameras
 * fitted to four photographs at mapped corners, scaled to the published 256.1 m. Windows, slots and hotel balconies
 * are counted in photographs. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, fan, fbox, lathe, quad4, rgb, tower, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  clad: { slot: 'wall', graph: 'metal_painted', roughness: 0.55, metallic: 0.1 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.78 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.5, metallic: 0.1 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.16, metallic: 0.1 },
  deck: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92 },
  dark: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.85 },
};

const PIER = rgb('bcc5d1'),
  SPAN = rgb('d5d4cd'),
  GRANITE = rgb('aba79e'),
  GRANITE2 = rgb('a29e95'),
  JOINT = rgb('7e7a73'),
  GLASS = rgb('31506f'),
  GLASS2 = rgb('506d86'),
  PALE = rgb('9fb0b4'),
  BIG = rgb('41687f'),
  HOLE = rgb('20242b'),
  SHUT = rgb('7d8086'),
  BRACE = rgb('5b616c'),
  BLUE = rgb('39699c'),
  RIB = rgb('6f9cc4'),
  HOOD = rgb('cdd3d4'),
  SOFFIT = rgb('5f7898'),
  LEDGE = rgb('c9d0cf'),
  RECESS = rgb('a3a7ab'),
  DIVIDER = rgb('6d8bae'),
  ROOF = rgb('8c8b86'),
  PLANT = rgb('a9a79d'),
  STEEL = rgb('b3b6b8');

const range = (n) => Array.from({ length: n }, (_, i) => i);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const scatter = (a, b) => {
  const v = Math.sin(a * 12.9898 + b * 78.233 + 2.7) * 43758.5453;
  return v - Math.floor(v);
};
const flat = (out, slot, F, u0, u1, y0, y1, d, color) => quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
const LIFT = [0.16, 0.1, 0.05, 0.025];

// ---------------------------------------------------------------- heights and slabs
const FOOT = -1.5,
  STONE = 41.2, // granite below, aluminium above
  PODIUM = 32.1,
  BAY = 3.6,
  OPEN = 1.08, // half an opening
  LOW = [42.5, 47.7],
  HIGH = [116.6, 122.4],
  FLOORS = range(16).map((i) => 111.9 - 3.94 * i),
  GRID = [125.4, 206.6],
  ROOMS = 22,
  ROOM = (GRID[1] - GRID[0]) / ROOMS,
  SQUARE = [208.9, 212.7],
  BANDS = [215, 219.4, 224.7],
  TALLSLOT = [228.7, 234.3],
  SMALL = [243.3, 246.6],
  NOTCH = 244.3,
  CREST = 252.5,
  TOP = 256.1;
const base = { x0: -25.1, x1: 28.6, front: 26.6, back: 15, top: 50.1 },
  mid = { x0: -18.7, x1: 36.1, front: 17.9, back: 0.5, top: 124.9 },
  tall = { x0: -11.9, x1: 43.6, front: 2.3, back: -17.7 };
const CUT = [31.4, 37.5]; // the roof falls between these on the right

/** A wall from a to b with `n` bays; `pairs` says which bays share a window band. */
function face(a, b, n, id, pitch = BAY) {
  const F = wallFace(a, b),
    m = (F.length - n * pitch) / 2;
  const pairs = n === 5 ? [[0, 1], [2, 2], [3, 4]] : range(n / 2).map((i) => [2 * i, 2 * i + 1]);
  return { F, L: F.length, n, id, pairs, at: (i) => m + pitch * (i + 0.5), pitch };
}
const faces = {
  baseFront: face([base.x0, base.front], [base.x1, base.front], 14, 1),
  baseRight: face([base.x1, base.front], [base.x1, mid.front], 2, 2),
  baseLeft: face([base.x0, base.back], [base.x0, base.front], 2, 3),
  baseBack: face([mid.x0, base.back], [base.x0, base.back], 2, 4, 2.9),
  midFront: face([mid.x0, mid.front], [mid.x1, mid.front], 14, 5),
  midRight: face([mid.x1, mid.front], [mid.x1, tall.front], 4, 6),
  midLeft: face([mid.x0, mid.back], [mid.x0, mid.front], 4, 7),
  midBack: face([tall.x0, mid.back], [mid.x0, mid.back], 2, 8, 3.1),
  tallFront: face([tall.x0, tall.front], [tall.x1, tall.front], 14, 9),
  tallRight: face([tall.x1, tall.front], [tall.x1, tall.back], 5, 10),
  tallBack: face([tall.x1, tall.back], [tall.x0, tall.back], 14, 11),
  tallLeft: face([tall.x0, tall.back], [tall.x0, tall.front], 5, 12),
};

/** One opening [a, b] x [c, d]: its reveals, its back and what stands in it. */
function opening(out, detail, W, [a, b, c, d], kind, tone) {
  const { F } = W,
    e = LIFT[detail];
  const glazed = kind === 'strip' || kind === 'win' || kind === 'tube' || kind === 'big',
    slot = glazed ? 'glass' : kind === 'shut' ? 'trim' : 'dark';
  const color = kind === 'shut' ? SHUT : glazed ? (kind === 'big' ? BIG : mix(GLASS, GLASS2, tone)) : HOLE;
  if (detail < 2) return flat(out, slot, F, a, b, c, d, 2 * e, kind === 'win' && tone > 0.55 ? PALE : color);
  const deep = glazed ? 0.22 : kind === 'shut' ? 0.25 : 0.9;
  if (detail === 2 && (kind === 'strip' || kind === 'win')) flat(out, slot, F, a, b, c, d, 2 * e, kind === 'win' && tone > 0.55 ? PALE : color);
  else {
    const edge = W.stone ? GRANITE2 : PIER,
      m = W.stone ? 'granite' : 'clad';
    quad4(out, m, F.P(a, c, 0), F.P(b, c, 0), F.P(b, c, -deep), F.P(a, c, -deep), edge);
    quad4(out, m, F.P(a, d, -deep), F.P(b, d, -deep), F.P(b, d, 0), F.P(a, d, 0), mix(edge, HOLE, 0.35));
    quad4(out, m, F.P(a, c, 0), F.P(a, c, -deep), F.P(a, d, -deep), F.P(a, d, 0), edge);
    quad4(out, m, F.P(b, c, -deep), F.P(b, c, 0), F.P(b, d, 0), F.P(b, d, -deep), edge);
    if (kind === 'strip') {
      // Panes between slim mullions, some with their blinds down.
      const n = Math.max(1, Math.round((b - a) / 1.45));
      for (const k of range(n)) {
        const s = scatter(a * 3 + k * 1.7 + W.id, c),
          u0 = a + ((b - a) * k) / n,
          u1 = a + ((b - a) * (k + 1)) / n;
        flat(out, slot, F, u0, u1, c, d, -deep, s > 0.93 ? PALE : mix(GLASS, GLASS2, tone * 0.6 + s * 0.35));
        if (k) flat(out, 'trim', F, u0 - 0.035, u0 + 0.035, c, d, -deep + 0.05, STEEL);
      }
    } else if (kind === 'win') {
      const t = a + (b - a) * (tone > 0.55 ? 1 : 0.55);
      flat(out, slot, F, a, b, c, d, -deep, mix(GLASS, HOLE, 0.35));
      if (tone > 0.2) flat(out, slot, F, a, t, c, d, -deep + 0.02, PALE);
    } else {
      flat(out, slot, F, a, b, c, d, -deep, color);
      if (kind === 'big' || kind === 'tube') {
        const rows = Math.max(1, Math.round((d - c) / (kind === 'big' ? 1.25 : detail === 3 ? 1.85 : 3.7)));
        for (const k of range(rows - 1)) {
          const y = c + ((d - c) * (k + 1)) / rows;
          if (kind === 'big' && detail === 3) fbox(out, 'trim', F, a, b, y - 0.05, y + 0.05, -deep, 0.18, HOOD, { bottom: true });
          else flat(out, 'trim', F, a, b, y - 0.06, y + 0.06, -deep + 0.05, kind === 'big' ? STEEL : mix(GLASS, STEEL, 0.4));
        }
        if (kind === 'big') for (const k of [1, 2]) flat(out, 'trim', F, a + ((b - a) * k) / 3 - 0.05, a + ((b - a) * k) / 3 + 0.05, c, d, -deep + 0.04, STEEL);
      }
    }
  }
  if (kind === 'left' || kind === 'right') {
    // Half of a cross brace; its other half shows in the next slot.
    const w = 0.34,
      y = (c + d) / 2,
      z = -0.45,
      [s, t] = kind === 'left' ? [a, b] : [b, a];
    for (const q of [d, c]) {
      const p = [F.P(s, q - w, z), F.P(t, y - w, z), F.P(t, y + w, z), F.P(s, q + w, z)];
      const inside = q === d ? [F.P(s, d - 2 * w, z), F.P(t, y - w, z), F.P(t, y + w, z), F.P(s, d, z)] : [F.P(s, c, z), F.P(t, y - w, z), F.P(t, y + w, z), F.P(s, c + 2 * w, z)];
      quad4(out, 'trim', ...(kind === 'left' ? inside : [inside[1], inside[0], inside[3], inside[2]]), BRACE);
      if (!p) return;
    }
  }
}

/** Rows of openings that a wall has between y0 and y1; a row is [y0, y1, cells], a cell [bay, bay, kind]. */
const braced = (n, shut = []) => range(n).map((i) => [i, i, shut.includes(i) ? 'shut' : i % 2 ? 'right' : 'left']);
const rowsOf = {
  office: (W, shut) => [[...LOW, braced(W.n, shut)], ...FLOORS.map((y) => [y - 0.58, y + 0.58, W.pairs.map(([i, j]) => [i, j, 'strip'])]), [...HIGH, braced(W.n, shut)]],
  rooms: (bays) => range(ROOMS).map((k) => [GRID[1] - ROOM * k - 1.35, GRID[1] - ROOM * k - 0.3, bays.map((i) => [i, i, 'win'])]),
};

/** A piece of wall [ua, ub] x [y0, y1] of W with its rows of openings and the pale panels between them. */
function panel(out, detail, W, ua, ub, y0, y1, rows = [], { stone = false, half = OPEN } = {}) {
  const { F } = W,
    w = { ...W, stone },
    e = LIFT[detail];
  const slot = stone ? 'granite' : 'clad',
    color = stone ? GRANITE : detail === 0 ? mix(PIER, SPAN, 0.55) : PIER;
  const list = rows
    .filter(([c, d]) => c >= y0 - 0.01 && d <= y1 + 0.01)
    .map(([c, d, cells]) => [c, d, cells.map(([i, j, kind]) => [Math.max(ua, W.at(i) - half), Math.min(ub, W.at(j) + half), kind, i]).filter(([a, b]) => b - a > 0.25).sort((p, q) => p[0] - q[0])])
    .sort((p, q) => p[0] - q[0]);
  if (detail < 2) flat(out, slot, F, ua, ub, y0, y1, 0, color);
  const gaps = [],
    blind = [];
  let y = y0;
  let row = 0;
  for (const [c, d, cells] of list) {
    const slots = cells[0]?.[2] !== 'strip' && cells[0]?.[2] !== 'win';
    if (detail === 0) {
      // From far away a row is one band, a slot row a darker one; every other row of windows goes.
      if (!slots && list.length > 12 && row++ % 2) continue;
      if (cells.length) flat(out, slots ? 'dark' : 'glass', F, cells[0][0], cells.at(-1)[1], c, d, e, slots ? mix(PIER, HOLE, 0.62) : mix(PIER, GLASS, 0.72));
      continue;
    }
    // Close by the windows are set into the wall; one level further only the open slots are.
    const sunk = detail === 3 || (detail === 2 && slots);
    if (sunk) {
      gaps.push([y, c]);
      y = d;
      blind.push([c, d, cells]);
      let u = ua;
      for (const [a, b] of cells) {
        if (a - u > 0.001) flat(out, slot, F, u, a, c, d, 0, color);
        u = b;
      }
      if (ub - u > 0.001) flat(out, slot, F, u, ub, c, d, 0, color);
    }
    for (const [a, b, kind, i] of cells) opening(out, detail, w, [a, b, c, d], kind, scatter(i * 1.3 + W.id * 7, c));
  }
  gaps.push([y, y1]);
  if (detail > 1) for (const [a, b] of gaps) if (b - a > 0.001) flat(out, slot, F, ua, ub, a, b, 0, color);
  if (detail === 0 || stone) return;
  const bays = range(W.n).map((i) => [Math.max(ua, W.at(i) - half), Math.min(ub, W.at(i) + half)]).filter(([a, b]) => b - a > 0.25);
  for (const [a, b] of detail === 1 ? [[y0, y1]] : gaps) if (b - a > 0.05) for (const [p, q] of bays) flat(out, 'clad', F, p, q, a, b, e, SPAN);
  // Bays that have no opening in a row keep their pale panel.
  for (const [c, d, cells] of blind) for (const [p, q] of bays) if (!cells.some(([a, b]) => a < q - 0.01 && b > p + 0.01)) flat(out, 'clad', F, p, q, c, d, e, SPAN);
  if (detail === 3) {
    // Seams of the aluminium panels on the piers.
    for (const [a, b] of gaps) if (b - a > 1) flat(out, 'clad', F, ua, ub, a + 0.02, a + 0.05, 2 * e, mix(PIER, JOINT, 0.5));
  }
}

/** Joints of the granite slabs on a wall piece without openings, or between the given rows. */
function joints(out, detail, W, ua, ub, y0, y1, holes = []) {
  if (detail < 2) return;
  const { F } = W,
    e = LIFT[detail],
    t = 0.025,
    step = detail === 3 ? 1.35 : 5.4;
  const clear = (a, b, c, d) => !holes.some(([p, q, r, s]) => a < q && b > p && c < s && d > r);
  for (let y = y1 - step; y > y0 + 0.3; y -= step) {
    let u = ua;
    const cut = holes.filter(([, , r, s]) => y + t > r && y - t < s).sort((p, q) => p[0] - q[0]);
    for (const [p, q] of cut) {
      if (p - u > 0.05) flat(out, 'granite', F, u, p, y - t, y + t, e, JOINT);
      u = Math.max(u, q);
    }
    if (ub - u > 0.05) flat(out, 'granite', F, u, ub, y - t, y + t, e, JOINT);
  }
  if (detail < 3) return;
  const n = Math.round((ub - ua) / 1.82);
  for (const k of range(n - 1)) {
    const u = ua + ((ub - ua) * (k + 1)) / n;
    let y = Math.max(y0, 0);
    const cut = holes.filter(([p, q]) => u + t > p && u - t < q).sort((p, q) => p[2] - q[2]);
    for (const [, , r, s] of cut) {
      if (r - y > 0.05) flat(out, 'granite', F, u - t, u + t, y, r, e, JOINT);
      y = Math.max(y, s);
    }
    if (y1 - y > 0.05 && clear(u, u, y, y1)) flat(out, 'granite', F, u - t, u + t, y, y1, e, JOINT);
  }
}

/** Openings of a list of rows as rectangles, for joints(). */
const rects = (W, rows, half = OPEN) => rows.flatMap(([c, d, cells]) => cells.map(([i, j]) => [W.at(i) - half, W.at(j) + half, c, d]));
function stone(out, detail, W, ua, ub, y0, y1, rows = [], half = OPEN) {
  panel(out, detail, W, ua, ub, y0, y1, detail ? rows : [], { stone: true, half });
  joints(out, detail, W, ua, ub, y0, y1, rects(W, rows, half));
}

// ---------------------------------------------------------------- the three slabs
/** Heights of the storeys in the granite: 5.4 m apart. */
const STOREYS = range(7).map((k) => 37.9 - 5.42 * k);
const small = (list) => list.map((y) => [y - 0.2, y + 0.2]);

function lowSlab(out, detail) {
  const W = faces.baseFront;
  const bands = [1, 2, 3, 4, 5].map((k) => W.pairs[k]);
  const rows = [
    [37.05, 38.2, bands.map(([i, j]) => [i, j, 'strip'])],
    [28.2, 34.4, bands.map(([i, j]) => [i, j, 'big'])],
    [21.5, 22.7, bands.map(([i, j]) => [i, j, 'strip'])],
    [16.4, 17.6, bands.map(([i, j]) => [i, j, 'strip'])],
    [0.4, 12.4, bands.map(([i, j]) => [i, j, 'big'])],
  ];
  // The bay on the left has a row of slits of its own, so it is a panel of its own.
  const u1 = W.at(1) + BAY / 2;
  stone(out, detail, W, 0, u1, FOOT, STONE, small(STOREYS).map(([c, d]) => [c, d, [[0, 0, 'open']]]));
  if (detail === 0) {
    stone(out, 0, W, u1, W.L, FOOT, STONE);
    for (const [c, d] of rows) flat(out, 'glass', W.F, W.at(2) - OPEN, W.at(11) + OPEN, c, d, LIFT[0], mix(GRANITE, BIG, 0.75));
  } else stone(out, detail, W, u1, W.L, FOOT, STONE, rows);
  panel(out, detail, W, 0, W.L, STONE, base.top, [[...LOW, braced(14)]]);
  if (detail) {
    // Six piers stand before the glass hall, cut off at a slant on top.
    for (const k of range(6)) {
      const u = (k ? W.at(2 * k + 1) : W.at(1)) + BAY / 2,
        w = 0.55,
        d = 1.5,
        F = W.F;
      const f = (a, y, q) => F.P(u + a, y, q);
      quad4(out, 'granite', f(-w, FOOT, d), f(w, FOOT, d), f(w, 12.5, d), f(-w, 12.5, d), GRANITE);
      quad4(out, 'granite', f(-w, 12.5, d), f(w, 12.5, d), f(w, 13.5, 0), f(-w, 13.5, 0), mix(GRANITE, SPAN, 0.5));
      for (const s of [-1, 1]) {
        const p = [f(s * w, FOOT, 0), f(s * w, FOOT, d), f(s * w, 12.5, d), f(s * w, 13.5, 0)];
        fan(out, 'granite', s > 0 ? [p[1], p[0], p[3], p[2]] : p, GRANITE2);
      }
    }
  }
  const R = faces.baseRight;
  stone(out, detail, R, 0, R.L, PODIUM - 1.2, STONE);
  panel(out, detail, R, 0, R.L, STONE, base.top, [[...LOW, braced(2)]]);
  const S = faces.baseLeft;
  stone(out, detail, S, 0, S.L, FOOT, STONE, small(STOREYS).map(([c, d]) => [c, d, [[1, 1, 'open']]]));
  panel(out, detail, S, 0, S.L, STONE, base.top, [[...LOW, braced(2, [0, 1])]]);
  const Q = faces.baseBack;
  stone(out, detail, Q, 0, Q.L, FOOT, STONE);
  panel(out, detail, Q, 0, Q.L, STONE, base.top);
}

function officeSlab(out, detail) {
  const W = faces.midFront,
    cut = base.x1 - mid.x0;
  panel(out, detail, W, 0, W.L, base.top - 1.2, mid.top, rowsOf.office(W));
  stone(out, detail, W, cut, W.L, PODIUM - 1.2, STONE);
  panel(out, detail, W, cut, W.L, STONE, base.top - 1.2, [[...LOW, braced(14)]]);
  const R = faces.midRight;
  stone(out, detail, R, 0, R.L, PODIUM - 1.2, STONE, [[37.3, 38.5, [[0, 1, 'strip']]]]);
  panel(out, detail, R, 0, R.L, STONE, mid.top, rowsOf.office(R));
  const S = faces.midLeft;
  stone(out, detail, S, 0, S.L, FOOT, STONE, STOREYS.map((y) => [y - 0.6, y + 0.6, [[0, 3, 'strip']]]));
  panel(out, detail, S, 0, S.L, STONE, mid.top, rowsOf.office(S));
  const Q = faces.midBack;
  stone(out, detail, Q, 0, Q.L, FOOT, STONE);
  panel(out, detail, Q, 0, Q.L, STONE, mid.top, rowsOf.office(Q));
}

/** The hotel's rooms on the long sides: a shallow recess with a balcony ledge a floor and blue uprights. */
function rooms(out, detail, W, windowIn) {
  const { F } = W,
    [y0, y1] = GRID,
    a = W.at(1) - BAY / 2 - 0.35,
    b = W.at(12) + BAY / 2 + 0.35;
  if (detail === 0) {
    flat(out, 'clad', F, a, b, y0, y1, LIFT[0], mix(RECESS, DIVIDER, 0.35));
    for (const k of range(11)) flat(out, 'clad', F, a, b, y0 + 2 * ROOM * k, y0 + 2 * ROOM * k + 1.2, 2 * LIFT[0], LEDGE);
    return;
  }
  const deep = detail === 1 ? 0 : 1.1;
  flat(out, 'clad', F, a, b, y0, y1, -deep, detail === 1 ? mix(RECESS, HOLE, 0.2) : RECESS);
  if (deep) {
    quad4(out, 'clad', F.P(a, y0, 0), F.P(b, y0, 0), F.P(b, y0, -deep), F.P(a, y0, -deep), LEDGE);
    quad4(out, 'clad', F.P(a, y1, -deep), F.P(b, y1, -deep), F.P(b, y1, 0), F.P(a, y1, 0), PIER);
    quad4(out, 'clad', F.P(a, y0, 0), F.P(a, y0, -deep), F.P(a, y1, -deep), F.P(a, y1, 0), PIER);
    quad4(out, 'clad', F.P(b, y0, -deep), F.P(b, y0, 0), F.P(b, y1, 0), F.P(b, y1, -deep), PIER);
  }
  for (const k of range(ROOMS)) {
    const y = y0 + ROOM * k;
    if (detail === 1) flat(out, 'clad', F, a, b, y, y + 0.75, 0.1, LEDGE);
    else fbox(out, 'clad', F, a, b, y, y + 0.28, -deep, -0.12, LEDGE, { bottom: true });
    for (const i of range(12)) {
      const u = W.at(i + 1);
      if (detail > 1 && windowIn(i)) flat(out, 'glass', F, u - 0.62, u + 0.62, y + 1.15, y + 2.35, -deep + (deep ? 0.03 : 0.1), scatter(i + W.id, k) > 0.72 && k < ROOMS - 1 ? GLASS2 : mix(GLASS, HOLE, 0.55));
      if (detail === 3) fbox(out, 'clad', F, u - OPEN - 0.05, u + OPEN + 0.05, y + 0.28, y + 0.85, -0.3, -0.16, SPAN);
      else if (detail === 2) flat(out, 'clad', F, u - OPEN, u + OPEN, y + 0.28, y + 0.85, -0.2, SPAN);
    }
  }
  for (const i of range(13)) {
    const u = W.at(i) + BAY / 2,
      w = i === 0 || i === 12 ? 0.35 : 0.6;
    if (detail === 1) flat(out, 'trim', F, u - w, u + w, y0, y1, 0.2, DIVIDER);
    else {
      fbox(out, 'trim', F, u - w, u + w, y0, y1, -deep, -0.35, DIVIDER);
      if (detail === 3) for (const s of [-w, w]) fbox(out, 'clad', F, u + s - 0.07, u + s + 0.07, y0, y1, -0.4, -0.05, LEDGE);
    }
  }
}

function hotelSlab(out, detail) {
  // Low parts beside and behind the other two.
  const W = faces.tallFront,
    cut = mid.x1 - tall.x0;
  stone(out, detail, W, cut, W.L, PODIUM - 1.2, STONE);
  panel(out, detail, W, cut, W.L, STONE, mid.top - 1.2, rowsOf.office(W));
  const R = faces.tallRight,
    S = faces.tallLeft,
    B = faces.tallBack;
  stone(out, detail, R, 0, R.L, PODIUM - 1.2, STONE, [[37.3, 38.5, [[0, 1, 'strip'], [2, 3, 'strip']]]]);
  panel(out, detail, R, 0, R.L, STONE, HIGH[1] + 1.2, rowsOf.office(R, [2]));
  stone(out, detail, S, 0, S.L, FOOT, STONE, STOREYS.map((y) => [y - 0.6, y + 0.6, [[0, 1, 'strip'], [2, 2, 'strip'], [3, 3, 'strip']]]));
  panel(out, detail, S, 0, S.L, STONE, HIGH[1] + 1.2, rowsOf.office(S, [2]));
  const shut = [1, 2, 3, 4, 9, 10, 11, 12];
  stone(out, detail, B, 0, B.L, FOOT, STONE, STOREYS.slice(0, 5).map((y) => [y - 0.95, y + 0.95, [[0, 0, 'open'], [2, 2, 'strip'], [3, 3, 'strip'], ...[4, 5, 6, 7, 8].map((i) => [i, i, 'shut']), [10, 10, 'strip'], [11, 11, 'strip'], [13, 13, 'open']]]));
  panel(out, detail, B, 0, B.L, STONE, HIGH[1] + 1.2, rowsOf.office(B, shut));

  // The long sides from the hotel up.
  const pairsRow = (V) => V.pairs.map(([i, j]) => [i, j, 'strip']);
  const upper = (V, front) => {
    const lo = front ? mid.top - 1.2 : HIGH[1] + 1.2,
      left = V.at(0) + BAY / 2 - 0.35,
      right = V.at(13) - BAY / 2 + 0.35;
    panel(out, detail, V, 0, left, lo, GRID[1], rowsOf.rooms([0]));
    panel(out, detail, V, right, V.L, lo, GRID[1], rowsOf.rooms([13]));
    if (GRID[0] - lo > 0.01) panel(out, detail, V, left, right, lo, GRID[0]);
    rooms(out, detail, V, front ? (i) => i % 2 === 0 : (i) => i !== 4 && i !== 9);
    const all = range(14);
    const rows = [
      [...SQUARE, all.map((i) => [i, i, !front && [1, 2, 3, 4, 9, 10, 11, 12].includes(i) ? 'shut' : 'open'])],
      ...BANDS.map((y) => [y - 0.55, y + 0.55, [[0, 13, 'strip']]]),
      [...TALLSLOT, all.map((i) => [i, i, 'open'])],
    ];
    panel(out, detail, V, 0, V.L, GRID[1], 236, rows);
    // The crest: full height to the cut, then the slope and the low flat roof.
    const X = (x) => (front ? x - tall.x0 : tall.x1 - x),
      [c0, c1] = CUT,
      inner = X(c0);
    const crest = [[...SMALL, all.filter((i) => (front ? i < 11 : i > 2)).map((i) => [i, i, 'open'])]];
    if (front && detail) crest.push([236.6, 240.7, [3, 4, 5, 6].map((i) => [i, i, 'open'])]);
    panel(out, detail, V, front ? 0 : inner, front ? inner : V.L, 236, CREST, crest);
    const poly = [[c0, 236], [tall.x1, 236], [tall.x1, NOTCH], [c1, NOTCH], [c0, CREST]].map(([x, y]) => V.F.P(X(x), y, 0));
    fan(out, 'clad', front ? poly : poly.reverse(), detail ? PIER : mix(PIER, SPAN, 0.55));
    if (!detail) return;
    const e = LIFT[detail];
    for (const i of all) {
      const u = V.at(i),
        x = front ? tall.x0 + u : tall.x1 - u,
        roof = (q) => (q < c0 ? CREST : q > c1 ? NOTCH : CREST + ((NOTCH - CREST) * (q - c0)) / (c1 - c0));
      if (x > c0) {
        const [p, q] = [u - OPEN, u + OPEN],
          h = [p, q].map((v) => roof(front ? tall.x0 + v : tall.x1 - v) - 0.4);
        quad4(out, 'clad', V.F.P(p, 236, e), V.F.P(q, 236, e), V.F.P(q, h[1], e), V.F.P(p, h[0], e), SPAN);
      }
      // Pairs of round vents over the tall slots.
      if (detail === 3 && !(front && i > 2 && i < 7)) for (const s of [-0.42, 0.42]) flat(out, 'dark', V.F, u + s - 0.17, u + s + 0.17, 237.4, 237.75, 2 * e, HOLE);
    }
  };
  upper(W, true);
  upper(B, false);

  // The narrow ends: rooms left and right of a dark strip of glass.
  for (const V of [R, S]) {
    const lo = HIGH[1] + 1.2,
      a = V.at(2) - BAY / 2,
      b = V.at(2) + BAY / 2,
      top = V === R ? NOTCH : CREST;
    panel(out, detail, V, 0, a, lo, GRID[1], rowsOf.rooms([0, 1]));
    panel(out, detail, V, b, V.L, lo, GRID[1], rowsOf.rooms([3, 4]));
    panel(out, detail, V, a, b, lo, GRID[1], [[125.6, 204.1, [[2, 2, 'tube']]]]);
    const sides = [...BANDS.map((y) => [y - 0.55, y + 0.55]), SQUARE, TALLSLOT];
    for (const [p, q, bays] of [[0, a, [0, 1]], [b, V.L, [3, 4]]]) {
      panel(out, detail, V, p, q, GRID[1], 236, sides.map(([c, d], k) => [c, d, k < 3 ? [[bays[0], bays[1], 'strip']] : bays.map((i) => [i, i, 'open'])]));
    }
    panel(out, detail, V, a, b, GRID[1], 236, [[...SQUARE, [[2, 2, 'shut']]], [214, 226.2, [[2, 2, 'tube']]], [...TALLSLOT, [[2, 2, 'open']]]]);
    panel(out, detail, V, 0, V.L, 236, top, V === S ? [[...SMALL, [[0, 0, 'open'], [4, 4, 'open']]]] : []);
  }
}

// ---------------------------------------------------------------- roofs
/** A flat roof sunk behind a parapet along the walls given by their ends. */
function flatRoof(out, detail, ring, y, edges, drop = 1) {
  const sunk = detail > 1 ? drop : 0;
  extrude(out, 'deck', ring, y - sunk - 0.02, y - sunk, detail ? ROOF : mix(ROOF, SPAN, 0.3));
  if (sunk) for (const [a, b] of edges) fbox(out, 'clad', wallFace(a, b), 0, wallFace(a, b).length, y - sunk, y, -0.45, 0, y < 40 ? GRANITE : PIER);
}

function roofs(out, detail) {
  const { x0, x1, front, back, top } = base;
  flatRoof(out, detail, [[x0, back], [x0, front], [x1, front], [x1, mid.front], [mid.x0, mid.front], [mid.x0, back]], top, [[[x0, front], [x1, front]], [[x1, front], [x1, mid.front]], [[x0, back], [x0, front]], [[mid.x0, back], [x0, back]]]);
  flatRoof(out, detail, [[mid.x0, mid.back], [mid.x0, mid.front], [mid.x1, mid.front], [mid.x1, tall.front], [tall.x0, tall.front], [tall.x0, mid.back]], mid.top, [[[mid.x0, mid.front], [mid.x1, mid.front]], [[mid.x1, mid.front], [mid.x1, tall.front]], [[mid.x0, mid.back], [mid.x0, mid.front]], [[tall.x0, mid.back], [mid.x0, mid.back]]]);
  if (detail) {
    // Plant and window cleaning gear near the edges.
    abox(out, 'trim', [-21.5, base.top - 1, 21], [-17.6, base.top + 1.7, 24.4], PLANT, { bottom: false });
    abox(out, 'trim', [-9, base.top - 1, 22], [-4, base.top + 0.8, 24], PLANT, { bottom: false });
    abox(out, 'trim', [-16.6, mid.top - 1, 11.5], [-13.4, mid.top + 1.4, 14.4], PLANT, { bottom: false });
  }
  // The low roof at the notch and the slope up to the crest.
  const [c0, c1] = CUT,
    zf = tall.front,
    zb = tall.back;
  quad4(out, 'deck', [c1, NOTCH, zf], [tall.x1, NOTCH, zf], [tall.x1, NOTCH, zb], [c1, NOTCH, zb], ROOF);
  quad4(out, 'clad', [c0, CREST, zf], [c1, NOTCH, zf], [c1, NOTCH, zb], [c0, CREST, zb], mix(PIER, SPAN, 0.5));
  if (detail > 1) abox(out, 'trim', [38.6, NOTCH, -6], [41, NOTCH + 2, -3.4], PLANT, { bottom: false });
  hood(out, detail);
}

/** The hood: a pale rim with a blue edge over soffits that slant back to the walls, ribs under the deep rear side. */
function hood(out, detail) {
  const lo = { x0: tall.x0, x1: CUT[0], z0: tall.back, z1: tall.front, y: CREST - 1.2 },
    up = { x0: -13.6, x1: 36.2, z0: tall.back - 3.6, z1: tall.front + 1.5 },
    y0 = 254.2,
    y1 = 255.7;
  const at = (r, x, z, y) => [r[x], y, r[z]];
  // Soffits: front, left, back.
  quad4(out, 'trim', at(lo, 'x0', 'z1', CREST), at(lo, 'x1', 'z1', CREST), at(up, 'x1', 'z1', y0), at(up, 'x0', 'z1', y0), SOFFIT);
  quad4(out, 'trim', at(lo, 'x0', 'z0', CREST), at(lo, 'x0', 'z1', CREST), at(up, 'x0', 'z1', y0), at(up, 'x0', 'z0', y0), SOFFIT);
  quad4(out, 'trim', at(lo, 'x1', 'z0', lo.y), at(lo, 'x0', 'z0', lo.y), at(up, 'x0', 'z0', y0), at(up, 'x1', 'z0', y0), mix(SOFFIT, HOLE, 0.35));
  tri(out, 'trim', at(lo, 'x0', 'z0', lo.y), at(lo, 'x0', 'z0', CREST), at(up, 'x0', 'z0', y0), SOFFIT);
  // The right end hangs over the slope: a wedge that comes down to meet it.
  const t = 0.46,
    foot = [CUT[0] + (CUT[1] - CUT[0]) * t, CREST + (NOTCH - CREST) * t];
  const p = (x, y, z) => [x, y, z];
  tri(out, 'trim', p(CUT[0], CREST, lo.z1), p(foot[0], foot[1], lo.z1), p(up.x1, y0, up.z1), BLUE);
  quad4(out, 'trim', p(foot[0], foot[1], lo.z1), p(foot[0], foot[1], lo.z0), p(up.x1, y0, up.z0), p(up.x1, y0, up.z1), mix(SOFFIT, HOLE, 0.3));
  fan(out, 'trim', [p(foot[0], foot[1], lo.z0), p(CUT[0], lo.y, lo.z0), p(up.x1, y0, up.z0)], mix(SOFFIT, HOLE, 0.35));
  // Rim and blue edge.
  const ring = [[up.x0, up.z0], [up.x0, up.z1], [up.x1, up.z1], [up.x1, up.z0]];
  extrude(out, 'trim', ring, y0, y1, HOOD, { top: false });
  const o = 0.12,
    edge = [[up.x0 - o, up.z0 - o], [up.x0 - o, up.z1 + o], [up.x1 + o, up.z1 + o], [up.x1 + o, up.z0 - o]];
  extrude(out, 'trim', edge, y1, TOP, RIB, { bottom: true, topSlot: 'deck', topColor: ROOF });
  if (detail < 2) return;
  const n = 10;
  for (const k of range(n)) {
    const x = tall.x0 + 2 + (k * (CUT[0] - tall.x0 - 3)) / (n - 1),
      w = 0.18,
      zi = tall.back - 0.02,
      zo = up.z0 + 0.35;
    // Ribs from the wall out to the rim.
    const A = [250.1, zi],
      Z = [y0 + 0.05, zo],
      up2 = [lo.y + 0.05, zi];
    for (const s of [-1, 1]) {
      const q = [p(x + s * w, A[0], A[1]), p(x + s * w, Z[0], Z[1]), p(x + s * w, up2[0], up2[1])];
      tri(out, 'trim', ...(s > 0 ? [q[0], q[1], q[2]] : [q[0], q[2], q[1]]), RIB);
    }
    quad4(out, 'trim', p(x + w, A[0], A[1]), p(x - w, A[0], A[1]), p(x - w, Z[0], Z[1]), p(x + w, Z[0], Z[1]), RIB);
  }
}

// ---------------------------------------------------------------- the podium
const BALCONY = [27.3, 22.1, 16.8, 11.6];
const P = { left: 44.6, step: 52, bay: 66.4, right: 72, back: -17.7 };

/** A balcony with a curved blue parapet: `arc` from left to right as seen from outside, `rear` the wall line behind it. */
function balcony(out, detail, arc, rear, y1) {
  const y0 = y1 - 1.7,
    ring = [...arc, rear[1], rear[0]];
  extrude(out, 'trim', ring, y0, y1 - (detail > 1 ? 1 : 0), BLUE, { bottom: true, topSlot: 'deck', topColor: detail > 1 ? ROOF : BLUE });
  if (detail < 2) return;
  for (const k of range(arc.length - 1)) {
    const F = wallFace(arc[k], arc[k + 1]);
    fbox(out, 'trim', F, 0, F.length, y1 - 1, y1, -0.16, 0, BLUE);
    if (detail === 3) {
      const n = Math.max(1, Math.round(F.length / 1.3));
      for (const j of range(n)) flat(out, 'trim', F, (F.length * j) / n - 0.02, (F.length * j) / n + 0.02, y0, y1, 0.02, mix(BLUE, HOLE, 0.45));
      fbox(out, 'trim', F, 0, F.length, y1 + 0.18, y1 + 0.24, -0.1, -0.04, STEEL, { bottom: true });
      fbox(out, 'trim', F, 0, 0.05, y1, y1 + 0.2, -0.1, -0.04, STEEL);
    }
  }
}
const bow = (a, b, rise, n) => {
  // Points of a shallow arc from a to b, bulging to the right of the way from a to b seen from above.
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]],
    l = Math.hypot(dx, dz);
  return range(n + 1).map((k) => {
    const t = k / n,
      h = rise * 4 * t * (1 - t);
    return [a[0] + dx * t - (dz / l) * h, a[1] + dz * t + (dx / l) * h];
  });
};
/** A plain wall frame without bays. */
const plain = (a, b, id) => ({ F: wallFace(a, b), L: Math.hypot(b[0] - a[0], b[1] - a[1]), n: 0, id, pairs: [], at: () => 0 });

/** Wall [0, L] x [y0, y1] with rectangular holes that do not overlap in height bands. */
function pierced(out, detail, W, y0, y1, holes) {
  const F = W.F,
    cuts = [...new Set([y0, y1, ...holes.flatMap(([, , c, d]) => [c, d])])].filter((y) => y >= y0 && y <= y1).sort((a, b) => a - b);
  for (const k of range(cuts.length - 1)) {
    const [c, d] = [cuts[k], cuts[k + 1]];
    let u = 0;
    for (const [a, b] of holes.filter((h) => h[2] < d - 0.001 && h[3] > c + 0.001).sort((p, q) => p[0] - q[0])) {
      if (a - u > 0.001) flat(out, 'granite', F, u, a, c, d, 0, GRANITE);
      u = b;
    }
    if (W.L - u > 0.001) flat(out, 'granite', F, u, W.L, c, d, 0, GRANITE);
  }
  joints(out, detail, W, 0, W.L, y0, y1, holes);
}
/** Four sides and the back of a deep recess. */
function recess(out, F, [a, b, c, d], deep, side, back, backSlot = 'granite') {
  quad4(out, 'granite', F.P(a, c, 0), F.P(b, c, 0), F.P(b, c, -deep), F.P(a, c, -deep), mix(side, HOLE, 0.2));
  quad4(out, 'granite', F.P(a, d, -deep), F.P(b, d, -deep), F.P(b, d, 0), F.P(a, d, 0), mix(side, HOLE, 0.45));
  quad4(out, 'granite', F.P(a, c, 0), F.P(a, c, -deep), F.P(a, d, -deep), F.P(a, d, 0), side);
  quad4(out, 'granite', F.P(b, c, -deep), F.P(b, c, 0), F.P(b, d, 0), F.P(b, d, -deep), side);
  flat(out, backSlot, F, a, b, c, d, -deep, back);
}

function podium(out, detail) {
  const A = plain([base.x1, base.front], [P.left, 25.75], 21),
    B = plain([P.left, 24.95], [P.step, 24.6], 22),
    C = plain([P.step, 23.9], [P.right, 23.4], 23),
    D = plain([P.right, 23.4], [P.right, P.back], 24),
    E = plain([P.right, P.back], [tall.x1, P.back], 25),
    n = [3, 5, 8, 14][detail];
  pierced(out, detail, A, FOOT, PODIUM, []);
  pierced(out, detail, plain([P.left, 25.75], [P.left, 24.95], 26), FOOT, PODIUM, []);
  pierced(out, detail, B, FOOT, PODIUM, []);
  pierced(out, detail, plain([P.step, 24.6], [P.step, 23.9], 27), FOOT, PODIUM, []);
  const u = (x) => ((x - P.step) / (P.right - P.step)) * C.L;
  const bay = [0, u(P.bay), 9.2, 28.4],
    door = [u(54.4), u(69.3), FOOT + 1.5, 8];
  pierced(out, detail, C, FOOT, PODIUM, detail ? [bay, door] : []);
  const zAt = (z) => 23.4 - z;
  const slots = [[zAt(14.6), zAt(13.1), 11.9, 28.5], [zAt(-8), zAt(-9.5), 11.9, 28.5]],
    hall = [zAt(13), zAt(-8), 0, 7.6];
  pierced(out, detail, D, FOOT, PODIUM, detail ? [...slots, hall] : []);
  pierced(out, detail, E, FOOT, PODIUM, []);
  if (detail) {
    recess(out, C.F, bay, 1.7, GRANITE2, mix(GRANITE, JOINT, 0.25));
    recess(out, C.F, door, 6, GRANITE2, mix(BIG, HOLE, 0.6), 'glass');
    for (const s of slots) recess(out, D.F, s, 1.1, GRANITE2, HOLE, 'dark');
    recess(out, D.F, hall, 3.5, GRANITE2, mix(BIG, HOLE, 0.55), 'glass');
    if (detail > 1) for (const [F, [a, b, c, d], deep] of [[C.F, door, 6], [D.F, hall, 3.5]]) {
      const k = Math.round((b - a) / (detail === 3 ? 1.9 : 3.8));
      for (const j of range(k + 1)) fbox(out, 'trim', F, a + ((b - a) * j) / k - 0.05, a + ((b - a) * j) / k + 0.05, c, d, -deep, -deep + 0.12, STEEL);
      for (const y of [2.6, 5.2]) fbox(out, 'trim', F, a, b, y - 0.05, y + 0.05, -deep, -deep + 0.1, STEEL, { bottom: true });
    }
    if (detail === 3) for (const y of STOREYS.slice(1, 6)) flat(out, 'dark', E.F, 4, 5.9, y - 0.2, y + 0.2, LIFT[3], HOLE);
  }
  // Four balconies on the corner bay, the upper storey glazed, and four on the side.
  const front = bow([45.9, 24.85], [P.bay, 24.9], 1.75, n),
    rear = [[45.9, 24.6], [P.bay, 23.5]],
    side = bow([72, 16.3], [72, -10.9], 1.6, n);
  for (const y of BALCONY) balcony(out, detail, front, [rear[0], rear[1]], y);
  for (const y of BALCONY.map((v) => v + 0.5)) balcony(out, detail, side, [[71.95, 16.3], [71.95, -10.9]], y);
  if (detail) {
    const from = detail === 1 ? 1 : detail === 2 ? 2 : 3;
    for (const k of range(n - from)) {
      const F0 = wallFace(front[k + from], front[k + from + 1]);
      flat(out, 'glass', F0, 0, F0.length, BALCONY[1] - 0.2, BALCONY[0] - 1.6, -0.6, mix(BIG, PALE, 0.25));
      if (detail > 1) fbox(out, 'trim', F0, -0.05, 0.05, BALCONY[1] - 0.2, BALCONY[0] - 1.6, -0.6, -0.5, STEEL);
    }
    const F1 = wallFace([front[from][0], 23.6], [front[from][0], front[from][1] - 0.6]);
    flat(out, 'glass', F1, 0, F1.length, BALCONY[1] - 0.2, BALCONY[0] - 1.6, 0, mix(BIG, PALE, 0.15));
    const F2 = wallFace([P.bay - 0.02, front[n][1] - 0.6], [P.bay - 0.02, 23.4]);
    flat(out, 'glass', F2, 0, F2.length, BALCONY[1] - 0.2, BALCONY[0] - 1.6, 0, mix(BIG, PALE, 0.15));
  }
  // Roof behind a parapet.
  const ring = [[base.x1, base.front], [P.left, 25.75], [P.left, 24.95], [P.step, 24.6], [P.step, 23.9], [P.right, 23.4], [P.right, P.back], [tall.x1, P.back], [tall.x1, tall.front], [mid.x1, tall.front], [mid.x1, mid.front], [base.x1, mid.front]];
  flatRoof(out, detail, ring, PODIUM, range(7).map((k) => [ring[k], ring[k + 1]]), 0.9);
}

// ---------------------------------------------------------------- the low wing of the hotel entrance
function wing(out, detail) {
  if (!detail) {
    abox(out, 'granite', [-25.2, FOOT, -17.7], [tall.x0, 4.9, 5], GRANITE, { bottom: false });
    return;
  }
  const W = plain([-25.2, -17.7], [-25.2, 5], 31),
    N = plain([tall.x0, -17.7], [-25.2, -17.7], 32),
    S = plain([-25.2, 5], [mid.x0, 5], 33);
  pierced(out, detail, W, FOOT, 4.9, []);
  pierced(out, detail, N, FOOT, 4.9, []);
  pierced(out, detail, S, FOOT, 4.9, []);
  flatRoof(out, detail, [[-25.2, -17.7], [-25.2, 5], [mid.x0, 5], [mid.x0, mid.back], [tall.x0, mid.back], [tall.x0, -17.7]], 4.9, [[[-25.2, -17.7], [-25.2, 5]], [[tall.x0, -17.7], [-25.2, -17.7]], [[-25.2, 5], [mid.x0, 5]]], 0.6);
  // The drive under a flat canopy between the wing and the low slab.
  abox(out, 'granite', [-25.2, 3.6, 4.9], [mid.x0 + 0.05, 4.6, base.back + 0.05], GRANITE, { bottom: true });
  flat(out, 'glass', wallFace([mid.x0 - 0.12, 5], [mid.x0 - 0.12, base.back]), 0, base.back - 5, 0, 3.6, 0, mix(BIG, HOLE, 0.5));
  for (const z of [6.2, 10, 13.8]) tower(out, 'granite', [-24.3, z], 0.4, detail === 3 ? 12 : 6, FOOT, 3.65, SPAN, { top: false });
  if (detail < 2) return;
  fbox(out, 'trim', W.F, 9.8, 17, 3.2, 3.95, 0, 0.08, SPAN);
  // A small domed pavilion on the roof of the wing.
  const c = [-21.4, -6.6],
    y = 4.3;
  tower(out, 'deck', c, 2.1, 12, y, y + 0.3, SPAN);
  for (const k of range(6)) {
    const a = (k / 6) * 2 * Math.PI + 0.3;
    tower(out, 'clad', [c[0] + 1.6 * Math.cos(a), c[1] + 1.6 * Math.sin(a)], 0.15, 8, y + 0.3, y + 3.1, SPAN, { top: false });
  }
  lathe(out, 'clad', c, [[y + 3, 1.95, 1.95], [y + 3.35, 1.95, 1.95], [y + 3.4, 1.7, 1.7], [y + 4.3, 1.45, 1.45], [y + 5, 0.9, 0.9], [y + 5.35, 0.1, 0.1]], detail === 3 ? 16 : 10, SPAN, { capTop: true, capBottom: true });
}

function build(out, detail) {
  lowSlab(out, detail);
  officeSlab(out, detail);
  hotelSlab(out, detail);
  roofs(out, detail);
  podium(out, detail);
  wing(out, detail);
}
const wrap = (detail, maxTriangles) => layered(outward((out) => build(out, detail), { maxTriangles }), { over: ['granite', 'clad', 'glass', 'dark', 'trim', 'deck'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
