/**
 * Mar-a-Lago in Palm Beach (1924-1927), Marjorie Merriweather Post's estate between the ocean and Lake Worth: rose stucco ranges under
 * old clay tiles, the square block with the arched stone door and the belvedere tower rising out of its roof, the entrance under
 * its low gable, the chimney gable at the south, the half-round cloister with its loggia over the patio, the round ballroom bay,
 * the pavilions toward the lake and the pool.
 *
 * Frame (footprint.json): +X east (the ocean front), +Z south, the origin just north-west of the patio; Y 0 is the lawn on the lake
 * side, 1.7 m over the sea. The ground rises to Y 2.6 along the ocean front and the patio stands at Y 3.1. Outlines off the public
 * orthophotos and the map, every roof height off the 2019 airborne laser survey, openings off photographs. One recipe draws four
 * levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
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
/**
 * A window on a wall. `head`: flat, round, bow (segmental). `hood`: none, gable, bow, slab. Glass sits just
 * proud of the wall; from the street level up it gets a frame, a sill, bars.
 */
function win(out, F, u, low, width, height, detail, o = {}) {
  const { head = 'flat', frame = 0.24, color, glass, bar = color, bars = [1, 2], hood = 'none', slot = 'trim', sill = true, d = 0, depth = 0.16, glassSlot = 'glass', shadow = color } = o;
  const half = width / 2,
    rise = head === 'round' ? half : head === 'bow' ? half * 0.35 : 0;
  const spring = low + height - rise;
  if (detail < 2) return flat(out, glassSlot, F, u - half, u + half, low, low + height - rise * 0.4, d + 0.12, glass);
  const n = detail > 2 ? 5 : 2;
  const line = (e) =>
    head === 'flat'
      ? [[u - half - e, low], [u - half - e, spring + e], [u + half + e, spring + e], [u + half + e, low]]
      : arch(u, half + e, low, spring, head === 'round' ? half + e : rise + e, n);
  const inner = line(0),
    outer = line(frame);
  pane(out, glassSlot, F, inner, d + 0.05, glass);
  if (frame > 0) {
    reveal(out, slot, F, outer, inner, d + depth, d + depth, color);
    if (detail > 2) {
      reveal(out, slot, F, outer, outer, d, d + depth, color);
      reveal(out, slot, F, inner, inner, d + depth, d + 0.05, shadow);
    }
  }
  const w = half + frame + 0.12,
    top = low + height + frame;
  if (hood === 'slab') stud(out, slot, F, u - w - 0.1, u + w + 0.1, top + 0.15, top + 0.4, d, d + depth + 0.25, color, { bottom: detail > 2 });
  if (hood === 'gable') {
    const h = w * 0.42;
    stud(out, slot, F, u - w - 0.15, u + w + 0.15, top + 0.1, top + 0.3, d, d + depth + 0.25, color, { bottom: detail > 2, top: false });
    tri(out, slot, F.P(u - w - 0.15, top + 0.3, d + depth + 0.25), F.P(u + w + 0.15, top + 0.3, d + depth + 0.25), F.P(u, top + 0.3 + h, d + depth + 0.25), color);
    if (detail > 2)
      for (const s of [-1, 1])
        face(out, slot, [F.P(u + s * (w + 0.15), top + 0.3, d), F.P(u + s * (w + 0.15), top + 0.3, d + depth + 0.25), F.P(u, top + 0.3 + h, d + depth + 0.25), F.P(u, top + 0.3 + h, d)], UP, color);
  }
  if (hood === 'bow') {
    const b = [[u - w - 0.15, top + 0.1], ...bowed(w + 0.15, w * 0.4, detail > 2 ? 6 : 3).map(([a, y]) => [u + a, top + 0.3 + y]), [u + w + 0.15, top + 0.1]];
    pane(out, slot, F, b, d + depth + 0.2, color);
    if (detail > 2) reveal(out, slot, F, b, b, d, d + depth + 0.2, color);
  }
  if (detail < 3) return;
  if (sill) stud(out, slot, F, u - half - frame - 0.1, u + half + frame + 0.1, low - 0.24, low, d, d + depth + 0.12, color, { bottom: true });
  const [v, h] = bars;
  for (const i of range(v)) {
    const x = u - half + (width * (i + 1)) / (v + 1);
    flat(out, glassSlot, F, x - 0.05, x + 0.05, low, spring + (rise ? rise * 0.8 * (1 - Math.abs(x - u) / half) : 0), d + 0.1, bar);
  }
  for (const i of range(h)) {
    const y = low + ((spring - low) * (i + 1)) / (rise ? h : h + 1);
    flat(out, glassSlot, F, u - half, u + half, y - 0.05, y + 0.05, d + 0.11, bar);
  }
}
/** A balustrade along a path: rails and piers round dark gaps with balusters in them. */
function balustrade(out, path, y, h, detail, { closed = false, color, dark, thick = 0.4, slot = 'trim', step = 0.45, every = 9 } = {}) {
  sweep(out, slot, path, [[0, y], [0, y + h], [-thick, y + h], [-thick, y]], color, { closed });
  if (detail < 2) return;
  const n = closed ? path.length : path.length - 1;
  for (const i of range(n)) {
    const F = wallFace(path[i], path[(i + 1) % path.length]);
    if (F.length < 0.9) continue;
    const bays = Math.max(1, Math.round(F.length / (step * every + 0.5)));
    for (const b of range(bays)) {
      const a0 = (F.length * b) / bays + 0.25,
        a1 = (F.length * (b + 1)) / bays - 0.25;
      if (a1 - a0 < 0.4) continue;
      flat(out, slot, F, a0, a1, y + h * 0.2, y + h * 0.8, 0.05, dark);
      if (detail < 3) continue;
      const m = Math.max(1, Math.round((a1 - a0) / step));
      for (const k of range(m)) {
        const u = a0 + ((a1 - a0) * (k + 0.5)) / m;
        pane(out, slot, F, [[u - step * 0.18, y + h * 0.2], [u - step * 0.3, y + h * 0.42], [u - step * 0.14, y + h * 0.8], [u + step * 0.14, y + h * 0.8], [u + step * 0.3, y + h * 0.42], [u + step * 0.18, y + h * 0.2]], 0.1, color);
      }
    }
  }
}
/** Brackets under a cornice, along one wall. */
function brackets(out, F, y, h, d0, d1, step, width, color, slot = 'trim') {
  const n = Math.max(1, Math.round(F.length / step));
  for (const k of range(n)) {
    const u = ((k + 0.5) * F.length) / n;
    stud(out, slot, F, u - width / 2, u + width / 2, y - h, y, d0, d1, color, { bottom: true, top: false });
  }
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
/** A ring of wedge blocks standing `d` proud round an arch of radius r, out to R. */
function wedges(out, F, u, spring, r, R, detail, { color, slot = 'stone', d = 0.22, n = pick(detail, 3, 3, 5, 13), step = 0.05 } = {}) {
  if (detail < 2) return;
  const at = (rad, a) => [u - rad * Math.cos(a), spring + rad * Math.sin(a)];
  for (const i of range(n)) {
    const g = detail > 2 ? 0.07 : 0,
      a = ((i + g) * Math.PI) / n,
      b = ((i + 1 - g) * Math.PI) / n,
      e = d + (detail > 2 && i % 2 ? step : 0);
    const [p, q, s, t] = [at(r, a), at(R, a), at(R, b), at(r, b)];
    quad4(out, slot, F.P(...p, e), F.P(...t, e), F.P(...s, e), F.P(...q, e), color);
    if (detail < 3) continue;
    quad4(out, slot, F.P(...q, 0), F.P(...q, e), F.P(...s, e), F.P(...s, 0), color);
    quad4(out, slot, F.P(...p, 0), F.P(...p, e), F.P(...q, e), F.P(...q, 0), color);
    quad4(out, slot, F.P(...s, 0), F.P(...s, e), F.P(...t, e), F.P(...t, 0), color);
  }
}
/** The four walls of a block round [x, z], each with u = 0 at its middle: south (+Z), east, north, west. */
const sides = (x, z, hx, hz = hx) => [facade([x, z + hz], [1, 0]), facade([x + hx, z], [0, -1]), facade([x, z - hz], [-1, 0]), facade([x - hx, z], [0, 1])];
/** A row of small arches on dark ground between two heights. */
function arcadeBand(out, F, a, b, y, Y, n, d, detail, { color, dark, slot = 'trim', post = 0.16, deep = 0.22, round = false } = {}) {
  const s = (b - a) / n;
  flat(out, slot, F, a, b, y, Y, d + 0.05, dark);
  if (detail < 2) return;
  for (const i of range(n + 1)) {
    const u = a + s * i;
    if (detail > 2) stud(out, slot, F, u - post / 2, u + post / 2, y, Y, d, d + deep, color, { top: false });
    else flat(out, slot, F, u - post * 0.7, u + post * 0.7, y, Y, d + 0.14, color);
    if (i === n || detail < 3) continue;
    const g = s / 2,
      r = round ? g : g * 1.25;
    pierced(out, slot, F, u, u + s, Y - r - 0.1, Y, arch(u + g, g * 0.98, Y - r - 0.1, Y - r - 0.1, r, 2), d + deep - 0.04, color);
  }
}
/** A string course: a molding with its underside up close, a strip of its color from the street. */
const course = (out, F, a, b, y, Y, d, detail, color, slot = 'trim') =>
  detail > 2 ? stud(out, slot, F, a, b, y, Y, 0, d, color, { bottom: true }) : detail > 1 ? flat(out, slot, F, a, b, y, Y, 0.14, color) : null;
export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
};

