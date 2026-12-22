import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
  plank: { slot: 'door', graph: 'wood_vertical', roughness: 0.97 },
  yard: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.98 },
  tread: { slot: 'trim', graph: 'stone_granite', roughness: 0.98 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.97 },
  cap: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  panel: { slot: 'wall', graph: 'wood_plain', roughness: 0.96 },
};
const {
  axis,
  front,
  shape: { roof, slab, frame, room, brow, gradePatch },
} = site;
const stone = ['89867d', '7a776c', 'a6a39a', '8e8a7c', '838176'].map(rgb);
const tiles = ['48515d', '505961', '505c68', '4d5865', '555f6a'].map(rgb);
const caps = ['aeb0a6', 'b8b8b0', 'a2a59f', 'b0aea4'].map(rgb);
const wood = ['746758', '685d54', '797164', '756b60', '8a7b67', '807261'].map(rgb);
const aged = rgb('5d554c');
const deep = rgb('403a33');
const plaster = rgb('b9b29e');
const silver = rgb('aa9f8b');
const marker = rgb('cabd9d');
const { unitU, unitV } = site;
const P = (u, y, v) => [
  u * unitU * axis[0] + v * unitV * front[0],
  y,
  u * unitU * axis[1] + v * unitV * front[1],
];
const F = { P };
const box = (out, slot, a, b, y, h, v, w, tint, bottom = false) =>
  fbox(out, slot, F, a, b, y, h, v, w, tint, { bottom });
function face(out, slot, points, tint, direction, project) {
  const [a, b, c, d] = points.map((p) => P(...p));
  const x = b.map((n, i) => n - a[i]);
  const y = c.map((n, i) => n - a[i]);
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
      normal.map((k) => (flip ? -k : k) / magnitude),
      order.map((i) => project(points[i])),
      tint,
    );
  } else if (d) quad4(out, slot, a, ...(flip ? [d, c, b] : [b, c, d]), tint);
  else tri(out, slot, a, ...(flip ? [c, b] : [b, c]), tint);
}

