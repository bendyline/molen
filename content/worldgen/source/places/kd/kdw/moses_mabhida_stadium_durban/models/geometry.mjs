/**
 * Moses Mabhida Stadium, in meters: +Y up from street level, +X along the arch toward its single
 * northern foot, +Z the seaward (east) side. Bowl, roof opening and arch follow OpenStreetMap
 * relation 318673 and ways 44108242 and 172893308; heights are published or read from open
 * photographs (reference-rights/open-review.md).
 */
import {
  abox,
  fan,
  outwardRing,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { graph: 'concrete_panel', slot: 'foundation', roughness: 0.93, metallic: 0 },
  rim: { graph: 'metal_painted', slot: 'wall', roughness: 0.78, metallic: 0.05 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.8, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.65, metallic: 0.1 },
  lawn: {
    localRef: 'palette:#ffffff',
    name: 'matte field and seat rows',
    slot: 'foundation',
    roughness: 0.96,
    metallic: 0,
  },
};

const CONCRETE = rgb('b9b5aa');
const PAVING = rgb('c9c2b2');
const SHADOW = rgb('4c4f50');
const SCREEN = rgb('c4beb1');
const PALE = rgb('cfd3d1');
const RED = rgb('b9482f');
const TRACK = rgb('55585a');
const FABRIC = rgb('eeefea');
const FOLD = rgb('e2e4df');
const WHITE = rgb('eef0ec');
const TURF = rgb('4f7a3c');
const TURF_LIGHT = rgb('5d8a47');
const MARK = rgb('eef1ea');
const SEATS = ['cfc7ad', 'b9bda0', '8fa98f', '6b93a0'].map((c) => rgb(c));

const FOOT = -4; // the foundation reaches below the uneven open terrain
const DECK = 5;
const APEX = 106;

/** Outer edge of the roof: higher on the long sides than over the two ends. */
const rimHeight = (a) => 26.5 + 20.5 * Math.sin(a) ** 2;
const rimAt = (a, grow = 0) => [
  0.25 + (147 + grow) * Math.cos(a),
  rimHeight(a),
  (135.9 + grow) * Math.sin(a),
];
/** Foot of the facade columns, which lean outward most on the long sides. */
const footAt = (a) => [
  0.25 + 144 * Math.cos(a),
  DECK,
  (135.9 - 7.5 * Math.abs(Math.sin(a))) * Math.sin(a),
];

/** Half width of the almond-shaped roof opening along the arch, from the mapped outline. */
const OPENING = [
  [-115.6, 13],
  [-109, 22],
  [-97, 33],
  [-88, 39],
  [-77, 45],
  [-62, 49.5],
  [-45, 54],
  [-27, 56],
  [-10, 57],
  [10, 55.6],
  [31, 53.5],
  [50, 49.5],
  [63, 45.3],
  [76, 40.5],
  [86.5, 34],
  [102.6, 24],
  [115.3, 12],
  [123, 0],
];
function openingHalf(x) {
  for (let i = 1; i < OPENING.length; i++) {
    const [x0, w0] = OPENING[i - 1];
    const [x1, w1] = OPENING[i];
    if (x <= x1) return w0 + ((w1 - w0) * Math.max(0, x - x0)) / (x1 - x0);
  }
  return 0;
}
/** Inner edge of the roof for the same angle; alternate cables carry it higher. */
function innerAt(a, high) {
  const x = 3.7 + 119.3 * Math.cos(a);
  const s = Math.sin(a);
  const z = Math.abs(s) < 1e-6 ? 0 : Math.sign(s) * openingHalf(x);
  return [x, 34.5 + 0.47 * Math.abs(z) + (high ? 2.5 : 0), z];
}
/** The bowl stands open between the two southern legs, and by two bays behind the northern foot. */
const open = (a) => Math.cos(a) < 0 && Math.abs(Math.sin(a)) < 0.17;
const gate = (a) => Math.cos(a) > 0 && Math.abs(Math.sin(a)) < 0.06;

function facing(out, slot, points, toward, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]);
  const v = c.map((w, i) => w - a[i]);
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const ok = n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] > 0;
  fan(out, slot, ok ? points : [a, ...points.slice(1).reverse()], color);
}
const UP = [0, 1, 0];
const mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);

