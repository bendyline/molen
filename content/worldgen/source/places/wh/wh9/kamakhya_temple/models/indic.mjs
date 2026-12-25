/**
 * Shared vocabulary for the Indian temple recipes that carry a copy of this file: mitred rings and
 * mouldings, stepped plans, turned pots and ribbed discs, curved spires, the little shrines, arches and
 * figures their walls are made of, stairs, flags and poles.
 *
 * Metres, +Y up. A ring is a list of [x, z] ordered by outwardRing(), so every wall drawn from it faces out.
 * `d` is the level of detail everywhere: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { abox, facade, fan, fbox, lathe, outwardRing, quad4, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const REF = 'palette:#ffffff';

/** The value for a detail level: 0 skyline, 1 district, 2 street, 3 closeup. */
export const pick = (d, ...values) => values[d];
export const box = (out, slot, x0, y0, z0, x1, y1, z1, color, bottom = false) =>
  abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom });
export const rect = (x0, z0, x1, z1) => [
  [x0, z1],
  [x1, z1],
  [x1, z0],
  [x0, z0],
];
export const sq = ([x, z], h, k = h) => rect(x - h, z - k, x + h, z + k);
/** A flat panel on a facade. */
export const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
/** The four facades of a square, u from the middle of each: front +Z, right +X, back, left. */
export const sides = ([x, z], h, k = h) => [
  facade([x, z + k], [1, 0]),
  facade([x + h, z], [0, -1]),
  facade([x, z - k], [-1, 0]),
  facade([x - h, z], [0, 1]),
];

/** A ring moved outward by d with mitred corners; negative d moves it in. */
export function offset(ring, d) {
  const r = outwardRing(ring);
  if (d === 0) return r;
  const n = r.length;
  const side = (a, b) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  };
  return r.map((p, i) => {
    const m = side(r[(i + n - 1) % n], p),
      k = side(p, r[(i + 1) % n]);
    const s = d / (1 + m[0] * k[0] + m[1] * k[1]);
    return [p[0] + (m[0] + k[0]) * s, p[1] + (m[1] + k[1]) * s];
  });
}

export const scaled = (ring, [x, z], s, t = s) => ring.map(([a, b]) => [x + (a - x) * s, z + (b - z) * t]);

/** The walls between matching rings at rising heights: rows of [ring, y, color, slot]. */
export function skin(out, slot, rows, color) {
  for (let j = 0; j + 1 < rows.length; j++) {
    const [r, y] = rows[j],
      [R, Y, c = color, s = slot] = rows[j + 1];
    for (let i = 0; i < r.length; i++) {
      const k = (i + 1) % r.length;
      quad4(out, s, [r[i][0], y, r[i][1]], [r[k][0], y, r[k][1]], [R[k][0], Y, R[k][1]], [R[i][0], Y, R[i][1]], c);
    }
  }
}

/** A flat top over any ring, facing up. */
export function lid(out, slot, ring, y, color) {
  if (!out.addCap(slot, REF, outwardRing(ring), [], () => y, [0, 1, 0], (p) => p, color)) throw new Error('lid: cap failed');
}

/** A moulding run round a ring: profile of [offset, y, color, slot], closed by a lid on request. */
export function mould(out, slot, ring, profile, color, { top = false, topColor = color, topSlot = slot } = {}) {
  const rows = profile.map(([d, y, c, s]) => [offset(ring, d), y, c, s]);
  skin(out, slot, rows, color);
  if (top) lid(out, topSlot, rows.at(-1)[0], rows.at(-1)[1], topColor);
}

/** The facade of every side of a ring, with its length. */
export const faces = (ring) => {
  const r = outwardRing(ring);
  return r.map((a, i) => wallFace(a, r[(i + 1) % r.length]));
};

/**
 * A square plan with stepped sides: half-width 1 scaled by h. `side` lists one side's points [u, d] from its left
 * corner up to, but without, its right corner; u runs along the side and d outward.
 */
