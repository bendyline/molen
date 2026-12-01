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
const terracotta = rgb('b86d51'),
  clay = rgb('ab6953'),
  deep = rgb('9a5544'),
  darkWood = rgb('684437');
const buff = rgb('d5c6ae'),
  pale = rgb('e3dbca'),
  shadow = rgb('4f4036'),
  softOlive = rgb('767467');
const louvre = rgb('788373'),
  woodGrain = rgb('a4987c'),
  fadedRed = rgb('9d6052'),
  gold = rgb('b5906b');
const paleTile = rgb('a6aeb7'),
  charcoal = rgb('424544');
const {
  axis,
  front,
  shape: { pad, deck, room, roof, vent },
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
    pad.top - 0.071,
    pad.top + 0.005,
    pad.back - 0.009,
    pad.front + 0.012,
    stone[0],
  );
  if (level > 0) {
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 13; i++) {
        const x = -pad.half + 0.029 + i * 0.39,
          v = 1.077 + j * 0.154;
        face(
          out,
          'tread',
          [
            [x, pad.top + 0.009, v],
            [x + 0.373, pad.top + 0.009, v],
            [x + 0.373, pad.top + 0.009, v + 0.143],
            [x, pad.top + 0.009, v + 0.143],
          ],
          stone[(i + 2 * j) % stone.length],
          [0, 1, 0],
        );
      }
  }
  const { center: h, half: r, to, from, bottom, top } = vent;
  box(
    out,
    'lime',
    room.left,
    h - r,
    D - 0.273,
    D - 0.014,
    room.back,
    room.front + 0.013,
    buff,
    true,
  );
  box(
    out,
    'lime',
    h + r,
    room.right,
    D - 0.273,
    D - 0.014,
    room.back,
    room.front + 0.013,
    buff,
    true,
  );
  box(out, 'lime', h - r, h + r, top, D - 0.015, room.back, room.front + 0.02, buff, true);
  face(
    out,
    'paint',
    [
      [h - r, bottom, to - 0.019],
      [h + r, bottom, to - 0.019],
      [h + r, top, to - 0.019],
      [h - r, top, to - 0.019],
    ],
    charcoal,
    [0, 0, 1],
  );
  const inner = [
    [-r, bottom],
    [-r, top],
    [r, top],
    [r, bottom],
  ];
  const outer = [
    [-r - 0.057, bottom],
    [-r - 0.032, top + 0.028],
    [r + 0.032, top + 0.028],
    [r + 0.057, bottom],
  ];
  const back = [
    [-r - 0.162, bottom],
    [-r - 0.076, top + 0.117],
    [r + 0.076, top + 0.117],
    [r + 0.169, bottom],
  ];
  const point = ([a, y], v) => [h + a, y, v];
  for (const [i, n] of [
    [0, [-1, 0, 0]],
    [1, [0, 1, 0]],
    [2, [1, 0, 0]],
  ]) {
    face(
      out,
      'lime',
      [
        point(inner[i], from),
        point(inner[i + 1], from),
        point(inner[i + 1], to),
        point(inner[i], to),
      ],
      shadow,
      n.map((v) => -v),
    );
    face(
      out,
      'lime',
      [
        point(inner[i], from),
        point(inner[i + 1], from),
        point(outer[i + 1], from),
        point(outer[i], from),
      ],
      buff,
      [0, 0, 1],
    );
    face(
      out,
      'lime',
      [
        point(outer[i], from),
        point(outer[i + 1], from),
        point(back[i + 1], room.front),
        point(back[i], room.front),
      ],
      pale,
      n,
    );
  }
}

