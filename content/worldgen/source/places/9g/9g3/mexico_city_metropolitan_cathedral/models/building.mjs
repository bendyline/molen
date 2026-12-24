/**
 * Mexico City Metropolitan Cathedral with the Sagrario: the grey cathedral of 1573-1813, its two bell towers
 * under bell-shaped caps, three portals, clock tower, Tolsá's ribbed dome and roofs of paving brick stepping
 * down over nave, aisles and chapels; beside it the red and grey parish church of 1749-1760 on a Greek
 * cross, with the same carved front on two sides.
 *
 * Frame (footprint.json): +Z is the way the cathedral faces, down to the Zócalo; +X runs along the front to
 * the Sagrario; Y = 0 is the paving of the atrium. Heights are in metres as read from a level photograph
 * and stretched by `UP` to the published height of the towers.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.92 },
  red: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.95 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.75 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.6 },
};

const WALL = rgb('9a9182'),
  LIGHT = rgb('aba190'),
  WORN = rgb('837a6d'),
  DEEP = rgb('71695d'),
  WHITE = rgb('dad4c7'),
  TEZONTLE = rgb('74443d'),
  RUBBLE = rgb('6f574d'),
  PINK = rgb('b9634d'),
  BRICK = [rgb('9c715e'), rgb('936957'), rgb('a57a65'), rgb('996c5a')],
  ORANGE = rgb('b9764c'),
  SHELL = rgb('cfcbbb'),
  TILE = rgb('9d998c'),
  RIB = rgb('857f73'),
  BROWN = rgb('7d5d50'),
  DOOR = rgb('7b5434'),
  DARK = rgb('2a2827'),
  GOLD = rgb('a58243'),
  OCHRE = rgb('8f6f3a'),
  BRONZE = rgb('5c7264');

const UP = 1.035;
/** The level being drawn. */
let detailNow = 3;
const pick = (detail, ...values) => values[detail];
const mix = (a, b, t) => a + (b - a) * t;

// ---------------------------------------------------------------------------------- frames and faces

/** A place to build: centre (x, z), base height y, and the way its front (b) faces; a runs to the right of it. */
function frame(x, z, y = 0, [fx, fz] = [0, 1]) {
  const l = Math.hypot(fx, fz),
    Z = [fx / l, fz / l],
    X = [Z[1], -Z[0]];
  return { p: (a, h, b) => [x + X[0] * a + Z[0] * b, (y + h) * UP, z + X[1] * a + Z[1] * b] };
}
const WORLD = frame(0, 0),
  FRONT = frame(0.4, 77.3);

const same = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 0.004;
const cross = (a, b, c) => {
  const u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]),
    n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]],
    l = Math.hypot(...n);
  return l > 1e-6 ? n.map((v) => v / l) : null;
};
/** A quad; two triangles where it is twisted, one where two neighbouring corners meet. */
function patch(out, slot, f, a, b, c, d, color) {
  const p = [a, b, c, d].filter((v, i, l) => !same(v, l[(i + 1) % 4])).map((v) => f.p(...v));
  if (p.length === 3) return cross(...p) ? tri(out, slot, ...p, color) : null;
  if (p.length < 3) return null;
  const dot = (m, n) => (m && n ? m[0] * n[0] + m[1] * n[1] + m[2] * n[2] : -2);
  const one = dot(cross(p[0], p[1], p[2]), cross(p[0], p[2], p[3])),
    two = dot(cross(p[1], p[2], p[3]), cross(p[1], p[3], p[0]));
  if (one > 0.995) return quad4(out, slot, ...p, color);
  const split = one >= two ? [[0, 1, 2], [0, 2, 3]] : [[1, 2, 3], [1, 3, 0]];
  for (const t of split) if (cross(...t.map((i) => p[i]))) tri(out, slot, ...t.map((i) => p[i]), color);
}
function box(out, slot, f, [x0, y0, z0], [x1, y1, z1], color, { bottom = false, top = true, back = true, sides = true } = {}) {
  patch(out, slot, f, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], color);
  if (back) patch(out, slot, f, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], color);
  if (sides) {
    patch(out, slot, f, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], color);
    patch(out, slot, f, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], color);
  }
  if (top) patch(out, slot, f, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], color);
  if (bottom) patch(out, slot, f, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], color);
}
const flat = (out, slot, f, a0, a1, y0, y1, b, color) => patch(out, slot, f, [a0, y0, b], [a1, y0, b], [a1, y1, b], [a0, y1, b], color);

/** A body through a row of level rings, one colour or one for each side. */
function skin(out, slot, f, rings, color, { first = false, last = true } = {}) {
  const n = rings[0].length,
    tint = (i) => (Array.isArray(color[0]) ? color[i % color.length] : color);
  for (let j = 0; j + 1 < rings.length; j++) for (let i = 0; i < n; i++) patch(out, slot, f, rings[j][i], rings[j][(i + 1) % n], rings[j + 1][(i + 1) % n], rings[j + 1][i], tint(i));
  const cap = (r) => { for (let i = 1; i + 1 < n; i++) if (cross(f.p(...r[0]), f.p(...r[i]), f.p(...r[i + 1]))) tri(out, slot, f.p(...r[0]), f.p(...r[i]), f.p(...r[i + 1]), tint(0)); };
  if (last) cap(rings.at(-1));
  if (first) cap(rings[0].slice().reverse());
}
const lobe = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), 2 / p);
/** A level ring round (a, b), squarer as p grows; `turn` in steps of one side. */
const ring = (n, a, y, b, ra, rb = ra, p = 2, turn = 0.5) =>
  Array.from({ length: n }, (_, i) => { const t = ((i + turn) / n) * Math.PI * 2; return [a + ra * lobe(Math.sin(t), p), y, b + rb * lobe(Math.cos(t), p)]; });
/** Turned work: [height, radius] pairs round one upright line. */
const turned = (out, slot, f, n, a, b, rows, color, options) => skin(out, slot, f, rows.map(([y, r]) => ring(n, a, y, b, r)), color, options);
/** A level octagon-like ring at given angles (degrees), `r` to the middle of a face; faces look along the axes. */
const eight = (angles, y, r) => angles.map((d) => { const t = (d * Math.PI) / 180, k = ((((d + 22.5) % 45) + 45) % 45) - 22.5; const q = r / Math.cos((k * Math.PI) / 180); return [q * Math.sin(t), y, q * Math.cos(t)]; });
const CORNERS = Array.from({ length: 8 }, (_, i) => 22.5 + 45 * i);

/** An outline [a, y] (counterclockwise from the front) as a slab from b0 back to b1; fanned from its first point. */
function slab(out, slot, f, pts, b0, b1, color, { back = true, edge = color, from = 0 } = {}) {
  const n = pts.length,
    q = pts.slice(from).concat(pts.slice(0, from));
  for (let i = 1; i + 1 < n; i++) {
    const t = [q[0], q[i], q[i + 1]];
    if (cross(...t.map(([a, y]) => f.p(a, y, b1)))) {
      tri(out, slot, ...t.map(([a, y]) => f.p(a, y, b1)), color);
      if (back) tri(out, slot, ...t.slice().reverse().map(([a, y]) => f.p(a, y, b0)), color);
    }
  }
  for (let i = 0; i < n; i++) { const [p, r] = [pts[i], pts[(i + 1) % n]]; patch(out, slot, f, [p[0], p[1], b0], [r[0], r[1], b0], [r[0], r[1], b1], [p[0], p[1], b1], edge); }
}
/** A wall from y0 up to a broken outline, given from right to left as seen from the front; b0 is its back, b1 its front. */
function rise(out, slot, f, top, y0, b0, b1, color, { back = true, edge = color } = {}) {
  const [R, L] = [top[0], top.at(-1)];
  for (let i = 0; i + 1 < top.length; i++) {
    const [[a1, y1], [a0, y2]] = [top[i], top[i + 1]];
    if (a1 - a0 > 0.004) {
      patch(out, slot, f, [a0, y0, b1], [a1, y0, b1], [a1, y1, b1], [a0, y2, b1], color);
      if (back) patch(out, slot, f, [a1, y0, b0], [a0, y0, b0], [a0, y2, b0], [a1, y1, b0], color);
    }
    patch(out, slot, f, [a0, y2, b1], [a1, y1, b1], [a1, y1, b0], [a0, y2, b0], edge);
  }
  if (R[1] > y0 + 0.01) patch(out, slot, f, [R[0], y0, b1], [R[0], y0, b0], [R[0], R[1], b0], [R[0], R[1], b1], edge);
  if (L[1] > y0 + 0.01) patch(out, slot, f, [L[0], y0, b0], [L[0], y0, b1], [L[0], L[1], b1], [L[0], L[1], b0], edge);
}
const flip = (pts) => pts.map(([a, y]) => [-a, y]).reverse();

/** Points of a round arch from its left springing over the top. */
const arc = (n, a, y, r) => Array.from({ length: n + 1 }, (_, i) => { const t = Math.PI * (1 - i / n); return [a + r * Math.cos(t), y + r * Math.sin(t)]; });

/**
 * An upright wall with openings: [a, width, y0, y1, {arch, fill, slot, d}]. Openings one over another share
 * their middle and width. With few triangles to spend the openings are dark sheets laid on the wall.
 */
function wall(out, detail, slot, f, a0, a1, y0, y1, b, color, opens = []) {
  if (detail < 2) {
    flat(out, slot, f, a0, a1, y0, y1, b, color);
    for (const [a, w, q0, q1, o = {}] of opens) flat(out, o.slot ?? 'dark', f, a - w / 2, a + w / 2, q0, q1, b + 0.13, o.fill ?? DARK);
    return;
  }
  const n = pick(detail, 0, 0, 4, 8);
  const columns = [...new Set(opens.map((o) => o[0]))].sort((p, q) => p - q);
  let at = a0;
  for (const a of columns) {
    const list = opens.filter((o) => o[0] === a).sort((p, q) => p[2] - q[2]),
      r = list[0][1] / 2;
    if (detail === 2 && r < 0.9) {
      for (const [, w, q0, q1, o = {}] of list) flat(out, o.slot ?? 'dark', f, a - w / 2, a + w / 2, q0, q1, b + 0.13, o.fill ?? DARK);
      continue;
    }
    flat(out, slot, f, at, a - r, y0, y1, b, color);
    at = a + r;
    let y = y0;
    for (const [, , q0, q1, { arch = false, fill = DARK, slot: into = 'dark', d = 0.5 } = {}] of list) {
      if (q0 > y + 0.01) flat(out, slot, f, a - r, a + r, y, q0, b, color);
      const s = arch ? q1 - r : q1,
        P = arch ? arc(n, a, s, r) : [[a - r, s], [a + r, s]];
      if (arch) for (let i = 0; i < n; i++) { const c = [i < n / 2 ? a - r : a + r, q1]; const t = [c, P[i], P[i + 1]].map(([u, v]) => f.p(u, v, b)); if (cross(...t)) tri(out, slot, ...t, color); }
      patch(out, slot, f, [a - r, q0, b], [a - r, q0, b - d], [a - r, s, b - d], [a - r, s, b], color);
      patch(out, slot, f, [a + r, q0, b - d], [a + r, q0, b], [a + r, s, b], [a + r, s, b - d], color);
      patch(out, slot, f, [a - r, q0, b], [a + r, q0, b], [a + r, q0, b - d], [a - r, q0, b - d], color);
      for (let i = 0; i + 1 < P.length; i++) patch(out, slot, f, [...P[i], b - d], [...P[i + 1], b - d], [...P[i + 1], b], [...P[i], b], color);
      flat(out, into, f, a - r, a + r, q0, s, b - d, fill);
      if (arch) for (let i = 0; i < n; i++) tri(out, into, f.p(a, s, b - d), f.p(...P[i + 1], b - d), f.p(...P[i], b - d), fill);
      y = q1;
    }
    if (y < y1 - 0.01) flat(out, slot, f, a - r, a + r, y, y1, b, color);
  }
  flat(out, slot, f, at, a1, y0, y1, b, color);
}
/** A raised frame round a square opening, or round an arched one. */
function surround(out, f, a, w, y0, y1, b, t, d, color, archN = 0) {
  if (detailNow < 3) {
    const s = archN ? y1 - w / 2 : y1 + t,
      e = b + Math.max(d * 0.6, 0.12);
    for (const k of [-1, 1]) flat(out, 'stone', f, a + k * (w / 2 + t / 2) - t / 2, a + k * (w / 2 + t / 2) + t / 2, y0, s, e, color);
    if (!archN) return flat(out, 'stone', f, a - w / 2, a + w / 2, y1, y1 + t, e, color);
    const I = arc(archN, a, s, w / 2), O = arc(archN, a, s, w / 2 + t);
    for (let i = 0; i < archN; i++) patch(out, 'stone', f, [...I[i], e], [...I[i + 1], e], [...O[i + 1], e], [...O[i], e], color);
    return;
  }
  if (!archN) {
    for (const s of [-1, 1]) box(out, 'stone', f, [a + s * (w / 2 + t / 2) - t / 2, y0 - t, b - 0.1], [a + s * (w / 2 + t / 2) + t / 2, y1 + t, b + d], color, { bottom: true, back: false });
    box(out, 'stone', f, [a - w / 2, y1, b - 0.1], [a + w / 2, y1 + t, b + d], color, { bottom: true, back: false, sides: false });
    box(out, 'stone', f, [a - w / 2, y0 - t, b - 0.1], [a + w / 2, y0, b + d], color, { bottom: true, back: false, sides: false });
    return;
  }
  const s = y1 - w / 2,
    I = arc(archN, a, s, w / 2),
    O = arc(archN, a, s, w / 2 + t);
  for (const e of [-1, 1]) box(out, 'stone', f, [a + e * (w / 2 + t / 2) - t / 2, y0, b - 0.1], [a + e * (w / 2 + t / 2) + t / 2, s, b + d], color, { back: false, top: false });
  for (let i = 0; i < archN; i++) {
    patch(out, 'stone', f, [...I[i], b + d], [...I[i + 1], b + d], [...O[i + 1], b + d], [...O[i], b + d], color);
    patch(out, 'stone', f, [...O[i], b + d], [...O[i + 1], b + d], [...O[i + 1], b - 0.1], [...O[i], b - 0.1], color);
    patch(out, 'stone', f, [...I[i], b - 0.1], [...I[i + 1], b - 0.1], [...I[i + 1], b + d], [...I[i], b + d], color);
  }
}

