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
  wall: 'bfb5a4',
  warmth: 'cabeac',
  carved: 'd6c8b2',
  deeper: '9e9180',
  crown: 'ded3be',
  cold: '9f9689',
  roof: 'b6afa1',
  sandstone: 'bfb2a0',
  plinth: '8d8377',
  shade: '3f3931',
  grille: '49433b',
  darkWood: '65412a',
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
const low = -3.01;
const front = edge(ring[1], ring[2], areaSign(ring));
const side = edge(ring[0], ring[1], areaSign(ring));
const main = data.mainPortal[0] - ring[1][0];
const lateral = data.northPortal[1] - ring[0][1];
const [frontZ, rearZ] = [ring[1][1], ring[0][1]];
const width = front.length * 0.5;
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

function mainFront(out, level) {
  const w = front,
    x = main,
    base = 0.03,
    r = 1.44,
    spring = 2.92,
    rise = 1.23;
  const h = 12.15;
  const frontOutline = [
    [0, low],
    [w.length, low],
    [w.length, 10.72],
    [x + 4.88, 10.72],
    [x + 4.88, h],
    [x - 4.65, h],
    [x - 4.65, 10.8],
    [0, 10.8],
  ];
  const a = door(out, w, x, r, base, spring, rise, level, false);
  const apertures = [a];
  if (level > 0) {
    for (const [u, y, s, tall] of [
      [x - 3.28, 1.43, 0.48, 2.46],
      [x + 3.34, 1.43, 0.48, 2.46],
      [x - 2.99, 7.12, 0.49, 1.93],
      [x, 7.11, 0.63, 2.34],
      [x + 3.06, 7.12, 0.49, 1.93],
    ]) {
      const q = arch(u, s, y, y + tall - s, 0.65, [5, 7, 10, 13][level]);
      window(out, w, q, 0, level, c.shade);
      apertures.push(q);
    }
  }
  exteriorWall(out, w, frontOutline, apertures, 0);
  for (const [offset, y1, y2, radius] of [
    [-2.35, 0.18, 5.64, 0.338],
    [2.35, 0.18, 5.64, 0.338],
    [-4.83, 0.16, 5.54, 0.29],
    [4.69, 0.16, 5.54, 0.29],
    [-2.19, 6.02, 10.21, 0.312],
    [2.19, 6.02, 10.21, 0.312],
    [-4.34, 6.05, 10.39, 0.262],
    [4.37, 6.05, 10.39, 0.262],
  ]) {
    if (level === 0 && Math.abs(offset) > 3) continue;
    column(out, w, x + offset, y1, y2, radius, 0.14, level === 3 ? 2 : level);
  }
  cornice(out, w, x, 5.63, 5.16, 0.36, level);
  cornice(out, w, x, 10.39, 5.03, 0.34, level);
  cornice(out, w, x, 11.74, 4.63, 0.19, Math.min(level, 1));
  if (level > 1) {
    const panel = [
      [x - 0.54, 10.87],
      [x - 0.12, 11.05],
      [x + 0.56, 10.86],
      [x + 0.49, 10.61],
      [x, 10.44],
      [x - 0.43, 10.59],
    ];
    sheet(out, 'carve', w, panel, 0.254, c.carved);
    portrait(out, w, x, 10.69, 0.37, 0.283, level);
  }
}

