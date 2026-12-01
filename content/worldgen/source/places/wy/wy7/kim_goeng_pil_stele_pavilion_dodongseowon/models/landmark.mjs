import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  post: { slot: 'trim', graph: 'wood_vertical', roughness: 0.96 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.98 },
  plank: { slot: 'door', graph: 'wood_vertical', roughness: 0.96 },
  siding: { slot: 'wall', graph: 'wood_plain', roughness: 0.97 },
  foundation: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.96 },
  stone: { slot: 'trim', graph: 'stone_granite', roughness: 0.89 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.97 },
  tileEnd: { slot: 'trim', graph: 'plaster_lime', roughness: 0.96 },
};

const {
  axis,
  front,
  shape: { roof, slab, frame, stele },
} = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const F = { P };
const box = (out, slot, u0, u1, y0, y1, v0, v1, tint, bottom = false) =>
  fbox(out, slot, F, u0, u1, y0, y1, v0, v1, tint, { bottom });
const tiles = ['4a535e', '505a65', '4d5761', '56616a', '555e65'].map(rgb);
const caps = ['b8b5a6', '9e9e91', 'aba99b', 'a7a497'].map(rgb);
const wood = ['8f5243', '914d3d', '985141', '904d3e', '884b3c', '8e5345'].map(rgb);
const aged = rgb('40534c');
const teal = rgb('456e65');
const lightTeal = rgb('76a4a0');
const faded = ['a4594b', 'ac6152', 'a76051', 'a75e4d', 'af6353', '9f5648'].map(rgb);
const ochre = rgb('b18749');
const paintBorder = rgb('363e39');
const trace = rgb('c7bc9e');
const midStone = ['9b907c', 'ac9d85', 'b6a68d', 'a99980', 'a19682'].map(rgb);
const darkStone = ['35393c', '303537', '3a3d3f'].map(rgb);

