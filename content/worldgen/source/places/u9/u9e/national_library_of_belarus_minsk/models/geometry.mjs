/**
 * National Library of Belarus, Minsk, drawn from open sources: the mapped outline and building parts
 * (OpenStreetMap, ODbL), published figures and an open photograph from the park whose camera was solved
 * against that plan. See reference-rights/open-review.md. +Z faces the Skaryna monument and the main
 * entrance, the lift shaft stands behind; units are metres.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import fit from './exterior-fit.json' with { type: 'json' };

export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.9 },
  stone: { graph: 'stone_limestone', slot: 'trim', roughness: 0.86 },
  terrace: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.1 },
  glazing: { localRef: 'palette:#ffffff', name: 'tinted glass', slot: 'window', roughness: 0.28, metallic: 0.05 },
};
const WHITE = rgb('e6e7e3'),
  WHITE_SHADE = rgb('cfd2cf'),
  GRANITE = rgb('a7a9a4'),
  STONE = rgb('bbbdb4'),
  PALE = rgb('ebe8df'),
  ROOF = rgb('aeb3b0'),
  GLASS = rgb('6f8b9b'),
  GLASS_PALE = rgb('7f9aa9'),
  GLASS_DARK = rgb('3d5058'),
  SHADE = rgb('343d41'),
  MULLION = rgb('4d5c63'),
  SKY_GLASS = ['84b0c8', '7dabc4', '8cb7cd', '7aa6bf'].map(rgb),
  FLOOR_LINE = rgb('4a6d83'),
  OPENING = rgb('35505f'),
  LATTICE = ['6d7f82', '74878a', '66787b'].map(rgb),
  LATTICE_GAP = rgb('414f52'),
  RIB = rgb('99a8a8'),
  FRAME = rgb('c4cdce'),
  BELLY = ['38454a', '3f4c51', '323e43'].map(rgb),
  SHAFT = rgb('5f7e9f'),
  SHAFT_PALE = rgb('86a0bb'),
  SHAFT_DARK = rgb('232d38'),
  FIN = rgb('6d8797'),
  FIN_LIGHT = rgb('d4e2ea');

const FOUNDATION = fit.shell.bottom;
const DETAIL = ['sky', 'medium', 'fine', 'fine'];
/** Levels of the podium above the ground at the main entrance: two terraces, the main roof, the hall and its drum. */
const RING1 = 3.4,
  RING2 = 9,
  MAIN = 14.8,
  HALL = 12.4,
  DRUM = 16.2;
const lerp = (a, b, t) => a + (b - a) * t;
const blend = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const near = (ring, [x, z]) => ring.findIndex((p) => Math.hypot(p[0] - x, p[1] - z) < 1.2);

function inside([x, z], ring) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, az] = ring[i],
      [bx, bz] = ring[j];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) hit = !hit;
  }
  return hit;
}

/** Mapped building parts as stacked solids; the exhibition hall is cut from the main part along a chord. */
function parts(L) {
  const towers = fit.shell.towers,
    ring = (height, n = 0) => towers.filter((t) => t.height === height)[n][DETAIL[L]][0].rings[0],
    main = ring(19.2),
    i = near(main, [67.9, -16.7]),
    j = near(main, [46, -59.2]),
    list = [
      { ring: ring(4, 0), top: -1.6, kind: 'terrace' },
      { ring: ring(4, 1), top: -0.2, kind: 'terrace' },
      { ring: ring(6.4), top: RING1, kind: 'low' },
      { ring: ring(12.8), top: RING2, kind: 'middle' },
    ];
  // The mapped terrace runs under both granite pages of the entrance; it ends behind them here.
  const low = list.find((p) => p.kind === 'low');
  low.ring = low.ring.filter(([x, z]) => !(x > 11.5 && x < 15.8 && z > 78)).map(([x, z]) => (x > -11 && x < -9 && z > 72 && z < 79.5 ? [-11, z > 75 ? z - 0.31 : z] : [x, z]));
  if (i >= 0 && j > i) {
    list.push({ ring: main.slice(i, j + 1), top: HALL, kind: 'hall' });
    list.push({ ring: [...main.slice(0, i + 1), ...main.slice(j)], top: MAIN, kind: 'main' });
    list.push({ ring: ring(13.5), top: DRUM, kind: 'drum' });
  } else list.push({ ring: main, top: MAIN, kind: 'main' });
  return list;
}

