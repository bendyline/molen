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
  render: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9, metallic: 0 },
  relief: { slot: 'wall', graph: 'brick', roughness: 0.92, metallic: 0 },
  concrete: { slot: 'trim', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  hood: { slot: 'roof', graph: 'metal_painted', roughness: 0.85, metallic: 0.05 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.92, metallic: 0 },
  masonry: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.92, metallic: 0 },
};

const ORANGE = rgb('dca070');
const BRICK = rgb('b56a43');
const ATTIC = rgb('bd8f64');
const STAIR = rgb('b17c57');
const SHADE = rgb('6d4632');
const DOOR = rgb('4a3a30');
const THATCH = rgb('a5815f');
const PANE = rgb('97948b');
const PIPE = rgb('b9ab98');
const DOME = rgb('d3b887');
const DECK = rgb('b0947a');
const SCREEN = rgb('ece6d9');
const GREEN = rgb('7fa283');
const HIDE = rgb('75594a');
const STONES = rgb('8c5d4c');
const MORTAR = rgb('ddd2c4');

// The mapped oval, 59.4 m by 47.4 m, with its long side to the avenue. Heights are read from the
// photographs against the parked car and the bays of the front.
const HALF = [29.7, 23.7];
// The walls go down past the lowest ground that the open terrain shows along the rim.
const FOOT = -3.6;
const FLOOR = 3.6;
const BAND = 10.8;
const LEDGE = 11.5;
const ATTIC_TOP = 14.2;
const ROOF = 13.8;

/** Corners of the oval at equal steps along its edge, the first pair astride the entrance axis. */
function oval(count, grow = 0) {
  const [a, b] = [HALF[0] + grow, HALF[1] + grow];
  const fine = 1440;
  const at = (i) => {
    const t = (i / fine) * Math.PI * 2;
    return [a * Math.sin(t), b * Math.cos(t)];
  };
  const run = [0];
  for (let i = 1; i <= fine; i++) {
    const [p, q] = [at(i - 1), at(i)];
    run.push(run[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1]));
  }
  const ring = [];
  for (let k = 0, i = 0; k < count; k++) {
    const want = (k * run[fine]) / count;
    while (run[i + 1] < want) i++;
    ring.push(at(i + (want - run[i]) / (run[i + 1] - run[i])));
  }
  return ring;
}

const octagon = (grow = 0) => [
  [20.4 + grow * 0.6, 17.1 + grow],
  [28.9 + grow, 4.6 + grow * 0.4],
  [28.9 + grow, -4.6 - grow * 0.4],
  [20.4 + grow * 0.6, -17.1 - grow],
  [-20.4 - grow * 0.6, -17.1 - grow],
  [-28.9 - grow, -4.6 - grow * 0.4],
  [-28.9 - grow, 4.6 + grow * 0.4],
  [-20.4 - grow * 0.6, 17.1 + grow],
];

/** Hooded ventilators stand along the parapet, domed ones in staggered rows behind them. */
const HOODED = [
  [5, 14.5],
  [15, 14.5],
  [22, 9],
  [25.8, 2.6],
].flatMap(([x, z]) => [
  [x, z],
  [-x, z],
  [x, -z],
  [-x, -z],
]);
const DOMED = [
  ...[0, 9.5, -9.5].flatMap((x) => [
    [x, 9.4],
    [x, -9.4],
  ]),
  ...[4.75, -4.75, 14.25, -14.25].flatMap((x) => [
    [x, 5.6],
    [x, -5.6],
  ]),
  ...[0, 9.5, -9.5, 19, -19].flatMap((x) => [
    [x, 1.9],
    [x, -1.9],
  ]),
];

const square = (x, z, half) => [
  [x - half, z - half],
  [x + half, z - half],
  [x + half, z + half],
  [x - half, z + half],
];

/** The four sloping sides of a square block. */
function taper(out, slot, x, z, y0, half0, y1, half1, color) {
  const [low, high] = [square(x, z, half0), square(x, z, half1)];
  for (let i = 0; i < 4; i++) {
    const k = (i + 1) % 4;
    const mid = [low[i][0] + low[k][0] - 2 * x, 0, low[i][1] + low[k][1] - 2 * z];
    face(
      out,
      slot,
      [
        [low[i][0], y0, low[i][1]],
        [low[k][0], y0, low[k][1]],
        [high[k][0], y1, high[k][1]],
        [high[i][0], y1, high[i][1]],
      ],
      mid,
      color,
    );
  }
}

