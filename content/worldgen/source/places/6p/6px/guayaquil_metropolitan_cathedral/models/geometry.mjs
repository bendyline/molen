import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.84 },
  stone: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.82 },
  dark: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'stained glass, clock faces and shaded openings',
    roughness: 0.6,
  },
};
const cream = rgb('d8d1ac'),
  white = rgb('e2e0d6'),
  shade = rgb('a9a591'),
  recess = rgb('c4bb95'),
  blush = rgb('d3bd9c'),
  glass = rgb('3c3d42'),
  hollow = rgb('4a463c'),
  black = rgb('26241f'),
  tracery = rgb('cfc7a2'),
  dial = rgb('e6e6e2'),
  ink = rgb('3a4152'),
  ochre = rgb('b2966a'),
  umber = rgb('80674a'),
  tympanum = rgb('ab9f82'),
  red = rgb('8d5a4b'),
  plinth = rgb('6d5548'),
  gold = rgb('b5995c'),
  robe = rgb('d6d0bb'),
  figure = rgb('a0806c'),
  tile = rgb('94594a'),
  sheet = rgb('8f8a7a'),
  paving = rgb('8c867a');

// Metres. +Z is the front towards the park; heights count from the pavement before the doors.
const FOOT = -1.5,
  ZP = 45.5, // porch front
  ZT = 43.2, // front wall of the towers
  XT = 9.45, // tower axis, left and right
  ZA = 39.35,
  W = 3.85, // tower axis to its walls
  IN = 2.45, // inner edge of the corner piers
  ZC = -9.5, // crossing
  TERRACE = 13.4,
  EAVE = 25.5,
  RIDGE = 28.3,
  AISLE = 13.4,
  LEAN = 16.3;
const sides = [-1, 1];
/** Box that hangs on a wall: closed below unless it stands on something, open to the wall. */
function ledge(out, slot, F, u0, u1, y0, y1, d0, d1, color, bottom = true) {
  const q = (a, b, c, d) => quad4(out, slot, F.P(...a), F.P(...b), F.P(...c), F.P(...d), color);
  q([u0, y0, d1], [u1, y0, d1], [u1, y1, d1], [u0, y1, d1]);
  q([u0, y0, d0], [u0, y0, d1], [u0, y1, d1], [u0, y1, d0]);
  q([u1, y0, d1], [u1, y0, d0], [u1, y1, d0], [u1, y1, d1]);
  q([u0, y1, d1], [u1, y1, d1], [u1, y1, d0], [u0, y1, d0]);
  if (bottom) q([u0, y0, d0], [u1, y0, d0], [u1, y0, d1], [u0, y0, d1]);
}
const lerp = (a, b, t) => a + (b - a) * t;

/** Flat strip along [u, y] points on a facade. */
function strip(out, F, pts, w, d, color, slot = 'trim') {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [u0, y0] = pts[i],
      [u1, y1] = pts[i + 1],
      l = Math.hypot(u1 - u0, y1 - y0);
    if (l < 1e-4) continue;
    const ou = (-(y1 - y0) / l) * (w / 2),
      oy = ((u1 - u0) / l) * (w / 2);
    quad4(
      out,
      slot,
      F.P(u0 - ou, y0 - oy, d),
      F.P(u1 - ou, y1 - oy, d),
      F.P(u1 + ou, y1 + oy, d),
      F.P(u0 + ou, y0 + oy, d),
      color,
    );
  }
}
const rect = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
/** Outline of an opening with an arched head, counterclockwise from the left foot. */
const outline = (u, y0, spring, head) => [
  [u + head[0][0], y0],
  [u + head.at(-1)[0], y0],
  ...head
    .slice()
    .reverse()
    .map(([a, b]) => [u + a, spring + b]),
];
const pane = (out, slot, F, ring, d, color) =>
  fan(
    out,
    slot,
    ring.map(([u, y]) => F.P(u, y, d)),
    color,
  );
