import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  post: { slot: 'trim', graph: 'wood_vertical', roughness: 0.96 },
  board: { slot: 'door', graph: 'wood_vertical', roughness: 0.96 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.98 },
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  tread: { slot: 'trim', graph: 'stone_granite', roughness: 0.98 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.97 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.96 },
};
const cedar = ['9f8871', 'aca087', '91785e', '82705a', 'b8a992', '8e755d'].map(rgb);
const stone = ['9b9585', '888675', 'aeaa96', 'a99e85', 'b5a996', '898878'].map(rgb);
const tile = ['5e6875', '677581', '6f7d88', '5e6d7a', '72818c', '636f7f'].map(rgb);
const lime = ['e3ded1', 'd8d3c7', 'e6ded0', 'ccc6b7'].map(rgb);
const black = rgb('242b2b'),
  chalk = rgb('e3dac2');
const { axis, front, shape } = site,
  { deck, roof, wing, connector } = shape;
const D = deck.top;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const F = { P };
function box(out, slot, a, b, y, h, v, w, color, bottom = false) {
  if (Math.min(b - a, h - y, w - v) > 0.003)
    fbox(out, slot, F, a, b, y, h, v, w, color, { bottom });
}
function face(out, slot, coords, color, direction) {
  const [a, b, c, d] = coords.map((row) => P(...row));
  const x = b.map((n, i) => n - a[i]),
    y = c.map((n, i) => n - a[i]);
  const n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]],
    m = P(...direction);
  const invert = n.reduce((s, v, i) => s + v * m[i], 0) < 0;
  if (d) quad4(out, slot, a, ...(invert ? [d, c, b] : [b, c, d]), color);
  else tri(out, slot, a, ...(invert ? [c, b] : [b, c]), color);
}

const redWood = rgb('885e4f'),
  teal = rgb('509283'),
  orange = rgb('a97d57'),
  yellow = rgb('b59542');
