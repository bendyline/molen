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
  wall: 'c5b7a5',
  warmth: 'cabeac',
  carved: 'd6c6b1',
  deeper: '9e9180',
  crown: 'ddcdb8',
  cold: '9f9689',
  roof: 'b5a58c',
  sandstone: 'bfb2a0',
  plinth: '8d8377',
  shade: '3f3931',
  grille: '49433b',
  darkWood: '653d29',
  panel: '965b32',
  bell: '69533c',
  brass: '857544',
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
const low = -0.67;
const front = edge(ring[4], ring[5], areaSign(ring));
const frontZ = ring[4][1],
  rearZ = ring[0][1];
const PX = front.length * 0.5;
const walls = ring.map((p, i) => edge(p, ring[(i + 1) % ring.length], areaSign(ring)));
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

function twoPartFront(out, level) {
  const w = front,
    x = PX - 0.165,
    n = [5, 8, 12, 19][level];
  const opening = door(out, w, x, 1.49, 0.465, 3.53, 1.41, level, false);
  const upper = rect(x - 0.58, x + 0.58, 6.52, 8.53);
  const peak = 11.46;
  exteriorWall(
    out,
    w,
    [
      [0, low],
      [w.length, low],
      [w.length, 10.32],
      [x + 3.73, 10.32],
      [x + 3.73, 9.93],
      [x + 2.56, 10.079],
      [x, peak],
      [x - 2.61, 10.047],
      [x - 3.31, 10.047],
      [x - 3.31, 10.385],
      [0, 10.385],
    ],
    [opening, upper],
    0,
  );
  window(out, w, upper, 0, level, c.shade);
  for (const handed of [-1, 1]) {
    for (const offset of [1.99, 3.02]) {
      const a = x + offset * handed;
      column(out, w, a, 0.47, 5.08, offset < 2 ? 0.239 : 0.266, 0.276, Math.min(level, 2));
      column(out, w, a, 5.56, 9.42, offset < 2 ? 0.211 : 0.247, 0.292, Math.min(level, 2));
      if (level >= 2) {
        slab(out, 'carve', w, a - 0.236, a + 0.236, 9.48, 9.604, 0.419, 0.013, c.carved);
      }
    }
    const sideX = x + handed * 3.69;
    const [a, , b] = w.p(sideX, 0, 0.262);
    lathe(
      out,
      'carve',
      [a, b],
      [
        [9.87, 0.217, 0.217],
        [10.12, 0.236, 0.236],
        [10.54, 0.153, 0.153],
        [10.91, 0.064, 0.064],
        [10.973, 0.024, 0.024],
      ],
      [4, 6, 10, 13][level],
      c.crown,
    );
  }
  cornice(out, w, x, 5.16, 3.54, 0.41, Math.min(level, 2));
  cornice(out, w, x, 9.48, 3.51, 0.32, Math.min(level, 2));
  const pediment = [
    [x - 2.8, 9.8],
    [x + 2.8, 9.8],
    [x, 11.44],
  ];
  sheet(out, 'carve', w, pediment, 0.24, c.carved);
  returns(out, 'carve', w, pediment, 0.27, 0.007, c.carved, false);
  if (level > 0) {
    tubePath(
      out,
      'carve',
      [w.p(x - 2.74, 9.85, 0.322), w.p(x, 11.46, 0.322), w.p(x + 2.74, 9.85, 0.322)],
      0.081,
      c.crown,
      [4, 5, 6, 8][level],
    );
    portrait(out, w, x, 10.21, 0.374, 0.27, level);
    const medallion = oval(x - 6.67, 6.35, 0.38, 0.59, n);
    sheet(out, 'carve', w, medallion, 0.076, c.carved);
    portrait(out, w, x - 6.67, 6.23, 0.48, 0.104, level);
    for (const y of [4.87, 5.15, 5.46])
      slab(out, 'carve', w, x - 3.45, x + 3.45, y, y + 0.063, 0.396, 0.019, c.carved);
    for (const [j, k] of [
      [0, 0.38],
      [1, 0.265],
      [2, 0.142],
    ]) {
      const d = 0.31 + j * 0.24;
      slab(
        out,
        'joint',
        w,
        x - 1.75 - j * 0.03,
        x + 1.75 + j * 0.03,
        0.057,
        k,
        d,
        d - 0.311,
        c.plinth,
      );
    }
  }
  tube(out, 'metal', w.p(x, 11.36, 0.174), w.p(x, 12.42, 0.174), 0.021, c.grille, 4);
  tube(out, 'metal', w.p(x - 0.22, 12.12, 0.174), w.p(x + 0.22, 12.12, 0.174), 0.021, c.grille, 4);
}

