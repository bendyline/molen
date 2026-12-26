/**
 * Deekshabhoomi Stupa, Nagpur, from open photographs of 2007 to 2025: a hollow concrete dome over a
 * round, open gallery on a square white terrace, with a painted lotus frieze below the latticed crown
 * and a stone gateway, stair and arched porch in the middle of each side.
 *
 * Meters. +Z faces the long southern approach. The origin is the middle of the mapped square at lawn
 * level. Heights and radii were solved from three photographs with the 120 ft dome as scale.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  dome: { slot: 'roof', graph: 'concrete_plain', metallic: 0, roughness: 0.86 },
  white: { slot: 'wall', graph: 'plaster_lime', metallic: 0, roughness: 0.82 },
  frieze: { slot: 'trim', graph: 'plaster_lime', metallic: 0, roughness: 0.84 },
  stone: { slot: 'trim', graph: 'stone_sandstone_raw', metallic: 0, roughness: 0.88 },
  step: { slot: 'foundation', graph: 'stone_marble', metallic: 0, roughness: 0.62 },
  bowl: { slot: 'trim', graph: 'metal_painted', metallic: 0.08, roughness: 0.55 },
  bank: { slot: 'foundation', localRef: 'palette:#ffffff', metallic: 0, roughness: 0.95 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.05, roughness: 0.55 },
};

const cream = rgb('d3cab4'),
  creamLight = rgb('dcd4c1'),
  white = rgb('e6e5e0'),
  shade = rgb('cfcec8'),
  purple = rgb('6a4a4e'),
  band = rgb('a48e87'),
  stone = rgb('b89a80'),
  stoneLight = rgb('c9b59d'),
  marble = rgb('c9c8c4'),
  teal = rgb('2f6d6a'),
  tealLight = rgb('4b8b86'),
  grass = rgb('6f7f45'),
  pane = rgb('3a3431'),
  lattice = rgb('8d8d88'),
  pierced = rgb('75726c'),
  door = rgb('6b4430');

const TAU = Math.PI * 2;
const FOOT = -2.6; // the open terrain falls some 3 m from west to east below the square
const HX = 28.6,
  HZ = 28.0,
  TERRACE = 3.2,
  FLOOR = 4.0,
  SLAB = 6.35,
  DECK = 7.45,
  RAIL = 8.6;

/** Outline of the dome, read from the edge against the sky: [height, radius]. */
const PROFILE = [
  [7.4, 18.29],
  [9.9, 18.25],
  [11.45, 18.15],
  [13.0, 17.95],
  [14.6, 17.6],
  [16.2, 17.1],
  [17.7, 16.45],
  [19.3, 15.6],
  [20.9, 14.5],
  [22.0, 13.55],
  [22.9, 12.6],
  [24.0, 11.25],
  [25.2, 9.6],
  [26.3, 7.45],
  [27.15, 5.2],
  [27.5, 3.9],
];
const radiusAt = (y, profile = PROFILE) => {
  let i = 0;
  while (i < profile.length - 2 && y > profile[i + 1][0]) i++;
  const [y0, r0] = profile[i],
    [y1, r1] = profile[i + 1];
  return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
};
/** Point at angle a (0 = front, positive to the right of a viewer outside). */
const at = (a, y, r) => [r * Math.sin(a), y, r * Math.cos(a)];
/** Radius of a regular polygon with a corner at the front. */
const flat = (a, r, sides) => {
  const s = TAU / sides,
    m = (((a % s) + s) % s) - s / 2;
  return (r * Math.cos(s / 2)) / Math.cos(m);
};
const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 1e-4;
/** The four sides of the square: side 0 is the front. */
const side = (turn) =>
  [
    facade([0, HZ], [1, 0]),
    facade([HX, 0], [0, -1]),
    facade([0, -HZ], [-1, 0]),
    facade([-HX, 0], [0, 1]),
  ][turn];
/** Facade frame whose d counts from the middle of the building. */
const axisFrame = (turn) =>
  [
    facade([0, 0], [1, 0]),
    facade([0, 0], [0, -1]),
    facade([0, 0], [-1, 0]),
    facade([0, 0], [0, 1]),
  ][turn];

