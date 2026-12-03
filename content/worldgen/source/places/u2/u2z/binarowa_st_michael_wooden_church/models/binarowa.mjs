import {
  facade,
  fbox,
  gableRoof,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './binarowa-fit.json' with { type: 'json' };

export const surfaces = {
  shingles: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.96 },
  siding: { slot: 'wall', graph: 'shingle_cedar', roughness: 0.95 },
  timber: { slot: 'trim', graph: 'wood_vertical', roughness: 0.92 },
  logs: { slot: 'wall', graph: 'wood_log', roughness: 0.97 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.96 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.85 },
};
const { east, south } = site;
const W = (x, z) => east.map((v, i) => v * x + south[i] * z);
const P = (x, y, z) => {
  const [u, v] = W(x, z);
  return [u, y, v];
};
const box = (out, slot, x, X, y, Y, z, Z, c) =>
  fbox(out, slot, facade([0, 0], east), x, X, y, Y, z, Z, c);
const q = (out, slot, a, b, c, d, color) =>
  quad4(out, slot, P(...a), P(...b), P(...c), P(...d), color);
const t = (out, slot, a, b, c, color) => tri(out, slot, P(...a), P(...b), P(...c), color);
const copper = rgb('625148'),
  roof = rgb('6c6157'),
  roofMoss = rgb('766e54'),
  wall = rgb('85684f'),
  board = rgb('a48362');
const shadow = rgb('4f4135'),
  stone = rgb('a6a298'),
  iron = rgb('53584c');
const shade = (c, t) => c.map((v) => v * t),
  from = (a, b, d) => a.map((v, i) => v + (b[i] - v) * d);
const splinter = (u, v) => ((63 + u * 631 + v * 401) % 997) / 997;
const tiers = [
  { courses: 0, detail: 0, profile: 0 },
  { courses: 5, detail: 1, profile: 1 },
  { courses: 12, detail: 2, profile: 2 },
  { courses: 21, detail: 3, profile: 3 },
];

function courses(out, slot, a, b, c, d, color, rows, key) {
  if (!rows) {
    q(out, slot, a, b, c, d, color);
    return;
  }
  for (let j = 0; j < rows; j++) {
    const lo = j / rows,
      hi = (j + 1) / rows;
    const A = from(a, d, lo),
      B = from(b, c, lo),
      C = from(b, c, hi),
      D = from(a, d, hi);
    const span = Math.hypot(...B.map((x, k) => x - A[k]));
    const n = rows > 16 ? Math.ceil(span / 0.36) : rows > 9 ? Math.ceil(span / 0.7) : 1;
    const shift = 0.46 * (j % 2);
    for (let k = 0; k < n; k++) {
      const u = k ? (k + shift) / n : 0,
        U = k + 1 < n ? (k + 1 + shift) / n : 1;
      q(
        out,
        slot,
        from(A, B, u),
        from(A, B, U),
        from(D, C, U),
        from(D, C, u),
        shade(color, 0.94 + 0.12 * splinter(k + j * 17, key)),
      );
    }
  }
}

const rect = (x, z, y, a, b) => [
  [x - a, y, z + b],
  [x + a, y, z + b],
  [x + a, y, z - b],
  [x - a, y, z - b],
];
function wrap(out, slot, low, top, clr, n = 0) {
  for (let i = 0; i < low.length; i++) {
    const j = (i + 1) % low.length;
    courses(out, slot, low[i], low[j], top[j], top[i], clr, n, i + 1);
  }
}

function stoneFooting(out, cfg) {
  const ring = outwardRing(site.native.outline);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length],
      F = wallFace(a, b);
    if (!cfg.detail) {
      quad4(
        out,
        'base',
        [a[0], -0.34, a[1]],
        [b[0], -0.34, b[1]],
        [b[0], 0.89, b[1]],
        [a[0], 0.89, a[1]],
        stone,
      );
      continue;
    }
    const n = cfg.detail ? Math.max(1, Math.ceil(F.length / (cfg.detail === 3 ? 0.81 : 1.63))) : 1;
    for (let j = 0; j < n; j++) {
      const u = (F.length * j) / n,
        U = (F.length * (j + 1)) / n;
      fbox(
        out,
        'base',
        F,
        u,
        U,
        -0.34,
        0.89,
        -0.25,
        0.018,
        shade(stone, 0.89 + 0.18 * splinter(j, i)),
      );
    }
  }
}

