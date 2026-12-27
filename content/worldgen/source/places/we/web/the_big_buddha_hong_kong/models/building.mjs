/**
 * The Tian Tan Buddha (Big Buddha) at Ngong Ping, Hong Kong: a seated bronze Buddha, 26 m high with its lotus throne, on a
 * round altar of three terraces crowning a hill, with the long stair climbing to it.
 *
 * Frame (footprint.json): +Z looks down the stair to the northeast, the way the Buddha faces; y = 0 is the floor of
 * the lower terrace. The figure is built from lofted rings and tubes read off a frontal and a side photograph.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
/** A flat patch on a wall. */
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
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
/** A box growing out of a wall: front, ends and top, an underside when asked, no back. */
function stud(out, slot, F, a, b, y, Y, d0, d1, color, { bottom = false, top = true, ends = true } = {}) {
  const P = F.P;
  quad4(out, slot, P(a, y, d1), P(b, y, d1), P(b, Y, d1), P(a, Y, d1), color);
  if (ends) {
    quad4(out, slot, P(a, y, d0), P(a, y, d1), P(a, Y, d1), P(a, Y, d0), color);
    quad4(out, slot, P(b, y, d1), P(b, y, d0), P(b, Y, d0), P(b, Y, d1), color);
  }
  if (top) quad4(out, slot, P(a, Y, d1), P(b, Y, d1), P(b, Y, d0), P(a, Y, d0), color);
  if (bottom) quad4(out, slot, P(a, y, d0), P(b, y, d0), P(b, y, d1), P(a, y, d1), color);
}
/** A free-standing box; its underside only when it hangs over something. */
function block(out, slot, x0, z0, x1, z1, y, Y, color, { bottom = false, top = true, topSlot = slot, topColor = color } = {}) {
  const F = facade([x0, z1], [1, 0]);
  stud(out, slot, F, 0, x1 - x0, y, Y, z0 - z1, 0, color, { bottom, top: false });
  quad4(out, slot, [x1, y, z0], [x0, y, z0], [x0, Y, z0], [x1, Y, z0], color);
  if (top) quad4(out, topSlot, [x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0], topColor);
}
/** Moves a path outward by `d` meters, mitring its corners (rings run counterclockwise from above). */
function offset(path, d, closed = true) {
  const n = path.length;
  const dir = (q, r) => {
    const l = Math.hypot(r[0] - q[0], r[1] - q[1]);
    return [(r[0] - q[0]) / l, (r[1] - q[1]) / l];
  };
  return path.map((p, i) => {
    const a = closed || i > 0 ? path[(i + n - 1) % n] : null,
      b = closed || i + 1 < n ? path[(i + 1) % n] : null;
    const u = a ? dir(a, p) : dir(p, b),
      v = b ? dir(p, b) : u;
    const n1 = [-u[1], u[0]],
      n2 = [-v[1], v[0]];
    const k = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [p[0] + (n1[0] + n2[0]) * k, p[1] + (n1[1] + n2[1]) * k];
  });
}
/** Sweeps a profile of [outward, y, color?, slot?] along a path, from its foot to its top. */
function sweep(out, slot, path, profile, color, { closed = true } = {}) {
  const rings = profile.map(([d]) => offset(path, d, closed));
  const n = closed ? path.length : path.length - 1;
  for (let k = 0; k + 1 < profile.length; k++) {
    const [, y] = profile[k],
      [, Y, tint = color, own = slot] = profile[k + 1];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % path.length;
      const [a, b, c, e] = [rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]];
      quad4(out, own, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], Y, c[1]], [e[0], Y, e[1]], tint);
    }
  }
}
/** A horizontal cap over a closed plan ring, with courtyards. */
function cap(out, slot, outer, y, color, { holes = [], down = false } = {}) {
  const inner = holes.map((h) => outwardRing(h).reverse());
  if (!out.addCap(slot, 'palette:#ffffff', outwardRing(outer), inner, () => y, [0, down ? -1 : 1, 0], (p) => p, color))
    throw new Error('cap: triangulation failed');
}
/** An outline filled in: glass, a door's darkness, a niche. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);
/** The facade touching a circle round [x, z] at `turn` degrees from +Z toward +X; u = 0 is the touching point. */
function tangent([x, z], r, turn) {
  const a = (turn * Math.PI) / 180;
  return facade([x + r * Math.sin(a), z + r * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
}
/** Draws through a rotation about Y (`turn` degrees, +Z toward +X) and a shift; `flip` mirrors x first. */
function placed(out, { x = 0, y = 0, z = 0, turn = 0, flip = false } = {}) {
  const a = (turn * Math.PI) / 180,
    c = Math.cos(a),
    s = Math.sin(a),
    k = flip ? -1 : 1;
  const n = (v) => [k * v[0] * c + v[2] * s, v[1], -k * v[0] * s + v[2] * c],
    m = (p) => {
      const q = n(p);
      return [q[0] + x, q[1] + y, q[2] + z];
    };
  const q = (p) => (flip ? [m(p[0]), ...p.slice(1).reverse().map(m)] : p.map(m));
  const t = (uv) => (flip && Array.isArray(uv) ? [uv[0], ...uv.slice(1).reverse()] : uv);
  return {
    addQuad: (slot, ref, p, v, uv, color) => out.addQuad(slot, ref, q(p), n(v), t(uv), color),
    addTriangle: (slot, ref, p, v, uv, color) => out.addTriangle(slot, ref, q(p), n(v), t(uv), color),
    addConvexPolygon: (slot, ref, p, v, uv, color) => out.addConvexPolygon(slot, ref, q(p), n(v), uv, color),
    addCap: (slot, ref, outer, holes, height, v, uv, color) => {
      const plan = (r) => {
        const w = r.map((p) => m([p[0], 0, p[1]])).map((p) => [p[0], p[2]]);
        return flip ? w.reverse() : w;
      };
      return out.addCap(slot, ref, plan(outer), holes.map(plan), (p) => height(p) + y, v, uv, color);
    },
  };
}
/** A light three-sided bar between two points, open at its hidden ends. */
function strut(out, slot, a, b, w, color) {
  const d = b.map((v, i) => v - a[i]),
    l = Math.hypot(...d),
    t = d.map((v) => v / l);
  const e = Math.abs(t[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0];
  let u = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]];
  const m = Math.hypot(...u);
  u = u.map((v) => v / m);
  const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
  const at = (p, i) => {
    const c = Math.cos((i * 2 * Math.PI) / 3) * w * 0.6,
      s = Math.sin((i * 2 * Math.PI) / 3) * w * 0.6;
    return p.map((q, k) => q + u[k] * c + v[k] * s);
  };
  for (const i of range(3)) quad4(out, slot, at(a, i), at(a, i + 1), at(b, i + 1), at(b, i), color);
}
export const surfaces = {
  bronze: { slot: 'roof', graph: 'metal_bronze_cast', roughness: 0.55, metallic: 0.35 },
  granite: { slot: 'trim', graph: 'stone_granite', roughness: 0.85 },
  rubble: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', name: 'Painted recesses', roughness: 0.7 },
};

const ROBE = rgb('6b635a'),
  FOLD = rgb('7b7164'),
  SKIN = rgb('776a5a'),
  HAIR = rgb('5a524a'),
  CURL = rgb('675d53'),
  SHADE = rgb('40372f'),
  PETAL = rgb('62584d'),
  RIB = rgb('7a6e5f'),
  PAD = rgb('544a3e');
const STONE = rgb('c9c0ae'),
  PALE = rgb('d6cebd'),
  PAVE = rgb('aba395'),
  STEP = rgb('b0a698'),
  RISER = rgb('8f877b'),
  WALL = rgb('9b8f7d'),
  GLASS = rgb('34383a'),
  DOOR = rgb('9c2a22');

/** Heights: door terrace, upper deck with the lotus, seat of the figure. */
const DOORS = 4.2,
  DECK = 8,
  SEAT = 11;
/** The stair: from the edge of the lower terrace to its foot. */
const TOP = 27,
  FOOT = 138.5,
  DROP = 41.6;

/** Value of a broken line given as [x, value] pairs. */
function along(table, x) {
  if (x <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++)
    if (x <= table[i][0]) {
      const [a, p] = table[i - 1],
        [b, q] = table[i];
      return p + ((q - p) * (x - a)) / (b - a);
    }
  return table[table.length - 1][1];
}
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const minus = (a, b) => a.map((v, i) => v - b[i]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => {
  const l = Math.hypot(...v) || 1;
  return v.map((k) => k / l);
};
const middle = (list) => [0, 1, 2].map((k) => list.reduce((s, p) => s + p[k], 0) / list.length);
/** A triangle turned toward `dir`, left out when it has no area. */
function sliver(out, slot, t, dir, color) {
  if (Math.hypot(...cross(minus(t[1], t[0]), minus(t[2], t[0]))) > 1e-4) face(out, slot, t, dir, color);
}

/** A skin over rings of equally many points. */
function skin(out, slot, rings, color, { bottom = false, top = true } = {}) {
  const n = rings[0].length;
  for (let k = 0; k + 1 < rings.length; k++) {
    const [p, q] = [rings[k], rings[k + 1]],
      c = middle([...p, ...q]);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      for (const t of [[p[i], p[j], q[j]], [p[i], q[j], q[i]]]) sliver(out, slot, t, minus(middle(t), c), color);
    }
  }
  for (const [k, use, s] of [[0, bottom, 1], [rings.length - 1, top, -1]]) {
    if (!use) continue;
    const m = middle(rings[k]),
      dir = minus(m, middle(rings[k + s]));
    for (let i = 0; i < n; i++) sliver(out, slot, [rings[k][i], rings[k][(i + 1) % n], m], dir, color);
  }
}

/** A tube of oval section along points; sizes are [half width along U, half thickness]; `pleat` flutes the cloth. */
function tube(out, slot, points, sizes, U, n, color, { pleat = 0, bottom = true, top = true } = {}) {
  const rings = points.map((p, i) => {
    const T = unit(minus(points[i + 1] ?? p, points[i - 1] ?? p));
    const d = U[0] * T[0] + U[1] * T[1] + U[2] * T[2];
    const W = unit(U.map((v, k) => v - d * T[k])),
      V = cross(T, W);
    const [a, b] = sizes[i];
    return range(n).map((k) => {
      const t = (2 * Math.PI * k) / n,
        f = pleat && k % 2 ? 1 - pleat : 1;
      return p.map((v, m) => v + (W[m] * Math.cos(t) * a + V[m] * Math.sin(t) * b) * f);
    });
  });
  skin(out, slot, rings, color, { bottom, top });
}

/** Points and sizes refined along a bent line, rounded at its joints. */
function bend(points, sizes, steps) {
  if (steps < 1) return [points, sizes].map((list) => list.filter((_, i) => i % 2 === 0 || i === list.length - 1));
  if (steps < 2) return [points, sizes];
  const at = (list, i, t) => {
    const [a, b, c, d] = [list[Math.max(0, i - 1)], list[i], list[i + 1], list[Math.min(list.length - 1, i + 2)]];
    return b.map((v, k) => 0.5 * (2 * v + (c[k] - a[k]) * t + (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * t * t + (3 * v - a[k] - 3 * c[k] + d[k]) * t * t * t));
  };
  const P = [],
    R = [];
  for (let i = 0; i + 1 < points.length; i++)
    for (const s of range(steps)) {
      P.push(at(points, i, s / steps));
      R.push(at(sizes, i, s / steps));
    }
  return [[...P, points.at(-1)], [...R, sizes.at(-1)]];
}

// The torso in its robe and the head: [y, half width, front z, back z] above the seat.
const TORSO = [[0, 8.5, 2.4, -8.8], [2, 8.5, 1.7, -9.1], [4, 8.3, 0.8, -9.3], [5.8, 8, 0.1, -9.3], [8, 7.6, -0.1, -9], [10, 7.25, -0.1, -8.5], [11.4, 6.9, -0.4, -8.1], [12.6, 6.4, -0.9, -7.7], [13.5, 5.6, -1.5, -7.3], [14.2, 4.5, -2, -6.9], [14.8, 3.3, -2.3, -6.5], [15.3, 2.5, -2.4, -6.1]];
const HEAD = [[14.95, 0.7, -0.75, -2.9], [15.2, 1.35, -0.3, -3.8], [15.7, 1.95, 0.1, -4.5], [16.4, 2.3, 0.3, -4.95], [17.3, 2.52, 0.38, -5.2], [18.2, 2.62, 0.3, -5.35], [18.9, 2.68, 0.4, -5.4], [19.5, 2.7, 0.5, -5.4], [20.3, 2.62, 0.35, -5.3], [21, 2.3, -0.1, -5], [21.6, 1.8, -0.7, -4.4]];
const HAIRY = [[16, 2.45, -2.6, -5.4], [17.2, 2.75, -2.5, -5.65], [18.4, 2.9, -2.2, -5.75], [19.2, 2.98, 0.45, -5.75], [19.9, 2.98, 0.75, -5.72], [20.6, 2.8, 0.55, -5.5], [21.2, 2.35, 0, -5.05], [21.6, 1.85, -0.6, -4.5], [22.1, 1.6, -0.95, -4.15], [22.6, 1.2, -1.35, -3.7], [22.9, 0.65, -1.9, -3.1], [23, 0.12, -2.4, -2.65]];
/** Size of a table's body at a height: half width, front, back. */
const sized = (table, y) => [1, 2, 3].map((k) => along(table.map((r) => [r[0], r[k]]), y));
const POW = 2.35;
/** Point on a body's skin: `t` in degrees from +X over the front (+Z). */
function onBody(table, y, t, grow = 0, p = POW) {
  const [X, F, B] = sized(table, y),
    a = (t * Math.PI) / 180;
  const pow = (v) => Math.sign(v) * Math.pow(Math.abs(v), 2 / p);
  return [pow(Math.cos(a)) * (X + grow), y + SEAT, (F + B) / 2 + pow(Math.sin(a)) * ((F - B) / 2 + grow)];
}
/** Depth of a body's front, or its back, at x. */
function depth(table, x, y, back = false, p = POW) {
  const [X, F, B] = sized(table, y);
  const k = Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x) / X), p)), 1 / p);
  return (F + B) / 2 + (back ? -1 : 1) * ((F - B) / 2) * k;
}
const ringOf = (table, y, n, grow = 0, p = POW) => range(n).map((i) => onBody(table, y, (360 * i) / n, grow, p));

