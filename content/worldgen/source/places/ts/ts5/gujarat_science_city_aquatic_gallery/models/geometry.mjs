/** Aquatic Gallery, Gujarat Science City: seven stepped sectors round a raised court with a drum, and a lattice over the entrance. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.7, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.8, metallic: 0 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  drum: { slot: 'door', graph: 'metal_painted', roughness: 0.55, metallic: 0.1 },
  lattice: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.05 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Glazing and water',
    roughness: 0.25,
    metallic: 0.1,
  },
};
const WHITE = [rgb('cfd0cc'), rgb('cccdc9'), rgb('d2d3cf')],
  RIM = rgb('dfe0dd'),
  REVEAL = rgb('a9aba8'),
  ROOF = [rgb('b9bfc0'), rgb('b6bcbe')],
  COURT = rgb('5d5a61'),
  STONE = rgb('a9a6a2'),
  DRUM = [rgb('4a525a'), rgb('3f464d')],
  DRUM_TOP = [rgb('a7adaf'), rgb('a3a9ac')],
  GLASS = [rgb('2f4450'), rgb('38505d'), rgb('2a3c47')],
  BLUE = rgb('45708c'),
  WATER = rgb('3a7fae'),
  FRAME = rgb('cfd6d9');

/**
 * Plan in meters on the map: east and south of the center of OpenStreetMap way 1196756502. The frame is turned so that
 * +Z looks out of the entrance, 30 degrees south of east. Heights come from two photographs of the official scale model.
 */
const TURN = Math.PI / 3,
  C = Math.cos(TURN),
  N = Math.sin(TURN);
const at = ([e, s], y) => [e * C - s * N, y, e * N + s * C];
const HUB = [3.5, 2.5],
  AXIS = [4, 3],
  FOOT = -1.5,
  COURT_Y = 8.2,
  LIP = 0.5;
/** Each sector: outer and inner edge as start, middle and end; heights of both edges at start and end. */
const SECTORS = [
  {
    out: [
      [47.1, 7.2],
      [44.4, -8],
      [33.5, -25],
    ],
    inn: [
      [24.1, 3.4],
      [23.4, -5.6],
      [18.9, -13],
    ],
    ho: [9.7, 9.4],
    hi: [10, 9.4],
  },
  {
    out: [
      [34.4, -26],
      [19.8, -35.6],
      [3.8, -36],
    ],
    inn: [
      [15.8, -11.4],
      [7.6, -15.6],
      [-0.6, -17],
    ],
    ho: [11.6, 12.1],
    hi: [11.6, 11.2],
  },
  {
    out: [
      [4.6, -39.2],
      [-11.8, -35.6],
      [-22, -24.6],
    ],
    inn: [
      [-1.1, -13.7],
      [-7.8, -12.7],
      [-14.8, -8.4],
    ],
    ho: [14.6, 14.3],
    hi: [12.9, 13],
  },
  {
    out: [
      [-23.7, -27.2],
      [-34.2, -12.6],
      [-36.6, 4.5],
    ],
    inn: [
      [-12.9, -5.6],
      [-16.6, -0.6],
      [-18.8, 5.3],
    ],
    ho: [17.2, 15],
    hi: [14.2, 13.6],
  },
  {
    out: [
      [-38.7, 4.9],
      [-35, 18.8],
      [-25.4, 31.5],
    ],
    inn: [
      [-15.9, 8.4],
      [-14.8, 14],
      [-9.7, 21.1],
    ],
    ho: [17.8, 15.8],
    hi: [15.1, 14.8],
  },
  {
    out: [
      [-27, 32.9],
      [-15.6, 40.7],
      [-0.1, 42.2],
    ],
    inn: [
      [-7.1, 20.2],
      [-3.2, 22.2],
      [2, 22.3],
    ],
    ho: [18.15, 16.2],
    hi: [15.6, 14.2],
  },
  {
    out: [
      [-0.5, 44.9],
      [14.6, 40.6],
      [26.8, 32.3],
    ],
    inn: [
      [2.5, 21.4],
      [11.5, 19.8],
      [18, 14.9],
    ],
    ho: [17.3, 14.4],
    hi: [13.8, 13.7],
  },
];
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
const polar = ([e, s]) => [
  Math.hypot(e - HUB[0], s - HUB[1]),
  Math.atan2(-(s - HUB[1]), e - HUB[0]),
];
/** Smooth curve round the hub through three points; the angle grows from east over north to west. */
function arc(points) {
  const [a, b, c] = points.map(polar),
    turn = (v, from) => {
      let d = v - from;
      while (d <= 0) d += Math.PI * 2;
      return from + d;
    };
  const t1 = turn(b[1], a[1]),
    t2 = turn(c[1], t1),
    m = (t1 - a[1]) / (t2 - a[1]);
  return (t) => {
    const w = a[1] + (t2 - a[1]) * t;
    const r =
      (a[0] * (t - m) * (t - 1)) / m +
      (b[0] * t * (t - 1)) / (m * (m - 1)) +
      (c[0] * t * (t - m)) / (1 - m);
    return [HUB[0] + Math.cos(w) * r, HUB[1] - Math.sin(w) * r];
  };
}
const curves = SECTORS.map((s) => ({ out: arc(s.out), inn: arc(s.inn) }));
const outward = ([e, s]) => {
  const l = Math.hypot(e - HUB[0], s - HUB[1]);
  return [(e - HUB[0]) / l, (s - HUB[1]) / l];
};
const shift = (p, d) => {
  const n = outward(p);
  return [p[0] + n[0] * d, p[1] + n[1] * d];
};

