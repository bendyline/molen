/**
 * Fort Provintia, Tainan, known as Chihkan Tower: two pavilions of the late 19th century on the high terrace that took
 * the place of the Dutch fort of 1653. The Haishen Temple stands in front with nine stone steles against the terrace
 * wall below it, the Wenchang Pavilion behind it to the north-east. Both have a brick or plastered ground floor behind
 * a colonnade, a red tiled roof all round, a painted upper floor with a balcony, and a hip-and-gable roof whose grey
 * gable faces the garden.
 *
 * Frame (footprint.json): +Z to the garden in the south, +X east, Y = 0 the garden. Each pavilion has a frame of its
 * own, `a` to the right and `b` to the front. The plans of the eaves are the mapped ones; heights, columns, gables,
 * terrace front and steles were measured in a photograph taken from the garden, its camera fitted to the mapped eaves.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { extrude, lathe, outwardRing, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  plaster: { slot: 'foundation', graph: 'stucco', roughness: 0.92 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.88 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.75 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.65 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};

const TILE = rgb('a75a40'),
  RIB = rgb('bf7350'),
  DRIP = rgb('c98658'),
  FASCIA = rgb('a8321f'),
  SOFFIT = rgb('4a2f28'),
  RIDGE = rgb('b5a585'),
  GREY = rgb('8b8378'),
  GREY2 = rgb('9d9486'),
  GREY3 = rgb('776f66'),
  TENDRIL = rgb('b9b0a2'),
  CARP = rgb('b5605a'),
  RED = rgb('b03d28'),
  STONE = rgb('a89f8e'),
  LANTERN = rgb('c9ccc4'),
  LANTERN2 = rgb('7f8a92'),
  BEAM = rgb('2e3140'),
  NAVY = rgb('36406a'),
  PANEL = rgb('c9d2d4'),
  FRAME = rgb('b8452c'),
  LATTICE = rgb('e2dcc8'),
  PANE = rgb('8b979c'),
  DARK = rgb('241c1a'),
  BRICK = rgb('cb7f4e'),
  BRICK2 = rgb('a65238'),
  WHITE = rgb('d3cbc0'),
  CEMENT = rgb('b8ae9c'),
  WALL = rgb('a99e88'),
  STAIN = rgb('7d7566'),
  FLOOR = rgb('9c5a48'),
  STEP = rgb('a49b8c'),
  GLAZE = rgb('6f9c86'),
  BAMBOO = rgb('a9c3cf'),
  STELE = rgb('b7b3ab'),
  STELE2 = rgb('a5a098');

const range = (n) => Array.from({ length: n }, (_, i) => i);
const pick = (detail, ...v) => v[detail];
const lerp = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
const same = (p, q) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]) < 0.002;

/** Heights over the garden, common to both pavilions. */
const TERRACE = 3.85,
  EAVE = 7.95,
  ROOF1 = 9.35,
  BALCONY = 9.68,
  EAVE2 = 13.05,
  SKIRT = 14.65,
  RIDGEY = 16.9;
const GA = 3.2; // half the width of the gable at its foot

/** Half the width (W) and the depth (D) of the lower eaves, as mapped. */
const HAISHEN = { x: -1.345, z: 7.6, r: 0, W: 9.5, D: 8.36, brick: true };
const WENCHANG = { x: 5.26, z: -11, r: 0.034, W: 9.24, D: 9.24, brick: false };

function frameOf({ x, z, r }) {
  const c = Math.cos(r),
    s = Math.sin(r);
  const xz = (a, b) => [x + a * c - b * s, z + a * s + b * c];
  return {
    xz,
    p: (a, y, b) => {
      const [u, v] = xz(a, b);
      return [u, y, v];
    },
  };
}
const WORLD = frameOf({ x: 0, z: 0, r: 0 });
/** The four faces of a block, 0 front, 1 right, 2 back, 3 left, `o` out from its middle: P(u, y, d). */
const faceOf = (f, k, o) => ({
  P: (u, y, d) => (k === 0 ? f.p(u, y, o + d) : k === 1 ? f.p(o + d, y, -u) : k === 2 ? f.p(-u, y, -o - d) : f.p(-o - d, y, u)),
});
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
/** A box on a face: u0 to u1 along it, d0 to d1 out of it. */
function slab(out, slot, F, u0, u1, y0, y1, d0, d1, color, { sides = true, bottom = false } = {}) {
  const q = (...v) => quad4(out, slot, ...v.map((p) => F.P(...p)), color);
  q([u0, y0, d1], [u1, y0, d1], [u1, y1, d1], [u0, y1, d1]);
  if (!sides) return;
  q([u1, y0, d1], [u1, y0, d0], [u1, y1, d0], [u1, y1, d1]);
  q([u0, y0, d0], [u0, y0, d1], [u0, y1, d1], [u0, y1, d0]);
  q([u0, y1, d1], [u1, y1, d1], [u1, y1, d0], [u0, y1, d0]);
  if (bottom) q([u0, y0, d0], [u1, y0, d0], [u1, y0, d1], [u0, y0, d1]);
}
/** A bar from p to q, w wide and h high over the line. */
function bar(out, slot, f, p, q, w, h, color, drop = 0.05, under = false, w2 = w) {
  const l = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1,
    n = [-(q[2] - p[2]) / l / 2, (q[0] - p[0]) / l / 2];
  const c = (v, s, y) => {
    const k = s * (v === p ? w : w2);
    return [v[0] + n[0] * k, v[1] + y, v[2] + n[1] * k];
  };
  quad(out, slot, f, c(p, 1, -drop), c(q, 1, -drop), c(q, 1, h), c(p, 1, h), color);
  quad(out, slot, f, c(q, -1, -drop), c(p, -1, -drop), c(p, -1, h), c(q, -1, h), color);
  quad(out, slot, f, c(p, 1, h), c(q, 1, h), c(q, -1, h), c(p, -1, h), color);
  quad(out, slot, f, c(q, 1, -drop), c(q, -1, -drop), c(q, -1, h), c(q, 1, h), color);
  quad(out, slot, f, c(p, -1, -drop), c(p, 1, -drop), c(p, 1, h), c(p, -1, h), color);
  if (under) quad(out, slot, f, c(p, -1, -drop), c(q, -1, -drop), c(q, 1, -drop), c(p, 1, -drop), color);
}
/** A face with rectangular holes, their reveals and what lies behind them. */
function holed(out, slot, F, u0, u1, y0, y1, holes, color, { depth = 0.25, reveal = color, back = DARK } = {}) {
  const q = (s, a, b, c, d, dd, col) => b - a > 0.005 && d - c > 0.005 && quad4(out, s, F.P(a, c, dd), F.P(b, c, dd), F.P(b, d, dd), F.P(a, d, dd), col);
  let at = u0;
  for (const [a, b, l, h, behind = back] of holes) {
    q(slot, at, a, y0, y1, 0, color);
    q(slot, a, b, y0, l, 0, color);
    q(slot, a, b, h, y1, 0, color);
    quad4(out, slot, F.P(a, l, 0), F.P(b, l, 0), F.P(b, l, -depth), F.P(a, l, -depth), reveal);
    quad4(out, slot, F.P(a, h, -depth), F.P(b, h, -depth), F.P(b, h, 0), F.P(a, h, 0), reveal);
    quad4(out, slot, F.P(a, l, 0), F.P(a, l, -depth), F.P(a, h, -depth), F.P(a, h, 0), reveal);
    quad4(out, slot, F.P(b, l, -depth), F.P(b, l, 0), F.P(b, h, 0), F.P(b, h, -depth), reveal);
    q('glass', a, b, l, h, -depth, behind);
    at = b;
  }
  q(slot, at, u1, y0, y1, 0, color);
}
const block = (out, slot, f, a, b, y0, y1, color, o = {}) => box(out, slot, f, [-a, y0, -b], [a, y1, b], color, o);

