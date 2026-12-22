import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  accent: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.96 },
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
  shape: { roof, pad, deck, frame, room, hearth, gradePatch },
} = site;
const stones = ['888179', '77756c', 'a09b8e', '928e7e', '817c72'].map(rgb);
const tiles = ['474b53', '50565f', '4c525a', '555b65', '4f555f'].map(rgb);
const caps = ['a8a8a1', 'b7b7b0', '9f9e95', 'b2b1a6'].map(rgb);
const boards = ['6f5643', '746151', '816e5a', '705b49', '7e6a57'].map(rgb);
const aged = rgb('5e4b3b');
const deep = rgb('4b4035');
const lattice = rgb('665341');
const grain = rgb('8b7b64');
const lime = rgb('c5af97');
const shade = rgb('aea18e');
const paving = rgb('a89a82');
const plasterBase = rgb('b3a58d');
const coals = rgb('38332c');
const clay = rgb('7b5d46');
const plaqueInk = rgb('ada183');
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
  const {
    center,
    half: opening,
    base,
    top: head,
    face: mouth,
    recess,
    plinthHalf,
    capTop,
  } = hearth;
  const a = center - opening,
    b = center + opening;
  box(out, 'tread', -half, a, bottom, top, back, front, stones[1]);
  box(out, 'tread', b, half, bottom, top, back, front, stones[3]);
  box(out, 'tread', a, b, bottom, top, back, recess - 0.009, stones[0]);
  box(out, 'tread', a, b, bottom, base, recess - 0.009, front, stones[1]);
  box(out, 'tread', a, b, head, top, recess - 0.009, front, stones[2]);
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
    -deck.half + 0.035,
    deck.half - 0.038,
    top + 0.028,
    deck.top - deck.thickness,
    deck.back + 0.057,
    deck.front - 0.039,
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
  box(
    out,
    'tread',
    center - plinthHalf,
    a,
    -0.025,
    head + 0.023,
    front - 0.026,
    mouth + 0.035,
    stones[2],
    true,
  );
  box(
    out,
    'tread',
    b,
    center + plinthHalf,
    -0.025,
    head + 0.025,
    front - 0.024,
    mouth + 0.044,
    stones[1],
    true,
  );
  box(
    out,
    'tread',
    center - plinthHalf - 0.049,
    center + plinthHalf + 0.029,
    head - 0.001,
    capTop - 0.092,
    front - 0.203,
    mouth + 0.074,
    stones[0],
    true,
  );
  box(
    out,
    'accent',
    center - 0.235,
    center + 0.213,
    capTop - 0.097,
    capTop,
    front - 0.203,
    mouth - 0.074,
    coals,
    true,
  );
  box(
    out,
    'accent',
    a + 0.022,
    b - 0.023,
    base + 0.005,
    head - 0.01,
    recess - 0.001,
    recess + 0.005,
    clay,
    true,
  );
  if (level < 1) return;
  const count = level === 1 ? 16 : 20;
  for (const v of [front, back]) {
    const direction = Math.sign(v);
    const z = v + direction * 0.003;
    for (const [j, [bottom, top]] of [
      [0.024, 0.185],
      [0.198, pad.top - 0.022],
    ].entries()) {
      const joints = Array.from(
        { length: count + 1 },
        (_, i) =>
          -half + (2 * half * i) / count + (i === 0 || i === count ? 0 : j ? 0.081 : -0.024),
      );
      for (let i = 0; i < count; i++) {
        const lo = joints[i] + 0.013,
          hi = joints[i + 1] - 0.012;
        const ranges =
          v === front
            ? [
                [lo, Math.min(hi, center - plinthHalf - 0.02)],
                [Math.max(lo, center + plinthHalf + 0.02), hi],
              ]
            : [[lo, hi]];
        for (const [left, right] of ranges) {
          if (right - left < 0.04) continue;
          face(
            out,
            'tread',
            [
              [left, bottom, z],
              [right, bottom + 0.002, z],
              [right, top - 0.011 * (i % 3), z],
              [left, top, z],
            ],
            stones[(i + j + (v < 0 ? 2 : 0)) % stones.length],
            [0, 0, direction],
          );
        }
      }
    }
  }
  for (const u of frame.x) {
    for (const v of [frame.front, frame.back]) {
      box(
        out,
        'tread',
        u - 0.179,
        u + 0.184,
        pad.top + 0.026,
        pad.top + 0.122,
        v - 0.173,
        v + 0.181,
        stones[3],
      );
    }
  }
  const countFloor = level === 1 ? 13 : 26;
  for (let i = 0; i < countFloor; i++) {
    const left = room.openBay[0] + ((room.openBay[1] - room.openBay[0]) * i) / countFloor;
    const right = left + (room.openBay[1] - room.openBay[0]) / countFloor - 0.006;
    const h = deck.top + 0.003;
    face(
      out,
      'timber',
      [
        [left, h, deck.back + 0.101],
        [right, h, deck.back + 0.101],
        [right, h, deck.front - 0.016],
        [left, h, deck.front - 0.016],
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
    sideDoor,
  } = room;
  const base = deck.top - 0.013;
  const frontPanel = (a, b, y, h, tint = lime) =>
    box(out, 'cap', a, b, y, h, front - 0.108, front, tint, true);
  const divisions = [left, frame.x[2], right];
  for (const [i, center] of windowCenters.entries()) {
    const a = center - windowHalf,
      b = center + windowHalf;
    frontPanel(divisions[i], a, base, head, i === 0 ? shade : lime);
    frontPanel(b, divisions[i + 1], base, head, lime);
    frontPanel(a, b, base, windowLow, shade);
    frontPanel(a, b, windowHigh, head, lime);
    latticePanel(out, level, a, b, windowLow, windowHigh, front + 0.008);
    for (const y of [windowLow, windowHigh])
      box(
        out,
        'timber',
        a - 0.041,
        b + 0.041,
        y - 0.034,
        y + 0.034,
        front - 0.031,
        front + 0.028,
        boards[0],
        true,
      );
  }
  const farEnd = -deck.half + 0.048;
  box(out, 'cap', farEnd, right, base, frame.beam + 0.014, back, back + 0.129, shade, true);
  box(out, 'cap', right - 0.096, right + 0.021, base, head, back, front, lime, true);
  box(out, 'cap', farEnd - 0.018, farEnd + 0.093, base, head, back, -0.452, shade, true);
  const [a, b] = sideDoor;
  const inset = left + 0.072;
  const panel = (a, b, y, h) => box(out, 'cap', inset, inset + 0.14, y, h, a, b, shade, true);
  panel(back, a, base, head);
  panel(b, front, base, head);
  panel(a, b, base, base + 0.087);
  panel(a, b, head - 0.49, head);
  box(out, 'plank', inset + 0.101, inset + 0.157, base + 0.087, head - 0.49, a, b, deep, true);
  for (const v of [a, b])
    box(
      out,
      'post',
      inset - 0.026,
      inset + 0.136,
      base + 0.076,
      head - 0.451,
      v - 0.039,
      v + 0.04,
      boards[0],
      true,
    );
  for (const y of [base + 0.11, head - 0.485])
    box(
      out,
      'timber',
      inset - 0.051,
      inset + 0.086,
      y - 0.043,
      y + 0.038,
      a - 0.031,
      b + 0.034,
      boards[1],
      true,
    );
  for (let i = 1; i < (level > 1 ? 12 : 6); i++) {
    const w = (b - a) / (level > 1 ? 12 : 6),
      v = a + i * w;
    face(
      out,
      'plank',
      [
        [inset + 0.099, base + 0.153, v],
        [inset + 0.099, base + 0.153, v + 0.015],
        [inset + 0.099, head - 0.528, v + 0.015],
        [inset + 0.099, head - 0.528, v],
      ],
      boards[i % boards.length],
      [-1, 0, 0],
    );
  }
  for (const y of [base + 0.04, 1.724, head - 0.058]) {
    box(
      out,
      'timber',
      farEnd,
      right,
      y - 0.039,
      y + 0.043,
      back + 0.115,
      back + 0.178,
      boards[1],
      true,
    );
  }
  box(
    out,
    'timber',
    left - 0.029,
    right + 0.04,
    base,
    base + 0.084,
    front - 0.047,
    front + 0.036,
    boards[0],
    true,
  );
  box(
    out,
    'timber',
    left - 0.029,
    right + 0.04,
    head - 0.4,
    head - 0.331,
    front - 0.045,
    front + 0.051,
    boards[2],
    true,
  );
  box(
    out,
    'timber',
    left - 0.032,
    right + 0.041,
    head - 0.021,
    frame.upper - 0.034,
    front - 0.112,
    front + 0.049,
    aged,
    true,
  );
  box(
    out,
    'timber',
    farEnd - 0.026,
    right + 0.044,
    head - 0.021,
    frame.beam + 0.075,
    back - 0.029,
    back + 0.169,
    aged,
    true,
  );
  for (const [u, rear, ahead] of [
    [right - 0.032, back + 0.06, front],
    [left + 0.159, back + 0.076, front],
    [farEnd + 0.026, back + 0.063, -0.452],
  ]) {
    box(
      out,
      'timber',
      u - 0.063,
      u + 0.067,
      head - 0.017,
      frame.upper - 0.039,
      rear,
      ahead,
      aged,
      true,
    );
  }
}

// Strokes for the photographed name plaque, read right to left.
const plaqueStrokes = [
  [
    [
      [0.23, 0.81],
      [0.79, 0.81],
    ],
    [
      [0.5, 0.93],
      [0.56, 0.85],
    ],
    [
      [0.19, 0.67],
      [0.81, 0.67],
    ],
    [
      [0.28, 0.67],
      [0.32, 0.23],
    ],
    [
      [0.72, 0.67],
      [0.68, 0.24],
    ],
    [
      [0.38, 0.54],
      [0.62, 0.54],
    ],
    [
      [0.38, 0.42],
      [0.61, 0.42],
    ],
    [
      [0.39, 0.3],
      [0.58, 0.3],
    ],
    [
      [0.17, 0.16],
      [0.37, 0.29],
    ],
    [
      [0.81, 0.16],
      [0.64, 0.31],
    ],
  ],
  [
    [
      [0.25, 0.84],
      [0.33, 0.75],
    ],
    [
      [0.69, 0.86],
      [0.59, 0.75],
    ],
    [
      [0.17, 0.7],
      [0.81, 0.7],
    ],
    [
      [0.26, 0.6],
      [0.73, 0.6],
    ],
    [
      [0.51, 0.69],
      [0.51, 0.48],
    ],
    [
      [0.16, 0.49],
      [0.82, 0.49],
    ],
    [
      [0.22, 0.35],
      [0.79, 0.35],
    ],
    [
      [0.39, 0.46],
      [0.36, 0.17],
      [0.26, 0.08],
    ],
    [
      [0.59, 0.47],
      [0.63, 0.25],
      [0.75, 0.12],
      [0.85, 0.19],
    ],
    [
      [0.73, 0.28],
      [0.46, 0.13],
    ],
  ],
  [
    [
      [0.25, 0.86],
      [0.75, 0.86],
      [0.75, 0.67],
      [0.25, 0.67],
    ],
    [
      [0.25, 0.86],
      [0.25, 0.46],
      [0.18, 0.12],
    ],
    [
      [0.31, 0.51],
      [0.78, 0.51],
    ],
    [
      [0.54, 0.62],
      [0.54, 0.36],
    ],
    [
      [0.37, 0.34],
      [0.75, 0.34],
      [0.75, 0.11],
      [0.37, 0.11],
      [0.37, 0.34],
    ],
  ],
];
function plaque(out, level) {
  const center = -2.244,
    y = 2.687,
    v = room.back + 0.197;
  box(
    out,
    'accent',
    center - 0.554,
    center + 0.554,
    y - 0.163,
    y + 0.183,
    v - 0.045,
    v,
    coals,
    true,
  );
  if (level === 0) return;
  const stroke = 0.012;
  for (const [i, glyph] of plaqueStrokes.entries()) {
    const origin = center - 0.467 + 0.317 * i;
    for (const path of glyph) {
      for (const [[ax, ay], [bx, by]] of path.slice(1).map((p, j) => [path[j], p])) {
        const a = [origin + ax * 0.292, y - 0.132 + ay * 0.289, v + 0.002];
        const b = [origin + bx * 0.292, y - 0.132 + by * 0.289, v + 0.002];
        const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const n = [((-(b[1] - a[1]) / d) * stroke) / 2, (((b[0] - a[0]) / d) * stroke) / 2, 0];
        face(
          out,
          'accent',
          [
            a.map((x, j) => x + n[j]),
            b.map((x, j) => x + n[j]),
            b.map((x, j) => x - n[j]),
            a.map((x, j) => x - n[j]),
          ],
          plaqueInk,
          [0, 0, 1],
        );
      }
    }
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
  plaque(out, level);
  canopy(out, level);
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['yard'] });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['yard'] });
export const buildStreet = outward((out) => build(out, 2), { ground: ['yard'] });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['yard'] });
export const buildMaster = buildCloseup;
