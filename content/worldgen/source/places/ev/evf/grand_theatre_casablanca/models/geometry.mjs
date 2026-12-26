import {
  loft,
  normalize,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const REF = 'palette:#ffffff';
const flat = (p) => [p[0], p[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** The unit normal of a polygon (Newell), turned to look the way of `toward`. */
function normalToward(points, toward) {
  const n = [0, 0, 0];
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length];
    n[0] += (p[1] - q[1]) * (p[2] + q[2]);
    n[1] += (p[2] - q[2]) * (p[0] + q[0]);
    n[2] += (p[0] - q[0]) * (p[1] + q[1]);
  });
  const unit = normalize(n);
  return dot(unit, toward) < 0 ? unit.map((v) => -v) : unit;
}

/** One convex face that looks the way of `toward`. */
function face(out, slot, points, toward, color) {
  const normal = normalToward(points, toward);
  if (points.length === 4) quad(out, slot, points, normal, color);
  else out.addConvexPolygon(slot, REF, points, normal, flat, color);
}

/** A level or sloping flat over any outline [x, z], concave ones and holes included. */
function cap(out, slot, outline, height, up, color, holes = []) {
  const at = typeof height === 'function' ? height : () => height;
  const corners = [...outline, ...holes.flat()];
  let start = outline.length;
  const starts = holes.map((hole) => {
    start += hole.length;
    return start - hole.length;
  });
  const indices = earcut(corners.flat(), starts);
  for (let i = 0; i < indices.length; i += 3) {
    const three = [0, 1, 2].map((k) => {
      const [x, z] = corners[indices[i + k]];
      return [x, at([x, z]), z];
    });
    out.addTriangle(slot, REF, three, normalToward(three, [0, up, 0]), three.map(flat), color);
  }
}

/** Upright walls round an outline [x, z] between two heights, looking out (or in). */
function walls(out, slot, outline, low, high, color, inward = false) {
  const at = (h, p) => (typeof h === 'function' ? h(p) : h);
  const twice = outline.reduce((sum, p, i) => {
    const q = outline[(i + 1) % outline.length];
    return sum + p[0] * q[1] - q[0] * p[1];
  }, 0);
  const side = (twice > 0 ? 1 : -1) * (inward ? -1 : 1);
  outline.forEach((p, i) => {
    const q = outline[(i + 1) % outline.length];
    const toward = [(q[1] - p[1]) * side, 0, (p[0] - q[0]) * side];
    face(
      out,
      slot,
      [
        [p[0], at(low, p), p[1]],
        [q[0], at(low, q), q[1]],
        [q[0], at(high, q), q[1]],
        [p[0], at(high, p), p[1]],
      ],
      toward,
      color,
    );
  });
}

/** A straight bar of rectangular section between two points. */
function bar(out, slot, a, b, width, depth, color) {
  const axis = normalize(b.map((v, i) => v - a[i]));
  const side = Math.abs(axis[1]) > 0.98 ? [1, 0, 0] : normalize([axis[2], 0, -axis[0]]);
  const up = [
    axis[1] * side[2] - axis[2] * side[1],
    axis[2] * side[0] - axis[0] * side[2],
    axis[0] * side[1] - axis[1] * side[0],
  ];
  const corner = (p, u, v) =>
    p.map((c, i) => c + (side[i] * u * width) / 2 + (up[i] * v * depth) / 2);
  const ring = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  ring.forEach(([u, v], i) => {
    const [s, t] = ring[(i + 1) % 4];
    const toward = side.map((c, k) => c * (u + s) + up[k] * (v + t));
    face(
      out,
      slot,
      [corner(a, u, v), corner(a, s, t), corner(b, s, t), corner(b, u, v)],
      toward,
      color,
    );
  });
  for (const [p, sign] of [
    [a, -1],
    [b, 1],
  ])
    face(
      out,
      slot,
      ring.map(([u, v]) => corner(p, u, v)),
      axis.map((c) => c * sign),
      color,
    );
}
export const surfaces = {
  plaster: { slot: 'wall', graph: 'concrete_plain', roughness: 0.84, metallic: 0 },
  stucco: { slot: 'trim', graph: 'concrete_plain', roughness: 0.86, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9, metallic: 0 },
  pane: {
    localRef: 'palette:#ffffff',
    name: 'window glazing',
    slot: 'window',
    roughness: 0.26,
    metallic: 0.05,
  },
  veil: {
    localRef: 'palette:#f1ece2',
    name: 'perforated screen',
    slot: 'trim',
    roughness: 0.7,
    metallic: 0,
    alphaMode: 'BLEND',
    doubleSided: true,
    baseColorFactor: [0.9, 0.87, 0.8, 0.72],
  },
};

