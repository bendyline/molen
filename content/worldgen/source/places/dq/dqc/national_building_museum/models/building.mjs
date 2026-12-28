/**
 * The National Building Museum in Washington, built as the Pension Building (Montgomery C. Meigs, 1882-1887): a red-brick palace of
 * three storeys, 122 by 61 m, modelled on the Palazzo Farnese, with 27 windows by 13 under pediments, a buff terracotta frieze of
 * soldiers running round it above the ground floor, and the walls and glazing of a vast covered court rising out of its roof.
 *
 * Frame (footprint.json): +X east, +Z south; the front looks south to F Street. The building is drawn about its centre (CX, CZ). Plan
 * and heights are read off the 2014 airborne laser survey, bays, storeys and ornament off photographs. One recipe draws four levels:
 * 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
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
/** A free-standing box; its underside only when it hangs over something. */
function block(out, slot, x0, z0, x1, z1, y, Y, color, { bottom = false, top = true, topSlot = slot, topColor = color } = {}) {
  const F = facade([x0, z1], [1, 0]);
  stud(out, slot, F, 0, x1 - x0, y, Y, z0 - z1, 0, color, { bottom, top: false });
  quad4(out, slot, [x1, y, z0], [x0, y, z0], [x0, Y, z0], [x1, Y, z0], color);
  if (top) quad4(out, topSlot, [x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0], topColor);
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
/** A hipped roof over a rectangle, closed below its eaves; `gables` leaves the short ends upright. */
function hipRoof(out, slot, x0, z0, x1, z1, y, Y, color, { over = 0.5, thick = 0.25, gables = false, endSlot = slot, endColor = color } = {}) {
  const [a, b, c, e] = [x0 - over, z0 - over, x1 + over, z1 + over];
  const long = c - a >= e - b,
    half = (long ? e - b : c - a) / 2,
    inset = gables ? 0 : half;
  const [mx, mz] = [(a + c) / 2, (b + e) / 2];
  const R = long ? [[a + inset, Y, mz], [c - inset, Y, mz]] : [[mx, Y, b + inset], [mx, Y, e - inset]];
  const [p, q, r, s] = [[a, y, b], [a, y, e], [c, y, e], [c, y, b]];
  if (thick > 0) sweep(out, slot, rect(a, b, c, e), [[0, y - thick], [0, y]], color);
  if (over > 0) quad4(out, slot, [a, y - thick, b], [c, y - thick, b], [c, y - thick, e], [a, y - thick, e], color);
  const put = (pts, dir, end = false) => face(out, end && gables ? endSlot : slot, pts, dir, end && gables ? endColor : color);
  const same = Math.hypot(R[0][0] - R[1][0], R[0][2] - R[1][2]) < 0.05;
  if (long) {
    put(same ? [q, r, R[0]] : [q, r, R[1], R[0]], [0, 1, 1]);
    put(same ? [p, s, R[0]] : [p, s, R[1], R[0]], [0, 1, -1]);
    put([p, q, R[0]], [-1, 0.2, 0], true);
    put([r, s, R[1]], [1, 0.2, 0], true);
  } else {
    put(same ? [p, q, R[0]] : [p, q, R[1], R[0]], [-1, 1, 0]);
    put(same ? [r, s, R[0]] : [s, r, R[1], R[0]], [1, 1, 0]);
    put([p, s, R[0]], [0, 0.2, -1], true);
    put([q, r, R[1]], [0, 0.2, 1], true);
  }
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
/** The four walls of a block round [x, z], each with u = 0 at its middle: south (+Z), east, north, west. */
const sides = (x, z, hx, hz = hx) => [facade([x, z + hz], [1, 0]), facade([x + hx, z], [0, -1]), facade([x, z - hz], [-1, 0]), facade([x - hx, z], [0, 1])];
/** A steep gable on a wall face: a field with raking bars, both sides closed, `t` thick. */
function gablet(out, F, u, half, y, Y, d, detail, { color, field = color, slot = 'trim', t = 0.25, w = 0.22 }) {
  const P = F.P,
    q = [[u - half, y], [u + half, y], [u, Y]];
  tri(out, slot, ...q.map(([a, h]) => P(a, h, d)), field);
  tri(out, slot, ...[q[1], q[0], q[2]].map(([a, h]) => P(a, h, d - t)), color);
  quad4(out, slot, P(u - half, y, d - t), P(u - half, y, d), P(u, Y, d), P(u, Y, d - t), color);
  quad4(out, slot, P(u + half, y, d), P(u + half, y, d - t), P(u, Y, d - t), P(u, Y, d), color);
  if (detail < 2) return;
  const k = (w * Math.hypot(half, Y - y)) / (Y - y),
    k2 = (w * Math.hypot(half, Y - y)) / half;
  for (const s of [-1, 1]) face(out, slot, [P(u + s * half, y, d + 0.1), P(u, Y, d + 0.1), P(u, Y - k2, d + 0.1), P(u + s * (half - k), y, d + 0.1)], out3(F), color);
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
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.85 },
  metal: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const BRICK = rgb('9f5140'),
  LIGHT = rgb('b06150'),
  SHADE = rgb('77392d'),
  UPPER = rgb('a85b49');
const BUFF = rgb('d3b78c'),
  BUFF2 = rgb('b99a6e'),
  CREAM = rgb('dcd6c2');
const ROOF = rgb('75817c'),
  LOW = rgb('7a5148'),
  GLASS = rgb('4d5a62'),
  DARK = rgb('2b2d2f');

const CX = 12.45,
  CZ = -7.2;
const [HX, HZ] = [61, 30.5];
const EAVE = 23.1;
const PITCH = 4.32,
  FIRST = 4.87;
const LONG = [0, ...range(13).flatMap((i) => [FIRST + i * PITCH, -FIRST - i * PITCH])];
const SHORT = [0, ...range(6).flatMap((i) => [FIRST + i * PITCH, -FIRST - i * PITCH])];
const [WX, WZ] = [50, 19.5]; // the court's walls above the roof
const [MX, MZ] = [21.7, 20]; // its tall middle part

/** A sash window in cream paint, 1.36 m wide, two panes by three. */
function sash(out, F, u, y, Y, detail, d = 0.06) {
  const h = 0.68;
  flat(out, 'glass', F, u - h, u + h, y, Y, detail > 1 ? d : 0.14, GLASS);
  if (detail < 2) return;
  if (detail === 2) return flat(out, 'trim', F, u - 0.07, u + 0.07, y, Y, 0.14, CREAM);
  for (const v of [-h + 0.06, 0, h - 0.06]) flat(out, 'trim', F, u + v - 0.06, u + v + 0.06, y, Y, d + 0.05, CREAM);
  for (const t of [0.02, 0.36, 0.68, 0.98]) flat(out, 'trim', F, u - h, u + h, y + (Y - y) * t - 0.05, y + (Y - y) * t + 0.05, d + 0.05, CREAM);
}

/** The brick frame of an upper window: pilasters, entablature and a pointed or curved pediment. */
function frame(out, F, u, sill, cap0, base, detail, round) {
  const P = F.P;
  if (detail < 3) {
    flat(out, 'brick', F, u - 1.7, u + 1.7, base, base + 0.28, 0.3, LIGHT);
    const top = round ? [P(u + 1.55, base + 0.28, 0.24), P(u + 0.85, base + 0.95, 0.24), P(u - 0.85, base + 0.95, 0.24), P(u - 1.55, base + 0.28, 0.24)] : [P(u + 1.7, base + 0.28, 0.24), P(u, base + 1.05, 0.24), P(u - 1.7, base + 0.28, 0.24)];
    face(out, 'brick', top, out3(F), LIGHT);
    for (const s of [-1, 1]) flat(out, 'brick', F, u + s * 1.04 - 0.17, u + s * 1.04 + 0.17, sill, cap0 + 0.3, 0.16, LIGHT);
    return;
  }
  for (const s of [-1, 1]) {
    const v = u + s * 1.04;
    stud(out, 'brick', F, v - 0.17, v + 0.17, sill, cap0, 0, 0.14, LIGHT, { top: false });
    stud(out, 'brick', F, v - 0.24, v + 0.24, cap0, cap0 + 0.32, 0, 0.24, LIGHT, { top: false, bottom: true });
    stud(out, 'brick', F, v - 0.26, v + 0.26, sill - 0.5, sill, 0, 0.2, SHADE, { bottom: true });
  }
  stud(out, 'brick', F, u - 1.28, u + 1.28, cap0 + 0.32, base, 0, 0.2, BRICK, { top: false, bottom: true });
  stud(out, 'brick', F, u - 1.72, u + 1.72, base, base + 0.2, 0, 0.48, LIGHT, { bottom: true });
  // Pediment: a sunk field between raking or bent bars.
  const line = round ? range(7).map((i) => {
    const t = -1 + i / 3;
    return [u + t * 1.66, base + 0.2 + 0.86 * (1 - t * t)];
  }) : [[u - 1.72, base + 0.2], [u, base + 1.05], [u + 1.72, base + 0.2]];
  const low = line.map(([v, y], i) => [u + (v - u) * 0.8, i === 0 || i === line.length - 1 ? base + 0.2 : y - 0.2]);
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]],
      [c, e] = [low[i], low[i + 1]];
    face(out, 'brick', [P(...a, 0.44), P(...b, 0.44), P(...e, 0.44), P(...c, 0.44)], out3(F), LIGHT);
    face(out, 'brick', [P(...a, 0), P(...b, 0), P(...b, 0.44), P(...a, 0.44)], UP, LIGHT);
  }
  face(out, 'brick', low.map(([v, y]) => P(v, y, 0.12)).reverse(), out3(F), SHADE);
}

