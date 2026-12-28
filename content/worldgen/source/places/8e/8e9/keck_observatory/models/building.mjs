/**
 * W. M. Keck Observatory, Mauna Kea (1993 and 1996): two white domes 38 m across, each for a 10 m telescope, on the levelled
 * summit ridge at 4,146 m, and the long low building between them with dark red walls, a white fascia and a red-brown roof;
 * a garage of three bays stands beside Keck I. The domes are drawn closed, as by day: gored spheres, a stepped shutter
 * between two arched beams with ladders, a door panel under it, portholes round the foot.
 *
 * Frame (footprint.json): +X from Keck I (west) to Keck II (east), +Z the side of the road and the garage (south-east),
 * Y = 0 the pad. Heights and radii follow the open lidar survey. `dome` draws one dome, `hoop` a band bent over it.
 * Levels: 0 skyline … 3 closeup.
 */
export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.95 },
  shell: { slot: 'trim', graph: 'metal_painted', roughness: 0.55 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.95 },
  dark: { slot: 'trim', localRef: 'palette:#3a3f43', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#2b333a', roughness: 0.25 },
};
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
const WHITE = rgb('eceeee'),
  GORE = rgb('e2e5e6'),
  LIP = rgb('d5d9da'),
  FASCIA = rgb('e4e4df'),
  MAROON = rgb('5b3632'),
  RUST = rgb('7a5446'),
  CONCRETE = rgb('b0aca4'),
  STEEL = rgb('c2c6c8'),
  DARK = rgb('3b4044'),
  GLASS = rgb('33404a'),
  SHADE = rgb('262627'),
  PALE = WHITE;

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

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

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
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

const RADIUS = 19.1, // the dome's sphere
  MIDDLE = 14.2, // its middle over the pad
  FOOT = 5.9,
  TOP = 5.4, // the building's fascia
  KECK = [-42.4, 42.4],
  AXIS = -0.3;
const at = (h) => Math.sqrt(Math.max(0, RADIUS * RADIUS - (h - MIDDLE) * (h - MIDDLE)));

/** A band bent over the dome from angle a0 to a1 (0 = the front, 90 = the top), between x0 and x1 and two radii. */
function hoop(out, slot, cx, x0, x1, r0, r1, a0, a1, n, color, { ends = true, lip = 0 } = {}) {
  const P = (x, r, a) => [cx + x, MIDDLE + r * Math.sin((a * Math.PI) / 180), AXIS + r * Math.cos((a * Math.PI) / 180)];
  for (let i = 0; i < n; i++) {
    const [a, b] = [a0 + ((a1 - a0) * i) / n, a0 + ((a1 - a0) * (i + 1)) / n],
      [ra, rb] = [r1 + lip, r1];
    quad4(out, slot, P(x0, ra, a), P(x1, ra, a), P(x1, rb, b), P(x0, rb, b), color);
    quad4(out, slot, P(x1, r0, a), P(x1, r0, b), P(x1, rb, b), P(x1, ra, a), color);
    quad4(out, slot, P(x0, r0, b), P(x0, r0, a), P(x0, ra, a), P(x0, rb, b), color);
    if (lip && i) quad4(out, slot, P(x0, r1, a), P(x1, r1, a), P(x1, ra, a), P(x0, ra, a), LIP);
  }
  if (!ends) return;
  quad4(out, slot, P(x0, r0, a0), P(x1, r0, a0), P(x1, r1 + lip, a0), P(x0, r1 + lip, a0), color);
  quad4(out, slot, P(x1, r0, a1), P(x0, r0, a1), P(x0, r1, a1), P(x1, r1, a1), color);
}

