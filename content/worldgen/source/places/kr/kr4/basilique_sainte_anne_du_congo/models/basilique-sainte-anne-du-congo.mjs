/**
 * Basilique Sainte-Anne-du-Congo, Brazzaville, in meters: +Z is the north-east front on the
 * forecourt, +X its left-hand side seen from the forecourt, +Y up from the forecourt paving. The
 * plan is the mapped outline (OpenStreetMap way 50491968) with both halves averaged; heights are
 * scaled from open photographs (reference-rights/open-review.md).
 */
import {
  abox,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9, metallic: 0 },
  stone: { slot: 'wall', graph: 'stone_drywall', roughness: 0.9, metallic: 0 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.88, metallic: 0 },
  roof: { slot: 'roof', graph: 'tile_glazed', roughness: 0.74, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.7, metallic: 0.1 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.6, metallic: 0 },
};

const STONE = rgb('9a857b');
const STONE_DARK = rgb('86736b');
const BRICK = rgb('a98a76');
const PORTAL = rgb('b4634a');
const PORTAL_DARK = rgb('9a5140');
const PLASTER = rgb('d9d3c6');
const PAVING = rgb('a59c92');
const TILE = rgb('2f9c8a');
const TILE_DEEP = rgb('2a9080');
const SPIRE = rgb('27857b');
const SPIRE_DEEP = rgb('217870');
const RIDGE = rgb('7fb3a6');
const COPING = rgb('5c7f86');
const EAVE = rgb('6d7376');
const HOOD = rgb('565155');
const LOUVRE = rgb('8d9498');
const GLASS = rgb('2c2f33');
const DOOR = rgb('8a6647');

const FOOT = -4;
const FLOOR = 1;
const WALL = 10.3;
const FRONT = 38;
const VALLEY = 8.6;
const PEAK = 10.8;
const RIDGE_Y = 22.6;

/** Half width of the front gable by height: straight foot, then a slightly bowed slope. */
const GABLE = [
  [FLOOR, 10.5],
  [5.3, 10.4],
  [11, 7.6],
  [15, 5.1],
  [19.2, 2.45],
  [23, 0],
];
const at = (table, y) => {
  for (let i = 1; i < table.length; i++) {
    const [y0, v0] = table[i - 1];
    const [y1, v1] = table[i];
    if (y <= y1) return v0 + ((v1 - v0) * Math.max(0, y - y0)) / (y1 - y0);
  }
  return table.at(-1)[1];
};
/** Outline of the pointed arches, as shares of their height and half width. */
const OGIVE = [
  [0, 1],
  [0.26, 0.98],
  [0.42, 0.88],
  [0.56, 0.74],
  [0.72, 0.52],
  [0.87, 0.26],
  [1, 0],
];

/**
 * A wall in frame F around u = mid with a pointed opening. `outer(y)` is the half width of the
 * wall, `breaks` its corner heights, `orders` the stepped jambs: [half share, height share, depth].
 */
