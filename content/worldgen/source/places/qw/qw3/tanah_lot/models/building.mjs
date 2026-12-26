/**
 * Tanah Lot, Bali: the sea temple on its rock. The recipe builds the whole islet from the sea up, since the
 * World has only a smooth mound there: a wave-cut shelf, the lower platform on the west and south, the
 * upper rock hollowed by caves on the landward side, all in ragged beds, and on top the two merus, the
 * open pavilions and shrines under black palm thatch among the trees and creepers. A lone boat-shaped rock
 * stands off to the north-west.
 *
 * Frame (footprint.json): heading 0, +X east, +Z south, Y = 0 the sea. Outline from the mapped coast,
 * heights and the places of the roofs from photographs taken from three sides.
 * Levels: 0 skyline (a short function of its own), 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { around, box, flat, flight, frame, hipped, lathe, patch, pick, post, quad, rgb, side, slab, tri } from './wa.mjs';

export const surfaces = {
  rock: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.97 },
  thatch: { slot: 'roof', graph: 'thatch', roughness: 0.98 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
  leaf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.98 },
};

const BEDS = [rgb('91887a'), rgb('776e5e'), rgb('a0968a'), rgb('847b6d'), rgb('958772'), rgb('6d655b')],
  WET = rgb('6b5a49'),
  TAN = rgb('a38a6b'),
  TOP = rgb('a89e8e'),
  CAVE = rgb('342f29'),
  STONE = rgb('7b766c'),
  DARK = rgb('55524d'),
  THATCH = rgb('7d7163'),
  IJUK = rgb('4d4640'),
  WOOD = rgb('5a4431'),
  YELLOW = rgb('d9a92e'),
  WHITE = rgb('ece7da'),
  LEAVES = [rgb('466428'), rgb('557433'), rgb('3a5524'), rgb('637f3c'), rgb('4d6b33')],
  DRY = rgb('7d6f45'),
  PINK = rgb('b8477c');

const G = frame(0, 0, 0);
/** The same uneven number every time for the same place. */
const chance = (i, k = 0, s = 0) => ((Math.imul(i + 11, 73856093) ^ Math.imul(k + 5, 19349663) ^ Math.imul(s + 3, 83492791)) >>> 7) % 1000 / 1000;

/** n points along a closed ring, evenly spaced, with the way out at each. */
function resample(ring, n) {
  const L = ring.map((p, i) => Math.hypot(ring[(i + 1) % ring.length][0] - p[0], ring[(i + 1) % ring.length][1] - p[1])),
    total = L.reduce((a, b) => a + b, 0),
    at = (d) => {
      let i = 0;
      while (d > L[i] && i < L.length - 1) d -= L[i++];
      const a = ring[i], b = ring[(i + 1) % ring.length], t = d / L[i];
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    };
  const pts = Array.from({ length: n }, (_, i) => at((total * i) / n));
  return pts.map((p, i) => {
    const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return { p, n: [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], u: i / n };
  });
}
/** A warped four-sided piece as two triangles, each with a face of its own. */
const facet = (out, a, b, c, d, color) => {
  tri(out, 'rock', a, b, c, color);
  tri(out, 'rock', a, c, d, color);
};
/**
 * A mass of rock in ragged beds: at every height of `beds` the ring stands out by its own amount, with a
 * ledge between one bed and the next. `out` may also be a function of the place along the ring.
 */
function beds(out, ring, n, list, seed, { rough = 0.35, cap = TOP, ledges = true, colors = BEDS } = {}) {
  const R = resample(ring, n),
    row = (k, y, o) => R.map((r, i) => {
      const d = (typeof o === 'function' ? o(r.u, r.p) : o) + (chance(i, k, seed) - 0.5) * 2 * rough;
      return [r.p[0] + r.n[0] * d, y + (chance(i, k + 40, seed) - 0.5) * rough * 0.5, r.p[1] + r.n[1] * d];
    });
  let last = null;
  list.forEach(([y0, y1, o, color], k) => {
    const c = color ?? colors[(k + seed) % colors.length];
    const lo = last && !ledges ? last : row(k, y0, o),
      hi = row(ledges ? k : k + 1, y1, ledges ? o : (list[k + 1]?.[2] ?? o));
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      facet(out, lo[i], lo[j], hi[j], hi[i], c);
      // The step from the bed below to this one.
      if (last && ledges) facet(out, last[i], last[j], lo[j], lo[i], c);
    }
    last = hi;
  });
  if (!cap) return last;
  const m = [0, 1, 2].map((a) => last.reduce((s, p) => s + p[a], 0) / n);
  for (let i = 0; i < n; i++) tri(out, 'rock', last[i], last[(i + 1) % n], m, cap);
  return last;
}