/** A raised fold along points on a surface; `normal` gives the way out at a point. */
function crease(out, points, normal, w, h, color = FOLD) {
  const last = points.length - 1;
  for (let i = 0; i < last; i++) {
    const T = unit(minus(points[i + 1], points[i]));
    const [[l, m, r, N, S], [L, M, R]] = [i, i + 1].map((k) => {
      const p = points[k],
        N0 = unit(normal(p)),
        S0 = unit(cross(T, N0)),
        thin = k === 0 || k === last ? 0.2 : 1;
      return [p.map((v, a) => v + S0[a] * w - N0[a] * 0.06), p.map((v, a) => v + N0[a] * h * thin), p.map((v, a) => v - S0[a] * w - N0[a] * 0.06), N0, S0];
    });
    for (const [q, s] of [[[l, L, M], 1], [[l, M, m], 1], [[r, m, M], -1], [[r, M, R], -1]]) sliver(out, 'bronze', q, N.map((v, k) => v * 0.6 + S[k] * s), color);
  }
}
/** Folds on the robe's front or back through [x, y] points. */
function fold(out, path, steps, w, h, back = false) {
  const line = [];
  for (let i = 0; i + 1 < path.length; i++) for (const s of range(steps)) line.push(mix(path[i], path[i + 1], s / steps));
  line.push(path.at(-1));
  crease(out, line.map(([x, y]) => [x, y + SEAT, depth(TORSO, x, y, back)]), (p) => [p[0] * 0.55, 0.05, p[2] + 4.6], w, h);
}

