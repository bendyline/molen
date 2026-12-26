/** Tour de l'Afrique, Bamako: a fluted baobab foot, two bright rings round a relief of joined limbs, four pairs of arms and a pierced jar under an outline of Africa. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  sand: { graph: 'concrete_plain', slot: 'wall', roughness: 0.91, metallic: 0 },
  foundation: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  paint: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.74, metallic: 0 },
  pane: { localRef: 'palette:#fffffe', slot: 'window', roughness: 0.4, metallic: 0 },
};
const RIDGE = rgb('cfb891'),
  SIDE = rgb('b9a27d'),
  FLUTE = rgb('9e8968');
const CREAM = rgb('efe7d2'),
  YELLOW = rgb('d9ae2e'),
  PEBBLE = rgb('75777a'),
  SHAFT = rgb('6f7f8c');
const GREEN = rgb('6d9c78'),
  WHITE = rgb('ddd1c4'),
  BROWN = rgb('93442f'),
  HAND = rgb('e2c9b2');
const RUST = rgb('b26c45'),
  PEACH = rgb('dcb08b'),
  DISH = rgb('8c4232'),
  BOX = rgb('ddd0ae');
const DARK = rgb('262a2d'),
  SPOT = rgb('1c1c1e'),
  LATTICE = rgb('57302a');
/** Gateways: bearing from +Z toward +X, two in red-brown earth and two in yellow. */
const GATES = [
  [40, rgb('a37b69')],
  [130, rgb('d2a34a')],
  [220, rgb('d2a34a')],
  [310, rgb('a37b69')],
];
const TAU = 2 * Math.PI,
  DEG = Math.PI / 180;

const at = (r, y, a) => [r * Math.sin(a), y, r * Math.cos(a)];
/** A flat face turned toward `want`, whichever way its corners were listed. */
function face(out, slot, points, want, color) {
  const n = normalFor(...points.slice(0, 3));
  const turned = n[0] * want[0] + n[1] * want[1] + n[2] * want[2] < 0;
  const p = turned ? [...points].reverse() : points;
  if (p.length === 4) quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
  else
    out.addConvexPolygon(
      slot,
      'palette:#ffffff',
      p,
      normalFor(...p.slice(0, 3)),
      (q) => [q[0], q[2]],
      color,
    );
}
const mix = (a, b, t) => a + (b - a) * t;
/** Read a [height, radius] profile. */
function radiusAt(profile, y) {
  for (let i = 1; i < profile.length; i++)
    if (y <= profile[i][0] || i === profile.length - 1) {
      const [y0, r0] = profile[i - 1],
        [y1, r1] = profile[i];
      return mix(r0, r1, Math.min(1, Math.max(0, (y - y0) / (y1 - y0))));
    }
}
/** Round body: [y, radius, color of the zone that starts here]. */
function lathe(out, slot, rows, sides) {
  for (let i = 1; i < rows.length; i++) {
    const [y0, r0, color] = rows[i - 1],
      [y1, r1] = rows[i];
    for (let j = 0; j < sides; j++) {
      const a = (j * TAU) / sides,
        b = ((j + 1) * TAU) / sides,
        m = (a + b) / 2,
        dy = y1 - y0,
        dr = r1 - r0;
      face(
        out,
        slot,
        [at(r0, y0, a), at(r0, y0, b), at(r1, y1, b), at(r1, y1, a)],
        [dy * Math.sin(m), -dr, dy * Math.cos(m)],
        color,
      );
    }
  }
}
const disc = (out, slot, r, y, sides, color) =>
  face(
    out,
    slot,
    Array.from({ length: sides }, (_, i) => at(r, y, (i * TAU) / sides)),
    [0, 1, 0],
    color,
  );

