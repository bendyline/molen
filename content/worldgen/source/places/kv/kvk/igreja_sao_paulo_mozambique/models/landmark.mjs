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
  render: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  worn: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  tile: { slot: 'roof', graph: 'clay_fired', roughness: 0.92 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.9 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.86 },
};
const coral = [0.502, 0.072, 0.054],
  cherry = [0.416, 0.051, 0.042],
  stone = [0.73, 0.683, 0.566];
const chalk = [0.88, 0.843, 0.776],
  mortar = [0.648, 0.603, 0.51],
  plinth = [0.641, 0.612, 0.548];
const clay = [0.58, 0.297, 0.181],
  oak = [0.337, 0.219, 0.091],
  dark = [0.087, 0.076, 0.056];
const glass = [0.116, 0.182, 0.196],
  bellTone = [0.265, 0.24, 0.154],
  iron = [0.102, 0.101, 0.082];
const { offset, across, into } = site.frame;
const { footprintUV, width, floor } = site;
const towerStart = footprintUV[7][0],
  towerDepth = footprintUV[6][1];
const eave = 12.36,
  navePeak = 14.6,
  towerTransition = 13.8,
  bellFloor = 14.62,
  bellEave = 19.51;
const towerCenter = (towerStart + width) / 2,
  naveCenter = towerStart / 2;
const rnd = (i) => ((31 * i + 67 * (i % 11) + 17) % 109) / 108;
const tone = (color, f) => color.map((x) => x * f);
const mix = (a, b, t) => a + (b - a) * t;
const xz = (u, v) => [0, 1].map((i) => offset[i] + u * across[i] + v * into[i]);
const P = (u, y, v) => {
  const [x, z] = xz(u, v);
  return [x, floor + y, z];
};
const F = facade(offset, across);
const fromEdge = (a, b) => {
  const p = xz(...a),
    q = xz(...b);
  return facade(
    p,
    q.map((v, i) => v - p[i]),
  );
};
const fronts = (s) => s.map((p, i) => [p, s[(i + 1) % s.length]]);
const panel = (out, mat, pts, c) => quad4(out, mat, ...pts.map((p) => P(...p)), c);
const box = (out, slot, frame, a, b, y, z, v, w, c) =>
  fbox(out, slot, frame, a, b, floor + y, floor + z, v, w, c);
const rect = (a, b, y, z) => [
  [a, y],
  [b, y],
  [b, z],
  [a, z],
];
const at = (f, [u, y], d) => f.P(u, floor + y, d);

function slab(out, ring, bottom, top, wall, roof, color, skip = []) {
  for (const [i, [[a, v], [b, w]]] of fronts(ring).entries()) {
    if (!skip.includes(i))
      panel(
        out,
        wall,
        [
          [a, bottom, v],
          [b, bottom, w],
          [b, top, w],
          [a, top, v],
        ],
        tone(color, 0.92 + rnd(i + 4) * 0.1),
      );
  }
  const q = earcut(ring.flat());
  for (let i = 0; i < q.length; i += 3) {
    const p = q.slice(i, i + 3).map((j) => P(ring[j][0], top, ring[j][1]));
    tri(out, roof, ...p, color);
  }
}

function face(out, frame, edge, holes, depth, color = coral, slot = 'render') {
  const rings = [edge, ...holes];
  const flat = rings.flat(),
    starts = [];
  let j = edge.length;
  for (const hole of holes) {
    starts.push(j);
    j += hole.length;
  }
  const q = earcut(flat.flat(), starts);
  for (let i = 0; i < q.length; i += 3) {
    const pts = q.slice(i, i + 3).map((j) => flat[j]);
    tri(out, slot, ...pts.map((p) => at(frame, p, 0)), color);
    if (depth)
      tri(out, slot, ...pts.toReversed().map((p) => at(frame, p, -depth)), tone(color, 0.82));
  }
  if (depth)
    for (const [j, ring] of rings.entries())
      for (const [a, b] of fronts(ring)) {
        const wall = [at(frame, a, 0), at(frame, a, -depth), at(frame, b, -depth), at(frame, b, 0)];
        if (j) wall.reverse();
        quad4(out, 'trim', ...wall, tone(stone, 0.89 + rnd(j) * 0.1));
      }
}

