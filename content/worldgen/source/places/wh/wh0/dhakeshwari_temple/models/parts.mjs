/**
 * Shared vocabulary for masonry buildings with arched openings: walls pierced by any arrangement of openings, their
 * reveals, glazing bars and mouldings, cornices swept round a plan, turned bodies, merlons, balustrades, stairs and
 * roofs with thickness. Built on the place recipe kit; a "facade" F has u along the wall, y up and d out of it.
 */
import { facade, fan, lathe, outwardRing, pointedArch, quad4, roundArch, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const REF = 'palette:#ffffff';
export const TAU = Math.PI * 2;
export const SIDES = [-1, 1];
export const UP = [0, 1, 0];
export const DOWN = [0, -1, 0];
/** The value for a detail level: 0 skyline, 1 district, 2 street, 3 closeup. */
export const pick = (detail, ...values) => values[detail];
export const range = (n) => Array.from({ length: n }, (_, i) => i);
export const mix = (a, b, t) => a + (b - a) * t;
export const span = (a, b) => (a < b ? [a, b] : [b, a]);
export const shift = (F, d) => ({ ...F, P: (u, y, q = 0) => F.P(u, y, q + d) });
/** The facade of a wall that looks north, south, east or west in the model frame, u = 0 at the model's own axis. */
export const looking = {
  front: (z) => facade([0, z], [1, 0]),
  back: (z) => facade([0, z], [-1, 0]),
  right: (x) => facade([x, 0], [0, -1]),
  left: (x) => facade([x, 0], [0, 1]),
};

export const flat = (out, slot, F, a, b, y, Y, d, color) => quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** A planar convex polygon turned to look the way `dir` points. */
export function face(out, slot, points, dir, color) {
  const [a, b, c] = points,
    u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (p.length === 3) tri(out, slot, ...p, color);
  else if (p.length === 4) quad4(out, slot, ...p, color);
  else fan(out, slot, p, color);
}
export const outOf = (F, k = 1) => [F.normal[0] * k, 0, F.normal[1] * k];
export const alongOf = (F, k = 1) => [F.along[0] * k, 0, F.along[1] * k];

/** A box growing out of a wall: front, ends and top, an underside when asked, no back. */
export function stud(out, slot, F, a, b, y, Y, d0, d1, color, { bottom = false, top = true } = {}) {
  const P = F.P;
  quad4(out, slot, P(a, y, d1), P(b, y, d1), P(b, Y, d1), P(a, Y, d1), color);
  quad4(out, slot, P(a, y, d0), P(a, y, d1), P(a, Y, d1), P(a, Y, d0), color);
  quad4(out, slot, P(b, y, d1), P(b, y, d0), P(b, Y, d0), P(b, Y, d1), color);
  if (top) quad4(out, slot, P(a, Y, d1), P(b, Y, d1), P(b, Y, d0), P(a, Y, d0), color);
  if (bottom) quad4(out, slot, P(a, y, d0), P(b, y, d0), P(b, y, d1), P(a, y, d1), color);
}
/** A free-standing box from (x0, z0) to (x1, z1). */
export function block(out, slot, x0, z0, x1, z1, y, Y, color, { bottom = false, top = true, topSlot = slot, topColor = color } = {}) {
  const F = facade([x0, z1], [1, 0]);
  stud(out, slot, F, 0, x1 - x0, y, Y, z0 - z1, 0, color, { bottom, top: false });
  quad4(out, slot, [x1, y, z0], [x0, y, z0], [x0, Y, z0], [x1, Y, z0], color);
  if (top) quad4(out, topSlot, [x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0], topColor);
}

export const rect = (x0, z0, x1, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
/** A regular polygon round [x, z], corners first at `turn`. */
export const ngon = ([x, z], r, n, turn = 0) => range(n).map((i) => [x + r * Math.cos(turn - (i / n) * TAU), z + r * Math.sin(turn - (i / n) * TAU)]);

/** Moves a ring (or an open path) outward by d with mitred corners. */
export function offset(ring, d, closed = true) {
  const r = closed ? outwardRing(ring) : ring;
  if (d === 0) return r;
  const n = r.length;
  const side = (a, b) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  };
  return r.map((p, i) => {
    const a = closed || i > 0 ? side(r[(i + n - 1) % n], p) : null,
      b = closed || i + 1 < n ? side(p, r[(i + 1) % n]) : null;
    const m = a ?? b,
      k = b ?? a,
      s = d / (1 + m[0] * k[0] + m[1] * k[1]);
    return [p[0] + (m[0] + k[0]) * s, p[1] + (m[1] + k[1]) * s];
  });
}

/** A flat top over any ring. */
export function lid(out, slot, ring, y, color, holes = []) {
  if (!out.addCap(slot, REF, outwardRing(ring), holes.map((h) => outwardRing(h).reverse()), () => y, UP, (p) => p, color)) throw new Error('lid: cap failed');
}

/** A moulding run round a plan: rows of [out, y, color?, slot?] from the foot up, closed by a lid on request. */
export function mould(out, slot, ring, rows, color, { top = false, topColor = color, topSlot = slot, closed = true } = {}) {
  const rings = rows.map(([d]) => offset(ring, d, closed)),
    n = closed ? ring.length : ring.length - 1;
  for (let j = 0; j + 1 < rows.length; j++) {
    const y = rows[j][1],
      [, Y, tint = color, own = slot] = rows[j + 1];
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % ring.length,
        [a, b, c, e] = [rings[j][i], rings[j][k], rings[j + 1][k], rings[j + 1][i]];
      quad4(out, own, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], Y, c[1]], [e[0], Y, e[1]], tint);
    }
  }
  if (top) lid(out, topSlot, rings.at(-1), rows.at(-1)[1], topColor);
}
/** The facades of the sides of a ring, each with its length. */
export const faces = (ring) => {
  const r = outwardRing(ring);
  return r.map((a, i) => wallFace(a, r[(i + 1) % r.length]));
};