/** The foot, measured in the photograph: ridges reach out while the eight flutes with the windows stay back. */
const FOOT = [
  [0, 9.7],
  [2.5, 8.1],
  [5.1, 6.8],
  [8.8, 5.5],
  [12.1, 4.65],
  [15.45, 4.1],
];
const fluteAt = (y) => radiusAt(FOOT, y) - 1.25 * (1 - y / 15.45) ** 1.3 - 0.12;
function foot(out, tier) {
  const fold = [
    [
      [0, 0],
      [22.5, 1],
    ],
    [
      [-8, 0],
      [8, 0],
      [18, 1],
      [27, 1],
    ],
    [
      [-8, 0],
      [8, 0],
      [13.5, 0.4],
      [18, 1],
      [27, 1],
      [31.5, 0.4],
    ],
  ][tier];
  const ring = Array.from({ length: 8 }, (_, k) =>
    fold.map(([a, w]) => [(a + k * 45) * DEG, w]),
  ).flat();
  const levels = tier ? FOOT.map(([y]) => y) : [0, 5.1, 15.45];
  const p = (y, [a, w]) => at(mix(fluteAt(y), radiusAt(FOOT, y), w), y, a);
  for (let j = 0; j < ring.length; j++) {
    const a = ring[j],
      b = ring[(j + 1) % ring.length],
      m = at(1, 0, a[0] + ((b[0] - a[0] + TAU) % TAU || 0) / 2),
      color = tier === 0 ? SIDE : a[1] + b[1] === 0 ? FLUTE : a[1] + b[1] === 2 ? RIDGE : SIDE;
    for (let i = 1; i < levels.length; i++)
      face(
        out,
        'sand',
        [p(levels[i - 1], a), p(levels[i - 1], b), p(levels[i], b), p(levels[i], a)],
        [m[0], 0.2, m[2]],
        color,
      );
    const low = (q) => [p(0, q)[0], -1.8, p(0, q)[2]];
    face(out, 'foundation', [low(a), low(b), p(0, b), p(0, a)], m, FLUTE);
  }
  if (!tier) return;
  for (let k = 0; k < 8; k++)
    for (const y of [5.1, 8.8, 12.3]) {
      const a = k * 45 * DEG,
        [s, c] = [Math.sin(a), Math.cos(a)],
        q = (u, h) => {
          const r = fluteAt(h) * Math.cos(8 * DEG) + 0.06;
          return [r * s + u * c, h, r * c - u * s];
        };
      face(
        out,
        'pane',
        [q(-0.5, y - 0.65), q(0.5, y - 0.65), q(0.5, y + 0.65), q(-0.5, y + 0.65)],
        [s, 0.1, c],
        DARK,
      );
    }
  const a = 45 * DEG,
    [s, c] = [Math.sin(a), Math.cos(a)],
    r = fluteAt(0) * Math.cos(8 * DEG) + 0.16,
    d = (u, h, o = 0) => [(r + o) * s + u * c, h, (r + o) * c - u * s];
  face(
    out,
    'pane',
    [d(-0.95, 0), d(0.95, 0), d(0.95, 2.6, -1.0), d(-0.95, 2.6, -1.0)],
    [s, 0.1, c],
    DARK,
  );
}

