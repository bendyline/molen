import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { graph: 'stone_limestone', slot: 'wall', roughness: 0.89, metallic: 0 },
  white: { graph: 'stone_limestone', slot: 'trim', roughness: 0.79, metallic: 0 },
  step: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.9, metallic: 0 },
  marble: {
    localRef: 'palette:#ffffff',
    name: 'carved statue stone',
    slot: 'trim',
    roughness: 0.82,
    metallic: 0,
  },
  recess: {
    localRef: 'palette:#ffffff',
    name: 'dark arched windows behind the loggias',
    slot: 'window',
    roughness: 0.9,
    metallic: 0,
  },
};

const STONE = rgb('ece7dc');
const REVEAL = rgb('dccfb8');
const VAULT = rgb('cbbb9f');
const CORE = rgb('d6c9b1');
const STATUE = rgb('f0ece3');
const HORSE = rgb('ddd6c8');
const PAVING = rgb('cfc8ba');
const TREAD = rgb('c6bfb1');
const RISER = rgb('aaa497');
const GLASS = rgb('2f3a3c');
const BAR = rgb('15191a');
const LETTER = rgb('5b544a');
const FAR_ARCH = rgb('8e8472');

// Height zero is the paving of the podium. The tower has four equal sides.
const HALF = 25.6;
const PITCH = 5.43;
const REACH = 2.03;
const PLINTH = 0.8;
const ROW = 8.49;
const OPENING = 6.26;
const GROUND_ARCH = 7.2;
const TOP = PLINTH + GROUND_ARCH + 5 * ROW + 7.52;
const WALL = 1.35;
const CORE_HALF = 20.35;
const WEST = [-35.9, 33.2];
const TERRACE = -4.6;
const FOOT = -17.6;

const crown = (row) => PLINTH + GROUND_ARCH + row * ROW;
const floor = (row) => (row === 0 ? PLINTH : crown(row) - OPENING);

function level(out, slot, x0, x1, z0, z1, y, color, up = true) {
  const ring = [
    [x0, y, z1],
    [x1, y, z1],
    [x1, y, z0],
    [x0, y, z0],
  ];
  quad4(out, slot, ...(up ? ring : ring.reverse()), color);
}
/** Level strip between two squares of half-width `outer` and `inner`. */
function squareRing(out, slot, outer, inner, y, color, up = true) {
  level(out, slot, -outer, outer, inner, outer, y, color, up);
  level(out, slot, -outer, outer, -outer, -inner, y, color, up);
  level(out, slot, inner, outer, -inner, inner, y, color, up);
  level(out, slot, -outer, -inner, -inner, inner, y, color, up);
}
const square = (r) => [
  [-r, -r],
  [-r, r],
  [r, r],
  [r, -r],
];
/** Side `turn` of a square: u runs from -half to +half, d outward from the wall plane. */
function sideFrame(turn, reach) {
  const [c, s] = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ][turn];
  const F = facade([reach * s, reach * c], [c, -s]);
  return F;
}

/** Points of one arched opening, from the left foot over the crown to the right foot. */
const arch = (x, base, top, reach, cuts) => {
  const points = [[x - reach, base]];
  for (let i = 0; i <= cuts; i++) {
    const a = Math.PI - (i * Math.PI) / cuts;
    points.push([x + reach * Math.cos(a), top - reach + reach * Math.sin(a)]);
  }
  points.push([x + reach, base]);
  return points;
};

/** Between district (1) and master (2): the whole building with fewer segments. */
const STREET = 1.5;
const archCuts = (detail) => (detail === STREET ? 6 : [0, 3, 8][detail]);