function dome(out, detail) {
  const n = [16, 32, 48, 64][detail];
  const pick = [
    [0, 5, 9, 12, 15],
    [0, 3, 5, 7, 9, 10, 12, 13, 15],
    [0, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15],
    PROFILE.map((_, i) => i),
  ][detail];
  const profile = pick.map((i) => PROFILE[i]);
  lathe(
    out,
    'dome',
    [0, 0],
    profile.map(([y, r]) => [y, r, r]),
    n,
    cream,
  );
  // Lotus frieze between two lines of stripes.
  const lo = 22.95,
    hi = 25.15;
  const put = (a, t) => {
    const y = lo + (hi - lo) * t,
      r = flat(a, radiusAt(y, profile), n) + 0.045;
    return at(a, y + 0.03, r);
  };
  const strip = (a, b, ta, color) => {
    for (let i = 0; i < a.length - 1; i++) {
      const p = put(a[i], ta[i]),
        q = put(b[i], ta[i]),
        s = put(b[i + 1], ta[i + 1]),
        u = put(a[i + 1], ta[i + 1]);
      if (near(p, q)) tri(out, 'frieze', p, s, u, color);
      else {
        tri(out, 'frieze', p, q, s, color);
        if (!near(s, u)) tri(out, 'frieze', p, s, u, color);
      }
    }
  };
  const stripes =
    detail < 2
      ? detail
        ? []
        : [[0, 1]]
      : [
          [-0.05, 0.005],
          [0.05, 0.075],
          [0.96, 1.02],
        ];
  for (const [t0, t1] of stripes)
    for (let i = 0; i < n; i++) {
      const a0 = (i * TAU) / n,
        a1 = ((i + 1) * TAU) / n;
      strip([a0, a0], [a1, a1], [t0, t1], detail ? purple : band);
    }
  if (!detail) return;
  const count = 26,
    pitch = TAU / count;
  for (let i = 0; i < count; i++) {
    const mid = i * pitch;
    if (detail === 1) {
      strip(
        [mid - 0.2 * pitch, mid - 0.36 * pitch, mid - 0.14 * pitch],
        [mid + 0.2 * pitch, mid + 0.36 * pitch, mid + 0.14 * pitch],
        [0.02, 0.5, 1],
        purple,
      );
      continue;
    }
    const heights = [0.06, 0.18, 0.36, 0.56, 0.76, 0.93];
    // Drop in the middle, two pairs of curved leaves, small bud between the motifs.
    strip(
      [0, -0.07, -0.12, -0.08, 0].map((v) => mid + v * pitch),
      [0, 0.07, 0.12, 0.08, 0].map((v) => mid + v * pitch),
      [0.42, 0.52, 0.66, 0.82, 0.93],
      purple,
    );
    for (const s of [-1, 1])
      for (const [centre, width] of [
        [
          [0.17, 0.12, 0.13, 0.2, 0.2, 0.1],
          [0.01, 0.07, 0.065, 0.055, 0.045, 0.01],
        ],
        [
          [0.4, 0.33, 0.31, 0.34, 0.33, 0.25],
          [0.01, 0.055, 0.05, 0.04, 0.03, 0.01],
        ],
      ]) {
        const edge = (e) => centre.map((c, k) => mid + s * (c + e * s * width[k]) * pitch);
        strip(edge(-1), edge(1), heights, purple);
      }
    strip(
      [0.5, 0.47, 0.5].map((v) => mid + v * pitch),
      [0.5, 0.53, 0.5].map((v) => mid + v * pitch),
      [0.42, 0.55, 0.88],
      purple,
    );
  }
}

