/**
 * Parts of Thai temple architecture: redented tower plans and the mouldings stacked on them, prangs
 * and spires, rows of supporting figures, telescoped tile roofs with their bordered fields, barge
 * boards, chofa and hang hong, hipped skirts, colonnades and walls with framed windows.
 *
 * Everything is drawn in metres, +Y up. `d` is the level of detail (0 skyline to 3 closeup). A hall is
 * drawn in a frame F from place-recipe-kit's facade(): u runs along the ridge, v across it.
 */
import { abox, facade, fbox, lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ---------------------------------------------------------------------------------- redented plans

const mirror = (corner) => {
  // One corner from the middle of +Z to the middle of +X, turned round the four sides.
  const ring = [];
  for (let q = 0; q < 4; q++)
    for (const [x, z] of corner) {
      let p = [x, z];
      for (let i = 0; i < q; i++) p = [p[1], -p[0]];
      ring.push(p);
    }
  return ring;
};
export const PLANS = {
  octagon: mirror([[0.45, 1], [1, 0.45]]),
  simple: mirror([[0.42, 1], [0.42, 0.87], [0.64, 0.87], [0.87, 0.64], [0.87, 0.42], [1, 0.42]]),
  rich: mirror([
    [0.42, 1],
    [0.42, 0.92],
    [0.56, 0.92],
    [0.56, 0.83],
    [0.7, 0.83],
    [0.7, 0.7],
    [0.83, 0.7],
    [0.83, 0.56],
    [0.92, 0.56],
    [0.92, 0.42],
    [1, 0.42],
  ]),
  fine: mirror([[0.42, 1], [0.42, 0.9], [0.62, 0.9], [0.62, 0.79], [0.79, 0.62], [0.9, 0.62], [0.9, 0.42], [1, 0.42]]),
  square: mirror([[0.72, 1], [0.72, 0.86], [0.86, 0.72], [1, 0.72]]),
  pillar: mirror([[0.7, 1], [1, 0.7]]),
  plain: mirror([[1, 1]]),
};
export const ringAt = (plan, [x, z], w, W = w) => plan.map(([a, b]) => [x + a * w, z + b * W]);

/**
 * Bands stacked on a plan: rows of [y, halfWidth, colour of the band that ends here]. A colour may be a
 * function of the side's number, for bands of alternating panels.
 */
export function stack(out, slot, at, plan, rows, { cap = true, ratio = 1 } = {}) {
  for (let k = 1; k < rows.length; k++) {
    const [y, w] = rows[k - 1],
      [Y, W, paint] = rows[k];
    if (Math.abs(Y - y) < 1e-6 && Math.abs(W - w) < 1e-6) continue;
    const a = ringAt(plan, at, w, w * ratio),
      b = ringAt(plan, at, W, W * ratio),
      n = plan.length;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        color = typeof paint === 'function' ? paint(i) : paint;
      const lo = [
        [a[i][0], y, a[i][1]],
        [a[j][0], y, a[j][1]],
      ];
      if (W < 1e-3) tri(out, slot, lo[0], lo[1], [at[0], Y, at[1]], color);
      else if (w < 1e-3) tri(out, slot, [at[0], y, at[1]], [b[j][0], Y, b[j][1]], [b[i][0], Y, b[i][1]], color);
      else quad4(out, slot, lo[0], lo[1], [b[j][0], Y, b[j][1]], [b[i][0], Y, b[i][1]], color);
    }
  }
  const [y, w, paint] = rows.at(-1);
  if (cap && w > 0.02) {
    const c = ringAt(plan, at, w, w * ratio);
    for (let i = 0; i < c.length; i++) {
      const j = (i + 1) % c.length;
      tri(out, slot, [c[i][0], y, c[i][1]], [c[j][0], y, c[j][1]], [at[0], y, at[1]], typeof paint === 'function' ? paint(i) : paint);
    }
  }
}

