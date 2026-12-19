import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  post: { slot: 'trim', graph: 'wood_vertical', roughness: 0.95 },
  plank: { slot: 'door', graph: 'wood_vertical', roughness: 0.95 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.96 },
  rock: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  stone: { slot: 'trim', graph: 'stone_granite', roughness: 0.98 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.96 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.98 },
  shade: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.98 },
};
const { axis, front, shape } = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const light = rgb('d0c4a7');
const timber = rgb('9b5250');
const dark = rgb('694037');
const black = rgb('3d3930');
const stone = rgb('ae9e80');
const tile = ['596675', '616d7c', '666e7c', '646d76', '636b79', '5f6977'].map(rgb);
const boards = ['a1514e', '9e5751', 'ad574f', '9f5350', '92534b', 'a55551', 'a25853'].map(rgb);
function box(out, F, slot, a, b, y, z, v, w, c, bottom = false) {
  if (b - a < 0.006 || z - y < 0.006 || w - v < 0.006) return;
  fbox(out, slot, F, a, b, y, z, v, w, c, { bottom });
}
function face(out, slot, ps, tone, normal) {
  const [a, b, c] = ps;
  const u = b.map((v, i) => v - a[i]),
    v = c.map((x, i) => x - a[i]);
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const flip = n.reduce((s, x, i) => s + x * normal[i], 0) < 0;
  if (ps.length === 3) tri(out, slot, a, ...(flip ? [c, b] : [b, c]), tone);
  else quad4(out, slot, a, ...(flip ? [ps[3], c, b] : [b, c, ps[3]]), tone);
}
function slope(F, u, t, side) {
  const lift = F.mode === 'wing' ? 0.187 : F.mode === 'front' ? 0.233 : 0.038;
  const y =
    F.eaves +
    (F.ridge - F.eaves) * t * (0.49 + 0.51 * t) +
    lift * Math.pow(Math.abs(u), 4) * (1 - 0.44 * t);
  return [u * (F.L - F.hip * t), y, side * F.W * (1 - t)];
}
function roof(out, F, level) {
  const { L, W, eaves, mode } = F;
  const ts = level === 0 ? [0, 0.415, 1] : [0, 0.241, 0.514, 0.762, 1];
  const xs =
    level === 0 ? [-1, -0.577, 0.577, 1] : [-1, -0.875, -0.632, -0.31, 0.31, 0.632, 0.875, 1];
  const A = (x, t, s) => F.P(...slope(F, x, t, s));
  for (const side of [-1, 1]) {
    for (const [i, t] of ts.slice(0, -1).entries()) {
      const b = ts[i + 1];
      for (const [j, x] of xs.slice(0, -1).entries()) {
        const y = xs[j + 1];
        face(
          out,
          'tile',
          [A(x, t, side), A(y, t, side), A(y, b, side), A(x, b, side)],
          tile[(i + j) % tile.length],
          [0, 1, 0],
        );
      }
    }
    for (const [i, x] of xs.slice(0, -1).entries()) {
      const [a, y, b] = slope(F, x, 0, side),
        [c, w, d] = slope(F, xs[i + 1], 0, side);
      if (level > 1)
        face(
          out,
          'tile',
          [F.P(a, y, b), F.P(c, w, d), F.P(c, w - 0.052, d), F.P(a, y - 0.052, b)],
          tile[2],
          F.V(0, side),
        );
      face(
        out,
        'timber',
        [
          F.P(a, y - 0.041, b),
          F.P(c, w - 0.041, d),
          F.P(c, w - 0.171, d * 0.92),
          F.P(a, y - 0.171, b * 0.92),
        ],
        dark,
        [0, -1, 0],
      );
    }
  }
  for (const side of [-1, 1]) {
    for (const [i, t] of ts.slice(0, -1).entries()) {
      const b = ts[i + 1];
      const vertices = [A(side, t, -1), A(side, t, 1), A(side, b, 1)];
      if (b !== 1) vertices.push(A(side, b, -1));
      const gable = mode === 'wing';
      face(
        out,
        gable ? 'plank' : 'tile',
        vertices,
        gable ? boards[(i + 3) % boards.length] : tile[1],
        gable ? F.V(side, 0) : [0, 1, 0],
      );
      if (level > 1) {
        const lining = vertices.map(([u, y, v]) => [u, y - 0.048, v]);
        face(out, 'timber', lining, dark, gable ? F.V(-side, 0) : [0, -1, 0]);
        if (gable)
          for (const [j, point] of vertices.entries()) {
            const next = (j + 1) % vertices.length;
            face(
              out,
              'tile',
              [point, vertices[next], lining[next], lining[j]],
              tile[1],
              F.V(side, 0),
            );
          }
      }
      if (gable) {
        for (const edge of [-1, 1]) {
          const rim = (u, y, d) => F.P(u * side, y, d);
          const [a, y, d] = slope(F, 1, t, edge),
            [c, z, f] = slope(F, 1, b, edge);
          face(
            out,
            'tile',
            [
              rim(a, y + 0.032, d),
              rim(c, z + 0.032, f),
              rim(c + 0.015, z - 0.113, f),
              rim(a + 0.015, y - 0.113, d),
            ],
            tile[1],
            F.V(side, 0),
          );
        }
      }
    }
    if (mode !== 'wing') continue;
    const [a, y] = slope(F, side, 0, 1),
      [b, z] = slope(F, side, 1, 1);
    const X = a * 0.925;
    for (const d of [-1, 1]) {
      const rim = F.P(X, y - 0.14, d * W * 0.91),
        peak = F.P(b * 0.956, z - 0.194, 0);
      face(
        out,
        'plank',
        [F.P(X, eaves - 0.35, 0), F.P(X, eaves - 0.35, d * W * 0.91), rim, peak],
        dark,
        F.V(side, 0),
      );
    }
  }
  const edge = 0.105,
    Lr = L - F.hip;
  for (const [i, x] of xs.slice(0, -1).entries()) {
    const q = xs[i + 1];
    const cap = (u, h, d) => F.P(u * (Lr + 0.041), slope(F, u, 1, 1)[1] + h, d);
    for (const s of [-1, 1])
      face(
        out,
        'tile',
        [
          cap(x, -0.052, s * edge),
          cap(q, -0.052, s * edge),
          cap(q, 0.122, s * edge),
          cap(x, 0.122, s * edge),
        ],
        tile[1],
        F.V(0, s),
      );
    face(
      out,
      'tile',
      [cap(x, 0.122, -edge), cap(q, 0.122, -edge), cap(q, 0.122, edge), cap(x, 0.122, edge)],
      tile[1],
      [0, 1, 0],
    );
  }
  box(
    out,
    F,
    'timber',
    -L + 0.061,
    L - 0.061,
    eaves - 0.175,
    eaves - 0.146,
    -W * 0.943,
    W * 0.943,
    dark,
    true,
  );
}
function rolls(out, F, level) {
  const { L, W, mode } = F;
  if (level === 0 || (level === 1 && mode !== 'wing')) return;
  const n = Math.ceil((2 * L) / [1, 1.35, 0.51, 0.281][level]);
  for (const s of [-1, 1]) {
    for (let i = 1; i < n; i++) {
      const x = (2 * i) / n - 1,
        [u, y, v] = slope(F, x, 0, s);
      const a = Math.min(v * 0.735, v * 0.965),
        b = Math.max(v * 0.735, v * 0.965);
      box(out, F, 'timber', u - 0.07, u + 0.07, y - 0.17, y - 0.04, a, b, timber, true);
      if (level < 2) continue;
      const stops = level === 2 ? [0, 0.35, 0.666, 0.948] : [0, 0.226, 0.492, 0.749, 0.947];
      const ridge = (t, d, h) => {
        const [a, b, c] = slope(F, x, t, s);
        return F.P(a + d, b + h, c);
      };
      for (const [j, t] of stops.slice(0, -1).entries()) {
        const r = stops[j + 1];
        for (const [x1, y1] of [
          [-0.051, 0],
          [0, 0.051],
        ]) {
          face(
            out,
            'tile',
            [
              ridge(t, x1, x1 === 0 ? 0.052 : 0.015),
              ridge(t, y1, y1 === 0 ? 0.052 : 0.015),
              ridge(r, y1, y1 === 0 ? 0.052 : 0.015),
              ridge(r, x1, x1 === 0 ? 0.052 : 0.015),
            ],
            tile[(i + 2) % tile.length],
            [0, 1, 0],
          );
        }
      }
      if (level === 3 && mode === 'wing' && s === 1) {
        const rimW = 0.069,
          center = y - 0.033,
          normal = F.V(0, s);
        for (let j = 0; j < 7; j++) {
          const a = (j * 2 * Math.PI) / 7,
            b = ((j + 1) * 2 * Math.PI) / 7;
          face(
            out,
            'stone',
            [
              F.P(u, center, W - 0.006),
              F.P(u + Math.cos(a) * rimW, center + Math.sin(a) * rimW, W - 0.006),
              F.P(u + Math.cos(b) * rimW, center + Math.sin(b) * rimW, W - 0.006),
            ],
            light,
            normal,
          );
        }
      }
    }
  }
}
const { roof: roofShape, deck, posts, sides, pitches, stair, passage, foundation } = shape;
const direct = { P, V: (u, v) => P(u, 0, v) };
const teal = ['61917e', '568f83', '629a8e', '578473'].map(rgb);
const sea = rgb('427366'),
  mint = rgb('81a99c'),
  gold = rgb('c6a460'),
  plaster = rgb('b9726a');
