/**
 * Tampa Theatre and Office Building. Plan in metres along the walls: x runs from the front on
 * Franklin Street (x -16) toward the rear, z along the front toward the south, y 0 is the pavement.
 * The office tower is the OpenStreetMap ring of way 186133293, the auditorium with its shops ways
 * 186133303 and 186133310; heights, bays, marquee and sign are measured in open photographs with the
 * mapped walls as scale.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  roundArch,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.86 },
  paint: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88 },
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.84 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.8 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', name: 'Panes and lamps', roughness: 0.4 },
};
const C = {
  brick: rgb('a9775a'),
  panel: rgb('7d4a3d'),
  joint: rgb('6a4336'),
  paint: rgb('d8ccb9'),
  grey: rgb('cdccc6'),
  white: rgb('dad8d1'),
  stone: rgb('c6b2a4'),
  course: rgb('a98f80'),
  cream: rgb('e2d8c4'),
  tan: rgb('c9a98a'),
  relief: rgb('bfb19b'),
  green: rgb('2c6152'),
  deep: rgb('1f473d'),
  frame: rgb('2f6a58'),
  pane: rgb('8c9ba1'),
  dark: rgb('23282b'),
  shade: rgb('4a5459'),
  board: rgb('17191a'),
  lamp: rgb('f3ead2'),
  neon: rgb('c2453d'),
  roof: rgb('cfc8ba'),
  wood: rgb('7a4a32'),
};
const FOOT = -2;
const FRONT = -16;
const BACK = 16.5;
const NORTH = -8.85;
const SOUTH = 8.73;
const WIDTH = SOUTH - NORTH;
const COURT = 2.9;
const SILL = 10;
const STOREY = 3.45;
const PANE = 2.03;
const BAND = [28.95, 29.5];
const ROOF = 36.6;
/** Window axes on the front, measured from its north corner. */
const AXES = [2.37, 5.74, 7.75, 9.7, 11.7, 15.18];
const MID = [4.95, 12.85];
const F = facade([FRONT, NORTH], [0, 1]);

const rect = (x0, x1, z0, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];
const flat = (out, slot, G, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, G.P(u0, y0, d), G.P(u1, y0, d), G.P(u1, y1, d), G.P(u0, y1, d), color);
/** Strip fixed to a wall, without the face nobody sees. */
function strip(out, slot, G, u0, u1, y0, y1, d0, d1, color, { under = true, top = true } = {}) {
  flat(out, slot, G, u0, u1, y0, y1, d1, color);
  quad4(out, slot, G.P(u0, y0, d0), G.P(u0, y0, d1), G.P(u0, y1, d1), G.P(u0, y1, d0), color);
  quad4(out, slot, G.P(u1, y0, d1), G.P(u1, y0, d0), G.P(u1, y1, d0), G.P(u1, y1, d1), color);
  if (top)
    quad4(out, slot, G.P(u0, y1, d1), G.P(u1, y1, d1), G.P(u1, y1, d0), G.P(u0, y1, d0), color);
  if (under)
    quad4(out, slot, G.P(u0, y0, d0), G.P(u1, y0, d0), G.P(u1, y0, d1), G.P(u0, y0, d1), color);
}
function arch(out, slot, G, u, half, y0, top, d, color, steps = 8) {
  const head = roundArch(half, steps).map(([x, y]) => G.P(u + x, top - half + y, d));
  fan(out, slot, [G.P(u - half, y0, d), G.P(u + half, y0, d), ...head.reverse()], color);
}

