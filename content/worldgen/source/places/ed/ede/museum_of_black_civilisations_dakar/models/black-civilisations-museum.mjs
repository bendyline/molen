/** Museum of Black Civilisations, Dakar: a round drum of stepped stone boards under a deep ring, six ringed columns before a flared glass wall, and a wide glazed crown with bronze fins. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.88, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95, metallic: 0 },
  bronze: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'Bronze fins, soffit and letters',
    roughness: 0.66,
    metallic: 0,
  },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark glazing',
    roughness: 0.32,
    metallic: 0,
  },
};
const STONE = rgb('d6bfa6'),
  PLAIN = rgb('dac6b0'),
  LINE = rgb('9d8570'),
  PAVING = rgb('c9b89f'),
  STEP = rgb('b8a68c'),
  ROOF = rgb('b7ab9a');
const BRONZE = rgb('9c6549'),
  SOFFIT = rgb('8a6552'),
  GREEN = rgb('77765f'),
  SIGN = rgb('a4513f');
const GLASS = rgb('55686d'),
  PALE_GLASS = rgb('93a7a5'),
  PANEL = rgb('7d8687'),
  DARK = rgb('3a4043');

/** Half angle of the great opening, seen from the middle of the drum; angle 0 is the entrance axis. */
const OPEN = 0.6,
  TAU = 2 * Math.PI;
/** Middle of the crown, read from the photograph. */
const CROWN = [-3.3, 1];
const at = (a, r, y, c = [0, 0]) => [c[0] + r * Math.sin(a), y, c[1] + r * Math.cos(a)];
const out2 = (a, y = 0) => [Math.sin(a), y, Math.cos(a)];
const minus = (v) => v.map((x) => -x);
/** A flat face turned toward `want`, whichever way its corners were listed. */
function face(out, slot, points, want, color) {
  const n = normalFor(...points.slice(0, 3));
  const p = n[0] * want[0] + n[1] * want[1] + n[2] * want[2] < 0 ? [...points].reverse() : points;
  if (p.length === 4) quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
  else
    out.addTriangle(
      slot,
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      color,
    );
}
/** Part of a cone or flat ring between two angles; `look` is 1 outward, -1 inward, 'up' or 'down'. */
function sweep(out, slot, a0, a1, n, [r0, y0], [r1, y1], look, color, c) {
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / n,
      b = a0 + ((a1 - a0) * (i + 1)) / n,
      m = (a + b) / 2;
    const want =
      look === 'up' ? [0, 1, 0] : look === 'down' ? [0, -1, 0] : out2(m).map((v) => v * look);
    face(
      out,
      slot,
      [at(a, r0, y0, c), at(b, r0, y0, c), at(b, r1, y1, c), at(a, r1, y1, c)],
      want,
      color,
    );
  }
}
/** Stepped boards: each one leans out toward its lower edge and leaves a dark reveal above the next. */
function boards(out, a0, a1, n, levels, radius) {
  for (let k = 0; k + 1 < levels.length; k++) {
    const [y0, y1] = [levels[k], levels[k + 1]],
      r = radius(y1),
      t = r - 0.11;
    sweep(out, 'wall', a0, a1, n, [radius(y0), y0], [t, y1 - 0.12], 1, STONE);
    sweep(out, 'wall', a0, a1, n, [t, y1 - 0.12], [r, y1], 1, LINE);
  }
}
const LOWER = [3.3, 3.8, 4.56, 5.33, 6.12, 6.91, 7.7, 8.5, 9.3, 10.12, 10.94],
  RING = [11.44, 12.24, 12.96, 13.65, 14.34, 15.02];
const lowerRadius = (y) => 42.93 - ((y - 3.3) / 7.64) * 0.75,
  ringRadius = (y) => 42.6 - ((y - 11.44) / 3.58) * 0.2;