/** One wall face with nine arched openings a row; `back` draws it seen from the gallery. */
function arcade(out, F, detail, d, back) {
  const cuts = archCuts(detail);
  const put = (points, color) => {
    // At the crown of an arch the panel over it narrows to a triangle.
    const list = points
      .filter(([u, y], i) => {
        const [v, w] = points.at(i - 1);
        return Math.hypot(u - v, y - w) > 1e-6;
      })
      .map(([u, y]) => F.P(u, y, d));
    fan(out, 'wall', back ? list.reverse() : list, color);
  };
  const reach = back ? HALF - WALL : HALF;
  const color = back ? CORE : STONE;
  const strip = (u0, u1, y0, y1) =>
    put(
      [
        [u0, y0],
        [u1, y0],
        [u1, y1],
        [u0, y1],
      ],
      color,
    );
  for (let row = 0; row < 6; row++) {
    const [low, high] = [floor(row), crown(row)];
    for (let i = 0; i <= 9; i++) {
      const left = i === 0 ? -reach : (i - 5) * PITCH + REACH;
      const right = i === 9 ? reach : (i - 4) * PITCH - REACH;
      strip(left, right, low, high);
    }
    for (let i = -4; i <= 4; i++) {
      const x = i * PITCH;
      const points = arch(x, low, high, REACH, cuts).slice(1, -1);
      for (let k = 0; k + 1 < points.length; k++) {
        const [a, b] = [points[k], points[k + 1]];
        put([a, b, [b[0], high], [a[0], high]], color);
      }
    }
    // Plain band up to the next floor of openings.
    if (!back) strip(-reach, reach, high, row < 5 ? floor(row + 1) : TOP);
  }
}

/** Depth of the openings: jambs and arched soffits. */
function reveals(out, F, detail) {
  const cuts = archCuts(detail);
  const depth = detail > 1 ? WALL : 1.6;
  for (let row = 0; row < 6; row++)
    for (let i = -4; i <= 4; i++) {
      const points = arch(i * PITCH, floor(row), crown(row), REACH, cuts);
      for (let k = 0; k + 1 < points.length; k++) {
        if (detail === 1 && k > 0 && k + 2 < points.length) continue;
        const [a, b] = [points[k], points[k + 1]];
        quad4(
          out,
          'wall',
          F.P(a[0], a[1], 0),
          F.P(a[0], a[1], -depth),
          F.P(b[0], b[1], -depth),
          F.P(b[0], b[1], 0),
          REVEAL,
        );
      }
    }
}

/** Inner wall of the galleries with seven arched windows on each floor. */
function core(out, F, detail) {
  const cuts = archCuts(detail);
  for (let row = 0; row < 6; row++) {
    const low = floor(row);
    const top = crown(row) - (row === 0 ? 1.15 : 0.9);
    for (let i = -3; i <= 3; i++) {
      const x = i * PITCH;
      const points = arch(x, low + 0.02, top, 1.5, cuts);
      fan(out, 'recess', points.map(([u, y]) => F.P(u, y, 0.04)).reverse(), GLASS);
      if (detail < 2) continue;
      for (const [u0, u1, y0, y1] of [
        [x - 0.55, x - 0.47, low + 0.02, top - 0.15],
        [x + 0.47, x + 0.55, low + 0.02, top - 0.15],
        [x - 1.48, x + 1.48, low + 1.7, low + 1.78],
        [x - 1.48, x + 1.48, low + 3.6, low + 3.68],
      ])
        quad4(
          out,
          'recess',
          F.P(u0, y0, 0.075),
          F.P(u1, y0, 0.075),
          F.P(u1, y1, 0.075),
          F.P(u0, y1, 0.075),
          BAR,
        );
    }
  }
}

