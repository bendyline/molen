import { createRequire } from 'node:module';
import {
  facade,
  fbox,
  quad4,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');
export const surfaces = {
  wood: { slot: 'wall', graph: 'wood_plain', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.86 },
  lime: { slot: 'trim', graph: 'plaster_lime', roughness: 0.92 },
  carved: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  brick: { slot: 'trim', graph: 'brick', roughness: 0.93 },
};
const grey = [0.457, 0.493, 0.467],
  silver = [0.736, 0.751, 0.699],
  white = [0.809, 0.82, 0.756],
  shade = [0.078, 0.093, 0.083];
const green = [0.138, 0.321, 0.212],
  mint = [0.242, 0.49, 0.364],
  vermilion = [0.477, 0.089, 0.061],
  oxide = [0.541, 0.166, 0.101];
const gold = [0.703, 0.533, 0.305],
  ochre = [0.538, 0.384, 0.218],
  stone = [0.482, 0.411, 0.325];
const {
  frame: { offset, across, into },
  width,
  depth,
  floor,
} = site;
const posts = [0.34, width * 0.335, width * 0.653, width - 0.32];
const lowerEave = 3.055,
  deck = 3.22,
  upperEave = 5.74;
const xmin = 0.23,
  xmax = width - 1.32,
  vBack = depth - 0.17,
  vFront = 1.58,
  wallTop = 5.61;
const rd = (i) => ((43 * i + 83 * (i % 13) + 31) % 149) / 148;
const mix = (a, b, t) => a + (b - a) * t;
const blend = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
const tint = (c, t) => c.map((v) => v * t);
const span = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const xz = (u, v) => offset.map((p, i) => p + u * across[i] + v * into[i]);
const P = (u, v, y) => {
  const [x, z] = xz(u, v);
  return [x, floor + y, z];
};
const F = (a, b) => {
  const p = xz(...a),
    q = xz(...b);
  return facade(
    p,
    q.map((v, i) => v - p[i]),
  );
};
const Q = (f, [u, y], d) => f.P(u, floor + y, d);
const rect = (a, b, y, h) => [
  [a, y],
  [b, y],
  [b, h],
  [a, h],
];
const edges = (ring) => ring.map((a, i) => [a, ring[(i + 1) % ring.length]]);
const b = (out, slot, f, a, c, lo, hi, d0, d1, color) =>
  fbox(out, slot, f, a, c, floor + lo, floor + hi, d0, d1, color);

function up(out, slot, input, color, flip = false) {
  const [a, b, c] = input;
  const north = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) >= 0;
  const ordered = north !== flip ? input : input.toReversed();
  if (input.length === 3) tri(out, slot, ...ordered, color);
  else quad4(out, slot, ...ordered, color);
}

function plane(out, slot, f, outer, holes, d, c) {
  const all = [outer, ...holes].flat(),
    ids = [];
  let j = outer.length;
  for (const hole of holes) {
    ids.push(j);
    j += hole.length;
  }
  const ix = earcut(all.flat(), ids);
  for (let i = 0; i < ix.length; i += 3)
    tri(out, slot, ...ix.slice(i, i + 3).map((k) => Q(f, all[k], d)), c);
}

function strip(out, slot, f, a, b, d, w, c) {
  const l = span(a, b),
    x = ((a[1] - b[1]) * w) / (2 * l),
    y = ((b[0] - a[0]) * w) / (2 * l);
  quad4(
    out,
    slot,
    Q(f, [a[0] + x, a[1] + y], d),
    Q(f, [a[0] - x, a[1] - y], d),
    Q(f, [b[0] - x, b[1] - y], d),
    Q(f, [b[0] + x, b[1] + y], d),
    c,
  );
}

function reveal(out, f, p, d0, d1, c) {
  for (const [a, b] of edges(p))
    quad4(out, 'wood', Q(f, a, d1), Q(f, b, d1), Q(f, b, d0), Q(f, a, d0), c);
}

