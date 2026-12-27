/**
 * Azadi (Aryamehr) Stadium, Tehran (Abdol-Aziz Farmanfarmaian and associates, 1970-1971): an open two-tier
 * oval bowl sunk into the ground, its rim carried on banks of cream concrete slabs. A walk runs round the rim;
 * two curving ramps climb to it at the north and south ends between overlapping banks; round notches in the
 * banks hold the gates, and a great round well on the west the guests' entrance.
 *
 * Frame (footprint.json): the middle of the pitch is the origin, +Z runs down its length (south-southeast) and +X
 * points east. Y = 0 is the ground outside; the pitch lies 10.6 m below it. RIM is the mapped edge of the bowl every five
 * degrees, the banks are the mapped outlines, from +X toward +Z. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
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
/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch(u, half, low, spring, rise, steps) {
  const head = Math.abs(rise - half) < 0.01 ? roundArch(half, steps * 2) : rise < half ? bowed(half, rise, steps * 2) : pointedArch(half, rise, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}
/** A shallow (segmental) arch head. */
function bowed(half, rise, steps) {
  const r = (half * half + rise * rise) / (2 * rise);
  return range(steps + 1).map((i) => {
    const u = -half + (2 * half * i) / steps;
    return [u, Math.sqrt(Math.max(0, r * r - u * u)) - (r - rise)];
  });
}
/** An outline filled in: glass, a door's darkness, a niche. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);
/** Points of an ellipse on a wall, turned so `pane` and `reveal` take it. */
const ring = (u, y, r, h, n) =>
  range(n).map((i) => [u - r * Math.cos((i / n) * 2 * Math.PI), y + h * Math.sin((i / n) * 2 * Math.PI)]);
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
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  seats: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
};
const RIM = [111.7, 111.1, 111.3, 112.4, 114.4, 116.4, 118.8, 121.1, 123.6, 125.6, 126.8, 128.0, 128.3, 129.5, 130.6, 132.5, 133.1, 134.2, 134.7, 135.4, 135.9, 136.0, 135.9, 136.0, 136.4, 136.2, 136.3, 135.1, 133.6, 131.1, 129.5, 127.3, 126.1, 124.1, 122.4, 121.6, 121.8, 122.0, 122.6, 124.1, 126.6, 129.2, 131.9, 134.2, 136.2, 136.8, 137.2, 138.2, 140.1, 140.5, 141.4, 140.8, 140.6, 140.4, 140.0, 139.6, 138.2, 137.0, 135.3, 134.1, 132.1, 130.8, 128.5, 127.3, 124.1, 122.0, 119.6, 117.8, 115.4, 113.2, 112.0, 111.5];
const WEST = {
  inner: [[-21, 152], [-53, 138], [-75, 127], [-96, 111], [-109, 94], [-121, 70], [-129, 42], [-133, -22], [-131, -52], [-122, -77], [-110, -100], [-91, -119], [-71, -133], [-48, -144], [-27, -158]],
  outer: [[-21, 152], [-69, 149], [-96, 142], [-122, 129], [-137, 114], [-131, 114], [-130, 112], [-128, 110], [-127, 108], [-127, 105], [-128, 103], [-130, 101], [-132, 100], [-135, 99], [-137, 100], [-139, 101], [-141, 103], [-141, 105], [-142, 109], [-150, 95], [-162, 73], [-172, 51], [-177, 28], [-179, 10], [-174, 15], [-165, 20], [-157, 21], [-149, 20], [-142, 16], [-137, 10], [-134, 2], [-134, -6], [-137, -14], [-143, -20], [-151, -25], [-159, -26], [-167, -24], [-174, -19], [-181, -12], [-176, -40], [-169, -66], [-155, -95], [-142, -110], [-141, -104], [-140, -102], [-137, -101], [-134, -100], [-132, -101], [-130, -102], [-128, -104], [-127, -106], [-127, -109], [-128, -111], [-130, -113], [-132, -114], [-137, -116], [-121, -131], [-99, -143], [-76, -150], [-49, -154], [-27, -158]],
};
const EAST = {
  inner: [[11, 152], [44, 139], [66, 127], [84, 112], [98, 92], [113, 64], [120, 37], [124, -1], [123, -28], [117, -54], [107, -82], [98, -100], [81, -120], [64, -134], [41, -146], [8, -159]],
  outer: [[11, 152], [59, 146], [88, 136], [107, 127], [123, 113], [121, 113], [118, 111], [116, 110], [115, 107], [115, 106], [116, 103], [117, 101], [118, 100], [120, 99], [122, 99], [125, 100], [128, 102], [129, 104], [130, 106], [141, 89], [152, 66], [162, 43], [167, 21], [167, 1], [163, 4], [161, 4], [158, 4], [156, 2], [154, 0], [154, -2], [154, -4], [154, -6], [156, -8], [158, -9], [160, -9], [162, -9], [167, -7], [162, -43], [151, -69], [137, -97], [127, -108], [126, -106], [125, -104], [123, -103], [120, -102], [118, -103], [115, -104], [113, -107], [113, -109], [113, -111], [113, -113], [115, -115], [117, -116], [120, -117], [103, -135], [73, -147], [42, -154], [8, -159]],
};
const NORTH = {
  inner: [[-133, -148], [-98, -164], [-61, -174], [-26, -179], [7, -179], [38, -175], [78, -164], [112, -151]],
  outer: [[-133, -148], [-104, -170], [-70, -187], [-44, -197], [-11, -200], [-13, -196], [-13, -192], [-11, -188], [-9, -187], [-6, -186], [-3, -187], [0, -189], [1, -191], [3, -195], [1, -199], [24, -195], [53, -184], [81, -171], [112, -151]],
};
const SOUTH = {
  inner: [[-127, 142], [-88, 158], [-50, 166], [-17, 169], [19, 169], [56, 163], [88, 153], [117, 141]],
  outer: [[-127, 142], [-109, 156], [-82, 170], [-52, 182], [-25, 190], [-5, 193], [-8, 191], [-9, 189], [-10, 186], [-10, 184], [-9, 182], [-8, 180], [-6, 179], [-4, 178], [-1, 179], [1, 180], [3, 182], [4, 184], [4, 187], [1, 193], [27, 187], [62, 175], [94, 157], [117, 141]],
};
const TERRACE = {
  inner: [[-178, 156], [-146, 183], [-124, 198], [-91, 214], [-56, 224], [-21, 230], [14, 230], [55, 222], [83, 212], [113, 197], [140, 178], [173, 145], [196, 110], [205, 92], [214, 68]],
  outer: [[-178, 156], [-173, 172], [-154, 192], [-133, 209], [-97, 228], [-61, 242], [-20, 252], [-21, 242], [-20, 238], [-17, 235], [-12, 233], [-8, 232], [-3, 233], [2, 235], [5, 238], [7, 243], [7, 246], [4, 252], [57, 241], [89, 228], [119, 212], [149, 189], [184, 150], [202, 118], [212, 84], [214, 68]],
};
const CONCRETE = rgb('d2c6aa'),
  PALE = rgb('dfd6bf'),
  JOINT = rgb('b8ab8e'),
  FLOOR = rgb('b3aa98'),
  RAMP = rgb('a39c90'),
  DARK = rgb('35332f'),
  STEP = rgb('b9b5aa'),
  SEAT = rgb('2f7566'),
  SEAT_2 = rgb('3f8b68'),
  SEAT_3 = rgb('27645c'),
  SEAT_4 = rgb('62b552'),
  TRACK = rgb('a1503f'),
  LANE = rgb('e6d8cf'),
  GRASS = rgb('4c8a38'),
  GRASS_2 = rgb('5a9a42'),
  LINE = rgb('f2f4ee'),
  STEEL = rgb('c3c7c6'),
  GLASS = rgb('3a454b');