function ribbon(out, mat, frame, pts, d, t, c) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [[u, y], [v, z]] = [pts[i], pts[i + 1]],
      l = Math.hypot(v - u, z - y);
    const nx = ((y - z) * t) / (l * 2),
      ny = ((v - u) * t) / (l * 2);
    quad4(
      out,
      mat,
      at(frame, [u + nx, y + ny], d),
      at(frame, [u - nx, y - ny], d),
      at(frame, [v - nx, z - ny], d),
      at(frame, [v + nx, z + ny], d),
      c,
    );
  }
}

const polar = (x, y, r, theta) => [x + r * Math.cos(theta), y + r * Math.sin(theta)];
const circle = (u, y, r, n) =>
  Array.from({ length: n }, (_, i) => polar(u, y, r, (i * Math.PI * 2) / n));
function arch(u, low, shoulder, span, rise, n) {
  return [
    [u - span / 2, low],
    [u + span / 2, low],
    ...Array.from({ length: n + 1 }, (_, i) => [
      u + (span / 2) * Math.cos((i * Math.PI) / n),
      shoulder + rise * Math.sin((i * Math.PI) / n),
    ]),
  ];
}

function hoop(out, frame, u, y, outer, inner, n, front, back, c) {
  const a = circle(u, y, outer, n),
    b = circle(u, y, inner, n);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const pts = [
      [a[i], front],
      [a[j], front],
      [b[j], front],
      [b[i], front],
    ].map(([p, d]) => at(frame, p, d));
    quad4(out, 'trim', ...pts, tone(c, 0.94 + rnd(i + 9) * 0.08));
    quad4(
      out,
      'trim',
      at(frame, a[i], back),
      at(frame, a[j], back),
      at(frame, a[j], front),
      at(frame, a[i], front),
      tone(c, 0.91),
    );
  }
}

function plinths(out) {
  for (const [i, [a, b]] of fronts(footprintUV).entries()) {
    const q = xz(...a),
      r = xz(...b),
      length = Math.hypot(r[0] - q[0], r[1] - q[1]);
    const st = fromEdge(a, b);
    const bands =
      i === 4
        ? [
            [0, naveCenter - 1.03],
            [naveCenter + 1.03, length],
          ]
        : [[0, length]];
    for (const [left, right] of bands)
      box(out, 'trim', st, left, right, 0, 0.6, 0, 0.1, tone(plinth, 0.95 + rnd(i) * 0.08));
  }
  box(out, 'trim', F, naveCenter - 1.29, naveCenter + 1.29, -0.53, -0.29, 0, 0.58, plinth);
  box(out, 'trim', F, naveCenter - 1.24, naveCenter + 1.24, -0.3, 0.015, 0, 0.34, chalk);
}

function roofs(out, detail) {
  const wing = [
    [0.003, 0.55],
    [towerStart, 0.55],
    [towerStart, 17.68],
    [-0.002, 17.68],
  ];
  slab(out, wing, 5.1, eave - 0.42, 'render', 'worn', coral, [0]);
  for (const [a, b] of [
    [0, naveCenter],
    [naveCenter, towerStart],
  ]) {
    const h = (u) => eave - 0.38 + (1 - Math.abs(u - naveCenter) / naveCenter) * 2.52;
    panel(
      out,
      'tile',
      [
        [a, h(a), 0.2],
        [b, h(b), 0.2],
        [b, h(b), 18.04],
        [a, h(a), 18.04],
      ],
      tone(clay, 0.9 + rnd(a > 0 ? 2 : 1) * 0.11),
    );
    if (detail >= 2)
      for (let i = 1; i <= 12; i++) {
        const u = mix(a, b, i / 13),
          y = h(u) + 0.02;
        panel(
          out,
          'tile',
          [
            [u - 0.027, y, 0.25],
            [u + 0.027, y, 0.25],
            [u + 0.027, y, 17.96],
            [u - 0.027, y, 17.96],
          ],
          tone(clay, 0.76 + rnd(i) * 0.25),
        );
      }
  }
  tri(
    out,
    'render',
    P(0, eave - 0.38, 18.04),
    P(towerStart, eave - 0.38, 18.04),
    P(naveCenter, eave + 2.14, 18.04),
    coral,
  );
  const rear = [
    [1.9, 18.0],
    [10.34, 18.0],
    [10.34, 16.12],
    [14.43, 16.12],
    [14.43, 28.15],
    [1.88, 28.15],
  ];
  slab(out, rear, 5.05, 6.82, 'render', 'tile', tone(clay, 0.95));
  const west = fromEdge([towerStart, towerDepth], [towerStart, 15.11]);
  for (const [i, v] of [2.83, 6.12, 9.25].entries()) {
    const low = i === 0 ? 2.1 : 6.42;
    box(out, 'trim', west, v - 0.61, v + 0.61, low - 0.1, low + 1.77, 0.01, 0.1, chalk);
    box(out, 'wood', west, v - 0.51, v + 0.51, low, low + 1.66, 0.1, 0.12, dark);
  }
}

