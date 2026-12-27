/**
 * Marine Building (McCarter & Nairne, 1929-1930): a brown brick skyscraper dressed in cream terracotta at the end of West
 * Hastings Street. An L-shaped tower steps back in stages like a wedding cake, each stage edged with terracotta that runs
 * down the brick in teeth, up to an octagonal storey, a drum with a frieze and a pale green pyramid that ends in a chimney.
 * Beside it stand an eleven-storey wing on Burrard Street and lower blocks to Hastings Street and to the lane.
 *
 * Frame (footprint.json): +Z to Burrard Street (south-east), +X to the harbour, Y = 0 at 17 m above the sea, the pavement
 * at the door. The recipe is written about the tower (x = 0.93 is its axis) and moved by SHIFT to the middle of the site.
 * Planes, setbacks and heights from the province's open lidar, windows from the floor plans of 1929 and photographs;
 * storeys are 3.41 m (`rows`). `bay` draws one upright strip of a front with its windows, `block` a closed stage with its
 * parapet. Levels: 0 skyline … 3 closeup.
 */
export const surfaces = {
  wall: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.85 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.8 },
  deck: { slot: 'roof', graph: 'membrane', roughness: 0.95 },
  copper: { slot: 'roof', localRef: 'palette:#b9cdb9', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#2e3438', roughness: 0.25 },
};
const BRICK = rgb('d8b9a8'),
  PALE = rgb('eadfc6'),
  DARK = rgb('b9ab8d'),
  GRANITE = rgb('a3a7ab'),
  DECK = rgb('8d908e'),
  TEAL = rgb('a3c0b6'),
  COPPER = rgb('c3d6c3'),
  RIB = rgb('dfe8da'),
  RENDER = rgb('dedbd1'),
  GLASS = rgb('39444c'),
  SASH = rgb('3d3a37'),
  SHADE = rgb('26282a'),
  BRONZE = rgb('b48a4c'),
  DOOR = rgb('8a4a2a'),
  RELIEF = rgb('8fa39a');

import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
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

const SHIFT = -8.5, FOOT = -6.5, HALF = 0.65;
const FACE = { color: BRICK, slot: 'wall' }, WHITE = { color: PALE, slot: 'trim' };
/** The window (sill, head) of storey k over the tall ground floor. */
const row = (k) => [7.62 + 3.41 * k, 9.57 + 3.41 * k];
const rows = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => row(a + i));
const SETBACK = [63.85, 65.75], CROWN = [66.8, 68.65];
/** A wall from a to b (its outside to the right of the way, seen from above), and the way from x or z to a place along it. */
function wall(a, b) {
  const F = wallFace(a, b), k = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]) ? 0 : 1;
  return { F, l: F.length, at: (v) => ((v - a[k]) / (b[k] - a[k])) * F.length };
}
const lift = (W, off) => ({ ...W, F: { ...W.F, P: (u, y, e = 0) => W.F.P(u, y, e + off) } });
const span = (a, b) => (a < b ? [a, b] : [b, a]);
/** A block over a convex ring (seen from above, against the clock) with a parapet; its walls are terracotta above `band`. */
function block(out, ring, foot, roof, top, d, { open = [], bare = [], color = BRICK, slot = 'wall', band: white = top, cap = PALE, t = 0.45 } = {}) {
  const n = ring.length, walls = ring.map((p, i) => wall(p, ring[(i + 1) % n]));
  if (d < 2) roof = top;
  const line = walls.map(({ F }, i) => { const e = roof < top && !bare.includes(i) ? t : 0, [x, , z] = F.P(0, 0, -e); return [x, z, ...F.along]; });
  const inner = ring.map((_, i) => {
    const [x, z, a, b] = line[(i + n - 1) % n], [X, Z, c, e] = line[i], s = (c * (Z - z) - (X - x) * e) / (c * b - a * e);
    return [x + a * s, z + b * s];
  });
  const at = ([x, z], y) => [x, y, z];
  fan(out, 'deck', inner.map((p) => at(p, roof)), DECK);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, has = !bare.includes(i), high = has ? top : roof, mid = Math.max(foot, Math.min(white, high));
    if (!open.includes(i)) {
      if (mid > foot) quad4(out, slot, at(ring[i], foot), at(ring[j], foot), at(ring[j], mid), at(ring[i], mid), color);
      if (high > mid) quad4(out, 'trim', at(ring[i], mid), at(ring[j], mid), at(ring[j], high), at(ring[i], high), PALE);
    }
    if (roof >= top || !has) continue;
    quad4(out, 'trim', at(ring[i], top), at(ring[j], top), at(inner[j], top), at(inner[i], top), cap);
    quad4(out, slot, at(inner[j], roof), at(inner[i], roof), at(inner[i], top), at(inner[j], top), color);
  }
  return walls;
}
/** A rectangle as a ring, its corners cut off by c. */
const ringOf = ([x0, x1, z0, z1], c = 0) => (c ? [[x0, z1 - c], [x0 + c, z1], [x1 - c, z1], [x1, z1 - c], [x1, z0 + c], [x1 - c, z0], [x0 + c, z0], [x0, z0 + c]] : [[x0, z1], [x1, z1], [x1, z0], [x0, z0]]);
/**
 * A wall from y0 to y1 with windows: `cols` are [x or z, half width], `list` [sill, head]. From nearby every window is set
 * back in its wall, with sill and meeting rail; farther off it is a dark pane.
 */
function grid(out, W, [y0, y1], cols, list, d, { color = BRICK, slot = 'wall', from = 0, to = W.l, deep = 0.22 } = {}) {
  const { F } = W, C = cols.map(([c, half]) => ({ u: W.at(c), half })).sort((a, b) => a.u - b.u);
  if (d < 3) {
    flat(out, slot, F, from, to, y0, y1, 0, color);
    for (const [low, top] of list) for (const { u, half } of C) {
      flat(out, 'glass', F, u - half, u + half, low, top, 0.12, GLASS);
      if (d > 1) flat(out, 'trim', F, u - half - 0.08, u + half + 0.08, low - 0.24, low - 0.02, 0.13, PALE);
    }
    return;
  }
  let y = y0;
  for (const [low, top] of C.length ? list : []) {
    flat(out, slot, F, from, to, y, low, 0, color);
    let u0 = from;
    for (const { u, half } of C) {
      const [a, b] = [u - half, u + half], mid = low + (top - low) * 0.5;
      flat(out, slot, F, u0, a, low, top, 0, color);
      quad4(out, slot, F.P(a, low, 0), F.P(a, low, -deep), F.P(a, top, -deep), F.P(a, top, 0), color);
      quad4(out, slot, F.P(b, low, -deep), F.P(b, low, 0), F.P(b, top, 0), F.P(b, top, -deep), color);
      quad4(out, slot, F.P(a, top, -deep), F.P(b, top, -deep), F.P(b, top, 0), F.P(a, top, 0), color);
      quad4(out, slot, F.P(a, low, 0), F.P(b, low, 0), F.P(b, low, -deep), F.P(a, low, -deep), color);
      flat(out, 'glass', F, a, b, low, top, -deep, GLASS);
      flat(out, 'trim', F, a, b, mid - 0.05, mid + 0.05, 0.07 - deep, SASH);
      fbox(out, 'trim', F, a - 0.08, b + 0.08, low - 0.14, low, -0.02, 0.1, PALE, { bottom: true });
      u0 = b;
    }
    flat(out, slot, F, u0, to, low, top, 0, color);
    y = top;
  }
  flat(out, slot, F, from, to, y, y1, 0, color);
}
/**
 * One upright strip of a front between a and b, standing `off` before the wall: `parts` are [from, to, windows, paint] from
 * below. `cut` keeps free what a cut corner takes at either end.
 */
