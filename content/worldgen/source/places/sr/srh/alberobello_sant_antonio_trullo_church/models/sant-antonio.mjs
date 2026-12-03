import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wash: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.96 },
  stone: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.94 },
  plinth: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.89 },
  glass: { slot: 'window', localRef: 'palette:#e7e7e3', roughness: 0.54 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.75 },
};
const C = {
  wash: rgb('e8e5dc'),
  rubble: rgb('d6d2c4'),
  stone: rgb('e3dacc'),
  rim: rgb('d2c6b2'),
  roof: rgb('85837d'),
  shade: rgb('b3aa97'),
  mortar: rgb('bab4a7'),
  dark: rgb('565454'),
  brass: rgb('8d7753'),
  bell: rgb('454b44'),
  timber: rgb('634c42'),
  frame: rgb('47372e'),
  glass: rgb('414d53'),
  black: rgb('2f2e2f'),
};
const {
  plan,
  axes: { u, v },
  cornerElevations,
} = site;
const pt = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const localFloor = Math.min(...cornerElevations) - 0.11;
const xA = plan[9][0],
  xB = plan[8][0],
  front = plan[8][1];
const frontFace = wallFace(plan[9], plan[8]);
const cm = 0.08;
const porchCenter = cm - xA;
const sideR = 0.488;
const sideHalf = 2.86;
const sideBase = 4.14;
const core = outwardRing([plan[9], plan[8], plan[2], plan[1], plan[0]]);
const tint = (c, k, a = 0.047) =>
  c.map((v) => v * (1 + a * ((Math.imul(k + 1, 0x2d69a343) >>> 16) / 32768 - 1)));
