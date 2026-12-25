/**
 * National Theater and National Concert Hall, Taipei (1987): two halls in the manner of a Chinese palace, facing each
 * other over Liberty Square. The theater has a hipped roof over a lower roof all round; the concert hall a
 * hip-and-gable roof over a lower one that ends in big gables of its own. Both stand on a white terrace with a
 * balustrade, behind red columns, green beams and a deep belt of brackets.
 *
 * Frame (footprint.json): origin between the halls, +Z along the square to the Chiang Kai-shek Memorial Hall, +X to the
 * concert hall, Y = 0 the square. Each hall has a frame of its own: `a` along its ridge, `b` towards the square.
 * Plans are the mapped eaves; heights, columns and gables were measured in a panorama taken from the square, its
 * camera fitted to the mapped corners. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { extrude, lathe, outwardRing, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.8 },
  wall: { slot: 'wall', graph: 'stone_marble', roughness: 0.75 },
  tile: { slot: 'roof', graph: 'tile_glazed', roughness: 0.45 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2, metallic: 0.1 },
};

const TILE = rgb('d98a35'),
  RIB = rgb('e39a45'),
  RIDGE = rgb('b86f2c'),
  RIDGE2 = rgb('9a5a26'),
  BEAST = rgb('a8622c'),
  RED = rgb('b01f24'),
  FASCIA = rgb('8c1f1e'),
  DOT = rgb('d9c9a8'),
  SOFFIT = rgb('34493f'),
  BRACKET = rgb('4d6b5c'),
  BEAM = rgb('5f8f80'),
  BEAM2 = rgb('3f6a6c'),
  FIELD = rgb('3a80ad'),
  FARFIELD = rgb('9dbacb'),
  GOLD = rgb('d6b04a'),
  GOLD2 = rgb('b98f32'),
  WALL = rgb('cdbfb2'),
  DADO = rgb('c9ad62'),
  UPPER = rgb('8f9a90'),
  WHITE = rgb('dedad3'),
  BASE = rgb('cfcac3'),
  FLOOR = rgb('b3ada5'),
  STEP = rgb('7c7a78'),
  DARK = rgb('23282a'),
  GLASS = rgb('39474a'),
  PALE = rgb('eeeae2'),
  FLAT = rgb('77746e');

const range = (n) => Array.from({ length: n }, (_, i) => i);
const pick = (detail, ...v) => v[detail];
const lerp = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
const same = (p, q) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]) < 0.002;

/** Heights over the square, common to both halls. */
const FLOORY = 5.5,
  HEAD = 13.1,
  BEAMTOP = 15.3,
  EAVE = 18,
  UPEAVE = 26,
  RIDGEY = 43.4;
const INSET = 6.5; // from the lower eave to the ridge over it
const OVER = 7; // from the eave back to the columns

const HALLS = [
  // `bays`: columns of the front over its half width, from the middle; `panels`: the gold panels between them.
  { name: 'theater', x: -110.7, z: 1.9, front: 1, W: 35.5, D: 44, H: 51.8, d: 27.7, stair: 57.3, bays: [0.25, 0.5, 0.75, 1], panels: [0.375, 0.625, 0.86] },
  { name: 'concert', x: 113.3, z: 1.1, front: -1, W: 33, D: 44, H: 49.2, d: 27.7, stair: 57.6, bays: [0.27, 0.66, 1], panels: [0.465, 0.82] },
];
/** A hall's frame: p(a, y, b) to the world. */
function frameOf({ x, z, front }) {
  return { p: (a, y, b) => [x + front * b, y, z - front * a], xz: (a, b) => [x + front * b, z - front * a] };
}
const quad = (out, slot, f, a, b, c, d, color) => quad4(out, slot, f.p(...a), f.p(...b), f.p(...c), f.p(...d), color);
function patch(out, slot, f, a, b, c, d, color) {
  if (same(a, b)) return same(c, d) ? null : tri(out, slot, f.p(...a), f.p(...c), f.p(...d), color);
  if (same(c, d) || same(a, d)) return tri(out, slot, f.p(...a), f.p(...b), f.p(...c), color);
  if (same(b, c)) return tri(out, slot, f.p(...a), f.p(...b), f.p(...d), color);
  return quad(out, slot, f, a, b, c, d, color);
}
function box(out, slot, f, [a0, y0, b0], [a1, y1, b1], color, { bottom = false, top = true } = {}) {
  quad(out, slot, f, [a0, y0, b1], [a1, y0, b1], [a1, y1, b1], [a0, y1, b1], color);
  quad(out, slot, f, [a1, y0, b0], [a0, y0, b0], [a0, y1, b0], [a1, y1, b0], color);
  quad(out, slot, f, [a1, y0, b1], [a1, y0, b0], [a1, y1, b0], [a1, y1, b1], color);
  quad(out, slot, f, [a0, y0, b0], [a0, y0, b1], [a0, y1, b1], [a0, y1, b0], color);
  if (top) quad(out, slot, f, [a0, y1, b1], [a1, y1, b1], [a1, y1, b0], [a0, y1, b0], color);
  if (bottom) quad(out, slot, f, [a0, y0, b0], [a1, y0, b0], [a1, y0, b1], [a0, y0, b1], color);
}
/** A bar from p to q, w wide and h high over the line: ridges, hips, rails. */
function bar(out, slot, f, p, q, w, h, color, drop = 0.2, under = false) {
  const l = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1,
    n = [(-(q[2] - p[2]) / l) * (w / 2), ((q[0] - p[0]) / l) * (w / 2)];
  const c = (v, s, y) => [v[0] + n[0] * s, v[1] + y, v[2] + n[1] * s];
  quad(out, slot, f, c(p, 1, -drop), c(q, 1, -drop), c(q, 1, h), c(p, 1, h), color);
  quad(out, slot, f, c(q, -1, -drop), c(p, -1, -drop), c(p, -1, h), c(q, -1, h), color);
  quad(out, slot, f, c(p, 1, h), c(q, 1, h), c(q, -1, h), c(p, -1, h), color);
  quad(out, slot, f, c(q, 1, -drop), c(q, -1, -drop), c(q, -1, h), c(q, 1, h), color);
  quad(out, slot, f, c(p, -1, -drop), c(p, 1, -drop), c(p, 1, h), c(p, -1, h), color);
  if (under) quad(out, slot, f, c(p, -1, -drop), c(q, -1, -drop), c(q, 1, -drop), c(p, 1, -drop), color);
}
/** The plan both halls share: a block along the ridge, crossed by a narrower and deeper one. */
const cross = ({ W, D, H, d }, o = 0) => [[-W - o, D + o], [W + o, D + o], [W + o, d + o], [H + o, d + o], [H + o, -d - o], [W + o, -d - o], [W + o, -D - o], [-W - o, -D - o], [-W - o, -d - o], [-H - o, -d - o], [-H - o, d + o], [-W - o, d + o]];
const INNER = new Set([2, 5, 8, 11]); // its re-entrant corners
const ringOf = (f, ring) => outwardRing(ring.map(([a, b]) => f.xz(a, b)));