function bay(out, W, ends, off, cols, parts, d, { cut = [0, 0], cap = TEAL } = {}) {
  const V = lift(W, off), [p, q] = span(...ends.map(W.at)), y1 = parts.at(-1)[1], { F } = W;
  for (const [low, top, list, paint = FACE] of parts) {
    grid(out, V, [low, top], cols.map((c) => [c, HALF]), list, d, { ...paint, from: p + cut[0], to: q - cut[1] });
    if (!off) continue;
    if (!cut[0]) quad4(out, paint.slot, F.P(p, low, 0), F.P(p, low, off), F.P(p, top, off), F.P(p, top, 0), paint.color);
    if (!cut[1]) quad4(out, paint.slot, F.P(q, low, off), F.P(q, low, 0), F.P(q, top, 0), F.P(q, top, off), paint.color);
  }
  if (off && !cut[0] && !cut[1]) quad4(out, 'trim', F.P(p, y1, off), F.P(q, y1, off), F.P(q, y1), F.P(p, y1), cap);
  return { V, p: p + cut[0], q: q - cut[1] };
}
/** Carved ornament seen as one darker lozenge with a pale heart. */
function motif(out, F, u, y, w, h, off, color = DARK) {
  pane(out, 'trim', F, [[u - w, y], [u, y + h], [u + w, y], [u, y - h]], off, color);
  if (w > 0.4) pane(out, 'trim', F, [[u - w * 0.4, y], [u, y + h * 0.4], [u + w * 0.4, y], [u, y - h * 0.4]], off + 0.06, PALE);
}
/** Upright piers between the windows of a middle bay, with the terracotta crest that ends them. */
function piers(out, V, list, y0, y1, d, { w = 0.72, e = 0.26, crown = 4.4 } = {}) {
  if (!d) return;
  const F = V.F, us = list.map(V.at).sort((a, b) => a - b), low = y1 - crown;
  for (const u of us) {
    if (d < 2) { flat(out, 'wall', F, u - w / 2, u + w / 2, y0, low, 0.16, BRICK); continue; }
    rib(out, 'wall', F, u - w / 2, u + w / 2, y0, low, 0, e, BRICK);
    fbox(out, 'trim', F, u - w / 2 - 0.06, u + w / 2 + 0.06, low, y1, -0.3, e + 0.08, PALE, { bottom: true });
    if (d > 2) motif(out, F, u, y1 - 1.4, 0.24, 0.6, e + 0.15);
  }
  for (let i = 0; i + 1 < us.length; i++) {
    const [a, b] = [us[i] + w / 2 + 0.06, us[i + 1] - w / 2 - 0.06];
    if (b - a < 0.4) continue;
    fbox(out, 'trim', F, a, b, y1 - 1.75, y1 - 0.5, -0.3, 0.14, PALE, { bottom: true });
    if (d > 2) motif(out, F, (a + b) / 2, y1 - 1.12, (b - a) * 0.4, 0.45, 0.21);
  }
}
/** A carved frieze: a darker band with a row of lozenges. */
function frieze(out, F, a, b, y, Y, d, { off = 0.08, pitch = 1.5 } = {}) {
  if (!d) return;
  flat(out, 'trim', F, a, b, y, Y, d > 1 ? off : 0.13, mix(DARK, PALE, d > 2 ? 0.45 : 0.3));
  if (d < 3) return;
  course(out, F, a, b, Y, Y + 0.16, off + 0.12); course(out, F, a, b, y - 0.14, y, off + 0.08);
  const n = Math.max(1, Math.round((b - a) / pitch)), w = (b - a) / n;
  for (let i = 0; i < n; i++) motif(out, F, a + w * (i + 0.5), (y + Y) / 2, w * 0.36, (Y - y) * 0.42, off + 0.07);
}
/** Terracotta running down (or up, dir = 1) the brick beside a corner in three steps. */
function teeth(out, F, u, side, y, d, { w = 1.3, h = 1.5, dir = -1 } = {}) {
  if (d > 1) for (let i = 0; i < 3; i++) flat(out, 'trim', F, ...span(u, u + side * w * (1 - i / 3)), ...span(y + dir * h * i, y + dir * h * (i + 1)), 0.07, PALE);
}
/** Terracotta on both sides of the windows `us`, `w` wide. */
function jambs(out, F, us, w, y, Y, d) {
  if (d > 1) for (const u of us) for (const s of [-1, 1]) flat(out, 'trim', F, ...span(u + s * (HALF + 0.05), u + s * (HALF + 0.05 + w)), y, Y, 0.07, PALE);
}
/** A tall opening of the ground floor with cut upper corners, its frame and bars. */
function shop(out, F, u, half, low, top, d, { cut = half * 0.35, bars = 1, glass = GLASS, sill = true } = {}) {
  const at = (g) => [[u - half - g, low], [u - half - g, top - cut + g * 0.4], [u - half + cut - g * 0.4, top + g], [u + half - cut + g * 0.4, top + g], [u + half + g, top - cut + g * 0.4], [u + half + g, low]];
  pane(out, 'glass', F, at(0), d < 3 ? 0.12 : 0.06, glass);
  if (d < 2) return;
  band(out, 'trim', F, at(0), at(0.28), 0.16, PALE);
  if (d < 3) return;
  reveal(out, 'trim', F, at(0.28), at(0.28), 0, 0.16, PALE);
  reveal(out, 'trim', F, at(0), at(0), 0.16, 0.06, DARK);
  for (let i = 1; i <= bars; i++) { const v = u - half + (2 * half * i) / (bars + 1); flat(out, 'trim', F, v - 0.05, v + 0.05, low, top - 0.05, 0.11, SASH); }
  flat(out, 'trim', F, u - half, u + half, top - 1.35, top - 1.25, 0.12, SASH);
  if (sill) fbox(out, 'trim', F, u - half - 0.3, u + half + 0.3, low - 0.35, low, -0.05, 0.3, PALE, { bottom: true });
}
/** The terracotta ledge under a pair of windows. */
function ledge(out, V, c, y, d) {
  if (d < 2) return;
  const u = V.at(c), w = 2.25;
  fbox(out, 'trim', V.F, u - w, u + w, y, y + 1, -0.05, 0.55, PALE, { bottom: true });
  if (d < 3) return;
  frieze(out, lift(V, 0.55).F, u - w + 0.2, u + w - 0.2, y + 0.25, y + 0.75, d, { off: 0.06, pitch: 0.9 });
  for (const s of [-1.9, 0, 1.9]) fbox(out, 'trim', V.F, u + s - 0.2, u + s + 0.2, y - 0.5, y, -0.05, 0.4, PALE, { bottom: true });
}
/** A window laid on a wall of the upper stages. */
function window(out, F, u, y, Y, d, half = 0.6) {
  flat(out, 'glass', F, u - half, u + half, y, Y, 0.12, GLASS);
  if (d < 3) return;
  course(out, F, u - half - 0.1, u + half + 0.1, y - 0.16, y, 0.2);
  flat(out, 'trim', F, u - half, u + half, (y + Y) / 2 - 0.05, (y + Y) / 2 + 0.05, 0.18, SASH);
}

