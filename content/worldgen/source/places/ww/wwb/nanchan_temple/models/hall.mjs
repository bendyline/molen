/**
 * Chinese timber halls: hollow tiled roofs (hipped, hip-and-gable, gabled, pyramid) with their tile rows, ridges and
 * ridge-end ornaments, eaves with rafters, and walls in bays between columns. Built on the frames, boxes and wall runs
 * of wa.mjs. Colours come from the caller; slots are named tile, paint, plaster, stone, dark.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { around, bar, flat, lathe, patch, pick, quad, skin, slab } from './wa.mjs';

const fall = (s, k) => s + k * s * (1 - s);
const range = (n) => Array.from({ length: n }, (_, i) => i);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** Turn a point given as (along, height, out) for side k (0 front, 1 right, 2 back, 3 left) into the frame. */
const turn = (k, u, y, d) => (k === 0 ? [u, y, d] : k === 1 ? [d, y, -u] : k === 2 ? [-u, y, -d] : [-d, y, u]);

/**
 * Roof shape: eave half sizes hx, hz at height yE; ridge half length tx at yR. `gable` (0…1) is the part of the slope
 * above the skirt on a hip-and-gable roof, with the verge at half length gv; `gable` 1 is a plain gabled roof.
 * `power` shapes the upward curve of the eave towards the corners, `rise` lifts the ends of the ridge over its middle.
 */
export function shape({ hx, hz, yE, yR, tx = 0, gable = 0, gv = tx, sag = 0.35, lift = 0.4, swing = 0.2, power = 4, rise = 0 }) {
  const X = (s) => (gable ? (s <= gable ? gv : gv + ((hx - gv) * (s - gable)) / (1 - gable)) : tx + (hx - tx) * s),
    Y = (s) => yR - (yR - yE) * fall(s, sag),
    up = (s) => rise * (1 - s) * (1 - s),
    corner = (s, a) => (gable >= 1 ? 0 : Math.pow(Math.abs(a), power) * Math.pow(Math.max(0, (s - gable) / (1 - gable)), 3));
  const at = (k, s, a, dy = 0) => {
    const c = corner(s, a),
      long = k % 2 === 0,
      half = long ? X(s) : hz * s,
      out = long ? hz * s : X(s);
    return turn(k, a * (half + swing * c), Y(s) + up(s) * (long ? a * a : 1) + lift * c + dy, out + swing * c);
  };
  const half = (k, s) => (k % 2 === 0 ? X(s) : hz * s);
  const sides = gable >= 1 ? [0, 2] : [0, 1, 2, 3];
  return { at, half, X, Y: (s) => Y(s) + up(s), mid: yR, rise, sides, top: (k) => (k % 2 ? gable : 0), hx, hz, yE, yR: yR + rise, tx, gable, gv, lift, swing };
}
/** Slope steps of side k: rows are finer at the closeup, and never cross the foot of the gable. */
function steps(o, k, detail) {
  const n = pick(detail, 1, 1, 2, 3);
  if (!o.gable || o.gable >= 1) return range(n + 1).map((i) => i / n);
  const low = range(n + 1).map((i) => o.gable + ((1 - o.gable) * i) / n);
  if (k % 2) return low;
  const m = pick(detail, 1, 1, 2, 3);
  return [...range(m).map((i) => (o.gable * i) / m), ...low];
}
const spread = (cols) => range(cols + 1).map((i) => {
  const t = (i / cols) * 2 - 1;
  return cols > 3 ? Math.sign(t) * (1 - Math.pow(1 - Math.abs(t), 1.35)) : t;
});

