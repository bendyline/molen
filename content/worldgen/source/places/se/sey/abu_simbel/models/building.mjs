/**
 * Abu Simbel: the Great Temple of Ramesses II and the small temple of Hathor and Nefertari, each cut into
 * the face of a hill. The hills are artificial, built when the temples were moved above Lake Nasser in the
 * 1960s, so they belong to the model: sandstone in ledges towards the lake, plain rubble slopes behind.
 *
 * Frame (footprint.json): +Z is the way the Great Temple faces, towards the lake; Y = 0 is the court before
 * both temples, 185 m above the sea. The Great Temple's own frame has its door at a = 0 and its back wall at
 * b = 0; the small temple's has its front line at b = 0 and is turned 41 degrees. One line of stations runs
 * along both hills (`STATIONS`): the foot of the rock, the edge at its top, the foot of the rubble behind.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  rock: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.95 },
  carved: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.9 },
  rubble: { slot: 'roof', graph: 'gravel', roughness: 1 },
  mud: { slot: 'wall', graph: 'earth_adobe', roughness: 0.95 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.9 },
};

// Set against photographs in the World's own sun, which adds a sixth to red and green and nothing to blue.
const ROCKS = ['bda48f', 'b59a85', 'c6ae98', 'a98b73', 'b9a08a', 'b0967f'].map(rgb),
  CUT = rgb('b59579'),
  FIGURE = rgb('ba9b80'),
  PALE = rgb('c4a98d'),
  SHADE = rgb('967860'),
  GLYPH = rgb('86694f'),
  RUBBLE = [rgb('c0aa94'), rgb('c5af99'), rgb('bba58f')],
  SAND = rgb('c0ab98'),
  CLEFT = rgb('8a6f5a'),
  LEAF = rgb('4f5c35'),
  TRUNK = rgb('655342'),
  PATH = rgb('c0aa92'),
  MUD = rgb('8f7257'),
  DARK = rgb('2b211a'),
  DECK = rgb('a68c70');

const pick = (detail, ...values) => values[detail];
const mix = (a, b, t) => a + (b - a) * t;
/** A repeatable number in 0..1 for a pair of whole numbers. */
function hash(i, j = 0) {
  const s = Math.sin(i * 127.1 + j * 311.7 + 74.7) * 43758.5453;
  return s - Math.floor(s);
}
/** Smooth noise in -1..1. */
function noise(x, y) {
  const i = Math.floor(x),
    j = Math.floor(y),
    u = x - i,
    v = y - j,
    a = u * u * (3 - 2 * u),
    b = v * v * (3 - 2 * v);
  return mix(mix(hash(i, j), hash(i + 1, j), a), mix(hash(i, j + 1), hash(i + 1, j + 1), a), b) * 2 - 1;
}

// ---------------------------------------------------------------------------------- frames and faces

/** A place to build: centre (x, z), base height y, and the way its front faces. */
function frame(x, z, y, [fx, fz] = [0, 1]) {
  const l = Math.hypot(fx, fz),
    Z = [fx / l, fz / l],
    X = [Z[1], -Z[0]];
  return { p: (a, h, b) => [x + X[0] * a + Z[0] * b, y + h, z + X[1] * a + Z[1] * b] };
}
const WORLD = frame(0, 0, 0),
  GREAT = frame(-11.9, -41, 0),
  SMALL = frame(98.6, 71.55, 0, [-0.664, 0.748]);

const same = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 0.004;
const cross = (a, b, c) => {
  const u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]],
    l = Math.hypot(...n);
  return l > 1e-7 ? n.map((v) => v / l) : null;
};
/** A quad; two triangles where it is twisted, one where two neighbouring corners meet. */
function patch(out, slot, f, a, b, c, d, color) {
  const p = [a, b, c, d].filter((v, i, l) => !same(v, l[(i + 1) % 4])).map((v) => f.p(...v));
  if (p.length === 3) return cross(...p) ? tri(out, slot, ...p, color) : null;
  if (p.length < 3) return null;
  const dot = (m, n) => (m && n ? m[0] * n[0] + m[1] * n[1] + m[2] * n[2] : -2);
  const one = dot(cross(p[0], p[1], p[2]), cross(p[0], p[2], p[3])),
    two = dot(cross(p[1], p[2], p[3]), cross(p[1], p[3], p[0]));
  if (one > 0.995) return quad4(out, slot, ...p, color);
  const split = one >= two ? [[0, 1, 2], [0, 2, 3]] : [[1, 2, 3], [1, 3, 0]];
  for (const t of split) if (cross(...t.map((i) => p[i]))) tri(out, slot, ...t.map((i) => p[i]), color);
}
function box(out, slot, f, [x0, y0, z0], [x1, y1, z1], color, { bottom = false, top = true, back = true } = {}) {
  patch(out, slot, f, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], color);
  if (back) patch(out, slot, f, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], color);
  patch(out, slot, f, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], color);
  patch(out, slot, f, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], color);
  if (top) patch(out, slot, f, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], color);
  if (bottom) patch(out, slot, f, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], color);
}
const flat = (out, slot, f, a0, a1, y0, y1, b, color) => patch(out, slot, f, [a0, y0, b], [a1, y0, b], [a1, y1, b], [a0, y1, b], color);

/** A body through a row of rings; each ring turns the same way as seen from the last one. */
function skin(out, slot, f, rings, color, { first = false, last = true } = {}) {
  const n = rings[0].length;
  for (let j = 0; j + 1 < rings.length; j++) for (let i = 0; i < n; i++) patch(out, slot, f, rings[j][i], rings[j][(i + 1) % n], rings[j + 1][(i + 1) % n], rings[j + 1][i], color);
  const cap = (r) => { for (let i = 1; i + 1 < n; i++) tri(out, slot, f.p(...r[0]), f.p(...r[i]), f.p(...r[i + 1]), color); };
  if (last) cap(rings.at(-1));
  if (first) cap(rings[0].slice().reverse());
}
const lobe = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), 2 / p);
/** A level ring: centre (a, b) at height y, half sizes ra and rb, squarer as p grows. */
const ring = (n, a, y, b, ra, rb, p = 2.4) =>
  Array.from({ length: n }, (_, i) => { const t = ((i + 0.5) / n) * Math.PI * 2; return [a + ra * lobe(Math.sin(t), p), y, b + rb * lobe(Math.cos(t), p)]; });
/** An upright ring for limbs that run along b, or from one point to another near that way. */
const hoop = (n, a, y, b, ra, ry, p = 2.4) =>
  Array.from({ length: n }, (_, i) => { const t = ((i + 0.5) / n) * Math.PI * 2; return [a + ra * lobe(Math.cos(t), p), y + ry * lobe(Math.sin(t), p), b]; });

// ---------------------------------------------------------------------------------- the two hills

// foot of the rock [x, z] | edge at the top [x, z, y] | foot of the rubble [x, z, ground] | curve of the face
const STATIONS = [
  [[-101, -50], [-102, -54, 1], [-104, -58, 5.9], 1.1],
  [[-86, -37], [-79, -53, 23], [-100, -84, 6.9], 1.1],
  [[-66, -28.5], [-58, -56, 43], [-84, -112, 9.5], 1.15],
  [[-50, -25.5], [-48, -58, 47], [-58, -128, 10], 1.15],
  [[-31.5, -24.5], [-30, -53.5, 47.3], [-36, -134, 9.6], 1.07],
  [[7.7, -24.5], [3, -53, 47.3], [0, -134, 9.4], 1.07],
  [[24, -22], [27, -57.5, 47.2], [36, -128, 10], 1.12],
  [[42, -17], [50, -61.5, 47], [66, -116, 10.7], 1.1],
  [[56, -11], [71, -62.5, 46.2], [94, -100, 11.5], 1.05],
  [[65, 1], [94, -53, 37.5], [122, -86, 10.7], 1],
  [[69, 14], [108, -36, 27.5], [138, -72, 8.9], 1],
  [[71, 25], [111, -16, 18], [146, -50, 5.3], 1],
  [[71, 33], [102, 8, 12.5], [149, -30, 2.9], 1],
  [[71, 41], [85, 29, 13], [151, -10, 1.4], 1.05],
  [[73, 48], [89, 37, 22], [153, 4, 0.8], 1.15],
  [[78.5, 55], [97, 48, 29], [158, 18, 0.4], 1.3],
  [[85.5, 63.3], [101.2, 49.1, 29.3], [166, 32, 0.2], 1.35],
  [[108.3, 83.7], [120.4, 68.1, 29.2], [183, 60, 1.1], 1.35],
  [[117.5, 91], [127.6, 76.6, 28.3], [184, 76, 1.9], 1.25],
  [[126.3, 96.1], [134.8, 85, 15.5], [176, 90, 2], 1.1],
  [[135, 99.5], [139, 95, 1], [152, 98, 1.5], 1],
];
const GREAT_EDGE = 4, // stations either side of the two cut fronts
  SMALL_EDGE = 16;
const GREAT_TOP = 33.6,
  SMALL_TOP = 13;

