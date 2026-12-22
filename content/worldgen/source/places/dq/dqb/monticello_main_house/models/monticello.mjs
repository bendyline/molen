import {
  abox,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  stone: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.9 },
  paint: { slot: 'trim', graph: 'plaster_lime', roughness: 0.85 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.65 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.72 },
};
const C = {
  brick: rgb('a25e49'),
  brickShade: rgb('93523e'),
  brickWarm: rgb('ad6d52'),
  stone: rgb('c9a880'),
  stoneShade: rgb('aa9278'),
  stoneLight: rgb('d5bc95'),
  paint: rgb('e5dfcb'),
  paintShade: rgb('cbc5b5'),
  white: rgb('e9e4d4'),
  roof: rgb('a9ada7'),
  roofDark: rgb('8a8e8b'),
  roofLight: rgb('c7c8be'),
  glass: rgb('626e68'),
  shutters: rgb('536856'),
  shutterTrim: rgb('687460'),
};
const { u, v } = site.axes;
const toWorld = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const oriented = (target) => ({
  addQuad(slot, mode, p, n, uv, col) {
    target.addQuad(slot, mode, p.map(toWorld), toWorld(n), uv, col);
  },
  addTriangle(slot, mode, p, n, uv, col) {
    target.addTriangle(slot, mode, p.map(toWorld), toWorld(n), uv, col);
  },
});
const yBase = -0.59;
const yCornice = 6.36;
const yRoof = 7.4;
const archSides = 8;

