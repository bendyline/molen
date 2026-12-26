/**
 * Monument to the Battle of the Nations (Völkerschlachtdenkmal), Leipzig: Bruno Schmitz's memorial of
 * 1898–1913 to the battle of October 1813, a hill of granite porphyry. Rock-faced terraces with a stair group
 * on each side carry a battered body with one great arched window a side; over its heavy cornice stands a drum
 * ringed by twelve colossal warriors, stepped rings, a round neck and a square look-out slab. In front lie the
 * battle relief with St Michael, two flank walls ending in bearded heads, the plaza and the stair to the basin.
 *
 * Frame (footprint.json): origin on the monument's axis, +Z is the front (north-west, toward the basin), +X
 * runs south-west. Y = 0 is the plaza, 145.1 m above sea level in truth and set at 146.4 m in the World, whose
 * basin stands too high; the stair down to it is therefore 2.6 m high instead of 3.8 m. Plan and heights come
 * from Saxony's 1 m terrain and surface models, parts from photographs (reference-observations.json).
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.94 },
  smooth: { slot: 'trim', graph: 'stone_granite', roughness: 0.9 },
  rock: { slot: 'foundation', graph: 'stone_granite', roughness: 0.97 },
  paving: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.95 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
};

const STONE = rgb('918375'),
  STONE_B = rgb('877a6d'),
  STONE_C = rgb('9c8e81'),
  STONE_D = rgb('7d6f64'),
  SMOOTH = rgb('998b7e'),
  SMOOTH_B = rgb('908275'),
  TOP = rgb('a3978d'),
  ROCK = rgb('8a7c6f'),
  ROCK_B = rgb('96897c'),
  ROCK_C = rgb('7a6d63'),
  FIGURE = rgb('a08e7e'),
  FIGURE_B = rgb('938071'),
  RELIEF = rgb('8a7a6c'),
  KERB = rgb('b9b1a4'),
  PLAZA = rgb('b3a89a'),
  STEP = rgb('a59888'),
  VOID = rgb('2b2622'),
  GLASS = rgb('46545a'),
  STEEL = rgb('8f9694');

const DEEP = -3;
const pick = (detail, ...v) => v[detail];
// The four sides, front first, then round to the right.
const SIDES = [
  [1, 0],
  [0, -1],
  [-1, 0],
  [0, 1],
].map((along) => facade([0, 0], along));
/** A plan given for one side as [u, d] pairs, repeated on all four. */
const plan = (side, s = 1) =>
  SIDES.flatMap((F) =>
    side.map(([u, d]) => {
      const p = F.P(u * s, 0, d * s);
      return [p[0], p[2]];
    }),
  );
const at = (p, y) => [p[0], y, p[1]];

/** The ring moved out by d, corners mitred. */
function grow(ring, d) {
  const n = ring.length;
  const normal = (i) => {
    const a = ring[i],
      b = ring[(i + 1) % n],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
  };
  return ring.map((p, i) => {
    const m = normal((i + n - 1) % n),
      q = normal(i),
      k = d / (1 + m[0] * q[0] + m[1] * q[1]);
    return [p[0] + (m[0] + q[0]) * k, p[1] + (m[1] + q[1]) * k];
  });
}

/** Walls through rings standing at rising heights; `skip` leaves out edges by index. */
function skin(out, slot, rings, color, skip = () => false) {
  for (let j = 1; j < rings.length; j++) {
    const [a, y0] = rings[j - 1],
      [b, y1] = rings[j];
    for (let i = 0; i < a.length; i++) {
      if (skip(i)) continue;
      const k = (i + 1) % a.length;
      quad4(out, slot, at(a[i], y0), at(a[k], y0), at(b[k], y1), at(b[i], y1), color);
    }
  }
}
/** A solid of grown rings, [distance out, height] pairs, with a flat top. */
function mass(out, slot, ring, profile, color, topColor = TOP, topSlot = 'smooth') {
  const rings = profile.map(([d, y]) => [d === 0 ? ring : grow(ring, d), y]);
  skin(out, slot, rings, color);
  const [last, y] = rings.at(-1);
  extrude(out, topSlot, last, y - 0.04, y, topColor, { bottom: false });
}

/** Horizontal elliptic rings [y, u, d, ru, rd] in a side's frame, joined into a closed limb. */
function limb(out, slot, F, rings, n, color, caps = true) {
  const ring = ([y, u, d, ru, rd]) =>
    Array.from({ length: n }, (_, i) => {
      const t = ((i + 0.5) / n) * 2 * Math.PI;
      return F.P(u + ru * Math.cos(t), y, d + rd * Math.sin(t));
    });
  const R = rings.map(ring);
  for (let j = 1; j < R.length; j++)
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      quad4(out, slot, R[j - 1][k], R[j - 1][i], R[j][i], R[j][k], color);
    }
  if (caps) {
    fan(out, slot, R.at(-1).slice().reverse(), color);
    fan(out, slot, R[0], color);
  }
}
/** An ellipsoid standing in a side's frame. */
const blob = (out, slot, F, u, y, d, ru, ry, rd, color, n = 8, m = 4) =>
  limb(
    out,
    slot,
    F,
    Array.from({ length: m + 1 }, (_, i) => {
      const t = -Math.PI / 2 + (Math.PI * (i + (i === 0 ? 0.18 : i === m ? -0.18 : 0))) / m;
      return [y + ry * Math.sin(t), u, d, ru * Math.cos(t), rd * Math.cos(t)];
    }),
    n,
    color,
  );
const bar = (out, slot, F, a, b, w, h, color) => beam(out, slot, F.P(...a), F.P(...b), w, h, color);
const flat = (out, slot, F, points, d, color) => fan(out, slot, points.map(([u, y]) => F.P(u, y, d)), color);
const mirror = (draw) => {
  draw(-1);
  draw(1);
};
const span = (s, a, b) => (s > 0 ? [a, b] : [-b, -a]);

