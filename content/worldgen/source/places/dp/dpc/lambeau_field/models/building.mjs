/**
 * Lambeau Field, Green Bay: the Packers' bowl of 1957, sunk into its hill, inside the brick and green steel ring of 2003 and the south stands of 2013.
 *
 * Frame (footprint.json): origin in the middle of the pitch, +X east to the atrium and the parking, +Z south. Y = 0 is the concourse at the
 * street west and north (193.5 m); the pitch lies at -4.2 in a hole cut into the ground, and the parking to the east 5 m below Y = 0.
 * Plan: four closed curves (field wall, top of the old bleachers, suite wall, outer wall) fitted to the map and the public orthoimage, matched
 * by the direction they face; `d` 0 to 3 runs from one to the next. The atrium's buildings stand in a frame turned 26 degrees (`Q(o, s)`).
 * Heights: read off open photographs and the shadows in the orthoimage (about 2 m).
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const RAD = Math.PI / 180;
const lerp = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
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
/** A color taken down. */
const dim = (c, f) => c.map((v, i) => (i < 3 ? v * f : v));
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
/** Points from a to b in n steps. */
const seg = (a, b, n) => range(n + 1).map((i) => lerp(a, b, i / n));
/** A flat truss between two chords given as point lists of equal length. */
function lattice(out, slot, A, B, w, color, { web = w * 0.6, posts = true, zig = true, a = true, b = true, n = 4, alt = 0 } = {}) {
  for (let i = 0; i + 1 < A.length; i++) {
    if (a) bar(out, slot, A[i], A[i + 1], w, color, n);
    if (b) bar(out, slot, B[i], B[i + 1], w, color, n);
    if (zig) bar(out, slot, (i + alt) % 2 ? A[i] : B[i], (i + alt) % 2 ? B[i + 1] : A[i + 1], web, color, 3);
  }
  if (posts) for (const i of range(A.length)) bar(out, slot, A[i], B[i], web, color, 3);
}
/** Plan paths round the pitch: `p` a point, `u` the way out, `k` a tag; counterclockwise from above. */
const line = (a, b, u, n, k, last = false) => range(n + (last ? 1 : 0)).map((i) => ({ p: lerp(a, b, i / n), u, k }));
/** A corner round [x, z], from `from` to `to` degrees measured from +Z toward +X. */
const arc = (c, from, to, n, k, last = false, r = 1) =>
  range(n + (last ? 1 : 0)).map((i) => {
    const t = (from + ((to - from) * i) / n) * RAD;
    return { p: c, u: [Math.sin(t) * r, Math.cos(t) * r], k, t: t / RAD };
  });
