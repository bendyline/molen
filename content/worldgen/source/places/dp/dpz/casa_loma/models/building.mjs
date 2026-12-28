/**
 * Casa Loma, Toronto: the castle in rock-faced gray stone, pale cast stone and red tile that E. J. Lennox built for Sir Henry Pellatt in
 * 1911-14. The entrance side with its square battlemented tower and porch looks north to Austin Terrace; the garden side has the great
 * hall between its two tall bays, the round Norman tower at the west and the round Scottish tower with its cone at the east, a terrace on
 * a high retaining wall, and the fountain in the garden below it.
 *
 * Frame (footprint.json): the origin is the middle of the mapped building, +Z looks out over the garden (south-south-east), +X runs along
 * it to the east. Heights are those of the public lidar survey of 2023, with Y = 0 at the entrance court.
 */

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.95 },
  cast: { slot: 'trim', graph: 'stone_limestone', roughness: 0.88 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
};
const STONE = rgb('989185'),
  CAST = rgb('cdc5b5'),
  BUFF = rgb('c3b698'),
  TILE = rgb('9a5a47'),
  FLAT = rgb('7d7a73'),
  GLASS = rgb('343d42'),
  DARK = rgb('2b2825'),
  DOOR = rgb('4a3324'),
  PAVE = rgb('a9a398'),
  LAWN = rgb('64825f'),
  WATER = rgb('3f7886'),
  FOAM = rgb('dbe6ea');
const OVER = ['glass'];
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.4, steps);
  const top = head.map(([a, y]) => [u + a, spring + y]);
  return spring - low < 1e-3 ? top : [[u - half, low], ...top, [u + half, low]];
}

/** The outline filled in: glass, or a door's darkness. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** A bar standing out from a wall: its front and its two long sides. */
function rib(out, slot, F, u0, u1, y0, y1, d0, d1, color) {
  flat(out, slot, F, u0, u1, y0, y1, d1, color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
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

/** A window or door: flat- or round-headed, framed, with a sash of glazing bars and an optional cornice or pediment over it. */
function light(out, F, { u, low, half, top, round, frame = 0.24, bars = [1, 2], head, glass = GLASS, trim = PALE, bar = SASH, sill = true, d = 0.05, key }, detail) {
  const steps = [1, 2, 3, 6][detail];
  const at = (h, extra, foot = 0) => (round ? arch({ u, half: h, low: low - foot, spring: top - half, round }, steps) : [[u - h, low - foot], [u - h, top + extra], [u + h, top + extra], [u + h, low - foot]]);
  const o = at(half, 0);
  pane(out, 'glass', F, o, d, glass);
  if (detail < 2) return;
  if (frame) {
    const w = at(half + frame, frame);
    band(out, 'trim', F, o, w, d + 0.14, trim);
    if (detail === 3) {
      reveal(out, 'trim', F, w, w, 0, d + 0.14, trim);
      reveal(out, 'trim', F, o, o, d + 0.14, d, trim);
    }
  }
  if (sill) course(out, F, u - half - frame - 0.06, u + half + frame + 0.06, low - 0.24, low, d + 0.24, trim);
  const [nx, ny] = bars,
    t = detail === 3 ? 0.07 : 0.09;
  const crown = round ? top - half : top;
  for (let i = 1; i <= nx; i++) {
    const m = u - half + (2 * half * i) / (nx + 1);
    const rise = round ? Math.sqrt(Math.max(0, half * half - (m - u) * (m - u))) : 0;
    flat(out, 'trim', F, m - t / 2, m + t / 2, low, crown + rise * 0.97, d + 0.04, bar);
  }
  for (let i = 1; i <= ny; i++) {
    const y = low + ((crown - low) * i) / (ny + (round ? 0 : 1));
    flat(out, 'trim', F, u - half, u + half, y - t / 2, y + t / 2, d + 0.06, bar);
  }
  if (key) fbox(out, 'trim', F, u - 0.17, u + 0.17, top - 0.05, top + frame + 0.22, 0, d + 0.28, trim, { bottom: true });
  if (!head) return;
  const w = half + frame + 0.18,
    y = top + frame + 0.12;
  course(out, F, u - w, u + w, y, y + 0.2, 0.42, trim);
  if (head === 'pediment') gable(out, F, u, w, y + 0.2, w * 0.42, 0.42, trim);
  if (head === 'curve') {
    const p = Array.from({ length: 7 }, (_, i) => [u - w + (2 * w * i) / 6, y + 0.2 + w * 0.36 * Math.sin((i / 6) * Math.PI)]);
    for (let i = 0; i < 6; i++) {
      quad4(out, 'trim', F.P(p[i][0], y + 0.19, 0.36), F.P(p[i + 1][0], y + 0.19, 0.36), F.P(...p[i + 1], 0.36), F.P(...p[i], 0.36), trim);
      quad4(out, 'trim', F.P(...p[i], 0.36), F.P(...p[i + 1], 0.36), F.P(...p[i + 1], 0), F.P(...p[i], 0), trim);
    }
  }
}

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

/** A balustrade: a solid band from afar; plinth, rail, piers and balusters from nearby. */
function balustrade(out, F, a, b, y, Y, d, detail, { pier = 5, color = PALE, slot = 'trim', step = 0.62, thick = 0.4 } = {}) {
  if (detail < 2) return fbox(out, slot, F, a, b, y, Y, d - thick, d, color);
  const h = Y - y;
  fbox(out, slot, F, a, b, y, y + h * 0.2, d - thick, d, color);
  fbox(out, slot, F, a, b, Y - h * 0.18, Y, d - thick, d + 0.06, color, { bottom: true });
  const n = Math.max(1, Math.round((b - a) / pier));
  for (let i = 0; i <= n; i++) {
    const u = a + 0.3 + ((b - a - 0.6) * i) / n;
    fbox(out, slot, F, u - 0.3, u + 0.3, y, Y + 0.06, d - thick - 0.04, d + 0.08, color);
    if (i === n) break;
    const run = (b - a - 0.6) / n - 0.6,
      m = detail === 3 ? Math.max(1, Math.round(run / step)) : Math.max(1, Math.round(run / 1.5));
    const w = (run / m) * (detail === 3 ? 0.27 : 0.3);
    for (let k = 0; k < m; k++) {
      const c = u + 0.3 + (run * (k + 0.5)) / m;
      flat(out, slot, F, c - w, c + w, y + h * 0.18, Y - h * 0.16, d - thick * 0.3, color);
      quad4(out, slot, F.P(c + w, y + h * 0.18, d - thick * 0.7), F.P(c - w, y + h * 0.18, d - thick * 0.7), F.P(c - w, Y - h * 0.16, d - thick * 0.7), F.P(c + w, Y - h * 0.16, d - thick * 0.7), color);
      if (detail === 3) {
        quad4(out, slot, F.P(c - w, y + h * 0.18, d - thick * 0.7), F.P(c - w, y + h * 0.18, d - thick * 0.3), F.P(c - w, Y - h * 0.16, d - thick * 0.3), F.P(c - w, Y - h * 0.16, d - thick * 0.7), color);
        quad4(out, slot, F.P(c + w, y + h * 0.18, d - thick * 0.3), F.P(c + w, y + h * 0.18, d - thick * 0.7), F.P(c + w, Y - h * 0.16, d - thick * 0.7), F.P(c + w, Y - h * 0.16, d - thick * 0.3), color);
      }
    }
  }
}

/** An opening through a wall, from `low` to a level head at `top`. */
const square = (u, half, low, top) => ({ us: [u - half, u + half], lo: () => low, hi: () => top });

/**
 * A wall between depths d0 and d1 with openings right through it. `top` runs from left to right as [u, y] (two points at one u make a step),
 * `y0` is its foot.
 */
function slab(out, slot, F, y0, top, holes, d0, d1, { color, back = color, inside = color, cope = color, ends = true, rear = true }) {
  const us = [...top.map((p) => p[0]), ...holes.flatMap((h) => h.us)].sort((a, b) => a - b).filter((u, i, a) => !i || u - a[i - 1] > 1e-5);
  for (let i = 0; i + 1 < us.length; i++) {
    const a = us[i],
      b = us[i + 1],
      m = (a + b) / 2;
    const k = top.findIndex((p, j) => j + 1 < top.length && p[0] <= m && top[j + 1][0] >= m);
    const at = (u) => top[k][1] + ((top[k + 1][1] - top[k][1]) * (u - top[k][0])) / (top[k + 1][0] - top[k][0]);
    const run = holes.filter((h) => h.us[0] < m && h.us.at(-1) > m).sort((p, q) => p.lo(m) - q.lo(m));
    let lo = () => y0;
    for (const hi of [...run.map((h) => h.lo), at]) {
      quad4(out, slot, F.P(a, lo(a), d1), F.P(b, lo(b), d1), F.P(b, hi(b), d1), F.P(a, hi(a), d1), color);
      if (rear) quad4(out, slot, F.P(b, lo(b), d0), F.P(a, lo(a), d0), F.P(a, hi(a), d0), F.P(b, hi(b), d0), back);
      const h = run.find((q) => q.lo === hi);
      if (!h) break;
      lo = h.hi;
      quad4(out, slot, F.P(a, hi(a), d1), F.P(b, hi(b), d1), F.P(b, hi(b), d0), F.P(a, hi(a), d0), inside);
      quad4(out, slot, F.P(a, lo(a), d0), F.P(b, lo(b), d0), F.P(b, lo(b), d1), F.P(a, lo(a), d1), inside);
    }
    quad4(out, slot, F.P(a, at(a), d1), F.P(b, at(b), d1), F.P(b, at(b), d0), F.P(a, at(a), d0), cope);
  }
  // The upright sides of the openings, of the steps in the top and of the wall itself.
  const side = (u, y, Y, right, c) => (right ? quad4(out, slot, F.P(u, y, d1), F.P(u, y, d0), F.P(u, Y, d0), F.P(u, Y, d1), c) : quad4(out, slot, F.P(u, y, d0), F.P(u, y, d1), F.P(u, Y, d1), F.P(u, Y, d0), c));
  for (const h of holes) {
    const a = h.us[0],
      b = h.us.at(-1);
    if (h.hi(a) - h.lo(a) > 1e-3) side(a, h.lo(a), h.hi(a), true, inside);
    if (h.hi(b) - h.lo(b) > 1e-3) side(b, h.lo(b), h.hi(b), false, inside);
  }
  for (let i = 0; i + 1 < top.length; i++) if (Math.abs(top[i][0] - top[i + 1][0]) < 1e-5 && Math.abs(top[i][1] - top[i + 1][1]) > 1e-3) side(top[i][0], Math.min(top[i][1], top[i + 1][1]), Math.max(top[i][1], top[i + 1][1]), top[i][1] > top[i + 1][1], color);
  if (!ends) return;
  side(top[0][0], y0, top[0][1], false, color);
  side(top.at(-1)[0], y0, top.at(-1)[1], true, color);
}

/** A run of points [u, y] from left to right as a slab standing on height `low`, between depths d0 and d1: a shaped gable or parapet. */
function shaped(out, slot, F, points, low, d0, d1, color, coping, detail, copeSlot = 'trim') {
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, p] = points[i],
      [b, q] = points[i + 1];
    if (b - a < 1e-3) {
      const [k, y, Y] = p < q ? [1, p, q] : [-1, q, p];
      const e = k > 0 ? [d0, d1] : [d1, d0];
      quad4(out, copeSlot, F.P(a, y, e[0]), F.P(a, y, e[1]), F.P(a, Y, e[1]), F.P(a, Y, e[0]), coping);
      continue;
    }
    quad4(out, slot, F.P(a, low, d1), F.P(b, low, d1), F.P(b, q, d1), F.P(a, p, d1), color);
    quad4(out, slot, F.P(b, low, d0), F.P(a, low, d0), F.P(a, p, d0), F.P(b, q, d0), color);
    quad4(out, copeSlot, F.P(a, p, d1), F.P(b, q, d1), F.P(b, q, d0), F.P(a, p, d0), coping);
    if (detail > 1) for (const [d, s] of [[d1 + 0.05, 1], [d0 - 0.05, -1]]) {
      const v = [F.P(a, p - 0.34, d), F.P(b, q - 0.34, d), F.P(b, q, d), F.P(a, p, d)];
      quad4(out, copeSlot, ...(s > 0 ? v : v.reverse()), coping);
    }
  }
  const [a, p] = points[0],
    [b, q] = points.at(-1);
  if (p > low) quad4(out, slot, F.P(a, low, d0), F.P(a, low, d1), F.P(a, p, d1), F.P(a, p, d0), color);
  if (q > low) quad4(out, slot, F.P(b, low, d1), F.P(b, low, d0), F.P(b, q, d0), F.P(b, q, d1), color);
}

