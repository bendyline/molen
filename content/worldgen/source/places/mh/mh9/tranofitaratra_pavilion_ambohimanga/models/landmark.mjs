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
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.87 },
  plaster: { slot: 'trim', graph: 'plaster_lime', roughness: 0.92 },
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  red: { slot: 'trim', graph: 'brick', roughness: 0.92 },
  glass: {
    slot: 'window',
    localRef: 'tranofitaratra-etched-glass',
    roughness: 0.27,
    alphaMode: 'BLEND',
    doubleSided: true,
    baseColorFactor: [1, 1, 1, 0.58],
  },
};
const grey = [0.473, 0.516, 0.485],
  pale = [0.783, 0.791, 0.71],
  gold = [0.742, 0.575, 0.325],
  ox = [0.534, 0.157, 0.096],
  red = [0.471, 0.088, 0.056];
const emerald = [0.095, 0.306, 0.189],
  mint = [0.238, 0.501, 0.347],
  stone = [0.422, 0.376, 0.291],
  dark = [0.049, 0.076, 0.062];
const {
  frame: { offset, across, into },
  width,
  depth,
  floor,
} = site;
const lowX = 1.23,
  hiX = width - 1.13,
  lowZ = 1.5,
  hiZ = depth - 0.81,
  deck = 3.02,
  upperEave = 5.55;
const rd = (i) => ((43 * i + 83 * (i % 13) + 31) % 149) / 148;
const lerp = (a, b, t) => a + (b - a) * t;
const blend = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
const tint = (c, s) => c.map((x) => x * s);
const span = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const xz = (u, v) => offset.map((x, i) => x + u * across[i] + v * into[i]);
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
const allEdges = (p) => p.map((a, i) => [a, p[(i + 1) % p.length]]);
const box = (o, s, f, a, b, y, h, d0, d1, c, bottom = false) =>
  fbox(o, s, f, a, b, floor + y, floor + h, d0, d1, c, { bottom });

function plane(out, slot, f, outer, holes, d, c) {
  const all = [outer, ...holes].flat(),
    ids = [];
  let p = outer.length;
  for (const h of holes) {
    ids.push(p);
    p += h.length;
  }
  const ix = earcut(all.flat(), ids);
  for (let i = 0; i < ix.length; i += 3)
    tri(out, slot, ...ix.slice(i, i + 3).map((j) => Q(f, all[j], d)), c);
}
function up(out, s, pts, c, down = false) {
  const [p, q, r] = pts;
  const positive = (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]) >= 0;
  const shape = positive !== down ? pts : pts.toReversed();
  if (pts.length === 3) tri(out, s, ...shape, c);
  else quad4(out, s, ...shape, c);
}
function line(out, s, f, a, b, d, w, c) {
  const k = span(a, b),
    x = ((a[1] - b[1]) * w) / (2 * k),
    y = ((b[0] - a[0]) * w) / (2 * k);
  quad4(
    out,
    s,
    Q(f, [a[0] + x, a[1] + y], d),
    Q(f, [a[0] - x, a[1] - y], d),
    Q(f, [b[0] - x, b[1] - y], d),
    Q(f, [b[0] + x, b[1] + y], d),
    c,
  );
}

function railBeam(out, f, a, b, d, w, h, c) {
  const k = span(a, b),
    x = ((a[1] - b[1]) * w) / (2 * k),
    y = ((b[0] - a[0]) * w) / (2 * k);
  const profile = [
    [a[0] + x, a[1] + y],
    [a[0] - x, a[1] - y],
    [b[0] - x, b[1] - y],
    [b[0] + x, b[1] + y],
  ];
  const lower = profile.map((p) => Q(f, p, d - h / 2)),
    upper = profile.map((p) => Q(f, p, d + h / 2));
  quad4(out, 'wood', ...lower.toReversed(), c);
  quad4(out, 'wood', ...upper, c);
  for (let i = 0; i < profile.length; i++) {
    const j = (i + 1) % profile.length;
    quad4(out, 'wood', upper[i], lower[i], lower[j], upper[j], c);
  }
}