const ROSE = rgb('dcb9a3'),
  PALE = rgb('e3cbb8'),
  STONE = rgb('a3a29a'),
  CREAM = rgb('cfc4b2'),
  WHITE = rgb('ebe6dc'),
  PAVE = rgb('d2c8b8'),
  WOOD = rgb('8a7a68'),
  SHADE = rgb('6b6058');
const TILE = rgb('8f6d57'),
  TILE2 = rgb('856350');
const PANE = rgb('323c40'),
  DARK = rgb('3a3431'),
  WATER = rgb('4fb0b8');

/** A stucco range under a hipped roof of old tiles. */
function range2(out, x0, z0, x1, z1, Y, R, L, { over = 0.9, color = ROSE, y = -1.2, tile = TILE, gables = false } = {}) {
  block(out, 'wall', x0, z0, x1, z1, y, Y, color, { top: false });
  hipRoof(out, 'roof', x0, z0, x1, z1, Y + 0.1, R, tile, { over, thick: 0.28, gables, endSlot: 'wall', endColor: color });
  if (L > 2) {
    const p = rect(x0, z0, x1, z1);
    for (const i of range(4)) brackets(out, wallFace(p[i], p[(i + 1) % 4]), Y - 0.17, 0.25, 0, over * 0.8, 1.1, 0.16, WOOD);
  }
}

