/**
 * The Waldorf Astoria New York (Schultze & Weaver, 1931): a whole block between Park and Lexington Avenues, 49th and 50th Streets.
 * Limestone street blocks of twenty and fourteen storeys, low wings between them, and the pale brick tower that steps back to a
 * slab on the 50th Street side and to two copper-capped cupolas 188 m above the street.
 *
 * Frame (footprint.json): +Z faces Park Avenue, +X 49th Street; Y = 0 is 15.8 m above the sea (Park Avenue lies 0.7 m higher,
 * Lexington Avenue 1.4 m lower). The masses are a plan of rectangles with their heights, taken from the city's 3-D building model;
 * every wall between two heights is found from it and divided into window bays. Bays, storeys and entrances follow photographs.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const range = (n) => Array.from({ length: n }, (_, i) => i);
const out3 = (F, k = 1) => [F.normal[0] * k, 0, F.normal[1] * k];
/** A flat patch on a wall. */
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
/** A planar convex polygon turned to look the way `dir` points. */
function face(out, slot, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (p.length === 3) tri(out, slot, ...p, color);
  else if (p.length === 4) quad4(out, slot, ...p, color);
  else fan(out, slot, p, color);
}
/** A box growing out of a wall: front, ends and top, an underside when asked, no back. */
function stud(out, slot, F, a, b, y, Y, d0, d1, color, { bottom = false, top = true, ends = true } = {}) {
  const P = F.P;
  quad4(out, slot, P(a, y, d1), P(b, y, d1), P(b, Y, d1), P(a, Y, d1), color);
  if (ends) {
    quad4(out, slot, P(a, y, d0), P(a, y, d1), P(a, Y, d1), P(a, Y, d0), color);
    quad4(out, slot, P(b, y, d1), P(b, y, d0), P(b, Y, d0), P(b, Y, d1), color);
  }
  if (top) quad4(out, slot, P(a, Y, d1), P(b, Y, d1), P(b, Y, d0), P(a, Y, d0), color);
  if (bottom) quad4(out, slot, P(a, y, d0), P(b, y, d0), P(b, y, d1), P(a, y, d1), color);
}
/** A free-standing box; its underside only when it hangs over something. */
function block(out, slot, x0, z0, x1, z1, y, Y, color, { bottom = false, top = true, topSlot = slot, topColor = color } = {}) {
  const F = facade([x0, z1], [1, 0]);
  stud(out, slot, F, 0, x1 - x0, y, Y, z0 - z1, 0, color, { bottom, top: false });
  quad4(out, slot, [x1, y, z0], [x0, y, z0], [x0, Y, z0], [x1, Y, z0], color);
  if (top) quad4(out, topSlot, [x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0], topColor);
}
/** A horizontal cap over a closed plan ring, with courtyards. */
function cap(out, slot, outer, y, color, { holes = [], down = false } = {}) {
  const inner = holes.map((h) => outwardRing(h).reverse());
  if (!out.addCap(slot, 'palette:#ffffff', outwardRing(outer), inner, () => y, [0, down ? -1 : 1, 0], (p) => p, color))
    throw new Error('cap: triangulation failed');
}
/** Points of an ellipse on a wall, turned so `pane` and `reveal` take it. */
const ring = (u, y, r, h, n) =>
  range(n).map((i) => [u - r * Math.cos((i / n) * 2 * Math.PI), y + h * Math.sin((i / n) * 2 * Math.PI)]);
/** The four walls of a block round [x, z], each with u = 0 at its middle: south (+Z), east, north, west. */
const sides = (x, z, hx, hz = hx) => [facade([x, z + hz], [1, 0]), facade([x + hx, z], [0, -1]), facade([x, z - hz], [-1, 0]), facade([x - hx, z], [0, 1])];
/** A light three-sided bar between two points, open at its hidden ends. */
function strut(out, slot, a, b, w, color) {
  const d = b.map((v, i) => v - a[i]),
    l = Math.hypot(...d),
    t = d.map((v) => v / l);
  const e = Math.abs(t[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0];
  let u = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]];
  const m = Math.hypot(...u);
  u = u.map((v) => v / m);
  const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
  const at = (p, i) => {
    const c = Math.cos((i * 2 * Math.PI) / 3) * w * 0.6,
      s = Math.sin((i * 2 * Math.PI) / 3) * w * 0.6;
    return p.map((q, k) => q + u[k] * c + v[k] * s);
  };
  for (const i of range(3)) quad4(out, slot, at(a, i), at(a, i + 1), at(b, i + 1), at(b, i), color);
}
/** A solid of revolution from [y, radius] pairs. */
const turned = (out, slot, at, layers, n, color, o = {}) =>
  lathe(out, slot, at, layers.map(([y, r]) => [y, r, r]), n, color, { capTop: false, ...o });
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.92 },
  metal: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
  roof: { slot: 'roof', graph: 'gravel', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};