const WHITE = rgb('ece8de');
const SHADE = rgb('8a8378');
const ROSE = rgb('c0695c');
const DEEP = rgb('a9574c');
const DECK = rgb('b9b3a6');
const STONE = rgb('c9c1b2');
const GLAZE = rgb('6f8796');
const HOLE = rgb('4a4f52');
const TINT = rgb('ffffff');
const FOOT = -9;

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** Replaces chosen corners of an outline by arcs of `steps` chords. */
function rounded(outline, radii, steps) {
  return outline.flatMap((p, i) => {
    const r = radii[i];
    if (!r) return [p];
    const [a, b] = [outline.at(i - 1), outline[(i + 1) % outline.length]];
    const [u, v] = [a, b].map((q) => {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      return [p[0] + ((q[0] - p[0]) * r) / l, p[1] + ((q[1] - p[1]) * r) / l];
    });
    return Array.from({ length: steps + 1 }, (_, k) => {
      const t = k / steps;
      return [0, 1].map((c) => (1 - t) ** 2 * u[c] + 2 * t * (1 - t) * p[c] + t * t * v[c]);
    });
  });
}

/** A block with a flat roof behind a parapet; `top` may differ from corner to corner. */
function volume(out, outline, top, { fine = true, holes = [], rim = 1.1, floor = FOOT } = {}) {
  const at = typeof top === 'function' ? top : () => top;
  const lowest = Math.min(...outline.map(at));
  walls(out, 'plaster', outline, floor, at, WHITE);
  if (!fine && typeof top !== 'function') {
    cap(out, 'roof', outline, lowest, 1, DECK, holes);
  } else {
    const inner = inset(outline, 0.45);
    cap(out, 'plaster', outline, (p) => at(nearest(outline, p)), 1, WHITE, [inner]);
    walls(out, 'plaster', inner, lowest - rim, (p) => at(nearest(outline, p)), SHADE, true);
    cap(out, 'roof', inner, lowest - rim, 1, DECK, holes);
  }
  for (const hole of holes)
    walls(out, 'plaster', hole, 0, fine ? lowest - rim : lowest, WHITE, true);
}
const nearest = (outline, p) =>
  outline.reduce((a, b) =>
    Math.hypot(b[0] - p[0], b[1] - p[1]) < Math.hypot(a[0] - p[0], a[1] - p[1]) ? b : a,
  );

/** The outline moved inward by `d`. */
function inset(outline, d) {
  const area = outline.reduce((sum, p, i) => {
    const q = outline[(i + 1) % outline.length];
    return sum + p[0] * q[1] - q[0] * p[1];
  }, 0);
  const side = area > 0 ? 1 : -1;
  return outline.map((p, i) => {
    const [a, b] = [outline.at(i - 1), outline[(i + 1) % outline.length]];
    const unit = (s, t) => {
      const l = Math.hypot(t[0] - s[0], t[1] - s[1]);
      return [((s[1] - t[1]) * side) / l, ((t[0] - s[0]) * side) / l];
    };
    const [m, n] = [unit(a, p), unit(p, b)];
    const k = d / Math.max(0.35, 1 + m[0] * n[0] + m[1] * n[1]);
    return [p[0] + (m[0] + n[0]) * k, p[1] + (m[1] + n[1]) * k];
  });
}

/** A vertical frame on a wall line: `s` metres along, `d` metres out. */
function wallFrame(a, b) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const w = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return {
    l,
    w,
    n: [w[1], -w[0]],
    at: (s, y, d = 0) => [a[0] + w[0] * s + w[1] * d, y, a[1] + w[1] * s - w[0] * d],
  };
}
function panel(out, slot, frame, s0, s1, y0, y1, d, color) {
  face(
    out,
    slot,
    [frame.at(s0, y0, d), frame.at(s1, y0, d), frame.at(s1, y1, d), frame.at(s0, y1, d)],
    [frame.n[0], 0, frame.n[1]],
    color,
  );
}