const plate = (out, slot, F, u0, u1, y0, y1, d, color) => quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** Continuous band of glass with slim uprights. */
function ribbon(out, F, y0, y1, L, { step = 1.8, dark = false, margin = 0 } = {}) {
  const a = margin,
    b = F.length - margin;
  if (b - a < 0.6 || y1 - y0 < 0.4) return;
  const n = L >= 2 ? Math.max(1, Math.round((b - a) / (step * 2))) : 1;
  for (let k = 0; k < n; k++) plate(out, 'glazing', F, lerp(a, b, k / n), lerp(a, b, (k + 1) / n), y0, y1, 0.05, dark ? (k % 3 ? SHADE : GLASS_DARK) : k % 3 ? GLASS : GLASS_PALE);
  if (L < 3) return;
  const m = Math.max(1, Math.round((b - a) / step));
  for (let k = 0; k <= m; k++) {
    const u = lerp(a + 0.04, b - 0.04, k / m);
    plate(out, 'metal', F, u - 0.04, u + 0.04, y0, y1, 0.08, MULLION);
  }
  if (y1 - y0 > 2.4) plate(out, 'metal', F, a, b, lerp(y0, y1, 0.62) - 0.04, lerp(y0, y1, 0.62) + 0.04, 0.08, MULLION);
}

/** Glass curtain with transoms for the tall glass fields. */
function curtain(out, F, u0, u1, y0, y1, L, pane = 2.1) {
  const n = L >= 2 ? Math.max(1, Math.round((u1 - u0) / pane)) : 1,
    rows = L >= 2 ? Math.max(1, Math.round((y1 - y0) / 3)) : 1;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < rows; j++) plate(out, 'glazing', F, lerp(u0, u1, i / n), lerp(u0, u1, (i + 1) / n), lerp(y0, y1, j / rows), lerp(y0, y1, (j + 1) / rows), 0.05, (i * 2 + j) % 3 ? GLASS : GLASS_PALE);
  if (L < 3) return;
  for (let i = 0; i <= n; i++) plate(out, 'metal', F, lerp(u0, u1, i / n) - 0.05, lerp(u0, u1, i / n) + 0.05, y0, y1, 0.09, i % 2 ? MULLION : FRAME);
  for (let j = 1; j < rows; j++) plate(out, 'metal', F, u0, u1, lerp(y0, y1, j / rows) - 0.05, lerp(y0, y1, j / rows) + 0.05, 0.09, MULLION);
}

/** Small square openings in the white walls. */
function dots(out, F, y, L, step = 3.4, u0 = 0, u1 = F.length) {
  if (L < 3) return;
  const n = Math.floor((u1 - u0) / step);
  for (let k = 0; k < n; k++) {
    const u = u0 + ((k + 0.5) * (u1 - u0)) / n;
    plate(out, 'glazing', F, u - 0.24, u + 0.24, y - 0.24, y + 0.24, 0.04, SHADE);
  }
}

