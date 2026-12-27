/**
 * Fairmont Hotel Vancouver (Archibald & Schofield, 1928-1939): the third Hotel Vancouver, a château of grey stone under
 * very steep copper roofs. Two long wings to Burrard and Hornby Street step back twice and hold the body between them,
 * which rises behind a forecourt block on West Georgia Street to a corbelled arcade, stone dormers, a great hipped roof
 * with an octagonal chimney on its ridge, and two pointed roofs beside it. Its rear is buff brick over low service blocks.
 *
 * Frame (footprint.json): +Z to West Georgia Street (north-east), +X to Burrard Street, Y = 0 the pavement at the corner.
 * Plan from OpenStreetMap, every height from the province's open lidar; storeys are 3.3 m from the forecourt roof at 17.3 m.
 * `mass` makes a closed block with its parapet, `grid` a wall with its windows. The wings are mirrored about x = 0
 * (s = 1 Burrard Street, -1 Hornby Street). Levels: 0 skyline … 3 closeup.
 */
export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  deck: { slot: 'roof', graph: 'membrane', roughness: 0.95 },
  copper: { slot: 'roof', localRef: 'palette:#94c9b4', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#2e3438', roughness: 0.25 },
};
const STONE = rgb('beb9ae'),
  PALE = rgb('c9c4b9'),
  DARK = rgb('9b9387'),
  BASE = rgb('a9a59d'),
  BRICK = rgb('cdb993'),
  DECK = rgb('8d908e'),
  COPPER = rgb('93cdb9'),
  DEEP = rgb('74b09c'),
  GLASS = rgb('39444c'),
  SASH = rgb('4b4a46'),
  SHADE = rgb('2a2a2b'),
  GREEN = rgb('23443a'),
  BEAM = rgb('6fb9ab'),
  WHITE = rgb('ece9e0'),
  IRON = rgb('3a3b3b'),
  LAMP = WHITE,
  GILT = WHITE;

import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** The outline filled in: glass, or a door's darkness. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** A bar standing out from a wall: its front and its two long sides. */
function rib(out, slot, F, u0, u1, y0, y1, d0, d1, color) {
  flat(out, slot, F, u0, u1, y0, y1, d1, color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
}

/** A flat strip from a to b ([u, y]) on a wall. */
function strip(out, slot, F, a, b, d, width, color) {
  const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (-(b[1] - a[1]) / n) * (width / 2),
    y = ((b[0] - a[0]) / n) * (width / 2);
  quad4(out, slot, F.P(a[0] - u, a[1] - y, d), F.P(b[0] - u, b[1] - y, d), F.P(b[0] + u, b[1] + y, d), F.P(a[0] + u, a[1] + y, d), color);
}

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

/** A solid gable prism on a wall (a small pediment). */
function gable(out, F, u, w, y, rise, d, color = PALE, slot = 'trim', back = -0.05) {
  const a = [u - w, y],
    b = [u + w, y],
    c = [u, y + rise];
  tri(out, slot, F.P(...a, d), F.P(...b, d), F.P(...c, d), color);
  quad4(out, slot, F.P(...b, d), F.P(...b, back), F.P(...c, back), F.P(...c, d), color);
  quad4(out, slot, F.P(...a, back), F.P(...a, d), F.P(...c, d), F.P(...c, back), color);
  quad4(out, slot, F.P(...a, back), F.P(...b, back), F.P(...b, d), F.P(...a, d), color);
}

/** Rusticated corner stones up one edge of a wall: alternating long and short. */
function quoins(out, F, u, dir, y, Y, detail, { step = 0.62, color = PALE, d = 0.08 } = {}) {
  if (detail < 2) return;
  const n = Math.round((Y - y) / step),
    h = (Y - y) / n;
  for (let i = 0; i < n; i++) {
    const w = i % 2 ? 0.55 : 0.95,
      [a, b] = dir > 0 ? [u, u + w] : [u - w, u];
    if (detail === 3) rib(out, 'trim', F, a, b, y + h * i + 0.04, y + h * (i + 1) - 0.04, 0, d, color);
    else flat(out, 'trim', F, a, b, y + h * i + 0.05, y + h * (i + 1) - 0.05, d, color);
  }
}

/** A roof (or any hipped block) from one rectangle at y to a smaller one at Y; either may shrink to a ridge line. */
function hip(out, slot, [x0, z0, x1, z1], y, [a0, b0, a1, b1], Y, color, { top = true, topColor = color, sides = 'nesw' } = {}) {
  const lo = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]],
    hi = [[a0, Y, b0], [a1, Y, b0], [a1, Y, b1], [a0, Y, b1]];
  'nesw'.split('').forEach((s, i) => {
    if (!sides.includes(s)) return;
    const j = (i + 1) % 4,
      p = [lo[j], lo[i], hi[i]];
    if (Math.hypot(hi[i][0] - hi[j][0], hi[i][2] - hi[j][2]) > 1e-3) p.push(hi[j]);
    fan(out, slot, p, color);
  });
  if (top && a1 - a0 > 1e-3 && b1 - b0 > 1e-3) quad4(out, slot, hi[3], hi[2], hi[1], hi[0], topColor);
}

/** An ellipsoid: heads, haunches, balls. */
function ball(out, slot, [x, y, z], [rx, ry, rz], n, m, color) {
  const layers = Array.from({ length: m }, (_, i) => {
    const t = -Math.PI / 2 + (Math.PI * i) / (m - 1);
    return [y + ry * Math.sin(t), Math.max(0, rx * Math.cos(t)), Math.max(0, rz * Math.cos(t))];
  });
  layers[0][1] = layers[0][2] = layers[m - 1][1] = layers[m - 1][2] = 0;
  lathe(out, slot, [x, z], layers, n, color, { capTop: false });
}

const pick = (d, ...values) => values[d];
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const minus = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mean = (points) => [0, 1, 2].map((i) => points.reduce((s, p) => s + p[i], 0) / points.length);

/** A convex polygon turned so that it faces `want`; a slightly bent one keeps a normal for each of its triangles. */
function face(out, slot, points, want, color) {
  let n = [0, 0, 0];
  for (let i = 1; i + 1 < points.length; i++) n = n.map((v, k) => v + cross(minus(points[i], points[0]), minus(points[i + 1], points[0]))[k]);
  const p = dot(n, want) < 0 ? points.toReversed() : points;
  for (let i = 1; i + 1 < p.length; i++) if (Math.hypot(...cross(minus(p[i], p[0]), minus(p[i + 1], p[0]))) > 1e-4) tri(out, slot, p[0], p[i], p[i + 1], color);
}

/** Rings of equal length joined into a convex tube whose faces look away from its axis. A function gives each side its color (-1 = the ends). */
function tube(out, slot, rings, color, { a = true, b = true } = {}) {
  const tint = typeof color === 'function' ? color : () => color;
  for (let j = 0; j + 1 < rings.length; j++) {
    const c = mean([...rings[j], ...rings[j + 1]]),
      axis = minus(mean(rings[j + 1]), mean(rings[j])),
      l = dot(axis, axis) || 1;
    rings[j].forEach((_, i) => {
      const k = (i + 1) % rings[j].length,
        q = [rings[j][i], rings[j][k], rings[j + 1][k], rings[j + 1][i]];
      const w = minus(mean(q), c),
        t = dot(w, axis) / l;
      face(out, slot, q, w.map((v, m) => v - axis[m] * t), tint(i));
    });
  }
  const along = minus(mean(rings.at(-1)), mean(rings[0]));
  if (a) face(out, slot, rings[0], along.map((v) => -v), tint(-1));
  if (b) face(out, slot, rings.at(-1), along, tint(-1));
}

/** A straight bar of square section between two points; its ends stay open unless asked for. */
function rod(out, slot, p, q, w, color, { h = w, caps = false } = {}) {
  const axis = minus(q, p),
    l = Math.hypot(...axis),
    e = axis.map((v) => v / l);
  let u = Math.abs(e[1]) > 0.95 ? [1, 0, 0] : cross(e, [0, 1, 0]);
  const m = Math.hypot(...u);
  u = u.map((v) => v / m);
  const v = cross(u, e);
  const ring = (c) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => c.map((x, i) => x + (u[i] * s * w) / 2 + (v[i] * t * h) / 2));
  tube(out, slot, [ring(p), ring(q)], color, { a: caps, b: caps });
}

const box = (out, slot, x0, x1, y0, y1, z0, z1, color, bottom = true) => abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom });

/** Posts and rails along a line of [x, y, z] points. */
function railing(out, slot, path, h, d, { pitch = 2, rails = 2, w = 0.07, color } = {}) {
  if (d < 2) return;
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]],
      l = Math.hypot(b[0] - a[0], b[2] - a[2]),
      n = Math.max(1, Math.round(l / (d > 2 ? pitch : pitch * 2)));
    const at = (k, up) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + up, a[2] + (b[2] - a[2]) * k];
    for (let r = 1; r <= (d > 2 ? rails : 1); r++) rod(out, slot, at(0, (h * r) / (d > 2 ? rails : 1)), at(1, (h * r) / (d > 2 ? rails : 1)), w, color);
    for (let k = 0; k <= n; k++) if (k < n || i === path.length - 2) rod(out, slot, at(k / n, 0), at(k / n, h), w, color);
  }
}

/** Letters as strokes on a grid 4 wide and 6 high. */
const GLYPHS = {
  A: ['0,0 0,4 2,6 4,4 4,0', '0,2.6 4,2.6'], B: ['0,0 0,6 3,6 4,5 4,4 3,3.1 0,3.1', '3,3.1 4,2.2 4,1 3,0 0,0'], C: ['4,1 3,0 1,0 0,1 0,5 1,6 3,6 4,5'],
  D: ['0,0 0,6 2.6,6 4,4.6 4,1.4 2.6,0 0,0'], E: ['4,0 0,0 0,6 4,6', '0,3.1 3.2,3.1'], F: ['0,0 0,6 4,6', '0,3.1 3.2,3.1'], G: ['4,5 3,6 1,6 0,5 0,1 1,0 3,0 4,1 4,2.8 2.4,2.8'], H: ['0,0 0,6', '4,0 4,6', '0,3.1 4,3.1'],
  I: ['2,0 2,6'], J: ['0,1 1,0 3,0 4,1 4,6'], K: ['0,0 0,6', '4,6 0,2.4', '1.3,3.2 4,0'], P: ['0,0 0,6 3,6 4,5 4,4 3,3 0,3'], W: ['0,6 1,0 2,4 3,0 4,6'], X: ['0,0 4,6', '0,6 4,0'], L: ['0,6 0,0 4,0'], M: ['0,0 0,6 2,3 4,6 4,0'], N: ['0,0 0,6 4,0 4,6'], O: ['1,0 0,1 0,5 1,6 3,6 4,5 4,1 3,0 1,0'], R: ['0,0 0,6 3,6 4,5 4,4 3,3.1 0,3.1', '2,3.1 4,0'],
  S: ['0,1 1,0 3,0 4,1 4,2.2 3,3.1 1,3.1 0,4 0,5 1,6 3,6 4,5'], T: ['2,0 2,6', '0,6 4,6'], U: ['0,6 0,1 1,0 3,0 4,1 4,6'], V: ['0,6 2,0 4,6'], Y: ['0,6 2,3 4,6', '2,3 2,0'], Z: ['0,6 4,6 0,0 4,0'],
  4: ['3,0 3,6 0,1.6 4,1.6'],
  3: ['0,5 1,6 3,6 4,5 4,4 3,3.1 1.4,3.1', '3,3.1 4,2.2 4,1 3,0 1,0 0,1'], 6: ['4,5 3,6 1,6 0,5 0,1 1,0 3,0 4,1 4,2.4 3,3.3 0,3.3'], 9: ['0,1 1,0 3,0 4,1 4,5 3,6 1,6 0,5 0,3.7 1,2.8 4,2.8'],
};
/** A line of lettering h high whose middle stands at u on a wall. */
function letters(out, slot, F, text, u, y, h, d, color, { wide = 0.62, weight = 0.15, gap = 0.3 } = {}) {
  const w = h * wide,
    step = w + h * gap;
  let at = u - (text.length * step - h * gap) / 2;
  for (const c of text) {
    for (const line of GLYPHS[c] ?? []) {
      const p = line.split(' ').map((q) => q.split(',').map(Number)).map(([a, b]) => [at + (a / 4) * w, y + (b / 6) * h]);
      for (let i = 0; i + 1 < p.length; i++) strip(out, slot, F, p[i], p[i + 1], d, h * weight, color);
    }
    at += step;
  }
}

const FOOT = -2;
/** The level being built, for the helpers that take no detail argument. */
let level = 3;
/** The height of storey k's window: sill and head. */
const storey = (k, lo = 0.75, hi = 2.7) => [17.3 + 3.3 * k + lo, 17.3 + 3.3 * k + hi];
const storeys = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => storey(a + i));
/** A span of the wing on side s, from the middle outwards. */
const wing = (s, a, b) => (s > 0 ? [a, b] : [-b, -a]);
/** The four walls of a block as frames, each with its length and the way from x or z to a place along it. */
const walls = ([x0, x1, z0, z1]) => ({
  s: { F: wallFace([x0, z1], [x1, z1]), l: x1 - x0, at: (x) => x - x0 },
  n: { F: wallFace([x1, z0], [x0, z0]), l: x1 - x0, at: (x) => x1 - x },
  e: { F: wallFace([x1, z1], [x1, z0]), l: z1 - z0, at: (z) => z1 - z },
  w: { F: wallFace([x0, z0], [x0, z1]), l: z1 - z0, at: (z) => z - z0 },
});
/** A block with a flat roof at `roof` and a parapet up to `top` along the named sides; the walls in `open` are left to `grid`. */
function mass(out, q, foot, roof, top = roof, sides = 'nesw', { color = STONE, slot = 'wall', open = '', cap = PALE, t = 0.45 } = {}) {
  if (level < 2) [roof, sides] = [top, ''];
  const [x0, x1, z0, z1] = q, has = (k) => (sides.includes(k) ? t : 0);
  const [a, b, c, e] = [x0 + has('w'), x1 - has('e'), z0 + has('n'), z1 - has('s')];
  const corner = { s: [[x0, z1], [x1, z1], [b, e], [a, e]], n: [[x1, z0], [x0, z0], [a, c], [b, c]], e: [[x1, z1], [x1, z0], [b, c], [b, e]], w: [[x0, z0], [x0, z1], [a, e], [a, c]] };
  quad4(out, 'deck', [a, roof, e], [b, roof, e], [b, roof, c], [a, roof, c], DECK);
  if (foot > 0) quad4(out, slot, [x0, foot, z0], [x1, foot, z0], [x1, foot, z1], [x0, foot, z1], color);
  const at = ([x, z], y) => [x, y, z];
  for (const k of 'nesw') {
    const [p, r, u, v] = corner[k], h = sides.includes(k) ? top : roof;
    if (!open.includes(k)) quad4(out, slot, at(p, foot), at(r, foot), at(r, h), at(p, h), color);
    if (!sides.includes(k)) continue;
    quad4(out, 'trim', at(p, top), at(r, top), at(u, top), at(v, top), cap);
    quad4(out, slot, at(u, roof), at(v, roof), at(v, top), at(u, top), color);
    for (const [i, j, key] of [[p, v, { s: 'w', n: 'e', e: 's', w: 'n' }[k]], [r, u, { s: 'e', n: 'w', e: 'n', w: 's' }[k]]])
      if (!sides.includes(key)) face(out, slot, [at(i, roof), at(j, roof), at(j, top), at(i, top)], [i[0] - (p[0] + r[0]) / 2, 0, i[1] - (p[1] + r[1]) / 2], color);
  }
  return walls(q);
}
/**
 * A wall from y0 to y1 with windows: `cols` are [x or z, half width], `rows` [sill, head]. From nearby every window is set
 * back in its wall, with sill and meeting rail; farther off it is a dark pane; from afar each row is one darker band.
 */