function dome(out, cx, d) {
  // the round building, its fascia and the turning ring
  const n = pick(d, 12, 28, 40, 60);
  lathe(out, 'wall', [cx, AXIS], [[-3, 17.9, 17.9], [4, 17.9, 17.9]], n, MAROON);
  lathe(out, 'shell', [cx, AXIS], [[4, 17.9, 17.9], [4, 18.2, 18.2], [TOP, 18.2, 18.2], [TOP, 16.9, 16.9]], n, FASCIA, { capTop: false });
  if (d) lathe(out, 'shell', [cx, AXIS], [[TOP, 17.45, 17.45], [FOOT + 0.3, 17.45, 17.45]], n, LIP, { capTop: true });
  // the gored sphere
  const rows = pick(d, 6, 9, 14, 22),
    shell = Array.from({ length: rows + 1 }, (_, i) => {
      const a = Math.asin((FOOT - MIDDLE) / RADIUS), t = a + ((Math.PI / 2 - a) * i) / rows;
      return [MIDDLE + RADIUS * Math.sin(t), RADIUS * Math.cos(t)];
    });
  const p = (i, [y, r]) => [cx + r * Math.sin((i / n) * 6.283185), y, AXIS + r * Math.cos((i / n) * 6.283185)];
  for (let i = 0; i < n; i++) for (let k = 0; k < rows; k++) {
    const color = d > 1 && i % 2 ? GORE : WHITE;
    if (k === rows - 1) tri(out, 'shell', p(i, shell[k]), p(i + 1, shell[k]), p(i, shell[k + 1]), color);
    else quad4(out, 'shell', p(i, shell[k]), p(i + 1, shell[k]), p(i + 1, shell[k + 1]), p(i, shell[k + 1]), color);
  }
  if (!d) return hoop(out, 'shell', cx, -6, 6, 17, RADIUS + 0.7, 0, 100, 4, LIP);
  // the stepped shutter and the door panel under it
  hoop(out, 'shell', cx, -5.6, 5.6, 17.4, RADIUS + 0.55, -3, 98, pick(d, 0, 6, 9, 11), WHITE, { lip: d > 1 ? 0.3 : 0 });
  const F = facade([cx, AXIS], [1, 0]);
  fbox(out, 'shell', F, -5.65, 5.65, 6.2, 13.4, 12, 19.3, GORE, { bottom: true });
  if (d > 1) {
    fbox(out, 'shell', F, -5.65, 5.65, 13.2, 13.75, 17, 19.95, LIP, { bottom: true });
    fbox(out, 'shell', F, -5.65, 5.65, 6.2, 6.7, 17, 19.5, LIP, { bottom: true });
    for (const u of [-5.4, 5.4]) fbox(out, 'shell', F, u - 0.2, u + 0.2, 6.7, 13.2, 17, 19.5, LIP);
  }
  // the arched beams either side, their stairs and ladders
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [5.6, 7] : [-7, -5.6];
    hoop(out, 'shell', cx, a, b, 16.6, RADIUS + 0.95, -12, 104, pick(d, 0, 8, 14, 24), WHITE);
    fbox(out, 'shell', F, a, b, 6.1, 10.6, 12, 18.5, WHITE, { bottom: true });
    if (d < 2) continue;
    const P = (x, r, t) => [cx + x, MIDDLE + r * Math.sin((t * Math.PI) / 180), AXIS + r * Math.cos((t * Math.PI) / 180)];
    const x = s * 7.15, x2 = s * 6.2, m = pick(d, 0, 0, 7, 14);
    for (let i = 0; i < m; i++) {
      const [t, u] = [18 + (i * 84) / m, 18 + ((i + 1) * 84) / m];
      for (const [q, r] of [[x, 1.9], [x2, 1.9]]) rod(out, 'dark', P(q, RADIUS + r, t), P(q, RADIUS + r, u), 0.1, DARK);
      for (const q of [x, x2]) rod(out, 'dark', P(q, RADIUS + 0.9, t), P(q, RADIUS + 1.9, t), 0.09, DARK);
    }
    // the ladder in its cage down to a landing
    for (const q of [6.2, 7]) rod(out, 'dark', [cx + s * q, 7, AXIS + 20.1], [cx + s * q, 20.4, AXIS + 20.1], 0.11, DARK);
    if (d > 2) for (let y = 7.4; y < 20; y += 0.62) rod(out, 'dark', [cx + s * 6.2, y, AXIS + 20.1], [cx + s * 7, y, AXIS + 20.1], 0.07, DARK);
    fbox(out, 'dark', F, s * 6.6 - 1.2, s * 6.6 + 1.2, 6.85, 7, 17.6, 20.7, DARK, { bottom: true });
    railing(out, 'dark', [[cx + s * 6.6 - 1.2, 7, AXIS + 20.6], [cx + s * 6.6 + 1.2, 7, AXIS + 20.6]], 1.1, d, { color: DARK, pitch: 1.2 });
  }
  // a service platform behind the crown
  box(out, 'shell', cx - 7.6, cx + 7.6, 31.3, 32.9, AXIS - 8.6, AXIS - 4.6, WHITE);
  if (d > 1) railing(out, 'dark', [[cx - 7.5, 32.9, AXIS - 4.8], [cx - 7.5, 32.9, AXIS - 8.5], [cx + 7.5, 32.9, AXIS - 8.5], [cx + 7.5, 32.9, AXIS - 4.8]], 1.1, d, { color: DARK, pitch: 2.5 });
  // portholes
  if (d > 1) for (let i = 0; i < 24; i++) {
    const a = ((i + 0.5) / 24) * 6.283185;
    if (Math.cos(a) > 0.86) continue;
    const y = 8.2, r = at(y), [ux, uz] = [Math.cos(a), -Math.sin(a)], G = facade([cx + r * Math.sin(a), AXIS + r * Math.cos(a)], [ux, uz]);
    fan(out, 'glass', Array.from({ length: pick(d, 0, 0, 6, 10) }, (_, k, m = pick(d, 0, 0, 6, 10)) => G.P(0.42 * Math.cos((k / m) * 6.283185), y + 0.42 * Math.sin((k / m) * 6.283185), 0.16)), SHADE);
    if (d > 2) ring(out, G, 0, y, 0.46, 0.2, 10, 0.12, LIP, 'shell');
  }
}