function archedWall(
  out,
  F,
  mid,
  { outer, breaks, top, half, height, orders, colors, detail, fill },
) {
  const shares = detail > 1 ? OGIVE.map(([v]) => v) : [0, 0.42, 0.72, 1];
  const levels = [
    ...shares.map((v) => FLOOR + v * height),
    ...breaks.filter((y) => y > FLOOR && y < FLOOR + height),
  ].toSorted((a, b) => a - b);
  const ring = levels.map((y) => [half * at(OGIVE, (y - FLOOR) / height), y]);
  const face = (slot, u0, u1, v0, v1, y0, y1, z0, z1, d, color) => {
    // u0..u1 at height y0 (z0 for its outer end), v0..v1 at height y1
    const low = [F.P(u0, y0, d), F.P(u1, z0, d)];
    if (v1 - v0 < 1e-6 && Math.abs(z1 - y1) < 1e-6) tri(out, slot, ...low, F.P(v1, z1, d), color);
    else quad4(out, slot, ...low, F.P(v1, z1, d), F.P(v0, y1, d), color);
  };
  for (let i = 0; i + 1 < ring.length; i++) {
    const [[a, y0], [b, y1]] = [ring[i], ring[i + 1]];
    const [p, q] = [outer(y0), outer(y1)];
    face('stone', mid + a, mid + p, mid + b, mid + q, y0, y1, y0, y1, 0, STONE);
    face('stone', mid - p, mid - a, mid - q, mid - b, y0, y1, y0, y1, 0, STONE);
  }
  const above = [FLOOR + height, ...breaks.filter((y) => y > FLOOR + height), top];
  for (let i = 0; i + 1 < above.length; i++) {
    const [p, q] = [outer(above[i]), outer(above[i + 1])];
    face(
      'stone',
      mid - p,
      mid + p,
      mid - q,
      mid + q,
      above[i],
      above[i + 1],
      above[i],
      above[i + 1],
      0,
      STONE,
    );
  }
  // Stepped jambs.
  let before = { ring, d: 0 };
  for (const [k, [share, tall, depth]] of orders.entries()) {
    const next = ring.map(([a, y]) => [a * share, FLOOR + (y - FLOOR) * tall]);
    const [slot, color, reveal] = colors[k];
    for (let i = 0; i + 1 < ring.length; i++) {
      const [[a, y0], [b, y1]] = [before.ring[i], before.ring[i + 1]];
      const [[c, w0], [e, w1]] = [next[i], next[i + 1]];
      const d = before.d;
      quad4(
        out,
        slot,
        F.P(mid + a, y0, d),
        F.P(mid + b, y1, d),
        F.P(mid + b, y1, depth),
        F.P(mid + a, y0, depth),
        reveal,
      );
      quad4(
        out,
        slot,
        F.P(mid - a, y0, depth),
        F.P(mid - b, y1, depth),
        F.P(mid - b, y1, d),
        F.P(mid - a, y0, d),
        reveal,
      );
      face(slot, mid + c, mid + a, mid + e, mid + b, w0, w1, y0, y1, depth, color);
      quad4(
        out,
        slot,
        F.P(mid - a, y0, depth),
        F.P(mid - c, w0, depth),
        F.P(mid - e, w1, depth),
        F.P(mid - b, y1, depth),
        color,
      );
    }
    before = { ring: next, d: depth };
  }
  for (let i = 0; i + 1 < ring.length; i++) {
    const [[a, y0], [b, y1]] = [before.ring[i], before.ring[i + 1]];
    const [slot, color] = fill((y0 + y1) / 2);
    face(slot, mid - a, mid + a, mid - b, mid + b, y0, y1, y0, y1, before.d, color);
  }
}

