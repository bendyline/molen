/**
 * Al Janoub Stadium, Al Wakrah, Qatar (Zaha Hadid Architects with AECOM, 2014-2019): a pleated white shell in the
 * image of upturned dhow hulls round a football ground. Two hulls cover the ends and three leaves each long side,
 * parted by dark gutters; their planks fan out from points on the eaves. Below the eaves a pleated band leans out
 * over dark glass, reaches the ground at two opposite corners and lifts toward the others.
 *
 * Frame (footprint.json): the centre of the pitch is the origin, +Z runs down its length (just east of south) and
 * +X points east. Y = 0 is the ground and, nearly, the pitch. The building is the same after half a turn: `side`
 * holds one long side, by its distance from the axis (a) and the way along it, to the right as seen from outside (q).
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
/** A flat patch on a wall. */
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
/** A planar convex polygon turned to look the way `dir` points. */
function face(out, slot, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (p.length === 3) tri(out, slot, ...p, color);
  else if (p.length === 4) quad4(out, slot, ...p, color);
  else fan(out, slot, p, color);
}
/** A light three-sided bar between two points, open at its hidden ends. */
function strut(out, slot, a, b, w, color) {
  const d = b.map((v, i) => v - a[i]),
    l = Math.hypot(...d),
    t = d.map((v) => v / l);
  const e = Math.abs(t[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0];
  let u = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]];
  const m = Math.hypot(...u);
  u = u.map((v) => v / m);
  const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
  const at = (p, i) => {
    const c = Math.cos((i * 2 * Math.PI) / 3) * w * 0.6,
      s = Math.sin((i * 2 * Math.PI) / 3) * w * 0.6;
    return p.map((q, k) => q + u[k] * c + v[k] * s);
  };
  for (const i of range(3)) quad4(out, slot, at(a, i), at(a, i + 1), at(b, i + 1), at(b, i), color);
}
export const surfaces = {
  shell: { slot: 'roof', graph: 'metal_painted', roughness: 0.5 },
  podium: { slot: 'wall', graph: 'concrete_plain', roughness: 0.9 },
  seats: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
};
const WHITE = rgb('f3f3ee'),
  SHADE = rgb('c0c6bd'),
  MEAN = rgb('e3e5de'),
  GUTTER = rgb('5a605e'),
  INSIDE = rgb('77766f'),
  RIM = rgb('d5d8d5'),
  LAMP = rgb('fffbea'),
  GLASS = rgb('333c3a'),
  GLASS_2 = rgb('3f4a47'),
  SOFFIT = rgb('6b706d'),
  WALL = rgb('8d8073'),
  PAVE = rgb('c9c1b3'),
  DOOR = rgb('2f302f'),
  CONCRETE = rgb('d6d4cd'),
  SEAT = rgb('6ea6c4'),
  SEAT_2 = rgb('5f97b8'),
  SEAT_WHITE = rgb('e9ecec'),
  SEAT_BLUE = rgb('3048a8'),
  GRASS = rgb('4d8c36'),
  GRASS_2 = rgb('5c9d40'),
  LINE = rgb('f2f4ee');
const TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (t) => Math.max(0, Math.min(1, t));
const smooth = (t) => clamp(t) * clamp(t) * (3 - 2 * clamp(t));
const mix = (p, q, t) => p.map((v, i) => lerp(v, q[i], t));

/** The eaves' oval, the glass behind them, the sides and ends of the opening (mapped). */
const EAVE = [118, 134],
  GLAZED = [103, 116],
  RIM_Y = 50.5,
  PODIUM = 4.2;
const oval = ([a, c], n) => (t) => Math.pow(Math.pow(Math.abs(Math.cos(t)) / a, n) + Math.pow(Math.abs(Math.sin(t)) / c, n), -1 / n);
const eave = oval(EAVE, 2.3),
  glazed = oval(GLAZED, 2.3);