/** Wall between an arched head and the level `top`, from u0 to u1. */
function spandrel(out, slot, F, u, spring, head, u0, u1, top, d, color) {
  const pts = head.map(([a, b]) => [u + a, spring + b]);
  if (pts[0][0] - u0 > 1e-3) rect(out, slot, F, u0, pts[0][0], spring, top, d, color);
  if (u1 - pts.at(-1)[0] > 1e-3) rect(out, slot, F, pts.at(-1)[0], u1, spring, top, d, color);
  for (let i = 0; i + 1 < pts.length; i++)
    quad4(
      out,
      slot,
      F.P(...pts[i], d),
      F.P(...pts[i + 1], d),
      F.P(pts[i + 1][0], top, d),
      F.P(pts[i][0], top, d),
      color,
    );
}
/** The inside of an arch between two depths. */
function reveal(out, slot, F, pts, d0, d1, color) {
  for (let i = 0; i + 1 < pts.length; i++)
    quad4(
      out,
      slot,
      F.P(...pts[i], d1),
      F.P(...pts[i + 1], d1),
      F.P(...pts[i + 1], d0),
      F.P(...pts[i], d0),
      color,
    );
}
/** Small gable roof that juts out of a wall. */
function gablet(out, F, u, w, y0, y1, d0, d1, detail, face = cream) {
  const color = white;
  const a = F.P(u - w / 2, y0, d1),
    b = F.P(u + w / 2, y0, d1),
    c = F.P(u, y1, d1);
  tri(out, 'wall', a, b, c, detail > 1 ? face : color);
  if (detail > 1)
    strip(
      out,
      F,
      [
        [u - w / 2, y0],
        [u, y1],
        [u + w / 2, y0],
      ],
      0.17,
      d1 + 0.04,
      color,
    );
  quad4(out, 'trim', b, F.P(u + w / 2, y0, d0), F.P(u, y1, d0), c, color);
  quad4(out, 'trim', F.P(u - w / 2, y0, d0), a, c, F.P(u, y1, d0), color);
  quad4(out, 'trim', F.P(u - w / 2, y0, d0), F.P(u + w / 2, y0, d0), b, a, color);
}
/** Slender pinnacle: a square stem and a spire with rings that stand for the crockets. */
function pinnacle(out, x, z, y0, stem, y1, r, detail, turn = Math.PI / 4, slim = false) {
  const h = y1 - stem;
  const layers =
    detail < 2
      ? [
          [y0, r, r],
          [stem, r, r],
          [y1, 0, 0],
        ]
      : [
          [y0, r, r],
          [stem, r, r],
          [stem + h * 0.03, r * 1.3, r * 1.3],
          ...(slim
            ? []
            : [
                [stem + h * 0.36, r * 0.5, r * 0.5],
                [stem + h * 0.4, r * 0.8, r * 0.8],
              ]),
          [y1, 0, 0],
        ];
  lathe(out, 'trim', [x, z], layers, 4, white, { rotation: turn, capTop: false });
}
/** Thin finial of a balustrade. */
function finial(out, F, u, y0, h, d) {
  const w = 0.13;
  for (const [a, b] of [
    [
      [-w, 0],
      [0, w],
    ],
    [
      [0, w],
      [w, 0],
    ],
    [
      [w, 0],
      [0, -w],
    ],
    [
      [0, -w],
      [-w, 0],
    ],
  ])
    tri(
      out,
      'trim',
      F.P(u + a[0], y0, d + a[1]),
      F.P(u + b[0], y0, d + b[1]),
      F.P(u, y0 + h, d),
      white,
    );
}
/** Pierced parapet: rail, panels with dark quatrefoils, finials on the posts. */
function parapet(out, F, u0, u1, y0, y1, d, n, detail, points = 0) {
  if (detail < 2) {
    rect(out, 'trim', F, u0, u1, y0, y1, d, white);
    return;
  }
  fbox(out, 'trim', F, u0, u1, y0, y1, d - 0.22, d, white);
  const p = (u1 - u0) / n,
    m = (y0 + y1) / 2,
    q = (y1 - y0) * 0.27;
  for (let i = 0; i < n; i++) {
    const u = u0 + (i + 0.5) * p;
    pane(
      out,
      'trim',
      F,
      [
        [u, m - q],
        [u + q * 1.25, m],
        [u, m + q],
        [u - q * 1.25, m],
      ],
      d + 0.035,
      shade,
    );
    if (points && i) finial(out, F, u0 + i * p, y1, points, d - 0.11);
  }
}
/** Row of pointed arches on slim columns; one can see through it. */
function arcade(out, F, u0, u1, n, y0, spring, rise, top, d, detail, r = 0.1) {
  const p = (u1 - u0) / n;
  if (detail < 2) {
    // From afar: columns before a shaded wall.
    rect(out, 'dark', F, u0, u1, y0, top, d - 0.2, y0 > 30 ? hollow : shade);
    for (let i = 0; i <= n; i++) {
      const u = u0 + i * p;
      tri(
        out,
        'trim',
        F.P(u, spring, d),
        F.P(Math.min(u + p / 2, u1), top, d),
        F.P(Math.max(u - p / 2, u0), top, d),
        white,
      );
      if (i && i < n) rect(out, 'trim', F, u - 0.13, u + 0.13, y0, spring, d, white);
    }
    return;
  }
  const head = pointedArch(p / 2 - 0.07, rise, 2);
  for (let i = 0; i < n; i++)
    spandrel(
      out,
      'trim',
      F,
      u0 + (i + 0.5) * p,
      spring,
      head,
      u0 + i * p,
      u0 + (i + 1) * p,
      top,
      d,
      white,
    );
  for (let i = 1; i < n; i++) {
    const [x, , z] = F.P(u0 + i * p, 0, d - 0.12);
    lathe(
      out,
      'trim',
      [x, z],
      [
        [y0, r, r],
        [spring - 0.45, r, r],
        [spring + 0.1, r * 1.9, r * 1.9],
      ],
      4,
      white,
      { capTop: false, rotation: Math.atan2(F.along[1], F.along[0]) + Math.PI / 4 },
    );
  }
}
/** Hanging arches under a cornice. */
function pendants(out, F, u0, u1, n, y0, y1, d) {
  const p = (u1 - u0) / n;
  for (let i = 0; i <= n; i++) {
    const u = u0 + i * p;
    strip(
      out,
      F,
      [
        [u, y0],
        [u, y1],
      ],
      0.09,
      d,
      white,
    );
    if (i === n) continue;
    const s = y1 - 0.42;
    tri(out, 'trim', F.P(u, s, d), F.P(u + p / 2, y1, d), F.P(u, y1, d), white);
    tri(out, 'trim', F.P(u + p, s, d), F.P(u + p, y1, d), F.P(u + p / 2, y1, d), white);
  }
}
function disc(out, slot, F, u, y, r, d, color, n) {
  pane(
    out,
    slot,
    F,
    Array.from({ length: n }, (_, i) => {
      const a = (2 * Math.PI * (i + 0.5)) / n;
      return [u + r * Math.cos(a), y + r * Math.sin(a)];
    }),
    d,
    color,
  );
}
function hoop(out, F, u, y, r, w, d, color, n, slot = 'trim') {
  strip(
    out,
    F,
    Array.from({ length: n + 1 }, (_, i) => {
      const a = (2 * Math.PI * i) / n;
      return [u + r * Math.cos(a), y + r * Math.sin(a)];
    }),
    w,
    d,
    color,
    slot,
  );
}

/** Tall window of the towers: two lights under a quatrefoil, ogee hood and side finials. */
function lancets(out, F, detail) {
  const head = pointedArch(1.04, 1.95, detail > 1 ? 4 : 2),
    y0 = 19.05,
    s = 23.1;
  if (detail > 1) pane(out, 'trim', F, outline(0, 16.9, s, pointedArch(1.32, 2.4, 4)), 0.03, white);
  pane(out, 'dark', F, outline(0, y0, s, head), 0.07, glass);
  if (!detail) return;
  strip(
    out,
    F,
    [
      [0, y0],
      [0, 22.9],
    ],
    0.13,
    0.12,
    white,
  );
  if (detail < 2) return;
  rect(out, 'wall', F, -1, 1, 17.1, y0 - 0.12, 0.07, cream);
  strip(
    out,
    F,
    [
      [0, 17.1],
      [0, y0],
    ],
    0.08,
    0.12,
    white,
  );
  for (const m of sides) {
    strip(
      out,
      F,
      [
        [m * 0.98, 22.3],
        [m * 0.52, 23.15],
        [m * 0.05, 22.3],
      ],
      0.1,
      0.11,
      white,
    );
    ledge(out, 'trim', F, m * 1.38 - 0.1, m * 1.38 + 0.1, 16.5, 25.1, 0, 0.24, white);
    finial(out, F, m * 1.38, 25.1, 2.3, 0.12);
    strip(
      out,
      F,
      [
        [m * 1.32, 23.7],
        [m * 0.72, 25.35],
        [m * 0.2, 25.95],
        [0, 27],
      ],
      0.2,
      0.2,
      white,
    );
  }
  hoop(out, F, 0, 23.95, 0.62, 0.11, 0.12, white, 8);
  for (const a of [0, Math.PI / 2])
    strip(
      out,
      F,
      [
        [-0.6 * Math.cos(a + 0.785), 23.95 - 0.6 * Math.sin(a + 0.785)],
        [0.6 * Math.cos(a + 0.785), 23.95 + 0.6 * Math.sin(a + 0.785)],
      ],
      0.1,
      0.11,
      white,
    );
  strip(
    out,
    F,
    [
      [0, 26.9],
      [0, 28],
    ],
    0.12,
    0.2,
    white,
  );
  strip(
    out,
    F,
    [
      [-0.24, 27.5],
      [0.24, 27.5],
    ],
    0.13,
    0.21,
    white,
  );
  ledge(out, 'trim', F, -1.45, 1.45, 16.72, 16.92, 0, 0.26, white);
}
function clock(out, F, detail) {
  const y = 29.15;
  disc(out, 'trim', F, 0, y, 1.12, 0.05, white, detail > 1 ? 16 : 8);
  disc(out, 'dark', F, 0, y, 0.95, 0.09, dial, detail > 1 ? 16 : 8);
  if (detail < 2) return;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    strip(
      out,
      F,
      [
        [0.66 * Math.sin(a), y + 0.66 * Math.cos(a)],
        [0.86 * Math.sin(a), y + 0.86 * Math.cos(a)],
      ],
      0.13,
      0.125,
      ink,
      'dark',
    );
  }
  for (const [a, l] of [
    [-1.05, 0.46],
    [-0.12, 0.7],
  ])
    strip(
      out,
      F,
      [
        [0, y],
        [l * Math.sin(a), y + l * Math.cos(a)],
      ],
      0.1,
      0.14,
      ink,
      'dark',
    );
}

