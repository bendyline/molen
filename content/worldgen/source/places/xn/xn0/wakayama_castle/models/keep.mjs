/**
 * Parts of a Japanese castle keep that a recipe puts together: battered stone bases, storeys with
 * openings and boarded skirts, hollow tiled roofs with corner lift, hip-and-gable tops, triangular and
 * wave-shaped gables, shuttered and bell-shaped windows, balconies, plastered curtain walls and shachi.
 *
 * Frames: `frame(x, z, y, turns, yaw)` is a place whose front looks to +Z, +X, -Z or -X (turns 0 to 3), turned
 * further by `yaw` radians from +X toward +Z. A side
 * `sideOf(f, k)` (0 front, 1 right, 2 back, 3 left) has P(u, y, d): u to the viewer's right from the
 * middle, y up, d out from the middle of the building. Rectangles are half sizes [x, z] or
 * [x0, x1, z0, z1]. Levels as in every recipe: 0 skyline, 1 district, 2 street, 3 closeup.
 *
 * A style object carries colours and the names of the surfaces; `style()` fills in the usual ones.
 */
import { fan, fbox, lathe, quad4 as plane, rgb, tri as corner } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export { fan, fbox, lathe, rgb };

const doubled = (a, b, c) => {
  const [p, q] = [b.map((v, i) => v - a[i]), c.map((v, i) => v - a[i])];
  return [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
};
/** A triangle, unless its corners fall together. */
export function tri(out, slot, a, b, c, color) {
  if (Math.hypot(...doubled(a, b, c)) > 2e-4) corner(out, slot, a, b, c, color);
}
/** A four-sided face; a twisted one is drawn as two triangles, a pinched one as what is left of it. */
export function quad4(out, slot, a, b, c, d, color) {
  const [m, n] = [doubled(a, b, c), doubled(a, c, d)],
    [s, t] = [Math.hypot(...m), Math.hypot(...n)];
  if (s > 2e-4 && t > 2e-4 && (m[0] * n[0] + m[1] * n[1] + m[2] * n[2]) / (s * t) > 0.99995) return plane(out, slot, a, b, c, d, color);
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
}

export const pick = (detail, ...values) => values[detail];
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const tint = (color, k) => color.map((v) => Math.min(1, v * k));
/** A repeatable value between 0 and 1 for stone sizes and tones: the same on every machine. */
export function grain(a, b = 0, c = 0) {
  let h = Math.imul(a + 17, 374761393) ^ Math.imul(b + 31, 668265263) ^ Math.imul(c + 7, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const TILE = rgb('62666a'),
  RIB = rgb('8c9092');
export const style = (over = {}) => {
  const s = {
    tileSlot: 'tile',
    rowSlot: over.rowSlot ?? over.tileSlot ?? 'tile', // the rows of round tiles, which need no backs
    tile: TILE,
    rib: RIB,
    ridge: rgb('54585b'),
    ridgeTop: rgb('74787a'),
    edge: rgb('45494c'),
    dot: rgb('8f9395'),
    fascia: ['plaster', rgb('f0eee6')],
    soffit: ['plaster', rgb('dedbd0')],
    rafter: ['plaster', rgb('f0eee6')],
    board: ['plaster', rgb('f2f0e8')],
    boardUnder: ['plaster', rgb('d9d6cb')],
    face: ['plaster', rgb('ecebe3')],
    pendant: ['plaster', rgb('f4f2ea')],
    wall: ['plaster', rgb('f0eee6')],
    boards: ['boards', rgb('34302c')],
    batten: ['boards', rgb('403b36')],
    dark: ['paint', rgb('1c1b1a')],
    bar: ['plaster', rgb('e6e3d9')],
    wood: ['wood', rgb('6a5d50')],
    fish: ['paint', rgb('6b706f')],
    pitch: 0.52,
    ...over,
  };
  s.mean ??= mix(s.tile, s.rib, 0.42);
  return s;
};

// ---------------------------------------------------------------------------------- frames

const OUT = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
];
export function frame(x = 0, z = 0, y = 0, turns = 0, yaw = 0) {
  const [c, s] = [Math.cos(yaw), Math.sin(yaw)],
    [m, n] = OUT[turns & 3],
    Z = yaw ? [c * m - s * n, s * m + c * n] : [m, n],
    X = [Z[1], -Z[0]];
  return { p: (a, h, b) => [x + X[0] * a + Z[0] * b, y + h, z + X[1] * a + Z[1] * b], turns };
}
export function sideOf(f, k) {
  const n = OUT[k & 3],
    a = [n[1], -n[0]];
  return { P: (u, y, d = 0) => f.p(a[0] * u + n[0] * d, y, a[1] * u + n[1] * d), k };
}
export const shift = (F, du, dd = 0, dy = 0) => ({ P: (u, y, d = 0) => F.P(u + du, y + dy, d + dd), k: F.k });
/** Where a rectangle meets side k: [u from, u to, distance]. */
export function span(r, k) {
  const [x0, x1, z0, z1] = r.length === 2 ? [-r[0], r[0], -r[1], r[1]] : r;
  return [
    [x0, x1, z1],
    [-z1, -z0, x1],
    [-x1, -x0, -z0],
    [z0, z1, -x0],
  ][k];
}
export const grow = (r, m) => (r.length === 2 ? [r[0] + m, r[1] + m] : [r[0] - m, r[1] + m, r[2] - m, r[3] + m]);
export const face = (out, [slot, color], F, u0, u1, y0, y1, d) => quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
export const boxOn = (out, [slot, color], F, u0, u1, y0, y1, d0, d1, bottom = false) => fbox(out, slot, F, u0, u1, y0, y1, d0, d1, color, { bottom });
export function box(out, [slot, color], f, [x0, y0, z0], [x1, y1, z1], bottom = false) {
  fbox(out, slot, sideOf(f, 0), x0, x1, y0, y1, z0, z1, color, { bottom });
}

/** A bar with a square section along points of the model, closed at both ends: ridges, hips, rails. */
export function bar(out, slot, pts, w, h, color, drop = 0.1) {
  const rings = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)],
      b = pts[Math.min(pts.length - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1,
      n = [((b[2] - a[2]) / l) * (w / 2), (-(b[0] - a[0]) / l) * (w / 2)];
    return [
      [p[0] - n[0], p[1] - drop, p[2] - n[1]],
      [p[0] + n[0], p[1] - drop, p[2] + n[1]],
      [p[0] + n[0], p[1] + h, p[2] + n[1]],
      [p[0] - n[0], p[1] + h, p[2] - n[1]],
    ];
  });
  for (let i = 0; i + 1 < rings.length; i++) {
    const [a, b] = [rings[i], rings[i + 1]];
    for (const [m, n] of [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
    ])
      quad4(out, slot, a[n], b[n], b[m], a[m], color);
  }
  quad4(out, slot, ...rings[0].slice().reverse(), color);
  quad4(out, slot, ...rings.at(-1), color);
}

// ---------------------------------------------------------------------------------- tiled slopes

/** How far a hollow roof has risen at s: 0 at the eaves, 1 at the ridge; flat first, then steeper. */
export const rise = (s, sag = 0.3) => (1 - sag) * s + sag * s * s;

/** One trapezoid side of a roof as a surface: `at(a, t)` with a along (0 to 1) and t up (0 to 1). */
function slope(F, r) {
  const [a0, a1, da] = span(r.eave, F.k),
    [b0, b1, db] = span(r.top, F.k),
    left = (t) => a0 + (b0 - a0) * t,
    right = (t) => a1 + (b1 - a1) * t,
    prof = r.prof ?? ((t) => rise(t, r.sag ?? 0.3)),
    lift = r.lift ?? 0.4;
  // Where the roof runs on into a building (`open` names that side) its corner does not turn up.
  const level = r.open === undefined ? 0 : r.open === (F.k + 1) % 4 ? 1 : r.open === (F.k + 3) % 4 ? -1 : 0;
  const turn = (a) => (level * (2 * a - 1) > 0 ? 0 : lift * Math.pow(Math.abs(2 * a - 1), 5));
  // A wave in the eaves (noki-karahafu): its crest runs level into the slope behind it.
  const w = r.waves?.[F.k],
    wave = (u) => (w ? w.rise * Math.pow((Math.cos(Math.PI * Math.min(1, Math.abs((u - (w.u ?? 0)) / w.half))) + 1) / 2, 0.85) : 0);
  const curl = (a) => turn(a) + wave(a0 + (a1 - a0) * a);
  const high = (a, t) => {
    const y = r.yE + (r.yT - r.yE) * prof(t) + turn(a) * Math.pow(1 - t, 1.5),
      h = w ? wave(left(t) + (right(t) - left(t)) * a) : 0;
    return h ? Math.max(y, r.yE + h) : y;
  };
  return {
    a0,
    a1,
    da,
    run: Math.max(0.1, da - db),
    curl,
    wave,
    at: (a, t, h = 0) => F.P(left(t) + (right(t) - left(t)) * a, high(a, t) + h, da + (db - da) * t),
    on: (u, t, h = 0) => F.P(u, high(Math.min(1, Math.max(0, (u - left(t)) / (right(t) - left(t) || 1))), t) + h, da + (db - da) * t),
    reach: (u) => (u < b0 && b0 > a0 ? (u - a0) / (b0 - a0) : u > b1 && b1 < a1 ? (a1 - u) / (a1 - b1) : 1),
  };
}
const stepsAlong = (n) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const s = (2 * i) / n - 1;
    return (Math.sign(s) * Math.pow(Math.abs(s), 0.7) + 1) / 2;
  });

/** The steps along an eave with a wave in it: close together where it swings. */
function stepsWith(A, S, w, m) {
  const at = (u) => (u - S.a0) / (S.a1 - S.a0),
    [p, q] = [at((w.u ?? 0) - w.half), at((w.u ?? 0) + w.half)];
  return [...A.filter((a) => a < p - 0.01 || a > q + 0.01), ...Array.from({ length: m + 1 }, (_, i) => p + ((q - p) * i) / m)].sort((a, b) => a - b);
}

