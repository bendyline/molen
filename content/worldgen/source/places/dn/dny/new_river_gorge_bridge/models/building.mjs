/**
 * New River Gorge Bridge (Michael Baker Company, built by American Bridge, opened 22 October 1977), which
 * carries US 19 over the New River near Fayetteville, West Virginia: a 1,700 ft steel arch of two trussed
 * ribs, a deck truss as deep as a house that runs under the road from rim to rim, and tall two-legged bents
 * on the arch and on both slopes, all of bare weathering steel, with pale concrete parapets on top.
 *
 * Frame (footprint.json): origin under the crown of the arch, +X along the road to the north-east rim
 * (33 degrees north of east), +Z upstream to the south-east, Y above the river's level in the World (256 m).
 * The bents stand every 42.06 m from the crown, a figure measured on a side view against the 1,700 ft span.
 * `GROUND` holds the World's ground along the road, so that every leg goes down into its slope.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.88, metallic: 0.04 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.93 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
};

const RUST = rgb('745446'),
  RUST_LIGHT = rgb('836150'),
  RUST_DARK = rgb('5c4439'),
  RUST_DEEP = rgb('3f2c26');
const PARAPET = rgb('cfc9b8'),
  PIER = rgb('a89f8e'),
  ROAD = rgb('66645f'),
  SHOULDER = rgb('7a776f'),
  WHITE = rgb('e6e4da'),
  YELLOW = rgb('d9b23c');

/** Ends of the model's road; the map's own bridge goes on for 10 m at each. */
export const X0 = -470.5,
  X1 = 442.5;
const BAY = 42.06, // between bents
  HALF = 10.7, // from the road's middle to a truss, a rib and a leg
  EDGE = 10.95; // to the outside of the parapet
export const RIVER = 256;
/** Road height over the river: 267 m at the crown, a little less at the rims. */
export const deck = (x) => 267 - 2.6 * (x / 470) ** 2;

const GROUND = [
  [-480, 259.4], [-460, 251.5], [-440, 231.3], [-420, 214.1], [-400, 202.6], [-380, 191], [-360, 179.7], [-340, 166], [-320, 150.5], [-300, 138.7],
  [-280, 128.8], [-260, 117.6], [-240, 104.5], [240, 109.7], [260, 122.2], [280, 135.4], [300, 149.8], [320, 165.2], [340, 180.9], [360, 195],
  [380, 203.7], [400, 210.5], [420, 215.2], [440, 231], [460, 248.2],
];
function ground(x) {
  let i = 1;
  while (i < GROUND.length - 1 && GROUND[i][0] < x) i++;
  const [a, b] = [GROUND[i - 1], GROUND[i]];
  return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
}

const sub = (a, b) => a.map((v, i) => v - b[i]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => a.map((v) => v / Math.hypot(...a));
const move = (p, d, k) => p.map((v, i) => v + d[i] * k);
/** A flat convex face that looks toward `dir`. */
function face(out, key, points, dir, color) {
  const n = cross(sub(points[1], points[0]), sub(points[2], points[0]));
  fan(out, key, dot(n, dir) < 0 ? [...points].reverse() : points, color);
}
/** A straight member from a to b: `t` thick along `side`, `w` deep across it. `three` draws it with three
 * faces and `plate` with two, back to back, for far levels; `caps` closes its ends. */
function bar(out, a, b, w, t, { side = [0, 0, 1], color = RUST, caps = false, three = false, plate = false, w1 = w } = {}) {
  const d = unit(sub(b, a)),
    s = unit(move(side, d, -dot(side, d))),
    v = cross(d, s);
  if (plate) {
    const p = [move(a, v, -w / 2), move(b, v, -w1 / 2), move(b, v, w1 / 2), move(a, v, w / 2)];
    face(out, 'steel', p, s, color);
    face(out, 'steel', p, s.map((q) => -q), color);
    return;
  }
  const shape = three ? [[-0.5, -0.5], [0.5, -0.5], [0, 0.62]] : [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]];
  const ring = (p, depth) => shape.map(([i, j]) => move(move(p, v, i * depth), s, j * t));
  const [A, B] = [ring(a, w), ring(b, w1)];
  for (let k = 0; k < A.length; k++) {
    const m = (k + 1) % A.length,
      mid = [(shape[k][0] + shape[m][0]) / 2, (shape[k][1] + shape[m][1]) / 2];
    face(out, 'steel', [A[k], A[m], B[m], B[k]], move(v.map((q) => q * mid[0]), s, mid[1]), color);
  }
  if (caps) {
    face(out, 'steel', A, d.map((q) => -q), color);
    face(out, 'steel', B, d, color);
  }
}

