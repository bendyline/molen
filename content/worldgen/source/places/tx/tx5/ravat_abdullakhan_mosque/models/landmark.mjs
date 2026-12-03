import { readFileSync } from 'node:fs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  block,
  face,
  mix,
  palette,
  panel,
  ring,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';

export const surfaces = {
  wall: surface('wall', 'brick_longformat', 0.95),
  trim: surface('trim', 'brick_flemish', 0.91),
  lime: surface('wall', 'plaster_lime', 0.92),
  zinc: surface('roof', 'metal_standing_seam', 0.64, 0.17),
  paving: surface('foundation', 'stone_limestone_weathered', 0.96),
  wood: surface('door', 'wood_vertical', 0.86),
  metal: surface('trim', 'metal_painted', 0.8, 0.11),
};
const C = palette({
  buff: 'c3a482',
  warm: 'cbae86',
  rear: 'b09a7d',
  trim: 'ad8e6b',
  tint: 'be996f',
  darkBrick: '988069',
  softBrick: 'c8ad8c',
  light: 'dad4b8',
  green: 'bad1bf',
  mist: 'cbd9c8',
  pale: 'd7ddd0',
  shade: 'a3b9aa',
  stone: 'a7a197',
  saddle: 'a59b86',
  roof: '956b61',
  rose: '9a6f65',
  rust: '8c6054',
  steel: '819087',
  seam: '9a7164',
  oak: '866748',
  lightOak: 'b08a62',
  backing: '575449',
  shadow: '544f44',
});
const {
  axis: [U, V],
  shell,
  frontZ: Z,
  wallBottom,
  frontGrades,
  valueAtStairs,
} = JSON.parse(readFileSync(new URL('../ravat-plan.json', import.meta.url), 'utf8'));
const HALF = 14.074;
const BACK_Z = (shell[2][1] + shell[3][1]) * 0.5;
const CENTRAL = 5.35;
const G = frontGrades[4] + 0.24;
const WING = G + 6.68;
const TOP = G + 11.58;
const FRONT = [0, 0, 1],
  BACK = [0, 0, -1],
  UP = [0, 1, 0];
const P = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const shade = (a, b, f) => a.map((c, i) => mix(c, b[i], f));
const wall = (z, normal = FRONT) => ({ p: (x, y, d = 0) => [x, y, z + d], normal });
function rotated(out) {
  const add = (method) => (slot, color, points, normal, uv, vertexColor) =>
    out[method](slot, color, points.map(P), P(normal), uv, vertexColor);
  return {
    addTriangle: add('addTriangle'),
    addQuad: add('addQuad'),
    addConvexPolygon: add('addConvexPolygon'),
  };
}
const tint = (color, j) => shade(color, C.trim, ((j * 13) % 11) / 100);
const centerDoor = { x: 0, g: G, half: 1.38, spring: G + 2.18, rise: 1.01 };
const pointed = (t) => Math.sqrt(1 - t * t) * (1 - 0.18 * Math.abs(t));
const facade = [
  {
    x: -9.7,
    left: -HALF,
    right: -CENTRAL,
    half: 3.04,
    spring: G + 3.38,
    rise: 2.05,
    top: WING,
    depth: 2.08,
    g: G + 0.72,
    door: { x: -9.92, g: G + 0.72, half: 0.81, spring: G + 2.25, rise: 0.55 },
  },
  {
    x: 0,
    left: -CENTRAL,
    right: CENTRAL,
    half: 3.83,
    spring: G + 6.45,
    rise: 3.18,
    top: TOP,
    depth: 3.28,
    g: G,
    door: centerDoor,
  },
  {
    x: 9.7,
    left: CENTRAL,
    right: HALF,
    half: 3.04,
    spring: G + 3.24,
    rise: 2.09,
    top: WING,
    depth: 2.08,
    g: G - 1.22,
    door: { x: 9.82, g: G - 1.22, half: 0.88, spring: G + 1.13, rise: 0.65 },
  },
];

