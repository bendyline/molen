import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.95 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.87, metallic: 0.05 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.93 },
  door: { slot: 'door', graph: 'wood_plain', roughness: 0.91 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.74 },
};
const C = {
  stone: rgb('bea991'),
  trim: rgb('cab8a2'),
  roof: rgb('91ada7'),
  red: rgb('a66f54'),
  pane: rgb('657372'),
  dark: rgb('514e45'),
  door: rgb('51483d'),
};
const { parts, origin, u, v, grade, foundation } = site;
const P = (x, z) => [origin[0] + u[0] * x + v[0] * z, origin[1] + u[1] * x + v[1] * z];
const frame = ([x, z]) => [u, v].map(([a, b]) => a * (x - origin[0]) + b * (z - origin[1]));
const Y = (y) => grade + y;
const mid = (ring) =>
  ring.reduce(([x, z], [a, b]) => [x + a / ring.length, z + b / ring.length], [0, 0]);
const axisBounds = (ring) =>
  [0, 1].map((i) => {
    const a = ring.map((p) => frame(p)[i]);
    return [Math.min(...a), Math.max(...a)];
  });
function corners(x, z) {
  return [P(x[0], z[0]), P(x[1], z[0]), P(x[1], z[1]), P(x[0], z[1])];
}
const outside = (ring) => outwardRing(ring).map((p, i, a) => wallFace(p, a[(i + 1) % a.length]));
function simplify(ring, step) {
  const run = [];
  for (const p of ring) {
    const q = run.at(-1);
    if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) >= step) run.push(p);
  }
  if (Math.hypot(run[0][0] - run.at(-1)[0], run[0][1] - run.at(-1)[1]) < step) run.pop();
  return run.filter(([x, z], i) => {
    const [a, b] = run[(i + run.length - 1) % run.length],
      [c, d] = run[(i + 1) % run.length];
    const length = Math.hypot(c - a, d - b);
    return length < 0.001 || Math.abs((c - a) * (z - b) - (d - b) * (x - a)) / length > 0.52;
  });
}

function gable(out, [x, z], low, high, transverse, level, kind = 'copper') {
  const a = transverse ? z : x,
    b = transverse ? x : z,
    m = (b[0] + b[1]) * 0.5;
  const p = transverse ? (j) => P(m, j) : (j) => P(j, m);
  gableRoof(
    out,
    kind,
    p(a[0]),
    p(a[1]),
    b[1] - b[0],
    Y(low),
    Y(high),
    kind === 'copper' ? C.roof : C.red,
    { overhang: level === 0 ? 0.1 : 0.2, endSlot: 'stone', endColor: C.stone },
  );
}
function block(mesh, r, low, high, topSlot = 'copper', holes = []) {
  extrude(mesh, 'stone', r, Y(low), Y(high), C.stone, {
    holes,
    topSlot,
    topColor: topSlot === 'copper' ? C.roof : C.red,
  });
}
function arch(out, F, u, y, w, h, level, { shape = 'round', slot = 'glass' } = {}) {
  const color = slot === 'door' ? C.door : C.pane;
  if (level < 3) {
    const r = w * 0.5,
      rise = shape === 'round' ? r : r * 1.45,
      s = y + h - rise;
    const head =
      shape === 'round'
        ? roundArch(r, 4).reverse()
        : [
            [r, 0],
            [r * 0.66, rise * 0.67],
            [0, rise],
            [-r * 0.66, rise * 0.67],
            [-r, 0],
          ];
    fan(
      out,
      slot,
      [
        F.P(u - r, Y(y), 0.035),
        F.P(u + r, Y(y), 0.035),
        ...head.map(([a, b]) => F.P(u + a, Y(s + b), 0.035)),
      ],
      color,
    );
    if (level === 2 && slot === 'glass') {
      band(out, F, u - r - 0.1, u + r + 0.1, y - 0.16, 0.16, 0.17);
      quad4(
        out,
        'trim',
        F.P(u - 0.032, Y(y), 0.051),
        F.P(u + 0.032, Y(y), 0.051),
        F.P(u + 0.032, Y(s + rise * 0.81), 0.051),
        F.P(u - 0.032, Y(s + rise * 0.81), 0.051),
        C.trim,
      );
    }
  } else {
    opening(out, F, u, Y(y), w, h, {
      head: shape,
      d: 0.038,
      glassSlot: slot,
      glass: color,
      frameSlot: 'trim',
      frame: C.trim,
      frameWidth: 0.14,
      frameDepth: 0.11,
      mullions: slot === 'door' ? 0 : w > 2.3 ? 2 : 1,
      sill: slot !== 'door',
    });
  }
}
function band(out, F, u0, u1, y, h, d, slot = 'trim') {
  fbox(out, slot, F, u0, u1, Y(y), Y(y + h), -0.08, d, C.trim);
}

