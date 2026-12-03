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
  paint: surface('wall', 'stucco', 0.97),
};
const c = palette({
  wall: 'bdad98',
  warmth: 'cdbfae',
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
  orange: 'b24d29',
  orangeLight: 'bf562a',
  timber: '675441',
  leaf: '56713b',
  soil: '544b3d',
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
const low = -1.78;
const bodyHeight = 4.18;
const sign = areaSign(ring);
const front = edge(ring[0], ring[1], sign);
const courts = data.courts;
const gateX = data.entrance[0];
const gateU = gateX - ring[0][0];
const courtFloor = (x, z) => 0.19 - 0.034 * x - 0.028 * z;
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
  sheet(o, 'metal', w, q, -0.318, c.shade);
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
  const n = [6, 10, 17, 27][level],
    radius = 2.12,
    y0 = 3.65,
    rise = 1.56;
  const inlay = arch(x, radius, 3.27, y0, rise, n);
  const mid = arch(x, radius + 0.17, 3.206, y0, rise + 0.16, n);
  const outside = arch(x, radius + 0.38, 3.147, y0, rise + 0.36, n);
  sheet(o, 'carve', w, inlay, 0.282, c.sandstone);
  surround(o, 'carve', w, inlay, mid, 0.377, c.carved);
  surround(o, 'joint', w, mid, outside, 0.438, c.crown);
  returns(o, 'joint', w, outside, 0.438, 0.021, c.deeper, false);
  sheet(o, 'joint', reverse(w), outside, -0.137, c.warmth);
  returns(o, 'joint', w, outside, 0.023, -0.137, c.crown, false);
  for (const u of [-1.86, 0, 1.86]) {
    const y = u === 0 ? 4.995 : 4.55,
      width = u === 0 ? 0.215 : 0.163;
    slab(o, 'joint', w, x + u - width, x + u + width, y, y + 0.38, 0.474, 0.118, c.crown);
    slab(
      o,
      'carve',
      w,
      x + u - width * 0.89,
      x + u + width * 0.89,
      y + 0.31,
      y + 0.496,
      0.488,
      0.144,
      c.carved,
    );
  }
  molding(o, w, x - 2.51, x + 2.51, 3.17, 0.215, 0.62, level);
  // The characteristic heraldic shield is raised above the alternating scrollwork.
  const shield = [
    [x - 0.516, 4.47],
    [x + 0.516, 4.47],
    [x + 0.482, 3.91],
    [x + 0.318, 3.752],
    [x, 3.62],
    [x - 0.318, 3.752],
    [x - 0.482, 3.91],
  ];
  const trim = shield.map(([u, y]) => [x + (u - x) * 1.094, 4.1 + (y - 4.1) * 1.077]);
  sheet(o, 'joint', w, shield, 0.354, c.deeper);
  surround(o, 'carve', w, shield, trim, 0.374, c.crown);
  faceRect(o, 'carve', w, x - 0.038, x + 0.038, 3.714, 4.472, 0.406, c.carved);
  faceRect(o, 'carve', w, x - 0.489, x + 0.489, 4.085, 4.147, 0.407, c.crown);
  if (level < 2) return;
  for (let i = -1; i <= 1; i++) {
    const u = x - 0.249 + i * 0.108;
    faceRect(o, 'carve', w, u - 0.038, u + 0.038, 4.283, 4.408, 0.405, c.carved);
  }
  slab(o, 'carve', w, x - 0.38, x - 0.12, 4.215, 4.284, 0.41, 0.355, c.carved);
  for (const u of [x + 0.23, x - 0.22]) {
    for (const j of [-1, 1])
      tube(
        o,
        'carve',
        w.p(u - 0.118, 3.81 + (j + 1) * 0.09, 0.405),
        w.p(u + 0.114, 3.81 + (1 - j) * 0.09, 0.405),
        0.025,
        c.crown,
        5,
      );
  }
  for (const direction of [-1, 1]) {
    const u = x + direction * 1.07;
    rosette(o, w, u, 4.57, 0.268, 0.38, level);
    vines(o, w, u, 3.58, 0.64, 0.86, 0.33, 16, level);
    const v = x + direction * 1.62;
    rosette(o, w, v, 3.8, 0.235, 0.388, level);
    vines(o, w, v, 3.94, 0.53, 0.47, 0.341, 26, level);
    if (level === 3) {
      rosette(o, w, x + direction * 0.67, 4.69, 0.154, 0.386, 2);
      rosette(o, w, x + direction * 1.37, 4.15, 0.172, 0.389, 2);
    }
  }
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.12) * Math.PI) / n,
      b = ((i + 0.89) * Math.PI) / n;
    const at = (j, f) => w.p(x + (radius + f) * Math.cos(j), y0 + (rise + f) * Math.sin(j), 0.439);
    face(o, 'carve', [at(a, 0.18), at(b, 0.18), at(b, 0.365), at(a, 0.365)], w.normal, c.carved);
  }
}
function streetFacade(o, level) {
  const x = gateU,
    w = front;
  const gate = rect(x - 1.28, x + 1.28, 0.018, 2.96);
  const windows = [20.25, 26.35, 32.22].map((u, i) =>
    rect(u - 0.65, u + 0.65, 0.76 + i * 0.03, 2.43 + i * 0.03),
  );
  wallRange(o, w, low, bodyHeight, [gate, ...windows], level);
  for (const q of windows) barredWindow(o, w, q, level);
  for (const direction of [-1, 1]) {
    const u = x + direction * 1.58;
    slab(o, 'joint', w, u - 0.28, u + 0.28, -0.12, 0.32, 0.365, -0.064, c.sill);
    slab(o, 'carve', w, u - 0.272, u + 0.272, 0.31, 2.964, 0.28, -0.034, c.sandstone);
    column(o, w, u, 0.4, 2.912, 0.174, 0.33, level);
    molding(o, w, u - 0.36, u + 0.36, 2.84, 0.242, 0.51, level);
    if (level >= 2) {
      vines(o, w, u, 3.076, 0.404, 0.34, 0.285, 13, level);
      rosette(o, w, u, 3.4, 0.116, 0.294, 2);
    }
  }
  slab(o, 'joint', w, x - 1.98, x + 1.98, 2.96, 3.184, 0.36, 0.016, c.sandstone);
  molding(o, w, x - 2.04, x + 2.04, 3.051, 0.339, 0.58, level);
  pediment(o, w, x, level);
  if (level >= 1)
    for (const u of [3.97, 19.11, 27.81, 34.35]) {
      slab(o, 'sillar', w, u - 0.205, u + 0.205, 3.87, 4.115, 0.229, 0.009, c.warmth);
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
function courtPaving(o, ring, level) {
  const at = (u, v, h = 0) => {
    const x = mix(mix(ring[0][0], ring[1][0], u), mix(ring[3][0], ring[2][0], u), v);
    const z = mix(mix(ring[0][1], ring[1][1], u), mix(ring[3][1], ring[2][1], u), v);
    return [x, courtFloor(x, z) + h, z];
  };
  face(o, 'paving', [at(0, 0), at(1, 0), at(1, 1), at(0, 1)], [0, 1, 0], c.court);
  if (level === 0) return;
  const rect = (u, a, v, b) => [at(u, v, 0.014), at(a, v, 0.014), at(a, b, 0.014), at(u, b, 0.014)];
  const width = 0.035;
  for (const [u, a, v, b] of [
    [0, 1, 0, width],
    [0, 1, 1 - width, 1],
    [0, width, width, 1 - width],
    [1 - width, 1, width, 1 - width],
  ]) {
    face(o, 'joint', rect(u, a, v, b), [0, 1, 0], c.warmPaving);
  }
  if (level < 2) return;
  const count = level === 3 ? 28 : 15,
    rows = level === 3 ? 23 : 12;
  const segments = level === 3 ? 12 : 7;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < count; i++) {
      const u = mix(width, 1 - width, (i + 0.18 + 0.34 * (j % 2) + noise(i, j) * 0.31) / count);
      const v = mix(width, 1 - width, (j + 0.53 + (noise(j, i) - 0.5) * 0.22) / rows);
      const [x, , z] = at(u, v);
      if (Math.hypot(x - 2.9, z - 1.31) < 0.95) continue;
      const radius = (level === 3 ? 0.263 : 0.44) * (0.79 + 0.42 * noise(i + 4, j));
      const ring = Array.from({ length: segments }, (_, k) => {
        const a = (k * Math.PI * 2) / segments;
        const x0 = x + radius * Math.cos(a),
          z0 = z + radius * (0.84 + 0.18 * noise(i, j)) * Math.sin(a);
        return [x0, courtFloor(x0, z0) + 0.006, z0];
      });
      face(o, 'sillar', ring, [0, 1, 0], tint(c.warmth, c.court, 0.09 + 0.17 * noise(i, j + 4)));
    }
}
function courtside(o, ring, level) {
  const s = -areaSign(ring);
  for (const [i, [a, b]] of pairs(ring).entries()) {
    const w = edge(a, b, s),
      low = -1.23;
    const gate = i === 0 ? indexAtX(w, gateX) : undefined;
    const n = [5, 8, 12, 18][level];
    const windows = (level === 0 ? [] : [w.length * 0.16, w.length * 0.72, w.length * 0.9])
      .filter((x) => gate === undefined || Math.abs(x - gate) > 2.53)
      .map((x) => {
        const [p, , z] = w.p(x, 0),
          y = courtFloor(p, z);
        return rect(x - 0.64, x + 0.64, y + 0.57, y + 2.3);
      });
    const d = w.length * 0.43,
      [p, , q] = w.p(d, 0),
      y = courtFloor(p, q);
    const door = rect(d - 0.72, d + 0.72, y + 0.015, y + 2.5);
    const withoutDoor = gate !== undefined && Math.abs(gate - d) < 2.15;
    const doors = level === 0 || withoutDoor ? [] : [door];
    const alcove = gate === undefined ? [] : [arch(gate, 1.19, 0.078, 2.14, 0.93, n)];
    sheet(o, 'paint', w, rect(0, w.length, low, bodyHeight), 0, i % 2 ? c.orange : c.orangeLight, [
      ...windows,
      ...doors,
      ...alcove,
    ]);
    for (const q of windows) barredWindow(o, w, q, level < 2 ? 0 : level);
    for (const q of doors) {
      panelDoor(o, w, q, level);
      const [[a, y], [b], [, h]] = q;
      for (const u of [a - 0.13, b + 0.13])
        slab(o, 'carve', w, u - 0.101, u + 0.101, y, h + 0.068, 0.135, -0.029, c.crown);
      molding(o, w, a - 0.24, b + 0.24, h + 0.11, 0.118, 0.5, level);
    }
    if (gate !== undefined) {
      const archRim = arch(gate, 1.36, 0.037, 2.14, 1.12, n);
      surround(o, 'carve', w, alcove[0], archRim, 0.14, c.crown);
      returns(o, 'joint', w, alcove[0], 0.145, -0.177, c.warmth);
      if (level > 0) molding(o, w, gate - 0.63, gate + 0.63, 3.53, 0.078, 0.38, level);
    }
    if (level >= 1) {
      slab(o, 'carve', w, 0.022, w.length - 0.022, 4.055, 4.204, 0.12, -0.054, c.crown);
      for (const u of [w.length * 0.22, w.length * 0.63, w.length * 0.87]) {
        slab(o, 'joint', w, u - 0.11, u + 0.11, 3.87, 4.024, 0.14, -0.047, c.crown);
      }
    }
  }
  courtPaving(o, ring, level);
}
function passage(o, start, end, y0, y1, level) {
  const x = gateX,
    mouth = 1.28,
    width = 1.19;
  const floor = [
    [x - mouth, y0, start],
    [x + mouth, y0, start],
    [x + width, y1, end],
    [x - width, y1, end],
  ];
  face(o, 'paving', floor, [0, 1, 0], c.warmPaving);
  const top = 3.115;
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
  const n = [5, 8, 12, 18][level];
  const at = (i) => {
    const angle = (Math.PI * i) / n;
    return [x + width * Math.cos(angle), 2.14 + 0.93 * Math.sin(angle), end + 0.016];
  };
  for (let i = 0; i < n; i++) {
    const a = at(i),
      b = at(i + 1);
    face(o, 'sillar', [a, b, [b[0], top, b[2]], [a[0], top, a[2]]], [0, 0, 1], c.warmth);
  }
  if (level === 0) return;
  const z = end + 0.96;
  for (const side of [-1, 1]) {
    const pivot = x + side * (width - 0.032);
    const W = [-0.27 * side, -0.93];
    const line = (u, v) => [pivot + u * W[0], v, z + u * W[1]];
    for (let j = 0; j <= 8; j++) {
      const u = j * 0.118;
      tube(o, 'metal', line(u, 0.19), line(u, 2.62), 0.015, c.grille, 4);
    }
    for (const y of [0.34, 1.41, 2.55])
      tube(o, 'metal', line(0, y), line(0.944, y), 0.018, c.grille, 4);
  }
}
function estateRoof(o, level) {
  const local = [...ring, ...courts[0]];
  const indices = earcut(local.flat(), [ring.length]);
  for (let i = 0; i < indices.length; i += 3) {
    face(
      o,
      'roof',
      indices.slice(i, i + 3).map((j) => [local[j][0], bodyHeight, local[j][1]]),
      [0, 1, 0],
      c.roof,
    );
  }
  const x0 = 10.17,
    x1 = 16.11,
    z0 = -12.53,
    z1 = 12.52,
    n = [4, 6, 9, 14][level];
  const at = (i, z) => {
    const a = (i * Math.PI) / n;
    return [mix(x0, x1, (1 - Math.cos(a)) * 0.5), bodyHeight + Math.sin(a) * 0.51, z];
  };
  for (let i = 0; i < n; i++) {
    face(
      o,
      'roof',
      [at(i, z0), at(i, z1), at(i + 1, z1), at(i + 1, z0)],
      [0, 1, 0],
      tint(c.roof, c.warmth, 0.24 + 0.46 * noise(i, 51)),
    );
    if (i === 0) continue;
    for (const z of [z0, z1])
      face(o, 'sillar', [at(0, z), at(i, z), at(i + 1, z)], [0, 0, z === z0 ? -1 : 1], c.wall);
  }
}
function bark(o, points, radii, n, seed) {
  const rings = points.map(([x, y, z], j) =>
    Array.from({ length: n }, (_, i) => {
      const a = (Math.PI * 2 * i) / n;
      const r = radii[j] * (0.7 + 0.5 * noise(i + seed, j));
      return [x + r * Math.cos(a), y + 0.031 * (noise(i, j + seed) - 0.5), z + r * Math.sin(a)];
    }),
  );
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n,
        a = (Math.PI * 2 * (i + 0.5)) / n;
      const q = [rings[j - 1][i], rings[j - 1][k], rings[j][k], rings[j][i]];
      const tint0 = tint(c.timber, c.sill, 0.14 + 0.46 * noise(i + seed, 12));
      face(o, 'wood', [q[0], q[1], q[2]], [Math.cos(a), 0, Math.sin(a)], tint0);
      face(o, 'wood', [q[0], q[2], q[3]], [Math.cos(a), 0, Math.sin(a)], tint0);
    }
  const end = rings.at(-1),
    center = points.at(-1);
  for (let i = 0; i < n; i++)
    face(o, 'wood', [center, end[i], end[(i + 1) % n]], [0, 1, 0], tint(c.timber, c.sill, 0.61));
}
function mulberry(o, level) {
  if (level === 0) return;
  const x = 2.9,
    z = 1.31,
    y = courtFloor(x, z),
    n = [0, 8, 11, 16][level];
  const edge = Array.from({ length: n }, (_, i) => {
    const a = (Math.PI * 2 * i) / n;
    return [x + 0.94 * Math.cos(a), z + 0.89 * Math.sin(a)];
  });
  face(
    o,
    'paving',
    edge.map(([u, v]) => [u, courtFloor(u, v) + 0.028, v]),
    [0, 1, 0],
    c.soil,
  );
  const points = [
    [x, y - 0.043, z],
    [x - 0.17, y + 0.54, z + 0.03],
    [x - 0.09, y + 1.35, z - 0.13],
    [x + 0.14, y + 2.44, z - 0.164],
    [x + 0.28, y + 3.6, z - 0.12],
  ];
  bark(o, points, [0.243, 0.229, 0.166, 0.137, 0.067], n, 15);
  for (const [i, dx, dz] of [
    [2, -0.72, 0.23],
    [3, 0.55, -0.44],
    [3, -0.16, -0.64],
  ]) {
    const [px, py, pz] = points[i];
    bark(
      o,
      [
        [px, py - 0.11, pz],
        [px + dx * 0.44, py + 0.41, pz + dz * 0.33],
        [px + dx, py + 0.92, pz + dz],
      ],
      [0.119, 0.082, 0.037],
      n,
      17 + 2 * i,
    );
  }
  if (level < 2) return;
  for (let i = 0; i < 30; i++) {
    const a = i * 2.39995923,
      r = 0.44 + 0.46 * noise(i, 55);
    const bx = x + r * Math.cos(a),
      bz = z + r * Math.sin(a),
      h = courtFloor(bx, bz) + 0.026;
    face(
      o,
      'paint',
      [
        [bx - 0.034, h, bz],
        [bx + 0.034, h, bz],
        [bx + 0.195 * Math.cos(a), h + 0.21 + 0.13 * noise(i, 8), bz + 0.183 * Math.sin(a)],
      ],
      [-Math.sin(a), 0.19, Math.cos(a)],
      c.leaf,
    );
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
        slab(o, 'sillar', w, 0.014, w.length - 0.017, 4.075, 4.172, 0.08, -0.031, c.warmth);
    }
  }
  courtside(o, courts[0], level);
  estateRoof(o, level);
  mulberry(o, level);
  const inner = atX(courts[0][0], courts[0][1], gateX);
  passage(o, ring[0][1] + 0.005, inner - 0.023, 0.036, courtFloor(gateX, inner), level);
}
export const buildSkyline = (o) => build(o, 0);
export const buildDistrict = (o) => build(o, 1);
export const buildStreet = (o) => build(o, 2);
export const buildCloseup = (o) => build(o, 3);
export const buildMaster = buildCloseup;
