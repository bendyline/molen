/**
 * King Street Station, Seattle (Reed & Stem, 1904-1906; restored 2003-2013): an L of dark red brick with white terracotta and hipped roofs of
 * green tile, and in its corner a clock tower after the campanile of St Mark's in Venice. The station stands between two levels: King Street
 * and the tracks below, and the plaza on Jackson Street one storey higher, under a red sign on the roof.
 *
 * Frame (footprint.json): +X is east (the tracks), +Z south, the plaza lies to the north. Y = 0 is the pavement of King Street, 5.4 m above
 * sea level; the plaza is at Y = 6.3. Heights of walls, roofs, canopies and tower come from the public lidar survey of 2021.
 *
 * `sweep` runs a moulding, given as [metres out, height] points, round a ring of walls; `WALLS` holds the six fronts of the station with
 * their bays: end pavilions with one tall white-framed light, and between them windows in two rows between brick pilasters.
 */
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
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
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
/** Four corners that need not lie in one plane. */
function warp(out, slot, [a, b, c, d], dir, color) {
  const v = [b, c, d].map((p) => p.map((x, i) => x - a[i]));
  const same = (p, q) => Math.hypot(...p.map((x, i) => x - q[i])) < 1e-3;
  if (same(a, b)) return face(out, slot, [b, c, d], dir, color);
  if (same(c, d)) return face(out, slot, [a, b, c], dir, color);
  if (same(b, c)) return face(out, slot, [a, b, d], dir, color);
  if (same(d, a)) return face(out, slot, [a, b, c], dir, color);
  const det = v[0][0] * (v[1][1] * v[2][2] - v[1][2] * v[2][1]) - v[0][1] * (v[1][0] * v[2][2] - v[1][2] * v[2][0]) + v[0][2] * (v[1][0] * v[2][1] - v[1][1] * v[2][0]);
  if (Math.abs(det) < 2e-3) return face(out, slot, [a, b, c, d], dir, color);
  face(out, slot, [a, b, c], dir, color);
  face(out, slot, [a, c, d], dir, color);
}
/** An open-ended bar of `n` sides from a to b. */
function bar(out, slot, a, b, w, color, n = 4) {
  const v = b.map((x, i) => x - a[i]),
    l = Math.hypot(...v);
  if (l < 1e-6) return;
  const t = v.map((x) => x / l),
    r = Math.abs(t[1]) < 0.95 ? [t[2], 0, -t[0]] : [1, 0, 0],
    k = Math.hypot(...r),
    s = r.map((x) => x / k),
    q = [t[1] * s[2] - t[2] * s[1], t[2] * s[0] - t[0] * s[2], t[0] * s[1] - t[1] * s[0]];
  const h = w / 2 / Math.cos(Math.PI / n);
  const R = (c, i) => {
    const e = ((i + 0.5) / n) * 2 * Math.PI;
    return c.map((x, j) => x + (s[j] * Math.cos(e) + q[j] * Math.sin(e)) * h);
  };
  for (const i of range(n)) quad4(out, slot, R(a, i), R(a, i + 1), R(b, i + 1), R(b, i), color);
}
/** An upright prism over a ring, from y to Y. */
const mass = (out, slot, ring, y, Y, color, { roof = color, roofSlot = slot, top = true, bottom = false } = {}) => extrude(out, slot, ring, y, Y, color, { topSlot: roofSlot, topColor: roof, top, bottom });
/** The outward direction of a wall. */
const look = (F) => [F.normal[0], 0, F.normal[1]];
/** A flat rectangle on a wall. */
const plate = (out, slot, F, a, b, y, Y, d, color) => face(out, slot, [F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d)], look(F), color);
/** An arched opening's outline on a wall, [u, y], from its left foot over the head to its right foot; `rise` 0 is flat. */
function head(u, half, low, spring, rise, n) {
  const p = [[u - half, low], [u - half, spring]];
  if (rise > 0) for (let i = 1; i < n; i++) { const a = Math.PI * (1 - i / n); p.push([u + half * Math.cos(a), spring + rise * Math.sin(a)]); }
  p.push([u + half, spring], [u + half, low]);
  return p;
}
const GLYPH = {
  A: '0026 2640 1232', B: '0006 0636 3645 4544 4433 3303 3342 4241 4130 3000', C: '4536 3616 1605 0501 0110 1030 3041', D: '0006 0626 2644 4442 4220 2000',
  E: '4000 0006 0646 0333', F: '0006 0646 0333', G: '4536 3616 1605 0501 0110 1030 3041 4143 4323', H: '0006 4046 0343', I: '2026', J: '4641 4130 3010 1001', K: '0006 0246 1340',
  L: '0600 0040', M: '0006 0623 2346 4640', N: '0006 0640 4046', O: '1030 3041 4145 4536 3616 1605 0501 0110', P: '0006 0636 3645 4544 4433 3303', Q: '1030 3041 4145 4536 3616 1605 0501 0110 2240',
  R: '0006 0636 3645 4544 4433 3303 2340', S: '4536 3616 1605 0504 0413 1333 3342 4241 4130 3010 1001', T: '2026 0646', U: '0601 0110 1030 3041 4146', V: '0620 2046', W: '0610 1023 2330 3046', X: '0046 0640', Y: '0623 2346 2320', Z: '0646 4600 0040',
  '1': '2026 2615', '8': '1030 3041 4142 4233 3313 1304 0405 0516 1636 3645 4544 4433 1302 0201 0110', '.': '2021', '-': '1333', "'": '2624',
};
/** Writes `text` through map(u, v) → point, u centered, v up from 0; `size` the letters' height. */
function write(out, slot, map, text, size, color, dir, { weight = 0.17, gap = 1.1 + weight * 6, narrow = 1 } = {}) {
  const k = (size / 6) * narrow,
    r = size / 6,
    adv = 4 * k + gap * r,
    w = (size * weight) / 2,
    width = (c) => (c === ' ' ? 0.55 : "I.1'".includes(c) ? 0.62 : 1) * adv;
  let u = -([...text].reduce((s, c) => s + width(c), 0) - gap * r) / 2;
  for (const c of text) {
    const thin = "I.1'".includes(c) ? 1 : 0;
    for (const s of (GLYPH[c] ?? '').split(' ').filter(Boolean)) {
      const [a, b, e, f] = [...s].map(Number),
        [x0, y0, x1, y1] = [u + (a - thin) * k, b * r, u + (e - thin) * k, f * r],
        l = Math.hypot(x1 - x0, y1 - y0),
        [tx, ty] = [((x1 - x0) / l) * w, ((y1 - y0) / l) * w];
      const q = [[x0 - tx - ty, y0 - ty + tx], [x0 - tx + ty, y0 - ty - tx], [x1 + tx + ty, y1 + ty - tx], [x1 + tx - ty, y1 + ty + tx]];
      face(out, slot, q.map(([x, y]) => map(x, y + w)), dir, color);
    }
    u += width(c);
  }
}

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.4, steps);
  const top = head.map(([a, y]) => [u + a, spring + y]);
  return spring - low < 1e-3 ? top : [[u - half, low], ...top, [u + half, low]];
}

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