const SHORE = [[-19.7, -7.4], [-17.1, -0.6], [-12.2, 6.6], [-7.8, 15.5], [-1.9, 22.1], [7.5, 20.5], [16.3, 16.2], [22.9, 10.3], [22.6, 2.7], [20.9, -7.2], [16, -12.4], [4.7, -14.5], [-5.1, -17.7], [-12, -17.8], [-17.3, -12.9]],
  PLATFORM = [[-17.8, -7.2], [-15.8, -0.8], [-11, 6], [-6.7, 14.6], [-1.4, 20.4], [7, 18.8], [13.8, 15], [11, 6], [3, -3], [-4, -11.4], [-9.4, -14.6], [-15.4, -12.2]],
  UPPER = [[-12.2, -7], [-11.6, -1.2], [-8.6, 4.2], [-3.4, 9.2], [2.6, 13], [9.4, 14.6], [16, 11.6], [20, 6.4], [19.8, -1], [17.6, -7.4], [12, -11.2], [4.4, -12.8], [-3.6, -14], [-9, -12.4]],
  LONE = [[-46.6, -23.4], [-43, -18.4], [-36, -14.6], [-29.4, -14.2], [-27.4, -18.6], [-31.6, -23.4], [-38.4, -26.6], [-44, -26.6]];
const COURT = 9;
/** How far a place lies towards the landward, hollowed side: 0 on the platform's side, 1 to the north-east. */
const landward = ([x, z]) => Math.max(0, Math.min(1, (x * 0.62 - z * 0.78 + 1) / 7));

