/**
 * Kwame Nkrumah Mausoleum: marble fins that flare at the foot like an upturned sword. Four fins
 * leave each flank and two each front; low walls, arches and black stars join them over a dark
 * chamber. Curve and heights are measured on an open photograph, scaled by the mapped island.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.6 },
  smooth: { slot: 'wall', graph: 'stone_marble', roughness: 0.62 },
  deck: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  dark: { slot: 'trim', graph: 'metal_painted', roughness: 0.7 },
};
const marble = rgb('a3a9ad'),
  light = rgb('b3b8bb'),
  louvre = rgb('8d8a80'),
  paving = rgb('b39c86'),
  curb = rgb('c9c4b8'),
  shade = rgb('2b2d2c'),
  black = rgb('1f2122');

/** The deck stands over the highest ground of the mapped island; the pool lies round it. */
const DECK = 1.05,
  FOOT = -1.9;
/** Outer edge of a flank fin, [metres from the axis, metres above the deck], top to tip. */
const CURVE = [
  [3.75, 14.45],
  [3.94, 12.7],
  [4.09, 11.5],
  [4.36, 10.1],
  [4.6, 9],
  [4.93, 7.75],
  [5.35, 6.5],
  [5.83, 5.27],
  [6.31, 4.34],
  [6.96, 3.41],
  [7.5, 2.79],
  [8.15, 2.17],
  [8.79, 1.55],
  [8.93, 1.4],
];
const COARSE = [0, 3, 5, 7, 9, 11, 13];
const STAND = 8.1;
const ROOF = 8.06;
const ARCH = { at: 4.3, r: 0.52, spring: 2.6 };
/** Fins by side: which slots across it they fill, and where their inner edge is. */
const FLANK = { shift: 0, inner: 2.5, fins: [-3.15, -1.05, 1.05, 3.15], half: 0.35 };
const FRONT = { shift: 0.4, inner: 2.95, fins: [-0.625, 0.625], half: 0.325 };

/** (u outward, h above the deck, t across) on one of the four sides. */
function side(kind, sign) {
  return kind === FLANK
    ? { p: (u, h, t) => [sign * u, h + DECK, t], n: (u, h, t) => [sign * u, h, t] }
    : { p: (u, h, t) => [t, h + DECK, sign * u], n: (u, h, t) => [t, h, sign * u] };
}
/** A flat face that looks along `n`, whichever way its points run. */
function face(out, slot, points, n, color) {
  const kept = points.filter((p, i) => {
    const q = points[(i + 1) % points.length];
    return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > 1e-6;
  });
  if (kept.length < 3) return;
  let normal = normalFor(kept[0], kept[1], kept[2]);
  if (normal[0] * n[0] + normal[1] * n[1] + normal[2] * n[2] < 0) {
    kept.reverse();
    normal = normalFor(kept[0], kept[1], kept[2]);
  }
  const flat =
    Math.abs(normal[1]) > 0.7
      ? (p) => [p[0], p[2]]
      : Math.abs(normal[0]) > Math.abs(normal[2])
        ? (p) => [p[2], p[1]]
        : (p) => [p[0], p[1]];
  out.addConvexPolygon(slot, 'palette:#ffffff', kept, normal, flat, color);
}
/** A block given as ranges on a side. */
function block(out, s, slot, [u0, u1], [h0, h1], [t0, t1], color) {
  const f = (a, b, c, d, n) => face(out, slot, [a, b, c, d].map((q) => s.p(...q)), s.n(...n), color);
  f([u1, h0, t0], [u1, h0, t1], [u1, h1, t1], [u1, h1, t0], [1, 0, 0]);
  f([u0, h0, t0], [u0, h0, t1], [u0, h1, t1], [u0, h1, t0], [-1, 0, 0]);
  f([u0, h1, t0], [u1, h1, t0], [u1, h1, t1], [u0, h1, t1], [0, 1, 0]);
  f([u0, h0, t0], [u1, h0, t0], [u1, h0, t1], [u0, h0, t1], [0, -1, 0]);
  f([u0, h0, t0], [u1, h0, t0], [u1, h1, t0], [u0, h1, t0], [0, 0, -1]);
  f([u0, h0, t1], [u1, h0, t1], [u1, h1, t1], [u0, h1, t1], [0, 0, 1]);
}
const curveOf = (kind, detail) =>
  (detail ? CURVE : COARSE.map((i) => CURVE[i])).map(([u, h]) => [u + kind.shift, h]);
