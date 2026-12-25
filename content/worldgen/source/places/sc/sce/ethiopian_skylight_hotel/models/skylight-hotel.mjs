/**
 * The second phase of the Ethiopian Skylight Hotel (blocks C, D and E, 2023) as open photographs
 * show it: three room wings of cream and terracotta on one terracotta base, deep square window
 * niches with colored cheeks, a glazed lobby in the corner between two wings behind a curved
 * canopy, and two yellow mushroom canopies.
 */
import {
  abox,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.86 },
  panel: { graph: 'plaster_lime', slot: 'wall', metallic: 0, roughness: 0.82 },
  roof: { graph: 'membrane', slot: 'roof', metallic: 0, roughness: 0.92 },
  trim: { graph: 'metal_painted', slot: 'trim', metallic: 0.1, roughness: 0.6 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'hotel glass',
    slot: 'window',
    metallic: 0.12,
    roughness: 0.24,
  },
};
const cream = rgb('d0c3a4'),
  terracotta = rgb('c27147'),
  orange = rgb('d67a3a'),
  yellow = rgb('d9b04c'),
  disc = rgb('dfc06a'),
  screen = rgb('b9b19d'),
  joint = rgb('9a8f78'),
  stone = rgb('a8a39a'),
  gravel = rgb('a39f95'),
  paving = rgb('b0a69a'),
  louver = rgb('6f655a'),
  pane = rgb('6f8c92'),
  dark = rgb('2c3a3e'),
  white = rgb('e6e4dc'),
  maroon = rgb('6d2233');
const tint = (c, k) => c.map((v) => v * k);
const REF = 'palette:#ffffff';

/** Mapped outline, meters east and south of the anchor. */
const A = [-18.4, -63.7],
  B = [28.6, -35.2],
  C = [44.1, -22.5],
  D = [52, -5.7],
  E = [61.1, 53.5],
  F = [-13.9, 62.7],
  G = [-18.5, 25.6],
  H = [-60.5, 0.3];
const FOOT = -6,
  BASE = 10,
  FLOORS = 8,
  STORY = 3.4,
  EAVES = BASE + FLOORS * STORY,
  SCREEN = EAVES + 1.6,
  FIN = EAVES + 3.9;
const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const move = (p, n, d) => [p[0] + n[0] * d, p[1] + n[1] * d];
/** Inward normal of the wall from p to q, with the outside on the clockwise side. */
const inner = (p, q) => {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  return [(q[1] - p[1]) / l, -(q[0] - p[0]) / l];
};
const cheeks = [orange, terracotta, yellow, orange, cream, terracotta, orange];
const cheek = (b, f) => cheeks[(b * 5 + f * 3 + ((b * f) % 4)) % cheeks.length];

/**
 * A wall of n bays with rows of openings [sill, head]. Niches are recessed; a splayed colored
 * cheek stands on the left side of a room window.
 */
