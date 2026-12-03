import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  post: { slot: 'trim', graph: 'wood_vertical', roughness: 0.98 },
  plank: { slot: 'wall', graph: 'wood_vertical', roughness: 0.98 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.97 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.98 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.97 },
  cap: { slot: 'trim', graph: 'plaster_lime', roughness: 0.94 },
  yard: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.99 },
  paper: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.98 },
};

const stone = ['a8a79d', 'b7b3a7', 'a39e8f', 'b8b8ab', 'abaeaa', 'a1a49d'].map(rgb);
const posts = ['8b735b', '9d7e61', '8d765f', 'a27c57'].map(rgb);
const wood = ['9e805f', 'a48c73', '866f58', '806851', 'ad8b69', '7f6852', '8f7763'].map(rgb);
const boards = ['94765e', 'a18b75', 'a59079', '977762', '906c4d', 'a1886f', '8b7b68'].map(rgb);
const tiles = ['626b7d', '69778a', '657587', '6a7988', '6e7e8f', '687382'].map(rgb);
const caps = ['d0cdc4', 'dfddd3', 'd1cfc4', 'e1ded7', 'c9ccc6'].map(rgb);
const sand = ['bcb093', 'b9ad91', 'baad92', 'b7ab91'].map(rgb);
const pale = rgb('cec5b3');
const warm = rgb('a29172');
const aged = rgb('78624c');
const grain = rgb('6e624f');
const patina = rgb('645e51');
const {
  axis,
  front,
  shape: { platform, frame, roof, gradePatch },
} = site;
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
function terrainBench(out, level) {
  const { us, vs, gradeSamples } = gradePatch;
  const ci =
    level === 0
      ? [0, 2, 6, 10, 12]
      : level === 1
        ? [0, 1, 2, 4, 6, 8, 10, 11, 12]
        : us.map((_, i) => i);
  const ri =
    level === 0 ? [0, 2, 6, 8, 10] : level === 1 ? [0, 1, 2, 4, 6, 8, 10] : vs.map((_, i) => i);
  const M = (i, j) => [us[ci[i]], gradeSamples[ri[j]][ci[i]], vs[ri[j]]];
  for (let j = 0; j < ri.length - 1; j++) {
    for (let i = 0; i < ci.length - 1; i++) {
      const tint = sand[(i + 3 * j) % sand.length];
      face(out, 'yard', [M(i, j), M(i, j + 1), M(i + 1, j + 1), M(i + 1, j)], tint, [0, 1, 0]);
    }
  }
}
function foundation(out, level) {
  const { left: a, right: b, top: h, bottom: y, back: v, front: w } = platform;
  box(out, 'stone', a, b, y, h, v, w, stone[0]);
  if (level > 0) {
    const n = level === 1 ? 8 : 12;
    for (let i = 0; i < n; i++) {
      const u = a + ((b - a) * i) / n,
        k = a + ((b - a) * (i + 1)) / n;
      for (const s of [-1, 1]) {
        const z = s > 0 ? w : v;
        face(
          out,
          'stone',
          [
            [u + 0.008, y + 0.013, z + s * 0.002],
            [k - 0.009, y + 0.011, z + s * 0.002],
            [k - 0.011, h - 0.017, z + s * 0.002],
            [u + 0.012, h - 0.013, z + s * 0.002],
          ],
          stone[i % stone.length],
          [0, 0, s],
        );
      }
      for (const [j, z] of [w - 0.119, w - 0.254, w - 0.403].entries()) {
        face(
          out,
          'stone',
          [
            [u + 0.016, h + 0.0014, z],
            [k - 0.02, h + 0.0014, z],
            [k - 0.023, h + 0.0014, z + 0.111],
            [u + 0.018, h + 0.0014, z + 0.111],
          ],
          stone[(i + j) % stone.length],
          [0, 1, 0],
        );
      }
    }
  }
  for (const [i, u] of frame.postXs.entries())
    for (const [j, z] of [frame.back + 0.04, frame.front - 0.032].entries()) {
      const foot = (t) => [u + 0.21 * Math.cos(t), h, z + 0.242 * Math.sin(t)];
      const top = (t) => [u + 0.123 * Math.cos(t), h + 0.147, z + 0.137 * Math.sin(t)];
      if (level === 0) {
        box(out, 'stone', u - 0.19, u + 0.19, h, h + 0.147, z - 0.196, z + 0.194, stone[1]);
        continue;
      }
      const n = level === 1 ? 6 : 9;
      for (let k = 0; k < n; k++) {
        const a = (2 * Math.PI * k) / n,
          b = (2 * Math.PI * (k + 1)) / n;
        face(out, 'stone', [foot(a), foot(b), top(b), top(a)], stone[(i + j) % stone.length], [
          Math.cos((a + b) / 2),
          0,
          Math.sin((a + b) / 2),
        ]);
        face(out, 'stone', [[u, h + 0.147, z], top(a), top(b)], stone[1], [0, 1, 0]);
      }
    }
}
function column(out, u, v, level, index) {
  const y = platform.top + 0.131,
    h = 2.816;
  const n = level === 0 ? 6 : level === 1 ? 7 : level === 2 ? 11 : 14;
  const A = (a, h, d, t = 0) => [u + d * Math.cos(a) + t, h, v + d * Math.sin(a)];
  for (let j = 0; j < n; j++) {
    const a = (2 * Math.PI * j) / n,
      b = (2 * Math.PI * (j + 1)) / n;
    const tint = posts[index % posts.length];
    face(
      out,
      'post',
      [A(a, y, 0.119), A(b, y, 0.119), A(b, h, 0.097, 0.006), A(a, h, 0.097, 0.006)],
      j % 6 === 2 ? wood[1] : tint,
      [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)],
    );
  }
}
function shell(out, level) {
  const { left: a, right: b, back: v, front: w, deck: h, postXs } = frame;
  box(out, 'timber', a, b, h - 0.081, h, v, w + 0.036, aged, true);
  box(out, 'timber', a - 0.015, b + 0.014, 2.781, 2.873, v - 0.176, w + 0.249, aged, true);
  for (const [i, u] of postXs.entries()) {
    for (const z of [v + 0.042, w - 0.035]) column(out, u, z, level, i);
    if (level > 0) {
      box(out, 'timber', u - 0.174, u + 0.176, 2.697, 2.823, w - 0.185, w + 0.123, posts[i], true);
      box(out, 'timber', u - 0.16, u + 0.161, h - 0.115, h - 0.025, v, w + 0.064, aged, true);
    }
  }
  box(out, 'plank', a + 0.046, b - 0.047, h, 2.785, v - 0.033, v + 0.05, boards[2], true);
  for (const s of [-1, 1]) {
    const x = s < 0 ? a : b;
    box(
      out,
      'plank',
      x - 0.042,
      x + 0.042,
      h,
      2.192,
      v + 0.036,
      w - 0.07,
      boards[s < 0 ? 0 : 2],
      true,
    );
    box(out, 'timber', x - 0.043, x + 0.043, 2.61, 2.781, v + 0.036, w - 0.027, aged, true);
    const n = level === 0 ? 3 : level === 1 ? 5 : 16;
    for (let i = 0; i < n; i++) {
      const z = v + 0.07 + ((w - v - 0.131) * (i + 0.5)) / n;
      box(
        out,
        'timber',
        x - 0.04,
        x + 0.046,
        2.175,
        2.635,
        z - 0.036,
        z + 0.035,
        wood[i % wood.length],
        true,
      );
    }
    if (level > 0)
      for (let j = 0; j < 12; j++) {
        const z = v + 0.077 + ((w - v - 0.12) * (j + 0.5)) / 12;
        face(
          out,
          'plank',
          [
            [x + s * 0.043, h + 0.045, z],
            [x + s * 0.043, h + 0.045, z + 0.009],
            [x + s * 0.043, 2.175, z + 0.01],
            [x + s * 0.043, 2.175, z],
          ],
          patina,
          [s, 0, 0],
        );
      }
  }
  if (level > 0) {
    for (let i = 0; i < 24; i++) {
      const u = a + 0.08 + ((b - a - 0.16) * (i + 0.5)) / 24;
      face(
        out,
        'plank',
        [
          [u, h + 0.008, v - 0.034],
          [u + 0.011, h + 0.008, v - 0.034],
          [u + 0.013, 2.776, v - 0.034],
          [u, 2.776, v - 0.034],
        ],
        grain,
        [0, 0, -1],
      );
      face(
        out,
        'timber',
        [
          [u, h + 0.001, v + 0.067],
          [u + 0.008, h + 0.001, v + 0.064],
          [u + 0.012, h + 0.001, w - 0.014],
          [u + 0.004, h + 0.001, w - 0.01],
        ],
        grain,
        [0, 1, 0],
      );
    }
  }
}
function hingedDoor(out, level, x, z, side, depth, width, lattice) {
  const y = 0.566,
    h = 1.964,
    angle = lattice ? 1.12 : 1.23;
  const Q = (u, h0, v) => [
    x + side * u * Math.cos(angle) - v * Math.sin(angle),
    h0,
    z + u * Math.sin(angle) + side * v * Math.cos(angle),
  ];
  const G = { P: (u, h0, v) => P(...Q(u, h0, v)) };
  const add = (slot, a, b, c, d, v0, v1, tint) =>
    fbox(out, slot, G, a, b, c, d, v0, v1, tint, { bottom: true });
  if (level === 0) {
    add('plank', 0, width, y, h, -0.036, 0.035, lattice ? pale : boards[4]);
    return;
  }
  if (lattice) {
    add('paper', 0.066, width - 0.069, y + 0.145, h - 0.114, -0.009, 0.008, pale);
  } else {
    add('plank', 0.035, width - 0.037, y + 0.09, h - 0.071, -0.026, 0.024, boards[4]);
  }
  for (const u of [0, width - 0.068]) add('post', u, u + 0.068, y, h, -0.041, 0.041, wood[1]);
  for (const k of [y, h - 0.076]) add('timber', 0, width, k, k + 0.076, -0.042, 0.043, posts[0]);
  if (level > 0) {
    if (lattice) {
      const cols = level === 1 ? 2 : 8,
        n = level === 1 ? 3 : 13;
      for (let j = 0; j < cols; j++) {
        const u = 0.079 + ((width - 0.149) * (j + 0.5)) / cols;
        add('timber', u - 0.011, u + 0.012, y + 0.111, h - 0.08, -0.021, 0.028, warm);
      }
      for (let j = 0; j < n; j++) {
        const k = y + 0.134 + ((h - y - 0.218) * (j + 0.5)) / n;
        add('timber', 0.069, width - 0.07, k - 0.009, k + 0.011, -0.023, 0.026, warm);
      }
    } else {
      for (const k of [y + 0.113, h - 0.257])
        add('timber', 0.028, width - 0.026, k, k + 0.064, -0.042, 0.044, posts[1]);
      for (let j = 1; level > 1 && j <= 5; j++) {
        const u = (width * j) / 6;
        add('post', u - 0.004, u + 0.004, y + 0.077, h - 0.074, -0.028, 0.028, grain);
      }
    }
    add('timber', width - 0.104, width - 0.082, 1.181, 1.244, depth, depth + 0.019, aged);
  }
}
function ventedFront(out, level) {
  const { postXs, front: v, openingTop, transomTop, deck: h } = frame;
  box(out, 'timber', -3.813, 3.809, transomTop, 2.836, v - 0.122, v + 0.102, posts[0], true);
  for (const [i, a] of postXs.slice(0, -1).entries()) {
    const b = postXs[i + 1],
      c = (a + b) / 2;
    box(
      out,
      'timber',
      a + 0.079,
      b - 0.082,
      openingTop - 0.068,
      openingTop + 0.057,
      v - 0.099,
      v + 0.044,
      posts[i],
      true,
    );
    const n = level === 0 ? 3 : level === 1 ? 7 : level === 2 ? 14 : 18;
    for (let j = 0; j < n; j++) {
      const u = a + 0.103 + ((b - a - 0.205) * (j + 0.5)) / n;
      const thick = level === 0 ? 0.031 : 0.025;
      box(
        out,
        'timber',
        u - thick,
        u + thick,
        openingTop + 0.038,
        transomTop + 0.003,
        v - 0.055,
        v + 0.002,
        posts[(i + j) % posts.length],
        true,
      );
    }
    if (level > 0)
      for (const y of [openingTop + 0.408, openingTop + 0.469])
        box(
          out,
          'timber',
          a + 0.105,
          b - 0.106,
          y - 0.022,
          y + 0.022,
          v - 0.06,
          v + 0.015,
          aged,
          true,
        );
    for (const s of [-1, 1]) {
      const u = c + s * 0.925,
        x = s < 0 ? a + 0.073 : b - 0.072;
      const lo = Math.min(u, x),
        hi = Math.max(u, x);
      box(
        out,
        'plank',
        lo,
        hi,
        h + 0.027,
        openingTop - 0.028,
        v - 0.049,
        v + 0.038,
        boards[(i + (s > 0 ? 1 : 3)) % boards.length],
        true,
      );
      if (level > 0) {
        box(
          out,
          'post',
          u - 0.041,
          u + 0.043,
          h + 0.004,
          openingTop - 0.008,
          v - 0.068,
          v + 0.066,
          posts[i],
          true,
        );
        for (const y of [h + 0.325, h + 0.991])
          box(
            out,
            'timber',
            lo + 0.014,
            hi - 0.013,
            y - 0.032,
            y + 0.034,
            v + 0.035,
            v + 0.074,
            wood[(i + 2) % wood.length],
            true,
          );
      }
    }
    box(
      out,
      'timber',
      a + 0.067,
      b - 0.063,
      h - 0.011,
      h + 0.061,
      v - 0.05,
      v + 0.089,
      wood[(i + 1) % wood.length],
      true,
    );
    if (level > 0) {
      box(
        out,
        'post',
        c - 0.017,
        c + 0.018,
        h + 0.058,
        openingTop - 0.065,
        v - 0.009,
        v + 0.027,
        aged,
        true,
      );
    }
    hingedDoor(out, level, c - 0.919, v + 0.05, -1, 0.038, i === 1 ? 0.681 : 0.607, i === 1);
    hingedDoor(out, level, c + 0.918, v + 0.048, 1, 0.038, 0.613, false);
  }
}
function storageRacks(out, level) {
  if (level === 0) return;
  const { postXs, back: v, front: w, deck } = frame;
  for (const [i, a] of postXs.slice(0, -1).entries()) {
    const b = postXs[i + 1],
      c = (a + b) / 2;
    for (const p of [-1, 1]) {
      const x = c + p * 0.728;
      for (const z of level === 1 ? [v + 0.338, w - 0.417] : [v + 0.338, 0.29, w - 0.417])
        box(
          out,
          'post',
          x - 0.038,
          x + 0.038,
          deck + 0.006,
          2.123,
          z - 0.048,
          z + 0.047,
          posts[(i + 1) % posts.length],
          true,
        );
      const shelves = level === 1 ? [0.792, 1.631] : [0.651, 0.973, 1.295, 1.604, 1.912, 2.17];
      for (const [j, y] of shelves.entries()) {
        box(
          out,
          'timber',
          x - 0.19,
          x + 0.177,
          y - 0.031,
          y + 0.031,
          v + 0.296,
          w - 0.394,
          wood[(j + i) % wood.length],
          true,
        );
        if (level > 1)
          box(
            out,
            'timber',
            x - 0.177,
            x + 0.164,
            y - 0.049,
            y - 0.026,
            v + 0.354,
            w - 0.405,
            aged,
            true,
          );
      }
    }
    for (const [j, y] of (level === 1
      ? [0.672, 1.254, 1.839]
      : [0.672, 0.963, 1.254, 1.548, 1.839, 2.133]
    ).entries()) {
      box(
        out,
        'timber',
        a + 0.118,
        b - 0.112,
        y - 0.029,
        y + 0.029,
        v + 0.112,
        v + 0.412,
        wood[(j + i + 1) % wood.length],
        true,
      );
    }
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
  const n = level === 0 ? 0 : level === 1 ? 17 : level === 2 ? 39 : 48;
  const longRows = n ? ribRows(n) : uu.map((u) => [u, 0]);
  const shortRows =
    level > 1
      ? ribRows(level === 2 ? 15 : 19)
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
        [a, b, [w[0] * 3.83, 2.831, s * 1.436], [u[0] * 3.83, 2.831, s * 1.436]],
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
          [s * 3.83, 2.831, q * 1.436],
          [s * 3.83, 2.831, u * 1.436],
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
      const r = level === 1 ? 0.071 : 0.069,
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
        const h = -0.161,
          v = -0.066;
        for (let k = 0; k < nSides; k++) {
          const a = (2 * Math.PI * k) / nSides,
            b = (2 * Math.PI * (k + 1)) / nSides;
          face(
            out,
            'timber',
            [[x, y + h, z + s * v], Q(a, 0.076, h, v), Q(b, 0.076, h, v)],
            wood[(i + 2) % wood.length],
            [0, 0, s],
          );
          if (level > 1) {
            face(
              out,
              'timber',
              [
                Q(a, 0.076, h, v),
                Q(b, 0.076, h, v),
                Q(b, 0.062, h - 0.068, v - 0.257),
                Q(a, 0.062, h - 0.068, v - 0.257),
              ],
              wood[(i + 3) % wood.length],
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
          r = 0.054;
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
          wood[(i + 2) % wood.length],
          [s, 0, 0],
        );
      }
    }
  }
}
function build(out, level) {
  terrainBench(out, level);
  foundation(out, level);
  shell(out, level);
  ventedFront(out, level);
  storageRacks(out, level);
  canopy(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