/** A turned body: layers of [y, radius]. */
export const turn = (out, slot, at, layers, sides, color, options) => lathe(out, slot, at, layers.map(([y, r]) => [y, r, r]), sides, color, options);

/** A thin four-sided bar from p to q, half as thick as a at p and b at q. */
export function rod(out, slot, p, q, a, b, color) {
  const d = q.map((v, i) => v - p[i]),
    l = Math.hypot(...d),
    u = d.map((v) => v / l),
    s = Math.abs(u[1]) > 0.9 ? [1, 0, 0] : UP;
  const x = (m, n) => [m[1] * n[2] - m[2] * n[1], m[2] * n[0] - m[0] * n[2], m[0] * n[1] - m[1] * n[0]];
  const v = x(u, s),
    k = Math.hypot(...v),
    e = v.map((t) => t / k),
    f = x(u, e);
  const at = (o, w, i) => [0, 1, 2].map((j) => o[j] + w * ([1, 0, -1, 0][i % 4] * e[j] + [0, 1, 0, -1][i % 4] * f[j]));
  for (const i of range(4)) quad4(out, slot, at(p, a, i), at(p, a, i + 1), at(q, b, i + 1), at(q, b, i), color);
}

/**
 * An opening's outline as [u, y] from its left foot over the head to its right foot. `kind`: flat, round, pointed,
 * segment (a low arc), ogee (round shoulders and a drawn-up point), keel (round shoulders, straight sides), foil (three lobes under a round or pointed head), cusped (`lobes` scallops a side, `bite` deep).
 */