/** One stone gable of the side walls and lobes, with its little cross roof. */
function gable(
  out,
  a,
  b,
  inner,
  detail,
  { peak = PEAK, valley = VALLEY, half = 1.55, height = 6.6, door = false } = {},
) {
  const F = wallFace(a, b);
  const mid = F.length / 2;
  const outer = (y) => (y <= valley ? mid : (mid * (peak - y)) / (peak - valley));
  quad4(
    out,
    'stone',
    F.P(0, FOOT),
    F.P(F.length, FOOT),
    F.P(F.length, FLOOR),
    F.P(0, FLOOR),
    STONE_DARK,
  );
  const inside = [inner[0], inner[2] ?? peak - 0.4, inner[1]];
  if (!detail) {
    fan(
      out,
      'stone',
      [F.P(0, FLOOR), F.P(F.length, FLOOR), F.P(F.length, valley), F.P(mid, peak), F.P(0, valley)],
      STONE,
    );
    tri(
      out,
      'glazing',
      F.P(mid - half, FLOOR, 0.06),
      F.P(mid + half, FLOOR, 0.06),
      F.P(mid, FLOOR + height, 0.06),
      GLASS,
    );
    tri(out, 'roof', F.P(0, valley), F.P(mid, peak), inside, TILE);
    tri(out, 'roof', F.P(mid, peak), F.P(F.length, valley), inside, TILE);
    return;
  }
  archedWall(out, F, mid, {
    outer,
    breaks: [valley],
    top: peak,
    half,
    height,
    detail,
    orders:
      detail > 1
        ? [
            [0.8, 0.88, -0.12],
            [0.62, 0.74, -0.75],
          ]
        : [[0.66, 0.78, -0.5]],
    colors: [
      ['brick', BRICK, BRICK],
      ['stone', PLASTER, PLASTER],
    ],
    fill: (y) => (door && y < 5 ? ['trim', DOOR] : ['glazing', GLASS]),
  });
  // The wall top stands proud of the roof behind it.
  const t = -0.6;
  const low = 0.4;
  const [l, m, r] = [F.P(0, valley), F.P(mid, peak), F.P(F.length, valley)];
  const [lb, mb, rb] = [F.P(0, valley, t), F.P(mid, peak, t), F.P(F.length, valley, t)];
  quad4(out, 'stone', l, m, mb, lb, STONE_DARK);
  quad4(out, 'stone', m, r, rb, mb, STONE_DARK);
  const drop = (p) => [p[0], p[1] - low, p[2]];
  quad4(out, 'stone', lb, mb, drop(mb), drop(lb), STONE_DARK);
  quad4(out, 'stone', mb, rb, drop(rb), drop(mb), STONE_DARK);
  tri(out, 'roof', drop(lb), drop(mb), inside, TILE);
  tri(out, 'roof', drop(mb), drop(rb), inside, TILE_DEEP);
}

/** A sloping buttress with a tiled back at footprint point p, standing out along n. */
function buttress(
  out,
  p,
  n,
  detail,
  { out: reach = 1.5, high = 5.4, low = 2.9, wide = 0.45 } = {},
) {
  const side = [-n[1], n[0]];
  const q = (s, d, y) => [p[0] + side[0] * s + n[0] * d, y, p[1] + side[1] * s + n[1] * d];
  const w = wide;
  quad4(
    out,
    'stone',
    q(w, reach, FOOT),
    q(-w, reach, FOOT),
    q(-w, reach, low),
    q(w, reach, low),
    STONE,
  );
  quad4(
    out,
    'stone',
    q(-w, reach, FOOT),
    q(-w, -0.2, FOOT),
    q(-w, -0.2, high),
    q(-w, reach, low),
    STONE_DARK,
  );
  quad4(
    out,
    'stone',
    q(w, -0.2, FOOT),
    q(w, reach, FOOT),
    q(w, reach, low),
    q(w, -0.2, high),
    STONE_DARK,
  );
  const e = detail > 1 ? 0.12 : 0;
  quad4(
    out,
    'roof',
    q(w + e, reach + e, low + 0.05),
    q(-w - e, reach + e, low + 0.05),
    q(-w - e, -0.2, high + 0.1),
    q(w + e, -0.2, high + 0.1),
    TILE,
  );
}

/** Half profile of the main roof, ridge to wall. */
const ROOF = [
  [0, RIDGE_Y],
  [2.45, 18.8],
  [5.1, 14.6],
  [7.6, 10.6],
  [8.9, 8.3],
  [WALL, 7.9],
];
const NAVE_END = -7.1;
const BAYS = 7;

