/**
 * Walkway Over the Hudson: the railway bridge of 1889 between Highland and Poughkeepsie, New York, since 2009
 * a footbridge 2 km long. Three steel cantilever spans of 548 ft and two fixed spans of 525 ft between them,
 * all deck trusses with crossed webs, stand on six lattice towers over masonry piers; steel trestles carry the
 * deck on over both shores. On top lies a pale concrete path between grey steel railings, with two places
 * where it widens, and beside the east shore's tower stands the lift of 2014 in a lattice shaft of its own.
 *
 * Frame (footprint.json): +X along the bridge to the east (half a degree south of east), +Z downstream to the
 * south, Y = 0 sea level; the World's river stands at 2.15 m. `at(s, y, w)` turns a distance along the deck
 * and an offset to its right into a point: the last 200 m of the east trestle curve to the north-east.
 * Piers and trestle towers follow a public-domain air photograph (USDA NAIP), the webs the HAER photographs.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { fan, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.9, metallic: 0.04 },
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.95 },
  deck: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  rail: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6, metallic: 0.15 },
};




const RUST = rgb('66544a'),
  RUST_LIGHT = rgb('736156'),
  RUST_DARK = rgb('52453e'),
  RUST_DEEP = rgb('3e3531');
const STONE = rgb('a9a498'),
  STONE_DARK = rgb('928d82'),
  COPING = rgb('b9b4a8');
const CONCRETE = rgb('c3bfb4'),
  EDGE = rgb('a9a59a');
const GALVANISED = rgb('99a1a3'),
  FENCE = rgb('3a3d3d'),
  BANNER = rgb('33414f'),
  FLAG_RED = rgb('9c4a4a'),
  FLAG_WHITE = rgb('dcdad2'),
  FLAG_BLUE = rgb('3d4a68');

// ---------------------------------------------------------------- the line
const LINE = [[-812.04, -0.13], [1045.05, -0.13], [1091.03, -2.57], [1115.01, -4.81], [1136.98, -8.02], [1158.95, -11.23], [1180.91, -15.45], [1204.86, -20.68], [1229.79, -27.92], [1257.7, -37.19]];
const ALONG = LINE.reduce((list, p, i) => [...list, i ? list[i - 1] + Math.hypot(p[0] - LINE[i - 1][0], p[1] - LINE[i - 1][1]) : p[0]], []);
const way = (i) => {
  const [a, b] = [LINE[i], LINE[i + 1]],
    l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};
/** Direction of the deck at s: turned evenly from the middle of one mapped piece to the next. */
function heading(s) {
  let i = 0;
  while (i < LINE.length - 2 && ALONG[i + 1] < s) i++;
  const [a, b, c] = [way(Math.max(0, i - 1)), way(i), way(Math.min(LINE.length - 2, i + 1))],
    k = Math.min(1, Math.max(0, (s - ALONG[i]) / (ALONG[i + 1] - ALONG[i])));
  const at0 = i === 0 ? b : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
    at1 = i === LINE.length - 2 ? b : [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2];
  if (i === 0 && s < 1000) return [1, 0];
  const d = i === 0 ? [at1[0] * Math.max(0, (s - 1000) / (ALONG[1] - 1000)) + b[0] * (1 - Math.max(0, (s - 1000) / (ALONG[1] - 1000))), at1[1] * Math.max(0, (s - 1000) / (ALONG[1] - 1000))] : [at0[0] * (1 - k) + at1[0] * k, at0[1] * (1 - k) + at1[1] * k];
  const l = Math.hypot(...d);
  return [d[0] / l, d[1] / l];
}
export function at(s, y, w = 0) {
  let i = 0;
  while (i < LINE.length - 2 && ALONG[i + 1] < s) i++;
  const [dx, dz] = way(i),
    [hx, hz] = heading(s),
    q = s - ALONG[i];
  return [LINE[i][0] + dx * q - hz * w, y, LINE[i][1] + dz * q + hx * w];
}
/** Ends of the model's deck: the mapped bridge runs on for 9 m in the west and 8 m in the east. */
export const S0 = -803,
  S1 = 1253.8;
const LEVEL = 65; // the deck over the river: 212 ft over high water
/** Height of the path: level between the anchor piers, 1.25 in a hundred on both trestles. */
export const deck = (s) => (s < -489.8 ? LEVEL - 0.0125 * (s + 489.8) * 1 : s > 453.8 ? LEVEL - 0.01215 * (s - 453.8) : LEVEL);

const HALF = 3.65, // half the path
  PLANE = 4.6; // from the middle to an outer truss
const TOP = 2.15, // from the path to the middle of the upper chord
  LOW = 40.5, // the lower chord over the piers and in the fixed spans
  HIGH = 50.2; // and in the middle of a cantilever span
const POST = 3.75; // half the distance between the two posts over a pier
const PIERS = [-428.5, -261.5, -101.5, 65.5, 225.5, 392.5];
const ANCHORS = [-489.8, 453.8];
/** Trestle towers: distance along the deck, and the World's ground there. */
const TOWERS = [
  [-748, 39.5], [-695, 43], [-646, 59], [-593, 53.5], [-540, 54],
  [481.5, 24.5], [535.5, 15.5], [588.3, 19.5], [641, 24.6], [694, 28], [747, 35.5], [800, 36.6], [852.7, 37], [905.5, 39.6], [958, 38], [1011, 39.6], [1064, 44], [1117, 44], [1170, 45.5], [1222, 47],
];
const LONG = 4.75; // half a trestle tower along the deck