/** One rounded row of cover tiles along points of a surface: `at(w, i)` is the point i, w to the side; `shut` closes its foot. */
function tileRow(out, slot, at, n, w, h, color, shut = false) {
  if (shut) {
    const [a, b, c, up] = [at(-w, 0, 0), at(0, 0, h), at(w, 0, 0), at(0, 1, h)],
      e = [0, 1, 2].map((i) => c[i] - a[i]),
      g = [0, 1, 2].map((i) => b[i] - a[i]),
      n0 = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]];
    // Its foot looks down the slope, away from the next point.
    const away = [0, 1, 2].reduce((m, i) => m + n0[i] * (b[i] - up[i]), 0) > 0;
    tri(out, slot, ...(away ? [a, c, b] : [c, a, b]), color);
  }
  for (let i = 0; i < n; i++) {
    const [a, b, c, d, e, g] = [at(-w, i, 0), at(0, i, h), at(w, i, 0), at(-w, i + 1, 0), at(0, i + 1, h), at(w, i + 1, 0)];
    quad4(out, slot, a, b, e, d, color);
    quad4(out, slot, b, c, g, e, color);
  }
}

/** The round tile that closes a row at the eaves: `at(k, h)` with k to the side (-1 to 1) and h up. */
function dot(out, st, at) {
  quad4(out, st.rowSlot, at(-1, -0.13), at(1, -0.13), at(0.62, 0.1), at(-0.62, 0.1), st.dot);
}

/**
 * A roof running round a storey: from the eaves rectangle up to the walls of the storey above (or to the
 * foot of a gable). `wall` is the storey below, where the boarded or plastered eaves end. `cuts` and `rows` ({ 3: n })
 * set how finely a level's surface is divided along the eaves and up the slope.
 */
export function skirt(out, f, r, detail, st) {
  const edge = r.edge ?? 0.24,
    band = r.band ?? 0.2;
  const roof = detail ? r : { ...r, lift: 0, waves: undefined };
  for (const k of r.sides ?? [0, 1, 2, 3]) {
    const F = sideOf(f, k),
      S = slope(F, roof),
      w = roof.waves?.[F.k],
      C0 = r.cuts?.[detail] ?? pick(detail, 1, 5, 6, 12),
      A = !detail ? [0, 1] : w ? stepsWith(stepsAlong(C0), S, w, pick(detail, 1, 4, 8, 16)) : stepsAlong(C0),
      C = A.length - 1,
      R = (r.rows?.[detail] ?? pick(detail, 1, 1, 2, 3)) + (w ? pick(detail, 0, 1, 2, 4) : 0),
      [w0, w1, dw] = span(r.wall, k),
      over = S.da - dw,
      yIn = r.yE - edge - band + over * (r.under ?? 0.28);
    for (let i = 0; i < C; i++)
      for (let j = 0; j < R; j++) quad4(out, st.tileSlot, S.at(A[i], j / R), S.at(A[i + 1], j / R), S.at(A[i + 1], (j + 1) / R), S.at(A[i], (j + 1) / R), detail === 3 ? st.tile : st.mean);
    // The tiles' edge, the eaves board and the ceiling of the eaves.
    const rim = (a, inset, dy) => {
      const u = S.a0 + (S.a1 - S.a0) * a;
      return F.P(Math.min(S.a1 - inset, Math.max(S.a0 + inset, u)), r.yE + (detail ? S.curl(a) : 0) + dy, S.da - inset);
    };
    const inner = (a) => F.P(Math.min(w1, Math.max(w0, S.a0 + (S.a1 - S.a0) * a)), yIn, dw);
    const back = detail > 1 ? 0.1 : 0,
      deep = (a) => (w ? -edge - band * (1 + (1.4 * S.wave(S.a0 + (S.a1 - S.a0) * a)) / w.rise) : -edge - band); // the board is thicker under a wave
    for (let i = 0; i < C; i++) {
      const [a, b] = [A[i], A[i + 1]];
      if (detail) quad4(out, st.tileSlot, rim(a, 0, -edge), rim(b, 0, -edge), rim(b, 0, 0), rim(a, 0, 0), st.edge);
      if (back) quad4(out, st.tileSlot, rim(a, back, -edge), rim(b, back, -edge), rim(b, 0, -edge), rim(a, 0, -edge), st.edge);
      quad4(out, st.fascia[0], rim(a, back, deep(a)), rim(b, back, deep(b)), rim(b, back, detail ? -edge : 0), rim(a, back, detail ? -edge : 0), detail ? st.fascia[1] : mix(st.fascia[1], st.edge, 0.5));
      quad4(out, st.soffit[0], inner(a), inner(b), rim(b, back, deep(b)), rim(a, back, deep(a)), st.soffit[1]);
    }
    if (detail < 2) continue;
    // Rows of round tiles, straight up from the eaves until they meet the hip.
    const gap = pick(detail, 0, 0, r.gap2 ?? 1.05, r.gap ?? 0.46),
      n = Math.max(2, Math.round((S.a1 - S.a0) / gap));
    for (let i = 0; i < n; i++) {
      const u = S.a0 + ((i + 0.5) / n) * (S.a1 - S.a0),
        end = Math.min(1, S.reach(u) - 0.02);
      if (end < 0.1) continue;
      if (detail === 2) {
        for (let j = 0; j < R; j++) {
          const [t0, t1] = [(end * j) / R, (end * (j + 1)) / R];
          quad4(out, st.rowSlot, S.on(u - 0.2, t0, 0.05), S.on(u + 0.2, t0, 0.05), S.on(u + 0.2, t1, 0.05), S.on(u - 0.2, t1, 0.05), st.rib);
        }
        continue;
      }
      const m = Math.max(1, Math.ceil(end * R - 0.2)),
        low = -0.027 / S.run; // out to the round tile that closes it
      tileRow(out, st.rowSlot, (w, j, h) => S.on(u + w, j ? (end * j) / m : low, h), m, gap * 0.24, 0.1, st.rib);
      const c = S.on(u, 0, 0);
      const F0 = (du, dy) => { const p = F.P(u + du, 0, S.da + 0.03); return [p[0], c[1] + dy, p[2]]; };
      dot(out, st, (k, h) => F0(k * 0.115, h));
    }
    // Rafters under the eaves.
    const step = pick(detail, 0, 0, 1.3, r.rafters ?? 0.5),
      wide = pick(detail, 0, 0, 0.18, 0.09),
      count = Math.round((S.a1 - S.a0) / step);
    if (r.rafters !== 0 && over > 0.5)
      for (let i = 0; i < count; i++) {
        const u = S.a0 + ((i + 0.5) / count) * (S.a1 - S.a0),
          a = (u - S.a0) / (S.a1 - S.a0),
          t = u < w0 ? (u - S.a0) / (w0 - S.a0) : u > w1 ? (S.a1 - u) / (S.a1 - w1) : 1;
        if (t < 0.3) continue;
        const y0 = r.yE + S.curl(a) + deep(a),
          d0 = S.da - back - 0.06,
          y1 = y0 + (yIn - y0) * t,
          d1 = d0 + (dw - d0) * t,
          h = 0.15;
        const q = (du, y, d) => F.P(u + du, y, d);
        quad4(out, st.rafter[0], q(-wide, y1 - h, d1), q(wide, y1 - h, d1), q(wide, y0 - h, d0), q(-wide, y0 - h, d0), st.rafter[1]);
        quad4(out, st.rafter[0], q(-wide, y0 - h, d0), q(wide, y0 - h, d0), q(wide, y0, d0), q(-wide, y0, d0), st.rafter[1]);
        if (detail < 3) continue;
        quad4(out, st.rafter[0], q(wide, y0 - h, d0), q(wide, y1 - h, d1), q(wide, y1, d1), q(wide, y0, d0), st.rafter[1]);
        quad4(out, st.rafter[0], q(-wide, y1 - h, d1), q(-wide, y0 - h, d0), q(-wide, y0, d0), q(-wide, y1, d1), st.rafter[1]);
      }
    if (w) {
      // The ridge over the wave, back to where its crest meets the slope, and its hanging board.
      const u = w.u ?? 0;
      let t = 0.9;
      while (t > 0.1 && r.yE + (r.yT - r.yE) * (r.prof ?? ((v) => rise(v, r.sag ?? 0.3)))(t) > r.yE + w.rise) t -= 0.03;
      const end = S.on(u, t, 0),
        tip = S.on(u, 0, 0),
        [o, e] = [F.P(0, 0, 0), F.P(0, 0, 1)];
      bar(out, st.tileSlot, [end, tip], 0.32, 0.24, st.ridge, 0.15);
      ogre(out, [tip[0], tip[1] + 0.05, tip[2]], [e[0] - o[0], e[2] - o[2]], 0.5, st);
      const g = Math.min(1.2, w.half * 0.3),
        y = r.yE + w.rise - edge - band * 2.2,
        P = [[-1.2, 0.02], [-0.75, -0.3], [-0.38, -0.2], [0, -0.5], [0.38, -0.2], [0.75, -0.3], [1.2, 0.02]].map(([a, b]) => [u + a * g, y + b * g]);
      const top = (a) => r.yE + S.wave(a) - edge - 0.05;
      for (let i = 0; i + 1 < P.length; i++) quad4(out, st.pendant[0], F.P(P[i][0], P[i][1], S.da - 0.07), F.P(P[i + 1][0], P[i + 1][1], S.da - 0.07), F.P(P[i + 1][0], top(P[i + 1][0]), S.da - 0.07), F.P(P[i][0], top(P[i][0]), S.da - 0.07), st.pendant[1]);
    }
    // The hip to the next side.
    if (r.sides && !r.sides.includes((k + 1) % 4)) continue;
    const m = pick(detail, 0, 0, 2, 4);
    bar(out, st.tileSlot, Array.from({ length: m + 1 }, (_, j) => S.at(1, 0.03 + (0.97 * j) / m, 0.02)), 0.34, 0.24, st.ridge);
    if (detail === 3) {
      bar(out, st.tileSlot, Array.from({ length: m + 1 }, (_, j) => S.at(1, 0.03 + (0.97 * j) / m, 0.25)), 0.18, 0.09, st.ridgeTop, 0.02);
      const [p, q] = [S.at(1, 0.02), S.at(1, 0.12)];
      ogre(out, p, [p[0] - q[0], p[2] - q[2]], 0.5, st);
    }
  }
}

/**
 * A lean-to roof against a wall: from the eave at u0..u1, d0, yE up to d1, yT. `wall` is the plane under it
 * where the ceiling of the eaves ends; `tilt` draws in its upper corners.
 */