function rocks(out, detail) {
  const n = pick(detail, 9, 16, 30, 54),
    fine = detail === 3,
    rough = pick(detail, 0, 0.2, 0.35, 0.42);
  // The wave-cut shelf.
  beds(out, SHORE, n, fine ? [[-4, -0.5, 1.1, WET], [-0.5, 0.35, 1.4, WET], [0.35, 0.95, 0.5, TAN]] : [[-4, 0.2, 1.1, WET], [0.2, 0.95, 0.6, TAN]], 1, { rough });
  // The lower platform.
  beds(out, PLATFORM, n, pick(detail,
    [[0, 4.9, 0]],
    [[0.4, 3, -0.3], [3, 4.9, 0.3]],
    [[0.4, 1.7, -0.2, TAN], [1.7, 3.3, 0.35], [3.3, 4.2, -0.35], [4.2, 4.9, 0.3]],
    [[0.4, 1.2, 0.3, TAN], [1.2, 1.9, -0.35, TAN], [1.9, 2.5, 0.4], [2.5, 3.1, 0], [3.1, 3.6, 0.45], [3.6, 4.2, -0.45], [4.2, 4.9, 0.25]]), 2, { rough });
  // The upper rock: beds that hang over the caves on the landward side.
  const hollow = (deep, plain) => (_, p) => plain - (deep + plain) * landward(p);
  beds(out, UPPER, n, pick(detail,
    [[0.5, 4.4, hollow(2.6, 0), CAVE], [4.4, COURT, 0]],
    [[0.5, 4.4, hollow(2.6, 0), CAVE], [4.4, 6.8, 0.3], [6.8, COURT, -0.4]],
    [[0.5, 4.2, hollow(3, 0), CAVE], [4.2, 5.4, 0.3], [5.4, 6.6, 0.6], [6.6, 7.8, -0.1], [7.8, COURT, -0.6]],
    [[0.5, 2.2, hollow(2.7, 0), CAVE], [2.2, 4, hollow(3.3, 0.3), CAVE], [4, 4.7, hollow(0.4, 0.2)], [4.7, 5.4, 0.55], [5.4, 6, 0.15], [6, 6.7, 0.7], [6.7, 7.3, 0], [7.3, 8, 0.3], [8, 8.5, -0.6], [8.5, COURT, -0.35]]), 3, { rough });
  // Columns the sea has left between the caves.
  if (detail > 1) resample(UPPER, pick(detail, 0, 0, 13, 17)).forEach(({ p, n: o }, i) => {
    if (landward(p) < 0.75) return;
    const x = p[0] - o[0] * (0.7 + chance(i, 1)), z = p[1] - o[1] * (0.7 + chance(i, 1)), r = 0.6 + chance(i, 2) * 0.75, c = BEDS[i % BEDS.length];
    lathe(out, 'rock', [x, z], fine ? [[0.6, r * 1.5, r * 1.4], [1.4, r * 1.05, r], [2.2, r * 1.15, r * 1.1], [3, r * 0.85, r * 0.9], [3.7, r * 1.15, r * 1.2], [4.8, r * 1.8, r * 1.7]] : [[0.6, r * 1.4, r * 1.4], [2.6, r, r], [4.8, r * 1.7, r * 1.7]], fine ? 7 : 5, c, { capTop: false, rotation: i });
  });
  // The rock off to the north-west, wider above than at the water.
  beds(out, LONE, Math.round(n * 0.6), pick(detail,
    [[-3, 3.8, 0]],
    [[-3, 2, -1.2, WET], [2, 3.8, 0.3]],
    [[-3, 0.8, -1.6, WET], [0.8, 2.2, -0.5], [2.2, 3.1, 0.2], [3.1, 3.9, 0.5]],
    [[-3, 0.5, -1.8, WET], [0.5, 1.3, -1, TAN], [1.3, 1.9, -0.2], [1.9, 2.4, -0.6], [2.4, 3, 0.4], [3, 3.4, 0], [3.4, 3.9, 0.6]]), 5, { rough: rough * 0.8 });
  // Boulders and low ledges in the surf.
  if (detail) for (const [x, z, r, h, i] of [[-24.5, -3, 3.2, 1, 1], [-21.6, 7.4, 2.6, 0.9, 2], [-13.6, 17, 2.4, 1.1, 3], [-24, -14.6, 2.2, 0.9, 4], [12.4, 23.4, 3.4, 1.5, 5], [20.4, 18.6, 1.9, 0.9, 6]].slice(0, pick(detail, 0, 3, 6, 6)))
    beds(out, [[-1, 0.2], [-0.5, 0.8], [0.4, 0.75], [1.1, 0.1], [0.6, -0.7], [-0.4, -0.75]].map(([a, b]) => [x + r * a, z + r * b]), fine ? 11 : 6, fine ? [[-3, 0.1, 0.4, WET], [0.1, h * 0.6, 0.1, WET], [h * 0.6, h, -0.3]] : [[-3, 0.1, 0.4, WET], [0.1, h, -0.2]], i + 6, { rough: r * 0.09 });
}

