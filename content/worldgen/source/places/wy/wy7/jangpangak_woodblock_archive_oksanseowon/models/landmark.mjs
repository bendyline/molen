import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  board: { slot: 'wall', graph: 'wood_vertical', roughness: 0.97 },
  frame: { slot: 'trim', graph: 'wood_vertical', roughness: 0.96 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.95 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.98 },
  base: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  footing: { slot: 'trim', graph: 'stone_granite', roughness: 0.98 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.97 },
};
const { axis, front, shape } = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const V = (u, v) => P(u, 0, v);
const F = { P };
const wood = rgb('9f704a'),
  golden = rgb('bc8a5d'),
  dark = rgb('5e4735'),
  beam = rgb('725338'),
  light = rgb('bda98a'),
  shade = rgb('45372d'),
  pale = rgb('d8cdb0'),
  charcoal = rgb('35372e'),
  rim = rgb('556252'),
  letters = rgb('d6c5a5');
const tiles = ['565e69', '626a77', '69727d', '52606e', '5e6874'].map(rgb);
const tileEnds = ['d5d3c6', 'dad6c7', 'c4bfaf', 'ddd6c4'].map(rgb);
const stone = ['afa084', 'a89b80', '958b78', 'beb19a', '887b64'].map(rgb);
const planks = ['b0835c', 'bc8d62', 'af7d54', 'a67955', 'c79769', 'b38663', 'a57e5b'].map(rgb);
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
function stones(out, level) {
  const { patio, deck, bearings, rearBand } = shape;
  box(
    out,
    'base',
    -patio.half,
    patio.half,
    patio.min,
    patio.top,
    patio.back,
    patio.front,
    stone[0],
  );
  // The photo shows the small fitted pad under the building and discrete pier seats.
  // The higher site and courtyard retaining walls stay outside this structure.
  const count = [0, 10, 16, 21][level];
  for (let i = 0; i < count; i++) {
    const a = -patio.half + (2 * patio.half * i) / count,
      b = -patio.half + (2 * patio.half * (i + 1)) / count;
    const t = patio.front - 0.128 + (i % 3) * 0.015,
      y = patio.top - 0.177 + (i % 5) * 0.017;
    box(
      out,
      'footing',
      a + 0.017,
      b - 0.022,
      y,
      patio.top - 0.006 + (i % 3) * 0.018,
      t,
      patio.front - 0.002,
      stone[i % stone.length],
    );
  }
  for (const [i, { u, v, grade }] of bearings.entries()) {
    const edge = patio.top + 0.056 + (i % 3) * 0.014,
      w = 0.178 + (i % 3) * 0.017;
    const seat = v > 0 ? edge : Math.max(grade + 0.084, edge);
    box(
      out,
      'footing',
      u - w,
      u + w,
      Math.min(patio.top - 0.033, grade - 0.119),
      seat,
      v - w - 0.013,
      v + w + 0.029,
      stone[(i + 2) % stone.length],
    );
    box(
      out,
      'frame',
      u - 0.118,
      u + 0.118,
      seat,
      shape.wall.ceiling + 0.044,
      v - 0.106,
      v + 0.106,
      i % 3 ? wood : beam,
    );
  }
  box(out, 'timber', -deck.half, deck.half, deck.bottom, deck.y, deck.back, deck.front, beam, true);
  box(
    out,
    'plaster',
    -deck.half + 0.082,
    deck.half - 0.079,
    0.047,
    rearBand,
    deck.back - 0.095,
    deck.back + 0.121,
    light,
  );
}
const roofStops = (level) =>
  level === 0
    ? { us: [-1, -0.54, 0.54, 1], ts: [0, 0.473, 1] }
    : {
        us: [-1, -0.874, -0.642, -0.29, 0, 0.29, 0.642, 0.874, 1],
        ts: [0, 0.213, 0.422, 0.647, 0.834, 1],
      };