function bays(out, tier, [p, q], n, rows, y0, y1, o) {
  const W = wallFace(p, q),
    L = W.length,
    m = o.margin ?? 0,
    pitch = (L - 2 * m) / n,
    half = o.width / 2;
  const at = (b) => m + (b + 0.5) * pitch;
  const flat = (u0, u1, a, b, d, slot, color) =>
    quad4(out, slot, W.P(u0, a, d), W.P(u1, a, d), W.P(u1, b, d), W.P(u0, b, d), color);
  if (tier < 2) {
    flat(0, L, y0, y1, 0, 'panel', o.color);
    if (tier === 0) {
      for (const [a, b] of rows) flat(m + 0.4, L - m - 0.4, a, b, 0.06, 'glass', tint(o.dull, 1));
      return;
    }
    for (const [f, [a, b]] of rows.entries())
      for (let k = 0; k < n; k++) {
        const u = at(k);
        if (o.plain) flat(u - half, u + half, a, b, 0.06, 'glass', pane);
        else if (o.splay) {
          flat(u - half, u - half + 1, a, b, 0.06, 'panel', cheek(k + o.seed, f));
          flat(u - half + 1, u + half, a, b, 0.06, 'glass', pane);
        } else flat(u - half, u + half, a, b, 0.06, 'glass', dark);
      }
    return;
  }
  const levels = [y0, ...rows.flat(), y1];
  for (let i = 0; i < levels.length; i += 2) flat(0, L, levels[i], levels[i + 1], 0, 'panel', o.color);
  for (const [f, [a, b]] of rows.entries()) {
    let u0 = 0;
    for (let k = 0; k <= n; k++) {
      const u1 = k < n ? at(k) - half : L;
      flat(u0, u1, a, b, 0, 'panel', o.color);
      if (k === n) break;
      const l = u1,
        r = u1 + o.width,
        s = o.splay ? l + 0.95 : l,
        d = -o.deep;
      const side = o.splay ? cheek(k + o.seed, f) : tint(o.color, 0.9);
      quad4(out, 'panel', W.P(l, a, 0), W.P(s, a, d), W.P(s, b, d), W.P(l, b, 0), side);
      quad4(out, 'panel', W.P(r, a, d), W.P(r, a, 0), W.P(r, b, 0), W.P(r, b, d), tint(o.color, 0.96));
      quad4(out, 'panel', W.P(l, a, 0), W.P(r, a, 0), W.P(r, a, d), W.P(s, a, d), tint(o.color, 0.98));
      quad4(out, 'panel', W.P(s, b, d), W.P(r, b, d), W.P(r, b, 0), W.P(l, b, 0), tint(side, 0.92));
      flat(s, r, a, b, d, 'glass', o.splay ? pane : dark);
      if (k < (o.slats ?? 0)) {
        // Upright slats in front of the first bays beside the entrance.
        for (let i = 0; i < 6; i++) {
          const c = l + 0.2 + (i * (o.width - 0.4)) / 5;
          flat(c - 0.09, c + 0.09, a, b, d + 0.12, 'trim', tint(cream, 0.8));
        }
        u0 = r;
        continue;
      }
      const c = s + (r - s) * 0.4;
      flat(c - 0.05, c + 0.05, a, b, d + 0.05, 'trim', o.splay ? white : louver);
      if (o.splay) flat(s, r, a, a + 0.1, d + 0.05, 'trim', white);
      else flat(l, r, (a + b) / 2 - 0.05, (a + b) / 2 + 0.05, d + 0.05, 'trim', louver);
      u0 = r;
    }
  }
}
const rooms = Array.from({ length: FLOORS }, (_, f) => [BASE + 0.65 + f * STORY, BASE + 2.95 + f * STORY]);
const lounge = [
  [1.1, 4.8],
  [5.7, 9],
];
/** Room storeys along a wall and the pierced screen on top of it. */
function roomWall(out, tier, wall, n, seed, margin = 0, plain = false) {
  bays(out, tier, wall, n, rooms, BASE, EAVES, {
    width: 2.95,
    deep: 0.75,
    color: cream,
    dull: pane.map((v, i) => (v * 0.62 + terracotta[i] * 0.38) * 0.9),
    splay: true,
    seed,
    margin,
    plain,
  });
  parapet(out, tier, wall);
}
function parapet(out, tier, wall) {
  const W = wallFace(...wall);
  fbox(out, 'panel', W, 0, W.length, EAVES, SCREEN, -0.25, 0, screen);
  if (tier < 2) return;
  // The pierced screen reads as three rows of small dark holes.
  for (const y of [0.3, 0.72, 1.14])
    quad4(
      out,
      'panel',
      ...[
        [0.2, y],
        [W.length - 0.2, y],
        [W.length - 0.2, y + 0.2],
        [0.2, y + 0.2],
      ].map(([u, v]) => W.P(u, EAVES + v, 0.04)),
      tint(screen, 0.66),
    );
}
function baseWall(out, tier, p, q, n, slats = 0) {
  const y0 = 0;
  const W = wallFace(p, q);
  quad4(out, 'panel', W.P(0, FOOT, 0), W.P(W.length, FOOT, 0), W.P(W.length, y0, 0), W.P(0, y0, 0), tint(terracotta, 0.8));
  bays(out, tier, [p, q], n, lounge, y0, BASE, {
    width: 2.2,
    deep: 0.4,
    color: terracotta,
    dull: dark,
    splay: false,
    seed: 0,
    slats,
  });
}