function nave(out, detail) {
  const back = -31;
  for (const s of [-1, 1])
    for (let i = 0; i + 1 < ROOF.length; i++) {
      const [[x0, y0], [x1, y1]] = [ROOF[i], ROOF[i + 1]];
      const end = i > 2 ? NAVE_END - 5 : back;
      const p = [
        [s * x0, y0, FRONT - 0.9],
        [s * x1, y1, FRONT - 0.9],
        [s * x1, y1, end],
        [s * x0, y0, end],
      ];
      quad4(out, 'roof', ...(s > 0 ? p : p.toReversed()), i % 2 ? TILE_DEEP : TILE);
    }
  if (detail) abox(out, 'trim', [-0.28, RIDGE_Y - 0.25, -33], [0.28, RIDGE_Y + 0.12, 28], RIDGE);
  const bay = (FRONT - 1 - NAVE_END) / BAYS;
  for (let i = 0; i < BAYS; i++) {
    const z0 = NAVE_END + bay * i;
    const z1 = z0 + bay;
    const mid = (z0 + z1) / 2;
    gable(out, [WALL, z1], [WALL, z0], [7.7, mid], detail);
    gable(out, [-WALL, z0], [-WALL, z1], [-7.7, mid], detail);
    if (detail)
      for (const s of [-1, 1])
        buttress(out, [s * WALL, z1 - (i === BAYS - 1 ? 0.4 : 0)], [s, 0], detail);
  }
}

/** Corners of one half of the chevet, from the nave round the side lobe to the apse. */
const LOBE = [
  [WALL, NAVE_END],
  [18.4, -8.8],
  [23, -15.1],
  [23.4, -24],
  [16.6, -29],
  [9.6, -30.2],
];
const APSE = [
  [9.6, -30.2],
  [9.9, -36.4],
  [4.2, -43.2],
];
const LOBE_TOP = [
  [0.8, -18.4],
  [6, -18.4],
  [11, -18.4],
  [11.3, -19.4],
  [5, -19.4],
  [0.8, -19.4],
];
const APSE_TOP = [
  [0, -27],
  [0, -32],
  [0, -33.2],
];
const LOBE_Y = 20.6;

/** A slightly warped roof panel lit as one plane, so that its two halves do not flash apart. */
function panel(out, p, q, v, u, tone) {
  const cross = (a, b, c) => {
    const [m, n] = [b.map((w, i) => w - a[i]), c.map((w, i) => w - a[i])];
    return [m[1] * n[2] - m[2] * n[1], m[2] * n[0] - m[0] * n[2], m[0] * n[1] - m[1] * n[0]];
  };
  const [one, two] = [cross(p, q, v), cross(p, v, u)];
  const sum = one.map((w, i) => w + two[i]);
  const normal = sum.map((w) => w / Math.hypot(...sum));
  const uv = [
    [0, 0],
    [1, 0],
    [1, 1],
  ];
  out.addTriangle('roof', 'palette:#ffffff', [p, q, v], normal, uv, tone);
  if (Math.hypot(...two) > 1e-3)
    out.addTriangle('roof', 'palette:#ffffff', [p, v, u], normal, uv, tone);
}

/** Roof facet over the wall from a to b, rising to the ridge points c (above b) and d (above a). */
function facet(out, a, b, c, d, y, detail, tone, { na, nb, ...options }) {
  const bulge = 1.5;
  const low = VALLEY - 0.4;
  // Neighbors share a hip that bows out along the mean of both wall normals.
  const hip = (from, to, m, t) => [
    from[0] + (to[0] - from[0]) * t + m[0] * bulge * 4 * t * (1 - t),
    low + (y - low) * t,
    from[1] + (to[1] - from[1]) * t + m[1] * bulge * 4 * t * (1 - t),
  ];
  const first = (11 - low) / (y - low);
  const steps = detail > 1 ? 4 : detail ? 3 : 2;
  const row = (t) => [hip(a, d, na, t), hip(b, c, nb, t)];
  const [a0, b0] = row(0);
  const [a1, b1] = row(first);
  // The little roof behind the wall gable meets this row in its middle.
  const middle = a1.map((v, i) => (v + b1[i]) / 2);
  tri(out, 'roof', a0, middle, a1, tone);
  tri(out, 'roof', b0, b1, middle, tone);
  for (let i = 0; i < steps; i++) {
    const [p, q] = row(first + ((1 - first) * i) / steps);
    const [u, v] = row(first + ((1 - first) * (i + 1)) / steps);
    panel(out, p, q, v, u, tone);
  }
  gable(out, a, b, [middle[0], middle[2], middle[1]], detail, options);
}