function grid(out, W, [y0, y1], cols, rows, d, { color = STONE, slot = 'wall', skip = () => false, from = 0, to = W.l, deep = 0.24 } = {}) {
  const { F } = W;
  const C = cols.map(([c, half]) => ({ c, u: W.at(c), half })).sort((a, b) => a.u - b.u);
  if (d < 3) {
    flat(out, slot, F, from, to, y0, y1, 0, color);
    for (const [low, top] of rows) {
      const on = C.filter(({ c }) => !skip(c, low));
      if (!on.length) continue;
      if (!d && slot === 'brick') continue;
      if (!d) { flat(out, slot, F, on[0].u - on[0].half, on.at(-1).u + on.at(-1).half, low, top, 0.14, mix(color, GLASS, 0.36)); continue; }
      for (const { u, half } of on) {
        flat(out, 'glass', F, u - half, u + half, low, top, 0.12, GLASS);
        if (d > 1) flat(out, 'trim', F, u - half - 0.12, u + half + 0.12, low - 0.28, low - 0.02, 0.13, PALE);
      }
    }
    return;
  }
  let y = y0;
  for (const [low, top] of rows) {
    const on = C.filter(({ c }) => !skip(c, low));
    if (!on.length) continue;
    flat(out, slot, F, from, to, y, low, 0, color);
    let u0 = from;
    for (const { u, half } of on) {
      const [a, b] = [u - half, u + half], mid = low + (top - low) * 0.5;
      flat(out, slot, F, u0, a, low, top, 0, color);
      quad4(out, slot, F.P(a, low, 0), F.P(a, low, -deep), F.P(a, top, -deep), F.P(a, top, 0), color);
      quad4(out, slot, F.P(b, low, -deep), F.P(b, low, 0), F.P(b, top, 0), F.P(b, top, -deep), color);
      quad4(out, slot, F.P(a, top, -deep), F.P(b, top, -deep), F.P(b, top, 0), F.P(a, top, 0), color);
      quad4(out, slot, F.P(a, low, 0), F.P(b, low, 0), F.P(b, low, -deep), F.P(a, low, -deep), color);
      flat(out, 'glass', F, a, b, low, top, -deep, GLASS);
      flat(out, 'trim', F, a, b, mid - 0.06, mid + 0.06, 0.07 - deep, SASH);
      if (half > 0.9) flat(out, 'trim', F, u - 0.05, u + 0.05, low, top, 0.08 - deep, SASH);
      fbox(out, 'trim', F, a - 0.12, b + 0.12, low - 0.18, low, -0.02, 0.12, PALE, { bottom: true });
      u0 = b;
    }
    flat(out, slot, F, u0, to, low, top, 0, color);
    y = top;
  }
  flat(out, slot, F, from, to, y, y1, 0, color);
}
/** String courses along a wall: [y, height, how far out]. */
function lines(out, W, a, b, list, d) {
  if (!d) return;
  for (const [y, h, e] of d > 1 ? list : list.filter((q) => q[1] > 0.45)) {
    if (d > 2) { course(out, W.F, a, b, y, y + h, e); continue; }
    const o = Math.max(e, 0.16), F = W.F;
    flat(out, 'trim', F, a, b, y, y + h, o, PALE);
    quad4(out, 'trim', F.P(a, y + h, o), F.P(b, y + h, o), F.P(b, y + h, 0), F.P(a, y + h, 0), PALE);
    if (d > 1) quad4(out, 'trim', F.P(a, y, 0), F.P(b, y, 0), F.P(b, y, o), F.P(a, y, o), PALE);
  }
}
/** An arched window with its ring: round, or the flat arch of the rear when `rise` is given. */
function arched(out, F, u, low, spring, half, d, { rise = half, off = 0, r = 0.3, glass = GLASS, bars = true, key = false } = {}) {
  const at = (g) => { const n = pick(d, 3, 3, 4, 8); return [[u - half - g, low], ...Array.from({ length: n + 1 }, (_, i) => { const q = Math.PI * (1 - i / n); return [u + (half + g) * Math.cos(q), spring + (rise + g) * Math.sin(q)]; }), [u + half + g, low]]; };
  pane(out, 'glass', F, at(0), off + (d < 3 ? 0.12 : 0.05), glass);
  if (d < 2) return;
  band(out, 'trim', F, at(0), at(r), off + 0.15, PALE);
  if (d < 3) return;
  reveal(out, 'trim', F, at(r), at(r), off, off + 0.15, PALE);
  reveal(out, 'trim', F, at(0), at(0), off + 0.15, off + 0.05, DARK);
  if (bars) for (const k of [-1 / 3, 1 / 3]) flat(out, 'trim', F, u + half * k - 0.05, u + half * k + 0.05, low, spring + rise * 0.9, off + 0.1, SASH);
  if (bars) flat(out, 'trim', F, u - half, u + half, spring - 0.35, spring - 0.2, off + 0.11, SASH);
  if (key) fbox(out, 'trim', F, u - 0.28, u + 0.28, spring + rise - 0.1, spring + rise + 0.75, off, off + 0.38, PALE, { bottom: true });
}
/** Corbels in a row under a projecting storey. */
function corbels(out, F, a, b, y, Y, e, d, pitch = 1.25) {
  if (!d) return;
  if (d < 2) return flat(out, 'trim', F, a, b, y, Y, 0.16, DARK);
  const n = Math.round((b - a) / (d > 2 ? pitch : pitch * 1.6)), w = (b - a) / n, h = (Y - y) / 2;
  for (let i = 0; i < n; i++) {
    const [p, q] = [a + w * (i + 0.24), a + w * (i + 0.76)];
    fbox(out, 'trim', F, p, q, y + h, Y, -0.05, e, PALE, { bottom: true });
    if (d > 2) fbox(out, 'trim', F, p, q, y, y + h, -0.05, e * 0.5, PALE, { bottom: true });
  }
}
/** A scrolled crest with a shield on a parapet. */
function crest(out, F, u, w, y, h, d, { off = 0.12, back = -0.5, color = PALE } = {}) {
  if (d < 2) return;
  const p = [[-1, 0], [-0.95, 0.42], [-0.5, 0.55], [-0.4, 0.9], [0, 1], [0.4, 0.9], [0.5, 0.55], [0.95, 0.42], [1, 0]].map(([a, b]) => [u + a * w, y + b * h]);
  fan(out, 'trim', p.toReversed().map(([a, b]) => F.P(a, b, off)), color);
  fan(out, 'trim', p.map(([a, b]) => F.P(a, b, back)), color);
  for (let i = 0; i + 1 < p.length; i++) quad4(out, 'trim', F.P(...p[i], off), F.P(...p[i + 1], off), F.P(...p[i + 1], back), F.P(...p[i], back), color);
  if (d < 3) return;
  pane(out, 'trim', F, [[u - w * 0.34, y + h * 0.78], [u + w * 0.34, y + h * 0.78], [u + w * 0.3, y + h * 0.3], [u, y + h * 0.06], [u - w * 0.3, y + h * 0.3]], off + 0.1, DARK);
  for (const s of [-1, 1]) ball(out, 'trim', F.P(u + s * w * 0.68, y + h * 0.26, off), [w * 0.16, h * 0.18, w * 0.16], 6, 4, color);
}
/** A finial: a turned foot and a long needle. */
function finial(out, x, z, y, h, d, color = COPPER) {
  if (!d) return;
  const r = h * 0.055 + 0.08;
  lathe(out, 'copper', [x, z], d < 2 ? [[y - 0.6, r, r], [y + h, 0, 0]] : [[y - 0.8, r * 1.9, r * 1.9], [y + h * 0.12, r, r], [y + h * 0.2, r * 1.7, r * 1.7], [y + h * 0.25, r * 0.75, r * 0.75], [y + h * 0.36, r * 1.05, r * 1.05], [y + h * 0.4, r * 0.55, r * 0.55], [y + h, 0, 0]], d < 2 ? 4 : 6, color);
}
/** A creature crouching on a corner of the parapet, looking along [dx, dz]. */
function beast(out, [x, z], y, [dx, dz], d) {
  if (d < 3) return;
  ball(out, 'trim', [x, y + 0.6, z], [0.42, 0.7, 0.42], 6, 4, DARK);
  ball(out, 'trim', [x + dx * 0.35, y + 1.42, z + dz * 0.35], [0.3, 0.32, 0.3], 6, 4, DARK);
  rod(out, 'trim', [x + dx * 0.4, y - 1.6, z + dz * 0.4], [x + dx * 1.9, y - 1.2, z + dz * 1.9], 0.42, DARK, { caps: true });
}
/** Pierced stone railing: loops between two rails. */
function pierced(out, W, a, b, y, Y, d, off = 0) {
  const F = W.F;
  if (d < 3) return fbox(out, 'trim', F, a, b, y, Y, off - 0.4, off, PALE);
  fbox(out, 'trim', F, a, b, y, y + 0.28, off - 0.4, off, PALE);
  fbox(out, 'trim', F, a, b, Y - 0.24, Y, off - 0.4, off + 0.08, PALE, { bottom: true });
  const n = Math.max(1, Math.round((b - a) / 0.95)), w = (b - a) / n;
  for (let i = 0; i < n; i++) for (const s of [0, 1]) rod(out, 'trim', F.P(a + w * (i + s), y + 0.26, off - 0.2), F.P(a + w * (i + 1 - s), Y - 0.22, off - 0.2 + 0.02 * s), 0.17, PALE);
}