/** One moulded tier from y to Y at half width w: plinth, sunk panels, swelling cornice. */
export function tier(y, Y, w, tones, d, deep = 0.045) {
  const h = Y - y,
    s = Math.min(w * deep + 0.08, 0.42);
  if (d === 0) return [[y, w, tones.base], [Y, w, tones.base]];
  if (d === 1) return [[y, w, tones.base], [y + h * 0.6, w - s, tones.dado(0)], [Y, w, tones.crown]];
  if (d === 1.5) return [[y, w, tones.base], [y + h * 0.62, w - s, tones.dado], [Y, w + 0.02, tones.crown]];
  if (d === 2)
    return [
      [y, w, tones.base],
      [y + h * 0.28, w, tones.base],
      [y + h * 0.64, w - s, tones.dado],
      [Y, w + 0.02, tones.crown],
    ];
  return [
    [y, w, tones.base],
    [y + h * 0.2, w, tones.base],
    [y + h * 0.27, w - s, tones.edge],
    [y + h * 0.6, w - s, tones.dado],
    [y + h * 0.74, w - s * 0.1, tones.stripe],
    [Y, w + 0.05, tones.crown],
  ];
}

/** Crouching figures that carry the tier over them, along every side of a plan long enough for one. */
export function bearers(out, slot, at, plan, w, y, h, gap, color, d, { skip } = {}) {
  if (d < 3) return;
  const ring = ringAt(plan, at, w),
    n = ring.length;
  for (let i = 0; i < n; i++) {
    const a = ring[i],
      b = ring[(i + 1) % n],
      length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const count = Math.round(length / gap);
    if (count < 1) continue;
    const F = facade(a, [b[0] - a[0], b[1] - a[1]]);
    for (let k = 0; k < count; k++) {
      const u = ((k + 0.5) * length) / count;
      const p = F.P(u, y, 0);
      if (skip?.(p[0], p[2])) continue;
      const s = (Math.min(gap, length / count) * 0.92) / 1.1;
      // A wedge for each part: front ridge and two flanks, open to the wall behind.
      const wedge = (u0, y0, u1, y1, half, depth) => {
        const q = (uu, yy, dd) => F.P(u + uu * s, y + yy * h, dd * s);
        const [A, B, C] = [q(u0 - half, y0, 0.02), q(u0, y0, depth), q(u0 + half, y0, 0.02)],
          [E, G, H] = [q(u1 - half, y1, 0.02), q(u1, y1, depth), q(u1 + half, y1, 0.02)];
        quad4(out, slot, A, B, G, E, color);
        quad4(out, slot, B, C, H, G, color);
      };
      wedge(0, 0.3, 0, 0.98, 0.16, 0.34);
      wedge(-0.32, 0, -0.1, 0.44, 0.12, 0.32);
      wedge(0.32, 0, 0.1, 0.44, 0.12, 0.32);
      wedge(-0.2, 0.62, -0.38, 1, 0.09, 0.24);
      wedge(0.2, 0.62, 0.38, 1, 0.09, 0.24);
    }
  }
}