/** The columns of windows: pairs at the corners (a, e), single ones (b, c) beside the middle bay (m). */
const FRONT = { a: [-10.4, -8.45], b: [-5], m: [-1.6, 0.93, 3.45], c: [6.85], e: [10.3, 12.25] };
const LEFT = { a: [-6.1, -4.15], b: [-0.7], m: [2.8, 5.2, 7.6, 10], c: [13.55], e: [17, 18.95] };
const REAR = [-10.5, -8.5, -4.7, -2.75, 0.75, 3.4], NOTCH = [-6.8, -4.95, -1.8, 0.15, 2.8, 4.4], INNER = [7.2, 9.95, 12.5];
const POSTS = { front: [-2.72, -0.33, 2.19, 4.57], left: [1.6, 4, 6.4, 8.8, 11.2] };
const CORNER = 63.2, STEP = 67.5, CUT = 0.85, UP = 17.6;

/** The tower up to its first setback: corner bays before the wall, single windows, the middle bay with its piers. */
function shaft(out, d) {
  const front = wall([-13.2, 21.25], [15.05, 21.25]), left = wall([-12.55, -8.94], [-12.55, 21.85]), right = wall([14.4, 21.85], [14.4, 5.43]);
  const base = [FOOT, 10.15, rows(0, 0), WHITE], top = [58.1, CORNER, rows(15, 15), WHITE], tall = (k, y) => [y, STEP, [...rows(k, 15), SETBACK]];
  // Burrard Street.
  for (const [ends, cols, cut, side] of [[[-13.2, -6.55], FRONT.a, [CUT, 0], 1], [[8.4, 15.05], FRONT.e, [0, CUT], -1]]) {
    const { V, p, q } = bay(out, front, ends, 0.6, cols, [base, [10.15, 58.1, rows(1, 14)], top], d, { cut });
    dress(out, V, p, q, cols, d, side);
    frieze(out, V.F, p, q, 10.2, 11, d);
    teeth(out, V.F, side > 0 ? p : q, side, 11.16, d, { dir: 1 });
    jambs(out, V.F, cols.map(V.at), 0.37, 11.16, 13.3, d);
  }
  for (const [ends, cols] of [[[-6.55, -3.05], FRONT.b], [[4.9, 8.4], FRONT.c]]) { bay(out, front, ends, 0, cols, [base, tall(1, 10.15)], d); jambs(out, front.F, cols.map(front.at), 0.5, 10.2, 13.3, d); }
  const m = bay(out, front, [-3.05, 4.9], 0.25, FRONT.m, [[12.4, 55.6, rows(2, 13)]], d);
  piers(out, m.V, POSTS.front, 12.4, 56.3, d);
  // The side to Hastings Street, over the low block.
  for (const [ends, cols, cut, side] of [[[-8.94, -2.55], LEFT.a, [CUT, 0], 1], [[15.35, 21.85], LEFT.e, [0, CUT], -1]]) {
    const { V, p, q } = bay(out, left, ends, 0.65, cols, [[UP, 58.1, rows(4, 14)], top], d, { cut });
    dress(out, V, p, q, cols, d, side);
  }
  for (const [ends, cols] of [[[-2.55, 1.2], LEFT.b], [[11.6, 15.35], LEFT.c]]) bay(out, left, ends, 0, cols, [tall(4, UP)], d);
  const n = bay(out, left, [1.2, 11.6], 0.3, LEFT.m, [[UP, 55.6, rows(4, 13)]], d);
  piers(out, n.V, POSTS.left, UP, 56.3, d);
  // The side over the wing.
  for (const [ends, cols, cut, side] of [[[15.35, 21.85], [17.1, 19.05], [CUT, 0], 1], [[5.43, 12], [8.35, 10.25], [0, 0], -1]]) {
    const { V, p, q } = bay(out, right, ends, 0.65, cols, [[38.4, 58.1, rows(10, 14)], top], d, { cut });
    dress(out, V, p, q, cols, d, side, false);
  }
  bay(out, right, [12, 15.35], 0, [13.8], [tall(10, 38.4)], d);
  // The cut corners, white above and below.
  for (const [a, b, foot] of [[[-13.2, 21], [-12.35, 21.85], FOOT], [[14.2, 21.85], [15.05, 21], FOOT], [[-12.35, -8.94], [-13.2, -8.09], UP]]) {
    const F = wallFace(a, b);
    for (const [y, Y, slot, color] of [[FOOT, 2.3, 'granite', GRANITE], [2.3, 15.6, 'trim', PALE], [15.6, 53.6, 'wall', BRICK], [53.6, CORNER, 'trim', PALE]]) if (Y > foot) flat(out, slot, F, 0, F.length, Math.max(y, foot), Y, 0, color);
  }
  for (const ring of [[[-13.2, 21], [-12.35, 21.85], [-6.55, 21.85], [-6.55, 15.35], [-13.2, 15.35]], [[8.4, 21.85], [14.2, 21.85], [15.05, 21], [15.05, 15.35], [8.4, 15.35]], [[-13.2, -2.55], [-6.55, -2.55], [-6.55, -8.94], [-12.35, -8.94], [-13.2, -8.09]], [[-6.55, -8.4], [6, -8.4], [6, -8.94], [-6.55, -8.94]]]) fan(out, 'trim', ring.map(([x, z]) => [x, CORNER, z]), TEAL);
  // The plain rear walls.
  const rear = wall([6, -8.94], [-13.2, -8.94]), notch = wall([6, 5.43], [6, -8.94]), inner = wall([15.05, 5.43], [6, 5.43]), to = rear.l - CUT;
  grid(out, rear, [6, 61.6], REAR.map((c) => [c, HALF]), rows(0, 15), d, { to });
  grid(out, rear, [61.6, CORNER], [], [], d, { ...WHITE, to });
  grid(out, notch, [6, CORNER], NOTCH.map((c) => [c, HALF]), rows(0, 15), d);
  grid(out, inner, [6, CORNER], INNER.map((c) => [c, c > 9 ? HALF : 0.5]), rows(0, 15), d);
  teeth(out, rear.F, 0, 1, 61.6, d, { w: 1.6 }); teeth(out, rear.F, to, -1, 61.6, d, { w: 1.6 });
  // The ledges where the middle bays step back.
  if (d) quad4(out, 'trim', [-3.05, 55.6, 21.25], [4.9, 55.6, 21.25], [4.9, 55.6, 20.3], [-3.05, 55.6, 20.3], TEAL);
  if (d) quad4(out, 'trim', [-12.55, 55.6, 11.6], [-11.55, 55.6, 11.6], [-11.55, 55.6, 1.2], [-12.55, 55.6, 1.2], TEAL);
}
/** The terracotta of a corner bay at the first setback: a frieze, teeth down the brick, a ledge lower down. */
function dress(out, V, p, q, cols, d, side, low = true) {
  const F = V.F, us = cols.map(V.at), [a, b] = side > 0 ? [p, q] : [q, p];
  frieze(out, F, p, q, 61, 62.5, d);
  teeth(out, F, a, side, 58.1, d); teeth(out, F, b, -side, 58.1, d, { w: 0.9, h: 0.9 });
  if (d > 2) for (const [u, w] of [[(us[0] + us[1]) / 2, 0.26], [p + 0.9, 0.42], [q - 0.9, 0.42]]) flat(out, 'wall', F, u - w, u + w, 59.2, 60.3, 0.07, BRICK);
  if (low) ledge(out, V, (cols[0] + cols[1]) / 2, 47.1, d);
}