// ---------------------------------------------------------------------------------- roofs

/** The hollow of the roofs: how far down at s, 0 at the ridge and 1 at the eave. */
const fall = (s) => s + 0.5 * s * (1 - s);
const mainY = (offset, d, eave, top) => top - (top - eave) * fall(1 - offset / d);

/**
 * One slope between an eave and the line above it. `e` and `t` hold the two ends of each, `up` which ends turn up as a
 * corner, `y(s)` the height from the top line (0) to the eave (1).
 */
function slopeOf({ e, t, up, y, lift = 2.4, tip = 1.6 }) {
  const L = Math.hypot(e[1][0] - e[0][0], e[1][1] - e[0][1]),
    dir = [(e[1][0] - e[0][0]) / L, (e[1][1] - e[0][1]) / L],
    n = [-dir[1], dir[0]],
    reach = Math.min(16, L * (up[0] && up[1] ? 0.5 : 1));
  const at = (u, s) => {
    const P = lerp(lerp(t[0], t[1], u), lerp(e[0], e[1], u), s);
    const w0 = up[0] ? Math.pow(Math.max(0, 1 - (u * L) / reach), 2.4) : 0,
      w1 = up[1] ? Math.pow(Math.max(0, 1 - ((1 - u) * L) / reach), 2.4) : 0;
    const k = s * s * tip,
      w = w0 + w1;
    return [P[0] + (n[0] * w + dir[0] * (w1 - w0)) * k, y(s) + lift * w * s * s * s, P[1] + (n[1] * w + dir[1] * (w1 - w0)) * k];
  };
  // Parameter u of the line that runs straight up from a point x metres along the eave.
  const along = (v) => (v[0] - e[0][0]) * dir[0] + (v[1] - e[0][1]) * dir[1];
  const [l, r] = [along(t[0]), along(t[1])];
  const uAt = (x, s) => {
    const a = l + (0 - l) * s,
      b = r + (L - r) * s;
    return b - a < 0.01 ? -1 : (x - a) / (b - a);
  };
  const first = (x) => Math.max(x < l ? 1 - x / l : 0, x > r ? (x - r) / (L - r) : 0);
  return { L, at, uAt, first };
}
function drawSlope(out, f, S, detail, { cols, rows, inner, innerY, color = TILE, ribs = true, edge = true }) {
  const us = [];
  for (let i = 0; i <= cols; i++) {
    const v = (i / cols) * 2 - 1;
    us.push(cols > 2 ? (1 + Math.sign(v) * (1 - Math.pow(1 - Math.abs(v), 1.5))) / 2 : i / cols);
  }
  const g = range(rows + 1).map((j) => us.map((u) => S.at(u, j / rows)));
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) patch(out, 'tile', f, g[j + 1][i], g[j + 1][i + 1], g[j][i + 1], g[j][i], color);
  if (ribs && detail === 3) {
    // The rows of round tiles, straight up from the eave.
    const step = 1.9,
      n = Math.floor(S.L / step);
    for (let k = 1; k < n; k++) {
      const x = (k + (S.L / step - n) / 2) * step,
        s0 = S.first(x) + 0.01;
      const list = [s0, ...range(rows).map((j) => (j + 1) / rows).filter((s) => s > s0 + 0.03)];
      const P = (s, dx, dy) => {
        const q = S.at(S.uAt(x + dx, s), s);
        return [q[0], q[1] + dy, q[2]];
      };
      if (list.length < 2) continue;
      for (let j = 0; j + 1 < list.length; j++) {
        const [a, b] = [list[j], list[j + 1]];
        const lim = (s, dx) => (S.uAt(x + dx, s) < 0 || S.uAt(x + dx, s) > 1 ? 0 : dx);
        const w = 0.2;
        quad(out, 'tile', f, P(b, lim(b, -w), 0), P(b, 0, 0.2), P(a, 0, 0.2), P(a, lim(a, -w), 0), RIB);
        quad(out, 'tile', f, P(b, 0, 0.2), P(b, lim(b, w), 0), P(a, lim(a, w), 0), P(a, 0, 0.2), RIB);
      }
    }
  }
  if (!edge) return;
  // The edge: tile ends, a red board, then the boards over the brackets back to the beam.
  const low = g[rows],
    back = us.map((u) => lerp(inner[0], inner[1], u));
  const to = (p, i, k, dy) => {
    const v = [back[i][0] - p[0], back[i][1] - p[2]],
      l = Math.hypot(...v) || 1;
    return [p[0] + (v[0] / l) * k, p[1] + dy, p[2] + (v[1] / l) * k];
  };
  const e1 = low.map((p, i) => to(p, i, 0.05, -0.32)),
    e2 = low.map((p, i) => to(p, i, 0.35, -0.95)),
    mid = low.map((p, i) => {
      const q = lerp([p[0], p[2]], back[i], 0.58);
      return [q[0], innerY + 1.75, q[1]];
    }),
    end = back.map(([a, b]) => [a, innerY, b]);
  const band = (r0, r1, slot, c) => {
    for (let i = 0; i < cols; i++) patch(out, slot, f, r1[i], r1[i + 1], r0[i + 1], r0[i], c);
  };
  if (detail < 2) {
    band(low, e2, 'paint', FASCIA);
    band(e2, end, 'paint', SOFFIT);
    return;
  }
  band(low, e1, 'tile', RIDGE);
  band(e1, e2, 'paint', FASCIA);
  band(e2, mid, 'paint', SOFFIT);
  band(mid, end, 'paint', SOFFIT);
  if (detail < 3) return;
  // Rafter ends along the red board.
  for (let i = 0; i < cols; i++) {
    const n = Math.max(1, Math.round(Math.hypot(low[i + 1][0] - low[i][0], low[i + 1][2] - low[i][2]) / 1.3));
    for (const k of range(n)) {
      const q = (t, v) => {
        const a = lerp(e1[i], e1[i + 1], t),
          b = lerp(e2[i], e2[i + 1], t);
        return lerp(a, b, v);
      };
      const lift = (p) => to(p, i, -0.05, 0);
      const [t0, t1] = [(k + 0.39) / n, (k + 0.61) / n];
      quad(out, 'paint', f, lift(q(t0, 0.95)), lift(q(t1, 0.95)), lift(q(t1, 0.55)), lift(q(t0, 0.55)), DOT);
    }
  }
}
/** A ridge down a slope's corner, with its beasts. `end` 1 is the slope's far end. */
function hip(out, f, S, detail, end, { from = 0, beasts = [] } = {}) {
  if (detail < 1) return;
  const n = pick(detail, 1, 2, 4, 7);
  const P = (s) => S.at(end, from + (1 - from) * s);
  for (const j of range(n)) bar(out, 'tile', f, P(j / n), P((j + 1) / n), detail > 1 ? 1.1 : 1.4, (j + 0.5) / n > 0.75 ? 0.55 : 0.95, RIDGE, 0.3);
  if (detail < 2) return;
  for (const [s, h] of beasts) {
    const p = P(s),
      q = P(Math.min(1, s + 0.03));
    beast(out, f, p, [q[0] - p[0], q[2] - p[2]], h, detail);
  }
}
/** A flat-sided figure: convex outlines in the plane of `dir`, w thick. */
function plate(out, f, base, dir, w, outline, color) {
  const l = Math.hypot(...dir) || 1,
    [da, db] = [dir[0] / l, dir[1] / l];
  const P = ([u, y], s) => f.p(base[0] + da * u - db * s * (w / 2), base[1] + y, base[2] + db * u + da * s * (w / 2));
  const n = outline.length;
  for (let i = 1; i + 1 < n; i++) {
    tri(out, 'tile', P(outline[0], 1), P(outline[i], 1), P(outline[i + 1], 1), color);
    tri(out, 'tile', P(outline[0], -1), P(outline[i + 1], -1), P(outline[i], -1), color);
  }
  for (const i of range(n)) quad4(out, 'tile', P(outline[i], 1), P(outline[i], -1), P(outline[(i + 1) % n], -1), P(outline[(i + 1) % n], 1), color);
}
const disc = (u, y, r, n, turn = 0) => range(n).map((i) => [u + r * Math.cos(turn + (i * Math.PI * 2) / n), y + r * Math.sin(turn + (i * Math.PI * 2) / n)]);
function beast(out, f, base, dir, h, detail) {
  const w = h * 0.42;
  plate(out, f, base, dir, w, [[-0.42 * h, -0.2], [0.42 * h, -0.2], [0.4 * h, 0.55 * h], [-0.34 * h, 0.6 * h]], BEAST);
  plate(out, f, base, dir, w * 0.9, disc(0.2 * h, 0.74 * h, 0.27 * h, detail === 3 ? 8 : 6), BEAST);
  if (detail === 3) plate(out, f, base, dir, w * 0.8, disc(-0.22 * h, 0.66 * h, 0.2 * h, 7), RIDGE2);
}
/** The dragon at the end of a main ridge, its tail curled up in two lobes. */
function dragon(out, f, a, y, sign, h, detail) {
  const at = [a, y, 0],
    dir = [sign, 0],
    s = h / 5;
  if (detail === 0) return plate(out, f, at, dir, 1.6, [[-1.4 * s, -1], [1.3 * s, -1], [1.5 * s, 4.8 * s], [-1.2 * s, 4.4 * s]], BEAST);
  plate(out, f, at, dir, 1.5, [[-1.6 * s, -1], [1.4 * s, -1], [1.7 * s, 2.6 * s], [-1.5 * s, 2.5 * s]], BEAST);
  const n = pick(detail, 4, 6, 8, 12);
  plate(out, f, at, dir, 1.3, disc(0.95 * s, 3.7 * s, 1.15 * s, n), BEAST);
  plate(out, f, at, dir, 1.2, disc(-0.95 * s, 3.45 * s, 0.95 * s, n), BEAST);
  if (detail < 3) return;
  plate(out, f, at, dir, 1.7, disc(0.95 * s, 3.7 * s, 0.55 * s, 9), RIDGE2);
  plate(out, f, at, dir, 1.6, disc(-0.95 * s, 3.45 * s, 0.42 * s, 9), RIDGE2);
  plate(out, f, at, dir, 1.9, disc(0.1 * s, 1.2 * s, 0.8 * s, 9), RIDGE2);
}
function mainRidge(out, f, half, y, detail, h = 1.9) {
  bar(out, 'tile', f, [-half, y, 0], [half, y, 0], 1.1, h, detail > 1 ? RIDGE : TILE, 0.8);
  if (detail < 2) return;
  for (const v of detail === 3 ? [0.3, 0.95, 1.6] : [0.9]) bar(out, 'tile', f, [-half, y + v, 0], [half, y + v, 0], 1.35, 0.22, RIDGE2, 0.02, true);
}

