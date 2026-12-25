/**
 * The buildings of a shrine precinct, drawn with a painter's box from halls.mjs: closed halls and open
 * stages under hip-and-gable roofs, sanctuaries under the long flowing roof of the nagare style, stone
 * lanterns, paper lanterns on posts and low rail fences. A recipe gives plans and heights.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { around, box, flat, flight, frame, irimoya, lathe, nagareSection, pick, post, quad, railing, sectionRoof, side, slab } from './wa.mjs';

/**
 * A closed timber hall. o: { at: [x, z], y, dir, hx, hz (over the eaves), X, Z (walls), F floor, T wall head, yE, yR,
 * gx, gable, kinds (front, +X side, back, -X side), bays: [n, m], stairs: [[u, half width]], below }
 */
export function hall(out, K, o, detail) {
  const f = frame(o.at[0], o.at[1], o.y ?? 0, o.dir ?? [0, 1]),
    { hx, hz, X, Z, F = 0.6, T, yE, yR, gx = hx - 1.6, gable = 0.62, lift = 0.35, below = 1.5, thick = 0.45, crest = [0.36, 0.42] } = o;
  if (detail === 0) return K.far(out, f, hx, hz, gx, -below, yE - 0.3, yR + 0.35, X, Z, o.far ?? K.farWall);
  K.base(out, f, X + 0.7, Z + 0.7, -below, F);
  const kinds = o.kinds ?? ['shutter', 'white', 'shutter', 'white'];
  K.walls(out, f, X, Z, F, T, yE + (thick < 0.2 ? 0 : 0.2), ...(o.bays ?? [Math.round(X / 1.2), Math.round(Z / 1.2)]), kinds, detail, { width: 0.26, ...o.wall });
  if (yE - T > 0.35) K.arms(out, f, X, Z, T, yE + 0.05, 0.5, detail, { step: 2.2 });
  for (const [u, half] of detail > 1 ? (o.stairs ?? []) : []) K.stairs(out, ...f.xz(u, Z + 0.7), o.y ?? 0, o.dir ?? [0, 1], half, F, 1.1, 4, detail);
  irimoya(out, K.roof, f, { hx, hz, yE, yR, gx, gable, sag: 0.3, lift: gable >= 1 ? lift * 0.4 : lift, verge: 0.4 }, detail, K.look([X + 0.1, Z + 0.1, thick < 0.2 ? thick : 0.35, T], { thick, rafters: 0.55, ...o.look }));
  if (detail > 1 || gable < 1) K.top(out, f, gable >= 1 ? hx - 0.1 : gx + 0.3, yR - 0.05, ...crest, detail, K.crest);
}

/**
 * An open stage on posts under a great roof: a raised floor with a veranda and its railing over a dark lattice, blinds
 * under a coloured valance below the beams, and white panels between the beams and the brackets, one row or two (`rows`).
 */
