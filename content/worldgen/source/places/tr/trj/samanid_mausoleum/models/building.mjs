/**
 * Samanid Mausoleum, Bukhara (about 900): a cube of baked brick under a round dome.
 *
 * All four sides are alike: a leaning wall of basket-weave brick between two thick corner columns, a pointed arch
 * in a frame of brick rings, and above it a gallery of ten little arches under a second row of rings. The dome
 * stands behind the cornice with a small egg-shaped dome on each corner and a lantern on top. `side` draws one
 * front looking +Z and `placed` turns it four ways; only the east side has steps.
 *
 * Frame (footprint.json): +Z is the south front, +X the east front; Y=0 is the paving of the court. The plan
 * follows the map, heights a camera fit on free photographs (reference-observations.json). The weave is a checker
 * of proud brick bundles: 0.27 by 0.16 m close up, coarser cells farther away. One recipe draws four levels: 0 to 3.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  lathe,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const out3 = (F, k = 1) => [F.normal[0] * k, 0, F.normal[1] * k];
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
/** The corners of a rectangle, in the order `sweep` and `extrude` want them. */
const rect = (x0, z0, x1, z1) => [[x0, z0], [x0, z1], [x1, z1], [x1, z0]];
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
/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch(u, half, low, spring, rise, steps) {
  const head = Math.abs(rise - half) < 0.01 ? roundArch(half, steps * 2) : rise < half ? bowed(half, rise, steps * 2) : pointedArch(half, rise, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}
/** A shallow (segmental) arch head. */
function bowed(half, rise, steps) {
  const r = (half * half + rise * rise) / (2 * rise);
  return range(steps + 1).map((i) => {
    const u = -half + (2 * half * i) / steps;
    return [u, Math.sqrt(Math.max(0, r * r - u * u)) - (r - rise)];
  });
}
/** A wall panel u0..u1, y0..y1 with one arched hole in it, seen from the front or from behind. */
function pierced(out, slot, F, u0, u1, y0, y1, hole, d, color, back = false) {
  const dir = out3(F, back ? -1 : 1);
  const put = (...q) => face(out, slot, q.map(([u, y]) => F.P(u, y, d)), dir, color);
  const inner = hole.slice(1, -1);
  const [left, low] = hole[0],
    right = hole.at(-1)[0];
  if (left > u0 + 0.01) put([u0, y0], [left, y0], [left, y1], [u0, y1]);
  if (right < u1 - 0.01) put([right, y0], [u1, y0], [u1, y1], [right, y1]);
  if (low > y0 + 0.01) put([left, y0], [right, y0], [right, low], [left, low]);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    if (b - a > 1e-4) put([a, y], [b, Y], [b, y1], [a, y1]);
  }
}
/** The strip between two outlines of one arch: front at dA, back at dB (a reveal, or an archivolt). */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}
/** An outline filled in: glass, a door's darkness, a niche. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);
/** Points of an ellipse on a wall, turned so `pane` and `reveal` take it. */
const ring = (u, y, r, h, n) =>
  range(n).map((i) => [u - r * Math.cos((i / n) * 2 * Math.PI), y + h * Math.sin((i / n) * 2 * Math.PI)]);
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
/** Stairs climbing toward -d in front of a wall: `n` steps between two heights. */
function stairs(out, slot, F, a, b, y, Y, d0, d1, n, color) {
  for (const i of range(n)) {
    const lo = y + ((Y - y) * i) / n,
      hi = y + ((Y - y) * (i + 1)) / n,
      dA = d1 + ((d0 - d1) * i) / n,
      dB = d1 + ((d0 - d1) * (i + 1)) / n;
    flat(out, slot, F, a, b, i ? lo : lo - 1.2, hi, dA, color);
    quad4(out, slot, F.P(a, hi, dA), F.P(b, hi, dA), F.P(b, hi, dB), F.P(a, hi, dB), color);
    face(out, slot, [F.P(a, y - 1.2, dA), F.P(a, hi, dA), F.P(a, hi, dB), F.P(a, y - 1.2, dB)], [-F.along[0], 0, -F.along[1]], color);
    face(out, slot, [F.P(b, y - 1.2, dA), F.P(b, hi, dA), F.P(b, hi, dB), F.P(b, y - 1.2, dB)], [F.along[0], 0, F.along[1]], color);
  }
}

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  plain: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.92 },
  dome: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.9 },
  paving: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.92 },
};

