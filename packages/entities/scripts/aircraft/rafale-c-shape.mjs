/** Rafale C outer shape: the hull's longitudinal lines, and the sections sampled from them.
 *
 * Model frame in metres: +Z forward (nose tip 8.3), +Y up from the ground, +X the pilot's left.
 * Each line below is one point of the half section followed from nose to tail as [z, x, y]. The
 * values are read from Kaboldy's three-view (CC BY-SA 3.0), whose plan, side and front elevations
 * were checked against two side photographs with solved cameras; sources and the places where the
 * views disagree are in content/entities/source/aircraft/rafale-c/reference-review.json.
 *
 * The body is one skin of five strips per side that share their edge lines:
 *
 *   spine     crown C, C1, C2, sill S                          (behind the canopy only)
 *   shoulder  S, deck D, Eu, widest line E
 *   under     E, U1, U2, K, L: the hollow under the shoulder that feeds the intake, lower nose
 *   belly     L, keel B
 *   cowl      E (the cowl's top N0 ahead of the merge), N1, N2, N3, root edge R1;
 *             R2, M1 to M5, lower inboard edge L
 *
 * Ahead of `MERGE` the cowls are separate trunks under the shoulder; behind it they and the body
 * are the same surface, which is why the lines meet there instead of one part being laid on another.
 */
import '../../../worldgen/scripts/install-deterministic-math.mjs';

export const NOSE = 8.3,
  RADOME = 6.24,
  WINDSCREEN = 5.92,
  /** The aft edge of the fixed rear glass, where the spine begins. */
  GLASS_END = 2.1,
  LIP = 3.12,
  MERGE = 1.43,
  /** The elevon hinge line: the body steps in from the wing root to the shelf beside the elevon. */
  HINGE = -3.77,
  TAIL = -5.42,
  /** Half-distance between the engines and their height. */
  ENGINE = [0.61, 1.92];

/** Value at z of a line of [z, ...values], z falling, by monotone cubic: no overshoot between
 * measured stations, so a straight run stays straight. */
export function along(line, z) {
  const n = line.length;
  if (z >= line[0][0]) return line[0].slice(1);
  if (z <= line[n - 1][0]) return line[n - 1].slice(1);
  let i = 0;
  while (line[i + 1][0] > z) i++;
  const h = line[i + 1][0] - line[i][0],
    t = (z - line[i][0]) / h;
  const slope = (k, c) => (line[k + 1][c] - line[k][c]) / (line[k + 1][0] - line[k][0]);
  const tangent = (k, c) => {
    if (k === 0) return slope(0, c);
    if (k === n - 1) return slope(n - 2, c);
    const a = slope(k - 1, c),
      b = slope(k, c);
    if (a * b <= 0) return 0;
    const wa = line[k][0] - line[k - 1][0],
      wb = line[k + 1][0] - line[k][0],
      p = 2 * wb + wa,
      q = wb + 2 * wa;
    return (p + q) / (p / a + q / b);
  };
  return line[i].slice(1).map((v, j) => {
    const c = j + 1,
      w = line[i + 1][c],
      s = t * t,
      u = s * t;
    return (
      (2 * u - 3 * s + 1) * v +
      (u - 2 * s + t) * h * tangent(i, c) +
      (3 * s - 2 * u) * w +
      (u - s) * h * tangent(i + 1, c)
    );
  });
}

// The radome: round sections from the tip to the joint. [z, half-width, top, bottom]
const radome = [
  [8.3, 0.004, 1.627, 1.619],
  [8.1, 0.052, 1.703, 1.599],
  [7.91, 0.102, 1.777, 1.574],
  [7.57, 0.19, 1.906, 1.531],
  [7.23, 0.271, 2.022, 1.49],
  [6.81, 0.357, 2.149, 1.445],
  [6.56, 0.41, 2.228, 1.42],
  [RADOME, 0.46, 2.325, 1.405],
];
const onRadome = (degrees) =>
  radome.map(([z, w, top, bottom]) => {
    const a = (degrees * Math.PI) / 180;
    return [z, Math.sin(a) * w, (top + bottom) / 2 + (Math.cos(a) * (top - bottom)) / 2];
  });