/** A wall with round-headed openings through it: its face, the soffits, and nothing behind. */
function arcade(out, slot, F, u0, u1, y0, y1, arches, d, depth, steps, color, inside = color) {
  let at = u0;
  for (const { u, half, spring } of arches) {
    flat(out, slot, F, at, u - half, y0, y1, d, color);
    const p = arch({ u, half, low: y0, spring, round: true }, steps);
    for (let i = 0; i + 1 < p.length; i++) if (p[i + 1][0] - p[i][0] > 1e-6) quad4(out, slot, F.P(...p[i], d), F.P(...p[i + 1], d), F.P(p[i + 1][0], y1, d), F.P(p[i][0], y1, d), color);
    reveal(out, slot, F, p, p, d, d - depth, inside);
    at = u + half;
  }
  flat(out, slot, F, at, u1, y0, y1, d, color);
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

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.85 },
  tile: { slot: 'roof', graph: 'slate', roughness: 0.6 },
  sheet: { slot: 'door', graph: 'metal_painted', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};
const BRICK = rgb('7e5d53'),
  BRICK2 = rgb('73544b'),
  TOWER = rgb('705850'),
  TOWER2 = rgb('644e46'),
  PALE = rgb('d8d5cb'),
  STONE = rgb('c9c5ba'),
  SHADE = rgb('8f8c84'),
  TILE = rgb('5f6b57'),
  RIDGE = rgb('727c69'),
  SLATE = rgb('5b4c52'),
  METAL = rgb('b9bdbc'),
  SOFFIT = rgb('cfcdc5'),
  FASCIA = rgb('5c6563'),
  IRON = rgb('2f3e39'),
  GLASS = rgb('46525a'),
  DOOR = rgb('5b4a3e'),
  SASH = rgb('d3d2cb'),
  DIAL = rgb('a3a998'),
  DIAL2 = rgb('b1b6a5'),
  BLACK = rgb('2a2c30'),
  SIGN = rgb('a9423d'),
  PAVE = rgb('cbbfad'),
  JOINT = rgb('bcb09f'),
  WALK = rgb('a9a79f'),
  LAMP = rgb('ece9dd'),
  PARASOL = rgb('c2a269'),
  LEAF = rgb('5d664b');
const OVER = ['glass', 'trim', 'sheet', 'tile', 'brick'];

/** The ring moved out by d; every corner is square. */
const off = (ring, d) => ring.map((p, i) => {
  const n = [ring.at(i - 1), p, ring[(i + 1) % ring.length]].slice(0, 2).map((a, k) => wallFace(a, k ? ring[(i + 1) % ring.length] : p).normal);
  return [p[0] + d * (n[0][0] + n[1][0]), p[1] + d * (n[0][1] + n[1][1])];
});
/** A moulding round a ring of walls: `profile` runs from below to above as [metres out, height]. */
function sweep(out, slot, ring, profile, color) {
  for (let k = 0; k + 1 < profile.length; k++) {
    const [[d, y], [e, Y]] = [profile[k], profile[k + 1]], a = off(ring, d), b = off(ring, e);
    ring.forEach((p, i) => {
      const j = (i + 1) % ring.length, n = wallFace(p, ring[j]).normal;
      face(out, slot, [[a[i][0], y, a[i][1]], [a[j][0], y, a[j][1]], [b[j][0], Y, b[j][1]], [b[i][0], Y, b[i][1]]], [n[0] * (Y - y), d - e, n[1] * (Y - y)], color);
    });
  }
}
/** A square ring round the tower's axis. */
const AX = [1.1, -5.25];
const square = (h) => [[AX[0] - h, AX[1] + h], [AX[0] + h, AX[1] + h], [AX[0] + h, AX[1] - h], [AX[0] - h, AX[1] - h]];
/** The four sides of a square of half width h; u = 0 is the middle. */
const sides = (h) => [[0, 1], [1, 0], [0, -1], [-1, 0]].map(([x, z]) => facade([AX[0] + x * h, AX[1] + z * h], [z, -x]));

const RING = [[-13.25, 22.75], [28.75, 22.75], [28.75, -32.75], [5, -32.75], [5, -1.5], [-13.25, -1.5]];
const PAV = 5.6; // the width of an end pavilion
/** Each front: its bays, how many, pavilions at its start and end, and how much of it can be seen (the tower hides the rest). */
const WALLS = [
  { n: 7, pav: [1, 1], low: 0 },
  { n: 10, pav: [1, 1], low: 0 },
  { n: 3, pav: [1, 1], low: 6.3 },
  { n: 4, pav: [1, 0], low: 6.3, upTo: 22.8 },
  { n: 1, pav: [0, 1], low: 0, from: 8.65 },
  { n: 3, pav: [1, 1], low: 0 },
].map((w, i) => ({ ...w, F: wallFace(RING[i], RING[(i + 1) % 6]) }));
const TOP = 13.05; // the foot of the entablature

