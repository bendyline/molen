import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.96 },
  boardform: { slot: 'trim', graph: 'concrete_boardformed', roughness: 0.96 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  clad: { slot: 'wall', graph: 'brick', roughness: 0.96 },
  glass: { slot: 'window', localRef: 'palette:#e8edef', roughness: 0.5 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.99 },
};
const C = {
  concrete: rgb('ced0c9'),
  edge: rgb('b4b8b4'),
  shadow: rgb('a5a6a2'),
  pier: rgb('b2b6b1'),
  warm: rgb('dad7c9'),
  wall: rgb('dbdbcf'),
  white: rgb('e3e3db'),
  brick: rgb('c9b599'),
  glass: rgb('626c70'),
  darkGlass: rgb('4a555a'),
  frame: rgb('9d978a'),
  paint: rgb('bdd0ca'),
  darkPaint: rgb('677a70'),
  paver: rgb('a3a097'),
  tar: rgb('adaca2'),
  trim: rgb('c1c2ba'),
};
const {
  axes: { u, v },
  plan,
} = site;
const transform = ([x, y, z]) => [u[0] * x + v[0] * z, y, u[1] * x + v[1] * z];
const deck = (x) => 4.82 - 0.015 * x;
const approach = (x) =>
  x < -36 ? 0.65 : x < 0 ? 0.65 - (x + 36) * 0.018 : -0.016 * x - 0.00043 * x * x;