const sub = (a, b) => a.map((v, i) => v - b[i]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => {
  const l = Math.hypot(...a);
  return a.map((v) => v / l);
};
const move = (p, d, k) => p.map((v, i) => v + d[i] * k);
const spread = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
/** A flat convex face that looks toward `dir`. */
function face(out, key, points, dir, color) {
  const n = cross(sub(points[1], points[0]), sub(points[2], points[0]));
  fan(out, key, dot(n, dir) < 0 ? [...points].reverse() : points, color);
}
/** A straight member from a to b: `t` thick along `side`, `w` deep across it; three faces with `three`, two
 * back to back with `plate`, for far levels; `caps` closes its ends. */
function bar(out, a, b, w, t, { side = [0, 0, 1], color = RUST, key = 'steel', caps = false, three = false, plate = false } = {}) {
  const d = unit(sub(b, a)),
    s = unit(move(side, d, -dot(side, d))),
    v = cross(d, s);
  if (plate) {
    const p = [move(a, v, -w / 2), move(b, v, -w / 2), move(b, v, w / 2), move(a, v, w / 2)];
    face(out, key, p, s, color);
    face(out, key, p, s.map((q) => -q), color);
    return;
  }
  const shape = three ? [[-0.5, -0.5], [0.5, -0.5], [0, 0.62]] : [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]];
  const ring = (p) => shape.map(([i, j]) => move(move(p, v, i * w), s, j * t));
  const [A, B] = [ring(a), ring(b)];
  for (let k = 0; k < A.length; k++) {
    const m = (k + 1) % A.length;
    face(out, key, [A[k], A[m], B[m], B[k]], move(v.map((q) => q * (shape[k][0] + shape[m][0])), s, shape[k][1] + shape[m][1]), color);
  }
  if (caps) {
    face(out, key, A, d.map((q) => -q), color);
    face(out, key, B, d, color);
  }
}
const across = (s) => {
  const [x, z] = heading(s);
  return [-z, 0, x];
};
const onward = (s) => {
  const [x, z] = heading(s);
  return [x, 0, z];
};
/** A closed block between two levels, from s0 to s1 and w0 to w1, drawn in along both by `batter`. */
function block(out, key, [s0, y0, w0], [s1, y1, w1], color, { batter = 0, cut = 0, top = color, bottom = false } = {}) {
  const ring = (y, b) =>
    cut > 0
      ? [[s0 + b, w0 + cut], [s0 + cut + b * 0.5, w0 + b], [s1 - cut - b * 0.5, w0 + b], [s1 - b, w0 + cut], [s1 - b, w1 - cut], [s1 - cut - b * 0.5, w1 - b], [s0 + cut + b * 0.5, w1 - b], [s0 + b, w1 - cut]].map(([s, w]) => at(s, y, w))
      : [[s0 + b, w0 + b], [s1 - b, w0 + b], [s1 - b, w1 - b], [s0 + b, w1 - b]].map(([s, w]) => at(s, y, w));
  const [A, B] = [ring(y0, 0), ring(y1, batter)];
  const c = at((s0 + s1) / 2, 0, (w0 + w1) / 2);
  for (let i = 0; i < A.length; i++) {
    const j = (i + 1) % A.length,
      m = [(A[i][0] + A[j][0]) / 2 - c[0], 0, (A[i][2] + A[j][2]) / 2 - c[2]];
    face(out, key, [A[i], A[j], B[j], B[i]], m, color);
  }
  face(out, key, B, [0, 1, 0], top);
  if (bottom) face(out, key, A, [0, -1, 0], color);
}