/** Cross arches that divide the galleries, seen in the open corner bays. */
function crossArches(out, F) {
  const [near, far] = [-WALL, -(HALF - CORE_HALF)];
  const middle = (near + far) / 2;
  const reach = (near - far) / 2 - 0.3;
  for (let row = 0; row < 6; row++) {
    const [low, high] = [floor(row), crown(row) + 0.28];
    const top = crown(row) - 0.05;
    for (let i = -4; i <= 5; i++) {
      const u = (i - 0.5) * PITCH;
      const points = arch(middle, low, top, reach, 4);
      const [a, b] = [u - 0.42, u + 0.42];
      for (const [at, sign] of [
        [a, -1],
        [b, 1],
      ]) {
        const face = (list) => {
          const world = list.map(([d, y]) => F.P(at, y, d));
          quad4(out, 'wall', ...(sign > 0 ? world.reverse() : world), VAULT);
        };
        face([
          [far, low],
          [points[0][0], low],
          [points[0][0], high],
          [far, high],
        ]);
        face([
          [points.at(-1)[0], low],
          [near, low],
          [near, high],
          [points.at(-1)[0], high],
        ]);
        for (let k = 1; k + 2 < points.length; k++)
          face([points[k], points[k + 1], [points[k + 1][0], high], [points[k][0], high]]);
      }
      for (let k = 0; k + 1 < points.length; k++) {
        const [p, q] = [points[k], points[k + 1]];
        quad4(
          out,
          'wall',
          F.P(b, p[1], p[0]),
          F.P(b, q[1], q[0]),
          F.P(a, q[1], q[0]),
          F.P(a, p[1], p[0]),
          VAULT,
        );
      }
    }
  }
}

/** Strokes of the capital letters in the inscription, in a box one unit high. */
const arcStrokes = (cx, cy, rx, ry, from, to, count) =>
  Array.from({ length: count + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / count) * Math.PI) / 180;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });
const GLYPHS = {
  V: [
    0.8,
    [
      [
        [0, 1],
        [0.4, 0],
        [0.8, 1],
      ],
    ],
  ],
  N: [
    0.8,
    [
      [
        [0.05, 0],
        [0.05, 1],
        [0.75, 0],
        [0.75, 1],
      ],
    ],
  ],
  P: [
    0.6,
    [
      [
        [0.05, 0],
        [0.05, 1],
        [0.38, 1],
        [0.58, 0.76],
        [0.38, 0.5],
        [0.05, 0.5],
      ],
    ],
  ],
  O: [0.95, [arcStrokes(0.475, 0.5, 0.45, 0.48, 0, 360, 10)]],
  L: [
    0.52,
    [
      [
        [0.05, 1],
        [0.05, 0],
        [0.5, 0],
      ],
    ],
  ],
  D: [
    0.85,
    [
      [
        [0.05, 0],
        [0.05, 1],
        [0.45, 0.97],
        [0.8, 0.65],
        [0.8, 0.35],
        [0.45, 0.03],
        [0.05, 0],
      ],
    ],
  ],
  I: [
    0.12,
    [
      [
        [0.06, 0],
        [0.06, 1],
      ],
    ],
  ],
  T: [
    0.7,
    [
      [
        [0, 0.97],
        [0.7, 0.97],
      ],
      [
        [0.35, 0.95],
        [0.35, 0],
      ],
    ],
  ],
  E: [
    0.52,
    [
      [
        [0.5, 0.97],
        [0.05, 0.97],
        [0.05, 0.03],
        [0.5, 0.03],
      ],
      [
        [0.08, 0.52],
        [0.42, 0.52],
      ],
    ],
  ],
  A: [
    0.8,
    [
      [
        [0, 0],
        [0.4, 1],
        [0.8, 0],
      ],
      [
        [0.17, 0.36],
        [0.63, 0.36],
      ],
    ],
  ],
  R: [
    0.65,
    [
      [
        [0.05, 0],
        [0.05, 1],
        [0.38, 1],
        [0.56, 0.77],
        [0.38, 0.53],
        [0.05, 0.53],
      ],
      [
        [0.33, 0.52],
        [0.65, 0],
      ],
    ],
  ],
  S: [
    0.55,
    [
      [
        [0.5, 0.88],
        [0.27, 0.99],
        [0.07, 0.8],
        [0.2, 0.58],
        [0.42, 0.42],
        [0.5, 0.2],
        [0.27, 0.01],
        [0.03, 0.12],
      ],
    ],
  ],
  C: [0.8, [arcStrokes(0.475, 0.5, 0.45, 0.48, 50, 310, 7)]],
  G: [0.88, [[...arcStrokes(0.475, 0.5, 0.45, 0.48, 50, 325, 7), [0.86, 0.45], [0.6, 0.45]]]],
  M: [
    0.95,
    [
      [
        [0.03, 0],
        [0.12, 1],
        [0.475, 0.1],
        [0.83, 1],
        [0.92, 0],
      ],
    ],
  ],
};
const LINES = [
  'VN POPOLO DI POETI DI ARTISTI DI EROI',
  'DI SANTI DI PENSATORI DI SCIENZIATI',
  'DI NAVIGATORI DI TRASMIGRATORI',
];
GLYPHS.Z = [
  0.65,
  [
    [
      [0, 0.97],
      [0.62, 0.97],
      [0.03, 0.03],
      [0.65, 0.03],
    ],
  ],
];