/** Letters as strokes on a 4 by 6 grid. */
const GLYPH = {
  A: '0026 2640 1232', B: '0006 0636 3645 4544 4433 3303 3342 4241 4130 3000', C: '4536 3616 1605 0501 0110 1030 3041', D: '0006 0626 2644 4442 4220 2000',
  E: '4000 0006 0646 0333', F: '0006 0646 0333', G: '4536 3616 1605 0501 0110 1030 3041 4143 4323', H: '0006 4046 0343', I: '2026', J: '4641 4130 3010 1001', K: '0006 0246 1340',
  L: '0600 0040', M: '0006 0623 2346 4640', N: '0006 0640 4046', O: '1030 3041 4145 4536 3616 1605 0501 0110', P: '0006 0636 3645 4544 4433 3303', Q: '1030 3041 4145 4536 3616 1605 0501 0110 2240',
  R: '0006 0636 3645 4544 4433 3303 2340', S: '4536 3616 1605 0504 0413 1333 3342 4241 4130 3010 1001', T: '2026 0646', U: '0601 0110 1030 3041 4146', V: '0620 2046', W: '0610 1023 2330 3046', X: '0046 0640', Y: '0623 2346 2320', Z: '0646 4600 0040',
  '1': '2026 2615', '8': '1030 3041 4142 4233 3313 1304 0405 0516 1636 3645 4544 4433 1302 0201 0110', '.': '2021', '-': '1333',
};
/** Writes `text` through map(u, v) → point, u centered, v up from 0; `size` the letters' height. */
function write(out, slot, map, text, size, color, dir, { weight = 0.17, gap = 1.1 + weight * 6, narrow = 1 } = {}) {
  const k = (size / 6) * narrow,
    r = size / 6,
    adv = 4 * k + gap * r,
    w = (size * weight) / 2,
    width = (c) => (c === ' ' ? 0.55 : c === 'I' || c === '.' || c === '1' ? 0.62 : 1) * adv;
  let u = -([...text].reduce((s, c) => s + width(c), 0) - gap * r) / 2;
  for (const c of text) {
    const thin = c === 'I' || c === '.' || c === '1' ? 1 : 0;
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
const sign = (out, slot, F, text, u, y, size, d, color, o) => write(out, slot, (x, v) => F.P(u + x, y + v, d), text, size, color, [F.normal[0], 0, F.normal[1]], o);

// ------------------------------------------------------------------------------------- the ring

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.9 },
  stone: { slot: 'trim', graph: 'stone_limestone', roughness: 0.85 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};
const PAINT = ['green', 'seats', 'turf', 'mark', 'roof', 'shade'];
const folded = (draw) => (out) => {
  const to = {};
  for (const how of ['addQuad', 'addTriangle', 'addConvexPolygon', 'addCap']) to[how] = (slot, ...rest) => out[how](PAINT.includes(slot) ? 'paint' : slot, ...rest);
  return draw(to);
};
const BRICK = rgb('8d5547'),
  LIME = rgb('d2c8b2'),
  GREEN = rgb('3f5a4b'),
  GREEN2 = rgb('4d6a59'),
  SEATG = rgb('35604a'),
  SEATG2 = rgb('2f5542'),
  ALU = rgb('b7b9bd'),
  ALU2 = rgb('a5a8ad'),
  YELLOW = rgb('cfae4a'),
  WHITE = rgb('dfe0dd'),
  PAVE = rgb('b9b5ab'),
  DARK = rgb('33393a'),
  GLASS = rgb('4b5f6b'),
  GLASS2 = rgb('6d8794'),
  TURF = rgb('3f7a3a'),
  TURF2 = rgb('4a8742'),
  LINE = rgb('eef1ea'),
  SCREEN = rgb('20262b');
const PIT = -4.2,
  TOP = 24.5;

/** One curve: half axes east, west, north, south and how square its north and south halves are; gives the point that faces angle `a`. */
const curve = ([E, W, N, S, n, s]) => (a) => {
  const [c, q] = [Math.cos(a), Math.sin(a)],
    A = c > 0 ? E : W,
    B = q > 0 ? S : N,
    m = q > 0 ? s : n;
  const e = 1 / (m - 1),
    K = Math.pow(Math.pow(A * Math.abs(c), m * e) + Math.pow(B * Math.abs(q), m * e), 1 / m);
  return [(Math.sign(c) * A * Math.pow(A * Math.abs(c), e)) / K, (Math.sign(q) * B * Math.pow(B * Math.abs(q), e)) / K];
};
const CURVES = [[36.5, 38.5, 62.5, 67, 4.5, 4.5], [80, 84.5, 113, 116, 2.8, 2.8], [98, 88, 119, 123, 2.6, 2.9], [113, 113, 134, 141, 2.5, 3]].map(curve);
/** The nodes between two directions (degrees from east over south), evenly spaced along the three outer curves. */
const nodes = (a, b, n) => {
  const m = 240,
    A = range(m + 1).map((i) => (a + ((b - a) * i) / m) * RAD),
    s = [0];
  for (let i = 1; i <= m; i++) s.push(CURVES.slice(1).reduce((l, f) => { const [p, q] = [f(A[i - 1]), f(A[i])]; return l + Math.hypot(q[0] - p[0], q[1] - p[1]); }, s[i - 1]));
  return range(n + 1).map((k) => {
    const v = (s[m] * k) / n;
    let i = 0;
    while (i < m - 1 && s[i + 1] < v) i++;
    const t = A[i] + ((A[i + 1] - A[i]) * (v - s[i])) / (s[i + 1] - s[i]);
    return { c: CURVES.map((f) => f(t)), u: [Math.cos(t), Math.sin(t)] };
  });
};
/** `d` 0 to 3 between the curves; past 3, `d - 3` is metres out from the outer wall. */
const at = (p, d) => {
  if (d >= 3) return [p.c[3][0] + p.u[0] * (d - 3), p.c[3][1] + p.u[1] * (d - 3)];
  const i = Math.max(0, Math.min(2, Math.floor(d)));
  return lerp(p.c[i], p.c[i + 1], d - i);
};
const on = (p, d, y) => { const q = at(p, d); return [q[0], y, q[1]]; };
const mid = (p, q) => ({ c: p.c.map((v, i) => lerp(v, q.c[i], 0.5)), u: lerp(p.u, q.u, 0.5) });
/** `e` metres along the ring from node p at depth d. */
const by = (p, d, e, y) => { const q = at(p, d), l = Math.hypot(...p.u); return [q[0] + (p.u[1] / l) * e, y, q[1] - (p.u[0] / l) * e]; };
/** Lofts [d, y, color?, slot?] round the nodes; `inward` turns the faces to the pitch. */
function shell(out, slot, L, profile, color, inward = false) {
  for (let k = 0; k + 1 < profile.length; k++) {
    const [d, y] = profile[k],
      [D, Y, tint = color, own = slot] = profile[k + 1];
    for (let i = 0; i + 1 < L.length; i++) {
      const q = [on(L[i + 1], d, y), on(L[i], d, y), on(L[i], D, Y), on(L[i + 1], D, Y)],
        p = inward ? [q[1], q[0], q[3], q[2]] : q;
      const v = p.slice(1).map((e) => e.map((x, j) => x - p[0][j]));
      const det = v[0][0] * (v[1][1] * v[2][2] - v[1][2] * v[2][1]) - v[0][1] * (v[1][0] * v[2][2] - v[1][2] * v[2][0]) + v[0][2] * (v[1][0] * v[2][1] - v[1][1] * v[2][0]);
      if (Math.abs(det) < 2e-3) quad4(out, own, ...p, tint);
      else { tri(out, own, p[0], p[1], p[2], tint); tri(out, own, p[0], p[2], p[3], tint); }
    }
  }
}
/** Closes the end of a sector: the outline of [d, y] at p, looking `s` along the ring. */
const gable = (out, slot, p, outline, s, color) => face(out, slot, outline.map(([d, y]) => on(p, d, y)), [-p.u[1] * s, 0, p.u[0] * s], color);
/** A rake of rows from [d0, y0] to [d1, y1] with its yellow aisles and the dark ways out. */
function rows(out, L, detail, [d0, y0], [d1, y1], n, [a, b], { aisles = 0, ways = 0 } = {}) {
  const N = pick(detail, 1, 1, Math.max(2, Math.round(n / 2)), n),
    s = [[d0, y0]];
  if (N === 1) s.push([d1, y1, a]);
  else for (const i of range(N)) { const y = y0 + ((y1 - y0) * (i + 1)) / N; s.push([d0 + ((d1 - d0) * i) / N, y, dim(b, 0.8)], [d0 + ((d1 - d0) * (i + 1)) / N, y, i % 2 ? a : b]); }
  shell(out, 'seats', L, s, a, true);
  const f = (d) => y0 + ((y1 - y0) * (d - d0)) / (d1 - d0) + (y1 - y0) / N + 0.1;
  if (aisles) range(L.length - 1).forEach((i) => {
    if (i % aisles) return;
    const p = L[i], [e, D] = [d0 + 0.02, d1 - (d1 - d0) / N], w = detail > 2 ? 0.4 : 0.6;
    face(out, 'mark', [by(p, e, -w, f(e)), by(p, e, w, f(e)), by(p, D, w, f(D)), by(p, D, -w, f(D))], UP, YELLOW);
  });
  if (ways) range(L.length - 1).forEach((i) => {
    if (i % ways) return;
    const p = mid(L[i], L[i + 1]), e = d0 + (d1 - d0) * 0.5, y = f(e) - 0.6, back = e + (d1 - d0) * 0.13;
    const B = (d, w, h) => by(p, d, w, h), n = [-p.u[0], 0, -p.u[1]];
    face(out, 'mark', [B(e, -1.5, y - 0.8), B(e, 1.5, y - 0.8), B(e, 1.5, y + 2.4), B(e, -1.5, y + 2.4)], n, YELLOW);
    face(out, 'shade', [B(e - 0.004, -1.1, y - 0.6), B(e - 0.004, 1.1, y - 0.6), B(e - 0.004, 1.1, y + 2), B(e - 0.004, -1.1, y + 2)], n, DARK);
    face(out, 'mark', [B(e, -1.5, y + 2.4), B(e, 1.5, y + 2.4), B(back, 1.5, y + 2.4), B(back, -1.5, y + 2.4)], UP, ALU2);
    for (const w of [-1.5, 1.5]) face(out, 'mark', [B(e, w, y - 0.8), B(back, w, y + 2.4), B(e, w, y + 2.4)], [p.u[1] * w, 0, -p.u[0] * w], ALU2);
  });
}

const DIGIT = {
  0: [[0, 0, 1, 0], [1, 0, 1, 1], [0, 1, 1, 1], [0, 0, 0, 1]], 1: [[0.5, 0, 0.5, 1]], 2: [[0, 1, 1, 1], [1, 0.5, 1, 1], [0, 0.5, 1, 0.5], [0, 0, 0, 0.5], [0, 0, 1, 0]],
  3: [[0, 1, 1, 1], [1, 0, 1, 1], [0, 0.5, 1, 0.5], [0, 0, 1, 0]], 4: [[0, 0.5, 0, 1], [1, 0, 1, 1], [0, 0.5, 1, 0.5]], 5: [[0, 1, 1, 1], [0, 0.5, 0, 1], [0, 0.5, 1, 0.5], [1, 0, 1, 0.5], [0, 0, 1, 0]],
};
/** Grass, its lines and numbers of yards, the walk round it and the goals. */
function field(out, detail) {
  const L = nodes(0, 360, pick(detail, 16, 20, 32, 48)).slice(1),
    y = PIT;
  face(out, 'turf', L.map((p) => on(p, 0, y)), UP, detail ? rgb('9aa29b') : TURF);
  if (!detail) return;
  face(out, 'turf', L.map((p) => { const q = at(p, 0); return [q[0] * 0.91, y + 0.08, q[1] * 0.945]; }), UP, TURF);
  const R = (a, b, c, d, h, color, slot = 'mark') => face(out, slot, [[a, y + h, b], [a, y + h, d], [c, y + h, d], [c, y + h, b]], UP, color);
  const [hx, hz] = [24.4, 54.9];
  if (detail > 1) for (const i of range(10)) if (i % 2) R(-hx, -45.72 + i * 9.144, hx, -45.72 + (i + 1) * 9.144, 0.12, TURF2, 'turf');
  for (const s of [-1, 1]) R(-hx, s > 0 ? 45.72 : -hz, hx, s > 0 ? hz : -45.72, 0.12, rgb('35664a'), 'turf');
  const w = pick(detail, 0, 0.3, 0.16, 0.1);
  for (const s of [-1, 1]) {
    R(s * hx - w * 3, -hz - 0.5, s * hx + w * 3, hz + 0.5, 0.17, LINE);
    R(-hx, s * hz - w * 3, hx, s * hz + w * 3, 0.17, LINE);
  }
  const step = detail > 1 ? 4.572 : 9.144;
  for (const i of range(Math.round(91.44 / step) + 1)) R(-hx, -45.72 + i * step - w, hx, -45.72 + i * step + w, 0.17, LINE);
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    const G = (x, h) => [x, y + h, s * hz], r = detail > 2 ? 0.16 : 0.24;
    bar(out, 'mark', [0, y, s * (hz + 2)], [0, y + 3.05, s * (hz + 2)], r * 1.4, YELLOW);
    bar(out, 'mark', [0, y + 3.05, s * (hz + 2)], [0, y + 3.05, s * hz], r, YELLOW);
    bar(out, 'mark', G(-2.9, 3.05), G(2.9, 3.05), r, YELLOW);
    for (const x of [-2.82, 2.82]) bar(out, 'mark', G(x, 3.05), G(x, 13.7), r, YELLOW);
  }
  if (detail > 2) for (const i of range(9)) for (const s of [-1, 1]) for (const [k, c] of [...String((5 - Math.abs(i - 4)) * 10)].entries()) for (const [a, b, e, f] of DIGIT[c]) {
    const q = (g, h) => [s * (15.4 - h * 1.8), -36.576 + i * 9.144 - s * (g * 1.1 - 0.55 + (k ? 0.75 : -0.75))], [x0, z0] = q(a, b), [x1, z1] = q(e, f);
    R(Math.min(x0, x1) - 0.12, Math.min(z0, z1) - 0.12, Math.max(x0, x1) + 0.12, Math.max(z0, z1) + 0.12, 0.17, LINE);
  }
}