function dress(out, F, part, lo, L) {
  const [mx, , mz] = F.P(F.length / 2, 0, 0),
    toFront = mz > 30,
    sill = toFront ? 0.25 : -1.9,
    full = lo < 0;
  if (part.kind === 'terrace' || F.length < 0.5 || !L) {
    if (!L && full && F.length > 7 && (part.kind === 'hall' || (mz > 48 && mx > 24))) plate(out, 'glazing', F, 0.4, F.length - 0.4, 0.6, part.top - 1, 0.05, GLASS);
    else if (!L && F.length > 5 && part.kind !== 'terrace' && !full) ribbon(out, F, lo + 0.3, part.top - (part.kind === 'main' ? 3.6 : 1.6), 0);
    return;
  }
  if (part.kind === 'drum') return;
  if (part.kind === 'low') {
    ribbon(out, F, Math.max(sill, lo), RING1 - 1.5, L, { dark: true, step: 3 });
    return;
  }
  if (part.kind === 'middle') {
    ribbon(out, F, Math.max(sill, lo + 0.25), RING2 - 1.5, L);
    return;
  }
  if (part.kind === 'hall') {
    const arc = mx > 57 && mz > -52 && mz < -30.4 && F.length > 4;
    if (arc || (mx > 71 && mz > -30 && mz < -19)) {
      curtain(out, F, 0.05, F.length - 0.05, 0.6, HALL - 0.9, L, 2);
      if (F.length > 4) for (const t of [0.08, 0.56]) plate(out, 'glazing', F, F.length * t, F.length * (t + 0.36), -1.9, -0.3, 0.05, SHADE);
    } else if (mz < -53 && mz > -60 && F.length > 5) {
      curtain(out, F, 0.6, F.length - 0.5, 2.6, HALL - 2.6, L);
      plate(out, 'glazing', F, 0.6, F.length - 0.5, -2.6, 0.7, 0.05, SHADE);
    } else if (mz < -60) curtain(out, F, 0.05, F.length - 0.05, -2.4, HALL - 0.3, L, 1.6);
    return;
  }
  // Main part: set-back top storey over the terraces, or a wall down to the ground.
  if (!full) {
    ribbon(out, F, lo + 0.3, MAIN - 3.7, L);
    dots(out, F, MAIN - 1.5, L);
    return;
  }
  if (mz < -75) {
    // Block on the axis of the park front: glass on one half, white with small openings on the other.
    const h = F.length / 2;
    curtain(out, F, F.P(0, 0, 0)[0] > F.P(F.length, 0, 0)[0] ? 0.05 : h, F.P(0, 0, 0)[0] > F.P(F.length, 0, 0)[0] ? h : F.length - 0.05, -2, MAIN - 0.3, L, 1.95);
    for (let k = 0; k < 4; k++) dots(out, F, 12.6 - 3.4 * k, L, 3.6, h, F.length);
  } else if (mx > 65 && mz > -15 && mz < -3) curtain(out, F, 0.03, F.length - 0.03, -1.9, MAIN - 1, L, 1.2);
  else if (mz > 48 && mx > 24 && F.length > 7) curtain(out, F, 0.5, F.length - 0.5, 0.4, MAIN - 1.2, L, 2.4);
  else if (F.length > 6)
    for (const [y0, y1] of [
      [sill, RING1 - 1.5],
      [RING1 + 0.5, RING2 - 1.5],
      [RING2 + 0.5, MAIN - 3.7],
    ])
      ribbon(out, F, y0, y1, L, { margin: 0.8 });
}