/** Leaves in heaps: a lumpy ball, and on closer levels smaller ones all over it. */
function clump(out, x, y, z, r, h, detail, seed, { color = LEAVES[seed % LEAVES.length], plain = false } = {}) {
  const ball = (cx, cy, cz, R, H, sides, rows, s, c) => {
    const at = (j, i) => {
      const a = (Math.PI * j) / rows, b = (2 * Math.PI * (i % sides)) / sides + s,
        k = j === 0 || j === rows ? 1 : 0.72 + 0.56 * chance(i % sides, j, Math.floor(s));
      return [cx + Math.sin(a) * Math.cos(b) * R * k, cy - Math.cos(a) * H * k, cz + Math.sin(a) * Math.sin(b) * R * k];
    };
    for (let j = 0; j < rows; j++) for (let i = 0; i < sides; i++) {
      const a = at(j, i), b = at(j, i + 1), d = at(j + 1, i + 1), e = at(j + 1, i);
      if (j) tri(out, 'leaf', a, d, b, c);
      if (j + 1 < rows) tri(out, 'leaf', a, e, d, c);
    }
  };
  ball(x, y, z, r, h, pick(detail, 5, 6, 7, 8), pick(detail, 2, 3, 4, 4), seed, color);
  if (!detail || plain) return;
  const n = pick(detail, 0, 3, 8, 34);
  for (let i = 0; i < n; i++) {
    const a = 2.399963 * i + seed, v = 0.95 - (1.35 * (i + 0.5)) / n, w = Math.sqrt(1 - v * v),
      pink = detail === 3 && i % 9 === 4 && seed % 3 === 0,
      k = (detail === 3 ? 0.2 : 0.42) + (pink ? 0 : 0.17) * chance(i, seed),
      d = 0.84 + 0.2 * chance(i, seed, 4);
    ball(x + Math.cos(a) * w * r * d, y + v * h * d, z + Math.sin(a) * w * r * d, r * k, h * k * 0.95, 5, 3, i + seed, pink ? PINK : i % 8 === 5 && seed % 2 ? DRY : LEAVES[(i * 3 + seed) % LEAVES.length]);
  }
}
/** The trees on the landward side and the creepers hanging down the seaward face. */
const TREES = [[15.4, 12, -4.6, 4.2, 3.2], [16.2, 11.4, 2.6, 4, 3], [10.6, 12.3, -8, 4, 3.1], [12.6, 11.3, 8.6, 3.7, 2.8], [4.8, 11, -11, 3.3, 2.6], [18.6, 8.6, -2, 2.8, 2.9], [16.2, 8.2, -7.8, 2.8, 3], [17.8, 8.2, 6.2, 2.7, 2.6], [-1, 9.4, -12.2, 2.4, 2], [9.4, 8, -11.4, 2.6, 2.8]],
  CREEPERS = [[-5.4, 8.6, -12, 1.9, 1.6], [-8.4, 8.4, -9.4, 1.8, 1.6], [2, 7.8, -13, 2, 2.2], [-3.2, 7.3, -13.8, 1.7, 1.8], [12.8, 7, -11, 2, 2.4], [18.8, 6.4, 2, 1.8, 2.4], [6.6, 9.2, 13.6, 2, 1.5], [13.4, 8.3, 12.6, 2.2, 2.1], [-10.6, 7.4, -6.6, 1.4, 1.5], [6.6, 6.7, -12.8, 1.6, 2]];
function greenery(out, detail) {
  const t = detail === 1 ? TREES.slice(0, 7) : TREES;
  t.forEach(([x, y, z, r, h], i) => clump(out, x, y, z, r, h, detail, i));
  if (detail > 1) CREEPERS.slice(0, detail === 3 ? 10 : 7).forEach(([x, y, z, r, h], i) => clump(out, x, y, z, r, h, detail, i + 20));
  if (detail === 3) for (const [x, z, y, X, Z] of [[13.4, -2.6, 11.4, 14.6, -4], [14.6, 3.6, 11, 15.6, 3], [9.4, -6.4, 11.4, 10.2, -7.6]]) {
    const w = 0.22;
    for (const [a, b] of [[[x - w, z + w], [x + w, z + w]], [[x + w, z + w], [x + w, z - w]], [[x + w, z - w], [x - w, z - w]], [[x - w, z - w], [x - w, z + w]]]) patch(out, 'paint', G, [a[0], COURT - 0.3, a[1]], [b[0], COURT - 0.3, b[1]], [b[0] + X - x, y, b[1] + Z - z], [a[0] + X - x, y, a[1] + Z - z], WOOD);
  }
}

// Seen from the north-west: the ridges run south-west to north-east.
const FACE = [-0.785, -0.62];
const straw = (wall, color, more) => ({ color, edge: rgb(color === IJUK ? '2f2a26' : '55483a'), under: ['paint', WOOD, WOOD], wall, thick: 0.34, hips: false, cols: 1, ...more });