function masses(out, level) {
  // The front wall lies behind its piers; the office tower behind it is painted.
  extrude(out, 'brick', rect(FRONT + 0.15, FRONT + 0.4, NORTH, SOUTH), FOOT, BAND[0], C.brick);
  extrude(
    out,
    'paint',
    [
      [FRONT + 0.4, NORTH],
      [BACK, NORTH],
      [BACK, 0],
      [COURT, 0],
      [COURT, SOUTH],
      [FRONT + 0.4, SOUTH],
    ],
    FOOT,
    BAND[0],
    C.paint,
    { topSlot: 'roof', topColor: C.roof },
  );
  extrude(
    out,
    'paint',
    [
      [FRONT + 1.2, NORTH],
      [BACK, NORTH],
      [BACK, 0],
      [COURT, 0],
      [COURT, SOUTH],
      [FRONT + 1.2, SOUTH],
    ],
    BAND[0],
    ROOF,
    C.paint,
    { topSlot: 'roof', topColor: C.roof },
  );
  extrude(out, 'paint', rect(COURT - 0.1, BACK, -0.1, SOUTH), FOOT, 8.2, C.paint, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  if (!level) return;
  extrude(out, 'metal', rect(7.5, 10.4, 2.6, 5.6), 8.1, 10, C.relief);
  if (level > 1) extrude(out, 'metal', rect(12, 14.2, 3, 5), 8.1, 9.6, C.relief);
  // Parapet of the office roof.
  for (const [G, L] of [
    [facade([FRONT + 7, SOUTH], [1, 0]), COURT - FRONT - 7],
    [facade([COURT, SOUTH], [0, -1]), SOUTH],
    [facade([COURT, 0], [1, 0]), BACK - COURT],
    [facade([BACK, 0], [0, -1]), -NORTH],
    [facade([BACK, NORTH], [-1, 0]), BACK - FRONT - 7],
  ])
    fbox(out, 'paint', G, 0, L, ROOF - 0.05, ROOF + 0.75, -0.3, 0, C.paint);
  extrude(out, 'paint', rect(-6, -1, -6, 0), ROOF - 0.05, ROOF + 2.6, C.paint, {
    topSlot: 'roof',
    topColor: C.roof,
  });
}

/** One-over-one sash window in a green frame, set back between the piers. */
function sash(out, G, u, y, w, h, d, level) {
  const [a, b] = [u - w / 2, u + w / 2];
  flat(out, 'glass', G, a, b, y, y + h, d, C.pane);
  if (level < 2) return;
  for (const [p, q, r, s] of [
    [a, a + 0.1, y, y + h],
    [b - 0.1, b, y, y + h],
    [a, b, y + h - 0.1, y + h],
    [a, b, y + h * 0.5 - 0.05, y + h * 0.5 + 0.05],
  ])
    flat(out, 'metal', G, p, q, r, s, d + 0.04, C.frame);
  if (level > 2) strip(out, 'trim', G, a - 0.05, b + 0.05, y - 0.13, y, d - 0.02, 0.05, C.cream);
}
function shaft(out, level) {
  const w = 1.4;
  const edges = [0, ...AXES.flatMap((u) => [u - w / 2, u + w / 2]), WIDTH];
  for (let i = 0; i < edges.length; i += 2)
    strip(out, 'brick', F, edges[i], edges[i + 1], SILL - 0.05, BAND[0], -0.15, 0, C.brick, {
      under: false,
      top: false,
    });
  if (level > 1)
    for (const u of [4.6, 13.1])
      strip(out, 'brick', F, u - 0.14, u + 0.14, SILL, BAND[0], 0, 0.07, C.joint, {
        under: false,
        top: false,
      });
  for (let k = 0; k < 6; k++)
    for (const u of AXES) {
      const y = SILL + k * STOREY;
      if (!level) {
        flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + PANE, -0.1, C.pane);
        continue;
      }
      sash(out, F, u, y, w, PANE, -0.1, level);
      if (k === 5) {
        flat(out, 'brick', F, u - w / 2, u + w / 2, y + PANE, BAND[0], -0.1, C.brick);
        continue;
      }
      // Dark patterned brick between the storeys.
      flat(out, 'brick', F, u - w / 2, u + w / 2, y + PANE, y + STOREY, -0.1, C.panel);
      if (level < 3) continue;
      const m = y + (PANE + STOREY) / 2;
      for (const e of [-0.42, 0, 0.42])
        flat(out, 'trim', F, u + e - 0.1, u + e + 0.1, m - 0.24, m + 0.24, -0.06, C.joint);
    }
}

