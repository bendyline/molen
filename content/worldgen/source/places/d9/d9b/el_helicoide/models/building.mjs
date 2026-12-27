/**
 * El Helicoide, Caracas (Jorge Romero Gutiérrez, Pedro Neuberger and Dirk Bornhorst, 1956-1961): a shopping centre one could
 * drive through, wound round the hill Roca Tarpeya, never opened as such and now a police headquarters and prison. Two ramps
 * run round the hill, one inside the other, down from a top terrace; every turn is a road deck with a concrete parapet over a
 * recessed storey of glass between concrete columns. A white geodesic dome of aluminium stands on the top.
 *
 * Frame (footprint.json, heading 0): +X east, +Z south, Y = 0 the ground at the south-eastern foot (919 m). The edges are the
 * mapped ramps and outline; the fall of the ramps, the terrace and the dome come from a photograph whose camera was solved
 * against them. The World's ground is cut away inside the outline, and the walls run down into it. Levels: 0 skyline … 3 closeup.
 */
export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.95 },
  panel: { slot: 'trim', graph: 'plaster_lime', roughness: 0.92 },
  deck: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.96 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.6 },
  dome: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.6, metalness: 0.12 },
};
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const CONCRETE = rgb('a9a498'),
  EDGE = rgb('b7b2a5'),
  STAIN = rgb('aaa598'),
  SOFFIT = rgb('77736b'),
  ROAD = rgb('6c6a66'),
  FLOOR = rgb('8a867d'),
  GLASS = rgb('30373b'),
  GLASS2 = rgb('3d464a'),
  WHITE = rgb('d9d8d1'),
  GREY = rgb('a2a5a3'),
  MIRROR = rgb('46565e'),
  FRAME = rgb('2f393e'),
  STEEL = rgb('b9bdbd'),
  DOME = ['dfe2e0', 'd2d6d5', 'c6cbcb', 'e6e8e5'].map((c) => rgb(c));