/** One long wing: the block along the street, the storeys set back above it, the stepped bays of its flank. */
function range(out, s, d) {
  const outer = s > 0 ? 'e' : 'w', inner = s > 0 ? 'w' : 'e', half = 0.66, S = (x) => s * x;
  const A = [...wing(s, 19.1, 39.5), -20.3, 37.4], B = [...wing(s, 19.1, 35.6), -16.3, 33.6];
  // The block along the street.
  const a = mass(out, A, FOOT, 37.45, 38.95, 'nesw', { open: 'nesw' });
  const steps = [-4.9, 23.6], flank = [-16.6, -12.4, -8.2, -4.9, -0.9, 3.2, 7.3, 11.3, 15.4, 19.5, 23.6, 28.6, 34];
  grid(out, a[outer], [FOOT, d < 2 ? 38.95 : 38.95], flank.map((z) => [z, half]), [[1, 5.3], [8.6, 11.4], [13.4, 15.6], ...storeys(0, 5)], d, { skip: (z, y) => y > 30 && steps.includes(z) });
  grid(out, a.s, [FOOT, 38.95], [[S(22.9), half], [S(25.2), 0.34], [S(28.35), half], [S(30.25), half], [S(33.4), 0.34], [S(35.7), half]], storeys(0, 5), d);
  grid(out, a.n, [FOOT, 38.95], [[S(28), half]], storeys(0, 5), d, { color: BRICK, slot: 'brick' });
  const court = [-17.5, -13, -8.5, 23.6, 27.4, 31.2, 35];
  // Between the wings the body hides this wall: brick behind it, stone before it.
  const split = [a[inner].at(-3), a[inner].at(20)].sort((p, q) => p - q), long = a[inner].l;
  for (const [p, q, rear] of s > 0 ? [[0, split[0], true], [split[1], long, false]] : [[split[1], long, true], [0, split[0], false]])
    grid(out, a[inner], [FOOT, 38.95], court.filter((z) => z < 0 === rear).map((z) => [z, half]), d ? storeys(0, 5) : [], d, { from: p, to: q, ...(rear ? { color: BRICK, slot: 'brick' } : {}) });
  lines(out, a.s, -0.1, a.s.l + 0.1, [[FOOT, 2.8, 0.18], [7, 0.4, 0.22], [16.6, 0.35, 0.18], [30.45, 0.35, 0.2], [36.95, 0.55, 0.42]], d);
  lines(out, a[outer], -0.1, a[outer].l + 0.1, [[FOOT, 2.8, 0.18], [7, 0.4, 0.22], [16.6, 0.35, 0.18], [30.45, 0.35, 0.2]], d);
  for (const [p, q] of [[37.5, 26], [-7, -20.4]]) lines(out, a[outer], ...[a[outer].at(p), a[outer].at(q)].sort((i, j) => i - j), [[36.95, 0.55, 0.42]], d);
  lines(out, a.n, -0.1, a.n.l + 0.1, [[36.95, 0.55, 0.36]], d);
  lines(out, a[inner], ...[a[inner].at(20.9), a[inner].at(37.4)].sort((p, q) => p - q), [[30.45, 0.35, 0.2], [36.95, 0.55, 0.36]], d);
  if (d === 1) for (const x of [22.9, 29.3, 35.7]) { const u = a.s.at(S(x)); arched(out, a.s.F, u, 0.9, 4.1, 1.65, d); flat(out, 'glass', a.s.F, u - 1.2, u + 1.2, 8.6, 13.6, 0.12, GLASS); }
  if (d > 1) {
    // Tall windows of the public rooms and the shops' arches along West Georgia Street.
    for (const x of [22.9, 29.3, 35.7]) {
      const u = a.s.at(S(x));
      arched(out, a.s.F, u, 0.9, 4.1, 1.65, d, { key: true });
      const w = x === 29.3 ? 1.45 : 1.1;
      flat(out, 'glass', a.s.F, u - w, u + w, 8.6, 13.6, 0.08, GLASS);
      if (d > 2) { for (const k of [-1, 1]) fbox(out, 'trim', a.s.F, u + k * (w + 0.18) - 0.18, u + k * (w + 0.18) + 0.18, 8.4, 13.7, -0.05, 0.16, PALE); course(out, a.s.F, u - w - 0.5, u + w + 0.5, 13.6, 14.1, 0.3); course(out, a.s.F, u - w - 0.4, u + w + 0.4, 8.2, 8.6, 0.24); for (const k of [-1, 1]) flat(out, 'trim', a.s.F, u + (k * w) / 3 - 0.06, u + (k * w) / 3 + 0.06, 8.6, 13.6, 0.13, SASH); flat(out, 'trim', a.s.F, u - w, u + w, 11.8, 12, 0.14, SASH); }
      crest(out, a.s.F, u, 1.3, 14.4, 1.5, d, { off: 0.16, back: -0.05 });
    }
    crest(out, a.s.F, a.s.at(S(29.3)), 1.5, 38.6, 2.5, d);
    for (const [p, q] of [[37.4, 26], [-7, -20.3]]) { const [i, j] = [a[outer].at(p), a[outer].at(q)].sort((m, n) => m - n); if (d > 2) pierced(out, a[outer], i, j, 38.95, 39.6, 2, 0.05); }
    quoins(out, a.n.F, s > 0 ? 0 : a.n.l, s, 0, 36.9, d, { step: 1.1 });
    quoins(out, a.n.F, s > 0 ? a.n.l : 0, -s, 18, 36.9, d, { step: 1.1 });
    if (d > 2) for (let k = 0; k < 6; k++) { const u = a.n.at(S(28)), y = storey(k)[0]; fbox(out, 'trim', a.n.F, u - 1.1, u + 1.1, y - 0.42, y - 0.24, -0.05, 0.75, IRON, { bottom: true }); railing(out, 'trim', [a.n.F.P(u - 1.05, y - 0.3, 0.05), a.n.F.P(u - 1.05, y - 0.3, 0.7), a.n.F.P(u + 1.05, y - 0.3, 0.7), a.n.F.P(u + 1.05, y - 0.3, 0.05)], 0.75, d, { pitch: 1.2, rails: 1, color: IRON, w: 0.09 }); }
  }
  // The storeys set back above it.
  const b = mass(out, B, 37.4, 55.5, 56.6, 'nesw', { open: 'nesw' });
  grid(out, b[outer], [37.4, 56.6], [-13.4, -9, -4.6, -0.2, 4.2, 7.4, 10, 13.2, 17.6, 22, 26.4, 30.8].map((z) => [z, half]), storeys(6, 10), d, { skip: (z, y) => z > -8 && z < 27 && y < 44 });
  grid(out, b.s, [37.4, 56.6], [[S(22.6), half], [S(26.4), half], [S(28.3), half], [S(32.2), half]], storeys(6, 10), d);
  grid(out, b.n, [37.4, 56.6], [[S(28), half]], storeys(7, 10), d, { color: BRICK, slot: 'brick' });
  for (const [z0, z1, list, rear] of [[-16.3, -3, [-13, -8.5], true], [20, 33.6, [23.6, 27.4, 31.2], false]]) {
    const [p, q] = [b[inner].at(z0), b[inner].at(z1)].sort((i, j) => i - j);
    grid(out, b[inner], [37.4, 56.6], list.map((z) => [z, half]), d ? storeys(6, 10) : [], d, { from: p, to: q, ...(rear ? { color: BRICK, slot: 'brick' } : {}) });
  }
  if (d) for (const k of [outer, 's', 'n']) {
    lines(out, b[k], -0.1, b[k].l + 0.1, [[53.75, 0.5, 0.35]], d);
    if (d > 2) { const n = Math.round(b[k].l / 1.1); for (let i = 0; i < n; i++) { const u = (b[k].l * (i + 0.5)) / n; flat(out, 'trim', b[k].F, u - 0.28, u + 0.28, 53.4, 53.75, 0.12, PALE); } }
  }
  if (d > 1) {
    lines(out, b[inner], ...[b[inner].at(20.9), b[inner].at(33.6)].sort((p, q) => p - q), [[53.75, 0.5, 0.3]], d);
    crest(out, b[outer].F, b[outer].at(8.7), 2, 56.1, 2, d);
    crest(out, b.s.F, b.s.at(S(27.35)), 1.7, 56.1, 1.9, d);
    crest(out, b.n.F, b.n.at(S(26)), 1.2, 55.6, 2, d);
    quoins(out, b.n.F, s > 0 ? 0 : b.n.l, s, 39.2, 53.6, d, { step: 1.1 });
    for (const [x, z, k] of [[35.3, 33.3, [s, 1]], [35.3, -16, [s, -1]], [19.4, 33.3, [-s, 1]], [19.4, -16, [-s, -1]]]) beast(out, [S(x), z], 56.6, k.map((v) => v * Math.SQRT1_2), d);
  }
  // The stepped bays of the flank, with the arched dining room between them.
  const c = mass(out, [...wing(s, 35.6, 39.5), -3, 21.5], 37.4, 44.47, 45.7, `n${outer}s`);
  const F = c[outer].F, at = c[outer].at;
  for (const z of [3.2, 7.3, 11.3, 15.4]) arched(out, F, at(z), 39.4, 41.5, 1.4, d, { rise: 0.95, r: 0.26 });
  if (d > 1) {
    for (const z of [-0.9, 19.5]) { arched(out, F, at(z), 39.6, 41.2, 0.55, d, { bars: false }); crest(out, F, at(z), 0.8, 43.3, 1.5, d, { off: 0.16, back: -0.05 }); }
    const [p, q] = [at(17.8), at(0.8)].sort((i, j) => i - j);
    fbox(out, 'trim', F, p, q, 37.15, 37.5, -0.05, 0.95, PALE, { bottom: true });
    corbels(out, F, p, q, 36.2, 37.15, 0.8, d, 4.2);
    pierced(out, c[outer], p, q, 37.5, 38.7, d, 0.9);
    lines(out, c[outer], 0, c[outer].l, [[44.6, 0.35, 0.2]], d);
    fbox(out, 'trim', F, at(12.4) , at(2.2), 29.9, 31.1, -0.05, 0.75, PALE, { bottom: true });
  }
  for (const [z0, z1] of [[-7, -3], [21.5, 26]]) {
    const m = (z0 + z1) / 2, e = mass(out, [...wing(s, 35.6, 39.9), z0, z1], 30.4, 40.76, 42.3, 'nesw', { open: outer });
    grid(out, e[outer], [30.4, 42.3], [[m, half], [m - 0.85, 0.32], [m + 0.85, 0.32], [m + 0.001, 0.36]], [...storeys(4, 5), [38.4, 40]], d, { skip: (z, y) => (y > 38) === (Math.abs(z - m) < 0.0005) });
    if (d > 1) { crest(out, e[outer].F, e[outer].l / 2, 0.8, 40.6, 1.6, d, { off: 0.14, back: -0.05 }); corbels(out, a[outer].F, a[outer].at(m) - 2, a[outer].at(m) + 2, 29.3, 30.4, 0.38, d, 1.4); }
  }
}