/** Two storeys of stone with terracotta joints, arches, frieze and shop fronts. */
function base(out, level) {
  strip(out, 'stone', F, 0, WIDTH, 5.9, 9.1, -0.15, 0.06, C.stone);
  for (const u of AXES.slice(1, 5)) {
    if (level) arch(out, 'glass', F, u, 0.68, 6.3, 8.3, 0.1, C.dark, level > 1 ? 8 : 4);
    else flat(out, 'glass', F, u - 0.65, u + 0.65, 6.3, 8.1, 0.1, C.dark);
    if (level > 1) rim(out, u);
    if (level > 2)
      for (const e of [-0.02, 0.02])
        flat(out, 'metal', F, u + e * 11 - 0.03, u + e * 11 + 0.03, 6.3, 8.2, 0.14, C.frame);
  }
  for (const u of [AXES[0], AXES[5]]) {
    flat(out, 'glass', F, u - 0.72, u + 0.72, 6.3, 8.2, 0.1, C.dark);
    if (level < 2) continue;
    for (const [p, q, r, s] of [
      [-0.72, -0.64, 6.3, 8.2],
      [0.64, 0.72, 6.3, 8.2],
      [-0.27, -0.2, 6.3, 8.2],
      [0.2, 0.27, 6.3, 8.2],
      [-0.72, 0.72, 7.2, 7.3],
      [-0.72, 0.72, 8.1, 8.2],
    ])
      flat(out, 'metal', F, u + p, u + q, r, s, 0.14, C.frame);
    strip(out, 'trim', F, u - 0.8, u + 0.8, 8.4, 8.95, 0.06, 0.16, C.cream);
  }
  if (level > 1) {
    // Red-brown ornament fields between the arches, courses beside them.
    for (const u of [4.75, 6.74, 8.72, 10.7, 12.7]) {
      const half = u < 5 || u > 12.5 ? 0.22 : 0.3;
      strip(out, 'trim', F, u - half, u + half, 6.2, 7.6, 0.06, 0.18, C.stone, { under: false });
      strip(out, 'trim', F, u - half - 0.08, u + half + 0.08, 7.6, 7.75, 0.06, 0.24, C.cream);
      strip(out, 'trim', F, u - 0.34, u + 0.34, 8.15, 8.85, 0.06, 0.17, C.cream);
      lathe(
        out,
        'trim',
        [FRONT - 0.18, NORTH + u],
        [
          [8.3, 0.06, 0.1],
          [8.5, 0.09, 0.22],
          [8.75, 0.05, 0.12],
        ],
        6,
        C.tan,
      );
    }
    for (const [a, b] of [
      [0.05, 1.5],
      [3.2, 4.45],
      [13, 14.35],
      [16, 17.5],
    ])
      for (const y of [6.5, 7.25, 8, 8.75]) flat(out, 'trim', F, a, b, y, y + 0.07, 0.1, C.course);
  }
  strip(out, 'trim', F, 0, WIDTH, 9.1, 9.7, -0.15, 0.12, C.cream);
  if (level > 2)
    for (let i = 0; i < 34; i++) {
      const u = 0.3 + i * 0.515;
      strip(
        out,
        'trim',
        F,
        u - 0.14,
        u + 0.14,
        9.2 + (i % 2) * 0.08,
        9.6,
        0.12,
        0.17,
        i % 2 ? C.relief : C.tan,
      );
    }
  strip(out, 'trim', F, -0.05, WIDTH + 0.05, 9.7, 10, -0.15, 0.36, C.cream);
  shops(out, level);
}
function rim(out, u) {
  const r = roundArch(0.68, 8);
  const o = roundArch(0.84, 8);
  const y = 7.62;
  for (let i = 0; i + 1 < r.length; i++)
    quad4(
      out,
      'trim',
      F.P(u + r[i][0], y + r[i][1], 0.14),
      F.P(u + r[i + 1][0], y + r[i + 1][1], 0.14),
      F.P(u + o[i + 1][0], y + o[i + 1][1], 0.14),
      F.P(u + o[i][0], y + o[i][1], 0.14),
      C.cream,
    );
}
function shops(out, level) {
  // Dark ground floor behind stone piers: shop, theatre entrance with ticket booth, office door.
  flat(out, 'glass', F, 0, WIDTH, FOOT, 4.4, -0.1, C.dark);
  for (const [a, b] of [
    [0, 0.75],
    [6.95, 7.75],
    [12.8, 13.45],
    [16.7, WIDTH],
  ]) {
    strip(out, 'stone', F, a, b, FOOT, 5.9, -0.15, 0.06, C.stone, { under: false });
    if (level > 2)
      for (const y of [0.9, 1.65, 2.4, 3.15, 3.9])
        flat(out, 'trim', F, a + 0.02, b - 0.02, y, y + 0.07, 0.1, C.course);
  }
  strip(out, 'stone', F, 0, WIDTH, 4.4, 5.9, -0.15, 0.03, C.stone);
  if (level < 2) return;
  // Shop windows.
  for (const [a, b] of [
    [0.85, 2.75],
    [2.9, 4.8],
    [4.95, 6.85],
  ]) {
    flat(out, 'glass', F, a, b, 0.7, 2.7, -0.04, C.pane);
    strip(out, 'metal', F, a, b, 2.7, 2.85, -0.1, 0, C.wood);
  }
  strip(out, 'metal', F, 0.75, 6.95, FOOT, 0.6, -0.1, 0, C.wood, { under: false });
  // Office door with a grille over it.
  strip(out, 'metal', F, 13.45, 16.7, 2.45, 2.7, -0.1, 0, C.wood);
  for (const u of [14, 15.08, 16.15]) {
    strip(out, 'metal', F, u - 0.46, u + 0.46, 0, 2.4, -0.1, -0.02, C.wood);
    flat(out, 'glass', F, u - 0.33, u + 0.33, 0.6, 2.2, 0.02, C.dark);
    flat(out, 'glass', F, u - 0.44, u + 0.44, 2.85, 4.1, -0.04, C.deep);
  }
  // Ticket booth under the entrance, eight-sided, green over a stone foot.
  const [x, z] = [FRONT - 0.35, NORTH + 10.3];
  lathe(
    out,
    'stone',
    [x, z],
    [
      [FOOT, 0.95, 0.95],
      [0.95, 0.95, 0.95],
    ],
    8,
    C.cream,
    { rotation: Math.PI / 8 },
  );
  lathe(
    out,
    'glass',
    [x, z],
    [
      [0.95, 0.86, 0.86],
      [2.2, 0.86, 0.86],
    ],
    8,
    C.pane,
    { rotation: Math.PI / 8 },
  );
  lathe(
    out,
    'metal',
    [x, z],
    [
      [2.2, 0.95, 0.95],
      [2.85, 0.95, 0.95],
      [3, 1.02, 1.02],
    ],
    8,
    C.frame,
    {
      rotation: Math.PI / 8,
    },
  );
}

/** Five letters of the building's own name, as strokes in a box of 1 by 1. */
const LETTERS = {
  T: [
    [0, 0.8, 1, 0.8, 1, 1, 0, 1],
    [0.39, 0, 0.61, 0, 0.61, 0.8, 0.39, 0.8],
  ],
  A: [
    [0, 0, 0.23, 0, 0.6, 1, 0.38, 1],
    [0.77, 0, 1, 0, 0.62, 1, 0.4, 1],
    [0.22, 0.24, 0.78, 0.24, 0.72, 0.42, 0.28, 0.42],
  ],
  M: [
    [0, 0, 0.21, 0, 0.21, 1, 0, 1],
    [0.79, 0, 1, 0, 1, 1, 0.79, 1],
    [0.4, 0.1, 0.6, 0.1, 0.21, 1, 0.05, 1],
    [0.4, 0.1, 0.6, 0.1, 0.95, 1, 0.79, 1],
  ],
  P: [
    [0, 0, 0.24, 0, 0.24, 1, 0, 1],
    [0.24, 0.82, 0.82, 0.82, 0.82, 1, 0.24, 1],
    [0.24, 0.36, 0.82, 0.36, 0.82, 0.54, 0.24, 0.54],
    [0.76, 0.4, 1, 0.5, 1, 0.88, 0.76, 0.98],
  ],
};
function letter(out, G, name, u, y, w, h, d) {
  LETTERS[name].forEach((s, i) => {
    const p = (k) => G.P(u + s[k] * w, y + s[k + 1] * h, d + i * 0.0);
    quad4(out, 'glass', p(0), p(2), p(4), p(6), C.lamp);
  });
}