const UV = [
  [0, 0],
  [1, 0],
  [0, 1],
];
function tri(out, slot, points, color, want) {
  let p = points,
    n = normalFor(...p);
  if (!n.every(Number.isFinite)) return;
  if (n[0] * want[0] + n[1] * want[1] + n[2] * want[2] < 0) {
    p = [p[0], p[2], p[1]];
    n = n.map((v) => -v);
  }
  const u = p[1].map((v, i) => v - p[0][i]),
    w = p[2].map((v, i) => v - p[0][i]);
  const area = Math.hypot(
    u[1] * w[2] - u[2] * w[1],
    u[2] * w[0] - u[0] * w[2],
    u[0] * w[1] - u[1] * w[0],
  );
  if (area > 1e-4) out.addTriangle(slot, 'palette:#ffffff', p, n, UV, color);
}
function quad(out, slot, a, b, c, d, color, want) {
  tri(out, slot, [a, b, c], color, want);
  tri(out, slot, [a, c, d], color, want);
}
const UP = [0, 1, 0],
  DOWN = [0, -1, 0];
/** Direction on the map as a model vector. */
const dir = ([e, s]) => at([e, s], 0);
/** Upright strip between two plan points, heights given for each end. */
const strip = (out, slot, p, q, [p0, p1], [q0, q1], color, want) =>
  quad(out, slot, at(p, p0), at(q, q0), at(q, q1), at(p, p1), color, dir(want));