/** Rows of round tiles down side k, `gap` apart, each a low ridge of two faces, with its end disc at the eave. */
function rows(out, f, o, k, S, gap, detail, c) {
  const half = o.half(k, 1),
    n = Math.max(2, Math.round((2 * half) / gap)),
    w = gap * 0.27,
    h = pick(detail, 0, 0, 0.1, 0.085);
  for (let i = 0; i < n; i++) {
    const u = -half + ((i + 0.5) / n) * 2 * half;
    const P = (s, du, dy) => {
      const H = o.half(k, s);
      return o.at(k, s, clamp((u + du) / H, -1, 1), dy);
    };
    let from = S[0];
    if (o.half(k, from) < Math.abs(u) + w) {
      // Where the row leaves the hip.
      let a = from,
        b = 1;
      for (let j = 0; j < 14; j++) {
        const m = (a + b) / 2;
        if (o.half(k, m) < Math.abs(u) + w) a = m;
        else b = m;
      }
      from = b;
    }
    if (from > 0.93) continue;
    const line = [from, ...S.filter((s) => s > from + 0.02)];
    for (let j = 0; j + 1 < line.length; j++) {
      const [s, q] = [line[j], line[j + 1]];
      quad(out, 'tile', f, P(q, -w, -0.03), P(q, 0, h), P(s, 0, h), P(s, -w, -0.03), c.rib);
      quad(out, 'tile', f, P(q, 0, h), P(q, w, -0.03), P(s, w, -0.03), P(s, 0, h), c.rib);
    }
    if (detail === 3) {
      const e = P(1, 0, 0),
        q = (du, dy) => { const p = P(1, du, dy); const t = turn(k, 0, 0, 0.012); return [p[0] + t[0], p[1], p[2] + t[2]]; };
      if (e) quad(out, 'tile', f, q(-w * 0.9, -0.1), q(w * 0.9, -0.1), q(w * 0.9, 0.07), q(-w * 0.9, 0.07), c.disc ?? c.rib);
    }
  }
}

/** The ornament at a ridge end: a dragon's head biting the ridge, its tail curled up. */
export function ornament(out, f, [x, y, z], e, h, detail, color, alongZ = false) {
  const w = h * 0.16,
    list = detail === 3
      ? [[-0.42, -0.1], [0.3, -0.1], [0.36, 0.3], [0.26, 0.62], [0.34, 0.86], [0.2, 1.08], [-0.06, 1.0], [-0.02, 0.78], [-0.16, 0.6], [-0.42, 0.42]]
      : [[-0.4, -0.1], [0.32, -0.1], [0.3, 1.0], [-0.02, 0.95], [-0.4, 0.42]];
  const P = ([u, v], d) => (alongZ ? [x + d, y + v * h, z + e * u * h] : [x + e * u * h, y + v * h, z + d]);
  const c = list.reduce((m, p) => [m[0] + p[0] / list.length, m[1] + p[1] / list.length], [0, 0]);
  list.forEach((p, i) => {
    const q = list[(i + 1) % list.length];
    for (const s of [-1, 1]) {
      const t = [P(c, s * w * 1.15), P(p, s * w), P(q, s * w)];
      if ((s > 0) === (e > 0) === !alongZ) patch(out, 'tile', f, t[0], t[1], t[2], t[2], color);
      else patch(out, 'tile', f, t[0], t[2], t[1], t[1], color);
    }
    const a = [P(p, -w), P(p, w), P(q, w), P(q, -w)];
    if ((e > 0) === !alongZ) a.reverse();
    quad(out, 'tile', f, ...a, color);
  });
}

/**
 * The whole roof. `wall` = [half x, half z, height of the wall plate]. `thick` is the depth of the eave below the tiles.
 * c: tile, rib, disc, ridge, edge, soffit, rafter, gable, barge, stud. `round` is the radius of round rafters, and `ends`
 * draws the ornament at an end of the ridge.
 */
