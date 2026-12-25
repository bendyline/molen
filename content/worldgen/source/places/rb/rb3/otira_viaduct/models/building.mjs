/**
 * Otira Viaduct, New Zealand (opened 1999): State Highway 73 climbs over the Otira River on four spans of one
 * prestressed concrete box girder, built outward from three single piers. The girder is deep over the piers and
 * shallow in the middle of the spans, its webs lean outward, and the whole line bends one way and then the other.
 *
 * Frame: origin near the middle pier, +X down the road to the north along the chord, +Z east; Y = 0 is the river
 * under the northern main span. Length (445 m), main spans (134 m) and grades (12 to 16 percent) are published; the
 * line comes from the map. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { fan, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam, solid, stations, sweep, through } from './span.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.94 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.35 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.96 },
  sign: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.6 },
};
const TONES = ['b1b1aa', 'aaaaa3', 'b6b5ad'].map(rgb),
  UNDER = rgb('94958f'),
  PIER = [rgb('a6a7a1'), rgb('9d9f9a')],
  EDGE = rgb('a3a49e'),
  KERB = rgb('c6c6bf'),
  WALL = rgb('a19d90'),
  STEEL = rgb('8d9496'),
  TAR = rgb('74767a'),
  LINE = rgb('dddcd6'),
  YELLOW = rgb('e2a21c'),
  DARK = rgb('26272a');

const END = 222,
  PIERS = [-134, 0, 134],
  FEET = [36, 9, 0],
  HALF = 4.6, // of the deck
  KERB_IN = 4.05,
  DEEP = 6.2,
  SHALLOW = 2.6;
const lineZ = through([[-223.1, -0.1], [-202.7, -3.7], [-189.4, -5.5], [-176.1, -6.1], [-144, -7.2], [-112.5, -7.5], [-86.4, -6.7], [-61.1, -5.1], [-41.9, -3.4], [-5, 0.9], [25.7, 3.7], [55.9, 6.2], [83.7, 7.2], [104.7, 7.2], [125, 6.9], [145.1, 6.2], [178.8, 4.6], [201.2, 3], [223.1, 0.1]]);
/** The road falls to the north, 12 percent at the southern end and 16 at the northern. */
const roadY = (x) => 83 - 0.123 * (x + END) - (0.037 * (x + END) * (x + END)) / (4 * END);
const depth = (x) => SHALLOW + (DEEP - SHALLOW) * Math.pow(Math.max(0, 1 - Math.min(...PIERS.map((p) => Math.abs(x - p))) / 66), 1.9);
const at = (x) => {
  const slope = (lineZ(x + 0.5) - lineZ(x - 0.5)) / 1,
    l = Math.hypot(1, slope);
  return { x, y: roadY(x), z: lineZ(x), dx: 1 / l, dz: slope / l, g: (roadY(x + 0.5) - roadY(x - 0.5)) / l };
};
/** A point `u` east of the line of the road, `y` above it, `f` further north. */
const beside = (p, u, y, f = 0) => [p.x - p.dz * u + p.dx * f, p.y + y, p.z + p.dx * u + p.dz * f];
const rect = (u0, u1, y0, y1) => [[u0, y0], [u0, y1], [u1, y1], [u1, y0]];
/** Something of constant section that follows the road. */
const along = (out, xs, key, color, ring, cap = true) => sweep(out, xs, (x) => ring.map(([u, y]) => beside(at(x), u, y)), Array(ring.length).fill([key, color]), cap ? [key, color] : undefined);
/** A piece of the road with sloping ends, between `f0` and `f1` from a station. */
const piece = (out, p, f0, f1, ring, color) => solid(out, 'concrete', [f0, f1].map((f) => ring.map(([u, y]) => beside(p, u, y + p.g * f, f))), color, { bottom: true });