/** Mapped edge of the raised platform, without the far part of its north-western promenade. */
const PLATFORM = [
  // skyline, district, street
  [
    [-193.1, -23.2],
    [-183, 61.5],
    [-63, 140.3],
    [-10.5, 151.8],
    [42.4, 146.8],
    [108.9, 119.6],
    [149.1, 81.3],
    [189.6, -16.9],
    [234.3, -40.1],
    [223.5, -53.3],
    [228, -112],
    [177, -95],
    [159, -122],
    [109.3, -115.2],
    [39.2, -147.5],
    [-41.9, -146.8],
    [-87.8, -128.5],
    [-182.4, -63.8],
  ],
  [
    [-193.1, -23.2],
    [-193.3, 19.7],
    [-183, 61.5],
    [-85.5, 129.7],
    [-63, 140.3],
    [-41.7, 147.2],
    [-10.5, 151.8],
    [8, 152.1],
    [42.4, 146.8],
    [77.9, 135.7],
    [108.9, 119.6],
    [129.5, 103.6],
    [149.1, 81.3],
    [165.5, 50.5],
    [176, 10],
    [181.5, 8],
    [183, -3],
    [189.6, -16.9],
    [203, -28.5],
    [226.9, -33.5],
    [234.3, -40.1],
    [234.6, -46.9],
    [223.5, -53.3],
    [227.9, -68.8],
    [228, -112],
    [206, -111],
    [194, -100],
    [177, -95],
    [166, -101],
    [165, -108],
    [169, -116],
    [159, -122],
    [146.5, -115.3],
    [140.9, -124.6],
    [127.4, -116.6],
    [109.3, -115.2],
    [94, -120.7],
    [67.3, -137.8],
    [39.2, -147.5],
    [-6.3, -151.9],
    [-41.9, -146.8],
    [-59.6, -141.7],
    [-87.8, -128.5],
    [-182.4, -63.8],
  ],
  [
    [-193.1, -23.2],
    [-193.3, 19.7],
    [-190.5, 36],
    [-183, 61.5],
    [-146.4, 86.3],
    [-104.4, 116.8],
    [-85.5, 129.7],
    [-63, 140.3],
    [-41.7, 147.2],
    [-22.3, 150.8],
    [-10.5, 151.8],
    [8, 152.1],
    [42.4, 146.8],
    [64.6, 141],
    [77.9, 135.7],
    [89.4, 130.3],
    [108.9, 119.6],
    [118.6, 112.6],
    [129.5, 103.6],
    [137.5, 95.7],
    [149.1, 81.3],
    [155.4, 72],
    [165.5, 50.5],
    [176, 10],
    [181.5, 8],
    [183, -3],
    [189.6, -16.9],
    [196.3, -24.3],
    [203, -28.5],
    [209.5, -30.7],
    [226.9, -33.5],
    [234.3, -40.1],
    [235.4, -43],
    [234.6, -46.9],
    [223.5, -53.3],
    [226.6, -58.7],
    [227.9, -68.8],
    [228, -112],
    [206, -111],
    [201, -105],
    [194, -100],
    [186, -96],
    [177, -95],
    [171, -97],
    [166, -101],
    [165, -108],
    [169, -116],
    [159, -122],
    [146.5, -115.3],
    [140.9, -124.6],
    [135.1, -120],
    [127.4, -116.6],
    [119.6, -114.9],
    [109.3, -115.2],
    [101.4, -117],
    [94, -120.7],
    [80.2, -130.3],
    [67.3, -137.8],
    [54.9, -143],
    [39.2, -147.5],
    [25.2, -150],
    [9.7, -151.7],
    [-6.3, -151.9],
    [-24.2, -150.2],
    [-41.9, -146.8],
    [-59.6, -141.7],
    [-74.7, -135.1],
    [-87.8, -128.5],
    [-182.4, -63.8],
    [-188.5, -44.2],
  ],
];
/** The mapped opening in its north-western corner. */
const COURT = [
  [],
  [
    [210.3, -103],
    [185.9, -81.4],
    [185.7, -66.9],
    [195.8, -57.9],
    [208.4, -57.8],
    [217.3, -63.9],
    [218.8, -104.3],
    [214.4, -107.5],
  ],
  [
    [210.3, -103],
    [200.7, -93.5],
    [188.9, -86.1],
    [185.9, -81.4],
    [184.2, -72.5],
    [185.7, -66.9],
    [191.1, -60.5],
    [195.8, -57.9],
    [204.4, -56.8],
    [208.4, -57.8],
    [213.3, -59.8],
    [217.3, -63.9],
    [218.3, -67.6],
    [219, -78.3],
    [218.8, -104.3],
    [218.3, -106],
    [216.3, -107.4],
    [214.4, -107.5],
  ],
];
/** Move a line of points sideways by d (inward for an outward ring). */
function shift(points, d, closed) {
  const n = points.length;
  return points.map((p, i) => {
    const before = closed ? points[(i + n - 1) % n] : (points[i - 1] ?? p);
    const after = closed ? points[(i + 1) % n] : (points[i + 1] ?? p);
    const unit = (a, b) => {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [(b[1] - a[1]) / len, -(b[0] - a[0]) / len];
    };
    const u = before === p ? unit(p, after) : unit(before, p);
    const v = after === p ? u : unit(p, after);
    const m = [u[0] + v[0], u[1] + v[1]];
    const scale = d / Math.max(0.6, (m[0] * m[0] + m[1] * m[1]) / 2);
    return [p[0] + m[0] * scale, p[1] + m[1] * scale];
  });
}

