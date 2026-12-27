/**
 * John A. Roebling Suspension Bridge between Covington, Kentucky, and Cincinnati, Ohio (John A. Roebling, 1856-1866;
 * second pair of cables, steel trusses and wider deck by Wilhelm Hildenbrand, 1895-1898): two sandstone towers 321 m
 * apart, each with one round arch over the road, bands of pale limestone and two brick turrets under gilt balls and
 * crosses; two cables one over the other on each side with fans of stays; blue trusses that rise like a bow over the
 * middle of the river; and masonry anchor houses with copper roofs at both ends.
 *
 * Frame (footprint.json): origin half way between the towers, +X north to Cincinnati, +Z upstream (east); Y = 0
 * is the pool of the Ohio, 139 m above sea level. Plan and heights come from the USGS lidar surveys of 2012 and 2021.
 * `deck(x)` is the road, `chord(x)` the top of the trusses. Levels: 0 skyline … 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.05 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
};

const STONE = rgb('a68d66'),
  DARK = rgb('8e7755'),
  LIGHT = rgb('b79e76'),
  PALE = rgb('ddd3bd'),
  TAN = rgb('bda679'),
  JOINT = rgb('7d6849'),
  POST = rgb('a9a396');
const BLUE = rgb('83b3d9'),
  SHADE = rgb('6696bf'),
  CABLE = rgb('a3cae6'),
  RAIL = rgb('c3c2b8'),
  COPPER = rgb('86aea0'),
  BRICK = rgb('bf9c78'),
  SLIT = rgb('5a5148'),
  GOLD = rgb('e0b040');
const ROAD = rgb('625c53'),
  WALK = rgb('a8a49a'),
  CONCRETE = rgb('b3ad9f'),
  LINE = rgb('d9b04a');

export const S0 = -290,
  S1 = 358;
export const TOWER = 160.6;
const END = 249, // where the trusses stop
  PLANE = 4.85; // the trusses stand this far from the middle
const line = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

/** A smooth curve through knots. */
function through(k, x) {
  const slope = (i) => {
    const [a, b] = [k[Math.max(0, i - 1)], k[Math.min(k.length - 1, i + 1)]];
    return (b[1] - a[1]) / (b[0] - a[0]);
  };
  let i = 1;
  while (i < k.length - 1 && k[i][0] < x) i++;
  const [a, b] = [k[i - 1], k[i]],
    w = b[0] - a[0],
    q = Math.min(1, Math.max(0, (x - a[0]) / w)),
    [m, n] = [slope(i - 1) * w, slope(i) * w];
  return a[1] + m * q + (3 * (b[1] - a[1]) - 2 * m - n) * q * q + (2 * (a[1] - b[1]) + m + n) * q * q * q;
}
const ROADWAY = [[-304, 16.69], [-290, 16.63], [-277, 16.66], [-263, 16.86], [-249, 17.14], [-235, 17.52], [-221, 18.02], [-193, 19.05], [-165, 19.95], [-137, 21.05], [-109, 22.02], [-81, 22.8], [-53, 23.42], [-25, 23.83], [0, 24], [28, 23.83], [56, 23.32], [84, 22.65], [112, 21.8], [140, 20.85], [168, 19.85], [196, 18.85], [224, 17.95], [252, 17.35], [282, 16.97], [310, 16.66], [338, 16.19], [358, 15.7]];
/** Height of the road, measured along its middle. */
export const deck = (x) => through(ROADWAY, x);
const CHORD = [[0, 33.1], [24, 32.85], [40, 32.4], [56, 31.85], [72, 31.15], [88, 30.35], [104, 29.3], [120, 28.15], [136, 26.85], [154.5, 25.25]],
  SIDE = [[166.5, 25.2], [176, 25.75], [184, 26.25], [200, 26.6], [208, 26.5], [216, 26.15], [224, 25.6], [232, 24.9], [240, 24.05], [249, 23.2]];
/** Top of the trusses. */
const chord = (x) => through(Math.abs(x) < TOWER ? CHORD : SIDE, Math.abs(x));

