/**
 * Michael S. Van Leesten Memorial Bridge, Providence: a low curved timber deck on five granite
 * piers of the former highway bridge, with stone-faced terraces down to a lower platform and path on
 * the south side. X runs east, Z south, Y is the height above sea level (NAVD 88).
 * The plan follows OpenStreetMap way 726016292 and its pier outlines; deck, step, wall and pier
 * heights come from the public 2022 state lidar; cladding, steel yokes, railings, stone walls and
 * benches follow the CC0 photographs named in `reference-rights/open-review.md`.
 */
import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wood: { slot: 'trim', graph: 'wood_plain', metallic: 0, roughness: 0.8 },
  masonry: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.88 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', metallic: 0, roughness: 0.88 },
  steel: { slot: 'trim', graph: 'metal_painted', metallic: 0.3, roughness: 0.52 },
  plants: { slot: 'wall', localRef: 'palette:#ffffff', metallic: 0, roughness: 0.95 },
};

const deckGrey = rgb('a39e97');
const deckLight = rgb('b1aca4');
const edgeBoard = rgb('8b857c');
const cladding = rgb('a98b66');
const soffit = rgb('76614a');
const slate = rgb('7b7f78');
const slateCap = rgb('5d615d');
const rail = rgb('848b8f');
const railWood = rgb('8a6f56');
const yoke = rgb('505a61');
const bench = rgb('a08565');
const benchFrame = rgb('d9d9da');
const graniteLow = rgb('85735c');
const graniteTop = rgb('a78a6b');
const cap = rgb('cbc9c3');
const concrete = rgb('b9b7b0');
const grass = [rgb('97905f'), rgb('867f52'), rgb('a39668')];
const soil = rgb('6f6650');

/** Lower platform, the three broad steps up to the deck, and the underside of the platform. */
const LOW = 3.5;
const STEPS = [4.0, 4.5, 5.0];
const UNDER = 2.18;
/** Depth of the timber-clad hull below the deck surface. */
const HULL = 1.38;

const at = (line, x) => {
  if (x <= line[0][0]) return line[0][1];
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    if (x <= b[0]) return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
  }
  return line.at(-1)[1];
};

// Deck height, north edge and south edge along x.
const HEIGHT = [
  [-67, 4.45],
  [-58, 4.7],
  [-50, 4.95],
  [-42, 5.2],
  [-34, 5.45],
  [-22, 5.7],
  [-10, 5.8],
  [2, 5.68],
  [10, 5.5],
  [18, 5.2],
  [26, 5.0],
  [34, 4.7],
  [42, 4.35],
  [50, 3.95],
  [56.4, 3.62],
  [66, 3.5],
];
const NORTH = [
  [-67.5, -6.6],
  [-63.4, -7.6],
  [-56.6, -8.7],
  [-49.7, -9.8],
  [-43.1, -10.7],
  [-28.4, -11.9],
  [-7.1, -12.0],
  [-0.6, -11.6],
  [15.2, -10.3],
  [21.3, -9.4],
  [38.0, -5.9],
  [44.2, -4.4],
  [53.2, -1.7],
  [56.4, -1.2],
];
const SOUTH = [
  [-67.5, 5.4],
  [-65.5, 4.7],
  [-60.1, 2.5],
  [-51.3, -0.2],
  [-41.9, -2.2],
  [-26.9, -4.4],
  [-13.2, -5.3],
  [-3.7, -5.1],
  [7.6, -4.5],
  [7.9, -2.65],
  [12, -3.0],
  [14.4, -2.75],
  [17.5, 0.2],
  [20, 0.3],
  [24, -0.9],
  [30, -1.4],
  [35, -0.8],
  [40, 0.3],
  [45, 1.8],
  [50, 3.4],
  [56.4, 5.6],
];
const y = (x) => at(HEIGHT, x);
const north = (x) => at(NORTH, x);
const south = (x) => at(SOUTH, x);