/** The sectors of the ring by direction: [from, to, steps, kind]. */
const SECTORS = [
  [-52, 30, [5, 8, 16, 30], 'east'],
  [30, 63, [2, 3, 6, 10], 'corner'],
  [63, 113, [3, 4, 7, 14], 'south'],
  [113, 158, [3, 4, 7, 14], 'deck'],
  [158, 200, [2, 3, 6, 12], 'press'],
  [200, 308, [6, 9, 17, 34], 'north'],
];
const CROWN = { east: TOP, corner: 28, south: 34, deck: 32.5, press: 27.5, north: TOP };
const STAND = ['corner', 'south', 'deck'];

function bowl(out, detail) {
  for (const [a, b, n, kind] of SECTORS) {
    const L = nodes(a, b, n[detail]),
      up = CROWN[kind],
      green = detail > 1 ? { aisles: detail - 1 } : {};
    shell(out, 'green', L, [[0, PIT - 0.2], [0, -2.8], [0.03, -2.8]], GREEN2, true);
    rows(out, L, detail, [0.03, -2.9], [1, 11.2], 20, [ALU, ALU2], detail > 1 ? { aisles: detail > 2 ? 2 : 1, ways: detail > 2 ? 4 : 0 } : {});
    if (kind === 'north' || kind === 'press') suites(out, L, detail, 1, 2, 11.2, up);
    else if (kind === 'east') {
      shell(out, 'green', L, [[1, 11.2], [1, 12]], GREEN2, true);
      rows(out, L, detail, [1, 12], [1.9, 17.4], 8, [SEATG, SEATG2], green);
      suites(out, L, detail, 1.9, 2, 17.4, up);
    } else {
      const [y1, y2, lift] = kind === 'corner' ? [18, 26, 21] : [19, 30, 22.2];
      shell(out, 'green', L, [[1, 11.2], [1, 13]], GREEN2, true);
      rows(out, L, detail, [1, 13], [1.95, y1], 8, [SEATG, SEATG2], green);
      shell(out, 'glass', L, [[1.95, y1], [1.95, lift - 1.6]], GLASS, true);
      shell(out, 'green', L, [[1.95, lift - 1.6], [1.62, lift - 1.6], [1.62, lift]], GREEN, true);
      rows(out, L, detail, [1.62, lift], [2.45, y2], 9, [SEATG, SEATG2], green);
      shell(out, 'glass', L, [[2.45, y2], [2.45, up - 1.2]], GLASS, true);
      shell(out, 'green', L, [[2.45, up - 1.2], [2.25, up - 1.2], [2.25, up]], GREEN, true);
      shell(out, 'roof', L, [[3, up], [2.25, up]], WHITE);
    }
    outside(out, L, detail, kind, up);
  }
  // Where a higher sector meets a lower one its end wall shows.
  SECTORS.forEach(([, b, , k], i) => {
    const m = SECTORS[(i + 1) % SECTORS.length][3], p = nodes(b, b + 1, 1)[0], [lo, hi, s] = CROWN[k] > CROWN[m] ? [m, k, 1] : [k, m, -1];
    if (CROWN[lo] === CROWN[hi]) return;
    const e = STAND.includes(hi) ? 2.25 : 1.95;
    if (STAND.includes(hi) && !STAND.includes(lo)) gable(out, 'green', p, [[1, 11.2], [1, 13], [1.62, 21], [2.25, CROWN[hi]], [3, CROWN[hi]], [3, 11.2]], s, GREEN);
    else gable(out, 'green', p, [[e, CROWN[lo] - 4], [e, CROWN[hi]], [3, CROWN[hi]], [3, CROWN[lo] - 4]], s, GREEN);
  });
}
/** Two storeys of glazed boxes over the seats, the roof's edge and the white roof. */
function suites(out, L, detail, d0, d, y, up) {
  const o = d - 0.05;
  if (d0 < d) shell(out, 'seats', L, [[d0, y], [d, y]], ALU2, true);
  if (!detail) shell(out, 'glass', L, [[d, y], [d, up - 2]], GLASS, true);
  else { const h = (up - 3.2 - y) / 2; shell(out, 'green', L, [[d, y], [d, y + 1.2], [d, y + 0.2 + h, GLASS, 'glass'], [d, y + 1.2 + h], [d, up - 2, GLASS, 'glass']], GREEN, true); }
  shell(out, 'green', L, [[d, up - 2], [o, up - 2], [o, up]], GREEN, true);
  shell(out, 'roof', L, [[3, up], [o, up]], WHITE);
  if (detail > 2) for (const [i, p] of L.entries()) for (const f of i + 1 < L.length ? [p, mid(p, L[i + 1])] : []) face(out, 'green', [by(f, d - 0.012, -0.16, y + 1.2), by(f, d - 0.012, 0.16, y + 1.2), by(f, d - 0.012, 0.16, up - 2), by(f, d - 0.012, -0.16, up - 2)], [-f.u[0], 0, -f.u[1]], GREEN2);
}
/** The outer wall: a stone base, the open concourse behind brick piers, green steel with windows above. */
function outside(out, L, detail, kind, up) {
  if (kind === 'east') {
    // Plain where the atrium stands against it, piers north of that.
    const k = detail ? L.findIndex((p) => Math.atan2(p.u[1], p.u[0]) > -26 * RAD) : 0,
      R = L.slice(k);
    shell(out, 'stone', R, [[3, -6], [3, 2.6]], LIME);
    shell(out, 'green', R, [[3, 2.6], [3, up]], GREEN);
    if (k) outside(out, L.slice(0, k + 1), detail, 'north', up);
    return;
  }
  if (!detail) { shell(out, 'stone', L, [[3, -3.4], [3, 2.6]], LIME); shell(out, 'brick', L, [[3, 2.6], [3, 13]], dim(BRICK, 0.7)); shell(out, 'green', L, [[3, 13], [3, up]], GREEN); return; }
  shell(out, 'stone', L, [[3, -3.4], [3, 2.6], [2.9, 2.6]], LIME);
  shell(out, 'shade', L, [[2.9, 2.6], [2.9, 13], [3, 13]], DARK);
  shell(out, 'green', L, [[3, 13], [3, 13.9, LIME, 'stone'], [3, up]], GREEN);
  if (detail > 1) shell(out, 'green', L, [[2.96, 7.4], [2.96, 8.2], [2.9, 8.2]], GREEN2);
  const M = L.slice(0, -1).flatMap((p, i) => (detail === 2 ? [p, mid(p, L[i + 1])] : [p])),
    w = detail > 1 ? 0.85 : 1.6;
  const pier = (p, slot, d, D, e, y, Y, color, top = true) => {
    const t = [p.u[1], 0, -p.u[0]];
    face(out, slot, [by(p, D, -e, y), by(p, D, e, y), by(p, D, e, Y), by(p, D, -e, Y)], [p.u[0], 0, p.u[1]], color);
    for (const s of [-1, 1]) face(out, slot, [by(p, d, s * e, y), by(p, D, s * e, y), by(p, D, s * e, Y), by(p, d, s * e, Y)], t.map((v) => v * s), color);
    if (top) face(out, slot, [by(p, d, -e, Y), by(p, D, -e, Y), by(p, D, e, Y), by(p, d, e, Y)], UP, color);
  };
  M.forEach((p, i) => {
    pier(p, 'brick', 2.9, 3.9, w, -3.4, detail > 1 ? 13.6 : 14.4, BRICK, detail < 2);
    if (detail > 1) pier(p, 'stone', 3, 4, w + 0.12, 13.6, 14.5, LIME);
    if (detail > 2) pier(p, 'green', 3, 3.35, 0.35, 14.5, up - 0.1, GREEN2);
    const r = i + 1 < M.length ? M[i + 1] : L[L.length - 1],
      q = mid(p, r),
      e = Math.max(1, Math.hypot(at(r, 3)[0] - at(p, 3)[0], at(r, 3)[1] - at(p, 3)[1]) / 2 - w - 0.9);
    const R = (slot, x0, x1, y, Y, d, color) => face(out, slot, [by(q, d, x0, y), by(q, d, x1, y), by(q, d, x1, Y), by(q, d, x0, Y)], [q.u[0], 0, q.u[1]], color);
    for (const [y, Y] of up > 30 ? [[15.4, 20.6], [22.6, 26.6]] : [[15.4, 21.4]]) {
      if (detail > 2) R('green', -e - 0.2, e + 0.2, y - 0.2, Y + 0.2, 3.16, GREEN2);
      R('glass', -e, e, y, Y, detail > 2 ? 3.24 : 3.2, GLASS2);
      if (detail > 2) for (const x of [-e / 3, e / 3]) R('green', x - 0.1, x + 0.1, y, Y, 3.31, GREEN);
    }
  });
}