const STONE = rgb('bab2a5'),
  BRICK = rgb('b6ad9e'),
  PALE = rgb('c7bfb2'),
  DUSK = rgb('8f8780');
const GLASS = rgb('4c5c62'),
  DARK = rgb('33383b'),
  LOUVER = rgb('6d6a64'),
  SPAN = rgb('767a80');
const GOLD = rgb('c99a35'),
  BRONZE = rgb('7d6236'),
  LAMP = rgb('e8dfc4');
const COPPER = rgb('79b3a2'),
  COPPER2 = rgb('5f9787');
const DECK = rgb('8f8b84'),
  GREEN = rgb('55683f');

const FOOT = -3,
  PARK = 0.75,
  LEX = -1.45,
  CX = -0.7;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** Plan rectangles [x0, z0, x1, z1, height], later ones laid over earlier ones. */
const MASS = [
  [-31, -62.6, 29.6, 60.6, 23.4],
  // Park Avenue block and its link to the tower
  [-31, 42.7, 29.6, 60.6, 64.8], [-28.4, 45.5, 26.3, 57.9, 71.9], [-23.4, 42.7, 21.4, 45.5, 71.9], [-9.6, 27.9, 7.7, 42.7, 71.9], [-7, 34.8, 6, 45.5, 75.1],
  // Lexington Avenue block and its link
  [-31, -62.6, 29.6, -43.9, 46.6], [-24.4, -59.4, 23.4, -43.9, 71.9], [-18, -59.4, 17.5, -55.4, 56.1], [-9.6, -43.9, 7.7, -29, 71.9], [-9.6, -47.6, 6, -36, 73.9],
  // street edges of the low wings
  [25.7, 27.9, 29.6, 42.7, 19.9], [25.7, -43.9, 29.6, -29, 19.9], [-31, -43.9, -26.9, -29, 19.9],
  // south tower
  [-31, 13.4, -26.9, 27.9, 30.6], [-26.9, 13.4, 25.7, 27.9, 72.4], [25.7, 13.4, 29.6, 27.9, 57.1], [-19, 13.4, 17.9, 27.9, 136.1], [-15.3, 13.4, 10.6, 23.1, 154.8], [-11.7, 23.1, 10.6, 27.9, 154.8], [-8, 27.9, 7, 32, 154.8], [-8, 32, 7, 34.8, 136.1],
  // north tower
  [-31, -29, -26.9, -13.5, 47.2], [-26.9, -29, -23.4, -13.5, 56.4], [-23.4, -29, 23.4, -13.5, 72.4], [23.4, -29, 25.7, -13.5, 57.1], [25.7, -29, 29.6, -13.5, 47.2], [-19, -29, 17.9, -13.5, 136.1], [-15.3, -24.3, 10.6, -13.5, 154.8], [-11.7, -29, 10.6, -24.3, 154.8], [-8, -33, 7, -29, 154.8], [-8, -36, 7, -33, 136.1],
  // court on 49th Street, ballroom wing on 50th Street, slab with its corner towers
  [-4.6, -13.5, 29.6, 13.4, 30.1], [-31, -13.5, -22.7, 13.4, 24.4], [-22.7, -13.5, -4.6, 13.4, 154.8], [-21, -13.5, -6.6, 13.4, 158.1], [-23.4, 13.4, -4.4, 18.7, 161.1], [-23.4, -19.8, -4.4, -13.5, 161.1],
];
const breaks = (i, j) => [...new Set(MASS.flatMap((m) => [m[i], m[j]]))].sort((a, b) => a - b);
const XS = breaks(0, 2),
  ZS = breaks(1, 3);
const HEIGHT = XS.slice(1).map((x, i) => ZS.slice(1).map((z, j) => {
  const [cx, cz] = [(XS[i] + x) / 2, (ZS[j] + z) / 2];
  let h = FOOT;
  for (const [a, b, c, d, y] of MASS) if (cx > a && cx < c && cz > b && cz < d) h = y;
  return h;
}));
const at = (i, j) => HEIGHT[i]?.[j] ?? FOOT;

