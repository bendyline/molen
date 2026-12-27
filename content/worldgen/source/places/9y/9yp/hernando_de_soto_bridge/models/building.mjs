/**
 * Hernando de Soto Bridge (opened 2 August 1973), the "M Bridge", which carries Interstate 40 over the
 * Mississippi between West Memphis, Arkansas, and Memphis, Tennessee: two 900 ft (274.3 m) steel arches whose
 * trusses run together over the middle pier, hung over the road at 24 panel points each, plate-girder viaducts
 * on both sides, and at Memphis the ramps to Riverside Drive, Front Street and Jackson Avenue with the two
 * stubs of a ramp that was never built.
 *
 * Frame (footprint.json): origin on the middle pier, +X to Memphis (due east), +Z downstream (south), Y above
 * the river (62.8 m above sea level). A deck is a list of cross sections { L, R, y }: its left and right edges
 * going along it and the height of its road (DECKS, and MAIN for the Interstate).
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, lathe, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.93 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.05 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
};

const STEEL = rgb('abbdb4'),
  STEEL_LIGHT = rgb('b9cac2'),
  STEEL_SHADE = rgb('97ada3'),
  GREEN = rgb('93b5a7'),
  GREEN_SHADE = rgb('74a08f'),
  ROPE = rgb('9fa9a4');
const PIER = rgb('c9beac'),
  CAPITAL = rgb('d0c9bb'),
  COLUMN = rgb('cac5b9'),
  BARRIER = rgb('c3bdae'),
  FASCIA = rgb('b7b2a5'),
  SOFFIT = rgb('a59d8f');
const ROAD = rgb('979389'),
  SHOULDER = rgb('a9a598'),
  WHITE = rgb('eceae0'),
  YELLOW = rgb('d9b23c'),
  LAMP = rgb('a9adad'),
  SIGN = rgb('2f7a58');

// ---------------------------------------------------------------- geometry helpers
const sub = (a, b) => a.map((v, i) => v - b[i]);
const add = (a, b) => a.map((v, i) => v + b[i]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => a.map((v) => v / Math.hypot(...a));
const move = (p, d, k) => p.map((v, i) => v + d[i] * k);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** A flat convex face that looks toward `dir`. */
function face(out, key, points, dir, color) {
  const n = cross(sub(points[1], points[0]), sub(points[2], points[0]));
  fan(out, key, dot(n, dir) < 0 ? [...points].reverse() : points, color);
}
/** A straight member between two points: a box `w` wide (level) and `h` deep, or a three-sided bar. */
function bar(out, key, a, b, w, h, color, sides = 4) {
  const d = unit(sub(b, a)),
    s = unit(Math.abs(d[1]) > 0.999 ? [0, 0, 1] : cross(d, [0, 1, 0])),
    v = cross(s, d);
  const corners = sides === 4 ? [[-1, -1], [1, -1], [1, 1], [-1, 1]] : [[-1, -0.6], [1, -0.6], [0, 1.2]];
  const ring = (p) => corners.map(([x, y]) => move(move(p, s, (x * w) / 2), v, (y * h) / 2));
  const [A, B] = [ring(a), ring(b)];
  for (let k = 0; k < sides; k++) {
    const m = (k + 1) % sides,
      c = [0, 1, 2].map((i) => (A[k][i] + A[m][i]) / 2 - a[i]);
    face(out, key, [A[k], A[m], B[m], B[k]], c, color);
  }
}
/** A member in a truss's plane: `w` across the bridge, `h` in the plane. */
function web(out, a, b, w, h, color, sides) {
  const d = unit(sub(b, a)),
    v = [-d[1], d[0], 0];
  const corners = sides === 4 ? [[-1, -1], [1, -1], [1, 1], [-1, 1]] : [[-1, -1], [1, -1], [0, 1]];
  const ring = (p) => corners.map(([x, y]) => move(move(p, [0, 0, 1], (x * w) / 2), v, (y * h) / 2));
  const [A, B] = [ring(a), ring(b)];
  for (let k = 0; k < sides; k++) {
    const m = (k + 1) % sides,
      c = [0, 1, 2].map((i) => (A[k][i] + A[m][i]) / 2 - a[i]);
    face(out, 'steel', [A[k], A[m], B[m], B[k]], c, Math.abs(c[2]) > w * 0.4 ? color : c[1] > 0 ? STEEL_LIGHT : STEEL_SHADE);
  }
}

// ---------------------------------------------------------------- the two arches
const SPAN = 274.32,
  PANEL = SPAN / 24,
  PLANE = 14.6;
const TIE = 31.2; // underside of the ties
/** Height of the lower chord at a panel point (0 to 48): a parabola that rises 150 ft in each span. */
const lower = (i) => TIE + 1 + 44.8 * (1 - Math.pow(((i % 24) - 12) / 12, 2)) * (i === 24 || i === 48 ? 0 : 1);
/** Height of the upper chord over the ties' underside, from the river end to the middle pier. */
const UPPER = [22.9, 25.75, 30.2, 35.1, 40, 44.2, 47.6, 50.6, 52.9, 54.8, 56.2, 57, 57.3, 57, 56.2, 54.8, 52.9, 50.5, 47.3, 43.8, 40.3, 37.6, 35.4, 34.2, 34];
const upper = (i) => TIE + UPPER[i > 24 ? 48 - i : i];
const px = (i) => -SPAN + i * PANEL;
const top = (i, s) => [px(i), upper(i), s * PLANE],
  low = (i, s) => [px(i), lower(i), s * PLANE];

