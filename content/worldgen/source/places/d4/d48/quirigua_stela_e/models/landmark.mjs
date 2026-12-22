import { readFileSync } from 'node:fs';
import {
  beam,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  block,
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  monolith: surface('wall', 'stone_sandstone_raw', 0.97),
  carved: surface('trim', 'stone_sandstone_raw', 0.94),
  straw: surface('roof', 'thatch', 0.96),
  timber: surface('trim', 'wood_plain', 0.96),
  fence: surface('trim', 'wood_vertical', 0.94),
};
const {
  shaft,
  posts,
  cover,
  fence: enclosure,
} = JSON.parse(readFileSync(new URL('../stela-plan.json', import.meta.url), 'utf8'));
const C = palette({
  sand: 'a28b77',
  rose: 'a99684',
  brown: '897566',
  grey: 'a79889',
  ash: 'b0a391',
  weathered: '796b5d',
  raised: 'ad9781',
  incised: '867363',
  straw: 'c5c0b5',
  lightStraw: 'd1ccc4',
  oldStraw: '918c81',
  post: '675d4e',
  seasoned: '6a5f50',
  endgrain: '867b68',
  darkWood: '59483b',
  wood: '665242',
});
const UP = [0, 1, 0],
  N = [0, 0, -1],
  S = [0, 0, 1],
  E = [1, 0, 0],
  W = [-1, 0, 0];
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const jitter = (i, j, k = 0) =>
  (((Math.imul(i + 97, 658711) ^ Math.imul(j + 113, 3353137) ^ Math.imul(k + 701, 2192849)) >>> 0) %
    11719) /
  11719;
const y = (v) => shaft.height * v;
const pt = (a, b, t) => a.map((p, i) => mix(p, b[i], t));
const cornerWidth = shaft.width / 2 - 0.066;
const cornerDepth = shaft.depth / 2;

function rim(h, i) {
  const top = Math.max(0, (h - 0.92) / 0.08);
  const shift = 0.03 * Math.sin(h * 18.31) - top * 0.084;
  const width = cornerWidth - 0.02 * Math.sin(h * 11.2) - top * 0.101;
  const a = [
    [-width + 0.12, -cornerDepth],
    [width - 0.12, -cornerDepth],
    [width, -cornerDepth + 0.13],
    [width, cornerDepth - 0.085],
    [width - 0.13, cornerDepth],
    [-width + 0.15, cornerDepth],
    [-width, cornerDepth - 0.13],
    [-width, -cornerDepth + 0.11],
  ];
  return a.map(([x, z], k) => [
    x + shift,
    y(h) + (i === 0 ? shaft.base : 0) - top * 0.068 * jitter(k, 22),
    z,
  ]);
}

function stone(out, lod) {
  const fractions =
    lod === 0
      ? [0, 0.49, 0.98, 1]
      : lod === 1
        ? [0, 0.21, 0.53, 0.8, 0.94, 1]
        : [0, 0.045, 0.106, 0.197, 0.284, 0.399, 0.506, 0.625, 0.732, 0.824, 0.916, 0.969, 1];
  const normal = [N, N, E, E, S, S, W, W];
  let low = rim(0, 0);
  for (const [i, h] of fractions.slice(1).entries()) {
    const high = rim(h, i + 1);
    for (let k = 0; k < high.length; k++) {
      const j = (k + 1) % high.length;
      const tone = blend(C.sand, i < 2 ? C.brown : C.grey, jitter(i, k, 5) * 0.43);
      face(out, 'monolith', [low[k], low[j], high[j], high[k]], normal[k], tone);
    }
    low = high;
  }
  face(out, 'monolith', low, UP, C.ash);
}