/** The passage between the two groups of pavilions, from the square to the park side. */
const NORTH_SIDE = [
  [44, 40.1],
  [28, 33],
  [13, 26],
  [8.5, 26.4],
  [-5.9, 16.4],
  [-20, 13],
  [-34, 14.4],
  [-49, 20.2],
];
const SOUTH_SIDE = [
  [39.9, 46.6],
  [27, 41],
  [10, 34],
  [-9.8, 23.2],
  [-22, 20.4],
  [-41.9, 23.1],
];

/** Rear wing on the street: office grid, leaning screen, plain front on the square. */
const WING = [
  [21.2, -30.3],
  [54.6, -8.2],
  [52.6, 3.5],
  [50.5, 23.9],
  [49.1, 28.3],
  [44, 40.1],
  [28, 33],
  [13, 26],
  [15.5, -22.6],
];
const WING_TOP = [30.6, 34, 33, 31.7, 32, 32.9, 31, 30.4, 30.4];
const wingTop = (p) => WING_TOP[WING.indexOf(nearest(WING, p))];
/** Block on the square south of the passage, with its lower southern step and a lower strip along the passage. */
const SQUARE = [
  [-2.4, 65.3],
  [18.2, 73.6],
  [21.4, 67.6],
  [25.1, 59.9],
  [30, 53.5],
  [36.3, 49.1],
  [25.6, 44.4],
  [8.6, 37.4],
];
const SQUARE_TOP = [32, 31.4, 31.2, 30.9, 30.5, 30.2, 30.8, 31.8];
const squareTop = (p) => SQUARE_TOP[SQUARE.indexOf(nearest(SQUARE, p))];
const STEP = [
  [-3.7, 67.6],
  [16.8, 76.1],
  [18.2, 73.6],
  [-2.4, 65.3],
];
const STRIP = [
  [36.3, 49.1],
  [39.9, 46.6],
  [27, 41],
  [10, 34],
  [8.6, 37.4],
  [25.6, 44.4],
];
const stripTop = (p) => [24.7, 22.4, 22.4, 22.4, 24.6, 24.6][STRIP.indexOf(nearest(STRIP, p))];
/** Lower front before the passage and the northern block, from the left end to the right end. */
const PORCH = [
  [39.9, 46.6],
  [54.1, 26.7],
];
/** Curved volumes along the street and round the park side. */
const CURVE_C = [
  [-3.8, -48.3],
  [11.4, -37.4],
  [6.8, -29],
  [15.5, -22.6],
  [16, -10],
  [14, 25],
  [8.5, 26.4],
  [-5.9, 16.4],
  [-7, -20],
];
const CURVE_A = [
  [-23.9, -52.5],
  [-22.8, -54.7],
  [-19.4, -55.8],
  [-16.3, -55],
  [-12.4, -53.1],
  [-8.7, -50.8],
  [-4.8, -47.5],
  [-2, -30],
  [-6, 0],
  [-34, 0],
  [-43.7, -22.9],
  [-41.2, -25.6],
  [-34.8, -33],
  [-30, -39.5],
  [-26.5, -45.6],
  [-22.9, -51.5],
];
const HALL = [
  [-5, 17],
  [-20, 13],
  [-34, 14.4],
  [-39, 2],
  [-36, -14],
  [-26, -24],
  [-10, -24],
  [-5, -12],
];
const WEST = [
  [-50.7, -20],
  [-68.3, 10.6],
  [-66.1, 12.3],
  [-75.1, 28.7],
  [-61.9, 36.6],
  [-49, 20.2],
  [-33, 14],
  [-33, -8],
  [-40, -21],
  [-43.7, -22.9],
  [-46.7, -22.3],
  [-49.1, -21.2],
];
const WEST_COURT = [
  [-46, 12.4],
  [-39.5, 3.7],
  [-35.6, 6.4],
  [-38.4, 13.4],
];
const WEST_SLOT = [
  [-49.0, 4.8],
  [-52.7, 2.2],
  [-44.3, -9.5],
  [-40.7, -6.9],
];
const SOUTHWEST = [
  [-41.9, 23.1],
  [-49.3, 41.7],
  [-46, 45.1],
  [-40, 48.1],
  [-40.7, 49.5],
  [-25.9, 56.6],
  [-24, 54],
  [-17, 21.5],
  [-22, 20.4],
];
const SOUTHWEST_COURT = [
  [-33.9, 42.1],
  [-26.5, 25.9],
  [-21.6, 28.1],
  [-29, 44.3],
];
const SMALL_HALL = [
  [-26, 53.4],
  [-24.6, 54.4],
  [-21.7, 56.8],
  [-18.4, 58.9],
  [-13.1, 61.8],
  [-5.8, 64.6],
  [0, 63.6],
  [11, 35],
  [-9.8, 23.2],
  [-19, 21.1],
];
/** Low outworks that the map outline shows in front of the building. */
const OUTWORKS = [
  [
    [52.4, 3.6],
    [53.1, -1.1],
    [77, 5.3],
    [74.7, 21.8],
    [50.6, 23.9],
  ],
  [
    [49.2, 28.4],
    [66, 30.4],
    [57.6, 51.3],
    [44.1, 40.2],
  ],
  [
    [40, 46.7],
    [53.6, 58.8],
    [40.3, 67.3],
    [28.8, 61.1],
    [30.2, 58.3],
    [27.2, 57.4],
    [30.1, 53.6],
  ],
];