/** A pierced parapet with urn-topped posts along a polyline of [x, z]. */
export function parapet(out, points, y, { slot, urnSlot, height = 0.95, gap = 2.1, wall, post, urn, d, thick = 0.24, skip } = {}) {
  for (let i = 0; i + 1 < points.length; i++) {
    const a = points[i],
      b = points[i + 1],
      length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (length < 0.35) continue;
    const F = facade(a, [b[0] - a[0], b[1] - a[1]]);
    const n = Math.max(1, Math.round(length / (d === 3 ? gap : gap * 1.7)));
    for (let k = 0; k < n; k++) {
      const [u, U] = [(length * k) / n, (length * (k + 1)) / n],
        m = F.P((u + U) / 2, y, 0);
      if (skip?.(m[0], m[2])) continue;
      if (d === 3) {
        // Base rail, top rail and the panel between, pierced: a dark cross stands for the openings.
        for (const [A, B2, D, E2] of [[y, y + height * 0.8, 0, 0], [y + height * 0.8, y + height * 0.8, 0, -thick], [y + height * 0.8, y, -thick, -thick]]) quad4(out, slot, F.P(u, A, D), F.P(U, A, D), F.P(U, B2, E2), F.P(u, B2, E2), wall);
        for (const [D, s] of [[0.03, 1], [-thick - 0.03, -1]]) {
          const q = [F.P(u + 0.4, y + height * 0.25, D), F.P(U - 0.4, y + height * 0.25, D), F.P(U - 0.4, y + height * 0.62, D), F.P(u + 0.4, y + height * 0.62, D)];
          if (U - u > 1) quad4(out, slot, ...(s > 0 ? q : q.reverse()), rgb('6f8a80'));
        }
      } else fbox(out, slot, F, u, U, y, y + height * 0.85, -thick, 0, wall);
    }
    if (d < 2) continue;
    for (let k = 0; k < n; k++) {
      const p = F.P((length * k) / n, y, -thick / 2);
      if (skip?.(p[0], p[2])) continue;
      const r = 0.2;
      if (d === 3) abox(out, slot, [p[0] - r, y, p[2] - r], [p[0] + r, y + height, p[2] + r], post, { bottom: false });
      lathe(out, urnSlot, [p[0], p[2]], d === 3 ? [[y + height, 0.2, 0.2], [y + height + 0.24, 0.3, 0.3], [y + height + 0.72, 0, 0]] : [[y + height * 0.8, 0.3, 0.3], [y + height + 0.62, 0, 0]], 4, urn, { capTop: false });
    }
  }
}

/** A straight flight between solid cheeks, rising from [u at the foot] toward -out of frame F. */
export function flight(out, slot, F, half, { foot, head, y, Y, step = 0.3, tread, cheek, d, cheekSlot = slot, rail = 0.75 }) {
  // foot and head are distances in front of F's wall line.
  const n = d === 3 ? Math.max(2, Math.round((Y - y) / step)) : 1;
  for (let i = 0; i < n; i++) {
    const p = foot + ((head - foot) * i) / n,
      q = foot + ((head - foot) * (i + 1)) / n,
      lo = y + ((Y - y) * i) / n,
      hi = y + ((Y - y) * (i + 1)) / n;
    if (n === 1) quad4(out, slot, F.P(-half, y, foot), F.P(half, y, foot), F.P(half, Y, head), F.P(-half, Y, head), tread);
    else {
      quad4(out, slot, F.P(-half, lo, p), F.P(half, lo, p), F.P(half, hi, p), F.P(-half, hi, p), tread);
      quad4(out, slot, F.P(-half, hi, p), F.P(half, hi, p), F.P(half, hi, q), F.P(-half, hi, q), tread);
    }
  }
  for (const s of [-1, 1]) {
    const a = s * half,
      b = s * (half + 0.32);
    const [l, r] = s > 0 ? [a, b] : [b, a];
    const lift = rail;
    // Outer face, inner face, sloping top and the end at the foot.
    const face = (u, flip) => {
      const q = [F.P(u, y, foot + 0.15), F.P(u, y, head), F.P(u, Y + lift, head), F.P(u, y + lift, foot + 0.15)];
      quad4(out, cheekSlot, ...(flip ? q.reverse() : q), cheek);
    };
    face(r, s < 0 && d < 2);
    if (d > 1) face(l, true);
    quad4(out, cheekSlot, F.P(l, y + lift, foot + 0.15), F.P(r, y + lift, foot + 0.15), F.P(r, Y + lift, head), F.P(l, Y + lift, head), cheek);
    if (d > 1) quad4(out, cheekSlot, F.P(l, y, foot + 0.15), F.P(r, y, foot + 0.15), F.P(r, y + lift, foot + 0.15), F.P(l, y + lift, foot + 0.15), cheek);
  }
}

