import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.96 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.92 },
  upright: { slot: 'trim', graph: 'wood_vertical', roughness: 0.93 },
  lattice: { slot: 'door', graph: 'wood_vertical', roughness: 0.94 },
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.98 },
  tip: { slot: 'trim', graph: 'stone_granite', roughness: 0.97 },
  yard: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.99 },
};
const {
  axis,
  front,
  shape: { roof, slab, frame, gradePatch },
} = site;
const { unitU, unitV } = site;
const P = (u, y, v) => [
  u * unitU * axis[0] + v * unitV * front[0],
  y,
  u * unitU * axis[1] + v * unitV * front[1],
];
const palette = (names) => names.split(' ').map(rgb);
const tileTints = palette('465360 54616d 4b5966 505d68 586571');
const wood = palette('8b7460 7a6957 837261 6d5b4c 92806d 625347');
const masonry = palette('a8a49a b4ada1 a19b90 babaad a4a295 a29f95');
const soil = palette('b9a484 b6a185 b5a285 b4a083');
const pale = rgb('dad2bd');
const plaster = rgb('e7e2d9');
const foundation = rgb('a8a298');
const underRoof = rgb('aca28b');
const shadow = rgb('523c34');
const plaque = rgb('3d3732');
const panel = rgb('643f2e');
const box = (out, slot, a, b, y, yy, v, w, c, bottom = false) =>
  fbox(out, slot, { P }, a, b, y, yy, v, w, c, { bottom });
function face(out, slot, points, color, n) {
  const [a, b, c, d] = points.map((p) => P(...p));
  const normal = P(...n);
  const x = b.map((v, i) => v - a[i]),
    y = c.map((v, i) => v - a[i]);
  const area = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  const reverse = area.reduce((s, v, i) => s + v * normal[i], 0) < 0;
  if (d && slot === 'tile' && n[1] > 0.5) {
    const magnitude = Math.hypot(...area);
    const order = reverse ? [0, 3, 2, 1] : [0, 1, 2, 3];
    const vertices = [a, b, c, d];
    out.addQuad(
      slot,
      'metric:uv',
      order.map((i) => vertices[i]),
      area.map((value) => (value * (reverse ? -1 : 1)) / magnitude),
      order.map((i) => [points[i][0], Math.abs(points[i][2])]),
      color,
    );
  } else if (d) quad4(out, slot, a, ...(reverse ? [d, c, b] : [b, c, d]), color);
  else tri(out, slot, a, ...(reverse ? [c, b] : [b, c]), color);
}

