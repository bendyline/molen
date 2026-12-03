import { readFileSync } from 'node:fs';
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
const shared = (slot, graph, roughness) => ({ slot, graph, roughness, tint: 'multiply' });
export const surfaces = {
  brick: shared('wall', 'brick_flemish', 0.96),
  rubbed: shared('trim', 'clay_fired', 0.89),
  tile: shared('roof', 'tile_ceramic', 0.91),
  sash: shared('trim', 'wood_plain', 0.88),
  stone: shared('foundation', 'stone_limestone_weathered', 0.95),
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5, metallic: 0.05 },
};
const c = {
  brick: rgb('bd4932'),
  brickWing: rgb('b94630'),
  brickSide: rgb('af4633'),
  brickBack: rgb('b44e38'),
  trim: rgb('a53a27'),
  rubbed: rgb('c54f37'),
  darkRed: rgb('873d30'),
  chimney: rgb('9b4f3e'),
  pot: rgb('514849'),
  tile: ['675653', '715a55', '6c5750', '6a5350', '755c55', '625350'].map(rgb),
  ridge: rgb('8c6151'),
  sash: rgb('e7e3ce'),
  inner: rgb('c9c8ba'),
  stone: rgb('a59b89'),
  pale: rgb('ded6bf'),
  glazed: ['52666d', '546069', '526469', '657179', '5c6467', '515f65'].map(rgb),
  door: rgb('393d35'),
  rail: rgb('595251'),
};
const { frontAxis, faceDirection } = site.axes;
const {
  width,
  depth,
  corniceHeight,
  ridgeHeight,
  foundationBottom,
  frontThresholdU,
  frontThresholdY,
  frontStepsV,
  frontStepToeGrade,
  rearPorchGrade,
} = site.fit;
const halfU = width / 2,
  halfV = depth / 2;