const facing = { north: N, south: S, east: E, west: W };
function local(side, u, v, d) {
  const h = y(v);
  if (side === 'north') return [u, h, -cornerDepth - d];
  if (side === 'south') return [-u, h, cornerDepth + d];
  const edge = cornerWidth - 0.02 * Math.sin(v * 11.2);
  return side === 'east' ? [edge + d, h, u] : [-edge - d - 0.03, h, -u];
}
function relief(out, side, outline, level, depth, color, edge = true) {
  const front = outline.map(([x, v]) => local(side, x, v, level + depth));
  const indices = earcut(outline.flat());
  const n = facing[side];
  for (let i = 0; i < indices.length; i += 3)
    face(
      out,
      'carved',
      indices.slice(i, i + 3).map((j) => front[j]),
      n,
      color,
    );
  if (edge) {
    const back = outline.map(([x, v]) => local(side, x, v, level));
    for (let i = 0; i < outline.length; i++) {
      const j = (i + 1) % outline.length;
      face(out, 'carved', [back[j], back[i], front[i], front[j]], n, blend(color, C.incised, 0.43));
    }
  }
}
function oval(out, side, x, v, w, h, level, depth, color, lod) {
  const count = [5, 7, 10, 13][lod];
  const boundary = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * 2 * Math.PI,
      uneven = 0.85 + jitter(i, count, 7) * 0.25;
    return [x + Math.cos(a) * w * uneven, v + Math.sin(a) * h * uneven];
  });
  relief(out, side, boundary, level, depth, color, lod > 0);
}
function plate(cx, cy, w, h, variant) {
  const n = 0.075 + jitter(variant, 7) * 0.15;
  return [
    [cx - w * (1 - n), cy - h],
    [cx + w * 0.8, cy - h],
    [cx + w, cy - h * 0.63],
    [cx + w * 0.93, cy + h * 0.78],
    [cx + w * 0.67, cy + h],
    [cx - w * 0.82, cy + h * 0.91],
    [cx - w, cy + h * 0.52],
    [cx - w * 0.96, cy - h * 0.55],
  ];
}
function emblem(out, side, x, v, w, h, level, lod, seed) {
  const plain = blend(C.rose, C.grey, jitter(seed, 2) * 0.43);
  relief(out, side, plate(x, v, w, h, seed), level, 0.026, plain, lod >= 2);
  if (lod < 2) return;
  const inner = blend(C.incised, C.raised, jitter(seed, 9) * 0.24);
  const lean = (jitter(seed, 35) - 0.5) * w * 0.45;
  relief(
    out,
    side,
    plate(x + lean, v + h * 0.11, w * 0.51, h * 0.53, seed + 47),
    level + 0.022,
    0.015,
    inner,
    false,
  );
  const zig = [
    [x - w * 0.49, v + h * 0.24],
    [x - w * 0.03, v + h * 0.45],
    [x + w * 0.46, v + h * 0.25],
    [x + w * 0.3, v - h * 0.24],
    [x - w * 0.38, v - h * 0.22],
  ];
  relief(out, side, zig, level + 0.036, 0.009, blend(C.raised, plain, 0.37), false);
  if (lod === 3 && jitter(seed, 15) > 0.28) {
    oval(
      out,
      side,
      x - w * 0.32 + lean,
      v - h * 0.29,
      w * 0.26,
      h * 0.32,
      level + 0.036,
      0.018,
      plain,
      lod,
    );
    oval(
      out,
      side,
      x + w * 0.27,
      v + h * 0.18,
      w * 0.12,
      h * 0.18,
      level + 0.033,
      0.014,
      blend(C.grey, C.raised, 0.3),
      lod,
    );
  }
}