/** Half-thickness of the wing section as a fraction of chord, at chord fraction u: a thin
 * symmetric section, 4.9 % thick as the root rib measures in the front elevation. */
const SECTION = [
  [0, 0],
  [0.005, 0.0038],
  [0.0125, 0.0058],
  [0.025, 0.0079],
  [0.05, 0.0108],
  [0.1, 0.0149],
  [0.2, 0.0201],
  [0.3, 0.0233],
  [0.4, 0.0246],
  [0.5, 0.0241],
  [0.6, 0.0214],
  [0.7, 0.0171],
  [0.8, 0.0119],
  [0.9, 0.0064],
  [1, 0.0008],
];
export function sectionHalf(u) {
  let i = 1;
  while (i < SECTION.length - 1 && SECTION[i][0] < u) i++;
  const [a, b] = [SECTION[i - 1], SECTION[i]];
  return a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0]);
}
/** Wing planform at span station x: leading edge, trailing edge and mid-height. The leading edge
 * runs straight from the root (1.87, 0.51) to the tip rail (5.21, -2.85), 45 degrees of sweep. */
export const WING_ROOT = 1.87,
  WING_TIP = 5.21;
export const wingAt = (x) => {
  const t = (x - WING_ROOT) / (WING_TIP - WING_ROOT);
  return {
    x,
    y: 1.788 - 0.291 * t,
    front: 0.51 - 3.36 * t,
    back: -4.642 + 0.242 * t,
  };
};
/** Half the wing's thickness at (x, z). */
export const wingHalf = (x, z) => {
  const { front, back } = wingAt(x);
  return sectionHalf(Math.max(0, Math.min(1, (front - z) / (front - back)))) * (front - back);
};

