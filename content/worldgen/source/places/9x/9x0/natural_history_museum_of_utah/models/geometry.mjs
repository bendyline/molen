/** Rio Tinto Center: folded copper upper storeys that overhang ribbed walls, concrete and glass on a hillside. */
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_boardformed', roughness: 0.91 },
  copper: { slot: 'wall', graph: 'metal_copper', roughness: 0.73, metallic: 0.15 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.81 },
  seam: { slot: 'trim', graph: 'metal_painted', roughness: 0.71 },
  glazing: { slot: 'window', localRef: 'palette:#8197a0', name: 'Canyon glass', roughness: 0.34 },
};

const copper = ['8f6a68', '856163', '97706d'].map(rgb);
const course = ['918a94', '6d5f66', 'a59da8', '52393a'].map(rgb);
const shade = rgb('4b3a34');
const fold = rgb('3f2822');
const ribbed = rgb('8f8a85');
const rib = rgb('a8a39c');
const concrete = rgb('b5aa9b');
const roofing = rgb('867e71');
const glazing = rgb('86a9c9');
const mullion = rgb('6f8496');
const night = rgb('39424a');
const steel = rgb('3d3a39');
const canvas = rgb('e6dfce');

/** Heights below count from the anchor on the slope; the model counts from the forecourt. */
const LIFT = 8.8;
/** Level of the public terrace before the west front, and of the hidden foot. */
const TERRACE = -5.5;
const FOOT = -12;
/** Depth of the recess under the jutting copper head. */
const deepEnd = -2.3;

// Plan in meters: x to the south, z to the west. The corners lie on the mapped outline; the last
// number is the height of the roof edge.
const P0 = [-35.957, 56.537, 7.4];
const P1 = [-44.551, 40.254, 8.5];
const W1 = [14.926, 31.887, 7.5];
const S1 = [23.972, 28.268, 7.4];
const C = [30.078, 34.374, 7.5];
const SE = [74.177, -9.725, 10.2];
const E1 = [-21.484, -12.212, 12];
const E5 = [17.187, -28.269, 12.5];
/** Roof edge of the long west front, along its length. */
const crest = [
  [0, 7.4],
  [0.265, 7.7],
  [0.486, 7.7],
  [0.723, 8],
  [0.82, 7.45],
  [1, 7.5],
];
/** Roof edge and lower copper edge of the south-west side, along its length. */
const southCrest = [
  [0, 7.5],
  [0.103, 8.8],
  [0.297, 10.3],
  [0.563, 11.2],
  [1, 10.2],
];
const southHem = [
  [0, 3.9],
  [0.136, 1.2],
  [0.15, -2.4],
  [0.38, -2.4],
  [0.381, -0.2],
  [0.93, 1.1],
  [1, 6.1],
];
const north = [
  [-44.551, 40.254, 9],
  [-58.798, 47.265, 9.5],
  [-66.261, 30.304, 10],
  [-70.784, 32.565, 10],
  [-78.925, 16.735, 10.5],
  E1,
];
const east = [
  E1,
  [-7.236, -18.318, 13],
  [-5.427, -20.127, 13],
  [6.559, -21.258, 13],
  [8.82, -23.293, 13],
  [11.082, -25.329, 13],
  E5,
];
const south = [
  SE,
  [64, -20.58, 10.5],
  [54.05, -12.212, 11],
  [42.29, -25.329, 11.5],
  [45.682, -29.625, 11.5],
  [35.958, -40.254, 12],
  E5,
];
/** Raised roof over the central hall; its long side looks to the south-west. */
const lantern = [
  [2.8, 17.6, 11.8],
  [5.4, 17.4, 12.9],
  [20.4, 2.9, 12.9],
  [34, -10.6, 13.4],
  [24, -21, 13.4],
  [-5, 6, 11],
];
const drum = [
  [-5.427, -20.127],
  [-9.498, -21.484],
  [-12.89, -24.876],
  [-14.021, -31.209],
  [-11.533, -36.184],
  [-7.689, -39.35],
  [-2.94, -40.707],
  [2.94, -37.541],
  [5.88, -32.339],
  [5.88, -27.364],
  [4.297, -23.746],
  [6.559, -21.258],
];

