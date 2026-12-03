import { readFileSync } from 'node:fs';
import {
  areaSign,
  cap,
  edge,
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  lathe,
  outwardRing,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  block: surface('wall', 'stone_limestone_raw', 0.95),
  stone: surface('wall', 'stone_limestone_weathered', 0.96),
  carved: surface('trim', 'stone_sandstone', 0.93),
  concrete: surface('roof', 'concrete_plain', 0.96),
  metal: surface('trim', 'metal_painted', 0.72, 0.29),
  oak: surface('door', 'wood_plain', 0.9),
  shadow: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'alamo-window-depth',
    roughness: 0.88,
  },
};
const {
  axis: [U, V],
  outline,
} = JSON.parse(readFileSync(new URL('../shelter-plan.json', import.meta.url), 'utf8'));
const ring = outline.map(([x, z]) => [x, z]);
const world = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const mapped = (o) => ({
  addTriangle: (s, r, p, n, u, c) => o.addTriangle(s, r, p.map(world), world(n), u, c),
  addQuad: (s, r, p, n, u, c) => o.addQuad(s, r, p.map(world), world(n), u, c),
  addConvexPolygon: (s, r, p, n, u, c) => o.addConvexPolygon(s, r, p.map(world), world(n), u, c),
});

const c = palette({
  limestone: 'c8b6a0',
  rough: 'c4aa94',
  grey: '958b7e',
  light: 'd8c7b3',
  mortar: 'c9beb0',
  ashlar: 'ddcdb9',
  warm: 'b69c81',
  shadow: '53493e',
  oak: '49352a',
  wood: '6c5544',
  concrete: 'a49d8e',
  zinc: '727671',
  pod: 'c2b194',
  iron: '494036',
  recess: '363433',
});
const tint = (a, b, f) => a.map((v, i) => mix(v, b[i], f));
const rect = (l, a, r, b) => [
  [l, a],
  [l, b],
  [r, b],
  [r, a],
];
const xy = (a, b, l, r) => [
  [a, l],
  [b, l],
  [b, r],
  [a, r],
];
const pairs = (p) => p.map((a, i) => [a, p[(i + 1) % p.length]]);
const base = -0.48;
const eave = 7.34;
const winding = areaSign(ring);
const portalWall = edge(ring[20], ring[32], winding);
const center = Math.hypot(ring[26][0] - ring[20][0], ring[26][1] - ring[20][1]);
const panel = (o, s, w, a, b, l, r, d, t) =>
  face(o, s, [w.p(a, l, d), w.p(b, l, d), w.p(b, r, d), w.p(a, r, d)], w.normal, t);
const volume = (o, s, foot, y, b, t) =>
  extrude(withFootprintCaps(o), s, outwardRing(foot), y, b, t, { bottom: true });
function ledger(o, s, w, a, b, l, r, inner, outer, col) {
  const point = (u, d) => {
    const p = w.p(u, 0, d);
    return [p[0], p[2]];
  };
  volume(o, s, [point(a, inner), point(b, inner), point(b, outer), point(a, outer)], l, r, col);
}
function noise(i, j, s) {
  let n = Math.imul(i + 13, 7717) ^ Math.imul(j + 171, 12041) ^ Math.imul(s + 397, 42607);
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
function fill(o, s, w, out, depth, color, holes = []) {
  const points = [out, ...holes].flat();
  let next = out.length;
  const starts = holes.map((p) => {
    const k = next;
    next += p.length;
    return k;
  });
  const triangles = earcut(points.flat(), starts);
  for (let i = 0; i < triangles.length; i += 3)
    face(
      o,
      s,
      triangles.slice(i, i + 3).map((j) => w.p(...points[j], depth)),
      w.normal,
      color,
    );
}
function inset(o, s, w, shape, near, far, col) {
  const center = shape.reduce(
    ([x, y], [a, b]) => [x + a / shape.length, y + b / shape.length],
    [0, 0],
  );
  const dest = w.p(...center);
  for (const [a, b] of pairs(shape)) {
    const m = w.p(mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5));
    face(
      o,
      s,
      [w.p(...a, near), w.p(...b, near), w.p(...b, far), w.p(...a, far)],
      dest.map((v, i) => v - m[i]),
      col,
    );
  }
}
function arch(x, r, base, shoulder, height, n) {
  return [
    [x - r, base],
    [x + r, base],
    ...Array.from({ length: n + 1 }, (_, i) => {
      const a = (i * Math.PI) / n;
      return [x + r * Math.cos(a), shoulder + height * Math.sin(a)];
    }),
  ];
}
function wrapArch(o, w, outer, inner, a, b, col) {
  for (const [i, [l, r]] of pairs(outer).entries()) {
    face(
      o,
      'carved',
      [w.p(...l, a), w.p(...r, a), w.p(...inner[(i + 1) % inner.length], b), w.p(...inner[i], b)],
      w.normal,
      col,
    );
  }
}
function lowerProfile(x, y, n, inner = 0) {
  const D = inner * 0.12;
  return arch(x, 0.432 + D, y - 0.76 - D, y + 0.55, 0.425 + D, n);
}