const rimA = (q) => 47 - 18 * Math.pow(Math.abs(q) / 57, 2.2);
/** Distance from the centre to the edge of the opening at an angle. */
function opening_(t) {
  const [c, s] = [Math.abs(Math.cos(t)), Math.abs(Math.sin(t))];
  if (s * 29 >= c * 57) return 57 / s;
  let [lo, hi] = [20, 70];
  for (let i = 0; i < 24; i++) {
    const r = (lo + hi) / 2;
    if (r * c < rimA(r * s)) lo = r;
    else hi = r;
  }
  return lo;
}
/** The way along its long side a point lies, to the right as seen from outside. */
const along = (x, z) => (x >= 0 ? -z : z);
/** Height of the eaves: low in the middle of the long sides, a little right of it, and high round the ends. */
const eaveY = (t) => {
  const r = eave(t),
    [x, z] = [r * Math.cos(t), r * Math.sin(t)];
  const f = (q) => 18 + 18 * Math.pow(Math.min(1, Math.abs(q - 20) / 112), 1.8);
  const w = smooth((Math.abs(x) - 0) / 30) * 0.5 + 0.5;
  return lerp(f(-along(x, z)), f(along(x, z)), w);
};
/** Lower edge of the band under the eaves by the angle (degrees) from the corner where it meets the ground. */
const HEM = [[0, 0], [8, 5], [18, 12.5], [30, 16], [45, 15], [60, 14], [85, 14.6], [105, 17], [120, 18], [135, 16], [150, 11], [165, 5], [180, 0]];
const fromCorner = (t) => {
  const d = (Math.atan2(-Math.sin(t), Math.cos(t)) * 360) / TAU + 58;
  return ((d % 180) + 180) % 180;
};
const hem = (t) => {
  const d = fromCorner(t),
    i = Math.max(1, HEM.findIndex((k) => k[0] >= d));
  return lerp(HEM[i - 1][1], HEM[i][1], (d - HEM[i - 1][0]) / (HEM[i][0] - HEM[i - 1][0]));
};
/** Height of the shell over a point of the plan, before the leaves are arched and pleated. */
function shellY(x, z) {
  const t = Math.atan2(z, x),
    r = Math.hypot(x, z),
    [re, ro] = [eave(t), opening_(t)];
  const k = clamp((re - r) / (re - ro)),
    y = eaveY(t);
  const end = smooth((Math.abs(z) / r - 0.55) / 0.4);
  return y + (RIM_Y - y) * (1 - Math.pow(1 - k, 1.4)) + (1 + 6.4 * end) * 4 * k * (1 - k);
}

