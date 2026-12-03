import { createRequire } from 'node:module';
import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../rajabai-plan.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.95 },
  plinth: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.92 },
  carving: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'stone_basalt_raw', roughness: 0.88 },
  louvers: { slot: 'window', graph: 'wood_plain', roughness: 0.91 },
  dial: { slot: 'window', localRef: 'rajabai-opal-dial-and-tracery', roughness: 0.5 },
};
const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');
const sandstone = rgb('a6785c'),
  umber = rgb('8d604b'),
  pale = rgb('c7b69e'),
  chalk = rgb('e0d4bd');
const ash = rgb('918575'),
  basalt = rgb('746a59'),
  carv = rgb('b7a68c'),
  amber = rgb('8c604d');
const clear = rgb('d2e3e6'),
  glass = rgb('494e4a'),
  black = rgb('212528');
const {
  frame: { origin, along, across },
  rimGrade,
} = plan;
const u0 = 5.19,
  z0 = -5.34,
  carport = 9.5,
  first = 20.7264,
  second = 56.6928,
  top = 85.344;
const mix = (a, b, t) => a + (b - a) * t;
const tint = (c, k) => c.map((v) => v * k);
const shade = (u, v = 0) => ((71 * u + 97 * v + (v % 15) * 31 + 37) % 161) / 161;
const G = (u, z) => origin.map((v, i) => v + along[i] * u + across[i] * z);
const P = (u, z, y) => {
  const [x, w] = G(u, z);
  return [x, y, w];
};
const line = (u, z, dx, dz) =>
  facade(
    G(u, z),
    along.map((v, i) => v * dx + across[i] * dz),
  );
const plane = line(0, 0, 1, 0);
const box = (out, slot, a, b, c, d, y, h, color, bottom = false) =>
  fbox(out, slot, plane, a, b, y, h, c, d, color, { bottom });

function ring(w, d, corner = 0) {
  const x = u0,
    z = z0;
  if (!corner)
    return [
      [x - w, z - d],
      [x + w, z - d],
      [x + w, z + d],
      [x - w, z + d],
    ];
  return [
    [x - w + corner, z - d],
    [x + w - corner, z - d],
    [x + w, z - d + corner],
    [x + w, z + d - corner],
    [x + w - corner, z + d],
    [x - w + corner, z + d],
    [x - w, z + d - corner],
    [x - w, z - d + corner],
  ];
}
function courses(out, slot, levels, color, cap = false) {
  const rings = levels.map(([y, w, d, c = 0]) => ring(w, d, c).map((p) => P(...p, y)));
  for (let j = 0; j + 1 < rings.length; j++)
    for (let i = 0; i < rings[j].length; i++) {
      const k = (i + 1) % rings[j].length;
      quad4(
        out,
        slot,
        rings[j][i],
        rings[j + 1][i],
        rings[j + 1][k],
        rings[j][k],
        tint(color, 0.9 + 0.17 * shade(i, j)),
      );
    }
  if (cap) {
    const A = rings.at(-1);
    for (let i = 1; i + 1 < A.length; i++) tri(out, slot, A[0], A[i + 1], A[i], color);
  }
}
function rot(out, slot, u, z, layers, sides, color, bottom = false) {
  const A = layers.map(([y, r]) =>
    Array.from({ length: sides }, (_, i) => {
      const t = ((i + 0.5) * Math.PI * 2) / sides;
      return P(u + r * Math.cos(t), z + r * Math.sin(t), y);
    }),
  );
  for (let j = 1; j < A.length; j++)
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides;
      if (layers[j][1] === 0) tri(out, slot, A[j - 1][i], A[j][i], A[j - 1][k], color);
      else
        quad4(
          out,
          slot,
          A[j - 1][i],
          A[j][i],
          A[j][k],
          A[j - 1][k],
          tint(color, 0.91 + 0.13 * shade(i, j)),
        );
    }
  if (bottom)
    for (let j = 1; j < sides - 1; j++) tri(out, slot, A[0][0], A[0][j], A[0][j + 1], color);
}
function polygon(out, slot, F, points, depth, color) {
  const ears = earcut(points.flat());
  for (let i = 0; i < ears.length; i += 3) {
    const [a, b, c] = ears.slice(i, i + 3).map((j) => F.P(...points[j], depth));
    tri(out, slot, a, b, c, color);
  }
}
function bar(out, slot, F, a, b, w, depth, color) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    len = Math.hypot(dx, dy);
  if (len < 1e-7) return;
  const du = (-dy / len) * w * 0.5,
    dv = (dx / len) * w * 0.5;
  const X = F.P(a[0] + du, a[1] + dv, depth),
    Y = F.P(a[0] - du, a[1] - dv, depth);
  const Z = F.P(b[0] - du, b[1] - dv, depth),
    W = F.P(b[0] + du, b[1] + dv, depth);
  quad4(out, slot, X, Y, Z, W, color);
}
function follow(out, slot, F, path, width, depth, color) {
  for (let i = 1; i < path.length; i++)
    bar(out, slot, F, path[i - 1], path[i], width, depth, color);
}
function archPoints(x, y, w, h, segments) {
  const profile = [];
  const r = (h * h + w * w) / (2 * w);
  const a = Math.atan2(h, r - w);
  for (let i = 0; i <= segments; i++) {
    const t = mix(Math.PI, Math.PI - a, i / segments);
    profile.push([x + r - w + r * Math.cos(t), y + r * Math.sin(t)]);
  }
  for (let i = segments - 1; i >= 0; i--) profile.push([2 * x - profile[i][0], profile[i][1]]);
  return profile;
}
function aperture(out, F, mid, lo, spring, rise, half, depth, detail, fill = glass) {
  const n = detail === 3 ? 11 : detail === 2 ? 6 : 4;
  const arc = archPoints(mid, spring, half, rise, n);
  if (fill)
    polygon(
      out,
      'dial',
      F,
      [[mid - half, lo], [mid + half, lo], ...arc.slice().reverse()],
      depth - 0.048,
      fill,
    );
  follow(
    out,
    'trim',
    F,
    [[mid - half, lo], ...arc, [mid + half, lo]],
    detail === 3 ? 0.18 : 0.21,
    depth + 0.027,
    pale,
  );
  if (detail > 1) {
    const frame = archPoints(mid, spring - 0.012, half + 0.126, rise + 0.2, n);
    follow(
      out,
      'carving',
      F,
      [[mid - half - 0.126, lo - 0.09], ...frame, [mid + half + 0.126, lo - 0.09]],
      0.073,
      depth + 0.072,
      chalk,
    );
  }
  return arc;
}