function portrait(out, side, lod) {
  const north = side === 'north';
  const top = north ? 0.641 : 0.674;
  const waist = north ? 0.321 : 0.344;
  const far = 0.024;
  const stylized = blend(C.raised, C.rose, north ? 0.31 : 0.52);
  const decor = 0.04;
  const outside = [
    [-0.46, 0.07],
    [-0.54, 0.18],
    [-0.51, 0.32],
    [-0.65, 0.434],
    [-0.58, 0.565],
    [-0.63, 0.717],
    [-0.5, 0.896],
    [-0.42, 0.947],
    [0.44, 0.959],
    [0.62, 0.913],
    [0.61, 0.73],
    [0.56, 0.62],
    [0.68, 0.48],
    [0.57, 0.32],
    [0.53, 0.19],
    [0.48, 0.074],
  ];
  relief(out, side, outside, 0, 0.02, blend(C.sand, C.weathered, 0.12), lod > 1);
  for (const sign of [-1, 1]) {
    relief(
      out,
      side,
      [
        [sign * 0.09, 0.092],
        [sign * 0.36, 0.09],
        [sign * 0.43, 0.158],
        [sign * 0.33, 0.305],
        [sign * 0.19, 0.33],
        [sign * 0.11, 0.29],
      ],
      far,
      0.068,
      stylized,
      lod > 0,
    );
    relief(
      out,
      side,
      plate(sign * 0.26, 0.067, 0.218, 0.029, 5 + sign),
      far,
      0.063,
      C.rose,
      lod > 0,
    );
  }
  relief(
    out,
    side,
    [
      [-0.41, waist - 0.045],
      [-0.4, waist + 0.062],
      [-0.32, 0.48],
      [-0.36, 0.522],
      [-0.24, top - 0.018],
      [0.29, top - 0.041],
      [0.38, 0.513],
      [0.43, waist + 0.07],
      [0.43, waist - 0.054],
      [0.12, waist - 0.1],
      [-0.16, waist - 0.092],
    ],
    far,
    0.071,
    stylized,
    lod > 0,
  );
  relief(
    out,
    side,
    [
      [-0.4, 0.434],
      [-0.53, 0.48],
      [-0.54, 0.541],
      [-0.45, 0.56],
      [-0.35, 0.502],
      [-0.23, 0.475],
      [0.11, 0.444],
      [0.103, 0.404],
      [-0.11, 0.403],
    ],
    0.071,
    0.061,
    blend(C.rose, C.grey, 0.37),
    lod > 0,
  );
  relief(
    out,
    side,
    [
      [0.47, 0.441],
      [0.56, 0.489],
      [0.56, 0.564],
      [0.48, 0.583],
      [0.4, 0.537],
      [0.43, 0.481],
      [0.17, 0.457],
      [0.15, 0.422],
    ],
    0.068,
    0.052,
    blend(C.raised, C.sand, 0.32),
    lod > 0,
  );
  relief(out, side, plate(0, 0.29, 0.357, 0.042, 13), far, 0.058, C.grey, lod > 0);
  relief(
    out,
    side,
    plate(north ? 0.31 : -0.31, 0.423, 0.188, 0.052, 34),
    0.086,
    0.054,
    C.raised,
    lod > 0,
  );
  const center = north ? -0.02 : 0.042;
  const outline = [
    [-0.19, -0.022],
    [-0.278, 0.006],
    [-0.293, 0.046],
    [-0.268, 0.081],
    [-0.172, 0.102],
    [0.157, 0.106],
    [0.271, 0.078],
    [0.287, 0.045],
    [0.246, 0.006],
    [0.136, -0.02],
  ].map(([x, v]) => [x + center, v + top - 0.083]);
  relief(out, side, outline, 0.077, 0.091, blend(C.raised, C.grey, 0.3), lod > 0);
  relief(out, side, plate(center, top + 0.038, 0.338, 0.031, 32), 0.05, 0.081, C.rose, lod > 0);
  oval(out, side, center, top + 0.157, 0.405, 0.071, decor, 0.092, C.raised, lod);
  relief(out, side, plate(center, top + 0.197, 0.393, 0.026, 6), decor, 0.056, C.ash, lod > 0);
  oval(out, side, center - 0.01, top + 0.257, 0.277, 0.045, decor, 0.068, C.raised, lod);
  if (lod === 0) return;
  if (lod >= 2) {
    const buildSphere = (x, v, offset, diameters, color) => {
      sphere(
        out,
        'carved',
        local(side, x, v, offset),
        diameters,
        color,
        lod === 3 ? 12 : 8,
        lod === 3 ? 7 : 5,
      );
    };
    buildSphere(center, top - 0.06, 0.152, [0.229, 0.356, 0.083], blend(C.raised, C.grey, 0.48));
    buildSphere(center, top - 0.056, 0.221, [0.056, 0.115, 0.061], blend(C.raised, C.rose, 0.43));
    for (const sign of [-1, 1]) {
      buildSphere(
        center + sign * 0.135,
        top - 0.07,
        0.192,
        [0.083, 0.104, 0.038],
        blend(C.raised, C.rose, 0.62),
      );
      buildSphere(center + sign * 0.146, top - 0.017, 0.168, [0.093, 0.09, 0.042], C.rose);
      buildSphere(
        center + sign * 0.317,
        top - 0.045,
        0.118,
        [0.085, 0.189, 0.065],
        blend(C.rose, C.raised, 0.43),
      );
    }
  }
  for (const sign of [-1, 1]) {
    const xb = center + sign * 0.318;
    oval(out, side, xb, top - 0.042, 0.105, 0.026, 0.079, 0.057, C.rose, lod);
    oval(
      out,
      side,
      center + sign * 0.11,
      top - 0.045,
      0.057,
      0.009,
      lod >= 2 ? 0.221 : 0.166,
      0.013,
      C.incised,
      lod,
    );
    oval(
      out,
      side,
      center + sign * 0.11,
      top - 0.041,
      0.044,
      0.005,
      lod >= 2 ? 0.231 : 0.175,
      0.007,
      C.grey,
      lod,
    );
    relief(
      out,
      side,
      plate(sign * 0.41, 0.357, 0.125, 0.07, 27 + sign),
      0.06,
      0.02,
      blend(C.sand, C.ash, 0.36),
      lod > 1,
    );
    for (let k = 0; k < (lod === 1 ? 2 : 5); k++) {
      emblem(
        out,
        side,
        sign * (0.54 + 0.04 * Math.sin(k)),
        0.566 + 0.056 * k,
        0.086,
        0.022,
        0.032,
        lod,
        113 + k + sign * 13,
      );
    }
  }
  relief(
    out,
    side,
    [
      [center - 0.023, top - 0.043],
      [center + 0.026, top - 0.043],
      [center + 0.061, top - 0.069],
      [center - 0.056, top - 0.07],
    ],
    0.168,
    0.033,
    stylized,
    lod > 1,
  );
  oval(
    out,
    side,
    center,
    top - 0.081,
    0.097,
    0.008,
    lod >= 2 ? 0.219 : 0.172,
    0.013,
    C.incised,
    lod,
  );
  oval(out, side, center, top - 0.096, 0.077, 0.009, lod >= 2 ? 0.216 : 0.17, 0.024, C.ash, lod);
  for (let row = 0; row < (lod === 1 ? 3 : 7); row++) {
    const target = 0.151 + 0.058 * row;
    const h = 0.018 + 0.004 * jitter(row, 15);
    for (const sign of [-1, 1]) {
      emblem(
        out,
        side,
        sign * (0.209 + 0.06 * jitter(row, sign)),
        target,
        0.088,
        h,
        0.1,
        lod,
        row * 5 + sign + 3,
      );
    }
  }
  if (lod < 2) return;
  for (let ring = 0; ring < 4; ring++) {
    const start = top + 0.024 + ring * 0.048;
    for (const sign of [-1, 1]) {
      emblem(
        out,
        side,
        sign * (0.219 + 0.04 * ring),
        start,
        0.111,
        0.016,
        0.097,
        lod,
        74 + ring + 5 * sign,
      );
    }
  }
  for (let i = 0; i < 9; i++) {
    const z = (jitter(i, 40) - 0.5) * 1.35,
      h = 0.106 + jitter(i, 13) * 0.79;
    const thin = [
      [z - 0.012, h - 0.009],
      [z + 0.024, h - 0.005],
      [z + 0.042, h + 0.019],
      [z + 0.022, h + 0.024],
    ];
    relief(out, side, thin, 0.03, 0.007, blend(C.weathered, C.sand, 0.51), false);
  }
}
function inscriptions(out, lod) {
  for (const [color, side] of [
    [C.rose, 'east'],
    [C.grey, 'west'],
  ]) {
    for (let i = 0; i < [3, 12, 18, 24][lod]; i++) {
      const count = [3, 12, 18, 24][lod];
      const v = 0.121 + (i * 0.744) / count;
      for (const sign of [-1, 1]) {
        const u = sign * (0.185 + 0.027 * jitter(i, sign, 5));
        const w = 0.145 + jitter(i, sign, 53) * 0.023;
        emblem(out, side, u, v, w, (0.36 * 0.744) / count, 0.012, lod, i * 11 + sign + 37);
        if (lod > 1 && jitter(i, sign, 9) < 0.5) {
          oval(out, side, u + sign * 0.04, v + 0.012, 0.045, 0.007, 0.035, 0.012, color, lod);
        }
      }
    }
  }
}

