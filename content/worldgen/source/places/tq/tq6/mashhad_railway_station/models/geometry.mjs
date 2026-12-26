/** Mashhad railway station: three concrete wave shells over a hall, an arcade of stone fins and a canopied platform side. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.82, metallic: 0 },
  shell: { slot: 'roof', graph: 'concrete_plain', roughness: 0.86, metallic: 0 },
  tile: { slot: 'door', graph: 'tile_mosaic', roughness: 0.6, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.1 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Hall glazing',
    roughness: 0.3,
    metallic: 0.1,
  },
};
const CREAM = [rgb('d9cfbb'), rgb('d3c8b3'), rgb('ded5c3')],
  SHADE = rgb('a79d8b'),
  ROOF = [rgb('948880'), rgb('8b8079')],
  EDGE = rgb('d2c8b8'),
  SOFFIT = [rgb('b3a28c'), rgb('ab9a84')],
  TILE = rgb('66767f'),
  TILE_DARK = rgb('4e5c66'),
  FLOOR = rgb('a8a196'),
  PLINTH = rgb('9c958a'),
  GLASS = [rgb('263238'), rgb('2e3b42'), rgb('354248')],
  LIT = rgb('55676c'),
  MULLION = rgb('6a665f'),
  RAIL = rgb('3c3a37'),
  LOUVER = rgb('b9b4a9'),
  WHITE = rgb('dfe2e3'),
  BLUE = rgb('2d3f74'),
  GREEN = rgb('1f7f66');

/**
 * Plan and heights in meters: x runs along the building, z toward the square, y = 0 is the forecourt.
 * The roof fills the mapped outline; fins, shells and arches come from fitted photographs.
 */
const END = 83.7,
  LIP = 35.8,
  VALLEY = 18.3,
  FOOT = -1.5,
  WALL = 21.3,
  FRONT = 29.6,
  SLAB = 8.35,
  DECK = 8.9,
  FIN = 9.25,
  WIDE = 0.45,
  BAYS = 46,
  PITCH = 3.55,
  FIRST = (-BAYS * PITCH) / 2,
  SILL = 4.35;
const fin = (k) => FIRST + k * PITCH;
/** Shell section from the valley (0) to the crown or lip (1): top and lower edge over the forecourt. */
const RISE = 3.6,
  LOW = 11.4;
const TOP = [
    [0, 0],
    [0.05, 0.16],
    [0.11, 0.33],
    [0.19, 0.49],
    [0.29, 0.65],
    [0.41, 0.785],
    [0.55, 0.89],
    [0.7, 0.955],
    [0.85, 0.99],
    [1, 1],
  ],
  UNDER = [
    [0, -0.37],
    [0.05, -0.17],
    [0.11, 0.06],
    [0.19, 0.29],
    [0.29, 0.51],
    [0.41, 0.66],
    [0.55, 0.77],
    [0.7, 0.845],
    [0.85, 0.88],
    [1, 0.885],
  ];
const lerp = (a, b, t) => a + (b - a) * t;
const read = (list, s) => {
  for (let i = 1; i < list.length; i++)
    if (s <= list[i][0]) {
      const [a, u] = list[i - 1],
        [b, v] = list[i];
      return LOW + RISE * lerp(u, v, (s - a) / (b - a));
    }
  return LOW + RISE * list.at(-1)[1];
};

/** Share of the way from the valley to the crown or to the lip. */
const share = (z) => {
  const q = Math.abs(z);
  return q > VALLEY ? (q - VALLEY) / (LIP - VALLEY) : (VALLEY - q) / VALLEY;
};
const under = (z) => read(UNDER, share(z));

