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
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.08 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86, metallic: 0 },
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9, metallic: 0 },
  ballast: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95, metallic: 0 },
  glass: {
    localRef: 'palette:#a9c9c4',
    name: 'roof and wall glazing',
    slot: 'window',
    roughness: 0.18,
    metallic: 0.05,
    alphaMode: 'BLEND',
    doubleSided: true,
    baseColorFactor: [0.6, 0.78, 0.75, 0.42],
  },
  bars: {
    localRef: 'palette:#ffffff',
    name: 'thin steel bars seen from both sides',
    slot: 'trim',
    roughness: 0.6,
    metallic: 0.08,
    doubleSided: true,
  },
  pane: {
    localRef: 'palette:#ffffff',
    name: 'dark shop glazing',
    slot: 'window',
    roughness: 0.3,
    metallic: 0.05,
  },
};

const WHITE = rgb('e9ebe6');
const CONCRETE = rgb('c9c6bd');
const SOFFIT = rgb('a5a39b');
const STONE = rgb('b9b6ac');
const EDGE = rgb('dcdad2');
const BALLAST = rgb('6d655c');
const RAIL = rgb('7c6a5c');
const TINT = rgb('ffffff');
const DARK = rgb('36403f');
const FLOOR = rgb('a9a59a');

/** Heights above the street; the roof was measured above the platforms. */
const PLATFORM = 7.5;
const TRACK = 6.55;
const VALLEY = PLATFORM + 19.8;
const PEAK = PLATFORM + 23;
const HALF_DECK = 40;
const DECK_END = 123.7;
const TREE_X = [-25.5, -8.5, 8.5, 25.5];
const TREE_Z = Array.from({ length: 15 }, (_, k) => 17 * (k - 7));
const PEAK_X = [-35, -17, 0, 17, 35];
const PEAK_Z = Array.from({ length: 16 }, (_, k) =>
  k === 0 ? -127.2 : k === 15 ? 127.2 : 17 * k - 127.5,
);

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** A thin rod with three sides and open ends. */
function rod(out, slot, a, b, r, s, color) {
  const axis = normalize(b.map((v, i) => v - a[i]));
  const side = Math.abs(axis[1]) > 0.98 ? [1, 0, 0] : normalize([axis[2], 0, -axis[0]]);
  const up = [
    axis[1] * side[2] - axis[2] * side[1],
    axis[2] * side[0] - axis[0] * side[2],
    axis[0] * side[1] - axis[1] * side[0],
  ];
  const ring = [0, 1, 2].map((k) => {
    const t = (k / 3) * 2 * Math.PI + Math.PI / 2;
    return side.map((c, i) => c * Math.cos(t) + up[i] * Math.sin(t));
  });
  ring.forEach((u, i) => {
    const v = ring[(i + 1) % 3];
    const at = (p, w, k) => p.map((c, j) => c + w[j] * k);
    face(
      out,
      slot,
      [at(a, u, r), at(a, v, r), at(b, v, s), at(b, u, s)],
      u.map((c, j) => c + v[j]),
      color,
    );
  });
}

/** A flat strip of steel; its surface shows from both sides and `across` lies in its plane. */
function plank(out, a, b, across, width, color) {
  const w = normalize(across).map((v) => (v * width) / 2);
  const four = [
    a.map((v, i) => v - w[i]),
    a.map((v, i) => v + w[i]),
    b.map((v, i) => v + w[i]),
    b.map((v, i) => v - w[i]),
  ];
  const n = normalToward(four, [0.01, 1, 0.013]);
  face(out, 'bars', four, n, color);
}