/** Lower platform. Its first eight corners lie below the deck, the rest is its free edge. */
const PLATFORM = [
  [-3.7, -5.0],
  [9.6, -4.0],
  [20, 1],
  [30, -0.9],
  [40, 0.9],
  [50, 3.9],
  [56.6, 6.1],
  [56.6, 7.2],
  [47.2, 4.1],
  [41.8, 3.1],
  [31.6, 3.1],
  [24.9, 4.2],
  [25.4, 5.6],
  [1.7, 9.6],
];
const FREE_EDGE = [...PLATFORM.slice(7), PLATFORM[0]];
const TREADS = [
  [
    [0.3, -4.7],
    [3.0, 2.9],
    [9.5, 2.2],
    [15.6, 4.4],
    [20.2, 3.0],
    [21, 0.1],
    [14, -3.1],
    [9.6, -4.0],
  ],
  [
    [2.7, -4.6],
    [3.9, 0.9],
    [10.6, 0.1],
    [16.0, 3.2],
    [20.2, 2.0],
    [21, 0.1],
    [14, -3.1],
    [9.6, -4.0],
  ],
  [
    [5.2, -4.5],
    [6.0, -0.5],
    [11.9, -1.5],
    [16.5, 2.1],
    [20.2, 1.2],
    [21, 0.1],
    [14, -3.1],
    [9.6, -4.0],
  ],
];
/** Front faces of the two planted tiers between the deck edge and the lower path. */
const TIERS = [
  {
    line: [
      [20, 3.3],
      [22, 2.85],
      [24, 2.4],
      [26, 2.0],
      [28, 1.85],
      [30, 1.5],
      [33, 1.25],
      [38, 1.2],
      [41.5, 1.4],
    ],
    base: LOW - 0.05,
    top: 3.98,
    growth: 0.3,
  },
  {
    line: [
      [20, 2.45],
      [22, 1.95],
      [24, 1.6],
      [26, 1.15],
      [28, 0.45],
      [31, -0.05],
    ],
    base: 3.8,
    top: 4.48,
    growth: 0.62,
  },
];
/** East landing, level with the bank. */
const LANDING = [
  [56.4, -1.2],
  [59.2, -2.1],
  [63.8, -7.2],
  [66.1, -1.2],
  [66.1, 2.5],
  [68.7, 5.4],
  [71.7, 12.8],
  [65.3, 10.6],
  [56.6, 7.2],
];
const PIERS = [
  [-55.6, -31, -40, 8],
  [-32.5, -27.7, -17.4, 11],
  [-9.8, -24, 5.4, 14.6],
  [13.2, -20.7, 28.2, 18],
  [35.9, -17, 51.2, 21],
];
/** Steel yokes on the two western piers: Z of the middle, half width at the top and at the foot. */
const YOKES = [
  [0, -4.6, 1.8, 0.9],
  [1, -7.4, 1.4, 0.78],
];
const WALL = [
  [-3.74, -5.06],
  [9.4, -4.35],
];

const stations = (step, x0, x1, ...lines) => {
  const xs = new Set([x0, x1]);
  if (step < 5) for (const l of lines) for (const [x] of l) if (x > x0 && x < x1) xs.add(x);
  const n = Math.max(1, Math.round((x1 - x0) / step));
  for (let i = 1; i < n; i++) xs.add(x0 + ((x1 - x0) * i) / n);
  const sorted = [...xs].sort((a, b) => a - b);
  return sorted.filter((x, i) => i === 0 || i === sorted.length - 1 || x - sorted[i - 1] > 0.15);
};

