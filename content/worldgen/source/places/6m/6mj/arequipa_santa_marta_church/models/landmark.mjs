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
  joint: surface('foundation', 'stone_basalt', 0.92),
  plaster: surface('wall', 'stucco', 0.96),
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
  wall: 'c6bbaa',
  warmth: 'cabeac',
  carved: 'd8cdbd',
  deeper: '9e9180',
  crown: 'e1d7c8',
  cold: '9f9689',
  roof: 'b4a493',
  sandstone: 'b1a99c',
  plinth: '625f5c',
  shade: '3f3931',
  grille: '49433b',
  darkWood: '45382c',
  panel: '965b32',
  bell: '69533c',
  stucco: 'ccccc0',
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
const low = -0.62;
const front = edge(ring[2], ring[3], areaSign(ring));
const PX = front.length * 0.5;
const frontZ = ring[2][1];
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

function curveBox(out, w, x, y, r, h, d, level, col = c.carved) {
  const n = [6, 9, 14, 23][level];
  const outer = Array.from({ length: n + 1 }, (_, i) => {
    const a = (i * Math.PI) / n;
    return [x + r * Math.cos(a), y + h * Math.sin(a)];
  });
  const inner = outer.map(([a, b]) => [mix(x, a, 0.96), y + (b - y) * 0.93]);
  for (let i = 0; i < n; i++) {
    face(
      out,
      'carve',
      [
        w.p(...outer[i], d),
        w.p(...outer[i + 1], d),
        w.p(...inner[i + 1], d + 0.101),
        w.p(...inner[i], d + 0.101),
      ],
      w.normal,
      col,
    );
  }
}
function nicheColumns(out, w, x, base, top, d, level) {
  for (const sign of [-1, 1]) {
    const u = x + sign * 0.99;
    column(out, w, u, base, top, 0.213, d, Math.min(level, 2));
    if (level >= 2) {
      const n = level === 3 ? 24 : 12;
      const trace = Array.from({ length: n + 1 }, (_, i) => {
        const q = i / n,
          a = q * Math.PI * 6;
        return w.p(
          u + 0.156 * Math.cos(a),
          mix(base + 0.22, top - 0.21, q),
          d + 0.144 * Math.sin(a),
        );
      });
      tubePath(out, 'carve', trace, 0.021, c.crown, [4, 4, 4, 6][level]);
    }
  }
}
function crestOutline(x, y) {
  return [
    [x - 2.69, y - 0.31],
    [x + 2.69, y - 0.31],
    [x + 2.69, y + 0.13],
    [x + 2.43, y + 0.17],
    [x + 2.19, y + 0.33],
    [x + 1.94, y + 0.66],
    [x + 1.56, y + 0.72],
    [x + 1.25, y + 1.26],
    [x + 0.83, y + 1.64],
    [x + 0.405, y + 1.74],
    [x, y + 2.055],
    [x - 0.405, y + 1.74],
    [x - 0.83, y + 1.64],
    [x - 1.25, y + 1.26],
    [x - 1.56, y + 0.72],
    [x - 1.94, y + 0.66],
    [x - 2.19, y + 0.33],
    [x - 2.43, y + 0.17],
    [x - 2.69, y + 0.13],
  ];
}
function crest(out, w, x, y, level) {
  const outline = crestOutline(x, y);
  sheet(out, 'carve', w, outline, 0.285, c.carved);
  returns(out, 'carve', w, outline, 0.29, 0.012, c.sandstone, false);
  if (level > 0) {
    const line = outline.slice(2).map(([a, b]) => w.p(a, b, 0.337));
    tubePath(out, 'carve', line, 0.083, c.crown, level === 3 ? 7 : 5);
    portrait(out, w, x, y + 1.01, 0.425, 0.314, level);
  }
}