function podium(out, L) {
  const list = parts(L);
  for (const part of list) {
    const others = list.filter((p) => p !== part),
      under = (F, u, d = 0.35) => {
        const [x, , z] = F.P(u, 0, d);
        return Math.max(FOUNDATION, ...others.filter((p) => inside([x, z], p.ring)).map((p) => p.top));
      },
      edges = part.ring.flatMap((b, i) => {
        // An edge is cut where the corner of another solid lies on it, and in even pieces over a round one.
        const a = part.ring[(i + part.ring.length - 1) % part.ring.length],
          F = wallFace(a, b);
        if (F.length < 0.02) return [];
        const pieces = F.length > 20 && new Set([1, 3, 5, 7].map((k) => under(F, (k * F.length) / 8))).size > 1 ? (L ? 12 : 4) : 1;
        const cuts = Array.from({ length: pieces + 1 }, (_, k) => k / pieces);
        for (const [x, z] of others.flatMap((p) => p.ring)) {
          const t = ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / F.length ** 2;
          if (t * F.length > 0.3 && (1 - t) * F.length > 0.3 && Math.hypot(x - lerp(a[0], b[0], t), z - lerp(a[1], b[1], t)) < 0.2) cuts.push(t);
        }
        cuts.sort((p, q) => p - q);
        return cuts.slice(1).flatMap((t, k) => (t - cuts[k] > 0.001 ? [[blend(a, b, cuts[k]), blend(a, b, t)]] : []));
      });
    for (const [a, b] of edges) {
      const F = wallFace(a, b),
        lo = Math.min(...[0.03, 0.5, 0.97].map((t) => under(F, t * F.length)));
      // Where a taller solid stands on the same edge its wall is the one that shows.
      if (lo >= part.top - 0.01 || under(F, F.length / 2, -0.35) > part.top) continue;
      const color = part.kind === 'terrace' ? GRANITE : WHITE;
      // The wall goes down to the foundation; the plinth below the rooms is grey.
      const plinth = part.kind === 'terrace' ? part.top : Math.max(lo, F.P(0, 0, 0)[2] > 30 ? 0.2 : -2);
      if (part.kind !== 'terrace' && plinth < part.top) quad4(out, 'wall', F.P(0, plinth, 0), F.P(F.length, plinth, 0), F.P(F.length, part.top, 0), F.P(0, part.top, 0), color);
      if (lo < plinth) quad4(out, 'terrace', F.P(0, lo, 0), F.P(F.length, lo, 0), F.P(F.length, plinth, 0), F.P(0, plinth, 0), GRANITE);
      if (L >= 2 && part.kind !== 'terrace' && F.length > 0.6) {
        plate(out, 'stone', F, 0, F.length, part.top - 0.32, part.top, 0.07, WHITE_SHADE);
        quad4(out, 'stone', F.P(0, part.top, 0.07), F.P(F.length, part.top, 0.07), F.P(F.length, part.top, 0), F.P(0, part.top, 0), WHITE_SHADE);
      }
      dress(out, F, part, lo, L);
    }
    const flat = part.ring.flat();
    const index = earcut(flat, [], 2);
    const taller = others.filter((p) => p.top > part.top),
      hidden = (p) => taller.some((q) => inside(p, q.ring)),
      flatRoof = (a, b, c) => {
        // Small pieces near the taller solids, so that what lies under them can be left out.
        const sides = [[a, b, c], [b, c, a], [c, a, b]].map(([p, q, r]) => [Math.hypot(p[0] - q[0], p[1] - q[1]), p, q, r]).sort((p, q) => q[0] - p[0]);
        const [long, p, q, r] = sides[0];
        if (L && long > [0, 14, 12, 6][L]) {
          const m = blend(p, q, 0.5);
          flatRoof(p, m, r);
          flatRoof(m, q, r);
          return;
        }
        if (L && [a, b, c, blend(a, b, 0.5), blend(b, c, 0.5), blend(c, a, 0.5), [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3]].every(hidden)) return;
        tri(out, 'terrace', ...[a, b, c].map(([x, z]) => [x, part.top, z]), part.kind === 'terrace' ? STONE : ROOF);
      };
    for (let i = 0; i < index.length; i += 3) flatRoof(...index.slice(i, i + 3).map((n) => part.ring[n]));
  }
}

function graniteBook(out, x, z, side, L) {
  const at = (dx, y, dz) => [x + side * dx, y, z + dz],
    a = at(0, -0.1, 1),
    b = at(1.5, -0.1, 1.9),
    c = at(2.13, -0.1, -5.5),
    d = at(0.46, -0.1, -6.24),
    t0 = at(0.48, 8.78, 0.8),
    t1 = at(1.98, 8.56, 1.7),
    t2 = at(2.61, 11.98, -5.7),
    t3 = at(0.94, 12.26, -6.44),
    face = (corners, color) => quad4(out, 'stone', ...(side > 0 ? corners : corners.toReversed()), color);
  face([b, a, t0, t1], GRANITE);
  face([c, b, t1, t2], STONE);
  face([d, c, t2, t3], GRANITE);
  face([a, d, t3, t0], PALE);
  face([t1, t0, t3, t2], PALE);
  const under = ([px, , pz]) => [px, FOUNDATION, pz];
  for (const [p, q] of [[b, a], [c, b], [d, c], [a, d]]) face([under(p), under(q), q, p], GRANITE);
  if (L < 2) return;
  for (let i = 1; i < 6; i++) {
    const y0 = i / 7,
      y1 = y0 + 0.05,
      low = blend(a, d, 0.17),
      top = blend(t0, t3, 0.17),
      low2 = blend(a, d, 0.82),
      top2 = blend(t0, t3, 0.82);
    face(
      [blend(low, top, y0), blend(low2, top2, y0), blend(low2, top2, y1), blend(low, top, y1)].map((p) => [p[0] - side * 0.05, p[1], p[2] + 0.02]),
      STONE,
    );
  }
}