function bellBays(out, F, base, top, level) {
  const n = F.length > 14 ? 5 : 3,
    w = F.length / n,
    r = w * 0.313;
  for (let i = 0; i < n; i++) {
    const a = i * w,
      u = (i + 0.5) * w,
      s = top - r - 0.39,
      P = (du, h, d = 0) => F.P(u + du, Y(h), d);
    for (const [x, z] of [
      [a, u - r],
      [u + r, (i + 1) * w],
    ])
      fbox(out, 'stone', F, x, z, Y(base), Y(top), -0.48, 0, C.stone);
    const arch = roundArch(r, level === 0 ? 4 : level === 1 ? 5 : 8);
    for (const [j, [x, z]] of arch.slice(0, -1).entries()) {
      const [dx, dz] = arch[j + 1],
        y = s + z,
        h = s + dz;
      quad4(out, 'stone', P(x, y), P(dx, h), P(dx, top), P(x, top), C.stone);
      quad4(out, 'trim', P(dx, h), P(x, y), P(x, y, -0.48), P(dx, h, -0.48), C.trim);
    }
  }
}

function westwork(out, mesh, level) {
  const towers = [
    { ring: parts.westPorch, h: 12.68, ridge: 17.1, cross: false },
    { ring: parts.westWing, h: 24.88, ridge: 29.0, cross: true, open: [21.11, 24.88] },
    { ring: parts.westTower, h: 31.08, ridge: 36.0, cross: true, open: [26.1, 31.08] },
  ];
  for (const { ring, h, ridge, cross, open } of towers) {
    block(mesh, ring, 3.3, level === 0 ? h : (open?.[0] ?? h));
    gable(out, axisBounds(ring), h, ridge, cross, level);
    for (const S of outside(ring)) {
      if (open) {
        if (level === 0) {
          for (const k of [0.18, 0.5, 0.82])
            arch(
              out,
              S,
              S.length * k,
              open[0] + 0.34,
              S.length * 0.209,
              open[1] - open[0] - 0.67,
              level,
            );
        } else bellBays(out, S, open[0], open[1], level);
        if (level >= 1) band(out, S, 0, S.length, open[0] - 0.12, 0.24, 0.09);
      } else if (S.normal[0] < -0.87) {
        arch(out, S, S.length * 0.5, 0.35, 2.92, 6.27, level, { slot: 'door' });
      }
      if (level >= 1 && S.length > 5 && open)
        arch(out, S, S.length * 0.48, open[0] - 5.09, 1.6, 3.12, level);
    }
  }
}
function drum(out, mesh, level) {
  const r = parts.lantern,
    p = mid(r),
    c = mid(parts.lanternCap);
  block(mesh, r, 17.61, 25.66);
  for (const F of outside(r)) {
    arch(out, F, F.length * 0.5, 22.33, 1.07, 2.56, level);
    if (level >= 1) band(out, F, 0, F.length, 25.5, 0.25, 0.09);
  }
  const rows =
    level === 0
      ? [
          [25.69, 3.56],
          [26.3, 3.5],
          [28.22, 1.25],
        ]
      : [
          [25.69, 3.56],
          [26.17, 3.55],
          [27.01, 2.72],
          [27.96, 1.97],
          [28.22, 1.25],
        ];
  lathe(
    out,
    'copper',
    p,
    rows.map(([y, r]) => [Y(y), r, r]),
    8,
    C.roof,
    { rotation: Math.atan2(r[0][1] - p[1], r[0][0] - p[0]) },
  );
  lathe(
    out,
    'trim',
    c,
    [
      [Y(28.2), 1.19, 1.19],
      [Y(30.62), 1.08, 1.08],
    ],
    8,
    C.trim,
  );
  lathe(
    out,
    'copper',
    c,
    [
      [Y(30.61), 1.33, 1.33],
      [Y(31.32), 1.27, 1.27],
      [Y(32.59), 0.77, 0.77],
      [Y(34.44), 0.17, 0.17],
    ],
    8,
    C.roof,
  );
  if (level >= 1)
    lathe(
      out,
      'trim',
      c,
      [
        [Y(34.43), 0.21, 0.21],
        [Y(35.04), 0.16, 0.16],
        [Y(35.3), 0.074, 0.074],
      ],
      6,
      C.trim,
    );
}
function sanctuary(out, mesh, level) {
  const heights = { nave: [17.69, 21.03], transept: [16.92, 21.12] };
  for (const [key, h] of Object.entries(heights)) {
    const r = parts[key],
      b = axisBounds(r);
    block(mesh, r, 4.96, h[0]);
    gable(out, b, ...h, key === 'transept', level);
    for (const F of outside(r)) {
      if (F.length < 8) continue;
      const n = Math.round(F.length / (key === 'nave' ? 7 : 5));
      for (let i = 0; i < n; i++)
        arch(out, F, (F.length * (i + 0.5)) / n, h[0] - 5.1, 1.5, 3.23, level);
      if (level >= 1) band(out, F, 0, F.length, h[0] - 0.21, 0.2, 0.13);
    }
  }
  for (const r of parts.aisles) {
    const [x, z] = axisBounds(r);
    for (const [i, d] of [
      [z[0], -5.46],
      [5.46, z[1]],
    ].entries()) {
      const [a, b] = d,
        section = corners(x, d);
      if (level > 0) block(mesh, section, 5.05, 8.3);
      gable(out, [x, d], 8.28, 12.05, true, level);
      const F = i === 0 ? wallFace(P(x[1], a), P(x[0], a)) : wallFace(P(x[0], b), P(x[1], b));
      if (level > 0) arch(out, F, F.length * 0.5, 1.72, 2.62, 7.18, level, { shape: 'pointed' });
      if (level >= 1)
        for (const u of [0.39, F.length - 0.39])
          fbox(out, 'stone', F, u - 0.28, u + 0.28, Y(0.2), Y(7.42), -0.14, 0.49, C.trim);
    }
  }
  const a = parts.apse,
    c = mid(a);
  block(mesh, a, 4.9, 13.48);
  const rows = [
    [13.42, 1],
    [14.6, 0.8],
    [16.84, 0.12],
  ].map(([y, k]) =>
    outwardRing(a).map(([x, z]) => [c[0] + (x - c[0]) * k, Y(y), c[1] + (z - c[1]) * k]),
  );
  for (let j = 1; j < rows.length; j++)
    for (let i = 0; i < a.length; i++) {
      const n = (i + 1) % a.length;
      quad4(out, 'copper', rows[j - 1][i], rows[j - 1][n], rows[j][n], rows[j][i], C.roof);
    }
  fan(out, 'copper', rows.at(-1), C.roof);
  if (level >= 1)
    for (const S of outside(a))
      if (S.length > 2) arch(out, S, S.length * 0.5, 7.1, 1.12, 4.58, level);
}

