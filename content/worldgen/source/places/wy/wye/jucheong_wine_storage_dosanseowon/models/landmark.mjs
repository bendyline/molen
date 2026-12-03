import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  post: { slot: 'trim', graph: 'wood_vertical', roughness: 0.97 },
  board: { slot: 'door', graph: 'wood_vertical', roughness: 0.98 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.97 },
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.98 },
  tread: { slot: 'trim', graph: 'stone_granite', roughness: 0.98 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.96 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.95 },
};
const tile = ['536477', '626f80', '667585', '6a7a89', '5a6d80', '73808f'].map(rgb);
const stone = ['989489', 'a4a092', 'b0aa9e', 'b6b1a4', 'a9a495'].map(rgb);
const cedar = ['896755', '7d584a', '947360', '794e42', '906754', '705648'].map(rgb);
const floorWood = rgb('735b47'),
  darkWood = rgb('624637');
const buff = rgb('d5c6ae'),
  shadow = rgb('4f4036'),
  softOlive = rgb('767467');
const plank = ['83816d', '8b8871', '7c816b', '8f8b75', '858872', '797f6a'].map(rgb);
const fadedRed = rgb('a26853'),
  gold = rgb('af8568');
const paleTile = rgb('a6aeb7'),
  charcoal = rgb('424544');
const {
  axis,
  front,
  shape: { pad, deck, room, roof, gate },
} = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const F = { P },
  D = deck.top;
const box = (out, slot, a, b, y, h, v, w, c, bottom = false) =>
  fbox(out, slot, F, a, b, y, h, v, w, c, { bottom });
function face(out, slot, coords, c, dr) {
  const [a, b, r, d] = coords.map((p) => P(...p));
  const s = b.map((v, i) => v - a[i]),
    t = r.map((v, i) => v - a[i]),
    n = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]],
    m = P(...dr);
  const invert = n.reduce((a, b, i) => a + b * m[i], 0) < 0;
  if (d) quad4(out, slot, a, ...(invert ? [d, r, b] : [b, r, d]), c);
  else tri(out, slot, a, ...(invert ? [r, b] : [b, r]), c);
}