function inscription(out, F, detail) {
  const height = 1.12;
  for (const [line, text] of LINES.entries()) {
    const y = TOP - 3.05 - line * 1.62;
    const gap = 0.2;
    const width = [...text].reduce((sum, c) => sum + (c === ' ' ? 0.45 : GLYPHS[c][0] + gap), -gap);
    // The three lines are set to nearly one length.
    const scale = [27.2, 27.2, 26.6][line] / (width * height);
    let u = -(width * height * scale) / 2;
    const quad = (a, b, half) => {
      const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
      const n = Math.hypot(dx, dy) || 1;
      const [nx, ny] = [(-dy / n) * half, (dx / n) * half];
      const [ex, ey] = [(dx / n) * half * 0.7, (dy / n) * half * 0.7];
      quad4(
        out,
        'white',
        F.P(a[0] - ex - nx, a[1] - ey - ny, 0.04),
        F.P(b[0] + ex - nx, b[1] + ey - ny, 0.04),
        F.P(b[0] + ex + nx, b[1] + ey + ny, 0.04),
        F.P(a[0] - ex + nx, a[1] - ey + ny, 0.04),
        LETTER,
      );
    };
    if (detail === 0) {
      quad([u, y + height / 2], [-u, y + height / 2], 0.22);
      continue;
    }
    if (detail < STREET) {
      for (const word of text.split(' ')) {
        const w = [...word].reduce((sum, c) => sum + GLYPHS[c][0] + gap, -gap) * height * scale;
        quad([u, y + height / 2], [u + w, y + height / 2], 0.3);
        u += w + (gap + 0.45) * height * scale;
      }
      continue;
    }
    for (const c of text) {
      if (c === ' ') {
        u += 0.45 * height * scale;
        continue;
      }
      const [w, strokes] = GLYPHS[c];
      for (const stroke of strokes)
        for (let i = 0; i + 1 < stroke.length; i++) {
          const at = ([gx, gy]) => [u + gx * height * scale, y + gy * height];
          quad(at(stroke[i]), at(stroke[i + 1]), 0.075);
        }
      u += (w + gap) * height * scale;
    }
  }
}