function hooded(out, x, z, detail) {
  if (!detail) {
    taper(
      out,
      'render',
      x,
      z,
      ROOF - 0.1,
      1.95,
      ROOF + 2.85,
      1.1,
      ORANGE.map((v, i) => (v + PANE[i]) / 2),
    );
    taper(out, 'hood', x, z, ROOF + 2.85, 2.45, ROOF + 4.45, 0.42, THATCH);
    taper(out, 'hood', x, z, ROOF + 4.45, 0.42, ROOF + 5.4, 0.4, PIPE);
    return;
  }
  taper(out, 'render', x, z, ROOF - 0.1, 1.95, ROOF + 1.55, 1.4, ORANGE);
  taper(out, 'hood', x, z, ROOF + 1.55, 1.36, ROOF + 3.15, 1.02, PANE);
  taper(out, 'hood', x, z, ROOF + 2.85, 2.45, ROOF + 4.45, 0.5, THATCH);
  cap(out, 'hood', square(x, z, 2.45), ROOF + 2.85, -1, SHADE);
  cap(out, 'hood', square(x, z, 0.5), ROOF + 4.45, 1, THATCH);
  for (const [dx, dz] of square(0, 0, 0.24))
    tube(
      out,
      'hood',
      [x + dx, ROOF + 4.4, z + dz],
      [x + dx, ROOF + 5.4, z + dz],
      0.21,
      PIPE,
      detail > 1 ? 7 : 3,
    );
  if (detail < 2) return;
  for (const [dx, dz] of square(0, 0, 1))
    tube(
      out,
      'hood',
      [x + dx * 1.62, ROOF + 1.2, z + dz * 1.62],
      [x + dx * 2.4, ROOF + 2.82, z + dz * 2.4],
      0.05,
      SHADE,
      3,
    );
  // Glazing bars down the panes under the hood.
  for (const side of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ])
    for (const u of [-0.5, 0, 0.5]) {
      const foot = (r) => [x + side[0] * r - side[1] * u * r, z + side[1] * r + side[0] * u * r];
      const [p, q] = [foot(1.4), foot(1.06)];
      bar(out, 'hood', [p[0], ROOF + 1.55, p[1]], [q[0], ROOF + 3.1, q[1]], 0.07, 0.05, SHADE);
    }
}

function domed(out, x, z, detail) {
  if (!detail) {
    taper(
      out,
      'hood',
      x,
      z,
      ROOF - 0.1,
      1.45,
      ROOF + 2.8,
      0.3,
      ORANGE.map((v, i) => (v + DOME[i]) / 2),
    );
    return;
  }
  taper(out, 'render', x, z, ROOF - 0.1, 1.45, ROOF + 0.9, 1.22, ORANGE);
  taper(out, 'hood', x, z, ROOF + 0.9, 1.18, ROOF + 1.9, 0.86, PANE);
  const n = detail > 1 ? 10 : 5;
  loft(
    out,
    'hood',
    [
      radialRing(ROOF + 1.88, 1.02, 1.02, n, [x, z]),
      radialRing(ROOF + 2.1, 0.95, 0.95, n, [x, z]),
      radialRing(ROOF + 2.45, 0.5, 0.5, n, [x, z]),
      radialRing(ROOF + 2.85, 0.1, 0.1, n, [x, z]),
    ],
    DOME,
  );
}