function grade(out, level) {
  const { us, vs, gradeSamples } = gradePatch;
  const a =
    level === 0
      ? [0, 3, 7, 11, 14]
      : level === 1
        ? [0, 2, 3, 5, 7, 9, 11, 12, 14]
        : us.map((_, i) => i);
  const b =
    level === 0 ? [0, 3, 9, 12] : level === 1 ? [0, 2, 3, 5, 6, 8, 9, 10, 12] : vs.map((_, i) => i);
  const p = (i, j) => [us[a[i]], gradeSamples[b[j]][a[i]], vs[b[j]]];
  for (let j = 1; j < b.length; j++)
    for (let i = 1; i < a.length; i++) {
      const points = [p(i - 1, j - 1), p(i, j - 1), p(i, j), p(i - 1, j)];
      face(
        out,
        'yard',
        [points[0], points[1], points[2]],
        soil[(i + 3 * j) % soil.length],
        [0, 1, 0],
      );
      face(
        out,
        'yard',
        [points[0], points[2], points[3]],
        soil[(i + 3 * j) % soil.length],
        [0, 1, 0],
      );
    }
}
function footing(out, level) {
  const { half, front, back, top, bottom } = slab;
  const charcoal = rgb('42484c');
  box(out, 'stone', -half, half, bottom, top, back, front, foundation, true);
  const border = 0.36;
  for (const s of [-1, 1]) {
    const v = s === 1 ? front - border - 0.085 : back + 0.1;
    box(
      out,
      'stone',
      -half + 0.106,
      half - 0.106,
      top - 0.018,
      top + 0.007,
      v,
      v + border,
      charcoal,
    );
    const u = s * (half - border / 2 - 0.115);
    box(
      out,
      'stone',
      u - border / 2,
      u + border / 2,
      top - 0.021,
      top + 0.007,
      back + 0.115,
      front - 0.122,
      charcoal,
    );
    if (level > 0)
      for (let i = 0, n = level === 1 ? 10 : 20; i < n; i++) {
        const a = -half + (2 * half * (i + 0.043)) / n,
          b = -half + (2 * half * (i + 0.951)) / n;
        const edge = s === 1 ? front : back;
        face(
          out,
          'stone',
          [
            [a, bottom + 0.12, edge + s * 0.012],
            [b, bottom + 0.12, edge + s * 0.012],
            [b - 0.016, top - 0.011, edge + s * 0.019],
            [a + 0.019, top - 0.012, edge + s * 0.016],
          ],
          masonry[(i + 2 + s + 6) % masonry.length],
          [0, 0, s],
        );
        const z = v + 0.008;
        face(
          out,
          'stone',
          [
            [a, top + 0.009, z],
            [b, top + 0.009, z],
            [b - 0.019, top + 0.009, z + border - 0.016],
            [a + 0.013, top + 0.009, z + border - 0.02],
          ],
          palette('333b41 3c474c 495158 43484c')[(i + 2 + s) % 4],
          [0, 1, 0],
        );
      }
  }
}

function column(out, u, v, level, index) {
  const r = frame.post,
    y = slab.top;
  const rim = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ],
    radius = level === 0 ? 1.67 : 1.89;
  for (const [i, [a, b]] of rim.entries()) {
    const [c, d] = rim[(i + 1) % rim.length];
    const w0 = r * (radius + 0.056 * ((i + index) % 3)),
      w1 = r * 1.073;
    face(
      out,
      'stone',
      [
        [u + a * w0, y, v + b * w0],
        [u + c * w0, y, v + d * w0],
        [u + c * w1, y + 0.24, v + d * w1],
        [u + a * w1, y + 0.24, v + b * w1],
      ],
      masonry[(i + index) % masonry.length],
      [a + c, 0, b + d],
    );
  }
  box(
    out,
    'upright',
    u - r,
    u + r,
    y + 0.218,
    frame.upper,
    v - r,
    v + r,
    wood[(index + 1) % wood.length],
  );
  if (level > 0) {
    box(
      out,
      'timber',
      u - r - 0.056,
      u + r + 0.057,
      frame.beam + 0.015,
      frame.beam + 0.172,
      v - r - 0.04,
      v + r + 0.049,
      wood[(index + 3) % wood.length],
      true,
    );
    box(
      out,
      'timber',
      u - r - 0.114,
      u + r + 0.115,
      frame.beam + 0.161,
      frame.beam + 0.249,
      v - r - 0.079,
      v + r + 0.08,
      wood[2],
      true,
    );
  }
}