export function plan([x, z], h, side) {
  const ring = [];
  for (const [ux, uz, nx, nz] of [[1, 0, 0, 1], [0, -1, 1, 0], [-1, 0, 0, -1], [0, 1, -1, 0]])
    for (const [u, d] of side) ring.push([x + h * (ux * u + nx * d), z + h * (uz * u + nz * d)]);
  return ring;
}

/** A turned body: lathe with one radius per layer. */
export const turn = (out, slot, at, layers, n, color, options) =>
  lathe(out, slot, at, layers.map(([y, r]) => [y, r, r]), n, color, options);

/** A thin bar from p to q, half as thick as a at p and b at q. */
export function rod(out, slot, p, q, a, b, color, n = 4) {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
    l = Math.hypot(...d);
  const u = d.map((v) => v / l);
  const s = Math.abs(u[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const cross = (m, k) => [m[1] * k[2] - m[2] * k[1], m[2] * k[0] - m[0] * k[2], m[0] * k[1] - m[1] * k[0]];
  const v = cross(u, s),
    k = Math.hypot(...v),
    e = v.map((t) => t / k),
    f = cross(u, e);
  const at = (o, w, i) => [0, 1, 2].map((j) => o[j] + w * (Math.cos((i / n) * 2 * Math.PI) * e[j] + Math.sin((i / n) * 2 * Math.PI) * f[j]));
  for (let i = 0; i < n; i++) {
    if (b < 0.004) tri(out, slot, at(p, a, i), at(p, a, i + 1), q, color);
    else quad4(out, slot, at(p, a, i), at(p, a, i + 1), at(q, b, i + 1), at(q, b, i), color);
  }
}

/** A pot finial of height h: ring, vase, neck and bud. */
export function kalash(out, slot, at, y, h, d, color, wide = 0.3) {
  const w = h * wide;
  if (d < 2) return turn(out, slot, at, [[y - 0.1, w * 0.5], [y + h * 0.35, w], [y + h, 0]], 4, color);
  const rows = [
    [y - 0.1, w * 0.7],
    [y + h * 0.12, w * 0.72],
    [y + h * 0.16, w * 0.42],
    [y + h * 0.3, w],
    [y + h * 0.42, w * 0.96],
    [y + h * 0.54, w * 0.36],
    [y + h * 0.62, w * 0.52],
    [y + h * 0.7, w * 0.3],
    [y + h, 0],
  ];
  turn(out, slot, at, d === 3 ? rows : rows.filter((_, i) => i % 2 === 0 || i === 3), d === 3 ? 10 : 6, color);
}

/** A ribbed stone disc (amalaka): `lobes` ribs, radius r at the waist, h high from y. */
export function amalaka(out, slot, at, y, r, h, lobes, d, [stone, groove]) {
  const rows = pick(d, [[0, 0.8], [0.5, 1], [1, 0.7]], [[0, 0.8], [0.3, 1], [0.7, 1], [1, 0.72]], [[0, 0.8], [0.2, 0.96], [0.5, 1], [0.8, 0.95], [1, 0.74]], [[0, 0.8], [0.14, 0.93], [0.34, 1], [0.6, 1], [0.84, 0.93], [1, 0.76]]);
  if (d < 2) return turn(out, slot, at, rows.map(([k, s]) => [y + h * k, r * s]), pick(d, 6, 10), stone, { capBottom: true });
  const n = d === 3 ? lobes * 2 : Math.ceil(lobes * 0.6) * 2;
  const P = ([k, s], i) => {
    const a = (i / n) * Math.PI * 2,
      R = r * s * (i % 2 ? 0.92 : 1);
    return [at[0] + R * Math.cos(a), y + h * k, at[1] + R * Math.sin(a)];
  };
  for (let j = 0; j + 1 < rows.length; j++)
    for (let i = 0; i < n; i++) quad4(out, slot, P(rows[j], i + 1), P(rows[j], i), P(rows[j + 1], i), P(rows[j + 1], i + 1), (i >> 1) % 2 ? stone : groove);
  for (const [row, up] of [[rows[0], false], [rows.at(-1), true]])
    for (let i = 0; i < n; i++) {
      const c = [at[0], y + h * row[0], at[1]];
      if (up) tri(out, slot, c, P(row, i + 1), P(row, i), stone);
      else tri(out, slot, c, P(row, i), P(row, i + 1), groove);
    }
}

/** A horseshoe gable (kudu, chaitya arch) standing on a facade: rim, dark niche and a small crest. */
export function kudu(out, slot, F, u, y, r, d0, d1, d, [stone, dark]) {
  const n = pick(d, 3, 4, 6, 9);
  const at = (i, k, off) => {
    const a = -0.85 + (i / n) * (Math.PI + 1.7);
    return F.P(u + r * k * Math.cos(a), y + r * (0.75 + k * Math.sin(a)), off);
  };
  const ring = (k, off) => Array.from({ length: n + 1 }, (_, i) => at(i, k, off));
  fan(out, slot, ring(1, d1), stone);
  for (let i = 0; i < n; i++) quad4(out, slot, at(i, 1, d1), at(i, 1, d0), at(i + 1, 1, d0), at(i + 1, 1, d1), stone);
  if (d > 1) fan(out, 'dark', ring(0.5, d1 + 0.03), dark);
  if (d === 3) tri(out, slot, F.P(u - r * 0.3, y + r * 1.66, d1), F.P(u + r * 0.3, y + r * 1.66, d1), F.P(u, y + r * 2.15, d1 - 0.05), stone);
}

/** A little square shrine with a domed roof (kuta): half-width w, height h. */
export function kuta(out, slot, at, y, w, h, d, [stone, roof, dark], { finial = true, n = 4 } = {}) {
  const q = Math.SQRT2;
  if (d < 2) {
    turn(out, slot, at, d ? [[y, w * 0.78 * q], [y + h * 0.42, w * 0.78 * q], [y + h * 0.46, w * q], [y + h * 0.72, w * 0.86 * q], [y + h, 0]] : [[y, w * 0.9 * q], [y + h * 0.6, w * 0.9 * q], [y + h, 0]], 4, d ? roof : stone, { rotation: Math.PI / 4 });
    return;
  }
  const body = sq(at, w * 0.74);
  mould(out, slot, body, d === 3 ? [[w * 0.12, y], [w * 0.12, y + h * 0.07], [0, y + h * 0.09], [0, y + h * 0.36], [w * 0.3, y + h * 0.38], [w * 0.3, y + h * 0.43], [0, y + h * 0.5]] : [[0, y], [0, y + h * 0.36], [w * 0.28, y + h * 0.39], [0, y + h * 0.5]], stone);
  const k = n === 4 ? q : 1.06,
    rot = Math.PI / n;
  turn(out, slot, at, (d === 3 ? [[0.48, 0.72], [0.55, 0.95], [0.66, 0.98], [0.78, 0.78], [0.88, 0.42], [0.93, 0.12]] : [[0.48, 0.74], [0.6, 0.97], [0.76, 0.8], [0.93, 0.1]]).map(([a, b]) => [y + h * a, w * b * k]), n, roof, { rotation: rot });
  if (finial) turn(out, slot, at, [[y + h * 0.92, w * 0.1], [y + h * 0.97, w * 0.2], [y + h * 1.08, 0]], 4, roof);
  if (d === 3) for (const F of sides(at, w * 0.74)) flat(out, 'dark', F, -w * 0.26, w * 0.26, y + h * 0.1, y + h * 0.33, 0.03, dark);
}

/** A little oblong shrine with a barrel roof (shala) along a facade: half-length l, front at depth d1, back at d0. */
export function shala(out, slot, F, u, y, l, d0, d1, h, d, [stone, roof, dark]) {
  const t = (d1 - d0) / 2,
    c = (d1 + d0) / 2,
    n = pick(d, 2, 3, 5, 7);
  fbox(out, slot, F, u - l * 0.86, u + l * 0.86, y, y + h * 0.42, c - t * 0.8, c + t * 0.8, stone);
  if (d > 1) fbox(out, slot, F, u - l, u + l, y + h * 0.38, y + h * 0.46, c - t * 1.05, c + t * 1.1, stone, { bottom: true });
  const P = (i, w, k = 1) => {
    const a = -0.25 + (i / n) * (Math.PI + 0.5);
    return F.P(w, y + h * (0.55 + 0.42 * k * Math.sin(a)), c + t * k * Math.cos(a));
  };
  const [a, b] = [u - l * 0.94, u + l * 0.94];
  for (let i = 0; i < n; i++) quad4(out, slot, P(i, a), P(i, b), P(i + 1, b), P(i + 1, a), roof);
  fan(out, slot, Array.from({ length: n + 1 }, (_, i) => P(i, b)).reverse(), stone);
  fan(out, slot, Array.from({ length: n + 1 }, (_, i) => P(i, a)), stone);
  if (d === 3) {
    fan(out, 'dark', Array.from({ length: n + 1 }, (_, i) => P(i, b + 0.03, 0.55)).reverse(), dark);
    fan(out, 'dark', Array.from({ length: n + 1 }, (_, i) => P(i, a - 0.03, 0.55)), dark);
    flat(out, 'dark', F, u - l * 0.2, u + l * 0.2, y + h * 0.08, y + h * 0.34, c + t * 0.8 + 0.03, dark);
  }
}

/** A carved standing figure h high, a little proud of a wall: legs, hips, chest, bent arms and a crowned head; `turned` mirrors it. */
export function figure(out, slot, F, u, y, h, d0, color, d, depth = 0.16, turned = false) {
  const e = d0 + h * depth;
  if (d < 3) {
    fbox(out, slot, F, u - h * 0.11, u + h * 0.11, y, y + h * 0.8, d0, e, color);
    fbox(out, slot, F, u - h * 0.06, u + h * 0.06, y + h * 0.78, y + h, d0, e * 0.98, color);
    return;
  }
  const m = turned ? -1 : 1,
    P = ([a, b, c]) => F.P(u + m * a * h, y + b * h, d0 + (c * h * depth) / 0.16);
  const limb = (p, q, a, b, n = 5) => rod(out, slot, P(p), P(q), a * h, b * h, color, n);
  limb([-0.07, 0, 0.05], [-0.05, 0.47, 0.07], 0.032, 0.055);
  limb([0.1, 0, 0.09], [0.045, 0.47, 0.08], 0.032, 0.055);
  limb([0.01, 0.4, 0.08], [0.015, 0.57, 0.08], 0.1, 0.075, 6);
  limb([0.015, 0.55, 0.08], [0, 0.81, 0.09], 0.068, 0.11, 6);
  limb([-0.15, 0.79, 0.08], [0.15, 0.79, 0.08], 0.036, 0.036);
  limb([-0.145, 0.8, 0.08], [-0.2, 0.61, 0.1], 0.034, 0.027);
  limb([-0.2, 0.63, 0.1], [-0.09, 0.54, 0.15], 0.027, 0.02);
  limb([0.145, 0.8, 0.08], [0.21, 0.62, 0.1], 0.034, 0.027);
  limb([0.21, 0.62, 0.1], [0.17, 0.83, 0.15], 0.027, 0.02);
  const [x, , z] = P([0, 0, 0.09]);
  turn(out, slot, [x, z], [[0.8, 0.03], [0.85, 0.055], [0.9, 0.058], [0.945, 0.045], [1, 0.012]].map(([a, r]) => [y + a * h, r * h]), 6, color);
}

/** A pilaster with a spreading capital. */
export function pilaster(out, slot, F, u, y0, y1, w, t, color, d) {
  const h = y1 - y0;
  fbox(out, slot, F, u - w, u + w, y0, y1 - (d === 3 ? h * 0.1 : 0), 0, t, color);
  if (d < 3) return;
  fbox(out, slot, F, u - w * 1.35, u + w * 1.35, y0 + h * 0.68, y0 + h * 0.76, 0, t * 1.3, color, { bottom: true });
  fbox(out, slot, F, u - w * 1.9, u + w * 1.9, y1 - h * 0.12, y1, 0, t * 1.6, color, { bottom: true });
}

/** Straight flight on a facade frame: rises from y0 at distance d1 to y1 at d0, between u0 and u1. */
export function stairs(out, slot, F, u0, u1, y0, y1, d0, d1, n, color, foot = -1.2) {
  for (let i = 0; i < n; i++) {
    const y = y0 + ((y1 - y0) * i) / n,
      Y = y0 + ((y1 - y0) * (i + 1)) / n;
    const d = d1 + ((d0 - d1) * i) / n,
      e = d1 + ((d0 - d1) * (i + 1)) / n;
    flat(out, slot, F, u0, u1, i ? y : foot, Y, d, color);
    quad4(out, slot, F.P(u0, Y, d), F.P(u1, Y, d), F.P(u1, Y, e), F.P(u0, Y, e), color);
    quad4(out, slot, F.P(u0, foot, e), F.P(u0, foot, d), F.P(u0, Y, d), F.P(u0, Y, e), color);
    quad4(out, slot, F.P(u1, foot, d), F.P(u1, foot, e), F.P(u1, Y, e), F.P(u1, Y, d), color);
  }
}

/** A pennant on both sides: pole end p, along [dx, dz], length l, height h, hanging a little. */
export function pennant(out, slot, p, [dx, dz], l, h, color, tails = false) {
  const q = (t, v) => [p[0] + dx * l * t, p[1] + v, p[2] + dz * l * t];
  const parts = tails
    ? [[q(0, 0), q(0, -h), q(0.55, -h * 0.62)], [q(0, 0), q(0.55, -h * 0.62), q(1, -h * 0.12)], [q(0, -h), q(1, -h * 1.05), q(0.55, -h * 0.62)]]
    : [[q(0, 0), q(0, -h), q(1, -h * 0.75)]];
  for (const [a, b, c] of parts) {
    tri(out, slot, a, b, c, color);
    tri(out, slot, a, c, b, color);
  }
}

/** A curved outline: n + 1 rows of [y, half-width] from h0 at y0 to h1 at y1, straight at power 1 and bulging above it. */
export const curve = (y0, y1, h0, h1, power, n) =>
  Array.from({ length: n + 1 }, (_, j) => [y0 + ((y1 - y0) * j) / n, h0 - (h0 - h1) * Math.pow(j / n, power)]);

/** The same outline cut into stone courses: a notch `deep` of the half-width under every row. */
export const coursed = (rows, deep = 0.05, share = 0.24) =>
  rows.flatMap(([y, h], j) => {
    if (j + 1 === rows.length) return [[y, h]];
    const [Y, H] = rows[j + 1],
      k = h + (H - h) * (1 - share),
      e = y + (Y - y) * (1 - share);
    return [[y, h], [e, k], [e + 0.02, k * (1 - deep)]];
  });

/**
 * A stepped-plan spire over rows of [y, half-width]; the short returns of the plan take the groove colour. One that
 * leans on a bigger body names its outward direction as `front`, and its buried back is not drawn.
 */
export function shikhara(out, slot, at, rows, side, [stone, groove], { reveal = 0.2, cap = true, front } = {}) {
  const one = plan([0, 0], 1, side),
    n = one.length;
  const at2 = ([y, h], i) => [at[0] + one[i][0] * h, y, at[1] + one[i][1] * h];
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % n,
      l = Math.hypot(one[i][0] - one[k][0], one[i][1] - one[k][1]),
      wide = l > reveal;
    if (front && ((one[i][1] - one[k][1]) * front[0] + (one[k][0] - one[i][0]) * front[1]) / l < -0.5) continue;
    for (let j = 0; j + 1 < rows.length; j++) quad4(out, slot, at2(rows[j], i), at2(rows[j], k), at2(rows[j + 1], k), at2(rows[j + 1], i), wide ? stone : groove);
  }
  if (!cap) return;
  const top = rows.at(-1);
  for (let i = 0; i < n; i++) tri(out, slot, [at[0], top[0], at[1]], at2(top, i), at2(top, (i + 1) % n), stone);
}

/** A miniature spire: plinth, curved body, ribbed disc and bud, half-width w and height h from y. */
export function spirelet(out, slot, at, y, w, h, d, [stone, groove, light], front) {
  const q = Math.SQRT2;
  if (d < 2) return turn(out, slot, at, [[y, w * q], [y + h * 0.35, w * 0.95 * q], [y + h * 0.8, w * 0.45 * q], [y + h, 0]].filter((_, i) => d || i !== 1), 4, stone, { rotation: Math.PI / 4 });
  if (d === 2) {
    turn(out, slot, at, [[y, w], [y + h * 0.42, w * 0.88], [y + h * 0.8, w * 0.4]].map(([a, r]) => [a, r * q]), 4, stone, { rotation: Math.PI / 4 });
    return turn(out, slot, at, [[y + h * 0.79, w * 0.4], [y + h * 0.85, w * 0.66], [y + h, 0]], 4, light);
  }
  const rows = [[y, w], [y + h * 0.21, w], [y + h * 0.23, w * 0.86], [y + h * 0.52, w * 0.75], [y + h * 0.8, w * 0.4]];
  shikhara(out, slot, at, rows, [[-0.84, 0.84], [-0.4, 1], [0.4, 1]], [stone, groove], { cap: false, front });
  turn(out, slot, at, [[y + h * 0.79, w * 0.4], [y + h * 0.84, w * 0.68], [y + h * 0.9, w * 0.3], [y + h * 1.02, 0]], 6, light);
}

/** A stepped diamond: porch faces of half-width w at distance R on both axes, joined by n right-angled steps. */
export function stepped([x, z], R, w, n) {
  const s = (R - w) / n,
    q = [];
  for (let i = 0; i < n; i++) q.push([R - s * i, w + s * i], [R - s * (i + 1), w + s * i]);
  q.push([w, R]);
  const ring = [];
  for (const [a, b, c, e] of [[1, 0, 0, 1], [0, -1, 1, 0], [-1, 0, 0, -1], [0, 1, -1, 0]])
    for (const [u, v] of q) ring.push([x + a * u + b * v, z + c * u + e * v]);
  return outwardRing(ring);
}

/** A flat cap over a star-shaped ring, as triangles round a middle point it can be seen from. */
export function star(out, slot, ring, [x, z], y, color, up = true) {
  const r = outwardRing(ring);
  r.forEach((p, i) => {
    const q = r[(i + 1) % r.length];
    if (up) tri(out, slot, [x, y, z], [p[0], y, p[1]], [q[0], y, q[1]], color);
    else tri(out, slot, [x, y, z], [q[0], y, q[1]], [p[0], y, p[1]], color);
  });
}

/**
 * A stepped pyramid roof over a ring: n sloping eaves with a recess under each, closing to `last` of the plan
 * along `power` (1 is a straight pyramid, less than 1 hollows it). Returns the ring under the crown.
 */
export function tiers(out, slot, ring, at, y0, y1, n, d, [eave, slope, recess], { last = 0.14, power = 1, lip = 0.3 } = {}) {
  const h = (y1 - y0) / n,
    size = (i) => 1 - (1 - last) * Math.pow(i / n, power);
  const list = [[scaled(ring, at, size(0)), y0]];
  for (let i = 0; i < n; i++) {
    const s = size(i),
      t = size(i + 1),
      y = y0 + h * i;
    if (d === 0) {
      list.push([scaled(ring, at, t), y + h, slope]);
      continue;
    }
    list.push([scaled(ring, at, s), y + h * lip, eave]);
    const k = d === 3 ? t * 0.965 : t;
    list.push([scaled(ring, at, k), y + h * 0.7, slope]);
    list.push([scaled(ring, at, k), y + h * (d === 3 ? 0.985 : 1), recess]);
    if (d === 3) list.push([scaled(ring, at, t), y + h, recess]);
  }
  skin(out, slot, list, slope);
  star(out, slot, list.at(-1)[0], at, y1, slope);
  return list.at(-1)[0];
}

/** Rows of stone bells along the eaves of a roof made by tiers() with the same n, last and power. */
export function bells(out, slot, ring, at, y0, y1, n, step, [r, h], sidesOf, color, { last = 0.14, power = 1, upTo = n - 1, keep = () => true } = {}) {
  for (let i = 0; i < upTo; i++) {
    const s = 1 - (1 - last) * Math.pow((i + 0.5) / n, power),
      y = y0 + ((y1 - y0) * (i + 0.42)) / n;
    for (const F of faces(scaled(ring, at, s))) {
      const m = Math.max(F.length > step * 0.6 ? 1 : 0, Math.round(F.length / step));
      for (let k = 0; k < m; k++) {
        const [x, , z] = F.P(((k + 0.5) * F.length) / m, 0, 0);
        if (!keep(x, z)) continue;
        turn(out, slot, [x, z], sidesOf > 3 ? [[y - 0.05, r], [y + h * 0.5, r * 0.85], [y + h, 0]] : [[y - 0.05, r * 1.15], [y + h, 0]], sidesOf, color, { rotation: Math.PI / sidesOf });
      }
    }
  }
}

/** A seated or standing beast in the round, facing `F`'s outward side: body, four legs, neck and head. */
export function beast(out, slot, F, u, y, l, d0, color, d) {
  const B = (a, b, c, e, f, g) => fbox(out, slot, F, u + a * l, u + b * l, y + c * l, y + e * l, d0 + f * l, d0 + g * l, color, { bottom: true });
  if (d < 2) return B(-0.5, 0.5, 0, 0.8, -0.18, 0.18);
  if (d === 3) {
    const L = (p, q, a, b, n = 7) => rod(out, slot, F.P(u + p[0] * l, y + p[1] * l, d0 + p[2] * l), F.P(u + q[0] * l, y + q[1] * l, d0 + q[2] * l), a * l, b * l, color, n);
    L([-0.34, 0.5, 0], [0.24, 0.58, 0], 0.15, 0.19);
    L([-0.3, 0.5, 0], [-0.52, 0.42, 0], 0.16, 0);
    L([0.18, 0.55, 0], [0.4, 0.86, 0], 0.21, 0.2, 8);
    L([0.38, 0.8, 0], [0.4, 1.06, 0], 0.21, 0, 8);
    L([0.36, 0.86, 0], [0.62, 0.8, 0], 0.15, 0.09);
    L([0.6, 0.8, 0], [0.66, 0.79, 0], 0.09, 0);
    for (const s of [-1, 1]) {
      L([0.24, 0.5, s * 0.1], [0.28, 0, s * 0.11], 0.075, 0.055, 5);
      L([-0.3, 0.5, s * 0.1], [-0.4, 0.22, s * 0.11], 0.09, 0.05, 5);
      L([-0.4, 0.24, s * 0.11], [-0.33, 0, s * 0.11], 0.05, 0.05, 5);
      L([0.26, 0.03, s * 0.11], [0.42, 0.02, s * 0.11], 0.05, 0.03, 4);
    }
    return;
  }
  B(-0.42, 0.34, 0.36, 0.7, -0.16, 0.16);
  for (const [a, b] of [[-0.42, -0.26], [0.18, 0.34]]) for (const [f, g] of [[-0.16, -0.03], [0.03, 0.16]]) B(a, b, 0, 0.4, f, g);
  B(0.2, 0.5, 0.6, 1, -0.14, 0.14);
  B(0.46, 0.64, 0.66, 0.84, -0.09, 0.09);
}

/** Rows of little diamond studs over a tapering panel between u0..u1 (functions of y) on a facade: the lattice carving of Kalinga towers. */
export function studs(out, slot, F, span, y0, y1, nu, ny, d, size, color) {
  for (let j = 0; j < ny; j++) {
    const y = y0 + ((j + 0.5) * (y1 - y0)) / ny,
      [a, b, e = d] = span(y);
    for (let i = 0; i < nu; i++) {
      const u = a + ((i + 0.5 + (j % 2 ? 0.25 : -0.25)) * (b - a)) / nu,
        w = ((b - a) / nu) * 0.42 * size,
        h = ((y1 - y0) / ny) * 0.5 * size;
      const c = F.P(u, y, e + 0.045),
        q = [F.P(u - w, y, e - 0.01), F.P(u, y - h, e - 0.01), F.P(u + w, y, e - 0.01), F.P(u, y + h, e - 0.01)];
      for (let k = 0; k < 4; k++) tri(out, slot, q[k], q[(k + 1) % 4], c, color);
    }
  }
}