function terrace(out, level) {
  box(out, 'stone', -pad.half, pad.half, pad.bottom, pad.top, pad.back, pad.front, stone[0]);
  box(
    out,
    'tread',
    -pad.half - 0.012,
    pad.half + 0.014,
    pad.top - 0.072,
    pad.top + 0.006,
    pad.back - 0.009,
    pad.front + 0.012,
    stone[2],
  );
  box(
    out,
    'lime',
    room.left,
    room.right,
    pad.top + 0.004,
    D - 0.064,
    room.back,
    room.front + 0.029,
    buff,
    true,
  );
  box(
    out,
    'tread',
    room.left + 0.097,
    room.right - 0.089,
    pad.top + 0.006,
    pad.top + 0.061,
    room.front + 0.024,
    room.front + 0.205,
    stone[1],
  );
  if (level > 0)
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 13; i++) {
        const x = -pad.half + 0.031 + i * 0.39,
          v = 1.054 + j * 0.153;
        face(
          out,
          'tread',
          [
            [x, pad.top + 0.01, v],
            [x + 0.374, pad.top + 0.01, v],
            [x + 0.374, pad.top + 0.01, v + 0.141],
            [x, pad.top + 0.01, v + 0.141],
          ],
          stone[(i + j) % stone.length],
          [0, 1, 0],
        );
      }
}
function woodenWall(out, level, a, b, v, y, h, tint, s = 1) {
  box(out, 'board', a, b, y, h, v - 0.038, v + 0.039, tint, true);
  if (level === 0) return;
  const d = v + s * 0.044,
    count = Math.ceil((b - a) / (level === 1 ? 0.239 : 0.126));
  for (let i = 0; i < count; i++) {
    const x = a + ((b - a) * i) / count,
      w = a + ((b - a) * (i + 1)) / count;
    face(
      out,
      'board',
      [
        [x + 0.004, y + 0.009, d],
        [w - 0.005, y + 0.008, d],
        [w - 0.005, h - 0.013, d],
        [x + 0.004, h - 0.012, d],
      ],
      plank[i % plank.length],
      [0, 0, s],
    );
  }
}
function walls(out, level) {
  const { left, right, front, back, wallHeight } = room;
  box(out, 'timber', left, right, D - 0.084, D, back, front, floorWood, true);
  box(
    out,
    'timber',
    deck.left,
    deck.right,
    D - deck.thickness,
    D,
    deck.back,
    deck.front,
    cedar[0],
    true,
  );
  box(
    out,
    'timber',
    deck.left + 0.046,
    deck.right - 0.032,
    D - 0.112,
    D - 0.042,
    deck.front - 0.034,
    deck.front + 0.024,
    darkWood,
    true,
  );
  for (const u of [deck.left + 0.117, 0.986, deck.right - 0.118])
    box(
      out,
      'post',
      u - 0.053,
      u + 0.055,
      pad.top + 0.009,
      D - 0.078,
      deck.front - 0.25,
      deck.front - 0.091,
      cedar[2],
      true,
    );
  woodenWall(out, level, left, deck.right, back, D - 0.054, D + 1.829, plank[1], 1);
  box(
    out,
    'board',
    deck.right - 0.038,
    deck.right + 0.051,
    D - 0.035,
    D + 1.818,
    back,
    -0.21,
    plank[2],
    true,
  );
  box(out, 'board', left - 0.056, left + 0.055, D - 0.035, D + 1.798, back, front, plank[1], true);
  box(
    out,
    'board',
    right - 0.043,
    right + 0.048,
    D - 0.015,
    D + 1.744,
    back,
    front,
    plank[3],
    true,
  );
  woodenWall(out, level, left, gate.left, front, D + 0.028, D + wallHeight, plank[2]);
  woodenWall(out, level, gate.right, right, front, D + 0.028, D + wallHeight, plank[1]);
  box(
    out,
    'board',
    gate.left,
    gate.right,
    D + gate.height,
    D + wallHeight,
    front - 0.043,
    front + 0.046,
    plank[4],
    true,
  );
  box(
    out,
    'timber',
    gate.left + 0.005,
    gate.right - 0.005,
    D - 0.014,
    D + 0.043,
    front - 0.094,
    front + 0.078,
    darkWood,
    true,
  );
  box(out, 'timber', left, deck.right, D + 1.688, D + 1.763, back, front, shadow, true);
  for (const [i, u] of [left, right, deck.right].entries()) {
    box(
      out,
      'tread',
      u - 0.136,
      u + 0.138,
      pad.top + 0.007,
      pad.top + 0.078,
      front - 0.193,
      front + 0.152,
      stone[2],
    );
    box(
      out,
      'post',
      u - 0.084,
      u + 0.086,
      pad.top + 0.066,
      D + 1.922,
      front - 0.113,
      front + 0.111,
      cedar[i + 1],
      true,
    );
    if (level > 0)
      box(
        out,
        'timber',
        u - 0.145,
        u + 0.144,
        D + 1.727,
        D + 1.918,
        front - 0.163,
        front + 0.157,
        softOlive,
        true,
      );
  }
  box(
    out,
    'timber',
    left - 0.062,
    deck.right + 0.066,
    D + 1.771,
    D + 1.955,
    front - 0.128,
    front + 0.161,
    softOlive,
    true,
  );
  for (const u of [gate.left, gate.right])
    box(
      out,
      'post',
      u - 0.024,
      u + 0.028,
      D + 0.042,
      D + 1.584,
      front - 0.042,
      front + 0.081,
      darkWood,
      true,
    );
  box(
    out,
    'timber',
    gate.left - 0.022,
    gate.right + 0.028,
    D + 1.54,
    D + 1.601,
    front - 0.047,
    front + 0.081,
    fadedRed,
    true,
  );
  box(
    out,
    'board',
    gate.left - 0.061,
    gate.left - 0.021,
    D + 0.064,
    D + 1.528,
    front + 0.04,
    front + 0.454,
    plank[2],
    true,
  );
  box(
    out,
    'board',
    gate.right + 0.021,
    gate.right + 0.064,
    D + 0.064,
    D + 1.528,
    front + 0.04,
    front + 0.417,
    cedar[4],
    true,
  );
  if (level > 0) {
    for (const u of [gate.left - 0.041, gate.right + 0.044]) {
      for (const y of [0.308, 0.818, 1.226])
        box(
          out,
          'paint',
          u - 0.019,
          u + 0.022,
          D + y,
          D + y + 0.039,
          front + 0.446,
          front + 0.47,
          charcoal,
          true,
        );
    }
    for (let i = 0; i < 13; i++) {
      const x = deck.left + 0.018 + i * 0.172;
      face(
        out,
        'timber',
        [
          [x, D + 0.004, deck.back + 0.019],
          [x + 0.013, D + 0.004, deck.back + 0.019],
          [x + 0.012, D + 0.004, deck.front - 0.008],
          [x, D + 0.004, deck.front - 0.008],
        ],
        cedar[(i + 1) % cedar.length],
        [0, 1, 0],
      );
    }
    for (const u of [left + 0.026, right - 0.024, deck.right - 0.026])
      box(
        out,
        'timber',
        u - 0.036,
        u + 0.034,
        D + 1.434,
        D + 1.529,
        back - 0.052,
        back + 0.086,
        cedar[3],
        true,
      );
  }
}