// ------------------------------------------------------------------------------------- the buildings round it

/** Metres out (`o`, to the parking) and along (`s`, south) from the outer corner of the north-east tower. */
const Q = (o, s) => [197 + o * 0.898 - s * 0.44, -53 + o * 0.44 + s * 0.898];
/** A block over a plan polygon with its own roof. */
const mass = (out, slot, ring, y, Y, color, { roof = WHITE, top = true } = {}) => extrude(out, slot, ring, y, Y, color, { topSlot: 'roof', topColor: roof, top });
/** The same wall, `d` metres further out. */
const ahead = (F, d) => ({ ...F, P: (u, y, e = 0) => F.P(u, y, e + d) });
/** Bays of windows on a wall from u0 to u1: [y, Y] each storey. */
function bays(out, detail, F, u0, u1, n, storeys, { share = 0.72, frame = LIME, glass = GLASS2, sash = 2 } = {}) {
  const w = (u1 - u0) / n;
  for (const i of range(n)) for (const [y, Y] of storeys) {
    const c = u0 + w * (i + 0.5), e = (w * share) / 2;
    const R = (a, b, h, H, d, slot, color) => face(out, slot, [F.P(a, h, d), F.P(b, h, d), F.P(b, H, d), F.P(a, H, d)], [F.normal[0], 0, F.normal[1]], color);
    if (detail > 1) R(c - e - 0.4, c + e + 0.4, y - 0.4, Y + 0.5, 0.06, 'stone', frame);
    R(c - e, c + e, y, Y, 0.13, 'glass', glass);
    if (detail < 3) continue;
    for (const k of range(sash)) { const x = c - e + ((k + 1) * 2 * e) / (sash + 1); R(x - 0.11, x + 0.11, y, Y, 0.2, 'green', GREEN2); }
    if (Y - y > 3.5) R(c - e, c + e, y + (Y - y) * 0.62, y + (Y - y) * 0.62 + 0.24, 0.27, 'green', GREEN2);
  }
}
/** A round disc on a wall. */
const disc = (out, F, u, y, rx, ry, d, color, m = 16) => face(out, 'mark', range(m).map((i) => F.P(u + Math.cos((i / m) * 2 * Math.PI) * rx, y + Math.sin((i / m) * 2 * Math.PI) * ry, d)), [F.normal[0], 0, F.normal[1]], color);
/** A gate tower centered on `u` of a wall: brick with stone corners, the team's disc near the top. */
function pylon(out, detail, F, u, w, t, y, Y) {
  fbox(out, 'brick', F, u - w / 2, u + w / 2, y, Y, -t, 0, BRICK);
  if (detail < 2) return;
  for (const s of [-1, 1]) fbox(out, 'stone', F, s > 0 ? u + w / 2 - 1.3 : u - w / 2 - 0.15, s > 0 ? u + w / 2 + 0.15 : u - w / 2 + 1.3, y, Y - 1.2, -t * 0.6, 0.15, LIME);
  fbox(out, 'stone', F, u - w / 2 - 0.3, u + w / 2 + 0.3, Y - 1.2, Y + 0.25, -t - 0.2, 0.3, LIME, { bottom: true });
  if (detail > 2) { disc(out, F, u, Y - 4, 1.85, 1.35, 0.3, LINE); disc(out, F, u, Y - 4, 1.45, 1.05, 0.38, GREEN); }
}
/** Lamps on a steel frame over the ring's roof. */
function lamps(out, detail, t, y0, w = 22) {
  if (!detail) return;
  const p = nodes(t, t + 1, 1)[0], P = (e, y, d = 2.35) => by(p, d, e, y), r = detail > 2 ? 0.45 : 0.8, m = detail > 1 ? 4 : 3;
  for (const e of detail > 1 ? [-w / 3, 0, w / 3] : [-w / 3, w / 3]) bar(out, 'green', P(e, y0 - 0.5), P(e, y0 + 15), r, GREEN, m);
  for (const y of [y0 + 11, y0 + 14.4]) {
    bar(out, 'green', P(-w / 2, y), P(w / 2, y), r, GREEN, m);
    if (detail < 2) continue;
    const n = detail > 2 ? 12 : 6;
    for (const i of range(n)) {
      const [x, , z] = P(-w / 2 + (w * (i + 0.5)) / n, 0);
      fbox(out, 'mark', facade([x, z], [-p.u[1], p.u[0]]), -w / n / 2.6, w / n / 2.6, y + 0.35, y + 1.75, -0.4, 0.4, rgb('c9cdcc'), { bottom: true });
    }
  }
}