/** An open pavilion: posts on a stone floor under a thick straw roof. */
function pavilion(out, x, z, X, Z, detail, { floor = 0.6, eave = 2.4, rise = 2.5, over = 1.2, ridge = 0.35, color = THATCH, closed = false } = {}) {
  const f = frame(x, z, COURT, FACE),
    n = pick(detail, 0, 4, 4, 6);
  box(out, 'rock', f, [-X - 0.3, -0.6, -Z - 0.3], [X + 0.3, floor, Z + 0.3], STONE);
  if (detail === 3) box(out, 'rock', f, [-X - 0.55, -0.6, -Z - 0.55], [X + 0.55, floor * 0.45, Z + 0.55], DARK);
  if (closed) box(out, 'paint', f, [-X + 0.4, floor - 0.1, -Z + 0.4], [X - 0.4, eave - 0.1, Z - 0.4], rgb('7c4a2e'), { top: false });
  if (detail > 1) {
    const cols = X > 2.2 ? [-1, 0, 1] : [-1, 1];
    for (const a of cols) for (const b of [-1, 1]) {
      post(out, 'paint', f, a * X, b * Z, floor - 0.1, eave, 0.13, n, WOOD);
      if (detail === 3) box(out, 'rock', f, [a * X - 0.24, floor - 0.1, b * Z - 0.24], [a * X + 0.24, floor + 0.32, b * Z + 0.24], DARK);
    }
    for (const s of around(f, X, Z)) slab(out, 'paint', s, -0.12, s.length + 0.12, eave - 0.3, eave - 0.05, -0.1, 0.1, WOOD, { top: false });
  }
  const o = { hx: X + over, hz: Z + over, tx: Math.max(0.25, X + over - (Z + over) * (1 - ridge * 0.2)), tz: 0.22, yE: eave, yT: eave + rise, sag: 0.12, lift: 0 };
  hipped(out, 'thatch', f, o, detail, straw([X - 0.1, Z - 0.1, 0.3], color, { rows: pick(detail, 1, 1, 2, 3) }));
  // The ridge, bound down with a darker roll, and its two terracotta ends.
  if (detail > 1) {
    box(out, 'thatch', f, [-o.tx - 0.1, o.yT - 0.25, -0.32], [o.tx + 0.1, o.yT + 0.22, 0.32], IJUK);
    if (detail === 3) for (const s of o.tx > 0.6 ? [-1, 1] : [0]) lathe(out, 'paint', f.xz(s * (o.tx + 0.02), 0), [[COURT + o.yT + 0.1, 0.17, 0.17], [COURT + o.yT + 0.42, 0.24, 0.24], [COURT + o.yT + 0.78, 0, 0]], 5, rgb('a75a38'));
  } else patch(out, 'thatch', f, [-o.tx, o.yT, 0.22], [o.tx, o.yT, 0.22], [o.tx, o.yT, -0.22], [-o.tx, o.yT, -0.22], color);
}

/** A meru: a small shrine under a stack of steep black roofs. */
function meru(out, x, z, tiers, r, detail) {
  const f = frame(x, z, COURT, FACE);
  box(out, 'rock', f, [-r * 0.95, -0.6, -r * 0.95], [r * 0.95, 0.7, r * 0.95], STONE);
  if (detail > 1) box(out, 'rock', f, [-r * 0.72, 0.5, -r * 0.72], [r * 0.72, 1.15, r * 0.72], DARK);
  box(out, 'paint', f, [-r * 0.52, 0.5, -r * 0.52], [r * 0.52, 2.5, r * 0.52], rgb('7a4527'), { top: false });
  if (detail === 3) for (const s of around(f, r * 0.52, r * 0.52)) {
    flat(out, 'paint', s, r * 0.12, r * 0.92, 1.4, 2.1, 0.06, YELLOW);
    flat(out, 'paint', s, r * 0.36, r * 0.68, 1.2, 2.2, 0.12, rgb('33261d'));
  }
  if (detail > 1) for (const a of [-1, 1]) for (const b of [-1, 1]) post(out, 'paint', f, a * r * 0.74, b * r * 0.74, 1, 2.5, 0.1, 4, WOOD);
  let y = 2.3;
  for (let i = 0; i < tiers; i++) {
    const h = r * (1.2 - 0.155 * i),
      last = i === tiers - 1,
      up = last ? 1.7 : 1.05,
      top = last ? 0.12 : h * 0.42;
    hipped(out, 'thatch', f, { hx: h, hz: h, tx: top, tz: top, yE: y, yT: y + up, sag: 0.16, lift: 0 }, detail, straw([Math.min(h - 0.3, r * 0.5 * (1 - 0.1 * i)), Math.min(h - 0.3, r * 0.5 * (1 - 0.1 * i)), 0.24], IJUK, { thick: 0.3, rows: pick(detail, 1, 1, 1, 2) }));
    if (!last) box(out, 'paint', f, [-top - 0.02, y + up - 0.35, -top - 0.02], [top + 0.02, y + up + 0.3, top + 0.02], WOOD, { top: false });
    y += up + (last ? 0 : 0.22);
  }
  if (detail > 1) lathe(out, 'paint', f.xz(0, 0), [[COURT + y - 0.15, 0.16, 0.16], [COURT + y + 0.25, 0.26, 0.26], [COURT + y + 0.8, 0, 0]], 5, DARK);
}