function palm(out, lod) {
  const edgeSteps = [5, 12, 22, 32][lod];
  const slices = [3, 7, 13, 19][lod];
  const ring = cover.outline.map(([a, b]) => [a, cover.eave, b]);
  const a = [-0.57, cover.ridge, -0.08],
    b = [0.61, cover.ridge - 0.04, -0.07];
  const ridges = [
    [a, b],
    [b, b],
    [b, a],
    [a, a],
  ];
  for (let side = 0; side < 4; side++) {
    const next = (side + 1) % 4;
    const [r0, r1] = ridges[side];
    const slope = (u, v) => {
      const edge = pt(ring[side], ring[next], u),
        top = pt(r0, r1, u);
      const p = pt(edge, top, v);
      p[1] +=
        Math.sin(v * Math.PI) * 0.15 -
        (1 - v) *
          (0.1 +
            0.13 *
              (u === 0
                ? jitter(side, 16)
                : u === 1
                  ? jitter(next, 16)
                  : jitter(Math.round(u * edgeSteps), side + 17)));
      return p;
    };
    const liner = [slope(0, 0), slope(1, 0), slope(1, 1)];
    if (r0 !== r1) liner.push(slope(0, 1));
    face(
      out,
      'straw',
      liner.map(([x, y, z]) => [x * 0.973, y - 0.146, z * 0.973]),
      [0, -1, 0],
      C.oldStraw,
    );
    for (let i = 0; i < slices; i++)
      for (let j = 0; j < edgeSteps; j++) {
        const q = i / slices,
          t = (i + 1) / slices,
          l = j / edgeSteps,
          r = (j + 1) / edgeSteps;
        const ends = [slope(l, q), slope(r, q), slope(r, t)];
        if (i !== slices - 1 || r0 !== r1) ends.push(slope(l, t));
        const weather = blend(
          C.straw,
          i % 3 === 0 ? C.oldStraw : C.lightStraw,
          0.1 + jitter(i, j, side) * 0.21,
        );
        face(out, 'straw', ends, UP, weather);
        if (i === 0) {
          const bottom = ends.slice(0, 2).map(([x, y, z]) => [x * 0.978, y - 0.101, z * 0.977]);
          face(
            out,
            'straw',
            [ends[0], ends[1], bottom[1], bottom[0]],
            [0, -1, 0],
            blend(weather, C.oldStraw, 0.46),
          );
        }
        if (lod > 1 && Math.abs(j % (lod === 3 ? 1 : 2)) === 0 && i < (lod === 3 ? 4 : 2)) {
          const first = slope(l, t),
            root = slope(l + (r - l) * 0.51, Math.max(0, q - 0.06));
          const tip = [root[0] * 1.008, root[1] - 0.074 - jitter(j, i, 45) * 0.13, root[2] * 1.01];
          face(
            out,
            'straw',
            [first, [first[0] * 1.006, first[1] - 0.013, first[2]], tip],
            UP,
            blend(C.oldStraw, weather, 0.56),
          );
        }
      }
  }
  for (const [
    i,
    {
      position: [x, z],
      elevation,
    },
  ] of posts.entries()) {
    const k = jitter(i, 70);
    const base = [x, elevation - 0.16, z],
      middle = [x + (k - 0.5) * 0.094, 4.13, z - k * 0.065];
    const top = [x + (k - 0.31) * 0.21, cover.eave + 0.43, z + 0.071 * (k - 0.42)];
    const rad = 0.092 + 0.025 * k;
    const sides = [5, 6, 9, 12][lod];
    tube(out, 'timber', base, middle, rad + 0.011, blend(C.post, C.seasoned, k), sides);
    tube(out, 'timber', middle, top, rad, blend(C.post, C.endgrain, k * 0.26), sides);
    const [otherX, otherZ] = posts[(i + 1) % 4].position;
    beam(
      out,
      'timber',
      [x, cover.eave + 0.25, z],
      [otherX, cover.eave + 0.25, otherZ],
      0.143,
      0.147,
      C.seasoned,
    );
  }
  if (lod >= 2) {
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const x = mix(-2.34, 2.34, i / 4);
        const p = [x, cover.eave - 0.1, sign * 2.07];
        const q = [x * 0.28, cover.ridge - 0.15, -0.07];
        beam(
          out,
          'timber',
          p,
          q,
          0.076,
          0.079,
          blend(C.seasoned, C.endgrain, jitter(i, sign) * 0.57),
        );
      }
    }
  }
}