/** A wall's windows: `rows` of [y, w, h, head] at even steps. */
function rows(out, F, us, list, L, o = {}) {
  if (!L) return;
  for (const [y, w, h, head = 'flat'] of list)
    for (const u of us) win(out, F, u, y, w, h, L, { head, color: CREAM, glass: PANE, frame: 0.18, bars: [1, 2], bar: WHITE, ...o });
}
const steps = (a, b, n) => range(n).map((i) => a + ((b - a) * (i + 0.5)) / n);

/** A chimney with two arched openings in its head. */
function chimney(out, x, z, hx, hz, y, Y, L, color = ROSE) {
  if (!L) return;
  block(out, 'wall', x - hx, z - hz, x + hx, z + hz, y, Y - 0.35, color, { top: false });
  if (L < 2) return cap(out, 'wall', rect(x - hx, z - hz, x + hx, z + hz), Y - 0.35, color);
  block(out, 'trim', x - hx - 0.12, z - hz - 0.12, x + hx + 0.12, z + hz + 0.12, Y - 1.75, Y - 1.55, WHITE, { bottom: true });
  block(out, 'trim', x - hx - 0.12, z - hz - 0.12, x + hx + 0.12, z + hz + 0.12, Y - 0.35, Y, WHITE, { bottom: true });
  for (const F of sides(x, z, hx, hz)) {
    const w = (Math.abs(F.along[0]) > 0.5 ? hx : hz) * 0.5;
    pane(out, 'glass', F, arch(0, w, Y - 1.45, Y - 0.9, w, 4), 0.05, DARK);
  }
}

/** The belvedere tower: square shaft, white balustraded gallery on eight sides, eight-sided roof, tall chimney. */
function tower8(out, L) {
  const c = [31.6, 3.9],
    s = 3.1;
  block(out, 'wall', c[0] - s, c[1] - s, c[0] + s, c[1] + s, 13, 20.6, ROSE, { top: false });
  const n = 8,
    R = (r) => r / Math.cos(Math.PI / 8),
    turn = Math.PI / 8;
  const oct = (r) => range(n).map((i) => {
    const a = turn + (i / n) * 2 * Math.PI;
    return [c[0] + R(r) * Math.sin(a), c[1] + R(r) * Math.cos(a)];
  });
  const ringAt = (r, y, r2, y2, slot, color) => sweep(out, slot, oct(r), [[0, y], [r2 - r, y2]], color);
  if (L < 2) {
    ringAt(3.6, 20, 4.4, 21.4, 'trim', WHITE);
    lathe(out, 'glass', c, [[21.4, R(3.7), R(3.7)], [24.9, R(3.7), R(3.7)]], n, DARK, { capTop: false, rotation: turn });
    cap(out, 'trim', oct(4.4), 21.4, WHITE);
  } else {
    // Brackets flaring out of the shaft, the gallery floor, its balustrade.
    ringAt(3.15, 19, 4.45, 20.4, 'wall', PALE);
    ringAt(4.45, 20.4, 4.45, 20.75, 'trim', WHITE);
    cap(out, 'trim', oct(4.45), 20.75, PAVE);
    balustrade(out, offset(oct(4.45), -0.05), 20.75, 1.05, L, { closed: true, color: WHITE, dark: SHADE, thick: 0.18, step: 0.3, every: 7 });
    lathe(out, 'wall', c, [[20.7, R(2.9), R(2.9)], [25, R(2.9), R(2.9)]], n, PALE, { capTop: false, rotation: turn });
    for (const i of range(n)) {
      const [a, b] = [oct(2.9)[i], oct(2.9)[(i + 1) % n]];
      const F = wallFace(a, b);
      pane(out, 'glass', F, arch(F.length / 2, 0.75, 20.8, 23.2, 0.75, L > 2 ? 6 : 3), 0.06, PANE);
      const [p, q] = [oct(4.2)[i], oct(4.2)[(i + 1) % n]];
      for (const k of L > 2 ? [0, 0.5] : [0]) lathe(out, 'trim', [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k], [[21.7, 0.17, 0.17], [24.6, 0.15, 0.15]], L > 2 ? 6 : 4, WHITE, { capTop: false });
    }
    ringAt(4.15, 24.6, 4.15, 25, 'trim', WHITE);
    cap(out, 'trim', oct(4.4), 24.6, WOOD, { down: true });
    // A coat of arms and pairs of arched windows on the shaft.
    for (const F of sides(c[0], c[1], s)) {
      for (const u of [-1.55, 1.55]) win(out, F, u, 16.9, 0.75, 1.7, L, { head: 'round', color: CREAM, glass: PANE, frame: 0.12, bars: [0, 0], sill: true });
      stud(out, 'trim', F, -0.45, 0.45, 17.1, 18.3, 0, 0.16, STONE, { bottom: true });
    }
  }
  const e = oct(5),
    top = [c[0], 28.6, c[1]];
  for (const i of range(n)) face(out, 'roof', [[e[i][0], 25, e[i][1]], [e[(i + 1) % n][0], 25, e[(i + 1) % n][1]], top], [e[i][0] - c[0] + e[(i + 1) % n][0] - c[0], 4, e[i][1] - c[1] + e[(i + 1) % n][1] - c[1]], TILE);
  cap(out, 'roof', e, 25, WOOD, { down: true });
  if (L) chimney(out, 34, 6.3, 0.7, 0.55, 25, 32.4, L);
}