/** The stage tower: two steps, square to the street. */
function tower(out, fine) {
  const [w, n] = [
    [0.834, 0.553],
    [0.553, -0.834],
  ];
  const at = (s, d) => [w[0] * s + n[0] * d, w[1] * s + n[1] * d];
  volume(out, [at(-43, 25), at(-29.4, 25), at(-29.4, 5), at(-43, 5)], 39, { fine, floor: 17 });
  volume(out, [at(-29.6, 24.6), at(-15, 24.6), at(-15, 5.4), at(-29.6, 5.4)], 36, {
    fine,
    floor: 17,
  });
}

/** The office grid on the street: nine bays, five storeys. */
function officeGrid(out, fine) {
  const frame = wallFrame(WING[0], WING[1]);
  const [from, to] = [0.3, 36.8];
  panel(out, 'pane', frame, from, to, 0.6, 26.4, 0.05, GLAZE);
  if (!fine) {
    for (const y of [1.6, 6.8, 11.8, 16.8, 21.9, 26.8])
      bar(out, 'plaster', frame.at(from, y, 0.45), frame.at(to, y, 0.45), 0.8, 0.7, WHITE);
    for (let k = 0; k <= 9; k += 3)
      bar(
        out,
        'plaster',
        frame.at(from + (k * (to - from)) / 9, 0, 0.45),
        frame.at(from + (k * (to - from)) / 9, 27, 0.45),
        0.8,
        0.7,
        WHITE,
      );
    return;
  }
  for (const y of [1.6, 6.8, 11.8, 16.8, 21.9, 26.8])
    bar(out, 'plaster', frame.at(from, y, 0.45), frame.at(to, y, 0.45), 0.85, 0.6, WHITE);
  for (let k = 0; k <= 9; k++) {
    const s = from + 0.3 + (k * (to - from - 0.6)) / 9;
    for (const [y0, y1] of [
      [-3, 1.3],
      [1.9, 6.5],
      [7.1, 11.5],
      [12.1, 16.5],
      [17.1, 21.6],
      [22.2, 26.5],
    ]) {
      const [a, b] = [s - 0.29, s + 0.29];
      panel(out, 'plaster', frame, a, b, y0, y1, 0.87, WHITE);
      for (const [q, v] of [
        [a, -1],
        [b, 1],
      ])
        face(
          out,
          'plaster',
          [
            frame.at(q, y0, 0.06),
            frame.at(q, y0, 0.87),
            frame.at(q, y1, 0.87),
            frame.at(q, y1, 0.06),
          ],
          [frame.w[0] * v, 0, frame.w[1] * v],
          WHITE,
        );
      if (k < 9 && y0 > 0) {
        const m = s + (to - from - 0.6) / 18;
        panel(out, 'plaster', frame, m - 0.06, m + 0.06, y0, y1, 0.14, SHADE);
      }
    }
  }
}