function protectiveFence(out, lod) {
  const [a, b] = [enclosure.width / 2, enclosure.depth / 2];
  const corners = [
    [-a, -b],
    [a, -b],
    [a, b],
    [-a, b],
  ];
  const postHeights = enclosure.ground;
  const toPoint = (p, elevation) => [p[0], elevation, p[1]];
  for (const [j, p] of corners.entries()) {
    const k = (j + 1) % 4,
      q = corners[k],
      g0 = postHeights[j],
      g1 = postHeights[k];
    for (const v of [0.24, 0.53, 0.766]) {
      beam(out, 'fence', toPoint(p, g0 + v), toPoint(q, g1 + v), 0.064, 0.061, C.wood);
    }
    const count = [3, 12, 21, 24][lod];
    for (let i = 0; i < count; i++) {
      const t = i / count,
        e = mix(g0, g1, t),
        x = mix(p[0], q[0], t),
        z = mix(p[1], q[1], t);
      const a = i === 0 ? 0.135 : 0.073,
        jittered = enclosure.height + (jitter(i, j) - 0.47) * 0.066;
      block(
        out,
        'fence',
        x - a / 2,
        e - 0.115,
        z - a / 2,
        a,
        jittered + 0.115,
        a,
        blend(C.darkWood, C.wood, jitter(i, j, 20) * 0.76),
      );
    }
  }
}

function build(out, lod) {
  stone(out, lod);
  portrait(out, 'north', lod);
  portrait(out, 'south', lod);
  inscriptions(out, lod);
  palm(out, lod);
  protectiveFence(out, lod);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