function cylinder(out, s, u, v, r, y, h, n, c, top = r) {
  const ring = (at, radius) =>
    Array.from({ length: n }, (_, i) =>
      P(
        u + radius * Math.cos((i * 2 * Math.PI) / n),
        v + radius * Math.sin((i * 2 * Math.PI) / n),
        at,
      ),
    );
  const lower = ring(y, r),
    higher = ring(h, top);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    quad4(out, s, lower[i], lower[j], higher[j], higher[i], tint(c, 0.87 + 0.15 * rd(i)));
    if (n > 5) up(out, s, [P(u, v, h), higher[i], higher[j]], c);
  }
}
function post(out, u, v, stage) {
  const y = 0.015;
  const foot = F([u - 0.19, v], [u + 0.19, v]);
  box(out, 'stone', foot, 0, 0.38, -1.91, 0.081, -0.19, 0.19, tint(stone, 0.91));
  const n = stage >= 2 ? 10 : stage ? 6 : 4;
  cylinder(out, 'plaster', u, v, 0.105, y, deck - 0.178, n, gold, 0.084);
  if (!stage) return;
  cylinder(out, 'red', u, v, 0.132, y + 0.018, y + 0.112, n, red, 0.132);
  cylinder(out, 'red', u, v, 0.118, deck - 0.287, deck - 0.163, n, red, 0.134);
  for (const [a, b] of [
    [1.393, 1.449],
    [1.49, 1.532],
    [deck - 0.145, deck - 0.087],
  ])
    cylinder(out, 'red', u, v, 0.107, a, b, n, tint(red, 1.08));
}

function woodClad(out, f, w, open, stage) {
  const door = open === 'door',
    vent = open === 'vent',
    window = open === 'window';
  const p = w * 0.5,
    sw = door ? 0.56 : 0.46,
    low = door ? 0.238 : vent ? 1.85 : 1.33,
    high = door ? 1.83 : vent ? 2.61 : 2.24;
  const wall = rect(0, w, 0.13, deck - 0.084),
    windowPanel = rect(p - sw, p + sw, low, high);
  const openings = open ? [windowPanel] : [];
  plane(out, 'wood', f, wall, stage >= 2 ? openings : [], 0, grey);
  if (stage)
    for (let j = 1; j < Math.ceil(w * 4); j++) {
      const u = (j * w) / Math.ceil(w * 4),
        cuts =
          open && Math.abs(u - p) < sw + 0.047
            ? [0.16, low, high, deck - 0.14]
            : [0.16, deck - 0.14];
      for (let q = 0; q < cuts.length; q += 2)
        line(
          out,
          'wood',
          f,
          [u, cuts[q]],
          [u, cuts[q + 1]],
          0.005,
          0.024,
          tint(grey, 0.72 + 0.21 * rd(j)),
        );
    }
  if (!open) return;
  const back = stage >= 2 ? -0.12 : 0.012;
  plane(out, 'wood', f, windowPanel, [], back, dark);
  if (stage >= 2)
    for (const [a, b] of allEdges(windowPanel))
      quad4(out, 'wood', Q(f, a, 0), Q(f, b, 0), Q(f, b, back), Q(f, a, back), tint(grey, 0.79));
  if (door) {
    for (const sign of [-1, 1]) {
      const a = p + sign * (sw + 0.195),
        c = stage ? 0.162 : 0.133;
      box(out, 'wood', f, a - c, a + c, low + 0.011, high + 0.047, 0, 0.121, emerald);
      if (stage >= 2)
        for (let j = 0; j < 12; j++) {
          const h = lerp(low + 0.191, high - 0.065, j / 12);
          line(
            out,
            'wood',
            f,
            [a - c + 0.02, h],
            [a + c - 0.02, h],
            0.129,
            0.024,
            tint(mint, 0.75 + 0.18 * rd(j)),
          );
        }
    }
    box(
      out,
      'wood',
      f,
      p - sw - 0.067,
      p + sw + 0.067,
      high - 0.041,
      high + 0.041,
      0.007,
      0.109,
      emerald,
    );
    if (stage) {
      const louvers = rect(p - 0.251, p + 0.251, 1.99, 2.614);
      plane(out, 'wood', f, louvers, [], 0.011, tint(grey, 0.77));
      for (let i = 0; i < (stage >= 2 ? 12 : 5); i++) {
        const y = 2.02 + (0.52 * i) / (stage >= 2 ? 12 : 5);
        line(out, 'wood', f, [p - 0.229, y], [p + 0.229, y], 0.018, 0.025, tint(grey, 0.91));
      }
    }
    for (let i = 0; i < 3; i++)
      box(
        out,
        'stone',
        f,
        p - 0.82 + 0.076 * i,
        p + 0.82 - 0.076 * i,
        -0.39,
        0.08 + 0.077 * i,
        -0.054,
        0.447 - 0.111 * i,
        tint(stone, 1.05 + 0.05 * i),
      );
  } else if (stage)
    for (const [a, b] of allEdges(windowPanel))
      line(out, 'wood', f, a, b, 0.042, 0.062, window ? emerald : grey);
}

