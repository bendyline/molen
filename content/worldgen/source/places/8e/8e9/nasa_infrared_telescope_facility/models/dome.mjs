/**
 * Shared vocabulary for observatory domes: bodies of revolution over any range of azimuth, the curved door of a
 * dome's slit, seams, handrails and ladders that follow any path. Azimuth `a` runs from +Z (the slit) toward
 * +X, in radians; profiles are [y, radius, color?, slot?] from the foot to the top.
 */
import {
  facade,
  fan,
  quad4,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const RAD = Math.PI / 180;
export const pick = (detail, ...values) => values[detail];
export const range = (n) => Array.from({ length: n }, (_, i) => i);
const REF = 'palette:#ffffff';
const sub = (a, b) => a.map((v, i) => v - b[i]);
const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return a.map((v) => v / l);
};

/** The point at azimuth a, height y, radius r round `at` ([x, z]). */
export const polar = (a, y, r, at = [0, 0]) => [at[0] + r * Math.sin(a), y, at[1] + r * Math.cos(a)];

/** A wall frame tangent to a circle of radius r at azimuth a: u to the right seen from outside, d outward. */
export const wall = (a, r, at = [0, 0]) => {
  const [x, , z] = polar(a, 0, r, at);
  return facade([x, z], [Math.cos(a), -Math.sin(a)]);
};
/** A flat rectangle in a wall frame. */
export const pane = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** Turns a profile round the vertical axis from azimuth a0 to a1 in n flat facets. */
export function revolve(out, slot, profile, n, color, { a0 = 0, a1 = 2 * Math.PI, at = [0, 0], top = false, topColor = color, topSlot = slot } = {}) {
  const angle = (i) => a0 + ((a1 - a0) * i) / n;
  for (let j = 0; j + 1 < profile.length; j++) {
    const [y, r] = profile[j],
      [Y, R, tint = color, own = slot] = profile[j + 1];
    for (let i = 0; i < n; i++) {
      const p = angle(i),
        q = angle(i + 1);
      const [a, b, c, d] = [polar(p, y, r, at), polar(q, y, r, at), polar(q, Y, R, at), polar(p, Y, R, at)];
      if (r < 1e-6) tri(out, own, a, c, d, tint);
      else if (R < 1e-6) tri(out, own, a, b, d, tint);
      else quad4(out, own, a, b, c, d, tint);
    }
  }
  if (top) {
    const [y, r] = profile.at(-1);
    fan(out, topSlot, range(n).map((i) => polar(angle(i), y, r, at)), topColor);
  }
}

/** The same profile (or path) with k points for every step of it, on a smooth curve through its points. */
export function smooth(points, k) {
  if (k < 2) return points;
  const n = points.length,
    out = [];
  for (let i = 0; i + 1 < n; i++) {
    const [a, b, c, d] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(n - 1, i + 2)]];
    for (const j of range(k)) {
      const t = j / k;
      out.push([0, 1].map((m) => b[m] + 0.5 * t * (c[m] - a[m] + t * (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m] + t * (3 * (b[m] - c[m]) + d[m] - a[m])))));
    }
  }
  return [...out, points[n - 1].slice(0, 2)];
}