function rubble(o, w, a, b, lo, hi, lod, seed, skip = () => false) {
  if (lod < 2) return;
  const step = lod === 3 ? 0.365 : 0.78;
  const count = Math.ceil((b - a) / (step * 1.42)),
    rows = Math.ceil((hi - lo) / step);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < count; i++) {
      const offset = (k) => (k === 0 || k === count ? 0 : (noise(k, j, seed + 23) - 0.5) * 0.73);
      const l = mix(a, b, (i + offset(i)) / count),
        r = mix(a, b, (i + 1 + offset(i + 1)) / count);
      const f = noise(i, j, seed);
      const course = (i) => (i === 0 || i === rows ? i : i + (noise(i, 74, seed) - 0.5) * 0.51);
      const low = mix(lo, hi, course(j) / rows),
        top = mix(lo, hi, course(j + 1) / rows);
      if (skip(l, r, low, top)) continue;
      const v = Math.min((r - l) * 0.24, (top - low) * 0.31),
        g = Math.min(0.013 + f * 0.013, (r - l) * 0.14, (top - low) * 0.16);
      const shape = [
        [l + v, low + g + v * 0.21 * f],
        [r - v * 0.83, low + g + v * 0.35 * (1 - f)],
        [r - g, low + v],
        [r - g, top - v * 0.83],
        [r - v, top - g],
        [l + v * 0.59, top - g],
        [l + g, top - v],
        [l + g, low + v * 0.76],
      ];
      const col = tint(
        c.limestone,
        f > 0.42 ? c.light : c.rough,
        0.1 + noise(i, j, seed + 46) * 0.49,
      );
      face(
        o,
        'block',
        shape.map((p) => w.p(...p, 0.013 + f * 0.029)),
        w.normal,
        col,
      );
    }
}

function barredWindow(o, w, [u, y, width, height], lod) {
  const a = u - width / 2,
    b = u + width / 2;
  const cut = xy(a, b, y, y + height);
  inset(o, 'carved', w, cut, 0, -0.25, c.warm);
  fill(o, 'shadow', w, cut, -0.246, c.recess);
  const outer = xy(a - 0.12, b + 0.12, y - 0.1, y + height + 0.13);
  wrapArch(o, w, outer, cut, 0.047, 0.018, c.ashlar);
  if (lod < 1) return;
  for (const x of [-0.305, 0, 0.305])
    panel(
      o,
      'metal',
      w,
      u + x * width - 0.016,
      u + x * width + 0.016,
      y + 0.04,
      y + height - 0.04,
      -0.085,
      c.iron,
    );
  for (const p of [0.24, 0.48, 0.72])
    panel(
      o,
      'metal',
      w,
      a + 0.025,
      b - 0.025,
      y + height * p - 0.017,
      y + height * p + 0.017,
      -0.084,
      c.iron,
    );
}

function archNiche(o, w, x, y, n, lod) {
  const inner = lowerProfile(x, y, n),
    outer = lowerProfile(x, y, n, 1);
  inset(o, 'carved', w, inner, 0, -0.395, c.warm);
  fill(o, 'carved', w, inner, -0.393, c.pod);
  wrapArch(o, w, outer, inner, 0.055, 0.024, c.ashlar);
  if (lod >= 2) {
    const spring = y + 0.55;
    for (let i = 0; i < n; i++) {
      const k = (Math.PI * i) / n,
        u = (Math.PI * (i + 1)) / n;
      const a = [x + 0.44 * Math.cos(k), spring + 0.424 * Math.sin(k)],
        b = [x + 0.44 * Math.cos(u), spring + 0.424 * Math.sin(u)];
      const p = [x + 0.52 * Math.cos(k), spring + 0.49 * Math.sin(k)],
        q = [x + 0.52 * Math.cos(u), spring + 0.49 * Math.sin(u)];
      face(
        o,
        'carved',
        [a, b, q, p].map((r) => w.p(...r, 0.079)),
        w.normal,
        tint(c.ashlar, c.warm, noise(i, 1, 81) * 0.27),
      );
    }
  }
}