function spiral(out, f, x, y, s, d, c, flip) {
  const p = [
    [0, 0],
    [0.17, 0.11],
    [0.235, 0.28],
    [0.18, 0.46],
    [0, 0.53],
    [-0.11, 0.42],
    [-0.085, 0.31],
    [0.051, 0.29],
  ];
  const at = ([u, v]) => [x + u * s * flip, y + v * s];
  for (let i = 1; i < p.length; i++) line(out, 'wood', f, at(p[i - 1]), at(p[i]), d, 0.014, c);
}
function balustrade(out, f, a, b, stage, y = deck) {
  for (const h of [y + 0.114, y + 0.87])
    box(out, 'wood', f, a, b, h - 0.033, h + 0.033, -0.062, 0.038, pale);
  const n = Math.ceil((b - a) / (stage >= 2 ? 0.184 : stage ? 0.268 : 0.5));
  for (let j = 0; j < n; j++) {
    const x = lerp(a, b, (j + 0.5) / n);
    if (!stage) {
      line(out, 'wood', f, [x, y + 0.114], [x, y + 0.87], 0.012, 0.045, pale);
      continue;
    }
    const h = y + 0.114,
      shape = [
        [x - 0.028, h],
        [x + 0.027, h],
        [x + 0.047, h + 0.14],
        [x + 0.022, h + 0.31],
        [x + 0.03, h + 0.49],
        [x + 0.015, h + 0.735],
        [x - 0.015, h + 0.735],
        [x - 0.032, h + 0.51],
        [x - 0.023, h + 0.3],
        [x - 0.045, h + 0.15],
      ];
    plane(out, 'wood', f, shape, [], 0.034, j % 3 === 0 ? mint : pale);
    if (stage >= 2)
      for (const sign of [-1, 1]) {
        spiral(out, f, x, h + 0.16, 0.19, 0.044, j % 3 === 0 ? pale : mint, sign);
        if (stage >= 3) spiral(out, f, x, h + 0.4, 0.17, 0.047, j % 3 === 0 ? pale : mint, sign);
      }
  }
}
function arch(x0, x1, base, cap, rise, detail) {
  const n = detail >= 2 ? 14 : detail ? 8 : 5;
  return [
    [x0, base],
    [x1, base],
    ...Array.from({ length: n + 1 }, (_, i) => {
      const t = (Math.PI * i) / n;
      return [lerp(x0, x1, (Math.cos(t) + 1) / 2), cap + rise * Math.sin(t)];
    }),
  ];
}