/** The four faces of a block; along each, the position is the model's own x or z (use `on` to place something there). */
const faces = ([x0, z0, x1, z1]) => ({ n: facade([0, z0], [-1, 0]), s: facade([0, z1], [1, 0]), e: facade([x1, 0], [0, -1]), w: facade([x0, 0], [0, 1]) });
const on = (side, c) => (side === 'n' || side === 'e' ? -c : c);

/** The tangent plane of a round tower at angle `a` (0 is +X, a quarter turn is +Z). */
const tangent = ([x, z], r, a) => facade([x + r * Math.cos(a), z + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);

/** A stone-mullioned window: panes of dark glass between pale bars, `nx` lights wide and `ny` high. */
function sash(out, F, { u, low, w, h, nx = 2, ny = 2, frame = 0.3 }, detail, { color = CAST, slot = 'cast', d = 0 } = {}) {
  if (detail < 1) return;
  const a = u - w / 2,
    b = u + w / 2,
    Y = low + h;
  if (detail === 1) return flat(out, 'glass', F, a - frame * 0.4, b + frame * 0.4, low - frame * 0.4, Y + frame * 0.4, d + 0.14, GLASS);
  if (detail === 2) flat(out, slot, F, a - frame, b + frame, low - frame, Y + frame, d + 0.08, color);
  const bar = detail === 3 ? 0.13 : 0.18;
  const pw = (w - bar * (nx - 1)) / nx,
    ph = (h - bar * (ny - 1)) / ny;
  if (detail === 2) {
    for (let i = 0; i < nx; i++) flat(out, 'glass', F, a + i * (pw + bar), a + i * (pw + bar) + pw, low, Y, d + 0.18, GLASS);
    return;
  }
  flat(out, 'glass', F, a, b, low, Y, d + 0.05, GLASS);
  fbox(out, slot, F, a - frame, a, low, Y, d, d + 0.17, color);
  fbox(out, slot, F, b, b + frame, low, Y, d, d + 0.17, color);
  fbox(out, slot, F, a - frame, b + frame, Y, Y + frame, d, d + 0.22, color, { bottom: true });
  fbox(out, slot, F, a - frame - 0.08, b + frame + 0.08, low - frame, low, d, d + 0.28, color, { bottom: true });
  for (let i = 1; i < nx; i++) rib(out, slot, F, a + i * (pw + bar) - bar, a + i * (pw + bar), low, Y, d + 0.05, d + 0.15, color);
  for (let i = 1; i < ny; i++) flat(out, slot, F, a, b, low + i * (ph + bar) - bar, low + i * (ph + bar), d + 0.12, color);
}

/** A battlemented parapet on a wall between depths -t and 0: solid up to the sills, then merlons with copings. */
function crenel(out, F, u0, u1, y, Y, t, detail, { slot = 'stone', color = STONE, cope = CAST, copeSlot = 'cast', step = 2, gap = 0.42 } = {}) {
  const h = Y - y,
    sill = y + h * 0.52;
  if (detail < 2) return fbox(out, slot, F, u0, u1, y, y + h * 0.8, -t, 0, color);
  fbox(out, slot, F, u0, u1, y, sill, -t, 0, color);
  if (detail === 3) fbox(out, copeSlot, F, u0, u1, sill, sill + 0.1, -t - 0.05, 0.07, cope, { bottom: true });
  const n = Math.max(1, Math.round((u1 - u0) / step)),
    s = (u1 - u0) / (n + 1 - gap);
  for (let i = 0; i <= n; i++) {
    const a = u0 + (i * (u1 - u0 - s * (1 - gap))) / n,
      b = a + s * (1 - gap);
    fbox(out, slot, F, a, b, sill, Y - (detail === 3 ? 0.14 : 0), -t, 0, color);
    if (detail === 3) fbox(out, copeSlot, F, a - 0.05, b + 0.05, Y - 0.14, Y, -t - 0.06, 0.08, cope, { bottom: true });
  }
}

/** A block of a ring between radii r0 and r1 and angles a0 and a1. */
function sector(out, slot, [x, z], r0, r1, a0, a1, y, Y, color, m = 1, bottom = false) {
  const p = (r, a, h) => [x + r * Math.cos(a), h, z + r * Math.sin(a)];
  for (let i = 0; i < m; i++) {
    const a = a0 + ((a1 - a0) * i) / m,
      b = a0 + ((a1 - a0) * (i + 1)) / m;
    quad4(out, slot, p(r1, b, y), p(r1, a, y), p(r1, a, Y), p(r1, b, Y), color);
    quad4(out, slot, p(r0, a, y), p(r0, b, y), p(r0, b, Y), p(r0, a, Y), color);
    quad4(out, slot, p(r1, b, Y), p(r1, a, Y), p(r0, a, Y), p(r0, b, Y), color);
    if (bottom) quad4(out, slot, p(r1, a, y), p(r1, b, y), p(r0, b, y), p(r0, a, y), color);
  }
  if (a1 - a0 > 6.28) return;
  quad4(out, slot, p(r1, a0, y), p(r0, a0, y), p(r0, a0, Y), p(r1, a0, Y), color);
  quad4(out, slot, p(r0, a1, y), p(r1, a1, y), p(r1, a1, Y), p(r0, a1, Y), color);
}

/** The battlements round a tower: a solid ring and `n` merlons; `lift(angle)` raises some of them. */
function crown(out, at, r, t, y, Y, n, detail, { slot = 'stone', color = STONE, cope = CAST, copeSlot = 'cast', turn = 0, gap = 0.42, sides, lift = () => 0 } = {}) {
  const h = Y - y,
    m = sides ?? [8, 12, 20, 32][detail];
  if (detail < 2) return sector(out, slot, at, r - t, r, turn, turn + 6.28319, y, y + h * 0.78, color, m);
  const sill = y + h * 0.5;
  sector(out, slot, at, r - t, r, turn, turn + 6.28319, y, sill, color, m);
  for (let i = 0; i < n; i++) {
    const a = turn + ((i + gap / 2) / n) * 6.28319,
      b = turn + ((i + 1 - gap / 2) / n) * 6.28319;
    const up = Y + lift((a + b) / 2);
    sector(out, slot, at, r - t, r, a, b, sill, up - (detail === 3 ? 0.14 : 0), color, detail === 3 && !sides ? 2 : 1);
    if (detail === 3) sector(out, copeSlot, at, r - t - 0.06, r + 0.07, a - 0.02, b + 0.02, up - 0.14, up, cope, 1, true);
  }
}

/** Blocks in a row under something that stands out from a wall: machicolation. */
function corbels(out, F, u0, u1, y, Y, d, step, detail, { slot = 'cast', color = CAST } = {}) {
  if (detail < 2) return;
  const n = Math.max(1, Math.round((u1 - u0) / step)),
    s = (u1 - u0) / n;
  for (let i = 0; i < n; i++) {
    const m = u0 + s * (i + 0.5),
      w = s * 0.27;
    if (detail === 3) {
      fbox(out, slot, F, m - w, m + w, y + (Y - y) * 0.45, Y, -0.02, d, color, { bottom: true });
      fbox(out, slot, F, m - w, m + w, y, y + (Y - y) * 0.5, -0.02, d * 0.5, color, { bottom: true });
    } else rib(out, slot, F, m - w, m + w, y, Y, 0, d * 0.7, color);
  }
}

/** The same round a tower of radius r. */
function corbelRing(out, at, r, y, Y, d, n, detail, o) {
  if (detail < 2) return;
  for (let i = 0; i < n; i++) corbels(out, tangent(at, r, ((i + 0.5) / n) * 6.28319), (-3.14 * r) / n, (3.14 * r) / n, y, Y, d, 99, detail, o);
}

/** A stack of cast stone: a square foot, `k` eight-sided shafts in a row along x (or z) and their flaring caps. */
function chimney(out, [x, z], y0, y1, k, detail, { r = 0.62, alongZ = false, slot = 'cast', color = CAST } = {}) {
  const w = k * r * 0.95 + 0.12,
    foot = y0 + (y1 - y0) * 0.38;
  const [a, b] = alongZ ? [r + 0.12, w] : [w, r + 0.12];
  abox(out, slot, [x - a, y0, z - b], [x + a, detail < 1 ? y1 : foot, z + b], color, { bottom: false });
  if (detail < 1) return;
  for (let i = 0; i < k; i++) {
    const m = (i - (k - 1) / 2) * r * 1.9,
      at = alongZ ? [x, z + m] : [x + m, z];
    const n = detail > 1 ? 8 : 6;
    lathe(out, slot, at, detail > 1 ? [[foot, r, r], [y1 - 0.9, r * 0.88, r * 0.88], [y1 - 0.55, r * 1.12, r * 1.12], [y1, r * 1.12, r * 1.12]] : [[foot, r, r], [y1, r, r]], n, color, { rotation: Math.PI / 8 });
  }
}

/** The head of a four-centred arch as heights over its springing, from left to right. */
const tudorHead = (half, rise, n) => Array.from({ length: n + 1 }, (_, i) => {
  const t = -Math.cos((Math.PI * i) / n);
  return [half * t, rise * (0.6 * Math.sqrt(Math.max(0, 1 - t * t)) + 0.4 * (1 - Math.abs(t)))];
});
/** An opening right through a wall (see `slab`) under a four-centred arch. */
function tudor(u, half, low, spring, rise, n) {
  const p = tudorHead(half, rise, n);
  return {
    us: p.map(([a]) => u + a),
    lo: () => low,
    hi: (x) => {
      const t = Math.min(1, Math.abs(x - u) / half);
      return spring + rise * (0.6 * Math.sqrt(Math.max(0, 1 - t * t)) + 0.4 * (1 - t));
    },
  };
}
/** The outline of such an arch on a wall. */
const tudorLine = (u, half, low, spring, rise, n) => [[u - half, low], ...tudorHead(half, rise, n).map(([a, y]) => [u + a, spring + y]), [u + half, low]];

/** A window or door under a four-centred arch: glass, a pale frame and its bars. */
function archLight(out, F, { u, half, low, spring, rise, lights = 2, frame = 0.3, glass = GLASS, fill = 'glass', d = 0.05 }, detail, { color = CAST, slot = 'cast' } = {}) {
  if (detail < 1) return;
  const n = [2, 2, 4, 8][detail],
    o = tudorLine(u, half, low, spring, rise, n).filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-4);
  pane(out, fill, F, o, d + (detail < 2 ? 0.09 : 0), glass);
  if (detail < 2) return;
  const w = tudorLine(u, half + frame, low, spring, rise + frame, n).filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-4);
  band(out, slot, F, o, w, d + 0.13, color);
  if (detail === 3) {
    reveal(out, slot, F, w, w, 0, d + 0.13, color);
    reveal(out, slot, F, o, o, d + 0.13, d, color);
  }
  for (let i = 1; i < lights; i++) {
    const m = u - half + (2 * half * i) / lights,
      t = Math.abs(m - u) / half;
    flat(out, slot, F, m - 0.07, m + 0.07, low, spring + rise * (0.6 * Math.sqrt(1 - t * t) + 0.4 * (1 - t)) - 0.05, d + 0.06, color);
  }
}