function body(out, detail) {
  const n = pick(detail, 8, 14, 24, 52);
  const ys = pick(detail, [0, 5.8, 11.4, 14.2, 15.3], [0, 4, 8, 11.4, 13.5, 14.8, 15.3], [0, 2, 4, 5.8, 8, 10, 11.4, 12.6, 13.5, 14.2, 14.8, 15.3], [0, 1, 2, 3, 4, 5, 5.8, 7, 8, 9, 10, 10.7, 11.4, 12, 12.6, 13.1, 13.5, 13.9, 14.2, 14.5, 14.8, 15.3]);
  skin(out, 'bronze', ys.map((y) => ringOf(TORSO, y, n)), ROBE);
  legs(out, detail);
  arms(out, detail);
  if (detail < 1) return;
  // The bare chest between the edges of the robe.
  const edge = [[8.7, -2], [9.3, -0.9], [10.2, 0.3], [11.2, 1.3], [12.4, 2.1], [13.6, 2.4], [14.6, 2.3]];
  const rows = pick(detail, 0, 3, 7, 14),
    cols = pick(detail, 0, 2, 5, 9);
  const P = (r, c) => {
    const y = 8.7 + (5.9 * r) / rows,
      a = Math.max(-2.9, -2.3 - 0.12 * (y - 8.7)),
      x = a + ((along(edge, y) - a) * c) / cols;
    return [x, y + SEAT, depth(TORSO, x, y) + 0.12];
  };
  for (const r of range(rows))
    for (const c of range(cols)) {
      const [a, b, d, e] = [P(r, c), P(r, c + 1), P(r + 1, c + 1), P(r + 1, c)];
      sliver(out, 'bronze', [a, b, d], [0, 0, 1], SKIN);
      sliver(out, 'bronze', [a, d, e], [0, 0, 1], SKIN);
    }
  if (detail < 2) return;
  const s = detail > 2 ? 5 : 2;
  // The hem over the left breast, the edge at the right, and the folds sweeping under them.
  fold(out, edge.map(([y, x]) => [x + 0.12, y]).reverse(), detail > 2 ? 3 : 1, 0.26, 0.42);
  fold(out, [[-2.95, 14.3], [-3.1, 12], [-3, 10], [-2.7, 8], [-2.3, 6]], s, 0.3, 0.45);
  if (detail < 3) {
    for (const k of [0, 2]) fold(out, [[4.2 + k * 0.6, 13.2 - k * 0.3], [3.4 + k * 0.6, 10.4 - k * 0.6], [1.4, 8.3 - k], [-1.6, 7.2 - k * 0.9]], s, 0.2, 0.26);
    return;
  }
  for (const k of range(5)) fold(out, [[3.6 + k * 0.62, 13.6 - k * 0.35], [3.2 + k * 0.62, 11 - k * 0.55], [1.9 + k * 0.3, 8.9 - k * 0.72], [0.1, 7.7 - k * 0.72], [-2.1, 7.1 - k * 0.7]], s, 0.17, 0.22);
  // Pleats over the shoulder and down the back.
  for (const k of range(4)) {
    fold(out, [[-3.6 - k * 0.75, 13.8 - k * 0.45], [-4 - k * 0.75, 11], [-4.1 - k * 0.7, 8], [-3.9 - k * 0.6, 5.2]], s, 0.17, 0.22);
    for (const m of [-1, 1]) fold(out, [[m * (0.8 + k * 0.9), 14.2 - k * 0.4], [m * (1 + k * 1.35), 11], [m * (1.1 + k * 1.6), 7], [m * (1.2 + k * 1.75), 2.5]], s, 0.16, 0.2, true);
  }
  fold(out, [[4.6, 13.2], [2, 11.6], [-1.6, 10.6], [-5.4, 10.2]], s, 0.22, 0.3, true);
  // Collar round the back of the neck.
  crease(out, range(13).map((i) => onBody(TORSO, 14.75, 200 + (i * 140) / 12, 0.05)), (p) => [p[0], 0.4, p[2] + 4], 0.35, 0.4);
}