// ---------------------------------------------------------------------------------- roofs

/**
 * One slope between an eave and the line above it: `e` and `t` hold the two ends of each, both ends of the eave turn up.
 * `y(s)` is the height from the top line (0) to the eave (1).
 */
function slopeOf({ e, t, y, lift = 0.42, tip = 0.12 }) {
  const L = Math.hypot(e[1][0] - e[0][0], e[1][1] - e[0][1]),
    dir = [(e[1][0] - e[0][0]) / L, (e[1][1] - e[0][1]) / L],
    n = [-dir[1], dir[0]],
    reach = L * 0.4;
  const at = (u, s) => {
    const P = lerp(lerp(t[0], t[1], u), lerp(e[0], e[1], u), s);
    const w0 = Math.pow(Math.max(0, 1 - (u * L) / reach), 2),
      w1 = Math.pow(Math.max(0, 1 - ((1 - u) * L) / reach), 2);
    const k = s * s * tip,
      w = w0 + w1;
    return [P[0] + (n[0] * w + dir[0] * (w1 - w0)) * k, y(s) + lift * w * s * s * s, P[1] + (n[1] * w + dir[1] * (w1 - w0)) * k];
  };
  const along = (v) => (v[0] - e[0][0]) * dir[0] + (v[1] - e[0][1]) * dir[1];
  const [l, r] = [along(t[0]), along(t[1])];
  // Where the line straight up from x metres along the eave is, and the height at which it starts.
  const uAt = (x, s) => (x - l * (1 - s)) / (r + (L - r) * s - l * (1 - s));
  const first = (x) => Math.max(x < l ? 1 - x / l : 0, x > r ? (x - r) / (L - r) : 0);
  return { L, at, uAt, first };
}
/** The rows of round tiles, `step` apart, and the pointed drip tiles between them. */
function ribs(out, f, S, rows, step) {
  const n = Math.round(S.L / step),
    d = S.L / n,
    w = 0.085;
  for (const k of range(n)) {
    const x = (k + 0.5) * d,
      s0 = S.first(x);
    if (s0 > 0.9) continue;
    const list = [s0, ...range(rows).map((j) => (j + 1) / rows).filter((s) => s > s0 + 0.06)];
    const P = (s, dx, dy) => {
      const q = S.at(Math.min(1, Math.max(0, S.uAt(x + dx, s))), s);
      return [q[0], q[1] + dy, q[2]];
    };
    for (let j = 0; j + 1 < list.length; j++) {
      const [a, b] = [list[j], list[j + 1]];
      quad(out, 'tile', f, P(b, -w, 0), P(b, 0, 0.1), P(a, 0, 0.1), P(a, -w, 0), RIB);
      quad(out, 'tile', f, P(b, 0, 0.1), P(b, w, 0), P(a, w, 0), P(a, 0, 0.1), RIB);
    }
    // Its round end, and the drip beside it.
    const e = (dx, dy) => P(1, dx, dy);
    tri(out, 'tile', f.p(...e(-w, 0)), f.p(...e(w, 0)), f.p(...e(0, 0.1)), RIDGE);
    if (k + 1 < n) tri(out, 'tile', f.p(...e(d / 2, -0.2)), f.p(...e(d - w, -0.02)), f.p(...e(w, -0.02)), DRIP);
  }
}
function drawSlope(out, f, S, detail, { inner, innerY }) {
  const cols = pick(detail, 2, 4, 8, 12),
    rows = pick(detail, 1, 1, 2, 3);
  const us = range(cols + 1).map((i) => {
    const v = (i / cols) * 2 - 1;
    return cols > 2 ? (1 + Math.sign(v) * (1 - Math.pow(1 - Math.abs(v), 1.3))) / 2 : i / cols;
  });
  const g = range(rows + 1).map((j) => us.map((u) => S.at(u, j / rows)));
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) patch(out, 'tile', f, g[j + 1][i], g[j + 1][i + 1], g[j][i + 1], g[j][i], detail === 3 ? TILE : lerp(TILE, RIB, 0.45));
  if (detail === 3) ribs(out, f, S, rows, 0.47);
  // The edge: tile ends, a red board, and the soffit back to the wall.
  const back = us.map((u) => lerp(inner[0], inner[1], u));
  const to = (i, k, dy) => {
    const p = g[rows][i],
      v = [back[i][0] - p[0], back[i][1] - p[2]],
      l = Math.hypot(...v) || 1;
    return [p[0] + (v[0] / l) * k, p[1] + dy, p[2] + (v[1] / l) * k];
  };
  const band = (r0, r1, slot, c) => {
    for (let i = 0; i < cols; i++) patch(out, slot, f, r1[i], r1[i + 1], r0[i + 1], r0[i], c);
  };
  const line = (k, dy) => us.map((_, i) => to(i, k, dy));
  const end = back.map(([a, b]) => [a, innerY, b]);
  const low = line(0.12, -0.36);
  if (detail < 2) band(g[rows], low, 'paint', FASCIA);
  else {
    band(g[rows], line(0.03, -0.08), 'tile', DRIP);
    band(line(0.03, -0.08), line(0.1, -0.12), 'paint', FASCIA);
    band(line(0.1, -0.12), low, 'paint', FASCIA);
  }
  band(low, end, 'paint', SOFFIT);
}
/** A flat-sided figure: a convex outline in the upright plane of `dir`, w thick. */
function plate(out, f, base, dir, w, outline, color, skip = 0) {
  const l = Math.hypot(...dir) || 1,
    [da, db] = [dir[0] / l, dir[1] / l];
  const P = ([u, y], s) => f.p(base[0] + da * u - db * s * (w / 2), base[1] + y, base[2] + db * u + da * s * (w / 2));
  const n = outline.length;
  for (let i = 1; i + 1 < n; i++) {
    tri(out, 'plaster', P(outline[0], 1), P(outline[i], 1), P(outline[i + 1], 1), color);
    tri(out, 'plaster', P(outline[0], -1), P(outline[i + 1], -1), P(outline[i], -1), color);
  }
  for (const i of range(n)) if (!skip || i % 2 === 0) quad4(out, 'plaster', P(outline[i], 1), P(outline[i], -1), P(outline[(i + 1) % n], -1), P(outline[(i + 1) % n], 1), color);
}
/** The open scrollwork on the end of a ridge, `h` high, curling back from its tip; a carp hangs at the lower ones. */
const SCROLL = [
  [[0.02, 0], [0.12, 0.22], [0.15, 0.48], [0.05, 0.72], [-0.15, 0.82], [-0.32, 0.72], [-0.33, 0.55], [-0.2, 0.5]],
  [[0.1, 0.62], [0.2, 0.82], [0.12, 1]],
  [[-0.02, 0.8], [-0.12, 0.98], [-0.28, 0.97]],
  [[0, 0.12], [-0.2, 0.34], [-0.42, 0.3], [-0.55, 0.42], [-0.72, 0.3], [-0.68, 0.16]],
  [[-0.5, 0.36], [-0.62, 0.6], [-0.5, 0.7]],
  [[-0.7, 0.24], [-0.92, 0.3], [-1.02, 0.12]],
];
function scroll(out, f, base, dir, h, detail, carp) {
  const strokes = detail === 3 ? SCROLL : [[[0, 0], [0.15, 0.48], [-0.15, 0.82], [-0.33, 0.55]], [[0, 0.12], [-0.42, 0.34], [-0.95, 0.1]]];
  const w = detail === 3 ? 0.045 : 0.07;
  for (const s of strokes)
    for (let i = 0; i + 1 < s.length; i++) {
      const [p, q] = [s[i], s[i + 1]].map((v) => [v[0] * h, v[1] * h]);
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
        n = [((p[1] - q[1]) / l) * w, ((q[0] - p[0]) / l) * w];
      plate(out, f, base, dir, w * 1.6, [[p[0] - n[0], p[1] - n[1]], [q[0] - n[0], q[1] - n[1]], [q[0] + n[0], q[1] + n[1]], [p[0] + n[0], p[1] + n[1]]], TENDRIL, 1);
    }
  if (!carp || detail < 3) return;
  plate(out, f, base, dir, 0.2, [[0.1, -0.35], [0.26, -0.1], [0.3, 0.2], [0.22, 0.45], [0.08, 0.3], [0.04, 0]], CARP);
  plate(out, f, base, dir, 0.1, [[0.1, -0.35], [0.02, -0.62], [0.2, -0.55], [0.17, -0.3]], TENDRIL);
}
/** The plastered ridge down a corner of a roof, turned up at its end. */
function hip(out, f, S, detail, from = 0) {
  const n = pick(detail, 1, 2, 4, 6);
  const P = (s) => {
    const v = S.at(1, from + (1 - from) * s);
    return [v[0], v[1] + 0.3 * Math.pow(s, 7), v[2]];
  };
  for (const j of range(n)) bar(out, 'plaster', f, P(j / n), P((j + 1) / n), 0.3, 0.27, RIDGE, 0.1);
  if (detail < 2) return;
  const p = P(1),
    q = P(0.8),
    dir = [p[0] - q[0], p[2] - q[2]],
    l = Math.hypot(...dir);
  scroll(out, f, [p[0] - (dir[0] / l) * 0.12, p[1] + 0.2, p[2] - (dir[1] / l) * 0.12], dir, 1.25, detail, true);
}
/** Four slopes round a block, from the eaves (wa, wb) up to (ta, tb). */
function skirt(out, f, [wa, wb], [ta, tb], [ia, ib], innerY, top, eave, detail) {
  const y = (s) => top - (top - eave) * (s + 0.22 * s * (1 - s));
  const c = (a, b) => [[-a, b], [a, b], [a, -b], [-a, -b]];
  const [E, T, I] = [c(wa, wb), c(ta, tb), c(ia, ib)];
  for (const i of range(4)) {
    const j = (i + 1) % 4;
    const S = slopeOf({ e: [E[i], E[j]], t: [T[i], T[j]], y });
    drawSlope(out, f, S, detail, { inner: [I[i], I[j]], innerY });
    if (detail > 0) hip(out, f, S, detail);
  }
}
/** The profile of the roof over the gable, x from the ridge. */
const gableY = (x) => 15 + (RIDGEY - 15) * Math.pow(Math.max(0, 1 - x / 3.6), 1.4);
const EDGE = 3.45;
/** The upper part of the hip-and-gable roof, its ridge front to back, with a swallowtail at each end. */
function gableRoof(out, f, zg, detail) {
  const n = pick(detail, 2, 3, 5, 8),
    v = zg + 0.32,
    xs = range(n + 1).map((i) => (EDGE * i) / n);
  for (const s of [1, -1]) {
    for (const i of range(n)) {
      const [p, q] = [xs[i], xs[i + 1]];
      const Q = (slot, y0, y1, l, r, c) => quad(out, slot, f, [s * q, y1, s > 0 ? l : r], [s * q, y1, s > 0 ? r : l], [s * p, y0, s > 0 ? r : l], [s * p, y0, s > 0 ? l : r], c);
      Q('tile', gableY(p) - 0.12, gableY(q) - 0.12, v, -v, detail === 3 ? TILE : lerp(TILE, RIB, 0.45));
      if (detail === 3) {
        const m = Math.round((2 * v - 0.6) / 0.47);
        for (const k of range(m)) {
          const b = -v + 0.3 + ((k + 0.5) * (2 * v - 0.6)) / m,
            y = (x, dy) => gableY(x) - 0.12 + dy;
          quad(out, 'tile', f, [s * q, y(q, 0), b + s * 0.085], [s * q, y(q, 0.1), b], [s * p, y(p, 0.1), b], [s * p, y(p, 0), b + s * 0.085], RIB);
          quad(out, 'tile', f, [s * q, y(q, 0.1), b], [s * q, y(q, 0), b - s * 0.085], [s * p, y(p, 0), b - s * 0.085], [s * p, y(p, 0.1), b], RIB);
        }
      }
      for (const e of [1, -1]) {
        // The gable, the moulding under the verge and the ridge along it.
        const B = (x, y, b) => [s * x, y, e * b];
        const turn = (m) => (s * e > 0 ? m : [m[1], m[0], m[3], m[2]]);
        quad(out, 'plaster', f, ...turn([B(p, SKIRT - 0.1, zg), B(q, SKIRT - 0.1, zg), B(q, gableY(q) - 0.2, zg), B(p, gableY(p) - 0.2, zg)]), GREY);
        const step = (b0, b1, y0, y1, c) => {
          quad(out, 'plaster', f, ...turn([B(p, gableY(p) + y0, b1), B(q, gableY(q) + y0, b1), B(q, gableY(q) + y1, b1), B(p, gableY(p) + y1, b1)]), c);
          quad(out, 'plaster', f, ...turn([B(p, gableY(p) + y0, b0), B(q, gableY(q) + y0, b0), B(q, gableY(q) + y0, b1), B(p, gableY(p) + y0, b1)]), c);
        };
        if (detail === 0) {
          step(zg - 0.05, v, -0.4, 0, GREY2);
          continue;
        }
        step(zg - 0.02, zg + 0.16, -0.5, -0.24, GREY3);
        step(zg + 0.1, v, -0.26, 0.12, GREY2);
        quad(out, 'plaster', f, ...turn([B(p, gableY(p) + 0.12, v), B(q, gableY(q) + 0.12, v), B(q, gableY(q) + 0.12, v - 0.45), B(p, gableY(p) + 0.12, v - 0.45)]), GREY2);
        if (detail > 1) quad(out, 'plaster', f, ...turn([B(q, gableY(q) - 0.12, v - 0.45), B(p, gableY(p) - 0.12, v - 0.45), B(p, gableY(p) + 0.12, v - 0.45), B(q, gableY(q) + 0.12, v - 0.45)]), GREY2);
      }
    }
    // The lower edge over the skirt.
    const [l, r] = s > 0 ? [v, -v] : [-v, v];
    quad(out, 'plaster', f, [s * EDGE, SKIRT - 0.15, l], [s * EDGE, SKIRT - 0.15, r], [s * EDGE, gableY(EDGE) - 0.1, r], [s * EDGE, gableY(EDGE) - 0.1, l], GREY2);
    if (detail < 2) continue;
    for (const e of [1, -1]) {
      // The ends of the verge: closed, with a block that carries the scrollwork.
      const b = [e * (v - 0.45), e * v].sort((p, q) => p - q);
      const a = [s * 2.72, s * 3.2].sort((p, q) => p - q);
      box(out, 'plaster', f, [a[0], 15.05, b[0]], [a[1], 15.42, b[1]], GREY);
      const end = [s * (EDGE - 0.02), s * (EDGE + 0.08)].sort((p, q) => p - q);
      box(out, 'plaster', f, [end[0], gableY(EDGE) - 0.3, b[0] + 0.01], [end[1], gableY(EDGE) + 0.13, b[1] - 0.01], GREY2, { bottom: true });
      const c = [[2.2, 15.42], [2.8, 15.4], [3.2, 15.46], [3.5, 15.68]];
      for (let i = 0; i < 3; i++) bar(out, 'plaster', f, [s * c[i][0], c[i][1], e * (v - 0.2)], [s * c[i + 1][0], c[i + 1][1], e * (v - 0.2)], 0.32, 0.1, GREY2, 0.06, true);
      scroll(out, f, [s * 3.4, 15.7, e * (v - 0.2)], [s, 0], 0.85, detail, false);
    }
  }
  for (const e of [1, -1]) {
    if (detail < 2) break;
    // The plaster face in the point of the gable.
    const F = faceOf(f, e > 0 ? 0 : 2, zg);
    const m = detail === 3 ? 10 : 6;
    const ring = (r, d) => range(m).map((i) => F.P(r * Math.cos((i * 2 * Math.PI) / m), 15.98 + 1.15 * r * Math.sin((i * 2 * Math.PI) / m), d));
    const cap = (r, d, c, k = 0) => {
      const [p, q] = [ring(r, d), ring(r * 1.12, k)];
      for (let i = 1; i + 1 < m; i++) tri(out, 'plaster', p[0], p[i], p[i + 1], c);
      for (const i of range(m)) quad4(out, 'plaster', q[i], q[(i + 1) % m], p[(i + 1) % m], p[i], c);
    };
    cap(0.42, 0.1, GREY2);
    if (detail === 3) cap(0.24, 0.17, GREY, 0.1);
  }
  // The ridge, hollow in the middle, its ends drawn up into tall blades.
  const m = pick(detail, 4, 6, 10, 16),
    R = v + 0.35;
  const yr = (t) => RIDGEY - 0.1 + 1.75 * Math.pow(Math.abs(t), 6);
  for (const i of range(m)) {
    const [t0, t1] = [(i / m) * 2 - 1, ((i + 1) / m) * 2 - 1];
    const w = (t) => 0.42 - 0.16 * Math.pow(Math.abs(t), 6);
    bar(out, 'plaster', f, [0, yr(t0), t0 * R], [0, yr(t1), t1 * R], w(t0), 0.4, i % 2 && detail === 3 ? RIDGE : GREY2, 0.3, true, w(t1));
  }
}