/** Repeatable scatter for rough masonry. */
function scatter(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

// ------------------------------------------------------------------------------- terraces and stairs

const NOTCH = 6.9;
const TERRACES = [
  [28.3, 5, 17.8, 21.1],
  [25.0, 20.6, 21.1, 23.9],
  [21.7, 23.4, 23.9, 26.7],
];

function rockCourse(out, F, u0, u1, y0, y1, d, rand, color, size = 2.2) {
  let u = u0;
  while (u < u1 - 0.3) {
    const w = Math.min(u1 - u, size * (0.55 + rand() * 0.9)),
      last = u1 - u - w < 0.5 ? u1 - u : w,
      p = 0.1 + rand() * 0.24;
    const a = [u + 0.05, y0 + 0.04],
      b = [u + last - 0.05, y1 - 0.04],
      i = 0.16;
    // a rough face: a frustum standing out of the wall
    const outer = [
        [a[0], a[1]],
        [b[0], a[1]],
        [b[0], b[1]],
        [a[0], b[1]],
      ],
      inner = [
        [a[0] + i, a[1] + i],
        [b[0] - i, a[1] + i * (0.6 + rand())],
        [b[0] - i, b[1] - i],
        [a[0] + i, b[1] - i * (0.6 + rand())],
      ];
    const shade = [color, ROCK_B, ROCK_C][rand() < 0.6 ? 0 : rand() < 0.6 ? 1 : 2];
    const f = inner.map(([x, y]) => F.P(x, y, d + p)),
      g = outer.map(([x, y]) => F.P(x, y, d - 0.03));
    tri(out, 'rock', f[0], f[1], f[2], shade);
    tri(out, 'rock', f[0], f[2], f[3], shade);
    for (let k = 0; k < 4; k++) quad4(out, 'rock', g[k], g[(k + 1) % 4], f[(k + 1) % 4], f[k], shade);
    u += last;
  }
}

function terraces(out, detail) {
  for (const [h, foot, y0, y1] of TERRACES) {
    const side =
      detail === 0
        ? [[-h, h]]
        : [
            [-h, h],
            [-NOTCH, h],
            [-NOTCH, 16.6],
            [NOTCH, 16.6],
            [NOTCH, h],
          ];
    const profile =
      detail < 2
        ? [
            [0.1, foot],
            [0, y1],
          ]
        : [
            [0, foot],
            [0, y1 - 0.75],
            [-0.12, y1 - 0.35],
            [-0.5, y1 - 0.05],
            [-0.75, y1],
          ];
    mass(out, 'rock', plan(side), profile, ROCK);
    if (detail < 2) continue;
    SIDES.forEach((F, k) => {
      const rand = scatter(900 + k * 31 + Math.round(h * 10));
      mirror((s) => {
        const [a, b] = span(s, NOTCH + 0.05, h - 0.05);
        const mid = y0 + (y1 - 0.75 - y0) * 0.5;
        if (detail === 2) rockCourse(out, F, a, b, y0 + 0.1, y1 - 0.8, h, rand, ROCK, 6.5);
        else {
          rockCourse(out, F, a, b, y0 + 0.05, mid, h, rand, ROCK, 2);
          rockCourse(out, F, a, b, mid, y1 - 0.75, h, rand, ROCK, 1.7);
        }
      });
    });
  }
  // the first terrace stands free down to the grass on both flanks in front of the kerb
  if (detail === 3)
    for (const k of [1, 3]) {
      const F = SIDES[k],
        rand = scatter(77 + k);
      const [a, b] = k === 1 ? [-28.2, -10] : [10, 28.2];
      for (let y = 8.2; y < 17; y += 1.15) rockCourse(out, F, a, b, y, y + 1.15, 28.3, rand, ROCK_C, 1.9);
    }
  if (detail === 3)
    mirror((s) => {
      const rand = scatter(s > 0 ? 83 : 89);
      for (const [y, u] of [[10.1, 25.4], [11.3, 25.4], [12.5, 21.6], [13.7, 21.6], [14.9, 18.6], [16.1, 14.2]]) {
        const [a, b] = span(s, u, 28.2);
        rockCourse(out, SIDES[0], a, b, y, y + 1.2, 28.3, rand, ROCK_C, 2.1);
      }
    });
}

/** A flight of steps from (y0, d0) in to (y1, d1), solid to `foot`. */
function flight(out, slot, F, u0, u1, y0, d0, y1, d1, n, foot, color) {
  for (let i = 0; i < n; i++) {
    const a = d0 + ((d1 - d0) * i) / n,
      b = d0 + ((d1 - d0) * (i + 1)) / n,
      y = y0 + ((y1 - y0) * (i + 1)) / n;
    fbox(out, slot, F, u0, u1, foot, y, Math.min(a, b), Math.max(a, b), color);
  }
}

/** Between two flights stand stepped cheek walls round a well, and a high block under the window. */
function stairGroup(out, F, detail, seed) {
  if (detail === 0) {
    fbox(out, 'rock', F, -4.1, 4.1, 26, 29.2, 16, 19.6, ROCK);
    return;
  }
  mirror((s) => {
    const [a, b] = span(s, 3.5, NOTCH);
    flight(out, 'smooth', F, a, b, 17.7, 28.6, 23.9, 17.6, pick(detail, 1, 2, 10, 36), 17, STEP);
    const [c, d] = span(s, 1.45, 3.5);
    if (detail > 1) fbox(out, 'rock', F, c, d, 17, 20.9, 25.6, 28.2, ROCK_B);
    fbox(out, 'rock', F, c, d, 17, 23.5, 22.6, detail > 1 ? 25.6 : 26.8, ROCK);
    if (detail === 3) {
      fbox(out, 'smooth', F, c - 0.1, d + 0.1, 20.7, 21, 25.7, 28.35, TOP, { bottom: true });
      fbox(out, 'smooth', F, c - 0.1, d + 0.1, 23.3, 23.6, 22.7, 25.75, TOP, { bottom: true });
    }
    const [e, f] = span(s, 6.35, NOTCH);
    if (detail > 1) fbox(out, 'smooth', F, e, f, 17, 24.6, 16.4, 21.5, SMOOTH_B);
  });
  fbox(out, 'rock', F, -3.5, 3.5, 17, 25.8, 19.6, 22.6, ROCK_B);
  // Floor of the well between the cheek walls, down into the mass of the terrace.
  fbox(out, 'smooth', F, -1.5, 1.5, 13, 17.74, 22.5, 28.6, TOP);
  fbox(out, 'rock', F, -4.1, 4.1, 17, 29.2, 14.8, 19.6, ROCK);
  if (detail < 2) return;
  flat(out, 'dark', F, [[-1.25, 17.8], [1.25, 17.8], [1.25, 21.4], [-1.25, 21.4]], 22.68, VOID);
  fbox(out, 'smooth', F, -1.5, 1.5, 21.4, 22, 22.6, 23, SMOOTH, { bottom: true });
  const pit = [F.P(-1.2, 25.86, 21.9), F.P(1.2, 25.86, 21.9), F.P(1.2, 25.86, 20.5), F.P(-1.2, 25.86, 20.5)];
  fan(out, 'dark', pit, VOID);
  const rand = scatter(4400 + seed);
  rockCourse(out, F, -4.05, 4.05, 26, 27.5, 19.6, rand, ROCK, detail === 3 ? 1.9 : 4);
  rockCourse(out, F, -4.05, 4.05, 27.5, 28.9, 19.6, rand, ROCK, detail === 3 ? 1.6 : 4);
  rockCourse(out, F, -3.45, 3.45, 22.4, 25.5, 22.6, rand, ROCK_B, detail === 3 ? 2 : 4);
  fbox(out, 'smooth', F, -4.25, 4.25, 28.95, 29.3, 16, 19.85, TOP, { bottom: true });
}

// --------------------------------------------------------------------------------------------- body

const BASE = 29.7,
  HEAD = 51.2,
  CROWN = 56.1;
const batter = (y) => 1.045 - ((y - BASE) / (HEAD - BASE)) * 0.09;
const FACE = 17.6,
  EDGE = 13.2;
const BODY = [
  [-16.2, 16.2],
  [-14.1, 16.2],
  [-14.1, 15],
  [-EDGE, 15],
  [-EDGE, FACE],
  [EDGE, FACE],
  [EDGE, 15],
  [14.1, 15],
  [14.1, 16.2],
];
const ARCH = 6.35,
  SPRING = 32.9,
  NICHE = 15;

function body(out, detail) {
  const simple = [
    [-16.2, 16.2],
    [-EDGE, 16.2],
    [-EDGE, FACE],
    [EDGE, FACE],
    [EDGE, 16.2],
  ];
  const side = detail === 0 ? simple : BODY,
    n = side.length,
    face = detail === 0 ? 2 : 4;
  // plinth: sloping coping on a rock-faced course, cut through by the niche of the window
  const cut = simple.flatMap((p, i) => (i === 2 && detail > 0 ? [p, [-ARCH, FACE], [-ARCH, 14.4], [ARCH, 14.4], [ARCH, FACE]] : [p]));
  const foot = plan(cut, 1.045);
  const rings = [
    [grow(foot, 0.95), 26.2],
    [grow(foot, 0.95), 28.4],
    [grow(foot, 0.75), 28.8],
    [foot, BASE],
  ];
  skin(out, 'rock', detail === 0 ? [rings[1], rings[3]] : rings, ROCK);
  // walls; the main faces are drawn round their openings
  skin(out, 'stone', [[plan(side, batter(BASE)), BASE], [plan(side, batter(HEAD)), HEAD]], STONE, (i) => i % n === face);
  const steps = pick(detail, 4, 6, 12, 22);
  const arc = Array.from({ length: steps + 1 }, (_, i) => {
    const t = Math.PI - (i / steps) * Math.PI;
    return [ARCH * Math.cos(t), SPRING + ARCH * Math.sin(t)];
  });
  const WY0 = 46.6,
    WY1 = 49.9,
    lights = [-5.55, 0, 5.55],
    half = 1.15;
  SIDES.forEach((F, k) => {
    const P = (u, y, d = 0) => F.P(u, y, FACE * batter(y) + d);
    const edge = (y) => EDGE * batter(y);
    const wall = (pts, color = STONE) => fan(out, 'stone', pts.map(([u, y]) => P(u, y)), color);
    if (detail === 0) {
      wall([[-edge(BASE), BASE], [edge(BASE), BASE], [edge(HEAD), HEAD], [-edge(HEAD), HEAD]]);
      fan(out, 'dark', [[-ARCH, BASE], [ARCH, BASE], ...arc.slice().reverse()].map(([u, y]) => P(u, y, 0.15)), GLASS);
      return;
    }
    mirror((s) => {
      const poly = [
        [ARCH, BASE],
        [edge(BASE), BASE],
        [edge(SPRING), SPRING],
        [ARCH, SPRING],
      ].map(([u, y]) => [u * s, y]);
      wall(s > 0 ? poly : poly.reverse());
      const high = [
        [ARCH, SPRING],
        [edge(SPRING), SPRING],
        [edge(WY0), WY0],
        [ARCH, WY0],
      ].map(([u, y]) => [u * s, y]);
      wall(s > 0 ? high : high.reverse());
    });
    for (let i = 0; i < steps; i++) wall([arc[i], arc[i + 1], [arc[i + 1][0], WY0], [arc[i][0], WY0]]);
    // zone of the three square windows
    {
      const cuts = [-edge(WY0), ...lights.flatMap((u) => [u - half, u + half]), edge(WY0)];
      for (let i = 0; i < cuts.length; i += 2) {
        const a = cuts[i],
          b = cuts[i + 1];
        wall([[a, WY0], [b, WY0], [i === 6 ? edge(WY1) : b, WY1], [i === 0 ? -edge(WY1) : a, WY1]]);
      }
      wall([[-edge(WY1), WY1], [edge(WY1), WY1], [edge(HEAD), HEAD], [-edge(HEAD), HEAD]]);
      for (const u of lights) {
        const a = u - half,
          b = u + half,
          q = (x, y, d) => F.P(x, y, d ?? FACE * batter(y));
        const B = 15.3;
        quad4(out, 'dark', q(a, WY0, B), q(b, WY0, B), q(b, WY1, B), q(a, WY1, B), VOID);
        quad4(out, 'stone', q(a, WY0), q(a, WY0, B), q(a, WY1, B), q(a, WY1), STONE_D);
        quad4(out, 'stone', q(b, WY0, B), q(b, WY0), q(b, WY1), q(b, WY1, B), STONE_D);
        quad4(out, 'stone', q(a, WY0), q(b, WY0), q(b, WY0, B), q(a, WY0, B), STONE_C);
        quad4(out, 'stone', q(a, WY1, B), q(b, WY1, B), q(b, WY1), q(a, WY1), STONE_D);
      }
    }
    // niche: reveals, back wall, window with stone bars
    const rim = [[-ARCH, BASE], ...arc, [ARCH, BASE]];
    for (let i = 0; i + 1 < rim.length; i++) {
      const [a, b] = [rim[i], rim[i + 1]];
      quad4(out, 'stone', P(...a), F.P(a[0], a[1], NICHE), F.P(b[0], b[1], NICHE), P(...b), STONE_D);
    }
    fan(out, 'dark', [[-ARCH, SPRING], [ARCH, SPRING], ...arc.slice(1, -1).reverse()].map(([u, y]) => F.P(u, y, NICHE)), GLASS);
    quad4(out, 'dark', F.P(-ARCH, 28.6, NICHE), F.P(ARCH, 28.6, NICHE), F.P(ARCH, SPRING, NICHE), F.P(-ARCH, SPRING, NICHE), GLASS);
    quad4(out, 'stone', F.P(-ARCH, 22, NICHE + 0.02), F.P(ARCH, 22, NICHE + 0.02), F.P(ARCH, 29, NICHE + 0.02), F.P(-ARCH, 29, NICHE + 0.02), STONE_D);
    const bars = detail === 1 ? [[-2.9, 0.55], [0, 0.4], [2.9, 0.55]] : [[-5, 0.3], [-3.6, 0.55], [-2.1, 0.28], [-0.72, 0.28], [0.72, 0.28], [2.1, 0.28], [3.6, 0.55], [5, 0.3]];
    for (const [u, w] of bars) {
      const y = SPRING + (ARCH * ARCH - u * u) ** 0.5 - 0.05;
      fbox(out, 'smooth', F, u - w, u + w, 28.9, y, NICHE, NICHE + 0.8, SMOOTH);
    }
    if (detail < 2) return;
    fbox(out, 'smooth', F, -ARCH, ARCH, 28.9, 29.6, NICHE, NICHE + 1.1, SMOOTH_B);
    // long rough voussoirs
    const rand = scatter(100 + k * 7),
      count = detail === 3 ? 31 : 13;
    for (let i = 0; i < count; i++) {
      const t0 = Math.PI * (1 - (i + 0.06) / count),
        t1 = Math.PI * (1 - (i + 0.94) / count),
        r = ARCH + 3 + (i % 2 ? 1.5 : 0) + rand() * 0.7,
        p = 0.12 + rand() * 0.14,
        c = [STONE_C, STONE_B, STONE][Math.floor(rand() * 3)];
      const q = (t, R, d) => P(R * Math.cos(t), SPRING + R * Math.sin(t), d);
      const [a, b, e, f] = [q(t0, ARCH, p), q(t1, ARCH, p), q(t1, r, p), q(t0, r, p)],
        [A, B, E, G] = [q(t0, ARCH, -0.02), q(t1, ARCH, -0.02), q(t1, r, -0.02), q(t0, r, -0.02)];
      quad4(out, 'stone', a, b, e, f, c);
      quad4(out, 'stone', A, B, b, a, c);
      quad4(out, 'stone', f, e, E, G, c);
      if (detail === 3) {
        quad4(out, 'stone', A, a, f, G, c);
        quad4(out, 'stone', b, B, E, e, c);
      }
    }
    // rough courses on the piers beside the arch
    if (detail === 3)
      mirror((s) => {
        for (let y = BASE + 0.15; y < 45.8; y += 1.05) {
          const over = Math.max(0, y + 0.5 - SPRING),
            R = ARCH + 4.9,
            inner = over < R ? (R * R - over * over) ** 0.5 : 0,
            a0 = y < SPRING ? ARCH + 0.15 : Math.max(inner, 0.1),
            b0 = edge(y + 1) - 0.12;
          let u = a0;
          while (u < b0 - 0.6) {
            const w = Math.min(b0 - u, 1 + rand() * 2.4);
            if (rand() < 0.55 && w > 0.7) {
              const [a, b] = span(s, u + 0.05, u + w - 0.05),
                h = rand() < 0.4 ? 0.95 : 0.5,
                p = 0.07 + rand() * 0.1,
                c = [STONE_C, STONE_B, STONE_D, STONE][Math.floor(rand() * 4)];
              const v = [[a, y], [b, y], [b, y + h], [a, y + h]];
              const f = v.map(([x, z]) => P(x, z, p)),
                g = v.map(([x, z]) => P(x, z, -0.02));
              quad4(out, 'stone', ...f, c);
              for (let j = 0; j < 4; j++) quad4(out, 'stone', g[j], g[(j + 1) % 4], f[(j + 1) % 4], f[j], c);
            }
            u += w;
          }
        }
      });
    // blocks over and between the square windows
    for (const u of [-8.3, -2.78, 2.78, 8.3]) {
      const w = Math.abs(u) > 5 ? 1.55 : 1.55;
      const v = [[u - w, WY0 - 0.5], [u + w, WY0 - 0.5], [u + w, HEAD - 0.5], [u - w, HEAD - 0.5]];
      const f = v.map(([x, y]) => P(x, y, 0.16)),
        g = v.map(([x, y]) => P(x, y, -0.02));
      quad4(out, 'stone', ...f, STONE_B);
      for (let j = 0; j < 4; j++) quad4(out, 'stone', g[j], g[(j + 1) % 4], f[(j + 1) % 4], f[j], STONE_B);
    }
  });
  // cornice, coping and the flat top round the drum
  const top = plan(side, batter(HEAD)),
    lip = plan(side);
  const crown = [
    [top, HEAD],
    [grow(lip, detail === 0 ? 0.2 : 0), 52.3],
    [grow(lip, 0.25), 52.9],
    [grow(lip, 0.25), 55.6],
    [grow(lip, -0.35), CROWN],
  ];
  skin(out, 'smooth', detail === 0 ? [crown[0], crown[2], crown[4]] : crown, SMOOTH);
  extrude(out, 'smooth', grow(lip, -0.35), CROWN - 0.04, CROWN, TOP, { bottom: false });
}

// --------------------------------------------------------------------------------------- drum and top

const ringFrame = (a) => facade([0, 0], [Math.cos(a), -Math.sin(a)]);

function cornerBlocks(out, detail) {
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const box = (x0, x1, z0, z1, y, color) => {
        const [a, b] = span(sx, x0, x1),
          [c, d] = span(sz, z0, z1);
        abox(out, 'smooth', [a, CROWN - 0.3, c], [b, y, d], color, { bottom: false });
      };
      box(7, 13, 7, 13, 61.2, SMOOTH);
      if (detail === 0) continue;
      if (detail === 1) {
        box(6.4, 14.5, 6.4, 14.5, 57.9, SMOOTH_B);
        continue;
      }
      box(6.4, 11.6, 11, 14.5, 57.9, SMOOTH_B);
      box(11, 14.5, 6.4, 11.6, 57.9, SMOOTH_B);
      if (detail > 1) {
        box(6.9, 13.15, 6.9, 13.15, 58.3, SMOOTH_B);
        box(12.2, 14.2, 12.2, 14.2, 57.1, TOP);
      }
    }
}

