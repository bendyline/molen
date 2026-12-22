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
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  frame: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.9 },
  wear: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.92 },
  pavers: { slot: 'trim', graph: 'clay_fired', roughness: 0.96 },
  sash: { slot: 'trim', graph: 'wood_plain', roughness: 0.83 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.91 },
};
const coral = [0.505, 0.071, 0.054],
  shadow = [0.375, 0.046, 0.042],
  lime = [0.857, 0.816, 0.753];
const silt = [0.647, 0.59, 0.489],
  roof = [0.559, 0.548, 0.499],
  clay = [0.574, 0.325, 0.228];
const dark = [0.086, 0.091, 0.073],
  oak = [0.299, 0.202, 0.099],
  iron = [0.098, 0.201, 0.149];
const glass = [0.18, 0.222, 0.224],
  copper = [0.114, 0.219, 0.151];
const rnd = (i) => ((47 * i + 91 * (i % 13) + 43) % 127) / 126;
const tint = (c, f) => c.map((v) => v * f);
const mix = (a, b, t) => a + (b - a) * t;
const { offset, across, into } = site.frame;
const { width, floor, footprintUV, holesUV, sharedWallEdges } = site;
const eave = 9.42,
  courtyardY = 0.74,
  stoneDepth = 0.39;
const xz = (u, v) => [0, 1].map((i) => offset[i] + u * across[i] + v * into[i]);
const P = (u, y, v) => {
  const [x, z] = xz(u, v);
  return [x, floor + y, z];
};
const F = facade(offset, across);
const at = (f, [x, y], d) => f.P(x, floor + y, d);
const face = (a, b) => {
  const p = xz(...a),
    q = xz(...b);
  return facade(
    p,
    q.map((v, i) => v - p[i]),
  );
};
const pairs = (r) => r.map((p, i) => [p, r[(i + 1) % r.length]]);
const span = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const box = (out, s, f, a, b, c, d, e, g, t) =>
  fbox(out, s, f, a, b, floor + c, floor + d, e, g, t);
const rect = (x0, x1, y0, y1) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];
const arch = (x, w, low, shoulder, rise, n) => [
  [x - w / 2, low],
  [x + w / 2, low],
  ...Array.from({ length: n + 1 }, (_, i) => {
    const t = (Math.PI * i) / n;
    return [x + w * 0.5 * Math.cos(t), shoulder + rise * Math.sin(t)];
  }),
];

function plane(out, slot, rings, height, tone) {
  const points = rings.flat(),
    starts = [];
  let next = rings[0].length;
  for (const ring of rings.slice(1)) {
    starts.push(next);
    next += ring.length;
  }
  const q = earcut(points.flat(), starts);
  for (let i = 0; i < q.length; i += 3) {
    const a = q.slice(i, i + 3).map((j) => P(points[j][0], height, points[j][1]));
    tri(out, slot, ...a, tint(tone, 0.96 + rnd(i) * 0.065));
  }
}

function edgeWall(out, slot, a, b, low, high, c) {
  quad4(
    out,
    slot,
    P(a[0], low, a[1]),
    P(b[0], low, b[1]),
    P(b[0], high, b[1]),
    P(a[0], high, a[1]),
    c,
  );
}

function plate(out, f, rings, depth, c, slot = 'plaster') {
  const points = rings.flat(),
    starts = [];
  let next = rings[0].length;
  for (const ring of rings.slice(1)) {
    starts.push(next);
    next += ring.length;
  }
  const q = earcut(points.flat(), starts);
  for (let i = 0; i < q.length; i += 3) {
    const [a, b, c0] = q.slice(i, i + 3).map((j) => points[j]);
    tri(out, slot, at(f, a, 0), at(f, b, 0), at(f, c0, 0), c);
  }
  if (depth)
    for (const ring of rings.slice(1))
      for (const [a, b] of pairs(ring)) {
        quad4(
          out,
          'frame',
          at(f, a, 0),
          at(f, b, 0),
          at(f, b, -depth),
          at(f, a, -depth),
          tint(silt, 0.97),
        );
      }
}