/** Main entrance: doors in a recess behind three steps, between two leaning granite pages. */
function entrance(out, L) {
  // The door wall stands just before the curved wall of the terrace above it.
  const { x0, x1, threshold: t, face: front, toe } = fit.entry,
    recess = fit.entry.recess + 0.6,
    door = facade([0, recess], [1, 0]),
    canopy = facade([0, 79.4], [1, 0]),
    from = 75.98,
    foot = -0.12,
    steps = L >= 2 ? 3 : 1;
  fbox(out, 'stone', door, x0, x1, t, 6.12, -0.43, 0.17, PALE);
  for (let i = 0; i < 10; i++) {
    const a = x0 + 0.4 + (i * (x1 - x0 - 0.8)) / 10,
      b = x0 + 0.4 + ((i + 0.93) * (x1 - x0 - 0.8)) / 10;
    plate(out, 'glazing', door, a, b, t, 4.83, 0.19, i % 3 ? GLASS : GLASS_DARK);
    if (L >= 2) plate(out, 'metal', door, a, b, 3.95, 4.03, 0.21, MULLION);
  }
  fbox(out, 'stone', canopy, x0, x1, 6.04, 6.42, -6.5, 0.05, PALE);
  fbox(out, 'metal', canopy, x0 + 0.31, x1 - 0.31, 5.69, 6.04, -1.2, 0.02, MULLION);
  for (const side of [-1, 1]) graniteBook(out, side < 0 ? x0 + 0.36 : x1 - 0.36, front - 1.89, side, L);
  quad4(out, 'terrace', [x0, t, from], [x1, t, from], [x1, t, recess], [x0, t, recess], GRANITE);
  for (let k = 0; k < steps; k++) {
    const y1 = lerp(t, foot, (k + 1) / steps),
      y0 = lerp(t, foot, k / steps),
      z0 = lerp(from, toe, k / steps),
      z1 = lerp(from, toe, (k + 1) / steps);
    quad4(out, 'terrace', [x0, y1, z0], [x1, y1, z0], [x1, y0, z0], [x0, y0, z0], GRANITE);
    quad4(out, 'terrace', [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], STONE);
    for (const [x, w] of [[x0, -1], [x1, 1]]) {
      const cheek = [[x, FOUNDATION, z0], [x, FOUNDATION, z1], [x, y1, z1], [x, y1, z0]];
      quad4(out, 'terrace', ...(w > 0 ? cheek.toReversed() : cheek), GRANITE);
    }
  }
  quad4(out, 'terrace', [x0, FOUNDATION, toe], [x1, FOUNDATION, toe], [x1, foot, toe], [x0, foot, toe], GRANITE);
}

/** The book store: a regular rhombicuboctahedron, eighteen squares and eight triangles, sunk into the podium. */
const HALF = fit.top.a,
  REACH = HALF * (1 + Math.SQRT2),
  CROWN = fit.top.top,
  UPPER = CROWN - (REACH - HALF),
  LOWER = UPPER - 2 * HALF,
  COS = Math.cos(fit.top.turn),
  SIN = Math.sin(fit.top.turn),
  turned = ([x, z], y) => [fit.top.center[0] + COS * x - SIN * z, y, fit.top.center[1] + SIN * x + COS * z],
  OCTAGON = [
    [HALF, REACH],
    [REACH, HALF],
    [REACH, -HALF],
    [HALF, -REACH],
    [-HALF, -REACH],
    [-REACH, -HALF],
    [-REACH, HALF],
    [-HALF, REACH],
  ],
  inner = ([x, z]) => [Math.sign(x) * HALF, Math.sign(z) * HALF];

