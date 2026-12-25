/**
 * Khmer palace halls on top of thai.mjs: gabled roofs that step down from a crossing, lean-to roofs that
 * follow a bent outline, tiered crowns, moulded terraces, white columns with bracket figures, walls with
 * crowned windows. A hall is drawn in a frame F of place-recipe-kit's facade(): plan points are [u, v],
 * u along the hall and v to its front. Rings run counterclockwise seen from above. `d` is the level of
 * detail, 0 skyline to 3 closeup.
 */
import { extrude, facade, fbox, lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { PLANS, bar, horn, roofLength, slope, stack } from './thai.mjs';

export const GROUND = -1.5;
const flat = ([x, , z]) => [x, z];
export const at = (F, [u, v], y) => F.P(u, y, v);

/** A ring moved outward by `o` (inward when negative), corners kept sharp. */
export function offset(ring, o) {
  const n = ring.length,
    dir = ring.map((p, i) => {
      const q = ring[(i + 1) % n],
        l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      return [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    });
  return ring.map((p, i) => {
    const a = dir[(i + n - 1) % n],
      b = dir[i],
      // Outward of a counterclockwise ring (v down the page) is the direction turned to the right hand.
      m = [-(a[1] + b[1]), a[0] + b[0]],
      k = (2 * o) / (m[0] * m[0] + m[1] * m[1]);
    return [p[0] + m[0] * k, p[1] + m[1] * k];
  });
}
export const rect = (a, b, u = 0, v = 0) => [[u - a, v + b], [u + a, v + b], [u + a, v - b], [u - a, v - b]];
const convex = (ring, i) => {
  const n = ring.length,
    [p, q, r] = [ring[(i + n - 1) % n], ring[i], ring[(i + 1) % n]];
  return (q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0]) < 0;
};

/** Bands along a ring: rows of [height, offset, colour of the band that ends here]. */
export function bands(out, slot, F, ring, rows) {
  const R = rows.map(([, o]) => (o ? offset(ring, o) : ring));
  for (let k = 1; k < rows.length; k++)
    ring.forEach((_, i) => {
      const j = (i + 1) % ring.length;
      quad4(out, slot, at(F, R[k - 1][i], rows[k - 1][0]), at(F, R[k - 1][j], rows[k - 1][0]), at(F, R[k][j], rows[k][0]), at(F, R[k][i], rows[k][0]), rows[k][2]);
    });
}
/** A solid on a ring with a flat top. */
export function block(out, slot, F, ring, y, Y, color, topColor = color) {
  extrude(out, slot, ring.map((p) => flat(at(F, p, 0))), y, Y, color, { topColor });
}

/** A moulded terrace with a coping and small barred openings. */
export function terrace(out, F, ring, Y, { wall, coping, vents = 0, slot = 'plaster' }, d) {
  if (d < 2) return block(out, slot, F, ring, GROUND, Y, wall, d ? coping : wall);
  const h = Y;
  if (d === 2) bands(out, slot, F, ring, [[GROUND, 0.25, wall], [h * 0.3, 0.25, wall], [h * 0.36, 0, wall], [h - 0.5, 0, wall]]);
  else bands(out, slot, F, ring, [[GROUND, 0.42, wall], [h * 0.2, 0.42, wall], [h * 0.25, 0.22, wall], [h * 0.36, 0.3, wall], [h * 0.4, 0.05, wall], [h * 0.69, 0.05, wall], [h * 0.75, 0.26, wall], [h * 0.8, 0.12, wall], [h - 0.35, 0.12, wall]]);
  block(out, slot, F, offset(ring, 0.3), Y - 0.35, Y, coping);
  if (!vents) return;
  const dark = rgb('3b3226');
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      n = Math.floor(l / vents);
    if (l < vents * 0.8) return;
    const W = facade(flat(at(F, p, 0)), dirIn(F, p, q));
    for (let k = 0; k < Math.max(1, n); k++) {
      const u = ((k + 0.5) * l) / Math.max(1, n),
        [y, Yy] = [h * 0.45, h * 0.65];
      quad4(out, slot, W.P(u - 0.6, y, 0.1), W.P(u + 0.6, y, 0.1), W.P(u + 0.6, Yy, 0.1), W.P(u - 0.6, Yy, 0.1), dark);
      if (d > 2) for (let b = 0; b < 4; b++) quad4(out, slot, W.P(u - 0.46 + b * 0.3 - 0.06, y, 0.16), W.P(u - 0.46 + b * 0.3 + 0.06, y, 0.16), W.P(u - 0.46 + b * 0.3 + 0.06, Yy, 0.16), W.P(u - 0.46 + b * 0.3 - 0.06, Yy, 0.16), wall);
    }
  });
}
export const dirIn = (F, p, q) => {
  const [a, b] = [at(F, p, 0), at(F, q, 0)],
    l = Math.hypot(b[0] - a[0], b[2] - a[2]);
  return [(b[0] - a[0]) / l, (b[2] - a[2]) / l];
};