/**
 * Round work on a wall, facing out of it: [how proud, radius] pairs from the front back into the wall, with its
 * middle at (a, y), `w` times as wide and `v` times as high as it is round. Below the closest level, its face alone.
 */
function disc(out, detail, slot, f, n, a, y, rows, color, w = 1, v = 1) {
  const g = { p: (x, h, z) => f.p(a + x * w, y + z * v, h) };
  if (detail === 3) return turned(out, slot, g, n, 0, 0, rows, color, { last: false, first: true });
  const q = ring(detail === 2 ? 8 : 6, 0, rows[0][0], 0, rows[0][1]).map((p) => g.p(...p)).reverse();
  for (let i = 1; i + 1 < q.length; i++) tri(out, slot, q[0], q[i], q[i + 1], color);
}

// ---------------------------------------------------------------------------------- ornament

function urn(out, detail, f, a, y, b, h, color = WORN) {
  if (detail < 2) return;
  if (detail === 2) return turned(out, 'stone', f, 4, a, b, [[y, h * 0.24], [y + h, h * 0.08]], color);
  box(out, 'stone', f, [a - h * 0.2, y - 0.05, b - h * 0.2], [a + h * 0.2, y + h * 0.25, b + h * 0.2], color);
  turned(out, 'stone', f, 6, a, b, [[y + h * 0.25, h * 0.09], [y + h * 0.52, h * 0.26], [y + h * 0.74, h * 0.2], [y + h, h * 0.05]], color);
}
function statue(out, detail, f, a, y, b, h, color = WORN) {
  if (detail < 2) return;
  if (detail === 2) return skin(out, 'stone', f, [ring(4, a, y, b, h * 0.17), ring(4, a, y + h * 0.74, b, h * 0.19, h * 0.14), ring(4, a, y + h, b, h * 0.06)], color);
  const n = 6;
  skin(out, 'stone', f, [ring(n, a, y, b, h * 0.17, h * 0.15), ring(n, a, y + h * 0.45, b, h * 0.14, h * 0.13), ring(n, a, y + h * 0.74, b, h * 0.19, h * 0.13), ring(n, a, y + h * 0.82, b, h * 0.07, h * 0.07), ring(n, a, y + h * 0.92, b, h * 0.085, h * 0.09), ring(n, a, y + h, b, h * 0.05, h * 0.05)], color);
}
function crossOn(out, detail, f, a, y, b, h, color = DARK) {
  const t = detail === 3 ? 0.11 : 0.16;
  box(out, 'dark', f, [a - t, y, b - t], [a + t, y + h, b + t], color);
  box(out, 'dark', f, [a - h * 0.27, y + h * 0.58, b - t * 0.9], [a + h * 0.27, y + h * 0.58 + t * 2, b + t * 0.9], color, { bottom: true });
}
/** A round column with base and capital, its foot at y0. */
function column(out, detail, f, a, b, y0, y1, r, color = LIGHT) {
  if (detail < 2) return box(out, 'stone', f, [a - r, y0, b - r], [a + r, y1, b + r], color, { back: false, top: false });
  if (detail < 3) return turned(out, 'stone', f, 5, a, b, [[y0, r * 1.05], [y1, r * 0.95]], color, { last: false });
  turned(out, 'stone', f, 8, a, b, [[y0, r], [mix(y0, y1, 0.35), r], [y1 - 0.4, r * 0.86]], color, { last: false });
  box(out, 'stone', f, [a - r * 1.3, y0 - 0.02, b - r * 1.3], [a + r * 1.3, y0 + 0.28, b + r * 1.3], color, { back: false });
  box(out, 'stone', f, [a - r * 1.3, y1 - 0.4, b - r * 1.3], [a + r * 1.3, y1, b + r * 1.3], color, { bottom: true, back: false, top: false });
}
/** A ledge along the front of a wall that runs from a0 to a1 at b. */
const ledge = (out, f, a0, a1, y0, y1, b, d, color = LIGHT, deep = 0.3) => box(out, 'stone', f, [a0, y0, b - deep], [a1, y1, b + d], color, { bottom: true, back: deep > 0.5 });

/** A frieze from y0 to y1 with its cornice above it to y2, standing d and e out of the wall at b; one block from afar. */
function cornice(out, detail, f, a0, a1, y0, y1, y2, b, d, e) {
  if (detail === 3) ledge(out, f, a0, a1, y0, y1 + 0.05, b, d, WALL);
  ledge(out, f, a0 - (e - d) / 2, a1 + (e - d) / 2, detail === 3 ? y1 : y0, y2, b, e);
}

/** A balustrade between two points on plan, on a ledge at height y; pots stand on its posts. */
function parapet(out, detail, [x0, z0], [x1, z1], y, { h = 1.3, pots = 1.5, step = 5, round = false } = {}) {
  if (detail < 1) return;
  const L = Math.hypot(x1 - x0, z1 - z0),
    f = frame((x0 + x1) / 2, (z0 + z1) / 2, 0, [-(z1 - z0) / L, (x1 - x0) / L]),
    A = L / 2;
  const n = Math.max(1, Math.round(L / (detail === 3 ? step : step * 1.7)));
  if (detail < 3) box(out, 'stone', f, [-A, y - 0.05, -0.2], [A, y + h, 0.2], detail === 1 ? WORN : WALL);
  else {
    box(out, 'stone', f, [-A, y - 0.05, -0.22], [A, y + 0.2, 0.22], WALL);
    box(out, 'stone', f, [-A, y + h - 0.22, -0.2], [A, y + h, 0.2], LIGHT, { bottom: true });
    const m = Math.max(2, Math.round(L / 0.8));
    for (let i = 0; i < m; i++) {
      const a = -A + (L * (i + 0.5)) / m;
      turned(out, 'stone', f, 4, a, 0, [[y + 0.2, 0.17], [y + h - 0.22, 0.12]], LIGHT, { last: false });
    }
  }
  for (let i = 0; i <= n - round; i++) {
    const a = -A + (L * i) / n;
    if (detail === 3) box(out, 'stone', f, [a - 0.27, y - 0.02, -0.29], [a + 0.27, y + h + 0.08, 0.29], WALL);
    if (pots) urn(out, detail, f, a, y + h + 0.06, 0, pots);
  }
}

/** A paved roof bay that swells to a shallow dome. */
function pillow(out, detail, x0, x1, z0, z1, y, h, color) {
  const n = pick(detail, 1, 1, 2, 4);
  const at = (i, j) => { const u = (2 * i) / n - 1, v = (2 * j) / n - 1; return [mix(x0, x1, i / n), y + (n === 1 ? 0 : h * Math.pow(1 - u * u, 0.8) * Math.pow(1 - v * v, 0.8)), mix(z0, z1, j / n)]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const q = [at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), at(i, j)];
    // Each corner bay splits towards the middle, so the dome stays smooth.
    if ((i < n / 2) === (j < n / 2)) patch(out, 'roof', WORLD, ...q, color);
    else patch(out, 'roof', WORLD, q[1], q[2], q[3], q[0], color);
  }
}
/** A shallow barrel roof along b in its own frame, with the walls that close its ends. */
function barrel(out, detail, f, half, y, rise, b0, b1, colors, ends = null) {
  const n = pick(detail, 2, 2, 4, 8),
    P = Array.from({ length: n + 1 }, (_, i) => { const u = (2 * i) / n - 1; return [half * u, y + rise * (1 - u * u)]; });
  const m = colors.length;
  for (let k = 0; k < m; k++) for (let i = 0; i < n; i++) patch(out, 'roof', f, [...P[i], mix(b0, b1, (k + 1) / m)], [...P[i + 1], mix(b0, b1, (k + 1) / m)], [...P[i + 1], mix(b0, b1, k / m)], [...P[i], mix(b0, b1, k / m)], colors[k]);
  if (ends) for (let i = 1; i < n; i++) {
    tri(out, ends[0], f.p(...P[0], b1), f.p(...P[i + 1], b1), f.p(...P[i], b1), ends[1]);
    tri(out, ends[0], f.p(...P[0], b0), f.p(...P[i], b0), f.p(...P[i + 1], b0), ends[1]);
  }
}

// ---------------------------------------------------------------------------------- the towers

const TOWERS = [[-24.3, 74], [25.5, 74]];

const bell = (out, detail, f, b, y, r) => turned(out, 'dark', f, detail === 3 ? 8 : 4, 0, b, detail === 3 ? [[y, r], [y + 0.4, r * 0.83], [y + 1.6, r * 0.55], [y + 2.2, r * 0.17]] : [[y, r * 1.05], [y + 2.1, r * 0.45]], BRONZE, { first: true });