/** Marquee over the pavement: three boards between tall pylons, lamps on its underside. */
function marquee(out, level) {
  const [a, b] = [-0.02, WIDTH + 0.02];
  const deep = 3.7;
  strip(out, 'metal', F, a, b, 4.4, 6.05, -0.1, deep - 0.12, C.green);
  if (!level) {
    strip(out, 'metal', F, 6.9, 10.5, 6, 7.1, deep - 0.6, deep - 0.1, C.green);
    return;
  }
  strip(out, 'metal', F, a - 0.08, b + 0.08, 4.35, 4.6, -0.05, deep, C.deep);
  strip(out, 'metal', F, a - 0.08, b + 0.08, 5.85, 6.1, -0.05, deep, C.green);
  const pylons = [
    [0, 0.95],
    [5.96, 6.8],
    [10.55, 11.4],
    [16.6, 17.56],
  ];
  const N = facade([FRONT, NORTH], [-1, 0]);
  const S = facade([FRONT - deep + 0.12, SOUTH], [1, 0]);
  const boards = [
    [F, 0.98, 5.93, deep - 0.12],
    [F, 6.83, 10.52, deep - 0.12],
    [F, 11.43, 16.57, deep - 0.12],
    [N, 0.2, deep - 0.3, 0.02],
    [S, 0.2, deep - 0.3, 0.02],
  ];
  for (const [G, p, q, d] of boards) {
    flat(out, 'glass', G, p, q, 4.62, 5.83, d + 0.03, C.lamp);
    flat(out, 'glass', G, p + 0.12, q - 0.12, 4.73, 5.72, d + 0.07, C.board);
  }
  for (const [p, q] of pylons) {
    strip(out, 'metal', F, p, q, 4.35, 6.55, deep - 0.75, deep + 0.12, C.green);
    if (level < 2) continue;
    const u = (p + q) / 2;
    strip(out, 'metal', F, p + 0.12, q - 0.12, 6.55, 6.8, deep - 0.6, deep, C.green);
    fbox(out, 'metal', F, u - 0.12, u + 0.12, 6.8, 7, deep - 0.4, deep - 0.2, C.green);
    // Loop of neon.
    for (const e of [-1, 1])
      flat(
        out,
        'glass',
        F,
        u + e * 0.19 - 0.04,
        u + e * 0.19 + 0.04,
        4.8,
        6.3,
        deep + 0.17,
        C.neon,
      );
  }
  // Crest with the name of the house.
  const crest = [
    [6.85, 6.05],
    [10.5, 6.05],
    [10.5, 6.3],
    [10, 6.55],
    [9.85, 6.95],
    [9.3, 7.05],
    [9.05, 7.3],
    [8.3, 7.3],
    [8.05, 7.05],
    [7.5, 6.95],
    [7.35, 6.55],
    [6.85, 6.3],
  ];
  const d0 = deep - 0.4;
  const d1 = deep;
  const at = (d) => crest.map(([u, y]) => F.P(u, y, d));
  const [p0, p1] = [at(d0), at(d1)];
  for (let i = 1; i < crest.length; i++) {
    const j = (i + 1) % crest.length;
    quad4(out, 'metal', p0[i], p0[j], p1[j], p1[i], C.green);
  }
  // The crest is drawn in two convex halves a side.
  for (const [p, flip] of [
    [p1, false],
    [p0, true],
  ]) {
    const [m0, m1] = [
      [8.675, 6.05],
      [8.675, 7.3],
    ].map(([u, y]) => F.P(u, y, flip ? d0 : d1));
    const right = [m0, p[1], p[2], p[3], p[4], p[5], p[6], m1];
    const left = [m0, m1, p[7], p[8], p[9], p[10], p[11], p[0]];
    for (const half of [right, left])
      for (let i = 1; i + 1 < half.length; i++) {
        const t = [half[0], half[i], half[i + 1]];
        fan(out, 'metal', flip ? t.reverse() : t, C.green);
      }
  }
  if (level > 1) {
    const [w, h] = [0.52, 0.72];
    [...'TAMPA'].forEach((name, i) =>
      letter(
        out,
        F,
        name,
        7.38 + i * 0.52,
        6.2 + (2 - Math.abs(i - 2)) * 0.07,
        w - 0.06,
        h - (2 - Math.abs(2 - i)) * 0 - 0.05,
        d1 + 0.05,
      ),
    );
    // Rows of lamps under the canopy.
    const rows = level > 2 ? 18 : 6;
    for (let i = 0; i < rows; i++) {
      const u = 0.6 + ((i + 0.5) * (WIDTH - 1.2)) / rows;
      quad4(
        out,
        'glass',
        F.P(u - 0.06, 4.31, 0.3),
        F.P(u + 0.06, 4.31, 0.3),
        F.P(u + 0.06, 4.31, deep - 0.3),
        F.P(u - 0.06, 4.31, deep - 0.3),
        C.lamp,
      );
    }
  }
  if (level > 2)
    for (let i = 0; i < 44; i++) {
      const u = 0.2 + i * 0.4;
      if (u > 6.7 && u < 10.6) continue;
      fbox(
        out,
        'metal',
        F,
        u - 0.1,
        u + 0.1,
        6.1,
        6.24 + (i % 2) * 0.1,
        deep - 0.2,
        deep - 0.05,
        C.green,
      );
    }
}