/** The faces of the roof: every peak with the two valley points of one side below it. */
function roofFaces() {
  const list = [];
  const [xs, zs] = [
    [-35, ...TREE_X, 35],
    [-127.2, ...TREE_Z, 127.2],
  ];
  // sides that run along the rails, between two trees of one row
  for (const x of TREE_X)
    for (let k = 1; k < zs.length; k++) {
      const [s, t] = [zs[k - 1], zs[k]];
      for (const px of [x - 8.5, x + 8.5]) {
        const p = [Math.abs(px) > 30 ? Math.sign(px) * 35 : px, PEAK, PEAK_Z[k - 1]];
        list.push({ p, a: [x, VALLEY, s], b: [x, VALLEY, t] });
      }
    }
  // sides across the rails, between two rows
  for (const z of TREE_Z)
    for (let i = 1; i < xs.length; i++) {
      const [s, t] = [xs[i - 1], xs[i]];
      for (const k of [TREE_Z.indexOf(z), TREE_Z.indexOf(z) + 1])
        list.push({ p: [PEAK_X[i - 1], PEAK, PEAK_Z[k]], a: [s, VALLEY, z], b: [t, VALLEY, z] });
    }
  return list;
}

/** The glass pyramids with their white frame. */
function roof(out, bars, slot = 'glass') {
  const down = (p, d) => [p[0], p[1] - d, p[2]];
  for (const { p, a, b } of roofFaces()) {
    face(out, slot, [p, a, b], [0.01, 1, 0.01], TINT);
    if (!bars) continue;
    const along = b.map((v, i) => v - a[i]);
    const length = Math.hypot(...along);
    const foot = mix(a, b, ((p[0] - a[0]) * along[0] + (p[2] - a[2]) * along[2]) / length ** 2);
    const [left, right] = [
      Math.hypot(foot[0] - a[0], foot[2] - a[2]),
      Math.hypot(foot[0] - b[0], foot[2] - b[2]),
    ];
    for (const [end, reach] of [
      [a, left],
      [b, right],
    ])
      for (let k = 1; k < bars; k++) {
        if (reach < 4) continue;
        const t = k / bars;
        plank(out, down(mix(foot, end, t), 0.12), down(mix(p, end, t), 0.12), along, 0.2, WHITE);
      }
    if (left > 4 && right > 4) plank(out, down(foot, 0.16), down(p, 0.16), along, 0.42, WHITE);
  }
  if (!bars) return;
  // hips from the trees to the peaks
  for (const x of TREE_X)
    for (const z of TREE_Z)
      for (const [i, k] of [
        [0, 0],
        [0, 1],
        [1, 0],
        [1, 1],
      ]) {
        const p = [PEAK_X[TREE_X.indexOf(x) + i], PEAK, PEAK_Z[TREE_Z.indexOf(z) + k]];
        const flatAxis = [p[2] - z, 0, x - p[0]];
        plank(out, [x, VALLEY - 0.2, z], down(p, 0.2), flatAxis, 0.34, WHITE);
      }
  for (const x of TREE_X)
    bar(out, 'steel', [x, VALLEY - 0.16, -127.2], [x, VALLEY - 0.16, 127.2], 0.34, 0.3, WHITE);
  for (const z of TREE_Z)
    bar(out, 'steel', [-35, VALLEY - 0.18, z], [35, VALLEY - 0.18, z], 0.34, 0.3, WHITE);
  rim(out);
}

/** The folded edge of the roof. */
function rim(out) {
  for (const s of [-1, 1]) {
    for (let k = 0; k < 15; k++) {
      const m = [s * 35, VALLEY, TREE_Z[k]];
      for (const z of [PEAK_Z[k], PEAK_Z[k + 1]])
        rod(out, 'steel', m, [s * 35, PEAK, z], 0.2, 0.2, WHITE);
    }
    for (let i = 0; i < 4; i++) {
      const m = [TREE_X[i], VALLEY, s * 127.2];
      for (const x of [PEAK_X[i], PEAK_X[i + 1]])
        rod(out, 'steel', m, [x, PEAK, s * 127.2], 0.2, 0.2, WHITE);
    }
  }
}