function nave(out, detail) {
  const roseY = 11.15,
    radius = 1.205,
    n = [10, 16, 24, 32][detail];
  const door = rect(naveCenter - 1.03, naveCenter + 1.03, 0.015, 3.72),
    window = rect(naveCenter - 0.89, naveCenter + 0.89, 6.25, 8.85);
  const outline = [
    [0, 0],
    [towerStart, 0],
    [towerStart, eave],
    [naveCenter, navePeak],
    [0, eave],
  ];
  face(
    out,
    F,
    outline,
    [...(detail ? [door, window] : []), circle(naveCenter, roseY, radius, n)],
    detail ? 0.42 : 0.13,
  );
  box(
    out,
    'wood',
    F,
    naveCenter - 1.035,
    naveCenter + 1.035,
    0.013,
    3.73,
    detail ? -0.47 : 0.018,
    detail ? -0.43 : 0.041,
    oak,
  );
  box(
    out,
    'metal',
    F,
    naveCenter - 0.91,
    naveCenter + 0.91,
    6.24,
    8.86,
    detail ? -0.47 : 0.02,
    detail ? -0.43 : 0.035,
    glass,
  );
  face(out, F, circle(naveCenter, roseY, radius * 1.04, n), [], 0, tone(glass, 0.75), 'metal');
  hoop(out, F, naveCenter, roseY, 1.45, 1.235, n, 0.21, 0.0, chalk);
  if (detail) {
    hoop(out, F, naveCenter, roseY, 1.244, 1.16, n, 0.13, 0.025, mortar);
    const t = 0.032;
    for (const a of [0, Math.PI / 2, Math.PI / 4, (Math.PI * 3) / 4]) {
      ribbon(
        out,
        'metal',
        F,
        [polar(naveCenter, roseY, 1.165, a), polar(naveCenter, roseY, 1.165, a + Math.PI)],
        0.017,
        t,
        tone(chalk, 0.78),
      );
    }
  }
  for (const [u, v, h] of [
    [0, naveCenter, eave],
    [naveCenter, towerStart, navePeak],
  ]) {
    const ty = u === 0 ? navePeak : eave;
    ribbon(
      out,
      'trim',
      F,
      [
        [u, h - 0.21],
        [v, ty - 0.21],
      ],
      0.22,
      0.42,
      chalk,
    );
    if (detail)
      ribbon(
        out,
        'trim',
        F,
        [
          [u, h - 0.41],
          [v, ty - 0.41],
        ],
        0.29,
        0.1,
        stone,
      );
  }
  box(
    out,
    'trim',
    F,
    naveCenter - 0.13,
    naveCenter + 0.13,
    navePeak - 0.14,
    navePeak + 0.3,
    -0.32,
    0.09,
    stone,
  );
  box(out, 'trim', F, 0.02, towerStart - 0.01, 5.72, 6.01, 0.0, 0.22, chalk);
  for (const u of [0.22, towerStart - 0.16]) {
    box(out, 'trim', F, u - 0.19, u + 0.19, 0.08, eave - 0.15, 0, 0.122, chalk);
    box(out, 'trim', F, u - 0.26, u + 0.26, eave - 0.42, eave - 0.14, 0.02, 0.23, chalk);
  }
  if (!detail) return;
  for (const [low, high, span] of [
    [0.06, 3.75, 1.065],
    [6.25, 8.88, 0.91],
  ]) {
    for (const u of [naveCenter - span - 0.11, naveCenter + span + 0.11]) {
      box(out, 'trim', F, u - 0.14, u + 0.14, low, high, 0.0, 0.305, chalk);
      box(out, 'trim', F, u - 0.17, u + 0.17, high - 0.21, high, 0.01, 0.34, chalk);
    }
    for (const [step, d] of [
      [0.02, 0.31],
      [0.2, 0.39],
      [0.38, 0.48],
    ]) {
      box(
        out,
        'trim',
        F,
        naveCenter - span - 0.33 - step / 4,
        naveCenter + span + 0.33 + step / 4,
        high + step,
        high + step + 0.17,
        0,
        d,
        chalk,
      );
    }
    if (low > 1)
      box(
        out,
        'trim',
        F,
        naveCenter - span - 0.23,
        naveCenter + span + 0.23,
        low - 0.13,
        low + 0.01,
        0,
        0.29,
        chalk,
      );
  }
  if (detail >= 2) {
    const from = 6.34,
      to = 8.75,
      half = 0.83;
    for (let i = 0; i < 3; i++) {
      const a = mix(from, to, i / 3),
        b = mix(from, to, (i + 1) / 3),
        m = (a + b) / 2;
      ribbon(
        out,
        'trim',
        F,
        [
          [naveCenter - half, m],
          [naveCenter, b],
          [naveCenter + half, m],
          [naveCenter, a],
          [naveCenter - half, m],
        ],
        -0.407,
        0.055,
        chalk,
      );
    }
    for (const u of [naveCenter - 0.55, naveCenter + 0.55])
      for (let i = 0; i < 3; i++) {
        const y = 0.29 + i * 1.16;
        const panel = rect(u - 0.34, u + 0.34, y, y + 0.98);
        ribbon(out, 'wood', F, [...panel, panel[0]], -0.412, 0.078, tone(oak, 1.21));
        box(
          out,
          'wood',
          F,
          u - 0.18,
          u + 0.18,
          y + 0.19,
          y + 0.79,
          -0.426,
          -0.402,
          tone(oak, 0.92),
        );
      }
    box(
      out,
      'metal',
      F,
      naveCenter - 0.039,
      naveCenter + 0.039,
      1.51,
      1.66,
      -0.412,
      -0.342,
      bellTone,
    );
  }
}

