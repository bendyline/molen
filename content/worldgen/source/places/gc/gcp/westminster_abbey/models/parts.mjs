/**
 * Gothic masonry vocabulary for this recipe: pierced walls with splayed reveals, traceried windows,
 * roses, weathered buttresses, flyers, battlements, pinnacles and figures. Everything draws at three
 * levels of detail (1 district, 2 street, 3 closeup) and stands on a facade plane of
 * place-recipe-kit.mjs, whose u runs along the wall, y up and d out from it.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  pointedArch,
  quad4,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const pick = (detail, ...values) => values[Math.min(detail, values.length - 1)];

/** The facade through [x, z] that looks along the horizontal normal [nx, nz]. */
export const facing = (origin, [nx, nz]) => facade(origin, [nz, -nx]);

/** Outward facades of a closed ring of [x, z] points. */
export const facesOf = (ring) => {
  const r = outwardRing(ring);
  return r.map((a, i) => wallFace(a, r[(i + 1) % r.length]));
};

export const box = (out, slot, lo, hi, color, bottom = false) =>
  abox(out, slot, lo, hi, color, { bottom });

export const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
export function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.25, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}

/** A wall panel u0..u1, y0..y1 with one arched hole in it. */
export function pierced(out, slot, F, [u0, u1], [y0, y1], hole, d, color) {
  const inner = hole.slice(1, -1);
  const [left, low] = hole[0],
    right = hole.at(-1)[0];
  if (left - u0 > 0.01) flat(out, slot, F, u0, left, y0, y1, d, color);
  if (u1 - right > 0.01) flat(out, slot, F, right, u1, y0, y1, d, color);
  if (low > y0 + 0.01) flat(out, slot, F, left, right, y0, low, d, color);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    quad4(out, slot, F.P(a, y, d), F.P(b, Y, d), F.P(b, y1, d), F.P(a, y1, d), color);
  }
}

/** The reveal between two outlines of one arch: front at dA, back at dB. */
export function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

/** The outline filled in: glass, a door's darkness, a louvred bay. */
export const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** A flat bar lying on a wall between two [u, y] points. */
export function strip(out, slot, F, a, b, d, width, color) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (-(b[1] - a[1]) / length) * (width / 2),
    y = ((b[0] - a[0]) / length) * (width / 2);
  quad4(out, slot, F.P(a[0] - u, a[1] - y, d), F.P(b[0] - u, b[1] - y, d), F.P(b[0] + u, b[1] + y, d), F.P(a[0] + u, a[1] + y, d), color);
}

/** A flat ring lying on a wall. */
export function ringOf(out, slot, F, u, y, r, d, n, width, color) {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI + Math.PI / 2;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

export const disc = (out, slot, F, u, y, r, d, n, color) =>
  fan(out, slot, Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 2 * Math.PI + Math.PI / 2;
    return F.P(u + r * Math.cos(a), y + r * Math.sin(a), d);
  }), color);

/**
 * A traceried window on a wall: glass, moulded frame, `lights` lights with their small arches,
 * `tiers` of transoms and `eyes` (circles over the lights as [du, dy, r], in fractions of half).
 */