function latticeDoor(out, level, left, right, low, high, Q) {
  const b = (slot, x, w, y, h, z, t, c) =>
    fbox(out, slot, { P: (u, y, v) => P(...Q(u, y, v)) }, x, w, y, h, z, t, c);
  const spacing = 0.015,
    mid = (left + right) / 2;
  b('timber', left - 0.04, right + 0.04, low - 0.054, high + 0.055, -0.088, -0.012, wood[3]);
  for (const [a, w] of [
    [left, mid - spacing / 2],
    [mid + spacing / 2, right],
  ]) {
    b('lattice', a, w, low, high, -0.022, 0.031, shadow);
    if (level === 0) continue;
    for (const x of [a + 0.003, w - 0.048])
      b('upright', x, x + 0.045, low, high, 0.03, 0.055, wood[2]);
    b('lattice', a + 0.032, w - 0.031, low + 0.04, low + 0.285, 0.025, 0.053, panel);
    b('timber', a + 0.032, w - 0.032, high - 0.054, high - 0.014, 0.029, 0.056, wood[1]);
    const n = level === 1 ? 9 : level === 2 ? 14 : 18;
    const radius = level === 1 ? 0.007 : 0.0055,
      z = 0.047;
    for (let i = 0; i < n; i++) {
      const u = a + 0.05 + ((w - a - 0.1) * (i + 0.4)) / n;
      face(
        out,
        'lattice',
        [
          [u - radius, low + 0.29, z],
          [u + radius, low + 0.29, z],
          [u + radius, high - 0.056, z],
          [u - radius, high - 0.056, z],
        ].map((p) => Q(...p)),
        wood[(i + 1) % wood.length],
        Q(0, 0, 1).map((v, j) => v - Q(0, 0, 0)[j]),
      );
    }
    const h = high - low;
    const nBars = level === 1 ? 6 : level === 2 ? 11 : 15;
    for (let i = 0; i < nBars; i++) {
      const y = low + 0.303 + ((h - 0.378) * (i + 0.36)) / nBars;
      const z = 0.05;
      face(
        out,
        'lattice',
        [
          [a + 0.041, y - 0.004, z],
          [w - 0.042, y - 0.004, z],
          [w - 0.042, y + 0.004, z],
          [a + 0.041, y + 0.004, z],
        ].map((p) => Q(...p)),
        wood[1],
        Q(0, 0, 1).map((v, j) => v - Q(0, 0, 0)[j]),
      );
    }
  }
}

