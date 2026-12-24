/**
 * The Grand Palace's own vocabulary on top of thai.mjs: telescoped halls and cross-gabled halls with a
 * tiered spire, prangs, bell chedis, the crenellated city wall with its forts and gates, and the mitred
 * galleries of a cloister. `d` is the level of detail, 0 skyline to 3 closeup.
 */
import { abox, extrude, facade, fbox, lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { PLANS, peristyle, podium, roofLength, skirt, slope, stack, walls } from './thai.mjs';

export const GROUND = -1.5,
  FLOOR = 0.3;
export const WHITE = rgb('eceae2'),
  OLD = rgb('d3cfc3'),
  GOLD = rgb('c8982f'),
  DARK = rgb('2e2a28');
export const at = (x, z, along = [1, 0]) => facade([x, z], along);
const flat = ([x, , z]) => [x, z];
const v = ([x, z], y) => [x, y, z];

// ---------------------------------------------------------------------------------- halls

/** A box of walls between lengths u0 and u1 of F, v wide to each side. */
const shell = (out, F, u0, u1, half, y, Y, color, options) => fbox(out, 'plaster', facade(flat(F.P(u0, 0, half)), F.along), 0, u1 - u0, y, Y, -2 * half, 0, color, options);

/** Height of a telescoped roof `v` from its ridge, and how far out it reaches at height `y`. */
export const roofAt = (slabs, v) => Math.min(...slabs.filter(([a, , b]) => v >= a - 1e-6 && v <= b + 1e-6).map(([a, y, b, Y]) => y + ((Y - y) * (v - a)) / (b - a)), v > slabs.at(-1)[2] ? slabs.at(-1)[3] : Infinity);
const widthAt = (slabs, h) => Math.max(...slabs.map(([a, y, b, Y]) => (h >= y ? 0 : h <= Y ? b : a + ((b - a) * (y - h)) / (y - Y))));

/**
 * A temple hall in F, its middle at the origin: podium, walls or pillars, a roof telescoped toward both
 * ends, and hipped skirts under the pediments when asked for.
 */
export function hall(out, F, o, d, L) {
  const { length, base = 0.9, eave, slabs, steps = 1, stepIn = 2.2, stepDown = 0.6, windows = 0, doors = 1, wallHalf, open = false, skirts, columns, head, sill, foot = GROUND, porch = 1.6 } = o;
  const half = length / 2;
  const [, ridge] = slabs[0],
    [, , V, Y] = slabs.at(-1);
  if (d === 0) {
    const e = skirts ? 1 + skirts.out * 0.6 : 0.8;
    shell(out, F, -half + e, half - e, wallHalf, foot, roofAt([[0, ridge, V, Y]], wallHalf), L.wall);
    roofLength(out, F, -half + e - 0.8, half - e + 0.8, [[0, ridge, V, Y]], L, 0);
    return;
  }
  const inner = half - porch;
  const top = skirts ? half - skirts.out : half;
  const n = d === 1 || (d === 2 && o.plain) ? 0 : d === 2 ? Math.min(steps, 1) : steps;
  const cut = d === 1 ? [[0, ridge, V, Y]] : d === 2 && slabs.length > 2 ? [slabs[0], [slabs[1][0], slabs[1][1], V, Y]] : slabs;
  const r = o.plain ? Math.max(1, d - 1) : d;
  // Walls and pillars stop under the roof over them: the ends of a telescoped roof lie lower.
  const under = (u, w) => roofAt(cut, w) - stepDown * Math.min(n, Math.max(0, Math.ceil((Math.abs(u) - top) / stepIn - 1e-6) + n));
  const tops = Array.from({ length: n + 1 }, (_, i) => roofAt(cut, wallHalf) - i * stepDown),
    low = tops[n];
  if (d > 1 || base > 2 || columns) podium(out, F, Math.max(inner, columns ? columns.a : 0) + 0.7, Math.max(wallHalf, columns ? columns.b : 0) + 0.7, foot, base, L, o.plain ? 1 : d);
  if (!open || d === 1) {
    walls(out, F, [-inner, inner, wallHalf], d > 1 || base > 2 || columns ? base : foot, low, L, o.plain ? Math.min(d, 2) : d, { windows: d === 1 ? 0 : windows, doors: d === 1 ? 0 : doors, head: Math.min(head ?? 4.4, low - base - 0.4), sill, wide: o.wide });
    for (let i = 0; i < n; i++) {
      const e = top - (n - i) * stepIn;
      if (e > 1) shell(out, F, -e, e, wallHalf, tops[i + 1], tops[i], L.wall);
    }
    // The end walls rise to the foot of the pediments.
    const [, , v0, y0] = cut[0],
      Y0 = Math.max(low + 0.05, y0 - n * stepDown - 0.05);
    for (const e of [1, -1]) quad4(out, 'plaster', F.P(e * inner, low, e * wallHalf), F.P(e * inner, low, -e * wallHalf), F.P(e * inner, Y0, -e * Math.min(v0, wallHalf)), F.P(e * inner, Y0, e * Math.min(v0, wallHalf)), L.wall);
  }
  if (columns && (d > 1 || o.colonnade)) peristyle(out, F, columns.a, columns.b, d === 1 ? Math.min(columns.n, 5) : columns.n, d === 1 ? 2 : columns.m, base, (u, w) => Math.min(eave + 0.1, under(u, Math.abs(w)) - 0.3), columns.r ?? 0.36, columns.look ?? L, o.plain || columns.simple ? Math.min(d, 2) : d, 0, columns.end);
  roofLength(out, F, -top + n * stepIn, top - n * stepIn, cut, L, r, { chofa: o.chofa });
  for (let i = 1; i <= n; i++) {
    const a = top - (n - i + 1) * stepIn,
      b = a + stepIn;
    for (const s of [1, -1]) roofLength(out, F, s > 0 ? a - 0.3 : -b, s > 0 ? b : -a + 0.3, cut, L, r, { ends: [s < 0, s > 0], drop: i * stepDown, chofa: o.chofa });
  }
  if (!skirts) return;
  // Lean-to roofs across both ends, hipped into the side eaves, and the tympanum wall over them.
  const y = skirts.y ?? Y + 1.6;
  const down = n * stepDown,
    w = widthAt(cut, y + down),
    fall = skirts.fall ?? 1.7,
    tiers = d === 3 ? (skirts.tiers ?? 1) : 1;
  for (let k = 0; k < tiers; k++) {
    const [t, T] = [k / tiers, (k + 1) / tiers],
      lerp = (p, q, f) => p + (q - p) * f;
    const [a, b, h] = [lerp(top - 0.7, half, t), lerp(w, V + 0.05, t), y - fall * t - k * 0.25],
      [A, B, H] = [lerp(top - 0.7, half, T) + (k < tiers - 1 ? 0.35 : 0), lerp(w, V + 0.05, T), y - fall * T - k * 0.25];
    skirt(out, F, [a, b, h], [A, B, H], L, r, { sides: [0, 1, 0, 1] });
    // The long sides carried on from the end of the roof to the hips.
    const from = top - 0.1;
    for (const e of [1, -1])
      for (const s of [1, -1]) {
        const way = (p, q) => (e * s > 0 ? [p, q] : [q, p]);
        const [l, R] = way(from, A),
          [m, M] = way(from, Math.max(a, from + 0.02));
        slope(out, F.P(e * l, H, s * B), F.P(e * R, H, s * B), F.P(e * M, h, s * b), F.P(e * m, h, s * b), L, r);
        if (d > 2) quad4(out, 'plaster', F.P(e * l, H - 0.24, s * B), F.P(e * R, H - 0.24, s * B), F.P(e * R, H, s * B), F.P(e * l, H, s * B), L.trim);
      }
  }
  for (const s of [1, -1]) {
    const Y1 = cut[0][3] - down + 0.1,
      w1 = Math.min(w, cut[0][2]) - 0.1;
    if (Y1 > y) quad4(out, L.pedimentSlot, F.P(s * (top - 0.75), y - 0.2, s * w), F.P(s * (top - 0.75), y - 0.2, -s * w), F.P(s * (top - 0.75), Y1, -s * w1), F.P(s * (top - 0.75), Y1, s * w1), L.pediment);
  }
}

/** A cross-gabled hall: two halls through one centre. `o.arms` = [[half length, wall half, slabs, windows], …]. */
export function cross(out, F, o, d, L) {
  const G = facade(F.origin, F.normal);
  // From far off the shorter arm of a small hall is not worth its triangles.
  const arms = d === 0 && !o.both ? o.arms.slice(0, 1) : o.arms;
  arms.forEach(([half, wallHalf, slabs, windows = 0, extra = {}], i) => hall(out, i ? G : F, { ...o, ...extra, length: 2 * half, wallHalf, slabs, windows }, d, L));
}

// ---------------------------------------------------------------------------------- spires

/**
 * The tiered crown of a prasat: shrinking storeys with upturned cornices from y to Y, half widths w to W,
 * then the bell and the needle to `tip`.
 */
export function crown(out, slot, p, [y, Y, tip], [w, W], tones, d, { plan, n = 6, waist = 1.4, bell = 0.26 } = {}) {
  if (d === 0) return stack(out, slot, p, PLANS.plain, [[y, w, tones[0]], [Y, W, tones[0]], [tip, 0, tones[2]]], { cap: false });
  const P = plan ?? (d === 3 ? PLANS.square : d === 2 && tip - y > 10.5 ? PLANS.pillar : PLANS.plain),
    h = tip - Y;
  const width = (t) => W + (w - W) * Math.pow(1 - t, waist);
  const rows = [[y, w * 0.86, tones[1]]],
    count = d === 1 ? 2 : d === 2 ? Math.min(n, 4) : n;
  for (let i = 0; i < count; i++) {
    const lo = y + ((Y - y) * i) / count,
      hi = y + ((Y - y) * (i + 1)) / count,
      a = width(i / count),
      b = width((i + 1) / count);
    if (d < 3) rows.push([lo + (hi - lo) * 0.45, a, tones[0]], [hi, b * 0.9, tones[1]]);
    else rows.push([lo + (hi - lo) * 0.2, a * 0.88, tones[1]], [lo + (hi - lo) * 0.52, a * 1.02, tones[0]], [hi, b * 0.84, tones[1]]);
  }
  rows.push([Y + h * 0.03, W * 1.08, tones[0]]);
  if (d === 3) rows.push([Y + h * bell, W * 0.44, tones[0]], [Y + h * (bell + 0.02), W * 0.58, tones[2]], [Y + h * (bell + 0.2), W * 0.3, tones[2]], [Y + h * (bell + 0.22), W * 0.38, tones[2]], [Y + h * 0.66, W * 0.15, tones[2]]);
  else rows.push([Y + h * bell, W * 0.46, tones[0]], [Y + h * 0.6, W * 0.17, tones[2]]);
  rows.push([tip, 0, tones[2]]);
  stack(out, slot, p, P, rows, { cap: false });
  if (d < 3 || n < 6) return;
  // Leaf antefixes on the four faces of every storey.
  for (let i = 0; i < count; i++) {
    const lo = y + ((Y - y) * (i + 0.5)) / count,
      a = width(i / count) * 1.03,
      s = a * 0.3;
    for (let q = 0; q < 4; q++) {
      const c = [[0, 1], [1, 0], [0, -1], [-1, 0]][q],
        F = facade([p[0] + c[0] * a, p[1] + c[1] * a], [c[1], -c[0]]);
      const [l, r, t, b] = [F.P(-s, lo, 0.05), F.P(s, lo, 0.05), F.P(0, lo + s * 1.9, 0.02), F.P(0, lo, -s * 0.8)];
      tri(out, slot, l, r, t, tones[2]);
      tri(out, slot, r, b, t, tones[2]);
      tri(out, slot, b, l, t, tones[2]);
    }
  }
}

/** A prang on a moulded base: rows of the base, a chamber with niches, the ribbed cap and a small finial. */
export function prang(out, p, r, h, tint, d) {
  const s = h / 16.8;
  const [a, b, c] = [tint, WHITE, OLD];
  if (d === 0) return stack(out, 'porcelain', p, PLANS.plain, [[GROUND, r * 0.8, b], [7 * s, 1.35, b], [h, 0, a]], { cap: false });
  if (d === 1) return stack(out, 'porcelain', p, PLANS.plain, [[GROUND, r * 0.9, b], [1.2, r * 0.9, b], [6.3 * s, 1.5, c], [9.7 * s, 1.25, b], [15.2 * s, 0.8, a], [h, 0, a]], { cap: false });
  const plan = PLANS.octagon,
    rows = d === 3 ? [[GROUND, r, b], [1.1, r, b], [1.2, r * 0.9, c]] : [[GROUND, r * 0.95, b], [1.2, r * 0.9, b]];
  const n = d === 3 ? 5 : 2;
  for (let i = 0; i < n; i++) {
    const w = r * 0.86 + (1.95 - r * 0.86) * Math.pow((i + 0.6) / n, 0.85),
      lo = 1.2 + (5.1 * s * i) / n,
      hi = 1.2 + (5.1 * s * (i + 1)) / n;
    if (d === 3) rows.push([lo + (hi - lo) * 0.62, w * 0.94, i % 2 ? c : a], [hi, w * 1.06, b]);
    else rows.push([hi, w, i % 2 ? c : b]);
  }
  rows.push([6.4 * s, 1.45, b], [9.5 * s, 1.38, a], [9.7 * s, 1.7, b]);
  if (d === 3) rows.push([9.9 * s, 1.2, GOLD], [11.6 * s, 1.24, a], [11.7 * s, 1.34, b], [13.4 * s, 1.14, a], [13.5 * s, 1.24, b], [15.2 * s, 0.92, a], [16.1 * s, 0.55, b], [h, 0.05, GOLD]);
  else rows.push([14.6 * s, 1.05, a], [h, 0, b]);
  stack(out, 'porcelain', p, plan, rows, { cap: false });
  if (d < 3) return;
  for (let q = 0; q < 4; q++) {
    const e = [[0, 1], [1, 0], [0, -1], [-1, 0]][q],
      F = facade([p[0] + e[0] * 1.34, p[1] + e[1] * 1.34], [e[1], -e[0]]);
    quad4(out, 'gold', F.P(-0.5, 6.8 * s, 0.06), F.P(0.5, 6.8 * s, 0.06), F.P(0.5, 8.5 * s, 0.06), F.P(-0.5, 8.5 * s, 0.06), GOLD);
    tri(out, 'gold', F.P(-0.72, 8.45 * s, 0.1), F.P(0.72, 8.45 * s, 0.1), F.P(0, 9.6 * s, 0.1), GOLD);
    quad4(out, 'wood', F.P(-0.28, 6.9 * s, 0.12), F.P(0.28, 6.9 * s, 0.12), F.P(0.28, 8.3 * s, 0.12), F.P(-0.28, 8.3 * s, 0.12), rgb('6b3a24'));
  }
}

/** The gilded trident of many arms on a tall prang. */
export function trident(out, [x, z], y, Y, d) {
  const h = Y - y;
  if (d < 1) return;
  lathe(out, 'gold', [x, z], [[y, h * 0.09, h * 0.09], [Y, 0, 0]], d === 3 ? 5 : 3, GOLD, { capTop: false });
  if (d < 3) return;
  for (const [b, reach, up] of [[0.1, 0.3, 0.24], [0.34, 0.22, 0.2]])
    for (let q = 0; q < 4; q++) {
      const c = [[1, 0], [0, 1], [-1, 0], [0, -1]][q],
        F = facade([x, z], c);
      const [l, m, t] = [F.P(0.02, y + b * h, 0), F.P(reach * h, y + (b + up) * h, 0), F.P(0.02, y + (b + 0.12) * h, 0)];
      tri(out, 'gold', l, m, t, GOLD);
      tri(out, 'gold', m, l, t, GOLD);
    }
}

// ---------------------------------------------------------------------------------- the city wall

const INNER = -1.9,
  OUTER = 0.45;
/** One straight run of the wall from a to b (the outside on the left of a→b), with leaf merlons `gap` apart. */
export function wallRun(out, a, b, d, gap) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    F = facade(b, [a[0] - b[0], a[1] - b[1]]),
    top = d < 2 ? 4.3 : gap ? 3.65 : 4.3;
  const q = (u, U, y, Y, D, E, c = WHITE) => quad4(out, 'plaster', F.P(u, y, D), F.P(U, y, D), F.P(U, Y, E), F.P(u, Y, E), c);
  q(0, L, GROUND, d > 2 ? 3.12 : top, OUTER, OUTER);
  if (d > 2) {
    // The string course under the merlons.
    q(0, L, 3.12, 3.42, OUTER, OUTER + 0.14);
    q(0, L, 3.42, top, OUTER + 0.14, OUTER + 0.1);
    q(0, L, top, top, OUTER + 0.1, INNER);
  } else q(0, L, top, top, OUTER, INNER, OLD);
  quad4(out, 'plaster', F.P(L, GROUND, INNER), F.P(0, GROUND, INNER), F.P(0, top, INNER), F.P(L, top, INNER), WHITE);
  for (const [u, l, r] of [[0, INNER, OUTER], [L, OUTER, INNER]]) quad4(out, 'plaster', F.P(u, GROUND, l), F.P(u, GROUND, r), F.P(u, top, r), F.P(u, top, l), WHITE);
  if (d < 2 || !gap) return;
  const n = Math.max(1, Math.round(L / gap)),
    s = L / n;
  for (let i = 0; i < n; i++) {
    const m = (i + 0.5) * s,
      p = (u, y, D) => F.P(m + u * s, top + y, D);
    const D = OUTER - 0.12;
    if (d === 2) {
      tri(out, 'plaster', p(-0.5, 0, D), p(0.5, 0, D), p(0, 1.2, D), WHITE);
      tri(out, 'plaster', p(0.5, 0, D - 0.25), p(-0.5, 0, D - 0.25), p(0, 1.2, D - 0.25), WHITE);
      continue;
    }
    for (const [e, k] of [[1, D], [-1, D - 0.16]]) {
      quad4(out, 'plaster', p(-0.25 * e, 0, k), p(0.25 * e, 0, k), p(0.45 * e, 0.52, k), p(-0.45 * e, 0.52, k), WHITE);
      tri(out, 'plaster', p(-0.45 * e, 0.52, k), p(0.45 * e, 0.52, k), p(0, 1.22, k), WHITE);
    }
  }
}