export function arch(hole, steps = 4) {
  const { u, half, low, spring, rise = half, kind = 'pointed', lobes = 4, bite = 0.13 } = hole;
  let head;
  if (kind === 'flat') head = [[-half, 0], [half, 0]];
  else if (kind === 'round') head = roundArch(half, Math.max(2, steps * 2)).map(([a, y]) => [a, (y * rise) / half]);
  else if (kind === 'keel') {
    // Round shoulders and straight sides to the point.
    const r = half * 0.62,
      l = Math.hypot(half - r, rise),
      end = Math.atan2(rise, half - r) + Math.acos(r / l),
      left = range(steps + 1).map((i) => { const a = Math.PI + ((end - Math.PI) * i) / steps; return [r - half + r * Math.cos(a), r * Math.sin(a)]; });
    head = [...left, [0, rise], ...left.slice().reverse().map(([a, y]) => [-a, y])];
  } else if (kind === 'ogee') {
    // Full round shoulders under a small drawn-up point, as over the arcades of the Straits mosques.
    const left = [[-1, 0], [-0.985, 0.17], [-0.92, 0.34], [-0.8, 0.5], [-0.62, 0.63], [-0.42, 0.73], [-0.24, 0.81], [-0.1, 0.9], [0, 1]].filter((_, i) => steps > 3 || i % (steps > 1 ? 2 : 4) === 0);
    head = [...left, ...left.slice(0, -1).reverse().map(([a, y]) => [-a, y])].map(([a, y]) => [a * half, y * rise]);
  } else if (kind === 'segment') {
    const R = (half * half + rise * rise) / (2 * rise),
      t = Math.asin(Math.min(1, half / R)),
      n = Math.max(2, steps * 2);
    head = range(n + 1).map((i) => { const a = -t + (2 * t * i) / n; return [R * Math.sin(a), R * Math.cos(a) - (R - rise)]; });
  } else if (kind === 'foil') {
    // Two low lobes and a high one; the cusps stand at 0.55 of the half width.
    const n = Math.max(2, steps),
      lobe = (cx, cy, r, a0, a1) => range(n + 1).map((i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    const r = half * 0.42,
      left = lobe(-half + r, rise * 0.22, r, Math.PI, Math.PI * 0.28),
      top = lobe(0, rise - half * 0.52, half * 0.52, Math.PI * 1.02, Math.PI * 0.5);
    const l = [[-half, 0], ...left, ...top.filter(([a]) => a > left.at(-1)[0] + 0.01)];
    head = [...l, ...l.slice(0, -1).reverse().map(([a, y]) => [-a, y])];
  } else if (kind === 'cusped') {
    // Scallops hung under a pointed arch: `lobes` a side and one at the crown.
    const base = (t) => { const a = Math.PI * (1 - t); return [half * Math.cos(a), rise * (Math.sin(a) * 0.86 + (1 - Math.abs(Math.cos(a))) * 0.14)]; },
      n = lobes * 2 + 1,
      q = Math.max(2, Math.round(steps / 1.5)),
      pts2 = [];
    for (const i of range(n)) for (const j of range(q)) {
      const t = (i + j / q) / n,
        [a, y] = base(t),
        k = bite * half * (1 - Math.sin((Math.PI * j) / q)),
        l = Math.hypot(a, y) || 1;
      pts2.push(i === 0 && j === 0 ? [-half, 0] : [a - (a / l) * k, y - (y / l) * k]);
    }
    pts2.push([half, 0]);
    const m = pts2.length - 1;
    for (let i = 1; i <= m / 2; i++) { pts2[i][0] = Math.max(pts2[i][0], pts2[i - 1][0] + 0.002); pts2[m - i][0] = -pts2[i][0]; pts2[m - i][1] = pts2[i][1]; }
    head = pts2;
  } else head = pointedArch(half, rise, steps);
  const pts = head.map(([a, y]) => [u + a, spring + y]);
  if (spring - low < 1e-4) return pts;
  return [[u - half, low], ...pts, [u + half, low]];
}
/** Height of an outline's head over u. */
export function headAt(line, u) {
  let best = line[0][1];
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, y] = line[i],
      [b, Y] = line[i + 1];
    if (b - a > 1e-6 && u >= a - 1e-6 && u <= b + 1e-6) best = Math.max(best, y + ((Y - y) * (u - a)) / (b - a));
  }
  return best;
}
/** The span of an outline at a height. */
export function spanAt(line, y) {
  const hit = [];
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, p] = line[i],
      [b, q] = line[i + 1];
    if ((p - y) * (q - y) <= 0 && Math.abs(q - p) > 1e-6) hit.push(a + ((b - a) * (y - p)) / (q - p));
  }
  return hit.length ? [Math.min(...hit), Math.max(...hit)] : null;
}
/** A flat bar drawn on a wall from [u, y] to [U, Y], half as wide as w. */
export function dash(out, slot, F, [u, y], [U, Y], w, d, color) {
  const l = Math.hypot(U - u, Y - y) || 1,
    a = (-(Y - y) / l) * w,
    b = ((U - u) / l) * w;
  quad4(out, slot, F.P(u - a, y - b, d), F.P(U - a, Y - b, d), F.P(U + a, Y + b, d), F.P(u + a, y + b, d), color);
}
/** Scales an outline about its foot's middle: `by` metres wider at the sides and the head. */
export const grown = (hole, by) => ({ ...hole, half: hole.half + by, rise: hole.kind === 'flat' ? 0 : (hole.rise ?? hole.half) + by * (hole.kind === 'pointed' || hole.kind === 'keel' || !hole.kind ? 1.2 : 1), spring: hole.kind === 'flat' ? hole.spring + by : hole.spring });

