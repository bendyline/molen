import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  accent: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.96 },
  post: { slot: 'trim', graph: 'wood_vertical', roughness: 0.97 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.98 },
  plank: { slot: 'door', graph: 'wood_vertical', roughness: 0.97 },
  tread: { slot: 'trim', graph: 'stone_granite', roughness: 0.98 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.97 },
  cap: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
};
const {
  axis,
  front,
  shape: { roof, platform, frame, doors, joints, tread, rear },
} = site;
const stones = ['817e72', '8a8578', '9e9889', '888478', 'a49d8c'].map(rgb);
const tiles = ['444c56', '4a525d', '4e5560', '515a65', '495561'].map(rgb);
const caps = ['aaaba6', 'b4b3ac', '9e9f99', 'adaba4'].map(rgb);
const wood = ['80554e', '865951', '7a4f46', '87564d'].map(rgb);
const boards = ['53675d', '596d61', '4e6259', '546b62'].map(rgb);
const doorShades = ['895e53', '81574d', '8f645a'].map(rgb);
const worn = ['a5836a', '9c7563', 'ae8e75', '8c6a5b'].map(rgb);
const turquoise = rgb('72928e');
const teal = rgb('668582');
const tealDeep = rgb('4c6662');
const aged = rgb('6c5146');
const mulberry = rgb('814d46');
const iron = rgb('373d3b');
const darkWood = rgb('524239');
const earth = rgb('a99a84');
const moss = rgb('747b66');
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
  const n = level === 0 ? 0 : level === 1 ? 13 : level === 2 ? 36 : 41;
  const longRows = n ? ribRows(n) : uu.map((u) => [u, 0]);
  const shortRows =
    level > 1
      ? ribRows(level === 2 ? 8 : 11)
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
        [
          a,
          b,
          [w[0] * 3.308, frame.upper - 0.02, s * 1.206],
          [u[0] * 3.308, frame.upper - 0.02, s * 1.206],
        ],
        darkWood,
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
          [s * 3.308, frame.upper - 0.02, q * 1.206],
          [s * 3.308, frame.upper - 0.02, u * 1.206],
        ],
        darkWood,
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
      const r = level === 1 ? 0.064 : 0.06,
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
        const h = -0.115,
          v = -0.066;
        for (let k = 0; k < nSides; k++) {
          const a = (2 * Math.PI * k) / nSides,
            b = (2 * Math.PI * (k + 1)) / nSides;
          face(
            out,
            'timber',
            [[x, y + h, z + s * v], Q(a, 0.062, h, v), Q(b, 0.062, h, v)],
            i % 4 === 0 ? boards[2] : boards[0],
            [0, 0, s],
          );
          if (level > 1) {
            face(
              out,
              'timber',
              [
                Q(a, 0.062, h, v),
                Q(b, 0.062, h, v),
                Q(b, 0.054, h - 0.07, v - 0.55),
                Q(a, 0.054, h - 0.07, v - 0.55),
              ],
              i % 4 === 0 ? aged : boards[1],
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
          i % 4 === 0 ? boards[2] : boards[0],
          [s, 0, 0],
        );
      }
    }
  }
}

function steps(out, runs, level) {
  const { center, half, steps: count, toe, arrival, ground, top } = runs;
  const rise = (top - ground) / count;
  const run = (arrival - toe) / count;
  for (let i = 0; i < count; i++) {
    const near = toe + i * run,
      far = toe + (i + 1) * run;
    const back = Math.min(near, far),
      front = Math.max(near, far);
    const y = ground + rise * (i + 1),
      bottom = ground + rise * i - 0.182;
    box(
      out,
      'tread',
      center - half,
      center + half,
      bottom,
      y,
      back,
      front,
      stones[(i + 2) % stones.length],
    );
    if (count === 1 || level === 0) continue;
    for (const sign of [-1, 1]) {
      const x = center + sign * (half + 0.086);
      box(
        out,
        'tread',
        x - 0.086,
        x + 0.086,
        bottom,
        y + 0.141 + 0.011 * (i % 3),
        back,
        front,
        stones[(i + 3) % stones.length],
      );
    }
    if (level > 1) {
      const z = near + 0.002;
      const h = y - 0.039;
      const shade = [moss, stones[1], stones[0], stones[2]][i % 4];
      face(
        out,
        'tread',
        [
          [center - half + 0.019, h - 0.039, z],
          [center + half - 0.023, h - 0.036, z],
          [center + half - 0.029, h, z],
          [center - half + 0.024, h - 0.009, z],
        ],
        shade,
        [0, 0, 1],
      );
    }
  }
}