/** Everything above the first setback. */
function crownwork(out, d) {
  const front = wall([-12.55, 21.25], [14.4, 21.25]), left = wall([-12.55, -8.4], [-12.55, 21.25]), right = wall([14.4, 21.25], [14.4, 12]), rear = wall([6, -8.4], [-12.55, -8.4]);
  const white = [CORNER, STEP, [SETBACK], WHITE], cap = { cap: TEAL };
  // The second stage: shoulders on either side of the middle bays, and their windows.
  block(out, [[-12.55, 20.6], [-11.9, 21.25], [-3.05, 21.25], [-3.05, 11.6], [-12.55, 11.6]], 55.6, 66.4, STEP, d, { open: [1, 4], band: 62.4, ...cap });
  block(out, [[4.9, 21.25], [13.75, 21.25], [14.4, 20.6], [14.4, 12], [4.9, 12]], 55.6, 66.4, STEP, d, { open: [0, 2], band: 62.4, ...cap });
  block(out, [[-12.55, 1.2], [6, 1.2], [6, -8.4], [-11.9, -8.4], [-12.55, -7.75]], CORNER, 66.4, STEP, d, { open: [1, 2, 4], ...cap });
  if (d) quad4(out, 'wall', [-12.55, 55.6, 1.2], [-11.55, 55.6, 1.2], [-11.55, CORNER, 1.2], [-12.55, CORNER, 1.2], BRICK);
  bay(out, front, [-11.9, -6.55], 0, FRONT.a, [white], d); bay(out, front, [8.4, 13.75], 0, FRONT.e, [white], d);
  bay(out, left, [-7.75, -2.55], 0, LEFT.a, [white], d); bay(out, left, [15.35, 20.6], 0, LEFT.e, [white], d);
  bay(out, right, [15.35, 20.6], 0, [17.1, 19.05], [white], d);
  grid(out, rear, [CORNER, STEP], [-10.5, -8.5, -5.6, -1.8, 0.75, 3.4].map((c) => [c, HALF]), [SETBACK], d, { ...WHITE, to: rear.l - 0.65 });
  if (d) for (const [W, a, b] of [[front, -6.55, -3.05], [front, 4.9, 8.4], [left, -2.55, 1.2], [left, 11.6, 15.35], [right, 12, 15.35]]) {
    const [p, q] = span(W.at(a), W.at(b)), u = (p + q) / 2;
    flat(out, 'trim', W.F, p, q, 65.9, STEP, d > 1 ? 0.07 : 0.13, PALE);
    jambs(out, W.F, [W.at((a + b) / 2)], (q - p) / 2 - HALF - 0.05, 64.7, 65.9, d);
    teeth(out, W.F, p, 1, 64.7, d, { w: 0.75, h: 0.9 }); teeth(out, W.F, q, -1, 64.7, d, { w: 0.75, h: 0.9 });
    void u;
  }
  // The middle bays, set back behind their piers and crowned with ornament.
  const [M] = block(out, [[-3.02, 20.35], [4.87, 20.35], [4.87, 12], [-3.02, 12]], 66, 71.9, 72.9, d, { open: [0], band: 68, ...cap });
  middle(out, M, FRONT.m, POSTS.front, [55.6, 72.9], [row(14), row(15), SETBACK, CROWN], d);
  const L = block(out, [[-11.6, 11.57], [-3, 11.57], [-3, 1.23], [-11.6, 1.23]], 66, 71.9, 72.9, d, { open: [3], band: 68, ...cap })[3];
  middle(out, L, LEFT.m, POSTS.left, [55.6, 72.9], [row(14), row(15), SETBACK, CROWN], d);
  const R = block(out, [[4, 12.7], [13.6, 12.7], [13.6, 5.43], [4, 5.43]], CORNER, 73.3, 74.3, d, { open: [1, 3], band: 70, ...cap });
  middle(out, R[1], [8.05, 10.2], [6, 9.12, 12.2], [CORNER, 74.3], [SETBACK, CROWN], d, 7.4);
  const N = block(out, [[-4.1, -2.5], [6, -2.5], [6, -8.15], [-4.1, -8.15]], 66.4, 71.9, 72.9, d, { open: [0, 1, 2], band: 68, ...cap });
  middle(out, N[2], [-1.8, 0.75, 3.4], [-3.5, -0.52, 2.08, 5.4], [66.4, 72.9], [CROWN], d);
  // The third stage, an octagon behind the parapets, and the fourth with its band of discs.
  const pair = (y, roof, top, white, f, r) => [...block(out, f, y, roof, top, d, { open: [4], bare: [4], band: white, ...cap }), ...block(out, r, y, roof, top, d, { open: [0, 1], bare: [0], band: white, ...cap })];
  const third = pair(66, 70.75, 71.9, 70.4, [[-10.5, 17.4], [-8.6, 19.3], [10.6, 19.3], [12.5, 17.4], [12.5, 5.43], [-10.5, 5.43]], [[-10.5, 5.43], [6, 5.43], [6, -6.9], [-9, -6.9], [-10.5, -5.4]]);
  const fourth = pair(70.5, 75.9, 77.1, 76.3, [[-6.4, 13.2], [-5, 14.6], [6.5, 14.6], [7.9, 13.2], [7.9, 5.43], [-6.4, 5.43]], [[-6.4, 5.43], [6, 5.43], [6, -2.3], [-5, -2.3], [-6.4, -0.9]]);
  if (d) {
    for (const [W, list] of [[third[1], [-7.4, -4.6, 6.6, 9.4]], [third[3], [14.4, 16.4]], [third[5], [13.2, 15.7]], [third[10], [-1.2, -3.8]], [third[8], [-7.2, -5.2]]]) for (const c of list) window(out, W.F, W.at(c), 68.3, 69.9, d);
    for (const c of [-3.4, -1, 1.4, 3.8]) window(out, fourth[8].F, fourth[8].at(c), 73, 74.4, d);
  }
  if (d > 1) for (const i of [0, 1, 2, 3, 5, 8, 9, 10]) {
    const { F, l } = fourth[i], n = Math.max(1, Math.round(l / 3.2));
    flat(out, 'trim', F, 0.02, l - 0.02, 74.6, 75.05, 0.07, PALE);
    if (d > 2) for (let k = 0; k < n; k++) pane(out, 'trim', F, Array.from({ length: 8 }, (_, j) => [(l * (k + 0.5)) / n + 0.48 * Math.cos((-j * Math.PI) / 4), 75.68 + 0.48 * Math.sin((-j * Math.PI) / 4)]), 0.1, PALE);
  }
  // Toward the inner corner all stages rise in one plane.
  const E = wall([6, 5.43], [6, -8.4]), S = wall([7.9, 5.43], [6, 5.43]);
  for (const [z, y, Y] of [[-8.4, CORNER, STEP], [-8.15, STEP, 72.9], [-2.3, 72.9, 76.3]]) flat(out, 'wall', E.F, 0, E.at(z), y, Y, 0, BRICK);
  flat(out, 'trim', E.F, 0, E.at(-2.3), 76.3, 77.1, 0, PALE); flat(out, 'wall', S.F, 0, S.l, 74.3, 76.3, 0, BRICK); fbox(out, 'trim', S.F, 0, S.l, 76.3, 77.1, -0.45, 0, PALE);
  if (d) for (const c of NOTCH) for (const [y, Y] of c < -2 ? [SETBACK, CROWN] : [SETBACK, CROWN, [70.4, 72.2]]) window(out, E.F, E.at(c), y, Y, d);
  if (d) for (const c of [7.6, 10.4]) for (const [y, Y] of [SETBACK, CROWN]) window(out, R[2].F, R[2].at(c), y, Y, d);
  // The drum with its frieze, and the pyramid.
  for (const { F, l } of block(out, ringOf([-4.1, 5.85, -0.5, 12.6], d ? 0.75 : 0), 75.5, 82.1, 82.1, d, { band: 79.3 })) {
    frieze(out, F, 0.05, l - 0.05, 79.8, 81.3, d, { pitch: 1.9 });
    if (!d || l < 2) continue;
    const n = l > 9 ? 3 : 2, w = 1.05;
    for (let k = 0; k < n; k++) {
      const u = l / 2 + (k - (n - 1) / 2) * 2.5;
      pane(out, 'glass', F, [[u - w * 0.62, 77.2], [u - w * 0.42, 79.1], [u + w * 0.42, 79.1], [u + w * 0.62, 77.2]], 0.13, GLASS);
      if (d > 1) for (const s of [-1, 1]) flat(out, 'trim', F, ...span(u + s * 0.68, u + s * 0.98), 77.8, 79.3, 0.07, PALE);
    }
  }
  pyramid(out, d);
}
/** The wall of a middle bay behind the crest: windows between piers, then `high` metres of ornament. */
function middle(out, V, cols, posts, [y0, y1], list, d, high = 6.3) {
  const split = y1 - high, C = cols.map((c) => [c, HALF]), F = V.F;
  grid(out, V, [y0, split], C, list.filter(([y]) => y < split), d);
  grid(out, V, [split, y1], C, list.filter(([y]) => y >= split), d, WHITE);
  if (d < 2) return;
  const us = posts.map(V.at).sort((a, b) => a - b), top = list.at(-1)[1];
  for (const [i, u] of us.entries()) {
    const wide = i === 0 || i === us.length - 1 ? 0.5 : 0.36;
    if (split - 0.9 > y0) rib(out, 'wall', F, u - 0.3, u + 0.3, y0, split - 0.9, 0, 0.22, BRICK);
    fbox(out, 'trim', F, u - wide, u + wide, Math.max(y0, split - 0.9), y1 + 0.15, -0.1, 0.3, PALE, { bottom: true });
    if (d > 2) motif(out, F, u, y1 - 2, wide * 0.75, 1.2, 0.37);
  }
  for (let i = 0; i + 1 < us.length; i++) {
    const u = (us[i] + us[i + 1]) / 2, w = (us[i + 1] - us[i]) / 2 - 0.55;
    flat(out, 'trim', F, u - w, u + w, top + 0.35, y1 - 0.8, 0.08, mix(DARK, PALE, 0.5));
    if (d > 2) for (const y of [top + 1.1, y1 - 1.6]) motif(out, F, u, y, w * 0.78, 0.52, 0.15);
  }
}
function pyramid(out, d) {
  const [x0, z0, x1, z1] = [-3.75, -0.15, 5.5, 12.25], c = [0.87, 6.05], r = 1.05, y = d ? 82.7 : 82, Y = 90.4;
  if (d) box(out, 'trim', x0 + 0.2, x1 - 0.2, 82, y, z0 + 0.2, z1 - 0.2, SASH, false);
  hip(out, 'copper', [x0, z0, x1, z1], y, [c[0] - r, c[1] - r, c[0] + r, c[1] + r], Y, COPPER);
  if (d) quad4(out, 'copper', [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], DARK);
  const low = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], high = [[-r, -r], [r, -r], [r, r], [-r, r]].map(([a, b]) => [c[0] + a, c[1] + b]);
  if (d > 1) for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4, on = (s, t) => { const [p, q] = [0, 1].map((k) => (low[i][k] + (low[j][k] - low[i][k]) * s) * (1 - t) + (high[i][k] + (high[j][k] - high[i][k]) * s) * t); return [p, y + (Y - y) * t + 0.03, q]; };
    rod(out, 'copper', on(0, 0), on(0, 1), 0.2, RIB);
    if (d < 3) continue;
    for (let k = 1; k < 6; k++) rod(out, 'copper', on(k / 6, 0), on(k / 6, 1), 0.12, RIB);
    for (const t of [0.14, 0.3, 0.46, 0.62, 0.8]) rod(out, 'copper', on(0, t), on(1, t), 0.12, RIB);
  }
  const eight = { rotation: Math.PI / 8 };
  lathe(out, 'copper', c, d > 1 ? [[88.4, 1.3, 1.3], [91.2, 1.22, 1.22], [91.3, 1.06, 1.06], [92.4, 1.02, 1.02]] : [[88.4, 1.2, 1.2], [93.1, 1.15, 1.15]], d > 1 ? 8 : 6, COPPER, eight);
  if (d > 1) lathe(out, 'trim', c, [[92.3, 1, 1], [92.75, 1.36, 1.36], [93.15, 1.36, 1.36], [93.15, 1.05, 1.05], [92.6, 0, 0]], d > 2 ? 12 : 8, SASH);
}