const lerp = (p, q, t) => p.map((v, i) => mix(v, q[i], t));
/** The way the rock faces at each station, eased between neighbours. */
const OUT = (() => {
  const raw = STATIONS.map(([foot, edge]) => { const d = [foot[0] - edge[0], foot[1] - edge[1]], l = Math.hypot(...d); return d.map((v) => v / l); });
  return raw.map((v, i) => v.map((q, j) => 2 * q + (raw[i - 1] ?? v)[j] + (raw[i + 1] ?? v)[j]));
})();
/** The hill at station s: foot, edge and back, and the point of the face at a height. */
function station(s) {
  const i = Math.min(STATIONS.length - 2, Math.floor(s)),
    t = s - i,
    [A, B] = [STATIONS[i], STATIONS[i + 1]];
  const foot = lerp(A[0], B[0], t),
    edge = lerp(A[1], B[1], t),
    lift = noise(s * 2.6 + 3.3, 8) * (s > 14 ? 0.4 : 1.6) * Math.min(1, edge[2] / 25),
    back = lerp(A[2], B[2], t),
    curve = mix(A[3], B[3], t);
  edge[2] += lift;
  const m = lerp(OUT[i], OUT[i + 1], t),
    l = Math.hypot(...m),
    n = m.map((v) => v / l);
  const face = (y, push = 0) => {
    const q = Math.pow(Math.max(0, Math.min(1, y / edge[2])), curve);
    return [mix(foot[0], edge[0], q) + n[0] * push, y, mix(foot[1], edge[1], q) + n[1] * push];
  };
  return { s, foot, edge, back, n, face };
}
/** Heights of the ledges: beds of uneven thickness, the same all along both hills. */
const BEDS = (() => {
  const y = [0];
  for (let i = 0; y.at(-1) < 47; i++) y.push(y.at(-1) + 0.75 + 1.3 * Math.pow(hash(i, 9), 1.4));
  return y;
})();
const SLICES = [null, [0, 14, 30, 60], BEDS.filter((_, i) => i % 4 === 0).concat(60), BEDS.concat(60)];

/** Smooth ground kept round the doors and tablets beside the temples: [station, half width, height]. */
const TABLETS = [
  [3.8, 1.3, 0.2, 4, 1],
  [3.36, 1.6, 0.8, 4.6, 0],
  [3.0, 0.9, 0.2, 3, 1],
  [2.7, 1.7, 1.2, 4.8, 0],
  [2.36, 0.9, 0.2, 2.8, 1],
  [2.06, 1.5, 0.9, 4.4, 0],
  [1.72, 2.6, 1, 6.6, 0],
  [17.22, 1.4, 0.2, 5, 1],
  [17.95, 1.5, 0.6, 4.8, 0],
];
const CALM = TABLETS.map(([at, w, , top]) => ({ foot: station(at).foot, w, top }));
const calm = (c, y) => {
  let q = 1;
  for (const { foot, w, top } of CALM) q = Math.min(q, Math.max(0, Math.hypot(c.foot[0] - foot[0], c.foot[1] - foot[1]) - w - 2.4) / 1.5 + Math.max(0, y - top - 1.8) / 1.5);
  return Math.min(1, q);
};

/**
 * How far a bed stands out from the even slope, in metres: broad bulges, long shelves that overhang the
 * bed below them, blocks between upright joints, now and then a cleft.
 */
function jut(c, k, y, detail) {
  const u = c.along;
  const n = noise(u / 14, y / 8) * 1.5 + noise(u / 31 + 5, y / 17 + 3) * 1.4;
  if (detail < 3) return (n + noise(u / 6 + 40, y / 3 + 9) * 0.6) * calm(c, y);
  const shelf = 0.95 * noise(u / 9 + k * 17.3, k + 0.5) + 0.35 * noise(u / 3.1 + k * 7.7, k + 30.5),
    block = 1.1 * (hash(Math.floor(u / 7.3 + 0.6 * noise(y / 9, 3)), Math.floor(k / 4) + 53) - 0.5),
    cleft = split(u, k) ? -1.1 : 0;
  const rough = u > 16000 && u < 17000 ? 1.5 : 1; // the short face over the small temple is as broken as the rest
  return (n + rough * (shelf + block) + cleft - 1.7 * crack(u, k)) * calm(c, y);
}
const split = (u, k) => hash(Math.floor(u / 2.3), Math.floor(k / 5) + 77) > 0.962;
/** Long level gaps between two beds, where the rock over them throws a shadow: 0 to 1. */
const crack = (u, k) => (hash(k, 300) > (u > 16000 && u < 17000 ? 0.2 : 0.55) ? Math.max(0, Math.min(1, noise(u / 11 + k * 5.3, k * 2.1) * 4 - 0.6)) : 0);
const tone = (u, y, k, foot = 1) => {
  const t = 0.5 + 0.5 * noise(u / 24 + 9.6, y / 13),
    s = 0.5 + 0.5 * noise(u / 7 + k * 3.1, y / 4 + 11),
    m = 0.95 + 0.1 * hash(k, 31);
  const rock = lerp(lerp(ROCKS[3], ROCKS[2], t), ROCKS[1], 0.3 * s).map((v) => v * m);
  // The foot is dusted with the sand it stands in.
  return lerp(SAND, lerp(rock, CLEFT, 0.4 * crack(u, k) + (split(u, k) ? 0.12 : 0)), Math.min(1, foot));
};

/** The rock face between two stations, from height y0 up to the edge. */
function face(out, detail, s0, s1, y0, sealed = [true, true]) {
  const beds = SLICES[detail],
    long = pick(detail, 0, 13, 5.2, 2);
  // Where the columns stand: uneven steps of ground, with the stations themselves kept.
  const cols = [];
  let along = s0 * 1000;
  for (let i = s0; i < s1; i++) {
    const [a, b] = [station(i), station(i + 0.9999)],
      L = Math.max(Math.hypot(a.foot[0] - b.foot[0], a.foot[1] - b.foot[1]), Math.hypot(a.edge[0] - b.edge[0], a.edge[1] - b.edge[1])),
      n = Math.max(1, Math.round(L / long));
    for (let j = 0; j < n; j++) {
      const t = (j + (j && detail > 1 ? 0.55 * (hash(j, i) - 0.5) : 0)) / n;
      cols.push({ ...station(i + t), along: along + L * t });
    }
    along += L;
  }
  cols.push({ ...station(s1 === STATIONS.length - 1 ? s1 - 0.0001 : s1), along });
  cols.forEach((c, i) => {
    c.still = (i === 0 && sealed[0]) || (i === cols.length - 1 && sealed[1]);
    c.beds = beds.map((y, k) => (k === 0 || y > 50 ? y : y + (c.still || detail < 3 ? 0 : 0.42 * noise(c.along / 8 + k * 2.3, k * 0.9))));
  });
  const push = (c, k, y) => {
    if (c.still) return 0;
    const near = Math.min(1, (c.edge[2] - y) / 2.5, y0 > 0 ? (y - y0) / 1.5 : 1);
    return Math.max(0, near) * jut(c, k, y, detail);
  };
  const done = (c, y) => y >= c.edge[2] - 0.01;
  // Foot and head of bed k in one column. Each bed keeps close to upright; ledges between them make the slope.
  const lo = (c, k) => Math.min(c.edge[2], Math.max(c.beds[k], y0)),
    hi = (c, k) => Math.min(c.edge[2], Math.max(c.beds[k + 1], y0));
  const foot = (c, k) => (done(c, lo(c, k)) ? c.face(c.edge[2]) : c.face(lo(c, k), push(c, k, lo(c, k)))),
    head = (c, k) => {
      if (done(c, hi(c, k))) return c.face(c.edge[2]);
      if (c.still || detail < 3) return c.face(hi(c, k), push(c, detail < 3 ? k + 1 : k, hi(c, k)));
      const p = c.face(mix(lo(c, k), hi(c, k), 1 - 0.75 * calm(c, lo(c, k))), push(c, k, lo(c, k)));
      return [p[0], hi(c, k), p[2]];
    };
  for (let k = 0; k + 1 < beds.length; k++)
    for (let i = 0; i + 1 < cols.length; i++) {
      const [a, b] = [cols[i], cols[i + 1]];
      if (hi(a, k) <= y0 && hi(b, k) <= y0) continue;
      if (done(a, lo(a, k)) && done(b, lo(b, k))) continue;
      const color = tone(a.along, beds[k], k, y0 ? 1 : 0.35 + beds[k] / 5);
      patch(out, 'rock', WORLD, foot(a, k), foot(b, k), head(b, k), head(a, k), color);
      if (detail === 3) patch(out, 'rock', WORLD, head(a, k), head(b, k), foot(b, k + 1), foot(a, k + 1), color);
      if (k === 0 && y0 === 0) {
        const under = (c) => { const p = foot(c, 0); return [p[0], -2.5, p[2]]; };
        patch(out, 'rock', WORLD, under(a), under(b), foot(b, 0), foot(a, 0), color);
      }
    }
}