const tint = (c, k) => c.map((v) => Math.min(1, v * k));
const range = (n) => Array.from({ length: n }, (_, i) => i);
const C = [8, -10];
const STEP = Math.PI / 36; // the plan is given every five degrees
const TURN = 72;
/** Plan radii (m) of the edges of the terraces every 5 degrees round the centre C, from +X towards +Z: [first step, radii]. */
const TOP = [34.8, 34.8, 34, 33.4, 33, 32.5, 31.7, 31.2, 30.7, 30, 29.6, 29.4, 28.7, 28.3, 28.1, 27.8, 27, 26.4, 26.1, 25.8, 25.4, 25.3, 25.3, 25.5, 25.7, 26, 26.2, 26.4, 26.7, 27.3, 27.8, 28.2, 28.8, 29.6, 30.2, 30.8, 31.7, 32.3, 32.7, 33.4, 34.4, 35.7, 37.4, 39.6, 42.3, 45.9, 50.6, 54.3, 56.9, 58.6, 59.5, 58.7, 57.4, 55.1, 52, 48.4, 45.2, 42.7, 40.8, 39.3, 38.2, 37.4, 36.9, 36.6, 36.7, 36.5, 36.4, 36.6, 36.2, 35.9, 35.8, 35.2];
const EDGE_A = [24, 33, 32.8, 32.8, 33.4, 34, 34.7, 35.5, 36.1, 36.8, 37.6, 38.3, 39, 39.8, 40.3, 40.8, 41.7, 42.9, 44.6, 46.8, 49.6, 53.2, 57.9, 63.6, 68.8, 71.7, 73.1, 73.6, 72.9, 71.8, 69.5, 66.6, 62.8, 59.3, 56.3, 53.7, 51.7, 50.1, 49.1, 48.4, 48.1, 48.2, 48.7, 49.5, 50.5, 51.7, 53.1, 54.5, 55.6, 56.1, 56.7, 57.2, 57.5, 58, 58.2, 58.3, 58.3, 58.2, 58, 57.8, 57.7, 57.4, 56.8, 56.4, 55.7, 55, 54.5, 54, 53.7, 53.4, 53.2, 53.1, 53.1, 53.1, 52.9, 52.9, 53, 53.2, 53.5, 53.5, 53.3, 53.3, 53.1, 52.6, 52.5, 52.7, 53.1, 53.7, 54.7, 56.2, 58.3, 60.9, 64.4, 68.8, 74.4, 80.6, 85.2, 88.2, 90, 91, 91.4, 90.7, 88.7, 85.9, 82.3, 78, 73.6, 70, 67.3, 65.2, 63.7, 62.8, 62.3, 62.4, 62.9, 63.8, 65.1, 67, 69.5, 72.8, 76.2, 79.5, 82.7, 85.6, 87.9, 89.9, 91.2, 92.4, 93.5, 94.5, 95.4, 95.6, 95.8, 96.3, 96.2, 95.8, 95.6, 94.7, 94.1, 93.4, 92.5, 91.6, 90.7, 89.3, 87.7, 86.2, 84.3, 82.7, 80.6, 78.3, 76.1, 73.5, 70.8, 68.6, 66.7, 65.3, 64.4, 64, 64, 64.6, 65.7, 67.3, 69.6, 72.6, 76.5, 81.5, 87.8, 95.1, 100.6, 104.7, 107.8, 109.7, 110.1, 109.1, 107.2, 104.2, 100.6, 96, 91.4, 86.8, 83.1, 80.3, 78.2, 76.8, 76.1, 75.9, 76.4, 77.4, 79, 81.4, 84.6, 88.7, 93.2, 96.8, 104.1, 110.7, 117, 120.6, 124.3, 126.7, 128.9, 130.4, 131.7, 132.6, 133, 133.5, 134, 134.4, 134, 133.5, 132.8, 131.6, 130.2, 128.8, 127, 124.7, 121.9, 117.8, 113.9, 108.3, 102.9, 97.9, 92.5, 87.9, 83.7, 80.4, 77.9, 76.1, 75, 74.4, 74.4, 75, 76.2, 78.1, 80.6, 84, 88.4, 94.1, 101.3, 109.6, 116.9, 122.2, 125.7, 126.8, 127.7, 128.3];
const EDGE_B = [-16, 49.3, 47.9, 45.8, 44.1, 42.8, 41.9, 41.4, 41.2, 41.2, 41.6, 41.8, 42.1, 42.7, 43.3, 43.6, 44, 43.9, 43.9, 43.8, 43.7, 43.8, 43.8, 43.3, 43, 42.7, 42.3, 41.7, 41.4, 40.9, 40.4, 39.9, 39.4, 39, 38.7, 38.6, 38.5, 38.3, 38.3, 38.5, 38.9, 39.1, 39.5, 40.1, 40.8, 41.3, 42.1, 42.8, 43.3, 43.8, 44.5, 45, 45.6, 46.3, 46.8, 47.3, 48.3, 49.7, 51.5, 54, 57.1, 61.2, 66.3, 72, 76.8, 79.5, 81.1, 82, 82.1, 81.1, 79.1, 76.4, 72.8, 68.9, 65.1, 62.1, 59.8, 58.1, 56.9, 56.2, 55.9, 56, 56.6, 57.5, 58.7, 60.4, 62.5, 65, 66.8, 68.2, 69.6, 71.1, 72.3, 73.5, 74.1, 74.9, 75.6, 76, 76.7, 76.6, 76.8, 77.1, 76.7, 76.6, 76.1, 75.1, 74.5, 73.9, 73.1, 72.6, 72.2, 71.2, 70.4, 69.8, 68.8, 68.2, 67.5, 66.6, 66, 64.7, 63.4, 62.3, 61, 59.7, 58.9, 58.6, 58.7, 59.3, 60.3, 61.9, 64, 66.8, 70.5, 75.2, 81.2, 88.3, 93.2, 96.8, 99, 100.2, 100.7, 100, 98, 95.1, 91.4, 86.9, 82.2, 78, 74.8, 72.3, 70.6, 69.4, 68.7, 68.7, 69.1, 70.1, 71.6, 73.9, 76.8, 80.7, 85.3, 90, 94.9, 99.5, 103.9, 107.3, 109.6, 111.7, 112.8, 113.9, 114.8, 115.7, 116, 116.5, 116.3, 115.7, 115.2, 114.5, 114.1, 113.1, 112.4, 111.3, 110.1, 108.2, 105.8, 103.1, 99.9, 96.5, 92.6, 88.5, 84.7, 80.9, 77.2, 74.1, 71.8, 70.2, 69.1, 68.6, 68.7, 69.4, 70.5, 72.3, 74.8, 78.1, 82.3, 87.7, 94.6, 102.3, 108.2, 112.9, 116.4, 118.4, 118.8, 119.9, 124.8, 114.7, 109.2, 104.7, 99.5, 94.4, 90.3, 87.2, 84.9, 83.3, 82.4, 82.2, 82.6, 83.7, 85.4, 87.9, 90.8, 92.4, 93.4, 97.7];
const EDGE_G = [216, 108.8, 114.2, 120.1, 125.6, 130.6, 134.9, 138.7, 142.1, 143.6, 145.1, 145.9, 146.7, 147, 147.8, 147.8, 147.9, 146.6, 145.5, 143.8, 142.2, 140.5, 138.6, 135.9, 131.7, 127.3, 122.6, 118.3, 113.1, 108, 102.2, 96.7, 92.2, 89.1];
/** The ground at the foot of the building, and under the edge of the lowest deck. */
const GROUND_FOOT = [3.4, 2.8, 2.4, 2.1, 1.9, 1.7, 1.5, 1.3, 1.1, 0.9, 0.7, 0.6, 0.4, 0.3, 0.1, -0.1, -0.3, -0.5, -0.8, -1, -1.2, -1.4, -1.5, -1.5, -1.3, -1.1, -0.8, -0.4, 0.1, 0.9, 1.6, 1.8, 2, 2.1, 2.3, 2.4, 2.5, 2.8, 3.2, 3.3, 3.4, 3.5, 3.5, 3.5, 3.5, 3.5, 3.7, 3.8, 3.5, 4.1, 4.2, 4.4, 4.5, 4.5, 5.2, 5.5, 5.6, 5.7, 5.8, 5.9, 6, 6.1, 6.2, 6.3, 6.4, 6.3, 6.2, 6, 5.7, 5.3, 4.6, 4];
const GROUND_DECK = [3, 2.5, 2.2, 2, 1.8, 1.6, 1.4, 1.1, 0.9, 0.7, 0.6, 0.4, 0.3, 0.1, 0, -0.1, -0.4, -0.7, -1, -1.3, -1.6, -1.9, -2, -2, -1.8, -1.5, -1.2, -0.9, -0.6, 0.1, 1.5, 1.8, 1.9];
/** Where the two ramps part, in steps; the turns of a ramp are counted from there. */
const PART = 22.86;
const PARTING = 31; // their height there
/** The height of a ramp after v turns: the storeys grow from 4 m under the top to 6 m at the foot. */
const fall = (v) => PARTING - 5.5 * v - 1.2 * v * v;
const turns = (k) => (k - PART) / TURN;
/** Ramp A runs level for its first half turn beside ramp B, then half a storey-turn behind it. */
const heightA = (k) => (turns(k) < 0.5 ? PARTING + 0.4 * turns(k) : fall(turns(k) - 0.5));
const heightB = (k) => fall(turns(k));
const TERRACE = 36.9;
const BAND = [-0.75, 0.8]; // the edge of a deck: slab and parapet
const SETBACK = 3.2; // the glass stands back under the deck
const RIM = 40.2;
const HUB = [12.5, -14.5];
const RADIUS = 27.3;
const RISE = 12.4;

