/**
 * USS Missouri (BB-63), Pearl Harbor: the Iowa-class battleship of 1944 on which the Second World War ended, moored at
 * Ford Island as a museum ship since 1999 and shown as she lies there: haze grey, teak decks, three turrets with three
 * 16-inch guns each, the tower bridge with the forward funnel and black lattice mast behind it, the after funnel and
 * director, armored missile boxes between and abaft the funnels, three twin 5-inch mounts a side, the white awning over
 * the veranda deck where the surrender was signed, and the white marquee and flag on the fantail.
 *
 * Frame (footprint.json): +X to the bow (north-east), +Z to starboard (the channel; the pier lies to port and is the
 * World's own), Y = 0 the water. The hull is drawn between two water lines, `WATER` at y = 0 and `DECK` along the
 * sheer (`hullPoint`), with a bottom at -3. Levels: 0 skyline … 3 closeup.
 */
export const surfaces = {
  steel: { slot: 'wall', graph: 'metal_painted', roughness: 0.75 },
  teak: { slot: 'roof', graph: 'wood_plain', roughness: 0.95 },
  dark: { slot: 'trim', graph: 'metal_painted', roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#2b333b', roughness: 0.25 },
};

import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const HULL = rgb('99a0a7'),
  BOOT = rgb('2e3336'),
  UPPER = rgb('9aa1a8'),
  SHADED = rgb('7d848b'),
  PLATE = rgb('6d7277'),
  TEAK = rgb('a39079'),
  GUN = rgb('a6acb2'),
  BLACK = rgb('26292b'),
  BLOOMER = rgb('3a3d40'),
  BOX = rgb('b9bfc3'),
  CANVAS = rgb('eceae4'),
  CANVAS_SHADE = rgb('c9c7c0'),
  RED = rgb('a3383a'),
  WHITE = rgb('e9ebec'),
  RAIL = rgb('a9afb4'),
  PALE = UPPER,
  GLASS = rgb('2f3841'),
  SASH = UPPER,
  SHADE = BLACK,
  GILT = BLACK;

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** A flat strip from a to b ([u, y]) on a wall. */
function strip(out, slot, F, a, b, d, width, color) {
  const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (-(b[1] - a[1]) / n) * (width / 2),
    y = ((b[0] - a[0]) / n) * (width / 2);
  quad4(out, slot, F.P(a[0] - u, a[1] - y, d), F.P(b[0] - u, b[1] - y, d), F.P(b[0] + u, b[1] + y, d), F.P(a[0] + u, a[1] + y, d), color);
}

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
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
  I: ['2,0 2,6'], L: ['0,6 0,0 4,0'], M: ['0,0 0,6 2,3 4,6 4,0'], N: ['0,0 0,6 4,0 4,6'], O: ['1,0 0,1 0,5 1,6 3,6 4,5 4,1 3,0 1,0'], R: ['0,0 0,6 3,6 4,5 4,4 3,3.1 0,3.1', '2,3.1 4,0'],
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

/** A flag of the United States flying from a pole towards `dir` ([x, z], length 1). */
function flag(out, slot, [x, y, z], w, h, dir, d) {
  const RED = rgb('9f3038'),
    WHITE = rgb('e4e2de'),
    BLUE = rgb('2e3a5c');
  const n = d > 2 ? 6 : 2,
    bend = (k) => 0.09 * w * Math.sin(k * 5.2) * k;
  const at = (k, v, off) => [x + dir[0] * w * k - dir[1] * (bend(k) + off), y - h * v - 0.05 * w * k, z + dir[1] * w * k + dir[0] * (bend(k) + off)];
  const rows = d > 2 ? 13 : 1;
  for (const s of [1, -1])
    for (let i = 0; i < n; i++)
      for (let r = 0; r < rows; r++) {
        const k0 = i / n,
          k1 = (i + 1) / n,
          canton = k1 < 0.42 && (r + 0.5) / rows < 0.54;
        const o = 0.012 * s;
        face(out, slot, [at(k0, r / rows, o), at(k1, r / rows, o), at(k1, (r + 1) / rows, o), at(k0, (r + 1) / rows, o)], [-dir[1] * s, 0, dir[0] * s], rows === 1 ? (k1 < 0.6 ? BLUE : RED) : canton ? BLUE : r % 2 ? WHITE : RED);
      }
}

/** Value of a table of [x, value] at x: a curve through its points that never overshoots them. */
function table(t, x) {
  if (x <= t[0][0]) return t[0][1];
  let i = 1;
  while (i < t.length && x > t[i][0]) i++;
  if (i === t.length) return t.at(-1)[1];
  const slope = (k) => (t[k][1] - t[k - 1][1]) / (t[k][0] - t[k - 1][0]);
  const tangent = (k) => {
    if (k === 0) return slope(1);
    if (k === t.length - 1) return slope(k);
    const [p, q] = [slope(k), slope(k + 1)];
    return p * q <= 0 ? 0 : (2 * p * q) / (p + q);
  };
  const h = t[i][0] - t[i - 1][0],
    k = (x - t[i - 1][0]) / h;
  return t[i - 1][1] * (1 + 2 * k) * (1 - k) ** 2 + h * tangent(i - 1) * k * (1 - k) ** 2 + t[i][1] * k ** 2 * (3 - 2 * k) + h * tangent(i) * k ** 2 * (k - 1);
}

// ---------------------------------------------------------------- hull
/** Half-breadths at the keel's flat, at the water and at the main deck, and the height of that deck. */
const KEEL = [[-126, 0], [-118, 3.4], [-100, 8.6], [-80, 12.6], [-50, 15.2], [0, 15.2], [30, 12.6], [60, 8], [90, 3.8], [112, 1.2], [128, 0]],
  WATER = [[-132.5, 0], [-131, 2], [-122, 6.6], [-108, 11], [-92, 14.2], [-70, 16.1], [-30, 16.4], [10, 15.9], [30, 14.3], [50, 11.6], [70, 8.4], [90, 5.2], [110, 2.4], [122, 0.8], [128.4, 0]],
  DECK = [[-136.4, 0], [-135.6, 3], [-133, 5.2], [-128, 7.7], [-118, 11.1], [-105, 13.9], [-91, 15.6], [-69, 16.4], [-24, 16.5], [16, 16.1], [38, 14.9], [48, 13.6], [68, 10.8], [88, 7.8], [104, 5.6], [118, 4], [130, 2.9], [134, 2.1], [136.3, 0]],
  SHEER = [[-136, 7], [-90, 6.5], [-40, 6.4], [10, 6.6], [40, 7.1], [70, 8.1], [100, 9.4], [136, 11.3]];
const sheer = (x) => table(SHEER, x),
  halfDeck = (x) => table(DECK, x);
/** A point of the plating: k from stern to stem, t = 0 at the water and 1 at the deck (-1 at the bottom). */
function hullPoint(k, t, side) {
  const at = (line) => line[0][0] + (line.at(-1)[0] - line[0][0]) * k;
  const fore = Math.max(0, (k - 0.5) * 2);
  const [a, b, v] = t < 0 ? [WATER, KEEL, -t] : [WATER, DECK, t];
  const slide = t < 0 ? v : Math.pow(v, 0.9 + 1.7 * fore),
    flare = t < 0 ? v : Math.pow(v, 1 + 0.9 * fore);
  const [xa, xb] = [at(a), at(b)];
  const half = table(a, xa) + (table(b, xb) - table(a, xa)) * flare;
  return [xa + (xb - xa) * slide, t < 0 ? -3 * v : v * sheer(xb), side * half];
}
const NODES = [0, 0.003, 0.008, 0.016, 0.03, 0.05, 0.075, 0.105, 0.14, 0.18, 0.24, 0.32, 0.42, 0.52, 0.59, 0.65, 0.71, 0.765, 0.815, 0.86, 0.9, 0.93, 0.955, 0.975, 0.988, 0.996, 1];
const stations = (d) => pick(d, [0, 0.03, 0.14, 0.52, 0.86, 1], [0, 0.008, 0.03, 0.075, 0.18, 0.42, 0.59, 0.71, 0.815, 0.9, 0.975, 1], NODES, NODES.flatMap((k, i) => (i ? [(k + NODES[i - 1]) / 2, k] : [k])));
const BOOT_TOP = 0.12;
function hull(out, d) {
  const ks = stations(d),
    rows = pick(d, [-1, 0, 1], [-1, BOOT_TOP, 0.6, 1], [-1, 0, BOOT_TOP, 0.35, 0.6, 0.8, 1], [-1, 0, BOOT_TOP, 0.3, 0.45, 0.6, 0.72, 0.84, 0.93, 1]);
  for (const s of [1, -1])
    for (let j = 0; j + 1 < rows.length; j++)
      for (let i = 0; i + 1 < ks.length; i++) {
        const q = [hullPoint(ks[i], rows[j], s), hullPoint(ks[i + 1], rows[j], s), hullPoint(ks[i + 1], rows[j + 1], s), hullPoint(ks[i], rows[j + 1], s)];
        const x = (ks[i] + ks[i + 1]) / 2;
        for (const t of [[q[0], q[1], q[2]], [q[0], q[2], q[3]]]) face(out, 'steel', t, [x < 0.03 ? -1.5 : x > 0.985 ? 0.6 : 0, -0.1, s], rows[j + 1] <= (d ? BOOT_TOP : 0) ? BOOT : HULL);
      }
  // bottom and deck: teak from the fantail to the anchor gear, painted steel at both ends
  const [bot, top] = [ks.map((k) => hullPoint(k, -1, 1)), ks.map((k) => hullPoint(k, 1, 1))];
  const other = ([x, y, z]) => [x, y, -z];
  for (let i = 0; i + 1 < ks.length; i++) {
    face(out, 'steel', [bot[i], bot[i + 1], other(bot[i + 1]), other(bot[i])], [0, -1, 0], BOOT);
    const x = (top[i][0] + top[i + 1][0]) / 2,
      wood = x > -128 && x < 97;
    face(out, wood ? 'teak' : 'steel', [top[i], top[i + 1], other(top[i + 1]), other(top[i])], [0, 1, 0], wood ? TEAK : PLATE);
  }
}
/** Frame of a small flat piece of the plating round [k, t]: P(u, v, d) runs forward (aft to port), up and outwards. */
function plate(k, t, side) {
  const p = hullPoint(k, t, side),
    unit = (v) => v.map((c) => c / Math.hypot(...v));
  let u = unit(minus(hullPoint(k + 0.002, t, side), hullPoint(k - 0.002, t, side)));
  const rise = minus(hullPoint(k, t + 0.02, side), hullPoint(k, t - 0.02, side));
  let n = unit(cross(u, rise));
  if (n[2] * side < 0) n = n.map((c) => -c);
  let v = unit(cross(n, u));
  if (v[1] < 0) v = v.map((c) => -c);
  if (dot(cross(u, v), n) < 0) u = u.map((c) => -c);
  return { P: (a, b, e) => p.map((c, i) => c + u[i] * a + v[i] * b + n[i] * e) };
}
/** The line of the deck's edge from x0 to x1, `inset` within the plating. */
const edge = (x0, x1, side, inset, step) => {
  const n = Math.max(1, Math.round((x1 - x0) / step));
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = x0 + ((x1 - x0) * i) / n;
    return [x, sheer(x), side * (halfDeck(x) - inset)];
  });
};