/** The rubble behind: plain slopes from the edge of the rock down to the desert. */
function backs(out, detail) {
  const rows = pick(detail, 1, 1, 3, 8),
    step = pick(detail, 1, 1, 0.5, 0.2);
  const S = [];
  for (let s = 0; s < STATIONS.length - 1; s += step) S.push(station(s));
  S.push(station(STATIONS.length - 1.0001));
  const at = (c, j, i) => {
    const t = j / rows,
      p = [mix(c.edge[0], c.back[0], t), mix(c.edge[2], c.back[2] - 2.5, t), mix(c.edge[1], c.back[1], t)];
    if (j && j < rows) p[1] += noise(i * step * 1.9, j * 1.3) * 0.7 + (hash(i, j + 40) - 0.5) * 0.35;
    return p;
  };
  for (let i = 0; i + 1 < S.length; i++) for (let j = 0; j < rows; j++) patch(out, 'rubble', WORLD, at(S[i], j, i), at(S[i + 1], j, i + 1), at(S[i + 1], j + 1, i + 1), at(S[i], j + 1, i), lerp(RUBBLE[Math.floor(hash(i, j) * 3)], SAND, rows > 1 ? 0.65 * (j / (rows - 1)) ** 2 : 0.2));
  if (detail < 2) return;
  // The stone kerb along the edge of the rock, and the steps up from the back door.
  const strip = (pts, w, h, color) => {
    for (let i = 0; i + 1 < pts.length; i++) {
      const [a, b] = [pts[i], pts[i + 1]],
        l = Math.hypot(b[0] - a[0], b[2] - a[2]),
        n = [(-(b[2] - a[2]) / l) * w, ((b[0] - a[0]) / l) * w];
      const q = (p, s, y) => [p[0] + n[0] * s, p[1] + y, p[2] + n[1] * s];
      patch(out, 'carved', WORLD, q(a, 1, h), q(b, 1, h), q(b, -1, h), q(a, -1, h), color);
      patch(out, 'carved', WORLD, q(a, 1, -1), q(b, 1, -1), q(b, 1, h), q(a, 1, h), color);
      patch(out, 'carved', WORLD, q(b, -1, -1), q(a, -1, -1), q(a, -1, h), q(b, -1, h), color);
    }
  };
  const slope = (s, t) => { const c = station(s); return [mix(c.edge[0], c.back[0], t), mix(c.edge[2], c.back[2] - 2.5, t), mix(c.edge[1], c.back[1], t)]; };
  strip(Array.from({ length: 5 }, (_, i) => slope(4.95 + 3.1 * (i / 4), 0.8 - 0.78 * (i / 4))), 0.7, 0.75, PATH);
  strip(Array.from({ length: 4 }, (_, i) => slope(18.3 + 0.25 * i, 0.95 - 0.3 * i)), 0.6, 0.75, PATH);
  // The doors behind, through which people walk in under the dome.
  for (const [x, z, y, dir, w, h] of [[-1, -127, 9.4, [0, -1], 2.8, 6.5], [153, 34, 2.5, [0.9, -0.42], 2, 4.5]]) {
    const f = frame(x, z, y, dir);
    for (const s of [-1, 1]) box(out, 'carved', f, [s * w - 0.45, -3, -11], [s * w + 0.45, h, 1.5], DECK);
    box(out, 'carved', f, [-w - 0.45, h - 1, -11], [w + 0.45, h + 0.05, 1.45], DECK, { bottom: true });
    flat(out, 'dark', f, -w + 0.4, w - 0.4, -2, h - 0.95, -0.8, DARK);
  }
}

/** Drift sand and fallen blocks along the foot of the rock, and drift along the foot of the rubble. */
function footing(out, detail) {
  if (detail < 2) return;
  const step = pick(detail, 1, 1, 0.34, 0.13);
  const clear = (c) => CALM.every(({ foot, w }) => Math.hypot(c.foot[0] - foot[0], c.foot[1] - foot[1]) > w + 2) && !inFront(c.s);
  const inFront = (s) => (s > GREAT_EDGE - 0.12 && s < GREAT_EDGE + 1.12) || (s > SMALL_EDGE - 0.12 && s < SMALL_EDGE + 1.12);
  const drift = [];
  for (let s = 0; s < STATIONS.length - 1; s += step) drift.push(station(s));
  drift.push(station(STATIONS.length - 1.0001));
  const row = (c, i) => {
    const h = 0.5 + 0.9 * hash(i, 201),
      w = 3.2 + 3.4 * hash(i, 202),
      p = c.face(h, 1.1);
    return [
      [p[0], h, p[2]],
      [c.foot[0] + c.n[0] * w * 0.5, h * 0.42, c.foot[1] + c.n[1] * w * 0.5],
      [c.foot[0] + c.n[0] * w, -0.35, c.foot[1] + c.n[1] * w],
    ];
  };
  for (let i = 0; i + 1 < drift.length; i++) {
    const [a, b] = [drift[i], drift[i + 1]];
    if (!clear(a) || !clear(b)) continue;
    const [p, q] = [row(a, i), row(b, i + 1)];
    for (let k = 0; k < 2; k++) patch(out, 'rubble', WORLD, p[k + 1], q[k + 1], q[k], p[k], lerp(SAND, RUBBLE[1], 0.35 * hash(i, k + 210)));
  }
  // Blocks that have come off the ledges.
  const count = pick(detail, 0, 0, 34, 150);
  for (let i = 0; i < count; i++) {
    const c = station(hash(i, 220) * (STATIONS.length - 1.001));
    if (!clear(c)) continue;
    const far = 0.6 + 7 * hash(i, 221) ** 2,
      size = (0.35 + 1.25 * Math.pow(hash(i, 222), 3)) * (detail === 2 ? 1.5 : 1);
    const at = [c.foot[0] + c.n[0] * far, c.foot[1] + c.n[1] * far],
      low = -0.3;
    const block = (y, q) =>
      Array.from({ length: 5 }, (_, k) => {
        const t = ((k + 0.5 * hash(i, 230)) / 5) * Math.PI * 2,
          r = size * q * (0.75 + 0.5 * hash(i * 7 + k, 231));
        return [at[0] + Math.sin(t) * r * 1.3, y, at[1] + Math.cos(t) * r];
      });
    skin(out, 'rock', WORLD, [block(low, 1), block(size * 0.75, 0.95), block(size * 1.15, 0.6)], tone(i * 13.7, i * 3, i, 0.8));
  }
}

/** The few trees of the court and the wooden shelter by the small temple. */
function court(out, detail) {
  if (detail < 2) return;
  const sides = pick(detail, 0, 0, 5, 7);
  const limb = (p, q, r) => {
    const d = q.map((v, i) => v - p[i]),
      l = Math.hypot(...d);
    const a = Math.abs(d[1]) > 0.9 * l ? [1, 0, 0] : [0, 1, 0];
    const u = [d[1] * a[2] - d[2] * a[1], d[2] * a[0] - d[0] * a[2], d[0] * a[1] - d[1] * a[0]].map((v, _, m) => v / Math.hypot(...m));
    const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]].map((v) => v / l);
    const turn = (c, rr) => Array.from({ length: 4 }, (_, k) => { const t = (k / 4) * Math.PI * 2; return c.map((v, i) => v + rr * (Math.cos(t) * u[i] + Math.sin(t) * w[i])); });
    skin(out, 'mud', WORLD, [turn(p, r), turn(q, r * 0.7)], TRUNK);
  };
  const crown = (x, y, z, r, h, k) => {
    const level = (yy, q, kk) => Array.from({ length: sides }, (_, i) => { const t = ((i + 0.5 * kk) / sides) * Math.PI * 2, m = r * q * (0.8 + 0.4 * hash(i + k * 11, kk + 240)); return [x + Math.sin(t) * m, yy, z + Math.cos(t) * m]; });
    skin(out, 'rubble', WORLD, [level(y, 0.55, 0), level(y + h * 0.35, 1, 1), level(y + h * 0.8, 0.72, 2), level(y + h, 0.25, 0)], lerp(LEAF, SAND, 0.15 * hash(k, 250)), { first: true });
  };
  // Two umbrella acacias and two palms, where the photographs from the lake show them.
  for (const [x, z, h, r, k] of [[64, 47, 5.2, 3.4, 1], [139, 116, 5.6, 4, 2], [147, 108, 4.6, 3, 3]]) {
    limb([x, -0.5, z], [x + 0.5, h * 0.55, z + 0.3], 0.2);
    limb([x + 0.5, h * 0.55, z + 0.3], [x + r * 0.5, h * 0.8, z - 0.4], 0.12);
    limb([x + 0.5, h * 0.55, z + 0.3], [x - r * 0.4, h * 0.8, z + 0.7], 0.12);
    crown(x + 0.4, h * 0.68, z, r, h * 0.36, k);
  }
  for (const [x, z, h, k] of [[60, 42, 7, 1], [151, 112, 5.4, 2]]) {
    limb([x, -0.5, z], [x + 0.3, h, z], 0.24);
    const n = pick(detail, 0, 0, 7, 12);
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2 + k,
        l = 2.3 + 0.7 * hash(i, 260 + k);
      const e = (q, y, s) => [x + 0.3 + Math.sin(t + s) * l * q, h + y, z + Math.cos(t + s) * l * q];
      const [a, b, c] = [e(0.05, 0.1, 0), e(0.55, 0.65, 0), e(1, -0.5, 0)];
      const side = [Math.cos(t) * 0.34, 0, -Math.sin(t) * 0.34];
      const o = (p, s) => p.map((v, m) => v + side[m] * s);
      patch(out, 'rubble', WORLD, o(a, -0.4), o(a, 0.4), o(b, 1), o(b, -1), LEAF);
      patch(out, 'rubble', WORLD, o(b, -1), o(b, 1), o(c, 0.25), o(c, -0.25), LEAF);
    }
  }
  // The shelter: posts and a flat roof of beams.
  const f = frame(128, 118, 0, [-0.664, 0.748]);
  for (const a of [-5, 0, 5]) for (const b of [-2.2, 2.2]) box(out, 'mud', f, [a - 0.14, -0.6, b - 0.14], [a + 0.14, 2.9, b + 0.14], TRUNK);
  box(out, 'mud', f, [-5.6, 2.85, -2.8], [5.6, 3.1, 2.8], MUD, { bottom: true });
}