/** Beam between two plan points: half width w, from y0 to y1. */
function beam(out, slot, p, q, w, y0, y1, color, faces = 'udlr') {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  if (l < 1e-6) return;
  const n = [(-(q[1] - p[1]) / l) * w, ((q[0] - p[0]) / l) * w],
    m = [-n[0], -n[1]],
    add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  if (faces.includes('u'))
    quad(
      out,
      slot,
      at(add(p, n), y1),
      at(add(q, n), y1),
      at(add(q, m), y1),
      at(add(p, m), y1),
      color,
      UP,
    );
  if (faces.includes('d'))
    quad(
      out,
      slot,
      at(add(p, n), y0),
      at(add(q, n), y0),
      at(add(q, m), y0),
      at(add(p, m), y0),
      color,
      DOWN,
    );
  if (faces.includes('l')) strip(out, slot, add(p, n), add(q, n), [y0, y1], [y0, y1], color, n);
  if (faces.includes('r')) strip(out, slot, add(p, m), add(q, m), [y0, y1], [y0, y1], color, m);
  if (faces.includes('e')) {
    const d = [q[0] - p[0], q[1] - p[1]];
    strip(out, slot, add(p, n), add(p, m), [y0, y1], [y0, y1], color, [-d[0], -d[1]]);
    strip(out, slot, add(q, n), add(q, m), [y0, y1], [y0, y1], color, d);
  }
}
/** Flat polygon at height y. */
function plate(out, slot, points, y, color, want = UP) {
  const ids = earcut(points.flat());
  for (let i = 0; i < ids.length; i += 3)
    tri(
      out,
      slot,
      [0, 1, 2].map((k) => at(points[ids[i + k]], y)),
      color,
      want,
    );
}

const STEPS = [3, 6, 20, 24];
/** Openings of the outer wall: the window strip over the pool and the row of slits. */
const POOL_STRIP = { sector: 0, from: 0.2, to: 0.985, low: 0.3, high: 2.9, deep: 1.3 },
  SLITS = { sector: 1, count: 8, from: 0.085, to: 0.86, low: 2.1, high: 7, half: 0.7 };

