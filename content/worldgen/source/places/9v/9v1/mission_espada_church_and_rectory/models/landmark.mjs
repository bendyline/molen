import {
  areaSign,
  cap,
  edge,
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import plan from '../shelter-plan.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  rubble: surface('wall', 'stone_limestone_weathered', 0.96),
  stone: surface('foundation', 'stone_limestone_raw', 0.93),
  brick: surface('trim', 'brick_flemish', 0.95),
  roof: surface('roof', 'concrete_plain', 0.91),
  wood: surface('door', 'wood_plain', 0.9),
  metal: surface('trim', 'metal_painted', 0.76, 0.23),
  recess: { slot: 'window', localRef: 'palette:#ffffff', name: 'Recess shadow', roughness: 0.98 },
};
const c = palette({
  mortar: 'b1aa9a',
  rubble: 'aba08c',
  pale: 'd2ccbf',
  faded: 'd1b590',
  dull: 'a19c90',
  ochre: 'aa8865',
  cold: '8f8980',
  dark: '676557',
  brick: 'a26b57',
  brickLight: 'ba7f5e',
  brickShade: '795c4f',
  roof: 'a7a39a',
  trim: '898681',
  wood: '6a4d36',
  board: '836950',
  timberShade: '584839',
  opening: '3e3730',
  bronze: '635445',
  iron: '564a42',
});
const ring = plan.outline;
const [east, south] = plan.axis;
const toWorld = ([x, y, z]) => [x * east[0] + z * south[0], y, x * east[1] + z * south[1]];
const oriented = (o) => ({
  addTriangle: (s, r, points, n, u, col) =>
    o.addTriangle(s, r, points.map(toWorld), toWorld(n), u, col),
  addQuad: (s, r, points, n, u, col) => o.addQuad(s, r, points.map(toWorld), toWorld(n), u, col),
  addConvexPolygon: (s, r, points, n, u, col) =>
    o.addConvexPolygon(s, r, points.map(toWorld), toWorld(n), u, col),
});
const base = -0.58,
  chapelTop = 5.71,
  wingTop = 3.35;
const seam = plan.chapelRectoryBoundary;
const facade = edge(ring[10], ring[11], areaSign(ring));
const pairs = (p) => p.map((a, i) => [a, p[(i + 1) % p.length]]);
const rect = (a, b, lo, hi) => [
  [a, lo],
  [b, lo],
  [b, hi],
  [a, hi],
];
const blend = (a, b, f) => a.map((q, i) => mix(q, b[i], f));
const darken = (rgb, v) => rgb.map((q) => q * v);
const H = (i, j, k) => {
  const n = Math.imul(i + 3123, 23131) ^ Math.imul(j + 877, 12787) ^ Math.imul(k + 931, 31477);
  return ((Math.imul(n ^ (n >>> 16), 0x45647a5d) >>> 0) % 4093) / 4092;
};
const plane = (o, s, w, a, b, lo, hi, shift, color) =>
  face(
    o,
    s,
    [w.p(a, lo, shift), w.p(b, lo, shift), w.p(b, hi, shift), w.p(a, hi, shift)],
    w.normal,
    color,
  );
