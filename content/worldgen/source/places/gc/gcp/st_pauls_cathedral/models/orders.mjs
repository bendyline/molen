/**
 * Classical vocabulary for this recipe: columns and paired pilasters with their capitals, moulded
 * courses that turn corners, balustrades, round-headed windows, pedimented window frames, urns and
 * statues. Everything draws at three levels of detail (1 district, 2 street, 3 closeup) and stands on
 * a facade plane of place-recipe-kit.mjs, whose u runs along the wall, y up and d out from it.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export { beam };
export const pick = (detail, ...values) => values[Math.min(detail, values.length - 1)];

/** The facade through [x, z] that looks along the horizontal normal [nx, nz]. */
export const facing = (origin, [nx, nz]) => facade(origin, [nz, -nx]);

export const box = (out, slot, lo, hi, color, bottom = false) => abox(out, slot, lo, hi, color, { bottom });

export const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** Round-headed outline from its left foot over the head to its right foot, as [u, y]. */
export const rounded = (u, half, low, spring, steps) => [
  [u - half, low],
  ...roundArch(half, steps).map(([a, y]) => [u + a, spring + y]),
  [u + half, low],
];

export const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

export const disc = (out, slot, F, u, y, r, d, n, color, squash = 1) =>
  fan(out, slot, Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 2 * Math.PI + Math.PI / 2;
    return F.P(u + r * Math.cos(a), y + r * squash * Math.sin(a), d);
  }), color);