/** Deck surface with a boat-shaped timber hull below it: inset and depth of each corner. */
function hull(out, step, detail) {
  const xs = stations(step, -67.4, 56.4, NORTH, SOUTH);
  const side = detail
    ? [
        [0, 0, edgeBoard],
        [0, 0.17, cladding],
        [0.2, 0.92, soffit],
        [0.95, HULL],
      ]
    : [
        [0, 0, cladding],
        [0.6, HULL],
      ];
  const ring = (x) => [
    ...side.map(([d, h]) => [x, y(x) - h, south(x) - d]),
    ...side.map(([d, h]) => [x, y(x) - h, north(x) + d]).reverse(),
  ];
  const n = side.length;
  for (let i = 0; i + 1 < xs.length; i++) {
    const [a, b] = [ring(xs[i]), ring(xs[i + 1])];
    for (let k = 0; k + 1 < n; k++) {
      const color = side[k][2];
      quad4(out, 'wood', a[k + 1], b[k + 1], b[k], a[k], color);
      const m = 2 * n - 1 - k;
      quad4(out, 'wood', b[m - 1], a[m - 1], a[m], b[m], color);
    }
    quad4(out, 'wood', a[n], b[n], b[n - 1], a[n - 1], soffit);
    quad4(out, 'wood', a[0], b[0], b[2 * n - 1], a[2 * n - 1], deckGrey);
  }
  for (const [x, s] of [
    [xs[0], -1],
    [xs.at(-1), 1],
  ]) {
    const e = ring(x);
    for (let k = 0; k + 1 < n; k++) {
      const f = [e[k + 1], e[2 * n - 2 - k], e[2 * n - 1 - k], e[k]];
      quad4(out, 'wood', ...(s > 0 ? f : f.reverse()), cladding);
    }
  }
}

/** Points of a line moved to its right-hand side, with mitered corners. */
function inset(line, d) {
  return line.map((p, i) => {
    const dir = (a, b) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    };
    const u = i > 0 ? dir(line[i - 1], p) : dir(p, line[1]);
    const v = i + 1 < line.length ? dir(p, line[i + 1]) : u;
    const n = [-u[1] - v[1], u[0] + v[0]];
    const k = d / (1 + u[0] * v[0] + u[1] * v[1]);
    return [p[0] + n[0] * k, p[1] + n[1] * k];
  });
}

