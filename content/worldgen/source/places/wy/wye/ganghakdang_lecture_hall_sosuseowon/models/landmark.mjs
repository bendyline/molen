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
  cap: { slot: 'trim', graph: 'plaster_lime', roughness: 0.97 },
  accent: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.97 },
  paper: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.98 },
};

const stone = ['a09782', 'a79e89', 'b1a995', '958975', 'beb8a5', 'a7a190'].map(rgb);
const tiles = ['586374', '657386', '5e6a7b', '606c7a', '697687', '646d7d'].map(rgb);
const caps = ['afada4', 'b1afa5', 'bbb7ab', 'aaa9a2', 'a2a39c'].map(rgb);
const wood = ['9b5447', '8d5144', '8b4f42', 'a35a4d', '914f44', 'ab6458', '774b40'].map(rgb);
const boards = ['835549', '825043', '8b5848', '79513f', '9b6050', '875b51'].map(rgb);
const red = rgb('995142'),
  oldRed = rgb('87473d'),
  boardRed = rgb('89594a');
const olive = rgb('52745d'),
  fadedOlive = rgb('637461'),
  darkOlive = rgb('4e6457');
const green = rgb('557965'),
  white = rgb('d8d6c5'),
  jade = rgb('648573');
const chalk = rgb('ccbf9b'),
  carbon = rgb('262824'),
  timberDark = rgb('5d4c3e');
const ochre = rgb('b99866'),
  clay = rgb('a3604b'),
  aged = rgb('715747');
const {
  axis,
  front,
  shape: { platform, frame, roof, stairs },
} = site;
const Y = frame.deck;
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