// ---------------------------------------------------------------- the river trusses
/** Members of one truss, from the west anchor pier to the east one: [kind, s0, y0, s1, y1]. */
const upper = LEVEL - TOP;
const members = (coarse) => {
  const list = [];
  const add = (kind, s0, y0, s1, y1) => list.push([kind, s0, y0, s1, y1]);
  // The lower chord's height by distance.
  const shore = 53.2;
  const low = [[ANCHORS[0], shore]];
  PIERS.forEach((p, i) => {
    low.push([p - POST, LOW], [p + POST, LOW]);
    if (i % 2 === 0) low.push([p + POST + 48.8, HIGH], [PIERS[i + 1] - POST - 48.8, HIGH]);
  });
  low.push([ANCHORS[1], shore]);
  const chord = (s) => {
    let i = 1;
    while (i < low.length - 1 && low[i][0] < s) i++;
    const [a, b] = [low[i - 1], low[i]];
    return a[1] + ((b[1] - a[1]) * (s - a[0])) / (b[0] - a[0]);
  };
  for (let i = 1; i < low.length; i++) add('chord', low[i - 1][0], low[i - 1][1], low[i][0], low[i][1]);
  for (const p of PIERS) {
    for (const k of [-1, 1]) add('pier', p + k * POST, LOW, p + k * POST, upper);
    add('cross', p - POST, LOW, p + POST, (LOW + upper) / 2);
    add('cross', p + POST, (LOW + upper) / 2, p - POST, upper);
  }
  // Panels: from the pier outward the stout diagonals rise away from it.
  const panels = (from, to, marks, middle) => {
    for (let q = 1; q < marks.length; q++) {
      const [a, b] = [marks[q - 1], marks[q]].map((f) => from + (to - from) * f),
        m = (a + b) / 2;
      add('heavy', a, chord(a), b, upper);
      add('light', a, upper, b, chord(b));
      add('post', m, chord(m), m, upper);
      if (q < marks.length - 1 || middle) add('hanger', b, chord(b), b, upper);
    }
  };
  PIERS.forEach((p, i) => {
    if (i === PIERS.length - 1) return;
    const [a, b] = [p + POST, PIERS[i + 1] - POST],
      l = (b - a) / 2;
    const marks = coarse ? (i % 2 ? [0, 0.5, 1] : [0, 48.8 / l, 1]) : i % 2 ? [0, 0.25, 0.5, 0.75, 1] : [0, 16.27 / l, 32.53 / l, 48.8 / l, 0.75, 0.875, 1];
    panels(a, a + l, marks, true);
    panels(b, b - l, marks, false);
  });
  for (const [p, end] of [[PIERS[0] - POST, ANCHORS[0]], [PIERS[5] + POST, ANCHORS[1]]]) {
    const n = (coarse ? [0, 0.48, 1] : [0, 0.26, 0.48, 0.69, 0.86, 1]).map((f) => p + (end - p) * f);
    for (let q = 1; q < n.length; q++) {
      if (q % 2) add('heavy', n[q - 1], chord(n[q - 1]), n[q], upper);
      else add('light2', n[q - 1], upper, n[q], chord(n[q]));
      add('post', (n[q - 1] + n[q]) / 2, chord((n[q - 1] + n[q]) / 2), (n[q - 1] + n[q]) / 2, upper);
    }
    add('pier', end, chord(end), end, upper);
  }
  return { list, chord };
};
const [FAR, NEAR] = [members(true), members(false)];
const { chord } = NEAR;

function riverTrusses(out, detail) {
  const planes = detail === 3 ? [-PLANE, 0, PLANE] : [-PLANE, PLANE];
  const size = {
    // [skyline, district, street, closeup] depth, and thickness across the plane
    chord: [[2.2, 1.7, 1.2, 1.15], 0.8],
    heavy: [[1.9, 1.5, 1.05, 1], 0.65],
    light2: [[1.3, 0.9, 0.6, 0.55], 0.45],
    light: [[1.1, 0.75, 0.42, 0.4], 0.35],
    cross: [[0, 0, 0.45, 0.4], 0.35],
    post: [[0, 0, 0.9, 0.36], 0.6],
    hanger: [[0, 0, 0, 0.34], 0.4],
    pier: [[0, 1.6, 1.1, 1.05], 0.8],
  };
  for (const w of planes)
    for (const [kind, s0, y0, s1, y1] of (detail ? NEAR : FAR).list) {
      const wide = size[kind][0][detail];
      if (!wide || (w === 0 && (kind === 'light' || kind === 'hanger'))) continue;
      const color = kind === 'chord' ? RUST_DARK : kind === 'heavy' || kind === 'pier' ? RUST : RUST_LIGHT;
      const run = { color, plate: detail === 0 || (detail === 1 && kind !== 'chord'), three: detail === 1 || (detail === 2 && kind !== 'chord' && kind !== 'pier') };
      const [a, b] = [at(s0, y0, w), at(s1, y1, w)];
      if (kind === 'post' && detail === 3)
        // Posts are pairs of slender members with light between them.
        for (const k of [-0.55, 0.55]) bar(out, at(s0 + k, y0, w), at(s1 + k, y1, w), wide, size[kind][1], run);
      else bar(out, a, b, wide, detail < 2 ? 1 : size[kind][1], run);
    }
  // Upper chords.
  if (detail > 0)
    for (const w of planes) bar(out, at(ANCHORS[0], upper, w), at(ANCHORS[1], upper, w), detail === 1 ? 1.2 : 0.95, 0.8, { color: RUST, three: detail === 1 });
  if (detail < 2) return;
  // Struts and bracing between the lower chords, and frames from truss to truss.
  const knots = [...new Set(NEAR.list.filter(([k]) => k !== 'chord' && k !== 'light').map(([, s0, y0, s1, y1]) => (y0 < y1 ? s0 : s1).toFixed(2)))].map(Number).sort((a, b) => a - b);
  const marks = detail === 3 ? knots : knots.filter((_, i) => i % 4 === 0);
  const inner = PLANE - 0.35;
  marks.forEach((s, i) => {
    bar(out, at(s, chord(s), -inner), at(s, chord(s), inner), 0.6, 0.5, { side: [1, 0, 0], color: RUST_DARK });
    if (detail === 3 && i % 2 === 0) for (const k of [-1, 1]) bar(out, at(s, chord(s) + 0.4, k * inner), at(s, upper - 0.5, -k * inner), 0.34, 0.3, { side: [1, 0, 0], color: RUST_DARK });
    if (i === 0) return;
    const p = marks[i - 1];
    bar(out, at(p, chord(p), -inner), at(s, chord(s), inner), 0.42, 0.3, { side: [0, 1, 0], color: RUST_DARK });
    if (detail === 3) bar(out, at(p, chord(p), inner), at(s, chord(s), -inner), 0.42, 0.26, { side: [0, 1, 0], color: RUST_DARK });
  });
  if (detail < 3) return;
  // Plates where the stout diagonals meet the chords.
  for (const w of [-PLANE, PLANE])
    for (const [kind, s0, y0, s1, y1] of NEAR.list) {
      if (kind !== 'heavy') continue;
      const d = Math.sign(s1 - s0);
      block(out, 'steel', [Math.min(s0, s0 + d * 2.6), y0 - 0.7, w - 0.48], [Math.max(s0, s0 + d * 2.6), y0 + 1.5, w + 0.48], RUST_DARK, { bottom: true });
      block(out, 'steel', [s1 - 1.5, y1 - 1.3, w - 0.48], [s1 + 1.5, y1 + 0.55, w + 0.48], RUST_DARK, { bottom: true });
    }
}