/** Openwork spire on eight ribs, with collar, small lantern, mouldings and cross. */
function openSpire(out, cx, cz, detail) {
  const Y0 = 44.9,
    Y1 = 57.3,
    R0 = 2.45,
    R1 = 0.86,
    turn = Math.PI / 8;
  const vertex = (i, y) => {
    const r = lerp(R0, R1, (y - Y0) / (Y1 - Y0)),
      a = turn + (i * Math.PI) / 4;
    return [cx + r * Math.cos(a), y, cz + r * Math.sin(a)];
  };
  const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
  if (detail < 2) {
    lathe(
      out,
      'trim',
      [cx, cz],
      [
        [Y0, R0, R0],
        [Y1, R1, R1],
      ],
      detail ? 8 : 4,
      shade,
      { rotation: detail ? turn : Math.PI / 4, capTop: false },
    );
  } else {
    const tiers = 8,
      at = (k) => Y0 + (Y1 - Y0) * (1 - (1 - k / tiers) ** 1.25);
    for (let i = 0; i < 8; i++) {
      // Seen from outside the next vertex lies to the left.
      const face = (t, y) => mix(vertex(i + 1, y), vertex(i, y), t);
      const quad = (t0, t1, y0, y1, u0 = t0, u1 = t1) =>
        quad4(out, 'trim', face(t0, y0), face(t1, y0), face(u1, y1), face(u0, y1), white);
      quad(0, 0.2, Y0, Y1);
      quad(0.8, 1, Y0, Y1);
      quad(0.43, 0.57, Y0, Y1);
      for (let k = 0; k < tiers; k++) {
        const y = at(k + 1),
          h = (Y1 - Y0) * 0.032;
        quad(0.2, 0.8, y - h, y);
      }
      for (let k = 0; k < 7; k++) {
        const y = Y0 + 1 + k * 1.65,
          p = vertex(i, y),
          l = Math.hypot(p[0] - cx, p[2] - cz),
          f = (l + 0.3) / l;
        const tip = [cx + (p[0] - cx) * f, y + 0.32, cz + (p[2] - cz) * f],
          up = vertex(i, y + 0.42);
        tri(out, 'trim', p, up, tip, white);
        tri(out, 'trim', up, p, tip, white);
      }
    }
  }
  const n = detail > 1 ? 8 : 4,
    rotation = Math.PI / n;
  lathe(
    out,
    'trim',
    [cx, cz],
    detail > 1
      ? [
          [57.1, 0.9, 0.9],
          [57.35, 1.16, 1.16],
          [57.65, 1.12, 1.12],
          [57.66, 0.7, 0.7],
          [59.2, 0.6, 0.6],
          [59.25, 0.76, 0.76],
          [59.9, 0.48, 0.48],
          [61.1, 0.3, 0.3],
          [61.2, 0.5, 0.5],
          [61.45, 0.5, 0.5],
          [61.6, 0.24, 0.24],
          [61.95, 0.22, 0.22],
          [62.05, 0.36, 0.36],
          [62.25, 0.08, 0.08],
        ]
      : [
          [57.2, 1.1, 1.1],
          [57.7, 1.1, 1.1],
          [57.7, 0.7, 0.7],
          [62.2, 0.2, 0.2],
        ],
    n,
    white,
    { rotation },
  );
  if (detail > 1)
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4,
        F = facade([cx + 0.63 * Math.cos(a), cz + 0.63 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
      rect(out, 'dark', F, -0.1, 0.1, 57.95, 58.95, 0.04, hollow);
    }
  if (!detail) return;
  const F = facade([cx, cz], [1, 0]);
  fbox(out, 'trim', F, -0.07, 0.07, 62.2, 65.15, -0.07, 0.07, white);
  ledge(out, 'trim', F, -0.85, 0.85, 63.98, 64.14, -0.06, 0.06, white);
  if (detail < 2) return;
  for (const [u, y] of [
    [-0.82, 64.06],
    [0.82, 64.06],
    [0, 65.05],
  ])
    fbox(out, 'trim', F, u - 0.15, u + 0.15, y - 0.15, y + 0.15, -0.05, 0.05, white);
}

function towerBody(out, m, detail) {
  const cx = m * XT;
  const face = {
    front: facade([cx, ZA + W], [1, 0]),
    outer: m > 0 ? facade([cx + W, ZA], [0, -1]) : facade([cx - W, ZA], [0, 1]),
    inner: m > 0 ? facade([cx - W, ZA], [0, 1]) : facade([cx + W, ZA], [0, -1]),
    rear: facade([cx, ZA - W], [-1, 0]),
  };
  const F4 = [face.front, face.outer, face.inner, face.rear];
  if (!detail) {
    abox(out, 'wall', [cx - 4.2, FOOT, ZA - 4.2], [cx + 4.2, 37.6, ZA + 4.2], cream, {
      bottom: false,
    });
    lathe(
      out,
      'trim',
      [cx, ZA],
      [
        [37.6, 3.1, 3.1],
        [44.9, 3, 3],
      ],
      8,
      white,
      { rotation: Math.PI / 8 },
    );
    for (const F of F4.slice(0, 2)) {
      disc(
        out,
        'dark',
        facade([F.P(0, 0, 0.36)[0], F.P(0, 0, 0.36)[2]], F.along),
        0,
        29.15,
        1.05,
        0.04,
        dial,
        6,
      );
      rect(out, 'dark', F, -1, 1, 19.05, 24.6, 0.4, glass);
    }
    for (const F of F4) rect(out, 'dark', F, -2.3, 2.3, 32.9, 36.6, 0.4, hollow);
    for (const sx of sides)
      for (const sz of sides) pinnacle(out, cx + sx * 3.3, ZA + sz * 3.3, 37.6, 40, 45.9, 0.85, 0);
    openSpire(out, cx, ZA, 0);
    return;
  }
  // Shaft up to the floor of the belfry, then the open belfry and its roof.
  for (const F of F4) {
    rect(out, 'wall', F, -W, W, FOOT, 32.8, 0, cream);
    ledge(out, 'trim', F, -IN, IN, 32.55, 32.85, -0.1, 0.34, white);
    rect(out, 'wall', F, -IN, IN, 36.4, 37, -0.02, cream);
    ledge(out, 'trim', F, -IN, IN, 36.95, 37.25, -0.3, 0.24, white);
    arcade(out, F, -IN, IN, 5, 32.85, 35.35, 0.95, 36.45, 0, detail);
    parapet(
      out,
      F,
      -IN,
      IN,
      37.25,
      38.2,
      0.16,
      6,
      detail,
      F === face.front || F === face.outer ? 0.75 : 0,
    );
  }
  abox(out, 'wall', [cx - W, 32.5, ZA - W], [cx + W, 32.8, ZA + W], recess, { bottom: false });
  abox(out, 'wall', [cx - W, 36.9, ZA - W], [cx + W, 37.25, ZA + W], recess);
  // The stair in the middle of the belfry.
  if (detail > 1)
    abox(out, 'wall', [cx - 0.9, 32.8, ZA - 0.9], [cx + 0.9, 36.9, ZA + 0.9], cream, {
      bottom: false,
    });

  // Corner piers in three steps, each step under a small gable on both outer faces.
  const steps = [
    [FOOT, 23.6, 4.45],
    [23.6, 32.7, 4.24],
    [32.7, 39.2, 4.08],
  ];
  for (const F of [face.front, face.rear])
    for (const s of sides) {
      const G = (s > 0 === (F === face.front)) === m > 0 ? face.outer : face.inner;
      const side = sides.find((q) => {
        const a = F.P(s * 3.4, 0, 0),
          b = G.P(q * W, 0, 0);
        return Math.hypot(a[0] - b[0], a[2] - b[2]) < 1;
      });
      steps.forEach(([y0, y1, o], k) => {
        const p = F.P(s * IN, 0, IN - W),
          q = F.P(s * o, 0, o - W);
        abox(
          out,
          'wall',
          [Math.min(p[0], q[0]), y0, Math.min(p[2], q[2])],
          [Math.max(p[0], q[0]), y1, Math.max(p[2], q[2])],
          cream,
          { bottom: false },
        );
        const w = o - IN,
          c = (o + IN) / 2;
        for (const [H, t] of [
          [F, s],
          [G, side],
        ]) {
          if (k === 2) {
            const g = w / 2 + 0.12,
              e = o - W + 0.1;
            tri(
              out,
              'trim',
              H.P(t * c - g, 39, e),
              H.P(t * c + g, 39, e),
              H.P(t * c, 40.3, e - 0.12),
              white,
            );
          } else if (detail > 1 || !k)
            gablet(out, H, t * c, w + 0.24, y1 - 0.15, y1 + 1.35, 0, o - W + 0.12, detail);
          if (detail < 2) continue;
          const base = k ? y0 : H === F ? TERRACE : FOOT;
          for (const e of [0.18, 0.5, 0.82])
            strip(
              out,
              H,
              [
                [t * (IN + w * e), base],
                [t * (IN + w * e), y1 - 0.35],
              ],
              0.13,
              o - W + 0.05,
              white,
            );
        }
      });
      const [x, , z] = F.P(s * 3.3, 0, 3.3 - W);
      if (detail > 1) {
        lathe(
          out,
          'trim',
          [x, z],
          [
            [39.2, 1.17, 1.17],
            [40.9, 0.82, 0.82],
            [41, 1.02, 1.02],
            [42, 0.58, 0.58],
          ],
          4,
          white,
          { capTop: false },
        );
        pinnacle(out, x, z, 41.4, 42.9, 45.95, 0.5, detail);
      } else pinnacle(out, x, z, 39.2, 40.6, 45.95, 0.8, detail);
    }

  for (const F of [face.front, face.outer]) {
    lancets(out, F, detail);
    clock(out, F, detail);
  }
  const flank = face.outer;
  ledge(out, 'trim', flank, -IN, IN, 13.15, 13.45, 0, 0.3, white);
  disc(out, 'trim', flank, 0, 8.4, 0.8, 0.05, white, detail > 1 ? 12 : 6);
  disc(out, 'dark', flank, 0, 8.4, 0.55, 0.09, glass, detail > 1 ? 12 : 6);
  if (detail > 1) {
    pendants(out, flank, -IN, IN, 7, 11.7, 13.15, 0.05);
    for (const t of sides) gablet(out, flank, t * 3.45, 2.2, 13.3, 14.9, 0.5, 0.72, detail);
  }
  lancets(out, face.rear, Math.min(detail, 1));
  if (detail > 1)
    for (const F of [face.front, face.outer]) pendants(out, F, -IN, IN, 7, 31.2, 32.55, 0.05);

  // Eight-sided lantern stage.
  const R = 3.05,
    apothem = R * Math.cos(Math.PI / 8),
    half = R * Math.sin(Math.PI / 8);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      F = facade(
        [cx + apothem * Math.cos(a), ZA + apothem * Math.sin(a)],
        [Math.sin(a), -Math.cos(a)],
      );
    rect(out, 'trim', F, -half, half, 37.2, 43.4, 0, white);
    pane(
      out,
      'dark',
      F,
      outline(0, 38.3, 41.3, pointedArch(0.72, 1.5, detail > 1 ? 3 : 1)),
      0.05,
      hollow,
    );
    if (detail < 2) {
      rect(out, 'trim', F, -half, half, 43.4, 45.2, 0, white);
      continue;
    }
    strip(
      out,
      F,
      [
        [0, 38.3],
        [0, 41.6],
      ],
      0.12,
      0.1,
      white,
    );
    strip(
      out,
      F,
      [
        [-0.85, 41.1],
        [-0.45, 42.35],
        [0, 42.95],
        [0.45, 42.35],
        [0.85, 41.1],
      ],
      0.16,
      0.1,
      white,
    );
    ledge(out, 'trim', F, -half - 0.05, half + 0.05, 43.3, 43.55, 0, 0.14, white);
    for (const t of sides) {
      pane(
        out,
        'trim',
        F,
        [
          [t * half * 0.5 - half * 0.5, 43.5],
          [t * half * 0.5 + half * 0.5, 43.5],
          [t * half * 0.5 + half * 0.5, 45],
          [t * half * 0.5, 45.95],
          [t * half * 0.5 - half * 0.5, 45],
        ],
        -0.04,
        white,
      );
      pane(
        out,
        'trim',
        F,
        outline(t * half * 0.5, 43.75, 44.6, pointedArch(0.36, 0.6, 1)),
        0,
        shade,
      );
    }
  }
  lathe(
    out,
    'trim',
    [cx, ZA],
    [
      [44.95, 2.9, 2.9],
      [44.96, 2.3, 2.3],
    ],
    8,
    shade,
    { rotation: Math.PI / 8, capTop: false },
  );
  for (let i = 0; i < 8; i++) {
    const a = Math.PI / 8 + (i * Math.PI) / 4;
    pinnacle(
      out,
      cx + 3.4 * Math.cos(a),
      ZA + 3.4 * Math.sin(a),
      37.25,
      44.6,
      48.15,
      0.34,
      detail,
      a,
      true,
    );
  }
  openSpire(out, cx, ZA, detail);
}