/** A leaning perforated screen: four corners, an edge bar, openings and denser wedges. */
function screen(out, corners, openings, wedges, fine) {
  const [a, b, c, d] = corners;
  const at = (u, v, lift = 0) => {
    const p = mix(mix(a, b, u), mix(d, c, u), v);
    const n = normalToward([a, b, c, d], lean);
    return p.map((q, i) => q + n[i] * lift);
  };
  const lean = [a[0] + b[0] > 90 ? 1 : 0.6, 0, a[2] < -15 ? -1 : 0.3];
  const [across, up] = fine ? [3, 5] : [1, 1];
  for (let i = 0; i < across; i++)
    for (let k = 0; k < up; k++) {
      const four = [
        [i, k],
        [i + 1, k],
        [i + 1, k + 1],
        [i, k + 1],
      ].map(([u, v]) => at(u / across, v / up));
      face(out, 'veil', four.slice(0, 3), lean, TINT);
      face(out, 'veil', [four[0], four[2], four[3]], lean, TINT);
    }
  if (!fine) return;
  const ribs = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.9);
  for (let k = 1; k < ribs; k++)
    for (let j = 0; j < 3; j++)
      face(
        out,
        'plaster',
        [
          at(k / ribs, j / 3, 0.14),
          at(k / ribs + 0.08 / ribs, j / 3, 0.14),
          at(k / ribs + 0.08 / ribs, (j + 1) / 3, 0.14),
          at(k / ribs, (j + 1) / 3, 0.14),
        ],
        lean,
        SHADE,
      );
  corners.forEach((p, i) => {
    if (i !== 0) bar(out, 'plaster', p, corners[(i + 1) % 4], 0.24, 0.3, WHITE);
  });
  for (const [u, v, w, h] of openings)
    face(
      out,
      'pane',
      [at(u, v, 0.12), at(u + w, v, 0.12), at(u + w, v + h, 0.12), at(u, v + h, 0.12)],
      lean,
      HOLE,
    );
  // the wedges are rows of upright slits that grow shorter
  for (const [u, v, w, h, n] of wedges)
    for (let k = 0; k < n; k++) {
      const s = u + (w * k) / n;
      const top = h * (1 - k / n);
      face(
        out,
        'pane',
        [
          at(s, v, 0.16),
          at(s + (w / n) * 0.45, v, 0.16),
          at(s + (w / n) * 0.45, v + top, 0.16),
          at(s, v + top, 0.16),
        ],
        lean,
        SHADE,
      );
    }
}

function screens(out, fine) {
  const rear = wallFrame(WING[0], WING[1]);
  const [foot, tip] = [
    [55.8, 0, -7.4],
    [58.4, 34.6, -10],
  ];
  // short side above the street
  screen(out, [rear.at(37, 0, 0.5), foot, tip, rear.at(36.6, 33.4, 3.4)], [], [], fine);
  // long side toward the square: windows and slits change sides from storey to storey
  screen(
    out,
    [[52.4, 0, 11.5], foot, tip, [53.6, 31.8, 11.5]],
    [
      [0.24, 0.8, 0.075, 0.06],
      [0.49, 0.555, 0.076, 0.066],
      [0.25, 0.405, 0.076, 0.067],
      [0.52, 0.234, 0.08, 0.053],
    ],
    [
      [0.47, 0.81, -0.12, 0.04, 6],
      [0.53, 0.405, -0.19, 0.04, 9],
      [0.5, 0.234, -0.21, 0.05, 10],
    ],
    fine,
  );
  // in front of the block on the square, narrower at the foot
  screen(
    out,
    [
      [29.2, 0, 60.3],
      [32, 0, 54.8],
      [33.1, 26, 55.6],
      [28.9, 26, 64.1],
    ],
    [[0.243, 0.504, 0.169, 0.085]],
    [
      [0.27, 0.75, 0.59, 0.08, 14],
      [0.475, 0.538, 0.345, 0.05, 9],
      [0.315, 0.315, 0.65, 0.088, 14],
    ],
    fine,
  );
}