function tower(out, detail, [x, z]) {
  const sides = [[0, 1], [1, 0], [0, -1], [-1, 0]].map((d) => frame(x, z, 0, d)),
    f = sides[0];
  // Lower block: plain ashlar with three small windows and a door, on a battered foot.
  sides.forEach((s, k) => {
    const opens = k === 0 ? [[0, 1, 6, 7.2], [0, 1, 9, 10.2], [0, 1, 12, 13.2], [0, 1, 1.6, 4.2, { fill: BRONZE }]] : k === 2 ? [] : [[0, 1.5, 8.2, 10.4]];
    wall(out, detail, 'stone', s, -6.1, 6.1, -1.2, 15.2, 6, WALL, detail === 1 && k ? [] : opens);
    if (detail > 1) {
      box(out, 'stone', s, [-6.25, -1.2, 5.8], [6.25, 1.5, 6.25], WORN, { back: false });
      if (k === 0) for (const y of [6, 9, 12]) surround(out, s, 0, 1, y, y + 1.2, 6, 0.34, 0.14, LIGHT);
      for (const e of [-1, 1]) box(out, 'stone', s, [e * 4.95 - 1.15, 1.4, 5.8], [e * 4.95 + 1.15, 15.2, 6.18], LIGHT, { back: false, top: false });
    }
    // Set back above, with pairs of tall scrolls that carry the cornice.
    flat(out, 'stone', s, -5.5, 5.5, 15.2, 20.4, 5.5, WORN);
    if (detail > 1) {
      const S = detail === 3 ? [[15.6, 1.35], [16.6, 1.5], [17.4, 1.05], [18.6, 0.75], [19.5, 0.95], [20.3, 0.7]] : [[15.6, 1.4], [17.4, 1], [20.3, 0.8]];
      for (const e of detail === 3 ? [-4.7, -3.55, 3.55, 4.7] : [-4.12, 4.12]) for (let i = 0; i + 1 < S.length; i++) {
        const [[y0, d0], [y1, d1]] = [S[i], S[i + 1]],
          [l, r] = detail === 3 ? [e - 0.45, e + 0.45] : [e - 1, e + 1];
        patch(out, 'stone', s, [l, y0, 5.4 + d0], [r, y0, 5.4 + d0], [r, y1, 5.4 + d1], [l, y1, 5.4 + d1], WALL);
        patch(out, 'stone', s, [r, y0, 5.4 + d0], [r, y0, 5.4], [r, y1, 5.4], [r, y1, 5.4 + d1], DEEP);
        patch(out, 'stone', s, [l, y0, 5.4], [l, y0, 5.4 + d0], [l, y1, 5.4 + d1], [l, y1, 5.4], DEEP);
      }
      box(out, 'stone', s, [-1.9, 15.5, 5.3], [1.9, 18.8, 6.05], WALL, { back: false });
      box(out, 'stone', s, [-2.15, 18.75, 5.3], [2.15, 19.2, 6.25], LIGHT, { bottom: true, back: false });
    }
  });
  const tier = (half, y0, y1, color = LIGHT) => box(out, 'stone', f, [-half, y0, -half], [half, y1, half], color, { bottom: true });
  tier(6.45, 15.15, 15.65);
  tier(6.55, 20.3, 21.1);
  if (detail === 3) tier(6.2, 19.95, 20.35, WALL);
  box(out, 'stone', f, [-5.95, 21, -5.95], [5.95, 22.35, 5.95], WALL);
  // Second stage: a great arch for the bells between two tiers of small ones.
  for (const s of sides) {
    const small = detail === 1 ? [] : [-3.2, 3.2].flatMap((a) => [[a, 1, 23, 26, { arch: detail === 3, d: 0.8 }], [a, 1, 27.4, 30.9, { arch: detail === 3, d: 0.8 }]]);
    wall(out, detail, 'stone', s, -5.6, 5.6, 22.3, 33.1, 5.6, WALL, [[0, 2.1, 22.9, 28.4, { arch: true, d: 1.1 }], ...small]);
    if (detail === 1) for (const a of [-3.2, 3.2]) flat(out, 'dark', s, a - 0.5, a + 0.5, 23.2, 30.6, 5.73, DARK);
    if (detail > 1) {
      for (const a of detail === 3 ? [-5.05, -1.85, 1.85, 5.05] : [-5.05, 5.05]) box(out, 'stone', s, [a - 0.45, 22.3, 5.5], [a + 0.45, 32.3, 5.85], LIGHT, { back: false, top: false });
      box(out, 'stone', s, [-5.85, 32.25, 5.4], [5.85, 33.1, 5.95], WORN, { bottom: true, back: false });
      bell(out, detail, s, 5.15, 23.6, 0.72);
    }
    if (detail === 3) for (const a of [-3.2, 3.2]) for (const [q0, q1] of [[23, 26], [27.4, 30.9]]) surround(out, s, a, 1, q0, q1, 5.6, 0.25, 0.12, LIGHT, 6);
    if (detail === 3) surround(out, s, 0, 2.1, 22.9, 28.4, 5.6, 0.32, 0.14, LIGHT, 8);
  }
  if (detail === 3) tier(6.2, 33.05, 33.7, WALL);
  tier(6.65, detail === 3 ? 33.65 : 33.05, 34.3, LIGHT);
  const rail = (half, y, pots) => { const c = [[-half, -half], [half, -half], [half, half], [-half, half]].map(([a, b]) => [x + a, z + b]); c.forEach((p, i) => parapet(out, detail, p, c[(i + 1) % 4], y, { pots, step: half * 0.67, round: true })); };
  rail(6.1, 34.3, 1.2);
  // Third stage, open to the wind: piers with slots between them, two openings one over the other in the middle.
  const Y = [34.2, 44.7];
  if (detail === 1) {
    for (const s of sides) wall(out, 1, 'stone', s, -5.2, 5.2, ...Y, 5.2, WORN, [[0, 1.7, 35.5, 43], [-2.9, 0.9, 35.5, 43.6], [2.9, 0.9, 35.5, 43.6]]);
  } else {
    const o = { top: false };
    for (const a of [-1, 1]) for (const b of [-1, 1]) box(out, 'stone', f, [a * 4.3 - 0.95, Y[0], b * 4.3 - 0.95], [a * 4.3 + 0.95, Y[1], b * 4.3 + 0.95], WORN, o);
    for (const s of sides) {
      for (const a of [-1, 1]) box(out, 'stone', s, [a * 1.65 - 0.75, Y[0], 3.6], [a * 1.65 + 0.75, Y[1], 5.2], WORN, o);
      box(out, 'stone', s, [-0.95, 39.3, 3.7], [0.95, 40.7, 5.1], WALL, { bottom: true, sides: false });
      box(out, 'stone', s, [-0.95, 43.3, 3.7], [0.95, 44.7, 5.1], WALL, { bottom: true, sides: false, top: false });
      box(out, 'stone', s, [-3.4, 43.9, 3.8], [3.4, 44.75, 5], WALL, { bottom: true, sides: false, top: false });
      const c = detail === 3 ? [-4.75, -3.85, -2, -1.25, 1.25, 2, 3.85, 4.75] : [-1.65, 1.65];
      for (const a of c) column(out, detail, s, a, 5.25, Y[0], Y[1], detail === 3 ? 0.36 : 0.5, WALL);
      bell(out, detail, s, 4.3, 36.5, 0.68);
    }
    box(out, 'stone', f, [-1.4, Y[0], -1.4], [1.4, Y[1], 1.4], DEEP, { top: false });
  }
  if (detail === 3) tier(5.75, 44.65, 45.4, WALL);
  tier(6.35, detail === 3 ? 45.35 : 44.65, 46, LIGHT);
  rail(5.75, 46, 0);
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    statue(out, detail, f, a * 4.9, 46, b * 4.9, 3.5, WORN);
    if (detail === 3) statue(out, detail, f, a * 3.8, 46, b * 5.2, 3.1, WORN);
  }
  // The cap: an attic with oval lights, the stone bell, a small dome, ball and cross.
  if (detail === 1) {
    turned(out, 'stone', f, 8, 0, 0, [[45.9, 4.3], [49.6, 4.2]], WORN);
    turned(out, 'stone', f, 8, 0, 0, [[49.6, 4.2], [51.3, 3.1], [55, 2.7], [57.3, 0.8]], SHELL);
    turned(out, 'stone', f, 4, 0, 0, [[57.2, 0.3], [58.3, 0.85], [59.2, 0.2]], WORN);
    return crossOn(out, 1, f, 0, 59.1, 0, 2.75);
  }
  const n = pick(detail, 0, 8, 10, 20),
    stripes = detail === 3 ? [SHELL, SHELL, TILE, SHELL, TILE] : detail === 2 ? [SHELL, TILE, SHELL] : SHELL;
  const r = (y, q, p = 2.8) => ring(n, 0, y, 0, q, q, p);
  skin(out, 'stone', f, [r(45.9, 3.9, 5), r(49.3, 3.9, 5)], WORN);
  if (detail > 1) for (const s of sides) disc(out, detail, 'dark', s, 8, 0, 47.7, [[4.06, 0.95], [3.9, 0.95]], DARK, 1, 0.53);
  skin(out, 'stone', f, [r(49.25, 4.3, 4), r(49.7, 4.3, 4)], LIGHT, { first: true });
  skin(out, 'stone', f, [r(49.65, 4, 3.4), r(50.5, 3.4, 3), r(51.6, 3), ...(detail === 3 ? [r(52.7, 2.8)] : []), r(53.6, 2.75)], stripes);
  skin(out, 'stone', f, [r(53.5, 3.05), r(54, 3.05)], LIGHT, { first: true });
  skin(out, 'stone', f, [r(53.9, 2.65), r(55.2, 2.6)], WORN);
  if (detail > 1) for (const s of sides) skin(out, 'stone', s, detail === 3 ? [ring(6, 0, 54, 2.7, 0.75, 0.3), ring(6, 0, 55.2, 2.7, 0.9, 0.35), ring(6, 0, 55.9, 2.5, 0.4, 0.25)] : [ring(4, 0, 54, 2.7, 1, 0.45), ring(4, 0, 55.7, 2.6, 0.9, 0.4)], WALL);
  skin(out, 'stone', f, [r(55.15, 2.6, 2.2), r(56, 2.3, 2), r(56.8, 1.6, 2), ...(detail === 3 ? [r(57.3, 0.75, 2)] : []), r(57.45, 0.3, 2)], stripes);
  turned(out, 'stone', f, pick(detail, 0, 5, 5, 10), 0, 0, detail === 3 ? [[57.3, 0.22], [57.6, 0.5], [58.3, 0.82], [59, 0.5], [59.2, 0.12]] : [[57.3, 0.3], [58.3, 0.88], [59.2, 0.2]], WORN);
  crossOn(out, detail, f, 0, 59.1, 0, 2.75);
}

// ---------------------------------------------------------------------------------- the front

/** A white marble relief in its frame. */
function relief(out, detail, f, a, w, y0, y1, b) {
  box(out, 'stone', f, [a - w / 2, y0, b - 0.1], [a + w / 2, y1, b + 0.13], WHITE, { back: false, bottom: true });
  if (detail < 3) return;
  surround(out, f, a, w, y0, y1, b, 0.26, 0.24, LIGHT);
  // Figures crowd the field.
  for (let i = 0; i < 7; i++) {
    const u = [-0.3, 0, 0.3, -0.2, 0.22, -0.34, 0.33][i] * w,
      v = [0.2, 0.3, 0.2, 0.55, 0.6, 0.8, 0.82][i];
    turned(out, 'stone', { p: (x, h, z) => f.p(x, z, b + h) }, 5, a + u, mix(y0, y1, v), [[0.3, w * 0.05], [0.13, w * 0.14]], WHITE, { last: false, first: true });
  }
}

/** One of the outer portals, between a buttress and a tower. */
function sidePortal(out, detail, m, half) {
  const f = FRONT;
  wall(out, detail, 'stone', f, m - half, m + half, -1.2, 20.5, 0, WALL, [[m, 2.9, -0.2, 6.6, { arch: true, slot: 'wood', fill: DOOR, d: 0.7 }]]);
  if (detail === 1) {
    ledge(out, f, m - 3.9, m + 3.9, 7.2, 8.6, 0, 0.8);
    ledge(out, f, m - 3.9, m + 3.9, 15.7, 17, 0, 0.8);
    relief(out, 1, f, m, 2.2, 11.7, 14.8, 0.1);
    return;
  }
  surround(out, f, m, 2.9, -0.2, 6.6, 0, 0.35, 0.22, LIGHT, pick(detail, 0, 0, 4, 8));
  for (const s of [-1, 1]) for (const a of [2.35, 3.35]) {
    box(out, 'stone', f, [m + s * a - 0.45, -1.2, -0.1], [m + s * a + 0.45, 1.5, 0.95], WHITE, { back: false });
    column(out, detail, f, m + s * a, 0.45, 1.5, 7.2, 0.34);
    // Twisted columns above.
    if (detail === 3) skin(out, 'stone', f, Array.from({ length: 9 }, (_, i) => ring(6, m + s * a + 0.09 * Math.cos(i * 1.6), 9.9 + i * 0.72, 0.42 + 0.09 * Math.sin(i * 1.6), i % 2 ? 0.34 : 0.26)), LIGHT, { last: false });
    else column(out, detail, f, m + s * a, 0.42, 9.8, 15.8, 0.32);
  }
  cornice(out, detail, f, m - 3.95, m + 3.95, 7.2, 8, 8.6, 0, 0.75, 1.05);
  box(out, 'stone', f, [m - 3.9, 8.5, -0.1], [m + 3.9, 9.85, 0.85], WALL, { back: false });
  relief(out, detail, f, m, 2.2, 11.6, 14.8, 0.02);
  cornice(out, detail, f, m - 3.9, m + 3.9, 15.75, 16.45, 17, 0, 0.75, 1.05);
  // The carved crest: a cartouche between two seated figures and two pots.
  skin(out, 'stone', f, [ring(8, m, 17, 0.35, 1.1, 0.4), ring(8, m, 18.4, 0.35, 1.25, 0.45), ring(8, m, 19.7, 0.3, 0.6, 0.35)], LIGHT);
  if (detail === 3) disc(out, 3, 'stone', f, 8, m, 18.3, [[0.95, 0.3], [0.72, 0.62]], WHITE);
  for (const s of [-1, 1]) {
    skin(out, 'stone', f, [ring(6, m + s * 1.9, 17, 0.4, 0.75, 0.45), ring(6, m + s * 1.75, 18, 0.35, 0.45, 0.35), ring(6, m + s * 1.55, 18.9, 0.3, 0.22, 0.22)], WALL);
    urn(out, detail, f, m + s * 3.4, 17, 0.45, 2.2, WALL);
  }
}