/** Tracery of the great rose: 8 petals round a ring, 16 long ones, 16 cells at the rim. */
function rose(out, F, d, detail) {
  const y = 19.45,
    R = 3.72;
  disc(out, 'trim', F, 0, y, 4.05, d + 0.03, white, detail > 1 ? 32 : 12);
  disc(out, 'dark', F, 0, y, R, d + 0.08, glass, detail > 1 ? 32 : 12);
  const at = (r, a) => [r * Math.sin(a), y + r * Math.cos(a)];
  if (detail < 2) {
    if (detail)
      for (let i = 0; i < 8; i++)
        strip(
          out,
          F,
          [at(0.4, (i * Math.PI) / 4), at(R, (i * Math.PI) / 4)],
          0.22,
          d + 0.12,
          tracery,
        );
    return;
  }
  const D = d + 0.13;
  hoop(out, F, 0, y, 0.34, 0.13, D, tracery, 8);
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) * Math.PI) / 4,
      g = Math.PI / 8;
    strip(
      out,
      F,
      [
        at(0.4, a - g),
        at(0.78, a - g * 0.98),
        at(1.18, a - g * 0.5),
        at(1.22, a),
        at(1.18, a + g * 0.5),
        at(0.78, a + g * 0.98),
      ],
      0.11,
      D,
      tracery,
    );
  }
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8,
      g = Math.PI / 16;
    strip(out, F, [at(1.15, a), at(2.35, a)], 0.11, D, tracery);
    // Heads of the long petals.
    strip(
      out,
      F,
      [
        at(2.05, a),
        at(2.5, a + g * 0.35),
        at(2.62, a + g),
        at(2.5, a + g * 1.65),
        at(2.05, a + 2 * g),
      ],
      0.11,
      D,
      tracery,
    );
    // Cells between them, open to the rim.
    strip(
      out,
      F,
      [
        at(2.3, a),
        at(2.75, a - g * 0.62),
        at(3.2, a - g * 0.55),
        at(3.45, a),
        at(3.2, a + g * 0.55),
        at(2.75, a + g * 0.62),
        at(2.3, a),
      ],
      0.1,
      D,
      tracery,
    );
    strip(out, F, [at(2.62, a + g), at(3.1, a + g), at(R, a + g * 0.72)], 0.1, D, tracery);
    strip(out, F, [at(3.1, a + g), at(R, a + g * 1.28)], 0.1, D, tracery);
  }
}