/** Every wall of the plan: { side, F, half, low, high, mid, plane }. */
const WALLS = (() => {
  const list = [];
  const scan = (lines, steps, get, sides) => {
    for (const [i, plane] of lines.entries()) {
      let run = null;
      for (const j of range(steps.length)) {
        const [a, b] = j + 1 < steps.length ? [get(i - 1, j), get(i, j)] : [0, 0];
        const key = Math.abs(a - b) < 0.05 ? null : [a > b ? 1 : 0, Math.min(a, b), Math.max(a, b)];
        if (run && (!key || key.some((v, k) => v !== run.key[k]))) {
          const [from, to] = [steps[run.from], steps[j]],
            side = sides[run.key[0]],
            mid = (from + to) / 2;
          const origin = side.endsWith('x') ? [plane, mid] : [mid, plane];
          list.push({ side, F: facade(origin, { '+x': [0, -1], '-x': [0, 1], '+z': [1, 0], '-z': [-1, 0] }[side]), half: (to - from) / 2, low: run.key[1], high: run.key[2], mid, plane });
          run = null;
        }
        if (key && !run) run = { key, from: j };
      }
    }
  };
  scan(XS, ZS, (i, j) => at(i, j), ['-x', '+x']);
  scan(ZS, XS, (j, i) => at(i, j), ['-z', '+z']);
  return list;
})();

/** Storeys: the middle of each window row. */
const ROWS = [...range(17).map((k) => 17 + 3.27 * k), ...range(28).map((k) => 72.6 + 3.08 * k)];
const rowsIn = (low, high) => ROWS.filter((y) => y - 1.6 > low && y + 0.85 <= high - 2.6);

/** A column of openings: `cells` [y0, y1, kind], `set` how far its spandrels lie back, `n` lights side by side, `round` head. */
const col = (u, half, cells, o = {}) => ({ u, half, cells, set: 0, n: 1, span: null, ...o });
const windows = (rows) => rows.map((y) => [y - 0.9, y + 0.85, 'glass']);