function pier(out, u, v, grade, level) {
  const low = Math.min(grade - 0.102, D - 0.268);
  box(out, 'stone', u - 0.143, u + 0.147, low, D - 0.139, v - 0.147, v + 0.139, stone[1]);
  if (level > 0)
    box(
      out,
      'tread',
      u - 0.183,
      u + 0.179,
      low + 0.036,
      low + 0.167,
      v - 0.181,
      v + 0.176,
      stone[2],
    );
}
function stoneFront(out, row, level) {
  const f = row.frontApron;
  const front = row.front + 0.447,
    back = row.front - 0.235;
  const points = level === 0 ? f.filter((_, i) => i % 3 === 0) : f;
  for (const [i, a] of points.slice(0, -1).entries()) {
    const b = points[i + 1],
      y = Math.min(D - 0.083, Math.max(D - 0.285, a.grade + 0.094)),
      h = Math.min(D - 0.083, Math.max(D - 0.285, b.grade + 0.094));
    face(
      out,
      'tread',
      [
        [a.u, y, back],
        [b.u, h, back],
        [b.u, h, front],
        [a.u, y, front],
      ],
      stone[3],
      [0, 1, 0],
    );
    face(
      out,
      'stone',
      [
        [a.u, a.grade - 0.13, front],
        [b.u, b.grade - 0.13, front],
        [b.u, h, front],
        [a.u, y, front],
      ],
      stone[i % stone.length],
      [0, 0, 1],
    );
    if (level > 1) {
      const v = front + 0.017;
      for (let j = 0; j < 3; j++) {
        const a1 = (j + 0.026) / 3,
          b1 = (j + 0.967) / 3;
        const u = a.u + (b.u - a.u) * a1,
          w = a.u + (b.u - a.u) * b1;
        const g = y + (h - y) * a1,
          t = y + (h - y) * b1;
        face(
          out,
          'stone',
          [
            [u, g - 0.136, v],
            [w, t - 0.128, v],
            [w, t - 0.026, v],
            [u, g - 0.016, v],
          ],
          stone[(i + j + 1) % stone.length],
          [0, 0, 1],
        );
      }
    }
  }
}
function lattice(out, level, u0, u1, y0, y1, v, side = 1) {
  const lo = Math.min(u0, u1),
    hi = Math.max(u0, u1),
    width = hi - lo,
    height = y1 - y0;
  if (side === 1) box(out, 'board', lo, hi, y0, y1, v - 0.012, v + 0.032, cedar[1]);
  else box(out, 'board', lo, hi, y0, y1, v - 0.032, v + 0.012, cedar[1]);
  if (level === 0) return;
  const u = (a) => lo + width * a;
  const y = (a) => y0 + height * a;
  const d = v + side * 0.042;
  for (const [a, b, c, h] of [
    [0, 0.04, 0, 1],
    [0.96, 1, 0, 1],
    [0.478, 0.524, 0, 1],
    [0.038, 0.962, 0, 0.038],
    [0.038, 0.962, 0.962, 1],
  ]) {
    face(
      out,
      'post',
      [
        [u(a), y(c), d],
        [u(b), y(c), d],
        [u(b), y(h), d],
        [u(a), y(h), d],
      ],
      cedar[2],
      [0, 0, side],
    );
  }
  const slats = level === 1 ? 7 : level === 2 ? 11 : 16;
  for (let j = 1; j < slats; j++) {
    const x = j / slats,
      w = width * 0.014;
    face(
      out,
      'board',
      [
        [u(x) - w, y(0.034), d + 0.001 * side],
        [u(x) + w, y(0.034), d + 0.001 * side],
        [u(x) + w, y(0.965), d + 0.001 * side],
        [u(x) - w, y(0.965), d + 0.001 * side],
      ],
      cedar[(j + 3) % cedar.length],
      [0, 0, side],
    );
  }
  const rows = level === 1 ? 4 : level === 2 ? 7 : 11;
  for (let j = 1; j < rows; j++) {
    const x = j / rows,
      w = height * 0.011;
    face(
      out,
      'board',
      [
        [u(0.04), y(x) - w, d + 0.004 * side],
        [u(0.964), y(x) - w, d + 0.004 * side],
        [u(0.964), y(x) + w, d + 0.004 * side],
        [u(0.04), y(x) + w, d + 0.004 * side],
      ],
      cedar[(j + 1) % cedar.length],
      [0, 0, side],
    );
  }
}
function wingWalls(out, row, level) {
  const { side, inner, outer, middle, front, back, footings } = row;
  const a = Math.min(inner, outer),
    b = Math.max(inner, outer),
    vFix = front + 0.038,
    w = back - 0.041;
  box(out, 'timber', a - 0.094, b + 0.093, D - deck.thickness, D, w, vFix, cedar[2], true);
  for (const { u, v, grade } of footings) {
    pier(out, u, v, grade, level);
    box(
      out,
      'post',
      u - 0.086,
      u + 0.089,
      D + 0.001,
      D + 2.058,
      v - 0.095,
      v + 0.093,
      redWood,
      true,
    );
    if (level > 0)
      box(
        out,
        'timber',
        u - 0.141,
        u + 0.134,
        D + 1.847,
        D + 2.138,
        v - 0.142,
        v + 0.138,
        cedar[3],
        true,
      );
  }
  for (const [i, v] of [front, back].entries()) {
    const s = i === 0 ? 1 : -1,
      y = D + 0.092,
      z = D + 1.838;
    const x0 = middle - 0.57,
      x1 = middle + 0.57,
      h0 = D + 0.62,
      h1 = D + 1.41;
    box(out, 'lime', a + 0.086, x0, y, z, v - 0.064, v + 0.064, lime[i]);
    box(out, 'lime', x1, b - 0.084, y, z, v - 0.064, v + 0.064, lime[i + 1]);
    box(out, 'lime', x0, x1, y, h0, v - 0.064, v + 0.064, lime[0]);
    box(out, 'lime', x0, x1, h1, z, v - 0.064, v + 0.064, lime[2]);
    lattice(out, level, x0, x1, h0, h1, v + s * 0.069, s);
    box(
      out,
      'timber',
      a - 0.076,
      b + 0.079,
      D + 1.812,
      D + 2.084,
      v - 0.103,
      v + 0.114,
      cedar[2],
      true,
    );
    if (level > 0) {
      box(out, 'timber', a - 0.096, b + 0.096, D + 0.123, D + 0.225, v - 0.112, v + 0.1, cedar[2]);
      for (const u of [x0, x1])
        box(
          out,
          'post',
          u - 0.041,
          u + 0.043,
          h0 - 0.056,
          h1 + 0.086,
          v - 0.101,
          v + 0.106,
          redWood,
        );
    }
  }
  // The small inner-gallery opening is actual negative space under the common roof.
  const innerLo = inner - 0.069,
    innerHi = inner + 0.071,
    innerDoorLo = side === 1 ? 2.247 : 2.603,
    innerDoorHi = side === 1 ? 3.291 : 3.364;
  box(out, 'lime', innerLo, innerHi, D + 0.097, D + 1.893, back, innerDoorLo, lime[0]);
  box(out, 'lime', innerLo, innerHi, D + 0.097, D + 1.893, innerDoorHi, front, lime[1]);
  box(out, 'lime', innerLo, innerHi, D + 1.382, D + 1.934, innerDoorLo, innerDoorHi, lime[3]);
  box(
    out,
    'board',
    innerLo - 0.018,
    innerHi + 0.016,
    D + 0.043,
    D + 0.253,
    innerDoorLo,
    innerDoorHi,
    cedar[2],
  );
  if (level > 0) {
    for (const v of [innerDoorLo, innerDoorHi])
      box(
        out,
        'post',
        innerLo - 0.064,
        innerHi + 0.062,
        D + 0.143,
        D + 1.382,
        v - 0.055,
        v + 0.057,
        cedar[4],
      );
    box(
      out,
      'board',
      innerLo - 0.026,
      innerHi + 0.023,
      D + 0.272,
      D + 1.38,
      innerDoorHi - 0.421,
      innerDoorHi - 0.018,
      cedar[2],
    );
  }
  const m = (front + back) * 0.5,
    slot0 = m - 0.6,
    slot1 = m + 0.57,
    outerLo = outer - 0.07,
    outerHi = outer + 0.07;
  if (level === 0) box(out, 'lime', outerLo, outerHi, D + 0.091, D + 1.936, back, front, lime[2]);
  else wingSide();
  function wingSide() {
    box(out, 'lime', outerLo, outerHi, D + 0.091, D + 1.936, back, slot0, lime[2]);
    box(out, 'lime', outerLo, outerHi, D + 0.091, D + 1.936, slot1, front, lime[1]);
    box(out, 'lime', outerLo, outerHi, D + 0.091, D + 0.728, slot0, slot1, lime[3]);
    box(out, 'lime', outerLo, outerHi, D + 1.348, D + 1.936, slot0, slot1, lime[2]);
    box(
      out,
      'board',
      outerLo - 0.024,
      outerHi + 0.024,
      D + 0.729,
      D + 1.348,
      slot0,
      slot1,
      cedar[1],
    );
    if (level > 0) {
      for (const y of [0.733, 1.041, 1.32])
        box(
          out,
          'board',
          outerLo - 0.035,
          outerHi + 0.035,
          D + y,
          D + y + 0.029,
          slot0,
          slot1,
          cedar[2],
        );
      for (const v of [slot0, m - 0.211, m + 0.205, slot1])
        box(
          out,
          'post',
          outerLo - 0.039,
          outerHi + 0.04,
          D + 0.732,
          D + 1.352,
          v - 0.025,
          v + 0.022,
          cedar[3],
        );
    }
  }
  box(
    out,
    'timber',
    a - 0.093,
    b + 0.095,
    D + 1.986,
    D + 2.069,
    back - 0.09,
    front + 0.097,
    cedar[3],
    true,
  );
  if (level > 0) {
    const n = level === 1 ? 9 : level === 2 ? 15 : 20;
    for (let i = 0; i < n; i++) {
      const v = back + ((front - back) * (i + 0.5)) / n;
      box(
        out,
        'timber',
        a - 0.123,
        b + 0.124,
        D + 1.964,
        D + 2.007,
        v - 0.029,
        v + 0.028,
        cedar[(i + 3) % cedar.length],
        true,
      );
    }
  }
  stoneFront(out, row, level);
}
const scripts = {
  hill: [
    [
      [2, 0],
      [2, 8],
    ],
    [
      [0, 2],
      [4, 2],
    ],
    [
      [2, 3],
      [0, 6],
    ],
    [
      [2, 4],
      [4, 6],
    ],
    [
      [4, 2],
      [8, 2],
    ],
    [
      [7, 0],
      [7, 8],
    ],
    [
      [5, 3],
      [9, 3],
    ],
    [
      [5, 6],
      [9, 6],
    ],
    [
      [4, 9],
      [9, 9],
    ],
  ],
  cloud: [
    [
      [0, 2],
      [8, 2],
    ],
    [
      [1, 0],
      [7, 0],
    ],
    [
      [4, 1],
      [4, 5],
    ],
    [
      [0, 2],
      [0, 4],
    ],
    [
      [8, 2],
      [8, 4],
    ],
    [
      [1, 3],
      [3, 3],
    ],
    [
      [5, 3],
      [7, 3],
    ],
    [
      [1, 6],
      [8, 6],
    ],
    [
      [4, 6],
      [2, 9],
      [8, 9],
      [6, 7],
    ],
  ],
  study: [
    [
      [1, 0],
      [1, 9],
    ],
    [
      [0, 3],
      [3, 3],
    ],
    [
      [1, 4],
      [0, 6],
    ],
    [
      [2, 4],
      [3, 6],
    ],
    [
      [4, 2],
      [9, 2],
    ],
    [
      [7, 0],
      [7, 5],
    ],
    [
      [5, 4],
      [9, 4],
    ],
    [
      [5, 5],
      [9, 5],
    ],
    [
      [5, 6],
      [5, 9],
      [8, 9],
      [8, 6],
      [5, 6],
    ],
    [
      [6, 7],
      [8, 7],
    ],
  ],
  home: [
    [
      [4, 0],
      [0, 3],
    ],
    [
      [4, 0],
      [9, 3],
    ],
    [
      [2, 3],
      [7, 3],
    ],
    [
      [4, 3],
      [4, 6],
    ],
    [
      [1, 5],
      [8, 5],
    ],
    [
      [2, 6],
      [7, 6],
      [7, 9],
      [2, 9],
      [2, 6],
    ],
  ],
  studio: [
    [
      [4, 0],
      [4, 2],
    ],
    [
      [0, 2],
      [9, 2],
    ],
    [
      [2, 3],
      [2, 6],
    ],
    [
      [4, 3],
      [4, 9],
    ],
    [
      [6, 3],
      [6, 8],
    ],
    [
      [8, 3],
      [8, 7],
    ],
    [
      [1, 4],
      [8, 4],
    ],
    [
      [2, 6],
      [7, 6],
    ],
  ],
  practice: [
    [
      [0, 0],
      [3, 0],
      [3, 4],
    ],
    [
      [1, 1],
      [2, 2],
    ],
    [
      [4, 0],
      [8, 0],
      [8, 4],
    ],
    [
      [5, 1],
      [7, 2],
    ],
    [
      [2, 5],
      [7, 5],
      [7, 9],
      [2, 9],
      [2, 5],
    ],
    [
      [3, 7],
      [7, 7],
    ],
  ],
  era: [
    [
      [1, 2],
      [4, 2],
      [4, 8],
      [1, 8],
      [1, 2],
    ],
    [
      [1, 5],
      [4, 5],
    ],
    [
      [5, 3],
      [9, 3],
    ],
    [
      [7, 1],
      [7, 4],
    ],
    [
      [5, 5],
      [9, 5],
    ],
    [
      [8, 5],
      [8, 9],
    ],
    [
      [5, 6],
      [6, 7],
    ],
  ],
  quiet: [
    [
      [1, 0],
      [1, 8],
      [5, 8],
    ],
    [
      [2, 3],
      [5, 3],
    ],
    [
      [2, 5],
      [5, 5],
    ],
    [
      [3, 2],
      [3, 9],
    ],
    [
      [5, 2],
      [8, 2],
    ],
    [
      [7, 2],
      [7, 9],
    ],
    [
      [5, 6],
      [9, 6],
    ],
  ],
  gaze: [
    [
      [1, 0],
      [1, 3],
      [5, 3],
      [5, 0],
      [1, 0],
    ],
    [
      [3, 0],
      [3, 5],
    ],
    [
      [1, 6],
      [5, 6],
    ],
    [
      [3, 5],
      [3, 9],
    ],
    [
      [5, 2],
      [8, 2],
      [8, 6],
      [5, 6],
      [5, 2],
    ],
    [
      [6, 6],
      [5, 9],
    ],
    [
      [8, 6],
      [9, 9],
    ],
  ],
  stream: [
    [
      [1, 1],
      [2, 2],
    ],
    [
      [0, 4],
      [2, 5],
    ],
    [
      [0, 8],
      [2, 6],
    ],
    [
      [4, 2],
      [8, 2],
      [8, 9],
    ],
    [
      [4, 3],
      [4, 9],
    ],
    [
      [5, 4],
      [6, 5],
    ],
    [
      [5, 6],
      [7, 6],
    ],
    [
      [6, 5],
      [6, 9],
    ],
  ],
};
function nameBoard(out, level, chars, u, y, v, width, height, tone, vertical = false) {
  box(
    out,
    'board',
    u - width / 2,
    u + width / 2,
    y - height / 2,
    y + height / 2,
    v - 0.039,
    v,
    tone,
  );
  box(
    out,
    'board',
    u - width / 2 + 0.023,
    u + width / 2 - 0.023,
    y - height / 2 + 0.026,
    y + height / 2 - 0.026,
    v - 0.006,
    v + 0.006,
    black,
  );
  if (level < 2) return;
  const size = vertical
    ? Math.min(width - 0.059, (height - 0.06) / chars.length)
    : Math.min(height - 0.041, (width - 0.054) / chars.length);
  for (const [i, name] of chars.entries())
    for (const path of scripts[name])
      for (const [j, [a, b]] of path.slice(0, -1).entries()) {
        const [x, z] = path[j + 1],
          shift = i - (chars.length - 1) / 2;
        const u0 = u + (vertical ? 0 : shift * size) + (a - 4.5) * size * 0.098,
          u1 = u + (vertical ? 0 : shift * size) + (x - 4.5) * size * 0.098;
        const h0 = y - (vertical ? shift * size : 0) - (b - 4.5) * size * 0.098,
          h1 = y - (vertical ? shift * size : 0) - (z - 4.5) * size * 0.098;
        const k = 0.0062 / Math.hypot(u1 - u0, h1 - h0),
          m = (h1 - h0) * k,
          n = (u1 - u0) * k,
          d = v + 0.009;
        face(
          out,
          'paint',
          [
            [u0 - m, h0 + n, d],
            [u1 - m, h1 + n, d],
            [u1 + m, h1 - n, d],
            [u0 + m, h0 - n, d],
          ],
          chalk,
          [0, 0, 1],
        );
      }
}
function linkingHall(out, level) {
  const { left, right, front, back } = connector,
    y = D + 0.065,
    h = D + 1.898;
  box(out, 'timber', left, right, D - deck.thickness, D, back, front, cedar[2], true);
  box(
    out,
    'stone',
    left + 0.097,
    right - 0.09,
    D - 0.303,
    D - 0.146,
    back + 0.111,
    front - 0.123,
    stone[2],
  );
  const v = front - 0.383;
  for (const [i, u] of [-1.795, -0.516, 0.461, 1.933].entries())
    box(
      out,
      'post',
      u - 0.079,
      u + 0.079,
      D + 0.012,
      h + 0.165,
      v - 0.069,
      v + 0.093,
      i % 2 ? cedar[1] : redWood,
      true,
    );
  box(out, 'lime', left, right, y, h, back - 0.024, back + 0.097, lime[2]);
  box(out, 'lime', left, right, y, D + 0.215, v - 0.116, v, lime[1]);
  box(out, 'lime', left, right, D + 1.622, h, v - 0.116, v, lime[0]);
  box(out, 'lime', left, -1.506, D + 0.215, D + 1.623, v - 0.107, v, lime[0]);
  box(out, 'lime', -0.568, 0.302, D + 0.215, D + 1.623, v - 0.107, v, lime[2]);
  box(out, 'lime', 1.389, right, D + 0.215, D + 1.623, v - 0.106, v, lime[1]);
  lattice(out, level, -1.508, -0.567, D + 0.219, D + 1.616, v + 0.019);
  if (level > 0) {
    lattice(out, level, 0.311, 0.842, D + 0.26, D + 1.604, v + 0.015);
    box(out, 'board', 0.857, 0.948, D + 0.221, D + 1.62, v - 0.055, v + 0.07, cedar[3]);
    box(out, 'timber', 0.974, 1.408, D + 0.233, D + 1.622, v - 0.371, v - 0.296, cedar[4]);
    box(
      out,
      'timber',
      left - 0.117,
      right + 0.024,
      D + 1.862,
      D + 2.111,
      v - 0.146,
      v + 0.125,
      cedar[2],
      true,
    );
  } else {
    box(out, 'board', 0.303, 0.862, D + 0.231, D + 1.615, v - 0.021, v + 0.022, cedar[4]);
    box(
      out,
      'timber',
      left - 0.117,
      right + 0.024,
      D + 1.862,
      D + 2.111,
      v - 0.146,
      v + 0.125,
      cedar[2],
      true,
    );
  }
  box(
    out,
    'timber',
    left - 0.12,
    right + 0.139,
    D + 1.918,
    D + 2.058,
    back - 0.08,
    front + 0.226,
    cedar[3],
    true,
  );
  if (level > 0) {
    nameBoard(
      out,
      level,
      ['hill', 'cloud', 'study', 'home'],
      0.466,
      D + 1.326,
      v + 0.16,
      0.209,
      0.65,
      yellow,
      true,
    );
    nameBoard(
      out,
      level,
      ['studio', 'practice', 'era'],
      -0.975,
      D + 1.818,
      v + 0.145,
      0.67,
      0.172,
      teal,
    );
    nameBoard(
      out,
      level,
      ['quiet', 'stream', 'gaze'],
      1.205,
      D + 1.817,
      v + 0.145,
      0.693,
      0.172,
      orange,
    );
  }
}