function profile(out, mat, f, line, d, t, c) {
  for (let i = 0; i < line.length - 1; i++) {
    const [[a, b], [h, k]] = line.slice(i, i + 2),
      length = Math.hypot(h - a, k - b);
    const x = ((b - k) * t) / (length * 2),
      y = ((h - a) * t) / (length * 2);
    quad4(
      out,
      mat,
      at(f, [a + x, b + y], d),
      at(f, [a - x, b - y], d),
      at(f, [h - x, k - y], d),
      at(f, [h + x, k + y], d),
      c,
    );
  }
}

function window(out, f, x, low, high, w, detail, depth = 0.025) {
  const left = x - w * 0.5,
    right = x + w * 0.5;
  const back = rect(left, right, low, high);
  quad4(
    out,
    'sash',
    ...back.map((p) => at(f, p, depth)),
    tint(glass, 0.82 + rnd(Math.round(x * 3)) * 0.2),
  );
  const frame = rect(left - 0.083, right + 0.083, low - 0.09, high + 0.085);
  profile(out, 'frame', f, [...frame, frame[0]], 0.045, detail ? 0.13 : 0.17, lime);
  if (!detail) return;
  box(
    out,
    'frame',
    f,
    left - 0.16,
    right + 0.16,
    low - 0.12,
    low + 0.02,
    0.0,
    0.14,
    tint(lime, 0.96),
  );
  if (detail < 2) return;
  const muntinDepth = depth + 0.008;
  for (let i = 1; i < 5; i++) {
    const p = left + (w * i) / 5;
    profile(
      out,
      'sash',
      f,
      [
        [p, low],
        [p, high],
      ],
      muntinDepth,
      0.024,
      lime,
    );
  }
  for (let i = 1; i < 8; i++) {
    const p = mix(low, high, i / 8);
    profile(
      out,
      'sash',
      f,
      [
        [left, p],
        [right, p],
      ],
      muntinDepth,
      0.024,
      lime,
    );
  }
  profile(
    out,
    'frame',
    f,
    [
      [left, (low + high) / 2],
      [right, (low + high) / 2],
    ],
    muntinDepth + 0.002,
    0.053,
    lime,
  );
}

function frontage(out, detail) {
  const bays = Array.from({ length: 13 }, (_, i) => 2.53 + (i * (width - 5.2)) / 12);
  const high = bays.map((x) => rect(x - 0.94, x + 0.94, 5.75, 8.56));
  const low = bays.slice(0, -1).map((x) => rect(x - 0.72, x + 0.72, 1.02, 3.02));
  const upperBound = rect(0, width, -0.035, eave),
    gateX = bays.at(-1),
    steps = detail >= 2 ? 12 : 5;
  const gate = arch(gateX, 3.08, 0.015, 2.5, 1.17, steps);
  plate(out, F, [upperBound, gate, ...(detail >= 2 ? [...low, ...high] : [])], stoneDepth, coral);
  const edge = arch(gateX, 3.36, -0.014, 2.5, 1.28, steps);
  profile(out, 'frame', F, edge.slice(1).concat([edge[0]]), 0.13, 0.22, lime);
  box(out, 'plaster', F, gateX - 1.76, gateX - 1.46, 0, 3.08, -2.45, 0, tint(coral, 0.84));
  box(out, 'plaster', F, gateX + 1.46, gateX + 1.76, 0, 3.08, -2.45, 0, tint(coral, 0.87));
  box(out, 'sash', F, gateX - 1.54, gateX + 1.54, -0.01, 4.03, -2.53, -2.45, dark);
  for (const x of bays) window(out, F, x, 5.75, 8.56, 1.88, detail, detail >= 2 ? -0.44 : 0.015);
  for (const x of bays.slice(0, -1))
    window(out, F, x, 1.02, 3.02, 1.44, detail, detail >= 2 ? -0.44 : 0.015);
  for (const [a, b, d] of [
    [9.02, 9.19, 0.16],
    [9.18, 9.43, 0.3],
    [9.41, 9.54, 0.25],
  ])
    box(out, 'frame', F, -0.05, width + 0.06, a, b, 0, d, lime);
  for (const [a, b] of [
    [0, gateX - 1.61],
    [gateX + 1.62, width],
  ])
    box(out, 'frame', F, a, b, -0.03, 0.51, 0, 0.14, tint(lime, 0.92));
  for (const x of [0.24, width - 0.25]) {
    box(out, 'frame', F, x - 0.17, x + 0.17, 0.12, eave - 0.09, 0, 0.1, lime);
    box(out, 'frame', F, x - 0.24, x + 0.24, eave - 0.27, eave + 0.05, 0, 0.21, lime);
  }
  if (!detail) return;
  const podiumY = -0.13,
    promenade = 0.95;
  box(
    out,
    'plaster',
    F,
    0.18,
    width - 2.53,
    podiumY,
    podiumY + 0.45,
    promenade - 0.12,
    promenade + 0.12,
    coral,
  );
  box(
    out,
    'frame',
    F,
    0.15,
    width - 2.53,
    podiumY + 0.36,
    podiumY + 0.45,
    promenade - 0.15,
    promenade + 0.15,
    silt,
  );
  for (const [y, h] of [
    [0.43, 0.047],
    [1.03, 0.055],
  ])
    box(
      out,
      'iron',
      F,
      0.18,
      width - 2.53,
      podiumY + y,
      podiumY + y + h,
      promenade - 0.021,
      promenade + 0.02,
      iron,
    );
  const count = detail === 1 ? 25 : detail === 2 ? 88 : 133;
  for (let i = 0; i <= count; i++) {
    const x = mix(0.35, width - 2.75, i / count),
      large = i % Math.ceil(count / 12) === 0;
    const w = large ? 0.045 : 0.012;
    const p = rect(x - w, x + w, 0.285, large ? 0.99 : 0.93);
    quad4(out, 'iron', ...p.map((p) => at(F, p, promenade + 0.023)), iron);
    if (detail >= 2)
      tri(
        out,
        'iron',
        at(F, [x - w * 1.7, 0.92], promenade + 0.023),
        at(F, [x + w * 1.7, 0.92], promenade + 0.023),
        at(F, [x, 1.06], promenade + 0.023),
        iron,
      );
  }
}

