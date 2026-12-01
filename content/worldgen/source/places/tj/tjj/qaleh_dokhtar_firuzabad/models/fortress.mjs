import { createRequire } from 'node:module';
import {
  facade,
  fbox,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const { default: earcut } = require('earcut');
export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  dress: { slot: 'trim', graph: 'stone_limestone', roughness: 0.91 },
  footing: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.98 },
  recess: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.97 },
  court: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.99 },
};
const bands = ['a8997b', 'b3a283', 'a59577', 'b9a789', 'ac9e81', 'a28e70', 'baab8c', 'a18e72'].map(
  rgb,
);
const archStone = ['c1ae8b', 'b5a181', 'bba786', 'bda987', 'ad997a'].map(rgb);
const terrace = rgb('a99b7a'),
  dressed = rgb('bbac8a'),
  shade = rgb('746952'),
  rock = rgb('a89572');
const { origin, mainAt, along, across, metresPerPlanUnit: m } = site.plan;
const P = ([x, z]) =>
  origin.map((q, i) => q + along[i] * (x - mainAt[0]) * m + across[i] * (z - mainAt[1]) * m);
const V = (point, y) => [point[0], y, point[1]];
const { lower, middle, upper } = site.sections;
const low = lower.ground,
  mid = middle.ground,
  top = upper.ground;
const step = site.gradeSamples.size / (site.gradeSamples.resolution - 1);
function terrain([x, z]) {
  const { origin, resolution, relative } = site.gradeSamples;
  const a = (x - origin[0]) / step,
    b = (z - origin[1]) / step,
    i = Math.floor(a),
    j = Math.floor(b),
    u = a - i,
    v = b - j;
  const at = (x, z) => relative[x + z * resolution];
  return (
    (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) +
    (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v
  );
}
const mix = (a, b, t) => a + (b - a) * t;
const mix2 = (a, b, t) => a.map((x, i) => mix(x, b[i], t));

function cap(out, role, ring, grade, color) {
  const ix = earcut(ring.flat());
  for (let i = 0; i < ix.length; i += 3) {
    const [a, b, c] = ix.slice(i, i + 3).map((k) => ring[k]);
    const sign = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(sign) < 0.0001) continue;
    tri(out, role, ...(sign < 0 ? [a, b, c] : [a, c, b]).map((p) => V(p, grade(p))), color);
  }
}

function masonry(out, F, len, y0, y1, row, seed, thickness, tier) {
  const n = Math.max(1, Math.round(len / (tier > 2 ? 1.12 : 2.18)));
  for (let j = 0; j < n; j++) {
    const x0 = (j * len) / n + 0.009,
      x1 = ((j + 1) * len) / n - 0.016;
    const a = (j * 11 + row * 3 + seed * 7) % 9,
      b = (j * 7 + row * 13 + seed) % 7;
    const zl = thickness + 0.018 + a * 0.002,
      za = y0 + 0.011 + b * 0.01,
      zb = y1 - 0.013 - a * 0.006;
    quad4(
      out,
      'rubble',
      F.P(x0, za, zl),
      F.P(x1, za, zl),
      F.P(x1, zb, zl),
      F.P(x0, zb, zl),
      bands[(a + b + seed) % bands.length],
    );
  }
}