/** The lower front: storeys that bridge the passage, a white beam and a lattice above dark glazing. */
function porch(out, level) {
  const front = wallFrame(PORCH[1], PORCH[0]);
  const from = (s, y, d) => front.at(front.l - s, y, d);
  const plan = (s) => [0, 2].map((c) => from(s, 0, 0)[c]);
  const band = (s0, s1, y0, y1, color) =>
    panel(out, 'pane', front, front.l - s1, front.l - s0, y0, y1, 0.06, color);
  const bridge = [PORCH[0], plan(7.4), [44, 40.1], [39.9, 38.3], [35.5, 44.7]];
  volume(out, [plan(7.4), PORCH[1], [50.5, 23.9], [49.1, 28.3], [44, 40.1]], 21, { fine: false });
  volume(out, bridge, 21, { fine: false, floor: 11.7 });
  cap(out, 'plaster', bridge, 11.7, -1, WHITE);
  band(0.3, front.l - 0.3, 12.2, 17, HOLE);
  if (level) band(0.3, front.l - 0.3, 17.6, 20, HOLE);
  if (!level) return;
  for (const [s0, s1] of [
    [10.3, 12.8],
    [21.8, 24.1],
  ])
    band(s0, s1, 0.4, 11.2, HOLE);
  bar(out, 'plaster', from(3, 19.75, 0.6), from(front.l, 19.75, 0.6), 0.7, 0.5, WHITE);
  for (const y of [11.9, 17.3])
    bar(out, 'plaster', from(0.1, y, 0.2), from(front.l, y, 0.2), 0.4, 0.45, WHITE);
  for (const s of [6.3, 21.4])
    bar(out, 'plaster', from(s, -1, 0.5), from(s, 11.8, 0.5), 0.55, 0.55, WHITE);
  if (level < 2) return;
  const [bays, wide] = [8, (front.l - 3.9) / 8];
  for (let k = 0; k <= bays; k++) {
    const s = 3.6 + k * wide;
    bar(out, 'plaster', from(s, 17.4, 0.45), from(s, 19.6, 0.45), 0.3, 0.3, WHITE);
    if (k < bays)
      bar(out, 'plaster', from(s, 19.3, 0.45), from(s + wide * 0.8, 17.5, 0.45), 0.24, 0.24, WHITE);
  }
}

/** Small scattered windows in the white walls; [metres along, height]. */
function scattered(out, a, b, list) {
  const frame = wallFrame(a, b);
  for (const [s, y] of list) panel(out, 'pane', frame, s, s + 0.55, y, y + 0.8, 0.05, HOLE);
}

/** Curved piers of red stucco on both sides of the passage. */
function piers(out, line, inward, top, steps) {
  const path = line.slice(1).map((q, i) => [line[i], q]);
  for (const [a, b] of path) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const count = Math.max(1, Math.round(l / 5.2));
    const [w, n] = [
      [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
      [((b[1] - a[1]) / l) * inward, (-(b[0] - a[0]) / l) * inward],
    ];
    for (let k = 0; k < count; k++) {
      const s = ((k + 0.5) * l) / count;
      const half = Math.min(2.4, (l / count) * 0.46);
      const ring = (reach, wide) =>
        Array.from({ length: steps + 1 }, (_, i) => {
          const t = (i / steps) * Math.PI;
          const [u, v] = [-Math.cos(t) * wide, Math.sin(t) * reach];
          return [a[0] + w[0] * (s + u) + n[0] * v, a[1] + w[1] * (s + u) + n[1] * v];
        });
      const levels =
        steps > 2
          ? [
              [0, 0.5, half * 0.62],
              [top * 0.45, 0.75, half * 0.7],
              [top * 0.8, 1.35, half * 0.86],
              [top, 2.3, half],
            ]
          : [
              [0, 0.6, half * 0.7],
              [top, 2, half],
            ];
      for (let j = 1; j < levels.length; j++) {
        const [p, q] = [levels[j - 1], levels[j]];
        const [r, t] = [ring(p[1], p[2]), ring(q[1], q[2])];
        for (let i = 1; i <= steps; i++) {
          const toward = [
            r[i][0] + r[i - 1][0] - 2 * (a[0] + w[0] * s),
            0,
            r[i][1] + r[i - 1][1] - 2 * (a[1] + w[1] * s),
          ];
          const four = [
            [r[i - 1][0], p[0], r[i - 1][1]],
            [r[i][0], p[0], r[i][1]],
            [t[i][0], q[0], t[i][1]],
            [t[i - 1][0], q[0], t[i - 1][1]],
          ];
          face(out, 'stucco', [four[0], four[1], four[2]], toward, i % 2 ? ROSE : DEEP);
          face(out, 'stucco', [four[0], four[2], four[3]], toward, i % 2 ? ROSE : DEEP);
        }
      }
    }
  }
}