function strip(out, slot, F, x, X, y, Y, d, col) {
  if (X - x < 0.001 || Y - y < 0.001) return;
  quad4(out, slot, F.P(x, y, d), F.P(X, y, d), F.P(X, Y, d), F.P(x, Y, d), col);
}
function sash(out, F, a, b, y, h, style, level, depth) {
  const p = F.P;
  const pane = [p(a, y, depth), p(b, y, depth), p(b, h, depth), p(a, h, depth)];
  out.addQuad(
    'glass',
    'metric:uv',
    pane,
    [F.normal[0], 0, F.normal[1]],
    [
      [0.12, 0.16],
      [0.88, 0.16],
      [0.88, 0.86],
      [0.12, 0.86],
    ],
    C.glass,
  );
  if (level === 0) return;
  const trim = (x, X, lo, hi) =>
    level > 1
      ? fbox(out, 'paint', F, x, X, lo, hi, depth, depth + 0.051, C.paint)
      : strip(out, 'paint', F, x, X, lo, hi, depth + 0.044, C.paint);
  trim(a + 0.027, b - 0.027, y + 0.021, y + 0.057);
  trim(a + 0.027, b - 0.027, h - 0.063, h - 0.018);
  trim(a + 0.023, a + 0.069, y + 0.046, h - 0.059);
  trim(b - 0.069, b - 0.023, y + 0.046, h - 0.059);
  const rows = style === 'main' ? (level > 1 ? 7 : 3) : style === 'door' ? 5 : 2;
  const cols = style === 'main' && level > 1 ? 3 : 2;
  for (let i = 1; i < cols; i++) {
    const x = a + ((b - a) * i) / cols;
    trim(x - 0.017, x + 0.017, y + 0.05, h - 0.05);
  }
  for (let i = 1; i < rows; i++) {
    const z = y + ((h - y) * i) / rows;
    trim(a + 0.063, b - 0.063, z - 0.015, z + 0.015);
  }
  if (style === 'main') {
    if (level === 1) {
      strip(out, 'paint', F, a - 0.14, b + 0.14, h + 0.012, h + 0.15, 0.082, C.white);
      strip(out, 'stone', F, a - 0.11, b + 0.11, y - 0.077, y + 0.021, 0.102, C.stoneLight);
      strip(out, 'paint', F, a - 0.6, a - 0.078, y, h, 0.085, C.shutters);
      strip(out, 'paint', F, b + 0.078, b + 0.6, y, h, 0.085, C.shutters);
      return;
    }
    fbox(out, 'paint', F, a - 0.14, b + 0.14, h + 0.009, h + 0.153, -0.09, 0.112, C.white);
    fbox(out, 'stone', F, a - 0.104, b + 0.104, y - 0.072, y + 0.019, -0.073, 0.121, C.stoneLight);
    for (const [start, end] of [
      [a - 0.61, a - 0.079],
      [b + 0.079, b + 0.61],
    ]) {
      fbox(out, 'paint', F, start, end, y, h, 0.019, 0.095, C.shutters);
      if (level > 2)
        for (let i = 1; i < 9; i++) {
          const top = y + ((h - y) * i) / 9;
          strip(
            out,
            'paint',
            F,
            start + 0.047,
            end - 0.046,
            top,
            top + 0.019,
            0.096,
            C.shutterTrim,
          );
        }
    }
  }
}
function face(out, a, b, low, high, col, rows, level) {
  const F = wallFace(a, b);
  if (level < 2) {
    strip(out, 'brick', F, 0, F.length, low, high, 0, col);
    for (const [y, h, bays] of rows)
      for (const [x, X, style] of bays) sash(out, F, x, X, y, h, style, level, 0.016);
    return F;
  }
  let bottom = low;
  for (const [y, h, bays] of rows) {
    strip(out, 'brick', F, 0, F.length, bottom, y, 0, col);
    let start = 0;
    for (const [x, X, style] of bays) {
      strip(out, 'brick', F, start, x, y, h, 0, col);
      const d = level > 0 ? -0.169 : -0.002;
      if (level > 0) {
        const p = (s, j, dep) => F.P(s, j, dep);
        const p0 = [p(x, y, 0), p(X, y, 0), p(X, h, 0), p(x, h, 0)];
        const p1 = [p(x, y, d), p(X, y, d), p(X, h, d), p(x, h, d)];
        for (let i = 0; i < 4; i++)
          quad4(out, 'stone', p0[i], p0[(i + 1) % 4], p1[(i + 1) % 4], p1[i], C.stoneShade);
      }
      sash(out, F, x, X, y, h, style, level, d);
      start = X;
    }
    strip(out, 'brick', F, start, F.length, y, h, 0, col);
    bottom = h;
  }
  strip(out, 'brick', F, 0, F.length, bottom, high, 0, col);
  return F;
}
function spans(out, slot, ring, lo, hi, col) {
  for (let i = 0; i < ring.length; i++) {
    const f = wallFace(ring[i], ring[(i + 1) % ring.length]);
    strip(out, slot, f, 0, f.length, lo, hi, 0, col);
  }
}
function top(out, slot, ring, y, col) {
  const ordered = outwardRing(ring);
  const center = [
    ordered.reduce((n, q) => n + q[0], 0) / ordered.length,
    y,
    ordered.reduce((n, q) => n + q[1], 0) / ordered.length,
  ];
  for (let i = 0; i < ordered.length; i++) {
    const v = (n) => [ordered[n][0], y, ordered[n][1]];
    tri(out, slot, center, v(i), v((i + 1) % ordered.length), col);
  }
}
function profileRing(out, slot, x, z, rings, sides, col, angle = 0) {
  const ring = ([y, rad]) =>
    Array.from({ length: sides }, (_, i) => {
      const a = angle + (Math.PI * 2 * i) / sides;
      return [x + rad * Math.cos(a), y, z + rad * Math.sin(a)];
    });
  let first = ring(rings[0]);
  for (const profile of rings.slice(1)) {
    const second = ring(profile);
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      quad4(out, slot, first[j], first[i], second[i], second[j], col);
    }
    first = second;
  }
  return first;
}
function canopyRoof(out, ring, lo, hi, col) {
  spans(out, 'paint', ring, lo, hi, C.paint);
  top(out, 'roof', ring, hi, col);
}
function railing(out, a, b, low, level, segment = 0.39) {
  const F = wallFace(a, b);
  if (level === 1) {
    strip(out, 'paint', F, 0, F.length, low, low + 0.127, 0.035, C.paint);
    strip(out, 'paint', F, 0, F.length, low + 0.689, low + 0.807, 0.035, C.white);
    const count = Math.ceil(F.length / 0.71);
    for (let i = 0; i <= count; i++) {
      const x = 0.056 + ((F.length - 0.112) * i) / count;
      strip(out, 'paint', F, x - 0.056, x + 0.056, low + 0.126, low + 0.691, 0.034, C.white);
    }
    return;
  }
  fbox(out, 'paint', F, 0, F.length, low, low + 0.128, -0.118, 0.118, C.paint);
  fbox(out, 'paint', F, 0, F.length, low + 0.689, low + 0.807, -0.128, 0.128, C.white);
  const count = Math.max(2, Math.ceil(F.length / (level > 1 ? segment : level > 0 ? 0.71 : 2.38)));
  for (let i = 1; i < count; i++) {
    const j = (F.length * i) / count;
    if (level > 2) {
      const [x, _, z] = F.P(j, 0, 0);
      profileRing(
        out,
        'paint',
        x,
        z,
        [
          [low + 0.117, 0.074],
          [low + 0.257, 0.05],
          [low + 0.44, 0.067],
          [low + 0.65, 0.048],
          [low + 0.701, 0.075],
        ],
        5,
        C.white,
      );
    } else {
      const w = level > 0 ? 0.052 : 0.092;
      fbox(out, 'paint', F, j - w, j + w, low + 0.108, low + 0.709, -w, w, C.paint);
    }
  }
  fbox(out, 'paint', F, 0, 0.17, low + 0.106, low + 0.708, -0.13, 0.13, C.white);
}
function bandPlacement(out, ring, baseY, level) {
  if (level === 0) {
    spans(out, 'paint', ring, baseY, baseY + 1.46, C.white);
    return;
  }
  spans(out, 'paint', ring, baseY, baseY + 0.253, C.white);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length],
      F = wallFace(a, b);
    fbox(out, 'paint', F, 0, F.length, baseY + 0.29, baseY + 0.76, -0.075, 0.203, C.paintShade);
    fbox(out, 'paint', F, 0, F.length, baseY + 0.757, baseY + 0.946, -0.066, 0.25, C.white);
    if (level > 1) {
      const count = Math.ceil(F.length / 0.91);
      for (let j = 0; j < count; j++) {
        const s = ((j + 0.5) * F.length) / count;
        fbox(
          out,
          'paint',
          F,
          s - 0.093,
          s + 0.093,
          baseY + 0.33,
          baseY + 0.69,
          0.199,
          0.258,
          C.white,
        );
      }
    }
    railing(out, a, b, baseY + 0.942, level);
  }
}
function lowWing(out, side, level) {
  const sideP = (x, z) => [side * x, z];
  const ring = outwardRing(
    [
      [5.13, -7.48],
      [10.72, -7.48],
      [10.72, -6.75],
      [12.86, -6.75],
      [14.49, -5.04],
      [14.49, 7.43],
      [12.67, 9.06],
      [5.13, 9.06],
    ].map((p) => sideP(...p)),
  );
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length],
      d = wallFace(a, b).length;
    const west = Math.min(a[1], b[1]) < -6.8;
    const openSide = Math.abs(a[0] - b[0]) < 0.25 && Math.abs(a[0]) > 14;
    const lit = d > 2.1 && !openSide ? (d > 4.5 ? [d * 0.3, d * 0.73] : [d * 0.5]) : [];
    const rows =
      level === 0
        ? d > 4.5 && !openSide
          ? [[0.96, 4.06, lit.map((x) => [x - 0.48, x + 0.48, 'main'])]]
          : []
        : [
            [-0.025, 0.54, lit.map((x) => [x - 0.43, x + 0.43, 'small'])],
            [0.94, 4.09, lit.map((x) => [x - 0.48, x + 0.48, 'main'])],
            ...(west ? [] : [[4.65, 5.54, lit.map((x) => [x - 0.39, x + 0.39, 'small'])]]),
          ];
    if (Math.abs(a[0]) < 5.16 && Math.abs(b[0]) < 5.16) continue;
    face(out, a, b, yBase, yCornice, side > 0 ? C.brick : C.brickWarm, rows, level);
  }
  canopyRoof(out, ring, yCornice, yRoof, C.roofDark);
  bandPlacement(out, ring, yCornice, level);
}