function roofs(out, detail) {
  plane(out, 'roof', [footprintUV, ...holesUV], eave, tint(roof, 0.91));
  const row = [
    [
      [0.26, 9.5, 0.24],
      [width - 0.35, 9.5, 0.24],
      [width - 4.2, 11.02, 5.1],
      [4.16, 11.02, 5.1],
    ],
    [
      [4.16, 11.02, 5.1],
      [width - 4.2, 11.02, 5.1],
      [width - 0.38, 9.5, 10.82],
      [1.15, 9.5, 10.82],
    ],
  ];
  for (const [i, ring] of row.entries())
    quad4(out, 'roof', ...ring.map((p) => P(...p)), tint(roof, 0.93 + i * 0.12));
  for (const [a, b, c] of [
    [
      [0.26, 9.5, 0.24],
      [1.15, 9.5, 10.82],
      [4.16, 11.02, 5.1],
    ],
    [
      [width - 0.35, 9.5, 0.24],
      [width - 0.38, 9.5, 10.82],
      [width - 4.2, 11.02, 5.1],
    ],
  ]) {
    tri(out, 'roof', P(...a), P(...b), P(...c), tint(roof, 0.92));
  }
  if (detail >= 2)
    for (let i = 1; i < 64; i++) {
      const t = i / 64,
        x = mix(0.27, width - 0.36, t),
        ridge = mix(4.17, width - 4.21, t);
      quad4(
        out,
        'roof',
        P(x - 0.028, 9.513, 0.25),
        P(x + 0.028, 9.513, 0.25),
        P(ridge + 0.028, 11.033, 5.09),
        P(ridge - 0.028, 11.033, 5.09),
        tint(roof, 0.77 + 0.18 * rnd(i)),
      );
    }
}