/** Crossed legs under the robe. */
function legs(out, detail) {
  const n = pick(detail, 6, 8, 14, 28),
    s = pick(detail, 0, 1, 3, 6),
    pleat = detail > 2 ? 0.05 : 0;
  // The lap filling between the legs.
  const lap = [[0, 8.6, 6.4, -8.4], [1.4, 8.9, 6.6, -8.4], [2.6, 7.8, 5.4, -8], [3.5, 5.6, 2.6, -7]];
  skin(out, 'bronze', (detail < 1 ? [0, 2.6, 3.5] : [0, 1.4, 2.6, 3.5]).map((y) => ringOf(lap, y, pick(detail, 8, 12, 20, 32), 0, 2.6)), ROBE);
  // Each leg is one bent limb from the hip over the knee to the foot; the right one lies uppermost.
  for (const [k, y, f] of [[1, 0, 0], [-1, 0.35, 0.75]]) {
    const limb = [[6 * k, 2.3, -5], [7.9 * k, 2.1, -0.4], [8.35 * k, 1.85, 3], [6.7 * k, 1.65 + y, 5.4], [3.2 * k, 1.55 + y, 6.2 - f], [-0.4 * k, 1.5 + y * 2, 6 - f], [-3.6 * k, 1.35 + y * 3.4, 4.9 - f]];
    const [P, R] = bend(limb.map((v) => [v[0], v[1] + SEAT, v[2]]), [[2, 1.9], [2.05, 2], [1.85, 1.75], [1.65, 1.5], [1.5, 1.35], [1.3, 1.15], [0.8, 0.75]], s);
    tube(out, 'bronze', P, R, [0, 1, 0], n, ROBE, { pleat, bottom: false });
  }
  if (detail < 3) return;
  // Folds of the robe over the lap.
  for (const list of [[[2.4, 3.2, 5.3], [0, 3.95, 4.8], [-4, 3.7, 4.4]], [[3.2, 3.5, 3.8], [0, 4.1, 3.4], [-4.4, 3.95, 2.6]], [[-6.8, 3.1, 4.7], [-3.4, 3.5, 5.6], [1.6, 3.7, 5]]])
    crease(out, bend(list.map((v) => [v[0], v[1] + SEAT - 0.12, v[2]]), [[1], [1], [1]], 5)[0], () => [0, 1, 0.5], 0.2, 0.26);
}

/** The right arm raised at the elbow, the left resting on the knee, both in wide sleeves. */
function arms(out, detail) {
  const n = pick(detail, 6, 8, 12, 24),
    s = pick(detail, 0, 1, 3, 6),
    pleat = detail > 2 ? 0.055 : 0;
  const lift = (list) => list.map(([x, y, z]) => [x, y + SEAT, z]);
  const [P, R] = bend(lift([[-3.6, 13.3, -4.5], [-5.9, 11.9, -4.4], [-7, 9, -4.1], [-7.3, 5.6, -2.4], [-6, 5.1, 1.2], [-5.1, 5.7, 3.6]]), [[0.8, 1.1], [1.35, 2.1], [1.55, 2.5], [1.6, 2.3], [1.4, 1.6], [1, 1.15]], s);
  tube(out, 'bronze', P, R, [1, 0, 0], n, ROBE, { pleat });
  const [Q, r] = bend(lift([[3.6, 13.3, -4.5], [5.9, 11.9, -4.4], [7, 9, -4.1], [7.4, 5.4, -2.4], [7, 4.4, 1.2], [6.8, 4.35, 3.6]]), [[0.8, 1.1], [1.35, 2.1], [1.55, 2.5], [1.6, 2.3], [1.45, 1.5], [1.1, 0.95]], s);
  tube(out, 'bronze', Q, r, [1, 0, 0], n, ROBE, { pleat });
  // Sleeves hanging from the forearms to the lap.
  if (detail > 0)
    for (const [k, y] of [[-1, 4.7], [1, 4]]) {
      const m = pick(detail, 0, 3, 6, 12);
      const front = range(m + 1).map((i) => [k * (6.1 + (i % 2 && detail > 1 ? 0.28 : 0)), -3 + (6 * i) / m]);
      const ringed = (y0, w) => [...front.map(([x, z]) => [x - k * w, y0 + SEAT, z]), ...front.slice().reverse().map(([x, z]) => [x + k * (w + 0.5), y0 + SEAT, z])];
      skin(out, 'bronze', [ringed(1.8, 1), ringed(y, 0.6)], ROBE);
    }
  hands(out, detail);
}