function platform(out, sides, detail) {
  const edge = outwardRing(PLATFORM[detail]);
  const bowlRing = Array.from({ length: sides }, (_, i) => {
    const p = mix(footAt((2 * Math.PI * i) / sides), [0, DECK, 0], 0.06);
    return [p[0], p[2]];
  });
  const holes = COURT[detail].length ? [bowlRing, COURT[detail]] : [bowlRing];
  const beam = detail ? DECK - 1.3 : FOOT;
  const at = (p, y) => [p[0], y, p[1]];
  // The opening keeps full walls; the hole under the bowl is hidden by its columns and stands.
  const inside = holes.slice(1).map((hole) => outwardRing(hole).reverse());
  for (const ring of [edge, ...inside])
    for (let i = 0; i < ring.length; i++) {
      const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
      const y = ring === edge ? beam : FOOT;
      quad4(out, 'base', at(a, y), at(b, y), at(b, DECK), at(a, DECK), CONCRETE);
    }
  const corners = [edge, ...holes].flat();
  const starts = holes.map((_, i) => edge.length + holes.slice(0, i).flat().length);
  const flat = earcut(corners.flat(), starts);
  for (let i = 0; i < flat.length; i += 3)
    facing(
      out,
      'base',
      [0, 1, 2].map((k) => at(corners[flat[i + k]], DECK)),
      UP,
      PAVING,
    );
  if (!detail) return;
  // Dark shop fronts set back under the edge beam, and the columns along it.
  const inner = shift(edge, 2, true);
  for (let i = 0; i < edge.length; i++) {
    const k = (i + 1) % edge.length;
    const [a, b, c, d] = [edge[i], edge[k], inner[k], inner[i]];
    facing(out, 'base', [at(a, beam), at(b, beam), at(c, beam), at(d, beam)], [0, -1, 0], CONCRETE);
    quad4(out, 'base', at(d, FOOT), at(c, FOOT), at(c, beam), at(d, beam), SHADOW);
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const count = Math.round(len / (detail > 1 ? 9 : 34));
    for (let j = 0; j < count; j++) {
      const p = [d[0] + (a[0] - d[0]) * 0.7, d[1] + (a[1] - d[1]) * 0.7];
      const q = [c[0] + (b[0] - c[0]) * 0.7, c[1] + (b[1] - c[1]) * 0.7];
      const m = [p[0] + ((q[0] - p[0]) * j) / count, p[1] + ((q[1] - p[1]) * j) / count];
      tube(out, 'base', at(m, FOOT), at(m, beam), 0.45, CONCRETE, detail > 1 ? 4 : 3);
    }
  }
}