/** The lower platform on its own timber-clad frame, which also carries the deck east of pier 3. */
function platform(out, step, detail) {
  const p = ([x, z], h) => [x, h, z];
  extrude(out, 'wood', PLATFORM, LOW - 0.17, LOW, edgeBoard, { topColor: deckLight });
  const [a, b, c] = [0, 0.2, 0.7].map((d) => inset(FREE_EDGE, d));
  for (let i = 0; i + 1 < a.length; i++) {
    const [h0, h1, h2] = [LOW - 0.17, LOW - 0.92, UNDER];
    quad4(out, 'wood', p(b[i + 1], h1), p(b[i], h1), p(a[i], h0), p(a[i + 1], h0), cladding);
    quad4(out, 'wood', p(c[i + 1], h2), p(c[i], h2), p(b[i], h1), p(b[i + 1], h1), soffit);
  }
  // End wall at pier 3 and the recessed north side below the deck.
  const corner = [-6.1, -11.1];
  const foot = c.at(-1);
  quad4(
    out,
    'wood',
    p(corner, UNDER),
    p(foot, UNDER),
    [-4.05, y(-4) - HULL + 0.08, -5.95],
    p(corner, y(-6) - HULL + 0.08),
    cladding,
  );
  const top = [-3.7, y(-4) - 0.5, -5.0];
  tri(out, 'wood', p(foot, UNDER), p(b.at(-1), LOW - 0.92), top, cladding);
  tri(out, 'wood', p(foot, UNDER), top, [-4.05, y(-4) - HULL + 0.08, -5.95], cladding);
  const xs = stations(step, -6.1, 55.8, NORTH);
  const wall = (x) => (x < -6 ? corner[1] : north(x) + 1.05);
  for (let i = 0; i + 1 < xs.length; i++) {
    const [u, v] = [xs[i], xs[i + 1]];
    quad4(
      out,
      'wood',
      [v, UNDER, wall(v)],
      [u, UNDER, wall(u)],
      [u, y(u) - HULL + 0.06, wall(u)],
      [v, y(v) - HULL + 0.06, wall(v)],
      soffit,
    );
  }
  const ring = [...xs.map((x) => [x, wall(x)]), ...c];
  extrude(out, 'wood', ring, UNDER - 0.04, UNDER, soffit, { top: false, bottom: true });
  STEPS.forEach((h, i) => {
    const treads = { topSlot: 'wood', topColor: i % 2 ? deckLight : deckGrey };
    extrude(out, 'concrete', TREADS[i], (STEPS[i - 1] ?? LOW) - 0.05, h, slate, treads);
  });
  // Stone face of the deck edge above the steps, the planters and the lower path.
  const nook = [
    [7.5, LOW, -4.5],
    [7.8, LOW, -2.58],
    [7.8, y(7.8), -2.58],
    [7.5, y(7.8), -4.5],
  ];
  quad4(out, 'concrete', ...nook, slate);
  quad4(out, 'concrete', nook[3], nook[2], [7.92, y(7.8), -2.58], [7.62, y(7.8), -4.5], slate);
  const face = stations(step, 7.9, 55, SOUTH);
  for (let i = 0; i + 1 < face.length; i++) {
    const [u, v] = [face[i], face[i + 1]];
    const f = (x, h) => [x, h, south(x) + 0.07];
    quad4(out, 'concrete', f(u, LOW - 0.05), f(v, LOW - 0.05), f(v, y(v)), f(u, y(u)), slate);
    quad4(out, 'concrete', f(u, y(u)), f(v, y(v)), [v, y(v), south(v)], [u, y(u), south(u)], slate);
  }
  for (const [i, tier] of TIERS.entries()) planter(out, tier, TIERS[i + 1], step, detail);
  // Stone wall between the deck and the steps.
  const [w0, w1] = WALL;
  const F = facade(w0, [w1[0] - w0[0], w1[1] - w0[1]]);
  const l = Math.hypot(w1[0] - w0[0], w1[1] - w0[1]);
  fbox(out, 'concrete', F, 0, l, LOW - 0.05, 6.8, 0, 0.48, slate);
  if (detail) fbox(out, 'concrete', F, -0.04, l + 0.04, 6.78, 6.88, -0.03, 0.51, slateCap);
  if (detail < 2) return;
  // Handrails of the steps along the wall.
  for (const [x, low, high] of [
    [0.3, LOW, 4.0],
    [2.7, 4.0, 4.5],
    [5.2, 4.5, 5.0],
    [7.6, 5.0, 5.5],
  ]) {
    const z = -4.25 + 0.054 * x;
    const [a0, b0] = [
      [x - 0.65, low + 0.85, z],
      [x + 0.55, high + 0.9, z],
    ];
    beam(out, 'steel', a0, b0, 0.05, 0.05, rail);
    beam(out, 'steel', [a0[0] + 0.1, low, z], [a0[0] + 0.1, low + 0.88, z], 0.05, 0.05, rail);
    beam(out, 'steel', [b0[0] - 0.1, high, z], [b0[0] - 0.1, high + 0.86, z], 0.05, 0.05, rail);
  }
}