/** A wall panel pierced by openings: any number side by side or over one another, as arch() describes them. */
export function wall(out, slot, F, u0, u1, y0, y1, holes, color, { steps = 4, d = 0 } = {}) {
  const put = (a, b, y, Y) => { if (b - a > 1e-3 && Y - y > 1e-3) flat(out, slot, F, a, b, y, Y, d, color); };
  const list = holes.map((h) => ({ h, l: h.u - h.half, r: h.u + h.half })).sort((a, b) => a.l - b.l),
    columns = [];
  for (const e of list) {
    const c = columns.at(-1);
    if (c && e.l < c.r - 1e-6) { c.items.push(e); c.r = Math.max(c.r, e.r); } else columns.push({ l: e.l, r: e.r, items: [e] });
  }
  let u = u0;
  for (const c of columns) {
    put(u, c.l, y0, y1);
    u = c.r;
    const items = c.items.sort((a, b) => a.h.low - b.h.low);
    let y = y0;
    items.forEach((e, i) => {
      const top = i + 1 < items.length ? items[i + 1].h.low : y1,
        low = Math.max(e.h.low, y0);
      put(c.l, c.r, y, low);
      put(c.l, e.l, low, top);
      put(e.r, c.r, low, top);
      const line = arch(e.h, steps),
        head = e.h.spring - e.h.low < 1e-4 ? line : line.slice(1, -1);
      for (let k = 0; k + 1 < head.length; k++) {
        const [a, p] = head[k],
          [b, q] = head[k + 1];
        if (b - a > 1e-5) quad4(out, slot, F.P(a, p, d), F.P(b, q, d), F.P(b, top, d), F.P(a, top, d), color);
      }
      y = top;
    });
  }
  put(u, u1, y0, y1);
}
/** The strip between two outlines (a reveal when they are the same line at two depths, else a moulding's face). */
export function strip(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++) quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}
/** An outline filled in. */
export function pane(out, slot, F, line, d, color, kind = 'pointed') {
  if (kind === 'foil' || kind === 'cusped') {
    const [a, b] = [line[0], line.at(-1)],
      m = [(a[0] + b[0]) / 2, Math.min(a[1], b[1])];
    for (let i = 0; i + 1 < line.length; i++) tri(out, slot, F.P(...m, d), F.P(...line[i + 1], d), F.P(...line[i], d), color);
    return;
  }
  fan(out, slot, line.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);
}
/** A flat moulding round an opening, `wide` broad and `d` proud of the wall, with its outer edge. */
export function surround(out, slot, F, hole, wide, d, color, steps = 4, { edge = 1 } = {}) {
  const a = arch(grown(hole, wide), steps),
    b = arch(hole, steps);
  strip(out, slot, F, a, b, d, d, color);
  if (edge) strip(out, slot, F, a, a, 0, d, color);
  if (edge > 1) strip(out, slot, F, b, b, d, 0, color);
}
/** Glazing bars inside an outline: uprights at `us`, cross bars at `ys`. */
export function bars(out, slot, F, line, us, ys, w, d0, d1, color, { low = line[0][1] } = {}) {
  for (const u of us) stud(out, slot, F, u - w / 2, u + w / 2, low, headAt(line, u) - 0.01, d0, d1, color, { top: false });
  for (const y of ys) {
    const s = spanAt(line, y);
    if (s) stud(out, slot, F, s[0], s[1], y - w / 2, y + w / 2, d0, d1 - 0.004, color, { bottom: true });
  }
}
/** A plain raised or painted frame of lines round a rectangle on a wall. */
export function frame(out, slot, F, a, b, y, Y, w, d, color, { foot = true } = {}) {
  const put = (p, q, r, s) => (d > 0.03 ? stud(out, slot, F, p, q, r, s, 0, d, color, { bottom: true }) : flat(out, slot, F, p, q, r, s, d, color));
  put(a, a + w, y, Y);
  put(b - w, b, y, Y);
  put(a + w, b - w, Y - w, Y);
  if (foot) put(a + w, b - w, y, y + w);
}