/** The eleven-storey wing on Burrard Street, its end cut off along the lane. */
function wing(out, d) {
  const W = block(out, [[15, 21.25], [36, 21.25], [36.8, 20.45], [36.8, 10.8], [33.5, 5.43], [15, 5.43]], FOOT, 38.6, 39.5, d, { open: [0, 1, 2, 3, 4], bare: [5], ...{ cap: TEAL } });
  const front = wall([15, 21.25], [36.8, 21.25]), base = [FOOT, 10.15, rows(0, 0), WHITE], body = [10.15, 34.3, rows(1, 7)];
  for (const [ends, cols, cut] of [[[15, 19.1], [16, 17.9], [0, 0]], [[31.4, 36.8], [32.6, 34.5], [0, 0.8]]]) {
    const { V, p, q } = bay(out, front, ends, 0, cols, [base, body, [34.3, 39.5, rows(8, 8), WHITE]], d, { cut });
    frieze(out, V.F, p, q, 10.2, 11, d); frieze(out, V.F, p, q, 37.3, 38.8, d);
    teeth(out, V.F, q, -1, 34.3, d, cut[1] ? {} : { w: 0.6, h: 0.8 }); teeth(out, V.F, p, 1, 34.3, d, { w: 0.6, h: 0.8 });
    if (cut[1]) teeth(out, V.F, q, -1, 11.16, d, { dir: 1 });
    jambs(out, V.F, cols.map(V.at), 0.3, 11.16, 13.3, d);
  }
  const mid = [21.4, 23.97, 26.53, 29.1], m = bay(out, front, [19.1, 31.4], 0, mid, [base, body, [34.3, 40.9, rows(8, 8), WHITE]], d);
  frieze(out, m.V.F, m.p, m.q, 10.2, 11, d);
  jambs(out, m.V.F, mid.map(m.V.at), 0.3, 11.16, 13.3, d);
  piers(out, m.V, [20.1, 22.7, 25.25, 27.8, 30.4], 13.4, 41.4, d, { crown: 7, w: 0.8 });
  box(out, 'trim', 19.1, 31.4, d ? 38.6 : 39, 40.9, 20.3, d ? 21.24 : 21.4, PALE, false);
  // The cut corner, the end and the rear: plain brick with a white coping.
  for (const [y, Y, slot, color] of [[FOOT, 1.2, 'granite', GRANITE], [1.2, 15.6, 'trim', PALE], [15.6, 30, 'wall', BRICK], [30, 39.5, 'trim', PALE]]) flat(out, slot, W[1].F, 0, W[1].l, y, Y, 0, color);
  for (const [w, cols] of [[W[2], [[18.6, 0.8], [16.25, 0.75], [14, 0.6], [12.2, 0.6]]], [W[3], [[9.1, HALF], [7.2, HALF]]], [W[4], [15.6, 18.4, 21.3, 24, 27, 29.5, 32.4].map((c) => [c, HALF])]]) {
    grid(out, w, [FOOT, 38.2], cols, rows(0, 8), d);
    flat(out, 'trim', w.F, 0, w.l, 38.2, 39.5, 0, PALE);
  }
  teeth(out, W[2].F, 0, 1, 38.2, d, { h: 2.4 }); teeth(out, W[2].F, 0, 1, 7, d, { dir: 1, h: 2.8 });
}

