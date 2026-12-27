/**
 * The Conservatory of Flowers in Golden Gate Park, San Francisco (1879, dome rebuilt 1883, restored 2003): a white greenhouse of wood and
 * whitewashed glass. An eight-sided pavilion carries a drum and a dome; vaulted wings run out from it on both sides and turn forward at their
 * ends; a vestibule with a tall gable stands in front, and four plain nursery houses fill the yard behind.
 *
 * Frame (footprint.json): +Z is the front (south), +X east. The dome stands at (CX, CZ). Y = 0 is 75.4 m above sea level, the lawn in front of
 * the vestibule. Heights are written as `A(metres above sea level)`, read from the public lidar survey of 2023. The glazing bars are drawn
 * wider and fewer than they are, so that they do not shimmer from a distance.
 */

import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
const mix = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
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
/** The outward direction of a wall. */
const look = (F) => [F.normal[0], 0, F.normal[1]];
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
/** Writes on a wall. */
const sign = (out, slot, F, text, u, y, size, d, color, o) => write(out, slot, (x, v) => F.P(u + x, y + v, d), text, size, color, look(F), o);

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

export const surfaces = {
  wood: { slot: 'trim', graph: 'metal_painted', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
};
const WHITE = rgb('ebeae3'),
  WHITE2 = rgb('dcdbd3'),
  PALE = WHITE,
  SASH = WHITE,
  PANE = rgb('cdd6d5'),
  PANE2 = rgb('bcc9c9'),
  CREAM = rgb('d6d8cb'),
  GLASS = rgb('55666a'),
  BRICK = rgb('8f6151'),
  PLINTH = rgb('b3afa6'),
  RED = rgb('a3413a'),
  BLUE = rgb('45568c'),
  GREEN = rgb('4c8059'),
  ORANGE = rgb('c0743e');
const OVER = ['glass', 'wood', 'brick'];
const STAIN = [BLUE, RED, GREEN, RED, BLUE, ORANGE];
const A = (y) => y - 75.4;
const CX = -2.5,
  CZ = -2.35,
  LOW = -2.2;

const at = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** The eight corners of a square of half width h with cut corners; s is half the length of a long side. */
const eight = (h, s) => [[s, h], [h, s], [h, -s], [s, -h], [-s, -h], [-h, -s], [-h, s], [-s, h]].map(([x, z]) => [CX + x, CZ + z]);
const four = (c, h) => [[h, h], [h, -h], [-h, -h], [-h, h]].map(([x, z]) => [c[0] + x, c[1] + z]);
/** Skins the rings [corners, y] from the lowest to the highest, seen from outside. */
function loft(out, slot, rings, color, cap) {
  const c = rings[0][0].reduce((s, p) => [s[0] + p[0] / rings[0][0].length, s[1] + p[1] / rings[0][0].length], [0, 0]);
  for (let k = 0; k + 1 < rings.length; k++) {
    const [P, y] = rings[k], [Q, Y] = rings[k + 1];
    P.forEach((a, i) => { const j = (i + 1) % P.length, m = mix(a, P[j], 0.5); face(out, slot, [[a[0], y, a[1]], [P[j][0], y, P[j][1]], [Q[j][0], Y, Q[j][1]], [Q[i][0], Y, Q[i][1]]], [m[0] - c[0], 0.3, m[1] - c[1]], color); });
  }
  const [T, y] = rings.at(-1);
  if (cap) face(out, slot, T.map(([x, z]) => [x, y, z]), UP, cap);
}
/** A line of bars through points [x, y, z]. */
const rod = (out, pts, w, color = WHITE, n = 4) => { for (let i = 0; i + 1 < pts.length; i++) bar(out, 'wood', pts[i], pts[i + 1], w, color, n); };

/**
 * A curved glass roof between an eave line E and a ridge line R (the same number of points, [x, z]); `profile` lists [share of the way to
 * the ridge, height]. Ribs stand `step` apart, laths run along the listed profile places.
 */
function vault(out, E, R, profile, color, { step = 0, w = 0.16, laths = [], hips = 0, ends = true } = {}) {
  const p = (i, s, t, y) => { const q = at(at(E[i], E[i + 1], s), at(R[i], R[i + 1], s), t); return [q[0], y, q[1]]; };
  for (let i = 0; i + 1 < E.length; i++) {
    const e = mix(E[i], E[i + 1], 0.5), r = mix(R[i], R[i + 1], 0.5), d = [e[0] - r[0], 2, e[1] - r[1]];
    for (let k = 0; k + 1 < profile.length; k++) {
      const [t, y] = profile[k], [T, Y] = profile[k + 1];
      const q = [p(i, 0, t, y), p(i, 1, t, y), p(i, 1, T, Y), p(i, 0, T, Y)];
      face(out, 'glass', Math.hypot(q[2][0] - q[3][0], q[2][2] - q[3][2]) < 1e-6 ? q.slice(0, 3) : q, d, color);
    }
    const line = (s) => profile.map(([t, y]) => p(i, s, t, y + 0.02));
    const len = Math.hypot(E[i + 1][0] - E[i][0], E[i + 1][1] - E[i][1]), n = step ? Math.max(1, Math.round(len / step)) : 0;
    for (let k = 1; k < n; k++) rod(out, line(k / n), w);
    if (hips && (ends || i)) rod(out, line(0), hips);
    for (const k of laths) rod(out, [p(i, 0, ...profile[k]), p(i, 1, ...profile[k])], w * 0.8);
  }
  if (hips && ends) { const i = E.length - 2; rod(out, profile.map(([t, y]) => p(i, 1, t, y + 0.02)), hips); }
}

/** Fleurs along a ridge from a to b at height y; from farther off a low solid comb. */
function crest(out, detail, a, b, y) {
  if (detail < 2) return;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], F = facade(a, d);
  rod(out, [[a[0], y + 0.06, a[1]], [b[0], y + 0.06, b[1]]], 0.16);
  if (detail < 3) return;
  const n = Math.max(2, Math.round(l / 0.75));
  for (const i of range(n)) {
    const u = ((i + 0.5) * l) / n;
    for (const s of [0.05, -0.05]) face(out, 'wood', [F.P(u - 0.2, y + 0.1, s), F.P(u + 0.2, y + 0.1, s), F.P(u + 0.05, y + 0.42, s), F.P(u - 0.05, y + 0.42, s)], F.normal.length === 3 ? F.normal.map((v) => v * Math.sign(s)) : [F.normal[0] * Math.sign(s), 0, F.normal[1] * Math.sign(s)], WHITE);
  }
}