function hands(out, detail) {
  const n = pick(detail, 4, 5, 8, 12),
    y = SEAT;
  if (detail < 1) {
    tube(out, 'bronze', [[-5.1, y + 5.6, 3.6], [-5, y + 10.6, 4.9]], [[0.9, 0.6], [1, 0.35]], [1, 0, 0], 4, SKIN);
    tube(out, 'bronze', [[6.9, y + 4.7, 3.4], [7, y + 4.3, 6.8]], [[1.1, 0.5], [1, 0.4]], [1, 0, 0], 4, SKIN);
    return;
  }
  const f = Math.max(4, n - 2);
  // Right hand: wrist, palm to the front, four fingers up, the thumb beside them.
  tube(out, 'bronze', [[-5.1, y + 5.2, 3.3], [-5.05, y + 6.2, 4.1], [-5, y + 7.2, 4.5], [-4.95, y + 8.5, 4.55]], [[0.75, 0.75], [0.85, 0.62], [1.12, 0.6], [1.08, 0.48]], [1, 0, 0], n, SKIN);
  for (const [x, l, w] of [[-5.82, 2, 0.26], [-5.25, 2.4, 0.28], [-4.68, 2.3, 0.28], [-4.13, 1.85, 0.25]])
    tube(out, 'bronze', [[x, y + 8.3, 4.55], [x, y + 8.4 + l * 0.55, 4.75], [x + 0.02, y + 8.4 + l, 5.05]], [[w * 1.08, 0.3], [w, 0.28], [w * 0.7, 0.18]], [1, 0, 0], f, SKIN, { bottom: false });
  tube(out, 'bronze', [[-4.1, y + 7, 4.6], [-3.6, y + 7.9, 4.8], [-3.5, y + 8.9, 4.95]], [[0.36, 0.36], [0.33, 0.33], [0.2, 0.2]], [1, 0, 0], f, SKIN, { bottom: false });
  // Left hand: the palm open upward over the knee, the fingers drooping.
  tube(out, 'bronze', [[6.8, y + 4.55, 3], [6.9, y + 4.75, 4.2], [7, y + 4.7, 5.5]], [[0.8, 0.62], [1.15, 0.52], [1.15, 0.45]], [1, 0, 0], n, SKIN);
  [6.15, 6.72, 7.29, 7.86].forEach((x, i) => tube(out, 'bronze', [[x, y + 4.68, 5.4], [x + 0.05, y + 4.6, 6.6], [x + 0.08, y + 3.85 + (i % 3) * 0.12, 7.45]], [[0.29, 0.31], [0.27, 0.28], [0.18, 0.18]], [1, 0, 0], f, SKIN, { bottom: false }));
  tube(out, 'bronze', [[5.95, y + 4.85, 3.9], [5.35, y + 5.15, 4.9], [5.3, y + 5.2, 5.8]], [[0.34, 0.34], [0.3, 0.3], [0.18, 0.18]], [1, 0, 0], f, SKIN, { bottom: false });
}

function head(out, detail) {
  const n = pick(detail, 6, 10, 20, 44);
  tube(out, 'bronze', [[0, SEAT + 13.8, -3.9], [0, SEAT + 15.4, -3.4], [0, SEAT + 17, -2.8]], [[2.2, 2], [1.95, 1.75], [2, 1.9]], [1, 0, 0], n, SKIN, { bottom: false, top: false });
  const ys = pick(detail, [14.95, 16.4, 19.5, 21.6], [14.95, 15.7, 17.3, 19.5, 21], HEAD.map((r) => r[0]), HEAD.flatMap((r, i) => (i ? [(r[0] + HEAD[i - 1][0]) / 2, r[0]] : [r[0]])));
  skin(out, 'bronze', ys.map((y) => ringOf(HEAD, y, n)), SKIN, { bottom: true });
  const hs = pick(detail, [16, 19.2, 21.2, 22.6, 23], [16, 18.4, 19.9, 21.2, 22.1, 23], HAIRY.map((r) => r[0]), HAIRY.map((r) => r[0]));
  skin(out, 'bronze', hs.map((y) => ringOf(HAIRY, y, n)), HAIR, { bottom: true });
  if (detail < 1) return;
  // The long ears.
  const shape = pick(detail, null, [[14.8, -2.2], [17.6, -1.6], [18.7, -2.5], [17.4, -3]], [[14.7, -2.1], [16, -1.8], [17.6, -1.45], [18.6, -1.8], [18.7, -2.6], [17.8, -3.1], [16.2, -2.8], [14.8, -2.7]], [[14.7, -2.1], [15.3, -1.85], [16.2, -1.8], [17.1, -1.5], [17.9, -1.35], [18.55, -1.7], [18.8, -2.3], [18.5, -2.9], [17.8, -3.15], [16.8, -2.95], [15.8, -2.75], [15, -2.75]]);
  for (const k of [-1, 1]) {
    const slab = (d, g) => shape.map(([y, z]) => [k * (d + (y - 14.7) * 0.02), SEAT + 16.8 + (y - 16.8) * g, -2.3 + (z + 2.3) * g]);
    skin(out, 'bronze', [slab(2.35, 1), slab(2.95, 1), slab(3.1, 0.75)], SKIN);
    if (detail > 2) face(out, 'bronze', slab(3.17, 0.4), [k, 0, 0], SHADE);
  }
  if (detail < 2) return;
  features(out, detail);
  // Snail curls in rows over the hair, behind the ears lower down.
  const rows = detail > 2 ? 14 : 7;
  for (const r of range(rows)) {
    const y = 16.5 + (6.1 * r) / (rows - 1),
      [X, F, B] = sized(HAIRY, y),
      round = Math.PI * (X + (F - B) / 2),
      m = Math.max(5, Math.round(round / (detail > 2 ? 0.62 : 1.25))),
      g = detail > 2 ? 0.3 : 0.55;
    for (const i of range(m)) {
      const t = (360 * (i + (r % 2) / 2)) / m;
      if (y < 19 && Math.sin((t * Math.PI) / 180) > -0.45) continue;
      const w = (g * 360) / round;
      const base = [onBody(HAIRY, y - g, t, -0.02), onBody(HAIRY, y, t + w, -0.02), onBody(HAIRY, Math.min(22.95, y + g), t, -0.02), onBody(HAIRY, y, t - w, -0.02)],
        tip = onBody(HAIRY, y, t, g * 0.75),
        c = middle(base);
      base.forEach((p, k) => {
        const q = base[(k + 1) % 4];
        sliver(out, 'bronze', [p, q, tip], mix(p, q, 0.5).map((v, a) => v - c[a] + tip[a] - c[a]), CURL);
      });
    }
  }
}