const pv = (o, s, w, a, b, lo, hi, set, thick, color) => {
  const outline = [
    [a, set],
    [b, set],
    [b, thick],
    [a, thick],
  ].map(([x, z]) => {
    const [px, , pz] = w.p(x, 0, z);
    return [px, pz];
  });
  solid(o, s, outline, lo, hi, color);
};
function solid(o, s, p, lo, hi, color) {
  const q = areaSign(p);
  for (const [a, b] of pairs(p)) {
    const w = edge(a, b, q);
    plane(o, s, w, 0, w.length, lo, hi, 0, color);
  }
  cap(o, s, p, hi, color);
}
function polygon(o, s, w, boundary, offset, col, holes = []) {
  const vertices = [...boundary, ...holes.flat()];
  let n = boundary.length;
  const indices = earcut(
    vertices.flat(),
    holes.map((h) => {
      const next = n;
      n += h.length;
      return next;
    }),
  );
  for (let i = 0; i < indices.length; i += 3)
    face(
      o,
      s,
      indices.slice(i, i + 3).map((k) => w.p(...vertices[k], offset)),
      w.normal,
      col,
    );
}
function cutReveal(o, s, w, outline, front, back, color) {
  const middle = outline.reduce(
    ([x, y], p) => [x + p[0] / outline.length, y + p[1] / outline.length],
    [0, 0],
  );
  for (const [a, b] of pairs(outline)) {
    const towards = w.p(mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5));
    face(
      o,
      s,
      [w.p(...a, front), w.p(...b, front), w.p(...b, back), w.p(...a, back)],
      w.p(...middle).map((v, i) => v - towards[i]),
      color,
    );
  }
}
function contains(polygon, x, y) {
  return (
    pairs(polygon).filter(
      ([[a, b], [c, d]]) => b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a,
    ).length %
      2 ===
    1
  );
}
function rubble(o, w, width, lo, hi, lod, seed, shift, allowed = () => true) {
  if (lod < 2) return;
  const rowSize = lod === 3 ? 0.262 : 0.57,
    colSize = lod === 3 ? 0.346 : 0.77;
  const rows = Math.max(1, Math.ceil((hi - lo) / rowSize)),
    cols = Math.ceil(width / colSize);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const aa = (k) => (k === 0 || k === cols ? k : k + (H(k, j, seed + 1) - 0.5) * 0.92);
      const bb = (k) => (k === 0 || k === rows ? k : k + (H(k, 31, seed) - 0.5) * 0.48);
      const a = (width * aa(i)) / cols,
        b = (width * aa(i + 1)) / cols;
      const u = mix(lo, hi, bb(j) / rows),
        v = mix(lo, hi, bb(j + 1) / rows);
      if (
        ![
          [a, u],
          [a, v],
          [b, u],
          [b, v],
        ].every(([x, y]) => allowed(x, y))
      )
        continue;
      const e = (b - a) * (0.11 + 0.14 * H(i, j, seed + 2)),
        f = (v - u) * (0.11 + 0.21 * H(i, j, seed + 6));
      const pieces = [
        [a + e, u + 0.025],
        [b - e, u + 0.025],
        [b - 0.017, u + f],
        [b - 0.019, v - f],
        [b - e, v - 0.019],
        [a + e, v - 0.018],
        [a + 0.017, v - f],
        [a + 0.017, u + f],
      ];
      const tone = H(i, j, seed);
      const wear = Math.max(0, 1 - (u + 0.35) / 2.25);
      const main = blend(
        c.rubble,
        tone < 0.27 ? c.ochre : tone > 0.76 ? c.pale : c.dull,
        Math.abs(tone - 0.5) * 1.16,
      );
      const col = blend(main, c.faded, wear * (0.18 + 0.46 * H(i, j, seed + 11)));
      const height = shift + 0.014 + 0.016 * H(i, j, seed + 21);
      polygon(o, 'rubble', w, pieces, height, col);
    }
}

