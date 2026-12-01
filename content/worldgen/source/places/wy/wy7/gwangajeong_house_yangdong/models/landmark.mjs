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
const timber = rgb('927657');
const dark = rgb('66523d');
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
  const n = Math.ceil((2 * L) / [1, 1.57, 0.57, 0.304][level]);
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
    const count = Math.ceil((b - a) / (level === 2 ? 0.79 : 0.61)) + row;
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
const direct = { P, V: (u, v) => P(u, 0, v) };
const { centralPassage: passage, deckProfile: deck, piers, porchPosts } = shape;
const width = 0.195;

function cylinder(out, slot, u, v, a, b, r, tone, level) {
  const n = level < 2 ? 4 : 8;
  const at = (t, y, radius) => P(u + r * Math.cos(t) * radius, y, v + r * Math.sin(t) * radius);
  for (let i = 0; i < n; i++) {
    const s = (2 * Math.PI * i) / n,
      t = (2 * Math.PI * (i + 1)) / n,
      mid = (s + t) / 2;
    face(
      out,
      slot,
      [at(s, a, 1), at(t, a, 1), at(t, b, 0.953), at(s, b, 0.953)],
      tone,
      P(Math.cos(mid), 0, Math.sin(mid)),
    );
  }
}
function apertureWall(out, F, a, b, base, head, v, window, level) {
  const wood = boards[level % boards.length];
  const windowWidth = (b - a) * 0.577,
    c = (a + b) / 2;
  const l = c - windowWidth / 2,
    r = c + windowWidth / 2,
    y = base + 0.544,
    z = head - 0.349;
  const v0 = v - 0.081,
    v1 = v + 0.034;
  if (!window || level === 0) {
    box(out, F, 'plaster', a, b, base, head, v0, v1, light);
    return;
  }
  for (const [x, u] of [
    [a, l],
    [r, b],
  ])
    box(out, F, 'plaster', x, u, base, head, v0, v1, light);
  box(out, F, 'plaster', l, r, base, y, v0, v1, light);
  box(out, F, 'plaster', l, r, z, head, v0, v1, light);
  box(out, F, 'shade', l, r, y, z, v - 0.11, v - 0.087, rgb('cebf9e'));
  for (const x of [l, r, (l + r) / 2]) {
    box(out, F, 'timber', x - 0.039, x + 0.039, y - 0.026, z + 0.028, v0, v1 + 0.029, dark);
  }
  for (const x of [y, z]) {
    box(out, F, 'timber', l - 0.041, r + 0.042, x - 0.034, x + 0.034, v0, v1 + 0.025, dark);
  }
  if (level < 2) return;
  const n = level === 2 ? 5 : 8;
  for (let i = 1; i < n; i++) {
    const x = l + ((r - l) * i) / n;
    box(out, F, 'timber', x - 0.012, x + 0.013, y, z, v + 0.028, v + 0.055, wood);
  }
  for (let i = 1; i < 6; i++) {
    const x = y + ((z - y) * i) / 6;
    box(out, F, 'timber', l, r, x - 0.01, x + 0.01, v + 0.041, v + 0.063, wood);
  }
}
function courtPost(out, u, v, base, head, level, seed = 0) {
  const n = seed % boards.length;
  box(
    out,
    direct,
    'stone',
    u - width,
    u + width,
    base - 0.058,
    base + 0.115,
    v - width,
    v + width,
    stone,
  );
  cylinder(out, 'post', u, v, base + 0.084, head, 0.115 + (seed % 3) * 0.008, boards[n], level);
}
function rail(out, F, a, b, v, y, level) {
  const n = level === 0 ? 4 : Math.ceil((b - a) / 0.54),
    dy = 0.477;
  box(out, F, 'timber', a, b, y + 0.03, y + 0.174, v - 0.064, v + 0.061, dark);
  box(out, F, 'timber', a, b, y + dy, y + dy + 0.071, v - 0.053, v + 0.061, timber, true);
  for (let i = 0; i <= n; i++) {
    const u = a + ((b - a) * i) / n;
    if (level < 2) {
      box(out, F, 'post', u - 0.038, u + 0.038, y + 0.166, y + dy, v - 0.028, v + 0.04, timber);
      continue;
    }
    const shape = [
      [-0.064, 0],
      [0.064, 0],
      [0.058, 0.08],
      [0.038, 0.15],
      [0.066, 0.21],
      [0.094, 0.276],
      [-0.094, 0.276],
      [-0.071, 0.197],
      [-0.043, 0.123],
      [-0.052, 0.067],
    ];
    for (let j = 0; j < shape.length; j++) {
      const q = shape[j],
        p = shape[(j + 1) % shape.length];
      const vertices = [
        F.P(u, y + 0.329, v + 0.039),
        F.P(u + q[0], y + 0.181 + q[1], v + 0.039),
        F.P(u + p[0], y + 0.181 + p[1], v + 0.039),
      ];
      const tone = boards[i % boards.length];
      face(out, 'post', vertices, tone, F.V(0, 1));
      face(
        out,
        'post',
        vertices.map(([x, y, z]) => [x - F.V(0, 0.044)[0], y, z - F.V(0, 0.044)[2]]),
        tone,
        F.V(0, -1),
      );
    }
  }
}
const engraving = [
  [
    [0.49, 0.9, 0.56, 0.79],
    [0.19, 0.72, 0.83, 0.72],
    [0.29, 0.59, 0.74, 0.59],
    [0.31, 0.57, 0.31, 0.43],
    [0.73, 0.58, 0.73, 0.43],
    [0.31, 0.44, 0.73, 0.44],
    [0.21, 0.33, 0.83, 0.33],
    [0.2, 0.33, 0.21, 0.23],
    [0.83, 0.32, 0.83, 0.22],
    [0.36, 0.27, 0.68, 0.27],
    [0.53, 0.27, 0.53, 0.11],
    [0.53, 0.11, 0.4, 0.11],
  ],
  [
    [0.14, 0.78, 0.4, 0.86],
    [0.24, 0.86, 0.24, 0.14],
    [0.12, 0.64, 0.43, 0.64],
    [0.23, 0.62, 0.07, 0.32],
    [0.24, 0.61, 0.43, 0.37],
    [0.5, 0.88, 0.7, 0.79],
    [0.49, 0.73, 0.88, 0.73],
    [0.48, 0.73, 0.47, 0.55],
    [0.88, 0.73, 0.89, 0.54],
    [0.58, 0.61, 0.78, 0.61],
    [0.58, 0.61, 0.58, 0.5],
    [0.78, 0.61, 0.78, 0.5],
    [0.58, 0.5, 0.78, 0.5],
    [0.49, 0.41, 0.89, 0.41],
    [0.65, 0.46, 0.79, 0.16],
    [0.78, 0.38, 0.91, 0.25],
    [0.61, 0.37, 0.48, 0.24],
  ],
  [
    [0.11, 0.8, 0.5, 0.8],
    [0.25, 0.91, 0.29, 0.74],
    [0.38, 0.91, 0.35, 0.75],
    [0.15, 0.67, 0.47, 0.67],
    [0.16, 0.54, 0.47, 0.54],
    [0.29, 0.71, 0.29, 0.19],
    [0.12, 0.43, 0.48, 0.43],
    [0.12, 0.29, 0.49, 0.29],
    [0.11, 0.16, 0.49, 0.16],
    [0.59, 0.85, 0.86, 0.85],
    [0.59, 0.85, 0.59, 0.47],
    [0.86, 0.85, 0.86, 0.47],
    [0.58, 0.72, 0.86, 0.72],
    [0.59, 0.59, 0.87, 0.59],
    [0.62, 0.46, 0.63, 0.26],
    [0.63, 0.27, 0.51, 0.14],
    [0.77, 0.47, 0.77, 0.15],
    [0.78, 0.15, 0.9, 0.15],
    [0.88, 0.15, 0.91, 0.31],
  ],
];
function sign(out, a, b, y, v, level) {
  box(
    out,
    direct,
    'timber',
    a - 0.044,
    b + 0.044,
    y - 0.038,
    y + 0.399,
    v - 0.049,
    v + 0.012,
    dark,
  );
  box(out, direct, 'shade', a, b, y, y + 0.361, v + 0.011, v + 0.029, black);
  if (level < 2) return;
  const w = (b - a) / engraving.length,
    tone = rgb('dac49a');
  for (const [i, set] of engraving.entries())
    for (const [x0, y0, x1, y1] of set) {
      const c = a + 0.045 + i * w;
      const u = c + x0 * (w - 0.083),
        x = c + x1 * (w - 0.083),
        d = y + 0.029 + y0 * 0.309,
        z = y + 0.029 + y1 * 0.309;
      const dx = x - u,
        dy = z - d,
        k = 0.0087 / Math.hypot(dx, dy);
      const o = v + 0.034;
      face(
        out,
        'shade',
        [
          P(u - dy * k, d + dx * k, o),
          P(x - dy * k, z + dx * k, o),
          P(x + dy * k, z - dx * k, o),
          P(u + dy * k, d - dx * k, o),
        ],
        tone,
        P(0, 0, 1),
      );
    }
}
function attachedSteps(out, level) {
  for (const [i, row] of [shape.stairs, shape.courtSteps].entries()) {
    const n = i === 0 ? (level === 0 ? 3 : 6) : 2;
    const width = (row.lowerV - row.upperV) / n;
    for (let j = 0; j < n; j++) {
      const h = row.bottom + ((row.top - row.bottom) * (j + 1)) / n;
      const v = row.lowerV - (j + 1) * width,
        o = i === 0 ? 0.024 : 0.008;
      box(
        out,
        direct,
        'stone',
        row.u - row.half,
        row.u + row.half,
        row.bottom - 0.2,
        h,
        Math.min(v, v + width) - o,
        Math.max(v, v + width) + o,
        stone,
      );
    }
  }
}
function porchTrim(out, level) {
  for (const [u, v, grade] of porchPosts)
    box(
      out,
      direct,
      'rock',
      u - 0.429,
      u + 0.45,
      grade - 0.1,
      grade + 0.013,
      v - 0.387,
      v + 0.431,
      stone,
    );
  if (level < 2) return;
  for (let i = 0; i < 16; i++) {
    const u = -11.21 + i * 0.354;
    box(
      out,
      direct,
      'timber',
      u - 0.078,
      u + 0.079,
      2.287,
      2.452,
      1.875,
      6.645,
      boards[i % boards.length],
      true,
    );
  }
}
function frontFacade(out, form, level) {
  const y = deck.front,
    hi = form.eaves - 0.17,
    faceDepth = 6.146,
    back = 1.857;
  const [a, z] = [piers[0] - 0.268, piers.at(-1) + 0.167];
  const left = passage.u - passage.half,
    right = passage.u + passage.half;
  const deckStops = [
    [-5.877, left],
    [right, z],
  ];
  for (const [l, r] of deckStops) {
    box(out, direct, 'rock', l, r, shape.foundation, y - 0.043, back, 6.674, stone);
    box(out, direct, 'plaster', l, r, y - 0.076, y + 0.092, back, 6.694, light);
    stoneFace(out, direct, l, r, 6.677, y + 0.09, level);
  }
  box(
    out,
    direct,
    'timber',
    a - 0.043,
    z + 0.039,
    hi - 0.141,
    hi + 0.13,
    back,
    faceDepth + 0.131,
    dark,
    true,
  );
  const floor = deck.west;
  box(
    out,
    direct,
    'timber',
    a - 0.103,
    -5.893,
    floor - 0.071,
    floor + 0.021,
    1.782,
    6.596,
    timber,
    true,
  );
  for (const [u, v, grade] of porchPosts) {
    courtPost(out, u, v, grade - 0.007, hi, level, Math.round(u + 13.02));
  }
  attachedSteps(out, level);
  porchTrim(out, level);
  if (level === 0) {
    for (const [l, r] of [
      [-5.877, left],
      [right, z],
    ]) {
      box(out, direct, 'plaster', l, r, y + 0.03, hi, faceDepth - 0.108, faceDepth + 0.012, light);
      box(out, direct, 'plaster', l, r, y + 0.03, hi, back - 0.012, back + 0.111, light);
    }
    box(
      out,
      direct,
      'timber',
      a - 0.102,
      -5.906,
      floor + 0.027,
      floor + 0.548,
      6.508,
      6.572,
      timber,
    );
    box(
      out,
      direct,
      'stone',
      left,
      right,
      shape.foundation,
      passage.sill,
      passage.rear,
      passage.front,
      stone,
    );
    box(
      out,
      direct,
      'timber',
      left - 0.094,
      right + 0.101,
      passage.sill + 1.853,
      hi,
      1.645,
      6.378,
      dark,
      true,
    );
    return;
  }
  for (const u of piers.slice(3)) {
    courtPost(out, u, faceDepth, y - 0.029, hi, level, Math.round(u + 14.066));
  }
  for (const f of [1, -1]) {
    const d = f > 0 ? faceDepth : back;
    const F = { P: (u, y, v) => (f > 0 ? P(u, y, v) : P(-u, y, -v)) };
    for (const [i, p] of piers.slice(0, -1).entries()) {
      const lo = p + 0.088,
        b = piers[i + 1] - 0.076;
      if (i < 2 && f > 0) continue;
      const cut = [
        [lo, Math.min(b, left)],
        [Math.max(lo, right), b],
      ].filter(([e, t]) => t - e > 0.022);
      for (const [l, r] of cut) {
        const ar = f > 0 ? l : -r,
          br = f > 0 ? r : -l;
        apertureWall(out, F, ar, br, y + 0.053, hi - 0.08, d * f, (i + f) % 3 !== 0, level);
      }
    }
  }
  for (const u of [a, z]) {
    box(
      out,
      direct,
      'plaster',
      u - 0.041,
      u + 0.081,
      y + 0.024,
      hi,
      back,
      faceDepth - 0.068,
      light,
    );
  }
  const porchEnd = { P: (u, y, v) => P(-v, y, u), V: (u, v) => P(-v, 0, u) };
  rail(out, direct, a - 0.102, -5.906, 6.542, floor, level);
  rail(out, porchEnd, 3.476, 6.54, -a + 0.043, floor, level);
  if (level > 0) sign(out, -9.482, -7.672, hi - 0.39, faceDepth + 0.118, level);
  const vestibule = passage.sill;
  box(
    out,
    direct,
    'stone',
    left,
    right,
    shape.foundation,
    vestibule,
    passage.rear,
    passage.front,
    stone,
  );
  for (const u of [left, right]) {
    box(out, direct, 'post', u - 0.108, u + 0.107, vestibule, hi, 1.63, 6.35, dark);
  }
  box(
    out,
    direct,
    'timber',
    left - 0.094,
    right + 0.101,
    vestibule + 1.853,
    hi,
    1.645,
    6.378,
    dark,
    true,
  );
  if (level > 0) {
    for (const v of [6.463, 1.625]) {
      box(
        out,
        direct,
        'timber',
        left - 0.105,
        right + 0.105,
        2.022,
        2.207,
        v - 0.082,
        v + 0.092,
        timber,
        true,
      );
      for (const u of [left + 0.056, right - 0.056])
        box(
          out,
          direct,
          'post',
          u - 0.077,
          u + 0.079,
          vestibule,
          2.063,
          v - 0.039,
          v + 0.129,
          boards[3],
        );
    }
  }
}
function wing(out, range, level) {
  const [a, b, c, d] = range.extents,
    lo = a + 0.122,
    hi = b - 0.125,
    v = c + 0.251,
    w = d - 0.155;
  const base = range.deck,
    head = range.eaves - 0.167;
  const inner = a > 0 ? lo : hi,
    outer = a > 0 ? hi : lo;
  const threshold = a > 0 ? -0.746 : 0.546;
  box(out, direct, 'rock', lo, hi, shape.foundation, base - 0.115, v, w, stone);
  box(out, direct, 'plaster', lo, hi, base - 0.115, base + 0.013, v, w, light);
  box(out, direct, 'plaster', outer - 0.069, outer + 0.074, base, head, v, w, light);
  if (level === 0) {
    box(out, direct, 'plaster', lo, hi, base, head, v - 0.045, v + 0.061, light);
    return;
  }
  box(out, direct, 'timber', lo - 0.036, hi + 0.03, head - 0.109, head + 0.073, v, w, dark, true);
  box(out, direct, 'plaster', lo, hi, base, head, v - 0.045, v + 0.061, light);
  const uv = a > 0 ? 1 : -1;
  const R = { P: (u, y, v) => P(v * uv, y, u * -uv) };
  const is = inner * uv;
  const c0 = uv > 0 ? -w : v,
    c1 = uv > 0 ? -v : w;
  const q = uv > 0 ? -threshold : threshold;
  apertureWall(out, R, c0, q, base + 0.076, head, is, level > 0 && a > 0, level);
  box(
    out,
    R,
    'plank',
    q,
    c1,
    base + 0.065,
    head - 0.216,
    is + 0.416,
    is + 0.54,
    boards[a > 0 ? 0 : 3],
  );
  for (const q of [w, threshold, (threshold + v) / 2, v]) {
    courtPost(out, inner, q, base - 0.101, head, level, Math.round(q + 11));
  }
  box(
    out,
    direct,
    'timber',
    lo + 0.024,
    hi - 0.024,
    base + 0.038,
    base + 0.117,
    Math.max(v, threshold - 0.61),
    w + 0.036,
    timber,
    true,
  );
}
function rear(out, range, level) {
  const [a, b, c, d] = range.extents,
    v0 = c + 0.24,
    v1 = d - 0.071;
  const deckY = range.deck,
    head = range.eaves - 0.168;
  box(out, direct, 'rock', a + 0.072, b - 0.048, shape.foundation, deckY - 0.096, v0, v1, stone);
  box(
    out,
    direct,
    'timber',
    a + 0.052,
    b - 0.05,
    deckY - 0.142,
    deckY + 0.039,
    v0,
    v1 + 0.006,
    timber,
    true,
  );
  box(out, direct, 'timber', a + 0.06, b - 0.052, head - 0.128, head + 0.072, v0, v1, dark, true);
  if (level === 0) {
    box(out, direct, 'plaster', a + 0.071, b - 0.069, deckY, head, v0, v0 + 0.114, light);
    return;
  }
  const pi = [a + 0.193, -0.107, b - 0.189];
  for (const p of pi) courtPost(out, p, v1 - 0.06, deckY - 0.114, head, level, Math.round(p + 4));
  for (const [i, p] of pi.slice(0, -1).entries()) {
    const q = pi[i + 1],
      s = (p + q) / 2,
      w = (q - p) * 0.311;
    for (const [a, b] of [
      [p, s - w],
      [s + w, q],
    ])
      box(out, direct, 'plaster', a, b, deckY, head, v0, v0 + 0.111, light);
    box(out, direct, 'plaster', s - w, s + w, head - 0.436, head, v0, v0 + 0.111, light);
    box(
      out,
      direct,
      'plank',
      s - w,
      s + w,
      deckY,
      deckY + 0.329,
      v0,
      v0 + 0.113,
      boards[i % boards.length],
    );
    if (level > 0)
      box(
        out,
        direct,
        'plank',
        s - w - 0.083,
        s - w + 0.055,
        deckY + 0.294,
        head - 0.436,
        v0 - 0.032,
        v0 + 0.13,
        dark,
      );
  }
}
function connector(out, range, level) {
  const [a, b, c, d] = range.extents;
  const left = passage.u - passage.half,
    right = passage.u + passage.half;
  for (const [u, v] of [
    [a + 0.07, left - 0.016],
    [right + 0.016, b - 0.065],
  ]) {
    box(out, direct, 'rock', u, v, shape.foundation, deck.inner, c + 0.019, d, stone);
    box(
      out,
      direct,
      'plank',
      u,
      v,
      deck.inner,
      range.eaves - 0.139,
      c + 0.085,
      d - 0.046,
      boards[level % boards.length],
    );
  }
}
function build(out, level) {
  for (const range of shape.ranges) {
    const F = frame(range);
    roof(out, F, level);
    rolls(out, F, level);
    if (range.mode === 'front') frontFacade(out, F, level);
    else if (range.mode === 'wing') wing(out, range, level);
    else if (range.mode === 'rear') rear(out, range, level);
    else connector(out, range, level);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