/** One dog-legged outer stair with solid parapets; its near flights fall away from the hall. */
function stair(out, [x, z], way, near, detail) {
  const run = 4.6;
  const landing = 1.9;
  const width = 2;
  const from = (u, v) => [x + way * u, z + near * v];
  const storey = 1.85;
  // The parapets are as high as a railing above the steps, which lie hidden behind them.
  const flight = (y0, y1, v) => {
    for (const [a, b] of [
      [v - 0.14, v + 0.14],
      [v - width + 0.14, v - width - 0.14],
    ].slice(0, detail > 1 ? 2 : 1)) {
      const at = (u, y, w) => {
        const [px, pz] = from(u, w);
        return [px, y, pz];
      };
      const side = (w) => [
        at(0, y0, w),
        at(run, y1, w),
        at(run, y1 + 1.35, w),
        at(0, y0 + 1.35, w),
      ];
      face(out, 'concrete', side(b), [0, 0, (b - a) * near], STAIR);
      face(out, 'concrete', side(a), [0, 0, (a - b) * near], STAIR);
      face(
        out,
        'concrete',
        [at(0, y0 + 1.35, a), at(0, y0 + 1.35, b), at(run, y1 + 1.35, b), at(run, y1 + 1.35, a)],
        [0, 1, 0],
        STAIR,
      );
    }
    const step = (u, y, w) => [from(u, w)[0], y, from(u, w)[1]];
    const slope = [
      step(0, y0, v),
      step(0, y0, v - width),
      step(run, y1, v - width),
      step(run, y1, v),
    ];
    face(out, 'concrete', slope, [0, 1, 0], SHADE);
    face(
      out,
      'concrete',
      slope.map(([a, b, c]) => [a, b - 0.25, c]),
      [0, -1, 0],
      SHADE,
    );
  };
  const block = (u0, u1, v0, v1, y0, y1, color) => {
    const [a, b] = [from(u0, v0), from(u1, v1)];
    box(
      out,
      'concrete',
      [Math.min(a[0], b[0]), y0, Math.min(a[1], b[1])],
      [Math.max(a[0], b[0]), y1, Math.max(a[1], b[1])],
      color,
    );
  };
  if (!detail) {
    block(0, run + landing, -width, width, FOOT, 3 * storey + 0.9, STAIR);
    return;
  }
  flight(4 * storey - 0.4, 3 * storey - 0.4, width);
  flight(2 * storey - 0.4, storey - 0.4, width);
  flight(2 * storey - 0.4, 3 * storey - 0.4, 0);
  flight(-0.1, storey - 0.4, 0);
  block(0.05, 0.6, -width + 0.2, -0.2, FOOT, 0.05, STAIR);
  for (const y of [3 * storey - 0.4, storey - 0.4])
    block(run, run + landing, -width, width, y - 0.25, y + 1.35, STAIR);
  // The wall that carries the landings, and the door cell at the gallery.
  block(run - 0.3, run + 0.15, -width + 0.4, width - 0.4, FOOT, 3 * storey - 0.6, STAIR);
  block(-2.6, 0.02, -width, width, 4 * storey - 0.65, 4 * storey + 0.95, STAIR);
}

const LETTERS = {
  M: [
    [0, 0, 0, 1],
    [0, 1, 0.5, 0.3],
    [0.5, 0.3, 1, 1],
    [1, 1, 1, 0],
  ],
  A: [
    [0, 0, 0.5, 1],
    [0.5, 1, 1, 0],
    [0.2, 0.35, 0.8, 0.35],
  ],
  I: [[0.5, 0, 0.5, 1]],
  S: [
    [1, 1, 0, 1],
    [0, 1, 0, 0.5],
    [0, 0.5, 1, 0.5],
    [1, 0.5, 1, 0],
    [1, 0, 0, 0],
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
  D: [
    [0, 0, 0, 1],
    [0, 1, 0.7, 1],
    [0.7, 1, 1, 0.5],
    [1, 0.5, 0.7, 0],
    [0.7, 0, 0, 0],
  ],
  U: [
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [1, 0, 1, 1],
  ],
  P: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [1, 1, 1, 0.5],
    [1, 0.5, 0, 0.5],
  ],
  R: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [1, 1, 1, 0.5],
    [1, 0.5, 0, 0.5],
    [0.4, 0.5, 1, 0],
  ],
  T: [
    [0, 1, 1, 1],
    [0.5, 1, 0.5, 0],
  ],
};

function elephant(out, x, z, detail) {
  box(out, 'masonry', [x - 1.35, FOOT, z - 1.9], [x + 1.35, 2.05, z + 1.9], STONES);
  if (detail > 1)
    for (let row = 0; row < 7; row++) {
      const y = 0.12 + row * 0.3;
      box(out, 'masonry', [x - 1.38, y, z - 1.93], [x + 1.38, y + 0.05, z + 1.93], MORTAR);
    }
  const n = detail > 1 ? 10 : 6;
  const body = (rings) =>
    loft(
      out,
      'concrete',
      rings.map(([dz, y, rx, ry]) =>
        Array.from({ length: n }, (_, i) => {
          const a = (i / n) * Math.PI * 2;
          return [x + rx * Math.cos(a), 2.05 + y + ry * Math.sin(a), z + dz];
        }),
      ),
      HIDE,
    );
  body([
    [-1.6, 1.3, 0.3, 0.4],
    [-1.35, 1.3, 0.65, 0.65],
    [-0.5, 1.35, 0.82, 0.8],
    [0.4, 1.4, 0.72, 0.72],
    [0.85, 1.6, 0.55, 0.6],
    [1.35, 1.6, 0.42, 0.5],
    [1.6, 1.45, 0.2, 0.3],
  ]);
  for (const side of [-1, 1]) {
    for (const dz of [-1.05, 0.35])
      tube(
        out,
        'concrete',
        [x + side * 0.42, 2.03, z + dz],
        [x + side * 0.42, 3.1, z + dz],
        0.24,
        HIDE,
        6,
      );
    const ear = [
      [x + side * 0.45, 4.05, z + 0.95],
      [x + side * 1.1, 3.95, z + 0.62],
      [x + side * 1.05, 3.2, z + 0.6],
      [x + side * 0.5, 3.1, z + 0.95],
    ];
    face(out, 'concrete', ear, [0, 0, 1], HIDE);
    face(out, 'concrete', ear, [0, 0, -1], HIDE);
    if (detail > 1)
      bar(
        out,
        'concrete',
        [x + side * 0.22, 3.4, z + 1.45],
        [x + side * 0.26, 3.05, z + 1.95],
        0.09,
        0.09,
        MORTAR,
      );
  }
  tube(out, 'concrete', [x, 3.55, z + 1.5], [x, 2.7, z + 1.85], 0.17, HIDE, 6);
  tube(out, 'concrete', [x, 2.75, z + 1.84], [x, 2.12, z + 1.7], 0.12, HIDE, 6);
}