function chevet(out, detail) {
  const normal = (a, b) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
  };
  const run = (points, tops, y, options, ends) => {
    const normals = points.slice(1).map((b, i) => normal(points[i], b));
    const hips = points.map((_, i) => {
      const m = [
        normals[i - 1] ?? ends?.[0] ?? normals[i],
        normals[i] ?? ends?.[1] ?? normals[i - 1],
      ];
      const v = [m[0][0] + m[1][0], m[0][1] + m[1][1]];
      const len = Math.hypot(...v);
      return v.map((w) => w / len);
    });
    for (let i = 0; i + 1 < points.length; i++) {
      facet(
        out,
        points[i],
        points[i + 1],
        tops[i + 1],
        tops[i],
        y,
        detail,
        i % 2 ? TILE_DEEP : TILE,
        {
          na: hips[i],
          nb: hips[i + 1],
          ...options(i),
        },
      );
      if (detail && i > 0) buttress(out, points[i], hips[i], detail, { out: 1.2, wide: 0.55 });
    }
  };
  const mirror = (points) => points.map(([x, z]) => [-x, z]);
  // The ring runs counterclockwise seen from above: back along +X, round the apse, forward along -X.
  const lobe = (i) =>
    i === 1
      ? { peak: 12.4, half: 2.3, height: 8.3, door: true }
      : { peak: 11.6, half: 1.9, height: 7.4 };
  run(LOBE, LOBE_TOP, LOBE_Y, lobe);
  run(mirror(LOBE).toReversed(), mirror(LOBE_TOP).toReversed(), LOBE_Y, (i) => lobe(4 - i));
  const around = [...APSE, ...mirror(APSE).toReversed()];
  run(around, [...APSE_TOP, ...mirror(APSE_TOP).toReversed()], RIDGE_Y - 0.1, () => ({
    peak: 11,
    half: 1.6,
    height: 7,
  }));
  // The valley between each side lobe and the apse.
  for (const s of [-1, 1]) {
    const [u, v] = s > 0 ? [5.5, 9.3] : [-9.3, -5.5];
    abox(out, 'roof', [u, 6, -31.6], [v, 8.7, -28.6], TILE_DEEP, { bottom: false });
  }
  // Flat tops where the lobe facets meet.
  for (const s of [-1, 1]) {
    const ring = [0, 5, 3, 2].map((k) => [s * LOBE_TOP[k][0], LOBE_Y, LOBE_TOP[k][1]]);
    quad4(out, 'roof', ...(s > 0 ? ring.toReversed() : ring), RIDGE);
  }
}