function glazing(out, f, x, lo, w, h, stage, door) {
  const v = w * 0.5,
    bot = lo,
    top = lo + h;
  const hole = rect(x - v, x + v, bot, top),
    d = stage >= 2 ? -0.104 : 0.012;
  plane(out, 'wood', f, hole, [], d, shade);
  if (stage < 2) {
    if (stage) {
      const box = rect(x - v - 0.051, x + v + 0.052, bot - 0.044, top + 0.047);
      for (const [a, z] of edges(box)) strip(out, 'wood', f, a, z, 0.026, 0.063, green);
      if (!door)
        for (const c of [x - v - 0.119, x + v + 0.119])
          strip(out, 'wood', f, [c, bot], [c, top], 0.029, 0.143, tint(grey, 0.88));
    }
    return;
  }
  if (stage >= 2) reveal(out, f, hole, d, 0, grey);
  for (const off of [-1, 1]) {
    const c = x + off * v;
    b(out, 'wood', f, c - 0.038, c + 0.038, bot - 0.025, top + 0.027, -0.016, 0.073, green);
  }
  for (const y of [bot - 0.055, top - 0.015])
    b(out, 'wood', f, x - v - 0.07, x + v + 0.07, y, y + 0.073, -0.01, 0.089, green);
  const base = door ? lo + 0.15 : lo + 0.07;
  if (!door) b(out, 'wood', f, x - 0.027, x + 0.027, lo + 0.05, top - 0.032, d, d + 0.02, green);
  if (door) {
    for (const side of [-1, 1]) {
      const m = x + side * w * 0.235;
      b(
        out,
        'wood',
        f,
        m - w * 0.193,
        m + w * 0.193,
        base,
        top - 0.069,
        d,
        d + 0.035,
        tint(green, side < 0 ? 0.69 : 0.92),
      );
    }
    return;
  }
  const sw = w * 0.32;
  for (const side of [-1, 1]) {
    const m = x + side * (v + sw * 0.49);
    b(
      out,
      'wood',
      f,
      m - sw * 0.5,
      m + sw * 0.5,
      lo + 0.013,
      top - 0.017,
      -0.032,
      0.086,
      tint(grey, 0.99),
    );
    if (stage >= 2) {
      const rows = stage >= 3 ? 14 : 8;
      for (let i = 1; i <= rows; i++) {
        const y = lo + 0.12 + ((h - 0.21) * i) / (rows + 1);
        strip(
          out,
          'wood',
          f,
          [m - sw * 0.437, y],
          [m + sw * 0.436, y],
          0.094,
          0.022,
          tint(grey, 0.64 + 0.18 * rd(i)),
        );
      }
    }
  }
  b(out, 'wood', f, x - v - 0.08, x + v + 0.08, bot - 0.107, bot - 0.069, 0.015, 0.09, vermilion);
}

function timberWall(out, f, w, lo, hi, open, stage) {
  const windows = open.map((o) => ({ ...o, x: o.p * w }));
  const holes2 = windows.map(({ x, y, w, h }) => rect(x - w * 0.5, x + w * 0.5, y, y + h));
  plane(out, 'wood', f, rect(0, w, lo, hi), stage >= 2 ? holes2 : [], 0, grey);
  for (const { x, y, w, h, door } of windows) glazing(out, f, x, y, w, h, stage, door);
  if (stage >= 2) {
    const count = Math.ceil(w * (stage === 2 ? 3.3 : 5.1));
    for (let j = 1; j < count; j++) {
      const u = (w * j) / count;
      const cuts = windows
        .filter((q) => Math.abs(q.x - u) < q.w * 0.55)
        .map((q) => [q.y - 0.045, q.y + q.h + 0.044]);
      const s = [lo, ...cuts.flat(), hi];
      for (let k = 0; k + 1 < s.length; k += 2) {
        if (s[k + 1] - s[k] > 0.018)
          strip(
            out,
            'wood',
            f,
            [u, s[k]],
            [u, s[k + 1]],
            0.003,
            0.018,
            tint(grey, 0.62 + 0.26 * rd(j + 5)),
          );
      }
    }
  }
}