/** One sector: outer and inner wall, sloped roof behind a parapet, and the tall wall where it starts. */
function sector(out, level, k) {
  const s = SECTORS[k],
    { out: O, inn: I } = curves[k],
    n = STEPS[level],
    ho = (t) => lerp(...s.ho, t),
    hi = (t) => lerp(...s.hi, t),
    deep = level > 1 ? LIP : 0,
    thick = 0.4;
  const stops = Array.from({ length: n + 1 }, (_, i) => i / n);
  if (k === POOL_STRIP.sector && level > 0) stops.push(POOL_STRIP.from, POOL_STRIP.to);
  stops.sort((a, b) => a - b);
  for (let i = 0; i + 1 < stops.length; i++) {
    const [t0, t1] = [stops[i], stops[i + 1]];
    if (t1 - t0 < 1e-6) continue;
    const [p, q, a, b] = [O(t0), O(t1), I(t0), I(t1)],
      n0 = outward(p),
      m0 = [-n0[0], -n0[1]],
      open =
        k === POOL_STRIP.sector &&
        level > 0 &&
        t0 > POOL_STRIP.from - 1e-6 &&
        t1 < POOL_STRIP.to + 1e-6;
    const color = WHITE[level > 1 ? i % 3 : 0];
    if (open) {
      const w = POOL_STRIP,
        [p1, q1] = [shift(p, -w.deep), shift(q, -w.deep)];
      strip(out, 'wall', p, q, [w.high, ho(t0)], [w.high, ho(t1)], color, n0);
      strip(out, 'wall', p, q, [FOOT, w.low], [FOOT, w.low], color, n0);
      quad(out, 'wall', at(p, w.high), at(q, w.high), at(q1, w.high), at(p1, w.high), REVEAL, DOWN);
      quad(out, 'base', at(p, w.low), at(q, w.low), at(q1, w.low), at(p1, w.low), STONE, UP);
      strip(out, 'glass', p1, q1, [w.low, w.high], [w.low, w.high], GLASS[i % 3], n0);
      if (level > 2)
        for (const f of [0, 0.5])
          beam(
            out,
            'lattice',
            mix(p1, q1, f),
            shift(mix(p1, q1, f), 0.12),
            0.04,
            w.low,
            w.high,
            FRAME,
            'lre',
          );
    } else strip(out, 'wall', p, q, [FOOT, ho(t0)], [FOOT, ho(t1)], color, n0);
    strip(out, 'wall', a, b, [COURT_Y - 0.4, hi(t0)], [COURT_Y - 0.4, hi(t1)], color, m0);
    if (k === 0 && level > 2) {
      const [e, f] = [shift(p, 0.03), shift(q, 0.03)];
      strip(out, 'wall', e, f, [4.05, 4.12], [4.05, 4.12], REVEAL, n0);
    }
    // roof between the parapets
    const [p2, q2, a2, b2] = deep
      ? [shift(p, -thick), shift(q, -thick), shift(a, thick), shift(b, thick)]
      : [p, q, a, b];
    quad(
      out,
      'roof',
      at(p2, ho(t0) - deep),
      at(q2, ho(t1) - deep),
      at(b2, hi(t1) - deep),
      at(a2, hi(t0) - deep),
      ROOF[level > 1 ? i % 2 : 0],
      UP,
    );
    if (!deep) continue;
    quad(out, 'wall', at(p, ho(t0)), at(q, ho(t1)), at(q2, ho(t1)), at(p2, ho(t0)), RIM, UP);
    quad(out, 'wall', at(a, hi(t0)), at(b, hi(t1)), at(b2, hi(t1)), at(a2, hi(t0)), RIM, UP);
    strip(out, 'wall', p2, q2, [ho(t0) - deep, ho(t0)], [ho(t1) - deep, ho(t1)], RIM, m0);
    strip(out, 'wall', a2, b2, [hi(t0) - deep, hi(t0)], [hi(t1) - deep, hi(t1)], RIM, n0);
  }
  // cheeks at both ends of the window strip
  if (k === POOL_STRIP.sector && level > 0)
    for (const [t, d] of [
      [POOL_STRIP.from, 1],
      [POOL_STRIP.to, -1],
    ]) {
      const p = O(t),
        q = O(t + d * 0.05);
      strip(
        out,
        'wall',
        p,
        shift(p, -POOL_STRIP.deep),
        [POOL_STRIP.low, POOL_STRIP.high],
        [POOL_STRIP.low, POOL_STRIP.high],
        REVEAL,
        [q[0] - p[0], q[1] - p[1]],
      );
    }
  // end walls
  for (const [t, sign] of [
    [0, -1],
    [1, 1],
  ]) {
    const p = O(t),
      a = I(t),
      q = O(t + sign * 0.02),
      way = [q[0] - p[0], q[1] - p[1]],
      top = [ho(t), hi(t)];
    if (k === 2 && t === 0 && level > 0) glassWall(out, level, p, a, top, way);
    else strip(out, 'wall', p, a, [FOOT, top[0]], [FOOT, top[1]], WHITE[1], way);
    if (!deep) continue;
    const into = (v) => {
      const l = Math.hypot(...way);
      return [v[0] - (way[0] / l) * thick, v[1] - (way[1] / l) * thick];
    };
    const [p2, a2] = [into(p), into(a)];
    quad(out, 'wall', at(p, top[0]), at(a, top[1]), at(a2, top[1]), at(p2, top[0]), RIM, UP);
    strip(
      out,
      'wall',
      p2,
      a2,
      [top[0] - deep - 0.05, top[0]],
      [top[1] - deep - 0.05, top[1]],
      RIM,
      [-way[0], -way[1]],
    );
  }
}
/** The start of the third sector is glazed in a white frame. */
function glassWall(out, level, p, a, [hp, ha], way) {
  const l = Math.hypot(p[0] - a[0], p[1] - a[1]),
    f = 0.55 / l,
    top = (t) => lerp(hp, ha, t),
    pt = (t) => mix(p, a, t);
  const cut = 1 - 4 / l;
  strip(out, 'wall', pt(0), pt(f), [FOOT, top(0)], [FOOT, top(f)], RIM, way);
  strip(out, 'wall', pt(cut), pt(1), [FOOT, top(cut)], [FOOT, top(1)], WHITE[1], way);
  strip(out, 'wall', pt(f), pt(cut), [top(f) - 0.6, top(f)], [top(cut) - 0.6, top(cut)], RIM, way);
  strip(out, 'wall', pt(f), pt(cut), [FOOT, 0.2], [FOOT, 0.2], WHITE[1], way);
  const n = level > 2 ? 12 : level > 1 ? 6 : 1;
  for (let i = 0; i < n; i++) {
    const [u, v] = [lerp(f, cut, i / n), lerp(f, cut, (i + 1) / n)];
    strip(
      out,
      'glass',
      pt(u),
      pt(v),
      [0.2, top(u) - 0.6],
      [0.2, top(v) - 0.6],
      i % 2 ? BLUE : GLASS[1],
      way,
    );
    if (level < 2) continue;
    const e = pt(v),
      w = Math.hypot(...way);
    beam(
      out,
      'lattice',
      e,
      [e[0] + (way[0] / w) * 0.14, e[1] + (way[1] / w) * 0.14],
      0.05,
      0.2,
      top(v) - 0.6,
      FRAME,
      'lre',
    );
  }
}
/** Pointed slits with one slanted cheek, like gills. */
function slits(out, level) {
  const O = curves[SLITS.sector].out,
    { count, from, to, low, high, half } = SLITS,
    total = 62;
  for (let i = 0; i < count; i++) {
    const t = lerp(from, to, i / (count - 1)),
      dt = half / total,
      far = shift(O(t), 0.05),
      l = shift(O(t - dt), 0.05),
      r = shift(O(t + dt), 0.05),
      wing = shift(O(t + dt * 2.3), 0.05),
      n = outward(O(t));
    const spring = high - 1.7;
    if (level < 2) {
      strip(out, 'glass', l, r, [low, spring + 0.8], [low, spring + 0.8], GLASS[2], n);
      continue;
    }
    // dark opening, pointed at the top
    strip(out, 'glass', l, r, [low, spring], [low, spring], GLASS[2], n);
    const curve = [
      [-1, 0],
      [-0.72, 0.55],
      [-0.3, 1.1],
      [0.35, 1.7],
      [0.8, 0.95],
      [1, 0],
    ].map(([u, v]) => at(shift(O(t + u * dt), 0.05), spring + v));
    for (let j = 1; j + 1 < curve.length; j++)
      tri(out, 'glass', [curve[0], curve[j], curve[j + 1]], GLASS[2], dir(n));
    // slanted hood beside it, standing out from the wall
    const edge = shift(O(t + dt * 1.05), 0.42),
      side = [r[0] - l[0], r[1] - l[1]];
    const back = [-side[0], -side[1]];
    strip(out, 'wall', r, edge, [low, spring + 0.3], [low, spring + 0.6], REVEAL, back);
    quad(
      out,
      'wall',
      at(edge, low),
      at(wing, low),
      at(wing, spring),
      at(edge, spring + 0.6),
      RIM,
      dir(n),
    );
    tri(out, 'wall', [at(edge, spring + 0.6), at(wing, spring), at(far, high)], RIM, dir(n));
    tri(
      out,
      'wall',
      [at(edge, spring + 0.6), at(r, spring + 0.3), at(far, high)],
      REVEAL,
      dir(back),
    );
    tri(out, 'wall', [at(r, low), at(edge, low), at(wing, low)], REVEAL, DOWN);
  }
}
/** Three small windows over the first roof, in the start wall of the second sector. */
function highWindows(out) {
  const [p] = SECTORS[1].out,
    [a] = SECTORS[1].inn,
    q = curves[1].out(-0.02),
    way = [q[0] - p[0], q[1] - p[1]],
    w = Math.hypot(...way),
    l = Math.hypot(p[0] - a[0], p[1] - a[1]);
  for (const [u, v] of [
    [4.9, 8.4],
    [10, 12.3],
    [14.2, 15.9],
  ]) {
    const [m, n] = [mix(a, p, u / l), mix(a, p, v / l)].map((e) => [
      e[0] + (way[0] / w) * 0.05,
      e[1] + (way[1] / w) * 0.05,
    ]);
    strip(out, 'glass', m, n, [10, 11], [10, 11], GLASS[0], way);
  }
}