/** The low blocks: five storeys to Hastings Street, the hall of the old Merchants' Exchange along the lane. */
function low(out, d) {
  const W = { ...block(out, [[-14.45, 21.3], [-12.4, 21.3], [-12.4, -11.9], [-24.5, -7.4]], FOOT, 18.1, 19.4, d, { open: [3], bare: [1], band: 16.9 })[3], at: (u) => u }, F = W.F;
  const cols = [2.2, 4.4, 7.8, 11.1, 14, 16.7, 19.6, 22.9, 25.9, 27.9];
  if (d > 1) flat(out, 'granite', F, 0, W.l, FOOT, 1.1, 0, GRANITE);
  grid(out, W, [d > 1 ? 1.1 : FOOT, 7], [], [], d, WHITE);
  grid(out, W, [7, 16.9], d ? cols.map((u) => [u, HALF]) : [], rows(0, 2), d);
  flat(out, 'trim', F, 0, W.l, 16.9, 19.4, 0, PALE);
  frieze(out, F, 0.1, W.l - 0.1, 17.4, 18.6, d, { pitch: 1.7 });
  if (!d) for (const u of [3.3, 7.8, 11.1, 14, 16.7, 19.6, 22.9, 26.9]) flat(out, 'wall', F, u - 0.6, u + 0.6, 7.5, 16.3, 0.16, mix(BRICK, GLASS, 0.42));
  if (d) for (const u of cols.slice(2, 8)) { const slim = u === 7.8 || u === 22.9; shop(out, F, u, slim ? 0.7 : 1, 1.3, 5.3, d, { bars: slim ? 0 : 1 }); }
  if (d) { shop(out, F, 26.9, 1.5, 1.5, 5.3, d, { bars: 2 }); shop(out, F, 2.2, 1, 0.4, 3.6, d, { glass: SHADE, sill: false }); }
  if (d > 1) {
    course(out, F, 0, W.l, 6.75, 7, 0.2); fbox(out, 'trim', F, 9.4, 21.3, 18.95, 19.75, -0.45, 0.14, PALE, { bottom: true });
    for (const s of [-1, 1]) for (const u of cols) { const v = u + s * (HALF + 0.24); flat(out, 'trim', F, v - 0.18, v + 0.18, 7, 8.9 - s * 0.4, 0.07, PALE); flat(out, 'trim', F, v - 0.18, v + 0.18, 14.9 + s * 0.35, 16.9, 0.07, PALE); }
    for (const u of [3.4, 4.8]) flat(out, 'glass', F, u - 0.4, u + 0.4, 5, 6.1, 0.12, GLASS);
  }
  // The hall along the lane, rendered white, and the corner block with the way down to the lower floors.
  const hall = { color: RENDER, slot: 'trim', cap: RENDER };
  const R = block(out, [[5.9, 5.5], [33.7, 5.5], [18.9, -23.2], [5.9, -18.2]], FOOT, 7.3, 7.9, d, { ...hall, bare: [0, 3], open: [0, 3] });
  block(out, [[-13.1, -8.8], [5.9, -8.8], [5.9, -18.2], [-13.1, -10.8]], FOOT, 7.3, 7.9, d, { ...hall, bare: [0, 1], open: [0, 1] });
  const C = block(out, [[36.6, 21.25], [41, 21.25], [36.6, 12.2]], FOOT, 5.8, 6.5, d, { ...hall, bare: [2] });
  if (!d) return;
  const E = R[1].F;
  for (let i = 0; i < 10; i++) {
    const u = 2.6 + i * 3;
    flat(out, 'glass', E, u - 0.65, u + 0.65, 2.4, 6, 0.12, GLASS);
    if (d > 1) flat(out, 'glass', E, u - 0.65, u + 0.65, -1.5, 0.3, 0.12, SHADE);
    if (d > 2) { course(out, E, u - 0.8, u + 0.8, 2.2, 2.4, 0.2, RENDER); flat(out, 'trim', E, u - 0.65, u + 0.65, 4.3, 4.4, 0.18, SASH); }
  }
  if (d < 2) return;
  course(out, E, 0, R[1].l, 6.9, 7.2, 0.18, RENDER); course(out, E, 0, R[1].l, 1.1, 1.35, 0.14, RENDER);
  shop(out, C[1].F, 6, 1.4, -1.6, 4.4, d, { cut: 0.8, sill: false, bars: 2 });
  shop(out, C[0].F, 1.6, 0.75, -2, 1.1, d, { glass: SHADE, sill: false, bars: 0 });
  if (d > 2) motif(out, C[0].F, 3.1, 3.7, 0.3, 0.9, 0.1);
  for (const [x0, x1, z0, z1, y, h] of [[11, 15, -13, -8, 7.3, 3], [16.5, 19, -6, -3.4, 7.3, 1.6], [22, 25, -1.6, 1.6, 7.3, 1.2], [19, 23, 11, 14, 38.6, 1.4], [27, 29, 9, 11, 38.6, 1], [-20, -17.6, -5, -2, 18.1, 1.3]]) box(out, 'deck', x0, x1, y, y + h, z0, z1, rgb('a7a9a6'), false);
}