/** One planted tier: a stone front with a cap, the bed behind it and a ridge of tall grass. */
function planter(out, { line, base, top, growth }, next, step, detail) {
  const [x0, x1] = [line[0][0], line.at(-1)[0]];
  const xs = stations(step, x0, x1, line);
  const front = (x) => at(line, x);
  const back = (x) => (next && x < next.line.at(-1)[0] ? at(next.line, x) - 0.02 : south(x) + 0.05);
  const bed = top - 0.12;
  let seed = next ? 0 : 4;
  const w = (x) => Math.min(0.28, (front(x) - back(x)) * 0.6);
  for (let i = 0; i + 1 < xs.length; i++) {
    const [u, v] = [xs[i], xs[i + 1]];
    const q = (x, h, d) => [x, h, front(x) - d];
    quad4(out, 'concrete', q(u, base, 0), q(v, base, 0), q(v, top, 0), q(u, top, 0), slate);
    quad4(out, 'concrete', q(u, top, 0), q(v, top, 0), q(v, top, w(v)), q(u, top, w(u)), slateCap);
    quad4(
      out,
      'concrete',
      q(v, bed, w(v)),
      q(u, bed, w(u)),
      q(u, top, w(u)),
      q(v, top, w(v)),
      slate,
    );
    const r = (x, h) => [x, h, back(x)];
    quad4(out, 'plants', q(u, bed, w(u)), q(v, bed, w(v)), r(v, bed), r(u, bed), soil);
    if (!detail) continue;
    // Grass: a rounded, uneven mound along the bed, low in front and tall behind.
    const n = Math.max(1, Math.round((v - u) / (detail > 1 ? 0.45 : 1.5)));
    const mound = (k) => {
      const x = u + ((v - u) * k) / n;
      const [za, zb] = [front(x) - w(x) - 0.04, back(x) + 0.04];
      const j = seed + k;
      const end = (i === 0 && k === 0) || (i + 2 === xs.length && k === n);
      const h = end ? 0.05 : Math.min(growth, (za - zb) * 0.8);
      const p = (share, up) => [x, bed + h * up, za + (zb - za) * share];
      const [a, b] = [((j * 4) % 9) / 9, ((j * 5) % 7) / 7];
      return [
        p(0, 0),
        p(0.18 + 0.1 * b, 0.72 + 0.28 * a),
        p(0.7 + 0.12 * a, 0.7 + 0.3 * b),
        p(1, 0),
      ];
    };
    for (let k = 0; k < n; k++) {
      const [a, b] = [mound(k), mound(k + 1)];
      for (let m = 0; m < 3; m++)
        quad4(out, 'plants', a[m], b[m], b[m + 1], a[m + 1], grass[(seed + k + m) % 3]);
    }
    seed += n;
  }
  for (const [x, s] of [
    [x0, -1],
    [x1, 1],
  ]) {
    const f = [
      [x, base, front(x)],
      [x, base, back(x)],
      [x, top, back(x)],
      [x, top, front(x)],
    ];
    quad4(out, 'concrete', ...(s > 0 ? f : f.reverse()), slate);
  }
}

function banks(out) {
  // East landing and west abutment reach down into the banks.
  const top = { topSlot: 'wood', topColor: deckGrey };
  extrude(out, 'concrete', LANDING, 0.4, 3.62, concrete, top);
  const west = [
    [-71.5, -5.0],
    [-67.2, -6.5],
    [-65.3, -7.1],
    [-65.3, 4.55],
    [-65.55, 4.62],
    [-67.4, -0.7],
  ];
  extrude(out, 'concrete', west, 0.2, 4.44, concrete);
  const wing = [
    [-67.4, -0.7],
    [-65.45, 4.65],
    [-65.3, 4.55],
    [-65.3, -0.7],
  ];
  extrude(out, 'concrete', wing, 0.2, 4.03, concrete);
}