function slopedTileRoof(out, level) {
  const { length, depth, eaves, ridge, endLift } = roof;
  box(
    out,
    'timber',
    -length + 0.241,
    length - 0.239,
    frame.upper - 0.074,
    frame.upper - 0.02,
    -2.673,
    2.699,
    aged,
    true,
  );
  const tValues = level === 0 ? [0, 0.31, 0.67, 1] : [0, 0.15, 0.31, 0.51, 0.7, 0.858, 1];
  const count = [8, 11, 42, 52][level];
  const lanes = level === 0 ? 1 : 3;
  const T = (u, t, s, d = 0) => [
    u * length,
    eaves +
      (ridge - eaves) * t * (0.451 + 0.549 * t) +
      endLift * Math.pow(Math.abs(u), 6) * (1 - 0.53 * t) +
      d,
    s * depth * (1 - t),
  ];
  const rungs = Array.from({ length: lanes * count + 1 }, (_, i) => [
    (i * 2) / (lanes * count) - 1,
    lanes === 1 ? 0 : [0, 0.033, 0.012][i % 3],
  ]);
  for (const s of [-1, 1]) {
    for (const [j, t] of tValues.slice(0, -1).entries()) {
      const k = tValues[j + 1];
      for (const [i, [a, h]] of rungs.slice(0, -1).entries()) {
        const [b, y] = rungs[i + 1];
        const U = (u, t, d) => T(u, t, s, d * (1 - 0.71 * t));
        face(
          out,
          'roof',
          [U(a, t, h), U(b, t, y), U(b, k, y), U(a, k, h)],
          tiles[(i + j) % tiles.length],
          [0, 1, 0],
          ([x, , z]) => [x, Math.abs(z) * 1.18],
        );
      }
    }
    for (const [i, [a, h]] of rungs.slice(0, -1).entries()) {
      const [b, y] = rungs[i + 1];
      const A = T(a, 0, s, -0.078),
        B = T(b, 0, s, -0.078);
      face(out, 'roof', [T(a, 0, s, h), T(b, 0, s, y), B, A], tiles[i % tiles.length], [0, 0, s]);
      face(
        out,
        'timber',
        [
          A,
          B,
          [b * (length - 0.114), frame.upper - 0.043, s * 2.69],
          [a * (length - 0.114), frame.upper - 0.043, s * 2.69],
        ],
        aged,
        [0, -1, 0],
      );
    }
    for (let i = 0; i < count; i++) {
      const u = -1 + (2 * (i + 0.5)) / count;
      const [x, y, z] = T(u, 0, s, -0.02);
      if (level === 0) continue;
      const rings = level === 1 ? 5 : 8;
      const ring = (a, r, y, v) => [x + r * Math.cos(a), y + r * Math.sin(a), z + s * v];
      for (let j = 0; j < rings; j++) {
        const a = (j * 2 * Math.PI) / rings,
          b = ((j + 1) * 2 * Math.PI) / rings;
        face(
          out,
          'cap',
          [[x, y, z + s * 0.006], ring(a, 0.053, y, 0.006), ring(b, 0.053, y, 0.006)],
          caps[i % caps.length],
          [0, 0, s],
        );
        if (level > 1 && i % 2 === 0) {
          face(
            out,
            'timber',
            [
              ring(a, 0.044, y - 0.071, -0.072),
              ring(b, 0.044, y - 0.071, -0.072),
              ring(b, 0.038, y - 0.095, -0.381),
              ring(a, 0.038, y - 0.095, -0.381),
            ],
            aged,
            [0, -1, 0],
          );
        }
      }
    }
  }
  for (const s of [-1, 1]) {
    const x = s * length;
    for (const [i, t] of tValues.slice(0, -1).entries()) {
      const k = tValues[i + 1],
        a = T(s, t, -1),
        b = T(s, t, 1),
        c = T(s, k, 1),
        d = T(s, k, -1);
      const at = (p) => [x - s * 0.027, p[1] - 0.021, p[2]];
      face(
        out,
        'plank',
        k < 1 ? [at(a), at(b), at(c), at(d)] : [at(a), at(b), at(c)],
        wood[1],
        [s, 0, 0],
        ([, y, z]) => [z, y],
      );
      for (const v of [-1, 1]) {
        const f = T(s, t, v),
          g = T(s, k, v);
        face(
          out,
          'roof',
          [f, g, [x + s * 0.005, g[1] - 0.079, g[2]], [x + s * 0.005, f[1] - 0.08, f[2]]],
          tiles[i % tiles.length],
          [s, 0, 0],
        );
        face(
          out,
          'timber',
          [
            [x - s * 0.02, f[1] - 0.043, f[2]],
            [x - s * 0.02, g[1] - 0.043, g[2]],
            [x - s * 0.02, g[1] - 0.105, g[2]],
            [x - s * 0.02, f[1] - 0.11, f[2]],
          ],
          aged,
          [s, 0, 0],
        );
      }
    }
    box(
      out,
      'timber',
      Math.min(x - s * 0.176, x - s * 0.017),
      Math.max(x - s * 0.176, x - s * 0.017),
      frame.upper - 0.105,
      eaves + endLift - 0.019,
      -depth + 0.026,
      depth - 0.024,
      aged,
      true,
    );
    const soffitInside = s * (length - 0.162),
      soffitOutside = x - s * 0.025;
    box(
      out,
      'timber',
      Math.min(soffitInside, soffitOutside),
      Math.max(soffitInside, soffitOutside),
      frame.upper - 0.073,
      frame.upper + 0.029,
      -depth + 0.028,
      depth - 0.026,
      aged,
      true,
    );
    const y = T(s, 1, 1)[1];
    face(
      out,
      'roof',
      [
        [x, y - 0.081, -0.077],
        [x, y - 0.081, 0.077],
        [x, y + 0.084, 0],
      ],
      tiles[0],
      [s, 0, 0],
    );
    if (level > 1) {
      const spans = level === 2 ? 47 : 60;
      for (let i = 0; i < spans; i++) {
        const a = -depth + 0.127 + ((2 * depth - 0.254) * i) / spans;
        const b = -depth + 0.127 + ((2 * depth - 0.254) * (i + 1)) / spans - 0.013;
        const h = (v) => T(s, 1 - Math.abs(v) / depth, 1)[1] - 0.032;
        const y = eaves + endLift - 0.007;
        if (Math.min(h(a), h(b)) <= y + 0.029) continue;
        const U = x - s * 0.018;
        face(
          out,
          'plank',
          [
            [U, y, a],
            [U, y, b],
            [U, h(b), b],
            [U, h(a), a],
          ],
          wood[(i + 2) % wood.length],
          [s, 0, 0],
          ([, y, z]) => [z, y],
        );
      }
    }
  }
  for (const u of [
    [-1, -0.74],
    [-0.74, -0.38],
    [-0.38, 0],
    [0, 0.38],
    [0.38, 0.74],
    [0.74, 1],
  ]) {
    const [a, b] = u;
    const A = T(a, 1, 1),
      B = T(b, 1, 1);
    for (const s of [-1, 1]) {
      face(
        out,
        'roof',
        [
          [A[0], A[1] - 0.081, s * 0.076],
          [B[0], B[1] - 0.081, s * 0.076],
          [B[0], B[1] + 0.084, 0],
          [A[0], A[1] + 0.084, 0],
        ],
        tiles[0],
        [0, 1, 0],
      );
    }
  }
}