/** A crest of merlons along a wall top: `shape` is half an outline [[u, y], ...] from the foot to the tip, in units of one merlon; no thickness makes them sheets. */
export function crest(out, slot, F, u0, u1, y, { step, high, thick = 0.14, shape = SPADE, color }, detail) {
  const n = Math.max(1, Math.round((u1 - u0) / step)),
    w = (u1 - u0) / n;
  if (detail < 2) {
    if (detail === 1) for (const k of [1, -1]) face(out, slot, [F.P(u0, y, (k * thick) / 2), F.P(u1, y, (k * thick) / 2), F.P(u1, y + high * 0.62, (k * thick) / 2), F.P(u0, y + high * 0.62, (k * thick) / 2)], outOf(F, k), color);
    return;
  }
  const half = detail === 3 ? shape : [[0.36, 0], [0.42, 0.55], [0, 1]];
  for (const i of range(n)) {
    const c = u0 + (i + 0.5) * w,
      right = half.map(([a, b]) => [c + a * w, y + b * high]),
      left = half.map(([a, b]) => [c - a * w, y + b * high]);
    for (let j = 0; j + 1 < half.length; j++)
      for (const k of [1, -1]) {
        const d = (k * thick) / 2,
          q = [left[j], right[j], right[j + 1], left[j + 1]].map(([u, v]) => F.P(u, v, d));
        face(out, slot, half[j + 1][0] < 1e-6 ? q.slice(0, 3) : q, outOf(F, k), color);
      }
    if (detail === 3 && thick > 0)
      for (let j = 0; j + 1 < half.length; j++)
        for (const [s, k] of [[right, 1], [left, -1]]) {
          const e = [s[j + 1][1] - s[j][1], -(s[j + 1][0] - s[j][0])].map((v) => v * k);
          face(out, slot, [F.P(...s[j], thick / 2), F.P(...s[j], -thick / 2), F.P(...s[j + 1], -thick / 2), F.P(...s[j + 1], thick / 2)], [F.along[0] * e[0] , e[1], F.along[1] * e[0]], color);
        }
  }
}
/** A trefoil leaf on a neck. */
export const SPADE = [[0.3, 0], [0.2, 0.2], [0.47, 0.42], [0.4, 0.58], [0.17, 0.66], [0, 1]];