/** A warrior leaning on his sword: feet at y0, ten metres tall at scale 1, his middle at distance d0. */
function warrior(out, F, y0, d0, s, detail, { saint = false } = {}) {
  const y = (v) => y0 + v * s,
    d = (v) => d0 + v * s,
    q = (v) => v * s;
  const R = (rows, n, color) => limb(out, 'smooth', F, rows.map(([h, u, e, ru, rd]) => [y(h), q(u), d(e), q(ru), q(rd)]), n, color);
  if (detail === 0) {
    fbox(out, 'smooth', F, -q(1.3), q(1.3), y(-0.5), y(9.3), d(-1.2), d(0.8), FIGURE);
    return;
  }
  if (detail === 1) {
    R([[0, 0, 0.1, 1.25, 0.7], [6.2, 0, 0, 1.15, 0.8], [8, 0, 0, 1.75, 0.85], [8.6, 0, 0, 0.55, 0.5], [9.9, 0, 0.1, 0.5, 0.5]], 5, FIGURE);
    return;
  }
  const n = detail === 3 ? 10 : 5;
  mirror((k) => {
    R(
      detail === 3
        ? [[0, k * 1.15, 0.55, 0.5, 0.95], [0.4, k * 1.12, 0.45, 0.48, 0.8], [0.75, k * 1.08, 0.1, 0.42, 0.48], [1.6, k * 1.05, 0.05, 0.42, 0.46], [2.6, k, 0, 0.58, 0.6], [3.2, k * 0.95, 0.08, 0.5, 0.52], [3.5, k * 0.92, 0.08, 0.62, 0.62], [4.8, k * 0.75, 0, 0.75, 0.7]]
        : [[0, k * 1.12, 0.4, 0.5, 0.9], [0.7, k * 1.08, 0.1, 0.44, 0.5], [2.6, k, 0, 0.56, 0.58], [4.4, k * 0.8, 0, 0.72, 0.7]],
      n,
      FIGURE,
    );
    const shoulder = [[7.1, k * 1.72, -0.05, 0.42, 0.5], [7.5, k * 1.75, -0.05, 0.62, 0.68], [8, k * 1.62, -0.05, 0.6, 0.64], [8.45, k * 1.35, -0.05, 0.35, 0.4]];
    R(detail === 3 ? shoulder : [shoulder[0], shoulder[2], shoulder[3]], n, FIGURE);
    const hand = saint ? [k * 0.55, y(5.9), d(1)] : [k * 0.3, y(6.15), d(1.25)];
    bar(out, 'smooth', F, [q(k * 1.78), y(7.6), d(0)], [q(k * 1.75), y(6.3), d(0.15)], q(0.72), q(0.72), FIGURE);
    bar(out, 'smooth', F, [q(k * 1.78), y(6.35), d(0.1)], [q(hand[0]), hand[1], hand[2]], q(0.55), q(0.55), FIGURE);
    if (detail === 3) R([[6, k * 1.78, 0.1, 0.32, 0.36], [6.3, k * 1.8, 0.1, 0.46, 0.5], [6.65, k * 1.78, 0.08, 0.36, 0.4]], 8, FIGURE_B);
  });
  // tunic, belt, chest
  R([[3.4, 0, -0.05, 1.42, 0.88], [4.6, 0, 0, 1.5, 0.98], [5.6, 0, 0, 1.28, 0.92], [6.1, 0, 0, 1.12, 0.85]], n + 2, FIGURE);
  const chest = [[6, 0, 0, 1.18, 0.92], [6.9, 0, 0.05, 1.38, 1], [7.7, 0, 0, 1.55, 0.95], [8.2, 0, -0.05, 1.3, 0.8], [8.55, 0, 0, 0.62, 0.55], [8.75, 0, 0.05, 0.46, 0.46]];
  R(detail === 3 ? chest : [chest[0], chest[2], chest[3], chest[5]], n + 2, FIGURE);
  // head, hair and beard
  const head = [[8.5, 0, 0.1, 0.4, 0.44], [8.9, 0, 0.18, 0.5, 0.56], [9.4, 0, 0.12, 0.54, 0.6], [9.8, 0, 0.05, 0.48, 0.52], [10.05, 0, 0, 0.22, 0.26]];
  R(detail === 3 ? head : [head[0], head[2], head[4]], n, FIGURE);
  if (saint) {
    fbox(out, 'smooth', F, -q(0.9), q(0.9), y(2.2), y(6.2), d(0.95), d(1.2), FIGURE_B, { bottom: true });
    fan(out, 'smooth', [[-0.9, 2.2], [0, -0.1], [0.9, 2.2]].map(([u, h]) => F.P(q(u), y(h), d(1.2))), FIGURE_B);
    tri(out, 'smooth', F.P(-q(0.9), y(2.2), d(0.95)), F.P(0, y(-0.1), d(0.95)), F.P(0, y(-0.1), d(1.2)), FIGURE_B);
    tri(out, 'smooth', F.P(0, y(-0.1), d(1.2)), F.P(0, y(-0.1), d(0.95)), F.P(q(0.9), y(2.2), d(0.95)), FIGURE_B);
    return;
  }
  blob(out, 'smooth', F, 0, y(8.75), d(0.55), q(0.36), q(0.42), q(0.26), FIGURE_B, detail === 3 ? 8 : 5, 3);
  fbox(out, 'smooth', F, -q(0.42), q(0.42), y(5.8), y(6.5), d(1), d(1.55), FIGURE, { bottom: true });
  fbox(out, 'smooth', F, -q(0.34), q(0.34), y(1.2), y(5.8), d(1.05), d(1.42), FIGURE_B);
  if (detail < 3) return;
  fbox(out, 'smooth', F, -q(0.09), q(0.09), y(9.05), y(9.42), d(0.66), d(0.84), FIGURE);
  fbox(out, 'smooth', F, -q(0.4), q(0.4), y(9.4), y(9.52), d(0.6), d(0.76), FIGURE, { bottom: true });
  R([[9.45, 0, -0.1, 0.62, 0.62], [9.8, 0, -0.08, 0.6, 0.6], [10.05, 0, -0.06, 0.36, 0.38]], 10, FIGURE_B);
  for (let i = -4; i <= 4; i++)
    fbox(out, 'smooth', F, q(i * 0.24 - 0.09), q(i * 0.24 + 0.09), y(7.95 - (16 - i * i) * 0.035), y(8.12 - (16 - i * i) * 0.035), d(0.72 - i * i * 0.012), d(1.06 - i * i * 0.02), FIGURE_B, { bottom: true });
  mirror((k) => bar(out, 'smooth', F, [q(k * 0.35), y(5.75), d(1.02)], [q(k * 1.3), y(4.1), d(0.75)], q(0.16), q(0.24), FIGURE_B));
  bar(out, 'smooth', F, [-q(1.12), y(6.05), d(0.55)], [q(1.12), y(6.05), d(0.55)], q(0.3), q(0.3), FIGURE_B);
}