/** A wall line from a to b; `inner` is any point behind it. d is measured outwards. */
function line(a, b, inner) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  let n = [uz, -ux];
  if (n[0] * (inner[0] - a[0]) + n[1] * (inner[1] - a[1]) > 0) n = [-n[0], -n[1]];
  return {
    length,
    n: [n[0], 0, n[1]],
    at: (t, y, d) => [a[0] + ux * t * length + n[0] * d, y, a[1] + uz * t * length + n[1] * d],
  };
}
function triangle(out, slot, pts, dir, color) {
  const n = normalFor(...pts);
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] >= 0 ? pts : [...pts].reverse();
  out.addTriangle(
    slot,
    'palette:#ffffff',
    p,
    normalFor(...p),
    // The real copper sheets are long and low, so their joints are drawn out along the wall.
    p.map((v) =>
      Math.abs(dir[1]) > 0.5
        ? [v[0], v[2]]
        : [(v[0] * dir[2] - v[2] * dir[0]) * (slot === 'copper' ? 0.3 : 1), v[1]],
    ),
    color,
  );
}
/** A flat piece of wall, given by its corners [along, height]. */
function sheet(out, slot, l, corners, d, color, back = false) {
  const flat = corners.flatMap(([t, y]) => [t * l.length, y]);
  const pts = corners.map(([t, y]) => l.at(t, y, d));
  const dir = back ? l.n.map((v) => -v) : l.n;
  const faces = earcut(flat);
  for (let i = 0; i < faces.length; i += 3)
    triangle(out, slot, faces.slice(i, i + 3).map((k) => pts[k]), dir, color);
}
const rect = (t0, t1, y0, y1) => [
  [t0, y0],
  [t1, y0],
  [t1, y1],
  [t0, y1],
];
/** Strip from depth d0 to d1 along two points of the wall: soffits, sills and returns. */
function ledge(out, slot, l, [t0, y0], [t1, y1], d0, d1, dir, color) {
  const p = [l.at(t0, y0, d0), l.at(t1, y1, d0), l.at(t1, y1, d1), l.at(t0, y0, d1)];
  triangle(out, slot, [p[0], p[1], p[2]], dir, color);
  triangle(out, slot, [p[0], p[2], p[3]], dir, color);
}
function roof(out, ring, y, slot, color, dir = [0, 1, 0]) {
  const faces = earcut(ring.flatMap(([x, z]) => [x, z]));
  for (let i = 0; i < faces.length; i += 3)
    triangle(
      out,
      slot,
      faces.slice(i, i + 3).map((k) => [ring[k][0], y ?? ring[k][2], ring[k][1]]),
      dir,
      color,
    );
}
const between = (points) => (t) => {
  const i = Math.max(1, points.findIndex(([u]) => u >= t));
  const [[a, ya], [b, yb]] = [points[i - 1], points[i]];
  return ya + ((yb - ya) * (t - a)) / (b - a);
};

/** Long lighter and darker courses in the copper, as the real sheets lie. */
function courses(out, tier, l, [t0, t1], low, high, seed) {
  if (tier < 2) return;
  const spacing = tier === 2 ? 1.1 : 0.6;
  let k = seed * 13 + 5;
  const next = () => {
    k = (k * 73 + 41) % 997;
    return k / 997;
  };
  const fits = (a, b, y) =>
    [0, 0.25, 0.5, 0.75, 1].every((s) => {
      const t = a + (b - a) * s;
      return y - 0.16 > low(t) && y + 0.3 < high(t);
    });
  for (let y = FOOT + 1; y < 17; y += spacing) {
    let t = t0 + (next() * 3) / l.length;
    while (t < t1) {
      const end = Math.min(t1 - 0.2 / l.length, t + (2.5 + next() * 7) / l.length);
      const tone = course[Math.floor(next() * course.length)];
      if (end > t && fits(t, end, y))
        sheet(out, 'copper', l, rect(t, end, y - 0.1, y + 0.1), 0.035, tone);
      t = end + (2 + next() * 9) / l.length;
    }
  }
}

