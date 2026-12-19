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
  shape: { roof, pad, deck, frame, room, step, gradePatch },
} = site;
const stones = ['8d887e', '88827a', 'a49d91', '999386', '8d8276'].map(rgb);
const tiles = ['454b55', '4c5360', '4c525a', '4a535f', '565f6b'].map(rgb);
const caps = ['a8a8a1', 'b6b6ae', '979893', 'adada5'].map(rgb);
const wood = ['9b4f48', 'a0554a', '965049', '9a594e', '98534a'].map(rgb);
const boards = ['4a6f58', '4e7562', '587769', '456853', '55766a'].map(rgb);
const doorTones = ['5a8f7b', '5c8d79', '629580', '588975', '629282', '5b8f7c'].map(rgb);
const doorFrames = rgb('4e7c68');
const russet = rgb('9e4c43');
const iron = rgb('353635');
const greenDeep = rgb('376651');
const jade = rgb('528874');
const navy = rgb('39566a');
const rust = rgb('b0644c');
const redOchre = rgb('9a5547');
const aged = rgb('584837');
const darkWood = rgb('553e32');
const ochre = rgb('b28d5c');
const sillStone = rgb('bf9a76');
const plaster = rgb('b5a99c');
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

const sand = ['a5a180', 'a39f7d', 'a8a784', 'a5a482'].map(rgb);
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
  const n = level === 0 ? 0 : level === 1 ? 14 : level === 2 ? 43 : 49;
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
          [w[0] * 3.993, frame.upper + 0.007, s * 1.481],
          [u[0] * 3.993, frame.upper + 0.007, s * 1.481],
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
          [s * 3.993, frame.upper + 0.007, q * 1.481],
          [s * 3.993, frame.upper + 0.007, u * 1.481],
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

function granitePlatform(out, level) {
  const { half, back, front, bottom, top } = pad;
  box(out, 'tread', -half, half, bottom, top - 0.103, back, front, stones[1]);
  box(
    out,
    'tread',
    -half - 0.021,
    half + 0.022,
    top - 0.103,
    top,
    back - 0.018,
    front + 0.025,
    stones[2],
  );
  box(out, 'cap', -deck.half, deck.half, top - 0.002, deck.top, deck.back, deck.front, sillStone);
  box(
    out,
    'tread',
    step.center - step.half,
    step.center + step.half,
    step.base,
    step.top,
    step.back,
    step.front,
    stones[4],
  );
  if (level === 0) return;
  const count = level === 1 ? 10 : 16;
  for (const z of [back - 0.003, front + 0.003]) {
    for (let i = 0; i < count; i++) {
      const a = -half + (2 * half * i) / count + 0.018,
        b = -half + (2 * half * (i + 1)) / count - 0.018;
      const h = top - 0.113 - 0.017 * (i % 3);
      face(
        out,
        'tread',
        [
          [a, bottom + 0.012, z],
          [b, bottom + 0.026, z],
          [b, h, z],
          [a, h + 0.008, z],
        ],
        stones[(i + 2 * (z > 0)) % stones.length],
        [0, 0, Math.sign(z)],
      );
    }
  }
  for (const x of frame.x)
    for (const v of [frame.front, frame.back]) {
      box(
        out,
        'tread',
        x - 0.231,
        x + 0.226,
        deck.top - 0.017,
        deck.top + 0.114,
        v - 0.207,
        v + 0.214,
        stones[3],
      );
    }
  for (let i = 0; i < 5; i++) {
    const a = step.center - step.half + ((i + 0.05) * 2 * step.half) / 5;
    face(
      out,
      'tread',
      [
        [a, step.base, step.front + 0.003],
        [a + 0.141, step.base, step.front + 0.003],
        [a + 0.161, step.top - 0.031, step.front + 0.003],
        [a + 0.022, step.top - 0.026, step.front + 0.003],
      ],
      stones[i % stones.length],
      [0, 0, 1],
    );
  }
}