// ---------------------------------------------------------------- guns
const circle = (x, y, z, r, n, rz = r) => Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * 6.28318), y, z + rz * Math.sin((i / n) * 6.28318)]);
/** A barrel or pipe: rings of radius r along a line; `list` holds [distance, radius, color of the piece that starts here]. */
function barrel(out, from, dir, list, n) {
  const l = Math.hypot(...dir),
    e = dir.map((c) => c / l);
  let u = Math.abs(e[1]) > 0.9 ? [1, 0, 0] : cross(e, [0, 1, 0]);
  u = u.map((c) => c / Math.hypot(...u));
  const v = cross(u, e);
  const ringAt = ([s, r]) => Array.from({ length: n }, (_, i) => from.map((c, m) => c + e[m] * s + r * (u[m] * Math.cos((i / n) * 6.28318) + v[m] * Math.sin((i / n) * 6.28318))));
  for (let i = 0; i + 1 < list.length; i++) tube(out, 'steel', [ringAt(list[i]), ringAt(list[i + 1])], list[i][2], { a: i === 0, b: i === list.length - 2 });
}
/** A three-gun 16-inch turret: its ring at x, the floor of the house at y, guns towards dir. */
function turret(out, x, foot, y, dir, lift, d) {
  const n = pick(d, 6, 10, 18, 28);
  if (d) tube(out, 'steel', [circle(x, foot, 0, 5.6, n), circle(x, y + 0.1, 0, 5.6, n)], HULL, { a: false, b: false });
  const P = (u, h, w) => [x + dir * u, y + h, dir * w];
  const low = [[-9.6, -4.1], [-7.6, -5.9], [-0.5, -6], [6.3, -4.9], [6.3, 4.9], [-0.5, 6], [-7.6, 5.9], [-9.6, 4.1]],
    high = [[-9.6, -4.1], [-7.6, -5.7], [-0.5, -5.7], [3.7, -4.6], [3.7, 4.6], [-0.5, 5.7], [-7.6, 5.7], [-9.6, 4.1]];
  const roof = (u) => 3.7 - 0.045 * Math.max(0, u + 2);
  tube(out, 'steel', [low.map(([u, w]) => P(u, 0, w)), high.map(([u, w]) => P(u, roof(u), w))], (i) => (i < 0 ? UPPER : HULL));
  if (d > 0) {
    const [a, b] = [P(-7.2, 1.7, -7.2), P(-5.6, 3, 7.2)];
    box(out, 'steel', Math.min(a[0], b[0]), Math.max(a[0], b[0]), a[1], b[1], -7.2, 7.2, UPPER);
  }
  if (d > 1) {
    for (const [u, w] of [[-3, -4], [-3, 4], [2.2, -3]]) tube(out, 'steel', [circle(...P(u, 3.5, w), 0.55, 8), circle(...P(u, 4.15, w), 0.5, 8)], SHADED, { a: false });
    face(out, 'dark', [P(-8, 3.76, -4.6), P(-1, 3.76, -4.6), P(-1, 3.76, 4.6), P(-8, 3.76, 4.6)], [0, 1, 0], PLATE);
  }
  // the guns with the black bags at their feet
  const rise = Math.tan((lift * Math.PI) / 180),
    m = pick(d, 4, 6, 10, 14);
  for (const w of [-3.1, 0, 3.1]) {
    const list = d > 1 ? [[0, 1.25, BLOOMER], [1.1, 1.15, BLOOMER], [2.1, 0.8, GUN], [6, 0.68, GUN], [13.6, 0.45, GUN], [14.2, 0.48, GUN], [14.7, 0.48, GUN]] : d ? [[0, 1.1, BLOOMER], [2, 0.75, GUN], [14.7, 0.47, GUN]] : [[1.6, 0.8, GUN], [14.7, 0.5, GUN]];
    barrel(out, P(4.2, 1.8, w), [dir, rise, 0], list, m);
    if (d > 2) {
      const e = [dir / Math.hypot(1, rise), rise / Math.hypot(1, rise)];
      const c = P(4.2, 1.8, w);
      barrel(out, [c[0] + e[0] * 14.68, c[1] + e[1] * 14.68, c[2]], [dir, rise, 0], [[0, 0.27, BLACK], [0.06, 0.27, BLACK]], 10);
    }
  }
}
/** A twin 5-inch mount facing outboard (side = +1 starboard). */
function mount(out, x, y, z, side, d) {
  if (!d) return box(out, 'steel', x - 2.2, x + 2.2, y - 0.9, y + 2.8, z - 2.2, z + 2.2, UPPER, false);
  tube(out, 'steel', [circle(x, y - 0.9, z, 2.1, pick(d, 5, 8, 12, 16)), circle(x, y, z, 2.1, pick(d, 5, 8, 12, 16))], SHADED, { a: false, b: false });
  const P = (u, h, w) => [x + u, y + h, z + side * w];
  tube(out, 'steel', [[[-2.2, -2.6], [2.2, -2.6], [2.2, 1.9], [-2.2, 1.9]], [[-2.2, -2.6], [2.2, -2.6], [2.2, 2.3], [-2.2, 2.3]], [[-2.1, -2.4], [2.1, -2.4], [2.1, 0.7], [-2.1, 0.7]]].map((r, i) => r.map(([u, w]) => P(u, [0, 1.3, 3][i], w))), UPPER);
  for (const u of [-1, 1]) {
    if (d > 1) face(out, 'dark', [P(u - 0.42, 1.3, 2.34), P(u + 0.42, 1.3, 2.34), P(u + 0.42, 2.7, 1.1), P(u - 0.42, 2.7, 1.1)], [0, 0.4, side], BLACK);
    if (d) barrel(out, P(u, 1.7, 1.3), [0, 0.32, side], [[0, 0.24, GUN], [4.6, 0.13, GUN]], pick(d, 4, 4, 6, 8));
  }
}