/** The main range along the ocean front, its ridge nearer the patio than the lawn, with the chimney gable at the south end. */
function mainRange(out, L) {
  const x0 = 21.5,
    x1 = 37.6,
    z0 = -5.6,
    z1 = 28.6;
  block(out, 'wall', x0, z0, 28.6, z1, -1.2, 12.9, ROSE, { top: false });
  block(out, 'wall', 28, 11, 36.5, 23.2, -1.2, 12.6, ROSE, { top: false });
  block(out, 'wall', 28, 23.2, x1, 32.3, -1.2, 12.3, ROSE, { top: false });
  const ridge0 = [28, 16.2, -0.5],
    ridge1 = [28, 16.2, z1];
  const E = 38.5,
    w = 20.9;
  face(out, 'roof', [ridge0, ridge1, [E, 12.3, z1], [E, 12.3, 4]], [0.4, 1, 0], TILE);
  face(out, 'roof', [ridge0, ridge1, [w, 12.9, z1], [w, 12.9, -6.4]], [-0.5, 1, 0], TILE2);
  face(out, 'roof', [ridge0, [w, 12.9, -6.4], [30.6, 13, -6.4]], [0, 1, -0.4], TILE);
  face(out, 'roof', [ridge0, [30.6, 13, -6.4], [E, 12.3, 4]], [0.4, 1, -0.2], TILE);
  if (L > 1) {
    stud(out, 'roof', facade([E, z1], [0, -1]), 0, 16.8, 12.02, 12.3, -1, 0, TILE2, { bottom: true, top: false });
    stud(out, 'roof', facade([28, -6.4], [-1, 0]), 0, 7.1, 12.6, 12.9, -0.8, 0, TILE2, { bottom: true, top: false });
  }
  // South end: a scrolled gable carrying a chimney.
  const S = facade([28.5, z1], [1, 0]);
  const half = L > 1 ? [[6.8, 12.8], [6.2, 14.6], [4.6, 15.4], [3.4, 16.4], [2.6, 17.6], [2, 18.6], [1.3, 19]] : [[6.8, 12.8], [3.4, 16.4], [1.3, 19]];
  const crown = [...half.map(([u, y]) => [-u, y]), ...half.slice().reverse()];
  for (const [d, k] of [[0.5, 1], [-0.1, -1]]) face(out, 'wall', crown.map(([u, y]) => S.P(u, y, d)), [0, 0, k], ROSE);
  for (const i of range(crown.length - 1)) {
    const [a, b] = [crown[i], crown[i + 1]];
    face(out, 'trim', [S.P(a[0], a[1], 0.6), S.P(b[0], b[1], 0.6), S.P(b[0], b[1], -0.2), S.P(a[0], a[1], -0.2)], [0, 1, 0], CREAM);
  }
  chimney(out, 28.5, z1 + 0.2, 1.15, 0.6, 18.6, 22, L);
  // Lower roofs round the south corner of the cloister.
  range2(out, 9.5, 28.8, 24, 37.6, 11.7, 13.3, L, { over: 0.6 });
  hipRoof(out, 'roof', 23.4, 28.7, 37.7, 32.2, 12.1, 13.3, TILE, { over: 0.6, thick: 0.25 });
  if (!L) return;
  // Ocean front, south part: arches below, small arched windows under the eaves.
  const F = facade([x1, 27.7], [0, -1]);
  rows(out, F, steps(-4, 4, 3), [[3.3, 1.9, 4.2, 'round']], L, { frame: 0.3, color: STONE });
  rows(out, F, steps(-3.6, 3.6, 6), [[9.6, 0.75, 1.5, 'round']], L, { bars: [0, 0] });
  entrance(out, L);
}

/** The entrance: a stone arch, two arched windows, seven small arches under a low gable, round steps on the lawn. */
function entrance(out, L) {
  const F = facade([36.5, 17.4], [0, -1]);
  // The gable stands forward of the eaves.
  const g = [[-5.9, 11.2], [-5.9, 12.9], [0, 14.5], [5.9, 12.9], [5.9, 11.2]];
  face(out, 'wall', g.map(([u, y]) => F.P(u, y, 1.2)), [1, 0, 0], ROSE);
  for (const s of [-1, 1]) {
    face(out, 'roof', [F.P(0, 14.75, 1.7), F.P(s * 6.5, 12.95, 1.7), F.P(s * 6.5, 12.95, -3), F.P(0, 14.75, -4.6)], [0, 1, 0], TILE);
    face(out, 'trim', [F.P(0, 14.75, 1.7), F.P(s * 6.5, 12.95, 1.7), F.P(s * 6.5, 12.6, 1.7), F.P(0, 14.4, 1.7)], [1, 0, 0], WHITE);
  }
  stud(out, 'wall', F, -5.9, 5.9, 2, 11.2, 0, 1.2, ROSE, { top: false });
  const G = facade([37.7, 17.4], [0, -1]);
  if (L < 2) {
    flat(out, 'glass', G, -1.5, 1.5, 3.2, 8, 0.1, DARK);
    flat(out, 'glass', G, -3.8, 3.8, 9.6, 11, 0.1, PANE);
    return;
  }
  win(out, G, 0, 3.2, 3.3, 5.3, L, { head: 'round', color: STONE, glass: DARK, frame: 0.75, bars: [1, 1], bar: STONE, sill: false, depth: 0.4 });
  for (const u of [-4, 4]) win(out, G, u, 3.6, 1.5, 3, L, { head: 'round', color: STONE, glass: PANE, frame: 0.55, bars: [1, 2], bar: WHITE, depth: 0.25 });
  arcadeBand(out, G, -4.1, 4.1, 9.5, 11.3, 7, 0.02, L, { color: STONE, dark: DARK, post: 0.18, deep: 0.25, round: true });
  course(out, G, -4.4, 4.4, 9.1, 9.5, 0.3, L, STONE);
  stud(out, 'trim', G, -0.5, 0.5, 11.9, 13.2, 0, 0.2, STONE, { bottom: true });
  // Round steps.
  for (const i of range(L > 2 ? 4 : 2)) {
    const k = L > 2 ? 1 : 2,
      r = 4.6 + (3 - i * k) * 0.75;
    lathe(out, 'trim', [38, 17.4], [[1.5, r, r], [2.6 + (i * k + 1) * 0.15, r, r]], L > 2 ? 20 : 10, i % 2 ? PAVE : CREAM);
  }
}