/** Facet frame: `u` in metres from the middle of the row, `v` from 0 at the low edge to 1 at the high edge. */
function facet(lowLeft, lowRight, highRight, highLeft) {
  const width = (a, b) => Math.hypot(...a.map((v, i) => v - b[i])),
    w0 = width(lowLeft, lowRight),
    w1 = width(highLeft, highRight),
    m0 = blend(lowLeft, lowRight, 0.5),
    m1 = blend(highLeft, highRight, 0.5),
    along = (w0 > w1 ? [lowLeft, lowRight, w0] : [highLeft, highRight, w1]).reduce((p, q) => (Array.isArray(q) ? q.map((v, i) => v - p[i]) : p.map((v) => v / q))),
    up = m1.map((v, i) => v - m0[i]),
    n = [along[1] * up[2] - along[2] * up[1], along[2] * up[0] - along[0] * up[2], along[0] * up[1] - along[1] * up[0]],
    size = Math.hypot(...n),
    normal = n.map((v) => v / size);
  return {
    half: (v) => lerp(w0, w1, v) / 2,
    P: (u, v, d = 0) => blend(m0, m1, v).map((q, i) => q + along[i] * u + normal[i] * d),
    w0,
    w1,
  };
}
function row(out, slot, F, v0, v1, inset, d, color, steps = 1) {
  const a = F.half(v0) - inset,
    b = F.half(v1) - inset;
  if (a <= 0 && b <= 0) return;
  for (let i = 0; i < steps; i++) {
    const s = (h, t) => Math.max(0, h) * (2 * t - 1),
      q = [F.P(s(a, i / steps), v0, d), F.P(s(a, (i + 1) / steps), v0, d), F.P(s(b, (i + 1) / steps), v1, d), F.P(s(b, i / steps), v1, d)],
      shade = Array.isArray(color[0]) ? color[i % color.length] : color;
    if (b <= 0) tri(out, slot, q[0], q[1], q[2], shade);
    else if (a <= 0) tri(out, slot, q[0], q[2], q[3], shade);
    else quad4(out, slot, ...q, shade);
  }
}