function lion(out, F, detail) {
  fbox(out, 'smooth', F, -0.8, 0.8, 58.6, 63.1, 13, 14.2, FIGURE_B, { bottom: true });
  if (detail < 3) return;
  blob(out, 'smooth', F, 0, 62.4, 14.25, 0.72, 0.68, 0.5, FIGURE, 8, 4);
  blob(out, 'smooth', F, 0, 62.15, 14.7, 0.34, 0.3, 0.26, FIGURE, 6, 3);
  mirror((k) => blob(out, 'smooth', F, k * 0.6, 62.85, 14.05, 0.2, 0.24, 0.18, FIGURE_B, 5, 2));
  for (const y of [59.2, 59.9, 60.6]) fbox(out, 'smooth', F, -0.7, 0.7, y, y + 0.45, 14.1, 14.32, FIGURE, { bottom: true });
}

function crown(out, detail) {
  const n = pick(detail, 8, 14, 24, 72),
    turn = Math.PI / n;
  const L = (rows, color = SMOOTH, slot = 'smooth', capTop = true) =>
    lathe(out, slot, [0, 0], rows.map(([y, r]) => [y, r, r]), n, color, { capTop, capBottom: false, rotation: turn });
  if (detail === 0) {
    L([[CROWN - 0.2, 13.9], [61.3, 13.5]]);
    L([[61.2, 11.2], [75.5, 10.7]], SMOOTH_B);
    L([[75.4, 9.8], [79.2, 7.3]]);
  } else {
    L(
      detail === 1
        ? [[CROWN - 0.2, 13.9], [60.7, 13.7], [61.3, 13.1]]
        : [[CROWN - 0.2, 13.95], [58.8, 13.75], [60, 13.8], [60.7, 13.75], [61.1, 13.5], [61.3, 13]],
    );
    L([[61.2, 12.55], [62, 12.5]], SMOOTH_B);
    L([[61.9, 10.95], [68.2, 10.9]], SMOOTH_B, 'smooth', false);
    L([[68.2, 10.55], [71.2, 10.5], [71.2, 9.9], [75.2, 9.9]], SMOOTH_B);
  }
  for (let i = 0; i < 12; i++) {
    const F = ringFrame((i / 12) * 2 * Math.PI + Math.PI / 12),
      G = ringFrame((i / 12) * 2 * Math.PI);
    warrior(out, F, 62, 12.75, 1, detail);
    if (detail === 0) continue;
    if (detail > 1) lion(out, F, detail);
    // the buttress at the warrior's back and the tall pier between two warriors
    fbox(out, 'smooth', F, -1.7, 1.7, 61.8, 70.6, 10, 12.1, SMOOTH_B);
    fbox(out, 'smooth', G, -1.4, 1.4, 68, 75.6, 9.2, 11.1, i % 2 ? SMOOTH : SMOOTH_B);
    if (detail === 1) {
      flat(out, 'dark', G, [[-0.7, 63.4], [0.7, 63.4], [0.7, 66.6], [-0.7, 66.6]], 11.05, GLASS);
      continue;
    }
    fbox(out, 'smooth', F, -1.55, 1.55, 70.6, 71.1, 9.8, 11.7, TOP);
    // window between jambs, sill and the roll moulding over it
    fbox(out, 'dark', G, -0.62, 0.62, 63.4, 66.7, 10.6, 11.05, GLASS);
    mirror((k) => {
      const [a, b] = span(k, 0.62, 1.25);
      fbox(out, 'smooth', G, a, b, 62, 66.9, 10.5, 11.45, SMOOTH);
    });
    fbox(out, 'smooth', G, -1.6, 1.6, 62, 63.4, 10.6, 11.9, SMOOTH_B);
    const roll = detail === 3 ? 7 : 4;
    const rows = Array.from({ length: roll + 1 }, (_, j) => {
      const t = -Math.PI / 2 + (j / roll) * Math.PI;
      return [67.65 + 0.8 * Math.sin(t), 11.15 + 0.85 * Math.cos(t)];
    });
    for (let j = 0; j < roll; j++) {
      const [y0, d0] = rows[j],
        [y1, d1] = rows[j + 1];
      quad4(out, 'smooth', G.P(-1.75, y0, d0), G.P(1.75, y0, d0), G.P(1.75, y1, d1), G.P(-1.75, y1, d1), SMOOTH);
    }
    mirror((k) => {
      const pts = [G.P(k * 1.75, 66.85, 10.6), ...rows.map(([y, d]) => G.P(k * 1.75, y, d)), G.P(k * 1.75, 68.45, 10.6)];
      fan(out, 'smooth', k > 0 ? pts : pts.reverse(), SMOOTH);
    });
    for (const [y0, y1, w, d] of [[68.4, 69.6, 1.75, 11.45], [69.6, 70.7, 1.6, 11.3]]) fbox(out, 'smooth', G, -w, w, y0, y1, 9.6, d, SMOOTH_B);
    if (detail === 3) {
      for (const y of [71.9, 73.3, 74.6]) fbox(out, 'smooth', G, -1.44, 1.44, y, y + 0.06, 10.6, 11.13, STONE_D, { bottom: true });
      fbox(out, 'dark', F, -0.4, 0.4, 71.2, 72.7, 9.4, 9.98, VOID);
      fbox(out, 'smooth', G, -0.06, 0.06, 63.4, 66.7, 11, 11.1, STEEL);
      fbox(out, 'smooth', G, -0.62, 0.62, 65, 65.12, 11, 11.1, STEEL, { bottom: true });
    }
  }
  if (detail > 1) {
    const roll = [[73.3, 9.9], [73.4, 10.35], [73.7, 10.6], [74.1, 10.6], [74.4, 10.35], [74.5, 9.9]];
    L(roll, SMOOTH, 'smooth', false);
  }
  if (detail > 0) {
    const rings = [[75.1, 76, 9.75], [76, 76.7, 9.15], [76.7, 77.4, 8.55], [77.4, 78.2, 7.95], [78.2, 79.2, 7.3]];
    for (const [y0, y1, r] of rings) {
      const rows = [[y0 - 0.1, r + 0.05], [y1 - 0.12, r], [y1, r - 0.12]];
      L(detail === 3 ? rows : [rows[0], [y1, r]], y1 < 77 ? SMOOTH_B : SMOOTH);
    }
  }
  // neck with its four recesses, look-out slab, parapet, head of the stair
  L([[79, 6.65], [82, 6.4]], SMOOTH);
  const S = 5.35;
  if (detail === 0) {
    abox(out, 'smooth', [-S, 81.9, -S], [S, 85.7, S], SMOOTH);
    return;
  }
  for (const F of SIDES) {
    if (detail === 1) flat(out, 'dark', F, [[-0.8, 80.2], [0.8, 80.2], [0.8, 81.3], [-0.8, 81.3]], 6.6, VOID);
    else fbox(out, 'dark', F, -0.8, 0.8, 80.2, 81.3, 6, 6.74, VOID);
    if (detail === 3) fbox(out, 'smooth', F, -1.5, 1.5, 81.3, 81.9, 6, 6.8, STONE_D, { bottom: true });
    if (detail > 1) {
      mirror((k) => {
        const [a, b] = span(k, 1.5, 2.1);
        fbox(out, 'smooth', F, a, b, 79.2, 81.9, 5.8, 6.85, SMOOTH_B);
      });
      fbox(out, 'smooth', F, -2.1, 2.1, 79.2, 79.6, 5.8, 6.95, SMOOTH_B);
    }
  }
  const slab = [[-S, S], [S, S], [S, -S], [-S, -S]],
    well = [[-S + 0.8, S - 0.8], [S - 0.8, S - 0.8], [S - 0.8, -S + 0.8], [-S + 0.8, -S + 0.8]];
  extrude(out, 'smooth', slab, 81.9, 85.7, SMOOTH, { holes: [well], bottom: true, topColor: TOP });
  fan(out, 'paving', [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, z]) => [x * (S - 0.7), 84.4, z * (S - 0.7)]), KERB);
  lathe(out, 'smooth', [0, 0], [[84.3, 1.35, 1.35], [85.9, 1.3, 1.3], [86.1, 0.9, 0.9]], detail === 3 ? 14 : 8, SMOOTH_B, { capTop: true, capBottom: false });
  if (detail === 3) {
    for (const F of SIDES) {
      fbox(out, 'smooth', F, -S - 0.02, S + 0.02, 83.75, 83.82, S - 0.05, S + 0.06, STONE_D, { bottom: true });
      bar(out, 'smooth', F, [-S + 0.5, 86.05, S - 0.4], [S - 0.5, 86.05, S - 0.4], 0.06, 0.06, STEEL);
      for (let u = -4.8; u < 5; u += 1.6) bar(out, 'smooth', F, [u, 85.65, S - 0.4], [u, 86.05, S - 0.4], 0.05, 0.05, STEEL);
    }
  }
}