function crown(out, detail) {
  const n = [8, 16, 26, 26][detail],
    r = 4.2;
  if (detail < 2) {
    lathe(
      out,
      'dome',
      [0, 0],
      [
        [27.0, r, r],
        [28.9, r, r],
      ],
      n,
      detail ? lattice : shade,
      { capTop: false },
    );
  } else {
    // Open lattice: upright posts and four rings.
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) * TAU) / n,
        F = facade([Math.sin(a) * r, Math.cos(a) * r], [Math.cos(a), -Math.sin(a)]);
      fbox(out, 'dome', F, -0.15, 0.15, 27.2, 28.95, -0.34, 0.03, creamLight);
    }
    for (const [y0, y1] of [
      [26.95, 27.42],
      [27.8, 27.93],
      [28.3, 28.43],
    ])
      ring(out, 'dome', r - 0.3, r, y0, y1, n, creamLight);
  }
  lathe(
    out,
    'dome',
    [0, 0],
    detail
      ? [
          [28.85, 3.7, 3.7],
          [28.85, 4.55, 4.55],
          [29.05, 4.8, 4.8],
          [29.8, 4.8, 4.8],
          [30.0, 4.45, 4.45],
        ]
      : [
          [28.85, 4.8, 4.8],
          [29.9, 4.7, 4.7],
        ],
    detail ? Math.max(n, 24) : n,
    creamLight,
    { capBottom: true },
  );
  if (!detail) {
    lathe(
      out,
      'dome',
      [0, 0],
      [
        [29.85, 0.6, 0.6],
        [32.0, 0.45, 0.45],
      ],
      6,
      creamLight,
    );
    return;
  }
  lathe(
    out,
    'dome',
    [0, 0],
    detail > 1
      ? [
          [29.95, 0.17, 0.17],
          [32.1, 0.13, 0.13],
          [32.9, 0.02, 0.02],
        ]
      : [
          [29.95, 0.6, 0.6],
          [32.0, 0.42, 0.42],
        ],
    detail ? 8 : 4,
    creamLight,
  );
  for (const [y, q] of [
    [30.45, 0.78],
    [31.05, 0.66],
    [31.65, 0.54],
  ])
    if (detail > 1)
      lathe(
        out,
        'dome',
        [0, 0],
        [
          [y - 0.13, q * 0.8, q * 0.8],
          [y, q, q],
          [y + 0.13, q * 0.8, q * 0.8],
        ],
        10,
        creamLight,
        { capBottom: true },
      );
}

/** Flat ring with four faces: r0..r1, y0..y1. */
function ring(out, slot, r0, r1, y0, y1, sides, color, { inner = true, bottom = true } = {}) {
  for (let i = 0; i < sides; i++) {
    const a = (i * TAU) / sides,
      b = ((i + 1) * TAU) / sides;
    quad4(out, slot, at(a, y0, r1), at(b, y0, r1), at(b, y1, r1), at(a, y1, r1), color);
    quad4(out, slot, at(a, y1, r1), at(b, y1, r1), at(b, y1, r0), at(a, y1, r0), color);
    if (inner) quad4(out, slot, at(b, y0, r0), at(a, y0, r0), at(a, y1, r0), at(b, y1, r0), color);
    if (bottom) quad4(out, slot, at(b, y0, r1), at(a, y0, r1), at(a, y0, r0), at(b, y0, r0), color);
  }
}