function lateralPortal(out, w, x, level) {
  const n = [5, 8, 13, 19][level];
  const a = door(out, w, x, 1.47, -0.13, 2.88, 1.29, level, true);
  if (level === 0) return a;
  const centerY = 4.59;
  const archPanel = (r, h) => [
    [x - r, centerY - 0.28],
    [x + r, centerY - 0.28],
    ...Array.from({ length: n + 1 }, (_, i) => [
      x + r * Math.cos((i * Math.PI) / n),
      centerY + h * Math.sin((i * Math.PI) / n),
    ]),
  ];
  const inner = archPanel(2.07, 1.78);
  const outer = archPanel(2.36, 2.05);
  sheet(out, 'carve', w, inner, 0.32, c.carved);
  surround(out, 'joint', w, inner, outer, 0.462, c.sandstone);
  returns(out, 'carve', w, outer, 0.459, -0.018, c.crown, false);
  cornice(out, w, x, 4.24, 2.33, 0.37, level);
  portrait(out, w, x, 5.36, 1.08, 0.373, level);
  for (const sign of [-1, 1]) {
    const u = x + sign * 1.88;
    const [cx, , cz] = w.p(u, 0, 0.43);
    lathe(
      out,
      'carve',
      [cx, cz],
      [
        [5.92, 0.23, 0.23],
        [6.1, 0.19, 0.19],
        [6.39, 0.15, 0.15],
        [6.57, 0.075, 0.075],
        [6.61, 0.043, 0.043],
      ],
      [4, 7, 10, 13][level],
      c.crown,
    );
    if (level >= 2) {
      vines(out, w, x + sign * 0.91, 4.56, 0.53, 0.98, 0.384, 7 + sign, level);
      for (let i = 0; i < 3; i++)
        rosette(out, w, x + sign * (0.79 + 0.38 * i), 5.68 - 0.19 * i, 0.093, 0.388, level);
      vine(out, w, x + sign * 0.37, 6.26, 0.51, -1, sign, 0.47, level);
    }
  }
  tube(out, 'carve', w.p(x, 6.57, 0.42), w.p(x, 7.04, 0.42), 0.052, c.crown, 6);
  tube(out, 'carve', w.p(x - 0.127, 6.86, 0.42), w.p(x + 0.127, 6.86, 0.42), 0.047, c.crown, 6);
  return a;
}

function sideWall(out, level) {
  const w = side;
  const archAt = lateral - 7.15,
    hi = lateral + 4.13;
  const z = level === 0 ? 5 : level === 1 ? 8 : 12;
  const doors = [lateralPortal(out, w, lateral, level), arch(archAt, 0.58, 0.32, 2.13, 0.52, z)];
  if (level >= 1) {
    for (const [x, y, r, h] of [
      [6.5, 3.74, 0.66, 1.43],
      [17.25, 4.94, 0.39, 1.21],
      [lateral - 3.47, 4.82, 0.57, 1.08],
      [hi, 2.64, 0.58, 1.15],
    ]) {
      const q = rect(x - r, x + r, y, y + h);
      doors.push(q);
      window(out, w, q, 0, level, c.shade);
    }
  }
  window(out, w, doors[1], 0, level, c.shade);
  const y = 8.15;
  exteriorWall(
    out,
    w,
    [
      [0, low],
      [w.length, low],
      [w.length, y + 0.23],
      [lateral + 2.83, y + 0.23],
      [lateral + 2.83, y - 0.33],
      [lateral - 4.88, y - 0.33],
      [lateral - 4.88, y + 1.23],
      [0, y + 1.23],
    ],
    doors,
    level,
  );
  for (const [u, h, b, d] of [
    [1.73, 8.78, 1.59, 1.08],
    [7.97, 8.51, 1.15, 0.66],
    [13.1, 7.88, 1.35, 0.87],
    [18.42, 7.6, 1.13, 0.71],
  ]) {
    const p = [
      [u - b * 0.5, -0.47],
      [u + b * 0.5, -0.47],
      [u + b * 0.48, d],
      [u - b * 0.48, d],
    ].map(([x, k]) => {
      const [a, , b] = w.p(x, 0, k);
      return [a, b];
    });
    body(out, 'sillar', p, low, h - 1.13, c.warmth, false);
    const t = p.map((q) => [
      mix(q[0], w.p(u, 0, -0.47)[0], 0.21),
      mix(q[1], w.p(u, 0, -0.47)[2], 0.075),
    ]);
    for (let i = 0; i < p.length; i++) {
      const j = (i + 1) % p.length;
      const f = edge(p[i], p[j], areaSign(p));
      face(
        out,
        'sillar',
        [
          [p[i][0], h - 1.13, p[i][1]],
          [p[j][0], h - 1.13, p[j][1]],
          [t[j][0], h, t[j][1]],
          [t[i][0], h, t[i][1]],
        ],
        f.normal,
        c.warmth,
      );
    }
    cap(out, 'carve', t, h, c.carved);
  }
}