const UV = [
  [0, 0],
  [1, 0],
  [0, 1],
];
function tri(out, slot, points, color, want) {
  let p = points,
    n = normalFor(...p);
  if (!n.every(Number.isFinite)) return;
  if (n[0] * want[0] + n[1] * want[1] + n[2] * want[2] < 0) {
    p = [p[0], p[2], p[1]];
    n = n.map((v) => -v);
  }
  const u = p[1].map((v, i) => v - p[0][i]),
    w = p[2].map((v, i) => v - p[0][i]);
  const area = Math.hypot(
    u[1] * w[2] - u[2] * w[1],
    u[2] * w[0] - u[0] * w[2],
    u[0] * w[1] - u[1] * w[0],
  );
  if (area > 1e-4) out.addTriangle(slot, 'palette:#ffffff', p, n, UV, color);
}
function quad(out, slot, a, b, c, d, color, want) {
  tri(out, slot, [a, b, c], color, want);
  tri(out, slot, [a, c, d], color, want);
}
/** Box with the faces named in `sides`: u(p) d(own) n(-z) s(+z) e(+x) w(-x). */
function box(out, slot, [x0, x1], [y0, y1], [z0, z1], color, sides = 'unsew') {
  const f = {
    u: [
      [x0, y1, z0],
      [x1, y1, z0],
      [x1, y1, z1],
      [x0, y1, z1],
      [0, 1, 0],
    ],
    d: [
      [x0, y0, z0],
      [x1, y0, z0],
      [x1, y0, z1],
      [x0, y0, z1],
      [0, -1, 0],
    ],
    n: [
      [x0, y0, z0],
      [x1, y0, z0],
      [x1, y1, z0],
      [x0, y1, z0],
      [0, 0, -1],
    ],
    s: [
      [x0, y0, z1],
      [x1, y0, z1],
      [x1, y1, z1],
      [x0, y1, z1],
      [0, 0, 1],
    ],
    e: [
      [x1, y0, z0],
      [x1, y0, z1],
      [x1, y1, z1],
      [x1, y1, z0],
      [1, 0, 0],
    ],
    w: [
      [x0, y0, z0],
      [x0, y0, z1],
      [x0, y1, z1],
      [x0, y1, z0],
      [-1, 0, 0],
    ],
  };
  for (const key of sides) quad(out, slot, ...f[key].slice(0, 4), color, f[key][4]);
}
/** Flat polygon in the plane x = const; points are [z, y]. */
function side(out, slot, x, outline, color, dir) {
  const ids = earcut(outline.flat());
  for (let i = 0; i < ids.length; i += 3)
    tri(
      out,
      slot,
      [0, 1, 2].map((k) => [x, outline[ids[i + k]][1], outline[ids[i + k]][0]]),
      color,
      [dir, 0, 0],
    );
}

/** The three shells as one folded sheet along the whole building, with a pale edge at both ends. */
function roof(out, level) {
  const pick = [
    [0, 4, 6, 9],
    [0, 2, 4, 6, 9],
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  ][level];
  const section = (list) => {
    const outer = pick.map((i) => [VALLEY + (LIP - VALLEY) * list[i][0], LOW + RISE * list[i][1]]),
      inner = pick.map((i) => [VALLEY - VALLEY * list[i][0], LOW + RISE * list[i][1]]);
    const half = [...inner.slice(1).reverse(), ...outer];
    return [
      ...half
        .slice(1)
        .reverse()
        .map(([z, y]) => [-z, y]),
      ...half,
    ];
  };
  const top = section(TOP),
    low = section(UNDER);
  for (let i = 0; i + 1 < top.length; i++) {
    const [z0, y0] = top[i],
      [z1, y1] = top[i + 1],
      [u0, v0] = low[i],
      [u1, v1] = low[i + 1];
    quad(
      out,
      'shell',
      [-END, y0, z0],
      [END, y0, z0],
      [END, y1, z1],
      [-END, y1, z1],
      ROOF[0],
      [0, 1, 0],
    );
    if (level > 0 || Math.abs((u0 + u1) / 2) > VALLEY)
      quad(
        out,
        'shell',
        [-END, v0, u0],
        [END, v0, u0],
        [END, v1, u1],
        [-END, v1, u1],
        SOFFIT[0],
        [0, -1, 0],
      );
    for (const s of [-1, 1])
      quad(
        out,
        'shell',
        [s * END, v0, u0],
        [s * END, v1, u1],
        [s * END, y1, z1],
        [s * END, y0, z0],
        EDGE,
        [s, 0, 0],
      );
  }
  const lipTop = top.at(-1)[1],
    lipLow = low.at(-1)[1];
  for (const s of [-1, 1])
    quad(
      out,
      'shell',
      [-END, lipLow, s * LIP],
      [END, lipLow, s * LIP],
      [END, lipTop, s * LIP],
      [-END, lipTop, s * LIP],
      EDGE,
      [0, 0, s],
    );
  if (level < 2) return;
  // steel ties over the valleys near both ends
  for (const s of [-1, 1])
    for (const e of [-1, 1]) {
      const x = e * 81.6;
      box(
        out,
        'metal',
        [x - 0.12, x + 0.12],
        [14.3, 14.62],
        s > 0 ? [8.6, 27.6] : [-27.6, -8.6],
        RAIL,
        'udnsew',
      );
      for (const z of [13.2, VALLEY, 23.4])
        box(
          out,
          'metal',
          [x - 0.09, x + 0.09],
          [read(TOP, share(z)) - 0.1, 14.3],
          [s * z - 0.09, s * z + 0.09],
          RAIL,
          'nsew',
        );
    }
}