/** Far view: slab, dark gallery behind twenty-four bright columns and the lower parapet. */
function farGallery(out) {
  const n = 16;
  lathe(
    out,
    'white',
    [0, 0],
    [
      [SLAB, 19, 19],
      [SLAB, 22.15, 22.15],
      [RAIL, 21.95, 21.95],
      [RAIL, 21.3, 21.3],
      [DECK, 18.1, 18.1],
    ],
    n,
    white,
    { capTop: false },
  );
  lathe(
    out,
    'dark',
    [0, 0],
    [
      [4.2, 19.4, 19.4],
      [SLAB + 0.1, 19.4, 19.4],
    ],
    n,
    rgb('6f6a65'),
    { capTop: false },
  );
  lathe(
    out,
    'white',
    [0, 0],
    [
      [TERRACE - 0.2, 22, 22],
      [4.95, 21.8, 21.8],
      [4.95, 19.2, 19.2],
    ],
    n,
    white,
    { capTop: false },
  );
  for (let i = 0; i < 24; i++) {
    const a = ((i + 0.5) * TAU) / 24,
      F = facade([21.2 * Math.sin(a), 21.2 * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
    quad4(
      out,
      'white',
      F.P(-0.45, 4.9, 0),
      F.P(0.45, 4.9, 0),
      F.P(0.45, SLAB + 0.05, 0),
      F.P(-0.45, SLAB + 0.05, 0),
      white,
    );
  }
}

function gallery(out, detail) {
  const n = detail > 1 ? 48 : 24,
    R = 21.75;
  // Floor of the gallery, inner wall, slab and the two parapets.
  lathe(
    out,
    'white',
    [0, 0],
    [
      [TERRACE - 0.3, 22.05, 22.05],
      [FLOOR, 22.05, 22.05],
    ],
    n,
    white,
  );
  lathe(
    out,
    'white',
    [0, 0],
    [
      [FLOOR - 0.1, 18.6, 18.6],
      [SLAB + 0.2, 18.6, 18.6],
    ],
    n,
    shade,
    { capTop: false },
  );
  ring(out, 'white', 18.2, 22.15, SLAB, DECK, n, white, { inner: false });
  const parapets = [
    [DECK - 0.05, RAIL, 21.95, 0.17],
    [FLOOR - 0.05, 4.95, R + 0.08, 0.13],
  ];
  for (const [y0, y1, r, thick] of parapets) {
    ring(out, 'white', r - thick, r, y0, y1, n, white, { bottom: false });
    // Pierced panels, painted dark; two to a bay from the street on.
    for (let i = 0; i < n; i++) {
      const a = (i * TAU) / n,
        b = ((i + 1) * TAU) / n,
        p = at(a, 0, r),
        q = at(b, 0, r),
        L = Math.hypot(q[0] - p[0], q[2] - p[2]),
        F = facade([p[0], p[2]], [q[0] - p[0], q[2] - p[2]]);
      const y = (t) => y0 + (y1 - y0) * t;
      const pane4 = (u0, u1, t0, t1, color) =>
        quad4(
          out,
          'dark',
          F.P(u0, y(t0), 0.035),
          F.P(u1, y(t0), 0.035),
          F.P(u1, y(t1), 0.035),
          F.P(u0, y(t1), 0.035),
          color,
        );
      if (detail === 1) pane4(L * 0.14, L * 0.86, 0.45, 0.8, lattice);
      else {
        const cols = y0 > 5 ? 3 : 2,
          rows = 2,
          w = (L - 0.75) / cols;
        for (let c = 0; c < cols; c++)
          for (let k = 0; k < rows; k++)
            pane4(
              0.375 + (c + 0.12) * w,
              0.375 + (c + 0.88) * w,
              0.4 + k * 0.24,
              0.58 + k * 0.24,
              pierced,
            );
      }
    }
  }
  // Twenty-four columns with the pillars of both parapets above and below; dark windows between.
  for (let i = 0; i < 24; i++) {
    const a = ((i + 0.5) * TAU) / 24,
      c = [R * 0.985 * Math.sin(a), R * 0.985 * Math.cos(a)],
      F = facade(c, [Math.cos(a), -Math.sin(a)]);
    if (detail > 1) {
      lathe(
        out,
        'white',
        c,
        [
          [4.9, 0.36, 0.36],
          [5.8, 0.32, 0.32],
          [5.98, 0.49, 0.49],
          [SLAB + 0.02, 0.45, 0.45],
        ],
        detail > 2 ? 10 : 8,
        white,
        { capTop: false },
      );
      for (const [y0, y1, d] of [
        [FLOOR - 0.45, 4.98, 0.28],
        [DECK - 0.2, RAIL + 0.28, 0.5],
      ])
        fbox(out, 'white', F, -0.3, 0.3, y0, y1, d - 0.55, d, white);
    } else fbox(out, 'white', F, -0.36, 0.36, FLOOR - 0.3, SLAB + 0.05, -0.4, 0.4, white);
    const m = (i * TAU) / 24,
      W = facade([18.45 * Math.sin(m), 18.45 * Math.cos(m)], [Math.cos(m), -Math.sin(m)]);
    const open = i % 6 === 0;
    const half = open ? 1.5 : 1.35,
      low = open ? FLOOR : 4.45;
    quad4(
      out,
      'dark',
      W.P(-half, low, 0.3),
      W.P(half, low, 0.3),
      W.P(half, 6.15, 0.3),
      W.P(-half, 6.15, 0.3),
      open ? door : pane,
    );
    if (detail > 1 && !open)
      for (const u of [-0.45, 0.45])
        fbox(out, 'white', W, u - 0.05, u + 0.05, 4.45, 6.15, 0.28, 0.35, shade);
  }
}

function terrace(out, detail) {
  abox(out, 'white', [-HX, FOOT, -HZ], [HX, TERRACE, HZ], white, { bottom: false });
  for (let turn = 0; turn < 4; turn++) {
    const F = side(turn),
      L = turn % 2 ? HZ : HX;
    // Planted bank up to the foot of the wall, in two halves beside the stair.
    if (!detail)
      quad4(
        out,
        'bank',
        F.P(-L - 4.2, -1.6, 4.2),
        F.P(L + 4.2, -1.6, 4.2),
        F.P(L, 1.9, 0),
        F.P(-L, 1.9, 0),
        grass,
      );
    for (const s of detail ? [-1, 1] : []) {
      const p = (u, y, d) => F.P(s * u, y, d);
      const face = (a, b, c, d) =>
        s > 0 ? quad4(out, 'bank', a, b, c, d, grass) : quad4(out, 'bank', b, a, d, c, grass);
      face(p(3.4, 0, 2.9), p(L + 2.9, 0, 2.9), p(L, 1.9, 0), p(3.4, 1.9, 0));
      face(p(3.4, -1.6, 4.2), p(L + 4.2, -1.6, 4.2), p(L + 2.9, 0, 2.9), p(3.4, 0, 2.9));
      // The bank ends at the cheek wall.
      const end = [p(3.4, -1.6, 4.2), p(3.4, 0, 2.9), p(3.4, 1.9, 0), p(3.4, -1.6, 0)];
      fan(out, 'bank', s > 0 ? end : end.slice().reverse(), grass);
    }
    // Parapet of the terrace: wall, two bars, posts.
    const gap = 3.4;
    for (const s of [-1, 1]) {
      const span = (y0, y1, d0, d1, color, slot = 'white', a = gap, b = L) =>
        fbox(out, slot, F, s > 0 ? a : -b, s > 0 ? b : -a, y0, y1, d0, d1, color, { bottom: true });
      if (detail < 2) {
        fbox(
          out,
          'white',
          F,
          s > 0 ? gap : -L,
          s > 0 ? L : -gap,
          TERRACE - 0.05,
          4.1,
          -0.3,
          0,
          white,
        );
        if (detail) span(3.42, 3.62, -0.02, 0.05, lattice, 'dark');
        continue;
      }
      span(TERRACE - 0.05, 3.36, -0.25, 0.06, white);
      span(3.52, 3.76, -0.2, 0, white);
      span(3.88, 4.12, -0.2, 0.02, white);
      const posts = detail > 2 ? 7 : 5;
      for (let i = 0; i <= posts; i++) {
        const u = s * (gap + 0.2 + ((L - gap - 0.4) * i) / posts);
        fbox(out, 'white', F, u - 0.17, u + 0.17, TERRACE - 0.4, 4.24, -0.28, 0.1, white);
      }
      // Vents of the lower hall, a dark slit above the grass.
      span(2.02, 2.24, -0.02, 0.04, pane, 'dark', gap + 1, L - 1);
    }
  }
  // Two-tier lotus basins on the corners.
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const c = [sx * 23, sz * 23],
        n = [5, 10, 10, 20][detail];
      if (detail)
        lathe(
          out,
          'white',
          c,
          [
            [TERRACE - 0.1, 0.9, 0.9],
            [4.1, 0.5, 0.5],
          ],
          8,
          white,
          { capTop: false },
        );
      const bowl = (y, r, h) =>
        lathe(
          out,
          'bowl',
          c,
          detail > 1
            ? [
                [y, r * 0.35, r * 0.35],
                [y + h * 0.4, r * 0.8, r * 0.8],
                [y + h, r, r],
                [y + h * 0.7, r * 0.8, r * 0.8],
              ]
            : [
                [y, r * 0.45, r * 0.45],
                [y + h, r, r],
              ],
          n,
          y > 4.8 ? tealLight : teal,
          { capBottom: true },
        );
      bowl(detail ? 3.95 : 3.1, 2.1, detail ? 1.1 : 2.2);
      if (detail > 1)
        lathe(
          out,
          'bowl',
          c,
          [
            [4.4, 0.35, 0.35],
            [5.3, 0.35, 0.35],
          ],
          8,
          teal,
          { capTop: false },
        );
      if (detail) bowl(detail > 1 ? 5.2 : 4.9, 1.45, detail > 1 ? 0.85 : 1.15);
    }
}

/** Stair with sloped cheek walls, arched porch to the lower hall and the stone gateway. */
function entrance(out, turn, detail) {
  const F = axisFrame(turn),
    edge = turn % 2 ? HX : HZ;
  const top = 21.6,
    foot = edge + 3.6,
    low = -1.1,
    n = [1, 5, 15, 22][detail],
    rise = (FLOOR - low) / n;
  // The flight goes on, steeper, below the lawn level: the open terrain is lower on the east side.
  const reach = (y) => (y > 0 ? top + ((FLOOR - y) * (foot - top)) / FLOOR : foot - y);
  for (let i = 0; i < (detail ? n : 0); i++) {
    const y = low + rise * (i + 1),
      d = reach(y - rise),
      run = d - reach(y);
    quad4(
      out,
      'step',
      F.P(-3.1, y - rise, d),
      F.P(3.1, y - rise, d),
      F.P(3.1, y, d),
      F.P(-3.1, y, d),
      marble,
    );
    quad4(
      out,
      'step',
      F.P(-3.1, y, d),
      F.P(3.1, y, d),
      F.P(3.1, y, d - run),
      F.P(-3.1, y, d - run),
      marble,
    );
  }
  if (!detail) {
    fbox(out, 'white', F, -3.55, 3.55, FOOT, 2.4, 26, 31.8, shade);
    fbox(out, 'white', F, -1.3, 1.3, FOOT, 4.7, 27.6, 31.5, white);
    farGateway(out, F);
    return;
  }
  for (const s of [-1, 1]) {
    // Sloping cheek wall: a five-sided slab from the gallery floor to the foot of the bank.
    const line = [
        [foot + 1.2, FOOT],
        [foot + 1.2, -0.7],
        [31.3, 1.5],
        [29.9, 1.5],
        [top + 0.3, FLOOR + 0.95],
        [top + 0.3, FOOT],
      ],
      u0 = s > 0 ? 3.05 : -3.55,
      u1 = s > 0 ? 3.55 : -3.05;
    // Two convex halves on each face.
    const cut = [
      [line[0], line[1], line[2], [31.3, FOOT]],
      [[31.3, FOOT], line[2], line[3], [29.9, FOOT]],
      [[29.9, FOOT], line[3], line[4], line[5]],
    ];
    for (const poly of cut) {
      fan(
        out,
        'white',
        poly.map(([d, y]) => F.P(u0, y, d)),
        white,
      );
      fan(out, 'white', poly.map(([d, y]) => F.P(u1, y, d)).reverse(), white);
    }
    for (let i = 0; i < 5; i++) {
      const [d0, y0] = line[i],
        [d1, y1] = line[i + 1];
      if (i === 4)
        quad4(
          out,
          'white',
          F.P(u1, y1, d1),
          F.P(u0, y1, d1),
          F.P(u0, y0, d0),
          F.P(u1, y0, d0),
          white,
        );
      else
        quad4(
          out,
          'white',
          F.P(u0, y0, d0),
          F.P(u1, y0, d0),
          F.P(u1, y1, d1),
          F.P(u0, y1, d1),
          white,
        );
    }
  }
  // Porch: a white box with an ogee gable and an open, dark arch.
  const d0 = 27.6,
    d1 = 31.45;
  const G = facade(
    F.P(0, 0, d1).filter((_, i) => i !== 1),
    F.along,
  );
  fbox(out, 'white', F, -1.25, 1.25, FOOT, 4.25, d0, d1, white);
  const crest =
    detail > 1
      ? [
          [-1.4, 4.2],
          [1.4, 4.2],
          [1.4, 4.55],
          [0.95, 4.72],
          [0.45, 5.0],
          [0.14, 5.5],
          [-0.14, 5.5],
          [-0.45, 5.0],
          [-0.95, 4.72],
          [-1.4, 4.55],
        ]
      : [
          [-1.4, 4.2],
          [1.4, 4.2],
          [1.4, 4.55],
          [0, 5.4],
          [-1.4, 4.55],
        ];
  slab(out, 'white', G, crest, -0.35, 0.12, white);
  const arch = roundArch(0.85, detail > 1 ? 8 : 4).map(([u, y]) => [u, 3.15 + y]);
  const mouth = [[-0.85, 0.02], [0.85, 0.02], ...arch.reverse()];
  fan(
    out,
    'dark',
    mouth.map(([u, y]) => G.P(u, y, 0.05)),
    pane,
  );
  if (detail > 1)
    for (const s of [-1, 1])
      fbox(out, 'white', G, s > 0 ? 0.88 : -1.32, s > 0 ? 1.32 : -0.88, 0, 4.25, -0.2, 0.14, white);

  gateway(out, F, detail);
}

/** Extrude an outline in the facade plane from d0 to d1; the outline runs counterclockwise. */
function slab(out, slot, F, outline, d0, d1, color) {
  // Fan from the middle: the crest is star-shaped seen from there.
  const c = [0, 4.35];
  for (let i = 0; i < outline.length; i++) {
    const [u0, y0] = outline[i],
      [u1, y1] = outline[(i + 1) % outline.length];
    tri(out, slot, F.P(c[0], c[1], d1), F.P(u0, y0, d1), F.P(u1, y1, d1), color);
    tri(out, slot, F.P(c[0], c[1], d0), F.P(u1, y1, d0), F.P(u0, y0, d0), color);
    quad4(out, slot, F.P(u0, y0, d1), F.P(u0, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
  }
}

/** Far view of the gateway: posts, three beams with pierced fields left open, wheel. */
function farGateway(out, F) {
  const d = 30.6;
  for (const s of [-1, 1])
    fbox(out, 'stone', F, s * 3.39 - 0.35, s * 3.39 + 0.35, 1, 12.8, d - 0.32, d + 0.32, stone);
  for (const y of [8.3, 9.75, 11.15])
    fbox(out, 'stone', F, -4.6, 4.6, y - 0.36, y + 0.36, d - 0.28, d + 0.28, stone);
  fbox(out, 'stone', F, -0.5, 0.5, 11.45, 13.2, d - 0.1, d + 0.1, stoneLight);
}

function gateway(out, F, detail) {
  const d = 30.6,
    half = 3.39,
    t = 0.32;
  for (const s of [-1, 1]) {
    fbox(out, 'stone', F, s * half - 0.33, s * half + 0.33, 0.9, 12.1, d - t, d + t, stone);
    if (detail > 1) {
      // Crowning figure on each post.
      disc(out, F, s * half, 12.55, d, 0.3, 0.12, detail > 2 ? 10 : 6, stoneLight);
      fbox(
        out,
        'stone',
        F,
        s * half - 0.16,
        s * half + 0.16,
        12.05,
        12.35,
        d - 0.15,
        d + 0.15,
        stoneLight,
      );
      fbox(
        out,
        'stone',
        F,
        s * half - 0.26,
        s * half + 0.26,
        12.8,
        13.3,
        d - 0.1,
        d + 0.1,
        stoneLight,
      );
    } else
      fbox(
        out,
        'stone',
        F,
        s * half - 0.2,
        s * half + 0.2,
        12.05,
        13.2,
        d - 0.15,
        d + 0.15,
        stoneLight,
      );
  }
  const beams = [8.45, 9.85, 11.25],
    rise = 0.5,
    depth = 0.3,
    steps = [2, 2, 6, 10][detail];
  const curve = (u) => rise * (1 - (u / half) ** 2);
  for (const y of beams) {
    // Curved beam between the posts.
    for (let i = 0; i < steps; i++) {
      const u0 = -half + (2 * half * i) / steps,
        u1 = -half + (2 * half * (i + 1)) / steps,
        a = y - rise + curve(u0),
        b = y - rise + curve(u1);
      const p = (u, h, q) => F.P(u, h, d + q);
      quad4(
        out,
        'stone',
        p(u0, a - depth, 0.27),
        p(u1, b - depth, 0.27),
        p(u1, b + depth, 0.27),
        p(u0, a + depth, 0.27),
        stone,
      );
      quad4(
        out,
        'stone',
        p(u1, b - depth, -0.27),
        p(u0, a - depth, -0.27),
        p(u0, a + depth, -0.27),
        p(u1, b + depth, -0.27),
        stone,
      );
      quad4(
        out,
        'stone',
        p(u0, a + depth, 0.27),
        p(u1, b + depth, 0.27),
        p(u1, b + depth, -0.27),
        p(u0, a + depth, -0.27),
        stone,
      );
      quad4(
        out,
        'stone',
        p(u0, a - depth, -0.27),
        p(u1, b - depth, -0.27),
        p(u1, b - depth, 0.27),
        p(u0, a - depth, 0.27),
        stone,
      );
    }
    // Rounded ends beyond the posts.
    for (const s of [-1, 1]) {
      const u0 = s > 0 ? half + 0.3 : -half - 0.95,
        u1 = s > 0 ? half + 0.95 : -half - 0.3;
      fbox(out, 'stone', F, u0, u1, y - rise - depth, y - rise + depth, d - 0.27, d + 0.27, stone, {
        bottom: true,
      });
      if (detail > 1)
        disc(out, F, s * (half + 0.95), y - rise, d, depth, 0.27, detail > 2 ? 10 : 6, stone);
      if (detail > 1)
        fbox(
          out,
          'stone',
          F,
          s * (half + 0.75) - 0.2,
          s * (half + 0.75) + 0.2,
          y - rise + depth - 0.02,
          y - rise + depth + 0.45,
          d - 0.1,
          d + 0.1,
          stoneLight,
        );
    }
  }
  if (!detail) return;
  // Rows of horses and elephants between the beams.
  for (let row = 0; row < 2; row++)
    for (let i = 0; i < (detail > 1 ? 6 : 3); i++) {
      const u = -half + 0.33 + ((2 * half - 0.66) * (i + 0.5)) / (detail > 1 ? 6 : 3),
        base = beams[row] - rise + curve(u) + depth - 0.03,
        face = i < 3 ? -1 : 1;
      const part = (a, b, y0, y1, q, bottom = false) => {
        const [l, r] = face > 0 ? [a, b] : [-b, -a];
        fbox(out, 'stone', F, u + l, u + r, base + y0, base + y1, d - q, d + q, stoneLight, {
          bottom,
        });
      };
      if (detail < 2) {
        part(-0.55, 0.55, 0.1, 0.62, 0.1);
        continue;
      }
      part(-0.32, 0.28, row ? 0.34 : 0.28, row ? 0.6 : 0.66, 0.13, true);
      part(-0.3, -0.17, 0, 0.36, 0.1);
      part(0.13, 0.26, 0, 0.36, 0.1);
      part(0.22, row ? 0.36 : 0.44, row ? 0.5 : 0.3, 0.76, 0.09);
      if (i) {
        const v = -half + 0.33 + ((2 * half - 0.66) * i) / 6,
          low = beams[row] - rise + curve(v) + depth - 0.04;
        fbox(out, 'stone', F, v - 0.09, v + 0.09, low, low + 0.86, d - 0.2, d + 0.2, stone);
      }
    }
  // The wheel over the middle, with small discs and figures beside it.
  const crest = beams[2] + depth;
  fbox(out, 'stone', F, -0.18, 0.18, crest - 0.05, crest + 0.5, d - 0.16, d + 0.16, stoneLight);
  disc(out, F, 0, crest + 1.0, d, 0.6, 0.1, detail > 2 ? 20 : detail > 1 ? 14 : 8, stoneLight);
  if (detail > 2) {
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6,
        c = Math.cos(a),
        s = Math.sin(a),
        w = 0.022;
      const p = (r, e, q) => F.P(r * c - e * s, crest + 1.0 + r * s + e * c, d + q);
      quad4(
        out,
        'stone',
        p(0.14, -w, 0.135),
        p(0.5, -w, 0.135),
        p(0.5, w, 0.135),
        p(0.14, w, 0.135),
        stone,
      );
      quad4(
        out,
        'stone',
        p(0.5, -w, -0.135),
        p(0.14, -w, -0.135),
        p(0.14, w, -0.135),
        p(0.5, w, -0.135),
        stone,
      );
    }
  }
  if (detail > 1)
    for (const u of [-2.25, -1.55, -0.95, 0.95, 1.55, 2.25]) {
      const y = beams[2] - rise + curve(u) + depth - 0.03,
        tall = Math.abs(u) === 1.55;
      if (tall)
        fbox(out, 'stone', F, u - 0.1, u + 0.1, y, y + 0.68, d - 0.09, d + 0.09, stoneLight);
      else {
        fbox(out, 'stone', F, u - 0.05, u + 0.05, y, y + 0.2, d - 0.05, d + 0.05, stoneLight);
        disc(out, F, u, y + 0.32, d, 0.17, 0.05, 8, stoneLight);
      }
    }
}

/** Upright disc in the gateway plane, thickness 2q. */
function disc(out, F, u, y, d, r, q, sides, color) {
  const p = (i, s) => {
    const a = (i * TAU) / sides;
    return F.P(u + r * Math.cos(a), y + r * Math.sin(a), d + s * q);
  };
  const idx = Array.from({ length: sides }, (_, i) => i);
  fan(
    out,
    'stone',
    idx.map((i) => p(i, 1)),
    color,
  );
  fan(out, 'stone', idx.map((i) => p(i, -1)).reverse(), color);
  for (const i of idx) quad4(out, 'stone', p(i, 1), p(i, -1), p(i + 1, -1), p(i + 1, 1), color);
}

function build(out, detail) {
  terrace(out, detail);
  if (detail) gallery(out, detail);
  else farGallery(out);
  dome(out, detail);
  crown(out, detail);
  for (let turn = 0; turn < 4; turn++) entrance(out, turn, detail);
}
const over = { over: ['white', 'dome', 'frieze', 'stone', 'step', 'dark'] };
export const buildSkyline = layered((out) => build(out, 0), over);
export const buildDistrict = layered((out) => build(out, 1), over);
export const buildMaster = layered((out) => build(out, 2), over);