function lowerPlatform(out, level) {
  const { left: a, right: b, top: h, bottom: y, back: v, front: w } = platform;
  box(out, 'stone', a, b, y, h - 0.092, v, w, stone[0]);
  box(out, 'stone', a - 0.013, b + 0.016, h - 0.106, h, v - 0.016, w + 0.013, stone[4]);
  if (level > 0) {
    const n = level === 1 ? 8 : 15;
    for (let i = 0; i < n; i++) {
      const u = a + ((b - a) * i) / n,
        k = a + ((b - a) * (i + 1)) / n;
      for (const s of [-1, 1]) {
        const z = s > 0 ? w : v;
        for (const [j, l] of [-0.18, 0.081, 0.315].entries())
          face(
            out,
            'stone',
            [
              [u + 0.024, l, z + s * 0.003],
              [k - 0.026, l + 0.013, z + s * 0.003],
              [k - 0.019, l + 0.204, z + s * 0.003],
              [u + 0.017, l + 0.196, z + s * 0.003],
            ],
            stone[(i + j) % stone.length],
            [0, 0, s],
          );
      }
    }
  }
  for (const a of stairs) {
    const { toe, arrival, center, half, top, ground, axis } = a;
    const steps = level === 0 ? Math.min(3, a.steps) : a.steps;
    for (let i = 0; i < steps; i++) {
      const l = toe + ((arrival - toe) * i) / steps,
        h = toe + ((arrival - toe) * (i + 1)) / steps;
      const s0 = Math.min(l, h),
        s1 = Math.max(l, h),
        y = ground + ((top - ground) * (i + 1)) / steps;
      const tint = i % 2 ? stone[4] : stone[1],
        under = ground - 0.209;
      if (axis === 'v') box(out, 'stone', center - half, center + half, under, y, s0, s1, tint);
      else box(out, 'stone', s0, s1, under, y, center - half, center + half, tint);
    }
  }
  box(
    out,
    'timber',
    frame.left,
    frame.right,
    Y - 0.122,
    Y,
    frame.back,
    frame.front,
    timberDark,
    true,
  );
  const rim = 0.132;
  for (const s of [-1, 1]) {
    const v = s === 1 ? frame.front : frame.back;
    box(
      out,
      'timber',
      frame.left - 0.024,
      frame.right + 0.024,
      Y - 0.142,
      Y + 0.018,
      v - rim * 0.56,
      v + rim * 0.55,
      red,
      true,
    );
    const u = s === 1 ? frame.right : frame.left;
    box(
      out,
      'timber',
      u - rim * 0.54,
      u + rim * 0.56,
      Y - 0.142,
      Y + 0.018,
      frame.back,
      frame.front,
      red,
      true,
    );
  }
  if (level > 0) {
    const n = level === 1 ? 11 : 29;
    for (let i = 0; i < n; i++) {
      const x = frame.left + 0.164 + ((frame.right - frame.left - 0.31) * (i + 0.5)) / n;
      face(
        out,
        'timber',
        [
          [x, Y + 0.001, frame.back + 0.18],
          [x + 0.012, Y + 0.001, frame.back + 0.18],
          [x + 0.011, Y + 0.001, frame.front - 0.179],
          [x, Y + 0.001, frame.front - 0.179],
        ],
        i % 4 === 0 ? aged : rgb('463d34'),
        [0, 1, 0],
      );
    }
  }
}
function column(out, u, v, r, h, tint, level, shiftU = 0, shiftV = 0) {
  if (level === 0) {
    box(out, 'post', u - r, u + r, platform.top, h, v - r, v + r, tint, true);
    return;
  }
  const base = platform.top,
    top = h;
  const n = level === 0 ? 5 : level === 1 ? 7 : level === 2 ? 10 : 13;
  const Q = (angle, y, r, x = 0, z = 0) => [
    u + r * Math.cos(angle) + x,
    y,
    v + r * Math.sin(angle) + z,
  ];
  const origin = (a) => Q(a, base + 0.015, r * 1.33),
    foot = (a) => Q(a, Y - 0.093, r * 1.13);
  for (let i = 0; i < n; i++) {
    const t = (2 * Math.PI * i) / n,
      k = (2 * Math.PI * (i + 1)) / n,
      m = (t + k) / 2;
    const normal = [Math.cos(m), 0, Math.sin(m)];
    face(out, 'stone', [origin(t), origin(k), foot(k), foot(t)], stone[i % stone.length], normal);
    face(
      out,
      'post',
      [
        Q(t, Y - 0.11, r),
        Q(k, Y - 0.11, r),
        Q(k, top, r * 0.91, shiftU, shiftV),
        Q(t, top, r * 0.91, shiftU, shiftV),
      ],
      i % 5 === 1 ? wood[3] : tint,
      normal,
    );
  }
}
function frameTimber(out, level) {
  const { postXs, postVs } = frame;
  for (const [i, u] of postXs.entries()) {
    for (const v of [postVs[0], postVs.at(-1)]) {
      column(out, u, v, 0.127 + i * 0.003, 3.734, wood[i % wood.length], level);
      if (level > 0) {
        box(
          out,
          'timber',
          u - 0.194,
          u + 0.195,
          3.461,
          3.655,
          v - 0.178,
          v + 0.179,
          darkOlive,
          true,
        );
        box(out, 'timber', u - 0.154, u + 0.153, 3.637, 3.834, v - 0.238, v + 0.239, green, true);
        box(out, 'timber', u - 0.196, u + 0.197, 3.816, 3.907, v - 0.3, v + 0.301, ochre, true);
      }
    }
  }
  for (const [i, v] of postVs.slice(1, -1).entries())
    for (const u of [postXs[0], postXs.at(-1)])
      column(out, u, v, 0.123, 3.771, wood[(i + 3) % wood.length], level);
  for (const s of [-1, 1])
    for (const q of [-1, 1]) {
      const u = s * 5.742,
        v = q * 4.433;
      column(out, u, v, 0.067, 4.173, red, level, s * 0.239, q * 0.235);
    }
  for (const s of [-1, 1]) {
    const z = s === 1 ? 4.329 : -4.336,
      x = s === 1 ? 5.667 : -5.791;
    box(out, 'timber', -5.944, 5.835, 3.307, 3.493, z - 0.166, z + 0.166, oldRed, true);
    box(out, 'timber', -6.002, 5.916, 3.49, 3.721, z - 0.23, z + 0.23, olive, true);
    box(out, 'timber', -6.016, 5.935, 3.716, 3.894, z - 0.212, z + 0.215, darkOlive, true);
    box(out, 'timber', x - 0.164, x + 0.158, 3.313, 3.493, -4.505, 4.51, oldRed, true);
    box(out, 'timber', x - 0.202, x + 0.203, 3.493, 3.734, -4.56, 4.57, olive, true);
    if (level > 0) {
      const ridge = level === 1 ? 5 : 17;
      for (let i = 0; i < ridge; i++) {
        const u = -5.781 + (11.56 * (i + 0.5)) / ridge;
        const z2 = z + s * 0.244;
        const y = 3.597,
          r = 0.072;
        face(
          out,
          'accent',
          [
            [u - r, y, z2],
            [u, y - r, z2],
            [u + r, y, z2],
            [u, y + r, z2],
          ],
          i % 3 ? darkOlive : clay,
          [0, 0, s],
        );
        if (level > 1)
          for (let j = 0; j < 5; j++) {
            const a = (2 * Math.PI * j) / 5;
            face(
              out,
              'accent',
              [
                [u, y, z2 + s * 0.006],
                [
                  u + r * 0.68 * Math.cos(a - 0.29),
                  y + r * 0.68 * Math.sin(a - 0.29),
                  z2 + s * 0.006,
                ],
                [u + r * 0.83 * Math.cos(a), y + r * 0.83 * Math.sin(a), z2 + s * 0.006],
                [
                  u + r * 0.68 * Math.cos(a + 0.29),
                  y + r * 0.68 * Math.sin(a + 0.29),
                  z2 + s * 0.006,
                ],
              ],
              chalk,
              [0, 0, s],
            );
          }
      }
    }
  }
  box(out, 'timber', -5.785, 5.777, 3.847, 3.985, -4.467, 4.461, aged, true);
  if (level > 0) {
    const n = level === 1 ? 9 : 19;
    for (let i = 0; i < n; i++) {
      const x = -5.656 + (11.229 * (i + 0.5)) / n;
      box(
        out,
        'timber',
        x - 0.049,
        x + 0.048,
        3.782,
        3.874,
        -4.451,
        4.445,
        i % 3 ? fadedOlive : olive,
        true,
      );
    }
    for (const x of [-4.81, -1.856, 1.129, 4.009])
      box(out, 'timber', x - 0.114, x + 0.115, 3.573, 3.806, -4.463, 4.47, aged, true);
  }
}
function paintedEaves(out, level) {
  if (level === 0) return;
  for (const side of [-1, 1]) {
    const span = (a, b) => (side < 0 ? [-b, -a] : [a, b]);
    const [lo, hi] = span(4.821, 5.011),
      edge = side * 5.012;
    box(out, 'timber', -6.133, 6.129, 3.909, 4.034, lo, hi, darkOlive, true);
    const n = level === 1 ? 9 : level === 2 ? 24 : 32;
    for (let i = 0; i < n; i++) {
      const u = -5.996 + (11.992 * (i + 0.5)) / n;
      const y = 3.966,
        r = 0.042;
      face(
        out,
        'accent',
        [
          [u - r, y, edge],
          [u, y - r, edge],
          [u + r, y, edge],
          [u, y + r, edge],
        ],
        i % 3 ? chalk : clay,
        [0, 0, side],
      );
      if (level === 1) continue;
      const end = side * 5.861,
        start = side * 4.928;
      const top = 4.246 + 0.099 * Math.pow(Math.abs(u) / 6, 4);
      const a = [u - 0.052, 3.942, start],
        b = [u + 0.052, 3.942, start],
        c = [u + 0.047, top, end],
        d = [u - 0.046, top, end];
      face(out, 'timber', [a, b, c, d], i % 4 ? olive : aged, [0, -1, 0]);
      face(
        out,
        'timber',
        [a, d, [d[0], d[1] + 0.071, d[2]], [a[0], a[1] + 0.071, a[2]]],
        darkOlive,
        [-1, 0, 0],
      );
      face(
        out,
        'timber',
        [b, c, [c[0], c[1] + 0.071, c[2]], [b[0], b[1] + 0.071, b[2]]],
        green,
        [1, 0, 0],
      );
      face(
        out,
        'accent',
        [d, c, [c[0], c[1] + 0.071, c[2]], [d[0], d[1] + 0.071, d[2]]],
        i % 3 ? aged : chalk,
        [0, 0, side],
      );
      const p = side * 5.862;
      face(
        out,
        'accent',
        [
          [u - 0.026, top + 0.037, p],
          [u, top + 0.017, p],
          [u + 0.026, top + 0.037, p],
          [u, top + 0.06, p],
        ],
        i % 4 ? jade : ochre,
        [0, 0, side],
      );
    }
  }
}

