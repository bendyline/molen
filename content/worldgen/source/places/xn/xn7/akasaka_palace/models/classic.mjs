/**
 * Parts of a stone palace of the nineteenth century, for recipes that put a long classical front together
 * bay by bay: courses that follow a path round its corners, walls with real openings, sashes, engaged
 * columns, balustrades, pediments and low hipped roofs. Nothing here knows a particular palace.
 * Levels as in every recipe here: 0 skyline, 1 district, 2 street, 3 closeup. A wall runs from a to b with
 * its outside on the left of nobody: along +X it looks to +Z, so a front goes from left to right.
 */
import { abox, fan, fbox, lathe, quad4, rgb, roundArch, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export { abox, fan, fbox, lathe, quad4, rgb, tri, wallFace };

export const pick = (detail, ...values) => values[detail];
export const flat = (out, slot, F, a, b, y, Y, d, color) => quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
/** The same path on the other side of x = 0, still running with its outside on the same hand. */
export const mirrored = (path) => path.map(([x, z]) => [-x, z]).reverse();

/** An opening's outline from its left foot over the head to its right foot, as [u, y]; a round head from `spring`. */
export function outline(u, half, low, spring, steps) {
  if (!steps) return [[u - half, low], [u - half, spring], [u + half, spring], [u + half, low]];
  return [[u - half, low], ...roundArch(half, steps).map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}
/** A wall panel u0..u1, y0..y1 with one hole in it. */
export function pierced(out, slot, F, [u0, u1], [y0, y1], hole, d, color) {
  const inner = hole.slice(1, -1),
    [left, low] = hole[0],
    right = hole.at(-1)[0];
  if (left > u0 + 0.01) flat(out, slot, F, u0, left, y0, y1, d, color);
  if (u1 > right + 0.01) flat(out, slot, F, right, u1, y0, y1, d, color);
  if (low > y0 + 0.01) flat(out, slot, F, left, right, y0, low, d, color);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    if (b - a > 1e-3) quad4(out, slot, F.P(a, y, d), F.P(b, Y, d), F.P(b, y1, d), F.P(a, y1, d), color);
  }
}
/** The sides of an opening from the wall's face at dA back to dB, sill included. */
export function reveal(out, slot, F, hole, dA, dB, color, sill = true) {
  const n = hole.length;
  for (let i = 0; i < n - (sill ? 0 : 1); i++) {
    const a = hole[i],
      b = hole[(i + 1) % n];
    if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) > 1e-3) quad4(out, slot, F.P(...a, dA), F.P(...a, dB), F.P(...b, dB), F.P(...b, dA), color);
  }
}
/** The outline filled in. */
export const pane = (out, slot, F, hole, d, color) => {
  const p = hole.slice().reverse().filter(([u, y], i, all) => !i || Math.abs(u - all[i - 1][0]) + Math.abs(y - all[i - 1][1]) > 1e-3);
  if (p.length === 4) quad4(out, slot, ...p.map(([u, y]) => F.P(u, y, d)), color);
  else fan(out, slot, p.map(([u, y]) => F.P(u, y, d)), color);
};
/** A flat ring between two outlines of the same count. */
export function band(out, slot, F, a, b, d, color, edge = false) {
  for (let i = 0; i + 1 < a.length; i++) {
    quad4(out, slot, F.P(...b[i], d), F.P(...a[i], d), F.P(...a[i + 1], d), F.P(...b[i + 1], d), color);
    if (edge) quad4(out, slot, F.P(...b[i], 0), F.P(...b[i], d), F.P(...b[i + 1], d), F.P(...b[i + 1], 0), color);
  }
}
/** A window with white sashes: { u, half, low, spring, round }. The closeup cuts the wall; others lay it on. */
export function sash(out, detail, F, w, wall, { stone, glass, frame, depth = 0.34, slot = 'stone', bars = [0.62] }) {
  const steps = w.round ? pick(detail, 0, 0, 4, 8) : 0,
    top = w.spring + (w.round ? w.half : 0),
    hole = outline(w.u, w.half, w.low, w.spring, steps);
  if (detail < 2) return flat(out, 'glass', F, w.u - w.half, w.u + w.half, w.low, w.round ? w.spring + w.half * 0.75 : top, 0.06, w.mean ?? glass);
  if (detail === 2) return pane(out, 'glass', F, hole, 0.06, w.mean ?? glass);
  pierced(out, slot, F, wall.u, wall.y, hole, 0, stone);
  reveal(out, slot, F, hole, 0, -depth, stone);
  pane(out, 'glass', F, hole, -depth, glass);
  const t = 0.09;
  band(out, 'paint', F, outline(w.u, w.half - t, w.low, w.round ? w.spring : w.spring - t, steps), hole, -depth + 0.05, frame);
  flat(out, 'paint', F, w.u - 0.05, w.u + 0.05, w.low, top - 0.03, -depth + 0.05, frame);
  for (const b of w.round ? [0, ...(w.tall ? [-0.75] : [])] : bars) {
    const y = w.round ? w.spring + b : w.low + (top - w.low) * b;
    flat(out, 'paint', F, w.u - w.half + 0.02, w.u + w.half - 0.02, y - 0.05, y + 0.05, -depth + 0.06, frame);
  }
}
/** An engaged column or a pilaster in front of a wall, on a pedestal, under a scrolled capital. */
export function engaged(out, detail, F, u, y, Y, r, color, { base = null, d = 0.1, square = false } = {}) {
  if (base !== null) fbox(out, 'trim', F, u - r * 1.45, u + r * 1.45, base, y, 0, d + r * 1.35, color);
  if (detail < 3 || square) fbox(out, 'trim', F, u - r * 0.94, u + r * 0.94, y, Y, 0, d + r * (square ? 0.4 : 0.85), color);
  else {
    const m = 5,
      ring = (h, s) => Array.from({ length: m + 1 }, (_, i) => { const a = (i / m) * Math.PI; return F.P(u + Math.cos(a) * r * s, h, d + Math.sin(a) * r * s); });
    const rows = [ring(y, 1.25), ring(y + r * 0.7, 1.2), ring(y + r * 0.8, 1), ring(Y - r * 1.1, 0.88)];
    for (let k = 0; k < 3; k++) for (let i = 0; i < m; i++) quad4(out, 'trim', rows[k][i + 1], rows[k][i], rows[k + 1][i], rows[k + 1][i + 1], color);
    for (const s of [-1, 1]) quad4(out, 'trim', F.P(u + s * r, y, s > 0 ? d : 0), F.P(u + s * r, y, s > 0 ? 0 : d), F.P(u + s * r * 0.9, Y, s > 0 ? 0 : d), F.P(u + s * r * 0.9, Y, s > 0 ? d : 0), color);
  }
  if (detail > 1) fbox(out, 'trim', F, u - r * 1.4, u + r * 1.4, Y - r * 1.1, Y - r * 0.3, 0, d + r * (square ? 0.6 : 1.15), color, { bottom: detail > 2 });
}
/** A free column. */
export function column(out, detail, x, z, y, Y, r, color) {
  const n = pick(detail, 4, 4, 6, 12),
    turn = Math.PI / n;
  if (detail < 3) lathe(out, 'trim', [x, z], [[y, r, r], [Y, r * 0.9, r * 0.9]], n, color, { capTop: false, rotation: turn });
  else lathe(out, 'trim', [x, z], [[y, r * 1.3, r * 1.3], [y + r * 0.6, r * 1.25, r * 1.25], [y + r * 0.75, r, r], [Y - r * 1.2, r * 0.87, r * 0.87], [Y - r * 0.9, r * 1.05, r * 1.05]], n, color, { capTop: false, rotation: turn });
  if (detail > 1) abox(out, 'trim', [x - r * 1.35, Y - r * 0.95, z - r * 1.1], [x + r * 1.35, Y, z + r * 1.1], color, { bottom: detail > 2 });
}