// ---------------------------------------------------------------- the river towers
/** Crossed panels between two legs, each leg given as a function of the height. */
function lace(out, p, q, levels, side, detail, wide = 0.5) {
  for (let i = 1; i < levels.length; i++) {
    const [y0, y1] = [levels[i - 1], levels[i]];
    const run = { side, color: RUST_LIGHT, plate: detail < 2, three: detail === 2 };
    bar(out, p(y0), q(y1), wide, 0.35, run);
    bar(out, q(y0), p(y1), wide, 0.3, run);
    if (detail > 1 && i < levels.length - 1) bar(out, p(y1), q(y1), wide * 1.1, 0.4, { side, color: RUST_DARK, three: detail === 2 });
  }
}
function riverTower(out, i, detail) {
  const p = PIERS[i],
    foot = [15, 9.7, 9.7, 9.7, 9.7, 19.5][i],
    bed = [2, -8, -8, -8, -8, 6][i],
    top = LOW - 0.6;
  const k = (y) => (top - y) / (top - 9.7);
  const leg = (s, w) => (y) => at(p + s * (POST + 0.7 * k(y)), y, w * (PLANE + 3.6 * k(y)));
  // The masonry: long blocks with cut corners, drawn in upward, under a coping.
  const [ls, lw] = [5.6, 12];
  if (detail < 2) block(out, 'stone', [p - ls, bed, -lw], [p + ls, foot, lw], STONE, { batter: 0.7, cut: detail ? 2.2 : 0, top: COPING });
  else {
    block(out, 'stone', [p - ls, bed, -lw], [p + ls, foot - 1, lw], STONE, { batter: 0.6, cut: 2.2 });
    block(out, 'stone', [p - ls + 0.3, foot - 1, -lw + 0.3], [p + ls - 0.3, foot, lw - 0.3], COPING, { cut: 2.2, bottom: true });
    if (detail === 3) block(out, 'stone', [p - ls + 0.12, foot - 4.1, -lw + 0.12], [p + ls - 0.12, foot - 3.6, lw - 0.12], STONE_DARK, { cut: 2.2, bottom: true });
  }
  const legs = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (const [s, w] of legs) bar(out, leg(s, w)(top), leg(s, w)(foot), [2.2, 1.7, 1.25, 1.2][detail], [1.4, 1.2, 1.1, 1.05][detail], { side: detail === 0 ? [0, 0, 1] : onward(p), color: w > 0 ? RUST : RUST_DARK, plate: detail === 0, three: detail === 1 });
  const count = [1, 2, 3, 5][detail],
    levels = spread(top, foot, count);
  // Far levels cross the tower once in its middle, near ones on every side.
  if (detail < 2) lace(out, leg(0, -1), leg(0, 1), levels, [1, 0, 0], detail, detail ? 1 : 1.4);
  for (const s of detail > 0 ? [-1, 1] : []) {
    if (detail > 1) lace(out, leg(s, -1), leg(s, 1), levels, [1, 0, 0], detail, detail === 2 ? 0.55 : 0.5);
    lace(out, leg(-1, s), leg(1, s), detail === 1 ? [top, foot] : levels, [0, 0, 1], detail, [0, 0.8, 0.5, 0.45][detail]);
  }
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    // The middle column of 1907 and the cap beams.
    bar(out, leg(s, 0)(top), leg(s, 0)(foot), 0.95, 0.9, { side: [1, 0, 0], color: RUST_DARK });
    bar(out, leg(s, -1)(top - 0.2), leg(s, 1)(top - 0.2), 1.2, 0.8, { side: [1, 0, 0], color: RUST_DARK });
    bar(out, leg(-1, s)(top - 0.2), leg(1, s)(top - 0.2), 0.9, 0.8, { side: [0, 0, 1], color: RUST_DARK });
    bar(out, leg(s, -1)(foot + 0.7), leg(s, 1)(foot + 0.7), 1, 0.7, { side: [1, 0, 0], color: RUST_DARK });
  }
  if (detail === 3) for (const [s, w] of legs) block(out, 'steel', [p + s * (POST + 0.7) - 0.95, foot, w * (PLANE + 3.6) - 0.95], [p + s * (POST + 0.7) + 0.95, foot + 0.5, w * (PLANE + 3.6) + 0.95], RUST_DEEP);
}