/** The faces of a ring of corners, each as a facade with its length. */
const walls = (ring, closed = true) => range(ring.length - (closed ? 0 : 1)).map((i) => { const a = ring[i], b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a, b, l]; });
/** A facade from a to b that looks away from the point c. */
function away(a, b, c) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], F = facade(a, d), m = mix(a, b, 0.5), n = F.P(0, 0, 1);
  return (n[0] - a[0]) * (m[0] - c[0]) + (n[2] - a[1]) * (m[1] - c[1]) > 0 ? [F, l] : [facade(b, [-d[0], -d[1]]), l];
}

/** A glazed wall: panes between posts, round heads, and a band of coloured lozenges under the eave. */
function glazed(out, detail, F, l, y, Y, bay, stain = 0.6) {
  if (detail < 1) return;
  const n = Math.max(1, Math.round(l / bay)), w = l / n, top = stain ? Y - stain : Y - 0.12;
  if (detail > 1) {
    for (const i of range(n + 1)) fbox(out, 'wood', F, Math.max(0, i * w - 0.07), Math.min(l, i * w + 0.07), y, top, 0, 0.09, WHITE);
    course(out, F, 0, l, y - 0.06, y + 0.08, 0.14, WHITE, 'wood');
    course(out, F, 0, l, top - 0.05, top + 0.05, 0.12, WHITE, 'wood');
    if (detail > 2) for (const i of range(n)) {
      const o = arch({ u: (i + 0.5) * w, half: w / 2 - 0.07, low: top - w * 0.5, spring: top - w * 0.42, round: true }, 5), u0 = i * w + 0.05, u1 = (i + 1) * w - 0.05;
      const half = o.length >> 1; // the corners over each round head
      for (const [side, u] of [[o.slice(0, half + 1), u0], [o.slice(half), u1]]) for (let k = 0; k + 1 < side.length; k++) face(out, 'wood', [F.P(...side[k], 0.07), F.P(...side[k + 1], 0.07), F.P(u, top - 0.02, 0.07)], F.normal.length === 3 ? F.normal : [F.normal[0], 0, F.normal[1]], WHITE);
      flat(out, 'wood', F, u0, u1, y + (top - y) * 0.42, y + (top - y) * 0.42 + 0.09, 0.06, WHITE);
    }
  }
  if (!stain) return;
  const b = Math.max(1, Math.round(l / 2.6)), s = l / b;
  for (const i of range(b)) {
    const a = i * s + 0.18, c = (i + 1) * s - 0.18, h0 = top + 0.12, h1 = Y - 0.14, q = Math.max(2, Math.round((c - a) / 0.75)), v = (c - a) / q;
    flat(out, 'glass', F, a, c, h0, h1, 0.04, detail > 2 ? rgb('8d8f95') : mix(BLUE, mix(RED, PANE, 0.5), 0.6));
    if (detail > 2) for (const k of range(q)) face(out, 'glass', [F.P(a + k * v, (h0 + h1) / 2, 0.07), F.P(a + (k + 0.5) * v, h0, 0.07), F.P(a + (k + 1) * v, (h0 + h1) / 2, 0.07), F.P(a + (k + 0.5) * v, h1, 0.07)], F.normal.length === 3 ? F.normal : [F.normal[0], 0, F.normal[1]], STAIN[(k + i * 2) % 6]);
  }
}

