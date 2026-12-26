/**
 * Marble terraces of Beijing's palace style: moulded tiers along an outline, balustrades with cloud-headed posts that
 * also run down beside stairs, and flights with a carved ramp in the middle. Built on wa.mjs. An outline runs as
 * wa.mjs' around() does: along the front to +x, up the right side, back along the rear.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { flat, lathe, patch, pick, quad, side, slab } from './wa.mjs';

/** One tier: its moulded face from y0 to y1 along the closed outline `pts`, and its floor as rectangles. */
export function tier(out, f, pts, tops, y0, y1, detail, c, { deep = 0 } = {}) {
  const n = pts.length,
    h = y1 - y0,
    dir = pts.map((p, i) => {
      const q = pts[(i + 1) % n],
        l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      return [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    }),
    turn = (i) => Math.sign(dir[(i + n - 1) % n][1] * dir[i][0] - dir[(i + n - 1) % n][0] * dir[i][1]);
  const rows = pick(
    detail,
    [[-deep, 0, 0], [h, 0, 0]],
    [[-deep, 0, 0], [h, 0, 0]],
    [[-deep, 0.08, 0], [h * 0.24, 0.08, 1], [h * 0.76, -0.06, 0], [h * 0.76, 0.1, 1], [h, 0.1, 0]],
    [[-deep, 0.12, 0], [h * 0.18, 0.12, 1], [h * 0.32, -0.08, 0], [h * 0.64, -0.08, 1], [h * 0.8, 0.12, 1], [h, 0.12, 0]],
  );
  pts.forEach((p, i) => {
    const S = side(f, p, pts[(i + 1) % n]),
      [a, b] = [turn(i), turn((i + 1) % n)];
    for (let j = 0; j + 1 < rows.length; j++) {
      const [v, d, m] = rows[j],
        [w, e] = rows[j + 1];
      quad(out, 'stone', f, S.q(-a * d, y0 + v, d), S.q(S.length + b * d, y0 + v, d), S.q(S.length + b * e, y0 + w, e), S.q(-a * e, y0 + w, e), m ? c.marble : c.stone);
    }
    if (detail > 1) quad(out, 'stone', f, S.q(-a * 0.12, y1, 0.12), S.q(S.length + b * 0.12, y1, 0.12), S.q(S.length + b * -0.45, y1, -0.45), S.q(a * 0.45, y1, -0.45), c.marble);
  });
  const w = detail > 1 ? 0.45 : 0;
  for (const [x0, z0, x1, z1] of tops) quad(out, 'stone', f, [x0 + w, y1, z1 - w], [x1 - w, y1, z1 - w], [x1 - w, y1, z0 + w], [x0 + w, y1, z0 + w], c.pave);
}

/** A balustrade from a to b, each [x, z, y]: it follows a slope beside stairs. `spout` hangs dragon heads below. */
export function rail(out, f, a, b, detail, c, { gap = 2.15, first = true, last = true, spout = 0 } = {}) {
  if (detail < 1) return;
  const S = side(f, [a[0], a[1]], [b[0], b[1]]),
    L = S.length,
    Y = (u) => a[2] + ((b[2] - a[2]) * u) / L,
    strip = (v0, v1, w, col, under) => {
      for (const [d, p, q] of [[w, 0, L], [-w, L, 0]]) quad(out, 'stone', f, S.q(p, Y(p) + v0, d), S.q(q, Y(q) + v0, d), S.q(q, Y(q) + v1, d), S.q(p, Y(p) + v1, d), col);
      quad(out, 'stone', f, S.q(0, Y(0) + v1, w), S.q(L, Y(L) + v1, w), S.q(L, Y(L) + v1, -w), S.q(0, Y(0) + v1, -w), col);
      if (under) quad(out, 'stone', f, S.q(0, Y(0) + v0, -w), S.q(L, Y(L) + v0, -w), S.q(L, Y(L) + v0, w), S.q(0, Y(0) + v0, w), col);
    };
  if (detail < 2) return quad(out, 'stone', f, S.q(0, Y(0), 0), S.q(L, Y(L), 0), S.q(L, Y(L) + 0.85, 0), S.q(0, Y(0) + 0.85, 0), c.marble);
  const n = Math.max(1, Math.round(L / (detail === 3 ? gap : gap * 2)));
  if (detail === 2) strip(0, 0.78, 0.08, c.marble);
  else {
    strip(0, 0.5, 0.08, c.marble);
    strip(0.66, 0.82, 0.09, c.marble, true);
  }
  for (let j = first ? 0 : 1; j <= (last ? n : n - 1); j++) {
    const u = (L * j) / n,
      w = 0.13,
      y = Y(u);
    slab(out, 'stone', S, u - w, u + w, y - 0.02, y + 0.98, -w, w, c.marble, { bottom: false, top: detail === 2 });
    if (detail < 3) continue;
    const q = S.q(u, 0, 0);
    lathe(out, 'stone', f.xz(q[0], q[2]), [[f.y + y + 0.98, 0.12, 0.12], [f.y + y + 1.04, 0.145, 0.145], [f.y + y + 1.42, 0.13, 0.13]], 5, c.marble);
    if (spout) {
      const t = S.q(u, y - spout, 0.72);
      for (const [p, r] of [[S.q(u - 0.13, y - spout - 0.1, 0.24), S.q(u, y - spout + 0.12, 0.24)], [S.q(u, y - spout + 0.12, 0.24), S.q(u + 0.13, y - spout - 0.1, 0.24)], [S.q(u + 0.13, y - spout - 0.1, 0.24), S.q(u - 0.13, y - spout - 0.1, 0.24)]]) patch(out, 'stone', f, p, t, r, r, c.stone);
    }
    if (j < n) {
      const m = u + L / n / 2;
      for (const d of [0.05, -0.05]) quad(out, 'stone', f, S.q(m - 0.2 * Math.sign(d), Y(m) + 0.48, d), S.q(m + 0.2 * Math.sign(d), Y(m) + 0.48, d), S.q(m + 0.12 * Math.sign(d), Y(m) + 0.68, d), S.q(m - 0.12 * Math.sign(d), Y(m) + 0.68, d), c.marble);
    }
  }
}
/**
 * A flight from the edge z0 at y0 down to y1, before (`facing` 1) or behind (-1) its terrace, between two rails that end
 * in scroll stones. `ramp` is the half width of the carved slab in the middle.
 */
export function stair(out, f, x, half, z0, y0, y1, detail, c, { run = 0.36, rise = 0.145, ramp = 0, facing = 1, rails = true } = {}) {
  if (detail < 1) return z0;
  const g = { ...f, p: (a, y, b) => f.p(x + a * facing, y, b * facing), xz: (a, b) => f.xz(x + a * facing, b * facing) },
    n = Math.round((y0 - y1) / rise),
    k = pick(detail, 1, 1, Math.ceil(n / 2), n),
    a0 = z0 * facing,
    z1 = a0 + n * run,
    [dz, dy] = [(z1 - a0) / k, (y0 - y1) / k];
  if (k === 1) quad(out, 'stone', g, [-half, y1, z1], [half, y1, z1], [half, y0, a0], [-half, y0, a0], c.marble);
  else
    for (let i = 0; i < k; i++) {
      const y = y0 - dy * (i + 1),
        z = a0 + dz * i;
      quad(out, 'stone', g, [-half, y, z], [half, y, z], [half, y + dy, z], [-half, y + dy, z], c.stone);
      quad(out, 'stone', g, [-half, y, z + dz], [half, y, z + dz], [half, y, z], [-half, y, z], c.marble);
    }
  if (ramp && detail > 1) quad(out, 'stone', g, [-ramp, y1 + 0.06, z1 + 0.1], [ramp, y1 + 0.06, z1 + 0.1], [ramp, y0 + 0.06, a0 + 0.02], [-ramp, y0 + 0.06, a0 + 0.02], c.carved ?? c.marble);
  for (const e of [-1, 1]) {
    // The cheek under the rail, a wall 0.36 m thick.
    const [p, q] = e > 0 ? [half, half + 0.36] : [-half - 0.36, -half];
    quad(out, 'stone', g, [p, y1 + 0.1, z1 + 0.25], [q, y1 + 0.1, z1 + 0.25], [q, y0 + 0.1, a0], [p, y0 + 0.1, a0], c.marble);
    const X = e > 0 ? q : p,
      I = e > 0 ? p : q,
      s = [[X, y1 - 0.5, z1 + 0.25], [X, y1 - 0.5, a0], [X, y0 + 0.1, a0], [X, y1 + 0.1, z1 + 0.25]],
      t = [[I, y1 + 0.1, z1 + 0.25], [I, y0 + 0.1, a0], [I, y1 - 0.5, a0], [I, y1 - 0.5, z1 + 0.25]];
    if (e < 0) for (const m of [s, t]) m.reverse();
    quad(out, 'stone', g, ...s, c.stone);
    if (detail > 1) quad(out, 'stone', g, ...t, c.stone);
    quad(out, 'stone', g, [p, y1 - 0.5, z1 + 0.25], [q, y1 - 0.5, z1 + 0.25], [q, y1 + 0.1, z1 + 0.25], [p, y1 + 0.1, z1 + 0.25], c.marble);
    if (!rails || detail < 2) continue;
    const m = (p + q) / 2,
      zE = z1 - 0.55;
    const yE = y0 + 0.1 + ((y1 - y0) * (zE - a0)) / (z1 + 0.25 - a0);
    rail(out, g, [m, zE, yE], [m, a0 + 0.05, y0 + 0.08], detail, c, { gap: 1.7, last: false });
    // The scroll stone at the foot.
    if (detail < 3) continue;
    const curl = [[0, 0.72], [0.3, 0.7], [0.42, 0.42], [0.62, 0.4], [0.72, 0.16], [0.74, 0]],
      B = side(g, [m, zE + 0.13], [m, zE + 0.13 + 1]);
    for (let i = 0; i + 1 < curl.length; i++) {
      const [[u, v], [u2, v2]] = [curl[i], curl[i + 1]],
        lo = (w) => y1 + 0.05 + Math.max(0, (yE - y1 - 0.1) * (1 - w / 0.7));
      for (const d of [0.09, -0.09]) {
        const Q = [B.q(u, lo(u), d), B.q(u2, lo(u2), d), B.q(u2, lo(u2) + v2, d), B.q(u, lo(u) + v, d)];
        if (d < 0) Q.reverse();
        patch(out, 'stone', g, ...Q, c.marble);
      }
      quad(out, 'stone', g, B.q(u, lo(u) + v, 0.09), B.q(u2, lo(u2) + v2, 0.09), B.q(u2, lo(u2) + v2, -0.09), B.q(u, lo(u) + v, -0.09), c.marble);
    }
  }
  return z1 * facing;
}
export { flat };
