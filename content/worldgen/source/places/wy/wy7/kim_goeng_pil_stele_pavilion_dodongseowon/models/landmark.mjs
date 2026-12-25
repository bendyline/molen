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
const at = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
/** The open pickets are stretched by `frame.lift`, and everything over them moves up with it. */
const lift = (y) => y + frame.lift * Math.min(1, Math.max(0, (y - 0.87) / 1.03));
const P = (u, y, v) => at(u, lift(y), v);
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
const darkStone = ['4a4f51', '4b5153', '505557'].map(rgb);
const carved = rgb('666c6d');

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
  // The ceiling leaves an opening for the cap of the stele, which reaches up under the roof.
  const [ceiling, sky] = [frame.upper - 0.074, frame.upper - 0.02];
  const boards =
    level === 0
      ? [[-1.685, 1.687, -1.239, 1.243]]
      : [
          [-1.685, -0.66, -1.239, 1.243],
          [0.78, 1.687, -1.239, 1.243],
          [-0.66, 0.78, -1.239, -0.46],
          [-0.66, 0.78, 0.4, 1.243],
        ];
  for (const [u0, u1, v0, v1] of boards)
    box(out, 'timber', u0, u1, ceiling, sky, v0, v1, aged, true);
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
      // The boards of the gable reach a little below the top of the tie beam.
      const board = (p) => [x - s * 0.027, p[1] - (p === a || p === b ? 0.05 : 0.021), p[2]];
      face(
        out,
        'plank',
        k < 1 ? [board(a), board(b), board(c), board(d)] : [board(a), board(b), board(c)],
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
        // The tiles have no underside, so this strip closes the overhang in front of the gable.
        face(
          out,
          'timber',
          [
            [x + s * 0.005, f[1] - 0.012, f[2]],
            [x + s * 0.005, g[1] - 0.012, g[2]],
            [x - s * 0.035, g[1] - 0.012, g[2]],
            [x - s * 0.035, f[1] - 0.012, f[2]],
          ],
          aged,
          [0, -1, 0],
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
    // The eave drops behind the tip, so the inner part of the tie beam is lower than its face.
    for (const [near, far, top] of [
      [0.017, 0.05, endLift - 0.027],
      [0.05, 0.176, 0.045],
    ])
      box(
        out,
        'timber',
        Math.min(x - s * far, x - s * near),
        Math.max(x - s * far, x - s * near),
        frame.upper - 0.105,
        eaves + top,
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
    -slab.half - 0.06,
    slab.half + 0.06,
    slab.top - 0.061,
    slab.top,
    slab.back - 0.06,
    slab.front + 0.06,
    midStone[4],
    true,
  );
  if (level === 0) return;
  // Dressed stones stand 3 cm proud of the core, in courses down to below the ground.
  const n = level === 1 ? 4 : 6;
  const courses = 3;
  const [low, high] = [slab.bottom + 0.12, slab.top - 0.068];
  const rise = (high - low) / courses;
  const z = (slab.front - slab.back) / (2 * slab.half);
  const mid = (slab.front + slab.back) / 2;
  for (const side of [-1, 1])
    for (let row = 0; row < courses; row++)
      for (let i = 0; i <= n; i++) {
        const cut = (k) => Math.min(slab.half, Math.max(-slab.half, k));
        const shift = row % 2 ? 0.5 : 0;
        const a = cut(-slab.half + (2 * slab.half * (i - shift)) / n + 0.012);
        const b = cut(-slab.half + (2 * slab.half * (i + 1 - shift)) / n - 0.012);
        if (b - a < 0.05) continue;
        const [y, h] = [low + row * rise + 0.012, low + (row + 1) * rise - 0.012];
        const tint = midStone[(i * 2 + row * 3) % midStone.length];
        const v = side > 0 ? slab.front + 0.03 : slab.back - 0.03;
        const x = side * (slab.half + 0.03);
        const [c, d] = [mid + a * z, mid + b * z];
        face(
          out,
          'foundation',
          [
            [a, y, v],
            [b, y, v],
            [b, h, v],
            [a, h, v],
          ],
          tint,
          [0, 0, side],
        );
        face(
          out,
          'foundation',
          [
            [x, y, c],
            [x, y, d],
            [x, h, d],
            [x, h, c],
          ],
          tint,
          [side, 0, 0],
        );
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

/** Closed solid through rings of [u, y, v] points, its sides turned away from the middle. */
function solid(out, rings, tint) {
  const middle = (ring) => [0, 1, 2].map((k) => ring.reduce((n, p) => n + p[k], 0) / ring.length);
  const side = (points, away) => {
    const [a, b, c] = points.map((p) => at(...p));
    const x = b.map((value, i) => value - a[i]);
    const y = c.map((value, i) => value - a[i]);
    const normal = [
      x[1] * y[2] - x[2] * y[1],
      x[2] * y[0] - x[0] * y[2],
      x[0] * y[1] - x[1] * y[0],
    ];
    if (Math.hypot(...normal) < 1e-9) return;
    const outward = at(...away);
    const flip = normal.reduce((n, value, i) => n + value * outward[i], 0) < 0;
    tri(out, 'stone', a, ...(flip ? [c, b] : [b, c]), tint);
  };
  for (const [j, ring] of rings.slice(1).entries()) {
    const below = rings[j];
    const [m, n] = [middle(below), middle(ring)];
    for (let i = 0; i < ring.length; i++) {
      const k = (i + 1) % ring.length;
      const center = middle([below[i], below[k], ring[k], ring[i]]);
      const away = center.map((value, q) => value - (m[q] + n[q]) / 2);
      side([below[i], below[k], ring[k]], away);
      side([below[i], ring[k], ring[i]], away);
    }
  }
  for (const [end, inner] of [
    [rings[0], rings[1]],
    [rings.at(-1), rings.at(-2)],
  ]) {
    const [m, n] = [middle(end), middle(inner)];
    const away = m.map((value, q) => value - n[q]);
    for (let i = 0; i < end.length; i++) side([m, end[i], end[(i + 1) % end.length]], away);
  }
}
const ellipse = (u, y, v, ru, rv, n) =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i + 0.5) / n) * Math.PI * 2;
    return [u + Math.cos(a) * ru, y, v + Math.sin(a) * rv];
  });