/** Top edge of the broad steps to the northern plaza, west of the arch foot. */
const STEPS = [
  [187, -10.5],
  [190, -17],
  [196, -24],
  [203, -29],
  [209, -31.3],
  [223, -33],
];
function steps(out, count) {
  const at = (p, y) => [p[0], y, p[1]];
  const rise = DECK / count;
  const run = 9 / count;
  const line = (i) => shift(STEPS, -(0.3 + i * run), false);
  const level = (i) => DECK - i * rise;
  for (let i = 0; i < count; i++) {
    const [back, front] = [line(i || -0.3 / run), line(i + 1)];
    const [y, below] = [level(i) - (i ? 0 : 0.05), i === count - 1 ? FOOT : level(i + 1)];
    for (let k = 0; k + 1 < STEPS.length; k++) {
      facing(
        out,
        'base',
        [at(back[k], y), at(back[k + 1], y), at(front[k + 1], y), at(front[k], y)],
        UP,
        i % 2 ? PAVING : CONCRETE,
      );
      facing(
        out,
        'base',
        [at(front[k], below), at(front[k + 1], below), at(front[k + 1], y), at(front[k], y)],
        [front[k][0] - back[k][0], 0, front[k][1] - back[k][1]],
        CONCRETE,
      );
    }
  }
  // Sloping side walls.
  for (const k of [0, STEPS.length - 1]) {
    const [p, q] = [line(0)[k], line(count)[k]];
    const n = k ? 1 : -1;
    const along = [STEPS[1][0] - STEPS[0][0], STEPS[1][1] - STEPS[0][1]];
    const last = [STEPS.at(-1)[0] - STEPS.at(-2)[0], STEPS.at(-1)[1] - STEPS.at(-2)[1]];
    const v = k ? last : along;
    const len = Math.hypot(...v);
    const w = [(v[0] / len) * n * 0.4, (v[1] / len) * n * 0.4];
    const o = (r) => [r[0] + w[0], r[1] + w[1]];
    const side = [w[0], 0, w[1]];
    const back = side.map((c) => -c);
    const [t0, t1] = [DECK + 0.9, 0.9];
    facing(
      out,
      'base',
      [at(o(p), FOOT), at(o(q), FOOT), at(o(q), t1), at(o(p), t0)],
      side,
      CONCRETE,
    );
    facing(out, 'base', [at(p, FOOT), at(q, FOOT), at(q, t1), at(p, t0)], back, CONCRETE);
    facing(out, 'base', [at(p, t0), at(q, t1), at(o(q), t1), at(o(p), t0)], UP, CONCRETE);
    facing(
      out,
      'base',
      [at(q, FOOT), at(o(q), FOOT), at(o(q), t1), at(q, t1)],
      [q[0] - p[0], 0, q[1] - p[1]],
      CONCRETE,
    );
  }
}

/** The southern way in slopes down from the platform between the feet of the arch. */
function ramp(out) {
  const rows = [
    [-193.1, -23.2, 20, DECK - 0.05],
    [-238, -26, 23, 1.2],
    [-255, -27, 23, 0.05],
  ];
  for (let i = 0; i + 1 < rows.length; i++) {
    const [[x0, a0, b0, y0], [x1, a1, b1, y1]] = [rows[i], rows[i + 1]];
    facing(
      out,
      'base',
      [
        [x0, y0, a0],
        [x1, y1, a1],
        [x1, y1, b1],
      ],
      UP,
      PAVING,
    );
    facing(
      out,
      'base',
      [
        [x0, y0, a0],
        [x1, y1, b1],
        [x0, y0, b0],
      ],
      UP,
      PAVING,
    );
    for (const [z0, z1, d] of [
      [a0, a1, -1],
      [b0, b1, 1],
    ])
      facing(
        out,
        'base',
        [
          [x0, FOOT, z0],
          [x1, FOOT, z1],
          [x1, y1, z1],
          [x0, y0, z0],
        ],
        [0, 0, d],
        CONCRETE,
      );
  }
  facing(
    out,
    'base',
    [
      [-255, FOOT, -27],
      [-255, FOOT, 23],
      [-255, 0.05, 23],
      [-255, 0.05, -27],
    ],
    [-1, 0, 0],
    CONCRETE,
  );
}