function faces(w, d, corner = 0) {
  const list = ring(w, d, corner);
  // Traversing counter-clockwise in plan matches the facade helper’s outward normal.
  return list.map((p, i) => {
    const q = list[(i + 1) % list.length];
    const a = q.map((v, j) => (v + p[j]) * 0.5);
    const dir = p.map((v, j) => v - q[j]);
    return { F: line(...a, ...dir), width: Math.hypot(...dir), center: a };
  });
}

function entry(out, detail) {
  courses(
    out,
    'plinth',
    [
      [Math.min(...rimGrade) - 0.14, 4.22, 4.4],
      [0.21, 4.22, 4.4],
      [0.34, 4.17, 4.33],
      [0.51, 4.06, 4.23],
    ],
    ash,
    true,
  );
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const u = u0 + x * 3.13,
        v = z0 + z * 3.31;
      box(out, 'stone', u - 0.97, u + 0.97, v - 0.98, v + 0.98, 0.48, carport + 0.11, sandstone);
      if (detail > 0) {
        box(out, 'trim', u - 1.02, u + 1.02, v - 1.04, v + 1.04, 0.63, 1.04, pale);
        box(out, 'trim', u - 1.04, u + 1.04, v - 1.04, v + 1.04, 5.26, 5.59, carv);
      }
    }
  for (const [i, { F, width }] of faces(4.16, 4.35).entries()) {
    const half = width * 0.303,
      n = detail > 1 ? 9 : 4,
      spring = 5.3,
      rise = 2.97;
    const opening = archPoints(0, spring, half, rise, n);
    const left = opening[0][0],
      right = opening.at(-1)[0];
    const y = carport + 0.09;
    polygon(
      out,
      'stone',
      F,
      [
        [-width / 2, spring],
        [left, spring],
        ...opening.slice(1),
        [width / 2, spring],
        [width / 2, y],
        [-width / 2, y],
      ],
      0.012,
      sandstone,
    );
    if (detail === 0) continue;
    aperture(out, F, 0, 0.55, spring, rise, half, 0.038, detail, null);
    for (let j = 1; j < opening.length; j++) {
      const [a, b] = opening.slice(j - 1, j + 1);
      quad4(
        out,
        'trim',
        F.P(...a, 0.018),
        F.P(...b, 0.018),
        F.P(...b, -0.67),
        F.P(...a, -0.67),
        tint(ash, 0.9 + 0.18 * shade(j, i)),
      );
    }
    if (detail > 1) {
      const frame = archPoints(0, spring - 0.03, half + 0.24, rise + 0.38, n);
      follow(out, 'carving', F, frame, 0.11, 0.073, chalk);
      fbox(
        out,
        'trim',
        F,
        -half - 0.36,
        -half + 0.02,
        spring - 0.17,
        spring + 0.06,
        0.012,
        0.2,
        pale,
      );
      fbox(
        out,
        'trim',
        F,
        half - 0.02,
        half + 0.36,
        spring - 0.17,
        spring + 0.06,
        0.012,
        0.2,
        pale,
      );
    }
  }
  courses(
    out,
    'plinth',
    [
      [carport, 4.18, 4.37],
      [carport + 0.33, 4.18, 4.37],
      [carport + 0.45, 4.03, 4.27],
    ],
    carv,
  );
  courses(
    out,
    'stone',
    [
      [carport + 0.35, 4.01, 4.25],
      [first - 0.62, 4.02, 4.25],
    ],
    sandstone,
  );
  for (const [i, { F, width }] of faces(4.02, 4.25).entries()) {
    if (detail === 0) {
      const w = width * 0.24;
      polygon(
        out,
        'dial',
        F,
        [
          [-w, 10.9],
          [w, 10.9],
          [w, 15.9],
          [0, 18.73],
          [-w, 15.9],
        ],
        0.014,
        glass,
      );
      continue;
    }
    const half = width * 0.12;
    for (const u of [-width * 0.17, width * 0.17]) {
      aperture(
        out,
        F,
        u,
        10.51,
        15.14,
        3.23,
        half,
        0.066,
        detail,
        tint(glass, 0.9 + 0.13 * shade(i)),
      );
      if (detail > 1) bar(out, 'carving', F, [u, 10.5], [u, 16.1], 0.09, 0.132, pale);
    }
    if (detail === 3) {
      for (const s of [-1, 1])
        for (let j = 0; j < 9; j++) {
          const u = s * (1.22 + 0.15 * shade(i, j)),
            y = 10.61 + 0.89 * j;
          fbox(
            out,
            'trim',
            F,
            u - 0.046,
            u + 0.046,
            y,
            y + 0.57,
            0.01,
            0.094,
            tint(carv, 0.9 + 0.16 * shade(i, j + 14)),
          );
        }
    }
  }
}

