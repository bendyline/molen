/**
 * Timber halls of Japan and their neighbours, in parts a recipe puts together: frames of their own for
 * every building, boxes and wall runs, the hollow roofs (hipped, hip-and-gable, gabled) with their thick
 * edges, rafters and ridges, railings, brackets and timber walls in bays.
 *
 * Taken over from the Senso-ji recipe (xn/xn7/senso_ji), with a painted fascia under the tiles of a roof's edge. Levels as in every recipe here: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export { lathe, quad4, rgb, tri };

export const EDGE = rgb('4e4136'),
  RIDGE = rgb('8d9296'),
  CAP = rgb('5b6066'),
  WOOD = rgb('5c4a3b'),
  DEEP = rgb('3d3128'),
  POST = rgb('66574a'),
  RAIL = rgb('b9b0a2'),
  RED = rgb('d2492b'),
  BRICKRED = rgb('a93a26'),
  WHITE = rgb('f0eae0'),
  GREEN = rgb('3f7a63'),
  GOLD = rgb('d8a640'),
  BRONZE = rgb('5f7a6c');
const EDGE_OF = { bark: EDGE, tile: CAP };

export const pick = (detail, ...values) => values[detail];

// ---------------------------------------------------------------------------------- frames

/** A place to build: centre (x, z), base height y, and the way its front faces. */
export function frame(x, z, y, [fx, fz] = [0, 1]) {
  const l = Math.hypot(fx, fz);
  const Z = [fx / l, fz / l],
    X = [Z[1], -Z[0]];
  const p = (a, h, b) => [x + X[0] * a + Z[0] * b, y + h, z + X[1] * a + Z[1] * b];
  return { p, xz: (a, b) => { const q = p(a, 0, b); return [q[0], q[2]]; }, y };
}
export const quad = (out, slot, f, a, b, c, d, color) => quad4(out, slot, f.p(...a), f.p(...b), f.p(...c), f.p(...d), color);
export const same = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 0.002;
export function patch(out, slot, f, a, b, c, d, color) {
  if (same(a, b)) return same(c, d) ? null : tri(out, slot, f.p(...a), f.p(...c), f.p(...d), color);
  if (same(c, d)) return tri(out, slot, f.p(...a), f.p(...b), f.p(...c), color);
  if (same(a, d)) return tri(out, slot, f.p(...a), f.p(...b), f.p(...c), color);
  if (same(b, c)) return tri(out, slot, f.p(...a), f.p(...b), f.p(...d), color);
  return quad(out, slot, f, a, b, c, d, color);
}
export function box(out, slot, f, [x0, y0, z0], [x1, y1, z1], color, { bottom = false, top = true, topSlot = slot, topColor = color } = {}) {
  quad(out, slot, f, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], color);
  quad(out, slot, f, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], color);
  quad(out, slot, f, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], color);
  quad(out, slot, f, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], color);
  if (top) quad(out, topSlot, f, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], topColor);
  if (bottom) quad(out, slot, f, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], color);
}
/** A wall from a to b in a frame, its face to the left of nobody: along +X it looks to +Z. */
export function side(f, a, b) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
    n = [-t[1], t[0]];
  return { length: L, q: (u, y, d) => [a[0] + t[0] * u + n[0] * d, y, a[1] + t[1] * u + n[1] * d], f };
}
export const around = (f, hx, hz) => [side(f, [-hx, hz], [hx, hz]), side(f, [hx, hz], [hx, -hz]), side(f, [hx, -hz], [-hx, -hz]), side(f, [-hx, -hz], [-hx, hz])];
export const flat = (out, slot, S, u0, u1, y0, y1, d, color) => quad(out, slot, S.f, S.q(u0, y0, d), S.q(u1, y0, d), S.q(u1, y1, d), S.q(u0, y1, d), color);
export function slab(out, slot, S, u0, u1, y0, y1, d0, d1, color, { bottom = true, top = true, ends = true } = {}) {
  flat(out, slot, S, u0, u1, y0, y1, d1, color);
  if (top) quad(out, slot, S.f, S.q(u0, y1, d1), S.q(u1, y1, d1), S.q(u1, y1, d0), S.q(u0, y1, d0), color);
  if (bottom) quad(out, slot, S.f, S.q(u0, y0, d0), S.q(u1, y0, d0), S.q(u1, y0, d1), S.q(u0, y0, d1), color);
  if (!ends) return;
  quad(out, slot, S.f, S.q(u1, y0, d1), S.q(u1, y0, d0), S.q(u1, y1, d0), S.q(u1, y1, d1), color);
  quad(out, slot, S.f, S.q(u0, y0, d0), S.q(u0, y0, d1), S.q(u0, y1, d1), S.q(u0, y1, d0), color);
}
export const post = (out, slot, f, x, z, y0, y1, r, n, color) =>
  lathe(out, slot, f.xz(x, z), [[f.y + y0, r, r], [f.y + y1, r, r]], n, color, { capTop: false, rotation: Math.PI / 4 });

