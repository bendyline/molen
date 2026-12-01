import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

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
const light = rgb('d1c6ad');
const timber = rgb('9a7758');
const dark = rgb('624b39');
const black = rgb('3d3930');
const stone = rgb('ae9e80');
const tile = ['5e666c', '646a6d', '6b6e71', '636769', '6a6e70', '5f6469'].map(rgb);
const boards = ['9c7656', '8f6e55', 'a17a5c', 'b08b66', '866349', 'a18566', '927452'].map(rgb);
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
function frame(range) {
  const [u0, u1, v0, v1] = range.extents;
  const [u, v] = [(u0 + u1) / 2, (v0 + v1) / 2];
  const turned = range.bearing === 'east';
  return {
    ...range,
    L: (turned ? v1 - v0 : u1 - u0) / 2,
    W: (turned ? u1 - u0 : v1 - v0) / 2,
    P: turned ? (a, y, b) => P(u + b, y, v - a) : (a, y, b) => P(u + a, y, v + b),
    V: turned ? (a, b) => P(b, 0, -a) : (a, b) => P(a, 0, b),
  };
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
      face(
        out,
        'timber',
        [F.P(a, y, b), F.P(c, w, d), F.P(c, w - 0.137, d * 0.955), F.P(a, y - 0.137, b * 0.955)],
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
  if (level === 0 || (level === 1 && mode !== 'front')) return;
  const n = Math.ceil((2 * L) / [1, 1.24, 0.57, 0.304][level]);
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
      if (level === 3 && mode === 'front' && s === 1) {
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
function stoneFace(out, F, a, b, v, top, level) {
  if (level < 2) return;
  const rows = level === 2 ? 2 : 3;
  const h = 0.91 / rows;
  for (let row = 0; row < rows; row++) {
    const count = (level === 2 ? 23 : 28) + row;
    for (let i = 0; i < count; i++) {
      const k = (i * 19 + row * 11) % 17;
      const width = (b - a) / count;
      const left = a + (i + (row === 1 && i > 0 ? 0.21 : 0)) * width + 0.017;
      const right = Math.min(b, left + width * (0.92 + (k - 8) * 0.009));
      const y = top - 0.125 - (row + 1) * h + (k - 8) * 0.003;
      const u = (left + right) / 2,
        m = y + h * 0.47;
      const d = v + 0.029 + (k % 4) * 0.009,
        edge = width * 0.128;
      const p = [
        [left + edge, y, v],
        [right - edge * 0.641, y + 0.029, v],
        [right, y + h * 0.34, v - 0.008],
        [right - edge * 0.413, y + h * 0.83, v],
        [left + edge * 0.885, y + h * 0.91, v],
        [left, y + h * 0.43, v],
      ];
      for (let j = 0; j < p.length; j++)
        face(
          out,
          'rock',
          [F.P(u, m, d), F.P(...p[j]), F.P(...p[(j + 1) % p.length])],
          [stone, rgb('b7a98c'), rgb('9a8e72')][(i * 5 + row * 2 + k) % 3],
          F.V(0, 1),
        );
    }
  }
}
function frontFacade(out, F, level) {
  const { L, W, eaves, deck } = F;
  const a = -L + 0.284,
    b = L - 0.307;
  const back = -W + 0.18,
    d = W - 0.401,
    head = eaves - 0.176;
  box(
    out,
    F,
    'rock',
    a - 0.112,
    b + 0.109,
    shape.foundation,
    deck - 0.105,
    back - 0.039,
    d + 0.131,
    stone,
  );
  box(out, F, 'plaster', a - 0.107, b + 0.104, deck - 0.117, deck + 0.038, back, d + 0.139, light);
  box(out, F, 'timber', a, b, deck + 0.015, head, back, back + 0.11, dark, true);
  for (const edge of [a, b - 0.115])
    box(out, F, 'plank', edge, edge + 0.115, deck + 0.016, head, back, d, boards[0]);
  box(out, F, 'timber', a, b, head - 0.177, head + 0.139, back, d + 0.171, dark, true);
  if (level === 0) {
    box(out, F, 'plank', a, b, deck + 0.028, head, d - 0.103, d, boards[2]);
    return;
  }
  stoneFace(out, F, a, b, d + 0.132, deck, level);
  const n = 10,
    dx = (b - a) / n;
  for (let i = 0; i < n; i++) {
    const l = a + i * dx,
      m = l + dx - 0.009;
    const postWidth = i === 8 ? 0.145 : 0.126;
    const low = deck + 0.045,
      high = head - 0.063;
    box(
      out,
      F,
      'post',
      l - 0.035,
      l + postWidth,
      low,
      high,
      d - 0.061,
      d + 0.099,
      boards[i % boards.length],
      true,
    );
    const door = i === 8 || i === 1;
    const v = d - (door ? 0.141 : 0.05),
      tone = boards[(i + 1) % boards.length];
    box(out, F, 'plank', l + postWidth, m, low, high, v - 0.09, v, tone);
    if (door) {
      for (const t of [l + 0.218, m - 0.139])
        box(out, F, 'timber', t - 0.037, t + 0.039, low, high, v - 0.031, v + 0.033, dark);
      box(
        out,
        F,
        'timber',
        l + 0.165,
        m - 0.076,
        high - 0.22,
        high - 0.105,
        v - 0.03,
        v + 0.051,
        dark,
      );
      box(
        out,
        F,
        'timber',
        l + 0.152,
        m - 0.084,
        low + 0.33,
        low + 0.409,
        v - 0.02,
        v + 0.026,
        dark,
      );
      box(
        out,
        F,
        'shade',
        (l + m) / 2 - 0.019,
        (l + m) / 2 + 0.018,
        low + 0.06,
        high - 0.183,
        v + 0.007,
        v + 0.03,
        black,
      );
    } else {
      for (const y of [0.24, 0.697, 1.141]) {
        box(
          out,
          F,
          'timber',
          l + postWidth,
          m,
          low + y - 0.034,
          low + y + 0.087,
          v + 0.004,
          v + 0.074,
          dark,
        );
      }
      const small = i < 5;
      const x = (l + m + 0.102) / 2,
        w = small ? 0.315 : 0.555,
        base = low + (small ? 1.53 : 0.567),
        top = low + (small ? 1.792 : 1.362);
      box(
        out,
        F,
        'timber',
        x - w - 0.066,
        x + w + 0.066,
        base - 0.06,
        top + 0.064,
        v + 0.013,
        v + 0.096,
        dark,
      );
      box(
        out,
        F,
        'shade',
        x - w,
        x + w,
        base,
        top,
        v + 0.101,
        v + 0.113,
        small ? black : i === 6 ? light : boards[(i + 3) % boards.length],
      );
      if (level > 1) {
        const nBars = small ? 7 : 13;
        for (let j = 1; j < nBars; j++) {
          const s = x - w + (2 * w * j) / nBars;
          box(out, F, 'timber', s - 0.017, s + 0.017, base, top, v + 0.116, v + 0.141, dark);
        }
        const nRows = small ? 3 : 2;
        for (let j = 1; j < nRows; j++) {
          const y = base + ((top - base) * j) / nRows;
          box(out, F, 'timber', x - w, x + w, y - 0.012, y + 0.013, v + 0.115, v + 0.142, dark);
        }
      }
    }
    box(
      out,
      F,
      'stone',
      l - 0.077,
      l + postWidth + 0.052,
      deck - 0.066,
      deck + 0.097,
      d - 0.079,
      d + 0.148,
      stone,
    );
  }
  box(
    out,
    F,
    'post',
    b - 0.162,
    b + 0.011,
    deck + 0.031,
    head,
    d - 0.051,
    d + 0.11,
    boards[2],
    true,
  );
}
function limits(range) {
  const [u0, u1, v0, v1] = range.extents;
  const low = range.mode === 'rear' ? range.deck : range.mode === 'court' ? 0.601 : range.deck;
  if (range.mode !== 'wing') return [[u0 + 0.064, u1 - 0.062, v0 + 0.136, v1 - 0.134, low]];
  return [
    [u0 + 0.232, u1 - 0.227, v0 + 0.27, -3.658, 1.735],
    [u0 + 0.223, u1 - 0.211, -3.676, 4.018, low],
  ];
}
const direct = { P };
function secondaryWalls(out, range, level) {
  if (range.mode === 'front') return;
  for (const [u0, u1, v0, v1, base] of limits(range)) {
    const head = range.eaves - 0.144;
    box(
      out,
      direct,
      'rock',
      u0 - 0.011,
      u1 + 0.011,
      shape.foundation,
      base - 0.091,
      v0 - 0.009,
      v1 + 0.007,
      stone,
    );
    box(out, direct, 'plaster', u0, u1, base - 0.091, head, v0, v1, light);
    if (level < 1) continue;
    for (const f of [-1, 1]) {
      const orient = { P: (u, y, v) => (f > 0 ? P(u, y, v) : P(-u, y, -v)) };
      const a = f > 0 ? u0 : -u1,
        b = f > 0 ? u1 : -u0;
      const d = f > 0 ? v1 : -v0;
      box(out, orient, 'timber', a, b, head - 0.11, head + 0.027, d + 0.006, d + 0.118, dark);
      box(out, orient, 'timber', a, b, base + 0.047, base + 0.164, d + 0.006, d + 0.081, dark);
      if (level < 2) continue;
      const n = Math.ceil((b - a) / 1.91);
      for (let i = 0; i <= n; i++) {
        const x = a + ((b - a) * i) / n;
        box(
          out,
          orient,
          'post',
          x - 0.053,
          x + 0.053,
          base + 0.134,
          head,
          d - 0.017,
          d + 0.064,
          boards[i % boards.length],
        );
        if (i === n) continue;
        const next = a + ((b - a) * (i + 1)) / n;
        const width = (next - x) * 0.56;
        const v = (next + x) / 2,
          y = Math.min(head - 0.848, base + 0.42);
        box(
          out,
          orient,
          'plank',
          v - width / 2,
          v + width / 2,
          y,
          y + 0.823,
          d + 0.004,
          d + 0.066,
          boards[(i + 2) % boards.length],
        );
        for (const m of [0.123, 0.483, 0.69])
          box(
            out,
            orient,
            'timber',
            v - width / 2,
            v + width / 2,
            y + m,
            y + m + 0.044,
            d + 0.069,
            d + 0.113,
            dark,
          );
        box(out, orient, 'timber', v - 0.023, v + 0.024, y, y + 0.823, d + 0.069, d + 0.116, dark);
      }
    }
  }
}
function connection(out) {
  box(out, direct, 'timber', -10.988, -5.753, 3.305, 3.502, 4.068, 4.261, dark, true);
  box(out, direct, 'tile', -10.983, -5.762, 3.502, 3.619, 4.079, 4.244, tile[2], true);
}
function build(out, level) {
  for (const range of shape.ranges) {
    const F = frame(range);
    roof(out, F, level);
    rolls(out, F, level);
    secondaryWalls(out, range, level);
    if (range.mode === 'front') frontFacade(out, F, level);
  }
  connection(out);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