function wallWithWindows(out, F, L, R, base, top, windows, cfg) {
  const panel = (a, b, y, Y) => {
    if (b - a > 0.001 && Y - y > 0.001) fbox(out, 'siding', F, a, b, y, Y, -0.17, 0, wall);
  };
  let next = L;
  for (const [u, U, y, Y] of windows) {
    panel(next, u, base, top);
    panel(u, U, base, y);
    panel(u, U, Y, top);
    fbox(out, 'timber', F, u, U, y, Y, -0.2, -0.18, shadow);
    if (cfg.detail) {
      const frame = shade(board, 1.02);
      for (const x of [u, U])
        fbox(out, 'timber', F, x - 0.035, x + 0.035, y - 0.025, Y + 0.025, -0.035, 0.042, frame);
      for (const h of [y, Y, (y + Y) / 2])
        fbox(out, 'timber', F, u, U, h - 0.029, h + 0.029, -0.055, 0.04, frame);
      fbox(out, 'timber', F, (u + U) / 2 - 0.025, (u + U) / 2 + 0.025, y, Y, -0.056, 0.037, frame);
    }
    next = U;
  }
  panel(next, R, base, top);
}

function nave(out, cfg) {
  const southWall = facade(W(0, 6.64), east),
    northWall = facade(
      W(0, -3.16),
      east.map((v) => -v),
    );
  wallWithWindows(
    out,
    southWall,
    -8.48,
    5.73,
    0.87,
    5.12,
    [
      [-6.08, -5.1, 2.4, 4.27],
      [2.3, 3.19, 2.46, 4.22],
    ],
    cfg,
  );
  wallWithWindows(out, northWall, -5.78, 8.41, 0.87, 5.11, [], cfg);
  box(out, 'logs', 5.57, 5.76, 1.0, 5.13, -3.16, 6.65, shadow);
  const a = [-8.8, 4.95, 6.95],
    b = [6.04, 4.95, 6.95],
    c = [5.36, 12.42, 1.48],
    d = [-8.8, 12.42, 1.48];
  const n0 = [-8.8, 4.95, -3.45],
    n1 = [6.04, 4.95, -3.45];
  courses(out, 'shingles', a, b, c, d, roof, cfg.courses, 3);
  courses(out, 'shingles', n1, n0, d, c, roof, cfg.courses, 2);
  t(out, 'shingles', b, n1, c, roof);
  t(out, 'siding', n0, a, d, wall);
  box(out, 'timber', -8.78, 6.04, 4.86, 4.97, 6.89, 6.99, shadow);
  if (cfg.detail) box(out, 'shingles', -8.7, 5.36, 12.41, 12.5, 1.42, 1.54, roof);
}

function chapel(out, cfg) {
  const N = facade(
    W(0, -9.11),
    east.map((v) => -v),
  );
  wallWithWindows(
    out,
    N,
    -4.93,
    5.1,
    0.88,
    4.92,
    [
      [-2.63, -1.42, 2.19, 3.87],
      [1.21, 2.42, 2.25, 3.91],
    ],
    cfg,
  );
  box(out, 'siding', -5.14, -4.98, 0.88, 4.95, -9.15, -3.03, wall);
  box(out, 'siding', 4.86, 5.03, 0.88, 4.95, -9.15, -3.03, wall);
  const a = [-5.36, 4.93, -9.45],
    b = [5.16, 4.93, -9.62],
    c = [0.16, 9.93, -3.06];
  const d = [-5.36, 4.98, -3.03],
    e = [5.16, 4.98, -3.03];
  t(out, 'shingles', b, a, c, roof);
  t(out, 'shingles', a, d, c, roof);
  t(out, 'shingles', e, b, c, roof);
}