const yfn = (y) => (typeof y === 'number' ? () => y : y);
const P = (p, y) => [p[0], y(p[0], p[1]), p[1]];
const mix = (a, b, t) => a + (b - a) * t;
const pointMix = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
function shade(color, seed, amount = 0.074) {
  const f = 1 + amount * ((Math.imul(seed + 91, 0x3c89a4e7) >>> 16) / 32767 - 1);
  return color.map((v) => v * f);
}
function slab(out, slot, outline, holes, bottom, top, color, soffit = color) {
  const ring = outwardRing(outline),
    low = yfn(bottom),
    high = yfn(top);
  const points = [ring, ...holes].flat(),
    starts = holes.map(
      (_, i) => ring.length + holes.slice(0, i).reduce((sum, hole) => sum + hole.length, 0),
    );
  const indices = earcut(points.flat(), starts);
  for (let i = 0; i < indices.length; i += 3) {
    const a = points[indices[i]],
      b = points[indices[i + 1]],
      c = points[indices[i + 2]];
    if (Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) < 0.00001) continue;
    tri(out, slot, P(a, high), P(c, high), P(b, high), color);
    tri(out, slot, P(a, low), P(b, low), P(c, low), soffit);
  }
  for (const [j, edge] of [ring, ...holes.map((p) => outwardRing(p).toReversed())].entries()) {
    for (const [i, a] of edge.entries()) {
      const b = edge[(i + 1) % edge.length];
      quad4(
        out,
        slot,
        P(a, low),
        P(b, low),
        P(b, high),
        P(a, high),
        shade(color, 41 * i + j * 197, 0.03),
      );
    }
  }
}
function bar(out, slot, a, b, width, depth, tint) {
  beam(out, slot, a, b, width, depth, tint);
}
function rect(a, b, c, d) {
  return [
    [a, c],
    [b, c],
    [b, d],
    [a, d],
  ];
}
function mullions(out, F, bottom, top, stage, seed, band) {
  const count = Math.max(1, Math.round(F.length / 2.19));
  for (let j = 0; j < count; j++) {
    const a = (F.length * j) / count + 0.047,
      b = (F.length * (j + 1)) / count - 0.047;
    if (b - a < 0.15) continue;
    const f = (a + b) * 0.5,
      x = F.P(f, 0, 0)[0],
      y0 = bottom(x),
      y1 = top(x),
      mid = band ? y0 + 0.68 : y0 + 0.87;
    fbox(out, 'wall', F, a, b, y0, mid, -0.073, 0.015, shade(C.white, seed + j * 719, 0.045));
    fbox(
      out,
      'glass',
      F,
      a,
      b,
      mid,
      y1 - 0.084,
      -0.038,
      0.019,
      shade(j % 5 === 2 ? C.darkGlass : C.glass, seed + j * 37, 0.15),
    );
    fbox(
      out,
      'metal',
      F,
      a - 0.034,
      a + 0.055,
      y0,
      y1,
      -0.038,
      0.075,
      shade(C.frame, seed + j * 53, 0.055),
    );
    if (stage >= 2) {
      fbox(out, 'metal', F, a, b, mid - 0.025, mid + 0.018, -0.034, 0.089, C.frame);
      fbox(out, 'metal', F, b - 0.045, b + 0.035, y0, y1, -0.025, 0.064, C.frame);
      if (j % 7 === 1)
        fbox(out, 'metal', F, f - 0.041, f + 0.041, mid, y1 - 0.086, -0.031, 0.058, C.frame);
    }
  }
}
const westRoom = [
  [-58.23, -12.46],
  [-54.92, -16.39],
  [-14.86, -9.36],
  [-13.26, 1.78],
  [-51.21, -0.73],
];
const eastRoom = [
  [-5.22, -9.74],
  [50.5, -9.85],
  [60.52, 8.69],
  [56.7, 9.31],
  [40.13, 2.56],
  [-5.22, 2.56],
];
const exterior = [westRoom, eastRoom];
const upperWest = [
  [-52.8, -12.12],
  [-46.95, -13.41],
  [-15.37, -7.92],
  [-15.24, -0.36],
  [-48.1, -1.4],
];
const upperEast = [
  [18.33, -7.83],
  [46.1, -7.83],
  [53.11, 0.11],
  [48.26, 5.28],
  [37.23, 5.16],
  [33.31, 1.58],
  [18.33, 1.58],
];
const gardens = [
  [
    [-43.2, 3.71],
    [-38.98, 4.09],
    [-41.3, 8.45],
  ],
  [
    [-36.31, 4.3],
    [-30.29, 4.99],
    [-33.08, 8.62],
  ],
  [
    [-27.42, 5.37],
    [-21.5, 6.22],
    [-24.06, 9.73],
  ],
  [
    [-8.76, 4.4],
    [-2.23, 4.4],
    [-5.43, 9.03],
  ],
  [
    [3.98, 4.4],
    [10.51, 4.4],
    [7.31, 9.03],
  ],
  [
    [16.72, 4.4],
    [23.25, 4.4],
    [20.05, 9.03],
  ],
  [
    [29.46, 4.4],
    [35.99, 4.4],
    [32.79, 9.03],
  ],
];
function ports(out, stage) {
  const underside = (x) => deck(x) - 0.64;
  slab(
    out,
    'concrete',
    plan,
    stage === 0
      ? gardens.filter((_, i) => i % 2 === 0)
      : [...gardens, rect(40.24, 50.49, 8.31, 10.09)],
    underside,
    deck,
    C.concrete,
    C.shadow,
  );
  if (stage >= 1) {
    const ring = outwardRing(plan);
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length];
      const A = P(a, deck),
        B = P(b, deck);
      bar(
        out,
        'boardform',
        [A[0], A[1] - 0.27, A[2]],
        [B[0], B[1] - 0.27, B[2]],
        0.18,
        0.54,
        shade(C.edge, i * 213),
      );
    }
  }
  function xbeam(a, b, i) {
    const h = (p) => [p[0], deck(p[0]) - 0.72, p[1]];
    bar(
      out,
      'boardform',
      h(a),
      h(b),
      stage === 0 ? 0.26 : 0.37,
      stage === 0 ? 0.17 : 0.29,
      shade(C.warm, i * 187, 0.045),
    );
  }
  const supports = [
    [-58.47, -11.16],
    [-51.36, 4.6],
    [-43.41, 6.14],
    [-34.2, 7.62],
    [-24.76, 9.38],
    [-15.57, 11.17],
    [-7.23, 11.79],
    [1.62, 11.79],
    [10.46, 11.79],
    [19.31, 11.79],
    [28.16, 11.79],
    [37, 11.79],
    [45.85, 11.79],
    [54.7, 11.79],
    [59.95, 9.42],
  ];
  for (const [i, p] of supports.entries()) {
    const x = p[0],
      z = p[1],
      size = i === 0 ? 0.46 : i % 4 === 0 ? 0.61 : 0.51;
    slab(
      out,
      'concrete',
      rect(x - size / 2, x + size / 2, z - size / 2, z + size / 2),
      [],
      approach(x) - 0.92,
      underside(x) + 0.01,
      shade(C.pier, i * 81),
    );
    if (stage !== 0 || i % 2 === 0) {
      const r = [x - 3.77, z - 5.9],
        s = [x + 3.98, z - 5.46];
      xbeam(p, r, i);
      if (stage >= 1) xbeam(p, s, i + 43);
      if (stage >= 1 && i < supports.length - 1 && i !== 0) xbeam(p, supports[i + 1], i + 111);
    }
  }
  if (stage >= 2)
    for (const [j, hole] of gardens.entries()) {
      for (const [i, a] of hole.entries()) {
        const b = hole[(i + 1) % hole.length],
          A = P(a, deck),
          B = P(b, deck);
        bar(
          out,
          'metal',
          A.map((n, k) => (k === 1 ? n + 0.052 : n)),
          B.map((n, k) => (k === 1 ? n + 0.052 : n)),
          0.092,
          0.14,
          shade(C.darkPaint, i + j * 131),
        );
      }
    }
}
function wing(out, poly, index, stage, top, bottom, upper) {
  const ring = outwardRing(poly);
  slab(out, 'wall', ring, [], (x) => top(x) - 0.33, top, upper ? C.warm : C.wall);
  for (const [i, p] of ring.entries()) {
    const q = ring[(i + 1) % ring.length],
      F = wallFace(p, q),
      length = F.length;
    const e0 = bottom(p[0]),
      e1 = bottom(q[0]),
      h0 = top(p[0]) - 0.22,
      h1 = top(q[0]) - 0.22;
    quad4(
      out,
      'wall',
      [p[0], e0, p[1]],
      [q[0], e1, q[1]],
      [q[0], h1, q[1]],
      [p[0], h0, p[1]],
      shade(C.wall, i * 37 + index * 213, 0.04),
    );
    if (length < 2.38) continue;
    if (stage <= 1) {
      const yA = bottom(p[0]) + 0.68,
        yB = bottom(q[0]) + 0.68;
      quad4(
        out,
        'glass',
        F.P(0.11, yA, 0.021),
        F.P(length - 0.11, yB, 0.021),
        F.P(length - 0.11, h1 - 0.11, 0.021),
        F.P(0.11, h0 - 0.11, 0.021),
        shade(C.glass, index * 55 + i * 39, 0.1),
      );
      if (stage === 1) {
        const count = Math.max(1, Math.round(length / 3.97));
        for (let k = 0; k < count; k++) {
          const t = (k + 0.55) / count,
            f = t * length;
          const lower = mix(yA, yB, t) - 0.08,
            upper = mix(h0, h1, t) - 0.09;
          fbox(out, 'metal', F, f - 0.031, f + 0.031, lower, upper, 0.019, 0.062, C.frame);
        }
      }
    } else mullions(out, F, bottom, (x) => top(x) - 0.18, stage, index * 194 + i * 131, upper);
  }
}
function trimRoof(out, poly, top, stage, rail = true) {
  const ring = outwardRing(poly);
  slab(
    out,
    'concrete',
    ring,
    [],
    (x) => top(x) - 0.13,
    (x) => top(x) + 0.06,
    C.white,
  );
  if (stage < 1 || !rail) return;
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length],
      F = wallFace(a, b);
    const x = (a[0] + b[0]) * 0.5;
    const range = [0, F.length];
    for (const k of [0, 0.749, 1.03]) {
      const p = range.map((t) => {
        const v = F.P(t, 0, -0.055);
        v[1] = top(v[0]) + k;
        return v;
      });
      bar(out, 'metal', p[0], p[1], k === 0 ? 0.061 : 0.036, 0.035, C.paint);
    }
    const count = Math.ceil(F.length / (stage === 3 ? 0.81 : 1.45));
    for (let k = 0; k < count; k++) {
      const f = (k + 0.07) / count;
      const c = pointMix(a, b, f);
      bar(
        out,
        'metal',
        F.P(f * F.length, top(c[0]) + 0.05, -0.054),
        F.P(f * F.length, top(c[0]) + 1.03, -0.054),
        0.033,
        0.031,
        shade(C.paint, k * 13 + i * 37 + x),
      );
    }
  }
}
function stairs(out, stage) {
  const start = 49.8,
    end = 40.18,
    center = 9.19,
    w = 1.46;
  const startY = approach(start) + 0.085,
    landY = deck(end) + 0.01,
    landing = 3.05;
  const count = stage === 0 ? 6 : stage === 1 ? 15 : 28;
  for (let j = 0; j < count; j++) {
    const f = j / count,
      t = (j + 1) / count;
    const x1 = mix(start, end, f),
      x2 = mix(start, end, t);
    const y = mix(startY, landY, t);
    slab(
      out,
      'concrete',
      rect(x2, x1, center - w * 0.5, center + w * 0.5),
      [],
      y - 0.197,
      y,
      shade(C.trim, j * 31, 0.024),
    );
  }
  slab(
    out,
    'concrete',
    rect(end - landing, end, center - w * 0.5, center + w * 0.5),
    [],
    landY - 0.23,
    landY,
    C.concrete,
  );
  if (stage > 0)
    for (const z of [center - w * 0.48, center + w * 0.48]) {
      if (stage >= 2)
        bar(
          out,
          'metal',
          [start, startY - 0.209, z],
          [end, landY - 0.218, z],
          0.091,
          0.185,
          C.edge,
        );
      const near = [start, startY, z],
        top = [end, landY, z];
      for (const k of [0, 1.02])
        bar(
          out,
          'metal',
          [near[0], near[1] + k, near[2]],
          [top[0], top[1] + k, top[2]],
          0.057,
          0.062,
          k ? C.paint : C.edge,
        );
      const count = stage === 3 ? 23 : 13;
      for (let j = 0; j <= count; j++) {
        const p = pointMix(near, top, j / count);
        bar(out, 'metal', p, [p[0], p[1] + 1.044, z], 0.032, 0.034, C.paint);
      }
    }
}
function publicEntry(out, stage) {
  const F = wallFace([7.4, 2.6], [12.95, 2.6]);
  const low = approach(9.9) + 0.16,
    high = deck(9.9) - 0.76;
  fbox(out, 'wall', F, 0, 1.47, low, high, -0.01, 0.155, C.wall);
  fbox(out, 'wall', F, 3.15, 5.55, low, high, -0.01, 0.153, C.wall);
  fbox(out, 'wall', F, 1.47, 3.15, low + 2.66, high, -0.01, 0.145, C.white);
  fbox(out, 'glass', F, 1.52, 3.09, low + 0.054, low + 2.62, -0.029, 0.113, C.darkGlass);
  for (const x of [1.5, 2.32, 3.11])
    fbox(out, 'metal', F, x - 0.026, x + 0.028, low, low + 2.64, 0.104, 0.175, C.frame);
  if (stage < 2) return;
  slab(
    out,
    'paving',
    rect(6.91, 12.87, 2.67, 4.015),
    [],
    approach(9.9) - 0.31,
    (x) => mix(approach(x) + 0.08, low, (x - 6.91) / 5.96),
    C.paver,
  );
  const y = (x) => mix(approach(x) + 0.08, low, (x - 6.91) / 5.96);
  const z = 3.94;
  for (const k of [0.52, 0.96])
    bar(out, 'metal', [7.03, y(7.03) + k, z], [12.7, y(12.7) + k, z], 0.036, 0.042, C.paint);
  for (const x of [7.05, 8.9, 10.82, 12.69])
    bar(out, 'metal', [x, y(x), z], [x, y(x) + 0.96, z], 0.048, 0.049, C.paint);
}
function make(out, stage) {
  const wrap = (fn) => (s, r, p, n, uv, c) => out[fn](s, r, p.map(transform), transform(n), uv, c);
  const dst = {
    addTriangle: wrap('addTriangle'),
    addQuad: wrap('addQuad'),
    addConvexPolygon: wrap('addConvexPolygon'),
  };
  ports(dst, stage);
  for (const [i, ring] of exterior.entries())
    wing(
      dst,
      ring,
      i,
      stage,
      (x) => deck(x) - 0.65,
      (x) => approach(x) - 0.34,
      false,
    );
  const topWest = (x) => deck(x) + 2.84,
    topEast = (x) => deck(x) + 3.33;
  wing(dst, upperWest, 4, stage, topWest, deck, true);
  wing(dst, upperEast, 7, stage, topEast, deck, true);
  trimRoof(dst, upperWest, topWest, stage, false);
  trimRoof(dst, upperEast, topEast, stage, false);
  if (stage > 0) {
    const eastDeck = [
      [27.54, 2.35],
      [35.11, 2.35],
      [38.41, 5.42],
      [48.36, 5.14],
      [51.5, 8.4],
      [43.6, 11.48],
      [36.25, 11.37],
      [27.54, 7.09],
    ];
    trimRoof(dst, eastDeck, deck, stage);
  }
  const head = [
    [40.19, -5.11],
    [45.75, -5.11],
    [48.2, -1.77],
    [46.51, 1.47],
    [41.29, 1.69],
    [38.49, -1.94],
  ];
  slab(
    dst,
    'clad',
    head,
    [],
    (x) => topEast(x) - 0.03,
    (x) => topEast(x) + 1.84,
    C.brick,
  );
  slab(
    dst,
    'concrete',
    head,
    [],
    (x) => topEast(x) + 1.84,
    (x) => topEast(x) + 2.002,
    C.trim,
  );
  if (stage >= 1) {
    slab(
      dst,
      'paving',
      rect(6.84, 12.07, 1.1, 4.02),
      [],
      (x) => approach(x) - 0.61,
      (x) => approach(x) + 0.102,
      C.paver,
    );
    publicEntry(dst, stage);
    stairs(dst, stage);
  }
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildStreet = (out) => make(out, 2);
export const buildCloseup = (out) => make(out, 3);
export const buildMaster = buildCloseup;