const TAU = Math.PI * 2;
const BRICK = rgb('dfc095'),
  LIGHT = rgb('ead0a8'),
  PLINTH = rgb('ecd7b6'),
  ARCH = rgb('e4c79d'),
  MEAN = rgb('cba981'),
  SUNK = rgb('b1916a'),
  DEEP = rgb('8d7152'),
  SHADE = rgb('5f4a35'),
  DARK = rgb('2a211a'),
  WOOD = rgb('8a5a34'),
  DOMES = ['e4c99c', 'dcc094', 'ebd3a6', 'e1c893'].map(rgb),
  PAVE = rgb('dccbb8'),
  EDGE = rgb('c9b096');

const FOOT = 1.45,
  TOP = 7.7;
/** The wall's face: 5.2 m out at its foot, leaning in by a quarter meter. */
const wallAt = (y) => 5.2 - (0.25 * (y - FOOT)) / (TOP - FOOT);
const WALL = { ...facade([0, 5.2], [1, 0]), P: (u, y, d = 0) => [u, y, wallAt(y) + d] };
const front = (z) => facade([0, z], [1, 0]);

/** A checker of brick bundles standing proud of a wall, where `keep(u, y)` allows it. */
function weave(out, F, [u0, u1], [y0, y1], [w, h], d, detail, keep = () => true, color = BRICK) {
  const n = Math.max(1, Math.round((u1 - u0) / w)),
    m = Math.max(1, Math.round((y1 - y0) / h)),
    W = (u1 - u0) / n,
    H = (y1 - y0) / m;
  for (const j of range(m))
    for (const i of range(n)) {
      if ((i + j) % 2) continue;
      const u = u0 + (i + 0.5) * W,
        y = y0 + (j + 0.5) * H;
      if (!keep(u, y, W * 0.56, H / 2)) continue;
      const a = Math.max(u0, u - W * 0.58),
        b = Math.min(u1, u + W * 0.58);
      if (detail < 2) flat(out, 'brick', F, a, b, y - H * 0.47, y + H * 0.47, d, color);
      else stud(out, 'brick', F, a, b, y - H * 0.46, y + H * 0.46, 0, d, color, { bottom: detail > 2 });
    }
}

/** A brick ring: a low six-sided disc with a dark eye. */
function disc(out, F, u, y, r, d, detail) {
  if (detail < 2) return flat(out, 'plain', F, u - r * 0.8, u + r * 0.8, y - r * 0.8, y + r * 0.8, d, LIGHT);
  const p = ring(u, y, r, r, detail > 2 ? 6 : 4);
  pane(out, 'plain', F, p, d, LIGHT);
  p.push(p[0]);
  if (detail > 2) {
    reveal(out, 'plain', F, p, p, 0, d, BRICK);
    flat(out, 'plain', F, u - 0.032, u + 0.032, y - 0.032, y + 0.032, d + 0.012, SHADE);
  }
}

