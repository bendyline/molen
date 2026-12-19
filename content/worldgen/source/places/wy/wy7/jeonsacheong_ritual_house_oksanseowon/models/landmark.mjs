import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  upright: { slot: 'trim', graph: 'wood_vertical', roughness: 0.96 },
  plank: { slot: 'door', graph: 'wood_vertical', roughness: 0.97 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.96 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  tread: { slot: 'trim', graph: 'stone_granite', roughness: 0.98 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.97 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.98 },
};
const { axis, front, shape } = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const V = (u, v) => P(u, 0, v);
const F = { P };
const red = rgb('985249'),
  darkRed = rgb('733d36'),
  umber = rgb('694a3a'),
  green = rgb('4e6b58'),
  jade = rgb('526d60'),
  ochre = rgb('b7945f'),
  linen = rgb('d4c2a2'),
  navy = rgb('45535b'),
  rust = rgb('bd7555'),
  black = rgb('36342b');
const tile = ['526070', '606b79', '5b6776', '707884', '566372'].map(rgb);
const stone = ['a1947b', 'b0a389', '8a806b', 'b7a990', '978b73', 'b3a78e'].map(rgb);
const cedar = ['904940', 'a15248', '985047', 'a85c50', '9c554a', '8d493d', '9f5649'].map(rgb);
const box = (out, slot, u0, u1, y0, y1, v0, v1, color, bottom = false) =>
  fbox(out, slot, F, u0, u1, y0, y1, v0, v1, color, { bottom });
function face(out, slot, points, color, normal) {
  const [a, b, c, d] = points,
    x = b.map((v, i) => v - a[i]),
    y = c.map((v, i) => v - a[i]);
  const n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  const reverse = n.reduce((s, v, i) => s + v * normal[i], 0) < 0;
  if (d) quad4(out, slot, a, ...(reverse ? [d, c, b] : [b, c, d]), color);
  else tri(out, slot, a, ...(reverse ? [c, b] : [b, c]), color);
}
function roof(out, level) {
  const { half, depth, eaves, ridge, endRise } = shape.roof;
  const us =
    level === 0 ? [-1, -0.55, 0.55, 1] : [-1, -0.866, -0.64, -0.309, 0, 0.309, 0.64, 0.866, 1];
  const ts = level === 0 ? [0, 0.487, 1] : [0, 0.202, 0.398, 0.621, 0.825, 1];
  const up = [0, 1, 0],
    down = [0, -1, 0];
  const lift = (u, t) => endRise * Math.pow(Math.abs(u), 4) * (1 - 0.39 * t);
  const point = (u, t, s, dy = 0) =>
    P(
      u * (half - 0.097 * t),
      eaves + (ridge - eaves) * t * (0.526 + 0.474 * t) + lift(u, t) + dy,
      s * depth * (1 - t),
    );
  for (const s of [-1, 1]) {
    for (const [i, u] of us.slice(0, -1).entries()) {
      const w = us[i + 1];
      for (const [j, t] of ts.slice(0, -1).entries()) {
        const q = ts[j + 1];
        face(
          out,
          'tile',
          [point(u, t, s), point(w, t, s), point(w, q, s), point(u, q, s)],
          tile[(i + j * 2) % tile.length],
          up,
        );
        face(
          out,
          'timber',
          [
            point(u, t, s, -0.096),
            point(w, t, s, -0.096),
            point(w, q, s, -0.096),
            point(u, q, s, -0.096),
          ],
          umber,
          down,
        );
      }
      face(
        out,
        'tile',
        [point(u, 0, s), point(w, 0, s), point(w, 0, s, -0.114), point(u, 0, s, -0.114)],
        tile[1],
        V(0, s),
      );
      face(
        out,
        'timber',
        [
          point(u, 0.023, s, -0.098),
          point(w, 0.023, s, -0.098),
          point(w, 0.023, s, -0.166),
          point(u, 0.023, s, -0.166),
        ],
        red,
        V(0, s),
      );
    }
    const count = [0, 12, 20, 27][level];
    for (let i = 0; i < count; i++) {
      const u = -0.964 + (1.928 * (i + 0.5)) / count,
        r = 0.438 / count,
        cap = 0.061 + ((i * 3) % 4) * 0.003;
      for (const [j, t] of ts.slice(0, -1).entries()) {
        const q = ts[j + 1];
        for (const [a, h, b, k] of [
          [u - r, 0.006, u, cap],
          [u, cap, u + r, 0.006],
        ])
          face(
            out,
            'tile',
            [point(a, t, s, h), point(b, t, s, k), point(b, q, s, k), point(a, q, s, h)],
            tile[(i + j) % tile.length],
            up,
          );
      }
      const x = u * half,
        y = point(u, 0, s)[1] - 0.017,
        v = s * (depth - 0.004),
        n = level === 1 ? 4 : 8;
      const rx = 0.078 + (i % 4) * 0.004;
      for (let j = 0; j < n; j++) {
        const a = (j * Math.PI * 2) / n,
          b = ((j + 1) * Math.PI * 2) / n;
        face(
          out,
          'tile',
          [
            P(x, y, v),
            P(x + rx * Math.cos(a), y + 0.063 * Math.sin(a), v),
            P(x + rx * Math.cos(b), y + 0.063 * Math.sin(b), v),
          ],
          j % 3 ? tile[3] : tile[2],
          V(0, s),
        );
      }
    }
  }
  for (const end of [-1, 1]) {
    for (const s of [-1, 1])
      for (const [i, t] of ts.slice(0, -1).entries()) {
        const q = ts[i + 1];
        face(
          out,
          'tile',
          [
            point(end, t, s, 0.019),
            point(end, q, s, 0.019),
            point(end, q, s, -0.103),
            point(end, t, s, -0.103),
          ],
          tile[1],
          V(end, 0),
        );
      }
  }
  for (const [i, u] of us.slice(0, -1).entries()) {
    const w = us[i + 1],
      x = half - 0.097,
      h = (n) => ridge + lift(n, 1);
    face(
      out,
      'tile',
      [
        P(u * x, h(u) + 0.126, -0.097),
        P(w * x, h(w) + 0.126, -0.097),
        P(w * x, h(w) + 0.126, 0.097),
        P(u * x, h(u) + 0.126, 0.097),
      ],
      tile[2],
      up,
    );
    for (const side of [-1, 1])
      face(
        out,
        'tile',
        [
          P(u * x, h(u) - 0.077, side * 0.11),
          P(w * x, h(w) - 0.077, side * 0.11),
          P(w * x, h(w) + 0.126, side * 0.097),
          P(u * x, h(u) + 0.126, side * 0.097),
        ],
        tile[0],
        V(0, side),
      );
  }
}