/** A flat face turned to look along n. */
function face(out, slot, p, n, color) {
  const [a, b, c] = p,
    u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]),
    k = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const q = k[0] * n[0] + k[1] * n[1] + k[2] * n[2] < 0 ? p.slice().reverse() : p;
  if (q.length === 4) quad4(out, slot, ...q, color);
  else if (q.length === 3) tri(out, slot, ...q, color);
  else fan(out, slot, q, color);
}
/** A straight member from p to q: w wide across, h deep, four-sided, or three-sided for thin rods. */
function bar(out, p, q, w, h, color, { slot = 'steel', sides = 4, ends = false } = {}) {
  const d = q.map((v, i) => v - p[i]),
    l = Math.hypot(...d),
    a = d.map((v) => v / l),
    flat = Math.hypot(a[0], a[2]),
    u = flat > 0.05 ? [-a[2] / flat, 0, a[0] / flat] : [0, 0, 1],
    v = [a[1] * u[2] - a[2] * u[1], a[2] * u[0] - a[0] * u[2], a[0] * u[1] - a[1] * u[0]];
  const c = sides === 4 ? [[-1, -1], [1, -1], [1, 1], [-1, 1]] : Array.from({ length: sides }, (_, i) => [Math.cos((2 * Math.PI * i) / sides + 0.5), Math.sin((2 * Math.PI * i) / sides + 0.5)]);
  const at = (o, [s, t]) => o.map((n, i) => n + (u[i] * s * w) / 2 + (v[i] * t * h) / 2);
  for (let i = 0; i < sides; i++) {
    const [m, n] = [c[i], c[(i + 1) % sides]],
      o = u.map((k, j) => k * (m[0] + n[0]) + v[j] * (m[1] + n[1]));
    face(out, slot, [at(p, m), at(p, n), at(q, n), at(q, m)], o, color);
  }
  if (ends) for (const [o, s] of [[p, -1], [q, 1]]) face(out, slot, c.map((m) => at(o, m)), a.map((k) => k * s), color);
}
/** A rope along points that mostly advance in x: one ring at every point, so that its joints stay closed. */
function tube(out, pts, w, sides, color, ends = false, slot = 'steel') {
  const r = pts.map(([x, y, z], i) => {
    const [a, b] = [pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)]],
      k = Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.abs(b[0] - a[0]);
    return Array.from({ length: sides }, (_, j) => { const t = (2 * Math.PI * j) / sides + 0.5; return [x, y + (k * w * Math.sin(t)) / 2, z + (w * Math.cos(t)) / 2]; });
  });
  for (let i = 1; i < r.length; i++)
    for (let j = 0; j < sides; j++) { const k = (j + 1) % sides, t = (2 * Math.PI * (j + 0.5)) / sides + 0.5; face(out, slot, [r[i - 1][j], r[i][j], r[i][k], r[i - 1][k]], [0, Math.sin(t), Math.cos(t)], color); }
  if (ends) face(out, slot, r.at(-1), [Math.sign(pts.at(-1)[0] - pts[0][0]), 0, 0], color);
}
/** A long body that follows the road: z0..z1 across, lo..hi over it. */
function run(out, slot, xs, z0, z1, lo, hi, color, { top = true, bottom = true, sides = [-1, 1], ends = false, floor, on = deck } = {}) {
  const P = (x, z, t) => [x, t < -900 ? floor : on(x) + t, z],
    L = floor === undefined ? lo : -999;
  for (let i = 1; i < xs.length; i++) {
    const [a, b] = [xs[i - 1], xs[i]];
    if (top) face(out, slot, [P(a, z0, hi), P(b, z0, hi), P(b, z1, hi), P(a, z1, hi)], [0, 1, 0], color);
    if (bottom) face(out, slot, [P(a, z0, L), P(b, z0, L), P(b, z1, L), P(a, z1, L)], [0, -1, 0], color);
    for (const s of sides) { const z = s < 0 ? z0 : z1; face(out, slot, [P(a, z, L), P(b, z, L), P(b, z, hi), P(a, z, hi)], [0, 0, s], color); }
  }
  if (ends) for (const [x, s] of [[xs[0], -1], [xs.at(-1), 1]]) face(out, slot, [P(x, z0, L), P(x, z1, L), P(x, z1, hi), P(x, z0, hi)], [s, 0, 0], color);
}
/** A body of stacked plans: [y, ring, colour of the part above]; rings hold equal numbers of points. */
function stack(out, slot, layers, { top = true, topColor } = {}) {
  const flip = outwardRing(layers[0][1])[0] !== layers[0][1][0],
    R = layers.map(([y, r]) => (flip ? r.slice().reverse() : r).map(([x, z]) => [x, y, z]));
  for (let j = 1; j < R.length; j++)
    for (let i = 0; i < R[0].length; i++) {
      const k = (i + 1) % R[0].length;
      quad4(out, slot, R[j - 1][i], R[j - 1][k], R[j][k], R[j][i], layers[j - 1][2]);
    }
  if (top) out.addCap(slot, REF, R.at(-1).map(([x, , z]) => [x, z]), [], () => layers.at(-1)[0], [0, 1, 0], (p) => p, topColor ?? layers.at(-2)[2]);
}
const REF = 'palette:#ffffff';
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** Panel points of the trusses between two ends. */
const PANELS = { main: line(-154.5, 154.5, 66), north: line(166.8, END, 18), south: line(-END, -166.8, 18) };
const every = (l, k) => l.filter((_, i) => i % k === 0 || i === l.length - 1);

function roadway(out, detail) {
  if (!detail) {
    const xs = line(-END, END, 6);
    run(out, 'road', xs, -4.3, 4.3, 0, 0, ROAD, { bottom: false, sides: [] });
    for (const s of [-1, 1]) run(out, 'steel', xs, s > 0 ? 4.3 : -7.95, s > 0 ? 7.95 : -4.3, -1, 0, BLUE, { sides: [s], bottom: false });
    return run(out, 'steel', xs, -7.95, 7.95, -1, 0, SHADE, { top: false, sides: [], ends: true });
  }
  const n = [28, 28, 24, 7][detail];
  const cut = (a, b) => line(a, b, Math.max(1, Math.round((b - a) / n)));
  // Over the river: road, truss sill, footway, girder.
  const spans = [cut(-END, -166.8).concat(cut(-154.5, 154.5), cut(166.8, END))];
  for (const xs of spans) {
    run(out, 'road', xs, -4.3, 4.3, 0, 0, ROAD, { bottom: false, sides: [] });
    for (const s of [-1, 1]) {
      const [a, b, c] = [4.3 * s, 5.5 * s, 7.95 * s];
      const side = (p, q) => [Math.min(p, q), Math.max(p, q)];
      if (detail > 1) {
        run(out, 'steel', xs, ...side(a, b), 0, 0.5, SHADE, { bottom: false });
        run(out, 'road', xs, ...side(b, c), 0, 0.25, WALK, { bottom: false, sides: [] });
        run(out, 'steel', xs, ...side(b, c), -0.75, 0.25, BLUE, { top: false, bottom: false, sides: [s] });
      } else {
        run(out, 'road', xs, ...side(a, c), 0, 0.25, WALK, { bottom: false, sides: [-s] });
        run(out, 'steel', xs, ...side(a, c), -1, 0.25, BLUE, { top: false, bottom: false, sides: [s] });
      }
    }
    run(out, 'steel', xs, -7.95, 7.95, detail > 1 ? -0.75 : -1, 0, SHADE, { top: false, sides: [], ends: true });
  }
  if (detail > 1) for (const s of [-1, 1]) run(out, 'road', cut(S0, S1), 0.19 * s - 0.07, 0.19 * s + 0.07, 0, 0.05, LINE, { bottom: false, sides: [] });
  if (detail > 1)
    for (const l of [PANELS.main, PANELS.north, PANELS.south]) {
      for (const x of every(l, detail > 2 ? 1 : 4)) abox(out, 'steel', [x - 0.16, deck(x) - 1.55, -8.7], [x + 0.16, deck(x) - 0.7, 8.7], BLUE);
      // Girders under the road, and the pipe that ties the ends of the floor beams.
      for (const z of [-8.45, 8.45]) run(out, 'steel', every(l, 6), z - 0.22, z + 0.22, -1.6, -1, BLUE, { ends: true });
      if (detail > 2) for (const z of [-4.9, -1.6, 1.6, 4.9]) run(out, 'steel', every(l, 6), z - 0.15, z + 0.15, -2, -1.5, SHADE);
      if (detail > 2) for (let i = 0; i + 3 < l.length; i += 3) for (const s of [-1, 1]) bar(out, [l[i], deck(l[i]) - 1.8, -4.9 * s], [l[i + 3], deck(l[i + 3]) - 1.8, 4.9 * s], 0.22, 0.22, SHADE, { sides: 3 });
    }
  // Railings of the footways.
  if (detail > 1)
    for (const l of [PANELS.main.slice(1, -1), PANELS.north.slice(1), PANELS.south.slice(0, -1)]) {
      const xs = detail > 2 ? l : every(l, 6);
      for (const s of [-1, 1]) {
        run(out, 'steel', xs, 7.75 * s - 0.06, 7.75 * s + 0.06, 1.35, 1.47, RAIL);
        for (const h of detail > 2 ? [0.42, 0.72, 1.02] : [0.8]) run(out, 'steel', xs, 7.75 * s - 0.025, 7.75 * s + 0.025, h - 0.045, h + 0.045, RAIL);
        const posts = detail > 2 ? line(l[0], l.at(-1), (l.length - 1) * 2) : [];
        for (const x of posts) bar(out, [x, deck(x) + 0.2, 7.75 * s], [x, deck(x) + 1.4, 7.75 * s], 0.09, 0.09, RAIL);
      }
    }
}

