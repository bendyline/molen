import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  post: { slot: 'trim', graph: 'wood_vertical', roughness: 0.97 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.98 },
  plank: { slot: 'door', graph: 'wood_vertical', roughness: 0.97 },
  yard: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.98 },
  tread: { slot: 'trim', graph: 'stone_drywall', roughness: 0.98 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.97 },
  cap: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
};
const {
  axis,
  front,
  shape: { roof, pad, deck, frame, room, gradePatch },
} = site;
const stone = ['89867d', '7a776c', 'a6a39a', '8e8a7c', '838176'].map(rgb);
const tiles = ['48515d', '505961', '505c68', '4d5865', '555f6a'].map(rgb);
const caps = ['aeb0a6', 'b8b8b0', 'a2a59f', 'b0aea4'].map(rgb);
const wood = ['726654', '71604f', '83745f', '736853', '837461', '8c816d'].map(rgb);
const aged = rgb('6e6250');
const deep = rgb('403a33');
const plaster = rgb('c9c4b5');
const plasterSide = rgb('b8b1a2');
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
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

const sand = ['aca080', 'a79c7e', 'afa385', 'aa9e80'].map(rgb);
function terrace(out, level) {
  const { us, vs, gradeSamples } = gradePatch;
  const xs =
    level === 0
      ? [0, 2, 3, 7, 11, 12, 14]
      : level === 1
        ? [0, 1, 2, 3, 5, 7, 9, 11, 12, 13, 14]
        : us.map((_, i) => i);
  const zs =
    level === 0
      ? [0, 2, 3, 5, 7, 8, 10]
      : level === 1
        ? [0, 1, 2, 3, 5, 7, 8, 9, 10]
        : vs.map((_, i) => i);
  const point = (i, j) => [us[xs[i]], gradeSamples[zs[j]][xs[i]], vs[zs[j]]];
  for (let j = 0; j < zs.length - 1; j++) {
    for (let i = 0; i < xs.length - 1; i++) {
      const a = point(i, j),
        b = point(i + 1, j),
        c = point(i + 1, j + 1),
        d = point(i, j + 1);
      const tint = sand[(i + 3 * j) % sand.length];
      face(out, 'yard', [a, b, c], tint, [0, 1, 0]);
      face(out, 'yard', [a, c, d], tint, [0, 1, 0]);
    }
  }
}