/** Winding benches: three timber seats, one with a back, between white metal end frames. */
function benches(out) {
  const places = [
    [-58, -5.6, 1.1],
    [-49, -6.7, -1.0],
    [-39.5, -8.2, 1.0],
    [-30.5, -8.6, -1.1],
    [-21.5, -9.2, 0.9],
    [-12.5, -9.4, -0.9],
    [19, -4.4, 1.2],
    [25.5, -3.8, -1.0],
  ];
  for (const [x, z, k] of places) {
    const path = [
      [x - 2.6, z + 0.5 * k],
      [x - 1.1, z - 0.5 * k],
      [x + 1.1, z + 0.45 * k],
      [x + 2.6, z - 0.4 * k],
    ];
    const h = y(x);
    for (let i = 0; i < 3; i++) {
      const [a, b] = [path[i], path[i + 1]];
      const F = facade(a, [b[0] - a[0], b[1] - a[1]]);
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const lift = h + i * 0.004;
      fbox(out, 'wood', F, -0.1, l + 0.1, lift + 0.35, lift + 0.46, -0.27, 0.27, bench, {
        bottom: true,
      });
      for (const u of i === 1 ? [0.12, l - 0.2] : [l / 2 - 0.04])
        fbox(out, 'steel', F, u, u + 0.08, h - 0.1, h + 0.36, -0.22, 0.22, benchFrame);
      if (i === 1) fbox(out, 'wood', F, 0.15, l - 0.15, h + 0.46, h + 0.88, -0.27, -0.2, bench);
      else {
        const [end, arm] = i ? [l, l - 0.55] : [-0.12, 0];
        fbox(out, 'steel', F, end, end + 0.12, h - 0.1, h + 0.76, -0.3, 0.3, benchFrame);
        fbox(out, 'steel', F, arm, arm + 0.55, h + 0.68, h + 0.76, -0.3, 0.3, benchFrame, {
          bottom: true,
        });
      }
    }
  }
}

/** Evenly spaced points along a line, each with the direction to its outer side. */
function posts(line, spacing, side) {
  const list = [];
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.round(l / spacing));
    const normal = [(-side * (b[1] - a[1])) / l, (side * (b[0] - a[0])) / l];
    for (let k = i ? 0 : 0.03; k < n; k++)
      list.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n, normal]);
    if (i + 2 === line.length) list.push([b[0], b[1], normal]);
  }
  return list;
}

/** Corners of a line plus the points where the deck slope changes. */
function bends(line) {
  const list = [];
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    list.push(a);
    for (const [x] of HEIGHT)
      if (x > a[0] + 0.4 && x < b[0] - 0.4)
        list.push([x, a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])]);
  }
  return [...list, line.at(-1)];
}

/**
 * Railing of steel posts and cables. `deck` rails have broad blades that lean outward under a
 * timber handrail; the lower rail has slim upright posts and two tubes.
 * `side` is 1 when the outer side lies to the right of the line.
 */
function railing(out, line, height, side, detail, spacing, deck) {
  const lean = deck ? 0.26 : 0.1;
  const run = (h, off, w, d, color, slot = 'steel') => {
    const pts = bends(line);
    const moved = inset(pts, side * off);
    const path = moved.map(([x, z], i) => [x, height(pts[i][0]) + h, z]);
    beamPath(out, slot, path, w, d, color);
  };
  if (detail === 2) {
    run(1.11, lean, 0.05, 0.05, rail);
    if (deck) run(1.0, lean - 0.17, 0.16, 0.07, railWood, 'wood');
    else run(0.96, -0.1, 0.05, 0.05, rail);
    run(0.1, 0.03, 0.05, 0.05, rail);
    for (const h of [0.25, 0.4, 0.55, 0.7, 0.85]) run(h, lean * h * 0.85, 0.02, 0.02, rail);
  } else {
    run(1.08, lean * 0.8, 0.14, 0.09, deck ? railWood : rail, deck ? 'wood' : 'steel');
    if (detail) run(0.5, lean * 0.4, 0.06, 0.06, rail);
  }
  for (const [i, [x, z, n]] of posts(line, spacing, side).entries()) {
    const h = height(x);
    const p = (off, up) => [x + n[0] * off, h + up, z + n[1] * off];
    if (!deck || (detail === 2 && i % 2)) {
      beam(out, 'steel', p(0.02, -0.15), p(lean, 1.1), 0.05, 0.05, rail);
      continue;
    }
    // A blade across the line, 0.24 m wide at its foot and 0.1 m at its head.
    const t = [n[1] * 0.025, -n[0] * 0.025];
    const c = (off, up, s) => {
      const q = p(off, up);
      return [q[0] + t[0] * s, q[1], q[2] + t[1] * s];
    };
    const foot = [-0.2, 0.04];
    const head = [lean - 0.08, lean + 0.02];
    const F = [foot[0], foot[1], head[1], head[0]];
    const U = [-0.1, -0.1, 1.13, 1.13];
    for (const s of [1, -1]) {
      const f = F.map((off, j) => c(off, U[j], s));
      quad4(out, 'steel', ...(s > 0 ? f : f.reverse()), rail);
    }
    for (const [j, k] of [
      [1, 2],
      [2, 3],
      [3, 0],
    ])
      quad4(
        out,
        'steel',
        c(F[j], U[j], 1),
        c(F[j], U[j], -1),
        c(F[k], U[k], -1),
        c(F[k], U[k], 1),
        rail,
      );
  }
}