/** The square block under the tower with the great stone doorway. */
function towerBlock(out, L) {
  range2(out, 28.2, -1.4, 42.8, 11.6, 13.4, 17.4, L, { over: 1 });
  if (!L) return;
  const [S, E, N] = sides(35.5, 5.1, 7.3, 6.5);
  if (L < 2) {
    flat(out, 'trim', E, -3, 3, 2.4, 7.6, 0.08, STONE);
    flat(out, 'glass', E, -1.2, 1.2, 2.6, 5.8, 0.14, DARK);
    flat(out, 'glass', E, -1, 1, 9.6, 11.8, 0.1, PANE);
  } else {
    pane(out, 'trim', E, arch(0, 3.2, 2.4, 5, 3.2, L > 2 ? 10 : 5), 0.12, STONE);
    win(out, E, 0, 2.7, 2.1, 3.6, L, { head: 'round', color: CREAM, glass: DARK, frame: 0.3, bars: [1, 2], bar: STONE, sill: false, d: 0.12, depth: 0.25 });
    if (L > 2) wedges(out, facade([42.92, 5.1], [0, -1]), 0, 5, 2.4, 3.2, L, { color: CREAM, slot: 'trim', d: 0.1, n: 11 });
    pane(out, 'trim', E, ring(0, 8.9, 0.6, 0.6, L > 2 ? 12 : 8), 0.15, STONE);
    win(out, E, 0, 10, 1.7, 1.9, L, { color: STONE, glass: PANE, frame: 0.35, bars: [1, 1], bar: WHITE, hood: 'none' });
    for (const u of [-5, 5]) stud(out, 'trim', E, u - 0.25, u + 0.25, 4.6, 6.6, 0, 0.12, STONE, { bottom: true });
  }
  rows(out, N, [-3, 1, 4.5], [[9.6, 1.1, 1.8], [4.2, 1.1, 2.2]], L);
  rows(out, S, [4.6], [[9.6, 1.1, 1.8], [4.2, 1.3, 2.8, 'round']], L);
}