function plazaFront(out, level) {
  const w = front,
    x = PX;
  const port = door(out, w, x, 1.47, 0.33, 3.59, 1.18, level, false);
  const q = arch(x, 0.704, 5.68, 7.24, 0.66, [5, 8, 12, 18][level]);
  window(out, w, q, 0.122, level, c.shade);
  // The upper niche and the lower portal have independent depths behind their pale sillar profiles.
  const crestTop = 12.72;
  const top = crestOutline(x, crestTop).slice(3);
  const mask = [
    [0, low],
    [w.length, low],
    [w.length, 13.19],
    [x + 3.96, 13.19],
    [x + 3.96, crestTop - 0.24],
    [x + 2.69, crestTop - 0.24],
    ...top,
    [x - 3.96, crestTop - 0.24],
    [x - 3.96, 13.19],
    [0, 13.19],
  ];
  exteriorWall(out, w, mask, [port, q], 0);
  slab(out, 'joint', w, 0, w.length, low, 1.03, 0.047, 0.0, c.plinth);
  if (level > 0) {
    const cheekW = 0.56;
    for (const [i, sign] of [-1, 1].entries()) {
      const u = x + sign * 6.07;
      const facade = rect(u - 2.11, u + 2.11, 1.07, 12.83);
      const small = oval(u, 7.97, 0.128, 0.128, [4, 5, 7, 12][level]);
      sheet(out, i === 0 ? 'sillar' : 'plaster', w, facade, 0.038, i === 0 ? c.cold : c.stucco, [
        small,
      ]);
      sheet(out, 'shade', w, small, 0.023, c.shade);
      const diamond = [
        [u, 6.14],
        [u + 0.29, 6.47],
        [u, 6.8],
        [u - 0.29, 6.47],
      ];
      sheet(out, 'shade', w, diamond, 0.048, c.shade);
      for (const edge of [-1, 1]) {
        const v = u + edge * 2.05;
        slab(
          out,
          'carve',
          w,
          v - cheekW * 0.5,
          v + cheekW * 0.5,
          1.05,
          13.87,
          0.41,
          0.014,
          c.carved,
        );
        for (const y of [1.09, 1.36, 12.19, 12.62, 13.17])
          slab(out, 'carve', w, v - 0.33, v + 0.33, y, y + 0.19, 0.505, 0.081, c.crown);
      }
    }
    nicheColumns(out, w, x, 5.36, 8.36, 0.328, level);
    curveBox(out, w, x, 7.3, 0.83, 0.77, 0.438, level, c.crown);
    curveBox(out, w, x, 7.4, 1.29, 1.4, 0.31, level, c.carved);
    cornice(out, w, x, 5.21, 2.16, 0.428, level);
    cornice(out, w, x, 9.06, 2.59, 0.39, level);
    const a = 1.08;
    for (let j = 0; j < [1, 7, 9, 13][level]; j++) {
      const u = x + (2 * a * j) / ([1, 7, 9, 13][level] - 1) - a;
      slab(out, 'carve', w, u - 0.034, u + 0.037, 5.54, 5.9, 0.56, 0.478, c.crown);
    }
    slab(out, 'carve', w, x - a - 0.11, x + a + 0.11, 5.91, 6.014, 0.624, 0.436, c.crown);
    if (level >= 2) {
      for (const hand of [-1, 1]) {
        vines(out, w, x + hand * 1.68, 5.53, 0.51, 2.66, 0.297, 14 + hand, level);
        rosette(out, w, x + hand * 1.53, 8.55, 0.154, 0.389, level);
      }
      portrait(out, w, x, 7.13, 0.46, -0.08, level);
    }
  }
  crest(out, w, x, crestTop, level);
  for (const [i, j] of [
    [0, 2],
    [1, 1],
    [2, 0],
  ]) {
    const depth = 0.238 + i * 0.277;
    slab(
      out,
      'joint',
      w,
      x - 1.91 - i * 0.037,
      x + 1.91 + i * 0.037,
      -0.109,
      0.15 + j * 0.11,
      depth,
      depth - 0.314,
      c.plinth,
    );
  }
}