function front(out, detail) {
  const f = FRONT;
  sidePortal(out, detail, -13.6, 4.5);
  sidePortal(out, detail, 14.4, 4.7);
  // Four buttresses; the middle two frame the great portal and end in paired scrolls.
  for (const s of [-1, 1]) {
    box(out, 'stone', f, [s * 7.8 - 1.7, -1.2, -0.5], [s * 7.8 + 1.7, 15.2, 2.5], WALL, { back: false });
    ledge(out, f, s * 7.8 - 1.95, s * 7.8 + 1.95, 15.15, 15.65, 2.3, 0.45, LIGHT, 3);
    if (detail > 1) box(out, 'stone', f, [s * 7.8 - 1.9, -1.2, -0.4], [s * 7.8 + 1.9, 1.5, 2.7], WORN, { back: false });
    const S = detail > 1 ? [[15.6, 2.1], [16.7, 2.3], [17.6, 1.6], [18.8, 1.1], [20.4, 1.2]] : [[15.6, 2.1], [20.4, 1]];
    for (const e of detail > 1 ? [-0.85, 0.85] : [0]) for (let i = 0; i + 1 < S.length; i++) {
      const [[y0, d0], [y1, d1]] = [S[i], S[i + 1]],
        [l, r] = [s * 7.8 + e - (e ? 0.6 : 1.5), s * 7.8 + e + (e ? 0.6 : 1.5)];
      patch(out, 'stone', f, [l, y0, d0], [r, y0, d0], [r, y1, d1], [l, y1, d1], WALL);
      patch(out, 'stone', f, [r, y0, d0], [r, y0, -0.2], [r, y1, -0.2], [r, y1, d1], DEEP);
      patch(out, 'stone', f, [l, y0, -0.2], [l, y0, d0], [l, y1, d1], [l, y1, -0.2], DEEP);
    }
    flat(out, 'stone', f, s * 7.8 - 1.8, s * 7.8 + 1.8, 15.2, 20.5, 0, WORN);
  }
  // The cornice that ties the front together, and the attic of the nave over it.
  ledge(out, f, -18.3, 19.2, 20.4, 21.15, 0, 0.75, LIGHT, 1.4);
  for (const [a, b] of [[-18, -10.4], [10.4, 18.9]]) parapet(out, detail, [a + 0.4, 77.7], [b + 0.4, 77.7], 21.15, { pots: 1.5, step: 4 });
  box(out, 'stone', f, [-9.8, 21, -3], [9.8, 25.7, -0.3], WALL, { back: false });
  ledge(out, f, -10, 10, 25.6, 26.1, -0.3, 0.35, LIGHT, 2.8);
  for (const s of [-1, 1]) parapet(out, detail, [0.4 + s * 6.2, 77], [0.4 + s * 9.8, 77], 26.1, { pots: 1.6, step: 1.8 });
  // The middle portal, two storeys of columns and saints round a white relief.
  wall(out, detail, 'stone', f, -6.2, 6.2, -1.2, 21.1, 0.5, WALL, [[0, 3.5, -0.2, 8, { arch: true, slot: 'wood', fill: DOOR, d: 0.9 }], ...(detail === 3 ? [-3.95, 3.95].map((a) => [a, 1.3, 3.4, 6.8, { arch: true, fill: DEEP, slot: 'stone', d: 0.45 }]) : [])]);
  const C = [-5.5, -2.65, 2.65, 5.5];
  if (detail > 1) surround(out, f, 0, 3.5, -0.2, 8, 0.5, 0.4, 0.24, LIGHT, pick(detail, 0, 0, 4, 8));
  for (const a of C) {
    if (detail > 1) box(out, 'stone', f, [a - 0.55, -1.2, 0.4], [a + 0.55, 2.3, 1.6], WHITE, { back: false });
    column(out, detail, f, a, 1, 2.3, 8.7, 0.42);
    column(out, detail, f, a, 0.95, 14, 19.7, 0.36, detail > 1 ? WHITE : LIGHT);
    if (detail > 1) box(out, 'stone', f, [a - 0.5, 11.9, 0.4], [a + 0.5, 14, 1.45], WHITE, { back: false });
  }
  cornice(out, detail, f, -6.3, 6.3, 8.7, 9.8, 10.5, 0.5, 0.95, 1.35);
  if (detail > 1) {
    box(out, 'stone', f, [-6.2, 10.4, 0.3], [6.2, 11.8, 0.85], WALL, { back: false });
    box(out, 'stone', f, [-1.9, 12.2, 0.4], [1.9, 13.8, 0.7], WHITE, { back: false, bottom: true });
    for (const s of [-1, 1]) {
      statue(out, detail, f, s * 3.95, 3.5, detail === 3 ? 0.5 : 0.8, 2.6, WHITE);
      statue(out, detail, f, s * 3.95, 14.5, 0.85, 3, WHITE);
    }
  }
  relief(out, detail, f, 0, 3.2, 14.6, 19, 0.52);
  cornice(out, detail, f, -6.2, 6.2, 19.7, 20.7, 21.4, 0.5, 0.9, 1.3);
  // Attic under a segmental pediment, with the eagle in a round frame.
  const top = Array.from({ length: 9 }, (_, i) => { const u = 1 - i / 4; return [6.1 * u, 24.7 + 3.2 * (1 - u * u)]; }).filter((_, i) => detail > 1 || i % 2 === 0);
  slab(out, 'stone', f, [[-6.1, 21.3], [6.1, 21.3], ...top], -2.6, 0.45, WALL, { edge: LIGHT });
  if (detail > 1) {
    for (let i = 0; i + 1 < top.length; i++) {
      const [p, q] = [top[i], top[i + 1]],
        at = (v, d, b) => [v[0] * (1 + d * 0.03), v[1] + d * 0.4, b];
      patch(out, 'stone', f, at(q, -1, 1.05), at(p, -1, 1.05), at(p, 1, 1.05), at(q, 1, 1.05), LIGHT);
      patch(out, 'stone', f, at(q, 1, 1.05), at(p, 1, 1.05), at(p, 1, -0.4), at(q, 1, -0.4), LIGHT);
      patch(out, 'stone', f, at(p, -1, 1.05), at(q, -1, 1.05), at(q, -1, 0.4), at(p, -1, 0.4), WORN);
    }
    for (const a of [-5.3, -3.4, 3.4, 5.3]) box(out, 'stone', f, [a - 0.35, 21.5, 0.3], [a + 0.35, 24.4 + (Math.abs(a) < 4 ? 0.9 : 0), 0.8], WHITE, { back: false });
    disc(out, detail, 'stone', f, 10, 0, 24.2, detail === 3 ? [[1.05, 0.75], [1, 1.35], [0.4, 1.5]] : [[0.7, 1.45]], LIGHT);
    disc(out, detail, 'dark', f, 8, 0, 24.2, detail === 3 ? [[1.16, 1.12], [0.95, 1.12]] : [[0.85, 1.12]], GOLD);
    disc(out, detail, 'stone', f, 8, 0, 24.2, detail === 3 ? [[1.28, 0.92], [1.1, 0.92]] : [[0.98, 0.92]], LIGHT);
  }
  // Clock tower, Faith, Hope and Charity, and the flagstaff.
  box(out, 'stone', f, [-2.65, 26, -4.6], [2.65, 33.1, -0.1], WALL);
  if (detail > 1) for (const s of [-1, 1]) {
    box(out, 'stone', f, [s * 2.25 - 0.4, 27.4, -0.2], [s * 2.25 + 0.4, 32.6, 0.12], LIGHT, { back: false, top: false });
    skin(out, 'stone', f, [ring(6, s * 3.5, 26.6, -0.9, 1, 0.5), ring(6, s * 3.1, 28, -0.9, 0.6, 0.45), ring(6, s * 2.8, 29.4, -0.9, 0.35, 0.4)], WALL);
    for (const a of [4.4, 5.5]) urn(out, detail, f, s * a, 26.3 + (6 - a) * 0.5, -0.4, 2.2, WALL);
  }
  ledge(out, f, -3, 3, 32.6, 33.4, -0.2, 0.55, LIGHT, 4.8);
  disc(out, detail, 'dark', f, 16, 0, 30, [[0.12, 1.5], [-0.3, 1.5]], detail > 1 ? DEEP : OCHRE);
  if (detail > 1) disc(out, detail, 'dark', f, 16, 0, 30, [[0.24, 0.92], [0, 0.92]], OCHRE);
  if (detail === 3) for (const [a, b] of [[-0.55, 0.42], [-0.35, -0.6]]) slab(out, 'dark', f, a < -0.4 ? [[-0.1, 30.1], [0.05, 29.95], [a, 30 + b + 0.1], [a - 0.05, 30 + b]] : [[0.08, 30.05], [-0.08, 30.05], [a - 0.04, 30 + b * 1.4], [a + 0.08, 30 + b * 1.4]], 0.2, 0.32, DARK, { back: false });
  box(out, 'stone', f, [-2.2, 33.3, -4], [2.2, 35, -0.6], LIGHT);
  if (detail > 1) {
    box(out, 'stone', f, [-1, 34.9, -3.2], [1, 36.4, -1.3], LIGHT);
    statue(out, detail, f, 0, 36.3, -2.2, 3.4, LIGHT);
    for (const s of [-1, 1]) statue(out, detail, f, s * 1.65, 35, -1.6, 3, LIGHT);
    turned(out, 'dark', f, 5, -0.7, -3.4, [[34.9, 0.15], [53.4, 0.11]], DARK);
  }
}

// ---------------------------------------------------------------------------------- the body of the church

// Lines across the church where the piers stand and the arches spring.
const BAYS = [[22.2, 31], [31, 41.5], [41.5, 52], [52, 61], [61, 68.4], [3.8, -5], [-5, -15.3], [-15.3, -26], [-26, -37.6]];
const PIERS = [31, 41.5, 52, 61, -5, -15.3, -26];

function sides(out, detail) {
  for (const s of [-1, 1]) {
    const w = (x) => frame(x, 0, 0, [s, 0]), // a runs towards -z on the right side, +z on the left
      A = (z) => -s * z;
    const run = (x, z0, z1, y0, y1, color, opens = []) => { const [p, q] = [A(z0), A(z1)].sort((m, n) => m - n); wall(out, detail, 'stone', w(x), p, q, y0, y1, 0, color, opens); };
    const [chapel, aisle, nave] = s < 0 ? [28.2, 18.3, 9.2] : [28.9, 19.1, 9.9];
    const X = (x) => s * x;
    // Chapels: plain walls with one square window to each bay.
    const lit = BAYS.filter(([p, q]) => p !== -26 && (s < 0 ? p > 20 : p < 20 || q < 34));
    for (const [z0, z1] of [[22, 68], [4, -41]]) {
      const own = lit.filter(([p]) => p > 20 === z0 > 20);
      run(X(chapel), z0, z0 > 20 ? 68.7 : -30, -1.2, 13.4, WALL, own.map(([p, q]) => [A((p + q) / 2), 1.5, 7.6, 9.8]));
      if (detail > 1) for (const [p, q] of own) surround(out, w(X(chapel)), A((p + q) / 2), 1.5, 7.6, 9.8, 0, 0.32, 0.15, LIGHT);
      const [p, q] = [A(z0), A(z1)].sort((m, n) => m - n);
      ledge(out, w(X(chapel)), p, q, 13.3, 14, 0, 0.45, LIGHT, 0.9);
      if (detail > 1) box(out, 'stone', w(X(chapel)), [p, -1.2, -0.2], [q, 1.3, 0.2], WORN, { back: false });
      // The outer balustrade.
      parapet(out, detail, [X(chapel - 0.25), z0], [X(chapel - 0.25), z1], 14, { pots: 1.4, step: 9.5 });
      // Aisles: a second wall set back over the chapels, and the nave wall over that.
      const inner = BAYS.filter(([m]) => m > 20 === z0 > 20);
      const zA = z0 > 20 ? z1 : -37.6,
        [pA, qA] = [A(z0), A(zA)].sort((m, n) => m - n);
      run(X(aisle), z0, z0 > 20 ? 68.7 : zA, 12.5, 19.1, WALL, inner.map(([m, n]) => [A((m + n) / 2), 1.5, 15.4, 17.6]));
      ledge(out, w(X(aisle)), pA, qA, 19, 19.6, 0, 0.4, LIGHT, 0.9);
      parapet(out, detail, [X(aisle - 0.2), z0], [X(aisle - 0.2), zA], 19.6, { pots: 1.4, step: 9.5 });
      run(X(nave), z0, z0 > 20 ? 76 : z1, 18, 25.1, WALL);
      ledge(out, w(X(nave)), z0 > 20 ? Math.min(A(z0), A(76)) : p, z0 > 20 ? Math.max(A(z0), A(76)) : q, 25, 25.6, 0, 0.4, LIGHT, 0.9);
      parapet(out, detail, [X(nave - 0.2), z0], [X(nave - 0.2), z0 > 20 ? 74 : z1], 25.6, { pots: 1.4, step: 9.5 });
      for (const [m, n] of inner) {
        // A white half-moon with a window lights each bay of the nave.
        const a = A((m + n) / 2),
          g = w(X(nave)),
          r = Math.min(3.3, Math.abs(m - n) / 2 - 1.1);
        if (m === -26 && detail > 1) {
          for (const [q, h, c, slot] of [[2.4, 0.14, WHITE, 'stone'], [1.45, 0.26, DARK, 'dark']]) disc(out, detail, slot, g, 14, a, 22, [[h, q], [0, q]], c);
          continue;
        }
        if (detail > 1) {
          const P = arc(pick(detail, 0, 0, 4, 8), a, 20.6, r);
          for (let i = 1; i + 1 < P.length; i++) tri(out, 'stone', g.p(...P[0], 0.1), g.p(...P[i + 1], 0.1), g.p(...P[i], 0.1), WHITE);
        }
        flat(out, 'dark', g, a - 0.95, a + 0.95, 20.8, 22.9, 0.2, DARK);
      }
    }
    { const g = frame(X((nave + aisle) / 2), -37.6, 0, [0, -1]), h = (aisle - nave) / 2; flat(out, 'stone', g, -h, h, 12.5, 19.4, 0, RUBBLE); }
    // Roof bays, and the arches that cross them.
    BAYS.forEach(([p, q], i) => {
      const [z0, z1] = [Math.min(p, q), Math.max(p, q)],
        [x0, x1] = [X(nave - 0.1), X(aisle - 0.05)].sort((m, n) => m - n),
        [u0, u1] = [X(aisle - 0.1), X(chapel - 0.05)].sort((m, n) => m - n);
      pillow(out, detail, x0, x1, z0, z1, 18.9, 1.7, BRICK[(i + (s > 0 ? 1 : 0)) % 4]);
      pillow(out, detail, u0, u1, z0, z1, 13.2, 1.3, BRICK[(i * 3 + (s > 0 ? 2 : 0)) % 4]);
    });
    pillow(out, 1, ...[X(nave - 0.1), X(aisle + 0.4)].sort((m, n) => m - n), 68.4, 77, 18.9, 0, BRICK[1]);
    if (detail < 1) return;
    for (const z of PIERS) {
      const g = frame(0, z);
      // Flying arch: the slope from the nave wall to the pier over the aisle wall.
      const n = pick(detail, 0, 1, 3, 6),
        T = 0.75,
        hi = (t) => mix(24.3, 20.4, t),
        lo = (t) => mix(18.9, 18.9, t) + 3.6 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)) * mix(1, 0.35, t);
      for (let i = 0; i < n; i++) {
        const [t0, t1] = [i / n, (i + 1) / n],
          [x0, x1] = [mix(nave - 0.1, aisle, t0), mix(nave - 0.1, aisle, t1)];
        const V = [[X(x0), lo(t0)], [X(x1), lo(t1)], [X(x1), hi(t1)], [X(x0), hi(t0)]],
          P = s > 0 ? V : [V[1], V[0], V[3], V[2]];
        patch(out, 'stone', g, ...P.map(([a, y]) => [a, y, T]), RUBBLE);
        patch(out, 'stone', g, ...[P[1], P[0], P[3], P[2]].map(([a, y]) => [a, y, -T]), RUBBLE);
        patch(out, 'stone', g, [P[3][0], P[3][1], T], [P[2][0], P[2][1], T], [P[2][0], P[2][1], -T], [P[3][0], P[3][1], -T], LIGHT);
        if (n > 1) patch(out, 'stone', g, [P[0][0], P[0][1], -T], [P[1][0], P[1][1], -T], [P[1][0], P[1][1], T], [P[0][0], P[0][1], T], WORN);
      }
      if (detail < 2) continue;
      for (const [x, y0, y1] of [[aisle - 0.4, 18.8, 21.3], [nave, 24, 26.9]].slice(0, detail - 1)) box(out, 'stone', g, [X(x) - 0.8, y0, -0.95], [X(x) + 0.8, y1, 0.95], WALL);
      if (detail < 3 || (z < 0 && s < 0 && z < -20)) continue;
      // The lower step of each pier over the chapels.
      const e = [[X(aisle - 0.2), 13], [X(aisle + 4.4), 13], [X(aisle + 4.4), 14.6], [X(aisle - 0.2), 17.9]];
      slab(out, 'stone', g, s > 0 ? e : [e[1], e[0], e[3], e[2]], -0.65, 0.65, WALL);
      void 0;
    }
  }
  // The long roof of the nave.
  const V = frame(0.35, 0);
  barrel(out, detail, V, 9.1, 25, 2.1, 21.5, 76.8, detail > 1 ? [BRICK[1], BRICK[0], BRICK[2], ORANGE, ORANGE] : [BRICK[2]], ['stone', WALL]);
  barrel(out, detail, V, 9.1, 25, 2.1, -41.2, 4.5, detail > 1 ? [ORANGE, BRICK[2], BRICK[0], BRICK[3]] : [BRICK[0]], ['stone', WALL]);
}