function statue(out, x, z, y0, h, color, dir, detail) {
  const k = h / 3.4,
    n = detail > 1 ? 6 : 4;
  lathe(
    out,
    'trim',
    [x, z],
    detail > 1
      ? [
          [y0, 0.55 * k, 0.5 * k],
          [y0 + 1.5 * k, 0.42 * k, 0.4 * k],
          [y0 + 2.45 * k, 0.52 * k, 0.36 * k],
          [y0 + 2.8 * k, 0.16 * k, 0.16 * k],
          [y0 + 3 * k, 0.24 * k, 0.26 * k],
          [y0 + 3.3 * k, 0.2 * k, 0.22 * k],
          [y0 + h, 0, 0],
        ]
      : [
          [y0, 0.5 * k, 0.5 * k],
          [y0 + 2.5 * k, 0.45 * k, 0.4 * k],
          [y0 + h, 0, 0],
        ],
    n,
    color,
    { capTop: false },
  );
  if (detail < 2 || !dir) return;
  // The raised arm.
  const F = facade([x, z], dir);
  fbox(out, 'trim', F, 0.3 * k, 1.05 * k, y0 + 2.35 * k, y0 + 2.6 * k, -0.12 * k, 0.12 * k, color);
  fbox(out, 'trim', F, 0.95 * k, 1.17 * k, y0 + 2.5 * k, y0 + 3.05 * k, -0.1 * k, 0.1 * k, color);
}

/** Bay between the towers: deep arch with the rose, open gallery, balustrade. */
function centre(out, detail) {
  const F = facade([0, ZT], [1, 0]),
    U = 5.05,
    back = -1.25,
    spring = 19.6;
  const head = roundArch(4.72, detail > 1 ? 14 : 6).map(([u, y]) => [u, y * 1.12]);
  if (!detail) {
    abox(out, 'wall', [-U, FOOT, ZA - W], [U, 31.4, ZT], cream, { bottom: false });
    disc(out, 'dark', F, 0, 19.45, 3.72, 0.05, glass, 8);
    rect(out, 'dark', F, -4.8, 4.8, 26, 29.8, 0.05, shade);
    return;
  }
  spandrel(out, 'wall', F, 0, spring, head, -U, U, 25.9, 0, cream);
  for (const s of sides) {
    const p = [s * 4.72, s * U].sort((a, b) => a - b);
    rect(out, 'wall', F, p[0], p[1], TERRACE, spring, 0, cream);
  }
  reveal(
    out,
    'wall',
    F,
    [[-4.72, TERRACE], ...head.map(([u, y]) => [u, spring + y]), [4.72, TERRACE]],
    back,
    0,
    recess,
  );
  rect(out, 'wall', F, -4.75, 4.75, TERRACE, 25.2, back, cream);
  rose(out, F, back, detail);
  strip(
    out,
    F,
    head.map(([u, y]) => [u * 1.03, spring + y * 1.025]),
    0.3,
    0.1,
    white,
  );
  if (detail > 1)
    for (const s of sides)
      fbox(out, 'trim', F, s * 4.85 - 0.2, s * 4.85 + 0.2, spring - 0.9, spring, -0.3, 0.2, white);
  // Gallery with its rear wall, boarded, and one dark door.
  ledge(out, 'trim', F, -U, U, 25.62, 25.95, -1.9, 0.32, white);
  rect(out, 'wall', F, -U, U, 25.9, 30.4, -1.85, recess);
  rect(out, 'dark', F, 0.05, 0.9, 25.95, 28.6, -1.8, black);
  arcade(out, F, -U + 0.05, U - 0.05, 11, 25.95, 28.75, 0.95, 30.35, 0.05, detail, 0.09);
  ledge(out, 'trim', F, -U, U, 30.3, 30.62, -1.9, 0.3, white);
  parapet(out, F, -U, U, 30.62, 31.5, 0.2, 11, detail, 1.35);
  abox(out, 'wall', [-U, 25.9, ZA - W], [U, 30.6, ZT - 1.85], cream, { bottom: false });
  if (detail > 1) statue(out, 0, ZT - 0.15, 31.3, 2.3, figure, [-1, 0], detail);
}

/** Portal with stepped orders in the front wall of the porch. */
function portal(out, F, u, orders, spring, rise, n) {
  orders.forEach(([h, d, color], k) => {
    const next = orders[k + 1],
      f = h / orders[0][0],
      pts = pointedArch(h, rise * f, n).map(([a, b]) => [u + a, spring + b]);
    const line = [[u - h, 0], ...pts, [u + h, 0]];
    const deep = next ? next[1] : d - 0.5;
    // Jambs of the lower part are red stone, the arches above ochre.
    line.slice(0, -1).forEach((p, i) => {
      const jamb = i === 0 || i === line.length - 2;
      quad4(
        out,
        'stone',
        F.P(...p, d),
        F.P(...line[i + 1], d),
        F.P(...line[i + 1], deep),
        F.P(...p, deep),
        jamb ? (k % 2 ? red : plinth) : color,
      );
    });
    if (!next) return;
    const inner = [
      [u - next[0], 0],
      ...pointedArch(next[0], rise * (next[0] / orders[0][0]), n).map(([a, b]) => [
        u + a,
        spring + b,
      ]),
      [u + next[0], 0],
    ];
    line.slice(0, -1).forEach((p, i) => {
      const jamb = i === 0 || i === line.length - 2;
      quad4(
        out,
        'stone',
        F.P(...inner[i], deep),
        F.P(...inner[i + 1], deep),
        F.P(...line[i + 1], deep),
        F.P(...p, deep),
        jamb ? (k % 2 ? ochre : red) : k % 2 ? umber : ochre,
      );
    });
  });
}