function passage(out, level) {
  const skins = [
    [NORTH_SIDE, 1],
    [SOUTH_SIDE, -1],
  ];
  for (const [line, side] of skins)
    line.slice(1).forEach((q, i) => {
      const p = line[i];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const n = [(-(q[1] - p[1]) / l) * side, ((q[0] - p[0]) / l) * side];
      const [a, b] = [p, q].map((r) => [r[0] - n[0] * 0.06, r[1] - n[1] * 0.06]);
      face(
        out,
        'stucco',
        [
          [a[0], -1, a[1]],
          [b[0], -1, b[1]],
          [b[0], 16.4, b[1]],
          [a[0], 16.4, a[1]],
        ],
        [-n[0], 0, -n[1]],
        DEEP,
      );
    });
  const floor = [...NORTH_SIDE, ...[...SOUTH_SIDE].reverse()];
  cap(out, 'paving', floor, 0.08, 1, STONE);
  // roofs over both ends; the middle is an open court on the map
  const slab = (outline, y, thick) => {
    cap(out, 'roof', outline, y, 1, DECK);
    cap(out, 'plaster', outline, y - thick, -1, WHITE);
    walls(out, 'plaster', outline, y - thick, y, WHITE);
  };
  slab(
    [
      [44, 40.1],
      [28, 33],
      [13, 26],
      [10, 34],
      [27, 41],
      [39.9, 46.6],
    ],
    21,
    1,
  );
  slab(
    [
      [-5.9, 16.4],
      [-20, 13],
      [-34, 14.4],
      [-49, 20.2],
      [-41.9, 23.1],
      [-22, 20.4],
      [-9.8, 23.2],
    ],
    16.4,
    1,
  );
  if (level < 1) return;
  piers(out, NORTH_SIDE.slice(0, 4), 1, 19.8, level > 1 ? 6 : 2);
  piers(out, SOUTH_SIDE.slice(0, 4), -1, 19.8, level > 1 ? 6 : 2);
  piers(out, NORTH_SIDE.slice(4), 1, 15.2, level > 1 ? 6 : 2);
  piers(out, SOUTH_SIDE.slice(3), -1, 15.2, level > 1 ? 6 : 2);
}