function oakDoor(o, w, shape, u, depth, lod) {
  inset(o, 'carved', w, shape, 0, -depth, c.warm);
  fill(o, 'oak', w, shape, -depth + 0.005, c.oak);
  if (lod < 1) return;
  const [x, y] = shape[0];
  const right = shape[1][0];
  for (let i = 0; i < 8; i++) {
    const a = mix(x + 0.04, right - 0.04, i / 8),
      b = mix(x + 0.04, right - 0.04, (i + 0.958) / 8);
    panel(
      o,
      'oak',
      w,
      a,
      b,
      y + 0.04,
      2.58,
      -depth + 0.019,
      tint(c.oak, c.wood, noise(i, 17, 193) * 0.59),
    );
  }
  for (const y of [0.46, 1.08, 1.77, 2.45]) {
    panel(o, 'oak', w, u - 0.95, u + 0.95, y, y + 0.072, -depth + 0.037, c.wood);
  }
  panel(o, 'oak', w, u - 0.033, u + 0.035, 0.11, 3.44, -depth + 0.037, c.wood);
  for (const dx of [-0.13, 0.13])
    panel(o, 'metal', w, u + dx - 0.021, u + dx + 0.024, 1.2, 1.37, -depth + 0.065, c.iron);
}

function solomonic(o, w, u, lod) {
  const [x, , z] = w.p(u, 0, 0.35);
  const n = [0, 10, 21, 36][lod];
  ledger(o, 'carved', w, u - 0.411, u + 0.411, 0.048, 0.91, 0.03, 0.706, c.pod);
  ledger(o, 'carved', w, u - 0.356, u + 0.356, 0.916, 1.065, 0.04, 0.688, c.ashlar);
  if (lod === 0) {
    lathe(
      o,
      'carved',
      [x, z],
      [
        [1.03, 0.269, 0.269],
        [3.83, 0.235, 0.235],
      ],
      7,
      c.ashlar,
      { bottom: false, top: false },
    );
  } else {
    lathe(
      o,
      'carved',
      [x, z],
      [
        [0.99, 0.309, 0.309],
        [1.09, 0.315, 0.315],
        [1.166, 0.259, 0.259],
        [1.247, 0.273, 0.273],
        [1.31, 0.238, 0.238],
      ],
      n,
      c.ashlar,
      { bottom: false, top: false },
    );
    const sections = [0, 10, 22, 39][lod];
    const point = (j, i) => {
      const t = j / sections,
        a = (2 * Math.PI * i) / n;
      const twist = Math.max(0, (t - 0.39) / 0.61) * 5.25;
      const base = mix(0.241, 0.209, t);
      const groove =
        lod === 1
          ? 0
          : (0.011 + 0.017 * (t > 0.39 ? 1 : 0.45)) * (0.42 + 0.58 * Math.sin(9 * a + twist));
      return [
        x + (base - groove) * Math.cos(a),
        mix(1.3, 3.81, t),
        z + (base - groove) * Math.sin(a),
      ];
    };
    for (let j = 0; j < sections; j++)
      for (let i = 0; i < n; i++) {
        const a = point(j, i),
          b = point(j, i + 1),
          p = point(j + 1, i + 1),
          q = point(j + 1, i);
        const outward = [a[0] + b[0] - 2 * x, 0, a[2] + b[2] - 2 * z];
        face(o, 'carved', [a, b, q], outward, c.ashlar);
        face(o, 'carved', [b, p, q], outward, tint(c.ashlar, c.pod, noise(i, j, 319) * 0.084));
      }
    lathe(
      o,
      'carved',
      [x, z],
      [
        [3.8, 0.219, 0.219],
        [3.86, 0.283, 0.283],
        [3.98, 0.275, 0.275],
        [4.111, 0.333, 0.333],
        [4.158, 0.317, 0.317],
      ],
      n,
      c.ashlar,
      { bottom: false, top: false },
    );
  }
  ledger(o, 'carved', w, u - 0.362, u + 0.362, 4.126, 4.331, 0.035, 0.685, c.pod);
  if (lod >= 2) {
    for (const side of [-1, 1]) {
      const center = u + side * 0.21;
      const [x, , z] = w.p(center, 0, 0.638);
      lathe(
        o,
        'carved',
        [x, z],
        [
          [3.83, 0.032, 0.032],
          [3.944, 0.091, 0.091],
          [4.08, 0.078, 0.078],
          [4.13, 0.024, 0.024],
        ],
        7,
        c.ashlar,
        { bottom: false, top: true },
      );
    }
  }
}

