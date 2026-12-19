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
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.99 },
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
function seatAndStair(out, level) {
  const { slab, stair, incline, backSeats } = shape;
  box(out, 'stone', -slab.half, slab.half, slab.min, slab.top, slab.back, slab.front, stone[0]);
  box(
    out,
    'tread',
    -slab.half - 0.013,
    slab.half + 0.015,
    slab.top - 0.143,
    slab.top + 0.012,
    slab.back,
    slab.front + 0.026,
    stone[1],
  );
  const up = [0, 1, 0],
    n = level === 0 ? 3 : stair.steps;
  const nodes = level === 0 ? incline.filter((_, i) => i % 3 === 0) : incline;
  for (let j = 0; j < n; j++) {
    const a = stair.outer - ((stair.outer - stair.inner) * (j + 1)) / n,
      b = stair.outer - ((stair.outer - stair.inner) * j) / n;
    for (const [i, { u, y }] of nodes.slice(0, -1).entries()) {
      const s = nodes[i + 1],
        w = s.u,
        f = (j + 1) / n,
        p = y + (stair.top - y) * f,
        q = s.y + (stair.top - s.y) * f;
      const floorA = y - 0.296,
        floorB = s.y - 0.296,
        shade = stone[(i + 2 * j) % stone.length];
      face(
        out,
        'tread',
        [P(u, p, a - 0.009), P(w, q, a - 0.009), P(w, q, b), P(u, p, b)],
        shade,
        up,
      );
      face(
        out,
        'stone',
        [P(u, floorA, b), P(w, floorB, b), P(w, q, b), P(u, p, b)],
        stone[(i + 3 * j + 3) % stone.length],
        V(0, 1),
      );
      if (i === 0 || i === nodes.length - 2) {
        const isLeft = i === 0,
          h = isLeft ? u : w,
          low = isLeft ? floorA : floorB,
          high = isLeft ? p : q;
        face(
          out,
          'stone',
          [P(h, low, a - 0.009), P(h, low, b), P(h, high, b), P(h, high, a - 0.009)],
          stone[(j + 1) % stone.length],
          V(isLeft ? -1 : 1, 0),
        );
      }
    }
  }
  const back = -1.201;
  for (const [i, { u, y }] of backSeats.slice(0, -1).entries()) {
    const s = backSeats[i + 1],
      base = slab.min;
    face(
      out,
      'stone',
      [P(u, base, back), P(s.u, base, back), P(s.u, s.y, back), P(u, y, back)],
      stone[i % stone.length],
      V(0, -1),
    );
    face(
      out,
      'tread',
      [P(u, y, back), P(s.u, s.y, back), P(s.u, s.y, back + 0.217), P(u, y, back + 0.217)],
      stone[(i + 2) % stone.length],
      up,
    );
  }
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
    const count = [0, 16, 23, 30][level];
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
    const x = end * (half - 0.03),
      f = point(end, 0, 1)[1] - 0.121,
      r = point(end, 1, 1)[1] - 0.052;
    face(
      out,
      'plank',
      [P(x, f, -depth + 0.047), P(x, f, depth - 0.047), P(end * (half - 0.108), r, 0)],
      darkRed,
      V(end, 0),
    );
    if (level > 1)
      for (let i = 1; i < 14; i++) {
        const d = -depth + 0.12 + ((depth * 2 - 0.24) * i) / 14,
          h = r - (r - f) * Math.abs(d / depth) - 0.084;
        const x = end * (half - 0.029 - (0.069 * (h - f)) / (r - f));
        face(
          out,
          'upright',
          [
            P(x, f + 0.018, d - 0.018),
            P(x, f + 0.018, d + 0.018),
            P(x, h, d + 0.017),
            P(x, h, d - 0.018),
          ],
          red,
          V(end, 0),
        );
      }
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
function roundel(out, u, y, r, d, level) {
  const n = [0, 9, 14, 20][level];
  const disc = (c, z, rad, start, sweep, color, v) => {
    for (let i = 0; i < n; i++) {
      const a = start + (sweep * i) / n,
        b = start + (sweep * (i + 1)) / n;
      face(
        out,
        'paint',
        [
          P(c, z, v),
          P(c + rad * Math.cos(a), z + rad * Math.sin(a), v),
          P(c + rad * Math.cos(b), z + rad * Math.sin(b), v),
        ],
        color,
        V(0, 1),
      );
    }
  };
  disc(u, y, r, 0, Math.PI * 2, rust, d);
  disc(u, y, r, 0.39, Math.PI, navy, d + 0.0028);
  disc(u + r * 0.442, y + r * 0.181, r * 0.479, 0.39, Math.PI, linen, d + 0.0056);
  disc(u - r * 0.442, y - r * 0.181, r * 0.479, 0.39 + Math.PI, Math.PI, navy, d + 0.0056);
}
function doors(out, level) {
  const { posts, portal } = shape,
    { near, far, base, head } = portal;
  for (const [i, a] of posts.slice(0, -1).entries()) {
    const b = posts[i + 1],
      mid = (a + b) / 2;
    for (const side of [-1, 1]) {
      const x = side < 0 ? a + 0.095 : mid + 0.014,
        w = side < 0 ? mid - 0.014 : b - 0.097;
      box(
        out,
        'plank',
        x,
        w,
        base,
        head,
        far,
        near,
        cedar[(i * 2 + (side > 0 ? 1 : 0)) % cedar.length],
      );
      if (level > 0) {
        const count = [0, 3, 5, 6][level];
        for (let i = 0; i < count; i++) {
          const l = x + ((w - x) * i) / count,
            r = x + ((w - x) * (i + 1)) / count;
          box(
            out,
            'plank',
            l + 0.004,
            r - 0.005,
            base + 0.026,
            head - 0.031,
            near + 0.001,
            near + 0.015,
            cedar[(i * 3 + 2) % cedar.length],
          );
        }
        for (const y of [base + 0.159, head - 0.165])
          box(
            out,
            'timber',
            x + 0.031,
            w - 0.032,
            y - 0.036,
            y + 0.035,
            far - 0.031,
            far + 0.007,
            darkRed,
          );
        if (level > 1) {
          const u = mid + side * 0.041;
          box(out, 'timber', u - 0.023, u + 0.023, 1.042, 1.104, near + 0.022, near + 0.079, black);
        }
      }
    }
    box(out, 'plank', mid - 0.019, mid + 0.019, base, head, far - 0.027, far + 0.015, darkRed);
    if (level > 0) roundel(out, mid, 1.331, 0.239, near + 0.026, level);
  }
}
function frame(out, level) {
  const { posts, gradeFooting, slab, portal } = shape;
  const top = 2.486;
  for (const [i, u] of posts.entries()) {
    const x = level === 0 ? 0.151 : 0.132;
    box(
      out,
      'tread',
      u - x - 0.059,
      u + x + 0.061,
      slab.top - 0.037,
      slab.top + 0.099,
      0.143,
      0.556,
      stone[i % stone.length],
    );
    box(out, 'upright', u - x, u + x, slab.top + 0.099, top, 0.169, 0.512, i % 3 ? red : darkRed);
    const { v, y } = gradeFooting[i],
      g = Math.max(slab.top, y);
    box(
      out,
      'tread',
      u - 0.216,
      u + 0.216,
      g - 0.145,
      g + 0.111,
      v - 0.212,
      v + 0.211,
      stone[(i + 2) % stone.length],
    );
    box(out, 'upright', u - x, u + x, g + 0.111, top, v - 0.102, v + 0.1, red);
  }
  const half = slab.half;
  for (const v of [-1.063, 0.353]) {
    box(
      out,
      'timber',
      -half - 0.083,
      half + 0.083,
      portal.head - 0.05,
      portal.head + 0.065,
      v - 0.182,
      v + 0.184,
      darkRed,
    );
    box(out, 'timber', -half - 0.16, half + 0.16, 2.433, 2.553, v - 0.171, v + 0.171, green);
  }
  for (const u of posts) {
    box(out, 'timber', u - 0.192, u + 0.193, 2.479, 2.587, 0.34, 0.899, green);
    if (level > 0) {
      box(out, 'timber', u - 0.24, u + 0.238, 2.532, 2.623, 0.326, 1.019, jade);
      box(out, 'timber', u - 0.146, u + 0.136, 2.552, 2.611, 1.018, 1.036, ochre);
    }
  }
  const count = [0, 14, 21, 29][level];
  for (const s of [-1, 1])
    for (let i = 0; i < count; i++) {
      const u = -3.174 + (6.348 * (i + 0.5)) / count,
        r = 0.038;
      const y = 2.538 + 0.151 * Math.pow(Math.abs(u / 3.21), 4);
      box(
        out,
        'timber',
        u - r,
        u + r,
        y - 0.035,
        y + 0.058,
        s > 0 ? 0.254 : -1.573,
        s > 0 ? 1.573 : -0.844,
        i % 3 ? darkRed : green,
      );
      if (level > 1) {
        const v = s * 1.579;
        face(
          out,
          'paint',
          [P(u - r, y, v), P(u, y + r, v), P(u + r, y, v), P(u, y - r, v)],
          i % 3 ? ochre : jade,
          V(0, s),
        );
      }
    }
  for (const side of [-1, 1]) {
    const u = side * 2.732;
    box(out, 'timber', u - 0.099, u + 0.098, 2.425, 2.563, -1.282, 0.62, darkRed);
    if (level > 0) box(out, 'timber', u - 0.156, u + 0.156, 2.541, 2.64, -1.217, 0.727, green);
  }
}
function build(out, level) {
  seatAndStair(out, level);
  frame(out, level);
  doors(out, level);
  roof(out, level);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