function front(out, detail) {
  // The stone piers that end the side walls beside the front.
  if (detail)
    for (const s of [-1, 1]) {
      const span = (x0, x1) => (s > 0 ? [x0, x1] : [-x1, -x0]);
      const [p, q] = span(9.4, 10.75);
      abox(out, 'stone', [p, FOOT, 35.9], [q, 10.3, 37.2], STONE, { bottom: false });
      const [u, v] = span(7, 9.4);
      abox(out, 'roof', [u, 7.5, 35.9], [v, 9.8, 37.05], TILE_DEEP, { bottom: false });
    }
  const F = wallFace([-11, FRONT], [11, FRONT]);
  const outer = (y) => at(GABLE, y);
  const breaks = GABLE.slice(1, -1).map(([y]) => y);
  const edge = GABLE.map(([y, x]) => [x, y]);
  quad4(
    out,
    'stone',
    F.P(0.5, FOOT),
    F.P(21.5, FOOT),
    F.P(21.5, FLOOR),
    F.P(0.5, FLOOR),
    STONE_DARK,
  );
  if (detail)
    archedWall(out, F, 11, {
      outer,
      breaks,
      top: 23,
      half: 2.6,
      height: 12.3,
      detail,
      orders:
        detail > 1
          ? [
              [0.86, 0.93, -0.3],
              [0.71, 0.84, -0.6],
              [0.56, 0.75, -1],
            ]
          : [[0.6, 0.76, -0.8]],
      colors: [
        ['brick', PORTAL, PORTAL_DARK],
        ['brick', PORTAL, PORTAL_DARK],
        ['brick', PORTAL, PORTAL_DARK],
      ],
      fill: (y) => (y < 4.4 ? ['trim', DOOR] : ['glazing', GLASS]),
    });
  else {
    const ring = [
      ...edge.map(([x, y]) => F.P(11 + x, y)),
      ...edge
        .slice(0, -1)
        .toReversed()
        .map(([x, y]) => F.P(11 - x, y)),
    ];
    fan(out, 'stone', ring, STONE);
    fan(
      out,
      'brick',
      [
        F.P(8.4, FLOOR, 0.08),
        F.P(13.6, FLOOR, 0.08),
        F.P(13, 7.5, 0.08),
        F.P(11, 13.3, 0.08),
        F.P(9, 7.5, 0.08),
      ],
      PORTAL,
    );
    fan(
      out,
      'glazing',
      [
        F.P(9.5, FLOOR, 0.16),
        F.P(12.5, FLOOR, 0.16),
        F.P(12, 6.5, 0.16),
        F.P(11, 10.2, 0.16),
        F.P(10, 6.5, 0.16),
      ],
      GLASS,
    );
  }
  // Back of the gable and its metal coping.
  for (let i = 0; i + 1 < edge.length; i++) {
    const [[x0, y0], [x1, y1]] = [edge[i], edge[i + 1]];
    for (const s of [-1, 1]) {
      const p = (x, y, d) => F.P(11 + s * x, y, d);
      const strip = [p(x0, y0, 0.05), p(x0, y0, -1), p(x1, y1, -1), p(x1, y1, 0.05)];
      quad4(out, i ? 'trim' : 'stone', ...(s > 0 ? strip : strip.toReversed()), i ? COPING : STONE);
      const rear = [
        p(x0, y0, -1),
        p(x0 > 2 ? x0 - 2 : 0, y0, -1),
        p(x1 > 2 ? x1 - 2 : 0, y1, -1),
        p(x1, y1, -1),
      ];
      if (detail && i) {
        const flat = x1 > 0 ? rear : rear.slice(0, 3);
        fan(out, 'stone', s > 0 ? flat : flat.toReversed(), STONE_DARK);
      }
      if (detail > 1 && i) {
        // A narrow metal edge on the face, as wide as the coping looks from below.
        const inner = [
          p(x0 - 0.34, y0, 0.05),
          p(x0, y0, 0.05),
          p(x1, y1, 0.05),
          p(Math.max(0, x1 - 0.34), y1 - (x1 ? 0 : 0.5), 0.05),
        ];
        quad4(out, 'trim', ...(s > 0 ? inner : inner.toReversed()), COPING);
      }
    }
  }
}