function walls(out, detail) {
  const near = detail > 1, fine = detail > 2;
  sweep(out, 'brick', RING, [[0, -1.4], [0, TOP]], BRICK);
  // Entablature, cornice, blocking course, brick attic and coping.
  sweep(out, 'trim', RING, !detail ? [[0, TOP], [0.4, 14.6], [1.05, 15], [0.35, 15.75], [0.25, 15.75]] : near
    ? [[0, TOP], [0.34, TOP], [0.34, 13.6], [0.42, 13.6], [0.42, 14.3], [0.55, 14.42], [0.55, 14.8], [1, 14.8], [1, 15.05], [1.1, 15.25], [0.4, 15.3], [0.4, 15.75], [0.25, 15.75]]
    : [[0, TOP], [0.38, TOP], [0.38, 14.6], [1.05, 14.8], [1.05, 15.25], [0.35, 15.3], [0.35, 15.75], [0.25, 15.75]], PALE);
  sweep(out, 'brick', RING, [[0.25, 15.75], [0.25, 16.5]], BRICK2);
  sweep(out, 'trim', RING, [[0.25, 16.5], [0.4, 16.5], [0.4, 16.75], [-1, 16.75]], STONE);
  for (const { F, n, pav, low, upTo, from = 0 } of WALLS) {
    const L = upTo ?? F.length, a = from + (pav[0] ? PAV : 0), b = L - (pav[1] ? PAV : 0), w = (b - a) / n;
    if (fine) for (const k of range(Math.round((L - from) / 1.1))) { const u = from + ((k + 0.5) * (L - from)) / Math.round((L - from) / 1.1); fbox(out, 'trim', F, u - 0.24, u + 0.24, 14.48, 14.8, 0.5, 0.94, PALE, { bottom: true }); }
    for (const k of range(n)) bay(out, F, a + w * (k + 0.5), low, detail);
    // Pilasters between the bays, with white caps and feet.
    if (near) for (const k of range(n + 1)) {
      if ((k === 0 && pav[0]) || (k === n && pav[1])) continue;
      const u = Math.min(Math.max(a + w * k, from + 0.5), L - 0.5);
      rib(out, 'brick', F, u - 0.5, u + 0.5, low, 12.5, 0, 0.2, BRICK2);
      course(out, F, u - 0.56, u + 0.56, 12.45, TOP + 0.02, 0.3, PALE);
      course(out, F, u - 0.56, u + 0.56, 6.2, 6.75, 0.3, PALE);
    }
    pav.forEach((on, e) => on && pavilion(out, F, e ? L - PAV : from, low, detail));
  }
}

/** One bay: an upper window under a flat arch with its keystone, a lower one under a plain white lintel, and an opening on King Street. */
function bay(out, F, u, low, detail) {
  const fine = detail > 2;
  for (const [y, Y] of [[10.3, 12.45], [7.05, 8.7]]) {
    plate(out, 'glass', F, u - 0.95, u + 0.95, y, Y, 0.05, GLASS);
    if (!detail) continue;
    if (detail < 2) { plate(out, 'trim', F, u - 1.15, u + 1.15, Y, Y + 0.5, 0.12, PALE); continue; }
    fbox(out, 'trim', F, u - 1.15, u + 1.15, y - 0.28, y, 0, 0.24, PALE, { bottom: true });
    if (y > 9) {
      const p = [[u - 1.05, Y], [u + 1.05, Y], [u + 1.32, TOP - 0.05], [u - 1.32, TOP - 0.05]];
      face(out, 'trim', p.map(([a, v]) => F.P(a, v, 0.16)), look(F), PALE);
      if (fine) reveal(out, 'trim', F, [p[3], p[0], p[1], p[2]], [p[3], p[0], p[1], p[2]], 0, 0.16, PALE);
      fbox(out, 'trim', F, u - 0.22, u + 0.22, Y - 0.06, TOP + 0.1, 0, 0.42, PALE, { bottom: true });
    } else fbox(out, 'trim', F, u - 1.12, u + 1.12, Y, Y + 0.5, 0, 0.16, PALE, { bottom: true });
    // The frame, the mullion and the meeting rail.
    for (const e of [-1, 1]) flat(out, 'trim', F, u + e * 0.88 - 0.09, u + e * 0.88 + 0.09, y, Y, 0.1, SASH);
    flat(out, 'trim', F, u - 0.07, u + 0.07, y, Y, 0.1, SASH);
    if (y > 9) flat(out, 'trim', F, u - 0.95, u + 0.95, (y + Y) / 2 - 0.06, (y + Y) / 2 + 0.06, 0.12, SASH);
    if (fine) flat(out, 'trim', F, u - 0.95, u + 0.95, Y - 0.1, Y, 0.11, SASH);
  }
  if (low || !detail) return;
  // Street level, under the canopies: glazed doors in a white frame.
  plate(out, 'glass', F, u - 1.25, u + 1.25, 0.05, 3.5, 0.05, GLASS);
  if (detail < 2) return;
  fbox(out, 'trim', F, u - 1.6, u + 1.6, 3.5, 3.95, 0, 0.18, STONE, { bottom: true });
  for (const e of [-1, 1]) rib(out, 'trim', F, u + e * 1.42 - 0.18, u + e * 1.42 + 0.18, 0, 3.5, 0, 0.14, STONE);
  plate(out, 'trim', F, u - 1.25, u + 1.25, 2.45, 2.62, 0.1, DOOR);
  for (const e of [-0.62, 0, 0.62]) plate(out, 'trim', F, u + e - 0.06, u + e + 0.06, 0.05, 3.5, 0.09, DOOR);
}

/** An end pavilion: brick standing forward, and a tall white frame round a window above and a panel or window below. */
function pavilion(out, F, a, low, detail) {
  const u = a + PAV / 2, [lo, hi] = [6.3, TOP];
  plate(out, 'glass', F, u - 0.72, u + 0.72, 10.2, 12.35, 0.06, GLASS);
  if (low) plate(out, 'glass', F, u - 0.72, u + 0.72, 7.05, 8.75, 0.06, GLASS);
  if (!detail) return;
  if (detail < 2) {
    for (const e of [-1, 1]) plate(out, 'trim', F, u + e * 1.05 - 0.33, u + e * 1.05 + 0.33, lo, hi, 0.16, PALE);
    return;
  }
  for (const [p, q] of [[a, u - 1.38], [u + 1.38, a + PAV]]) fbox(out, 'brick', F, p, q, low, hi, 0, 0.2, BRICK2);
  for (const e of [-1, 1]) fbox(out, 'trim', F, u + e * 1.05 - 0.33, u + e * 1.05 + 0.33, lo, hi, 0, 0.34, PALE);
  fbox(out, 'trim', F, u - 0.72, u + 0.72, 12.35, hi, 0, 0.3, PALE, { bottom: true });
  fbox(out, 'trim', F, u - 0.2, u + 0.2, 12.25, hi + 0.1, 0, 0.5, PALE, { bottom: true });
  for (const e of [-1, 1]) fbox(out, 'trim', F, u + e * 1.1 - 0.42, u + e * 1.1 + 0.42, 12.55, hi, 0, 0.42, PALE, { bottom: true });
  for (const [y, Y] of [[9.95, 10.2], [8.75, 9.05]]) fbox(out, 'trim', F, u - 0.72, u + 0.72, y, Y, 0, 0.26, PALE, { bottom: true });
  for (const [y, Y] of low ? [[10.2, 12.35], [7.05, 8.75]] : [[10.2, 12.35]]) {
    flat(out, 'trim', F, u - 0.72, u + 0.72, (y + Y) / 2 - 0.06, (y + Y) / 2 + 0.06, 0.12, SASH);
    for (const e of [-1, 1]) flat(out, 'trim', F, u + e * 0.65 - 0.07, u + e * 0.65 + 0.07, y, Y, 0.11, SASH);
  }
  if (!low) { plate(out, 'glass', F, u - 1, u + 1, 0.05, 3.3, 0.06, GLASS); fbox(out, 'trim', F, u - 1.3, u + 1.3, 3.3, 3.75, 0, 0.3, STONE, { bottom: true }); }
}