/** A balustrade: plinth, rail and turned (or square) balusters between u0 and u1, d is its middle line. */
export function balustrade(out, slot, F, u0, u1, y, high, color, detail, { d = 0, thick = 0.22, step = 0.34, r = 0.08, sides = 4, dark = color, piers = [] } = {}) {
  const S = shift(F, d);
  if (detail < 2) return stud2(out, slot, S, u0, u1, y, y + high, thick * 0.8, color);
  if (detail === 2) {
    // Seen from the street: a rail over a shaded screen.
    for (const k of [1, -1]) face(out, slot, [[u0, y], [u1, y], [u1, y + high * 0.84], [u0, y + high * 0.84]].map(([u, v]) => S.P(u, v, k * thick * 0.3)), outOf(F, k), dark);
    return stud2(out, slot, S, u0, u1, y + high * 0.82, y + high, thick * 1.15, color, true);
  }
  stud2(out, slot, S, u0, u1, y, y + high * 0.14, thick, color);
  stud2(out, slot, S, u0, u1, y + high * 0.84, y + high, thick * 1.15, color, true);
  for (const p of piers) stud2(out, slot, S, p - thick, p + thick, y, y + high * 1.04, thick * 1.5, color);
  const n = Math.max(1, Math.round((u1 - u0) / step)),
    w = (u1 - u0) / n;
  for (const i of range(n)) {
    const u = u0 + (i + 0.5) * w;
    if (piers.some((p) => Math.abs(p - u) < thick + r)) continue;
    const [x, , z] = S.P(u, 0, 0),
      a = y + high * 0.14,
      b = y + high * 0.84,
      h = b - a;
    turn(out, slot, [x, z], sides === 4 ? [[a, r * 0.8], [a + h * 0.35, r * 1.3], [b, r * 0.7]] : [[a, r], [a + h * 0.3, r * 1.25], [a + h * 0.7, r * 0.6], [b, r]], sides, color, { capTop: false, rotation: Math.PI / sides + Math.atan2(F.along[1], F.along[0]) });
  }
}
/** A box standing on a line: `thick` across it. */
export function stud2(out, slot, F, a, b, y, Y, thick, color, bottom = false) {
  stud(out, slot, F, a, b, y, Y, -thick / 2, thick / 2, color, { bottom });
  quad4(out, slot, F.P(b, y, -thick / 2), F.P(a, y, -thick / 2), F.P(a, Y, -thick / 2), F.P(b, Y, -thick / 2), color);
}

/** A straight flight on a facade: from y0 at distance d1 up to y1 at d0. */
export function stairs(out, slot, F, u0, u1, y0, y1, d0, d1, n, color, foot = -1.2) {
  for (const i of range(n)) {
    const y = mix(y0, y1, i / n),
      Y = mix(y0, y1, (i + 1) / n),
      d = mix(d1, d0, i / n),
      e = mix(d1, d0, (i + 1) / n);
    flat(out, slot, F, u0, u1, i ? y : foot, Y, d, color);
    quad4(out, slot, F.P(u0, Y, d), F.P(u1, Y, d), F.P(u1, Y, e), F.P(u0, Y, e), color);
    quad4(out, slot, F.P(u0, foot, e), F.P(u0, foot, d), F.P(u0, Y, d), F.P(u0, Y, e), color);
    quad4(out, slot, F.P(u1, foot, d), F.P(u1, foot, e), F.P(u1, Y, e), F.P(u1, Y, d), color);
  }
}