/** A value between the steps, on a smooth curve through them. */
function between(value, k) {
  const i = Math.floor(k),
    t = k - i;
  if (!t) return value(i);
  const [a, b, c, d] = [i - 1, i, i + 1, i + 2].map(value);
  return b + (t / 2) * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
}
const strip = ([first, ...radii], height, name) => {
  const last = first + radii.length - 1;
  const value = (k) => radii[Math.min(last, Math.max(first, k)) - first];
  return { name, first, last, r: (k) => between(value, k), y: height };
};
const A = strip(EDGE_A, heightA, 'A');
const B = strip(EDGE_B, heightB, 'B');
const G = strip(EDGE_G, heightB, 'G');
const T = { name: 'T', first: 0, last: TURN, r: (k) => between((i) => TOP[mod(i)], k), y: () => TERRACE };
const mod = (k) => ((k % TURN) + TURN) % TURN;
const at = (k, r, y) => [C[0] + r * Math.cos(k * STEP), y, C[1] + r * Math.sin(k * STEP)];
const noise = (n) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};

/** The decks crossing the steps k … k + s, from the inside: [strip, its own step at k]. */
function crossing(k, s) {
  const found = [[T, mod(k)]];
  for (const ramp of [A, B, G]) for (let j = mod(k) - TURN; j + s <= ramp.last; j += TURN) if (j >= ramp.first) found.push([ramp, j]);
  const middle = ([ramp, j]) => ramp.r(j) + ramp.r(j + s);
  return found.sort((a, b) => middle(a) - middle(b));
}