// --------------------------------------------------------------------------------- front and plaza

const WALLS = [
  [29.6, 9.4],
  [25.2, 10.9],
  [21.4, 13.1],
  [18.4, 15],
  [14, 18.9],
];
const slope = (y) => 36.6 - (y / 18.9) * 1.7;

function letters(out, F, text, u0, y0, h, d) {
  const G = { G: [[1, 1, 0, 1], [0, 1, 0, 0], [0, 0, 1, 0], [1, 0, 1, 0.5], [1, 0.5, 0.5, 0.5]], O: [[0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 0, 1], [0, 1, 0, 0]], T: [[0, 1, 1, 1], [0.5, 1, 0.5, 0]], M: [[0, 0, 0, 1], [0, 1, 0.5, 0.4], [0.5, 0.4, 1, 1], [1, 1, 1, 0]], I: [[0.5, 0, 0.5, 1]], U: [[0, 1, 0, 0], [0, 0, 1, 0], [1, 0, 1, 1]], N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]], S: [[1, 1, 0, 1], [0, 1, 0, 0.5], [0, 0.5, 1, 0.5], [1, 0.5, 1, 0], [1, 0, 0, 0]] };
  let u = u0;
  for (const c of text) {
    if (c === ' ') {
      u += h * 0.9;
      continue;
    }
    for (const [a, b, e, f] of G[c]) bar(out, 'smooth', F, [u + a * h * 0.62, y0 + b * h, d], [u + e * h * 0.62, y0 + f * h, d], 0.2, 0.2, FIGURE);
    u += h * 0.95;
  }
}