/** The half-round cloister: arches below, a timbered loggia above, its tiled roof leaning to the patio. */
function cloister(out, L) {
  const c = [7.2, 18.1],
    a = 12.2,
    b = 16.8,
    n = pick(L, 6, 8, 12, 18);
  const at = (i, r) => {
    const t = ((-6 + (188 * i) / n) * Math.PI) / 180;
    return [c[0] + r * Math.sin(t), c[1] - r * Math.cos(t)];
  };
  for (const i of range(n)) {
    const [p, q, P, Q] = [at(i, a), at(i + 1, a), at(i, b), at(i + 1, b)],
      [e, f] = [at(i, a - 0.8), at(i + 1, a - 0.8)];
    const F = wallFace(p, q),
      w = F.length,
      dir = [c[0] - (p[0] + q[0]) / 2, 0, c[1] - (p[1] + q[1]) / 2];
    face(out, 'roof', [[e[0], 11.5, e[1]], [f[0], 11.5, f[1]], [Q[0], 13.2, Q[1]], [P[0], 13.2, P[1]]], [0, 1, 0], TILE);
    face(out, 'roof', [[e[0], 11.25, e[1]], [f[0], 11.25, f[1]], [f[0], 11.5, f[1]], [e[0], 11.5, e[1]]], dir, TILE2);
    face(out, 'wall', [[P[0], -1.2, P[1]], [Q[0], -1.2, Q[1]], [Q[0], 13.6, Q[1]], [P[0], 13.6, P[1]]], dir.map((v) => -v), ROSE);
    if (L > 1) face(out, 'trim', [[P[0], 13.6, P[1]], [Q[0], 13.6, Q[1]], [at(i + 1, b - 0.4)[0], 13.6, at(i + 1, b - 0.4)[1]], [at(i, b - 0.4)[0], 13.6, at(i, b - 0.4)[1]]], [0, 1, 0], WHITE);
    face(out, 'wall', [[P[0], 13.2, P[1]], [Q[0], 13.2, Q[1]], [Q[0], 13.6, Q[1]], [P[0], 13.6, P[1]]], dir, ROSE);
    const T = facade(dir[0] * F.normal[0] + dir[2] * F.normal[1] > 0 ? p : q, dir[0] * F.normal[0] + dir[2] * F.normal[1] > 0 ? F.along : F.along.map((v) => -v));
    if (L < 2) {
      flat(out, 'wall', T, 0, w, 3, 11.4, 0, ROSE);
      if (L) flat(out, 'glass', T, 0.7, w - 0.7, 4, 6.6, 0.1, DARK);
      if (L) flat(out, 'glass', T, 0, w, 8.6, 11.2, 0.1, DARK);
      continue;
    }
    flat(out, 'wall', T, 0, w, 3, 7.6, 0, ROSE);
    pane(out, 'glass', T, arch(w / 2, w / 2 - 0.45, 3.1, 5.4, w / 2 - 0.45, L > 2 ? 7 : 3), 0.06, DARK);
    stud(out, 'trim', T, 0, 0.35, 3.1, 5.4, 0, 0.3, CREAM, { top: false });
    stud(out, 'trim', T, w - 0.35, w, 3.1, 5.4, 0, 0.3, CREAM, { top: false });
    stud(out, 'trim', T, 0, w, 7.5, 7.85, 0, 0.35, WOOD, { bottom: true });
    flat(out, 'glass', T, 0, w, 7.85, 11.4, -0.4, DARK);
    stud(out, 'trim', T, 0, w, 8.6, 8.75, 0, 0.12, WOOD, { bottom: true });
    for (const u of L > 2 ? [0.1, w / 2] : [0.1]) stud(out, 'trim', T, u - 0.1, u + 0.1, 7.85, 11.4, -0.1, 0.12, WOOD, { top: false });
    if (L > 2) for (const u of steps(0, w, 7)) stud(out, 'trim', T, u - 0.04, u + 0.04, 7.85, 8.6, 0, 0.06, WOOD, { top: false });
  }
  for (const i of [0, n]) {
    const [p, P] = [at(i, a), at(i, b)];
    face(out, 'wall', [[p[0], -1.2, p[1]], [P[0], -1.2, P[1]], [P[0], 13.4, P[1]], [p[0], 11.7, p[1]]], [i ? -1 : -1, 0, 0], ROSE);
  }
  // Patio: a round pebbled floor, open to the lake with a balustrade.
  const disc = range(L > 1 ? 28 : 14).map((i) => {
    const t = (i / (L > 1 ? 28 : 14)) * 2 * Math.PI;
    return [c[0] + 12.4 * Math.cos(t), c[1] - 12.4 * Math.sin(t)];
  });
  sweep(out, 'wall', outwardRing(disc), [[0, -1.2], [0, 3.1]], ROSE);
  cap(out, 'trim', disc, 3.1, PAVE);
  if (L > 1) {
    const west = range(9).map((i) => {
      const t = ((112 + 17 * i) * Math.PI) / 180;
      return [c[0] + 12.4 * Math.cos(t), c[1] - 12.4 * Math.sin(t)];
    });
    balustrade(out, west, 3.1, 0.95, L, { color: CREAM, dark: SHADE, thick: 0.3, step: 0.4, every: 7 });
    lathe(out, 'trim', [5.5, 18], [[3.1, 2.2, 2.2], [3.6, 2.2, 2.2], [3.6, 1.9, 1.9], [3.35, 1.9, 1.9]], L > 2 ? 16 : 8, CREAM);
    lathe(out, 'trim', [5.5, 18], [[3.3, 0.3, 0.3], [4.6, 0.2, 0.2], [4.8, 0.9, 0.9], [5, 0.9, 0.9]], L > 2 ? 10 : 6, CREAM);
  }
}

/** The round ballroom bay on the south-east with its white roof terrace. */
function ballroomBay(out, L) {
  const c = [30.6, 32.2],
    n = pick(L, 6, 8, 14, 20),
    rx = 7,
    rz = 8.8;
  const arc = range(n + 1).map((i) => {
    const t = (i / n) * Math.PI;
    return [c[0] - rx * Math.cos(t), c[1] + rz * Math.sin(t)];
  });
  const ringPts = outwardRing([...arc, [c[0] + rx, c[1] - 0.5], [c[0] - rx, c[1] - 0.5]]);
  extrude(out, 'wall', ringPts, -1.2, 8.3, ROSE, { topSlot: 'trim', topColor: WHITE });
  if (!L) return;
  sweep(out, 'trim', ringPts, [[0.25, 7.6], [0.25, 8.6], [-0.3, 8.6], [-0.3, 8.3]], CREAM);
  for (const i of range(5)) {
    const t = ((i + 0.5) / 5) * Math.PI,
      n2 = [-Math.cos(t) / rx, Math.sin(t) / rz],
      l = Math.hypot(...n2);
    const F = facade([c[0] - rx * Math.cos(t) * 1.005, c[1] + rz * Math.sin(t) * 1.005], [n2[1] / l, -n2[0] / l]);
    win(out, F, 0, 3.2, 1.9, 3.9, L, { head: 'round', color: STONE, glass: PANE, frame: 0.3, bars: [2, 3], bar: WHITE, sill: false });
  }
}