function wall(out, a, b, floor, width, h0, h1, tier, seed, detail = true) {
  const F = wallFace(P(a), P(b));
  if (F.length < 0.09) return;
  const N = tier === 0 ? 1 : Math.max(1, Math.ceil(F.length / (tier === 1 ? 8 : 4.9)));
  const thick = width * 0.5;
  for (let i = 0; i < N; i++) {
    const u0 = (i * F.length) / N,
      u1 = ((i + 1) * F.length) / N;
    const A = F.P(u0, 0),
      B = F.P(u1, 0);
    const y0 = Math.min(floor - 0.28, terrain([A[0], A[2]]) - 0.74),
      y1 = Math.min(floor - 0.28, terrain([B[0], B[2]]) - 0.74);
    const H0 = floor + mix(h0, h1, i / N),
      H1 = floor + mix(h0, h1, (i + 1) / N);
    const tint = bands[(seed + i) % bands.length];
    quad4(
      out,
      'rubble',
      F.P(u0, y0, thick),
      F.P(u1, y1, thick),
      F.P(u1, H1, thick),
      F.P(u0, H0, thick),
      tint,
    );
    quad4(
      out,
      'rubble',
      F.P(u1, y1, -thick),
      F.P(u0, y0, -thick),
      F.P(u0, H0, -thick),
      F.P(u1, H1, -thick),
      tint,
    );
    quad4(
      out,
      'dress',
      F.P(u0, H0, thick),
      F.P(u1, H1, thick),
      F.P(u1, H1, -thick),
      F.P(u0, H0, -thick),
      archStone[(seed + i) % archStone.length],
    );
    if (i === 0)
      quad4(
        out,
        'rubble',
        F.P(u0, y0, -thick),
        F.P(u0, y0, thick),
        F.P(u0, H0, thick),
        F.P(u0, H0, -thick),
        tint,
      );
    if (i === N - 1)
      quad4(
        out,
        'rubble',
        F.P(u1, y1, thick),
        F.P(u1, y1, -thick),
        F.P(u1, H1, -thick),
        F.P(u1, H1, thick),
        tint,
      );
    if (tier < 2 || !detail || u1 - u0 < 0.35) continue;
    const start = Math.max(Math.min(y0, y1) + 0.08, Math.max(y0, y1) - 1.54),
      end = Math.min(H0, H1) - 0.05;
    const n = Math.max(0, Math.floor((end - start) / (tier > 2 ? 0.46 : 0.67)));
    const face = facade([A[0], A[2]], F.along);
    for (let row = 0; row < n; row++)
      masonry(
        out,
        face,
        u1 - u0,
        mix(start, end, row / n),
        mix(start, end, (row + 1) / n),
        row,
        seed + i,
        thick,
        tier,
      );
  }
}

function court(out, box, floor, tier, grade) {
  const [a, b, c, d] = box;
  const ring = outwardRing(
    [
      [a, b],
      [c, b],
      [c, d],
      [a, d],
    ].map(P),
  );
  const height = (p) => (grade ? grade(p) : Math.max(floor, terrain(p) + 0.07));
  if (tier > 0) {
    // Small floor cells track the modest relief of the exposed historical terrace surface.
    const nx = Math.ceil((c - a) / 33),
      nz = Math.ceil((d - b) / 33);
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const u = mix(a, c, i / nx),
          v = mix(a, c, (i + 1) / nx),
          w = mix(b, d, j / nz),
          z = mix(b, d, (j + 1) / nz);
        const [A, B, C, D] = [
          [u, w],
          [u, z],
          [v, z],
          [v, w],
        ]
          .map(P)
          .map((p) => V(p, height(p)));
        const tint = bands[(i * 5 + j * 3 + 2) % bands.length];
        tri(out, 'court', A, B, C, tint);
        tri(out, 'court', A, C, D, tint);
      }
  } else cap(out, 'court', ring, height, terrace);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    quad4(
      out,
      'footing',
      V(a, Math.min(height(a) - 0.08, terrain(a) - 0.55)),
      V(b, Math.min(height(b) - 0.08, terrain(b) - 0.55)),
      V(b, height(b)),
      V(a, height(a)),
      rock,
    );
  }
}

function barrier(out, pts, grade, width, tier, seed) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [x, z, h] = pts[i],
      [xx, zz, hh] = pts[i + 1];
    wall(out, [x, z], [xx, zz], grade, width, h, hh, tier, seed + i, i % 2 === 0 || tier > 2);
  }
}