function yAt(t, u) {
  const { eaves, ridge, endRise } = shape.roof;
  return (
    eaves +
    (ridge - eaves) * t * (0.58 + 0.42 * t) +
    endRise * Math.pow(Math.abs(u), 4) * (1 - 0.46 * t)
  );
}
/** The boarded underside of the roof over a point of the plan, on the flat panels it is drawn with. */
function lining(level, x, v) {
  const { half, depth } = shape.roof,
    { us, ts } = roofStops(level);
  const over = (t) => {
    const reach = half - 0.709 * t,
      j = Math.max(
        1,
        us.findIndex((u) => u * reach >= x),
      ),
      [a, b] = [us[j - 1], us[j]];
    return yAt(t, a) + ((yAt(t, b) - yAt(t, a)) * (x / reach - a)) / (b - a);
  };
  const t = 1 - Math.abs(v) / depth,
    k = Math.max(
      1,
      ts.findIndex((q) => q >= t),
    ),
    [a, b] = [ts[k - 1], ts[k]];
  return over(a) + ((over(b) - over(a)) * (t - a)) / (b - a) - 0.084;
}
function roof(out, level) {
  const { half, depth, ridge } = shape.roof;
  const { us, ts } = roofStops(level);
  const up = [0, 1, 0],
    down = [0, -1, 0];
  const point = (u, t, s, dy = 0) => P(u * (half - 0.709 * t), yAt(t, u) + dy, s * depth * (1 - t));
  for (const side of [-1, 1]) {
    for (const [i, u] of us.slice(0, -1).entries()) {
      const w = us[i + 1];
      for (const [j, t] of ts.slice(0, -1).entries()) {
        const q = ts[j + 1];
        face(
          out,
          'tile',
          [point(u, t, side), point(w, t, side), point(w, q, side), point(u, q, side)],
          tiles[(i + j * 2) % tiles.length],
          up,
        );
        face(
          out,
          'timber',
          [
            point(u, t, side, -0.084),
            point(w, t, side, -0.084),
            point(w, q, side, -0.084),
            point(u, q, side, -0.084),
          ],
          dark,
          down,
        );
      }
      face(
        out,
        'tile',
        [
          point(u, 0, side),
          point(w, 0, side),
          point(w, 0, side, -0.094),
          point(u, 0, side, -0.094),
        ],
        tiles[1],
        V(0, side),
      );
    }
    for (const [i, u] of us.slice(0, -1).entries()) {
      const w = us[i + 1];
      face(
        out,
        'timber',
        [
          point(u, 0.023, side, -0.078),
          point(w, 0.023, side, -0.078),
          point(w, 0.023, side, -0.164),
          point(u, 0.023, side, -0.164),
        ],
        beam,
        V(0, side),
      );
    }
    const count = [0, 17, 25, 34][level];
    for (let i = 0; i < count; i++) {
      const u = -0.964 + (1.928 * (i + 0.5)) / count,
        r = 0.425 / count,
        cap = 0.052 + ((i * 3) % 5) * 0.004;
      for (const [j, t] of ts.slice(0, -1).entries()) {
        const q = ts[j + 1],
          tone = tiles[(i + j) % tiles.length];
        for (const [a, h, b, k] of [
          [u - r, 0.005, u, cap],
          [u, cap, u + r, 0.005],
        ])
          face(
            out,
            'tile',
            [
              point(a, t, side, h),
              point(b, t, side, k),
              point(b, q, side, k),
              point(a, q, side, h),
            ],
            tone,
            up,
          );
      }
      const x = u * half,
        y = yAt(0, u) + 0.006,
        v = side * (depth - 0.003),
        n = level === 1 ? 4 : 8,
        rx = 0.091 + (i % 4) * 0.002;
      for (let j = 0; j < n; j++) {
        const a = (j * Math.PI * 2) / n,
          b = ((j + 1) * Math.PI * 2) / n;
        face(
          out,
          'tile',
          [
            P(x, y, v),
            P(x + rx * Math.cos(a), y + 0.061 * Math.sin(a), v),
            P(x + rx * Math.cos(b), y + 0.061 * Math.sin(b), v),
          ],
          tileEnds[(i + 2) % tileEnds.length],
          V(0, side),
        );
      }
    }
    for (const end of [-1, 1]) {
      // A separately raised end crest sits above each exposed corner.
      const range = [0.675, 0.754, 0.832, 0.918, 0.989];
      for (const [i, u] of range.slice(0, -1).entries()) {
        const w = range[i + 1],
          height = (n) => 0.101 + 0.202 * Math.pow((n - 0.674) / 0.315, 3);
        face(
          out,
          'tile',
          [
            point(end * u, 0.105, side, height(u)),
            point(end * w, 0.105, side, height(w)),
            point(end * w, 0.064, side, height(w)),
            point(end * u, 0.064, side, height(u)),
          ],
          tiles[0],
          up,
        );
        face(
          out,
          'tile',
          [
            point(end * u, 0.064, side, height(u)),
            point(end * w, 0.064, side, height(w)),
            point(end * w, 0.064, side, 0.025),
            point(end * u, 0.064, side, 0.025),
          ],
          tiles[4],
          V(0, side),
        );
      }
      const last = 0.988,
        h = heightForEnd(last),
        x = end * last * (half - 0.709 * 0.09),
        z = side * depth * 0.91;
      if (level > 1)
        face(
          out,
          'tile',
          [
            P(x - 0.06, h - 0.147, z),
            P(x + 0.063, h - 0.147, z),
            P(x + 0.037, h + 0.042, z),
            P(x - 0.041, h + 0.061, z),
          ],
          tiles[4],
          V(0, side),
        );
      function heightForEnd(u) {
        return yAt(0.09, u) + 0.271;
      }
    }
  }
  for (const end of [-1, 1])
    for (const side of [-1, 1])
      for (const [i, t] of ts.slice(0, -1).entries()) {
        const q = ts[i + 1];
        face(
          out,
          'tile',
          [
            point(end, t, side),
            point(end, q, side),
            point(end, q, side, -0.107),
            point(end, t, side, -0.107),
          ],
          tiles[0],
          V(end, 0),
        );
      }
  const ridgeCuts = level === 0 ? [-1, 0, 1] : [-1, -0.851, -0.59, -0.27, 0, 0.27, 0.59, 0.851, 1];
  for (const [i, u] of ridgeCuts.slice(0, -1).entries()) {
    const w = ridgeCuts[i + 1],
      x = half - 0.709,
      y = (n) => ridge + 0.139 * Math.pow(Math.abs(n), 4);
    face(
      out,
      'tile',
      [
        P(u * x, y(u) + 0.141, -0.092),
        P(w * x, y(w) + 0.141, -0.092),
        P(w * x, y(w) + 0.141, 0.092),
        P(u * x, y(u) + 0.141, 0.092),
      ],
      tiles[1],
      up,
    );
    for (const side of [-1, 1])
      face(
        out,
        'tile',
        [
          P(u * x, y(u) - 0.12, side * 0.119),
          P(w * x, y(w) - 0.12, side * 0.119),
          P(w * x, y(w) + 0.141, side * 0.092),
          P(u * x, y(u) + 0.141, side * 0.092),
        ],
        tiles[0],
        V(0, side),
      );
  }
  for (const end of [-1, 1]) {
    const x = end * (half - 0.709),
      y = ridge + 0.139;
    face(
      out,
      'tile',
      [P(x, y - 0.12, -0.119), P(x, y - 0.12, 0.119), P(x, y + 0.141, 0.092), P(x, y + 0.141, -0.092)],
      tiles[1],
      V(end, 0),
    );
  }
}
/** The walls over the wall head, up to the boarded underside of the roof. */
function upperWalls(out, level) {
  const { half, front: d, back, ceiling } = shape.wall,
    { depth } = shape.roof,
    { us, ts } = roofStops(level);
  const x = half - 0.058,
    foot = ceiling - 0.06,
    [near, far] = [d - 0.02, back + 0.02];
  const inside = ts.map((t) => depth * (1 - t));
  const stops = [near, ...inside.filter((v) => v < near), far, ...inside.filter((v) => v > 0 && -v > far).map((v) => -v)].sort(
    (a, b) => b - a,
  );
  for (const side of [-1, 1])
    for (const [i, a] of stops.slice(0, -1).entries()) {
      const b = stops[i + 1];
      face(
        out,
        'plaster',
        [
          P(side * x, foot, a),
          P(side * x, foot, b),
          P(side * x, lining(level, x, b), b),
          P(side * x, lining(level, x, a), a),
        ],
        pale,
        V(side, 0),
      );
    }
  for (const v of [near, far]) {
    const reach = shape.roof.half - 0.709 * (1 - Math.abs(v) / depth);
    const across = [-x, ...us.map((u) => u * reach).filter((u) => Math.abs(u) < x), x];
    for (const [i, a] of across.slice(0, -1).entries()) {
      const b = across[i + 1];
      face(
        out,
        'timber',
        [P(a, foot, v), P(b, foot, v), P(b, lining(level, b, v), v), P(a, lining(level, a, v), v)],
        dark,
        V(0, Math.sign(v)),
      );
    }
  }
}
function woodWall(out, level) {
  const { half, front: d, back, base, ceiling } = shape.wall;
  const deck = shape.deck.y;
  const bay = shape.posts;
  box(out, 'board', -half, half, base, ceiling, back, d, wood);
  box(out, 'plaster', -half + 0.019, half - 0.021, 1.533, ceiling, d + 0.009, d + 0.026, pale);
  for (const side of [-1, 1]) {
    const [a, b] = side > 0 ? [half + 0.002, half + 0.019] : [-half - 0.019, -half - 0.002];
    box(out, 'plaster', a, b, 1.741, ceiling, back + 0.019, d - 0.029, pale);
    box(out, 'timber', a - 0.04, b + 0.04, 2.63, 2.706, back - 0.025, d + 0.032, beam);
    box(out, 'timber', a - 0.037, b + 0.039, 1.692, 1.746, back + 0.003, d - 0.019, beam);
    const count = [0, 8, 13, 17][level];
    for (let i = 0; i < count; i++) {
      const start = back + 0.029 + ((d - back - 0.067) * i) / count,
        end = back + 0.029 + ((d - back - 0.067) * (i + 1)) / count;
      const bottom = Math.max(base, shape.rearBand - (start - back) * 0.31);
      box(
        out,
        'board',
        a - 0.007,
        b + 0.007,
        bottom,
        1.695,
        start + 0.002,
        end - 0.006,
        planks[(i * 11 + 4) % planks.length],
      );
    }
  }
  box(
    out,
    'board',
    -half + 0.024,
    half - 0.023,
    shape.rearBand,
    ceiling,
    back - 0.021,
    back - 0.004,
    beam,
  );
  if (level > 0) {
    const count = [0, 12, 27, 36][level];
    for (let i = 0; i < count; i++) {
      const a = -half + 0.018 + ((half * 2 - 0.036) * i) / count,
        b = -half + 0.018 + ((half * 2 - 0.035) * (i + 1)) / count;
      box(
        out,
        'board',
        a + 0.004,
        b - 0.004,
        shape.rearBand + 0.001,
        ceiling - 0.028,
        back - 0.029,
        back - 0.022,
        planks[(i * 3 + 1) % planks.length],
      );
    }
  }
  for (const [i, a] of bay.slice(0, -1).entries()) {
    const b = bay[i + 1],
      l = a + 0.102,
      r = b - 0.103,
      c = (a + b) / 2;
    if (i !== 1) {
      box(out, 'board', l, r, deck + 0.034, 1.564, d + 0.008, d + 0.034, wood);
      const count = [0, 7, 13, 17][level];
      for (let j = 0; j < count; j++) {
        const e = l + ((r - l) * j) / count,
          f = l + ((r - l) * (j + 1)) / count;
        box(
          out,
          'board',
          e + 0.004,
          f - 0.005,
          deck + 0.031,
          1.562,
          d + 0.034,
          d + 0.044,
          planks[(j * 3 + i * 2) % planks.length],
        );
      }
      box(out, 'timber', l - 0.034, r + 0.034, 0.846, 0.915, d + 0.046, d + 0.064, beam);
      lattice(out, c, 1.579, 2.388, 0.722, false, level);
    } else {
      box(out, 'board', l, r, deck + 0.03, 2.527, d + 0.028, d + 0.045, wood);
      lattice(out, c, deck + 0.092, 2.358, 0.578, true, level);
    }
    box(
      out,
      'timber',
      l - 0.097,
      r + 0.103,
      deck + 0.002,
      deck + 0.108,
      d - 0.031,
      d + 0.129,
      dark,
    );
    box(out, 'timber', l - 0.102, r + 0.103, 1.419, 1.511, back - 0.044, back - 0.03, dark);
  }
  for (const s of [-1, 1]) {
    const v = s > 0 ? d : back;
    box(out, 'timber', -half - 0.097, half + 0.097, 2.487, 2.702, v - 0.144, v + 0.139, beam);
    box(out, 'timber', -half - 0.185, half + 0.182, 2.615, 2.712, v - 0.235, v + 0.229, dark);
    const count = [0, 15, 22, 31][level];
    for (let i = 0; i < count; i++) {
      const u = -3.436 + (6.872 * (i + 0.5)) / count;
      const y = 2.566 + 0.19 * Math.pow(Math.abs(u / 3.47), 4),
        r = 0.039;
      box(
        out,
        'timber',
        u - r,
        u + r,
        y - 0.036,
        y + 0.066,
        s > 0 ? v - 0.26 : -2.2,
        s > 0 ? 2.203 : v + 0.22,
        beam,
      );
      if (level > 1)
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3,
            b = ((k + 1) * Math.PI) / 3,
            edge = s * 2.209;
          face(
            out,
            'timber',
            [
              P(u, y, edge),
              P(u + r * Math.cos(a), y + r * Math.sin(a), edge),
              P(u + r * Math.cos(b), y + r * Math.sin(b), edge),
            ],
            light,
            V(0, s),
          );
        }
    }
  }
}
function lattice(out, c, y0, y1, half, door, level) {
  const d = shape.wall.front + 0.055,
    left = c - half,
    right = c + half,
    low = door ? y0 + 0.335 : y0;
  box(out, 'frame', left - 0.046, right + 0.046, y0 - 0.065, y1 + 0.072, d - 0.04, d + 0.031, beam);
  box(out, 'board', left, right, y0, y1, d + 0.032, d + 0.042, door ? golden : shade);
  if (level > 0) {
    box(
      out,
      'board',
      left + 0.014,
      right - 0.014,
      low,
      y1 - 0.032,
      d + 0.045,
      d + 0.054,
      door ? pale : shade,
    );
    const count = level === 1 ? 11 : level === 2 ? 18 : 24;
    for (let i = 0; i <= count; i++) {
      const u = left + ((right - left) * i) / count,
        w = i === count / 2 ? 0.024 : 0.01;
      box(
        out,
        'frame',
        u - w,
        u + w,
        door ? y0 : low,
        y1,
        d + 0.049,
        d + 0.08,
        i === count / 2 ? beam : dark,
      );
    }
    for (const f of door
      ? [0.06, 0.23, 0.508, 0.572, 0.741, 0.806, 0.931]
      : [0.071, 0.179, 0.287, 0.397, 0.499, 0.62, 0.731, 0.841, 0.944])
      box(
        out,
        'timber',
        left,
        right,
        low + (y1 - low) * f - 0.01,
        low + (y1 - low) * f + 0.01,
        d + 0.055,
        d + 0.09,
        beam,
      );
  }
  for (const h of [y0 + 0.025, y1 - 0.023])
    box(out, 'timber', left - 0.025, right + 0.025, h - 0.028, h + 0.029, d + 0.042, d + 0.1, beam);
}
function plaque(out, level) {
  const d = shape.wall.front + 0.392,
    y = 2.301,
    h = 0.263,
    L = 0.718;
  box(out, 'timber', -L, L, y, y + h, d - 0.04, d + 0.027, rim);
  box(
    out,
    'board',
    -L + 0.039,
    L - 0.039,
    y + 0.025,
    y + h - 0.025,
    d + 0.029,
    d + 0.035,
    charcoal,
  );
  if (level < 2) return;
  // The original calligraphy reads Munjip Pangak, from right to left.
  const texts = [
    [
      [
        [0.14, 0.12],
        [0.14, 0.85],
        [0.39, 0.85],
        [0.39, 0.58],
        [0.14, 0.58],
      ],
      [
        [0.16, 0.71],
        [0.38, 0.72],
      ],
      [
        [0.52, 0.87],
        [0.52, 0.6],
        [0.8, 0.6],
        [0.8, 0.86],
        [0.52, 0.87],
      ],
      [
        [0.55, 0.735],
        [0.8, 0.735],
      ],
      [
        [0.8, 0.6],
        [0.8, 0.139],
        [0.705, 0.1],
      ],
      [
        [0.52, 0.592],
        [0.405, 0.487],
        [0.625, 0.503],
        [0.49, 0.399],
        [0.35, 0.34],
      ],
      [
        [0.449, 0.48],
        [0.59, 0.393],
        [0.68, 0.337],
      ],
      [
        [0.42, 0.324],
        [0.42, 0.212],
        [0.59, 0.212],
        [0.59, 0.322],
        [0.42, 0.324],
      ],
    ],
    [
      [
        [0.24, 0.878],
        [0.233, 0.142],
      ],
      [
        [0.116, 0.622],
        [0.389, 0.615],
      ],
      [
        [0.23, 0.556],
        [0.122, 0.393],
      ],
      [
        [0.245, 0.56],
        [0.383, 0.478],
      ],
      [
        [0.57, 0.85],
        [0.82, 0.865],
      ],
      [
        [0.583, 0.835],
        [0.519, 0.533],
        [0.46, 0.31],
        [0.421, 0.193],
      ],
      [
        [0.53, 0.57],
        [0.805, 0.567],
        [0.739, 0.395],
        [0.631, 0.253],
        [0.515, 0.165],
      ],
      [
        [0.566, 0.515],
        [0.666, 0.354],
        [0.814, 0.221],
      ],
    ],
    [
      [
        [0.39, 0.867],
        [0.26, 0.651],
        [0.156, 0.579],
      ],
      [
        [0.367, 0.8],
        [0.342, 0.549],
      ],
      [
        [0.58, 0.877],
        [0.518, 0.735],
      ],
      [
        [0.347, 0.65],
        [0.766, 0.66],
      ],
      [
        [0.306, 0.572],
        [0.748, 0.577],
      ],
      [
        [0.314, 0.475],
        [0.752, 0.489],
      ],
      [
        [0.328, 0.39],
        [0.787, 0.403],
      ],
      [
        [0.194, 0.324],
        [0.805, 0.334],
      ],
      [
        [0.507, 0.418],
        [0.492, 0.128],
      ],
      [
        [0.484, 0.304],
        [0.372, 0.222],
        [0.198, 0.145],
      ],
      [
        [0.527, 0.301],
        [0.668, 0.216],
        [0.811, 0.157],
      ],
    ],
    [
      [
        [0.474, 0.891],
        [0.559, 0.765],
      ],
      [
        [0.191, 0.708],
        [0.806, 0.705],
      ],
      [
        [0.6, 0.666],
        [0.551, 0.463],
        [0.405, 0.286],
        [0.214, 0.161],
      ],
      [
        [0.344, 0.624],
        [0.419, 0.468],
        [0.548, 0.336],
        [0.787, 0.18],
      ],
    ],
  ];
  for (const [i, glyph] of texts.entries())
    for (const stroke of glyph)
      for (let j = 1; j < stroke.length; j++) {
        const [a, b] = stroke[j - 1],
          [c, e] = stroke[j];
        const x = -0.676 + (i + a) * 0.328,
          w = -0.676 + (i + c) * 0.328,
          z = y + 0.029 + b * 0.201,
          k = y + 0.029 + e * 0.201,
          n = Math.hypot(w - x, k - z);
        const dx = ((z - k) * 0.0067) / n,
          dy = ((w - x) * 0.0067) / n;
        face(
          out,
          'timber',
          [
            P(x - dx, z - dy, d + 0.038),
            P(w - dx, k - dy, d + 0.038),
            P(w + dx, k + dy, d + 0.038),
            P(x + dx, z + dy, d + 0.038),
          ],
          letters,
          V(0, 1),
        );
      }
}
function build(out, level) {
  stones(out, level);
  woodWall(out, level);
  upperWalls(out, level);
  roof(out, level);
  plaque(out, level);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