const inM = [-10, 0];
const inS = [40, 0];
const FRONT = line(P0, W1, inM);
const GLASS = line(W1, S1, inM);
const HEAD = line(S1, C, inS);
const SOUTH = line(C, SE, inS);
const wall = (l, points, d) =>
  points.map(([t, y]) => {
    const p = l.at(t, y, d);
    return [p[0], p[2], y];
  });

/** Dark joints between the folded copper fields. */
function seams(out, tier, l, pairs) {
  if (tier === 0) return;
  const wide = 0.08 / l.length;
  for (const [a, b] of pairs)
    sheet(out, 'seam', l, [[a[0] - wide, a[1]], [a[0] + wide, a[1]], [b[0] + wide, b[1]], [b[0] - wide, b[1]]], 0.05, fold);
}
/** Panes of the tall lobby glass: joints up and across. */
function panes(out, tier, l, [t0, t1], top, d, color) {
  if (tier === 0) return;
  const n = Math.max(1, Math.round(((t1 - t0) * l.length) / 1.6));
  const w = 0.035 / l.length;
  for (let i = 0; i <= n; i++) {
    const t = t0 + ((t1 - t0) * i) / n;
    sheet(out, 'seam', l, rect(t - w, t + w, TERRACE, top(t)), d, color);
    if (tier < 2 || i === n) continue;
    const u = t0 + ((t1 - t0) * (i + 1)) / n;
    for (let k = 0; k < 7; k++) {
      const y = TERRACE + 0.9 + k * 1.15 + (i % 2) * 0.38;
      if (y + 0.03 < Math.min(top(t), top(u))) sheet(out, 'seam', l, rect(t, u, y - 0.03, y + 0.03), d - 0.005, color);
    }
  }
}

