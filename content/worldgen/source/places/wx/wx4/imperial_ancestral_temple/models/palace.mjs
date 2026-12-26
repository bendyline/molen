/**
 * Halls of Beijing's palace style, put together from hall.mjs and wa.mjs: painted beams with their rows of bracket sets,
 * skirts of tile for the lower of two eaves, storeys with a gallery of columns round them, balconies, stone platforms
 * with steps and balustrades. Colours come from the caller (`c`), slots are tile, paint, plaster, stone, dark, gilt.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { bayWall, columns, roof, shape } from './hall.mjs';
import { around, bar, box, flat, flight, lathe, pick, quad, side, slab } from './wa.mjs';

const fall = (s, k) => s + k * s * (1 - s);
const range = (n) => Array.from({ length: n }, (_, i) => i);
const turn = (k, u, y, d) => (k === 0 ? [u, y, d] : k === 1 ? [d, y, -u] : k === 2 ? [-u, y, -d] : [-d, y, u]);

/** Column positions along a wall 2·half long, from the widths of its bays. */
export const marks = (half, bays) => {
  const sum = bays.reduce((a, b) => a + b, 0),
    list = [0];
  for (const b of bays) list.push(list.at(-1) + (b / sum) * 2 * half);
  return list;
};

/** A ring of tiles round a wall: from the eave hx, hz at yE up to tx, tz at yT. The shape hall.mjs' roof() draws. */
export function skirt({ hx, hz, tx, tz, yE, yT, sag = 0.22, lift = 0.4, swing = 0.2 }) {
  const X = (s) => tx + (hx - tx) * s,
    Z = (s) => tz + (hz - tz) * s,
    Y = (s) => yT - (yT - yE) * fall(s, sag);
  const at = (k, s, a, dy = 0) => {
    const c = Math.pow(Math.abs(a), 4) * Math.pow(s, 3),
      [half, out] = k % 2 ? [Z(s), X(s)] : [X(s), Z(s)];
    return turn(k, a * (half + swing * c), Y(s) + lift * c + dy, out + swing * c);
  };
  return { at, half: (k, s) => (k % 2 ? Z(s) : X(s)), X, Y, sides: [0, 1, 2, 3], top: () => 0, hx, hz, yE, yR: yT, tx: 0, tz, wide: tx, flat: true, gable: 0, gv: 0, lift, swing };
}
/**
 * A hip-and-gable roof whose skirt has the same fall on all sides: `gv` is half the length of the ridge. Seen from afar
 * the gables are left out and the ends fall straight from the ridge.
 */
export function topRoof(out, f, { gv, ...o }, detail, opts) {
  roof(out, f, shape(detail < 1 ? { ...o, tx: gv * 0.97 } : { ...o, tx: gv, gv, gable: 1 - (o.hx - gv) / o.hz }), detail, opts);
}
/** The skirt drawn, with the ridge that closes it against the wall above. */
export function skirtRoof(out, f, o, detail, opts) {
  roof(out, f, o, detail, opts);
  if (detail < 2) return;
  const [x, z, y, w] = [o.wide + 0.1, o.tz + 0.1, o.yR, opts.band ?? 0.32];
  for (const [a, b] of [[[-x, y, z], [x, y, z]], [[x, y, z], [x, y, -z]], [[x, y, -z], [-x, y, -z]], [[-x, y, -z], [-x, y, z]]]) bar(out, 'tile', f, a, b, w, w, opts.c.ridge, 0.2);
}

/**
 * Painted beams from y0 to y1 round a hall and the row of small bracket sets from y1 up to the eave boards at y2, `reach`
 * metres out. `at` gives the columns along the long and the short sides, `step` the distance between the sets.
 */