/** Turtle base with one body and two heads, inscribed slab, and the cap carved with dragons. */
function monolith(out, level) {
  const { u, v, base, slab: stone, cap } = stele;
  const foot = slab.top;
  const n = [6, 10, 16, 24][level];
  // The body, with lotus petals on its back round the socket of the slab.
  const shell = [
    [0, 0.94],
    [0.42, 1],
    [0.78, 0.86],
    [1, 0.6],
  ];
  solid(
    out,
    (level === 0 ? [shell[0], shell[3]] : shell).map(([h, r]) =>
      ellipse(u, foot + base.height * h, v, (base.width / 2) * r, (base.length / 2) * r, n),
    ),
    darkStone[2],
  );
  for (const side of level === 0 ? [] : [-1, 1]) {
    // Necks and heads reach forward; only the front feet are carved.
    solid(
      out,
      [
        [0.4, 0.15, 0.1, 0.09],
        [0.56, 0.21, 0.09, 0.09],
        [0.68, 0.25, 0.11, 0.085],
        [0.8, 0.23, 0.075, 0.055],
      ].map(([f, y, ru, ry]) =>
        ellipse(0, 0, 0, ru, ry, Math.max(6, n / 2)).map(([a, , b]) => [
          u + side * 0.2 + a,
          foot + y + b,
          v + f,
        ]),
      ),
      darkStone[0],
    );
    solid(
      out,
      [
        [0, 1],
        [0.07, 0.9],
        [0.1, 0.5],
      ].map(([y, r]) => ellipse(u + side * 0.43, foot + y, v + 0.42, 0.11 * r, 0.16 * r, n / 2)),
      darkStone[0],
    );
  }
  if (level > 1)
    for (let i = 0; i < 12; i++) {
      const a = ((i + 0.5) / 12) * Math.PI * 2;
      const [x, z] = [Math.cos(a), Math.sin(a)];
      solid(
        out,
        [
          [0, 1],
          [0.035, 0.8],
          [0.05, 0.3],
        ].map(([y, r]) =>
          ellipse(
            u + (x * base.width * 0.72) / 2,
            foot + base.height * 0.84 + y,
            v + (z * base.length * 0.72) / 2,
            0.085 * r,
            0.085 * r,
            6,
          ),
        ),
        darkStone[2],
      );
    }
  const low = foot + base.height;
  const top = low + stone.height;
  const plate = (y, w, d) => [
    [u - w / 2, y, v - d / 2],
    [u + w / 2, y, v - d / 2],
    [u + w / 2, y, v + d / 2],
    [u - w / 2, y, v + d / 2],
  ];
  solid(
    out,
    [plate(low - 0.02, stone.width, stone.depth), plate(top, stone.width, stone.depth)],
    darkStone[1],
  );
  // The cap: a rounded block; coiled bodies stand out from it in the near levels.
  const outline = [
    [0, 0.9],
    [0.1, 1],
    [0.45, 0.99],
    [0.72, 0.84],
    [0.9, 0.58],
    [1, 0.26],
  ];
  solid(
    out,
    (level === 0 ? [outline[0], outline[2], outline[5]] : outline).map(([h, w]) =>
      plate(top + cap.height * h, cap.width * w, cap.depth * (1 - 0.22 * h * h)),
    ),
    darkStone[2],
  );
  if (level < 2) return;
  const coils = level === 2 ? 14 : 26;
  for (const face of [-1, 1])
    for (const side of [-1, 1]) {
      const path = Array.from({ length: coils + 1 }, (_, i) => {
        const t = i / coils;
        const a = t * Math.PI * 3.1 - 0.5;
        const r = 0.05 + 0.165 * t;
        return [
          u + side * (0.2 + Math.cos(a) * r * 0.85),
          top + 0.31 + Math.sin(a) * r * 1.15,
          v + face * (cap.depth / 2 - 0.02),
        ];
      });
      for (let i = 1; i < path.length; i++)
        solid(
          out,
          [path[i - 1], path[i]].map(([x, y, z], k) => {
            const [a, b] = [path[i - 1], path[i]];
            const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
            const [p, q] = [(-(b[1] - a[1]) / len) * 0.032, ((b[0] - a[0]) / len) * 0.032];
            const e = k ? 0.006 : -0.006;
            const [dx, dy] = [((b[0] - a[0]) / len) * e, ((b[1] - a[1]) / len) * e];
            return [
              [x - p + dx, y - q + dy, z],
              [x - p * 0.5 + dx, y - q * 0.5 + dy, z + face * 0.055],
              [x + p * 0.5 + dx, y + q * 0.5 + dy, z + face * 0.055],
              [x + p + dx, y + q + dy, z],
            ];
          }),
          darkStone[i % 2],
        );
    }
  // Thin strokes stand for the inscription; they do not copy its text.
  const [columns, rows] = level === 2 ? [9, 22] : [17, 42];
  const cell = [(stone.width * 0.88) / columns, (stone.height - 0.2) / rows];
  // [left, right, low, high] as shares of one sign
  const strokes = [
    [-0.34, 0.34, 0.16, 0.26],
    [-0.05, 0.07, -0.36, 0.38],
    [-0.36, 0.3, -0.24, -0.14],
    [-0.3, -0.18, -0.2, 0.3],
    [0.16, 0.28, -0.3, 0.12],
  ];
  const turned = axis[0] * front[1] - axis[1] * front[0] > 0;
  for (const side of [-1, 1]) {
    const z = v + side * (stone.depth / 2 + 0.005);
    for (let i = 0; i < columns; i++)
      for (let j = 0; j < rows; j++) {
        const x = u + (i + 0.5 - columns / 2) * cell[0];
        const y = low + 0.1 + (j + 0.5) * cell[1];
        for (let k = 0; k < (level === 2 ? 2 : 3); k++) {
          const [l, r, d, h] = strokes[(i * 3 + j * 2 + k) % strokes.length];
          const points = [
            at(x + l * cell[0], y + d * cell[1], z),
            at(x + r * cell[0], y + d * cell[1], z),
            at(x + r * cell[0], y + h * cell[1], z),
            at(x + l * cell[0], y + h * cell[1], z),
          ];
          quad4(out, 'stone', ...(turned === side > 0 ? points : points.toReversed()), carved);
        }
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