function porch(out, detail) {
  const F = facade([0, ZP], [1, 0]),
    X = 13.1,
    depth = ZP - ZT;
  const A = 5.05,
    RISE = 6.9,
    SPRING = 4.15;
  if (!detail) {
    abox(out, 'wall', [-X, FOOT, ZT], [X, 14.4, ZP], cream, { bottom: false });
    pane(out, 'stone', F, outline(0, 0, SPRING, pointedArch(A, RISE, 2)), 0.05, umber);
    rect(out, 'dark', F, -2.3, 2.3, 0, 4, 0.1, black);
    for (const s of sides) rect(out, 'stone', F, s * 9.4 - 2, s * 9.4 + 2, 0, 6.5, 0.05, umber);
    return;
  }
  // Front wall round the three portals.
  const n = detail > 1 ? 5 : 2,
    fine = detail > 1 ? 7 : 2;
  const great = pointedArch(A, RISE, fine),
    small = pointedArch(2.25, 3.7, n);
  spandrel(out, 'wall', F, 0, SPRING, great, -6.6, 6.6, 13.2, 0, cream);
  for (const s of sides) {
    const c = s * 9.4;
    const [a, b] = s > 0 ? [6.6, X] : [-X, -6.6];
    spandrel(out, 'wall', F, c, SPRING, small, a, b, 13.2, 0, cream);
    const [p, q] = s > 0 ? [A, c - 2.25] : [c + 2.25, -A];
    rect(out, 'stone', F, p, q, FOOT, SPRING, 0, red);
    const [r, t] = s > 0 ? [c + 2.25, X] : [-X, c - 2.25];
    rect(out, 'stone', F, r, t, FOOT, SPRING, 0, red);
  }
  const O = [A, 4.56, 4.08, 3.6, 3.12, 2.66];
  portal(
    out,
    F,
    0,
    (detail > 1 ? O : [A, 3.8, 2.66]).map((h, i, l) => [
      h,
      (-depth * i) / l.length,
      i % 2 ? umber : ochre,
    ]),
    SPRING,
    RISE,
    fine,
  );
  const D = -depth - 0.02;
  pane(
    out,
    'stone',
    F,
    outline(0, SPRING - 0.5, SPRING, pointedArch(2.7, 3.7, fine)),
    D + 0.2,
    tympanum,
  );
  rect(out, 'dark', F, -2.7, 2.7, 0, SPRING - 0.5, D + 0.2, black);
  for (const u of [-2.45, 0, 2.45])
    ledge(
      out,
      'stone',
      F,
      u - 0.18,
      u + 0.18,
      0,
      SPRING - 0.45,
      D + 0.2,
      D + 0.42,
      tympanum,
      false,
    );
  if (detail > 1) {
    fbox(out, 'stone', F, -2.7, 2.7, SPRING - 0.5, SPRING - 0.1, D + 0.2, D + 0.34, tympanum);
    for (const s of sides) {
      strip(
        out,
        F,
        [
          [s * 2.3, 4.5],
          [s * 1.5, 5.6],
          [s * 0.35, 4.6],
        ],
        0.12,
        D + 0.25,
        umber,
        'stone',
      );
      strip(
        out,
        F,
        [
          [s * 1.35, 5.65],
          [s * 0.75, 7],
        ],
        0.12,
        D + 0.25,
        umber,
        'stone',
      );
    }
    hoop(out, F, 0, 6.3, 0.62, 0.12, D + 0.25, umber, 8, 'stone');
    strip(
      out,
      F,
      great.map(([a, b]) => [a * 1.03, SPRING + b * 1.015]),
      0.3,
      0.12,
      white,
    );
    // Fine upright lines that hang from the frieze.
    for (let i = -7; i <= 7; i++) {
      const u = i * 0.72,
        R = (RISE * RISE + A * A) / (2 * A),
        e = Math.abs(u),
        y = SPRING + Math.sqrt(Math.max(0, R * R - (e + R - A) ** 2));
      strip(
        out,
        F,
        [
          [u, Math.min(y + 0.35, 11.6)],
          [u, 12.2],
        ],
        0.07,
        0.05,
        white,
      );
    }
  }
  for (const s of sides) {
    const c = s * 9.4;
    portal(
      out,
      F,
      c,
      (detail > 1 ? [2.25, 1.85, 1.45] : [2.25, 1.45]).map((h, i, l) => [
        h,
        (-depth * i) / l.length,
        i % 2 ? umber : ochre,
      ]),
      SPRING,
      3.7,
      n,
    );
    pane(out, 'stone', F, outline(c, 0, SPRING, pointedArch(1.5, 2.4, n)), D + 0.3, tympanum);
    rect(out, 'dark', F, c - 1.02, c + 1.02, 0, 3.75, D + 0.36, black);
    if (detail > 1)
      strip(
        out,
        F,
        small.map(([a, b]) => [c + a * 1.05, SPRING + b * 1.03]),
        0.24,
        0.12,
        white,
      );
    disc(out, 'trim', F, c, 10.25, 0.86, 0.05, white, detail > 1 ? 12 : 6);
    disc(out, 'dark', F, c, 10.25, 0.58, 0.09, glass, detail > 1 ? 12 : 6);
  }
  // Frieze, cornice and balustrade.
  const bays = [
    [-12.15, -6.55],
    [-5.45, 5.45],
    [6.55, 12.15],
  ];
  ledge(out, 'trim', F, -X, X, 13.15, 13.45, -0.5, 0.3, white);
  for (const [a, b] of bays) {
    const k = Math.round((b - a) / 0.93);
    parapet(out, F, a, b, 13.45, 14.5, 0.2, k, detail, 1.35);
    if (detail < 2) continue;
    const p = (b - a) / k;
    for (let i = 0; i < k; i++) {
      strip(
        out,
        F,
        [
          [a + i * p, 12.1],
          [a + (i + 1) * p, 13.1],
        ],
        0.08,
        0.05,
        white,
      );
      strip(
        out,
        F,
        [
          [a + (i + 1) * p, 12.1],
          [a + i * p, 13.1],
        ],
        0.08,
        0.055,
        white,
      );
      if (Math.abs((a + b) / 2) > 1)
        strip(
          out,
          F,
          [
            [a + i * p, 11.4],
            [a + i * p, 12.1],
          ],
          0.07,
          0.05,
          white,
        );
    }
  }
  // Roof terrace and the short returns beside the towers.
  abox(out, 'wall', [-X, 13, ZT - 0.5], [X, TERRACE, ZP - 0.1], sheet, { bottom: false });
  for (const s of sides) {
    const G = s > 0 ? facade([X, (ZP + ZT) / 2], [0, -1]) : facade([-X, (ZP + ZT) / 2], [0, 1]);
    rect(out, 'wall', G, -depth / 2, depth / 2, FOOT, 13.2, 0, cream);
    parapet(out, G, -depth / 2, depth / 2, 13.45, 14.5, 0.1, 2, detail);
  }
  // Four porch buttresses with statue niches at their feet and tall pinnacles.
  for (const u of [-12.7, -6, 6, 12.7]) {
    ledge(out, 'wall', F, u - 0.5, u + 0.5, FOOT, 14.3, 0, 0.55, cream, false);
    ledge(out, 'stone', F, u - 0.82, u + 0.82, FOOT, 1.9, 0, 0.95, plinth, false);
    ledge(out, 'stone', F, u - 0.7, u + 0.7, 1.9, 4.9, 0, 0.78, red, false);
    tri(out, 'stone', F.P(u - 0.82, 4.85, 0.8), F.P(u + 0.82, 4.85, 0.8), F.P(u, 6.5, 0.8), red);
    quad4(
      out,
      'stone',
      F.P(u + 0.82, 4.85, 0.8),
      F.P(u + 0.82, 4.85, 0),
      F.P(u, 6.5, 0),
      F.P(u, 6.5, 0.8),
      red,
    );
    quad4(
      out,
      'stone',
      F.P(u - 0.82, 4.85, 0),
      F.P(u - 0.82, 4.85, 0.8),
      F.P(u, 6.5, 0.8),
      F.P(u, 6.5, 0),
      red,
    );
    const [x, , z] = F.P(u, 0, 0.15);
    if (detail < 2) {
      pinnacle(out, x, z, 14.3, 15.8, 19.65, 0.6, detail);
      continue;
    }
    pane(out, 'stone', F, outline(u, 2.1, 4.4, pointedArch(0.44, 0.8, 2)), 0.82, umber);
    const [sx, , sz] = F.P(u, 0, 0.92);
    lathe(
      out,
      'stone',
      [sx, sz],
      [
        [2.1, 0.26, 0.2],
        [2.35, 0.17, 0.14],
        [3.75, 0.22, 0.16],
        [4.35, 0, 0],
      ],
      5,
      gold,
      { capTop: false },
    );
    strip(
      out,
      F,
      [
        [u - 0.86, 4.85],
        [u, 6.6],
        [u + 0.86, 4.85],
      ],
      0.13,
      0.86,
      white,
    );
    for (const e of [-0.34, 0, 0.34])
      strip(
        out,
        F,
        [
          [u + e, 6.6 - Math.abs(e)],
          [u + e, 14],
        ],
        0.12,
        0.6,
        white,
      );
    gablet(out, F, u, 1.2, 9.7, 10.9, 0.5, 0.68, detail);
    gablet(out, F, u, 1.24, 14.2, 15.4, 0, 0.7, detail);
    lathe(
      out,
      'trim',
      [x, z],
      [
        [14.3, 0.72, 0.72],
        [15.6, 0.64, 0.64],
        [15.7, 0.8, 0.8],
        [16.5, 0.42, 0.42],
      ],
      4,
      white,
      { capTop: false },
    );
    pinnacle(out, x, z, 16.1, 16.9, 19.7, 0.4, detail);
  }
  // Dark stone foot between the doors and two steps in front.
  if (detail > 1)
    for (const s of sides)
      for (const [a, b] of [
        [A, 5.2],
        [6.8, 7.15],
        [11.65, 11.9],
      ])
        ledge(
          out,
          'stone',
          F,
          Math.min(s * a, s * b),
          Math.max(s * a, s * b),
          FOOT,
          1.7,
          0,
          0.25,
          plinth,
          false,
        );
  fbox(out, 'stone', F, -5, 5, FOOT, 0.16, -depth, 1.5, paving);
  fbox(out, 'stone', F, -13.1, 13.1, FOOT, 0.05, -depth, 1.9, paving);
}

