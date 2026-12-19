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
  rock: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.99 },
  stone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.99 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.96 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  shade: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.96 },
};
const { axis, front, shape } = site;
const { roof, deck, piers, stair, foundation } = shape;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const frame = { P };
const timber = ['a58b70', '9f876e', 'ab8d70', '968069', 'a48a70', '9a846d', '957b62'].map(rgb);
const clay = ['596575', '616979', '626e80', '697486', '576372', '606977'].map(rgb);
const top = rgb('a89a83'),
  rug = rgb('ad9e8b'),
  grout = rgb('c4b193');
const dark = rgb('5d4f3b'),
  slate = rgb('606979');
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
const tiers = [0, 0.21, 0.46, 0.718, 1];
function curve(x, t, side) {
  const { L, W, eaves, ridge, hip } = roof;
  const h =
    eaves +
    (ridge - eaves) * t * (0.49 + t * 0.51) +
    0.292 * Math.pow(Math.abs(x), 4) * (1 - t * 0.637);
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
  ridgeTiles(out, level);
  if (level < 2) {
    const W = roof.W * 0.892,
      L = roof.L - 0.105,
      Y = roof.eaves - 0.099;
    winds(out, 'plaster', [P(-L, Y, -W), P(L, Y, -W), P(L, Y, W), P(-L, Y, W)], grout, [0, -1, 0]);
  }
}
function ridgeTiles(out, level) {
  const t = level === 0 ? [-1, -0.55, 0.55, 1] : [-1, -0.88, -0.62, -0.31, 0.31, 0.62, 0.88, 1];
  const ridgeAt = (fraction, height, v) => {
    const [u, y] = curve(fraction, 1, 1);
    return P(u + fraction * 0.067, y + height, v);
  };
  for (const [i, a] of t.slice(0, -1).entries()) {
    const b = t[i + 1];
    for (const [lo, hi, w, wide] of [
      [-0.093, 0.064, 0.151, 0.151],
      [0.064, 0.143, 0.151, 0.103],
    ]) {
      for (const side of [-1, 1]) {
        winds(
          out,
          'tile',
          [
            ridgeAt(a, lo, w * side),
            ridgeAt(b, lo, w * side),
            ridgeAt(b, hi, wide * side),
            ridgeAt(a, hi, wide * side),
          ],
          slate,
          P(0, 0, side),
        );
      }
    }
    winds(
      out,
      'tile',
      [
        ridgeAt(a, 0.143, -0.103),
        ridgeAt(b, 0.143, -0.103),
        ridgeAt(b, 0.143, 0.103),
        ridgeAt(a, 0.143, 0.103),
      ],
      slate,
      [0, 1, 0],
    );
  }
  for (const side of [-1, 1]) {
    const end = (y, v) => ridgeAt(side, y, v);
    winds(
      out,
      'tile',
      [end(-0.093, -0.151), end(-0.093, 0.151), end(0.143, 0.103), end(0.143, -0.103)],
      slate,
      P(side, 0, 0),
    );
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
    box(
      out,
      'timber',
      -roof.L + 0.486,
      roof.L - 0.486,
      y - 0.248,
      y,
      v - 0.176,
      v + 0.183,
      dark,
      true,
    );
  }
  for (const u of piers) {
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
    for (const [i, u] of piers.entries()) {
      const x = u / (roof.L - 0.58);
      for (const side of [-1, 1]) {
        const t = [0.033, 0.359, 0.662, Math.abs(u) > 5 ? 0.709 : 0.869];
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
  const n = level === 1 ? 12 : level === 2 ? 27 : 49;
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

const limestone = rgb('a3977e'),
  shale = rgb('aca28b'),
  linen = rgb('d8cbb4'),
  deep = rgb('534c3d');
const behind = -2.367,
  forward = 2.043;
function terrace(out, level) {
  const { halfLength: L, halfWidth: W, y } = deck;
  const stoneFloor = y - 0.145;
  box(out, 'rock', -L, L, foundation, stoneFloor, -W - 0.383, 1.273, limestone);
  const cuts = [-L, -4.751, -3.333, 3.297, 4.72, L];
  for (const [i, a] of cuts.slice(0, -1).entries()) {
    const b = cuts[i + 1];
    if (i % 2 === 0) {
      box(out, 'rock', a, b, foundation, stoneFloor, 1.256, W, limestone);
    } else {
      box(out, 'rock', a, b, foundation, 0.124, 1.255, W, limestone);
      box(out, 'rock', a, b, stoneFloor - 0.23, stoneFloor, 1.255, W, limestone);
      if (level > 0)
        box(out, 'shade', a + 0.058, b - 0.058, 0.125, stoneFloor - 0.233, 1.273, 1.287, deep);
    }
  }
  box(
    out,
    'stone',
    -L - 0.035,
    L + 0.035,
    stoneFloor - 0.016,
    y - 0.006,
    -W - 0.416,
    W + 0.034,
    shale,
  );
  box(
    out,
    'plank',
    -L + 0.031,
    L - 0.031,
    y - 0.029,
    y + 0.014,
    behind - 0.201,
    forward + 0.144,
    top,
  );
  for (const q of stair) {
    const n = level === 0 ? 3 : 5,
      span = (q.lowerV - q.upperV) / n,
      w = 0.957;
    for (let i = 0; i < n; i++) {
      const h = q.grade + ((y - q.grade) * (i + 1)) / n;
      const back = q.lowerV - (i + 1) * span;
      box(
        out,
        'stone',
        q.u - w + i * 0.024,
        q.u + w - i * 0.024,
        q.grade - 0.324,
        h,
        back - 0.025,
        back + span + 0.025,
        i % 2 === 0 ? limestone : shale,
      );
    }
  }
  if (level === 0) return;
  for (const u of [-4.853, -3.701, -2.575, -1.29, 1.267, 2.621, 3.697, 4.922]) {
    const h = y - 0.075,
      v = W + 0.041;
    for (let j = 0; j < 8; j++) {
      const a = (j * Math.PI) / 4,
        b = ((j + 1) * Math.PI) / 4,
        r = 0.05;
      tri(
        out,
        'shade',
        P(u, h, v),
        P(u + Math.cos(a) * r, h + Math.sin(a) * r, v),
        P(u + Math.cos(b) * r, h + Math.sin(b) * r, v),
        deep,
      );
    }
  }
}
function structuralFrame(out, level) {
  const lo = deck.y + 0.012,
    hi = roof.eaves - 0.099;
  for (const [i, u] of piers.entries()) {
    for (const [j, v] of [behind, forward].entries()) {
      const w = 0.105 + ((i * 3 + j) % 4) * 0.01;
      const r = timber[(i * 2 + j) % timber.length];
      pole(
        out,
        'post',
        u,
        v,
        [
          [lo, w * 1.04, 0, 0],
          [hi, w * 0.97, 0.031 * (i % 2), 0.012 * j],
        ],
        i + j * 5,
        level,
        r,
      );
      if (level > 0) {
        box(out, 'timber', u - 0.19, u + 0.188, hi - 0.232, hi - 0.066, v - 0.234, v + 0.218, r);
        box(out, 'plank', u - 0.124, u + 0.124, hi - 0.185, hi - 0.034, v - 0.397, v + 0.384, r);
      }
    }
  }
  for (const v of [behind, forward]) {
    box(
      out,
      'plank',
      piers[0] - 0.135,
      piers.at(-1) + 0.159,
      hi - 0.252,
      hi + 0.115,
      v - 0.117,
      v + 0.13,
      dark,
      true,
    );
  }
  if (level > 0) {
    for (const u of piers)
      box(
        out,
        'plank',
        u - 0.133,
        u + 0.135,
        hi - 0.371,
        hi - 0.192,
        behind - 0.213,
        forward + 0.207,
        timber[2],
        true,
      );
  }
}
function endRoom(out, level, l, r) {
  const base = deck.y + 0.012,
    head = roof.eaves - 0.474;
  const add = (v) => box(out, 'plaster', l, r, base, head, v - 0.06, v + 0.06, linen);
  add(behind);
  if (level === 0) {
    add(forward);
  } else {
    const m = (l + r) / 2,
      half = (r - l) * 0.293;
    box(out, 'plaster', l, m - half, base, head, forward - 0.06, forward + 0.06, linen);
    box(out, 'plaster', m + half, r, base, head, forward - 0.06, forward + 0.06, linen);
    box(
      out,
      'plaster',
      m - half,
      m + half,
      base,
      base + 0.43,
      forward - 0.06,
      forward + 0.06,
      linen,
    );
    box(
      out,
      'plaster',
      m - half,
      m + half,
      head - 0.226,
      head,
      forward - 0.06,
      forward + 0.06,
      linen,
    );
    box(
      out,
      'plank',
      m - half,
      m + half,
      base + 0.407,
      head - 0.227,
      forward - 0.114,
      forward - 0.087,
      top,
    );
    if (level > 1) {
      box(
        out,
        'shade',
        m - half + 0.053,
        m + half - 0.053,
        base + 0.481,
        head - 0.31,
        forward - 0.085,
        forward - 0.073,
        deep,
      );
      for (let j = 0; j < 7; j++) {
        const u = m - half + 0.081 + ((2 * half - 0.162) * j) / 6;
        box(
          out,
          'plank',
          u - 0.027,
          u + 0.026,
          base + 0.427,
          head - 0.244,
          forward - 0.071,
          forward + 0.015,
          dark,
        );
      }
      for (const h of [0.632, 0.911, 1.181])
        box(
          out,
          'plank',
          m - half,
          m + half,
          base + h - 0.026,
          base + h + 0.024,
          forward - 0.075,
          forward + 0.013,
          dark,
        );
    }
  }
  for (const u of [l, r - 0.101]) {
    box(out, 'plaster', u, u + 0.101, base, head, behind, forward, linen);
    if (level > 0)
      box(
        out,
        'plank',
        u - 0.012,
        u + 0.117,
        base + 0.013,
        base + 0.095,
        behind - 0.012,
        forward + 0.012,
        dark,
      );
  }
  box(out, 'plaster', l, r, head, roof.eaves - 0.149, behind - 0.063, behind + 0.065, linen);
  box(out, 'plaster', l, r, head, roof.eaves - 0.149, forward - 0.063, forward + 0.065, linen);
}
function rearOpenBays(out, level) {
  const sill = deck.y + 0.397,
    topCut = roof.eaves - 0.626;
  for (const [i, [a, b]] of [
    [piers[1], piers[2]],
    [piers[2], piers[3]],
    [piers[3], piers[4]],
  ].entries()) {
    const width = b - a,
      w = (a + b) / 2,
      l = w - width * 0.264,
      r = w + width * 0.267;
    const v = behind;
    box(out, 'plank', a + 0.089, b - 0.087, deck.y, sill, v - 0.056, v + 0.076, dark);
    box(
      out,
      'plaster',
      a + 0.093,
      b - 0.094,
      topCut,
      roof.eaves - 0.151,
      v - 0.061,
      v + 0.068,
      linen,
    );
    for (const [m, n] of [
      [a + 0.097, l],
      [r, b - 0.097],
    ]) {
      box(out, 'plank', m, n, sill, topCut, v - 0.062, v + 0.081, timber[(i + 2) % timber.length]);
      if (level > 0 && n - m > 0.15) {
        box(
          out,
          'plank',
          m + 0.069,
          n - 0.063,
          sill + 0.081,
          sill + 0.233,
          v + 0.071,
          v + 0.095,
          top,
        );
        box(
          out,
          'plank',
          m + 0.069,
          n - 0.063,
          sill + 0.51,
          topCut - 0.084,
          v + 0.071,
          v + 0.095,
          rug,
        );
      }
    }
    if (level > 1)
      box(
        out,
        'plank',
        l - 0.042,
        r + 0.042,
        sill - 0.023,
        sill + 0.034,
        v - 0.06,
        v + 0.126,
        dark,
      );
  }
}
function boards(out, level) {
  if (level < 1) return;
  const y = deck.y;
  const n = level === 1 ? 6 : 12,
    lo = piers[1] + 0.097,
    hi = piers[4] - 0.091;
  for (let i = 0; i < n; i++) {
    const width = (hi - lo) / n,
      a = lo + i * width;
    box(
      out,
      'plank',
      a,
      a + width - 0.009,
      y + 0.006,
      y + 0.031,
      behind + 0.019,
      forward + 0.14,
      i % 3 === 0 ? top : rug,
    );
  }
}
function sign(out, level) {
  if (level < 1) return;
  for (const [half, bottom, depth, inner] of [
    [1.177, roof.eaves - 0.794, forward + 0.159, false],
    [0.729, roof.eaves - 1.161, behind + 0.149, true],
  ]) {
    box(
      out,
      'plank',
      -half - 0.085,
      half + 0.079,
      bottom - 0.037,
      bottom + 0.455,
      depth - 0.092,
      depth + 0.018,
      dark,
    );
    box(out, 'shade', -half, half, bottom, bottom + 0.402, depth + 0.019, depth + 0.031, plaque);
    if (level < 2) continue;
    const characters = inner
      ? [
          [
            [0.51, 0.92, 0.51, 0.67],
            [0.26, 0.85, 0.34, 0.72],
            [0.76, 0.85, 0.66, 0.72],
            [0.15, 0.68, 0.87, 0.68],
            [0.15, 0.68, 0.15, 0.54],
            [0.87, 0.68, 0.87, 0.54],
            [0.32, 0.54, 0.7, 0.54],
            [0.32, 0.54, 0.32, 0.39],
            [0.7, 0.54, 0.7, 0.39],
            [0.32, 0.39, 0.7, 0.39],
            [0.28, 0.27, 0.75, 0.27],
            [0.51, 0.39, 0.51, 0.12],
            [0.15, 0.12, 0.87, 0.12],
          ],
          [
            [0.13, 0.78, 0.49, 0.78],
            [0.26, 0.91, 0.26, 0.64],
            [0.11, 0.62, 0.5, 0.62],
            [0.46, 0.88, 0.17, 0.47],
            [0.12, 0.48, 0.4, 0.48],
            [0.39, 0.48, 0.27, 0.34],
            [0.27, 0.34, 0.29, 0.15],
            [0.15, 0.31, 0.49, 0.37],
            [0.67, 0.92, 0.55, 0.62],
            [0.61, 0.72, 0.91, 0.72],
            [0.84, 0.71, 0.78, 0.52],
            [0.79, 0.52, 0.62, 0.18],
            [0.62, 0.6, 0.88, 0.22],
          ],
          [
            [0.43, 0.91, 0.55, 0.79],
            [0.19, 0.72, 0.8, 0.72],
            [0.29, 0.59, 0.42, 0.35],
            [0.71, 0.6, 0.56, 0.28],
            [0.12, 0.2, 0.9, 0.2],
          ],
        ]
      : [
          [
            [0.15, 0.85, 0.15, 0.15],
            [0.15, 0.84, 0.37, 0.84],
            [0.37, 0.84, 0.28, 0.61],
            [0.28, 0.6, 0.35, 0.4],
            [0.46, 0.67, 0.89, 0.67],
            [0.46, 0.67, 0.46, 0.53],
            [0.89, 0.67, 0.89, 0.53],
            [0.53, 0.47, 0.83, 0.47],
            [0.42, 0.32, 0.89, 0.32],
            [0.59, 0.32, 0.51, 0.16],
            [0.76, 0.32, 0.77, 0.16],
          ],
          [
            [0.13, 0.72, 0.8, 0.72],
            [0.21, 0.82, 0.73, 0.82],
            [0.13, 0.61, 0.8, 0.61],
            [0.46, 0.91, 0.46, 0.29],
            [0.18, 0.46, 0.81, 0.46],
            [0.21, 0.38, 0.77, 0.38],
            [0.21, 0.3, 0.21, 0.12],
            [0.77, 0.3, 0.77, 0.12],
            [0.21, 0.28, 0.77, 0.28],
            [0.21, 0.13, 0.77, 0.13],
          ],
          [
            [0.5, 0.86, 0.5, 0.2],
            [0.17, 0.39, 0.17, 0.19],
            [0.17, 0.19, 0.83, 0.19],
            [0.83, 0.19, 0.83, 0.43],
          ],
          [
            [0.14, 0.85, 0.84, 0.85],
            [0.14, 0.84, 0.14, 0.62],
            [0.84, 0.85, 0.84, 0.62],
            [0.16, 0.64, 0.81, 0.64],
            [0.27, 0.54, 0.75, 0.54],
            [0.23, 0.4, 0.79, 0.4],
            [0.2, 0.27, 0.82, 0.27],
            [0.4, 0.57, 0.39, 0.19],
            [0.62, 0.57, 0.62, 0.15],
          ],
        ];
    for (const [i, shape] of characters.entries()) {
      for (const [a, b, c, d] of shape) {
        const w = (2 * half) / characters.length,
          x = -half + i * w + a * w,
          s = -half + i * w + c * w;
        const y = bottom + 0.045 + b * 0.312,
          z = bottom + 0.045 + d * 0.312;
        const dx = s - x,
          dy = z - y,
          k = 0.013 / Math.hypot(dx, dy);
        const v = depth + 0.035;
        quad4(
          out,
          'shade',
          P(x + dy * k, y - dx * k, v),
          P(s + dy * k, z - dx * k, v),
          P(s - dy * k, z + dx * k, v),
          P(x - dy * k, y + dx * k, v),
          etch,
        );
      }
    }
  }
}
function build(out, level) {
  terrace(out, level);
  structuralFrame(out, level);
  endRoom(out, level, piers[0] + 0.115, piers[1] - 0.103);
  endRoom(out, level, piers[4] + 0.103, piers[5] - 0.111);
  rearOpenBays(out, level);
  boards(out, level);
  roofShape(out, level);
  raftersAndTileRolls(out, level);
  sign(out, level);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