/** One of the four fronts: `list` gives the window axes, `half` its half length. */
function front(out, F, list, half, detail) {
  const P = F.P;
  if (detail === 0) {
    for (const [y, Y] of [[1.5, 4.4], [7.8, 10.4], [14.9, 17.6]]) flat(out, 'glass', F, -half + 4, half - 4, y, Y, 0.14, SHADE);
    return flat(out, 'trim', F, -half, half, 6, 7.1, 0.18, BUFF);
  }
  list.forEach((u, i) => {
    if (detail === 1) {
      if (i) flat(out, 'glass', F, u - 0.9, u + 0.9, 1.5, 4.5, 0.14, GLASS);
      flat(out, 'glass', F, u - 0.9, u + 0.9, 7.8, 10.6, 0.14, GLASS);
      return flat(out, 'glass', F, u - 0.9, u + 0.9, 14.9, 17.6, 0.14, GLASS);
    }
    sash(out, F, u, 7.7, 10.4, detail);
    sash(out, F, u, 14.9, 17.6, detail);
    // Pediments of the first floor alternate, curved over the door; those above are all pointed.
    frame(out, F, u, 7.6, 10.75, 11.4, detail, i === 0 || Math.floor((i - 1) / 2) % 2 === 1);
    frame(out, F, u, 14.85, 18.05, 18.95, detail, false);
    if (!i) return;
    sash(out, F, u, 1.5, 4.45, detail);
    if (detail < 3) return flat(out, 'brick', F, u - 1.45, u + 1.45, 5.25, 5.6, 0.3, LIGHT);
    for (const s of [-1, 1]) {
      const v = u + s * 1.04;
      stud(out, 'brick', F, v - 0.17, v + 0.17, 1.4, 4.75, 0, 0.14, LIGHT, { top: false });
      stud(out, 'brick', F, v - 0.2, v + 0.2, 4.75, 5.25, 0, 0.4, LIGHT, { top: false, bottom: true });
    }
    stud(out, 'brick', F, u - 1.45, u + 1.45, 5.25, 5.55, 0, 0.5, LIGHT, { bottom: true });
  });
  if (detail === 1) {
    flat(out, 'glass', F, -1.6, 1.6, 0, 4.8, 0.14, DARK);
    return;
  }
  // Doorway: an arch in a shallow frontispiece, spandrels of buff terracotta.
  const n = detail > 2 ? 12 : 5;
  const hole = arch(0, 1.68, 0, 3.3, 1.68, n);
  pierced(out, 'trim', F, -2.05, 2.05, -1.5, 5.45, hole, 0.75, BUFF);
  reveal(out, 'brick', F, hole, hole, 0.75, 0.4, SHADE);
  pane(out, 'glass', F, hole, 0.4, DARK);
  reveal(out, 'brick', F, arch(0, 2.02, 0, 3.3, 2.02, n), hole, 0.87, 0.87, LIGHT);
  for (const s of [-1, 1]) {
    stud(out, 'brick', F, s * 2.62 - 0.57, s * 2.62 + 0.57, -1.5, 5.05, 0, 0.95, BRICK, { top: false });
    stud(out, 'brick', F, s * 2.62 - 0.68, s * 2.62 + 0.68, 5.05, 5.45, 0, 1.12, LIGHT, { bottom: true, top: false });
  }
  stud(out, 'trim', F, -3.2, 3.2, 5.45, 6, 0, 1.05, BUFF, { bottom: true });
  stud(out, 'trim', F, -3.15, 3.15, 6, 7.1, 0, 0.95, BUFF, { top: false });
  stud(out, 'brick', F, -3.3, 3.3, 7.1, 7.6, 0, 1.3, LIGHT, { bottom: true });
  stairs(out, 'trim', F, -2.6, 2.6, 0, 0.32, 0.95, 1.75, 2, BUFF2);
  if (detail > 2) {
    stud(out, 'trim', F, -0.28, 0.28, 4.75, 5.45, 0.75, 1.15, BUFF, { bottom: true });
    for (const v of [-0.55, 0.55]) flat(out, 'brick', F, v - 0.06, v + 0.06, 0.3, 4.6, 0.47, SHADE);
    flat(out, 'brick', F, -1.65, 1.65, 3.05, 3.2, 0.47, SHADE);
    // The frieze: marching soldiers, riders and wagons as low blocks.
    const k = Math.round((half * 2) / 0.85);
    for (const i of range(k)) {
      const u = -half + 0.45 + (i * (half * 2 - 0.9)) / (k - 1),
        d = Math.abs(u) < 3.1 ? 0.95 : 0.12;
      const kind = (i * 7 + ((i / 9) | 0) * 3) % 5,
        h = [0.86, 0.8, 0.9, 0.62, 0.84][kind],
        w = [0.13, 0.12, 0.14, 0.34, 0.16][kind];
      face(out, 'trim', [P(u - w, 6.08, d + 0.07), P(u + w, 6.08, d + 0.07), P(u + w * 0.6, 6.08 + h, d + 0.07), P(u - w * 0.6, 6.08 + h, d + 0.07)], out3(F), kind % 2 ? BUFF2 : rgb('dfc69e'));
    }
    // Rosettes and the row of brackets under the eaves.
    const m = Math.round((half * 2) / 1.1);
    for (const i of range(m)) {
      const u = -half + ((i + 0.5) * half * 2) / m;
      flat(out, 'brick', F, u - 0.2, u + 0.2, 21.15, 21.65, 0.14, SHADE);
      stud(out, 'brick', F, u - 0.15, u + 0.15, 22, 22.45, 0.3, 0.85, LIGHT, { bottom: true, top: false });
    }
  } else {
    flat(out, 'trim', F, -half, half, 6.3, 6.8, 0.26, BUFF2);
    const m = Math.round((half * 2) / 2.2);
    for (const i of range(m)) flat(out, 'brick', F, -half + ((i + 0.5) * half * 2) / m - 0.35, -half + ((i + 0.5) * half * 2) / m + 0.35, 21.1, 21.7, 0.24, SHADE);
  }
}

