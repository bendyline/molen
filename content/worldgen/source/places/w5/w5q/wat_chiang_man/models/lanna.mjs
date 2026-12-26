/**
 * Roofs and fronts of northern Thai (Lanna) halls: steep roofs in overlapping tiers that sweep down low,
 * barge boards with flames that end in naga heads, a horn on every ridge end, carved gable boards with a
 * scalloped lower edge. A hall is drawn in a frame F of place-recipe-kit's facade(): u along the ridge, the
 * third coordinate across it. A tier is a list of [half width, height] from its top to its eave. `d` is
 * the level of detail, 0 skyline to 3 closeup.
 */
import { facade, quad4, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const flat = ([x, , z]) => [x, z];
/** Corners of a square plan with small steps, as fractions of the half width, seen counterclockwise from above. */
const quarter = {
  plain: [[1, 1]],
  // A square with a groove on either side of its corner, and one with its corners cut off.
  grooved: [[0.72, 1], [0.76, 0.94], [1, 1], [0.94, 0.76], [1, 0.72]],
  cut: [[0.45, 1], [1, 0.45]],
  round: [[0.259, 0.966], [0.707, 0.707], [0.966, 0.259]],
  eight: [[0.383, 0.924], [0.924, 0.383]],
};
const plan = (q) => [0, 1, 2, 3].flatMap((k) => q.map(([a, b]) => [[a, b], [b, -a], [-a, -b], [-b, a]][k]));
export const PLANS = Object.fromEntries(Object.entries(quarter).map(([n, q]) => [n, plan(q)]));

/** Rows [height, half width, colour] stacked on a plan and closed on top. */
export function stack(out, slot, [x, z], shape, rows, cap = true) {
  const ring = (w, y) => shape.map(([a, b]) => [x + a * w, y, z + b * w]);
  for (let k = 1; k < rows.length; k++) {
    const [a, b] = [ring(rows[k - 1][1], rows[k - 1][0]), ring(rows[k][1], rows[k][0])];
    a.forEach((p, i) => {
      const j = (i + 1) % a.length;
      if (rows[k][1] < 1e-3) tri(out, slot, p, a[j], b[0], rows[k][2]);
      else quad4(out, slot, p, a[j], b[j], b[i], rows[k][2]);
    });
  }
  const [y, w, color] = rows.at(-1);
  if (!cap || w < 0.02) return;
  const top = ring(w, y);
  top.forEach((p, i) => tri(out, slot, p, top[(i + 1) % top.length], [x, y, z], color));
}

/** A tapering, curling horn at `p`, leaning along the unit vector `away`. */
export function horn(out, slot, p, away, height, color, d, reach = 0.4) {
  if (d < 2) return;
  const side = [-away[2], 0, away[0]];
  const rows = d > 2 ? [[0, -0.1, 0.12], [0.16, 0.5, 0.15], [0.34, 0.85, 0.13], [0.52, 0.72, 0.1], [0.72, 0.5, 0.07], [0.88, 0.62, 0.04], [1, 0.95, 0]] : [[0, 0, 0.16], [1, 0.7, 0]];
  const ring = rows.map(([t, k, r]) => {
    const c = p.map((v, i) => v + away[i] * k * reach * height + (i === 1 ? t * height : 0));
    return [c.map((v, i) => v + away[i] * r), c.map((v, i) => v - away[i] * r * 0.8 + side[i] * r), c.map((v, i) => v - away[i] * r * 0.8 - side[i] * r)];
  });
  for (let i = 0; i + 1 < ring.length; i++)
    for (let k = 0; k < 3; k++) {
      const j = (k + 1) % 3;
      if (rows[i + 1][2] === 0) tri(out, slot, ring[i][j], ring[i][k], ring[i + 1][k], color);
      else quad4(out, slot, ring[i][j], ring[i][k], ring[i + 1][k], ring[i + 1][j], color);
    }
}

/** Height of a tiered roof over the distance `v` from its ridge. */
export function heightAt(tiers, v) {
  const a = Math.abs(v);
  for (const t of tiers)
    for (let i = 1; i < t.length; i++) if (a <= t[i][0] + 1e-6) return t[i - 1][1] + ((t[i][1] - t[i - 1][1]) * (a - t[i - 1][0])) / (t[i][0] - t[i - 1][0]);
  return tiers.at(-1).at(-1)[1];
}

/**
 * The roof of one length of a hall from u0 to u1. `ends` say which ends show barge boards; `over` is how far
 * the roof stands out over a gable there.
 */
export function lannaRoof(out, F, u0, u1, tiers, L, d, { ends = [true, true], chofa = 1.8, naga = 1.2 } = {}) {
  tiers.forEach((full, k) => {
    const t = d > 1 ? full : [full[0], full.at(-1)],
      [w, y] = full.at(-1),
      last = k === tiers.length - 1;
    for (const s of [1, -1]) {
      const face = (a, b, c, e) => (s > 0 ? [a, b, c, e] : [b, a, e, c]);
      for (let i = 1; i < t.length; i++) {
        const [a, b] = [t[i - 1], t[i]];
        quad4(out, 'tile', ...face(F.P(u0, b[1], s * b[0]), F.P(u1, b[1], s * b[0]), F.P(u1, a[1], s * a[0]), F.P(u0, a[1], s * a[0])), L.tile);
        if (d > 1) quad4(out, 'wood', ...face(F.P(u1, b[1] - 0.22, s * b[0]), F.P(u0, b[1] - 0.22, s * b[0]), F.P(u0, a[1] - 0.22, s * a[0]), F.P(u1, a[1] - 0.22, s * a[0])), L.under);
      }
      // The eave board, and the board that closes the step to the next tier.
      if (d > 1) quad4(out, 'wood', ...face(F.P(u0, y - 0.22, s * w), F.P(u1, y - 0.22, s * w), F.P(u1, y, s * w), F.P(u0, y, s * w)), L.eave);
      if (!last) {
        const [W, Y] = tiers[k + 1][0];
        quad4(out, 'wood', ...face(F.P(u0, Y - 0.02, s * W), F.P(u1, Y - 0.02, s * W), F.P(u1, y + 0.05, s * W), F.P(u0, y + 0.05, s * W)), L.eave);
      }
      if (d < 1) continue;
      ends.forEach((show, e) => {
        if (!show) return;
        const u = e ? u1 : u0,
          o = e ? 1 : -1;
        // The barge board: a carved strip standing over the verge, mitred where the roof bends, with flames
        // along its top and small teeth along its foot. `board` = its foot, its top, flame height and spacing.
        const [foot, top, flame, step] = L.board,
          normals = t.slice(1).map((b, i) => {
            const l = Math.hypot(b[0] - t[i][0], t[i][1] - b[1]);
            return [(t[i][1] - b[1]) / l, (b[0] - t[i][0]) / l];
          }),
          mitre = t.map((_, i) => {
            const [m, n] = [normals[Math.max(0, i - 1)], normals[Math.min(normals.length - 1, i)]],
              k = 1 + m[0] * n[0] + m[1] * n[1];
            return [(m[0] + n[0]) / k, (m[1] + n[1]) / k];
          });
        for (let i = 1; i < t.length; i++) {
          const [a, b] = [t[i - 1], t[i]],
            l = Math.hypot(b[0] - a[0], a[1] - b[1]),
            // A point at the share f of this length, h off the roof and D before its end.
            q = (f, h, D) => {
              const [x, y] = [0, 1].map((k) => a[k] + (b[k] - a[k]) * f + (mitre[i - 1][k] * (1 - f) + mitre[i][k] * f) * h);
              return F.P(u + o * D, y, s * x);
            },
            out4 = (c, color) => quad4(out, L.bargeSlot, ...(s * o > 0 ? c.reverse() : c), color);
          out4([q(0, foot, 0.1), q(1, foot, 0.1), q(1, top, 0.1), q(0, top, 0.1)], L.barge);
          if (d < 2) continue;
          out4([q(0, top, 0.1), q(1, top, 0.1), q(1, top, -0.12), q(0, top, -0.12)], L.barge);
          if (d < 3) continue;
          const m = Math.max(2, Math.round(l / step));
          for (let f = 0; f < m; f++) {
            const up = [q((f + 0.05) / m, top - 0.02, 0.05), q((f + 0.85) / m, top - 0.02, 0.05), q((f + 0.2) / m, top + flame, 0.05)],
              down = [q((f + 0.9) / m, foot + 0.02, 0.09), q((f + 0.1) / m, foot + 0.02, 0.09), q((f + 0.85) / m, foot - flame * 0.6, 0.09)];
            for (const c of [up, down]) tri(out, L.bargeSlot, ...(s * o > 0 ? c : c.reverse()), L.flame);
          }
        }
        const dir = F.P(0, 0, s).map((v, i) => v - F.P(0, 0, 0)[i]);
        horn(out, L.bargeSlot, F.P(u, y - 0.05, s * w), dir, naga * (last ? 1 : 0.8), L.flame, d, 0.3);
      });
    }
  });
  const ridge = tiers[0][0][1];
  if (d > 1) for (const s of [1, -1]) quad4(out, 'tile', ...((a) => (s > 0 ? a : a.reverse()))([F.P(u0, ridge - 0.1, s * 0.2), F.P(u1, ridge - 0.1, s * 0.2), F.P(u1, ridge + 0.16, 0), F.P(u0, ridge + 0.16, 0)]), L.ridge);
  ends.forEach((show, e) => {
    if (!show || !chofa) return;
    const o = e ? 1 : -1,
      u = e ? u1 : u0,
      dir = F.P(o, 0, 0).map((v, i) => v - F.P(0, 0, 0)[i]);
    horn(out, L.bargeSlot, F.P(u, ridge + 0.05, 0), dir, chofa, L.flame, d, 0.18);
  });
}

/**
 * A wall or carved board under a tiered roof at the end `u` of a hall, facing `o` along the ridge: from
 * `lower(v)` up to the roof, between the distances a and b across the hall. `cuts` are extra stations.
 */
export function board(out, slot, F, u, o, [a, b], lower, tiers, color, { cuts = [], drop = 0.12 } = {}) {
  const at = new Set([a, b, ...cuts]);
  for (const t of tiers) for (const [w] of t) for (const s of [1, -1]) if (s * w > a && s * w < b) at.add(s * w);
  if (a < 0 && b > 0) at.add(0);
  const list = [...at].sort((p, q) => p - q);
  for (let i = 1; i < list.length; i++) {
    const [p, q] = [list[i - 1], list[i]];
    // Just inside each strip, so that a step between two tiers does not slant it.
    const e = Math.min(0.01, (q - p) / 4),
      [yp, yq] = [heightAt(tiers, p + e) - drop, heightAt(tiers, q - e) - drop],
      [lp, lq] = [lower(p + e), lower(q - e)];
    if (yp - lp < 0.02 && yq - lq < 0.02) continue;
    const c = [F.P(u, lp, p), F.P(u, lq, q), F.P(u, Math.max(yq, lq), q), F.P(u, Math.max(yp, lp), p)];
    quad4(out, slot, ...(o > 0 ? c.reverse() : c), color);
  }
}

/** The carved lower edge of a gable board over a bay: `n` scallops of the given depth. */
export const scallop = (a, b, y, depth, n = 2) => (v) => y - depth * Math.pow(1 - Math.abs(Math.sin((Math.PI * n * (v - a)) / (b - a))), 1.4);
export const stations = (a, b, m) => Array.from({ length: m - 1 }, (_, i) => a + ((b - a) * (i + 1)) / m);

/** Frame looking out of the end of a hall. */
export const endFrame = (F, u, o) => facade(flat(F.P(u, 0, 0)), o > 0 ? F.normal.map((c) => -c) : F.normal);