/** A fort: a battered bastion with blunt merlons along its outer edges. */
export function fort(out, ring, edges, d) {
  if (d === 0) return;
  extrude(out, 'plaster', ring, GROUND, d < 3 ? 4.6 : 3.6, WHITE, { topColor: OLD });
  if (d < 3) return;
  for (const i of edges) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      F = facade(b, [a[0] - b[0], a[1] - b[1]]);
    const n = Math.max(1, Math.round(L / 2.5)),
      s = L / n;
    for (let k = 0; k < n; k++) fbox(out, 'plaster', F, (k + 0.13) * s, (k + 0.87) * s, 3.55, 5, -0.95, 0.02, WHITE);
    fbox(out, 'plaster', F, 0, L, 3.1, 3.4, -0.1, 0.14, WHITE, { bottom: true });
  }
}

/** A gate under a white prang: two piers, a lintel, stepped tiers and the ribbed finger. F faces out. */
export function gate(out, F, d, { half = 3.2, tip = 16.6, body = 7.6 } = {}) {
  const p = flat(F.P(0, 0, -1)),
    k = half / 3.2;
  const tiers = (plan, n) => {
    const rows = [[body, half * 1.08, WHITE]];
    for (let i = 0; i < n; i++) {
      const lo = body + (tip - body) * 0.52 * (i / n),
        hi = body + (tip - body) * 0.52 * ((i + 1) / n),
        w = half * (1 - Math.pow((i + 0.35) / n, 0.8) * 0.78);
      rows.push([lo + (hi - lo) * 0.7, w, i % 2 ? OLD : WHITE], [hi, w * 1.05, WHITE]);
    }
    rows.push([body + (tip - body) * 0.55, 0.62 * k, OLD], [body + (tip - body) * 0.86, 0.52 * k, WHITE], [tip, 0, WHITE]);
    stack(out, 'plaster', p, plan, rows, { cap: false });
  };
  if (d < 2) {
    fbox(out, 'plaster', F, -half, half, GROUND, body, -half - 1, half - 1, WHITE);
    if (d === 0) return stack(out, 'plaster', p, PLANS.plain, [[body, half, WHITE], [tip, 0, WHITE]], { cap: false });
    quad4(out, 'wood', F.P(-half * 0.5, 0, half - 0.88), F.P(half * 0.5, 0, half - 0.88), F.P(half * 0.5, 5.4, half - 0.88), F.P(-half * 0.5, 5.4, half - 0.88), rgb('4b2220'));
    return stack(out, 'plaster', p, PLANS.plain, [[body, half * 1.05, WHITE], [body + 2, half * 0.55, OLD], [body + 4.8, 0.8, WHITE], [tip, 0, WHITE]], { cap: false });
  }
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-half, -half * 0.52] : [half * 0.52, half];
    fbox(out, 'plaster', F, a, b, GROUND, 5.6, -half - 1, half - 1, WHITE);
    // The red leaves folded back against the piers.
    if (d === 3) fbox(out, 'wood', F, s < 0 ? b : a - 0.12, s < 0 ? b + 0.12 : a, 0, 5.3, -2.2, 0.6, rgb('6a2a24'));
  }
  fbox(out, 'plaster', F, -half, half, 5.6, body, -half - 1, half - 1, WHITE, { bottom: true });
  if (d === 3) fbox(out, 'plaster', F, -half - 0.3, half + 0.3, body - 0.7, body, -half - 1.3, half - 0.7, WHITE, { bottom: true });
  tiers(PLANS.octagon, d === 3 ? 5 : 1);
}