/** The two score boards: the north one with the name on its back, the larger south one over the upper deck. */
function boards(out, detail) {
  const S = facade([-17, -123], [1, 0]);
  fbox(out, 'green', S, 0, 44, TOP - 0.4, 37, -7, 0, GREEN);
  if (detail) {
    fbox(out, 'green', S, 10, 34, 36.8, 39.5, -5.5, -1.5, GREEN);
    fbox(out, 'shade', S, 5.5, 38.5, 24.9, 36.2, -0.2, 0.14, SCREEN);
    if (detail > 1) for (const [a, b] of [[0.7, 4.8], [39.2, 43.3]]) fbox(out, 'green', S, a, b, 25.4, 35.8, -0.2, 0.14, rgb('38604b'));
    if (detail > 1) sign(out, 'mark', facade([27, -130], [-1, 0]), 'LAMBEAU FIELD', 22, 32, 3, 0.15, LINE);
  }
  const y = CROWN.south, W = facade([26, 135.5], [-1, 0]);
  fbox(out, 'green', W, 6, 44, y + 1.4, y + 14.6, -4, 0, GREEN, { bottom: true });
  if (!detail) return;
  fbox(out, 'shade', W, 8, 42, y + 2, y + 14, -0.2, 0.14, SCREEN);
  for (const a of [0, 45]) fbox(out, 'green', W, a, a + 5, y + 1.4, y + 12, -3, -0.4, GREEN2, { bottom: true });
  for (const u of detail > 1 ? [1, 9, 17, 25, 33, 41, 49] : [9, 41]) bar(out, 'green', W.P(u, y - 0.3, -4.6), W.P(u, y + 16.4, -4.6), detail > 1 ? 0.6 : 1.2, GREEN2, detail > 1 ? 4 : 3);
  if (detail < 2) return;
  for (const h of [0.6, 16.2]) bar(out, 'green', W.P(0, y + h, -4.6), W.P(50, y + h, -4.6), 0.6, GREEN2);
  sign(out, 'mark', W, 'LAMBEAU FIELD', 25, y + 15.2, 2.2, -1.6, LINE);
  bar(out, 'green', W.P(10, y + 15.1, -1.9), W.P(40, y + 15.1, -1.9), 0.3, GREEN2);
}