/** A small offering shrine of stone under a tuft of thatch. */
function shrine(out, x, z, h, detail, thatched = true) {
  const f = frame(x, z, COURT, FACE);
  box(out, 'rock', f, [-0.55, -0.5, -0.55], [0.55, h * 0.3, 0.55], STONE);
  box(out, 'rock', f, [-0.3, h * 0.25, -0.3], [0.3, h * 0.6, 0.3], DARK);
  if (detail === 3) box(out, 'paint', f, [-0.36, h * 0.38, -0.36], [0.36, h * 0.5, 0.36], YELLOW, { bottom: true });
  box(out, 'rock', f, [-0.48, h * 0.58, -0.48], [0.48, h * 0.66, 0.48], STONE, { bottom: true });
  if (thatched) hipped(out, 'thatch', f, { hx: 0.85, hz: 0.85, tx: 0.1, tz: 0.1, yE: h * 0.72, yT: h, sag: 0, lift: 0 }, Math.min(detail, 2), straw([0.36, 0.36, 0.12], IJUK, { thick: 0.18, rows: 1 }));
  else lathe(out, 'rock', f.xz(0, 0), [[COURT + h * 0.64, 0.36, 0.36], [COURT + h * 0.8, 0.44, 0.44], [COURT + h, 0.1, 0.1]], 4, DARK, { rotation: Math.PI / 4 });
}
/** Ceremonial umbrella. */
function umbrella(out, x, z, color, detail) {
  if (detail < 3) return;
  lathe(out, 'paint', [x, z], [[COURT - 0.2, 0.07, 0.07], [COURT + 2.5, 0.07, 0.07]], 4, WOOD, { capTop: false });
  lathe(out, 'paint', [x, z], [[COURT + 2.05, 0.62, 0.62], [COURT + 2.35, 0.6, 0.6], [COURT + 2.7, 0, 0]], 8, color, { capBottom: true });
}