/** The pavilion in the middle: eight walls, a curved roof, the drum with its lattice, the dome and its lantern. */
function pavilion(out, detail) {
  const eave = A(80.4), W = eight(9.3, 5.6), near = detail > 1;
  if (detail) loft(out, 'brick', [[eight(9.45, 5.7), LOW], [eight(9.45, 5.7), A(76)], [W, A(76.02)]], BRICK);
  loft(out, 'glass', [[W, detail ? A(76) : LOW], [W, detail ? eave : eave + 0.24]], PANE2);
  for (const [a, b] of walls(W)) { const [F, l] = away(a, b, [CX, CZ]); glazed(out, detail, F, l, A(76.05), eave, 1.15); }
  if (detail) loft(out, 'wood', [[eight(9.3, 5.6), eave - 0.02], [eight(9.75, 5.85), eave + 0.02], [eight(9.75, 5.85), eave + 0.2], [eight(9.1, 5.5), eave + 0.24]], WHITE);
  // The lower roof, from the eave to the foot of the drum.
  const steps = [2, 3, 5, 6][detail], P = range(steps + 1).map((i) => { const a = (i / steps) * Math.PI * 0.5; return [1 - Math.cos(a), eave + 0.2 + 4 * Math.sin(a)]; });
  const E = eight(9.45, 5.7), R = eight(5.25, 3.15);
  vault(out, [...E, E[0]], [...R, R[0]], P, PANE, { step: near ? (detail > 2 ? 1.25 : 2.4) : 0, w: detail > 2 ? 0.13 : 0.18, laths: near ? (detail > 2 ? [2, 4] : [2]) : [], hips: detail ? 0.28 : 0 });
  // The drum.
  const y0 = A(84.4), y1 = A(87.25), D = eight(5.2, 3.1);
  if (!detail) loft(out, 'wood', [[D, y0 - 0.3], [D, y1 + 0.1]], WHITE);
  else loft(out, 'wood', [[eight(5.6, 3.35), y0 - 0.2], [eight(5.6, 3.35), y0 + 0.15], [D, y0 + 0.2], [D, y1 - 0.25], [eight(5.6, 3.3), y1 - 0.05], [eight(5.6, 3.3), y1 + 0.1], [eight(5.2, 3.1), y1 + 0.14]], WHITE);
  if (detail) for (const [a, b] of walls(D)) {
    const [F, l] = away(a, b, [CX, CZ]), n = Math.max(2, Math.round(l / 1.55)), w = l / n;
    for (const i of range(n)) for (const [y, Y] of near ? [[y0 + 0.35, y0 + 1.2], [y0 + 1.38, y1 - 0.42]] : [[y0 + 0.35, y1 - 0.42]]) {
      const u = i * w + 0.13, v = (i + 1) * w - 0.13;
      flat(out, 'glass', F, u, v, y, Y, 0.03, PANE2);
      if (detail > 2) for (const [p, q] of [[[u, y], [(u + v) / 2, Y]], [[(u + v) / 2, Y], [v, y]], [[u, Y], [(u + v) / 2, y]], [[(u + v) / 2, y], [v, Y]]]) strip(out, 'wood', F, p, q, 0.09, 0.08, WHITE);
    }
  }
  // The dome.
  const G = [[5.2, 87.35], [5.12, 88], [4.75, 88.9], [4.1, 89.85], [3.2, 90.75], [2.15, 91.5], [1.1, 92.05], [0.55, 92.2]], K = detail > 1 ? G : detail ? [G[0], G[2], G[3], G[5], G[7]] : [G[0], G[2], G[4], G[7]];
  const Q = eight(5.2, 3.1), T = eight(0.55, 0.33), share = K.map(([h, y]) => [(5.2 - h) / 4.65, A(y)]);
  vault(out, [...Q, Q[0]], [...T, T[0]], share, CREAM, { step: near ? (detail > 2 ? 0.98 : 1.6) : 0, w: detail > 2 ? 0.11 : 0.16, laths: near ? (detail > 2 ? [2, 3, 4] : [3]) : [], hips: detail ? 0.24 : 0 });
  finial(out, detail, [CX, CZ], A(92.05), 4.1, 0.75);
}
/** A turned finial on a base of radius r. */
function finial(out, detail, c, y, h, r) {
  const P = [[0, 1], [0.1, 1], [0.13, 0.62], [0.3, 0.55], [0.34, 0.8], [0.4, 0.75], [0.44, 0.35], [0.6, 0.24], [0.64, 0.42], [0.7, 0.38], [0.74, 0.17], [0.92, 0.12], [0.95, 0.24], [1, 0]];
  const K = detail > 1 ? P : detail ? P.filter((_, i) => i % 3 === 0 || i === 13) : [P[0], P[4], P[13]];
  lathe(out, 'wood', c, K.map(([t, q]) => [y + h * t, r * q, r * q]), [4, 6, 8, 12][detail], WHITE);
}