// ---------------------------------------------------------------------------------- roofs

const lift = (p, n, k) => p.map((v, i) => v + n[i] * k);
const normalOf = (a, b, c) => {
  const p = b.map((v, i) => v - a[i]),
    q = c.map((v, i) => v - a[i]);
  const n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]],
    s = Math.hypot(...n);
  return n.map((v) => v / s);
};
const mixP = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** A roof slope a b c d (eave a→b, top c d) in its border colour with the field laid on it. */
export function slope(out, a, b, c, d2, look, d, { inset = 0.55, slot = 'tile' } = {}) {
  quad4(out, slot, a, b, c, d2, d < 1 && look.flat ? look.flat : look.border);
  if (d < 1 || !look.field) return;
  const n = normalOf(a, b, c),
    up = Math.hypot(...d2.map((v, i) => v - a[i])),
    k = Math.min(0.3, inset / up);
  const at = (t, side) => mixP(side ? b : a, side ? c : d2, t);
  const row = (t) => {
    const [p, q] = [at(t, 0), at(t, 1)],
      w = Math.hypot(...q.map((v, i) => v - p[i])),
      e = Math.min(0.35, inset / w);
    return [mixP(p, q, e), mixP(q, p, e)].map((v) => lift(v, n, d === 3 ? 0.05 : 0.1));
  };
  const [[p, q], [s, r]] = [row(k), row(1 - k * 0.8)];
  if (Math.hypot(...q.map((v, i) => v - p[i])) < 0.4) return;
  if (d === 3 && look.line) {
    // The bright line between the border and the field.
    const c = [p, q, r, s].map((v, i, all) => mixP(v, all[(i + 2) % 4], Math.min(0.12, 0.3 / Math.hypot(...all[(i + 2) % 4].map((x, j) => x - v[j])))));
    quad4(out, slot, p, q, r, s, look.line);
    quad4(out, slot, ...c.map((v) => lift(v, n, 0.05)), look.field);
    return;
  }
  quad4(out, slot, p, q, r, s, look.field);
}

/** A square bar from p to q, `side` the unit vector across it and `up` the way its height goes. */
export function bar(out, slot, p, q, side, up, w, h, color, { ends = true } = {}) {
  const c = (o, s, t) => o.map((v, i) => v + side[i] * s * w * 0.5 + up[i] * t * h);
  const [a, b, e, f] = [c(p, -1, 0), c(p, 1, 0), c(p, 1, 1), c(p, -1, 1)],
    [A, B, E, G] = [c(q, -1, 0), c(q, 1, 0), c(q, 1, 1), c(q, -1, 1)];
  quad4(out, slot, f, e, E, G, color);
  quad4(out, slot, b, B, E, e, color);
  quad4(out, slot, A, a, f, G, color);
  quad4(out, slot, a, A, B, b, color);
  if (ends) {
    quad4(out, slot, a, b, e, f, color);
    quad4(out, slot, B, A, G, E, color);
  }
}

/** A curled finial: chofa at an apex or hang hong at the foot of a barge board. */
export function horn(out, slot, at, away, height, color, d, reach = 0.4) {
  if (d < 2 || (d === 2 && height < 1.2)) return;
  const across = [-away[2], 0, away[0]];
  const rows =
    d === 3
      ? [[0, 0, 0.15], [0.35, 0.8, 0.13], [0.72, 0.55, 0.075], [1, 1, 0]]
      : [[0, 0, 0.2], [1, 0.8, 0]];
  const p = rows.map(([t, k, r]) => ({ c: [at[0] + away[0] * k * reach * height * 0.5, at[1] + t * height, at[2] + away[2] * k * reach * height * 0.5], r: r * Math.min(1.4, Math.max(0.8, height)) }));
  for (let i = 0; i + 1 < p.length; i++) {
    const ring = ({ c, r }) => [
      c.map((v, j) => v + away[j] * r),
      c.map((v, j) => v - away[j] * r * 0.8 + across[j] * r),
      c.map((v, j) => v - away[j] * r * 0.8 - across[j] * r),
    ];
    const [a, b] = [ring(p[i]), ring(p[i + 1])];
    for (let k = 0; k < 3; k++) {
      const j = (k + 1) % 3;
      if (p[i + 1].r === 0) tri(out, slot, a[j], a[k], b[k], color);
      else quad4(out, slot, a[j], a[k], b[k], b[j], color);
    }
  }
}