function roofVault(out, level) {
  const back = rearZ + 0.076,
    front = frontZ - 0.64;
  const breaks = [5, 8, 13, 20][level];
  const y = 10.12,
    r = 5.03;
  const shape = Array.from({ length: breaks + 1 }, (_, i) => {
    const a = (Math.PI * i) / breaks;
    return [r * Math.cos(a), y + 2.89 * Math.sin(a)];
  });
  for (const [[a, l], [b, h]] of pairs(shape).slice(0, -1)) {
    const u = (a + b) * 0.5;
    face(
      out,
      'roof',
      [
        [a, l, front],
        [b, h, front],
        [b, h, back],
        [a, l, back],
      ],
      [u, 1, 0],
      c.roof,
    );
  }
  for (const z of [front, back]) {
    for (const [[a, l], [b, h]] of pairs(shape).slice(0, -1)) {
      face(
        out,
        'sillar',
        [
          [a, l, z],
          [b, h, z],
          [b, y - 0.49, z],
          [a, y - 0.49, z],
        ],
        [0, 0, z > 0 ? 1 : -1],
        c.wall,
      );
    }
  }
  for (const sign of [-1, 1]) {
    const outer = sign * (width + 0.012),
      inner = sign * 4.98;
    face(
      out,
      'roof',
      [
        [inner, y + 0.06, front],
        [outer, 8.34, front],
        [outer, 8.36, back],
        [inner, y + 0.06, back],
      ],
      [0, 1, 0],
      c.roof,
    );
    face(
      out,
      'sillar',
      [
        [inner, y + 0.06, front],
        [outer, 8.34, front],
        [outer, 8.25, front],
        [inner, 8.25, front],
      ],
      [0, 0, 1],
      c.wall,
    );
    face(
      out,
      'sillar',
      [
        [inner, y + 0.06, back],
        [outer, 8.36, back],
        [outer, 8.25, back],
        [inner, 8.25, back],
      ],
      [0, 0, -1],
      c.wall,
    );
    // Low laterally vaulted bays read through the narrow street and from the upper belfry.
    for (const z of [-10.7, -0.89, 8.31]) {
      if (sign < 0 && z > 0) continue;
      if (level === 0 || (level === 1 && Math.abs(z) > 5)) continue;
      lathe(
        out,
        'roof',
        [sign * 6.94, z],
        [
          [8.6, 2.09, 2.68],
          [9.71, 2.12, 2.48],
          [10.22, 1.67, 2.24],
          [10.68, 1.12, 1.52],
          [10.78, 0.29, 0.34],
        ],
        [6, 8, 12, 17][level],
        c.roof,
      );
      lathe(
        out,
        'carve',
        [sign * 6.94, z],
        [
          [10.69, 0.363, 0.363],
          [10.94, 0.36, 0.36],
          [11.12, 0.29, 0.29],
          [11.31, 0.16, 0.16],
        ],
        [5, 7, 9, 12][level],
        c.carved,
      );
    }
  }
  // Recessed masonry bonds the stepped north parapet to the outer aisle roof.
  const aisleWall = edge([-width + 0.23, back], [-width + 0.23, front], areaSign(ring));
  faceRect(out, 'sillar', aisleWall, 0, aisleWall.length, 7.57, 8.55, 0, c.wall);
  const ends = ring.map((p, i) => edge(p, ring[(i + 1) % ring.length], areaSign(ring)));
  for (let i = 2; i < ends.length; i++) {
    const w = ends[i],
      height = i === ends.length - 1 ? 10.14 : 8.59;
    faceRect(out, 'sillar', w, 0, w.length, low, height, 0, c.wall);
    faceRect(out, 'joint', w, 0, w.length, low, 0.24, 0.018, c.plinth);
  }
}