// ---------------------------------------------------------------- the arch
const NODES = 19; // panels of a rib from the crown to its foot; every third one carries a bent
const FOOT = 6.4; // the ribs' upper chord ends 6.4 bays from the crown
const drop = (n) => 2.28 * n * n + 0.0085 * n ** 2 * n ** 2;
/** Middle of the upper (0) and lower (1) chord at node i, counted from the crown, on the side `s` of it. */
function rib(i, s, chord) {
  const n = i === NODES ? FOOT : i / 3,
    x = n * BAY,
    y = 252.6 - drop(n);
  if (chord === 0) return [s * x, y];
  const slope = (4.56 * n + 0.034 * n ** 2 * n) / BAY,
    k = Math.hypot(1, slope),
    depth = 10.6 + 6 * (n / FOOT) ** 2;
  return [s * (x - (slope / k) * depth), y - depth / k];
}
const on = (p, z) => [p[0], p[1], z];

function arch(out, detail) {
  const marks = detail === 0 ? [0, 4, 8, 12, 16, NODES] : line(0, NODES, NODES);
  const three = detail === 1;
  for (const z of [-HALF, HALF])
    for (const s of [-1, 1]) {
      for (let q = 1; q < marks.length; q++) {
        const [i, j] = [marks[q - 1], marks[q]];
        // The chords, in straight pieces from node to node that run on a little to close the joints.
        if (detail > 1 || q % 2 === 1 || detail === 0) {
          const far = detail === 1 ? marks[Math.min(q + 1, marks.length - 1)] : j;
          for (const c of [0, 1]) {
            const [a, b] = [on(rib(i, s, c), z), on(rib(far, s, c), z)],
              d = unit(sub(b, a));
            bar(out, move(a, d, -0.12), move(b, d, 0.12), [2.6, 2.1, 1.85, 1.85][detail], [2, 1.7, 1.3, 1.3][detail], { color: c ? RUST_DARK : RUST, three });
          }
        }
        if (detail === 0) continue;
        // The web: a post at every node and a diagonal that leans up toward the crown.
        const thick = [0, 1.15, 0.95, 0.9][detail];
        bar(out, on(rib(i, s, 0), z), on(rib(j, s, 1), z), thick, 0.7, { color: RUST_LIGHT, plate: three });
        if (detail > 1 && !(i === 0 && s < 0)) bar(out, on(rib(i, s, 0), z), on(rib(i, s, 1), z), thick, 0.7, { color: RUST });
      }
      if (detail === 0) continue;
      bar(out, on(rib(NODES, s, 0), z), on(rib(NODES, s, 1), z), 1.6, 1.2, { color: RUST });
      // The upper chord's foot stands on the same pier as the lower one's.
      const foot = rib(NODES, s, 0);
      bar(out, [foot[0], foot[1] + 0.5, z], [foot[0], 131, z], 1.8, 1.4, { side: [0, 0, 1], color: RUST });
      if (detail === 3)
        for (let i = 0; i <= NODES; i++) {
          if (i === 0 && s < 0) continue;
          for (const c of [0, 1]) {
            const p = rib(i, s, c),
              q = rib(i, s, 1 - c),
              d = unit([q[0] - p[0], q[1] - p[1], 0]);
            // Gusset plates on both faces of a joint.
            bar(out, move(on(p, z), d, -0.85), move(on(p, z), d, 1.9), 2.7, 1.44, { color: c ? RUST_DARK : RUST, caps: true, w1: 1.5 });
          }
        }
    }
  if (detail === 0) return;
  // Struts from rib to rib and the bracing between them.
  for (const s of [-1, 1])
    for (let i = s < 0 ? 1 : 0; i <= NODES; i += detail === 1 ? 2 : 1) {
      const [p, q] = [rib(i, s, 0), rib(i, s, 1)];
      const inner = HALF - 0.6;
      const lean = unit([q[0] - p[0], q[1] - p[1], 0]);
      bar(out, on(p, -inner), on(p, inner), [0, 1.3, 1, 0.95][detail], 0.8, { side: lean, color: RUST_LIGHT, three });
      bar(out, on(q, -inner), on(q, inner), [0, 1.3, 1, 0.95][detail], 0.8, { side: lean, color: RUST_DARK, three });
      if (detail < 2 || i === NODES) continue;
      const [p1, q1] = [rib(i + 1, s, 0), rib(i + 1, s, 1)];
      for (const z of [-inner, inner]) {
        bar(out, on(p, z), on(p1, 0), 0.6, 0.45, { side: lean, color: RUST_DARK });
        bar(out, on(q, z), on(q1, 0), 0.6, 0.45, { side: lean, color: RUST_DARK });
        if (detail === 3) bar(out, on(q, z), on(p, 0), 0.5, 0.4, { side: [lean[1], -lean[0], 0], color: RUST_DARK });
      }
    }
}