function ringOfArch(cx, r, bottom, spring, rise, steps) {
  return [
    [cx - r, bottom],
    [cx + r, bottom],
    ...Array.from({ length: steps + 1 }, (_, i) => [
      cx + r * Math.cos((i * Math.PI) / steps),
      spring + rise * Math.sin((i * Math.PI) / steps),
    ]),
  ];
}
const localBand = (o, s, w, inset, outside, z, color) => {
  for (let i = 0; i < inset.length; i++) {
    const j = (i + 1) % inset.length;
    const rim = [inset[i], inset[j], outside[j], outside[i]];
    if (areaSign(rim))
      face(
        o,
        s,
        rim.map((p) => w.p(...p, z)),
        w.normal,
        color,
      );
  }
};
function archBricks(o, w, cx, r, y, rise, thick, shift, lod, slot = 'brick') {
  const n = [6, 10, 15, 21][lod];
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.028) * Math.PI) / n,
      b = ((i + 0.972) * Math.PI) / n;
    const p = (h, j) => w.p(cx + (r + h) * Math.cos(j), y + (rise + h) * Math.sin(j), shift);
    face(
      o,
      slot,
      [p(0, a), p(0, b), p(thick, b), p(thick, a)],
      w.normal,
      slot === 'brick'
        ? blend(c.brick, c.brickLight, 0.7 * H(i, 17, lod))
        : blend(c.trim, c.cold, 0.56 * H(i, 17, lod)),
    );
  }
}
function medievalPortal(cx) {
  const left = [
    [0.64, -0.095],
    [0.64, 1.54],
    [0.73, 1.54],
    [0.785, 1.68],
    [0.774, 1.81],
    [0.703, 1.93],
    [0.595, 1.985],
    [0.58, 2.12],
    [0.5, 2.27],
    [0.39, 2.4],
    [0.24, 2.5],
    [0.111, 2.548],
    [0, 2.56],
  ];
  return [
    ...left.map(([k, y]) => [cx - k, y]),
    ...left
      .slice(0, -1)
      .reverse()
      .map(([k, y]) => [cx + k, y]),
  ];
}
function doubleDoor(o, w, door, cx, lod) {
  const depth = -0.3;
  cutReveal(o, 'stone', w, door, 0, depth, c.trim);
  polygon(o, 'wood', w, door, depth, c.wood);
  if (lod < 1) return;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = cx + side * (0.101 + i * 0.189);
      const left = x - 0.068,
        right = x + 0.068;
      for (let j = 0; j < 5; j++) {
        const y = 0.14 + j * 0.305;
        if (!contains(door, left, y + 0.225) || !contains(door, right, y + 0.225)) continue;
        plane(
          o,
          'wood',
          w,
          left,
          right,
          y,
          y + 0.225,
          depth + 0.021,
          blend(c.wood, c.board, H(i, j, 8)),
        );
        if (lod === 3)
          plane(
            o,
            'wood',
            w,
            left + 0.014,
            right - 0.014,
            y + 0.015,
            y + 0.203,
            depth + 0.027,
            c.timberShade,
          );
      }
    }
    if (lod > 1)
      pv(
        o,
        'metal',
        w,
        cx + side * 0.092 - 0.022,
        cx + side * 0.092 + 0.022,
        1.03,
        1.18,
        depth + 0.019,
        depth + 0.062,
        c.iron,
      );
  }
}