// ---------------------------------------------------------------------------------- the Great Temple

/** Lines of the great cut: half width and depth of its back wall at height y. */
const wallA = (y) => 17.6 - 2 * (y / GREAT_TOP),
  wallB = (y) => -4.5 * (y / GREAT_TOP);

/** A band laid on the leaning back wall, between two heights, standing d proud. */
function band(out, slot, f, half, y0, y1, d, color, { a0 = -1, a1 = 1, lean = wallB, returns = true } = {}) {
  const P = (u, y, e) => [half(y) * u, y, lean(y) + e];
  patch(out, slot, f, P(a0, y0, d), P(a1, y0, d), P(a1, y1, d), P(a0, y1, d), color);
  if (!returns) return;
  patch(out, slot, f, P(a0, y1, d), P(a1, y1, d), P(a1, y1, -0.2), P(a0, y1, -0.2), color);
  patch(out, slot, f, P(a0, y0, -0.2), P(a1, y0, -0.2), P(a1, y0, d), P(a0, y0, d), color);
}

function greatFront(out, detail) {
  const f = GREAT;
  // The back wall round the door, and the walls of the cut either side out to the edge of the rock.
  const rows = [0, 1.2, 8.2, 11.6, 20.2, GREAT_TOP];
  const P = (u, y) => [typeof u === 'number' ? u : u.s * wallA(y), y, wallB(y)];
  const L = { s: -1 },
    R = { s: 1 };
  for (let j = 0; j + 1 < rows.length; j++) {
    const [y0, y1] = [rows[j], rows[j + 1]],
      hole = j === 1 ? 1.35 : j === 3 && detail > 1 ? 1.35 : 0;
    if (!hole) patch(out, 'carved', f, P(L, y0), P(R, y0), P(R, y1), P(L, y1), CUT);
    else {
      patch(out, 'carved', f, P(L, y0), P(-hole, y0), P(-hole, y1), P(L, y1), CUT);
      patch(out, 'carved', f, P(hole, y0), P(R, y0), P(R, y1), P(hole, y1), CUT);
      // Door and niche: cheeks, soffit and a dark or shaded back.
      const deep = j === 1 ? 3 : 1.7,
        Q = (u, y) => [u, y, wallB(y) - deep];
      patch(out, 'carved', f, P(-hole, y0), Q(-hole, y0), Q(-hole, y1), P(-hole, y1), SHADE);
      patch(out, 'carved', f, Q(hole, y0), P(hole, y0), P(hole, y1), Q(hole, y1), SHADE);
      patch(out, 'carved', f, Q(-hole, y1), Q(hole, y1), P(hole, y1), P(-hole, y1), SHADE);
      patch(out, 'carved', f, P(-hole, y0), P(hole, y0), Q(hole, y0), Q(-hole, y0), SHADE);
      patch(out, j === 1 ? 'dark' : 'carved', f, Q(-hole, y0), Q(hole, y0), Q(hole, y1), Q(-hole, y1), j === 1 ? DARK : SHADE);
    }
  }
  for (const s of [-1, 1]) {
    const c = station(s < 0 ? GREAT_EDGE : GREAT_EDGE + 1),
      beds = (detail === 3 ? BEDS : SLICES[detail]).filter((y) => y < GREAT_TOP - 0.5).concat(GREAT_TOP);
    const edge = (y) => { const p = c.face(y); return [p[0] + 11.9, y, p[2] + 41]; },
      wall = (y) => [s * wallA(y), y, wallB(y)];
    for (let i = 0; i + 1 < beds.length; i++) {
      const [a, b] = [beds[i], beds[i + 1]];
      if (s < 0) patch(out, 'carved', f, edge(a), wall(a), wall(b), edge(b), SHADE);
      else patch(out, 'carved', f, wall(a), edge(a), edge(b), wall(b), CUT);
    }
    if (detail > 1) {
      // The roll that frames the front.
      const r = 0.35,
        n = pick(detail, 0, 0, 1, 2);
      for (let i = 0; i < n; i++) {
        const [y0, y1] = [mix(1.2, 26.6, i / n), mix(1.2, 26.6, (i + 1) / n)],
          at = (y, da, db) => [s * (wallA(y) - 0.75) + da, y, wallB(y) + db];
        patch(out, 'carved', f, at(y0, -r, 0.45), at(y0, r, 0.45), at(y1, r, 0.45), at(y1, -r, 0.45), PALE);
        patch(out, 'carved', f, at(y0, r, 0.45), at(y0, r, -0.1), at(y1, r, -0.1), at(y1, r, 0.45), PALE);
        patch(out, 'carved', f, at(y0, -r, -0.1), at(y0, -r, 0.45), at(y1, -r, 0.45), at(y1, -r, -0.1), PALE);
      }
    }
  }
  // Top of the cut, under the rock above.
  {
    const [a, b] = [station(GREAT_EDGE), station(GREAT_EDGE + 1)].map((c) => { const p = c.face(GREAT_TOP); return [p[0] + 11.9, GREAT_TOP, p[2] + 41]; });
    const w = [wallA(GREAT_TOP), wallB(GREAT_TOP)];
    patch(out, 'carved', f, [-w[0], GREAT_TOP, w[1]], [w[0], GREAT_TOP, w[1]], b, a, SHADE);
  }
  // Inscription, cornice and the frieze of baboons greeting the sun.
  band(out, 'carved', f, (y) => wallA(y) - 0.4, 24.6, 26.3, 0.18, PALE);
  band(out, 'carved', f, (y) => wallA(y) - 0.2, 26.6, 27.2, 0.5, PALE);
  {
    const half = 15.7,
      lo = [27.2, wallB(27.2) + 0.25],
      hi = [29.4, wallB(29.4) + 1.25];
    patch(out, 'carved', f, [-half, lo[0], lo[1]], [half, lo[0], lo[1]], [half, hi[0], hi[1]], [-half, hi[0], hi[1]], CUT);
    box(out, 'carved', f, [-half, hi[0], wallB(29) - 0.3], [half, 30.4, hi[1] + 0.1], PALE, { bottom: true });
  }
  if (detail > 1) {
    const gap = (i) => i > 13 && i < 17;
    for (let i = 0; i < 24; i++) {
      if (gap(i) || (detail === 2 && i % 2)) continue;
      const a = -14.4 + i * 1.25,
        b = wallB(31) + 0.1;
      if (detail === 2) {
        box(out, 'carved', f, [a - 0.4, 30.3, b], [a + 1.65, 32.6 - 0.4 * hash(i, 3), b + 0.8], FIGURE, { back: false });
        continue;
      }
      const h = 30.35 + 2.2 - (hash(i, 3) > 0.8 ? 0.7 : 0);
      skin(out, 'carved', f, [ring(6, a, 30.35, b + 0.45, 0.42, 0.5), ring(6, a, 31.6, b + 0.45, 0.46, 0.5), ring(6, a, h - 0.35, b + 0.55, 0.3, 0.42), ring(6, a, h, b + 0.45, 0.14, 0.2)], FIGURE);
      for (const s of [-1, 1]) box(out, 'carved', f, [a + s * 0.47 - 0.09, 31.1, b + 0.55], [a + s * 0.47 + 0.09, 32.3, b + 0.85], FIGURE, { back: false });
    }
  }
  if (detail === 3) {
    // Signs along the inscription, each a sunk mark; the kings worshipping either side of the niche.
    for (let i = 0; i < 54; i++) {
      const a = -14.9 + i * 0.555,
        w = 0.1 + 0.13 * hash(i, 1),
        y0 = 24.8 + 0.5 * hash(i, 2),
        y1 = 26.05 - 0.4 * hash(i, 4),
        d = 0.24;
      patch(out, 'carved', f, [a - w, y0, wallB(y0) + d], [a + w, y0, wallB(y0) + d], [a + w, y1, wallB(y1) + d], [a - w, y1, wallB(y1) + d], GLYPH);
    }
    for (const s of [-1, 1]) {
      const pts = [[1.9, 12.2], [2.5, 12.2], [2.6, 14.6], [3.3, 12.2], [3.9, 12.2], [3.2, 15.4], [3.3, 17.2], [2, 18.3], [2, 17.9], [2.75, 16.9], [2.95, 18.1], [3.1, 19.3], [2.6, 19.6], [2.4, 18.3]];
      for (const [i, j, k] of [[0, 1, 2], [2, 3, 5], [3, 4, 5], [2, 5, 6], [2, 6, 9], [9, 6, 10], [7, 8, 9], [10, 11, 12], [10, 12, 13]]) {
        const q = [pts[i], pts[j], pts[k]].map(([a, y]) => [s * a, y, wallB(y) + 0.12]);
        const turn = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]);
        tri(out, 'carved', ...(turn > 0 ? q : [q[0], q[2], q[1]]).map((p) => f.p(...p)), PALE);
      }
    }
  }
  if (detail > 1) {
    // Ra-Horakhty with the disc of the sun, in the niche over the door.
    const n = pick(detail, 0, 0, 6, 10),
      b = wallB(15) - 0.6;
    skin(out, 'carved', f, [ring(n, 0, 11.7, b, 0.62, 0.45), ring(n, 0, 14.4, b, 0.55, 0.42), ring(n, 0, 14.9, b, 0.72, 0.42), ring(n, 0, 16.4, b, 0.92, 0.45), ring(n, 0, 16.7, b, 0.36, 0.36), ring(n, 0, 17.6, b + 0.08, 0.42, 0.55), ring(n, 0, 18, b, 0.3, 0.3)], FIGURE);
    skin(out, 'carved', f, [ring(n, 0, 17.95, b, 0.35, 0.22), ring(n, 0, 18.5, b, 0.85, 0.3), ring(n, 0, 19.2, b, 0.85, 0.3), ring(n, 0, 19.75, b, 0.35, 0.22)], PALE, { first: true });
    for (const s of [-1, 1]) box(out, 'carved', f, [s * 0.95 - 0.16, 13.6, b - 0.2], [s * 0.95 + 0.16, 16.2, b + 0.25], FIGURE);
    // The frame of the door.
    for (const s of [-1, 1]) box(out, 'carved', f, [s * 1.75 - 0.4, 1.1, -0.4], [s * 1.75 + 0.4, 8.2, 0.4], PALE);
    box(out, 'carved', f, [-2.15, 8.15, -0.6], [2.15, 9.4, 0.42], PALE, { bottom: true });
  }
}