/** Ranges north of the patio and the covered way to the car porch. */
function northWings(out, L) {
  range2(out, 5.6, -24.4, 15.4, 6.2, 10.7, 13, L);
  range2(out, 2.6, -33.4, 17, -23.6, 10.7, 12.6, L, { over: 0.8 });
  range2(out, 15, -5.6, 21.8, 3.4, 12.6, 14.4, L, { over: 0.4 });
  block(out, 'wall', 0.8, -15, 6, -5, -1.2, 9, ROSE, { topSlot: 'trim', topColor: WHITE });
  range2(out, 28.8, -12.4, 34.4, -1, 11.3, 12.6, L, { over: 0.6 });
  range2(out, 27.6, -20.2, 41, -11.2, 7.1, 9.2, L, { over: 0.9 });
  if (!L) return;
  const list = [[7.8, 1.1, 1.8], [3.9, 1.2, 2.2]];
  rows(out, facade([9.8, -33.4], [-1, 0]), steps(-6.4, 6.4, 4), [...list, [0.9, 1, 1.4]], L);
  rows(out, facade([17, -28.5], [0, -1]), steps(-4.4, 4.4, 3), list, L);
  rows(out, facade([2.6, -28.5], [0, 1]), steps(-4.4, 4.4, 3), [...list, [0.9, 1, 1.4]], L);
  rows(out, facade([15.4, -14.6], [0, -1]), steps(-8.4, 8.4, 5), list, L);
  rows(out, facade([5.6, -19.6], [0, 1]), steps(-3.6, 3.6, 2), list, L);
  rows(out, facade([5.6, 0], [0, 1]), steps(-4.6, 4.6, 3), list, L);
  rows(out, facade([18.4, -5.6], [-1, 0]), [-1.6, 1.6], [[9.2, 1, 1.8], [4.6, 1.1, 2.2]], L);
  rows(out, facade([34.3, -20.2], [-1, 0]), steps(-5.6, 5.6, 3), [[2.6, 2.3, 3.6, 'round']], L, { glass: DARK, bars: [0, 0], frame: 0.3, sill: false });
  rows(out, facade([41, -15.7], [0, -1]), [-2.1, 2.1], [[2.6, 2.6, 3.6, 'round']], L, { glass: DARK, bars: [0, 0], frame: 0.3, sill: false });
  rows(out, facade([34.4, -6.4], [0, -1]), steps(-4.4, 4.4, 3), [[8.6, 1, 1.7, 'round']], L);
  rows(out, facade([34.4, -6.4], [0, -1]), [0], [[2.6, 4.4, 4.4, 'round']], L, { glass: DARK, bars: [0, 0], frame: 0.45, color: STONE, sill: false });
  chimney(out, 9.6, -20.6, 0.6, 0.9, 11, 14.8, L);
  chimney(out, 21, -2.6, 0.5, 0.8, 13, 16.4, L);
  chimney(out, 39.6, -11.6, 0.55, 0.5, 6, 10.6, L);
}

/** South pavilions: the wing down from the cloister, the angled house with its gable, the cluster toward the lawn. */
function southWings(out, L) {
  range2(out, 4.2, 28.6, 10.2, 42.8, 11.2, 13.1, L, { over: 0.6 });
  const s = placed(out, { x: 22.4, z: 46.4, turn: -45 });
  range2(s, -7.4, -5.7, 7.6, 5.7, 7.3, 9.7, L, { over: 0.6 });
  range2(out, -2.9, 42.2, 11.3, 59.3, 7.5, 10.5, L, { over: 0.7 });
  range2(out, -10.1, 49.4, -2, 55.4, 7.2, 8.9, L, { over: 0.6 });
  if (!L) return;
  const list = [[4.2, 1.2, 2.2]];
  const [A, B, C, D] = sides(0.1, 0, 7.5, 5.7);
  rows(s, A, steps(-6.4, 6.4, 4), list, L);
  rows(s, B, steps(-4.4, 4.4, 3), [[3.4, 1.4, 3, 'round']], L);
  rows(s, C, [-4], list, L);
  void D;
  const low = [[4, 1.1, 2], [1, 1, 1.6]];
  rows(out, facade([4.2, 59.3], [1, 0]), [-5.2, 5.2], low, L);
  rows(out, facade([11.3, 50.8], [0, -1]), [-6.4, -2.4, 1.6], [[4.2, 1.1, 2]], L);
  rows(out, facade([-6.4, 55.4], [1, 0]), [-1.8, 1.4], low, L);
  rows(out, facade([-10.1, 52.4], [0, 1]), [-1.5, 1.5], low, L);
  rows(out, facade([-2.9, 45.8], [0, 1]), [-1.6, 1.4], low, L);
  rows(out, facade([4.2, 36.8], [0, 1]), steps(-3.8, 3.8, 3), [[8, 1.1, 1.8], [4.2, 1.2, 2.2]], L);
  // A half-round bay on the lawn side.
  const n = L > 1 ? 9 : 5;
  const bay = outwardRing([...range(n + 1).map((i) => [3.4 - 2.9 * Math.cos((i / n) * Math.PI), 59.2 + 2.9 * Math.sin((i / n) * Math.PI)])]);
  extrude(out, 'wall', bay, -1.2, 6.6, ROSE, { topSlot: 'roof', topColor: TILE });
  if (L > 1) {
    sweep(out, 'trim', bay, [[0.15, 6.2], [0.15, 6.8], [-0.2, 6.8], [-0.2, 6.6]], WHITE);
    for (const t of [30, 90, 150]) {
      const a = (t * Math.PI) / 180;
      const F = facade([3.4 - 2.85 * Math.cos(a), 59.2 + 2.85 * Math.sin(a)], [Math.sin(a), Math.cos(a)]);
      win(out, F, 0, 3.4, 1.1, 2.3, L, { head: 'round', color: CREAM, glass: PANE, frame: 0.15, bars: [1, 2], bar: WHITE });
    }
  }
  chimney(out, 2, 49, 0.7, 0.5, 8, 12.2, L);
  chimney(out, 8, 56, 0.6, 0.5, 8, 12, L);
}