/** One of the four gabled windows that stand on the pavilion's eave, looking along [dx, dz]. */
function dormer(out, detail, [dx, dz]) {
  const front = 9.55, back = 5, F = facade([CX + dx * front, CZ + dz * front], [dz, -dx]), G = F.P(0, 0, 1), sgn = (G[0] - F.P(0, 0, 0)[0]) * dx + (G[2] - F.P(0, 0, 0)[2]) * dz > 0 ? 1 : -1;
  const H = sgn > 0 ? F : facade([CX + dx * front, CZ + dz * front], [-dz, dx]);
  const y0 = A(80.5), y1 = A(83.35), top = A(84.4), d = front - back, w = 1.35, o = 1.78;
  fbox(out, 'wood', H, -w, w, y0, y1, -d, 0, WHITE);
  if (!detail) { for (const s of [-1, 1]) face(out, 'wood', [H.P(s * o, y1 - 0.1, 0.4), H.P(0, top, 0.4), H.P(0, top, -d), H.P(s * o, y1 - 0.1, -d)], UP, WHITE2); return face(out, 'wood', [H.P(-o, y1 - 0.1, 0.4), H.P(o, y1 - 0.1, 0.4), H.P(0, top, 0.4)], [dx, 0, dz], WHITE); }
  // The gable and its roof, wider than the wall and curved a little at the eave.
  face(out, 'wood', [H.P(-w, y1 - 0.02, 0), H.P(w, y1 - 0.02, 0), H.P(0, top - 0.12, 0)], [dx, 0, dz], WHITE);
  for (const s of [-1, 1]) {
    face(out, 'wood', [H.P(s * o, y1 - 0.1, 0.55), H.P(0, top, 0.55), H.P(0, top, -d), H.P(s * o, y1 - 0.1, -d)], UP, WHITE2);
    face(out, 'wood', [H.P(s * o, y1 - 0.22, 0.55), H.P(0, top - 0.12, 0.55), H.P(0, top - 0.12, -d), H.P(s * o, y1 - 0.22, -d)], DOWN, WHITE2);
    face(out, 'wood', [H.P(s * o, y1 - 0.26, 0.55), H.P(0, top - 0.16, 0.55), H.P(0, top, 0.55), H.P(s * o, y1 - 0.1, 0.55)], [dx, 0, dz], WHITE);
    const q = H.P(s, 0, 0), z = H.P(0, 0, 0);
    face(out, 'wood', [H.P(s * o, y1 - 0.26, 0.55), H.P(s * o, y1 - 0.1, 0.55), H.P(s * o, y1 - 0.1, -d), H.P(s * o, y1 - 0.22, -d)], [q[0] - z[0], 0, q[2] - z[2]], WHITE);
  }
  pane(out, 'glass', H, arch({ half: 0.78, low: y0 + 0.35, spring: y1 - 0.75, round: true }, [2, 3, 4, 8][detail]), 0.05, PANE);
  if (detail < 2) return;
  crest(out, detail, [CX + dx * back, CZ + dz * back], [CX + dx * (front + 0.5), CZ + dz * (front + 0.5)], top);
  if (detail > 2) {
    for (const u of [-0.4, 0, 0.4]) flat(out, 'wood', H, u - 0.05, u + 0.05, y0 + 0.35, y1 - 0.05, 0.09, WHITE);
    // The frame of coloured glass round the window.
    for (const s of [-1, 1]) {
      [GREEN, BLUE, RED].forEach((c, i) => flat(out, 'glass', H, s * 1.08 - 0.12, s * 1.08 + 0.12, y1 - 0.9 - i * 0.72, y1 - 0.3 - i * 0.72, 0.06, c));
      strip(out, 'glass', H, [s * 1.0, y1 - 0.05], [s * 0.5, y1 + 0.3], 0.2, 0.06, ORANGE);
      strip(out, 'glass', H, [s * 0.42, y1 + 0.36], [s * 0.04, y1 + 0.58], 0.2, 0.06, RED);
    }
    for (const s of [-1, 1]) strip(out, 'wood', H, [s * 1.25, y1 - 1.1], [s * 1.6, y1 - 0.35], 0.14, 0.3, WHITE);
  }
}