function arches(out, detail) {
  const step = [4, 2, 1, 1][detail],
    sides = detail < 2 ? 3 : 4,
    k = [1.9, 1.35, 1, 1][detail],
    slim = detail < 3 ? 3 : 4;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 48; i += step) {
      const j = i + step;
      web(out, top(i, s), top(j, s), 0.95 * k, 1.15 * k, STEEL, sides);
      web(out, low(i, s), low(j, s), 0.95 * k, 1.25 * k, STEEL, sides);
      if (detail === 0) continue;
      // Diagonals fall from the upper chord toward each crown.
      const rising = i % 24 >= 12;
      web(out, rising ? low(i, s) : top(i, s), rising ? top(j, s) : low(j, s), 0.62 * k, 0.72 * k, STEEL, slim);
    }
    for (let i = 0; i <= 48; i += step) {
      if ((detail === 0 && i % 24) || (detail === 1 && i % 4)) continue;
      const post = i % 24 === 0;
      web(out, [px(i), post ? TIE : lower(i), s * PLANE], top(i, s), (post ? 1 : 0.72) * k, (post ? 1.1 : 0.78) * k, STEEL, post ? sides : slim);
    }
  }
  if (detail === 0) return;
  const thin = detail < 3 ? 3 : 4;
  const tie = (i, s) => [px(i), TIE + 1.7, s * PLANE];
  for (let i = 0; i <= 48; i += step) {
    // Struts between the trusses at both chords, and the chevrons that brace the upper one.
    if (detail > 1 || i % 4 === 0) bar(out, 'steel', top(i, -1), top(i, 1), 0.6 * k, 0.6 * k, STEEL_LIGHT, thin);
    if (detail === 1) continue;
    const inner = i % 24;
    if (inner > 1 && inner < 23) bar(out, 'steel', low(i, -1), low(i, 1), 0.55, 0.55, STEEL, thin);
    const crown = i < 24 ? 12 : 36;
    if (i !== crown)
      for (const s of [-1, 1]) {
        // From the corners of each strut to the middle of the next one up.
        const up = i < crown ? i + 1 : i - 1;
        if (i === 24 && s) for (const u of [23, 25]) bar(out, 'steel', top(24, s), [px(u), upper(u), 0], 0.42, 0.42, STEEL, 3);
        else bar(out, 'steel', top(i, s), [px(up), upper(up), 0], 0.42, 0.42, STEEL, 3);
        if (detail === 3 && inner > 1 && inner < 23) bar(out, 'steel', low(i, s), [px(up), lower(up), 0], 0.38, 0.38, STEEL, 3);
      }
    // The W between the two struts of a frame.
    const portal = i === 0 || i === 48,
      y0 = inner > 1 && inner < 23 ? lower(i) : inner === 24 || inner === 0 ? TIE + 13.6 : lower(i) + (inner === 1 || inner === 23 ? 9.6 : 0),
      foot = (z) => [px(i), y0, z];
    if (detail === 3 || i % 4 === 0) {
      const mid = [px(i), upper(i), 0];
      for (const s of [-1, 1]) {
        bar(out, 'steel', [px(i), upper(i), s * (PLANE - 0.6)], foot(s * 7.3), portal ? 0.5 : 0.4, portal ? 0.5 : 0.4, STEEL, 3);
        if (detail === 3 || portal) bar(out, 'steel', foot(s * 7.3), mid, portal ? 0.5 : 0.4, portal ? 0.5 : 0.4, STEEL, 3);
      }
    }
    // Hangers from the lower chord to the ties.
    if (inner > 1 && inner < 23)
      for (const s of [-1, 1])
        for (const o of detail === 3 ? [-0.22, 0.22] : [0]) bar(out, 'steel', [px(i) + o, lower(i) - 0.5, s * PLANE], [px(i) + o, tie(i, s)[1], s * PLANE], detail === 3 ? 0.1 : 0.2, detail === 3 ? 0.1 : 0.2, ROPE, 3);
  }
  if (detail === 1) {
    for (const s of [-1, 1]) for (let i = 4; i <= 44; i += 4) if (i % 24) bar(out, 'steel', low(i, s), tie(i, s), 0.3, 0.3, ROPE, 3);
    for (const i of [0, 48]) arched(out, i, 2);
    return;
  }
  // Arched portals over the road at the ends and beside the middle pier, and the struts from the end posts to the chord.
  for (const i of detail === 3 ? [0, 1, 23, 24, 25, 47, 48] : [0, 24, 48]) arched(out, i, detail === 3 ? 10 : 6);
  for (const s of [-1, 1])
    for (const [a, b] of [[0, 1], [48, 47], [24, 23], [24, 25]]) bar(out, 'steel', [px(a), TIE + 9.4, s * PLANE], [px(b), lower(b) + 0.2, s * PLANE], 0.6, 0.6, STEEL, 4);
  // Gusset plates where the members meet.
  if (detail === 3)
    for (const s of [-1, 1])
      for (let i = 0; i <= 48; i++)
        for (const [y, r] of [[upper(i), 1.05], [lower(i), 1.25]]) {
          if (y < TIE + 4) continue;
          for (const d of [-1, 1]) {
            const z = s * PLANE + d * 0.52,
              dy = i % 24 === 0 || i % 24 === 12 ? 0 : (upper(Math.min(i + 1, 48)) - upper(i - 1)) / (2 * PANEL);
            face(out, 'steel', [[-r, -0.45], [-0.55, -r], [0.55, -r], [r, -0.45], [r, 0.45], [0.55, r], [-0.55, r], [-r, 0.45]].map(([u, v]) => [px(i) + u, y + v + u * dy, z]), [0, 0, d], STEEL_LIGHT);
          }
        }
}
/** A curved strut across the road that springs from the trusses at 9 m over the ties and rises 4 m. */
function arched(out, i, n) {
  const x = px(i),
    y = (z) => TIE + 9 + 4.6 * (1 - Math.pow(z / PLANE, 2));
  for (let q = 0; q < n; q++) {
    const [a, b] = [q, q + 1].map((v) => -PLANE + (2 * PLANE * v) / n),
      w = 0.45,
      [ya, yb] = [y(a), y(b)],
      h = 1.1;
    for (const d of [-1, 1]) face(out, 'steel', [[x + d * w, ya - h, a], [x + d * w, yb - h, b], [x + d * w, yb, b], [x + d * w, ya, a]], [d, 0, 0], STEEL);
    face(out, 'steel', [[x - w, ya, a], [x + w, ya, a], [x + w, yb, b], [x - w, yb, b]], [0, 1, 0], STEEL_LIGHT);
    face(out, 'steel', [[x - w, ya - h, a], [x + w, ya - h, a], [x + w, yb - h, b], [x - w, yb - h, b]], [0, -1, 0], STEEL_SHADE);
  }
}
/** Ties, floor beams, stringers and wind bracing under the road of the arches. */
function floor(out, detail) {
  for (const s of [-1, 1]) abox(out, 'steel', [-SPAN - 0.6, TIE, s * PLANE - 0.48], [SPAN + 0.6, TIE + 1.8, s * PLANE + 0.48], GREEN, { bottom: true });
  if (detail < 2) return;
  for (let i = 0; i <= 48; i++) {
    const x = px(i),
      y = road(x) - 1.35;
    abox(out, 'steel', [x - 0.35, TIE + 0.1, -PLANE + 0.5], [x + 0.35, y, PLANE - 0.5], GREEN_SHADE, { bottom: true });
    if (detail === 3) for (const s of [-1, 1]) abox(out, 'steel', [x - 0.3, TIE + 1.8, s * PLANE - 0.3], [x + 0.3, y + 0.35, s * PLANE + 0.3], GREEN);
    if (i === 48 || detail < 3) continue;
    const m = px(i + 1),
      b = i % 2;
    for (const s of [-1, 1]) bar(out, 'steel', [x, TIE + 0.35, b ? 0 : s * (PLANE - 0.5)], [m, TIE + 0.35, b ? s * (PLANE - 0.5) : 0], 0.4, 0.4, GREEN, 3);
  }
}