function bowl(out, sides, detail) {
  const at = (i) => (2 * Math.PI * i) / sides;
  // Rows of seats: radius along, radius across and height of each edge.
  const top = (a) => 19 + 13 * Math.sin(a) ** 2;
  const edges = [
    () => [80, 53, 1.6],
    () => [97, 70, 5.4],
    () => [113, 87, 12],
    () => [116, 90, 14.6],
    (a) => [127, 105, 14.6 + (top(a) - 14.6) * 0.48],
    (a) => [138, 119, top(a)],
  ];
  const bands = detail
    ? [
        [0, 1, SEATS[3]],
        [1, 2, SEATS[2]],
        [2, 3, SHADOW],
        [3, 4, SEATS[1]],
        [4, 5, SEATS[0]],
      ]
    : [
        [0, 2, SEATS[2]],
        [2, 5, SEATS[0]],
      ];
  const point = (k, a) => {
    const [rx, rz, y] = edges[k](a);
    return [rx * Math.cos(a), y, rz * Math.sin(a)];
  };
  for (let i = 0; i < sides; i++) {
    const [a, b] = [at(i), at(i + 1)];
    const mid = (a + b) / 2;
    const inward = [-Math.cos(mid), 0.6, -Math.sin(mid)];
    const away = [Math.cos(mid), 0, Math.sin(mid)];
    const section = (t) => {
      const [x, y, z] = [Math.cos(t), 0, Math.sin(t)];
      return [
        [135 * x, DECK, 120 * z],
        ...[1, 2, 3, 4, 5].map((k) => point(k, t)),
        [140 * x, y + top(t), 123 * z],
      ];
    };
    const clear = open(mid);
    for (const [j, k, color] of bands) {
      if (clear && k > 1) continue;
      const aisle = detail > 1 && j !== 2 && i % 8 === 0;
      facing(
        out,
        j === 2 && detail ? 'base' : 'lawn',
        [point(j, a), point(j, b), point(k, b), point(k, a)],
        inward,
        aisle ? CONCRETE : color,
      );
    }
    if (clear) {
      // The southern entrance: a flat way in between the ends of the stands.
      const foot = (t) => mix(footAt(t), [0, DECK, 0], 0.06);
      facing(out, 'base', [point(1, a), point(1, b), foot(b), foot(a)], UP, PAVING);
      for (const [t, other, d] of [
        [a, at(i - 1), 1],
        [b, at(i + 2), -1],
      ])
        if (!open((t + other) / 2)) {
          const side = [-Math.sin(t) * d, 0, Math.cos(t) * d];
          const ring = section(t);
          for (let k = 1; k + 1 < ring.length; k++)
            facing(out, 'base', [ring[0], ring[k], ring[k + 1]], side, CONCRETE);
        }
      continue;
    }
    // Back of the stand, seen through the columns.
    const outer = (t, y) => [140 * Math.cos(t), y, 123 * Math.sin(t)];
    const inner = (t) => {
      const p = mix(footAt(t), [0, DECK, 0], 0.06);
      return p;
    };
    facing(
      out,
      'base',
      [point(5, a), point(5, b), outer(b, top(b)), outer(a, top(a))],
      UP,
      CONCRETE,
    );
    const wall = detail && gate(mid) ? RED : CONCRETE;
    facing(out, 'base', [inner(a), inner(b), outer(b, top(b)), outer(a, top(a))], away, wall);
    if (detail && gate(mid))
      for (const y of [9.5, 13.5]) {
        // Open terraces behind the northern foot.
        const edge = (t, h, k) => [k * Math.cos(t), h, k * 0.88 * Math.sin(t)];
        facing(
          out,
          'base',
          [edge(a, y, 138), edge(b, y, 138), edge(b, y, 146), edge(a, y, 146)],
          UP,
          CONCRETE,
        );
        facing(
          out,
          'base',
          [edge(a, y - 0.6, 146), edge(b, y - 0.6, 146), edge(b, y + 1, 146), edge(a, y + 1, 146)],
          away,
          PALE,
        );
      }
  }
  // The field.
  const ring = Array.from({ length: Math.min(sides, 48) }, (_, i) => {
    const a = (-2 * Math.PI * i) / Math.min(sides, 48);
    return [81 * Math.cos(a), 0.4, 54 * Math.sin(a)];
  });
  facing(out, 'lawn', ring, UP, TURF);
  if (!detail) return;
  const strips = 10;
  for (let i = 0; i < strips; i++) {
    const x0 = -52.5 + (105 * i) / strips;
    const x1 = x0 + 105 / strips;
    facing(
      out,
      'lawn',
      [
        [x0, 0.5, -34],
        [x1, 0.5, -34],
        [x1, 0.5, 34],
        [x0, 0.5, 34],
      ],
      UP,
      i % 2 ? TURF : TURF_LIGHT,
    );
  }
  if (detail < 2) return;
  const line = (x0, z0, x1, z1) =>
    facing(
      out,
      'lawn',
      [
        [x0, 0.56, z0],
        [x1, 0.56, z0],
        [x1, 0.56, z1],
        [x0, 0.56, z1],
      ],
      UP,
      MARK,
    );
  line(-0.15, -34, 0.15, 34);
  for (const s of [-1, 1]) {
    line(-52.5, s * 34 - 0.15, 52.5, s * 34 + 0.15);
    line(s * 52.5 - 0.15, -34, s * 52.5 + 0.15, 34);
    line(s * 36 - 0.15, -20.2, s * 36 + 0.15, 20.2);
    for (const t of [-1, 1])
      line(
        Math.min(s * 36, s * 52.5),
        t * 20.2 - 0.15,
        Math.max(s * 36, s * 52.5),
        t * 20.2 + 0.15,
      );
  }
}