/** Tall sign at the north corner, square to the front, lettered on both faces. */
function sign(out, level) {
  const [z0, z1] = [NORTH + 0.4, NORTH + 1.2];
  const [inner, outer] = [FRONT - 0.45, FRONT - 3.4];
  const mid = (inner + outer) / 2;
  const ring = [
    [0.86, 11],
    [1, 11.35],
    [1, 11.75],
    [1.475, 12.1],
    [1.475, 13.6],
    [1.18, 14.05],
    [1.18, 21.9],
    [1.475, 22.35],
    [1.475, 23.4],
    [1, 23.6],
    [0.78, 24.4],
    [0.4, 24.75],
  ].filter((_, i) => level > 1 || [1, 3, 4, 5, 6, 7, 8, 10].includes(i));
  if (!level) {
    extrude(out, 'metal', rect(outer, inner, z0, z1), 11.2, 24.5, C.green, { bottom: true });
    return;
  }
  // Slices between two heights; the outline is the same on the left and the right.
  for (let i = 0; i < ring.length; i++) {
    const [w, y] = ring[i];
    const next = ring[i + 1];
    if (!next) break;
    for (const s of [-1, 1]) {
      const p = (k, z) => [mid + s * k[0], k[1], z];
      quad4(out, 'metal', p(ring[i], z0), p(ring[i], z1), p(next, z1), p(next, z0), C.green);
    }
    for (const z of [z0, z1])
      quad4(
        out,
        'metal',
        [mid - w, y, z],
        [mid + w, y, z],
        [mid + next[0], next[1], z],
        [mid - next[0], next[1], z],
        C.green,
      );
    // Border of lamps along the edge.
    if (level > 1 && next[1] - y > 0.1)
      for (const [z, d] of [
        [z0, -0.05],
        [z1, 0.05],
      ])
        for (const s of [-1, 1]) {
          const p = [
            [mid + s * (w - 0.2), y, z + d],
            [mid + s * (w - 0.02), y, z + d],
            [mid + s * (next[0] - 0.02), next[1], z + d],
            [mid + s * (next[0] - 0.2), next[1], z + d],
          ];
          quad4(out, 'glass', ...(s * d > 0 ? p : p.reverse()), C.lamp);
        }
  }
  const [low, high] = [ring[0], ring.at(-1)];
  quad4(
    out,
    'metal',
    [mid - low[0], low[1], z0],
    [mid + low[0], low[1], z0],
    [mid + low[0], low[1], z1],
    [mid - low[0], low[1], z1],
    C.deep,
  );
  quad4(
    out,
    'metal',
    [mid - high[0], high[1], z1],
    [mid + high[0], high[1], z1],
    [mid + high[0], high[1], z0],
    [mid - high[0], high[1], z0],
    C.green,
  );
  const S = facade([outer, z1], [1, 0]);
  const N = facade([inner, z0], [-1, 0]);
  for (const G of [S, N])
    [...'TAMPA'].forEach((name, i) =>
      letter(out, G, name, 0.775, [21.4, 19.1, 16.9, 14.7, 12.15][i], 1.4, 1.85, 0.06),
    );
  if (level < 2) return;
  lathe(
    out,
    'metal',
    [mid, (z0 + z1) / 2],
    [
      [24.7, 0.35, 0.35],
      [24.95, 0.16, 0.16],
      [25.05, 0.24, 0.24],
      [25.6, 0.03, 0.03],
    ],
    8,
    C.green,
  );
  for (const y of [12.8, 16.2, 19.6, 22.9])
    extrude(
      out,
      'metal',
      rect(inner - 0.05, FRONT + 0.05, z0 + 0.25, z1 - 0.25),
      y,
      y + 0.3,
      C.deep,
      { bottom: true },
    );
}