const sand = ['ad9c7c', 'a9987c', 'ad9b7a', 'ac9b7c'].map(rgb);
function terrace(out, level) {
  const { us, vs, gradeSamples } = gradePatch;
  const xs =
    level === 0
      ? [0, 3, 8, 13, 16]
      : level === 1
        ? [0, 2, 3, 5, 8, 11, 13, 14, 16]
        : us.map((_, i) => i);
  const zs =
    level === 0
      ? [0, 3, 6, 9, 12]
      : level === 1
        ? [0, 2, 3, 5, 6, 8, 9, 10, 12]
        : vs.map((_, i) => i);
  const p = (i, j) => [us[xs[i]], gradeSamples[zs[j]][xs[i]], vs[zs[j]]];
  for (let j = 1; j < zs.length; j++)
    for (let i = 1; i < xs.length; i++) {
      const [a, b, c, d] = [p(i - 1, j - 1), p(i, j - 1), p(i, j), p(i - 1, j)];
      const tint = sand[(i + j * 3) % sand.length];
      face(out, 'yard', [a, b, c], tint, [0, 1, 0]);
      face(out, 'yard', [a, c, d], tint, [0, 1, 0]);
    }
}

function apron(out, level) {
  box(out, 'tread', -slab.half, slab.half, slab.bottom, slab.top, slab.back, slab.front, stone[1]);
  if (level === 0) return;
  const joints = [0, 15, 23, 31][level];
  for (const s of [-1, 1])
    for (let i = 0; i < joints; i++) {
      const u = -slab.half + (2 * slab.half * i) / joints + 0.008;
      const v = -slab.half + (2 * slab.half * (i + 1)) / joints - 0.008;
      const d = s > 0 ? slab.front + 0.004 : slab.back - 0.004;
      const h = 0.007 * (i % 3);
      face(
        out,
        'tread',
        [
          [u, -0.05, d],
          [v - 0.017, -0.051, d],
          [v, slab.top - 0.011 + h, d],
          [u, slab.top - 0.006 - h, d],
        ],
        stone[i % stone.length],
        [0, 0, s],
      );
    }
}

function post(out, u, v, size, y0, y1, level, foot = true) {
  const count = [5, 7, 9, 12][level];
  if (foot)
    box(
      out,
      'tread',
      u - size * 1.71,
      u + size * 1.7,
      y0 - 0.018,
      y0 + 0.133,
      v - (size * 1.68) / unitV,
      v + (size * 1.68) / unitV,
      stone[1],
    );
  const p = (r, h, a) => [u + r * Math.sin(a), h, v + (r * Math.cos(a)) / unitV];
  const band = level > 0 && foot;
  for (let i = 0; i < count; i++) {
    const a = (i * 2 * Math.PI) / count,
      b = ((i + 1) * 2 * Math.PI) / count;
    const n = [Math.sin((a + b) / 2), 0, Math.cos((a + b) / 2)];
    const profile = band
      ? [
          [size * 1.3, y0 + 0.126, size, y0 + 0.26, stone[(i + 2) % stone.length], 'tread'],
          ...(level > 1 ? [[size, y0 + 0.259, size * 0.993, y0 + 0.651, silver, 'post']] : []),
          [
            size * 0.992,
            y0 + (level > 1 ? 0.65 : 0.259),
            size * 0.86,
            y1,
            wood[i % wood.length],
            'post',
          ],
        ]
      : [[size, y0 + 0.079, size * 0.87, y1, wood[1], 'post']];
    for (const [r0, ylo, r1, yhi, tint, slot] of profile) {
      const points = [p(r0, ylo, a), p(r0, ylo, b), p(r1, yhi, b), p(r1, yhi, a)];
      face(out, slot, points, tint, n, ([x, y, z]) => [x + z, y]);
    }
  }
}