/**
 * A lean-to roof between two matched rings, from `y` inside down to `Y` outside. `Ys` may give an edge its
 * own height at the eave as [[t, Y], …]: parts of the edge up to t, for eaves that step down.
 */
export function leanTo(out, F, inner, outer, y, Y, L, d, { eave = 0.32, ceiling, steps = {}, horns = true, fringe = false } = {}) {
  const n = inner.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n,
      mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    if (Math.hypot(outer[i][0] - outer[j][0], outer[i][1] - outer[j][1]) < 0.05) continue;
    const parts = d > 1 && steps[i] ? steps[i] : [[1, steps[i] ? (steps[i][0][1] + steps[i].at(-1)[1]) / 2 : Y]];
    let t0 = 0;
    parts.forEach(([t, H], k) => {
      const [a, b, c, e] = [mix(outer[i], outer[j], t0), mix(outer[i], outer[j], t), mix(inner[i], inner[j], t), mix(inner[i], inner[j], t0)];
      slope(out, at(F, a, H), at(F, b, H), at(F, c, y), at(F, e, y), L, d);
      if (k && d > 1) {
        // The step in the eave, closed by a board that stands up at its end.
        const [lo, hi] = [Math.min(H, parts[k - 1][1]), Math.max(H, parts[k - 1][1])],
          up = H < parts[k - 1][1] ? 1 : -1;
        const q = [at(F, e, y), at(F, a, lo - eave), at(F, a, hi + 0.12)];
        tri(out, L.bargeSlot, ...(up > 0 ? q.reverse() : q), L.barge);
      }
      if (d > 1) {
        const W = facade(flat(at(F, a, 0)), dirIn(F, a, b)),
          l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        quad4(out, L.bargeSlot, at(F, a, H - eave), at(F, b, H - eave), at(F, b, H), at(F, a, H), L.eave ?? L.barge);
        if (d > 2 && fringe) {
          const m = Math.round(l / 0.75);
          for (let q = 0; q < m; q++) tri(out, L.bargeSlot, W.P(((q + 1) * l) / m, H - eave, 0.02), W.P((q * l) / m, H - eave, 0.02), W.P(((q + 0.5) * l) / m, H - eave - 0.24, 0.02), L.eave ?? L.barge);
        }
        const [g, m] = ceiling ? [mix(ceiling[i], ceiling[j], t0), mix(ceiling[i], ceiling[j], t)] : [e, c],
          h = ceiling ? H - eave : y - eave * 1.2;
        quad4(out, 'plaster', at(F, b, H - eave), at(F, a, H - eave), at(F, g, h), at(F, m, h), L.soffit);
      }
      t0 = t;
    });
    if (d < 3 || !horns || !convex(outer, i)) continue;
    const H = steps[i]?.[0][1] ?? steps[(i + n - 1) % n]?.at(-1)[1] ?? Y,
      [t, f] = [at(F, inner[i], y), at(F, outer[i], H)],
      dir = [f[0] - t[0], 0, f[2] - t[2]],
      s = Math.hypot(...dir);
    bar(out, L.bargeSlot, t, f, [-dir[2] / s, 0, dir[0] / s], [0, 1, 0], 0.3, 0.16, L.barge);
    horn(out, L.bargeSlot, [f[0], f[1] + 0.1, f[2]], dir.map((v) => v / s), 1.25, L.barge, d);
  }
}

/**
 * Gabled roofs stepping down from a crossing. `arms` = {e, w, s, n}: each a list from the crossing outward
 * of [end, ridge, half width, foot, least level of detail]. `base` is the height of the roof under them.
 */