function exterior(out, detail) {
  plane(out, 'wear', [footprintUV, ...holesUV], 0.025, silt);
  for (const [i, [a, b]] of pairs(footprintUV).entries()) {
    edgeWall(out, 'wear', a, b, -2.68, 0.02, tint(silt, 0.77 + 0.13 * rnd(i)));
    if (i === 12) continue;
    const f = face(a, b),
      w = span(a, b);
    if (w < 4 || !detail || sharedWallEdges.includes(i)) {
      edgeWall(out, 'plaster', a, b, 0.01, eave, tint(coral, 0.83 + 0.15 * rnd(i + 4)));
      continue;
    }
    const n = Math.round(w / 5.3),
      spots = Array.from({ length: n }, (_, j) => (w * (j + 1)) / (n + 1));
    const tintWall = tint(coral, 0.82 + 0.15 * rnd(i + 4));
    const holes = detail >= 2 ? spots.map((u) => rect(u - 0.63, u + 0.63, 5.58, 7.88)) : [];
    plate(out, f, [rect(0, w, 0.01, eave), ...holes], 0.32, tintWall);
    for (const u of spots) window(out, f, u, 5.58, 7.88, 1.26, detail, detail >= 2 ? -0.36 : 0.014);
    box(out, 'frame', f, 0, w, eave - 0.26, eave + 0.04, 0, 0.14, tint(lime, 0.94));
  }
}

function scroll(out, f, x, y, d, size) {
  for (const sign of [-1, 1]) {
    const path = Array.from({ length: 12 }, (_, i) => {
      const t = i / 11,
        θ = 2.55 * Math.PI * t,
        r = size * (1.0 - t) * 0.81 + 0.008;
      return [x + sign * (r * Math.cos(θ) + size * 0.72), y + r * Math.sin(θ)];
    });
    profile(out, 'iron', f, path, d, 0.03, iron);
  }
}

function terrazzoStairs(out, f, w, detail) {
  const mid = w / 2,
    hh = 4.81,
    low = courtyardY,
    landing = 2.68,
    segment = 6.3;
  const n = detail >= 2 ? 13 : detail ? 7 : 4;
  const flight = (x0, x1, y0, y1, d0, d1) => {
    for (let i = 0; i < n; i++) {
      const a = mix(x0, x1, i / n),
        b = mix(x0, x1, (i + 1) / n),
        y = mix(y0, y1, (i + 1) / n);
      box(
        out,
        'plaster',
        f,
        Math.min(a, b),
        Math.max(a, b),
        low - 0.19,
        y - 0.08,
        d0,
        d1,
        tint(shadow, 0.94 + 0.09 * rnd(i)),
      );
      box(
        out,
        'pavers',
        f,
        Math.min(a, b),
        Math.max(a, b),
        y - 0.09,
        y,
        d0 - 0.03,
        d1 + 0.03,
        tint(clay, 0.81 + rnd(i + 3) * 0.14),
      );
    }
    profile(
      out,
      'iron',
      f,
      [
        [x0, y0 + 0.89],
        [x1, y1 + 0.89],
      ],
      d1 + 0.027,
      0.07,
      iron,
    );
    profile(
      out,
      'iron',
      f,
      [
        [x0, y0 + 0.12],
        [x1, y1 + 0.12],
      ],
      d1 + 0.027,
      0.039,
      iron,
    );
    const posts = detail >= 2 ? 10 : 4;
    for (let i = 0; i <= posts; i++) {
      const t = i / posts,
        x = mix(x0, x1, t),
        y = mix(y0, y1, t);
      box(out, 'iron', f, x - 0.022, x + 0.022, y + 0.15, y + 0.87, d1 - 0.031, d1 + 0.034, iron);
      if (detail >= 3 && i < posts)
        scroll(out, f, x + ((x1 - x0) / posts) * 0.5, y + 0.46, d1 + 0.045, 0.22);
    }
  };
  for (const sign of [-1, 1]) {
    const start = mid + sign * 1.32,
      turn = mid + sign * segment;
    flight(start, turn, low, landing, 2.93, 4.13);
    flight(turn, start, landing, hh, 0.38, 1.84);
    box(out, 'plaster', f, turn - 0.66, turn + 0.66, low - 0.1, landing, 0.36, 4.16, shadow);
    box(out, 'frame', f, turn - 0.68, turn + 0.68, landing - 0.09, landing + 0.01, 0.33, 4.2, silt);
    if (detail >= 2) {
      box(out, 'frame', f, start - 0.23, start + 0.23, low, low + 0.92, 3.89, 4.36, lime);
      box(out, 'iron', f, start - 0.09, start + 0.09, low + 0.92, low + 1.93, 4.02, 4.19, copper);
      box(out, 'iron', f, start - 0.17, start + 0.17, low + 1.87, low + 2.17, 3.99, 4.22, iron);
    }
  }
  box(out, 'frame', f, mid - 1.38, mid + 1.38, hh - 0.19, hh + 0.012, 0.34, 1.91, lime);
  if (detail) {
    box(out, 'iron', f, mid - 1.42, mid + 1.42, hh + 0.81, hh + 0.88, 1.83, 1.91, iron);
    for (let i = 0; i <= 8; i++) {
      const u = mix(mid - 1.36, mid + 1.36, i / 8);
      box(out, 'iron', f, u - 0.02, u + 0.02, hh, hh + 0.85, 1.83, 1.9, iron);
      if (detail >= 3 && i < 8) scroll(out, f, u + 0.17, hh + 0.43, 1.91, 0.145);
    }
  }
}