/** A row of arched windows with brick archivolts; with `grid`, cream glazing bars. */
function archRow(out, F, axes, half, low, spring, ringOut, detail, { slot = 'brick', color = LIGHT, grid = 0, glass = GLASS } = {}) {
  for (const [i, u] of axes.entries()) {
    const top = Array.isArray(spring) ? spring[i] : spring;
    if (detail < 2) {
      flat(out, 'glass', F, u - half, u + half, low, top + half * 0.75, 0.14, glass);
      continue;
    }
    const n = detail > 2 ? (half > 1.2 ? 10 : 6) : half > 1.2 ? 5 : 3;
    const hole = arch(u, half, low, top, half, n);
    pane(out, 'glass', F, hole, 0.08, glass);
    const [a, b] = [arch(u, ringOut, top, top, ringOut, n), arch(u, half, top, top, half, n)];
    reveal(out, slot, F, a, b, 0.22, 0.22, color);
    if (detail > 2) {
      reveal(out, slot, F, a, a, 0, 0.22, color);
      reveal(out, slot, F, b, b, 0.22, 0.05, SHADE);
    }
    if (!grid) continue;
    const rows = detail > 2 ? grid : Math.min(grid, 3);
    for (const k of range(rows)) flat(out, 'trim', F, u - half, u + half, low + ((top - low) * (k + (rows > 3 ? 1 : 1))) / rows - 0.05, low + ((top - low) * (k + 1)) / rows + 0.05, 0.15, CREAM);
    const cols = half > 1.2 ? (detail > 2 ? [-0.97, -0.5, 0, 0.5, 0.97] : [-0.5, 0.5]) : detail > 2 ? [-0.95, 0, 0.95] : [0];
    for (const v of cols) flat(out, 'trim', F, u + v * half - 0.05, u + v * half + 0.05, low, top + (Math.abs(v) < 0.9 ? half * Math.sqrt(1 - v * v) * 0.95 : 0), 0.15, CREAM);
    if (half > 1.2 && detail > 2) reveal(out, 'trim', F, arch(u, half * 0.58, top, top, half * 0.58, 8), arch(u, half * 0.5, top, top, half * 0.5, 8), 0.16, 0.16, CREAM);
  }
}