/** The face: brows, lowered lids, nose, lips, and the mark on the forehead. */
function features(out, detail) {
  const at = (x, y, d = 0) => [x, y + SEAT, depth(HEAD, x, y) + d];
  const lens = (u, y, w, h, d, sag, color, m = detail > 2 ? 6 : 3) => {
    const up = range(m + 1).map((i) => [-1 + (2 * i) / m, 1]),
      down = up.slice(1, -1).reverse().map(([t]) => [t, -1]);
    const line = [...up, ...down].map(([t, s]) => at(u + t * w, y + s * h * Math.sqrt(1 - t * t) - sag * t * t, 0.03));
    const c = at(u, y, d);
    line.forEach((p, i) => sliver(out, 'bronze', [p, line[(i + 1) % line.length], c], [0, 0, 1], color));
  };
  const arc = (n, f) => range(n + 1).map((i) => at(...f(i / n)));
  for (const k of [-1, 1]) {
    lens(1.15 * k, 18.02, 0.78, 0.36, 0.22, 0.1, SKIN);
    crease(out, arc(6, (t) => [k * (0.32 + 1.75 * t), 18.25 + 0.62 * Math.sin(Math.PI * Math.min(1, t * 0.95 + 0.12)) - 0.2 * t]), () => [0, 0.1, 1], 0.14, 0.2, SKIN);
    if (detail > 2) crease(out, arc(5, (t) => [k * (0.37 + 1.56 * t), 17.78 + 0.4 * (t - 0.5) * (t - 0.5)]), () => [0, 0, 1], 0.07, 0.1, SHADE);
  }
  const [r, a, b, t] = [at(0, 18.5, 0.12), at(-0.46, 16.95, 0.03), at(0.46, 16.95, 0.03), at(0, 17.05, 0.72)];
  face(out, 'bronze', [r, a, t], [-1, 0.2, 0.6], SKIN);
  face(out, 'bronze', [r, t, b], [1, 0.2, 0.6], SKIN);
  face(out, 'bronze', [a, b, t], [0, -1, 0.3], SHADE);
  lens(0, 16.42, 0.62, 0.15, 0.24, -0.06, SKIN);
  lens(0, 16.1, 0.5, 0.17, 0.26, -0.05, SKIN);
  if (detail < 3) return;
  crease(out, arc(4, (s) => [-0.6 + 1.2 * s, 16.27 + 0.2 * Math.abs(s - 0.5)]).map((p) => [p[0], p[1], p[2] + 0.05]), () => [0, 0, 1], 0.05, 0.08, SHADE);
  lens(0, 18.95, 0.17, 0.17, 0.2, 0, FOLD, 4);
}

/** The lotus: a ring of bulging petals round a pad, a second ring showing between them. */
function lotus(out, detail) {
  const n = 20;
  if (detail < 1) {
    lathe(out, 'bronze', [0, 0], [[DECK - 0.1, 9.8, 9.8], [DECK + 1.6, 12.1, 12.1], [SEAT + 0.1, 11.3, 11.3]], 12, PETAL);
    return;
  }
  lathe(out, 'bronze', [0, 0], [[DECK - 0.1, 9.4, 9.4], [DECK + 1.4, 10.6, 10.6], [DECK + 2.8, 10.3, 10.3]], pick(detail, 0, 16, 24, 40), PAD);
  const [U, V] = pick(detail, null, [2, 2], [4, 3], [8, 5]);
  const R = [[0, 9.7], [0.3, 11.2], [0.55, 11.95], [0.8, 12.05], [1, 11.5]],
    H = [[0, 0], [0.3, 0.75], [0.55, 1.6], [0.8, 2.6], [1, 3.2]],
    W = [[0, 0.72], [0.3, 0.95], [0.6, 1.06], [0.85, 1], [1, 0.72]];
  const petal = (turn, grow, tall) => {
    const a = (turn * Math.PI) / 180;
    const P = (i, j) => {
      const u = -1 + (2 * i) / U,
        v = j / V;
      const lip = v > 0.99 ? -0.75 * Math.pow(Math.abs(u), 2.6) : 0;
      const r = along(R, v) - 0.95 * u * u * (0.35 + 0.65 * v) + grow + (detail > 2 && i % 2 ? -0.07 : 0),
        y = (along(H, v) + lip) * tall,
        t = a + (u * along(W, v) * Math.PI) / n;
      return [Math.sin(t) * r, DECK + y, Math.cos(t) * r];
    };
    for (const j of range(V))
      for (const i of range(U)) {
        const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)],
          dir = [Math.sin(a), j / V < 0.5 ? -0.3 : 0.2, Math.cos(a)],
          tint = detail > 1 && i % 2 === 0 ? RIB : PETAL;
        sliver(out, 'bronze', [q[0], q[1], q[2]], dir, tint);
        sliver(out, 'bronze', [q[0], q[2], q[3]], dir, tint);
      }
    // The lip rolling back to the pad.
    for (const i of range(U)) {
      const [p, q] = [P(i, V), P(i + 1, V)],
        [s, t] = [p, q].map((k) => [k[0] * 0.86, DECK + 2.6, k[2] * 0.86]);
      sliver(out, 'bronze', [p, q, t], UP, PETAL);
      sliver(out, 'bronze', [p, t, s], UP, PETAL);
    }
  };
  for (const i of range(n)) {
    petal((360 * i) / n, 0, 1);
    if (detail > 1) petal((360 * (i + 0.5)) / n, -0.75, 1.04);
  }
}

const circ = (r, n) => range(n).map((i) => [r * Math.sin((2 * Math.PI * i) / n), r * Math.cos((2 * Math.PI * i) / n)]);