function entrance(o, lod) {
  const w = facade,
    width = w.length,
    cx = width * 0.5;
  const body = rect(0, width, base, chapelTop);
  const window = rect(cx - 0.301, cx + 0.301, 3.51, 4.55);
  const door = medievalPortal(cx);
  const darkPortal = door.map(([x, y]) => [
    cx + (x - cx) * 1.35,
    y + 0.18 * Math.max(0, (y + 0.09) / 2.65),
  ]);
  const darkWindow = rect(cx - 0.419, cx + 0.419, 3.42, 4.66);
  polygon(o, 'rubble', w, body, 0, c.mortar, [door, window]);
  rubble(
    o,
    w,
    width,
    base,
    chapelTop,
    lod,
    112,
    0,
    (x, y) => !contains(darkPortal, x, y) && !contains(darkWindow, x, y),
  );
  localBand(o, 'stone', w, door, darkPortal, 0.03, c.trim);
  cutReveal(o, 'stone', w, darkPortal, 0.03, 0, c.cold);
  doubleDoor(o, w, door, cx, lod);
  if (lod > 1) {
    const innerRidge = door.map(([x, y]) => [
      cx + (x - cx) * 1.095,
      y + 0.058 * Math.max(0, y / 2.55),
    ]);
    const outerRidge = door.map(([x, y]) => [
      cx + (x - cx) * 1.158,
      y + 0.092 * Math.max(0, y / 2.55),
    ]);
    localBand(o, 'stone', w, innerRidge, outerRidge, 0.068, c.dull);
    cutReveal(o, 'stone', w, innerRidge, 0.068, 0.032, c.trim);
    for (const side of [-1, 1]) {
      const u = cx + 0.783 * side;
      pv(o, 'stone', w, u - 0.092, u + 0.092, 0.0, 1.48, 0.035, 0.105, c.trim);
      for (const [a, b, h] of [
        [-0.095, 0.145, 0.122],
        [1.39, 1.46, 0.136],
        [1.48, 1.55, 0.101],
      ]) {
        pv(o, 'stone', w, u - 0.125, u + 0.125, a, b, 0.024, h, c.dull);
      }
    }
  }
  localBand(o, 'brick', w, window, darkWindow, 0.047, c.brick);
  cutReveal(o, 'brick', w, window, 0.047, -0.41, c.brick);
  polygon(o, 'recess', w, window, -0.4, c.opening);
  if (lod > 0) {
    for (let k = -2; k <= 2; k++) {
      const a = cx + k * 0.102;
      pv(o, 'wood', w, a - 0.019, a + 0.019, 3.52, 4.54, -0.08, -0.01, c.timberShade);
    }
    pv(o, 'stone', w, cx - 0.445, cx + 0.445, 3.42, 3.51, -0.08, 0.12, c.dull);
  }
}

function clipAt(outline, north) {
  const inside = ([, z]) => (north ? z <= seam + 1e-7 : z >= seam - 1e-7);
  const station = (a, b) => [mix(a[0], b[0], (seam - a[1]) / (b[1] - a[1])), seam];
  const p = pairs(outline).flatMap(([a, b]) =>
    inside(a) ? (inside(b) ? [a] : [a, station(a, b)]) : inside(b) ? [station(a, b)] : [],
  );
  return p.filter((q, i) => i === 0 || Math.hypot(...q.map((v, k) => v - p[i - 1][k])) > 0.0001);
}
const endsNear = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < 0.007;
function buildingWing(o, lod, north) {
  const outline = clipAt(ring, north);
  const height = north ? chapelTop : wingTop;
  const sign = areaSign(outline);
  for (const [[a, b], i] of pairs(outline).map((x, i) => [x, i])) {
    if (endsNear(a, b)) continue;
    const estimatedFront = endsNear(a, ring[10]) && endsNear(b, ring[11]);
    if (estimatedFront) continue;
    const w = edge(a, b, sign);
    const join =
      Math.abs(a[1] - seam) < 0.001 &&
      Math.abs(b[1] - seam) < 0.001 &&
      Math.max(a[0], b[0]) <= ring[9][0] + 0.01;
    if (join && !north) continue;
    const grade = join ? wingTop - 0.05 : base;
    const portales = !north && endsNear(a, ring[8]) && endsNear(b, ring[9]);
    const width = w.length;
    if (portales) {
      arcade(o, w, lod);
    } else {
      plane(o, 'rubble', w, 0, width, grade, height, 0, c.mortar);
      rubble(o, w, width, grade, height, lod, 23 * i + (north ? 6 : 31), 0);
    }
    if (lod > 0) {
      const lipHi = height - (north ? 0.021 : 0.022);
      for (let j = 0; j < Math.ceil(width / 3.2); j++) {
        const left = (width * j) / Math.ceil(width / 3.2);
        const right = (width * (j + 1)) / Math.ceil(width / 3.2);
        pv(
          o,
          'stone',
          w,
          left,
          right,
          lipHi - 0.054,
          lipHi,
          -0.118,
          0.021,
          darken(c.rubble, 0.91 + 0.09 * H(i, j, 7)),
        );
      }
      plane(
        o,
        'stone',
        { normal: w.normal.map((v) => -v), p: w.p },
        0,
        width,
        height - 0.107,
        height - 0.055,
        -0.119,
        c.trim,
      );
    }
  }
  cap(o, 'roof', outline, height - 0.106, c.roof);
}