/** A round or eight-sided cone with a ball or a point on it. */
function cone(out, slot, at, r, y, Y, n, color, detail, { eave = 0, rotation = 0 } = {}) {
  lathe(out, slot, at, detail > 1 && eave ? [[y - eave, r, r], [y, r, r], [Y, 0, 0]] : [[y, r, r], [Y, 0, 0]], n, color, { capBottom: true, rotation });
}

/** A finial of carved stone. */
function finial(out, [x, z], y, h, color, detail) {
  if (detail < 2) return;
  lathe(out, 'cast', [x, z], [[y, h * 0.16, h * 0.16], [y + h * 0.35, h * 0.12, h * 0.12], [y + h * 0.45, h * 0.24, h * 0.24], [y + h * 0.6, h * 0.1, h * 0.1], [y + h, 0, 0]], detail > 2 ? 8 : 4, color, { rotation: Math.PI / 4 });
}

const FOOT = -1.6;
/** A block of masonry with a flat top. */
const block = (out, slot, [x0, z0, x1, z1], y, Y, color, topColor = color, topSlot = slot) => extrude(out, slot, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y, Y, color, { topSlot, topColor });
/** Rows of windows on the faces of a block: [face, places along it, low, w, h, nx, ny]. */
function windows(out, box, rows, detail) {
  const f = faces(box);
  for (const [side, places, low, w, h, nx = 2, ny = 2] of rows) for (const c of places) sash(out, f[side], { u: on(side, c), low, w, h, nx, ny }, detail);
}
/** A parapet along one face of a block from a to b (model x or z). */
const parapet = (out, box, side, a, b, y, Y, detail, o) => crenel(out, faces(box)[side], Math.min(on(side, a), on(side, b)), Math.max(on(side, a), on(side, b)), y, Y, 0.4, detail, o);

/** A bay with canted sides: walls along `line` (west to east, or whichever way keeps the outside on the left hand), glazed in tiers. */
function bay(out, line, { y0 = FOOT, y1, top, slot = 'cast', color = CAST, tiers, head = true }, detail) {
  extrude(out, slot, line, y0, y1, color, { topSlot: 'paint', topColor: FLAT });
  for (let i = 0; i + 1 < line.length; i++) {
    const F = wallFace(line[i], line[i + 1]),
      L = F.length;
    if (L < 0.7) continue;
    for (const [low, h, ny, light = 0.95] of tiers) {
      const w = L - 0.75;
      sash(out, F, { u: L / 2, low, w, h, nx: Math.max(1, Math.round(w / light)), ny, frame: 0.2 }, detail);
    }
    if (head && detail > 1) course(out, F, -0.08, L + 0.08, y1 - 0.1, y1 + 0.16, 0.2, CAST, 'cast');
    crenel(out, F, 0, L, y1, top, 0.35, detail, { slot, color, step: 1.5 });
  }
}

/** A wing under a gabled roof whose ridge runs along z; `hipped` slopes back its north end. */
function pitched(out, [x0, z0, x1, z1], eave, ridge, xr, hipped) {
  const a = hipped ? z0 + (xr - x0) * 0.8 : z0;
  abox(out, 'stone', [x0, FOOT, z0], [x1, eave, z1], STONE, { bottom: false });
  const W0 = [x0, eave, z0],
    W1 = [x0, eave, z1],
    E0 = [x1, eave, z0],
    E1 = [x1, eave, z1],
    R0 = [xr, ridge, a],
    R1 = [xr, ridge, z1];
  quad4(out, 'tile', W0, W1, R1, R0, TILE);
  quad4(out, 'tile', E1, E0, R0, R1, TILE);
  tri(out, 'stone', W1, E1, R1, STONE);
  tri(out, hipped ? 'tile' : 'stone', E0, W0, R0, hipped ? TILE : STONE);
}

/** A gable wall standing over a face: from its parapet at `y` up to `apex`; `steps` crow-steps on each side, else a plain coping. */
function gableWall(out, F, u, half, y, apex, t, steps, detail) {
  if (steps && detail > 1) {
    const p = [];
    for (let i = 0; i <= steps; i++) {
      const Y = y + ((apex - y) * (i + 1)) / (steps + 1),
        a = -half + (half * i) / (steps + 0.5),
        b = -half + (half * (i + 1)) / (steps + 0.5);
      p.push([u + a, Y], [u + Math.min(b, 0), Y]);
    }
    const line = [...p.slice(0, -1), ...p.slice(0, -1).map(([a, h]) => [2 * u - a, h]).reverse()].filter((q, i, s) => !i || Math.hypot(q[0] - s[i - 1][0], q[1] - s[i - 1][1]) > 1e-4);
    return shaped(out, 'stone', F, line, y, -t, 0, STONE, CAST, detail, 'cast');
  }
  shaped(out, 'stone', F, [[u - half, y], [u, apex], [u + half, y]], y - 0.02, -t, 0, STONE, CAST, detail, 'cast');
}

/** The great hall across the middle, seen on the garden side between its two bays. */
function hall(out, detail) {
  const [x0, x1] = [-26, 4];
  const [n, r, s] = [[0.7, 15.6], [5.4, 18.9], [15.2, 12.2]];
  abox(out, 'stone', [x0, FOOT, n[0]], [x1, s[1], s[0]], STONE, { bottom: false });
  quad4(out, 'stone', [x1, s[1], n[0]], [x0, s[1], n[0]], [x0, n[1], n[0]], [x1, n[1], n[0]], STONE);
  quad4(out, 'tile', [x0, s[1], s[0]], [x1, s[1], s[0]], [x1, r[1], r[0]], [x0, r[1], r[0]], TILE);
  quad4(out, 'tile', [x1, n[1], n[0]], [x0, n[1], n[0]], [x0, r[1], r[0]], [x1, r[1], r[0]], TILE);
  for (const [x, z] of [[x0, -1], [x1, 1]]) fan(out, 'stone', z > 0 ? [[x, s[1], s[0]], [x, s[1], n[0]], [x, n[1], n[0]], [x, r[1], r[0]]] : [[x, s[1], n[0]], [x, s[1], s[0]], [x, r[1], r[0]], [x, n[1], n[0]]], STONE);
  const box = [x0, n[0], x1, s[0]],
    F = faces(box).s;
  for (const [a, b] of [[-19.2, -16.5], [-10.9, -5.1], [0.4, 3.1]]) crenel(out, F, a, b, 11.6, 13.3, 0.4, detail);
  bay(out, [[-16.5, 15.2], [-16.5, 17], [-15.2, 18.7], [-12.4, 18.7], [-10.9, 17], [-10.9, 15.2]], { y1: 11.6, top: 13.6, tiers: detail > 1 ? [[0.9, 6.2, 3], [7.4, 2.9, 1]] : [[0.9, 9.4, 1]] }, detail);
  bay(out, [[-5.1, 15.2], [-5.1, 17], [-3.8, 18.7], [-1, 18.7], [0.4, 17], [0.4, 15.2]], { y1: 11.6, top: 13.6, tiers: [[0.7, 3, 2], [7.2, 3.6, 2]] }, detail);
  if (detail < 1) return;
  sash(out, F, { u: 1.75, low: 5.6, w: 1.4, h: 3.2 }, detail);
  sash(out, F, { u: 1.75, low: 1, w: 1.4, h: 2.6 }, detail);
  sash(out, F, { u: -17.8, low: 1.4, w: 1.2, h: 3 }, detail);
  archLight(out, F, { u: -8, half: 0.8, low: 0, spring: 1.8, rise: 0.8, fill: 'paint', glass: DOOR, lights: 1 }, detail);
  if (detail < 2) return;
  // The arms of the owner over the garden door, and on both bays.
  archLight(out, F, { u: -8, half: 0.65, low: 7.7, spring: 9, rise: 0.6, fill: 'paint', glass: BUFF, lights: 1 }, detail);
  for (const x of [-13.8, -2.4]) {
    const f = facade([x, 18.7], [1, 0]);
    fbox(out, 'paint', f, -0.65, 0.65, 11.9, 13.3, 0, 0.12, BUFF);
    finial(out, [x, 18.45], 13.5, 2, CAST, detail);
  }
  chimney(out, [-7.5, 8.6], 14.6, 19.8, 2, detail, { r: 0.5 });
}

/** The flat-roofed block behind the entrance, with the tall canted window of the great hall. */
function northBay(out, detail) {
  const box = [-23.2, -7.7, -6.9, 0.8];
  block(out, 'stone', box, FOOT, 15.7, STONE, FLAT, 'paint');
  parapet(out, box, 'n', -23.2, -20.8, 15.7, 17.3, detail);
  parapet(out, box, 'n', -13.7, -12, 15.7, 17.3, detail);
  parapet(out, box, 'w', -7.7, 0.8, 15.7, 17.3, detail);
  const line = [[-13.7, -7.7], [-15.3, -8.75], [-19.2, -8.75], [-20.8, -7.7]];
  bay(out, line, { y0: 2.2, y1: 15.7, top: 17.5, tiers: [[3.7, 6, 3, 0.9], [11.6, 2.3, 1, 0.8]] }, detail);
  if (detail > 1) {
    extrude(out, 'cast', line.map(([x, z]) => [-17.25 + (x + 17.25) * 0.94, -7.7 + (z + 7.7) * 0.6]), 1.5, 2.2, CAST, { bottom: true });
    extrude(out, 'cast', line.map(([x, z]) => [-17.25 + (x + 17.25) * 0.86, -7.7 + (z + 7.7) * 0.25]), 0.9, 1.5, CAST, { bottom: true });
    finial(out, [-17.25, -8.5], 17.4, 2.1, CAST, detail);
  }
  windows(out, box, [['n', [-22], 11.2, 1, 2.2], ['n', [-22], 6.2, 1, 2.4], ['w', [-6.3], 10, 1.2, 2.6]], detail);
}

/** The square entrance tower and the vaulted porch before it. */
function entrance(out, detail) {
  const box = [-12.2, -11.7, -5.3, -4.8],
    f = faces(box);
  block(out, 'stone', box, FOOT, 21.6, STONE);
  const wide = [-12.9, -12.4, -4.6, -4.1],
    g = faces(wide);
  extrude(out, 'cast', [[wide[0], wide[1]], [wide[2], wide[1]], [wide[2], wide[3]], [wide[0], wide[3]]], 21.6, 22, CAST, { bottom: true });
  block(out, 'stone', wide, 22, 23.8, STONE, FLAT, 'paint');
  for (const s of ['n', 's', 'e', 'w']) {
    const [a, b] = s === 'n' || s === 's' ? [wide[0], wide[2]] : [wide[1], wide[3]],
      [p, q] = [on(s, a), on(s, b)].sort((m, n) => m - n);
    crenel(out, g[s], p, q, 23.8, 25.7, 0.45, detail, { slot: 'cast', color: CAST, step: 1.8 });
    corbels(out, f[s], p + 0.6, q - 0.6, 20.4, 21.62, 0.68, 0.75, detail);
  }
  finial(out, [-8.75, -12.2], 25.6, 2.2, CAST, detail);
  if (detail > 0) {
    // The little boxed balcony high on the front.
    const F = f.n;
    fbox(out, 'cast', F, 7.2, 10.3, 16.2, 18.3, 0, 1, CAST, { bottom: true });
    crenel(out, { ...F, P: (u, y, d) => F.P(u, y, d + 1) }, 7.2, 10.3, 18.3, 19, 0.25, detail, { slot: 'cast', color: CAST, step: 1 });
    corbels(out, F, 7.2, 10.3, 14.9, 16.2, 0.95, 0.7, detail);
  }
  windows(out, box, [['n', [-8.75], 11.2, 1, 2.6, 1, 2], ['e', [-8.2], 14.8, 1.3, 2.4], ['e', [-8.2], 18, 1.1, 1.6], ['e', [-8.2], 9, 1.3, 2.6, 2, 2], ['w', [-9.6], 18, 1, 1.6]], detail);
  porch(out, detail);
}