const web = (d) => 3.27 - 0.142 * (d - 0.8);
function girder(out, detail) {
  const xs = stations([-END, ...PIERS, END], [22, 11, 6, 3.4][detail]);
  const half = (d) => (detail === 0 ? [[-d, web(d)], [-0.8, 3.3], [0, HALF]] : detail === 1 ? [[-d, web(d)], [-0.8, web(0.8)], [-0.3, HALF], [0, HALF]] : [[-d + 0.25, web(d)], [-d, web(d) - 0.25], [-0.95, web(0.95)], [-0.62, 3.5], [-0.42, 4], [-0.3, HALF], [0, HALF]]);
  const ring = (x) => {
    const right = half(depth(x));
    // From the middle below round the west side to the top and back down the east side.
    if (detail > 1) [right[0], right[1]] = [right[1], right[0]];
    return [...right.map(([y, u]) => [-u, y]), ...[...right].reverse().map(([y, u]) => [u, y])].map(([u, y]) => beside(at(x), u, y));
  };
  const n = half(3).length;
  const looks = (tone) => Array.from({ length: 2 * n }, (_, i) => (i === n - 1 ? ['road', TAR] : i === 2 * n - 1 ? ['concrete', UNDER] : i === n - 2 || i === n ? ['concrete', EDGE] : ['concrete', tone]));
  if (detail < 2) return sweep(out, xs, ring, looks(TONES[0]));
  // The segments of the cantilevers differ a little in tone.
  for (let i = 1; i < xs.length; i++) sweep(out, [xs[i - 1], xs[i]], ring, looks(TONES[[0, 1, 0, 2, 1, 0, 2, 0, 1, 2][i % 10]]));
}

function pier(out, x, foot, detail) {
  const p = at(x),
    top = roadY(x) - DEEP + 0.5,
    [f, w] = [1.8, 2.5],
    c = 0.28;
  const ring = (y) => (detail < 2 ? [[-f, -w], [f, -w], [f, w], [-f, w]] : [[-f + c, -w], [f - c, -w], [f, -w + c], [f, w - c], [f - c, w], [-f + c, w], [-f, w - c], [-f, -w + c]]).map(([df, u]) => beside(p, u, y - p.y, df));
  const lifts = detail < 2 ? [foot, top] : [foot, ...Array.from({ length: Math.floor((top - foot) / 4.8) }, (_, i) => top - 4.8 * (Math.floor((top - foot) / 4.8) - i)), top].filter((y, i, a) => i === 0 || y - a[i - 1] > 0.3);
  for (let i = 1; i < lifts.length; i++) solid(out, 'concrete', [ring(lifts[i - 1]), ring(lifts[i])], PIER[i % 2], { top: false });
  // Over the pier the side goes up in one plane from the pier to the edge of the deck.
  if (detail > 0) piece(out, p, -f, f, [[-w, -DEEP - 0.35], [w, -DEEP - 0.35], [4.5, -0.32], [-4.5, -0.32]], TONES[1]);
}

/** A concrete wall in the shape of a V uphill of a pier that turns falling rocks aside. */
function guard(out, x, side, ground, detail) {
  if (detail === 0) return;
  const p = at(x),
    t = 0.75,
    apex = side * 14,
    foot = side * 5;
  for (const s of [-1, 1]) {
    const ends = [[0, apex, ground[0]], [s * 8, foot, ground[1]]],
      l = Math.hypot(8, 9),
      [nf, nu] = [(9 * t) / l, (8 * t * s * side) / l];
    solid(out, 'concrete', ends.map(([f, u, y]) => [[-1, -4], [1, -4], [1, 3], [-1, 3]].map(([k, dy]) => beside(p, u + k * nu, y + dy - p.y, f + k * nf))), WALL, { bottom: true });
  }
}

function abutment(out, s, detail) {
  const p = at(s * END);
  piece(out, p, s > 0 ? -1.4 : -0.7, s > 0 ? 0.7 : 1.4, rect(-HALF, HALF, -9, -0.02), TONES[1]);
  if (detail < 1) return;
  for (const q of [-1, 1]) piece(out, p, s > 0 ? 0.6 : -6.5, s > 0 ? 6.5 : -0.6, rect(q * 4.35 - 0.25, q * 4.35 + 0.25, -5, 0.2), WALL);
}