// ---------------------------------------------------------------------------------- roofs

/**
 * The hollow curve of a Japanese roof: how far down it has come at s, 0 at the ridge and 1 at the eave.
 * Steep under the ridge, almost level at the eave.
 */
export const fall = (s, k) => s + k * s * (1 - s);

/** One slope: rows of points from the top down, each running the way its wall does. */
export function skin(out, slot, f, rows, color) {
  for (let j = 0; j + 1 < rows.length; j++)
    for (let i = 0; i + 1 < rows[j].length; i++) patch(out, slot, f, rows[j + 1][i], rows[j + 1][i + 1], rows[j][i + 1], rows[j][i], color);
}
/** The thick edge of a roof and its underside, back to the wall. */
export function eaves(out, slot, f, edge, inner, thick, edgeColor, under, { rafters = 0, line = null, fascia = null } = {}) {
  const low = edge.map(([x, y, z], i) => {
    const d = [inner[i][0] - x, inner[i][2] - z],
      l = Math.hypot(...d) || 1;
    return [x + (d[0] / l) * thick * 0.45, y - thick, z + (d[1] / l) * thick * 0.45];
  });
  if (fascia) {
    // Tiles over a painted fascia board.
    const mid = edge.map(([x, y, z], i) => [x + (low[i][0] - x) * 0.45, y - thick * 0.45, z + (low[i][2] - z) * 0.45]);
    skin(out, slot, f, [edge, mid], edgeColor);
    skin(out, 'paint', f, [mid, low], fascia);
  } else if (line) {
    // A copper gutter along the top of the edge.
    const mid = edge.map(([x, y, z], i) => [x + (low[i][0] - x) * 0.4, y - thick * 0.4, z + (low[i][2] - z) * 0.4]);
    skin(out, 'paint', f, [edge, mid], line);
    skin(out, slot, f, [mid, low], edgeColor);
  } else skin(out, slot, f, [edge, low], edgeColor);
  skin(out, under[0], f, [low, inner], under[1]);
  if (!rafters) return;
  // Rafters: pale-tipped strips just under the boards.
  for (let i = 0; i + 1 < low.length; i++) {
    const L = Math.hypot(low[i + 1][0] - low[i][0], low[i + 1][2] - low[i][2]),
      n = Math.max(1, Math.round(L / rafters));
    const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 0.07, a[2] + (b[2] - a[2]) * t];
    for (let m = 0; m < n; m++) {
      const a = (m + 0.28) / n,
        b = (m + 0.72) / n;
      const p = [mix(low[i], low[i + 1], a), mix(low[i], low[i + 1], b), mix(inner[i], inner[i + 1], b), mix(inner[i], inner[i + 1], a)];
      patch(out, under[0], f, p[3], p[2], p[1], p[0], under[2]);
    }
  }
}
/** Rows of points for one side of a roof with a rectangular top and eave; side 0 is the front. */
export function slopeRows(k, { hx, hz, tx, tz, yE, yT, sag, lift, still = false }, cols, rows, s0 = 0, s1 = 1) {
  const list = [];
  for (let j = 0; j <= rows; j++) {
    const s = s0 + ((s1 - s0) * j) / rows,
      X = tx + (hx - tx) * s,
      Z = tz + (hz - tz) * s,
      row = [];
    for (let i = 0; i <= cols; i++) {
      // More points toward the corners, where the eave turns up.
      const t = (i / cols) * 2 - 1,
        a = cols > 3 ? Math.sign(t) * (1 - Math.pow(1 - Math.abs(t), 1.35)) : t;
      const low = still && (k === 1 || (k === 0 ? a > 0 : k === 2 && a < 0));
      const y = yT - (yT - yE) * fall(s, sag) + (low ? 0 : lift * Math.pow(a, 4) * Math.pow(s, 3));
      row.push(k === 0 ? [X * a, y, Z] : k === 1 ? [X, y, -Z * a] : k === 2 ? [-X * a, y, -Z] : [-X, y, Z * a]);
    }
    list.push(row);
  }
  return list;
}
export const inset = (row, k, wx, wz, y) => row.map(([x, , z]) => (k % 2 ? [Math.sign(x) * wx, y, Math.max(-wz, Math.min(wz, z))] : [Math.max(-wx, Math.min(wx, x)), y, Math.sign(z) * wz]));