function porch(out, detail) {
  const [x0, z0, x1, z1] = [-12.5, -18, -5, -11.6],
    xm = (x0 + x1) / 2,
    top = 8;
  if (detail < 2) {
    block(out, 'stone', [x0, z0, x1, z1], FOOT, 9, STONE);
    for (const [s, u] of [['n', -xm], ['e', 14.4], ['w', -14.4]]) archLight(out, faces([x0, z0, x1, z1])[s], { u, half: 1.9, low: 0, spring: 3, rise: 1.6, fill: 'paint', glass: DARK }, detail);
    return;
  }
  const n = [2, 4, 8, 14][detail],
    f = faces([x0, z0, x1, z1]),
    wall = { color: STONE, back: STONE, inside: CAST, cope: CAST };
  slab(out, 'stone', f.n, FOOT, [[-x1, top], [-x0, top]], [tudor(-xm, 1.95, FOOT + 0.02, 3.1, 1.7, n)], -0.9, 0, wall);
  for (const s of ['e', 'w']) {
    const [a, b] = [on(s, z0 + 0.9), on(s, z1)].sort((p, q) => p - q);
    slab(out, 'stone', f[s], FOOT, [[a, top], [b, top]], [tudor(on(s, -14.4), 1.7, FOOT + 0.02, 3, 1.5, n)], -0.9, 0, { ...wall, ends: false });
  }
  abox(out, 'cast', [x0 + 0.9, 5.6, z0 + 0.9], [x1 - 0.9, 7.6, z1 + 0.1], CAST);
  abox(out, 'paint', [x0 + 0.9, FOOT, z0 + 0.9], [x1 - 0.9, 0.35, z1], PAVE, { bottom: false });
  archLight(out, faces([-12.2, -11.7, -5.3, -4.8]).n, { u: 8.75, half: 1.3, low: 0.35, spring: 2.6, rise: 1.1, fill: 'paint', glass: DOOR, lights: 2 }, detail);
  if (detail > 1) for (const [s, u] of [['n', -xm], ['e', 14.4], ['w', -14.4]]) {
    const h = s === 'n' ? [1.95, 3.1, 1.7] : [1.7, 3, 1.5];
    const o = tudorLine(u, h[0], 0, h[1], h[2], n >> 1).filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-4),
      w = tudorLine(u, h[0] + 0.45, 0, h[1], h[2] + 0.45, n >> 1).filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-4);
    band(out, 'cast', f[s], o, w, 0.1, CAST);
  }
  crenel(out, f.n, -x1, -xm - 1.4, top, 9.2, 0.4, detail, { slot: 'cast', color: CAST, step: 1.1 });
  crenel(out, f.n, -xm + 1.4, -x0, top, 9.2, 0.4, detail, { slot: 'cast', color: CAST, step: 1.1 });
  shaped(out, 'cast', f.n, [[-xm - 1.4, 9.3], [-xm - 0.8, 9.3], [-xm - 0.8, 10], [-xm, 10.7], [-xm + 0.8, 10], [-xm + 0.8, 9.3], [-xm + 1.4, 9.3]], top, -0.4, 0, CAST, CAST, Math.min(detail, 1), 'cast');
  finial(out, [xm, z0 + 0.2], 10.6, 1.6, CAST, detail);
  fbox(out, 'paint', f.n, -xm - 0.6, -xm + 0.6, 7.3, 9.1, 0, 0.14, BUFF);
  for (const s of ['e', 'w']) {
    const [a, b] = [on(s, z0), on(s, z1)].sort((p, q) => p - q);
    crenel(out, f[s], a, b, top, 9.2, 0.4, detail, { slot: 'cast', color: CAST, step: 1.3 });
  }
  // Round turrets on the two corners, over stepped buttresses.
  for (const x of [x0 + 0.1, x1 - 0.1]) {
    const at = [x, z0 + 0.1];
    lathe(out, 'cast', at, [[4.6, 0.3, 0.3], [5.7, 1, 1], [9.2, 1, 1]], [6, 8, 10, 16][detail], CAST, { capBottom: true });
    crown(out, at, 1.08, 0.3, 9.2, 10.4, 6, detail, { slot: 'cast', color: CAST, sides: detail > 2 ? 12 : 6 });
    abox(out, 'stone', [x - 0.75, FOOT, z0 - 0.7], [x + 0.75, 2.6, z0 + 0.6], STONE, { bottom: false });
    abox(out, 'cast', [x - 0.6, 2.6, z0 - 0.35], [x + 0.6, 4.4, z0 + 0.6], CAST, { bottom: false });
  }
}

/** The open galleries in two storeys between the tower and the east wing. */
function loggia(out, detail) {
  const [x0, z0, x1, z1] = [-5.3, -7.5, 3.6, 0.8];
  if (detail < 2) return block(out, 'stone', [x0, z0, x1, z1], FOOT, 12.4, STONE, FLAT, 'paint');
  const n = detail > 2 ? 12 : 6;
  block(out, 'stone', [x0, -4, x1, z1], FOOT, 11.9, STONE, FLAT, 'paint');
  const F = facade([0, z0], [-1, 0]);
  const holes = [-2.9, 1.3].flatMap((x) => [tudor(-x, 1.35, 0.35, 3, 0.7, n), tudor(-x, 1.35, 6.4, 8.6, 1.5, n)]);
  slab(out, 'cast', F, FOOT, [[-x1, 11.9], [-x0, 11.9]], holes, -0.5, 0, { color: CAST });
  abox(out, 'cast', [x0, 5, z0 + 0.5], [x1, 5.5, -3.9], CAST);
  abox(out, 'cast', [x0, 11.2, z0 + 0.5], [x1, 11.9, -3.9], FLAT);
  abox(out, 'paint', [x0, FOOT, z0 + 0.5], [x1, 0.35, -3.9], PAVE, { bottom: false });
  crenel(out, F, -x1, -x0, 11.9, 13.2, 0.4, detail, { step: 1.5 });
  for (const x of [-2.9, 1.3]) {
    balustrade(out, F, -x - 1.35, -x + 1.35, 5.45, 6.4, -0.1, detail, { color: CAST, slot: 'cast', pier: 3, step: 0.5, thick: 0.25 });
    sash(out, facade([0, -4], [-1, 0]), { u: -x, low: 6.4, w: 1.6, h: 2.8 }, detail);
    sash(out, facade([0, -4], [-1, 0]), { u: -x, low: 1, w: 1.6, h: 2.8 }, detail);
  }
}

/** The north-east wing: its gable front to the street, two oriels, and the small porch. */
function eastWing(out, detail) {
  const box = [3.6, -21.7, 18.4, -3];
  pitched(out, box, 13.4, 18.4, 11, false);
  const side = [18.3, -21, 20.8, -12.4];
  block(out, 'stone', side, FOOT, 13.4, STONE, FLAT, 'paint');
  parapet(out, side, 'n', 18.3, 20.8, 13.4, 15, detail);
  parapet(out, side, 'e', -21, -12.4, 13.4, 15, detail);
  parapet(out, box, 'e', -12.4, -5, 13.4, 15, detail);
  parapet(out, box, 'w', -21.7, -5, 13.4, 15, detail);
  parapet(out, box, 'n', 3.6, 18.4, 13.4, 15, detail);
  const F = faces(box).n;
  gableWall(out, { ...F, P: (u, y, d) => F.P(u, y, d - 0.05) }, -10.4, 5.6, 14.2, 19.4, 0.5, 0, detail);
  chimney(out, [10.4, -20.9], 17.4, 24.4, 2, detail, { r: 0.75 });
  windows(out, box, [
    ['n', [17, 11.4], 2.2, 1.7, 3.6, 2, 2],
    ['n', [17], 8.6, 1.7, 3, 2, 2],
    ['n', [10.4], 8.8, 2.5, 2.4, 2, 1],
    ['w', [-13.8], 8.4, 1.4, 2.6],
    ['w', [-13.8], 2, 1.4, 3],
    ['w', [-6.6], 8.4, 1.1, 2.6, 1, 2],
    ['e', [-10.6, -7.2], 9.2, 1.4, 2.6],
    ['e', [-10.6, -7.2], 5, 1.4, 2.4],
    ['e', [-10.6, -7.2], 0.8, 1.4, 2.4],
  ], detail);
  windows(out, side, [['e', [-19, -14.8], 9.2, 1.8, 2.8, 2, 2], ['e', [-19, -14.8], 5, 1.8, 2.6], ['e', [-19, -14.8], 0.8, 1.8, 2.6]], detail);
  // The two oriels of the street front.
  for (const [x, w] of [[14.2, 1.5], [5, 1.35]]) {
    const line = [[x + w, -21.7], [x + w * 0.55, -22.8], [x - w * 0.55, -22.8], [x - w, -21.7]];
    bay(out, line, { y0: 7.4, y1: 13.2, top: 15.2, tiers: detail > 1 ? [[8.4, 3, 2, 1.1]] : [], slot: 'cast' }, detail);
    if (detail > 1) for (const [k, y, Y] of [[0.8, 6.8, 7.4], [0.5, 6.2, 6.8]]) extrude(out, 'cast', line.map(([a, z]) => [x + (a - x) * (0.4 + 0.6 * k), -21.7 + (z + 21.7) * k]), y, Y, CAST, { bottom: true });
    finial(out, [x, -22.5], 15, 1.8, CAST, detail);
  }
  if (detail > 1) archLight(out, F, { u: -10.4, half: 0.45, low: 14.6, spring: 15.8, rise: 0.5, lights: 1 }, detail);
  sash(out, F, { u: -14.2, low: 2.2, w: 1.7, h: 3.6 }, detail);
  // Canted bays towards the entrance court.
  for (const z of [-18.05, -9.8]) bay(out, [[3.6, z - 1.7], [2.65, z - 1], [2.65, z + 1], [3.6, z + 1.7]], { y1: 13, top: 14.8, tiers: detail > 1 ? [[2, 3, 2], [8.2, 2.8, 2]] : [], slot: 'stone', color: STONE }, detail);
  // The porch at the corner.
  const p = [3.9, -24.7, 9.2, -21.7];
  if (detail < 2) return block(out, 'stone', p, FOOT, 6.4, STONE, FLAT, 'paint');
  const n = detail > 2 ? 12 : 6,
    f = faces(p);
  slab(out, 'stone', f.n, FOOT, [[-9.2, 5.6], [-3.9, 5.6]], [tudor(-7.9, 0.95, 1.2, 3.4, 1.1, n), tudor(-5.4, 0.95, 1.2, 3.4, 1.1, n)], -0.45, 0, { color: STONE, inside: CAST });
  slab(out, 'stone', f.w, FOOT, [[-24.25, 5.6], [-21.7, 5.6]], [tudor(-23, 0.8, 1.2, 3.4, 1, n)], -0.45, 0, { color: STONE, inside: CAST, ends: false });
  slab(out, 'stone', f.e, FOOT, [[21.7, 5.6], [24.25, 5.6]], [square(23, 0.45, 1.5, 3.8)], -0.45, 0, { color: STONE, inside: CAST, ends: false });
  abox(out, 'cast', [4.3, 5, -24.3], [8.8, 5.6, -21.6], CAST);
  abox(out, 'paint', [4.3, FOOT, -24.3], [8.8, 0.35, -21.6], PAVE, { bottom: false });
  crenel(out, f.n, -9.2, -3.9, 5.6, 7, 0.4, detail, { step: 1.6 });
  crenel(out, f.w, -24.7, -21.7, 5.6, 7, 0.4, detail, { step: 1.6 });
  crenel(out, f.e, 21.7, 24.7, 5.6, 7, 0.4, detail, { step: 1.6 });
}