/** Interpolate the second of a list of pairs by the first, or the first by the second. */
function lookup(list, value, from, to) {
  for (let i = 1; i < list.length; i++) {
    const a = list[i - 1],
      b = list[i];
    if ((value - a[from]) * (value - b[from]) <= 0 && a[from] !== b[from])
      return a[to] + ((b[to] - a[to]) * (value - a[from])) / (b[from] - a[from]);
  }
  const first = Math.abs(value - list[0][from]) < Math.abs(value - list.at(-1)[from]);
  return first ? list[0][to] : list.at(-1)[to];
}

/** One fin: the flaring outline, an arch near its root, a tip that hangs over the pool. */
function fin(out, s, kind, slot, detail) {
  const curve = curveOf(kind, detail),
    t0 = slot - kind.half,
    t1 = slot + kind.half;
  const tip = curve.at(-1),
    stand = STAND + kind.shift;
  const arch = detail ? { ...ARCH, at: ARCH.at + kind.shift } : undefined;
  const cuts = [kind.inner, stand, ...curve.map(([u]) => u)];
  const steps = [0, 0, 6, 12][detail];
  if (detail === 1) cuts.push(arch.at - arch.r, arch.at, arch.at + arch.r);
  for (let i = 0; steps && i <= steps; i++) cuts.push(arch.at - arch.r * Math.cos((Math.PI * i) / steps));
  const us = [...new Set(cuts.map((u) => +u.toFixed(5)))].sort((a, b) => a - b);
  const top = (u) => (u <= curve[0][0] ? curve[0][1] : lookup(curve, u, 0, 1));
  const low = (u) => {
    if (u > stand) return (tip[1] * (u - stand)) / (tip[0] - stand);
    return FOOT - DECK;
  };
  const vault = (u) => arch.spring + Math.sqrt(Math.max(0, arch.r ** 2 - (u - arch.at) ** 2));
  for (let i = 1; i < us.length; i++) {
    const a = us[i - 1],
      b = us[i],
      mid = (a + b) / 2;
    const open = arch && Math.abs(mid - arch.at) < arch.r;
    const la = open ? vault(a) : a === stand ? 0 : low(a),
      lb = open ? vault(b) : low(b);
    for (const [t, n] of [
      [t0, -1],
      [t1, 1],
    ])
      face(
        out,
        'marble',
        [s.p(a, la, t), s.p(b, lb, t), s.p(b, top(b), t), s.p(a, top(a), t)],
        s.n(0, 0, n),
        marble,
      );
    if (open)
      face(
        out,
        'marble',
        [s.p(a, la, t0), s.p(b, lb, t0), s.p(b, lb, t1), s.p(a, la, t1)],
        s.n(arch.at - mid, -1, 0),
        marble,
      );
  }
  if (arch)
    for (const sign of [-1, 1]) {
      const u = arch.at + sign * arch.r;
      face(
        out,
        'marble',
        [s.p(u, 0, t0), s.p(u, arch.spring, t0), s.p(u, arch.spring, t1), s.p(u, 0, t1)],
        s.n(-sign, 0, 0),
        marble,
      );
    }
  const edge = (a, b, n) =>
    face(out, 'marble', [s.p(...a, t0), s.p(...b, t0), s.p(...b, t1), s.p(...a, t1)], s.n(...n, 0), light);
  for (let i = 1; i < curve.length; i++) edge(curve[i - 1], curve[i], [1, 0.5]);
  edge([kind.inner, curve[0][1]], curve[0], [0, 1]);
  edge([kind.inner, 0], [kind.inner, curve[0][1]], [-1, 0]);
  edge(tip, [stand, 0], [1, -1]);
  edge([stand, 0], [stand, FOOT - DECK], [1, 0]);
}