/** One stretch of a deck with the storey below it: from step j to j + s, inside the edge of the deck above, over `under`. */
function stretch(out, detail, [ramp, j], s, inner, under) {
  const r = [ramp.r(j), ramp.r(j + s)];
  const y = [ramp.y(j), ramp.y(j + s)];
  const e = [j, j + s];
  const P = (i, back, h) => at(e[i], r[i] - back, y[i] + h);
  const tone = tint(noise(Math.floor(j / 3) * 3.1 + ramp.first) > 0.75 ? STAIN : EDGE, 0.98 + 0.04 * noise(j + r[0]));
  const Q = (slot, a, b, c, d, color) => quad4(out, slot, a, b, c, d, color);
  // Deck, from under the storey above to the parapet.
  const from = inner ? [0, 1].map((i) => inner[0].r(inner[1] + i * s) - SETBACK - 0.3) : null;
  if (from) Q('deck', at(e[0], from[0], y[0]), at(e[1], from[1], y[1]), P(1, 0.1, 0), P(0, 0.1, 0), ROAD);
  // The edge.
  Q('concrete', P(1, 0, BAND[0]), P(0, 0, BAND[0]), P(0, 0, BAND[1]), P(1, 0, BAND[1]), tone);
  if (detail > 1) {
    Q('concrete', P(0, 0, BAND[1]), P(0, 0.35, BAND[1]), P(1, 0.35, BAND[1]), P(1, 0, BAND[1]), tint(EDGE, 1.05));
    Q('concrete', P(0, 0.35, 0), P(1, 0.35, 0), P(1, 0.35, BAND[1]), P(0, 0.35, BAND[1]), tone);
  }
  // The storey below: glass set back between columns, or a plain concrete wall where the hill is held.
  const down = [0, 1].map((i) => (under ? under[0].y(under[1] + i * s) : (ramp === G ? GROUND_DECK[Math.floor(e[i]) - G.first] : GROUND_FOOT[mod(Math.floor(e[i]))]) - 2.5) - y[i]);
  if (Math.max(...down) > BAND[0] - 0.4) return; // the two ramps part here
  const step = mod(j);
  const solid = (q) => (ramp === G ? q > 12 && q < 66 : !under || (under[0] === G && q > 14));
  if (solid(step)) {
    // Close the side of the open storey beside it.
    for (const i of [0, 1]) if (under && !solid(mod(j + (i ? s : -s)))) Q('concrete', P(i, 0.5, down[i]), P(i, SETBACK, down[i]), P(i, SETBACK, BAND[0]), P(i, 0.5, BAND[0]), CONCRETE);
    Q('concrete', P(1, 0.5, down[1]), P(0, 0.5, down[0]), P(0, 0.5, BAND[0]), P(1, 0.5, BAND[0]), tint(CONCRETE, 0.97 + 0.05 * noise(j * 1.7)));
    if (detail > 1) Q('concrete', P(0, 0, BAND[0]), P(1, 0, BAND[0]), P(1, 0.5, BAND[0]), P(0, 0.5, BAND[0]), SOFFIT);
    return;
  }
  const long = Math.hypot(P(1, 0, 0)[0] - P(0, 0, 0)[0], P(1, 0, 0)[2] - P(0, 0, 0)[2]);
  if (detail > 1) Q('concrete', P(0, 0, BAND[0]), P(1, 0, BAND[0]), P(1, SETBACK, BAND[0]), P(0, SETBACK, BAND[0]), SOFFIT);
  const mix = (t, back, h) => {
    const a = P(0, back, 0),
      b = P(1, back, 0);
    const deep = down[0] + (down[1] - down[0]) * t;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + (h === 'low' ? deep : h), a[2] + (b[2] - a[2]) * t];
  };
  const bays = detail > 1 ? Math.max(1, Math.round(long / 6)) : 1;
  for (let i = 0; i < bays; i += 1) {
    const t0 = i / bays,
      t1 = (i + 1) / bays;
    const n = noise(Math.floor(j / 2) * 7.3 + i * 2.9 + ramp.first);
    const filled = detail > 1 && n > 0.86;
    const color = filled ? (n > 0.93 ? WHITE : GREY) : n > 0.45 ? GLASS : GLASS2;
    const back = SETBACK;
    Q(filled ? 'panel' : 'glass', mix(t1, back, 'low'), mix(t0, back, 'low'), mix(t0, back, BAND[0]), mix(t1, back, BAND[0]), color);
    // A split level shows as a pale beam half-way up on the eastern sides.
    if (detail > 1 && ramp !== T && (step > 66 || step < 9) && turns(j) > 1) {
      const half = (down[0] + BAND[0]) / 2;
      const beam = (a, b) => [mix(t1, a, half - 0.45), mix(t0, a, half - 0.45), mix(t0, a, half + 0.45), mix(t1, a, half + 0.45), b];
      Q('panel', ...beam(1.35, WHITE));
      if (detail > 2) Q('concrete', mix(t0, 1.35, half + 0.45), mix(t0, SETBACK, half + 0.45), mix(t1, SETBACK, half + 0.45), mix(t1, 1.35, half + 0.45), FLOOR);
    }
  }
  if (detail < 1) return;
  // Columns behind the edge.
  const gap = detail > 1 ? 6.5 : 13;
  const every = Math.max(1, Math.round(gap / long)); // short stretches near the top share a column
  if (Math.round(j / s) % every) return;
  const count = Math.max(1, Math.round(long / gap));
  const w = (detail > 1 ? 0.3 : 0.45) / long;
  for (let i = 0; i < count; i += 1) {
    const t = i / count;
    const front = 0.7,
      rear = 1.3;
    const c = tint(CONCRETE, 1.04);
    Q('concrete', mix(t + w, front, 'low'), mix(t - w, front, 'low'), mix(t - w, front, BAND[0]), mix(t + w, front, BAND[0]), c);
    if (detail < 2) continue;
    Q('concrete', mix(t - w, front, 'low'), mix(t - w, rear, 'low'), mix(t - w, rear, BAND[0]), mix(t - w, front, BAND[0]), c);
    Q('concrete', mix(t + w, rear, 'low'), mix(t + w, front, 'low'), mix(t + w, front, BAND[0]), mix(t + w, rear, BAND[0]), c);
    if (detail > 2) Q('concrete', mix(t - w, rear, 'low'), mix(t + w, rear, 'low'), mix(t + w, rear, BAND[0]), mix(t - w, rear, BAND[0]), c);
  }
}

