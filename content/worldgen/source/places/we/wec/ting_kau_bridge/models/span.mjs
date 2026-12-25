/**
 * Parts for bridges, shared by the recipes that carry a copy of this file: straight members between two points,
 * decks swept along a road, ropes, solids through rings and smooth curves through knots.
 *
 * Coordinates are the bundle's own: metres, +X along the road, +Y up. Faces are authored to look outward;
 * `outward()` round the recipe gives thin sheets their backs.
 */
import { fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => {
  const l = Math.hypot(...a) || 1;
  return a.map((v) => v / l);
};

/** Smooth curve through [x, value] knots. */
export function through(knots) {
  const slope = (k) => {
    if (k === 0 || k === knots.length - 1) {
      const [a, b] = k === 0 ? [knots[0], knots[1]] : [knots.at(-2), knots.at(-1)];
      return (b[1] - a[1]) / (b[0] - a[0]);
    }
    const [a, b, c] = [knots[k - 1], knots[k], knots[k + 1]];
    const p = (b[1] - a[1]) / (b[0] - a[0]),
      q = (c[1] - b[1]) / (c[0] - b[0]);
    return (p * (c[0] - b[0]) + q * (b[0] - a[0])) / (c[0] - a[0]);
  };
  return (x) => {
    let i = 1;
    while (i < knots.length - 1 && knots[i][0] < x) i++;
    const [a, b] = [knots[i - 1], knots[i]],
      w = b[0] - a[0],
      q = Math.min(1, Math.max(0, (x - a[0]) / w)),
      m0 = slope(i - 1) * w,
      m1 = slope(i) * w;
    const c2 = 3 * (b[1] - a[1]) - 2 * m0 - m1,
      c3 = 2 * (a[1] - b[1]) + m0 + m1;
    return a[1] + m0 * q + c2 * q * q + c3 * q * q * q;
  };
}

/** Straight pieces through [x, value] knots, level beyond the ends. */
export function lerp(knots, x) {
  let i = 1;
  while (i < knots.length - 1 && knots[i][0] < x) i++;
  const [a, b] = [knots[i - 1], knots[i]];
  return a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0])));
}

/** Stations from a to b, about `step` apart. */
export function steps(a, b, step) {
  const n = Math.max(1, Math.round(Math.abs(b - a) / step));
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
}

/** Sorted stations without repeats, `marks` kept, no gap over `step`. */
export function stations(marks, step) {
  const sorted = [...new Set(marks)].sort((p, q) => p - q),
    out = [sorted[0]];
  for (let i = 1; i < sorted.length; i++) if (sorted[i] - sorted[i - 1] > 0.02) out.push(...steps(sorted[i - 1], sorted[i], step).slice(1));
  return out;
}

/** A flat convex face that looks toward `dir`. */
export function face(out, key, points, dir, color) {
  const n = cross(sub(points[1], points[0]), sub(points[2], points[0]));
  fan(out, key, dot(n, dir) < 0 ? [...points].reverse() : points, color);
}

/** A thin sheet seen from both sides. */
export function sheet(out, key, points, color) {
  fan(out, key, points, color);
  fan(out, key, [...points].reverse(), color);
}

const middle = (ring) => ring.reduce((m, p) => m.map((v, i) => v + p[i] / ring.length), [0, 0, 0]);
/** A convex solid through rings of equal length, each face turned away from the axis between the rings. */
export function solid(out, key, rings, color, { top = true, bottom = false } = {}) {
  for (let j = 1; j < rings.length; j++) {
    const [a, b] = [rings[j - 1], rings[j]],
      p = middle(a),
      q = middle(b);
    for (let i = 0; i < a.length; i++) {
      const k = (i + 1) % a.length,
        dir = [0, 1, 2].map((m) => (a[i][m] + a[k][m]) / 2 - p[m] + (b[i][m] + b[k][m]) / 2 - q[m]);
      const quad = [a[i], a[k], b[k], b[i]].filter((v, n, all) => n === 0 || v.some((w, m) => Math.abs(w - all[n - 1][m]) > 1e-6));
      if (quad.length > 2) face(out, key, quad, dir, color);
    }
  }
  const [first, last] = [rings[0], rings.at(-1)],
    axis = sub(middle(last), middle(first));
  if (bottom) face(out, key, first, axis.map((v) => -v), color);
  if (top) face(out, key, last, axis, color);
}