/** The long west front: three leaning copper fields over ribbed wall, concrete and tall glass. */
function westFront(out, tier) {
  const l = FRONT;
  const high = between(crest);
  const lean = (t) => 4 - (5.6 * t) / 0.293;
  const hem = between([
    [0.447, 0],
    [0.743, 2.25],
    [0.832, 2.65],
    [1, 3.3],
  ]);
  sheet(out, 'copper', l, [[0, 4], [0.293, -1.6], [0.298, TERRACE], [0.265, 7.7], [0, 7.4]], 0, copper[0]);
  sheet(out, 'copper', l, [[0.298, TERRACE], [0.42, TERRACE], [0.486, 7.7], [0.265, 7.7]], 0, copper[1]);
  sheet(out, 'copper', l, [[0.447, 0], [0.743, 2.25], [0.723, 8], [0.486, 7.7]], 0, copper[0]);
  sheet(out, 'copper', l, [[0.743, 2.25], [0.832, 2.65], [1, 3.3], [1, 7.5], [0.82, 7.45], [0.723, 8]], 0, copper[1]);
  courses(out, tier, l, [0, 0.262], lean, high, 1);
  courses(out, tier, l, [0.3, 0.418], () => TERRACE, high, 2);
  courses(out, tier, l, [0.488, 0.72], hem, high, 3);
  courses(out, tier, l, [0.746, 0.998], hem, high, 4);
  seams(out, tier, l, [
    [[0.298, TERRACE], [0.265, 7.7]],
    [[0.42, TERRACE], [0.486, 7.7]],
    [[0.743, 2.25], [0.723, 8]],
    [[0.935, 3.05], [0.935, 7.48]],
  ]);
  // Ribbed wall set back under the long diagonal, with open bays and windows below it.
  const back = -1;
  const start = 0.0106;
  const low = (t) => -1 - (1.6 * (t - start)) / 0.273;
  ledge(out, 'seam', l, [0, 4], [0.293, -1.6], 0, back, [0, -1, 0], shade);
  sheet(out, 'seam', l, [[start, low(start)], [0.283, low(0.283)], [0.283, lean(0.283)], [start, lean(start)]], back, ribbed);
  if (tier > 1)
    for (let i = 1; i < 26; i++) {
      const t = start + (0.268 * i) / 26;
      const w = (i % 4 === 0 ? 0.26 : 0.07) / l.length;
      sheet(out, 'seam', l, rect(t - w, t + w, low(t), lean(t + w) - 0.05), back + 0.05, rib);
    }
  ledge(out, 'seam', l, [start, low(start)], [0.188, low(0.188)], back, -6, [0, -1, 0], shade);
  sheet(out, 'glazing', l, rect(start, 0.188, TERRACE, low(start)), -6, night);
  sheet(out, 'glazing', l, rect(0.105, 0.14, TERRACE, -2.9), -5.95, glazing);
  sheet(out, 'glazing', l, [[0.188, TERRACE + 0.4], [0.283, TERRACE + 0.4], [0.283, low(0.283)], [0.188, low(0.188)]], back, glazing);
  sheet(out, 'base', l, rect(0.188, 0.283, FOOT, TERRACE + 0.4), back, concrete);
  sheet(out, 'base', l, [[0.283, FOOT], [0.298, FOOT], [0.298, TERRACE], [0.293, -1.6], [0.283, lean(0.283)]], back, concrete);
  ledge(out, 'copper', l, [0.298, TERRACE], [0.293, -1.6], 0, back, [-0.9, 0, 0.44], shade);
  for (const [a, b, c, d] of [
    [0.06, 0.09, 0.066, 0.088],
    [0.166, 0.188, 0.166, 0.188],
  ]) {
    sheet(out, 'base', l, [[a, TERRACE], [b, TERRACE], [d, low(d)], [c, low(c)]], back + 0.02, concrete);
    ledge(out, 'base', l, [a, TERRACE], [c, low(c)], back + 0.02, -6, [-0.9, 0, 0.44], concrete);
    ledge(out, 'base', l, [b, TERRACE], [d, low(d)], back + 0.02, d === c ? -6 : -3, [0.9, 0, -0.44], concrete);
  }
  if (tier > 1)
    for (const t of [0.212, 0.236, 0.26])
      sheet(out, 'seam', l, rect(t - 0.0008, t + 0.0008, TERRACE + 0.4, low(t)), back + 0.04, steel);
  // Concrete wall under the rising copper edge, with the window band of the terrace.
  const set = -0.6;
  const top = [[0.832, 2.65], [0.743, 2.25], [0.447, 0]];
  sheet(out, 'base', l, [[0.42, TERRACE], [0.832, TERRACE], ...top], set, concrete);
  ledge(out, 'seam', l, [0.42, TERRACE], [0.447, 0], 0, set, [0.9, 0, -0.44], shade);
  ledge(out, 'seam', l, [0.447, 0], [0.743, 2.25], 0, set, [0, -1, 0], shade);
  ledge(out, 'seam', l, [0.743, 2.25], [1, 3.3], 0, set, [0, -1, 0], shade);
  sheet(out, 'glazing', l, [[0.4245, TERRACE], [0.694, TERRACE], [0.694, -2.9], [0.433, -2.9]], set + 0.05, night);
  if (tier > 1)
    for (let i = 1; i < 9; i++) {
      const t = 0.433 + (0.261 * i) / 9;
      sheet(out, 'seam', l, rect(t - 0.0008, t + 0.0008, TERRACE, -2.9), set + 0.09, mullion);
    }
  // Tall lobby glass, with the hillside dark in its last panes.
  sheet(out, 'glazing', l, [[0.832, TERRACE], [1, TERRACE], [1, 3.3], [0.832, 2.65]], set, glazing);
  panes(out, tier, l, [0.832, 1], hem, set + 0.05, mullion);
  const over = (t) => 3.3 + 0.8 * t;
  sheet(out, 'copper', GLASS, [[0, 3.3], [1, 4.1], [1, 7.4], [0, 7.5]], 0, copper[1]);
  courses(out, tier, GLASS, [0.02, 0.98], over, () => 7.4, 5);
  ledge(out, 'seam', GLASS, [0, 3.3], [1, 4.1], 0, set, [0, -1, 0], shade);
  sheet(out, 'glazing', GLASS, [[0, TERRACE], [0.52, TERRACE], [0.52, over(0.52)], [0, 3.3]], set, glazing);
  sheet(out, 'glazing', GLASS, [[0.52, TERRACE], [1.21, TERRACE], [1.21, over(1.21)], [0.52, over(0.52)]], set, night);
  panes(out, tier, GLASS, [0, 1.2], over, set + 0.05, mullion);
}