const LINES = {
  // The crown, and the edge of the cockpit opening behind it: the same line of the skin, which
  // parts at the windscreen's foot.
  S: [
    ...onRadome(0),
    [WINDSCREEN, 0, 2.438],
    [5.87, 0.13, 2.418],
    [5.78, 0.232, 2.382],
    [5.65, 0.325, 2.352],
    [5.3, 0.395, 2.366],
    [4.97, 0.43, 2.39],
    [4.2, 0.485, 2.43],
    [3.54, 0.49, 2.465],
    [2.6, 0.49, 2.495],
    [1.43, 0.5, 2.503],
    [-1.5, 0.5, 2.495],
    [-3, 0.48, 2.475],
    [-4.6, 0.42, 2.45],
    [TAIL, 0.3, 2.415],
  ],
  D: [
    ...onRadome(38),
    [WINDSCREEN, 0.345, 2.3],
    [5.65, 0.44, 2.24],
    [5.3, 0.51, 2.255],
    [4.97, 0.56, 2.285],
    [4.2, 0.72, 2.345],
    [3.54, 0.84, 2.41],
    [2.6, 0.9, 2.447],
    [1.43, 0.88, 2.455],
    [-1.5, 0.85, 2.455],
    [-3, 0.82, 2.45],
    [-4.6, 0.72, 2.428],
    [TAIL, 0.61, 2.412],
  ],
  Eu: [
    ...onRadome(66),
    [WINDSCREEN, 0.462, 2.12],
    [5.65, 0.512, 2.105],
    [4.97, 0.67, 2.145],
    [4.2, 0.92, 2.205],
    [3.54, 1.11, 2.268],
    [3.2, 1.175, 2.3],
    [2.6, 1.212, 2.325],
    [1.43, 1.19, 2.332],
    [0.5, 1.12, 2.342],
    [-1.5, 1.11, 2.342],
    [-3, 1.07, 2.33],
    [-4.6, 0.93, 2.325],
    [TAIL, 0.868, 2.337],
  ],
  // The widest line: the plan view's outline from the nose to the canard.
  E: [
    ...onRadome(90),
    [WINDSCREEN, 0.497, 1.93],
    [5.65, 0.535, 1.967],
    [5.22, 0.63, 2.008],
    [4.97, 0.7, 2.033],
    [4.54, 0.85, 2.07],
    [4.2, 0.97, 2.095],
    [3.87, 1.09, 2.117],
    [3.54, 1.18, 2.136],
    [3.2, 1.25, 2.16],
    [2.86, 1.28, 2.172],
    [2.6, 1.29, 2.177],
    [1.43, 1.29, 2.186],
    [0.5, 1.285, 2.222],
    [-1.5, 1.28, 2.224],
    [-3, 1.245, 2.215],
    [-4.6, 1.09, 2.205],
    [TAIL, 1.02, 2.188],
  ],
  U1: [
    ...onRadome(106),
    [WINDSCREEN, 0.483, 1.8],
    [5.65, 0.522, 1.855],
    [4.97, 0.678, 1.93],
    [4.2, 0.925, 2],
    [3.54, 1.105, 2.03],
    [3.2, 1.165, 2.055],
    [2.6, 1.2, 2.07],
    [MERGE, 1.2, 2.08],
  ],
  U2: [
    ...onRadome(124),
    [WINDSCREEN, 0.447, 1.67],
    [5.65, 0.487, 1.725],
    [4.97, 0.605, 1.8],
    [4.2, 0.74, 1.862],
    [3.54, 0.81, 1.9],
    [3.2, 0.835, 1.918],
    [2.6, 0.85, 1.925],
    [MERGE, 0.85, 1.925],
  ],
  K: [
    ...onRadome(144),
    [WINDSCREEN, 0.355, 1.53],
    [5.65, 0.41, 1.57],
    [4.97, 0.495, 1.645],
    [4.2, 0.52, 1.69],
    [3.54, 0.53, 1.71],
    [3.2, 0.53, 1.718],
    [2.6, 0.53, 1.72],
    [MERGE, 0.53, 1.72],
  ],
  L: [
    ...onRadome(162),
    [WINDSCREEN, 0.19, 1.408],
    [5.65, 0.235, 1.395],
    [4.97, 0.265, 1.365],
    [4.2, 0.27, 1.34],
    [3.54, 0.27, 1.322],
    [3.2, 0.27, 1.308],
    [2.35, 0.3, 1.2],
    [1.43, 0.3, 1.19],
    [0.17, 0.3, 1.192],
    [-1.53, 0.3, 1.228],
    [-3.05, 0.3, 1.3],
    [-3.77, 0.3, 1.36],
    [-4.6, 0.31, 1.44],
    [TAIL, 0.329, 1.519],
  ],
  B: [
    ...onRadome(180),
    [5.65, 0, 1.37],
    [5.36, 0, 1.349],
    [4.38, 0, 1.316],
    [3.3, 0, 1.29],
    [2.6, 0, 1.262],
    [1.43, 0, 1.24],
    [0.17, 0, 1.243],
    [-1.53, 0, 1.275],
    [-3.05, 0, 1.352],
    [-4.6, 0, 1.5],
    [TAIL, 0, 1.62],
  ],
  // The spine behind the glass. The crown falls from the rear glass to the fin's root.
  C: [
    [GLASS_END, 0, 2.915],
    [1.8, 0, 2.862],
    [1.3, 0, 2.815],
    [0.5, 0, 2.77],
    [-0.7, 0, 2.72],
    [-1.5, 0, 2.7],
    [-3, 0, 2.655],
    [-4.6, 0, 2.625],
    [TAIL, 0, 2.612],
  ],
  C1: [
    [GLASS_END, 0.235, 2.846],
    [1.8, 0.24, 2.8],
    [1.3, 0.24, 2.762],
    [0.5, 0.235, 2.722],
    [-0.7, 0.225, 2.68],
    [-1.5, 0.215, 2.664],
    [-3, 0.2, 2.625],
    [-4.6, 0.185, 2.6],
    [TAIL, 0.14, 2.585],
  ],
  C2: [
    [GLASS_END, 0.42, 2.695],
    [1.8, 0.41, 2.66],
    [1.3, 0.4, 2.62],
    [0.5, 0.385, 2.6],
    [-1.5, 0.35, 2.57],
    [-3, 0.31, 2.545],
    [-4.6, 0.265, 2.515],
    [TAIL, 0.175, 2.485],
  ],
};
// The cowl ahead of the hinge step, lip to wing root; and the narrower body behind it.
const COWL = {
  N0: [
    [LIP, 1.168, 1.952],
    [2.4, 1.235, 2.032],
    [1.9, 1.268, 2.09],
    [MERGE, 1.29, 2.186],
  ],
  N1: [
    [LIP, 1.212, 1.905],
    [2.4, 1.3, 1.985],
    [1.9, 1.352, 2.04],
    [MERGE, 1.388, 2.1],
    [0.5, 1.42, 2.112],
    [-0.7, 1.42, 2.143],
    [-1.5, 1.42, 2.143],
    [-3, 1.39, 2.125],
    [HINGE, 1.355, 2.105],
  ],
  N2: [
    [LIP, 1.232, 1.852],
    [2.4, 1.347, 1.908],
    [1.9, 1.425, 1.945],
    [MERGE, 1.485, 1.975],
    [0.5, 1.585, 1.968],
    [-0.7, 1.57, 2.034],
    [-1.5, 1.57, 2.036],
    [-3, 1.56, 2.02],
    [HINGE, 1.545, 1.99],
  ],
  N3: [
    [LIP, 1.24, 1.8],
    [2.4, 1.366, 1.835],
    [1.9, 1.475, 1.855],
    [MERGE, 1.552, 1.856],
    [0.5, 1.745, 1.862],
    [-0.2, 1.74, 1.925],
    [-0.9, 1.74, 1.955],
    [-1.5, 1.74, 1.956],
    [-3, 1.74, 1.93],
    [HINGE, 1.735, 1.895],
  ],
  // The sharp edge that grows out of the cowl ahead of the wing: the plan view's outline.
  R: [
    [LIP, 1.243, 1.752],
    [2.4, 1.368, 1.76],
    [2.05, 1.415, 1.764],
    [1.72, 1.485, 1.768],
    [MERGE, 1.585, 1.772],
    [1.18, 1.68, 1.777],
    [0.84, 1.79, 1.784],
    [0.51, WING_ROOT, 1.788],
    [HINGE, WING_ROOT, 1.788],
  ],
  M1: [
    [LIP, 1.23, 1.68],
    [2.4, 1.346, 1.64],
    [1.9, 1.42, 1.625],
    [MERGE, 1.49, 1.64],
    [0.5, 1.625, 1.668],
    [-0.7, 1.605, 1.625],
    [-1.5, 1.6, 1.622],
    [-3, 1.58, 1.645],
    [HINGE, 1.58, 1.672],
  ],
  M2: [
    [LIP, 1.192, 1.56],
    [2.4, 1.292, 1.51],
    [1.9, 1.342, 1.492],
    [MERGE, 1.385, 1.486],
    [0.5, 1.435, 1.492],
    [-1.5, 1.43, 1.502],
    [-3, 1.38, 1.552],
    [HINGE, 1.33, 1.585],
  ],
  M3: [
    [LIP, 1.108, 1.423],
    [2.4, 1.205, 1.355],
    [1.9, 1.24, 1.328],
    [MERGE, 1.268, 1.312],
    [0.5, 1.288, 1.305],
    [-1.5, 1.28, 1.332],
    [-3, 1.21, 1.395],
    [HINGE, 1.16, 1.44],
  ],
  M4: [
    [LIP, 0.95, 1.262],
    [2.4, 1.03, 1.2],
    [MERGE, 1.09, 1.178],
    [0.5, 1.115, 1.18],
    [-1.5, 1.105, 1.215],
    [-3, 1.02, 1.285],
    [HINGE, 0.975, 1.335],
  ],
  M5: [
    [LIP, 0.7, 1.178],
    [2.4, 0.712, 1.13],
    [MERGE, 0.72, 1.105],
    [0.17, 0.72, 1.108],
    [-1.53, 0.715, 1.148],
    [-3.05, 0.695, 1.228],
    [HINGE, 0.672, 1.286],
  ],
  N9: [
    [LIP, 0.35, 1.21],
    [2.35, 0.3, 1.2],
    [1.43, 0.3, 1.19],
  ],
};
// The engine bays behind the hinge, closing on the round collars of the nozzles; the shelf that
// carries the flare dispensers keeps the line of the inboard elevon's root.
const SHELF = 1.49;
const BAY = {
  N1: [
    [HINGE, 1.3, 2.105],
    [-4.6, 1.185, 2.082],
    [TAIL, 1.1, 2.01],
  ],
  N2: [
    [HINGE, 1.37, 1.985],
    [-4.6, 1.265, 1.962],
    [TAIL, 1.172, 1.9],
  ],
  N3: [
    [HINGE, 1.415, 1.892],
    [-4.6, 1.375, 1.88],
    [TAIL, 1.335, 1.862],
  ],
  R1: [
    [HINGE, SHELF, 1.862],
    [TAIL, SHELF, 1.855],
  ],
  R2: [
    [HINGE, SHELF, 1.728],
    [TAIL, SHELF, 1.735],
  ],
  M1: [
    [HINGE, 1.335, 1.7],
    [-4.6, 1.245, 1.7],
    [TAIL, 1.14, 1.745],
  ],
  M2: [
    [HINGE, 1.235, 1.573],
    [-4.6, 1.142, 1.61],
    [TAIL, 1.054, 1.713],
  ],
  M3: [
    [HINGE, 1.13, 1.437],
    [-4.6, 1.03, 1.5],
    [TAIL, 0.956, 1.573],
  ],
  M4: [
    [HINGE, 0.972, 1.335],
    [-4.6, 0.895, 1.398],
    [TAIL, 0.817, 1.476],
  ],
  M5: [
    [HINGE, 0.672, 1.286],
    [-4.6, 0.64, 1.36],
    [TAIL, 0.61, 1.43],
  ],
};