// ---------------------------------------------------------------- superstructure
/** One tier of the superstructure: a plan with a dark deck on it, a rail round it and scuttles in its sides. */
function tier(out, ring, y0, y1, d, { rail = true, color = UPPER, top = PLATE, teak = false } = {}) {
  extrude(out, 'steel', ring, y0, y1, color, { top: true, bottom: false, topSlot: teak ? 'teak' : 'steel', topColor: teak ? TEAK : top });
  if (!rail) return;
  const path = [...ring, ring[0]].map(([x, z]) => [x, y1, z]);
  railing(out, 'dark', path, 1.05, d, { pitch: 2.6, rails: 2, w: 0.07, color: RAIL });
}
const sym = (half) => [...half, ...half.toReversed().map(([x, z]) => [x, -z])];
const TIER1 = sym([[-61, 5], [-57, 8.6], [-45, 10.2], [-41, 8.6], [-6, 8.6], [-3, 10.8], [8, 11.8], [27, 11.8], [32.5, 9.2], [36, 5.5]]).reverse(),
  TIER2 = sym([[-57, 5.5], [-54, 7.6], [-34, 7.6], [-33, 8.4], [-16, 8.4], [-15, 7.2], [11, 7.2], [18, 5.6], [20.5, 3]]).reverse();