/** Round limb from a to b with a closed end on either side. */
function limb(out, slot, a, b, ra, rb, color, sides = 6) {
  const d = b.map((v, i) => v - a[i]);
  const n = Math.hypot(...d);
  const axis = d.map((v) => v / n);
  const seed = Math.abs(axis[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const cross = (p, q) => [
    p[1] * q[2] - p[2] * q[1],
    p[2] * q[0] - p[0] * q[2],
    p[0] * q[1] - p[1] * q[0],
  ];
  const u0 = cross(seed, axis);
  const m = Math.hypot(...u0);
  const u = u0.map((v) => v / m);
  const w = cross(axis, u);
  const ring = (c, r) =>
    Array.from({ length: sides }, (_, i) => {
      const t = (i * Math.PI * 2) / sides;
      return c.map((v, k) => v + r * (Math.cos(t) * u[k] + Math.sin(t) * w[k]));
    });
  const [A, B] = [ring(a, ra), ring(b, rb)];
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    quad4(out, slot, A[i], A[j], B[j], B[i], color);
  }
  fan(out, slot, B, color);
  fan(out, slot, A.slice().reverse(), color);
}

/** Youth holding a rearing horse; `face` turns the group about its pedestal. */
function dioscuri(out, [x, z], base, face, detail) {
  const [c, s] = [Math.cos(face), Math.sin(face)];
  const at = ([a, y, b]) => [x + a * c + b * s, base + y, z - a * s + b * c];
  const put = (a, b, ra, rb, sides) =>
    limb(out, 'marble', at(a), at(b), ra, rb, HORSE, sides ?? (detail === 2 ? 7 : 4));
  if (detail < STREET) {
    put([0.95, 0, 1.2], [0.95, 4.7, 1.15], 0.6, 0.4);
    if (detail === 0) put([-1.7, 0, 0], [0.9, 5, 0], 0.9, 0.5);
    else {
      put([-1.35, 0, 0], [-1.45, 2.6, 0], 0.4, 0.6);
      put([-1.7, 2.1, 0], [0.8, 4, 0], 0.85, 0.75);
      put([0.4, 3.8, 0], [1.6, 5, 0], 0.6, 0.3);
    }
    return;
  }
  // Horse: hindquarters, barrel, neck, head, four legs, tail and the stone post under the belly.
  put([-1.5, 2.1, 0], [0.45, 3.5, 0], 0.72, 0.78);
  put([0.3, 3.4, 0], [1.05, 5.0, 0], 0.62, 0.34);
  put([0.95, 5.05, 0], [1.85, 4.7, 0], 0.33, 0.2);
  put([-1.45, 2.2, 0.32], [-1.05, 0, 0.42], 0.42, 0.17);
  put([-1.45, 2.2, -0.32], [-1.65, 0, -0.42], 0.42, 0.17);
  if (detail === 2) {
    put([0.5, 3.1, 0.35], [1.75, 3.3, 0.42], 0.3, 0.17);
    put([1.75, 3.35, 0.42], [2.0, 2.4, 0.42], 0.17, 0.13);
    put([0.5, 3.1, -0.35], [1.65, 2.7, -0.42], 0.3, 0.17);
    put([1.65, 2.75, -0.42], [1.7, 1.8, -0.42], 0.17, 0.13);
    put([-1.9, 2.3, 0], [-2.35, 0.5, 0], 0.2, 0.12);
    put([-0.45, 0, 0], [-0.4, 2.5, 0], 0.42, 0.36);
  }
  // Youth beside the forequarters, one arm up at the bridle.
  put([0.95, 0, 1.25], [0.95, 2.35, 1.2], 0.3, 0.42);
  put([0.95, 2.3, 1.2], [0.95, 3.95, 1.15], 0.4, 0.58);
  put([0.95, 3.88, 1.15], [0.95, 4.75, 1.15], 0.2, 0.3);
  if (detail === 2) {
    put([0.9, 3.8, 0.75], [1.25, 5.0, 0.35], 0.19, 0.13);
    put([1.0, 3.8, 1.65], [1.25, 2.4, 2.1], 0.18, 0.12);
    put([0.6, 0, 1.0], [0.62, 3.4, 0.95], 0.34, 0.3);
  }
}

/** Marble figure on its block between two piers of the ground arcade. */
function figure(out, F, u, detail) {
  const d = -0.72;
  const [x, , z] = F.P(u, 0, d);
  const y = PLINTH;
  if (detail === 1) {
    lathe(
      out,
      'marble',
      [x, z],
      [
        [y, 0.52, 0.52],
        [y + 3.7, 0.3, 0.3],
      ],
      4,
      STATUE,
    );
    return;
  }
  fbox(out, 'marble', F, u - 0.55, u + 0.55, y, y + 0.6, d - 0.45, d + 0.45, STATUE);
  if (detail === STREET) {
    const rings = [
      [y + 0.58, 0.46],
      [y + 2.9, 0.5],
      [y + 3.25, 0.18],
      [y + 3.7, 0.12],
    ].map(([h, q]) => [h, q, q]);
    lathe(out, 'marble', [x, z], rings, 5, STATUE);
    return;
  }
  const b = y + 0.58;
  const layers = (list) =>
    lathe(
      out,
      'marble',
      [x, z],
      list.map(([h, r, q]) => [b + h, r, q]),
      7,
      STATUE,
    );
  layers([
    [0, 0.46, 0.46],
    [0.9, 0.38, 0.38],
    [1.75, 0.46, 0.46],
    [2.45, 0.5, 0.5],
    [2.66, 0.2, 0.2],
    [2.72, 0.12, 0.12],
  ]);
  layers([
    [2.62, 0.12, 0.12],
    [2.8, 0.2, 0.2],
    [3.02, 0.18, 0.18],
    [3.14, 0.06, 0.06],
  ]);
  const turn = u > 0 ? 1 : -1;
  const at = (a, h, e) => F.P(u + a, b + h, d + e);
  limb(out, 'marble', at(turn * 0.42, 2.4, 0), at(turn * 0.56, 1.62, 0.06), 0.14, 0.12, STATUE, 5);
  limb(
    out,
    'marble',
    at(turn * 0.55, 1.66, 0.06),
    at(turn * 0.2, 1.55, 0.42),
    0.12,
    0.08,
    STATUE,
    5,
  );
  limb(out, 'marble', at(-turn * 0.42, 2.4, 0), at(-turn * 0.6, 1.3, 0.1), 0.14, 0.09, STATUE, 5);
}

/** Straight flight along z. `from` and `to` are [z, y]; treads and risers over deep side walls. */
function flight(out, x0, x1, from, to, count, bottom) {
  const sign = Math.sign(to[0] - from[0]);
  for (let i = 0; i < count; i++) {
    const z0 = from[0] + ((to[0] - from[0]) * i) / count;
    const z1 = from[0] + ((to[0] - from[0]) * (i + 1)) / count;
    const y0 = from[1] + ((to[1] - from[1]) * i) / count;
    const y1 = from[1] + ((to[1] - from[1]) * (i + 1)) / count;
    level(out, 'step', x0, x1, Math.min(z0, z1), Math.max(z0, z1), y0, TREAD);
    // The riser stands at the outer edge of its tread and drops to the next one.
    const riser = [
      [x0, y1, z1],
      [x1, y1, z1],
      [x1, y0, z1],
      [x0, y0, z1],
    ];
    quad4(out, 'step', ...(sign > 0 ? riser : riser.reverse()), RISER);
    for (const [x, side] of [
      [x0, -1],
      [x1, 1],
    ]) {
      const wall = [
        [x, bottom, z0],
        [x, bottom, z1],
        [x, y0, z1],
        [x, y0, z0],
      ];
      quad4(out, 'step', ...(side * sign < 0 ? wall : wall.reverse()), PAVING);
    }
  }
  // End wall under the last step, down to the foundation.
  const end = [
    [x0, bottom, to[0]],
    [x1, bottom, to[0]],
    [x1, to[1], to[0]],
    [x0, to[1], to[0]],
  ];
  quad4(out, 'step', ...(sign > 0 ? end : end.reverse()), PAVING);
}

/** Retaining block with plain walls and a paved top. */
function terrace(out, x0, x1, z0, z1, bottom, top, color = PAVING) {
  const ring = [
    [x0, z0],
    [x0, z1],
    [x1, z1],
    [x1, z0],
  ];
  extrude(out, 'step', ring, bottom, top, color, { top: false });
  level(out, 'step', x0, x1, z0, z1, top, PAVING);
}

function grounds(out, detail) {
  // Podium, with the two broad stairs between cheek walls that carry the horse groups.
  terrace(out, -40.9, 42.9, -38.5, 41.9, -10, 0);
  const steps = detail === STREET ? 10 : [2, 5, 16][detail];
  const half = Math.max(1, Math.round(steps / 2));
  flight(out, -37, 36.7, [41.9, 0], [45.6, -1.32], half, -5);
  terrace(out, -37, 36.7, 45.6, 54.4, -5, -1.32);
  flight(out, -37, 36.7, [54.4, -1.32], [58.2, -2.64], half, -5);
  for (const [x0, x1] of [
    [-41.8, -37],
    [36.7, 41.7],
  ])
    terrace(out, x0, x1, 41.9, 56.2, -5.5, 0.9, STONE);
  flight(
    out,
    WEST[0],
    WEST[1],
    [-38.5, 0],
    [-50.2, TERRACE],
    detail === STREET ? 12 : [2, 3, 28][detail],
    -10.5,
  );
  for (const [x0, x1] of [
    [-40.9, WEST[0]],
    [WEST[1], 42.9],
  ])
    terrace(out, x0, x1, -47.4, -38.5, -10.5, 0.9, STONE);
  // Long stair down to the lower square: three flights with two landings (OSM way 183091158).
  const count = detail === STREET ? 10 : [2, 2, 24][detail];
  const drop = (FOOT - TERRACE) / 3;
  const [x0, x1] = [-43, 38.9];
  const deep = FOOT - 2.4;
  terrace(out, x0, x1, -60.6, -59.9, -12, TERRACE + 0.03);
  flight(out, x0, x1, [-60.6, TERRACE], [-73.3, TERRACE + drop], count, deep);
  terrace(out, x0, x1, -76.2, -73.3, deep, TERRACE + drop);
  flight(out, x0, x1, [-76.2, TERRACE + drop], [-87.7, TERRACE + 2 * drop], count, deep);
  terrace(out, x0, x1, -90.6, -87.7, deep, TERRACE + 2 * drop);
  flight(out, x0, x1, [-90.6, TERRACE + 2 * drop], [-102.8, FOOT], count, deep);
  if (detail < STREET) return;
  // Low slotted windows of the exhibition rooms in the two side walls of the podium.
  for (const turn of [1, 3]) {
    const x = turn === 1 ? 42.9 : -40.9;
    const F = facade([x, 0], turn === 1 ? [0, -1] : [0, 1]);
    for (let i = -26; i <= 26; i++) {
      if (Math.abs(i) % 13 === 0) continue;
      const u = i * 1.35;
      quad4(
        out,
        'recess',
        F.P(u - 0.25, -1.75, 0.035),
        F.P(u + 0.25, -1.75, 0.035),
        F.P(u + 0.25, -0.65, 0.035),
        F.P(u - 0.25, -0.65, 0.035),
        GLASS,
      );
    }
  }
}

function palace(out, detail) {
  grounds(out, detail);
  // Five steps round the tower.
  const treads = detail > 1 ? 5 : 1;
  for (let i = 0; i < treads; i++) {
    const outer = 29.4 - ((29.4 - 27.6) * i) / treads;
    const inner = i + 1 < treads ? 29.4 - ((29.4 - 27.6) * (i + 1)) / treads : 0;
    const [y0, y1] = [(PLINTH * i) / treads, (PLINTH * (i + 1)) / treads];
    extrude(out, 'step', square(outer), y0, y1, RISER, { top: false });
    if (inner) squareRing(out, 'step', outer, inner, y1, TREAD);
    else level(out, 'step', -outer, outer, -outer, outer, y1, PAVING);
  }
  for (let turn = 0; turn < 4; turn++) {
    const F = sideFrame(turn, HALF);
    inscription(out, F, detail);
    if (detail === 0) {
      quad4(
        out,
        'wall',
        F.P(-HALF, PLINTH),
        F.P(HALF, PLINTH),
        F.P(HALF, TOP),
        F.P(-HALF, TOP),
        STONE,
      );
      for (let row = 0; row < 6; row++)
        for (let i = -4; i <= 4; i++) {
          const [x, y0, y1] = [i * PITCH, floor(row), crown(row)];
          const points = [
            [x - REACH, y0],
            [x - REACH, y1 - 1.1],
            [x, y1],
            [x + REACH, y1 - 1.1],
            [x + REACH, y0],
          ];
          fan(out, 'recess', points.map(([u, y]) => F.P(u, y, 0.05)).reverse(), FAR_ARCH);
        }
      continue;
    }
    arcade(out, F, detail, 0, false);
    reveals(out, F, detail);
    const back = sideFrame(turn, CORE_HALF);
    if (detail > 1) {
      arcade(out, F, detail, -WALL, true);
      core(out, back, detail);
      if (detail === 2) crossArches(out, F);
    } else core1(out, F);
    // Six figures on the stair sides, eight on the other two: twenty-eight in all.
    for (let i = -4; i <= 4; i++) {
      if (turn % 2 === 0 ? Math.abs(i) < 2 : i === 0) continue;
      figure(out, F, i * PITCH, detail);
    }
  }
  if (detail > 1) {
    extrude(out, 'wall', square(CORE_HALF), PLINTH, crown(5) + 0.3, CORE, { top: false });
    for (let row = 0; row < 6; row++) {
      squareRing(out, 'wall', HALF - WALL, CORE_HALF, crown(row) + 0.28, VAULT, false);
      if (row) squareRing(out, 'step', HALF - 0.02, CORE_HALF, floor(row), PAVING);
    }
  }
  // Parapet, roof and the low set-back roof block.
  for (let turn = 0; turn < 4; turn++) {
    const F = sideFrame(turn, HALF - 0.45);
    const r = HALF - 0.45;
    quad4(out, 'wall', F.P(r, TOP - 0.9), F.P(-r, TOP - 0.9), F.P(-r, TOP), F.P(r, TOP), STONE);
  }
  squareRing(out, 'wall', HALF, HALF - 0.45, TOP, STONE);
  level(out, 'step', -HALF + 0.45, HALF - 0.45, -HALF + 0.45, HALF - 0.45, TOP - 0.9, PAVING);
  extrude(out, 'wall', square(19.4), TOP - 0.92, TOP + 1.7, STONE, { top: false });
  level(out, 'step', -19.4, 19.4, -19.4, 19.4, TOP + 1.7, PAVING);
  // Four groups of a youth with a rearing horse.
  for (const [x, z, face] of [
    [-39.4, 52.6, -Math.PI / 2],
    [39.2, 52.6, -Math.PI / 2],
    [39.1, -43.4, Math.PI / 2],
    [-38.4, -43.4, Math.PI / 2],
  ]) {
    if (detail === 2) terrace(out, x - 1.75, x + 1.75, z - 2.9, z + 2.9, 0.88, 1.3, STONE);
    dioscuri(out, [x, z], detail === 2 ? 1.3 : 0.9, face, detail);
  }
}

/** Flat gallery backs of the middle level: warm shade with one dark arch in the inner bays. */
function core1(out, F) {
  const d = -1.6;
  for (let row = 0; row < 6; row++) {
    const [low, high] = [floor(row), crown(row)];
    quad4(
      out,
      'wall',
      F.P(-HALF + 1.6, low, d),
      F.P(HALF - 1.6, low, d),
      F.P(HALF - 1.6, high + 1.6, d),
      F.P(-HALF + 1.6, high + 1.6, d),
      VAULT,
    );
    for (let i = -3; i <= 3; i++) {
      const x = i * PITCH;
      quad4(
        out,
        'recess',
        F.P(x - 1.35, low, d + 0.04),
        F.P(x + 1.35, low, d + 0.04),
        F.P(x + 1.35, low + 3.9, d + 0.04),
        F.P(x - 1.35, low + 3.9, d + 0.04),
        GLASS,
      );
    }
    squareStrip(out, F, low);
  }
}
function squareStrip(out, F, y) {
  quad4(
    out,
    'step',
    F.P(-HALF, y, 0),
    F.P(HALF, y, 0),
    F.P(HALF, y, -1.6),
    F.P(-HALF, y, -1.6),
    PAVING,
  );
}

export function buildMaster(out) {
  palace(out, 2);
}
/** The simplifier tore the arches and the letters, so this level is drawn as well. */
export function buildStreet(out) {
  palace(out, STREET);
}
export function buildDistrict(out) {
  palace(out, 1);
}
export function buildSkyline(out) {
  palace(out, 0);
}