function build(out, level) {
  const fine = level > 1;
  const steps = [2, 3, 8][level];
  volume(out, WING, wingTop, { fine });
  volume(out, SQUARE, squareTop, { fine });
  volume(out, STEP, 21, { fine });
  volume(out, STRIP, stripTop, { fine });
  porch(out, level);
  volume(out, rounded(CURVE_C, { 0: 4, 1: 4 }, steps), 26.4, { fine });
  volume(out, rounded(CURVE_A, { 0: 0.8 }, 2), 19.5, { fine });
  volume(out, rounded(HALL, { 3: 9, 4: 7, 5: 6 }, steps), 25, { fine, floor: 14 });
  volume(out, rounded(WEST, { 3: 3, 4: 3 }, steps), 16, {
    fine,
    holes: level ? [WEST_COURT, WEST_SLOT] : [],
  });
  volume(out, rounded(SOUTHWEST, { 1: 3 }, steps), 17.2, {
    fine,
    holes: level ? [SOUTHWEST_COURT] : [],
  });
  volume(out, SMALL_HALL, 22.6, { fine });
  tower(out, fine);
  for (const outline of OUTWORKS) {
    cap(out, 'paving', outline, 0.45, 1, STONE);
    walls(out, 'paving', outline, FOOT, 0.45, STONE);
  }
  passage(out, level);
  if (!level) return;
  officeGrid(out, fine);
  screens(out, fine);
  // the block on the square: a band round its southern end, a shadow gap below the roof edge
  const end = wallFrame(SQUARE[1], SQUARE[0]);
  if (fine) box2(out, end, 0.4, end.l - 0.4, 26.6, 30.6, 1.1);
  const under = (i, drop) => SQUARE_TOP[i] - drop;
  for (let i = 1; i < 5; i++) {
    const edge = wallFrame(SQUARE[i + 1], SQUARE[i]);
    const [s0, s1] = [i === 4 ? 1.2 : 0, edge.l];
    face(
      out,
      'plaster',
      [
        edge.at(s0, under(i + 1, 1.8 - (i + 1) * 0.07), 0.05),
        edge.at(s1, under(i, 1.8 - i * 0.07), 0.05),
        edge.at(s1, under(i, 0.2), 0.05),
        edge.at(i === 4 ? 0.2 : 0, under(i + 1, 0.2), 0.05),
      ],
      [edge.n[0], 0, edge.n[1]],
      SHADE,
    );
  }
  // openings beside the leaning screen and the dark joint to the strip along the passage
  const beside = wallFrame(SQUARE[5], SQUARE[4]);
  for (const [s, w, y, h] of [
    [0.3, 1.25, 8.6, 1.5],
    [6.6, 0.4, 19.5, 1.4],
  ])
    panel(out, 'pane', beside, beside.l - s - w, beside.l - s, y, y + h, 0.05, HOLE);
  const joint = wallFrame(STRIP[1], STRIP[0]);
  panel(out, 'pane', joint, joint.l - 0.6, joint.l - 0.05, 12.7, 24.2, 0.05, HOLE);
  // small windows, read from the photographs; metres from the southern corner, height of the middle
  const rows = [
    [4.5, 16.3],
    [7, 17.5],
    [8.2, 15.8],
    [10.4, 16.4],
    [12, 16.2],
    [14.1, 16.8],
    [4, 11.9],
    [6.3, 11.3],
    [6.7, 8.3],
    [9.2, 11.4],
    [12.5, 12.3],
    [14, 11.8],
    [15.2, 11.5],
  ];
  const first = Math.hypot(SQUARE[2][0] - STEP[1][0], SQUARE[2][1] - STEP[1][1]);
  for (const [a, b, before] of [
    [STEP[1], SQUARE[2], 0],
    [SQUARE[2], SQUARE[3], first],
  ]) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    scattered(
      out,
      b,
      a,
      rows
        .filter(([u]) => u >= before && u < before + l)
        .map(([u, y]) => [l - (u - before) - 0.27, y - 0.4]),
    );
  }
  scattered(out, WEST[3], WEST[2], [
    [2, 5.4],
    [4.4, 9.2],
    [6.1, 5.8],
    [9, 8.8],
    [12, 5.2],
    [14.6, 9.4],
  ]);
  scattered(out, WEST[1], WEST[0], [
    [3, 5.2],
    [6.4, 9.4],
    [9.6, 5.8],
    [14.2, 9],
    [18.8, 5.4],
    [23, 9.3],
    [28.4, 5.6],
  ]);
  scattered(out, SOUTHWEST[5], SOUTHWEST[4], [
    [2, 5.2],
    [4.6, 9.6],
    [7.4, 5.7],
    [10.8, 9.1],
    [13.4, 5.4],
  ]);
}

/** A plain box on a wall line. */
function box2(out, frame, s0, s1, y0, y1, d) {
  panel(out, 'plaster', frame, s0, s1, y0, y1, d, WHITE);
  for (const [y, up] of [
    [y0, -1],
    [y1, 1],
  ])
    face(
      out,
      'plaster',
      [frame.at(s0, y, 0), frame.at(s1, y, 0), frame.at(s1, y, d), frame.at(s0, y, d)],
      [0, up, 0],
      WHITE,
    );
  for (const [s, v] of [
    [s0, -1],
    [s1, 1],
  ])
    face(
      out,
      'plaster',
      [frame.at(s, y0, 0), frame.at(s, y0, d), frame.at(s, y1, d), frame.at(s, y1, 0)],
      [frame.w[0] * v, 0, frame.w[1] * v],
      WHITE,
    );
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