function front(out, detail) {
  const F = SIDES[0];
  let foot = DEEP;
  const walls = detail === 0 ? [WALLS[1], WALLS[4]] : WALLS;
  walls.forEach(([w, y], i) => {
    const low = i === 0 ? DEEP : foot;
    const a = slope(low),
      b = slope(y),
      color = i % 2 ? STONE_D : STONE_B;
    quad4(out, 'stone', F.P(-w, low, a), F.P(w, low, a), F.P(w, y, b), F.P(-w, y, b), color);
    mirror((s) => {
      const pts = [F.P(s * w, low, a), F.P(s * w, low, 28), F.P(s * w, y, 28), F.P(s * w, y, b)];
      fan(out, 'stone', s > 0 ? pts : pts.reverse(), color);
    });
    quad4(out, 'smooth', F.P(-w, y, b), F.P(w, y, b), F.P(w, y, 31.6), F.P(-w, y, 31.6), TOP);
    const walk = y - 1.15;
    quad4(out, 'stone', F.P(w, walk, 31.6), F.P(-w, walk, 31.6), F.P(-w, y, 31.6), F.P(w, y, 31.6), color);
    quad4(out, 'smooth', F.P(-w, walk, 31.6), F.P(w, walk, 31.6), F.P(w, walk, 28), F.P(-w, walk, 28), TOP);
    if (detail > 1) fbox(out, 'smooth', F, -w - 0.12, w + 0.12, y - 0.45, y + 0.06, 31.5, b + 0.2, TOP, { bottom: true });
    foot = y - 1.2;
  });
  const door = [[-0.95, 0.05], [0.95, 0.05], [0.95, 2.7], [-0.95, 2.7]];
  if (detail === 0) return;
  // St Michael before his shield, halo and wings, over the small door
  fbox(out, 'smooth', F, -3.6, 3.6, DEEP, 3, 34, 38, STONE_B);
  flat(out, 'dark', F, door, 38.08, VOID);
  fbox(out, 'smooth', F, -2.9, 2.9, 3, 12.6, 34, 36.9, RELIEF);
  warrior(out, F, 3, 37.7, 1.1, Math.max(detail, 1), { saint: detail > 1 });
  if (detail === 1) {
    lathe(out, 'smooth', [0, 0], [[13.1, 0.1, 0.1], [13.2, 0.1, 0.1]], 3, FIGURE, {});
    return;
  }
  const disc = Array.from({ length: detail === 3 ? 20 : 10 }, (_, i) => {
    const t = (i / (detail === 3 ? 20 : 10)) * 2 * Math.PI;
    return [1.95 * Math.cos(t), 13.35 + 1.95 * Math.sin(t)];
  });
  flat(out, 'smooth', F, disc, 37.35, FIGURE_B);
  disc.forEach((p, i) => {
    const q = disc[(i + 1) % disc.length];
    quad4(out, 'smooth', F.P(p[0], p[1], 34.8), F.P(q[0], q[1], 34.8), F.P(q[0], q[1], 37.35), F.P(p[0], p[1], 37.35), FIGURE_B);
  });
  mirror((s) => {
    const feathers = detail === 3 ? 9 : 4;
    for (let i = 0; i < feathers; i++) {
      const t = i / (feathers - 1);
      bar(out, 'smooth', F, [s * 2.4, 13.2 + t * 1.9, 36.2 - t * 0.3], [s * (6.4 - t * 1.6), 10.2 + t * 4.9, 35.75 - t * 0.35], 0.55, 0.5, i % 2 ? RELIEF : FIGURE_B);
    }
    const [a, b] = span(s, 2.9, 4.1);
    fbox(out, 'smooth', F, a, b, 3, 12.2, 34, 36.6, FIGURE_B);
    // the battle: fallen men, horses and streaming clouds, in low relief
    const rand = scatter(s > 0 ? 511 : 823);
    const bands = detail === 3 ? 11 : 5;
    for (let i = 0; i < bands; i++) {
      const y = 1.6 + (i / bands) * 8.4,
        reach = Math.min(19.5, 26 - y * 0.75) - rand() * 2.5,
        [p, q] = span(s, 4.6 + rand(), reach);
      fbox(out, 'smooth', F, p, q, y, y + 0.34 + rand() * 0.2, 34, slope(y) + 0.22 + rand() * 0.25, i % 2 ? RELIEF : STONE_C, { bottom: true });
    }
    const forms = detail === 3 ? 15 : 5;
    for (let i = 0; i < forms; i++) {
      const u = s * (5.2 + (i / forms) * 12.6 + rand()),
        y = 1.7 + rand() * 6.4;
      blob(out, 'smooth', F, u, y, slope(y) + 0.1, 0.8 + rand() * 1.1, 0.45 + rand() * 0.35, 0.6, i % 3 ? RELIEF : FIGURE_B, detail === 3 ? 9 : 6, detail === 3 ? 4 : 3);
      if (detail === 3) {
        blob(out, 'smooth', F, u + s * (1.2 + rand() * 0.5), y + 0.7, slope(y) + 0.25, 0.36, 0.42, 0.4, FIGURE, 7, 3);
        bar(out, 'smooth', F, [u, y + 0.2, slope(y) + 0.45], [u - s * (1.6 + rand()), y + 1.4 - rand() * 2, slope(y) + 0.35], 0.34, 0.34, RELIEF);
        bar(out, 'smooth', F, [u + s * 0.5, y - 0.2, slope(y) + 0.4], [u + s * (1.8 + rand()), y - 1 + rand(), slope(y) + 0.35], 0.3, 0.3, FIGURE_B);
      }
    }
    // eagle of the relief's inner end
    blob(out, 'smooth', F, s * 5.4, 2.6, 37, 1.3, 0.9, 0.9, FIGURE, detail === 3 ? 10 : 6, 4);
    blob(out, 'smooth', F, s * 4.5, 3.9, 37.2, 0.5, 0.55, 0.55, FIGURE, detail === 3 ? 8 : 5, 3);
  });
  if (detail === 3) letters(out, F, 'GOTT MIT UNS', -7.6, 16.1, 1.35, slope(16.8) + 0.08);
  // rough courses on the wings of the wall
  if (detail === 3)
    mirror((s) => {
      const rand = scatter(s > 0 ? 61 : 67);
      WALLS.slice(0, 4).forEach(([w, top], i) => {
        for (let y = i === 0 ? 0.3 : WALLS[i - 1][1]; y < top - 1; y += 1.1) {
          let u = Math.max(20, 27 - y * 0.6);
          while (u < w - 0.8) {
            const len = Math.min(w - u, 1 + rand() * 1.8);
            if (rand() < 0.5) {
              const [p, q] = span(s, u + 0.05, u + len - 0.05);
              fbox(out, 'stone', F, p, q, y, y + 0.6, 34, slope(y) + 0.14 + rand() * 0.12, [STONE, STONE_C, STONE_D][Math.floor(rand() * 3)], { bottom: true });
            }
            u += len;
          }
        }
      });
    });
}