/** The wall between two fins follows their curve, set back behind the edges. */
function apron(out, s, kind, t0, t1, ledge, bottom, detail) {
  const curve = curveOf(kind, detail);
  const back = (h) => lookup([[ledge, 0.95], [6.6, 0.42], [5, 0.2], [0, 0.14]], h, 0, 1);
  const at = (h) => [lookup(curve, h, 1, 0) - back(h), h];
  const hs = [ledge, ...curve.map(([, h]) => h).filter((h) => h < ledge - 0.4 && h > bottom + 0.2), bottom];
  const pts = hs.map(at);
  const strip = (a, b, n, slot, color) =>
    face(out, slot, [s.p(...a, t0), s.p(...b, t0), s.p(...b, t1), s.p(...a, t1)], s.n(...n, 0), color);
  for (let i = 1; i < pts.length; i++) strip(pts[i - 1], pts[i], [1, 0.6], 'marble', marble);
  strip([kind.inner, ledge], pts[0], [0, 1], 'smooth', light);
  const end = pts.at(-1);
  if (kind === FRONT) {
    // The door between the two front fins.
    const jamb = 5.5,
      wall = 3.4;
    strip(end, [jamb, bottom], [0, -1], 'smooth', marble);
    strip([jamb, bottom], [jamb, 3.25], [-1, 0], 'smooth', marble);
    strip([jamb, 3.25], [wall, 3.25], [0, -1], 'smooth', marble);
    strip([wall, 0], [wall, 3.25], [1, 0], 'dark', shade);
    return;
  }
  const inside = 6.9;
  strip(end, [inside + 0.4, bottom - 0.2], [0, -1], 'smooth', marble);
  strip([inside + 0.4, 0], [inside + 0.4, bottom - 0.2], [1, 0], 'dark', shade);
  if (!detail) return;
  // The passage through the arches runs behind this wall.
  const lining = [
    [inside, 0],
    [inside, 2.2],
    [at(4)[0] - 0.3, 4],
    [at(6)[0] - 0.3, 6],
    [at(7.6)[0] - 0.25, 7.6],
  ];
  for (let i = 1; i < lining.length; i++) strip(lining[i - 1], lining[i], [-1, -0.3], 'dark', shade);
  strip([kind.inner, 7.6], lining.at(-1), [0, -1], 'dark', shade);
}

/** A pierced wall across a gap: `spans(e)` lists the solid heights where the opening rises by e. */
function pierced(out, s, [u0, u1], t0, t1, r, spans, detail) {
  const mid = (t0 + t1) / 2,
    n = [0, 2, 6, 10][detail];
  const ts = [t0, ...Array.from({ length: n + 1 }, (_, i) => mid - r * Math.cos((Math.PI * i) / n)), t1];
  const rise = (t) => Math.sqrt(Math.max(0, r * r - (t - mid) ** 2));
  for (let i = 1; i < ts.length; i++) {
    const a = ts[i - 1],
      b = ts[i];
    if (b - a < 1e-6) continue;
    const solid = Math.abs((a + b) / 2 - mid) < r ? spans(rise(a)).map((q, k) => [q, spans(rise(b))[k]]) : [[spans(null)[0], spans(null)[0]]];
    for (const [[a0, a1], [b0, b1]] of solid) {
      for (const [u, d] of [
        [u1, 1],
        [u0, -1],
      ])
        face(out, 'marble', [s.p(u, a0, a), s.p(u, b0, b), s.p(u, b1, b), s.p(u, a1, a)], s.n(d, 0, 0), marble);
      face(out, 'marble', [s.p(u0, a1, a), s.p(u0, b1, b), s.p(u1, b1, b), s.p(u1, a1, a)], s.n(0, 1, 0), light);
      face(out, 'marble', [s.p(u0, a0, a), s.p(u0, b0, b), s.p(u1, b0, b), s.p(u1, a0, a)], s.n(0, -1, 0), marble);
    }
  }
  // Reveals of the straight parts, from arch to arch.
  const [[base, top]] = spans(null);
  for (const sign of [-1, 1]) {
    const t = mid + sign * r,
      list = [[base, base], ...spans(0)];
    list.forEach(([, h1], i) => {
      const next = list[i + 1]?.[0] ?? top;
      if (next - h1 > 0.05)
        face(out, 'marble', [s.p(u0, h1, t), s.p(u1, h1, t), s.p(u1, next, t), s.p(u0, next, t)], s.n(0, 0, -sign), marble);
    });
  }
}
/** Upper bridges with an open cup, a round-ended window and an arched window under it. */
const upper = (r, sill) => (e) =>
  e === null
    ? [[sill, 14.2]]
    : [
        [sill, ROOF],
        [9.33 - r + e, 9.9 + r - e],
        [11.55 - r + e, 12.25 + r - e],
      ].filter(([a, b]) => b - a > 1e-6);
