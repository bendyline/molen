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
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  sillar: surface('wall', 'stone_limestone_weathered', 0.97),
  carve: surface('trim', 'stone_limestone_raw', 0.92),
  joint: surface('foundation', 'stone_ashlar', 0.93),
  roof: surface('roof', 'concrete_plain', 0.94),
  wood: surface('door', 'wood_plain', 0.91),
  metal: surface('trim', 'metal_painted', 0.83, 0.22),
  shade: {
    slot: 'window',
    name: 'Dark recessed opening',
    localRef: 'palette:#ffffff',
    roughness: 0.96,
  },
};
const c = palette({
  wall: 'cdc3b3',
  warmth: 'd3c4b0',
  carved: 'ddd0ba',
  deeper: 'a69a89',
  crown: 'e0d6c6',
  cold: 'b5ac9e',
  roof: 'bdb2a1',
  sandstone: 'c8b8a5',
  shade: '3d3831',
  grille: '37342e',
  darkWood: '564233',
  panel: '70563d',
  bell: '524939',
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
const low = -4.03;
const bodyHeight = 13.77;
const sign = areaSign(ring);
const front = edge(ring[3], ring[4], sign);
const side = edge(ring[0], ring[1], sign);
const CX = 14.45;
const sideCX = 24.9;
const southRoof = 12.88;
const pairs = (p) => p.map((a, i) => [a, p[(i + 1) % p.length]]);
const rect = (a, l, b, h) => [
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
function entrance(o, w, x, r, b, sy, h, shift, level) {
  const n = [5, 9, 16, 22][level];
  const outer = arch(x, r + 0.25, b - 0.07, sy, h + 0.28, n);
  const open = arch(x, r, b, sy, h, n);
  surround(o, 'carve', w, open, outer, shift + 0.27, c.carved);
  returns(o, 'carve', w, outer, shift + 0.27, shift + 0.018, c.cold);
  returns(o, 'joint', w, open, shift + 0.27, shift - 0.47, c.deeper);
  sheet(o, 'wood', w, open, shift - 0.456, c.darkWood);
  if (level < 1) return open;
  for (let row = 0; row < 6; row++) {
    for (let b = 0; b < 4; b++) {
      const a = x - r + 0.08 + ((2 * r - 0.17) * b) / 4,
        l = mix(0.08, sy - 0.07, row / 6);
      const h = mix(0.08, sy - 0.07, (row + 1) / 6) - 0.043;
      faceRect(
        o,
        'wood',
        w,
        a,
        a + (2 * r - 0.17) / 4 - 0.042,
        l,
        h,
        shift - 0.435,
        tint(c.darkWood, c.panel, 0.35 + noise(row, b) * 0.57),
      );
    }
  }
  return open;
}

function mainFacade(o, level) {
  const w = front,
    x = CX;
  const n = [5, 9, 16, 22][level];
  const entry = arch(x, 1.46, -0.055, 3.44, 1.2, n);
  const upper = arch(x, 0.56, 7.05, 9.04, 0.59, n);
  sheet(o, 'sillar', w, rect(0, low, w.length, bodyHeight), 0, c.wall, [entry, upper]);
  if (level > 0) {
    faceRect(o, 'joint', w, 0, 7.91, Math.min(-0.2, low), 13.83, 0.019, c.wall);
    molding(o, w, 0.01, 7.97, 8.92, 0.022, 0.61, level);
    molding(o, w, 0.01, 7.96, 13.58, 0.024, 0.66, level);
  }
  entrance(o, w, x, 1.46, -0.055, 3.44, 1.2, 0, level);
  window(o, w, upper, 0, level, c.shade);
  const crown = arch(x, 4.4, 10.26, 11.43, 4.77, [5, 8, 13, 20][level]);
  const crownOut = arch(x, 4.54, 10.25, 11.47, 5.15, [5, 8, 13, 20][level]);
  sheet(o, 'sillar', w, crown, 0.35, c.cold);
  surround(o, 'carve', w, crown, crownOut, 0.47, c.carved);
  returns(o, 'carve', w, crownOut, 0.47, -0.388, c.sandstone, false);
  sheet(o, 'sillar', reverse(w), crown, -0.388, c.wall);
  const disc = oval(x, 13.24, 1.22, 1.42, [8, 14, 22, 28][level]);
  sheet(o, 'joint', w, disc, 0.435, c.sandstone);
  surround(o, 'carve', w, disc, moved(disc, x, 13.24, 1.19), 0.515, c.crown);
  if (level > 0) {
    for (const side of [-1, 1]) {
      vine(o, w, x + side * 0.9, 13.37, 0.93, -1, side, 0.553, level > 1 ? level : 1);
      vine(o, w, x + side * 0.9, 12.57, 0.73, 1, side, 0.553, level > 1 ? level : 1);
    }
    faceRect(o, 'carve', w, x - 0.06, x + 0.06, 12.75, 13.79, 0.507, c.crown);
    faceRect(o, 'carve', w, x - 0.34, x + 0.34, 13.28, 13.39, 0.509, c.carved);
  }
  if (level > 1) {
    const n = level === 3 ? 12 : 7;
    for (let i = 1; i < n; i++) {
      const a = (i * Math.PI) / n;
      const u = x + 3.24 * Math.cos(a);
      const v = 11.7 + 3.34 * Math.sin(a);
      const r = 0.26 + 0.054 * noise(i, 82);
      vine(o, w, u, v, r, i % 2 === 0 ? 1 : -1, i * 2 > n ? 1 : -1, 0.427, level);
      if (level === 3) rosette(o, w, u, v, 0.15, 0.392, level);
    }
    for (const offset of [-3.84, 3.84]) {
      const [a, , z] = w.p(x + offset, 0, 0.09);
      lathe(
        o,
        'carve',
        [a, z],
        [
          [12.54, 0.27, 0.27],
          [12.87, 0.235, 0.235],
          [13.52, 0.11, 0.11],
          [13.69, 0.036, 0.036],
        ],
        7,
        c.carved,
      );
    }
  }
  const a = x - 4.7,
    b = x + 4.73;
  for (const [i, [l, h, y]] of [
    [a, b, 5.34],
    [x - 3.16, x + 3.14, 10.31],
    [x - 3.84, x + 3.83, 0.018],
    [a + 0.24, b - 0.24, 5.88],
  ].entries())
    molding(o, w, l, h, y, 0.37, i === 2 ? 0.58 : i === 1 ? 0.81 : 1.12, level);
  for (const k of [-1, 1]) {
    const u = x + k * 3.28;
    const outer = x + k * 4.56;
    column(o, w, u, 0.32, 5.3, 0.285, 0.4, level);
    if (level > 0) column(o, w, x + k * 4.08, 0.33, 5.3, 0.265, 0.35, level);
    column(o, w, x + k * 2.57, 6.08, 10.25, 0.24, 0.361, level);
    if (level > 0) column(o, w, x + k * 1.61, 6.1, 10.25, 0.208, 0.35, level);
    const broken = [
      [u - 0.8, 6.01],
      [u + 0.69, 6.01],
      [u + 0.44, 6.66],
      [u + 0.219, 7.06],
      [u - 0.27, 6.82],
    ];
    sheet(o, 'carve', w, broken, 0.43, c.carved);
    returns(o, 'carve', w, broken, 0.43, 0.115, c.cold, false);
    if (level > 1) {
      vines(o, w, x + k * 2.35, 0.62, 1.02, 4.6, 0.188, 14 + 2 * k, level);
      vines(o, w, x + k * 1.32, 6.25, 0.71, 3.6, 0.196, 27 + k, level);
      vines(o, w, outer, 0.62, 0.69, 4.42, 0.139, 18 + k, level);
      vines(o, w, u + 0.04, 6.49, 0.65, 3.49, 0.151, 9 + k, level);
      rosette(o, w, x + k * 2.97, 11.64, 0.36, 0.429, level);
      rosette(o, w, x + k * 2.08, 7.28, 0.31, 0.376, level);
    }
  }
  if (level > 1) {
    vines(o, w, x - 3.55, 1.02, 0.42, 3.88, 0.367, 72, level);
    vines(o, w, x + 3.57, 1.02, 0.42, 3.88, 0.367, 76, level);
    rosette(o, w, x, 15.69, 0.195, 0.428, level);
  }
}

function lateralPortal(o, w, level) {
  const n = [5, 8, 13, 18][level];
  const x = sideCX;
  const q = arch(x, 0.95, -1.35, 1.12, 1.02, n);
  sheet(o, 'sillar', w, rect(0, low, w.length, bodyHeight), 0, c.wall, [q]);
  entrance(o, w, x, 0.95, -1.35, 1.12, 1.02, 0, level);
  const panel = arch(x, 2.0, 3.74, 4.18, 1.41, n);
  sheet(o, 'joint', w, panel, 0.195, c.deeper);
  surround(o, 'carve', w, panel, moved(panel, x, 4.22, 1.092), 0.231, c.carved);
  molding(o, w, x - 2.25, x + 2.2, 3.28, 0.19, 0.77, level);
  for (const side of [-1, 1]) {
    column(o, w, x + side * 1.79, -1.0, 3.24, 0.212, 0.21, level);
    vines(o, w, x + side * 1.18, 3.91, 0.47, 1.13, 0.252, 39 + side, level);
  }
  if (level > 1) rosette(o, w, x, 4.58, 0.41, 0.283, level);
}
function nave(o, level) {
  for (const [[a, b], i] of pairs(ring).map((p, i) => [p, i])) {
    if (i === 3) continue;
    const w = edge(a, b, sign);
    if (i === 0) lateralPortal(o, w, level);
    else faceRect(o, 'sillar', w, 0, w.length, low, bodyHeight, 0, i === 4 ? c.warmth : c.wall);
    if (level > 0 && w.length > 2.1) {
      molding(o, w, 0, w.length, bodyHeight - 0.46, 0, 0.69, Math.min(1, level));
      if (level > 1 && i > 3) {
        const lo = w.length * 0.5;
        const opening = rect(lo - 0.37, 7.49, lo + 0.37, 9.1);
        faceRect(o, 'shade', w, lo - 0.37, lo + 0.37, 7.49, 9.1, 0.022, c.shade);
        surround(o, 'carve', w, opening, moved(opening, lo, 8.27, 1.15), 0.064, c.carved);
      }
    }
  }
  cap(o, 'roof', ring, southRoof, c.roof);
  const n = [4, 6, 8, 12][level];
  for (let i = 0; i < n; i++) {
    const point = (t, z) => {
      const f = (Math.PI * t) / n;
      return [1.07 + 5.35 * Math.cos(f), southRoof + 1.78 * Math.sin(f), z];
    };
    face(
      o,
      'roof',
      [point(i, -17.91), point(i + 1, -17.91), point(i + 1, 20.95), point(i, 20.95)],
      [0, 1, 0],
      tint(c.roof, c.warmth, 0.15 + 0.2 * noise(i, 61)),
    );
  }
  if (level > 0) {
    for (const [a, b] of [
      [-4.8, -13.2],
      [6.43, -13.2],
      [-4.8, 13.5],
      [6.43, 13.5],
    ]) {
      body(
        o,
        'carve',
        rect(a - 0.32, b - 0.32, a + 0.32, b + 0.32),
        southRoof,
        southRoof + 1.73,
        c.cold,
      );
    }
  }
}

function belfry(o, level) {
  const x = -9.66,
    z = -15.18;
  const rectangle = rect(-13.22, -18.45, -6.21, -12.21);
  const bellBase = 14.44,
    bellTop = 20.74;
  const s = areaSign(rectangle);
  body(o, 'joint', rectangle, 13.69, bellBase, c.carved);
  for (const [i, [a, b]] of pairs(rectangle).entries()) {
    const w = edge(a, b, s);
    const u = w.length * 0.5;
    const n = [5, 8, 14, 18][level];
    const door = arch(u, Math.min(1.15, w.length * 0.22), bellBase + 0.43, 18.34, 1.21, n);
    const outer = rect(0, bellBase, w.length, bellTop);
    sheet(o, 'sillar', w, outer, 0, c.wall, level === 0 && i % 2 === 1 ? [] : [door]);
    if (level === 0 && i % 2 === 1) continue;
    sheet(o, 'sillar', reverse(w), outer, -0.43, c.warmth, [door]);
    returns(o, 'joint', w, door, 0, -0.43, c.deeper);
    surround(o, 'carve', w, door, moved(door, u, 16.8, 1.1), 0.083, c.carved);
    if (level > 0) {
      molding(o, w, 0, w.length, 20.38, 0.15, 1.1, level);
      molding(o, w, 0, w.length, 14.36, 0.052, 0.77, level);
    }
  }
  cap(o, 'joint', rectangle, bellTop, c.carved);
  lathe(
    o,
    'roof',
    [x, z],
    [
      [20.74, 3.14, 2.75],
      [21.1, 2.98, 2.54],
      [21.64, 2.3, 1.83],
      [22.08, 1.27, 1.08],
      [22.27, 0.53, 0.53],
    ],
    [6, 8, 12, 17][level],
    c.crown,
  );
  lathe(
    o,
    'carve',
    [x, z],
    [
      [22.2, 0.53, 0.53],
      [22.56, 0.32, 0.32],
      [22.81, 0.21, 0.21],
      [23.02, 0.1, 0.1],
    ],
    8,
    c.carved,
  );
  if (level > 0) {
    for (const [a, b] of rectangle) {
      lathe(
        o,
        'carve',
        [a, b],
        [
          [20.75, 0.34, 0.34],
          [21.12, 0.29, 0.29],
          [21.42, 0.08, 0.08],
        ],
        6,
        c.crown,
      );
    }
    lathe(
      o,
      'metal',
      [x, z],
      [
        [16.18, 0.77, 0.77],
        [16.39, 0.68, 0.68],
        [16.58, 0.49, 0.49],
        [17.19, 0.39, 0.39],
        [17.39, 0.2, 0.2],
      ],
      level === 3 ? 15 : 8,
      c.bell,
    );
    tube(o, 'metal', [x, 16.33, z], [x, 15.89, z], 0.07, c.bell, 6);
    tube(o, 'metal', [x, 17.39, z], [x, 17.77, z], 0.095, c.bell, 6);
    tube(o, 'metal', [x - 0.97, 17.77, z], [x + 0.97, 17.77, z], 0.095, c.bell, 6);
  }
}
function steps(o, level) {
  for (const [i, [a, b]] of [
    [CX - 4.45, CX + 4.5],
    [0.42, 7.0],
  ].entries()) {
    const w = front;
    slab(o, 'joint', w, a, b, -0.38, 0.13, 0.77, -0.025, c.cold);
    if (level > 0) slab(o, 'joint', w, a - 0.08, b + 0.08, -0.54, -0.01, 1.03, 0.72, c.cold);
    if (level > 1 && i === 0)
      for (const side of [-1, 1]) {
        const x = CX + side * 3.02;
        const start = x - 1.25,
          end = x + 1.25;
        tube(o, 'metal', w.p(start, 1.43, 1.013), w.p(end, 1.43, 1.013), 0.037, c.grille, 4);
        tube(o, 'metal', w.p(start, 0.463, 1.013), w.p(end, 0.463, 1.013), 0.034, c.grille, 4);
        for (let i = 0; i < (level === 3 ? 15 : 10); i++) {
          const v = mix(start, end, i / (level === 3 ? 14 : 9));
          tube(o, 'metal', w.p(v, 0.13, 1.014), w.p(v, 1.65, 1.014), 0.022, c.grille, 4);
        }
      }
  }
}
function build(d, level) {
  const o = framed(d);
  nave(o, level);
  mainFacade(o, level);
  belfry(o, level);
  steps(o, level);
}
export const buildSkyline = outward((o) => build(o, 0), { grade: -3 });
export const buildDistrict = outward((o) => build(o, 1), { grade: -3 });
export const buildStreet = outward((o) => build(o, 2), { grade: -3 });
export const buildCloseup = outward((o) => build(o, 3), { grade: -3 });
export const buildMaster = buildCloseup;