function paintedDoors(out, level) {
  const { left, right, front, back, head, doorBottom, doorHead, pairs } = room;
  const panel = (a, b, y, h) => box(out, 'post', a, b, y, h, front - 0.123, front, russet, true);
  panel(left, pairs[0][0], deck.top, head);
  for (const [i, [a, b]] of pairs.entries()) {
    if (i + 1 < pairs.length) panel(b, pairs[i + 1][0], deck.top, head);
    panel(a, b, doorHead, head);
    panel(a, b, deck.top, doorBottom);
    const mid = (a + b) / 2;
    box(out, 'plank', a, b, doorBottom, doorHead, front - 0.062, front - 0.041, doorFrames, true);
    for (const [j, [l, r]] of [
      [a + 0.019, mid - 0.016],
      [mid + 0.016, b - 0.019],
    ].entries()) {
      const z = front + 0.011 + j * 0.002;
      box(
        out,
        'plank',
        l,
        r,
        doorBottom + 0.012,
        doorHead - 0.018,
        z - 0.055,
        z,
        doorTones[(i + j) % doorTones.length],
        true,
      );
      if (level > 0) {
        const bounds = [
          [l, l + 0.073],
          [r - 0.073, r],
        ];
        for (const [lo, hi] of bounds)
          box(
            out,
            'plank',
            lo,
            hi,
            doorBottom + 0.028,
            doorHead - 0.027,
            z - 0.002,
            z + 0.027,
            doorFrames,
          );
        for (const h of [doorBottom + 0.043, 1.24, 2.027, doorHead - 0.066])
          box(
            out,
            'plank',
            l + 0.047,
            r - 0.047,
            h - 0.026,
            h + 0.028,
            z - 0.004,
            z + 0.021,
            doorFrames,
          );
        if (level > 1) {
          for (let k = 1; k < 6; k++) {
            const x = l + ((r - l) * k) / 6;
            face(
              out,
              'plank',
              [
                [x, doorBottom + 0.076, z + 0.004],
                [x + 0.014, doorBottom + 0.076, z + 0.004],
                [x + 0.014, doorHead - 0.092, z + 0.004],
                [x, doorHead - 0.092, z + 0.004],
              ],
              doorTones[k % doorTones.length],
              [0, 0, 1],
            );
          }
          for (const h of [doorBottom + 0.167, 1.228, 2.021, doorHead - 0.241]) {
            for (const u of [l + 0.063, r - 0.069]) {
              box(
                out,
                'accent',
                u - 0.04,
                u + 0.041,
                h - 0.026,
                h + 0.026,
                z + 0.024,
                z + 0.036,
                iron,
                true,
              );
            }
          }
          const handle = j === 0 ? r - 0.095 : l + 0.084;
          box(
            out,
            'accent',
            handle - 0.043,
            handle + 0.043,
            1.626,
            1.776,
            z + 0.022,
            z + 0.042,
            iron,
          );
        }
      }
    }
  }
  panel(pairs.at(-1)[1], right, deck.top, head);
  for (const u of [-3.309, -1.431, 1.468, 3.388]) {
    for (const h of level === 0 ? [1.552] : [0.826, 1.552, 2.278]) {
      box(out, 'accent', u - 0.078, u + 0.077, h, h + 0.465, front + 0.014, front + 0.023, navy);
      box(
        out,
        'accent',
        u - 0.051,
        u + 0.048,
        h + 0.033,
        h + 0.437,
        front + 0.021,
        front + 0.031,
        jade,
      );
    }
  }
  box(out, 'cap', left, right, deck.top, head, back, back + 0.13, plaster, true);
  for (const u of [left, right]) {
    box(
      out,
      'cap',
      u - 0.073,
      u + 0.074,
      deck.top,
      head,
      back + 0.052,
      front - 0.044,
      plaster,
      true,
    );
    box(
      out,
      'timber',
      u - 0.08,
      u + 0.082,
      head - 0.014,
      frame.upper + 0.012,
      back + 0.05,
      front - 0.017,
      greenDeep,
      true,
    );
    if (level > 1)
      box(
        out,
        'accent',
        u - 0.084,
        u + 0.085,
        head + 0.137,
        head + 0.168,
        back + 0.071,
        front - 0.034,
        jade,
        true,
      );
    for (const v of [back + 0.083, -0.439, front - 0.103])
      box(out, 'post', u - 0.097, u + 0.097, deck.top, head, v - 0.063, v + 0.065, russet, true);
    box(
      out,
      'timber',
      u - 0.097,
      u + 0.097,
      deck.top + 0.033,
      deck.top + 0.157,
      back + 0.045,
      front - 0.012,
      aged,
      true,
    );
  }
}

function roundedColumn(out, x, z, level) {
  const segments = [5, 9, 13, 16][level];
  const h = deck.top + 0.111,
    top = frame.beam + 0.077;
  const at = (a, r, y) => [x + Math.cos(a) * r, y, z + Math.sin(a) * r];
  for (let i = 0; i < segments; i++) {
    const a = (i * 2 * Math.PI) / segments,
      b = ((i + 1) * 2 * Math.PI) / segments,
      mid = (a + b) / 2;
    const dir = [Math.cos(mid), 0, Math.sin(mid)];
    face(
      out,
      'post',
      [at(a, 0.206, h), at(b, 0.206, h), at(b, 0.169, top), at(a, 0.169, top)],
      wood[i % wood.length],
      dir,
    );
    if (level > 0) {
      for (const [dy, high, color] of [
        [0.58, 0.48, navy],
        [0.679, 0.583, jade],
        [0.731, 0.687, ochre],
      ]) {
        const bottom = top - dy,
          topY = top - high;
        face(
          out,
          'accent',
          [at(a, 0.1805, bottom), at(b, 0.1805, bottom), at(b, 0.1835, topY), at(a, 0.1835, topY)],
          color,
          dir,
        );
      }
    }
  }
}