/** The ground floor to Burrard Street: granite foot, shop openings and the portal. */
function ground(out, d) {
  const F = wallFace([-13.2, 21.95], [36.8, 21.95]), G = wallFace([-13.2, 21.35], [36.8, 21.35]), u = (x) => x + 13.2;
  if (d) {
    for (const [f, a, b, y] of [[F, CUT, 6.65, 2.3], [G, 6.65, 9.85, 2.3], [G, 18.4, 21.6, 2.2], [F, 21.6, 28.25 - CUT, 2.1], [G, 28.25, 49.2, 1.2]]) fbox(out, 'granite', f, a, b, FOOT, y, -0.12, 0.02, GRANITE);
    shop(out, F, u(-9.45), 1.9, 0.5, 5.4, d, { bars: 3, sill: false }); shop(out, F, u(11.25), 1.6, 1.6, 5.5, d, { bars: 2 });
    for (const x of [-4.95, 6.85]) shop(out, G, u(x), 0.75, 0.2, 5, d, { sill: false, bars: 0 });
    shop(out, G, u(16.95), 0.7, 0.9, 5.6, d, { bars: 0 }); shop(out, G, u(33.55), 0.75, 1, 5.7, d, { bars: 0 });
    for (const x of [22.7, 27.8]) shop(out, G, u(x), 1.55, -0.7, 5.6, d, { bars: 2, sill: false });
    if (d > 1) flat(out, 'glass', G, u(33.55) - 0.9, u(33.55) + 0.9, -1.4, 0, 0.12, SHADE);
  }
  portal(out, d);
}
/** The portal: a deep barrel arch, three windows over it and a stepped top; the sunburst and the bronze doors inside. */
function portal(out, d) {
  const p = [-3.35, 5.2], D = wallFace([p[0], 22.15], [p[1], 22.15]), l = p[1] - p[0], c = l / 2, half = 3.1, spring = 6.35, deep = 3.2, head = 10.4, back = -0.95;
  const n = pick(d, 3, 5, 6, 10), at = (g, sill = 0.2) => [[c - half - g, sill], ...Array.from({ length: n + 1 }, (_, i) => { const q = Math.PI * (1 - i / n); return [c + (half + g) * Math.cos(q), spring + (half + g) * Math.sin(q)]; }), [c + half + g, sill]], o = at(0);
  for (const k of d ? [-2.2, 0, 2.2] : []) { flat(out, 'glass', D, c + k - 0.55, c + k + 0.55, 11, 12.45, 0.12, SHADE); if (d > 2) course(out, D, c + k - 0.7, c + k + 0.7, 10.75, 11, 0.2); }
  if (d < 2) { fbox(out, 'trim', D, 0, l, FOOT, 13.2, -1, 0, PALE); pane(out, 'glass', D, o, 0.12, SHADE); return; }
  // Its face round the arch, stepped at the top.
  for (const [a, b] of [[0, c - half], [c + half, l]]) { flat(out, 'trim', D, a, b, 2.4, head, 0, PALE); fbox(out, 'granite', D, a, b, FOOT, 2.4, -0.4, 0.1, GRANITE); }
  flat(out, 'granite', D, c - half, c + half, FOOT, 0.2, 0, GRANITE);
  for (let i = 1; i + 2 < o.length; i++) quad4(out, 'trim', D.P(...o[i], 0), D.P(...o[i + 1], 0), D.P(o[i + 1][0], head, 0), D.P(o[i][0], head, 0), PALE);
  reveal(out, 'trim', D, o, o, 0, -deep, PALE);
  for (const [a, b, y] of [[0, 1.5, 12.6], [1.5, 2.9, 13.2], [2.9, l - 2.9, 13.9], [l - 2.9, l - 1.5, 13.2], [l - 1.5, l, 12.6]]) {
    flat(out, 'trim', D, a, b, head, y, 0, PALE);
    quad4(out, 'trim', D.P(a, y, 0), D.P(b, y, 0), D.P(b, y, back), D.P(a, y, back), PALE);
  }
  for (const [a, y, Y, s] of [[0, 2.4, 12.6, -1], [1.5, 12.6, 13.2, -1], [2.9, 13.2, 13.9, -1], [l - 2.9, 13.2, 13.9, 1], [l - 1.5, 12.6, 13.2, 1], [l, 2.4, 12.6, 1]]) face(out, 'trim', [D.P(a, y, 0), D.P(a, y, back), D.P(a, Y, back), D.P(a, Y, 0)], [s, 0, 0], PALE);
  band(out, 'trim', D, at(0, 2.4), at(0.45, 2.4), 0.14, PALE); reveal(out, 'trim', D, at(0.45, 2.4), at(0.45, 2.4), 0, 0.14, PALE);
  // Inside: the floor, the doors, the window over them.
  const I = lift({ F: D }, -deep).F, w = half - 1;
  quad4(out, 'granite', D.P(c - half, 0.2, 0), D.P(c + half, 0.2, 0), D.P(c + half, 0.2, -deep), D.P(c - half, 0.2, -deep), GRANITE);
  pane(out, 'trim', I, o, 0.02, PALE);
  band(out, 'trim', I, at(-0.75), at(-0.12), 0.1, RELIEF);
  pane(out, 'glass', I, at(-1, 4.4), 0.12, SHADE);
  fbox(out, 'trim', I, c - 2.3, c + 2.3, 0.2, 3.35, 0, 0.3, BRONZE);
  for (const s of [-1.12, 1.12]) flat(out, 'trim', I, c + s - 0.85, c + s + 0.85, 0.2, 2.75, 0.37, DOOR);
  if (d < 3) return;
  for (const s of [-1.12, 1.12]) for (const k of [-0.42, 0.42]) flat(out, 'glass', I, c + s + k - 0.26, c + s + k + 0.26, 0.9, 2.5, 0.43, SHADE);
  for (let i = 1; i < 14; i++) {
    const q = (Math.PI * i) / 14, x = Math.cos(q), y = Math.sin(q);
    let r = 6;
    while (r > 0.9 && !(Math.abs(x * r) <= w && (4.4 + y * r <= spring || Math.hypot(x * r, 4.4 + y * r - spring) <= w))) r -= 0.08;
    strip(out, 'trim', I, [c + x * 0.7, 4.4 + y * 0.7], [c + x * r, 4.4 + y * r], 0.2, 0.19, BRONZE);
  }
  for (const x of [-1.5, -0.55, 0.55, 1.5]) flat(out, 'trim', I, c + x - 0.08, c + x + 0.08, 4.4, spring + Math.sqrt(w * w - x * x), 0.27, PALE);
  for (const y of [5.5, 6.6, 7.7]) { const e = y <= spring ? w : Math.sqrt(w * w - (y - spring) * (y - spring)); flat(out, 'trim', I, c - e, c + e, y - 0.07, y + 0.07, 0.33, PALE); }
  for (const s of [-1.02, 1.02]) for (const y of [6.25, 6.95, 7.5]) pane(out, 'trim', I, [[c + s - 0.42, y + 0.32], [c + s + 0.42, y + 0.32], [c + s, y - 0.42]], 0.4, PALE);
  pane(out, 'trim', I, [[c - 0.45, 4.05], [c - 0.5, 4.7], [c, 5.35], [c + 0.5, 4.7], [c + 0.45, 4.05]], 0.4, BRONZE);
  letters(out, 'trim', I, '355', c, 3.5, 0.45, 0.42, BRONZE, { weight: 0.2 });
  for (const s of [-1, 1]) {
    const A = wallFace(...(s > 0 ? [[D.P(c + half, 0)[0], D.P(0, 0, -deep)[2]], [D.P(c + half, 0)[0], 22.15]] : [[D.P(c - half, 0)[0], 22.15], [D.P(c - half, 0)[0], D.P(0, 0, -deep)[2]]]));
    for (const e of [0.9, 2.3]) for (const y of [3, 4.5]) flat(out, 'trim', A, e - 0.3, e + 0.3, y, y + 0.75, 0.06, RELIEF);
    for (const e of [0.62, 1]) fbox(out, 'trim', D, c + s * (half + e) - 0.1, c + s * (half + e) + 0.1, 2.45, 9.4, -0.02, 0.2, PALE);
  }
}