/** One steel tree: a tapering trunk that divides into slender arms. */
function tree(out, x, z, arms) {
  if (arms < 8) {
    for (let k = 0; k < 4; k++) {
      const [c, s] = [
        [1, 1],
        [1, -1],
        [-1, -1],
        [-1, 1],
      ][k];
      if (arms)
        rod(
          out,
          'steel',
          [x, PLATFORM + 7, z],
          [x + c * 5.5, VALLEY + 0.6, z + s * 5.5],
          0.32,
          0.24,
          WHITE,
        );
    }
    rod(out, 'steel', [x, PLATFORM, z], [x, PLATFORM + (arms ? 7.4 : 18), z], 0.6, 0.5, WHITE);
    return;
  }
  const base = [0.46, 0.34];
  const ring = (w, y) =>
    [
      [-w, -w],
      [w, -w],
      [w, w],
      [-w, w],
    ].map(([a, b]) => [x + a, y, z + b]);
  const [low, high] = [ring(base[0], PLATFORM), ring(base[1], PLATFORM + 7.4)];
  low.forEach((p, i) => {
    const j = (i + 1) % 4;
    face(
      out,
      'steel',
      [p, low[j], high[j], high[i]],
      [p[0] + low[j][0] - 2 * x, 0, p[2] + low[j][2] - 2 * z],
      WHITE,
    );
  });
  for (let k = 0; k < arms; k++) {
    const t = (k / arms) * 2 * Math.PI;
    const [c, s] = [Math.cos(t), Math.sin(t)];
    const far = k % (arms / 4) === 0 ? 7 : 8.2;
    const top =
      VALLEY - 0.35 + ((PEAK - VALLEY) * (Math.min(Math.abs(c), Math.abs(s)) * far)) / 8.5;
    const at = (r, y) => [x + c * r, y, z + s * r];
    const [a, b, d] = [at(0.3, PLATFORM + 6.2), at(1.7, PLATFORM + 14), at(far, top)];
    rod(out, 'steel', a, b, 0.22, 0.19, WHITE);
    rod(out, 'steel', b, d, 0.19, 0.12, WHITE);
  }
}

/** The bridge that carries tracks and platforms. */
function deck(out, fine) {
  const X = HALF_DECK;
  const Z = DECK_END;
  const edge = 5.6;
  cap(
    out,
    'concrete',
    [
      [-X, -Z],
      [X, -Z],
      [X, Z],
      [-X, Z],
    ],
    edge,
    -1,
    SOFFIT,
  );
  walls(
    out,
    'concrete',
    [
      [-X, -Z],
      [X, -Z],
      [X, Z],
      [-X, Z],
    ],
    edge,
    7.3,
    CONCRETE,
  );
  // track beds between the platforms, then the walks along both sides
  for (const [a, b] of [
    [-34, -30],
    [-21, -13],
    [-4, 4],
    [13, 21],
    [30, 34],
  ])
    face(
      out,
      'ballast',
      [
        [a, TRACK, -Z],
        [b, TRACK, -Z],
        [b, TRACK, Z],
        [a, TRACK, Z],
      ],
      [0, 1, 0],
      BALLAST,
    );
  for (const s of [-1, 1]) {
    face(
      out,
      'paving',
      [
        [s * 34, 7.1, -Z],
        [s * X, 7.1, -Z],
        [s * X, 7.1, Z],
        [s * 34, 7.1, Z],
      ],
      [0, 1, 0],
      STONE,
    );
    face(
      out,
      'concrete',
      [
        [s * 34, TRACK, -Z],
        [s * 34, 7.1, -Z],
        [s * 34, 7.1, Z],
        [s * 34, TRACK, Z],
      ],
      [-s, 0, 0],
      CONCRETE,
    );
  }
  if (fine)
    for (const x of [-31.8, -19.2, -14.8, -2.2, 2.2, 14.8, 19.2, 31.8])
      for (const s of [-0.83, 0.83])
        rod(out, 'steel', [x + s, TRACK + 0.08, -Z], [x + s, TRACK + 0.08, Z], 0.09, 0.09, RAIL);
  // the platforms run on beyond the bridge and end in round heads
  for (const c of TREE_X) {
    const round = fine ? 6 : 2;
    const head = (s) =>
      Array.from({ length: round + 1 }, (_, k) => {
        const t = (k / round) * Math.PI;
        return [c + s * 4.5 * Math.cos(t), s * (149.6 + 4.2 * Math.sin(t))];
      });
    const outline = [...head(1), ...head(-1)];
    cap(out, 'paving', outline, PLATFORM, 1, STONE);
    walls(out, 'concrete', outline, 5.2, PLATFORM, EDGE);
  }
  // solid ends of the bridge
  for (const s of [-1, 1]) {
    const [a, b] = [s * 104.5, s * Z];
    walls(
      out,
      'concrete',
      [
        [-X + 0.4, a],
        [X - 0.4, a],
        [X - 0.4, b],
        [-X + 0.4, b],
      ],
      -3,
      edge,
      CONCRETE,
    );
  }
}