function board(out, opening, g, z, lod) {
  const top = opening.spring + opening.rise;
  const { x, half } = opening;
  const visibility = top - g;
  const h = Math.min(visibility, 2.7);
  const n = lod > 1 ? 12 : 8;
  for (let i = 0; i < n; i++) {
    const a = -1 + (2 * i) / n;
    const b = -1 + (2 * (i + 1)) / n;
    const ax = x + a * half,
      bx = x + b * half;
    face(
      out,
      'wood',
      [
        [ax, g, z],
        [bx, g, z],
        [bx, opening.spring + opening.rise * pointed(b), z],
        [ax, opening.spring + opening.rise * pointed(a), z],
      ],
      FRONT,
      tint(C.oak, i),
    );
  }
  if (lod === 0) return;
  const w = wall(z + 0.036);
  for (const d of [-1, 1]) {
    const a = x + d * half * 0.48;
    const left = a - half * 0.37,
      right = a + half * 0.37;
    for (const y of [g + 0.09, g + h * 0.39, g + h * 0.82])
      panel(out, 'wood', w, left, right, y, y + 0.045, 0, C.lightOak);
    for (const b of [left, right - 0.042])
      panel(out, 'wood', w, b, b + 0.042, g + 0.1, g + h * 0.85, 0, C.lightOak);
    if (lod === 1) continue;
    const cols = lod === 2 ? 4 : 6;
    const step = (right - left) / cols;
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < (lod === 2 ? 5 : 9); j++) {
        const cx = left + (i + 0.5) * step,
          cy = g + h * 0.453 + j * h * 0.038;
        const gap = Math.min(step * 0.4, h * 0.019);
        const z1 = z + 0.042;
        face(
          out,
          'wood',
          [
            [cx, cy + gap, z1],
            [cx + gap, cy, z1],
            [cx, cy - gap, z1],
            [cx - gap, cy, z1],
          ],
          FRONT,
          (i + j) % 3 ? C.lightOak : C.shadow,
        );
      }
  }
  if (lod > 1)
    panel(out, 'metal', w, x - 0.031, x + 0.031, g + h * 0.4, g + h * 0.46, 0.008, C.steel);
}

function portal(out, bay, lod) {
  const { x, left, right, half, spring, rise, top, depth, g, door } = bay;
  const p = wall(Z);
  const deep = Z - depth;
  const wings = x !== 0;
  const rim = wings ? 0.16 : 0.36;
  const archN = [6, 10, 19, 29][lod];
  const trimHalf = half + rim;
  const aperture = (t) => spring + rise * pointed(t);
  const rimHeight = (t) => aperture(t) + rim * (0.28 + 0.72 * pointed(t));
  for (const [a, b] of [
    [left, x - trimHalf],
    [x + trimHalf, right],
  ])
    panel(out, 'wall', p, a, b, wallBottom, top, 0, C.buff);
  for (const d of [-1, 1]) {
    const [a, b] = [x + d * half, x + d * trimHalf].sort((u, v) => u - v);
    panel(out, 'trim', p, a, b, wallBottom, spring, 0, C.warm);
    face(
      out,
      'lime',
      [
        [x + d * half, g, Z],
        [x + d * half, g, deep],
        [x + d * half, spring, deep],
        [x + d * half, spring, Z],
      ],
      [-d, 0, 0],
      wings ? C.shade : C.green,
    );
  }
  for (let i = 0; i < archN; i++) {
    const a = -1 + (2 * i) / archN,
      b = -1 + (2 * (i + 1)) / archN;
    const ax = x + a * half,
      bx = x + b * half;
    const ox = x + a * trimHalf,
      px = x + b * trimHalf;
    const y = aperture(a),
      ny = aperture(b),
      outer = rimHeight(a),
      next = rimHeight(b);
    face(
      out,
      'wall',
      [
        [ox, outer, Z],
        [px, next, Z],
        [px, top, Z],
        [ox, top, Z],
      ],
      FRONT,
      C.buff,
    );
    face(
      out,
      'trim',
      [
        [ax, y, Z],
        [bx, ny, Z],
        [px, next, Z],
        [ox, outer, Z],
      ],
      FRONT,
      tint(C.warm, i),
    );
    face(
      out,
      'lime',
      [
        [ax, y, Z],
        [bx, ny, Z],
        [bx, ny, deep],
        [ax, y, deep],
      ],
      [0, -1, 0],
      tint(C.green, i),
    );
    const vaultPanel = [
      [ax, spring, deep],
      [bx, spring, deep],
    ];
    if (ny > spring) vaultPanel.push([bx, ny, deep]);
    if (y > spring) vaultPanel.push([ax, y, deep]);
    face(out, 'lime', vaultPanel, FRONT, C.pale);
  }
  const dw = door.half,
    dz = deep - 0.36;
  const interior = wall(deep);
  for (const [a, b] of [
    [x - half, door.x - dw],
    [door.x + dw, x + half],
  ])
    panel(out, 'lime', interior, a, b, g, spring, 0, C.mist);
  for (let i = 0; i < archN; i++) {
    const a = -1 + (2 * i) / archN,
      b = -1 + (2 * (i + 1)) / archN;
    const ax = door.x + dw * a,
      bx = door.x + dw * b;
    const y = door.spring + door.rise * pointed(a),
      next = door.spring + door.rise * pointed(b);
    face(
      out,
      'lime',
      [
        [ax, y, deep],
        [bx, next, deep],
        [bx, spring, deep],
        [ax, spring, deep],
      ],
      FRONT,
      C.pale,
    );
    face(
      out,
      'trim',
      [
        [ax, y, deep],
        [bx, next, deep],
        [bx, next, dz],
        [ax, y, dz],
      ],
      [0, -1, 0],
      C.trim,
    );
  }
  for (const s of [-1, 1]) {
    const px = door.x + s * dw;
    face(
      out,
      'wood',
      [
        [px, g, deep],
        [px, g, dz],
        [px, door.spring, dz],
        [px, door.spring, deep],
      ],
      [-s, 0, 0],
      C.oak,
    );
  }
  board(out, door, g + 0.06, dz, lod);
  face(
    out,
    'paving',
    [
      [x - half, g, Z],
      [x + half, g, Z],
      [x + half, g, deep],
      [x - half, g, deep],
    ],
    UP,
    C.saddle,
  );
  if (!wings) {
    const port = G + 6.98;
    const points = [
      [-0.28, port],
      [0.28, port],
      [0.28, port + 0.83],
      [0, port + 1.13],
      [-0.28, port + 0.83],
    ];
    face(
      out,
      'trim',
      points.map(([w, y]) => [w, y, deep + 0.005]),
      FRONT,
      C.trim,
    );
    const width = 0.22,
      h = 0.758,
      lo = port + 0.09;
    face(
      out,
      'wood',
      [
        [-width, lo, deep + 0.013],
        [width, lo, deep + 0.013],
        [width, lo + h, deep + 0.013],
        [0, lo + h + 0.165, deep + 0.013],
        [-width, lo + h, deep + 0.013],
      ],
      FRONT,
      C.shadow,
    );
    if (lod > 0) {
      const screen = wall(deep + 0.022);
      for (const q of [-0.141, -0.064, 0.014, 0.09, 0.16])
        panel(out, 'wood', screen, q - 0.011, q + 0.011, lo, lo + h, 0, C.lightOak);
      for (let i = 1; i < 8; i++)
        panel(
          out,
          'wood',
          screen,
          -width,
          width,
          lo + (i * h) / 8 - 0.013,
          lo + (i * h) / 8 + 0.013,
          0,
          C.lightOak,
        );
    }
  }
  if (lod > 0) {
    const h = top - (wings ? 0.16 : 0.21);
    for (const [y, w] of [
      [h, 0.12],
      [h - (wings ? 0.08 : 0.65), 0.069],
    ]) {
      panel(out, 'trim', p, left, right, y - w, y, 0.022, C.darkBrick);
      panel(out, 'trim', p, left, right, y, y + 0.042, 0.038, C.warm);
    }
    if (!wings) {
      for (const offset of [0.27, 0.62]) {
        const h = top - (offset === 0.27 ? 0.26 : 0.88);
        const a = left + offset;
        const b = right - offset;
        panel(out, 'trim', p, a, b, h - 0.075, h, 0.049, C.trim);
        for (const x of [a, b - 0.076]) {
          panel(out, 'trim', p, x, x + 0.076, g + 0.3, h, 0.049, C.trim);
          panel(out, 'wall', p, x + 0.076, x + 0.162, g + 0.3, h, 0.034, C.warm);
        }
      }
    }
  }
}