function hall(out, detail) {
  const count = [24, 36, 72][detail];
  const open = Math.round((5 * count) / 72);
  const wall = oval(count);
  const front = (i) => i < open || i >= count - open;
  const point = (p, y) => [p[0], y, p[1]];
  const recess = oval(count, -4.6);
  const inset = oval(count, -0.28);
  const plinth = oval(count, -0.1);
  for (let i = 0; i < count; i++) {
    const k = (i + 1) % count;
    const [p, q] = [wall[i], wall[k]];
    const away = normalize([q[1] - p[1], 0, p[0] - q[0]].map((v) => -v));
    const strip = (a, b, y0, y1, slot, color, toward = away) =>
      face(out, slot, [point(a, y0), point(b, y0), point(b, y1), point(a, y1)], toward, color);
    strip(
      p,
      q,
      FLOOR,
      BAND,
      'render',
      detail ? ORANGE : ORANGE.map((v, c) => v * 0.6 + BRICK[c] * 0.4),
    );
    strip(p, q, BAND, LEDGE, 'concrete', ATTIC);
    if (front(i)) {
      strip(recess[i], recess[k], FOOT, FLOOR, 'concrete', SHADE);
      face(
        out,
        'concrete',
        [point(p, FLOOR), point(q, FLOOR), point(recess[k], FLOOR), point(recess[i], FLOOR)],
        [0, -1, 0],
        SHADE,
      );
      continue;
    }
    strip(
      plinth[i],
      plinth[k],
      FOOT,
      2.65,
      'render',
      detail ? ORANGE.map((v) => v * 0.86) : ORANGE,
    );
    strip(inset[i], inset[k], 2.65, FLOOR, 'concrete', SHADE);
    if (detail)
      for (const [y, a, b] of [
        [2.65, plinth, 1],
        [FLOOR, wall, -1],
      ])
        face(
          out,
          'concrete',
          [point(a[i], y), point(a[k], y), point(inset[k], y), point(inset[i], y)],
          [0, b, 0],
          STAIR,
        );
  }
  // The brick relief: tall blocks and groups of four small ones take turns, as on a chequer board.
  if (detail) {
    const bands = detail > 1 ? 6 : 3;
    const cells = detail > 1 ? 2 : 1;
    const high = (BAND - FLOOR - 0.2) / bands;
    for (let i = 0; i < count; i++) {
      const [p, q] = [wall[i], wall[(i + 1) % count]];
      const long = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const along = [(q[0] - p[0]) / long, (q[1] - p[1]) / long];
      const away = [-along[1], along[0]];
      const lift = 0.07;
      const block = (u, y, w, h) => {
        const at = (s) => [
          p[0] + along[0] * s + away[0] * lift,
          p[1] + along[1] * s + away[1] * lift,
        ];
        const [a, b] = [at(u - w / 2), at(u + w / 2)];
        face(
          out,
          'relief',
          [point(a, y), point(b, y), point(b, y + h), point(a, y + h)],
          [away[0], 0, away[1]],
          BRICK,
        );
      };
      for (let j = 0; j < cells; j++)
        for (let row = 0; row < bands; row++) {
          const u = ((j + 0.5) * long) / cells;
          const y = FLOOR + 0.12 + row * high;
          const wide = long / cells;
          if ((i * cells + j + row) % 2 === 0) block(u, y + high * 0.12, wide * 0.42, high * 0.74);
          else if (detail > 1)
            for (const du of [-0.22, 0.22])
              for (const dy of [0.1, 0.55])
                block(u + du * wide, y + high * dy, wide * 0.32, high * 0.33);
        }
    }
  }
  // Ledge between the oval and the angular attic, the attic with its lip, and the roof deck.
  cap(out, 'concrete', wall, LEDGE, 1, ATTIC, [octagon()]);
  walls(out, 'concrete', octagon(), LEDGE, ATTIC_TOP - 0.22, ATTIC);
  walls(out, 'concrete', octagon(0.14), ATTIC_TOP - 0.22, ATTIC_TOP, STAIR);
  cap(out, 'concrete', octagon(0.14), ATTIC_TOP - 0.22, -1, STAIR, [octagon()]);
  cap(out, 'concrete', octagon(0.14), ATTIC_TOP, 1, STAIR, [octagon(-0.35)]);
  walls(out, 'concrete', octagon(-0.35), ROOF, ATTIC_TOP, STAIR, true);
  cap(out, 'roof', octagon(-0.35), ROOF, 1, DECK);

  for (const [x, z] of HOODED) hooded(out, x, z, detail);
  for (const [x, z] of DOMED) domed(out, x, z, detail);

  // The open entrance: end walls, columns, gates, the two tall masts with their brackets.
  for (const i of [open, count - open]) {
    const [p, q] = [wall[i], recess[i]];
    face(
      out,
      'render',
      [point(p, FOOT), point(q, FOOT), point(q, FLOOR), point(p, FLOOR)],
      [-p[0], 0, 0],
      ORANGE,
    );
  }
  const columns = detail > 1 ? [-3, -1, 1, 3] : detail ? [-1, 1] : [];
  for (const k of columns) {
    const [x, z] = inset[(k + count) % count];
    tube(
      out,
      'concrete',
      [x, FOOT, z - 0.3],
      [x, FLOOR, z - 0.3],
      0.26,
      k === -1 || k === 1 ? GREEN : ORANGE,
      8,
    );
  }
  if (detail > 1)
    for (const k of [-4, -2, 0, 1, 3]) {
      const [p, q] = [recess[(k + count) % count], recess[(k + 1 + count) % count]];
      const [a, b] = [p, q].map(([x, z]) => [x * 0.98, z + 0.12]);
      face(out, 'hood', [point(a, 0), point(b, 0), point(b, 2.7), point(a, 2.7)], [0, 0, 1], DOOR);
    }
  for (const side of [-1, 1]) {
    const [x, z] = [side * 12.1, 22.35];
    tube(out, 'concrete', [x, FOOT, z], [x, LEDGE + 0.1, z], 0.3, ORANGE, detail > 1 ? 10 : 5);
    box(
      out,
      'concrete',
      [x - 0.42, LEDGE - 0.05, z - 3.4],
      [x + 0.42, LEDGE + 0.85, z + 0.55],
      STAIR,
    );
  }
  // Name band, projection screen and its small window above.
  const crest = (x) => HALF[1] * Math.sqrt(1 - (x / HALF[0]) ** 2);
  if (detail) {
    box(out, 'hood', [-2.9, 6.1, 23.7], [2.9, 9.5, 24.35], SCREEN);
    box(out, 'concrete', [-1.1, 9.6, 23.55], [1.1, 10.75, 23.86], BRICK);
    box(
      out,
      'hood',
      [-0.6, 9.7, 23.8],
      [0.6, 10.65, 23.93],
      GREEN.map((v) => v * 0.45),
    );
  }
  if (detail > 1) {
    const name = 'MAISON DU PARTI';
    [...name].forEach((letter, i) => {
      const x = (i - (name.length - 1) / 2) * 1.16;
      for (const [a, b, c, d] of LETTERS[letter] ?? []) {
        const [u, v] = [x + (a - 0.5) * 0.74, x + (c - 0.5) * 0.74];
        const z = Math.max(crest(u), crest(v)) + 0.1;
        bar(
          out,
          'concrete',
          [u, BAND + 0.08 + b * 0.56, z],
          [v, BAND + 0.08 + d * 0.56, z],
          0.13,
          0.13,
          SHADE,
        );
      }
    });
  }
  for (const side of [-1, 1]) {
    stair(out, [side * 19.2, 15.6], side, 1, detail);
    stair(out, [side * 28.6, 0], side, 1, detail);
    if (detail) elephant(out, side * 14.2, 25.5, detail);
  }
}

export const buildSkyline = (out) => hall(out, 0);
export const buildDistrict = (out) => hall(out, 1);
export const buildMaster = (out) => hall(out, 2);