function span(out, F, k, a, b, lo, hi, d, c) {
  if (b - a < 0.002 || hi - lo < 0.002) return;
  quad4(out, k, F.P(a, lo, d), F.P(b, lo, d), F.P(b, hi, d), F.P(a, hi, d), c);
}
function flatCap(out, ring, y, k, c) {
  const t = earcut(ring.flat());
  const p = (i) => [ring[i][0], y, ring[i][1]];
  for (let i = 0; i < t.length; i += 3) {
    const [a, b, d] = t.slice(i, i + 3).map(p);
    const positive = (b[0] - a[0]) * (d[2] - a[2]) > (b[2] - a[2]) * (d[0] - a[0]);
    if (positive) tri(out, k, a, d, b, c);
    else tri(out, k, a, b, d, c);
  }
}
function masonryHood(out, F, m, roofBoot, half, head, k, stage) {
  const p = (x, y, d) => F.P(m + x, y, d);
  const L = p(-half, roofBoot, 0.028),
    R = p(half, roofBoot, 0.028),
    H = p(0, head, 0.035);
  const lb = p(-half, roofBoot, -0.42),
    rb = p(half, roofBoot, -0.42),
    hb = p(0, head, -0.42);
  tri(out, 'wash', L, R, H, C.wash);
  tri(out, 'wash', rb, lb, hb, C.wash);
  quad4(out, 'roof', L, H, hb, lb, C.roof);
  quad4(out, 'roof', H, R, rb, hb, C.roof);
  if (stage >= 1) beam(out, k, L, H, 0.12, 0.14, C.rim);
  if (stage >= 1) beam(out, k, H, R, 0.12, 0.14, C.rim);
}
function archedPane(out, F, m, r, low, spring, roofY, stage) {
  const outline = roundArch(r, [5, 8, 12, 18][stage]);
  const d = -0.38;
  const p = ([x, y], q) => F.P(m + x, spring + y, q);
  span(out, F, 'wash', m - r, m + r, localFloor, low, 0, C.wash);
  for (let i = 1; i < outline.length; i++) {
    const a = outline[i - 1],
      b = outline[i];
    quad4(out, 'wash', p(a, 0), p(b, 0), F.P(m + b[0], roofY, 0), F.P(m + a[0], roofY, 0), C.wash);
    quad4(out, 'stone', p(b, 0.004), p(a, 0.004), p(a, d), p(b, d), tint(C.rim, i * 31, 0.087));
    if (stage >= 1) {
      const x = 1 + 0.165 / r;
      const surround = (q) => [q[0] * x, q[1] * x];
      quad4(
        out,
        'stone',
        p(a, 0.033),
        p(b, 0.033),
        p(surround(b), 0.034),
        p(surround(a), 0.034),
        C.stone,
      );
    }
  }
  quad4(
    out,
    'stone',
    F.P(m - r, low, 0.011),
    F.P(m - r, low, d),
    p(outline[0], d),
    p(outline[0], 0.011),
    C.rim,
  );
  quad4(
    out,
    'stone',
    F.P(m + r, low, d),
    F.P(m + r, low, 0.011),
    p(outline.at(-1), 0.011),
    p(outline.at(-1), d),
    C.rim,
  );
  fbox(out, 'plinth', F, m - r - 0.09, m + r + 0.09, low - 0.092, low, d, 0.068, C.rim);
  fan(
    out,
    'glass',
    [
      F.P(m - r, low, d + 0.007),
      F.P(m + r, low, d + 0.007),
      ...outline.map((a) => p(a, d + 0.007)).toReversed(),
    ],
    C.glass,
  );
  if (stage >= 2)
    span(out, F, 'timber', m - 0.027, m + 0.027, low + 0.03, spring + 0.28, d + 0.028, C.frame);
}
function scallop(out, F, x, b, r, h, d) {
  const contour = roundArch(r, 8).map(([u, v]) => F.P(x + u, b + h + v, d));
  fan(out, 'wash', [F.P(x - r, b, d), F.P(x + r, b, d), ...contour.toReversed()], C.shade);
}
function rose(out, F, x, y, r, stage) {
  const sides = [12, 18, 25, 38][stage];
  const p = (a, s, d) => F.P(x + s * Math.cos(a), y + s * Math.sin(a), d);
  const ring = Array.from({ length: sides }, (_, i) =>
    p((i * 2 * Math.PI) / sides, r - 0.105, 0.057),
  );
  fan(out, 'glass', ring, C.glass);
  for (let j = 0; j < sides; j++) {
    const a = (j * 2 * Math.PI) / sides,
      b = ((j + 1) * 2 * Math.PI) / sides;
    quad4(
      out,
      'stone',
      p(a, r - 0.107, 0.062),
      p(a, r + 0.1, 0.101),
      p(b, r + 0.1, 0.101),
      p(b, r - 0.107, 0.062),
      tint(C.rim, j * 173, 0.13),
    );
  }
}
function vault(out, F, stage) {
  const m = porchCenter,
    r = 2.64,
    spring = 3.22,
    bt = 0.119,
    wall = 6.12;
  const n = [7, 12, 19, 27][stage],
    d = -1.79;
  const innerWidth = 1.14,
    innerSpring = 2.94;
  const course = roundArch(r, n),
    inner = roundArch(innerWidth, n);
  const a = ([x, y], z) => F.P(m + x, spring + y, z);
  const b = ([x, y], z) => F.P(m + x, innerSpring + y, z);
  for (let i = 1; i < n + 1; i++) {
    const A = course[i - 1],
      B = course[i],
      Ab = inner[i - 1],
      Bb = inner[i];
    quad4(out, 'wash', a(A, 0), a(B, 0), F.P(m + B[0], wall, 0), F.P(m + A[0], wall, 0), C.wash);
    quad4(out, 'wash', a(B, 0.004), a(A, 0.004), b(Ab, d), b(Bb, d), tint(C.stone, i * 175, 0.035));
  }
  for (const s of [-1, 1]) {
    const x = m + s * r,
      xi = m + s * innerWidth,
      innerArc = F.P(xi, innerSpring, d),
      outerArc = F.P(x, spring, 0.004);
    const P = F.P(x, bt, 0.004),
      Q = F.P(xi, bt, d);
    if (s === -1) quad4(out, 'wash', P, Q, innerArc, outerArc, C.stone);
    else quad4(out, 'wash', Q, P, outerArc, innerArc, C.stone);
  }
  span(out, F, 'wash', m - r, m + r, localFloor, bt, 0.001, C.wash);
  quad4(
    out,
    'plinth',
    F.P(m - r, bt, 0),
    F.P(m + r, bt, 0),
    F.P(m + innerWidth, bt, d),
    F.P(m - innerWidth, bt, d),
    C.mortar,
  );
  fan(
    out,
    'timber',
    [
      F.P(m - innerWidth, bt, d),
      F.P(m + innerWidth, bt, d),
      ...inner.map((x) => b(x, d)).toReversed(),
    ],
    C.timber,
  );
  const fanPane = roundArch(innerWidth - 0.124, n).map(([x, y]) =>
    F.P(m + x, innerSpring + y, d + 0.021),
  );
  fan(out, 'glass', fanPane.toReversed(), C.glass);
  if (stage >= 1) {
    for (const s of [-1, 1]) {
      span(
        out,
        F,
        'timber',
        m + s * 0.046 - 0.022,
        m + s * 0.046 + 0.022,
        bt + 0.035,
        innerSpring - 0.027,
        d + 0.038,
        C.frame,
      );
    }
  }
  if (stage >= 2)
    for (let i = 1; i < 14; i++) {
      const y = bt + (i * (innerSpring - bt)) / 14;
      span(
        out,
        F,
        'timber',
        m - innerWidth + 0.046,
        m + innerWidth - 0.046,
        y,
        y + 0.007,
        d + 0.024,
        tint(C.frame, i, 0.12),
      );
    }
}
function frontElevation(out, stage) {
  const F = frontFace,
    m = porchCenter,
    a = m - sideHalf,
    b = m + sideHalf,
    L = F.length;
  const p1 = m - 4.86,
    p2 = m + 4.87,
    l = p1 - sideR,
    r = p1 + sideR,
    l2 = p2 - sideR,
    r2 = p2 + sideR;
  span(out, F, 'wash', a, m - 2.64, localFloor, 6.12, 0, C.wash);
  span(out, F, 'wash', m + 2.64, b, localFloor, 6.12, 0, C.wash);
  vault(out, F, stage);
  masonryHood(out, F, m, 6.12, sideHalf, 9.32, 'stone', stage);
  rose(out, F, m, 7.34, 0.57, stage);
  span(out, F, 'wash', 0, l, localFloor, sideBase, 0, C.wash);
  span(out, F, 'wash', r, a, localFloor, sideBase, 0, C.wash);
  span(out, F, 'wash', b, l2, localFloor, sideBase, 0, C.wash);
  span(out, F, 'wash', r2, L, localFloor, sideBase, 0, C.wash);
  for (const x of [p1, p2]) {
    archedPane(out, F, x, sideR, 1.36, 2.68, sideBase, stage);
    masonryHood(out, F, x, sideBase, 1.49, 5.52, 'stone', stage);
  }
  if (stage >= 1) {
    const count = stage >= 2 ? 4 : 3;
    for (const s of [-1, 1]) {
      for (let j = 0; j < count; j++) {
        const k = j / count,
          offset = 0.35 + 2.08 * k;
        const peak = 9.32 - (offset / sideHalf) * 3.2;
        scallop(out, F, m + s * offset, peak - 0.82, 0.237, 0.45, 0.037);
      }
      const x = s === -1 ? p1 : p2;
      for (let j = 0; j < 3; j++) {
        const q = (j - 1) * 0.73;
        scallop(out, F, x + q, 5.52 - (Math.abs(q) / 1.49) * 1.38 - 0.84, 0.216, 0.42, 0.037);
      }
    }
    span(out, F, 'plinth', 0.018, m - 2.67, localFloor, 0.16, 0.014, C.rubble);
    span(out, F, 'plinth', m + 2.67, L - 0.019, localFloor, 0.16, 0.014, C.rubble);
  }
}
function steps(out, stage) {
  const n = [7, 11, 17, 21][stage],
    centerZ = front - 0.006;
  const rows = [
    [-0.67, 3.2, 0.99],
    [-0.24, 3.2, 0.99],
    [-0.058, 3.035, 0.735],
    [0.118, 2.92, 0.457],
  ];
  const p = ([y, r, rz], a) => [cm + r * Math.cos(a), y, centerZ + rz * Math.sin(a)];
  for (let j = 0; j < rows.length - 1; j++) {
    const a = rows[j],
      b = rows[j + 1],
      c = [a[0], b[1], b[2]];
    for (let i = 1; i <= n; i++) {
      const t0 = (Math.PI * (i - 1)) / n,
        t1 = (Math.PI * i) / n;
      quad4(out, 'plinth', p(c, t1), p(c, t0), p(b, t0), p(b, t1), C.mortar);
      if (j > 0) quad4(out, 'stone', p(a, t1), p(a, t0), p(c, t0), p(c, t1), C.rim);
    }
  }
  const [y, r, rz] = rows.at(-1);
  const lip = Array.from({ length: n + 1 }, (_, i) => p([y, r, rz], (Math.PI * i) / n));
  fan(out, 'stone', lip.toReversed(), C.rim);
}
function lowWalls(out, stage) {
  for (const [i, a] of core.entries()) {
    const b = core[(i + 1) % core.length];
    if (a === plan[9] && b === plan[8]) continue;
    const F = wallFace(a, b);
    const peak = i === 0 ? 5.63 : 5.22;
    span(out, F, 'wash', 0, F.length, localFloor, peak, 0, tint(C.wash, i * 17));
    if (stage >= 1)
      span(out, F, 'stone', 0.015, F.length - 0.013, peak - 0.165, peak, 0.043, C.stone);
  }
  flatCap(out, core, 5.21, 'roof', C.roof);
}
function steppedRoof(out, x, z, r, rz, b, t, stage, mode, k) {
  const n = [2, 8, 22, 36][stage] + (mode === 'main' ? [1, 3, 7, 11][stage] : 0);
  const sides = [6, 14, 26, 42][stage] + (mode === 'main' ? [2, 4, 8, 12][stage] : 0);
  const layers = [];
  const fin = mode === 'main' ? 0.56 : 0.107;
  for (let j = 0; j <= n; j++) {
    const q = j / n;
    const taper = 0.85 * Math.pow(1 - q, 1.12) + 0.15 * Math.pow(1 - q, 0.52);
    const over = stage >= 2 && j > 0 && j < n ? (j % 2 === 0 ? -0.014 : 0.017) : 0;
    layers.push([b + (t - b) * q, fin + (r - fin) * taper + over, fin + (rz - fin) * taper + over]);
  }
  lathe(out, 'roof', [x, z], layers, sides, k);
}
function drum(out, stage) {
  const cx = 0.05,
    cz = -0.95,
    r = 4.51,
    ry = 4.38;
  const u0 = 5.183,
    u1 = 11.05,
    n = stage === 0 ? 8 : stage === 1 ? 12 : 16;
  const ring = Array.from({ length: n }, (_, i) => {
    const a = (-Math.PI * 2 * (i + 0.5)) / n;
    return [cx + r * Math.cos(a), cz + ry * Math.sin(a)];
  });
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % n],
      F = wallFace(a, b);
    span(out, F, 'wash', 0, F.length, u0, u1, 0, tint(C.wash, 63 * i));
    if (stage >= 1)
      span(out, F, 'stone', 0.016, F.length - 0.011, u1 - 0.144, u1 + 0.035, 0.022, C.stone);
  }
  flatCap(out, ring, 11.032, 'roof', C.roof);
  for (const s of [1, -1]) {
    const F =
      s === 1
        ? wallFace([-1.49, cz + ry], [1.59, cz + ry])
        : wallFace([1.59, cz - ry], [-1.49, cz - ry]);
    const m = F.length * 0.5;
    masonryHood(out, F, m, 10.87, 1.32, 12.38, 'stone', stage);
    const ring = roundArch(0.452, stage === 0 ? 6 : 16);
    fan(
      out,
      'glass',
      [
        F.P(m - 0.452, 8.38, 0.095),
        F.P(m + 0.452, 8.38, 0.095),
        ...ring.map(([x, y]) => F.P(m + x, 10.03 + y, 0.095)).toReversed(),
      ],
      C.glass,
    );
    if (stage >= 1) fbox(out, 'stone', F, m - 0.557, m + 0.557, 8.27, 8.42, 0.008, 0.15, C.rim);
  }
  steppedRoof(out, cx, cz, r + 0.085, ry + 0.08, 11.012, 18.94, stage, 'main', C.roof);
  const base = [18.88, 0.62, 0.62],
    cap = [20.04, 0.52, 0.52];
  const con = stage >= 2 ? 10 : 8;
  lathe(out, 'wash', [cx, cz], [base, [19.06, 0.61, 0.61], cap], con, C.wash);
  const d = (a, i) => [cx + Math.cos(a) * 0.635, i, cz + Math.sin(a) * 0.635];
  for (let i = 0; i < con; i += 2) {
    const a = (Math.PI * 2 * i) / con,
      b = (Math.PI * 2 * (i + 1)) / con;
    quad4(out, 'glass', d(b, 19.121), d(a, 19.121), d(a, 19.774), d(b, 19.774), C.glass);
  }
  lathe(
    out,
    'roof',
    [cx, cz],
    [
      [20.025, 0.63, 0.63],
      [20.58, 0.196, 0.196],
      [20.731, 0.026, 0.026],
    ],
    con,
    C.roof,
  );
  lathe(
    out,
    'bronze',
    [cx, cz],
    [
      [20.645, 0.057, 0.057],
      [20.755, 0.113, 0.108],
      [20.89, 0.035, 0.035],
    ],
    8,
    C.brass,
  );
  beam(out, 'bronze', [cx, 20.84, cz], [cx, 21.488, cz], 0.033, 0.032, C.dark);
  beam(out, 'bronze', [cx - 0.22, 21.28, cz], [cx + 0.22, 21.28, cz], 0.034, 0.032, C.dark);
}
function shoulder(out, stage, x, z) {
  const r = 1.87,
    rz = 1.67;
  const x0 = x - r,
    x1 = x + r,
    z0 = z - rz,
    z1 = z + rz,
    h = 5.06;
  const ring = outwardRing([
    [x0, z0],
    [x0, z1],
    [x1, z1],
    [x1, z0],
  ]);
  for (const [i, a] of ring.entries()) {
    const F = wallFace(a, ring[(i + 1) % ring.length]);
    if (a[1] === z1 && ring[(i + 1) % ring.length][1] === z1) {
      const m = F.length * 0.5;
      archedPane(out, F, m, 0.285, 4.7, 5.73, 6.14, stage);
      span(out, F, 'wash', 0, m - 0.285, 4.13, 6.14, 0, C.wash);
      span(out, F, 'wash', m + 0.285, F.length, 4.13, 6.14, 0, C.wash);
      masonryHood(out, F, m, 6.14, 1, 7.31, 'stone', stage);
    } else span(out, F, 'wash', 0, F.length, 4.35, h, 0, C.wash);
  }
  flatCap(out, ring, h, 'roof', C.roof);
  steppedRoof(out, x, z, r, rz, h, 9.79, stage, 'side', C.roof);
  lathe(
    out,
    'bronze',
    [x, z],
    [
      [9.73, 0.1, 0.1],
      [9.84, 0.151, 0.151],
      [10.03, 0.056, 0.056],
      [10.19, 0.019, 0.019],
    ],
    stage >= 2 ? 9 : 6,
    C.brass,
  );
}
function bellPanel(out, F, stage) {
  const m = F.length * 0.51,
    r = 0.79,
    low = 10.93,
    spring = 12.61,
    n = [5, 7, 13, 18][stage],
    top = 14.15,
    be = -0.41;
  span(out, F, 'wash', 0, F.length, localFloor, low, 0, C.wash);
  span(out, F, 'wash', 0, m - r, low, top, 0, C.wash);
  span(out, F, 'wash', m + r, F.length, low, top, 0, C.wash);
  const arc = roundArch(r, n),
    p = ([x, y], q) => F.P(m + x, spring + y, q);
  for (let j = 1; j < arc.length; j++) {
    const a = arc[j - 1],
      b = arc[j];
    quad4(out, 'wash', p(a, 0), p(b, 0), F.P(m + b[0], top, 0), F.P(m + a[0], top, 0), C.wash);
    quad4(out, 'stone', p(b, 0.001), p(a, 0.001), p(a, be), p(b, be), C.rim);
  }
  quad4(out, 'stone', F.P(m - r, low, 0), F.P(m - r, low, be), p(arc[0], be), p(arc[0], 0), C.rim);
  quad4(
    out,
    'stone',
    F.P(m + r, low, be),
    F.P(m + r, low, 0),
    p(arc.at(-1), 0),
    p(arc.at(-1), be),
    C.rim,
  );
  fbox(out, 'stone', F, m - r - 0.14, m + r + 0.12, low - 0.11, low, be, 0.095, C.rim);
  const [x, _, z] = F.P(m, low, -0.51);
  lathe(
    out,
    'bronze',
    [x, z],
    [
      [11.18, 0.533, 0.51],
      [11.292, 0.56, 0.527],
      [11.48, 0.435, 0.42],
      [12.18, 0.279, 0.264],
      [12.344, 0.207, 0.201],
      [12.492, 0.082, 0.078],
    ],
    stage >= 2 ? 24 : stage === 1 ? 12 : 6,
    C.bell,
    { capBottom: true },
  );
  abox(out, 'bronze', [x - 0.095, 11.05, z - 0.095], [x + 0.095, 11.255, z + 0.095], C.dark);
  const l = F.P(m - r, 12.522, -0.55),
    r0 = F.P(m + r, 12.522, -0.55);
  beam(out, 'timber', l, r0, 0.169, 0.186, C.timber);
  if (stage >= 1) span(out, F, 'stone', 0.014, F.length - 0.014, 10.64, 10.76, 0.051, C.rim);
}
function belfry(out, stage) {
  const ring = outwardRing([plan[2], plan[3], plan[4], plan[5], plan[6], plan[7], [6.13, 4.52]]);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length],
      F = wallFace(a, b);
    if ((a === plan[7] && b === plan[6]) || (a === plan[6] && b === plan[7])) {
      bellPanel(out, F, stage);
      masonryHood(
        out,
        F,
        F.length * 0.5,
        14.15,
        Math.min(F.length * 0.5, 1.48),
        15.35,
        'stone',
        stage,
      );
    } else span(out, F, 'wash', 0, F.length, localFloor, 14.15, 0, tint(C.wash, i * 49));
    if (stage >= 1)
      span(out, F, 'plinth', 0.013, F.length - 0.013, localFloor, 0.14, 0.016, C.rubble);
  }
  flatCap(out, ring, 14.135, 'roof', C.roof);
  steppedRoof(out, 7.97, 3.37, 1.57, 1.1, 14.128, 17.72, stage, 'bell', C.roof);
  lathe(
    out,
    'bronze',
    [7.97, 3.37],
    [
      [17.65, 0.105, 0.105],
      [17.81, 0.195, 0.18],
      [17.98, 0.169, 0.16],
      [18.09, 0.081, 0.078],
      [18.19, 0.142, 0.13],
      [18.34, 0.072, 0.071],
      [18.51, 0.029, 0.028],
    ],
    stage >= 2 ? 15 : 8,
    C.brass,
  );
}
function model(builder, stage) {
  const emit = (m) => (s, r, p, n, uv, c) => builder[m](s, r, p.map(pt), pt(n), uv, c);
  const out = {
    addTriangle: emit('addTriangle'),
    addQuad: emit('addQuad'),
    addConvexPolygon: emit('addConvexPolygon'),
  };
  lowWalls(out, stage);
  frontElevation(out, stage);
  if (stage >= 1) steps(out, stage);
  drum(out, stage);
  shoulder(out, stage, -4.62, 3.97);
  shoulder(out, stage, 4.66, 3.86);
  belfry(out, stage);
}
export const buildSkyline = (out) => model(out, 0);
export const buildDistrict = (out) => model(out, 1);
export const buildStreet = (out) => model(out, 2);
export const buildCloseup = (out) => model(out, 3);
export const buildMaster = buildCloseup;