/** The forecourt block on West Georgia Street with the entrance and its canopy. */
function forecourt(out, d) {
  const W = mass(out, [-19.1, 19.1, 20.9, 37.4], FOOT, 17.3, 18.1, 's', { open: 's' }), F = W.s.F, l = W.s.l, m = l / 2;
  const tall = [6.4, 10.9, 15.4].flatMap((x) => [-x, x]);
  grid(out, W.s, [FOOT, 18.1], tall.map((x) => [x, 1.2]), [[8.3, 13.7]], d, {});
  for (const x of tall) arched(out, F, m + x, 0.9, 4.2, 1.5, d, { key: true });
  lines(out, W.s, 0, l, [[FOOT, 2.8, 0.18], [7, 0.4, 0.24], [15.9, 0.55, 0.6], [17.7, 0.4, 0.3]], d);
  if (d > 1) corbels(out, F, 0, l, 14.7, 15.9, 0.42, d, 1.5);
  if (d > 2) for (const x of tall) { course(out, F, m + x - 1.6, m + x + 1.6, 13.75, 14.1, 0.26); flat(out, 'trim', F, m + x - 1.2, m + x + 1.2, 11.7, 11.9, -0.1, SASH); }
  // The middle bay: door arch, one great window, the arms on the parapet.
  const P = mass(out, [-3.4, 3.4, 37.4, 38], FOOT, 18.3, 18.3, '').s.F;
  arched(out, P, 3.4, 0, 4.7, 2, d, { key: true, glass: SHADE });
  flat(out, 'glass', P, 2, 4.8, 8.3, 13.7, d < 3 ? 0.12 : 0.06, GLASS);
  if (d > 1) {
    for (const u of [0.55, 6.25]) fbox(out, 'trim', P, u - 0.4, u + 0.4, 0, 15.9, -0.05, 0.3, PALE);
    fbox(out, 'trim', P, -0.1, 6.9, 7, 7.5, -0.05, 0.8, PALE, { bottom: true });
    if (d > 2) { corbels(out, P, 0.3, 6.5, 6.1, 7, 0.65, d, 1.1); pierced(out, { F: P }, 0.1, 6.7, 7.5, 8.2, d, 0.75); }
    fbox(out, 'trim', P, -0.15, 6.95, 15.9, 16.6, -0.05, 0.7, PALE, { bottom: true });
    crest(out, P, 3.4, 3, 18, 2.6, d, { off: 0.2 });
    if (d > 2) { for (const k of [1.6, 5.2]) fbox(out, 'trim', P, k - 0.2, k + 0.2, 8.1, 14, -0.05, 0.22, PALE); course(out, P, 1.3, 5.5, 13.8, 14.4, 0.36); for (const k of [2.93, 3.87]) flat(out, 'trim', P, k - 0.05, k + 0.05, 8.3, 13.7, 0.12, SASH); flat(out, 'trim', P, 2, 4.8, 11.7, 11.9, 0.13, SASH); }
    for (const x of [-18, 18]) lathe(out, 'trim', [x, 37.4], [[12.6, 0.2, 0.2], [14.6, 1.35, 1.35], [18.2, 1.35, 1.35], [18.5, 1.6, 1.6], [18.9, 1.6, 1.6]], d > 2 ? 8 : 6, PALE, { rotation: Math.PI / 8 });
    for (const x of [-9.4, 9.4]) lathe(out, 'trim', [x, 36.6], [[17.3, 0.18, 0.18], [28.5, 0.1, 0.1], [28.6, 0.24, 0.24], [28.9, 0, 0]], 5, WHITE);
  }
  if (!d) return;
  canopy(out, wallFace([-4.4, 38], [4.4, 38]), 8.8, 5, 'HOTEL VANCOUVER', d);
  canopy(out, wallFace([39.5, 19], [39.5, 12]), 7, 5.2, 'HOTEL VANCOUVER', d);
}
/** A canopy over the pavement: iron cornice, dark green valance, two rods up to the wall. */
function canopy(out, F, w, e, text, d) {
  fbox(out, 'trim', F, 0, w, 3.7, 4.35, -0.1, e, IRON, { bottom: true });
  if (d < 2) return;
  fbox(out, 'trim', F, 0.35, w - 0.35, 2.95, 3.7, 0, e - 0.35, GREEN, { bottom: true });
  for (const u of [1, w - 1]) rod(out, 'trim', F.P(u, 4.3, e - 0.6), F.P(u, 7.6, 0), 0.14, IRON);
  if (d < 3) return;
  letters(out, 'trim', F, text, w / 2, 3.16, 0.34, e - 0.27, WHITE, { weight: 0.18 });
  for (const [s, G] of [[1, facade([F.P(w - 0.35, 0, e / 2)[0], F.P(w - 0.35, 0, e / 2)[2]], [-F.normal[0], -F.normal[1]])], [-1, facade([F.P(0.35, 0, e / 2)[0], F.P(0.35, 0, e / 2)[2]], F.normal)]]) letters(out, 'trim', G, text, 0, 3.16, 0.27, 0.07, WHITE, { weight: 0.18 });
  const n = Math.round(w / 0.55);
  for (let i = 0; i < n; i++) { const [x, y, z] = F.P((w * (i + 0.5)) / n, 4.35, e - 0.12); lathe(out, 'copper', [x, z], [[y, 0.14, 0.14], [y + 0.3, 0, 0]], 4, DEEP); }
}