/** A classical column: plinth, base, tapering shaft and a plain capital under a square slab. */
export function column(out, slot, [x, z], y, Y, r, color, detail, { sides = pick(detail, 4, 5, 8, 16), abacus = r * 2.7, square = false } = {}) {
  if (square) {
    const h = r;
    block(out, slot, x - h, z - h, x + h, z + h, y, Y, color, { top: false });
    if (detail > 1) {
      block(out, slot, x - h * 1.2, z - h * 1.2, x + h * 1.2, z + h * 1.2, y, y + r * 1.1, color);
      block(out, slot, x - h * 1.22, z - h * 1.22, x + h * 1.22, z + h * 1.22, Y - r * 1.1, Y, color, { bottom: true, top: false });
    }
    return;
  }
  if (detail < 2) return turn(out, slot, [x, z], [[y, r], [Y, r * 0.88]], sides, color, { capTop: false, rotation: Math.PI / sides });
  block(out, slot, x - r * 1.4, z - r * 1.4, x + r * 1.4, z + r * 1.4, y, y + r * 0.6, color);
  turn(out, slot, [x, z], detail === 3 ? [[y + r * 0.6, r * 1.32], [y + r * 0.95, r * 1.32], [y + r * 1.15, r], [mix(y, Y, 0.35), r], [Y - r * 1.5, r * 0.84], [Y - r * 1.4, r * 0.98], [Y - r * 1.2, r * 0.86], [Y - r * 0.7, r * 1.22]] : [[y + r * 0.6, r * 1.15], [y + r, r], [Y - r * 0.7, r * 0.86]], sides, color, { capTop: false, rotation: Math.PI / sides });
  block(out, slot, x - abacus / 2, z - abacus / 2, x + abacus / 2, z + abacus / 2, Y - r * 0.7, Y, color, { bottom: true });
}

/**
 * A hipped roof over a rectangle with thick eaves: `over` past the walls, `ridge` height, hips running at the slope of the
 * long sides unless `run` (how far the ridge ends stand in from the short walls) says otherwise.
 */
export function hipped(out, slot, x0, z0, x1, z1, eave, ridge, color, { over = 0.6, thick = 0.18, run, soffit = color, soffitSlot = slot, tint = color } = {}) {
  const [a, b, c, d] = [x0 - over, z0 - over, x1 + over, z1 + over],
    wide = c - a >= d - b,
    r = run === undefined ? Math.min(c - a, d - b) / 2 : run + over;
  const m = wide ? (b + d) / 2 : (a + c) / 2,
    p = wide ? [a + r, ridge, m] : [m, ridge, b + r],
    q = wide ? [c - r, ridge, m] : [m, ridge, d - r];
  const A = [a, eave, b],
    B = [c, eave, b],
    C = [c, eave, d],
    D = [a, eave, d];
  if (wide) {
    face(out, slot, [D, C, q, p], UP, color);
    face(out, slot, [A, B, q, p], UP, color);
    face(out, slot, [A, D, p], UP, tint);
    face(out, slot, [B, C, q], UP, tint);
  } else {
    face(out, slot, [A, D, q, p], UP, color);
    face(out, slot, [B, C, q, p], UP, color);
    face(out, slot, [A, B, p], UP, tint);
    face(out, slot, [D, C, q], UP, tint);
  }
  if (thick > 0) {
    mould(out, soffitSlot, rect(a, b, c, d), [[0, eave - thick], [0, eave]], soffit);
    face(out, soffitSlot, [A, B, C, D].map(([x, , z]) => [x, eave - thick, z]), DOWN, soffit);
  }
  return { p, q };
}

/** A gable roof along an axis with thick edges. `axis` 'x' or 'z'; the end walls are the caller's. */
export function gabled(out, slot, axis, from, to, mid, half, eave, ridge, color, { over = 0.5, thick = 0.2, edge = color, edgeSlot = slot } = {}) {
  const drop = (over * (ridge - eave)) / half,
    P = (l, w, y) => (axis === 'x' ? [l, y, mid + w] : [mid + w, y, l]),
    [a, b] = [from, to];
  for (const s of SIDES) {
    const e = s * (half + over),
      y = eave - drop;
    face(out, slot, [P(a, e, y), P(b, e, y), P(b, 0, ridge), P(a, 0, ridge)], UP, color);
    face(out, edgeSlot, [P(a, e, y - thick), P(b, e, y - thick), P(b, 0, ridge - thick), P(a, 0, ridge - thick)], DOWN, edge);
    face(out, edgeSlot, [P(a, e, y - thick), P(b, e, y - thick), P(b, e, y), P(a, e, y)], axis === 'x' ? [0, 0, s] : [s, 0, 0], edge);
    for (const [l, k] of [[a, -1], [b, 1]]) face(out, edgeSlot, [P(l, e, y - thick), P(l, e, y), P(l, 0, ridge), P(l, 0, ridge - thick)], axis === 'x' ? [k, 0, 0] : [0, 0, k], edge);
  }
}