export function roof(out, f, o, detail, { wall, c, gap = 0.45, thick = 0.34, ridge = 0.6, hip = 0.34, horn = 1.1, rafters = 0.36, beasts = 3, finial = null, round = 0, ends = ornament }) {
  const cols = pick(detail, 1, 2, 4, 8);
  for (const k of o.sides) {
    const S = steps(o, k, detail),
      A = spread(cols),
      g = S.map((s) => A.map((a) => o.at(k, s, a)));
    skin(out, 'tile', f, g, c.tile);
    if (detail > 1) rows(out, f, o, k, S, detail === 3 ? gap : gap * 3.4, detail, c);
    // Edge: tiles, then the board of the flying rafters, then the soffit back to the wall plate.
    const edge = g.at(-1),
      inner = A.map((a) => {
        const h = k % 2 ? wall[1] : wall[0],
          d = k % 2 ? wall[0] : wall[1];
        return turn(k, a * (o.gable >= 1 ? o.half(k, 1) : h), wall[2], d);
      });
    const down = (p, i, dy, din) => {
      const q = inner[i],
        l = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1;
      return [p[0] + ((q[0] - p[0]) / l) * din, p[1] - dy, p[2] + ((q[2] - p[2]) / l) * din];
    };
    const mid = edge.map((p, i) => down(p, i, thick * 0.4, 0.03)),
      mid2 = edge.map((p, i) => down(p, i, thick * 0.4, 0.14)),
      low = edge.map((p, i) => down(p, i, thick, 0.2));
    skin(out, 'tile', f, [edge, mid], c.edge ?? c.tile);
    if (detail > 2) skin(out, 'paint', f, [mid, mid2], c.soffit);
    skin(out, 'paint', f, [detail > 2 ? mid2 : mid, low], c.board ?? c.soffit);
    skin(out, 'paint', f, [low, inner], c.soffit);
    if (detail === 3 && round) poles(out, f, o, k, k % 2 ? wall[1] : wall[0], k % 2 ? wall[0] : wall[1], wall[2], { gap: rafters, r: round, thick }, c);
    else if (detail === 3 && rafters) {
      for (let i = 0; i + 1 < low.length; i++) {
        const L = Math.hypot(low[i + 1][0] - low[i][0], low[i + 1][2] - low[i][2]),
          n = Math.max(1, Math.round(L / rafters));
        const mix = (a, b, t, dy) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + dy, a[2] + (b[2] - a[2]) * t];
        for (let m = 0; m < n; m++) {
          const a = (m + 0.25) / n,
            b = (m + 0.75) / n,
            p = mix(low[i], low[i + 1], a, -0.06),
            q = mix(low[i], low[i + 1], b, -0.06),
            r = mix(inner[i], inner[i + 1], b, -0.06),
            s = mix(inner[i], inner[i + 1], a, -0.06);
          patch(out, 'paint', f, s, r, q, p, c.rafter);
          quad(out, 'paint', f, p, q, mix(low[i], low[i + 1], b, 0.09), mix(low[i], low[i + 1], a, 0.09), c.tip ?? c.rafter);
        }
      }
    }
  }
  if (o.gable >= 1) gabled(out, f, o, detail, wall, c, thick);
  if (o.gable > 0 && o.gable < 1) gablet(out, f, o, detail, c, hip);
  if (detail < 1) return;
  // Hips.
  if (o.gable < 1 && detail > 1) {
    const n = pick(detail, 0, 1, 2, 3);
    for (const k of [0, 2])
      for (const e of [-1, 1]) {
        const line = range(n + 1).map((i) => o.at(k, o.gable + ((1 - o.gable) * i) / n, e));
        for (let i = 0; i < n; i++) bar(out, 'tile', f, line[i], line[i + 1], hip * 0.85, hip * (i === n - 1 && detail === 3 ? 0.75 : 1), c.ridge, 0.12);
        if (detail < 3 || !beasts) continue;
        // Little beasts in a row on the lower hip, and the turned-up end.
        const [p, q] = [line[n - 1], line[n]],
          l = Math.hypot(q[0] - p[0], q[2] - p[2]),
          d = [(q[0] - p[0]) / l, (q[1] - p[1]) / l, (q[2] - p[2]) / l];
        for (let b = 0; b < beasts; b++) {
          const t = l - 0.3 - b * 0.5,
            x = [p[0] + d[0] * t, p[1] + d[1] * t + hip * 0.7, p[2] + d[2] * t];
          const y = [x[0] - d[0] * 0.2, x[1], x[2] - d[2] * 0.2];
          bar(out, 'tile', f, y, x, 0.12, 0.3, c.horn ?? c.ridge, 0.05);
        }
        bar(out, 'tile', f, [p[0], p[1] + hip * 0.9, p[2]], [p[0] + d[0] * 0.45, p[1] + d[1] * 0.45 + hip * 0.9, p[2] + d[2] * 0.45], 0.2, 0.42, c.horn ?? c.ridge, 0.1);
      }
  }
  // Main ridge and its ends.
  const half = o.gable ? o.gv - 0.1 : o.tx;
  if (half > 0.3) {
    const n = o.rise ? pick(detail, 1, 2, 4, 8) : 1,
      line = range(n + 1).map((i) => { const a = (2 * i) / n - 1; return [a * half, o.mid + o.rise * a * a, 0]; });
    for (let i = 0; i < n; i++) {
      bar(out, 'tile', f, line[i], line[i + 1], ridge * 0.55, ridge, c.ridge, 0.35);
      if (detail > 1) bar(out, 'tile', f, line[i].map((v, j) => v + (j === 1 ? ridge : 0)), line[i + 1].map((v, j) => v + (j === 1 ? ridge : 0)), ridge * 0.72, 0.12, c.rib, 0.02);
    }
    if (detail > 1) {
      for (const e of [-1, 1]) ends(out, f, [e * half, o.yR, 0], e, horn, detail, c.horn ?? c.ridge);
    }
  }
  if (finial) finial(o.yR);
}
/**
 * Round rafters under the eave of side k: square to the wall along it, and fanned out from the last metre before the
 * corner column. h, d, y are the half length, distance and height of the wall plate.
 */