function rooms(out, level) {
  const { x, front: f, back: b, deck, beam: beamY, upper } = frame;
  const room = { left: -2.055, right: 2.055, front: 0.485, back: -1.367 };
  const v = (s) => (s === 1 ? f : b);
  const span = x.at(-1) + 0.16;
  const finish = rgb('827d71');
  box(out, 'timber', -span, span, deck - 0.118, deck, b - 0.159, f + 0.196, finish, true);
  if (level > 0)
    for (let i = 0, count = [0, 12, 28, 46][level]; i < count; i++) {
      const u = -span + (2 * span * i) / count;
      face(
        out,
        'timber',
        [
          [u, deck + 0.001, b - 0.148],
          [u + 0.005, deck + 0.001, b - 0.148],
          [u + 0.006, deck + 0.001, f + 0.189],
          [u + 0.001, deck + 0.001, f + 0.189],
        ],
        shadow,
        [0, 1, 0],
      );
    }
  for (const [i, u] of x.entries()) {
    column(out, u, f, level, i);
    column(out, u, b, level, i + 1);
  }
  for (const s of [-1, 1]) {
    const u = s * x.at(-1);
    if (level > 0) column(out, u, 0.037, level, 3);
    box(
      out,
      'timber',
      u - 0.122,
      u + 0.122,
      beamY - 0.056,
      upper,
      b - 0.193,
      f + 0.201,
      wood[3],
      true,
    );
    box(
      out,
      'timber',
      -span - 0.024,
      span + 0.024,
      beamY - 0.056,
      upper,
      v(s) - 0.118,
      v(s) + 0.122,
      wood[1],
      true,
    );
  }
  const low = deck + 0.045,
    high = beamY - 0.287;
  for (const [left, right] of [
    [room.left, 0.0],
    [0.0, room.right],
  ]) {
    const a = left + 0.276,
      w = right - 0.275;
    box(out, 'lime', left, right, high, beamY, room.front - 0.061, room.front + 0.058, plaster);
    box(out, 'lime', left, a, deck, high, room.front - 0.059, room.front + 0.061, plaster);
    box(out, 'lime', w, right, deck, high, room.front - 0.061, room.front + 0.06, plaster);
    latticeDoor(out, level, a, w, low, high, (u, y, d) => [u, y, room.front + d]);
    box(
      out,
      'timber',
      left,
      right,
      high - 0.023,
      high + 0.064,
      room.front - 0.074,
      room.front + 0.067,
      wood[1],
    );
  }
  box(
    out,
    'lime',
    room.left,
    room.right,
    deck,
    beamY,
    room.back - 0.056,
    room.back + 0.062,
    plaster,
  );
  for (const s of [-1, 1]) {
    const u = s > 0 ? room.right : room.left;
    const a = room.back + 0.213,
      w = room.front - 0.3;
    box(out, 'lime', u - 0.062, u + 0.061, high, beamY, room.back, room.front, plaster);
    box(out, 'lime', u - 0.061, u + 0.061, deck, high, room.back, a, plaster);
    box(out, 'lime', u - 0.061, u + 0.061, deck, high, w, room.front, plaster);
    latticeDoor(out, level, s > 0 ? -w : a, s > 0 ? -a : w, low, high, (t, y, d) => [
      u + s * d,
      y,
      -s * t,
    ]);
    box(
      out,
      'timber',
      u - 0.072,
      u + 0.074,
      high - 0.032,
      high + 0.071,
      room.back,
      room.front,
      wood[2],
    );
    box(out, 'timber', u - 0.069, u + 0.071, deck, deck + 0.092, room.back, room.front, wood[3]);
    for (const z of [room.front, room.back])
      box(out, 'upright', u - 0.074, u + 0.077, deck, beamY, z - 0.063, z + 0.064, wood[2]);
    if (level > 1)
      for (const z of [room.back - 0.065, room.front + 0.065])
        box(out, 'timber', u - 0.077, u + 0.078, 1.426, 1.505, z - 0.191, z + 0.194, wood[1], true);
  }
  box(out, 'upright', -0.091, 0.09, deck, beamY, room.front - 0.08, room.front + 0.077, wood[1]);
  if (level > 0) {
    const y = beamY - 0.081,
      z = f + 0.165;
    box(out, 'timber', -0.648, 0.649, y, y + 0.354, z - 0.029, z + 0.05, pale, true);
    const chars = [
      [
        [0.16, 0.65, 0.82, 0.65],
        [0.22, 0.5, 0.76, 0.5],
        [0.47, 0.88, 0.47, 0.7],
        [0.57, 0.7, 0.57, 0.61],
        [0.22, 0.42, 0.76, 0.42],
        [0.24, 0.41, 0.24, 0.13],
        [0.76, 0.42, 0.76, 0.13],
        [0.25, 0.13, 0.75, 0.13],
        [0.41, 0.38, 0.41, 0.18],
        [0.62, 0.38, 0.62, 0.18],
      ],
      [
        [0.49, 0.9, 0.07, 0.57],
        [0.5, 0.89, 0.93, 0.57],
        [0.24, 0.6, 0.74, 0.6],
        [0.13, 0.52, 0.87, 0.52],
        [0.23, 0.44, 0.78, 0.44],
        [0.23, 0.44, 0.23, 0.16],
        [0.78, 0.44, 0.78, 0.16],
        [0.25, 0.16, 0.79, 0.16],
        [0.31, 0.31, 0.71, 0.31],
      ],
      [
        [0.09, 0.76, 0.52, 0.76],
        [0.31, 0.76, 0.31, 0.48],
        [0.16, 0.42, 0.58, 0.42],
        [0.51, 0.57, 0.93, 0.57],
        [0.51, 0.72, 0.93, 0.72],
        [0.71, 0.89, 0.71, 0.65],
        [0.59, 0.46, 0.9, 0.46],
        [0.59, 0.34, 0.9, 0.34],
        [0.58, 0.22, 0.9, 0.22],
        [0.9, 0.48, 0.9, 0.1],
        [0.72, 0.12, 0.88, 0.1],
      ],
    ];
    for (const [i, lines] of chars.entries())
      for (const [a, b, c, d] of lines) {
        const S = (u, v) => P(-0.522 + i * 0.352 + u * 0.257, y + 0.033 + v * 0.277, z + 0.052);
        beam(out, 'timber', S(a, b), S(c, d), 0.013, 0.004, plaque);
      }
  }
}