/** Five rows of twin arches below the bridge. */
const ARCHES = [
  [-104.5, -69],
  [-65.5, -19],
  [-15.5, 15.5],
  [19, 65.5],
  [69, 104.5],
];
function arches(out, steps) {
  for (const x of [-38.6, -17, 0, 17, 38.6])
    for (const [from, to] of ARCHES) {
      const [mid, half] = [(from + to) / 2, (to - from) / 2];
      const at = (k) => {
        const t = -Math.cos((k / steps) * Math.PI);
        return [mid + half * t, 5.1 * (1 - Math.abs(t) ** 2.6)];
      };
      for (let k = 1; k <= steps; k++) {
        const [p, q] = [at(k - 1), at(k)];
        const thick = 1;
        const lift = ([z, y]) => [z, Math.min(5.62, y + thick)];
        const [r, s] = [lift(p), lift(q)];
        const w = 0.75;
        const foot = ([z, y]) => (y < 0.01 ? [z, -3] : [z, y]);
        face(
          out,
          'concrete',
          [
            [x - w, ...foot(p).reverse()],
            [x + w, ...foot(p).reverse()],
            [x + w, ...foot(q).reverse()],
            [x - w, ...foot(q).reverse()],
          ],
          [0, -1, mid - (p[0] + q[0]) / 2],
          SOFFIT,
        );
        for (const v of [-1, 1])
          face(
            out,
            'concrete',
            [
              [x + v * w, foot(p)[1], p[0]],
              [x + v * w, foot(q)[1], q[0]],
              [x + v * w, s[1], s[0]],
              [x + v * w, r[1], r[0]],
            ],
            [v, 0, 0],
            CONCRETE,
          );
      }
    }
}

/** Glass walls along both sides of the bridge, leaning out. */
function sideWalls(out, step) {
  for (const s of [-1, 1]) {
    const [a, b] = [(z) => [s * 39.5, 7.3, z], (z) => [s * 40.7, 12.5, z]];
    face(out, 'glass', [a(-DECK_END), a(DECK_END), b(DECK_END), b(-DECK_END)], [s, 0, 0], TINT);
    const inside = (p) => [p[0] - s * 0.08, p[1], p[2]];
    const count = Math.round((2 * DECK_END) / step);
    for (let k = 0; k <= count; k++) {
      const z = -DECK_END + (k / count) * 2 * DECK_END;
      plank(out, inside(a(z)), inside(b(z)), [0, 0, 1], 0.22, WHITE);
    }
    for (const t of [0.25, 0.5, 0.75, 1]) {
      const [p, q] = [mix(a(-DECK_END), b(-DECK_END), t), mix(a(DECK_END), b(DECK_END), t)];
      plank(out, inside(p), inside(q), [s * 1.2, 5.2, 0], t === 1 ? 0.3 : 0.12, WHITE);
    }
  }
}

/** Rooms between the arches at street level. */
function rooms(out) {
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const plan = [
        [s * 2, t * 37.4],
        [s * 11.6, t * 35.7],
        [s * 25, t * 28],
        [s * 35.8, t * 28],
        [s * 35.8, t * 56.8],
        [s * 2, t * 56.8],
      ];
      walls(out, 'pane', plan, 0, 4.4, DARK);
      cap(out, 'concrete', plan, 4.4, 1, CONCRETE);
    }
  face(
    out,
    'paving',
    [
      [-HALF_DECK, 0.06, -66],
      [HALF_DECK, 0.06, -66],
      [HALF_DECK, 0.06, 66],
      [-HALF_DECK, 0.06, 66],
    ],
    [0, 1, 0],
    FLOOR,
  );
}