export function pent(out, F, { u0, u1, yE, yT, d0, d1, wall = d1, edge = 0.16, band = 0.16, tilt = 0, sag = 0, rafters = 0.5, gap = 0.46 }, detail, st) {
  const R = detail === 3 && sag ? 3 : 1,
    P = (u, t, h = 0) => F.P(u, yE + (yT - yE) * rise(t, sag) + h, d0 + (d1 - d0) * t),
    [L, M] = [(t) => u0 + tilt * t, (t) => u1 - tilt * t],
    y1 = yE - edge - band;
  for (let j = 0; j < R; j++) quad4(out, st.tileSlot, P(L(j / R), j / R), P(M(j / R), j / R), P(M((j + 1) / R), (j + 1) / R), P(L((j + 1) / R), (j + 1) / R), detail === 3 ? st.tile : st.mean);
  if (!detail) return void face(out, [st.fascia[0], mix(st.fascia[1], st.edge, 0.5)], F, u0, u1, y1, yE, d0);
  face(out, [st.tileSlot, st.edge], F, u0, u1, yE - edge, yE, d0);
  face(out, st.fascia, F, u0 + 0.05, u1 - 0.05, y1, yE - edge, d0 - 0.08);
  quad4(out, st.soffit[0], F.P(u0 + 0.05, y1, wall), F.P(u1 - 0.05, y1, wall), F.P(u1 - 0.05, y1, d0 - 0.08), F.P(u0 + 0.05, y1, d0 - 0.08), st.soffit[1]);
  // Its two ends.
  for (const s of [0, 1]) {
    const [u, v] = s ? [u1, M(1)] : [u0, L(1)],
      p = [F.P(u, y1, d0 - 0.08), F.P(u, y1, d1), F.P(v, yT, d1), F.P(u, yE, d0)];
    quad4(out, st.fascia[0], ...(s ? p : p.reverse()), st.fascia[1]);
    if (detail > 1) bar(out, st.tileSlot, [P(v, 1, 0.02), P(u, 0, 0.02)], 0.26, 0.16, st.ridge, 0.12);
  }
  if (detail < 2) return;
  const n = Math.max(2, Math.round((u1 - u0) / (detail === 3 ? gap : gap * 2.3)));
  for (let i = 0; i < n; i++) {
    const u = u0 + ((i + 0.5) / n) * (u1 - u0),
      v = Math.min(M(1), Math.max(L(1), u));
    if (detail === 2) { quad4(out, st.rowSlot, P(u - 0.2, 0, 0.05), P(u + 0.2, 0, 0.05), P(v + 0.2, 1, 0.05), P(v - 0.2, 1, 0.05), st.rib); continue; }
    tileRow(out, st.rowSlot, (w, j, h) => P(u + (v - u) * (j / R) + w, j ? j / R : -0.027 / Math.max(0.1, d0 - d1), h), R, 0.11, 0.1, st.rib);
    dot(out, st, (k, h) => F.P(u + k * 0.115, yE + h, d0 + 0.03));
  }
  if (detail === 3 && rafters && d0 - wall > 0.35) {
    const m = Math.round((u1 - u0) / rafters);
    for (let i = 0; i < m; i++) { const u = u0 + ((i + 0.5) / m) * (u1 - u0); boxOn(out, st.rafter, F, u - 0.08, u + 0.08, y1 - 0.13, y1, wall, d0 - 0.14, true); }
  }
  boxOn(out, [st.tileSlot, st.ridge], F, L(1), M(1), yT - 0.05, yT + 0.16, d1, d1 + 0.16);
}

/** The ornamental tile that closes a ridge: a slab with a horn, looking along `dir`. */
export function ogre(out, p, dir, size, st) {
  const l = Math.hypot(...dir) || 1,
    n = [dir[0] / l, dir[1] / l],
    q = (u, y, d) => [p[0] + (n[1] * u + n[0] * d) * size, p[1] + y * size, p[2] + (-n[0] * u + n[1] * d) * size];
  const outline = [
    [-0.56, -0.3],
    [0.56, -0.3],
    [0.46, 0.3],
    [0.12, 0.62],
    [-0.12, 0.62],
    [-0.46, 0.3],
  ];
  fan(out, st.tileSlot, outline.map(([u, y]) => q(u, y, 0.14)), st.ridgeTop);
  fan(out, st.tileSlot, outline.map(([u, y]) => q(u, y, -0.14)).reverse(), st.ridge);
  outline.forEach((a, i) => {
    const b = outline[(i + 1) % outline.length];
    quad4(out, st.tileSlot, q(a[0], a[1], -0.14), q(b[0], b[1], -0.14), q(b[0], b[1], 0.14), q(a[0], a[1], 0.14), st.ridge);
  });
  // The round tile that sticks up over it.
  if (size > 0.38) bar(out, st.tileSlot, [q(0, 0.52, -0.3), q(0, 0.86, 0.42)], 0.2 * size, 0.2 * size, st.ridgeTop, 0.02);
}

/** A shachi, the tiger-headed fish on a ridge: head down, tail up, its back to the gable. */
export function shachi(out, p, dir, size, detail, [slot, color]) {
  const l = Math.hypot(...dir) || 1,
    n = [dir[0] / l, dir[1] / l],
    q = (a, y) => [p[0] + n[0] * a * size, p[1] + y * size, p[2] + n[1] * a * size];
  const spine = [
    [-0.04, -0.1, 0.44],
    [0.02, 0.26, 0.5],
    [0.22, 0.56, 0.38],
    [0.3, 0.84, 0.24],
    [0.18, 1.04, 0.14],
  ];
  const across = [-n[1], n[0]];
  const ring = ([a, y, w], j) => {
    const [u, v] = [spine[Math.max(0, j - 1)], spine[Math.min(spine.length - 1, j + 1)]],
      s = Math.hypot(v[0] - u[0], v[1] - u[1]),
      m = [-(v[1] - u[1]) / s, (v[0] - u[0]) / s];
    return [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([i, k]) => {
      const c = q(a + (m[0] * k * w) / 2, y + (m[1] * k * w) / 2);
      return [c[0] + across[0] * i * w * 0.4 * size, c[1], c[2] + across[1] * i * w * 0.4 * size];
    });
  };
  const rings = detail > 1 ? spine.map(ring) : [ring(spine[0], 0), ring(spine[3], 3)];
  for (let j = 0; j + 1 < rings.length; j++)
    for (let i = 0; i < 4; i++) {
      const k = (i + 1) % 4;
      quad4(out, slot, rings[j][k], rings[j][i], rings[j + 1][i], rings[j + 1][k], color);
    }
  quad4(out, slot, ...rings[0], color);
  quad4(out, slot, ...rings.at(-1).slice().reverse(), color);
  if (detail < 2) return;
  // Tail and fins: thin plates in the plane of the ridge.
  const plate = (pts) => {
    const a = pts.map(([u, y]) => q(u, y)).reverse(),
      o = 0.045 * size,
      s = (v, e) => [v[0] + across[0] * o * e, v[1], v[2] + across[1] * o * e];
    fan(out, slot, a.map((v) => s(v, 1)), color);
    fan(out, slot, a.map((v) => s(v, -1)).reverse(), color);
    a.forEach((v, i) => {
      const w = a[(i + 1) % a.length];
      quad4(out, slot, s(v, 1), s(v, -1), s(w, -1), s(w, 1), color);
    });
  };
  plate([[0.24, 0.92], [0.1, 0.96], [-0.2, 1.3], [0.02, 1.34]]);
  plate([[0.26, 0.96], [0.14, 0.98], [0.08, 1.42], [0.34, 1.34]]);
  plate([[0.3, 0.9], [0.2, 0.96], [0.42, 1.28], [0.6, 1.1]]);
  if (detail === 3) plate([[0.05, 0.3], [-0.1, 0.25], [-0.36, 0.56], [-0.04, 0.62]]);
}

// ---------------------------------------------------------------------------------- gables

/**
 * The front of a gabled roof: hollow slopes falling to both sides of a ridge that runs out along the side's
 * normal, bargeboards, the gable wall with its pendant. g: u middle, half width, y0 foot, yR ridge, back
 * where it starts, wall the plane of the gable, over how far the roof stands before it, rear whether the
 * back end is walled too.
 */