/** A run of plan points as a curve: u from 0 to 1 by the points' own places `at`, else by length. */
function curve(points, places) {
  const d = [0];
  for (let i = 1; i < points.length; i++) d.push(d[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  const at_ = places ?? d.map((v) => v / d.at(-1));
  return (u) => {
    let i = 1;
    while (i < points.length - 1 && at_[i] < u) i++;
    return mix(points[i - 1], points[i], clamp((u - at_[i - 1]) / (at_[i] - at_[i - 1])));
  };
}
/** Points along a smooth line through a few knots. */
function spline(knots, n) {
  const k = [knots[0], ...knots, knots.at(-1)];
  return range(n * (knots.length - 1) + 1).map((j) => {
    const i = Math.min(Math.floor(j / n), knots.length - 2),
      t = j / n - i;
    const [a, b, c, d] = [k[i], k[i + 1], k[i + 2], k[i + 3]];
    return [0, 1].map((m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t));
  });
}
/** A point of the eaves by its angle from the middle of a long side, positive to the right. */
const eaveAt = (deg) => {
  const t = (deg * TAU) / 360,
    r = eave(t);
  return [r * Math.cos(t), r * Math.sin(t)];
};
const FOOT_L = -19,
  FOOT_R = 43,
  FOCUS = 15;
const [LEFT, RIGHT] = [[29, -57], [29, 57]];
const V = [84, 27];
const J1 = spline([eaveAt(FOOT_L), [103, -45], [84, -52], [58, -58], LEFT], 5),
  J2 = spline([V, [64, 0], [rimA(30), -30]], 6),
  J3 = spline([V, [58, 45], RIGHT], 6),
  J4 = spline([eaveAt(FOOT_R), [89, 92], [70, 86], [46, 70], RIGHT], 5);
const turn = (s, p) => [s * p[0], -s * p[1]];
const eaveRun = (a, b, n) => range(n + 1).map((i) => eaveAt(lerp(a, b, i / n)));
/** Places for a run of several pieces, each taking its share of u. */
const stitched = (pieces) => {
  const pts = [],
    at_ = [];
  for (const [run, a, b] of pieces) {
    const d = [0];
    for (let i = 1; i < run.length; i++) d.push(d[i - 1] + Math.hypot(run[i][0] - run[i - 1][0], run[i][1] - run[i - 1][1]));
    run.forEach((p, i) => {
      if (i === 0 && pts.length) return;
      pts.push(p);
      at_.push(lerp(a, b, d[i] / d.at(-1)));
    });
  }
  return curve(pts, at_);
};
const rimRun = (a, b, n) => range(n + 1).map((i) => {
  const q = lerp(a, b, i / n);
  return [rimA(q), q];
});

/** A face whose corners may fall together where planks run out to a point. */
function sheet(out, points, dir, color, slot = 'shell') {
  const p = points.filter((v, i) => {
    const w = points[(i + 1) % points.length];
    return Math.hypot(v[0] - w[0], v[1] - w[1], v[2] - w[2]) > 0.02;
  });
  // Folded quads are not flat: each half faces its own way.
  for (let i = 1; i + 1 < p.length; i++) {
    const [a, b, c] = [p[0], p[i], p[i + 1]];
    const [u, v] = [b.map((x, k) => x - a[k]), c.map((x, k) => x - a[k])];
    if (Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) > 0.004) face(out, slot, [a, b, c], dir, color);
  }
}
/**
 * A leaf of the shell between two curves of the plan, laid in planks that run from u = 0 to u = 1. Each plank
 * swells toward its lower edge and folds back under it; `deep(u)` is how far.
 */
function leaf(out, place, planks, runs, deep, arch_, colors = [WHITE, SHADE]) {
  const P = (u, s, d) => {
    const [x, z] = place(u, s);
    return [x, shellY(x, z) + arch_ * Math.sin(Math.PI * s) * Math.pow(Math.sin((Math.PI * u) / 2), 0.7) + d, z];
  };
  const us = Array.isArray(runs) ? runs : range(runs + 1).map((j) => j / runs);
  for (let i = 0; i < planks; i++) {
    const [a, m, b] = [i / planks, (i + 0.6) / planks, (i + 1) / planks];
    for (let j = 0; j + 1 < us.length; j++) {
      const [u, w] = [us[j], us[j + 1]],
        [d, e] = [deep(u), deep(w)];
      sheet(out, [P(u, a, 0), P(w, a, 0), P(w, m, e), P(u, m, d)], UP, colors[0]);
      sheet(out, [P(u, m, d), P(w, m, e), P(w, b, 0), P(u, b, 0)], UP, colors[1]);
    }
    // The open end of a fold, over the rim of the opening.
    if (deep(1) > 0.1) {
      const q = P(1, m, 0);
      sheet(out, [P(1, a, 0), P(1, m, deep(1)), P(1, b, 0)], [-q[0], 0, -q[2]], colors[1]);
    }
  }
}
/** A dark gutter along a joint of the shell. */
function gutter(out, run, width, lift, color = GUTTER) {
  const p = run.map(([x, z]) => [x, shellY(x, z) + lift, z]);
  const n = p.map((_, i) => {
    const [a, b] = [p[Math.max(0, i - 1)], p[Math.min(p.length - 1, i + 1)]],
      l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    return [(-(b[2] - a[2]) / l) * width * 0.5, ((b[0] - a[0]) / l) * width * 0.5];
  });
  const e = (i, s) => {
    const [x, z] = [p[i][0] + n[i][0] * s, p[i][2] + n[i][1] * s];
    return [x, Math.max(p[i][1], shellY(x, z) + lift), z];
  };
  for (let i = 0; i + 1 < p.length; i++) sheet(out, [e(i, -1), e(i + 1, -1), e(i + 1, 1), e(i, 1)], UP, color, 'steel');
}

function shell(out, detail) {
  if (detail === 0) {
    // One smooth shell for the skyline.
    const n = 28;
    const p = (i, k) => {
      const t = (i / n) * TAU,
        r = lerp(eave(t), opening_(t), k);
      return [r * Math.cos(t), shellY(r * Math.cos(t), r * Math.sin(t)), r * Math.sin(t)];
    };
    const ks = [0, 0.3, 0.65, 1];
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) face(out, 'shell', [p(i, ks[j]), p(i + 1, ks[j]), p(i + 1, ks[j + 1]), p(i, ks[j + 1])], UP, MEAN);
    return;
  }
  const colors = detail === 1 ? [rgb('eeefe9'), rgb('cfd3cb')] : [WHITE, SHADE];
  const [nLeft, nRight, nEnd, nFan, runs] = pick(detail, [], [3, 3, 5, 3, 6], [7, 7, 9, 6, 10], [10, 10, 14, 8, 16]);
  // Planks inside a leaf round the corner that its outer edge turns at its foot.
  const eased = (run, u, v) => {
    const w = 0.42 * (1 - Math.pow(v, 6)) * smooth(u / 0.45) * smooth((1 - u) / 0.45);
    if (w < 0.01) return run(u);
    return [-1, -0.67, -0.33, 0, 0.33, 0.67, 1].map((k) => run(u + k * w)).reduce((a, p) => [a[0] + p[0] / 7, a[1] + p[1] / 7], [0, 0]);
  };
  // Samples along the end hulls, with one at each corner of their outlines.
  const joints = [[0, 0.05], [0.05, 0.3], [0.3, 0.6], [0.6, 0.93], [0.93, 1]].flatMap(([a, b], i) => {
    const n = pick(detail, [], [1, 3, 3, 3, 1], [1, 5, 5, 6, 1], [2, 8, 10, 10, 2])[i];
    return range(n).map((k) => lerp(a, b, k / n));
  }).concat(1);
  const swell = (deep, a, b = 9) => (u) => deep * smooth(u / a) * smooth((1 - u) * b);
  for (const s of [1, -1]) {
    const T = (f) => (u, v) => turn(s, f(u, v));
    // The leaf left of the fan: its planks start under the fan's foot and sweep left and up to the opening.
    const inL = curve(J2),
      outL = stitched([[eaveRun(FOCUS, FOOT_L, 8), 0, 0.5], [J1, 0.5, 1]]);
    leaf(out, T((u, v) => {
      const p = mix(inL(u), eased(outL, u, v), v),
        q = lerp(-30, -57, v),
        c = mix([rimA(30), -30], LEFT, v),
        k = Math.pow(u, 5);
      return [p[0] + (rimA(q) - 0.3 - c[0]) * k, p[1]];
    }), nLeft, runs, swell(1.1, 0.4, 5), 2.2, colors);
    // The leaf right of it, its planks curling back up to the corner of the opening.
    const inR = curve(J3),
      outR = stitched([[eaveRun(FOCUS, FOOT_R, 8), 0, 0.5], [J4, 0.5, 1]]);
    leaf(out, T((u, v) => mix(inR(u), eased(outR, u, v), v)), nRight, runs, swell(2.3, 0.35, 3), 2.5, colors);
    // The fan between them, spreading up to the opening.
    leaf(out, T((u, v) => {
      const q = lerp(-30, 57, v),
        w = [rimA(q) - 0.3, q];
      const [a, b] = [inL(u), inR(u)];
      const p = mix(V, w, u),
        edge = [lerp(V[0], rimA(-30), u), lerp(V[1], -30, u)],
        edge2 = mix(V, RIGHT, u);
      return p.map((x, i) => x + (a[i] - edge[i]) * Math.pow(1 - v, 3) + (b[i] - edge2[i]) * Math.pow(v, 3));
    }), nFan, Math.ceil(runs * 0.6), (u) => 1.5 * u, 0, colors);
    // The hull over the end at the right hand: from a point low on this side's joint to one on the far side's.
    const cut = (run, k) => run.slice(k);
    const far = (run) => run.map((p) => [-p[0], -p[1]].map((x) => x));
    const inE = stitched([[cut(J4, 2), 0, 0.3], [[RIGHT, [-29, 57]], 0.3, 0.6], [far(J1).slice().reverse().slice(0, -4), 0.6, 1]]);
    const rest = far(J1).slice(0, 5).reverse();
    const outE = stitched([[J4.slice(0, 3).reverse(), 0, 0.05], [eaveRun(FOOT_R, 180 + FOOT_L, 26), 0.05, 0.93], [rest.slice().reverse(), 0.93, 1]]);
    leaf(out, T((u, v) => mix(inE(u), outE(u), v)), nEnd, joints, (u) => 1.9 * smooth(Math.sin(Math.PI * u) * 1.5), 1.2, colors);
    if (detail < 2) {
      for (const j of [J1, J2, J3, J4]) gutter(out, j.filter((_, i) => i % 3 === 0 || i === j.length - 1).map((p) => turn(s, p)), 1.6, 0.5);
      continue;
    }
    for (const j of [J1, J2, J3, J4]) gutter(out, j.map((p) => turn(s, p)), detail === 3 ? 0.9 : 1.2, 0.28);
  }
}