export function stage(out, K, o, detail) {
  const f = frame(o.at[0], o.at[1], o.y ?? 0, o.dir ?? [0, 1]),
    { hx, hz, X, Z, F = 0.95, T, yE, yR, gx = hx - 1.6, gable = 0.62, nx, nz, veranda = 1, foot = 0, below = 1.5, rows = 1, thick = 0.42 } = o,
    [PS, PC] = K.P.post,
    [WS, WC] = K.P.wall,
    [DS, DC] = K.P.dark,
    deck = o.floor ?? PC,
    top = yE - thick + 0.3;
  if (detail === 0) return K.far(out, f, hx, hz, gx, -below, yE - 0.3, yR + 0.35, X, Z, K.farWall);
  K.base(out, f, X + veranda + 0.3, Z + veranda + 0.3, -below, foot + 0.06);
  // Under the floor a dark lattice between short posts, close to the veranda's edge.
  const ex = X + veranda - 0.18,
    ez = Z + veranda - 0.18;
  box(out, DS, f, [-ex, foot, -ez], [ex, F - 0.2, ez], DC, { top: false });
  box(out, PS, f, [-X - veranda, F - 0.24, -Z - veranda], [X + veranda, F, Z + veranda], deck, { bottom: true });
  if (detail > 1) for (const S of around(f, ex, ez)) {
    const n = Math.round(S.length / 2.2);
    for (let i = 0; i <= n; i++) slab(out, PS, S, Math.max(0, (S.length * i) / n - 0.13), Math.min(S.length, (S.length * i) / n + 0.13), foot, F - 0.2, 0, 0.12, o.rail ?? PC, { top: false, bottom: false, ends: detail === 3 });
    if (detail === 3) for (let i = 1; i < n * 9; i++) if (i % 9) flat(out, 'paint', S, (S.length * i) / n / 9 - 0.035, (S.length * i) / n / 9 + 0.035, foot + 0.06, F - 0.24, 0.05, K.P.bars);
  }
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) if (detail > 1 ? i === 0 || i === nx || j === 0 || j === nz : (i === 0 || i === nx) && (j === 0 || j === nz)) post(out, PS, f, -X + (2 * X * i) / nx, -Z + (2 * Z * j) / nz, F - 0.05, T + 0.1, 0.18, detail === 3 ? 6 : 4, PC);
  // The white panels up to the brackets, the head beams, the ceiling and the blinds.
  box(out, WS, f, [-X, T, -Z], [X, yE + 0.2, Z], WC, { top: false });
  box(out, PS, f, [-X, T - 0.1, -Z], [X, T + 0.02, Z], DC, { bottom: true, top: false });
  around(f, X, Z).forEach((S, k) => {
    slab(out, PS, S, -0.15, S.length + 0.15, T - 0.1, T + 0.2, -0.14, 0.14, PC, { top: false });
    if (detail < 2) return flat(out, PS, S, 0, S.length, top - 0.12, top + 0.1, 0.06, PC);
    const n = k % 2 ? nz : nx;
    for (let i = 0; i <= n; i++) flat(out, PS, S, Math.max(-0.1, (S.length * i) / n - 0.14), Math.min(S.length + 0.1, (S.length * i) / n + 0.14), T + 0.15, top + 0.1, 0.1, PC);
    if (rows > 1) slab(out, PS, S, 0, S.length, (T + top) / 2 + 0.05, (T + top) / 2 + 0.17, 0, 0.07, PC, { ends: false });
    if (!o.blind) return;
    const B = side(f, [S.q(S.length, 0, 0)[0], S.q(S.length, 0, 0)[2]], [S.q(0, 0, 0)[0], S.q(0, 0, 0)[2]]);
    for (const W of [S, B]) {
      flat(out, 'paint', W, 0.1, S.length - 0.1, T - 0.6, T - 0.28, 0.02, o.blind);
      flat(out, 'paint', W, 0.1, S.length - 0.1, T - 0.29, T - 0.08, 0.03, o.valance ?? o.blind);
    }
  });
  K.arms(out, f, X, Z, top, yE + 0.05, 0.5, detail, { step: (2 * X) / nx, strut: false });
  // The railing along the veranda's edge, open for the steps at the two ends `open` names.
  const rx = X + veranda - 0.12,
    rz = Z + veranda - 0.12,
    g = o.gap ?? 1.1,
    c = { color: o.rail ?? PC, slot: PS, h: 0.5, gap: 1.9, caps: false };
  for (const s of [1, -1]) {
    if (detail < 2) railing(out, f, [[-s * rx, s * rz], [s * rx, s * rz]], F, 1, { ...c, h: 0.4 });
    else if (o.open === 'x') railing(out, f, [[-s * rx, s * g], [-s * rx, s * rz], [s * rx, s * rz], [s * rx, s * g]], F, detail, c);
    else if (o.open === 'z') railing(out, f, [[-s * g, s * rz], [-s * rx, s * rz], [-s * rx, -s * rz], [-s * g, -s * rz]], F, detail, c);
    else railing(out, f, [[-s * rx, -s * rz], [-s * rx, s * rz], [s * rx, s * rz]], F, detail, c);
  }
  irimoya(out, K.roof, f, { hx, hz, yE, yR, gx, gable, sag: 0.3, lift: 0.46, verge: 0.4 }, detail, K.look([X + 0.1, Z + 0.1, 0.35, T], { rafters: 0.5, thick, ...o.look }));
  K.top(out, f, gx + 0.3, yR - 0.05, ...(o.crest ?? [0.42, 0.44]), detail, K.crest);
}

/** How high the underside of a roof given by its section is at z. */
function under(sec, z, drop) {
  for (let i = 0; i + 1 < sec.length; i++) if (z <= sec[i + 1][0]) return sec[i][1] + ((sec[i + 1][1] - sec[i][1]) * (z - sec[i][0])) / (sec[i + 1][0] - sec[i][0]) - drop;
  return sec.at(-1)[1] - drop;
}

/**
 * A sanctuary in the nagare style, its ridge at z = 0 of its own frame: a closed body on a raised floor, the
 * roof running down over the steps in front onto two or more posts. o: { at, y, dir, hx, back, front (over the eaves),
 * X, z0, z1 (body), porch (z of the posts), F, T, yR, yB, yE, bays, posts, lift }
 */