function crystal(out, L) {
  for (let k = 0; k < 8; k++) {
    const p = OCTAGON[k],
      q = OCTAGON[(k + 1) % 8],
      side = facet(turned(p, LOWER), turned(q, LOWER), turned(q, UPPER), turned(p, UPPER)),
      slope = facet(turned(p, UPPER), turned(q, UPPER), turned(inner(q), CROWN), turned(inner(p), CROWN)),
      cut = (LOWER - (MAIN - 0.4)) / (REACH - HALF),
      belly = facet(blend(turned(p, LOWER), turned(inner(p), LOWER - (REACH - HALF)), cut), blend(turned(q, LOWER), turned(inner(q), LOWER - (REACH - HALF)), cut), turned(q, LOWER), turned(p, LOWER));
    // Eight floors of pale blue glass.
    row(out, 'metal', side, 0, 1, 0, 0, L ? FLOOR_LINE : SKY_GLASS[k % 2]);
    if (L)
      for (let f = 0; f < 8; f++) {
        const v0 = (f + 0.13) / 8,
          v1 = (f + 0.97) / 8,
          w = side.w0 / 2;
        row(out, 'glazing', side, v0, v1, 0.25, 0.05, L >= 2 ? SKY_GLASS : SKY_GLASS[(f + k) % 2], L >= 3 ? 9 : L === 2 ? 3 : 1);
        if (L < 2) continue;
        const all = [0, 3, 4, 7].includes(f);
        for (let i = 0; i < 8; i++) {
          if (!all && ![0, 3, 4, 7].includes(i)) continue;
          const u = -w + 1.6 + (i * (2 * w - 3.2)) / 7;
          quad4(out, 'glazing', side.P(u - 0.5, lerp(v0, v1, 0.18), 0.09), side.P(u + 0.5, lerp(v0, v1, 0.18), 0.09), side.P(u + 0.5, lerp(v0, v1, 0.86), 0.09), side.P(u - 0.5, lerp(v0, v1, 0.86), 0.09), OPENING);
        }
        if (L >= 3)
          for (let i = 1; i < 20; i++) {
            const u = -w + (i * 2 * w) / 20;
            quad4(out, 'metal', side.P(u - 0.035, v0, 0.08), side.P(u + 0.035, v0, 0.08), side.P(u + 0.035, v1, 0.08), side.P(u - 0.035, v1, 0.08), FLOOR_LINE);
          }
      }
    // Six bands of glass under a slanting lattice.
    row(out, 'metal', slope, 0, 1, 0, 0, L ? LATTICE_GAP : LATTICE[k % 3]);
    if (L)
      for (let f = 0; f < 6; f++) row(out, 'glazing', slope, (f + 0.1) / 6, (f + 0.9) / 6, 0.45, 0.05, LATTICE[(f + k) % 3]);
    if (L >= 2) {
      const step = L >= 3 ? 1.35 : 2.7,
        grow = (slope.w0 - slope.w1) / 2;
      for (let u = -slope.w0 / 2 + step; u < slope.w0 / 2 - 0.2; u += step) {
        const end = grow > 0.1 ? Math.min(0.985, (slope.w0 / 2 - Math.abs(u) - 0.3) / grow) : 0.985;
        if (end > 0.05) quad4(out, 'metal', slope.P(u - 0.07, 0.015, 0.12), slope.P(u + 0.07, 0.015, 0.12), slope.P(u + 0.07, end, 0.12), slope.P(u - 0.07, end, 0.12), RIB);
      }
    }
    // Dark glass below, down to the roof of the podium.
    row(out, 'glazing', belly, 0, 1, 0, 0, BELLY[k % 3]);
    if (L >= 2) for (let f = 1; f < 4; f++) row(out, 'metal', belly, f / 4 - 0.004, f / 4 + 0.004, 0, 0.05, GLASS_DARK);
    if (L) {
      const w = side.w0 / 2,
        beam = L >= 2 ? 0.22 : 0.3;
      quad4(out, 'metal', side.P(-w, 1 - beam / 27, 0.1), side.P(w, 1 - beam / 27, 0.1), side.P(w, 1, 0.14), side.P(-w, 1, 0.14), FRAME);
      if (L >= 2)
        for (const s of [-1, 1]) {
          const e = (v, i) => s * (slope.half(v) - i);
          const strip = [slope.P(e(0, 0), 0, 0.14), slope.P(e(0, 0.3), 0, 0.14), slope.P(e(1, slope.w1 > 0.1 ? 0.3 : 0), 1, 0.14), slope.P(e(1, 0), 1, 0.14)];
          const edge = slope.w1 > 0.1 ? strip : strip.slice(0, 3);
          fan(out, 'metal', s < 0 ? edge : edge.toReversed(), FRAME);
        }
    }
  }
  // Roof terrace with its parapet up to the published height.
  const roof = [OCTAGON[0], OCTAGON[2], OCTAGON[4], OCTAGON[6]].map(inner),
    corners = roof.map((p) => turned(p, CROWN));
  fan(out, 'metal', corners, ROOF);
  if (L)
    for (let k = 0; k < 4; k++) {
      const [ax, , az] = corners[k],
        [bx, , bz] = corners[(k + 1) % 4],
        F = wallFace([ax, az], [bx, bz]);
      fbox(out, 'metal', F, 0, F.length, CROWN - 0.05, CROWN + (L >= 2 ? 0.3 : 0.77), -0.25, 0.02, FRAME);
      if (L < 2) continue;
      fbox(out, 'metal', F, 0, F.length, CROWN + 0.69, CROWN + 0.77, -0.16, -0.08, FRAME);
      const n = L >= 3 ? 14 : 5;
      for (let i = 0; i <= n; i++) fbox(out, 'metal', F, (i / n) * (F.length - 0.08), (i / n) * (F.length - 0.08) + 0.08, CROWN + 0.3, CROWN + 0.7, -0.16, -0.08, FRAME);
    }
}

/** Glass lift shaft behind the crystal and the wall-like bridge that joins it to the roof terrace. */
const SHAFT_TOP = 77.2,
  BRIDGE_TOP = 71.6;
const MAPPED_SHAFT = [
    [-12.06, -21.16],
    [-13.48, -22.74],
    [-15.16, -24.63],
    [-16.15, -23.69],
    [-18.65, -23.62],
    [-20.69, -22.68],
    [-21.84, -20.64],
    [-21.97, -18.26],
    [-20.85, -16.16],
    [-18.8, -14.89],
    [-16.48, -14.81],
    [-14.4, -15.9],
    [-13.11, -17.83],
    [-13.15, -20.15],
  ],
  CORE = [-17.3, -19.3],
  shaftRing = MAPPED_SHAFT.map(([x, z]) => [CORE[0] + (x - CORE[0]) * 1.14, CORE[1] + (z - CORE[1]) * 1.14]);