/** The end of a deck: a wall across it at one step, from `r0` to `r1`, down from `y` to `low`. */
function ending(out, k, r0, r1, y, low, color) {
  quad4(out, 'concrete', at(k, r0, low), at(k, r1, low), at(k, r1, y + BAND[1]), at(k, r0, y + BAND[1]), color);
}

/** The dome: facets of aluminium between struts, on a rim that stands on short raking legs. */
function dome(out, detail) {
  const sphere = (RADIUS * RADIUS + RISE * RISE) / 2 / RISE;
  const reach = Math.asin(RADIUS / sphere);
  const [rows, sides] = [
    [3, 12],
    [4, 18],
    [8, 36],
    [11, 54],
  ][detail];
  const spot = (i, n) => {
    const p = reach * (1 - i / rows);
    const q = ((n + (i % 2) / 2) / sides) * Math.PI * 2;
    return [HUB[0] + sphere * Math.sin(p) * Math.cos(q), RIM + RISE - sphere * (1 - Math.cos(p)), HUB[1] + sphere * Math.sin(p) * Math.sin(q)];
  };
  const shade = (i, n) => DOME[Math.floor(noise(i * 31 + n * 1.3) * (detail > 1 ? 4 : 2))];
  for (let i = 0; i < rows - 1; i += 1)
    for (let n = 0; n < sides; n += 1) {
      const odd = i % 2;
      tri(out, 'dome', spot(i, n + 1), spot(i, n), spot(i + 1, n + odd), shade(i, n));
      tri(out, 'dome', spot(i + 1, n + odd), spot(i + 1, n + odd + 1), spot(i, n + 1), shade(i, n + 0.5));
    }
  for (let n = 0; n < sides; n += 1) tri(out, 'dome', spot(rows - 1, n + 1), spot(rows - 1, n), [HUB[0], RIM + RISE, HUB[1]], shade(rows, n));
  const round = (r, y, q) => [HUB[0] + r * Math.cos(q), y, HUB[1] + r * Math.sin(q)];
  const ring = [12, 18, 36, 54][detail];
  for (let n = 0; n < ring; n += 1) {
    const [a, b] = [n, n + 1].map((i) => (i / ring) * Math.PI * 2);
    quad4(out, 'glass', round(RADIUS - 2.6, TERRACE - 0.1, b), round(RADIUS - 2.6, TERRACE - 0.1, a), round(RADIUS - 2.6, RIM, a), round(RADIUS - 2.6, RIM, b), GLASS);
    if (detail < 2) continue;
    quad4(out, 'panel', round(RADIUS + 0.5, RIM - 0.4, b), round(RADIUS + 0.5, RIM - 0.4, a), round(RADIUS + 0.5, RIM + 0.15, a), round(RADIUS + 0.5, RIM + 0.15, b), WHITE);
    quad4(out, 'panel', round(RADIUS - 0.2, RIM + 0.15, a), round(RADIUS + 0.5, RIM + 0.15, a), round(RADIUS + 0.5, RIM + 0.15, b), round(RADIUS - 0.2, RIM + 0.15, b), WHITE);
    quad4(out, 'concrete', round(RADIUS + 0.5, RIM - 0.4, a), round(RADIUS - 2.6, RIM - 0.4, a), round(RADIUS - 2.6, RIM - 0.4, b), round(RADIUS + 0.5, RIM - 0.4, b), SOFFIT);
    if (n % (detail > 2 ? 1 : 2)) continue;
    const m = (a + b) / 2,
      w = 0.35 / RADIUS;
    const foot = (q) => round(RADIUS - 0.9, TERRACE, q);
    const head = (q) => round(RADIUS + 0.2, RIM - 0.4, q);
    for (const lean of detail > 2 ? [-1, 1] : [0]) {
      const h = m + lean * 0.042;
      quad4(out, 'panel', foot(m + w), foot(m - w), head(h - w), head(h + w), WHITE);
    }
  }
}