function staggeredStair(out, start, end, width, lo, hi, tier) {
  const a = P(start),
    b = P(end),
    D = wallFace(a, b);
  const steps = tier === 0 ? 1 : Math.ceil((hi - lo) / 0.19);
  for (let i = 0; i < steps; i++) {
    const u0 = (i * D.length) / steps,
      u1 = ((i + 1) * D.length) / steps;
    const y = lo + ((hi - lo) * (i + 1)) / steps;
    const under = i === 0 ? lo : lo + ((hi - lo) * i) / steps;
    quad4(
      out,
      'dress',
      D.P(u0, y, width * 0.5),
      D.P(u1, y, width * 0.5),
      D.P(u1, y, -width * 0.5),
      D.P(u0, y, -width * 0.5),
      archStone[i % archStone.length],
    );
    quad4(
      out,
      'rubble',
      D.P(u0, under, -width * 0.5),
      D.P(u0, under, width * 0.5),
      D.P(u0, y, width * 0.5),
      D.P(u0, y, -width * 0.5),
      bands[i % bands.length],
    );
    if (tier > 1) {
      quad4(
        out,
        'rubble',
        D.P(u0, lo, width * 0.5),
        D.P(u1, lo, width * 0.5),
        D.P(u1, y, width * 0.5),
        D.P(u0, y, width * 0.5),
        rock,
      );
      quad4(
        out,
        'rubble',
        D.P(u1, lo, -width * 0.5),
        D.P(u0, lo, -width * 0.5),
        D.P(u0, y, -width * 0.5),
        D.P(u1, y, -width * 0.5),
        rock,
      );
    }
  }
}

function openVault(out, from, to, width, hallWidth, floor, spring, rise, wallHeight, tier, seed) {
  const A = P(from),
    B = P(to),
    dx = B[0] - A[0],
    dz = B[1] - A[1],
    depth = Math.hypot(dx, dz);
  const side = [-dz / depth, dx / depth],
    front = facade(A, side),
    back = facade(
      B,
      side.map((v) => -v),
    );
  const half = width * 0.5,
    outer = hallWidth * 0.5;
  const samples = tier === 0 ? 3 : tier === 1 ? 6 : tier === 2 ? 9 : 14;
  const arc = pointedArch(half, rise, samples);
  const wideArc = pointedArch(half + 0.44, rise + 0.53, samples);
  const ashlar = bands[seed % bands.length];
  for (const F of [front, back]) {
    for (const [a, b] of [
      [-outer, -half],
      [half, outer],
    ]) {
      fbox(out, 'rubble', F, a, b, floor - 1.17, floor + wallHeight, -0.22, 0.11, ashlar);
      if (tier > 1) {
        const s = (a + b) * 0.5;
        fbox(
          out,
          'recess',
          F,
          s - 0.42,
          s + 0.42,
          floor + 1.05,
          floor + spring * 0.77,
          0.111,
          0.124,
          shade,
        );
        fbox(out, 'dress', F, s - 0.52, s + 0.52, floor + 0.91, floor + 1.06, 0.101, 0.21, dressed);
      }
    }
    for (let i = 0; i < arc.length - 1; i++) {
      const [u, v] = arc[i],
        [s, t] = arc[i + 1];
      const ya = floor + spring + v,
        yb = floor + spring + t;
      const jagA = wallHeight + (Math.cos(i * 0.77 + seed) + Math.sin(i * 1.66)) * 0.19;
      const jagB = wallHeight + (Math.cos((i + 1) * 0.77 + seed) + Math.sin((i + 1) * 1.66)) * 0.19;
      quad4(
        out,
        'rubble',
        F.P(u, ya, 0.095),
        F.P(s, yb, 0.095),
        F.P(s, floor + jagB, 0.095),
        F.P(u, floor + jagA, 0.095),
        ashlar,
      );
      const [q, r] = wideArc[i],
        [w, x] = wideArc[i + 1];
      quad4(
        out,
        'dress',
        F.P(u, ya, 0.13),
        F.P(s, yb, 0.13),
        F.P(w, floor + spring + x, 0.13),
        F.P(q, floor + spring + r, 0.13),
        archStone[(i + seed) % archStone.length],
      );
      quad4(
        out,
        'recess',
        F.P(u, ya, 0.131),
        F.P(u, ya, -0.068),
        F.P(s, yb, -0.068),
        F.P(s, yb, 0.131),
        archStone[(i + seed) % archStone.length],
      );
    }
  }
  for (let i = 0; i < arc.length - 1; i++) {
    const [a, b] = arc[i],
      [c, d] = arc[i + 1];
    const u = floor + spring + b,
      v = floor + spring + d;
    quad4(
      out,
      'recess',
      front.P(a, u, 0),
      front.P(a, u, -depth),
      front.P(c, v, -depth),
      front.P(c, v, 0),
      archStone[Math.floor(i / 3) % archStone.length],
    );
  }
  for (const sign of [-1, 1]) {
    const s = sign * half,
      floor0 = floor - 0.61;
    const q = [
      front.P(s, floor0, 0),
      front.P(s, floor0, -depth),
      front.P(s, floor + spring, -depth),
      front.P(s, floor + spring, 0),
    ];
    quad4(out, 'recess', ...(sign < 0 ? q : q.slice().reverse()), terrace);
    const p = sign * outer;
    const side = [
      front.P(p, floor0, -depth),
      front.P(p, floor0, 0),
      front.P(p, floor + wallHeight, 0),
      front.P(p, floor + wallHeight, -depth),
    ];
    quad4(out, 'rubble', ...(sign < 0 ? side : side.slice().reverse()), bands[seed % bands.length]);
  }
  fbox(
    out,
    'rubble',
    front,
    -outer,
    outer,
    floor + wallHeight - 0.39,
    floor + wallHeight,
    -depth,
    0.09,
    rock,
  );
}