export function sanctuary(out, K, o, detail) {
  const f = frame(o.at[0], o.at[1], o.y ?? 0, o.dir ?? [0, 1]),
    { hx, back, front, X, z0, z1, porch, F, T, yR, yB, yE, bays = 3, posts = 2, thick = 0.4, below = 1.4, board, plate = null } = o,
    [PS, PC] = K.P.post;
  if (detail === 0) {
    const g = frame(...f.xz(0, (front - back) / 2), o.y ?? 0, o.dir ?? [0, 1]);
    return K.far(out, g, hx, (front + back) / 2, hx, -below, yE - 0.2, yR + 0.3, X, (z1 - z0) / 2, o.far ?? PC);
  }
  const sec = nagareSection(-back, yB, 0, yR, front, yE, detail),
    rim = o.rim ?? thick * 2;
  sectionRoof(out, K.roof, f, sec, hx, detail, { color: K.P.roof[1], edge: K.P.roof[2], thick, under: [K.P.under[0], K.P.under[1]], board: [board?.[0] ?? PS, board?.[1] ?? PC], plate: detail > 1 ? plate : null, lift: o.lift ?? 0.1 });
  // The body and its floor on short posts; the wall runs up into the gables.
  K.base(out, f, X + rim * 0.9, Math.max(-z0, porch) + 0.4, -below, 0.1);
  box(out, PS, f, [-X, 0, z0], [X, F, z1], K.P.dark[1], { top: false });
  box(out, PS, f, [-X - rim, F - 0.16, z0 - rim * 0.3], [X + rim, F, z1 + rim], o.floor ?? PC, { bottom: true });
  const wall = o.body ?? K.P.wall;
  box(out, wall[0], f, [-X, F - 0.02, z0], [X, T, z1], wall[1], { top: false });
  const c = frame(...f.xz(0, (z0 + z1) / 2), o.y ?? 0, o.dir ?? [0, 1]);
  around(c, X, (z1 - z0) / 2).forEach((S, k) => K.run(out, S, 0, S.length, k % 2 ? 2 : bays, F, T, detail, k === 0 ? (o.doors ?? 'door') : 'plain', { width: o.post ?? 0.22, sill: detail > 2 }));
  for (const e of [-1, 1]) {
    const zs = [z0, ...sec.map((p) => p[0]).filter((v) => v > z0 + 0.1 && v < z1 - 0.1), z1];
    for (let i = 0; i + 1 < zs.length; i++) {
      const top = (z) => Math.max(T - 0.05, under(sec, z, thick * 0.9) + (o.lift ?? 0.1) * 0.3);
      const q = [[e * (X - 0.02), T - 0.1, zs[i + 1]], [e * (X - 0.02), T - 0.1, zs[i]], [e * (X - 0.02), top(zs[i]), zs[i]], [e * (X - 0.02), top(zs[i + 1]), zs[i + 1]]];
      if (e < 0) q.reverse();
      quad(out, wall[0], f, ...q, wall[1]);
    }
  }
  for (const [z, s] of [[z1, 1], [z0, -1]]) {
    // The strip of wall between its head and the roof, front and back.
    const h = under(sec, z, thick * 0.9);
    if (h > T) flat(out, wall[0], side(f, [-s * X, z], [s * X, z]), 0, 2 * X, T - 0.05, h, 0, wall[1]);
  }
  const n = pick(detail, 0, 4, 4, 4),
    py = under(sec, porch, thick);
  for (let i = 0; i < posts; i++) post(out, PS, f, -X + (2 * X * i) / (posts - 1), porch, 0.05, py + 0.05, (o.post ?? 0.22) * 0.7, n, PC);
  if (detail > 1) {
    slab(out, PS, side(f, [-X - 0.3, porch], [X + 0.3, porch]), 0, 2 * X + 0.6, py - 0.45, py - 0.2, -0.1, 0.1, PC);
    flight(out, PS, f, o.steps ?? X * 0.6, z1 + rim, F, porch + 0.15, 0.1, Math.max(2, Math.round(F / 0.22)), detail, o.floor ?? PC, { side: PC, wall: 0 });
    if (o.rail !== false) for (const s of [-1, 1]) railing(out, f, [[s * (X + rim - 0.06), z0], [s * (X + rim - 0.06), z1 + rim - 0.06], [s * (o.steps ?? X * 0.6), z1 + rim - 0.06]], F, detail, { color: o.railColor ?? PC, slot: PS, h: o.railH ?? 0.6, gap: 1.6, caps: false });
  }
  K.top(out, f, hx - 0.15, yR - 0.06, o.crestH ?? 0.5, o.crestW ?? 0.45, detail, K.crest);
}