function etch(out, f, a, b, y, h, d, detail, k) {
  const dx = (b - a) * 0.06,
    dy = (h - y) * 0.047;
  const outside = rect(a + dx, b - dx, y + dy, h - dy);
  for (const [p, q] of allEdges(outside)) line(out, 'wood', f, p, q, d, 0.013, pale);
  if (detail >= 3) {
    const cols = 12;
    for (let i = 0; i < cols; i++) {
      const lo = lerp(a + dx, b - dx, (i + 0.1) / cols),
        hi = lerp(a + dx, b - dx, (i + 0.8) / cols);
      for (const sign of [-1, 1]) {
        const cy = sign > 0 ? h - 1.27 * dy : y + 1.27 * dy;
        const motif = [
          [lo, cy],
          [lo, cy - sign * 0.027],
          [hi, cy - sign * 0.027],
          [hi, cy - sign * 0.053],
          [lo + 0.008, cy - sign * 0.053],
        ];
        for (let z = 1; z < motif.length; z++)
          line(out, 'wood', f, motif[z - 1], motif[z], d + 0.005, 0.009, pale);
      }
    }
  }
  const mx = (a + b) / 2,
    my = (y + h) * 0.5,
    w = b - a,
    r = h - y;
  for (let i = 0; i < (detail >= 3 ? 8 : 4); i++) {
    const t = (i * 2 * Math.PI) / (detail >= 3 ? 8 : 4);
    const point = (u, v) => [
      mx + w * (u * Math.cos(t) - v * Math.sin(t)) * 0.32,
      my + r * (u * Math.sin(t) + v * Math.cos(t)) * 0.27,
    ];
    const end = point(0.54, 0);
    line(out, 'wood', f, [mx, my], end, d + 0.007, 0.011, tint(pale, 0.88 + 0.12 * rd(k + i)));
    plane(
      out,
      'wood',
      f,
      [point(0.63, 0), point(0.78, 0.073), point(0.84, 0), point(0.72, -0.051)],
      [],
      d + 0.009,
      tint(pale, 0.91),
    );
  }
}

function glazedWall(out, f, w, stage, hasDoor) {
  const sill = deck + 0.446,
    head = 4.786,
    tall = 0.44,
    n = w > 4.2 ? 4 : 3;
  const newWidth = (w - 0.13) / n;
  box(out, 'wood', f, 0, w, deck + 0.012, sill + 0.025, -0.071, 0, tint(grey, 0.92));
  box(out, 'wood', f, 0, w, 5.321, upperEave + 0.017, -0.061, 0, tint(grey, 0.82));
  const arches = [];
  for (let i = 0; i < n; i++) {
    const a = 0.065 + i * newWidth,
      b = 0.065 + (i + 1) * newWidth,
      x = (a + b) / 2;
    const shape = arch(a + 0.047, b - 0.047, sill, head, tall, stage);
    const upper = rect(a + 0.054, b - 0.054, 4.33, 4.498),
      bottom = rect(a + 0.054, b - 0.054, sill + 0.075, 4.25);
    const curved = shape.slice(2);
    const cap = [[a + 0.047, 4.51], [b - 0.047, 4.51], ...curved];
    const archTrim = arch(a + 0.02, b - 0.02, sill - 0.005, head + 0.016, tall + 0.03, stage);
    arches.push(archTrim);
    if (stage) {
      plane(
        out,
        'wood',
        f,
        archTrim,
        [rect(a + 0.073, b - 0.073, sill + 0.074, 4.25), upper, cap],
        0.004,
        emerald,
      );
      plane(out, 'glass', f, bottom, [], -0.015, tint([0.585, 0.671, 0.647], 0.92 + 0.092 * rd(i)));
      plane(out, 'glass', f, upper, [], -0.016, tint([0.596, 0.733, 0.688], 0.869));
      plane(out, 'glass', f, cap, [], -0.014, tint([0.454, 0.604, 0.556], 0.879));
    } else {
      plane(out, 'glass', f, archTrim, [], -0.014, tint([0.45, 0.63, 0.56], 0.99));
    }
    if (stage)
      for (const [p, q] of allEdges(shape)) line(out, 'wood', f, p, q, 0.025, 0.047, emerald);
    if (stage) {
      for (const y of [4.275, 4.507])
        line(out, 'wood', f, [a + 0.04, y], [b - 0.04, y], 0.031, 0.035, emerald);
      if (stage >= 2 && !(hasDoor && i === 1))
        etch(out, f, a + 0.057, b - 0.057, sill + 0.083, 4.233, 0.019, stage, i + 4);
      if (stage >= 2)
        line(
          out,
          'wood',
          f,
          [a + 0.037, sill + 0.019],
          [b - 0.04, sill + 0.019],
          0.033,
          0.039,
          red,
        );
    }
    if (hasDoor && i === 1) {
      box(out, 'wood', f, x - 0.024, x + 0.024, sill, head + 0.156, -0.029, 0.033, emerald);
      if (stage)
        box(out, 'red', f, x - 0.043, x + 0.043, deck + 0.167, deck + 0.236, 0.017, 0.048, red);
    }
  }
  plane(out, 'wood', f, rect(0, w, sill - 0.017, 5.343), arches, 0, tint(grey, 0.84));
}