function front(o, lod) {
  const w = portalWall,
    u = center,
    n = [5, 10, 16, 26][lod];
  const crest = [
    [-4.78, 7.05],
    [-4.75, 7.78],
    [-3.71, 7.78],
    [-3.7, 8.02],
    [-3.05, 8.02],
    [-3.03, 8.19],
    [-2.44, 8.32],
    [-1.98, 8.51],
    [-1.5, 8.85],
    [-1.16, 9.22],
    [-0.91, 9.54],
    [-0.55, 9.74],
    [0, 9.81],
    [0.53, 9.73],
    [0.91, 9.55],
    [1.17, 9.22],
    [1.51, 8.88],
    [1.98, 8.53],
    [2.4, 8.32],
    [3.01, 8.18],
    [3.03, 8.02],
    [3.72, 8.02],
    [3.72, 7.78],
    [4.76, 7.78],
    [4.78, 7.05],
  ].map(([q, y]) => [u + q, y]);
  const top = [[0, 7.05], ...crest, [w.length, 7.05]];
  const shape = [[0, base], [w.length, base], ...top.slice().reverse()];
  const door = arch(u, 1.142, 0.075, 2.59, 1.01, n);
  const niches = [
    [-2.62, 2.65],
    [2.62, 2.65],
    [-2.58, 5.61],
    [2.58, 5.61],
  ];
  const windows = [
    [u, 4.88, 0.95, 1.62],
    [u - 6.08, 2.15, 0.62, 0.86],
    [u - 6.01, 5.16, 0.64, 1.14],
    [u + 6.13, 2.11, 0.67, 0.77],
    [u + 6.11, 5.16, 0.64, 1.02],
  ];
  const holes = [
    door,
    ...niches.map(([x, y]) => lowerProfile(u + x, y, n)),
    ...windows.map(([x, y, v, h]) => xy(x - v / 2, x + v / 2, y, y + h)),
  ];
  fill(o, 'block', w, shape, 0, c.mortar, holes);
  const back = { ...w, normal: w.normal.map((v) => -v) };
  const parapet = [[0, 6.435], [w.length, 6.435], ...top.slice().reverse()];
  fill(o, 'stone', back, parapet, -0.43, c.limestone);
  if (lod >= 1) {
    for (const [a, b] of pairs(top).slice(0, -1)) {
      if (Math.abs(a[1] - b[1]) < 0.018 && Math.abs(a[0] - b[0]) < 0.018) continue;
      face(
        o,
        'stone',
        [w.p(...a, 0), w.p(...b, 0), w.p(...b, -0.43), w.p(...a, -0.43)],
        up,
        c.light,
      );
    }
  }
  const bounds = holes.map((pts) => [
    Math.min(...pts.map((p) => p[0])) - 0.12,
    Math.max(...pts.map((p) => p[0])) + 0.12,
    Math.min(...pts.map((p) => p[1])) - 0.11,
    Math.max(...pts.map((p) => p[1])) + 0.12,
  ]);
  const spans = pairs(top)
    .slice(0, -1)
    .filter(([p, q]) => q[0] - p[0] > 0.002);
  function hill(x) {
    const [a, b] = spans.find(([p, q]) => x >= p[0] && x <= q[0]) ?? [top[0], top[0]];
    return a[0] === b[0] ? a[1] : mix(a[1], b[1], (x - a[0]) / (b[0] - a[0]));
  }
  rubble(
    o,
    w,
    0,
    w.length,
    base,
    9.81,
    lod,
    61,
    (a, b, l, r) =>
      r > Math.min(hill(a), hill(b)) ||
      bounds.some(([x, u, y, v]) => b > x && a < u && r > y && l < v),
  );
  for (const s of [-1, 1]) {
    for (const [a, b] of [
      [u + s * 1.8, u + s * 2.68],
      [u + s * 2.73, u + s * 3.65],
    ]) {
      const l = Math.min(a, b),
        r = Math.max(a, b);
      // Broad dressed quoins carry the ornamental upper openings.
      if (lod >= 1)
        for (let i = 0; i < 7; i++) {
          const y = mix(4.54, 7.0, i / 7);
          if (y < 6.68 && y >= 4.85 && l <= u + s * 2.58 + 0.54 && r >= u + s * 2.58 - 0.54)
            continue;
          panel(
            o,
            'carved',
            w,
            l,
            r,
            y,
            y + 0.329,
            0.056,
            tint(c.ashlar, c.pod, noise(i, s, 74) * 0.23),
          );
        }
    }
  }
  oakDoor(o, w, door, u, 0.648, lod);
  const inner = arch(u, 1.15, 0.076, 2.586, 1.014, n),
    outer = arch(u, 1.44, 0.065, 2.593, 1.246, n);
  wrapArch(o, w, outer, inner, 0.138, 0.068, c.ashlar);
  if (lod >= 1) {
    wrapArch(o, w, arch(u, 1.57, 0.061, 2.59, 1.36, n), outer, 0.166, 0.14, c.pod);
    for (const s of [-1, 1]) {
      ledger(
        o,
        'carved',
        w,
        u + s * 1.47 - 0.12,
        u + s * 1.47 + 0.12,
        2.63,
        3.79,
        0.015,
        0.18,
        c.ashlar,
      );
      ledger(
        o,
        'carved',
        w,
        u + s * 3.37 - 0.45,
        u + s * 3.37 + 0.45,
        0.04,
        0.24,
        0.005,
        0.56,
        c.ashlar,
      );
    }
  }
  for (const [x, y] of niches) archNiche(o, w, u + x, y, n, lod);
  for (const window of windows) barredWindow(o, w, window, lod);
  for (const x of [-3.34, -1.88, 1.88, 3.34]) solomonic(o, w, u + x, lod);
  for (const [l, h, d] of [
    [4.31, 4.42, 0.415],
    [4.44, 4.56, 0.52],
    [4.56, 4.69, 0.441],
    [4.7, 4.78, 0.355],
  ])
    ledger(o, 'carved', w, u - 3.8, u + 3.8, l, h, 0.016, d, c.ashlar);
  if (lod >= 2) {
    for (const s of [-1, 1])
      for (let i = 0; i < 11; i++) {
        const x = u + s * (0.54 + 0.118 * i),
          y = 3.68 + 0.29 * noise(i, s, 203);
        const r = 0.08 + 0.085 * noise(i, s, 33);
        const design = Array.from({ length: 7 }, (_, k) => {
          const a = (k * 2 * Math.PI) / 7;
          return [x + r * Math.cos(a), y + r * 1.1 * Math.sin(a)];
        });
        fill(
          o,
          'carved',
          w,
          design,
          0.171 + 0.008 * (i % 2),
          tint(c.ashlar, c.warm, 0.32 * noise(i, s, 49)),
        );
      }
  }
}