/** The square tower behind the front gable, its hooded bell openings and the tiled spire. */
function tower(out, detail) {
  const z = 33;
  const r = 3.45;
  abox(out, 'stone', [-r, 8, z - r], [r, 24.2, z + r], STONE, { bottom: false });
  abox(out, 'trim', [-4.15, 24.2, z - 4.15], [4.15, 24.45, z + 4.15], EAVE);
  const base = 2.75;
  const tip = [0, 51, z];
  const turn = (k, x, y, d) => {
    const [a, b] = [
      [x, d],
      [d, -x],
      [-x, -d],
      [-d, x],
    ][k];
    return [a, y, z + b];
  };
  for (let k = 0; k < 4; k++) {
    // Sloping metal roof of the eave.
    quad4(
      out,
      'trim',
      turn(k, -4.15, 24.45, 4.15),
      turn(k, 4.15, 24.45, 4.15),
      turn(k, base, 25.2, base),
      turn(k, -base, 25.2, base),
      EAVE,
    );
    const shares = detail > 1 ? [0, 0.42, 0.72, 0.87, 1] : detail ? [0, 0.56, 1] : [0, 1];
    const arch = shares.map((v) => [1.55 * at(OGIVE, v), 25.2 + 7.8 * v]);
    for (const s of [-1, 1]) {
      const path = [[base, 25.2], ...arch];
      for (let i = 0; i + 1 < path.length; i++) {
        const [a, b] = [path[i], path[i + 1]].map(([x, y]) => turn(k, s * x, y, base));
        tri(out, 'roof', ...(s > 0 ? [a, tip, b] : [a, b, tip]), s > 0 ? SPIRE : SPIRE_DEEP);
      }
      if (detail)
        for (let i = 0; i + 1 < arch.length; i++) {
          const [[x0, y0], [x1, y1]] = [arch[i], arch[i + 1]];
          const q = [
            turn(k, s * x0, y0, base),
            turn(k, s * x1, y1, base),
            turn(k, s * x1, y1, 1.75),
            turn(k, s * x0, y0, 1.75),
          ];
          quad4(out, 'trim', ...(s > 0 ? q : q.toReversed()), HOOD);
          if (detail > 1) {
            // The dark hood frame stands a little out of the tiles.
            const g = (x) => x + 0.24;
            const f = [
              turn(k, s * x0, y0, base + 0.16),
              turn(k, s * g(x0), y0, base + 0.16),
              turn(k, s * g(x1), y1 + 0.3, base + 0.16),
              turn(k, s * x1, y1, base + 0.16),
            ];
            quad4(out, 'trim', ...(s > 0 ? f : f.toReversed()), HOOD);
            const o = [
              turn(k, s * g(x0), y0, base + 0.16),
              turn(k, s * g(x0), y0, 1.9),
              turn(k, s * g(x1), y1 + 0.3, 1.2),
              turn(k, s * g(x1), y1 + 0.3, base + 0.16),
            ];
            quad4(out, 'trim', ...(s > 0 ? o : o.toReversed()), HOOD);
          }
        }
    }
    const d = detail ? 1.75 : base + 0.05;
    const right = arch.map(([x, y]) => turn(k, x, y, d));
    const left = arch
      .slice(0, -1)
      .toReversed()
      .map(([x, y]) => turn(k, -x, y, d));
    fan(out, 'trim', [...right, ...left], HOOD);
    if (detail)
      tri(
        out,
        'trim',
        turn(k, -0.85, 25.5, d + 0.1),
        turn(k, 0.85, 25.5, d + 0.1),
        turn(k, 0, 29.6, d + 0.1),
        LOUVRE,
      );
    if (detail > 1)
      for (let i = 0; i < 6; i++) {
        const y = 25.7 + i * 0.55;
        const w = 0.8 * (1 - (y - 25.5) / 4.3);
        quad4(
          out,
          'trim',
          turn(k, -w, y, d + 0.12),
          turn(k, w, y, d + 0.12),
          turn(k, w, y + 0.2, d + 0.12),
          turn(k, -w, y + 0.2, d + 0.12),
          HOOD,
        );
      }
  }
  abox(out, 'trim', [-0.07, 50.4, z - 0.07], [0.07, 53.2, z + 0.07], HOOD);
  if (detail) abox(out, 'trim', [-0.75, 52.1, z - 0.06], [0.75, 52.28, z + 0.06], HOOD);
}

function steps(out, detail) {
  const F = wallFace([-13.2, FRONT], [13.2, FRONT]);
  const count = detail > 1 ? 7 : detail ? 3 : 1;
  for (let i = 0; i < count; i++) {
    const high = FLOOR - (FLOOR * i) / count;
    fbox(out, 'base', F, 0, 26.4, FOOT, high, 0, 3 + (2.4 * i) / Math.max(1, count - 1), PAVING);
  }
}

function shape(out, detail) {
  nave(out, detail);
  chevet(out, detail);
  front(out, detail);
  tower(out, detail);
  steps(out, detail);
}
export const buildSkyline = (out) => shape(out, 0);
export const buildDistrict = (out) => shape(out, 1);
export const buildMaster = (out) => shape(out, 2);