/** Retaining walls round the plaza: flanks ending in bearded heads, sides with a pillared niche. */
function plaza(out, detail) {
  const F = SIDES[0];
  mirror((s) => {
    const u = (a, b) => span(s, a, b);
    // flank wall with its walk and parapet
    const [a, b] = u(30, 61.5),
      [o, r] = u(24, 30);
    fbox(out, 'stone', F, a, b, DEEP, 7.75, 36.6, 43, STONE_B);
    if (detail > 0) fbox(out, 'stone', F, o, r, DEEP, 7.75, 39, 43, STONE_B);
    else fbox(out, 'stone', F, o, r, DEEP, 7.75, 36.6, 43, STONE_B);
    if (detail > 2) {
      const [v, w] = u(30, 55);
      fbox(out, 'paving', F, v, w, 7.6, 7.82, 36.6, 41.6, PLAZA);
      fbox(out, 'paving', SIDES[s > 0 ? 3 : 1], s > 0 ? 36.6 : -74, s > 0 ? 74 : -36.6, 7.6, 7.82, -61.5, -57, PLAZA);
    }
    const [c, d] = u(24, 55.2);
    if (detail > 0) fbox(out, 'smooth', F, c, d, 7.4, 8.7, 41.6, 43.2, SMOOTH, { bottom: true });
    if (detail > 1) fbox(out, 'stone', F, c, d, DEEP, 1.1, 42, 43.45, STONE_D);
    // side wall: 0 at the face, its walk behind
    const S = SIDES[s > 0 ? 3 : 1],
      face = -55;
    // in that frame u runs along the wall, d is measured toward the plaza
    const w0 = s > 0 ? 43 : -76,
      w1 = s > 0 ? 76 : -43;
    fbox(out, 'stone', S, w0, w1, DEEP, 7.75, -61.5, detail > 1 ? face - 1.7 : face, STONE_B);
    if (detail > 0) fbox(out, 'smooth', S, w0, w1, 7.4, 8.7, face - 2, face + 0.15, SMOOTH, { bottom: true });
    if (detail > 1) {
      fbox(out, 'stone', S, w0, w1, DEEP, 1, face - 2, face, STONE_D);
      fbox(out, 'stone', S, w0, w1, 6, 7.5, face - 2, face, STONE, { bottom: true });
      const pier = (p, q) => fbox(out, 'stone', S, p, q, 0.9, 6.1, face - 2, face + 0.1, STONE);
      const dir = s > 0 ? 1 : -1;
      const put = (p, q) => pier(Math.min(p * dir, q * dir), Math.max(p * dir, q * dir));
      put(43, 47.4);
      put(71.6, 76);
      for (let i = 0; i < 6; i++) {
        const m = 49.9 + i * 3.84;
        if (i > 0) put(m - 1.92 - 0.75, m - 1.92 + 0.75);
        const v = [[m * dir - 1.2, 1], [m * dir + 1.2, 1], [m * dir + 1.2, 6], [m * dir - 1.2, 6]];
        flat(out, 'dark', S, v, face - 1.62, VOID);
        if (detail === 3 && i > 0) {
          const e = (m - 1.92) * dir;
          fbox(out, 'stone', S, e - 0.9, e + 0.9, 5.3, 6.05, face - 1.5, face + 0.32, STONE_C, { bottom: true });
          fbox(out, 'stone', S, e - 0.85, e + 0.85, 0.9, 1.7, face - 1.5, face + 0.28, STONE_C);
        }
      }
      fbox(out, 'paving', S, w0 + (s > 0 ? 3 : 0), w1 - (s > 0 ? 0 : 3), -0.6, 0.55, face, face + 1.2, STEP);
    }
    // the cross wall that ends the side
    const [e, f] = s > 0 ? [55, 62.4] : [-69.5, -55];
    fbox(out, 'stone', F, e, f, DEEP, 8.7, 74, 76.1, STONE_B);
    // stair behind the flank wall up to the walk
    const n = pick(detail, 0, 2, 10, 40);
    for (let i = 0; i < n; i++) {
      const [p, q] = u(20 + ((30 - 20) * i) / n, 20 + (10 * (i + 1)) / n);
      fbox(out, 'smooth', F, p, q, DEEP, (7.75 * (i + 1)) / n, 36, 39, STEP);
    }
    // the bearded head at the end of the wall, looking to the middle
    const [g, h] = u(20.8, 24.6);
    fbox(out, 'smooth', F, g, h, DEEP, 8.6, 39, 43.4, SMOOTH_B);
    const [i, j] = u(18, 20.8);
    if (detail > 1) fbox(out, 'smooth', F, i, j, DEEP, 2.6, 39.2, 43.2, SMOOTH_B);
    if (detail < 2) return;
    const H = facade([s * 20.8, 41.2], [0, s]);
    const m = detail === 3 ? 12 : 8;
    limb(out, 'smooth', H, [[2.4, 0, -0.6, 1.9, 1.5], [5, 0, -0.5, 1.85, 1.6], [6.6, 0, -0.6, 1.75, 1.6], [8, 0, -0.8, 1.95, 1.7], [9, 0, -1.1, 1.6, 1.4], [9.5, 0, -1.3, 0.7, 0.7]], m, FIGURE);
    limb(out, 'smooth', H, [[2.45, 0, 0.6, 1.5, 0.8], [4, 0, 0.6, 1.3, 0.75], [5.4, 0, 0.7, 0.95, 0.5], [5.9, 0, 0.7, 0.5, 0.3]], m, FIGURE_B);
    const [i2, j2] = u(18.6, 20.6);
    fbox(out, 'smooth', F, i2, j2, 2.6, 3.5, 39.8, 42.6, FIGURE_B);
    if (detail < 3) return;
    for (let k = -4; k <= 4; k++) fbox(out, 'smooth', H, k * 0.29 - 0.09, k * 0.29 + 0.09, 2.5, 5.2 - Math.abs(k) * 0.12, 0.9, 1.52 - Math.abs(k) * 0.09, FIGURE, { bottom: true });
    fbox(out, 'smooth', H, -0.24, 0.24, 6, 7.4, 0.7, 1.5, FIGURE_B, { bottom: true });
    mirror((k) => {
      blob(out, 'smooth', H, k * 0.75, 6.85, 0.88, 0.32, 0.2, 0.22, FIGURE_B, 6, 3);
      bar(out, 'smooth', H, [k * 0.2, 7.4, 1.2], [k * 1.35, 7.15, 0.75], 0.32, 0.3, FIGURE_B);
      bar(out, 'smooth', H, [k * 0.15, 5.95, 1.3], [k * 0.95, 5.4, 0.95], 0.26, 0.26, FIGURE);
    });
    for (let k = 0; k < 4; k++) limb(out, 'smooth', H, [[7.65 + k * 0.42, 0, -0.75, 2.02 - k * 0.12, 1.78 - k * 0.12], [7.85 + k * 0.42, 0, -0.8, 2 - k * 0.14, 1.76 - k * 0.14]], 14, FIGURE_B);
  });
  // paving, its grass edges left to the ground; the stair down to the basin between two blocks
  const pave = [
    [-55, 36], [55, 36], [55, 76], [46.5, 76], [46.5, 66], [44, 62.6], [40, 61.5], [-40, 61.5], [-44, 62.6], [-46.5, 66], [-46.5, 76], [-55, 76],
  ].reverse();
  extrude(out, 'paving', pave, -1.4, 0.02, PLAZA, { bottom: false });
  const n = pick(detail, 1, 3, 8, 17);
  for (let i = 0; i < n; i++) {
    const a = 62 + (7.6 * i) / n,
      y = (-2.6 * (i + (detail === 0 ? 0.5 : 0))) / n;
    fbox(out, 'paving', F, -19.6, 19.6, -5, y, a - 0.6, a + 7.6 / n, STEP);
  }
  fbox(out, 'paving', F, -33, 33, -5.4, -2.6, 69.4, 76.6, KERB);
  mirror((s) => {
    const [a, b] = span(s, 19.2, 26.3);
    fbox(out, 'stone', F, a, b, -5, 0.05, 61.4, 68.9, STONE_B);
    if (detail > 1) fbox(out, 'smooth', F, a - 0.12, b + 0.12, -0.35, 0.2, 61.4, 69.05, TOP, { bottom: true });
  });
  if (detail === 3) {
    for (const u of [-15.4, 15.4]) {
      for (let i = 0; i <= 4; i++) bar(out, 'smooth', F, [u, -0.65 * i, 62 + 1.9 * i], [u, 1 - 0.65 * i, 62 + 1.9 * i], 0.06, 0.06, STEEL);
      bar(out, 'smooth', F, [u, 1, 62], [u, -1.6, 69.6], 0.07, 0.07, STEEL);
    }
  }
}