function taperedRing(
  out,
  slot,
  ring,
  low,
  high,
  ratio,
  color,
  center = [towerCenter, towerDepth / 2],
) {
  const upper = ring.map((p) => p.map((x, i) => mix(center[i], x, ratio)));
  for (const [i, [[a, b], [c, d]]] of fronts(ring).entries()) {
    const [e, f] = upper[i],
      [g, h] = upper[(i + 1) % upper.length];
    panel(
      out,
      slot,
      [
        [a, low, b],
        [c, low, d],
        [g, high, h],
        [e, high, f],
      ],
      tone(color, 0.93 + rnd(i + 1) * 0.13),
    );
  }
  return upper;
}

function spire(out, ring, detail) {
  const low = bellEave + 0.42,
    peak = 27.58;
  for (const [i, [[a, b], [c, d]]] of fronts(ring).entries()) {
    const base = [P(a, low, b), P(c, low, d)],
      tip = P(towerCenter, peak, towerDepth / 2);
    tri(out, 'worn', ...base, tip, tone(chalk, [0.94, 0.88, 0.84, 1.0][i]));
    if (detail >= 2) {
      const [x, z] = [i === 0 ? 0 : 0.017, i === 0 ? -0.03 : 0.01];
      const f = (t, u) =>
        P(
          mix(mix(a, c, u), towerCenter, t) + x,
          mix(low, peak, t),
          mix(mix(b, d, u), towerDepth / 2, t) + z,
        );
      for (let j = 1; j <= 7; j++) {
        const t = j / 9;
        quad4(
          out,
          'worn',
          f(t, 0.08),
          f(t, 0.91),
          f(t + 0.005, 0.91),
          f(t + 0.005, 0.08),
          tone(chalk, 0.87 + rnd(j + i) * 0.07),
        );
      }
    }
  }
  box(
    out,
    'metal',
    F,
    towerCenter - 0.026,
    towerCenter + 0.026,
    peak - 0.04,
    peak + 0.36,
    -towerDepth / 2 - 0.02,
    -towerDepth / 2 + 0.02,
    iron,
  );
  box(
    out,
    'metal',
    F,
    towerCenter - 0.18,
    towerCenter + 0.18,
    peak + 0.21,
    peak + 0.26,
    -towerDepth / 2 - 0.02,
    -towerDepth / 2 + 0.02,
    iron,
  );
}