const ledges = (r) => (e) => (e === null ? [[ROOF, 14.2]] : upper(r, ROOF)(e));
const whole = (r) => (e) => {
  if (e === null) return [[0, 14.2]];
  const [, ...rest] = upper(r, 5.5)(e);
  return [[0.45 + e, 1.78 + r - e], [5.5, ROOF], ...rest];
};

function star(out, s, u, h, t, r) {
  const ring = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI * i) / 5,
      q = i % 2 ? r * 0.382 : r;
    return [t + q * Math.sin(a), h + q * Math.cos(a)];
  });
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % 10];
    face(out, 'dark', [s.p(u, h, t), s.p(u, a[1], a[0]), s.p(u, b[1], b[0])], s.n(1, 0, 0), black);
  });
}

function mausoleum(out, detail) {
  const flat = side(FLANK, 1);
  // The paved island, then the dark chamber under its marble roof.
  const island = [
    [-8.13, 8.64],
    [8.01, 8.67],
    [8.59, -9.11],
    [-8.48, -8.93],
  ];
  face(out, 'deck', island.map(([x, z]) => [x, DECK, z]), [0, 1, 0], paving);
  island.forEach((a, i) => {
    const b = island[(i + 1) % 4],
      n = [a[0] + b[0], 0, a[1] + b[1]];
    face(
      out,
      'deck',
      [
        [a[0], FOOT, a[1]],
        [b[0], FOOT, b[1]],
        [b[0], DECK, b[1]],
        [a[0], DECK, a[1]],
      ],
      n,
      curb,
    );
  });
  block(out, flat, 'dark', [-2.5, 2.5], [0, 7.85], [-2.88, 2.88], shade);
  block(out, flat, 'smooth', [-2.5, 2.5], [7.85, ROOF], [-2.95, 2.95], light);

  for (const kind of [FLANK, FRONT])
    for (const sign of [-1, 1]) {
      const s = side(kind, sign);
      for (const slot of kind.fins) fin(out, s, kind, slot, detail);
      const gaps = kind.fins.slice(1).map((t, i) => [kind.fins[i] + kind.half, t - kind.half]);
      for (const [t0, t1] of gaps)
        apron(out, s, kind, t0, t1, kind === FRONT ? 8.45 : ROOF, kind === FRONT ? 2.2 : 1.45, detail);
      // Between the middle fins: the star panel at the top and one beam under it.
      const [t0, t1] = gaps[kind === FRONT ? 0 : 1],
        u = 3.05 + kind.shift,
        t = (t0 + t1) / 2;
      block(out, s, 'smooth', [u, u + 0.4], [12.85, 13.8], [t0, t1], marble);
      block(out, s, 'smooth', [u, u + 0.4], [10.45, 11.2], [t0, t1], marble);
      if (detail) star(out, s, u + 0.44, 13.32, t, kind === FRONT ? 0.27 : 0.38);
      if (kind === FLANK)
        for (const [g0, g1] of [gaps[0], gaps[2]]) {
          if (detail) pierced(out, s, [2.75, 3.15], g0, g1, 0.55, ledges(0.55), detail);
          else block(out, s, 'marble', [2.75, 3.15], [9.5, 12], [g0, g1], marble);
        }
      else
        for (const at of [-1.725, 1.725]) {
          const g0 = at - 0.775,
            g1 = at + 0.775;
          if (!detail) {
            block(out, s, 'marble', [2.95, 3.3], [0, ROOF], [g0, g1], marble);
            block(out, s, 'marble', [2.95, 3.3], [9.5, 12], [g0, g1], marble);
            continue;
          }
          pierced(out, s, [2.95, 3.3], g0, g1, 0.62, whole(0.62), detail);
          const slats = detail > 1 ? 8 : 4;
          for (let i = 0; i < slats; i++) {
            const h = 5.42 - ((i + 1) * 3.3) / slats;
            block(out, s, 'smooth', [2.97, 3.2], [h, h + (detail > 1 ? 0.2 : 0.4)], [at - 0.62, at + 0.62], louvre);
          }
        }
    }
}
export const buildSkyline = (out) => mausoleum(out, 0);
export const buildDistrict = (out) => mausoleum(out, 1);
export const buildStreet = (out) => mausoleum(out, 2);
export const buildCloseup = (out) => mausoleum(out, 3);