function collar(out, detail, y, w, d, c) {
  const b =
    detail === 0
      ? [
          [y - 0.46, w - 0.12, d - 0.12, c],
          [y + 0.15, w, d, c],
          [y + 0.49, w - 0.17, d - 0.17, c],
        ]
      : [
          [y - 0.6, w - 0.24, d - 0.24, c],
          [y - 0.38, w - 0.16, d - 0.16, c],
          [y - 0.28, w - 0.16, d - 0.16, c],
          [y - 0.035, w + 0.03, d + 0.03, c],
          [y + 0.18, w + 0.03, d + 0.03, c],
          [y + 0.28, w - 0.05, d - 0.05, c],
          [y + 0.43, w - 0.15, d - 0.15, c],
        ];
  courses(out, 'trim', b, pale, true);
  if (detail < 2) return;
  for (const [j, { F, width }] of faces(w, d, c).entries()) {
    const n = Math.floor(width / (detail === 3 ? 0.49 : 0.75));
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) * width) / n - width * 0.5,
        k = detail === 3 ? 0.101 : 0.13;
      fbox(
        out,
        'carving',
        F,
        u - k,
        u + k,
        y - 0.57,
        y - 0.12,
        -0.21,
        0.022,
        tint(chalk, 0.86 + 0.22 * shade(i, j)),
      );
    }
  }
}