/** A builder that draws into a turned frame: plan point (x, z) goes to (ox, oz) + x along [cos a, sin a] + z along [-sin a, cos a]. Heights above
 * `from` may be squeezed on the way. */
export function placed(out, ox, oz, a, { squeeze = 1, from = 0 } = {}) {
  const c = Math.cos(a),
    s = Math.sin(a),
    high = (y) => (y > from ? from + (y - from) * squeeze : y),
    p = ([x, y, z]) => [ox + x * c - z * s, high(y), oz + x * s + z * c],
    n = ([x, y, z]) => {
      const v = y / squeeze,
        l = Math.hypot(x, v, z);
      return [(x * c - z * s) / l, v / l, (x * s + z * c) / l];
    },
    r = ([x, z]) => [ox + x * c - z * s, oz + x * s + z * c];
  return {
    addTriangle: (slot, ref, pts, q, uv, color) => out.addTriangle(slot, ref, pts.map(p), n(q), uv, color),
    addQuad: (slot, ref, pts, q, uv, color) => out.addQuad(slot, ref, pts.map(p), n(q), uv, color),
    addConvexPolygon: (slot, ref, pts, q, uv, color) => out.addConvexPolygon(slot, ref, pts.map(p), n(q), uv, color),
    addCap: (slot, ref, ring, holes, height, q, uv, color) => out.addCap(slot, ref, ring.map(r), holes.map((h) => h.map(r)), (...at) => high(height(...at)), n(q), uv, color),
  };
}

/** Height of a bowed cornice at s, -1 at one end of the wall and 1 at the other. */
export const bowed = (y, rise, s) => y + rise * (1 - s * s);

/**
 * A four-sided body lofted through rings { a, b, y, ra, rb, color?, slot? }: half sizes along x and z, the height of the corners
 * and how far the edges on the +-z (ra) and +-x (rb) sides bow up in the middle. A ring's colour is that of the surface below it.
 */
export function loft(out, slot, [cx, cz], rings, color, n) {
  const side = (r, k, s) => {
    const y = bowed(r.y, (k % 2 ? r.rb : r.ra) ?? 0, s);
    return k === 0 ? [cx + r.a * s, y, cz + r.b] : k === 1 ? [cx + r.a, y, cz - r.b * s] : k === 2 ? [cx - r.a * s, y, cz - r.b] : [cx - r.a, y, cz + r.b * s];
  };
  for (let j = 0; j + 1 < rings.length; j++) {
    const p = rings[j],
      q = rings[j + 1],
      flat4 = !(p.ra || p.rb || q.ra || q.rb),
      m = flat4 ? 1 : n;
    for (const k of range(4)) for (const i of range(m)) {
      const s = -1 + (2 * i) / m,
        S = -1 + (2 * (i + 1)) / m,
        [a, b, c, d] = [side(p, k, s), side(p, k, S), side(q, k, S), side(q, k, s)];
      const own = q.slot ?? slot,
        tint = q.color ?? color;
      if (Math.hypot(c[0] - d[0], c[2] - d[2]) < 1e-4) tri(out, own, a, b, c, tint);
      else quad4(out, own, a, b, c, d, tint);
    }
  }
}
/** The strip between two curves over a wall, each a function of s in -1..1 giving a height. */
export function between(out, slot, F, u0, u1, low, high, n, d, color, dHigh = d) {
  for (const i of range(n)) {
    const s = -1 + (2 * i) / n,
      S = -1 + (2 * (i + 1)) / n,
      u = mix(u0, u1, i / n),
      U = mix(u0, u1, (i + 1) / n);
    quad4(out, slot, F.P(u, low(s), d), F.P(U, low(S), d), F.P(U, high(S), dHigh), F.P(u, high(s), dHigh), color);
  }
}