/**
 * One length of a telescoped roof: slabs [v, y, V, Y] from the ridge outward on both sides, each with its
 * eave board, barge boards at the ends asked for, and a pediment under the first slab.
 */
export function roofLength(out, F, u0, u1, slabs, look, d, { ends = [true, true], pediment = true, drop = 0, chofa = 1.7, field = true, eave = 0.24, recess = 0.55, foot } = {}) {
  const P = (u, y, v) => F.P(u, y - drop, v);
  const colours = field ? look : { ...look, field: null };
  slabs.forEach(([v, high, V, Y], k) => {
    // A lower slab starts at the foot of the eave board over it, so that no sky shows between them.
    const over = slabs[k - 1],
      y = over && d > 0 ? over[3] - (d > 1 ? eave : 0.12) + 0.02 + ((high - Y) / (V - v)) * (over[2] - v) : high;
    for (const s of [1, -1]) {
      const [l, r] = s > 0 ? [u0, u1] : [u1, u0];
      slope(out, P(l, Y, s * V), P(r, Y, s * V), P(r, y, s * v), P(l, y, s * v), colours, d);
      if (d > 1) {
        // The eave board and the underside.
        quad4(out, look.trimSlot, P(l, Y - eave, s * V), P(r, Y - eave, s * V), P(r, Y, s * V), P(l, Y, s * V), look.eave ?? look.trim);
        quad4(out, look.soffitSlot ?? 'wood', P(r, Y - eave, s * V), P(l, Y - eave, s * V), P(l, y - eave * 1.6, s * v), P(r, y - eave * 1.6, s * v), look.soffit);
      }
      if (d < 1) continue;
      for (const [e, u, way] of [[0, u0, -1], [1, u1, 1]]) {
        if (!ends[e]) continue;
        const [p, q] = [P(u, y, s * v), P(u, Y, s * V)];
        const along = [F.along[0], 0, F.along[1]];
        const slopeUp = normalOf(P(l, Y, s * V), P(r, Y, s * V), P(r, y, s * v));
        if (d < 3) {
          // From afar a flat strip along the edge, standing up from the slope and facing the end.
          const [a, b] = [p, q].map((c) => c.map((v2, i) => v2 + along[i] * way * 0.12));
          const [o, m] = [a, b].map((c) => c.map((v2, i) => v2 + slopeUp[i] * 0.3));
          const [e2, f2] = [a, b].map((c) => c.map((v2, i) => v2 - slopeUp[i] * 0.3));
          const flip = s > 0 !== way > 0;
          quad4(out, look.bargeSlot, ...(flip ? [e2, f2, m, o] : [f2, e2, o, m]), look.barge);
          if (d === 2) {
            // Down to the tiles behind, so that no sky shows under it.
            const [t, r2] = [a, b].map((c) => c.map((v2, i) => v2 - along[i] * way * 0.45));
            quad4(out, look.bargeSlot, ...(flip ? [o, m, r2, t] : [m, o, t, r2]), look.barge);
          }
          continue;
        }
        const w = 0.32;
        bar(out, look.bargeSlot, p.map((c, i) => c + along[i] * way * 0.1 - slopeUp[i] * eave), q.map((c, i) => c + along[i] * way * 0.1 - slopeUp[i] * eave), along, slopeUp, w, eave + 0.26, look.barge);
        horn(out, look.bargeSlot, [q[0] + along[0] * way * 0.1, q[1] + 0.1, q[2] + along[2] * way * 0.1], [F.normal[0] * s, 0, F.normal[1] * s], k === 0 ? 1.05 : 0.8, look.barge, d);
      }
    }
  });
  const [, ridge, V1, Y1] = slabs[0],
    // The pediment may reach below the first slab, over the lean-to roofs of the end.
    [V, Y] = foot ?? [V1, Y1];
  for (const [e, u, way] of [[0, u0, -1], [1, u1, 1]]) {
    if (!ends[e]) continue;
    // Where the roofs have no soffit the pediment stands at their edge.
    const back = u - way * (d < 2 ? 0 : recess);
    if (pediment) {
      const q = [P(back, Y, -V), P(back, Y, V), P(back, ridge - 0.1, 0)];
      tri(out, look.pedimentSlot, ...(way > 0 ? [q[1], q[0], q[2]] : q), look.pediment);
      if (d === 3) {
        // Carved relief: a raised inner field and a boss.
        const c = (t, k) => P(back + way * k, Y + 0.25 + (ridge - Y) * t, 0);
        const r = [P(back + way * 0.12, Y + 0.25, -V * 0.72), P(back + way * 0.12, Y + 0.25, V * 0.72), c(0.72, 0.12)];
        tri(out, look.pedimentSlot, ...(way > 0 ? [r[1], r[0], r[2]] : r), look.relief ?? look.barge);
        const m = [P(back + way * 0.22, Y + 0.45, -V * 0.36), P(back + way * 0.22, Y + 0.45, V * 0.36), c(0.5, 0.22)];
        tri(out, look.pedimentSlot, ...(way > 0 ? [m[1], m[0], m[2]] : m), look.pediment);
        if (look.flower)
          for (const [v, t] of [[-0.5, 0.12], [-0.25, 0.12], [0, 0.12], [0.25, 0.12], [0.5, 0.12], [-0.36, 0.3], [-0.12, 0.3], [0.12, 0.3], [0.36, 0.3], [-0.2, 0.48], [0, 0.48], [0.2, 0.48], [0, 0.66]]) {
            // Pale flowers of porcelain scattered on the relief.
            const [x, y, r1] = [v * V, Y + (ridge - Y) * t + 0.5, 0.26],
              f = [P(back + way * 0.3, y, x - r1), P(back + way * 0.3, y - r1, x), P(back + way * 0.3, y, x + r1), P(back + way * 0.3, y + r1, x)];
            quad4(out, look.pedimentSlot, ...(way > 0 ? f.reverse() : f), look.flower);
          }
      }
    }
    horn(out, look.bargeSlot, P(u + way * 0.12, ridge + 0.2, 0), [F.along[0] * way, 0, F.along[1] * way], chofa, look.barge, d, 0.5);
  }
  // Ridge roll.
  if (d > 0) {
    const [a, b] = [P(u0, ridge - 0.05, 0), P(u1, ridge - 0.05, 0)];
    if (d > 1) bar(out, look.trimSlot, a, b, [F.normal[0], 0, F.normal[1]], [0, 1, 0], 0.36, 0.26, look.trim, { ends: false });
  }
}