/** Two hipped roofs of green tile that meet over the corner of the L. */
function roofs(out, detail) {
  const y = 16.75, Y = 22.4, P = (x, z, h = y) => [x, h, z];
  const [w, e, n, s, vx, vz] = [-12.25, 27.75, -31.75, 21.75, 6, -0.5],
    A = P(16.9, -20.9, Y), B = P(16.9, 10.65, Y), C = P(-1.15, 10.65, Y);
  for (const [pts, dir] of [
    [[P(e, s), P(e, n), A, B], [1, 1, 0]], [[P(e, n), P(vx, n), A], [0, 1, -1]], [[P(vx, n), P(vx, vz), B, A], [-1, 1, 0]],
    [[P(vx, vz), P(w, vz), C, B], [0, 1, -1]], [[P(w, vz), P(w, s), C], [-1, 1, 0]], [[P(w, s), P(e, s), B, C], [0, 1, 1]],
  ]) face(out, 'tile', pts, dir, TILE);
  if (detail < 2) return;
  const lift = (p) => [p[0], p[1] + 0.05, p[2]];
  for (const [a, b] of [[A, B], [B, C], [P(e, n), A], [P(vx, n), A], [P(w, vz), C], [P(w, s), C], [P(e, s), B]]) bar(out, 'tile', lift(a), lift(b), 0.32, RIDGE);
  for (const [x, z] of [[-9.4, 6.4], [-8.6, 15], [10.2, -24]]) lathe(out, 'sheet', [x, z], [[17.5, 0.22, 0.22], [20.2, 0.22, 0.22]], 6, SHADE);
}

/** The red letters on their frame over the plaza front. */
function lettering(out, detail) {
  if (!detail) return;
  const F = WALLS[2].F, mid = F.length / 2, d = 0.1;
  const words = (e, dir) => write(out, 'glass', (x, v) => F.P(mid + x, 17.55 + v, d + e), 'KING STREET STATION', 1.45, SIGN, dir, { weight: 0.2, gap: 1.75 });
  words(0.14, look(F));
  if (detail < 2) return;
  words(-0.14, look(F).map((v) => -v));
  for (const y of [17.62, 18.85]) bar(out, 'sheet', F.P(mid - 9.2, y, d), F.P(mid + 9.2, y, d), 0.12, IRON);
  for (const k of range(9)) {
    const u = mid - 8.8 + k * 2.2;
    bar(out, 'sheet', F.P(u, 16.7, d), F.P(u, 19, d), 0.12, IRON);
    if (detail > 2) bar(out, 'sheet', F.P(u, 18.8, d), F.P(u, 16.75, d - 1), 0.1, IRON);
  }
}

/** The tower from afar: its stages as plain blocks, dark openings, white cornices and dials. */
function farTower(out) {
  const [cx, cz] = AX, brick = (h, y, Y, c = TOWER) => sweep(out, 'brick', square(h), [[0, y], [0, Y]], c), white = (h, ...p) => sweep(out, 'trim', square(h), p, PALE);
  brick(4.7, -1.4, 41.8);
  white(4.7, [0, 41.8], [0.62, 43], [0.62, 43.4], [0, 43.45]);
  brick(4.7, 43.4, 49.8);
  for (const F of sides(4.7)) { plate(out, 'glass', F, -2.6, 2.6, 45, 48.4, 0.08, TOWER2); for (const u of [-0.95, 0.95]) plate(out, 'trim', F, u - 0.25, u + 0.25, 45, 47.9, 0.16, PALE); }
  white(4.7, [0, 49.8], [0.8, 50.25], [0.8, 50.6], [-0.9, 50.7]);
  brick(4.4, 50.5, 52.3);
  white(4.4, [0, 52.3], [-0.6, 52.5]);
  brick(3.85, 52.3, 58.1);
  for (const F of sides(3.85)) clock(out, F, 0);
  white(3.85, [0, 58.05], [0.65, 58.55], [0.65, 58.95], [0, 59]);
  brick(3.85, 58.95, 59.7);
  white(3.85, [0, 59.7], [-0.9, 59.75]);
  brick(3, 59.6, 61);
  hip(out, 'tile', [cx - 2.95, cz - 2.95, cx + 2.95, cz + 2.95], 61, [cx - 0.4, cz - 0.4, cx + 0.4, cz + 0.4], 72, SLATE, { top: false });
  for (const x of [-1, 1]) for (const z of [-1, 1]) bar(out, 'trim', [cx + 2.95 * x, 61, cz + 2.95 * z], [cx + 0.4 * x, 72, cz + 0.4 * z], 0.34, PALE, 3);
  lathe(out, 'trim', AX, [[71.9, 0.7, 0.7], [72.4, 0.5, 0.5], [75.3, 0, 0]], 4, PALE);
}