function temple(out, detail) {
  meru(out, 8.7, -1.2, 5, 2.1, detail);
  meru(out, 3.9, -6.1, 3, 1.5, detail);
  pavilion(out, -5.3, -1.6, 2.9, 2, detail, { floor: 0.7, eave: 2.7, rise: 2.6, over: 1.35 });
  pavilion(out, 1.6, 2.6, 1.7, 1.5, detail, { eave: 2.4, rise: 2.3, over: 1.1, closed: true });
  if (detail > 1) {
    pavilion(out, 5.4, 6.4, 1.6, 1.2, detail, { eave: 2.2, rise: 1.8, over: 0.9 });
    pavilion(out, 5.2, 0.4, 1.05, 1.05, detail, { eave: 2.2, rise: 1.9, over: 0.85 });
    for (const [x, z, h, t] of [[-0.6, -7.8, 2.6, true], [1, -9.6, 2.2, false], [11.6, 2.6, 2.5, true], [9.6, 6.4, 2.3, true], [-1.6, 6.2, 2, false], [-3.6, -8.6, 1.9, false]]) shrine(out, x, z, h, detail, t);
  }
  umbrella(out, -1.2, -5.6, WHITE, detail);
  umbrella(out, 1.4, -4.6, YELLOW, detail);
  umbrella(out, 6.6, 3, WHITE, detail);
  umbrella(out, -0.8, 0.4, WHITE, detail);
  if (!detail) return;
  // The low wall round the court, open where the stair comes up.
  const wall = [[-2, -12.2], [-7.4, -10.8], [-10.2, -6.4], [-9.6, -1.4]],
    south = [[-7, 3.6], [-2.4, 7.8], [3, 11.4], [9, 12.8]];
  for (const line of [wall, south]) for (let i = 0; i + 1 < line.length; i++) {
    const s = side(frame(0, 0, COURT), line[i], line[i + 1]);
    slab(out, 'rock', s, 0, s.length, -0.8, 0.8, -0.18, 0.18, STONE, { bottom: false });
    if (detail > 1) box(out, 'rock', frame(line[i][0], line[i][1], COURT), [-0.32, -0.8, -0.32], [0.32, 1.35, 0.32], DARK);
    if (detail === 3) lathe(out, 'rock', line[i], [[COURT + 1.3, 0.38, 0.38], [COURT + 1.6, 0.28, 0.28], [COURT + 2, 0, 0]], 4, STONE, { rotation: Math.PI / 4 });
  }
}

/** The stair from the platform to the court, the ledge on its columns, the seaward stair with its wall. */
function stairs(out, detail) {
  const down = [-0.707, 0.707],
    f = frame(-9.9, -3.9, 0, down);
  flight(out, 'rock', f, 1.1, -0.6, COURT, 5.2, 4.9, 16, detail, TOP, { side: STONE, wall: 0.4, base: 1.4 });
  const l = frame(-9.6, 2.4, 0, down);
  box(out, 'rock', l, [-2.4, 8.2, -3.4], [1.6, COURT, 1.8], STONE, { bottom: true });
  if (detail === 3) box(out, 'rock', l, [-2, 7.6, -3], [1.2, 8.25, 1.3], BEDS[1], { bottom: true });
  if (detail > 1) for (const [a, b] of [[-1.6, 1], [0.8, 1.1], [-1.5, -1.4], [0.7, -1.2]]) lathe(out, 'rock', l.xz(a, b), [[4.6, 0.62, 0.62], [5.6, 0.42, 0.42], [7, 0.46, 0.46], [8.3, 0.75, 0.75]], detail === 3 ? 7 : 5, BEDS[3], { capTop: false });
  // Up from the beach along the south-east side, between walls shaped like serpents.
  const s = frame(6.4, 18.9, 0, [0.9, -0.3]);
  flight(out, 'rock', s, 1, -0.4, 4.95, 11.4, 0.9, 14, detail, TOP, { side: STONE, wall: 0.55, base: 1.6 });
  if (detail < 2) return;
  const e = [[4.4, 20.4], [-1.6, 19.6], [-6, 13.8]];
  for (let i = 0; i + 1 < e.length; i++) {
    const w = side(G, e[i], e[i + 1]);
    slab(out, 'rock', w, 0, w.length, 4.4, 5.7, -0.25, 0.25, STONE, { bottom: false });
  }
  for (const [x, z] of [...e, [-14.6, -8.8], [-13.2, 0.6]]) {
    box(out, 'rock', frame(x, z, 0), [-0.45, 4.4, -0.45], [0.45, 6.2, 0.45], DARK);
    if (detail === 3) lathe(out, 'rock', [x, z], [[6.1, 0.42, 0.42], [6.6, 0.5, 0.5], [7.2, 0.3, 0.3], [7.5, 0, 0]], 6, STONE);
  }
}

function build(out, detail) {
  rocks(out, detail);
  stairs(out, detail);
  temple(out, detail);
  greenery(out, detail);
}
function skyline(out) {
  rocks(out, 0);
  temple(out, 0);
  TREES.slice(0, 7).forEach(([x, y, z, r, h], i) => clump(out, x, y, z, r * 1.15, h * 1.15, 1, i, { plain: true }));
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['rock', 'leaf', 'thatch', 'paint'] });
export const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