/** A square bar from a to b in a frame, for hips and ridges; `w` wide and `h` high over the line. */
export function bar(out, slot, f, a, b, w, h, color, drop = 0.15) {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1,
    n = [(-(b[2] - a[2]) / l) * (w / 2), ((b[0] - a[0]) / l) * (w / 2)];
  const q = (p, s, dy) => [p[0] + n[0] * s, p[1] + dy, p[2] + n[1] * s];
  quad(out, slot, f, q(a, 1, -drop), q(b, 1, -drop), q(b, 1, h), q(a, 1, h), color);
  quad(out, slot, f, q(b, -1, -drop), q(a, -1, -drop), q(a, -1, h), q(b, -1, h), color);
  quad(out, slot, f, q(a, 1, h), q(b, 1, h), q(b, -1, h), q(a, -1, h), color);
  quad(out, slot, f, q(b, 1, -drop), q(b, -1, -drop), q(b, -1, h), q(b, 1, h), color);
  quad(out, slot, f, q(a, -1, -drop), q(a, 1, -drop), q(a, 1, h), q(a, -1, h), color);
}
/** The tiled ridge with its ogre tiles, along local X (or Z). */
export function ridge(out, f, half, y, h, w, detail, { z = 0, x = 0, alongZ = false, slot = 'tile', color = RIDGE, cap = CAP, pale = rgb('a9adad') } = {}) {
  const P = (u, v) => (alongZ ? [x, v, z + u] : [x + u, v, z]);
  bar(out, slot, f, P(-half, y), P(half, y), w, h, color, 0.4);
  if (detail < 2) return;
  bar(out, slot, f, P(-half - 0.12, y + h), P(half + 0.12, y + h), w + 0.22, 0.14, cap, 0.02);
  for (const s of [-1, 1]) {
    bar(out, slot, f, P(s * (half - 0.05), y), P(s * (half + 0.3), y), w * 1.7, h * 1.12, cap, 0.35);
    if (detail === 3) bar(out, slot, f, P(s * (half - 0.02), y + h * 1.1), P(s * (half + 0.4), y + h * 1.55), w * 0.4, 0.12, cap, 0.12);
  }
  if (detail === 3) {
    // Paler openwork along the sides.
    const n = Math.round((half * 2) / 1.3);
    for (let i = 0; i < n; i++)
      for (const s of [-1, 1]) {
        const a = -half + ((i + 0.12) / n) * 2 * half,
          b = -half + ((i + 0.88) / n) * 2 * half,
          e = s * (w / 2 + 0.05);
        const q = (u, v) => (alongZ ? [x - e, v, z + u] : [x + u, v, z + e]);
        const [u, v] = s > 0 ? [a, b] : [b, a];
        quad(out, slot, f, q(u, y + h * 0.25), q(v, y + h * 0.25), q(v, y + h * 0.75), q(u, y + h * 0.75), pale);
      }
  }
}

/** A hipped roof, or a truncated one where another storey stands on it. */
export function hipped(out, slot, f, o, detail, { color, under, wall, thick = 0.4, rafters = 0, hips = true, cols, rows, edge = EDGE_OF[slot] ?? EDGE, hipColor = CAP, hipSlot = slot, line = null, fascia = null }) {
  const C = cols ?? pick(detail, 1, 2, 4, 8),
    R = rows ?? pick(detail, 1, 1, 2, 4);
  for (let k = 0; k < 4; k++) {
    const g = slopeRows(k, o, C, R);
    skin(out, slot, f, g, color);
    eaves(out, slot, f, g.at(-1), inset(g.at(-1), k, wall[0], wall[1], o.yE - thick + wall[2]), thick, edge, under, { rafters: detail === 3 ? rafters : 0, line, fascia: detail > 1 ? fascia : null });
    if (hips && detail > 1 && slot !== 'bark') {
      const steps = detail === 3 ? 3 : 1;
      for (let j = 0; j < steps; j++) {
        const r = slopeRows(k, o, 1, steps).map((row) => row[1]);
        bar(out, hipSlot, f, r[j], r[j + 1], 0.42, 0.3, hipColor);
      }
    }
  }
}


/**
 * A hip-and-gable roof (or, with `gable` 1, a plain gabled one), its ridge along local X. The upper
 * roof ends in a gable at x = ±gx; below it a skirt runs round all four sides. With `still` its +X end dies
 * into a larger roof: the eave keeps level there.
 */