export function beams(out, f, hx, hz, [y0, y1, y2], reach, detail, at, c, { step = 2.1, two = true, keep = () => true } = {}) {
  around(f, hx, hz).forEach((S, k) => {
    const L = S.length;
    if (detail < 1 || !keep(k)) return;
    if (detail < 2) {
      flat(out, 'paint', S, 0, L, y0, y1, 0.06, c.green);
      quad(out, 'paint', f, S.q(0, y1, 0.06), S.q(L, y1, 0.06), S.q(L + reach, y2, reach), S.q(-reach, y2, reach), c.under);
      return;
    }
    const m = y0 + (y1 - y0) * 0.45,
      list = at[k % 2];
    for (const [v0, v1, d] of detail === 3 && two ? [[y0, m, 0.1], [m, y1, 0.16]] : [[y0, y1, 0.14]]) {
      slab(out, 'paint', S, -d, L + d, v0, v1, 0, d, d < 0.12 ? (c.low ?? c.green) : c.green, { ends: false, top: false, bottom: detail === 3 });
      for (let i = 0; i + 1 < list.length; i++) {
        const a = list[i] + 0.2,
          w = list[i + 1] - 0.2 - a,
          e = Math.min(0.07, (v1 - v0) * 0.14);
        if (w < 0.4) continue;
        const P = (p, q, col, x = 0.012) => flat(out, 'paint', S, a + w * p, a + w * q, v0 + e, v1 - e, d + x, col);
        if (d < 0.12) {
          // The lower beam is plainer.
          P(0.16, 0.3, c.blue);
          P(0.7, 0.84, c.blue);
          P(0.36, 0.64, (i + k) % 2 ? c.gold : c.blue);
          continue;
        }
        if (detail === 3 && w > 2) for (const p of [0.02, 0.9]) P(p, p + 0.08, c.pale);
        if (detail === 3 || w > 3) for (const p of [0.13, 0.73]) P(p, p + 0.14, c.blue);
        P(0.32, 0.68, (i + k) % 2 ? c.blue : c.gold);
        if (detail === 3 && w > 2) P(0.38, 0.62, (i + k) % 2 ? c.gold : c.green, 0.024);
      }
    }
    quad(out, 'paint', f, S.q(-0.02, y1, 0.02), S.q(L + 0.02, y1, 0.02), S.q(L + 0.05, y2, 0.05), S.q(-0.05, y2, 0.05), c.under);
    quad(out, 'paint', f, S.q(-reach, y2, reach), S.q(0, y2, 0), S.q(L, y2, 0), S.q(L + reach, y2, reach), c.under);
    const pace = detail < 3 ? step * 3 : k ? step * 1.5 : step,
      n = Math.max(1, Math.round(L / pace)),
      h = y2 - y1;
    for (let i = 0; i <= n; i++) {
      const u = (L * i) / n,
        [arm, brace] = [c.arm ?? c.green, c.brace ?? c.blue],
        col = i % 2 ? brace : arm;
      if (detail === 2) {
        quad(out, 'paint', f, S.q(u - 0.4, y1 + 0.05, 0.1), S.q(u + 0.4, y1 + 0.05, 0.1), S.q(u + 0.9, y2, reach * 0.9), S.q(u - 0.9, y2, reach * 0.9), col);
        continue;
      }
      // A set: the block, then two arms, each wider and farther out.
      flat(out, 'paint', S, u - 0.14, u + 0.14, y1, y1 + h * 0.34, 0.2, col);
      for (const [v0, v1, r, w, k2] of [[0.34, 0.62, 0.5, pace * 0.17, i + 1], [0.62, 0.98, 0.92, pace * 0.27, i]]) {
        const [a, b, d] = [y1 + h * v0, y1 + h * v1, reach * r],
          q = k2 % 2 ? brace : arm,
          x = w * 0.72;
        quad(out, 'paint', f, S.q(u - x, a, d), S.q(u + x, a, d), S.q(u + w, b, d), S.q(u - w, b, d), q);
        quad(out, 'paint', f, S.q(u - x, a, 0.05), S.q(u + x, a, 0.05), S.q(u + x, a, d), S.q(u - x, a, d), q);
        quad(out, 'paint', f, S.q(u + x, a, d), S.q(u + x, a, 0.05), S.q(u + w, b, 0.05), S.q(u + w, b, d), q);
        quad(out, 'paint', f, S.q(u - x, a, 0.05), S.q(u - x, a, d), S.q(u - w, b, d), S.q(u - w, b, 0.05), q);
      }
      if (i < n && c.flame) {
        const v = u + L / n / 2;
        quad(out, 'paint', f, S.q(v - 0.22, y1 + 0.04, 0.06), S.q(v + 0.22, y1 + 0.04, 0.06), S.q(v + 0.02, y1 + h * 0.6, 0.08), S.q(v - 0.02, y1 + h * 0.6, 0.08), c.flame);
      }
    }
  });
}
/** Carved brackets under the beams, in the upper corners of open bays. */
export function corbels(out, S, list, y, detail, color, { r = 0.7, h = 0.42, d = 0.04 } = {}) {
  if (detail < 3) return;
  for (let i = 0; i + 1 < list.length; i++) {
    const [a, b] = [list[i] + 0.16, list[i + 1] - 0.16],
      w = Math.min(r, (b - a) * 0.3);
    quad(out, 'paint', S.f, S.q(a, y - h, d), S.q(a + w * 0.45, y - h * 0.62, d), S.q(a + w, y, d), S.q(a, y, d), color);
    quad(out, 'paint', S.f, S.q(b - w * 0.45, y - h * 0.62, d), S.q(b, y - h, d), S.q(b, y, d), S.q(b - w, y, d), color);
  }
}