const towerCenter = [-6.94, 13.69];
const octagon = (r) =>
  Array.from({ length: 8 }, (_, i) => {
    const a = ((i + 0.5) * Math.PI) / 4;
    return [towerCenter[0] + r * Math.cos(a), towerCenter[1] + r * Math.sin(a)];
  });
function octagonMolding(out, profile, col) {
  lathe(
    out,
    'carve',
    towerCenter,
    profile.map(([h, r]) => [h, r, r]),
    8,
    col,
    { rotation: Math.PI / 8 },
  );
}
function towerRustication(out, p, level) {
  const sign = areaSign(p);
  for (const [i, [a, b]] of pairs(p).entries()) {
    const w = edge(a, b, sign),
      mid = w.length * 0.5;
    const blind = arch(
      mid,
      0.39,
      2.12 + (i % 2) * 0.53,
      3.44 + (i % 2) * 0.53,
      0.46,
      [5, 8, 10, 14][level],
    );
    const second = arch(mid, 0.32, 8.28, 9.37, 0.41, [5, 8, 10, 14][level]);
    const holes = level === 0 ? [] : [blind, second];
    sheet(out, 'joint', w, rect(0, w.length, low, 13.18), 0, c.sandstone, holes);
    for (const q of holes) {
      returns(out, 'carve', w, q, 0.099, -0.18, c.deeper);
      sheet(out, 'shade', w, q, -0.18, c.deeper);
      const at = q.reduce((v, p) => v.map((n, i) => n + p[i] / q.length), [0, 0]);
      surround(out, 'carve', w, q, moved(q, ...at, 1.21), 0.105, c.carved);
    }
    if (level === 0) continue;
    const count = [0, 4, 13, 22][level],
      lengths = level === 1 ? 2 : 4;
    for (let j = 0; j < count; j++) {
      const y = 0.2 + (j * 11.95) / count,
        h = 11.95 / count - 0.037;
      for (let k = 0; k < lengths; k++) {
        const step = w.length / lengths;
        const a = Math.max(0, step * (k - (j % 2) * 0.35)) + 0.014,
          b = Math.min(w.length, step * (k + 1 - (j % 2) * 0.35)) - 0.014;
        if (
          holes.some(
            (q) =>
              a < Math.max(...q.map((x) => x[0])) + 0.105 &&
              b > Math.min(...q.map((x) => x[0])) - 0.105 &&
              y < Math.max(...q.map((x) => x[1])) + 0.098 &&
              y + h > Math.min(...q.map((x) => x[1])) - 0.098,
          )
        )
          continue;
        if (level === 3)
          slab(
            out,
            'sillar',
            w,
            a,
            b,
            y,
            y + h,
            0.081,
            0.005,
            tint(c.wall, c.warmth, noise(j, k + i) * 0.84),
          );
        else
          faceRect(
            out,
            'sillar',
            w,
            a,
            b,
            y,
            y + h,
            0.044,
            tint(c.wall, c.warmth, noise(j, k + i)),
          );
      }
    }
    if (level >= 2) {
      for (let j = 0; j < 4; j++) {
        const u = (w.length * (j + 0.5)) / 4;
        slab(out, 'carve', w, u - 0.12, u + 0.12, 11.99, 12.52, 0.198, -0.003, c.carved);
      }
    }
  }
}
function bellStage(out, level) {
  const base = octagon(3.44),
    stage = octagon(2.81),
    ds = areaSign(stage);
  towerRustication(out, base, level);
  if (level <= 1)
    octagonMolding(
      out,
      [
        [12.47, 3.42],
        [12.82, 3.66],
        [13.5, 3.48],
        [14.23, 2.83],
      ],
      c.carved,
    );
  else
    octagonMolding(
      out,
      [
        [12.45, 3.47],
        [12.78, 3.48],
        [12.83, 3.66],
        [13.0, 3.68],
        [13.13, 3.45],
        [13.26, 3.41],
        [13.34, 3.52],
        [13.6, 3.52],
        [13.73, 2.83],
        [14.23, 2.83],
      ],
      c.carved,
    );
  for (const [i, [a, b]] of pairs(stage).entries()) {
    const w = edge(a, b, ds),
      mid = w.length * 0.5;
    const opening = arch(mid, 0.61, 14.62, 18.59, 0.61, [5, 8, 13, 18][level]);
    const q = rect(0, w.length, 14.2, 20.45);
    const holes = i % 2 === 1 ? [opening] : [];
    sheet(out, 'carve', w, q, 0, c.carved, holes);
    if (level > 0) {
      sheet(out, 'sillar', reverse(w), q, -0.32, c.wall, holes);
      for (const h of holes) {
        returns(out, 'carve', w, h, 0.082, -0.324, c.deeper);
        const m = h.reduce((v, p) => v.map((n, i) => n + p[i] / h.length), [0, 0]);
        surround(out, 'carve', w, h, moved(h, ...m, 1.18), 0.091, c.crown);
        if (level >= 2) silentBaluster(out, w, mid, 14.83, 0.104);
      }
      for (const [u, y, h] of [
        [0.22, 14.5, 20.39],
        [w.length - 0.22, 14.5, 20.39],
      ]) {
        slab(out, 'carve', w, u - 0.115, u + 0.115, y, h, 0.106, -0.011, c.crown);
        if (level >= 2) {
          slab(out, 'carve', w, u - 0.17, u + 0.17, 14.37, 14.79, 0.171, -0.012, c.carved);
          slab(out, 'carve', w, u - 0.177, u + 0.177, 19.91, 20.36, 0.175, -0.012, c.carved);
        }
      }
    }
    if (!holes.length) {
      const panel = rect(mid - 0.25, mid + 0.25, 15.75, 19.46);
      sheet(out, 'joint', w, panel, 0.019, c.sandstone);
      if (level > 1)
        faceRect(out, 'carve', w, mid - 0.075, mid + 0.075, 15.92, 19.36, 0.043, c.crown);
    }
  }
  cap(out, 'joint', stage, 14.16, c.wall);
  cap(out, 'joint', stage, 20.45, c.wall);
  if (level <= 1)
    octagonMolding(
      out,
      [
        [20.13, 2.87],
        [20.59, 3.29],
        [21.29, 2.68],
      ],
      c.carved,
    );
  else
    octagonMolding(
      out,
      [
        [20.13, 2.94],
        [20.43, 3.22],
        [20.52, 3.36],
        [20.79, 3.36],
        [20.87, 3.1],
        [21.02, 3.09],
        [21.13, 3.18],
        [21.21, 3.17],
        [21.29, 2.692],
      ],
      c.carved,
    );
  const lantern = octagon(2.17),
    lsign = areaSign(lantern);
  for (const [i, [a, b]] of pairs(lantern).entries()) {
    const w = edge(a, b, lsign),
      mid = w.length * 0.5;
    const q = arch(mid, 0.31, 21.53, 22.031, 0.3, [4, 6, 10, 13][level]);
    const p = rect(0, w.length, 21.29, 22.53);
    const holes = i % 2 === 0 && level >= 2 ? [q] : [];
    sheet(out, 'carve', w, p, 0, c.carved, holes);
    if (holes.length && level > 1) {
      sheet(out, 'sillar', reverse(w), p, -0.22, c.wall, holes);
      returns(out, 'joint', w, q, 0.033, -0.221, c.deeper);
    }
  }
  lathe(
    out,
    'carve',
    towerCenter,
    [
      [22.39, 2.15, 2.15],
      [22.56, 2.22, 2.22],
      [22.77, 2.13, 2.13],
      [23.19, 1.91, 1.91],
      [23.53, 1.53, 1.53],
      [23.84, 1.04, 1.04],
      [24.08, 0.571, 0.571],
      [24.21, 0.367, 0.367],
    ],
    [8, 12, 20, 28][level],
    c.carved,
  );
  const [x, z] = towerCenter;
  if (level >= 1) {
    lathe(
      out,
      'metal',
      towerCenter,
      [
        [15.92, 0.58, 0.58],
        [16.04, 0.63, 0.63],
        [16.19, 0.51, 0.51],
        [16.67, 0.376, 0.376],
        [17.09, 0.24, 0.24],
      ],
      [5, 8, 12, 17][level],
      c.bell,
    );
    tube(out, 'metal', [x, 17.04, z], [x, 18.06, z], 0.057, c.grille, 6);
    tube(out, 'metal', [x - 1.06, 18.04, z], [x + 1.06, 18.04, z], 0.087, c.grille, 6);
    if (level >= 2)
      for (const [a, b] of octagon(2.76)) {
        lathe(
          out,
          'carve',
          [a, b],
          [
            [21.24, 0.15, 0.15],
            [21.41, 0.19, 0.19],
            [21.61, 0.15, 0.15],
            [21.82, 0.047, 0.047],
          ],
          [4, 5, 8, 11][level],
          c.crown,
        );
      }
  }
  lathe(
    out,
    'carve',
    towerCenter,
    [
      [24.14, 0.337, 0.337],
      [24.41, 0.362, 0.362],
      [24.51, 0.264, 0.264],
      [24.82, 0.191, 0.191],
      [25.15, 0.069, 0.069],
    ],
    [6, 8, 12, 16][level],
    c.crown,
  );
  angelFinial(out, x, z, level);
}