/** Gable end of a wing: a list of parts along the wall, as [kind, start, end, projection]. */
function gable(out, tier, [p, q], parts) {
  const W = wallFace(p, q);
  for (const [i, [kind, u0, u1, d = 0]] of parts.entries()) {
    const flat = (a, b, y0, y1, e, slot, color) =>
      quad4(out, slot, W.P(a, y0, e), W.P(b, y0, e), W.P(b, y1, e), W.P(a, y1, e), color);
    if (kind === 'fin') {
      fbox(out, 'panel', W, u0, u1, d > 0 ? 0 : BASE, FIN, -1.5, d, terracotta);
      if (d > 0) fbox(out, 'panel', W, u0, u1, FOOT, 0, -1.5, d, tint(terracotta, 0.8));
      if (tier === 2)
        for (let f = 0; f <= FLOORS; f++)
          flat(u0, u1, BASE + f * STORY - 0.03, BASE + f * STORY + 0.03, d + 0.035, 'panel', tint(terracotta, 0.78));
      continue;
    }
    if (kind === 'slot') {
      // Recess with louvers between the cream wall and the fin.
      if (tier < 2) {
        flat(u0, u1, BASE, EAVES, 0, 'panel', louver);
      } else {
        flat(u0, u1, BASE, EAVES, -0.6, 'panel', tint(louver, 0.75));
        // The stair tower closes its own side of the recess.
        if (parts[i - 1][0] === 'wall')
          quad4(out, 'panel', W.P(u0, BASE, 0), W.P(u0, BASE, -0.6), W.P(u0, EAVES, -0.6), W.P(u0, EAVES, 0), tint(cream, 0.9));
        if (parts[i + 1][0] === 'wall')
          quad4(out, 'panel', W.P(u1, BASE, -0.6), W.P(u1, BASE, 0), W.P(u1, EAVES, 0), W.P(u1, EAVES, -0.6), tint(cream, 0.9));
        for (let f = 0; f < FLOORS; f++) {
          fbox(out, 'panel', W, u0, u1, BASE + f * STORY, BASE + f * STORY + 0.5, -0.6, -0.2, terracotta, { bottom: true });
          for (let s = 0; s < 4; s++) {
            const u = u0 + ((s + 0.5) * (u1 - u0)) / 4;
            flat(u - 0.06, u + 0.06, BASE + f * STORY + 0.5, BASE + (f + 1) * STORY, -0.5, 'trim', cream);
          }
        }
      }
    } else {
      flat(u0, u1, BASE, EAVES, 0, 'panel', cream);
      if (kind === 'strip' && tier > 0)
        for (let f = 0; f < FLOORS; f++) {
          const u = u1 - 0.95,
            y = BASE + 0.9 + f * STORY;
          flat(u - 0.55, u + 0.55, y, y + 1.8, 0.05, 'glass', pane);
          if (tier === 2) flat(u - 0.55, u + 0.55, y + 0.85, y + 0.95, 0.09, 'trim', white);
        }
      if (tier === 2) {
        for (let f = 1; f < FLOORS; f++)
          flat(u0, u1 - (kind === 'strip' ? 1.7 : 0), BASE + f * STORY - 0.025, BASE + f * STORY + 0.025, 0.035, 'panel', joint);
        for (let u = u0 + 1.7; u < u1 - (kind === 'strip' ? 1.8 : 0.4); u += 1.7)
          flat(u - 0.02, u + 0.02, BASE, EAVES, 0.045, 'panel', joint);
      }
    }
    fbox(out, 'panel', W, u0, u1, EAVES, SCREEN, -0.25, 0, screen);
  }
}