/** The tall south-east block with its stepped gables, corner turrets and the porch to the terrace. */
function tallBlock(out, detail) {
  const box = [3.1, -4.8, 18.9, 18.8],
    f = faces(box);
  pitched(out, box, 17.4, 24, 10.6, true);
  parapet(out, box, 'e', -4.8, 18.8, 17.4, 19, detail);
  parapet(out, box, 'w', -4.8, 15.5, 17.4, 19, detail);
  parapet(out, box, 's', 6, 14.5, 17.4, 19, detail);
  // The cross gables: one over the conservatory with its chimney, one over the court.
  for (const s of [1, -1]) {
    const x = s > 0 ? 18.9 : 3.1,
      F = s > 0 ? f.e : f.w,
      z = 1.2,
      h = 5,
      e = [x - s * 0.3, 24.2, z];
    const back = 10.6 + s * 0.4;
    const p = [[x - s * 0.3, 17.6, z - h], [x - s * 0.3, 17.6, z + h]];
    const [a, b] = s > 0 ? p : [p[1], p[0]];
    const r = [back, 24.2, z];
    fan(out, 'tile', [b, [back, 17.6, b[2]], r, e], TILE);
    fan(out, 'tile', [[back, 17.6, a[2]], a, e, r], TILE);
    gableWall(out, { ...F, P: (u, y, d) => F.P(u, y, d - 0.04) }, -s * z, h + 0.2, 18.2, 24.8, 0.5, 0, detail);
  }
  chimney(out, [18.1, 1.2], 23.4, 28.8, 2, detail, { r: 0.7, alongZ: true });
  gableWall(out, { ...f.s, P: (u, y, d) => f.s.P(u, y, d - 0.04) }, 10.6, 4.9, 18.2, 25.4, 0.55, 5, detail);
  finial(out, [10.6, 18.5], 25.2, 2.6, CAST, detail);
  chimney(out, [9, 13.8], 21, 30.6, 2, detail, { r: 0.7 });
  windows(out, box, [
    ['e', [-0.4, 3.4, 8, 11.6], 9.2, 1.4, 2.5],
    ['e', [0.4, 5.4, 9.8], 13.3, 1.4, 2.6],
    ['e', [-0.2, 2.6], 18.9, 0.8, 2, 1, 2],
    ['s', [8.4, 12.2], 12.6, 1.5, 2.6],
    ['s', [7.8, 10.2, 12.6], 9.2, 1.4, 1.5, 2, 1],
    ['s', [9.4, 11.8], 18.9, 0.7, 2.1, 1, 2],
    ['w', [6.4, 11], 13.6, 1.3, 2.4],
  ], detail);
  // The bartizan of the east front.
  const at = [18.6, -3.4],
    n = detail < 1 ? 6 : 8,
    oct = { rotation: Math.PI / 8 };
  lathe(out, 'cast', at, detail < 2 ? [[4.4, 0.6, 0.6], [6, 2.1, 2.1], [17.2, 2.1, 2.1]] : [[3.6, 0.3, 0.3], [4.4, 0.9, 0.9], [4.45, 1.2, 1.2], [5.2, 1.5, 1.5], [5.25, 1.75, 1.75], [6, 2.1, 2.1], [17.2, 2.1, 2.1]], n, CAST, { ...oct, capBottom: true });
  crown(out, at, 2.3, 0.35, 17.2, 19, 8, detail, { slot: 'cast', color: CAST, sides: detail > 1 ? 8 : 6, turn: Math.PI / 8 });
  lathe(out, 'cast', at, [[17.2, 1.55, 1.55], [19.4, 1.55, 1.55]], n, CAST, oct);
  cone(out, 'cast', at, 1.85, 19.4, 22.8, n, CAST, detail, { eave: 0.25, rotation: Math.PI / 8 });
  if (detail > 0) for (const k of detail > 1 ? [-3, -1, 1] : [-1]) for (const y of [7.6, 12.6]) sash(out, tangent(at, 2.1 * Math.cos(Math.PI / 8), (k * Math.PI) / 8 + Math.PI / 8), { u: 0, low: y, w: 0.9, h: 2.6, nx: 1, frame: 0.16 }, detail);
  squareTurret(out, detail);
  scottish(out, detail);
  terracePorch(out, detail);
}

/** The square turret set cornerwise on the south-west corner, under its red pyramid. */
function squareTurret(out, detail) {
  const at = [4.5, 17.5],
    rot = { rotation: 0 };
  lathe(out, 'stone', at, [[FOOT, 3.3, 3.3], [15.6, 3.3, 3.3]], 4, STONE, rot);
  lathe(out, 'cast', at, [[15.6, 3.45, 3.45], [17.2, 3.45, 3.45]], 4, CAST, { ...rot, capBottom: true });
  lathe(out, 'cast', at, [[17.2, 2.9, 2.9], [19.7, 2.9, 2.9]], 4, CAST, rot);
  cone(out, 'tile', at, 3.75, 19.9, 26.2, 4, TILE, detail, { eave: 0.25 });
  if (detail < 1) return;
  for (const a of [Math.PI / 4, (3 * Math.PI) / 4]) {
    const F = tangent(at, 3.3 * Math.SQRT1_2, a);
    for (const y of [2, 7.6, 12.4]) sash(out, F, { u: 0, low: y, w: 1.9, h: 2.5, nx: 2, ny: 2 }, detail);
    const G = tangent(at, 3.45 * Math.SQRT1_2, a);
    crenel(out, G, -2.44, 2.44, 17.2, 18.1, 0.35, detail, { slot: 'cast', color: CAST, step: 1.3 });
    if (detail > 1) for (const u of [-0.8, 0.8]) flat(out, 'glass', tangent(at, 2.9 * Math.SQRT1_2, a), u - 0.3, u + 0.3, 18.5, 19.4, 0.06, GLASS);
  }
}

/** The round Scottish tower at the south-east corner: 40 m to the tip of its cone. */
function scottish(out, detail) {
  const at = [18.1, 18.9],
    n = [8, 12, 20, 40][detail],
    R = 4.85,
    Q = 5.9;
  lathe(out, 'stone', at, [[-7, R, R], [22.4, R, R]], n, STONE, { capTop: false });
  // The stage of pale arches round the billiard room.
  lathe(out, 'cast', at, [[FOOT, R + 0.18, R + 0.18], [14.1, R + 0.18, R + 0.18], [14.5, R, R]], n, BUFF, { capTop: false });
  // The battlemented ring on its brackets, the red skirt roof and the upper turret.
  lathe(out, 'cast', at, [[22.4, R, R], [23.4, Q, Q], [24.1, Q, Q]], n, CAST, { capTop: false });
  lathe(out, 'stone', at, [[24.1, Q, Q], [30.2, Q, Q]], n, STONE, { capTop: false });
  lathe(out, 'tile', at, [[30, Q - 0.4, Q - 0.4], [32.4, 3.4, 3.4]], n, TILE, { capTop: false });
  crown(out, at, Q, 0.45, 30.2, 32.2, 12, detail);
  lathe(out, 'stone', at, [[30, 3.4, 3.4], [34, 3.4, 3.4]], n, STONE);
  crown(out, at, 3.75, 0.4, 34, 35.6, 10, detail, { slot: 'cast', color: CAST });
  cone(out, 'tile', at, 2.95, 34.4, 40.2, detail > 1 ? 16 : 8, TILE, detail, { eave: 0.3 });
  finial(out, at, 39.9, 1.6, CAST, detail);
  corbelRing(out, at, R, 21, 22.6, 0.85, detail > 2 ? 28 : 16, detail);
  chimney(out, [18.6, 13.6], 24, 36.8, 2, detail, { r: 0.72 });
  if (detail < 1) return;
  for (let i = 0; i < 9; i++) {
    const a = -0.35 + (i / 8) * (Math.PI + 0.7);
    const F = tangent(at, (R + 0.18) * Math.cos(Math.PI / n), a);
    archLight(out, F, { u: 0, half: 1.15, low: 2.2, spring: 10.6, rise: 2.4, fill: 'cast', glass: rgb('b3a78b'), lights: 1, frame: 0.22, d: 0.04 }, detail);
    sash(out, F, { u: 0, low: 6.6, w: 1.7, h: 3, nx: 2, ny: 2, frame: 0.18 }, detail, { d: 0.1 });
  }
  for (const a of [0.1, 1.45, 2.7]) sash(out, tangent(at, R * Math.cos(Math.PI / n), a), { u: 0, low: 16, w: 1.3, h: 2.5 }, detail);
  if (detail > 1) for (let i = 0; i < 12; i++) flat(out, 'glass', tangent(at, 3.4 * Math.cos(Math.PI / n), (i / 12) * 6.283), -0.25, 0.25, 32.7, 33.4, 0.1, GLASS);
}

/** The battlemented porch between the two towers, opening on the terrace by three arches. */
function terracePorch(out, detail) {
  const [x0, z0, x1, z1] = [3, 18.6, 14.4, 24.3];
  const f = faces([x0, z0, x1, z1]);
  if (detail < 2) {
    block(out, 'stone', [x0, z0, x1, z1], FOOT, 5.6, STONE);
    block(out, 'cast', [x0, z0, x1, z1], 5.6, 7.4, CAST, FLAT, 'paint');
    for (const u of [5.2, 8.7, 12.2]) archLight(out, f.s, { u, half: 1.25, low: 0.35, spring: 2.8, rise: 1.2, fill: 'paint', glass: DARK }, detail);
    return;
  }
  const
    n = [2, 4, 8, 14][detail];
  slab(out, 'stone', f.s, FOOT, [[x0, 5.6], [x1, 5.6]], [5.2, 8.7, 12.2].map((u) => tudor(u, 1.25, 0.35, 2.8, 1.2, n)), -0.7, 0, { color: STONE, inside: CAST });
  slab(out, 'stone', f.w, FOOT, [[z0, 5.6], [z1 - 0.7, 5.6]], [tudor(21.2, 1.25, 0.35, 2.8, 1.2, n)], -0.7, 0, { color: STONE, inside: CAST, ends: false });
  abox(out, 'cast', [x0 + 0.7, 5, z0], [x1, 5.6, z1 - 0.7], CAST);
  abox(out, 'paint', [x0 + 0.7, FOOT, z0], [x1, 0.35, z1 - 0.7], PAVE, { bottom: false });
  crenel(out, f.s, x0, x1, 5.6, 7.7, 0.45, detail, { slot: 'cast', color: CAST, step: 1.7 });
  crenel(out, f.w, z0, z1, 5.6, 7.7, 0.45, detail, { slot: 'cast', color: CAST, step: 1.7 });
  const at = [x0 + 0.5, z1 - 0.5];
  lathe(out, 'cast', at, [[3.6, 0.4, 0.4], [4.5, 1.3, 1.3], [5.4, 1.75, 1.75], [6.6, 1.75, 1.75]], [6, 10, 14, 24][detail], CAST, { capBottom: true });
  crown(out, at, 1.8, 0.35, 6.6, 7.9, 7, detail, { slot: 'cast', color: CAST });
  if (detail > 1) for (const u of [6.95, 10.45]) {
    fbox(out, 'cast', f.s, u - 0.45, u + 0.45, FOOT, 2.6, 0, 0.7, CAST);
    fbox(out, 'cast', f.s, u - 0.35, u + 0.35, 2.6, 5.4, 0, 0.45, CAST);
    fbox(out, 'cast', f.s, u - 0.45, u + 0.45, 5.4, 8.4, -0.45, 0.2, CAST, { bottom: true });
  }
}