/** Top storeys: a tower at each corner and an arcade set back between them. */
function crown(out, level) {
  const south = 41.8;
  const tops = [
    [0, MID[0], 38.1],
    [MID[1], WIDTH, south - 0.7],
  ];
  for (const [a, b, y] of tops)
    extrude(out, 'brick', rect(FRONT, FRONT + 5.6, NORTH + a, NORTH + b), BAND[0], y, C.brick, {
      topSlot: 'roof',
      topColor: C.roof,
    });
  extrude(
    out,
    'trim',
    rect(FRONT - 0.42, FRONT + 6, NORTH + MID[1] - 0.4, SOUTH + 0.4),
    south - 0.7,
    south,
    C.cream,
    {
      bottom: true,
      topSlot: 'roof',
      topColor: C.roof,
    },
  );
  const back = facade([FRONT + 1.2, NORTH], [0, 1]);
  strip(out, 'trim', back, MID[0], MID[1], BAND[0], 36.9, 0, 0.06, C.cream, { under: false });
  extrude(
    out,
    'trim',
    rect(FRONT - 0.35, FRONT + 0.2, NORTH - 0.05, SOUTH + 0.05),
    ...BAND,
    C.cream,
    { bottom: true },
  );
  extrude(
    out,
    'roof',
    rect(FRONT + 0.1, FRONT + 1.3, NORTH + MID[0], NORTH + MID[1]),
    BAND[0],
    BAND[1] - 0.02,
    C.roof,
  );
  for (const u of [5.95, 7.9, 9.8, 11.75]) {
    if (level) arch(out, 'glass', back, u, 0.72, 33.3, 35.9, 0.1, C.pane, level > 1 ? 8 : 4);
    else flat(out, 'glass', back, u - 0.7, u + 0.7, 33.3, 35.7, 0.1, C.pane);
    if (level) flat(out, 'glass', back, u - 0.7, u + 0.7, 30.4, 32, 0.1, C.pane);
    if (level < 2) continue;
    strip(out, 'trim', back, u - 0.75, u + 0.75, 32.2, 33.15, 0.06, 0.16, C.tan);
    if (level > 2) strip(out, 'trim', back, u - 0.4, u + 0.4, 32.4, 32.95, 0.16, 0.24, C.cream);
    flat(out, 'metal', back, u - 0.72, u + 0.72, 34.5, 34.6, 0.14, C.frame);
    flat(out, 'metal', back, u - 0.03, u + 0.03, 33.3, 35.85, 0.14, C.frame);
  }
  if (level > 1)
    for (const u of [5.1, 6.92, 8.85, 10.78, 12.6])
      strip(out, 'trim', back, u - 0.15, u + 0.15, BAND[1], 36.3, 0.06, 0.24, C.cream);
  strip(out, 'trim', back, MID[0], MID[1], 36.3, 36.95, 0, 0.32, C.cream);
  if (level > 2)
    for (let i = 0; i < 9; i++)
      strip(
        out,
        'trim',
        back,
        MID[0] + 0.45 + i * 0.87 - 0.2,
        MID[0] + 0.45 + i * 0.87 + 0.2,
        36.95,
        37.2 + (i % 2) * 0.12,
        0,
        0.18,
        C.cream,
      );
  parapet(out, level);
  if (!level) return;
  for (const [a, b, top] of tops) tower(out, a, b, top, level);
}
/** Balustrade before the arcade. */
function parapet(out, level) {
  const [a, b] = MID;
  if (level < 3) {
    fbox(out, 'trim', F, a, b, BAND[1], 30.4, 0.02, 0.24, C.cream);
    return;
  }
  fbox(out, 'trim', F, a, b, BAND[1], 29.65, 0, 0.26, C.cream);
  fbox(out, 'trim', F, a, b, 30.25, 30.42, 0, 0.28, C.cream, { bottom: true });
  for (let i = 0; i < 5; i++) {
    const u = a + (i * (b - a)) / 4;
    fbox(out, 'trim', F, u - 0.17, u + 0.17, 29.6, 30.5, -0.02, 0.32, C.cream);
  }
  for (let i = 0; i < 28; i++) {
    const u = a + ((i + 0.5) * (b - a)) / 28;
    strip(out, 'trim', F, u - 0.06, u + 0.06, 29.65, 30.25, 0.08, 0.2, C.cream, {
      top: false,
      under: false,
    });
  }
}
function tower(out, a, b, top, level) {
  const m = a ? 15.05 : 2.5;
  const w = 0.7;
  // The three free sides carry the same frieze and lattice.
  const S = facade([FRONT, SOUTH], [1, 0]);
  const N = facade([FRONT + 5.6, NORTH], [-1, 0]);
  const sides = [
    [F, a, b],
    a ? [S, 0, 5.6] : [N, 0, 5.6],
    a
      ? [facade([FRONT + 5.6, NORTH + a], [-1, 0]), 0, 5.6]
      : [facade([FRONT, NORTH + b], [1, 0]), 0, 5.6],
  ];
  arch(out, 'glass', F, m, w, 33.6, 36.3, 0.18, C.pane, level > 1 ? 8 : 4);
  flat(out, 'glass', F, m - w, m + w, 30.5, 32.1, 0.05, C.dark);
  for (const [G, p, q] of sides) {
    for (const [c, d] of G === F
      ? [
          [p, m - w - 0.12],
          [m + w + 0.12, q],
        ]
      : [[p, q]])
      strip(out, 'trim', G, c, d, 35.3, 36.2, 0, 0.09, C.cream);
    if (level > 1) lattice(out, G, p, q, 36.2, top, level);
  }
  // Balcony on brackets, canopy and small rounded balcony over it.
  fbox(out, 'trim', F, m - 1.55, m + 1.55, 29.35, 30.45, 0.1, 1.1, C.cream, { bottom: true });
  if (level > 1) {
    for (const e of [-1.35, 1.35])
      fbox(out, 'trim', F, m + e - 0.16, m + e + 0.16, 28.2, 29.35, 0, 0.75, C.cream, {
        bottom: true,
      });
    strip(out, 'trim', F, m - 1.35, m + 1.35, 32.35, 32.8, 0, 0.35, C.cream);
    for (const e of [-1.12, 1.12])
      strip(out, 'trim', F, m + e - 0.14, m + e + 0.14, 30.45, 33.5, 0, 0.24, C.cream);
    lathe(
      out,
      'trim',
      [FRONT - 0.05, NORTH + m],
      [
        [32.8, 0.15, 0.15],
        [33.1, 0.6, 0.6],
        [33.4, 0.82, 0.82],
        [34, 0.82, 0.82],
      ],
      12,
      C.cream,
    );
    flat(out, 'metal', F, m - 0.03, m + 0.03, 34, 36.25, 0.22, C.frame);
    flat(out, 'metal', F, m - w, m + w, 34.9, 35, 0.22, C.frame);
  }
  if (a) {
    if (level < 2) return;
    // Bull's-eye in a scrolled frame.
    const oval = (k, d) =>
      Array.from({ length: 12 }, (_, i) => {
        const t = (i / 12) * Math.PI * 2;
        return F.P(m + 0.58 * k * Math.cos(t), 38.75 + 0.55 * k * Math.sin(t), d);
      });
    fan(out, 'trim', oval(1.35, 0.16), C.cream);
    fan(out, 'glass', oval(1, 0.2), C.pane);
    for (const e of [-1, 1])
      strip(out, 'trim', F, m + e * 0.95 - 0.2, m + e * 0.95 + 0.2, 38.6, 39.35, 0, 0.14, C.cream);
    strip(out, 'trim', F, a, b, top - 0.6, top - 0.05, 0, 0.12, C.cream);
    return;
  }
  // North tower: stepped and scrolled top with a medallion.
  extrude(
    out,
    'brick',
    rect(FRONT, FRONT + 0.5, NORTH + 1.55, NORTH + 3.45),
    top - 0.1,
    top + 0.55,
    C.brick,
    { topSlot: 'trim', topColor: C.cream },
  );
  extrude(
    out,
    'trim',
    rect(FRONT - 0.08, FRONT + 0.55, NORTH + 1.5, NORTH + 3.5),
    top + 0.5,
    top + 0.7,
    C.cream,
    { bottom: true },
  );
  for (const [p, q] of [
    [-0.06, 1.6],
    [3.4, 5],
  ])
    extrude(
      out,
      'trim',
      rect(FRONT - 0.08, FRONT + 0.55, NORTH + p, NORTH + q),
      top - 0.05,
      top + 0.14,
      C.cream,
      { bottom: true },
    );
  if (level < 2) return;
  for (const u of [1.45, 3.55])
    strip(out, 'trim', F, u - 0.16, u + 0.16, 36.2, top + 0.3, 0, 0.14, C.cream);
  for (const u of [0.55, 4.4])
    strip(out, 'trim', F, u - 0.3, u + 0.3, top - 0.75, top - 0.1, 0, 0.12, C.cream);
  const ring = Array.from({ length: 12 }, (_, i) => {
    const t = (i / 12) * Math.PI * 2;
    return F.P(m + 0.5 * Math.cos(t), top - 0.05 + 0.5 * Math.sin(t), 0.12);
  });
  fan(out, 'trim', ring, C.cream);
}
/** Diagonal net of dark brick with pale knots. */
function lattice(out, G, u0, u1, y0, y1, level) {
  const s = 0.95;
  const [w, h] = [u1 - u0, y1 - y0];
  const band = (a, b) => {
    const [p, q] = [a, b];
    const t = 0.045;
    quad4(
      out,
      'trim',
      G.P(u0 + p[0] - t, y0 + p[1], 0.04),
      G.P(u0 + p[0] + t, y0 + p[1], 0.04),
      G.P(u0 + q[0] + t, y0 + q[1], 0.04),
      G.P(u0 + q[0] - t, y0 + q[1], 0.04),
      C.joint,
    );
  };
  for (let k = -Math.ceil(h / s); k <= Math.ceil(w / s); k++) {
    // Rising to the right: u - y = k s.
    const a = Math.max(0, k * s);
    const b = Math.min(w, k * s + h);
    if (b - a > 0.2) band([a, a - k * s], [b, b - k * s]);
    const c = Math.min(w, k * s + h);
    const d = Math.max(0, k * s);
    if (c - d > 0.2) band([c, k * s + h - c], [d, k * s + h - d]);
  }
  if (level < 3) return;
  for (let i = 0; i * s < w; i++)
    for (let j = 0; j * s < h; j++) {
      const [u, y] = [u0 + (i + 0.5) * s, y0 + (j + 0.5) * s];
      if (u + 0.1 > u1 || y + 0.1 > y1) continue;
      flat(out, 'trim', G, u - 0.08, u + 0.08, y - 0.08, y + 0.08, 0.07, C.cream);
    }
}