function clock(out, detail) {
  const y = 11.95,
    n = detail >= 2 ? 32 : 12;
  face(out, F, circle(towerCenter, y, 1.0, n), [], 0, chalk, 'trim');
  const dial = circle(towerCenter, y, 0.91, n);
  const pts = dial.map((p) => at(F, p, 0.143));
  for (let i = 1; i < pts.length - 1; i++)
    tri(out, 'trim', pts[0], pts[i], pts[i + 1], tone(chalk, 0.95));
  hoop(out, F, towerCenter, y, 1.04, 0.91, n, 0.23, 0.0, stone);
  if (!detail) return;
  for (let i = 0; i < 12; i++) {
    const theta = (i * Math.PI) / 6,
      r = i % 3 === 0 ? 0.62 : 0.67;
    ribbon(
      out,
      'metal',
      F,
      [polar(towerCenter, y, r, theta), polar(towerCenter, y, 0.78, theta)],
      0.153,
      0.032,
      iron,
    );
    if (detail >= 2)
      ribbon(
        out,
        'metal',
        F,
        [polar(towerCenter, y, r, theta + 0.066), polar(towerCenter, y, 0.78, theta + 0.066)],
        0.152,
        0.028,
        iron,
      );
  }
  for (const [a, r] of [
    [0.91, 0.61],
    [2.54, 0.44],
  ])
    ribbon(out, 'metal', F, [[towerCenter, y], polar(towerCenter, y, r, a)], 0.155, 0.062, iron);
}

function bell(out, detail) {
  const profile = [
    [15.75, 0.55],
    [15.86, 0.55],
    [15.96, 0.52],
    [16.12, 0.4],
    [16.51, 0.32],
    [16.67, 0.25],
    [16.72, 0.1],
  ];
  const n = detail >= 2 ? 12 : 7,
    v = towerDepth / 2 - 0.09;
  const at = ([y, r], i) =>
    P(
      towerCenter + r * Math.cos((i * Math.PI * 2) / n),
      y,
      v + r * Math.sin((i * Math.PI * 2) / n),
    );
  for (let j = 0; j < profile.length - 1; j++)
    for (let i = 0; i < n; i++) {
      quad4(
        out,
        'metal',
        at(profile[j], i),
        at(profile[j], i + 1),
        at(profile[j + 1], i + 1),
        at(profile[j + 1], i),
        tone(bellTone, 0.83 + rnd(j + i) * 0.22),
      );
    }
  box(
    out,
    'wood',
    F,
    towerCenter - 0.8,
    towerCenter + 0.8,
    16.72,
    16.92,
    -v - 0.12,
    -v + 0.12,
    dark,
  );
  box(
    out,
    'metal',
    F,
    towerCenter - 0.06,
    towerCenter + 0.06,
    15.67,
    15.8,
    -v - 0.07,
    -v + 0.07,
    iron,
  );
}