function disk(out, F, slot, u, y, R, depth, color, n, r = 0) {
  const pt = (r, i) =>
    F.P(u + r * Math.cos((i / n) * Math.PI * 2), y + r * Math.sin((i / n) * Math.PI * 2), depth);
  for (let i = 0; i < n; i++) {
    if (r === 0) tri(out, slot, F.P(u, y, depth), pt(R, i), pt(R, i + 1), color);
    else
      quad4(
        out,
        slot,
        pt(r, i),
        pt(R, i),
        pt(R, i + 1),
        pt(r, i + 1),
        tint(color, 0.94 + 0.13 * shade(i)),
      );
  }
}
function quartz(out, F, u, y, w, h, depth, detail, color) {
  const points = [];
  const n = detail === 3 ? 32 : detail === 2 ? 20 : 12;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI * 2;
    const r = 0.69 + 0.23 * Math.cos(4 * t);
    points.push([u + w * r * Math.cos(t), y + h * r * Math.sin(t)]);
  }
  follow(out, 'carving', F, points, 0.057, depth, color);
}

function roman(out, F, value, x, y, angle, w, h, depth) {
  const forms = {
    I: [
      [
        [0, -0.5],
        [0, 0.5],
      ],
    ],
    V: [
      [
        [-0.45, 0.5],
        [0, -0.5],
        [0.45, 0.5],
      ],
    ],
    X: [
      [
        [-0.45, -0.5],
        [0.45, 0.5],
      ],
      [
        [-0.45, 0.5],
        [0.45, -0.5],
      ],
    ],
  };
  for (let j = 0; j < value.length; j++) {
    const u = (j - (value.length - 1) * 0.5) * w * 0.67;
    const tr = ([a, b]) => [
      x + (a * w + u) * Math.sin(angle) + b * h * Math.cos(angle),
      y - (a * w + u) * Math.cos(angle) + b * h * Math.sin(angle),
    ];
    for (const stroke of forms[value[j]])
      follow(out, 'dial', F, stroke.map(tr), 0.047, depth, black);
  }
}
function clock(out, F, y, detail) {
  const n = detail === 0 ? 10 : detail === 1 ? 16 : detail === 2 ? 24 : 40;
  if (detail > 0) {
    const pediment = [
      [-2.04, y - 0.56],
      [-2.02, y + 1.35],
      [0, y + 5.22],
      [2.02, y + 1.35],
      [2.04, y - 0.56],
    ];
    polygon(out, 'stone', F, pediment, 0.083, umber);
    follow(out, 'carving', F, pediment.slice(0, 5), 0.143, 0.147, pale);
    if (detail > 1) {
      follow(
        out,
        'trim',
        F,
        [
          [-2.16, y + 0.61],
          [-2.16, y + 1.31],
          [0, y + 5.38],
          [2.16, y + 1.31],
          [2.16, y + 0.61],
        ],
        0.073,
        0.185,
        chalk,
      );
      disk(out, F, 'trim', 0, y + 3.22, 0.59, 0.165, pale, n, 0.488);
      disk(out, F, 'dial', 0, y + 3.22, 0.488, 0.151, tint(glass, 0.9), n);
      quartz(out, F, 0, y + 3.22, 0.46, 0.44, 0.2, detail, chalk);
      for (const sign of [-1, 1]) {
        disk(out, F, 'trim', sign * 0.61, y + 2.22, 0.145, 0.18, pale, 12, 0.096);
      }
    }
  }
  disk(out, F, 'carving', 0, y, 1.8, 0.192, pale, n, 1.53);
  if (detail === 3) {
    disk(out, F, 'trim', 0, y, 1.84, 0.239, carv, n, 1.742);
    for (let i = 0; i < 12; i++) {
      const t = ((i + 0.5) * Math.PI) / 6;
      quartz(out, F, Math.cos(t) * 1.714, y + Math.sin(t) * 1.714, 0.097, 0.097, 0.245, 1, chalk);
    }
  }
  disk(out, F, 'dial', 0, y, 1.57, 0.206, clear, n);
  if (detail > 0) disk(out, F, 'dial', 0, y, 1.44, 0.213, black, n, 1.402);
  if (detail > 1) disk(out, F, 'dial', 0, y, 1.06, 0.214, black, n, 1.028);
  const hours = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  for (let i = 0; i < 12; i++) {
    if (detail === 0 && i % 3) continue;
    const a = Math.PI / 2 - (i / 12) * Math.PI * 2,
      x = Math.cos(a),
      p = Math.sin(a);
    bar(out, 'dial', F, [x * 1.4, y + p * 1.4], [x * 1.51, y + p * 1.51], 0.055, 0.218, black);
    if (detail > 1) roman(out, F, hours[i], x * 1.211, y + p * 1.211, a, 0.132, 0.241, 0.219);
    if (detail === 3) {
      for (let j = 1; j < 5; j++) {
        const q = a - (j * Math.PI) / 30,
          xx = Math.cos(q),
          yy = Math.sin(q);
        bar(
          out,
          'dial',
          F,
          [xx * 1.44, y + yy * 1.44],
          [xx * 1.5, y + yy * 1.5],
          0.025,
          0.22,
          black,
        );
      }
    }
  }
  if (detail > 0) {
    fbox(out, 'trim', F, -2.14, 2.14, y - 2.65, y - 2.43, 0.036, 0.45, carv);
    if (detail > 1) {
      for (let i = 0; i < 13; i++) {
        const u = (i - 6) * 0.294;
        fbox(
          out,
          'trim',
          F,
          u - 0.054,
          u + 0.054,
          y - 3.04,
          y - 2.53,
          0.046,
          0.38,
          tint(pale, 0.9 + 0.14 * shade(i)),
        );
      }
    }
  }
  const hand = (a, r, s) =>
    bar(
      out,
      'dial',
      F,
      [0.12 * Math.cos(a - Math.PI), y + 0.12 * Math.sin(a - Math.PI)],
      [r * Math.cos(a), y + r * Math.sin(a)],
      s,
      0.225,
      black,
    );
  hand((Math.PI * 5) / 6, 0.91, 0.091);
  hand(Math.PI / 6, 1.28, 0.058);
  disk(out, F, 'dial', 0, y, 0.11, 0.232, black, 10);
}