function tintedBelfryBrick(o, w, boundary, holes, c0, lod) {
  if (lod < 2) return;
  const cols = lod === 3 ? 10 : 7;
  const rows = lod === 3 ? 16 : 11;
  const centered = w.length * 0.5;
  for (let row = 0; row < rows; row++)
    for (let col = 0; col < cols; col++) {
      const left = centered - 1.17 + ((col + 0.5 * (row % 2)) / cols) * 2.34;
      const right = left + 2.34 / cols - 0.019;
      const base = 8.11 + (row / rows) * 2.12;
      const top = base + 2.12 / rows - 0.013;
      const q = rect(left + 0.009, right, base + 0.008, top);
      if (!q.every(([x, y]) => contains(boundary, x, y) && !holes.some((h) => contains(h, x, y))))
        continue;
      const factor = H(col, row, 89);
      const color = blend(
        c0,
        factor < 0.42 ? c.brickShade : c.brickLight,
        Math.abs(factor - 0.49) * 1.75,
      );
      polygon(o, 'brick', w, q, 0.036 + 0.012 * factor, color);
    }
}

function scrolls(o, w, lod) {
  if (lod < 2) return;
  const n = lod === 3 ? 16 : 11;
  const rr = 0.171;
  for (const x of [0.177, w.length - 0.177]) {
    const y = 6.264;
    for (let k = 0; k < n; k++) {
      const a = (2 * Math.PI * k) / n,
        b = (2 * Math.PI * (k + 1)) / n;
      const p = (r, t, d) => w.p(x + r * Math.cos(t), y + r * Math.sin(t), d);
      face(
        o,
        'stone',
        [p(rr, a, 0.046), p(rr, b, 0.046), p(rr * 0.85, b, 0.112), p(rr * 0.85, a, 0.112)],
        w.normal,
        c.dull,
      );
      face(
        o,
        'stone',
        [w.p(x, y, 0.124), p(rr * 0.85, a, 0.112), p(rr * 0.85, b, 0.112)],
        w.normal,
        c.trim,
      );
      face(
        o,
        'stone',
        [p(rr, a, -0.19), p(rr, b, -0.19), p(rr, b, 0.046), p(rr, a, 0.046)],
        [0, Math.sin(a), Math.cos(a)],
        c.cold,
      );
    }
  }
}

function arcade(o, w, lod) {
  const width = w.length,
    archDims = Array.from({ length: 6 }, (_, i) => [2.61 + i * 3.545, 1.19, 0.64]);
  const outline = rect(0, width, base, wingTop);
  const arches = archDims.map(([u, r, h]) => ringOfArch(u, r, 0.018, 1.76, h, [5, 8, 13, 19][lod]));
  const expanded = archDims.map(([u, r, h]) => ringOfArch(u, r + 0.19, -0.06, 1.76, h + 0.2, 16));
  polygon(o, 'rubble', w, outline, 0, c.mortar, arches);
  rubble(
    o,
    w,
    width,
    base,
    wingTop,
    lod,
    41,
    0,
    (x, y) => !expanded.some((a) => contains(a, x, y)),
  );
  for (const [i, arch] of arches.entries()) {
    const [u, r, rise] = archDims[i];
    cutReveal(o, 'rubble', w, arch, 0, -2.01, c.dull);
    const top = arch.slice(2);
    if (lod > 0) {
      for (const [a, b] of pairs(top).slice(0, -1)) {
        const inner = ([x, y], z) => w.p(x, y - 0.012, z);
        face(
          o,
          'brick',
          [inner(a, -0.649), inner(b, -0.649), inner(b, -1.76), inner(a, -1.76)],
          [0, -1, 0],
          c.brick,
        );
      }
      archBricks(o, w, u, r, 1.76, rise, 0.172, 0.023, lod);
    }
    polygon(o, 'rubble', w, arch, -2.01, darken(c.rubble, 0.66));
    const d0 = u - 0.325,
      d1 = u + 0.325;
    plane(
      o,
      'wood',
      w,
      d0,
      d1,
      0.09,
      1.52,
      -1.995,
      blend(c.timberShade, c.wood, 0.28 * H(i, 7, 39)),
    );
    if (lod > 1) {
      plane(o, 'wood', w, d0 + 0.028, d1 - 0.028, 0.14, 1.44, -1.984, c.wood);
      pv(o, 'metal', w, d1 - 0.105, d1 - 0.075, 0.81, 0.879, -1.98, -1.942, c.iron);
    }
    face(
      o,
      'stone',
      [
        w.p(u - r, 0.022, 0),
        w.p(u + r, 0.022, 0),
        w.p(u + r, 0.022, -2.01),
        w.p(u - r, 0.022, -2.01),
      ],
      [0, 1, 0],
      c.pale,
    );
  }
}