function apse(out, cfg) {
  const ring = site.axesOutline.slice(15, 24);
  const base = ring.map(([x, z]) => [x, 0.87, z]);
  const eave = ring.map(([x, z]) => [x, 4.56, z]);
  wrap(out, 'siding', base, eave, wall, cfg.detail ? 4 : 0);
  const ridges = [
    [5.5, 10.45, 1.42],
    [12.57, 10.45, 1.42],
  ];
  const roofRing = [
    [5.5, 4.5, 5.53],
    [13.38, 4.5, 5.22],
    [15.33, 4.5, 2.92],
    [15.26, 4.5, -0.3],
    [13.11, 4.5, -2.61],
    [11.91, 4.5, -2.58],
    [11.87, 4.5, -7.36],
    [5.09, 4.5, -7.21],
  ];
  const end = ridges[1],
    start = ridges[0];
  courses(out, 'shingles', roofRing[0], roofRing[1], end, start, roof, cfg.courses, 8);
  for (let k = 1; k < 6; k++) t(out, 'shingles', roofRing[k], roofRing[k + 1], end, roof);
  courses(out, 'shingles', roofRing[6], roofRing[7], start, end, roof, cfg.courses, 5);
  box(out, 'siding', 5.0, 11.73, 0.88, 4.58, -7.08, -3.02, wall);
}

function doorway(out, cfg, F, width, height) {
  const h = width / 2;
  fbox(out, 'timber', F, -h, h, 0.28, height, -0.23, -0.07, shadow);
  for (const u of [-h, h - 0.1])
    fbox(out, 'timber', F, u, u + 0.1, 0.28, height + 0.11, -0.07, 0.034, board);
  fbox(out, 'timber', F, -h, h, height - 0.01, height + 0.11, -0.07, 0.037, board);
  const steps = cfg.detail ? 3 : 2;
  for (let i = 0; i < steps; i++)
    fbox(
      out,
      'base',
      F,
      -h - 0.13,
      h + 0.14,
      0.03,
      0.32 - (i * 0.26) / steps,
      (i * 0.76) / steps,
      ((i + 1) * 0.76) / steps,
      stone,
    );
}

function westTower(out, cfg) {
  const x = -11.18,
    z = 2.2;
  const foot = rect(x, z, 2.4, 3.49, 4.89),
    shoulder = rect(x, z, 11.25, 2.08, 2.63);
  wrap(out, 'shingles', foot, shoulder, roofMoss, cfg.courses);
  const base = rect(x, z, 1.0, 3.32, 4.84),
    skirt = rect(x, z, 2.38, 3.58, 4.94);
  wrap(out, 'siding', base, skirt, wall, cfg.detail ? 4 : 0);
  wrap(out, 'shingles', skirt, foot, roofMoss);
  const Y = 13.94,
    width = 2.48,
    depth = 2.68;
  const top = rect(x, z, Y, width, depth);
  fbox(
    out,
    'timber',
    facade([0, 0], east),
    x - width,
    x + width,
    11.19,
    11.29,
    z - depth,
    z + depth,
    shadow,
    { bottom: true },
  );
  for (let i = 0; i < 4; i++) {
    const a = top[i],
      b = top[(i + 1) % 4],
      F = wallFace(W(a[0], a[2]), W(b[0], b[2]));
    const panel = (u, U, y, Y) => {
      if (cfg.detail) fbox(out, 'timber', F, u, U, y, Y, -0.19, 0, board);
      else quad4(out, 'timber', F.P(u, y), F.P(U, y), F.P(U, Y), F.P(u, Y), board);
    };
    let last = 0;
    for (const u of [F.length * 0.29, F.length * 0.71]) {
      panel(last, u - 0.15, 11.25, Y);
      panel(u - 0.15, u + 0.15, 11.25, 12.62);
      panel(u - 0.15, u + 0.15, 13.27, Y);
      fbox(out, 'timber', F, u - 0.15, u + 0.15, 12.62, 13.27, -0.179, -0.16, shadow);
      last = u + 0.15;
    }
    panel(last, F.length, 11.25, Y);
    const count = cfg.detail ? (cfg.detail === 1 ? 10 : 18) : 0;
    for (let j = 0; j < count; j++) {
      const u = ((j + 0.5) * F.length) / count;
      tri(
        out,
        'timber',
        F.P(u + 0.067, 11.51, -0.035),
        F.P(u - 0.067, 11.51, -0.035),
        F.P(u, 11.21, -0.025),
        board,
      );
    }
  }
  const rings = [
    [13.88, 2.84, 3.05],
    [14.33, 2.45, 2.64],
    [15.37, 1.76, 1.92],
    [16.33, 1.14, 1.3],
    [17.7, 0.55, 0.66],
    [18.77, 0.08, 0.09],
  ];
  fbox(
    out,
    'timber',
    facade([0, 0], east),
    x - 2.835,
    x + 2.835,
    13.81,
    13.905,
    z - 3.045,
    z + 3.045,
    shadow,
    { bottom: true },
  );
  const visible = cfg.profile ? rings : rings.filter((_, i) => [0, 1, 3, 5].includes(i));
  for (let j = 1; j < visible.length; j++) {
    const [y, a, b] = visible[j - 1],
      [Y, A, B] = visible[j];
    wrap(out, 'shingles', rect(x, z, y, a, b), rect(x, z, Y, A, B), roof, cfg.detail ? 3 : 0);
  }
  lathe(
    out,
    'metal',
    W(x, z),
    [
      [18.75, 0.12, 0.12],
      [18.9, 0.17, 0.17],
      [19.11, 0.079, 0.079],
      [19.79, 0.028, 0.028],
    ],
    8,
    iron,
  );
  box(out, 'metal', x - 0.17, x + 0.17, 19.54, 19.59, z - 0.024, z + 0.024, iron);
  const F = facade(W(-15.91, 2.22), south);
  doorway(out, cfg, F, 1.45, 2.22);
  for (const v of [1.0, 3.41])
    box(out, 'siding', -15.87, -14.29, 0.86, 2.24, v - 0.11, v + 0.09, wall);
  for (const [a, b] of [
    [1.0, 1.505],
    [2.94, 3.41],
  ])
    box(out, 'siding', -15.88, -15.69, 0.86, 2.23, a, b, wall);
  gableRoof(out, 'shingles', W(-15.92, 2.22), W(-14.3, 2.22), 2.37, 2.27, 3.4, roof, {
    overhang: 0.18,
    endSlot: 'timber',
    endColor: board,
  });
}