/** Window bays of a wall. */
function bays({ side, low, high, half, mid }) {
  const rows = rowsIn(low, high),
    L = half * 2,
    round = high > 60;
  const street = low === FOOT;
  if (street && side === '+z') {
    // Park Avenue: seven pairs with metal spandrels, five single bays at each end.
    const list = [];
    for (const i of range(7)) list.push(col((i - 3) * 3.4, 1.2, windows(rows), { n: 2, set: 0.14, span: SPAN, round: true, join: true }));
    for (const s of [-1, 1]) {
      for (const i of [4, 5, 6, 7, 8]) list.push(col(s * (i * 3.4 + (i === 4 ? 0 : 0.15)), 0.72, windows(rows), { round: i > 4 && i < 8 }));
    }
    return list;
  }
  if (street && side === '-z') {
    const list = [],
      base = (u, h) => [[LEX + 0.7, 6.9, 'glass'], [8.9, 10.9, 'glass'], ...(h > 1 ? [[12.6, 16, 'glass']] : [[12.6, 14.6, 'glass']])],
      up = windows(rows.slice(1));
    for (const i of range(3)) list.push(col((i - 1) * 4, 1.25, [[12.4, 16.2, 'grille'], ...up], { n: 2, set: 0.14, span: SPAN }));
    for (const s of [-1, 1]) {
      list.push(col(s * 8, 0.75, up));
      for (const i of [3, 4, 5, 6]) list.push(col(s * i * 4 - s * 0.1, 1.25, [...base(0, 2), ...up], { n: 2, set: 0.14, span: SPAN }));
      list.push(col(s * 27.6, 0.75, [...base(0, 1), ...up]));
    }
    return list;
  }
  if (street) {
    // Side streets: [offsets, half width, tiers below the hotel storeys].
    const g = PARK + ((mid - 60.6) / 123) * 2,
      tall = [g + 3.1, 9.9, 'glass'];
    const far = Math.abs(mid) > 43,
      wing = high < 20 || high === 23.4;
    if (far && mid > 0) {
      const cells = [tall, [12, 14.4, 'vent'], ...windows(rows)];
      return [col(-5.6, 0.78, cells), col(0, 2.6, cells, { n: 3, set: 0.1, round: true }), col(5.6, 0.78, cells)];
    }
    if (far) return [-6.4, -2.15, 2.15, 6.4].map((u) => col(u, Math.abs(u) > 3 ? 0.78 : 1.2, [[g + 0.8, 6.9, 'glass'], [8.9, 10.9, 'glass'], [12.6, 16, 'glass'], ...windows(rows.slice(1))], Math.abs(u) > 3 ? {} : { n: 2, set: 0.14, span: SPAN }));
    if (wing) return [-4.7, 0, 4.7].map((u) => col(u, 1.25, [tall, [15.6, 17.8, 'glass']], { n: 2, set: 0.1 }));
    if (high < 25) return range(7).map((i) => col((i - 3) * 3.75, 1.15, [[g, 4.2, 'dark'], [5, 9.7, 'glass'], [12, 13.8, 'vent'], [16.2, 20.9, 'glass']], { n: 1, set: 0.12, flute: true }));
    if (high === 30.1) return range(7).map((i) => col((i - 3) * 3.75, 0.95, [[g + 0.1, 3.2, 'dark'], [g + 3.6, 9.9, 'glass'], [14, 27, 'glass']], { set: 0.12, flute: true }));
    return [-5.5, -1.9, 1.9, 5.5].map((u) => col(u, 0.75, [tall, ...windows(rows)]));
  }
  if (!rows.length || L < 2.6 || high - low < 6) return [];
  if (side.endsWith('x') && L > 24) return range(7).map((i) => col((i - 3) * 3.84, 1.2, windows(rows), { n: 2, set: 0.12, round: true }));
  if (L < 4.8) return [col(0, 0.72, windows(rows), { round })];
  if (L < 6.6) return [col(0, 1.2, windows(rows), { n: 2, set: 0.12, round })];
  if (L < 9.2) return [-0.23, 0.23].map((k) => col(k * L, 0.72, windows(rows), { round }));
  if (L < 13.5) return [col(-L / 2 + 2, 0.72, windows(rows)), col(0, 1.2, windows(rows), { n: 2, set: 0.12, round }), col(L / 2 - 2, 0.72, windows(rows))];
  const n = Math.max(3, Math.round((L - 5) / 3.9));
  return [...range(n).map((i) => col((i - (n - 1) / 2) * ((L - 7.4) / (n - 1)), 1.15, windows(rows), { n: 2, set: 0.12, round })), ...[-1, 1].map((s) => col(s * (L / 2 - 1.55), 0.7, windows(rows)))].filter((c, i, all) => all.every((o, j) => j >= i || Math.abs(o.u - c.u) > o.half + c.half + 0.35)).sort((a, b) => a.u - b.u);
}

const KIND = { glass: GLASS, dark: DARK, vent: LOUVER, grille: DUSK };

/** One column of a wall between y0 and Y. */
function strip(out, F, c, low, high, stone, detail) {
  const { u, half: h, cells, set, n } = c,
    deep = detail > 2 ? 0.42 : 0.35,
    [a, b] = [u - h, u + h];
  const first = cells[0][0],
    last = cells.at(-1)[1];
  // Dark ground behind all openings, one sheet for each run of a kind.
  let from = 0;
  for (const i of range(cells.length)) {
    if (i + 1 < cells.length && cells[i + 1][2] === cells[i][2]) continue;
    const y = from ? cells[from - 1][1] : first,
      slot = cells[i][2] === 'glass' || cells[i][2] === 'dark' ? 'glass' : 'stone';
    flat(out, slot, F, a, b, y, cells[i][1], -deep, KIND[cells[i][2]]);
    from = i + 1;
  }
  for (const [v, w] of [[a, 1], [b, -1]]) face(out, 'stone', [F.P(v, first, 0), F.P(v, last, 0), F.P(v, last, -deep), F.P(v, first, -deep)], [F.along[0] * w, 0, F.along[1] * w], stone);
  const fill = (y, Y, bottom, top) => {
    const own = bottom && top && c.span && Y - y < 2.2,
      d = bottom && top ? -set : 0;
    const last2 = own && c.join && y > cells.at(-2)[0];
    flat(out, own ? 'metal' : 'stone', F, a, b, y, Y, last2 ? -0.3 : d, own ? (last2 ? DARK : c.span) : d ? mix(stone, DUSK, 0.4) : stone);
    if (detail < 3 && top === bottom) return;
    if (top) quad4(out, 'stone', F.P(a, Y, d), F.P(b, Y, d), F.P(b, Y, -deep), F.P(a, Y, -deep), PALE);
    if (bottom) quad4(out, 'stone', F.P(a, y, -deep), F.P(b, y, -deep), F.P(b, y, d), F.P(a, y, d), stone);
  };
  if (first > low + 0.01) fill(low, first, false, true);
  for (const i of range(cells.length - 1)) fill(cells[i][1], cells[i + 1][0], true, true);
  fill(last, high, true, false);
  for (const i of range(n - 1)) {
    const m = a + ((b - a) * (i + 1)) / n,
      w = 0.13;
    if (detail > 2) stud(out, 'stone', F, m - w, m + w, first, last, -deep, -0.06, stone, { top: false });
    else flat(out, 'stone', F, m - w, m + w, first, last, -0.06, stone);
  }
  if (detail > 2 && c.round) {
    // Round heads of the top row.
    const r = (h - (n - 1) * 0.13) / n;
    for (const i of range(n)) {
      const m = a + ((b - a) * (i + 0.5)) / n;
      for (const s of [-1, 1]) {
        const arc = range(4).map((k) => [m + s * r * Math.cos((k * Math.PI) / 6), last - r + r * Math.sin((k * Math.PI) / 6)]);
        for (const k of range(3)) face(out, 'stone', [F.P(m + s * r, last, -0.1), F.P(...arc[k], -0.1), F.P(...arc[k + 1], -0.1)], out3(F), stone);
      }
    }
  }
}