/** A flat ring on a wall; `from`..`to` in turns, so half rings and whole ones. */
export function ringOf(out, slot, F, u, y, r, R, d, n, color, from = 0, to = 1) {
  const at = (i, rad) => {
    const a = (from + ((to - from) * i) / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++) quad4(out, slot, at(i, r), at(i, R), at(i + 1, R), at(i + 1, r), color);
}

/**
 * A moulded course along a wall: `profile` is [d, y] from the bottom up. `ends` says how each end
 * turns: 1 round an outer corner, -1 into an inner one, 0 square with an end face.
 */
export function course(out, slot, F, a, b, profile, color, ends = [0, 0]) {
  const A = (d) => a - ends[0] * d,
    B = (d) => b + ends[1] * d;
  for (let i = 0; i + 1 < profile.length; i++) {
    const [d, y] = profile[i],
      [D, Y] = profile[i + 1];
    quad4(out, slot, F.P(A(d), y, d), F.P(B(d), y, d), F.P(B(D), Y, D), F.P(A(D), Y, D), color);
  }
  const lap = profile.map(([d, y]) => [d, y]);
  if (!ends[1]) fan(out, slot, [...lap.map(([d, y]) => F.P(b, y, d)), F.P(b, lap.at(-1)[1], -0.01), F.P(b, lap[0][1], -0.01)], color);
  if (!ends[0]) fan(out, slot, [...lap.map(([d, y]) => F.P(a, y, d)), F.P(a, lap.at(-1)[1], -0.01), F.P(a, lap[0][1], -0.01)].reverse(), color);
}

/** A round column: base, tapering shaft, bell capital and abacus. */
export function column(out, [x, z], r, y0, y1, detail, color, sides = pick(detail, 3, 4, 7, 12), cap = color, slight = false, turn = 0) {
  y0 -= 0.08; // seated in the floor and the entablature
  y1 += 0.08;
  if (detail < 2) return lathe(out, 'stone', [x, z], [[y0, r * 1.05, r * 1.05], [y1, r * 1.05, r * 1.05]], sides, color, { capTop: false, capBottom: false });
  const h = r * 2.3;
  const o = { capTop: false, capBottom: false };
  if (slight) {
    if (detail === 2) return lathe(out, 'stone', [x, z], [[y0, r * 1.15, r * 1.15], [y1 - h, r * 0.92, r * 0.92], [y1, r * 1.4, r * 1.4]], sides, color, o);
    lathe(out, 'stone', [x, z], [[y0, r * 1.35, r * 1.35], [y0 + r * 0.6, r * 1.3, r * 1.3], [y0 + r, r, r], [y1 - h, r * 0.88, r * 0.88], [y1 - h * 0.2, r * 1.35, r * 1.35]], sides, color, o);
    return lathe(out, 'trim', [x, z], [[y1 - h * 0.22, r * 1.7, r * 1.7], [y1, r * 1.7, r * 1.7]], 4, cap, { rotation: Math.PI / 4 + turn, capTop: false, capBottom: true });
  }
  if (detail === 2) return lathe(out, 'stone', [x, z], [[y0, r * 1.25, r * 1.25], [y0 + r, r, r], [y1 - h, r * 0.88, r * 0.88], [y1, r * 1.35, r * 1.35]], sides, color, o);
  lathe(out, 'stone', [x, z], [[y0, r * 1.38, r * 1.38], [y0 + r * 0.45, r * 1.38, r * 1.38], [y0 + r * 0.6, r * 1.14, r * 1.14], [y0 + r * 0.95, r * 1.18, r * 1.18], [y0 + r * 1.1, r, r], [y1 - h, r * 0.86, r * 0.86]], sides, color, o);
  lathe(out, 'trim', [x, z], [[y1 - h, r * 0.86, r * 0.86], [y1 - h * 0.62, r * 1.12, r * 1.12], [y1 - h * 0.6, r * 0.98, r * 0.98], [y1 - h * 0.22, r * 1.38, r * 1.38], [y1 - h * 0.18, r * 1.15, r * 1.15]], sides, cap, o);
  lathe(out, 'trim', [x, z], [[y1 - h * 0.18, r * 1.75, r * 1.75], [y1, r * 1.75, r * 1.75]], 4, cap, { rotation: Math.PI / 4 + turn, capTop: false, capBottom: true });
}

/** A flat pilaster with base and capital. */
export function pilaster(out, F, u, half, y0, y1, d, detail, color, cap) {
  if (detail < 3) {
    flat(out, 'trim', F, u - half, u + half, y0, y1, 0.12, color);
    if (detail === 2) flat(out, 'trim', F, u - half - 0.15, u + half + 0.15, y1 - half * 1.9, y1, 0.2, cap);
    return;
  }
  const h = half * 1.9;
  const side = (a, y, Y, e, c) => {
    quad4(out, 'trim', F.P(u + a, y, e), F.P(u + a, y, 0), F.P(u + a, Y, 0), F.P(u + a, Y, e), c);
    quad4(out, 'trim', F.P(u - a, y, 0), F.P(u - a, y, e), F.P(u - a, Y, e), F.P(u - a, Y, 0), c);
  };
  flat(out, 'trim', F, u - half, u + half, y0 + 0.7, y1 - h, d, color);
  side(half, y0 + 0.7, y1 - h, d, color);
  flat(out, 'trim', F, u - half - 0.2, u + half + 0.2, y0, y0 + 0.7, d + 0.18, color);
  side(half + 0.2, y0, y0 + 0.7, d + 0.18, color);
  quad4(out, 'trim', F.P(u - half - 0.2, y0 + 0.7, d + 0.18), F.P(u + half + 0.2, y0 + 0.7, d + 0.18), F.P(u + half, y0 + 0.95, d), F.P(u - half, y0 + 0.95, d), color);
  quad4(out, 'trim', F.P(u + half + 0.2, y0 + 0.7, d + 0.18), F.P(u + half + 0.2, y0 + 0.7, 0), F.P(u + half, y0 + 0.95, 0), F.P(u + half, y0 + 0.95, d), color);
  quad4(out, 'trim', F.P(u - half - 0.2, y0 + 0.7, 0), F.P(u - half - 0.2, y0 + 0.7, d + 0.18), F.P(u - half, y0 + 0.95, d), F.P(u - half, y0 + 0.95, 0), color);
  // Capital: two rows of leaves flaring to the abacus.
  const row = (y, Y, a, A, e, E) => {
    quad4(out, 'trim', F.P(u - a, y, e), F.P(u + a, y, e), F.P(u + A, Y, E), F.P(u - A, Y, E), cap);
    quad4(out, 'trim', F.P(u + a, y, e), F.P(u + a, y, 0), F.P(u + A, Y, 0), F.P(u + A, Y, E), cap);
    quad4(out, 'trim', F.P(u - a, y, 0), F.P(u - a, y, e), F.P(u - A, Y, E), F.P(u - A, Y, 0), cap);
  };
  row(y1 - h, y1 - h * 0.5, half, half * 1.16, d, d + 0.2);
  row(y1 - h * 0.5, y1 - h * 0.16, half * 1.16, half * 1.36, d + 0.2, d + 0.34);
  row(y1 - h * 0.16, y1 + 0.02, half * 1.36, half * 1.36, d + 0.34, d + 0.34);
}

/** A balustrade: plinth, rail and dark gaps between the balusters. `posts` are pedestals at u. */
export function balustrade(out, F, a, b, y, Y, detail, color, dark, { d = -0.25, thick = 0.75, posts = [], half = 2, ends = [0, 0], step = 0.8 } = {}) {
  const A = a - ends[0] * d,
    B = b + ends[1] * d;
  flat(out, 'trim', F, A, B, y, Y, d, color);
  quad4(out, 'trim', F.P(A, Y, d), F.P(B, Y, d), F.P(B + ends[1] * -thick, Y, d - thick), F.P(A - ends[0] * -thick, Y, d - thick), color);
  quad4(out, 'trim', F.P(B + ends[1] * -thick, y, d - thick), F.P(A - ends[0] * -thick, y, d - thick), F.P(A - ends[0] * -thick, Y, d - thick), F.P(B + ends[1] * -thick, Y, d - thick), color);
  if (detail < 2) return;
  if (detail > 2) {
    flat(out, 'trim', F, A, B, Y - 0.3, Y, d + 0.14, color);
    quad4(out, 'trim', F.P(A, Y, d + 0.14), F.P(B, Y, d + 0.14), F.P(B, Y, d - 0.05), F.P(A, Y, d - 0.05), color);
  }
  for (const u of posts) {
    fbox(out, 'trim', F, u - half, u + half, y, Y + 0.12, d - thick - 0.1, d + 0.25, color);
  }
  const free = (u) => u > A + 0.5 && u < B - 0.5 && posts.every((p) => Math.abs(u - p) > half + 0.25);
  if (detail === 2) {
    const stops = [A + 0.3, ...posts.flatMap((p) => [p - half - 0.2, p + half + 0.2]), B - 0.3];
    for (let i = 0; i + 1 < stops.length; i += 2) if (stops[i + 1] - stops[i] > 0.8) flat(out, 'trim', F, stops[i], stops[i + 1], y + 0.45, Y - 0.4, d + 0.07, dark);
    return;
  }
  for (let u = A + step; u < B; u += step) if (free(u)) flat(out, 'trim', F, u - step * 0.24, u + step * 0.24, y + 0.4, Y - 0.35, d + 0.07, dark);
}

/** A round-headed window: glass with its iron grid, stone architrave, keystone and sill. */
export function archWindow(out, F, u, half, low, spring, detail, { glass, stone, bar = stone, frame = 0.42, d = 0.05 } = {}) {
  const n = pick(detail, 2, 3, 4, 10);
  const o = rounded(u, half, low, spring, n);
  pane(out, 'glass', F, o, d, glass);
  if (detail < 2) return;
  // The architrave splays from the glass out to the wall.
  const w = rounded(u, half + frame, low, spring, n),
    e = d + (detail > 2 ? 0.19 : 0.03),
    back = d - 0.06;
  for (let i = 0; i + 1 < o.length; i++) {
    quad4(out, 'trim', F.P(...w[i], back), F.P(...o[i], e), F.P(...o[i + 1], e), F.P(...w[i + 1], back), stone);
    if (detail > 2) quad4(out, 'trim', F.P(...o[i], e), F.P(...o[i], d), F.P(...o[i + 1], d), F.P(...o[i + 1], e), stone);
  }
  flat(out, 'trim', F, u - half - frame - 0.25, u + half + frame + 0.25, low - 0.45, low, d + (detail > 2 ? 0.29 : 0.12), stone);
  if (detail < 3) return;
  quad4(out, 'trim', F.P(u - half - frame - 0.25, low, d + 0.29), F.P(u + half + frame + 0.25, low, d + 0.29), F.P(u + half + frame + 0.25, low, d - 0.05), F.P(u - half - frame - 0.25, low, d - 0.05), stone);
  flat(out, 'trim', F, u - 0.3, u + 0.3, spring + half - 0.1, spring + half + frame + 0.35, d + 0.24, stone);
  for (const k of [-0.34, 0.34]) flat(out, 'trim', F, u + k * half - 0.05, u + k * half + 0.05, low, spring + half * 0.9, d + 0.06, bar);
  for (let i = 1; i < 5; i++) {
    const y = low + ((spring - low) * i) / 4.3;
    flat(out, 'trim', F, u - half, u + half, y - 0.05, y + 0.05, d + 0.07, bar);
  }
}

/** A pedimented frame on the wall: plinth, two columns, entablature, gable; `fill` its opening. */
export function aedicule(out, F, u, half, [y0, y1, y2, y3], detail, { stone, cap, fill, open = 0.62 }) {
  if (detail < 2) {
    flat(out, 'glass', F, u - half * open, u + half * open, y1, y2 - 0.3, 0.06, fill);
    flat(out, 'trim', F, u - half - 0.2, u + half + 0.2, y2, y2 + 1, 0.3, stone);
    return;
  }
  const d = 0.55;
  fbox(out, 'trim', F, u - half - 0.3, u + half + 0.3, y0, y1, 0, detail > 2 ? 0.5 : 0.3, stone, { bottom: true });
  const o = [[u - half * open, y1], [u - half * open, y2 - 0.35], [u + half * open, y2 - 0.35], [u + half * open, y1]];
  pane(out, 'glass', F, o, 0.06, fill);
  for (const e of [-1, 1]) {
    if (detail > 2) {
      fbox(out, 'trim', F, u + e * (half - 0.32) - 0.3, u + e * (half - 0.32) + 0.3, y1, y2, 0, 0.42, stone);
      fbox(out, 'trim', F, u + e * (half - 0.32) - 0.42, u + e * (half - 0.32) + 0.42, y2 - 0.55, y2, 0, 0.54, cap, { bottom: true });
      flat(out, 'trim', F, u + e * half * open - e * 0.12 - 0.12, u + e * half * open - e * 0.12 + 0.12, y1, y2 - 0.35, 0.16, stone);
    } else flat(out, 'trim', F, u + e * (half - 0.32) - 0.32, u + e * (half - 0.32) + 0.32, y1, y2, 0.14, stone);
  }
  fbox(out, 'trim', F, u - half - 0.12, u + half + 0.12, y2, y2 + 0.8, 0, d, stone, { bottom: true });
  const t = y2 + 0.8;
  const lip = detail > 2 ? 0.75 : d,
    over = detail > 2 ? 0.35 : 0.12;
  tri(out, 'trim', F.P(u - half - (detail > 2 ? 0 : 0.12), t, d - (detail > 2 ? 0.15 : 0.01)), F.P(u + half + (detail > 2 ? 0 : 0.12), t, d - (detail > 2 ? 0.15 : 0.01)), F.P(u, y3 - (detail > 2 ? 0.25 : 0), d - (detail > 2 ? 0.15 : 0.01)), cap);
  for (const e of [-1, 1]) {
    const a = [u + e * (half + over), t],
      b = [u, y3];
    const r = detail > 2 ? 0.3 : 0;
    const q = (p, D, k = 0) => F.P(p[0], p[1] + k, D);
    if (detail > 2) {
      const s = e > 0 ? [q(a, 0.75, 0.3), q(b, 0.75), q(b, 0.75, -0.38), q(a, 0.75, 0)] : [q(a, 0.75, 0), q(b, 0.75, -0.38), q(b, 0.75), q(a, 0.75, 0.3)];
      quad4(out, 'trim', ...s, stone);
    }
    const c = e > 0 ? [q(a, lip, r), q(a, 0, r), q(b, 0), q(b, lip)] : [q(b, lip), q(b, 0), q(a, 0, r), q(a, lip, r)];
    quad4(out, 'trim', ...c, stone);
  }
}

/** A standing saint on a pedestal: robe, shoulders, head and an arm with its staff. */
export function statue(out, [x, y, z], h, detail, color, turn = 0) {
  if (detail < 2) return lathe(out, 'trim', [x, z], [[y, h * 0.2, h * 0.2], [y + h, 0, 0]], 3, color, { capBottom: false });
  const o = { rotation: turn + Math.PI / 4 };
  if (detail === 2) return lathe(out, 'trim', [x, z], [[y, h * 0.2, h * 0.16], [y + h * 0.78, h * 0.17, h * 0.12], [y + h, h * 0.05, h * 0.05]], 4, color, o);
  lathe(out, 'trim', [x, z], [[y, h * 0.17, h * 0.15], [y + h * 0.35, h * 0.12, h * 0.11], [y + h * 0.7, h * 0.17, h * 0.1], [y + h * 0.8, h * 0.13, h * 0.08], [y + h * 0.83, h * 0.05, h * 0.05]], 6, color, o);
  lathe(out, 'trim', [x, z], [[y + h * 0.83, h * 0.05, h * 0.05], [y + h * 0.88, h * 0.08, h * 0.08], [y + h * 0.95, h * 0.075, h * 0.075], [y + h, 0, 0]], 6, color);
  const c = Math.cos(turn),
    s = Math.sin(turn);
  beam(out, 'trim', [x + c * h * 0.15, y + h * 0.7, z - s * h * 0.15], [x + c * h * 0.26, y + h * 0.58, z - s * h * 0.26], h * 0.08, h * 0.08, color);
  beam(out, 'trim', [x - c * h * 0.14, y + h * 0.72, z + s * h * 0.14], [x - c * h * 0.24, y + h * 0.5, z + s * h * 0.24], h * 0.08, h * 0.08, color);
}

/** An urn or pinecone finial. */
export function urn(out, [x, z], y, h, r, detail, color, slot = 'trim') {
  if (detail < 2) return lathe(out, slot, [x, z], [[y, r, r], [y + h, 0, 0]], 3, color, { capBottom: false });
  lathe(out, slot, [x, z], detail === 2 ? [[y, r * 0.8, r * 0.8], [y + h * 0.55, r, r], [y + h, 0, 0]] : [[y, r * 0.7, r * 0.7], [y + h * 0.2, r * 0.45, r * 0.45], [y + h * 0.5, r, r], [y + h * 0.72, r * 0.75, r * 0.75], [y + h, 0, 0]], detail === 2 ? 4 : 6, color);
}