function angelFinial(out, x, z, level) {
  const n = [4, 4, 8, 9][level];
  lathe(
    out,
    'carve',
    [x, z],
    [
      [25.08, 0.185, 0.135],
      [25.18, 0.173, 0.153],
      [25.48, 0.134, 0.1],
      [25.66, 0.16, 0.103],
      [25.78, 0.063, 0.068],
      [25.87, 0.092, 0.085],
      [25.98, 0.067, 0.061],
      [26.02, 0.025, 0.028],
    ],
    n,
    c.crown,
  );
  for (const sign of [-1, 1]) {
    // The narrow swept wings and raised arms make the stone Gabriel figure legible above the cap.
    const near = [x + sign * 0.092, 25.61, z - 0.063];
    const tip = [x + sign * 0.312, 25.98, z - 0.157];
    const lower = [x + sign * 0.26, 25.46, z - 0.108];
    const shoulder = [x + sign * 0.134, 25.59, z - 0.134];
    face(out, 'carve', [near, tip, lower, shoulder], [0, 0, 1], c.carved);
    face(out, 'carve', [near, shoulder, lower, tip], [0, 0, -1], c.crown);
    if (level > 0) {
      tube(
        out,
        'carve',
        [x + sign * 0.127, 25.63, z + 0.041],
        [x + sign * 0.247, 25.55 + (sign + 1) * 0.13, z + 0.109],
        0.032,
        c.crown,
        4,
      );
    }
  }
}
function silentBaluster(out, w, x, y, d) {
  for (const u of [x - 0.305, x, x + 0.305]) {
    slab(out, 'carve', w, u - 0.051, u + 0.051, y, y + 0.403, d, d - 0.102, c.carved);
  }
  slab(out, 'carve', w, x - 0.512, x + 0.512, y + 0.375, y + 0.436, d + 0.022, d - 0.12, c.crown);
}
function build(output, level) {
  const out = framed(output);
  roofVault(out, level);
  mainFront(out, level);
  sideWall(out, level);
  bellStage(out, level);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });
export const buildMaster = buildCloseup;