function rails(out, detail, spacing) {
  const within = (line, d) => line.map(([x, z]) => [x, z + d]);
  railing(out, within(NORTH.slice(1, 13), 0.2), y, -1, detail, spacing, true);
  railing(out, within(SOUTH.slice(1, 8), -0.2), y, 1, detail, spacing, true);
  const eastern = [...within(SOUTH.slice(13), -0.2), [60, 6.9]];
  railing(out, eastern, (x) => Math.max(3.62, y(x)), 1, detail, spacing, true);
  const lower = [
    [-3.45, -4.4],
    [1.85, 9.4],
    [25.15, 5.45],
    [24.7, 4.05],
    [31.6, 2.95],
    [41.8, 2.95],
    [47.2, 3.95],
    [56.6, 7.05],
    [65.0, 10.3],
  ];
  // The lower rail turns corners in both directions, so it stands upright on the platform edge.
  railing(out, lower, (x) => (x > 56 ? 3.62 : LOW), 0, detail, spacing, false);
  // Timber parapet with a light rail where the deck widens toward the north-east path.
  const flare = [
    [53.2, -1.6],
    [56.4, -1.1],
    [59.2, -2.0],
    [63.7, -7.0],
  ];
  const parapet = inset(flare, 0.07);
  beamPath(
    out,
    'wood',
    parapet.map(([x, z]) => [x, Math.max(3.62, y(x)) + 0.2, z]),
    0.12,
    0.66,
    cladding,
  );
  const top = (x) => Math.max(3.62, y(x)) + 1.08;
  beamPath(
    out,
    'steel',
    parapet.map(([x, z]) => [x, top(x), z]),
    0.1,
    0.05,
    rail,
  );
  for (const [x, z] of posts(parapet, 2.1, 1))
    beam(out, 'steel', [x, top(x) - 0.6, z], [x, top(x), z], 0.05, 0.05, rail);
}

function piers(out, detail) {
  for (const [k, [x0, z0, x1, z1]] of PIERS.entries()) {
    const F = facade([x0, z0], [x1 - x0, z1 - z0]);
    const l = Math.hypot(x1 - x0, z1 - z0);
    const ring = (w, nose) =>
      [
        [nose, 0],
        [1.3, w],
        [l - 1.3, w],
        [l - nose, 0],
        [l - 1.3, -w],
        [1.3, -w],
      ].map(([u, d]) => {
        const p = F.P(u, 0, d);
        return [p[0], p[2]];
      });
    if (detail) {
      extrude(out, 'masonry', ring(1.2, 0), -2, 0.8, graniteLow);
      extrude(out, 'masonry', ring(1.17, 0.04), 0.8, 1.25, graniteTop);
      extrude(out, 'concrete', ring(1.25, -0.08), 1.25, 1.5, cap, { bottom: true });
    } else extrude(out, 'masonry', ring(1.2, 0), -2, 1.5, graniteTop, { topColor: cap });
    const along = (z) => ((z - z0) / (z1 - z0)) * l;
    const support = YOKES.find(([pier]) => pier === k);
    if (support) yokeOn(out, F, along(support[1]), support, detail);
    else {
      // Low blocks below the platform frame.
      const from = Math.max(along(north(x0 + (x1 - x0) * 0.4) + 2), 2);
      const to = along(k === 4 ? 1.6 : k === 3 ? 3.4 : 7.2);
      for (let i = 0; i < 4; i++) {
        const u = from + ((to - from) * i) / 3;
        fbox(out, 'concrete', F, u - 0.6, u + 0.6, 1.45, UNDER + 0.02, -0.5, 0.5, cap);
      }
    }
  }
}

