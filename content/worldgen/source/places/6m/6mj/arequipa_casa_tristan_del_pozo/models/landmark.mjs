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
  sillar: surface('wall', 'stone_limestone', 0.96),
  carve: surface('trim', 'stone_limestone_raw', 0.92),
  joint: surface('foundation', 'stone_ashlar', 0.93),
  roof: surface('roof', 'concrete_plain', 0.95),
  wood: surface('door', 'wood_plain', 0.93),
  metal: surface('trim', 'metal_painted', 0.83, 0.25),
  paving: surface('foundation', 'stone_basalt', 0.94),
  shade: {
    slot: 'window',
    name: 'Dark bronze shadow glazing',
    localRef: 'palette:#ffffff',
    roughness: 0.85,
  },
};
const c = palette({
  wall: 'c0b4a2',
  warmth: 'd5c8b6',
  carved: 'd4c4ad',
  deeper: 'a49681',
  crown: 'ded0bd',
  cold: 'ac9f8c',
  roof: 'b5a995',
  sandstone: 'cabba4',
  shade: '423d37',
  grille: '3f3c36',
  darkWood: '644936',
  panel: '906b4d',
  court: '978f80',
  warmPaving: 'a3937d',
  sill: '7e776b',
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
const low = -0.84;
const bodyHeight = 5.74;
const sign = areaSign(ring);
const front = edge(ring[0], ring[1], sign);
const courts = data.courts;
const gateX = data.entrance[0];
const gateU = gateX - ring[0][0];
const roomLevels = [0.15, 0.67];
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
function ashlar(o, w, level, holes = []) {
  if (level < 2) return;
  const rows = level === 3 ? 15 : 9;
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
function wallRange(o, w, base, top, holes, level) {
  const outline = rect(0, w.length, base, top);
  const clipped = holes.filter((q) => q[0][1] > base && q[0][0] > 0 && q[1][0] < w.length);
  sheet(o, 'sillar', w, outline, 0, c.wall, clipped);
  ashlar(
    o,
    w,
    level,
    clipped.map((q) => [
      Math.min(...q.map((p) => p[0])) - 0.11,
      Math.max(...q.map((p) => p[0])) + 0.11,
      Math.min(...q.map((p) => p[1])) - 0.1,
      Math.max(...q.map((p) => p[1])) + 0.1,
    ]),
  );
}
function barredWindow(o, w, q, level) {
  const [[x, y], [x1], [, h]] = q;
  returns(o, 'joint', w, q, 0.027, -0.32, c.deeper);
  sheet(o, 'shade', w, q, -0.318, c.shade);
  const a = x - 0.13,
    b = x1 + 0.13;
  slab(o, 'joint', w, a - 0.035, b + 0.035, y - 0.122, y + 0.034, 0.23, -0.033, c.crown);
  molding(o, w, a, b, h + 0.065, 0.017, 0.47, level);
  if (level >= 1) {
    const fence = 0.18;
    const count = level === 1 ? 4 : 7;
    for (let i = 0; i <= count; i++) {
      const u = mix(a, b, i / count);
      tube(o, 'metal', w.p(u, y + 0.02, fence), w.p(u, h + 0.051, fence), 0.016, c.grille, 4);
    }
    for (let i = 0; i < 5; i++) {
      const v = mix(y + 0.129, h - 0.069, i / 4);
      tube(o, 'metal', w.p(a, v, fence), w.p(b, v, fence), 0.016, c.grille, 4);
    }
    for (const h0 of [y + 0.15, h - 0.09])
      for (const u of [a, b]) {
        tube(o, 'metal', w.p(u, h0, 0.014), w.p(u, h0, fence), 0.018, c.grille, 4);
      }
  }
  if (level >= 2) {
    const x0 = (x + x1) * 0.5;
    slab(o, 'carve', w, a - 0.015, b + 0.015, h + 0.48, h + 0.91, 0.127, -0.033, c.sandstone);
    molding(o, w, a - 0.1, b + 0.1, h + 0.87, 0.13, 0.42, level);
    for (const u of [-0.5, 0, 0.5]) rosette(o, w, x0 + u, h + 0.674, 0.127, 0.15, 1);
  }
}
function pediment(o, w, x, level) {
  const archBottom = 4.31;
  const n = [6, 10, 16, 26][level],
    R = 2.58,
    H = 2.42;
  const inner = arch(x, R, archBottom, 4.92, H, n);
  const outer = arch(x, R + 0.26, archBottom - 0.087, 4.92, H + 0.24, n);
  const capCurve = arch(x, R + 0.39, archBottom - 0.139, 4.92, H + 0.35, n);
  sheet(o, 'carve', w, inner, 0.332, c.sandstone);
  surround(o, 'carve', w, inner, outer, 0.44, c.carved);
  surround(o, 'joint', w, outer, capCurve, 0.482, c.crown);
  returns(o, 'carve', w, capCurve, 0.482, 0.042, c.cold, false);
  const back = arch(x, R + 0.38, archBottom - 0.14, 4.91, H + 0.34, n);
  sheet(o, 'joint', reverse(w), back, -0.19, c.warmth);
  returns(o, 'joint', w, back, -0.19, 0.045, c.crown, false);
  molding(o, w, x - 2.8, x + 2.8, 4.21, 0.34, 0.75, level);
  for (const u of [-2.23, 0, 2.23]) {
    const y = u === 0 ? 7.08 : 6.31;
    slab(o, 'joint', w, x + u - 0.145, x + u + 0.14, y, y + 0.36, 0.522, 0.212, c.crown);
    if (level >= 1) {
      const crest = [
        [x + u - 0.163, y + 0.27],
        [x + u + 0.163, y + 0.27],
        [x + u + 0.077, y + 0.58],
        [x + u - 0.077, y + 0.58],
      ];
      sheet(o, 'carve', w, crest, 0.534, c.carved);
    }
  }
  if (level < 2) return;
  const at = (u, f) => w.p(x + (R + f) * Math.cos(u), 4.92 + (H + f) * Math.sin(u), 0.484);
  for (let j = 0; j < n; j++) {
    const a = ((j + 0.09) * Math.PI) / n,
      b = ((j + 0.92) * Math.PI) / n;
    face(
      o,
      'carve',
      [at(a, 0.054), at(b, 0.054), at(b, 0.215), at(a, 0.215)],
      w.normal,
      tint(c.carved, c.crown, 0.26 + 0.53 * noise(j, 37)),
    );
  }
  // A raised vase and six scrolling stems echo the original street pediment.
  const vase = [
    [x - 0.47, 4.61],
    [x + 0.47, 4.61],
    [x + 0.31, 4.82],
    [x + 0.19, 5.09],
    [x + 0.33, 5.21],
    [x - 0.33, 5.21],
    [x - 0.19, 5.09],
    [x - 0.31, 4.82],
  ];
  sheet(o, 'carve', w, vase, 0.409, c.crown);
  const count = level === 3 ? 13 : 7;
  for (const handedness of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const center = x + handedness * (0.54 + 0.52 * i),
        height = 6.54 - 0.22 * i;
      const point = (j) => {
        const t = j / count;
        return w.p(
          mix(x + handedness * 0.16, center, t) + handedness * 0.14 * Math.sin(Math.PI * 2 * t),
          mix(5.03, height, t),
          0.438 + 0.021 * Math.sin(Math.PI * t),
        );
      };
      for (let j = 0; j < count; j++) tube(o, 'carve', point(j), point(j + 1), 0.036, c.carved, 5);
      rosette(o, w, center, height, 0.2 + 0.039 * i, 0.449, level === 3 ? 2 : 1);
      vines(o, w, center, 5.0, 0.5, Math.max(0.38, height - 5.05), 0.406, 3 + i, level);
    }
  if (level < 3) return;
  for (const side of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const u = x + side * (0.77 + 0.42 * i),
        y = 5.34 + 0.09 * (i % 2);
      const leaf = [
        [u, y],
        [u + side * 0.12, y + 0.056],
        [u + side * 0.24, y + 0.242],
        [u + side * 0.202, y + 0.182],
        [u + side * 0.08, y + 0.087],
      ];
      sheet(o, 'carve', w, leaf, 0.458, c.crown);
      rosette(o, w, u + side * 0.15, y + 0.14, 0.092, 0.463, 1);
      vine(o, w, u, y, 0.234, side, side, 0.439, 2);
    }
  for (const u of [x - 2.14, x + 2.14]) {
    vines(o, w, u, 4.76, 0.61, 1.22, 0.433, 32, level);
    rosette(o, w, u, 5.9, 0.163, 0.463, 2);
  }
  rosette(o, w, x, 6.81, 0.211, 0.46, 2);
}
function streetFacade(o, level) {
  const x = gateU,
    w = front;
  const gate = rect(x - 1.51, x + 1.51, 0.032, 3.58);
  const windows = [3.88, 19.28, 22.39].map((u, i) =>
    rect(u - 0.67, u + 0.67, 0.93 + i * 0.03, 3.18 + i * 0.03),
  );
  wallRange(o, w, low, bodyHeight, [gate, ...windows], level);
  for (const q of windows) barredWindow(o, w, q, level);
  const base = 0.035;
  for (const direction of [-1, 1]) {
    const u = x + direction * 1.97;
    slab(o, 'joint', w, u - 0.32, u + 0.32, base - 0.06, 0.31, 0.56, -0.04, c.sill);
    slab(o, 'carve', w, u - 0.322, u + 0.322, 0.3, 3.72, 0.331, -0.03, c.sandstone);
    column(o, w, u, 0.47, 3.46, 0.231, 0.43, level);
    molding(o, w, u - 0.4, u + 0.4, 3.42, 0.32, 0.54, level);
    if (level >= 2) vines(o, w, u + direction * 0.5, 0.72, 0.41, 2.62, 0.288, 15, level);
  }
  slab(o, 'joint', w, x - 2.38, x + 2.38, 3.56, 3.81, 0.441, 0.005, c.sandstone);
  molding(o, w, x - 2.48, x + 2.48, 3.79, 0.419, 0.72, level);
  pediment(o, w, x, level);
  for (let i = 0; i < 5; i++) {
    const u = mix(0.25, w.length - 0.26, i / 4);
    slab(o, 'sillar', w, u - 0.14, u + 0.14, 5.4, 5.62, 0.318, 0.01, c.sandstone);
  }
}
const atX = (a, b, x) => a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
function indexAtX(w, x) {
  const a = w.p(0, 0),
    b = w.p(w.length, 0);
  return (w.length * (x - a[0])) / (b[0] - a[0]);
}
function panelDoor(o, w, q, level) {
  const [[a, b], [d], [, h]] = q;
  returns(o, 'joint', w, q, 0.01, -0.35, c.deeper);
  sheet(o, 'wood', w, q, -0.344, c.darkWood);
  if (level >= 1) {
    for (const x of [mix(a, d, 0.18), mix(a, d, 0.5), mix(a, d, 0.82)]) {
      faceRect(o, 'wood', w, x - 0.023, x + 0.023, b + 0.06, h - 0.061, -0.322, c.panel);
    }
    for (const y of [mix(b, h, 0.25), mix(b, h, 0.64)])
      faceRect(o, 'wood', w, a + 0.035, d - 0.035, y, y + 0.042, -0.319, c.panel);
  }
}
function courtPaving(o, ring, floor, level) {
  cap(o, 'paving', ring, floor, c.court);
  if (level < 2) return;
  const columns = level === 3 ? 21 : 12,
    rows = level === 3 ? 24 : 13;
  const at = (u, v, y) => [
    mix(mix(ring[0][0], ring[1][0], u), mix(ring[3][0], ring[2][0], u), v),
    y,
    mix(mix(ring[0][1], ring[1][1], u), mix(ring[3][1], ring[2][1], u), v),
  ];
  const rect = (u, a, v, b) => [
    at(u, v, floor + 0.007),
    at(a, v, floor + 0.007),
    at(a, b, floor + 0.007),
    at(u, b, floor + 0.007),
  ];
  const border = [0.048, 0.041];
  for (const [u, a, v, b] of [
    [0, 1, 0, border[1]],
    [0, 1, 1 - border[1], 1],
    [0, border[0], border[1], 1 - border[1]],
    [1 - border[0], 1, border[1], 1 - border[1]],
  ]) {
    face(o, 'joint', rect(u, a, v, b), [0, 1, 0], c.warmPaving);
  }
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < columns; i++) {
      const [u, a] = [i + 0.04, i + 0.96].map((x) => mix(border[0], 1 - border[0], x / columns));
      const [v, b] = [j + 0.04, j + 0.96].map((x) => mix(border[1], 1 - border[1], x / rows));
      const shade = (i + j) % 2 ? 0.48 : 0.13;
      face(
        o,
        'paving',
        rect(u, a, v, b),
        [0, 1, 0],
        tint(c.court, c.sill, shade + 0.12 * noise(i + 3, j + 1)),
      );
    }
}
function courtside(o, ring, k, level) {
  const s = -areaSign(ring),
    floor = roomLevels[k];
  for (const [i, [a, b]] of pairs(ring).entries()) {
    const w = edge(a, b, s),
      cross = i === 0 || i === 2;
    const portals = (k === 0 && cross) || (k === 1 && i === 2);
    const middle = portals ? indexAtX(w, gateX) : w.length * 0.5;
    const n = [5, 8, 13, 19][level];
    const gate = arch(middle, 1.31, floor - 0.014, 3.1, 1.15, n);
    const sideDoors = [w.length * 0.22, w.length * 0.79].map((x) =>
      rect(x - 0.76, x + 0.76, floor + 0.04, 2.72),
    );
    const holes = portals ? [...sideDoors, gate] : sideDoors;
    wallRange(o, w, floor - 0.065, bodyHeight, holes, level);
    for (const q of sideDoors) {
      panelDoor(o, w, q, level);
      if (level >= 1) {
        const [[a], [b], [, h]] = q;
        molding(o, w, a - 0.14, b + 0.14, h + 0.2, 0.051, 0.52, level);
        slab(o, 'carve', w, a - 0.08, b + 0.08, h + 0.35, h + 0.77, 0.109, -0.01, c.sandstone);
        if (level >= 2)
          for (const x of [a + 0.18, (a + b) * 0.5, b - 0.16])
            rosette(o, w, x, h + 0.56, 0.142, 0.128, 1);
      }
    }
    if (portals) {
      const outer = arch(middle, 1.46, floor - 0.031, 3.1, 1.32, n);
      surround(o, 'carve', w, gate, outer, 0.073, c.carved);
      returns(o, 'joint', w, gate, 0.074, -0.182, c.deeper);
      if (level > 0) molding(o, w, middle - 1.08, middle + 1.08, 4.5, 0.098, 0.38, level);
    }
    if (level >= 2)
      for (const x of [w.length * 0.16, w.length * 0.52, w.length * 0.87]) {
        slab(o, 'joint', w, x - 0.083, x + 0.083, 5.21, 5.44, 0.24, 0.011, c.cold);
      }
  }
  courtPaving(o, ring, floor, level);
}
function passage(o, start, end, y0, y1, level, first) {
  const x = gateX;
  const width = 1.31;
  const mouth = first ? 1.51 : width;
  const floor = [
    [x - mouth, y0, start],
    [x + mouth, y0, start],
    [x + width, y1, end],
    [x - width, y1, end],
  ];
  face(o, 'paving', floor, [0, 1, 0], c.warmPaving);
  const top = 4.27;
  for (const side of [-1, 1]) {
    const a = x + mouth * side,
      b = x + width * side;
    face(
      o,
      'sillar',
      [
        [a, y0, start],
        [b, y1, end],
        [b, top, end],
        [a, top, start],
      ],
      [-side, 0, 0],
      c.warmth,
    );
  }
  face(
    o,
    'joint',
    floor.map(([u, , z]) => [u, top, z]),
    [0, -1, 0],
    c.cold,
  );
  const n = [5, 8, 13, 19][level];
  const at = (i) => {
    const angle = (Math.PI * i) / n;
    return [x + width * Math.cos(angle), 3.1 + 1.15 * Math.sin(angle), end + 0.016];
  };
  for (let i = 0; i < n; i++) {
    const a = at(i),
      b = at(i + 1);
    face(o, 'sillar', [a, b, [b[0], top, b[2]], [a[0], top, a[2]]], [0, 0, 1], c.warmth);
  }
  if (!first || level === 0) return;
  const z = end + 0.96;
  for (const side of [-1, 1]) {
    const pivot = x + side * (width - 0.032);
    const W = [-0.27 * side, -0.93];
    const line = (u, v) => [pivot + u * W[0], v, z + u * W[1]];
    for (let j = 0; j <= 8; j++) {
      const u = j * 0.118;
      tube(o, 'metal', line(u, 0.19), line(u, 2.95), 0.015, c.grille, 4);
    }
    for (const y of [0.36, 1.63, 2.88])
      tube(o, 'metal', line(0, y), line(0.944, y), 0.018, c.grille, 4);
  }
}
function estateRoof(o, level) {
  const local = [...ring, ...courts.flat()];
  const indices = earcut(local.flat(), [ring.length, ring.length + courts[0].length]);
  for (let i = 0; i < indices.length; i += 3) {
    face(
      o,
      'roof',
      indices.slice(i, i + 3).map((j) => [local[j][0], bodyHeight, local[j][1]]),
      [0, 1, 0],
      c.roof,
    );
  }
  const x0 = 6.01,
    x1 = 10.36,
    z0 = -23.4,
    z1 = 18.8,
    n = [4, 6, 8, 13][level];
  const at = (i, z) => {
    const a = (i * Math.PI) / n;
    return [mix(x0, x1, (1 - Math.cos(a)) * 0.5), bodyHeight + Math.sin(a) * 0.54, z];
  };
  for (let i = 0; i < n; i++) {
    face(
      o,
      'roof',
      [at(i, z0), at(i, z1), at(i + 1, z1), at(i + 1, z0)],
      [0, 1, 0],
      tint(c.roof, c.warmth, 0.23 + 0.47 * noise(i, 51)),
    );
    if (i === 0) continue;
    for (const z of [z0, z1])
      face(o, 'sillar', [at(0, z), at(i, z), at(i + 1, z)], [0, 0, z === z0 ? -1 : 1], c.wall);
  }
}
function build(d, level) {
  const o = framed(d);
  streetFacade(o, level);
  for (const [i, [a, b]] of pairs(ring).entries()) {
    if (i > 0) {
      const w = edge(a, b, sign);
      wallRange(o, w, low, bodyHeight, [], level);
      if (level > 0)
        slab(o, 'sillar', w, 0.014, w.length - 0.017, 5.43, 5.59, 0.08, -0.031, c.warmth);
    }
  }
  for (const [k, r] of courts.entries()) courtside(o, r, k, level);
  estateRoof(o, level);
  const first = atX(courts[0][2], courts[0][3], gateX);
  const mid = atX(courts[0][0], courts[0][1], gateX);
  const second = atX(courts[1][2], courts[1][3], gateX);
  passage(o, ring[0][1] + 0.006, first - 0.022, 0.045, roomLevels[0], level, true);
  passage(o, mid + 0.023, second - 0.024, roomLevels[0], roomLevels[1], level, false);
}
export const buildSkyline = (o) => build(o, 0);
export const buildDistrict = (o) => build(o, 1);
export const buildStreet = (o) => build(o, 2);
export const buildCloseup = (o) => build(o, 3);
export const buildMaster = buildCloseup;