function shell(out, sides, detail) {
  const at = (i) => (2 * Math.PI * i) / sides;
  for (let i = 0; i < sides; i++) {
    const [a, b] = [at(i), at(i + 1)];
    const mid = (a + b) / 2;
    const away = [Math.cos(mid), 0, Math.sin(mid)];
    const inward = away.map((v) => -v);
    const [fa, fb, ra, rb] = [footAt(a), footAt(b), rimAt(a), rimAt(b)];
    // Perforated metal between the columns, open above the promenade.
    const gap = open(mid) || (detail > 0 && gate(mid));
    const lift = detail ? 0.07 : 0;
    const back = (p, d) => [p[0] - away[0] * d, p[1], p[2] - away[2] * d];
    if (!gap) {
      const [p, q] = [mix(fa, ra, lift), mix(fb, rb, lift)];
      const panel = [p, q, rb, ra].map((v) => back(v, 0.5));
      facing(out, 'rim', panel, away, SCREEN);
      facing(out, 'rim', panel, inward, SCREEN);
      if (detail > 1) {
        // White blades in front of the screen, and the band that carries it.
        for (const t of [0.25, 0.5, 0.75]) {
          const blade = (t0, t1) =>
            [mix(p, q, t0), mix(p, q, t1), mix(ra, rb, t1), mix(ra, rb, t0)].map((v) =>
              back(v, 0.28),
            );
          facing(out, 'steel', blade(t - 0.035, t + 0.035), away, WHITE);
        }
        const low = [mix(fa, ra, 0.05), mix(fb, rb, 0.05), mix(fb, rb, 0.075), mix(fa, ra, 0.075)];
        facing(
          out,
          'steel',
          low.map((v) => back(v, 0.1)),
          away,
          WHITE,
        );
      }
    }
    if (detail && !open(a)) tube(out, 'steel', fa, ra, detail > 1 ? 0.5 : 0.7, WHITE, 4);
    // The compression ring.
    const r = 1.1;
    const ringAt = (t, k) => {
      const p = rimAt(t);
      const q = (k * Math.PI) / 2 + Math.PI / 4;
      return [
        p[0] + r * Math.cos(q) * Math.cos(t),
        p[1] + r * Math.sin(q) + 0.3,
        p[2] + r * Math.cos(q) * Math.sin(t),
      ];
    };
    for (const k of detail ? [0, 1, 2, 3] : [0, 3]) {
      const q = ((k + 1) * Math.PI) / 2;
      facing(
        out,
        'steel',
        [ringAt(a, k), ringAt(b, k), ringAt(b, k + 1), ringAt(a, k + 1)],
        [Math.cos(q) * Math.cos(mid), Math.sin(q), Math.cos(q) * Math.sin(mid)],
        WHITE,
      );
    }
    // The folded membrane: every other radial cable is held up by the arch.
    if (open(mid)) continue;
    const parts = detail > 1 ? 3 : detail ? 2 : 1;
    const roofAt = (t, high, s) => {
      const p = mix(rimAt(t, -0.9), innerAt(t, detail ? high : true), s);
      p[1] -= 1.5 * Math.sin(Math.PI * s) * (high && detail ? 0.3 : 1);
      return p;
    };
    for (let j = 0; j < parts; j++) {
      const [s0, s1] = [j / parts, (j + 1) / parts];
      const quad = [
        roofAt(a, i % 2 === 0, s0),
        roofAt(b, i % 2 === 1, s0),
        roofAt(b, i % 2 === 1, s1),
        roofAt(a, i % 2 === 0, s1),
      ];
      for (const [side, color] of [
        [UP, i % 2 ? FABRIC : FOLD],
        [[0, -1, 0], FOLD],
      ]) {
        facing(out, 'roof', [quad[0], quad[1], quad[2]], side, color);
        facing(out, 'roof', [quad[0], quad[2], quad[3]], side, color);
      }
    }
  }
}