function tower(out, detail) {
  const ring = [
    [towerStart, 0],
    [width, 0],
    [width, towerDepth],
    [towerStart, towerDepth],
  ];
  slab(out, ring, 0, towerTransition, 'render', 'trim', coral);
  clock(out, detail);
  const belfry = taperedRing(out, 'trim', ring, towerTransition, bellFloor, 0.85, chalk);
  const n = detail >= 2 ? 12 : 6;
  for (const [i, [a, b]] of fronts(belfry).entries()) {
    const f = fromEdge(a, b),
      span = Math.hypot(b[0] - a[0], b[1] - a[1]),
      center = span / 2;
    const hole = arch(center, bellFloor + 0.27, bellEave - 1.62, 1.53, 0.81, n);
    face(
      out,
      f,
      rect(0, span, bellFloor, bellEave),
      [hole],
      detail >= 2 ? 0.4 : 0.21,
      tone(coral, 0.97 + rnd(i) * 0.065),
    );
    const edge = arch(center, bellFloor + 0.22, bellEave - 1.61, 1.81, 1.015, n);
    ribbon(out, 'trim', f, [...edge, edge[0]], 0.061, 0.151, chalk);
    box(out, 'trim', f, -0.08, span + 0.08, bellEave - 0.11, bellEave + 0.19, 0.0, 0.16, chalk);
    if (detail) {
      for (let j = 0; j < 9; j++) {
        const y = bellFloor + 0.07 + j * 0.51,
          w = j % 2 ? 0.34 : 0.24;
        for (const k of [0, span - w]) box(out, 'trim', f, k, k + w, y, y + 0.43, 0, 0.087, chalk);
      }
      const curve = arch(center, bellEave + 0.04, bellEave + 0.68, 1.0, 0.3, n);
      face(out, f, curve, [], 0, chalk, 'trim');
      const medallion = circle(center, bellEave + 0.58, 0.237, detail >= 2 ? 16 : 8);
      for (let j = 1; j < medallion.length - 1; j++)
        tri(
          out,
          'worn',
          at(f, medallion[0], 0.023),
          at(f, medallion[j], 0.023),
          at(f, medallion[j + 1], 0.023),
          stone,
        );
    }
  }
  if (detail) bell(out, detail);
  const base = taperedRing(out, 'trim', belfry, bellEave + 0.06, bellEave + 0.45, 0.86, stone);
  spire(out, base, detail);
  for (const [a, b] of fronts(ring).slice(0, 2)) {
    const side = fromEdge(a, b),
      span = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (detail)
      for (const u of [0, span]) {
        for (let j = 0; j < 21; j++) {
          const w = j % 2 ? 0.36 : 0.28,
            off = u === 0 ? 0 : u - w,
            y = 0.65 + j * 0.62;
          box(out, 'trim', side, off, off + w, y, y + 0.53, 0, 0.082, chalk);
        }
      }
    else
      for (const u of [0, span - 0.23])
        box(out, 'trim', side, u, u + 0.23, 0.5, towerTransition, 0, 0.08, chalk);
  }
}

function weather(out, detail) {
  if (detail < 2) return;
  for (let i = 0; i < (detail === 2 ? 32 : 53); i++) {
    const x = 0.4 + (width - 0.82) * rnd(i * 13 + 3),
      y = 10.88 * rnd(i * 7 + 9),
      s = 0.036 + 0.14 * rnd(i + 6);
    if (
      (x > naveCenter - 1.67 && x < naveCenter + 1.67 && (y < 4.63 || y > 6)) ||
      (x > towerCenter - 1.4 && x < towerCenter + 1.4 && y > 10.75)
    )
      continue;
    const a = at(F, [x - s, y], 0.009),
      b = at(F, [x - s * 0.21, y - s * 0.31], 0.009),
      c = at(F, [x + s, y - s * 0.09], 0.009);
    const d = at(F, [x + s * 0.27, y + s * 0.83], 0.009),
      e = at(F, [x - s * 0.25, y + s * 0.58], 0.009);
    const color = i % 7 === 0 ? tone(mortar, 0.84) : tone(cherry, 0.9 + rnd(i + 24) * 0.24);
    quad4(out, 'worn', a, b, c, d, color);
    tri(out, 'worn', a, d, e, color);
  }
}

function build(out, detail) {
  slab(out, footprintUV, -1.94, -0.11, 'worn', 'worn', plinth);
  slab(out, footprintUV, -0.13, 5.2, 'render', 'worn', coral, [4, 5]);
  plinths(out);
  roofs(out, detail);
  nave(out, detail);
  tower(out, detail);
  weather(out, detail);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