/** Auditorium north and east of the tower, with shops toward both streets. */
const HOUSE = { north: -33.28, south: -1.01, back: 48.6, shops: -8.5, rear: 41.5 };
function house(out, level) {
  const { north, south, back, shops, rear } = HOUSE;
  extrude(
    out,
    'paint',
    [
      [shops, north],
      [rear, north],
      [rear, south],
      [BACK + 0.02, south],
      [BACK + 0.02, NORTH - 0.02],
      [shops, NORTH - 0.02],
    ],
    FOOT,
    15,
    C.grey,
    { topSlot: 'roof', topColor: C.roof },
  );
  // Two storeys on Franklin Street, plain and white.
  extrude(out, 'paint', rect(FRONT, shops, north, NORTH - 0.02), FOOT, 9.9, C.white, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  const W = facade([FRONT, north], [0, 1]);
  const L = NORTH - north;
  const n = 7;
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) * L) / n;
    flat(out, 'glass', W, u - 0.75, u + 0.75, 5.8, 7.9, 0.05, C.dark);
    flat(out, 'glass', W, u - 1.45, u + 1.45, 0.4, 3.3, 0.05, C.dark);
    if (level > 1) strip(out, 'trim', W, u - 0.85, u + 0.85, 5.65, 5.8, 0, 0.12, C.white);
  }
  if (level) strip(out, 'metal', W, 0.2, L - 0.2, 3.5, 4.3, 0, 0.9, C.wood);
  if (level) strip(out, 'trim', W, 0, L, 9.5, 9.95, 0, 0.2, C.white);
  // Brick range on Florida Avenue: three storeys, and a taller pavilion at its south end.
  extrude(out, 'brick', rect(rear - 0.1, back, north, south), FOOT, 11.6, C.brick, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  extrude(out, 'brick', rect(rear - 1.5, back, south - 9.3, south), FOOT, 16.5, C.brick, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  extrude(
    out,
    'paint',
    rect(rear - 1.6, back - 0.1, south - 0.3, south + 0.05),
    FOOT,
    16.4,
    C.grey,
  );
  const R = facade([back, south], [0, -1]);
  const width = south - north;
  strip(out, 'brick', R, 3.4, 6.1, 16.4, 17.35, -0.5, 0, C.brick);
  strip(out, 'stone', R, 0, width, 3, 4.1, 0, 0.12, C.stone);
  flat(out, 'glass', R, 0.8, width - 0.9, 0.35, 2.95, 0.04, C.dark);
  const piers = [
    [0, 0.87],
    [3.06, 3.8],
    [6.3, 7.94],
    [14.58, 15.19],
    [20.18, 20.84],
    [25.9, 26.5],
    [31.24, width],
  ];
  for (const [a, b] of piers)
    strip(out, 'stone', R, a, b, FOOT, 3, 0, 0.12, C.stone, { top: false, under: false });
  const triples = [
    10.57, 12.14, 13.7, 16.25, 17.85, 19.4, 21.95, 23.53, 25.14, 27.58, 29.15, 30.75,
  ];
  for (const u of [1.4, 2.95, 6.8, 8.25, ...triples])
    for (const y of [4.78, 7.8]) sash(out, R, u, y, 1.15, 1.85, 0.05, level);
  if (level) {
    arch(out, 'glass', R, 4.8, 0.62, 10.9, 13.5, 0.05, C.dark, level > 1 ? 8 : 4);
    for (const u of [2.23, 7.33])
      flat(out, 'glass', R, u - 0.48, u + 0.48, 11.75, 12.8, 0.05, C.dark);
  }
  if (level < 2) return;
  strip(out, 'trim', R, 0, width, 4.1, 4.3, 0, 0.3, C.cream);
  strip(out, 'trim', R, 0, 9.3, 9.95, 10.1, 0, 0.12, C.cream);
  strip(out, 'trim', R, 9.3, width, 9.95, 10.1, 0, 0.12, C.cream);
  strip(out, 'trim', R, 0, 3.4, 13.1, 13.25, 0, 0.1, C.cream);
  strip(out, 'trim', R, 6.1, 9.3, 13.1, 13.25, 0, 0.1, C.cream);
  for (const [a, b, y] of [
    [0, 3.4, 16.5],
    [3.4, 6.1, 17.35],
    [6.1, 9.3, 16.5],
    [9.3, width, 11.6],
  ])
    strip(out, 'trim', R, a, b, y, y + 0.15, -0.35, 0.1, C.cream);
  // Twisted terracotta columns with vases on the parapets.
  for (const [u, y0, y1] of [
    [0.25, 10.1, 16.6],
    [3.4, 13.2, 17.4],
    [6.1, 13.2, 17.4],
    [9.15, 10.1, 16.6],
    [14.75, 10.1, 11.7],
    [20.6, 10.1, 11.7],
    [26.35, 10.1, 11.7],
    [width - 0.2, 10.1, 11.7],
  ]) {
    const [x, , z] = R.P(u, 0, 0.08);
    lathe(
      out,
      'trim',
      [x, z],
      [
        [y0, 0.17, 0.17],
        [y1, 0.17, 0.17],
        [y1 + 0.15, 0.28, 0.28],
        [y1 + 0.45, 0.24, 0.24],
        [y1 + 0.8, 0.05, 0.05],
      ],
      level > 2 ? 8 : 5,
      C.cream,
      { capBottom: true },
    );
  }
  const disc = (u, y, s) =>
    fan(
      out,
      'trim',
      Array.from({ length: 10 }, (_, i) =>
        R.P(u + s * Math.cos(i * 0.6283), y + s * Math.sin(i * 0.6283), 0.08),
      ),
      C.cream,
    );
  disc(1.85, 14.9, 0.32);
  disc(7.6, 14.9, 0.32);
  strip(out, 'trim', R, 4.5, 5, 14.6, 15.6, 0, 0.12, C.cream);
  // Little iron balcony of the arched window.
  fbox(out, 'metal', R, 4.1, 5.5, 10.75, 10.9, 0, 0.55, C.dark, { bottom: true });
  if (level > 2)
    for (let i = 0; i < 9; i++)
      flat(out, 'metal', R, 4.12 + i * 0.17, 4.16 + i * 0.17, 10.9, 11.7, 0.53, C.dark);
  flat(out, 'metal', R, 4.1, 5.5, 11.66, 11.74, 0.54, C.dark);
  // Doors and tenant glazing between the piers.
  for (const u of [4.6, 5.5])
    strip(out, 'metal', R, u - 0.42, u + 0.42, 0, 2.5, 0.04, 0.12, C.wood, { under: false });
  for (const [a, b] of [
    [8.1, 14.45],
    [15.3, 20.05],
    [21, 25.75],
    [26.65, 31.1],
  ])
    strip(out, 'metal', R, a, b, 2.2, 2.35, 0.04, 0.1, C.frame);
  // Low roofs behind: cooling plant.
  extrude(out, 'metal', rect(26, 32, -27, -22), 14.9, 17, C.white);
}

/** Plain painted sides and rear with their office windows. */
function sides(out, level) {
  const S = facade([FRONT, SOUTH], [1, 0]);
  const N = facade([BACK, NORTH], [-1, 0]);
  const E = facade([COURT, SOUTH], [0, -1]);
  const Q = facade([COURT, 0], [1, 0]);
  const R = facade([BACK, 0], [0, -1]);
  const rows = [
    [S, [2.8, 7.3, 11.2, 15.1]],
    [N, [3, 7.4, 11.8, 16.2, 20.6, 25]],
    [E, [2.2, 6.2]],
    [Q, [2.2, 5.4, 8.6, 11.8]],
    [R, [2.6, 6.4]],
  ];
  for (const [G, us] of rows)
    for (let k = 1; k < 8; k++)
      for (const u of us) {
        const y = SILL + k * STOREY;
        flat(out, 'glass', G, u - 0.65, u + 0.65, y, y + 1.9, 0.04, C.shade);
        if (level < 2) continue;
        for (const [p, q, r, s] of [
          [-0.65, -0.55, 0, 1.9],
          [0.55, 0.65, 0, 1.9],
          [-0.65, 0.65, 0.9, 1],
          [-0.65, 0.65, 1.8, 1.9],
        ])
          flat(out, 'metal', G, u + p, u + q, y + r, y + s, 0.08, C.frame);
        if (level > 2) strip(out, 'trim', G, u - 0.75, u + 0.75, y - 0.14, y, 0, 0.12, C.relief);
      }
}

function build(out, level) {
  masses(out, level);
  shaft(out, level);
  base(out, level);
  marquee(out, level);
  sign(out, level);
  crown(out, level);
  house(out, level);
  if (level) sides(out, level);
}
const level = (n, maxTriangles) =>
  layered(
    outward((out) => build(out, n), { grade: 0, maxTriangles }),
    { over: ['roof', 'paint', 'brick', 'stone', 'trim', 'metal', 'glass'], grade: 0 },
  );
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildStreet = level(2, 16000);
export const buildCloseup = level(3, 40000);