export function traceried(out, F, u, { low, half, spring, rise = half * 1.3, round }, detail, look = {}) {
  const { lights = 2, tiers = 1, eyes = [[0, 0.3, 0.4]], glass, frame, slot = 'trim', glassSlot = 'glass', proud = 0.22, thick = 0.2, d = 0.05 } = look;
  const steps = pick(detail, 1, 1, half > 1.4 ? 2 : 1, 3);
  const o = arch({ u, half, low, spring, rise, round }, steps);
  pane(out, glassSlot, F, o, d, glass);
  if (detail < 2) return;
  const wide = arch({ u, half: half + 0.3, low: low - 0.12, spring, rise: round ? undefined : rise + 0.38, round }, steps);
  for (let i = 0; i + 1 < o.length; i++) {
    quad4(out, slot, F.P(...wide[i], proud), F.P(...o[i], proud), F.P(...o[i + 1], proud), F.P(...wide[i + 1], proud), frame);
    if (detail > 2) quad4(out, slot, F.P(...o[i], proud), F.P(...o[i], d), F.P(...o[i + 1], d), F.P(...o[i + 1], proud), frame);
  }
  if (detail > 2) quad4(out, slot, F.P(u - half - 0.3, low, d), F.P(u + half + 0.3, low, d), F.P(u + half + 0.3, low - 0.12, proud), F.P(u - half - 0.3, low - 0.12, proud), frame);
  const step = (2 * half) / lights,
    top = spring - (eyes.length ? half * 0.25 : 0);
  for (let i = 1; i < lights; i++) {
    const x = u - half + step * i;
    const Y = eyes.length ? top : spring + rise * (1 - Math.abs(x - u) / half) * 0.8;
    flat(out, slot, F, x - thick / 2, x + thick / 2, low, Y, d + 0.08, frame);
  }
  for (let i = 1; i < tiers; i++) {
    const y = low + ((top - low) * i) / tiers;
    flat(out, slot, F, u - half, u + half, y - thick / 2, y + thick / 2, d + 0.09, frame);
  }
  if (detail > 2)
    for (let i = 0; i < lights; i++) {
      const p = pointedArch(step / 2 - 0.02, step * 0.62, 1).map(([a, y]) => [u - half + step * (i + 0.5) + a, top - step * 0.55 + y]);
      for (let k = 0; k + 1 < p.length; k++) strip(out, slot, F, p[k], p[k + 1], d + 0.08, thick * 0.8, frame);
    }
  if (detail === 2) return eyes.length && strip(out, slot, F, [u, spring - 0.1], [u, spring + rise * 0.9], d + 0.1, thick, frame);
  for (const [du, dy, r] of eyes) ringOf(out, slot, F, u + du * half, spring + dy * half, r * half, d + 0.1, detail > 2 ? 10 : 6, thick * 0.9, frame);
}

/** A tapered finial on a shaft: from y0 the shaft, from y1 the pyramid up to top. */
export function pinnacle(out, slot, [x, z], r, y0, y1, top, sides, color, cap = color, capSlot = slot) {
  const rotation = Math.PI / sides;
  if (sides < 5) return lathe(out, slot, [x, z], [[y0, r, r], [y1, r * 1.1, r * 1.1], [top, 0, 0]], sides, color, { rotation });
  lathe(out, slot, [x, z], [[y0, r, r], [y1, r, r]], sides, color, { rotation, capTop: false });
  lathe(out, capSlot, [x, z], [[y1, r * 1.2, r * 1.2], [top, 0, 0]], sides, cap, { rotation, capBottom: true });
}

/** A standing figure, a few facets: head, shoulders, robe. */
export function figure(out, slot, [x, y, z], h, sides, color, width = 0.17) {
  const r = h * width;
  if (sides < 4) return lathe(out, slot, [x, z], [[y, r, r], [y + h * 0.75, r, r], [y + h, 0, 0]], 3, color);
  lathe(out, slot, [x, z], sides < 5
    ? [[y, r, r], [y + h * 0.8, r * 0.95, r * 0.95], [y + h, r * 0.35, r * 0.35]]
    : [[y, r * 1.05, r * 1.05], [y + h * 0.78, r * 0.95, r * 0.95], [y + h * 0.84, r * 0.4, r * 0.4], [y + h * 0.94, r * 0.48, r * 0.48], [y + h, r * 0.2, r * 0.2]], sides, color);
}

/** A battlemented parapet along a facade; a plain band from afar. */
export function battlement(out, slot, F, a, b, y, Y, d, detail, color, step = 1.7, thick = 0.4) {
  const mid = y + (Y - y) * 0.55;
  const back = (p, q, lo, hi) => quad4(out, slot, F.P(q, lo, d - thick), F.P(p, lo, d - thick), F.P(p, hi, d - thick), F.P(q, hi, d - thick), color);
  if (detail < 2) {
    const top = y + (Y - y) * 0.8;
    flat(out, slot, F, a, b, y, top, d, color);
    back(a, b, y, top);
    quad4(out, slot, F.P(a, top, d), F.P(b, top, d), F.P(b, top, d - thick), F.P(a, top, d - thick), color);
    return;
  }
  fbox(out, slot, F, a, b, y, mid, d - thick, d, color);
  const n = Math.max(1, Math.round((b - a) / step / (detail === 2 ? 1.7 : 1))),
    w = (b - a) / n;
  for (let i = 0; i < n; i++) {
    const [p, q] = [a + w * (i + 0.22), a + w * (i + 0.78)];
    if (detail > 2) fbox(out, slot, F, p, q, mid, Y, d - thick, d, color);
    else {
      flat(out, slot, F, p, q, mid, Y, d, color);
      back(p, q, mid, Y);
    }
  }
}