// ---------------------------------------------------------------- the trestles
const DEEP = 5.6; // between the chords of a trestle span
/** Where the ground comes close the spans are plate girders instead. */
const girder = (s) => (s > -672 && s < -575) || s > 1121;
const topOf = (s) => deck(s) - (girder(s) ? 2.6 : TOP + DEEP + 0.4);
function trestleTower(out, [c, ground], detail) {
  const top = topOf(c),
    tall = top - ground,
    foot = ground - 5;
  const lean = 0.117;
  const leg = (s, w) => (y) => at(c + s * LONG, y, w * (PLANE - 0.2 + lean * (top - y)));
  const beam0 = top - 0.6;
  if (detail === 0) {
    if (tall < 14) return;
    for (const w of [-1, 1]) {
      const [a, b] = [leg(0, w)(top + 1.5), leg(0, w)(foot)];
      bar(out, a, b, 3.4, 1, { side: across(c), color: RUST_DARK, plate: true });
    }
    return;
  }
  const side = onward(c),
    wide = across(c);
  for (const s of [-1, 1]) {
    for (const w of [-1, 1]) {
      bar(out, leg(s, w)(top), leg(s, w)(foot), detail === 1 ? 1.2 : 0.85, detail === 1 ? 0.9 : 0.75, { side: detail === 1 ? wide : side, color: w > 0 ? RUST : RUST_DARK, plate: detail === 1 });
      if (detail > 2) {
        // The inner columns, and masonry under each foot.
        bar(out, at(c + s * LONG, top, w * 1.6), at(c + s * LONG, foot, w * (1.6 + 0.04 * tall)), 0.6, 0.55, { side, color: RUST_DARK });
      }
      if (detail > 2) {
        const q = PLANE - 0.2 + lean * tall;
        block(out, 'stone', [c + s * LONG - 1.1, ground - 5, w * q - 1.1], [c + s * LONG + 1.1, ground + 0.9, w * q + 1.1], STONE_DARK, { batter: 0.15 });
      }
    }
    // The cross beam that carries the trusses.
    bar(out, leg(s, -1)(beam0), leg(s, 1)(beam0), detail === 1 ? 1.4 : 1.1, 0.7, { side, color: RUST_DARK, plate: detail === 1 });
  }
  if (tall < 5) return;
  const count = Math.max(1, Math.round(tall / [0, 40, 18, 11][detail])),
    levels = spread(top - 1.2, ground + 1.4, count);
  if (detail === 1) lace(out, leg(0, -1), leg(0, 1), levels, side, detail, 0.8);
  else
    for (const s of [-1, 1]) {
      lace(out, leg(s, -1), leg(s, 1), levels, side, detail, 0.42);
      lace(out, leg(-1, s), leg(1, s), levels, wide, detail, 0.4);
    }
}
/** Spans of the trestles from bearing to bearing, the short ones over the towers among them. */
const SPANS = (() => {
  const list = [];
  for (const [from, to] of [[S0 + 1.5, ANCHORS[0]], [ANCHORS[1], S1 - 1.5]]) {
    let s = from;
    for (const [c] of TOWERS.filter(([c]) => c > from && c < to)) {
      list.push([s, c - LONG], [c - LONG, c + LONG]);
      s = c + LONG;
    }
    list.push([s, to]);
  }
  return list;
})();
function trestleSpans(out, detail) {
  if (detail === 0) {
    // From afar one dark band under the path, as deep as the trusses.
    for (const [a, b, d] of [[S0 + 1.5, -672, 7], [-672, -575, 2.6], [-575, ANCHORS[0], 7], [ANCHORS[1], 800, 7], [800, 1121, 7], [1121, S1 - 1.5, 2.6]])
      for (const w of [-PLANE, PLANE]) bar(out, at(a, deck(a) - 0.9 - d / 2, w), at(b, deck(b) - 0.9 - d / 2, w), d * 0.42, 1, { color: RUST_DARK, plate: true });
    return;
  }
  // In the middle distance the chords run on over several spans, and a tower's own short span has no web.
  if (detail === 1)
    for (const [a, b] of [[S0 + 1.5, -672], [-575, ANCHORS[0]], [ANCHORS[1], 800], [800, 1000], [1000, 1121]])
      for (const w of [-PLANE, PLANE]) for (const [y, color] of [[TOP, RUST], [TOP + DEEP, RUST_DARK]]) bar(out, at(a, deck(a) - y, w), at(b, deck(b) - y, w), 1.1, 0.7, { side: across((a + b) / 2), color, three: true });
  for (const [a, b] of SPANS) {
    if (detail === 1 && b - a < 12) continue;
    const mid = (a + b) / 2,
      side = across(mid);
    if (girder(mid)) {
      const cuts = spread(a, b, Math.max(1, Math.round((b - a) / 22)));
      for (let i = 1; i < cuts.length; i++)
        for (const w of detail < 3 ? [-PLANE, PLANE] : [-PLANE, 0, PLANE]) {
          const y = (s) => deck(s) - 1.6;
          bar(out, at(cuts[i - 1], y(cuts[i - 1]), w), at(cuts[i], y(cuts[i]), w), 1.9, 0.4, { side, color: w > 0 ? RUST : RUST_DARK, plate: detail === 1, caps: detail > 1 });
        }
      if (detail === 3)
        for (const w of [-PLANE, PLANE]) for (let s = a + 2.6; s < b - 1; s += 5.2) bar(out, at(s, deck(s) - 2.5, w), at(s, deck(s) - 0.7, w), 0.18, 0.62, { side, color: RUST_LIGHT });
      continue;
    }
    const n = Math.max(1, Math.round((b - a) / (detail === 1 ? 21 : detail === 2 ? 10.9 : 7.25))),
      xs = spread(a, b, n);
    const [up, down] = [(s) => deck(s) - TOP, (s) => deck(s) - TOP - DEEP];
    for (const w of [-PLANE, PLANE]) {
      if (detail > 1) {
        bar(out, at(a, up(a), w), at(b, up(b), w), 0.8, 0.6, { side, color: RUST });
        bar(out, at(a, down(a), w), at(b, down(b), w), 0.7, 0.6, { side, color: RUST_DARK });
      }
      for (let i = 0; i <= n; i++) {
        const s = xs[i],
          odd = i % 2 === 1;
        if (i < n) {
          const m = xs[i + 1];
          if (detail === 1) {
            const h = (s + m) / 2;
            bar(out, at(s, up(s), w), at(h, down(h), w), 0.8, 0.5, { side, color: RUST_LIGHT, plate: true });
            bar(out, at(h, down(h), w), at(m, up(m), w), 0.8, 0.5, { side, color: RUST_LIGHT, plate: true });
          } else bar(out, at(s, odd ? down(s) : up(s), w), at(m, odd ? up(m) : down(m), w), 0.55, 0.42, { side, color: RUST_LIGHT, three: detail === 2 });
        }
        if (detail > 2 && (i > 0 || a === ANCHORS[1] || a === S0 + 1.5)) bar(out, at(s, up(s), w), at(s, down(s), w), 0.42, 0.4, { side, color: RUST });
      }
    }
    if (detail < 2) continue;
    for (let i = 1; i <= n; i++) {
      if (detail === 2 && i % 2) continue;
      const [p, s] = [xs[i - (detail === 2 ? 2 : 1)], xs[i]];
      if (p === undefined) continue;
      const i0 = PLANE - 0.3;
      bar(out, at(s, down(s), -i0), at(s, down(s), i0), 0.45, 0.4, { side: onward(s), color: RUST_DARK });
      if (detail === 3) bar(out, at(p, down(p), i % 4 < 2 ? -i0 : i0), at(s, down(s), i % 4 < 2 ? i0 : -i0), 0.34, 0.3, { side: [0, 1, 0], color: RUST_DARK });
      if (detail === 3) for (const k of [-1, 1]) bar(out, at(s, down(s), k * i0), at(s, up(s), 0), 0.3, 0.28, { side: onward(s), color: RUST_DARK });
    }
  }
}
/** The anchor piers, where the trestles meet the river trusses, and the two abutments. */
function ends(out, detail) {
  for (const [i, s] of ANCHORS.entries()) {
    const [ground, cap] = i ? [22.4, 31] : [46, 51.2];
    block(out, 'stone', [s - 2.6, ground - 9, -8], [s + 2.6, cap - (detail > 1 ? 0.7 : 0), 8], STONE, { batter: 0.7, top: COPING });
    if (detail > 1) block(out, 'stone', [s - 2.25, cap - 0.7, -7.6], [s + 2.25, cap, 7.6], COPING, { bottom: true });
    const top = 52.6;
    for (const w of [-PLANE, PLANE]) bar(out, at(s, top, w), at(s, cap, w), [2.4, 2.1, 2, 2][detail], 1.2, { side: [1, 0, 0], color: RUST, three: detail === 1, plate: detail === 0 });
    if (detail > 1 && top - cap > 10) lace(out, (y) => at(s, y, -PLANE + 0.5), (y) => at(s, y, PLANE - 0.5), spread(top - 0.6, cap + 0.6, 2), [1, 0, 0], detail, 0.45);
  }
  if (detail === 0) return;
  block(out, 'stone', [S0 + 0.02, 50, -5.6], [S0 + 4.5, deck(S0) - 0.62, 5.6], STONE, {});
  block(out, 'stone', [S1 - 4.2, 42, -5.6], [S1 - 0.02, deck(S1) - 0.62, 5.6], STONE, {});
}