/** A hipped skirt of roof between two rectangles in F: u from -a to a and v from -b to b. */
export function skirt(out, F, [a, b, y], [A, B, Y], look, d, { mid = 0, eave = 0.24, sides = [1, 1, 1, 1] } = {}) {
  const inner = [[-a, b], [a, b], [a, -b], [-a, -b]],
    outer = [[-A, B], [A, B], [A, -B], [-A, -B]];
  for (let i = 0; i < 4; i++) {
    if (!sides[i]) continue;
    const j = (i + 1) % 4,
      p = ([u, v], h) => F.P(mid + u, h, v);
    slope(out, p(outer[i], Y), p(outer[j], Y), p(inner[j], y), p(inner[i], y), look, d);
    if (d < 2) continue;
    quad4(out, look.trimSlot, p(outer[i], Y - eave), p(outer[j], Y - eave), p(outer[j], Y), p(outer[i], Y), look.eave ?? look.trim);
    quad4(out, look.soffitSlot ?? 'wood', p(outer[j], Y - eave), p(outer[i], Y - eave), p(inner[i], y - eave), p(inner[j], y - eave), look.soffit);
    if (d < 3) continue;
    // White roll down the hip.
    const [t, f] = [p(inner[i], y), p(outer[i], Y)],
      dir = [f[0] - t[0], 0, f[2] - t[2]],
      s = Math.hypot(...dir);
    bar(out, look.trimSlot, t, f, [-dir[2] / s, 0, dir[0] / s], [0, 1, 0], 0.34, 0.16, look.trim, { ends: d === 3 });
    horn(out, look.bargeSlot, [f[0], f[1] + 0.1, f[2]], dir.map((v) => v / s), 0.85, look.barge, d);
  }
}