export function gables(out, F, [cu, cv], arms, base, L, d, { chofa = 2.6, recess = 0.8, band = 0 } = {}) {
  const o = flat(F.P(cu, 0, cv)),
    along = { e: F.along, w: F.along.map((c) => -c), s: F.normal, n: F.normal.map((c) => -c) };
  for (const [name, all] of Object.entries(arms)) {
    const G = facade(o, along[name]),
      drawn = all.filter((s) => d >= (s[4] ?? 0)),
      // Far away the roofs stand on the roof below them, and the last one drawn runs on to the end of the arm.
      list = d < 1 ? drawn.map(([end, ridge, w, y], k) => [k === drawn.length - 1 ? all.at(-1)[0] : end, ridge, w, Math.min(base, y)]) : drawn;
    list.forEach(([end, ridge, w, y], k) => {
      const u0 = k ? list[k - 1][0] - recess - 0.1 : 0;
      roofLength(out, G, u0, end, [[0, ridge, w, y]], L, d, { ends: [false, true], chofa, recess, eave: 0.32 });
      if (d < 1) return;
      const b = w - 0.35,
        lo = Math.min(base, y) - 0.25,
        u = d < 2 ? end : end - recess;
      // The drum under the roof: its sides, and the end wall down to the roof below.
      if (y - lo > 0.1) {
        for (const s of [1, -1]) {
          const q = [G.P(u0, lo, s * b), G.P(u, lo, s * b), G.P(u, y, s * b), G.P(u0, y, s * b)];
          quad4(out, 'plaster', ...(s > 0 ? q : q.reverse()), L.drum ?? L.barge);
        }
        quad4(out, 'plaster', G.P(u, lo, b), G.P(u, lo, -b), G.P(u, y, -b), G.P(u, y, b), L.drum ?? L.barge);
      }
      if (d < 3) return;
      const N = Math.round(Math.hypot(w, ridge - y) / 0.85);
      for (const s of [1, -1])
        for (let q = 1; q < N; q++) {
          // Flames along the barge boards.
          const p = (t, h) => {
            const m = Math.hypot(w, ridge - y);
            return G.P(end + 0.1, y + (ridge - y) * t + (h * w) / m + 0.28, s * (w * (1 - t) + (h * (ridge - y)) / m));
          };
          tri(out, L.bargeSlot, p((q - 0.4) / N, 0), p((q + 0.4) / N, 0), p((q + 0.45) / N, 0.42), L.barge);
        }
      if (band && k === list.length - 1) {
        // The moulded foot of the pediment.
        for (const [a, c, D] of [[0, 0.38, 0.22], [0.55, 0.9, 0.16]]) quad4(out, L.pedimentSlot, G.P(u + D, y + a * band, w - 0.5), G.P(u + D, y + a * band, -w + 0.5), G.P(u + D, y + c * band, -w + 0.7), G.P(u + D, y + c * band, w - 0.7), L.relief);
      }
    });
  }
}

/**
 * A tiered crown: `neck` [height, half width], `cornice` [foot, top, half width], tiers [eave, half width],
 * the cap [top, half width], then rings to `ring` and a needle to `tip`. `faces` puts the four white faces
 * between the cap and the rings.
 */