function statue(out, u, z, y, size, detail, index) {
  const s = size,
    C = tint(carv, 0.88 + 0.22 * shade(index));
  box(
    out,
    'trim',
    u - 0.24 * s,
    u + 0.24 * s,
    z - 0.22 * s,
    z + 0.22 * s,
    y - 0.13,
    y + 0.04,
    pale,
  );
  rot(
    out,
    'carving',
    u,
    z,
    [
      [y + 0.015, 0.168 * s],
      [y + 0.34 * s, 0.207 * s],
      [y + 0.83 * s, 0.153 * s],
      [y + 1.13 * s, 0.227 * s],
      [y + 1.3 * s, 0.085 * s],
    ],
    detail === 3 ? 12 : 7,
    C,
  );
  rot(
    out,
    'carving',
    u,
    z,
    [
      [y + 1.26 * s, 0.093 * s],
      [y + 1.45 * s, 0.106 * s],
      [y + 1.58 * s, 0.098 * s],
      [y + 1.68 * s, 0],
    ],
    detail === 3 ? 9 : 6,
    tint(C, 1.08),
  );
  if (detail === 3) {
    for (const v of [-1, 1]) {
      rot(
        out,
        'trim',
        u + v * 0.17 * s,
        z + 0.04 * s,
        [
          [y + 0.79 * s, 0.047 * s],
          [y + 0.94 * s, 0.067 * s],
          [y + 1.23 * s, 0.075 * s],
          [y + 1.31 * s, 0],
        ],
        6,
        tint(C, 0.99),
      );
    }
  }
}