/** A corbel table: a string, a row of small hanging blocks. */
function corbels(out, F, a, b, y, Y, detail, d = 0) {
  if (detail < 2) return;
  const G = { ...F, P: (u, v, e = 0) => F.P(u, v, e + d) };
  stud(out, 'brick', G, a, b, Y - 0.25, Y, 0, 0.35, LIGHT, { bottom: true, ends: false });
  const m = Math.round((b - a) / (detail > 2 ? 0.8 : 2));
  for (const i of range(m)) {
    const u = a + ((i + 0.5) * (b - a)) / m,
      w = ((b - a) / m) * 0.26;
    flat(out, 'brick', G, u - w, u + w, y, Y - 0.25, detail > 2 ? 0.1 : 0.16, SHADE);
  }
}

/** The covered court rising out of the roof: two lower wings with a glazed monitor and the tall gabled middle. */
function court(out, detail) {
  const P2 = [[-WZ - 0.5, 29.05], [-5.6, 34.6], [0, 36.6], [5.6, 34.6], [WZ + 0.5, 29.05]];
  const base = 23.9;
  for (const s of [-1, 1]) {
    // Long walls, end gable, roof.
    for (const z of [-1, 1]) {
      const F = facade([0, z * WZ], [z, 0]);
      const [a, b] = [s * MX, s * WX].map((x) => x * z).sort((p, q) => p - q);
      flat(out, 'brick', F, a, b, base, 28.95, 0, UPPER);
      const n = 10,
        step = (b - a) / n;
      archRow(out, F, range(n).map((i) => a + (i + 0.5) * step), 0.78, 24.7, 26.1, 1.08, detail, { grid: 2 });
      corbels(out, F, a, b, 27.7, 28.7, detail);
      if (detail > 2) for (const i of range(n + 1)) stud(out, 'brick', F, a + i * step - 0.16, a + i * step + 0.16, 24.4, 26.2, 0, 0.16, LIGHT, { top: true });
      face(out, 'metal', [[s * MX, 29.05, z * (WZ + 0.5)], [s * (WX + 0.4), 29.05, z * (WZ + 0.5)], [s * (WX + 0.4), 36.6, 0], [s * MX, 36.6, 0]], [0, 1, z], ROOF);
      face(out, 'metal', [[s * MX, 28.85, z * (WZ + 0.5)], [s * (WX + 0.4), 28.85, z * (WZ + 0.5)], [s * (WX + 0.4), 29.05, z * (WZ + 0.5)], [s * MX, 29.05, z * (WZ + 0.5)]], [0, 0, z], ROOF);
      if (detail > 1) face(out, 'brick', [[s * MX, 28.85, z * WZ], [s * (WX + 0.4), 28.85, z * WZ], [s * (WX + 0.4), 28.85, z * (WZ + 0.5)], [s * MX, 28.85, z * (WZ + 0.5)]], DOWN, SHADE);
      if (detail > 1) for (const i of range(detail > 2 ? 14 : 7)) {
        const x = s * (MX + ((i + 0.5) * (WX - MX)) / (detail > 2 ? 14 : 7));
        strut(out, 'metal', [x, 29.05, z * (WZ + 0.5)], [x, 34.5, z * 5.8], detail > 2 ? 0.09 : 0.14, ROOF);
      }
    }
    const E = facade([s * WX, 0], [0, -s]);
    face(out, 'brick', [E.P(-WZ, base), E.P(WZ, base), E.P(WZ, 28.95), E.P(0, 36.5), E.P(-WZ, 28.95)], [s, 0, 0], UPPER);
    archRow(out, E, range(14).map((i) => -WZ + ((i + 0.5) * WZ * 2) / 14), 0.78, 24.7, 26.1, 1.08, detail, { grid: 2 });
    corbels(out, E, -WZ, WZ, 27.7, 28.7, detail);
    archRow(out, E, [-7.8, -5.2, -2.6, 0, 2.6, 5.2, 7.8], 0.8, 29.3, [30.2, 31.2, 32.2, 33.2, 32.2, 31.2, 30.2], 1.1, detail, { grid: 2 });
    if (detail > 1) for (const k of [-1, 1]) {
      const bar = [E.P(k * (WZ + 0.5), 29.05, 0.4), E.P(0, 36.6, 0.4), E.P(0, 36.1, 0.4), E.P(k * (WZ + 0.5), 28.55, 0.4)];
      face(out, 'brick', bar, [s, 0, 0], LIGHT);
      face(out, 'brick', [bar[3], bar[2], E.P(0, 36.1, 0), E.P(k * (WZ + 0.5), 28.55, 0)], DOWN, SHADE);
    }
    // Monitor: white posts and glass under a low metal gable.
    const [x0, x1] = [s * MX, s * 44.6];
    for (const z of [-1, 1]) {
      const F = facade([0, z * 5.4], [z, 0]);
      const [a, b] = [x0 * z, x1 * z].sort((p, q) => p - q);
      flat(out, 'trim', F, a, b, 34.5, 37.25, 0, CREAM);
      const n = 5,
        w = (b - a) / n;
      for (const i of range(n)) {
        flat(out, 'glass', F, a + i * w + 0.45, a + (i + 1) * w - 0.45, 35.15, 36.85, detail > 1 ? 0.06 : 0.14, GLASS);
        if (detail < 3) continue;
        for (const k of [1, 2, 3]) flat(out, 'trim', F, a + i * w + 0.45, a + (i + 1) * w - 0.45, 35.15 + k * 0.42 - 0.03, 35.15 + k * 0.42 + 0.03, 0.11, CREAM);
        for (const k of range(5)) flat(out, 'trim', F, a + i * w + 0.45 + ((k + 1) * (w - 0.9)) / 6 - 0.03, a + i * w + 0.45 + ((k + 1) * (w - 0.9)) / 6 + 0.03, 35.15, 36.85, 0.11, CREAM);
      }
      face(out, 'metal', [[x0, 37.3, z * 5.9], [x1 + s * 0.4, 37.3, z * 5.9], [x1 + s * 0.4, 39.45, 0], [x0, 39.45, 0]], [0, 1, z], ROOF);
      face(out, 'metal', [[x0, 37.1, z * 5.9], [x1 + s * 0.4, 37.1, z * 5.9], [x1 + s * 0.4, 37.3, z * 5.9], [x0, 37.3, z * 5.9]], [0, 0, z], ROOF);
      if (detail > 1) face(out, 'trim', [[x0, 37.12, z * 5.4], [x1 + s * 0.4, 37.12, z * 5.4], [x1 + s * 0.4, 37.12, z * 5.9], [x0, 37.12, z * 5.9]], DOWN, CREAM);
    }
    face(out, 'trim', [[x1, 34.5, -5.4], [x1, 34.5, 5.4], [x1, 37.25, 5.4], [x1, 39.35, 0], [x1, 37.25, -5.4]], [s, 0, 0], CREAM);
  }
  // The middle: big arches, the gable with its stepped row of lights.
  const O = 0.65,
    EY = 37.35,
    TOP = 46.15;
  for (const z of [-1, 1]) {
    const F = facade([0, z * MZ], [z, 0]);
    flat(out, 'brick', F, -MX, MX, base, 37.2, 0, UPPER);
    tri(out, 'brick', F.P(-MX, 37.2), F.P(MX, 37.2), F.P(0, 37.2 + ((TOP - EY) * MX) / (MX + O)), UPPER);
    archRow(out, F, range(15).map((i) => (i - 7) * 2.82), 0.82, 24.7, 26.1, 1.14, detail, { grid: 2 });
    corbels(out, F, -MX, MX, 26.9, 27.6, detail);
    archRow(out, F, range(7).map((i) => (i - 3) * 5.27), 1.85, 27.75, 32.55, 2.5, detail, { grid: 5 });
    archRow(out, F, range(11).map((i) => (i - 5) * 2.63), 0.78, 37.85, range(11).map((i) => 43.3 - Math.abs(i - 5) * 1.06), 1.1, detail, { grid: 3 });
    corbels(out, F, -MX, MX, 36, 37.1, detail);
    if (detail > 1) {
      stud(out, 'brick', F, -MX, MX, 37.1, 37.55, 0, 0.6, LIGHT, { bottom: true });
      for (const i of range(8)) {
        const [a, b] = [i ? (i - 4) * 5.27 + 1.85 + 0.02 : -MX, i < 7 ? (i - 3) * 5.27 - 1.87 : MX];
        flat(out, 'brick', F, a, b, 32.4, 32.75, 0.16, SHADE);
      }
      for (const s of [-1, 1]) {
        const e = [F.P(s * (MX + O), EY, O), F.P(0, TOP, O), F.P(0, TOP - 0.65, O), F.P(s * (MX + O - 1.65), EY, O)];
        face(out, 'brick', e, out3(F), LIGHT);
        face(out, 'brick', [e[3], e[2], F.P(0, TOP - 0.65, 0), F.P(s * (MX + O - 1.65), EY, 0)], DOWN, SHADE);
      }
    }
  }
  for (const s of [-1, 1]) {
    const F = facade([s * MX, 0], [0, -s]);
    flat(out, 'brick', F, -MZ, MZ, base, 37.2, 0, UPPER);
    corbels(out, F, -MZ, MZ, 36, 37.1, detail);
    if (detail) archRow(out, F, [-16.6, -12.3, 12.3, 16.6], 1.1, 33.4, 34.4, 1.5, Math.min(detail, 2), { grid: 2 });
    face(out, 'metal', [[s * (MX + O), EY, -MZ - O], [s * (MX + O), EY, MZ + O], [0, TOP, MZ + O], [0, TOP, -MZ - O]], [s, 1, 0], ROOF);
    face(out, 'metal', [[s * (MX + O), EY - 0.3, -MZ - O], [s * (MX + O), EY - 0.3, MZ + O], [s * (MX + O), EY, MZ + O], [s * (MX + O), EY, -MZ - O]], [s, 0, 0], ROOF);
    if (detail > 1) {
      face(out, 'brick', [[s * MX, EY - 0.3, -MZ - O], [s * MX, EY - 0.3, MZ + O], [s * (MX + O), EY - 0.3, MZ + O], [s * (MX + O), EY - 0.3, -MZ - O]], DOWN, SHADE);
      for (const i of range(detail > 2 ? 20 : 10)) {
        const z = -MZ + ((i + 0.5) * MZ * 2) / (detail > 2 ? 20 : 10);
        strut(out, 'metal', [s * (MX + O), EY, z], [0, TOP, z], detail > 2 ? 0.09 : 0.14, ROOF);
      }
    }
  }
  if (detail > 1) strut(out, 'metal', [0, TOP, -MZ - O], [0, TOP, MZ + O], 0.3, ROOF);
}