/** The body between the wings: its front with the arcade, its rear, the two square towers beside the rear. */
function body(out, d) {
  const W = mass(out, [-19.1, 19.1, -3.8, 20.9], 15, 71.3, 71.3, '', { open: 'ns' }), m = 19.1, half = 0.66;
  const pairs = [11.2, 13.05], cols = [2.4, 7.1, ...pairs, 12.1, 16.9].flatMap((x) => [-x, x]);
  grid(out, W.s, [15, 71.3], cols.map((x) => [x, half]), storeys(0, 11), d, { skip: (x, y) => (pairs.includes(Math.abs(x)) && y > 50) || (Math.abs(x) === 12.1 && y < 50) });
  lines(out, W.s, 0, 38.2, [[27.05, 0.3, 0.18], [33.6, 0.3, 0.18], [50.1, 0.35, 0.24]], d);
  if (d > 1) for (const y of [27, 50.1]) { fbox(out, 'trim', W.s.F, m - 4.6, m + 4.6, y - 0.1, y + 0.9, -0.05, 0.7, PALE, { bottom: true }); corbels(out, W.s.F, m - 4.6, m + 4.6, y - 0.8, y - 0.1, 0.5, d, 4.4); }
  // The projecting storey of the arcade.
  const A = mass(out, [-17.4, 17.4, 20.9, 21.5], 58.7, 71.3, 71.3, '').s.F, n = 17.4;
  corbels(out, W.s.F, m - n, m + n, 56.8, 58.7, 0.62, d);
  if (d > 1) fbox(out, 'copper', A, 1.6, 2 * n - 1.6, 58.9, 59.2, -0.05, 0.4, COPPER, { bottom: true });
  for (const x of [2.4, 7.1, 12.1]) for (const s of [-1, 1]) arched(out, A, n + s * x, 59.7, 63.3, 1.45, d, { key: true });
  for (const s of [-1, 1]) {
    for (const [x, y, Y, w] of [[15.7, 60, 61.9, 0.6], [15.7, 66.3, 68, 0.6], [12.1, 66.3, 68, 0.6], [2.4, 66.3, 68, 0.6]]) if (d) { flat(out, 'glass', A, n + s * x - w, n + s * x + w, y, Y, 0.12, GLASS); if (d > 2) course(out, A, n + s * x - w - 0.15, n + s * x + w + 0.15, y - 0.2, y, 0.18); }
    if (d > 2) ring(out, A, n + s * 15.7, 64, 0.62, 0.12, 10, 0.2);
    if (d > 2) pane(out, 'glass', A, Array.from({ length: 10 }, (_, i) => [n + s * 15.7 + 0.5 * Math.cos((-i * Math.PI) / 5), 64 + 0.5 * Math.sin((-i * Math.PI) / 5)]), 0.06, SHADE);
  }
  if (d) { lines(out, { F: A }, 0, 2 * n, [[65.35, 0.3, 0.18], [70.75, 0.6, 0.6]], d); corbels(out, A, 0, 2 * n, 69.5, 70.75, 0.42, d, 1.45); }
  // The rear, of brick between two stone strips.
  const N = [2.2, 6.5, 10.8].flatMap((x) => [-x, x]);
  grid(out, W.n, [15, 71.3], N.map((x) => [x, half]), storeys(0, 11), d, { color: BRICK, slot: 'brick' });
  const R = mass(out, [-16.2, 16.2, -4.4, -3.4], 58.7, 72.6, 73.6, 'n').n.F, r = 16.2;
  corbels(out, W.n.F, m - r, m + r, 56.8, 58.7, 0.62, d);
  for (const x of N) {
    arched(out, R, r + x, 59.6, 62, 1.5, d, { rise: 0.85, r: 0.25 });
    if (d > 1) for (const k of [-0.6, 0.6]) flat(out, 'glass', R, r + x + k - 0.42, r + x + k + 0.42, 65.4, 67.1, 0.12, GLASS);
    if (d > 2) { course(out, R, r + x - 1.2, r + x + 1.2, 65.2, 65.4, 0.18); flat(out, 'glass', R, r + x - 0.75, r + x + 0.75, 70, 70.5, 0.1, SHADE); }
  }
  lines(out, { F: R }, 0, 2 * r, [[58.9, 0.3, 0.2], [68.6, 0.3, 0.18], [73.1, 0.5, 0.2]], d);
  for (const s of [-1, 1]) {
    const outer = s > 0 ? 'e' : 'w', T = mass(out, [...wing(s, 18, 27.3), -3.9, 4], 55.2, 75.7, 76.6, `n${outer}`);
    // The parapet steps down from the towers to the middle.
    for (const [a, b, y] of [[16.2, 18, 74.5], [18, 20.2, 75.5]]) mass(out, [...wing(s, a, b), -4 - (y - 74) * 0.02, -3.2], 55, y, y, '');
    const strip = mass(out, [...wing(s, 16.2, 20.6), -4.5, -3.6], 15, 63.8, 63.8, '', { open: 'n' });
    grid(out, strip.n, [15, 63.8], [[s * 17.6, half]], storeys(0, 13).filter(([, y]) => y < 63), d);
    crest(out, strip.n.F, 2.2, 1.9, 62.6, 3, d, { off: 0.15 });
    if (!d) continue;
    for (const [x, y, Y, w] of [[19, 66, 67.9, 0.6], [24.8, 66, 67.9, 0.6], [19, 70.6, 72.8, 0.34], [24.8, 70.6, 72.8, 0.34]]) flat(out, 'glass', W.n.F, m - s * x - w, m - s * x + w, y, Y, 0.22, GLASS);
    const k = T[outer];
    flat(out, 'glass', k.F, k.l / 2 - 0.34, k.l / 2 + 0.34, 70.6, 72.8, 0.12, GLASS);
    lines(out, k, 0, k.l, [[68.6, 0.35, 0.2]], d); lines(out, T.n, 0, T.n.l, [[68.6, 0.35, 0.2]], d);
  }
}