function shaft(out, L) {
  const ring = L >= 1 ? shaftRing : [0, 2, 4, 6, 8, 10, 12].map((i) => shaftRing[i]),
    turn = ring.reduce((s, [x, z], i) => s + x * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * z, 0),
    walls = turn > 0 ? ring.toReversed() : ring;
  for (const [i, a] of walls.entries()) {
    const b = walls[(i + 1) % walls.length],
      F = wallFace(a, b),
      [mx, , mz] = F.P(F.length / 2, 0, 0),
      slot = mx > -13.5 && mz > -21.5 && mz < -17.5;
    quad4(out, slot ? 'metal' : 'glazing', F.P(0, MAIN - 0.3, 0), F.P(F.length, MAIN - 0.3, 0), F.P(F.length, SHAFT_TOP, 0), F.P(0, SHAFT_TOP, 0), slot ? SHAFT_DARK : i % 2 ? SHAFT : SHAFT_PALE);
    if (L < 2 || slot) continue;
    const n = Math.max(1, Math.round(F.length / (L >= 3 ? 0.9 : 1.8)));
    for (let k = 0; k < n; k++) plate(out, 'metal', F, ((k + 0.5) * F.length) / n - 0.06, ((k + 0.5) * F.length) / n + 0.06, MAIN, SHAFT_TOP - 0.2, 0.06, k % 2 ? SHAFT_PALE : SHAFT);
    if (L >= 3) for (let y = MAIN + 3.42; y < SHAFT_TOP - 1; y += 3.42) plate(out, 'metal', F, 0, F.length, y - 0.06, y + 0.06, 0.08, SHAFT_DARK);
    plate(out, 'metal', F, 0, F.length, SHAFT_TOP - 0.35, SHAFT_TOP, 0.09, FRAME);
  }
  const index = earcut(ring.flat(), [], 2);
  for (let i = 0; i < index.length; i += 3) tri(out, 'metal', ...index.slice(i, i + 3).map((n) => [ring[n][0], SHAFT_TOP, ring[n][1]]), ROOF);
  // The bridge: two glass walls over the slanting facet, 1.86 m apart, level with the terrace.
  const away = [CORE[0] - fit.top.center[0], CORE[1] - fit.top.center[1]],
    s = Math.hypot(...away),
    d = away.map((v) => v / s),
    cross = [-d[1], d[0]],
    mid = [-14.6 - fit.top.center[0], -15.8 - fit.top.center[1]],
    offset = mid[0] * cross[0] + mid[1] * cross[1],
    at = (r, w, y) => [fit.top.center[0] + d[0] * r + cross[0] * w, y, fit.top.center[1] + d[1] * r + cross[1] * w],
    r0 = HALF + (CROWN - BRIDGE_TOP) - 0.1,
    r1 = 34.4,
    low = (r) => CROWN - (r - HALF) - 0.3;
  for (const w of [-0.93, 0.93]) {
    const side = offset + w,
      corner = [at(r0, side, BRIDGE_TOP), at(r0, side, low(r0)), at(r1, side, low(r1)), at(r1, side, BRIDGE_TOP)];
    fan(out, 'glazing', w > 0 ? corner : corner.toReversed(), FIN);
    if (L < 2) continue;
    for (let j = 0; j < 5; j++) {
      const y = BRIDGE_TOP - 1.9 - j * 3.42;
      for (let r = r1 - 3; r > HALF + (CROWN - y) + 1.4; r -= 1.9) {
        const o = side + Math.sign(w) * 0.04,
          pane = [at(r - 0.35, o, y - 0.55), at(r + 0.35, o, y - 0.55), at(r + 0.35, o, y + 0.55), at(r - 0.35, o, y + 0.55)];
        quad4(out, 'glazing', ...(w > 0 ? pane : pane.toReversed()), FIN_LIGHT);
      }
    }
  }
  quad4(out, 'metal', at(r0, offset - 0.93, BRIDGE_TOP), at(r0, offset + 0.93, BRIDGE_TOP), at(r1, offset + 0.93, BRIDGE_TOP), at(r1, offset - 0.93, BRIDGE_TOP), FRAME);
}

function build(out, L) {
  podium(out, L);
  entrance(out, L);
  crystal(out, L);
  shaft(out, L);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -1, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -1, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -1, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -1 });