function poles(out, f, o, k, h, d, y, { gap, r, thick }, c) {
  const L = o.half(k, 1),
    n = Math.round((2 * L - 0.4) / gap),
    turnIn = h - 0.9;
  for (let i = 0; i < n; i++) {
    const u = -L + 0.3 + (i / (n - 1)) * (2 * L - 0.6),
      a = Math.abs(u),
      v = a < turnIn ? u : Math.sign(u) * (turnIn + ((a - turnIn) / (L - turnIn)) * (h - turnIn)),
      e = o.at(k, 1, u / L),
      w = turn(k, v, y, d - 0.1),
      l = Math.hypot(e[0] - w[0], e[2] - w[2]),
      t = [(e[0] - w[0]) / l, 0, (e[2] - w[2]) / l],
      b = [e[0] - t[0] * 0.05, e[1] - thick - r * 0.6, e[2] - t[2] * 0.05],
      m = [w[0], w[1] - r, w[2]];
    const ring = (p, s) => range(6).map((j) => { const g = (j * Math.PI) / 3; return [p[0] - t[2] * Math.cos(g) * r * s, p[1] + Math.sin(g) * r * s, p[2] + t[0] * Math.cos(g) * r * s]; });
    const [P, Q] = [ring(b, 1), ring(m, 1)];
    for (const j of [3, 4, 5]) quad(out, 'paint', f, P[j], P[(j + 1) % 6], Q[(j + 1) % 6], Q[j], c.rafter);
    quad(out, 'paint', f, P[0], P[1], P[2], P[3], c.tip);
    quad(out, 'paint', f, P[3], P[4], P[5], P[0], c.tip);
    quad(out, 'paint', f, P[1], P[0], Q[0], Q[1], c.rafter);
    quad(out, 'paint', f, P[3], P[2], Q[2], Q[3], c.rafter);
  }
}
/** Gable walls, verge ridges and barge boards of a hip-and-gable roof. */
function gablet(out, f, o, detail, c, hip) {
  const n = pick(detail, 1, 1, 2, 3),
    x = o.gv - (c.verge ?? 0.55),
    yB = o.Y(o.gable);
  for (const e of [-1, 1]) {
    const pts = range(n + 1).map((i) => { const s = (o.gable * i) / n; return [o.Y(s), o.hz * s]; });
    for (let i = 0; i < n; i++)
      for (const s of [-1, 1]) {
        const [y0, z0] = pts[i],
          [y1, z1] = pts[i + 1],
          q = [[e * x, yB, s * z1], [e * x, yB, s * z0], [e * x, y0, s * z0], [e * x, y1, s * z1]];
        if (e * s < 0) q.reverse();
        patch(out, 'paint', f, ...q, c.gable);
        // Barge board under the verge, and the underside behind it.
        const b = [[e * o.gv, y1 - 0.5, s * z1], [e * o.gv, y0 - 0.5, s * z0], [e * o.gv, y0, s * z0], [e * o.gv, y1, s * z1]],
          u = [[e * o.gv, y1 - 0.12, s * z1], [e * x, y1 - 0.12, s * z1], [e * x, y0 - 0.12, s * z0], [e * o.gv, y0 - 0.12, s * z0]];
        if (e * s < 0) { b.reverse(); u.reverse(); }
        quad(out, 'paint', f, ...b, c.barge);
        quad(out, 'paint', f, ...u, c.barge);
        if (detail > 1) bar(out, 'tile', f, [e * (o.gv - 0.18), y0, s * z0], [e * (o.gv - 0.18), y1, s * z1], hip * 0.85, hip, c.ridge, 0.1);
      }
    // The ledge of the skirt under the gable.
    const l = [[e * o.gv, yB, o.hz * o.gable], [e * o.gv, yB, -o.hz * o.gable], [e * x, yB + 0.15, -o.hz * o.gable], [e * x, yB + 0.15, o.hz * o.gable]];
    if (e < 0) l.reverse();
    quad(out, 'tile', f, ...l, c.tile);
    if (detail === 3 && c.stud) {
      const h = o.yR - yB,
        g = (z, y, r) => { const q = [[e * (x + 0.05), y - r, 0 + z], [e * (x + 0.05), y, z - e * r], [e * (x + 0.05), y + r, z], [e * (x + 0.05), y, z + e * r]]; quad(out, 'paint', f, ...q, c.stud); };
      g(0, yB + h * 0.42, h * 0.17);
      for (const s of [-1, 1]) g(s * o.hz * o.gable * 0.38, yB + h * 0.2, h * 0.11);
    }
  }
}
/** End walls of a plain gabled roof, up to the tiles. */
function gabled(out, f, o, detail, wall, c, thick) {
  const n = pick(detail, 1, 1, 2, 4);
  for (const e of [-1, 1])
    for (let i = 0; i < n; i++)
      for (const s of [-1, 1]) {
        const t = wall[1] / o.hz,
          a = (t * i) / n,
          b = (t * (i + 1)) / n,
          x = e * (o.hx - (c.verge ?? 0.05)),
          q = [[x, wall[2], s * o.hz * b], [x, wall[2], s * o.hz * a], [x, o.Y(a) - 0.05, s * o.hz * a], [x, o.Y(b) - 0.05, s * o.hz * b]],
          g = [[e * o.hx, o.Y(b) - thick, s * o.hz * b], [e * o.hx, o.Y(a) - thick, s * o.hz * a], [e * o.hx, o.Y(a), s * o.hz * a], [e * o.hx, o.Y(b), s * o.hz * b]];
        if (e * s < 0) { q.reverse(); g.reverse(); }
        patch(out, 'plaster', f, ...q, c.gable);
        quad(out, 'tile', f, ...g, c.edge ?? c.tile);
        if (detail > 1) bar(out, 'tile', f, [e * (o.hx - 0.12), o.Y(a), s * o.hz * a], [e * (o.hx - 0.12), o.Y(b), s * o.hz * b], 0.26, 0.26, c.ridge, 0.08);
      }
}