function shaft(out, detail) {
  const w = 3.95,
    d = 4.22,
    c = 1.05;
  collar(out, detail, first, 4.22, 4.45, 0.5);
  courses(
    out,
    'stone',
    [
      [first + 0.16, 4.08, 4.32, 0.48],
      [first + 2.03, w, d, c],
      [second - 0.36, w, d, c],
    ],
    sandstone,
  );
  const outs = faces(w, d, c);
  for (const [i, { F, width, center }] of outs.entries()) {
    const major = i % 2 === 0;
    if (major) {
      for (const y of [28.5, 38.22]) {
        const double = detail > 0;
        for (const a of double ? [-width * 0.23, width * 0.23] : [0]) {
          const half = double ? width * 0.173 : width * 0.31;
          if (detail === 0) {
            polygon(
              out,
              'dial',
              F,
              [
                [a - half, y - 4.6],
                [a + half, y - 4.6],
                [a + half, y + 0.54],
                [a, y + 3.01],
                [a - half, y + 0.54],
              ],
              0.014,
              glass,
            );
          } else aperture(out, F, a, y - 4.6, y + 0.54, 2.47, half, 0.059, detail);
          if (detail > 1) {
            aperture(
              out,
              F,
              a - half * 0.39,
              y - 4.53,
              y - 1.55,
              1.34,
              half * 0.35,
              0.101,
              detail,
              tint(glass, 0.93),
            );
            aperture(
              out,
              F,
              a + half * 0.39,
              y - 4.53,
              y - 1.55,
              1.34,
              half * 0.35,
              0.103,
              detail,
              tint(glass, 1.07),
            );
            quartz(out, F, a, y + 0.89, half * 0.54, half * 0.6, 0.125, detail, pale);
          }
          if (detail === 3) {
            fbox(
              out,
              'carving',
              F,
              a - half - 0.16,
              a + half + 0.16,
              y - 4.79,
              y - 4.57,
              -0.049,
              0.219,
              pale,
            );
          }
        }
      }
      clock(out, F, 49.1, detail);
    } else if (detail > 0) {
      fbox(out, 'trim', F, -0.09, 0.09, first + 0.54, second - 0.59, 0.01, 0.122, tint(carv, 0.92));
      if (detail > 1) {
        for (const y of [26.4, 41.4]) {
          const q = center.map((v, j) => mix(v, [u0, z0][j], 0.01));
          statue(out, ...q, y, 1.35, detail, i);
          aperture(
            out,
            F,
            0,
            y - 0.04,
            y + 1.76,
            0.62,
            width * 0.36,
            0.029,
            detail,
            tint(umber, 0.75),
          );
        }
      }
    }
  }
  collar(out, detail, 43.05, 4.06, 4.31, 1.03);
  collar(out, detail, second, 4.23, 4.48, 0.98);
  if (detail === 3) {
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        const u = u0 + s * 3.4,
          z = z0 + t * 3.67;
        rot(
          out,
          'stone',
          u,
          z,
          [
            [first + 0.44, 0.71],
            [first + 2.08, 0.76],
            [30.46, 0.69],
            [33.3, 0.74],
            [41.92, 0.71],
            [43.05, 0.77],
            [44.51, 0.69],
            [55.98, 0.77],
            [56.032, 0.77],
          ],
          12,
          tint(sandstone, 1.045),
        );
        for (const h of [first + 1.52, 30.58, 41.97, 55.92]) {
          rot(
            out,
            'trim',
            u,
            z,
            [
              [h - 0.1, 0.76],
              [h - 0.035, 0.82],
              [h + 0.18, 0.82],
              [h + 0.27, 0.76],
            ],
            12,
            tint(pale, 0.93 + 0.045 * shade(Math.round(h * 10))),
          );
        }
      }
  }
}