function foldedPaper(out, level, hinge, v, direction, side, turned = false) {
  const y = Y + 0.045,
    h = 3.267,
    width = 0.552;
  const theta = 1.166;
  const Q = (x, y, k) =>
    turned
      ? [
          v + side * (x * Math.sin(theta) + k * direction * Math.cos(theta)),
          y,
          hinge + direction * x * Math.cos(theta) - k * Math.sin(theta),
        ]
      : [
          hinge + direction * x * Math.cos(theta) - k * Math.sin(theta),
          y,
          v + side * (x * Math.sin(theta) + k * direction * Math.cos(theta)),
        ];
  const reflected = (turned ? -side : side) < 0;
  const G = { P: (x, y, k) => P(...Q(x, y, reflected ? -k : k)) };
  const add = (slot, a, b, l, m, s, t, c) =>
    fbox(out, slot, G, a, b, l, m, reflected ? -t : s, reflected ? -s : t, c, { bottom: true });
  if (level <= 1) {
    add('paper', 0, width, y + (level === 1 ? 0.55 : 0), h, -0.029, 0.027, white);
    if (level === 1) add('plank', 0, width, y, y + 0.55, -0.031, 0.029, olive);
    return;
  }
  add('paper', 0.028, width - 0.03, y + 0.56, h - 0.034, -0.028, 0.025, white);
  add('plank', 0, width, y, y + 0.573, -0.033, 0.033, olive);
  for (const x of [0, width - 0.032]) add('timber', x, x + 0.032, y, h, -0.034, 0.033, green);
  if (level > 1) {
    for (const k of [0.693, 1.04, 1.386, 1.731, 1.949])
      add('timber', 0.042, width - 0.042, y + k, y + k + 0.013, -0.031, 0.031, jade);
    for (const x of [0.134, 0.269, 0.397])
      add('timber', x - 0.006, x + 0.006, y + 0.573, h - 0.044, -0.031, 0.031, fadedOlive);
  }
}
function roomsAndHall(out, level) {
  const { left, right, back, front, chamberEdge, postXs, postVs } = frame;
  for (const s of [-1, 1]) {
    const v = s === 1 ? postVs.at(-1) : postVs[0];
    box(
      out,
      'plank',
      chamberEdge + 0.086,
      right - 0.087,
      Y + 0.029,
      3.282,
      v - 0.091,
      v + 0.087,
      boardRed,
      true,
    );
    const a = 3.33,
      b = 5.137,
      y = 1.342,
      c = 2.58;
    const lo = Math.min(v + s * 0.084, v + s * 0.109),
      hi = Math.max(v + s * 0.084, v + s * 0.109);
    box(out, 'plank', a, b, y, c, lo, hi, darkOlive, true);
    const n = level === 0 ? 2 : level === 1 ? 6 : 13;
    for (let i = 0; i < n; i++) {
      const u = a + ((b - a) * (i + 0.5)) / n;
      box(
        out,
        'timber',
        u - 0.022,
        u + 0.022,
        y + 0.023,
        c - 0.041,
        lo - 0.007,
        hi + 0.007,
        jade,
        true,
      );
    }
    for (const h of [y + 0.037, y + 0.411, y + 0.838, c - 0.047])
      box(
        out,
        'timber',
        a - 0.016,
        b + 0.019,
        h - 0.027,
        h + 0.027,
        lo - 0.01,
        hi + 0.011,
        olive,
        true,
      );
    for (const [i, l] of postXs.slice(0, 3).entries()) {
      const r = postXs[i + 1];
      foldedPaper(out, level, l + 0.214, v - s * 0.017, -1, s);
      if (level > 0) foldedPaper(out, level, r - 0.217, v - s * 0.023, 1, s);
    }
  }
  box(
    out,
    'plank',
    right - 0.229,
    right - 0.103,
    Y + 0.022,
    3.294,
    back + 0.126,
    front - 0.127,
    boards[0],
    true,
  );
  for (const [i, l] of postVs.slice(0, -1).entries()) {
    const r = postVs[i + 1];
    if (level > 0 || i === 1) foldedPaper(out, level, l + 0.241, left + 0.158, -1, -1, true);
    if (level > 0) foldedPaper(out, level, r - 0.233, left + 0.155, 1, -1, true);
  }
  const u = chamberEdge - 0.017;
  box(out, 'plank', u - 0.051, u + 0.071, Y, 3.348, back + 0.184, front - 0.182, boardRed, true);
  for (const [a, b] of [
    [-3.819, -2.398],
    [-1.83, 0.921],
    [1.489, 3.723],
  ]) {
    box(out, 'paper', u - 0.063, u - 0.046, Y + 0.059, 2.594, a, b, white, true);
    if (level > 0)
      for (const s of [a, (a + b) / 2, b])
        box(
          out,
          'timber',
          u - 0.082,
          u - 0.064,
          Y + 0.041,
          2.604,
          s - 0.027,
          s + 0.026,
          darkOlive,
          true,
        );
  }
  const h = 3.036;
  box(out, 'timber', u - 0.147, u - 0.065, h - 0.217, h + 0.209, -0.874, 0.891, carbon, true);
  if (level > 1) {
    const ink = rgb('dfd5b5');
    const glyphs = [
      [
        [0, 0, 7, 0],
        [0, 0, 0, 8],
        [0, 4, 7, 4],
        [7, 0, 7, 8],
        [1, 8, 6, 8],
        [3, 1, 3, 7],
        [5, 1, 5, 7],
      ],
      [
        [0, 1, 8, 1],
        [1, 3, 6, 3],
        [1, 5, 7, 5],
        [1, 7, 7, 7],
        [4, 0, 4, 8],
        [2, 8, 6, 9],
      ],
      [
        [0, 1, 3, 4],
        [2, 0, 2, 9],
        [4, 2, 8, 2],
        [4, 5, 8, 3],
        [5, 6, 8, 5],
        [5, 8, 8, 7],
      ],
      [
        [1, 0, 0, 3],
        [0, 3, 3, 3],
        [3, 1, 0, 5],
        [0, 5, 3, 5],
        [1, 6, 1, 9],
        [4, 1, 8, 1],
        [8, 1, 7, 4],
        [4, 5, 8, 5],
        [4, 5, 4, 9],
        [4, 9, 8, 9],
        [8, 5, 8, 9],
      ],
    ];
    for (const [i, g] of glyphs.entries())
      for (const [a, b, c, d] of g) {
        const z = (i - 1.5) * 0.365 + 0.031 * (a - 4),
          t = (i - 1.5) * 0.365 + 0.031 * (c - 4);
        const y = h + 0.029 * (4.5 - b),
          e = h + 0.029 * (4.5 - d),
          x = u - 0.1485;
        const len = Math.hypot(t - z, e - y),
          w = (0.009 * (e - y)) / len,
          p = (0.009 * (t - z)) / len;
        face(
          out,
          'accent',
          [
            [x, y - p, z + w],
            [x, e - p, t + w],
            [x, e + p, t - w],
            [x, y + p, z - w],
          ],
          ink,
          [-1, 0, 0],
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
  const n = level === 0 ? 0 : level === 1 ? 14 : level === 2 ? 43 : 54;
  const longRows = n ? ribRows(n) : uu.map((u) => [u, 0]);
  const shortRows =
    level > 1
      ? ribRows(level === 2 ? 21 : 28)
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
        [a, b, [w[0] * 5.764, 3.854, s * 4.438], [u[0] * 5.764, 3.854, s * 4.438]],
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
          [s * 5.764, 3.854, q * 4.438],
          [s * 5.764, 3.854, u * 4.438],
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
      if (level > 1) {
        const fascia = z + s * 0.009;
        if (i % 2 === 0) {
          const h = y - 0.292,
            m = 0.044;
          face(
            out,
            'accent',
            [
              [x - m, h, fascia],
              [x, h - m, fascia],
              [x + m, h, fascia],
              [x, h + m, fascia],
            ],
            i % 4 ? ochre : chalk,
            [0, 0, s],
          );
        }
      }
      if (i % 2 === 0) {
        const h = -0.164,
          v = -0.086;
        for (let k = 0; k < nSides; k++) {
          const a = (2 * Math.PI * k) / nSides,
            b = (2 * Math.PI * (k + 1)) / nSides;
          face(
            out,
            'timber',
            [[x, y + h, z + s * v], Q(a, 0.076, h, v), Q(b, 0.076, h, v)],
            i % 4 === 0 ? chalk : green,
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
              i % 4 === 0 ? olive : darkOlive,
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
          i % 4 === 0 ? chalk : green,
          [s, 0, 0],
        );
      }
    }
  }
}

function build(out, level) {
  lowerPlatform(out, level);
  frameTimber(out, level);
  paintedEaves(out, level);
  roomsAndHall(out, level);
  canopy(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