/** The copper head that juts out over the south end of the terrace, and the long side behind it. */
function southHead(out, tier) {
  const deep = -2.2;
  const edge = (t) => 4.1 - 0.2 * t;
  sheet(out, 'copper', HEAD, [[0, 4.1], [1, 3.9], [1, 7.5], [0, 7.4]], 0, copper[2]);
  courses(out, tier, HEAD, [0.02, 0.98], edge, () => 7.4, 6);
  ledge(out, 'seam', HEAD, [-0.1, 4.12], [1, 3.9], 0, deep - 0.4, [0, -1, 0], shade);
  sheet(out, 'base', HEAD, [[0.03, FOOT], [0.25, FOOT], [0.25, TERRACE], [0.12, 3.3], [0.12, 4.1], [0.03, 4.1]], deep, concrete);
  sheet(out, 'seam', HEAD, [[0.25, FOOT], [1, FOOT], [1, 4], [0.12, 4.1], [0.12, 3.3], [0.25, TERRACE]], deep, ribbed);
  sheet(out, 'glazing', HEAD, rect(0.46, 0.9, -0.3, 2.1), deep + 0.08, glazing);
  if (tier > 1) {
    for (let i = 0; i < 16; i++) {
      const t = 0.27 + i * 0.045;
      const w = 0.05 / HEAD.length;
      if (t < 0.45 || t > 0.91) sheet(out, 'seam', HEAD, rect(t - w, t + w, TERRACE, 3.9), deep + 0.05, rib);
      else sheet(out, 'seam', HEAD, rect(t - w, t + w, TERRACE, -0.3), deep + 0.05, rib);
    }
    for (const t of [0.6, 0.75]) sheet(out, 'seam', HEAD, rect(t - 0.003, t + 0.003, -0.3, 2.1), deep + 0.12, mullion);
  }

  const l = SOUTH;
  const high = between(southCrest);
  const low = between(southHem);
  sheet(out, 'copper', l, [...southHem, ...[...southCrest].reverse()], 0, copper[0]);
  courses(out, tier, l, [0.01, 0.1], low, high, 7);
  courses(out, tier, l, [0.155, 0.376], low, high, 8);
  courses(out, tier, l, [0.39, 0.71], low, high, 9);
  courses(out, tier, l, [0.728, 0.985], low, high, 10);
  seams(out, tier, l, [
    [[0.136, 1.2], [0.103, 8.8]],
    [[0.381, -0.2], [0.385, high(0.385)]],
    [[0.72, low(0.72)], [0.719, high(0.719)]],
  ]);
  const under = -0.6;
  const start = 0.036;
  sheet(out, 'seam', l, [[start, FOOT], [0.15, FOOT], [0.15, 1.2], [0.136, 1.2], [start, low(start)]], under, ribbed);
  sheet(out, 'base', l, [[0.15, FOOT], [1, FOOT], [1, 6.1], [0.93, 1.1], [0.381, -0.2], [0.15, -0.2]], under, concrete);
  for (let i = 1; i < southHem.length; i++)
    if (southHem[i][0] > 0.05) {
      const [a, b] = [southHem[i - 1], southHem[i]];
      ledge(out, 'seam', l, a, b, 0, under, i === 2 ? [-0.7, 0, 0.7] : i === 4 ? [0.7, 0, -0.7] : [0, -1, 0], shade);
    }
  ledge(out, 'seam', l, southHem[0], southHem[1], 0, deep, [0, -1, 0], shade);
  sheet(out, 'glazing', l, [[0.5, -1.7], [0.9, -0.7], [0.9, 0.9], [0.5, -0.05]], under + 0.05, night);
  if (tier > 1)
    for (const t of [0.6, 0.7, 0.8])
      sheet(out, 'base', l, rect(t - 0.006, t + 0.006, low(t) - 1.75, low(t)), under + 0.1, concrete);
}