function curvedGlass(out, F, c, spring, r, depth, level) {
  const n = level > 1 ? 12 : 6;
  const point = (t) => [c + r * Math.cos(t), spring + r * Math.sin(t)];
  const center = F.P(c, spring, depth);
  for (let i = 0; i < n; i++) {
    const [a, b] = point((i / n) * Math.PI),
      [x, y] = point(((i + 1) / n) * Math.PI);
    tri(out, 'glass', center, F.P(a, b, depth), F.P(x, y, depth), C.glass);
    if (level > 0) {
      const ext = (x, y) =>
        F.P(c + (x - c) * (1 + 0.12 / r), spring + (y - spring) * (1 + 0.12 / r), depth + 0.03);
      quad4(
        out,
        'paint',
        F.P(a, b, depth + 0.035),
        ext(a, b),
        ext(x, y),
        F.P(x, y, depth + 0.035),
        C.white,
      );
      if (level > 1 && i > 0 && i % 2 === 0) {
        const nudge = 0.015;
        quad4(
          out,
          'paint',
          F.P(c - nudge, spring, depth + 0.018),
          F.P(c + nudge, spring, depth + 0.018),
          F.P(a + nudge, b, depth + 0.018),
          F.P(a - nudge, b, depth + 0.018),
          C.white,
        );
      }
    }
  }
}
function openArch(out, F, lo, hi, center, w, spring, level) {
  const steps = level > 1 ? 10 : 5;
  const r = w / 2;
  strip(out, 'brick', F, 0, center - r, lo, hi, 0, C.brick);
  strip(out, 'brick', F, center + r, F.length, lo, hi, 0, C.brick);
  const point = (i) => {
    const a = (Math.PI * i) / steps;
    return [center - r * Math.cos(a), spring + r * Math.sin(a)];
  };
  for (let i = 0; i < steps; i++) {
    const [a, b] = point(i),
      [x, y] = point(i + 1);
    quad4(out, 'brick', F.P(a, b, 0), F.P(x, y, 0), F.P(x, hi, 0), F.P(a, hi, 0), C.brickWarm);
    if (level > 0)
      quad4(
        out,
        'brick',
        F.P(a, b, 0),
        F.P(a, b, -0.32),
        F.P(x, y, -0.32),
        F.P(x, y, 0),
        C.brickShade,
      );
    if (level > 1) {
      const ex = (x, y) =>
        F.P(
          center + (x - center) * (1 + 0.143 / r),
          spring + (y - spring) * (1 + 0.143 / r),
          0.012,
        );
      quad4(out, 'brick', F.P(a, b, 0.013), F.P(x, y, 0.013), ex(x, y), ex(a, b), C.brickShade);
    }
  }
  for (const e of [center - r, center + r])
    quad4(
      out,
      'brick',
      F.P(e, lo, 0),
      F.P(e, lo, -0.32),
      F.P(e, spring, -0.32),
      F.P(e, spring, 0),
      C.brickShade,
    );
}
function sidePorches(out, level) {
  for (const s of [-1, 1]) {
    const x0 = s * 14.49,
      x1 = s * (s > 0 ? 16.91 : 17.02),
      xa = Math.min(x0, x1),
      xb = Math.max(x0, x1),
      back = s > 0 ? -2.56 : -4.39,
      front = s > 0 ? 8.23 : 5.21;
    const F = wallFace([xb, back], [xa, back]),
      E = wallFace([xa, front], [xb, front]);
    openArch(out, F, yBase, 5.44, F.length * 0.51, Math.min(1.68, F.length * 0.68), 2.63, level);
    openArch(out, E, yBase, 5.44, E.length * 0.5, Math.min(1.68, E.length * 0.68), 2.63, level);
    const outside = s > 0 ? wallFace([xb, front], [xb, back]) : wallFace([xa, back], [xa, front]);
    openArch(out, outside, yBase, 5.44, outside.length * 0.51, 2.25, 2.43, level);
    abox(out, 'paint', [xa - 0.07, 5.4, back - 0.08], [xb + 0.09, 5.67, front + 0.08], C.paint);
    abox(out, 'roof', [xa, 5.66, back + 0.008], [xb, 5.785, front - 0.009], C.roof);
    if (level > 0) {
      railing(out, [xa, front], [xb, front], 5.775, level, 0.42);
      railing(out, [xb, back], [xa, back], 5.775, level, 0.42);
    }
    if (s > 0) {
      const p = wallFace([xa, front - 0.31], [xb, front - 0.31]);
      if (level > 0)
        for (let i = 1; i < 5; i++) {
          const j = (i / 5) * p.length;
          fbox(out, 'paint', p, j - 0.023, j + 0.023, 0.8, 2.87, -0.018, 0.011, C.shutters);
        }
    }
  }
}