// Plan of the aisles and of the taller middle vessel, right half from front to back.
const OUTER = [
  [13.3, 35.6],
  [13.3, 3.8],
  [28, 3.8],
  [35.3, -3.9],
  [35.3, -15.1],
  [28, -22.8],
  [13.3, -22.8],
  [13.3, -36],
  [5, -45.6],
];
const VESSEL = [
  [6.6, 35.6],
  [6.6, ZC + 6.6],
  [25.1, ZC + 6.6],
  [28.6, ZC + 2.8],
  [28.6, ZC - 2.8],
  [25.1, ZC - 6.6],
  [6.6, ZC - 6.6],
  [6.6, -33.5],
  [2.6, -38.8],
];
/** Closed path from the right front round the apse to the left front. */
const whole = (half) => [
  ...half,
  ...half
    .slice()
    .reverse()
    .map(([x, z]) => [-x, z]),
];

/** Pointed window of the upper walls in its deep pale recess. */
function clerestory(out, F, u, detail, w = 1) {
  if (detail > 1) {
    pane(out, 'wall', F, outline(u, LEAN + 0.1, 19.4, pointedArch(1.5 * w, 4.5, 3)), 0.03, blush);
    pane(out, 'dark', F, outline(u, 17.1, 20.2, pointedArch(0.92 * w, 2.2, 3)), 0.07, glass);
  } else pane(out, 'dark', F, outline(u, 17.1, 20.2, pointedArch(1 * w, 2.4, 1)), 0.06, glass);
}

function vessels(out, detail) {
  const outer = whole(OUTER),
    inner = whole(VESSEL);
  for (let i = 0; i + 1 < outer.length; i++) {
    const a = outer[i],
      b = outer[i + 1],
      c = inner[i],
      d = inner[i + 1];
    const F = wallFace(a, b),
      G = wallFace(c, d);
    rect(out, 'wall', F, 0, F.length, FOOT, AISLE, 0, cream);
    rect(out, 'wall', G, 0, G.length, 14, EAVE, 0, cream);
    const p = ([x, z], y) => [x, y, z];
    tri(out, 'roof', p(a, AISLE), p(b, AISLE), p(d, LEAN), tile);
    tri(out, 'roof', p(a, AISLE), p(d, LEAN), p(c, LEAN), tile);
    if (!detail) continue;
    ledge(out, 'trim', F, 0, F.length, AISLE - 0.35, AISLE + 0.05, -0.1, 0.22, white);
    ledge(out, 'trim', G, 0, G.length, EAVE - 0.4, EAVE + 0.05, -0.1, 0.3, white);
    // Windows by bay; the straight runs count from the transept corners.
    const run = G.length;
    let us = [],
      step = 5.65;
    if (run > 30) {
      const flip = i > 8;
      us = Array.from({ length: 6 }, (_, k) => (flip ? 2.9 + k * step : run - 2.9 - k * step));
    } else if (run > 17) us = [0, 1, 2].map((k) => (run * (k + 0.5)) / 3);
    else us = [run / 2];
    for (const u of us) clerestory(out, G, u, detail, run < 5.5 ? 0.8 : 1);
    if (detail < 2) continue;
    const posts = us.length > 1 ? us.slice(1).map((u, k) => (u + us[k]) / 2) : [];
    for (const u of [...posts, 0.25, run - 0.25])
      ledge(out, 'wall', G, u - 0.24, u + 0.24, 14.5, EAVE - 0.4, 0, 0.2, cream, false);
    const m = Math.max(1, Math.round(F.length / 5.65));
    for (let k = 0; k < m; k++) {
      const u = (F.length * (k + 0.5)) / m;
      if (F.length > 30 && (i > 8 ? k === m - 1 : k === 0)) continue;
      pane(out, 'dark', F, outline(u, 4.2, 7.9, pointedArch(0.8, 1.7, 2)), 0.05, glass);
      if (k)
        ledge(
          out,
          'wall',
          F,
          (F.length * k) / m - 0.35,
          (F.length * k) / m + 0.35,
          FOOT,
          AISLE - 0.35,
          0,
          0.4,
          cream,
          false,
        );
    }
  }
  // Low roofs of the middle vessels, hipped over the polygonal ends.
  const roof = (...pts) => {
    const [a, b, c] = pts,
      u = b.map((v, i) => v - a[i]),
      w = c.map((v, i) => v - a[i]);
    const up = u[2] * w[0] - u[0] * w[2];
    fan(out, 'roof', up > 0 ? pts : pts.slice().reverse(), tile);
  };
  const o = 0.3,
    E = EAVE + 0.02,
    h = 6.6 + o;
  for (const s of sides) {
    roof([s * h, E, 35.6], [s * h, E, ZC], [0, RIDGE, ZC], [0, RIDGE, 35.6]);
    roof([s * h, E, ZC], [s * h, E, -33.4], [0, RIDGE, -33.4], [0, RIDGE, ZC]);
    roof([s * h, E, -33.4], [s * 2.7, E, -39.1], [0, RIDGE, -33.4]);
    for (const t of sides) {
      roof([0, E, ZC + t * h], [s * 25.1, E, ZC + t * h], [s * 25.1, RIDGE, ZC], [0, RIDGE, ZC]);
      roof([s * 25.1, E, ZC + t * h], [s * 28.9, E, ZC + t * 2.9], [s * 25.1, RIDGE, ZC]);
    }
    roof([s * 28.9, E, ZC - 2.9], [s * 28.9, E, ZC + 2.9], [s * 25.1, RIDGE, ZC]);
  }
  roof([-2.7, E, -39.1], [2.7, E, -39.1], [0, RIDGE, -33.4]);
}