function barriers(out, detail) {
  if (detail === 0) return;
  const xs = stations([-END, END], [22, 12, 7, 3.4][detail]);
  for (const q of [-1, 1]) {
    along(out, xs, 'concrete', KERB, rect(Math.min(q * KERB_IN, q * HALF), Math.max(q * KERB_IN, q * HALF), -0.1, 0.22));
    const u = q * 4.32;
    if (detail === 1) {
      along(out, xs, 'steel', STEEL, rect(u - 0.06, u + 0.06, 0.6, 0.82));
      along(out, xs, 'steel', STEEL, rect(u - 0.06, u + 0.06, 1.08, 1.22));
      continue;
    }
    along(out, xs, 'steel', STEEL, rect(u - 0.05, u + 0.05, 1.12, 1.22));
    along(out, xs, 'steel', STEEL, rect(u - q * 0.13 - 0.05, u - q * 0.13 + 0.05, 0.52, 0.78));
    const n = detail === 3 ? 222 : 88;
    for (let i = 0; i <= n; i++) {
      const p = at(-END + 0.4 + (i * (2 * END - 0.8)) / n);
      beam(out, 'steel', beside(p, u, 0.2), beside(p, u, 1.15), detail === 3 ? 0.12 : 0.16, 0.14, STEEL, { sides: 3 });
    }
  }
}

function marks(out, detail) {
  if (detail < 2) return;
  const strip = (a, b, u, w) => {
    const [p, r] = [at(a), at(b)];
    fan(out, 'road', [beside(p, u - w, 0.014), beside(p, u + w, 0.014), beside(r, u + w, 0.014), beside(r, u - w, 0.014)], LINE);
  };
  for (let x = -END + 3; x < END - 4; x += 10) strip(x, x + 3, 0, 0.06);
  const xs = stations([-END, END], detail === 3 ? 6 : 14);
  for (let i = 1; i < xs.length; i++) for (const q of [-1, 1]) strip(xs[i - 1], xs[i], q * 3.55, 0.07);
}

/** Yellow bend signs that face the traffic coming down from the south. */
function signs(out, detail) {
  if (detail < 2) return;
  for (const q of [-1, 1]) {
    const p = at(58),
      u = q * 4.45,
      plate = (list, key) => solid(out, 'sign', [-0.03, 0.03].map((f) => list.map(([a, b]) => beside(p, u + a, b, f - 0.12))), key, { bottom: true });
    beam(out, 'steel', beside(p, u, 0.2), beside(p, u, 3.3), 0.09, 0.09, KERB, { sides: 4 });
    plate([[0, 2.35], [0.55, 2.9], [0, 3.45], [-0.55, 2.9]], YELLOW);
    plate(rect(-0.36, 0.36, 1.75, 2.25), YELLOW);
    if (detail < 3) continue;
    for (const [a, b] of [[[0.12, 2.62], [0.12, 2.92]], [[0.16, 2.9], [-0.18, 3.02]], [[-0.12, 1.88], [-0.12, 2.12]], [[0.12, 1.88], [0.12, 2.12]]]) beam(out, 'sign', beside(p, u + a[0], a[1], -0.165), beside(p, u + b[0], b[1], -0.165), 0.04, 0.09, DARK, { sides: 4, ends: true });
  }
}

function build(out, detail) {
  girder(out, detail);
  PIERS.forEach((x, i) => pier(out, x, FEET[i], detail));
  guard(out, PIERS[0], -1, [51, 46], detail);
  guard(out, PIERS[2], 1, [10, 5.5], detail);
  for (const s of [-1, 1]) abutment(out, s, detail);
  barriers(out, detail);
  marks(out, detail);
  signs(out, detail);
}
const LIMITS = [1000, 4000, 16000, 64000];
const levels = [0, 1, 2, 3].map((detail) => layered(outward((out) => build(out, detail), { maxTriangles: LIMITS[detail] }), { over: ['concrete', 'road', 'steel', 'sign'] }));
export const [buildSkyline, buildDistrict, buildStreet, buildCloseup] = levels;