function cloister(out, mesh, level) {
  const wingRanges = [
    [[-90.28, -9.48], [-29.74, -19.9], true],
    [[-79.79, -69.49], [-20.8, 15.14], false],
    [[-69.67, -30.6], [15.1, 24.57], true],
    [[-30.52, -10.19], [13.94, 22.95], true],
  ];
  for (const [x, z, along] of wingRanges) gable(out, [x, z], 8.01, 12.03, !along, level, 'tile');
  if (level === 0) return;
  for (const [a, b] of site.wingFaces) {
    const S = wallFace(b, a);
    if (S.length < 2.5) continue;
    const N = Math.round(S.length / 4.45);
    for (let i = 0; i < N; i++)
      for (const y of [1.63, 5.17]) arch(out, S, (S.length * (i + 0.5)) / N, y, 1.14, 2.34, level);
  }
  const inner = outwardRing(site.court).reverse();
  for (const [i, a] of inner.entries()) {
    const S = wallFace(a, inner[(i + 1) % inner.length]);
    if (S.length < 4.5 || i >= 18) continue;
    const n = Math.floor(S.length / 2.69);
    for (let j = 0; j < n; j++) arch(out, S, (S.length * (j + 0.5)) / n, 0.91, 1.54, 3.26, level);
  }
}
function draw(out, level) {
  const mesh = withFootprintCaps(out);
  for (const [r] of site.western)
    block(mesh, level === 0 ? simplify(r, 2.72) : r, foundation - grade, 7.9);
  for (const [r, ...holes] of site.eastern) {
    const short = (p) => (level === 0 ? simplify(p, 2.6) : p);
    block(mesh, short(r), foundation - grade, 8.05, 'tile', holes.map(short));
  }
  westwork(out, mesh, level);
  sanctuary(out, mesh, level);
  drum(out, mesh, level);
  cloister(out, mesh, level);
}
export const buildSkyline = outward((out) => draw(out, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => draw(out, 1), { grade: -3, maxTriangles: 4000 });
export const buildStreet = outward((out) => draw(out, 2), { grade: -3 });
export const buildCloseup = outward((out) => draw(out, 3), { grade: -3 });
export const buildMaster = buildCloseup;