function center(out, level) {
  const ring = outwardRing([
    [-5.16, 9.04],
    [5.17, 9.04],
    [5.17, -7.48],
    [4.63, -9.75],
    [3.27, -11.15],
    [0.27, -12.16],
    [-2.56, -11.79],
    [-4.97, -9.66],
    [-5.16, -7.47],
  ]);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const d = wallFace(a, b).length;
    if (d > 12) continue;
    if (a[1] > 8 && b[1] > 8) {
      const F = face(
        out,
        a,
        b,
        yBase,
        yCornice,
        C.brick,
        [
          [
            0.83,
            4.04,
            [
              [1.18, 2.53, 'main'],
              [4.16, 6.28, 'door'],
              [7.92, 9.24, 'main'],
            ],
          ],
        ],
        level,
      );
      for (const [x, r] of [
        [1.84, 0.64],
        [5.22, 1.02],
        [8.6, 0.64],
      ])
        curvedGlass(out, F, x, 4.04, r, 0.012, level);
    } else if (Math.min(a[1], b[1]) < -9.5) {
      const w = d > 2.75 ? 1.19 : 0.75;
      face(
        out,
        a,
        b,
        yBase,
        yCornice,
        C.brickShade,
        [[0.88, 3.98, [[d / 2 - w * 0.5, d / 2 + w * 0.5, d > 2.75 ? 'door' : 'main']]]],
        level,
      );
    } else face(out, a, b, yBase, yCornice, C.brick, [], level);
  }
  canopyRoof(out, ring, yCornice, yRoof, C.roofDark);
  const upper = [
    [-8.79, -3.11],
    [-8.79, 3.65],
    [9.43, 3.65],
    [9.43, -3.11],
  ];
  canopyRoof(out, upper, 7.365, 8.965, C.roof);
  if (level > 0) {
    railing(out, upper[2], upper[3], 8.936, level, 0.61);
    railing(out, upper[0], upper[1], 8.936, level, 0.61);
  }
}