// ---------------------------------------------------------------- the bents
/** Bents by station; `arch` is the node of the rib a bent stands on. */
export const BENTS = [
  ...Array.from({ length: 13 }, (_, k) => ({ x: (k - 6) * BAY, node: Math.abs(k - 6) * 3, s: k < 6 ? -1 : 1 })),
  ...[-294.4, -335.6, -376.8, -418, -457].map((x) => ({ x })),
  ...[294.4, 341, 388].map((x) => ({ x })),
].sort((a, b) => a.x - b.x);
const TRUSS = 7.3; // from the road down to the middle of the deck truss's lower chord
function bent(out, { x, node, s }, detail) {
  const top = deck(x) - TRUSS - 0.3,
    base = node === undefined ? ground(x) : rib(node, s, 0)[1];
  const foot = node === undefined ? base - 6 : base;
  const tall = top - base;
  if (detail === 0 && tall < 12) return;
  const wide = (y) => 1.7 + Math.min(1.5, (top - y) * 0.015);
  const thick = detail === 0 ? 1.9 : 1.35;
  for (const z of [-HALF, HALF]) {
    bar(out, [x, top, z], [x, foot, z], detail === 0 ? 2 : 1.7, thick, { color: z < 0 ? RUST : RUST_LIGHT, w1: detail === 0 ? 2.8 : wide(foot), three: detail < 2 });
    if (node === undefined && detail > 0) {
      const y = base + 1.6;
      abox(out, 'concrete', [x - 2.7, base - 9, z - 2.3], [x + 2.7, y, z + 2.3], PIER);
    }
    if (detail === 3 && tall > 20)
      // The splices of a leg, plated all round.
      for (let y = top - 38; y > base + 12; y -= 34) bar(out, [x, y + 0.8, z], [x, y - 0.8, z], wide(y) + 0.14, 1.5, { color: RUST_DARK, caps: true });
  }
  const cap = Math.min(2.6, tall - 0.6);
  if (detail === 0) return;
  if (cap > 0.8 && (detail > 1 || tall > 12)) {
    // The cross beam under the deck truss, deeper at the legs.
    bar(out, [x, top - cap / 2 + 0.9, -HALF + 0.6], [x, top - cap / 2 + 0.9, HALF - 0.6], cap, 1.1, { side: [1, 0, 0], color: RUST_DARK, plate: detail === 1 });
    if (detail > 1 && tall > 8)
      for (const z of [-1, 1]) {
        const [a, b, c] = [[z * (HALF - 0.6), top - 5.6], [z * (HALF - 0.6), top - 1.4], [z * (HALF - 4.2), top - 1.4]];
        for (const k of [-0.5, 0.5]) face(out, 'steel', [a, b, c].map(([q, y]) => [x + k, y, q]), [k, 0, 0], RUST_DARK);
        face(out, 'steel', [[x - 0.5, a[1], a[0]], [x + 0.5, a[1], a[0]], [x + 0.5, c[1], c[0]], [x - 0.5, c[1], c[0]]], [0, -1, -z], RUST_DARK);
      }
  }
  if (tall < 12) return;
  // Crossed bracing in panels as high as 1.3 times the width.
  const from = top - 2.2,
    to = node === undefined ? base + 2 : base + 1.2;
  const count = Math.max(1, Math.round((from - to) / 28)),
    h = (from - to) / count;
  for (let k = 0; k < count; k++) {
    const [y0, y1] = [from - k * h, from - (k + 1) * h];
    for (const z of [-1, 1])
      bar(out, [x, y0, -z * (HALF - 0.5)], [x, y1, z * (HALF - 0.5)], detail === 1 ? 1.1 : 0.95, detail === 1 ? 0.8 : 0.6, { side: [1, 0, 0], color: RUST_DARK, plate: detail === 1 });
    if (detail === 3) {
      const y = (y0 + y1) / 2;
      abox(out, 'steel', [x - 0.36, y - 1.1, -1.1], [x + 0.36, y + 1.1, 1.1], RUST_DARK);
    }
  }
}
/** The post and braces at the crown, where the arch comes closest to the deck truss, are the bent at 0. */