/** A wall with its bays, piers and battlements. */
function wall(out, w, detail) {
  const { F, half, low, high } = w,
    stone = low === FOOT || high < 75 ? STONE : BRICK;
  const cols = bays(w).filter((c) => c.cells.length).sort((p, q) => p.u - q.u);
  if (detail < 2 || !cols.length) {
    flat(out, 'stone', F, -half, half, low, high, 0, stone);
    for (const c of cols) {
      const [y, Y] = [c.cells[0][0], c.cells.at(-1)[1]];
      if (detail === 0 && (Y - y < 24 || c.n < 2)) continue;
      const share = Math.min(0.85, c.cells.reduce((s, q) => s + q[1] - q[0], 0) / (Y - y) + (c.span ? 0.25 : 0));
      flat(out, 'glass', F, c.u - c.half, c.u + c.half, y, Y, detail ? 0.12 : 0.25, mix(stone, GLASS, share));
    }
    return;
  }
  if (half > 13 && w.side === '-x' && high > 150) for (const c of cols) for (const y of [58.6, 145.6]) stud(out, 'stone', F, c.u - 0.95, c.u + 0.95, y - 0.75, y + 0.15, 0, 0.6, PALE, { bottom: true });
  let from = -half,
    edge = -half;
  const piers = [];
  for (const c of cols) {
    piers.push([edge, c.u - c.half]);
    edge = c.u + c.half;
    if (detail < 3 && c.n < 2 && !c.flute) {
      // From the street, single windows lie flat on the wall.
      for (const [y, Y, kind] of c.cells) flat(out, kind === 'glass' || kind === 'dark' ? 'glass' : 'stone', F, c.u - c.half, edge, y, Y, 0.07, KIND[kind]);
      continue;
    }
    flat(out, 'stone', F, from, c.u - c.half, low, high, 0, stone);
    strip(out, F, c, low, high, stone, detail);
    from = edge;
  }
  flat(out, 'stone', F, from, half, low, high, 0, stone);
  piers.push([edge, half]);
  // Piers rise over the parapet; on the low wings and the ballroom they run down the wall as flutes.
  for (const [i, [a, b]] of piers.entries()) {
    const m = (a + b) / 2,
      e = Math.min((b - a) / 2 - 0.1, 0.62);
    if (e < 0.25 || cols.length < 3) continue;
    const end = i === 0 || i === piers.length - 1,
      flute = cols[0].flute && !end;
    if (detail < 3 && !flute && (end || half < 6)) continue;
    const y = flute ? 11.4 : high - 2.6;
    if (detail > 2 || flute) stud(out, 'stone', F, m - e, m + e, y, high, 0, flute ? 0.3 : 0.14, PALE, { top: false, bottom: detail > 2 });
    stud(out, 'stone', F, m - e, m + e, high - 0.02, high + (end ? 0.5 : 0.9), -0.45, flute ? 0.3 : 0.14, PALE);
    if (detail > 2) quad4(out, 'stone', F.P(m + e, high, -0.45), F.P(m - e, high, -0.45), F.P(m - e, high + (end ? 0.5 : 0.9), -0.45), F.P(m + e, high + (end ? 0.5 : 0.9), -0.45), PALE);
  }
}