// ---------------------------------------------------------------- the roads
const HERMITE = [[-1510, 13.9], [-1300, 19.9], [-1100, 25.1], [-900, 29.4], [-700, 32.4], [-500, 34], [-274.3, 34.7], [0, 34.9], [274.3, 34.7], [450, 33.6], [650, 31], [835, 27.9], [957, 25.3], [1100, 21.9], [1200, 19.4]];
/** Height of the Interstate's road over the river: level at the arches, falling to the abutments. */
export function road(x) {
  const P = HERMITE;
  let i = 1;
  while (i < P.length - 1 && P[i][0] < x) i++;
  const slope = (k) => {
    const [a, b] = [P[Math.max(k - 1, 0)], P[Math.min(k + 1, P.length - 1)]];
    return (b[1] - a[1]) / (b[0] - a[0]);
  };
  const [a, b] = [P[i - 1], P[i]],
    w = b[0] - a[0],
    t = (x - a[0]) / w;
  return (1 + 2 * t) * (1 - t) * (1 - t) * a[1] + t * (1 - t) * (1 - t) * w * slope(i - 1) + t * t * (3 - 2 * t) * b[1] + t * t * (t - 1) * w * slope(i);
}
/** Ends of the model on the Interstate. */
export const WEST = -1502,
  EAST = 1187;