// ---------------------------------------------------------------- the deck
const line = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
/** Panel points of the deck truss, 6 to a bay (8 in the longest): even ones on the lower chord. */
function panels(length) {
  const xs = [X0];
  const marks = [X0, ...BENTS.map((b) => b.x), X1];
  for (let i = 1; i < marks.length; i++) {
    const w = marks[i] - marks[i - 1];
    xs.push(...line(marks[i - 1], marks[i], 2 * Math.max(1, Math.round(w / length))).slice(1));
  }
  return xs;
}
function slab(out, xs, half, y0, y1, colors) {
  for (let i = 1; i < xs.length; i++) {
    const [a, b] = [xs[i - 1], xs[i]],
      p = (x, y, z) => [x, deck(x) + y, z];
    face(out, 'road', [p(a, y1, -half), p(b, y1, -half), p(b, y1, half), p(a, y1, half)], [0, 1, 0], colors[0]);
    face(out, 'steel', [p(a, y0, -half), p(b, y0, -half), p(b, y0, half), p(a, y0, half)], [0, -1, 0], colors[1]);
    for (const z of [-half, half]) face(out, 'concrete', [p(a, y0, z), p(b, y0, z), p(b, y1, z), p(a, y1, z)], [0, 0, z], PARAPET);
  }
  for (const [x, d] of [[xs[0], -1], [xs.at(-1), 1]]) face(out, 'concrete', [[x, deck(x) + y0, -half], [x, deck(x) + y0, half], [x, deck(x) + y1, half], [x, deck(x) + y1, -half]], [d, 0, 0], PARAPET);
}
function road(out, detail) {
  const xs = line(X0, X1, [4, 8, 24, 44][detail]);
  slab(out, xs, EDGE, -0.75, detail === 0 ? 0.6 : 0, [detail > 1 ? SHOULDER : ROAD, RUST_DEEP]);
  const p = (x, y, z) => [x, deck(x) + y, z];
  if (detail === 0) return;
  // Parapets: from the slab's edge inward, up from the road.
  for (const s of [-1, 1])
    for (let i = 1; i < xs.length; i++) {
      const [a, b] = [xs[i - 1], xs[i]],
        [o, n, h] = [s * EDGE, s * (EDGE - 0.4), 0.95];
      face(out, 'concrete', [p(a, 0, o), p(b, 0, o), p(b, h, o), p(a, h, o)], [0, 0, s], PARAPET);
      face(out, 'concrete', [p(a, 0, n), p(b, 0, n), p(b, h, n), p(a, h, n)], [0, 0, -s], PARAPET);
      face(out, 'concrete', [p(a, h, o), p(b, h, o), p(b, h, n), p(a, h, n)], [0, 1, 0], PARAPET);
      if (detail > 1 && s > 0) {
        // The barrier between the two directions.
        for (const q of [-1, 1]) face(out, 'concrete', [p(a, 0, q * 0.32), p(b, 0, q * 0.32), p(b, 0.85, q * 0.12), p(a, 0.85, q * 0.12)], [0, 0, q], PARAPET);
        face(out, 'concrete', [p(a, 0.85, -0.12), p(b, 0.85, -0.12), p(b, 0.85, 0.12), p(a, 0.85, 0.12)], [0, 1, 0], PARAPET);
      }
    }
  for (const x of [X0, X1])
    for (const s of [-1, 1]) face(out, 'concrete', [p(x, 0, s * EDGE), p(x, 0.95, s * EDGE), p(x, 0.95, s * (EDGE - 0.4)), p(x, 0, s * (EDGE - 0.4))], [Math.sign(x), 0, 0], PARAPET);
  if (detail < 2) return;
  const strip = (a, b, z0, z1, y, key, color) => face(out, key, [p(a, y, z0), p(b, y, z0), p(b, y, z1), p(a, y, z1)], [0, 1, 0], color);
  for (const s of [-1, 1])
    for (let i = 1; i < xs.length; i++) {
      strip(xs[i - 1], xs[i], s * 1.05, s * 8.9, 0.05, 'road', ROAD);
      strip(xs[i - 1], xs[i], s * 1.15, s * 1.3, 0.1, 'paint', YELLOW);
      strip(xs[i - 1], xs[i], s * 8.55, s * 8.7, 0.1, 'paint', WHITE);
    }
  if (detail === 3) {
    for (let x = X0 + 3; x < X1 - 4; x += 12.2) for (const s of [-1, 1]) strip(x, x + 3.05, s * 4.88, s * 5.03, 0.1, 'paint', WHITE);
    // The hand rail on each parapet.
    for (const s of [-1, 1]) for (let i = 1; i < xs.length; i++) bar(out, p(xs[i - 1], 1.25, s * 10.75), p(xs[i], 1.25, s * 10.75), 0.09, 0.09, { color: rgb('8f8d86') });
    for (const s of [-1, 1]) for (let x = X0 + 5; x < X1; x += 10.37) abox(out, 'steel', [x - 0.06, deck(x) + 0.9, s * 10.75 - 0.05], [x + 0.06, deck(x) + 1.25, s * 10.75 + 0.05], rgb('8f8d86'));
  }
}
function truss(out, detail) {
  const at = (x, low, z) => [x, deck(x) - (low ? TRUSS : 1.3), z];
  if (detail === 0) {
    // From afar only the two chords show, drawn stout.
    const xs = line(X0, X1, 4);
    for (const z of [-HALF, HALF]) for (let i = 1; i < xs.length; i++) for (const low of [0, 1]) bar(out, at(xs[i - 1], low, z), at(xs[i], low, z), 2.1, 1.5, { color: low ? RUST_DARK : RUST });
    return;
  }
  const xs = panels(detail === 1 ? 21 : 14.02);
  const chords = detail === 1 ? line(X0, X1, 8) : xs.filter((_, i) => i % (detail === 3 ? 2 : 6) === 0 || i === xs.length - 1);
  for (const z of [-HALF, HALF]) {
    for (let i = 1; i < chords.length; i++) {
      bar(out, at(chords[i - 1], 0, z), at(chords[i], 0, z), detail === 1 ? 1.3 : 1.05, 0.8, { color: RUST, three: detail === 1 });
      bar(out, at(chords[i - 1], 1, z), at(chords[i], 1, z), detail === 1 ? 1.2 : 0.9, 0.8, { color: RUST_DARK, three: detail === 1 });
    }
    for (let i = 1; i < xs.length; i++) {
      const low = i % 2 === 1; // the odd panel points hang on the upper chord
      const [a, b] = [at(xs[i - 1], low, z), at(xs[i], !low, z)];
      bar(out, a, b, detail === 1 ? 0.85 : 0.6, 0.5, { color: RUST_LIGHT, plate: detail === 1 });
      if (detail === 3 || (detail === 2 && i % 2 === 0)) bar(out, at(xs[i], 0, z), at(xs[i], 1, z), 0.45, 0.4, { color: RUST });
      if (detail === 3) bar(out, move(at(xs[i], !low, z), [0, low ? -1 : 1, 0], -0.5), move(at(xs[i], !low, z), [0, low ? -1 : 1, 0], 0.95), 2, 0.9, { color: low ? RUST : RUST_DARK, w1: 1.1, caps: true });
    }
  }
  if (detail === 1) return;
  const inner = HALF - 0.4;
  for (let i = 0; i < xs.length; i += detail === 3 ? 1 : 2) {
    const x = xs[i];
    // Floor beams under the slab, struts between the lower chords, and the frames between them.
    bar(out, [x, deck(x) - 1.5, -inner], [x, deck(x) - 1.5, inner], 1.45, 0.5, { side: [1, 0, 0], color: RUST_DARK });
    if (i % 2 === 0) bar(out, at(x, 1, -inner), at(x, 1, inner), 0.6, 0.5, { side: [1, 0, 0], color: RUST_DARK });
    if (detail === 3 && i % 2 === 0) for (const z of [-inner, inner]) bar(out, at(x, 1, z), [x, deck(x) - 2.1, 0], 0.4, 0.4, { side: [1, 0, 0], color: RUST_DARK });
  }
  const flat = [0, 1, 0];
  for (let i = 2; i < xs.length; i += 2) {
    const [a, b] = [xs[i - 2], xs[i]];
    bar(out, at(a, 1, -inner), at(b, 1, inner), 0.5, 0.4, { side: flat, color: RUST_DARK });
    if (detail === 3) bar(out, at(a, 1, inner), at(b, 1, -inner), 0.5, 0.36, { side: flat, color: RUST_DARK });
  }
  // The inspection walk along the middle of the lower bracing.
  const walk = line(X0, X1, detail === 3 ? 44 : 12);
  for (let i = 1; i < walk.length; i++) bar(out, [walk[i - 1], deck(walk[i - 1]) - TRUSS + 0.5, 0], [walk[i], deck(walk[i]) - TRUSS + 0.5, 0], 0.3, 1, { color: RUST_DEEP });
  if (detail === 3)
    for (const z of [-7, -3.5, 3.5, 7]) for (let i = 1; i < walk.length; i++) bar(out, [walk[i - 1], deck(walk[i - 1]) - 1.05, z], [walk[i], deck(walk[i]) - 1.05, z], 0.7, 0.4, { color: RUST_DEEP });
}