function portico(out, which, level) {
  const east = which > 0;
  const left = east ? -4.91 : -5.04,
    right = east ? 5.23 : 4.61;
  const mid = (left + right) / 2,
    span = right - left;
  const near = east ? 8.94 : -9.53,
    front = east ? 12.16 : -15.11;
  const edge = east ? 11.15 : -14.34;
  const first = east ? -0.175 : 0.29,
    floor = 0.84;
  const stepCount = level > 0 ? (east ? 5 : 4) : 2;
  const run = east ? 1.29 : 0.94;
  for (let i = 0; i < stepCount; i++) {
    const d = front - (which * run * i) / stepCount;
    const end = i === stepCount - 1 ? near : front - (which * run * (i + 1)) / stepCount;
    abox(
      out,
      'stone',
      [left + 0.03, -0.53, Math.min(d, end)],
      [right - 0.024, first + ((floor - first) * (i + 1)) / stepCount, Math.max(d, end)],
      i % 2 === 0 ? C.stoneLight : C.stone,
      { bottom: false },
    );
  }
  const head = east ? 6.61 : 6.79;
  const xs = east ? [-3.88, -1.19, 1.35, 3.99] : [-4.08, -1.5, 1.15, 3.56];
  for (const x of xs) {
    const n = level > 1 ? 14 : level > 0 ? 10 : 6;
    const z = edge;
    if (level > 0)
      abox(
        out,
        'stone',
        [x - 0.43, floor - 0.009, z - 0.43],
        [x + 0.43, floor + 0.142, z + 0.43],
        C.stoneShade,
      );
    const shaft =
      level === 0
        ? [
            [floor + 0.105, 0.39],
            [head - 0.103, 0.28],
          ]
        : [
            [floor + 0.105, 0.39],
            [floor + 0.28, 0.365],
            [head - 0.33, 0.272],
            [head - 0.18, 0.312],
            [head - 0.103, 0.371],
          ];
    profileRing(out, 'paint', x, z, shaft, n, C.stone);
    if (level > 0)
      abox(
        out,
        'stone',
        [x - 0.385, head - 0.136, z - 0.382],
        [x + 0.384, head + 0.019, z + 0.385],
        C.stoneLight,
      );
  }
  const d0 = Math.min(front, near),
    d1 = Math.max(front, near);
  abox(out, 'paint', [left - 0.025, head, d0], [right + 0.028, head + 0.42, d1], C.paintShade);
  abox(
    out,
    'paint',
    [left - 0.134, head + 0.416, d0 - 0.045],
    [right + 0.138, head + 0.66, d1 + 0.032],
    C.paint,
  );
  const g = front + which * 0.046,
    rightEdge = right + 0.13,
    leftEdge = left - 0.13;
  const a = [leftEdge, head + 0.66, g],
    b = [rightEdge, head + 0.66, g],
    p = [mid, head + (east ? 2.21 : 2.36), g];
  if (east) tri(out, 'paint', a, b, p, C.white);
  else tri(out, 'paint', b, a, p, C.white);
  const n = near + which * 0.089;
  const ar = [leftEdge, head + 0.66, n],
    br = [rightEdge, head + 0.66, n],
    pr = [mid, p[1], n];
  if (east) {
    quad4(out, 'roof', a, p, pr, ar, C.roofLight);
    quad4(out, 'roof', p, b, br, pr, C.roofLight);
  } else {
    quad4(out, 'roof', ar, pr, p, a, C.roofLight);
    quad4(out, 'roof', pr, br, b, p, C.roofLight);
  }
  // The gable's inner end shows over the flat roofs behind it.
  if (east) tri(out, 'paint', br, ar, pr, C.white);
  else tri(out, 'paint', ar, br, pr, C.white);
  const Fa = east
    ? wallFace([leftEdge, g], [rightEdge, g])
    : wallFace([rightEdge, g], [leftEdge, g]);
  curvedGlass(out, Fa, span / 2 + 0.132, head + 1.02, east ? 0.91 : 0.78, 0.012, level);
  const slope = (A, B) => {
    const y = 0.135,
      depth = 0.099;
    if (east)
      quad4(
        out,
        'paint',
        [A[0], A[1], g + depth],
        [B[0], B[1], g + depth],
        [B[0], B[1] + y, g + depth],
        [A[0], A[1] + y, g + depth],
        C.paint,
      );
    else
      quad4(
        out,
        'paint',
        [B[0], B[1], g - depth],
        [A[0], A[1], g - depth],
        [A[0], A[1] + y, g - depth],
        [B[0], B[1] + y, g - depth],
        C.paint,
      );
  };
  slope(a, p);
  slope(p, b);
  if (level > 1) {
    for (let i = 1; i < 21; i++) {
      const x = left + (i * span) / 21;
      const z = front + which * 0.016;
      abox(
        out,
        'paint',
        [x - 0.092, head + 0.065, z - 0.049],
        [x + 0.092, head + 0.402, z + 0.052],
        C.white,
      );
    }
  }
}