function tower(out, detail) {
  if (!detail) return farTower(out);
  const near = detail > 1, fine = detail > 2, steps = [2, 2, 5, 8][detail];
  // The shaft: brick with three tall round-headed panels a side.
  sweep(out, 'brick', square(4.55), [[0, -1.4], [0, 45]], TOWER2);
  for (const F of sides(4.55)) {
    arcade(out, 'brick', F, -4.75, 4.75, 5.8, 41.8, [-2, 0, 2].map((u) => ({ u, half: 0.8, spring: 40.2 })), 0.2, 0.2, steps, TOWER, TOWER2);
    if (!near) continue;
    fbox(out, 'brick', F, -4.75, 4.75, -1.4, 5.8, 0, 0.2, TOWER);
    for (const u of [-2, 0, 2]) fbox(out, 'trim', F, u - 0.2, u + 0.2, 40.95, 41.8, 0.1, 0.4, PALE, { bottom: true });
    for (const y of [36.7, 31.3, 25.9, 20.5]) {
      plate(out, 'glass', F, -0.3, 0.3, y, y + 1.6, 0.06, BLACK);
      fbox(out, 'trim', F, -0.45, 0.45, y - 0.22, y, 0, 0.16, STONE, { bottom: true });
      fbox(out, 'trim', F, -0.45, 0.45, y + 1.6, y + 1.85, 0, 0.14, STONE, { bottom: true });
    }
  }
  // String course and the ledge of the balcony.
  sweep(out, 'trim', square(4.75), near ? [[0, 41.7], [0.18, 41.7], [0.18, 41.95], [0, 41.95]] : [[0, 41.7], [0.2, 41.8], [0, 42]], PALE);
  sweep(out, 'brick', square(4.75), [[0, 41.95], [0, 42.8]], TOWER);
  sweep(out, 'trim', square(4.75), near ? [[0, 42.75], [0.25, 42.75], [0.35, 43.05], [0.62, 43.1], [0.62, 43.35], [0.05, 43.45]] : [[0, 42.8], [0.6, 43.05], [0.6, 43.35], [0, 43.45]], PALE);
  sweep(out, 'brick', square(4.75), [[0.05, 43.45], [0.05, 44.75]], TOWER);
  sweep(out, 'trim', square(4.75), [[0.05, 44.7], [0.2, 44.7], [0.2, 45], [-1.9, 45]], PALE);
  // The loggia: a brick core, four corner piers, and three arches a side on white columns.
  sweep(out, 'brick', square(3.6), [[0, 44.9], [0, 50]], TOWER2);
  for (const x of [-1, 1]) for (const z of [-1, 1]) mass(out, 'brick', [[2.85, 2.85], [4.75, 2.85], [4.75, 4.75], [2.85, 4.75]].map(([a, b]) => [AX[0] + a * x, AX[1] + b * z]), 45, 49.9, TOWER, { top: false });
  sides(4.75).forEach((F) => {
    arcade(out, 'brick', F, -2.85, 2.85, 47.9, 49.9, [-1.9, 0, 1.9].map((u) => ({ u, half: 0.76, spring: 47.9 })), 0, 1.15, steps, TOWER, TOWER2);
    for (const u of [-2.85, -0.95, 0.95, 2.85]) {
      const [x, , z] = F.P(u, 0, -0.42);
      if (Math.abs(u) > 2 && !near) continue;
      lathe(out, 'trim', [x, z], fine ? [[45, 0.33, 0.33], [45.2, 0.33, 0.33], [45.28, 0.25, 0.25], [47.3, 0.22, 0.22], [47.62, 0.33, 0.33]] : [[45, 0.28, 0.28], [47.62, 0.26, 0.26]], [4, 4, 8, 12][detail], PALE, { capTop: false });
      fbox(out, 'trim', F, Math.max(u - 0.38, -2.95), Math.min(u + 0.38, 2.95), 47.58, 47.95, -0.95, 0.12, PALE, { bottom: true });
    }
    if (!near) return;
    for (const u of [-1.9, 0, 1.9]) {
      fbox(out, 'trim', F, u - 0.18, u + 0.18, 48.5, 49.35, -0.05, 0.22, PALE, { bottom: true });
      // The white windows behind, and the balusters let into the brick below.
      plate(out, 'glass', F, u - 0.42, u + 0.42, 45.1, 46.9, -1.08, GLASS);
      for (const e of [-0.42, 0.42]) plate(out, 'trim', F, u + e - 0.07, u + e + 0.07, 45.1, 46.9, -1.05, SASH);
      plate(out, 'trim', F, u - 0.42, u + 0.42, 45.95, 46.08, -1.05, SASH);
      plate(out, 'glass', F, u - 0.76, u + 0.76, 43.6, 44.6, 0.09, BLACK);
      for (const k of range(fine ? 5 : 3)) { const c = u + (k - (fine ? 2 : 1)) * (fine ? 0.31 : 0.5); rib(out, 'trim', F, c - 0.085, c + 0.085, 43.5, 44.7, 0.05, 0.17, PALE); }
    }
    for (const e of [-1, 1]) course(out, F, e > 0 ? 2.85 : -4.9, e > 0 ? 4.9 : -2.85, 48.6, 48.95, 0.15, PALE);
  });
  // The main cornice on its brackets.
  sweep(out, 'brick', square(4.75), [[0, 49.55], [0.12, 49.55], [0.12, 49.95]], TOWER);
  sweep(out, 'trim', square(4.75), near ? [[0.12, 49.85], [0.3, 49.85], [0.3, 50.2], [0.7, 50.2], [0.7, 50.38], [0.8, 50.6], [-0.35, 50.7]] : [[0.12, 49.85], [0.75, 50.2], [0.75, 50.6], [-0.35, 50.7]], PALE);
  if (fine) for (const F of sides(4.75)) for (const k of range(13)) { const u = -4.75 + (k + 0.5) * 0.73; fbox(out, 'trim', F, u - 0.16, u + 0.16, 49.9, 50.2, 0.25, 0.62, PALE, { bottom: true }); }
  // The stage of the clocks, on a base with obelisks at the corners.
  sweep(out, 'brick', square(4.4), [[0, 50.6], [0, 52.05]], TOWER);
  sweep(out, 'trim', square(4.4), [[0, 52.05], [0.08, 52.05], [0.08, 52.25], [-0.55, 52.3]], STONE);
  sweep(out, 'brick', square(3.85), [[0, 52.2], [0, 58.1]], TOWER);
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const c = (r, y) => [y, r * Math.SQRT2, r * Math.SQRT2], at = [AX[0] + 3.95 * x, AX[1] + 3.95 * z], turn = { rotation: Math.PI / 4 };
    if (near) lathe(out, 'trim', at, [c(0.68, 52.05), c(0.68, 52.35), c(0.52, 52.75)], 4, PALE, turn);
    lathe(out, 'brick', at, [c(0.46, 52.6), c(0.36, 54.15)], 4, TOWER, turn);
    lathe(out, 'trim', at, [c(0.42, 54.1), c(0.42, 54.35), c(0.2, 54.75)], 4, PALE, turn);
  }
  for (const F of sides(3.85)) clock(out, F, detail);
  // The upper cornice, the parapet, and the pyramid.
  if (near) sweep(out, 'brick', square(3.85), [[0, 57.7], [0.1, 57.7], [0.1, 58], [0.2, 58], [0.2, 58.35]], TOWER2);
  sweep(out, 'trim', square(3.85), near ? [[0.2, 58.3], [0.3, 58.3], [0.36, 58.55], [0.6, 58.6], [0.68, 58.95], [0.05, 59]] : [[0, 58.05], [0.6, 58.5], [0.68, 58.95], [0.05, 59]], PALE);
  sweep(out, 'brick', square(3.85), [[0.05, 58.95], [0.05, 59.6]], TOWER);
  sweep(out, 'trim', square(3.85), [[0.05, 59.6], [0.14, 59.6], [0.14, 59.8], [-0.3, 59.8], [-0.3, 59.4], [-0.9, 59.4]], STONE);
  sweep(out, 'brick', square(3), [[0, 59.3], [0, 60.85]], TOWER2);
  sweep(out, 'trim', square(3), [[0, 60.85], [0.1, 60.85], [0.1, 61.05], [-0.1, 61.08]], PALE);
  const [cx, cz] = AX, [g, h] = [2.95, 0.4];
  hip(out, 'tile', [cx - g, cz - g, cx + g, cz + g], 61.05, [cx - h, cz - h, cx + h, cz + h], 72, SLATE, { top: false });
  for (const x of [-1, 1]) for (const z of [-1, 1]) bar(out, 'trim', [cx + g * x, 61.02, cz + g * z], [cx + h * x, 72, cz + h * z], [0.3, 0.34, 0.4, 0.4][detail], PALE);
  for (const F of sides(3)) {
    if (!detail) continue;
    fbox(out, 'trim', F, -0.78, 0.78, 59.9, 61.95, -0.55, 0.16, PALE);
    plate(out, 'glass', F, -0.42, 0.42, 60, 61.5, 0.2, BLACK);
    if (near) fbox(out, 'trim', F, -0.95, 0.95, 61.75, 62.05, -0.6, 0.28, PALE, { bottom: true });
  }
  if (fine) for (const F of sides(3.75)) {
    for (const y of [60.3, 60.8]) bar(out, 'sheet', F.P(-3.75, y, 0), F.P(3.75, y, 0), 0.07, IRON);
    for (const k of range(6)) bar(out, 'sheet', F.P(-3.75 + k * 1.5, 59.75, 0), F.P(-3.75 + k * 1.5, 60.8, 0), 0.07, IRON);
  }
  const n = [4, 5, 10, 14][detail];
  lathe(out, 'trim', AX, near ? [[71.95, 0.45, 0.45], [72.05, 0.75, 0.75], [72.25, 0.75, 0.75], [72.3, 0.42, 0.42], [72.75, 0.3, 0.3], [73, 0.42, 0.42], [73.2, 0.26, 0.26], [73.45, 0.14, 0.14], [73.6, 0.34, 0.34], [73.85, 0.34, 0.34], [74.05, 0.08, 0.08], [75.3, 0.04, 0.04]] : [[71.95, 0.7, 0.7], [72.3, 0.6, 0.6], [73.9, 0.3, 0.3], [75.3, 0, 0]], n, PALE);
}

