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
import {
  tube,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import data from '../shelter-plan.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  sillar: surface('wall', 'stone_limestone', 0.96),
  carve: surface('trim', 'stone_limestone_raw', 0.93),
  joint: surface('foundation', 'stone_ashlar', 0.94),
  roof: surface('roof', 'concrete_plain', 0.91),
  wood: surface('door', 'wood_plain', 0.89),
  metal: surface('trim', 'metal_painted', 0.81, 0.22),
  shade: {
    slot: 'window',
    name: 'Deep door and niche shadow',
    localRef: 'palette:#ffffff',
    roughness: 0.97,
  },
};
const c = palette({
  wall: 'c6bba9',
  warmth: 'cabeac',
  carved: 'd6c5ac',
  deeper: '9e9180',
  crown: 'ded3be',
  cold: '9f9689',
  roof: 'b6a790',
  sandstone: 'bfb2a0',
  plinth: '8d8377',
  shade: '3f3931',
  grille: '49433b',
  darkWood: '5c4634',
  panel: '965b32',
  bell: '69533c',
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
const low = -3.03;
const west = ring[2][1],
  east = ring[0][1];
const limit = ring[0][0];
const front = edge(ring[3], ring[0], areaSign(ring));
const main = data.mainPortal[0] - ring[3][0];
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

function exteriorWall(out, wall, region, holes, level) {
  sheet(out, 'sillar', wall, region, 0, c.wall, holes);
  const minimum = Math.min(...region.map((p) => p[1]));
  const plinthTop = Math.max(minimum + 0.3, 0.28);
  faceRect(out, 'joint', wall, 0, wall.length, minimum, plinthTop, 0.015, c.plinth);
  if (level >= 2) {
    const maxHeight = Math.max(...region.map((p) => p[1]));
    const length = Math.ceil(wall.length / 1.28);
    for (let row = 0; row < Math.floor((maxHeight - plinthTop) / 0.5) - 1; row++) {
      const y = plinthTop + 0.53 + row * 0.5;
      const step = wall.length / length;
      for (let i = 0; i < length; i++) {
        const a = Math.max(0, (i - (row % 2) * 0.47) * step) + 0.022,
          b = Math.min(wall.length, (i + 1 - (row % 2) * 0.47) * step) - 0.022;
        const edgePair = region.findIndex(
          (p, i) =>
            i > 1 &&
            i < region.length - 1 &&
            a >= Math.min(p[0], region[i + 1][0]) &&
            b <= Math.max(p[0], region[i + 1][0]),
        );
        if (edgePair < 0 || y + 0.436 > Math.min(region[edgePair][1], region[edgePair + 1][1]))
          continue;
        if (
          b - a < 0.25 ||
          holes.some((p) => {
            const xs = p.map((v) => v[0]),
              ys = p.map((v) => v[1]);
            return (
              a < Math.max(...xs) + 0.16 &&
              b > Math.min(...xs) - 0.16 &&
              y < Math.max(...ys) + 0.16 &&
              y + 0.44 > Math.min(...ys) - 0.16
            );
          })
        )
          continue;
        faceRect(
          out,
          'sillar',
          wall,
          a,
          b,
          y,
          y + 0.436,
          0.024,
          tint(c.wall, c.warmth, noise(row, i) * 0.72),
        );
      }
    }
  }
}

function portrait(out, w, x, y, k, d, level) {
  const n = [6, 8, 12, 18][level],
    petal = oval(x, y + 0.21 * k, 0.44 * k, 0.53 * k, n);
  sheet(out, 'carve', w, petal, d, c.carved);
  sheet(
    out,
    'joint',
    w,
    oval(x, y + 0.12 * k, 0.31 * k, 0.38 * k, n),
    d + 0.018,
    tint(c.deeper, c.carved, 0.57),
  );
  const silhouette = [
    [x - 0.26 * k, y - 0.27 * k],
    [x + 0.21 * k, y - 0.27 * k],
    [x + 0.1 * k, y + 0.22 * k],
    [x + 0.14 * k, y + 0.29 * k],
    [x + 0.092 * k, y + 0.43 * k],
    [x - 0.045 * k, y + 0.438 * k],
    [x - 0.1 * k, y + 0.27 * k],
    [x - 0.098 * k, y + 0.21 * k],
  ];
  sheet(out, 'carve', w, silhouette, d + 0.049, c.crown);
  if (level >= 2) {
    for (const side of [-1, 1]) {
      const path = [
        w.p(x + side * 0.05 * k, y + 0.2 * k, d + 0.087),
        w.p(x + side * 0.16 * k, y + 0.09 * k, d + 0.088),
        w.p(x + side * 0.254 * k, y + 0.139 * k, d + 0.088),
      ];
      tubePath(out, 'carve', path, 0.031 * k, c.carved, 5);
    }
  }
}

function door(out, w, x, r, floor, spring, rise, level, ornate) {
  const n = [5, 8, 14, 20][level];
  const aperture = arch(x, r, floor, spring, rise, n);
  const outer = arch(x, r + 0.24, floor - 0.11, spring, rise + 0.27, n);
  surround(out, 'carve', w, aperture, outer, 0.285, c.carved);
  returns(out, 'joint', w, aperture, 0.285, -0.49, c.deeper);
  sheet(out, 'wood', w, aperture, -0.49, c.darkWood);
  if (level === 0) return aperture;
  const leaves = level === 3 ? 10 : 6;
  for (let i = 0; i < leaves; i++) {
    const a = x - r + ((i + 0.5) * r * 2) / leaves;
    const y = spring + Math.sqrt(1 - Math.min((a - x) ** 2 / r ** 2, 1)) * rise - 0.12;
    faceRect(out, 'wood', w, a - 0.026, a + 0.025, floor + 0.03, y, -0.468, c.panel);
    if (level >= 2) {
      for (let j = 0; j < 4; j++) {
        const h = floor + 0.29 + ((spring - floor - 0.1) * j) / 4;
        if (h < y - 0.1)
          sheet(out, 'metal', w, oval(a + 0.071, h, 0.022, 0.022, 4), -0.447, c.grille);
      }
    }
  }
  faceRect(
    out,
    'wood',
    w,
    x - 0.052,
    x + 0.052,
    floor + 0.02,
    spring + rise - 0.041,
    -0.417,
    c.panel,
  );
  for (const handed of [-1, 1]) {
    const p = x + handed * (r + (ornate ? 0.62 : 0.48));
    if (ornate) {
      const b = 0.6;
      slab(
        out,
        'carve',
        w,
        p - b * 0.55,
        p + b * 0.55,
        floor - 0.03,
        spring + rise + 0.08,
        0.41,
        0.01,
        c.carved,
      );
      for (const y of [floor + 0.26, spring - 0.08, spring + rise - 0.04]) {
        slab(out, 'carve', w, p - b * 0.67, p + b * 0.67, y, y + 0.15, 0.51, 0.05, c.crown);
      }
      for (const [y, h] of [
        [floor + 0.48, spring - 0.23],
        [spring + 0.17, spring + rise - 0.27],
      ]) {
        faceRect(out, 'joint', w, p - 0.192, p + 0.192, y, h, 0.422, c.deeper);
        faceRect(out, 'carve', w, p - 0.155, p + 0.155, y + 0.036, h - 0.036, 0.434, c.carved);
      }
      vines(
        out,
        w,
        x + handed * (r + 1.12),
        floor + 0.2,
        0.47,
        spring + rise - floor - 0.09,
        0.303,
        handed + 6,
        level,
      );
    } else {
      column(out, w, p, floor - 0.03, spring + rise + 0.27, 0.285, 0.26, level);
    }
  }
  if (ornate && level >= 2) {
    for (let i = 1; i < n; i++) {
      const a = (i * Math.PI) / n;
      rosette(
        out,
        w,
        x + Math.cos(a) * (r + 0.115),
        spring + Math.sin(a) * (rise + 0.115),
        0.066,
        0.317,
        level,
      );
    }
  }
  return aperture;
}

function cornice(out, w, x, y, r, d, level) {
  slab(out, 'carve', w, x - r, x + r, y, y + 0.12, d + 0.17, d - 0.08, c.carved);
  slab(
    out,
    'carve',
    w,
    x - r - 0.07,
    x + r + 0.07,
    y + 0.12,
    y + 0.27,
    d + 0.28,
    d - 0.08,
    c.crown,
  );
  if (level >= 2) {
    const n = Math.max(3, Math.round(r * 5));
    for (let i = 0; i < n; i++) {
      const u = x - r + 0.14 + ((r * 2 - 0.28) * i) / (n - 1);
      slab(
        out,
        'carve',
        w,
        u - 0.09,
        u + 0.09,
        y - 0.089,
        y + 0.1,
        d + 0.217,
        d - 0.02,
        c.sandstone,
      );
    }
  }
}

function reliefBands(out, w, x, y, depth, scale, level) {
  const r = scale;
  for (const [i, rise] of [0.042, 0.12, 0.23].entries()) {
    slab(
      out,
      'carve',
      w,
      x - r * (1 + i * 0.038),
      x + r * (1 + i * 0.038),
      y + rise,
      y + rise + 0.074,
      depth + 0.12 + i * 0.087,
      Math.max(0.01, depth - 0.43),
      c.carved,
    );
  }
  if (level === 3) {
    const n = Math.round(r * 9);
    for (let i = 0; i < n; i++) {
      const a = x - r + (r * 2 * (i + 0.5)) / n;
      const p = [
        [a - 0.041, y - 0.018],
        [a + 0.048, y - 0.018],
        [a + 0.039, y + 0.037],
        [a, y + 0.077],
        [a - 0.034, y + 0.037],
      ];
      sheet(out, 'carve', w, p, depth + 0.212, c.crown);
    }
  }
}
function solomonic(out, w, x, y, h, d, level) {
  column(out, w, x, y, h, 0.234, d, Math.min(level, 2));
  if (level < 2) return;
  const p = [],
    n = level === 3 ? 25 : 14;
  for (let i = 0; i <= n; i++) {
    const q = i / n;
    const t = q * 5.5 * Math.PI;
    p.push(w.p(x + 0.173 * Math.cos(t), y + (h - y) * (0.1 + 0.78 * q), d + 0.173 * Math.sin(t)));
  }
  tubePath(out, 'carve', p, 0.033, c.crown, [4, 4, 5, 7][level]);
  rosette(out, w, x, y + 0.163, 0.074, d + 0.236, level);
}
function traceArch(out, w, x, y, r, t, d, level) {
  const n = [5, 8, 13, 20][level];
  const path = Array.from({ length: n + 1 }, (_, i) =>
    w.p(x + r * Math.cos((i * Math.PI) / n), y + t * Math.sin((i * Math.PI) / n), d),
  );
  tubePath(out, 'carve', path, 0.061, c.crown, [4, 5, 5, 6][level]);
}
function shellFan(out, w, x, y, r, t, d, level) {
  const n = [5, 8, 12, 17][level];
  const root = w.p(x, y - 0.67 * t, d + 0.075);
  const ribEnd = (i) =>
    w.p(x + r * Math.cos((i * Math.PI) / n), y + t * Math.sin((i * Math.PI) / n), d);
  for (let i = 0; i < n; i++) {
    const a = ribEnd(i),
      b = ribEnd(i + 1);
    face(out, 'carve', [root, a, b], w.normal, i % 2 ? c.crown : c.carved);
    if (level >= 2) tube(out, 'carve', root, a, 0.024, c.crown, 4);
  }
}

function ornamentalPortal(out, level) {
  const w = front,
    x = main;
  const n = [5, 8, 15, 20][level];
  const bottom = arch(x, 1.55, 0.13, 3.39, 1.32, n);
  if (level === 0) {
    returns(out, 'joint', w, bottom, 0.17, -0.33, c.deeper);
    sheet(out, 'wood', w, bottom, -0.33, c.darkWood);
    traceArch(out, w, x, 3.39, 1.87, 1.58, 0.25, level);
    const simple = arch(x, 2.02, 5.16, 6.74, 1.71, n);
    sheet(out, 'carve', w, simple, 0.13, c.carved);
    return [bottom];
  }
  door(out, w, x, 1.55, 0.13, 3.39, 1.32, level, false);
  for (const [i, widen] of [0.11, 0.24, 0.37].entries()) {
    traceArch(out, w, x, 3.39, 1.55 + widen, 1.32 + widen, 0.34 + (i % 2) * 0.024, level);
  }
  const highWindow = arch(x, 0.53, 6.48, 7.4, 0.55, n);
  window(out, w, highWindow, 0.076, level, c.shade);
  const wallRegion = [
    [x - 4.61, -0.11],
    [x + 4.61, -0.11],
    [x + 4.61, 5.28],
    [x + 2.66, 5.28],
    [x + 2.66, 9.25],
    [x - 2.66, 9.25],
    [x - 2.66, 5.28],
    [x - 4.61, 5.28],
  ];
  sheet(out, 'carve', w, wallRegion, 0.127, c.carved, [bottom, highWindow]);
  for (const sign of [-1, 1]) {
    for (const [u, d] of [
      [2.31, 0.59],
      [2.88, 0.45],
      [4.08, 0.39],
    ]) {
      solomonic(out, w, x + sign * u, 0.48, 4.82, d, level);
      if (level >= 2)
        vines(out, w, x + sign * (u + 0.27), 0.45, 0.33, 4.15, d - 0.077, u * 6, level);
    }
    for (const [u, d] of [
      [1.29, 0.48],
      [2.19, 0.41],
    ]) {
      solomonic(out, w, x + sign * u, 5.46, 8.5, d, level);
      if (level >= 2)
        vines(out, w, x + sign * (u + 0.23), 5.45, 0.38, 2.74, d - 0.083, u * 7, level);
    }
    const u = x + sign * 3.43;
    const v = 4.87;
    slab(out, 'carve', w, u - 0.42, u + 0.42, v, v + 0.23, 0.54, 0.132, c.crown);
    const sideScroll = [
      w.p(u - sign * 0.91, 5.091, 0.37),
      w.p(u - sign * 0.64, 5.449, 0.52),
      w.p(u - sign * 0.23, 5.68, 0.49),
      w.p(u + sign * 0.18, 5.76, 0.41),
      w.p(u + sign * 0.39, 5.63, 0.43),
    ];
    tubePath(out, 'carve', sideScroll, 0.089, c.crown, [4, 5, 7, 8][level]);
    const [a, , b] = w.p(x + sign * 2.06, 0, 0.51);
    lathe(
      out,
      'carve',
      [a, b],
      [
        [10.53, 0.153, 0.153],
        [10.68, 0.164, 0.164],
        [10.82, 0.102, 0.102],
        [11.05, 0.043, 0.043],
      ],
      [4, 6, 8, 11][level],
      c.crown,
    );
  }
  shellFan(out, w, x, 7.63, 0.68, 0.79, 0.318, level);
  reliefBands(out, w, x, 4.92, 0.481, 4.55, level);
  reliefBands(out, w, x, 8.46, 0.379, 2.55, level);
  const frame = arch(x, 1.95, 8.76, 8.93, 1.49, n);
  sheet(out, 'carve', w, frame, 0.29, c.carved);
  traceArch(out, w, x, 8.93, 2.18, 1.67, 0.429, level);
  traceArch(out, w, x, 8.93, 2.02, 1.55, 0.438, level);
  portrait(out, w, x, 9.41, 0.69, 0.512, level);
  for (const sign of [-1, 1]) {
    const u = x + sign * 1.09;
    portrait(out, w, u, 9.21, 0.42, 0.423, level);
    if (level >= 2) rosette(out, w, u + sign * 0.36, 9.031, 0.111, 0.444, level);
  }
  return [bottom, highWindow];
}

function walls(out, level) {
  const extent = front.length;
  const holes = ornamentalPortal(out, level);
  const doors = [
    arch(main - 8.34, 0.64, 0, 2.21, 0.5, [5, 8, 11, 16][level]),
    rect(main + 6.25, main + 7.32, 5.62, 6.86),
  ];
  for (const q of doors) {
    window(out, front, q, 0, level, c.shade);
    holes.push(q);
  }
  exteriorWall(
    out,
    front,
    [
      [0, low],
      [extent, low],
      [extent, 10.4],
      [main + 2.92, 10.4],
      [main + 2.92, 10.69],
      [main - 2.89, 10.69],
      [main - 2.89, 10.04],
      [0, 10.04],
    ],
    holes,
    0,
  );
  const edges = ring.map((p, i) => edge(p, ring[(i + 1) % ring.length], areaSign(ring)));
  for (const [i, w] of edges.entries()) {
    if (i === 3) continue;
    const h = i === 1 ? 10.31 : 8.73;
    const sideWindows = [];
    if (i !== 1 && level > 0) {
      for (const x of [11.8, 23.3, 38.6, 48.2]) {
        const q = arch(x, 0.629, 3.91, 4.86, 0.71, [5, 8, 12, 16][level]);
        sideWindows.push(q);
        window(out, w, q, 0, level, c.shade);
      }
    }
    exteriorWall(out, w, rect(0, w.length, low, h), sideWindows, level > 2 ? 2 : 0);
    if (i !== 1) {
      for (const x of [10.31, 21.42, 32.13, 43.03, 53.8]) {
        const p = [
          [x - 0.59, -0.22],
          [x + 0.59, -0.22],
          [x + 0.54, 0.56],
          [x - 0.53, 0.56],
        ].map(([u, d]) => {
          const [a, , b] = w.p(u, 0, d);
          return [a, b];
        });
        body(out, 'sillar', p, low, h - 0.17, c.warmth);
      }
    }
  }
}

function roofDeck(out, level) {
  const left = -limit + 0.006,
    right = limit + 0.015;
  const front = east - 0.59,
    back = west + 0.046;
  const top = 10.15,
    r = 5.46,
    rise = 2.98;
  for (const side of [-1, 1]) {
    const o = side > 0 ? right : left,
      i = side * r;
    face(
      out,
      'roof',
      [
        [o, 8.33, front],
        [i, top, front],
        [i, top, back],
        [o, 8.33, back],
      ],
      [0, 1, 0],
      c.roof,
    );
    const xa = side * (limit - 0.11);
    const b = edge([xa, back], [xa, front], side < 0 ? -1 : 1);
    faceRect(out, 'sillar', b, 0, b.length, 8.44, 8.92, 0, c.wall);
  }
  const n = [5, 8, 12, 21][level];
  const joints = Array.from({ length: n + 1 }, (_, i) => {
    const a = (Math.PI * i) / n;
    return [-r * Math.cos(a), top + rise * Math.sin(a)];
  });
  for (const [[a, l], [b, h]] of pairs(joints).slice(0, -1)) {
    face(
      out,
      'roof',
      [
        [a, l, front],
        [b, h, front],
        [b, h, back],
        [a, l, back],
      ],
      [(a + b) * 0.5, 1, 0],
      c.roof,
    );
    for (const z of [back, front]) {
      face(
        out,
        'sillar',
        [
          [a, l, z],
          [b, h, z],
          [b, 9.74, z],
          [a, 9.74, z],
        ],
        [0, 0, z > 0 ? 1 : -1],
        c.wall,
      );
    }
  }
  for (const [index, z] of [-18.4, -12.4, -5.4, 2.5, 10.1, 17.37].entries()) {
    for (const sign of [-1, 1]) {
      if (
        (sign === 1 && index < 2) ||
        (level === 0 && index % 3 !== 1) ||
        (level === 1 && index % 2 !== 1)
      )
        continue;
      const x = sign * (8.93 + 0.13 * (index % 2));
      const k = 0.88 + (index % 3) * 0.065;
      const rec = [
        [9.22, 2.22, 2.07],
        [9.71, 2.26, 2.11],
        [10.19, 1.88, 1.69],
        [10.69, 1.19, 1.12],
        [10.86, 0.522, 0.476],
        [10.95, 0.27, 0.263],
      ];
      lathe(
        out,
        'roof',
        [x, z],
        rec.map(([h, a, b]) => [h, k * a, k * b]),
        [5, 6, 10, 15][level],
        c.roof,
      );
      if (level >= 2)
        lathe(
          out,
          'carve',
          [x, z],
          [
            [10.89, 0.28, 0.25],
            [11.12, 0.24, 0.24],
            [11.26, 0.138, 0.14],
          ],
          [4, 5, 7, 10][level],
          c.warmth,
        );
    }
  }
  const hip = data.roofHip;
  const mid = hip.map((a, i) => a.map((v, j) => mix(v, hip[(i + 1) % hip.length][j], 0.5)));
  const eastRidge = mid[2].map((v, i) => mix(v, mid[0][i], 0.326));
  const westRidge = mid[0].map((v, i) => mix(v, mid[2][i], 0.326));
  const roofFloor = 9.98,
    y = data.roofSpring + data.roofRise;
  body(out, 'sillar', hip, 7.6, roofFloor, c.warmth, false);
  face(
    out,
    'roof',
    [
      [hip[0][0], roofFloor, hip[0][1]],
      [hip[1][0], roofFloor, hip[1][1]],
      [westRidge[0], y, westRidge[1]],
    ],
    [0, 1, 0],
    c.warmth,
  );
  face(
    out,
    'roof',
    [
      [hip[2][0], roofFloor, hip[2][1]],
      [hip[3][0], roofFloor, hip[3][1]],
      [eastRidge[0], y, eastRidge[1]],
    ],
    [0, 1, 0],
    c.warmth,
  );
  for (const [a, b] of [
    [1, 2],
    [3, 0],
  ]) {
    const order = a === 1 ? [westRidge, eastRidge] : [eastRidge, westRidge];
    face(
      out,
      'roof',
      [
        [hip[a][0], roofFloor, hip[a][1]],
        [hip[b][0], roofFloor, hip[b][1]],
        [order[1][0], y, order[1][1]],
        [order[0][0], y, order[0][1]],
      ],
      [0, 1, 0],
      c.roof,
    );
  }
}

function square([x, z], r) {
  return [
    [x - r, z - r],
    [x + r, z - r],
    [x + r, z + r],
    [x - r, z + r],
  ];
}
function bellTower(out, level) {
  const [x, z] = data.tower;
  const outline = square(data.tower, 3.22),
    upper = square(data.tower, 2.68);
  body(out, 'sillar', outline, low, 11.61, c.warmth, false);
  for (const [r, lo, hi] of [
    [3.31, 8.49, 8.67],
    [3.42, 8.67, 8.85],
    [3.15, 8.85, 9.18],
    [3.29, 10.77, 11.03],
    [3.44, 11.03, 11.22],
    [2.81, 11.25, 11.63],
    [2.88, 16.43, 16.61],
    [3.03, 16.61, 16.76],
    [3.17, 16.76, 16.98],
    [2.96, 16.98, 17.16],
  ]) {
    body(out, 'carve', square(data.tower, r), lo, hi, c.carved);
  }
  const sign = areaSign(upper);
  for (const [a, b] of pairs(upper)) {
    const w = edge(a, b, sign),
      mid = w.length * 0.5;
    const q = arch(mid, 0.93, 11.83, 14.88, 1.04, [5, 8, 14, 19][level]);
    const r = rect(0, w.length, 11.61, 16.63);
    sheet(out, 'sillar', w, r, 0, c.warmth, [q]);
    if (level > 0) {
      sheet(out, 'sillar', reverse(w), r, -0.4, c.wall, [q]);
      returns(out, 'sillar', w, q, 0.066, -0.402, c.deeper);
      const m = q.reduce((a, b) => a.map((v, i) => v + b[i] / q.length), [0, 0]);
      surround(out, 'carve', w, q, moved(q, ...m, 1.14), 0.104, c.crown);
      for (const u of [0.42, w.length - 0.42]) {
        slab(out, 'carve', w, u - 0.274, u + 0.274, 11.7, 16.44, 0.143, -0.02, c.carved);
      }
      for (const y of [12.02, 12.35, 12.67])
        tube(
          out,
          'metal',
          w.p(mid - 0.91, y, -0.119),
          w.p(mid + 0.91, y, -0.119),
          0.018,
          c.grille,
          5,
        );
      if (level >= 2) rosette(out, w, mid, 16.25, 0.165, 0.022, level);
    }
  }
  cap(out, 'joint', upper, 11.65, c.wall);
  cap(out, 'joint', upper, 16.61, c.wall);
  const layers = [
    [17.11, 2.64, 2.64],
    [17.4, 2.54, 2.54],
    [17.92, 2.29, 2.29],
    [18.35, 1.75, 1.75],
    [18.69, 1.03, 1.03],
    [18.86, 0.44, 0.44],
    [19.04, 0.19, 0.19],
    [19.47, 0.05, 0.05],
  ];
  lathe(
    out,
    'carve',
    data.tower,
    level === 0 ? [layers[0], layers[2], layers[4], layers[7]] : layers,
    [6, 10, 17, 30][level],
    c.crown,
  );
  if (level > 0) {
    for (const [u, v] of square(data.tower, 2.39)) {
      lathe(
        out,
        'carve',
        [u, v],
        [
          [17.12, 0.35, 0.35],
          [17.33, 0.38, 0.38],
          [17.65, 0.28, 0.28],
          [17.83, 0.08, 0.08],
        ],
        [5, 6, 8, 12][level],
        c.carved,
      );
    }
    lathe(
      out,
      'metal',
      data.tower,
      [
        [13.03, 0.68, 0.68],
        [13.15, 0.71, 0.71],
        [13.32, 0.5, 0.5],
        [13.88, 0.39, 0.39],
        [14.31, 0.24, 0.24],
      ],
      [6, 8, 13, 17][level],
      c.bell,
    );
    tube(out, 'metal', [x, 14.3, z], [x, 15.43, z], 0.063, c.grille, 6);
    tube(out, 'metal', [x - 1.91, 15.39, z], [x + 1.91, 15.39, z], 0.087, c.grille, 5);
    tube(out, 'metal', [x, 19.45, z], [x, 20.04, z], 0.024, c.grille, 5);
  }
  if (level >= 2) {
    const baseSign = areaSign(outline);
    for (const [a, b] of pairs(outline)) {
      const w = edge(a, b, baseSign),
        u = w.length * 0.5;
      for (let i = 0; i < 14; i++) {
        const y = 8.93 + i * 0.13;
        if (i % 2 === 0)
          faceRect(out, 'carve', w, u - 1.49, u + 1.49, y, y + 0.036, 0.031, c.crown);
      }
      for (const side of [-1, 1]) vine(out, w, u + side * 0.51, 9.67, 0.385, 1, side, 0.042, level);
    }
  }
}
function build(output, level) {
  const out = framed(output);
  walls(out, level);
  roofDeck(out, level);
  bellTower(out, level);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -3 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });
export const buildMaster = buildCloseup;