/** Walls in bays round a rectangle; kinds[k] fills the bays of side k (see hall.mjs), `at` are the columns. */
export function body(out, f, wx, wz, y0, y1, at, kinds, detail, c, { r = 0.24, posts = true, dado = 0, sill = 1.0, base = c.marble, leaves = 4 } = {}) {
  around(f, wx, wz).forEach((S, k) => {
    const L = S.length,
      list = at[k % 2],
      fill = kinds[k];
    if (detail < 1) return flat(out, fill === 'wall' ? 'plaster' : 'paint', S, 0, L, y0 < 2 ? -1.5 : y0, y1, 0, fill === 'wall' ? c.wall : c.wood);
    if (fill === 'wall') {
      if (dado) flat(out, 'stone', S, 0, L, y0, y0 + dado, 0.06, c.sill);
      flat(out, 'plaster', S, 0, L, y0 + (dado ? dado - 0.02 : 0), y1, 0, c.wall);
      if (detail < 2) return;
    } else if (detail < 2) {
      flat(out, 'paint', S, 0, L, y0, y1, 0, c.wood);
      flat(out, 'dark', S, L * 0.06, L * 0.94, y0 + (y1 - y0) * 0.45, y1 - 0.4, 0.05, c.pane);
      return;
    } else bayWall(out, S, list, fill, y0, y1, detail, c, { sill, dado, leaves });
    if (posts && (detail > 2 || fill !== 'wall')) columns(out, S, fill === 'wall' ? [0, L] : list, y0, y1, r, detail, c.column, { base });
    else if (detail > 2) slab(out, 'paint', S, -0.13, 0.13, y0, y1, -0.13, 0.13, c.frame, { bottom: false, top: false });
  });
}
/** Free columns round a gallery; at the district level only those on the front. */
export function colonnade(out, f, wx, wz, y0, y1, at, detail, c, { r = 0.27, sides = [0, 1, 2, 3], base = c.marble, corbel = c.gold, corbelAt = {} } = {}) {
  if (detail < 1) return;
  around(f, wx, wz).forEach((S, k) => {
    if (!sides.includes(k) || (detail < 2 && k)) return;
    const list = at[k % 2],
      own = sides.includes((k + 3) % 4) && detail > 1 ? list.slice(1) : list;
    columns(out, S, own, y0, y1, r, detail, c.column, { d: 0, base: k ? null : base });
    if (corbel) corbels(out, S, list, y1, detail, corbel, corbelAt);
  });
}
/** A balcony: its floor, the fascia with gilt clouds, and a railing. */
export function balcony(out, f, hx, hz, y0, y1, detail, c, { rail = 0.95, inner = 1, gaps = {} } = {}) {
  box(out, 'paint', f, [-hx, y0, -hz], [hx, y1, hz], c.fascia, { bottom: true });
  if (detail < 1) return;
  around(f, hx, hz).forEach((S, k) => {
    const L = S.length;
    if (detail < 3) {
      flat(out, 'paint', S, 0, L, y0 + (y1 - y0) * 0.2, y1 - (y1 - y0) * 0.25, 0.04, c.cloud);
    } else {
      slab(out, 'paint', S, -0.06, L + 0.06, y1 - 0.14, y1, 0, 0.08, c.cloud, { ends: false });
      const n = Math.round(L / 0.62),
        h = y1 - y0;
      for (let i = 0; i < n; i++) {
        const [a, b] = [(i / n) * L, ((i + 1) / n) * L],
          m = (a + b) / 2,
          w = (b - a) / 2;
        quad(out, 'paint', f, S.q(m - w * 0.75, y0 + h * 0.36, 0.05), S.q(m, y0 + h * 0.06, 0.05), S.q(m + w * 0.75, y0 + h * 0.36, 0.05), S.q(m, y0 + h * 0.7, 0.05), c.cloud);
        quad(out, 'paint', f, S.q(m - w * 0.3, y0 + h * 0.37, 0.07), S.q(m, y0 + h * 0.23, 0.07), S.q(m + w * 0.3, y0 + h * 0.37, 0.07), S.q(m, y0 + h * 0.52, 0.07), c.fascia);
      }
    }
    if (!rail) return;
    const cut = gaps[k],
      runs = cut ? [[0.1, cut[0]], [cut[1], L - 0.1]] : [[0.1, L - 0.1]];
    for (const [a, b] of runs) {
      if (b - a < 0.3) continue;
      if (detail < 2) {
        flat(out, 'paint', S, a, b, y1, y1 + rail, -0.15, c.wood);
        continue;
      }
      for (const v of detail === 3 ? [0.3, 0.92] : [0.9]) slab(out, 'paint', S, a, b, y1 + rail * v - 0.05, y1 + rail * v + 0.05, -0.2, -0.1, c.wood, { ends: false, bottom: detail === 3 });
      const n = Math.max(1, Math.round((b - a) / (detail === 3 ? 0.55 : 2)));
      for (let i = 0; i <= n; i++) {
        const u = a + ((b - a) * i) / n;
        flat(out, 'paint', S, u - 0.05, u + 0.05, y1, y1 + rail * 0.9, -0.12, i % 4 && detail === 3 ? c.green : c.wood);
      }
    }
  });
}