/** A clock: a white ring round a pale dial with dark hours, an inner ring, and two hands. */
function clock(out, F, detail) {
  const n = [8, 12, 24, 36][detail], y = 55.35;
  const disc = (r, d, color, slot) => face(out, slot, range(n).map((i) => { const a = ((i + 0.5) / n) * 2 * Math.PI; return F.P(r * Math.cos(a), y + r * Math.sin(a), d); }), look(F), color);
  if (detail > 1) for (const u of [-1, 1]) {
    // Corner strips of brick with white caps, and the sunk panel under the dial.
    rib(out, 'brick', F, u * 3.4 - 0.45, u * 3.4 + 0.45, 52.3, 57.6, 0, 0.16, TOWER2);
    course(out, F, u * 3.4 - 0.55, u * 3.4 + 0.55, 56.85, 57.25, 0.26, PALE);
    if (detail > 2) fbox(out, 'trim', F, u * 2.35 - 0.22, u * 2.35 + 0.22, 52.95, 53.5, 0, 0.1, PALE, { bottom: true });
  }
  disc(2.2, 0.1, PALE, 'trim');
  if (detail < 1) return disc(1.8, 0.16, DIAL, 'glass');
  if (detail > 1) disc(2.02, 0.14, BLACK, 'glass');
  disc(detail > 1 ? 1.92 : 1.95, 0.18, DIAL, 'glass');
  if (detail > 1) for (const k of range(12)) { const q = (k / 12) * 2 * Math.PI; strip(out, 'glass', F, [1.2 * Math.sin(q), y + 1.2 * Math.cos(q)], [1.84 * Math.sin(q), y + 1.84 * Math.cos(q)], 0.22, 0.34, BLACK); }
  if (detail > 1) { disc(1.12, 0.22, PALE, 'trim'); disc(0.98, 0.26, DIAL2, 'glass'); }
  if (detail > 2) for (const [a, b] of [[[-0.98, 0], [0.98, 0]], [[0, -0.98], [0, 0.98]]]) strip(out, 'trim', F, [a[0], y + a[1]], [b[0], y + b[1]], 0.3, 0.07, PALE);
  for (const [q, l, w] of [[4.05, 1.05, 0.2], [0.05, 1.75, 0.15]]) strip(out, 'glass', F, [-0.25 * Math.sin(q), y - 0.25 * Math.cos(q)], [l * Math.sin(q), y + l * Math.cos(q)], 0.36, w, BLACK);
}