/** The entrance canopy on the east side: how far it reaches north and south at each x. */
const CANOPY = [
  [40, 12.7],
  [45, 14.2],
  [50, 15.1],
  [54, 15.3],
  [60, 14.4],
  [65, 13],
  [70, 11.2],
  [77, 8.3],
  [80.4, 6.4],
  [83, 4],
  [84.6, 2],
  [85.1, 0],
];
const between = (list, x) => {
  const i = Math.max(
    1,
    list.findIndex(([a]) => a >= x),
  );
  const [[a, p], [b, q]] = [list[i - 1], list[i]];
  return p + ((x - a) / (b - a)) * (q - p);
};
/** It springs low beside the station, bends at a cross beam and runs out almost level: x, crown, drop at the sides. */
const CANOPY_LINE = [
  [40, 7, 4.2],
  [48, 10.1, 3.2],
  [62, 11.2, 0.5],
  [85.1, 11.1, 0.3],
];
function canopyHeight(x, z) {
  const at = (k) =>
    between(
      CANOPY_LINE.map((row) => [row[0], row[k]]),
      x,
    );
  return at(1) - at(2) * (z / 13) ** 2;
}

function eastCanopy(out, count, ribs) {
  const reach = (z) =>
    between(
      CANOPY.filter(([x]) => x >= 54).map(([x, w]) => [-w, x]),
      -Math.min(15.3, Math.abs(z)),
    );
  const start = (z) =>
    Math.abs(z) <= 12.7
      ? 40
      : between(
          CANOPY.slice(0, 4).map(([x, w]) => [w, x]),
          Math.abs(z),
        );
  const at = (x, z, d = 0) => [x, canopyHeight(x, z) - d, z];
  const lines = [];
  for (let k = 0; k <= count; k++) {
    const z = 14.3 * ((2 * k) / count - 1);
    const end = reach(z);
    lines.push([start(z), 48, Math.min(62, (48 + end) / 2), end].map((x) => at(x, z)));
  }
  for (let i = 1; i < lines.length; i++)
    for (let k = 1; k < 4; k++) {
      const [a, b, c, d] = [lines[i - 1][k - 1], lines[i][k - 1], lines[i][k], lines[i - 1][k]];
      face(out, 'glass', [a, b, c], [0, 1, 0], TINT);
      face(out, 'glass', [a, c, d], [0, 1, 0], TINT);
    }
  if (!ribs) return;
  // ribs below the glass, open at the top
  for (const line of lines)
    for (let k = 1; k < 4; k++) {
      const [a, b] = [line[k - 1], line[k]];
      const [w, d] = [0.14, 0.55];
      const low = (p, v) => [p[0], p[1] - d, p[2] + v * w * 0.5];
      const top = (p, v) => [p[0], p[1] - 0.04, p[2] + v * w];
      face(out, 'steel', [low(a, -1), low(b, -1), low(b, 1), low(a, 1)], [0, -1, 0], WHITE);
      for (const v of [-1, 1])
        face(out, 'steel', [top(a, v), top(b, v), low(b, v), low(a, v)], [0, 0, v], WHITE);
    }
  // the tube round the edge, the arch beside the station and the cross beam
  const edge = [
    ...CANOPY.map(([x, w]) => at(x, w)),
    ...CANOPY.slice(0, -1)
      .reverse()
      .map(([x, w]) => at(x, -w)),
  ];
  for (let i = 1; i < edge.length; i++) rod(out, 'steel', edge[i - 1], edge[i], 0.38, 0.38, WHITE);
  for (const [x, half] of [
    [41.2, 12.7],
    [48, 14.5],
  ]) {
    const points = Array.from({ length: 7 }, (_, k) => at(x, half * (k / 3 - 1), 0.75));
    for (let i = 1; i < 7; i++) rod(out, 'steel', points[i - 1], points[i], 0.36, 0.36, WHITE);
  }
  for (const s of [-1, 1])
    box(
      out,
      'concrete',
      [39.6, -3, s > 0 ? 11.9 : -14.3],
      [43.4, 3.1, s > 0 ? 14.3 : -11.9],
      CONCRETE,
    );
}

/** The bus station: six glass canopies across a covered footbridge. */
const BUS_X = [-56.3, -79.5, -102.7, -126, -149, -172.4];
const busHalf = (z) => (z <= 30 ? 4.65 : 4.65 * Math.sqrt(Math.max(0, 1 - ((z - 30) / 22.8) ** 2)));
const busRim = (z) => 5.2 + 2.3 * ((52.8 - z) / 44) ** 2;
const busSpine = (z) => busRim(z) - (0.9 * busHalf(z)) / 4.65;