const COLS = [2, 4, 8, 10],
  ROWS = [2, 3, 5, 7];
/** The lower roof, along the edges of the cross given in `edges`. */
function lowerRoof(out, f, hall, detail, edges) {
  const eave = cross(hall),
    top = cross(hall, -INSET),
    col = cross(hall, -OVER);
  const y = (s) => mainY(INSET * (1 - s), hall.d, EAVE, 37.6);
  for (const i of edges) {
    const j = (i + 1) % 12;
    const up = [!INNER.has(i), !INNER.has(j)];
    const S = slopeOf({ e: [eave[i], eave[j]], t: [top[i], top[j]], up, y });
    const long = S.L > 20;
    drawSlope(out, f, S, detail, { cols: long ? COLS[detail] : pick(detail, 1, 2, 4, 6), rows: pick(detail, 1, 1, 2, 3), inner: [col[i], col[j]], innerY: BEAMTOP });
    if (up[1]) hip(out, f, S, detail, 1, { beasts: [[0.5, 1.3]] });
    // The ridge over it, against the wall or the flat roof behind.
    if (detail === 0) continue;
    const [p, q] = [top[i], top[j]],
      h = y(0);
    const rise = (v, k) => [v[0], h - 0.1, v[1] + k * 0];
    bar(out, 'tile', f, rise(p, 0), rise(q, 0), 0.9, 1.15, RIDGE, 0.5);
    if (detail === 3) bar(out, 'tile', f, [p[0], h + 0.45, p[1]], [q[0], h + 0.45, q[1]], 1.1, 0.18, RIDGE2, 0.02, true);
    if (detail > 1 && up[1]) {
      const c = top[j];
      beast(out, f, [c[0], h + 0.7, c[1]], [Math.sign(c[0]), Math.sign(c[1])], 2.1, detail);
    }
  }
}
/** The flat roofs behind the lower ridge, over the deep block, front and back. */
function flats(out, f, { W, D, d }) {
  const y = 20.5;
  for (const s of [1, -1]) {
    const [b0, b1] = s > 0 ? [d - INSET - 1, D - INSET] : [INSET - D, INSET + 1 - d];
    quad(out, 'stone', f, [INSET - W, y, b1], [W - INSET, y, b1], [W - INSET, y, b0], [INSET - W, y, b0], FLAT);
  }
}
/** The storey under the upper eaves, and the brackets that carry them. */
function upperWall(out, f, ha, hb, detail) {
  box(out, 'paint', f, [-ha, 19.6, -hb], [ha, 23.4, hb], detail > 1 ? UPPER : BRACKET, { top: false });
  if (detail < 2) return;
  const n = [Math.round((ha * 2) / 6), Math.round((hb * 2) / 6)];
  for (const s of [1, -1]) {
    for (const i of range(n[0] + 1)) box(out, 'paint', f, [-ha + ((i * 2 * ha) / n[0]) - 0.2, 20, s * hb - 0.12], [-ha + ((i * 2 * ha) / n[0]) + 0.2, 23.4, s * hb + 0.12], BEAM2, { top: false });
    for (const i of range(n[1] + 1)) box(out, 'paint', f, [s * ha - 0.12, 20, -hb + ((i * 2 * hb) / n[1]) - 0.2], [s * ha + 0.12, 23.4, -hb + ((i * 2 * hb) / n[1]) + 0.2], BEAM2, { top: false });
  }
}
/** The theater's great hipped roof. */
function hippedRoof(out, f, { H, d }, detail) {
  const ridge = 25.3;
  const y = (s) => RIDGEY - (RIDGEY - UPEAVE) * fall(s);
  const [ha, hb] = [H - OVER, d - OVER];
  upperWall(out, f, H - INSET, d - INSET, detail);
  const sides = [
    { e: [[-H, d], [H, d]], t: [[-ridge, 0], [ridge, 0]], inner: [[-ha, hb], [ha, hb]] },
    { e: [[H, d], [H, -d]], t: [[ridge, 0], [ridge, 0]], inner: [[ha, hb], [ha, -hb]] },
    { e: [[H, -d], [-H, -d]], t: [[ridge, 0], [-ridge, 0]], inner: [[ha, -hb], [-ha, -hb]] },
    { e: [[-H, -d], [-H, d]], t: [[-ridge, 0], [-ridge, 0]], inner: [[-ha, -hb], [-ha, hb]] },
  ];
  for (const { e, t, inner } of sides) {
    const S = slopeOf({ e, t, up: [true, true], y, lift: 2.7 });
    drawSlope(out, f, S, detail, { cols: COLS[detail], rows: ROWS[detail], inner, innerY: 23.4 });
    hip(out, f, S, detail, 1, { beasts: [[0.45, 2.3], [0.78, 1.5]] });
  }
  mainRidge(out, f, ridge, RIDGEY, detail);
  for (const s of [1, -1]) dragon(out, f, s * (ridge - 0.2), RIDGEY + 0.6, s, 5.2, detail);
}
/** A hip-and-gable roof: `ends` 1 and/or -1, the ridge stopping at `from` on the other side. */
function gabledRoof(out, f, { ha, hb, ga, eave, top, foot, from = null, valley = null }, ends, detail, { innerY, dragonH = 5.2, high = true }) {
  const y = (s) => top - (top - eave) * fall(s);
  // Where the slope reaches the foot of the gable.
  let s0 = 0.5;
  for (const _ of range(30)) s0 += (foot - y(s0)) / -((top - eave) * (1.5 - s0));
  const bG = hb * s0,
    low = (s) => y(s0 + (1 - s0) * s),
    verge = 0.9;
  const rows = pick(detail, 1, 2, 3, 4);
  for (const e of ends) {
    // The end: a skirt under the gable.
    const end = e > 0 ? [[ha, hb], [ha, -hb]] : [[-ha, -hb], [-ha, hb]],
      t = e > 0 ? [[ga, bG], [ga, -bG]] : [[-ga, -bG], [-ga, bG]];
    const [ca, cb] = [ha - OVER, hb - OVER];
    const S = slopeOf({ e: end, t, up: [true, true], y: low });
    drawSlope(out, f, S, detail, { cols: COLS[detail], rows, inner: e > 0 ? [[ca, cb], [ca, -cb]] : [[-ca, -cb], [-ca, cb]], innerY });
    for (const k of [0, 1]) hip(out, f, S, detail, k, { beasts: [[0.04, 2.1], [0.6, 1.4]] });
    if (detail > 1) bar(out, 'tile', f, [e * (ga + 0.35), foot - 0.1, -bG], [e * (ga + 0.35), foot - 0.1, bG], 0.8, 0.8, RIDGE, 0.4);
    gable(out, f, { e, ga, bG, y, s0, hb, verge, foot }, detail);
  }
  for (const s of [1, -1]) {
    // The long sides: below the gable's foot to the hips, above it to the verge.
    const lo = ends.includes(-1) ? -1 : 0,
      hi = ends.includes(1) ? 1 : 0;
    const E = [lo ? -ha : valley, hi ? ha : -valley],
      T = [lo ? -ga : valley - (hb - bG), hi ? ga : -(valley - (hb - bG))];
    if (!lo) T[0] = from;
    if (!hi) T[1] = -from;
    const order = s > 0 ? [0, 1] : [1, 0];
    const S = slopeOf({ e: order.map((k) => [E[k], s * hb]), t: order.map((k) => [T[k], s * bG]), up: order.map((k) => (k ? hi : -lo) > 0), y: low });
    const cb = hb - OVER,
      inn = [lo ? -(ha - OVER) : valley - OVER, hi ? ha - OVER : -(valley - OVER)];
    const both = lo && hi;
    drawSlope(out, f, S, detail, { cols: both ? COLS[detail] : pick(detail, 2, 3, 5, 8), rows, inner: order.map((k) => [inn[k], s * cb]), innerY });
    // Above.
    const U = pick(detail, 2, 3, 4, 6);
    const [a0, a1] = [lo ? -(ga + verge) : from, hi ? ga + verge : -from];
    for (const j of range(U)) {
      const [p, q] = [(s0 * j) / U, (s0 * (j + 1)) / U];
      const c = s > 0 ? [a0, a1] : [a1, a0];
      quad(out, 'tile', f, [c[0], y(q), s * hb * q], [c[1], y(q), s * hb * q], [c[1], y(p), s * hb * p], [c[0], y(p), s * hb * p], TILE);
      if (detail === 3) {
        const n = Math.round((a1 - a0) / 1.9);
        for (let k = 1; k < n; k++) {
          const a = a0 + ((a1 - a0) * k) / n;
          for (const w of [-0.2, 0.2]) {
            const l = [[a, y(q) + 0.2, s * hb * q], [a + w, y(q), s * hb * q], [a + w, y(p), s * hb * p], [a, y(p) + 0.2, s * hb * p]];
            quad(out, 'tile', f, ...(w * s > 0 ? l : [l[1], l[0], l[3], l[2]]), RIB);
          }
        }
      }
    }
  }
  const [r0, r1] = [ends.includes(-1) ? -(ga + 0.4) : from, ends.includes(1) ? ga + 0.4 : -from];
  const mid = (r0 + r1) / 2;
  const g = { p: (a, yy, b) => f.p(a + mid, yy, b) };
  mainRidge(out, g, (r1 - r0) / 2, top, detail, high ? 1.9 : 1.6);
  for (const e of ends) dragon(out, f, e * (ga - 0.6), top + 0.6, e, dragonH, detail);
}
/** The gable: a blue field with white scrollwork in relief and a broad red board under the verge. */
function gable(out, f, { e, ga, bG, y, s0, hb, verge, foot }, detail) {
  const U = pick(detail, 2, 3, 4, 6),
    a = e * ga;
  const pts = range(U + 1).map((j) => [y((s0 * j) / U), (hb * s0 * j) / U]);
  for (const j of range(U)) {
    const [p, q] = [pts[j], pts[j + 1]];
    for (const s of [1, -1]) {
      const l = [[a, foot - 0.4, s * q[1]], [a, foot - 0.4, s * p[1]], [a, p[0] - 0.1, s * p[1]], [a, q[0] - 0.1, s * q[1]]];
      patch(out, 'paint', f, ...(e * s > 0 ? l : [l[1], l[0], l[3], l[2]]), detail < 2 ? FARFIELD : FIELD);
      // The board: its face, its underside, and the verge's edge over it.
      const w = 1.9,
        x = e * (ga + verge);
      const B = (v, dy, xx) => [xx, v[0] + dy, s * v[1]];
      const face = [B(q, -w, x), B(p, -w, x), B(p, 0, x), B(q, 0, x)],
        inside = [B(q, -w, e * (ga - 0.05)), B(p, -w, e * (ga - 0.05)), B(p, -w, x), B(q, -w, x)];
      const turn = (m) => (e * s > 0 ? m : [m[1], m[0], m[3], m[2]]);
      quad(out, 'paint', f, ...turn(face), RED);
      if (detail > 0) quad(out, 'paint', f, ...turn(inside), FASCIA);
      if (detail > 0) {
        // The ridge that runs down beside the gable.
        bar(out, 'tile', f, [e * (ga + 0.35), p[0], s * p[1]], [e * (ga + 0.35), q[0], s * q[1]], 1.1, 0.9, RIDGE, 0.1);
      }
    }
  }
  if (detail < 2) return;
  const x = e * (ga + 0.12),
    h = y(0) - foot;
  // White scrollwork: vines that curl in on themselves, in tiers that narrow upwards, round a medallion.
  const strip = (points, w, n, taper = 0) => {
    const P = (k, side) => {
      const [b, yy, a] = points(k / n);
      return [x, yy + Math.sin(a) * w * side * (1 - (taper * k) / n), b + Math.cos(a) * w * side * (1 - (taper * k) / n)];
    };
    for (const k of range(n)) {
      const l = [P(k, -1), P(k, 1), P(k + 1, 1), P(k + 1, -1)];
      const area = (l[1][2] - l[0][2]) * (l[2][1] - l[0][1]) - (l[1][1] - l[0][1]) * (l[2][2] - l[0][2]);
      quad(out, 'paint', f, ...(area * e > 0 ? [l[1], l[0], l[3], l[2]] : l), PALE);
    }
  };
  // A vine from angle t0 (in turns), winding inwards one way or the other.
  const vine = (b, v, r, t0, way, turns = 1.35) =>
    strip((k) => {
      const a = (t0 + way * turns * k) * 2 * Math.PI,
        q = r * h * (0.88 - 0.62 * k);
      return [b + q * Math.cos(a), foot + v * h + q * Math.sin(a), a];
    }, r * h * 0.23, detail === 3 ? 13 : 7, 0.4);
  const c = 0.5;
  strip((k) => [0.085 * h * Math.cos(k * 2 * Math.PI), foot + (c + 0.105 * Math.sin(k * 2 * Math.PI)) * h, k * 2 * Math.PI], h * 0.022, detail === 3 ? 16 : 8);
  strip((k) => [0.026 * h * Math.cos(k * 2 * Math.PI), foot + (c + 0.044 * Math.sin(k * 2 * Math.PI)) * h, k * 2 * Math.PI], h * 0.018, 8);
  for (const s of [1, -1])
    // Along the foot, over it, beside and over the medallion: place over the half width, height, size, first angle, way.
    for (const [b, v, r, t0, way] of [[0.09, 0.2, 0.115, 0.5, -1], [0.275, 0.195, 0.11, 0.45, 1], [0.45, 0.175, 0.1, 0.4, -1], [0.6, 0.15, 0.08, 0.4, 1], [0.725, 0.125, 0.055, 0.35, -1], [0.18, 0.385, 0.098, 0.7, 1], [0.345, 0.345, 0.088, 0.6, -1], [0.48, 0.295, 0.055, 0.5, 1], [0.235, 0.535, 0.068, 0.7, -1], [0.12, 0.655, 0.06, 0.6, 1], [0.045, 0.75, 0.05, 0.75, -1]])
      vine(s * b * bG, v, r, s > 0 ? t0 : 0.5 - t0, s * way);
}