export function irimoya(out, slot, f, { hx, hz, yE, yR, gx, gable = 0.55, sag = 0.3, lift = 0.35, verge = 0.5, still = false }, detail, { color, under, wall, thick = 0.4, rafters = 0, face = ['plaster', WHITE], board = EDGE, boardSlot = null, ornament = GOLD, edge = EDGE_OF[slot] ?? EDGE, hipColor = CAP, line = null, fascia = null, beams = ['wood', DEEP], grille = null, barge = 0.55 }) {
  const Y = (s) => yR - (yR - yE) * fall(s, sag);
  const C = pick(detail, 1, 1, 4, 8),
    R = pick(detail, 1, 1, 2, 4),
    U = pick(detail, 1, gable >= 1 && hz < 5 ? 1 : 2, 3, 5);
  const plain = gable >= 1,
    gv = gx + verge;
  for (const s of [1, -1]) {
    const up = [];
    for (let j = 0; j <= U; j++) {
      const t = (gable * j) / U,
        z = s * hz * t;
      const n = plain && detail > 1 ? C : 1;
      up.push(Array.from({ length: n + 1 }, (_, i) => {
        const a = (i / n) * 2 - 1;
        return [s * a * gv, Y(t) + (plain ? lift * Math.pow(a, 4) * Math.pow(t, 3) : 0), z];
      }));
    }
    skin(out, slot, f, up, color);
    if (plain) eaves(out, slot, f, up.at(-1), up.at(-1).map(([x]) => [x, yE - thick + wall[2], s * wall[1]]), thick, edge, under, { rafters: detail === 3 ? rafters : 0, fascia: detail > 1 ? fascia : null });
    // The underside of the verge, from the board back to the gable wall.
    if (detail > (plain || hz < 5 ? 2 : 1)) for (const e of [-1, 1]) for (let j = 0; j < U; j++) {
      const at = (k, x) => [e * x, Y((gable * k) / U) - 0.15, s * hz * ((gable * k) / U)],
        q = [at(j, gx - 0.1), at(j, gv), at(j + 1, gv), at(j + 1, gx - 0.1)];
      quad(out, under[0], f, ...(e * s > 0 ? q : q.reverse()), under[1]);
    }
    // Under a plain gable the hollow of the eave is closed at both ends.
    if (plain && detail > 2) for (const e of [-1, 1]) {
      const x = e * (gv - 0.03),
        q = [[x, yE - 0.02 + lift, s * hz], [x, yE - thick + lift, s * (hz - thick * 0.45)], [x, yE - thick + wall[2] - 0.02, s * wall[1]], [x, Y(wall[1] / hz), s * wall[1]]];
      quad(out, under[0], f, ...(e * s > 0 ? q : q.reverse()), under[1]);
    }
    // The barge boards.
    for (const e of [-1, 1]) {
      const b = up.map((row) => row.find((p) => Math.sign(p[0]) === e && Math.abs(Math.abs(p[0]) - gv) < 0.01));
      for (let j = 0; j + 1 < b.length; j++) {
        const d = [0, -barge, 0],
          q = (p, k) => [p[0] + e * 0.02 * k, p[1] + (k ? d[1] : 0), p[2]];
        const [m, n] = e * s > 0 ? [b[j + 1], b[j]] : [b[j], b[j + 1]];
        quad(out, boardSlot ?? (slot === 'bark' && board === EDGE ? 'bark' : board === EDGE ? 'wood' : 'paint'), f, q(m, 1), q(n, 1), q(n, 0), q(m, 0), board);
      }
    }
  }
  // The gable walls.
  for (const e of [-1, 1]) {
    const pts = [];
    for (let j = 0; j <= U; j++) pts.push([e * (gx - 0.05), Y((gable * j) / U) - 0.12, hz * ((gable * j) / U)]);
    const base = plain ? wall[3] ?? pts.at(-1)[1] : pts.at(-1)[1] - 0.05;
    const half = plain ? wall[1] : hz * gable;
    for (let j = 0; j < U; j++) {
      const [a, b] = [pts[j], pts[j + 1]].map((p) => [p[0], p[1], Math.min(p[2], half)]);
      for (const s of [1, -1]) {
        const A = [a[0], a[1], s * a[2]],
          B = [b[0], Math.max(b[1], base), s * b[2]],
          A0 = [a[0], base, s * a[2]],
          B0 = [b[0], base, s * b[2]];
        if (e * s > 0) patch(out, face[0], f, B0, A0, A, B, face[1]);
        else patch(out, face[0], f, A0, B0, B, A, face[1]);
      }
    }
    if (plain && detail > 2) {
      // The hollow between the end wall and the gable wall is closed from below.
      const q = [[e * (gx - 0.04), base + 0.01, half + 0.02], [e * (wall[0] - 0.05), base + 0.01, half + 0.02], [e * (wall[0] - 0.05), base + 0.01, -half - 0.02], [e * (gx - 0.04), base + 0.01, -half - 0.02]];
      quad(out, under[0], f, ...(e > 0 ? q : q.reverse()), under[1]);
    }
    if (detail > 1) {
      // A tie beam and the carved pendant under the peak.
      const h = Y(0) - base,
        x = e * (gx + 0.06),
        w = half * 0.62;
      const beam = (v0, v1, ww, slotName, c, dx) => {
        const q = (zz, v) => [x + e * dx, v, zz];
        quad(out, slotName, f, q(e * ww, v0), q(-e * ww, v0), q(-e * ww, v1), q(e * ww, v1), c);
      };
      if (grille) {
        // Upright laths over a dark gable, each as long as the slope above it allows.
        const n = detail === 3 ? 2 * Math.round(w / 0.24) + 1 : 7;
        for (let i = 0; i < n; i++) {
          const z = -w + (2 * w * (i + 0.5)) / n,
            up = Y(Math.abs(z) / hz) - 0.62,
            d = detail === 3 ? 0.055 : w / n / 2;
          if (up < base + 0.25) continue;
          const q = (zz, v) => [x, v, zz];
          quad(out, grille[0], f, q(z + e * d, base + 0.05), q(z - e * d, base + 0.05), q(z - e * d, up), q(z + e * d, up), grille[1]);
        }
      } else {
        beam(base + h * 0.12, base + h * 0.22, w, ...beams, 0);
        if (detail === 3) beam(base + h * 0.22, base + h * 0.7, 0.14, ...beams, 0);
      }
      if (barge < 0.4) continue;
      const g = [e * (gv + 0.06), 0, 0];
      const top = Y(0) - 0.45;
      const [a, b, c, d] = [[g[0], top - 0.75, 0], [g[0], top - 0.3, -e * 0.38], [g[0], top, 0], [g[0], top - 0.3, e * 0.38]];
      quad(out, 'paint', f, a, b, c, d, ornament);
    }
  }
  if (plain) return;
  const o = { hx, hz, tx: gx, tz: hz * gable, yE, yT: Y(gable), sag: sag * (1 - gable), lift, still };
  for (let k = 0; k < 4; k++) {
    // The long sides carry the curve of the roof above on; the ends start at the gable's foot.
    const g = slopeRows(k, o, C, R);
    skin(out, slot, f, g, color);
    if (still && k === 1) continue; // inside the roof it dies into
    eaves(out, slot, f, g.at(-1), inset(g.at(-1), k, wall[0], wall[1], yE - thick + wall[2]), thick, edge, under, { rafters: detail === 3 ? rafters : 0, line, fascia: detail > 1 ? fascia : null });
    if (detail > 1 && slot !== 'bark') {
      const r = slopeRows(k, o, 1, detail === 3 ? 2 : 1).map((row) => row[1]);
      for (let j = 0; j + 1 < r.length; j++) bar(out, slot, f, r[j], r[j + 1], 0.42, 0.3, hipColor);
    }
  }
  if (detail > 1 && slot !== 'bark') for (const e of [-1, 1]) for (const s of [-1, 1]) {
    // The ridges that run down beside the gables.
    const n = detail === 3 ? 3 : 1;
    for (let j = 0; j < n; j++) bar(out, slot, f, [e * (gv - 0.5), Y((gable * (j + 0.15)) / n), s * hz * ((gable * (j + 0.15)) / n)], [e * (gv - 0.5), Y((gable * (j + 1)) / n), s * hz * ((gable * (j + 1)) / n)], 0.42, 0.28, hipColor);
  }
}