function stoneAndCheeks(out, level) {
  const { half, front, back, bottom, top } = platform;
  box(out, 'tread', -half, half, bottom, top - 0.111, back, front, stones[1]);
  box(
    out,
    'tread',
    -half - 0.015,
    half + 0.016,
    top - 0.111,
    top,
    back - 0.023,
    front + 0.017,
    stones[2],
  );
  for (const {
    position: [x, z],
  } of joints) {
    const side = Math.sign(x);
    const inside = side * (half - 0.238),
      a = Math.min(inside, x),
      b = Math.max(inside, x);
    box(out, 'tread', a, b, bottom + 0.159, top + 0.147, z - 0.193, z + 0.015, stones[4]);
    box(out, 'cap', a, b, top + 0.146, top + 0.839, z - 0.179, z + 0.002, earth, true);
    box(out, 'roof', a, b, top + 0.839, top + 0.935, z - 0.228, z + 0.018, tiles[1], true);
  }
  steps(out, tread, level);
  steps(out, rear, level);
  if (level < 1) return;
  const count = level > 1 ? 22 : 13;
  for (const [j, [low, high]] of [
    [-0.551, -0.151],
    [-0.132, 0.151],
    [0.165, top - 0.123],
  ].entries()) {
    for (let i = 0; i < count; i++) {
      const a = -half + (2 * half * i) / count + (j % 2 ? 0.079 : 0.026),
        b = Math.min(half - 0.01, -half + (2 * half * (i + 1)) / count + (j % 2 ? 0.052 : -0.01));
      if (b - a < 0.042) continue;
      const z = front + 0.004;
      face(
        out,
        'tread',
        [
          [a, low + 0.021, z],
          [b, low + 0.01 * (i % 3), z],
          [b - 0.017, high - 0.018, z],
          [a + 0.007, high - 0.024 * (i % 3), z],
        ],
        stones[(i + j) % stones.length],
        [0, 0, 1],
      );
    }
  }
  for (const x of frame.x)
    for (const v of [frame.front, frame.back]) {
      box(
        out,
        'tread',
        x - 0.173,
        x + 0.176,
        top + 0.004,
        top + 0.105,
        v - 0.177,
        v + 0.176,
        stones[3],
      );
    }
}