/** Flat roofs: equal heights joined into larger rectangles. */
function roofs(out) {
  const done = HEIGHT.map((r) => r.map(() => false));
  for (const i of range(XS.length - 1)) for (const j of range(ZS.length - 1)) {
    const h = at(i, j);
    if (done[i][j] || h === FOOT) continue;
    let J = j;
    while (J + 1 < ZS.length - 1 && at(i, J + 1) === h && !done[i][J + 1]) J++;
    let I = i;
    while (I + 1 < XS.length - 1 && range(J - j + 1).every((k) => at(I + 1, j + k) === h && !done[I + 1][j + k])) I++;
    for (let p = i; p <= I; p++) for (let q = j; q <= J; q++) done[p][q] = true;
    quad4(out, 'roof', [XS[i], h, ZS[J + 1]], [XS[I + 1], h, ZS[J + 1]], [XS[I + 1], h, ZS[j]], [XS[i], h, ZS[j]], DECK);
  }
}

/** A copper cupola over its stone drum. */
function cupola(out, cx, cz, detail) {
  const ring = ([y, a, c]) => [[-a, -c], [-a, c], [-c, a], [c, a], [a, c], [a, -c], [c, -a], [-c, -a]].map(([x, z]) => [cx + x, y, cz + z]);
  const simple = detail < 2;
  loft(out, 'stone', [[154.7, 5.5, 3.2], [170.4, 5.5, 3.2]].map(ring), BRICK, { cap: false });
  const dome = simple ? [[170.4, 5.75, 3.3], [175.4, 4.9, 2.8], [180.4, 2.6, 1.4]] : [[170.4, 5.75, 3.3], [171.2, 5.8, 3.3], [173.2, 5.5, 3.1], [175.4, 4.9, 2.8], [177.8, 3.9, 2.2], [180.2, 2.8, 1.5], [180.6, 2.9, 1.6]];
  loft(out, 'metal', dome.map(ring), COPPER, { cap: false });
  loft(out, 'metal', (simple ? [[180.4, 2.3, 1.2], [186, 2.2, 1.1], [188.3, 0.6, 0.3]] : [[180.6, 2.3, 1.2], [185.4, 2.2, 1.1], [185.5, 2.5, 1.3], [186.2, 2.5, 1.3], [187.3, 1.5, 0.8], [188.4, 0.4, 0.2]]).map(ring), COPPER, { cap: true });
  const four = sides(cx, cz, 5.5);
  for (const F of detail ? four : []) {
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-3.7, -1.15] : [1.15, 3.7];
      stud(out, 'stone', F, a, b, 154.7, simple ? 169.5 : 167.8, 0, 1, BRICK);
      if (!simple) stud(out, 'stone', F, a + 0.35, b - 0.35, 167.8, 170.6, 0, 0.6, PALE);
    }
    if (detail > 0) flat(out, 'glass', F, -1.15, 1.15, 157, 168, 0.12, mix(DARK, COPPER2, 0.35));
    if (detail > 1) {
      for (const u of [-0.42, 0.42]) stud(out, 'metal', F, u - 0.12, u + 0.12, 156, 169.4, 0.12, 0.35, COPPER2);
      flat(out, 'metal', F, -1.15, 1.15, 168, 170.4, 0.2, COPPER2);
    }
  }
  if (simple) return;
  // Buttresses on the diagonals, spiked ribs up the copper.
  for (const i of range(4)) {
    const t = Math.PI / 4 + (i * Math.PI) / 2,
      n = [Math.cos(t), Math.sin(t)],
      F = facade([cx, cz], [n[1], -n[0]]);
    stud(out, 'stone', F, -0.6, 0.6, 154.7, 161.8, 5.9, 8.4, BRICK);
    stud(out, 'stone', F, -0.5, 0.5, 161.7, 166.5, 5.9, 7, PALE);
    if (detail < 3) continue;
    for (const [y, r] of [[170.2, 6.5], [172.2, 6.2], [174.2, 5.7], [176.2, 5], [178.2, 4.1]]) for (const s of [-1, 1]) face(out, 'metal', [F.P(s * 0.1, y, r - 0.7), F.P(s * 0.1, y, r + 0.1), F.P(s * 0.1, y + 2, r + 0.25), F.P(s * 0.1, y + 1.2, r - 0.7)], [F.along[0] * s, 0, F.along[1] * s], COPPER2);
  }
  for (const F of sides(cx, cz, 2.25)) {
    for (const u of detail > 2 ? [-0.55, 0, 0.55] : [0]) flat(out, 'metal', F, u - 0.16, u + 0.16, 181.3, 184.8, 0.08, DARK);
  }
}