// ---------------------------------------------------------------------------------- below the roofs

/** Where the columns stand: the outer row round the cross and a second one four metres in. */
function columnsOf(hall) {
  const A = hall.W - OVER,
    cD = hall.D - OVER,
    cH = hall.H - OVER,
    cd = hall.d - OVER,
    IN = 4.2;
  const outer = [],
    inner = [];
  for (const s of [1, -1]) {
    for (const k of [...hall.bays.map((v) => -v), ...hall.bays]) {
      outer.push([k * A, s * cD]);
      inner.push([Math.sign(k) * Math.min(Math.abs(k) * A, A - IN + 0.05), s * (cD - IN)]);
    }
    for (const e of [1, -1]) {
      outer.push([e * A, s * ((cD + cd) / 2)], [e * A, s * cd]);
      inner.push([e * (A - IN), s * ((cD + cd) / 2)], [e * (A - IN), s * (cd + 0.4)]);
      for (const t of [0.24, 0.54, 0.84, 1]) {
        outer.push([e * (A + (cH - A) * t), s * cd]);
        if (t < 0.9) inner.push([e * (A + (cH - A) * t), s * (cd - IN)]);
      }
      outer.push([e * cH, s * cd * 0.84]);
      for (const t of [0.61, 0.41, 0.2]) outer.push([e * cH, s * cd * t]);
    }
  }
  return { A, cD, cH, cd, IN, outer, inner };
}
function body(out, f, hall, detail) {
  const { A, cD, cH, cd, IN, outer, inner } = columnsOf(hall);
  const base = detail > 0 ? FLOORY - 0.05 : 5;
  // Walls behind the columns.
  const tone = detail === 0 ? rgb('a0665c') : WALL;
  if (detail === 0) extrude(out, 'paint', ringOf(f, cross(hall, -OVER - 1)), base, HEAD + 0.2, tone, { top: false });
  else {
    const wing = { W: A - IN, D: cD - IN, H: cH - IN, d: cd - IN };
    extrude(out, 'wall', ringOf(f, cross(wing)), base, HEAD + 0.1, tone, { top: false });
    if (detail > 1) extrude(out, 'paint', ringOf(f, cross(wing, 0.1)), base, FLOORY + 0.75, DADO, { topColor: DADO });
    for (const e of [1, -1]) {
      const [a0, a1] = e > 0 ? [cH - IN - 0.5, cH - 0.1] : [0.1 - cH, IN + 0.5 - cH];
      box(out, 'wall', f, [a0, base, -cd * 0.62], [a1, HEAD + 0.1, cd * 0.62], tone, { top: false });
      if (detail > 1) box(out, 'paint', f, [a0, base, -cd * 0.62 - 0.1], [a1 + (e > 0 ? 0.1 : 0), FLOORY + 0.75, cd * 0.62 + 0.1], DADO);
    }
  }
  // Beams over the columns: two painted ones with a sunk band between.
  const beam = (o, y0, y1, color, bottom) => extrude(out, 'paint', ringOf(f, cross(hall, -OVER + o)), y0, y1, color, { bottom, top: false });
  if (detail < 2) beam(0.3, HEAD, BEAMTOP + 0.05, BEAM, true);
  else {
    beam(0.18, HEAD + 0.9, BEAMTOP - 0.75, BEAM2, false);
    beam(0.34, HEAD, HEAD + 0.95, BEAM, true);
    beam(0.4, BEAMTOP - 0.8, BEAMTOP + 0.05, BEAM, true);
  }
  if (detail === 0) return;
  const n = pick(detail, 0, 4, 6, 10),
    r = 0.55;
  for (const [a, b] of outer) {
    if (detail === 1) box(out, 'paint', f, [a - 0.5, base, b - 0.5], [a + 0.5, HEAD, b + 0.5], RED, { top: false });
    else lathe(out, 'paint', f.xz(a, b), [[base, r, r], [HEAD + 0.1, r, r]], n, RED, { capTop: false, rotation: Math.PI / n });
    if (detail === 3) {
      lathe(out, 'stone', f.xz(a, b), [[base, 0.82, 0.82], [FLOORY + 0.12, 0.82, 0.82], [FLOORY + 0.3, 0.62, 0.62]], n, BASE, { capTop: true });
      // The painted head of the column between the beams.
      box(out, 'paint', f, [a - 0.5, HEAD + 0.05, b - 0.5], [a + 0.5, BEAMTOP + 0.05, b + 0.5], BEAM2, { top: false });
    }
  }
  if (detail < 2) return;
  for (const [a, b] of inner) lathe(out, 'paint', f.xz(a, b), [[base, 0.5, 0.5], [HEAD + 0.05, 0.5, 0.5]], n, RED, { capTop: false, rotation: Math.PI / n });
  // Gold panels in the bays, and the glass doors in the middle of the front.
  const panel = (at, dir, c) => {
    const m = 1.35,
      P = (u, y, k) => [at[0] + dir[1] * u + dir[0] * k, y, at[1] - dir[0] * u + dir[1] * k];
    const slab = (hw, y0, y1, k0, k1, color) => {
      quad(out, 'paint', f, P(-hw, y0, k1), P(hw, y0, k1), P(hw, y1, k1), P(-hw, y1, k1), color);
      if (detail < 3) return;
      quad(out, 'paint', f, P(-hw, y1, k1), P(hw, y1, k1), P(hw, y1, k0), P(-hw, y1, k0), color);
      quad(out, 'paint', f, P(-hw, y0, k0), P(hw, y0, k0), P(hw, y0, k1), P(-hw, y0, k1), color);
      quad(out, 'paint', f, P(hw, y0, k1), P(hw, y0, k0), P(hw, y1, k0), P(hw, y1, k1), color);
      quad(out, 'paint', f, P(-hw, y0, k0), P(-hw, y0, k1), P(-hw, y1, k1), P(-hw, y1, k0), color);
    };
    slab(m, c - m, c + m, 0, 0.2, GOLD2);
    if (detail === 3) {
      slab(m * 0.82, c - m * 0.82, c + m * 0.82, 0.2, 0.28, GOLD);
      slab(m * 0.4, c - m * 0.4, c + m * 0.4, 0.28, 0.36, GOLD2);
    }
  };
  for (const s of [1, -1]) {
    for (const k of hall.panels) for (const e of [1, -1]) panel([e * k * A, s * (cD - IN)], [0, s], 9.9);
    for (const e of [1, -1]) {
      for (const t of [0.3, 0.72]) panel([e * (A - IN), s * (cd + (cD - cd) * t)], [e, 0], 9.9);
    }
  }
  for (const e of [1, -1]) panel([e * (cH - 0.1), 0], [e, 0], 9.9);
  for (const s of [1, -1]) {
    const b = s * (cD - IN + 0.12),
      g = A * hall.bays[0] - 0.5;
    const Q = (a0, a1, y0, y1, k, slot, c) => {
      const [l, r2] = s > 0 ? [a0, a1] : [a1, a0];
      quad(out, slot, f, [l, y0, b + s * k], [r2, y0, b + s * k], [r2, y1, b + s * k], [l, y1, b + s * k], c);
    };
    Q(-g, g, FLOORY, 11.9, 0, 'glass', GLASS);
    Q(-g, g, 11.9, HEAD, 0.05, 'paint', PALE);
    if (detail < 3) continue;
    for (const i of range(9)) {
      const a = -g + (i * 2 * g) / 8;
      box(out, 'paint', f, [a - 0.07, FLOORY, Math.min(b, b + s * 0.16)], [a + 0.07, 11.9, Math.max(b, b + s * 0.16)], DARK, { top: false });
    }
    for (const v of [8.4, 11.8]) box(out, 'paint', f, [-g, v, Math.min(b, b + s * 0.18)], [g, v + 0.14, Math.max(b, b + s * 0.18)], DARK, { bottom: true });
  }
  if (detail < 3) return;
  brackets(out, f, hall);
  plaque(out, f, cD);
}
/** Brackets over the beams: arms that step out and up under the eaves. */
function brackets(out, f, hall) {
  for (const [ring, y0, step] of [[cross(hall, -OVER + 0.3), BEAMTOP, 2.1]]) {
    for (const i of range(12)) {
      const p = ring[i],
        q = ring[(i + 1) % 12],
        L = Math.hypot(q[0] - p[0], q[1] - p[1]),
        d = [(q[0] - p[0]) / L, (q[1] - p[1]) / L],
        n = [-d[1], d[0]];
      const count = Math.max(1, Math.round(L / step));
      for (const k of range(count)) {
        const u = ((k + 0.5) * L) / count;
        const B = (u0, u1, y1, y2, r0, r1, color) => {
          const P = (uu, y, r) => [p[0] + d[0] * uu + n[0] * r, y, p[1] + d[1] * uu + n[1] * r];
          quad(out, 'paint', f, P(u + u0, y1, r1), P(u + u1, y1, r1), P(u + u1, y2, r1), P(u + u0, y2, r1), color);
          quad(out, 'paint', f, P(u + u0, y1, r0), P(u + u1, y1, r0), P(u + u1, y1, r1), P(u + u0, y1, r1), color);
          quad(out, 'paint', f, P(u + u1, y1, r1), P(u + u1, y1, r0), P(u + u1, y2, r0), P(u + u1, y2, r1), color);
          quad(out, 'paint', f, P(u + u0, y1, r0), P(u + u0, y1, r1), P(u + u0, y2, r1), P(u + u0, y2, r0), color);
        };
        B(-0.24, 0.24, y0, y0 + 0.5, 0, 0.9, BEAM);
        B(-0.75, 0.75, y0 + 0.5, y0 + 0.95, 0.3, 1.4, BRACKET);
        B(-0.24, 0.24, y0 + 0.95, y0 + 1.6, 0.8, 2.6, BEAM2);
      }
    }
  }
}
/** The name board under the middle of the front eave, leaning out. */
function plaque(out, f, cD) {
  const P = (a, t, k) => [a, 14.6 + t * 2.5 - k * 0.35, cD + 1.4 + t * 1.1 + k * 0.9];
  const slab = (w, t0, t1, k0, k1, c) => {
    quad(out, 'paint', f, P(-w, t0, k1), P(w, t0, k1), P(w, t1, k1), P(-w, t1, k1), c);
    quad(out, 'paint', f, P(-w, t1, k1), P(w, t1, k1), P(w, t1, k0), P(-w, t1, k0), c);
    quad(out, 'paint', f, P(-w, t0, k0), P(w, t0, k0), P(w, t0, k1), P(-w, t0, k1), c);
    quad(out, 'paint', f, P(w, t0, k1), P(w, t0, k0), P(w, t1, k0), P(w, t1, k1), c);
    quad(out, 'paint', f, P(-w, t0, k0), P(-w, t0, k1), P(-w, t1, k1), P(-w, t1, k0), c);
  };
  slab(1.6, 0, 1, 0, 0.35, GOLD);
  slab(1.15, 0.13, 0.87, 0.35, 0.42, FASCIA);
}
/** The white terrace, its balustrade and the stairs to the square. */
function terrace(out, f, hall, detail) {
  const rings = detail < 2 ? [[-2, 0.9], [FLOORY, 0]] : [[-2, 1], [0.1, 1], [1.4, 0.5], [3.2, 0.12], [FLOORY - 0.35, 0]];
  for (const j of range(rings.length - 1)) {
    const [p, q] = [cross(hall, rings[j][1]), cross(hall, rings[j + 1][1])];
    for (const i of range(12)) {
      const k = (i + 1) % 12;
      quad(out, 'stone', f, [p[i][0], rings[j][0], p[i][1]], [p[k][0], rings[j][0], p[k][1]], [q[k][0], rings[j + 1][0], q[k][1]], [q[i][0], rings[j + 1][0], q[i][1]], BASE);
    }
  }
  extrude(out, 'stone', ringOf(f, cross(hall, detail < 2 ? 0 : 0.18)), FLOORY - 0.35, FLOORY, WHITE, { bottom: detail > 1, topColor: FLOOR });
  const half = 10.5,
    { D, stair } = hall,
    flank = 1.2;
  // Stairs.
  const n = pick(detail, 1, 1, 12, 30),
    b0 = D - 0.1,
    run = stair - 0.4 - b0;
  if (detail < 2) quad(out, 'stone', f, [-half, -0.5, stair], [half, -0.5, stair], [half, FLOORY, b0], [-half, FLOORY, b0], STEP);
  else
    for (const i of range(n)) {
      const y = FLOORY - (FLOORY * i) / n,
        yy = FLOORY - (FLOORY * (i + 1)) / n,
        b = b0 + (run * i) / n,
        bb = b0 + (run * (i + 1)) / n;
      quad(out, 'stone', f, [-half + flank, yy, bb], [half - flank, yy, bb], [half - flank, yy, b], [-half + flank, yy, b], STEP);
      quad(out, 'stone', f, [-half + flank, yy, b], [half - flank, yy, b], [half - flank, y, b], [-half + flank, y, b], STEP);
    }
  for (const s of [1, -1]) {
    // The flanks with their sloping balustrades.
    const [a0, a1] = s > 0 ? [half - flank, half] : [-half, flank - half];
    const T = (b) => FLOORY + 0.35 - ((b - D) / (stair - D)) * (FLOORY - 0.3);
    const [y0, y1] = [T(D - 0.2), T(stair)];
    for (const [a, sg] of [[a0, -1], [a1, 1]]) {
      const l = [[a, -2, stair], [a, -2, D - 0.2], [a, y0, D - 0.2], [a, y1, stair]];
      quad(out, 'stone', f, ...(sg > 0 ? l : [l[1], l[0], l[3], l[2]]), BASE);
    }
    quad(out, 'stone', f, [a0, y1, stair], [a1, y1, stair], [a1, y0, D - 0.2], [a0, y0, D - 0.2], WHITE);
    quad(out, 'stone', f, [a0, -2, stair], [a1, -2, stair], [a1, y1, stair], [a0, y1, stair], BASE);
    if (detail > 0) {
      // The passage under the stairs.
      const a = s * (half + 0.06),
        o = [[45.4, -0.5], [48.8, -0.5], [48.8, 1.9], [48.1, 2.6], [46.1, 2.6], [45.4, 1.9]];
      const P = o.map(([b, y]) => f.p(a, y, b));
      for (let i = 1; i < 5; i++) tri(out, 'paint', ...(s > 0 ? [P[0], P[i + 1], P[i]] : [P[0], P[i], P[i + 1]]), DARK);
    }
    if (detail < 2) continue;
    const am = (a0 + a1) / 2,
      m = detail === 3 ? 6 : 3;
    rail(out, f, [am, y0, D - 0.2], [am, y1, stair - 0.3], m, detail);
  }
  if (detail === 0) return;
  // The balustrade round the terrace, open at the stairs.
  const r = cross(hall, -0.35);
  for (const i of range(12)) {
    const p = r[i],
      q = r[(i + 1) % 12];
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const run2 = i === 0 ? [[p, [-half + 0.2, p[1]]], [[half - 0.2, q[1]], q]] : [[p, q]];
    for (const [u, v] of run2) {
      const len = i === 0 ? L / 2 - half : L;
      rail(out, f, [u[0], FLOORY, u[1]], [v[0], FLOORY, v[1]], Math.max(1, Math.round(len / (detail === 3 ? 3 : 5.5))), detail);
    }
  }
  if (detail < 2) return;
  // Doors in the foot of the ends.
  for (const e of [1, -1])
    for (const b of [-9, 11]) {
      const a = e * (hall.H + 0.98);
      box(out, 'stone', f, [Math.min(a, a - e * 1.6), -0.5, b - 1.6], [Math.max(a, a - e * 1.6), 3.7, b + 1.6], WHITE);
      const [l, k] = e > 0 ? [b + 1.1, b - 1.1] : [b - 1.1, b + 1.1];
      quad(out, 'paint', f, [a + e * 0.06, -0.3, l], [a + e * 0.06, -0.3, k], [a + e * 0.06, 3, k], [a + e * 0.06, 3, l], DARK);
    }
}
/** A white stone balustrade from p to q: a panel under a rail between posts. */
function rail(out, f, p, q, n, detail) {
  const up = (v, y) => [v[0], v[1] + y, v[2]];
  if (detail === 1) {
    const [a, b] = [p, q];
    quad(out, 'stone', f, a, b, up(b, 1), up(a, 1), WHITE);
    quad(out, 'stone', f, b, a, up(a, 1), up(b, 1), WHITE);
    return;
  }
  bar(out, 'stone', f, up(p, 0), up(q, 0), 0.2, 0.5, WHITE, 0.05);
  if (detail === 3) bar(out, 'stone', f, up(p, 0.72), up(q, 0.72), 0.26, 0.18, WHITE, 0, true);
  for (const i of range(n + 1)) {
    const c = lerp(p, q, i / n),
      w = 0.17;
    box(out, 'stone', f, [c[0] - w, c[1] - 0.1, c[2] - w], [c[0] + w, c[1] + 1.05, c[2] + w], WHITE);
    if (detail === 3) lathe(out, 'stone', f.xz(c[0], c[2]), [[c[1] + 1.05, 0.13, 0.13], [c[1] + 1.3, 0.2, 0.2], [c[1] + 1.55, 0, 0]], 5, WHITE);
  }
}