function walls(out, level) {
  rooms(out, level);
}

function canopy(out, level) {
  const { half, depth, eaves, ridge, endRise, hipStop, ridgeHalf } = roof;
  const x = (t) => half - (half - ridgeHalf) * Math.min(t / hipStop, 1);
  const y = (u, t) =>
    eaves +
    (ridge - eaves) * t * (0.46 + 0.54 * t) +
    endRise * Math.pow(Math.abs(u), 4) * (1 - 0.53 * t);
  const broad = (s, u, t, h = 0) => [x(t) * u, y(u, t) + h, s * depth * (1 - t)];
  const hip = (s, u, t, h = 0) => [
    s * x(t),
    y(1, t) + h - (1 - Math.pow(Math.abs(u), 3)) * 0.198 * (1 - t / hipStop),
    u * depth * (1 - t),
  ];
  const values =
    level === 0
      ? [-1, -0.48, 0, 0.48, 1]
      : level === 1
        ? [-1, -0.77, -0.42, 0, 0.42, 0.77, 1]
        : [-1, -0.885, -0.66, -0.37, 0, 0.37, 0.66, 0.885, 1];
  const steps =
    level === 0
      ? [0, 0.25, hipStop, 1]
      : level === 1
        ? [0, 0.25, hipStop, 0.76, 1]
        : [0, 0.144, 0.315, hipStop, 0.687, 0.827, 0.921, 1];
  for (const s of [-1, 1])
    for (const [p, stop, tangent, vertical] of [
      [broad, 1, [0, 0, s], [1, 0]],
      [hip, hipStop, [s, 0, 0], [0, 1]],
    ]) {
      const z = (u, t, h) => p(s, u, t, h);
      for (const [i, a] of values.slice(0, -1).entries()) {
        const b = values[i + 1];
        for (const [j, t] of steps.slice(0, -1).entries()) {
          if (t >= stop) break;
          const q = steps[j + 1];
          face(
            out,
            'tile',
            [z(a, t), z(b, t), z(b, q), z(a, q)],
            tileTints[(i + j * 3) % tileTints.length],
            [0, 1, 0],
          );
          face(
            out,
            'lime',
            [z(a, t, -0.096), z(b, t, -0.096), z(b, q, -0.096), z(a, q, -0.096)],
            underRoof,
            [0, -1, 0],
          );
        }
        face(
          out,
          'tile',
          [z(a, 0), z(b, 0), z(b, 0, -0.113), z(a, 0, -0.113)],
          tileTints[2],
          tangent,
        );
        face(
          out,
          'timber',
          [z(a, 0, -0.106), z(b, 0, -0.106), z(b, 0, -0.178), z(a, 0, -0.178)],
          wood[3],
          tangent,
        );
      }
      const ribs = [0, vertical[0] ? 17 : 10, vertical[0] ? 33 : 18, vertical[0] ? 46 : 25][level];
      for (let i = 0; i < ribs; i++) {
        const u = -0.977 + (1.954 * (i + 0.5)) / ribs,
          r = 0.3 / ribs;
        for (const [j, t] of steps.slice(0, -1).entries()) {
          if (t >= stop) break;
          const q = steps[j + 1],
            h = 0.042 + 0.009 * (i % 3);
          face(
            out,
            'tile',
            [z(u - r, t, 0.005), z(u, t, h), z(u, q, h), z(u - r, q, 0.005)],
            tileTints[(i + j) % tileTints.length],
            [0, 1, 0],
          );
          face(
            out,
            'tile',
            [z(u, t, h), z(u + r, t, 0.005), z(u + r, q, 0.005), z(u, q, h)],
            tileTints[(i + j + 1) % tileTints.length],
            [0, 1, 0],
          );
        }
        const center = z(u, 0, -0.026);
        const d = vertical[0] ? 0.065 : 0.058;
        const cap = (theta) => [
          center[0] + d * Math.cos(theta) * vertical[0] + tangent[0] * 0.018,
          center[1] + d * 0.78 * Math.sin(theta),
          center[2] + d * Math.cos(theta) * vertical[1] + tangent[2] * 0.018,
        ];
        for (let j = 0; j < 6; j++)
          face(
            out,
            'tip',
            [center, cap((j * Math.PI) / 3), cap(((j + 1) * Math.PI) / 3)],
            j % 5 === 0 ? masonry[(i + 2) % masonry.length] : pale,
            tangent,
          );
        if (level > 1) {
          const rafterStops = [0, stop * 0.24, stop * 0.49, stop * 0.73];
          for (const [j, t] of rafterStops.slice(0, -1).entries()) {
            const a = z(u, t, -0.151),
              b = z(u, rafterStops[j + 1], -0.151);
            beam(out, 'timber', P(...a), P(...b), 0.073, 0.086, wood[i % wood.length]);
          }
        }
      }
    }
  const gableDepth = depth * (1 - hipStop);
  const gableY = (q) => y(1, 1 - Math.abs(q) / depth) - 0.065;
  const lanes = [-gableDepth, -gableDepth * 0.56, 0, gableDepth * 0.56, gableDepth];
  for (const s of [-1, 1])
    for (const [i, v] of lanes.slice(0, -1).entries()) {
      const w = lanes[i + 1],
        a = s * ridgeHalf,
        b = y(1, hipStop) - 0.102;
      face(
        out,
        'upright',
        [
          [a, b, v],
          [a, b, w],
          [a, gableY(w), w],
          [a, gableY(v), v],
        ],
        wood[(i + 1) % wood.length],
        [s, 0, 0],
      );
    }
  for (const [i, a] of values.slice(0, -1).entries()) {
    const b = values[i + 1],
      d = 0.093;
    const r = (u, z, h) => [u * ridgeHalf, y(u, 1) + h, z];
    face(
      out,
      'tile',
      [r(a, -d, 0.153), r(b, -d, 0.153), r(b, d, 0.153), r(a, d, 0.153)],
      tileTints[0],
      [0, 1, 0],
    );
    for (const s of [-1, 1])
      face(
        out,
        'tile',
        [r(a, d * s, -0.107), r(b, d * s, -0.107), r(b, d * s, 0.153), r(a, d * s, 0.153)],
        tileTints[i % tileTints.length],
        [0, 0, s],
      );
  }
  const ceilingY = (u, v) => {
    const tv = 1 - Math.abs(v) / depth;
    const tu = (hipStop * (half - Math.abs(u))) / (half - ridgeHalf);
    return (tv <= tu ? broad(1, u / x(tv), tv) : hip(1, v / (depth * (1 - tu)), tu))[1] - 0.075;
  };
  const closure = (terms, point, n) => {
    const seamY = frame.upper + 0.007;
    for (const [i, a] of terms.slice(0, -1).entries()) {
      const b = terms[i + 1],
        [x0, z0] = point(a),
        [x1, z1] = point(b);
      face(
        out,
        'timber',
        [
          [x0, seamY, z0],
          [x1, seamY, z1],
          [x1, ceilingY(x1, z1), z1],
          [x0, ceilingY(x0, z0), z0],
        ],
        wood[1],
        n,
      );
    }
  };
  for (const s of [-1, 1]) {
    const v = s === 1 ? frame.front : frame.back;
    closure([-4.13, -2.06, 0, 2.06, 4.13], (u) => [u, v], [0, 0, s]);
    closure([frame.back, -1.225, 0, 1.07, frame.front], (v) => [s * 4.13, v], [s, 0, 0]);
  }
}

function build(out, level) {
  grade(out, level);
  footing(out, level);
  walls(out, level);
  canopy(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