const ARCH = { a: 24.15, b: 27.45, spring: 5, crown: 6.85 },
  PANEL = { a: 23.1, b: 28.35, low: 4.7, high: 7.65 };
/** Openings of the fins: half ellipse over straight jambs. */
function arch(level) {
  const n = level > 2 ? 10 : level > 1 ? 6 : 4,
    m = (ARCH.a + ARCH.b) / 2,
    r = (ARCH.b - ARCH.a) / 2;
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = Math.PI * (1 - i / n);
    return [m + Math.cos(t) * r, ARCH.spring + Math.sin(t) * (ARCH.crown - ARCH.spring)];
  });
}
/** One stone fin across the arcade with its tiled arch; `low` cuts away the foot over an entrance. */
function wall(out, level, k, low = 0) {
  const x = fin(k),
    color = CREAM[k % 3],
    x0 = x - WIDE,
    x1 = x + WIDE,
    foot = low || FOOT,
    line = arch(level);
  const end = k === 0 || k === BAYS,
    back = end ? 22.2 : WALL,
    crest = end ? FIN : SLAB;
  if (end) {
    // the two end walls are full height; a strip of glass parts them from the hall
    box(out, 'stone', [x0, x1], [DECK - 0.05, FIN], [back, PANEL.b], color, 'un');
    quad(
      out,
      'stone',
      [x0, foot, back],
      [x1, foot, back],
      [x1, SLAB, back],
      [x0, SLAB, back],
      color,
      [0, 0, -1],
    );
    for (const s of [-1, 1]) {
      const at = x + s * (WIDE - 0.06);
      quad(
        out,
        'glass',
        [at, 0, WALL],
        [at, 0, back],
        [at, SLAB, back],
        [at, SLAB, WALL],
        GLASS[1],
        [s, 0, 0],
      );
    }
  }
  // front pier, a little higher than the deck
  box(out, 'stone', [x0, x1], [foot, FIN], [PANEL.b, FRONT], color, low ? 'udsew' : 'usew');
  quad(
    out,
    'stone',
    [x0, DECK, PANEL.b],
    [x1, DECK, PANEL.b],
    [x1, FIN, PANEL.b],
    [x0, FIN, PANEL.b],
    color,
    [0, 0, -1],
  );
  for (const s of [-1, 1]) {
    const at = x + s * WIDE;
    side(
      out,
      'stone',
      at,
      [
        [back, foot],
        [PANEL.a, foot],
        [PANEL.a, crest],
        [back, crest],
      ],
      color,
      s,
    );
    side(
      out,
      'stone',
      at,
      [
        [PANEL.a, PANEL.high],
        [PANEL.b, PANEL.high],
        [PANEL.b, crest],
        [PANEL.a, crest],
      ],
      color,
      s,
    );
    side(
      out,
      'tile',
      at,
      [
        [PANEL.a, PANEL.high],
        [PANEL.a, PANEL.low],
        [ARCH.a, PANEL.low],
        ...line,
        [ARCH.b, PANEL.low],
        [PANEL.b, PANEL.low],
        [PANEL.b, PANEL.high],
      ],
      TILE,
      s,
    );
    if (foot < PANEL.low) {
      side(
        out,
        'stone',
        at,
        [
          [PANEL.a, foot],
          [ARCH.a, foot],
          [ARCH.a, PANEL.low],
          [PANEL.a, PANEL.low],
        ],
        CREAM[2],
        s,
      );
      side(
        out,
        'stone',
        at,
        [
          [ARCH.b, foot],
          [PANEL.b, foot],
          [PANEL.b, PANEL.low],
          [ARCH.b, PANEL.low],
        ],
        CREAM[2],
        s,
      );
    }
  }
  const jamb = [[ARCH.a, foot], ...line, [ARCH.b, foot]];
  for (let i = 0; i + 1 < jamb.length; i++) {
    const [z0, y0] = jamb[i],
      [z1, y1] = jamb[i + 1],
      m = [(ARCH.a + ARCH.b) / 2, ARCH.spring];
    quad(out, 'stone', [x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1], SHADE, [
      0,
      y0 < ARCH.spring && y1 <= ARCH.spring + 1e-6 ? 0 : m[1] - (y0 + y1) / 2,
      m[0] - (z0 + z1) / 2,
    ]);
  }
}

const GATE = [14, 19],
  SCREEN = [19, 43],
  SOUTH = [43, 46];