/** The mirrored-glass stairs on the east side of the dome: two drums and a white fin. */
function drums(out, detail) {
  const top = 47.4;
  for (const [turn, away, r] of [
    [0.62, 24, 6.2],
    [0.26, 26.2, 3.6],
  ]) {
    const c = [HUB[0] + away * Math.cos(turn), HUB[1] + away * Math.sin(turn)];
    const n = [6, 8, 16, 24][detail];
    for (let i = 0; i < n; i += 1) {
      const [a, b] = [i, i + 1].map((q) => (q / n) * Math.PI * 2);
      const p = (q, y, grow = 0) => [c[0] + (r + grow) * Math.cos(q), y, c[1] + (r + grow) * Math.sin(q)];
      quad4(out, 'glass', p(b, TERRACE - 0.1), p(a, TERRACE - 0.1), p(a, top), p(b, top), i % 3 ? MIRROR : tint(MIRROR, 1.15));
      tri(out, 'deck', p(a, top), [c[0], top, c[1]], p(b, top), FLOOR);
      if (detail < 2) continue;
      for (const y of detail > 2 ? [TERRACE + 3.4, TERRACE + 6.9, top - 0.25] : [top - 0.25]) quad4(out, 'glass', p(b, y - 0.12, 0.05), p(a, y - 0.12, 0.05), p(a, y + 0.12, 0.05), p(b, y + 0.12, 0.05), FRAME);
      if (detail > 2) quad4(out, 'glass', p(a + 0.016, TERRACE, 0.05), p(a - 0.016, TERRACE, 0.05), p(a - 0.016, top, 0.05), p(a + 0.016, top, 0.05), FRAME);
    }
  }
  if (detail > 0) abox(out, 'panel', [HUB[0] + 27.4, TERRACE - 0.1, HUB[1] + 0.4], [HUB[0] + 29, top + 0.6, HUB[1] + 3.2], WHITE);
}

