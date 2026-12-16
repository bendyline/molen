import {
  areaSign,
  cap,
  edge,
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { lathe } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import data from '../shelter-plan.json' with { type: 'json' };

export const surfaces = {
  sillar: surface('wall', 'stone_limestone_weathered', 0.97),
  carve: surface('trim', 'stone_limestone_raw', 0.92),
  joint: surface('foundation', 'stone_ashlar', 0.93),
  // Generic regional choice: no open source shows the roof finish, so the barrel nave reads as a sillar vault.
  roof: surface('roof', 'stone_limestone_raw', 0.9),
  paint: surface('wall', 'stucco', 0.95),
  wood: surface('door', 'wood_plain', 0.91),
  metal: surface('trim', 'metal_painted', 0.83, 0.22),
  shade: {
    slot: 'window',
    name: 'Recessed glazing and deep openings',
    localRef: 'palette:#ffffff',
    roughness: 0.96,
  },
};
const c = palette({
  wall: 'beb5a8',
  warmth: 'cfc3b4',
  carved: 'd2c5b1',
  deeper: 'a99c89',
  crown: 'd9cbbb',
  cold: 'ada497',
  roof: 'c4bcae',
  sandstone: 'c5b9a8',
  shade: '343946',
  grille: '35342d',
  darkWood: '63503c',
  panel: '956641',
  bell: '63543c',
  tower: 'a5b9c4',
  cupola: 'b7c4c7',
});
const [X, Z] = data.axis;
const ring = data.outline;
const orient = ([x, y, z]) => [x * X[0] + z * Z[0], y, x * X[1] + z * Z[1]];
const framed = (o) => ({
  addTriangle: (s, r, p, n, u, col) => o.addTriangle(s, r, p.map(orient), orient(n), u, col),
  addQuad: (s, r, p, n, u, col) => o.addQuad(s, r, p.map(orient), orient(n), u, col),
  addConvexPolygon: (s, r, p, n, u, col) =>
    o.addConvexPolygon(s, r, p.map(orient), orient(n), u, col),
});
const low = -4.06;
const bodyHeight = 12.31;
const sign = areaSign(ring);
const front = edge(ring[0], ring[1], sign);
const CX = front.length * 0.51;
const pairs = (p) => p.map((a, i) => [a, p[(i + 1) % p.length]]);
const rect = (a, b, l, h) => [
  [a, l],
  [b, l],
  [b, h],
  [a, h],
];
const reverse = (w) => ({ p: w.p, normal: w.normal.map((v) => -v) });
const tint = (a, b, n) => a.map((v, i) => mix(v, b[i], n));
const noise = (a, b) => ((917 * a * a + 43 * a + 337 * b * b + 299 * b + 1963) % 3989) / 3988;
const oval = (x, y, r, t, n) =>
  Array.from({ length: n }, (_, i) => [
    x + r * Math.cos((i * 2 * Math.PI) / n),
    y + t * Math.sin((i * 2 * Math.PI) / n),
  ]);
const arch = (x, r, b, s, h, n) => [
  [x - r, b],
  [x + r, b],
  ...Array.from({ length: n + 1 }, (_, i) => [
    x + r * Math.cos((i * Math.PI) / n),
    s + h * Math.sin((i * Math.PI) / n),
  ]),
];
const area = (p) => pairs(p).reduce((s, [[a, b], [x, y]]) => s + a * y - b * x, 0);
const moved = (q, x, y, f) => q.map(([a, b]) => [mix(x, a, f), mix(y, b, f)]);

function sheet(o, s, w, region, d, col, holes = []) {
  const pts = [...region, ...holes.flat()];
  let k = region.length;
  const tris = earcut(
    pts.flat(),
    holes.map((p) => {
      const i = k;
      k += p.length;
      return i;
    }),
  );
  for (let i = 0; i < tris.length; i += 3)
    face(
      o,
      s,
      tris.slice(i, i + 3).map((j) => w.p(...pts[j], d)),
      w.normal,
      col,
    );
}
function faceRect(o, s, w, a, b, l, h, d, col) {
  face(o, s, [w.p(a, l, d), w.p(b, l, d), w.p(b, h, d), w.p(a, h, d)], w.normal, col);
}
function body(o, slot, p, lo, hi, col, roof = true) {
  const sign = areaSign(p);
  for (const [a, b] of pairs(p)) {
    const w = edge(a, b, sign);
    faceRect(o, slot, w, 0, w.length, lo, hi, 0, col);
  }
  if (roof) cap(o, slot, p, hi, col);
}
function slab(o, s, w, a, b, l, h, d0, d1, col) {
  const p = [
    [a, d0],
    [b, d0],
    [b, d1],
    [a, d1],
  ].map(([x, d]) => {
    const [u, , z] = w.p(x, 0, d);
    return [u, z];
  });
  body(o, s, p, l, h, col);
}
function returns(o, s, w, poly, front, back, col, interior = true) {
  const seed = poly.reduce((a, b) => a.map((v, i) => v + b[i] / poly.length), [0, 0]);
  for (const [a, b] of pairs(poly)) {
    const c = w.p(mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5));
    const normal = w.p(...seed).map((v, i) => (v - c[i]) * (interior ? 1 : -1));
    face(o, s, [w.p(...a, front), w.p(...b, front), w.p(...b, back), w.p(...a, back)], normal, col);
  }
}
function surround(o, s, w, i, j, d, col) {
  for (let k = 0; k < i.length; k++) {
    const m = (k + 1) % i.length;
    const p = [i[k], i[m], j[m], j[k]];
    if (Math.abs(area(p)) < 1e-8) continue;
    face(
      o,
      s,
      p.map((q) => w.p(...q, d)),
      w.normal,
      col,
    );
  }
}