/** The plainer gate with a scrolled gable. */
export function scrollGate(out, F, d) {
  if (d === 0) return;
  const y = 6.6;
  if (d === 1) return fbox(out, 'plaster', F, -4, 4, GROUND, 8, -2.6, 0.9, WHITE);
  for (const s of [-1, 1]) fbox(out, 'plaster', F, s < 0 ? -4 : 1.9, s < 0 ? -1.9 : 4, GROUND, y, -2.6, 0.9, WHITE);
  fbox(out, 'plaster', F, -4, 4, 5.4, y, -2.6, 0.9, WHITE, { bottom: true });
  const ring = [[-3.7, y], [3.7, y], [3.3, 7.4], [1.9, 7.9], [1.3, 9], [0, 9.5], [-1.3, 9], [-1.9, 7.9], [-3.3, 7.4]];
  for (let i = 1; i + 1 < ring.length; i++) {
    const f = (e, D) => F.P(e[0], e[1], D);
    tri(out, 'plaster', f(ring[0], 0.7), f(ring[i], 0.7), f(ring[i + 1], 0.7), WHITE);
    tri(out, 'plaster', f(ring[0], -2.4), f(ring[i + 1], -2.4), f(ring[i], -2.4), WHITE);
  }
  for (let i = 1; i < ring.length; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    quad4(out, 'plaster', F.P(a[0], a[1], 0.7), F.P(a[0], a[1], -2.4), F.P(b[0], b[1], -2.4), F.P(b[0], b[1], 0.7), OLD);
  }
}