/** The concrete under the ribs' feet and the two abutments. */
function concrete(out, detail) {
  for (const s of [-1, 1]) {
    const low = rib(NODES, s, 1)[0],
      high = rib(NODES, s, 0)[0];
    const [a, b] = [low - s * 3, high + s * 3];
    const base = Math.min(ground(a), ground(b)) - 7;
    for (const z of detail === 0 ? [] : [-HALF, HALF]) {
      const m = (low + high) / 2 + s * 1.2;
      abox(out, 'concrete', [Math.min(a, m), base, z - 3], [Math.max(a, m), rib(NODES, s, 1)[1] + 0.2, z + 3], PIER);
      abox(out, 'concrete', [Math.min(m, b), base, z - 3], [Math.max(m, b), 132.2, z + 3], PIER);
    }
    if (detail === 0) continue;
    const end = s < 0 ? X0 : X1,
      inside = end - s * 5;
    abox(out, 'concrete', [Math.min(end - s * 0.05, inside), ground(end) - 26, -HALF - 0.9], [Math.max(end - s * 0.05, inside), Math.min(deck(end), deck(inside)) - 0.8, HALF + 0.9], PIER);
  }
}

function build(out, detail) {
  road(out, detail);
  truss(out, detail);
  arch(out, detail);
  for (const b of BENTS) bent(out, b, detail);
  concrete(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

const wrap = (level, maxTriangles) => layered(outward(level, { maxTriangles }), { over: ['paint', 'road', 'steel'] });

export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