/** The four slopes of the great roof: a frame on the ridge's end, and how far out the slope lies at a height. */
const EAVE = 71.3, RIDGE = 102, ZR = 9.3;
const slopes = {
  s: [facade([0, ZR], [1, 0]), (y) => ((RIDGE - y) * 12.1) / (RIDGE - EAVE)],
  n: [facade([0, ZR], [-1, 0]), (y) => ((RIDGE - y) * 12.6) / (RIDGE - EAVE)],
  e: [facade([8.4, ZR], [0, -1]), (y) => ((RIDGE - y) * 11.8) / (RIDGE - EAVE)],
  w: [facade([-8.4, ZR], [0, 1]), (y) => ((RIDGE - y) * 11.8) / (RIDGE - EAVE)],
};
/** A copper dormer with `n` lights in a row and a pointed cap over it. */
function lucarne(out, side, u, y, n, d, { w = 1.15, h = 1.25, up = 1.7 } = {}) {
  if (!d) return;
  const [F, D] = slopes[side], W = (n * w) / 2 + 0.15, front = D(y) + 0.12, back = D(y + h) - 0.5;
  if (d < 2) { flat(out, 'glass', F, u - W, u + W, y, y + h, front, GLASS); quad4(out, 'copper', F.P(u - W, y + h, front), F.P(u + W, y + h, front), F.P(u + W, y + h, back), F.P(u - W, y + h, back), COPPER); return; }
  fbox(out, 'copper', F, u - W, u + W, y - 0.3, y + h, back, front, COPPER);
  for (let i = 0; i < n; i++) { const c = u + (i - (n - 1) / 2) * w; flat(out, 'glass', F, c - w * 0.38, c + w * 0.38, y + 0.05, y + h - 0.12, front + 0.06, SHADE); }
  for (const c of n > 1 ? [u - W + 0.8, u + W - 0.8] : [u]) {
    const e = n > 1 ? 0.95 : W + 0.15, tip = F.P(c, y + h + up, D(y + h + up * 0.6) + 0.1), q = [[c - e, front + 0.2], [c + e, front + 0.2], [c + e, back], [c - e, back]].map(([a, b]) => F.P(a, y + h, b));
    for (let i = 0; i < 3; i++) face(out, 'copper', [q[(i + 3) % 4], q[(i + 4) % 4], tip], [0, 0.2, 0].map((v, k) => v + (i === 1 ? F.P(0, 0, 1)[k] - F.P(0, 0, 0)[k] : (F.P(1, 0, 0)[k] - F.P(0, 0, 0)[k]) * (i - 1))), DEEP);
    face(out, 'copper', q, [0, -1, 0], DEEP);
    if (d > 2) lathe(out, 'copper', [tip[0], tip[2]], [[tip[1] - 0.15, 0.12, 0.12], [tip[1] + 0.7, 0, 0]], 4, COPPER);
  }
}
/** A stone dormer: storeys of windows, then a narrower gable stage with its pinnacles. */
function gabled(out, F, u, [w, y0, y1], [v, y2], rise, [back, off], rows, d) {
  fbox(out, 'wall', F, u - w, u + w, y0, y1, back, off, STONE, { bottom: true });
  if (y2 > y1) fbox(out, 'wall', F, u - v, u + v, y1, y2, back, off - 0.12, STONE);
  gable(out, F, u, v + 0.1, Math.max(y1, y2), rise, off - 0.1, PALE, 'trim', back);
  if (!d) return;
  for (const [c, half, low, top] of rows) flat(out, 'glass', F, u + c - half, u + c + half, low, top, off + (low >= y1 ? 0 : 0.12), GLASS);
  if (d < 2) return;
  course(out, F, u - w - 0.2, u + w + 0.2, y1 - 0.35, y1, off + 0.25);
  const Y = Math.max(y1, y2);
  if (y2 > y1) course(out, F, u - v - 0.15, u + v + 0.15, y2 - 0.25, y2, off + 0.1);
  const pins = [[0, Y + rise - 0.2, 1.5], [-v, Y, 1.3], [v, Y, 1.3], ...(y2 > y1 ? [[-w + 0.2, y1, 1.7], [w - 0.2, y1, 1.7]] : [])];
  for (const [c, y, h] of pins) { const [x, , z] = F.P(u + c, 0, off - 0.3); lathe(out, 'trim', [x, z], [[y - 0.2, 0.24, 0.24], [y + h * 0.45, 0.2, 0.2], [y + h * 0.5, 0.32, 0.32], [y + h, 0, 0]], 4, DARK, { rotation: Math.PI / 4 }); }
  if (d > 2) for (const [c, half, low, top] of rows) { course(out, F, u + c - half - 0.12, u + c + half + 0.12, low - 0.2, low, off + 0.2); flat(out, 'trim', F, u + c - half, u + c + half, (low + top) / 2 - 0.06, (low + top) / 2 + 0.06, off + 0.17, SASH); }
}
function crown(out, d) {
  hip(out, 'copper', [-20.2, ZR - 12.6, 20.2, ZR + 12.1], EAVE, [-8.4, ZR, 8.4, ZR], RIDGE, COPPER);
  if (d > 2) for (const [k, l] of [['s', 8.4], ['n', 8.4], ['e', 0], ['w', 0]]) {
    // Standing seams.
    const [F, D] = slopes[k], reach = l + (l ? 11.8 : k === 'x' ? 0 : 12.1);
    for (let u = -Math.floor(reach / 1.5) * 1.5; u <= reach; u += 1.5) {
      const over = Math.max(0, Math.abs(u) - l), top = RIDGE - (over / (l ? 11.8 : u < 0 === (k === 'e') ? 12.1 : 12.6)) * (RIDGE - EAVE) - 0.2, a = F.P(u, EAVE + 1, D(EAVE + 1)), b = F.P(u, top, D(top));
      if (top > EAVE + 3) rod(out, 'copper', a, b, 0.13, DEEP);
    }
  }
  if (d > 1) for (const [x, z] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) rod(out, 'copper', [x * 20.2, EAVE, z > 0 ? ZR + 12.1 : ZR - 12.6], [x * 8.4, RIDGE, ZR], 0.34, DEEP);
  for (const s of [-1, 1]) {
    finial(out, s * 8.4, ZR, RIDGE, 6.4, d);
    for (const [u, y] of [[3.2 * s, 77.6], [9.6 * s, 77.6], [12.7 * s, 72.4]]) lucarne(out, 's', u, y, 1, d);
    for (const [u, y] of [[5.6 * s + 1.1, 73.6], [9.8 * s + 1.1, 73.6], [2.2 * s, 84.2], [6.3 * s, 84.2]]) lucarne(out, 'n', u, y, 1, d);
    lucarne(out, s > 0 ? 'e' : 'w', 0, 84, 4, d);
  }
  lucarne(out, 'n', -4.9, 79, 5, d); lucarne(out, 'n', 6, 79, 3, d);
  // The stone dormers.
  const A = wallFace([-17.4, 21.5], [17.4, 21.5]);
  for (const s of [-1, 1]) {
    gabled(out, A, 17.4 + 7.1 * s, [2.1, 65.1, 75], [1.5, 77.6], 2.2, [-4.6, 0.75], [[-0.8, 0.58, 66.3, 68.2], [0.8, 0.58, 66.3, 68.2], [-0.8, 0.58, 71.6, 73.8], [0.8, 0.58, 71.6, 73.8]], d);
    if (d > 1) corbels(out, A, 17.4 + 7.1 * s - 2.1, 17.4 + 7.1 * s + 2.1, 64.2, 65.1, 0.55, d, 1.4);
  }
  if (d) gabled(out, A, 17.4, [1.15, 71.2, 74.8], [1.15, 74.8], 2.9, [-2.8, 0.1], [[0, 0.6, 72.2, 74]], d);
  const [N, D] = slopes.n;
  gabled(out, N, 1.1, [2.2, 72, 78.2], [1.45, 81.4], 2.6, [D(83.6) - 0.2, D(73) + 0.2], [[-0.85, 0.6, 74, 76.8], [0.85, 0.6, 74, 76.8], [0, 0.7, 78.7, 80.7]], d);
  // The chimney on the ridge: a shaft of eight sides with an open lantern.
  const eight = { rotation: Math.PI / 8 }, n = d > 1 ? 8 : 6;
  lathe(out, 'wall', [0, ZR], d > 1 ? [[95, 2.75, 2.75], [104.6, 2.65, 2.65], [104.9, 3, 3], [105.3, 3, 3], [105.3, 2.5, 2.5], [108.2, 2.5, 2.5], [108.5, 2.8, 2.8], [109.1, 2.8, 2.8], [109.3, 2.2, 2.2]] : [[95, 2.75, 2.75], [109.3, 2.65, 2.65]], n, DARK, eight);
  if (d > 1) for (let i = 0; i < 8; i++) {
    const q = (i * Math.PI) / 4, h = 2.65 * Math.sin(Math.PI / 8), r = Math.cos(Math.PI / 8), F = facade([2.5 * r * Math.sin(q), ZR + 2.5 * r * Math.cos(q)], [Math.cos(q), -Math.sin(q)]);
    arched(out, F, 0, 105.7, 107.1, 0.5, d, { r: 0.14, glass: SHADE, bars: false });
    if (d > 2) { const c = q + Math.PI / 8; rod(out, 'trim', [2.72 * Math.sin(c), 97, ZR + 2.72 * Math.cos(c)], [2.62 * Math.sin(c), 104.6, ZR + 2.62 * Math.cos(c)], 0.3, STONE); for (const y of [98.6, 101.6]) flat(out, 'trim', facade([2.72 * r * Math.sin(q), ZR + 2.72 * r * Math.cos(q)], [Math.cos(q), -Math.sin(q)]), -h * 0.55, h * 0.55, y, y + 2.2, 0.06, BASE); }
  }
}