const woodFloor = rgb('a68665');
const under = deck.y - 0.186;
const closedWing = [
  [-5.92, -2.753],
  [2.755, 5.945],
];
const vertical = [-2.031, 2.118];
function post(out, u, v, grade, head, level, seed) {
  const r = 0.112 + (seed % 3) * 0.007,
    n = level < 2 ? 4 : level === 2 ? 7 : 9;
  const tint = boards[seed % boards.length];
  box(
    out,
    direct,
    'stone',
    u - 0.224,
    u + 0.224,
    grade - 0.139,
    grade + 0.102,
    v - 0.227,
    v + 0.229,
    stone,
  );
  const rings = [
    [grade + 0.061, r * 1.19],
    [deck.y - 0.119, r],
    [deck.y + 0.167, r * 0.98],
    [head, r * 0.916],
  ];
  const pos = (i, [h, d]) =>
    P(u + Math.cos((i * 2 * Math.PI) / n) * d, h, v + Math.sin((i * 2 * Math.PI) / n) * d);
  const stations = level === 0 ? [rings[0], rings.at(-1)] : rings;
  for (const [j, row] of stations.slice(0, -1).entries()) {
    const next = stations[j + 1];
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) * 2 * Math.PI) / n;
      face(
        out,
        'post',
        [pos(i, row), pos(i + 1, row), pos(i + 1, next), pos(i, next)],
        tint,
        P(Math.cos(a), 0, Math.sin(a)),
      );
    }
  }
}
function postsAndDeck(out, level) {
  for (const [i, [u, v, grade]] of [...posts.flat(), ...sides].entries()) {
    post(out, u, v, grade, roofShape.eaves - 0.177, level, i);
  }
  box(
    out,
    direct,
    'timber',
    -deck.halfLength,
    deck.halfLength,
    under,
    deck.y,
    -deck.halfWidth,
    deck.halfWidth,
    woodFloor,
    true,
  );
  if (level < 1) return;
  for (const v of [-deck.halfWidth, deck.halfWidth]) {
    box(
      out,
      direct,
      'timber',
      -deck.halfLength,
      deck.halfLength,
      under + 0.04,
      deck.y + 0.023,
      v - 0.093,
      v + 0.086,
      dark,
      true,
    );
    box(
      out,
      direct,
      'timber',
      -deck.halfLength,
      deck.halfLength,
      deck.y - 0.077,
      deck.y + 0.032,
      v - 0.098,
      v + 0.095,
      timber,
      true,
    );
  }
  for (const u of pitches)
    box(
      out,
      direct,
      'timber',
      u - 0.091,
      u + 0.091,
      under - 0.078,
      under + 0.068,
      -2.751,
      2.703,
      boards[3],
      true,
    );
}
function lowerWings(out, level) {
  const top = under - 0.137;
  for (const [idx, [a, b]] of closedWing.entries()) {
    box(out, direct, 'rock', a + 0.018, b - 0.021, foundation, -0.504, -1.982, 2.268, stone);
    for (const f of [-1, 1]) {
      const wall = f < 0 ? vertical[0] : vertical[1];
      const v0 = wall - 0.066,
        v1 = wall + 0.067;
      box(out, direct, 'plaster', a, b, foundation, top, v0, v1, plaster);
      if (level > 0) {
        box(
          out,
          direct,
          'plank',
          a + 0.133,
          b - 0.139,
          -0.397,
          top - 0.204,
          wall - 0.095,
          wall + 0.097,
          teal[idx],
        );
        box(
          out,
          direct,
          'timber',
          a + 0.106,
          b - 0.112,
          0.001,
          0.092,
          wall - 0.137,
          wall + 0.134,
          dark,
        );
        box(
          out,
          direct,
          'timber',
          a + 0.111,
          b - 0.112,
          top - 0.741,
          top - 0.645,
          wall - 0.125,
          wall + 0.124,
          dark,
        );
      }
    }
    for (const u of [a, b - 0.093])
      box(out, direct, 'plaster', u, u + 0.091, foundation, top, vertical[0], vertical[1], plaster);
  }
  const west = 2.334;
  for (const [i, [a, b]] of passage.arches.entries()) {
    const floor = posts[0][2 + i][2];
    const x0 = a + 0.173,
      x1 = b - 0.169;
    const doorHead = under - 0.052;
    box(
      out,
      direct,
      'timber',
      x0 - 0.075,
      x1 + 0.074,
      doorHead,
      under + 0.039,
      west - 0.071,
      west + 0.115,
      boards[i + 1],
      true,
    );
    if (level === 0) continue;
    for (const u of [x0, x1])
      box(
        out,
        direct,
        'plank',
        u - 0.06,
        u + 0.066,
        floor - 0.027,
        doorHead,
        west - 0.164,
        west + 0.06,
        teal[i],
        true,
      );
    for (const j of [0, 1]) {
      const u = j ? x1 : x0,
        sign = j ? -1 : 1;
      box(
        out,
        direct,
        'plank',
        u - 0.06,
        u + 0.06,
        floor - 0.018,
        doorHead - 0.162,
        west - 0.432,
        west - 0.096,
        teal[i],
      );
      box(
        out,
        direct,
        'timber',
        u + sign * 0.012 - 0.015,
        u + sign * 0.012 + 0.016,
        floor + 0.415,
        floor + 0.48,
        west - 0.411,
        west - 0.085,
        boards[i],
      );
    }
  }
}
function lattice(out, [a, b], y, top, v, level) {
  const center = (a + b) / 2,
    scale = b - a;
  box(
    out,
    direct,
    'timber',
    a - 0.071,
    b + 0.07,
    y - 0.053,
    top + 0.072,
    v - 0.062,
    v + 0.066,
    dark,
  );
  box(out, direct, 'plank', a, b, y, top, v - 0.076, v + 0.084, teal[0]);
  if (level < 1) return;
  for (const d of [-1, 1]) {
    const s = v + d * 0.112;
    for (const x of [a + 0.028, center, b - 0.026])
      box(out, direct, 'timber', x - 0.031, x + 0.033, y, top, s - 0.026, s + 0.024, sea);
    for (const h of [y + 0.111, top - 0.101])
      box(out, direct, 'timber', a, b, h - 0.032, h + 0.025, s - 0.026, s + 0.026, sea);
    if (level < 2) continue;
    const n = level === 2 ? 5 : 9;
    for (let j = 1; j < n; j++) {
      const x = a + (scale * j) / n;
      box(
        out,
        direct,
        'plank',
        x - 0.009,
        x + 0.01,
        y + 0.17,
        top - 0.139,
        s - 0.013,
        s + 0.014,
        teal[(j + 1) % teal.length],
      );
    }
    for (let j = 1; j < 7; j++) {
      const h = y + 0.147 + ((top - y - 0.273) * j) / 7;
      box(
        out,
        direct,
        'timber',
        a + 0.057,
        b - 0.057,
        h - 0.009,
        h + 0.011,
        s - 0.018,
        s + 0.015,
        sea,
      );
    }
  }
}
function upperRooms(out, level) {
  const y = deck.y + 0.023,
    head = roofShape.eaves - 0.351;
  for (const [idx, [a, b]] of closedWing.entries()) {
    for (const v of vertical) {
      if (level === 0 || v < 0) {
        box(out, direct, 'plaster', a, b, y, head, v - 0.053, v + 0.062, plaster);
        if (level > 0)
          box(
            out,
            direct,
            'timber',
            a + 0.172,
            b - 0.174,
            head - 0.429,
            head - 0.097,
            v - 0.102,
            v + 0.087,
            gold,
          );
      } else {
        const m = (a + b) / 2,
          w = (b - a) * 0.344;
        box(out, direct, 'plaster', a, m - w, y, head, v - 0.055, v + 0.067, plaster);
        box(out, direct, 'plaster', m + w, b, y, head, v - 0.055, v + 0.067, plaster);
        box(out, direct, 'plaster', m - w, m + w, y, y + 0.253, v - 0.055, v + 0.067, plaster);
        box(
          out,
          direct,
          'plaster',
          m - w,
          m + w,
          head - 0.293,
          head,
          v - 0.055,
          v + 0.067,
          plaster,
        );
        lattice(out, [m - w, m + w], y + 0.242, head - 0.296, v, level);
      }
    }
    for (const u of [a, b - 0.113])
      box(out, direct, 'plaster', u, u + 0.105, y, head, vertical[0], vertical[1], plaster);
    if (level > 0)
      box(
        out,
        direct,
        'timber',
        a + 0.089,
        b - 0.086,
        head - 0.157,
        head,
        -2.175,
        2.24,
        teal[idx],
        true,
      );
  }
  const v = vertical[1],
    headOpening = roofShape.eaves - 0.369;
  for (const [i, [a, b]] of passage.arches.entries()) {
    const x0 = a + 0.115,
      x1 = b - 0.114,
      mid = (a + b) / 2;
    if (i === 1) continue;
    for (const [left, right] of [
      [x0, mid - 0.11],
      [mid + 0.045, x1],
    ]) {
      box(out, direct, 'plank', left, right, y + 0.022, headOpening, v - 0.077, v + 0.065, teal[i]);
      if (level > 0) {
        for (const u of [left + 0.087, right - 0.091])
          box(
            out,
            direct,
            'timber',
            u - 0.022,
            u + 0.022,
            y + 0.085,
            headOpening - 0.082,
            v - 0.088,
            v + 0.085,
            sea,
          );
        box(
          out,
          direct,
          'timber',
          left + 0.072,
          right - 0.069,
          y + 0.546,
          y + 0.638,
          v - 0.095,
          v + 0.09,
          sea,
        );
      }
    }
  }
}
function rail(out, F, a, b, v, level) {
  const y = deck.y,
    n = Math.max(1, Math.round((b - a) / (level === 1 ? 1.405 : 0.64)));
  box(out, F, 'timber', a, b, y + 0.571, y + 0.631, v - 0.054, v + 0.056, timber, true);
  box(out, F, 'timber', a, b, y + 0.026, y + 0.142, v - 0.091, v + 0.092, timber);
  for (let j = 0; j < n; j++) {
    const l = a + ((b - a) * j) / n,
      r = a + ((b - a) * (j + 1)) / n,
      m = (l + r) / 2;
    box(
      out,
      F,
      'post',
      l - 0.024,
      l + 0.029,
      y + 0.11,
      y + 0.601,
      v - 0.06,
      v + 0.065,
      boards[j % boards.length],
    );
    if (level === 0) continue;
    const h = (r - l) * 0.21;
    if (level === 1)
      box(
        out,
        F,
        'plank',
        l + 0.029,
        r - 0.028,
        y + 0.136,
        y + 0.369,
        v - 0.045,
        v + 0.047,
        teal[2],
      );
    else {
      for (const [x, z] of [
        [l + 0.029, m - h],
        [m + h, r - 0.028],
      ])
        box(out, F, 'plank', x, z, y + 0.137, y + 0.37, v - 0.043, v + 0.044, teal[j % 4]);
      for (const [x, z] of [
        [0.137, 0.208],
        [0.272, 0.37],
      ])
        box(out, F, 'plank', m - h, m + h, y + x, y + z, v - 0.043, v + 0.045, mint);
    }
    if (level < 2) continue;
    for (const s of [-1, 1]) {
      const d = v + s * 0.068;
      const h = y + 0.43;
      face(
        out,
        'timber',
        [
          F.P(l - 0.077, h + 0.074, d),
          F.P(l + 0.078, h + 0.074, d),
          F.P(l + 0.03, h - 0.032, d),
          F.P(l - 0.03, h - 0.032, d),
        ],
        timber,
        F.V(0, s),
      );
      face(
        out,
        'plank',
        [
          F.P(l - 0.077, h + 0.087, d),
          F.P(l + 0.078, h + 0.087, d),
          F.P(l + 0.049, h + 0.052, d),
          F.P(l - 0.055, h + 0.053, d),
        ],
        mint,
        F.V(0, s),
      );
    }
  }
  box(out, F, 'post', b - 0.031, b + 0.025, y + 0.109, y + 0.6, v - 0.053, v + 0.049, timber);
}
function railings(out, level) {
  const y = deck.y,
    l = deck.halfLength - 0.114,
    w = deck.halfWidth - 0.048;
  for (const [a, b] of [
    [-l, -5.96],
    [5.97, l],
  ])
    rail(out, direct, a, b, w, level);
  const [a, b] = stair;
  for (const [x, z] of [
    [-l, a.u - a.half],
    [a.u + a.half, b.u - b.half],
    [b.u + b.half, l],
  ])
    rail(out, direct, x, z, -w, level);
  for (const s of [-1, 1]) {
    const r = { P: (u, y, v) => P(s * v, y, u), V: (u, v) => P(s * v, 0, u) };
    rail(out, r, -w, w, l, level);
  }
  box(out, direct, 'timber', -l, l, y - 0.112, y - 0.042, w - 0.135, w - 0.031, dark);
}
function stairs(out, level) {
  for (const q of stair) {
    const n = level === 0 ? 4 : 7,
      w = q.half;
    const g = q.grade + 0.023;
    for (let i = 0; i < n; i++) {
      const a = q.lowerV + ((q.upperV - q.lowerV) * i) / n,
        b = q.lowerV + ((q.upperV - q.lowerV) * (i + 1)) / n;
      const top = g + ((q.head - g) * (i + 1)) / n;
      box(
        out,
        direct,
        'plank',
        q.u - w,
        q.u + w,
        top - 0.087,
        top,
        a - 0.025,
        b + 0.027,
        woodFloor,
        true,
      );
      for (const s of [-1, 1]) {
        const u = q.u + s * (w + 0.041);
        box(
          out,
          direct,
          'timber',
          u - 0.047,
          u + 0.046,
          top - 0.377,
          top + 0.057,
          a - 0.009,
          b + 0.019,
          boards[3],
          true,
        );
      }
    }
    box(
      out,
      direct,
      'rock',
      q.u - w - 0.078,
      q.u + w + 0.078,
      q.grade - 0.178,
      q.grade + 0.095,
      q.lowerV - 0.061,
      q.lowerV + 0.22,
      stone,
    );
  }
}
function paintedBand(out, level) {
  const y = roofShape.eaves - 0.25;
  const bandHigh = y + 0.102;
  for (const f of [-1, 1]) {
    const v = f * 2.587;
    box(
      out,
      direct,
      'timber',
      -6.553,
      6.553,
      y - 0.211,
      y + 0.029,
      v - 0.108,
      v + 0.109,
      sea,
      true,
    );
    box(out, direct, 'timber', -6.551, 6.551, y - 0.245, y - 0.202, v - 0.121, v + 0.126, timber);
    const n = level === 1 ? 9 : 34;
    const uaxis = 6.51;
    for (let i = 0; i < n; i++) {
      const u = -uaxis + (2 * uaxis * (i + 0.5)) / n;
      box(
        out,
        direct,
        'timber',
        u - 0.086,
        u + 0.085,
        y,
        y + 0.159,
        v - 0.132,
        v + 0.132,
        teal[i % teal.length],
        true,
      );
      if (level < 2) continue;
      {
        const elevation = v + f * 0.136;
        face(
          out,
          'timber',
          [
            P(u - 0.067, y + 0.05, elevation),
            P(u - 0.039, y + 0.138, elevation),
            P(u + 0.042, y + 0.123, elevation),
            P(u + 0.063, y + 0.049, elevation),
          ],
          gold,
          P(0, 0, f),
        );
        face(
          out,
          'timber',
          [
            P(u - 0.032, y + 0.042, elevation + f * 0.003),
            P(u - 0.028, y + 0.097, elevation + f * 0.003),
            P(u + 0.028, y + 0.103, elevation + f * 0.003),
            P(u + 0.036, y + 0.047, elevation + f * 0.003),
          ],
          i % 2 === 0 ? plaster : mint,
          P(0, 0, f),
        );
      }
    }
    for (const [i, u] of pitches.entries().filter(([i]) => level > 1 || i % 2 === 0)) {
      box(
        out,
        direct,
        'timber',
        u - 0.142,
        u + 0.141,
        y - 0.306,
        bandHigh,
        v - 0.186,
        v + 0.193,
        teal[i % 4],
        true,
      );
      if (level > 1) {
        for (const k of [-1, 1]) {
          const m = u + k * 0.147;
          box(
            out,
            direct,
            'timber',
            m - 0.058,
            m + 0.056,
            y - 0.174,
            y - 0.106,
            v - 0.207,
            v + 0.211,
            gold,
          );
        }
      }
    }
  }
  if (level < 1) return;
  for (const s of [-1, 1]) {
    const cap = { P: (u, y, v) => P(s * v, y, u), V: (u, v) => P(s * v, 0, u) };
    box(out, cap, 'timber', -2.912, 2.912, y - 0.204, y + 0.029, 6.434, 6.617, sea, true);
    for (const v of [-1.973, -0.994, 0.095, 0.932, 1.927])
      box(
        out,
        cap,
        'timber',
        v - 0.108,
        v + 0.104,
        y - 0.233,
        y + 0.042,
        6.422,
        6.65,
        timber,
        true,
      );
  }
}
function endCanopies(out, level) {
  if (level === 1) return;
  for (const s of [-1, 1]) {
    const rim = {
      P: (u, y, v) => P(s * (5.966 + v), y, u),
      V: (u, v) => P(s * v, 0, u),
      L: 3.193,
      W: 0.888,
      eaves: 4.373,
      ridge: 4.647,
      hip: 0.119,
      mode: 'wing',
    };
    roof(out, rim, level === 0 ? 0 : 1);
    const offsets = [-3.21, -2.412, -1.608, -0.804, 0, 0.804, 1.608, 2.412, 3.21];
    const main = { ...roofShape, mode: 'wing' };
    const at = (v) => {
      const t = 1 - Math.abs(v) / roofShape.W;
      const [x, y] = slope(main, s, t, Math.sign(v));
      return P(x - s * 0.013, y - 0.035, v);
    };
    for (const [i, v] of offsets.slice(0, -1).entries()) {
      const next = offsets[i + 1];
      face(
        out,
        'plank',
        [P(s * 6.62, 4.399, v), P(s * 6.62, 4.399, next), at(next), at(v)],
        timber,
        P(s, 0, 0),
      );
    }
  }
}
const lettering = [
  [
    [0.12, 0.85, 0.46, 0.85],
    [0.28, 0.91, 0.28, 0.2],
    [0.15, 0.72, 0.43, 0.72],
    [0.17, 0.59, 0.39, 0.59],
    [0.28, 0.45, 0.11, 0.22],
    [0.28, 0.45, 0.46, 0.29],
    [0.51, 0.77, 0.91, 0.77],
    [0.6, 0.88, 0.59, 0.5],
    [0.79, 0.89, 0.8, 0.5],
    [0.55, 0.65, 0.89, 0.65],
    [0.55, 0.52, 0.88, 0.52],
    [0.52, 0.39, 0.92, 0.39],
    [0.67, 0.47, 0.66, 0.3],
    [0.52, 0.22, 0.88, 0.29],
    [0.72, 0.34, 0.61, 0.15],
    [0.71, 0.32, 0.91, 0.12],
  ],
  [
    [0.13, 0.81, 0.23, 0.74],
    [0.12, 0.55, 0.27, 0.55],
    [0.25, 0.55, 0.2, 0.35],
    [0.2, 0.35, 0.29, 0.2],
    [0.17, 0.22, 0.91, 0.18],
    [0.52, 0.92, 0.49, 0.78],
    [0.45, 0.78, 0.87, 0.78],
    [0.47, 0.78, 0.47, 0.51],
    [0.83, 0.78, 0.83, 0.5],
    [0.48, 0.66, 0.83, 0.66],
    [0.47, 0.54, 0.82, 0.54],
    [0.41, 0.45, 0.91, 0.45],
    [0.41, 0.45, 0.41, 0.3],
    [0.91, 0.45, 0.91, 0.31],
    [0.61, 0.45, 0.63, 0.27],
    [0.62, 0.34, 0.81, 0.34],
    [0.81, 0.34, 0.76, 0.25],
  ],
  [
    [0.2, 0.89, 0.12, 0.7],
    [0.19, 0.81, 0.87, 0.81],
    [0.16, 0.66, 0.8, 0.66],
    [0.28, 0.8, 0.27, 0.41],
    [0.39, 0.8, 0.39, 0.41],
    [0.58, 0.8, 0.58, 0.42],
    [0.72, 0.8, 0.71, 0.42],
    [0.12, 0.4, 0.89, 0.4],
    [0.22, 0.3, 0.15, 0.16],
    [0.41, 0.3, 0.37, 0.14],
    [0.61, 0.3, 0.67, 0.16],
    [0.78, 0.3, 0.88, 0.16],
  ],
];
function sign(out, level) {
  const y = 4.104,
    depth = 2.187,
    half = 0.978;
  const local = { P: (u, y, v) => P(-u, y, -v) };
  box(
    out,
    local,
    'timber',
    -half - 0.063,
    half + 0.063,
    y - 0.036,
    y + 0.376,
    depth - 0.085,
    depth + 0.011,
    dark,
  );
  box(out, local, 'shade', -half, half, y, y + 0.338, depth + 0.01, depth + 0.025, rgb('373933'));
  if (level < 2) return;
  const width = (2 * half) / lettering.length,
    tone = rgb('dfcead');
  for (const [i, row] of lettering.entries())
    for (const [x0, y0, x1, y1] of row) {
      const a = -half + 0.035 + i * width;
      const u = a + x0 * (width - 0.067),
        x = a + x1 * (width - 0.067),
        b = y + 0.042 + y0 * 0.248,
        c = y + 0.042 + y1 * 0.248;
      const dx = x - u,
        dy = c - b,
        k = 0.0095 / Math.hypot(dx, dy);
      const z = depth + 0.029;
      face(
        out,
        'shade',
        [
          local.P(u - dy * k, b + dx * k, z),
          local.P(x - dy * k, c + dx * k, z),
          local.P(x + dy * k, c - dx * k, z),
          local.P(u + dy * k, b - dx * k, z),
        ],
        tone,
        P(0, 0, -1),
      );
    }
}
const skyline = outward(function skyline(out) {
  const main = { ...roofShape, ...direct, mode: 'wing' };
  roof(out, main, 0);
  for (const s of [-1, 1]) {
    const f = {
      P: (u, y, v) => P(s * (5.966 + v), y, u),
      V: (u, v) => P(s * v, 0, u),
      L: 3.193,
      W: 0.888,
      eaves: 4.373,
      ridge: 4.647,
      hip: 0.119,
      mode: 'wing',
    };
    roof(out, f, 0);
  }
  for (const [i, [u, v, grade]] of [...posts.flat(), ...sides].entries()) {
    box(
      out,
      direct,
      'post',
      u - 0.113,
      u + 0.114,
      grade - 0.027,
      roofShape.eaves - 0.172,
      v - 0.114,
      v + 0.114,
      boards[i % 7],
    );
  }
  box(
    out,
    direct,
    'timber',
    -deck.halfLength,
    deck.halfLength,
    under,
    deck.y,
    -deck.halfWidth,
    deck.halfWidth,
    woodFloor,
    true,
  );
  for (const [a, b] of closedWing) {
    box(out, direct, 'plaster', a, b, foundation, under, vertical[0], vertical[1], plaster);
    box(
      out,
      direct,
      'plaster',
      a,
      b,
      deck.y,
      roofShape.eaves - 0.33,
      vertical[0],
      vertical[1],
      plaster,
    );
  }
  for (const v of [-2.589, 2.587])
    box(
      out,
      direct,
      'timber',
      -6.55,
      6.55,
      roofShape.eaves - 0.47,
      roofShape.eaves - 0.195,
      v - 0.115,
      v + 0.115,
      sea,
      true,
    );
  for (const q of stair) {
    const n = 4,
      w = q.half,
      g = q.grade + 0.023;
    for (let i = 0; i < n; i++) {
      const a = q.lowerV + ((q.upperV - q.lowerV) * i) / n,
        b = q.lowerV + ((q.upperV - q.lowerV) * (i + 1)) / n;
      const h = g + ((q.head - g) * (i + 1)) / n;
      box(
        out,
        direct,
        'plank',
        q.u - w,
        q.u + w,
        h - 0.158,
        h,
        a - 0.025,
        b + 0.027,
        woodFloor,
        true,
      );
    }
  }
});
function build(out, level) {
  const main = { ...roofShape, ...direct, mode: 'wing' };
  roof(out, main, level);
  rolls(out, main, level);
  endCanopies(out, level);
  postsAndDeck(out, level);
  lowerWings(out, level);
  upperRooms(out, level);
  paintedBand(out, level);
  railings(out, level);
  stairs(out, level);
  sign(out, level);
}
export const buildSkyline = skyline;
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