export function gable(out, F, g, detail, st) {
  const { u: c = 0, half, y0, yR, back, over = 0.6 } = g,
    wall = detail ? g.wall : g.wall + over - 0.03; // far away the wall stands in its bargeboards
  const N = pick(detail, 1, 2, 4, 7),
    prof = g.prof ?? ((t) => rise(t, g.sag ?? 0.35)),
    H = yR - y0,
    front = g.wall + over,
    edge = detail ? (g.edge ?? 0.2) : 0,
    high = g.boardHeight ?? 0.24 + half * 0.05,
    foot = (t) => (g.flare ?? 0.12) * Math.pow(1 - t, 6);
  const at = (s, t, d, h = 0) => F.P(c + s * half * (1 - t), y0 + H * prof(t) + foot(t) * (detail ? 1 : 0) + h, d);
  const put = (slot, s, a, b, e, d, color) => (s > 0 ? quad4(out, slot, a, b, e, d, color) : quad4(out, slot, b, a, d, e, color));
  for (const s of [1, -1]) {
    const T = (i) => i / N;
    for (let i = 0; i < N; i++) {
      const [a, b] = [T(i), T(i + 1)];
      put(st.tileSlot, s, at(s, a, front), at(s, a, back), at(s, b, back), at(s, b, front), detail === 3 ? st.tile : st.mean);
      if (detail) put(st.tileSlot, s, at(s, a, front, -edge), at(s, a, front), at(s, b, front), at(s, b, front, -edge), st.edge);
      // Bargeboard: its face, and the ceiling behind it back to the gable wall.
      const in1 = detail > 1 ? 0.1 : 0,
        low = -edge - high;
      if (in1) put(st.tileSlot, s, at(s, b, front, -edge), at(s, b, front - in1, -edge), at(s, a, front - in1, -edge), at(s, a, front, -edge), st.edge);
      put(st.board[0], s, at(s, a, front - in1, low), at(s, a, front - in1, -edge), at(s, b, front - in1, -edge), at(s, b, front - in1, low), st.board[1]);
      if (detail) put(st.boardUnder[0], s, at(s, a, wall, low), at(s, a, front - in1, low), at(s, b, front - in1, low), at(s, b, wall, low), st.boardUnder[1]);
    }
    // The lower end of the sheet.
    const tip = front - (detail > 1 ? 0.1 : 0);
    if (detail) quad4(out, st.board[0], ...(s > 0 ? [at(s, 0, tip, -edge - high), at(s, 0, back, -edge - high), at(s, 0, back), at(s, 0, tip)] : [at(s, 0, back, -edge - high), at(s, 0, tip, -edge - high), at(s, 0, tip), at(s, 0, back)]), st.sheetEnd ?? st.fascia[1]);
    if (detail < 2) continue;
    const L = Math.hypot(half, H),
      verge = half > 1.6 ? 0.95 : 0.55;
    if (detail === 3) {
      // Rows of tiles down the slope, short ones across the verge, a ridge between them.
      const long = front - verge - back,
        n = Math.max(0, Math.round(long / (g.gap ?? 0.46)));
      for (let i = 0; i < n; i++) {
        const d = front - verge - ((i + 0.5) * long) / n;
        tileRow(out, st.rowSlot, (w, j, h) => at(s, j / 3, d - s * w, h), 3, 0.11, 0.1, st.rib, true);
      }
      const m = Math.round(L / 0.38);
      for (let i = 0; i < m; i++) {
        const t = (i + 0.5) / m,
          e = 0.09 / L;
        tileRow(out, st.rowSlot, (w, j, h) => at(s, t - s * (w / 0.09) * e, front - (j ? verge - 0.12 : -0.027), h), 1, 0.09, 0.09, st.rib);
        dot(out, st, (k, h) => at(s, t + s * -k * e * 1.15, front + 0.03, h));
      }
    } else {
      const n = Math.max(1, Math.floor((front - back) / 1.1));
      for (let i = 0; i < n; i++) {
        const d = front - 0.5 - i * 1.1;
        if (d - 0.2 < back) continue;
        for (let j = 0; j < 2; j++) put(st.rowSlot, s, at(s, j / 2, d + 0.2, 0.05), at(s, j / 2, d - 0.2, 0.05), at(s, (j + 1) / 2, d - 0.2, 0.05), at(s, (j + 1) / 2, d + 0.2, 0.05), st.rib);
      }
    }
    if (half > 1.6 && g.descending !== false) {
      const m = pick(detail, 0, 0, 2, 4),
        d = front - verge;
      bar(out, st.tileSlot, Array.from({ length: m + 1 }, (_, j) => at(s, 0.07 + (0.9 * j) / m, d, 0.02)), 0.28, 0.24, st.ridge);
      if (detail === 3) {
        const [p, q] = [at(s, 0.06, d), at(s, 0.2, d)];
        ogre(out, p, [p[0] - q[0], p[2] - q[2]], 0.45, st);
      }
    }
  }
  // The gable wall, down to `base`.
  const base = (g.base ?? y0 - 0.4) - (detail ? 0 : over * 0.7),
    [fs, fc] = detail < 3 && st.faceMean ? [st.face[0], st.faceMean] : st.face,
    top = (t) => Math.max(base + 0.01, y0 + H * prof(t) + foot(t) - edge - 0.05);
  for (let i = 0; i < N; i++)
    for (const s of [1, -1]) {
      const [a, b] = [i / N, (i + 1) / N],
        [ua, ub] = [c + s * half * (1 - a), c + s * half * (1 - b)];
      const p = [F.P(ua, base, wall), F.P(ub, base, wall), F.P(ub, top(b), wall), F.P(ua, top(a), wall)];
      if (s > 0) quad4(out, fs, p[1], p[0], p[3], p[2], fc);
      else quad4(out, fs, ...p, fc);
      if (!g.rear) continue;
      // The other end of a roof that stands free: a plain wall under its tiles.
      const q = [F.P(ua, base, back + 0.05), F.P(ub, base, back + 0.05), at(s, b, back + 0.05, -0.02), at(s, a, back + 0.05, -0.02)];
      if (s > 0) quad4(out, fs, ...q, fc);
      else quad4(out, fs, q[1], q[0], q[3], q[2], fc);
    }
  if (detail > 1 && g.lattice) {
    // Close timber lattice before a dark ground.
    const step = pick(detail, 0, 0, 0.7, 0.32),
      w = pick(detail, 0, 0, 0.09, 0.055),
      [ls, lc] = g.lattice;
    for (let u = step / 2; u < half * 0.8; u += step)
      for (const s of [1, -1]) {
        const y1 = top(1 - u / half) - high;
        if (y1 > y0 + 0.35) face(out, [ls, lc], F, c + s * u - w, c + s * u + w, y0 + 0.1, y1, wall + 0.05);
      }
    if (detail === 3)
      for (let y = y0 + 0.4; y < yR - high - 0.7; y += step) {
        let t = 0;
        while (t < 1 && top(t) - high < y) t += 0.02;
        face(out, [ls, lc], F, c - half * (1 - t), c + half * (1 - t), y - w, y + w, wall + 0.07);
      }
  }
  if (detail > 1 && g.beam) boxOn(out, g.beam, F, c - half * 0.86, c + half * 0.86, y0 - 0.05, y0 + 0.2, wall, wall + 0.12, true);
  if (detail > 1 && g.pendant !== 0) {
    const k = g.pendant ?? Math.min(1, 0.42 + half * 0.1),
      y = yR - edge - high * 0.75,
      d = front - 0.04;
    const shape = [
      [0, -1.05],
      [0.3, -0.72],
      [0.62, -0.78],
      [0.46, -0.3],
      [0.3, 0.1],
      [-0.3, 0.1],
      [-0.46, -0.3],
      [-0.62, -0.78],
      [-0.3, -0.72],
    ].map(([u, v]) => F.P(c + u * k, y + v * k, d));
    fan(out, st.pendant[0], [shape[0], shape[1], shape[3], shape[4], shape[5], shape[6], shape[8]], st.pendant[1]);
    if (detail === 3) {
      tri(out, st.pendant[0], shape[1], shape[2], shape[3], st.pendant[1]);
      tri(out, st.pendant[0], shape[6], shape[7], shape[8], st.pendant[1]);
      disc(out, st.dark, F, c, y - 0.42 * k, 0.14 * k, d + 0.03, 6);
    }
  }
  if (g.ridge === false) return;
  if (detail) {
    bar(out, st.tileSlot, [F.P(c, yR, back), F.P(c, yR, front + 0.05)], 0.36, 0.3, st.ridge, 0.2);
    if (detail === 3) {
      bar(out, st.tileSlot, [F.P(c, yR + 0.3, back), F.P(c, yR + 0.3, front + 0.08)], 0.2, 0.1, st.ridgeTop, 0.02);
      const o = F.P(0, 0, 0),
        n = F.P(0, 0, 1);
      ogre(out, F.P(c, yR + 0.05, front + 0.1), [n[0] - o[0], n[2] - o[2]], 0.42 + Math.min(0.35, half * 0.08), st);
    } else if (detail === 2) boxOn(out, [st.tileSlot, st.ridgeTop], F, c - 0.25, c + 0.25, yR - 0.1, yR + 0.55, front, front + 0.16);
  }
}

/** A flat many-sided plate on a wall. */
export function disc(out, [slot, color], F, u, y, r, d, n = 8) {
  fan(out, slot, Array.from({ length: n }, (_, i) => F.P(u + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI), d)), color);
}

/**
 * A hip-and-gable roof with its ridge along local X. r: eave half sizes, wall half sizes below, yE eaves,
 * yR ridge, gable [x, z] half sizes of the foot of the gables, verge how far the roof passes them.
 */
export function irimoya(out, f, r, detail, st) {
  const [ex, ez] = r.eave,
    [gx, gz] = r.gable,
    sag = r.sag ?? 0.32,
    verge = r.verge ?? 0.7,
    H = r.yR - r.yE,
    g = (ez - gz) / ez,
    pf = (s) => rise(s, sag),
    yG = r.yE + H * pf(g);
  skirt(out, f, { ...r, eave: [ex, ez], top: [gx, gz], yT: yG, prof: (t) => pf(t * g) / pf(g) }, detail, st);
  for (const k of r.only ?? [1, 3])
    gable(
      out,
      sideOf(f, k),
      { half: gz, y0: yG, yR: r.yR, back: 0, wall: gx, over: verge, prof: (t) => (pf(g + (1 - g) * t) - pf(g)) / (1 - pf(g)), base: yG - 0.5, ridge: false, flare: 0, ...(r.ends ?? {}) },
      detail,
      st,
    );
  topRidge(out, f, gx + verge, r.yR, detail, st, r.ridge ?? {});
}

/**
 * A hip-and-gable roof along local X that ends free on side `end` (1 or 3) and runs into a building at `to` on
 * the other. eave: [x0, x1, z0, z1] with the free end's x where the eaves end; gable: x of the gable wall;
 * half: half width of the gable's foot.
 */
export function wing(out, f, r, detail, st) {
  const { end, to, gable: gx, half, sag = 0.32, verge = 0.7, eave } = r,
    [z0, z1] = [eave[2], eave[3]],
    c = (z0 + z1) / 2,
    ez = (z1 - z0) / 2,
    H = r.yR - r.yE,
    q = (ez - half) / ez,
    pf = (s) => rise(s, sag),
    yG = r.yE + H * pf(q),
    rect = (x) => (end === 1 ? [to, x, c - half, c + half] : [x, to, c - half, c + half]);
  skirt(out, f, { ...r, eave: end === 1 ? [to, eave[1], z0, z1] : [eave[0], to, z0, z1], top: rect(gx), yT: yG, prof: (t) => pf(t * q) / pf(q), open: end === 1 ? 3 : 1, sides: [0, 2, end] }, detail, st);
  const s = end === 1 ? 1 : -1;
  gable(out, sideOf(f, end), { u: -s * c, half, y0: yG, yR: r.yR, back: s * to, wall: s * gx, over: verge, prof: (t) => (pf(q + (1 - q) * t) - pf(q)) / (1 - pf(q)), base: yG - 0.5, ridge: false, flare: 0, ...(r.ends ?? {}) }, detail, st);
  if (detail && r.cap !== false) {
    // The end that runs into the building, closed where the eaves stand out beside it.
    const F = sideOf(f, end === 1 ? 3 : 1),
      n = pick(detail, 0, 1, 2, 3),
      low = r.yE - (r.edge ?? 0.24) - (r.band ?? 0.2),
      [w0, w1] = r.wall.length === 4 ? [r.wall[2], r.wall[3]] : [-r.wall[1], r.wall[1]];
    for (const [e, w] of [[z0, w0], [z1, w1]]) {
      const o = (z) => -(end === 1 ? 1 : -1) * -z, // to the viewer's right on that side
        t = Math.abs(w - e) / ez,
        at = (j) => F.P(o(e + ((w - e) * j) / n), r.yE + H * pf((t * j) / n), -s * to + 0.01),
        v = [F.P(o(e), low, -s * to + 0.01), F.P(o(w), low, -s * to + 0.01), ...Array.from({ length: n + 1 }, (_, j) => at(n - j))];
      fan(out, st.fascia[0], o(e) < o(w) ? v : v.reverse(), st.fascia[1]);
    }
  }
  const tip = gx + s * verge,
    m = (tip + to) / 2,
    g = { p: (a, h, b) => f.p(a + m, h, b + c), turns: f.turns };
  topRidge(out, g, Math.abs(tip - to) / 2, r.yR, detail, st, { fish: 0, ...(r.ridge ?? {}) });
}

