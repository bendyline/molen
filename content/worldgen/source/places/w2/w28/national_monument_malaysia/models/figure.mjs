/**
 * Shared vocabulary for sculpture: limbs swept along smooth paths, ellipsoids, rows of overlapping scales and feathers,
 * and lofts of rings. A path is a list of [x, y, z, a, b]: a point, the half width there and the half thickness (the
 * same when left out). `flat` is the direction the thin side looks. A color is an rgb, or a function of the point and
 * the normal of a face, so that patina can gather where rain and shade leave it.
 */
import { tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const TAU = Math.PI * 2;
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => {
  const l = Math.sqrt(dot(v, v)) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};

/** One face of a sculpted skin, colored by where it is and how it lies. */
export function facet(out, slot, a, b, c, color) {
  const n = cross(sub(b, a), sub(c, a));
  if (dot(n, n) < 1e-9) return;
  tri(out, slot, a, b, c, typeof color === 'function' ? color([(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3], unit(n)) : color);
}
/** Skin over closed rings of equal length that run counterclockwise seen against their direction of travel. */
export function skin(out, slot, rings, color, { start = true, end = true } = {}) {
  const n = rings[0].length;
  for (let j = 0; j + 1 < rings.length; j++)
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n,
        [a, b, c, d] = [rings[j][i], rings[j][k], rings[j + 1][k], rings[j + 1][i]];
      facet(out, slot, a, b, c, color);
      facet(out, slot, a, c, d, color);
    }
  const cap = (ring) => {
    const m = ring.reduce((s, p) => add(s, p, 1 / n), [0, 0, 0]);
    for (let i = 0; i < n; i++) facet(out, slot, m, ring[i], ring[(i + 1) % n], color);
  };
  if (start) cap(rings[0].slice().reverse());
  if (end) cap(rings[rings.length - 1]);
}
/** A path with `steps` stretches between its points, on a smooth curve through them. */
export function smooth(path, steps) {
  const P = path.map((p) => [p[0], p[1], p[2], p[3], p[4] ?? p[3]]);
  if (steps < 2) return P;
  const curve = [];
  for (let i = 0; i + 1 < P.length; i++) {
    const [p, q, r, s] = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)]];
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      curve.push(q.map((v, m) => {
        const c = 0.5 * (2 * v + (r[m] - p[m]) * t + (2 * p[m] - 5 * v + 4 * r[m] - s[m]) * t * t + (3 * v - p[m] - 3 * r[m] + s[m]) * t * t * t);
        return m > 2 ? Math.max(0.02, c) : c;
      }));
    }
  }
  curve.push(P[P.length - 1]);
  return curve;
}
/** A body swept along a path: arms, legs, feathers, folds of cloth. */
export function limb(out, slot, path, color, { sides = 6, steps = 1, flat = [0, 0, 1], start = true, end = true, turn = 0, ripple = 0 } = {}) {
  const P = smooth(path, steps);
  const rings = P.map((p, i) => {
    const t = unit(sub(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)]));
    let thin = add(flat, t, -dot(flat, t));
    if (dot(thin, thin) < 1e-4) thin = add([0, 1, 0.01], t, -dot([0, 1, 0.01], t));
    thin = unit(thin);
    const wide = cross(thin, t);
    return Array.from({ length: sides }, (_, k) => {
      const a = turn + (k / sides) * TAU;
      // Folds of cloth: ridges that wander round the limb instead of ringing it.
      const g = ripple && i > 0 && i < P.length - 1 ? 1 + ripple * (Math.sin(a * 2 + i * 1.9) * 0.6 + Math.sin(a * 3 - i * 2.6) * 0.6) : 1;
      return add(add(p, wide, p[3] * g * Math.cos(a)), thin, p[4] * g * Math.sin(a));
    });
  });
  skin(out, slot, rings, color, { start, end });
}
/** An ellipsoid with radii [rx, ry, rz], turned by `yaw` about the vertical and leaned forward by `lean`. */
export function blob(out, slot, c, r, color, { seg = 8, lat = 5, yaw = 0, lean = 0 } = {}) {
  const [cy, sy, cl, sl] = [Math.cos(yaw), Math.sin(yaw), Math.cos(lean), Math.sin(lean)];
  const at = (x, y, z) => {
    const Y = y * cl - z * sl,
      Z = y * sl + z * cl;
    return [c[0] + x * cy + Z * sy, c[1] + Y, c[2] - x * sy + Z * cy];
  };
  const ring = (j) => {
    const t = -Math.PI / 2 + (Math.PI * j) / lat;
    return Array.from({ length: seg }, (_, i) => at(r[0] * Math.cos(t) * Math.cos((-i / seg) * TAU), r[1] * Math.sin(t), r[2] * Math.cos(t) * Math.sin((-i / seg) * TAU)));
  };
  const rings = Array.from({ length: lat - 1 }, (_, j) => ring(j + 1));
  skin(out, slot, rings, color, { start: false, end: false });
  const foot = at(0, -r[1], 0),
    top = at(0, r[1], 0),
    last = rings[rings.length - 1];
  for (let i = 0; i < seg; i++) {
    facet(out, slot, foot, rings[0][(i + 1) % seg], rings[0][i], color);
    facet(out, slot, top, last[i], last[(i + 1) % seg], color);
  }
}
/** The point at angle t of a rounded plan { x, z, w, d }: center, half width and half depth; t = 0 looks to +X, a quarter turn to +Z. */
export const around = (o, t, grow = 0) => [o.x + (o.w + grow) * Math.cos(t), o.z + (o.d + grow) * Math.sin(t)];
/** Rounded plans [y, x, z, w, d] read at any height. */
export const profile = (rows) => (y) => {
  let i = 0;
  while (i + 2 < rows.length && y > rows[i + 1][0]) i++;
  const [a, b] = [rows[i], rows[i + 1]],
    t = Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0]))),
    m = (k) => a[k] + (b[k] - a[k]) * t;
  return { x: m(1), z: m(2), w: m(3), d: m(4) };
};
/** A smooth body over rounded plans. */
export function body(out, slot, at, heights, n, color, caps = {}) {
  skin(out, slot, heights.map((y) => Array.from({ length: n }, (_, i) => {
    const [x, z] = around(at(y), (-i / n) * TAU);
    return [x, y, z];
  })), color, caps);
}
/**
 * Rows of overlapping scales round a body. Each row runs from height `y` to `Y`; its tips stand `lift` off the body
 * and point up (`up`) or down. `n` scales go round, every other row is shifted by half a scale.
 */