const golden = ['c59b52', 'c09c58', 'c3a05d', 'bf9550'].map(rgb);
const pale = rgb('cbbb9d'),
  glazing = rgb('62766a'),
  recess = rgb('493c31');
function seat(out, level) {
  const { pad, wall, access, rearGrade, frontGrade } = shape;
  box(
    out,
    'stone',
    pad.left - 0.027,
    pad.right + 0.019,
    pad.bottom,
    pad.top,
    pad.back,
    pad.front,
    stone[0],
  );
  box(
    out,
    'tread',
    pad.left - 0.039,
    pad.right + 0.029,
    pad.top - 0.071,
    pad.top + 0.005,
    pad.back - 0.011,
    pad.front + 0.026,
    stone[1],
  );
  const riseY = Math.max(access.ground + 0.041, pad.top - 0.05);
  box(
    out,
    'tread',
    access.u - access.half,
    access.u + access.half,
    access.ground - 0.069,
    riseY,
    access.inner - 0.046,
    access.outer,
    stone[3],
  );
  for (const [rows, v, s] of [
    [rearGrade, wall.back - 0.067, -1],
    [frontGrade, wall.front + 0.05, 1],
  ]) {
    for (const [i, { u, y }] of rows.slice(0, -1).entries()) {
      const end = rows[i + 1],
        base = pad.top - 0.133;
      face(
        out,
        'stone',
        [P(u, base, v), P(end.u, base, v), P(end.u, end.y, v), P(u, y, v)],
        stone[(i + 2) % stone.length],
        V(0, s),
      );
      face(
        out,
        'tread',
        [P(u, y, v), P(end.u, end.y, v), P(end.u, end.y, v - s * 0.078), P(u, y, v - s * 0.078)],
        stone[i % stone.length],
        [0, 1, 0],
      );
    }
  }
  if (level > 0) {
    const across = level === 1 ? 4 : 7;
    const rows = level === 1 ? 3 : 4;
    const height = (pad.top - pad.bottom) / rows;
    for (let j = 0; j < rows; j++) {
      const y = pad.bottom + j * height;
      const top = pad.bottom + (j + 1) * height;
      const x0 = pad.right + 0.019 + (0.159 * (rows - j)) / rows;
      const x1 = pad.right + 0.019 + (0.159 * (rows - j - 1)) / rows;
      face(
        out,
        'stone',
        [P(x0, y, pad.back), P(x0, y, pad.front), P(x1, top, pad.front), P(x1, top, pad.back)],
        stone[0],
        V(1, 0),
      );
      for (let i = 0; i < across; i++) {
        const a = pad.back + ((pad.front - pad.back) * i) / across;
        const b = pad.back + ((pad.front - pad.back) * (i + 1)) / across;
        const shift = 0.026 * (((i * 7 + j * 3) % 4) - 1.5);
        face(
          out,
          'stone',
          [
            P(x0 + 0.012, y + 0.018, a + 0.022),
            P(x0 + 0.014, y + 0.022, b - 0.017),
            P(x1 + 0.024, top - 0.018, b - 0.021 + shift),
            P(x1 + 0.024, top - 0.027, a + 0.028 + shift),
          ],
          stone[(i * 7 + j * 3) % stone.length],
          V(1, 0),
        );
      }
    }
  }
  if (level > 1) {
    for (let i = 0; i < 11; i++) {
      const a = pad.left + ((pad.right - pad.left) * i) / 11,
        b = pad.left + ((pad.right - pad.left) * (i + 1)) / 11;
      const y = pad.top - 0.222,
        g = 0.019 * (i % 3);
      face(
        out,
        'stone',
        [
          P(a + 0.014, y, pad.front + 0.008),
          P(b - 0.022, y - 0.017 - g, pad.front + 0.009),
          P(b - 0.041, pad.top - 0.063, pad.front + 0.017),
          P(a + 0.026, pad.top - 0.063 - g, pad.front + 0.015),
        ],
        stone[(i * 3) % stone.length],
        V(0, 1),
      );
    }
  }
}
function doorWall(out, level) {
  const { wall, door, pad } = shape;
  const { left, right, bottom, top, back, front: edge } = wall;
  box(out, 'plaster', left, right, bottom, top, back, edge, golden[0]);
  const d = door.front,
    u = door.u,
    a = u - door.half,
    b = u + door.half;
  box(
    out,
    'timber',
    a - 0.088,
    b + 0.091,
    door.bottom - 0.043,
    door.top + 0.076,
    d - 0.043,
    d + 0.067,
    darkRed,
  );
  box(out, 'plank', a, b, door.bottom, door.top, d + 0.064, d + 0.087, recess);
  box(
    out,
    'plank',
    a + 0.026,
    b - 0.024,
    door.bottom + 0.028,
    door.top - 0.026,
    d + 0.086,
    d + 0.099,
    red,
  );
  const slats = [0, 5, 9, 12][level];
  for (let i = 0; i < slats; i++) {
    const a2 = a + 0.029 + ((b - a - 0.057) * i) / slats,
      b2 = a + 0.029 + ((b - a - 0.057) * (i + 1)) / slats;
    box(
      out,
      'plank',
      a2 + 0.005,
      b2 - 0.005,
      door.bottom + 0.031,
      door.top - 0.027,
      d + 0.099,
      d + 0.109,
      cedar[(i * 3) % cedar.length],
    );
  }
  for (const y of [door.bottom + 0.091, 0.557, door.top - 0.082])
    if (level > 0)
      box(out, 'timber', a + 0.019, b - 0.019, y - 0.026, y + 0.027, d + 0.109, d + 0.132, umber);
  if (level > 1)
    box(out, 'timber', u + 0.217, u + 0.269, 0.472, 0.544, d + 0.125, d + 0.152, black);
  box(
    out,
    'tread',
    a - 0.057,
    b + 0.058,
    pad.top - 0.047,
    pad.top + 0.017,
    edge - 0.027,
    edge + 0.268,
    stone[3],
  );

  for (const side of [-1, 1]) {
    const v = side === 1 ? edge : back;
    for (const [i, q] of [left, -0.679, 0.51, right].entries()) {
      box(
        out,
        'upright',
        q - 0.056,
        q + 0.057,
        bottom - 0.044,
        top + 0.104,
        v - 0.052,
        v + 0.063,
        i % 2 ? red : darkRed,
      );
    }
    for (const y of [bottom + 0.051, 1.511, 1.917]) {
      box(
        out,
        'timber',
        left - 0.078,
        right + 0.08,
        y - 0.037,
        y + 0.043,
        v - 0.06,
        v + 0.066,
        iColor(y),
      );
    }
  }
  function iColor(y) {
    return y > 1.85 ? umber : darkRed;
  }
  const span = right - left;
  if (level > 0) {
    for (const [i, x] of [left + 0.074, left + span * 0.324, left + span * 0.688].entries()) {
      const b = x + (i === 2 ? 0.77 : 1.2);
      if (i < 2)
        box(
          out,
          'plaster',
          x,
          b,
          0.175,
          1.421,
          edge + 0.002,
          edge + 0.015,
          golden[(i + 1) % golden.length],
        );
      box(
        out,
        'plaster',
        x,
        b,
        0.185,
        1.419,
        back - 0.016,
        back - 0.002,
        golden[(i + 2) % golden.length],
      );
    }
  }
}
function gableWalls(out, level) {
  const { wall, roof } = shape;
  for (const side of [-1, 1]) {
    const x = side < 0 ? wall.left : wall.right;
    const l = x - 0.03,
      r = x + 0.03;
    const y = wall.top - 0.04;
    face(
      out,
      'plaster',
      [
        P(x + side * 0.01, y, wall.back + 0.023),
        P(x + side * 0.01, y, wall.front - 0.015),
        P(x + side * 0.01, roof.ridge - 0.259, 0.036),
      ],
      golden[1],
      V(side, 0),
    );
    for (const v of [wall.back + 0.043, wall.front - 0.047])
      box(
        out,
        'upright',
        l - 0.052,
        r + 0.05,
        wall.bottom - 0.019,
        wall.top + 0.143,
        v - 0.065,
        v + 0.065,
        red,
      );
    for (const k of [wall.bottom + 0.046, 1.267, 1.686, 1.944])
      box(
        out,
        'timber',
        l - 0.023,
        r + 0.037,
        k - 0.042,
        k + 0.037,
        wall.back - 0.04,
        wall.front + 0.048,
        k > 1.65 ? jade : darkRed,
      );
    if (side === 1) {
      const v = -0.099,
        w = 0.301,
        h0 = 0.229,
        h1 = 1.104;
      box(
        out,
        'upright',
        r,
        r + 0.057,
        h0 - 0.052,
        h1 + 0.055,
        v - w - 0.044,
        v + w + 0.044,
        darkRed,
      );
      box(out, 'plank', r + 0.058, r + 0.078, h0, h1, v - w, v + w, glazing);
      box(
        out,
        'timber',
        r + 0.079,
        r + 0.099,
        h0 - 0.025,
        h0 + 0.034,
        v - w - 0.072,
        v + w + 0.081,
        jade,
      );
      if (level > 0) {
        for (const k of [h0 + 0.049, 0.684, h1 - 0.055])
          box(out, 'timber', r + 0.079, r + 0.103, k - 0.024, k + 0.023, v - w, v + w, jade);
        for (const k of [v - w + 0.022, v - 0.008, v + w - 0.022])
          box(
            out,
            'upright',
            r + 0.079,
            r + 0.104,
            h0 + 0.023,
            h1 - 0.023,
            k - 0.027,
            k + 0.027,
            jade,
          );
        if (level > 1)
          for (const k of [v - 0.205, v - 0.144, v + 0.129, v + 0.191])
            box(
              out,
              'upright',
              r + 0.077,
              r + 0.093,
              h0 + 0.038,
              h1 - 0.031,
              k - 0.008,
              k + 0.008,
              green,
            );
      }
    }
  }
}
function rafters(out, level) {
  const n = [0, 11, 16, 23][level],
    { wall, roof } = shape;
  for (const s of [-1, 1]) {
    const v = s > 0 ? wall.front : wall.back;
    box(
      out,
      'timber',
      wall.left - 0.074,
      wall.right + 0.081,
      1.832,
      1.929,
      v - 0.069,
      v + 0.077,
      green,
    );
    for (let i = 0; i < n; i++) {
      const u = -2.524 + (5.048 * (i + 0.5)) / n,
        r = 0.034,
        g = 1.894 + 0.142 * Math.pow(Math.abs(u / roof.half), 4);
      box(
        out,
        'timber',
        u - r,
        u + r,
        g - 0.044,
        g + 0.048,
        s > 0 ? v - 0.208 : -1.645,
        s > 0 ? 1.645 : v + 0.219,
        i % 3 ? umber : jade,
      );
      if (level > 1) {
        const edge = s * 1.651;
        face(
          out,
          'timber',
          [P(u - r, g, edge), P(u, g + r, edge), P(u + r, g, edge), P(u, g - r, edge)],
          i % 2 ? ochre : linen,
          V(0, s),
        );
      }
    }
  }
}
function build(out, level) {
  seat(out, level);
  doorWall(out, level);
  gableWalls(out, level);
  rafters(out, level);
  roof(out, level);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