/** The bowed trusses with their posts, crossed ties and overhead frames. */
function trusses(out, detail) {
  for (const [name, l] of Object.entries(PANELS)) {
    const main = name === 'main';
    const xs = detail === 3 ? l : every(l, [main ? 11 : 9, main ? 6 : 6, 3][detail]);
    for (const s of [-1, 1]) {
      const z = PLANE * s,
        w = [0.5, 0.45, 0.5, 0.55][detail];
      run(out, 'steel', xs, z - w, z + w, detail ? -0.48 : -0.9, 0, BLUE, { on: chord, ends: true });
      for (let i = 0; i < l.length; i++) {
        const x = l[i],
          [y, Y] = [deck(x) + (detail > 1 ? 0.4 : -0.1), chord(x) - 0.4];
        if (detail === 0) { if (main && i % 22 === 0 && i % 66) bar(out, [x, y, z], [x, Y, z], 0.8, 0.8, BLUE, { sides: 3 }); continue; }
        if (detail === 1) { if (i % 3 === 0) bar(out, [x, y, z], [x, Y, z], 0.5, 0.5, BLUE, { sides: 3 }); }
        else if (detail === 2) bar(out, [x, y, z], [x, Y, z], 0.36, 0.36, BLUE, { sides: 3 });
        else {
          // A laced post: two channels and the zigzag between them.
          for (const d of [-0.34, 0.34]) bar(out, [x, y, z + d], [x, Y, z + d], 0.12, 0.34, BLUE);
          const m = Math.round((Y - y) / 0.95);
          for (let k = 0; k < m; k++) { const [p, q] = [y + ((Y - y) * k) / m, y + ((Y - y) * (k + 1)) / m], d = k % 2 ? 0.3 : -0.3; face(out, 'steel', [[x, p, z - d - 0.02], [x, p + 0.13, z - d - 0.02], [x, q + 0.13, z + d], [x, q, z + d]], [1, 0, 0], BLUE); }
        }
        const step = [0, 3, 1, 1][detail];
        if (i % step || i + step >= l.length + (step === 1 ? 0 : 1)) continue;
        const j = Math.min(l.length - 1, i + step);
        if (j === i) continue;
        const [u, U, v, V] = [deck(x) + (detail > 1 ? 0.35 : 0.1), chord(x) - 0.38, deck(l[j]) + (detail > 1 ? 0.35 : 0.1), chord(l[j]) - 0.38],
          t = [0, 0.32, 0.2, 0.16][detail];
        if (detail > 1 || (i / 3) % 2 === 0) bar(out, [x, u, z + 0.12 * s], [l[j], V, z + 0.12 * s], t, t, BLUE, { sides: detail > 2 ? 4 : 3 });
        if (detail > 1 || (i / 3) % 2) bar(out, [x, U, z - 0.12 * s], [l[j], v, z - 0.12 * s], t, t, BLUE, { sides: detail > 2 ? 4 : 3 });
      }
    }
    // Frames over the road at every third panel point.
    if (detail < 1) continue;
    for (let i = main ? 3 : 3; i < l.length - 1; i += detail > 1 ? 3 : 9) frame(out, l[i], detail);
    if (detail > 2) for (let i = 0; i + 3 < l.length; i += 3) for (const s of [-1, 1]) bar(out, [l[i], chord(l[i]) - 0.3, -4.4 * s], [l[i + 3], chord(l[i + 3]) - 0.3, 4.4 * s], 0.12, 0.12, BLUE, { sides: 3 });
  }
  if (detail) for (const s of [-1, 1]) portal(out, s, detail);
}
/** Lattice frame between the trusses, with curved knees at closeup. */
function frame(out, x, detail) {
  const y = chord(x) - 0.2;
  if (detail < 3) return bar(out, [x, y - (detail > 1 ? 0.55 : 0), -4.4], [x, y - (detail > 1 ? 0.55 : 0), 4.4], 0.3, detail > 1 ? 1.3 : 0.4, BLUE);
  bar(out, [x, y, -4.4], [x, y, 4.4], 0.3, 0.3, BLUE);
  bar(out, [x, y - 1.25, -4.4], [x, y - 1.25, 4.4], 0.22, 0.22, BLUE);
  lattice(out, x, -4.3, 4.3, y - 1.2, y, 7, 0.12);
  for (const s of [-1, 1]) {
    const c = [[4.4, y - 3.4], [4.05, y - 2.35], [3.4, y - 1.65], [2.5, y - 1.3]];
    for (let i = 1; i < 4; i++) bar(out, [x, c[i - 1][1], s * c[i - 1][0]], [x, c[i][1], s * c[i][0]], 0.16, 0.2, BLUE, { sides: 3 });
  }
}
function lattice(out, x, z0, z1, y0, y1, n, w, color = BLUE) {
  const dz = (z1 - z0) / n,
    k = Math.hypot(dz, y1 - y0),
    t = (w * k) / dz / 2;
  for (let i = 0; i < n; i++)
    for (const s of [-1, 1]) {
      const [a, b] = [z0 + dz * i, z0 + dz * (i + 1)],
        [p, q] = s > 0 ? [y0, y1] : [y1, y0];
      face(out, 'steel', [[x + 0.05 * s, p - t, a], [x + 0.05 * s, q - t, b], [x + 0.05 * s, q + t, b], [x + 0.05 * s, p + t, a]], [s, 0, 0], color);
    }
}
/** The gate of lattice work with the bridge's name at each end of the trusses. */
function portal(out, s, detail) {
  const x = s * END,
    [y, Y] = [21.7, 24.9];
  for (const z of [-PLANE, PLANE]) bar(out, [x, deck(x), z], [x, Y, z], 0.7, 0.7, BLUE, { ends: true });
  for (const h of detail > 1 ? [y, Y - 1.5, Y - 0.15] : [Y - 0.3]) bar(out, [x, h, -4.5], [x, h, 4.5], 0.4, 0.3, BLUE);
  if (detail < 2) return face(out, 'steel', rectAt(x + 0.1 * s, -4.5, 4.5, y, Y - 0.4), [s, 0, 0], SHADE);
  abox(out, 'steel', [x + (s > 0 ? 0.24 : -0.36), Y - 1.75, -2.4], [x + (s > 0 ? 0.36 : -0.24), Y - 0.15, 2.4], rgb('dcdcd4'));
  if (detail < 3) return;
  lattice(out, x, -4.5, 4.5, Y - 1.5, Y - 0.15, 6, 0.14);
  lattice(out, x, -4.5, 4.5, y, Y - 1.5, 6, 0.14);
  for (const k of [-1, 1]) {
    const c = [[4.5, y - 2.6], [4.1, y - 1.3], [3.3, y - 0.45], [2.2, y - 0.05]];
    for (let i = 1; i < 4; i++) bar(out, [x, c[i - 1][1], k * c[i - 1][0]], [x, c[i][1], k * c[i][0]], 0.2, 0.24, BLUE, { sides: 3 });
  }
}
const rectAt = (x, z0, z1, y0, y1) => [[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]];