/** Height of the arch's middle line and the offset of its two southern legs. */
const archAt = (x) => {
  const t = x > 0 ? x / 190 : -x / 182;
  return (APEX - 2.5) * (1 - Math.abs(t) ** 1.62) - 0.5;
};
const legOffset = (x, side) => {
  // Middle lines of the mapped legs, from the apex to the feet.
  const line =
    side > 0
      ? [
          [-184, 34.2],
          [-165, 30.1],
          [-139.5, 25],
          [-110, 19.4],
          [-83, 14.4],
          [-55.4, 10],
          [-31.8, 7.9],
          [-3.5, 6],
        ]
      : [
          [-184, -29.9],
          [-164, -26],
          [-139, -19.7],
          [-108, -12.8],
          [-83.2, -7.6],
          [-54.6, -3.2],
          [-31.5, -0.5],
          [-3.5, 2.4],
        ];
  for (let i = 1; i < line.length; i++) {
    const [x0, z0] = line[i - 1];
    const [x1, z1] = line[i];
    if (x <= x1) return z0 + ((z1 - z0) * (x - x0)) / (x1 - x0);
  }
  return line.at(-1)[1];
};
const single = (x) => 4.6 - (2.8 * Math.max(0, x)) / 194;

/** A box girder along the arch, square to its own slope. */
function girder(out, from, to, count, center, half, detail, slot = 'steel', paint = WHITE) {
  const section = (x) => {
    const y = archAt(x);
    const e = 0.4;
    const dy = (archAt(x + e) - archAt(x - e)) / (2 * e);
    const len = Math.hypot(1, dy);
    const n = [-dy / len, 1 / len];
    const z = center(x);
    const h = 2.5;
    const w = half(x);
    return [
      [x + n[0] * h, y + n[1] * h, z - w],
      [x + n[0] * h, y + n[1] * h, z + w],
      [x - n[0] * h, y - n[1] * h, z + w],
      [x - n[0] * h, y - n[1] * h, z - w],
    ];
  };
  const toward = [
    [0, 1, 0],
    [0, 0, 1],
    [0, -1, 0],
    [0, 0, -1],
  ];
  for (let i = 0; i < count; i++) {
    const p = section(from + ((to - from) * i) / count);
    const q = section(from + ((to - from) * (i + 1)) / count);
    for (let k = 0; k < 4; k++) {
      const m = (k + 1) % 4;
      facing(
        out,
        slot,
        [p[k], q[k], q[m], p[m]],
        toward[k],
        k === 2 && slot === 'steel' ? PALE : paint,
      );
    }
    if (detail > 1 && slot === 'steel') {
      // Handrails of the walk in the south and of the cable car track in the north.
      for (const s of [0, 1]) {
        const lift = (v) => [v[0], v[1] + 1.1, v[2] + (s ? -0.3 : 0.3)];
        const base = (v) => [v[0], v[1], v[2] + (s ? -0.3 : 0.3)];
        for (const side of [-1, 1])
          facing(
            out,
            'steel',
            [base(p[s]), base(q[s]), lift(q[s]), lift(p[s])],
            [0, 0, side],
            PALE,
          );
      }
    }
  }
  for (const [x, d] of [
    [from, -1],
    [to, 1],
  ])
    facing(out, slot, section(x), [d, 0, 0], paint);
}