function building(out, lod) {
  const rear = BACK_Z + 0.014;
  const centerTop = G + 6.89;
  const backBounds = [
    [-HALF, -CENTRAL, WING],
    [-CENTRAL, CENTRAL, centerTop],
    [CENTRAL, HALF, WING],
  ];
  const backstop = Z - 3.67;
  for (const [a, b, y] of backBounds) {
    block(out, 'wall', a, wallBottom, rear, b - a, y - wallBottom, backstop - rear, C.rear);
    if (y === WING)
      face(
        out,
        'wall',
        [
          [a, y, backstop],
          [b, y, backstop],
          [b, y, Z - 0.03],
          [a, y, Z - 0.03],
        ],
        UP,
        C.buff,
      );
    for (const [x, n] of [
      [a, [-1, 0, 0]],
      [b, [1, 0, 0]],
    ])
      face(
        out,
        'wall',
        [
          [x, wallBottom, backstop],
          [x, wallBottom, Z],
          [x, y, Z],
          [x, y, backstop],
        ],
        n,
        C.rear,
      );
  }
  const rise = G + 6.675;
  const rearOfPortal = backstop - 0.026;
  block(
    out,
    'wall',
    -CENTRAL + 0.012,
    TOP - 0.034,
    rearOfPortal,
    CENTRAL * 2 - 0.024,
    0.034,
    Z - rearOfPortal - 0.014,
    C.warm,
  );
  for (const s of [-1, 1]) {
    const x = s * CENTRAL;
    face(
      out,
      'wall',
      [
        [x, centerTop, Z],
        [x, centerTop, rearOfPortal],
        [x, TOP, rearOfPortal],
        [x, TOP, Z],
      ],
      [s, 0, 0],
      C.buff,
    );
  }
  face(
    out,
    'wall',
    [
      [-CENTRAL, rise, rearOfPortal],
      [CENTRAL, rise, rearOfPortal],
      [CENTRAL, TOP, rearOfPortal],
      [-CENTRAL, TOP, rearOfPortal],
    ],
    BACK,
    C.rear,
  );
  const plinth = wallBottom - 0.014;
  for (const [index, { x, half, g }] of facade.entries()) {
    const n = index === 1 ? 2 : 1;
    const end = Z + (index === 1 ? 0.57 : 0.19);
    const bottom =
      index === 1 ? Math.min(g - 0.13, Math.max(...valueAtStairs[2].grade) + 0.088) : g - 0.16;
    for (let k = 0; k < n; k++) {
      const a = mix(end, Z - 0.03, k / n),
        b = mix(end, Z - 0.03, (k + 1) / n);
      const y = n === 1 ? g + 0.012 : mix(bottom, g + 0.014, k / (n - 1));
      block(out, 'paving', x - half + 0.11, plinth, b, half * 2 - 0.22, y - plinth, a - b, C.stone);
    }
  }
  if (lod > 0) {
    for (const [a, b, y] of backBounds) {
      const z = rear - 0.022;
      panel(out, 'trim', wall(z, BACK), a, b, y - 0.21, y - 0.04, 0, C.darkBrick);
      panel(out, 'trim', wall(z - 0.025, BACK), a, b, y - 0.093, y - 0.05, 0, C.warm);
    }
    for (const side of [-1, 1]) {
      const a = side * HALF;
      for (const j of [0, 1, 2]) {
        const z = rear + 1.84 + j * 2.38;
        const g = G + (side < 0 ? 1.2 : 0.82);
        const o = [
          [a, g, z],
          [a, g, z + 0.45],
          [a, g + 1.03, z + 0.45],
          [a, g + 1.24, z + 0.226],
          [a, g + 1.03, z],
        ];
        face(
          out,
          'trim',
          o.map(([x, y, f]) => [x + side * 0.006, y, f]),
          [side, 0, 0],
          C.darkBrick,
        );
        if (lod > 1)
          face(
            out,
            'lime',
            o.map(([x, y, f]) => [
              x + side * 0.016,
              mix(g + 0.61, y, 0.78),
              mix(z + 0.224, f, 0.77),
            ]),
            [side, 0, 0],
            C.shadow,
          );
      }
    }
  }
}

