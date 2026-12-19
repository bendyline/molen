import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
export const surfaces = {
  post: { slot: 'trim', graph: 'wood_vertical', roughness: 0.97 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.98 },
  plank: { slot: 'door', graph: 'wood_vertical', roughness: 0.98 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  tread: { slot: 'trim', graph: 'stone_granite', roughness: 0.98 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.97 },
  cap: { slot: 'trim', graph: 'plaster_lime', roughness: 0.96 },
  accent: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.97 },
};
const {
  axis,
  front,
  shape: { roof, platform, frame, joints, tread, rear },
} = site;
const stones = ['847c6b', '918977', 'a39882', '8e8878', 'a09a8a', '918975'].map(rgb);
const tiles = ['494e54', '4c5255', '51585f', '4f5559', '52595e', '596067'].map(rgb);
const caps = ['a9a397', 'a5a396', 'a2a49b', 'b0aea0'].map(rgb);
const wood = ['79634e', '6c5a49', '6f5a45', '7f6951', '796755', '6a5949'].map(rgb);
const doors = ['78624d', '6f5b49'].map(rgb);
const boards = ['685544', '746351', '7a6550'].map(rgb);
const aged = rgb('675440'),
  deep = rgb('443a2e'),
  muted = rgb('6f5d46'),
  green = rgb('6f6150');
const sage = rgb('7c6957'),
  softened = rgb('8c7964'),
  lime = rgb('ae9f87');
const charcoal = rgb('2b2a26'),
  letter = rgb('c4bdab');
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const F = { P };
function box(out, slot, a, b, y, h, v, w, tint, bottom = false) {
  fbox(out, slot, F, a, b, y, h, v, w, tint, { bottom });
}
function face(out, slot, points, tint, direction, project) {
  const [a, b, c, d] = points.map((p) => P(...p));
  const x = b.map((n, i) => n - a[i]),
    y = c.map((n, i) => n - a[i]);
  const normal = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  const wanted = P(...direction);
  const flip = normal.reduce((sum, n, i) => sum + n * wanted[i], 0) < 0;
  if (d && project) {
    const order = flip ? [0, 3, 2, 1] : [0, 1, 2, 3];
    const rendered = [a, b, c, d];
    const magnitude = Math.hypot(...normal);
    out.addQuad(
      slot,
      'metric:uv',
      order.map((i) => rendered[i]),
      normal.map((v) => (flip ? -v : v) / magnitude),
      order.map((i) => project(points[i])),
      tint,
    );
  } else if (d) quad4(out, slot, a, ...(flip ? [d, c, b] : [b, c, d]), tint);
  else tri(out, slot, a, ...(flip ? [c, b] : [b, c]), tint);
}

function threshold(out, level) {
  const { half, front, back, top, bottom } = platform;
  box(out, 'stone', -half, half, bottom, top - 0.07, back, front, stones[0]);
  box(out, 'tread', -half, half, top - 0.079, top, back, front, stones[2]);
  for (const step of [tread, rear]) {
    const { center, half, toe, arrival, steps, ground, top } = step;
    const low = ground - 0.171;
    for (let i = 0; i < steps; i++) {
      const a = toe + ((arrival - toe) * i) / steps;
      const b = toe + ((arrival - toe) * (i + 1)) / steps;
      const h = ground + ((top - ground) * (i + 1)) / steps;
      box(
        out,
        'tread',
        center - half,
        center + half,
        low,
        h,
        Math.min(a, b),
        Math.max(a, b),
        stones[(i + 2) % stones.length],
      );
      if (level > 1) {
        const y = h + 0.0011;
        for (const x of [-0.295, 0.021, 0.243]) {
          const u = center + x;
          const mid = (a + b) * 0.5;
          face(
            out,
            'tread',
            [
              [u, y, mid - 0.07],
              [u + 0.017, y, mid - 0.078],
              [u + 0.023, y, mid + 0.104],
              [u + 0.006, y, mid + 0.118],
            ],
            stones[(i + 4) % stones.length],
            [0, 1, 0],
          );
        }
      }
      if (step !== tread) continue;
      const rampHeight = 0.082 + (i % 3) * 0.014;
      for (const side of [-1, 1]) {
        const edge = center + side * (half + 0.06);
        const w = 0.057 + 0.006 * (i % 3);
        const lowBlock = ground - 0.143;
        const bevel = 0.025;
        if (level < 2) {
          box(
            out,
            'stone',
            edge - w,
            edge + w,
            lowBlock,
            h + rampHeight,
            Math.min(a, b),
            Math.max(a, b),
            stones[i % stones.length],
          );
          continue;
        }
        const outer = [
          [edge - w, h, a],
          [edge + w, h, a],
          [edge + w, h, b],
          [edge - w, h, b],
        ];
        const upper = [
          [edge - w + bevel, h + rampHeight, a - 0.018],
          [edge + w - bevel, h + rampHeight * 0.93, a - 0.011],
          [edge + w - bevel, h + rampHeight * 0.94, b + 0.016],
          [edge - w + bevel, h + rampHeight, b + 0.024],
        ];
        face(out, 'stone', upper, stones[(i + 2) % stones.length], [0, 1, 0]);
        for (const [j, p] of outer.entries()) {
          const k = (j + 1) % 4,
            outward = [
              [0, 0, -1],
              [1, 0, 0],
              [0, 0, 1],
              [-1, 0, 0],
            ][j];
          face(
            out,
            'stone',
            [p, outer[k], upper[k], upper[j]],
            stones[(i + j) % stones.length],
            outward,
          );
          face(
            out,
            'stone',
            [p, outer[k], [outer[k][0], lowBlock, outer[k][2]], [p[0], lowBlock, p[2]]],
            stones[(i + j + 1) % stones.length],
            outward,
          );
        }
      }
    }
  }
}