/** A stone platform: faces, a paler edge, and its top. */
export function platform(out, f, [x0, z0, x1, z1], y, detail, c, { deep = 2, y0 = 0, top = c.pave, edge = 0.16 } = {}) {
  if (detail < 1) return; // the walls go down instead, see body()
  box(out, 'stone', f, [x0, y0 - deep, z0], [x1, y, z1], c.stone, { topColor: top });
  if (detail < 2) return;
  const S = [side(f, [x0, z1], [x1, z1]), side(f, [x1, z1], [x1, z0]), side(f, [x1, z0], [x0, z0]), side(f, [x0, z0], [x0, z1])];
  for (const s of S) {
    slab(out, 'stone', s, -0.05, s.length + 0.05, y - edge, y + 0.012, -0.35, 0.05, c.marble, { ends: false });
    if (detail === 3) slab(out, 'stone', s, -0.05, s.length + 0.05, y0 - 0.2, y0 + edge, 0, 0.07, c.marble, { ends: false, bottom: false });
  }
}
/**
 * A marble balustrade along a line of points at height y: posts with carved heads, and slabs with an opening between
 * them. `gap` is the distance of the posts.
 */
export function balustrade(out, f, pts, y, detail, c, { gap = 1.9, h = 0.85, head = 0.42 } = {}) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const S = side(f, pts[i], pts[i + 1]),
      L = S.length;
    if (detail < 2) {
      if (detail) flat(out, 'stone', S, 0, L, y, y + h, 0, c.marble);
      continue;
    }
    const n = Math.max(1, Math.round(L / (detail === 3 ? gap : gap * 2)));
    if (detail === 2) slab(out, 'stone', S, 0, L, y, y + h * 0.85, -0.06, 0.06, c.marble, { ends: false, bottom: false });
    else {
      slab(out, 'stone', S, 0, L, y, y + h * 0.5, -0.07, 0.07, c.marble, { ends: false, bottom: false });
      slab(out, 'stone', S, 0, L, y + h * 0.72, y + h * 0.88, -0.08, 0.08, c.marble, { ends: false });
    }
    for (let j = i ? 1 : 0; j <= n; j++) {
      const u = (L * j) / n,
        w = 0.12;
      slab(out, 'stone', S, u - w, u + w, y, y + h * 1.05, -w, w, c.marble, { bottom: false });
      if (detail === 3) {
        const q = S.q(u, 0, 0);
        lathe(out, 'stone', f.xz(q[0], q[2]), [[f.y + y + h * 1.05, 0.08, 0.08], [f.y + y + h * 1.12, 0.12, 0.12], [f.y + y + h * 1.05 + head, 0.09, 0.09]], 5, c.marble);
        if (j < n) {
          const m = u + L / n / 2;
          slab(out, 'stone', S, m - 0.13, m + 0.13, y + h * 0.48, y + h * 0.74, -0.06, 0.06, c.marble, { top: false, bottom: false });
        }
      }
    }
  }
}
/** A name board hung under the eave, leaning forward: gilt frame, blue field. */
export function board(out, S, u, y, w, h, d, detail, c) {
  if (detail < 2) return;
  const q = (a, b, e) => S.q(u + a, y + b, d + e + (b / h) * 0.28);
  const R = (x, v0, v1, e, col) => quad(out, 'paint', S.f, q(-x, v0, e), q(x, v0, e), q(x, v1, e), q(-x, v1, e), col);
  R(w / 2, 0, h, 0.02, c.frameGold ?? c.gold);
  R(w / 2 - 0.16, 0.16, h - 0.16, 0.05, c.boardBlue ?? c.blue);
  if (detail < 3) return;
  const b = [q(w / 2, 0, -0.1), q(-w / 2, 0, -0.1), q(-w / 2, h, -0.1), q(w / 2, h, -0.1)];
  quad(out, 'paint', S.f, ...b, c.under);
  quad(out, 'paint', S.f, q(w / 2, 0, 0.02), q(w / 2, 0, -0.1), q(w / 2, h, -0.1), q(w / 2, h, 0.02), c.gold);
  quad(out, 'paint', S.f, q(-w / 2, 0, -0.1), q(-w / 2, 0, 0.02), q(-w / 2, h, 0.02), q(-w / 2, h, -0.1), c.gold);
  quad(out, 'paint', S.f, q(-w / 2, 0, -0.1), q(w / 2, 0, -0.1), q(w / 2, 0, 0.02), q(-w / 2, 0, 0.02), c.gold);
}
/** Steps before a platform: `flights` as [centre, half width]; from the edge z0 at y0 down to y1. */
export function steps(out, f, flights, z0, y0, y1, detail, c, { run = 0.32, rise = 0.15, wall = 0.32, facing = 1 } = {}) {
  const n = Math.max(2, Math.round((y0 - y1) / rise));
  for (const [x, half] of flights) {
    const g = facing > 0 ? { p: (a, h, b) => f.p(x + a, h, b) } : { p: (a, h, b) => f.p(x - a, h, -b) };
    flight(out, 'stone', { ...f, ...g }, half, z0, y0, z0 + n * run, y1, n, detail, c.marble, { side: c.stone, wall: detail > 1 ? wall : 0 });
  }
}
export { range, pick };