function dome(out, level) {
  const cx = -0.25,
    cz = -7.63,
    angle = Math.PI / 8;
  const profile = (r) =>
    Array.from({ length: archSides }, (_, i) => {
      const a = angle + (i * Math.PI) / 4;
      return [cx + r * Math.cos(a), cz + r * Math.sin(a)];
    });
  const drum = outwardRing(profile(4.63));
  // The faceted dome base seats on the central parlor roof below the visible brick drum.
  profileRing(
    out,
    'roof',
    cx,
    cz,
    [
      [7.377, 4.83],
      [8.21, 4.75],
      [8.76, 4.63],
      [8.805, 4.63],
    ],
    archSides,
    C.roofLight,
    angle,
  );
  spans(out, 'paint', drum, 8.78, 9.31, C.paint);
  for (let i = 0; i < archSides; i++) {
    const f = wallFace(drum[i], drum[(i + 1) % archSides]);
    if (i % 2 === 0 || level > 0) {
      openArch(out, f, 9.31, 11.19, f.length / 2, 1.48, 9.63, level);
      const c = f.length / 2;
      strip(out, 'glass', f, c - 0.74, c + 0.74, 9.31, 9.63, -0.18, C.glass);
      curvedGlass(out, f, c, 9.63, 0.74, -0.164, level);
    } else strip(out, 'brick', f, 0, f.length, 9.31, 11.19, 0, C.brick);
  }
  profileRing(
    out,
    'paint',
    cx,
    cz,
    [
      [11.14, 4.61],
      [11.24, 4.81],
      [11.42, 4.83],
      [11.49, 4.72],
    ],
    archSides,
    C.paint,
    angle,
  );
  const curve =
    level > 1
      ? [
          [11.48, 4.71],
          [11.79, 4.58],
          [12.17, 4.31],
          [12.59, 3.89],
          [12.92, 3.31],
          [13.2, 2.61],
          [13.43, 1.74],
          [13.58, 0.69],
        ]
      : [
          [11.48, 4.71],
          [12.14, 4.33],
          [12.78, 3.57],
          [13.28, 2.41],
          [13.58, 0.69],
        ];
  const rim = profileRing(out, 'roof', cx, cz, curve, archSides, C.roofLight, angle);
  const peak = [cx, 13.59, cz];
  for (let i = 0; i < rim.length; i++)
    tri(out, 'roof', peak, rim[(i + 1) % rim.length], rim[i], C.roofDark);
  if (level === 3) {
    const n = curve.length;
    for (let j = 1; j < n - 1; j++) {
      const [h, r] = curve[j];
      profileRing(
        out,
        'roof',
        cx,
        cz,
        [
          [h - 0.013, r + 0.034],
          [h + 0.016, r + 0.037],
        ],
        archSides,
        C.roof,
        angle,
      );
    }
  }
}