/** A strip round the building between two curves; `lo` and `hi` give [radius, height] at an angle. */
const at = (r, y, t) => [r * Math.cos(t), y, r * Math.sin(t)];
function band(out, slot, lo, hi, ts, color, { inside = false } = {}) {
  for (let i = 0; i + 1 < ts.length; i++) {
    const [s, t] = [ts[i], ts[i + 1]];
    const c = typeof color === 'function' ? color(i) : color;
    if (!c) continue;
    const q = [at(...lo(s), s), at(...hi(s), s), at(...hi(t), t), at(...lo(t), t)];
    quad4(out, slot, ...(inside ? q.reverse() : q), c);
  }
}
const around = (n) => range(n + 1).map((i) => (i / n) * TAU);

/** The band under the eaves: pleats that are deep near its two feet and die away to the right. */
function skirt(out, detail) {
  const ts = around(pick(detail, 28, 40, 84, 132)),
    n = pick(detail, 1, 2, 6, 8);
  const lean = 8.5;
  const deep = (t) => {
    const d = fromCorner(t);
    return 0.22 + 1.25 * Math.max(1 - smooth((d - 14) / 46), smooth((d - 118) / 40));
  };
  const edge = (v, out_) => (t) => [eave(t) - lean * Math.pow(1 - v, 1.35) + out_ * deep(t), lerp(hem(t) - (hem(t) < 2 ? 1.2 : 0), eaveY(t), v)];
  for (let j = 0; j < n; j++) {
    const [a, m, b] = [j / n, (j + 0.36) / n, (j + 1) / n];
    if (detail === 0) band(out, 'shell', edge(a, 0), edge(b, 0), ts, MEAN);
    else {
      band(out, 'shell', edge(a, 0), edge(m, 1), ts, detail === 1 ? rgb('cdd1c9') : SHADE);
      band(out, 'shell', edge(m, 1), edge(b, 0), ts, detail === 1 ? rgb('eceee8') : WHITE);
    }
  }
  if (detail > 1) band(out, 'steel', (t) => [eave(t) + 0.08, eaveY(t) - 0.05], (t) => [eave(t) - 0.55, shellY((eave(t) - 0.55) * Math.cos(t), (eave(t) - 0.55) * Math.sin(t)) + 0.85], ts, GUTTER);
  // Soffit and glass.
  if (detail) band(out, 'steel', (t) => [glazed(t) - 0.2, hem(t) + 0.8], (t) => [eave(t) - lean + 0.1, hem(t)], ts, (i) => (Math.max(hem(ts[i]), hem(ts[i + 1])) > PODIUM - 0.4 ? SOFFIT : null));
  const wall = (y) => (t) => [glazed(t), Math.max(y, 0)];
  const top = (t) => [glazed(t), Math.max(0.3, hem(t) + 1)];
  band(out, 'glass', wall(0), top, ts, (i) => (detail > 1 && i % 3 === 0 ? GLASS_2 : GLASS));
  if (detail === 3)
    for (let i = 0; i < ts.length - 1; i++) {
      const h = hem(ts[i]);
      if (h < 8) continue;
      const F = facade([glazed(ts[i]) * Math.cos(ts[i]), glazed(ts[i]) * Math.sin(ts[i])], [Math.sin(ts[i]), -Math.cos(ts[i])]);
      fbox(out, 'steel', F, -0.16, 0.16, PODIUM, h + 0.6, -0.1, 0.35, SOFFIT);
    }
}