/** Terrace with its concrete walls, the entrance below it, the pylon and the canvas awning. */
function terrace(out, tier) {
  const l = FRONT;
  const lip = -6;
  const floor = [
    ...wall(l, [[0, TERRACE]], -6),
    ...wall(l, [[0, TERRACE]], 4),
    ...wall(l, [[0.43, TERRACE]], 5.5),
    ...wall(l, [[1, TERRACE]], 5.5),
    ...wall(HEAD, [[0.68, TERRACE]], 0),
    ...wall(HEAD, [[0.68, TERRACE]], deepEnd),
    ...wall(GLASS, [[1, TERRACE]], -2),
    ...wall(GLASS, [[0, TERRACE]], -2),
  ];
  roof(out, floor, TERRACE, 'base', concrete);
  const left = line(floor[1], floor[2], inM);
  const right = line(floor[3], floor[4], inM);
  sheet(out, 'base', line(floor[0], floor[1], inM), rect(0, 1, FOOT, TERRACE), 0, concrete);
  sheet(out, 'base', left, rect(0, 1, FOOT, TERRACE + 0.35), 0, concrete);
  const front = 5.5;
  // High parapet south of the pylon, a low stretch with a railing over the doors.
  const high = -4.7;
  sheet(out, 'base', l, rect(0.43, 0.7, FOOT, TERRACE + 0.35), front, concrete);
  sheet(out, 'base', l, rect(0.7, 0.83, FOOT, high), front, concrete);
  sheet(out, 'base', l, [[0.83, lip], [1, lip], [1, TERRACE + 0.15], [0.94, TERRACE + 0.15], [0.91, high], [0.83, high]], front, concrete);
  sheet(out, 'base', right, [[0, lip], [1, lip], [1, high], [0.86, high], [0.8, TERRACE + 0.15], [0, TERRACE + 0.15]], 0, concrete);
  const inner = front - 0.35;
  sheet(out, 'base', l, rect(0.43, 0.7, TERRACE, TERRACE + 0.35), inner, concrete, true);
  sheet(out, 'base', l, [[0.7, TERRACE], [0.94, TERRACE], [0.94, TERRACE + 0.15], [0.91, high], [0.7, high]], inner, concrete, true);
  sheet(out, 'base', right, [[0.8, TERRACE], [1, TERRACE], [1, high], [0.86, high], [0.8, TERRACE + 0.15]], -0.35, concrete, true);
  for (const [a, b] of [
    [[0.43, TERRACE + 0.35], [0.7, TERRACE + 0.35]],
    [[0.7, high], [0.91, high]],
    [[0.91, high], [0.94, TERRACE + 0.15]],
    [[0.94, TERRACE + 0.15], [1, TERRACE + 0.15]],
  ])
    ledge(out, 'base', l, a, b, front, inner, [0, 1, 0], concrete);
  for (const [a, b] of [
    [[0, TERRACE + 0.15], [0.8, TERRACE + 0.15]],
    [[0.8, TERRACE + 0.15], [0.86, high]],
    [[0.86, high], [1, high]],
  ])
    ledge(out, 'base', right, a, b, 0, -0.35, [0, 1, 0], concrete);

  // Entrance: splayed walls and a sloping soffit lead to a row of glass doors.
  const [a, k, c] = [l.at(0.83, 0, front), l.at(1, 0, front), right.at(0.97, 0, 0)];
  const [d, e] = [GLASS.at(-0.56, 0, 2), GLASS.at(0.484, 0, 2)];
  const door = -6.6;
  roof(out, [[a[0], a[2], lip], [k[0], k[2], lip], [c[0], c[2], lip], [e[0], e[2], door], [d[0], d[2], door]], undefined, 'base', concrete, [0, -1, 0]);
  const doors = line([d[0], d[2]], [e[0], e[2]], inM);
  sheet(out, 'glazing', doors, rect(0, 1, FOOT, door), 0, night);
  for (const [p, q, inside] of [
    [a, d, [a[0] - 4, a[2] - 4]],
    [e, c, [28, 24]],
  ]) {
    const side = line([p[0], p[2]], [q[0], q[2]], inside);
    sheet(out, 'base', side, [[0, FOOT], [1, FOOT], [1, q === d ? door : lip], [0, p === e ? door : lip]], 0, concrete);
  }
  sheet(out, 'base', right, rect(0.97, 1, FOOT, lip), 0, concrete);
  if (tier > 1)
    for (let i = 0; i <= 8; i++)
      sheet(out, 'seam', doors, rect(Math.max(0, i / 8 - 0.006), Math.min(1, i / 8 + 0.006), FOOT, door), 0.05, rib);

  // Concrete pylon beside the terrace, and the dark steel blade at the other end of the cable.
  const pylon = [[0.645, TERRACE - 0.5], [0.745, TERRACE - 0.5], [0.735, high], [0.677, -1.95], [0.662, -1.95]];
  sheet(out, 'base', l, pylon, front + 0.06, concrete);
  sheet(out, 'base', l, pylon, front - 0.6, concrete, true);
  for (let i = 1; i < 5; i++)
    ledge(out, 'base', l, pylon[i], pylon[(i + 1) % 5], front + 0.06, front - 0.6, i === 4 ? [-0.9, 0, 0.44] : [0.4, 0.8, -0.2], concrete);
  sheet(out, 'seam', l, [[0.386, TERRACE], [0.41, TERRACE], [0.384, -1.4], [0.379, -1.4]], 3, steel);
  if (tier === 0) return;
  const rope = (t) => l.at(t, -1.5 - (0.55 * (t - 0.381)) / 0.285, 3 + (2.2 * (t - 0.381)) / 0.285);
  tube(out, 'seam', rope(0.381), rope(0.666), 0.05, steel, 4);
  const at = [];
  for (let i = 0; i < 9; i++) at.push(0.445 + i * 0.026);
  for (const [i, t] of at.entries()) {
    const root = l.at(t, -2.75, -0.55);
    const tip = rope(t);
    if (tier > 1) tube(out, 'seam', root, tip, 0.08, steel, 4);
    if (!i) continue;
    const mix = (s, f) => {
      const [p, q] = [l.at(s, -2.75, -0.55), rope(s)];
      return p.map((v, n) => v + (q[n] - v) * f - (n === 1 ? 0.18 : 0));
    };
    const u = at[i - 1];
    const p = [mix(u, 0.45), mix(t, 0.45), mix(t, 0.97), mix(u, 0.97)];
    triangle(out, 'seam', [p[0], p[1], p[2]], [0, 1, 0], canvas);
    triangle(out, 'seam', [p[0], p[2], p[3]], [0, 1, 0], canvas);
  }
  if (tier < 2) return;
  const rail = (g, t0, t1, d, foot) => {
    tube(out, 'seam', g.at(t0, foot + 1.05, d), g.at(t1, foot + 1.05, d), 0.035, steel, 4);
    const n = Math.max(1, Math.round((Math.abs(t1 - t0) * g.length) / 2));
    for (let i = 0; i <= n; i++) {
      const t = t0 + ((t1 - t0) * i) / n;
      tube(out, 'seam', g.at(t, foot, d), g.at(t, foot + 1.05, d), 0.03, steel, 4);
    }
  };
  rail(l, 0.415, 0.64, front - 0.17, TERRACE + 0.2);
  rail(l, 0.93, 1, front - 0.17, TERRACE);
  rail(right, 0, 0.82, -0.17, TERRACE);
  rail(left, 0.03, 0.97, -0.17, TERRACE + 0.2);
}