export function crown(out, p, { neck, cornice, tiers, cap, faces, ring, tip }, L, d) {
  const [G, T, D] = [L.gold, L.tile, L.shade];
  const all = [[cornice[1], cornice[2]], ...tiers];
  const foot = faces ? faces[1] : cap[0],
    r = (faces ? faces[2] * 0.72 : cap[1] * 0.62);
  if (d < 2) {
    const pick = d ? all : [all[0], all[Math.ceil(all.length / 2)]];
    const rows = [[neck[0], neck[1], G], [cornice[0], neck[1], G], ...pick.map(([y, w]) => [y, w, d ? T : G]), [cap[0], cap[1], T]];
    if (faces) rows.push([faces[0] - 0.1, faces[2], rgb('e8e2d0')], [faces[1], faces[2], rgb('e8e2d0')]);
    rows.push([foot + 0.1, r, G], [tip, 0, G]);
    return stack(out, 'gold', p, PLANS.plain, rows, { cap: false });
  }
  const plan = d === 3 ? PLANS.fine : PLANS.square;
  // The neck with its pilasters and the spreading cornice.
  stack(out, 'gold', p, plan, [[neck[0], neck[1], G], [cornice[0] - 0.4, neck[1], G], [cornice[0], neck[1] * 1.12, G], [(cornice[0] + cornice[1]) / 2, (neck[1] + cornice[2]) * 0.54, D], [cornice[1] - 0.35, cornice[2], G], [cornice[1], cornice[2], G]], { cap: true });
  const rows = [],
    tiled = [];
  all.forEach(([y, w], k) => {
    const [Y, W] = all[k + 1] ?? cap,
      h = Y - y;
    tiled.push([[y, w * 0.97, T], [Y - h * 0.22, W * 0.9, T]]);
    rows.push([[Y - h * 0.22, W * 0.9, G], [Y - h * 0.1, W * 1.02, G], [Y, W, G]]);
  });
  for (const t of tiled) stack(out, 'tile', p, plan, t, { cap: false });
  for (const g of rows) stack(out, 'gold', p, plan, g, { cap: true });
  const needle = [[foot, r, G]],
    n = d === 3 ? 8 : 3;
  for (let i = 0; i < n; i++) {
    const y = foot + ((ring - foot) * i) / n,
      Y = foot + ((ring - foot) * (i + 1)) / n,
      w = r * Math.pow(1 - i / (n + 1.3), 1.15);
    needle.push([y + (Y - y) * 0.3, w, G], [y + (Y - y) * 0.6, w * 0.98, G], [Y, w * 0.62, D]);
  }
  needle.push([ring + (tip - ring) * 0.12, r * 0.2, G], [tip, 0, G]);
  stack(out, 'gold', p, d === 3 ? PLANS.octagon : PLANS.plain, needle, { cap: false });
  if (faces) fourFaces(out, p, faces, L, d);
  if (d < 3) return;
  // Leaves on the corners and faces of every eave.
  all.forEach(([y, w], k) => {
    const s = Math.min(0.7, ((all[k + 1] ?? cap)[0] - y) * 0.55);
    for (let q = 0; q < 8; q++) {
      const a = (q * Math.PI) / 4,
        c = [Math.sin(a), Math.cos(a)],
        R = q % 2 ? w * 1.08 : w * 0.98,
        F = facade([p[0] + c[0] * R, p[1] + c[1] * R], [c[1], -c[0]]);
      const half = q % 2 ? s * 0.4 : s * 0.75;
      tri(out, 'gold', F.P(-half, y - 0.1, 0), F.P(half, y - 0.1, 0), F.P(0, y + s * (q % 2 ? 1.25 : 1.5), 0.04), G);
    }
  });
}

/** Four white faces looking to the four sides, under a gold band. */
function fourFaces(out, p, [y, Y, r], L, d) {
  const W = rgb('ecebe6'),
    dark = rgb('2f3438');
  stack(out, 'gold', p, PLANS.octagon, [[y - 0.6, r * 1.12, L.gold], [y, r * 0.9, L.gold]], { cap: true });
  stack(out, 'plaster', p, PLANS.octagon, [[y, r * 0.78, W], [y + (Y - y) * 0.3, r * 0.98, W], [y + (Y - y) * 0.72, r, W]], { cap: false });
  stack(out, 'gold', p, PLANS.octagon, [[y + (Y - y) * 0.72, r * 1.06, L.gold], [y + (Y - y) * 0.86, r * 1.02, L.gold], [Y, r * 0.74, L.gold]], { cap: true });
  if (d < 3) return;
  const h = Y - y;
  for (let q = 0; q < 4; q++) {
    const c = [[0, 1], [1, 0], [0, -1], [-1, 0]][q],
      F = facade([p[0] + c[0] * r, p[1] + c[1] * r], [c[1], -c[0]]);
    const f = (u, t, D) => F.P(u * r, y + t * h, D);
    // The oval of the face, the nose, the eyes, brows and mouth.
    const ring = [[-0.2, 0.03], [0.2, 0.03], [0.42, 0.24], [0.44, 0.5], [0.34, 0.72], [-0.34, 0.72], [-0.44, 0.5], [-0.42, 0.24]];
    ring.forEach((a, i) => tri(out, 'plaster', f(...a, -0.02), f(...ring[(i + 1) % ring.length], -0.02), f(0, 0.4, 0.2), W));
    tri(out, 'plaster', f(-0.09, 0.31, 0.2), f(0.09, 0.31, 0.2), f(0, 0.52, 0.2), W);
    tri(out, 'plaster', f(-0.09, 0.31, 0.2), f(0, 0.33, 0.4), f(0, 0.52, 0.2), W);
    tri(out, 'plaster', f(0, 0.33, 0.4), f(0.09, 0.31, 0.2), f(0, 0.52, 0.2), W);
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-0.3, -0.08] : [0.08, 0.3];
      quad4(out, 'wood', f(a, 0.47, 0.17), f(b, 0.47, 0.17), f(b, 0.51, 0.17), f(a, 0.51, 0.17), dark);
      quad4(out, 'wood', f(a, 0.57, 0.14), f(b, 0.57, 0.14), f(b, 0.59, 0.14), f(a, 0.59, 0.14), dark);
    }
    quad4(out, 'wood', f(-0.14, 0.2, 0.17), f(0.14, 0.2, 0.17), f(0.14, 0.24, 0.17), f(-0.14, 0.24, 0.17), rgb('9a4a40'));
  }
}