/** The low buildings and terraces round the foot, as mapped: concession halls at the corners and an entrance east. */
const OUTLINE = [[-95, 65], [-104, 46], [-110, 23], [-113, -2], [-112, -24], [-108, -38], [-99, -62], [-109, -67], [-102, -78], [-96, -87], [-84, -102], [-66, -117], [-48, -126], [-38, -109], [-22, -118], [-7, -124], [4, -126], [18, -123], [28, -118], [43, -110], [52, -126], [65, -120], [76, -112], [91, -99], [103, -83], [112, -66], [93, -58], [99, -43], [104, -29], [132, -29], [131, 32], [102, 33], [99, 46], [92, 61], [113, 72], [105, 87], [90, 105], [76, 119], [64, 128], [52, 131], [43, 114], [19, 126], [2, 130], [-12, 127], [-24, 121], [-38, 114], [-48, 132], [-59, 126], [-73, 117], [-90, 100], [-100, 87], [-108, 72]];
function podium(out, detail) {
  if (detail === 0) return;
  // The mapped line crosses the glass by a metre or two at the notches: keep it outside.
  const ring_ = OUTLINE.map(([x, z]) => {
    const t = Math.atan2(z, x),
      r = Math.hypot(x, z),
      k = Math.max(1, (glazed(t) + 2.2) / r);
    return [x * k, z * k];
  });
  const n = ring_.length;
  const hole = around(detail === 1 ? 20 : 40).slice(0, -1).map((t) => [(glazed(t) - 1.5) * Math.cos(t), (glazed(t) - 1.5) * Math.sin(t)]);
  const index = earcut([...ring_, ...hole].flat(), [n]);
  const p = [...ring_, ...hole];
  for (let i = 0; i < index.length; i += 3) face(out, 'podium', [0, 1, 2].map((k) => [p[index[i + k]][0], PODIUM, p[index[i + k]][1]]), UP, PAVE);
  for (let i = 0; i < n; i++) {
    const [a, b] = [ring_[i], ring_[(i + 1) % n]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    let outward_ = [-d[1], d[0]];
    // The outline runs one way round: its outer hand is fixed.
    outward_ = [d[1] * -1 * SENSE, d[0] * SENSE];
    const F = facade(mix(a, b, 0.5), [outward_[1], -outward_[0]]);
    const h = l / 2;
    fbox(out, 'podium', F, -h, h, -1.4, PODIUM, -0.5, 0, WALL, { top: false });
    if (detail < 2) continue;
    flat(out, 'podium', F, -h, h, PODIUM - 0.5, PODIUM + (detail === 3 ? 0.9 : 0.6), 0.1, rgb('b9ad9d'));
    fbox(out, 'podium', F, -h, h, PODIUM - 0.1, PODIUM + (detail === 3 ? 0.9 : 0.6), -0.3, 0.1, rgb('b9ad9d'));
    if (l < 9) continue;
    const m = Math.max(1, Math.floor((l - 3) / 6));
    for (let k = 0; k < m; k++) {
      const u = lerp(-h, h, (k + 0.5) / m);
      flat(out, 'glass', F, u - 2.1, u + 2.1, 0.15, 3.1, 0.12, DOOR);
      if (detail === 3) for (const e of [-0.7, 0.7]) flat(out, 'steel', F, u + e - 0.08, u + e + 0.08, 0.15, 3.1, 0.2, SOFFIT);
    }
  }
}
const SENSE = OUTLINE.reduce((s, p, i) => s + p[0] * OUTLINE[(i + 1) % OUTLINE.length][1] - OUTLINE[(i + 1) % OUTLINE.length][0] * p[1], 0) > 0 ? -1 : 1;

/** The stands: rings between the edge of the field and the outer wall, in two tiers. */
const field_ = oval([42.5, 60.5], 5),
  back = oval([98, 113], 2.3);
const row = (s, y) => (t) => [lerp(field_(t), back(t), s), y + (s > 0.5 ? 3.5 * Math.pow(Math.abs(Math.sin(t)), 2) * (s - 0.48) * 2 : 0)];
/** The top of the wall behind the last row, under the shell. */
const atop = (t) => {
  const r = row(0.98, 0)(t)[0];
  return [r, Math.min(33 + 9 * Math.pow(Math.abs(Math.sin(t)), 2), shellY(r * Math.cos(t), r * Math.sin(t)) - 1.4)];
};
const LOWER = [0.02, 0.45, 1.6, 12],
  UPPER = [0.47, 0.98, 16, 28.5];
function bowl(out, detail) {
  const ts = around(pick(detail, 20, 30, 72, 108));
  const n = ts.length - 1;
  band(out, 'podium', row(0.02, -0.6), row(0.02, 1.6), ts, CONCRETE, { inside: true });
  for (const [s0, s1, y0, y1] of [LOWER, UPPER]) {
    const rows = pick(detail, 1, 2, 7, 13);
    for (let j = 0; j < rows; j++) {
      const [a, b] = [lerp(s0, s1, j / rows), lerp(s0, s1, (j + 1) / rows)],
        [y, Y] = [lerp(y0, y1, j / rows), lerp(y0, y1, (j + 1) / rows)];
      const seat = (i) => {
        if (detail < 2) return rgb('86b0c8');
        const w = Math.sin((i / n) * TAU * 7 + Math.sin((i / n) * TAU * 3) * 1.4 + (j / rows) * 3.4 * (s0 < 0.4 ? 1 : -1));
        return w > 0.72 ? SEAT_WHITE : w > 0.42 ? SEAT_BLUE : (i + j) % 3 ? SEAT : SEAT_2;
      };
      if (detail < 2) band(out, 'seats', row(a, y), row(b, Y), ts, seat, { inside: true });
      else {
        const m = lerp(y, Y, 0.25);
        band(out, 'seats', row(a, y), row(b, m), ts, seat, { inside: true });
        band(out, 'seats', row(b, m), row(b, Y), ts, seat, { inside: true });
      }
    }
  }
  // The gap between the tiers: boxes behind glass and the upper tier's white front.
  band(out, 'glass', row(0.45, 12), row(0.462, 14.6), ts, GLASS, { inside: true });
  band(out, 'podium', row(0.462, 14.6), row(0.47, 16.4), ts, CONCRETE, { inside: true });
  // Wall behind the last row, up to the shell.
  if (detail) band(out, 'steel', row(0.98, 28.5), atop, ts, INSIDE, { inside: true });
  if (detail < 2) return;
  for (let k = 0; k < 36; k++) {
    const t = ((k + 0.5) / 36) * TAU;
    for (const [s0, s1, y0, y1] of [LOWER, UPPER]) {
      const j = pick(detail, 1, 1, 7, 13),
        e = 1 / j;
      const [a, b] = [at(...row(lerp(s0, s1, e), lerp(y0, y1, e) + 0.12)(t), t), at(...row(s1 - 0.001, y1 + 0.12)(t), t)];
      const [sx, sz] = [-Math.sin(t) * 0.6, Math.cos(t) * 0.6];
      face(out, 'podium', [[a[0] - sx, a[1], a[2] - sz], [a[0] + sx, a[1], a[2] + sz], [b[0] + sx, b[1], b[2] + sz], [b[0] - sx, b[1], b[2] - sz]], UP, CONCRETE);
    }
  }
}

function field(out, detail) {
  const quad = (x0, z0, x1, z1, y, c) => quad4(out, 'seats', [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], c);
  if (detail < 2) return quad(-43, -61, 43, 61, 0.35, GRASS_2);
  const n = 14;
  for (let i = 0; i < n; i++) quad(-43, lerp(-61, 61, i / n), 43, lerp(-61, 61, (i + 1) / n), 0.35, i % 2 ? GRASS : GRASS_2);
  const w = detail === 3 ? 0.14 : 0.24,
    h = 0.43;
  const line = (x0, z0, x1, z1) => quad(Math.min(x0, x1) - w, Math.min(z0, z1) - w, Math.max(x0, x1) + w, Math.max(z0, z1) + w, h, LINE);
  const box = (x0, z0, x1, z1) => {
    line(x0, z0, x1, z0);
    line(x0, z1, x1, z1);
    line(x0, z0, x0, z1);
    line(x1, z0, x1, z1);
  };
  box(-34, -52.5, 34, 52.5);
  line(-34, 0, 34, 0);
  for (const s of [-1, 1]) {
    box(-20.15, s * 52.5, 20.15, s * 36);
    box(-9.15, s * 52.5, 9.15, s * 47);
  }
  const arc = (cz, r, a0, a1, m) => {
    for (let i = 0; i < m; i++) {
      const p = (k, q) => [Math.cos(lerp(a0, a1, k / m)) * q, h, cz + Math.sin(lerp(a0, a1, k / m)) * q];
      face(out, 'seats', [p(i, r - w), p(i, r + w), p(i + 1, r + w), p(i + 1, r - w)], UP, LINE);
    }
  };
  arc(0, 9.15, 0, TAU, detail === 3 ? 40 : 20);
  arc(-41.5, 9.15, 0.646, Math.PI - 0.646, detail === 3 ? 10 : 6);
  arc(41.5, 9.15, Math.PI + 0.646, TAU - 0.646, detail === 3 ? 10 : 6);
  if (detail < 3) return;
  for (const s of [-1, 1]) {
    for (const x of [-3.7, 3.7]) abox(out, 'steel', [x - 0.1, 0.3, s * 52.6 - 0.1], [x + 0.1, 2.85, s * 52.6 + 0.1], LINE);
    abox(out, 'steel', [-3.8, 2.7, s * 52.6 - 0.1], [3.8, 2.9, s * 52.6 + 0.1], LINE);
  }
}

/** The opening: its rim with the floodlights, the shell's dark underside and the girder along the middle. */
function oculus_(out, detail) {
  const ts = around(pick(detail, 28, 36, 72, 96));
  const edge = (d, y) => (t) => [opening_(t) + d, y];
  const lip = (t) => [opening_(t), RIM_Y + 0.05];
  band(out, 'steel', edge(0, RIM_Y - 3.4), lip, ts, RIM, { inside: true });
  if (detail > 1) band(out, 'glass', edge(-0.12, RIM_Y - 3), edge(-0.12, RIM_Y - 2.3), ts, LAMP, { inside: true });
  // Underside, seen from the stands and through the opening.
  const under = (k) => (t) => {
    if (k === 1) return atop(t);
    const r = lerp(opening_(t), atop(t)[0], k),
      y = shellY(r * Math.cos(t), r * Math.sin(t));
    return [r, Math.min(RIM_Y - 3.4 + k * 6, y - 2.4)];
  };
  const m = pick(detail, 1, 2, 3, 4);
  for (let j = 0; j < m; j++) band(out, 'steel', under(j / m), under((j + 1) / m), ts, (i) => (detail > 1 && (i + j) % 2 ? rgb('6c6b65') : INSIDE));
  // Girder.
  const y = (z) => RIM_Y + 0.4 + 3.6 * (1 - (z * z) / (57 * 57));
  const n = pick(detail, 4, 6, 14, 14);
  const zs = range(n + 1).map((i) => lerp(-57, 57, i / n));
  const w = pick(detail, 2.2, 1.6, 1.1, 1.1);
  for (let i = 0; i < n; i++) {
    const [a, b] = [zs[i], zs[i + 1]];
    strut(out, 'steel', [0, y(a), a], [0, y(b), b], w, RIM);
    if (detail < 2) continue;
    const c = (a + b) / 2;
    for (const s of [-1, 1]) {
      strut(out, 'steel', [s * 1.7, y(a) - 3.4, a], [s * 1.7, y(b) - 3.4, b], 0.5, RIM);
      strut(out, 'steel', [0, y(a), a], [s * 1.7, y(c) - 3.4, c], 0.36, RIM);
      strut(out, 'steel', [s * 1.7, y(c) - 3.4, c], [0, y(b), b], 0.36, RIM);
    }
  }
  if (detail < 2) return;
  // Two screens hung from the shell over opposite corners.
  for (const s of [-1, 1]) {
    const F = facade([s * 34, s * 72], [-s * 0.9, s * 0.436].map((v, i) => (i ? -v : v)));
    fbox(out, 'steel', F, -7.5, 7.5, 33, 42, -1.2, 0, GUTTER, { bottom: true });
    flat(out, 'glass', F, -7, 7, 33.5, 41.5, 0.12, rgb('252a2f'));
  }
}

function build(out, detail) {
  field(out, detail);
  bowl(out, detail);
  skirt(out, detail);
  shell(out, detail);
  oculus_(out, detail);
  podium(out, detail);
}
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles, bowl: true }), { over: ['podium', 'seats', 'shell', 'steel', 'glass'] });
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