/** An eagle bracket with its flagpole. */
function eagle(out, F, u, y, detail) {
  stud(out, 'metal', F, u - 0.55, u + 0.55, y, y + 1.9, 0, 0.6, GOLD, { bottom: true });
  if (detail > 2) {
    stud(out, 'metal', F, u - 0.95, u + 0.95, y + 1.9, y + 2.15, 0, 0.95, GOLD, { bottom: true });
    stud(out, 'metal', F, u - 0.3, u + 0.3, y + 1.1, y + 1.9, 0.6, 1.05, GOLD, { bottom: true });
  }
  strut(out, 'metal', F.P(u, y + 1.6, 0.4), F.P(u, y + 7.6, 4.2), detail > 2 ? 0.14 : 0.2, LAMP);
}

/** Three gilded doorways under a canopy, a framed name panel over them. */
function entrance(out, F, g, pitch, h, top, panel, detail) {
  if (detail < 1) return;
  const wide = pitch + h + 1.6;
  if (detail < 2) {
    for (const i of [-1, 0, 1]) flat(out, 'glass', F, i * pitch - h, i * pitch + h, g, top, 0.12, BRONZE);
    flat(out, 'metal', F, -panel[0], panel[0], panel[1], panel[2], 0.12, mix(GOLD, STONE, 0.5));
    stud(out, 'metal', F, -wide, wide, g + 3.6, g + 4.1, 0, 2.6, BRONZE, { bottom: true });
    return;
  }
  for (const i of [-1, 0, 1]) {
    const u = i * pitch;
    // The splayed frame stands before the wall; the gilt grille lies in it.
    flat(out, 'glass', F, u - h, u + h, g, g + 3, 0.05, DARK);
    flat(out, 'metal', F, u - h, u + h, g + 3, top, 0.05, mix(GOLD, BRONZE, 0.45));
    const f = 0.35;
    stud(out, 'stone', F, u - h - f, u - h, g, top + f, 0, 0.24, PALE);
    stud(out, 'stone', F, u + h, u + h + f, g, top + f, 0, 0.24, PALE);
    stud(out, 'stone', F, u - h, u + h, top, top + f, 0, 0.24, PALE, { bottom: true, ends: false });
    for (const k of [-0.5, 0, 0.5]) stud(out, 'metal', F, u + k * h - 0.07, u + k * h + 0.07, g, g + 3, 0.05, 0.16, BRONZE, { top: false });
    flat(out, 'metal', F, u - h, u + h, g + 2.7, g + 3.1, 0.2, BRONZE);
    if (detail > 2) {
      for (const k of range(3)) flat(out, 'metal', F, u - h + ((k + 0.5) * 2 * h) / 3 - 0.28, u - h + ((k + 0.5) * 2 * h) / 3 + 0.28, g + 4.4, top - 0.3, 0.09, GOLD);
      for (const k of range(3)) flat(out, 'glass', F, u - h, u + h, g + 5 + k * 1.05, g + 5.4 + k * 1.05, 0.11, BRONZE);
    }
    stud(out, 'metal', F, u - pitch / 2 + 0.15, u + pitch / 2 - 0.15, g + 3.6, g + 3.95, 0, 2.9, mix(LAMP, STONE, 0.35), { bottom: true });
    stud(out, 'metal', F, u - pitch / 2 + 0.05, u + pitch / 2 - 0.05, g + 3.95, g + 4.2, 0, 3, BRONZE, { bottom: true });
  }
  const [p, y, Y] = panel;
  flat(out, 'stone', F, -p, p, y, Y, 0.06, PALE);
  for (const [a, b, c, d] of [[-p, p, y, y + 0.14], [-p, p, Y - 0.24, Y]]) stud(out, 'metal', F, a, b, c, d, 0, 0.2, GOLD, { bottom: true });
  for (const s of [-1, 1]) {
    stud(out, 'metal', F, s * p - (s > 0 ? 0.55 : 0), s * p + (s > 0 ? 0 : 0.55), y, Y, 0, 0.26, GOLD);
    if (detail > 2) stud(out, 'metal', F, s * (p - 0.85) - 0.3, s * (p - 0.85) + 0.3, y, y + (Y - y) * 0.6, 0, 0.24, GOLD);
    // Lanterns beside the narrow windows.
    for (const u of [wide + 0.4, wide + 3.4]) {
      stud(out, 'metal', F, s * u - 0.28, s * u + 0.28, g + 3.4, g + 5.7, 0.25, 0.8, LAMP, { bottom: true });
      if (detail > 2) for (const [q, Q] of [[g + 3.1, g + 3.5], [g + 5.6, g + 6.1]]) stud(out, 'metal', F, s * u - 0.34, s * u + 0.34, q, Q, 0, 0.86, BRONZE, { bottom: true });
    }
  }
}