/** A wing: a vaulted house along the pavilion's axis that turns forward at its end, with a canted front and a small porch. */
function wing(out, detail, s) {
  const X = (u) => CX + s * u, zb = -8.4, zf = 3, zm = -2.7, c = 31.3, h = 5.9, near = detail > 1;
  const E = [[9, zb], [c + h, zb], [c + h, 10.3], [c + 4.1, 12.2], [c - 4.1, 12.2], [c - h, 10.3], [c - h, zf], [9, zf]].map(([u, z]) => [X(u), z]);
  const R = [[9, zm], [c, zm], [c, 6.5], [c, 6.5], [c, 6.5], [c, 6.5], [c, zm], [9, zm]].map(([u, z]) => [X(u), z]);
  const eave = A(76.85), rise = 3.75, steps = [2, 3, 5, 6][detail];
  const P = range(steps + 1).map((i) => { const a = (i / steps) * Math.PI * 0.5; return [0.94 * (1 - Math.cos(a)) + 0.06 * (i / steps), eave + rise * Math.sin(a)]; });
  vault(out, E, R, P, PANE, { step: near ? (detail > 2 ? 1.35 : 2.7) : 0, w: detail > 2 ? 0.13 : 0.18, laths: near ? (detail > 2 ? [1, 2, 4] : [2]) : [], hips: detail ? 0.24 : 0 });
  // The low wall: a plinth, white panels with round heads, and a gutter.
  const inner = [X(c), zm];
  for (let i = 0; i + 1 < E.length; i++) {
    const side = i === 6 ? [X(20), -20] : i === 5 ? [X(c + 20), 5] : i === 0 ? [X(20), 20] : inner, [F, l] = away(E[i], E[i + 1], side);
    if (!detail) { flat(out, 'wood', F, 0, l, LOW, eave, 0, WHITE2); continue; }
    fbox(out, 'brick', F, -0.04, l + 0.04, LOW, A(75.95), -0.5, 0.02, PLINTH);
    fbox(out, 'wood', F, 0, l, A(75.95), eave, -0.5, -0.1, WHITE);
    fbox(out, 'wood', F, -0.05, l + 0.05, eave - 0.1, eave + 0.06, -0.3, 0.14, WHITE, { bottom: true });
    if (!near) continue;
    const n = Math.max(1, Math.round(l / 2.7)), w = l / n;
    for (const k of range(n)) for (const j of range(detail > 2 ? 3 : 1)) {
      const q = (w - 0.4) / (detail > 2 ? 3 : 1), u = k * w + 0.2 + (j + 0.5) * q;
      if (detail > 2) pane(out, 'glass', F, arch({ u, half: q / 2 - 0.08, low: A(76.05), spring: A(76.4), round: true }, 4), -0.06, PANE2);
      else flat(out, 'glass', F, u - q / 2 + 0.1, u + q / 2 - 0.1, A(76.05), A(76.7), -0.06, PANE2);
    }
    if (detail > 2) for (const k of range(n + 1)) fbox(out, 'wood', F, Math.max(0, k * w - 0.09), Math.min(l, k * w + 0.09), A(76.3), eave - 0.1, -0.1, 0.06, WHITE, { bottom: true });
  }
  crest(out, detail, [X(9.6), zm], [X(c - 1.4), zm], eave + rise);
  crest(out, detail, [X(c), zm + 1.4], [X(c), 6.5], eave + rise);
  // The little dome over the crossing.
  const m = [X(c), zm], b = A(80.2), Q = (q, y) => [four(m, q), y];
  if (!detail) return loft(out, 'glass', [Q(1.6, b - 0.4), Q(1.6, b + 1), Q(1.2, b + 2.2), Q(0.1, b + 4)], PANE, WHITE);
  loft(out, 'wood', [Q(1.42, b - 0.5), Q(1.42, b + 0.6), Q(1.75, b + 0.85), Q(1.75, b + 1), Q(1.4, b + 1.05)], WHITE);
  const D = [[1.4, 1.05], [1.42, 1.5], [1.22, 2.15], [0.8, 2.75], [0.42, 3.15], [0.22, 3.4]].filter((_, i) => near || i % 2 === 0 || i === 5);
  loft(out, 'glass', D.map(([q, y]) => Q(q, b + y)), PANE, WHITE);
  if (near) for (const [x, z] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) {
    rod(out, D.map(([q, y]) => [m[0] + x * q, b + y, m[1] + z * q]), 0.16);
    lathe(out, 'wood', [m[0] + x * 1.6, m[1] + z * 1.6], [[b + 1, 0.11, 0.11], [b + 1.45, 0.06, 0.06], [b + 1.5, 0.12, 0.12], [b + 1.75, 0, 0]], 6, WHITE);
  }
  if (detail > 2) for (const k of [2, 3]) { const q = four(m, D[k][0]); for (const i of range(4)) rod(out, [[q[i][0], b + D[k][1], q[i][1]], [q[(i + 1) % 4][0], b + D[k][1], q[(i + 1) % 4][1]]], 0.1); }
  finial(out, detail, m, b + 3.35, 1.5, 0.26);
  // The porch at the canted end.
  const F = facade([X(c), 14.1], [1, 0]), y1 = A(77.5), top = A(78.45), o = 1.75, d = 2.6;
  for (const e of [-1, 1]) {
    face(out, 'wood', [F.P(e * o, y1, 0), F.P(0, top, 0), F.P(0, top, -d), F.P(e * o, y1, -d)], UP, WHITE2);
    face(out, 'wood', [F.P(e * o, y1 - 0.14, 0), F.P(0, top - 0.14, 0), F.P(0, top - 0.14, -d), F.P(e * o, y1 - 0.14, -d)], DOWN, WHITE2);
    face(out, 'wood', [F.P(e * o, y1 - 0.2, 0.01), F.P(0, top - 0.2, 0.01), F.P(0, top, 0.01), F.P(e * o, y1, 0.01)], [0, 0, 1], WHITE);
    fbox(out, 'wood', F, e * 1.35 - 0.1, e * 1.35 + 0.1, -0.6, y1 + 0.1, -0.5, -0.3, WHITE);
    if (near) { fbox(out, 'wood', F, Math.min(e * 1.35, e * 0.9), Math.max(e * 1.35, e * 0.9), A(76.95), y1 - 0.02, -0.46, -0.34, WHITE, { bottom: true }); bar(out, 'wood', [X(c) + e * 1.3, A(76.6), 13.7], [X(c) + e * 0.6, y1, 13.7], 0.12, WHITE); }
  }
  if (!detail) return;
  const N = facade([X(c), 12.12], [1, 0]);
  fbox(out, 'brick', N, -1.5, 1.5, -0.8, 0.14, -0.3, 2.1, PLINTH);
  pane(out, 'glass', N, [[-0.9, 0.16], [-0.9, A(77.75)], [0.9, A(77.75)], [0.9, 0.16]], 0.05, GLASS);
  if (near) { for (const u of [-0.96, 0, 0.96]) fbox(out, 'wood', N, u - 0.08, u + 0.08, 0.14, A(77.85), 0, 0.14, WHITE); crest(out, detail, [X(c), 11.6], [X(c), 14.05], top); }
}