/** The doorway: two pointed arches one inside the other, columns, a wooden lattice door. */
function doorway(out, detail) {
  const n = pick(detail, 1, 3, 5, 8),
    A = [0, 1.37, 1, 3.8, 1.84],
    outer = arch(...A, n);
  if (detail < 1) {
    pane(out, 'plain', WALL, arch(0, 1.75, FOOT, 3.8, 2.2, 1), 0.12, LIGHT);
    pane(out, 'plain', WALL, arch(0, 1.2, FOOT, 3.8, 1.7, 1), 0.2, DEEP);
    return;
  }
  const B = [0, 0.78, 1, 3.85, 0.95],
    inner = arch(...B, n),
    F1 = front(4.45),
    F2 = front(4);
  // The wall round the arch, the arch's soffit and the back wall with the second arch.
  pierced(out, 'brick', WALL, -3.98, 3.98, FOOT, TOP, [[-1.37, FOOT], ...outer.slice(1, -1), [1.37, FOOT]], 0, detail > 1 ? SUNK : MEAN);
  for (const i of range(outer.length - 1)) {
    const [a, b] = [outer[i], outer[i + 1]].map(([u, y]) => [u, Math.max(1, y)]);
    quad4(out, 'brick', WALL.P(...a, 0), [a[0], a[1], 4.45], [b[0], b[1], 4.45], WALL.P(...b, 0), BRICK);
  }
  pierced(out, 'brick', F1, -1.5, 1.5, 1, 5.75, inner, 0, detail > 2 ? SUNK : BRICK);
  reveal(out, 'brick', F1, inner, inner, 0, -0.45, LIGHT);
  face(out, 'paving', [[-1.37, 1, 5.45], [1.37, 1, 5.45], [1.37, 1, 4], [-1.37, 1, 4]], UP, PLINTH);
  // Archivolts.
  const rim = (F, a, w, up, d, m = n) => {
    const p = arch(...a, m).slice(1, -1),
      q = arch(a[0], a[1] + w, a[2], a[3], a[4] + up, m).slice(1, -1);
    reveal(out, 'plain', F, q, p, d, d, ARCH);
    if (detail > 1) reveal(out, 'plain', F, q, q, 0, d, BRICK);
    if (detail > 1) reveal(out, 'plain', F, p, p, d, 0, BRICK);
  };
  rim(WALL, A, 0.36, 0.36, 0.09);
  rim(F1, B, 0.28, 0.42, 0.09);
  // Tympanum and door.
  pane(out, 'plain', F2, arch(0, 0.8, 3.7, 3.85, 0.97, n), 0, BRICK);
  flat(out, 'plain', F2, -0.78, 0.78, 1, 3.75, 0.02, DARK);
  if (detail === 1) {
    flat(out, 'plain', F2, -0.7, 0.7, 1.1, 2.9, 0.14, WOOD);
    return;
  }
  for (const s of [-1, 1]) stud(out, 'plain', F2, s < 0 ? -0.78 : 0.66, s < 0 ? -0.66 : 0.78, 1, 3.72, 0, 0.16, WOOD);
  stud(out, 'plain', F2, -0.78, 0.78, 3.6, 3.76, 0, 0.18, WOOD, { bottom: true });
  const rows = detail > 2 ? 11 : 5;
  for (const j of range(rows)) {
    const y = 1.1 + (j * 1.85) / rows,
      H = (1.85 / rows) * 0.52,
      k = detail > 2 ? 4 : 2;
    for (const i of range(k + (j % 2))) {
      const w = 1.32 / k,
        a = -0.66 + (i - (j % 2 ? 0.5 : 0)) * w,
        p = Math.max(-0.66, a + w * 0.12),
        q = Math.min(0.66, a + w * 0.88);
      flat(out, 'plain', F2, p, q, y, y + H, 0.08, WOOD);
    }
  }
  for (const y of [2.98, 3.24]) flat(out, 'plain', F2, -0.66, 0.66, y, y + 0.07, 0.09, WOOD);
  for (const i of range(3)) flat(out, 'plain', F2, -0.36 + i * 0.33, -0.3 + i * 0.33, 3, 3.62, 0.1, WOOD);
  // Engaged columns: outside at the wall, inside at the second arch.
  const m = detail > 2 ? 8 : 5;
  for (const s of [-1, 1]) {
    lathe(out, 'plain', [s * 1.57, 5.16], [[FOOT, 0.15, 0.15], [3.8, 0.14, 0.14]], m, LIGHT, { capTop: false });
    lathe(out, 'plain', [s * 0.93, 4.47], [[1, 0.13, 0.13], [3.85, 0.12, 0.12]], m, LIGHT, { capTop: false });
    if (detail > 2) {
      stud(out, 'plain', WALL, s * 1.57 - 0.19, s * 1.57 + 0.19, 3.72, 3.84, 0, 0.17, BRICK, { bottom: true });
      stud(out, 'plain', F1, s * 0.93 - 0.17, s * 0.93 + 0.17, 3.77, 3.88, 0, 0.17, BRICK, { bottom: true });
      weave(out, F1, s < 0 ? [-1.34, -1.08] : [1.08, 1.34], [1.35, 3.7], [0.26, 0.17], 0.05, detail);
    }
  }
  if (detail > 2) weave(out, F1, [-1.35, 1.35], [3.9, 5.7], [0.13, 0.12], 0.05, detail, (u, y) => {
    const o = y - 3.8,
      half = 1.37 * Math.sqrt(Math.max(0, 1 - (o / 1.92) ** 2)) - 0.04,
      near = 1.12 * Math.sqrt(Math.max(0, 1 - (o / 1.62) ** 2));
    return Math.abs(u) < half && Math.abs(u) > near;
  });
}