// ---------------------------------------------------------------------------------- galleries

/**
 * Galleries round a court: matched outer and inner corners, the roof mitred between them, a white wall
 * outside painted within, and pillars toward the court.
 */
export function galleries(out, O, I, { eave, ridge, wall }, d, L) {
  const n = O.length,
    M = O.map(([x, z], i) => [(x + I[i][0]) / 2, (z + I[i][1]) / 2]);
  const mix = (a, b, t) => a.map((c, i) => c + (b[i] - c) * t);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    for (const [R, side] of [[O, 1], [I, -1]]) {
      const edge = (t, y) => {
        const e = [v(mix(M[i], R[i], t), y), v(mix(M[j], R[j], t), y)];
        return side > 0 ? e : e.reverse();
      };
      const face = (t, y, T, Y) => {
        const [a, b] = edge(T, Y),
          [e, f] = edge(t, y);
        slope(out, a, b, f, e, L, d);
      };
      if (d === 3 && side > 0) {
        face(0, ridge, 0.66, eave + (ridge - eave) * 0.42);
        face(0.62, eave + (ridge - eave) * 0.42, 1, eave);
      } else face(0, ridge, 1, eave);
      if (d > 1) {
        const [a, b] = edge(1, eave),
          [e, f] = edge(1, eave - 0.24);
        quad4(out, 'plaster', e, f, b, a, L.trim);
      }
    }
    if (d > 2) quad4(out, 'wood', v(O[j], eave - 0.24), v(O[i], eave - 0.24), v(I[i], eave - 0.24), v(I[j], eave - 0.24), L.soffit);
    // The wall under the outer eave, and the back of the gallery seen between the pillars.
    const W = O.map((o, k) => mix(o, I[k], 0.14)),
      B = O.map((o, k) => mix(o, I[k], 0.2));
    quad4(out, 'plaster', v(W[i], GROUND), v(W[j], GROUND), v(W[j], eave - 0.1), v(W[i], eave - 0.1), L.wall);
    if (d > 0) quad4(out, 'plaster', v(B[j], 0), v(B[i], 0), v(B[i], eave - 0.1), v(B[j], eave - 0.1), d > 1 ? wall : L.wall);
    if (d < 3) continue;
    const F = facade(M[i], [M[j][0] - M[i][0], M[j][1] - M[i][1]]),
      length = Math.hypot(M[j][0] - M[i][0], M[j][1] - M[i][1]);
    fbox(out, 'plaster', F, 0, length, ridge - 0.1, ridge + 0.26, -0.2, 0.2, L.trim);
    const P = [mix(I[i], O[i], 0.1), mix(I[j], O[j], 0.1)],
      run = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]),
      count = Math.round(run / 4.2);
    for (let k = 0; k < count; k++) {
      const [x, z] = mix(P[0], P[1], k / count),
        r = 0.24;
      const c = [[x - r, z + r], [x + r, z + r], [x + r, z - r], [x - r, z - r]];
      for (let e = 0; e < 4; e++) quad4(out, 'plaster', v(c[e], FLOOR), v(c[(e + 1) % 4], FLOOR), v(c[(e + 1) % 4], eave - 0.1), v(c[e], eave - 0.1), L.wall);
    }
  }
}