/** A swelling ribbon laid on a round body: path of [degrees, height], half width, lift. */
function limb(out, slot, body, path, half, lift, color, cuts = 4, base = 0) {
  const pts = path.map(([deg, y]) => ({ a: deg * DEG, y, r: radiusAt(body, y) }));
  const rows = pts.map((p, i) => {
    const q = pts[Math.max(0, i - 1)],
      n = pts[Math.min(pts.length - 1, i + 1)];
    let tx = (n.a - q.a) * p.r,
      ty = n.y - q.y;
    const l = Math.hypot(tx, ty);
    tx /= l;
    ty /= l;
    const w = Array.isArray(half) ? half[i] : half;
    return Array.from({ length: cuts + 1 }, (_, k) => {
      const t = -Math.cos((Math.PI * k) / cuts),
        y = p.y - t * w * tx;
      return at(
        radiusAt(body, y) + base + lift * Math.sin((Math.PI * k) / cuts),
        y,
        p.a + (t * w * ty) / p.r,
      );
    });
  });
  const heart = (i, j) => {
    const y = (pts[i].y + pts[j].y) / 2;
    return at(radiusAt(body, y) + base - 0.35, y, (pts[i].a + pts[j].a) / 2);
  };
  for (let i = 1; i < rows.length; i++) {
    const c = heart(i - 1, i);
    for (let k = 0; k < cuts; k++) {
      const f = [rows[i - 1][k], rows[i - 1][k + 1], rows[i][k + 1], rows[i][k]],
        m = [0, 1, 2].map((e) => (f[0][e] + f[1][e] + f[2][e] + f[3][e]) / 4 - c[e]);
      face(out, slot, [f[0], f[1], f[2]], m, color);
      face(out, slot, [f[0], f[2], f[3]], m, color);
    }
  }
  if (cuts > 2)
    for (const [row, i, n] of [
      [rows[0], 0, 1],
      [rows.at(-1), pts.length - 1, pts.length - 2],
    ]) {
      const a = at(pts[i].r, pts[i].y, pts[i].a),
        b = at(pts[n].r, pts[n].y, pts[n].a);
      for (let k = 1; k < cuts; k++)
        face(
          out,
          slot,
          [row[0], row[k], row[k + 1]],
          [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
          color,
        );
    }
}

const DRUM = [
  [17.5, 3.55],
  [23.3, 3.4],
];
/** Limbs of the relief as the photograph shows them on one side; the far side repeats them. */
const RELIEF = [
  [
    GREEN,
    0.5,
    0.34,
    [
      [-7, 21.1],
      [-34, 20.6],
      [-60, 20.8],
      [-68, 21.8],
      [-44, 22.5],
      [-11, 22.75],
      [22, 22.75],
      [58, 22.4],
    ],
  ],
  [
    WHITE,
    0.44,
    0.46,
    [
      [-11, 21.8],
      [11, 22.1],
      [34, 21.9],
      [58, 21.1],
      [82, 19.9],
      [100, 19.2],
    ],
  ],
  [
    BROWN,
    0.42,
    0.56,
    [
      [-3, 19.1],
      [11, 20.5],
      [28, 21.7],
    ],
  ],
  [
    WHITE,
    0.52,
    0.42,
    [
      [-92, 18.4],
      [-50, 19.5],
      [-22, 19.8],
      [5, 19.2],
      [30, 19.3],
      [42, 18.7],
      [22, 18.15],
      [-11, 18.2],
      [-41, 18.1],
    ],
  ],
  [
    GREEN,
    0.4,
    0.3,
    [
      [31, 20.9],
      [44, 19.7],
      [68, 18.5],
      [84, 18.2],
    ],
  ],
];
function relief(out, tier) {
  lathe(
    out,
    'paint',
    [
      [17.5, 3.55, PEBBLE],
      [23.3, 3.4],
    ],
    [12, 24, 32][tier],
  );
  for (const turn of [0, 180])
    for (const [color, half, lift, path] of tier ? RELIEF : [RELIEF[0], RELIEF[1], RELIEF[3]]) {
      const p =
        tier === 2
          ? path
          : path.filter((_, i) => i % (tier ? 2 : 4) === 0 || i === path.length - 1);
      limb(
        out,
        'paint',
        DRUM,
        p.map(([a, y]) => [a + turn, y]),
        half * 1.25,
        lift,
        color,
        tier === 2 ? 4 : 2,
        0.02,
      );
    }
}

function ringBand(out, y0, y1, r, tier) {
  const h = y1 - y0,
    e = 0.19 * h;
  lathe(
    out,
    'paint',
    tier
      ? [
          [y0, r - 0.45, YELLOW],
          [y0 + 0.03, r, YELLOW],
          [y0 + e, r + 0.06, YELLOW],
          [y0 + e + 0.04, r - 0.04, CREAM],
          [(y0 + y1) / 2, r + 0.03, CREAM],
          [y1 - e - 0.04, r - 0.04, CREAM],
          [y1 - e, r + 0.04, YELLOW],
          [y1 - 0.03, r - 0.02, YELLOW],
          [y1, r - 0.8, YELLOW],
        ]
      : [
          [y0, r, YELLOW],
          [y0 + e, r, CREAM],
          [y1 - e, r, YELLOW],
          [y1 - 0.02, r, YELLOW],
          [y1, r - 0.8, YELLOW],
        ],
    [12, 24, 32][tier],
  );
}

const CORE = [
  [25, 2.78],
  [32.6, 2.66],
];
const JAR = [
  [32.2, 2.75],
  [32.9, 3.6],
  [34.1, 4.18],
  [35.4, 4.37],
  [36.35, 4.27],
  [37.45, 3.88],
  [38.1, 3.3],
];
function crown(out, tier) {
  const sides = [12, 24, 32][tier];
  lathe(
    out,
    'paint',
    [
      [25, 2.78, SHAFT],
      [32.6, 2.66],
    ],
    sides,
  );
  lathe(
    out,
    'paint',
    JAR.map(([y, r]) => [y, r, y < 36.3 ? RUST : PEACH]),
    sides,
  );
  for (let k = 0; k < 4; k++) {
    const turn = k * 90;
    limb(
      out,
      'paint',
      CORE,
      [
        [turn - 12.5, 24.95],
        [turn - 11.5, 28.5],
        [turn - 9, 32.4],
      ],
      [0.72, 0.62, 0.55],
      0.52,
      BROWN,
      tier ? 4 : 2,
    );
    limb(
      out,
      'paint',
      CORE,
      [
        [turn + 12.5, 24.95],
        [turn + 11.5, 28.5],
        [turn + 9, 32.4],
      ],
      [0.64, 0.6, 0.6],
      0.56,
      WHITE,
      tier ? 4 : 2,
    );
    if (tier)
      limb(
        out,
        'paint',
        JAR,
        [
          [turn, 32.25],
          [turn, 33.1],
          [turn, 34.1],
        ],
        [0.82, 0.92, tier === 2 ? 0.78 : 0.95],
        0.36,
        HAND,
        4,
        0.02,
      );
    if (tier === 2)
      for (const [a0, y0, a1, y1] of [
        [-8, 33.9, -13.5, 35.3],
        [-3, 34, -5, 35.75],
        [2.4, 34, 2.8, 35.8],
        [7.4, 33.9, 9.8, 35.5],
        [10.5, 33.0, 17.5, 34.2],
      ])
        limb(
          out,
          'paint',
          JAR,
          [
            [turn + a0, y0],
            [turn + (a0 + a1) / 2, (y0 + y1) / 2],
            [turn + a1, y1],
          ],
          [0.22, 0.2, 0.13],
          0.24,
          HAND,
          3,
          0.03,
        );
    else
      limb(
        out,
        'paint',
        JAR,
        [
          [turn, tier ? 34.1 : 32.4],
          [turn, 35.6],
        ],
        [0.95, 0.7],
        tier ? 0.22 : 0.4,
        HAND,
        2,
        0.02,
      );
  }
  if (!tier) return;
  for (let k = 0; k < 4; k++)
    for (const y of [26.5, 30.2]) {
      const a = (k * 90 + 45) * DEG,
        [s, c] = [Math.sin(a), Math.cos(a)],
        q = (u, h) => [2.84 * s + u * c, h, 2.84 * c - u * s];
      face(
        out,
        'pane',
        [q(-0.5, y - 0.62), q(0.5, y - 0.62), q(0.5, y + 0.62), q(-0.5, y + 0.62)],
        [s, 0, c],
        DARK,
      );
    }
  const patch = (deg, y, ru, rv, lift, n, color, square) => {
    const p = Array.from({ length: n }, (_, i) => {
      const t = ((i + 0.5) * TAU) / n,
        [u, v] = square
          ? [Math.sign(Math.cos(t)) * ru, Math.sign(Math.sin(t)) * rv]
          : [Math.cos(t) * ru, Math.sin(t) * rv],
        r = radiusAt(JAR, y + v) + lift;
      return at(r, y + v, deg * DEG + u / r);
    });
    const m = at(1, 0, deg * DEG);
    if (!square) {
      const c = at(radiusAt(JAR, y) + lift + 0.01, y, deg * DEG);
      p.forEach((e, i) => face(out, 'pane', [c, e, p[(i + 1) % n]], m, color));
    } else face(out, 'pane', p, m, color);
  };
  for (let k = 0; k < 8; k++)
    for (const s of [-1, 1]) patch(k * 45 + s * 7.3, 36.88, 0.5, 0.42, 0.07, 4, DARK, true);
  for (let k = 0; k < 4; k++)
    for (const [deg, y, size] of [
      [25, 35.55, 0.4],
      [38, 34.75, 0.46],
      [50, 35.6, 0.4],
      [62, 34.7, 0.44],
      [32, 33.7, 0.36],
      [55, 33.65, 0.42],
      [70, 35.65, 0.34],
    ]) {
      if (tier < 2 && size < 0.4) continue;
      if (tier === 2) patch(k * 90 + deg, y, size * 1.18, size * 1.25, 0.05, 8, PEACH);
      patch(k * 90 + deg, y, size * 0.9, size, 0.1, tier === 2 ? 8 : 5, SPOT);
    }
}

/** Outline of Africa in degrees, Tangier first, then clockwise. */
const AFRICA = [
  [-6, 36],
  [10, 37],
  [20, 31],
  [32, 31],
  [38, 18],
  [43, 11.5],
  [51, 12],
  [46, 2],
  [40, -5],
  [40.5, -15],
  [35, -21],
  [31, -30],
  [19, -34.5],
  [14, -22],
  [13, -9],
  [9, -1],
  [8, 4.5],
  [-4, 5],
  [-10, 6],
  [-17, 14],
  [-17, 21],
  [-10, 30],
];
const flat = ([lon, lat]) => [(lon - 16) * 0.0575, 43.65 + (lat - 1.25) * 0.0634];
/** Four-sided bar in the plane of the outline. */
function bar(out, a, b, r, color) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    l = Math.hypot(dx, dy),
    n = [-dy / l, dx / l];
  const ends = [a, b].map(([x, y]) => [
    [x + n[0] * r, y + n[1] * r, 0],
    [x, y, r],
    [x - n[0] * r, y - n[1] * r, 0],
    [x, y, -r],
  ]);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4,
      m = [0, 1, 2].map((e) => (ends[0][i][e] + ends[0][j][e]) / 2 - [a[0], a[1], 0][e]);
    face(out, 'paint', [ends[0][i], ends[0][j], ends[1][j], ends[1][i]], m, color);
  }
}
function continent(out, tier) {
  const p = AFRICA.map(flat);
  const step = tier ? 1 : 2;
  for (let i = 0; i < p.length; i += step)
    bar(out, p[i], p[(i + step) % p.length], tier ? 0.1 : 0.16, YELLOW);
  if (!tier) return;
  const cut = (nx, ny, c) => {
    const hits = [];
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length],
        da = a[0] * nx + a[1] * ny - c,
        db = b[0] * nx + b[1] * ny - c;
      if (da < 0 !== db < 0)
        hits.push([mix(a[0], b[0], da / (da - db)), mix(a[1], b[1], da / (da - db))]);
    });
    hits.sort((a, b) => (a[0] - b[0]) * ny - (a[1] - b[1]) * nx);
    for (let i = 1; i < hits.length; i += 2)
      if (Math.hypot(hits[i][0] - hits[i - 1][0], hits[i][1] - hits[i - 1][1]) > 0.3)
        bar(out, hits[i - 1], hits[i], 0.045, LATTICE);
  };
  const pitch = tier === 2 ? 0.62 : 1.1,
    d = Math.SQRT1_2;
  for (const s of [-1, 1])
    for (let c = -4; c < 4; c += pitch) cut(d, s * d, s * d * 43.65 + c + 0.07);
  if (tier === 2) {
    const isle = [
      [44, -17],
      [49, -13],
      [49.5, -18],
      [46.5, -25],
      [43.5, -23],
    ].map(flat);
    isle.forEach((a, i) => bar(out, a, isle[(i + 1) % isle.length], 0.07, YELLOW));
    bar(out, flat([35, -21]), flat([43.8, -21]), 0.045, LATTICE);
  }
  bar(out, [-0.7, 41.2], [0.05, 42.2], 0.1, LATTICE);
  bar(out, [0.8, 41.2], [0.25, 42.2], 0.1, LATTICE);
}