function busCanopy(out, cx, stations, fine) {
  for (const s of [-1, 1]) {
    for (let k = 1; k < stations.length; k++) {
      const [m, n] = [stations[k - 1], stations[k]];
      for (const v of [-1, 1]) {
        const rim = (z) => [cx + v * Math.max(0.06, busHalf(z)), busRim(z), s * z];
        const mid = (z) => [cx, fine ? busSpine(z) : busRim(z) - 0.4, s * z];
        face(out, 'glass', [mid(m), rim(m), rim(n)], [0, 1, 0], TINT);
        if (n < 52.8) face(out, 'glass', [mid(m), rim(n), mid(n)], [0, 1, 0], TINT);
        if (!fine) continue;
        plank(out, rim(m), rim(n), [0, 1, 0], 0.32, WHITE);
        if (n < 52.8) plank(out, mid(n), rim(n), [0, 0, 1], 0.3, WHITE);
      }
    }
    if (!fine) continue;
    // the concrete spine, deepest above its slanting leg
    const depth = [
      [8.8, 0.9],
      [23, 1.9],
      [36, 0.8],
      [52.4, 0.15],
    ];
    for (let k = 1; k < depth.length; k++) {
      const [[m, p], [n, q]] = [depth[k - 1], depth[k]];
      const on = (v, z, d) => [cx + v * (d ? 0.22 : 0.42), busSpine(z) - 0.03 - d, s * z];
      face(
        out,
        'concrete',
        [on(-1, m, p), on(1, m, p), on(1, n, q), on(-1, n, q)],
        [0, -1, 0],
        SOFFIT,
      );
      for (const v of [-1, 1])
        face(
          out,
          'concrete',
          [on(v, m, 0), on(v, n, 0), on(v, n, q), on(v, m, p)],
          [v, 0, 0],
          CONCRETE,
        );
    }
    bar(
      out,
      'concrete',
      [cx, -1.5, s * 12.5],
      [cx, busSpine(22) - 1.2, s * 22],
      0.8,
      1.3,
      CONCRETE,
    );
  }
}

function busStation(out, level) {
  const stations = [
    [8.8, 52.8],
    [8.8, 30, 45, 52.8],
    [8.8, 16, 23, 30, 37, 43, 48, 51.4, 52.8],
  ][level];
  for (const cx of BUS_X) busCanopy(out, cx, stations, level === 2);
  // the covered footbridge between the station and the bus platforms
  const [from, to] = [-40.8, -192];
  const roofAt = (x, v) => [x, v ? 7.7 : 8.15, v * 7.5];
  for (const v of [-1, 1])
    face(
      out,
      'glass',
      [roofAt(from, 0), roofAt(from, v), roofAt(to, v), roofAt(to, 0)],
      [0, 1, 0],
      TINT,
    );
  const head = [
    [-192, 22.3],
    [-206, 22.3],
    [-215, 17.6],
    [-223, 11.6],
    [-229, 5],
    [-231.2, 0],
  ];
  const headAt = ([x, z]) => 8.15 - 0.1 * Math.abs(z) + (x + 192) * 0.03;
  const outline = [
    ...head,
    ...head
      .slice(0, -1)
      .reverse()
      .map(([x, z]) => [x, -z]),
  ];
  const fan = [-192, 0];
  for (let i = 1; i < outline.length; i++)
    face(
      out,
      'glass',
      [fan, outline[i - 1], outline[i]].map(([x, z]) => [x, headAt([x, z]), z]),
      [0, 1, 0],
      TINT,
    );
  if (level === 0) return;
  box(out, 'concrete', [to, 3.9, -2.6], [from, 4.4, 2.6], CONCRETE);
  // two small mapped buildings below the western head
  for (const s of [-1, 1])
    box(
      out,
      'concrete',
      [-205.4, -1.5, s > 0 ? 13 : -26.2],
      [-193.2, 3.8, s > 0 ? 26.2 : -13],
      CONCRETE,
    );
  if (level === 1) return;
  for (let i = 1; i < outline.length; i++)
    plank(
      out,
      ...[outline[i - 1], outline[i]].map(([x, z]) => [x, headAt([x, z]), z]),
      [0, 1, 0],
      0.34,
      WHITE,
    );
  for (const p of outline.slice(1, -1))
    plank(out, [-192, 8.12, 0], [p[0], headAt(p) - 0.05, p[1]], [p[1], 0, -192 - p[0]], 0.3, WHITE);
  for (const s of [-1, 1]) {
    bar(out, 'concrete', [-199, -1.5, s * 6], [-199, 6.4, s * 13], 0.8, 1.2, CONCRETE);
    face(
      out,
      'glass',
      [
        [from, 4.4, s * 2.5],
        [to, 4.4, s * 2.5],
        [to, 5.5, s * 2.5],
        [from, 5.5, s * 2.5],
      ],
      [0, 0, s],
      TINT,
    );
    plank(out, [from, 7.7, s * 7.5], [to, 7.7, s * 7.5], [0, 1, 0], 0.34, WHITE);
  }
  for (let k = 1; k < 20; k++) {
    const x = from + (k / 20) * (to - from);
    for (const v of [-1, 1]) plank(out, [x, 8.08, 0], [x, 7.63, v * 7.5], [1, 0, 0], 0.28, WHITE);
  }
  for (const cx of BUS_X) {
    box(out, 'concrete', [cx - 0.35, 6.3, -9], [cx + 0.35, 7.2, 9], CONCRETE);
    for (const s of [-1, 1])
      box(
        out,
        'concrete',
        [cx - 0.3, -1.5, s * 3.2 - 0.3],
        [cx + 0.3, 6.3, s * 3.2 + 0.3],
        CONCRETE,
      );
  }
}