function walls(out, level) {
  const { left, right, front, back, wallHeight } = room;
  box(
    out,
    'timber',
    deck.left,
    deck.right,
    D - deck.thickness,
    D,
    deck.back,
    deck.front,
    cedar[2],
    true,
  );
  const e = deck.left;
  box(
    out,
    'timber',
    e + 0.071,
    deck.right - 0.044,
    D - 0.124,
    D - 0.029,
    deck.front - 0.08,
    deck.front + 0.029,
    cedar[1],
    true,
  );
  for (const u of [e + 0.117, -1.238, deck.right - 0.124])
    box(
      out,
      'post',
      u - 0.065,
      u + 0.065,
      pad.top + 0.007,
      D - 0.105,
      deck.front - 0.235,
      deck.front - 0.102,
      cedar[3],
      true,
    );
  box(out, 'timber', left, right, D - 0.085, D, back, front, cedar[0], true);
  box(out, 'lime', e, right, D - 0.043, D + 1.835, back - 0.046, back + 0.071, clay, true);
  box(out, 'lime', e - 0.055, e + 0.06, D - 0.036, D + 1.75, back, -0.206, deep, true);
  box(
    out,
    'lime',
    right - 0.058,
    right + 0.056,
    D - 0.031,
    D + 1.827,
    back,
    front,
    terracotta,
    true,
  );
  box(out, 'lime', left - 0.043, left + 0.086, D - 0.015, D + 1.731, back, front, deep, true);
  box(
    out,
    'lime',
    left,
    right,
    D + 0.013,
    D + wallHeight,
    front - 0.083,
    front + 0.041,
    terracotta,
    true,
  );
  box(out, 'timber', e - 0.008, right + 0.02, D + 1.676, D + 1.746, back, front, shadow, true);
  for (const [i, u] of [e, left, right].entries()) {
    box(
      out,
      'tread',
      u - 0.138,
      u + 0.142,
      pad.top + 0.007,
      pad.top + 0.078,
      front - 0.194,
      front + 0.155,
      stone[2],
    );
    box(
      out,
      'post',
      u - 0.085,
      u + 0.085,
      pad.top + 0.068,
      D + 1.843,
      front - 0.111,
      front + 0.112,
      cedar[i + 1],
      true,
    );
    if (level > 0)
      box(
        out,
        'timber',
        u - 0.146,
        u + 0.143,
        D + 1.705,
        D + 1.863,
        front - 0.174,
        front + 0.149,
        softOlive,
        true,
      );
  }
  box(
    out,
    'timber',
    e - 0.066,
    right + 0.067,
    D + 1.724,
    D + 1.907,
    front - 0.124,
    front + 0.157,
    softOlive,
    true,
  );
  box(
    out,
    'timber',
    left - 0.044,
    right + 0.049,
    D + 0.017,
    D + 0.087,
    front + 0.043,
    front + 0.066,
    fadedRed,
    true,
  );
  box(
    out,
    'timber',
    left - 0.033,
    right + 0.041,
    D + 1.609,
    D + 1.689,
    front + 0.041,
    front + 0.064,
    fadedRed,
    true,
  );
  for (const u of [left + 0.07, right - 0.071])
    box(
      out,
      'timber',
      u - 0.028,
      u + 0.031,
      D + 0.069,
      D + 1.659,
      front + 0.043,
      front + 0.067,
      fadedRed,
      true,
    );
  box(
    out,
    'board',
    0.481,
    1.382,
    D + 0.359,
    D + 1.465,
    front + 0.046,
    front + 0.09,
    darkWood,
    true,
  );
  box(out, 'board', 0.596, 1.266, D + 0.486, D + 1.335, front + 0.086, front + 0.111, louvre, true);
  if (level > 0) {
    for (let i = 0; i < 10; i++) {
      const x = 0.621 + i * 0.064;
      face(
        out,
        'board',
        [
          [x, D + 0.501, front + 0.118],
          [x + 0.019, D + 0.501, front + 0.118],
          [x + 0.019, D + 1.319, front + 0.118],
          [x, D + 1.319, front + 0.118],
        ],
        woodGrain,
        [0, 0, 1],
      );
    }
    for (const y of [0.504, 0.746, 1.006, 1.321])
      face(
        out,
        'timber',
        [
          [0.599, D + y, front + 0.125],
          [1.256, D + y, front + 0.125],
          [1.256, D + y + 0.019, front + 0.125],
          [0.599, D + y + 0.019, front + 0.125],
        ],
        louvre,
        [0, 0, 1],
      );
    for (let i = 0; i < 10; i++) {
      const x = deck.left + 0.025 + i * 0.191;
      face(
        out,
        'timber',
        [
          [x, D + 0.005, -1.123],
          [x + 0.013, D + 0.005, -1.123],
          [x + 0.013, D + 0.005, 1.048],
          [x, D + 0.005, 1.048],
        ],
        cedar[(i + 1) % cedar.length],
        [0, 1, 0],
      );
    }
  }
  box(
    out,
    'timber',
    -1.934,
    -1.04,
    D + 0.302,
    D + 1.322,
    back + 0.073,
    back + 0.121,
    darkWood,
    true,
  );
  box(out, 'board', -1.847, -1.128, D + 0.402, D + 1.216, back + 0.117, back + 0.139, shadow, true);
  if (level > 1)
    for (const u of [-1.752, -1.59, -1.407, -1.246])
      face(
        out,
        'board',
        [
          [u, D + 0.416, back + 0.143],
          [u + 0.012, D + 0.416, back + 0.143],
          [u + 0.009, D + 1.202, back + 0.143],
          [u, D + 1.202, back + 0.143],
        ],
        cedar[3],
        [0, 0, 1],
      );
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
          [q[0] * 0.8, D + 1.737, s > 0 ? room.front : room.back],
          [p[0] * 0.8, D + 1.737, s > 0 ? room.front : room.back],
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
            [x * 0.8 + 0.031, D + 1.712, room.front],
            [x * 0.8 - 0.031, D + 1.712, room.front],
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