/**
 * One of the seated kings, 20 m high on his throne: `kind` 1 whole with the double crown, 3 and 4 with the
 * crown broken lower, 2 fallen from the waist up.
 */
function colossus(out, detail, a, kind) {
  const base = 3.6,
    g = GREAT.p,
    f = { p: (x, y, z) => g(a + x, base + y, z) },
    n = pick(detail, 4, 5, 8, 14),
    C = 'carved';
  // Throne and back pillar.
  box(out, C, f, [-3.1, -0.05, -0.2], [3.1, 5.9, 6.9], CUT);
  if (detail > 1) for (const s of [-1, 1]) flat2(out, f, s, 3.16, 0.7, 5.1, 1, 6.2, PALE);
  // Lower legs, and the feet on the pedestal.
  for (const s of [-1, 1]) {
    const x = s * 1.5;
    if (detail === 1) {
      box(out, C, f, [x - 1.05, 0, 6.8], [x + 1.05, 8.1, 9.1], FIGURE);
      box(out, C, f, [x - 0.9, 0, 9], [x + 0.9, 1.1, 11.2], FIGURE);
      continue;
    }
    skin(out, C, f, [ring(n, x, -0.05, 7.9, 0.95, 1.05, 2.8), ring(n, x, 1.6, 7.9, 0.92, 1.0), ring(n, x, 3.6, 7.8, 1.1, 1.2), ring(n, x, 5.8, 7.9, 1.18, 1.25), ring(n, x, 6.9, 8.1, 1.2, 1.3, 2.8), ring(n, x, 7.9, 7.9, 1.1, 1.2, 3)], FIGURE);
    skin(out, C, f, [hoop(n, x, 0.75, 7.6, 0.85, 0.8, 3), hoop(n, x, 0.62, 9.4, 0.95, 0.66, 3), hoop(n, x, 0.36, 11.1, 0.95, 0.38, 3)], FIGURE);
    // Thighs, square and heavy under the kilt.
    skin(out, C, f, [hoop(n, x, 6.75, 2.6, 1.45, 1.15, 3.4), hoop(n, x, 6.95, 6.2, 1.35, 1.1, 3.2), hoop(n, x, 7.05, 8.95, 1.15, 1, 2.8)], FIGURE);
  }
  if (detail > 1) box(out, C, f, [-0.9, 5.4, 3], [0.9, 7.3, 8.6], CUT);
  else box(out, C, f, [-2.7, 5.8, 1.5], [2.7, 8, 7.4], FIGURE);
  if (kind === 2) {
    // Broken away above the lap: a rough stump climbs the wall where the back pillar stood.
    const r = (y, x, z, w, d) => ring(detail === 1 ? 4 : 9, x, y, z, w, d, 3).map(([p, q, s], i) => [p + (hash(i, y | 0) - 0.5) * 0.7, q + (hash(i, 5 + (y | 0)) - 0.5) * 0.9, s]);
    skin(out, 'rock', f, [r(5.5, 0, 1.8, 2.7, 1.9), r(8.6, 0.5, 1.4, 2.6, 1.8), r(11, 1, 0.8, 2, 1.4), r(13.6, 1.5, 0.3, 1.2, 1)], ROCKS[0]);
    skin(out, 'rock', f, [r(8, -2.2, 0, 1.2, 0.8), r(12, -2.1, -0.3, 1.4, 0.8), r(15.6, -1.5, -0.6, 1.5, 0.8), r(16.8, -0.9, -0.9, 1.1, 0.6)], ROCKS[2]);
    for (const s of [-1, 1]) if (detail > 1) skin(out, C, f, [hoop(n, s * 2.2, 8.1, 5, 0.6, 0.45), hoop(n, s * 1.6, 8.05, 8.4, 0.72, 0.28, 3)], FIGURE, { first: true });
    return;
  }
  box(out, C, f, [-1.7, 5.8, -3], [1.7, 16.2, 1.2], CUT);
  if (detail === 1) {
    skin(out, C, f, [ring(6, 0, 6.8, 2.6, 2, 1.5), ring(6, 0, 10.4, 2.6, 2.8, 1.7), ring(6, 0, 12.4, 2.4, 3.5, 1.5), ring(6, 0, 13, 2.4, 1.4, 1.2)], FIGURE);
    for (const s of [-1, 1]) {
      box(out, C, f, [s * 3.1 - 0.75, 7.6, 1.6], [s * 3.1 + 0.75, 12.2, 3.2], FIGURE);
      patch(out, C, f, [s * 3 - 0.7, 8.6, 3.1], [s * 3 + 0.7, 8.6, 3.1], [s * 1.7 + 0.7, 8.5, 8.6], [s * 1.7 - 0.7, 8.5, 8.6], FIGURE);
    }
  } else {
    // Torso, collar and arms.
    skin(out, C, f, [ring(n, 0, 6.8, 2.7, 1.95, 1.45, 2.8), ring(n, 0, 8.3, 2.7, 1.9, 1.4), ring(n, 0, 10.2, 2.8, 2.55, 1.65, 2.8), ring(n, 0, 11.6, 2.8, 2.95, 1.75, 2.8), ring(n, 0, 12.5, 2.5, 2.9, 1.4, 2.4), ring(n, 0, 13.1, 2.5, 1.5, 1.2), ring(n, 0, 13.6, 2.6, 1.05, 1.05)], FIGURE);
    for (const s of [-1, 1]) {
      skin(out, C, f, [ring(n, s * 3.15, 7.7, 2.7, 0.75, 0.95), ring(n, s * 3.3, 9.2, 2.6, 0.85, 1), ring(n, s * 3.35, 11.2, 2.5, 0.95, 1.1), ring(n, s * 3, 12.3, 2.5, 0.8, 0.95), ring(n, s * 2.5, 12.75, 2.5, 0.5, 0.6)], FIGURE, { first: true });
      skin(out, C, f, [hoop(n, s * 3.15, 8.5, 1.9, 0.72, 0.75), hoop(n, s * 2.8, 8.5, 4.4, 0.66, 0.62), hoop(n, s * 1.95, 8.25, 6.9, 0.55, 0.42), hoop(n, s * 1.65, 8.12, 7.4, 0.78, 0.3, 3), hoop(n, s * 1.6, 8, 9.1, 0.75, 0.2, 3)], FIGURE, { first: true });
    }
  }
  // Head: the striped cloth, the face, the beard, and what is left of the double crown.
  const m = detail === 1 ? 6 : n;
  const w = detail === 1 ? 3 : 5.5;
  skin(out, C, f, [ring(m, 0, 12.2, 2.4, 2.1, 0.95, w), ring(m, 0, 12.7, 2.25, 2.4, 1.15, w), ring(m, 0, 14.4, 2.2, 2.35, 1.25, w), ring(m, 0, 15.6, 2.25, 2.05, 1.35, w - 1), ring(m, 0, 16.5, 2.4, 1.75, 1.55, 3), ring(m, 0, 17, 2.4, 1.45, 1.45)], CUT, { first: true });
  if (detail === 1) box(out, C, f, [-1.15, 13, 2.4], [1.15, 16.5, 4], FIGURE, { bottom: true });
  else {
    skin(out, C, f, [ring(n, 0, 13, 3.3, 0.55, 0.65), ring(n, 0, 13.45, 3.05, 1, 1.05, 2.6), ring(n, 0, 14.6, 2.95, 1.25, 1.2, 2.6), ring(n, 0, 15.7, 2.9, 1.3, 1.22, 2.6), ring(n, 0, 16.35, 2.8, 1.36, 1.3, 2.6), ring(n, 0, 16.75, 2.8, 1.5, 1.4, 2.6)], FIGURE, { first: true });
    // Lappets and the band over the brow.
    for (const s of [-1, 1]) box(out, C, f, [s * 1.45 - 0.45, 10.9, 3.6], [s * 1.45 + 0.45, 13.4, 4.45], CUT, { bottom: true });
    skin(out, C, f, [ring(n, 0, 16.2, 2.75, 1.48, 1.45, 2.6), ring(n, 0, 16.6, 2.75, 1.55, 1.52, 2.6)], PALE, { first: true });
  }
  if (kind !== 4) box(out, C, f, [-0.42, 11.3, 3.6], [0.42, 13.4, 4.5 - (detail === 1 ? 0.3 : 0)], PALE, { bottom: true });
  if (detail === 3) {
    // Nose, mouth, eyes and ears; the cobra; stripes of the cloth; the pleated kilt.
    const F = (x, y, z) => f.p(x, y, z);
    tri(out, C, F(-0.26, 14.45, 4.12), F(0, 14.4, 4.58), F(0, 15.45, 4.12), PALE);
    tri(out, C, F(0, 14.4, 4.58), F(0.26, 14.45, 4.12), F(0, 15.45, 4.12), PALE);
    tri(out, C, F(-0.26, 14.45, 4.12), F(0.26, 14.45, 4.12), F(0, 14.4, 4.58), SHADE);
    box(out, C, f, [-0.45, 13.92, 3.9], [0.45, 14.12, 4.24], SHADE, { bottom: true });
    for (const s of [-1, 1]) {
      box(out, C, f, [s * 0.58 - 0.3, 15.08, 3.8], [s * 0.58 + 0.3, 15.28, 4.2], GLYPH, { bottom: true });
      box(out, C, f, [s * 0.58 - 0.36, 15.42, 3.8], [s * 0.58 + 0.36, 15.54, 4.24], SHADE, { bottom: true });
      box(out, C, f, [s * 1.38 - 0.13, 14.5, 2.7], [s * 1.38 + 0.13, 15.5, 3.3], FIGURE, { bottom: true });
      for (let i = 0; i < 5; i++) box(out, C, f, [s * 1.72 - 0.42, 12.75 + i * 0.6, 2.9], [s * 1.72 + 0.42, 13 + i * 0.6, 3.5], SHADE, { bottom: true });
    }
    box(out, C, f, [-0.2, 16.5, 4], [0.2, 17.4, 4.42], PALE, { bottom: true });
    for (let i = -2; i <= 2; i++) box(out, C, f, [i * 0.32 - 0.07, 5.5, 8.4], [i * 0.32 + 0.07, 7.2, 8.68], PALE, { bottom: true });
  }
  const crown = {
    1: [[16.6, 1.6], [18.1, 1.72], [18.2, 1.25], [19.1, 1.12], [19.7, 0.72], [20, 0.42], [20.5, 0.4], [20.8, 0.2]],
    3: [[16.6, 1.6], [18.3, 1.78], [18.45, 1.2], [18.7, 0.9]],
    4: [[16.6, 1.58], [17.7, 1.68], [17.9, 1.1]],
  }[kind];
  const rough = kind === 1 ? 0 : 0.35;
  skin(out, C, f, (detail === 1 ? crown.filter((_, i) => i % 2 === 0 || i === crown.length - 1) : crown).map(([y, r], j) => ring(m, 0, y, 2.4, r, r).map(([x, h, z], i) => [x, h + (j ? rough * (hash(i, kind) - 0.5) : 0), z])), FIGURE);
  if (kind === 3) box(out, C, f, [-0.9, 17.5, 0.4], [0.9, 19.3, 1.2], FIGURE, { bottom: true });
}
/** A panel on the side of a throne: at a = s * x, from b0 to b1. */
function flat2(out, f, s, x, y0, y1, b0, b1, color) {
  if (s > 0) patch(out, 'carved', f, [x, y0, b1], [x, y0, b0], [x, y1, b0], [x, y1, b1], color);
  else patch(out, 'carved', f, [-x, y0, b0], [-x, y0, b1], [-x, y1, b1], [-x, y1, b0], color);
}