// ---------------------------------------------------------------------------------- small parts

/** A plank balustrade along a line of points: three rails, posts, bronze-capped newels at the ends. */
export function railing(out, f, pts, y, detail, { color = RAIL, slot = 'wood', h = 1, caps = true, gap = 1.9 } = {}) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const S = side(f, pts[i], pts[i + 1]),
      L = S.length;
    if (detail === 1) {
      flat(out, slot, S, 0, L, y, y + h, 0, color);
      continue;
    }
    for (const v of detail === 3 ? [0.28, 0.6, 0.94] : [0.36, 0.86]) slab(out, slot, S, 0, L, y + v * h - (detail === 3 ? 0.06 : 0.1), y + v * h + (detail === 3 ? 0.05 : 0.1), -0.06, 0.06, color, { bottom: detail === 3, ends: detail === 3 });
    const n = Math.max(1, Math.round(L / (detail === 3 ? gap : gap * 3)));
    for (let j = i ? 0 : 0; j <= n; j++) {
      const u = (L * j) / n,
        end = j === 0 || j === n;
      if (j === n && i + 2 < pts.length) continue;
      const w = end ? 0.14 : 0.07;
      slab(out, slot, S, u - w, u + w, y, y + h * (end ? 1.12 : 0.9), -w, w, color, { bottom: false });
      if (end && caps && detail === 3) {
        const q = S.q(u, 0, 0);
        lathe(out, 'paint', f.xz(q[0], q[2]), [[f.y + y + h * 1.1, 0.13, 0.13], [f.y + y + h * 1.2, 0.19, 0.19], [f.y + y + h * 1.32, 0.15, 0.15], [f.y + y + h * 1.46, 0, 0]], 6, BRONZE);
      }
    }
  }
}
/** A flared belt of brackets between the wall head and the eave boards. */
export function brackets(out, f, hx, hz, y0, y1, reach, detail, { color = BRICKRED, slot = 'paint', step = 1.6, under = null } = {}) {
  const rows = [[], []];
  const S = around(f, hx, hz),
    T = around(f, hx + reach, hz + reach);
  S.forEach((s, k) => {
    quad(out, slot, f, s.q(0, y0, 0), s.q(s.length, y0, 0), T[k].q(T[k].length, y1, 0), T[k].q(0, y1, 0), under ?? color);
    if (detail < 3) return;
    const n = Math.max(1, Math.round(s.length / step));
    for (let i = 0; i <= n; i++) {
      const u = (s.length * i) / n;
      slab(out, slot, s, u - 0.16, u + 0.16, y0 + (y1 - y0) * 0.1, y0 + (y1 - y0) * 0.45, 0, reach * 0.55, color, { top: false });
      slab(out, slot, s, u - 0.45, u + 0.45, y0 + (y1 - y0) * 0.45, y0 + (y1 - y0) * 0.75, reach * 0.3, reach * 0.8, color, { top: false });
    }
  });
  return rows;
}
/** A timber wall in bays: posts, head and sill beams, and in each bay a panel. */
export function bays(out, S, u0, u1, n, y0, y1, detail, { post: pc = RED, slot = 'paint', panel = () => ['plaster', WHITE], width = 0.32, head = true, lattice = true, bars = GREEN } = {}) {
  const w = (u1 - u0) / n;
  if (detail === 1) {
    const [ps, c] = panel(0, n);
    if (ps && c !== WHITE) flat(out, ps, S, u0 + 0.2, u1 - 0.2, y0 + 0.2, y1 - 0.4, 0.1, c);
    if (head) flat(out, slot, S, u0, u1, y1 - 0.5, y1, 0.12, pc);
    if (c === WHITE) flat(out, slot, S, u0, u1, y0, y0 + 0.5, 0.12, pc);
    return;
  }
  for (let i = 0; i < n; i++) {
    const [ps, c, kind] = panel(i, n);
    if (ps) flat(out, ps, S, u0 + w * i, u0 + w * (i + 1), y0, y1, 0.02, c);
    if (kind === 'white' && detail > 1) {
      for (const v of detail === 3 ? [0.33, 0.66] : [0.5]) flat(out, slot, S, u0 + w * i, u0 + w * (i + 1), y0 + (y1 - y0) * v - 0.12, y0 + (y1 - y0) * v + 0.12, 0.07, pc);
    }
    if (kind === 'lattice' && detail === 3 && lattice) {
      flat(out, 'plaster', S, u0 + w * i, u0 + w * (i + 1), y0 + (y1 - y0) * 0.76, y1, 0.05, WHITE);
      flat(out, slot, S, u0 + w * i, u0 + w * (i + 1), y0 + (y1 - y0) * 0.72, y0 + (y1 - y0) * 0.78, 0.08, pc);
      for (let j = 1; j < 5; j++) flat(out, slot, S, u0 + w * (i + j / 5) - 0.04, u0 + w * (i + j / 5) + 0.04, y0, y0 + (y1 - y0) * 0.72, 0.06, bars);
    } else if (kind === 'lattice' && detail === 2) flat(out, 'plaster', S, u0 + w * i, u0 + w * (i + 1), y0 + (y1 - y0) * 0.76, y1, 0.07, WHITE);
  }
  if (detail === 2) for (let i = 0; i <= n; i++) flat(out, slot, S, u0 + w * i - width / 2, u0 + w * i + width / 2, y0, y1, 0.13, pc);
  else for (let i = 0; i <= n; i++) slab(out, slot, S, u0 + w * i - width / 2, u0 + w * i + width / 2, y0, y1, 0, width * 0.55, pc, { bottom: false, top: false });
  if (head) {
    slab(out, slot, S, u0 - 0.1, u1 + 0.1, y1 - 0.34, y1, 0, 0.24, pc, { bottom: detail === 3, top: false, ends: detail > 1 });
    if (detail > 1) slab(out, slot, S, u0 - 0.1, u1 + 0.1, y0, y0 + 0.26, 0, 0.24, pc, { bottom: false, ends: false });
  }
}