/** The west chimney and its broken-off twin on the east corner, both on the front wall of the court. */
function chimneys(out, detail) {
  const box = (x0, x1, y, Y, c, d = 0) => block(out, 'brick', x0 - d, WZ - 2.6 - d, x1 + d, WZ + 0.9 + d, y, Y, c, { bottom: d > 0 });
  box(-WX - 0.2, -WX + 3, 23.8, 29.4, UPPER);
  box(-WX - 0.1, -WX + 2.8, 29.4, 37.2, UPPER);
  box(WX - 3, WX + 0.2, 23.8, 30.4, UPPER);
  if (detail < 2) return;
  box(-WX - 0.2, -WX + 3, 29, 29.6, LIGHT, 0.25);
  box(-WX - 0.1, -WX + 2.8, 36.1, 36.5, LIGHT, 0.2);
  box(-WX - 0.1, -WX + 2.8, 36.9, 37.7, LIGHT, 0.35);
  box(WX - 3, WX + 0.2, 28.9, 29.4, LIGHT, 0.25);
  const F = facade([0, WZ + 0.9], [1, 0]);
  gablet(out, F, WX - 1.4, 1.9, 30.4, 31.3, 0, detail, { color: LIGHT, field: UPPER, slot: 'brick', t: 3.4 });
  if (detail > 2) {
    reveal(out, 'brick', F, arch(-WX + 1.35, 0.95, 30, 34.3, 0.95, 6), arch(-WX + 1.35, 0.7, 30, 34.3, 0.7, 6), 0.14, 0.14, LIGHT);
    pane(out, 'brick', F, arch(-WX + 1.35, 0.7, 30, 34.3, 0.7, 6), 0.07, SHADE);
  }
}