/** The conservatory: pale arches under a battlement, round at its east end. */
function conservatory(out, detail) {
  const n = [3, 5, 8, 10][detail];
  const end = Array.from({ length: n + 1 }, (_, i) => {
    const a = -Math.PI / 2 + (Math.PI * i) / n;
    return [33.2 + 4.1 * Math.cos(a), 5.3 + 4 * Math.sin(a)];
  });
  const line = [[18.8, 12.9], [33.2, 12.9], ...end.slice().reverse(), [33.2, -2.3], [18.8, -2.3]].filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-3);
  extrude(out, 'cast', line, -5, 7.3, CAST, { topSlot: 'paint', topColor: FLAT });
  for (let i = 0; i + 1 < line.length; i++) {
    const F = wallFace(line[i], line[i + 1]),
      L = F.length;
    crenel(out, F, 0, L, 7.3, 9, 0.4, detail, { slot: 'cast', color: CAST, step: 1.9 });
    if (detail > 1) course(out, F, 0, L, 6.6, 6.9, 0.22, CAST, 'cast');
    if (detail > 2) corbels(out, F, 0.1, L - 0.1, 6.25, 6.6, 0.16, 0.6, 2);
    if (L < 1 || detail < 1) continue;
    const m = Math.max(1, Math.round(L / 3)),
      w = Math.min(1.05, (L / m) * 0.36);
    for (let k = 0; k < m; k++) archLight(out, F, { u: (L * (k + 0.5)) / m, half: w, low: 0.5, spring: 3.9, rise: 1.5, lights: detail > 2 ? 3 : 2, frame: 0.22 }, detail);
  }
  if (detail > 0) {
    // The low glass dome in the middle of its roof.
    lathe(out, 'glass', [26.5, 5.3], [[7.3, 3.4, 3.4], [8.1, 2.9, 2.9], [8.6, 1.6, 1.6], [8.8, 0, 0]], detail > 1 ? 16 : 8, rgb('5d7472'));
  }
}

/** The west wing: red roof, stepped parapets, the corner turret with its stone cone and the pinnacled stair turret. */
function westWing(out, detail) {
  const box = [-31.8, -5.3, -19.2, 23.6],
    f = faces(box);
  pitched(out, box, 14.8, 20.4, -26.2, true);
  parapet(out, box, 'n', -31.8, -19.2, 14.8, 16.6, detail);
  parapet(out, box, 'e', -5.3, 21, 14.8, 16.6, detail);
  parapet(out, box, 'w', 14.8, 21.6, 14.8, 16.6, detail);
  parapet(out, box, 'w', -5.3, 6, 14.8, 16.6, detail);
  parapet(out, box, 's', -30, -21.6, 14.8, 16.4, detail);
  gableWall(out, { ...f.s, P: (u, y, d) => f.s.P(u, y, d - 0.04) }, -26, 3.7, 15.6, 21.4, 0.5, 0, detail);
  chimney(out, [-24.2, -2.4], 17, 24.4, 3, detail, { r: 0.6 });
  windows(out, box, [
    ['n', [-29, -25.2], 9.9, 1.5, 2.8],
    ['w', [17.4, 20.4], 9.6, 1.3, 2.7],
    ['w', [17.4, 20.4], 4.4, 1.3, 3],
    ['s', [-28.4, -25.6], 10.2, 1.5, 2.7],
    ['s', [-28.4, -25.6], 5.8, 1.5, 2.8],
    ['e', [18.4], 10, 1.4, 2.6],
    ['e', [18.4], 5.4, 1.4, 2.8],
  ], detail);
  if (detail > 0) archLight(out, f.s, { u: -26, half: 2, low: 0.3, spring: 2.6, rise: 1.4, fill: 'paint', glass: DARK, lights: 1, frame: 0.4 }, detail);
  if (detail > 0) archLight(out, f.e, { u: -18.6, half: 1.5, low: 0.3, spring: 2.6, rise: 1.2, fill: 'paint', glass: DARK, lights: 1, frame: 0.4 }, detail);
  if (detail > 1) {
    // The balcony on the garden front, and the small triple light in the gable.
    fbox(out, 'cast', f.s, -28.2, -24, 4.7, 5.1, 0, 1.3, CAST, { bottom: true });
    balustrade(out, f.s, -28.2, -24, 5.1, 6.1, 1.3, detail, { color: CAST, slot: 'cast', pier: 4, step: 0.5, thick: 0.25 });
    corbels(out, f.s, -28.2, -24, 3.9, 4.7, 1.1, 1, detail);
    sash(out, f.s, { u: -26, low: 16.4, w: 1.8, h: 1.2, nx: 3, ny: 1 }, detail);
  }
  // The turret on the south-west corner.
  const c = [-31.1, 22.9];
  abox(out, 'cast', [c[0] - 1.5, 10.6, c[1] - 1.5], [c[0] + 1.5, 16.6, c[1] + 1.5], CAST);
  if (detail > 1) for (const [k, y, Y] of [[1.2, 9.9, 10.6], [0.9, 9.2, 9.9]]) abox(out, 'cast', [c[0] - k, y, c[1] - k], [c[0] + k, Y, c[1] + k], CAST);
  lathe(out, 'cast', c, [[16.6, 1.15, 1.15], [18.8, 1.15, 1.15]], 8, CAST);
  crown(out, c, 1.35, 0.3, 18.2, 19.4, 6, detail, { slot: 'cast', color: CAST, sides: 8 });
  cone(out, 'cast', c, 1, 18.8, 22.6, 8, CAST, detail);
  for (const s of ['s', 'w']) if (detail > 0) sash(out, faces([c[0] - 1.5, c[1] - 1.5, c[0] + 1.5, c[1] + 1.5])[s], { u: s === 's' ? c[0] : c[1], low: 12, w: 0.7, h: 2, nx: 1, ny: 1, frame: 0.18 }, detail);
  // The round stair turret and its crown of open arches.
  const t = [-20.3, 22.8],
    n = [6, 10, 18, 28][detail],
    r = 2.15;
  lathe(out, 'stone', t, [[3.2, 0.5, 0.5], [5.6, r, r], [19.4, r, r]], n, STONE, { capBottom: true });
  if (detail > 1) {
    lathe(out, 'cast', t, [[5.4, r + 0.05, r + 0.05], [5.9, r + 0.22, r + 0.22], [6.2, r + 0.05, r + 0.05]], n, CAST, { capBottom: true });
    for (const a of [0.4, 1.6, 2.5]) for (const y of [7, 11.6]) sash(out, tangent(t, r * Math.cos(Math.PI / n), a), { u: 0, low: y, w: 1.1, h: 2.8, nx: 2, ny: 2, frame: 0.2 }, detail);
    lathe(out, 'cast', t, [[19.4, r + 0.35, r + 0.35], [20, r + 0.35, r + 0.35]], n, CAST, { capBottom: true });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.28319,
        w = 0.17;
      sector(out, 'cast', t, r - 0.35, r + 0.25, a - w, a + w, 20, 23.4, CAST);
      sector(out, 'cast', t, r - 0.15, r + 0.2, a + w, a + 6.28319 / 8 - w, 21.9, 22.9 + (i % 2) * 0.3, CAST, 1, true);
      const p = [t[0] + (r - 0.05) * Math.cos(a), t[1] + (r - 0.05) * Math.sin(a)];
      lathe(out, 'cast', p, [[23.4, 0.34, 0.34], [25.2, 0, 0]], 4, CAST, { capBottom: true, rotation: a + Math.PI / 4 });
    }
    lathe(out, 'paint', t, [[20, 1.2, 1.2], [21.9, 1.2, 1.2]], 8, FLAT);
  } else {
    lathe(out, 'cast', t, [[19.4, r + 0.2, r + 0.2], [23, r + 0.2, r + 0.2]], n, CAST, { capBottom: true });
    if (detail > 0) for (let i = 0; i < 4; i++) lathe(out, 'cast', [t[0] + r * 0.8 * Math.cos(i * 1.5708), t[1] + r * 0.8 * Math.sin(i * 1.5708)], [[23, 0.6, 0.6], [25.2, 0, 0]], 4, CAST);
  }
  norman(out, detail);
  // Turrets and low blocks of the west front.
  block(out, 'stone', [-33.8, -5.3, -31.7, 2.8], FOOT, 13.6, STONE, FLAT, 'paint');
  parapet(out, [-33.8, -5.3, -31.7, 2.8], 'w', -5.3, 2.8, 13.6, 15.2, detail);
  parapet(out, [-33.8, -5.3, -31.7, 2.8], 'n', -33.8, -31.7, 13.6, 15.2, detail);
  windows(out, [-33.8, -5.3, -31.7, 2.8], [['w', [-3.4, 0.4], 9.4, 1.3, 2.6]], detail);
  for (const z of [-3.9, 1.4]) {
    lathe(out, 'cast', [-32.5, z], [[13.6, 1.1, 1.1], [18, 1.1, 1.1]], 8, CAST);
    if (detail > 0) crown(out, [-32.5, z], 1.25, 0.3, 18, 19.2, 6, detail, { slot: 'cast', color: CAST, sides: 8 });
  }
  chimney(out, [-30.6, -1.2], 16, 28, 2, detail, { r: 0.75, alongZ: true });
  const low = [[-31.6, -4.5], [-35.6, -4.5], [-37.1, -3], [-37.2, 4.3], [-34, 7], [-31.6, 7]];
  extrude(out, 'stone', low, FOOT, 6.6, STONE, { topSlot: 'paint', topColor: FLAT });
  const round = [[-23, -5], [-22.8, -14.8], [-23.7, -15.6], [-31, -15.6], [-31.9, -14.8], [-32, -12.8], [-33.6, -11.9], [-34.7, -10.4], [-34.7, -8.6], [-33.7, -7.2], [-32.3, -6.6], [-31.6, -5]];
  extrude(out, 'stone', round, FOOT, 6.8, STONE, { topSlot: 'paint', topColor: FLAT });
  for (const [ring, y] of [[low, 6.6], [round, 6.8]])
    for (let i = 0; i + 1 < ring.length; i++) {
      const F = wallFace(ring[i], ring[i + 1]);
      crenel(out, F, 0, F.length, y, y + 1.5, 0.4, detail);
      if (detail < 1 || F.length < 2.4) continue;
      const m = Math.max(1, Math.round(F.length / 4));
      for (let k = 0; k < m; k++) sash(out, F, { u: (F.length * (k + 0.5)) / m, low: 1.8, w: 1.3, h: 2.6 }, detail);
    }
}