/** A canopy of sheet metal: a chain of panels between its wall edge and its outer edge, with an edge board and a pale underside. */
function canopy(out, inner, outer, detail, { posts = [], foot = 0 } = {}) {
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, b, c, d] = [inner[i], inner[i + 1], outer[i + 1], outer[i]], down = (p) => [p[0], p[1] - 0.35, p[2]];
    warp(out, 'sheet', [a, b, c, d], UP, METAL);
    if (detail) warp(out, 'trim', [a, b, c, d].map(down), DOWN, SOFFIT);
    const m = [(c[0] + d[0] - a[0] - b[0]) / 2, 0, (c[2] + d[2] - a[2] - b[2]) / 2];
    if (Math.hypot(c[0] - d[0], c[2] - d[2]) > 0.05) warp(out, 'sheet', [down(d), down(c), c, d], m, FASCIA);
  }
  for (const [p, q] of [[inner[0], outer[0]], [inner.at(-1), outer.at(-1)]]) {
    const away = p === inner[0] ? inner[1] : inner.at(-2), k = [p[0] - away[0], 0, p[2] - away[2]];
    if (detail) warp(out, 'sheet', [[p[0], p[1] - 0.35, p[2]], [q[0], q[1] - 0.35, q[2]], q, p], k, FASCIA);
  }
  if (detail > 1) for (const [x, y, z] of posts) lathe(out, 'sheet', [x, z], detail > 2 ? [[foot, 0.24, 0.24], [foot + 0.7, 0.24, 0.24], [foot + 0.8, 0.15, 0.15], [y - 0.7, 0.13, 0.13], [y - 0.3, 0.3, 0.3]] : [[foot, 0.17, 0.17], [y - 0.3, 0.17, 0.17]], detail > 2 ? 8 : 5, IRON, { capTop: false });
}

function canopies(out, detail) {
  const line = (n, f) => range(n).map((i) => f(i / (n - 1)));
  // Along the tracks on the east, and across the south; they meet in a hip.
  canopy(out, [[28.8, 6.15, -61], [28.8, 6.15, -49.5], [28.8, 6.15, 22.8]], [[29.6, 6, -61], [37, 4.45, -49.5], [37, 4.45, 30.4]], detail, { posts: line(14, (t) => [36.2, 4.6, -48 + 77 * t]) });
  canopy(out, [[28.8, 6.15, 22.8], [-13.3, 6.15, 22.8]], [[37, 4.45, 30.4], [-7.6, 4.45, 30.4]], detail, { posts: line(7, (t) => [-5 + 40 * t, 4.6, 29.7]) });
  // The gabled canopy over the kerb of King Street.
  canopy(out, [[-13.3, 6.15, 22.8], [-13.3, 6.1, 39.3]], [[-7.6, 4.45, 30.4], [-7.6, 4.45, 39.3]], detail);
  canopy(out, [[-13.3, 6.1, 39.3], [-13.3, 6.15, 22.8], [-13.3, 6.15, -1.6]], [[-19.5, 4.15, 39.3], [-19.5, 4.15, 22.8], [-19.5, 4.15, -5.3]], detail, { posts: line(8, (t) => [-18.8, 4.35, 38 - 42 * t]) });
  // The curve round the entrance, and the walk under the edge of the plaza.
  canopy(out, [[-13.3, 6.15, -1.6], [-9.5, 6.3, -1.6], [-3.7, 6.35, -1.6], [-3.7, 6.3, -5], [-3.7, 6, -9.9], [0.05, 6.15, -9.9], [0.05, 6.15, -15]],
    [[-19.5, 4.15, -5.3], [-15.6, 4.45, -5.8], [-12.4, 4.6, -7.2], [-10.3, 4.55, -9.6], [-9.1, 4.5, -11.9], [-8.6, 4.45, -14], [-5.6, 4.35, -15]], detail, { posts: [[-15.2, 4.6, -5.6], [-10.2, 4.7, -9], [-8.6, 4.6, -13.2]] });
  canopy(out, [[0.05, 6.15, -15], [0.05, 6.15, -65]], [[-5.6, 4.35, -15], [-5.6, 4.35, -65]], detail, { posts: line(9, (t) => [-5.1, 4.5, -17 - 47 * t]) });
  // The flat canopy on rods over the doors to the plaza.
  if (detail) {
    for (const [x0, z0, x1, z1] of [[1.4, -38.8, 28.7, -32.7], [1.4, -32.7, 5.05, -17.4]]) { abox(out, 'sheet', [x0, 10.05, z0], [x1, 10.4, z1], FASCIA); face(out, 'sheet', [[x0, 10.43, z0], [x1, 10.43, z0], [x1, 10.55, z1], [x0, 10.55, z1]], UP, METAL); }
    if (detail > 1) for (const x of [6.5, 11.5, 16.9, 22.2, 27.4]) { bar(out, 'sheet', [x, 10.4, -38.2], [x, 13.3, -33], detail > 2 ? 0.1 : 0.13, IRON); fbox(out, 'trim', WALLS[2].F, 28.75 - x - 0.25, 28.75 - x + 0.25, 13.1, 13.5, 0.3, 0.5, PALE, { bottom: true }); }
  }
}