function courtyard(out, detail) {
  const [large, small] = holesUV;
  plane(out, 'pavers', [large], courtyardY, clay);
  plane(out, 'wear', [small], courtyardY + 0.16, silt);
  if (detail >= 2) {
    const at = (u, v) =>
      P(
        mix(mix(large[0][0], large[3][0], u), mix(large[1][0], large[2][0], u), v),
        courtyardY + 0.004,
        mix(mix(large[0][1], large[3][1], u), mix(large[1][1], large[2][1], u), v),
      );
    for (let i = 1; i < 26; i++) {
      const t = i / 26,
        s = t + 0.0017;
      quad4(out, 'pavers', at(t, 0), at(s, 0), at(s, 1), at(t, 1), tint(clay, 0.76));
      quad4(out, 'pavers', at(0, t), at(1, t), at(1, s), at(0, s), tint(clay, 0.81));
    }
  }
  for (const [a, b] of pairs(small)) edgeWall(out, 'plaster', a, b, 0.6, eave, tint(coral, 0.89));
  for (const [i, [a, b]] of pairs(large).entries()) {
    const f = face(a, b),
      w = span(a, b),
      stairs = i === 3;
    const low = courtyardY,
      positions = [0.155, 0.38, 0.62, 0.845].map((j) => j * w);
    if (!detail) {
      edgeWall(out, 'plaster', a, b, low, eave, tint(coral, 0.85));
      for (const x of positions) {
        const shape = rect(x - 0.76, x + 0.76, low + 0.14, low + 2.56);
        quad4(out, 'sash', ...shape.map((p) => at(f, p, 0.01)), dark);
      }
      if (stairs) {
        for (const sign of [-1, 1]) {
          const x = w / 2 + sign * 1.3,
            y = w / 2 + sign * 6.2;
          quad4(
            out,
            'pavers',
            at(f, [x, 4.81], 0.37),
            at(f, [y, 2.68], 0.37),
            at(f, [y, 2.68], 1.87),
            at(f, [x, 4.81], 1.87),
            clay,
          );
          quad4(
            out,
            'pavers',
            at(f, [x, low], 2.96),
            at(f, [y, 2.68], 2.96),
            at(f, [y, 2.68], 4.12),
            at(f, [x, low], 4.12),
            clay,
          );
        }
        box(out, 'frame', f, w / 2 - 1.38, w / 2 + 1.38, 4.62, 4.82, 0.3, 1.91, lime);
      }
      continue;
    }
    const door = rect(w / 2 - 0.89, w / 2 + 0.89, 4.81, 7.33);
    const arches = stairs
      ? [arch(w / 2, 2.0, low + 0.016, 2.15, 1.03, detail >= 2 ? 9 : 5)]
      : positions.map((x) => arch(x, 2.6, low + 0.016, 2.26, 0.99, detail >= 2 ? 8 : 5));
    const upper = stairs ? [2.6, w - 2.6] : positions;
    const upperHoles = detail >= 2 ? upper.map((x) => rect(x - 0.75, x + 0.75, 5.33, 7.79)) : [];
    if (stairs) {
      const edge = [
        [0, low],
        [w, low],
        [w, eave],
        [w / 2, eave + 1.75],
        [0, eave],
      ];
      plate(out, f, [edge, ...arches, ...upperHoles, door], 0.49, tint(coral, 0.87));
    } else {
      plate(out, f, [rect(0, w, low, 3.55), ...arches], 0.49, tint(lime, 0.87), 'frame');
      plate(out, f, [rect(0, w, 3.55, eave), ...upperHoles], 0.49, tint(coral, 0.87));
    }
    for (const h of arches) {
      profile(out, 'frame', f, h.slice(1).concat([h[0]]), 0.085, 0.19, lime);
      const x = (h[0][0] + h[1][0]) / 2;
      box(out, 'plaster', f, x - 1.45, x - 1.3, low, 3.57, -1.65, -0.018, tint(coral, 0.82));
      box(out, 'sash', f, h[0][0], h[1][0], low + 0.01, 3.3, -1.68, -1.65, tint(dark, 0.81));
    }
    box(out, 'frame', f, 0, w, 3.47, 3.71, 0, 0.14, lime);
    box(out, 'frame', f, 0, w, eave - 0.24, eave + 0.06, 0, 0.16, lime);
    for (const x of upper) window(out, f, x, 5.33, 7.79, 1.5, detail, detail >= 2 ? -0.53 : 0.014);
    if (!stairs) continue;
    terrazzoStairs(out, f, w, detail);
    box(out, 'sash', f, w / 2 - 0.89, w / 2 + 0.89, 4.81, 7.33, -0.55, -0.51, oak);
    profile(out, 'frame', f, [...door, door[0]], 0.1, 0.18, lime);
    profile(
      out,
      'frame',
      f,
      [
        [0, eave],
        [w / 2, eave + 1.75],
        [w, eave],
      ],
      0.12,
      0.21,
      lime,
    );
    box(out, 'frame', f, w / 2 - 0.7, w / 2 + 0.7, 7.53, 8.13, 0, 0.14, lime);
    if (detail >= 2) {
      for (const u of [w / 2 - 1.31, w / 2 + 1.31]) {
        box(out, 'frame', f, u - 0.18, u + 0.18, 4.84, 8.33, 0, 0.18, lime);
        box(out, 'frame', f, u - 0.28, u + 0.28, 8.24, 8.58, 0, 0.26, lime);
        for (let j = -2; j <= 2; j++)
          profile(
            out,
            'frame',
            f,
            [
              [u + j * 0.053, 5.15],
              [u + j * 0.053, 8.21],
            ],
            0.181,
            0.018,
            tint(silt, 0.98),
          );
      }
      const crest = [
        [w / 2 - 0.34, 10.12],
        [w / 2 + 0.34, 10.12],
        [w / 2 + 0.29, 9.73],
        [w / 2, 9.52],
        [w / 2 - 0.26, 9.73],
      ];
      profile(out, 'frame', f, [...crest, crest[0]], 0.043, 0.11, lime);
    }
  }
}

function weather(out, detail) {
  if (detail < 2) return;
  for (let i = 0; i < 111; i++) {
    const x = 0.6 + (width - 3) * rnd(i * 7 + 4),
      y = 1.0 + 3.86 * rnd(i * 17 + 8),
      s = 0.04 + 0.17 * rnd(i + 48);
    const bay = 2.53 + Math.round(((x - 2.53) * 12) / (width - 5.2)) * ((width - 5.2) / 12);
    if (Math.abs(x - bay) < 0.89 && y < 3.15) continue;
    const [a, b, c, d] = [
      [x - s, y],
      [x - s * 0.31, y - 0.31 * s],
      [x + s, y - 0.07 * s],
      [x + 0.19 * s, y + 0.82 * s],
    ].map((p) => at(F, p, 0.011));
    quad4(
      out,
      'wear',
      a,
      b,
      c,
      d,
      i % 5 === 0 ? tint(silt, 0.78) : tint(shadow, 1.06 + 0.19 * rnd(i)),
    );
  }
}

function build(out, detail) {
  exterior(out, detail);
  roofs(out, detail);
  frontage(out, detail);
  courtyard(out, detail);
  weather(out, detail);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -2 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