function slopedTileRoof(out, level) {
  const { length, depth, eaves, ridge, endLift } = roof;
  box(
    out,
    'timber',
    -1.685,
    1.687,
    frame.upper - 0.074,
    frame.upper - 0.02,
    -1.239,
    1.243,
    aged,
    true,
  );
  const tValues = level === 0 ? [0, 0.31, 0.67, 1] : [0, 0.15, 0.31, 0.51, 0.7, 0.858, 1];
  const count = [8, 13, 29, 35][level];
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
          [b * 3.329, frame.upper - 0.043, s * 1.224],
          [a * 3.329, frame.upper - 0.043, s * 1.224],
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
    const soffitInside = s * 3.236,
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
      const spans = level === 2 ? 19 : 26;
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

function stoneFooting(out, level) {
  const { half, front, back, top, bottom } = pad;
  box(out, 'tread', -half, half, bottom, top - 0.057, back, front, stone[1]);
  box(
    out,
    'tread',
    -half - 0.014,
    half + 0.015,
    top - 0.057,
    top,
    back - 0.024,
    front + 0.017,
    stone[2],
  );
  box(
    out,
    'timber',
    -deck.half,
    deck.half,
    deck.bottom,
    deck.top,
    deck.back,
    deck.front,
    wood[0],
    true,
  );
  if (level === 0) return;
  const nz = level === 1 ? 21 : 34,
    ns = level === 1 ? 6 : 13;
  for (const side of [-1, 1]) {
    const z = side < 0 ? back - 0.006 : front + 0.006;
    for (const [j, [lo, hi]] of [
      [0.028, 0.112],
      [0.128, 0.223],
      [0.238, 0.331],
      [0.338, top - 0.059],
    ].entries()) {
      for (let i = 0; i < nz; i++) {
        const dx = ((i % 3) - 0.9) * 0.023;
        const a = -half + (2 * half * i) / nz + 0.006 + (i === 0 ? 0 : (j % 2) * 0.06 + dx);
        const b = Math.min(
          half - 0.011,
          -half + (2 * half * (i + 1)) / nz - 0.012 + (j % 2) * 0.054 + dx,
        );
        if (b - a < 0.035) continue;
        const d = (j === 3 ? 0.004 : 0.009) * (i % 4);
        face(
          out,
          'tread',
          [
            [a, lo + 0.014, z],
            [b, lo + 0.008 + d * 0.32, z],
            [b - 0.009, hi - d, z],
            [a + 0.014, hi - 0.018, z],
          ],
          stone[(i + 2 * j) % stone.length],
          [0, 0, side],
        );
      }
    }
    const x = side * (half + 0.006);
    for (const [j, [lo, hi]] of [
      [0.034, 0.123],
      [0.132, 0.223],
      [0.237, 0.329],
      [0.337, top - 0.059],
    ].entries()) {
      for (let i = 0; i < ns; i++) {
        const a = back + ((front - back) * i) / ns + 0.02;
        const b = back + ((front - back) * (i + 1)) / ns - 0.016;
        face(
          out,
          'tread',
          [
            [x, lo, a],
            [x, lo + 0.01 * (i % 3), b],
            [x, hi - (j === 3 ? 0.004 : 0.013) * (i % 4), b - 0.008],
            [x, hi, a + 0.012],
          ],
          stone[(i + j + 1) % stone.length],
          [side, 0, 0],
        );
      }
    }
  }
}

function earthenStore(out, level) {
  const { left, right, front, back, base, head, shutter } = room;
  const wall = (a, b, lo, hi, z) => box(out, 'cap', a, b, lo, hi, z - 0.092, z, plaster, true);
  const { left: lo, right: hi, bottom, top } = shutter;
  wall(left, lo, base, head, front);
  wall(hi, right, base, head, front);
  wall(lo, hi, base, bottom, front);
  wall(lo, hi, top, head, front);
  const split = (lo + hi) * 0.5;
  box(out, 'plank', lo, hi, bottom, top, front - 0.038, front - 0.02, deep, true);
  for (const [a, b] of [
    [lo, split - 0.019],
    [split + 0.019, hi],
  ]) {
    for (const x of [a, b - 0.054])
      box(
        out,
        'post',
        x,
        x + 0.057,
        bottom - 0.018,
        top + 0.016,
        front - 0.017,
        front + 0.019,
        wood[1],
        true,
      );
    for (const y of [bottom, top - 0.042])
      box(
        out,
        'timber',
        a + 0.049,
        b - 0.051,
        y - 0.011,
        y + 0.052,
        front - 0.018,
        front + 0.021,
        wood[2],
        true,
      );
    if (level > 0) {
      const n = level === 1 ? 12 : 22;
      for (let i = 0; i < n; i++) {
        const x = a + 0.075 + ((b - a - 0.15) * (i + 0.45)) / n;
        const y = bottom + 0.066 + ((top - bottom - 0.117) * (i + 0.42)) / n;
        const z = front + 0.008;
        face(
          out,
          'plank',
          [
            [x, bottom + 0.042, z],
            [x + 0.012, bottom + 0.042, z],
            [x + 0.012, top - 0.038, z],
            [x, top - 0.038, z],
          ],
          wood[(i + 1) % wood.length],
          [0, 0, 1],
        );
        face(
          out,
          'timber',
          [
            [a + 0.055, y, z + 0.005],
            [b - 0.056, y, z + 0.005],
            [b - 0.056, y + 0.01, z + 0.005],
            [a + 0.055, y + 0.01, z + 0.005],
          ],
          wood[0],
          [0, 0, 1],
        );
      }
    }
  }
  for (const y of [bottom - 0.048, top + 0.017]) {
    box(
      out,
      'timber',
      lo - 0.054,
      hi + 0.055,
      y - 0.025,
      y + 0.035,
      front - 0.031,
      front + 0.041,
      aged,
      true,
    );
  }
  box(out, 'cap', left, right, base, head, back, back + 0.12, plasterSide, true);
  for (const x of [left, right]) {
    const side = Math.sign(x);
    box(
      out,
      'cap',
      x - 0.049,
      x + 0.05,
      base,
      frame.upper + 0.019,
      back + 0.031,
      front - 0.034,
      plaster,
      true,
    );
    for (const y of [base + 0.101, 1.548, 2.64]) {
      const a = x - side * 0.033,
        b = x + side * 0.071;
      box(
        out,
        'timber',
        Math.min(a, b),
        Math.max(a, b),
        y - 0.042,
        y + 0.048,
        back + 0.045,
        front - 0.008,
        wood[y > 2 ? 1 : 0],
        true,
      );
    }
  }
  for (const [i, x] of frame.x.entries()) {
    for (const z of [frame.front, frame.back]) {
      box(
        out,
        'post',
        x - 0.103,
        x + 0.106,
        deck.top - 0.014,
        frame.beam + 0.089,
        z - 0.092,
        z + 0.094,
        wood[i % wood.length],
        true,
      );
      if (level > 0)
        box(
          out,
          'timber',
          x - 0.162,
          x + 0.163,
          frame.beam - 0.045,
          frame.upper - 0.015,
          z - 0.145,
          z + 0.151,
          wood[(i + 2) % wood.length],
          true,
        );
    }
  }
  for (const v of [frame.front, frame.back]) {
    box(
      out,
      'timber',
      left - 0.276,
      right + 0.254,
      frame.beam - 0.066,
      frame.upper - 0.014,
      v - 0.132,
      v + 0.137,
      aged,
      true,
    );
  }
}
function build(out, level) {
  terrace(out, level);
  stoneFooting(out, level);
  earthenStore(out, level);
  slopedTileRoof(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