function stair(out, stage) {
  const face = F([0.22, 0.71], [0.22, depth - 0.12]);
  const run = depth - 0.97,
    n = stage >= 2 ? 15 : stage ? 10 : 7;
  const end = deck - 0.022;
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.05) * run) / n,
      b = ((i + 1) * run) / n;
    const top = 0.085 + ((end - 0.085) * (i + 1)) / n;
    box(out, 'wood', face, a, b, top - 0.098, top, 0, 0.88, tint(grey, 0.78 + 0.17 * rd(i)), true);
  }
  for (const d of [0.841, 0.014]) {
    const a = [0, 0.041],
      b = [run, end - 0.054];
    railBeam(out, face, a, b, d, 0.129, 0.067, tint(grey, 0.71));
    railBeam(out, face, [0, 0.879], [run, end + 0.84], d, 0.052, 0.058, pale);
    for (let i = 0; i < Math.max(4, n); i++) {
      const frac = i / n,
        x = frac * run,
        y = lerp(0.085, end, frac);
      if (stage >= 1)
        railBeam(out, face, [x, y], [x, y + 0.81], d, 0.035, 0.045, i % 4 === 0 ? mint : pale);
      else line(out, 'wood', face, [x, y], [x, y + 0.81], d, 0.039, pale);
    }
  }
  box(
    out,
    'wood',
    face,
    run - 0.11,
    run + 0.045,
    deck - 0.14,
    deck + 0.014,
    0.801,
    0.958,
    tint(grey, 0.89),
    true,
  );
}
function roofPatch(out, pts, stage, c, w) {
  up(
    out,
    'roof',
    pts.map((p) => P(...p)),
    c,
  );
  up(
    out,
    'wood',
    pts.map(([u, v, y]) => P(u, v, y - 0.073)),
    tint(grey, 0.77),
    true,
  );
  for (const [p, q] of allEdges(pts))
    quad4(
      out,
      'wood',
      P(p[0], p[1], p[2] - 0.083),
      P(q[0], q[1], q[2] - 0.083),
      P(...q),
      P(...p),
      grey,
    );
  if (stage < 2 || pts.length < 4) return;
  const [a, b, e, d] = pts,
    n = Math.ceil(w * (stage >= 3 ? 6.3 : 4.1));
  for (let i = 0; i < n; i++) {
    const p = (i + 0.11) / n,
      q = (i + 0.32) / n;
    const part = [blend(a, b, p), blend(a, b, q), blend(d, e, q), blend(d, e, p)];
    up(
      out,
      'roof',
      part.map(([u, v, y]) => P(u, v, y + 0.013)),
      tint(c, 0.79 + 0.19 * rd(i + 3)),
    );
  }
}
function roof(out, stage) {
  const h = upperEave + 0.027,
    r = 6.758,
    c = depth / 2;
  const a = [-0.25, -0.23, h],
    b = [width + 0.24, -0.23, h],
    d = [-0.25, depth + 0.22, h],
    e = [width + 0.24, depth + 0.22, h],
    l = [1.54, c, r],
    m = [width - 1.53, c, r];
  roofPatch(out, [a, b, m, l], stage, ox, width);
  roofPatch(out, [e, d, l, m], stage, tint(ox, 0.874), width);
  roofPatch(out, [d, a, l], stage, tint(ox, 0.95), depth);
  roofPatch(out, [b, e, m], stage, tint(ox, 0.915), depth);
  const cap = F([l[0], c], [m[0], c]);
  box(out, 'roof', cap, -0.084, width - 3.0, r - 0.087, r + 0.037, -0.109, 0.11, tint(ox, 0.93));
}
function pavilion(out, stage) {
  const plinth = [
    [lowX, lowZ],
    [hiX, lowZ],
    [hiX, hiZ],
    [lowX, hiZ],
  ];
  for (const [i, [a, b]] of allEdges(plinth).entries()) {
    const f = F(a, b),
      w = span(a, b);
    box(out, 'stone', f, 0, w, -1.63, 0.17, -0.08, 0.039, stone);
    woodClad(out, f, w, ['door', 'window', 'vent', 'window'][i], stage);
  }
  const room = [
    [1.09, 1.2],
    [width - 0.94, 1.2],
    [width - 0.94, depth - 0.79],
    [1.09, depth - 0.79],
  ];
  for (const [i, [a, b]] of allEdges(room).entries())
    glazedWall(out, F(a, b), span(a, b), stage, i === 3);
  const porch = [
    [0.115, 0.095],
    [width - 0.118, 0.095],
    [width - 0.118, depth - 0.115],
    [1.12, depth - 0.115],
    [1.12, 1.38],
    [0.115, 1.38],
  ];
  const ix = earcut(porch.flat());
  for (let i = 0; i < ix.length; i += 3) {
    const points = ix.slice(i, i + 3).map((j) => porch[j]);
    up(
      out,
      'wood',
      points.map((q) => P(...q, deck + 0.016)),
      grey,
    );
    up(
      out,
      'wood',
      points.map((q) => P(...q, deck - 0.165)),
      tint(grey, 0.73),
      true,
    );
  }
  for (const [a, b] of allEdges(porch)) {
    const f = F(a, b),
      w = span(a, b);
    box(out, 'wood', f, 0, w, deck - 0.169, deck + 0.018, -0.01, 0.024, pale);
  }
  const front = F([0.135, 0.087], [width - 0.145, 0.087]),
    side = F([width - 0.137, 0.1], [width - 0.137, depth - 0.126]);
  const rear = F([width - 0.145, depth - 0.127], [1.16, depth - 0.127]),
    wBack = width - 1.305;
  balustrade(out, front, 0.04, width - 0.32, stage);
  balustrade(out, side, 0.046, depth - 0.291, stage);
  balustrade(out, rear, 0.023, wBack - 0.031, stage);
  const cornerPoints = [
    [0.25, 0.18],
    [width - 0.291, 0.18],
    [width - 0.287, depth - 0.238],
    [1.15, depth - 0.24],
  ];
  for (const [u, v] of cornerPoints) {
    post(out, u, v, stage);
    const f = F([u - 0.045, v], [u + 0.045, v]);
    box(out, 'wood', f, -0.015, 0.102, deck, upperEave - 0.029, -0.058, 0.059, grey);
    if (stage) box(out, 'red', f, -0.03, 0.125, 4.43, 4.503, -0.067, 0.07, red);
  }
  stair(out, stage);
  roof(out, stage);
}
export const buildSkyline = outward((out) => pavilion(out, 0), { open: ['glass'], maxTriangles: 1000 });
export const buildDistrict = outward((out) => pavilion(out, 1), { open: ['glass'], maxTriangles: 4000 });
export const buildStreet = outward((out) => pavilion(out, 2), { open: ['glass'] });
export const buildCloseup = outward((out) => pavilion(out, 3), { open: ['glass'] });
export const buildMaster = buildCloseup;