const TAU = Math.PI * 2,
  RAD = Math.PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (t) => Math.max(0, Math.min(1, t));
/** Pitch level, and the number of bays the ring is cut into at each level. */
const PITCH = -10.6;
const BAYS = [20, 48, 96, 144];

/** Height of the walk round the rim over the ground outside: highest on the west, lowest at the ends. */
const ringHeight = (t) => 11 + (Math.cos(t) < 0 ? 5.5 : 3.8) * Math.pow(Math.abs(Math.cos(t)), 1.5);
/** Height of the two ramps that climb round the ends to the ring, by the angle in degrees. */
const RAMPS = [
  [-132, -100, -87, -53],
  [50, 86, 98, 132],
];
function rampHeight(t) {
  const d = Math.atan2(Math.sin(t), Math.cos(t)) / RAD;
  for (const [a, b, c, e] of RAMPS)
    if (d > a && d < e) return ringHeight(t) * (d < b ? (d - a) / (b - a) : d > c ? (e - d) / (e - c) : 1);
  return 0;
}
/** Where the ray at angle t crosses a run of plan points, or undefined. */
function crossing(chain, t) {
  const c = Math.cos(t),
    s = Math.sin(t);
  let best;
  for (let i = 0; i + 1 < chain.length; i++) {
    const [p, q] = [chain[i], chain[i + 1]];
    const ex = q[0] - p[0],
      ez = q[1] - p[1],
      det = c * ez - s * ex;
    if (Math.abs(det) < 1e-9) continue;
    const r = (p[0] * ez - p[1] * ex) / det,
      u = (p[0] * s - p[1] * c) / det;
    if (r > 0 && u >= -1e-9 && u <= 1 + 1e-9 && (best === undefined || r > best)) best = r;
  }
  return best;
}
const rimAt = (t) => {
  const k = (((t / TAU) % 1) + 1) % 1 * 72,
    i = Math.floor(k);
  return lerp(RIM[i % 72], RIM[(i + 1) % 72], k - i);
};
const trackAt = (t) => Math.pow(Math.pow(Math.abs(Math.cos(t)) / 49, 2.7) + Math.pow(Math.abs(Math.sin(t)) / 90, 2.7), -1 / 2.7);
/** A bank's edges at angle t: where its slope begins and ends. */
const edges = (bank, t) => [crossing(bank.inner, t), crossing(bank.outer, t)];
const gap = (t) => 150 + 8 * Math.abs(Math.sin(t));
/** The outer edge of the walk round the rim. */
const ringEdge = (t) => crossing(WEST.inner, t) ?? crossing(EAST.inner, t) ?? gap(t);
/** The height of the slopes at a point of the plan. */
function slope(bank, low, x, z) {
  const t = Math.atan2(z, x),
    r = Math.hypot(x, z);
  const [a, b] = edges(bank, t);
  const [y, Y] = low(t);
  if (a === undefined || b === undefined || b - a < 0.5) return y;
  return lerp(y, Y, clamp((r - a) / (b - a)));
}
const upperBank = (t) => [ringHeight(t), rampHeight(t)],
  lowerBank = (t) => [rampHeight(t), 0],
  outerBank = () => [0.25, -3.2];