function deck(out, level) {
  const min = -6.047,
    max = 6.04,
    back = -2.828,
    front = 2.886,
    y = frame.deck;
  box(out, 'timber', min, max, y - 0.203, y, back, front, wood[2], true);
  for (const u of [-3.748, 0.083, 3.724]) {
    box(out, 'tread', u - 0.522, u + 0.497, slab.top, y - 0.306, 2.862, 3.369, stone[0], true);
    box(out, 'tread', u - 0.429, u + 0.433, y - 0.309, y - 0.067, 2.857, 3.162, stone[2], true);
  }
  if (level < 2) return;
  const count = level === 2 ? 10 : 17;
  for (let i = 0; i < count; i++) {
    const a = min + ((max - min) * i) / count + 0.007,
      b = min + ((max - min) * (i + 1)) / count - 0.008;
    face(
      out,
      'timber',
      [
        [a, y + 0.001, back],
        [b, y + 0.001, back],
        [b, y + 0.001, front],
        [a, y + 0.001, front],
      ],
      wood[(i + 3) % wood.length],
      [0, 1, 0],
      ([x, , z]) => [x, z],
    );
  }
}

function skeleton(out, level) {
  const { x, front, back, mid, upper, beams } = frame;
  for (const [i, u] of x.entries()) {
    for (const v of [front, back]) {
      post(
        out,
        u,
        v,
        frame.postR * (i === 0 || i === 5 ? 1.12 : 1),
        slab.top,
        upper - 0.023,
        level,
      );
      if (level > 0) {
        box(
          out,
          'timber',
          u - 0.265,
          u + 0.264,
          beams - 0.107,
          beams + 0.103,
          v - 0.194,
          v + 0.221,
          wood[2],
          true,
        );
        box(
          out,
          'timber',
          u - 0.34,
          u + 0.339,
          beams + 0.098,
          beams + 0.217,
          v - 0.278,
          v + 0.278,
          wood[1],
          true,
        );
        for (const s of [-1, 1])
          for (const j of level === 1 ? [0] : [0, 1]) {
            const a = u + s * (0.24 + j * 0.184),
              b = u + s * (0.415 + j * 0.17);
            beam(
              out,
              'timber',
              P(a, beams + 0.089 + j * 0.092, v + s * 0.039),
              P(b, beams + 0.308 + j * 0.051, v + s * 0.016),
              0.116,
              0.138,
              wood[(i + j) % wood.length],
            );
          }
      }
    }
  }
  for (const u of [-5.63, -2.041, 2.043, 5.613])
    if (level > 0) post(out, u, mid, 0.117, slab.top, beams, level);
  for (const v of [front, back])
    box(out, 'timber', -6.243, 6.241, beams, upper + 0.049, v - 0.147, v + 0.164, wood[1], true);
  for (const u of [-5.93, 5.94])
    box(
      out,
      'timber',
      u - 0.13,
      u + 0.13,
      beams,
      upper + 0.044,
      back - 0.161,
      front + 0.163,
      aged,
      true,
    );
  if (level > 1) {
    for (let i = 0; i < 36; i++) {
      const u = -6.482 + (i * 12.966) / 35;
      for (const s of [-1, 1])
        beam(
          out,
          'timber',
          P(u, 3.347, s * 2.376),
          P(u, 3.523, s * 3.505),
          0.082,
          0.096,
          wood[i % wood.length],
        );
    }
  }
}