/** A stone lantern: a tall square shaft, a fire box and a wide roof. */
export function stoneLantern(out, slot, [x, z], y, h, color, detail) {
  const R = Math.PI / 4,
    k = h / 2.4,
    n = 4;
  if (detail < 2) return lathe(out, slot, [x, z], [[y - 0.6, 0.35 * k, 0.35 * k], [y + 1.7 * k, 0.3 * k, 0.3 * k], [y + 1.75 * k, 0.6 * k, 0.6 * k], [y + h, 0, 0]], n, color, { rotation: R });
  lathe(out, slot, [x, z], [[y - 0.6, 0.62 * k, 0.62 * k], [y + 0.28 * k, 0.62 * k, 0.62 * k], [y + 0.3 * k, 0.45 * k, 0.45 * k], [y + 0.5 * k, 0.4 * k, 0.4 * k], [y + 0.52 * k, 0.25 * k, 0.25 * k], [y + 1.4 * k, 0.21 * k, 0.21 * k], [y + 1.52 * k, 0.45 * k, 0.45 * k], [y + 1.62 * k, 0.45 * k, 0.45 * k], [y + 1.63 * k, 0.26 * k, 0.26 * k], [y + 1.95 * k, 0.26 * k, 0.26 * k]], n, color, { rotation: R });
  lathe(out, slot, [x, z], [[y + 1.93 * k, 0.24 * k, 0.24 * k], [y + 1.92 * k, 0.64 * k, 0.64 * k], [y + 2 * k, 0.64 * k, 0.64 * k], [y + 2.2 * k, 0.16 * k, 0.16 * k], [y + 2.3 * k, 0.13 * k, 0.13 * k], [y + h, 0, 0]], n, color, { rotation: R });
}
/** A white paper lantern on a post, under a small roof of boards. */
export function paperLantern(out, [x, z], y, h, [wood, white], detail) {
  const n = detail === 3 ? 10 : 6,
    R = Math.PI / 4;
  lathe(out, 'paint', [x, z], [[y - 0.4, 0.07, 0.07], [y + h - 1.05, 0.07, 0.07]], 4, wood, { rotation: R });
  lathe(out, 'paint', [x, z], [[y + h - 1.05, 0.2, 0.2], [y + h - 0.9, 0.28, 0.28], [y + h - 0.4, 0.28, 0.28], [y + h - 0.28, 0.2, 0.2]], n, white);
  lathe(out, 'paint', [x, z], [[y + h - 0.28, 0.5, 0.5], [y + h - 0.22, 0.5, 0.5], [y + h, 0.05, 0.05]], 4, wood, { rotation: R });
}
/** A low fence of thick rails between square posts, along a line of points. */
export function railFence(out, f, pts, y, h, rails, color, detail, { gap = 2, w = 0.12 } = {}) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const S = side(f, pts[i], pts[i + 1]),
      n = Math.max(1, Math.round(S.length / gap));
    for (const v of detail < 2 ? [rails[0]] : rails) slab(out, 'paint', S, 0, S.length, y + v * h - 0.09, y + v * h + 0.09, -0.04, 0.04, color, { ends: false });
    for (let j = 0; j <= n; j++) if (detail > 1 || j % 2 === 0) slab(out, 'paint', S, (S.length * j) / n - w / 2, (S.length * j) / n + w / 2, y - 0.4, y + h, -w / 2, w / 2, color, { bottom: false });
  }
}
/** Upright pickets with dark tips on two rails. */
export function pickets(out, f, a, b, y, h, color, tip, detail) {
  const S = side(f, a, b),
    n = Math.max(2, Math.round(S.length / (detail === 3 ? 0.34 : 0.7)));
  if (detail < 2) return slab(out, 'paint', S, 0, S.length, y, y + h, -0.05, 0.05, color);
  for (const v of [0.25, 0.75]) slab(out, 'paint', S, 0, S.length, y + h * v - 0.05, y + h * v + 0.05, -0.06, 0.02, color, { ends: false });
  for (let i = 0; i < n; i++) {
    const u = (S.length * (i + 0.5)) / n,
      r = detail === 3 ? 0.08 : 0.22;
    slab(out, 'paint', S, u - r, u + r, y, y + h, 0, 0.06, color, { top: false, bottom: false });
    slab(out, 'paint', S, u - r, u + r, y + h, y + h + 0.13, 0, 0.06, tip, { bottom: false });
  }
}