/** Columns at plan points [u, v, facing u, facing v]: base, shaft, spreading capital, bracket figure. */
export function columns(out, F, points, y, Y, r, { shaft, cap, foot }, d, { brackets = true, top } = {}) {
  if (d < 1) return;
  for (const [u, v, a = 0, b = 0] of points) {
    const p = flat(F.P(u, 0, v)),
      H = top?.(u, v) ?? Y;
    if (d < 3) {
      const c = [[-r, r], [r, r], [r, -r], [-r, -r]].map(([x, z]) => [p[0] + x, p[1] + z]);
      const faces = d === 1 ? 4 : 4;
      for (let i = 0; i < faces; i++) {
        const [m, n] = [c[i], c[(i + 1) % 4]];
        quad4(out, 'plaster', [m[0], y, m[1]], [n[0], y, n[1]], [n[0], H, n[1]], [m[0], H, m[1]], shaft);
      }
      if (d === 2) stack(out, 'plaster', p, PLANS.plain, [[H - 1.25, r * 1.02, cap], [H - 0.1, r * 1.9, cap]], { cap: false });
      continue;
    }
    lathe(out, 'plaster', p, [[y, r * 1.6, r * 1.6], [y + 0.3, r * 1.5, r * 1.5], [y + 0.45, r, r]], 6, foot, { capTop: false });
    lathe(out, 'plaster', p, [[y + 0.45, r, r], [H - 1.4, r * 0.86, r * 0.86]], 8, shaft, { capTop: false });
    lathe(out, 'plaster', p, [[H - 1.4, r * 0.95, r * 0.95], [H - 0.9, r * 1.1, r * 1.1], [H - 0.35, r * 1.75, r * 1.75], [H, r * 1.95, r * 1.95]], 6, cap, { capTop: false });
    if (!brackets || (!a && !b)) continue;
    // A winged figure leaning out from the column to carry the eave.
    const l = Math.hypot(a, b),
      G = facade(p, [(F.along[0] * b + F.normal[0] * -a) / l, (F.along[1] * b + F.normal[1] * -a) / l]);
    const q = (s, t, D) => G.P(s, H - 2.3 + t, D),
      pale = rgb('b9bcba');
    for (const [s0, s1, t0, t1, D0, D1] of [[0.09, 0.2, 0, 1.05, r + 0.04, 0.62], [0.2, 0.13, 1.05, 1.6, 0.62, 0.78], [0.11, 0.07, 1.6, 2, 0.8, 0.95]]) {
      quad4(out, 'plaster', q(-s0, t0, D0 + 0.12), q(s0, t0, D0 + 0.12), q(s1, t1, D1 + 0.14), q(-s1, t1, D1 + 0.14), pale);
      quad4(out, 'plaster', q(-s0, t0, D0 - 0.14), q(-s0, t0, D0 + 0.12), q(-s1, t1, D1 + 0.14), q(-s1, t1, D1 - 0.14), cap);
      quad4(out, 'plaster', q(s0, t0, D0 + 0.12), q(s0, t0, D0 - 0.14), q(s1, t1, D1 - 0.14), q(s1, t1, D1 + 0.14), cap);
    }
    for (const s of [-1, 1]) {
      const w = [q(s * 0.14, 1.45, 0.74), q(s * 0.62, 2.2, 0.98), q(s * 0.16, 1.7, 0.8)];
      tri(out, 'plaster', ...(s > 0 ? w : w.reverse()), pale);
    }
  }
}