/** The recipe's own place, moved to the middle of the site. */
const moved = (target) => new Proxy(target, { get: (t, k) => (typeof t[k] === 'function' ? (slot, ref, points, ...rest) => t[k](slot, ref, points.map(([x, y, z]) => [x + SHIFT, y, z]), ...rest) : t[k]) });
function build(target, d) {
  const out = moved(target);
  shaft(out, d);
  crownwork(out, d);
  wing(out, d);
  low(out, d);
  ground(out, d);
}
/** From afar: the stages as plain blocks, their windows as upright darker strips. */
function skyline(target) {
  const out = moved(target), put = (q, foot, top, white, c) => block(out, ringOf(q, c), foot, top, top, 0, { band: white });
  const strips = (W, cols, y, Y, half = HALF) => { for (const c of cols) flat(out, 'wall', W.F, W.at(c) - half, W.at(c) + half, y, Y, 0.16, mix(BRICK, GLASS, 0.42)); };
  const A = put([-13.2, 6, -8.94, 21.85], FOOT, CORNER, 60.4), B = put([5.9, 15.05, 5.43, 21.85], FOOT, CORNER, 60.4);
  strips(A[0], [-9.45, -5], 11, 60, 1); strips(A[0], FRONT.m, 13, 52); strips(B[0], [6.95, 11.25], 11, 60, 1);
  strips(A[2], [-9.5, -3.7, 2], 9, 60, 1.2); strips(A[1], [-5.9, -0.9, 3.6], 9, 60, 1); strips(A[3], [-5.1, -0.7, 6.4, 13.55, 18], 20, 58, 1);
  strips(B[1], [9.3, 13.8, 18.1], 40, 58, 1); strips(B[2], [8.4, 12.4], 9, 60, 0.8);
  put([-12.55, 6, -8.4, 21.25], CORNER, STEP, 63.3); put([5.9, 14.4, 5.43, 21.25], CORNER, STEP, 63.3);
  put([-10.8, 6, -7.4, 19.8], STEP, 71.9, 70); put([5.9, 12.8, 5.43, 19.8], STEP, 72.4, 70);
  put([-6.4, 7.9, 0, 14.6], 71.9, 77.1, 75); put([-4.1, 5.85, -0.5, 12.6], 77.1, 82, 79.3);
  pyramid(out, 0);
  const W = block(out, [[15, 21.25], [36.8, 21.25], [36.8, 10.8], [33.5, 5.43], [15, 5.43]], FOOT, 39.6, 39.6, 0, { band: 36.8 });
  strips(W[0], [16.95, 21.4, 23.97, 26.53, 29.1, 33.55], 11, 36.8, 0.8); strips(W[1], [18.7, 15.6, 12.6], 7, 37, 0.8); strips(W[2], [8.2], 7, 37, 1.6); strips(W[3], [17, 22.6, 28.2, 32.4], 9, 37, 1.1);
  flat(out, 'trim', W[0].F, 0, W[0].l, FOOT, 10.8, 0.16, PALE); flat(out, 'trim', wallFace([-13.2, 21.85], [15.05, 21.85]), 0, 28.25, FOOT, 10.8, 0.16, PALE);
  box(out, 'trim', 19.1, 31.4, 39, 41.2, 19.6, 21.3, PALE, false);
  low(out, 0);
  portal(out, 0);
}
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