function roofGeometry(out, level) {
  const { length, depth, eaves, ridge, endLift } = roof;
  const T = (u, t, s, h = 0) => [
    u * (length - 0.016 * t),
    D +
      eaves +
      (ridge - eaves) * t * (0.428 + 0.572 * t) +
      endLift * Math.pow(Math.abs(u), 4) * (1 - 0.5 * t) +
      h,
    s * depth * (1 - t),
  ];
  const us =
    level === 0 ? [-1, -0.62, 0, 0.62, 1] : [-1, -0.85, -0.613, -0.329, 0, 0.329, 0.613, 0.85, 1];
  const ts = level === 0 ? [0, 0.49, 1] : [0, 0.13, 0.28, 0.49, 0.695, 0.851, 1];
  for (const s of [-1, 1]) {
    for (const [j, t] of ts.slice(0, -1).entries())
      for (const [i, u] of us.slice(0, -1).entries()) {
        const v = ts[j + 1],
          w = us[i + 1];
        face(
          out,
          'tile',
          [T(u, t, s), T(w, t, s), T(w, v, s), T(u, v, s)],
          tile[(i + j) % tile.length],
          [0, 1, 0],
        );
      }
    for (const [i, a] of us.slice(0, -1).entries()) {
      const b = us[i + 1],
        p = T(a, 0, s, -0.172),
        q = T(b, 0, s, -0.172);
      face(out, 'tile', [T(a, 0, s), T(b, 0, s), T(b, 0, s, -0.072), T(a, 0, s, -0.072)], tile[1], [
        0,
        0,
        s,
      ]);
      face(out, 'timber', [T(a, 0, s, -0.072), T(b, 0, s, -0.072), q, p], softOlive, [0, 0, s]);
      face(
        out,
        'timber',
        [
          p,
          q,
          [q[0] * 0.8, D + 1.787, s > 0 ? room.front : room.back],
          [p[0] * 0.8, D + 1.787, s > 0 ? room.front : room.back],
        ],
        shadow,
        [0, -1, 0],
      );
      face(
        out,
        'tile',
        [T(a, 0.946, s, -0.017), T(b, 0.946, s, -0.017), T(b, 1, s, 0.105), T(a, 1, s, 0.105)],
        tile[(i + 1) % tile.length],
        [0, 1, 0],
      );
    }
    const count = level === 0 ? 0 : level === 1 ? 16 : level === 2 ? 29 : 37;
    const seg = level === 1 ? [0, 0.321, 0.668, 1] : ts;
    for (let j = 0; j < count; j++) {
      const u = -0.982 + (1.964 * (j + 0.5)) / count,
        w = level === 1 ? 0.027 : 0.017;
      const [x, y, v] = T(u, 0, s);
      for (const [i, t] of seg.slice(0, -1).entries()) {
        const v = seg[i + 1];
        face(
          out,
          'tile',
          [T(u - w, t, s, 0.004), T(u, t, s, 0.039), T(u, v, s, 0.039), T(u - w, v, s, 0.004)],
          tile[(j + 2) % tile.length],
          [0, 1, 0],
        );
        face(
          out,
          'tile',
          [T(u, t, s, 0.039), T(u + w, t, s, 0.004), T(u + w, v, s, 0.004), T(u, v, s, 0.039)],
          tile[j % tile.length],
          [0, 1, 0],
        );
      }
      const n = level === 1 ? 5 : 8;
      const pt = (k, r, h, z) => [
        x + r * Math.cos((2 * Math.PI * k) / n),
        y + h + r * Math.sin((2 * Math.PI * k) / n),
        z,
      ];
      for (let k = 0; k < n; k++) {
        face(
          out,
          'tile',
          [
            [x, y - 0.024, v + s * 0.006],
            pt(k, 0.062, -0.024, v + s * 0.006),
            pt(k + 1, 0.062, -0.024, v + s * 0.006),
          ],
          paleTile,
          [0, 0, s],
        );
        if (level > 1 && s > 0 && j % 2 === 0)
          face(
            out,
            'paint',
            [
              [x, y - 0.142, v + 0.006],
              pt(k, 0.047, -0.142, v + 0.006),
              pt(k + 1, 0.047, -0.142, v + 0.006),
            ],
            j % 4 === 0 ? fadedRed : gold,
            [0, 0, s],
          );
      }
      if (level > 1 && s > 0 && j % 2 === 0)
        face(
          out,
          'timber',
          [
            [x - 0.032, y - 0.181, v - 0.02],
            [x + 0.032, y - 0.181, v - 0.02],
            [x * 0.8 + 0.031, D + 1.759, room.front],
            [x * 0.8 - 0.031, D + 1.759, room.front],
          ],
          softOlive,
          [0, -1, 0],
        );
    }
  }
  for (const s of [-1, 1]) {
    const n = level === 0 ? 6 : 14;
    for (let j = 0; j < n; j++) {
      const a = -1 + (2 * j) / n,
        b = -1 + (2 * (j + 1)) / n;
      const E = (q, h) => T(s, 1 - Math.abs(q), q < 0 ? -1 : 1, h);
      const p = E(a, -0.064),
        q = E(b, -0.064);
      face(out, 'tile', [p, q, E(b, -0.005), E(a, -0.005)], tile[j % tile.length], [s, 0, 0]);
      face(
        out,
        'board',
        [p, q, [q[0] * 0.805, D + 1.709, q[2] * 0.635], [p[0] * 0.805, D + 1.709, p[2] * 0.635]],
        cedar[j % cedar.length],
        [s, 0, 0],
      );
    }
  }
}
function build(out, level) {
  terrace(out, level);
  walls(out, level);
  roofGeometry(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