/** Walk and pale kerb round the terraces on top of the mound, and the narrow stair up its back. */
function mound(out, detail) {
  const ring = [[-33, 9.5], [33, 9.5], [33, -33.4], [-33, -33.4]];
  extrude(out, 'paving', ring, 11, 17.75, PLAZA, { bottom: false });
  if (detail === 0) return;
  const kerb = (a, b) => abox(out, 'paving', [a[0], 12, a[1]], [b[0], 18.2, b[1]], KERB, { bottom: false });
  kerb([-33.2, -33.6], [-1.6, -32.9]);
  kerb([1.6, -33.6], [33.2, -32.9]);
  kerb([-33.2, -32.9], [-32.5, 9.7]);
  kerb([32.5, -32.9], [33.2, 9.7]);
  if (detail > 1) {
    kerb([-32.5, 9], [-28.2, 9.7]);
    kerb([28.2, 9], [32.5, 9.7]);
  }
  const F = SIDES[2],
    n = pick(detail, 1, 4, 16, 58);
  for (let i = 0; i < n; i++) {
    const a = 56 - (22.5 * i) / n,
      b = 56 - (22.5 * (i + 1)) / n,
      y = 7.7 + (10 * (i + 1)) / n;
    fbox(out, 'paving', F, -1.2, 1.2, y - 5, y, b, a, KERB);
  }
  if (detail < 3) return;
  mirror((s) => {
    bar(out, 'smooth', F, [s * 1.15, 8.8, 56], [s * 1.15, 18.8, 33.5], 0.06, 0.06, STEEL);
    for (let i = 0; i <= 12; i++) bar(out, 'smooth', F, [s * 1.15, 7.7 + (10 * i) / 12, 56 - (22.5 * i) / 12], [s * 1.15, 8.8 + (10 * i) / 12, 56 - (22.5 * i) / 12], 0.05, 0.05, STEEL);
  });
}

function build(out, detail) {
  mound(out, detail);
  terraces(out, detail);
  SIDES.forEach((F, k) => {
    stairGroup(out, F, detail, k);
  });
  body(out, detail);
  cornerBlocks(out, detail);
  crown(out, detail);
  front(out, detail);
  plaza(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'smooth', 'rock', 'paving', 'dark'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
