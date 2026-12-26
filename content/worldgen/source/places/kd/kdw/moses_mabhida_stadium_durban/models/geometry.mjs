/**
 * Moses Mabhida Stadium, in meters: +Y up from the northern plaza (7.3 m above the sea), +X along
 * the arch toward its single northern foot, +Z the seaward (east) side. Bowl, roof opening, arch
 * and platform follow OpenStreetMap relations 318673 and 1136344 and ways 44108242, 172893308 and
 * 708211459; the levels of platform, pitch, southern steps, rim and roof come from laser passes of
 * ICESat-2, the height of the arch is published (reference-rights/open-review.md).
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

const LAWN = rgb('6b8a55');
const POOL = rgb('6f8f97');

const FOOT = -4.6; // the streets beside the platform lie 2.4 to 3.2 m under the northern plaza
const DECK = 5;
const SOUTH = 4; // the southern part of the platform lies a meter lower
const STREET = -1.6; // the plaza at the end of the southern steps
const PITCH = -2.5;
const APEX = 106;
/** The platform falls from the stands to its southern part. */
const deckAt = (x) => DECK + (SOUTH - DECK) * Math.min(1, Math.max(0, (-158 - x) / 28));

/** Outer edge of the roof: higher on the long sides than over the two ends. */
const rimHeight = (a) => 28 + 17 * Math.sin(a) ** 2;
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
/** Inner edge of the roof for the same angle. */
function innerAt(a) {
  const x = 3.7 + 119.3 * Math.cos(a);
  const s = Math.sin(a);
  const z = Math.abs(s) < 1e-6 ? 0 : Math.sign(s) * openingHalf(x);
  return [x, 35 + 13.5 * Math.pow(Math.abs(z) / 57, 0.8), z];
}
/** Where the folds are highest: the cables pull every other one up short of the inner edge. */
const CREST = 0.78;
function crestAt(a, high) {
  const p = mix(rimAt(a, -0.9), innerAt(a), CREST);
  const k = Math.abs(innerAt(a)[2]) / 57;
  p[1] = innerAt(a)[1] + (high ? 1.5 + 6.5 * Math.pow(k, 1.5) : k);
  return p;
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

/**
 * Mapped edge of the raised platform (relation 1136344) with its north-western arm up to the road
 * bridge and the southern part over Battery Beach Road (way 708211459).
 */
const PLATFORM = [
  // skyline, district, street
  [
    [-253, -27],
    [-253, 23],
    [-237.4, 23],
    [-192, 70],
    [-182.6, 61.3],
    [-62.8, 140.2],
    [-10.3, 151.7],
    [42.4, 146.8],
    [108.8, 119.6],
    [148.9, 81.4],
    [189.6, -16.9],
    [234.3, -42],
    [227.9, -68.8],
    [228.2, -224],
    [265.5, -243.6],
    [266.2, -275.8],
    [160.8, -246.1],
    [157, -152],
    [134, -120],
    [108.9, -115.1],
    [39, -147.4],
    [-41.9, -146.8],
    [-105, -116.7],
    [-236.7, -26.8],
  ],
  [
    [-253, -27],
    [-253, 23],
    [-237.4, 23],
    [-214, 36.7],
    [-192, 70],
    [-182.6, 61.3],
    [-104.1, 116.7],
    [-62.8, 140.2],
    [-41.5, 147.1],
    [-10.3, 151.7],
    [8.1, 152.1],
    [42.4, 146.8],
    [77.8, 135.7],
    [108.8, 119.6],
    [129.3, 103.7],
    [148.9, 81.4],
    [165.2, 50.6],
    [176, 10],
    [183, -3],
    [189.6, -16.9],
    [203, -28.5],
    [226.9, -33.5],
    [234.8, -43],
    [223.5, -53.3],
    [227.9, -68.8],
    [228.2, -224],
    [240, -236.9],
    [265.5, -243.6],
    [266.2, -275.8],
    [160.8, -246.1],
    [159.2, -163],
    [153, -140.4],
    [140.5, -124.4],
    [127.1, -116.5],
    [108.9, -115.1],
    [93.7, -120.6],
    [67.1, -137.7],
    [39, -147.4],
    [-6.4, -151.9],
    [-41.9, -146.8],
    [-74.7, -135.1],
    [-105, -116.7],
    [-236.7, -26.8],
  ],
  [
    [-253, -27],
    [-253, 23],
    [-237.4, 23],
    [-214, 36.7],
    [-195.4, 68.2],
    [-190.4, 70.8],
    [-182.6, 61.3],
    [-167.5, 71.8],
    [-146.1, 86.2],
    [-104.1, 116.7],
    [-85.2, 129.6],
    [-62.8, 140.2],
    [-41.5, 147.1],
    [-22.2, 150.7],
    [-10.3, 151.7],
    [8.1, 152.1],
    [26.2, 149.7],
    [42.4, 146.8],
    [64.6, 141],
    [77.8, 135.7],
    [89.3, 130.4],
    [108.8, 119.6],
    [118.4, 112.6],
    [129.3, 103.7],
    [137.3, 95.8],
    [148.9, 81.4],
    [155.2, 72.1],
    [165.2, 50.6],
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
    [227.5, -115.8],
    [228.2, -224],
    [231.4, -231.8],
    [240, -236.9],
    [265.5, -243.6],
    [266.2, -275.8],
    [160.8, -246.1],
    [159.2, -163],
    [157.4, -154],
    [153, -140.4],
    [146.5, -130.1],
    [140.5, -124.4],
    [134.7, -119.9],
    [127.1, -116.5],
    [119.2, -114.8],
    [108.9, -115.1],
    [101.2, -116.9],
    [93.7, -120.6],
    [80, -130.2],
    [67.1, -137.7],
    [54.7, -142.9],
    [39, -147.4],
    [25.1, -150],
    [9.6, -151.6],
    [-6.4, -151.9],
    [-24.3, -150.2],
    [-41.9, -146.8],
    [-59.5, -141.7],
    [-74.7, -135.1],
    [-87.7, -128.5],
    [-105, -116.7],
    [-182, -63.9],
    [-236.7, -26.8],
  ],
];
/** Lawns on the platform, level with its paving (ways 1434356996, 44107915 and 1100450846). */
const LAWNS = [
  [
    [
      [161.6, -202.3],
      [160.6, -163],
      [143.5, -125.4],
      [152, -117],
      [170.5, -131.6],
      [192.6, -201.3],
    ],
    [
      [204.5, -201.2],
      [219.1, -201.6],
      [219.4, -145.3],
      [197.3, -102.3],
      [166.9, -99.5],
    ],
  ],
  [
    [
      [161.6, -202.3],
      [160.6, -163],
      [154.3, -139.8],
      [143.5, -125.4],
      [146.6, -117],
      [158.6, -121.9],
      [170.5, -131.6],
      [187.5, -165.9],
      [192.6, -201.3],
    ],
    [
      [204.5, -201.2],
      [219.1, -201.6],
      [219.4, -145.3],
      [212.5, -121.6],
      [197.3, -102.3],
      [179.7, -94.6],
      [166.9, -99.5],
      [168.7, -116.2],
      [190.9, -145.9],
    ],
    [
      [209.8, -102.8],
      [188.5, -85.9],
      [184.3, -69.3],
      [200.1, -56.8],
      [216.8, -63.7],
      [218.3, -104.2],
    ],
  ],
  [
    [
      [161.6, -202.3],
      [160.6, -163],
      [158.7, -153.6],
      [154.3, -139.8],
      [147.4, -129],
      [143.5, -125.4],
      [146.6, -117],
      [151.8, -118.1],
      [158.6, -121.9],
      [164.4, -126.2],
      [170.5, -131.6],
      [177.7, -143],
      [182.7, -151.9],
      [187.5, -165.9],
      [191.9, -182.4],
      [192.6, -201.3],
    ],
    [
      [204.5, -201.2],
      [219.1, -201.6],
      [219.4, -145.3],
      [217.6, -133.2],
      [212.5, -121.6],
      [205.7, -111],
      [197.3, -102.3],
      [188.2, -97.3],
      [179.7, -94.6],
      [171.8, -95.9],
      [166.9, -99.5],
      [164.5, -107.7],
      [168.7, -116.2],
      [181.3, -129.8],
      [190.9, -145.9],
      [196.7, -163.6],
      [200.2, -178.8],
    ],
    [
      [209.8, -102.8],
      [200.3, -93.3],
      [188.5, -85.9],
      [184.4, -77.7],
      [184.3, -69.3],
      [190.7, -60.4],
      [200.1, -56.8],
      [207.9, -57.7],
      [216.8, -63.7],
      [218.5, -78.1],
      [218.3, -104.2],
      [214.7, -107.5],
    ],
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

/** Add the points where a closed line crosses x. */
const splitAt = (ring, x) =>
  ring.flatMap((p, i) => {
    const q = ring[(i + 1) % ring.length];
    return (p[0] - x) * (q[0] - x) < 0
      ? [p, [x, p[1] + ((q[1] - p[1]) * (x - p[0])) / (q[0] - p[0])]]
      : [p];
  });

function platform(out, sides, detail) {
  const edge = splitAt(splitAt(outwardRing(PLATFORM[detail]), -158), -186);
  const bowlRing = Array.from({ length: sides }, (_, i) => {
    const p = mix(footAt((2 * Math.PI * i) / sides), [0, DECK, 0], 0.06);
    return [p[0], p[2]];
  });
  const top = (p, d = 0) => [p[0], deckAt(p[0]) - d, p[1]];
  const at = (p, y) => [p[0], y, p[1]];
  const paved = (ring, holes, slot, color) => {
    const corners = [ring, ...holes].flat();
    const starts = holes.map((_, i) => ring.length + holes.slice(0, i).flat().length);
    const flat = earcut(corners.flat(), starts);
    for (let i = 0; i < flat.length; i += 3)
      facing(
        out,
        slot,
        [0, 1, 2].map((k) => top(corners[flat[i + k]])),
        UP,
        color,
      );
  };
  // The level part round the bowl, the slope behind the southern legs and the lower southern part.
  const lawns = LAWNS[detail];
  paved(
    edge.filter((p) => p[0] >= -158.01),
    [bowlRing, ...lawns],
    'base',
    PAVING,
  );
  paved(
    edge.filter((p) => p[0] <= -157.99 && p[0] >= -186.01),
    [],
    'base',
    PAVING,
  );
  paved(
    edge.filter((p) => p[0] <= -185.99),
    [],
    'base',
    PAVING,
  );
  for (const lawn of lawns) paved(lawn, [], 'lawn', LAWN);
  // The hole under the bowl is hidden by its columns and stands.
  const beam = 1.3;
  for (let i = 0; i < edge.length; i++) {
    const [a, b] = [edge[i], edge[(i + 1) % edge.length]];
    if (detail) quad4(out, 'base', top(a, beam), top(b, beam), top(b), top(a), CONCRETE);
    else quad4(out, 'base', at(a, FOOT), at(b, FOOT), top(b), top(a), CONCRETE);
  }
  if (!detail) return;
  // Dark rooms and driveways set back under the edge beam, and the columns along it.
  const inner = shift(edge, 2, true);
  for (let i = 0; i < edge.length; i++) {
    const k = (i + 1) % edge.length;
    const [a, b, c, d] = [edge[i], edge[k], inner[k], inner[i]];
    const under = (p, q) => [p[0], deckAt(q[0]) - beam, p[1]];
    facing(out, 'base', [under(a, a), under(b, b), under(c, b), under(d, a)], [0, -1, 0], CONCRETE);
    quad4(out, 'base', at(d, FOOT), at(c, FOOT), under(c, b), under(d, a), SHADOW);
    if (a[0] < -252 && b[0] < -252) continue; // behind the southern steps
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const count = Math.round(len / (detail > 1 ? 9 : 40));
    for (let j = 0; j < count; j++) {
      const p = [d[0] + (a[0] - d[0]) * 0.7, d[1] + (a[1] - d[1]) * 0.7];
      const q = [c[0] + (b[0] - c[0]) * 0.7, c[1] + (b[1] - c[1]) * 0.7];
      const m = [p[0] + ((q[0] - p[0]) * j) / count, p[1] + ((q[1] - p[1]) * j) / count];
      const high = deckAt(a[0] + ((b[0] - a[0]) * j) / count) - beam;
      tube(out, 'base', at(m, FOOT), at(m, high), 0.45, CONCRETE, detail > 1 ? 4 : 3);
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
    const [p, q] = [line(-0.3 / run)[k], line(count)[k]];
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

/**
 * The mapped steps in the south (ways 1434356993 and 1434356995) with the cascade between them
 * (way 1434356994): six flights with landings, their levels as the laser reads them.
 */
const FLIGHTS = [-254, -267.4, -280.6, -292.8, -306, -319.8];
function southernSteps(out, detail) {
  const [z0, z1] = [-24.2, 18.8];
  const drop = (SOUTH - STREET) / FLIGHTS.length;
  // Edges of the treads as [x, height], from the platform down.
  const line = [[-253, SOUTH]];
  if (!detail) line.push([-322.3, STREET]);
  else if (detail < 2)
    for (let i = 0; i < 6; i += 2) {
      line.push([FLIGHTS[i], SOUTH - i * drop]);
      line.push([FLIGHTS[i] - 13.8, SOUTH - (i + 2) * drop]);
    }
  else
    FLIGHTS.forEach((x, i) => {
      for (let k = 0; k < 3; k++) {
        const y = SOUTH - (i + k / 3) * drop;
        line.push([x - k * 0.85, y], [x - k * 0.85, y - drop / 3]);
      }
    });
  if (detail) line.push([-322.3, STREET + 0.03]);
  const strips = detail
    ? [
        [z0, -4.2, PAVING],
        [-4.2, -0.6, POOL],
        [-0.6, z1, PAVING],
      ]
    : [[z0, z1, PAVING]];
  for (let i = 0; i + 1 < line.length; i++) {
    const [[xa, ya], [xb, yb]] = [line[i], line[i + 1]];
    const riser = xa === xb;
    for (const [za, zb, color] of strips)
      facing(
        out,
        'base',
        [
          [xa, ya, za],
          [xb, yb, za],
          [xb, yb, zb],
          [xa, ya, zb],
        ],
        riser ? [-1, 0, 0] : UP,
        riser && color === PAVING ? CONCRETE : color,
      );
    if (riser) continue;
    for (const [z, d] of [
      [z0, -1],
      [z1, 1],
    ])
      facing(
        out,
        'base',
        [
          [xa, FOOT, z],
          [xb, FOOT, z],
          [xb, yb, z],
          [xa, ya, z],
        ],
        [0, 0, d],
        CONCRETE,
      );
  }
  const [x, y] = line.at(-1);
  // The end on the plaza, and the back that the recess under the platform edge leaves open.
  for (const [xe, ye, d] of detail > 1
    ? [
        [x, y, -1],
        [-253, SOUTH, 1],
      ]
    : [[x, y, -1]])
    facing(
      out,
      'base',
      [
        [xe, FOOT, z0],
        [xe, FOOT, z1],
        [xe, ye, z1],
        [xe, ye, z0],
      ],
      [d, 0, 0],
      CONCRETE,
    );
}

function bowl(out, sides, detail) {
  const at = (i) => (2 * Math.PI * i) / sides;
  // Rows of seats: radius along, radius across and height of each edge.
  const top = (a) => 19 + 13 * Math.sin(a) ** 2;
  const edges = [
    () => [80, 53, PITCH],
    () => [97, 70, 1.4],
    () => [113, 87, DECK],
    () => [116, 90, 9],
    (a) => [127, 105, 9 + (top(a) - 9) * 0.45],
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
        mix(footAt(t), [0, DECK, 0], 0.06),
        ...[2, 3, 4, 5].map((k) => point(k, t)),
        [140 * x, y + top(t), 123 * z],
      ];
    };
    const clear = open(mid);
    for (const [j, k, color] of bands) {
      if (clear && k > 2) continue;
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
      // The southern entrance: the platform runs in between the ends of the upper stands.
      const foot = (t) => mix(footAt(t), [0, DECK, 0], 0.06);
      facing(out, 'base', [point(2, a), point(2, b), foot(b), foot(a)], UP, PAVING);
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
        const rail = [
          edge(a, y - 0.6, 146),
          edge(b, y - 0.6, 146),
          edge(b, y + 1, 146),
          edge(a, y + 1, 146),
        ];
        for (const d of [1, -1])
          facing(
            out,
            'base',
            rail,
            away.map((v) => v * d),
            PALE,
          );
      }
  }
  // The field.
  const ring = Array.from({ length: Math.min(sides, 48) }, (_, i) => {
    const a = (-2 * Math.PI * i) / Math.min(sides, 48);
    return [81 * Math.cos(a), PITCH, 54 * Math.sin(a)];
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
        [x0, PITCH + 0.1, -34],
        [x1, PITCH + 0.1, -34],
        [x1, PITCH + 0.1, 34],
        [x0, PITCH + 0.1, 34],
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
        [x0, PITCH + 0.16, z0],
        [x1, PITCH + 0.16, z0],
        [x1, PITCH + 0.16, z1],
        [x0, PITCH + 0.16, z1],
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
        for (const side of [away, inward])
          facing(
            out,
            'steel',
            low.map((v) => back(v, 0.1)),
            side,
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
    const roofAt = (t, high, j) =>
      j === 1
        ? detail
          ? crestAt(t, high)
          : mix(crestAt(t, true), crestAt(t, false), 0.5)
        : j
          ? innerAt(t)
          : rimAt(t, -0.9);
    for (let j = 0; j < 2; j++) {
      const quad = [
        roofAt(a, i % 2 === 0, j),
        roofAt(b, i % 2 === 1, j),
        roofAt(b, i % 2 === 1, j + 1),
        roofAt(a, i % 2 === 0, j + 1),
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
  return (APEX - 2.5) * (1 - Math.pow(Math.abs(t), 1.62)) - 0.5;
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
  // The northern foot is concrete up to 9 m above the plaza; the southern legs go into the platform.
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
    const p = crestAt(a, true);
    const x = Math.max(-150, Math.min(150, p[0] * 1.06));
    const z = x > -4 ? single(x) : legOffset(x, p[2] < 2 ? -1 : 1);
    const y = archAt(x) - 1.6;
    if (y < p[1] + 4) continue;
    tube(out, 'steel', [x, y, z], p, 0.13, WHITE, 3);
  }
}

export function buildSkyline(out) {
  platform(out, 24, 0);
  southernSteps(out, 0);
  bowl(out, 24, 0);
  shell(out, 24, 0);
  arch(out, [12, 8], 0);
}
export function buildDistrict(out) {
  platform(out, 40, 1);
  steps(out, 4);
  southernSteps(out, 1);
  bowl(out, 40, 1);
  shell(out, 60, 1);
  arch(out, [20, 15], 1);
  cables(out, 60, 4);
}
export function buildMaster(out) {
  platform(out, 90, 2);
  steps(out, 12);
  southernSteps(out, 2);
  bowl(out, 96, 2);
  shell(out, 104, 2);
  arch(out, [48, 40], 2);
  cables(out, 104, 2);
}