/** The Interstate's edges (z, north and south); two entries at one x are a step, where a ramp's own deck takes over. */
const EDGES = [[WEST, -13.5, 13.5], [274.3, -13.5, 13.5], [308, -15.2, 15.6], [380, -17, 19], [420, -18, 22], [460, -19.2, 25.5], [460, -19.2, 14.5], [470, -19.5, 14.5], [470, -11, 14.5], [660, -11, 14.2], [690, -10.5, 11.2], [720, -10.5, 10.8], [EAST, -10.5, 10.5]];
const edge = (x, q) => {
  let i = 1;
  while (i < EDGES.length - 1 && EDGES[i][0] <= x) i++;
  const [a, b] = [EDGES[i - 1], EDGES[i]],
    t = b[0] === a[0] ? 0 : (x - a[0]) / (b[0] - a[0]);
  return a[q] + (b[q] - a[q]) * t;
};
const section = (x, a, b, y) => ({ L: [x, a], R: [x, b], y });
/** Cross sections of the Interstate, about `d` metres apart. */
export function main(d) {
  const marks = [WEST, -1135, -SPAN, 0, SPAN, 308, 380, 420, 460, 470, 540, 660, 690, 835, 957, 1066, EAST],
    out = [];
  for (let i = 1; i < marks.length; i++) {
    const [a, b] = [marks[i - 1], marks[i]],
      n = Math.max(1, Math.round((b - a) / d));
    for (let q = 0; q < n; q++) {
      const x = a + ((b - a) * q) / n;
      if (q === 0 && (x === 460 || x === 470)) out.push(section(x, -19.2 - (x === 470 ? 0.3 : 0), x === 460 ? 25.5 : 14.5, road(x)));
      out.push(section(x, edge(x, 1), edge(x, 2), road(x)));
    }
  }
  out.push(section(EAST, edge(EAST, 1), edge(EAST, 2), road(EAST)));
  return out;
}
/** Cross sections of a curved ramp from its middle line [x, z, half width, height], about `d` metres apart. */
function bend(points, d) {
  const mids = [];
  const at = (i, t, c) => {
    const [a, b, e, f] = [points[Math.max(i - 1, 0)], points[i], points[i + 1], points[Math.min(i + 2, points.length - 1)]].map((p) => p[c]);
    return 0.5 * (2 * b + (e - a) * t + (2 * a - 5 * b + 4 * e - f) * t * t + (3 * b - a - 3 * e + f) * t * t * t);
  };
  const lin = (i, t, c) => points[i][c] + (points[i + 1][c] - points[i][c]) * t;
  let carry = 0;
  for (let i = 0; i + 1 < points.length; i++) {
    const l = Math.hypot(points[i + 1][0] - points[i][0], points[i + 1][1] - points[i][1]);
    // Few points where the coarse levels need few: marks closer than half a step are passed over.
    carry += l;
    if (i > 0 && carry - l > 0 && carry - l < d * 0.5) {
      // keep the running length and leave this mark out
    } else {
      mids.push([at(i, 0, 0), at(i, 0, 1), points[i][2], points[i][3]]);
      carry = l;
    }
    const n = Math.round(l / d);
    for (let q = 1; q < n; q++) mids.push([at(i, q / n, 0), at(i, q / n, 1), lin(i, q / n, 2), lin(i, q / n, 3)]);
    if (n > 1) carry = l / n;
  }
  mids.push(points.at(-1));
  return mids.map(([x, z, h, y], i) => {
    const [a, b] = [mids[Math.max(i - 1, 0)], mids[Math.min(i + 1, mids.length - 1)]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    return { L: [x - n[0] * h, z - n[1] * h], R: [x + n[0] * h, z + n[1] * h], y };
  });
}
/** Straight cross sections given one by one, with more between them where they stand far apart. */
function straight(list, d) {
  const out = [];
  for (let i = 0; i + 1 < list.length; i++) {
    const [a, b] = [list[i], list[i + 1]],
      n = Math.max(1, Math.round(Math.hypot(b.L[0] - a.L[0], b.L[1] - a.L[1]) / d));
    for (let q = 0; q < n; q++) out.push({ L: mix(a.L, b.L, q / n), R: mix(a.R, b.R, q / n), y: a.y + ((b.y - a.y) * q) / n });
  }
  out.push(list.at(-1));
  return out;
}
const m = (x) => road(x);
const FORK = { L: [742.2, 70.2], R: [733.8, 83.8], M: [738, 77], y: 25.5 };
/** The ramps at Memphis. `free` tells from where on an edge has its own barrier (by x: outside it the deck joins another). */
export const DECKS = {
  // From Jackson Avenue and Riverside Drive onto the westbound road.
  north: { sections: (d) => straight([section(470, -19.5, -11, m(470)), section(500, -21.5, -11, m(500)), section(525, -24, -11.4, m(525)), section(540, -25.5, -13.2, 32.5), section(580, -30.5, -18, 31.8), section(600, -34.5, -22, 31.4), section(620, -40, -27, 30.9), section(640, -46, -32.5, 30.4), section(660, -56, -38, 29.8), section(677, -66, -41.5, 29.3)], d), free: { R: [525, 1e9] }, ends: [false, false] },
  jackson: { sections: (d) => [section(677, -66, -50.5, 29.3), ...bend([[700, -67.5, 7, 28.5], [720, -76.5, 7, 27.7], [745, -88, 6.4, 26.6], [787, -108, 5.3, 24.7], [822.6, -125.5, 5.3, 23], [891, -157, 5.3, 19.6], [915, -166, 5.3, 18.4], [932, -169, 5.3, 17.6], [960, -169.4, 5.3, 16.3], [973, -168.5, 5.3, 15.7]], d)], free: { L: [[-1e9, 742], [800, 1e9]] }, ends: [false, true] },
  riversideOn: { sections: (d) => [section(677, -50.5, -41.5, 29.3), ...bend([[700, -52.5, 4.6, 28.2], [720, -57.5, 4.5, 27.1], [736, -59.6, 4.5, 26.2], [762, -60, 4.5, 24.8], [780, -57.5, 4.5, 23.8], [796, -51, 4.5, 22.9], [810, -41, 4.5, 21.9], [823, -27.5, 4.5, 20.8], [831, -12, 4.5, 19.9], [834.5, 2.6, 4.5, 19.3], [835, 15, 4.5, 18.7], [830, 51.6, 4.5, 16.8], [823, 82, 4.5, 15.2]], d), { L: [826.5, 113], R: [807.8, 108.5], y: 13.7 }, { L: [811, 142.2], R: [801.5, 139.8], y: 12.4 }], free: {}, ends: [false, true] },
  // From the westbound road to Riverside Drive, under both.
  riversideOff: { sections: (d) => [{ L: [EAST, -10.5], R: [EAST, -13], y: m(EAST) }, { L: [1150, -10.5], R: [1150, -19.5], y: m(1150) }, { L: [1100, -13], R: [1100, -25], y: m(1100) }, ...bend([[1066, -24, 5, 22.3], [1034, -28.3, 4.8, 22.5], [1000, -35, 4.7, 22.6], [965, -44, 4.6, 22.1], [929, -52.2, 4.5, 20.4], [917, -53.7, 4.5, 19.7], [905, -53.4, 4.5, 19], [895.6, -52.2, 4.5, 18.4], [884.6, -49.3, 4.5, 17.7], [869.7, -43.4, 4.5, 16.7], [860, -37.3, 4.5, 16], [849, -28.3, 4.5, 15.1], [840, -18.3, 4.5, 14.3], [829.7, -3.7, 4.5, 13.4], [823, 11.6, 4.5, 13], [808, 60, 4.5, 12.6], [792, 113, 4.5, 12.1], [776, 160, 4.5, 11.5], [762, 202, 4.5, 11]], d)], free: { L: [[-1e9, 1108]] }, ends: [true, true] },
  // From Riverside Drive onto the eastbound road.
  // Drawn 3 to 4 m north of the map's line where it bends, clear of the convention centre's mapped corner.
  frontOn: { sections: (d) => [{ L: [817.4, 110.8], R: [826.5, 113], y: 13.7 }, ...bend([[831, 96.7, 4.4, 14.6], [840, 84.5, 4.4, 15.5], [849, 74.8, 4.4, 16.3], [857, 64.5, 4.4, 17.1], [867.7, 53, 4.4, 18], [880, 41.3, 4.4, 19], [894.5, 32.7, 4.4, 20], [910, 27.5, 4.4, 21], [925, 25, 4.4, 21.8], [937, 24, 4.4, 22.3], [956, 23, 4.4, 22.8], [1030, 20, 4.6, 22.7], [1080, 17.5, 4.8, 22.2]], d), section(1105, 11.2, 21.4, m(1105)), section(1150, 10.5, 19.5, m(1150)), section(EAST, 10.5, 16.5, m(EAST))], free: { L: [[-1e9, 1100]] }, ends: [false, true] },
  // Exit 1, with its fork to Riverside Drive and Front Street.
  south: { sections: (d) => [...straight([section(460, 14.5, 25.5, m(460)), section(470, 15.5, 26.5, m(470)), section(500, 20, 31, 32.6), section(530, 25.5, 36, 32), section(555, 29.5, 42, 31.4), section(580, 31, 46, 30.7), section(600, 31.5, 49, 30.2), section(620, 32, 52, 29.6), section(634, 32.5, 54, 29.2)], d), section(634, 41, 54, 29.2), section(660, 46, 58.5, 28.4), ...bend([[682, 56.4, 6.2, 27.6], [700, 60.5, 6.2, 27], [712, 64.5, 6.4, 26.6], [724, 69.5, 7, 26.1]], d), FORK], free: { L: [470, 1e9] }, ends: [false, false] },
  riversideExit: { sections: (d) => [{ L: FORK.M, R: FORK.R, y: FORK.y }, ...bend([[751.5, 94, 4.3, 24.9], [762, 108, 4.3, 24.3], [769, 122, 4.3, 23.5], [775, 139, 4.3, 22.2], [778.5, 156, 4.3, 20.9], [779, 174, 4.3, 19.7], [777, 190, 4.3, 18.6], [769, 215, 4.3, 16.9], [755, 257, 4.3, 13.9]], d)], free: {}, ends: [false, true] },
  frontExit: { sections: (d) => [{ L: FORK.L, R: FORK.M, y: FORK.y }, ...bend([[757, 84, 4.7, 24.9], [777, 97, 4.7, 24.1], [806, 117.8, 4.7, 22.8], [824, 133.7, 4.7, 21.8], [835, 141.8, 4.7, 21.2], [855.5, 154.2, 4.7, 20.1], [880.5, 165.2, 4.7, 18.9]], d)], free: {}, ends: [false, true] },
  // The two stubs of a ramp that was given up.
  stubNorth: { sections: (d) => straight([section(745, -98, -96.6, 26.7), section(770, -115, -106.6, 26.4), section(797, -133, -120.5, 26)], d), free: { R: [1e9, 1e9] }, ends: [false, true], stub: true },
  stubSouth: { sections: (d) => straight([section(634, 32.5, 41, 29.2), section(660, 29.5, 38, 29), section(700, 24, 32, 28.7)], d), free: {}, ends: [false, true], stub: true },
};

/** Draws one deck: slab, parapets, painted lines and the girders below. */
function deck(out, list, { free = {}, ends = [true, true], median = false, stub = false, beams, depth = 2 }, detail) {
  const reach = (p) => Math.hypot(p.R[0] - p.L[0], p.R[1] - p.L[1]);
  /** A point of a cross section: `d` metres from its left edge (or from its right one, below zero; -0 is the right edge). */
  const at = (p, f, y) => {
    const w = reach(p),
      d = f(p, w);
    return [p.L[0] + ((p.R[0] - p.L[0]) * d) / w, p.y + y, p.L[1] + ((p.R[1] - p.L[1]) * d) / w];
  };
  const left = (d) => () => d,
    right = (d) => (p, w) => w - d,
    middle = (d) => (p) => d - p.L[1];
  const spans = (test, fn) => {
    for (let i = 1; i < list.length; i++) {
      const [p, q] = [list[i - 1], list[i]];
      if (Math.hypot(p.L[0] - q.L[0], p.L[1] - q.L[1]) + Math.hypot(p.R[0] - q.R[0], p.R[1] - q.R[1]) < 0.01) continue;
      if (Math.abs(p.L[0] - q.L[0]) < 0.01 && Math.abs(p.R[0] - q.R[0]) < 0.01 && Math.abs(p.y - q.y) < 1e-6 && Math.abs(p.L[0] - p.R[0]) < 0.01) continue; // a step
      if (test(p, q)) fn(p, q);
    }
  };
  const all = () => true;
  const level = (f, g, y, up, key, color, test = all) => spans(test, (p, q) => face(out, key, [at(p, f, y), at(q, f, y), at(q, g, y), at(p, g, y)], [0, up, 0], color));
  const upright = (f, y0, y1, d, key, color, test = all) =>
    spans(test, (p, q) => {
      const n = sub([p.R[0], 0, p.R[1]], [p.L[0], 0, p.L[1]]);
      face(out, key, [at(p, f, y0), at(q, f, y0), at(q, f, y1), at(p, f, y1)], n.map((v) => v * d), color);
    });
  const ranges = (e) => (free[e] === undefined ? [[-1e9, 1e9]] : Array.isArray(free[e][0]) ? free[e] : [free[e]]);
  const has = (e) => (p, q) => {
    const x = (p[e][0] + q[e][0]) / 2;
    return ranges(e).some(([a, b]) => x > a && x < b);
  };
  const slab = detail > 1 ? -0.75 : -depth;
  level(left(0), right(0), 0, 1, 'road', detail > 1 ? SHOULDER : ROAD);
  level(left(0), right(0), slab, -1, 'concrete', SOFFIT);
  const side = detail > 1 ? FASCIA : beams === 'steel' ? GREEN : FASCIA;
  for (const [f, d, e] of [[left(0), -1, 'L'], [right(0), 1, 'R']]) upright(f, slab, detail < 2 ? 0.9 : 0, d, detail > 1 ? 'concrete' : beams === 'steel' ? 'steel' : 'concrete', side, detail < 2 ? all : has(e));
  const cap = (p, d, f, g, y0, y1, color, key = 'concrete') => {
    const t = unit(cross([0, 1, 0], sub([p.R[0], 0, p.R[1]], [p.L[0], 0, p.L[1]])));
    face(out, key, [at(p, f, y0), at(p, g, y0), at(p, g, y1), at(p, f, y1)], t.map((v) => v * d), color);
  };
  const closed = [[list[0], -1, ends[0]], [list.at(-1), 1, ends[1]]].filter((e) => e[2]);
  for (const [p, d] of closed) cap(p, d, left(0), right(0), slab, 0, FASCIA);
  if (detail === 0) return;
  // Parapets on both edges and along the middle.
  const walls = [[left(0), left(0.45), 'L'], [right(0.45), right(0), 'R'], ...(median ? [[middle(-0.75), middle(-0.15), 'M']] : [])].slice(detail === 1 ? 2 : 0);
  for (const [f, g, e] of walls) {
    const test = e === 'M' ? all : has(e),
      h = e === 'M' ? 1.05 : detail === 3 ? 0.75 : 0.95;
    upright(f, 0, h, -1, 'concrete', BARRIER, test);
    upright(g, 0, h, 1, 'concrete', BARRIER, test);
    level(f, g, h, 1, 'concrete', BARRIER, test);
    for (const [p, d] of closed) cap(p, d, f, g, 0, h, BARRIER);
    if (detail === 3 && e !== 'M') {
      const rail = e === 'L' ? [left(0.12), left(0.32)] : [right(0.32), right(0.12)];
      upright(rail[0], 0.9, 1.04, -1, 'steel', LAMP, test);
      upright(rail[1], 0.9, 1.04, 1, 'steel', LAMP, test);
      level(rail[0], rail[1], 1.04, 1, 'steel', LAMP, test);
      level(rail[0], rail[1], 0.9, -1, 'steel', LAMP, test);
    }
  }
  if (detail < 2) return;
  if (!stub) {
    const LANES = median ? [[middle(-13), middle(-1.8), 3], [middle(0.9), middle(12.6), 3]] : [[left(1.6), right(1.4), 0]];
    const inside = median ? (p) => p.L[0] > 600 : all;
    for (const [f, g, lanes] of LANES) {
      const clip = (h, s) => (p, w) => (median && p.L[0] > 464 ? Math.max(1.2, Math.min(w - 1.2, h(p, w))) : h(p, w)) + s;
      level(clip(f, 0), clip(g, 0), 0.05, 1, 'road', ROAD);
      const near = median && f === LANES[0][0];
      level(clip(f, 0), clip(f, 0.18), 0.1, 1, 'paint', median ? (near ? WHITE : YELLOW) : YELLOW);
      level(clip(g, -0.18), clip(g, 0), 0.1, 1, 'paint', median && near ? YELLOW : WHITE);
      if (detail < 3) continue;
      const n = lanes || 2;
      spans(all, (p, q) => {
        const long = Math.hypot(q.L[0] - p.L[0], q.L[1] - p.L[1]),
          count = Math.max(1, Math.round(long / 12.2));
        for (let l = 1; l < n; l++)
          for (let c = 0; c < count; c++) {
            const lane = (s) => (r, w) => clip(f, 0)(r, w) + ((clip(g, 0)(r, w) - clip(f, 0)(r, w)) * l) / n + s;
            const pt = (t, s) => mix(at(p, lane(s), 0.1), at(q, lane(s), 0.1), t);
            const [t0, t1] = [(c + 0.3) / count, (c + 0.6) / count];
            face(out, 'paint', [pt(t0, -0.09), pt(t1, -0.09), pt(t1, 0.09), pt(t0, 0.09)], [0, 1, 0], WHITE);
          }
      });
    }
    void inside;
  }
  if (!beams || (detail === 2 && beams === 'low')) return;
  // Girders: two deep plate girders under the long spans, rows of lower ones elsewhere.
  const rows = beams === 'steel' ? [0.15, 0.85] : detail === 3 ? [0.12, 0.37, 0.63, 0.88] : [0.14, 0.86],
    color = beams === 'steel' ? GREEN : GREEN_SHADE;
  for (const r of rows) {
    const f = (e) => (p, w) => w * r + e,
      half = beams === 'steel' ? 0.4 : 0.28;
    upright(f(-half), -depth, slab, -1, 'steel', color);
    upright(f(half), -depth, slab, 1, 'steel', color);
    level(f(-half), f(half), -depth, -1, 'steel', color);
    for (const [p, d] of closed) cap(p, d, f(-half), f(half), -depth, slab, color, 'steel');
  }
  if (beams !== 'steel' || detail < 3) return;
  spans(all, (p) => {
    const a = at(p, (q, w) => w * rows[0], -1.7),
      b = at(p, (q, w) => w * rows[1], -1.7);
    bar(out, 'steel', a, b, 0.4, 1.4, GREEN_SHADE, 4);
  });
}

// ---------------------------------------------------------------- the piers
/** One of the three river piers of the arches: two great columns with flared capitals and the wall between them. */
function riverPier(out, x, wall, detail) {
  const n = [4, 8, 14, 28][detail],
    foot = -9;
  for (const s of [-1, 1]) {
    const z = s * PLANE,
      half = Math.PI / n;
    if (detail < 2) lathe(out, 'concrete', [x, z], [[foot, 3, 3], [30.6, 3, 3]], n, PIER, { capTop: true, rotation: half });
    else {
      lathe(out, 'concrete', [x, z], [[foot, 3.05, 3.05], [24.6, 2.7, 2.7]], n, PIER, { rotation: half });
      lathe(out, 'concrete', [x, z], [[24.6, 2.7, 2.7], [26.2, 3.6, 3.6], [30.4, 3.6, 3.6]], n, CAPITAL, { capTop: true, rotation: half });
      abox(out, 'steel', [x - 1.1, 30.4, z - 0.9], [x + 1.1, TIE, z + 0.9], GREEN_SHADE);
    }
  }
  if (detail === 0 && wall < 20) return;
  const t = 2.1;
  abox(out, 'concrete', [x - t, foot, -PLANE + 1], [x + t, wall, PLANE - 1], PIER);
  if (detail < 2) return;
  if (wall > 20) {
    // The walls of the seismic retrofit stand to the capitals, with buttresses and a ledge.
    for (const s of [-1, 1]) for (const z of [-5.4, 5.4]) abox(out, 'concrete', [x + (s < 0 ? -t - 0.7 : t), foot, z - 0.9], [x + (s < 0 ? -t : t + 0.7), wall - 1.6, z + 0.9], COLUMN);
    for (const s of [-1, 1]) abox(out, 'concrete', [x + (s < 0 ? -t - 0.9 : t), foot, -PLANE + 2], [x + (s < 0 ? -t : t + 0.9), 8.4, PLANE - 2], PIER);
  } else abox(out, 'concrete', [x - t - 0.25, wall, -PLANE + 1.4], [x + t + 0.25, wall + 0.9, PLANE - 1.4], CAPITAL);
}
/** Two round columns under a deck at cross section `p`, with a cap beam, or without one under two girders. */
function pier(out, p, { r = 1.2, foot = 2, under = 2, girders = false, wall = 0, count = 2, beam: w0 = true }, detail) {
  const w = [p.R[0] - p.L[0], p.R[1] - p.L[1]],
    l = Math.hypot(...w),
    u = [w[0] / l, w[1] / l],
    v = [-u[1], u[0]];
  const pt = (d, y) => [p.L[0] + u[0] * d, y, p.L[1] + u[1] * d];
  const high = p.y - under,
    beam = girders ? 0 : detail > 0 ? 1.7 : 1.7;
  const seats = girders ? [l * 0.15, l * 0.85] : count === 1 ? [l / 2] : Array.from({ length: count }, (_, i) => l * (0.2 + (0.6 * i) / (count - 1)));
  const n = [3, 4, girders ? 8 : 5, girders ? 20 : 14][detail];
  for (const d of detail === 0 && !girders ? [l / 2] : seats) {
    const c = pt(d, 0),
      k = detail === 0 ? 1.4 : 1;
    if (girders && detail > 1) {
      lathe(out, 'concrete', [c[0], c[2]], [[foot, r * 1.06, r * 1.06], [high - 3.2, r, r]], n, PIER);
      lathe(out, 'concrete', [c[0], c[2]], [[high - 3.2, r, r], [high - 2.6, r * 1.22, r * 1.22], [high, r * 1.22, r * 1.22]], n, CAPITAL, { capTop: true });
    } else lathe(out, 'concrete', [c[0], c[2]], [[foot, r * k, r * k], [high - beam, r * k, r * k]], n, girders ? PIER : COLUMN, girders ? { capTop: true } : {});
  }
  const block = (d0, d1, h, y0, y1, color) => {
    const c = [[d0, -h], [d1, -h], [d1, h], [d0, h]].map(([d, e]) => [p.L[0] + u[0] * d + v[0] * e, p.L[1] + u[1] * d + v[1] * e]);
    const mid = [(c[0][0] + c[2][0]) / 2, (c[0][1] + c[2][1]) / 2];
    for (let q = 0; q < 4; q++) {
      const [a, b] = [c[q], c[(q + 1) % 4]];
      face(out, 'concrete', [[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], [(a[0] + b[0]) / 2 - mid[0], 0, (a[1] + b[1]) / 2 - mid[1]], color);
    }
    face(out, 'concrete', c.map((q) => [q[0], y1, q[1]]), [0, 1, 0], color);
    face(out, 'concrete', c.map((q) => [q[0], y0, q[1]]), [0, -1, 0], color);
  };
  if (!girders && (detail > 1 || (detail === 1 && w0))) block(l * 0.03, l * 0.97, r * 1.15, high - beam, high, COLUMN);
  if (wall && detail > 1) block(seats[0], seats.at(-1), r * 0.7, foot, wall, PIER);
}
/** Where the Interstate stands: [x, kind]. */
const LONG = [-396.2, -518.2, -640.1],
  LAND = [-742.7, -845.3, -948, -1050.6, -1135];
// The last one but the abutment stands clear of the track under the west end.
const BENTS = Array.from({ length: 16 }, (_, i) => -1156.7 - 21.7 * i - (i === 15 ? 9 : 0));
export const EASTERN = [326, 402, 470, 546, 621, 690, 735, 769, 853, 897, 930, 999, 1039, 1075, 1120, 1160];
/** Piers of the ramps, by points on their middle lines. */
export const RAMP_PIERS = {
  north: [[544, -20], [612, -31]],
  jackson: [[700, -68], [723, -78], [754, -92], [797, -113], [839, -133], [898, -160], [927, -169], [953, -169]],
  riversideOn: [[703, -53], [743, -60], [784, -56], [829, 56], [824, 77]],
  riversideOff: [[1056, -25], [1015, -32], [943, -49], [917, -54], [885, -49], [860, -37], [809, 56], [799, 90]],
  frontOn: [[846, 78], [887, 37], [906, 29], [933, 24], [1002, 21], [1040, 20], [1069, 18]],
  south: [[547, 34], [616, 42], [692, 59], [712, 65]],
  riversideExit: [[759, 104], [779, 182], [771, 210], [761, 240]],
  frontExit: [[765, 89], [786, 104], [848, 150], [867, 160]],
  stubNorth: [[784, -119]],
  stubSouth: [[696, 29]],
};
const near = (list, x, z) => list.reduce((best, p) => {
  const c = [(p.L[0] + p.R[0]) / 2, (p.L[1] + p.R[1]) / 2],
    d = Math.hypot(c[0] - x, z === undefined ? 0 : c[1] - z);
  return d < best.d ? { d, p } : best;
}, { d: 1e9 }).p;
function piers(out, detail) {
  for (const [x, wall] of [[-SPAN, 29.6], [0, 11.4], [SPAN, 29.6]]) riverPier(out, x, wall, detail);
  const fine = main(3);
  for (const x of LONG) pier(out, near(fine, x), { r: 2.3, foot: -9, under: 5, girders: true, wall: 9 }, detail);
  for (const [i, x] of LAND.entries()) if (detail > 0 || i === 2) pier(out, near(fine, x), { r: 1.9, foot: 0, under: 4.4, girders: true, wall: 6 }, detail);
  if (detail > 0) BENTS.forEach((x, i) => {
    if (detail === 1 && i % 3) return;
    pier(out, near(fine, x), { r: 0.6, foot: 0.5, under: 2, count: [0, 2, 2, 5][detail] }, detail);
  });
  EASTERN.forEach((x, i) => {
    if (detail === 0 && i % 3 !== 1) return;
    if (detail === 1 && i % 2) return;
    pier(out, near(fine, x), { r: x < 700 ? 1.75 : 1.4, foot: x < 640 ? -6 : 4, under: x < 700 ? 3.4 : 2.8, wall: x < 640 ? 8 : 0 }, detail);
  });
  if (detail === 0) return;
  for (const [name, points] of Object.entries(RAMP_PIERS)) {
    const list = DECKS[name].sections(4);
    points.forEach(([x, z], i) => {
      if (detail === 1 && i % 2) return;
      const p = near(list, x, z),
        w = Math.hypot(p.R[0] - p.L[0], p.R[1] - p.L[1]);
      pier(out, p, { r: w > 11 ? 1.1 : 0.95, foot: x < 640 ? -6 : 4, under: detail === 1 ? 0.5 : 2, count: detail === 1 ? 1 : w > 8 ? 2 : 1, beam: false }, detail);
    });
  }
}

/** Lamps outside the parapets and the sign gantry before the exit. */
function furniture(out, detail) {
  if (detail < 3) return;
  const fine = main(3);
  for (let x = WEST + 25, i = 0; x < EAST; x += 48, i++) {
    const p = near(fine, x),
      s = i % 2 ? 1 : -1,
      z = Math.abs(x) < SPAN ? s * 13.3 : s < 0 ? p.L[1] + 0.25 : p.R[1] - 0.25,
      y = p.y;
    bar(out, 'steel', [x, y + 0.7, z], [x, y + 11, z], 0.2, 0.2, LAMP, 3);
    bar(out, 'steel', [x, y + 11, z], [x, y + 11.9, z - s * 3.2], 0.16, 0.16, LAMP, 3);
  }
  const g = near(fine, 378),
    [a, b, y] = [g.L[1] + 0.2, g.R[1] - 0.2, g.y];
  for (const z of [a, b]) bar(out, 'steel', [378, y, z], [378, y + 8.6, z], 0.35, 0.35, LAMP, 4);
  for (const [dx, dy] of [[-0.5, 6.9], [0.5, 6.9], [-0.5, 8.3], [0.5, 8.3]]) bar(out, 'steel', [378 + dx, y + dy, a], [378 + dx, y + dy, b], 0.16, 0.16, LAMP, 3);
  for (const [z, w] of [[4.6, 5.4], [12.4, 5]]) abox(out, 'paint', [377.15, y + 5.9, z - w / 2], [377.4, y + 9, z + w / 2], SIGN, { bottom: true });
}

/** Leaves out cross sections that stand closer than `d` to the one kept before, for the coarser levels. */
function thinned(list, d) {
  const mid = (p) => [(p.L[0] + p.R[0]) / 2, (p.L[1] + p.R[1]) / 2],
    apart = (p, q) => Math.hypot(mid(p)[0] - mid(q)[0], mid(p)[1] - mid(q)[1]);
  const kept = [list[0]];
  for (const p of list.slice(1, -1)) if (apart(p, kept.at(-1)) >= d && apart(p, list.at(-1)) >= d * 0.6) kept.push(p);
  return [...kept, list.at(-1)];
}
function roads(out, detail) {
  const whole = main([420, 95, 110, 22][detail]),
    least = [150, 60, 30, 0][detail];
  const part = (a, b, d) => {
    const list = whole.filter((p) => p.L[0] >= a - 0.01 && p.L[0] <= b + 0.01);
    return detail < 2 ? thinned(list, d) : list;
  };
  const kind = { median: true };
  deck(out, part(WEST, -1135, 200), { ...kind, ends: [true, false], beams: 'low', depth: 2 }, detail);
  deck(out, part(-1135, -SPAN, [300, 95][detail]), { ...kind, ends: [true, true], beams: 'steel', depth: 5 }, detail);
  deck(out, part(-SPAN, SPAN, 260), { ...kind, ends: [false, false], depth: 1.4 }, detail);
  deck(out, part(SPAN, EAST, [180, 40][detail]), { ...kind, ends: [true, true], beams: 'steel', depth: 3.2, free: { L: [[-1e9, 470], [525, 1108]], R: [[-1e9, 460], [469, 1100]] } }, detail);
  if (detail === 3) for (const s of [-10.5, -7.5, -4.5, -1.5, 1.5, 4.5, 7.5, 10.5]) abox(out, 'steel', [-SPAN, road(0) - 1.55, s - 0.2], [SPAN, road(0) - 0.8, s + 0.2], GREEN_SHADE, { bottom: true });
  for (const [, ramp] of Object.entries(DECKS)) {
    if (detail === 0 && ramp.stub) continue;
    const list = ramp.sections([60, 45, 40, 11][detail]);
    deck(out, detail < 3 ? thinned(list, least) : list, { ...ramp, beams: 'low', depth: 2 }, detail);
  }
}

export function build(out, detail) {
  arches(out, detail);
  floor(out, detail);
  roads(out, detail);
  piers(out, detail);
  furniture(out, detail);
}
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['paint', 'steel', 'road', 'concrete'] });
export const raw = { skyline: (out) => build(out, 0), district: (out) => build(out, 1), street: (out) => build(out, 2), closeup: (out) => build(out, 3) };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