/** The frame round the arch: a border of rings, a field of brick points with two square panels. */
function frame(out, detail) {
  const F = WALL,
    S = (a, b, y, Y, d, color = BRICK, o = {}) => stud(out, 'plain', F, a, b, y, Y, 0, d, color, o);
  if (detail < 2) {
    for (const s of [-1, 1]) flat(out, 'plain', F, s < 0 ? -2.2 : 1.76, s < 0 ? -1.76 : 2.2, 3.8, 6.72, 0.1, LIGHT);
    flat(out, 'plain', F, -2.2, 2.2, 6.72, 7.15, 0.1, LIGHT);
    for (const s of [-1, 1]) flat(out, 'plain', F, s * 1.36 - 0.33, s * 1.36 + 0.33, 5.8, 6.43, 0.12, LIGHT);
    return;
  }
  for (const s of [-1, 1]) {
    S(s < 0 ? -2.26 : 2.18, s < 0 ? -2.18 : 2.26, 3.8, 7.16, 0.07);
    S(s < 0 ? -1.9 : 1.76, s < 0 ? -1.76 : 1.9, 3.8, 6.86, 0.08);
  }
  S(-2.26, 2.26, 7.13, 7.22, 0.07, BRICK, { bottom: true });
  S(-1.9, 1.9, 6.7, 6.84, 0.08, BRICK, { bottom: true });
  const r = detail > 2 ? 0.125 : 0.2,
    across = detail > 2 ? 17 : 10,
    up = detail > 2 ? 12 : 7;
  for (const i of range(across)) disc(out, F, -2.04 + (i * 4.08) / (across - 1), 6.985, r, 0.06, detail);
  for (const s of [-1, 1]) for (const j of range(up)) disc(out, F, s * 2.04, 3.93 + (j * 2.8) / (up - 1), r, 0.06, detail);
  // Square panels: border, a lozenge in a square, a boss.
  for (const s of [-1, 1]) {
    const c = s * 1.36,
      y = 6.11;
    S(c - 0.34, c + 0.34, y - 0.34, y + 0.34, 0.06, BRICK, { bottom: true });
    const lozenge = (e, d, color) => quad4(out, 'plain', F.P(c, y - e, d), F.P(c + e, y, d), F.P(c, y + e, d), F.P(c - e, y, d), color);
    if (detail > 2) {
      flat(out, 'plain', F, c - 0.27, c + 0.27, y - 0.27, y + 0.27, 0.072, DEEP);
      lozenge(0.26, 0.085, LIGHT);
      lozenge(0.19, 0.097, DEEP);
      flat(out, 'plain', F, c - 0.095, c + 0.095, y - 0.095, y + 0.095, 0.11, LIGHT);
    } else lozenge(0.25, 0.09, DEEP);
  }
  face(out, 'plain', [F.P(-0.34, 6.48, 0.1), F.P(0.34, 6.48, 0.1), F.P(0, 6.12, 0.1)], [0, 0, 1], LIGHT);
  if (detail < 3) return;
  // Points of brick in the field.
  const step = 0.145;
  for (const j of range(20))
    for (const i of range(25)) {
      const u = (i - 12 + (j % 2 ? 0.5 : 0)) * step,
        y = 3.9 + j * 0.14,
        o = y - 3.8;
      if (Math.abs(u) > 1.68 || Math.abs(u) < 1.8 * Math.sqrt(Math.max(0, 1 - (o / 2.36) ** 2))) continue;
      if (Math.abs(Math.abs(u) - 1.36) < 0.42 && Math.abs(y - 6.11) < 0.42) continue;
      if (Math.abs(u) < 0.36 && y > 6.05) continue;
      const t = F.P(u, y + 0.01, 0.08),
        q = [F.P(u, y - 0.062), F.P(u + 0.065, y), F.P(u, y + 0.062), F.P(u - 0.065, y)];
      for (const k of range(4)) tri(out, 'plain', q[k], q[(k + 1) % 4], t, LIGHT);
    }
}