function cylinder(out, u, v, r, h0, h1, n, slot, c, rAtTop = r) {
  const rings = [h0, h1].map((h, j) =>
    Array.from({ length: n }, (_, i) => {
      const t = (2 * Math.PI * i) / n,
        rad = j === 1 ? rAtTop : r;
      return P(u + rad * Math.cos(t), v + rad * Math.sin(t), h);
    }),
  );
  for (let i = 0; i < n; i++) {
    const next = (i + 1) % n;
    quad4(
      out,
      slot,
      rings[0][i],
      rings[0][next],
      rings[1][next],
      rings[1][i],
      tint(c, 0.92 + 0.09 * rd(i + 2)),
    );
    up(out, slot, [P(u, v, h1), rings[1][i], rings[1][next]], c);
  }
}

function column(out, u, v, stage, front) {
  const plinth = front ? mix(-1.69, -0.025, Math.max(0, Math.min(1, u / width))) : -0.11;
  const steps = stage >= 2 ? 12 : stage ? 8 : 6;
  const f = F([u - 0.207, v], [u + 0.207, v]);
  b(out, 'stone', f, 0, 0.414, plinth - 0.48, 0.051, -0.22, 0.21, tint(stone, 0.94));
  if (!stage) {
    cylinder(out, u, v, 0.13, 0.038, lowerEave, 4, 'lime', gold, 0.12);
    return;
  }
  cylinder(out, u, v, 0.162, 0.008, 0.13, steps, 'brick', vermilion);
  cylinder(out, u, v, 0.129, 0.12, lowerEave - 0.16, steps, 'lime', gold, 0.107);
  cylinder(
    out,
    u,
    v,
    0.139,
    lowerEave - 0.243,
    lowerEave - 0.162,
    steps,
    'brick',
    vermilion,
    0.144,
  );
  cylinder(out, u, v, 0.16, lowerEave - 0.163, lowerEave - 0.082, steps, 'lime', ochre, 0.147);
  for (const [lo, hi] of [
    [1.41, 1.48],
    [1.5, 1.553],
    [lowerEave - 0.077, lowerEave],
  ])
    cylinder(out, u, v, 0.138, lo, hi, steps, 'brick', vermilion);
}

function scroll(out, f, x, y, s, d, c, turn) {
  const p = [
    [0, 0],
    [0.22, 0.21],
    [0.23, 0.46],
    [0.02, 0.57],
    [-0.23, 0.49],
    [-0.28, 0.27],
    [-0.14, 0.18],
    [-0.012, 0.27],
  ];
  const xy = ([u, v]) => [x + turn * u * s, y + v * s];
  for (let i = 1; i < p.length; i++) strip(out, 'wood', f, xy(p[i - 1]), xy(p[i]), d, 0.015, c);
}