/** The four cables, their hangers and the stays that fan out from the towers. */
const MOUTH = 156.4;
const upper = (x) => { const t = Math.abs(x) / MOUTH; return [x, 27 + 25 * t * t, 5.6 + 2.1 * t * t]; };
const lower = (x) => { const t = Math.abs(x) / MOUTH; return [x, 24.4 + 24.9 * t * t, 5.6 + 2 * t * t]; };
const back = (x) => { const t = (Math.abs(x) - 166.6) / (END - 166.6); return [x, 49.3 - 27 * t - 6 * t * (1 - t), 7.6 - 2.2 * t]; };
function cables(out, detail) {
  const d = [1, 0.75, 0.5, 0.42][detail],
    sides = [3, 3, 5, 6][detail];
  const rope = (pts, s, ends) => tube(out, pts.map(([x, y, z]) => [x, y, s * z]), d, sides, CABLE, ends);
  for (const s of [-1, 1]) {
    const main = line(-MOUTH, MOUTH, [5, 10, 20, 33][detail]);
    rope(main.map(upper), s);
    rope(main.map(lower), s);
    for (const k of [-1, 1]) {
      rope(line(165.4, END, [1, 3, 6, 9][detail]).map((x) => back(k * x)), s, true);
      // The upper cable runs straight down to its anchorage: a house in Covington, the footway's wall in Cincinnati.
      rope(k > 0 ? [[164.4, 52.6, 7.7], [290, 17.6, 7.7]] : [[-164.4, 52.6, 7.7], [-267, 23.9, 6.2]], s);
      if (detail) rope([[k * 153.8, 49.3, 7.6], [k * 167.4, 49.3, 7.6]], s);
    }
    if (detail < 1) continue;
    const t = [0, 0.2, 0.13, 0.09][detail],
      thin = (p, q) => bar(out, [p[0], p[1], s * p[2]], [q[0], q[1], s * q[2]], t, t, CABLE, { sides: 3 });
    for (const x of every(PANELS.main, [0, 6, 2, 1][detail]).slice(1, -1)) {
      const [a, b] = [upper(x), lower(x)],
        c = [x, deck(x) + 0.1, 5.75];
      if (a[1] - c[1] > 1.5) thin(c, a);
      if (detail > 1 && b[1] - c[1] > 1.5) thin([x + 0.6, c[1], c[2]], lower(x + 0.6));
    }
    for (const l of [PANELS.north, PANELS.south]) for (const x of every(l, [0, 6, 2, 1][detail]).slice(1, -1)) if (Math.abs(x) < 243 && back(x)[1] - chord(x) > 0.4) thin([x, deck(x) + 0.1, 5.75], back(x));
    // Stays from the tower head to the trusses.
    for (const k of [-1, 1]) {
      const many = [0, 3, 7, 14][detail];
      for (let i = 0; i < many; i++) {
        const g = 14 + (i * 56) / (many - 1);
        const [m, n] = [k * (MOUTH - g), k * (166.6 + g)];
        thin([m, chord(m) - 0.2, 5.15], [k * 155.8, 48.9, 7.5]);
        thin([n, chord(n) - 0.2, 5.15], [k * 165.4, 48.9, 7.5]);
      }
    }
  }
}