const baseGable = 5.67;
const lowTop = 8.13;
function chapelGable(o, lod) {
  const w = facade,
    cx = w.length * 0.5;
  const lower = [
    [0.022, baseGable],
    [w.length - 0.022, baseGable],
    [w.length - 0.022, 6.27],
    [cx + 2.89, 6.28],
    [cx + 2.74, 6.08],
    [cx + 2.57, 5.97],
    [cx + 2.24, 6.33],
    [cx + 2.14, 6.94],
    [cx + 1.98, 7.01],
    [cx + 1.96, lowTop],
    [cx - 1.96, lowTop],
    [cx - 1.98, 7.01],
    [cx - 2.14, 6.94],
    [cx - 2.24, 6.33],
    [cx - 2.57, 5.97],
    [cx - 2.74, 6.08],
    [cx - 2.89, 6.28],
    [0.022, 6.27],
  ];
  const high = [
    [cx - 1.175, lowTop],
    [cx + 1.175, lowTop],
    [cx + 1.175, 9.902],
    [cx + 1.075, 10.043],
    [cx + 0.7, 10.051],
    [cx + 0.52, 9.983],
    [cx + 0.33, 10.082],
    [cx + 0.15, 10.19],
    [cx - 0.18, 10.19],
    [cx - 0.37, 10.075],
    [cx - 0.55, 9.975],
    [cx - 0.75, 10.038],
    [cx - 1.17, 10.04],
  ];
  const bowls = [
    [cx - 0.883, 0.435, 5.91, 7.005, 0.524],
    [cx + 0.883, 0.435, 5.91, 7.005, 0.524],
    [cx, 0.517, 8.194, 9.311, 0.499],
  ];
  const opens = bowls.map(([x, r, l, y, h]) => ringOfArch(x, r, l, y, h, [6, 10, 16, 23][lod]));
  const depth = -0.67;
  const sidePieces = [
    [lower, opens.slice(0, 2), 'rubble', c.cold],
    [high, opens.slice(2), 'brick', c.brick],
  ];
  for (const [bound, apertures, slot, col] of sidePieces) {
    polygon(o, slot, w, bound, 0.025, col, apertures);
    const back = { normal: w.normal.map((v) => -v), p: w.p };
    polygon(o, slot, back, bound, depth, col, apertures);
    cutReveal(o, slot, w, bound, 0.025, depth, col);
    for (const p of apertures) cutReveal(o, 'brick', w, p, 0.029, depth, c.brick);
  }
  tintedBelfryBrick(o, w, high, opens.slice(2), c.brick, lod);
  scrolls(o, w, lod);
  for (const [i, [x, r, l, y, h]] of bowls.entries()) {
    archBricks(o, w, x, r, y, h, i === 2 ? 0.1 : 0.126, 0.045, lod, i === 2 ? 'brick' : 'stone');
    if (lod > 0)
      for (const side of [-1, 1]) {
        const z = x + side * r;
        plane(o, 'brick', w, z - 0.027, z + 0.027, l, y, 0.043, c.brick);
      }
    bell(o, w, x, y + h * 0.54, i === 2 ? 0.46 : 0.395, lod);
  }
  for (const [a, b, lo, hi] of [
    [cx - 2.04, cx + 2.04, 8.075, 8.145],
    [cx - 1.18, cx + 1.18, 8.147, 8.207],
  ]) {
    pv(o, 'stone', w, a, b, lo, hi, depth - 0.04, 0.089, c.dull);
  }
  for (const side of [-1, 1]) {
    const a = cx + side * 1.665;
    const outline = [
      [a - 0.163, 8.133],
      [a + 0.163, 8.133],
      [a + 0.163, 8.645],
      [a + 0.082, 8.809],
      [a + 0.034, 8.9],
      [a - 0.059, 8.881],
      [a - 0.154, 8.706],
    ];
    polygon(o, 'stone', w, outline, 0.037, c.trim);
    polygon(o, 'stone', { normal: w.normal.map((v) => -v), p: w.p }, outline, -0.448, c.trim);
    cutReveal(o, 'stone', w, outline, 0.037, -0.448, c.dull);
  }
  cross(o, w, cx, lod);
}