/** Glass porch between two tiled side rooms, 3.5 m high. */
function porch(out, level, [k0, k1], front) {
  const a = fin(k0) + WIDE,
    b = fin(k1) - WIDE,
    room = k1 - k0 > 4 ? 2.5 : 1.2,
    top = 3.5,
    band = 2.65;
  for (const [p, q] of [
    [a, a + room],
    [b - room, b],
  ])
    box(out, 'stone', [p, q], [FOOT, top], [WALL, FRONT - 0.35], CREAM[1], 'usew');
  const c = a + room,
    d = b - room;
  box(out, 'stone', [c, d], [band, top], [WALL, front], CREAM[2], 'udsew');
  quad(
    out,
    'glass',
    [c, 0, front - 0.5],
    [d, 0, front - 0.5],
    [d, band, front - 0.5],
    [c, band, front - 0.5],
    LIT,
    [0, 0, 1],
  );
  for (const [x, s] of [
    [c, -1],
    [d, 1],
  ])
    quad(
      out,
      'glass',
      [x, 0, FRONT - 0.35],
      [x, 0, front - 0.5],
      [x, band, front - 0.5],
      [x, band, FRONT - 0.35],
      LIT,
      [s, 0, 0],
    );
  if (level < 2) return;
  const n = Math.round((d - c) / 1.35);
  for (let i = 0; i <= n; i++) {
    const x = lerp(c + 0.04, d - 0.04, i / n);
    box(out, 'metal', [x - 0.04, x + 0.04], [0, band], [front - 0.52, front - 0.42], WHITE, 'sew');
  }
  if (k1 - k0 > 4) {
    // tile pictures on the side rooms and the red name band over the doors
    for (const [p, q] of [
      [a + 0.35, a + room - 0.35],
      [b - room + 0.35, b - 0.35],
    ])
      quad(
        out,
        'tile',
        [p, 0.9, FRONT - 0.33],
        [q, 0.9, FRONT - 0.33],
        [q, 3, FRONT - 0.33],
        [p, 3, FRONT - 0.33],
        TILE_DARK,
        [0, 0, 1],
      );
    for (const [p, q] of [
      [0.06, 0.16],
      [0.31, 0.66],
      [0.78, 0.93],
    ])
      box(
        out,
        'metal',
        [lerp(c, d, p), lerp(c, d, q)],
        [2.95, 3.22],
        [front, front + 0.06],
        rgb('a32a26'),
        'udsew',
      );
  }
}
/** Three tiers of upright louvers between two fins. */
function screen(out, level, k) {
  const a = fin(k) + WIDE,
    b = fin(k + 1) - WIDE,
    z = FRONT - 0.95,
    open = k === 21,
    tiers = [
      [0, 2.75],
      [2.95, 5.6],
      [5.8, SLAB],
    ];
  if (level < 1) return;
  quad(
    out,
    'glass',
    [a, 0, z - 0.7],
    [b, 0, z - 0.7],
    [b, SLAB, z - 0.7],
    [a, SLAB, z - 0.7],
    GLASS[k % 3],
    [0, 0, 1],
  );
  for (const [y0, y1] of [
    [2.75, 2.95],
    [5.6, 5.8],
  ])
    box(out, 'metal', [a, b], [y0, y1], [z - 0.7, z + 0.08], LOUVER, level > 1 ? 'uds' : 's');
  const n = level > 2 ? 9 : level > 1 ? 6 : 3,
    w = level > 2 ? 0.05 : level > 1 ? 0.075 : 0.2;
  tiers.forEach(([y0, y1], t) => {
    if (open && t > 0) return;
    for (let i = 0; i < n; i++) {
      const x = lerp(a, b, (i + 0.5) / n);
      box(
        out,
        'metal',
        [x - w, x + w],
        [y0, y1],
        [z - (level > 1 ? 0.3 : 0), z],
        LOUVER,
        level > 1 ? 'sew' : 's',
      );
    }
  });
}