function railing(out, f, a, z, stage) {
  const y = deck + 0.14,
    h = deck + 0.97;
  for (const q of [y, h]) {
    b(out, 'wood', f, a, z, q - 0.04, q + 0.045, -0.06, 0.039, white);
    if (stage)
      strip(out, 'wood', f, [a, q - 0.064], [z, q - 0.064], 0.047, 0.025, tint(mint, 0.95));
  }
  const count = Math.max(2, Math.ceil((z - a) / (stage >= 2 ? 0.184 : stage ? 0.258 : 0.54)));
  for (let j = 0; j < count; j++) {
    const x = mix(a, z, (j + 0.5) / count);
    if (!stage) {
      strip(out, 'wood', f, [x, y], [x, h], 0.018, 0.042, white);
    } else {
      const pts = [
        [x - 0.022, y],
        [x + 0.022, y],
        [x + 0.037, y + 0.17],
        [x + 0.014, y + 0.31],
        [x + 0.035, y + 0.5],
        [x + 0.019, h],
        [x - 0.019, h],
        [x - 0.036, y + 0.5],
        [x - 0.015, y + 0.31],
        [x - 0.037, y + 0.17],
      ];
      plane(out, 'wood', f, pts, [], 0.029, j % 3 === 0 ? mint : white);
      if (stage >= 2) {
        for (const m of [-1, 1])
          scroll(out, f, x, y + 0.155, 0.21, 0.042, j % 3 === 0 ? white : mint, m);
        if (stage >= 3)
          for (const m of [-1, 1])
            scroll(out, f, x, y + 0.42, 0.18, 0.047, j % 3 === 0 ? white : mint, m);
      }
    }
  }
}
function arch(out, f, a, z, stage, arc) {
  const left = a + 0.073,
    right = z - 0.073;
  const segments = stage >= 2 ? 19 : stage ? 12 : 7;
  const ring = Array.from({ length: segments + 1 }, (_, i) => {
    const t = (Math.PI * i) / segments;
    return [mix(left, right, (1 - Math.cos(t)) / 2), 4.51 + arc * Math.sin(t)];
  });
  plane(
    out,
    'wood',
    f,
    [[left, upperEave], [right, upperEave], ...ring.toReversed()],
    [],
    0.007,
    silver,
  );
  for (const [i, p] of ring.slice(1).entries()) {
    strip(out, 'wood', f, ring[i], p, 0.032, stage ? 0.061 : 0.046, vermilion);
    if (stage >= 2) {
      strip(
        out,
        'wood',
        f,
        ring[i].map((v, j) => (j === 1 ? v + 0.086 : v)),
        p.map((v, j) => (j === 1 ? v + 0.086 : v)),
        0.036,
        0.028,
        grey,
      );
    }
  }
  if (stage >= 2) {
    const n = Math.ceil((right - left) * 4.5);
    strip(
      out,
      'wood',
      f,
      [left, upperEave - 0.246],
      [right, upperEave - 0.246],
      0.043,
      0.019,
      tint(vermilion, 0.93),
    );
    for (let i = 0; i < n; i++) {
      const q = (i + 0.5) / n,
        x = mix(left, right, q);
      scroll(out, f, x, upperEave - 0.21, 0.233, 0.047, vermilion, i % 2 === 0 ? 1 : -1);
      if (stage >= 3)
        strip(
          out,
          'wood',
          f,
          [x - 0.036, upperEave - 0.242],
          [x + 0.035, upperEave - 0.206],
          0.049,
          0.015,
          vermilion,
        );
    }
  }
}
function gallery(out, f, pts, stage) {
  const lo = pts[0],
    hi = pts.at(-1);
  b(out, 'wood', f, lo, hi, lowerEave - 0.11, deck + 0.058, -0.088, 0.055, silver);
  b(out, 'wood', f, lo, hi, upperEave - 0.045, upperEave + 0.073, -0.076, 0.052, silver);
  for (const z of pts) {
    b(out, 'wood', f, z - 0.07, z + 0.07, deck, upperEave, -0.112, 0.042, silver);
    b(out, 'wood', f, z - 0.114, z + 0.114, 4.48, 4.548, -0.12, 0.063, vermilion);
    if (stage >= 2)
      for (let j = 0; j < 6; j++)
        scroll(out, f, z - 0.012, 3.38 + j * 0.354, 0.164, 0.051, vermilion, j % 2 === 0 ? -1 : 1);
  }
  for (const [i, z] of pts.slice(1).entries()) {
    const a = pts[i];
    arch(out, f, a, z, stage, Math.min(0.73, 0.47 + 0.076 * (z - a)));
    railing(out, f, a + 0.082, z - 0.082, stage);
  }
}

function roofPlane(out, patch, stage, slot, c, seamLength) {
  const points = patch.map((p) => P(...p));
  up(out, slot, points, c);
  up(
    out,
    'wood',
    patch.map(([x, y, z]) => P(x, y, z - 0.063)),
    tint(grey, 0.64),
    true,
  );
  for (const [a, z] of edges(patch)) {
    quad4(
      out,
      'wood',
      P(a[0], a[1], a[2] - 0.061),
      P(z[0], z[1], z[2] - 0.061),
      P(...z),
      P(...a),
      tint(grey, 0.71),
    );
  }
  if (stage < 2 || patch.length < 4) return;
  const [a, b, e, d] = patch;
  const runs = Math.ceil(seamLength * (stage >= 3 ? 6 : 4.15));
  for (let i = 0; i < runs; i++) {
    const s = (i + 0.07) / runs,
      t = (i + 0.27) / runs;
    const corners = [blend(a, b, s), blend(a, b, t), blend(d, e, t), blend(d, e, s)];
    up(
      out,
      slot,
      corners.map(([u, v, y]) => P(u, v, y + 0.016)),
      tint(c, 0.79 + 0.2 * rd(i + 23)),
    );
  }
}