/** A bank without the notches of its gates, for the levels seen from afar. */
const bridged = (bank) => ({ inner: bank.inner, outer: bank.outer.filter((p, i, all) => !NOTCH(p, i, all)) });
/** Points of the round notches lie close together. */
const NOTCH = (p, i, all) => {
  const near = (q) => q && Math.hypot(p[0] - q[0], p[1] - q[1]) < 11.5;
  return near(all[i - 1]) && near(all[i + 1]);
};
const at = (r, y, t) => [r * Math.cos(t), y, r * Math.sin(t)];

/** A strip round the bowl between two curves; `lo` and `hi` give [radius, height] at an angle. */
function band(out, slot, lo, hi, ts, color, { inside = false } = {}) {
  for (let i = 0; i + 1 < ts.length; i++) {
    const [s, t] = [ts[i], ts[i + 1]];
    const c = typeof color === 'function' ? color(i) : color;
    const q = [at(...lo(s), s), at(...hi(s), s), at(...hi(t), t), at(...lo(t), t)];
    quad4(out, slot, ...(inside ? q.reverse() : q), c);
  }
}
const around = (detail) => range(BAYS[detail] + 1).map((i) => (i / BAYS[detail]) * TAU);
const between = (a, b, n) => range(n + 1).map((i) => lerp(a, b, i / n) * RAD);