const FONT = {
  M: [
    [0, 0, 0, 1],
    [0, 1, 0.5, 0.35],
    [0.5, 0.35, 1, 1],
    [1, 1, 1, 0],
  ],
  U: [
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [1, 0, 1, 1],
  ],
  S: [
    [1, 1, 0, 1],
    [0, 1, 0, 0.5],
    [0, 0.5, 1, 0.5],
    [1, 0.5, 1, 0],
    [1, 0, 0, 0],
  ],
  E: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [0, 0.5, 0.8, 0.5],
    [0, 0, 1, 0],
  ],
  D: [
    [0, 0, 0, 1],
    [0, 1, 0.7, 1],
    [0.7, 1, 1, 0.7],
    [1, 0.7, 1, 0.3],
    [1, 0.3, 0.7, 0],
    [0.7, 0, 0, 0],
  ],
  C: [
    [1, 1, 0, 1],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
  ],
  I: [[0.5, 0, 0.5, 1]],
  V: [
    [0, 1, 0.5, 0],
    [0.5, 0, 1, 1],
  ],
  L: [
    [0, 1, 0, 0],
    [0, 0, 1, 0],
  ],
  A: [
    [0, 0, 0.5, 1],
    [0.5, 1, 1, 0],
    [0.2, 0.4, 0.8, 0.4],
  ],
  T: [
    [0, 1, 1, 1],
    [0.5, 1, 0.5, 0],
  ],
  O: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [1, 1, 1, 0],
    [1, 0, 0, 0],
  ],
  N: [
    [0, 0, 0, 1],
    [0, 1, 1, 0],
    [1, 0, 1, 1],
  ],
  R: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [1, 1, 1, 0.5],
    [1, 0.5, 0, 0.5],
    [0.4, 0.5, 1, 0],
  ],
};
function sign(out) {
  const width = 0.66,
    height = 0.9,
    thick = 0.09;
  [...'MUSEE DES CIVILISATIONS NOIRES'].forEach((letter, i) => {
    for (const [k, [x0, y0, x1, y1]] of (FONT[letter] ?? []).entries()) {
      const p = [x0 * width, y0 * height],
        q = [x1 * width, y1 * height],
        l = Math.hypot(q[0] - p[0], q[1] - p[1]),
        d = [(q[0] - p[0]) / l, (q[1] - p[1]) / l],
        m = [-d[1] * thick, d[0] * thick];
      const spot = ([x, y], s, e) => {
        const a = 0.575 + i * 0.0232 + (x + m[0] * s + d[0] * thick * e) / 42.7;
        return at(a, 42.8 + 0.035 * (k % 3), 14.48 + y + m[1] * s + d[1] * thick * e);
      };
      face(
        out,
        'bronze',
        [spot(p, -1, -1), spot(q, -1, 1), spot(q, 1, 1), spot(p, 1, -1)],
        out2(0.575 + i * 0.0232),
        SIGN,
      );
    }
  });
}

function columns(out, tier) {
  const n = [4, 8, 14][tier];
  for (const a of [-0.354, -0.237, -0.12, 0.12, 0.237, 0.354]) {
    const [cx, , cz] = at(a, 40.75, 0);
    const tube = (r0, y0, r1, y1, slot, color, look = 1) => {
      for (let i = 0; i < n; i++) {
        const u = (TAU * i) / n,
          v = (TAU * (i + 1)) / n,
          m = (u + v) / 2,
          p = (w, r, y) => [cx + r * Math.sin(w), y, cz + r * Math.cos(w)];
        face(
          out,
          slot,
          [p(u, r0, y0), p(v, r0, y0), p(v, r1, y1), p(u, r1, y1)],
          look === 'up' ? [0, 1, 0] : look === 'down' ? [0, -1, 0] : out2(m),
          color,
        );
      }
    };
    if (tier < 2) {
      tube(0.64, 0, 0.62, tier ? 9.4 : 10.8, 'wall', STONE);
      if (tier) tube(0.6, 9.4, 0.6, 10.8, 'bronze', BRONZE);
      continue;
    }
    tube(0.92, 0, 0.92, 0.12, 'wall', STONE);
    tube(0.92, 0.12, 0.68, 0.32, 'wall', STONE);
    for (let k = 0; k < 8; k++) {
      const y = 0.32 + k * 1.13;
      tube(0.64, y, 0.64, y + 1.03, 'wall', STONE);
      tube(0.6, y + 1.03, 0.6, y + 1.13, 'wall', LINE);
    }
    tube(0.54, 9.36, 0.54, 10.8, 'bronze', DARK);
    for (const y of [9.36, 9.8, 10.24, 10.62]) tube(0.62, y, 0.62, y + 0.14, 'bronze', BRONZE);
    for (let i = 0; i < 8; i++) {
      const w = (TAU * i) / 8,
        p = (e, r, y) => [
          cx + r * Math.sin(w) + e * Math.cos(w),
          y,
          cz + r * Math.cos(w) - e * Math.sin(w),
        ];
      face(
        out,
        'bronze',
        [p(-0.07, 0.66, 9.36), p(0.07, 0.66, 9.36), p(0.07, 0.66, 10.76), p(-0.07, 0.66, 10.76)],
        out2(w),
        BRONZE,
      );
    }
    tube(1.2, 10.7, 1.2, 10.8, 'bronze', BRONZE);
    tube(0.5, 10.7, 1.2, 10.7, 'bronze', BRONZE, 'down');
  }
}