/** Beside the great roof: a square block under a pointed copper roof, a glazed bay before it, the corner turret in front. */
function flanker(out, s, d) {
  const S = (x) => s * x, outer = s > 0 ? 'e' : 'w', b = mass(out, [...wing(s, 19, 30.3), 2.5, 16.7], 55.2, 69);
  const x = [15, 21.8, 23.4, 25, 30.7], [z0, z1, zm, h] = [2.1, 17.1, 9.6, 1.45], E = 68.9, L = 81.85, T = 85.5;
  for (const [z, q, k] of [[z1, zm + h, 1], [z0, zm - h, -1]]) {
    face(out, 'copper', [[S(x[0]), E, z], [S(x[4]), E, z], [S(x[3]), L, q], [S(x[0]), L, q]], [0, 0.3, k], COPPER);
    face(out, 'copper', [[S(x[1]), L, q], [S(x[3]), L, q], [S(x[2]), T, zm]], [0, 0.3, k], COPPER);
  }
  face(out, 'copper', [[S(x[4]), E, z0], [S(x[4]), E, z1], [S(x[3]), L, zm + h], [S(x[3]), L, zm - h]], [s, 0.3, 0], COPPER);
  face(out, 'copper', [[S(x[3]), L, zm - h], [S(x[3]), L, zm + h], [S(x[2]), T, zm]], [s, 0.3, 0], COPPER);
  face(out, 'copper', [[S(x[1]), L, zm - h], [S(x[1]), L, zm + h], [S(x[2]), T, zm]], [-s, 0.3, 0], COPPER);
  face(out, 'copper', [[S(x[0]), L, zm - h], [S(x[1]), L, zm - h], [S(x[1]), L, zm + h], [S(x[0]), L, zm + h]], [0, 1, 0], COPPER);
  face(out, 'copper', [[S(x[0]), E, z0], [S(x[4]), E, z0], [S(x[4]), E, z1], [S(x[0]), E, z1]], [0, -1, 0], DEEP);
  finial(out, S(x[2]), zm, T, 6.6, d);
  if (d > 1) for (const z of [z0, z1]) { rod(out, 'copper', [S(x[4]), E, z], [S(x[2]), T, zm], 0.28, DEEP); }
  if (d > 2) for (let i = 1; i < 10; i++) for (const [z, q] of [[z1, 1], [z0, -1]]) { const u = 17 + i * 1.4, k = Math.min(L, E + ((x[4] - u) / (x[4] - x[2])) * (T - E)) - 0.3, w = (y) => z - (q * (z1 - zm) * (y - E)) / (T - E); if (k > E + 1) rod(out, 'copper', [S(u), E + 0.4, w(E + 0.4)], [S(u), k, w(k)], 0.13, DEEP); }
  if (!d) return;
  for (const k of ['s', outer]) {
    lines(out, b[k], 0, b[k].l, [[68.3, 0.5, 0.45]], d);
    corbels(out, b[k].F, 0, b[k].l, 67.3, 68.3, 0.34, d, 0.95);
    const u = k === 's' ? b.s.at(S(24.9)) : b[k].at(9.6);
    if (d > 1) gabled(out, b[k].F, u, [1.05, 66.4, 71], [1.05, 71], 3.1, [-2.6, 0.55], [[0, 0.62, 68, 70]], d);
    for (const v of k === 's' ? [0] : [-3.4, 3.4]) flat(out, 'glass', b[k].F, u + v - 0.62, u + v + 0.62, 62.8, 64.7, 0.12, GLASS);
    if (k === 's') { flat(out, 'glass', b.s.F, u - 0.62, u + 0.62, 57.6, 59.5, 0.12, GLASS); if (d > 1) lathe(out, 'trim', [S(24.9), 16.7], [[60, 0.1, 0.1], [61.6, 1.2, 1.2], [62.6, 1.2, 1.2]], 6, PALE); }
  }
  // The glazed bay over the flank.
  const p = [[30, 4.2], [32.2, 4.2], [33.8, 6.6], [33.8, 12.2], [32.2, 14.6], [30, 14.6]].map(([a, z]) => [S(a), z]), ring = (y, k) => p.map(([a, z]) => [S(30) + (a - S(30)) * k, y, 9.4 + (z - 9.4) * k]);
  tube(out, 'wall', [ring(55.4, 1), ring(60.6, 1)], STONE, { a: false });
  tube(out, 'copper', [ring(60.6, 1.08), ring(60.9, 1.08), ring(63.6, 0.3)], COPPER);
  const q = s > 0 ? p.toReversed() : p;
  for (let i = 1; i < 4; i++) { const F = wallFace(q[i], q[i + 1]), n = i === 2 ? 4 : 2, w = F.length / n; for (let j = 0; j < n; j++) flat(out, 'glass', F, w * j + 0.28, w * (j + 1) - 0.28, 57, 59.6, 0.12, GLASS); if (d > 2) { course(out, F, 0, F.length, 56.5, 56.8, 0.18); course(out, F, 0, F.length, 59.9, 60.3, 0.2); } }
  // The turret at the corner of the body.
  if (d < 2) return lathe(out, 'wall', [S(18.6), 20.9], [[48, 0.4, 0.4], [50.3, 2.1, 2.1], [71.8, 2.1, 2.1]], 6, STONE);
  const c = [S(18.7), 20.9], eight = { rotation: Math.PI / 8 };
  lathe(out, 'wall', c, [[47.6, 0.3, 0.3], [49.2, 1.5, 1.5], [50.2, 2.15, 2.15], [70, 2.15, 2.15]], 8, STONE, eight);
  lathe(out, 'trim', c, [[65.2, 2.15, 2.15], [65.4, 2.4, 2.4], [65.8, 2.4, 2.4], [66, 2.15, 2.15]], 8, PALE, eight);
  lathe(out, 'trim', c, [[70, 2.15, 2.15], [70.3, 2.5, 2.5], [70.9, 2.5, 2.5], [70.9, 1.9, 1.9]], 8, PALE, eight);
  for (let i = 0; i < 8; i++) {
    const g = (i * Math.PI) / 4, r = 2.15 * Math.cos(Math.PI / 8), F = facade([c[0] + r * Math.sin(g), c[1] + r * Math.cos(g)], [Math.cos(g), -Math.sin(g)]);
    if (d > 2) lathe(out, 'trim', [c[0] + 2.1 * Math.sin(g + Math.PI / 8), c[1] + 2.1 * Math.cos(g + Math.PI / 8)], [[70.9, 0.3, 0.3], [72.2, 0.24, 0.24], [73.1, 0, 0]], 4, DARK);
    if (F.normal[1] > 0.5) for (const y of [52.3, 56, 60.4, 67]) flat(out, 'glass', F, -0.32, 0.32, y, y + 1.8, 0.12, GLASS);
  }
}

/** The low blocks at the rear and the gateway from Hornby Street. */
function rear(out, d) {
  const o = { color: BRICK, slot: 'brick' };
  mass(out, [-19.1, 19.1, -22.4, -3.8], FOOT, 18, 18, '', o);
  mass(out, [-34.4, -19, -37.5, -20.3], FOOT, 16.9, 17.6, 'nw', o);
  mass(out, [-19, -13, -38.6, -22.4], FOOT, 17.6, 18.4, 'nw', o);
  mass(out, [11.2, 23.2, -38.4, -20.3], FOOT, 17.8, 18.5, 'n', o);
  mass(out, [-13, 11.2, -39, -22.4], FOOT, 21.45, 21.9, 'nesw', o);
  const loading = mass(out, [14.4, 23.4, -44.2, -38.4], FOOT, 15.4, 16, 'new', o);
  const k = mass(out, [23.2, 32.6, -44.4, -37.4], FOOT, 18.2, 18.8, 'new', o);
  mass(out, [23, 32.6, -37.4, -29.8], FOOT, 20.1, 20.7, 'nesw', o);
  mass(out, [19, 30, -29.8, -20.3], FOOT, 18.2, 18.8, 'e', o);
  mass(out, [32.6, 38.4, -37, -31.4], FOOT, 7.7, 8.3, 'nes', o);
  if (!d) return;
  mass(out, [-6, 5.4, -11.2, -3.8], 17.9, 21.6, 21.6, '', o);
  // The ballroom's skylight.
  hip(out, d > 1 ? 'deck' : 'deck', [-5.2, -33.6, 4.4, -27.4], 21.4, [-2.4, -30.5, 1.6, -30.5], 26.6, rgb('a9b4b4'));
  if (d > 1) {
    for (const [W, n] of [[k, 3], [loading, 3]]) { for (let i = 0; i < n; i++) flat(out, 'glass', W.n.F, (W.n.l * (i + 0.5)) / n - 1.2, (W.n.l * (i + 0.5)) / n + 1.2, 0.2, 3.6, 0.12, SHADE); }
    for (const [x0, x1, z0, z1, y, h] of [[-30.5, -26.5, -30, -23.6, 16.9, 3.7], [-11, -8.6, -36.8, -33, 21.4, 1.6], [6, 9, -26.6, -24, 21.4, 1.9], [25, 29, -26.6, -23, 18.2, 2.2], [-3, 1.6, -19, -14.6, 18, 1.4], [8, 12, -17.6, -13, 18, 1.8], [-14, -11, -14.4, -10, 18, 1.6]]) box(out, 'deck', x0, x1, y, y + h, z0, z1, rgb('a7a9a6'), false);
  }
  gateway(out, d);
}
function gateway(out, d) {
  const [x0, x1, z0, z1] = [-39.6, -38.2, -36.6, -21.6], F = wallFace([x0, z0], [x0, z1]), l = z1 - z0, t = x1 - x0;
  for (const [a, b] of [[0, 2.4], [l - 2.4, l]]) { fbox(out, 'wall', F, a, b, FOOT, 11.6, -t, 0.15, DARK); if (d > 1) for (const y of [8.1, 9.4, 11.4]) fbox(out, 'trim', F, a - 0.12, b + 0.12, y, y + 0.35, -t - 0.12, 0.35, BASE, { bottom: true }); if (d > 2) ring(out, F, (a + b) / 2, 7, 0.6, 0.2, 10, 0.3, BASE); }
  fbox(out, 'wall', F, 2.4, l - 2.4, 6.4, 10.6, -t, 0, DARK, { bottom: true });
  fbox(out, 'copper', F, 2.4, l - 2.4, 5.6, 6.6, -t + 0.1, 0.22, BEAM, { bottom: true });
  if (d < 2) return;
  course(out, F, 2.4, l - 2.4, 8.1, 8.45, 0.3, BASE); course(out, F, 2.4, l - 2.4, 10.5, 10.8, 0.25, BASE);
  crest(out, F, l / 2, 2.2, 9.2, 3.3, d, { off: 0.3, back: -t - 0.06, color: BASE });
  if (d > 2) { letters(out, 'trim', F, 'HOTEL VANCOUVER', l / 2, 5.86, 0.56, 0.27, SASH, { weight: 0.17, gap: 0.42 }); for (const u of [3.6, 4.9, l - 4.9, l - 3.6]) ring(out, F, u, 9.45, 0.42, 0.08, 8, 0.22, BASE); }
  box(out, 'deck', x1, -34.4, FOOT, 0.35, z0, z1, rgb('8f8d88'), false);
}

function build(out, d) {
  level = d;
  body(out, d);
  crown(out, d);
  forecourt(out, d);
  rear(out, d);
  for (const s of [-1, 1]) { range(out, s, d); flanker(out, s, d); }
}
const skyline = (out) => build(out, 0);
const OVER = undefined;

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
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

