import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  accent: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.97 },
  post: { slot: 'trim', graph: 'wood_vertical', roughness: 0.97 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.98 },
  plank: { slot: 'door', graph: 'wood_vertical', roughness: 0.97 },
  yard: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.98 },
  tread: { slot: 'trim', graph: 'stone_granite', roughness: 0.98 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.97 },
  cap: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
};
const {
  axis,
  front,
  shape: { roof, pad, deck, frame, room, gradePatch },
} = site;
const stone = ['858078', '8b8579', 'a59e8d', '959084', '8e897a'].map(rgb);
const tiles = ['4d5562', '515968', '555f6c', '4b5563', '5b6473'].map(rgb);
const caps = ['aeb0a6', 'b8b8b0', 'a2a59f', 'b0aea4'].map(rgb);
const wood = ['7b6e5d', '847260', '8c7a67', '756753', '80715e', '92806b'].map(rgb);
const aged = rgb('6e6250');
const deep = rgb('403a33');
const iron = rgb('49443d');
const plaque = rgb('7d6040');
const ink = rgb('a69a7f');
const plaster = rgb('c5c0ad');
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

function cabinet(out, level) {
  const { left, right, front, back, doorBase, doorHead, ventBase, ventHead } = room;
  box(
    out,
    'tread',
    -pad.half,
    pad.half,
    pad.bottom,
    pad.top - 0.047,
    pad.back,
    pad.front,
    stone[1],
  );
  box(
    out,
    'tread',
    -pad.half - 0.01,
    pad.half + 0.012,
    pad.top - 0.047,
    pad.top,
    pad.back - 0.014,
    pad.front + 0.013,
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
  for (const [i, u] of frame.x.entries()) {
    for (const z of [frame.front, frame.back]) {
      box(
        out,
        'tread',
        u - 0.113,
        u + 0.121,
        pad.top,
        pad.top + 0.064,
        z - 0.124,
        z + 0.124,
        stone[(i + 2) % stone.length],
      );
      box(
        out,
        'post',
        u - 0.083,
        u + 0.087,
        pad.top + 0.058,
        frame.upper - 0.026,
        z - 0.088,
        z + 0.087,
        wood[i % wood.length],
        true,
      );
    }
  }
  for (const u of [-1.372, -0.516, 0.588, 1.39]) {
    box(
      out,
      'post',
      u - 0.054,
      u + 0.064,
      pad.top + 0.008,
      deck.top,
      frame.front - 0.14,
      frame.front + 0.015,
      aged,
      true,
    );
  }
  for (const [i, [a, b]] of [
    [left, 0.027],
    [0.027, right],
  ].entries()) {
    const split = (a + b) / 2;
    for (const [j, [l, r]] of [
      [a + 0.036, split - 0.012],
      [split + 0.012, b - 0.037],
    ].entries()) {
      const z = front + 0.059;
      box(
        out,
        'plank',
        l,
        r,
        doorBase,
        doorHead,
        z - 0.104,
        z,
        wood[(i + j + 1) % wood.length],
        true,
      );
      if (level > 0) {
        for (const x of [l, r - 0.091]) {
          box(
            out,
            'post',
            x,
            x + 0.091,
            doorBase + 0.015,
            doorHead - 0.011,
            z - 0.003,
            z + 0.026,
            wood[(i + 2) % wood.length],
          );
        }
        for (const y of i === 0
          ? [doorBase + 0.063, 1.123, 1.715, doorHead - 0.047]
          : [doorBase + 0.063, 1.066, 1.581, doorHead - 0.047]) {
          box(
            out,
            'timber',
            l + 0.012,
            r - 0.012,
            y - 0.051,
            y + 0.047,
            z - 0.004,
            z + 0.022,
            wood[(i + j) % wood.length],
          );
        }
        if (level > 1) {
          for (let k = 1; k < 6; k++) {
            const u = l + ((r - l) * k) / 6;
            const y = doorBase + 0.096 + (k % 3) * 0.045;
            face(
              out,
              'plank',
              [
                [u, y, z + 0.003],
                [u + 0.014, y + 0.015, z + 0.003],
                [u + 0.017, doorHead - 0.108, z + 0.003],
                [u, doorHead - 0.113, z + 0.003],
              ],
              wood[(k + i) % wood.length],
              [0, 0, 1],
            );
          }
          for (const x of [l + 0.065, r - 0.061]) {
            for (const y of [doorBase + 0.164, 1.384, 2.003])
              box(
                out,
                'accent',
                x - 0.019,
                x + 0.02,
                y - 0.021,
                y + 0.023,
                z + 0.024,
                z + 0.031,
                iron,
              );
          }
        }
      }
    }
    box(out, 'timber', a, b, doorHead - 0.006, ventBase, front - 0.07, front + 0.079, aged, true);
    const middle = (a + b) / 2;
    box(
      out,
      'timber',
      a,
      middle - 0.327,
      ventBase,
      ventHead,
      front - 0.072,
      front + 0.076,
      wood[1],
      true,
    );
    box(
      out,
      'timber',
      middle + 0.321,
      b,
      ventBase,
      ventHead,
      front - 0.072,
      front + 0.076,
      wood[1],
      true,
    );
    box(
      out,
      'plank',
      a,
      b,
      ventHead,
      frame.beam + 0.112,
      front - 0.07,
      front + 0.072,
      wood[2],
      true,
    );
    box(
      out,
      'accent',
      middle - 0.411,
      middle + 0.407,
      ventBase - 0.003,
      ventHead + 0.041,
      front - 0.112,
      front - 0.103,
      deep,
      true,
    );
  }
  box(out, 'plank', left, right, deck.top, frame.beam, back, back + 0.114, aged, true);
  for (const u of [left, right]) {
    const s = Math.sign(u);
    box(
      out,
      'cap',
      u - 0.057,
      u + 0.062,
      pad.top + 0.012,
      frame.upper + 0.012,
      back + 0.016,
      front + 0.011,
      plaster,
      true,
    );
    const x = u + s * 0.065;
    const v0 = back + 0.103,
      v1 = front - 0.049,
      y0 = pad.top + 0.208,
      y1 = frame.beam - 0.121;
    for (const [a, b] of [
      [v0, v1],
      [v1, v0],
    ]) {
      const w = 0.079;
      face(
        out,
        'timber',
        [
          [x, y0, a - w],
          [x, y0, a + w],
          [x, y1, b + w],
          [x, y1, b - w],
        ],
        wood[2],
        [s, 0, 0],
      );
    }
    for (const y of [pad.top + 0.171, frame.beam - 0.094]) {
      box(
        out,
        'timber',
        u - 0.082,
        u + 0.083,
        y - 0.049,
        y + 0.042,
        back + 0.034,
        front + 0.02,
        aged,
        true,
      );
    }
  }
  for (const z of [frame.front, frame.back]) {
    const low = z === frame.front ? room.ventHead + 0.009 : frame.beam - 0.084;
    box(out, 'timber', -1.698, 1.705, low, frame.upper - 0.011, z - 0.117, z + 0.122, aged, true);
  }
  box(
    out,
    'timber',
    room.left + 0.033,
    room.right - 0.032,
    pad.top + 0.003,
    deck.bottom + 0.009,
    room.back + 0.242,
    room.back + 0.273,
    deep,
    true,
  );
  box(out, 'accent', -0.311, -0.095, 1.421, 1.541, front + 0.09, front + 0.105, plaque, true);
  if (level > 1) {
    for (let i = 0; i < 4; i++) {
      const x = -0.284 + 0.048 * i;
      box(out, 'accent', x - 0.007, x + 0.008, 1.448, 1.511, front + 0.104, front + 0.109, ink);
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
  const count = [8, 12, 24, 29][level];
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
          [b * 1.713, frame.upper - 0.043, s * 1.224],
          [a * 1.713, frame.upper - 0.043, s * 1.224],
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
    const soffitInside = s * 1.646,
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

function build(out, level) {
  terrace(out, level);
  cabinet(out, level);
  slopedTileRoof(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