function southPorchAndSpire(out, cfg) {
  const x = 0.7,
    z = 9.37;
  box(out, 'siding', -0.46, -0.29, 0.89, 2.55, 6.58, 9.38, wall);
  box(out, 'siding', 1.76, 1.93, 0.89, 2.55, 6.58, 9.38, wall);
  box(out, 'siding', -0.29, x - 0.58, 0.89, 2.55, 9.17, 9.39, wall);
  box(out, 'siding', x + 0.58, 1.76, 0.89, 2.55, 9.17, 9.39, wall);
  box(out, 'siding', x - 0.58, x + 0.58, 2.41, 2.55, 9.17, 9.39, wall);
  gableRoof(out, 'shingles', W(x, 9.39), W(x, 6.6), 2.52, 2.56, 4.08, roof, {
    overhang: 0.16,
    endSlot: 'timber',
    endColor: wall,
  });
  doorway(out, cfg, facade(W(x, z + 0.07), east), 1.16, 2.43);
  const turret = [
    [11.8, 0.31, 0.31],
    [13.01, 0.31, 0.31],
    [13.07, 0.41, 0.41],
    [13.21, 0.32, 0.32],
    [13.53, 0.36, 0.36],
    [13.78, 0.26, 0.26],
    [13.84, 0.33, 0.33],
    [14.04, 0.2, 0.2],
    [14.29, 0.049, 0.049],
    [14.73, 0.024, 0.024],
  ];
  lathe(out, 'metal', W(1.8, 1.47), turret, cfg.detail ? 8 : 6, copper);
}

function build(out, cfg) {
  stoneFooting(out, cfg);
  nave(out, cfg);
  chapel(out, cfg);
  apse(out, cfg);
  westTower(out, cfg);
  southPorchAndSpire(out, cfg);
}
export const buildSkyline = (out) => build(out, tiers[0]);
export const buildDistrict = (out) => build(out, tiers[1]);
export const buildStreet = (out) => build(out, tiers[2]);
export const buildCloseup = (out) => build(out, tiers[3]);
export const buildMaster = buildCloseup;