/** Gateway half profile: distance from the middle, top on either side of that station. */
const GATE = [
  [0, 7.6, 7.6],
  [0.45, 8, 8],
  [0.9, 7.6, 7.6],
  [1.4, 8, 8],
  [1.75, 7.7, 9.2],
  [2.6, 9.2, 7.7],
  [3.1, 5.7, 5.7],
  [3.9, 3.9, 3.9],
  [5.2, 2.5, 2.5],
  [6.9, 1.7, 1.7],
  [9, 1.5, 1.5],
];
/** One of the four earthen gateways: two horned towers over a pointed passage, sweeping out into low walls. */
function gate(out, degrees, color, tier) {
  const a = degrees * DEG,
    half = 0.65,
    reach = 27.2,
    low = -2.4,
    P = (u, y, d) => [
      (reach + d) * Math.sin(a) + u * Math.cos(a),
      y,
      (reach + d) * Math.cos(a) - u * Math.sin(a),
    ];
  const out3 = [Math.sin(a), 0, Math.cos(a)],
    side = [Math.cos(a), 0, -Math.sin(a)],
    neg = (v) => v.map((x) => -x);
  const rows = tier ? GATE : [GATE[0], GATE[5], GATE[7], GATE[10]];
  const soffit = (u) => (u >= 0.9 ? low : 3.9 - 1.9 * (u / 0.9) ** 1.7);
  for (const s of [-1, 1]) {
    for (let i = 1; i < rows.length; i++) {
      const [u0, , t0] = rows[i - 1],
        [u1, t1, next] = rows[i],
        b0 = tier ? soffit(u0) : low,
        b1 = tier && u1 <= 0.9 ? soffit(u1 - 1e-9) : low,
        open = tier && u1 <= 0.9;
      const f0 = open ? b0 : low,
        f1 = open ? b1 : low;
      for (const [d, n] of [
        [half, out3],
        [-half, neg(out3)],
      ])
        face(
          out,
          'sand',
          [P(s * u0, f0, d), P(s * u1, f1, d), P(s * u1, t1, d), P(s * u0, t0, d)],
          n,
          color,
        );
      face(
        out,
        'sand',
        [P(s * u0, t0, -half), P(s * u0, t0, half), P(s * u1, t1, half), P(s * u1, t1, -half)],
        [side[0] * s * (t0 - t1), u1 - u0, side[2] * s * (t0 - t1)],
        color,
      );
      if (open)
        face(
          out,
          'sand',
          [P(s * u0, f0, -half), P(s * u0, f0, half), P(s * u1, f1, half), P(s * u1, f1, -half)],
          [-side[0] * s, -1, -side[2] * s],
          color,
        );
      if (Math.abs(next - t1) > 0.1)
        face(
          out,
          'sand',
          [
            P(s * u1, t1, -half),
            P(s * u1, t1, half),
            P(s * u1, next, half),
            P(s * u1, next, -half),
          ],
          (next > t1 ? s : s) * (next > t1 ? -1 : 1) > 0 ? side : neg(side),
          color,
        );
    }
    if (tier)
      face(
        out,
        'sand',
        [P(s * 0.9, low, -half), P(s * 0.9, low, half), P(s * 0.9, 2, half), P(s * 0.9, 2, -half)],
        s > 0 ? neg(side) : side,
        color,
      );
    face(
      out,
      'sand',
      [P(s * 9, low, -half), P(s * 9, low, half), P(s * 9, 1.5, half), P(s * 9, 1.5, -half)],
      s > 0 ? side : neg(side),
      color,
    );
  }
}