/** The queens, princes and princesses who stand by the kings' legs. */
function attendant(out, f, a, y, b, h, n) {
  const r = h * 0.16;
  skin(out, 'carved', f, [ring(n, a, y, b, r * 0.85, r * 0.8), ring(n, a, y + h * 0.42, b, r * 0.8, r * 0.75), ring(n, a, y + h * 0.7, b, r * 1.15, r * 0.8), ring(n, a, y + h * 0.75, b, r * 0.6, r * 0.7), ring(n, a, y + h * 0.9, b, r * 0.75, r * 0.8), ring(n, a, y + h, b, r * 0.5, r * 0.5)], FIGURE);
}

function greatCourt(out, detail) {
  const f = GREAT;
  // The terrace, its two pedestals and the passage to the door between them.
  box(out, 'carved', f, [-19.4, -1.5, 0.3], [19.4, 1.2, 14.6], CUT, { back: false });
  if (detail > 1) box(out, 'carved', f, [-19.5, 0.85, 14], [19.5, 1.4, 14.85], PALE, { bottom: true });
  for (const s of [-1, 1]) {
    const [a0, a1] = s < 0 ? [-17.3, -2.4] : [2.4, 17.3];
    box(out, 'carved', f, [a0, 1.1, -0.2], [a1, 3.55, 11.8], FIGURE, { back: false });
    if (detail > 1) {
      box(out, 'carved', f, [a0 - 0.12, 3.05, -0.1], [a1 + 0.12, 3.6, 11.95], PALE, { bottom: true, back: false });
      const n = detail === 3 ? 13 : 4;
      for (let i = 0; i < n; i++) {
        // Cartouches and bound captives along the front of the pedestal.
        const w = (a1 - a0) / n,
          a = a0 + w * (i + 0.5);
        flat(out, 'carved', f, a - w * 0.32, a + w * 0.32, 1.65, 2.85, 11.86, i % 3 ? SHADE : GLYPH);
      }
    }
    colossus(out, detail, s * 6.75, s < 0 ? 2 : 3);
    colossus(out, detail, s * 13.85, s < 0 ? 1 : 4);
    if (detail > 1) {
      const n = pick(detail, 0, 0, 5, 8);
      for (const k of [6.75, 13.85]) {
        attendant(out, f, s * k, 3.55, 8.4, 3.6, n);
        for (const e of [-1, 1]) attendant(out, f, s * k + e * 2.95, 3.55, 8.3, e < 0 ? 5.8 : 5.2, n);
      }
    }
  }
  if (detail === 3) {
    // Falcons and small Osiris figures along the front of the terrace.
    for (let i = 0; i < 16; i++) {
      const a = -18 + i * 2.4;
      if (Math.abs(a) < 2.5 || (a < -3 && a > -10)) continue;
      attendant(out, f, a, 1.3, 13.6, i % 2 ? 1.6 : 2.1, 6);
    }
    for (const s of [-1, 1]) box(out, 'carved', f, [s * 2.9 - 0.4, 0, 14.9], [s * 2.9 + 0.4, 3.2, 15.7], PALE);
  }
  // The deck people walk up, and the fallen head and shoulders of the second king.
  patch(out, 'carved', f, [-2.6, -0.1, 23.5], [2.6, -0.1, 23.5], [2.2, 1.45, 14.8], [-2.2, 1.45, 14.8], DECK);
  if (detail > 1) for (const s of [-1, 1]) {
    const p = [[s * 2.6, -0.8, 23.5], [s * 2.2, -0.8, 14.8], [s * 2.2, 1.45, 14.8], [s * 2.6, -0.1, 23.5]];
    patch(out, 'carved', f, ...(s > 0 ? p : [p[1], p[0], p[3], p[2]]), SHADE);
  }
  const lump = (a, b, w, h, d, k, c) => {
    const n = detail === 3 ? 9 : 5;
    const r = (y, q) => ring(n, a, y, b, w * q, d * q, 2.8).map(([x, u, z], i) => [x + (hash(i, k) - 0.5) * w * 0.4, u + (y > 1.4 ? (hash(i, k + 9) - 0.5) * h * 0.25 : 0), z + (hash(i, k + 4) - 0.5) * d * 0.4]);
    skin(out, 'rock', f, [r(1, 1), r(1.3 + h * 0.55, 1.02), r(1.3 + h, 0.62)], c);
  };
  if (detail === 1) lump(-7, 15.2, 4.6, 2.6, 2.6, 1, ROCKS[2]);
  else {
    lump(-9.3, 14.3, 2, 2.1, 2, 1, ROCKS[2]);
    lump(-5, 14, 2.1, 3.2, 1.7, 2, FIGURE);
    lump(-7.4, 16.6, 2.4, 2.2, 1.6, 3, ROCKS[0]);
    if (detail === 3) lump(-11.6, 15.4, 1, 1, 0.9, 5, ROCKS[4]);
  }
}