/** Eight-sided tower over the crossing: two stages, stepped cupola, lantern and statue. */
function crossing(out, detail) {
  const turn = Math.PI / 8,
    c = [0, ZC],
    n = 8;
  const ring = (R) => {
    const apothem = R * Math.cos(turn);
    return Array.from({ length: 8 }, (_, i) => {
      const a = (i * Math.PI) / 4;
      return facade(
        [apothem * Math.cos(a), ZC + apothem * Math.sin(a)],
        [Math.sin(a), -Math.cos(a)],
      );
    });
  };
  const half = (R) => R * Math.sin(turn);
  const L = 7.15,
    U = 5.85;
  if (!detail) {
    lathe(
      out,
      'wall',
      c,
      [
        [24, L, L],
        [31.3, L, L],
        [31.3, U, U],
        [36.4, U, U],
        [36.6, 4.6, 4.6],
        [40.8, 2.1, 2.1],
        [44.8, 1.9, 1.9],
        [48.8, 0.6, 0.6],
        [52.7, 0.3, 0.3],
      ],
      8,
      white,
      { rotation: turn },
    );
    return;
  }
  for (const [i, F] of ring(L).entries()) {
    const w = half(L);
    rect(out, 'wall', F, -w, w, 25, 31.2, 0, cream);
    ledge(out, 'trim', F, -w - 0.06, w + 0.06, 31, 31.25, -1.4, 0.22, white);
    parapet(out, F, -w, w, 31.25, 31.95, 0.08, 5, detail);
    if (detail > 1) ledge(out, 'trim', F, -w - 0.04, w + 0.04, 27.45, 27.7, 0, 0.14, white);
    for (const u of [-0.85, 0.85]) {
      pane(
        out,
        'dark',
        F,
        outline(u, 27.95, 29.3, pointedArch(0.36, 0.72, detail > 1 ? 2 : 1)),
        0.05,
        glass,
      );
      if (detail > 1) gablet(out, F, u, 1.25, 29.75, 31.6, 0.1, 0.26, 1);
    }
    const a = turn + (i * Math.PI) / 4;
    pinnacle(out, 7.3 * Math.cos(a), ZC + 7.3 * Math.sin(a), 25, 32.8, 35.7, 0.46, detail, a, true);
  }
  for (const [i, F] of ring(U).entries()) {
    const w = half(U);
    rect(out, 'wall', F, -w, w, 31.2, 35.9, 0, cream);
    ledge(out, 'trim', F, -w - 0.05, w + 0.05, 35.7, 35.95, 0, 0.2, white);
    parapet(out, F, -w, w, 35.95, 36.6, 0.08, 4, detail);
    if (detail > 1) {
      pane(out, 'trim', F, outline(0, 31.4, 33, pointedArch(1.22, 1.75, 3)), 0.04, white);
      pane(out, 'dark', F, outline(0, 31.6, 33, pointedArch(0.98, 1.45, 3)), 0.08, glass);
      strip(
        out,
        F,
        [
          [0, 31.6],
          [0, 33.3],
        ],
        0.12,
        0.12,
        white,
      );
      for (const s of sides)
        strip(
          out,
          F,
          [
            [s * 0.95, 32.95],
            [s * 0.5, 33.6],
            [s * 0.03, 32.95],
          ],
          0.09,
          0.115,
          white,
        );
      hoop(out, F, 0, 33.85, 0.27, 0.09, 0.12, white, 6);
      gablet(out, F, 0, 2.9, 34.1, 38.4, 0.02, 0.24, detail, white);
      hoop(out, F, 0, 35.6, 0.42, 0.1, 0.31, shade, 6);
    } else {
      pane(out, 'dark', F, outline(0, 31.6, 33, pointedArch(0.98, 1.45, 1)), 0.06, glass);
      tri(out, 'trim', F.P(-1.4, 35.9, 0.2), F.P(1.4, 35.9, 0.2), F.P(0, 38.4, 0.2), white);
    }
    const a = turn + (i * Math.PI) / 4;
    pinnacle(out, 6.15 * Math.cos(a), ZC + 6.15 * Math.sin(a), 31.2, 38, 41.6, 0.5, detail, a);
  }
  lathe(
    out,
    'trim',
    c,
    detail > 1
      ? [
          [36.1, 5.5, 5.5],
          [36.15, 4.75, 4.75],
          [37.9, 4.2, 4.2],
          [37.95, 4, 4],
          [39.4, 3.05, 3.05],
          [39.45, 2.85, 2.85],
          [40.8, 2.25, 2.25],
          [40.95, 2.25, 2.25],
          [41, 2, 2],
          [44.3, 1.95, 1.95],
          [44.35, 2.12, 2.12],
          [44.8, 2.1, 2.1],
          [44.85, 1.62, 1.62],
          [48.3, 0.58, 0.58],
          [48.4, 0.86, 0.86],
          [48.75, 0.62, 0.62],
          [49, 0.62, 0.62],
          [49.1, 0.86, 0.86],
          [49.35, 0.86, 0.86],
        ]
      : [
          [36.1, 5.5, 5.5],
          [36.15, 4.75, 4.75],
          [39.4, 3.05, 3.05],
          [40.9, 2.1, 2.1],
          [44.8, 2, 2],
          [48.4, 0.6, 0.6],
          [49.3, 0.8, 0.8],
        ],
    n,
    white,
    { rotation: turn },
  );
  for (const [i, F] of ring(2.02).entries()) {
    if (detail > 1) {
      for (const u of [-0.24, 0.24])
        rect(out, 'dark', F, u - 0.13, u + 0.13, 42.2, 43.8, 0.05, hollow);
      tri(out, 'trim', F.P(-0.6, 44.5, 0.12), F.P(0.6, 44.5, 0.12), F.P(0, 45.7, 0.12), white);
      const a = turn + (i * Math.PI) / 4;
      for (const y of [45.7, 46.6, 47.5]) {
        const r = lerp(1.62, 0.58, (y - 44.85) / 3.45),
          p = (q, h) => [q * Math.cos(a), h, ZC + q * Math.sin(a)];
        tri(out, 'trim', p(r, y), p(r - 0.13, y + 0.4), p(r + 0.25, y + 0.3), white);
      }
    } else rect(out, 'dark', F, -0.35, 0.35, 42.2, 43.8, 0.05, hollow);
    const a = turn + (i * Math.PI) / 4;
    if (detail > 1)
      pinnacle(out, 2.12 * Math.cos(a), ZC + 2.12 * Math.sin(a), 41, 44.6, 46.4, 0.2, 1, a);
  }
  statue(out, 0, ZC, 49.35, 3.4, robe, [0, 1], detail);
}

const wrap = (detail, maxTriangles) =>
  layered(
    outward(
      (out) => {
        vessels(out, detail);
        crossing(out, detail);
        centre(out, detail);
        porch(out, detail);
        for (const m of sides) towerBody(out, m, detail);
      },
      { grade: FOOT, maxTriangles },
    ),
    { over: ['stone', 'roof', 'wall', 'trim', 'dark'], grade: FOOT },
  );
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildCloseup = wrap(2, 16000);
export const buildStreet = buildCloseup;
export const parts = { vessels, crossing, centre, porch, towerBody };