const top = (out, slot, ring, y, color) => {
  // Convex ring in any direction, facing up.
  const area = ring.reduce((s, p, i) => {
    const q = ring[(i + 1) % ring.length];
    return s + p[0] * q[1] - q[0] * p[1];
  }, 0);
  const r = area > 0 ? ring.slice().reverse() : ring;
  out.addConvexPolygon(slot, REF, r.map(([x, z]) => [x, y, z]), [0, 1, 0], ([x, , z]) => [x / 4, z / 4], color);
};

/** Arc through three points, as n + 1 points, moved inward by d. */
function arc(p, q, r, n, d) {
  const m = 2 * (p[0] * (q[1] - r[1]) + q[0] * (r[1] - p[1]) + r[0] * (p[1] - q[1]));
  const s = ([x, z]) => x * x + z * z;
  const c = [
    (s(p) * (q[1] - r[1]) + s(q) * (r[1] - p[1]) + s(r) * (p[1] - q[1])) / m,
    (s(p) * (r[0] - q[0]) + s(q) * (p[0] - r[0]) + s(r) * (q[0] - p[0])) / m,
  ];
  const R = Math.hypot(p[0] - c[0], p[1] - c[1]) - d;
  const a0 = Math.atan2(p[1] - c[1], p[0] - c[0]),
    a1 = Math.atan2(r[1] - c[1], r[0] - c[0]);
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [c[0] + R * Math.cos(a), c[1] + R * Math.sin(a)];
  });
}

function lobby(out, tier) {
  const n = [2, 4, 6][tier],
    soffit = 7.2,
    edge = arc(B, C, D, n, 0),
    glass = arc(B, C, D, n, 5.2);
  for (let i = 0; i < n; i++) {
    // Outside runs from the east wing to the north wing.
    const W = wallFace(edge[i + 1], edge[i]),
      V = wallFace(glass[i + 1], glass[i]);
    quad4(out, 'panel', W.P(0, soffit, 0), W.P(W.length, soffit, 0), W.P(W.length, BASE, 0), W.P(0, BASE, 0), terracotta);
    quad4(out, 'glass', V.P(0, 0.1, 0), V.P(V.length, 0.1, 0), V.P(V.length, soffit, 0), V.P(0, soffit, 0), dark);
    const flat = (a, b, c, d, y, slot, color, up) => {
      const p = [a, b, c, d].map(([x, z]) => [x, y, z]);
      quad4(out, slot, ...(up ? p : p.reverse()), color);
    };
    flat(edge[i + 1], edge[i], glass[i], glass[i + 1], soffit, 'panel', tint(terracotta, 0.9), false);
    flat(edge[i + 1], edge[i], glass[i], glass[i + 1], 0.12, 'base', paving, true);
    quad4(out, 'base', W.P(0, FOOT, 0), W.P(W.length, FOOT, 0), W.P(W.length, 0.12, 0), W.P(0, 0.12, 0), paving);
    if (tier === 2) {
      for (const u of [0, V.length / 2]) fbox(out, 'trim', V, u - 0.06, u + 0.06, 0.12, soffit, 0, 0.18, louver);
      for (const y of [2.6, 4.9]) fbox(out, 'trim', V, 0, V.length, y - 0.05, y + 0.05, 0, 0.1, louver);
      fbox(out, 'panel', W, 0, W.length, 9.2, BASE + 0.15, 0, 0.25, tint(terracotta, 1.05), { bottom: true });
    }
  }
  // Side walls of the recess.
  for (const [p, q] of [
    [B, glass[0]],
    [glass[n], D],
  ]) {
    const W = wallFace(q, p);
    quad4(out, 'panel', W.P(0, FOOT, 0), W.P(W.length, FOOT, 0), W.P(W.length, soffit, 0), W.P(0, soffit, 0), stone);
  }
  if (tier > 0) {
    // Two stone piers behind the canopy edge.
    for (const t of [0.13, 0.8]) {
      const k = t * n,
        i = Math.floor(k),
        W = wallFace(edge[i + 1], edge[i]),
        u = (1 - (k - i)) * W.length;
      fbox(out, 'panel', W, u - 1.2, u + 1.2, 0.12, soffit, -2.4, -1, stone);
    }
    // Clear storey of the lobby above the canopy.
    const Bi = move(B, inner(B, A), 20.5),
      Di = move(D, inner(E, D), 21);
    const front = [mix(D, Di, 0.33), mix(B, Bi, 0.33)],
      W = wallFace(...front),
      L = W.length;
    for (const [y0, y1, slot, color, d] of [
      [BASE, BASE + 0.4, 'panel', terracotta, 0],
      [BASE + 0.4, BASE + 2.1, 'glass', pane, -0.25],
      [BASE + 2.1, BASE + 4, 'panel', terracotta, 0.3],
    ])
      fbox(out, slot, W, 0, L, y0, y1, -13, d, color, { bottom: d > 0 });
    if (tier === 2)
      for (let u = 1; u < L; u += 1.5) fbox(out, 'trim', W, u - 0.05, u + 0.05, BASE + 0.4, BASE + 2.1, -0.25, -0.12, louver);
  }
}