/** The tall main ridge along local X with its ogre tiles and shachi. */
export function topRidge(out, f, half, y, detail, st, { high = 0.6, wide = 0.42, fish = 1.2, bend = 0.12, lines } = {}) {
  const n = pick(detail, 1, 1, 4, 8);
  const pts = (h) => Array.from({ length: n + 1 }, (_, i) => { const a = (2 * i) / n - 1; return f.p(a * half, y + h + (detail > 1 ? bend * a * a : 0), 0); });
  bar(out, st.tileSlot, pts(0), wide, high, st.ridge, 0.25);
  const o = f.p(0, 0, 0),
    e = f.p(1, 0, 0),
    dir = [e[0] - o[0], e[2] - o[2]];
  if (detail > 1) {
    bar(out, st.tileSlot, pts(high), wide * 0.62, 0.12, st.ridgeTop, 0.02);
    if (detail === 3 && lines !== 0) for (const h of [0.3, 0.62]) bar(out, st.tileSlot, pts(high * h), wide + 0.07, 0.05, lines ?? st.ridgeTop, 0);
    for (const s of [-1, 1]) ogre(out, f.p(s * (half + 0.12), y + bend, 0), dir.map((v) => v * s), high * 1.15, st);
  }
  if (fish) for (const s of [-1, 1]) shachi(out, f.p(s * (half - fish * 0.22), y + high + (detail > 1 ? bend + 0.1 : 0), 0), dir.map((v) => -v * s), fish, detail, st.fish);
}

/**
 * A wave-shaped gable (karahafu): full in the middle, turned up at the tips. g: u, half, y0 at the tips, rise,
 * back, wall (front of the wall under it), over, wallHalf and base of that wall.
 */
export function waveGable(out, F, g, detail, st) {
  const { u: c = 0, half, y0, rise: H, back, wall, over = 0.7 } = g;
  const n = pick(detail, 4, 8, 12, 22),
    front = wall + over,
    edge = detail ? 0.18 : 0,
    high = g.boardHeight ?? 0.42;
  const wave = (x) => y0 + H * Math.pow((Math.cos(Math.PI * Math.min(1, Math.abs(x) * 1.08)) + 1) / 2, g.full ?? 0.85) + (g.tip ?? 0.16) * Math.pow(Math.abs(x), 5);
  const X = (i) => (2 * i) / n - 1,
    at = (i, d, h = 0) => F.P(c + X(i) * half, wave(X(i)) + h, d),
    in1 = detail > 1 ? 0.1 : 0;
  for (let i = 0; i < n; i++) {
    const j = i + 1;
    quad4(out, st.tileSlot, at(i, front), at(j, front), at(j, back), at(i, back), detail === 3 ? st.tile : st.mean);
    if (detail) quad4(out, st.tileSlot, at(i, front, -edge), at(j, front, -edge), at(j, front), at(i, front), st.edge);
    if (in1) quad4(out, st.tileSlot, at(i, front - in1, -edge), at(j, front - in1, -edge), at(j, front, -edge), at(i, front, -edge), st.edge);
    quad4(out, st.board[0], at(i, front - in1, -edge - high), at(j, front - in1, -edge - high), at(j, front - in1, -edge), at(i, front - in1, -edge), st.board[1]);
    quad4(out, st.boardUnder[0], at(i, back, -edge - high), at(j, back, -edge - high), at(j, front - in1, -edge - high), at(i, front - in1, -edge - high), st.boardUnder[1]);
    if (detail === 3) {
      const t = F.P(c + ((X(i) + X(j)) / 2) * half, (wave(X(i)) + wave(X(j))) / 2, front + 0.03),
        a = F.P(0.1, 0, 0),
        b = F.P(0, 0, 0),
        v = (k, y) => [t[0] + (a[0] - b[0]) * k, t[1] + y, t[2] + (a[2] - b[2]) * k];
      dot(out, st, (k, h) => v(k * 1.15, h));
    }
  }
  for (const i of [0, n]) {
    const p = [at(i, back, -edge - high), at(i, front - in1, -edge - high), at(i, front - in1), at(i, back)];
    quad4(out, st.board[0], ...(i ? p.reverse() : p), st.fascia[1]);
  }
  if (detail > 1) {
    const step = detail === 3 ? 0.46 : 1.1,
      m = Math.floor((front - back) / step);
    for (let k = 0; k < m; k++) {
      const d = front - (k + 0.5) * step;
      for (const s of [0, 1]) {
        const half0 = n / 2;
        if (detail === 3) tileRow(out, st.rowSlot, (w, j, h) => at(s ? half0 + j : half0 - j, d + w * (s ? 1 : -1), h), half0, 0.11, 0.1, st.rib);
      }
    }
    bar(out, st.tileSlot, [at(n / 2, back), at(n / 2, front + 0.04)], 0.34, 0.26, st.ridge, 0.15);
    const o = F.P(0, 0, 0),
      e = F.P(0, 0, 1);
    ogre(out, at(n / 2, front + 0.08, 0.05), [e[0] - o[0], e[2] - o[2]], 0.5 + half * 0.03, st);
  }
  // The wall beneath.
  const wh = g.wallHalf ?? half * 0.7,
    base = g.base ?? y0 - 1.5,
    q = pick(detail, 2, 6, 8, 14),
    top = (u) => wave(u / half) - edge - high * 0.5;
  for (let i = 0; i < q; i++) {
    const [a, b] = [-wh + (2 * wh * i) / q, -wh + (2 * wh * (i + 1)) / q];
    quad4(out, st.wall[0], F.P(c + a, base, wall), F.P(c + b, base, wall), F.P(c + b, top(b), wall), F.P(c + a, top(a), wall), st.wall[1]);
  }
  for (const s of [-1, 1]) {
    const p = [F.P(c + s * wh, base, wall), F.P(c + s * wh, base, back), F.P(c + s * wh, top(wh), back), F.P(c + s * wh, top(wh), wall)];
    quad4(out, st.wall[0], ...(s > 0 ? p : p.reverse()), st.wall[1]);
  }
  if (detail > 1 && g.pendant !== 0) {
    const k = g.pendant ?? Math.min(1, 0.3 + half * 0.16),
      y = wave(0) - edge - high * 0.95,
      d = front - 0.05,
      p = [[-1.1, 0.12], [-0.75, -0.3], [-0.38, -0.22], [0, -0.55], [0.38, -0.22], [0.75, -0.3], [1.1, 0.12]].map(([u, v]) => F.P(c + u * k, y + v * k, d));
    for (let i = 0; i + 1 < p.length; i++) quad4(out, st.pendant[0], p[i], p[i + 1], F.P(c + [-0.75, -0.38, 0, 0.38, 0.75, 1.1][i] * k, y + 0.16 * k, d), F.P(c + [-1.1, -0.75, -0.38, 0, 0.38, 0.75][i] * k, y + 0.16 * k, d), st.pendant[1]);
  }
}

// ---------------------------------------------------------------------------------- walls and openings

/** A wall from u0 to u1 with holes cut for its openings. */
export function pierced(out, [slot, color], F, u0, u1, y0, y1, d, holes) {
  const H = holes.map((o) => [Math.max(u0, o.u - o.w / 2), Math.min(u1, o.u + o.w / 2), Math.max(y0, o.y), Math.min(y1, o.y + o.h)]).filter((h) => h[0] < h[1] && h[2] < h[3]);
  const us = [...new Set([u0, u1, ...H.flatMap((h) => [h[0], h[1]])])].sort((a, b) => a - b);
  const strips = [];
  for (let i = 0; i + 1 < us.length; i++) {
    const m = (us[i] + us[i + 1]) / 2,
      cut = H.filter((h) => h[0] < m && h[1] > m).sort((a, b) => a[2] - b[2]),
      solid = [];
    let y = y0;
    for (const h of cut) {
      if (h[2] > y) solid.push([y, h[2]]);
      y = Math.max(y, h[3]);
    }
    if (y < y1) solid.push([y, y1]);
    const key = JSON.stringify(solid),
      last = strips.at(-1);
    if (last?.key === key) last.b = us[i + 1];
    else strips.push({ key, solid, a: us[i], b: us[i + 1] });
  }
  for (const s of strips) for (const [a, b] of s.solid) quad4(out, slot, F.P(s.a, a, d), F.P(s.b, a, d), F.P(s.b, b, d), F.P(s.a, b, d), color);
}

/**
 * What stands in an opening: kind 'bars' (upright bars), 'prop' (bars under a shutter propped open),
 * 'half' (a white shutter slid half across), 'shut' (closed), 'door', 'hole' (a loophole) or 'kato'
 * (bell-shaped, set on the wall).
 */