const Y1 = 9.4,
  Y2 = 12.1,
  Y3 = 14.8,
  Y4 = 17.6;
const doors = (out, list, d) => {
  if (d > 1) for (const [x, y, z, s] of list) flat(out, 'dark', facade([x, z], [s, 0]), -0.42, 0.42, y + 0.35, y + 2.05, 0.06, SHADED);
};
/** A funnel: an oval casing with a black sloping hood. */
function funnel(out, x, y0, y1, d, { cap = 2, mark = false } = {}) {
  const n = pick(d, 6, 10, 18, 28),
    lean = -0.5;
  const oval = (h, rx, rz, tilt = 0) => circle(x + (lean * (h - y0)) / 12, h, 0, rx, n, rz).map(([a, b, c]) => [a, b + tilt * (a - x), c]);
  tube(out, 'steel', [oval(y0, 4.4, 3.5), oval(y1 - 1, 3.9, 3.1), oval(y1, 3.9, 3.1, 0.04)], UPPER, { a: false, b: false });
  tube(out, 'dark', [oval(y1, 4.1, 3.3, 0.04), oval(y1 + cap * 0.55, 3.8, 3, 0.1), oval(y1 + cap, 2.6, 1.9, 0.12)], BLACK);
  if (d > 1) {
    tube(out, 'dark', [oval(y1 - 1.5, 4.7, 3.9), oval(y1 - 1.3, 4.7, 3.9)], SHADED);
    railing(out, 'dark', oval(y1 - 1.3, 4.6, 3.8), 1, d, { pitch: 3, rails: 1, color: RAIL });
    for (const [dx, z] of [[-3, 2.6], [-3, -2.6]]) rod(out, 'dark', [x + dx, y0 + 1, z], [x + dx - 0.4, y1 + cap + 1.4, z * 0.8], 0.22, BLACK);
  }
  if (mark && d > 1) for (const s of [1, -1]) letters(out, 'dark', facade([x - 0.3, s * 3.62], [s, 0]), 'E', 0, y1 - 5, 1.6, 0.06, RED, { weight: 0.18 });
}
/** The after director: a cone with a rangefinder's box on it. */
function director(out, x, y0, y1, d, r0 = 2.6, r1 = 1.4) {
  const n = pick(d, 6, 8, 12, 18);
  tube(out, 'steel', [circle(x, y0, 0, r0, n), circle(x, y1, 0, r1, n)], UPPER, { a: false });
  tube(out, 'steel', [circle(x, y1, 0, r1 + 1, n), circle(x, y1 + 0.25, 0, r1 + 1, n)], SHADED);
  box(out, 'steel', x - 1.7, x + 1.7, y1 + 0.25, y1 + 2.3, -1.6, 1.6, UPPER);
  if (d) box(out, 'steel', x - 0.6, x + 0.4, y1 + 1.1, y1 + 1.9, -3.4, 3.4, UPPER);
}
/** A Mark 37 director on its trunk. */
function mark37(out, x, y0, y1, z, d) {
  if (!d) return box(out, 'steel', x - 1.6, x + 1.6, y0, y1 + 1.9, z - 1.6, z + 1.6, UPPER, false);
  const n = pick(d, 5, 8, 12, 16);
  tube(out, 'steel', [circle(x, y0, z, 1.5, n), circle(x, y1, z, 1.5, n)], UPPER, { a: false });
  tube(out, 'steel', [circle(x, y1, z, 1.9, n), circle(x, y1 + 1.9, z, 1.7, n)], UPPER);
  if (d) box(out, 'steel', x - 0.35, x + 0.35, y1 + 0.8, y1 + 1.5, z - 2.7, z + 2.7, UPPER);
  if (d > 1) barrel(out, [x + 0.2, y1 + 1.9, z], [0.8, 0.5, 0], [[0, 0.3, SHADED], [0.6, 0.95, SHADED], [0.8, 1, SHADED]], 12);
}
const dome = (out, x, y, z, d) => {
  if (!d) return;
  box(out, 'steel', x - 0.7, x + 0.7, y, y + 1.3, z - 0.7, z + 0.7, UPPER, false);
  tube(out, 'steel', [circle(x, y + 1.3, z, 0.62, pick(d, 6, 6, 10, 14)), circle(x, y + 2.8, z, 0.62, pick(d, 6, 6, 10, 14)), circle(x, y + 3.35, z, 0.25, pick(d, 6, 6, 10, 14))], WHITE);
  if (d > 1) rod(out, 'dark', [x, y + 1.1, z], [x, y + 1.35, z + Math.sign(z) * 1.6], 0.2, BLACK, { caps: true });
};
/** An armored box of four Tomahawks lying along `a` (unit [x, z]). */
function missiles(out, x, y, z, a, d) {
  const [l, w, h] = [3.6, 1.05, 2],
    p = (s, t, e) => [x + a[0] * s * l - a[1] * t * w, y + e * h, z + a[1] * s * l + a[0] * t * w];
  tube(out, 'steel', [0.25, 1].map((e) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => p(s, t, e))), BOX);
  if (d > 1) for (const s of [-0.7, 0, 0.7]) tube(out, 'dark', [[[s - 0.02, -1.05], [s + 0.02, -1.05], [s + 0.02, 1.05], [s - 0.02, 1.05]].map(([u, t]) => p(u, t, 0.3)), [[s - 0.02, -1.05], [s + 0.02, -1.05], [s + 0.02, 1.05], [s - 0.02, 1.05]].map(([u, t]) => p(u, t, 1.03))], SHADED);
  if (d > 1) for (const s of [-0.6, 0.6]) box(out, 'steel', p(s, 0, 0)[0] - 0.5, p(s, 0, 0)[0] + 0.5, y, y + h * 0.3, p(s, 0, 0)[2] - 0.5, p(s, 0, 0)[2] + 0.5, SHADED, false);
}
/** The bridge with its ribbon of windows, the fire-control tower, and the lattice mast behind it. */
function tower(out, d) {
  // bridge
  const wing = sym([[1, 5], [4, 7.6], [11, 7.6], [15.5, 5.4], [17.5, 2.6]]).reverse();
  tier(out, wing, Y2, Y3, d, {});
  tier(out, sym([[0, 4.6], [9.5, 4.6], [13.5, 3.8], [16, 2]]).reverse(), Y3, Y4, d, {});
  if (d) {
    const front = [[4, 7.6], [11, 7.6], [15.5, 5.4], [17.5, 2.6], [17.5, -2.6], [15.5, -5.4], [11, -7.6], [4, -7.6]];
    const front2 = [[3, 4.6], [9.5, 4.6], [13.5, 3.8], [16, 2], [16, -2], [13.5, -3.8], [9.5, -4.6], [3, -4.6]];
    for (const [ring, y] of [[front, Y2 + 1.25], [front2, Y3 + 1.35]])
      for (let i = 0; i + 1 < ring.length; i++) {
        const [a, b] = [ring[i + 1], ring[i]],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const n = Math.max(1, Math.round(l / 1.15));
        const out1 = [(a[1] - b[1]) / l, (b[0] - a[0]) / l],
          c = [(a[0] + b[0]) / 2 - 6, (a[1] + b[1]) / 2],
          sg = out1[0] * c[0] + out1[1] * c[1] > 0 ? 1 : -1;
        const P = (u, h, e) => [b[0] + ((a[0] - b[0]) * u) / l + out1[0] * sg * e, h, b[1] + ((a[1] - b[1]) * u) / l + out1[1] * sg * e];
        const want = [out1[0] * sg, 0, out1[1] * sg];
        if (d < 2) face(out, 'glass', [P(0.2, y, 0.08), P(l - 0.2, y, 0.08), P(l - 0.2, y + 0.85, 0.08), P(0.2, y + 0.85, 0.08)], want, GLASS);
        else for (let k = 0; k < n; k++) face(out, 'glass', [P((l * (k + 0.14)) / n, y, 0.07), P((l * (k + 0.86)) / n, y, 0.07), P((l * (k + 0.86)) / n, y + 0.85, 0.07), P((l * (k + 0.14)) / n, y + 0.85, 0.07)], want, GLASS);
      }
  }
  mark37(out, 9, Y4, 21.4, 0, d);
  // fire-control tower: narrowing in steps, a platform round each
  const steps = [[Y2, 20.5, 5.4, 4.2, -1.5], [20.5, 26, 3.9, 3.3, -1.5], [26, 31.2, 3, 2.7, -1.6]];
  for (const [y0, y1, rx, rz, x] of steps) {
    const c = 1.1,
      ring = (e) => [[x - rx - e, -rz - e + c], [x - rx - e + c, -rz - e], [x + rx + e - c, -rz - e], [x + rx + e, -rz - e + c], [x + rx + e, rz + e - c], [x + rx + e - c, rz + e], [x - rx - e + c, rz + e], [x - rx - e, rz + e - c]];
    if (!d) { box(out, 'steel', x - rx, x + rx, y0, y1, -rz, rz, UPPER, false); continue; }
    tube(out, 'steel', [y0, y1].map((y) => ring(0).map(([a, b]) => [a, y, b])), UPPER, { a: false });
    tube(out, 'steel', [y1 - 0.25, y1 + 0.05].map((y) => ring(0.9).map(([a, b]) => [a, y, b])), SHADED);
    railing(out, 'dark', [...ring(0.8), ring(0.8)[0]].map(([a, b]) => [a, y1 + 0.05, b]), 1, d, { pitch: 2.4, rails: 2, w: 0.06, color: RAIL });
    if (d > 1) for (const s of [1, -1]) {
      box(out, 'steel', x - rx * 0.5, x + rx * 0.5, (y0 + y1) / 2 - 0.8, (y0 + y1) / 2 + 0.9, s > 0 ? rz - 0.1 : -rz - 1.1, s > 0 ? rz + 1.1 : -rz + 0.1, UPPER);
      for (const u of [-0.6, 0.6]) flat(out, 'glass', facade([x, s * rz], [s, 0]), u * rx - 0.4, u * rx + 0.4, y1 - 1.6, y1 - 0.9, 0.06, GLASS);
    }
    if (d > 1) for (const u of [-0.5, 0.5]) flat(out, 'glass', wallFace([x + rx, rz], [x + rx, -rz]), rz + u * rz - 0.5, rz + u * rz + 0.5, y1 - 1.7, y1 - 0.9, 0.06, GLASS);
  }
  // the main battery director with the arms of its rangefinder
  const n = pick(d, 6, 8, 12, 18);
  tube(out, 'steel', [circle(-1.6, 31.2, 0, 2.2, n), circle(-1.6, 32.6, 0, 2.2, n)], UPPER, { a: false });
  tube(out, 'steel', [circle(-1.6, 32.6, 0, 2.5, n), circle(-1.6, 34.8, 0, 2.2, n)], UPPER);
  box(out, 'steel', -2.5, -0.9, 33.1, 34.4, -4.1, 4.1, UPPER);
  if (d > 1) box(out, 'steel', -3, 0.6, 34.8, 35.7, -1.7, 1.7, SHADED, false);
  if (d > 1) for (const s of [1, -1]) {
    rod(out, 'steel', [1.5, 22.6, s * 4], [2.2, 22.6, s * 6.6], 0.5, SHADED);
    ball(out, 'steel', [2.4, 23.8, s * 6.8], [1.25, 1.35, 1.25], pick(d, 6, 6, 8, 14), pick(d, 4, 4, 5, 8), WHITE);
  }
}
function mast(out, d) {
  const X = -12.5,
    top = 37.6;
  const legs = [[-16.6, 3.2], [-8.4, 3.2], [-8.4, -3.2], [-16.6, -3.2]],
    head = [[-14.6, 1.5], [-10.4, 1.5], [-10.4, -1.5], [-14.6, -1.5]];
  const at = (i, k) => [legs[i][0] + (head[i][0] - legs[i][0]) * k, 17 + (top - 17) * k, legs[i][1] + (head[i][1] - legs[i][1]) * k];
  const w = pick(d, 0.7, 0.55, 0.38, 0.34);
  for (let i = 0; i < 4; i++) rod(out, 'dark', at(i, 0), at(i, 1), w, BLACK);
  if (d) {
    const marks = [0.36, 0.58, 0.8, 1];
    marks.forEach((k, m) => {
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        rod(out, 'dark', at(i, k), at(j, k), w * 0.6, BLACK);
        if (m && d > 1) rod(out, 'dark', at(m % 2 ? i : j, marks[m - 1]), at(m % 2 ? j : i, k), w * 0.55, BLACK);
      }
    });
  }
  // platform and yard
  box(out, 'dark', -16.6, -8.6, top, top + 0.35, -3, 3, BLACK);
  box(out, 'dark', X - 0.9, X + 0.9, top, top + 0.35, -8.2, 8.2, BLACK);
  if (d > 1) {
    for (const s of [1, -1]) {
      rod(out, 'dark', [X, top - 3.4, s * 1.8], [X, top, s * 7.4], 0.24, BLACK);
      for (const z of [4.6, 6.4, 8]) rod(out, 'dark', [X, top + 0.3, s * z], [X, top + 2.1 + (z % 2), s * z], 0.16, BLACK, { caps: true });
    }
    railing(out, 'dark', [[-16.4, top + 0.35, -2.9], [-8.8, top + 0.35, -2.9], [-8.8, top + 0.35, 2.9], [-16.4, top + 0.35, 2.9], [-16.4, top + 0.35, -2.9]], 1.1, d, { pitch: 2, rails: 2, w: 0.08, color: BLACK });
  }
  // the air-search radar and, abaft it, the tall pole
  barrel(out, [-10.4, top + 0.3, 0], [0, 1, 0], [[0, 0.75, BLACK], [2.8, 0.55, BLACK]], pick(d, 4, 5, 8, 10));
  const F = facade([-10.4, 0], [0.42, 0.9075]);
  const [rows, cols] = pick(d, [1, 1], [1, 2], [3, 6], [5, 10]);
  const dish = (u, v) => F.P(u, top + 2.7 + v, 1.1 - 0.1 * u * u * 0.35 - Math.abs(v - 1.3) * 0.2);
  for (let i = 0; i <= cols; i++) for (const g of d > 1 ? [0] : []) rod(out, 'dark', dish(-3.4 + (6.8 * i) / cols, g), dish(-3.4 + (6.8 * i) / cols, 2.6), 0.12, BLACK);
  if (d > 1) for (let j = 0; j <= rows; j++) for (let i = 0; i < cols; i++) rod(out, 'dark', dish(-3.4 + (6.8 * i) / cols, (2.6 * j) / rows), dish(-3.4 + (6.8 * (i + 1)) / cols, (2.6 * j) / rows), 0.12, BLACK);
  else for (const s of [1, -1]) face(out, 'dark', [dish(-3.2, 0.2), dish(3.2, 0.2), dish(3.2, 2.4), dish(-3.2, 2.4)], minus(F.P(0, 0, s), F.P(0, 0, 0)), BLACK);
  rod(out, 'dark', [-15.4, top, 0], [-15.4, 46, 0], pick(d, 0.7, 0.55, 0.5, 0.45), BLACK);
  rod(out, 'dark', [-15.4, 46, 0], [-15.4, 53, 0], pick(d, 0.5, 0.42, 0.34, 0.3), BLACK, { caps: true });
  if (d > 1) box(out, 'dark', -16.1, -14.7, 50.6, 51, -0.7, 0.7, BLACK);
}
/** Canvas stretched over a frame: `ridge` and `eave` heights over y. */
function marquee(out, x0, x1, half, y, eave, ridge, d) {
  const n = pick(d, 1, 2, 4, 4),
    sag = (k) => ridge - (d > 1 ? 0.35 * Math.sin(k * n * Math.PI) ** 2 : 0);
  const m = d > 2 ? n * 6 : d > 1 ? n * 4 : n;
  const end = 5.5;
  const R = (k) => [x0 + end + (x1 - x0 - 2 * end) * k, y + sag(k), 0],
    E = (k, s) => [x0 + (x1 - x0) * k, y + eave, s * half];
  for (const up of d ? [1, -1] : [1])
    for (const s of [1, -1]) {
      const o = up < 0 ? -0.1 : 0,
        P = (p) => [p[0], p[1] + o, p[2]],
        c = up > 0 ? CANVAS : CANVAS_SHADE;
      for (let i = 0; i < m; i++) face(out, 'dark', [E(i / m, s), E((i + 1) / m, s), R((i + 1) / m), R(i / m)].map(P), [0, up, s * up * 0.5], c);
      if (s > 0) for (const [k, dx] of [[0, -1], [1, 1]]) face(out, 'dark', [E(k, 1), E(k, -1), R(k)].map(P), [dx * up * 0.5, up, 0], c);
    }
  if (!d) return box(out, 'dark', x0 + 0.5, x1 - 0.5, y, y + eave, -half + 0.5, half - 0.5, SHADED, false);
  // scalloped sides between the poles
  const bays = pick(d, 0, 5, 6, 6);
  for (const s of [1, -1])
    for (let i = 0; i <= bays; i++) {
      const x = x0 + ((x1 - x0) * i) / bays;
      rod(out, 'dark', [x, y, s * (half - 0.1)], [x, y + eave, s * (half - 0.1)], 0.2, WHITE);
      if (i === bays || d < 2) continue;
      const w = (x1 - x0) / bays,
        q = Array.from({ length: d > 2 ? 9 : 5 }, (_, k, a = d > 2 ? 8 : 4) => [x + (w * k) / a, y + eave - 0.25 - 1.5 * Math.pow(Math.abs((2 * k) / a - 1), 2.4)]);
      for (let k = 0; k + 1 < q.length; k++) for (const g of [1, -1]) face(out, 'dark', [[q[k][0], y + eave, s * half + g * 0.02], [q[k + 1][0], y + eave, s * half + g * 0.02], [...q[k + 1], s * half + g * 0.02], [...q[k], s * half + g * 0.02]], [0, 0, g], CANVAS);
    }
}
/** The awning over the veranda deck, starboard of the second turret. */
function awning(out, d) {
  const xs = [10.5, 15.5, 20.5, 25.5, 30.5],
    low = [11.6, 11.6, 11.7, 11.4, 9.8],
    y = Y1 + 2.5;
  const use = d > 0 ? [0, 1, 2, 3, 4] : [0, 4];
  for (let j = 0; j + 1 < use.length; j++) {
    const [a, b] = [use[j], use[j + 1]];
    for (const up of [1, -1]) {
      const P = (i, k) => [xs[i], y + 1.5 * k + (up < 0 ? -0.08 : 0), low[i] + (6.4 - low[i]) * k];
      face(out, 'dark', [P(a, 0), P(b, 0), P(b, 1), P(a, 1)], [0, up, 0.3 * up], up > 0 ? CANVAS : CANVAS_SHADE);
    }
  }
  if (d > 1) for (let i = 0; i < 5; i++) for (const z of [low[i] - 0.1]) rod(out, 'dark', [xs[i], Y1, z], [xs[i], y, z], 0.14, WHITE);
}
/** A ship's boat in its davits. */
function boat(out, x, y, z, d) {
  if (!d) return;
  const ringAt = (u, w, lo) => [[x + u, y + 2.1, z - w], [x + u, y + 2.1, z + w], [x + u, y + lo, z + w * 0.45], [x + u, y + lo, z - w * 0.45]];
  tube(out, 'steel', [ringAt(-5, 1.35, 0.5), ringAt(0, 1.6, 0.4), ringAt(3.5, 1.2, 0.6), ringAt(5.4, 0.1, 1.5)], (i) => (i < 0 ? SHADED : i === 0 ? CANVAS : WHITE));
  box(out, 'steel', x - 2, x + 1.6, y + 2.1, y + 3.3, z - 1.1, z + 1.1, UPPER, false);
  if (d > 1) for (const u of [-6.2, 6.2]) {
    rod(out, 'steel', [x + u, y, z - 1.6], [x + u, y + 5.6, z - 1.6], 0.5, UPPER);
    rod(out, 'steel', [x + u, y + 5.6, z - 1.85], [x + u, y + 5.6, z + 0.9], 0.45, UPPER, { caps: true });
  }
}