/** The path moved out by d, its corners mitred. */
export function shifted(path, d, closed = false) {
  const n = path.length,
    normal = (i) => { const a = path[i], b = path[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  return path.map((p, i) => {
    const a = normal(closed ? (i + n - 1) % n : Math.max(0, i - 1)),
      b = normal(closed ? i : Math.min(n - 2, i)),
      k = 1 + a[0] * b[0] + a[1] * b[1],
      t = k < 0.3 ? 1 : 1 / k;
    return [p[0] + (a[0] + b[0]) * d * t, p[1] + (a[1] + b[1]) * d * t];
  });
}
/** A course along a path: profile [[d, y], …] from its lower inner edge out and up to its upper inner edge. */
export function course(out, slot, path, profile, color, { closed = false, ends = false } = {}) {
  const lines = profile.map(([d]) => shifted(path, d, closed)),
    n = closed ? path.length : path.length - 1;
  for (let k = 0; k + 1 < profile.length; k++) {
    const [A, B, y, Y] = [lines[k], lines[k + 1], profile[k][1], profile[k + 1][1]];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % path.length;
      quad4(out, slot, [A[i][0], y, A[i][1]], [A[j][0], y, A[j][1]], [B[j][0], Y, B[j][1]], [B[i][0], Y, B[i][1]], color);
    }
  }
  if (ends && !closed) for (const e of [0, path.length - 1]) {
    const p = profile.map(([, y], k) => [lines[k][e][0], y, lines[k][e][1]]);
    fan(out, slot, e ? p : p.reverse(), color);
  }
}
/** Plain walls along a path. */
export const walls = (out, slot, path, y, Y, color, closed = false) => course(out, slot, path, [[0, y], [0, Y]], color, { closed });

/** A balustrade along one side a-b: posts at both ends and at every bay, balusters between (closeup). */
export function balustrade(out, detail, a, b, y, h, n, color, { back = true, post = 0.42, shade = color, per = 5, thick = 0.32 } = {}) {
  const F = wallFace(a, b),
    w = F.length / n;
  if (detail < 2) {
    flat(out, 'trim', F, 0, F.length, y, y + h, 0, color);
    if (back) flat(out, 'trim', wallFace(b, a), 0, F.length, y, y + h, thick, shade);
    quad4(out, 'trim', F.P(0, y + h, 0), F.P(F.length, y + h, 0), F.P(F.length, y + h, -thick), F.P(0, y + h, -thick), color);
    return;
  }
  if (detail < 3) {
    flat(out, 'trim', F, 0, F.length, y, y + h, 0, shade);
    if (back) flat(out, 'trim', wallFace(b, a), 0, F.length, y, y + h, thick, shade);
    fbox(out, 'trim', F, 0, F.length, y + h - 0.2, y + h, -thick, 0.05, color);
    return;
  }
  fbox(out, 'trim', F, 0, F.length, y, y + h * 0.2, -thick, 0, color);
  fbox(out, 'trim', F, 0, F.length, y + h * 0.82, y + h, -thick - 0.05, 0.05, color, { bottom: true });
  for (let i = 0; i <= n; i++) fbox(out, 'trim', F, Math.max(0, w * i - post), Math.min(F.length, w * i + post), y + h * 0.2, y + h * 0.82, -thick, 0.03, color);
  for (let i = 0; i < n; i++) {
    const m = Math.max(1, Math.round(((w - 2 * post) / 2.6) * per));
    for (let k = 0; k < m; k++) {
      const p = F.P(w * i + post + ((w - 2 * post) * (k + 0.5)) / m, 0, -thick / 2);
      lathe(out, 'trim', [p[0], p[2]], [[y + h * 0.2, 0.12, 0.12], [y + h * 0.82, 0.07, 0.07]], 4, shade, { capTop: false, rotation: Math.PI / 4 });
    }
  }
}
/** A pediment over u ± half on a front: raking mouldings, a carved field, its roof running back. */
export function pediment(out, detail, F, u, half, y, rise, d, back, stone, field, roof) {
  const A = F.P(u - half, y, d),
    B = F.P(u + half, y, d),
    C = F.P(u, y + rise, d),
    t = 0.42;
  const Ab = F.P(u - half, y, back),
    Bb = F.P(u + half, y, back),
    Cb = F.P(u, y + rise, back);
  quad4(out, roof[0], A, C, Cb, Ab, roof[1]);
  quad4(out, roof[0], C, B, Bb, Cb, roof[1]);
  if (detail < 2) return tri(out, 'stone', A, B, C, stone);
  const s = t / rise,
    a = F.P(u - half * (1 - s * 2.2), y, d),
    b = F.P(u + half * (1 - s * 2.2), y, d),
    c = F.P(u, y + rise - t * 1.15, d);
  quad4(out, 'trim', A, a, c, C, stone);
  quad4(out, 'trim', b, B, C, c, stone);
  const g = 0.3,
    in3 = (p) => p.map((v, i) => v - F.P(0, 0, 1)[i] * g + F.P(0, 0, 0)[i] * g);
  const [ai, bi, ci] = [in3(a), in3(b), in3(c)];
  tri(out, 'stone', ai, bi, ci, field);
  quad4(out, 'trim', ai, ci, c, a, stone);
  quad4(out, 'trim', ci, bi, b, c, stone);
  if (detail < 3) return;
  // A shield and its supporters, as low relief.
  const at = (x, h) => F.P(u + x * half, y + h * rise, d - g + 0.12);
  fan(out, 'trim', [at(-0.13, 0.2), at(0, 0.08), at(0.13, 0.2), at(0.13, 0.58), at(0, 0.7), at(-0.13, 0.58)], stone);
  for (const e of [-1, 1]) for (const [x0, x1, h0, h1] of [[0.16, 0.32, 0.48, 0.34], [0.33, 0.48, 0.32, 0.2], [0.49, 0.62, 0.2, 0.1]]) {
    const q = [at(e * x0, 0.04), at(e * x1, 0.04), at(e * x1, h1), at(e * x0, h0)];
    quad4(out, 'trim', ...(e < 0 ? q.reverse() : q), stone);
  }
}
/** A roof standing on [x0, z0, x1, z1] at y and closing to [X0, Z0, X1, Z1] at Y: a hip, a ridge or a flat top. */
export function frustum(out, slot, [x0, z0, x1, z1], y, [X0, Z0, X1, Z1], Y, color, { top = true, topColor = color } = {}) {
  const a = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]].map(([x, z]) => [x, y, z]),
    b = [[X0, Z1], [X1, Z1], [X1, Z0], [X0, Z0]].map(([x, z]) => [x, Y, z]);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    if (Math.hypot(b[i][0] - b[j][0], b[i][2] - b[j][2]) < 1e-3) tri(out, slot, a[i], a[j], b[j], color);
    else quad4(out, slot, a[i], a[j], b[j], b[i], color);
  }
  if (top && X1 - X0 > 0.01 && Z1 - Z0 > 0.01) quad4(out, slot, ...b, topColor);
}