export function opening(out, F, d, o, detail, st) {
  const { u, y, w, h, kind = 'bars' } = o,
    [a, b] = [u - w / 2, u + w / 2],
    barred = kind === 'bars' || kind === 'prop',
    n = o.bars ?? Math.max(2, Math.round(w / 0.24));
  const barLook = o.bar ?? st.bar;
  if (kind === 'kato') return bell(out, F, d, o, detail, st);
  if (detail < 3) {
    if (detail < 1 || (detail === 1 && w * h < 0.9)) return;
    const pane = kind === 'shut' ? (o.leaf ?? st.wall) : st.dark;
    if (kind !== 'shut') face(out, [pane[0], detail === 1 && barred ? mix(pane[1], barLook[1], 0.4) : pane[1]], F, a, b, y, y + h, d + 0.04);
    if (detail === 2) {
      if (barred) for (let i = 0; i < Math.min(5, n); i++) { const c = a + (w * (i + 0.5)) / Math.min(5, n); face(out, barLook, F, c - w * 0.045, c + w * 0.045, y, y + h, d + 0.08); }
      if (kind === 'half') face(out, st.wall, F, u + w * 0.04, b, y, y + h, d + 0.08);
    }
  } else {
    const dp = o.deep ?? 0.26,
      rev = o.reveal ?? st.wall;
    // Reveals.
    quad4(out, rev[0], F.P(a, y, d), F.P(b, y, d), F.P(b, y, d - dp), F.P(a, y, d - dp), rev[1]);
    quad4(out, rev[0], F.P(a, y + h, d - dp), F.P(b, y + h, d - dp), F.P(b, y + h, d), F.P(a, y + h, d), rev[1]);
    quad4(out, rev[0], F.P(a, y, d - dp), F.P(a, y + h, d - dp), F.P(a, y + h, d), F.P(a, y, d), rev[1]);
    quad4(out, rev[0], F.P(b, y, d), F.P(b, y + h, d), F.P(b, y + h, d - dp), F.P(b, y, d - dp), rev[1]);
    const shut = kind === 'shut';
    face(out, shut ? (o.leaf ?? st.wall) : st.dark, F, a, b, y, y + h, shut ? d - 0.08 : d - dp);
    const bd = 0.05 + (o.barDepth ?? 0.11);
    if (barred)
      for (let i = 0; i < n; i++) {
        const c = a + (w * (i + 0.5)) / n,
          t = o.thick ?? Math.min(0.055, (w / n) * 0.28);
        quad4(out, barLook[0], F.P(c - t, y, d - 0.05), F.P(c + t, y, d - 0.05), F.P(c + t, y + h, d - 0.05), F.P(c - t, y + h, d - 0.05), barLook[1]);
        quad4(out, barLook[0], F.P(c + t, y, d - 0.05), F.P(c + t, y, d - bd), F.P(c + t, y + h, d - bd), F.P(c + t, y + h, d - 0.05), barLook[1]);
        quad4(out, barLook[0], F.P(c - t, y, d - bd), F.P(c - t, y, d - 0.05), F.P(c - t, y + h, d - 0.05), F.P(c - t, y + h, d - bd), barLook[1]);
      }
    if (kind === 'half') boxOn(out, st.wall, F, u, b, y, y + h, d - 0.16, d - 0.08);
    if (o.frame) {
      const t = o.frameWidth ?? 0.1;
      boxOn(out, o.frame, F, a - t, b + t, y - t, y, d, d + 0.07, true);
      boxOn(out, o.frame, F, a - t, b + t, y + h, y + h + t, d, d + 0.07, true);
      for (const [e0, e1] of [[a - t, a], [b, b + t]]) boxOn(out, o.frame, F, e0, e1, y, y + h, d, d + 0.07);
    }
  }
  if (kind === 'prop' && detail > 1) {
    // The shutter hangs from its upper edge and is pushed out by a pole.
    const out0 = o.reach ?? 0.55,
      drop = Math.sqrt(Math.max(0.05, h * h - out0 * out0)) * (o.open ?? 0.35),
      [s, c] = o.leaf ?? st.boards,
      t = 0.06,
      p = (v, yy, dd) => F.P(v, yy, dd),
      [l, r] = [a - 0.06, b + 0.06],
      y1 = y + h + 0.04;
    quad4(out, s, p(l, y1 - drop, d + out0), p(r, y1 - drop, d + out0), p(r, y1, d + 0.05), p(l, y1, d + 0.05), c);
    quad4(out, s, p(l, y1 - t, d + 0.03), p(r, y1 - t, d + 0.03), p(r, y1 - drop - t, d + out0), p(l, y1 - drop - t, d + out0), tint(c, 0.7));
    quad4(out, s, p(l, y1 - drop - t, d + out0), p(r, y1 - drop - t, d + out0), p(r, y1 - drop, d + out0), p(l, y1 - drop, d + out0), c);
    for (const [e, k] of [[l, -1], [r, 1]]) {
      const v = [p(e, y1 - t, d + 0.03), p(e, y1 - drop - t, d + out0), p(e, y1 - drop, d + out0), p(e, y1, d + 0.05)];
      quad4(out, s, ...(k > 0 ? v.reverse() : v), c);
    }
  }
}

/** A bell-shaped window (katomado) with a dark frame and lattice, set on the wall. */
function bell(out, F, d, o, detail, st) {
  const { u, y, w, h } = o,
    fr = o.frame ?? st.boards,
    pane = o.pane ?? st.dark;
  if (!detail) return;
  const half = [[0.5, 0], [0.45, 0.3], [0.43, 0.6], [0.36, 0.78], [0.2, 0.9], [0.07, 0.93], [0, 1]];
  const shape = (k, e) => [...half.map(([a, b]) => [a * w * k, y + b * h * k + e]), ...half.slice(0, -1).reverse().map(([a, b]) => [-a * w * k, y + b * h * k + e])];
  if (detail === 1) return void fan(out, pane[0], shape(1, 0).map(([a, b]) => F.P(u + a, b, d + 0.04)), mix(pane[1], fr[1], 0.5));
  const outer = shape(1, 0),
    inner = shape(0.78, h * 0.08);
  fan(out, pane[0], inner.map(([a, b]) => F.P(u + a, b, d + 0.03)), pane[1]);
  const e = detail === 3 ? 0.09 : 0.06;
  outer.forEach((p, i) => {
    const j = (i + 1) % outer.length,
      q = outer[j],
      a = inner[i],
      b = inner[j];
    quad4(out, fr[0], F.P(u + p[0], p[1], d + e), F.P(u + q[0], q[1], d + e), F.P(u + b[0], b[1], d + e), F.P(u + a[0], a[1], d + e), fr[1]);
    if (detail === 3) {
      quad4(out, fr[0], F.P(u + p[0], p[1], d), F.P(u + q[0], q[1], d), F.P(u + q[0], q[1], d + e), F.P(u + p[0], p[1], d + e), fr[1]);
      quad4(out, fr[0], F.P(u + a[0], a[1], d + e), F.P(u + b[0], b[1], d + e), F.P(u + b[0], b[1], d + 0.03), F.P(u + a[0], a[1], d + 0.03), fr[1]);
    }
  });
  if (detail === 3) {
    const g = o.grid ?? fr;
    for (const k of [-0.2, 0, 0.2]) face(out, g, F, u + k * w - 0.025, u + k * w + 0.025, y + h * 0.08, y + h * (0.82 - Math.abs(k) * 0.55), d + 0.06);
    for (const k of [0.24, 0.4, 0.56]) face(out, g, F, u - w * 0.35, u + w * 0.35, y + h * k - 0.025, y + h * k + 0.025, d + 0.065);
  }
}

/**
 * The walls of a storey: a rectangle from y0 to y1, its lower part (up to `skirtTop`) in dark boards with
 * battens. `openings` lists the openings of the sides 0 to 3.
 */
export function storey(out, f, r, detail, st) {
  const { walls, y0, y1, skirtTop = null, openings = [], proud = 0.09, battens = 0.95, lap = 0.42 } = r;
  for (const k of r.sides ?? [0, 1, 2, 3]) {
    const F = sideOf(f, k),
      [u0, u1, d] = span(walls, k),
      list = (openings[k] ?? []).filter(Boolean),
      cut = detail === 3 ? list.filter((o) => o.kind !== 'kato') : [],
      yb = skirtTop ?? y0;
    pierced(out, st.wall, F, u0, u1, skirtTop === null ? y0 : yb - 0.1, y1, d, cut);
    if (skirtTop !== null) {
      const D = detail ? d + proud : d,
        [a, b] = detail ? [u0 - proud, u1 + proud] : [u0, u1];
      pierced(out, st.boards, F, a, b, y0, yb, D, cut);
      if (detail) quad4(out, st.batten[0], F.P(a, yb, D), F.P(b, yb, D), F.P(b, yb, d - 0.02), F.P(a, yb, d - 0.02), st.batten[1]);
      if (detail > 1 && battens) {
        const free = (u, y, m) => list.every((o) => Math.abs(o.u - u) > o.w / 2 + m || y < o.y - 0.05 || y > o.y + o.h + 0.05);
        const n = Math.max(1, Math.round((b - a) / (detail === 3 ? battens : battens * 2)));
        for (let i = 0; i <= n; i++) {
          const u = Math.min(b - 0.05, Math.max(a + 0.05, a + ((b - a) * i) / n));
          if (!free(u, (y0 + yb) / 2, 0.12)) continue;
          if (detail === 3) boxOn(out, st.batten, F, u - 0.05, u + 0.05, y0, yb, D, D + 0.05);
          else face(out, st.batten, F, u - 0.07, u + 0.07, y0, yb, D + 0.03);
        }
        if (detail === 3 && lap) for (let y = y0 + lap; y < yb - 0.1; y += lap) {
          // Laps of the boards, broken at the openings.
          let u = a;
          const stops = list.filter((o) => o.y - 0.05 < y && o.y + o.h + 0.05 > y).sort((p, q) => p.u - q.u);
          for (const o of [...stops, null]) {
            const e = o ? o.u - o.w / 2 - 0.02 : b;
            if (e > u + 0.05) face(out, [st.boards[0], tint(st.boards[1], 0.55)], F, u, e, y - 0.02, y + 0.02, D + 0.012);
            u = o ? o.u + o.w / 2 + 0.02 : b;
          }
        }
        // The rail along their top stops at a window that rises through it.
        let from = a;
        for (const o of [...list.filter((q) => q.y < yb - 0.2 && q.y + q.h > yb - 0.04).sort((p, q) => p.u - q.u), null]) {
          const e = o ? o.u - o.w / 2 : b;
          if (e > from) boxOn(out, st.batten, F, from, e, yb - 0.12, yb + 0.02, D, D + 0.06, true);
          from = o ? o.u + o.w / 2 : b;
        }
      }
    }
    for (const o of list) {
      const low = skirtTop !== null && o.y + o.h / 2 < yb;
      opening(out, F, low && detail ? d + proud : d, low ? { reveal: st.boards, ...o } : o, detail, st);
    }
  }
}

/** Thin raised bands round a plastered storey, at the given heights. */
export function mouldings(out, f, walls, heights, detail, st, { high = 0.13, proud = 0.06, sides = [0, 1, 2, 3] } = {}) {
  if (detail < 2) return;
  for (const k of sides) {
    const F = sideOf(f, k),
      [a, b, d] = span(walls, k);
    for (const y of heights) boxOn(out, st.wall, F, a - proud, b + proud, y - high / 2, y + high / 2, d, d + proud, true);
  }
}
/** The foot of a wall that spreads toward its base. */
export function flare(out, f, walls, y0, y1, by, [slot, color], sides = [0, 1, 2, 3]) {
  for (const k of sides) {
    const F = sideOf(f, k),
      [a, b, d] = span(walls, k);
    quad4(out, slot, F.P(a - by, y0, d + by), F.P(b + by, y0, d + by), F.P(b, y1, d), F.P(a, y1, d), color);
  }
}