function wallCheeks(out, level) {
  for (const {
    position: [u, v],
  } of joints) {
    const sign = Math.sign(u);
    const outline = [
      [u, v],
      [sign * 1.361, v + 0.098],
      [sign * 0.66, v + 0.108],
      [sign * 0.66, v - 0.101],
      [sign * 1.362, v - 0.103],
    ];
    const c = outline.reduce((a, p) => [a[0] + p[0] / 5, a[1] + p[1] / 5], [0, 0]);
    const pt = ([x, z], h) => [x, h, z];
    const sill = 0.205,
      h = 1.359;
    for (let j = 0; j < outline.length; j++) {
      const p = outline[j],
        q = outline[(j + 1) % outline.length];
      const dir = [sign * (q[1] - p[1]), 0, sign * (p[0] - q[0])];
      face(
        out,
        'stone',
        [pt(p, -0.324), pt(q, -0.324), pt(q, 0.508), pt(p, 0.508)],
        stones[(j + 2) % stones.length],
        dir,
      );
      face(out, 'cap', [pt(p, 0.508), pt(q, 0.508), pt(q, h), pt(p, h)], lime, dir);
      face(out, 'tread', [pt(c, h), pt(p, h), pt(q, h)], stones[3], [0, 1, 0]);
      if (level < 1) continue;
      for (const [i, y] of [sill, 0.389, 0.558, 0.732, 0.897, 1.067, 1.218].entries()) {
        const d = 0.0015 / Math.hypot(dir[0], dir[2]);
        const corner = ([x, z], h) => [x + dir[0] * d, h, z + dir[2] * d];
        face(
          out,
          'stone',
          [corner(p, y), corner(q, y), corner(q, y + 0.019), corner(p, y + 0.021)],
          stones[(i + j) % stones.length],
          dir,
        );
      }
    }
  }
}