// ---------------------------------------------------------------------------------- more shared parts

/**
 * A roof given by its section: points [z, y] from one eave over the ridge to the other, run along local X
 * from -hx to hx. Thick edges, cut ends, a lining below and barge boards with metal plates.
 */
export function sectionRoof(out, slot, f, sec, hx, detail, { color, edge = EDGE, thick = 0.5, under = ['paint', BRICKRED], board = ['paint', RED], plate = null, lift = 0, cols } = {}) {
  const C = cols ?? (lift ? pick(detail, 1, 1, 4, 8) : 1);
  const at = (p, a, d) => [a * hx, p[1] - d + lift * Math.pow(Math.abs(a), 4), p[0]];
  // The lower face, drawn in at both eaves.
  const n = sec.length,
    low = sec.map(([z, y], i) => (i === 0 ? [z + thick * 0.5, y] : i === n - 1 ? [z - thick * 0.5, y] : [z, y]));
  const a = (i) => (i / C) * 2 - 1;
  for (let j = 0; j + 1 < n; j++)
    for (let i = 0; i < C; i++) {
      quad(out, slot, f, at(sec[j], a(i + 1), 0), at(sec[j], a(i), 0), at(sec[j + 1], a(i), 0), at(sec[j + 1], a(i + 1), 0), color);
      quad(out, under[0], f, at(low[j], a(i), thick), at(low[j], a(i + 1), thick), at(low[j + 1], a(i + 1), thick), at(low[j + 1], a(i), thick), under[1]);
    }
  for (let i = 0; i < C; i++) {
    quad(out, slot, f, at(low[0], a(i + 1), thick), at(low[0], a(i), thick), at(sec[0], a(i), 0), at(sec[0], a(i + 1), 0), edge);
    quad(out, slot, f, at(low[n - 1], a(i), thick), at(low[n - 1], a(i + 1), thick), at(sec[n - 1], a(i + 1), 0), at(sec[n - 1], a(i), 0), edge);
  }
  for (const s of [1, -1])
    for (let j = 0; j + 1 < n; j++) {
      const q = [at(low[j], s, thick), at(sec[j], s, 0), at(sec[j + 1], s, 0), at(low[j + 1], s, thick)];
      if (s < 0) q.reverse();
      quad(out, slot, f, ...q, edge);
      if (detail < 1) continue;
      // The barge board hangs just inside the cut end.
      const d = detail > 1 ? 0.5 : 0.65;
      const b = (p, y, e) => { const v = at(p, s, thick + y); return [v[0] - s * e, v[1], v[2]]; };
      const front = [b(low[j], d, 0.12), b(low[j], -0.05, 0.12), b(low[j + 1], -0.05, 0.12), b(low[j + 1], d, 0.12)];
      const back = [b(low[j], d, 0.36), b(low[j], -0.05, 0.36), b(low[j + 1], -0.05, 0.36), b(low[j + 1], d, 0.36)].reverse();
      const foot = [b(low[j], d, 0.36), b(low[j], d, 0.12), b(low[j + 1], d, 0.12), b(low[j + 1], d, 0.36)];
      if (s < 0) { front.reverse(); back.reverse(); foot.reverse(); }
      quad(out, board[0], f, ...front, board[1]);
      if (detail > 1) { quad(out, board[0], f, ...back, board[1]); quad(out, board[0], f, ...foot, board[1]); }
    }
  if (!plate || detail < 2) return;
  // Gilt plates: one hanging from the ridge, one at each foot, one half way.
  const top = sec.reduce((m, p) => (p[1] > m[1] ? p : m));
  for (const s of [1, -1]) {
    const x = s * (hx - 0.06);
    const p = (z, y) => [x, y + lift, z];
    const q = [p(top[0], top[1] - thick - 1.5), p(top[0] + 0.55 * -s, top[1] - thick - 0.75), p(top[0], top[1] - thick - 0.05), p(top[0] + 0.55 * s, top[1] - thick - 0.75)];
    quad(out, 'paint', f, ...q, plate);
    if (detail === 3)
      for (const [m, k] of [[low[0], low[1]], [low[n - 1], low[n - 2]], [low[Math.floor(n * 0.7)], low[Math.floor(n * 0.7) + 1]]]) {
        const z0 = m[0], z1 = m[0] + (k[0] - m[0]) * 0.55, y1 = m[1] + (k[1] - m[1]) * 0.55;
        const r = [p(z0, m[1] - thick - 0.46), p(z1, y1 - thick - 0.46), p(z1, y1 - thick - 0.02), p(z0, m[1] - thick - 0.02)];
        if ((z1 - z0) * s > 0) r.reverse();
        quad(out, 'paint', f, ...r, plate);
      }
  }
}
/** The section of a nagare roof: steep and short behind the ridge, long and flattening before it. */
export function nagareSection(zb, yb, zr, yr, zf, yf, detail) {
  const n = pick(detail, 1, 2, 4, 7),
    m = pick(detail, 1, 1, 2, 4),
    s = [];
  for (let i = m; i > 0; i--) { const t = i / m; s.push([zr + (zb - zr) * t, yr - (yr - yb) * fall(t, 0.35)]); }
  for (let i = 0; i <= n; i++) { const t = i / n; s.push([zr + (zf - zr) * t, yr - (yr - yf) * (t + 0.72 * t * (1 - t))]); }
  return s;
}
/** The section of a karahafu, the wave-shaped gable: [across, height], low at both sides, full in the middle. */
export function waveSection(half, yE, rise, detail, tip = 0.25) {
  const n = pick(detail, 2, 4, 8, 14);
  return Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * 2 - 1; return [t * half, yE + rise * Math.pow((Math.cos(Math.PI * t) + 1) / 2, 0.85) + tip * Math.pow(Math.abs(t), 6)]; });
}
/** A curved lintel along local X: rings lofted between -half and half, rising at the ends. */
export function bow(out, slot, f, half, y0, y1, d, lift, color, n, { slant = 0, topSlot = slot, topColor = color } = {}) {
  const ring = (i) => {
    const t = (i / n) * 2 - 1,
      u = lift * Math.pow(Math.abs(t), 2.6),
      e = (y) => t * half + Math.sign(t) * (Math.abs(t) > 0.99 ? slant * (y - y0) : 0);
    return [[e(y0), y0 + u, d], [e(y0), y0 + u, -d], [e(y1), y1 + u, -d], [e(y1), y1 + u, d]];
  };
  for (let i = 0; i < n; i++) {
    const a = ring(i),
      b = ring(i + 1);
    quad(out, slot, f, a[0], b[0], b[3], a[3], color);
    quad(out, slot, f, b[1], a[1], a[2], b[2], color);
    quad(out, slot, f, a[1], b[1], b[0], a[0], color);
    quad(out, topSlot, f, a[3], b[3], b[2], a[2], topColor);
  }
  const a = ring(0),
    b = ring(n);
  quad(out, slot, f, a[1], a[0], a[3], a[2], color);
  quad(out, slot, f, b[0], b[1], b[2], b[3], color);
}
/** A great myojin torii: leaning posts in black shoes, a tie beam through them, a double curved lintel. */
export function myojin(out, f, { half, h, r, color = RED, slot = 'paint', cap = rgb('2b2624'), capSlot = slot, shoe = cap, lift = 0.5, lean = 0.05, reach = 1.94, tie = 1.68, tieAt = 0.67 }, detail) {
  const n = pick(detail, 4, 6, 10, 18),
    c = pick(detail, 2, 2, 6, 12);
  for (const s of [-1, 1]) {
    const x = (y) => s * (half - (y / h) * half * lean);
    const layers = shoe ? [[0.0, 1.12], [r * 1.9, 1.12]] : [];
    if (shoe) lathe(out, slot, f.xz(x(0), 0), [[f.y - 1.4, r * 1.14, r * 1.14], ...layers.map(([y, k]) => [f.y + y, r * k, r * k])], n, shoe);
    const top = h * 0.88,
      ring = (y, k) => Array.from({ length: n }, (_, i) => { const a = (-i / n) * 2 * Math.PI; return [x(y) + Math.cos(a) * r * k, y, Math.sin(a) * r * k]; });
    const A = ring(shoe ? r * 1.8 : -1.4, 1),
      Bb = ring(top, 0.9);
    for (let i = 0; i < n; i++) { const k = (i + 1) % n; quad(out, slot, f, A[i], A[k], Bb[k], Bb[i], color); }
  }
  const over = half * reach;
  box(out, slot, f, [-half * tie, h * tieAt, -r * 0.42], [half * tie, h * tieAt + r * 1.5, r * 0.42], color, { bottom: true });
  if (detail) box(out, slot, f, [-r * 0.6, h * tieAt + r * 1.4, -r * 0.4], [r * 0.6, h * 0.875, r * 0.4], color);
  // Without a shoe the upper lintel is wrapped in metal, sides and top.
  const metal = !shoe,
    seam = metal ? 0.95 : 0.93;
  bow(out, slot, f, over * (metal ? 0.9 : 0.96), h * 0.87, h * seam, r * 0.8, lift, color, c, { slant: 0.3 });
  bow(out, metal ? capSlot : slot, f, over, h * seam, h, r * 1.05, lift, metal ? cap : color, c, { slant: 0.35, topSlot: capSlot, topColor: cap });
}
/** Steps down along local +Z from (z0, y0) to (z1, y1), with cheeks. */
export function flight(out, slot, f, half, z0, y0, z1, y1, count, detail, color, { side: cheek = color, wall = 0.5, base = 1 } = {}) {
  const n = pick(detail, 1, 1, Math.ceil(count / 2), count),
    dz = (z1 - z0) / n,
    dy = (y0 - y1) / n;
  if (n === 1) quad(out, slot, f, [-half, y1, z1], [half, y1, z1], [half, y0, z0], [-half, y0, z0], color);
  else
    for (let i = 0; i < n; i++) {
      const y = y0 - dy * i,
        z = z0 + dz * i;
      quad(out, slot, f, [-half, y, z + dz], [half, y, z + dz], [half, y, z], [-half, y, z], color);
      quad(out, slot, f, [-half, y - dy, z + dz], [half, y - dy, z + dz], [half, y, z + dz], [-half, y, z + dz], cheek);
    }
  if (!wall) return;
  for (const s of [-1, 1]) {
    const [l, r] = s > 0 ? [half, half + wall] : [-half - wall, -half];
    quad(out, slot, f, [l, y1 + 0.3, z1], [r, y1 + 0.3, z1], [r, y0 + 0.3, z0], [l, y0 + 0.3, z0], color);
    quad(out, slot, f, [r, y1 - base, z1], [r, y1 - base, z0], [r, y0 + 0.3, z0], [r, y1 + 0.3, z1], cheek);
    quad(out, slot, f, [l, y1 - base, z0], [l, y1 - base, z1], [l, y1 + 0.3, z1], [l, y0 + 0.3, z0], cheek);
    quad(out, slot, f, [l, y1 - base, z1], [r, y1 - base, z1], [r, y1 + 0.3, z1], [l, y1 + 0.3, z1], cheek);
    quad(out, slot, f, [r, y1 - base, z0], [l, y1 - base, z0], [l, y0 + 0.3, z0], [r, y0 + 0.3, z0], cheek);
  }
}