/** Openings of the Park Avenue base, which do not line up with the storeys over them. */
function parkBase(out, F, detail) {
  if (detail < 1) return;
  const d = detail > 1 ? 0.04 : 0.12;
  for (const s of [-1, 1]) for (const [u, h] of [[10.6, 0.55], [15.6, 1.35], [20.9, 1.35], [26.2, 1.35]]) {
    const [a, b, y, Y] = [s * u - h, s * u + h, PARK + 3.2, 9.9];
    flat(out, 'glass', F, a, b, y, Y, d, GLASS);
    flat(out, 'glass', F, s * u - Math.max(h, 1), s * u + Math.max(h, 1), PARK + 0.7, PARK + 2.3, d, DARK);
    if (detail < 2) continue;
    for (const [p, q] of [[a - 0.45, a], [b, b + 0.45]]) stud(out, 'stone', F, p, q, y, Y + 0.45, 0, 0.26, PALE);
    stud(out, 'stone', F, a, b, Y, Y + 0.45, 0, 0.26, PALE, { ends: false, bottom: true });
    stud(out, 'stone', F, a - 0.6, b + 0.6, y - 0.35, y, 0, 0.36, PALE, { bottom: true });
    if (detail > 2 && h > 1) {
      stud(out, 'metal', F, s * u - 0.06, s * u + 0.06, y, Y, d, 0.13, SPAN, { top: false });
      for (const k of [1, 2]) stud(out, 'metal', F, a, b, y + ((Y - y) * k) / 3 - 0.06, y + ((Y - y) * k) / 3 + 0.06, d, 0.12, SPAN, { ends: false, bottom: true });
    }
  }
}

function build(out, detail) {
  for (const w of WALLS) wall(out, w, detail);
  roofs(out);
  cupola(out, -0.6, 21, detail);
  cupola(out, -0.6, -21.4, detail);
  const park = facade([CX, 60.6], [1, 0]),
    lex = facade([CX, -62.6], [-1, 0]);
  parkBase(out, park, detail);
  entrance(out, park, PARK, 5.4, 1.65, 9, [7.4, 10.2, 12.3], detail);
  entrance(out, lex, LEX, 4, 1.25, 6.9, [5, 8.8, 10.8], detail);
  if (detail > 1) {
    for (const s of [-1, 1]) {
      eagle(out, park, s * 10.5, 10.7, detail);
      eagle(out, lex, s * 8, 8.8, detail);
    }
    const g49 = facade([29.6, 0], [0, -1]);
    for (const s of [-1, 1]) eagle(out, g49, s * 13.1, 10.6, detail);
    // Shrubs on the terrace over Park Avenue.
    for (const i of range(9)) {
      const [x, z, r] = [CX + (i - 4) * 6.7, 59.25, 1 + 0.18 * ((i * 7) % 3)];
      block(out, 'metal', x - 0.9, z - 0.5, x + 0.9, z + 0.5, 64.7, 65.5, DUSK);
      turned(out, 'metal', [x, z], [[65.4, 0.5], [66.1, r], [67, r * 0.85], [67.9, 0.05]], detail > 2 ? 7 : 5, GREEN);
    }
  }
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'metal', 'roof', 'glass'] });
export const parts = { walls: (out, d) => WALLS.forEach((w) => wall(out, w, d)), roofs, cupola: (out, d) => cupola(out, -0.6, 21, d) };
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