/** The vestibule in front of the pavilion, with a gabled nave that runs out over the door. */
function vestibule(out, detail) {
  const F = facade([CX, 14], [1, 0]), near = detail > 1, eave = A(78), z0 = 6.4, z1 = 14, h = 4.2, n = 1.95;
  const L = [[-h, z0], [-h, z1], [-n, z1]].map(([x, z]) => [CX + x, z]);
  for (const s of [-1, 1]) {
    const P = L.map(([x, z]) => [CX + s * (x - CX), z]), I = [[-n, z0], [-n, 12], [-n, 12]].map(([x, z]) => [CX - s * x, z]).map(([x, z]) => [CX - (x - CX), z]);
    const c = [CX, 10];
    for (let i = 0; i < 2; i++) {
      const [W, l] = away(P[i], P[i + 1], c);
      fbox(out, 'brick', W, -0.05, l + 0.05, LOW, A(76), -0.4, 0.06, BRICK);
      fbox(out, 'glass', W, 0, l, A(76), eave, -0.4, 0, PANE2);
      glazed(out, detail, W, l, A(76.05), eave, 0.95, 0.42);
      fbox(out, 'wood', W, -0.25, l + 0.25, eave - 0.02, eave + 0.12, -0.3, 0.25, WHITE, { bottom: true });
    }
    vault(out, P, I, detail > 1 ? [[0, eave + 0.1], [0.12, eave + 0.65], [0.4, eave + 1.1], [1, eave + 1.75]] : [[0, eave + 0.1], [0.2, eave + 0.8], [1, eave + 1.75]], PANE2, { step: near ? (detail > 2 ? 1.1 : 2.2) : 0, w: 0.12, laths: detail > 2 ? [2] : [], hips: near ? 0.18 : 0 });
  }
  if (!detail) {
    const x = [CX - n, CX + n];
    abox(out, 'wood', [x[0], LOW, 6], [x[1], A(79.7), 15.2], WHITE);
    for (const s of [0, 1]) face(out, 'wood', [[x[s], A(79.7), 6], [x[s], A(79.7), 15.2], [CX, A(80.65), 15.2], [CX, A(80.65), 6]], UP, WHITE2);
    return face(out, 'wood', [[x[0], A(79.7), 15.2], [x[1], A(79.7), 15.2], [CX, A(80.65), 15.2]], [0, 0, 1], WHITE);
  }
  // The nave: its walls over the side roofs, the gable end and the porch below it.
  const G = facade([CX, 14.9], [1, 0]), y1 = A(79.85), top = A(80.65), d = 8.6, o = 2.35;
  fbox(out, 'wood', G, -n, n, A(77.9), y1, -d, 0, WHITE, { bottom: true });
  fbox(out, 'brick', G, -n - 0.4, n + 0.4, LOW, 0.16, -2, 0.5, PLINTH);
  fbox(out, 'wood', G, -n, n, 0.1, A(77.95), -d, -0.95, WHITE2);
  face(out, 'wood', [G.P(-n, y1 - 0.02, 0), G.P(n, y1 - 0.02, 0), G.P(0, top - 0.1, 0)], [0, 0, 1], WHITE);
  for (const s of [-1, 1]) {
    face(out, 'wood', [G.P(s * o, y1 - 0.16, 0.75), G.P(0, top, 0.75), G.P(0, top, -d), G.P(s * o, y1 - 0.16, -d)], UP, WHITE2);
    face(out, 'wood', [G.P(s * o, y1 - 0.28, 0.75), G.P(0, top - 0.12, 0.75), G.P(0, top - 0.12, -d), G.P(s * o, y1 - 0.28, -d)], DOWN, WHITE2);
    face(out, 'wood', [G.P(s * o, y1 - 0.34, 0.76), G.P(0, top - 0.18, 0.76), G.P(0, top, 0.76), G.P(s * o, y1 - 0.16, 0.76)], [0, 0, 1], WHITE);
    face(out, 'wood', [G.P(s * o, y1 - 0.34, 0.76), G.P(s * o, y1 - 0.16, 0.76), G.P(s * o, y1 - 0.16, -d), G.P(s * o, y1 - 0.28, -d)], [s, 0, 0], WHITE);
    fbox(out, 'wood', G, s * (n - 0.12) - 0.12, s * (n - 0.12) + 0.12, 0.1, A(77.95), -0.24, 0, WHITE);
    if (near) {
      bar(out, 'wood', G.P(s * n, A(79), 0.05), G.P(s * n, y1 - 0.25, 0.62), 0.16, WHITE);
      bar(out, 'wood', G.P(s * (n - 0.2), A(77.1), -0.12), G.P(s * (n - 0.85), A(77.9), -0.12), 0.13, WHITE);
    }
    if (near) for (const i of range(detail > 2 ? 9 : 4)) { const S = away([CX + s * n, 6.5], [CX + s * n, 14.8], [CX, 10])[0], m = (8.3 * (i + 0.5)) / (detail > 2 ? 9 : 4); fbox(out, 'wood', S, m - 0.07, m + 0.07, A(78.3), y1 - 0.2, 0, 0.09, WHITE); }
  }
  const D = facade([CX, 13.95], [1, 0]);
  flat(out, 'glass', D, -1.3, 1.3, 0.2, A(77.7), 0.05, GLASS);
  flat(out, 'glass', G, -1.55, 1.55, A(78.55), y1 - 0.1, 0.04, PANE2);
  if (!near) return;
  for (const u of [-1.36, -0.45, 0.45, 1.36]) fbox(out, 'wood', D, u - 0.09, u + 0.09, 0.16, A(77.8), 0, 0.14, WHITE);
  flat(out, 'wood', D, -1.3, 1.3, A(77.05), A(77.15), 0.1, WHITE);
  for (const u of [-0.78, 0, 0.78]) flat(out, 'wood', G, u - 0.06, u + 0.06, A(78.55), y1 - 0.1, 0.09, WHITE);
  flat(out, 'wood', G, -n, n, A(77.92), A(78.42), 0.05, PANE);
  sign(out, 'glass', G, 'CONSERVATORY OF FLOWERS', 0, A(78.07), 0.2, 0.1, GLASS, { weight: 0.2 });
  crest(out, detail, [CX, 7.6], [CX, 15.6], top);
}