function build(out, detail) {
  const s = [4, 2, 1, 0.5][detail];
  for (let k = 0; k < TURN; k += s) {
    const decks = crossing(k, s);
    for (const [i, deck] of decks.entries()) stretch(out, detail, deck, s, decks[i - 1], decks[i + 1]);
  }
  // The top terrace.
  const ring = range(TURN / s).map((i) => at(i * s, T.r(i * s) - 0.1, TERRACE));
  for (const [i, p] of ring.entries()) tri(out, 'deck', p, [C[0], TERRACE, C[1]], ring[(i + 1) % ring.length], FLOOR);
  if (detail > 0) {
    // Where the ramps begin and end.
    ending(out, B.first, T.r(B.first) - SETBACK, B.r(B.first), B.y(B.first), heightA(B.first + TURN) - 0.4, CONCRETE);
    ending(out, A.last, B.r(A.last - TURN) - SETBACK, A.r(A.last), A.y(A.last), A.y(A.last) - 4, CONCRETE);
    ending(out, G.first, A.r(G.first) - 1, G.r(G.first), G.y(G.first), G.y(G.first) - 6, CONCRETE);
    ending(out, G.last, A.r(G.last) - 1, G.r(G.last), G.y(G.last), G.y(G.last) - 4, CONCRETE);
  }
  dome(out, detail);
  drums(out, detail);
  if (detail > 1) lathe(out, 'panel', [24, 10.5], [[TERRACE, 0.16, 0.16], [53, 0.07, 0.07]], 5, STEEL, { capTop: true });
}
const skyline = (out) => build(out, 0);
const OVER = [],
  GROUND = ['deck'];

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles, ground: GROUND }), { over: OVER });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