function deckGear(out, d) {
  if (d < 1) return;
  // the forecastle: bulwark round the stem, capstans, chains, anchors, the broad antenna, the jackstaff
  const k = [120, 125, 130, 133, 135, 136.2];
  for (const s of [1, -1])
    for (let i = 0; i + 1 < k.length; i++) {
      const p = (x, h, inn) => [x - inn * 0.4, sheer(x) + h * Math.min(1, (x - 119) / 6), s * Math.max(0, halfDeck(x) - inn)];
      for (const [inn, g] of [[0, 1], [0.22, -1]]) face(out, 'steel', [p(k[i], -0.05, inn), p(k[i + 1], -0.05, inn), p(k[i + 1], 1.1, inn), p(k[i], 1.1, inn)], [g * 0.4, 0, g * s], HULL);
      face(out, 'steel', [p(k[i], 1.1, 0), p(k[i + 1], 1.1, 0), p(k[i + 1], 1.1, 0.22), p(k[i], 1.1, 0.22)], [0, 1, 0], HULL);
    }
  for (const s of [1, -1]) {
    tube(out, 'steel', [circle(96, sheer(96) - 0.1, s * 2.4, 0.9, pick(d, 6, 6, 10, 14)), circle(96, sheer(96) + 1.3, s * 2.4, 0.75, pick(d, 6, 6, 10, 14))], SHADED, { a: false });
    if (d > 1) {
      rod(out, 'dark', [97, sheer(97) + 0.32, s * 1.7], [124, sheer(124) + 0.26, s * 1.3], 0.34, BLOOMER, { caps: true });
      const A = plate(0.957, 0.72, s);
      for (const [a, b, v, w] of [[-0.3, 0.3, -1.3, 1.1], [-1.3, 1.3, -1.5, -0.9], [-1.5, -0.9, -1.4, 0], [0.9, 1.5, -1.4, 0]]) tube(out, 'dark', [0.02, 0.5].map((e) => [[a, v], [b, v], [b, w], [a, w]].map(([u, q]) => A.P(u, q, e))), SHADED, { a: false });
    }
  }
  if (d > 1) {
    for (const [x, z, a, b, h] of [[80, 3.2, 1.2, 0.9, 0.7], [80, -3.2, 1.2, 0.9, 0.7], [88, 0, 1.6, 1.1, 0.8], [-85, 8, 1.2, 1.2, 1.3], [-92, -7, 1.2, 1.2, 1.3], [-66, 12, 1.4, 0.9, 1.2], [-66, -12, 1.4, 0.9, 1.2]]) box(out, 'steel', x - a, x + a, sheer(x) - 0.1, sheer(x) + h, z - b, z + b, UPPER, false);
    // the wave breaker forward of the first turret
    for (const s of [1, -1]) face(out, 'steel', [[80, sheer(80), 0], [76, sheer(76), s * 5.6], [76, sheer(76) + 1, s * 5.6], [80, sheer(80) + 1, 0]], [1, 0, 0], UPPER), face(out, 'steel', [[80, sheer(80), 0], [76, sheer(76), s * 5.6], [76, sheer(76) + 1, s * 5.6], [80, sheer(80) + 1, 0]], [-1, 0, 0], UPPER);
  }
  const y = sheer(108);
  tube(out, 'steel', [circle(108, y - 0.1, 0, 1.7, pick(d, 5, 6, 8, 12)), circle(108, y + 3.2, 0, 0.5, pick(d, 5, 6, 8, 12))], UPPER, { a: false });
  rod(out, 'steel', [108, y + 3, 0], [108, y + 10.5, 0], pick(d, 0.4, 0.35, 0.22, 0.2), UPPER, { caps: true });
  if (d > 1) for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    for (const [h, r, e] of [[4, 3, 5.2], [10.3, 1.7, 10.3]]) rod(out, 'steel', [108, y + e, 0], [108 + r * Math.cos(a), y + h + 0.6, r * Math.sin(a)], 0.09, UPPER);
  }
  rod(out, 'steel', [134, sheer(134), 0], [134, sheer(134) + 6.5, 0], 0.18, UPPER, { caps: true });
  rod(out, 'steel', [-135, sheer(-135), 0], [-137, sheer(-135) + 7.6, 0], 0.2, UPPER, { caps: true });
  if (d > 1) flag(out, 'dark', [-136.9, sheer(-135) + 7.3, 0], 3.6, 2, [-0.8, 0.6], d);
  // after gun tubs at the stern
  for (const s of [1, -1]) tube(out, 'steel', [circle(-131.3, sheer(-131) - 0.1, s * 3.2, 1.8, pick(d, 6, 6, 10, 16)), circle(-131.3, sheer(-131) + 1.1, s * 3.2, 1.8, pick(d, 6, 6, 10, 16))], UPPER, { a: false });
  for (const s of [1, -1]) {
    railing(out, 'dark', edge(-133, 119, s, 0.25, 9), 1.1, d, { pitch: 3, rails: 3, w: 0.07, color: RAIL });
    if (d > 1) for (const [i, c] of ['6', '3'].entries()) {
      const F = plate(0.925 + s * (i - 0.5) * 0.0083, 0.7, s);
      letters(out, 'dark', F, c, 0.22, -1.35, 2.4, 0.14, BLACK, { weight: 0.2, wide: 0.6 });
      letters(out, 'dark', F, c, 0, -1.2, 2.4, 0.2, WHITE, { weight: 0.2, wide: 0.6 });
    }
  }
}