/** The round Norman tower on the west: open at the top, its battlements stepped up to four heights. */
function norman(out, detail) {
  const at = [-31.9, 10.4],
    n = [8, 12, 20, 40][detail],
    R = 4.45,
    Q = 5;
  lathe(out, 'stone', at, [[FOOT, R, R], [21.2, R, R]], n, STONE, { capTop: false });
  lathe(out, 'cast', at, [[21.2, R, R], [22.6, Q, Q], [23.1, Q, Q]], n, CAST, { capTop: false });
  lathe(out, 'stone', at, [[23.1, Q, Q], [24.4, Q, Q]], n, STONE);
  sector(out, 'stone', at, Q - 0.5, Q, 0, 6.28319, 24.4, 27, STONE, n);
  crown(out, at, Q, 0.5, 27, 29, 16, detail, { lift: (a) => 1.7 * Math.max(0, Math.cos(4 * (a - 0.3))) });
  corbelRing(out, at, R, 20.9, 22.3, 0.5, detail > 2 ? 34 : 18, detail);
  chimney(out, [-29.6, 13], 24.4, 33, 2, detail, { r: 0.72 });
  if (detail < 1) return;
  for (const a of [1.75, 2.45, 3.15, 3.85]) for (const [y, h] of [[9.2, 2.8], [4, 3]]) sash(out, tangent(at, R * Math.cos(Math.PI / n), a), { u: 0, low: y, w: 1.4, h }, detail);
  for (const a of [2.1, 3.5, 4.4]) sash(out, tangent(at, R * Math.cos(Math.PI / n), a), { u: 0, low: 17.6, w: 1.1, h: 1.8, nx: 2, ny: 1 }, detail);
}

/** The terrace on its retaining wall, the stair down from it, and the garden with the fountain. */
function grounds(out, detail) {
  const edge = [[-39.3, 2], [-39.3, 29.9], [13.6, 30.1], [18.6, 30.1], [22.2, 29.7], [25.4, 28.3], [28.2, 26], [29.9, 23.4], [31, 20.5], [31.4, 17], [31.4, 12.8]];
  const DEEP = -7.5,
    FLOOR = 0.3,
    LOW = -3.9;
  extrude(out, 'stone', edge, DEEP, FLOOR, STONE, { topSlot: 'paint', topColor: PAVE });
  if (detail < 1) {
    extrude(out, 'stone', [[-15.2, 29], [35.5, 29], [35.5, 52], [-15.2, 52]], -10, LOW, STONE, { topSlot: 'paint', topColor: LAWN });
    abox(out, 'glass', [-11.4, LOW - 0.2, 38.8], [-3.9, LOW + 0.45, 49.2], WATER, { bottom: false });
    extrude(out, 'paint', [[-33.7, -33.2], [-33.7, -5], [3.8, -7], [3.8, -33.2]], -0.4, 0.3, PAVE);
    for (const [x0, x1] of [[-62, -48], [-33.6, 3.5], [17.8, 62]]) abox(out, 'stone', [x0, FOOT, -46.6], [x1, 2, -46], STONE, { bottom: false });
    return;
  }
  for (let i = 0; i + 1 < edge.length; i++) {
    const F = wallFace(edge[i], edge[i + 1]),
      L = F.length;
    if (detail < 2) {
      fbox(out, 'stone', F, 0, L, FLOOR, 1.3, -0.45, 0, STONE);
      continue;
    }
    const parts = i === 1 ? [[0, 43.3], [46.6, L]] : [[0, L]];
    for (const [a, b] of parts) {
      fbox(out, 'stone', F, a, b, FLOOR, 1.15, -0.45, 0, STONE);
      if (detail > 1) fbox(out, 'cast', F, a, b, 1.15, 1.35, -0.55, 0.1, CAST, { bottom: true });
    }
    if (detail > 1) course(out, F, 0, L, -1.3, -1, 0.16, CAST, 'cast');
  }
  // Two small bastions standing out of the wall.
  for (const [x, w] of [[-7.9, 1.4], [14.9, 1.3]]) {
    const F = facade([x, 30], [1, 0]);
    fbox(out, 'stone', F, -w, w, -2.4, 1.15, 0, 1, STONE, { bottom: true });
    if (detail > 1) fbox(out, 'cast', F, -w - 0.1, w + 0.1, 1.15, 1.4, 0, 1.1, CAST, { bottom: true });
  }
  // The stair along the foot of the wall.
  const n = [1, 3, 9, 20][detail],
    F = facade([0, 32.6], [1, 0]);
  fbox(out, 'stone', F, 4, 7.4, DEEP, FLOOR, -2.6, 0, STONE);
  for (let i = 0; i < n; i++) {
    const x = 4 - (5.5 * i) / n,
      Y = FLOOR + ((LOW - FLOOR) * (i + 1)) / (n + 1);
    fbox(out, 'stone', F, x - 5.5 / n, x, DEEP, Y, -2.6, 0, PAVE);
  }
  if (detail > 1) for (const [a, b, y] of [[4, 7.4, FLOOR], [1.2, 4, -1.1], [-1.5, 1.2, -3.1]]) fbox(out, 'stone', F, a, b, y - 2, y + 1, 0, 0.4, STONE, { bottom: true });
  // The garden below: lawn, paths, the long basin and its jet.
  extrude(out, 'stone', [[-15.2, 29], [35.5, 29], [35.5, 52], [-15.2, 52]], -10, LOW, STONE, { topSlot: 'paint', topColor: LAWN });
  const path = (x0, z0, x1, z1) => abox(out, 'paint', [x0, LOW - 0.2, z0], [x1, LOW + 0.12, z1], PAVE, { bottom: false });
  path(-15.2, 33.4, 35.5, 36.4);
  if (detail > 1) path(-15.2, 50.2, 35.5, 52);
  if (detail > 1) for (const x of [-14.3, -1.3, 31.3]) path(x - 0.9, 36.4, x + 0.9, 50.2);
  for (const [a, b] of [[[-15.2, 52], [35.5, 52]], [[35.5, 52], [35.5, 31]], [[-15.2, 31], [-15.2, 52]]]) fbox(out, 'stone', wallFace(a, b), 0, wallFace(a, b).length, LOW, LOW + 0.9, -0.4, 0, STONE);
  const pool = [[-11.4, 40], [-10, 38.8], [-5.3, 38.8], [-3.9, 40], [-3.9, 47.6], [-5.3, 49.2], [-10, 49.2], [-11.4, 47.6]];
  const inner = pool.map(([x, z]) => [-7.65 + (x + 7.65) * 0.88, 44 + (z - 44) * 0.91]);
  extrude(out, 'cast', pool, LOW - 0.2, LOW + 0.55, CAST, { holes: detail > 1 ? [inner] : [] });
  if (detail > 1) extrude(out, 'glass', inner, LOW - 0.3, LOW + 0.34, WATER);
  else fan(out, 'glass', inner.map(([x, z]) => [x, LOW + 0.7, z]).reverse(), WATER);
  if (detail > 0) lathe(out, 'paint', [-7.65, 44], [[LOW + 0.3, 0.5, 0.5], [LOW + 1.4, 0.16, 0.16], [LOW + 6.5, 0.2, 0.2], [LOW + 7.4, 0, 0]], 6, FOAM);
  // The round fountain of the entrance court, the court itself and the wall to the street.
  const c = [-15, -39];
  sector(out, 'stone', c, 2.75, 3.3, 0, 6.28319, FOOT, 0.75, STONE, [8, 8, 20, 32][detail]);
  lathe(out, 'glass', c, [[-0.3, 2.8, 2.8], [0.5, 2.8, 2.8]], detail < 2 ? 8 : 16, WATER);
  lathe(out, 'stone', c, [[0, 1.2, 1.2], [1.7, 1.1, 1.1]], [6, 8, 12, 16][detail], STONE);
  if (detail > 1) lathe(out, 'paint', c, [[1.7, 0.3, 0.3], [2.8, 0.12, 0.12], [3, 0, 0]], 6, FOAM);
  extrude(out, 'paint', [[-33.7, -33.7], [-33.7, -5], [3.8, -7], [3.8, -33.2], [-1.1, -32.5], [-13.4, -31.7], [-16.5, -31.7], [-29.3, -32.6]], -0.4, 0.3, PAVE);
  const road = facade([0, -46.6], [-1, 0]);
  for (const [a, b] of [[-62, -17.8], [-3.5, 33.6], [48, 62]]) {
    fbox(out, 'stone', road, a, b, FOOT, 1.9, -0.5, 0, STONE);
    if (detail > 1) fbox(out, 'cast', road, a, b, 1.9, 2.1, -0.6, 0.1, CAST, { bottom: true });
    if (detail > 1) for (const u of [a, b]) fbox(out, 'cast', road, u - 0.6, u + 0.6, FOOT, 2.9, -0.85, 0.35, CAST);
  }
}

/** The parking deck west of the castle: its upper level at the height of the court, one open level showing where the hill falls away. */
function garage(out, detail) {
  const [x0, z0, x1, z1] = [-88, -6, -52, 37.8],
    Y = (z) => 0.4 - 0.7 * ((z - z0) / (z1 - z0)),
    BASE = -9;
  const plane = (a, c, b, d, up, color) => quad4(out, 'paint', [a, Y(d) + up, d], [b, Y(d) + up, d], [b, Y(c) + up, c], [a, Y(c) + up, c], color);
  plane(x0, z0, x1, z1, 0, FLAT);
  // The way in from the car park, a little block standing forward of the north side.
  extrude(out, 'cast', [[-77, z0], [-73, -9], [-66, -9], [-63, z0]], BASE, 0.4, CAST, { topSlot: 'paint', topColor: FLAT });
  const H = 1,
    t = 0.25;
  // Each side: parapet, the edge of the deck, the open level behind its piers and the wall under it.
  const side = (F, w, a, b, gap) => {
    const quad = (u, v, lo, hi, d, slot, color) => quad4(out, slot, F.P(u, a + ((b - a) * u) / w + lo, d), F.P(v, a + ((b - a) * v) / w + lo, d), F.P(v, a + ((b - a) * v) / w + hi, d), F.P(u, a + ((b - a) * u) / w + hi, d), color);
    for (const [u, v] of gap ? [[0, gap[0]], [gap[1], w]] : [[0, w]]) {
      quad(u, v, -0.7, H, 0, 'cast', CAST);
      if (detail > 0) {
        quad4(out, 'cast', F.P(v, a + ((b - a) * v) / w - 0.1, -t), F.P(u, a + ((b - a) * u) / w - 0.1, -t), F.P(u, a + ((b - a) * u) / w + H, -t), F.P(v, a + ((b - a) * v) / w + H, -t), CAST);
        quad4(out, 'cast', F.P(u, a + ((b - a) * u) / w + H, 0), F.P(v, a + ((b - a) * v) / w + H, 0), F.P(v, a + ((b - a) * v) / w + H, -t), F.P(u, a + ((b - a) * u) / w + H, -t), CAST);
        for (const [m, d] of [[u, 0], [v, 1]]) {
          const y = a + ((b - a) * m) / w,
            p = [F.P(m, y - 0.1, -t), F.P(m, y - 0.1, 0), F.P(m, y + H, 0), F.P(m, y + H, -t)];
          quad4(out, 'cast', ...(d ? p.reverse() : p), CAST);
        }
      }
    }
    if (gap) return quad(0, w, BASE, -0.7, 0, 'cast', CAST);
    quad(0, w, -3.7, -0.7, detail > 0 ? -1.2 : 0, 'paint', DARK);
    quad4(out, 'cast', F.P(0, BASE, 0), F.P(w, BASE, 0), F.P(w, b - 2.7, 0), F.P(0, a - 2.7, 0), CAST);
    if (detail < 1) return;
    quad4(out, 'cast', F.P(0, a - 2.7, 0), F.P(w, b - 2.7, 0), F.P(w, b - 2.7, -1.2), F.P(0, a - 2.7, -1.2), CAST);
    quad4(out, 'cast', F.P(w, b - 0.7, 0), F.P(0, a - 0.7, 0), F.P(0, a - 0.7, -1.2), F.P(w, b - 0.7, -1.2), CAST);
    const n = Math.round(w / (detail > 1 ? 5.4 : 10.8));
    for (let i = 0; i <= n; i++) {
      const u = 0.3 + ((w - 0.6) * i) / n,
        y = a + ((b - a) * u) / w;
      fbox(out, 'cast', F, u - 0.3, u + 0.3, y - 2.8, y - 0.6, -1.2, -0.05, CAST);
    }
  };
  side(facade([x0, z1], [1, 0]), x1 - x0, Y(z1), Y(z1));
  side(facade([x1, z1], [0, -1]), z1 - z0, Y(z1), Y(z0));
  side(facade([x0, z0], [0, 1]), z1 - z0, Y(z0), Y(z1));
  side(facade([x1, z0], [-1, 0]), x1 - x0, Y(z0), Y(z0), [13.6, 21.6]);
  if (detail < 2) return;
  // Bays in two double rows, and lamps down the middle.
  const n = detail > 2 ? 16 : 0;
  for (const [a, b] of [[-87.4, -82.2], [-75.6, -70.3], [-69.7, -64.4], [-57.8, -52.6]]) for (let i = 0; i <= n && n; i++) plane(a, z0 + 1 + i * 2.6, b, z0 + 1.12 + i * 2.6, 0.03, FOAM);
  if (n) for (const z of [3, 17, 31]) lathe(out, 'paint', [-70, z], [[0, 0.12, 0.12], [7, 0.08, 0.08], [7.05, 0.4, 0.4], [7.3, 0.3, 0.3]], 6, DARK);
}