/** Capital letters as strokes on a grid of 4 by 5. */
const LETTERS = {
  M: [
    [0, 0, 0, 5],
    [0, 5, 2, 2],
    [2, 2, 4, 5],
    [4, 5, 4, 0],
  ],
  A: [
    [0, 0, 2, 5],
    [2, 5, 4, 0],
    [0.8, 1.8, 3.2, 1.8],
  ],
  S: [
    [0, 0, 4, 0],
    [4, 0, 4, 2.5],
    [4, 2.5, 0, 2.5],
    [0, 2.5, 0, 5],
    [0, 5, 4, 5],
  ],
  H: [
    [0, 0, 0, 5],
    [4, 0, 4, 5],
    [0, 2.5, 4, 2.5],
  ],
  D: [
    [0, 0, 0, 5],
    [0, 5, 3, 5],
    [3, 5, 4, 3.8],
    [4, 3.8, 4, 1.2],
    [4, 1.2, 3, 0],
    [3, 0, 0, 0],
  ],
  R: [
    [0, 0, 0, 5],
    [0, 5, 4, 5],
    [4, 5, 4, 2.5],
    [4, 2.5, 0, 2.5],
    [1.6, 2.5, 4, 0],
  ],
  I: [[2, 0, 2, 5]],
  L: [
    [0, 5, 0, 0],
    [0, 0, 4, 0],
  ],
  W: [
    [0, 5, 1, 0],
    [1, 0, 2, 3.5],
    [2, 3.5, 3, 0],
    [3, 0, 4, 5],
  ],
  Y: [
    [0, 5, 2, 2.5],
    [4, 5, 2, 2.5],
    [2, 2.5, 2, 0],
  ],
  T: [
    [0, 5, 4, 5],
    [2, 5, 2, 0],
  ],
  O: [
    [0, 0, 0, 5],
    [0, 5, 4, 5],
    [4, 5, 4, 0],
    [4, 0, 0, 0],
  ],
  N: [
    [0, 0, 0, 5],
    [0, 5, 4, 0],
    [4, 0, 4, 5],
  ],
};
function arcade(out, level) {
  const a = fin(0) - WIDE,
    b = fin(BAYS) + WIDE,
    back = WALL + 0.05,
    X = END - 1.15;
  // floor, deck and glazed back wall
  if (level < 1) {
    box(out, 'stone', [-X, X], [FOOT, DECK], [WALL, FRONT - 0.9], rgb('8a8274'), 'usew');
    for (let k = 0; k <= BAYS; k++)
      quad(
        out,
        'stone',
        [fin(k) - 0.62, 0, FRONT],
        [fin(k) + 0.62, 0, FRONT],
        [fin(k) + 0.62, FIN, FRONT],
        [fin(k) - 0.62, FIN, FRONT],
        CREAM[0],
        [0, 0, 1],
      );
    for (const s of [-1, 1]) {
      const x = s * (b + 0.02);
      side(
        out,
        'tile',
        x,
        [
          [PANEL.a, 0],
          [PANEL.b, 0],
          [PANEL.b, PANEL.high],
          [PANEL.a, PANEL.high],
        ],
        TILE_DARK,
        s,
      );
    }
    quad(
      out,
      'metal',
      [fin(14), 9.3, FRONT + 0.02],
      [fin(19), 9.3, FRONT + 0.02],
      [fin(19), 11.7, FRONT + 0.02],
      [fin(14), 11.7, FRONT + 0.02],
      WHITE,
      [0, 0, 1],
    );
    return;
  }
  box(out, 'base', [a + 0.08, b - 0.08], [FOOT, 0.02], [WALL, FRONT - 0.08], FLOOR, 'usew');
  box(out, 'stone', [a, b], [SLAB, DECK], [WALL - 0.3, FRONT - 0.45], CREAM[1], 'udsew');
  quad(
    out,
    'glass',
    [-X, 0, back],
    [fin(GATE[1]), 0, back],
    [fin(GATE[1]), DECK, back],
    [-X, DECK, back],
    GLASS[0],
    [0, 0, 1],
  );
  quad(
    out,
    'glass',
    [fin(SOUTH[0]), 0, back],
    [X, 0, back],
    [X, DECK, back],
    [fin(SOUTH[0]), DECK, back],
    GLASS[0],
    [0, 0, 1],
  );
  for (let k = 0; k <= BAYS; k++) {
    const gate = (k > GATE[0] && k < GATE[1]) || (k > SOUTH[0] && k < SOUTH[1]);
    if (k > SCREEN[0] && k < SCREEN[1]) {
      box(
        out,
        'stone',
        [fin(k) - WIDE, fin(k) + WIDE],
        [FOOT, FIN],
        [FRONT - 1.7, FRONT],
        CREAM[k % 3],
        level > 1 ? 'unsew' : 'usew',
      );
    } else if (level > 1 || k === 0 || k === BAYS) wall(out, level, k, gate ? 3.5 : 0);
    else {
      box(
        out,
        'stone',
        [fin(k) - WIDE, fin(k) + WIDE],
        [gate ? 3.5 : FOOT, FIN],
        [WALL, FRONT],
        CREAM[k % 3],
        'usew',
      );
      side(
        out,
        'glass',
        fin(k) - WIDE - 0.02,
        [
          [ARCH.a, 0],
          [ARCH.b, 0],
          [ARCH.b, 5.4],
          [25.8, 6.8],
          [ARCH.a, 5.4],
        ],
        TILE_DARK,
        -1,
      );
    }
  }
  // glass partitions close the rooms behind the louvers
  for (const [k, s] of [
    [SCREEN[0], -1],
    [SCREEN[1], 1],
  ]) {
    const x = fin(k) - s * (WIDE + 0.05);
    quad(
      out,
      'glass',
      [x, 0, WALL],
      [x, 0, FRONT - 1.65],
      [x, SLAB, FRONT - 1.65],
      [x, SLAB, WALL],
      GLASS[0],
      [s, 0, 0],
    );
  }
  for (let k = SCREEN[0]; k < SCREEN[1]; k++) screen(out, level, k);
  porch(out, level, GATE, FRONT + 1.9);
  porch(out, level, SOUTH, FRONT + 0.5);
  if (level > 1) {
    // glazing bars of the back wall
    for (let k = 0; k < BAYS; k++) {
      if (k >= SCREEN[0] && k < SCREEN[1]) continue;
      const n = level > 2 ? 3 : 1;
      for (let i = 0; i < n; i++) {
        const x = fin(k) + (PITCH * (i + 1)) / (n + 1);
        box(out, 'metal', [x - 0.05, x + 0.05], [0, SLAB], [back, back + 0.12], MULLION, 'sew');
      }
      if (level > 2)
        for (const y of [2.6, 5.5])
          box(
            out,
            'metal',
            [fin(k) + WIDE, fin(k + 1) - WIDE],
            [y, y + 0.1],
            [back, back + 0.1],
            MULLION,
            'uds',
          );
    }
    // railing on the deck
    const z = FRONT - 0.55;
    for (const y of level > 2 ? [0.95, 0.5] : [0.95])
      for (const [p, q] of [
        [a, fin(GATE[0]) - 0.5],
        [fin(GATE[1]) + 0.5, b],
      ])
        box(
          out,
          'metal',
          [p, q],
          [DECK + y - 0.03, DECK + y + 0.03],
          [z - 0.03, z + 0.03],
          RAIL,
          'udns',
        );
    const n = level > 2 ? 4 : 1;
    for (let i = 0; i <= BAYS * n; i++) {
      const x = fin(0) + (i * PITCH) / n;
      if (x > fin(GATE[0]) - 0.4 && x < fin(GATE[1]) + 0.4) continue;
      box(
        out,
        'metal',
        [x - 0.025, x + 0.025],
        [DECK, DECK + 0.95],
        [z - 0.025, z + 0.025],
        RAIL,
        'nsew',
      );
    }
  }
  // name board over the entrance
  const p = fin(GATE[0]) - 0.35,
    q = fin(GATE[1]) + 0.35,
    f = FRONT + 0.05;
  box(out, 'metal', [p, q], [9.3, 11.7], [f - 0.25, f], WHITE, 'udnsew');
  const band = (y0, y1, color) =>
    quad(
      out,
      'metal',
      [p, y0, f + 0.02],
      [q, y0, f + 0.02],
      [q, y1, f + 0.02],
      [p, y1, f + 0.02],
      color,
      [0, 0, 1],
    );
  band(9.3, 10.02, BLUE);
  band(11.3, 11.7, BLUE);
  if (level < 2) return;
  const wave = [0, 0.28, 0.12, -0.16, -0.24, -0.1, 0.16, 0.3, 0.12];
  for (let i = 0; i + 1 < wave.length; i++) {
    const x0 = lerp(p, q, i / 8),
      x1 = lerp(p, q, (i + 1) / 8);
    quad(
      out,
      'metal',
      [x0, 11.18 + wave[i], f + 0.035],
      [x1, 11.18 + wave[i + 1], f + 0.035],
      [x1, 11.4 + wave[i + 1], f + 0.035],
      [x0, 11.4 + wave[i], f + 0.035],
      GREEN,
      [0, 0, 1],
    );
  }
  if (level < 3) return;
  // English name low on the left; the Persian name on the right only as plain strokes
  const cell = 0.092,
    wide = (q - p) * 0.44;
  let x = p + 0.55;
  const step = wide / 23;
  for (const letter of 'MASHHAD RAILWAY STATION') {
    for (const [u0, v0, u1, v1] of LETTERS[letter] ?? []) {
      const l = Math.hypot(u1 - u0, v1 - v0),
        du = (-(v1 - v0) / l) * 0.42,
        dv = ((u1 - u0) / l) * 0.42;
      const at = (u, v) => [x + (u * step * 0.76) / 4, 9.42 + v * cell, f + 0.04];
      quad(
        out,
        'metal',
        at(u0 + du, v0 + dv),
        at(u1 + du, v1 + dv),
        at(u1 - du, v1 - dv),
        at(u0 - du, v0 - dv),
        WHITE,
        [0, 0, 1],
      );
    }
    x += step;
  }
  for (const [u, w] of [
    [0.52, 0.12],
    [0.68, 0.1],
    [0.84, 0.13],
  ]) {
    const x0 = lerp(p, q, u),
      x1 = x0 + w * (q - p),
      gold = rgb('5a4c22');
    box(out, 'metal', [x0, x1], [10.38, 10.52], [f + 0.02, f + 0.09], gold, 'udsew');
    for (const [t, h] of [
      [0.05, 0.55],
      [0.35, 0.32],
      [0.6, 0.6],
      [0.92, 0.4],
    ])
      box(
        out,
        'metal',
        [lerp(x0, x1, t) - 0.07, lerp(x0, x1, t) + 0.07],
        [10.52, 10.38 + h],
        [f + 0.02, f + 0.09],
        gold,
        'udsew',
      );
  }
  // station clock on the deck
  const c = fin(22) + 2.4,
    z = FRONT - 1.2;
  box(
    out,
    'metal',
    [c - 0.95, c + 0.95],
    [DECK + 0.75, DECK + 2.65],
    [z - 0.35, z],
    WHITE,
    'udnsew',
  );
  box(out, 'metal', [c - 0.08, c + 0.08], [DECK, DECK + 0.75], [z - 0.25, z - 0.09], RAIL, 'nsew');
  box(out, 'metal', [c - 0.04, c + 0.04], [DECK + 1.7, DECK + 2.4], [z, z + 0.04], RAIL, 'udsew');
  box(out, 'metal', [c, c + 0.45], [DECK + 1.66, DECK + 1.74], [z, z + 0.04], RAIL, 'uds');
  for (let i = 0; i < 12; i++) {
    const t = (i * Math.PI) / 6,
      u = c + Math.sin(t) * 0.78,
      v = DECK + 1.7 + Math.cos(t) * 0.78;
    box(out, 'metal', [u - 0.045, u + 0.045], [v - 0.045, v + 0.045], [z, z + 0.03], RAIL, 's');
  }
}