function transept(out, detail) {
  for (const s of [-1, 1]) {
    const x = s < 0 ? -28.4 : 29,
      f = frame(x, 13, 0, [s, 0]);
    // Side walls over the roofs of aisles and chapels, with a round window.
    for (const [z, d] of [[21.9, 1], [4.1, -1]]) {
      const g = frame(0, z, 0, [0, d]),
        [p, q] = [d * s * 9, d * Math.abs(x) * s].sort((m, n) => m - n);
      flat(out, 'stone', g, p, q, 12.5, 25.1, 0, WALL);
      ledge(out, g, p, q, 25, 25.6, 0, 0.4, LIGHT, 0.9);
      if (detail > 1) parapet(out, detail, [s * 9.6, z - d * 0.2], [x - s * 0.6, z - d * 0.2], 25.6, { pots: 1.4, step: 9 });
      const c = d * s * 23.6;
      if (detail > 1) {
        disc(out, detail, 'stone', g, 12, c, 21.4, [[0.18, 1.35], [-0.1, 1.5]], LIGHT);
        disc(out, detail, 'dark', g, 12, c, 21.4, [[0.27, 0.9], [0, 0.9]], DARK);
        flat(out, 'dark', g, c - 0.7, c + 0.7, 16, 18, 0.12, DARK);
      }
    }
    barrel(out, detail, frame(0.3, 13, 0, [s, 0]), 8.5, 25, 2.1, 7.5, Math.abs(x) - 0.6, detail > 1 ? [BRICK[1], BRICK[2]] : [BRICK[0]], ['stone', WORN]);
    // The front: a tall gable between buttresses, with shoulders curving down to the chapels.
    const gable = detail > 1 ? [[2.9, 25.7], [2.4, 26.9], [1.3, 27.5], [0, 27.7]] : [[2.9, 25.7], [1.9, 27.3]],
      over = gable.concat(flip(gable).slice(detail > 1 ? 1 : 0)),
      crown = [[9.6, 25.2], ...(detail === 3 ? [[5.6, 25.2], [4.2, 25.4], [3.4, 25.9]] : [[4.6, 25.2]]), ...over, ...(detail === 3 ? [[-3.4, 25.9], [-4.2, 25.4], [-5.6, 25.2]] : [[-4.6, 25.2]]), [-9.6, 25.2]];
    wall(out, detail, 'stone', f, -9.6, 9.6, -1.2, 12, 0, WALL, [[0, 3, -0.2, 6.8, { arch: true, slot: 'wood', fill: DOOR, d: 0.8 }]]);
    rise(out, 'stone', f, crown, 12, -1.2, 0, WALL);
    for (const e of [-1, 1]) patch(out, 'stone', f, ...(e > 0 ? [[9.6, -1.2, 0], [9.6, -1.2, -0.5], [9.6, 12, -0.5], [9.6, 12, 0]] : [[-9.6, -1.2, -0.5], [-9.6, -1.2, 0], [-9.6, 12, 0], [-9.6, 12, -0.5]]), WALL);
    if (detail > 1) for (const e of [-1, 1]) {
      const Q = [[12.6, 14.6], [11.4, 15.6], [10.6, 17.4], [10.3, 19.8], [9.5, 19.8]];
      rise(out, 'stone', f, e > 0 ? Q : flip(Q), 12, -1.4, -0.1, WORN);
    }
    if (detail > 1) crossOn(out, detail, f, 0, 27.6, -0.6, 1.7);
    for (const e of [-1, 1]) {
      // Buttresses in two steps, a narrow pier behind each.
      box(out, 'stone', f, [e * 6.9 - 0.95, -1.2, -0.06], [e * 6.9 + 0.95, 16.6, 1.9], LIGHT, { back: false });
      if (detail > 1) ledge(out, f, e * 6.9 - 1.15, e * 6.9 + 1.15, 16.5, 17, 1.7, 0.4, LIGHT, 2);
      box(out, 'stone', f, [e * 6.9 - 0.8, 16.9, -0.5], [e * 6.9 + 0.8, 25.6, 1.35], LIGHT);
      urn(out, detail, f, e * 6.9, 25.6, 0.4, 1.7);
      if (detail > 1) {
        ledge(out, f, e * 8.75 - 1, e * 8.75 + 1, 19.8, 20.3, 0, 0.35, LIGHT, 1.4);
        ledge(out, f, e * 8.75 - 0.95, e * 8.75 + 1, 24.8, 25.4, 0, 0.35, LIGHT, 1.4);
        urn(out, detail, f, e * 8.9, 25.4, -0.5, 1.5);
      }
    }
    if (detail === 1) {
      ledge(out, f, -5.2, 5.2, 8.6, 9.9, 0, 0.9);
      ledge(out, f, -5, 5, 17, 18, 0, 0.8);
      flat(out, 'dark', f, -1, 1, 12.3, 14.9, 0.15, DARK);
      flat(out, 'dark', f, -1.2, 1.2, 19.6, 21.2, 0.15, DARK);
      continue;
    }
    surround(out, f, 0, 3, -0.2, 6.8, 0, 0.42, 0.22, LIGHT, pick(detail, 0, 0, 4, 8));
    for (const a of [-4.2, -2.55, 2.55, 4.2]) {
      box(out, 'stone', f, [a - 0.5, -1.2, -0.1], [a + 0.5, 2, 1.05], LIGHT, { back: false });
      column(out, detail, f, a, 0.5, 2, 8.6, 0.36);
      column(out, detail, f, a, 0.4, 11.4, 16.8, 0.27);
    }
    cornice(out, detail, f, -4.8, 4.8, 8.6, 9.5, 10.1, 0, 0.9, 1.25);
    box(out, 'stone', f, [-4.7, 10, -0.1], [4.7, 11.4, 0.8], WALL, { back: false });
    box(out, 'dark', f, [-1.05, 12.3, -0.1], [1.05, 14.9, 0.12], DARK, { back: false });
    surround(out, f, 0, 2.1, 12.3, 14.9, 0, 0.45, 0.3, LIGHT);
    cornice(out, detail, f, -4.7, 4.7, 16.8, 17.45, 17.9, 0, 0.8, 1.1);
    disc(out, detail, 'stone', f, 12, 0, 20.4, [[0.3, 1.1 + 0.3 * (detail === 2)], [-0.1, 1.5]], LIGHT, 1.25, 0.95);
    disc(out, detail, 'dark', f, 12, 0, 20.4, [[0.42, 0.95], [0, 0.95]], DARK, 1.25, 0.95);
    ledge(out, f, -5.4, 5.4, 22.7, 23.2, 0, 0.5);
    for (const e of [-1, 1]) {
      box(out, 'dark', f, [e * 3.38 - 0.4, 12.4, -0.1], [e * 3.38 + 0.4, 14.3, 0.12], DARK, { back: false });
      statue(out, detail, f, e * 3.4, 3.2, 0.45, 2.5, WHITE);
      statue(out, detail, f, e * 3.3, 19.1, 0.5, 2.3, WHITE);
      if (detail === 3) box(out, 'stone', f, [e * 3.3 - 0.5, 18.3, -0.1], [e * 3.3 + 0.5, 19.1, 0.9], LIGHT, { back: false, bottom: true });
    }
  }
}

/** The dome over the crossing: an octagonal drum, sixteen stripes of pale stone and tile, a tall lantern. */
function dome(out, detail) {
  const f = frame(0.35, 13),
    O = (y, r) => eight(CORNERS, y, r);
  patch(out, 'roof', WORLD, [-9.2, 24.8, 22], [9.9, 24.8, 22], [9.9, 24.8, 4], [-9.2, 24.8, 4], BRICK[0]);
  skin(out, 'stone', f, [O(24.5, 8.75), O(28.4, 8.75)], WALL);
  skin(out, 'stone', f, [O(28.3, 9.05), O(28.9, 9.05)], LIGHT, { first: true });
  skin(out, 'stone', f, [O(28.8, 8), O(36.6, 8)], WALL);
  for (let i = 0; i < 8; i++) {
    const t = (i * Math.PI) / 4,
      s = frame(0.35, 13, 0, [Math.sin(t), Math.cos(t)]);
    if (detail === 1) { flat(out, 'dark', s, -0.95, 0.95, 30.2, 34.8, 8.14, DARK); continue; }
    box(out, 'dark', s, [-0.85, 30.3, 7.9], [0.85, 34.6, 8.1], DARK, { back: false });
    surround(out, s, 0, 1.7, 30.3, 34.6, 8, 0.38, 0.28, LIGHT);
    for (const a of [-2.45, 2.45]) {
      if (detail === 3) box(out, 'stone', s, [a - 0.5, 28.85, 7.9], [a + 0.5, 30.2, 8.75], WALL, { back: false });
      column(out, detail, s, a, 8.3, detail === 3 ? 30.2 : 28.8, 35.9, detail === 3 ? 0.33 : 0.42);
    }
    if (detail === 3) slab(out, 'stone', s, [[-1.5, 35], [1.5, 35], [0, 35.9]], 7.9, 8.45, LIGHT, { back: false });
    // Pots stand on the corners of the cornice, a scrolled light in the middle of each face.
    const c = frame(0.35, 13, 0, [Math.sin(t + Math.PI / 8), Math.cos(t + Math.PI / 8)]);
    urn(out, detail, c, 0, 37.5, 8.9, 1.7);
    slab(out, 'stone', s, detail === 3 ? [[-1, 37.5], [1, 37.5], [0.8, 38.6], [0, 39.3], [-0.8, 38.6]] : [[-1.1, 37.5], [1.1, 37.5], [0, 39.3]], 7.4, 8.5, LIGHT, { back: detail === 3 });
  }
  skin(out, 'stone', f, [O(35.9, 8.65), O(36.7, 8.75)], WALL, { first: true });
  skin(out, 'stone', f, [O(36.65, 9.2), O(37.5, 9.35)], LIGHT, { first: true });
  // Each side of the shell between two ribs: pale stone with two bands of grey tile.
  const strip = detail === 3 ? [[-3.2, RIB], [3.2, SHELL], [8, TILE], [16, SHELL], [29, TILE], [37, SHELL]] : detail === 2 ? [[-4, RIB], [4, SHELL]] : [[0, SHELL]];
  const angles = CORNERS.flatMap((c) => strip.map(([d]) => c + d)),
    tints = CORNERS.flatMap(() => strip.map(([, c]) => c));
  const rows = [[37.4, 8], [39.3, 7.75], [41.2, 6.95], [42.9, 5.65], [44.2, 4.1], [45, 2.7]].filter((_, i) => detail > 1 || i % 2 === 0 || i === 5);
  skin(out, 'stone', f, rows.map(([y, r]) => eight(angles, y, r)), tints);
  // Lantern.
  const n = pick(detail, 0, 6, 8, 16);
  turned(out, 'stone', f, n, 0, 0, [[44.7, 3], [45.4, 3.1], [45.5, 2.75], [46.4, 2.75]], LIGHT);
  turned(out, detail > 1 ? 'dark' : 'stone', f, n, 0, 0, [[46.3, detail > 1 ? 1.25 : 1.75], [52.8, detail > 1 ? 1.2 : 1.6]], detail > 1 ? DARK : WALL);
  if (detail > 1) for (let i = 0; i < 8; i++) { const t = ((i + 0.5) * Math.PI) / 4; column(out, detail, frame(0.35, 13, 0, [Math.sin(t), Math.cos(t)]), 0, 1.5, 46.3, 52.8, 0.3); }
  turned(out, 'stone', f, n, 0, 0, [[52.6, 1.9], [53, 2.15], [53.4, 2.15]], LIGHT, { first: true });
  turned(out, 'stone', f, n, 0, 0, [[53.3, 1.75], [54.3, 1.5], [55.1, 0.8], [55.5, 0.25]], detail === 3 ? [SHELL, TILE] : SHELL);
  turned(out, 'stone', f, pick(detail, 0, 4, 6, 8), 0, 0, [[55.3, 0.2], [56, 0.55], [56.6, 0.3], [57.6, 0.12]], WORN);
}