function outlineWalls(o, lod) {
  for (const [i, [a, b]] of pairs(ring).entries()) {
    if (i === 6 || (i >= 20 && i < 32)) continue;
    const w = edge(a, i === 5 ? ring[7] : b, winding);
    const top = i <= 3 || i >= 33 ? 6.46 : eave;
    if (i === 5 || i === 12 || i === 17 || i === 0 || i === 7) {
      const u = i === 5 ? Math.hypot(b[0] - a[0], b[1] - a[1]) : w.length * 0.49;
      const isDoor = i === 5;
      const width = isDoor ? 0.87 : 0.63,
        y = isDoor ? 0.13 : 4.83,
        h = isDoor ? 2.25 : 1.1;
      const hole = xy(u - width / 2, u + width / 2, y, y + h);
      fill(o, 'stone', w, xy(0, w.length, base, top), 0, c.mortar, [hole]);
      rubble(
        o,
        w,
        0,
        w.length,
        base,
        top,
        lod,
        201 + i,
        (a, b, l, r) =>
          b > u - width / 2 - 0.15 && a < u + width / 2 + 0.15 && r > y - 0.15 && l < y + h + 0.15,
      );
      if (isDoor) {
        inset(o, 'stone', w, hole, 0, -0.24, c.warm);
        fill(o, 'oak', w, hole, -0.238, c.oak);
      } else barredWindow(o, w, [u, y, width, h], lod);
    } else {
      panel(o, 'stone', w, 0, w.length, base, top, 0, c.mortar);
      rubble(o, w, 0, w.length, base, top, lod, 201 + i);
    }
    if (lod >= 1 && top > 6.47) {
      face(
        o,
        'stone',
        [w.p(0, top), w.p(w.length, top), w.p(w.length, top, -0.24), w.p(0, top, -0.24)],
        up,
        c.light,
      );
      panel(
        o,
        'stone',
        { ...w, normal: w.normal.map((x) => -x) },
        0,
        w.length,
        6.46,
        top,
        -0.24,
        c.limestone,
      );
    }
  }
  const ledge = [ring[0], ring[3], [6.45, 3.09], [6.45, -13.7], ring[32], ring[33], ring[34]];
  cap(o, 'metal', ledge, 6.466, c.zinc);
  if (lod >= 2)
    for (const z of [-9.8, -8.4, -7, -5.6, -4.2, -2.8, -1.4, 0, 1.4, 2.8]) {
      const a = [6.44, z],
        b = [10.795, z];
      face(
        o,
        'metal',
        [
          [a[0], 6.477, z - 0.01],
          [b[0], 6.477, z - 0.01],
          [b[0], 6.477, z + 0.015],
          [a[0], 6.477, z + 0.015],
        ],
        up,
        tint(c.zinc, c.grey, 0.32),
      );
    }
}