/** Mud-brick walls and gate towers north and south of the court, the north chapel's gate, the chapels in the rock. */
function outworks(out, detail) {
  const f = WORLD;
  const wall = (pts, h, color, slot = 'mud') => {
    // A closed outline, battered a little, as tall as h.
    const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length,
      cz = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    const up = (p) => [mix(p[0], cx, 0.07), h, mix(p[1], cz, 0.07)];
    const area = pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
    const P = area > 0 ? pts.slice().reverse() : pts;
    P.forEach((p, i) => { const q = P[(i + 1) % P.length]; patch(out, slot, f, [p[0], -1.2, p[1]], [q[0], -1.2, q[1]], up(q), up(p), color); });
    for (let i = 1; i + 1 < P.length; i++) tri(out, slot, f.p(...up(P[0])), f.p(...up(P[i])), f.p(...up(P[i + 1])), PATH);
  };
  wall([[8.4, 17], [9.6, 12.1], [13.8, 13.2], [12.6, 18.1]], 5.2, MUD);
  wall([[9.8, 6.9], [11.3, 1], [16.4, 2.4], [14.9, 8.3]], 5.8, MUD);
  wall([[13.4, -24], [15.4, -24], [15.6, 1.8], [13.6, 1.8]], 4.6, MUD);
  wall([[-41.5, -14], [-39.6, -22], [-35.4, -20], [-37.4, -12.4]], 3.8, MUD);
  if (detail > 1) {
    wall([[-33, -15], [-32.4, -18], [-29, -17.4], [-29.6, -14.6]], 2.6, MUD);
    wall([[-35.6, -6], [-34.6, -6], [-33.6, -14.6], [-34.6, -14.6]], 1.6, MUD);
  }
  // The gate of the sun chapel at the right of the front.
  const g = frame(12, -22.5, 0);
  box(out, 'carved', g, [-4, -1.2, -8], [-1.1, 6.6, 0], PALE);
  box(out, 'carved', g, [1.1, -1.2, -8], [3.2, 6.6, 0], PALE);
  box(out, 'carved', g, [-1.2, 5, -7.9], [1.2, 6.2, -0.1], CUT, { bottom: true });
  flat(out, 'dark', g, -1.15, 1.15, -0.5, 5.1, -1.2, DARK);
  if (detail < 2) return;
  // Doors and tablets cut in the rock beside both temples: frame, sunk field.
  for (const [s, w, y0, y1, open] of TABLETS) {
    const c = station(s),
      side = [-c.n[1], c.n[0]]; // to the left as one faces the rock
    const at = (u, y, d) => { const p = c.face(y, d); return [p[0] - side[0] * u, y, p[2] - side[1] * u]; };
    const sheet = (u0, u1, v0, v1, d, slot, color) => patch(out, slot, WORLD, at(u0, v0, d), at(u1, v0, d), at(u1, v1, d), at(u0, v1, d), color);
    // A frame round the cut, closed back to the rock on its sides and top.
    const [u, v0, v1] = [w + 0.45, y0 - 0.4, y1 + 0.5];
    const edge = (p, q) => patch(out, 'carved', WORLD, at(...p, 0.4), at(...q, 0.4), at(...q, -0.6), at(...p, -0.6), PALE);
    sheet(-u, u, v0, v1, 0.4, 'carved', PALE);
    edge([-u, v1], [u, v1]);
    edge([u, v1], [u, v0]);
    edge([-u, v0], [-u, v1]);
    sheet(-w, w, y0, y1, 0.48, open ? 'dark' : 'carved', open ? DARK : ROCKS[3]);
    if (detail === 3 && !open) for (let i = 0; i < 6; i++) sheet(-w * 0.82, w * 0.82, mix(y0, y1, 0.08 + i * 0.15), mix(y0, y1, 0.16 + i * 0.15), 0.55, 'carved', SHADE);
  }
}

// ---------------------------------------------------------------------------------- the small temple

const slopeB = (y) => 1.5 - (6 * y) / SMALL_TOP, // front of the buttresses
  nicheB = (y) => -3 - (2.6 * y) / SMALL_TOP;

/** A standing figure 10 m high: the king with his crown, or the queen with horns, disc and plumes. */
function standing(out, detail, a, queen) {
  const f = SMALL,
    n = pick(detail, 4, 4, 7, 12),
    b = -2.1,
    C = 'carved';
  const back = (y) => b - y * 0.17; // he leans back with the cliff
  const R = (y, ra, rb, p, da = 0, db = 0) => ring(n, a + da * 1.12, y, back(y) + db, ra * 1.18, rb * 1.12, p);
  if (detail === 1) {
    skin(out, C, f, [R(0, 0.8, 0.9), R(4.6, 0.75, 0.8), R(7, 1.05, 0.8), R(7.4, 0.5, 0.6), R(8.6, 0.55, 0.65), R(10.4, 0.35, 0.4)], FIGURE);
    return;
  }
  if (queen) skin(out, C, f, [R(0.2, 0.62, 0.75), R(2.2, 0.62, 0.7), R(4.3, 0.85, 0.8), R(5.3, 0.62, 0.62), R(6.6, 0.92, 0.75), R(7.1, 0.85, 0.6), R(7.35, 0.4, 0.45)], FIGURE);
  else {
    for (const s of [-1, 1]) skin(out, C, f, [R(0.2, 0.36, 0.5, 2.4, s * 0.4, s < 0 ? 0.55 : 0), R(2.4, 0.4, 0.5, 2.4, s * 0.42, s < 0 ? 0.35 : 0), R(3.9, 0.46, 0.55, 2.4, s * 0.42, 0)], FIGURE);
    skin(out, C, f, [R(3.1, 0.92, 0.75), R(4.7, 0.78, 0.68), R(5.4, 0.72, 0.6), R(6.6, 1.05, 0.72), R(7.1, 1, 0.6), R(7.35, 0.4, 0.45)], FIGURE, { first: true });
  }
  // Arms: straight down, or the queen's left across her breast.
  for (const s of [-1, 1]) {
    if (queen && s > 0) {
      skin(out, C, f, [R(5.4, 0.26, 0.34, 2.4, 1, 0.1), R(6.9, 0.3, 0.36, 2.4, 1.02)], FIGURE, { first: true });
      box(out, C, f, [a - 0.2, 5.35, back(5.5) + 0.3], [a + 1.1, 5.85, back(5.5) + 0.95], FIGURE, { bottom: true });
      continue;
    }
    skin(out, C, f, [R(3.6, 0.22, 0.32, 2.4, s * 1.1, 0.15), R(5.3, 0.26, 0.34, 2.4, s * 1.12), R(6.95, 0.32, 0.38, 2.4, s * 1.05)], FIGURE, { first: true });
  }
  // Head and wig, crown.
  skin(out, C, f, [R(6.5, 0.78, 0.5, 2.8), R(7.4, 0.72, 0.52, 2.8), R(8.3, 0.68, 0.6), R(8.7, 0.5, 0.5)], CUT, { first: true });
  skin(out, C, f, [R(7.2, 0.3, 0.4, 2.4, 0, 0.2), R(7.6, 0.45, 0.6, 2.4, 0, 0.14), R(8.4, 0.5, 0.62, 2.4, 0, 0.1), R(8.75, 0.48, 0.55, 2.4, 0, 0)], PALE, { first: true });
  if (queen) {
    // Horns and disc with two tall plumes.
    skin(out, C, f, [R(8.7, 0.52, 0.5), R(9, 0.5, 0.45)], FIGURE);
    skin(out, C, f, [R(8.95, 0.3, 0.2), R(9.4, 0.62, 0.24), R(9.8, 0.55, 0.22)], PALE);
    for (const s of [-1, 1]) box(out, C, f, [a + s * 0.36 - 0.3, 9.3, back(10) - 0.15], [a + s * 0.36 + 0.3, 11.3, back(10) + 0.2], FIGURE);
  } else skin(out, C, f, [R(8.65, 0.55, 0.55), R(9.3, 0.62, 0.6), R(9.4, 0.42, 0.42), R(10.3, 0.3, 0.3), R(10.75, 0.18, 0.18), R(11, 0.08, 0.08)], FIGURE);
  // The children, no higher than the knee.
  for (const s of [-1, 1]) attendant(out, f, a + s * 1.0, 0.1, back(1) + 0.75, 2.7, pick(detail, 0, 0, 4, 6));
}

const NICHES = [[-10.75, 0], [-6.75, 1], [-3, 0], [3, 0], [6.75, 1], [10.75, 0]];