// ---------------------------------------------------------------------------------- walls and columns

/** Walls of a box in F, with framed windows spaced along the long sides and doors in the ends. */
export function walls(out, F, [u0, u1, v], y, Y, look, d, { windows = 0, sill = 1.6, head = 4.4, doors = 0, wide = 1.1, slot = 'plaster', mid = 0, peak = 2.6 } = {}) {
  const faces = [
    [facade(F.P(u0, 0, mid + v).filter((_, i) => i !== 1), F.along), u1 - u0, windows],
    [facade(F.P(u1, 0, mid - v).filter((_, i) => i !== 1), F.along.map((c) => -c)), u1 - u0, windows],
    [facade(F.P(u1, 0, mid + v).filter((_, i) => i !== 1), F.normal.map((c) => -c)), 2 * v, 0, doors],
    [facade(F.P(u0, 0, mid - v).filter((_, i) => i !== 1), F.normal), 2 * v, 0, doors],
  ];
  for (const [W, length, n, gates = 0] of faces) {
    quad4(out, slot, W.P(0, y, 0), W.P(length, y, 0), W.P(length, Y, 0), W.P(0, Y, 0), look.wall);
    if (d < 1) continue;
    const count = n || gates;
    for (let i = 0; i < count; i++) {
      const u = ((i + 0.5) * length) / count,
        low = gates ? y + 0.1 : y + sill,
        high = gates ? y + head * 1.06 : y + head,
        half = gates ? wide * 0.62 : wide / 2;
      const pane = (a, b, h, H, D, c, s = 'wood') => quad4(out, s, W.P(a, h, D), W.P(b, h, D), W.P(b, H, D), W.P(a, H, D), c);
      pane(u - half, u + half, low, high, d === 3 ? 0.06 : 0.12, look.shutter);
      if (d < 3) continue;
      for (const s of [-1, 1]) fbox(out, look.frameSlot, W, u + s * (half + 0.13) - 0.13, u + s * (half + 0.13) + 0.13, low - 0.2, high + 0.1, 0, 0.18, look.frame);
      fbox(out, look.frameSlot, W, u - half - 0.4, u + half + 0.4, low - 0.36, low - 0.12, 0, 0.26, look.frame);
      const g = [W.P(u - half - 0.42, high + 0.05, 0.2), W.P(u + half + 0.42, high + 0.05, 0.2), W.P(u, high + half * peak, 0.12)];
      tri(out, look.frameSlot, ...g, look.frame);
    }
  }
}