/** One of the gallery's little arches. */
function cell(out, F, u, detail) {
  const [y, Y] = [7.97, 9.4],
    half = 0.47;
  const hole = arch(u, 0.19, y + 0.02, 8.78, 0.24, pick(detail, 1, 1, 2, 3));
  pierced(out, 'brick', F, u - half, u + half, y, Y, hole, 0, BRICK);
  reveal(out, 'plain', F, hole, hole, 0, -0.4, DEEP);
  flat(out, 'plain', F, u - 0.2, u + 0.2, y, 9.05, -0.4, SHADE);
  if (detail < 2) return;
  flat(out, 'plain', F, u - 0.17, u + 0.17, y + 0.02, 8.5, -0.36, DARK);
  // Raised frame; colonnettes and a small archivolt.
  for (const s of [-1, 1]) stud(out, 'plain', F, u + s * 0.4 - 0.035, u + s * 0.4 + 0.035, y, 9.32, 0, 0.07, LIGHT);
  stud(out, 'plain', F, u - 0.365, u + 0.365, 9.25, 9.32, 0, 0.07, LIGHT, { bottom: true, ends: false });
  if (detail < 3) return;
  const p = arch(u, 0.19, y, 8.78, 0.24, 3).slice(1, -1),
    q = arch(u, 0.31, y, 8.78, 0.36, 3).slice(1, -1);
  reveal(out, 'plain', F, q, p, 0.05, 0.05, LIGHT);
  reveal(out, 'plain', F, q, q, 0, 0.05, BRICK);
  for (const s of [-1, 1]) {
    lathe(out, 'plain', F.P(u + s * 0.255, 0, 0.01).filter((_, i) => i !== 1), [[y, 0.065, 0.065], [8.78, 0.06, 0.06]], 5, LIGHT, { capTop: true });
    stud(out, 'plain', F, u + s * 0.17 - 0.035, u + s * 0.17 + 0.035, 9.13, 9.2, 0, 0.07, LIGHT, { bottom: true });
  }
  for (const k of [8.25, 8.75]) stud(out, 'plain', F, u + 0.44, u + 0.5, k, k + 0.07, 0, 0.08, LIGHT, { bottom: true });
}

function side(out, detail) {
  if (detail < 1) {
    quad4(out, 'brick', WALL.P(-3.98, FOOT), WALL.P(3.98, FOOT), WALL.P(3.98, TOP), WALL.P(-3.98, TOP), MEAN);
    doorway(out, 0);
    for (const i of range(5)) flat(out, 'plain', front(5.12), -4 + i * 1.75, -3 + i * 1.75, 8.1, 9.15, 0.1, SHADE);
    return;
  }
  doorway(out, detail);
  // The slots beside the corner columns.
  for (const s of [-1, 1]) face(out, 'brick', [[s * 3.98, FOOT, 5.2], [s * 3.98, TOP, 4.95], [s * 3.98, TOP, 3.98], [s * 3.98, FOOT, 3.98]], [s, 0, 0], DEEP);
  frame(out, detail);
  const size = pick(detail, null, [0.82, 0.52], [0.51, 0.31], [0.273, 0.16]),
    d = pick(detail, 0, 0.12, 0.09, 0.06);
  for (const s of [-1, 1]) weave(out, WALL, s < 0 ? [-3.98, -1.8] : [1.8, 3.98], [1.5, 3.74], size, d, detail);
  for (const s of [-1, 1]) weave(out, WALL, s < 0 ? [-3.98, -2.3] : [2.3, 3.98], [3.86, 7.26], size, d, detail);
  weave(out, WALL, [-3.98, 3.98], [7.26, 7.26 + 0.42], [size[0], 0.21 * (detail < 3 ? 2 : 1)], d, detail);
  if (detail > 1) for (const s of [-1, 1]) stud(out, 'plain', WALL, s < 0 ? -3.98 : 2.26, s < 0 ? -2.26 : 3.98, 3.75, 3.85, 0, d, BRICK, { bottom: true });
  // The foot's course of brick points, broken by the doorway.
  const G = front(5.45);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-5.45, -1.4] : [1.4, 5.45];
    flat(out, 'brick', G, a, b, 1, FOOT, 0, PLINTH);
    face(out, 'brick', [[a, FOOT, 5.45], [b, FOOT, 5.45], [b, FOOT, 3.9], [a, FOOT, 3.9]], UP, PLINTH);
    face(out, 'brick', [[s * 1.4, 1, 5.45], [s * 1.4, FOOT, 5.45], [s * 1.4, FOOT, 5.1], [s * 1.4, 1, 5.1]], [-s, 0, 0], PLINTH);
    if (detail > 1) for (const j of range(2)) for (const i of range(detail > 2 ? 17 : 9)) {
      const n = detail > 2 ? 17 : 9,
        u = a + ((i + (j ? 0.75 : 0.3)) * (b - a)) / n,
        w = detail > 2 ? 0.04 : 0.07;
      flat(out, 'plain', G, u - w, u + w, 1.05 + j * 0.2, 1.19 + j * 0.2, 0.05, DEEP);
    }
  }
  const F = front(5.12);
  for (const i of range(10)) cell(out, F, -4.23 + i * 0.94, detail);
  if (detail > 1) {
    const n = detail > 2 ? 36 : 22;
    for (const i of range(n)) disc(out, front(5.14), -4.65 + (i * 9.3) / (n - 1), 9.64, detail > 2 ? 0.125 : 0.19, 0.05, detail);
  }
}