/** The west and north gates in the ring. */
function gates(out, detail) {
  if (!detail) return;
  mass(out, 'green', [[-108, -17], [-108, 21], [-118.5, 21], [-118.5, -17]], -1.6, 25.6, GREEN);
  const F = facade([-118.5, 2], [0, 1]), near = detail > 1;
  for (const u of [-13.5, 13.5]) pylon(out, detail, ahead(F, 1.6), u, 10, 9, -1.6, 29.5);
  if (near) fbox(out, 'brick', F, -8.6, 8.6, -1.6, 15, -0.3, 0.3, BRICK);
  bays(out, detail, near ? ahead(F, 0.3) : F, -8.4, 8.4, 3, [[1.2, 4], [7, 14]], { share: 0.8 });
  bays(out, detail, F, -8.4, 8.4, 3, [[16, 24]], { share: 0.8, frame: GREEN2 });
  if (near) sign(out, 'mark', F, 'LAMBEAU FIELD', 0, 20.4, 1.3, 0.4, LINE);
  const N = facade([14, -152], [-1, 0]);
  mass(out, 'green', [[-9, -130], [-9, -150], [14, -150], [14, -130]], -1.6, 24, GREEN2);
  for (const u of [4, 19]) fbox(out, 'brick', N, u - 3.4, u + 3.4, -1.6, 26.6, -12, 0, BRICK);
  fbox(out, 'stone', N, 0.4, 22.6, 26.6, 28.4, -12.2, 0.2, LIME, { bottom: true });
  if (near) for (const u of [0.4, 6.4, 15.6, 21.6]) fbox(out, 'stone', N, u - 0.1, u + 1.1, -1.6, 26.6, -4, 0.14, LIME);
  bays(out, detail, facade([14, -150], [-1, 0]), 7.6, 15.4, 1, [[1, 4], [7, 15], [17, 25]], { share: 0.86, frame: GREEN });
  if (near) { disc(out, N, 11.5, 22, 2.3, 2.3, -1.6, LINE, 20); disc(out, N, 11.5, 22, 1.95, 1.95, -1.5, rgb('d9d6c8'), 20); }
}