/** One-storey ranges toward the lake, the pool and its paved court, the white canopied way to the south. */
function lakeSide(out, L) {
  range2(out, -32.4, -34.4, -22.2, -8, 6.4, 8.2, L, { over: 0.7 });
  range2(out, -23, -17, 5.6, -7.8, 4.6, 6.1, L, { over: 0.7 });
  block(out, 'wall', -18.8, -34.2, -1.8, -22, -1.2, 4.5, PALE, { topSlot: 'trim', topColor: PAVE });
  range2(out, -16.4, -31.6, -3.2, -23.6, 7.3, 8.7, L, { over: 0.6, y: 4.4 });
  range2(out, -37.2, 32.2, -13.2, 44.6, 5.8, 8.3, L, { over: 0.7 });
  range2(out, -13.4, 33.2, 4.6, 37.4, 5.4, 7.3, L, { over: 0.5 });
  if (L) {
    rows(out, facade([-32.4, -21], [0, 1]), steps(-12, 12, 6), [[3.2, 1.1, 1.9], [0.8, 1, 1.4]], L);
    rows(out, facade([-27.3, -34.4], [-1, 0]), [-2.4, 2.4], [[3.2, 1.1, 1.9]], L);
    rows(out, facade([-9, -7.8], [1, 0]), steps(-13, 13, 7), [[1, 1.3, 2.6, 'round']], L);
    rows(out, facade([-10, -34.2], [-1, 0]), steps(-7.4, 7.4, 4), [[1.4, 1.2, 1.8]], L);
    rows(out, facade([-9.8, -31.6], [-1, 0]), steps(-6, 6, 4), [[5.2, 1, 1.5]], L);
    rows(out, facade([-25.2, 32.2], [-1, 0]), steps(-11, 11, 6), [[1.2, 1.5, 3, 'round']], L);
    rows(out, facade([-25.2, 44.6], [1, 0]), steps(-11, 11, 6), [[1.2, 1.5, 3, 'round']], L);
    rows(out, facade([-37.2, 38.4], [0, 1]), [-3, 0, 3], [[1.2, 1.5, 3, 'round']], L);
    rows(out, facade([-4.6, 37.4], [1, 0]), steps(-8, 8, 4), [[1.4, 1.2, 2.4, 'round']], L);
    // White shade roof along the staff wing, sheds.
    block(out, 'trim', -36.4, -34, -32.4, -19, 3.6, 3.9, WHITE, { bottom: true });
    if (L > 1) for (const z of [-33.6, -28.8, -24, -19.4]) block(out, 'trim', -36.2, z - 0.1, -36, z + 0.1, -1.2, 3.6, WHITE, { top: false });
  }
  // Pool.
  const y = 1.1;
  extrude(out, 'trim', [[-35, 7.4], [-35, 25.4], [-11, 25.4], [-11, 20.6], [-4.6, 20.6], [-4.6, 15.4], [-11, 15.4], [-11, 7.4]], -1.2, y, PAVE);
  extrude(out, 'glass', [[-30.4, 12.4], [-30.4, 21.2], [-14.2, 21.2], [-12.2, 19.2], [-12.2, 14.4], [-14.2, 12.4]], y, y + 0.06, WATER);
  if (L > 1) {
    sweep(out, 'trim', outwardRing([[-30.4, 12.4], [-30.4, 21.2], [-14.2, 21.2], [-12.2, 19.2], [-12.2, 14.4], [-14.2, 12.4]]), [[0.4, y], [0.4, y + 0.16], [0, y + 0.16], [0, y]], WHITE);
    // Steps up to the patio.
    stairs(out, 'trim', facade([-5, 18], [0, 1]), -2.2, 2.2, y, 3.1, 0, 3.4, L > 2 ? 12 : 6, CREAM);
  }
  // The canopied way.
  const way = [[-7.9, 37.6], [-7.9, 44.6], [-9, 47.4], [-11.6, 48.6], [-20, 48.6], [-22.8, 49.8], [-24.2, 52.6], [-24.2, 75.6]];
  const [l, r] = [offset(way, 1.3, false), offset(way, -1.3, false)];
  for (const i of range(way.length - 1)) {
    const q = [l[i], l[i + 1], r[i + 1], r[i]].map((p) => [p[0], 3.75, p[1]]);
    face(out, 'trim', q, UP, WHITE);
    if (L) face(out, 'trim', q.map((p) => [p[0], 3.5, p[2]]), DOWN, WHITE);
  }
  if (L) for (const [k, line] of [[1, l], [-1, r]]) for (const i of range(way.length - 1)) {
    const [a, b] = [line[i], line[i + 1]],
      m = [(l[i][0] - r[i][0]) * k, 0, (l[i][1] - r[i][1]) * k];
    face(out, 'trim', [[a[0], 3.5, a[1]], [b[0], 3.5, b[1]], [b[0], 3.75, b[1]], [a[0], 3.75, a[1]]], m, WHITE);
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L > 1) for (const t of steps(0, 1, Math.max(1, Math.round(len / 4)))) lathe(out, 'trim', [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], [[-1.2, 0.09, 0.09], [3.5, 0.09, 0.09]], 4, WHITE, { capTop: false });
  }
}

function build(out, L) {
  mainRange(out, L);
  towerBlock(out, L);
  tower8(out, L);
  cloister(out, L);
  ballroomBay(out, L);
  northWings(out, L);
  southWings(out, L);
  lakeSide(out, L);
}

const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['wall', 'roof', 'glass', 'trim'] });
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