function roofSection(out, F, level) {
  const fix = (r, t, y) => (F.axis === 'v' ? [r, y, t] : [t, y, r]);
  const sideNormal = (s) => (F.axis === 'v' ? [s, 0, 0] : [0, 0, s]);
  const alongNormal = (s) => (F.axis === 'v' ? [0, 0, s] : [s, 0, 0]);
  const a = F.axis === 'v' ? F.a : F.c,
    b = F.axis === 'v' ? F.b : F.d;
  const c = F.axis === 'v' ? F.c : F.a,
    d = F.axis === 'v' ? F.d : F.b;
  const height = (x, z) => {
    const q = 1 - (Math.abs(x - (a + b) / 2) * 2) / (b - a),
      e = (2 * z - c - d) / (d - c);
    return (
      D +
      F.eaves +
      F.rise * q * (0.46 + 0.54 * q) +
      F.ends * Math.pow(Math.abs(e), 4) * (1 - 0.43 * q)
    );
  };
  const point = (x, z, y = 0) => fix(x, z, height(x, z) + y);
  const ns = level === 0 ? 2 : level === 1 ? 8 : 12,
    nl = level === 0 ? 2 : level === 1 ? 6 : 11;
  for (let i = 0; i < ns; i++) {
    const x = a + ((b - a) * i) / ns,
      u = a + ((b - a) * (i + 1)) / ns;
    for (let j = 0; j < nl; j++) {
      const z = c + ((d - c) * j) / nl,
        v = c + ((d - c) * (j + 1)) / nl;
      face(
        out,
        'tile',
        [point(x, z), point(u, z), point(u, v), point(x, v)],
        tile[(i + j) % tile.length],
        [0, 1, 0],
      );
    }
  }
  for (const s of [-1, 1]) {
    const x = s < 0 ? a : b,
      z = s < 0 ? c : d;
    for (let j = 0; j < nl; j++) {
      const r = c + ((d - c) * j) / nl,
        t = c + ((d - c) * (j + 1)) / nl,
        inner = x - s * 0.293;
      face(
        out,
        'tile',
        [point(x, r), point(x, t), point(x, t, -0.066), point(x, r, -0.066)],
        tile[(j + 2) % tile.length],
        sideNormal(s),
      );
      face(
        out,
        'timber',
        [
          point(x, r, -0.067),
          point(x, t, -0.067),
          fix(inner, t, D + 1.976),
          fix(inner, r, D + 1.976),
        ],
        cedar[(j + 3) % cedar.length],
        [0, -1, 0],
      );
      const v = F.axis === 'v' ? (s < 0 ? a + 0.59 : b - 0.58) : s < 0 ? a + 0.34 : b - 0.268;
      face(
        out,
        'timber',
        [
          fix(inner, r, D + 1.976),
          fix(inner, t, D + 1.976),
          fix(v, t, D + 1.975),
          fix(v, r, D + 1.975),
        ],
        cedar[3],
        [0, -1, 0],
      );
    }
    for (let j = 0; j < ns; j++) {
      const r = a + ((b - a) * j) / ns,
        t = a + ((b - a) * (j + 1)) / ns;
      // Gable cladding closes the roof while the original rooms below remain open.
      face(
        out,
        'board',
        [
          point(r, z),
          point(t, z),
          fix(t, z - s * 0.31, D + 1.966),
          fix(r, z - s * 0.31, D + 1.966),
        ],
        cedar[(j + 4) % cedar.length],
        alongNormal(s),
      );
      if (level > 1) {
        const m = (r + t) / 2,
          o = z - s * 0.078;
        face(
          out,
          'post',
          [
            fix(m - 0.023, o, D + 2.01),
            fix(m + 0.024, o, D + 2.01),
            point(m + 0.024, o, -0.042),
            point(m - 0.023, o, -0.042),
          ],
          cedar[3],
          alongNormal(s),
        );
      }
    }
    if (level === 0) continue;
    const count =
      ((F.name === 'connector' ? 0.66 : 1) * (level === 1 ? 13 : level === 2 ? 32 : 41)) | 0;
    const segments = level === 1 ? 3 : 5;
    const outside = F.axis === 'v' ? 0.006 : 0.005;
    for (let j = 0; j < count; j++) {
      const r = c + ((j + 0.5) * (d - c)) / count,
        n = level === 1 ? 5 : 7,
        w = 0.064;
      for (let i = 0; i < segments; i++) {
        const q = x + ((a + b - 2 * x) * i) / (2 * segments),
          h = x + ((a + b - 2 * x) * (i + 1)) / (2 * segments);
        face(
          out,
          'tile',
          [point(q, r - w, 0.012), point(q, r, 0.044), point(h, r, 0.044), point(h, r - w, 0.012)],
          tile[(j + 1) % tile.length],
          [0, 1, 0],
        );
        face(
          out,
          'tile',
          [point(q, r, 0.044), point(q, r + w, 0.012), point(h, r + w, 0.012), point(h, r, 0.044)],
          tile[(j + 2) % tile.length],
          [0, 1, 0],
        );
      }
      const raised = height(x, r) - 0.014;
      for (let i = 0; i < n; i++) {
        const alpha = (2 * Math.PI * i) / n,
          beta = (2 * Math.PI * (i + 1)) / n;
        const p = (t) =>
          fix(x + s * outside, r + 0.067 * Math.cos(t), raised + 0.067 * Math.sin(t));
        face(
          out,
          'tile',
          [fix(x + s * outside, r, raised), p(alpha), p(beta)],
          tile[(j + 3) % tile.length],
          sideNormal(s),
        );
      }
    }
  }
  const x = (a + b) / 2;
  for (let j = 0; j < nl; j++) {
    const r = c + ((d - c) * j) / nl,
      t = c + ((d - c) * (j + 1)) / nl;
    for (const s of [-1, 1])
      face(
        out,
        'tile',
        [
          point(x + s * 0.101, r, -0.022),
          point(x + s * 0.101, t, -0.022),
          point(x, t, 0.132),
          point(x, r, 0.132),
        ],
        tile[(j + 2) % tile.length],
        [0, 1, 0],
      );
  }
}
function build(out, level) {
  for (const row of wing) wingWalls(out, row, level);
  linkingHall(out, level);
  for (const r of roof) roofSection(out, r, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