function hall(out, d) {
  const [x0, x1, z0, z1] = [-34, 34, -17.8, 17.2];
  box(out, 'wall', x0, x1, -3, TOP - 0.3, z0, z1, MAROON, false);
  quad4(out, 'roof', [x0, TOP - 0.25, z1], [x1, TOP - 0.25, z1], [x1, TOP - 0.25, z0], [x0, TOP - 0.25, z0], RUST);
  const S = wallFace([x0, z1], [x1, z1]), N = wallFace([x1, z0], [x0, z0]), l = x1 - x0;
  for (const F of [S, N]) fbox(out, 'shell', F, 0, l, 4, TOP, -0.35, 0.3, FASCIA, { bottom: true });
  if (d) for (const x of [-12.5, 9.5]) box(out, 'shell', x - 0.2, x + 0.2, TOP - 0.3, TOP - 0.02, z0 + 0.3, z1 - 0.3, FASCIA, false);
  // the garage beside Keck I
  const [a, b, c, e] = [-33.7, -15.7, 17, 25.7], G = wallFace([a, e], [b, e]), E = wallFace([b, e], [b, c]);
  box(out, 'wall', a, b, -3, 5.1, c, e, MAROON, false);
  quad4(out, 'roof', [a, 5.15, e], [b, 5.15, e], [b, 5.15, c], [a, 5.15, c], RUST);
  for (const [F, w] of [[G, b - a], [E, e - c], [wallFace([a, c], [a, e]), e - c]]) fbox(out, 'shell', F, -0.3, w + 0.3, 4, TOP, -0.35, 0.3, FASCIA, { bottom: true });
  if (!d) return;
  for (let i = 0; i < 3; i++) flat(out, 'glass', G, 0.8 + i * 5.7, 5.9 + i * 5.7, 0, 3.8, 0.06, SHADE);
  for (const u of [0.3, 6.35, 12.05, 17.7]) rib(out, 'shell', G, u - 0.35, u + 0.35, -1, 4.05, 0, 0.28, FASCIA);
  for (const u of [0.3, 8.4]) rib(out, 'shell', E, u - 0.35, u + 0.35, -1, 4.05, 0, 0.28, FASCIA);
  if (d > 1) for (const [t, y] of [['W M KECK', 3], ['OBSERVATORY', 2.35]]) letters(out, 'shell', E, t, 4.35, y, 0.42, 0.06, FASCIA, { wide: 0.55, weight: 0.2, gap: 0.22 });
  // windows, doors and air ducts of the south side
  for (const u of [22.6, 27.4, 40.2, 48.6, 52.6]) flat(out, 'glass', S, u - 0.9, u + 0.9, 0, 2.9, 0.06, SHADE);
  for (const [u, w, y, Y, r] of [[25.2, 0.9, 1.2, 4.6, 1.5], [31, 1.3, 2.1, 3.9, 0.9], [37, 2.6, 2, 3.9, 1.2]]) fbox(out, 'dark', S, u - w, u + w, y, Y, 0, r, STEEL, { bottom: true });
  // the ribbon of offices on the north side
  for (let i = 0; i < 9; i++) {
    const u = 15.6 + i * 4.5;
    flat(out, 'glass', N, u - 1.7, u + 1.7, 1.2, 3, 0.06, GLASS);
    if (d > 2) for (const q of [-0.6, 0.6]) flat(out, 'shell', N, u + q - 0.05, u + q + 0.05, 1.2, 3, 0.12, FASCIA);
    if (d > 2) fbox(out, 'shell', N, u - 1.8, u + 1.8, 1.02, 1.2, -0.05, 0.16, FASCIA, { bottom: true });
  }
  // stacks and masts on the roof
  for (const x of [-1.2, 0.2]) lathe(out, 'shell', [x, -12], [[TOP - 0.3, 0.36, 0.36], [TOP + 3.6, 0.36, 0.36]], pick(d, 0, 5, 8, 14), WHITE);
  if (d > 1) {
    rod(out, 'dark', [17, TOP - 0.3, -6], [17, TOP + 8, -6], 0.16, DARK, { caps: true });
    for (const y of [3.4, 5]) rod(out, 'dark', [16.1, TOP + y, -6], [17.9, TOP + y, -6], 0.09, DARK, { caps: true });
    rod(out, 'dark', [-9, TOP - 0.3, 14], [-9, TOP + 4, 14], 0.12, DARK, { caps: true });
    for (const [x, z] of [[-6, 4], [4, 8], [-16, -4], [13, 3]]) box(out, 'dark', x - 0.9, x + 0.9, TOP - 0.3, TOP + 0.6, z - 0.6, z + 0.6, STEEL, false);
  }
}
/** Low concrete walls behind the building: foundations laid for outrigger telescopes. */
const PIT = [[15.7, -45.5], [9, -50.3], [2.7, -41.6], [-7.9, -42], [-11.8, -47.2], [-17.6, -42.8], [-13.5, -37.5], [-7.9, -36.9], [-7.5, -41.1], [-2.2, -40.6], [-2.6, -36.5], [8.5, -35.4]];
function foundations(out, d) {
  if (d) PIT.forEach((p, i) => {
    const q = PIT[(i + 1) % PIT.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    fbox(out, 'wall', wallFace(q, p), -0.2, l + 0.2, -2, 0.5, -0.2, 0.2, CONCRETE);
  });
}

function build(out, d) {
  for (const x of KECK) dome(out, x, d);
  hall(out, d);
  foundations(out, d);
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