/**
 * One wall in bays. `marks` are the column positions along the wall, `kinds` what fills each bay:
 * wall, leaf (a row of latticed doors), window (the same over a sill), open (a dark doorway between two leaves),
 * plank (a studded board door), bars (a window of upright bars over a sill), none.
 */
export function bayWall(out, S, marks, kinds, y0, y1, detail, c, { sill = 1.1, leaves = 4, dado = 0, post = 0.2, frame = 0.14, head = null } = {}) {
  for (let i = 0; i + 1 < marks.length; i++) {
    const a = marks[i],
      b = marks[i + 1],
      kind = kinds[i];
    if (kind === 'none') continue;
    if (kind === 'wall') {
      if (dado) slab(out, 'stone', S, a, b, y0, y0 + dado, 0, 0.08, c.sill, { bottom: false, ends: false });
      flat(out, 'plaster', S, a, b, y0 + dado, y1, 0, c.wall);
      continue;
    }
    if (detail < 2) {
      flat(out, 'paint', S, a, b, y0, y1, 0, c.wood);
      if (detail === 1 && kind !== 'wall') flat(out, 'dark', S, a + (b - a) * (kind === 'open' ? 0.3 : 0.1), b - (b - a) * (kind === 'open' ? 0.3 : 0.1), y0 + (kind === 'open' ? 0 : (y1 - y0) * 0.5), y1 - 0.25, 0.04, kind === 'plank' ? c.wood : c.pane);
      continue;
    }
    let yB = y0;
    if (kind === 'window' || kind === 'bars') {
      yB = y0 + sill;
      slab(out, kind === 'bars' && c.sillSlot ? c.sillSlot : 'stone', S, a, b, y0, yB, -0.1, 0.14, c.sill, { bottom: false, ends: false });
    }
    // Head and jambs.
    const top = head ? y0 + head : y1,
      l = a + post,
      r = b - post,
      m = frame;
    if (top < y1) flat(out, c.overSlot ?? 'paint', S, a, b, top, y1, 0, c.over ?? c.wood);
    slab(out, 'paint', S, a, b, top - m, top, -0.1, 0.12, c.frame ?? c.wood, { top: top < y1, ends: false });
    slab(out, 'paint', S, a, b, yB, yB + m, -0.1, 0.12, c.frame ?? c.wood, { bottom: false, ends: false });
    for (const [p, q] of [[a, l], [r, b]]) slab(out, 'paint', S, p, q, yB, top, -0.1, 0.1, c.frame ?? c.wood, { bottom: false, top: false });
    const u0 = l,
      u1 = r,
      v0 = yB + m,
      v1 = top - m;
    if (kind === 'bars') {
      flat(out, 'dark', S, u0, u1, v0, v1, -0.06, c.pane);
      const n = detail === 3 ? Math.max(5, Math.round((u1 - u0) / 0.21)) : Math.max(4, Math.round((u1 - u0) / 0.42));
      for (let j = 0; j < n; j++) {
        const u = u0 + ((j + 0.5) / n) * (u1 - u0),
          w = ((u1 - u0) / n) * 0.26;
        if (detail === 3) slab(out, 'paint', S, u - w, u + w, v0, v1, -0.05, 0.03, c.wood, { bottom: false, top: false });
        else flat(out, 'paint', S, u - w, u + w, v0, v1, 0, c.wood);
      }
      continue;
    }
    if (kind === 'plank') {
      flat(out, 'paint', S, u0, u1, v0, v1, -0.05, c.leaf ?? c.wood);
      if (detail < 3) { flat(out, 'dark', S, (u0 + u1) / 2 - 0.02, (u0 + u1) / 2 + 0.02, v0, v1, -0.03, c.pane); continue; }
      flat(out, 'dark', S, (u0 + u1) / 2 - 0.02, (u0 + u1) / 2 + 0.02, v0, v1, -0.03, c.pane);
      // Rows of nail heads.
      for (const t of [0.12, 0.32, 0.52, 0.72, 0.9])
        for (let j = 0; j < 12; j++) {
          const u = u0 + ((j + 0.5) / 12) * (u1 - u0),
            y = v0 + (v1 - v0) * t;
          flat(out, 'paint', S, u - 0.05, u + 0.05, y - 0.05, y + 0.05, -0.015, c.nail ?? c.frame ?? c.wood);
        }
      continue;
    }
    const n = kind === 'open' ? 4 : leaves,
      w = (u1 - u0) / n;
    if (kind === 'open') flat(out, 'dark', S, u0 + w, u1 - w, v0, v1, -0.1, c.deep ?? c.pane);
    for (let j = 0; j < n; j++) {
      if (kind === 'open' && (j === 1 || j === 2)) continue;
      const p = u0 + w * j + 0.03,
        q = p + w - 0.06,
        low = kind === 'window' ? v0 : v0 + (v1 - v0) * 0.42;
      flat(out, 'paint', S, p, q, v0, v1, 0, c.leaf ?? c.wood);
      flat(out, 'dark', S, p + 0.09, q - 0.09, low + 0.08, v1 - 0.1, 0.02, c.pane);
      if (detail < 3) continue;
      const g = [p + 0.09, q - 0.09, low + 0.08, v1 - 0.1],
        nx = 4,
        ny = Math.max(3, Math.round((g[3] - g[2]) / 0.26));
      for (let t = 1; t < nx; t++) flat(out, 'paint', S, g[0] + ((g[1] - g[0]) * t) / nx - 0.022, g[0] + ((g[1] - g[0]) * t) / nx + 0.022, g[2], g[3], 0.045, c.lattice ?? c.wood);
      for (let t = 1; t < ny; t++) flat(out, 'paint', S, g[0], g[1], g[2] + ((g[3] - g[2]) * t) / ny - 0.022, g[2] + ((g[3] - g[2]) * t) / ny + 0.022, 0.05, c.lattice ?? c.wood);
      if (kind !== 'window' && c.gilt) {
        const h = low - v0,
          cx = (p + q) / 2,
          cy = v0 + h * 0.42,
          e = Math.min(w * 0.3, h * 0.26);
        for (const [d, col] of [[0.03, c.gilt], [0.045, c.leaf ?? c.wood]]) {
          const s = d < 0.04 ? e : e * 0.6;
          quad(out, 'paint', S.f, S.q(cx, cy - s, d), S.q(cx + s, cy, d), S.q(cx, cy + s, d), S.q(cx - s, cy, d), col);
        }
      }
    }
  }
}
/** Round columns at the marks of a wall. */
export function columns(out, S, marks, y0, y1, r, detail, color, { d = 0.05, slot = 'paint', base = null } = {}) {
  for (const u of marks) {
    const p = S.q(u, 0, d),
      n = pick(detail, 4, 4, 6, 10);
    lathe(out, slot, S.f.xz(p[0], p[2]), [[S.f.y + y0, r, r], [S.f.y + y1, r * 0.95, r * 0.95]], n, color, { capTop: false, rotation: Math.PI / 4 });
    if (base && detail > 2) lathe(out, 'stone', S.f.xz(p[0], p[2]), [[S.f.y + y0 - 0.02, r * 1.75, r * 1.75], [S.f.y + y0 + r * 0.3, r * 1.6, r * 1.6], [S.f.y + y0 + r * 0.45, r * 1.05, r * 1.05]], n, base, { capTop: false });
  }
}
export { around };