function steppedButtresses(out, w, level) {
  const count = level === 0 ? 4 : 6;
  for (let i = 0; i < count; i++) {
    const a = w.length * (0.11 + (i * 0.77) / (count - 1)),
      r = 0.66;
    const pos = [a - r, a + r];
    slab(out, 'sillar', w, ...pos, low, 8.64, 0.58, -0.065, c.warmth);
    if (level === 0) continue;
    slab(out, 'sillar', w, ...pos, low, 6.45, 0.83, 0.564, c.wall);
    slab(out, 'sillar', w, ...pos, low, 3.02, 1.06, 0.814, c.wall);
    slab(out, 'carve', w, a - r - 0.037, a + r + 0.037, 8.56, 8.68, 0.627, -0.05, c.carved);
  }
}
function nave(out, level) {
  for (const [i, w] of walls.entries()) {
    if (i === 4) continue;
    const y = i === 3 || i === 5 ? 10.38 : 9.42,
      openings = [];
    if (i === 1 && level >= 1) {
      for (const x of [8.1, 17.5, 29.06, 36.21]) {
        const a = arch(x, 0.39, 6.073, 7.19, 0.24, [4, 5, 8, 13][level]);
        openings.push(a);
        window(out, w, a, 0, level, c.shade);
      }
    }
    exteriorWall(out, w, rect(0, w.length, low, y), openings, 0);
    if (i === 1) steppedButtresses(out, w, level);
  }
  const deck = ring.map(([x, z]) => [x * 0.999, z * 0.999]);
  cap(out, 'roof', deck, 9.22, c.roof);
  const z0 = rearZ + 0.21,
    z1 = frontZ - 2.45;
  const cx = 0.35,
    r = 5.83,
    y = 9.17;
  const n = [5, 8, 11, 19][level];
  const roof = Array.from({ length: n + 1 }, (_, i) => {
    const angle = (Math.PI * i) / n;
    return [cx + r * Math.cos(angle), y + 1.21 * Math.sin(angle)];
  });
  for (const [[a, l], [b, h]] of pairs(roof).slice(0, -1)) {
    face(
      out,
      'roof',
      [
        [a, l, z1],
        [b, h, z1],
        [b, h, z0],
        [a, l, z0],
      ],
      [(a + b) / 2 - cx, 1, 0],
      c.roof,
    );
    for (const z of [z1, z0])
      face(
        out,
        'sillar',
        [
          [a, l, z],
          [b, h, z],
          [b, y - 0.06, z],
          [a, y - 0.06, z],
        ],
        [0, 0, z > 0 ? 1 : -1],
        c.wall,
      );
  }
  if (level > 0) {
    for (const z of [-15.27, -4.45]) {
      lathe(
        out,
        'carve',
        [cx, z],
        [
          [10.32, 0.227, 0.227],
          [10.59, 0.251, 0.251],
          [10.78, 0.244, 0.244],
          [10.94, 0.305, 0.305],
        ],
        [4, 6, 8, 12][level],
        c.carved,
      );
    }
  }
}
function square(x, z, r) {
  return [
    [x - r, z - r],
    [x + r, z - r],
    [x + r, z + r],
    [x - r, z + r],
  ];
}
function moldingStack(out, x, z, levels) {
  for (let i = 0; i < levels.length - 1; i++) {
    const [y, r] = levels[i],
      [h, s] = levels[i + 1],
      a = square(x, z, r),
      b = square(x, z, s);
    for (let k = 0; k < 4; k++) {
      const j = (k + 1) % 4;
      const w = edge(a[k], a[j], areaSign(a));
      face(
        out,
        'carve',
        [
          [a[k][0], y, a[k][1]],
          [a[j][0], y, a[j][1]],
          [b[j][0], h, b[j][1]],
          [b[k][0], h, b[k][1]],
        ],
        w.normal,
        c.carved,
      );
    }
  }
}
function tower(out, level) {
  const x = 5.02,
    z = 20.82;
  const r = 2.23,
    ring = square(x, z, r),
    s = areaSign(ring);
  body(out, 'sillar', ring, low, 10.97, c.wall, false);
  moldingStack(out, x, z, [
    [10.17, 2.31],
    [10.28, 2.388],
    [10.46, 2.469],
    [10.64, 2.38],
    [10.79, 2.13],
    [10.95, 2.23],
  ]);
  for (const [i, [a, b]] of pairs(ring).entries()) {
    const w = edge(a, b, s),
      p = w.length * 0.5;
    const q = arch(p, 0.81, 11.01, 13.34, 0.71, [5, 8, 12, 18][level]);
    sheet(out, 'sillar', w, rect(0, w.length, 10.88, 14.87), 0, c.wall, [q]);
    if (i === 2 || i === 3 || level >= 2) {
      returns(out, 'carve', w, q, 0.083, -0.263, c.deeper);
      if (level > 0) {
        const m = q.reduce((a, b) => a.map((v, i) => v + b[i] / q.length), [0, 0]);
        surround(out, 'carve', w, q, moved(q, ...m, 1.16), 0.105, c.carved);
      }
    }
    const grids = level === 0 ? 0 : level === 1 ? 4 : level === 2 ? 7 : 10;
    for (let j = 0; j < grids; j++) {
      const u = p - 0.724 + ((j + 0.5) * 1.448) / grids;
      const h = 13.34 + 0.71 * Math.sqrt(1 - (u - p) ** 2 / 0.81 ** 2) - 0.052;
      tube(out, 'metal', w.p(u, 11.057, -0.011), w.p(u, h, -0.011), 0.023, c.brass, 4);
    }
    if (level >= 2) {
      for (let j = 0; j < 9; j++) {
        const y = 11.16 + j * 0.314;
        const hw =
          y < 13.34 ? 0.766 : 0.766 * Math.sqrt(Math.max(0, 1 - (y - 13.34) ** 2 / 0.71 ** 2));
        tube(out, 'metal', w.p(p - hw, y, 0.008), w.p(p + hw, y, 0.008), 0.017, c.brass, 4);
      }
    }
  }
  cap(out, 'joint', ring, 10.91, c.sandstone);
  cap(out, 'carve', ring, 14.78, c.carved);
  moldingStack(out, x, z, [
    [14.55, 2.23],
    [14.73, 2.39],
    [14.86, 2.47],
    [15.07, 2.48],
    [15.21, 2.22],
  ]);
  moldingStack(out, x, z, [
    [15.17, 1.83],
    [15.37, 1.826],
    [16.36, 1.022],
    [17.03, 0.53],
    [17.31, 0.241],
  ]);
  lathe(
    out,
    'carve',
    [x, z],
    [
      [17.27, 0.166, 0.166],
      [17.4, 0.236, 0.236],
      [17.58, 0.212, 0.212],
      [17.78, 0.093, 0.093],
      [17.84, 0.055, 0.055],
    ],
    [5, 7, 10, 14][level],
    c.crown,
  );
  if (level >= 1) {
    for (const [u, v] of square(x, z, 1.8)) {
      lathe(
        out,
        'carve',
        [u, v],
        [
          [15.07, 0.163, 0.163],
          [15.26, 0.191, 0.191],
          [15.75, 0.121, 0.121],
          [16.0, 0.036, 0.036],
        ],
        [4, 5, 7, 10][level],
        c.crown,
      );
    }
    lathe(
      out,
      'metal',
      [x, z],
      [
        [11.97, 0.548, 0.548],
        [12.13, 0.58, 0.58],
        [12.31, 0.465, 0.465],
        [12.79, 0.27, 0.27],
        [13.14, 0.201, 0.201],
      ],
      [5, 7, 11, 14][level],
      c.bell,
    );
    tube(out, 'metal', [x, 13.09, z], [x, 13.97, z], 0.056, c.grille, 5);
  }
  tube(out, 'metal', [x, 17.78, z], [x, 18.69, z], 0.025, c.grille, 4);
  tube(out, 'metal', [x - 0.209, 18.45, z], [x + 0.209, 18.45, z], 0.025, c.grille, 4);
}
function build(output, level) {
  const out = framed(output);
  nave(out, level);
  twoPartFront(out, level);
  tower(out, level);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