/** A plain nursery house behind: low walls and a gabled glass roof along x. */
function nursery(out, detail, x0, x1, z0, z1, eave, ridge) {
  const zm = (z0 + z1) / 2, near = detail > 1;
  if (detail) abox(out, 'brick', [x0, LOW, z0], [x1, A(76.2), z1], PLINTH);
  abox(out, 'glass', [x0 + 0.05, detail ? A(76.2) : LOW, z0 + 0.05], [x1 - 0.05, eave, z1 - 0.05], PANE2);
  for (const [z, s] of [[z0, -1], [z1, 1]]) {
    face(out, 'glass', [[x0, eave, z], [x1, eave, z], [x1, ridge, zm], [x0, ridge, zm]], [0, 1, s], PANE);
    const n = Math.max(2, Math.round((x1 - x0) / (detail > 2 ? 2.2 : 4.4)));
    if (near) for (const i of range(n + 1)) { const x = Math.min(x1 - 0.06, Math.max(x0 + 0.06, x0 + ((x1 - x0) * i) / n)); rod(out, [[x, A(76.2), z], [x, eave, z]], 0.14, WHITE2); rod(out, [[x, eave, z], [x, ridge, zm]], 0.14, WHITE2); }
    if (near) rod(out, [[x0, eave, z], [x1, eave, z]], 0.2, WHITE2);
  }
  for (const [x, s] of [[x0, -1], [x1, 1]]) face(out, 'glass', [[x, eave, z0], [x, eave, z1], [x, ridge, zm]], [s, 0, 0], PANE2);
  if (detail) rod(out, [[x0, ridge, zm], [x1, ridge, zm]], 0.22, WHITE2);
}