function smallFront(out, detail) {
  const f = SMALL,
    top = 11.5;
  // Buttresses between the niches: [middle, half width at foot, half width at top].
  const piers = [[-13.85, 1.6, 1.75], [-8.75, 0.78, 0.86], [-4.87, 0.68, 0.76], [0, 1.72, 1.86], [4.87, 0.68, 0.76], [8.75, 0.78, 0.86], [13.85, 1.6, 1.75]];
  const H = (p, y) => mix(p[1], p[2], y / top);
  // Back wall of the niches.
  patch(out, 'carved', f, [-15.3, 0, nicheB(0)], [15.3, 0, nicheB(0)], [15.3, top, nicheB(top)], [-15.3, top, nicheB(top)], SHADE);
  for (const p of piers) {
    const P = (s, y, b) => [p[0] + s * H(p, y), y, b(y)];
    const door = p[0] === 0;
    const put = (y0, y1) => patch(out, 'carved', f, P(-1, y0, slopeB), P(1, y0, slopeB), P(1, y1, slopeB), P(-1, y1, slopeB), CUT);
    if (!door) put(-1, top);
    else {
      put(3.7, top);
      for (const [a0, a1] of [[-1, -0.42], [0.42, 1]]) patch(out, 'carved', f, P(a0, -1, slopeB), P(a1, -1, slopeB), P(a1, 3.7, slopeB), P(a0, 3.7, slopeB), CUT);
      const q = (s, y, d) => [s * 0.42 * H(p, y), y, slopeB(y) - d];
      patch(out, 'dark', f, q(-1, -0.6, 2.6), q(1, -0.6, 2.6), q(1, 3.7, 1.2), q(-1, 3.7, 1.2), DARK);
      patch(out, 'carved', f, q(-1, -0.6, 0), q(-1, -0.6, 2.6), q(-1, 3.7, 1.2), q(-1, 3.7, 0), SHADE);
      patch(out, 'carved', f, q(1, -0.6, 2.6), q(1, -0.6, 0), q(1, 3.7, 0), q(1, 3.7, 1.2), SHADE);
      patch(out, 'carved', f, q(-1, 3.7, 1.2), q(1, 3.7, 1.2), q(1, 3.7, 0), q(-1, 3.7, 0), SHADE);
    }
    patch(out, 'carved', f, P(1, -1, slopeB), P(1, -1, nicheB), P(1, top, nicheB), P(1, top, slopeB), CUT);
    patch(out, 'carved', f, P(-1, -1, nicheB), P(-1, -1, slopeB), P(-1, top, slopeB), P(-1, top, nicheB), SHADE);
    if (detail > 1) {
      // Bold signs in a column down each buttress.
      const wide = door || Math.abs(p[0]) > 12;
      const cols = wide && detail === 3 ? [-0.5, 0.5] : [0],
        n = detail === 3 ? 13 : 4;
      for (const c of cols) for (let i = 0; i < n; i++) {
        const y0 = mix(door ? 4.6 : 0.8, top - 0.3, i / n),
          y1 = y0 + ((top - (door ? 4.6 : 0.8)) / n) * (0.55 + 0.25 * hash(i, p[0] | 0)),
          w = (wide && cols.length > 1 ? 0.34 : 0.62) * (0.7 + 0.3 * hash(i, 3 + (p[0] | 0)));
        const at = (s, y) => [p[0] + H(p, y) * (c + s * w * (cols.length > 1 ? 1 : 1)), y, slopeB(y) + 0.07];
        patch(out, 'carved', f, at(-1, y0), at(1, y0), at(1, y1), at(-1, y1), i % 2 ? GLYPH : SHADE);
      }
    }
  }
  // The lintel and its inscription.
  const F = (a, y, d) => [a, y, slopeB(y) + d];
  patch(out, 'carved', f, F(-15.3, top, 0), F(15.3, top, 0), F(15.3, SMALL_TOP, 0), F(-15.3, SMALL_TOP, 0), PALE);
  patch(out, 'carved', f, [-15.3, top, nicheB(top)], [15.3, top, nicheB(top)], F(15.3, top, 0), F(-15.3, top, 0), SHADE);
  if (detail === 3) for (let i = 0; i < 44; i++) {
    const a = -14.7 + i * 0.684,
      w = 0.12 + 0.12 * hash(i, 21),
      y0 = top + 0.2 + 0.25 * hash(i, 22);
    patch(out, 'carved', f, F(a - w, y0, 0.07), F(a + w, y0, 0.07), F(a + w, SMALL_TOP - 0.25, 0.07), F(a - w, SMALL_TOP - 0.25, 0.07), GLYPH);
  }
  // The sides of the cut and the rock's edge over it.
  const over = {};
  for (const s of [-1, 1]) {
    const c = station(s < 0 ? SMALL_EDGE : SMALL_EDGE + 1),
      beds = (detail === 3 ? BEDS : [0, SMALL_TOP]).filter((y) => y < SMALL_TOP - 0.4).concat(detail === 3 ? SMALL_TOP : []);
    // World to the temple's own frame.
    const own = (p) => { const [dx, dz] = [p[0] - 98.6, p[2] - 71.55]; return [0.7478 * dx + 0.6639 * dz, p[1], -0.6639 * dx + 0.7478 * dz]; };
    for (let i = 0; i + 1 < beds.length; i++) {
      const [y0, y1] = [beds[i], beds[i + 1]],
        E = (y) => own(c.face(y)),
        W = (y) => [s * 15.3, y, slopeB(y)];
      if (s < 0) patch(out, 'rock', f, E(y0), W(y0), W(y1), E(y1), ROCKS[3]);
      else patch(out, 'rock', f, W(y0), E(y0), E(y1), W(y1), ROCKS[1]);
    }
    over[s] = own(c.face(SMALL_TOP));
  }
  patch(out, 'rock', f, F(-15.3, SMALL_TOP, 0), F(15.3, SMALL_TOP, 0), over[1], over[-1], ROCKS[3]);
  for (const [a, queen] of NICHES) standing(out, detail, a, queen);
}

// ---------------------------------------------------------------------------------- levels

function hills(out, detail) {
  face(out, detail, 0, GREAT_EDGE, 0, [false, true]);
  face(out, detail, GREAT_EDGE, GREAT_EDGE + 1, GREAT_TOP);
  face(out, detail, GREAT_EDGE + 1, SMALL_EDGE, 0);
  face(out, detail, SMALL_EDGE, SMALL_EDGE + 1, SMALL_TOP);
  face(out, detail, SMALL_EDGE + 1, STATIONS.length - 1, 0, [true, false]);
  backs(out, detail);
}
function build(out, detail) {
  hills(out, detail);
  footing(out, detail);
  court(out, detail);
  greatFront(out, detail);
  greatCourt(out, detail);
  outworks(out, detail);
  smallFront(out, detail);
}

/** From kilometres away: the two pale hills, the dark cut with its four kings, the row of slots. */
function skyline(out) {
  const S = STATIONS.map((_, i) => station(i === STATIONS.length - 1 ? i - 0.0001 : i));
  for (let i = 0; i + 1 < S.length; i++) {
    const [a, b] = [S[i], S[i + 1]];
    const cut = i === GREAT_EDGE ? GREAT_TOP : 0;
    const mid = (c) => (cut ? 40 : c.edge[2] * 0.5),
      out1 = (c) => (c.s === GREAT_EDGE || c.s === GREAT_EDGE + 1 ? 0 : 1);
    const foot = (c) => { const p = c.face(cut); return [p[0], cut || -2.5, p[2]]; };
    patch(out, 'rock', WORLD, foot(a), foot(b), b.face(mid(b), out1(b)), a.face(mid(a), out1(a)), ROCKS[1]);
    patch(out, 'rock', WORLD, a.face(mid(a), out1(a)), b.face(mid(b), out1(b)), b.face(b.edge[2]), a.face(a.edge[2]), ROCKS[2]);
    const down = (c) => [c.back[0], c.back[2] - 2.5, c.back[1]];
    patch(out, 'rubble', WORLD, a.face(a.edge[2]), b.face(b.edge[2]), down(b), down(a), RUBBLE[1]);
  }
  const f = GREAT;
  patch(out, 'carved', f, [-17.6, 0, 0], [17.6, 0, 0], [15.6, GREAT_TOP, -4.5], [-15.6, GREAT_TOP, -4.5], CUT);
  for (const s of [-1, 1]) {
    const c = station(s < 0 ? GREAT_EDGE : GREAT_EDGE + 1),
      e = (y) => { const p = c.face(y); return [p[0] + 11.9, y, p[2] + 41]; };
    const [p, q, r, t] = [e(0), [s * 17.6, 0, 0], [s * 15.6, GREAT_TOP, -4.5], e(GREAT_TOP)];
    if (s < 0) patch(out, 'carved', f, p, q, r, t, SHADE);
    else patch(out, 'carved', f, q, p, t, r, CUT);
  }
  box(out, 'carved', f, [-17.3, -1, 0], [17.3, 3.5, 13], CUT, { back: false });
  for (const a of [-13.85, -6.75, 6.75, 13.85]) {
    box(out, 'carved', f, [a - 2.9, 3.4, 0], [a + 2.9, 11.4, 9], FIGURE, { back: false });
    if (a === -6.75) continue;
    box(out, 'carved', f, [a - 3, 11.3, 0], [a + 3, 16, 4], FIGURE, { back: false });
    box(out, 'carved', f, [a - 1.7, 15.9, 0.6], [a + 1.7, a < -10 ? 23.6 : 21.6, 4], FIGURE, { back: false });
  }
  const g = SMALL;
  for (const [a] of NICHES) {
    const P = (u, y, d) => [a + u, y, slopeB(y) + d + (y < 1 ? 1 : 1.5)];
    patch(out, 'dark', g, P(-1.1, 0.2, 0), P(1.1, 0.2, 0), P(1.1, 11.5, 0), P(-1.1, 11.5, 0), GLYPH);
  }
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['rock', 'rubble', 'carved', 'mud', 'dark'] });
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