// ---------------------------------------------------------------------------------- floors

/** A window in the shape of an unrolled scroll with bars like bamboo, in a hole u +- 1.5 wide from 5.35 to 7.25. */
function scrollWindow(out, F, u, detail, wall, slot) {
  const n = detail === 3 ? 14 : 8;
  const wave = (t) => 0.17 * Math.sin(2 * Math.PI * 0.95 * (1 - t));
  const [x0, x1, w] = [u - 1.5, u + 1.5, 0.2];
  const q = (s, p, col) => quad4(out, s, ...p.map((v) => F.P(...v)), col);
  for (const i of range(n)) {
    const [s, t] = [i / n, (i + 1) / n],
      [a, b] = [x0 + 3 * s, x0 + 3 * t];
    const [ta, tb, ba, bb] = [7.05 + wave(s), 7.05 + wave(t), 5.55 + wave(s), 5.55 + wave(t)];
    q(slot, [[a, ta, 0], [b, tb, 0], [b, 7.25, 0], [a, 7.25, 0]], wall);
    q(slot, [[a, 5.35, 0], [b, 5.35, 0], [b, bb, 0], [a, ba, 0]], wall);
    q('plaster', [[a, ta - w, 0.06], [b, tb - w, 0.06], [b, tb, 0.06], [a, ta, 0.06]], STONE);
    q('plaster', [[a, ba, 0.06], [b, bb, 0.06], [b, bb + w, 0.06], [a, ba + w, 0.06]], STONE);
    q('plaster', [[a, ta - w, -0.3], [b, tb - w, -0.3], [b, tb - w, 0.06], [a, ta - w, 0.06]], STONE);
    q('plaster', [[a, ba + w, 0.06], [b, bb + w, 0.06], [b, bb + w, -0.3], [a, ba + w, -0.3]], STONE);
    if (detail < 3) continue;
    q('plaster', [[a, ta, 0.06], [b, tb, 0.06], [b, tb, 0], [a, ta, 0]], STONE);
    q('plaster', [[a, ba, 0], [b, bb, 0], [b, bb, 0.06], [a, ba, 0.06]], STONE);
  }
  slab(out, 'plaster', F, x0, x0 + w, 5.55 + wave(0), 7.05 + wave(0), -0.3, 0.06, STONE);
  slab(out, 'plaster', F, x1 - w, x1, 5.55 + wave(1), 7.05 + wave(1), -0.3, 0.06, STONE);
  const m = detail === 3 ? 11 : 7;
  for (const i of range(m)) {
    const t = (i + 0.6) / (m + 0.2),
      x = x0 + w + (3 - 2 * w) * t,
      k = (x - x0) / 3;
    const [cx, , cz] = F.P(x, 0, -0.15);
    if (detail === 3) lathe(out, 'paint', [cx, cz], [[5.7 + wave(k), 0.06, 0.06], [6.25, 0.052, 0.052], [6.9 + wave(k), 0.06, 0.06]], 5, BAMBOO, { capTop: false });
    else slab(out, 'paint', F, x - 0.06, x + 0.06, 5.7 + wave(k), 6.9 + wave(k), -0.2, -0.1, BAMBOO);
  }
}
function groundFloor(out, f, P, detail) {
  const [wa, wb] = [P.W - 3.42, P.D - 3.22],
    top = 8.3,
    slot = P.brick ? 'brick' : 'plaster',
    color = P.brick ? BRICK : WHITE;
  const y0 = detail > 0 ? TERRACE - 0.05 : TERRACE - 0.5;
  if (detail < 2) block(out, slot, f, wa, wb, y0, top, color, { top: false });
  else
    for (const k of range(4)) {
      const half = k % 2 ? wb : wa,
        F = faceOf(f, k, k % 2 ? wa : wb);
      const door = k === (P.brick ? 2 : 0);
      if (door) {
        holed(out, slot, F, -half, half, y0, top, [[-0.95, 0.95, TERRACE, 6.6, RED]], color, { depth: 0.35 });
        slab(out, 'plaster', F, -1.2, 1.2, 6.6, 6.9, -0.05, 0.1, STONE, { bottom: true });
        for (const s of [-1, 1]) slab(out, 'plaster', F, s * 1.08 - 0.13, s * 1.08 + 0.13, TERRACE, 6.6, -0.05, 0.08, STONE);
        if (detail === 3) {
          slab(out, 'paint', F, -0.03, 0.03, TERRACE, 6.6, -0.35, -0.3, DARK);
          for (const s of [-1, 1]) {
            slab(out, 'paint', F, s * 0.48 - 0.34, s * 0.48 + 0.34, 4.1, 4.9, -0.35, -0.31, FRAME);
            slab(out, 'paint', F, s * 0.48 - 0.34, s * 0.48 + 0.34, 5.1, 6.4, -0.35, -0.31, FRAME);
          }
        }
        continue;
      }
      const holes = [[-1.5, 1.5, 5.35, 7.25]];
      if (k === 0) holes.push([4.2, 5, 6.85, 7.6, rgb('2c4a44')]);
      holed(out, slot, F, -half, half, y0, top, holes, color, { depth: 0.45 });
      scrollWindow(out, F, 0, detail, color, slot);
      if (k === 0 && detail === 3) for (const i of range(4)) slab(out, 'paint', F, 4.26 + i * 0.2, 4.34 + i * 0.2, 6.85, 7.6, -0.2, -0.12, GLAZE);
    }
  // The columns: stone below, painted wood above, and a painted beam over them.
  const [ca, cb] = [P.W - 1.62, P.D - 1.62];
  columns(out, f, [ca, cb], [2.72, cb / 3], TERRACE, 6.66, 7.75, detail);
}
/** Twelve columns round a rectangle, the beams over them, and the carved posts that hang before their heads. */
function columns(out, f, [ca, cb], [ma, mb], y0, y1, y2, detail) {
  if (detail === 0) return;
  const n = pick(detail, 4, 4, 6, 10),
    r = 0.19;
  const list = [];
  for (const s of [1, -1]) {
    for (const a of [-ca, -ma, ma, ca]) list.push([a, s * cb, 0, s]);
    for (const b of [-mb, mb]) list.push([s * ca, b, s, 0]);
  }
  for (const [a, b] of list) {
    if (detail === 1) {
      box(out, 'paint', f, [a - r, y0, b - r], [a + r, y2, b + r], y1 > y0 ? STONE : RED, { top: false });
      continue;
    }
    if (y1 > y0) lathe(out, 'plaster', f.xz(a, b), [[y0, r, r], [y1, r * 0.95, r * 0.95]], n, STONE, { capTop: false });
    lathe(out, 'paint', f.xz(a, b), [[Math.max(y0, y1), r * 0.95, r * 0.95], [y2, r * 0.95, r * 0.95]], n, RED, { capTop: false });
  }
  if (detail < 2) return;
  const h = 0.3;
  for (const s of [1, -1]) {
    box(out, 'paint', f, [-ca, y2 - h, s * cb - 0.09], [ca, y2 + 0.15, s * cb + 0.09], BEAM, { bottom: true, top: false });
    box(out, 'paint', f, [s * ca - 0.09, y2 - h, -cb], [s * ca + 0.09, y2 + 0.15, cb], BEAM, { bottom: true, top: false });
  }
  const posts = list.map(([a, b, na, nb]) => [a + na * 0.36, b + nb * 0.36]);
  for (const s of [1, -1]) for (const t of [1, -1]) posts.push([s * ca + s * 0.36, t * cb], [s * (ca + 0.85), t * (cb + 0.85)]);
  for (const p of posts) {
    const c = f.xz(...p),
      y = y2 - 0.72;
    if (detail === 2) lathe(out, 'paint', c, [[y, 0.1, 0.1], [y + 0.3, 0.17, 0.17], [y2 + 0.2, 0.12, 0.12]], 4, LANTERN, { capTop: false, capBottom: true });
    else {
      lathe(out, 'paint', c, [[y, 0.08, 0.08], [y + 0.12, 0.16, 0.16], [y + 0.3, 0.17, 0.17], [y + 0.36, 0.12, 0.12]], 6, LANTERN, { capTop: false, capBottom: true });
      lathe(out, 'paint', c, [[y + 0.36, 0.14, 0.14], [y2 + 0.25, 0.14, 0.14]], 4, LANTERN2, { capTop: false });
    }
  }
}
function upperFloor(out, f, P, detail) {
  const [ra, rb] = [P.W - 3.07, P.D - 3.07],
    [ca, cb] = [P.W - 4.25, P.D - 4.25],
    top = 13.3;
  // The balcony over the lower roof.
  block(out, 'plaster', f, ra + 0.1, rb + 0.1, ROOF1 - 0.35, BALCONY, CEMENT, { topColor: CEMENT });
  if (detail < 2) block(out, 'paint', f, ca, cb, BALCONY - 0.05, top, detail === 0 ? rgb('5a4a62') : NAVY, { top: false });
  if (detail < 2) {
    for (const k of range(4)) {
      const [half, o] = k % 2 ? [cb, ca] : [ca, cb],
        F = faceOf(f, k, o);
      slab(out, 'paint', F, -half * 0.86, half * 0.86, 11.1, 12.5, 0, 0.05, FRAME, { sides: false });
      if (detail === 1) for (const u of k % 2 ? [-0.66, 0, 0.66] : [-0.77, -0.33, 0.33, 0.77]) slab(out, 'glass', F, u * half - 0.5, u * half + 0.5, 11.2, 12.4, 0, 0.1, PANE, { sides: false });
      if (detail === 1) slab(out, 'paint', faceOf(f, k, k % 2 ? ra : rb), -(k % 2 ? rb : ra), k % 2 ? rb : ra, BALCONY, 10.42, -0.06, 0.05, CEMENT);
    }
    if (detail === 1) columns(out, f, [ca, cb], [2.7, cb / 3], BALCONY, 0, top, 1);
    return;
  }
  for (const k of range(4)) {
    const [half, o, mid] = k % 2 ? [cb, ca, cb / 3] : [ca, cb, 2.7],
      F = faceOf(f, k, o - 0.05);
    const wins = k % 2 ? [[-2 * mid - 0.62, 0.02 - 1.4 * mid + 0.55], [-0.62, 0.62], [1.4 * mid - 0.57, 2 * mid + 0.62]] : [[-4.65, -3.45], [-2.45, -1.05], [1.05, 2.45], [3.45, 4.65]];
    if (k % 2) for (const [i, c] of [-2 * mid, 0, 2 * mid].entries()) wins[i] = [c - 0.62, c + 0.62];
    const holes = wins.map(([a, b]) => [a, b, 11.1, 12.5, PANE]);
    if (k === 0) holes.splice(2, 0, [-0.68, 0.68, BALCONY, 12.6, DARK]);
    if (k === 2) holes.splice(2, 0, [-0.68, 0.68, BALCONY, 12.6, NAVY]);
    holed(out, 'paint', F, -half, half, BALCONY - 0.05, top, holes, NAVY, { depth: 0.12 });
    for (const [a, b] of wins) {
      leaves(out, F, a, b, detail);
      // The painted panels under the windows.
      if (detail === 3) for (const s of [0, 1]) slab(out, 'paint', F, a + (s * (b - a)) / 2 + 0.05, a + ((s + 1) * (b - a)) / 2 - 0.05, 9.85, 10.85, 0, 0.04, PANEL);
      else slab(out, 'paint', F, a, b, 9.85, 10.85, 0, 0.04, PANEL, { sides: false });
    }
    if (k % 2 === 0 && detail === 3) for (const s of [1, -1]) for (const u of [3.06, 4.93]) slab(out, 'paint', F, s * u - 0.09, s * u + 0.09, 11, 12.5, 0, 0.04, PANEL);
  }
  columns(out, f, [ca, cb], [2.7, cb / 3], BALCONY, 0, 12.95, detail);
  balcony(out, f, [ra, rb], detail);
}
/** Two window leaves in red frames with cream lattice. */
function leaves(out, F, a, b, detail) {
  const m = (a + b) / 2;
  const s = (u0, u1, y0, y1, d0, d1, c) => slab(out, 'paint', F, u0, u1, y0, y1, d0, d1, c, { bottom: detail === 3 });
  for (const [u0, u1] of [[a - 0.05, a + 0.06], [m - 0.06, m + 0.06], [b - 0.06, b + 0.05]]) s(u0, u1, 11.05, 12.55, -0.12, 0.05, FRAME);
  s(a, b, 11.02, 11.13, -0.12, 0.05, FRAME);
  s(a, b, 12.45, 12.56, -0.12, 0.05, FRAME);
  if (detail < 3) return;
  for (const [l, r] of [[a + 0.06, m - 0.06], [m + 0.06, b - 0.06]]) {
    const c = (l + r) / 2;
    s(l, r, 12.12, 12.2, -0.12, 0, FRAME);
    const strip = (u0, u1, y0, y1) => slab(out, 'paint', F, u0, u1, y0, y1, -0.12, -0.06, LATTICE, { sides: false });
    for (const [y0, y1] of [[11.17, 11.24], [11.98, 12.05], [11.6, 11.65], [12.26, 12.3], [12.38, 12.42]]) strip(l + 0.05, r - 0.05, y0, y1);
    for (const u of [l + 0.09, r - 0.09]) strip(u - 0.025, u + 0.025, 11.24, 11.98);
    strip(c - 0.015, c + 0.015, 11.24, 11.98);
  }
}
/** The balcony: cement rails and posts, balusters of green glazed clay between them. */
function balcony(out, f, [ra, rb], detail) {
  for (const k of range(4)) {
    const [half, o, mid] = k % 2 ? [rb, ra, rb / 3] : [ra, rb, 2.7],
      F = faceOf(f, k, o - 0.12);
    slab(out, 'plaster', F, -half, half, 10.28, 10.42, -0.12, 0.12, CEMENT, { bottom: true });
    if (k % 2 === 0) quad4(out, 'plaster', F.P(half, 10.28, -0.12), F.P(-half, 10.28, -0.12), F.P(-half, 10.42, -0.12), F.P(half, 10.42, -0.12), CEMENT);
    const posts = [-half + 0.12, -mid, mid, half - 0.12];
    for (const [i, u] of posts.entries()) {
      if (i === 3) continue;
      const c = F.P(u, 0, 0);
      extrude(out, 'plaster', outwardRing([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => [c[0] + s * 0.13, c[2] + t * 0.13])), BALCONY, 10.48, CEMENT);
      if (i === 0 && detail === 3) lathe(out, 'plaster', [c[0], c[2]], [[10.48, 0.06, 0.06], [10.6, 0.1, 0.1], [10.72, 0, 0]], 6, CEMENT);
    }
    for (const i of range(3)) {
      const [u0, u1] = [posts[i] + 0.13, posts[i + 1] - 0.13],
        n = Math.max(2, Math.round((u1 - u0) / (detail === 3 ? 0.48 : 0.8)));
      for (const j of range(n)) {
        const c = F.P(u0 + ((j + 0.5) * (u1 - u0)) / n, 0, 0);
        const rows = detail === 3 ? [[BALCONY, 0.06, 0.06], [9.84, 0.09, 0.09], [10.05, 0.04, 0.04], [10.28, 0.075, 0.075]] : [[BALCONY, 0.09, 0.09], [10.28, 0.06, 0.06]];
        lathe(out, 'paint', [c[0], c[2]], rows, detail === 3 ? 5 : 4, GLAZE, { capTop: false });
      }
    }
  }
}