function lantern(out, detail) {
  const bw = 3.22,
    bd = 3.29,
    cut = 1.89,
    y = second + 0.33,
    end = 70.44;
  courses(
    out,
    'roof',
    [
      [y, bw, bd, cut],
      [end, bw, bd, cut],
    ],
    tint(basalt, 0.76),
  );
  const walls = faces(bw, bd, cut);
  for (const [i, { F, width }] of walls.entries()) {
    const h = 66.87,
      half = width * 0.38;
    const color = tint(amber, 0.86 + 0.21 * shade(i));
    if (detail === 0)
      polygon(
        out,
        'dial',
        F,
        [
          [-half, y + 0.52],
          [half, y + 0.52],
          [half, h],
          [0, h + 2.2],
          [-half, h],
        ],
        0.026,
        tint(black, 0.75),
      );
    else aperture(out, F, 0, y + 0.52, h, 2.2, half, 0.06, detail, tint(black, 0.75));
    if (detail > 0) {
      const rows = detail === 1 ? 7 : detail === 2 ? 11 : 16;
      for (let j = 0; j < rows; j++) {
        const y = second + 1.26 + (j * (h - second - 1.68)) / rows;
        fbox(
          out,
          'louvers',
          F,
          -half + 0.023,
          half - 0.023,
          y,
          y + 0.12,
          0.065,
          0.184,
          tint(color, 0.9 + 0.19 * shade(i, j)),
        );
      }
      bar(out, 'carving', F, [0, second + 1.13], [0, h + 0.032], 0.144, 0.195, pale);
      if (detail > 1) {
        quartz(out, F, 0, h + 0.86, half * 0.36, half * 0.55, 0.126, detail, pale);
        const f = [
          [-half - 0.16, h - 0.03],
          [0, end + 0.73],
          [half + 0.16, h - 0.03],
        ];
        follow(out, 'trim', F, f, 0.121, 0.148, pale);
        if (detail === 3) {
          for (const x of [-half - 0.11, half + 0.11]) {
            fbox(out, 'carving', F, x - 0.1, x + 0.1, h - 1.3, h + 0.38, 0.021, 0.19, carv);
          }
        }
      }
    }
  }
  for (const [i, p] of ring(bw, bd, cut).entries()) {
    if (detail === 0 && i % 2) continue;
    const q = p.map((v, j) => mix(v, [u0, z0][j], 0.034));
    rot(
      out,
      'trim',
      ...q,
      [
        [second + 0.24, 0.21],
        [end - 0.54, 0.173],
        [end + 0.1, 0.34],
        [end + 0.36, 0.18],
      ],
      detail === 3 ? 10 : detail === 2 ? 8 : 5,
      carv,
    );
    if (detail > 0) {
      const h = detail > 1 ? 2.23 : 1.42;
      rot(
        out,
        'carving',
        ...q,
        [
          [end + 0.18, 0.32],
          [end + 0.56, 0.267],
          [end + 0.81, 0.212],
          [end + h, 0.03],
        ],
        detail === 3 ? 12 : detail === 2 ? 7 : 5,
        pale,
      );
      if (detail > 1) statue(out, ...q, end + 1.2, 0.74, detail, i);
    }
  }
  const profile = [
    [end - 0.23, 2.96, 2.99, 1.71],
    [end + 0.9, 2.62, 2.68, 1.57],
    [77.35, 1.53, 1.57, 0.91],
    [82.16, 0.51, 0.52, 0.28],
    [84.28, 0.177, 0.186, 0.101],
  ];
  courses(out, 'roof', profile, basalt);
  if (detail > 0) {
    const count = detail === 3 ? 21 : detail === 2 ? 9 : 6;
    for (let j = 0; j < count; j++) {
      const t = (j + 0.36) / count;
      const Y = mix(end + 0.64, 83.96, t);
      const k = profile.findIndex((row) => row[0] > Y);
      const [a, b] = profile.slice(k - 1, k + 1);
      const v = (Y - a[0]) / (b[0] - a[0]);
      const radii = a.slice(1).map((p, l) => mix(p, b[l + 1], v));
      for (const [i, [u, z]] of ring(...radii).entries()) {
        if (detail === 1 && i % 2) continue;
        const h = 0.55 * (1 - t) + 0.18,
          r = 0.24 * (1 - t) + 0.065;
        rot(
          out,
          'carving',
          u,
          z,
          detail === 1
            ? [
                [Y, r],
                [Y + h, 0],
              ]
            : [
                [Y, r * 0.72],
                [Y + h * 0.42, r],
                [Y + h * 0.7, r * 0.81],
                [Y + h, 0],
              ],
          detail === 3 ? 8 : 5,
          tint(carv, 0.91 + 0.16 * shade(i, j)),
        );
      }
    }
  }
  rot(
    out,
    'trim',
    u0,
    z0,
    [
      [84.04, 0.21],
      [84.21, 0.29],
      [84.46, 0.2],
      [84.68, 0.27],
      [84.83, 0.21],
      [top - 0.13, 0.049],
      [top, 0],
    ],
    detail === 3 ? 12 : detail === 2 ? 8 : 5,
    pale,
  );
}

function build(out, detail) {
  entry(out, detail);
  shaft(out, detail);
  lantern(out, detail);
}
export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export function buildMaster(out) {
  buildCloseup(out);
}