/** The plaza one storey up, its railings, lamps, flower bed and parasols; and the pavement of King Street under the canopies. */
function plaza(out, detail) {
  mass(out, 'trim', [[-20.5, -6.4], [-15.6, -6.9], [-12, -8.4], [-9.8, -11.6], [-9.2, -15], [37.5, -15], [37.5, 31], [-7, 31], [-7, 39.8], [-20.5, 39.8]], -1.4, 0.02, WALK);
  // The two walks beside the plaza rise a little with the World's ground towards Jackson Street.
  for (const [x0, x1, end] of [[-6.4, 0.4, -65.6], [28.4, 37.5, -61.5]]) {
    const rise = [[-15, 0.02], [-30, 0.4], [-42, 0.65], [-50, 0.85], [end, 1.2]];
    for (const i of range(4)) {
      const [[z, h], [w, k]] = [rise[i], rise[i + 1]], far = end < -62 || i < 3 ? x1 : 28.6, F = [[x0, z], [x1, z], [far, w], [x0, w]], H = [h, h, k, k];
      warp(out, 'trim', F.map((p, j) => [p[0], H[j], p[1]]), UP, WALK);
      for (const [p, q, dir] of [[0, 3, [-1, 0, 0]], [1, 2, [1, 0, 0]], ...(i > 2 && far - x0 > 1 ? [[2, 3, [0, 0, -1]]] : [])]) face(out, 'trim', [[F[p][0], -1.4, F[p][1]], [F[q][0], -1.4, F[q][1]], [F[q][0], H[q], F[q][1]], [F[p][0], H[p], F[p][1]]], dir, WALK);
    }
  }
  const y = 6.3;
  mass(out, 'trim', [[0, -9.9], [5.1, -9.9], [5.1, -32.7], [28.8, -32.7], [28.8, -66], [0, -66]], -1.4, y, STONE, { roof: PAVE });
  // Towards Jackson Street the paving falls to the pavement; the bridge of Second Avenue cuts off its corner.
  const at = ([x, z], h) => [x, h, z], north = EDGE.map(([x, h]) => [[x, -79.8], h]), south = [0, 10, 18, 28.8].map((x) => [[x, -66], y]);
  for (const i of range(3)) warp(out, 'trim', [at(...south[i]), at(...south[i + 1]), at(...north[i + 1]), at(...north[i])], UP, PAVE);
  for (const [p, q, dir] of [[south[0], north[0], [-1, 0, 0]], [south[3], north[3], [1, 0, -0.6]], ...range(3).map((i) => [north[i], north[i + 1], [0, 0, -1]])]) face(out, 'trim', [at(p[0], -1.4), at(q[0], -1.4), at(...q), at(...p)], dir, STONE);
  if (!detail) return;
  // Railings.
  const rail = (p, q, hp, hq) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.round(l / (detail > 2 ? 2.2 : 4.4)), o = (t, h) => [p[0] + (q[0] - p[0]) * t, hp + (hq - hp) * t + h, p[1] + (q[1] - p[1]) * t];
    if (detail < 2) return;
    for (const h of detail > 2 ? [0.15, 0.55, 0.95] : [0.5, 1]) bar(out, 'sheet', o(0, h), o(1, h), detail > 2 ? 0.09 : 0.14, IRON);
    for (const i of range(n + 1)) bar(out, 'sheet', o(i / n, 0), o(i / n, 1.05), detail > 2 ? 0.12 : 0.16, IRON);
  };
  rail([0.25, -10.2], [0.25, -66], y, y);
  rail([0.25, -66], [0.25, -79.6], y, EDGE[0][1]);
  rail([28.55, -39], [28.55, -66], y, y);
  rail([28.55, -66], [19.6, -79.4], y, EDGE[3][1]);
  if (detail < 2) return;
  // Bands in the paving, the bed with its hedge, and lamps with three globes.
  for (const z of [-42.5, -48, -53.5, -59, -64.5]) face(out, 'trim', [[1, y + 0.03, z], [28, y + 0.03, z], [28, y + 0.03, z + 0.7], [1, y + 0.03, z + 0.7]], UP, JOINT);
  abox(out, 'trim', [7.4, y, -58], [16.8, y + 0.55, -54.6], STONE, { bottom: false });
  abox(out, 'tile', [7.8, y + 0.4, -57.6], [16.4, y + 1.1, -55], LEAF, { bottom: false });
  const edge = (x) => { const i = x < EDGE[1][0] ? 0 : x < EDGE[2][0] ? 1 : 2, [p, q] = [EDGE[i], EDGE[i + 1]]; return p[1] + ((q[1] - p[1]) * (Math.min(x, q[0]) - p[0])) / (q[0] - p[0]); };
  const fall = (x, z) => y - ((y - edge(x)) * Math.max(0, -66 - z)) / 13.8;
  for (const [x, z] of [[1, -41], [1, -50], [1, -59], [1, -68], [1, -78.8], [7, -78.8], [13, -78.8], [18.6, -78.8], [27.8, -41], [27.8, -50], [27.8, -59], [27.4, -66]]) {
    const h = fall(x, z) - 0.05, m = detail > 2 ? 8 : 5;
    lathe(out, 'sheet', [x, z], detail > 2 ? [[h, 0.3, 0.3], [h + 0.5, 0.24, 0.24], [h + 0.8, 0.12, 0.12], [h + 2.6, 0.09, 0.09], [h + 2.9, 0.16, 0.16]] : [[h, 0.2, 0.2], [h + 2.9, 0.12, 0.12]], m, IRON);
    ball(out, 'glass', [x, h + 3.25, z], [0.32, 0.36, 0.32], m, detail > 2 ? 6 : 4, LAMP);
    for (const e of [-0.5, 0.5]) { if (detail > 2) bar(out, 'sheet', [x, h + 2.4, z], [x + e, h + 2.55, z], 0.1, IRON); ball(out, 'glass', [x + e, h + 2.8, z], [0.23, 0.26, 0.23], m, detail > 2 ? 5 : 4, LAMP); }
  }
  for (const x of [7.8, 12.2, 16.8, 21]) for (const z of [-73, -68.6, -64.4]) {
    if (x + (-66 - z) * 0.67 > 26 && z < -66) continue;
    const h = fall(x, z) - 0.05;
    lathe(out, 'sheet', [x, z], [[h, 0.09, 0.09], [h + 2.5, 0.09, 0.09]], 4, IRON, { capTop: false });
    hip(out, 'tile', [x - 1.4, z - 1.4, x + 1.4, z + 1.4], h + 2.2, [x, z, x, z], h + 2.95, PARASOL, { top: false });
    face(out, 'tile', [[x - 1.4, h + 2.18, z - 1.4], [x + 1.4, h + 2.18, z - 1.4], [x + 1.4, h + 2.18, z + 1.4], [x - 1.4, h + 2.18, z + 1.4]], DOWN, PARASOL);
    if (detail > 2) { lathe(out, 'sheet', [x, z], [[h + 0.68, 0.5, 0.5], [h + 0.76, 0.5, 0.5]], 8, SHADE, { capBottom: true }); }
  }
}
/** The plaza's north edge, [x, height], where it meets the pavement of Jackson Street. */
const EDGE = [[0, 4.25], [10, 5.2], [15, 5.6], [19.6, 4.95]];

function build(out, detail) {
  walls(out, detail);
  roofs(out, detail);
  lettering(out, detail);
  tower(out, detail);
  canopies(out, detail);
  plaza(out, detail);
}
const skyline = (out) => build(out, 0);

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