/** Raised name on the end of the south wing: strokes on a 4 by 6 grid. */
const GLYPH = {
  S: [[4, 6, 0, 6], [0, 6, 0, 3], [0, 3, 4, 3], [4, 3, 4, 0], [4, 0, 0, 0]],
  K: [[0, 0, 0, 6], [0, 3, 4, 6], [0, 3, 4, 0]],
  Y: [[0, 6, 2, 3], [4, 6, 2, 3], [2, 3, 2, 0]],
  L: [[0, 6, 0, 0], [0, 0, 4, 0]],
  I: [[2, 0, 2, 6]],
  G: [[4, 6, 0, 6], [0, 6, 0, 0], [0, 0, 4, 0], [4, 0, 4, 3], [4, 3, 2, 3]],
  H: [[0, 0, 0, 6], [4, 0, 4, 6], [0, 3, 4, 3]],
  T: [[0, 6, 4, 6], [2, 6, 2, 0]],
  O: [[0, 0, 0, 6], [0, 6, 4, 6], [4, 6, 4, 0], [4, 0, 0, 0]],
  E: [[0, 0, 0, 6], [0, 6, 4, 6], [0, 3, 3, 3], [0, 0, 4, 0]],
  P: [[0, 0, 0, 6], [0, 6, 4, 6], [4, 6, 4, 3], [4, 3, 0, 3]],
  A: [[0, 0, 2, 6], [2, 6, 4, 0], [1, 2.6, 3, 2.6]],
  N: [[0, 0, 0, 6], [0, 6, 4, 0], [4, 0, 4, 6]],
};
function words(out, W, d, text, u, y, size) {
  const w = size * 0.075;
  for (const ch of text) {
    for (const [a, b, c, e] of GLYPH[ch] ?? []) {
      const s = size / 6,
        p = [u + a * s * 0.8, y + b * s],
        q = [u + c * s * 0.8, y + e * s],
        l = Math.hypot(q[0] - p[0], q[1] - p[1]),
        t = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
      const o = [
        [p[0] - t[0] * w + t[1] * w, p[1] - t[1] * w - t[0] * w],
        [q[0] + t[0] * w + t[1] * w, q[1] + t[1] * w - t[0] * w],
        [q[0] + t[0] * w - t[1] * w, q[1] + t[1] * w + t[0] * w],
        [p[0] - t[0] * w - t[1] * w, p[1] - t[1] * w + t[0] * w],
      ];
      quad4(out, 'trim', ...o.map(([a1, b1]) => W.P(a1, b1, d)), maroon);
    }
    u += ch === ' ' ? size * 0.45 : ch === 'I' ? size * 0.62 : size * 0.78;
  }
}