/** The north-east tower, the long brick front on the parking and the atrium's glass. */
function atrium(out, detail) {
  const G = -5.6, near = detail > 1;
  mass(out, 'brick', [Q(0, 0), Q(-23.5, 0), Q(-23.5, 20), Q(0, 20)], G, 23, BRICK, { top: false });
  mass(out, 'green', [Q(-0.6, 0.6), Q(-22.9, 0.6), Q(-22.9, 19.4), Q(-0.6, 19.4)], 22.9, 25.6, GREEN);
  if (detail) extrude(out, 'stone', [Q(0.3, -0.3), Q(-23.8, -0.3), Q(-23.8, 20.3), Q(0.3, 20.3)], 21.9, 23.05, LIME, { bottom: true });
  mass(out, 'brick', [Q(-1, 19.5), Q(-24, 19.5), Q(-24, 78), Q(-1, 78)], G, 12.6, BRICK);
  mass(out, 'green', [Q(-1.6, 19.5), Q(-23.8, 19.5), Q(-23.8, 78), Q(-1.6, 78)], 12.5, 18, GREEN);
  mass(out, 'brick', [Q(-1.5, 77.5), Q(-28, 77.5), Q(-28, 146.5), Q(-1.5, 146.5)], G, 12.6, BRICK);
  mass(out, 'green', [Q(-2.1, 77.5), Q(-27.8, 77.5), Q(-27.8, 146.5), Q(-2.1, 146.5)], 12.5, 18.2, GREEN);
  mass(out, 'brick', [Q(4, 146), Q(-22, 146), Q(-22, 162.5), Q(4, 162.5)], G, 19.5, BRICK);
  const E = wallFace(Q(-1, 78), Q(-1, 20)), T = wallFace(Q(0, 20), Q(0, 0)), TN = wallFace(Q(0, 0), Q(-23.5, 0)), B = wallFace(Q(-1.5, 146), Q(-1.5, 78));
  if (detail) {
    for (const F of [E, B]) fbox(out, 'stone', F, 0, F.length, G, -2.6, -0.5, 0.35, LIME);
    for (const F of [T, TN]) fbox(out, 'stone', F, -0.3, F.length + 0.3, G, -2.6, -0.5, 0.35, LIME);
    bays(out, detail, E, 1, 57, 7, [[-1.4, 1.2], [3.6, 10.6]]);
    bays(out, detail, ahead(E, -0.6), 1, 57, 7, [[13.6, 17]], { frame: GREEN2, share: 0.84 });
    for (const F of [T, TN]) bays(out, detail, F, F.length / 2 - 6.5, F.length / 2 + 6.5, 1, [[-1.4, 1.2], [3.6, 10.6], [13.4, 19.4]], { share: 0.9, sash: 3 });
    if (near) for (const F of [T, TN]) sign(out, 'mark', F, 'GREEN BAY PACKERS', F.length / 2, 20.4, 1.1, 0.12, LINE, { narrow: 0.8 });
    if (near) for (const i of range(8)) fbox(out, 'brick', E, i * 8 + 0.4, i * 8 + 1.6, -2.6, 12.9, -0.4, 0.5, BRICK);
    // The east gate: dark openings between two pylons over a stair, and the block beside it.
    const g = B.length;
    for (const u of [g - 5, g - 38]) pylon(out, detail, ahead(B, 1.6), u, 9.5, 11, G, 25.5);
    bays(out, detail, B, g - 33, g - 10, 3, [[0.8, 9.4]], { glass: DARK, share: 0.78, sash: 0 });
    bays(out, detail, ahead(B, -0.6), g - 33, g - 10, 3, [[13.6, 16.8]], { frame: GREEN2, share: 0.8 });
    bays(out, detail, B, 1, 24, 3, [[-1.2, 1], [3.6, 11]], { glass: DARK });
    if (near) for (const [k, y] of [-2.6, -3.5, -4.4].entries()) fbox(out, 'stone', B, g - 33, g - 10, G, y, 0.2, 2.2 + k * 2, LIME);
  }
  mass(out, 'glass', [[107.5, -76.5], [164, -49], [146, -9], [119, 46], [109, 46], [109, 0]], G, 17.7, GLASS2, { top: false });
  extrude(out, 'roof', [[104.5, -81], [167.5, -50.5], [147.5, -9], [119.5, 48], [109, 49], [109, 0]], 17.6, 19, WHITE, { bottom: true });
  if (!detail) return;
  const n = pick(detail, 0, 12, 20, 32), A = wallFace([164, -49], [107.5, -76.5]), a = A.length;
  lathe(out, 'green', [132, 2], [[18.8, 10, 10], [23.6, 10, 10]], n, GREEN, { capTop: false });
  lathe(out, 'roof', [132, 2], [[23.6, 10.4, 10.4], [24.4, 10.4, 10.4]], n, WHITE, { capBottom: true });
  fbox(out, 'stone', A, -1, a + 1, G, 0.15, -1, 0.6, LIME);
  if (!near) return;
  const m = detail > 2 ? 15 : 8;
  for (const i of range(m)) { const u = 1.5 + (i * (a - 3)) / (m - 1); fbox(out, 'mark', A, u - 0.13, u + 0.13, 0.1, 17.6, -0.1, 0.3, GREEN2); }
  for (const y of [4.4, 8.6, 12.8]) fbox(out, 'mark', A, 1, a - 1, y, y + 0.3, -0.1, 0.22, GREEN2, { bottom: true });
  fbox(out, 'green', A, a / 2 - 16, a / 2 + 16, 4.2, 4.9, 0.1, 3.4, GREEN, { bottom: true });
  sign(out, 'mark', A, 'LAMBEAU FIELD ATRIUM', a / 2, 14.4, 1.9, 0.5, LINE);
}