/** A U-shaped steel yoke on a raised concrete crown of the pier. */
function yokeOn(out, F, u, [, , wide, narrow], detail) {
  const crown = 2.1;
  const slab = [
    [u - 8, 1.48],
    [u - 3.4, crown],
    [u + 2.6, crown],
    [u + 7.2, 1.48],
  ];
  const w = 0.95;
  for (let i = 0; i < 3; i++) {
    const [[a, ha], [b, hb]] = [slab[i], slab[i + 1]];
    quad4(out, 'concrete', F.P(a, ha, w), F.P(b, hb, w), F.P(b, hb, -w), F.P(a, ha, -w), cap);
    for (const s of [w, -w]) {
      const [p, q] = [F.P(a, 1.48, s), F.P(b, 1.48, s)];
      if (i === 0) tri(out, 'concrete', p, q, F.P(b, hb, s), cap);
      else if (i === 2) tri(out, 'concrete', p, q, F.P(a, ha, s), cap);
      else quad4(out, 'concrete', p, q, F.P(b, hb, s), F.P(a, ha, s), cap);
    }
  }
  const x = F.P(u, 0)[0];
  const head = y(x) - HULL + 0.06;
  const rise = head - crown;
  const t = 0.24;
  // Outer and inner outline of one arm, from the foot up.
  const rows = detail
    ? [
        [0, narrow, 0],
        [0.36, narrow + (wide - narrow) * 0.33, 0],
        [0.37, narrow + (wide - narrow) * 0.34, 0.24],
        [0.55, narrow + (wide - narrow) * 0.53, narrow * 0.5],
        [1, wide, wide - 0.72],
      ]
    : [
        [0, narrow, 0],
        [1, wide, wide - 0.8],
      ];
  for (const s of [1, -1])
    for (let i = 0; i + 1 < rows.length; i++) {
      const [[ha, oa, ia], [hb, ob, ib]] = [rows[i], rows[i + 1]];
      const q = (h, off, d) => F.P(u + s * off, crown - 0.02 + (rise + 0.02) * h, d);
      for (const d of [t, -t])
        quad4(out, 'steel', q(ha, ia, d), q(ha, oa, d), q(hb, ob, d), q(hb, ib, d), yoke);
      quad4(out, 'steel', q(ha, oa, t), q(ha, oa, -t), q(hb, ob, -t), q(hb, ob, t), yoke);
      if (ib > 0)
        quad4(out, 'steel', q(ha, ia, -t), q(ha, ia, t), q(hb, ib, t), q(hb, ib, -t), yoke);
    }
}

function build(out, { step, detail, spacing }) {
  hull(out, step, detail);
  platform(out, step, detail);
  banks(out);
  piers(out, detail);
  if (detail === 2) benches(out);
  if (spacing) rails(out, detail, spacing);
}

const make = (options, maxTriangles) => outward((out) => build(out, options), { maxTriangles });
export const buildSkyline = make({ step: 14, detail: 0, spacing: 0 }, 1000);
export const buildDistrict = make({ step: 8, detail: 0, spacing: 6 }, 4000);
export const buildStreet = make({ step: 4, detail: 1, spacing: 2.8 }, 16000);
export const buildCloseup = make({ step: 3, detail: 2, spacing: 0.7 }, 64000);