/** A level rectangle as a ring: x and z half sizes round a middle. */
export const plate = (x, y, z, hx, hz) => [
  [x - hx, y, z - hz],
  [x + hx, y, z - hz],
  [x + hx, y, z + hz],
  [x - hx, y, z + hz],
];

/**
 * A straight member from a to b: `w` across its own axis on the level, `h` square to that. An upright one is `w`
 * along z and `h` along x. `sides` 4 is a box, 3 a bar, 2 a thin sheet that faces sideways.
 */
export function beam(out, key, a, b, w, h, color, { sides = 4, ends = false } = {}) {
  const d = unit(sub(b, a)),
    flat = cross([0, 1, 0], d),
    s = Math.hypot(...flat) < 1e-3 ? [0, 0, 1] : unit(flat),
    n = cross(d, s);
  const at = (p, u, v) => p.map((c, i) => c + s[i] * u + n[i] * v);
  if (sides === 2) return sheet(out, key, [at(a, 0, -h / 2), at(b, 0, -h / 2), at(b, 0, h / 2), at(a, 0, h / 2)], color);
  const ring = (p) => (sides === 3 ? [at(p, -w / 2, -h / 2), at(p, w / 2, -h / 2), at(p, 0, h / 2)] : [at(p, -w / 2, -h / 2), at(p, w / 2, -h / 2), at(p, w / 2, h / 2), at(p, -w / 2, h / 2)]);
  solid(out, key, [ring(a), ring(b)], color, { top: ends, bottom: ends });
}

/**
 * A closed member swept through stations: `corner(x)` gives its section as points in space, clockwise seen from the
 * negative end with +Z to the right; `looks[i]` is the [surface, color] of the side from corner i to the next, or
 * null where it stays open. `cap` closes both ends (convex sections only).
 */
export function sweep(out, xs, corner, looks, cap) {
  const rings = xs.map(corner);
  for (let i = 1; i < rings.length; i++)
    looks.forEach((look, k) => {
      if (!look) return;
      const m = (k + 1) % looks.length;
      fan(out, look[0], [rings[i - 1][k], rings[i - 1][m], rings[i][m], rings[i][k]], look[1]);
    });
  if (!cap) return;
  const way = sub(middle(rings.at(-1)), middle(rings[0]));
  face(out, cap[0], rings[0], way.map((v) => -v), cap[1]);
  face(out, cap[0], rings.at(-1), way, cap[1]);
}

/** Section of a girder from its right half, listed from the middle below to the middle above. */
export const mirrored = (half) => [...half.map(([y, u]) => [y, -u]), ...[...half].reverse()];

/** A round rope through points in an upright plane z = const (or slowly changing z). */
export function rope(out, key, points, radius, sides, color) {
  const rings = points.map((p, i) => {
    const d = unit(sub(points[Math.min(i + 1, points.length - 1)], points[Math.max(i - 1, 0)])),
      s = unit(cross([0, 1, 0], d)),
      n = cross(d, s);
    return Array.from({ length: sides }, (_, k) => {
      const w = (2 * Math.PI * (k + 0.5)) / sides;
      return p.map((c, m) => c + radius * (Math.cos(w) * n[m] + Math.sin(w) * s[m]));
    });
  });
  solid(out, key, rings, color, { top: false });
}

/** A many-sided upright post from y0 to y1; `r1` where it narrows. */
export function post(out, key, [x, z], y0, y1, r, sides, color, { r1 = r, top = false } = {}) {
  const ring = (y, q) => Array.from({ length: sides }, (_, k) => [x + q * Math.cos((2 * Math.PI * (k + 0.5)) / sides), y, z + q * Math.sin((2 * Math.PI * (k + 0.5)) / sides)]);
  solid(out, key, [ring(y0, r), ring(y1, r1)], color, { top });
}