const outerLow = [
  [
    [416, 402, 5.9],
    [416, 483, 6.8],
    [417, 528, 4.8],
    [418, 541, 1.18],
  ],
  [
    [416, 570, 1.3],
    [416, 612, 4.2],
    [416, 660, 6.3],
    [414, 712, 5.6],
  ],
  [
    [414, 712, 5.6],
    [452, 713, 5.0],
  ],
  [
    [491, 712, 5.1],
    [553, 710, 6.7],
  ],
  [
    [416, 402, 5.9],
    [471, 403, 6.4],
    [550, 401, 7.33],
  ],
  [
    [554, 663, 4.65],
    [553, 709, 6.6],
  ],
];
const outerMid = [
  [
    [559, 405, 4.9],
    [600, 407, 5.8],
    [623, 405, 4.4],
    [670, 404, 3.8],
    [715, 405, 4.7],
    [763, 404, 4.4],
    [831, 407, 5.9],
  ],
  [
    [553, 663, 4.7],
    [603, 663, 4.5],
    [657, 663, 2.75],
    [726, 663, 3.2],
    [778, 663, 3.85],
    [825, 665, 4.3],
  ],
];
const outerHigh = [
  [
    [832, 405, 5.2],
    [886, 405, 4.3],
    [934, 405, 6.2],
    [982, 405, 8.3],
    [1039, 404, 7.4],
    [1040, 459, 8.9],
  ],
  [
    [830, 665, 4.1],
    [872, 664, 4.8],
    [936, 666, 6.5],
    [984, 664, 7.9],
    [1048, 663, 10.7],
  ],
];