/** A stone railing round a terrace: slabs with dark slots, posts with lotus-bud heads; `gaps` are [turn, half width]. */
function railing(out, r, y, posts, detail, gaps = []) {
  if (detail < 1) return;
  const open = (t) => gaps.some(([a, w]) => Math.abs(((t - a + 540) % 360) - 180) < w);
  const line = circ(r, posts),
    turn = 360 / posts;
  for (const i of range(posts)) {
    const [a, b] = [line[i], line[(i + 1) % posts]];
    if (!open((i + 0.5) * turn)) {
      const F = facade([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], unit([b[0] - a[0], b[1] - a[1]])),
        G = F.normal[0] * a[0] + F.normal[1] * a[1] > 0 ? F : facade([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], unit([a[0] - b[0], a[1] - b[1]])),
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2;
      stud(out, 'granite', G, -l, l, y, y + 0.95, -0.24, 0, STONE, { ends: false });
      quad4(out, 'granite', G.P(l, y, -0.24), G.P(-l, y, -0.24), G.P(-l, y + 0.95, -0.24), G.P(l, y + 0.95, -0.24), STONE);
      if (detail > 2) {
        for (const u of [-0.36, 0.36]) flat(out, 'dark', G, l * (u - 0.24), l * (u + 0.24), y + 0.62, y + 0.8, 0.05, SHADE);
        flat(out, 'granite', G, -l * 0.72, l * 0.72, y + 0.14, y + 0.5, 0.05, PALE);
      }
    }
    if (detail < 2 || (open((i + 0.5) * turn) && open((i - 0.5) * turn))) continue;
    const g = 0.17;
    block(out, 'granite', a[0] - g, a[1] - g, a[0] + g, a[1] + g, y, y + 1.2, PALE);
    if (detail > 2) lathe(out, 'granite', a, [[y + 1.2, 0.13, 0.13], [y + 1.32, 0.19, 0.19], [y + 1.5, 0.17, 0.17], [y + 1.62, 0, 0]], 6, PALE);
  }
}

/** The altar: three round terraces with railings, octagonal windows, the red doors. */
function altar(out, detail) {
  const n = pick(detail, 10, 20, 40, 64);
  const tier = (r, y, Y, over) => {
    const path = outwardRing(circ(r, n));
    if (detail < 2) sweep(out, 'rubble', path, [[0, y], [0, Y - 0.7], [over, Y - 0.7, STONE, 'granite'], [over, Y, STONE, 'granite']], WALL);
    else sweep(out, 'rubble', path, [[0, y], [0, Y - 1], [0.12, Y - 1, STONE, 'granite'], [0.22, Y - 0.75, STONE, 'granite'], [over - 0.12, Y - 0.6, STONE, 'granite'], [over, Y - 0.5, PALE, 'granite'], [over, Y, STONE, 'granite']], WALL);
    cap(out, 'granite', offset(path, over), Y, PAVE);
  };
  tier(26.6, -9, 0, 0.5);
  tier(17, -0.5, DOORS, 0.5);
  tier(12.9, DOORS - 0.5, DECK, 0.75);
  if (detail < 1) return;
  railing(out, 13.45, DECK, pick(detail, 0, 20, 40, 40), detail);
  railing(out, 17.3, DOORS, pick(detail, 0, 24, 48, 48), detail, [[0, 15], [90, 7], [270, 7]]);
  railing(out, 26.9, 0, pick(detail, 0, 24, 72, 72), detail, [[0, 9], [217, 4]]);
  if (detail > 1)
    for (const [r, y, m, skip] of [[17, 2, 20, 26], [12.9, DOORS + 1.5, 16, 24]])
      for (const i of range(m)) {
        const t = (360 * (i + 0.5)) / m;
        if (Math.min(t, 360 - t) < skip || (r > 15 && (Math.abs(t - 90) < 12 || Math.abs(t - 270) < 12))) continue;
        const F = tangent([0, 0], r, t);
        const oct = (k) => range(8).map((j) => [-k * Math.cos(((j + 0.5) * Math.PI) / 4), y + k * Math.sin(((j + 0.5) * Math.PI) / 4)]);
        pane(out, 'granite', F, oct(0.85), 0.14, PALE);
        pane(out, 'dark', F, oct(0.55), 0.2, GLASS);
        if (detail < 3) continue;
        flat(out, 'granite', F, -0.05, 0.05, y - 0.5, y + 0.5, 0.25, STONE);
        flat(out, 'granite', F, -0.5, 0.5, y - 0.05, y + 0.05, 0.26, STONE);
      }
  // The doorway: two square pillars before the red doors.
  const F = facade([0, 12.9], [1, 0]);
  stud(out, 'dark', F, -3.4, 3.4, DOORS, DOORS + 2.9, -1, 0.12, DOOR, { top: false });
  if (detail > 1) {
    for (const u of [-3.9, 3.9]) stud(out, 'rubble', F, u - 0.55, u + 0.55, DOORS, DECK - 0.6, -1, 0.9, WALL, { top: false });
    stud(out, 'granite', F, -3.4, 3.4, DOORS + 2.9, DECK - 0.7, 0.05, 0.3, STONE, { top: false, bottom: true });
    for (const i of range(4)) flat(out, 'dark', F, -3.2 + i * 1.62, -1.75 + i * 1.62, DOORS + 0.2, DOORS + 2.7, 0.2, i % 2 ? DOOR : rgb('a8322a'));
  }
  // Flights from the lower terrace to the doors and on both sides.
  flight(out, 3.9, 25, DOORS, 17.52, 0, 25, detail);
  for (const turn of [90, -90]) flight(placed(out, { turn }), 1.5, 24.6, DOORS, 17.52, 0, 25, detail);
  // Empty stands of the six offering figures.
  for (const t of [24, 48, 72])
    for (const k of [-1, 1]) {
      const a = (k * t * Math.PI) / 180;
      lathe(out, 'granite', [24.2 * Math.sin(a), 24.2 * Math.cos(a)], [[0, 1.5, 1.5], [0.9, 1.35, 1.35], [1.1, 1.5, 1.5]], pick(detail, 0, 6, 8, 14), STONE);
    }
}