/** Catmull-Rom through 2-D controls, `cuts[i]` parts each; `before` and `after` are the phantom
 * neighbours that set the end slopes (reflected when absent). */
function spline(points, cuts, before, after) {
  const reflect = (a, b) => a.map((v, k) => 2 * v - b[k]),
    all = [
      before ?? reflect(points[0], points[1]),
      ...points,
      after ?? reflect(points.at(-1), points.at(-2)),
    ],
    out = [];
  for (let i = 1; i + 2 < all.length; i++) {
    const [a, b, c, d] = [all[i - 1], all[i], all[i + 1], all[i + 2]];
    // Centripetal spacing: closely set controls beside long spans cannot loop or overshoot.
    const knot = (p, q) => Math.max(1e-4, Math.pow(Math.hypot(q[0] - p[0], q[1] - p[1]), 0.5)),
      t1 = knot(a, b),
      t2 = t1 + knot(b, c),
      t3 = t2 + knot(c, d);
    for (let k = 0; k < cuts[i - 1]; k++) {
      const t = t1 + ((t2 - t1) * k) / cuts[i - 1],
        mix = (p, q, s, e) => p.map((v, n) => (v * (e - t) + q[n] * (t - s)) / (e - s)),
        a1 = mix(a, b, 0, t1),
        a2 = mix(b, c, t1, t2),
        a3 = mix(c, d, t2, t3),
        b1 = mix(a1, a2, 0, t2),
        b2 = mix(a2, a3, t1, t3);
      out.push(mix(b1, b2, t1, t2));
    }
  }
  out.push([...points.at(-1)]);
  return out;
}
const lerp2 = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);