const SPRING = 37.2,
  HALF = 4.65; // half the arch
/** Plan of one leg beside the arch: two buttresses on the river side with a slot between, and rebates towards the road. */
function leg(s, hx, z, detail, r = 0.9, g = 0.85) {
  const p = detail > 1 ? [[-(hx - r), HALF], [hx - r, HALF], [hx - r, 5.7], [hx, 5.7], [hx, z], [1, z], [1, z - g], [-1, z - g], [-1, z], [-hx, z], [-hx, 5.7], [-(hx - r), 5.7]] : [[-hx, HALF], [hx, HALF], [hx, z], [-hx, z]];
  return p.map(([x, w]) => [x, w * s]);
}
function tower(out, k, detail) {
  const at = (ring) => ring.map(([x, z]) => [k * TOWER + x, z]),
    X = k * TOWER;
  const box = (slot, lo, hi, color, o) => abox(out, slot, [X + lo[0], lo[1], lo[2]], [X + hi[0], hi[1], hi[2]], color, o);
  const low = [[-9, 7.9, 12.6, DARK], [1.5, 7.7, 12.4, STONE], [8.5, 7.5, 12.2, STONE], [11, 6.9, 11.6, STONE], [17, 6.6, 11.3, STONE], [19.4, 7.2, 11.9, STONE], [20.1, 7.2, 11.9, STONE]],
    high = [[20.1, 6.5, 11.3, STONE], [22.7, 6.5, 11.3, PALE], [24.5, 6.1, 10.9, STONE], [35.2, 6, 10.85, PALE], [37.2, 5.55, 10.35, STONE], [48.2, 5.5, 10.3, LIGHT], [48.45, 5.75, 10.55, STONE], [48.8, 5.55, 10.35, STONE], [50.2, 5.55, 10.35, DARK], [51.3, 6.5, 11.4, LIGHT], [51.9, 6.7, 11.6, LIGHT]];
  for (const s of [-1, 1]) {
    const put = (l) => stack(out, 'stone', l.map(([y, hx, z, c]) => [y, at(leg(s, hx, z, detail)), c]));
    if (detail === 1) { put([0, 2, 3, 6].map((i) => low[i])); put([0, 1, 2, 3, 4, 8, 10].map((i) => high[i])); }
    else if (detail === 2) { put([0, 2, 3, 4, 5, 6].map((i) => low[i])); put([0, 1, 2, 3, 4, 8, 9, 10].map((i) => high[i])); }
    else if (detail) { put(low); put(high); }
    else { put([[-9, 7.6, 12.3, STONE], [20.1, 6.8, 11.6, STONE]]); put([[20.1, 6.1, 10.9, STONE], [36.2, 5.8, 10.6, LIGHT], [51.9, 6.1, 11, LIGHT]]); }
  }
  // Wall between the legs under the road, and its foot.
  const wall = detail ? 3 : 5;
  for (const [y, Y, x] of detail ? [[-9, 7.2, 5.5], [7.2, 19.5, wall]] : [[-9, 19.5, wall]]) box('stone', [-x, y, -HALF], [x, Y, HALF], DARK, { bottom: false });
  // The arch and the wall over it.
  const n = [4, 6, 10, 16][detail],
    xf = detail > 1 ? 4.6 : 5.4,
    arc = Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI - (Math.PI * i) / n; return [HALF * Math.cos(a), SPRING + 4.75 * Math.sin(a)]; });
  for (let i = 0; i < n; i++) {
    const [p, q] = [arc[i], arc[i + 1]];
    for (const s of [-1, 1]) face(out, 'stone', [[X + s * xf, p[1], p[0]], [X + s * xf, q[1], q[0]], [X + s * xf, 50.4, q[0]], [X + s * xf, 50.4, p[0]]], [s, 0, 0], STONE);
    face(out, 'stone', [[X - xf, p[1], p[0]], [X + xf, p[1], p[0]], [X + xf, q[1], q[0]], [X - xf, q[1], q[0]]], [0, -Math.sin((Math.PI * (i + 0.5)) / n), Math.cos((Math.PI * (i + 0.5)) / n)], DARK);
  }
  box('stone', [-(xf + 0.7), 50.3, -5.75], [xf + 0.7, 51.7, 5.75], LIGHT);
  if (detail < 2) { for (const s of [-1, 1]) turret(out, X, s, detail); return parapet(out, X, detail); }
  for (const s of [-1, 1]) {
    // Voussoirs, the sunk panel with its courses, the date stone.
    const f = X + s * xf,
      m = detail > 2 ? 15 : 9;
    for (let i = 0; i < m; i++) {
      const [a, b] = [Math.PI - (Math.PI * i) / m, Math.PI - (Math.PI * (i + 1)) / m],
        r = HALF + (i % 2 ? 1.15 : 1.5),
        w = (t, R) => [R * Math.cos(t), SPRING + (R * 4.75 * Math.sin(t)) / HALF],
        q = [w(a, HALF), w(b, HALF), w(b, r), w(a, r)].map(([z, y]) => [f + 0.14 * s, y, Math.max(-5.66, Math.min(5.66, z))]);
      face(out, 'stone', q, [s, 0, 0], i % 2 ? STONE : LIGHT);
      const o = q.map(([, y, z]) => [f, y, z]);
      if (detail > 2) for (const [u, v] of [[1, 2], [2, 3], [3, 0], [0, 1]]) face(out, 'stone', [q[u], q[v], o[v], o[u]], [0, (q[u][1] + q[v][1]) / 2 - (q[0][1] + q[2][1]) / 2, (q[u][2] + q[v][2]) / 2 - (q[0][2] + q[2][2]) / 2], DARK);
    }
    const slab = (z0, z1, y0, y1, d, c) => box('stone', [s > 0 ? xf - 0.05 : -xf - d, y0, z0], [s > 0 ? xf + d : -xf + 0.05, y1, z1], c);
    slab(-HALF, HALF, 43.35, 43.75, 0.22, DARK);
    slab(-HALF, HALF, 47.7, 48.1, 0.2, LIGHT);
    slab(-0.65, 0.65, 43.2, 43.95, 0.34, PALE);
    slab(-0.3, 0.3, 41.9, 43.2, 0.3, PALE);
    if (detail > 2)
      for (let c = 0; c < 4; c++) for (let b = 0; b < 5; b++) { const z = -4.3 + 1.72 * b + (c % 2 ? 0.25 : 0); slab(z, Math.min(4.35, z + 1.5), 43.95 + 0.93 * c, 44.7 + 0.93 * c, 0.13, c % 2 ? STONE : LIGHT); }
    // Capitals from which the arch springs.
    for (const [y, Y, d] of [[35.6, 36.3, 0.25], [36.3, 36.9, 0.5], [36.9, 37.35, 0.62]]) box('stone', [-4.75, y, s > 0 ? HALF - d : -HALF - 0.05], [4.75, Y, s > 0 ? HALF + 0.05 : -HALF + d], DARK);
    // Saddles where the cables enter the stone.
    for (const [u, y] of [[-1, 49.3], [1, 49.3]]) box('steel', [u > 0 ? 5.5 : -5.95, y - 0.5, s * 7.6 - 0.42], [u > 0 ? 5.95 : -5.5, y + 0.4, s * 7.6 + 0.42], JOINT);
    turret(out, X, s, detail);
  }
  parapet(out, X, detail);
  platform(out, k, detail);
  // Flagpole.
  lathe(out, 'steel', [X, 0], [[51.7, 0.12, 0.12], [66.2, 0.07, 0.07]], 5, rgb('e6e6e2'));
}
function parapet(out, X, detail) {
  const posts = (slot, x0, z0, x1, z1) => {
    // A run of square balusters under a rail, from one corner to the other.
    const lx = x1 - x0, lz = z1 - z0, l = Math.hypot(lx, lz), t = 0.2, along = lx ? [t * 0 + lx / 2, t] : [t, lz / 2],
      c = [(x0 + x1) / 2, (z0 + z1) / 2];
    abox(out, slot, [X + c[0] - Math.abs(along[0]), 52.65, c[1] - Math.abs(along[1])], [X + c[0] + Math.abs(along[0]), 52.95, c[1] + Math.abs(along[1])], LIGHT);
    const n = Math.max(1, Math.round(l / (detail > 2 ? 0.95 : 3.4)));
    for (let i = 0; i <= n; i++) { const p = [x0 + (lx * i) / n, z0 + (lz * i) / n]; abox(out, slot, [X + p[0] - 0.17, 51.85, p[1] - 0.17], [X + p[0] + 0.17, 52.7, p[1] + 0.17], LIGHT, { bottom: false }); }
  };
  if (detail < 2) {
    for (const s of [-1, 1]) {
      for (const [x0, z0, x1, z1] of [[-6.4, 4.4, -6, 11.3], [6, 4.4, 6.4, 11.3], [-6, 10.9, 6, 11.3]]) if (detail) abox(out, 'stone', [X + x0, 51.8, s > 0 ? z0 : -z1], [X + x1, 52.9, s > 0 ? z1 : -z0], LIGHT, { bottom: false });
    }
    return;
  }
  for (const s of [-1, 1]) {
    posts('stone', -6.3, s * 4.5, -6.3, s * 11.2);
    posts('stone', 6.3, s * 4.5, 6.3, s * 11.2);
    posts('stone', -6.3, s * 11.2, 6.3, s * 11.2);
    posts('stone', s * 4.7, -4.5, s * 4.7, 4.5);
    for (const u of [-1, 1]) for (const z of [4.5, 7.7, 11.2]) abox(out, 'stone', [X + u * 6.3 - 0.42, 51.85, s * z - 0.42], [X + u * 6.3 + 0.42, z === 7.7 ? 53.5 : 53.1, s * z + 0.42], STONE, { bottom: false });
  }
}
/** Brick turret on its copper roof, with the gilt ball and cross. */
function turret(out, X, s, detail) {
  const c = [X, 7.7 * s],
    sides = [4, 4, 8, 8][detail],
    o = { rotation: sides === 4 ? Math.PI / 4 : Math.PI / 8 },
    q = sides === 4 ? Math.SQRT2 : 1 / Math.cos(Math.PI / 8);
  const cut = (hx, hz, k) => (detail > 1 ? [[-hx + k, -hz], [hx - k, -hz], [hx, -hz + k], [hx, hz - k], [hx - k, hz], [-hx + k, hz], [-hx, hz - k], [-hx, -hz + k]] : [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]]).map(([x, z]) => [c[0] + x, c[1] + z]);
  if (!detail) {
    stack(out, 'stone', [[51.6, cut(4.9, 2.9), BRICK], [53.4, cut(4.9, 2.9), COPPER], [55, cut(1.35, 1.35), BRICK], [58.4, cut(1.6, 1.6), COPPER], [59.4, cut(1, 1), GOLD], [63.2, cut(0.12, 0.12), GOLD]]);
    return;
  }
  stack(out, 'stone', [[51.8, cut(4.7, 2.7, 1.1), BRICK], [53.3, cut(4.7, 2.7, 1.1), BRICK]], { top: false });
  stack(out, 'steel', [[53.2, cut(4.7, 2.7, 1.1), COPPER], [53.25, cut(5, 3, 1.2), COPPER], [53.45, cut(5, 3, 1.2), COPPER], [55, cut(1.5, 1.4, 0.6), COPPER]]);
  lathe(out, 'stone', c, [[54.9, 1.35 * q, 1.35 * q], [57.5, 1.35 * q, 1.35 * q], [58.25, 1.72 * q, 1.72 * q]], sides, BRICK, o);
  lathe(out, 'steel', c, [[58.2, 1.6 * q, 1.6 * q], [58.25, 1.8 * q, 1.8 * q], [58.8, 1.8 * q, 1.8 * q], [59.35, 1.25 * q, 1.25 * q]], sides, COPPER, o);
  lathe(out, 'steel', c, detail > 1 ? [[59.3, 0.4, 0.4], [59.8, 0.14, 0.14], [60.35, 0.2, 0.2], [60.55, 0.48, 0.48], [60.95, 0.62, 0.62], [61.35, 0.5, 0.5], [61.6, 0.24, 0.24], [62.5, 0.06, 0.06]] : [[59.3, 0.2, 0.2], [60.9, 0.66, 0.66], [61.5, 0.2, 0.2], [62.6, 0.08, 0.08]], detail > 2 ? 10 : detail > 1 ? 6 : 4, GOLD);
  if (detail < 2) return;
  abox(out, 'steel', [c[0] - 0.08, 62.4, c[1] - 0.08], [c[0] + 0.08, 63.7, c[1] + 0.08], GOLD);
  abox(out, 'steel', [c[0] - 0.08, 63, c[1] - 0.6], [c[0] + 0.08, 63.17, c[1] + 0.6], GOLD);
  if (detail < 3) return;
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, F = facade([c[0] + 1.35 * Math.sin(a), c[1] + 1.35 * Math.cos(a)], [Math.cos(a), -Math.sin(a)]); quad4(out, 'stone', F.P(-0.2, 55.3, 0.06), F.P(0.2, 55.3, 0.06), F.P(0.2, 57.2, 0.06), F.P(-0.2, 57.2, 0.06), SLIT); }
}
/** The footways step out round the towers on bracketed platforms. */
function platform(out, k, detail) {
  const X = k * TOWER,
    y = 20.6;
  for (const s of [-1, 1]) {
    const z = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
    const [z0, z1] = z(HALF, 14.6);
    abox(out, 'road', [X - 11, y - 0.45, z0], [X + 11, y, z1], WALK);
    for (const [a, b, p, q] of [[-11.12, -11, 5.5, 14.72], [11, 11.12, 5.5, 14.72], [-11.12, 11.12, 14.6, 14.72]]) abox(out, 'steel', [X + a, y - 1.15, z(p, q)[0]], [X + b, y + 0.05, z(p, q)[1]], BLUE);
    for (const u of [-10, -4.5, 4.5, 10]) bar(out, [X + u, y - 0.5, s * 14.2], [X + u * 0.62, 17.2, s * 11.2], 0.2, 0.2, RAIL);
    const rail = (p, q) => {
      for (const h of detail > 2 ? [0.4, 0.75, 1.1] : [0.6, 1.1]) bar(out, [p[0], y + h, p[1]], [q[0], y + h, q[1]], 0.07, h === 1.1 ? 0.12 : 0.09, RAIL);
      const n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / (detail > 2 ? 2.2 : 11)));
      for (let i = 0; i <= n; i++) { const o = p.map((v, j) => v + ((q[j] - v) * i) / n); bar(out, [o[0], y, o[1]], [o[0], y + 1.1, o[1]], 0.1, 0.1, RAIL); }
    };
    rail([X - 10.9, s * 14.5], [X + 10.9, s * 14.5]);
    for (const u of [-10.9, 10.9]) rail([X + u, s * 8.1], [X + u, s * 14.5]);
  }
  // The concrete post that guards the Cincinnati tower on its downstream side.
  if (k > 0) { stack(out, 'stone', [[-9, rect(X - 0.95, -17, X + 0.95, -14.8), POST], [22.8, rect(X - 0.95, -17, X + 0.95, -14.8), POST], [23.4, rect(X - 0.3, -16.3, X + 0.3, -15.5), POST]]); }
}