/** Glazed hall under the middle shell, its two end walls and the long upper windows. */
function hall(out, level) {
  const X = END - 1.15;
  // upper windows along both sides, between the decks and the shells
  for (const s of [-1, 1]) {
    const z = s * WALL,
      y0 = s > 0 ? DECK - 0.1 : SILL,
      y1 = under(WALL) + 0.12;
    quad(out, 'glass', [-X, y0, z], [X, y0, z], [X, y1, z], [-X, y1, z], GLASS[1], [0, 0, s]);
    if (level < 2) continue;
    const n = BAYS * (level > 2 ? 3 : 1);
    for (let i = 0; i <= n; i++) {
      const x = lerp(-X + 0.1, X - 0.1, i / n);
      box(
        out,
        'metal',
        [x - 0.05, x + 0.05],
        [y0, y1],
        s > 0 ? [z, z + 0.14] : [z - 0.14, z],
        MULLION,
        s > 0 ? 'sew' : 'new',
      );
    }
    if (s < 0)
      for (const y of [6.7, 9])
        box(out, 'metal', [-X, X], [y, y + 0.12], [z - 0.12, z], MULLION, 'udn');
  }
  const steps = level > 1 ? 26 : level > 0 ? 13 : 8,
    stops = [];
  for (let i = 0; i <= steps; i++) stops.push(lerp(-WALL, WALL, i / steps));
  for (const s of [-1, 1]) {
    const x = s * X,
      out1 = (z, y, off = 0) => [x + s * off, y, z];
    for (let i = 0; i < steps; i++) {
      const [z0, z1] = [stops[i], stops[i + 1]];
      quad(
        out,
        'glass',
        out1(z0, SILL),
        out1(z1, SILL),
        out1(z1, under(z1) + 0.12),
        out1(z0, under(z0) + 0.12),
        level > 0 ? GLASS[(i * 2) % 3] : rgb('465054'),
        [s, 0, 0],
      );
    }
    // the floor band of the hall stands forward of the darker ground storey
    box(
      out,
      'stone',
      s > 0 ? [x - 0.4, x + 0.35] : [x - 0.35, x + 0.4],
      [SILL - 0.62, SILL],
      [-WALL, WALL],
      CREAM[0],
      s > 0 ? 'udnse' : 'udnsw',
    );
    const g = x - s * 1.2;
    quad(
      out,
      'stone',
      [g, 0.7, -WALL],
      [g, 0.7, WALL],
      [g, SILL - 0.6, WALL],
      [g, SILL - 0.6, -WALL],
      rgb(level > 1 ? '7d7366' : '978c7d'),
      [s, 0, 0],
    );
    box(
      out,
      'base',
      s > 0 ? [g - 0.2, x + 0.1] : [x - 0.1, g + 0.2],
      [FOOT, 0.7],
      [-WALL, WALL],
      PLINTH,
      s > 0 ? 'unse' : 'unsw',
    );
    if (level > 1)
      quad(
        out,
        'metal',
        out1(-WALL, SILL - 0.36, 0.37),
        out1(WALL, SILL - 0.36, 0.37),
        out1(WALL, SILL - 0.24, 0.37),
        out1(-WALL, SILL - 0.24, 0.37),
        RAIL,
        [s, 0, 0],
      );
    if (level < 1) continue;
    const every = level > 1 ? 1 : 2;
    for (let i = 0; i <= steps; i += every) {
      const z = stops[i],
        w = level > 1 ? 0.15 : 0.3;
      if (level > 1) {
        box(
          out,
          'stone',
          s > 0 ? [x, x + 0.3] : [x - 0.3, x],
          [SILL, under(z) + 0.1],
          [z - w, z + w],
          CREAM[2],
          i % steps ? (s > 0 ? 'nse' : 'nsw') : 'nsew',
        );
        box(
          out,
          'stone',
          s > 0 ? [g, x + 0.25] : [x - 0.25, g],
          [0.7, SILL - 0.62],
          [z - 0.1, z + 0.1],
          CREAM[1],
          s > 0 ? 'nse' : 'nsw',
        );
      } else
        quad(
          out,
          'stone',
          out1(z - w, SILL, 0.04),
          out1(z + w, SILL, 0.04),
          out1(z + w, under(z), 0.04),
          out1(z - w, under(z), 0.04),
          CREAM[2],
          [s, 0, 0],
        );
    }
    if (level < 3) continue;
    for (let i = 0; i < steps; i++) {
      const z = (stops[i] + stops[i + 1]) / 2;
      for (const q of [-0.27, 0.27])
        box(
          out,
          'metal',
          s > 0 ? [x, x + 0.1] : [x - 0.1, x],
          [SILL, under(z + q) + 0.1],
          [z + q - 0.03, z + q + 0.03],
          MULLION,
          s > 0 ? 'nse' : 'nsw',
        );
    }
    for (const y of [6.3, 8.2, 10.1])
      box(
        out,
        'metal',
        s > 0 ? [x, x + 0.12] : [x - 0.12, x],
        [y, y + 0.09],
        [-WALL, WALL],
        MULLION,
        s > 0 ? 'ude' : 'udw',
      );
  }
}