// ---------------------------------------------------------------- the path
const STATIONS = [S0, -650, ANCHORS[0], -200, 100, 300, ANCHORS[1], 640, 830, 1000, 1045, 1068, 1091, 1115, 1137.4, 1159.6, 1181.9, 1206.5, 1230, S1];
/** Places where the path is wider: over the middle of the river, and at the lift on the east shore. */
const WIDE = [[-60, -25, 2.4], [347.5, 370, 1.35]];
const FENCED = [[-445, -385], [530, 640], [770, 806], [1226, 1250]];
const stations = (step) => STATIONS.flatMap((s, i) => (i === 0 ? [s] : spread(STATIONS[i - 1], s, Math.max(1, Math.ceil((s - STATIONS[i - 1]) / step))).slice(1)));
function strip(out, key, s0, s1, w0, w1, y0, y1, [top, flank, under], { shut = [true, true] } = {}) {
  const p = (s, y, w) => at(s, deck(s) + y, w);
  const m = (s0 + s1) / 2;
  face(out, key, [p(s0, y1, w0), p(s1, y1, w0), p(s1, y1, w1), p(s0, y1, w1)], [0, 1, 0], top);
  face(out, key, [p(s0, y0, w0), p(s1, y0, w0), p(s1, y0, w1), p(s0, y0, w1)], [0, -1, 0], under);
  for (const [w, k] of [[w0, -1], [w1, 1]]) face(out, key, [p(s0, y0, w), p(s1, y0, w), p(s1, y1, w), p(s0, y1, w)], across(m).map((v) => v * k), flank);
  for (const [s, k, on] of [[s0, -1, shut[0]], [s1, 1, shut[1]]]) if (on) face(out, key, [p(s, y0, w0), p(s, y1, w0), p(s, y1, w1), p(s, y0, w1)], onward(m).map((v) => v * k), flank);
}
function path(out, detail) {
  const xs = detail < 2 ? STATIONS.filter((_, i) => ![1, 3, 4, 5, 7, 9, 11, 13, 15, 17].includes(i) || (detail === 1 && i > 9)) : stations(detail === 2 ? 120 : 60);
  const half = [HALF + 0.9, HALF + 0.3, HALF, HALF][detail];
  for (let i = 1; i < xs.length; i++) {
    const shut = [i === 1, i === xs.length - 1];
    strip(out, 'deck', xs[i - 1], xs[i], -half, half, [-2, -1.5, -0.45, -0.45][detail], detail === 0 ? 0.5 : 0, [CONCRETE, detail < 2 ? RUST_DARK : EDGE, detail < 2 ? RUST_DEEP : EDGE], { shut });
    // The steel of the old track bed under it: one dark band from afar, stringers close by.
    if (detail > 1) for (const w of detail === 2 ? [-2.6, 2.6] : [-3.1, -1.1, 1.1, 3.1]) bar(out, at(xs[i - 1], deck(xs[i - 1]) - 0.85, w), at(xs[i], deck(xs[i]) - 0.85, w), 0.78, 0.4, { side: across(xs[i]), color: RUST_DEEP });
  }
  if (detail === 0) return;
  for (const [a, b, more] of WIDE)
    for (const k of [-1, 1]) strip(out, 'deck', a, b, ...[k * (HALF - 0.05), k * (HALF + more)].sort((p, q) => p - q), -0.44, -0.01, [CONCRETE, EDGE, EDGE]);
  if (detail < 2) return;
  // Floor beams run out past the path on both sides, as in the railway's day.
  const step = detail === 2 ? 28.6 : 7.15;
  for (let s = S0 + 6; s < S1 - 5; s += step) bar(out, at(s, deck(s) - 1.15, -5.3), at(s, deck(s) - 1.15, 5.3), 1.1, 0.42, { side: onward(s), color: RUST_DARK, caps: detail === 3, three: detail === 2 });
}
function railings(out, detail) {
  const edge = (s) => HALF - 0.14 + (WIDE.find(([a, b]) => s > a - 0.01 && s < b + 0.01)?.[2] ?? 0);
  const cuts = WIDE.flatMap(([a, b]) => [a, b]);
  const xs = [...new Set([...(detail === 1 ? STATIONS.filter((_, i) => ![3, 4, 5, 7, 11, 13, 15, 17].includes(i)) : stations(detail === 3 ? 60 : 300)), ...cuts])].sort((a, b) => a - b);
  const p = (s, y, w) => at(s, deck(s) + y, w);
  const rails = detail === 1 ? [[0.75, 1.1, 0.12]] : detail === 2 ? [[1.3, 0.24, 0.24], [0.62, 0.75, 0.05]] : [[1.33, 0.22, 0.22], [1.02, 0.07, 0.07], [0.2, 0.1, 0.08]];
  for (const k of [-1, 1]) {
    for (let i = 1; i < xs.length; i++) {
      const m = (xs[i - 1] + xs[i]) / 2,
        w = k * edge(m);
      for (const [y, h, t] of rails) bar(out, p(xs[i - 1], y, w), p(xs[i], y, w), h, t, { key: 'rail', side: across(m), color: GALVANISED, plate: detail === 1 });
    }
    if (detail > 1)
      for (const [a, b, more] of WIDE) for (const s of [a, b]) for (const [y, h, t] of rails) bar(out, p(s, y, k * (HALF - 0.14)), p(s, y, k * (HALF - 0.14 + more)), h, t, { key: 'rail', side: [1, 0, 0], color: GALVANISED, caps: true });
    if (detail === 3) for (let s = S0 + 0.3; s < S1; s += 2.86) bar(out, p(s, 0, k * edge(s)), p(s, 1.24, k * edge(s)), 0.09, 0.14, { key: 'rail', side: across(s), color: GALVANISED });
    // Tall dark fences where the bridge crosses the railways and the roads.
    if (detail > 1)
      for (const [a, b] of FENCED) {
        const run = spread(a, b, Math.round((b - a) / (detail === 3 ? 4 : 20)));
        const w = k * (HALF + 0.12);
        for (const s of run) bar(out, p(s, 0.2, w), p(s, 3.1, w), 0.12, 0.12, { key: 'rail', side: across(s), color: FENCE, caps: detail === 3 });
        for (let i = 1; i < run.length; i += 1) for (const y of detail === 3 ? [1.75, 2.4, 3.05] : [3.05]) bar(out, p(run[i - 1], y, w), p(run[i], y, w), 0.07, 0.06, { key: 'rail', side: across(a), color: FENCE });
      }
  }
}
/** The lift: a square lattice shaft south of the deck with its cab on a mast of rails. */
function lift(out, detail) {
  const [a, b, c, d] = [350.6, 355.6, 5.6, 10.4],
    foot = -1,
    top = deck(353) + 3.6;
  if (detail === 0) {
    bar(out, at(353.1, top, 8), at(353.1, foot, 8), 4, 1, { side: [0, 0, 1], color: RUST_DARK, plate: true });
    return;
  }
  const legs = [[a, c], [b, c], [b, d], [a, d]];
  legs.forEach(([s, w], i) => {
    const [t, v] = legs[(i + 1) % 4];
    bar(out, at(s, top, w), at(s, foot, w), detail === 1 ? 0.8 : 0.5, 0.5, { color: RUST, three: detail === 1 });
    if (detail > 1 || i % 2 === 0) lace(out, (y) => at(s, y, w), (y) => at(t, y, v), spread(top - 0.3, 5, [0, 2, 4, 11][detail]), i % 2 ? [1, 0, 0] : [0, 0, 1], detail, detail === 1 ? 0.5 : 0.28);
  });
  // The landing beside the path, the roof over it, and the cab.
  const y = deck(353);
  strip(out, 'deck', a, b, 4.95, 5.55, -0.4, -0.02, [CONCRETE, EDGE, EDGE]);
  block(out, 'steel', [a - 0.4, top, c - 0.4], [b + 0.4, top + 0.45, d + 0.4], RUST_DEEP, { bottom: true });
  if (detail < 2) return;
  block(out, 'rail', [a - 1.9, y - 24, 6.6], [a - 0.35, y - 21.2, 9.2], GALVANISED, { bottom: true });
  for (const w of [6.9, 8.9]) bar(out, at(a - 0.3, top - 0.4, w), at(a - 0.3, foot, w), 0.2, 0.2, { key: 'rail', color: GALVANISED });
  bar(out, at((a + b) / 2, y - 0.2, 5.5), at((a + b) / 2, y - 0.2, d), 0.3, 4.4, { side: [1, 0, 0], color: RUST_DEEP, caps: true });
}
/** Flag, banners and lamps along the railing. */
function poles(out, detail) {
  if (detail < 2) return;
  const p = (s, y, w) => at(s, deck(s) + y, w);
  bar(out, p(-42, 0, -5.7), p(-42, 11, -5.7), 0.14, 0.14, { key: 'rail', color: GALVANISED, caps: true });
  // The United States flag: a blue corner and broad stripes, two-sided.
  const sheet = (s0, s1, y0, y1, color, z = 0) => {
    for (const k of [-1, 1]) face(out, 'rail', [p(s0, y0, -5.7 + k * (0.02 + z)), p(s1, y0, -5.7 + k * (0.02 + z)), p(s1, y1, -5.7 + k * (0.02 + z)), p(s0, y1, -5.7 + k * (0.02 + z))], [0, 0, k], color);
  };
  for (let i = 0; i < 7; i++) sheet(-41.9, -39, 9 + i * 0.26, 9 + (i + 1) * 0.26, i % 2 ? FLAG_WHITE : FLAG_RED);
  sheet(-41.9, -40.7, 9.9, 10.82, FLAG_BLUE, 0.02);
  for (const s of [-790, -762, -734, 1150, 1184, 1218])
    for (const k of [-1, 1]) {
      const w = k * (HALF + 0.05);
      bar(out, p(s, 0.2, w), p(s, 5.2, w), 0.13, 0.13, { key: 'rail', side: across(s), color: FENCE, caps: true });
      const [q0, q1] = [w + k * 0.1, w + k * 0.95];
      for (const e of [-1, 1]) face(out, 'rail', [p(s + e * 0.02, 2.6, q0), p(s + e * 0.02, 2.6, q1), p(s + e * 0.02, 4.9, q1), p(s + e * 0.02, 4.9, q0)], onward(s).map((v) => v * e), BANNER);
    }
}

export const parts = { path, railings, riverTrusses, riverTowers: (out, d) => PIERS.forEach((_, i) => riverTower(out, i, d)), trestleTowers: (out, d) => TOWERS.forEach((t) => trestleTower(out, t, d)), trestleSpans, ends, lift, poles };
function build(out, detail) {
  path(out, detail);
  if (detail > 0) railings(out, detail);
  riverTrusses(out, detail);
  parts.riverTowers(out, detail);
  parts.trestleTowers(out, detail);
  trestleSpans(out, detail);
  ends(out, detail);
  lift(out, detail);
  poles(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

const wrap = (level, maxTriangles) => layered(outward(level, { maxTriangles }), { over: ['rail', 'steel'] });

export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