/** Anchorages, their houses, and the road on walls and short spans beyond them. */
function banks(out, detail) {
  if (detail < 2) return farBanks(out, detail);
  const cut = (a, b) => line(a, b, detail > 1 ? Math.max(1, Math.round((b - a) / 14)) : 1);
  const FOOT = 4;
  const way = (a, b, half, lo, color, floor) => {
    const xs = cut(a, b);
    run(out, 'stone', xs, -half, half, lo, 0, color, { top: false, ends: true, floor });
    run(out, 'road', xs, -4.3, 4.3, 0, 0, ROAD, { bottom: false, sides: [] });
    for (const s of [-1, 1]) run(out, 'road', xs, s > 0 ? 4.3 : -half, s > 0 ? half : -4.3, 0, 0.25, WALK, { bottom: false, sides: [-s], ends: true });
    if (detail) for (const s of [-1, 1]) {
      const z = (half - 0.2) * s;
      run(out, 'stone', xs, z - 0.2, z + 0.2, 0, 1.15, color, { bottom: false, ends: true });
    }
  };
  way(S0, -END, 11.2, 0, TAN, FOOT);
  way(END, 273, 9.4, 0, TAN, FOOT);
  way(273, 300, 8, -1.6, CONCRETE);
  way(300, 322, 10.5, 0, CONCRETE, FOOT);
  way(322, S1, 8, -1.6, CONCRETE);
  for (const x of [342, 356.6]) if (detail) { abox(out, 'stone', [x - 0.6, FOOT, -6.5], [x + 0.6, 13.2, 6.5], CONCRETE, { bottom: false }); abox(out, 'stone', [x - 0.9, 13.2, -7.8], [x + 0.9, deck(x) - 1.4, 7.8], CONCRETE); }
  // Houses over the anchors, two and two.
  const hip = (x0, x1, z0, z1, y, Y) => {
    const m = Math.min((x1 - x0) / 2 - 0.4, 2.1),
      zc = (z0 + z1) / 2;
    stack(out, 'steel', [[y - 0.25, rect(x0, z0, x1, z1), COPPER], [y - 0.2, rect(x0 - 0.3, z0 - 0.3, x1 + 0.3, z1 + 0.3), COPPER], [y, rect(x0 - 0.3, z0 - 0.3, x1 + 0.3, z1 + 0.3), COPPER], [Y, rect(x0 + m, zc - 0.05, x1 - m, zc + 0.05), COPPER]]);
  };
  for (const s of [-1, 1]) {
    const side = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
    const [z0, z1] = side(3.75, 7.4);
    for (const [x0, x1, eave, ridge] of [[-290, -272, 22, 22.9], [-272, -264.6, 24, 0], [-264.6, -250.2, 22.3, 23.2], [250.2, 266.8, 22.2, 23.1]]) {
      const y = 16;
      abox(out, 'stone', [x0, y, z0], [x1, eave - 0.1, z1], TAN, { bottom: false });
      if (ridge) hip(x0, x1, z0, z1, eave, ridge);
      else abox(out, 'steel', [x0 - 0.2, eave - 0.1, z0 - 0.2], [x1 + 0.2, eave + 0.2, z1 + 0.2], COPPER);
      if (detail < 2) continue;
      const yb = deck((x0 + x1) / 2);
      for (const [h, H, d] of [[yb - 0.2, yb + 0.9, 0.16], [eave - 1.35, eave - 1.05, 0.14], [eave - 0.45, eave - 0.1, 0.2]]) abox(out, 'stone', [x0 - d, h, z0 - d], [x1 + d, H, z1 + d], h < yb ? DARK : LIGHT);
      if (detail < 3) continue;
      const n = Math.max(2, Math.round((x1 - x0) / 4.6));
      for (let i = 0; i <= n; i++) { const x = x0 + 0.45 + ((x1 - x0 - 0.9) * i) / n; for (const [z, d] of [[z0, -1], [z1, 1]]) abox(out, 'stone', [x - 0.45, yb + 0.9, d > 0 ? z : z - 0.12], [x + 0.45, eave - 1.35, d > 0 ? z + 0.12 : z], LIGHT); }
    }
    // Where the upper cable goes down on the Cincinnati side.
    abox(out, 'stone', [286.6, 15.6, s * 7.7 - 0.8], [291.5, 18.4, s * 7.7 + 0.8], CONCRETE, { bottom: true });
  }
  if (!detail) return;
  // Landings of the footways beside the houses in Cincinnati, and the stair down to the bank.
  for (const s of [-1, 1]) {
    const [z0, z1] = s > 0 ? [9.4, 12.4] : [-12.2, -9.4],
      x1 = s > 0 ? 271 : 251.5;
    extrude(out, 'stone', (s > 0 ? [[245.6, 7.95], [END, 7.95], [END, z0], [x1, z0], [x1, z1], [245.6, z1]] : [[245.6, z0], [x1, z0], [x1, z1], [END, z1], [END, -7.95], [245.6, -7.95]]), 16.6, 17.55, CONCRETE, { bottom: true });
    if (s > 0) for (const x of [249.4, 260, 270]) abox(out, 'stone', [x - 0.4, FOOT, 11.4], [x + 0.4, 16.6, 12.2], CONCRETE, { bottom: false });
  }
  const steps = detail > 2 ? 22 : detail > 1 ? 11 : 1;
  if (detail > 1) for (let i = 0; i < steps; i++) { const [a, b] = [251.5 + (16 * i) / steps, 251.5 + (16 * (i + 1)) / steps]; abox(out, 'stone', [a, FOOT, -12.2], [b, 17.5 - (7.6 * (i + 1)) / steps, -9.4], CONCRETE, { bottom: false }); }
  if (detail > 2) bar(out, [251.6, 18.2, -12.1], [267.4, 10.9, -12.1], 0.1, 0.1, RAIL);
}