function rooftop(out, lod) {
  const r = lod === 0 ? 12 : lod === 1 ? 20 : 28;
  const y = G + 6.67;
  const center = [0.05, -2.16];
  const profile = [
    [y, 4.16],
    [y + 0.32, 4.06],
    [y + 1.03, 3.54],
    [y + 1.65, 2.78],
    [y + 2.14, 1.66],
    [y + 2.45, 0.018],
  ];
  ring(out, 'zinc', center, profile, r, C.roof);
  if (lod > 0) {
    for (let i = 0; i < r; i += 2) {
      const angle = (2 * Math.PI * i) / r;
      const pp = ([height, d]) => [
        center[0] + Math.cos(angle) * d,
        height + 0.018,
        center[1] + Math.sin(angle) * d,
      ];
      for (let k = 1; k < profile.length; k++)
        beam(out, 'zinc', pp(profile[k - 1]), pp(profile[k]), 0.036, 0.022, C.seam);
    }
  }
  for (const sign of [-1, 1]) {
    const x = sign * 9.73;
    const sideProfile = [
      [WING - 0.15, 2.8],
      [WING + 0.13, 2.58],
      [WING + 0.38, 2.27],
      [WING + 0.685, 1.06],
      [WING + 0.82, 0.53],
      [WING + 0.87, 0.018],
    ];
    for (const z of [-3.58, 1.9])
      ring(out, 'zinc', [x, z], sideProfile, [8, 10, 16, 16][lod], C.rose);
    block(
      out,
      'zinc',
      x - 4.23,
      WING - 0.033,
      BACK_Z + 0.11,
      8.46,
      0.052,
      Z - BACK_Z - 0.14,
      C.rust,
    );
  }
  for (const [a, b, top] of [
    [-HALF, -CENTRAL, WING],
    [-CENTRAL, CENTRAL, TOP],
    [CENTRAL, HALF, WING],
  ])
    block(out, 'zinc', a, top - 0.022, Z - 0.3, b - a, 0.062, 0.352, C.steel);
}

function build(out, lod) {
  const mesh = rotated(out);
  building(mesh, lod);
  for (const bay of facade) portal(mesh, bay, lod);
  rooftop(mesh, lod);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