function screens(out, level) {
  const y = frame.deck + 0.077,
    head = room.insideTop - 0.188;
  const panel = (left, right, depth, h1, h2, color, slot = 'panel') =>
    box(out, slot, left, right, h1, h2, depth - 0.037, depth + 0.034, color, true);
  for (const s of [-1, 1]) {
    const left = s < 0 ? room.left : room.inner,
      right = s < 0 ? -room.inner : room.right;
    if (level === 0) {
      panel(left, right, room.front, y - 0.065, head - 0.012, wood[2]);
      panel(left, right, room.front, head, room.insideTop, plaster, 'cap');
      continue;
    }
    panel(left, right, room.front, y - 0.065, y + 0.124, aged);
    panel(left, right, room.front, head, room.insideTop, plaster, 'cap');
    panel(left, right, room.back, y - 0.016, room.insideTop, wood[2]);
    for (const d of [left, right])
      box(
        out,
        'panel',
        d - 0.043,
        d + 0.049,
        y - 0.017,
        room.insideTop,
        room.back,
        room.front,
        wood[2],
        true,
      );
    const count = level < 2 ? 4 : 6;
    for (let i = 0; i < count; i++) {
      const a = left + 0.069 + ((right - left - 0.138) * i) / count,
        b = left + 0.069 + ((right - left - 0.138) * (i + 1)) / count - 0.013;
      panel(a, b, room.front + 0.021, y + 0.125, head - 0.012, wood[i % wood.length]);
      if (level < 1) continue;
      const h0 = y + 0.291,
        h1 = head - 0.22;
      panel(a + 0.058, b - 0.055, room.front + 0.064, h0, h1, plaster, 'cap');
      for (const x of [a + 0.059, b - 0.063])
        panel(x - 0.013, x + 0.014, room.front + 0.077, h0, h1, aged);
      const n = [0, 3, 5, 8][level];
      for (let j = 1; j < n; j++) {
        const x = a + 0.064 + ((b - a - 0.125) * j) / n;
        face(
          out,
          'plank',
          [
            [x - 0.007, h0, room.front + 0.105],
            [x + 0.007, h0, room.front + 0.105],
            [x + 0.007, h1, room.front + 0.105],
            [x - 0.007, h1, room.front + 0.105],
          ],
          aged,
          [0, 0, 1],
        );
      }
      for (let j = 1; j < n; j++) {
        const h = h0 + ((h1 - h0) * j) / n;
        face(
          out,
          'plank',
          [
            [a + 0.064, h - 0.009, room.front + 0.108],
            [b - 0.063, h - 0.009, room.front + 0.108],
            [b - 0.063, h + 0.009, room.front + 0.108],
            [a + 0.064, h + 0.009, room.front + 0.108],
          ],
          aged,
          [0, 0, 1],
        );
      }
    }
    for (const v of [-2.28, -1.559, -0.859]) {
      const x = s * (Math.abs(s < 0 ? room.left : room.right) + 0.055);
      face(
        out,
        'cap',
        [
          [x, y + 0.32, v - 0.259],
          [x, y + 0.32, v + 0.259],
          [x, head - 0.292, v + 0.259],
          [x, head - 0.292, v - 0.259],
        ],
        plaster,
        [s, 0, 0],
      );
      if (level < 1) continue;
      for (const offset of [-0.2, -0.12, -0.04, 0.04, 0.12, 0.2]) {
        const z = v + offset;
        face(
          out,
          'plank',
          [
            [x + s * 0.003, y + 0.32, z - 0.009],
            [x + s * 0.003, y + 0.32, z + 0.009],
            [x + s * 0.003, head - 0.292, z + 0.009],
            [x + s * 0.003, head - 0.292, z - 0.009],
          ],
          aged,
          [s, 0, 0],
        );
      }
    }
  }
  if (level > 1) {
    for (const u of [-1.48, -0.71, 0.08, 0.87, 1.641]) {
      panel(u - 0.339, u + 0.339, room.back + 0.07, y, head - 0.02, wood[0]);
      if (u > 0.2)
        panel(u - 0.244, u + 0.245, room.back + 0.098, y + 0.176, head - 0.093, plaster, 'cap');
    }
  }
}