function build(out, detail) {
  hall(out, detail);
  northBay(out, detail);
  entrance(out, detail);
  loggia(out, detail);
  eastWing(out, detail);
  tallBlock(out, detail);
  conservatory(out, detail);
  westWing(out, detail);
  grounds(out, detail);
  garage(out, detail);
}
/** The whole castle from kilometres away. */
function skyline(out) {
  const b = (x0, z0, x1, z1, Y, color = STONE, top = FLAT, y = FOOT, slot = 'stone') => {
    const f = faces([x0, z0, x1, z1]);
    for (const [s, p, q] of [['n', x0, x1], ['s', x0, x1], ['e', z0, z1], ['w', z0, z1]]) {
      const [m, n] = [on(s, p), on(s, q)].sort((i, j) => i - j);
      flat(out, slot, f[s], m, n, y, Y, 0, color);
    }
    quad4(out, slot, [x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0], top);
  };
  const glass = (box, rows) => {
    const f = faces(box);
    for (const [s, m, w, y, Y] of rows) flat(out, 'glass', f[s], on(s, m) - w / 2, on(s, m) + w / 2, y, Y, 0.3, GLASS);
  };
  hall(out, 0);
  b(-23.2, -8.4, -6.9, 0.8, 16.8);
  glass([-23.2, -8.4, -6.9, 0.8], [['n', -17.2, 4.6, 3.7, 9.7], ['n', -17.2, 4.6, 11.6, 13.9]]);
  b(-12.2, -11.7, -5.3, -4.8, 21.6);
  b(-12.9, -12.4, -4.6, -4.1, 25.2, CAST, FLAT, 21.6, 'cast');
  b(-12.5, -18, -5, -11.6, 9);
  glass([-12.5, -18, -5, -11.6], [['n', -8.75, 3.6, 0, 4.2]]);
  b(-5.3, -7.5, 3.6, 0.8, 12.8);
  glass([-5.3, -7.5, 3.6, 0.8], [['n', -2.9, 2.4, 6.4, 9.8], ['n', 1.3, 2.4, 6.4, 9.8]]);
  pitched(out, [3.6, -21.7, 18.4, -3], 14.4, 18.6, 11, false);
  b(18.3, -21, 20.8, -12.4, 14.6);
  b(3.9, -24.7, 9.2, -21.7, 6.6);
  glass([3.6, -21.7, 18.4, -3], [['n', 14.2, 7, 2.2, 5.8], ['n', 13, 9, 8.6, 11.4], ['e', -9, 5, 9.2, 11.8], ['w', -13.8, 9, 8.3, 11]]);
  glass([18.3, -21, 20.8, -12.4], [['e', -17, 6, 5, 7.4], ['e', -17, 6, 9.2, 11.8]]);
  pitched(out, [3.1, -4.8, 18.9, 18.8], 18.4, 24.4, 10.6, true);
  for (const s of [1, -1]) {
    const x = s > 0 ? 18.95 : 3.05,
      p = [[x, 18, 1.2 + s * 5], [x, 18, 1.2 - s * 5], [x, 24.4, 1.2]],
      back = [10.6, 24.4, 1.2];
    tri(out, 'stone', ...p, STONE);
    tri(out, 'tile', p[2], p[1], back, TILE);
    tri(out, 'tile', p[0], p[2], back, TILE);
  }
  glass([3.1, -4.8, 18.9, 18.8], [['e', 6, 12, 9.2, 11.7], ['e', 5, 10, 13.3, 15.8], ['s', 10.4, 6, 12.6, 15.2], ['s', 10.4, 6, 9.2, 10.7]]);
  const round = (at, layers, n, color, slot = 'stone', o = {}) => lathe(out, slot, at, layers.map(([y, r]) => [y, r, r]), n, color, o);
  round([18.6, -3.4], [[5, 1.6], [19, 2.2], [22.8, 0]], 6, CAST, 'cast', { capBottom: true });
  round([4.5, 17.5], [[FOOT, 3.3], [19.7, 3.3]], 4, STONE);
  round([4.5, 17.5], [[19.7, 3.7], [26.2, 0]], 4, TILE, 'tile');
  const s = [18.1, 18.9];
  round(s, [[FOOT, 5], [14.3, 5]], 10, BUFF, 'cast', { capTop: false });
  round(s, [[14.3, 4.85], [22.6, 5], [23.2, 5.9], [31.8, 5.9]], 10, STONE);
  round(s, [[31.8, 3.7], [35.4, 3.7]], 8, CAST, 'cast', { capTop: false });
  round(s, [[35, 3.4], [40.4, 0]], 8, TILE, 'tile');
  round(s, [[6.6, 5.15], [9.6, 5.15]], 10, GLASS, 'glass', { capTop: false });
  b(3, 18.6, 14.4, 24.3, 7.4, CAST, FLAT, FOOT, 'cast');
  glass([3, 18.6, 14.4, 24.3], [['s', 8.7, 9, 0.4, 3.6]]);
  const end = [[18.8, 12.9], [33.2, 12.9], [33.2, 9.3], [36.8, 7.4], [36.8, 3.2], [33.2, 1.3], [33.2, -2.3], [18.8, -2.3]];
  extrude(out, 'cast', end, -5, 8.6, CAST, { topSlot: 'paint', topColor: FLAT });
  glass([18.8, -2.3, 33.2, 12.9], [['s', 26, 12, 0.6, 5], ['n', 26, 12, 0.6, 5]]);
  pitched(out, [-31.8, -5.3, -19.2, 23.6], 15.8, 20.8, -26.2, true);
  glass([-31.8, -5.3, -19.2, 23.6], [['s', -27, 5, 10.2, 12.8], ['s', -27, 5, 5.8, 8.6], ['s', -26, 4, 0.3, 3.6], ['w', 19, 5, 9.6, 12.2], ['n', -27, 6, 9.9, 12.6]]);
  round([-20.3, 22.8], [[3.6, 1], [5.6, 2.2], [20, 2.2], [20, 2.4], [24, 2]], 7, STONE, 'stone', { capBottom: true });
  b(-32.6, 21.4, -29.6, 24.4, 17, CAST, CAST, 10.6, 'cast');
  round([-31.1, 22.9], [[17, 1.2], [22.6, 0]], 5, CAST, 'cast');
  round([-31.9, 10.4], [[FOOT, 4.45], [21.4, 4.45], [22.4, 5], [28.6, 5]], 10, STONE);
  b(-33.8, -5.3, -31.7, 2.8, 15);
  extrude(out, 'stone', [[-31.6, -4.5], [-35.6, -4.5], [-37.2, -3], [-37.2, 4.3], [-34, 7], [-31.6, 7]], FOOT, 7.8, STONE, { topColor: FLAT });
  extrude(out, 'stone', [[-23, -5], [-23, -15.6], [-31.9, -15.6], [-34.7, -11], [-33.7, -7], [-31.6, -5]], FOOT, 8, STONE, { topColor: FLAT });
  for (const [x, z, y, Y, w] of [[10.4, -20.9, 17, 24.4, 0.9], [18.1, 1.2, 23, 28.8, 0.9], [9, 13.8, 21, 30.6, 0.9], [18.6, 13.6, 24, 36.8, 0.9], [-24.2, -2.4, 17, 24.4, 1.3], [-30.6, -1.2, 15, 28, 1], [-29.6, 13, 28, 33, 0.9]]) b(x - w, z - w, x + w, z + w, Y, CAST, CAST, y, 'cast');
  grounds(out, 0);
  garage(out, 0);
}

/** A bar h high laid from a to b ([u, y] of its lower edge) on a wall, between depths d0 and d1: a raking cornice. */
function rake(out, slot, F, a, b, h, d0, d1, color) {
  const [p, q] = a[0] < b[0] ? [a, b] : [b, a];
  const v = (c, up, d) => F.P(c[0], c[1] + up, d);
  quad4(out, slot, v(p, 0, d1), v(q, 0, d1), v(q, h, d1), v(p, h, d1), color);
  quad4(out, slot, v(p, h, d1), v(q, h, d1), v(q, h, d0), v(p, h, d0), color);
  quad4(out, slot, v(p, 0, d0), v(q, 0, d0), v(q, 0, d1), v(p, 0, d1), color);
  quad4(out, slot, v(p, 0, d0), v(p, 0, d1), v(p, h, d1), v(p, h, d0), color);
  quad4(out, slot, v(q, 0, d1), v(q, 0, d0), v(q, h, d0), v(q, h, d1), color);
}

/** A pediment standing on a cornice: a tympanum set back and two raking cornices with blocks under them. */
function pediment(out, F, u, w, y, rise, { d = 0, out: o = 1, back = -1, h = 0.8, color = PALE, field = color, blocks = 0, slot = 'trim' }, detail) {
  gable(out, F, u, w - o * 0.4, y, rise * (1 - (o * 0.4) / w), d, field, slot, back);
  for (const s of [-1, 1]) {
    const k = rise / w;
    rake(out, slot, F, [u + s * w, y], [u, y + rise], h, back, d + o, color);
    if (detail > 1) rake(out, slot, F, [u + s * (w - h / k * 0.6), y], [u, y + rise - h * 0.6], h * 0.62, d - 0.05, d + o * 0.45, color);
    if (detail < 3 || !blocks) continue;
    const n = Math.round(w / blocks);
    for (let i = 1; i < n; i++) {
      const c = w - ((w - 0.2) * (i + 0.3)) / n;
      rake(out, slot, F, [u + s * (c + blocks * 0.2), y + rise - k * (c + blocks * 0.2) - 0.26], [u + s * (c - blocks * 0.2), y + rise - k * (c - blocks * 0.2) - 0.26], 0.3, d, d + o * 0.85, color);
    }
  }
}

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