/** Steps with stone rails from [z0, y] at the foot up to [z1, Y]; half width h. */
function flight(out, h, z0, Y, z1, y, n, detail) {
  if (detail < 3) face(out, 'granite', [[-h, y, z0], [h, y, z0], [h, Y, z1], [-h, Y, z1]], [0, 1, 0.4], STEP);
  else
    for (const i of range(n)) {
      const [a, b] = [y + ((Y - y) * i) / n, y + ((Y - y) * (i + 1)) / n],
        [s, t] = [z0 + ((z1 - z0) * i) / n, z0 + ((z1 - z0) * (i + 1)) / n];
      face(out, 'granite', [[-h, a, s], [h, a, s], [h, b, s], [-h, b, s]], [0, 0, 1], RISER);
      face(out, 'granite', [[-h, b, s], [h, b, s], [h, b, t], [-h, b, t]], UP, STEP);
    }
  for (const k of [-1, 1]) slab(out, k * (h + 0.15), 0.3, [[z1, Y], [z0, y]], 1, 1.6, detail);
}

/** A wall along z with a sloping top: the rail beside a stair, with posts from the street level up. */
function slab(out, x, w, line, high, deep, detail) {
  const [x0, x1] = [x - w / 2, x + w / 2];
  for (let i = 0; i + 1 < line.length; i++) {
    const [[a, y], [b, Y]] = [line[i], line[i + 1]];
    for (const [u, k] of [[x0, -1], [x1, 1]]) face(out, 'granite', [[u, y - deep, a], [u, Y - deep, b], [u, Y + high, b], [u, y + high, a]], [k, 0, 0], STONE);
    face(out, 'granite', [[x0, y + high, a], [x1, y + high, a], [x1, Y + high, b], [x0, Y + high, b]], UP, PALE);
    if (detail < 2) continue;
    const m = Math.max(1, Math.round(Math.hypot(b - a, Y - y) / (detail > 2 ? 2.4 : 3.6)));
    for (const j of range(m)) {
      const t = (j + 0.5) / m,
        [z, v] = [a + (b - a) * t, y + (Y - y) * t],
        e = 0.17;
      block(out, 'granite', x - w / 2 - 0.05, z - e, x + w / 2 + 0.05, z + e, v + high - 0.5, v + high + 0.35, PALE);
      if (detail < 3) continue;
      lathe(out, 'granite', [x, z], [[v + high + 0.35, 0.12, 0.12], [v + high + 0.55, 0.18, 0.18], [v + high + 0.78, 0, 0]], 5, PALE);
      // A sunk panel on both faces of each bay.
      const [c, d] = [t - 0.4 / m, t + 0.4 / m].map((s) => [a + (b - a) * s, y + (Y - y) * s]);
      for (const [u, k] of [[x0 - 0.05, -1], [x1 + 0.05, 1]]) face(out, 'granite', [[u, c[1] + 0.25, c[0]], [u, d[1] + 0.25, d[0]], [u, d[1] + high - 0.25, d[0]], [u, c[1] + high - 0.25, c[0]]], [k, 0, 0], PALE);
    }
  }
  const [p, q] = [line[0], line.at(-1)];
  for (const [[z, y], s] of [[p, -1], [q, 1]]) face(out, 'granite', [[x0, y - deep, z], [x1, y - deep, z], [x1, y + high, z], [x0, y + high, z]], [0, 0, s], STONE);
}

/** The long stair: ten flights with landings, a rail on both sides and a low wall with handrails down the middle. */
function stair(out, detail) {
  const flights = 10,
    landing = 1.6,
    steps = 24,
    H = 4.2;
  const run = (FOOT - TOP - landing * (flights - 1)) / flights,
    rise = DROP / flights;
  const line = [[TOP, 0]];
  let [z, y] = [TOP, 0];
  for (const i of range(flights)) {
    z += run;
    y -= rise;
    line.push([z, y]);
    if (i + 1 < flights) {
      z += landing;
      line.push([z, y]);
    }
  }
  const path = detail < 1 ? [line[0], line.at(-1)] : line;
  for (let i = 0; i + 1 < path.length; i++) {
    const [[a, p], [b, q]] = [path[i], path[i + 1]];
    const level = p === q;
    if (detail < 3 || level) face(out, 'granite', [[-H, p, a], [H, p, a], [H, q, b], [-H, q, b]], [0, 1, 0.3], level ? PAVE : STEP);
    else
      for (const s of range(steps)) {
        const [u, v] = [a + ((b - a) * s) / steps, a + ((b - a) * (s + 1)) / steps],
          [t, w] = [p + ((q - p) * s) / steps, p + ((q - p) * (s + 1)) / steps];
        face(out, 'granite', [[-H, t, u], [H, t, u], [H, t, v], [-H, t, v]], UP, STEP);
        face(out, 'granite', [[-H, w, v], [H, w, v], [H, t, v], [-H, t, v]], [0, 0, 1], RISER);
      }
  }
  for (const k of [-1, 1]) slab(out, k * (H + 0.25), 0.5, path, detail < 1 ? 0.9 : 1, 4, detail);
  slab(out, 0, 0.9, path, 0.25, 0.3, Math.min(detail, 1));
  if (detail > 1)
    for (const k of [-0.55, 0.55])
      for (let i = 0; i + 1 < path.length; i++) {
        const [[a, p], [b, q]] = [path[i], path[i + 1]];
        strut(out, 'granite', [k, p + 1, a], [k, q + 1, b], 0.1, PALE);
        if (detail < 3) continue;
        const m = Math.max(1, Math.round((b - a) / 2.4));
        for (const j of range(m)) {
          const t = (j + 0.5) / m,
            [s, v] = [a + (b - a) * t, p + (q - p) * t];
          strut(out, 'granite', [k, v, s], [k, v + 1, s], 0.09, PALE);
        }
      }
  block(out, 'granite', -5.4, FOOT, 5.4, FOOT + 4.5, -DROP - 1.6, -DROP, PAVE);
}

function build(out, detail) {
  stair(out, detail);
  altar(out, detail);
  lotus(out, detail);
  body(out, detail);
  head(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['bronze', 'granite', 'rubble', 'dark'] });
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