/** A glasshouse on any four corners: glass walls, a gabled roof along the first side. */
function glasshouse(out, detail, [a, b, c, d], foot, eave, ridge) {
  const m = (p, q, t = 0.5) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], up = (p, y) => [p[0], y, p[1]], near = detail > 1;
  const M = m(a, d), N = m(b, c), mid = m(M, N), side = (p, q) => { const n = [(p[0] + q[0]) / 2 - mid[0], 0, (p[1] + q[1]) / 2 - mid[1]]; return n; };
  for (const [p, q] of [[a, b], [c, d]]) {
    face(out, 'glass', [up(p, foot), up(q, foot), up(q, eave), up(p, eave)], side(p, q), PANE2);
    const [e, f] = p === a ? [M, N] : [N, M], n = side(p, q), l = Math.hypot(...n);
    face(out, 'glass', [up(p, eave), up(q, eave), up(f, ridge), up(e, ridge)], [n[0] / l, 1, n[2] / l], PANE);
    if (near) for (const i of range(detail > 2 ? 9 : 5)) { const t = i / (detail > 2 ? 8 : 4), u = m(p, q, t), v = m(e, f, t); rod(out, [up(u, foot + 0.4), up(u, eave)], 0.14, WHITE2); rod(out, [up(u, eave), up(v, ridge)], 0.14, WHITE2); }
  }
  for (const [p, q, r] of [[b, c, N], [d, a, M]]) face(out, 'glass', [up(p, foot), up(q, foot), up(q, eave), up(r, ridge), up(p, eave)], side(p, q), PANE2);
  if (detail) rod(out, [up(M, ridge), up(N, ridge)], 0.22, WHITE2);
}

/** A plain flat-roofed shed on four corners given clockwise seen from above. */
function shed(out, P, foot, top) {
  const mid = [0, 1].map((k) => (P[0][k] + P[1][k] + P[2][k] + P[3][k]) / 4);
  P.forEach((p, i) => { const q = P[(i + 1) % 4]; face(out, 'wood', [[p[0], foot, p[1]], [q[0], foot, q[1]], [q[0], top, q[1]], [p[0], top, p[1]]], [(p[0] + q[0]) / 2 - mid[0], 0, (p[1] + q[1]) / 2 - mid[1]], WHITE2); });
  face(out, 'wood', P.map((p) => [p[0], top, p[1]]), [0, 1, 0], WHITE);
}

/** The sheds and glasshouses of the working yard behind, the small house at the west end, and the two kiosks beside the front path. */
function yard(out, detail) {
  glasshouse(out, detail, [[-29, -32.8], [-6, -32.8], [-6, -24], [-29, -24]], A(74), A(78.2), A(81.3));
  glasshouse(out, detail, [[41, -21.6], [60.6, -19], [59.1, -8.2], [39.4, -11]], A(74), A(79.2), A(81.8));
  if (!detail) return;
  shed(out, [[-15.8, 23], [-11, 23], [-11, 25.2], [-15.8, 25.2]], A(73.5), A(78.4));
  shed(out, [[4.4, 22.9], [9.2, 22.4], [9.4, 24.7], [4.7, 25.2]], A(73.5), A(78.4));
  // In the yard the ground of the World lies lower than the real bench cut into the hill, so these stand by their height, 3.5 m.
  for (const [P, top] of [[[[6.3, -30], [12.3, -29], [11.9, -26.9], [6, -27.8]], 79.1], [[[14.1, -30], [22.3, -27.4], [21.4, -24.3], [13, -26.6]], 79.1], [[[25, -26], [33, -22.4], [32, -20.2], [24, -23.8]], 78.9], [[[19.6, -19], [24, -19], [24, -16], [19.2, -16]], 78.6], [[[-51, -31.6], [-48.8, -29], [-54, -24.3], [-56, -27]], 80.5], [[[-42.2, -30.3], [-40, -28], [-49.4, -19.4], [-51.8, -21.8]], 79.4], [[[-32.7, -34.7], [-31.3, -32], [-38, -29.3], [-39.1, -32]], 79.9]]) shed(out, P, A(74), A(top));
  // The small house at the west end has a hipped roof.
  abox(out, 'wood', [-59, A(74), -10.2], [-50.8, A(79), -1.6], WHITE2);
  hip(out, 'wood', [-59.4, -10.6, -50.4, -1.2], A(79), [-55.6, -6.4, -54.2, -5.4], A(80.3), PLINTH);
}

function build(out, detail) {
  pavilion(out, detail);
  for (const d of [[0, 1], [0, -1], [1, 0], [-1, 0]]) dormer(out, detail, d);
  for (const s of [-1, 1]) wing(out, detail, s);
  vestibule(out, detail);
  // The back rooms: a flat-roofed block behind the pavilion and the nursery houses on either side of it.
  abox(out, 'wood', [-6.7, LOW, -20.9], [1, A(80.5), -11], WHITE2);
  if (detail) for (const [a, b] of [[[-6.7, -20.9], [1, -20.6]], [[-6.7, -20.9], [-6.4, -11.4]], [[0.7, -20.9], [1, -11.4]]]) abox(out, 'wood', [a[0], A(80.45), a[1]], [b[0], A(81.1), b[1]], WHITE);
  nursery(out, detail, -34.7, -6.7, -16.8, -10.8, A(77.95), A(79.25));
  nursery(out, detail, -28.4, -6.7, -22.4, -17, A(77.95), A(79.3));
  nursery(out, detail, 1, 17, -20, -10.8, A(78.5), A(80.6));
  nursery(out, detail, 17, 32.6, -15.6, -10.8, A(78.5), A(79.45));
  yard(out, detail);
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