/** The thick corner column, leaning with the walls, its weave wrapped round it. */
function corner(out, detail) {
  const c = (y) => wallAt(y) - 0.46,
    P = (a, y, r) => [c(y) + r * Math.sin(a), y, c(y) + r * Math.cos(a)],
    n = pick(detail, 2, 4, 6, 10),
    A = (i) => -1.1 + (i * (Math.PI / 2 + 2.2)) / n,
    r = 0.6;
  for (const i of range(n)) quad4(out, 'brick', P(A(i), FOOT, r), P(A(i + 1), FOOT, r), P(A(i + 1), TOP, r), P(A(i), TOP, r), detail > 1 ? SUNK : MEAN);
  // The rounded corner of the gallery.
  const m = pick(detail, 1, 1, 2, 4),
    R = (i, y, e = 0) => [4.67 + (0.45 + e) * Math.sin((i * Math.PI) / 2 / m), y, 4.67 + (0.45 + e) * Math.cos((i * Math.PI) / 2 / m)];
  for (const i of range(m)) quad4(out, 'brick', R(i, 7.9), R(i + 1, 7.9), R(i + 1, 9.45), R(i, 9.45), BRICK);
  if (detail > 1)
    for (const i of range(m)) for (const j of range(detail > 2 ? 6 : 3)) {
      const k = detail > 2 ? 0.23 : 0.46,
        y = 8 + (j + (i % 2 ? 0.45 : 0)) * k;
      if (y + k * 0.5 < 9.36) quad4(out, 'plain', R(i + 0.25, y, 0.05), R(i + 0.75, y, 0.05), R(i + 0.75, y + k * 0.5, 0.05), R(i + 0.25, y + k * 0.5, 0.05), DEEP);
    }
  if (detail < 2) return;
  const rows = detail > 2 ? 39 : 20,
    H = (TOP - FOOT - 0.1) / rows,
    e = detail > 2 ? 0.065 : 0.09;
  for (const j of range(rows))
    for (const i of range(n)) {
      if ((i + j) % 2) continue;
      const [a, b] = [A(i + 0.5) - ((A(1) - A(0)) / 2) * 1.12, A(i + 0.5) + ((A(1) - A(0)) / 2) * 1.12],
        y = FOOT + 0.05 + j * H,
        Y = y + H * 0.93,
        Q = (t, h, k) => P(t, h, k ? r + e : r * 0.98);
      quad4(out, 'brick', Q(a, y, 1), Q(b, y, 1), Q(b, Y, 1), Q(a, Y, 1), BRICK);
      quad4(out, 'brick', Q(a, Y, 1), Q(b, Y, 1), Q(b, Y, 0), Q(a, Y, 0), LIGHT);
      quad4(out, 'brick', Q(a, y, 0), Q(a, y, 1), Q(a, Y, 1), Q(a, Y, 0), BRICK);
      quad4(out, 'brick', Q(b, y, 1), Q(b, y, 0), Q(b, Y, 0), Q(b, Y, 1), BRICK);
      if (detail > 2) quad4(out, 'brick', Q(a, y, 0), Q(b, y, 0), Q(b, y, 1), Q(a, y, 1), SUNK);
    }
}