const CUTS = {
  spine: [2, 3, 2],
  shoulder: [3, 3, 2],
  under: [2, 3, 3, 2],
  belly: [3],
  cowlTop: [2, 2, 2, 3],
  cowlLow: [3, 2, 3, 3, 3, 3],
};
/** The strips of the right-hand (+X) half section at z, each a row of [x, y] with a fixed count.
 * `aft` picks the side of the step at the hinge line. */
export function section(z, aft = z < HINGE) {
  const at = (name) => along(LINES[name], z),
    cowl = (name) => along((aft ? BAY : COWL)[name], z);
  const S = at('S'),
    D = at('D'),
    Eu = at('Eu'),
    E = at('E'),
    L = at('L'),
    B = at('B');
  const forward = z >= MERGE,
    strips = {};
  // Root edge: one sharp line ahead of the wing, opening to the thickness of its root rib.
  let R1, R2;
  if (aft) [R1, R2] = [cowl('R1'), cowl('R2')];
  else {
    const [x, y] = cowl('R'),
      half = z < 0.51 ? wingHalf(WING_ROOT, z) : 0;
    [R1, R2] = [
      [x, y + half],
      [x, y - half],
    ];
  }
  const N0 = forward ? along(COWL.N0, z) : E,
    N1 = cowl('N1'),
    low = forward ? along(COWL.N9, z) : L;
  // The skin leaves the sharp chine freely and, along the wing, runs out level with it.
  const rooted = (edge, inner, wing) =>
    lerp2(
      edge.map((v, k) => 2 * v - inner[k]),
      wing,
      Math.max(0, Math.min(1, (0.9 - z) / 0.9)),
    );
  // Ahead of the merge the shoulder ends in its own rolled edge; over the last half metre its
  // slope there turns to follow the cowl, so the joined surface has no crease.
  const U1 = at('U1'),
    joined = Math.max(0, Math.min(1, (1.95 - z) / (1.95 - MERGE)));
  if (z <= GLASS_END)
    strips.spine = spline(
      [at('C'), at('C1'), at('C2'), S],
      CUTS.spine,
      [-at('C1')[0], at('C1')[1]],
      D,
    );
  strips.shoulder = spline(
    [S, D, Eu, E],
    CUTS.shoulder,
    z > WINDSCREEN ? [-D[0], D[1]] : z <= GLASS_END ? at('C2') : undefined,
    lerp2(U1, N1, joined),
  );
  if (forward) {
    strips.under = spline([E, U1, at('U2'), at('K'), L], CUTS.under, Eu, B);
  }
  strips.belly = spline(
    [L, B],
    CUTS.belly,
    forward ? lerp2(at('K'), cowl('M5'), Math.max(0, Math.min(1, (3 - z) / 0.8))) : cowl('M5'),
    [-L[0], L[1]],
  );
  if (z <= LIP) {
    strips.cowlTop = spline(
      [N0, N1, cowl('N2'), cowl('N3'), R1],
      CUTS.cowlTop,
      forward ? lerp2([2 * N0[0] - N1[0], 2 * N0[1] - N1[1]], Eu, joined) : Eu,
      aft ? undefined : rooted(R1, cowl('N3'), [2.3, R1[1] - 0.04]),
    );
    strips.cowlLow = spline(
      [R2, cowl('M1'), cowl('M2'), cowl('M3'), cowl('M4'), cowl('M5'), low],
      CUTS.cowlLow,
      aft ? undefined : rooted(R2, cowl('M1'), [2.3, R2[1] + 0.01]),
      B,
    );
  }
  return strips;
}