/** A stone-dropping chute: a box that leans out over the base. */
export function chute(out, F, u0, u1, y0, y1, d, reach, [slot, color], detail, st) {
  if (!detail) return;
  const p = (u, y, o) => F.P(u, y, d + o);
  quad4(out, slot, p(u0, y0, reach), p(u1, y0, reach), p(u1, y1, 0.04), p(u0, y1, 0.04), color);
  tri(out, slot, p(u1, y0, reach), p(u1, y0, -0.05), p(u1, y1, 0.04), color);
  tri(out, slot, p(u0, y0, -0.05), p(u0, y0, reach), p(u0, y1, 0.04), color);
  quad4(out, st.dark[0], p(u0, y0, -0.05), p(u1, y0, -0.05), p(u1, y0, reach), p(u0, y0, reach), st.dark[1]);
  if (detail === 3) {
    const n = Math.max(1, Math.round((u1 - u0) / 0.45));
    for (let i = 0; i <= n; i++) {
      const u = u0 + 0.04 + ((u1 - u0 - 0.08) * i) / n;
      quad4(out, slot, p(u - 0.04, y0, reach + 0.05), p(u + 0.04, y0, reach + 0.05), p(u + 0.04, y1, 0.09), p(u - 0.04, y1, 0.09), tint(color, 1.25));
    }
  }
}

// ---------------------------------------------------------------------------------- balcony, stairs, walls

/** A balcony round a storey: floor, joists and a railing with three rails and crossing corners. */
export function balcony(out, f, { walls, out: o = 1, y, rail = 0.95, thick = 0.2, posts = 1.4, look, floor, joists = true }, detail, st) {
  const L = look ?? st.wood,
    [fs, fc] = floor ?? L,
    r = grow(walls, o);
  for (let k = 0; k < 4; k++) {
    const F = sideOf(f, k),
      [u0, u1, d] = span(r, k),
      [w0, w1, dw] = span(walls, k);
    quad4(out, fs, F.P(u0, y, d), F.P(u1, y, d), F.P(w1, y, dw), F.P(w0, y, dw), fc);
    face(out, [fs, fc], F, u0, u1, y - thick, y, d);
    quad4(out, fs, F.P(w0, y - thick, dw), F.P(w1, y - thick, dw), F.P(u1, y - thick, d), F.P(u0, y - thick, d), tint(fc, 0.7));
    if (!detail) continue;
    const e = detail > 1 ? 0.22 : 0,
      g = d - 0.1;
    const rails = detail === 3 ? [[1, 0.05], [0.62, 0.035], [0.22, 0.045]] : [[1, 0.07], [0.45, 0.06]];
    for (const [h, t] of rails) boxOn(out, L, F, u0 - (h === 1 ? e : -0.1), u1 + (h === 1 ? e : -0.1), y + rail * h - t, y + rail * h + t, g - t, g + t, true);
    if (detail < 2) continue;
    const n = Math.max(2, Math.round((u1 - u0) / (detail === 3 ? posts : posts * 2)));
    for (let i = 0; i <= n; i++) {
      const u = u0 + 0.1 + ((u1 - u0 - 0.2) * i) / n;
      boxOn(out, L, F, u - 0.055, u + 0.055, y, y + rail * (i % n ? 0.96 : 1.12), g - 0.055, g + 0.055);
    }
    if (detail === 3 && joists) {
      const m = Math.round((w1 - w0) / 0.9);
      for (let i = 0; i <= m; i++) {
        const u = w0 + ((w1 - w0) * i) / m;
        boxOn(out, [fs, tint(fc, 0.8)], F, u - 0.08, u + 0.08, y - thick - 0.2, y - thick, dw, d - 0.08, true);
      }
    }
  }
}

/** Steps along the side's normal, from the top edge at d0 to the foot at d1. */
export function steps(out, look, F, u0, u1, d0, y0, d1, y1, count, detail, { cheek = null, foot = 1 } = {}) {
  const n = pick(detail, 1, 1, Math.max(2, Math.ceil(count / 2)), count),
    [slot, color] = look;
  if (n === 1) quad4(out, slot, F.P(u0, y1, d1), F.P(u1, y1, d1), F.P(u1, y0, d0), F.P(u0, y0, d0), color);
  else
    for (let i = 0; i < n; i++) {
      const [a, b] = [d0 + ((d1 - d0) * i) / n, d0 + ((d1 - d0) * (i + 1)) / n],
        [ya, yb] = [y0 + ((y1 - y0) * i) / n, y0 + ((y1 - y0) * (i + 1)) / n];
      quad4(out, slot, F.P(u0, ya, b), F.P(u1, ya, b), F.P(u1, ya, a), F.P(u0, ya, a), color);
      quad4(out, slot, F.P(u0, yb, b), F.P(u1, yb, b), F.P(u1, ya, b), F.P(u0, ya, b), tint(color, 0.8));
    }
  for (const s of [0, 1]) {
    const u = s ? u1 : u0,
      p = [F.P(u, y1 - foot, d1), F.P(u, y1 - foot, d0), F.P(u, y0, d0), F.P(u, y1, d1)];
    quad4(out, slot, ...(s ? p : p.reverse()), tint(color, 0.85));
    if (!cheek) continue;
    const [e0, e1] = s ? [u1, u1 + cheek] : [u0 - cheek, u0],
      up = 0.25;
    const q = (e, y, d) => F.P(e, y, d);
    quad4(out, slot, q(e0, y1 + up, d1), q(e1, y1 + up, d1), q(e1, y0 + up, d0), q(e0, y0 + up, d0), color);
    quad4(out, slot, q(e0, y1 - foot, d1), q(e1, y1 - foot, d1), q(e1, y1 + up, d1), q(e0, y1 + up, d1), color);
    quad4(out, slot, q(e1, y1 - foot, d1), q(e1, y1 - foot, d0), q(e1, y0 + up, d0), q(e1, y1 + up, d1), color);
    quad4(out, slot, q(e0, y1 - foot, d0), q(e0, y1 - foot, d1), q(e0, y1 + up, d1), q(e0, y0 + up, d0), color);
  }
}

/** A frame whose front looks from point a to point b ([x, z] of the model), and their distance. */
export function toward(a, b) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    [dx, dz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return { F: { P: (u, y, d = 0) => [a[0] + dz * u + dx * d, y, a[1] - dx * u + dz * d], k: 0 }, l };
}

/**
 * Stairs on a ramp of stone from point a (height ya) down to point b (yb): treads, curbs, stone sides down to
 * `low` and, when `rail` names a look, hand rails. half: half their width.
 */
export function ramp(out, a, b, { half = 1.2, ya, yb, count, tread, low = -2, tones, joint, size = 0.8, rail = null, curb = 0.28, slot = 'stone', flat = 0.86 }, detail) {
  const { F, l } = toward(a, b);
  steps(out, tread, F, -half, half, 0, ya, l, yb, pick(detail, 1, 1, Math.min(count, 12), count), detail, { foot: Math.min(3, yb - low) });
  const mean = tones.reduce((m, c) => m.map((v, i) => v + c[i] / tones.length), [0, 0, 0]),
    top = (d) => ya + curb + ((yb - ya) * d) / l;
  for (const s of [-1, 1]) {
    const q = (o, y, d) => F.P(s * (half + o), y, d),
      put = (v, color, flip = false) => quad4(out, slot, ...(s > 0 === flip ? v : v.slice().reverse()), color),
      side = (d0, d1, y0, t0, t1, o, color) => put([q(o, y0, d0), q(o, y0, d1), q(o, t1, d1), q(o, t0, d0)], color);
    side(0, l, low, top(0), top(l), 0.35, detail === 3 ? joint : tint(mean, 0.92));
    put([q(0, top(0), 0), q(0.35, top(0), 0), q(0.35, top(l), l), q(0, top(l), l)], tread[1]);
    if (detail) put([q(0, low, 0), q(0, low, l), q(0, top(l), l), q(0, top(0), 0)], tint(tread[1], 0.85), true);
    put([q(0, low, l), q(0.35, low, l), q(0.35, top(l), l), q(0, top(l), l)], tint(mean, 0.92), true);
    if (detail === 3)
      for (let c = 0, y = Math.min(yb, 0) - 0.6; y < Math.max(top(0), top(l)); c++, y += size * flat) {
        const m = Math.max(2, Math.round(l / (size * 1.15))),
          cut = (k) => (l * (k + (k > 0 && k < m ? (grain(k, c) - 0.5) * 0.45 : 0))) / m;
        for (let k = 0; k < m; k++) {
          const [d0, d1] = [cut(k) + 0.03, cut(k + 1) - 0.03],
            [t0, t1] = [d0, d1].map((d) => Math.min(y + size * flat - 0.05, top(d) - 0.04));
          if (Math.min(t0, t1) - y < 0.12) continue;
          side(d0, d1, y, t0, t1, 0.4, tint(tones[Math.floor(grain(k, c, 4) * tones.length)], 0.92 + 0.16 * grain(c, k)));
        }
      }
    if (!rail || detail < 2) continue;
    for (const h of detail === 3 ? [0.9, 0.45] : [0.9]) bar(out, rail[0], [F.P(s * (half + 0.17), top(0) + h, 0), F.P(s * (half + 0.17), top(l) + h, l)], 0.06, 0.06, rail[1], 0);
    const n = Math.round(l / 2);
    if (detail === 3) for (let k = 0; k <= n; k++) { const d = 0.05 + ((l - 0.1) * k) / n; boxOn(out, rail, F, s * (half + 0.17) - 0.035, s * (half + 0.17) + 0.035, top(d) - 0.05, top(d) + 0.95, d - 0.035, d + 0.035); }
  }
}