/** Four low glass canopies along the sides of the bridge. */
function lenses(out) {
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const at = (k) => {
        const u = k / 6;
        return [
          s * (40.02 + 2.4 * Math.sin(u * Math.PI)),
          5.1 - 0.5 * Math.sin(u * Math.PI),
          t * (20.9 + 42.9 * u),
        ];
      };
      const wall = (k) => [s * 40.02, 5.1, t * (20.9 + (42.9 * k) / 6)];
      for (let k = 1; k <= 6; k++) {
        const four = [wall(k - 1), at(k - 1), at(k), wall(k)];
        face(
          out,
          'glass',
          k === 1 ? four.slice(1) : k === 6 ? four.slice(0, 3) : four,
          [0, 1, 0],
          TINT,
        );
        plank(out, at(k - 1), at(k), [0, 1, 0], 0.3, WHITE);
      }
    }
}

/** Glass parapets round the stairs on the platforms. */
function stairs(out) {
  for (const x of TREE_X)
    for (const z of [-59, -26, 26, 59]) {
      const plan = [
        [x - 1.6, z - 3.3],
        [x + 1.6, z - 3.3],
        [x + 1.6, z + 3.3],
        [x - 1.6, z + 3.3],
      ];
      walls(out, 'glass', plan, PLATFORM, PLATFORM + 1.1, TINT);
      cap(out, 'pane', plan, PLATFORM + 0.05, 1, DARK);
    }
}

export function buildMaster(out) {
  roof(out, 4);
  for (const x of TREE_X) for (const z of TREE_Z) tree(out, x, z, 8);
  deck(out, true);
  arches(out, 6);
  sideWalls(out, 5);
  rooms(out);
  eastCanopy(out, 22, true);
  busStation(out, 2);
  lenses(out);
  stairs(out);
}

export function buildDistrict(out) {
  roof(out, 0);
  for (const x of TREE_X) for (const z of TREE_Z) tree(out, x, z, 4);
  deck(out, false);
  arches(out, 4);
  rooms(out);
  eastCanopy(out, 4, false);
  busStation(out, 1);
}

export function buildSkyline(out) {
  roof(out, 0);
  for (const x of TREE_X)
    for (const z of TREE_Z) if (Math.round(z / 17) % 2 === 0) tree(out, x, z, 0);
  deck(out, false);
  eastCanopy(out, 2, false);
  busStation(out, 0);
}