/** Stations of the skin, nose to tail, closer together where the lines bend. */
export const STATIONS = (() => {
  const marks = [
    [NOSE, 8.1, 1],
    [8.1, RADOME, 9],
    [RADOME, WINDSCREEN, 2],
    [WINDSCREEN, 5.65, 4],
    [5.65, LIP, 14],
    [LIP, GLASS_END, 7],
    [GLASS_END, MERGE, 5],
    [MERGE, 0.51, 7],
    [0.51, 0.3, 3],
    [0.3, HINGE, 20],
    [HINGE, TAIL, 9],
  ];
  const out = [NOSE];
  for (const [a, b, n] of marks)
    for (let i = 1; i <= n; i++) out.push(Math.round((a + ((b - a) * i) / n) * 1e5) / 1e5);
  return out;
})();

/**
 * The splitter plate between the forebody and the duct, in front elevation from its outer top
 * corner to its pointed foot, then its leading edge's z at each point. It stands off the body so
 * the slow air against the skin passes outside the intake.
 */
const PLATE = [
  // x, y, leading z
  [1.178, 1.962, 3.2],
  [0.93, 1.861, 3.27],
  [0.72, 1.775, 3.3],
  [0.632, 1.71, 3.305],
  [0.57, 1.63, 3.3],
  [0.495, 1.505, 3.285],
  [0.4, 1.318, 3.22],
  [0.31, 1.143, 3.08],
];
/** The plate's line at z: its foot draws up into the belly behind the lip and its top corner runs
 * on inside the cowl. */
