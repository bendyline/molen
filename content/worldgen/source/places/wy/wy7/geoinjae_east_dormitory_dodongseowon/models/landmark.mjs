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
};
const {
  axis,
  front,
  shape: { roof, pad, deck, frame, room, bench, gradePatch },
} = site;
const stones = ['8d897b', '797569', 'a6a090', '938d7c', '79716a'].map(rgb);
const tiles = ['474b53', '50565f', '4c525a', '555b65', '4f555f'].map(rgb);
const caps = ['a8a8a1', 'b7b7b0', '9f9e95', 'b2b1a6'].map(rgb);
const boards = ['6e5541', '735d4a', '82705a', '755f4b', '7c6955'].map(rgb);
const aged = rgb('5e4b3b');
const deep = rgb('4b4035');
const lattice = rgb('665341');
const grain = rgb('8b7b64');
const lime = rgb('c5b49b');
const shade = rgb('b4a48b');
const paving = rgb('a89a82');
const plasterBase = rgb('b3a58d');
const benchWood = rgb('8d7a64');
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
function latticePanel(out, level, a, b, y, h, at) {
  const U = (x, y, d) => [x, y, at + d];
  const orientation = [0, 0, 1];
  const panel = (left, right, bottom, top, shift, tint) =>
    face(
      out,
      'plank',
      [U(left, bottom, shift), U(right, bottom, shift), U(right, top, shift), U(left, top, shift)],
      tint,
      orientation,
    );
  const width = b - a;
  panel(a, b, y, h, 0, deep);
  if (level === 0) return;
  const rim = 0.052;
  for (const x of [a, b - rim]) panel(x, x + rim, y, h, 0.006, boards[2]);
  for (const z of [y, h - rim, y + (h - y) * 0.38, y + (h - y) * 0.64])
    panel(a + rim, b - rim, z, z + rim, 0.008, lattice);
  const count = level === 1 ? 8 : level === 2 ? 14 : 19;
  for (let i = 1; i < count; i++) {
    const x = a + 0.055 + ((width - 0.11) * i) / count;
    panel(x, x + 0.01, y + rim, h - rim, 0.009, i % 6 ? lattice : grain);
    if (level > 1) {
      const z = y + rim + ((h - y - 2 * rim) * i) / count;
      panel(a + rim, b - rim, z, z + 0.009, 0.012, i % 4 ? boards[0] : grain);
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
  const n = level === 0 ? 0 : level === 1 ? 13 : level === 2 ? 40 : 44;
  const longRows = n ? ribRows(n) : uu.map((u) => [u, 0]);
  const shortRows =
    level > 1
      ? ribRows(level === 2 ? 10 : 13)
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
          [w[0] * 3.528, frame.upper - 0.025, s * 1.366],
          [u[0] * 3.528, frame.upper - 0.025, s * 1.366],
        ],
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
          [s * 3.528, frame.upper - 0.025, q * 1.366],
          [s * 3.528, frame.upper - 0.025, u * 1.366],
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
        const h = -0.108,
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

function apron(out, level) {
  const { half, front, back, bottom, top } = pad;
  box(out, 'tread', -half, half, bottom, top, back, front, stones[1]);
  box(
    out,
    'cap',
    -half + 0.041,
    half - 0.047,
    top - 0.036,
    top + 0.029,
    back + 0.021,
    front - 0.059,
    paving,
  );
  box(
    out,
    'cap',
    room.left - 0.035,
    deck.half - 0.038,
    top + 0.028,
    deck.top - deck.thickness,
    deck.back + 0.057,
    deck.front - 0.066,
    plasterBase,
    true,
  );
  box(
    out,
    'timber',
    -deck.half,
    deck.half,
    deck.top - deck.thickness,
    deck.top,
    deck.back,
    deck.front,
    boards[1],
    true,
  );
  if (level < 1) return;
  const count = level === 1 ? 16 : 25;
  for (const v of [front, back]) {
    const direction = Math.sign(v);
    const z = v + direction * 0.003;
    for (let i = 0; i < count; i++) {
      const a = -half + (2 * half * i) / count + 0.013;
      const b = -half + (2 * half * (i + 1)) / count - 0.012;
      const h = top - 0.013 - 0.013 * (i % 3);
      face(
        out,
        'tread',
        [
          [a, 0.022, z],
          [b, 0.022, z],
          [b, h, z],
          [a, h, z],
        ],
        stones[(i + (v < 0 ? 1 : 0)) % stones.length],
        [0, 0, direction],
      );
    }
  }
  for (const u of frame.x) {
    for (const v of [frame.front, frame.back]) {
      box(
        out,
        'tread',
        u - 0.184,
        u + 0.191,
        top + 0.027,
        top + 0.117,
        v - 0.176,
        v + 0.182,
        stones[3],
      );
    }
  }
  const planks = level === 1 ? 13 : 26;
  for (let i = 0; i < planks; i++) {
    const a = room.openBay[0] + ((deck.half - room.openBay[0]) * i) / planks;
    const b = room.openBay[0] + ((deck.half - room.openBay[0]) * (i + 1)) / planks - 0.006;
    const h = deck.top + 0.003;
    face(
      out,
      'timber',
      [
        [a, h, deck.back + 0.1],
        [b, h, deck.back + 0.1],
        [b, h, deck.front - 0.013],
        [a, h, deck.front - 0.013],
      ],
      boards[(i + 2) % boards.length],
      [0, 1, 0],
    );
  }
}

function walls(out, level) {
  const {
    left,
    right,
    front,
    back,
    head,
    windowCenters,
    windowHalf,
    windowLow,
    windowHigh,
    rearAperture,
  } = room;
  const base = deck.top - 0.012;
  const frontPanel = (a, b, y, h, tint = lime) =>
    box(out, 'cap', a, b, y, h, front - 0.108, front, tint, true);
  const divisions = [left, frame.x[1], right];
  for (const [i, center] of windowCenters.entries()) {
    const a = center - windowHalf,
      b = center + windowHalf;
    frontPanel(divisions[i], a, base, head, i === 0 ? lime : shade);
    frontPanel(b, divisions[i + 1], base, head, lime);
    frontPanel(a, b, base, windowLow, shade);
    frontPanel(a, b, windowHigh, head, lime);
    latticePanel(out, level, a, b, windowLow, windowHigh, front + 0.008);
    for (const y of [windowLow, windowHigh]) {
      box(
        out,
        'timber',
        a - 0.041,
        b + 0.041,
        y - 0.034,
        y + 0.034,
        front - 0.029,
        front + 0.025,
        boards[0],
        true,
      );
    }
  }
  box(out, 'cap', left - 0.026, left + 0.093, base, head, back, front, shade, true);
  box(out, 'cap', right - 0.127, right - 0.007, base, head, back, front, shade, true);
  box(out, 'cap', left, right, base, head, back, back + 0.128, shade, true);

  const [a, b] = rearAperture;
  const end = deck.half - 0.062;
  const sill = 1.034,
    lintel = 2.149;
  const backPanel = (a, b, y, h) =>
    box(out, 'plank', a, b, y, h, back, back + 0.106, boards[0], true);
  backPanel(right, a, base, head);
  backPanel(b, end, base, head);
  backPanel(a, b, base, sill);
  backPanel(a, b, lintel, head);
  box(out, 'cap', end - 0.079, end + 0.017, base, head, back + 0.096, 0.278, shade, true);
  for (const y of [sill, lintel])
    box(
      out,
      'timber',
      a - 0.076,
      b + 0.072,
      y - 0.034,
      y + 0.039,
      back - 0.028,
      back + 0.163,
      boards[2],
      true,
    );
  for (const u of [a, b])
    box(out, 'post', u - 0.04, u + 0.04, sill, lintel, back - 0.023, back + 0.149, boards[0], true);
  if (level > 0)
    latticePanel(out, level, a + 0.04, b - 0.04, sill + 0.047, sill + 0.33, back + 0.159);
  box(out, 'timber', left, right, base, base + 0.087, front - 0.06, front + 0.036, boards[0], true);
  box(
    out,
    'timber',
    left,
    right,
    head - 0.429,
    head - 0.351,
    front - 0.041,
    front + 0.051,
    boards[2],
    true,
  );
  box(
    out,
    'timber',
    left - 0.034,
    right + 0.046,
    head - 0.02,
    frame.upper - 0.033,
    front - 0.112,
    front + 0.049,
    aged,
    true,
  );
  box(
    out,
    'timber',
    left - 0.04,
    end + 0.046,
    head - 0.021,
    frame.beam + 0.064,
    back - 0.025,
    back + 0.144,
    aged,
    true,
  );
  for (const [u, rear, ahead] of [
    [left + 0.03, back + 0.07, front],
    [right - 0.068, back + 0.068, front],
    [end - 0.033, back + 0.081, 0.278],
  ]) {
    box(
      out,
      'timber',
      u - 0.067,
      u + 0.07,
      head - 0.018,
      frame.upper - 0.039,
      rear,
      ahead,
      aged,
      true,
    );
  }
}

function framing(out, level) {
  for (const [i, u] of frame.x.entries()) {
    for (const v of [frame.front, frame.back]) {
      const p = i === 0 || i === 3 ? 0.132 : 0.117;
      box(
        out,
        'post',
        u - p,
        u + p,
        pad.top + 0.093,
        frame.beam + 0.05,
        v - p,
        v + p,
        boards[i],
        true,
      );
      if (level > 0)
        box(
          out,
          'timber',
          u - 0.218,
          u + 0.223,
          frame.beam - 0.054,
          frame.beam + 0.13,
          v - 0.196,
          v + 0.189,
          boards[(i + 2) % boards.length],
          true,
        );
    }
  }
  for (const v of [frame.front, frame.back])
    box(out, 'timber', -3.61, 3.614, frame.beam, frame.upper, v - 0.156, v + 0.162, aged, true);
  box(
    out,
    'timber',
    -3.57,
    3.574,
    frame.upper - 0.063,
    frame.upper - 0.006,
    frame.back,
    frame.front,
    deep,
    true,
  );
  box(
    out,
    'timber',
    bench.left,
    bench.right,
    bench.low,
    bench.top,
    bench.back,
    bench.front,
    boards[2],
    true,
  );
  for (const u of bench.legs) {
    box(
      out,
      'post',
      u - 0.044,
      u + 0.055,
      pad.top + 0.024,
      bench.low + 0.006,
      bench.front - 0.159,
      bench.front - 0.048,
      benchWood,
      true,
    );
  }
  if (level > 0) {
    const boardsAcross = level === 1 ? 25 : 47;
    for (let i = 0; level > 1 && i < boardsAcross; i++) {
      const u = -3.454 + (6.908 * i) / (boardsAcross - 1);
      box(
        out,
        'timber',
        u - 0.025,
        u + 0.027,
        frame.upper - 0.052,
        frame.upper + 0.027,
        frame.back + 0.054,
        frame.front - 0.047,
        boards[(i + 1) % boards.length],
        true,
      );
    }
  }
}

function build(out, level) {
  terrace(out, level);
  apron(out, level);
  walls(out, level);
  framing(out, level);
  canopy(out, level);
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['yard'], grade: -2 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['yard'], grade: -2 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['yard'], grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['yard'], grade: -2 });
export const buildMaster = buildCloseup;