function bell(o, w, x, top, high, lod) {
  const n = [5, 10, 15, 20][lod];
  const silhouette = [
    [-0.058, 0.054],
    [0, 0.095],
    [0.098, 0.166],
    [0.26, 0.205],
    [0.36, 0.284],
    [0.401, 0.305],
  ];
  const peak = (lod === 0 ? silhouette.filter((_, i) => [0, 2, 4, 5].includes(i)) : silhouette).map(
    ([y, rad]) => [top + 0.043 - y * (high / 0.461), rad * (high / 0.461)],
  );
  const turn = (y, r, j) =>
    w.p(x + r * Math.cos((j * 2 * Math.PI) / n), y, -0.27 + r * Math.sin((j * 2 * Math.PI) / n));
  for (let i = 1; i < peak.length; i++) {
    const [a, ra] = peak[i - 1],
      [b, rb] = peak[i];
    for (let j = 0; j < n; j++)
      face(
        o,
        'metal',
        [turn(a, ra, j), turn(a, ra, j + 1), turn(b, rb, j + 1), turn(b, rb, j)],
        turn(0, 1, j).map((t, k) => t - w.p(x, 0, -0.27)[k]),
        darken(c.bronze, 0.78 + 0.17 * H(i, j, 23)),
      );
  }
  if (lod > 0) {
    const lo = peak.at(-1)[0];
    tube(o, 'metal', w.p(x, lo + 0.03, -0.27), w.p(x, lo - 0.111, -0.27), 0.049, c.iron, 7);
    tube(
      o,
      'metal',
      w.p(x - 0.32, top + 0.097, -0.27),
      w.p(x + 0.32, top + 0.097, -0.27),
      0.042,
      c.iron,
      7,
    );
  }
}
function cross(o, w, x, lod) {
  const h = 10.197,
    t = 0.027 + 0.009 * (lod === 0);
  tube(o, 'metal', w.p(x, h, -0.29), w.p(x, h + 0.78, -0.29), t, c.iron, 6);
  tube(o, 'metal', w.p(x - 0.27, h + 0.545, -0.29), w.p(x + 0.27, h + 0.545, -0.29), t, c.iron, 6);
  if (lod > 1) {
    for (const side of [-1, 1]) {
      tube(
        o,
        'metal',
        w.p(x + side * 0.168, h + 0.445, -0.29),
        w.p(x + side * 0.245, h + 0.635, -0.29),
        0.021,
        c.iron,
        6,
      );
    }
  }
}

function build(dest, lod) {
  const out = oriented(dest);
  buildingWing(out, lod, false);
  buildingWing(out, lod, true);
  entrance(out, lod);
  chapelGable(out, lod);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