function barrelRoof(o, lod) {
  cap(o, 'concrete', ring, 6.453, c.concrete);
  const zones = [
    [-13.91, -7.91, 6.38, 0.13],
    [-11, -7.6, 6.38, 1.72],
    [3.24, -6.51, 6.47, 1.72],
    [8.77, -6.79, 6.65, 1.71],
    [12.38, -5.0, 5.01, 1.43],
    [16.5, -4.81, 4.81, 1.2],
  ];
  const slices = [6, 10, 16, 24][lod],
    floor = 7.33;
  const point = ([z, l, r, h], t) => [mix(l, r, t), floor + h * Math.sin(Math.PI * t), z];
  for (let i = 0; i < zones.length - 1; i++) {
    const a = zones[i],
      b = zones[i + 1];
    for (const s of [0, 1]) {
      const x1 = point(a, s),
        x2 = point(b, s);
      face(
        o,
        'stone',
        [[x1[0], 6.47, x1[2]], [x2[0], 6.47, x2[2]], x2, x1],
        [s ? -1 : 1, 0, 0].map((v) => -v),
        c.mortar,
      );
    }
    for (let j = 0; j < slices; j++) {
      const p0 = point(a, j / slices),
        p1 = point(a, (j + 1) / slices),
        p2 = point(b, (j + 1) / slices),
        p3 = point(b, j / slices);
      face(o, 'concrete', [p0, p1, p3], up, tint(c.concrete, c.grey, noise(j, i, 25) * 0.16));
      face(o, 'concrete', [p1, p2, p3], up, tint(c.concrete, c.grey, noise(j, i, 25) * 0.16));
      if (i === 0 || i === zones.length - 2) {
        const [p, q, sign] = i === 0 ? [p0, p1, -1] : [p3, p2, 1];
        face(
          o,
          'concrete',
          [[p[0], 6.48, p[2]], [q[0], 6.48, q[2]], q, p],
          [0, 0, sign],
          c.concrete,
        );
      }
    }
  }
  cap(o, 'concrete', rect(-4.84, 16.499, 4.8, 17.024), 7.341, c.concrete);
  // Flashing line at the cross range and rear roof inside the mapped wall.
  for (const [a, b, side] of [
    [-0.8, 11.9, 1],
    [3.7, 12.7, -1],
  ]) {
    const x = side * 6.42;
    face(
      o,
      'concrete',
      [
        [x, 6.87, a],
        [x, 6.87, b],
        [x + side * 0.82, 6.71, b],
        [x + side * 0.82, 6.71, a],
      ],
      up,
      c.concrete,
    );
  }
}

function make(out, lod) {
  const o = mapped(out);
  outlineWalls(o, lod);
  barrelRoof(o, lod);
  front(o, lod);
}
export const buildSkyline = (o) => make(o, 0);
export const buildDistrict = (o) => make(o, 1);
export const buildStreet = (o) => make(o, 2);
export const buildCloseup = (o) => make(o, 3);
export const buildMaster = buildCloseup;