/** South: the gate, the offices behind the end zone, the long wing with its plant and the low decks on the parking. */
function south(out, detail) {
  mass(out, 'brick', [[-37, 144], [-18, 151.5], [-24, 164], [1, 175.5], [18, 156], [14, 134], [-30, 134]], -3, 17, BRICK);
  mass(out, 'brick', [[14, 170], [30, 132], [46.5, 132], [46.5, 156], [30, 194]], -6, 21, BRICK);
  mass(out, 'green', [[46, 130], [72, 112], [110, 90], [113, 103], [76, 175], [50, 163], [46, 156]], -5.6, 19, GREEN);
  mass(out, 'green', [[50, 161], [79, 174], [74, 193], [41, 177]], -8, 4, GREEN2, { roof: rgb('6f8c76') });
  mass(out, 'brick', [Q(0, 162), Q(35, 162), Q(35, 283), Q(0, 283)], -7, 18.5, BRICK);
  mass(out, 'brick', [Q(-0.6, 283), Q(35.6, 283), Q(35.6, 304), Q(-0.6, 304)], -7, 16.5, BRICK, { roof: rgb('a8aaa6') });
  mass(out, 'stone', [Q(-1.4, 109), Q(34.5, 109), Q(34.5, 120), Q(64.5, 120), Q(64.5, 154), Q(54.5, 154), Q(54.5, 165), Q(34, 165), Q(3, 146)], -7, 0, LIME, { roof: PAVE });
  mass(out, 'brick', [Q(35, 165), Q(85.5, 165), Q(85.5, 277), Q(35, 277)], -7, 4.5, BRICK, { roof: rgb('c9cac6') });
  if (!detail) return;
  const walls = [
    [wallFace(Q(35, 283), Q(35, 165)), 14, [[7, 10], [12.4, 15.6]]],
    [wallFace(Q(0, 200), Q(0, 283)), 9, [[-3.6, -0.6], [1.6, 4.8], [7, 10], [12.4, 15.6]]],
    [wallFace(Q(85.5, 277), Q(85.5, 165)), 12, [[-3.6, -0.6], [1, 3.4]]],
    [wallFace([14, 170], [30, 194]), 3, [[0, 3.4], [6, 12], [14, 19]]],
    [wallFace([-24, 164], [1, 175.5]), 4, [[0, 3.4], [6, 14]]],
  ];
  for (const [F, n, h] of walls) bays(out, detail, F, 1.5, F.length - 1.5, n, h, { share: 0.66 });
  if (detail < 2) return;
  for (const o of [6, 14, 22, 30]) lathe(out, 'mark', Q(o, 293), [[16.4, 2.6, 2.6], [18.4, 2.6, 2.6]], 10, rgb('bfc3c0'));
  const plant = [[12, 180, 5, 9, 18.4, 2.2], [22, 206, 6, 6, 18.4, 1.8], [11, 234, 5, 11, 18.4, 2.4], [24, 258, 6, 7, 18.4, 1.8], [-14, 30, 5, 6, 17.9, 1.7], [-14, 44, 5, 6, 17.9, 1.7], [-14, 60, 5, 6, 17.9, 1.7]];
  for (const [o, s, w, l, y, h] of plant) mass(out, 'mark', [Q(o, s), Q(o + w, s), Q(o + w, s + l), Q(o, s + l)], y, y + h, rgb('c4c7c4'), { roof: rgb('cfd1ce') });
}

function build(out, detail) {
  field(out, detail);
  bowl(out, detail);
  boards(out, detail);
  gates(out, detail);
  atrium(out, detail);
  south(out, detail);
  for (const t of [-24, 14, 166, 204]) lamps(out, detail, t, t === 166 ? CROWN.press : TOP);
}

const wrap = (draw, maxTriangles) =>
  folded(layered(outward(draw, { maxTriangles, bowl: true }), { over: ['shade', 'brick', 'stone', 'green', 'glass', 'roof', 'seats', 'turf', 'mark'] }));
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