const p = ([u, y, v]) => [
  u * frontAxis[0] + v * faceDirection[0],
  y,
  u * frontAxis[1] + v * faceDirection[1],
];
const sub = (a, b) => a.map((x, i) => x - b[i]);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
function face(out, slot, q, n, color) {
  const winding = cross(sub(q[1], q[0]), sub(q[2], q[0]));
  const a = (dot(winding, n) < 0 ? q.toReversed() : q).map(p);
  if (a.length === 3) tri(out, slot, ...a, color);
  else quad4(out, slot, ...a, color);
}
function box(out, slot, u0, u1, y0, y1, v0, v1, tone) {
  const a = [u0, y0, v0],
    b = [u1, y0, v0],
    d = [u0, y0, v1],
    e = [u1, y0, v1],
    f = [u0, y1, v0],
    g = [u1, y1, v0],
    h = [u0, y1, v1],
    j = [u1, y1, v1];
  face(out, slot, [f, g, j, h], [0, 1, 0], tone);
  face(out, slot, [a, b, g, f], [0, 0, -1], tone);
  face(out, slot, [e, d, h, j], [0, 0, 1], tone);
  face(out, slot, [b, e, j, g], [1, 0, 0], tone);
  face(out, slot, [d, a, f, h], [-1, 0, 0], tone);
}
function facade(side, sign, at) {
  return {
    point: (s, y, d = 0) => (side === 'front' ? [s, y, at + sign * d] : [at + sign * d, y, s]),
    normal: side === 'front' ? [0, 0, sign] : [sign, 0, 0],
    member(out, slot, l, r, y0, y1, d0, d1, tone) {
      const a = at + sign * d0,
        b = at + sign * d1;
      if (side === 'front') box(out, slot, l, r, y0, y1, Math.min(a, b), Math.max(a, b), tone);
      else box(out, slot, Math.min(a, b), Math.max(a, b), y0, y1, l, r, tone);
    },
  };
}
function plane(out, slot, f, x0, x1, y0, y1, d, tone) {
  face(
    out,
    slot,
    [f.point(x0, y0, d), f.point(x1, y0, d), f.point(x1, y1, d), f.point(x0, y1, d)],
    f.normal,
    tone,
  );
}
function arch(out, slot, f, x, bottom, w, h, d, tone, tier) {
  const r = w / 2,
    spring = bottom + h - r,
    n = tier >= 2 ? 12 : 6;
  plane(out, slot, f, x - r, x + r, bottom, spring, d, tone);
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI) / n,
      b = ((i + 1) * Math.PI) / n;
    const q = [
      f.point(x, spring, d),
      f.point(x + r * Math.cos(a), spring + r * Math.sin(a), d),
      f.point(x + r * Math.cos(b), spring + r * Math.sin(b), d),
    ];
    face(out, slot, q, f.normal, tone);
  }
}
function sash(out, f, x, y, w, h, tier, tone, arched = false) {
  const left = x - w * 0.5,
    right = x + w * 0.5,
    frame = 0.104;
  if (arched) {
    arch(out, 'rubbed', f, x, y - 0.1, w + 0.4, h + 0.29, 0.027, c.rubbed, tier);
    arch(out, 'sash', f, x, y, w, h, 0.045, c.sash, tier);
    arch(out, 'glass', f, x, y + frame, w - frame * 2, h - frame * 2, 0.061, tone, tier);
  } else {
    if (tier >= 1)
      plane(
        out,
        'rubbed',
        f,
        left - 0.162,
        right + 0.162,
        y - 0.094,
        y + h + 0.157,
        0.017,
        c.rubbed,
      );
    plane(out, 'sash', f, left, right, y, y + h, 0.039, c.sash);
    plane(out, 'glass', f, left + frame, right - frame, y + frame, y + h - frame, 0.057, tone);
    if (tier === 1)
      plane(out, 'rubbed', f, left - 0.19, right + 0.19, y - 0.119, y - 0.066, 0.072, c.trim);
    if (tier >= 2)
      f.member(
        out,
        'rubbed',
        left - 0.19,
        right + 0.19,
        y - 0.119,
        y - 0.066,
        -0.026,
        0.114,
        c.trim,
      );
  }
  if (tier === 0) return;
  const hTop = y + h - (arched ? w * 0.5 : 0.08);
  plane(
    out,
    'sash',
    f,
    left + frame,
    right - frame,
    y + h * 0.52 - 0.027,
    y + h * 0.52 + 0.028,
    0.076,
    c.sash,
  );
  const bars = tier === 1 ? 2 : 3;
  for (let i = 1; i <= bars; i++) {
    const s = left + (i * w) / (bars + 1);
    plane(out, 'sash', f, s - 0.021, s + 0.022, y + 0.078, hTop, 0.079, c.inner);
  }
  if (tier >= 2) {
    for (const k of [0.18, 0.34, 0.71, 0.85]) {
      const a = y + h * k;
      if (a < hTop)
        plane(out, 'sash', f, left + frame, right - frame, a - 0.018, a + 0.018, 0.073, c.sash);
    }
    if (!arched)
      for (let i = 0; i < 9; i++) {
        const s = left - 0.112 + ((w + 0.182) * i) / 8;
        f.member(out, 'rubbed', s, s + 0.073, y + h + 0.043, y + h + 0.139, 0.035, 0.081, c.trim);
      }
  }
}
const mainBays = [-9.49, -6.82, -3.39, frontThresholdU, 3.52, 6.83, 9.5];
const gableCenters = [-7.72, 0.28, 7.85];
const frontFor = (x, sign) => sign * (Math.abs(x) > 4.93 ? halfV : halfV - 0.39);
function body(out, tier) {
  const y = corniceHeight;
  box(out, 'brick', -halfU, halfU, foundationBottom, y, -halfV + 0.39, halfV - 0.39, c.brick);
  for (const [a, b] of [
    [-halfU, -4.93],
    [4.93, halfU],
  ]) {
    box(out, 'brick', a, b, foundationBottom, y, -halfV, halfV, c.brickWing);
  }
  for (const [sign, tone] of [
    [-1, c.brickBack],
    [1, c.brick],
  ]) {
    for (const [a, b] of [
      [-halfU, -4.93],
      [-4.93, 4.93],
      [4.93, halfU],
    ]) {
      const s = (a + b) * 0.5,
        wall = frontFor(s, sign),
        f = facade('front', sign, wall);
      plane(out, 'brick', f, a, b, 0.69, y - 0.06, 0.004, tone);
      for (const h of [4.57, 8.46, 12.51]) {
        if (tier === 0) plane(out, 'rubbed', f, a, b, h - 0.126, h + 0.107, 0.062, c.trim);
        else
          f.member(out, 'rubbed', a - 0.08, b + 0.08, h - 0.126, h + 0.107, -0.027, 0.128, c.trim);
        if (tier >= 1)
          f.member(out, 'rubbed', a - 0.1, b + 0.1, h + 0.109, h + 0.176, -0.027, 0.197, c.rubbed);
      }
      if (tier >= 1) f.member(out, 'rubbed', a, b, 0.74, 0.87, -0.012, 0.086, c.trim);
    }
    for (const [i, x] of mainBays.entries()) {
      const f = facade('front', sign, frontFor(x, sign));
      for (const [floor, y] of [
        [0, 1.57],
        [1, 5.24],
        [2, 9.37],
      ]) {
        const central = i === 3;
        if (floor === 0 && (central || (sign < 0 && i >= 2 && i <= 4))) continue;
        const h = [2.55, 2.5, 2.13][floor],
          tone = c.glazed[(i + floor * (sign > 0 ? 1 : 2)) % c.glazed.length];
        sash(out, f, x, y, 1.68, h, tier, tone, central);
      }
    }
    if (tier >= 1) {
      for (const [a, b] of [
        [-11.47, -5.77],
        [-4.54, 4.53],
        [5.63, 11.6],
      ]) {
        for (const x of [a, b]) {
          const f = facade('front', sign, frontFor(x, sign));
          for (const [y0, y1] of [
            [0.85, 4.43],
            [4.72, 8.31],
            [8.62, 12.29],
          ]) {
            f.member(
              out,
              'rubbed',
              x - 0.17,
              x + 0.17,
              y0 + 0.25,
              y1 - 0.28,
              -0.01,
              0.129,
              c.rubbed,
            );
            if (tier === 1) continue;
            f.member(out, 'rubbed', x - 0.25, x + 0.25, y0 + 0.08, y0 + 0.235, -0.01, 0.19, c.trim);
            f.member(out, 'rubbed', x - 0.26, x + 0.26, y1 - 0.26, y1 - 0.06, -0.01, 0.174, c.trim);
            if (tier >= 2)
              for (const a of [-0.092, 0, 0.092])
                plane(
                  out,
                  'rubbed',
                  f,
                  x + a - 0.012,
                  x + a + 0.013,
                  y0 + 0.31,
                  y1 - 0.31,
                  0.139,
                  c.trim,
                );
          }
        }
      }
    }
  }
  for (const sign of [-1, 1]) {
    const f = facade('side', sign, sign * halfU);
    plane(out, 'brick', f, -halfV, halfV, 0.69, y - 0.06, 0.004, c.brickSide);
    for (const h of [4.57, 8.46, 12.51]) {
      if (tier === 0) plane(out, 'rubbed', f, -halfV, halfV, h - 0.106, h + 0.13, 0.062, c.trim);
      else f.member(out, 'rubbed', -halfV, halfV, h - 0.1, h + 0.13, -0.011, 0.141, c.trim);
    }
    for (const [i, z] of [-5.76, -1.86, 1.96, 5.85].entries()) {
      for (const [j, h] of [1.51, 5.2, 9.22].entries())
        sash(
          out,
          f,
          z,
          h,
          1.56,
          [2.46, 2.45, 2.11][j],
          tier,
          c.glazed[(i + 2 * j + 2) % c.glazed.length],
        );
    }
  }
}
function gables(out, tier) {
  const rounds = [
    [-3.29, 0],
    [-3.15, 0.54],
    [-2.75, 1.0],
    [-2.13, 1.3],
    [-1.88, 1.84],
    [-1.63, 2.4],
    [-1.56, 2.66],
    [-1.31, 2.85],
    [-0.91, 3.06],
    [-0.48, 3.2],
    [0, 3.24],
    [0.48, 3.2],
    [0.91, 3.06],
    [1.31, 2.85],
    [1.56, 2.66],
    [1.63, 2.4],
    [1.88, 1.84],
    [2.13, 1.3],
    [2.75, 1.0],
    [3.15, 0.54],
    [3.29, 0],
  ];
  const pediment = [
    [-3.1, 0],
    [-3.02, 0.56],
    [-2.66, 1.0],
    [-1.92, 1.38],
    [-1.86, 2.24],
    [-1.62, 2.49],
    [-1.59, 2.6],
    [0, 3.22],
    [1.59, 2.6],
    [1.62, 2.49],
    [1.86, 2.24],
    [1.92, 1.38],
    [2.66, 1.0],
    [3.02, 0.56],
    [3.1, 0],
  ];
  for (const sign of [-1, 1]) {
    for (const [i, x] of gableCenters.entries()) {
      const f = facade('front', sign, frontFor(x, sign));
      const base = corniceHeight - 0.02;
      const full = i === 1 ? rounds : pediment;
      const path = tier === 0 ? full.filter((_, j) => j % 2 === 0 || j === full.length - 1) : full;
      const detail = path.map(([u, y]) => [x + u, base + y]);
      for (const [j, [a, y]] of detail.entries()) {
        if (j === 0) continue;
        const [b, h] = detail[j - 1];
        const fill = [f.point(b, base, 0.036), f.point(a, base, 0.036)];
        if (y > base) fill.push(f.point(a, y, 0.036));
        if (h > base) fill.push(f.point(b, h, 0.036));
        face(out, 'brick', fill, f.normal, sign < 0 ? c.brickBack : c.brick);
        const backDepth = tier === 0 ? 0.003 : 0.42;
        const back = fill.map(([u, y, v]) => [u, y, v - sign * (backDepth + 0.036)]);
        face(out, 'brick', back, [0, 0, -sign], c.darkRed);
        const d0 = 0.072,
          d1 = 0.196;
        face(
          out,
          'rubbed',
          [
            f.point(b, h - 0.102, d0),
            f.point(a, y - 0.102, d0),
            f.point(a, y, d1),
            f.point(b, h, d1),
          ],
          f.normal,
          c.trim,
        );
        if (tier >= 1)
          face(
            out,
            'rubbed',
            [f.point(b, h, d1), f.point(a, y, d1), f.point(a, y, -0.42), f.point(b, h, -0.42)],
            [0, 1, 0],
            c.rubbed,
          );
      }
      if (i !== 1 && tier >= 1)
        f.member(out, 'rubbed', x - 1.67, x + 1.67, base + 2.32, base + 2.49, 0.021, 0.194, c.trim);
      sash(out, f, x, base + 0.16, 1.76, 1.06, tier, c.glazed[i], false);
    }
  }
}
function roofs(out, tier) {
  const edges = [
    [-halfU, -7.69, -4.15],
    [-4.16, 0.24, 4.13],
    [4.12, 7.83, halfU],
  ];
  for (const [k, [a, m, b]] of edges.entries()) {
    for (const [x, u, y0, y1] of [
      [a, m, corniceHeight - 0.084, ridgeHeight],
      [m, b, ridgeHeight, corniceHeight - 0.084],
    ]) {
      const count = [1, 2, 8, 13][tier],
        runs = [1, 2, 8, 15][tier];
      const roofV = halfV - (k === 1 ? 0.45 : 0.036);
      for (let j = 0; j < count; j++) {
        const s = j / count,
          t = (j + 1) / count;
        const xa = x + (u - x) * s,
          xb = x + (u - x) * t,
          ya = y0 + (y1 - y0) * s,
          yb = y0 + (y1 - y0) * t;
        for (let q = 0; q < runs; q++) {
          const va = -roofV + (2 * roofV * q) / runs,
            vb = -roofV + (2 * roofV * (q + 1)) / runs;
          const tone = c.tile[(k + q * 5 + j * 7) % c.tile.length];
          face(
            out,
            'tile',
            [
              [xa, ya, va],
              [xb, yb, va],
              [xb, yb, vb],
              [xa, ya, vb],
            ],
            [0, 1, 0],
            tone,
          );
        }
      }
    }
    if (tier >= 1)
      box(
        out,
        'tile',
        m - 0.13,
        m + 0.13,
        ridgeHeight - 0.03,
        ridgeHeight + 0.109,
        -halfV + 0.36,
        halfV - 0.36,
        c.ridge,
      );
  }
}
function chimneys(out, tier) {
  const banks = [
    [-11.04, 0.42, 2, 13.63, 15.72],
    [-5.88, -1.88, 2, 13.88, 15.55],
    [-2.78, 1.65, 3, 13.59, 16.55],
    [4.21, -1.33, 5, 13.14, 16.33],
    [10.97, -0.18, 2, 13.57, 15.68],
  ];
  for (const [u, v, n, foot, top] of banks) {
    const left = u - n * 0.26,
      right = u + n * 0.26;
    box(
      out,
      'brick',
      left,
      right,
      Math.min(foot, 12.67),
      top - 0.74,
      v - 0.47,
      v + 0.47,
      c.chimney,
    );
    for (let i = 0; i < n; i++) {
      if (tier === 0 && i > 0 && i !== n - 1) continue;
      const x = left + 0.244 + 0.51 * i;
      box(
        out,
        'brick',
        x - 0.22,
        x + 0.22,
        top - 0.79,
        top - 0.18,
        v - 0.335,
        v + 0.335,
        c.chimney,
      );
      if (tier > 0)
        box(
          out,
          'rubbed',
          x - 0.255,
          x + 0.255,
          top - 0.184,
          top - 0.028,
          v - 0.369,
          v + 0.369,
          c.darkRed,
        );
      if (tier >= 1)
        box(out, 'tile', x - 0.124, x + 0.124, top - 0.023, top + 0.18, v - 0.13, v + 0.13, c.pot);
    }
  }
}
function entrance(out, tier) {
  const u = frontThresholdU,
    p0 = frontStepsV[0],
    p1 = frontStepsV[1];
  const f = facade('front', 1, halfV - 0.39);
  const h = 3.47,
    y = frontThresholdY;
  arch(out, 'rubbed', f, u, y, 2.41, h, 0.057, c.rubbed, tier);
  arch(out, 'sash', f, u, y, 2.09, h - 0.18, 0.081, c.sash, tier);
  arch(out, 'glass', f, u, y + 0.03, 1.88, h - 0.23, 0.106, c.door, tier);
  if (tier >= 1) {
    const spring = y + h - 1.26;
    plane(out, 'sash', f, u - 0.96, u + 0.96, spring - 0.039, spring + 0.05, 0.126, c.sash);
    for (const k of [-0.59, 0, 0.59]) {
      const t = k * 0.75;
      face(
        out,
        'sash',
        [
          f.point(u + t - 0.027, spring, 0.129),
          f.point(u + t + 0.027, spring, 0.129),
          f.point(u + k + 0.024, spring + 0.58, 0.129),
          f.point(u + k - 0.024, spring + 0.58, 0.129),
        ],
        f.normal,
        c.sash,
      );
    }
  }
  const z = halfV - 0.39;
  box(out, 'stone', u - 1.92, u + 1.92, foundationBottom, y, z, p0, c.pale);
  for (let i = 0; i < 3; i++) {
    const a = p1 + ((p0 - p1) * i) / 3,
      b = p1 + ((p0 - p1) * (i + 1)) / 3;
    const top = frontStepToeGrade + ((y - frontStepToeGrade) * (i + 1)) / 4;
    box(out, 'stone', u - 1.92, u + 1.92, foundationBottom, top, b, a, c.pale);
  }
}
function loggia(out, tier) {
  const from = -halfV + 0.39,
    to = -halfV - 1.13,
    grade = rearPorchGrade + 0.29;
  const f = facade('front', -1, to),
    a = -5.53,
    b = 5.53,
    deck = 4.82;
  box(out, 'stone', a, b, foundationBottom, grade, to - 0.08, from, c.stone);
  box(out, 'stone', a - 0.12, b + 0.12, deck - 0.312, deck + 0.045, to - 0.14, from, c.pale);
  if (tier === 0) {
    plane(out, 'stone', f, a, b, grade, deck - 0.21, 0.008, c.pale);
    for (const x of [-3.61, 0, 3.61])
      arch(out, 'glass', f, x, grade + 0.16, 2.39, 3.5, 0.03, c.glazed[2], tier);
    return;
  }
  for (const x of [-5.21, -1.84, 1.84, 5.21]) {
    box(out, 'stone', x - 0.285, x + 0.285, grade, deck - 0.14, to + 0.06, from, c.pale);
    box(out, 'stone', x - 0.36, x + 0.36, deck - 0.54, deck - 0.285, to + 0.015, from, c.pale);
    box(out, 'stone', x - 0.34, x + 0.34, grade, grade + 0.212, to + 0.012, from, c.stone);
  }
  for (const x of [-3.55, 0, 3.55]) {
    const r = 1.52,
      h = 3.27,
      n = tier >= 2 ? 16 : 9;
    const inside = (angle, d) =>
      f.point(x + r * Math.cos(angle), h + r * Math.sin(angle) * 0.75, d);
    for (let i = 0; i < n; i++) {
      const p = (i * Math.PI) / n,
        q = ((i + 1) * Math.PI) / n;
      const first = inside(p, 0.015),
        second = inside(q, 0.015),
        s0 = x + r * Math.cos(p),
        s1 = x + r * Math.cos(q);
      face(
        out,
        'stone',
        [first, second, f.point(s1, deck - 0.018, 0.015), f.point(s0, deck - 0.018, 0.015)],
        f.normal,
        c.pale,
      );
      face(out, 'stone', [first, second, inside(q, -1.38), inside(p, -1.38)], [0, -1, 0], c.stone);
    }
    const rear = facade('front', -1, from);
    arch(out, 'sash', rear, x, grade + 0.18, 1.77, 3.62, 0.027, c.sash, tier);
    arch(out, 'glass', rear, x, grade + 0.32, 1.52, 3.34, 0.049, c.glazed[2], tier);
  }
  box(out, 'stone', a - 0.16, b + 0.16, 5.54, 5.67, to - 0.106, to + 0.14, c.pale);
  const posts = tier === 1 ? 14 : 32;
  for (let i = 0; i <= posts; i++) {
    const x = a + (i * (b - a)) / posts;
    box(out, 'stone', x - 0.048, x + 0.048, deck, 5.54, to - 0.03, to + 0.053, c.pale);
  }
  for (const u of [a, b]) {
    box(out, 'stone', u - 0.123, u + 0.123, 5.54, 5.64, to, from, c.pale);
    for (let i = 1; i < 5; i++) {
      const z = to + ((from - to) * i) / 5;
      box(out, 'stone', u - 0.042, u + 0.042, deck, 5.54, z - 0.04, z + 0.04, c.pale);
    }
  }
}
function build(out, tier) {
  body(out, tier);
  roofs(out, tier);
  gables(out, tier);
  chimneys(out, tier);
  entrance(out, tier);
  loggia(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