/** Round hall in the court. */
function drum(out, level) {
  const R = 14.1,
    top = 14.7,
    n = [16, 28, 48, 144][level],
    ring = (r, i) => [
      AXIS[0] + Math.cos((i / n) * Math.PI * 2) * r,
      AXIS[1] + Math.sin((i / n) * Math.PI * 2) * r,
    ];
  for (let i = 0; i < n; i++) {
    // narrow vertical folds
    const r0 = level > 2 && i % 2 ? R - 0.16 : R,
      r1 = level > 2 && !(i % 2) ? R - 0.16 : R,
      p = ring(r0, i),
      q = ring(r1, i + 1),
      way = [p[0] + q[0] - 2 * AXIS[0], p[1] + q[1] - 2 * AXIS[1]];
    strip(
      out,
      'drum',
      p,
      q,
      [COURT_Y - 0.3, top - 0.35],
      [COURT_Y - 0.3, top - 0.35],
      DRUM[level > 1 ? i % 2 : 0],
      way,
    );
    const [a, b] = [ring(R + 0.12, i), ring(R + 0.12, i + 1)];
    if (level < 2) {
      strip(out, 'lattice', p, q, [top - 0.35, top], [top - 0.35, top], RIM, way);
      quad(
        out,
        'roof',
        at(p, top),
        at(q, top),
        at(AXIS, top + 0.35),
        at(AXIS, top + 0.35),
        DRUM_TOP[0],
        UP,
      );
      continue;
    }
    if (level > 2 && i % 2) continue;
    const j = level > 2 ? i + 2 : i + 1,
      c = level > 2 ? ring(R + 0.12, j) : b,
      [d, e] = [ring(R - 0.5, i), ring(R - 0.5, j)];
    strip(out, 'lattice', a, c, [top - 0.35, top], [top - 0.35, top], RIM, way);
    quad(out, 'lattice', at(a, top), at(c, top), at(e, top), at(d, top), RIM, UP);
    quad(
      out,
      'lattice',
      at(a, top - 0.35),
      at(c, top - 0.35),
      at(ring(R - 0.3, j), top - 0.35),
      at(ring(R - 0.3, i), top - 0.35),
      REVEAL,
      DOWN,
    );
    strip(out, 'lattice', d, e, [top - 0.15, top], [top - 0.15, top], RIM, [-way[0], -way[1]]);
    tri(
      out,
      'roof',
      [at(d, top - 0.15), at(e, top - 0.15), at(AXIS, top + 0.3)],
      DRUM_TOP[(level > 2 ? i / 2 : i) % 2],
      UP,
    );
  }
}
/** Raised court with its glazed front under the lattice. */
function court(out, level) {
  const n = STEPS[level] * 2,
    front = arc([
      [18.4, 15.7],
      [24.3, 12.6],
      [26, 3.7],
    ]),
    line = [];
  for (let k = 0; k < 7; k++)
    for (let i = 0; i <= STEPS[level]; i++) line.push(curves[k].inn(i / STEPS[level]));
  const edge = Array.from({ length: n + 1 }, (_, i) => front(i / n));
  const all = [...line, ...edge];
  for (let i = 0; i < all.length; i++)
    tri(
      out,
      'base',
      [at(all[i], COURT_Y), at(all[(i + 1) % all.length], COURT_Y), at(HUB, COURT_Y)],
      COURT,
      UP,
    );
  for (let i = 0; i < n; i++) {
    const [p, q] = [edge[i], edge[i + 1]],
      way = outward(p);
    strip(out, 'wall', p, q, [7.3, COURT_Y], [7.3, COURT_Y], RIM, way);
    strip(out, 'glass', p, q, [0.3, 7.3], [0.3, 7.3], GLASS[i % 3], way);
    strip(out, 'base', p, q, [FOOT, 0.3], [FOOT, 0.3], STONE, way);
    if (level > 1) beam(out, 'lattice', p, shift(p, 0.18), 0.06, 0.3, 7.3, FRAME, 'lre');
    if (level > 2) beam(out, 'lattice', p, q, 0.03, COURT_Y + 1.02, COURT_Y + 1.08, FRAME, 'udlr');
    if (level > 2)
      beam(out, 'lattice', p, shift(p, 0.05), 0.025, COURT_Y, COURT_Y + 1.02, FRAME, 'lre');
  }
}
/** White lattice over the entrance plaza, from wall to wall. */
function lattice(out, level) {
  const far = arc([
      [29.6, 40.9],
      [41.9, 24.4],
      [47.1, 7.2],
    ]),
    near = arc([
      [18.6, 16],
      [24.4, 13.4],
      [26.2, 3.8],
    ]),
    top = 9.25,
    low = 8.9,
    U = [6, 10, 20, 26][level],
    V = [3, 6, 11, 14][level],
    w = [0.55, 0.32, 0.16, 0.13][level];
  const point = (u, v) => mix(near(u), far(u), v);
  for (let i = 0; i <= U; i++)
    beam(
      out,
      'lattice',
      point(i / U, 0),
      point(i / U, 1),
      w,
      low,
      top,
      RIM,
      level > 0 ? 'udlr' : 'ud',
    );
  const m = [6, 10, 20, 26][level];
  for (let j = 0; j <= V; j++)
    for (let i = 0; i < m; i++) {
      const edge = j === V || j === 0;
      beam(
        out,
        'lattice',
        point(i / m, j / V),
        point((i + 1) / m, j / V),
        edge ? w * 1.6 : w,
        edge ? low - 0.05 : low + 0.02,
        edge ? top + 0.05 : top - 0.02,
        RIM,
        level > 1 || edge ? 'udlr' : 'ud',
      );
    }
}
/** Shallow basins beside the entrance and along the first sector. */
function pools(out, level) {
  if (level < 1) return;
  const O = curves[0].out,
    n = level > 1 ? 10 : 5,
    outer = arc([
      [49, 19.3],
      [51, 1],
      [41.4, -20.8],
    ]);
  const basin = (points) => {
    let area = 0;
    points.forEach((p, i) => {
      const q = points[(i + 1) % points.length];
      area += p[0] * q[1] - q[0] * p[1];
    });
    const sign = Math.sign(area);
    plate(out, 'glass', points, 0.22, WATER);
    points.forEach((p, i) => {
      const q = points[(i + 1) % points.length],
        l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (l < 0.05) return;
      const way = [((q[1] - p[1]) / l) * sign, (-(q[0] - p[0]) / l) * sign],
        off = (v) => [v[0] - way[0] * 0.35, v[1] - way[1] * 0.35];
      strip(out, 'base', p, q, [FOOT, 0.38], [FOOT, 0.38], STONE, way);
      quad(out, 'base', at(p, 0.38), at(q, 0.38), at(off(q), 0.38), at(off(p), 0.38), RIM, UP);
      if (level > 1)
        strip(out, 'base', off(p), off(q), [0.2, 0.38], [0.2, 0.38], REVEAL, [-way[0], -way[1]]);
    });
  };
  basin([
    ...Array.from({ length: n + 1 }, (_, i) => outer(i / n)),
    ...Array.from({ length: n + 1 }, (_, i) => shift(O(0.78 - (0.78 * i) / n), 0.02)),
    [42.6, 16.4],
  ]);
  basin([
    [25.8, 37.4],
    [31.2, 30.4],
    [27.6, 27.2],
    [26.4, 31.6],
  ]);
  basin([
    [37.9, 14.9],
    [40.2, 6.3],
    [33.6, 5.2],
  ]);
}

function build(out, level) {
  for (let k = 0; k < 7; k++) sector(out, level, k);
  if (level > 0) slits(out, level);
  if (level > 0) highWindows(out);
  drum(out, level);
  court(out, level);
  lattice(out, level);
  pools(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