/** Bronze blades standing out from a conical glass wall. */
function fins(out, a0, a1, count, [r0, y0], [r1, y1], depth, half, c) {
  for (let i = 0; i <= count; i++) {
    const a = a0 + ((a1 - a0) * i) / count,
      e = half / r1;
    for (const s of [-1, 1])
      face(
        out,
        'bronze',
        [
          at(a + s * e, r0, y0, c),
          at(a + s * e, r0 + depth, y0, c),
          at(a + s * e, r1 + depth, y1, c),
          at(a + s * e, r1, y1, c),
        ],
        [s * Math.cos(a), 0, -s * Math.sin(a)],
        BRONZE,
      );
    face(
      out,
      'bronze',
      [
        at(a - e, r0 + depth, y0, c),
        at(a + e, r0 + depth, y0, c),
        at(a + e, r1 + depth, y1, c),
        at(a - e, r1 + depth, y1, c),
      ],
      out2(a),
      BRONZE,
    );
  }
}

function build(out, tier) {
  const n = [28, 48, 96][tier],
    front = [6, 10, 18][tier],
    rear = n - front,
    far = TAU - OPEN;
  // Terrace with steps before the opening and a plain edge beside them.
  const S0 = -0.47,
    S1 = 0.355,
    END = 1.25,
    BASE = -4;
  sweep(out, 'wall', -END, END, [10, 18, 36][tier], [33, 0], [45.2, 0], 'up', PAVING);
  for (const [a, b, m] of [
    [-END, S0, [3, 5, 10][tier]],
    [S1, END, [3, 5, 12][tier]],
  ]) {
    sweep(out, 'wall', a, b, m, [45.2, 0], [48.4, 0], 'up', PAVING);
    sweep(out, 'wall', a, b, m, [48.4, BASE], [48.4, 0], 1, STEP);
  }
  const steps = tier === 2 ? 6 : tier === 1 ? 3 : 1,
    treads = [2, 6, 14][tier];
  for (let i = 0; i < steps; i++) {
    const r = 45.2 + (3.2 * i) / steps,
      y = (-0.9 * i) / steps,
      low = i + 1 === steps ? BASE : (-0.9 * (i + 1)) / steps;
    if (i) sweep(out, 'wall', S0, S1, treads, [r, y], [r + 3.2 / steps, y], 'up', PAVING);
    sweep(
      out,
      'wall',
      S0,
      S1,
      treads,
      [i ? r + 3.2 / steps : r, low],
      [i ? r + 3.2 / steps : r, y],
      1,
      STEP,
    );
  }
  if (tier)
    sweep(
      out,
      'wall',
      S0,
      S1,
      treads,
      [45.2, -0.9 / steps],
      [45.2 + 3.2 / steps, -0.9 / steps - 0.001],
      'up',
      PAVING,
    );
  for (const [a, s] of [
    [S0, 1],
    [S1, -1],
  ])
    face(
      out,
      'wall',
      [at(a, 45.2, BASE), at(a, 48.4, BASE), at(a, 48.4, 0), at(a, 45.2, 0)],
      [s * Math.cos(a), 0, -s * Math.sin(a)],
      STEP,
    );
  for (const s of [-1, 1])
    face(
      out,
      'wall',
      [at(s * END, 40, BASE), at(s * END, 48.4, BASE), at(s * END, 48.4, 0), at(s * END, 40, 0)],
      [s * Math.cos(END), 0, -Math.sin(END)],
      STEP,
    );
  if (tier === 2)
    for (const [a, b, m] of [
      [-END, S0 - 0.01, 10],
      [S1 + 0.01, END, 12],
    ])
      for (const look of [1, -1]) {
        sweep(
          out,
          'bronze',
          a,
          b,
          m,
          [48.2 + 0.03 * look, 0.88],
          [48.2 + 0.03 * look, 0.96],
          look,
          PANEL,
        );
        for (let i = 0; i <= 2 * m; i++) {
          const c = a + ((b - a) * i) / (2 * m);
          sweep(
            out,
            'bronze',
            c - 0.0007,
            c + 0.0007,
            1,
            [48.2 + 0.02 * look, 0],
            [48.2 + 0.02 * look, 0.9],
            look,
            PANEL,
          );
        }
      }

  // Dark ground storey under the overhanging wall.
  sweep(out, 'glass', OPEN - 0.02, far + 0.02, rear, [40.5, BASE], [40.5, 3.12], 1, PANEL);
  sweep(out, 'bronze', OPEN, far, rear, [40.4, 3.12], [42.75, 3.12], 'down', SOFFIT);
  sweep(out, 'bronze', OPEN, far, rear, [42.75, 3.12], [42.75, 3.3], 1, BRONZE);
  if (tier === 2)
    for (let i = 0; i < 96; i++) {
      const a = OPEN + 0.03 + ((far - OPEN - 0.06) * i) / 95;
      face(
        out,
        'glass',
        [
          at(a - 0.0011, 40.54, -1.6),
          at(a + 0.0011, 40.54, -1.6),
          at(a + 0.0011, 40.54, 3.1),
          at(a - 0.0011, 40.54, 3.1),
        ],
        out2(a),
        DARK,
      );
    }

  // Lower wall and the ring above it, with a dark shadow gap between.
  if (tier === 2) boards(out, OPEN, far, rear, LOWER, lowerRadius);
  else if (tier === 1) boards(out, OPEN, far, rear, [3.3, 5.33, 6.91, 8.5, 10.94], lowerRadius);
  else sweep(out, 'wall', OPEN, far, rear, [42.93, 3.3], [42.2, 10.94], 1, STONE);
  // Ledge that closes the top of the lower wall under the gap.
  sweep(out, 'wall', OPEN, far, rear, [41.65, 10.92], [42.18, 10.92], 'up', LINE);
  sweep(out, 'bronze', 0, TAU, n, [41.7, 10.86], [41.7, 11.46], 1, GREEN);
  if (tier) boards(out, 0, TAU, n, tier === 2 ? RING : [11.44, 12.96, 15.02], ringRadius);
  else sweep(out, 'wall', 0, TAU, n, [42.6, 11.44], [42.4, 15.02], 1, STONE);
  sweep(out, 'wall', 0, TAU, n, [41.7, 11.44], [42.6, 11.44], 'down', LINE);
  sweep(out, 'wall', 0, TAU, n, [42.4, 15.02], [42.36, 17.04], 1, PLAIN);
  if (tier === 2) {
    sweep(out, 'wall', 0, TAU, n, [42.46, 15.38], [42.46, 15.45], 1, LINE);
    // Two flush piers tie the ring to the wall; each carries two louvers.
    for (const s of [-1, 1]) {
      const a = s * 1.055,
        e = 0.045;
      sweep(out, 'wall', a - e, a + e, 3, [42.98, 3.3], [42.68, 15.02], 1, STONE);
      sweep(out, 'wall', a - e, a + e, 3, [42.3, 15.02], [42.68, 15.02], 'up', STONE);
      for (const q of [-1, 1])
        face(
          out,
          'wall',
          [
            at(a + q * e, 41.7, 3.3),
            at(a + q * e, 42.98, 3.3),
            at(a + q * e, 42.68, 15.02),
            at(a + q * e, 41.7, 15.02),
          ],
          [q * Math.cos(a), 0, -q * Math.sin(a)],
          STONE,
        );
      for (const y of [8.1, 4.3])
        for (let k = 0; k < 5; k++)
          sweep(
            out,
            'glass',
            a - 0.03,
            a + 0.03,
            2,
            [43.03, y + k * 0.18],
            [43.03, y + k * 0.18 + 0.1],
            1,
            DARK,
          );
    }
    sign(out);
  }
  sweep(out, 'wall', 0, TAU, n, [42.36, 17.04], [41.8, 17.04], 'up', PLAIN);
  if (tier) sweep(out, 'wall', 0, TAU, n, [41.8, 16.3], [41.8, 17.04], -1, PLAIN);
  sweep(out, 'roof', 0, TAU, n, [24, tier ? 16.3 : 17], [41.8, tier ? 16.3 : 17], 'up', ROOF);

  // Side walls, soffit and flared glass of the great opening.
  for (const s of [-1, 1]) {
    const a = s * OPEN,
      want = [-s * Math.cos(a), 0, s * Math.sin(a)],
      levels = tier === 2 ? LOWER : [3.3, 10.94];
    const side = (slot, r0, r1, y0, y1, e, color) => {
      const d = [want[0] * e, 0, want[2] * e],
        p = (r, y) => at(a, r, y).map((v, i) => v + d[i]);
      face(out, slot, [p(r0, y0), p(r1, y0), p(r1, y1), p(r0, y1)], want, color);
    };
    for (let k = 0; k + 1 < levels.length; k++) {
      side(
        'wall',
        33.6,
        lowerRadius(levels[k]) - 0.05,
        levels[k] + (tier === 2 ? 0.07 : 0),
        levels[k + 1],
        0,
        STONE,
      );
      if (tier === 2)
        side('wall', 33.6, lowerRadius(levels[k]) - 0.05, levels[k], levels[k] + 0.07, 0.05, LINE);
    }
    side('wall', 33.6, 37.4, 0, 3.3, 0, STONE);
    side('glass', 37.4, 40.5, 0, 3.12, 0, PANEL);
    side('bronze', 37.4, 42.75, 3.12, 3.3, 0, BRONZE);
    if (tier === 2)
      for (let k = 0; k < 12; k++)
        side('glass', 36.6, 37.7, 4.5 + k * 0.32, 4.7 + k * 0.32, 0.09, DARK);
  }
  sweep(out, 'bronze', -OPEN, OPEN, front, [33.6, 10.86], [41.7, 10.86], 'down', SOFFIT);
  if (tier === 2)
    for (let k = 0; k < 9; k++)
      sweep(
        out,
        'bronze',
        -OPEN + 0.01,
        OPEN - 0.01,
        front,
        [36.9 + k * 0.52, 10.8],
        [37.1 + k * 0.52, 10.8],
        'down',
        BRONZE,
      );
  sweep(out, 'glass', -OPEN, OPEN, front, [34, 0], [34, 3], 1, GLASS);
  sweep(out, 'glass', -OPEN, OPEN, front, [34, 3], [36, 10.86], 1, GLASS);
  if (tier) {
    fins(
      out,
      -OPEN + 0.02,
      OPEN - 0.02,
      tier === 2 ? 30 : 15,
      [34, 3.05],
      [36, 10.84],
      0.42,
      tier === 2 ? 0.05 : 0.09,
    );
    sweep(out, 'bronze', -OPEN, OPEN, front, [34.46, 2.94], [34.46, 3.1], 1, BRONZE);
    for (const a of [-0.045, 0.045])
      sweep(out, 'glass', a - 0.036, a + 0.036, 1, [34.08, 0], [34.08, 2.5], 1, DARK);
  }
  if (tier === 2) {
    for (let i = 1; i < 30; i++) {
      const a = -OPEN + 0.02 + ((2 * OPEN - 0.04) * i) / 30;
      sweep(out, 'bronze', a - 0.0012, a + 0.0012, 1, [34.13, 0], [34.13, 2.94], 1, DARK);
    }
    for (const f of [0.28, 0.52, 0.76])
      sweep(
        out,
        'glass',
        -OPEN,
        OPEN,
        front,
        [34.05 + 2 * f, 3 + 7.86 * f],
        [34.06 + 2 * f, 3.07 + 7.86 * f],
        1,
        DARK,
      );
  }
  columns(out, tier);

  // Glazed crown over the great hall, wider at its bronze rim. It stands 3.3 m off the middle of the drum.
  const X = CROWN;
  sweep(out, 'glass', 0, TAU, n, [28.3, 16.2], [30, 24.1], 1, PALE_GLASS, X);
  if (tier)
    fins(
      out,
      0,
      TAU - TAU / (tier === 2 ? 118 : 48),
      tier === 2 ? 117 : 47,
      [28.3, 16.32],
      [30, 24.08],
      0.46,
      tier === 2 ? 0.05 : 0.09,
      X,
    );
  if (tier === 2) sweep(out, 'bronze', 0, TAU, n, [29.65, 22.18], [29.67, 22.3], 1, BRONZE, X);
  sweep(out, 'bronze', 0, TAU, n, [30.55, 24.08], [30.6, 24.67], 1, BRONZE, X);
  sweep(out, 'bronze', 0, TAU, n, [29.95, 24.08], [30.55, 24.08], 'down', BRONZE, X);
  sweep(out, 'bronze', 0, TAU, n, [30.6, 24.67], [29.9, 24.67], 'up', BRONZE, X);
  if (tier) sweep(out, 'bronze', 0, TAU, n, [29.9, 24.2], [29.9, 24.67], -1, BRONZE, X);
  for (let i = 0; i < n; i++) {
    const y = tier ? 24.2 : 24.6,
      u = at((TAU * i) / n, 29.9, y, X),
      v = at((TAU * (i + 1)) / n, 29.9, y, X);
    face(out, 'roof', [[X[0], y, X[1]], u, v], [0, 1, 0], ROOF);
  }
}
export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