function roof(out, stage) {
  const m = depth * 0.48,
    r = 5.75,
    peak = 7.62;
  const nw = [-0.27, -0.24, r],
    ne = [width + 0.27, -0.24, r],
    se = [width + 0.27, depth + 0.29, r],
    sw = [-0.27, depth + 0.29, r];
  const left = [1.41, m, peak],
    right = [width - 1.45, m, peak];
  roofPlane(out, [nw, ne, right, left], stage, 'roof', oxide, width);
  roofPlane(out, [se, sw, left, right], stage, 'roof', tint(oxide, 0.88), width);
  roofPlane(out, [ne, se, right], stage, 'roof', tint(oxide, 0.97), depth);
  roofPlane(out, [sw, nw, left], stage, 'roof', tint(oxide, 0.91), depth);
  const ridge = F([1.41, m], [width - 1.45, m]);
  b(
    out,
    'roof',
    ridge,
    -0.025,
    width - 2.86 + 0.025,
    peak - 0.09,
    peak + 0.057,
    -0.105,
    0.105,
    tint(oxide, 0.85),
  );
}

function palace(out, stage) {
  const foot = [
    [xmin, vFront],
    [xmax, vFront],
    [xmax, vBack],
    [xmin, vBack],
  ];
  const base = F(foot[0], foot[1]);
  for (const [i, [a, z]] of edges(foot).entries()) {
    const f = F(a, z),
      len = span(a, z);
    b(out, 'stone', f, 0, len, -2.03, 0.23, -0.086, 0.039, stone);
    const upper = [
      { p: 0.25, y: 3.62, w: 0.67, h: 1.34 },
      { p: 0.52, y: 3.34, w: 0.9, h: 1.82, door: i === 0 },
      { p: 0.77, y: 3.62, w: 0.67, h: 1.34 },
    ];
    const lower = [
      { p: 0.22, y: 0.88, w: 0.61, h: 1.17 },
      { p: 0.5, y: 0.31, w: 0.94, h: 2.11, door: i !== 2 },
      { p: 0.78, y: 0.88, w: 0.62, h: 1.17 },
    ];
    timberWall(out, f, len, 0.22, lowerEave, lower, stage);
    timberWall(out, f, len, deck, wallTop, upper, stage);
    // The edge of the upper floor, where no gallery runs in front of it.
    plane(out, 'wood', f, rect(0, len, lowerEave, deck), [], 0, silver);
  }
  const porch = [
    [0.18, 0.125],
    [width - 0.2, 0.125],
    [width - 0.2, depth - 0.19],
    [0.18, depth - 0.19],
  ];
  up(
    out,
    'wood',
    porch.map((p) => P(...p, deck + 0.008)),
    tint(grey, 0.92),
  );
  up(
    out,
    'wood',
    porch.map((p) => P(...p, lowerEave - 0.08)),
    tint(grey, 0.68),
    true,
  );
  const f0 = F([0, 0], [width, 0]);
  gallery(out, f0, posts, stage);
  const right = F([width - 0.16, 0.1], [width - 0.16, vBack]);
  gallery(out, right, [0.2, (vBack - 0.1) * 0.46, vBack - 0.28], stage);
  const short = F([0.19, vFront], [0.19, 0.065]);
  gallery(out, short, [0.1, vFront - 0.095], stage);
  for (const u of posts) column(out, u, 0.17, stage, true);
  for (const v of [3.46, 6.45]) column(out, width - 0.24, v, stage, false);
  for (let i = 0; i < 3; i++)
    b(
      out,
      'stone',
      base,
      (xmax - xmin) * 0.5 - 0.96 + i * 0.09,
      (xmax - xmin) * 0.5 + 0.96 - i * 0.09,
      -0.41,
      0.105 + 0.074 * i,
      0.002,
      0.71 - i * 0.207,
      tint(stone, 1 + i * 0.06),
    );
  roof(out, stage);
}

export const buildSkyline = outward((out) => palace(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => palace(out, 1));
export const buildStreet = outward((out) => palace(out, 2));
export const buildCloseup = outward((out) => palace(out, 3));
export const buildMaster = buildCloseup;