/** Copper over a ribbed or concrete lower wall; `low` is the copper's lower edge at both ends. */
function sideWall(out, tier, a, b, inner, low, seed, { lower = 'ribbed', tint = copper[1], floor = FOOT, ends = [0, 0] } = {}) {
  const l = line(a, b, inner);
  const edge = (t) => low[0] + (low[1] - low[0]) * t;
  const top = (t) => a[2] + (b[2] - a[2]) * t;
  sheet(out, 'copper', l, [[0, low[0]], [1, low[1]], [1, b[2]], [0, a[2]]], 0, tint);
  if (tint !== shade) courses(out, tier, l, [0, 1], edge, top, seed);
  if (Math.max(...low) <= floor + 0.01) return l;
  // The lower wall stands back, so it stops short at outer corners and runs on at inner ones.
  const [from, to] = [ends[0] / l.length, 1 + ends[1] / l.length];
  const wall = [
    [from, floor],
    [to, floor],
    [to, edge(to)],
    [from, edge(from)],
  ];
  if (lower === 'ribbed') {
    sheet(out, 'seam', l, wall, -0.6, ribbed);
    if (tier > 1)
      for (let i = 1; i < l.length / 1.6; i++) {
        const t = (i * 1.6) / l.length;
        if (t < from + 0.02) continue;
        const w = (i % 3 === 0 ? 0.3 : 0.12) / l.length;
        sheet(out, 'seam', l, rect(t - w, t + w, floor, edge(t) - 0.12), -0.54, rib);
      }
  } else sheet(out, 'base', l, wall, -0.6, concrete);
  ledge(out, 'seam', l, [0, low[0]], [1, low[1]], 0, -0.6, [0, -1, 0], shade);
  return l;
}