// ---------------------------------------------------------------------------------- terrace

/** The terrace round both pavilions; the edge from [1] to [2] is open for the stairs at its south end. */
const PLAN = [[-9.8, 15.2], [7.1, 15.2], [7.1, -2.58], [13.32, -2.37], [13.89, -19.06], [-2.8, -19.63], [-3.3, 0], [-9.8, 0]];
const STAIR = { x0: 7.1, x1: 14.6, z0: 12.7, z1: 15.2 };
/** A wall of openwork brick between cement posts, from p to q at height y. */
function lattice(out, p, q, y, detail, { step = 2.74, last = true } = {}) {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const at = (u, yy, d) => [p[0] + ((q[0] - p[0]) * u) / L - ((q[1] - p[1]) * d) / L, yy, p[1] + ((q[1] - p[1]) * u) / L + ((q[0] - p[0]) * d) / L];
  const F = { P: (u, yy, d) => at(u, y + yy, d) };
  const both = (slot, u0, u1, y0, y1, d, color, top = true) => {
    slab(out, slot, F, u0, u1, y0, y1, -d, d, color, { sides: top });
    quad4(out, slot, F.P(u1, y0, -d), F.P(u0, y0, -d), F.P(u0, y1, -d), F.P(u1, y1, -d), color);
  };
  if (detail === 1) return both('brick', 0, L, 0, 1.12, 0.12, lerp(BRICK2, CEMENT, 0.35));
  const n = Math.max(1, Math.round(L / step)),
    w = L / n;
  both('plaster', 0, L, 0, 0.1, 0.13, CEMENT);
  both('plaster', 0, L, 0.97, 1.12, 0.15, CEMENT);
  quad4(out, 'plaster', F.P(0, 0.97, -0.15), F.P(L, 0.97, -0.15), F.P(L, 0.97, 0.15), F.P(0, 0.97, 0.15), CEMENT);
  for (const i of range(n + (last ? 1 : 0))) both('plaster', i * w - 0.15, i * w + 0.15, 0, 1.2, 0.17, CEMENT);
  for (const i of range(n)) {
    const [a, b] = [i * w + 0.15, (i + 1) * w - 0.15];
    if (detail === 2) {
      both('brick', a, b, 0.1, 0.97, 0.05, BRICK2, false);
      continue;
    }
    // Bricks laid with gaps, each course over the gaps of the one below.
    const m = Math.max(2, Math.round((b - a) / 0.42)),
      d = (b - a) / m;
    for (const j of range(4)) {
      const [y0, y1] = [0.1 + j * 0.2175, 0.1 + (j + 1) * 0.2175];
      for (const k of range(m + (j % 2))) {
        const c = a + (k + (j % 2 ? 0 : 0.5)) * d;
        const [u0, u1] = [Math.max(a, c - d * 0.31), Math.min(b, c + d * 0.31)];
        const e = (k + 2 * j) % 3 ? BRICK2 : BRICK;
        const P = (u, v, s) => F.P(u, v, s * 0.07);
        quad4(out, 'brick', P(u0, y0, 1), P(u1, y0, 1), P(u1, y1, 1), P(u0, y1, 1), e);
        quad4(out, 'brick', P(u1, y0, -1), P(u0, y0, -1), P(u0, y1, -1), P(u1, y1, -1), e);
        if (u1 < b) quad4(out, 'brick', P(u1, y0, 1), P(u1, y0, -1), P(u1, y1, -1), P(u1, y1, 1), e);
        if (u0 > a) quad4(out, 'brick', P(u0, y0, -1), P(u0, y0, 1), P(u0, y1, 1), P(u0, y1, -1), e);
        // Tops and undersides over the gaps.
        quad4(out, 'brick', P(u0, y1, 1), P(u1, y1, 1), P(u1, y1, -1), P(u0, y1, -1), e);
      }
    }
  }
}
function terrace(out, detail) {
  const ring = outwardRing(PLAN);
  if (detail < 2) extrude(out, 'plaster', ring, -2, TERRACE, WALL, { topColor: FLOOR });
  else {
    extrude(out, 'plaster', ring, -2, 0.55, STAIN, { top: false });
    extrude(out, 'plaster', ring, 0.55, 1.2, lerp(STAIN, WALL, 0.55), { top: false });
    extrude(out, 'plaster', ring, 1.2, TERRACE, WALL, { topColor: FLOOR });
  }
  // Stairs down to the east from the corner of the front terrace.
  const { x0, x1, z0, z1 } = STAIR,
    n = pick(detail, 1, 1, 12, 24),
    run = x1 - x0;
  const yAt = (x) => TERRACE * (1 - (x - x0) / run);
  if (detail < 2) quad4(out, 'plaster', [x0, TERRACE, z1], [x1, 0, z1], [x1, 0, z0], [x0, TERRACE, z0], STEP);
  else
    for (const i of range(n)) {
      const [a, b] = [x0 + (run * i) / n, x0 + (run * (i + 1)) / n],
        [y, yy] = [TERRACE * (1 - i / n), TERRACE * (1 - (i + 1) / n)];
      quad4(out, 'plaster', [a, yy, z1], [a, yy, z0], [a, y, z0], [a, y, z1], STEP);
      if (i + 1 < n) quad4(out, 'plaster', [a, yy, z1], [b, yy, z1], [b, yy, z0], [a, yy, z0], STEP);
    }
  for (const [z, s] of [[z1, 1], [z0, -1]]) {
    const v = [[x0, -2, z], [x1, -2, z], [x1, 0, z], [x0, TERRACE, z]];
    quad4(out, 'plaster', ...(s > 0 ? v : [v[1], v[0], v[3], v[2]]), WALL);
  }
  quad4(out, 'plaster', [x1, -2, z1], [x1, -2, z0], [x1, 0, z0], [x1, 0, z1], WALL);
  // The wall that goes on to the west behind the steles.
  abox(out, [-15.4, -1.5, 14.8], [-9.8, 3.4, 15.15], detail > 1 ? STAIN : WALL);
  if (detail > 1) abox(out, [-15.45, 3.4, 14.72], [-9.8, 3.55, 15.23], CEMENT, true);
  steles(out, detail);
  if (detail === 0) return;
  const o = 0.2; // the parapet stands on the edge
  const [A, B, C, D, E, F, G, H] = PLAN;
  lattice(out, [A[0] + o, A[1] - o], [B[0] - o, B[1] - o], TERRACE, detail);
  lattice(out, [B[0] - o, z0], [C[0] - o, C[1] - o], TERRACE, detail);
  lattice(out, [C[0] - o, C[1] - o], [D[0] - o, D[1] - o], TERRACE, detail, { last: false });
  lattice(out, [D[0] - o, D[1] - o], [E[0] - o, E[1] + o], TERRACE, detail);
  lattice(out, [E[0] - o, E[1] + o], [F[0] + o, F[1] + o], TERRACE, detail, { last: false });
  lattice(out, [F[0] + o, F[1] + o], [G[0] + o, G[1] + o], TERRACE, detail);
  lattice(out, [G[0] + o, G[1] + o], [H[0] + o, H[1] + o], TERRACE, detail, { last: false });
  lattice(out, [H[0] + o, H[1] + o], [A[0] + o, A[1] - o], TERRACE, detail, { last: false });
  // Stepped parapets beside the stairs.
  const m = 5;
  for (const i of range(m)) {
    const [a, b] = [x0 + 0.1 + (run * i) / m, x0 + 0.1 + (run * (i + 1)) / m],
      y = yAt(b) + 0.15;
    for (const z of [z1 - 0.2, z0 + 0.2]) {
      lattice(out, [a, z], [b, z], y, detail, { step: 1.5 });
      if (detail > 1) abox(out, [a, y - TERRACE / m, z - 0.13], [b, y + 0.02, z + 0.13], WALL);
    }
  }
}
function abox(out, lo, hi, color, bottom = false) {
  box(out, 'plaster', WORLD, lo, hi, color, { bottom });
}
/** Nine imperial steles of dressed stone in a row before the terrace. */
function steles(out, detail) {
  for (const i of range(9)) {
    const x = -13.45 + i * 3.05,
      z = 16.35;
    const shape = [[-0.78, 0.1], [0.78, 0.1], [0.78, 3], [0.5, 3.35], [-0.5, 3.35], [-0.78, 3]];
    if (detail === 0) {
      abox(out, [x - 0.78, -0.5, z - 0.17], [x + 0.78, 3.3, z + 0.17], STELE);
      continue;
    }
    plate(out, WORLD, [x, 0, z], [1, 0], 0.34, shape, STELE);
    abox(out, [x - 0.95, -0.8, z - 0.4], [x + 0.95, 0.18, z + 0.4], STELE2);
    if (detail < 2) continue;
    const F = faceOf(WORLD, 0, z + 0.17),
      G = { P: (u, y, d) => F.P(u + x, y, d) };
    slab(out, 'plaster', G, -0.26, 0.26, 2.72, 3.2, 0, 0.05, STELE2, { bottom: true });
    if (detail < 3) continue;
    // Dragons in low relief either side of the title, and a raised border.
    for (const s of [-1, 1]) {
      slab(out, 'plaster', G, s * 0.72 - 0.05, s * 0.72 + 0.05, 0.2, 2.72, 0, 0.03, STELE2);
      for (const [u, y, r] of [[0.42, 3.02, 0.13], [0.6, 2.88, 0.11], [0.38, 2.78, 0.08]]) {
        const P = (k, d, rr) => G.P(s * u + rr * Math.cos((k * Math.PI) / 3), y + rr * Math.sin((k * Math.PI) / 3), d);
        for (const k of range(6)) {
          tri(out, 'plaster', G.P(s * u, y, 0.08), P(k, 0.05, r * 0.7), P(k + 1, 0.05, r * 0.7), STELE2);
          quad4(out, 'plaster', P(k, 0, r), P(k + 1, 0, r), P(k + 1, 0.05, r * 0.7), P(k, 0.05, r * 0.7), STELE2);
        }
      }
    }
    slab(out, 'plaster', G, -0.72, 0.72, 2.6, 2.68, 0, 0.03, STELE2);
  }
}

function build(out, detail) {
  terrace(out, detail);
  for (const P of [HAISHEN, WENCHANG]) {
    const f = frameOf(P),
      { W, D } = P;
    groundFloor(out, f, P, detail);
    skirt(out, f, [W, D], [W - 3.07, D - 3.07], [W - 3.42, D - 3.22], 7.8, ROOF1, EAVE, detail);
    upperFloor(out, f, P, detail);
    const zg = D - 6;
    skirt(out, f, [W - 2.45, D - 2.45], [GA, zg], [W - 4.25, D - 4.25], 13, SKIRT, EAVE2, detail);
    gableRoof(out, f, zg, detail);
  }
}
const wrap = (detail, maxTriangles) => layered(outward((out) => build(out, detail), { maxTriangles }), { over: ['plaster', 'brick', 'glass', 'tile', 'paint'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