/** A bank of concrete slabs: its sloping face cut out round the gates, their walls, a kerb along the top. */
function bank(out, detail, b, low, foot) {
  const flatBank = bridged(b);
  const P = (p, d = 0) => [p[0], slope(flatBank, low, p[0], p[1]) + d, p[1]];
  if (detail < 2) {
    const t0 = Math.atan2(b.inner[0][1], b.inner[0][0]),
      t1 = Math.atan2(b.inner.at(-1)[1], b.inner.at(-1)[0]);
    let [lo, hi] = [Math.min(t0, t1), Math.max(t0, t1)];
    const wide = b === WEST;
    if (wide) [lo, hi] = [hi, lo + TAU];
    const n = Math.max(4, Math.round(((hi - lo) / TAU) * BAYS[detail]));
    const ts = range(n + 1).map((i) => lerp(lo + 0.002, hi - 0.002, i / n));
    const e = ts.map((t) => {
      const [p, q] = edges(flatBank, t);
      return [p ?? q ?? gap(t), q ?? p ?? gap(t)];
    });
    for (let i = 0; i < n; i++) {
      const [s, t] = [ts[i], ts[i + 1]];
      const [y0, Y0] = low(s),
        [y1, Y1] = low(t);
      quad4(out, 'concrete', at(e[i][1], Y0, s), at(e[i][0], y0, s), at(e[i + 1][0], y1, t), at(e[i + 1][1], Y1, t), i % 2 ? CONCRETE : PALE);
      quad4(out, 'concrete', at(e[i][1], foot, s), at(e[i][1], Y0, s), at(e[i + 1][1], Y1, t), at(e[i + 1][1], foot, t), CONCRETE);
    }
    return;
  }
  // The slope, triangulated from its outline with a few points added along the long sides.
  const dense = (c) => c.flatMap((p, i) => {
    const q = c[i + 1];
    if (!q) return [p];
    const n = Math.max(1, Math.round(Math.hypot(p[0] - q[0], p[1] - q[1]) / (detail === 3 ? 9 : 14)));
    return range(n).map((k) => [lerp(p[0], q[0], k / n), lerp(p[1], q[1], k / n)]);
  });
  const inner = dense(b.inner),
    outer = dense(b.outer);
  // Keep the shallow southern terrace in short panels. A triangle spanning several
  // bends cuts straight through the sloping surface and disappears into the ground.
  const panel = (top, toe) => {
    const strip = [...top, ...toe.slice().reverse()];
    const ring = strip.filter((p, i) => Math.hypot(p[0] - strip[(i + 1) % strip.length][0], p[1] - strip[(i + 1) % strip.length][1]) > 0.05);
    const v = ring.map((p) => P(p));
    const index = earcut(ring.flat());
    for (let i = 0; i < index.length; i += 3) {
      const [p, q, r] = [ring[index[i]], ring[index[i + 1]], ring[index[i + 2]]];
      if (Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) > 0.05) face(out, 'concrete', [v[index[i]], v[index[i + 1]], v[index[i + 2]]], UP, CONCRETE);
    }
  };
  if (b === TERRACE) {
    // Pair the traced upper and lower corners, leaving the gate notch in one panel.
    const cuts = [0, 2, 3, 4, 5, 8, 15, 18, 19, 20, 21, 22, 23, 24, 25];
    for (let i = 1; i < cuts.length; i++) {
      panel(dense(b.inner.slice(i - 1, i + 1)), dense(b.outer.slice(cuts[i - 1], cuts[i] + 1)));
    }
  } else panel(inner.slice(0, -1), outer.slice(1));
  // Down to the ground along the outer edge and round the gates.
  for (let i = 0; i + 1 < outer.length; i++) {
    const [p, q] = [outer[i], outer[i + 1]];
    const out1 = [p[1] - q[1], 0, q[0] - p[0]];
    const mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const side = b.outer.length > 3 ? orient(outer) : 1;
    face(out, 'concrete', [[p[0], foot, p[1]], [q[0], foot, q[1]], P(q), P(p)], out1.map((x) => x * side), NOTCHY(mid, flatBank) ? PALE : CONCRETE);
  }
  // Kerb along the top. Carry the inner edge of the separate terrace down to grade.
  const curbBase = b === TERRACE ? -3 : -1.2;
  for (let i = 0; i + 1 < inner.length; i++) {
    const [p, q] = [P(inner[i]), P(inner[i + 1])];
    const l = Math.hypot(q[0] - p[0], q[2] - p[2]);
    if (l < 0.3) continue;
    const [nx, nz] = [(-(q[2] - p[2]) / l) * 0.25, ((q[0] - p[0]) / l) * 0.25];
    const c = (a, s, y) => [a[0] + nx * s, a[1] + y, a[2] + nz * s];
    for (const s of [-1, 1]) face(out, 'concrete', [c(p, s, curbBase), c(q, s, curbBase), c(q, s, 0.95), c(p, s, 0.95)], [nx * s, 0, nz * s], PALE);
    face(out, 'concrete', [c(p, -1, 0.95), c(q, -1, 0.95), c(q, 1, 0.95), c(p, 1, 0.95)], UP, PALE);
  }
  // Slab joints running down the slope.
  if (detail === 3) {
    const t0 = Math.atan2(inner[0][1], inner[0][0]);
    let t1 = Math.atan2(inner.at(-1)[1], inner.at(-1)[0]);
    if (b === WEST) t1 += TAU;
    const n = Math.round(Math.abs(t1 - t0) / (TAU / 72));
    for (let i = 1; i < n; i++) {
      const t = lerp(t0, t1, i / n);
      const r0 = crossing(b.inner, t),
        r1 = lastBefore(b.outer, t, r0);
      if (r0 === undefined || r1 === undefined || r1 - r0 < 4) continue;
      const y = (r) => slope(flatBank, low, r * Math.cos(t), r * Math.sin(t)) + 0.07;
      const w = 0.28,
        sx = -Math.sin(t) * w,
        sz = Math.cos(t) * w;
      const [a, c] = [at(r0 + 0.4, y(r0 + 0.4), t), at(r1 - 0.3, y(r1 - 0.3), t)];
      face(out, 'concrete', [[a[0] - sx, a[1], a[2] - sz], [a[0] + sx, a[1], a[2] + sz], [c[0] + sx, c[1], c[2] + sz], [c[0] - sx, c[1], c[2] - sz]], UP, JOINT);
    }
  }
}
/** The nearest crossing of the outer edge beyond r0. */
function lastBefore(chain, t, r0) {
  let best;
  for (let i = 0; i + 1 < chain.length; i++) {
    const r = crossing([chain[i], chain[i + 1]], t);
    if (r !== undefined && r > r0 + 1 && (best === undefined || r < best)) best = r;
  }
  return best;
}
/** +1 when a run goes round the bowl so that its left hand points away from it. */
function orient(run) {
  const [p, q] = [run[0], run.at(-1)];
  const mid = run[Math.floor(run.length / 2)];
  const turn = (a, b) => a[0] * b[1] - a[1] * b[0];
  return turn(p, mid) + turn(mid, q) > 0 ? -1 : 1;
}
const NOTCHY = (p, flatBank) => {
  const t = Math.atan2(p[1], p[0]),
    r = crossing(flatBank.outer, t);
  return r !== undefined && Math.hypot(p[0], p[1]) < r - 1.5;
};