/** A straight round-ish bar from a to b with n sides and no ends. */
export function bar(out, slot, a, b, r, color, n = 4) {
  const w = unit(sub(b, a));
  const u = unit(cross(w, Math.abs(w[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])),
    v = cross(w, u);
  const at = (p, i) => {
    const t = ((i + 0.5) / n) * 2 * Math.PI;
    return add(add(p, u, r * Math.cos(t)), v, r * Math.sin(t));
  };
  for (const i of range(n)) quad4(out, slot, at(a, i), at(a, i + 1), at(b, i + 1), at(b, i), color);
}
/** A line of bars through points. */
export const line = (out, slot, points, r, color, n = 4) =>
  range(points.length - 1).forEach((i) => bar(out, slot, points[i], points[i + 1], r, color, n));

/** A handrail over a path: posts at its points, a top rail and lower rails. `up` is the way posts stand. */
export function rail(out, slot, points, color, { height = 1.1, r = 0.035, rails = [1, 0.5], every = 1, up = () => [0, 1, 0], sides = 4 } = {}) {
  points.forEach((p, i) => {
    if (i % every === 0 || i === points.length - 1) bar(out, slot, p, add(p, up(i), height), r, color, sides);
  });
  for (const k of rails) line(out, slot, points.map((p, i) => add(p, up(i), height * k)), r, color, sides);
}

/** A ladder along a path: two stiles `width` apart in x and rungs between them. */
export function ladder(out, slot, points, color, { width = 0.5, r = 0.035, step = 0.6, side = [1, 0, 0], sides = 4 } = {}) {
  const off = side.map((v) => (v * width) / 2);
  for (const s of [-1, 1]) line(out, slot, points.map((p) => add(p, off, s)), r, color, sides);
  range(points.length - 1).forEach((i) => {
    const a = points[i],
      b = points[i + 1],
      l = Math.hypot(...sub(b, a)),
      m = Math.max(1, Math.round(l / step));
    for (const k of range(m)) {
      const p = add(a, sub(b, a), (k + 0.5) / m);
      bar(out, slot, add(p, off, -1), add(p, off, 1), r * 0.8, color, 3);
    }
  });
}

/** Points [z, y] of an arc of radius r about [z0, y0], from elevation e0 to e1 (radians, 0 = the front). */
export const arc = (z0, y0, r, e0, e1, n) =>
  range(n + 1).map((i) => {
    const e = e0 + ((e1 - e0) * i) / n;
    return [z0 + r * Math.cos(e), y0 + r * Math.sin(e)];
  });
/** The path [z, y] moved `d` metres outward (to the left of its way from the front foot over the top). */
export function offset(path, d) {
  return path.map((p, i) => {
    const a = path[Math.max(0, i - 1)],
      b = path[Math.min(path.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [p[0] + ((b[1] - a[1]) / l) * d, p[1] - ((b[0] - a[0]) / l) * d];
  });
}
/** A curved plank x0..x1 wide following a path [z, y] from the front foot up; `inner` gives it side walls and ends. */
export function plank(out, slot, path, x0, x1, color, { inner, sideColor = color, ends = [true, true] } = {}) {
  const P = (x, p) => [x, p[1], p[0]];
  for (const i of range(path.length - 1)) {
    const a = path[i],
      b = path[i + 1];
    quad4(out, slot, P(x0, a), P(x1, a), P(x1, b), P(x0, b), color);
    if (!inner) continue;
    const c = inner[i],
      d = inner[i + 1];
    quad4(out, slot, P(x1, a), P(x1, c), P(x1, d), P(x1, b), sideColor);
    quad4(out, slot, P(x0, c), P(x0, a), P(x0, b), P(x0, d), sideColor);
  }
  if (!inner) return;
  const [a, c] = [path[0], inner[0]],
    [b, d] = [path.at(-1), inner.at(-1)];
  if (ends[0]) quad4(out, slot, P(x0, c), P(x1, c), P(x1, a), P(x0, a), sideColor);
  if (ends[1]) quad4(out, slot, P(x0, b), P(x1, b), P(x1, d), P(x0, d), sideColor);
}

/** Draws through a turn about Y (`turn` radians, +Z toward +X) and a shift. */
export function placed(out, { x = 0, y = 0, z = 0, turn = 0 } = {}) {
  const c = Math.cos(turn),
    s = Math.sin(turn);
  const n = (v) => [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c],
    m = (p) => {
      const q = n(p);
      return [q[0] + x, q[1] + y, q[2] + z];
    };
  return {
    addQuad: (slot, ref, p, v, uv, color) => out.addQuad(slot, ref, p.map(m), n(v), uv, color),
    addTriangle: (slot, ref, p, v, uv, color) => out.addTriangle(slot, ref, p.map(m), n(v), uv, color),
    addConvexPolygon: (slot, ref, p, v, uv, color) => out.addConvexPolygon(slot, ref, p.map(m), n(v), uv, color),
    addCap: (slot, ref, outer, holes, height, v, uv, color) => {
      const plan = (r) => r.map((p) => m([p[0], 0, p[1]])).map((p) => [p[0], p[2]]);
      return out.addCap(slot, ref, plan(outer), holes.map(plan), (p) => height(p) + y, v, uv, color);
    },
  };
}
export { REF };