function arch(out, counts, detail) {
  girder(
    out,
    -6,
    193.5,
    counts[0],
    single,
    (x) => (x > 30 ? 2.5 : 2.5 + ((30 - x) / 36) * 0.9),
    detail,
  );
  for (const side of [-1, 1])
    girder(
      out,
      -185.5,
      -3,
      counts[1],
      (x) => legOffset(x, side),
      () => 2.05,
      detail,
    );
  // The northern foot is concrete up to 9 m above the plaza; the southern legs end in low blocks.
  girder(
    out,
    178.5,
    194.5,
    detail ? 4 : 2,
    single,
    (x) => 2.75 + (x - 178.5) * 0.045,
    detail,
    'base',
    CONCRETE,
  );
  abox(out, 'base', [186, FOOT, -1.6], [196.5, 1.5, 5.2], CONCRETE);
  if (detail) {
    // Beams that tie the two southern legs, and the dark track of the cable car in the north.
    for (const x of [-30, -55, -82, -110, -140]) {
      const y = archAt(x);
      abox(
        out,
        'steel',
        [x - 1.3, y - 0.9, legOffset(x, -1)],
        [x + 1.3, y + 0.9, legOffset(x, 1)],
        WHITE,
      );
    }
    const count = detail > 1 ? 24 : 10;
    const top = (x, side) => {
      const dy = (archAt(x + 0.4) - archAt(x - 0.4)) / 0.8;
      const len = Math.hypot(1, dy);
      return [x - (dy / len) * 2.7, archAt(x) + 2.7 / len, single(x) + side * 1.25];
    };
    for (let i = 0; i < count; i++) {
      const [x0, x1] = [12 + (180 * i) / count, 12 + (180 * (i + 1)) / count];
      facing(out, 'steel', [top(x0, -1), top(x1, -1), top(x1, 1), top(x0, 1)], UP, TRACK);
    }
  }
  for (const z of [34.4, -30.1])
    abox(out, 'base', [-189, FOOT, z - 3.4], [-176, 3.2, z + 3.4], CONCRETE);
  if (!detail) return;
  // The viewing platform on the apex.
  const y = archAt(0) + 2.5;
  abox(out, 'steel', [-9, y, 0.6], [9, y + 0.5, 8.6], WHITE);
  if (detail > 1)
    for (const z of [0.7, 8.4])
      abox(out, 'steel', [-9, y + 0.5, z - 0.1], [9, y + 1.6, z + 0.1], PALE);
}

function cables(out, sides, every) {
  for (let i = 0; i < sides; i += every) {
    const a = (2 * Math.PI * i) / sides;
    if (open(a)) continue;
    const p = innerAt(a, true);
    const x = Math.max(-150, Math.min(150, p[0] * 1.06));
    const z = x > -4 ? single(x) : legOffset(x, p[2] < 2 ? -1 : 1);
    const y = archAt(x) - 1.6;
    if (y < p[1] + 4) continue;
    tube(out, 'steel', [x, y, z], p, 0.13, WHITE, 3);
  }
}

export function buildSkyline(out) {
  platform(out, 24, 0);
  ramp(out);
  bowl(out, 24, 0);
  shell(out, 24, 0);
  arch(out, [12, 10], 0);
}
export function buildDistrict(out) {
  platform(out, 40, 1);
  steps(out, 4);
  ramp(out);
  bowl(out, 40, 1);
  shell(out, 60, 1);
  arch(out, [22, 18], 1);
  cables(out, 60, 4);
}
export function buildMaster(out) {
  platform(out, 90, 2);
  steps(out, 12);
  ramp(out);
  bowl(out, 96, 2);
  shell(out, 104, 2);
  arch(out, [48, 40], 2);
  cables(out, 104, 2);
}