/** A buttress built up in weathered stages: `stages` are [top, depth]; the head is a gablet or a flat. */
export function buttress(out, slot, F, u, width, stages, color, { from = -1.2, capSlot = 'trim', cap = color, gablet = 0 } = {}) {
  const w = width / 2;
  const front = (y, d, Y, D, s, c) => quad4(out, s, F.P(u - w, y, d), F.P(u + w, y, d), F.P(u + w, Y, D), F.P(u - w, Y, D), c);
  const ends = (y, d, Y, D) => {
    quad4(out, slot, F.P(u + w, y, d), F.P(u + w, y, 0), F.P(u + w, Y, 0), F.P(u + w, Y, D), color);
    quad4(out, slot, F.P(u - w, y, 0), F.P(u - w, y, d), F.P(u - w, Y, D), F.P(u - w, Y, 0), color);
  };
  let y = from;
  stages.forEach(([Y, d], i) => {
    front(y, d, Y, d, slot, color);
    ends(y, d, Y, d);
    const next = stages[i + 1];
    if (next) {
      const rise = Math.max(0.3, (d - next[1]) * 1.1);
      front(Y, d, Y + rise, next[1], capSlot, cap);
      ends(Y, d, Y + rise, next[1]);
      y = Y + rise;
    } else if (gablet) {
      const peak = [F.P(u, Y + gablet, d + 0.12), F.P(u, Y + gablet, 0)];
      tri(out, slot, F.P(u - w, Y, d), F.P(u + w, Y, d), F.P(u, Y + gablet, d), color);
      quad4(out, capSlot, F.P(u + w + 0.12, Y - 0.1, d + 0.12), F.P(u + w + 0.12, Y - 0.1, 0), peak[1], peak[0], cap);
      quad4(out, capSlot, F.P(u - w - 0.12, Y - 0.1, 0), F.P(u - w - 0.12, Y - 0.1, d + 0.12), peak[0], peak[1], cap);
    } else quad4(out, capSlot, F.P(u - w, Y, d), F.P(u + w, Y, d), F.P(u + w, Y, 0), F.P(u - w, Y, 0), cap);
  });
}

/** A flying buttress in the plane u = 0: from the wall (d = a, top ya) out to its pier (d = b, top yb). */
export function flyer(out, slot, F, { a, b, ya, yb, thick = 0.8, belly = 2, t = 0.4, u = 0 }, n, color, cap = color) {
  const at = (k) => a + (b - a) * k,
    top = (k) => ya + (yb - ya) * k,
    under = (k) => top(k) - thick - belly * k * k;
  for (let i = 0; i < n; i++) {
    const k = i / n,
      K = (i + 1) / n;
    quad4(out, slot, F.P(u + t, under(K), at(K)), F.P(u + t, under(k), at(k)), F.P(u + t, top(k), at(k)), F.P(u + t, top(K), at(K)), color);
    quad4(out, slot, F.P(u - t, under(k), at(k)), F.P(u - t, under(K), at(K)), F.P(u - t, top(K), at(K)), F.P(u - t, top(k), at(k)), color);
    if (n > 1) quad4(out, slot, F.P(u + t, under(k), at(k)), F.P(u + t, under(K), at(K)), F.P(u - t, under(K), at(K)), F.P(u - t, under(k), at(k)), color);
  }
  quad4(out, slot, F.P(u - t, yb, b), F.P(u + t, yb, b), F.P(u + t, ya, a), F.P(u - t, ya, a), cap);
}

export { beam };