/** The gates: [x, z, radius] of the round notches in the banks. */
const GATES = [
  [-134, 107, 7.2],
  [-134, -107, 7.2],
  [121, 106.5, 6.8],
  [120, -109.5, 6.8],
  [161, -2.5, 6.8],
  [-5.5, -193.5, 7],
  [-3, 187, 7],
];
function gates(out, detail) {
  if (detail < 2) return;
  for (const [x, z, r] of GATES) {
    const l = Math.hypot(x, z);
    // A doorway at the back of the notch, facing away from the bowl.
    const F = facade([x - (x / l) * (r - 0.2), z - (z / l) * (r - 0.2)], [z / l, -x / l]);
    fbox(out, 'concrete', F, -3.3, 3.3, -1, 4.3, -1.5, 1, PALE);
    flat(out, 'glass', F, -2.5, 2.5, 0.1, 3.4, 1.06, DARK);
  }
}

/** The guests' entrance on the west: a round well in the bank behind a flaring collar, and an arched front. */
function guests(out, detail) {
  const c = [-154.5, 1.5],
    r = 24;
  if (detail === 0) return;
  // The front stands across the back of the well, looking west.
  const F = facade([-140.5, -2], [0, 1]);
  const H = 16.9;
  fbox(out, 'concrete', F, -16, 16, -1.2, H - 1.3, -9, 0, CONCRETE);
  const top = [[-16, H - 1.35], [16, H - 1.35], [16, H - 0.6], [5, H + 0.6], [-5, H + 0.6], [-16, H - 0.6]];
  fan(out, 'concrete', top.map(([u, y]) => F.P(u, y, 0)), CONCRETE);
  fan(out, 'concrete', top.slice().reverse().map(([u, y]) => F.P(u, y, -9)), CONCRETE);
  for (const [a, b] of [[2, 3], [3, 4], [4, 5]]) quad4(out, 'concrete', F.P(...top[a], 0), F.P(...top[a], -9), F.P(...top[b], -9), F.P(...top[b], 0), PALE);
  const n = pick(detail, 0, 2, 4, 8);
  const windowAt = (half, y, h, rise) => {
    const o = arch(0, half, y, y + h, rise, n);
    pane(out, 'glass', F, o, 0.12, GLASS);
    if (detail < 2) return;
    // A deep rounded hood over each opening.
    const wide = arch(0, half + 0.5, y, y + h, rise + 0.9, n);
    for (let i = 1; i + 2 < o.length; i++) {
      quad4(out, 'concrete', F.P(...wide[i], 1.5), F.P(...o[i], 1.5), F.P(...o[i + 1], 1.5), F.P(...wide[i + 1], 1.5), PALE);
      quad4(out, 'concrete', F.P(...wide[i], 0), F.P(...wide[i], 1.5), F.P(...wide[i + 1], 1.5), F.P(...wide[i + 1], 0), PALE);
      quad4(out, 'concrete', F.P(...o[i], 1.5), F.P(...o[i], 0.1), F.P(...o[i + 1], 0.1), F.P(...o[i + 1], 1.5), JOINT);
    }
    for (const s of [-1, 1]) fbox(out, 'concrete', F, s > 0 ? half : -half - 0.5, s > 0 ? half + 0.5 : -half, y - 0.6, y + h + 0.05, 0, 1.5, PALE);
    fbox(out, 'concrete', F, -half - 0.5, half + 0.5, y - 1.2, y, 0, 1.5, PALE, { bottom: true });
    if (detail === 3) for (let i = 1; i < 8; i++) flat(out, 'steel', F, -half + (half * i) / 4 - 0.07, -half + (half * i) / 4 + 0.07, y, y + h, 0.2, DARK);
  };
  windowAt(7.2, 11.4, 1.6, 1.4);
  windowAt(6.4, 6.9, 1.4, 1.2);
  fbox(out, 'concrete', F, -8.4, -5.6, -1.2, 6, 0, 1.6, PALE);
  fbox(out, 'concrete', F, 5.6, 8.4, -1.2, 6, 0, 1.6, PALE);
  flat(out, 'glass', F, -5.6, 5.6, 0.2, 4.7, 0.12, GLASS);
  if (detail === 3) for (let i = 1; i < 10; i++) flat(out, 'steel', F, -5.6 + 1.12 * i - 0.07, -5.6 + 1.12 * i + 0.07, 0.2, 4.7, 0.2, DARK);
  if (detail < 2) return;
  // The collar: a funnel leaning outward, standing free of the slope.
  const m = detail === 3 ? 28 : 14;
  const flatBank = bridged(WEST);
  const p = (i, d, y) => {
    const a = (-138 + (276 * i) / m) * RAD;
    return [c[0] + (r + d) * Math.cos(a), y, c[1] + (r + d) * Math.sin(a)];
  };
  const h = (i) => {
    const q = p(i, 1.5, 0);
    return slope(flatBank, upperBank, q[0], q[2]);
  };
  for (let i = 0; i < m; i++) {
    const [y, Y] = [h(i) + 1.5, h(i + 1) + 1.5];
    const mid = p(i + 0.5, 0, 0);
    if (mid[0] > -140) continue;
    const inw = [c[0] - mid[0], 0, c[1] - mid[2]];
    face(out, 'concrete', [p(i, -0.8, -1), p(i + 1, -0.8, -1), p(i + 1, 1.2, Y), p(i, 1.2, y)], inw, PALE);
    face(out, 'concrete', [p(i, 1.2, y), p(i + 1, 1.2, Y), p(i + 1, 2.4, Y), p(i, 2.4, y)], UP, PALE);
    face(out, 'concrete', [p(i, 2.4, y - 2.6), p(i + 1, 2.4, Y - 2.6), p(i + 1, 2.4, Y), p(i, 2.4, y)], inw.map((v) => -v), CONCRETE);
  }
  // Paving of the well and the forecourt's low edge.
  fbox(out, 'concrete', facade([-154, 1.5], [0, 1]), -22, 22, -1, 0.3, -20, 24, FLOOR);
}