/** The apse of the Chapel of the Kings, the north doors either side of it, and the corner towers of the chapels. */
function north(out, detail) {
  const ring8 = [[-9.3, -40.5], [-5, -46.6], [5.4, -46.6], [10, -40.5]];
  for (let i = 0; i < 3; i++) {
    const [p, q] = [ring8[i + 1], ring8[i]], // seen from outside, left to right
      L = Math.hypot(q[0] - p[0], q[1] - p[1]),
      f = frame((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0, [q[1] - p[1] === 0 ? 0 : (i === 0 ? -1 : 1) * Math.abs(q[1] - p[1]), -Math.abs(q[0] - p[0])]);
    flat(out, 'stone', f, -L / 2, L / 2, -1.2, 24.6, 0, WALL);
    ledge(out, f, -L / 2 - 0.2, L / 2 + 0.2, 24.5, 25.1, 0, 0.4, LIGHT, 0.9);
    if (detail > 1) ledge(out, f, -L / 2, L / 2, 16.5, 17, 0, 0.35);
    parapet(out, detail, p, q, 25.1, { pots: 0, step: 5 });
    if (i === 1) {
      // The blind red field with a saint in his niche.
      flat(out, 'red', f, -3.1, 3.1, 4.2, 15.6, 0.12, TEZONTLE);
      if (detail > 1) {
        box(out, 'stone', f, [-1.1, 3, -0.1], [1.1, 9.4, 0.5], LIGHT, { back: false });
        slab(out, 'stone', f, [[-1.4, 9.3], [1.4, 9.3], [0.8, 10.2], [0, 10.8], [-0.8, 10.2]], 0, 0.7, LIGHT, { back: false });
        flat(out, 'stone', f, -0.6, 0.6, 4.6, 8.2, 0.58, DEEP);
        statue(out, detail, f, 0, 4.7, 0.62, 2.6, WHITE);
      }
    }
  }
  for (const [x, z, d] of [[-5.1, -46.8, [-0.42, -0.9]], [5.5, -46.8, [0.42, -0.9]]]) {
    const f = frame(x, z, 0, d);
    box(out, 'stone', f, [-1, -1.2, -1], [1, 16.6, 1.5], LIGHT);
    box(out, 'stone', f, [-0.9, 16.5, -1], [0.9, 26.3, 0.9], LIGHT);
    urn(out, detail, f, 0, 26.2, -0.1, 1.6);
  }
  const roof = [[-9.3, 25, -40.8], [10, 25, -40.8], [5.2, 25, -46.2], [-4.8, 25, -46.2]];
  for (const [a, b] of [[1, 2], [2, 3], [3, 0]]) tri(out, 'roof', ...[roof[a], roof[b], [0.35, 26.6, -41.25]].map((p) => WORLD.p(...p)), ORANGE);
  for (const s of [-1, 1]) {
    const [n, a, c] = s < 0 ? [9.3, 18.3, 28.2] : [10, 19.1, 31];
    // Doors to the two aisles, each under a pediment with a round window, and the wall swooping up to the nave.
    const m = s < 0 ? -13.8 : 14.6,
      f = frame(m, -39.2, 0, [0, -1]);
    wall(out, detail, 'stone', f, -4.8, 4.8, -1.2, 13.4, 0, WORN, [[0, 2.8, -0.2, 6, { arch: true, slot: 'wood', fill: DOOR, d: 0.7 }]]);
    if (detail > 1) {
      surround(out, f, 0, 2.8, -0.2, 6, 0, 0.4, 0.2, LIGHT, pick(detail, 0, 0, 4, 8));
      ledge(out, f, -3.4, 3.4, 7, 7.7, 0, 0.6);
      ledge(out, f, -3.4, 3.4, 11.4, 12, 0, 0.6);
      for (const e of [-1, 1]) for (const [q0, q1] of [[-1.2, 7], [7.6, 11.4]]) box(out, 'stone', f, [e * 2.8 - 0.4, q0, -0.1], [e * 2.8 + 0.4, q1, 0.4], LIGHT, { back: false });
      disc(out, detail, 'stone', f, 12, 0, 9.6, detail === 3 ? [[0.25, 0.8], [0.2, 1.15], [-0.1, 1.2]] : [[0.2, 1.2]], LIGHT);
      disc(out, detail, 'dark', f, 8, 0, 9.6, [[0.33, 0.75], [0, 0.75]], DARK);
      slab(out, 'stone', f, [[-3.4, 11.9], [3.4, 11.9], [0, 13.6]], -0.2, 0.55, LIGHT);
    }
    // The return of the nave wall between the door and the apse.
    { const w = frame(s * (n - 0.05), -40, 0, [s, 0]); flat(out, 'stone', w, -1.05, 1.05, -1.2, 18.2, 0, WALL); }
    const sweep = [[a + 1.6, 15], [a - 1, 15.8], [a - 3.4, 17.4], [a - 5.4, 19.8], [n + 1.4, 22.6], [n - 0.3, 23]],
      g = frame(0, -38.6, 0, [0, -1]); // a runs towards -x here
    rise(out, 'stone', g, s < 0 ? sweep : flip(sweep), 12.5, -0.7, 0.7, RUBBLE, { edge: LIGHT });
    // The end of the chapels, with a pier set across its corner on the east.
    const [x0, x1] = s < 0 ? [-c, -a + 0.1] : [a - 0.1, c - 0.6];
    box(out, 'stone', WORLD, [x0, -1.2, -41], [x1, 13.4, -26], WALL);
    box(out, 'stone', WORLD, [x0 - 0.3, 13.3, -41.3], [x1 + 0.3, 14, -25.8], LIGHT, { bottom: true });
    pillow(out, detail, x0 + 0.7, x1 - 0.7, -40.2, -26.5, 14.05, 1, BRICK[2]);
    parapet(out, detail, [x0, -40.9], [x1, -40.9], 14, { pots: 1.4, step: 6 });
    if (s > 0) {
      parapet(out, detail, [x1, -40.9], [x1, -26], 14, { pots: 1.4, step: 7 });
      if (detail > 1) {
        const e = frame(x1, -33.5, 0, [1, 0]);
        flat(out, 'dark', e, -0.75, 0.75, 7.6, 9.8, 0.13, DARK);
        surround(out, e, 0, 1.5, 7.6, 9.8, 0, 0.32, 0.18, LIGHT);
      }
      const k = frame(30.6, -41.2, 0, [1, -1]);
      box(out, 'stone', k, [-0.95, -1.2, -1.2], [0.95, 14.6, 1.5], LIGHT);
      urn(out, detail, k, 0, 14.6, 0.2, 1.8);
    }
  }
}

/** The curia and the chapel of the Souls against the north-west corner. */
function annex(out, detail) {
  const boxed = (x0, x1, z0, z1, y, color, slot) => { box(out, slot, WORLD, [x0, -1.2, z0], [x1, y, z1], color, { top: false }); patch(out, 'roof', WORLD, [x0, y - 0.6, z1], [x1, y - 0.6, z1], [x1, y - 0.6, z0], [x0, y - 0.6, z0], BRICK[3]); rim(x0, x1, z0, z1, y, slot, color); };
  const rim = (x0, x1, z0, z1, y, slot, color) => {
    const t = 0.35,
      [a0, a1, c0, c1] = [x0 + t, x1 - t, z0 + t, z1 - t];
    for (const [p, q, v, w] of [[[x0, z1], [x1, z1], [a1, c1], [a0, c1]], [[x1, z1], [x1, z0], [a1, c0], [a1, c1]], [[x1, z0], [x0, z0], [a0, c0], [a1, c0]], [[x0, z0], [x0, z1], [a0, c1], [a0, c0]]]) {
      const at = ([x, z], h) => [x, h, z];
      patch(out, slot, WORLD, at(p, y), at(q, y), at(v, y), at(w, y), color);
      patch(out, slot, WORLD, at(v, y - 0.8), at(w, y - 0.8), at(w, y), at(v, y), color);
    }
  };
  boxed(-47.6, -28, -43.2, -2.7, 9.6, WALL, 'stone');
  if (detail > 1) {
    const west = frame(-47.6, -23, 0, [-1, 0]),
      south = frame(-37.8, -2.7);
    for (let i = 0; i < 6; i++) for (const y of [1.6, 5.6]) {
      const a = -16.5 + i * 6.6;
      box(out, 'dark', west, [a - 0.65, y, -0.1], [a + 0.65, y + 2.3, 0.1], DARK, { back: false });
      if (detail === 3) surround(out, west, a, 1.3, y, y + 2.3, 0, 0.28, 0.2, LIGHT);
    }
    for (const a of [-6, 0, 6]) for (const y of [1.2, 5.6]) {
      box(out, 'dark', south, [a - 0.65, y, -0.1], [a + 0.65, y + 2.3, 0.1], DARK, { back: false });
      if (detail === 3) surround(out, south, a, 1.3, y, y + 2.3, 0, 0.28, 0.2, LIGHT);
    }
    ledge(out, west, -20, 20.2, 8.4, 8.8, 0, 0.3);
    ledge(out, south, -9.8, 9.8, 8.4, 8.8, 0, 0.3);
  }
  // The chapel of the Souls, its small rose-coloured front turned to the apse.
  box(out, 'red', WORLD, [-47.6, -1.2, -53.6], [-18.2, 8.6, -43.1], RUBBLE, { top: false });
  const f = frame(-18, -48.35, 0, [1, 0]);
  barrel(out, detail, f, 5.35, 8.55, 1, -29.65, -0.6, detail > 1 ? [BRICK[1], BRICK[3], BRICK[1], BRICK[2]] : [BRICK[1]], ['red', RUBBLE]);
  const top = [[5.4, 8.6], [4.4, 9.1], [3.6, 10.2], [2, 10.7], [1.2, 11.5], [0, 11.8]];
  rise(out, 'red', f, top.concat(flip(top).slice(1)), -1.2, -0.9, 0.05, PINK, { edge: LIGHT });
  if (detail > 1) {
    box(out, 'wood', f, [-1.3, -0.2, -0.1], [1.3, 4.6, 0.14], DOOR, { back: false });
    surround(out, f, 0, 2.6, -0.2, 4.6, 0.05, 0.6, 0.3, WALL);
    ledge(out, f, -2.6, 2.6, 5.4, 6.1, 0.05, 0.6, WALL);
    for (const [a, y, r] of [[0, 8, 0.85], [-2.2, 7.2, 0.6], [2.2, 7.2, 0.6]]) {
      disc(out, detail, 'stone', f, 8, a, y, [[0.24, r * 1.2], [0, r * 1.3]], LIGHT);
      disc(out, detail, 'dark', f, 8, a, y, [[0.36, r * 0.75], [0, r * 0.75]], a ? DARK : WHITE);
    }
    for (const e of [-1, 1]) box(out, 'stone', f, [e * 5.2 - 0.45, -1.2, -0.8], [e * 5.2 + 0.45, 8.8, 0.3], WALL);
  }
}

// ---------------------------------------------------------------------------------- the Sagrario

const SX = 55.4,
  SZ = 56;

/** An estipite: the pilaster of the Mexican baroque, narrow at the foot, swelling, then stacked in blocks. */
function estipite(out, detail, f, a, b, y0, y1, w) {
  const at = (t) => mix(y0, y1, t);
  const rows = detail === 3 ? [[0, 1], [0.08, 1], [0.1, 0.5], [0.45, 1.05], [0.47, 0.6], [0.52, 0.6], [0.54, 1.1], [0.66, 1.1], [0.68, 0.6], [0.73, 0.6], [0.76, 0.95], [0.84, 0.7], [0.9, 1.15], [1, 1.25]] : [[0, 0.75], [0.46, 1.1], [0.55, 0.62], [0.7, 1.05], [1, 1.1]];
  skin(out, 'stone', f, rows.map(([t, r]) => ring(4, a, at(t), b, w * r * 0.71, w * r * 0.71)), LIGHT, { last: false });
}

/** The carved front, the same towards the square and towards the east: `f` stands at its middle. */
function carved(out, detail, f, ends = [true, true]) {
  const D = 0.9;
  // Middle: two storeys of estipites between tall piers.
  wall(out, detail, 'stone', f, -8.6, 8.6, -1.2, 21.4, D - 0.5, DEEP, [[0, 3.4, -0.2, 7.5, { arch: true, slot: 'wood', fill: DOOR, d: 0.8 }]]);
  for (const s of [-1, 1]) patch(out, 'stone', f, ...(s > 0 ? [[8.6, 7, 0.4], [8.6, 7, -0.95], [8.6, 21.4, -0.95], [8.6, 21.4, 0.4]] : [[-8.6, 7, -0.95], [-8.6, 7, 0.4], [-8.6, 21.4, 0.4], [-8.6, 21.4, -0.95]]), RUBBLE);
  patch(out, 'stone', f, [8.6, 7, -0.95], [-8.6, 7, -0.95], [-8.6, 21.4, -0.95], [8.6, 21.4, -0.95], RUBBLE);
  for (const s of [-1, 1]) {
    box(out, 'stone', f, [s * 8.3 - 0.85, -1.2, -0.8], [s * 8.3 + 0.85, 22.2, 1.5], WALL);
    if (detail > 1) ledge(out, f, s * 8.3 - 1.1, s * 8.3 + 1.1, 12.2, 12.9, 1.3, 0.5, LIGHT, 2.2);
    ledge(out, f, s * 8.3 - 1.1, s * 8.3 + 1.1, 22, 22.7, 1.3, 0.5, LIGHT, 2.4);
    if (detail > 1) box(out, 'stone', f, [s * 8.3 - 1.05, -1.2, -0.6], [s * 8.3 + 1.05, 1.6, 1.75], WORN, { back: false });
    urn(out, detail, f, s * 8.3, 22.7, 0.4, 2.9);
  }
  ledge(out, f, -7.5, 7.5, 21.3, 22.6, 0.4, 1, WALL, 1.4);
  if (detail === 1) {
    for (const a of [-6.4, -4.7, -3, 3, 4.7, 6.4]) box(out, 'stone', f, [a - 0.45, 0, 0.3], [a + 0.45, 21.4, 0.95], WALL, { back: false, top: false });
    ledge(out, f, -7.5, 7.5, 11.9, 12.9, 0.4, 0.9);
  } else {
    surround(out, f, 0, 3.4, -0.2, 7.5, 0.4, 0.55, 0.35, LIGHT, pick(detail, 0, 0, 4, 8));
    for (const s of [-1, 1]) {
      for (const [a, w] of [[6.45, 0.95], [3.15, 0.95]]) {
        box(out, 'stone', f, [s * a - 0.6, -1.2, 0.3], [s * a + 0.6, 1.9, 1.6], WALL, { back: false });
        estipite(out, detail, f, s * a, 0.95, 1.9, 11.8, w);
        estipite(out, detail, f, s * a, 0.9, 13.6, 21.3, w * 0.9);
      }
      // Niche pilasters between them, each with a saint.
      for (const [y0, y1] of [[2, 11.8], [13.6, 21.3]]) {
        box(out, 'stone', f, [s * 4.8 - 0.7, y0, 0.3], [s * 4.8 + 0.7, y1, 0.65], WALL, { back: false });
        statue(out, detail, f, s * 4.8, mix(y0, y1, 0.32), 0.8, 2.3, LIGHT);
        if (detail === 3) for (const t of [0.08, 0.2, 0.66, 0.78, 0.9]) box(out, 'stone', f, [s * 4.8 - 0.5, mix(y0, y1, t), 0.5], [s * 4.8 + 0.5, mix(y0, y1, t) + 0.45, 1], LIGHT, { back: false, bottom: true });
      }
      box(out, 'stone', f, [s * 1.62 - 0.55, 14, 0.3], [s * 1.62 + 0.55, 21.3, 0.7], WALL, { back: false });
      cornice(out, detail, f, s * 5 - 2.45, s * 5 + 2.45, 11.8, 12.5, 13, 0.4, 1.15, 1.45);
      box(out, 'stone', f, [s * 5 - 2.3, 12.9, 0.3], [s * 5 + 2.3, 13.7, 1.3], WALL, { back: false });
      if (detail === 3) for (const t of [15, 16.6, 18.2, 19.8]) box(out, 'stone', f, [s * 1.62 - 0.35, t, 0.6], [s * 1.62 + 0.35, t + 0.8, 0.95], LIGHT, { back: false, bottom: true });
    }
    // The stepped arch over the door that breaks into the storey above.
    const H = [[2.7, 9.8], [2, 9.8], [1.8, 11.6], [1.2, 12.6], [0, 13.2], [-1.2, 12.6], [-1.8, 11.6], [-2, 9.8], [-2.7, 9.8]];
    rise(out, 'stone', f, H, 8.1, 0.3, 0.9, WALL, { back: false, edge: LIGHT });
    rise(out, 'stone', f, H.map(([a, y]) => [a * 0.62, 9 + (y - 8.1) * 0.62]), 9, 0.8, 1.15, LIGHT, { back: false });
    statue(out, detail, f, 0, 9.7, 1.25, 2.1, WHITE);
    statue(out, detail, f, 0, 15.4, 0.85, 3, LIGHT);
  }
  // The broken crest of the front.
  const half = detail === 2 ? [[7.4, 22.5], [6.6, 24], [5.4, 24.9], [4.4, 23.9], [3, 25.4], [1.8, 26.7], [0, 28]] : detail > 1 ? [[7.4, 22.5], [7.3, 23.5], [6.6, 23.7], [6.1, 24.7], [5.4, 24.9], [4.8, 23.9], [4, 23.9], [3.5, 25.2], [2.6, 25.6], [2.1, 26.6], [1.4, 27], [0.8, 27.8], [0, 28]] : [[7.4, 22.5], [6, 24.6], [4.4, 23.9], [2.6, 26], [0, 28]];
  rise(out, 'stone', f, half.concat(flip(half).slice(1)), 22.5, -0.6, 0.7, WORN, { edge: LIGHT });
  if (detail > 1) {
    slab(out, 'stone', f, [[-1.2, 23.2], [1.2, 23.2], [1.5, 25], [0, 26.6], [-1.5, 25]], 0.6, 1, LIGHT, { back: false });
    for (const a of [-6, -4.4, 4.4, 6]) urn(out, detail, f, a, Math.abs(a) > 5 ? 24.7 : 23.8, 0.1, 1.7);
  }
  // Red walls that fall in ogee steps to the small side doors.
  for (const s of [-1, 1]) {
    const steps = detail === 2 ? [[8.8, 19.6], [10.4, 17.8], [11.6, 15.6], [13.3, 12.6], [14.7, 9.9], [15.7, 9.2]] : detail > 1 ? [[8.8, 19.6], [10, 18.9], [10.4, 17.4], [11.4, 16.7], [11.8, 15], [12.9, 14.3], [13.3, 12.4], [14.4, 11.7], [14.9, 9.6], [15.7, 9.2]] : [[8.8, 19.6], [12, 15], [15.7, 9.2]];
    // As upright strips, since the stepped edge is no simple fan.
    for (let i = 0; i + 1 < steps.length; i++) {
      const [[a0, y0], [a1, y1]] = [steps[i], steps[i + 1]],
        q = (x0, x1, h0, h1, b, back) => { const v = [[s * x0, -1.2, b], [s * x1, -1.2, b], [s * x1, h1, b], [s * x0, h0, b]]; patch(out, 'red', f, ...((s > 0) !== !!back ? v : [v[1], v[0], v[3], v[2]]), back ? RUBBLE : TEZONTLE); };
      q(a0, a1, y0, y1, 0);
      q(a0, a1, y0, y1, -1, true);
      const v = [[s * a0, y0, 0.25], [s * a1, y1, 0.25], [s * a1, y1, -1.1], [s * a0, y0, -1.1]];
      patch(out, 'stone', f, ...(s > 0 ? v : [v[1], v[0], v[3], v[2]]), LIGHT);
      if (detail > 1) {
        const e = [[s * a0, y0 - 0.45, 0.25], [s * a1, y1 - 0.45, 0.25], [s * a1, y1, 0.25], [s * a0, y0, 0.25]];
        patch(out, 'stone', f, ...(s > 0 ? e : [e[1], e[0], e[3], e[2]]), LIGHT);
        if (i % 4 === 1 && i < 6) urn(out, detail, f, s * (a1 + 0.5), y1 - 0.2, -0.4, 1.8);
      }
    }
    if (detail > 1) {
      box(out, 'dark', f, [s * 12 - 0.75, 2.6, -0.1], [s * 12 + 0.75, 5.2, 0.1], DARK, { back: false });
      surround(out, f, s * 12, 1.5, 2.6, 5.2, 0, 0.45, 0.25, LIGHT);
      slab(out, 'stone', f, [[-1.5, 5.6], [1.5, 5.6], [1, 6.5], [0, 7], [-1, 6.5]].map(([a, y]) => [s * 12 + a, y]), -0.1, 0.35, LIGHT, { back: false });
      if (detail === 3) for (let i = 0; i < 9; i++) box(out, 'stone', f, [s * 9.35 - 0.3, 1.8 + i * 1.9, -0.1], [s * 9.35 + (i % 2 ? 0.25 : 0.45) * s + 0.3, 2.75 + i * 1.9, 0.12], WALL, { back: false, bottom: true });
    }
    // Piers either side of the small door, and its little curved gable.
    for (const a of [16.3, 23.8]) {
      if (a > 20 && !ends[s < 0 ? 0 : 1]) continue;
      box(out, 'stone', f, [s * a - 0.7, -1.2, -1.4], [s * a + 0.7, 9.2, 0.9], WALL);
      if (detail > 1) ledge(out, f, s * a - 0.9, s * a + 0.9, 9.1, 9.7, 0.8, 0.35, LIGHT, 2.3);
      urn(out, detail, f, s * a, 9.7, -0.2, 2.1);
    }
    const g = pick(detail, [], [[3.2, 8.8], [1.6, 10.8], [0, 13]], [[3.2, 8.8], [1.9, 10.4], [0.9, 12], [0, 13.1]], [[3.2, 8.8], [2.2, 9.2], [1.9, 10.6], [1.1, 11.2], [0.8, 12.4], [0, 13.1]]),
      h = g.concat(flip(g).slice(1)).map(([a, y]) => [s * 20.05 + a, y]);
    wall(out, detail, 'red', f, s * 20.05 - 3.2, s * 20.05 + 3.2, -1.2, 8.8, 0, TEZONTLE, [[s * 20.05, 2, -0.2, 5, { arch: true, slot: 'wood', fill: DOOR, d: 0.6 }]]);
    rise(out, 'red', f, h, 8.8, -1, 0, TEZONTLE, { edge: LIGHT });
    if (detail > 1) {
      surround(out, f, s * 20.05, 2, -0.2, 5, 0, 0.5, 0.3, LIGHT, pick(detail, 0, 0, 4, 8));
      for (const e of [-2.2, 2.2]) box(out, 'stone', f, [s * 20.05 + e - 0.4, -1.2, -0.1], [s * 20.05 + e + 0.4, 6.4, 0.45], WALL, { back: false });
      ledge(out, f, s * 20.05 - 2.8, s * 20.05 + 2.8, 6.3, 7, 0, 0.65, LIGHT);
      slab(out, 'stone', f, [[-1.7, 7], [1.7, 7], [1.2, 9.6], [0.7, 10.6], [0, 11.8], [-0.7, 10.6], [-1.2, 9.6]].map(([a, y]) => [s * 20.05 + a, y]), -0.1, 0.4, WALL, { back: false });
      disc(out, detail, 'dark', f, 8, s * 20.05, 8.2, [[0.54, 0.65], [0.2, 0.7]], DARK);
      patch(out, 'red', f, [s * 20.05 + 3.2, -1.2, -1], [s * 20.05 - 3.2, -1.2, -1], [s * 20.05 - 3.2, 8.8, -1], [s * 20.05 + 3.2, 8.8, -1], RUBBLE);
    }
  }
}

function sagrario(out, detail) {
  const south = frame(SX, 79.2),
    east = frame(79.2, SZ, 0, [1, 0]),
    back = frame(SX, 32.4, 0, [0, -1]);
  carved(out, detail, south, [true, true]);
  carved(out, detail, east, [false, true]);
  // The outer ring of low roofs, then the square of domed corners.
  patch(out, 'roof', WORLD, [29, 8, 78.9], [78.9, 8, 78.9], [78.9, 8, 32.7], [29, 8, 32.7], BRICK[1]);
  const q = [[36.2, 47.2], [63.8, 74]],
    r = [[37, 47.8], [64.2, 74.4]];
  for (const [x0, x1] of q) for (const [z0, z1] of r) {
    box(out, 'stone', WORLD, [x0, 7.8, z0], [x1, 14, z1], RUBBLE, { top: false });
    box(out, 'stone', WORLD, [x0 - 0.2, 13.4, z0 - 0.2], [x1 + 0.2, 14.05, z1 + 0.2], WALL, { bottom: true });
    pillow(out, detail, x0 + 0.5, x1 - 0.5, z0 + 0.5, z1 - 0.5, 14.1, 1.5, BRICK[(x0 > 50 ? 1 : 0) + (z0 > 50 ? 2 : 0)]);
    if (detail > 1) for (const s of [0, 1]) {
      const f = s ? frame((x0 + x1) / 2, z0 > 50 ? z1 : z0, 0, [0, z0 > 50 ? 1 : -1]) : frame(x0 > 50 ? x1 : x0, (z0 + z1) / 2, 0, [x0 > 50 ? 1 : -1, 0]);
      box(out, 'dark', f, [-0.8, 9.6, -0.1], [0.8, 11.8, 0.1], DARK, { back: false });
      surround(out, f, 0, 1.6, 9.6, 11.8, 0, 0.35, 0.22, WALL);
    }
  }
  // The arms of the cross under barrel roofs.
  const arm = (f, half, b0, b1, colors) => {
    for (const s of [-1, 1]) {
      const g = frame(...(({ p }) => { const v = p(s * half, 0, (b0 + b1) / 2); return [v[0], v[2]]; })(f), 0, (() => { const u = f.p(s, 0, 0), o = f.p(0, 0, 0); return [u[0] - o[0], u[2] - o[2]]; })()),
        L = (b1 - b0) / 2;
      flat(out, 'stone', g, -L, L, 7.8, 19.6, 0, RUBBLE);
      ledge(out, g, -L, L, 19.5, 20.1, 0, 0.35, WALL, 0.8);
      if (detail > 1) for (const e of [-0.66, 0.66]) { box(out, 'dark', g, [e * L - 0.9, 16.2, -0.1], [e * L + 0.9, 18.6, 0.1], DARK, { back: false }); surround(out, g, e * L, 1.8, 16.2, 18.6, 0, 0.35, 0.22, WALL); }
    }
    barrel(out, detail, f, half - 0.5, 19.9, 1.9, b0, b1, colors, ['red', RUBBLE]);
  };
  arm(frame(SX, SZ), 8.4, -23.4, 22.6, detail > 1 ? [BRICK[0], BRICK[3], BRICK[1], BRICK[2]] : [BRICK[0]]);
  arm(frame(SX, SZ, 0, [1, 0]), 8.4, -26.3, 23.2, detail > 1 ? [BRICK[2], BRICK[1], BRICK[3], BRICK[0]] : [BRICK[2]]);
  // The plain north end: a tall blind red gable between piers, low red walls beside it.
  const G = Array.from({ length: 9 }, (_, i) => { const t = (Math.PI * i) / 8; return [8 * Math.cos(t), 18.6 + 4.2 * Math.sin(t)]; }).filter((_, i) => detail > 1 || i % 2 === 0);
  slab(out, 'red', back, [[-8, -1.2], [8, -1.2], ...G], -1, 0.3, TEZONTLE, { edge: LIGHT });
  for (const s of [-1, 1]) {
    box(out, 'stone', back, [s * 8.6 - 0.85, -1.2, -1.2], [s * 8.6 + 0.85, 18.6, 1.1], WALL);
    urn(out, detail, back, s * 8.6, 18.6, 0, 2.4);
    const V = [[9.3, 17.6], [10.4, 16.9], [11.2, 14.4], [12.6, 13.6], [13.6, 11], [15.4, 9.6]].filter((_, i) => detail > 1 || i % 5 === 0);
    for (let i = 0; i + 1 < V.length; i++) for (const b of [0, 1]) {
      const [[a0, y0], [a1, y1]] = [V[i], V[i + 1]],
        v = [[s * a0, -1.2, b ? -1 : 0], [s * a1, -1.2, b ? -1 : 0], [s * a1, y1, b ? -1 : 0], [s * a0, y0, b ? -1 : 0]];
      patch(out, 'red', back, ...((s > 0) !== !!b ? v : [v[1], v[0], v[3], v[2]]), TEZONTLE);
      const e = [[s * a0, y0, 0.2], [s * a1, y1, 0.2], [s * a1, y1, -1.1], [s * a0, y0, -1.1]];
      if (!b) patch(out, 'stone', back, ...(s > 0 ? e : [e[1], e[0], e[3], e[2]]), LIGHT);
    }
    const [a0, a1] = s < 0 ? [-24.2, -15.4] : [15.4, 26];
    box(out, 'red', back, [a0, -1.2, -1], [a1, 9.2, 0], TEZONTLE);
    ledge(out, back, a0, a1, 9.1, 9.6, 0, 0.3, LIGHT, 1.3);
    if (detail > 1) {
      box(out, 'dark', back, [s * 19.8 - 0.7, 3, -0.1], [s * 19.8 + 0.7, 5.4, 0.1], DARK, { back: false });
      surround(out, back, s * 19.8, 1.4, 3, 5.4, 0, 0.4, 0.24, LIGHT);
    }
  }
  if (detail > 1) { box(out, 'dark', back, [-0.7, 3.2, 0.2], [0.7, 5.6, 0.4], DARK, { back: false }); surround(out, back, 0, 1.4, 3.2, 5.6, 0.3, 0.4, 0.24, LIGHT); }
  // Drum and dome of brown brick with pale crosses, ribs and a small lantern.
  const c = frame(SX, SZ),
    O = (y, h) => eight(CORNERS, y, h);
  skin(out, 'stone', c, [O(19, 7.9), O(22.2, 7.9)], RUBBLE);
  skin(out, 'stone', c, [O(22.1, 7.3), O(26.6, 7.3)], WALL);
  skin(out, 'stone', c, [O(26.4, 7.7), O(27.1, 7.9)], LIGHT, { first: true });
  for (let i = 0; i < 8; i++) {
    const t = (i * Math.PI) / 4,
      s = frame(SX, SZ, 0, [Math.sin(t), Math.cos(t)]),
      k = frame(SX, SZ, 0, [Math.sin(t + Math.PI / 8), Math.cos(t + Math.PI / 8)]);
    if (detail === 1) { flat(out, 'dark', s, -0.9, 0.9, 23, 25.8, 7.43, DARK); continue; }
    box(out, 'dark', s, [-0.9, 23, 7.2], [0.9, 25.8, 7.4], DARK, { back: false });
    surround(out, s, 0, 1.8, 23, 25.8, 7.3, 0.4, 0.25, LIGHT);
    box(out, 'stone', k, [-0.45, 22.1, 7.6], [0.45, 26.5, 8.35], LIGHT, { back: false, top: false });
    urn(out, detail, k, 0, 27, 8, 1.7);
    // A pale cross flory on each side of the dome.
    const at = (y) => { const [y0, r0, y1, r1] = y < 30 ? [28.7, 6.55, 30.2, 5.5] : [30.2, 5.5, 31.5, 3.9]; return mix(r0, r1, (y - y0) / (y1 - y0)) + 0.1; };
    for (const [a0, a1, y0, y1] of [[-0.16, 0.16, 28.8, 30.15], [-0.6, 0.6, 29.35, 29.7]]) patch(out, 'stone', s, [a0, y0, at(y0) + (a1 > 0.3 ? 0.06 : 0)], [a1, y0, at(y0) + (a1 > 0.3 ? 0.06 : 0)], [a1, y1, at(y1) + (a1 > 0.3 ? 0.06 : 0)], [a0, y1, at(y1) + (a1 > 0.3 ? 0.06 : 0)], WHITE);
  }
  const strip = detail === 2 ? [[-3, RIB], [3, BROWN]] : detail > 1 ? [[-3, RIB], [3, BROWN], [22.5, BROWN]] : [[0, BROWN]];
  const angles = CORNERS.flatMap((d) => strip.map(([e]) => d + e)),
    tints = CORNERS.flatMap(() => strip.map(([, e]) => e));
  skin(out, 'stone', c, [[27, 7.1], [28.7, 6.55], [30.2, 5.5], [31.5, 3.9], [32.3, 2.2]].filter((_, i) => detail > 1 || i % 2 === 0).map(([y, h]) => eight(angles, y, h)), tints);
  const n = pick(detail, 0, 5, 8, 8);
  turned(out, 'stone', c, n, 0, 0, [[32, 1.95], [32.7, 1.95]], LIGHT);
  turned(out, 'stone', c, n, 0, 0, [[32.6, 1.35], [35.6, 1.35]], WALL);
  if (detail > 1) for (let i = 0; i < 8; i++) { const t = (i * Math.PI) / 4; flat(out, 'dark', frame(SX, SZ, 0, [Math.sin(t), Math.cos(t)]), -0.28, 0.28, 33.1, 35, 1.32, DARK); }
  turned(out, 'stone', c, n, 0, 0, [[35.5, 1.7], [36, 1.75]], LIGHT, { first: true });
  turned(out, 'stone', c, n, 0, 0, [[35.9, 1.35], [36.6, 1], [37.1, 0.3]], detail > 1 ? [SHELL, TILE] : SHELL);
  crossOn(out, detail, c, 0, 37, 0, 2.2);
}

// ---------------------------------------------------------------------------------- levels

function build(out, detail) {
  detailNow = detail;
  for (const t of TOWERS) tower(out, detail, t);
  front(out, detail);
  sides(out, detail);
  transept(out, detail);
  dome(out, detail);
  north(out, detail);
  annex(out, detail);
  sagrario(out, detail);
}

/** From kilometres away: the two towers with their pale bells, the domes, and the stepped mass between them. */
function skyline(out) {
  const f = WORLD,
    b = (x0, x1, z0, z1, y0, y1, color, slot = 'stone', o) => box(out, slot, f, [x0, y0, z0], [x1, y1, z1], color, o);
  b(-28.2, 28.9, -41, 68.5, -1.2, 14.6, WALL, 'stone', { top: false });
  flat2(out, -28.2, 28.9, -41, 68.5, 14.6);
  b(-18.3, 19.1, -39, 77.3, 14.4, 20.6, WALL, 'stone', { top: false });
  flat2(out, -18.3, 19.1, -39, 77.3, 20.6);
  b(-18.3, 19.1, 68.3, 77.4, -1.2, 14.6, WALL, 'stone', { top: false });
  b(-9.3, 10, -46.4, 77, -1.2, 26, WALL, 'stone', { top: false });
  flat2(out, -9.3, 10, -46.4, 77, 26);
  b(-28.6, 29.2, 4, 22, -1.2, 26.2, WALL, 'stone', { top: false });
  flat2(out, -28.6, 29.2, 4, 22, 26.2);
  b(-47.6, -28, -53, -2.7, -1.2, 9.2, WALL, 'stone', { top: false });
  flat2(out, -47.6, -28, -53, -2.7, 9.2);
  b(-2.3, 3.1, 72.7, 77.2, 25, 33.4, WALL);
  for (const [x, z] of TOWERS) {
    b(x - 6.1, x + 6.1, z - 6.1, z + 6.1, -1.2, 21, WALL);
    b(x - 5.7, x + 5.7, z - 5.7, z + 5.7, 20.9, 34.3, WALL);
    b(x - 5.2, x + 5.2, z - 5.2, z + 5.2, 34.2, 46, WORN);
    const c = frame(x, z);
    for (const d of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const s = frame(x, z, 0, d); flat(out, 'dark', s, -1.05, 1.05, 23, 28, 5.95, DARK); flat(out, 'dark', s, -1.9, 1.9, 35.8, 43.4, 5.45, DARK); }
    turned(out, 'stone', c, 6, 0, 0, [[45.9, 4.6], [49.6, 4.2], [51.5, 3], [54.5, 2.8], [57.4, 0.7], [61.6, 0.2]], SHELL, { last: false });
  }
  const c = frame(0.35, 13);
  turned(out, 'stone', c, 8, 0, 0, [[25, 8.9], [37.3, 8.9]], WALL, { last: false });
  turned(out, 'stone', c, 8, 0, 0, [[37.3, 8.9], [41.5, 7], [45, 2.8]], SHELL, { last: false });
  turned(out, 'stone', c, 5, 0, 0, [[44.4, 2.9], [46.5, 2], [53.4, 1.9], [57.5, 0.2]], WALL, { last: false });
  // The Sagrario.
  b(29, 79.6, 32, 79.6, -1.2, 9.2, TEZONTLE, 'red', { top: false });
  flat2(out, 29, 79.6, 32, 79.6, 9.2);
  b(36, 74.2, 37, 74.5, 9, 14.4, RUBBLE);
  b(46.8, 64, 32.2, 79.4, 8, 21, TEZONTLE, 'red', { top: false });
  flat2(out, 46.7, 64.1, 32.1, 79.5, 21);
  b(29.4, 79.4, 47.4, 64.6, 8, 20.2, RUBBLE, 'red', { top: false });
  flat2(out, 29.3, 79.5, 47.3, 64.7, 20.2);
  b(46.8, 64, 78, 80.6, -1.2, 24.6, WALL);
  b(78, 80.6, 47.4, 64.6, -1.2, 24.6, WALL);
  const d = frame(SX, SZ);
  turned(out, 'stone', d, 8, 0, 0, [[20, 8.2], [27, 8]], WALL, { last: false });
  turned(out, 'stone', d, 8, 0, 0, [[27, 8], [30.2, 5.8], [32.4, 1.9], [37, 1]], BROWN);
}
const flat2 = (out, x0, x1, z0, z1, y) => patch(out, 'roof', WORLD, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], BRICK[0]);

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'red', 'roof', 'wood', 'dark'] });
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