/** Dome, the four small ones and the lantern. */
function domes(out, detail) {
  const n = pick(detail, 10, 14, 22, 36),
    m = pick(detail, 4, 5, 8, 12),
    [y0, H, R] = [9.65, 4.75, 4.45];
  // Rows crowd toward the crown, where the shell turns over.
  const row = (j) => Math.sin(((j / m) * Math.PI) / 2),
    half = (t) => (1 - t ** 2.4) ** (1 / 2.4),
    P = (a, t, e = 0) => [(half(t) * R + e) * Math.cos(a), y0 + t * H + e * 0.4, (half(t) * R + e) * Math.sin(a)];
  for (const j of range(m))
    for (const i of range(n)) {
      const shift = detail > 2 && j % 2 ? 0.5 : 0,
        [a, b] = [((i + shift) / n) * TAU, ((i + 1 + shift) / n) * TAU],
        [t, T] = [row(j), row(j + 1)],
        color = detail < 2 ? DOMES[0] : DOMES[(i * 7 + j * 5 + ((i * j) % 3)) % 4];
      if (j === m - 1) tri(out, 'dome', P(b, t), P(a, t), [0, y0 + H, 0], color);
      else if (shift || detail < 3) quad4(out, 'dome', P(b, t), P(a, t), P(a, T), P(b, T), color);
      else quad4(out, 'dome', P(b, t), P(a, t), P(a, T), P(b, T), color);
    }
  if (detail > 1)
    // Two rows of bricks left standing out of the shell.
    for (const [t, k] of [[0.66, 20], [0.9, 18]])
      for (const i of range(k)) {
        const a = ((i + 0.5) / k) * TAU,
          w = 0.12 / (half(t) * R),
          Q = (s, e, h) => {
            const p = P(a + s * w, t, 0);
            return [p[0] + e * Math.cos(a), p[1] + h, p[2] + e * Math.sin(a)];
          };
        const [p, q, r, s, u, v] = [Q(1, 0.24, 0.02), Q(-1, 0.24, 0.02), Q(-1, 0.24, 0.12), Q(1, 0.24, 0.12), Q(-1, -0.25, 0.12), Q(1, -0.25, 0.12)];
        quad4(out, 'dome', p, q, r, s, DOMES[2]);
        quad4(out, 'dome', s, r, u, v, DOMES[2]);
        quad4(out, 'dome', q, p, Q(1, -0.25, 0.02), Q(-1, -0.25, 0.02), SHADE);
        tri(out, 'dome', p, s, Q(1, -0.25, 0.02), BRICK);
        tri(out, 'dome', r, q, Q(-1, -0.25, 0.02), BRICK);
      }
  const k = pick(detail, 5, 7, 10, 16);
  for (const s of [-1, 1])
    for (const e of [-1, 1]) {
      const bulb = [[9.65, 0.66, 0.66], [10.55, 0.7, 0.7], [11.05, 0.55, 0.55], [11.32, 0.3, 0.3], [11.45, 0, 0]];
      lathe(out, 'dome', [s * 3.92, e * 3.92], detail < 1 ? [bulb[0], bulb[2], bulb[4]] : bulb, k, DOMES[1]);
      if (detail > 1) lathe(out, 'plain', [s * 3.92, e * 3.92], [[11.38, 0.05, 0.05], [11.5, 0.1, 0.1], [11.62, 0.02, 0.02]], 5, BRICK);
    }
  // The lantern on the crown.
  const top = y0 + H;
  if (detail < 2) {
    lathe(out, 'plain', [0, 0], [[top - 0.1, 0.26, 0.26], [top + 0.75, 0.24, 0.24], [top + 1.25, 0, 0]], pick(detail, 3, 5), BRICK);
    return;
  }
  lathe(out, 'plain', [0, 0], [[top - 0.15, 0.36, 0.36], [top + 0.05, 0.32, 0.32]], 8, BRICK);
  for (const i of range(6)) {
    const a = (i / 6) * TAU;
    lathe(out, 'plain', [0.24 * Math.cos(a), 0.24 * Math.sin(a)], [[top, 0.055, 0.055], [top + 0.62, 0.055, 0.055]], 4, BRICK, { capTop: false });
  }
  lathe(out, 'plain', [0, 0], [[top + 0.6, 0.3, 0.3], [top + 0.74, 0.36, 0.36], [top + 0.92, 0.28, 0.28], [top + 1.06, 0.1, 0.1], [top + 1.14, 0.05, 0.05], [top + 1.22, 0.1, 0.1], [top + 1.38, 0, 0]], detail > 2 ? 12 : 8, LIGHT, { capBottom: true });
}