/** Low rooms on the platform side; only their mapped band and one old print are known. */
function platform(out, level) {
  const Z = -25.6,
    X = END - 1.15;
  box(out, 'stone', [-X, X], [SILL - 0.62, SILL], [Z - 0.5, -WALL + 0.2], CREAM[0], 'udnew');
  box(out, 'base', [-X, X], [FOOT, 0.3], [Z, -WALL], PLINTH, 'unew');
  const blocks = [
    [-X, -X + 17],
    [-14, -7],
    [7, 14],
    [X - 17, X],
  ];
  let from = -X;
  for (const [a, b] of blocks) {
    if (a > from)
      quad(
        out,
        'glass',
        [from, 0.3, Z + 0.4],
        [a, 0.3, Z + 0.4],
        [a, SILL - 0.6, Z + 0.4],
        [from, SILL - 0.6, Z + 0.4],
        GLASS[1],
        [0, 0, -1],
      );
    box(out, 'stone', [a, b], [0.3, SILL - 0.62], [Z, -WALL], CREAM[1], 'new');
    from = b;
  }
  if (level < 1) return;
  const n = level > 1 ? BAYS : BAYS / 2;
  for (let i = 0; i <= n; i++) {
    const x = fin(0) + (i * BAYS * PITCH) / n;
    if (blocks.some(([a, b]) => x > a - 0.3 && x < b + 0.3)) continue;
    box(out, 'stone', [x - 0.2, x + 0.2], [0.3, SILL - 0.62], [Z, Z + 0.4], CREAM[2], 'new');
  }
  if (level < 2) return;
  for (let k = 0; k < BAYS; k++) {
    const x = fin(k) + PITCH / 2;
    if (blocks.some(([a, b]) => x > a - 0.3 && x < b + 0.3)) continue;
    for (const q of level > 2 ? [-0.59, 0.59] : [0])
      box(
        out,
        'metal',
        [x + q - 0.04, x + q + 0.04],
        [0.3, SILL - 0.62],
        [Z + 0.3, Z + 0.4],
        MULLION,
        'new',
      );
    if (level > 2)
      box(out, 'metal', [x - 1.55, x + 1.55], [2.6, 2.7], [Z + 0.3, Z + 0.4], MULLION, 'udn');
  }
}

function build(out, level) {
  roof(out, level);
  hall(out, level);
  arcade(out, level);
  platform(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildModel = (out) => build(out, 3);