function sidePortico(out, w, x, level) {
  const a = door(out, w, x, 1.15, 0.034, 2.38, 1.11, level, true);
  if (level === 0) return a;
  const top = arch(x, 1.84, 3.49, 3.67, 1.41, [5, 8, 12, 18][level]);
  sheet(out, 'carve', w, top, 0.265, c.sandstone);
  returns(out, 'carve', w, top, 0.267, -0.026, c.carved, false);
  curveBox(out, w, x, 3.67, 1.85, 1.47, 0.345, level, c.crown);
  portrait(out, w, x, 4.22, 0.68, 0.327, level);
  cornice(out, w, x, 3.54, 1.61, 0.292, level);
  for (const sign of [-1, 1]) {
    if (level >= 2) {
      vines(out, w, x + sign * 1.13, 3.69, 0.52, 1.03, 0.318, 11 + sign, level);
      rosette(out, w, x + sign * 1.37, 4.4, 0.136, 0.362, level);
    }
  }
  tube(out, 'carve', w.p(x, 5.09, 0.31), w.p(x, 5.62, 0.31), 0.057, c.crown, 5);
  tube(out, 'carve', w.p(x - 0.153, 5.42, 0.31), w.p(x + 0.153, 5.42, 0.31), 0.041, c.crown, 5);
  return a;
}