/** A square pillar with its base and gilded capital. */
export function pillar(out, [x, z], y, Y, r, look, d, slot = 'plaster') {
  if (d < 1) return;
  if (d < 3) {
    const q = [[x - r, z + r], [x + r, z + r], [x + r, z - r], [x - r, z - r]];
    for (let i = 0; i < 4; i++) {
      const [a, b] = [q[i], q[(i + 1) % 4]];
      quad4(out, slot, [a[0], y, a[1]], [b[0], y, b[1]], [b[0], Y, b[1]], [a[0], Y, a[1]], look.wall);
    }
    return;
  }
  stack(out, slot, [x, z], PLANS.pillar, [[y, r * 1.35, look.wall], [y + 0.45, r * 1.3, look.wall], [y + 0.6, r, look.wall], [Y - 1.1, r * 0.9, look.wall]], { cap: false });
  stack(out, look.frameSlot, [x, z], PLANS.plain, [[Y - 1.1, r * 0.95, look.frame], [Y - 0.9, r * 1.15, look.frame], [Y, r * 1.45, look.frame]], { cap: false });
}

/** Pillars round a rectangle of F at half lengths a and b, `n` along and `m` across. */
export function peristyle(out, F, a, b, n, m, y, Y, r, look, d, mid = 0, end) {
  // Y is one height for all, or a function of the place along and across F; `end` that of the end rows.
  const top = (u, v) => (typeof Y === 'function' ? Y(u, v) : Y);
  const at = (u, v) => F.P(mid + u, 0, v).filter((_, i) => i !== 1);
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) pillar(out, at(-a + (2 * a * i) / (n - 1), s * b), y, i % (n - 1) || end === undefined ? top(-a + (2 * a * i) / (n - 1), b) : end, r, look, d);
  for (let i = 1; i < m - 1; i++) for (const s of [-1, 1]) pillar(out, at(s * a, -b + (2 * b * i) / (m - 1)), y, end ?? top(a, -b + (2 * b * i) / (m - 1) || 0), r, look, d);
}

/** A raised base with two steps of moulding, in F. */
export function podium(out, F, a, b, y, Y, look, d, { mid = 0, slot = 'stone' } = {}) {
  const box = (A, B, lo, hi, c, options) => {
    const o = F.P(mid - A, 0, B);
    fbox(out, slot, facade([o[0], o[2]], F.along), 0, 2 * A, lo, hi, -2 * B, 0, c, options);
  };
  if (d < 3) return box(a, b, y, Y, look.base);
  const h = Y - Math.max(y, 0);
  box(a + 0.35, b + 0.35, y, Y - h * 0.62, look.base);
  box(a + 0.1, b + 0.1, Y - h * 0.62, Y - h * 0.2, look.base);
  box(a + 0.28, b + 0.28, Y - h * 0.2, Y, look.base, { bottom: true });
}

/** A tapering spire of shrinking rings on a plan, ending in a needle. */
export function needle(out, slot, at, plan, y, Y, w, tones, d, { bell = 0.3, turns = 7 } = {}) {
  if (d < 2) {
    stack(out, slot, at, d === 0 ? PLANS.plain : PLANS.square, [[y, w, tones[0]], [y + (Y - y) * bell, w * 0.42, tones[0]], [Y, 0, tones[1]]], { cap: false });
    return;
  }
  const rows = [[y, w, tones[0]]];
  const n = d === 3 ? turns : 3,
    h = Y - y;
  for (let i = 0; i < n; i++) {
    const t = i / n,
      W = w * Math.pow(1 - t * 0.78, 1.45);
    const lo = y + h * bell * t,
      hi = y + h * bell * ((i + 1) / n);
    rows.push([lo + (hi - lo) * 0.62, W * 0.94, tones[i % 2]], [hi, W * 0.8, tones[0]], [hi, w * Math.pow(1 - ((i + 1) / n) * 0.78, 1.45), tones[1]]);
  }
  const W = rows.at(-1)[1];
  rows.push([y + h * (bell + 0.04), W * 1.12, tones[0]], [y + h * (bell + 0.2), W * 0.5, tones[0]], [y + h * 0.72, W * 0.24, tones[1]], [Y, 0.02, tones[1]]);
  stack(out, slot, at, plan, rows, { cap: false });
}