function column(o, w, x, l, h, r, d, level) {
  const [cx, , cz] = w.p(x, 0, d);
  const q = h - l;
  const outline = [
    [l, 1.1],
    [l + q * 0.045, 1.05],
    [l + q * 0.086, 0.82],
    [l + q * 0.685, 0.71],
    [l + q * 0.826, 0.69],
    [l + q * 0.894, 0.93],
    [l + q * 0.939, 1.08],
    [h, 1.24],
  ];
  const keep = [
    [0, 7],
    [0, 2, 4, 7],
    [0, 2, 3, 4, 5, 7],
    [0, 1, 2, 3, 4, 5, 6, 7],
  ][level];
  lathe(
    o,
    'carve',
    [cx, cz],
    keep.map((i) => [outline[i][0], r * outline[i][1], r * outline[i][1]]),
    [4, 6, 8, 12][level],
    c.carved,
  );
  if (level > 1) {
    slab(
      o,
      'joint',
      w,
      x - r * 1.22,
      x + r * 1.22,
      l - 0.05,
      l + q * 0.035,
      d + r * 1.2,
      d - r * 1.04,
      c.sandstone,
    );
    const n = level === 3 ? 8 : 5;
    for (let k = 0; k < n; k++) {
      const a = (k * 2 * Math.PI) / n;
      const A = [cx + Math.cos(a) * r * 0.69, h - q * 0.115, cz + Math.sin(a) * r * 0.69];
      const B = [cx + Math.cos(a) * r * 1.15, h - q * 0.033, cz + Math.sin(a) * r * 1.15];
      tube(o, 'carve', A, B, r * 0.108, c.crown, 4);
    }
  }
}
function molding(o, w, a, b, y, d, scale, level) {
  const profile =
    level < 2
      ? [[0, 0.2, 0.23]]
      : [
          [0, 0.29, 0.15],
          [0.29, 0.13, 0.23],
          [0.42, 0.069, 0.37],
          [0.489, 0.17, 0.45],
        ];
  for (const [z, h, d0] of profile)
    slab(
      o,
      'joint',
      w,
      a,
      b,
      y + scale * z,
      y + scale * (z + h),
      d + d0 * scale,
      d - 0.13,
      c.crown,
    );
  if (level !== 3) return;
  const n = Math.ceil((b - a) / 0.37);
  for (let i = 0; i < n; i++) {
    const x = mix(a, b, (i + 0.5) / n);
    faceRect(
      o,
      'carve',
      w,
      x - 0.035,
      x + 0.035,
      y + 0.305 * scale,
      y + 0.397 * scale,
      d + 0.243 * scale,
      c.cold,
    );
  }
}
function vine(o, w, x, y, r, turn, flip, d, level) {
  const n = level === 3 ? 13 : 8;
  const point = (i) => {
    const f = i / n;
    const s = (0.72 + 0.94 * f) * Math.PI;
    return w.p(x + Math.cos(s) * r * f * flip, y + r * Math.sin(s) * f * turn, d + 0.023 * (1 - f));
  };
  for (let i = 0; i < n; i++)
    tube(o, 'carve', point(i), point(i + 1), r * (0.053 - (0.025 * i) / n), c.carved, 4);
}
function vines(o, w, x, y, width, height, d, offset, level) {
  if (level < 2) return;
  const n = level === 3 ? Math.round(height / 0.44) : Math.round(height / 0.69);
  for (let i = 0; i < n; i++) {
    const v = y + ((i + 0.5) * height) / n;
    const reach = width * (0.34 + 0.19 * noise(i, offset));
    vine(
      o,
      w,
      x - (i % 2) * width * 0.1,
      v,
      reach,
      i % 3 === 0 ? -1 : 1,
      i % 2 === 0 ? 1 : -1,
      d,
      level,
    );
    if (level === 3) {
      const rx = 0.075 + noise(i, offset + 7) * 0.13;
      const cx = x + (i % 2 === 0 ? 1 : -1) * width * 0.26;
      const p = [
        [cx - rx, v],
        [cx - rx * 0.15, v - rx * 0.65],
        [cx + rx * 0.81, v - rx * 0.14],
        [cx + rx, v + rx * 0.37],
        [cx + rx * 0.22, v + rx * 0.67],
        [cx - rx * 0.61, v + rx * 0.26],
      ];
      sheet(o, 'carve', w, p, d + 0.016, tint(c.carved, c.cold, 0.57));
    }
  }
}
function rosette(o, w, x, y, r, d, level) {
  const n = level === 3 ? 10 : 7;
  const outer = oval(x, y, r, r, n * 2),
    inner = oval(x, y, r * 0.83, r * 0.83, n * 2);
  surround(o, 'carve', w, inner, outer, d, c.crown);
  sheet(o, 'joint', w, inner, d - 0.015, c.sandstone);
  if (level < 2) return;
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n;
    const [s, k] = [Math.cos(a), Math.sin(a)];
    const leaf = [
      [0.13, 0],
      [0.35, 0.12],
      [0.67, 0.069],
      [0.62, -0.085],
      [0.34, -0.11],
    ].map(([h, t]) => [x + r * (s * h - k * t), y + r * (k * h + s * t)]);
    sheet(o, 'carve', w, leaf, d + 0.039, c.carved);
  }
}
function window(o, w, q, d, level, col) {
  const centroid = q.reduce((a, b) => a.map((v, i) => v + b[i] / q.length), [0, 0]);
  surround(o, 'carve', w, q, moved(q, ...centroid, 1.22), d + 0.065, c.carved);
  returns(o, 'joint', w, q, d + 0.065, d - 0.36, c.deeper);
  sheet(o, 'shade', w, q, d - 0.35, col);
  if (level < 2) return;
  const [lo, hi] = [Math.min(...q.map((p) => p[1])), Math.max(...q.map((p) => p[1]))];
  for (const x of [-0.22, 0, 0.22])
    faceRect(
      o,
      'metal',
      w,
      centroid[0] + x - 0.018,
      centroid[0] + x + 0.018,
      lo + 0.09,
      hi - 0.24,
      d - 0.25,
      c.grille,
    );
}
function ashlar(o, w, level, holes = []) {
  if (level < 2) return;
  const rows = level === 3 ? 30 : 16;
  const cols = Math.ceil(w.length / (level === 3 ? 0.7 : 1.46));
  for (let row = 0; row < rows; row++) {
    const y = mix(low, bodyHeight, row / rows) + 0.016,
      h = mix(low, bodyHeight, (row + 1) / rows) - 0.017;
    const pos = (i) =>
      i === 0 || i === cols ? i : i + (row % 2) * 0.45 + (noise(i, row) - 0.5) * 0.5;
    for (let col = 0; col < cols; col++) {
      const a = (w.length * pos(col)) / cols + 0.017,
        b = (w.length * pos(col + 1)) / cols - 0.017;
      if (holes.some(([x0, x1, y0, y1]) => a < x1 && b > x0 && y < y1 && h > y0)) continue;
      faceRect(
        o,
        'sillar',
        w,
        a,
        b,
        y,
        h,
        0.012 + 0.007 * noise(row + 3, col),
        tint(c.wall, c.warmth, 0.38 + 0.51 * noise(row, col)),
      );
    }
  }
}
function shell(o, w, x, r, base, peak, front, back, level) {
  const n = [6, 9, 14, 22][level];
  const shape = arch(x, r, base, peak - r * 0.63, r * 0.63, n);
  const outer = arch(x, r + 0.103, base - 0.04, peak - r * 0.63, r * 0.63 + 0.1, n);
  surround(o, 'carve', w, shape, outer, front, c.carved);
  returns(o, 'joint', w, shape, front, back, c.deeper);
  sheet(o, 'carve', w, shape, back, c.sandstone);
  const lift = Math.min(0.24, r * 0.27);
  if (level >= 1)
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.15) * Math.PI) / n,
        b = ((i + 0.8) * Math.PI) / n;
      const at = (t) =>
        w.p(
          x + Math.cos(t) * (r - 0.032),
          peak - r * 0.63 + Math.sin(t) * (r * 0.63 - 0.022),
          front - 0.045,
        );
      const [A, B] = [at(a), at(b)];
      face(
        o,
        'carve',
        [w.p(x, peak - r * 0.66, back + lift), A, B],
        w.normal,
        tint(c.carved, c.deeper, 0.14 + 0.47 * noise(i, 9)),
      );
    }
}
function entry(o, w, x, level) {
  const r = 1.51,
    base = 0.09,
    spring = 3.29,
    rise = 1.29,
    n = [6, 10, 17, 25][level];
  const inner = arch(x, r, base, spring, rise, n);
  const innerBand = arch(x, r + 0.11, base - 0.028, spring, rise + 0.13, n);
  const outer = arch(x, r + 0.5, base - 0.062, spring, rise + 0.46, n);
  surround(o, 'carve', w, inner, innerBand, 0.425, c.crown);
  returns(o, 'joint', w, innerBand, 0.428, 0.341, c.deeper, false);
  surround(o, 'carve', w, innerBand, outer, 0.341, c.carved);
  returns(o, 'joint', w, outer, 0.341, 0.016, c.cold, false);
  returns(o, 'joint', w, inner, 0.428, -0.568, c.deeper);
  sheet(o, 'wood', w, inner, -0.565, c.darkWood);
  if (level === 0) return;
  const glass = arch(x, r - 0.1, 2.17, spring, rise - 0.11, n);
  sheet(o, 'shade', w, glass, -0.552, c.shade);
  for (let i = -3; i <= 3; i++) {
    const u = x + i * 0.341;
    faceRect(
      o,
      'wood',
      w,
      u - 0.026,
      u + 0.026,
      2.12,
      spring + (rise - 0.125) * Math.sqrt(Math.max(0, 1 - ((u - x) / (r - 0.1)) ** 2)),
      -0.525,
      c.panel,
    );
  }
  for (const y of [2.08, 2.74, 3.22])
    faceRect(o, 'wood', w, x - r + 0.054, x + r - 0.054, y, y + 0.042, -0.522, c.panel);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++) {
      const a = x - r + 0.11 + i * 0.698,
        y = base + 0.1 + j * 0.607;
      faceRect(
        o,
        'wood',
        w,
        a,
        a + 0.635,
        y,
        y + 0.545,
        -0.539,
        tint(c.panel, c.darkWood, 0.12 + 0.28 * noise(i, j)),
      );
    }
  if (level < 2) return;
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.07) * Math.PI) / n,
      b = ((i + 0.88) * Math.PI) / n;
    const at = (t, f) => w.p(x + (r + f) * Math.cos(t), spring + (rise + f) * Math.sin(t), 0.357);
    face(
      o,
      'carve',
      [at(a, 0.149), at(b, 0.149), at(b, 0.464), at(a, 0.464)],
      w.normal,
      tint(c.carved, c.crown, 0.44 + 0.45 * noise(i, 20)),
    );
    if (level === 3) {
      const u = (a + b) * 0.5;
      rosette(
        o,
        w,
        x + (r + 0.29) * Math.cos(u),
        spring + (rise + 0.29) * Math.sin(u),
        0.097,
        0.382,
        1,
      );
    }
  }
  for (const side of [-1, 1])
    vines(o, w, x + side * 1.81, base + 0.34, 0.25, 3.04, 0.368, side + 18, level);
}
function archWindow(o, w, x, b, s, r, h, level) {
  const n = [5, 8, 13, 19][level],
    hole = arch(x, r, b, s, h, n);
  window(o, w, hole, 0, level, c.shade);
  if (level < 1) return;
  for (let i = -3; i <= 3; i++) {
    const u = x + i * r * 0.24,
      top = s + h * Math.sqrt(1 - (i * 0.24) ** 2);
    tube(o, 'metal', w.p(u, b + 0.06, -0.21), w.p(u, top - 0.06, -0.21), 0.016, c.grille, 4);
  }
}
function carvedFoliage(o, w, x, base, breadth, height, handedness, depth) {
  const span = height / 5;
  for (let i = 0; i < 5; i++) {
    const y = base + i * span;
    const pull = handedness * (i % 2 ? -1 : 1);
    const stem = (t) =>
      w.p(x + pull * breadth * 0.22 * Math.sin(t * Math.PI), y + span * t, depth + 0.016);
    for (let j = 0; j < 5; j++) {
      tube(o, 'carve', stem(j / 5), stem((j + 1) / 5), 0.023, c.carved, 5);
    }
    for (const sign of [-1, 1]) {
      const vx = x + sign * breadth * (0.23 + 0.075 * noise(i + (sign + 1) * 3, 13));
      const vy = y + span * (sign === pull ? 0.39 : 0.59);
      const whirl = (j) => {
        const f = j / 9;
        const a = (j * Math.PI * 2) / 9;
        const reach = 1 - f * 0.42;
        return w.p(
          vx + sign * breadth * Math.cos(a) * 0.25 * reach,
          vy + Math.sin(a) * span * 0.32 * reach,
          depth + 0.021 * f,
        );
      };
      for (let j = 0; j < 9; j++) {
        tube(
          o,
          'carve',
          whirl(j),
          whirl(j + 1),
          mix(0.031, 0.019, j / 9),
          tint(c.carved, c.crown, 0.58),
          5,
        );
      }
      for (const phase of [0, 1, 2]) {
        const t = vx + sign * phase * breadth * 0.051;
        const h = vy + span * (0.15 + 0.09 * phase);
        const vec = sign * breadth * 0.18;
        const leaf = [
          [t, h],
          [t + vec * 0.47, h + 0.048],
          [t + vec, h + 0.118],
          [t + vec * 0.37, h + 0.087],
          [t - vec * 0.075, h + 0.036],
        ];
        sheet(o, 'carve', w, leaf, depth + 0.052 + 0.003 * phase, tint(c.carved, c.crown, 0.47));
      }
    }
  }
}
function carvedFacade(o, level) {
  const w = front,
    x = CX,
    n = [6, 10, 17, 25][level];
  const gate = arch(x, 1.51, 0.09, 3.29, 1.29, n);
  const upper = arch(x, 0.935, 7.5, 9.22, 0.94, n);
  const side = arch(2.73, 0.68, 7.28, 9.04, 0.77, [5, 8, 13, 19][level]);
  const lowerRight = rect(w.length - 3.51, w.length - 2.94, 3.23, 4.54);
  const lowerLeft = rect(2.14, 2.73, 3.02, 4.9);
  const lowerNiches = [-3.43, 3.43].map((q) => arch(x + q, 0.704, 1.6, 3.64, 0.44, n));
  sheet(o, 'sillar', w, rect(0, w.length, low, bodyHeight), 0, c.wall, [
    gate,
    upper,
    side,
    lowerRight,
    lowerLeft,
    ...lowerNiches,
  ]);
  ashlar(o, w, level, [
    [x - 5.41, x + 5.41, 0.09, 11.82],
    [1.91, 3.55, 7.1, 9.92],
    [2.04, 2.78, 2.96, 5],
    [w.length - 3.56, w.length - 2.89, 3.12, 4.63],
  ]);
  const extent = 5.42;
  if (level > 0) {
    const borders = [
      [x - extent, x - 1.96, 0.07, 5.75],
      [x + 1.96, x + extent, 0.07, 5.75],
      [x - extent, x - 1.08, 6.1, 11.77],
      [x + 1.08, x + extent, 6.1, 11.77],
    ];
    for (const [i, [a, b, y, h]] of borders.entries()) {
      const holes = i < 2 ? [lowerNiches[i]] : [];
      sheet(o, 'joint', w, rect(a, b, y, h), 0.054, c.sandstone, holes);
      if (level >= 2)
        for (const q of [a + 0.35, b - 0.39])
          vines(o, w, q, y + 0.27, 0.72, h - y - 0.51, 0.109, i + 2, level);
    }
  }
  entry(o, w, x, level);
  archWindow(o, w, 2.73, 7.28, 9.04, 0.68, 0.77, level);
  for (const q of [lowerRight, lowerLeft]) window(o, w, q, 0, level, c.shade);
  const upperOuter = arch(x, 1.46, 7.34, 9.32, 1.39, n);
  surround(o, 'carve', w, upper, upperOuter, 0.32, c.carved);
  returns(o, 'joint', w, upper, 0.32, -0.55, c.deeper);
  sheet(o, 'shade', w, upper, -0.54, c.shade);
  if (level > 0) {
    const hollowY = 9.12;
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.12) * Math.PI) / n,
        b = ((i + 0.86) * Math.PI) / n;
      const at = (t) => w.p(x + 1.2 * Math.cos(t), hollowY + 1.28 * Math.sin(t), 0.2);
      face(
        o,
        'carve',
        [w.p(x, hollowY - 0.09, -0.34), at(a), at(b)],
        w.normal,
        tint(c.carved, c.deeper, 0.17 + 0.54 * noise(i, 8)),
      );
    }
    for (const u of [-0.58, -0.29, 0, 0.29, 0.58])
      faceRect(o, 'wood', w, x + u - 0.019, x + u + 0.019, 7.51, 8.99, -0.513, c.panel);
    for (const y of [7.91, 8.27, 8.65, 8.98])
      faceRect(o, 'wood', w, x - 0.917, x + 0.917, y, y + 0.033, -0.511, c.panel);
    slab(o, 'joint', w, x - 1.27, x + 1.27, 7.04, 7.43, 0.71, 0.02, c.crown);
    if (level >= 2)
      for (let i = 0; i < 9; i++) {
        column(o, w, x - 1.03 + i * 0.254, 7.18, 7.52, 0.055, 0.58, 1);
      }
  }
  for (const q of [-3.43, 3.43]) {
    shell(o, w, x + q, 0.704, 1.6, 4.083, 0.3, -0.19, level);
    if (level > 0) molding(o, w, x + q - 0.78, x + q + 0.78, 1.52, 0.2, 0.53, level);
  }
  const lower = [-4.58, -2.25, 2.25, 4.58];
  for (const q of lower) {
    slab(o, 'joint', w, x + q - 0.37, x + q + 0.37, 0.11, 0.98, 0.78, 0.045, c.crown);
    column(o, w, x + q, 1.0, 5.23, 0.263, 0.58, level);
    molding(o, w, x + q - 0.5, x + q + 0.5, 5.3, 0.44, 0.66, level);
    if (level >= 2) rosette(o, w, x + q, 0.595, 0.225, 0.804, level);
  }
  if (level > 0)
    for (const q of [-3.15, 3.15]) {
      slab(o, 'joint', w, x + q - 0.38, x + q + 0.38, 6.22, 7.03, 0.69, 0.07, c.sandstone);
      column(o, w, x + q, 7.04, 11.37, 0.294, 0.56, level);
      molding(o, w, x + q - 0.57, x + q + 0.57, 11.36, 0.42, 0.72, level);
      const out = x + q + Math.sign(q) * 1.49;
      slab(o, 'joint', w, out - 0.31, out + 0.31, 6.27, 7.52, 0.41, 0.057, c.sandstone);
      if (level >= 2) rosette(o, w, out, 8.35, 0.414, 0.285, level);
    }
  if (level === 3) {
    for (const side of [-1, 1]) {
      carvedFoliage(o, w, x + side * 5.06, 0.87, 0.55, 4.4, side, 0.162);
      carvedFoliage(o, w, x + side * 3.85, 7.05, 0.72, 4.06, side, 0.162);
      carvedFoliage(o, w, x + side * 2.36, 7.38, 0.62, 3.42, -side, 0.165);
      carvedFoliage(o, w, x + side * 1.77, 7.55, 0.53, 3.18, side, 0.173);
      carvedFoliage(o, w, x + side * 4.18, 1.41, 0.49, 3.76, -side, 0.164);
    }
  }
  molding(o, w, x - 5.26, x + 5.26, 5.58, 0.36, 0.86, level);
  molding(o, w, x - 4.34, x + 4.34, 11.59, 0.19, 0.61, level);
  molding(o, w, 0.042, w.length - 0.041, bodyHeight - 0.14, 0.026, 0.43, Math.min(2, level));
  if (level > 0) {
    slab(o, 'joint', w, x - 1.64, x + 1.64, low, 0.079, 0.71, -0.02, c.crown);
    slab(o, 'joint', w, x + 1.68, w.length - 0.05, 1.26, 1.45, 0.218, -0.051, c.cold);
  }
  if (level >= 2)
    for (let i = 0; i < 6; i++) {
      const q = w.length - 5.73 + i * 0.92;
      rosette(o, w, q, 11.8, 0.153, 0.061, 1);
    }
}
function roofVault(o, level) {
  const rim0 = [
    [-6.303, -39.77],
    [5.787, -39.26],
    [5.79, 33.42],
    [-6.31, 33.42],
  ];
  const y = 11.94,
    h = 2.28,
    n = [5, 8, 13, 22][level];
  const at = (tip, j, raise = 0) => {
    const a = (Math.PI * j) / n;
    const k = (1 - Math.cos(a)) * 0.5;
    const [left, right] = tip ? [rim0[3], rim0[2]] : [rim0[0], rim0[1]];
    return [mix(left[0], right[0], k), y + h * Math.sin(a) + raise, mix(left[1], right[1], k)];
  };
  for (let i = 0; i < n; i++) {
    const n0 = [-Math.cos((Math.PI * (i + 0.5)) / n), 0.77, 0];
    face(
      o,
      'roof',
      [at(true, i), at(false, i), at(false, i + 1), at(true, i + 1)],
      n0,
      tint(c.roof, c.crown, 0.18 + 0.34 * noise(i, 63)),
    );
    if (level >= 2)
      tube(
        o,
        'roof',
        at(true, i, 0.015),
        at(false, i, 0.015),
        level === 3 ? 0.035 : 0.045,
        c.roof,
        4,
      );
    if (i === 0) continue;
    for (const tip of [true, false])
      face(o, 'sillar', [at(tip, 0), at(tip, i), at(tip, i + 1)], [0, 0, tip ? 1 : -1], c.wall);
  }
}
function nave(o, level) {
  for (const [i, [a, b]] of pairs(ring).entries()) {
    if (i === 0) continue;
    const w = edge(a, b, sign);
    faceRect(o, 'sillar', w, 0, w.length, low, 11.98, 0, c.wall);
    if (level >= 2 && i !== 3 && i !== 5) ashlar(o, w, level);
  }
  cap(o, 'sillar', ring, 11.98, c.sandstone);
  roofVault(o, level);
  if (level >= 2)
    for (const x of [-6.59, 6.04])
      for (let i = 0; i < 8; i++) {
        const z = -18.15 + i * 6.32;
        tube(o, 'joint', [x, 11.96, z], [x - Math.sign(x) * 0.49, 12.52, z], 0.16, c.cold, 5);
      }
}
function bellStage(o, level) {
  const x = 7.74,
    z = 27.4;
  const r = [
    [x - 2.41, z - 2.42],
    [x + 2.41, z - 2.42],
    [x + 2.41, z + 2.42],
    [x - 2.41, z + 2.42],
  ];
  const s = areaSign(r);
  body(o, 'sillar', r, 11.8, 13.34, c.wall);
  for (const [i, [a, b]] of pairs(r).entries()) {
    const w = edge(a, b, s),
      x = w.length * 0.5,
      n = [5, 8, 15, 21][level];
    const archHole = arch(x, 0.98, 13.45, 16.4, 0.89, n);
    const circle = oval(x, 18.16, 0.294, 0.306, [8, 10, 16, 22][level]);
    const panel = rect(0, w.length, 13.26, 19.06);
    const holes = level === 0 ? [archHole] : [archHole, circle];
    sheet(o, 'paint', w, panel, 0, c.tower, holes);
    if (level > 0) {
      sheet(o, 'paint', reverse(w), panel, -0.28, c.tower, holes);
      for (const q of holes) {
        returns(o, 'carve', w, q, 0.012, -0.285, c.cold);
        const mid = q.reduce((a, b) => a.map((v, i) => v + b[i] / q.length), [0, 0]);
        surround(o, 'carve', w, q, moved(q, ...mid, 1.105), 0.038, c.crown);
      }
      for (const u of [0.15, w.length - 0.15])
        slab(o, 'carve', w, u - 0.15, u + 0.15, 13.23, 19.03, 0.163, -0.031, c.crown);
      if (level >= 2 && i % 2 === 0)
        for (let j = 1; j <= 12; j++) {
          const y = 13.34 + j * 0.458;
          const [a, b] = [0.31, w.length - 0.31];
          if (y > 17.41 && y < 17.77) faceRect(o, 'paint', w, a, b, y, y + 0.028, 0.017, c.cupola);
          else
            for (const [u, v] of [
              [a, x - 1.11],
              [x + 1.11, b],
            ])
              faceRect(o, 'paint', w, u, v, y, y + 0.024, 0.016, c.cupola);
        }
    }
    slab(o, 'carve', w, -0.06, w.length + 0.06, 19.02, 19.26, 0.18, -0.04, c.crown);
    if (level > 0) molding(o, w, -0.065, w.length + 0.065, 19.18, 0.12, 0.64, level);
  }
  cap(o, 'joint', r, 19.53, c.crown);
  lathe(
    o,
    'paint',
    [x, z],
    [
      [19.45, 2.04, 2.06],
      [19.82, 2.09, 2.1],
      [20.08, 1.97, 1.98],
      [20.43, 1.74, 1.74],
      [20.96, 1.22, 1.23],
      [21.23, 0.71, 0.71],
      [21.47, 0.36, 0.36],
      [21.55, 0.23, 0.23],
    ],
    [8, 12, 20, 28][level],
    c.cupola,
  );
  lathe(
    o,
    'carve',
    [x, z],
    [
      [21.45, 0.242, 0.242],
      [21.57, 0.315, 0.315],
      [21.68, 0.286, 0.286],
      [21.82, 0.19, 0.19],
      [21.97, 0.046, 0.046],
    ],
    [5, 8, 12, 16][level],
    c.crown,
  );
  tube(o, 'metal', [x, 21.89, z], [x, 22.78, z], 0.033, c.grille, 4);
  tube(o, 'metal', [x - 0.26, 22.51, z], [x + 0.26, 22.51, z], 0.027, c.grille, 4);
  if (level > 0) {
    lathe(
      o,
      'metal',
      [x, z],
      [
        [14.72, 0.56, 0.56],
        [14.89, 0.59, 0.59],
        [15.04, 0.48, 0.48],
        [15.69, 0.31, 0.31],
        [16.08, 0.19, 0.19],
      ],
      [5, 9, 16, 23][level],
      c.bell,
    );
    tube(o, 'metal', [x, 16.03, z], [x, 16.55, z], 0.065, c.bell, 6);
    tube(o, 'metal', [x - 1.24, 16.5, z], [x + 1.24, 16.5, z], 0.072, c.grille, 6);
  }
}
function build(d, level) {
  const o = framed(d);
  nave(o, level);
  carvedFacade(o, level);
  bellStage(o, level);
}
export const buildSkyline = (o) => build(o, 0);
export const buildDistrict = (o) => build(o, 1);
export const buildStreet = (o) => build(o, 2);
export const buildCloseup = (o) => build(o, 3);
export const buildMaster = buildCloseup;