function build(out, d) {
  hull(out, d);
  deckGear(out, d);
  tier(out, TIER1, 5.9, Y1, d, { teak: true });
  tier(out, TIER2, Y1, Y2, d);
  turret(out, 55.7, 7, 8.3, 1, 5, d);
  turret(out, 32.5, 7, 10.7, 1, 6, d);
  turret(out, -72.5, 6, 7.4, -1, 12, d);
  for (const s of [1, -1]) {
    mount(out, -37, 7.3, s * 12.6, s, d);
    mount(out, -9.5, 7.3, s * 12.4, s, d);
    mount(out, 0.2, 10.2, s * 9.2, s, d);
  }
  tower(out, d);
  tier(out, sym([[-17.6, 4.6], [-6, 4.6]]).reverse(), Y2, 17, d, { rail: false });
  funnel(out, -12.4, 17, 24.6, d);
  mast(out, d);
  // the platform between the funnels with its missiles
  tier(out, sym([[-33, 8.6], [-19, 8.6]]).reverse(), Y2, 14.4, d);
  if (d) for (const s of [1, -1]) for (const x of [-29.4, -24.6]) missiles(out, x, 14.4, s * 4.6, [0, 1], d);
  // after house: funnel, director, more missiles
  tier(out, sym([[-46, 4.4], [-33, 4.4]]).reverse(), Y2, 15.6, d);
  funnel(out, -38.8, 15.6, 23.2, d, { mark: true });
  tier(out, sym([[-56, 3.4], [-49, 3.4]]).reverse(), Y2, 14, d, { rail: false });
  director(out, -52.8, 14, 19.4, d);
  if (d) for (const s of [1, -1]) for (const [x, z] of [[-54, 6], [-46.8, 6.3]]) missiles(out, x, Y2, s * z, [0.97, s * 0.243], d);
  for (const s of [1, -1]) {
    dome(out, -17.6, Y3 - 0.4, s * 6.9, d);
    dome(out, -43.5, Y2, s * 6.6, d);
    boat(out, -23.3, 6.9, s * 13, d);
    if (d) for (const x of [-59.4]) rod(out, 'steel', [x, Y1, s * 5.2], [x, 18.5, s * 5.2], 0.7, UPPER, { caps: true });
  }
  if (d > 1) {
    // satellite dish on the after funnel, life-raft canisters, doors
    box(out, 'dark', -36, -33.4, 23, 23.3, 0.8, 3.4, BLACK);
    ball(out, 'steel', [-34.6, 24.8, 2.1], [1.4, 1.5, 1.4], d > 2 ? 14 : 8, d > 2 ? 9 : 5, WHITE);
    for (const s of [1, -1]) {
      for (let i = 0; i < 9; i++) barrel(out, [-32 + i * 1.55, Y2 + 0.5, s * 8.9], [1, 0, 0], [[0, 0.36, WHITE], [1.2, 0.36, WHITE]], d > 2 ? 10 : 6);
      doors(out, [[-52, Y1, s * 7.6, s], [-22, Y1, s * 8.4, s], [-5, Y1, s * 7.2, s], [6, Y1, s * 7.2, s], [-30, 6.4, s * 8.6, s], [-14, 6.4, s * 8.6, s], [14, 6.6, s * 11.8, s], [22, 6.6, s * 11.8, s]], d);
    }
  }
  awning(out, d);
  marquee(out, -127, -98, 7.4, sheer(-112) - 0.1, 3.6, 6.4, d);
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