export function plateLine(z) {
  const back = Math.max(0, Math.min(1, (3.0 - z) / 0.6)),
    ease = back * back * (3 - 2 * back),
    top = along(COWL.N0, Math.min(z, LIP)),
    foot = along(COWL.N9, Math.min(z, LIP));
  const points = PLATE.map(([x, y], i) => {
    if (i === 0) return lerp2([x, y], [top[0] - 0.012, top[1] - 0.01], ease);
    if (i === PLATE.length - 1) return lerp2([x, y], [foot[0] + 0.01, foot[1] + 0.005], ease);
    return [x, y];
  });
  return spline(points, [2, 2, 2, 2, 2, 2, 2]);
}
/** z of the plate's leading edge at each point of `plateLine`. */
export const plateEdge = spline(
  PLATE.map(([, , z], i) => [i, z]),
  [2, 2, 2, 2, 2, 2, 2],
).map(([, z]) => z);

/** Height of the fin's section planes: leading edge, hinge line and trailing edge at y. */
export const FIN = {
  root: 2.67,
  tip: 4.64,
  /** The long concave fillet out of the spine, then a straight edge. */
  lead: [
    [2.67, -1.55],
    [2.7, -1.9],
    [2.745, -2.2],
    [2.83, -2.5],
    [2.986, -2.79],
    [3.186, -3.18],
    [4.633, -5.247],
    [4.8, -5.486],
  ],
  hinge: (y) => -5.04 - ((y - 2.67) * 1.14) / 1.963,
  trail: (y) => -5.777 - ((y - 2.67) * 0.923) / 1.963,
  half: (y) => 0.107 - ((y - 3.2) * 0.065) / 1.43,
};
export function finLead(y) {
  const line = FIN.lead;
  let i = 1;
  while (i < line.length - 1 && line[i][0] < y) i++;
  const [a, b] = [line[i - 1], line[i]];
  return a[1] + ((b[1] - a[1]) * (y - a[0])) / (b[0] - a[0]);
}

/** The glass over the cockpit: [z, crown y]. Its sides stand on the sill line S. The windscreen is
 * a straight raked pane to the bow, the peak is over the pilot's helmet, and the fixed rear glass
 * falls to the spine (side photographs of 114 and 133 through their solved cameras). */
const CROWN = [
  [WINDSCREEN, 2.44],
  [5.55, 2.632],
  [5.1, 2.866],
  [4.7, 3.062],
  [4.4, 3.166],
  [4.05, 3.212],
  [3.7, 3.197],
  [3.2, 3.122],
  [2.55, 3.003],
  [GLASS_END, 2.915],
];
/** A point of the glass at station z, `t` from the sill (0) to the crown (1), `out` metres off it. */
export function glassAt(z, t, out = 0) {
  const [w, sill] = along(LINES.S, z),
    [top] = along(CROWN, z),
    h = top - sill,
    a = (t * Math.PI) / 2,
    // Slightly slimmer than an ellipse, as the front elevation's arch measures.
    power = 2 / 1.86,
    x = w * Math.pow(Math.cos(a), power),
    y = h * Math.pow(Math.sin(a), power);
  if (!out || w < 1e-6 || h < 1e-6) return [Math.max(0, x), sill + y, z];
  const nx = Math.pow(Math.max(0, x / w), 0.86) / w,
    ny = Math.pow(Math.max(0, y / h), 0.86) / h,
    k = out / Math.hypot(nx, ny);
  return [Math.max(0, x + nx * k), sill + y + ny * k, z];
}
/** The cockpit frames lie in raked planes: the windscreen bow leans aft at its foot, the frame
 * behind the seat and the end of the glass forward. Each gives the z of its arch at `t`
 * (triangulated from the two solved photographs; the drawing is of the two-seat B). */
const raked = (foot, top) => (t) =>
  foot + (top - foot) * Math.pow(Math.sin((t * Math.PI) / 2), 1.1);
export const BOW = raked(4.4, 4.6),
  REAR_FRAME = raked(3.36, 3.2),
  GLASS_TAIL = raked(2.36, 2.19);
/** The sill's half-width and height at z. */
export const sillAt = (z) => along(LINES.S, z);