export function scales(out, slot, at, rows, n, color, { up = true, lift = 0.7, tip = 0.35, ridge = 0.3, from = 0, to = TAU } = {}) {
  rows.forEach(([y, Y], j) => {
    const h = Y - y,
      count = typeof n === 'function' ? n(j) : n,
      step = (to - from) / count,
      p = (t, v, g) => {
        const [x, z] = around(at(Math.min(Math.max(v, rows[0][0]), rows[rows.length - 1][1])), t, g);
        return [x, v, z];
      };
    const [root, valley, top] = up ? [y, Y - h * 0.22, Y + h * tip] : [Y, y + h * 0.22, y - h * tip];
    for (let i = 0; i < count; i++) {
      const a = from + (i + (j % 2) / 2) * step,
        b = a + step,
        m = (a + b) / 2;
      const w = step * 0.24,
        [A, B, R] = [p(a, root, 0.02), p(b, root, 0.02), p(m, root, ridge * 0.5)],
        [C, D, S, T] = [p(a, valley, lift * 0.62), p(b, valley, lift * 0.62), p(m - w, top, lift * 1.2), p(m + w, top, lift * 1.2)],
        Q = p(m, valley, lift * 0.72 + ridge);
      const put = (k, ...f) => {
        const tint = (q, n) => (typeof color === 'function' ? color(q, n) : color).map((v) => Math.min(1, v * k));
        if (up) facet(out, slot, f[0], f[2], f[1], tint);
        else facet(out, slot, ...f, tint);
      };
      // Each scale is dark where the one before covers it and light at its rounded tip.
      for (const f of [[0.8, A, R, Q], [0.7, A, Q, C], [0.7, R, B, D], [0.8, R, D, Q], [1.05, C, Q, S], [1.2, S, Q, T], [1.05, T, Q, D]]) put(...f);
    }
  });
}
/** A fold of cloth or lock of hair that rolls up into a spiral in the plane of `u` and `v` (unit vectors). */
export function curl(out, slot, c, r, width, color, { u = [1, 0, 0], v = [0, 1, 0], turns = 1.4, at = 0, sides = 5, points = 9, way = 1 } = {}) {
  const flat = cross(u, v),
    path = Array.from({ length: points }, (_, i) => {
      const t = i / (points - 1),
        a = at + way * t * turns * TAU,
        q = r * (1 - 0.82 * t);
      const p = add(add(c, u, q * Math.cos(a)), v, q * Math.sin(a));
      return [...p, r * 0.3 * (1 - 0.35 * t), width * (1 - 0.3 * t)];
    });
  // Wide across the plane of the spiral, thin in it.
  limb(out, slot, path.map((p) => [p[0], p[1], p[2], p[3], p[4]]), color, { sides, flat });
}