function mainTerraces(out, tier) {
  const lowerGrade = (p) => {
    const raw = terrain(p) + 0.045;
    const station = (p[0] - origin[0]) * along[0] + (p[1] - origin[1]) * along[1];
    const planX = mainAt[0] + station / m;
    const ramp = Math.max(0, Math.min(1, (planX - 420) / 43));
    return raw + ramp * Math.max(0, low - raw);
  };
  court(out, [420, 416, 554, 703], low, tier, lowerGrade);
  court(out, [557, 413, 830, 656], mid, tier);
  court(out, [831, 412, 1041, 658], top, tier);
  court(out, [1041, 479, 1228, 596], top, tier);
  for (const [paths, h, width, seed] of [
    [outerLow, low, 1.58, 2],
    [outerMid, mid, 1.34, 7],
    [outerHigh, top, 1.52, 12],
  ])
    for (const [i, p] of paths.entries()) barrier(out, p, h, width, tier, seed + i);
  openVault(out, [478, 710], [478, 691], 3.55, 5.9, low, 0.95, 2.05, 4.74, tier, 3);
  openVault(out, [550, 538], [576, 538], 5.64, 8.85, mid, 1.94, 2.58, 6.71, tier, 4);
  openVault(out, [967, 533], [1064, 533], 11.38, 18.22, top, 5.46, 6.9, 14.47, tier, 8);
  staggeredStair(out, [522, 536], [555, 537], 3.95, low, mid, tier);
  staggeredStair(out, [794, 536], [832, 539], 4.75, mid, top, tier);
  if (tier === 0) return;
  for (const s of [457, 612]) {
    for (const [u, h] of [
      [608, 3.6],
      [664, 2.9],
      [723, 3.68],
      [789, 3.38],
    ]) {
      barrier(
        out,
        [
          [u, s - 36, 1.8],
          [u, s, h],
        ],
        mid,
        1.08,
        tier,
        u % 9,
      );
      barrier(
        out,
        [
          [u, s, h],
          [u + 26, s, h - 0.83],
        ],
        mid,
        0.98,
        tier,
        u % 7,
      );
    }
  }
  openVault(out, [601, 455], [601, 432], 2.28, 4.45, mid, 0.77, 1.67, 3.19, tier, 6);
  openVault(out, [742, 614], [742, 634], 2.37, 4.22, mid, 0.64, 1.49, 2.83, tier, 9);
  for (const [a, b, h] of [
    [[420, 491], [487, 491], 3.6],
    [[422, 660], [472, 660], 4.2],
    [[497, 658], [553, 658], 4.1],
    [[492, 419], [494, 492], 3.2],
    [[570, 488], [610, 489], 4.0],
    [[568, 585], [610, 585], 4.4],
    [[1030, 453], [1030, 489], 6.9],
    [[1034, 580], [1035, 615], 7.3],
  ])
    barrier(
      out,
      [
        [...a, h],
        [...b, h - 0.36],
      ],
      a[0] < 554 ? low : a[0] < 830 ? mid : top,
      0.93,
      tier,
      Math.floor(h * 3),
    );
}