/** A plastered curtain wall (dobei) between two points [x, z] of a frame, with a tiled coping and loopholes. */
export function dobei(out, f, a, b, y0, h, detail, st, { thick = 0.32, holes = 2.4, foot = 0, y1 = y0 } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
    n = [-t[1], t[0]];
  const P = (u, y, d) => f.p(a[0] + t[0] * u + n[0] * d, y + ((y1 - y0) * u) / L, a[1] + t[1] * u + n[1] * d);
  const F = { P };
  const R = { P: (u, y, d) => P(L - u, y, -d) };
  for (const S of [F, R]) face(out, st.wall, S, 0, L, y0 - foot, y0 + h, thick / 2);
  for (const [u, S] of [[0, 1], [L, 0]]) {
    const p = [P(u, y0 - foot, thick / 2), P(u, y0 - foot, -thick / 2), P(u, y0 + h, -thick / 2), P(u, y0 + h, thick / 2)];
    quad4(out, st.wall[0], ...(S ? p.reverse() : p), st.wall[1]);
  }
  const w = thick / 2 + 0.38,
    y = y0 + h - 0.05,
    top = y + 0.42;
  for (const [i, S] of [F, R].entries()) {
    quad4(out, st.tileSlot, S.P(-0.1, y, w), S.P(L + 0.1, y, w), S.P(L + 0.1, top, 0), S.P(-0.1, top, 0), detail === 3 ? st.tile : st.mean);
    quad4(out, st.tileSlot, S.P(-0.1, y - 0.12, w), S.P(L + 0.1, y - 0.12, w), S.P(L + 0.1, y, w), S.P(-0.1, y, w), st.edge);
    quad4(out, st.soffit[0], S.P(-0.1, y - 0.12, 0), S.P(L + 0.1, y - 0.12, 0), S.P(L + 0.1, y - 0.12, w), S.P(-0.1, y - 0.12, w), st.soffit[1]);
    tri(out, st.tileSlot, ...(i ? [S.P(L + 0.1, y - 0.12, w), S.P(L + 0.1, y - 0.12, 0), S.P(L + 0.1, top, 0)] : [S.P(L + 0.1, y - 0.12, w), S.P(L + 0.1, y - 0.12, 0), S.P(L + 0.1, top, 0)]), st.edge);
    tri(out, st.tileSlot, S.P(-0.1, y - 0.12, 0), S.P(-0.1, y - 0.12, w), S.P(-0.1, top, 0), st.edge);
    if (detail === 3) {
      const m = Math.round(L / 0.42);
      for (let j = 0; j < m; j++) {
        const u = ((j + 0.5) / m) * L;
        tileRow(out, st.rowSlot, (v, k, e) => S.P(u + v, y + k * (top - y) + 0.01 + e, w * (1 - k) + (k ? 0 : 0.02)), 1, 0.1, 0.08, st.rib);
      }
    }
    if (detail > 1 && holes) {
      const m = Math.max(1, Math.floor(L / holes));
      for (let j = 0; j < m; j++) {
        const u = ((j + 0.5) / m) * L,
          v = y0 + h * 0.48;
        if (j % 3 === 1) face(out, st.dark, S, u - 0.13, u + 0.13, v - 0.24, v + 0.24, thick / 2 + 0.03);
        else if (j % 3 === 0) disc(out, st.dark, S, u, v, 0.17, thick / 2 + 0.03, 8);
        else tri(out, st.dark[0], S.P(u - 0.2, v - 0.17, thick / 2 + 0.03), S.P(u + 0.2, v - 0.17, thick / 2 + 0.03), S.P(u, v + 0.19, thick / 2 + 0.03), st.dark[1]);
      }
    }
  }
  if (detail) bar(out, st.tileSlot, [P(-0.12, top, 0), P(L + 0.12, top, 0)], 0.24, 0.16, st.ridge, 0.06);
}

// ---------------------------------------------------------------------------------- stone bases

/** Offsets a ring (counterclockwise seen from above) outward by m, or by m[i] along edge i, with mitred corners. */
export function swell(ring, m) {
  const n = ring.length;
  return ring.map((p, i) => {
    const a = ring[(i + n - 1) % n],
      b = ring[(i + 1) % n];
    const e = (q, r) => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]); return [(r[0] - q[0]) / l, (r[1] - q[1]) / l]; };
    const [s, t] = [e(a, p), e(p, b)],
      [n1, n2] = [[-s[1], s[0]], [-t[1], t[0]]],
      k = 1 + n1[0] * n2[0] + n1[1] * n2[1];
    if (Array.isArray(m)) {
      const [ma, mb] = [m[(i + n - 1) % n], m[i]],
        q = n1[0] * n2[1] - n1[1] * n2[0];
      return [p[0] + (ma * n2[1] - mb * n1[1]) / q, p[1] + (mb * n1[0] - ma * n2[0]) / q];
    }
    return [p[0] + ((n1[0] + n2[0]) / k) * m, p[1] + ((n1[1] + n2[1]) / k) * m];
  });
}
/** A rectangle as a ring in the order the other parts want. */
export const ringOf = (r) => { const [x0, x1, z0, z1] = r.length === 2 ? [-r[0], r[0], -r[1], r[1]] : r; return [[x0, z1], [x1, z1], [x1, z0], [x0, z0]]; };

/**
 * A battered stone base under `ring` ([x, z] points of a frame, the top edge): it spreads by `batter` metres
 * toward its foot (a list gives each edge its own), more near the ground. Close up it is laid of single stones with darker joints and longer
 * quoins; from afar it is one surface of their mean colour. `foot` ({ to, tones }) names other stones for its
 * lower part, up to the share `to` of its height; `flat` is the height of a course over the length of a stone.
 */
export function stones(out, f, ring, { y0, y1, batter = 1, sweep = 1.35, size = 0.75, tones, joint, quoin, cap, skip = [], seed = 1, slot = 'stone', rough = 0.45, foot = null, flat = 0.82 }, detail) {
  const all = (list) => list.reduce((m, c) => m.map((v, i) => v + c[i] / list.length), [0, 0, 0]),
    R = pick(detail, 1, 2, 3, 4),
    mean = foot ? mix(all(tones), all(foot.tones), foot.to * 0.9) : all(tones),
    plain = mix(mean, joint, 0.16),
    many = Array.isArray(batter),
    rows = Array.from({ length: R + 1 }, (_, j) => { const s = Math.pow(1 - j / R, sweep); return { v: j / R, ring: swell(ring, many ? batter.map((b) => b * s) : batter * s) }; });
  const n = ring.length;
  for (let i = 0; i < n; i++) {
    if (skip.includes(i)) continue;
    const at = (u, v, o = 0) => {
      // The point u (0 to 1) along edge i, v (0 to 1) up, on the faceted surface.
      const j = Math.min(R - 1, Math.floor(v * R)),
        t = v * R - j,
        c = (r) => [r[i][0] + (r[(i + 1) % n][0] - r[i][0]) * u, r[i][1] + (r[(i + 1) % n][1] - r[i][1]) * u],
        [a, b] = [c(rows[j].ring), c(rows[j + 1].ring)],
        L = Math.hypot(ring[(i + 1) % n][0] - ring[i][0], ring[(i + 1) % n][1] - ring[i][1]),
        e = [-(ring[(i + 1) % n][1] - ring[i][1]) / L, (ring[(i + 1) % n][0] - ring[i][0]) / L];
      return f.p(a[0] + (b[0] - a[0]) * t + e[0] * o, y0 + (y1 - y0) * v, a[1] + (b[1] - a[1]) * t + e[1] * o);
    };
    for (let j = 0; j < R; j++) quad4(out, slot, at(0, j / R), at(1, j / R), at(1, (j + 1) / R), at(0, (j + 1) / R), detail === 3 ? joint : plain);
    if (detail < 2) continue;
    const L = Math.hypot(ring[(i + 1) % n][0] - ring[i][0], ring[(i + 1) % n][1] - ring[i][1]) + (many ? batter[i] * 0.5 : batter),
      unit = detail === 3 ? size : size * 2.4,
      courses = Math.max(1, Math.round((y1 - y0) / (unit * flat)));
    for (let c = 0; c < courses; c++) {
      // Two courses share a wavy joint, so nothing overlaps.
      const m = Math.max(2, Math.round(L / unit)),
        cuts = [0];
      for (let s = 1; s < m; s++) cuts.push((s + (grain(s, c * 7 + i, seed) - 0.5) * 0.55) / m);
      cuts.push(1);
      const long = (c + i) % 2 ? 1.5 : 0.8;
      if (quoin && m > 4) { cuts[1] = (long * unit) / L; cuts[m - 1] = 1 - ((2.3 - long) * unit) / L; }
      // A smooth wavy line, the same for the stones above and below it.
      const level = (u, k) => {
        if (k <= 0 || k >= courses) return k <= 0 ? 0 : 1;
        const x = (u * L) / (unit * 1.7),
          j = Math.floor(x),
          t = x - j;
        return (k + (grain(j, k, seed + i) * (1 - t) + grain(j + 1, k, seed + i) * t - 0.5) * rough) / courses;
      };
      for (let s = 0; s + 1 < cuts.length; s++) {
        const [a, b] = [cuts[s], cuts[s + 1]];
        if (b - a < 0.05 / L) continue;
        const end = quoin && m > 4 && (s === 0 || s + 2 === cuts.length),
          g = detail === 3 ? 0.035 : 0.05,
          [gu, gv] = [g / L, g / (y1 - y0)],
          set = foot && (c + 0.5) / courses + (grain(s, c, seed + 11) - 0.5) * 0.16 < foot.to ? foot : null,
          tone = end && !set ? quoin : (set ?? { tones }).tones[Math.floor(grain(s, c, seed + i * 5) * (set?.tones ?? tones).length)],
          color = tint(tone, 0.9 + 0.2 * grain(s + 3, c, seed + i)),
          o = detail === 3 ? 0.03 + 0.05 * grain(s, c + 5, seed + i) : 0.03;
        const steady = (u, k) => (end ? Math.min(1, Math.max(0, k / courses)) : level(u, k));
        const q = [[a + gu, steady(a, c) + gv], [b - gu, steady(b, c) + gv], [b - gu, steady(b, c + 1) - gv], [a + gu, steady(a, c + 1) - gv]];
        if (q[2][1] - q[1][1] < 0.02 || q[3][1] - q[0][1] < 0.02) continue;
        quad4(out, slot, ...q.map(([u, v]) => at(u, v, o)), color);
      }
    }
  }
  if (cap !== null) {
    const t = rows.at(-1).ring.map(([x, z]) => f.p(x, y1, z));
    if (n === 4) quad4(out, slot, ...t, cap ?? mean);
    else capRing(out, slot, f, rows.at(-1).ring, y1, cap ?? mean);
  }
}
/** The flat top of a ring of right angles: cut into strips between its corners. */
function capRing(out, slot, f, ring, y, color) {
  const xs = [...new Set(ring.map((p) => +p[0].toFixed(3)))].sort((a, b) => a - b);
  for (let i = 0; i + 1 < xs.length; i++) {
    const m = (xs[i] + xs[i + 1]) / 2,
      hits = [];
    ring.forEach((p, j) => {
      const q = ring[(j + 1) % ring.length];
      if (Math.min(p[0], q[0]) < m && Math.max(p[0], q[0]) > m) hits.push([p, q]);
    });
    const z = ([p, q], x) => p[1] + ((q[1] - p[1]) * (x - p[0])) / (q[0] - p[0]);
    hits.sort((a, b) => z(a, m) - z(b, m));
    for (let j = 0; j + 1 < hits.length; j += 2) quad4(out, slot, f.p(xs[i], y, z(hits[j + 1], xs[i])), f.p(xs[i + 1], y, z(hits[j + 1], xs[i + 1])), f.p(xs[i + 1], y, z(hits[j], xs[i + 1])), f.p(xs[i], y, z(hits[j], xs[i])), color);
  }
}