/** A European block: walls with rows of windows [y, Y, half width, count, arched] on the sides given. */
export function block(out, F, length, depth, y, Y, rows, look, d, { faces = [1, 1, 1, 1], slot = 'plaster' } = {}) {
  const o = [F, facade(flat(F.P(length, 0, 0)), F.normal.map((c) => -c)), facade(flat(F.P(length, 0, -depth)), F.along.map((c) => -c)), facade(flat(F.P(0, 0, -depth)), F.normal)];
  o.forEach((W, i) => {
    const L = i % 2 ? depth : length;
    quad4(out, slot, W.P(0, y, 0), W.P(L, y, 0), W.P(L, Y, 0), W.P(0, Y, 0), look.wall);
    if (d < 2 || !faces[i]) return;
    for (const [lo, hi, half, every, arched] of rows) {
      const n = d === 2 ? Math.max(1, Math.floor(L / every / 1.0)) : Math.max(1, Math.floor(L / every));
      for (let k = 0; k < n; k++) {
        const u = ((k + 0.5) * L) / n,
          D = d === 3 ? 0.06 : 0.12;
        quad4(out, 'wood', W.P(u - half, lo, D), W.P(u + half, lo, D), W.P(u + half, hi, D), W.P(u - half, hi, D), look.shutter);
        if (d < 3) continue;
        if (arched) {
          const a = [0.72, 0.5].map((t, q) => [half * (q ? 0.5 : 1), hi + half * (q ? 0.86 : 0)]);
          quad4(out, 'wood', W.P(u - half, hi, D), W.P(u + half, hi, D), W.P(u + a[1][0], a[1][1], D), W.P(u - a[1][0], a[1][1], D), look.shutter);
        } else if (faces[i] > 1) tri(out, slot, W.P(u - half - 0.35, hi + 0.25, 0.22), W.P(u + half + 0.35, hi + 0.25, 0.22), W.P(u, hi + 0.95, 0.12), look.frame);
      }
    }
  });
}
export { abox, extrude, facade, fbox, lathe, quad4, rgb, tri };