/** A row of balusters between two plan points: rails, posts and dark gaps. */
export function balustrade(out, F, p, q, y, h, { rail, gap }, d) {
  if (d < 2) return;
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
    W = facade(flat(at(F, p, 0)), dirIn(F, p, q));
  if (d === 2) return fbox(out, 'plaster', W, 0, l, y, y + h, -0.16, 0.1, rail);
  fbox(out, 'plaster', W, 0, l, y, y + h, -0.14, 0.04, rail);
  fbox(out, 'plaster', W, 0, l, y + h - 0.16, y + h, -0.24, 0.16, rail, { bottom: true });
  const n = Math.max(2, Math.round(l / 0.52));
  for (let k = 0; k < n; k++) {
    const u = ((k + 0.5) * l) / n;
    quad4(out, 'plaster', W.P(u - 0.07, y + 0.16, 0.08), W.P(u + 0.07, y + 0.16, 0.08), W.P(u + 0.15, y + h - 0.2, 0.08), W.P(u - 0.15, y + h - 0.2, 0.08), gap);
  }
}

/**
 * Walls on a ring with an opening in every bay: `edges` limits them to these sides. `look` {wall, leaf,
 * panel, frame, crown}; the openings run from sill to head over the floor, under a pointed crown.
 */
export function walls(out, F, ring, y, Y, { bay = 3.1, sill = 0.25, head = 3.6, wide = 1.45, crown = 1.7, edges, pilasters = true, look, tall }, d) {
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (l < 0.05) return;
    const W = facade(flat(at(F, p, 0)), dirIn(F, p, q));
    quad4(out, 'plaster', W.P(0, y, 0), W.P(l, y, 0), W.P(l, Y, 0), W.P(0, Y, 0), look.wall);
    if (d < 1 || (edges && !edges.includes(i))) return;
    const n = Math.max(1, Math.round(l / bay));
    if (l < bay * 0.6) return;
    for (let k = 0; k < n; k++) {
      const u = ((k + 0.5) * l) / n,
        [a, b, lo, hi] = [u - wide / 2, u + wide / 2, y + sill, y + head];
      const pane = (m, M, h, H, D, c) => quad4(out, 'wood', W.P(m, h, D), W.P(M, h, D), W.P(M, H, D), W.P(m, H, D), c);
      pane(a, b, lo, hi, d === 3 ? 0.05 : 0.1, look.leaf);
      if (d < 2) continue;
      if (d === 2) {
        tri(out, look.crownSlot ?? 'plaster', W.P(a - 0.35, hi, 0.14), W.P(b + 0.35, hi, 0.14), W.P(u, hi + crown, 0.14), look.crown);
        continue;
      }
      // The two leaves, their panels, the frame and the flame-shaped crown.
      for (const s of [-1, 1])
        for (const [m, M] of [[0.06, 0.6], [0.66, 0.94]]) pane(u + (s < 0 ? -wide * 0.42 : wide * 0.08), u + (s < 0 ? -wide * 0.08 : wide * 0.42), lo + (hi - lo) * m, lo + (hi - lo) * M, 0.09, look.panel);
      for (const s of [-1, 1]) fbox(out, 'plaster', W, u + s * (wide / 2 + 0.12) - 0.12, u + s * (wide / 2 + 0.12) + 0.12, lo - 0.1, hi + 0.12, 0, 0.14, look.frame);
      const c = (s, t, D) => W.P(u + s * (wide / 2 + 0.38), hi + 0.12 + t * crown, D);
      const slot = look.crownSlot ?? 'plaster';
      quad4(out, slot, c(-1, 0.02, 0.16), c(1, 0.02, 0.16), c(0.62, 0.3, 0.2), c(-0.62, 0.3, 0.2), look.crown);
      quad4(out, slot, c(-0.62, 0.3, 0.2), c(0.62, 0.3, 0.2), c(0.24, 0.62, 0.18), c(-0.24, 0.62, 0.18), look.crown);
      tri(out, slot, c(-0.24, 0.62, 0.18), c(0.24, 0.62, 0.18), c(0, 1.05, 0.14), look.crown);
      if (tall) quad4(out, slot, c(-0.1, 0.9, 0.17), c(0.1, 0.9, 0.17), c(0.03, 1.5, 0.12), c(-0.03, 1.5, 0.12), look.crown);
    }
    if (d < 3 || !pilasters) return;
    for (let k = 0; k <= n; k++) {
      const u = Math.min(l - 0.3, Math.max(0.3, (k * l) / n));
      fbox(out, 'plaster', W, u - 0.27, u + 0.27, y, Y - 1.5, 0, 0.12, look.wall);
      if (look.capital) fbox(out, 'plaster', W, u - 0.4, u + 0.4, Y - 1.5, Y - 0.35, 0, 0.3, look.capital, { bottom: true });
    }
  });
}
export { PLANS, bar, extrude, facade, fbox, horn, lathe, quad4, rgb, slope, stack, tri };