function face(out, slot, points, tint, direction, project) {
  const [a, b, c, d] = points.map((point) => P(...point));
  const x = b.map((value, i) => value - a[i]);
  const y = c.map((value, i) => value - a[i]);
  const normal = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  const outward = P(...direction);
  const flip = normal.reduce((n, value, i) => n + value * outward[i], 0) < 0;
  if (d && project) {
    const order = flip ? [0, 3, 2, 1] : [0, 1, 2, 3];
    const vertices = [a, b, c, d];
    const len = Math.hypot(...normal);
    out.addQuad(
      slot,
      'metric:uv',
      order.map((i) => vertices[i]),
      normal.map((k) => (flip ? -k : k) / len),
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
  const count = [6, 11, 22, 27][level];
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
          [b * (length - 0.133), frame.upper - 0.043, s * 1.224],
          [a * (length - 0.133), frame.upper - 0.043, s * 1.224],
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
          'tileEnd',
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
    const soffitInside = s * (length - 0.166),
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

function base(out, level) {
  box(
    out,
    'foundation',
    -slab.half,
    slab.half,
    slab.bottom,
    slab.top - 0.061,
    slab.back,
    slab.front,
    midStone[2],
  );
  box(
    out,
    'foundation',
    -slab.half - 0.019,
    slab.half + 0.018,
    slab.top - 0.061,
    slab.top,
    slab.back - 0.017,
    slab.front + 0.021,
    midStone[4],
    true,
  );
  if (level === 0) return;
  const n = level === 1 ? 5 : 9;
  for (const side of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      const a = -slab.half + (2 * slab.half * (i + 0.09)) / n;
      const b = -slab.half + (2 * slab.half * (i + 0.854)) / n;
      const v = side > 0 ? slab.front + 0.003 : slab.back - 0.004;
      face(
        out,
        'foundation',
        [
          [a, -0.391, v],
          [b - 0.018, -0.394, v],
          [b, 0.271, v],
          [a + 0.013, 0.269, v],
        ],
        midStone[i % midStone.length],
        [0, 0, side],
      );
      const x = side * (slab.half + 0.004),
        z = (slab.front - slab.back) / (2 * slab.half);
      const c = a * z + 0.02,
        d = b * z - 0.017;
      face(
        out,
        'foundation',
        [
          [x, -0.38, c],
          [x, -0.391, d],
          [x, 0.267, d + 0.005],
          [x, 0.271, c - 0.013],
        ],
        midStone[(i + 1) % midStone.length],
        [side, 0, 0],
      );
    }
  }
}

function posts(out, level) {
  const n = [6, 8, 12, 16][level];
  for (const u of [-frame.half, frame.half])
    for (const v of [frame.back, frame.front]) {
      box(
        out,
        'foundation',
        u - 0.164,
        u + 0.162,
        slab.top - 0.007,
        slab.top + 0.108,
        v - 0.153,
        v + 0.157,
        midStone[0],
        true,
      );
      const angle = (j) => (j / n) * Math.PI * 2;
      const pt = (h, r, a) => [u + r * Math.cos(a), h, v + r * Math.sin(a)];
      for (let j = 0; j < n; j++) {
        const a = angle(j),
          b = angle(j + 1);
        face(
          out,
          'post',
          [
            pt(slab.top + 0.086, frame.postR, a),
            pt(slab.top + 0.086, frame.postR, b),
            pt(2.575, 0.095, b),
            pt(2.575, 0.095, a),
          ],
          faded[j % faded.length],
          [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)],
          ([x, y, z]) => [x + z, y],
        );
      }
      box(out, 'timber', u - 0.181, u + 0.176, 2.399, 2.534, v - 0.158, v + 0.166, teal, true);
      box(out, 'timber', u - 0.229, u + 0.231, 2.519, 2.628, v - 0.149, v + 0.149, wood[2], true);
      if (level > 0) {
        box(out, 'timber', u - 0.211, u + 0.218, 2.466, 2.496, v - 0.179, v + 0.183, trace, true);
        box(out, 'timber', u - 0.102, u + 0.103, 2.559, 2.632, v - 0.222, v + 0.209, teal, true);
      }
    }
}

function facade(out, side, index, level) {
  const s = side;
  const along = index === 0 ? frame.half : 0.96;
  const d0 = index === 0 ? (s === 1 ? frame.front : frame.back) : s * frame.half;
  const wrap = (a, y, d) => (index === 0 ? [a, y, d0 + s * d] : [d0 + s * d, y, a]);
  const N = (d) => (index === 0 ? [0, 0, s * d] : [s * d, 0, 0]);
  const panel = (slot, a, b, y, h, d, color) =>
    face(
      out,
      slot,
      [wrap(a, y, d), wrap(b, y, d), wrap(b, h, d), wrap(a, h, d)],
      color,
      N(1),
      index === 0 ? ([x, y]) => [x, y] : ([, y, z]) => [z, y],
    );
  const both = (slot, a, b, y, h, d, color) => {
    panel(slot, a, b, y, h, d, color);
    face(out, slot, [wrap(a, y, -d), wrap(b, y, -d), wrap(b, h, -d), wrap(a, h, -d)], color, N(-1));
  };
  const root = slab.top + 0.092;
  both('siding', -along + 0.095, along - 0.095, root, 0.826, 0.032, lightTeal);
  both('timber', -along + 0.064, along - 0.064, 0.793, 0.866, 0.052, wood[2]);
  both('timber', -along + 0.071, along - 0.071, 1.9, 1.997, 0.054, faded[1]);
  both('timber', -along + 0.075, along - 0.075, 1.997, 2.285, 0.027, ochre);
  for (const [y, h] of [
    [2.016, 2.033],
    [2.246, 2.261],
  ])
    panel('siding', -along + 0.119, along - 0.119, y, h, 0.043, paintBorder);
  if (level > 0)
    for (const [y, h] of [
      [2.034, 2.041],
      [2.237, 2.245],
    ])
      panel('siding', -along + 0.127, along - 0.127, y, h, 0.048, trace);
  both('timber', -along - 0.093, along + 0.094, 2.285, 2.366, 0.071, teal);
  both('timber', -along + 0.021, along - 0.021, 2.367, 2.563, 0.041, aged);
  let n = [7, 11, 15, 17][level];
  if (index !== 0) n -= 2;
  for (let j = 0; j < n; j++) {
    const a = -along + 0.142 + ((2 * along - 0.284) * (j + 0.5)) / n;
    const w = level === 0 ? 0.027 : 0.021;
    const depth = 0.027;
    const y = 0.865,
      b = 1.906;
    if (index === 0)
      box(out, 'post', a - w, a + w, y, b, d0 - depth, d0 + depth, faded[j % faded.length], true);
    else
      box(out, 'post', d0 - depth, d0 + depth, y, b, a - w, a + w, faded[j % faded.length], true);
  }
  if (level < 2) return;
  const joists = index === 0 ? 10 : 8;
  for (let j = 0; j < joists; j++) {
    const a = -along + (2 * along * (j + 0.6)) / joists;
    const b = 2.455 + 0.036 * (j % 2);
    panel('siding', a - 0.038, a + 0.038, b, b + 0.063, 0.08, j % 3 === 0 ? trace : teal);
    if (index === 0)
      box(
        out,
        'timber',
        a - 0.028,
        a + 0.028,
        2.536,
        2.585,
        Math.min(d0, d0 + s * 0.282),
        Math.max(d0, d0 + s * 0.282),
        teal,
      );
  }
}

function monolith(out, level) {
  const { u, v, baseWidth, baseDepth, bodyWidth, bodyDepth, bottom, body, total } = stele;
  box(
    out,
    'foundation',
    u - baseWidth * 0.629,
    u + baseWidth * 0.629,
    bottom - 0.026,
    bottom + 0.063,
    v - baseDepth * 0.676,
    v + baseDepth * 0.676,
    midStone[3],
    true,
  );
  box(
    out,
    'stone',
    u - baseWidth * 0.5,
    u + baseWidth * 0.5,
    bottom + 0.058,
    bottom + 0.202,
    v - baseDepth * 0.5,
    v + baseDepth * 0.5,
    darkStone[2],
    true,
  );
  box(
    out,
    'stone',
    u - bodyWidth * 0.5,
    u + bodyWidth * 0.5,
    bottom + 0.19,
    body,
    v - bodyDepth * 0.5,
    v + bodyDepth * 0.5,
    darkStone[1],
    true,
  );
  box(
    out,
    'stone',
    u - bodyWidth * 0.496,
    u + bodyWidth * 0.496,
    body - 0.009,
    total,
    v - bodyDepth * 0.525,
    v + bodyDepth * 0.525,
    darkStone[2],
    true,
  );
  if (level < 2) return;
  const widths = level === 2 ? 6 : 11;
  const rows = level === 2 ? 17 : 29;
  for (const s of [-1, 1]) {
    const markV = v + s * (bodyDepth * 0.5 + 0.0008);
    for (let i = 0; i < widths; i++)
      for (let j = 0; j < rows; j++) {
        const x = u - bodyWidth * 0.373 + (i * bodyWidth * 0.75) / widths;
        const y = body - 0.136 - (j * (body - bottom - 0.465)) / rows;
        const span = 0.011 + ((i * 13) % 7) * 0.0018;
        const rib = 0.005 + ((j * 7) % 5) * 0.0009;
        const low = y - rib;
        const tint = darkStone[(i + j) % 3];
        face(
          out,
          'stone',
          [
            [x, low, markV],
            [x + span, low, markV],
            [x + span, y, markV],
            [x, y, markV],
          ],
          tint,
          [0, 0, s],
        );
        if (level === 3 && (i + j) % 3 === 0)
          face(
            out,
            'stone',
            [
              [x + 0.006, low - 0.005, markV],
              [x + 0.012, low - 0.006, markV],
              [x + 0.012, y + 0.008, markV],
              [x + 0.007, y + 0.006, markV],
            ],
            tint,
            [0, 0, s],
          );
      }
  }
}

function build(out, level) {
  base(out, level);
  posts(out, level);
  for (const side of [-1, 1]) for (const index of [0, 1]) facade(out, side, index, level);
  monolith(out, level);
  slopedTileRoof(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