/** The same banks as plain blocks. */
function farBanks(out, detail) {
  for (const [a, b, h, lo, color, floor] of [[S0, -END, 11.2, 0, TAN, 4], [END, 273, 9.4, 0, TAN, 4], [273, 300, 9, -1.6, CONCRETE], [300, 322, 10.5, 0, CONCRETE, 4], [322, S1, 9, -1.6, CONCRETE]]) {
    run(out, 'stone', [a, b], -h, h, lo, -0.05, color, { ends: true, floor });
    run(out, 'road', [a, b], -4.3, 4.3, 0, 0.06, ROAD, { bottom: false, sides: [] });
    if (detail) for (const s of [-1, 1]) run(out, 'stone', [a, b], (h - 0.2) * s - 0.2, (h - 0.2) * s + 0.2, -0.1, 1.15, color, { bottom: false, ends: true });
  }
  for (const s of [-1, 1])
    for (const [x0, x1] of [[-290, -250.2], [250.2, 266.8]]) {
      const plan = (d) => rect(x0 - d, s > 0 ? 3.75 - d : -7.4 - d, x1 + d, s > 0 ? 7.4 + d : -3.75 + d);
      if (detail) stack(out, 'stone', [[16, plan(0), TAN], [22, plan(0), LIGHT]]);
      stack(out, detail ? 'steel' : 'stone', detail ? [[21.95, plan(0), COPPER], [22, plan(0.3), COPPER], [22.9, rect(x0 + 2, s * 5.6 - 0.1, x1 - 2, s * 5.6 + 0.1), COPPER]] : [[16, plan(0), TAN], [22, plan(0), COPPER], [23, rect(x0 + 2, s * 5.6 - 0.1, x1 - 2, s * 5.6 + 0.1), COPPER]]);
    }
  if (detail) for (const x of [342, 356.6]) abox(out, 'stone', [x - 0.6, 4, -6.5], [x + 0.6, deck(x) - 1.55, 6.5], CONCRETE, { bottom: true });
}

function build(out, detail) {
  roadway(out, detail);
  trusses(out, detail);
  cables(out, detail);
  for (const k of [-1, 1]) {
    if (detail) gateway(out, k, detail);
    tower(out, k, detail);
  }
  banks(out, detail);
}
/** The road between the legs of a tower. */
function gateway(out, k, detail) {
  const [a, b] = [k * TOWER - 6.2, k * TOWER + 6.2];
  run(out, 'road', [a, b], -HALF, HALF, -0.75, 0, ROAD, { ends: detail < 2 });
}
const skyline = (out) => build(out, 0);

const OVER = ['stone', 'steel', 'road'];

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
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

/** A point of the road: x along it, u across, dy over it. */
export const at = (x, u = 0, dy = 0) => [x, deck(x) + dy, u];