function eaveFlower(out, u, y, z, r) {
  const C = [u, y, z];
  for (let j = 0; j < 10; j++) {
    const a = (j * Math.PI) / 5,
      b = ((j + 1) * Math.PI) / 5;
    const t = j % 2 === 0 ? r : r * 0.68,
      s = j % 2 === 0 ? r * 0.68 : r;
    face(
      out,
      'accent',
      [
        C,
        [u + t * Math.cos(a), y + t * Math.sin(a), z],
        [u + s * Math.cos(b), y + s * Math.sin(b), z],
      ],
      j % 2 === 0 ? ochre : rust,
      [0, 0, 1],
    );
  }
  box(
    out,
    'accent',
    u - r * 0.24,
    u + r * 0.24,
    y - r * 0.24,
    y + r * 0.24,
    z + 0.001,
    z + 0.008,
    jade,
  );
}

function paintedFrame(out, level) {
  const f = frame.front,
    b = frame.back,
    h = frame.beam,
    u = frame.upper;
  for (const [i, x] of frame.x.entries()) {
    for (const z of [f, b]) {
      roundedColumn(out, x, z, level);
      box(
        out,
        'timber',
        x - 0.222,
        x + 0.226,
        h - 0.044,
        u - 0.008,
        z - 0.185,
        z + 0.187,
        greenDeep,
        true,
      );
      if (level > 0) {
        for (const [dy, w, depth, tint] of [
          [0.0, 0.235, 0.23, jade],
          [0.103, 0.306, 0.258, redOchre],
          [0.197, 0.391, 0.287, greenDeep],
        ]) {
          box(
            out,
            'timber',
            x - w,
            x + w,
            h + dy - 0.21,
            h + dy - 0.105,
            z - depth,
            z + depth,
            tint,
            true,
          );
        }
        const q = z + 0.279;
        face(
          out,
          'accent',
          [
            [x - 0.351, h + 0.027, q],
            [x - 0.117, h - 0.104, q],
            [x + 0.108, h - 0.104, q],
            [x + 0.353, h + 0.027, q],
          ],
          navy,
          [0, 0, 1],
        );
        face(
          out,
          'accent',
          [
            [x - 0.249, h + 0.021, q + 0.011],
            [x - 0.087, h - 0.052, q + 0.011],
            [x + 0.089, h - 0.052, q + 0.011],
            [x + 0.259, h + 0.021, q + 0.011],
          ],
          ochre,
          [0, 0, 1],
        );
        if (z === f && level > 1) eaveFlower(out, x, h - 0.013, q + 0.027, 0.048);
      }
    }
    if (i > 0 && i < frame.x.length - 1)
      box(
        out,
        'timber',
        x - 0.12,
        x + 0.13,
        u - 0.057,
        u + 0.014,
        b - 0.098,
        f + 0.093,
        aged,
        true,
      );
  }
  for (const z of [f, b]) {
    box(out, 'timber', -3.947, 3.961, h - 0.1, u, z - 0.162, z + 0.181, russet, true);
    box(out, 'timber', -4.035, 4.038, u - 0.101, u + 0.053, z - 0.187, z + 0.228, greenDeep, true);
    if (level > 0) {
      const plane = z + 0.23;
      box(out, 'accent', -3.935, 3.941, u - 0.127, u - 0.09, plane - 0.015, plane + 0.008, jade);
      box(out, 'accent', -3.934, 3.94, u - 0.197, u - 0.169, plane - 0.012, plane + 0.01, ochre);
      if (z === f) {
        const count = level === 1 ? 12 : 31;
        for (let i = 0; i < count; i++) {
          const x = -3.83 + (7.66 * i) / (count - 1);
          eaveFlower(out, x, u - 0.039, plane + 0.011, level === 1 ? 0.038 : 0.048);
        }
      }
    }
  }
  box(out, 'timber', -3.941, 3.944, u - 0.082, u - 0.015, b - 0.168, f + 0.078, darkWood, true);
  const topPlane = f + 0.186;
  for (const [i, left] of frame.x.slice(0, -1).entries()) {
    const right = frame.x[i + 1];
    box(
      out,
      'accent',
      left + 0.256,
      right - 0.257,
      h - 0.323,
      h - 0.141,
      topPlane - 0.017,
      topPlane + 0.006,
      greenDeep,
    );
    if (level > 0) {
      box(
        out,
        'accent',
        left + 0.421,
        right - 0.419,
        h - 0.283,
        h - 0.175,
        topPlane + 0.005,
        topPlane + 0.016,
        i % 2 === 0 ? rust : navy,
      );
      for (const at of [left + 0.31, right - 0.309])
        eaveFlower(out, at, h - 0.234, topPlane + 0.018, 0.052);
    }
  }
}

function build(out, level) {
  terrace(out, level);
  granitePlatform(out, level);
  paintedDoors(out, level);
  paintedFrame(out, level);
  canopy(out, level);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['yard'], grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['yard'], grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['yard'], grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['yard'], grade: -2 });
export const buildMaster = buildCloseup;