/** A row of the stands at `s` from the track (0) to the rim (1). */
const row = (s) => (t) => lerp(trackAt(t), rimAt(t), s);
const LOWER = 0.5,
  UPPER = 0.455;
const lowerY = (s) => lerp(PITCH + 1.5, 0.4, s / LOWER);
const upperY = (s, t) => lerp(3.3, ringHeight(t) - 1.1, (s - UPPER) / (1 - UPPER));

function bowl(out, ts, detail) {
  const tier = (s0, s1, y, n) => {
    for (let j = 0; j < n; j++) {
      const [a, b] = [lerp(s0, s1, j / n), lerp(s0, s1, (j + 1) / n)];
      const palette = [SEAT, SEAT_2, SEAT, SEAT_3, SEAT, SEAT_4, SEAT_3, SEAT_2];
      const shade = (i) => (detail < 2 ? SEAT : palette[(i * 5 + j * 3 + ((i * j) % 5)) % 8]);
      if (detail < 2) band(out, 'seats', (t) => [row(a)(t), y(a, t)], (t) => [row(b)(t), y(b, t)], ts, shade, { inside: true });
      else {
        const rise = (t) => y(b, t) - y(a, t);
        band(out, 'seats', (t) => [row(a)(t), y(a, t)], (t) => [row(b)(t), y(a, t) + rise(t) * 0.12], ts, shade, { inside: true });
        band(out, 'seats', (t) => [row(b)(t), y(a, t) + rise(t) * 0.12], (t) => [row(b)(t), y(b, t)], ts, SEAT_3, { inside: true });
      }
    }
  };
  const low = pick(detail, 1, 1, 6, 12);
  band(out, 'concrete', (t) => [row(0)(t), PITCH - 0.6], (t) => [row(0)(t), PITCH + 1.5], ts, PALE, { inside: true });
  tier(0, LOWER, (s) => lowerY(s), low);
  // The dark gangway under the upper tier, then its deep white front.
  band(out, 'glass', (t) => [row(LOWER)(t), 0.4], (t) => [row(LOWER)(t), 3], ts, DARK, { inside: true });
  if (detail) band(out, 'concrete', (t) => [row(UPPER)(t), 1.9], (t) => [row(LOWER)(t), 2.1], ts, JOINT);
  band(out, 'concrete', (t) => [row(UPPER)(t), 1.9], (t) => [row(UPPER)(t), 3.9], ts, PALE, { inside: true });
  if (detail > 1) {
    band(out, 'concrete', (t) => [row(UPPER)(t), 3.9], (t) => [row(UPPER + 0.008)(t), 3.9], ts, PALE, { inside: true });
    band(out, 'concrete', (t) => [row(UPPER + 0.008)(t), 3.9], (t) => [row(UPPER + 0.008)(t), 3.2], ts, PALE);
  }
  tier(UPPER, 1, upperY, low);
  // Parapet and the walk round the rim.
  const h = ringHeight;
  band(out, 'concrete', (t) => [rimAt(t), h(t) - 1.2], (t) => [rimAt(t), h(t) + 1.1], ts, PALE, { inside: true });
  band(out, 'concrete', (t) => [rimAt(t), h(t) + 1.1], (t) => [rimAt(t) + 0.8, h(t) + 1.1], ts, PALE, { inside: true });
  band(out, 'concrete', (t) => [rimAt(t) + 0.8, h(t) - 0.2], (t) => [rimAt(t) + 0.8, h(t) + 1.1], ts, PALE);
  band(out, 'concrete', (t) => [rimAt(t) + (detail ? 0.8 : 0), h(t)], (t) => [ringEdge(t) + 0.1, h(t)], ts, FLOOR, { inside: true });
  if (detail < 2) return;
  // Stairs between the blocks: thirty-six below, as many above.
  for (let k = 0; k < 36; k++) {
    const t = ((k + 0.5) / 36) * TAU;
    for (const [s0, s1, y] of [
      [0, LOWER, (s) => lowerY(s)],
      [UPPER, 1, (s) => upperY(s, t)],
    ]) {
      const step = (s1 - s0) / low;
      const [a, b] = [at(row(s0 + 0.004)(t), y(s0) + (y(s0 + step) - y(s0)) * 1.02 + 0.06, t), at(row(s1 - step)(t), y(s1) + 0.06, t)];
      const w = 0.75,
        sx = -Math.sin(t) * w,
        sz = Math.cos(t) * w;
      face(out, 'concrete', [[a[0] - sx, a[1], a[2] - sz], [a[0] + sx, a[1], a[2] + sz], [b[0] + sx, b[1], b[2] + sz], [b[0] - sx, b[1], b[2] - sz]], UP, STEP);
    }
  }
}