function portal(out, level) {
  const { post, portalHalf, front, back, lintelBottom, beamTop, eaveBeam } = frame;
  for (const s of [-1, 1]) {
    const u = post * s;
    for (const v of [front, back]) {
      box(
        out,
        'tread',
        u - 0.113,
        u + 0.113,
        platform.top - 0.012,
        platform.top + 0.07,
        v - 0.134,
        v + 0.135,
        stones[3],
        true,
      );
      box(
        out,
        'post',
        u - 0.094,
        u + 0.095,
        platform.top + 0.053,
        beamTop,
        v - 0.098,
        v + 0.096,
        wood[s > 0 ? 0 : 2],
        true,
      );
      box(
        out,
        'timber',
        u - 0.147,
        u + 0.15,
        lintelBottom - 0.031,
        lintelBottom + 0.08,
        v - 0.134,
        v + 0.135,
        aged,
        true,
      );
    }
    const a = s > 0 ? portalHalf : -portalHalf - 0.106,
      b = s > 0 ? portalHalf + 0.106 : -portalHalf;
    box(
      out,
      'plank',
      a,
      b,
      platform.top + 0.061,
      lintelBottom,
      back + 0.032,
      front - 0.036,
      doors[s > 0 ? 0 : 1],
      true,
    );
    const cheek = s > 0 ? [0.658, 0.878] : [-0.878, -0.658];
    box(out, 'cap', ...cheek, platform.top + 0.022, 1.643, -0.118, 0.104, lime, true);
    box(out, 'plank', ...cheek, 1.643, 2.192, -0.11, 0.108, wood[3], true);
  }
  for (const v of [front, back]) {
    box(out, 'timber', -0.741, 0.741, lintelBottom, beamTop, v - 0.113, v + 0.107, aged, true);
    box(out, 'timber', -0.824, 0.825, 2.194, eaveBeam, v - 0.186, v + 0.185, wood[1], true);
  }
  box(out, 'timber', -0.736, 0.739, 2.392, 2.476, back - 0.076, front + 0.11, deep, true);
  if (level === 0) return;
  for (const s of [-1, 1])
    for (const v of [front, back])
      for (const [i, h] of [2.114, 2.264, 2.404].entries()) {
        const u = s * (post + 0.023 * i);
        box(
          out,
          'timber',
          u - 0.107,
          u + 0.107,
          h,
          h + 0.071,
          v - 0.194 - i * 0.069,
          v + 0.192 + i * 0.069,
          wood[(i + s + 3) % wood.length],
          true,
        );
      }
  if (level > 1)
    for (let i = 0; i < 11; i++) {
      const u = -0.701 + i * 0.138;
      box(
        out,
        'timber',
        u - 0.021,
        u + 0.021,
        2.374,
        2.395,
        back - 0.018,
        front + 0.063,
        wood[i % wood.length],
        true,
      );
    }
}
// Original gate characters 喚主門 read from right to left.
const symbols = [
  [
    [
      [0.16, 0.12],
      [0.43, 0.12],
      [0.43, 0.42],
      [0.16, 0.42],
    ],
    [
      [0.17, 0.12],
      [0.17, 0.92],
    ],
    [
      [0.17, 0.27],
      [0.43, 0.27],
    ],
    [
      [0.59, 0.12],
      [0.84, 0.12],
      [0.83, 0.91],
      [0.72, 0.94],
    ],
    [
      [0.59, 0.12],
      [0.59, 0.41],
      [0.82, 0.41],
    ],
    [
      [0.61, 0.27],
      [0.83, 0.27],
    ],
  ],
  [
    [
      [0.44, 0.1],
      [0.56, 0.23],
    ],
    [
      [0.11, 0.33],
      [0.89, 0.33],
    ],
    [
      [0.5, 0.35],
      [0.5, 0.9],
    ],
    [
      [0.22, 0.59],
      [0.79, 0.59],
    ],
    [
      [0.1, 0.9],
      [0.9, 0.9],
    ],
  ],
  [
    [
      [0.1, 0.28],
      [0.31, 0.28],
      [0.31, 0.73],
      [0.11, 0.73],
      [0.1, 0.28],
    ],
    [
      [0.52, 0.11],
      [0.41, 0.35],
    ],
    [
      [0.53, 0.17],
      [0.81, 0.17],
      [0.67, 0.37],
    ],
    [
      [0.44, 0.39],
      [0.89, 0.39],
      [0.86, 0.61],
      [0.45, 0.61],
      [0.44, 0.39],
    ],
    [
      [0.64, 0.4],
      [0.64, 0.65],
    ],
    [
      [0.36, 0.69],
      [0.96, 0.69],
    ],
    [
      [0.62, 0.62],
      [0.55, 0.78],
      [0.4, 0.91],
    ],
    [
      [0.69, 0.7],
      [0.82, 0.88],
      [0.95, 0.96],
    ],
  ],
];
function plaque(out, level) {
  const low = 2.198,
    high = 2.503,
    z = 0.856;
  box(out, 'timber', -0.429, 0.429, low, high, z - 0.065, z + 0.005, aged, true);
  box(out, 'accent', -0.417, 0.417, low + 0.022, high - 0.018, z + 0.003, z + 0.01, charcoal, true);
  if (level === 0) return;
  for (const [i, s] of symbols.entries())
    for (const stroke of s)
      for (const [j, [x, y]] of stroke.slice(0, -1).entries()) {
        const [q, h] = stroke[j + 1],
          offset = -0.376 + i * 0.256;
        const a = [offset + x * 0.22, high - 0.039 - y * 0.222, z + 0.012],
          b = [offset + q * 0.22, high - 0.039 - h * 0.222, z + 0.012];
        const dx = b[0] - a[0],
          dy = b[1] - a[1],
          d = 0.008 / Math.hypot(dx, dy);
        const move = ([x, h, v], sign) => [x - sign * d * dy, h + sign * d * dx, v];
        face(out, 'accent', [move(a, -1), move(b, -1), move(b, 1), move(a, 1)], letter, [0, 0, 1]);
      }
}
function canopy(out, level) {
  const { length, depth, hip, eaves, ridge, endLift } = roof;
  const knee = 0.61;
  const curve = (t) => t * (0.35 + 0.65 * t);
  const edge = (u, t) => [
    u * (length - hip * Math.min(1, t / knee)),
    eaves + (ridge - eaves) * curve(t) + endLift * Math.pow(Math.abs(u), 5) * (1 - 0.62 * t),
    depth * (1 - t),
  ];
  const T = (u, t, s, h = 0) => {
    const [x, y, z] = edge(u, t);
    return [x, y + h, s * z];
  };
  const ss = level === 0 ? [0, 0.278, knee, 1] : [0, 0.119, 0.244, 0.408, knee, 0.748, 0.884, 1];
  const uu =
    level === 0
      ? [-1, -0.517, 0, 0.517, 1]
      : [-1, -0.82, -0.64, -0.42, -0.21, 0, 0.21, 0.42, 0.64, 0.82, 1];
  function ribRows(n) {
    return [
      ...Array.from({ length: n }, (_, i) => [
        [-1 + (2 * i) / n, 0],
        [-1 + (2 * (i + 0.49)) / n, 0.035],
        [-1 + (2 * (i + 0.73)) / n, 0.008],
      ]).flat(),
      [1, 0],
    ];
  }
  const n = level === 0 ? 0 : level === 1 ? 9 : level === 2 ? 15 : 19;
  const longRows = n ? ribRows(n) : uu.map((u) => [u, 0]);
  const shortRows =
    level > 1
      ? ribRows(level === 2 ? 9 : 12)
      : [
          [-1, 0],
          [1, 0],
        ];
  const ts = level === 1 ? [0, 0.244, knee, 1] : ss;
  const horizontal = ([x, , z]) => [x, Math.abs(z) * 1.122];
  const across = ([x, , z]) => [z, (length - Math.abs(x)) * 1.211];
  for (const s of [-1, 1]) {
    const E = ([u, d], t) => T(u, t, s, d * (1 - 0.82 * t));
    for (const [j, t] of ts.slice(0, -1).entries()) {
      const k = ts[j + 1];
      for (const [i, u] of longRows.slice(0, -1).entries()) {
        const w = longRows[i + 1];
        face(
          out,
          'roof',
          [E(u, t), E(w, t), E(w, k), E(u, k)],
          tiles[(Math.floor(i / 3) + j) % tiles.length],
          [0, 1, 0],
          horizontal,
        );
      }
      const pa = T(s, t, -1),
        pb = T(s, t, 1),
        pc = T(s, k, 1);
      if (k <= knee) {
        function H([v, d], t) {
          const [x, y, z] = T(s, t, 1);
          return [x, y + d * 0.9 * (1 - t / knee), v * z];
        }
        for (const [i, v] of shortRows.slice(0, -1).entries()) {
          const w = shortRows[i + 1];
          face(
            out,
            'roof',
            [H(v, t), H(w, t), H(w, k), H(v, k)],
            tiles[(Math.floor(i / 3) + j) % tiles.length],
            [s, 1, 0],
            across,
          );
        }
      } else {
        face(out, 'plank', k < 1 ? [pa, pb, pc, T(s, k, -1)] : [pa, pb, pc], boards[0], [s, 0, 0]);
      }
    }
    for (const [i, u] of longRows.slice(0, -1).entries()) {
      const w = longRows[i + 1],
        a = T(u[0], 0, s, -0.073),
        b = T(w[0], 0, s, -0.073);
      face(out, 'roof', [E(u, 0), E(w, 0), b, a], tiles[Math.floor(i / 3) % tiles.length], [
        0,
        0,
        s,
      ]);
      face(
        out,
        'timber',
        [a, b, [w[0] * 0.825, 2.483, s * 0.759], [u[0] * 0.825, 2.483, s * 0.759]],
        aged,
        [0, -1, 0],
      );
    }
    for (const [i, u] of uu.slice(0, -1).entries()) {
      const w = uu[i + 1];
      face(
        out,
        'roof',
        [T(u, 0.92, s, -0.015), T(w, 0.92, s, -0.015), T(w, 1, s, 0.092), T(u, 1, s, 0.092)],
        tiles[(i + 2) % tiles.length],
        [0, 1, 0],
        horizontal,
      );
    }
    for (const [i, [u, d]] of shortRows.slice(0, -1).entries()) {
      const [q, m] = shortRows[i + 1],
        [x, y, z] = T(s, 0, 1);
      face(
        out,
        'roof',
        [
          [x, y + d * 0.9, u * z],
          [x, y + m * 0.9, q * z],
          [x, y - 0.073, q * z],
          [x, y - 0.073, u * z],
        ],
        tiles[1],
        [s, 0, 0],
      );
      face(
        out,
        'timber',
        [
          [x, y - 0.073, u * z],
          [x, y - 0.073, q * z],
          [s * 0.825, 2.483, q * 0.759],
          [s * 0.825, 2.483, u * 0.759],
        ],
        aged,
        [0, -1, 0],
      );
    }
    face(out, 'cap', [T(s, 0.92, -1, -0.015), T(s, 0.92, 1, -0.015), T(s, 1, 1, 0.092)], caps[1], [
      s,
      0,
      0,
    ]);
    if (level < 1) continue;
    for (let i = 0; i < n; i++) {
      const u = -1 + (2 * (i + 0.49)) / n;
      const [x, y, z] = T(u, 0, s);
      const r = level === 1 ? 0.049 : 0.045,
        nSides = level === 1 ? 5 : level === 2 ? 7 : 9;
      const Q = (q, r, h, v) => [x + r * Math.cos(q), y + h + r * Math.sin(q), z + s * v];
      for (let k = 0; k < nSides; k++) {
        const a = (2 * Math.PI * k) / nSides,
          b = (2 * Math.PI * (k + 1)) / nSides;
        face(
          out,
          'cap',
          [[x, y - 0.014, z + s * 0.008], Q(a, r, -0.014, 0.008), Q(b, r, -0.014, 0.008)],
          caps[i % caps.length],
          [0, 0, s],
        );
      }
      if (i % 2 === 0) {
        const h = -0.111,
          v = -0.066;
        for (let k = 0; k < nSides; k++) {
          const a = (2 * Math.PI * k) / nSides,
            b = (2 * Math.PI * (k + 1)) / nSides;
          face(
            out,
            'timber',
            [[x, y + h, z + s * v], Q(a, 0.055, h, v), Q(b, 0.055, h, v)],
            i % 4 === 0 ? softened : sage,
            [0, 0, s],
          );
          if (level > 1) {
            face(
              out,
              'timber',
              [
                Q(a, 0.055, h, v),
                Q(b, 0.055, h, v),
                Q(b, 0.05, h - 0.068, v - 0.257),
                Q(a, 0.05, h - 0.068, v - 0.257),
              ],
              i % 4 === 0 ? muted : green,
              [0, -1, 0],
            );
          }
        }
      }
    }
    if (level > 1) {
      for (let i = 1; i < shortRows.length; i += 3) {
        const u = shortRows[i][0];
        const [x, y, z0] = T(s, 0, 1, -0.019),
          z = u * z0,
          r = 0.047;
        const C = (q) => [x + s * 0.007, y + r * Math.sin(q), z + r * Math.cos(q)];
        for (let j = 0; j < 8; j++)
          face(
            out,
            'cap',
            [[x + s * 0.007, y, z], C((j * Math.PI) / 4), C(((j + 1) * Math.PI) / 4)],
            caps[i % caps.length],
            [s, 0, 0],
          );
      }
      for (const [i, t] of [knee, 0.649, 0.7, 0.756, 0.809, 0.86, 0.91, 0.954].entries()) {
        const q = T(s, t, 1, 0.006),
          r = T(s, Math.min(0.998, t + 0.013), 1, 0.007);
        face(
          out,
          'timber',
          [
            [q[0] + s * 0.003, q[1] - 0.016, -q[2]],
            [q[0] + s * 0.003, q[1] - 0.016, q[2]],
            [r[0] + s * 0.003, r[1] + 0.011, r[2]],
            [r[0] + s * 0.003, r[1] + 0.011, -r[2]],
          ],
          i % 4 === 0 ? softened : sage,
          [s, 0, 0],
        );
      }
    }
  }
}

function build(out, level) {
  threshold(out, level);
  wallCheeks(out, level);
  portal(out, level);
  plaque(out, level);
  canopy(out, level);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