/** A low red dormer standing on the outer roof. */
function hatch(out, x, z, detail) {
  const y = 23.4;
  block(out, 'brick', x - 1.15, z - 0.95, x + 1.15, z + 0.95, y, 25.1, LOW, { top: detail < 2 });
  if (detail < 2) return;
  hipRoof(out, 'brick', x - 1.15, z - 0.95, x + 1.15, z + 0.95, 25.1, 25.7, LOW, { over: 0.25, thick: 0.12 });
  for (const F of sides(x, z, 1.15, 0.95)) for (const s of [-1, 1]) flat(out, 'glass', F, s * 0.48 - 0.38, s * 0.48 + 0.38, 24.05, 24.95, detail > 2 ? 0.06 : 0.12, DARK);
}

function building(out, detail) {
  const S = (d, y, c = BRICK) => [d, y, c, 'brick'];
  const outline = rect(-HX, -HZ, HX, HZ);
  const profile =
    detail > 1
      ? [S(0.35, -1.5, SHADE), S(0.35, 0.5, SHADE), S(0.15, 0.65, LIGHT), S(0.15, 1.05, BRICK), S(0.25, 1.1, LIGHT), S(0.25, 1.35, LIGHT), S(0, 1.4), S(0, 5.65), S(0.25, 5.75, LIGHT), S(0.25, 6, LIGHT), S(0.1, 6.02, LIGHT), [0.1, 7.1, BUFF, 'trim'], S(0.3, 7.12, SHADE), S(0.6, 7.45, LIGHT), S(0.6, 7.6, LIGHT), S(0, 7.65, LIGHT), S(0, 13.3), S(0.22, 13.35, SHADE), S(0.22, 13.85, LIGHT), S(0, 13.95, LIGHT), S(0, 14.5), S(0.14, 14.55, SHADE), S(0.14, 14.85, LIGHT), S(0, 14.9, LIGHT), S(0, 20.9), S(0.1, 21, LIGHT), S(0.1, 21.8, LIGHT), S(0.3, 21.95, SHADE), S(0.3, 22.45, SHADE), S(0.95, 22.5, SHADE), S(1, 23.1, LIGHT)]
      : [S(0, -1.5), S(0, 6), [0.12, 6.02, BUFF, 'trim'], [0.12, 7.1, BUFF, 'trim'], S(0, 7.15), S(0, 21.8), S(1, 22.5, SHADE), S(1, 23.1, LIGHT)];
  sweep(out, 'brick', outline, detail ? profile : [S(0, -1.5), S(0, 22), S(0.9, 22.4, SHADE), S(0.9, 23.1, LIGHT)], BRICK);
  // Outer roof, rising a little to the court's walls.
  const [a, b] = [rect(-HX - 1, -HZ - 1, HX + 1, HZ + 1), rect(-WX + 0.2, -WZ + 0.2, WX - 0.2, WZ - 0.2)];
  for (const i of range(4)) {
    const j = (i + 1) % 4;
    quad4(out, 'metal', [a[i][0], 23.1, a[i][1]], [a[j][0], 23.1, a[j][1]], [b[j][0], 24.45, b[j][1]], [b[i][0], 24.45, b[i][1]], LOW);
  }
  for (const [F, list, half] of [[facade([0, HZ], [1, 0]), LONG, HX], [facade([0, -HZ], [-1, 0]), LONG, HX], [facade([HX, 0], [0, -1]), SHORT, HZ], [facade([-HX, 0], [0, 1]), SHORT, HZ]]) front(out, F, list, half, detail);
  court(out, detail);
  chimneys(out, detail);
  if (detail === 0) return;
  for (const x of [-50.3, -41.6, -33, -24.4, -15.8, 0, 7, 15.8, 24.4, 33, 41.6, 50.3]) for (const z of [-25.2, 25.2]) hatch(out, x, z, detail);
  for (const z of [-15.6, -7.4, 0, 3.6, 7.4, 15.4]) for (const x of [-55.6, 55.6]) hatch(out, x, z, detail);
}

const build = (out, detail) => building(placed(out, { x: CX, z: CZ }), detail);
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['brick', 'trim', 'metal', 'glass'] });
export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