function nave(out, level) {
  for (const [i, w] of walls.entries()) {
    if (i === 2) continue;
    const y = [11.97, 12.38, 0, 11.97, 11.97, 10.37, 8.48, 9.45, 8.49, 8.49][i];
    const holes = [];
    if (i === 9) holes.push(sidePortico(out, w, w.length - 4.31, level));
    if (level > 0 && (i === 6 || i === 8 || i === 9)) {
      for (const u of i === 6 ? [6.7, 14.4, 24.2, 31.2] : i === 8 ? [5.7] : [3.27, 10.74]) {
        const q = arch(u, 0.437, 3.43, 4.49, 0.37, [4, 6, 10, 12][level]);
        holes.push(q);
        window(out, w, q, 0, level, c.shade);
      }
    }
    exteriorWall(out, w, rect(0, w.length, low, y), holes, 0);
    if (i === 6 || i === 8 || i === 9) {
      for (const u of i === 6
        ? [1.5, 9.67, 18.29, 27.88, 33.12]
        : i === 8
          ? [2.29, 9.69]
          : [0.26, 6.53, 13.57]) {
        const xmax = Math.min(w.length, u + 0.458),
          xmin = Math.max(0, u - 0.438);
        slab(out, 'sillar', w, xmin, xmax, low, y - 0.31, 0.587, -0.014, c.warmth);
        slab(
          out,
          'carve',
          w,
          xmin - 0.02,
          xmax + 0.01,
          y - 0.44,
          y - 0.303,
          0.615,
          -0.037,
          c.carved,
        );
      }
    }
  }

  const near = frontZ - 0.52,
    far = ring[7][1] + 0.308;
  const archCenter = -0.301,
    WIDTH = 5.27,
    spring = 8.43;
  const n = [6, 9, 14, 20][level];
  const curve = Array.from({ length: n + 1 }, (_, i) => {
    const a = (i * Math.PI) / n;
    return [archCenter + WIDTH * Math.cos(a), spring + 2.43 * Math.sin(a)];
  });
  for (const [[a, l], [b, h]] of pairs(curve).slice(0, -1)) {
    face(
      out,
      'roof',
      [
        [a, l, near],
        [b, h, near],
        [b, h, far],
        [a, l, far],
      ],
      [(a + b) * 0.5, 1, 0],
      c.roof,
    );
    for (const z of [near, far]) {
      face(
        out,
        'sillar',
        [
          [a, l, z],
          [b, h, z],
          [b, spring - 0.32, z],
          [a, spring - 0.32, z],
        ],
        [0, 0, z > 0 ? 1 : -1],
        c.wall,
      );
    }
  }
  // Thin sleeves bring the roof into the mapped masonry, accounting for the two nonparallel walls.
  const bySide = [
    [[ring[8][0], ring[8][1]], [ring[0][0], ring[0][1]], -5.55],
    [[ring[7][0], ring[7][1]], [ring[6][0], ring[6][1]], 4.97],
  ];
  for (const [[x0, z0], [x1, z1], shoulder] of bySide) {
    const f = Math.sign(shoulder),
      slot = 'roof';
    face(
      out,
      slot,
      [
        [x0, 8.34, z0],
        [shoulder, 8.48, far],
        [shoulder, 8.48, 12.9],
        [x1, 8.36, z1],
      ],
      [0, 1, 0],
      c.roof,
    );
    const e = edge([shoulder, far], [shoulder, 13.13], f);
    faceRect(out, 'sillar', e, 0, e.length, 8.12, 8.49, 0, c.wall);
  }
  cap(
    out,
    'roof',
    [
      [ring[1][0], ring[1][1]],
      [ring[5][0], ring[5][1]],
      [ring[3][0], ring[3][1]],
      [ring[2][0], ring[2][1]],
    ],
    10.38,
    c.roof,
  );
}
function square(x, z, r) {
  return [
    [x - r, z - r],
    [x + r, z - r],
    [x + r, z + r],
    [x - r, z + r],
  ];
}
function cornicedPrism(out, x, z, profile, level) {
  const rows = level === 0 ? [profile[0], profile[profile.length - 1]] : profile;
  for (let i = 0; i < rows.length - 1; i++) {
    const [y, r] = rows[i],
      [top, next] = rows[i + 1];
    const a = square(x, z, r),
      b = square(x, z, next);
    for (let k = 0; k < 4; k++) {
      const j = (k + 1) % 4,
        w = edge(a[k], a[j], areaSign(a));
      face(
        out,
        'carve',
        [
          [a[k][0], y, a[k][1]],
          [a[j][0], y, a[j][1]],
          [b[j][0], top, b[j][1]],
          [b[k][0], top, b[k][1]],
        ],
        w.normal,
        c.carved,
      );
    }
  }
}
function belfry(out, level, hand) {
  const offset = hand === -1 ? 0.52 : -0.17;
  const x = -0.155 + hand * 6.03,
    z = 15.93;
  const bodyR = 2.14,
    outer = square(x, z, bodyR),
    top = 13.08 + offset,
    stageHi = 18.19 + offset;
  body(
    out,
    hand === 1 ? 'plaster' : 'sillar',
    outer,
    low,
    13.01 + offset,
    hand === 1 ? c.stucco : c.warmth,
    false,
  );
  cornicedPrism(
    out,
    x,
    z,
    [
      [12.57 + offset, 2.13],
      [12.73 + offset, 2.29],
      [12.91 + offset, 2.32],
      [13.05 + offset, 2.22],
      [top, 2.18],
    ],
    level,
  );
  const small = square(x, z, 1.89);
  for (const [i, [a, b]] of pairs(small).entries()) {
    const w = edge(a, b, areaSign(small)),
      u = w.length * 0.5;
    const q = arch(u, 0.789, top + 0.27, top + 2.63, 0.726, [5, 8, 13, 17][level]);
    const p = rect(0, w.length, top, stageHi);
    sheet(out, 'carve', w, p, 0, c.carved, [q]);
    if (level > 0) {
      sheet(out, 'sillar', reverse(w), p, -0.31, c.wall, [q]);
      returns(out, 'sillar', w, q, 0.096, -0.313, c.deeper);
      const m = q.reduce((a, b) => a.map((v, i) => v + b[i] / q.length), [0, 0]);
      surround(out, 'carve', w, q, moved(q, ...m, 1.19), 0.106, c.crown);
      for (const x of [0.24, w.length - 0.24]) {
        slab(
          out,
          'carve',
          w,
          x - 0.124,
          x + 0.124,
          top + 0.31,
          stageHi - 0.21,
          0.098,
          -0.051,
          c.crown,
        );
      }
    }
    if (i === 2 && level >= 1) {
      const n = level === 3 ? 13 : level === 2 ? 9 : 5;
      slab(out, 'carve', w, -0.12, w.length + 0.12, top + 0.27, top + 0.37, 0.31, 0.09, c.crown);
      for (let k = 0; k < n; k++) {
        const v = (w.length * (k + 0.5)) / n;
        slab(out, 'carve', w, v - 0.033, v + 0.033, top + 0.37, top + 0.84, 0.27, 0.14, c.carved);
      }
      slab(out, 'carve', w, -0.12, w.length + 0.12, top + 0.83, top + 0.956, 0.31, 0.058, c.crown);
    }
  }
  cap(out, 'joint', small, top + 0.05, c.wall);
  cap(out, 'carve', small, stageHi - 0.05, c.crown);
  cornicedPrism(
    out,
    x,
    z,
    [
      [stageHi - 0.42, 1.89],
      [stageHi - 0.22, 2.02],
      [stageHi - 0.05, 2.24],
      [stageHi + 0.143, 2.24],
      [stageHi + 0.28, 2.12],
      [stageHi + 0.43, 1.915],
    ],
    level,
  );
  lathe(
    out,
    'carve',
    [x, z],
    [
      [stageHi + 0.35, 1.72, 1.72],
      [stageHi + 0.61, 1.52, 1.52],
      [stageHi + 0.87, 1.15, 1.15],
      [stageHi + 1.11, 0.621, 0.621],
      [stageHi + 1.22, 0.424, 0.424],
    ],
    [6, 8, 16, 23][level],
    c.carved,
  );
  lathe(
    out,
    'carve',
    [x, z],
    [
      [stageHi + 1.2, 0.392, 0.392],
      [stageHi + 1.39, 0.42, 0.42],
      [stageHi + 1.64, 0.26, 0.26],
      [stageHi + 1.79, 0.25, 0.25],
    ],
    [4, 6, 9, 12][level],
    c.crown,
  );
  for (const [a, b] of square(x, z, 1.65)) {
    if (level === 0) continue;
    lathe(
      out,
      'carve',
      [a, b],
      [
        [stageHi + 0.38, 0.14, 0.14],
        [stageHi + 0.51, 0.204, 0.204],
        [stageHi + 0.87, 0.052, 0.052],
      ],
      [4, 5, 7, 8][level],
      c.crown,
    );
  }
  tube(out, 'metal', [x, stageHi + 1.78, z], [x, stageHi + 2.44, z], 0.028, c.grille, 4);
  tube(
    out,
    'metal',
    [x - 0.191, stageHi + 2.22, z],
    [x + 0.191, stageHi + 2.22, z],
    0.024,
    c.grille,
    4,
  );
  if (level > 0) {
    lathe(
      out,
      'metal',
      [x, z],
      [
        [top + 1.08, 0.51, 0.51],
        [top + 1.18, 0.54, 0.54],
        [top + 1.48, 0.44, 0.44],
        [top + 1.93, 0.31, 0.31],
        [top + 2.24, 0.234, 0.234],
      ],
      [5, 8, 13, 16][level],
      c.bell,
    );
    tube(out, 'metal', [x, top + 2.24, z], [x, top + 2.91, z], 0.055, c.grille, 5);
    tube(out, 'metal', [x - 1.1, top + 2.88, z], [x + 1.1, top + 2.88, z], 0.061, c.grille, 6);
  }
}
function build(output, level) {
  const out = framed(output);
  nave(out, level);
  plazaFront(out, level);
  belfry(out, level, -1);
  belfry(out, level, 1);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