function build(target, tier) {
  // Everything is drawn in the measured heights and lifted to the terrain on its way out.
  const lift =
    (method) =>
    (slot, ref, points, ...rest) =>
      target[method](
        slot,
        ref,
        points.map(([x, y, z]) => [x, y + LIFT, z]),
        ...rest,
      );
  const out = Object.fromEntries(
    ['addTriangle', 'addQuad', 'addConvexPolygon'].map((method) => [method, lift(method)]),
  );
  const inN = [-50, 15];
  westFront(out, tier);
  southHead(out, tier);
  terrace(out, tier);
  // North end of the main block, over the lower ribbed wall.
  sideWall(out, tier, P0, P1, inM, [4, 1.5], 5, { ends: [1, 0.6] });
  const step = line(P1, E1, inN);
  sheet(out, 'copper', step, [[0, 8.5], [1, 12], [0, 9]], 0, copper[2]);
  // North gallery: the same diagonal over a window band.
  const front = sideWall(out, tier, north[1], north[0], inN, [6.85, 0.55], 6, { ends: [0.6, 0.6] });
  sheet(out, 'base', front, rect(0, 1, FOOT, -0.3), -0.45, concrete);
  for (const [a, b] of [
    [0.07, 0.17],
    [0.23, 0.54],
    [0.6, 0.9],
  ])
    sheet(out, 'glazing', front, [[a, -0.25], [b, -0.25], [b, Math.min(1.15, 6.75 - 6.3 * b)], [a, 1.15]], -0.45, glazing);
  sideWall(out, tier, north[1], north[2], inN, [6.85, 6], 7, { ends: [0.6, 0.6] });
  sideWall(out, tier, north[2], north[3], inN, [6, 6], 8, { ends: [-0.6, -0.6] });
  sideWall(out, tier, north[3], north[4], inN, [6, 5], 9, { ends: [0.6, 0] });
  sideWall(out, tier, north[4], north[5], inN, [FOOT, FOOT], 10);
  for (let i = 1; i < east.length; i++)
    if (i !== 3) sideWall(out, tier, east[i - 1], east[i], inM, [FOOT, FOOT], 10 + i);
  // The hillside drum closes this side; the copper shows only above it.
  sideWall(out, tier, east[2], east[3], inM, [9.4, 9.4], 13, { floor: 9.4 });
  for (let i = 1; i < south.length; i++)
    sideWall(out, tier, south[i - 1], south[i], inS, [FOOT, FOOT], 16 + i);

  roof(out, [...wall(FRONT, crest, 0), S1, E5, ...east.slice(0, -1).reverse(), P1], undefined, 'roof', roofing);
  roof(out, north, undefined, 'roof', roofing);
  roof(out, [S1, ...wall(SOUTH, southCrest, 0), ...south.slice(1)], undefined, 'roof', roofing);
  roof(out, lantern, undefined, 'roof', roofing);
  for (const [i, a] of lantern.entries()) {
    const b = lantern[(i + 1) % lantern.length];
    const l = line(a, b, [14, -2]);
    sheet(out, 'copper', l, [[0, 6], [1, 6], [1, b[2]], [0, a[2]]], 0, copper[1]);
    if (i === 1 || i === 2) courses(out, tier, l, [0, 1], () => 8.6, (t) => a[2] + (b[2] - a[2]) * t, 20 + i);
  }
  roof(out, drum, 9.5, 'base', concrete);
  for (let i = 1; i < drum.length; i++) {
    const l = line(drum[i - 1], drum[i], [-4, -31]);
    sheet(out, 'base', l, rect(0, 1, FOOT, 9.5), 0, concrete);
  }
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
