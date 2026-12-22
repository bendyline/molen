import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  timber: { slot: 'trim', graph: 'wood_log', roughness: 0.96 },
  post: { slot: 'trim', graph: 'wood_vertical', roughness: 0.96 },
  plank: { slot: 'door', graph: 'wood_plain', roughness: 0.96 },
  rock: { slot: 'foundation', graph: 'stone_granite', roughness: 0.99 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.96 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  shade: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.96 },
};
const { axis, front, shape } = site;
const { roof, deck, posts, pitches, stair } = shape;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const frame = { P };
const timber = ['a58b70', '9f876e', 'ab8d70', '968069', 'a48a70', '9a846d', '957b62'].map(rgb);
const clay = ['6e747d', '717681', '717884', '737984', '676d76', '6e7179'].map(rgb);
const top = rgb('a89a83'),
  rug = rgb('ad9e8b'),
  grout = rgb('c4b193');
const gray = rgb('a6a18b'),
  dark = rgb('5d4f3b'),
  ash = rgb('80776a'),
  slate = rgb('797e84');
const etch = rgb('ddc8a4'),
  plaque = rgb('3d4947');
function box(out, slot, a, b, y, z, d, e, c, bottom = false) {
  if (b - a < 0.006 || z - y < 0.006 || e - d < 0.006) return;
  fbox(out, slot, frame, a, b, y, z, d, e, c, { bottom });
}
function winds(out, slot, ps, c, normal) {
  const [a, b, z] = ps;
  const u = b.map((v, i) => v - a[i]),
    v = z.map((x, i) => x - a[i]);
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const flip = n.reduce((s, x, i) => s + x * normal[i], 0) < 0;
  if (ps.length === 3) tri(out, slot, a, ...(flip ? [z, b] : [b, z]), c);
  else quad4(out, slot, a, ...(flip ? [ps[3], z, b] : [b, z, ps[3]]), c);
}
function pole(out, slot, u, v, levels, seed, level, c) {
  const n = level === 0 ? 4 : level === 1 ? 6 : 8;
  const points = levels.map(([y, r, shiftU, shiftV], j) =>
    Array.from({ length: n }, (_, i) => {
      const t = (i / n) * Math.PI * 2;
      const wobble = 1 + (((i * 5 + j * 3 + seed * 7) % 11) - 5) * 0.013;
      return P(u + shiftU + Math.cos(t) * r * wobble, y, v + shiftV + Math.sin(t) * r * wobble);
    }),
  );
  for (let j = 0; j + 1 < points.length; j++) {
    const p = points[j],
      q = points[j + 1];
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n,
        y = ((i + 0.45) / n) * Math.PI * 2;
      winds(out, slot, [p[i], p[k], q[k], q[i]], c, P(Math.cos(y), 0, Math.sin(y)));
    }
  }
  const cap = points.at(-1);
  for (let k = 1; k + 1 < n; k++) winds(out, slot, [cap[0], cap[k], cap[k + 1]], c, [0, 1, 0]);
}
function columns(out, level) {
  for (const [j, station] of posts.entries()) {
    for (const [i, [u, v, grade]] of station.entries()) {
      const k = i + j * 7,
        skin = timber[(i + j * 3) % timber.length];
      const bend = (((i * 3 + j) % 7) - 3) * 0.021;
      const width = 0.151 + ((i * 9 + j * 4) % 8) * 0.0105;
      const foot = grade + 0.118;
      pole(
        out,
        'rock',
        u,
        v,
        [
          [grade - 0.21, 0.307, 0, 0],
          [foot, 0.245, 0.025, -0.021],
        ],
        k,
        level,
        gray,
      );
      const lower =
        level === 0
          ? [
              [foot - 0.04, width * 1.12, 0, 0],
              [deck.y - 0.06, width * 0.93, bend, 0],
            ]
          : [
              [foot - 0.04, width * 1.09, 0, 0],
              [foot + 0.59, width * 1.037, bend * 0.27, 0.027],
              [deck.y - 0.61, width * 0.952, bend * 0.73, -0.023],
              [deck.y - 0.054, width * 0.9, bend, 0],
            ];
      pole(out, 'post', u, v, lower, k, level, skin);
      const upper =
        level === 0
          ? [
              [deck.y - 0.041, width * 0.87, bend, 0],
              [roof.eaves - 0.13, width * 0.806, bend * 0.89, 0.026],
            ]
          : [
              [deck.y - 0.061, width * 0.89, bend, 0],
              [deck.y + 0.64, width * 0.857, bend * 1.14, 0.023],
              [roof.eaves - 0.75, width * 0.829, bend * 0.75, -0.036],
              [roof.eaves - 0.116, width * 0.806, bend * 0.89, 0.026],
            ];
      pole(out, 'post', u, v, upper, k + 9, level, skin);
      if (level > 0) {
        box(
          out,
          'plank',
          u - 0.224,
          u + 0.23,
          roof.eaves - 0.482,
          roof.eaves - 0.273,
          v - 0.302,
          v + 0.309,
          skin,
        );
        box(
          out,
          'timber',
          u - 0.155,
          u + 0.156,
          roof.eaves - 0.432,
          roof.eaves - 0.237,
          v - 0.495,
          v + 0.473,
          skin,
        );
      }
    }
  }
}
function railPanel(out, a, b, v, level) {
  const low = deck.y + 0.063,
    l = deck.y + 0.134,
    y = deck.y + 0.311,
    high = deck.y + 0.66;
  const d0 = v - 0.044,
    d1 = v + 0.044;
  const span = b - a;
  box(out, 'plank', a, b, low, l, d0, d1, ash);
  box(out, 'plank', a, b, y - 0.027, y + 0.028, d0, d1, ash);
  box(out, 'plank', a, b, high - 0.076, high, d0 - 0.021, d1 + 0.021, ash);
  if (level === 0) return;
  const n = Math.max(1, Math.floor(span / 1.174));
  for (let i = 0; i < n; i++) {
    const m = a + (span * i) / n,
      o = a + (span * (i + 1)) / n;
    const x = (m + o) / 2;
    box(out, 'timber', m - 0.032, m + 0.032, low, high, d0 - 0.017, d1 + 0.019, ash);
    if (level === 1) {
      box(out, 'plank', m + 0.032, o - 0.031, l, y - 0.023, d0, d1, ash);
      continue;
    }
    const h = 0.043,
      q = (o - m) * 0.293,
      p = y - 0.109;
    box(out, 'plank', m + 0.031, x - q, l, y - 0.023, d0, d1, ash);
    box(out, 'plank', x + q, o - 0.029, l, y - 0.023, d0, d1, ash);
    box(out, 'plank', x - q, x + q, l, p - h, d0, d1, ash);
    box(out, 'plank', x - q, x + q, p + h, y - 0.023, d0, d1, ash);
    for (const k of [-1, 1]) {
      const z = k === 1 ? d1 : d0;
      const desired = P(0, 0, k);
      winds(
        out,
        'plank',
        [P(x - q, p - h, z), P(x - q, p, z), P(x - q + 0.09, p - h, z)],
        ash,
        desired,
      );
      winds(
        out,
        'plank',
        [P(x + q, p - h, z), P(x + q - 0.088, p - h, z), P(x + q, p, z)],
        ash,
        desired,
      );
      winds(
        out,
        'plank',
        [P(x - q, p + h, z), P(x - q + 0.092, p + h, z), P(x - q, p, z)],
        ash,
        desired,
      );
      winds(
        out,
        'plank',
        [P(x + q, p + h, z), P(x + q, p, z), P(x + q - 0.092, p + h, z)],
        ash,
        desired,
      );
    }
  }
}
function timberDeck(out, level) {
  const { halfWidth: W, halfLength: L, y, underside } = deck;
  box(out, 'plank', -L, L, underside, y, -W, W, top, true);
  railPanel(out, -L, L, W - 0.113, level);
  const bounds = [-L, -7.607, -6.578, 6.542, 7.598, L];
  for (let i = 0; i + 1 < bounds.length; i++) {
    if (i % 2 === 0) railPanel(out, bounds[i], bounds[i + 1], -W + 0.087, level);
  }
  for (const side of [-1, 1]) {
    for (const bar of [0.17, 0.312, 0.643]) {
      box(
        out,
        'plank',
        side * L - 0.089,
        side * L + 0.016,
        y + bar - 0.064,
        y + bar,
        -W + 0.013,
        W - 0.009,
        ash,
      );
    }
    if (level > 1) {
      for (const v of [-1.936, -0.911, 0, 1.035, 2.002])
        box(
          out,
          'timber',
          side * L - 0.071,
          side * L + 0.042,
          y + 0.065,
          y + 0.633,
          v - 0.046,
          v + 0.046,
          ash,
        );
    }
  }
  if (level === 0) return;
  for (const v of [-2.328, 2.29])
    box(
      out,
      'timber',
      -L,
      L,
      underside - 0.107,
      underside + 0.02,
      v - 0.208,
      v + 0.205,
      dark,
      true,
    );
  for (const u of pitches) {
    box(
      out,
      'timber',
      u - 0.168,
      u + 0.166,
      underside - 0.08,
      underside,
      -W + 0.106,
      W - 0.105,
      dark,
      true,
    );
  }
  if (level > 1) {
    const lanes = level === 2 ? 8 : 15;
    for (let i = 0; i < lanes; i++) {
      const v = -W + 0.011 + ((2 * W - 0.022) * i) / lanes,
        n = -W + 0.011 + ((2 * W - 0.022) * (i + 1)) / lanes;
      const hue = i % 3 === 0 ? top : rug;
      box(out, 'plank', -L + 0.018, L - 0.018, y - 0.012, y + 0.013, v, n - 0.013, hue);
    }
  }
}
function stairs(out, level) {
  for (const q of stair) {
    const layers = level === 0 ? 4 : 7,
      w = 0.48;
    const lo = q.grade + 0.05;
    const right = q.upperV,
      left = q.lowerV;
    for (let i = 0; i < layers; i++) {
      const a = left + ((right - left) * i) / layers,
        b = left + ((right - left) * (i + 1)) / layers;
      const top = lo + ((deck.y - lo) * (i + 1)) / (layers + 1);
      const part = i % 2 === 0 ? timber[1] : timber[4];
      box(out, 'plank', q.u - w, q.u + w, top - 0.222, top, a - 0.025, b + 0.06, part, true);
      if (level > 0) {
        for (const side of [-1, 1]) {
          const x = q.u + side * (w + 0.021);
          box(
            out,
            'timber',
            x - 0.071,
            x + 0.068,
            top - 0.387,
            top + 0.172,
            a - 0.026,
            b + 0.023,
            part,
            true,
          );
        }
      }
    }
    box(
      out,
      'rock',
      q.u - w - 0.038,
      q.u + w + 0.039,
      q.grade - 0.216,
      lo + 0.083,
      left - 0.039,
      left + 0.245,
      gray,
    );
  }
}
const tiers = [0, 0.21, 0.46, 0.718, 1];
function curve(x, t, side) {
  const { L, W, eaves, ridge, hip } = roof;
  const h =
    eaves +
    (ridge - eaves) * t * (0.49 + t * 0.51) +
    0.227 * Math.pow(Math.abs(x), 4) * (1 - t * 0.637);
  return [(L - hip * t) * x, h, side * W * (1 - t)];
}
function roofShape(out, level) {
  const xs = level === 0 ? [-1, -0.71, 0.71, 1] : [-1, -0.86, -0.57, -0.21, 0.21, 0.57, 0.86, 1];
  const ys = level === 0 ? [0, 0.41, 1] : tiers;
  for (const side of [-1, 1]) {
    const at = (x, t) => P(...curve(x, t, side));
    for (const [j, y] of ys.slice(0, -1).entries()) {
      for (const [i, x] of xs.slice(0, -1).entries()) {
        const b = xs[i + 1],
          s = ys[j + 1];
        const surface = [at(x, y), at(b, y), at(b, s), at(x, s)];
        winds(out, 'tile', surface, clay[(i + j) % clay.length], [0, 1, 0]);
        if (level > 1)
          winds(
            out,
            'plaster',
            surface.map(([x, y, z]) => [x, y - 0.147, z]),
            grout,
            [0, -1, 0],
          );
      }
    }
    for (const [i, x] of xs.slice(0, -1).entries()) {
      const q = xs[i + 1],
        a = curve(x, 0, side),
        b = curve(q, 0, side);
      winds(
        out,
        'plaster',
        [
          P(...a),
          P(...b),
          P(b[0], b[1] - 0.105, b[2] * 0.891),
          P(a[0], a[1] - 0.105, a[2] * 0.891),
        ],
        grout,
        [0, -1, 0],
      );
    }
  }
  for (const dir of [-1, 1]) {
    for (const [j, t] of ys.slice(0, -1).entries()) {
      const s = ys[j + 1],
        a = P(...curve(dir, t, -1)),
        b = P(...curve(dir, t, 1)),
        c = P(...curve(dir, s, 1));
      const surface = s === 1 ? [a, b, c] : [a, b, c, P(...curve(dir, s, -1))];
      winds(out, 'tile', surface, slate, [0, 1, 0]);
      if (level > 1)
        winds(
          out,
          'plaster',
          surface.map(([x, y, z]) => [x, y - 0.147, z]),
          grout,
          [0, -1, 0],
        );
    }
  }
  const len = roof.L - roof.hip;
  box(
    out,
    'tile',
    -len - 0.054,
    len + 0.054,
    roof.ridge - 0.044,
    roof.ridge + 0.139,
    -0.132,
    0.132,
    slate,
    true,
  );
  for (const side of [-1, 1]) {
    const u = side * len;
    box(
      out,
      'tile',
      u - 0.207,
      u + 0.207,
      roof.ridge + 0.04,
      roof.ridge + 0.198,
      -0.15,
      0.15,
      slate,
    );
  }
  if (level < 2) {
    const W = roof.W * 0.892,
      L = roof.L - 0.105,
      Y = roof.eaves - 0.099;
    winds(out, 'plaster', [P(-L, Y, -W), P(L, Y, -W), P(L, Y, W), P(-L, Y, W)], grout, [0, -1, 0]);
  }
}
function rafter(out, u, v0, y0, v1, y1, width, thickness, tone) {
  const slope = (y1 - y0) / (v1 - v0);
  const local = { P: (a, y, d) => P(u + a, y0 + y + (d - v0) * slope, d) };
  fbox(out, 'plank', local, -width, width, -thickness, 0, v0, v1, tone, { bottom: true });
}
function raftersAndTileRolls(out, level) {
  if (level < 1) return;
  for (const side of [-1, 1]) {
    const y = roof.eaves - 0.19,
      v = side * roof.W * 0.668;
    box(out, 'timber', -10.293, 10.277, y - 0.248, y, v - 0.176, v + 0.183, dark, true);
  }
  for (const u of pitches) {
    box(
      out,
      'timber',
      u - 0.146,
      u + 0.137,
      roof.eaves - 0.271,
      roof.eaves - 0.126,
      -2.424,
      2.422,
      timber[1],
      true,
    );
  }
  if (level > 1) {
    for (const [i, u] of pitches.entries()) {
      const x = u / (roof.L - 0.58);
      for (const side of [-1, 1]) {
        const t = [0.033, 0.359, 0.662, 0.869];
        for (const [j, lo] of t.slice(0, -1).entries()) {
          const hi = t[j + 1];
          const [, ya, va] = curve(x, lo, side),
            [, yb, vb] = curve(x, hi, side);
          const a = side < 0 ? [va, ya] : [vb, yb],
            b = side < 0 ? [vb, yb] : [va, ya];
          rafter(
            out,
            u,
            a[0],
            a[1] - 0.108,
            b[0],
            b[1] - 0.108,
            0.081,
            0.198,
            timber[(i + 2) % timber.length],
          );
        }
      }
    }
  }
  const n = level === 1 ? 14 : level === 2 ? 38 : 74;
  for (const side of [-1, 1]) {
    for (let i = 1; i < n; i++) {
      const x = (i / n) * 2 - 1;
      const [u, y, v] = curve(x, 0, side);
      const near = Math.min(v * 0.63, v * 0.951),
        far = Math.max(v * 0.63, v * 0.951);
      const d = level === 1 ? 0.048 : 0.064 + (i % 4) * 0.005;
      box(
        out,
        'plank',
        u - d,
        u + d,
        y - 0.22,
        y - 0.036,
        near,
        far,
        timber[i % timber.length],
        true,
      );
      if (level === 1) continue;
      const ts = level === 2 ? [0, 0.31, 0.61, 0.925] : [0, 0.213, 0.422, 0.635, 0.826, 0.954];
      for (const [j, t] of ts.slice(0, -1).entries()) {
        const next = ts[j + 1];
        for (const x0 of [-0.056, 0]) {
          const x1 = x0 + 0.056;
          const R = (t, d) => {
            const [u, y, v] = curve(x, t, side);
            return P(u + d, y + (d === 0 ? 0.064 : 0.018), v);
          };
          winds(
            out,
            'tile',
            [R(t, x0), R(t, x1), R(next, x1), R(next, x0)],
            clay[(i + j) % clay.length],
            [0, 1, 0],
          );
        }
      }
    }
  }
}
function hanger(out, level) {
  if (level === 0) return;
  const a = 2.59,
    bot = roof.eaves - 0.86,
    top = roof.eaves - 0.366;
  box(out, 'plank', -1.106, 1.149, bot - 0.053, top + 0.049, a - 0.061, a - 0.017, dark, true);
  box(out, 'shade', -0.991, 1.005, bot, top, a - 0.016, a, plaque);
  if (level < 2) return;
  const strokes = [
    [
      [0.25, 0.86, 0.25, 0.17],
      [0.092, 0.68, 0.402, 0.68],
      [0.112, 0.41, 0.25, 0.65],
      [0.28, 0.62, 0.39, 0.4],
      [0.49, 0.88, 0.49, 0.42],
      [0.49, 0.66, 0.88, 0.66],
      [0.88, 0.66, 0.88, 0.42],
      [0.47, 0.52, 0.88, 0.52],
      [0.46, 0.39, 0.9, 0.39],
      [0.56, 0.29, 0.69, 0.15],
      [0.83, 0.34, 0.73, 0.17],
    ],
    [
      [0.2, 0.85, 0.2, 0.51],
      [0.36, 0.89, 0.36, 0.5],
      [0.51, 0.85, 0.51, 0.51],
      [0.1, 0.72, 0.62, 0.72],
      [0.12, 0.57, 0.63, 0.57],
      [0.1, 0.42, 0.63, 0.42],
      [0.24, 0.42, 0.24, 0.19],
      [0.44, 0.42, 0.44, 0.19],
      [0.1, 0.18, 0.64, 0.18],
      [0.65, 0.65, 0.92, 0.65],
      [0.83, 0.92, 0.83, 0.19],
      [0.69, 0.45, 0.76, 0.36],
    ],
    [
      [0.13, 0.82, 0.37, 0.82],
      [0.13, 0.82, 0.13, 0.29],
      [0.37, 0.82, 0.37, 0.29],
      [0.13, 0.56, 0.37, 0.56],
      [0.13, 0.29, 0.37, 0.29],
      [0.57, 0.86, 0.43, 0.63],
      [0.57, 0.86, 0.85, 0.86],
      [0.85, 0.86, 0.72, 0.66],
      [0.44, 0.65, 0.94, 0.65],
      [0.44, 0.65, 0.44, 0.42],
      [0.94, 0.65, 0.94, 0.42],
      [0.44, 0.42, 0.9, 0.42],
      [0.65, 0.65, 0.65, 0.42],
      [0.58, 0.38, 0.44, 0.19],
      [0.8, 0.41, 0.8, 0.16],
      [0.8, 0.16, 0.96, 0.16],
    ],
  ];
  for (const [i, f] of strokes.entries()) {
    for (const [u, y, v, z] of f) {
      const a = -0.743 + i * 0.527 + u * 0.443,
        b = -0.743 + i * 0.527 + v * 0.443,
        p = bot + 0.058 + y * 0.35,
        q = bot + 0.058 + z * 0.35;
      const x = b - a,
        s = q - p,
        d = 0.011 / Math.hypot(x, s),
        f = 2.601;
      quad4(
        out,
        'shade',
        P(a + s * d, p - x * d, f),
        P(b + s * d, q - x * d, f),
        P(b - s * d, q + x * d, f),
        P(a - s * d, p + x * d, f),
        etch,
      );
    }
  }
}
function build(out, level) {
  columns(out, level);
  timberDeck(out, level);
  stairs(out, level);
  roofShape(out, level);
  raftersAndTileRolls(out, level);
  hanger(out, level);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