function roundKeep(out, tier) {
  const steps = tier === 0 ? 12 : tier === 1 ? 18 : tier === 2 ? 27 : 38;
  const arcStart = -2.54,
    arcEnd = 2.56;
  const rounded = (a, radius = 1) => [
    1161 + 124 * radius * Math.cos(a),
    534 + 129 * radius * Math.sin(a),
  ];
  const crest = (a) =>
    13.38 + 1.46 * Math.cos(a * 0.8) + 0.62 * Math.sin(a * 5.17) + 0.43 * Math.cos(a * 9.65);
  const shellPoint = (a, radius) => P(rounded(a, radius));
  const hullColor = bands[2];
  for (let i = 0; i < steps; i++) {
    const a = mix(arcStart, arcEnd, i / steps),
      b = mix(arcStart, arcEnd, (i + 1) / steps);
    const outerA = shellPoint(a, 1.075),
      outerB = shellPoint(b, 1.075);
    const innerA = shellPoint(a, 0.925),
      innerB = shellPoint(b, 0.925);
    const yA = top + crest(a),
      yB = top + crest(b);
    const bottom = (p) => Math.min(top - 0.24, terrain(p) - 0.73);
    quad4(
      out,
      'rubble',
      V(outerB, bottom(outerB)),
      V(outerA, bottom(outerA)),
      V(outerA, yA),
      V(outerB, yB),
      hullColor,
    );
    quad4(
      out,
      'rubble',
      V(innerA, bottom(innerA)),
      V(innerB, bottom(innerB)),
      V(innerB, yB),
      V(innerA, yA),
      terrace,
    );
    quad4(
      out,
      'dress',
      V(outerB, yB),
      V(outerA, yA),
      V(innerA, yA),
      V(innerB, yB),
      archStone[i % archStone.length],
    );
    if (i === 0)
      quad4(
        out,
        'rubble',
        V(outerA, bottom(outerA)),
        V(innerA, bottom(innerA)),
        V(innerA, yA),
        V(outerA, yA),
        hullColor,
      );
    if (i === steps - 1)
      quad4(
        out,
        'rubble',
        V(innerB, bottom(innerB)),
        V(outerB, bottom(outerB)),
        V(outerB, yB),
        V(innerB, yB),
        hullColor,
      );
    if (tier === 0) continue;
    const F = wallFace(outerB, outerA);
    if (tier > 1) {
      const start = Math.max(bottom(outerA), bottom(outerB)) + 0.12,
        end = Math.min(yA, yB) - 0.12;
      const courses = Math.floor((end - start) / (tier > 2 ? 0.49 : 0.75));
      if (F.length > 0.25)
        for (let row = 0; row < courses; row++)
          masonry(
            out,
            F,
            F.length,
            mix(start, end, row / courses),
            mix(start, end, (row + 1) / courses),
            row,
            i + 7,
            0,
            tier,
          );
    }
    if (i % 3 === 1 && F.length > 1.05) {
      fbox(
        out,
        'rubble',
        F,
        0.17,
        F.length - 0.14,
        top - 1.31,
        top + 3.37,
        -0.018,
        0.47,
        bands[(i + 1) % bands.length],
      );
      const u = F.length * 0.57,
        y = top + 6.85 + (i % 4) * 0.53;
      fbox(out, 'recess', F, u - 0.145, u + 0.145, y, y + 0.94, 0.035, 0.047, shade);
      if (tier > 1) {
        fbox(out, 'dress', F, u - 0.2, u + 0.2, y - 0.121, y + 0.017, 0.031, 0.16, dressed);
        fbox(out, 'dress', F, u - 0.22, u + 0.22, y + 0.94, y + 1.07, 0.028, 0.12, dressed);
      }
    }
  }
  // Foundation buttress and surviving inner wall around the fractured dome springers.
  const skirt = [
    [1267, 477, 5.2],
    [1330, 498, 3.81],
    [1341, 533, 2.47],
    [1328, 570, 3.34],
    [1269, 598, 5.18],
  ];
  barrier(out, skirt, top, 2.68, tier, 17);
  if (tier === 0) return;
  const ring = [
    [1110, 470],
    [1207, 469],
    [1234, 542],
    [1208, 605],
    [1102, 600],
  ];
  for (let i = 0; i < ring.length - 1; i++) {
    const a = ring[i],
      b = ring[i + 1];
    barrier(
      out,
      [
        [...a, 5.05 + (i % 3)],
        [...b, 5.42 + (i % 2)],
      ],
      top,
      1.62,
      tier,
      22 + i,
    );
  }
  const center = P([1161, 534]);
  const rings = [
    { r: 6.83, y: top + 9.6 },
    { r: 6.51, y: top + 10.77 },
    { r: 5.67, y: top + 12.31 },
    { r: 5.01, y: top + 12.98 },
  ];
  const point = (a, r, y) => [center[0] + r * Math.cos(a), y, center[1] + r * Math.sin(a)];
  for (const [start, end] of [
    [-0.31, 1.19],
    [4.12, 5.47],
  ]) {
    const count = tier === 1 ? 3 : tier === 2 ? 5 : 8;
    for (let i = 0; i < count; i++) {
      const a = mix(start, end, i / count),
        b = mix(start, end, (i + 1) / count);
      const y = top - 0.27,
        h = rings[0].y;
      quad4(
        out,
        'rubble',
        point(a, 6.83, y),
        point(a, 6.83, h),
        point(b, 6.83, h),
        point(b, 6.83, y),
        hullColor,
      );
      quad4(
        out,
        'recess',
        point(a, 6.34, y),
        point(b, 6.34, y),
        point(b, 6.34, h),
        point(a, 6.34, h),
        rock,
      );
    }
    for (const a of [start, end]) {
      const y = top - 0.27;
      const h = rings[0].y;
      const face = [point(a, 6.34, y), point(a, 6.83, y), point(a, 6.83, h), point(a, 6.34, h)];
      quad4(out, 'dress', ...(a === start ? face : face.slice().reverse()), dressed);
    }
    for (let layer = 0; layer < rings.length - 1; layer++) {
      const a = rings[layer],
        b = rings[layer + 1];
      for (let i = 0; i < count; i++) {
        const t = mix(start, end, i / count),
          u = mix(start, end, (i + 1) / count);
        const y = b.y + 0.18 * Math.sin(i * 2.1 + layer),
          z = b.y + 0.18 * Math.sin((i + 1) * 2.1 + layer);
        quad4(
          out,
          'rubble',
          point(t, a.r, a.y),
          point(t, b.r, y),
          point(u, b.r, z),
          point(u, a.r, a.y),
          bands[(i + layer) % bands.length],
        );
        quad4(
          out,
          'recess',
          point(t, a.r - 0.49, a.y),
          point(u, a.r - 0.49, a.y),
          point(u, b.r - 0.49, z),
          point(t, b.r - 0.49, y),
          rock,
        );
      }
    }
  }
}