function field(out, ts, detail) {
  const y = PITCH;
  for (let i = 0; i + 1 < ts.length; i++) tri(out, 'seats', [0, y, 0], at(trackAt(ts[i + 1]), y, ts[i + 1]), at(trackAt(ts[i]), y, ts[i]), TRACK);
  const quad = (x0, z0, x1, z1, h, c) => quad4(out, 'seats', [x0, h, z1], [x1, h, z1], [x1, h, z0], [x0, h, z0], c);
  if (detail < 2) return quad(-36, -59, 36, 59, y + 0.15, GRASS_2);
  for (let i = 0; i < 12; i++) quad(-36.5, -60 + i * 10, 36.5, -50 + i * 10, y + 0.12, i % 2 ? GRASS : GRASS_2);
  const w = detail === 3 ? 0.16 : 0.26,
    h = y + 0.19;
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
  const arc = (cz, r, a0, a1, n) => {
    for (let i = 0; i < n; i++) {
      const p = (k, q) => [Math.cos(lerp(a0, a1, k / n)) * q, h, cz + Math.sin(lerp(a0, a1, k / n)) * q];
      face(out, 'seats', [p(i, r - w), p(i, r + w), p(i + 1, r + w), p(i + 1, r - w)], UP, LINE);
    }
  };
  arc(0, 9.15, 0, TAU, detail === 3 ? 40 : 20);
  arc(-41.5, 9.15, 0.646, Math.PI - 0.646, detail === 3 ? 10 : 6);
  arc(41.5, 9.15, Math.PI + 0.646, TAU - 0.646, detail === 3 ? 10 : 6);
  if (detail < 3) return;
  // The lanes of the running track, every other line.
  for (const k of [0.4, 3, 5.6, 8.2]) band(out, 'seats', (t) => [trackAt(t) - 1.4 - k, y + 0.08], (t) => [trackAt(t) - 1.12 - k, y + 0.08], ts, LANE, { inside: true });
  for (const s of [-1, 1]) {
    for (const x of [-3.7, 3.7]) abox(out, 'steel', [x - 0.1, y, s * 52.6 - 0.1], [x + 0.1, y + 2.5, s * 52.6 + 0.1], LINE);
    abox(out, 'steel', [-3.8, y + 2.36, s * 52.6 - 0.1], [3.8, y + 2.56, s * 52.6 + 0.1], LINE);
    abox(out, 'steel', [-34, y, s * 57.2 - 0.2], [34, y + 1, s * 57.2 + 0.2], rgb('3a6f8f'));
  }
}