function build(out, tier) {
  const sides = [12, 24, 32][tier];
  foot(out, tier);
  ringBand(out, 15.4, 17.6, 4.32, tier);
  relief(out, tier);
  ringBand(out, 23.2, 25.1, 3.62, tier);
  crown(out, tier);
  const dish = [
    [37.85, 2.9, DISH],
    [38.5, 3.35, DISH],
    [39.2, 4.0, DISH],
    [39.6, 4.05, DISH],
    [39.6, 3.7, DISH],
    [39.25, 3.6, DISH],
  ];
  lathe(out, 'paint', tier ? dish : [dish[0], dish[2], dish[3], dish[5]], sides);
  disc(out, 'sand', 3.6, 39.25, sides, SIDE);
  const box = (h, y0, y1) => {
    for (const [nx, nz] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ])
      face(
        out,
        'sand',
        [
          [nx * h - nz * h, y0, nz * h + nx * h],
          [nx * h + nz * h, y0, nz * h - nx * h],
          [nx * h + nz * h, y1, nz * h - nx * h],
          [nx * h - nz * h, y1, nz * h + nx * h],
        ],
        [nx, 0, nz],
        BOX,
      );
    face(
      out,
      'sand',
      [
        [-h, y1, -h],
        [h, y1, -h],
        [h, y1, h],
        [-h, y1, h],
      ],
      [0, 1, 0],
      BOX,
    );
  };
  box(1.85, 39.25, 40.85);
  if (tier) box(1.45, 40.85, 41.3);
  continent(out, tier);
  GATES.forEach(([degrees, color]) => gate(out, degrees, color, tier));
}
export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