function build(out, detail) {
  // The court's paving with a sloped edge, and the plinth.
  const C = 13.5;
  flat(out, 'paving', { P: (u, y) => [u, 0, -y] }, -C, C, -C, C, 0, PAVE);
  sweep(out, 'paving', rect(-C, -C, C, C), [[0.9, -0.75], [0, 0]], EDGE);
  if (detail > 1)
    for (const i of range(4)) {
      const o = placed(out, { turn: i * 90 });
      flat(o, 'paving', { P: (u, y) => [u, 0.05, -y] }, -C + 0.3, C - 0.6, -C + 0.3, -C + 0.6, 0, EDGE);
    }
  extrude(out, 'brick', rect(-5.45, -5.45, 5.45, 5.45), -1, detail < 1 ? FOOT : 1, PLINTH, { top: detail < 1 });
  for (const i of range(4)) {
    side(placed(out, { turn: i * 90 }), detail);
    corner(placed(out, { turn: i * 90 }), detail);
  }
  if (detail > 0) stairs(out, 'paving', facade([0, 0], [0, -1]), -0.95, 0.95, 0, 1, 5.4, 6.95, pick(detail, 2, 3, 5, 5), PLINTH);
  if (detail < 1) extrude(out, 'brick', rect(-4.3, -4.3, 4.3, 4.3), 1.4, 7.75, SUNK, { top: false });
  // Cornices over the wall and over the gallery run round the rounded corners.
  const n = pick(detail, 1, 1, 2, 4),
    path = [];
  for (const [x, z, a0] of [[1, 1, 0], [1, -1, 1], [-1, -1, 2], [-1, 1, 3]])
    for (const i of range(n + 1)) {
      const a = (a0 + i / n) * (Math.PI / 2);
      path.push([x * 4.67 + 0.45 * Math.sin(a), z * 4.67 + 0.45 * Math.cos(a)]);
    }
  const low = detail < 2 ? [[-0.35, 7.66], [0.12, 7.7], [0.12, 7.96], [0, 7.97]] : [[-0.36, 7.68], [0.02, 7.68], [0.09, 7.73], [0.09, 7.8], [0.02, 7.83], [0.02, 7.87], [0.11, 7.9], [0.11, 7.97], [0, 7.97]];
  const high = detail < 2 ? [[0, 9.4], [0.1, 9.45], [0.12, 10], [-0.36, 10], [-0.36, 9.65]] : [[0, 9.38], [0.09, 9.4], [0.09, 9.47], [0.02, 9.49], [0.02, 9.79], [0.1, 9.82], [0.14, 9.95], [0.1, 10], [-0.36, 10], [-0.36, 9.65]];
  if (detail < 1) {
    extrude(out, 'brick', rect(-5.2, -5.2, 5.2, 5.2), 7.7, 10, BRICK, { bottom: true, topSlot: 'dome', topColor: DOMES[1] });
  } else {
    sweep(out, 'plain', path, low, BRICK);
    sweep(out, 'plain', path, high, BRICK);
    cap(out, 'dome', offset(path, -0.36), 9.65, DOMES[1]);
  }
  domes(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['plain', 'dome', 'brick', 'paving'] });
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