function build(out, detail) {
  for (const hall of HALLS) {
    const f = frameOf(hall);
    terrace(out, f, hall, detail);
    body(out, f, hall, detail);
    flats(out, f, hall);
    if (hall.name === 'theater') {
      lowerRoof(out, f, hall, detail, range(12));
      hippedRoof(out, f, hall, detail);
      continue;
    }
    // The concert hall: the deep block's lower roof, the long block's gabled ends, and the great roof between.
    const { W, H, d } = hall;
    lowerRoof(out, f, hall, detail, [0, 1, 5, 6, 7, 11]);
    for (const e of [1, -1]) gabledRoof(out, f, { ha: H, hb: d, ga: 41.5, eave: EAVE, top: 37.6, foot: 22.6, from: e > 0 ? 24 : 24, valley: W }, [e], detail, { innerY: BEAMTOP, high: false });
    upperWall(out, f, W - INSET, d - INSET, detail);
    gabledRoof(out, f, { ha: W + 0.4, hb: d, ga: 25, eave: UPEAVE, top: RIDGEY, foot: 30.4 }, [1, -1], detail, { innerY: 23.4 });
  }
}
const wrap = (detail, maxTriangles) => layered(outward((out) => build(out, detail), { maxTriangles }), { over: ['stone', 'wall', 'glass', 'tile', 'paint'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