function paintedGate(out, level) {
  const { ranges, base, head, face: front } = doors;
  const left = -3.194,
    right = 3.216;
  box(out, 'post', left, right, platform.top, frame.beam, front - 0.125, front, mulberry, true);
  for (const [i, [a, b]] of ranges.entries()) {
    const mid = (a + b) / 2;
    for (const [l, r] of [
      [a + 0.018, mid - 0.009],
      [mid + 0.009, b - 0.017],
    ]) {
      box(out, 'plank', l, r, base, head, front + 0.012, front + 0.067, doorShades[i], true);
      if (level > 0) {
        for (const x of [l, r - 0.061])
          box(
            out,
            'post',
            x,
            x + 0.061,
            base + 0.016,
            head - 0.019,
            front + 0.063,
            front + 0.079,
            aged,
          );
        for (const y of [base + 0.039, head - 0.055])
          box(
            out,
            'timber',
            l + 0.013,
            r - 0.012,
            y - 0.039,
            y + 0.039,
            front + 0.059,
            front + 0.076,
            mulberry,
          );
        if (level > 1) {
          for (let j = 1; j < 10; j++) {
            const x = l + ((r - l) * j) / 10;
            const y = base + 0.061 + (j % 3) * 0.12;
            const top = head - 0.07 - (j % 5) * 0.13;
            face(
              out,
              'plank',
              [
                [x, y, front + 0.068],
                [x + 0.013, y + 0.023, front + 0.068],
                [x + 0.019, top - 0.09, front + 0.068],
                [x, top, front + 0.068],
              ],
              worn[(i + j) % worn.length],
              [0, 0, 1],
            );
          }
        }
      }
    }
    for (const x of [a - 0.186, b + 0.181]) {
      for (const h of level === 0 ? [1.292] : [0.704, 1.298, 1.885]) {
        box(
          out,
          'accent',
          x - 0.133,
          x + 0.133,
          h - 0.031,
          h + 0.463,
          front + 0.011,
          front + 0.021,
          tealDeep,
        );
        box(
          out,
          'plank',
          x - 0.103,
          x + 0.102,
          h,
          h + 0.43,
          front + 0.019,
          front + 0.03,
          turquoise,
        );
      }
    }
    const at = front + 0.037;
    box(
      out,
      'timber',
      a - 0.36,
      b + 0.351,
      head + 0.079,
      head + 0.29,
      front - 0.031,
      at,
      tealDeep,
      true,
    );
    if (level > 0) {
      for (const c of [a - 0.136, mid, b + 0.136]) {
        face(
          out,
          'accent',
          [
            [c - 0.121, head + 0.16, at + 0.004],
            [c + 0.122, head + 0.16, at + 0.004],
            [c + 0.095, head + 0.203, at + 0.004],
            [c - 0.106, head + 0.203, at + 0.004],
          ],
          teal,
          [0, 0, 1],
        );
      }
    }
    box(out, 'accent', mid - 0.058, mid + 0.059, 1.467, 1.543, front + 0.069, front + 0.078, iron);
  }
  box(
    out,
    'post',
    left,
    right,
    platform.top,
    frame.beam,
    frame.back,
    frame.back + 0.117,
    mulberry,
    true,
  );
  for (const x of [left, right]) {
    box(
      out,
      'cap',
      x - 0.061,
      x + 0.066,
      platform.top,
      frame.upper + 0.026,
      frame.back + 0.022,
      front - 0.018,
      earth,
      true,
    );
    box(
      out,
      'timber',
      x - 0.074,
      x + 0.079,
      frame.beam - 0.02,
      frame.upper + 0.034,
      frame.back + 0.012,
      front + 0.024,
      tealDeep,
      true,
    );
  }
  for (const [i, x] of frame.x.entries()) {
    for (const z of [frame.front, frame.back]) {
      box(
        out,
        'post',
        x - 0.108,
        x + 0.11,
        platform.top + 0.084,
        frame.beam + 0.116,
        z - 0.112,
        z + 0.112,
        wood[i % wood.length],
        true,
      );
      if (level > 0)
        box(
          out,
          'timber',
          x - 0.211,
          x + 0.208,
          frame.beam - 0.043,
          frame.upper - 0.015,
          z - 0.181,
          z + 0.183,
          boards[i % boards.length],
          true,
        );
    }
  }
  for (const z of [frame.front, frame.back]) {
    box(
      out,
      'timber',
      left - 0.137,
      right + 0.139,
      frame.beam - 0.067,
      frame.upper - 0.043,
      z - 0.172,
      z + 0.176,
      aged,
      true,
    );
    box(
      out,
      'timber',
      left - 0.21,
      right + 0.201,
      frame.upper - 0.099,
      frame.upper + 0.037,
      z - 0.194,
      z + 0.195,
      tealDeep,
      true,
    );
  }
  box(
    out,
    'timber',
    left - 0.109,
    right + 0.121,
    frame.upper - 0.092,
    frame.upper + 0.011,
    frame.back - 0.13,
    frame.front + 0.063,
    aged,
    true,
  );
  if (level < 1) return;
  for (let i = 0; i < (level > 1 ? 34 : 12); i++) {
    const u = -3.192 + (6.389 * i) / (level > 1 ? 33 : 11);
    box(
      out,
      'accent',
      u - 0.047,
      u + 0.044,
      frame.upper - 0.052,
      frame.upper - 0.008,
      frame.front + 0.197,
      frame.front + 0.204,
      i % 3 ? teal : turquoise,
    );
  }
}

function build(out, level) {
  stoneAndCheeks(out, level);
  paintedGate(out, level);
  canopy(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