function sign(out, W, u0, d) {
  words(out, W, d + 0.09, 'ETHIOPIAN', u0 + 0.5, FIN - 2.5, 0.68);
  words(out, W, d + 0.09, 'SKYLIGHT HOTEL', u0 + 0.5, FIN - 3.7, 0.66);
  // The airline's three feathers.
  for (const [k, color] of [
    [0, rgb('4f8f3a')],
    [1, rgb('d9b23a')],
    [2, rgb('b03328')],
  ])
    tri(
      out,
      'trim',
      W.P(u0 + 6.6, FIN - 2.7 - 0.24 * k, d + 0.09),
      W.P(u0 + 7.35 - 0.1 * k, FIN - 2.62 - 0.24 * k, d + 0.09),
      W.P(u0 + 7.8 - 0.2 * k, FIN - 1.7 - 0.36 * k, d + 0.09),
      color,
    );
}

function build(out, tier) {
  // North wing (its long side faces the drive).
  const nN = inner(B, A),
    Bi = move(B, nN, 20.5),
    Ai = move(A, nN, 20.5);
  roomWall(out, tier, [B, A], 13, 0, 0.6);
  roomWall(out, tier, [Ai, Bi], 13, 3, 0.6, true);
  gable(out, tier, [A, Ai], [['wall', 0, 8.4], ['slot', 8.4, 9.8], ['fin', 9.8, 17.8, 0.05], ['wall', 17.8, 20.5]]);
  gable(out, tier, [Bi, B], [['fin', -0.15, 9], ['slot', 9, 10.4], ['wall', 10.4, 20.5]]);
  top(out, 'roof', [A, B, Bi, Ai], EAVES + 0.2, gravel);

  // East wing.
  const nE = inner(E, D),
    Di = move(D, nE, 21),
    Ei = move(E, nE, 21);
  roomWall(out, tier, [E, D], 14, 2, 0.6);
  roomWall(out, tier, [Di, Ei], 14, 5, 0.6, true);
  gable(out, tier, [D, Di], [['strip', 0, 11.4], ['fin', 11.4, 21.15, 1.6]]);
  gable(out, tier, [Ei, E], [['wall', 0, 8.4], ['slot', 8.4, 9.8], ['fin', 9.8, 18, 0.05], ['wall', 18, 21]]);
  top(out, 'roof', [D, E, Ei, Di], EAVES + 0.2, gravel);

  // Bent west wing: straight, curved and straight again.
  const depth = 20,
    nA = inner(H, G),
    nB = inner(G, F),
    dirA = [(G[0] - H[0]) / 49.03, (G[1] - H[1]) / 49.03],
    dirB = [(F[0] - G[0]) / 37.38, (F[1] - G[1]) / 37.38];
  const r = 13,
    turn = Math.acos(dirA[0] * dirB[0] + dirA[1] * dirB[1]),
    t = r * Math.tan(turn / 2),
    p0 = move(G, dirA, -t),
    p1 = move(G, dirB, t),
    center = move(p0, nA, -r);
  const nArc = [2, 4, 4][tier];
  const bend = (R, n) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = (turn * i) / n,
        c = Math.cos(a),
        s = Math.sin(a);
      // Turn the inward normal from the first leg to the second.
      return [center[0] + R * (nA[0] * c - nA[1] * s), center[1] + R * (nA[0] * s + nA[1] * c)];
    });
  const near = bend(r, nArc),
    far = bend(r + depth, nArc),
    Hi = move(H, nA, depth),
    Fi = move(F, nB, depth);
  const legA = Math.hypot(near[0][0] - H[0], near[0][1] - H[1]),
    core = 5.5,
    p2 = move(near[0], dirA, -core);
  roomWall(out, tier, [H, p2], Math.round((legA - core) / 4.1), 1);
  gable(out, tier, [p2, near[0]], [['fin', 0, core, 0.7]]);
  for (let i = 0; i < nArc; i++) roomWall(out, tier, [near[i], near[i + 1]], 1, 20 + i);
  roomWall(out, tier, [near[nArc], F], Math.round(Math.hypot(F[0] - near[nArc][0], F[1] - near[nArc][1]) / 4.1), 25);
  roomWall(out, tier, [Fi, far[nArc]], Math.round(Math.hypot(Fi[0] - far[nArc][0], Fi[1] - far[nArc][1]) / 4.1), 4);
  for (let i = nArc; i > 0; i--) roomWall(out, tier, [far[i], far[i - 1]], tier === 0 ? 4 : 2, 9 + 2 * i);
  roomWall(out, tier, [far[0], Hi], Math.round(Math.hypot(Hi[0] - far[0][0], Hi[1] - far[0][1]) / 4.1), 6);
  gable(out, tier, [F, Fi], [['wall', 0, 8], ['slot', 8, 9.4], ['fin', 9.4, 17.6, 2.2], ['wall', 17.6, 20]]);
  gable(out, tier, [Hi, H], [['wall', 0, 8.4], ['slot', 8.4, 9.8], ['fin', 9.8, 17.8, 0.05], ['wall', 17.8, 20]]);
  if (tier === 2) {
    const W = wallFace(F, Fi);
    sign(out, W, 9.4, 2.2);
    // Dark service entrance under the stair tower.
    quad4(out, 'panel', W.P(9.7, 0.05, 2.24), W.P(13, 0.05, 2.24), W.P(13, 2.9, 2.24), W.P(9.7, 2.9, 2.24), dark);
  }
  const n = near.length;
  top(out, 'roof', [H, near[0], far[0], Hi], EAVES + 0.2, gravel);
  for (let i = 0; i + 1 < n; i++) top(out, 'roof', [near[i], near[i + 1], far[i + 1], far[i]], EAVES + 0.2, gravel);
  top(out, 'roof', [near[n - 1], F, Fi, far[n - 1]], EAVES + 0.2, gravel);

  // Base: two tall storeys around the mapped outline and its roof.
  baseWall(out, tier, B, A, 13, 2);
  baseWall(out, tier, E, D, 14);
  baseWall(out, tier, F, E, 18);
  baseWall(out, tier, A, H, 18);
  baseWall(out, tier, H, p2, 9);
  const step = wallFace(p2, near[0]);
  quad4(out, 'panel', step.P(0, FOOT), step.P(core, FOOT), step.P(core, BASE), step.P(0, BASE), terracotta);
  for (let i = 0; i < nArc; i++) baseWall(out, tier, near[i], near[i + 1], 1);
  baseWall(out, tier, near[nArc], F, 8);
  const lip = arc(B, C, D, [2, 4, 6][tier], 0);
  // The roof is star-shaped seen from a point in the court.
  const eye = [14, 6],
    rim = [A, ...lip, E, F, ...near.slice().reverse(), H];
  for (let i = 0; i < rim.length; i++) top(out, 'roof', [eye, rim[i], rim[(i + 1) % rim.length]], BASE, gravel);
  lobby(out, tier);

  // Two yellow mushroom canopies on the way to the first hotel building.
  if (tier > 0)
    for (const [x, z, R, h] of [
      [51.6, -22.6, 5.9, 5.1],
      [57, -9.6, 5.2, 4.6],
    ]) {
      const s = tier === 2 ? 28 : 12;
      lathe(out, 'trim', [x, z], [[FOOT, 0.55, 0.55], [h, 0.62, 0.62]], tier === 2 ? 14 : 8, disc, { capTop: false });
      lathe(out, 'trim', [x, z], [[h, 0.62, 0.62], [h + 0.25, R - 0.35, R - 0.35], [h + 0.7, R, R], [h + 0.8, R - 0.1, R - 0.1]], s, disc);
    }
  if (tier === 2)
    // Plant rooms behind the screens; their number and size are assumed.
    for (const [x, z] of [
      [2, -42],
      [45, 26],
      [-6, 40],
    ])
      abox(out, 'panel', [x - 3, EAVES + 0.2, z - 2.4], [x + 3, EAVES + 2.3, z + 2.4], tint(cream, 0.92), { bottom: false });
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { maxTriangles: 32000 });