/** Four lattice floodlight towers, the scoreboard over the north end, the press gallery, masts and flagpoles. */
function fittings(out, detail) {
  const foot = (t) => rimAt(t) + 7;
  for (const d of [48, 132, 228, 312]) {
    const t = d * RAD,
      [x, y, z] = at(foot(t), ringHeight(t) - 0.5, t),
      Y = y + 30;
    const F = facade([x, z], [Math.sin(t), -Math.cos(t)]).normal[0] * Math.cos(t) > 0 ? facade([x, z], [-Math.sin(t), Math.cos(t)]) : facade([x, z], [Math.sin(t), -Math.cos(t)]);
    if (detail < 2) {
      lathe(out, 'steel', [x, z], [[y, 1.9, 1.9], [Y, 0.9, 0.9]], 4, STEEL, { capTop: false });
    } else {
      const w = (k) => lerp(2.2, 1, k);
      const n = detail === 3 ? 6 : 3;
      const p = (i, k) => {
        const [u, v] = [[-1, -1], [1, -1], [1, 1], [-1, 1]][i % 4];
        return F.P(u * w(k), lerp(y, Y, k), v * w(k));
      };
      for (let i = 0; i < 4; i++) {
        strut(out, 'steel', p(i, 0), p(i, 1), 0.55, STEEL);
        for (let j = 0; j < n; j++) {
          strut(out, 'steel', p(i + (j % 2), j / n), p(i + 1 - (j % 2), (j + 1) / n), 0.42, STEEL);
          if (detail === 3) strut(out, 'steel', p(i, (j + 1) / n), p(i + 1, (j + 1) / n), 0.4, STEEL);
        }
      }
    }
    // The lamp frame leans toward the pitch.
    fbox(out, 'steel', F, -5, 5, Y - 0.5, Y + 6, -0.5, 0.5, STEEL, { bottom: true });
    if (detail) for (let j = 0; j < 4; j++) flat(out, 'glass', F, -4.6, 4.6, Y + 0.1 + j * 1.5, Y + 1.2 + j * 1.5, 0.56, rgb('dfe6ea'));
  }
  const n = ringHeight(-Math.PI / 2);
  const S = facade([0, -rimAt(-Math.PI / 2) - 1.5], [1, 0]);
  fbox(out, 'steel', S, -9, 9, n + 3, n + 10, -1.6, 0, DARK, { bottom: true });
  if (detail) {
    flat(out, 'glass', S, -8.4, 8.4, n + 3.6, n + 9.4, 0.12, rgb('4a7aa6'));
    for (const u of [-6, 6]) fbox(out, 'steel', S, u - 0.4, u + 0.4, n - 0.5, n + 3.1, -1.2, -0.4, STEEL);
  }
  // The gallery along the top of the west stand.
  const W = facade([-rimAt(Math.PI) + 1.6, 0], [0, -1]);
  const h = ringHeight(Math.PI);
  fbox(out, 'concrete', W, -30, 30, h - 2.5, h + 3, -8.5, 0, PALE, { bottom: true });
  flat(out, 'glass', W, -26, 26, h + 0.6, h + 2, 0.12, DARK);
  if (detail < 2) return;
  for (const [u, k] of [[-12, 24], [-4, 27], [5, 22], [14, 25]]) lathe(out, 'steel', [-rimAt(Math.PI) - 3, u], [[h + 2.9, 0.45, 0.45], [h + k, 0.2, 0.2]], 3, STEEL);
  const m = detail === 3 ? 64 : 32;
  for (let k = 0; k < m; k++) {
    const t = ((k + 0.5) / m) * TAU;
    if (Math.abs(Math.cos(t) + 1) < 0.035) continue;
    const [x, y, z] = at(rimAt(t) + 0.4, ringHeight(t) + 1, t);
    lathe(out, 'steel', [x, z], [[y, 0.24, 0.24], [y + 8.5, 0.16, 0.16]], 3, STEEL);
  }
}

/** The two ramps, each between an upper and a lower bank. */
function ramps(out, detail) {
  if (detail === 0) return;
  for (const [ends, lower] of [
    [RAMPS[0], NORTH],
    [RAMPS[1], SOUTH],
  ]) {
    const n = pick(detail, 0, 14, 36, 54);
    const ts = between(ends[0], ends[3], n);
    const flat0 = [bridged(WEST), bridged(EAST)];
    const inner = (t) => {
      const e = flat0.map((b) => edges(b, t)[1]).filter((r) => r !== undefined);
      return Math.min(ringEdge(t) + 40, e.length ? Math.min(...e) : ringEdge(t));
    };
    const outer = (t) => crossing(lower.inner, t) ?? inner(t) + 14;
    band(out, 'concrete', (t) => [inner(t) - 0.3, rampHeight(t) + 0.12], (t) => [outer(t) + 0.3, rampHeight(t) + 0.12], ts, RAMP, { inside: true });
    for (const [t, dir] of [[ts[0], -1], [ts[n], 1]]) face(out, 'concrete', [at(inner(t), -2, t), at(outer(t), -2, t), at(outer(t), 0.12, t), at(inner(t), 0.12, t)], [-Math.sin(t) * dir, 0, Math.cos(t) * dir], RAMP);
  }
}

function build(out, detail) {
  const ts = around(detail);
  field(out, ts, detail);
  bowl(out, ts, detail);
  bank(out, detail, WEST, upperBank, -3);
  bank(out, detail, EAST, upperBank, -3);
  bank(out, detail, NORTH, lowerBank, -3);
  bank(out, detail, SOUTH, lowerBank, -3);
  bank(out, detail, TERRACE, outerBank, -6);
  ramps(out, detail);
  gates(out, detail);
  guests(out, detail);
  fittings(out, detail);
}
const SKY = { bowl: true };
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles, ...SKY }), { over: ['concrete', 'seats', 'steel', 'glass'] });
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