function eyebrow(out, s, level) {
  const { inner, outer, depth, innerY, outerY } = brow;
  const n = [4, 8, 25, 32][level];
  const arc = (t) => innerY + (outerY - innerY) * t * (0.64 + 0.36 * t);
  const station = (i) => -depth + (2 * depth * i) / n;
  for (let i = 0; i < n; i++) {
    const a = station(i),
      b = station(i + 1);
    const slope =
      level === 0
        ? [
            [0, 0],
            [1, 0],
          ]
        : [
            [0, 0],
            [0.47, 0.012],
            [1, 0],
          ];
    for (let j = 1; j < slope.length; j++) {
      const [p, y] = slope[j - 1],
        [q, h] = slope[j];
      const x = s * (inner + (outer - inner) * p),
        w = s * (inner + (outer - inner) * q);
      const p0 = [x, arc(p) + y, a],
        p1 = [x, arc(p) + y, b],
        p2 = [w, arc(q) + h, b],
        p3 = [w, arc(q) + h, a];
      face(out, 'roof', [p0, p1, p2, p3], tiles[(i + j) % tiles.length], [0, 1, 0], ([x, , z]) => [
        z,
        Math.abs(x - inner),
      ]);
    }
    const x = s * outer;
    face(
      out,
      'roof',
      [
        [x, outerY, a],
        [x, outerY, b],
        [x, outerY - 0.092, b],
        [x, outerY - 0.092, a],
      ],
      tiles[i % tiles.length],
      [s, 0, 0],
    );
    face(
      out,
      'timber',
      [
        [x, outerY - 0.089, a],
        [x, outerY - 0.089, b],
        [s * inner, innerY - 0.06, b],
        [s * inner, innerY - 0.06, a],
      ],
      aged,
      [0, -1, 0],
    );
    if (level < 2) continue;
    const y = outerY - 0.031,
      z = (a + b) * 0.5;
    for (let k = 0; k < 7; k++) {
      const A = (k * 2 * Math.PI) / 7,
        B = ((k + 1) * 2 * Math.PI) / 7;
      face(
        out,
        'cap',
        [
          [x + s * 0.004, y, z],
          [x + s * 0.008, y + 0.041 * Math.cos(A), z + 0.041 * Math.sin(A)],
          [x + s * 0.008, y + 0.041 * Math.cos(B), z + 0.041 * Math.sin(B)],
        ],
        caps[i % caps.length],
        [s, 0, 0],
      );
    }
  }
  const outside = outer - 0.429,
    x = s * outside;
  box(
    out,
    'timber',
    x - 0.082,
    x + 0.083,
    outerY - 0.171,
    outerY - 0.049,
    -depth + 0.043,
    depth - 0.051,
    wood[1],
    true,
  );
  for (const v of [-2.911, -0.987, 0.996, 2.924]) {
    post(out, x, v, 0.068, slab.top, outerY - 0.077, level, false);
    if (level > 0)
      beam(
        out,
        'timber',
        P(x, 0.515, v),
        P(s * (inner - 0.242), innerY - 0.21, v + 0.03),
        0.085,
        0.096,
        wood[2],
      );
  }
}

function sign(out, level) {
  box(
    out,
    'plank',
    -0.971,
    0.966,
    2.818,
    3.221,
    frame.front + 0.148,
    frame.front + 0.212,
    deep,
    true,
  );
  if (level === 0) return;
  const v = frame.front + 0.214;
  const lines = [
    [
      [0.0, 0.22],
      [0.13, 0.05],
    ],
    [
      [0.0, 0.04],
      [0.14, -0.12],
    ],
    [
      [0.15, 0.179],
      [0.28, 0.192],
    ],
    [
      [0.22, 0.176],
      [0.22, -0.099],
    ],
    [
      [0.16, -0.096],
      [0.29, -0.102],
    ],
    [
      [0.337, 0.176],
      [0.53, 0.202],
    ],
    [
      [0.35, 0.055],
      [0.521, 0.049],
    ],
    [
      [0.401, 0.177],
      [0.371, -0.109],
    ],
    [
      [0.452, 0.129],
      [0.528, -0.076],
    ],
    [
      [0.547, -0.048],
      [0.68, -0.116],
    ],
    [
      [0.725, 0.19],
      [0.9, 0.195],
    ],
    [
      [0.806, 0.219],
      [0.806, 0.141],
    ],
    [
      [0.721, 0.115],
      [0.906, 0.123],
    ],
    [
      [0.735, 0.074],
      [0.888, 0.081],
    ],
    [
      [0.749, 0.019],
      [0.888, 0.021],
    ],
    [
      [0.816, 0.076],
      [0.816, -0.122],
    ],
    [
      [0.696, -0.116],
      [0.933, -0.122],
    ],
  ];
  for (const [a, b] of lines) {
    const alpha = -0.834 + a[0] * 1.71,
      beta = -0.834 + b[0] * 1.71;
    const y = 3.016 + a[1] * 0.757,
      h = 3.016 + b[1] * 0.757;
    face(
      out,
      'cap',
      [
        [alpha - 0.009, y - 0.009, v],
        [beta - 0.009, h - 0.009, v],
        [beta + 0.012, h + 0.011, v],
        [alpha + 0.012, y + 0.011, v],
      ],
      marker,
      [0, 0, 1],
    );
  }
}

function build(out, level) {
  terrace(out, level);
  apron(out, level);
  deck(out, level);
  skeleton(out, level);
  screens(out, level);
  slopedTileRoof(out, level);
  eyebrow(out, -1, level);
  eyebrow(out, 1, level);
  sign(out, level);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['yard'], grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['yard'], grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['yard'], grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['yard'], grade: -2 });
export const buildMaster = buildCloseup;