function chimneys(out, level) {
  const zips = [
    35185303548094, 35185303548095, 35185303548096, 35185303548097, 35185303548098, 35185303548099,
  ];
  const tops = [11.87, 11.41, 12.29, 11.61, 10.91, 10.74];
  for (const [i, id] of zips.entries()) {
    const shape = site.measuredParts.find((p) => p.id === id).outline;
    const x = shape.reduce((n, p) => n + p[0], 0) / shape.length,
      z = shape.reduce((n, p) => n + p[1], 0) / shape.length;
    const width = i > 3 ? 0.72 : 0.82;
    const h = tops[i];
    abox(
      out,
      'brick',
      [x - width * 0.5, 7.34, z - 0.405],
      [x + width * 0.5, h, z + 0.405],
      C.brickShade,
    );
    if (level > 0)
      abox(
        out,
        'brick',
        [x - width * 0.5 - 0.078, h - 0.112, z - 0.484],
        [x + width * 0.5 + 0.078, h + 0.042, z + 0.484],
        C.brickWarm,
      );
    if (level > 1) {
      abox(
        out,
        'brick',
        [x - width * 0.5 - 0.038, h - 0.232, z - 0.439],
        [x + width * 0.5 + 0.038, h - 0.139, z + 0.439],
        C.brickWarm,
      );
      abox(
        out,
        'roof',
        [x - width * 0.34, h + 0.045, z - 0.29],
        [x + width * 0.34, h + 0.054, z + 0.28],
        C.roofDark,
      );
    }
  }
  if (level > 0) {
    const x = 0.14,
      z = 9.91;
    abox(out, 'roof', [x - 0.035, 8.36, z - 0.04], [x + 0.035, 10.41, z + 0.04], C.roofDark);
    abox(out, 'roof', [x - 0.359, 10.15, z - 0.036], [x + 0.39, 10.214, z + 0.035], C.roofLight);
  }
}
function assemble(builder, level) {
  const o = oriented(builder);
  lowWing(o, -1, level);
  lowWing(o, 1, level);
  center(o, level);
  sidePorches(o, level);
  portico(o, -1, level);
  portico(o, 1, level);
  dome(o, level);
  chimneys(o, level);
}
export const buildSkyline = outward((out) => assemble(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => assemble(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => assemble(out, 2), { maxTriangles: 16000 });
export const buildCloseup = outward((out) => assemble(out, 3));
export const buildMaster = buildCloseup;