function rubbleTraces(out, tier) {
  const paths = [
    [
      [429, 372, 1.55],
      [465, 375, 1.87],
      [469, 355, 0.82],
    ],
    [
      [1052, 688, 2.2],
      [1082, 685, 2.47],
      [1131, 681, 2.93],
      [1150, 665, 3.04],
    ],
    [
      [1246, 393, 2.1],
      [1275, 379, 1.66],
      [1311, 390, 0.88],
    ],
    [
      [623, 386, 1.1],
      [673, 385, 1.47],
      [701, 387, 0.81],
    ],
  ];
  if (tier === 0) return;
  for (const [i, points] of paths.entries()) {
    for (let j = 0; j < points.length - 1; j++) {
      const [a, b] = points.slice(j, j + 2),
        floor = Math.max(terrain(P(a)), terrain(P(b))) + 0.07;
      wall(out, a.slice(0, 2), b.slice(0, 2), floor, 0.86, a[2], b[2], tier, 16 + i, false);
    }
  }
  if (tier < 2) return;
  for (let i = 0; i < 51; i++) {
    const area = i % 3,
      u =
        area === 0
          ? 432 + ((i * 53) % 111)
          : area === 1
            ? 569 + ((i * 73) % 240)
            : 841 + ((i * 31) % 104);
    const w = i % 2 === 0 ? 421 + ((i * 13) % 35) : 609 + ((i * 11) % 36);
    const p = P([u, w]),
      F = facade(p, across),
      grade = Math.max([low, mid, top][area], terrain(p) + 0.03);
    const span = 0.16 + ((i * 13) % 7) * 0.058;
    fbox(
      out,
      'footing',
      F,
      -span,
      span,
      grade - 0.024,
      grade + 0.1 + (i % 5) * 0.044,
      -span * 0.67,
      span * 0.69,
      bands[i % bands.length],
    );
  }
}

function build(out, tier) {
  mainTerraces(out, tier);
  roundKeep(out, tier);
  rubbleTraces(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
