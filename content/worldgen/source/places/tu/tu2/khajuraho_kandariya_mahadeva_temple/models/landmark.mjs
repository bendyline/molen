import { createRequire } from 'node:module';
import {
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../temple-plan.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');
export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.96 },
  shaft: { slot: 'roof', graph: 'stone_sandstone_raw', roughness: 0.95 },
  relief: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.96 },
  cap: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.96 },
  floor: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.76, metallic: 0.24 },
};
const tan = rgb('b2926e'),
  ochre = rgb('b79a77'),
  pale = rgb('d5b890'),
  baseStone = rgb('9a7860');
const shadow = rgb('755a43'),
  deep = rgb('574735'),
  metal = rgb('917257');
const tau = Math.PI * 2,
  tone = (c, v) => c.map((p) => p * v);
const shade = (i) => ((i * 61 + 15 * (i % 13) + 31) % 153) / 153;
const mix = (a, b, t) => a + (b - a) * t;
const {
  frame: { origin, along, across },
  rim,
  rimGrade,
  mainAxisZ: mid,
  platformTop: base,
  stairFoot,
  roofHeight,
} = site;
const horizontal = (u, z) => origin.map((x, i) => x + u * along[i] + z * across[i]);
const P = (u, z, y) => {
  const [x, w] = horizontal(u, z);
  return [x, y, w];
};
const plane = (x, z, dx, dz) =>
  facade(
    horizontal(x, z),
    along.map((v, i) => v * dx + across[i] * dz),
  );
const F = plane(0, 0, 1, 0);
const box = (out, slot, u, x, z, w, y, h, c, bottom = false) =>
  fbox(out, slot, F, u, x, y, h, z, w, c, { bottom });

function face(out, slot, a, b, c, d, color, reverse = false) {
  tri(out, slot, a, reverse ? c : b, reverse ? b : c, color);
  tri(out, slot, a, reverse ? d : c, reverse ? c : d, color);
}

function cap(out, slot, outline, y, color, underside = false) {
  const ids = earcut(outline.flat());
  for (let i = 0; i < ids.length; i += 3) {
    const [a, b, c] = ids.slice(i, i + 3).map((j) => outline[j]);
    if (Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) > 1e-7)
      tri(out, slot, P(...a, y), P(...(underside ? b : c), y), P(...(underside ? c : b), y), color);
  }
}

function stair(out, u, v, z, half, low, high, n, detail) {
  const count = detail === 0 ? 3 : detail === 1 ? Math.ceil(n * 0.62) : n;
  for (let i = 0; i < count; i++) {
    const a = mix(u, v, i / count),
      b = mix(u, v, (i + 1) / count);
    const x = mix(low, high, i / count),
      y = mix(low, high, (i + 1) / count);
    const behind = detail === 3 ? x - 0.01 : low - 0.27;
    box(
      out,
      'floor',
      b,
      a,
      z - half,
      z + half,
      behind,
      y,
      tone(baseStone, 1.03 + 0.18 * shade(i + 21)),
    );
    if (detail === 3 && i % 3 === 0) {
      const grain = z + half * (shade(i + 40) * 1.46 - 0.68);
      const [p, q] = [
        P(a - 0.091, grain - 0.012, y + 0.003),
        P(b + 0.019, grain - 0.012, y + 0.003),
      ];
      face(
        out,
        'relief',
        p,
        q,
        P(b + 0.019, grain + 0.015, y + 0.003),
        P(a - 0.091, grain + 0.015, y + 0.003),
        tone(shadow, 0.91),
      );
    }
  }
}

function terrace(out, detail) {
  cap(out, 'floor', rim, base, tone(baseStone, 1.1));
  const slabEdge = rim[0][0] - 0.039;
  stair(out, stairFoot, slabEdge - 0.1, mid, 3.6, 0, base, 16, detail);
  for (const s of [-1, 1]) {
    const a = mid + s * 3.66;
    box(
      out,
      'floor',
      slabEdge - 0.071,
      stairFoot - 1.04,
      a - 0.31,
      a + 0.31,
      -0.22,
      base * 0.31,
      baseStone,
    );
    if (detail > 1)
      box(
        out,
        'floor',
        slabEdge - 0.09,
        stairFoot - 2.06,
        a - 0.37,
        a + 0.37,
        base * 0.31,
        base * 0.54,
        tone(tan, 0.96),
      );
  }
  const platformLayers =
    detail === 0
      ? [
          [0.14, 0],
          [base, -0.027],
        ]
      : [
          [0.14, 0],
          [0.63, 0],
          [0.76, 0.054],
          [base - 0.36, 0.035],
          [base - 0.27, -0.012],
          [base, -0.027],
        ];
  for (const [i, a] of rim.entries()) {
    const b = rim[(i + 1) % rim.length];
    if (i === 3) continue;
    const segments =
      i === 5
        ? [
            [a, [mix(a[0], b[0], (mid - 3.63 - a[1]) / (b[1] - a[1])), mid - 3.63]],
            [[mix(a[0], b[0], (mid + 3.63 - a[1]) / (b[1] - a[1])), mid + 3.63], b],
          ]
        : [[a, b]];
    for (const [m, n] of segments) {
      const edge = plane(n[0], n[1], m[0] - n[0], m[1] - n[1]),
        length = Math.hypot(m[0] - n[0], m[1] - n[1]);
      face(
        out,
        'floor',
        edge.P(0, Math.min(-0.17, rimGrade[(i + 1) % rim.length] - 0.29), 0),
        edge.P(length, Math.min(-0.17, rimGrade[i] - 0.29), 0),
        edge.P(length, 0.14, 0),
        edge.P(0, 0.14, 0),
        tone(baseStone, 0.89),
      );
      for (let j = 1; j < platformLayers.length; j++) {
        const [y, d] = platformLayers[j - 1],
          [h, e] = platformLayers[j];
        const bounded = i === 2 || i === 4;
        const outside = bounded ? Math.min(0, d) : d,
          next = bounded ? Math.min(0, e) : e;
        face(
          out,
          j % 3 === 2 ? 'relief' : 'floor',
          edge.P(0, y, outside),
          edge.P(length, y, outside),
          edge.P(length, h, next),
          edge.P(0, h, next),
          tone(baseStone, 0.86 + 0.18 * shade(i * 17 + j)),
        );
      }
      if (detail === 3) {
        for (let u = 1.05; u < length - 0.96; u += 2.43) {
          const b = base - 1.79 + 0.14 * shade(Math.round(u * 11));
          fbox(out, 'relief', edge, u - 0.52, u + 0.52, b, b + 0.19, 0, 0.086, tone(ochre, 0.93));
          fbox(
            out,
            'wall',
            edge,
            u - 0.44,
            u + 0.44,
            b + 0.19,
            b + 0.93,
            0.003,
            0.052,
            tone(baseStone, 0.82),
          );
          for (const x of [-0.3, -0.08, 0.16, 0.34])
            fbox(
              out,
              'relief',
              edge,
              u + x - 0.032,
              u + x + 0.032,
              b + 0.22,
              b + 0.87,
              0.026,
              0.11,
              tone(tan, 0.87),
            );
        }
      }
      if (detail > 1 && i !== 5) {
        const posts = Math.ceil(length / (detail === 3 ? 2.6 : 5.15));
        for (let j = 0; j < posts; j++) {
          const u = ((j + 0.43) * length) / posts;
          fbox(out, 'bronze', edge, u - 0.041, u + 0.041, base, base + 0.92, -0.28, -0.187, metal);
        }
        for (const h of detail === 3 ? [0.35, 0.65, 0.91] : [0.82])
          fbox(
            out,
            'bronze',
            edge,
            0,
            length,
            base + h - 0.025,
            base + h + 0.036,
            -0.268,
            -0.183,
            metal,
          );
      }
    }
  }
}

const profile = [
  [-0.47, -1],
  [0.47, -1],
  [0.47, -0.88],
  [0.82, -0.88],
  [0.82, -0.52],
  [1, -0.52],
  [1, 0.52],
  [0.82, 0.52],
  [0.82, 0.88],
  [0.47, 0.88],
  [0.47, 1],
  [-0.47, 1],
  [-0.47, 0.88],
  [-0.82, 0.88],
  [-0.82, 0.52],
  [-1, 0.52],
  [-1, -0.52],
  [-0.82, -0.52],
  [-0.82, -0.88],
  [-0.47, -0.88],
];
const square = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];
const octagon = [
  [-0.78, -1],
  [0.78, -1],
  [1, -0.78],
  [1, 0.78],
  [0.78, 1],
  [-0.78, 1],
  [-1, 0.78],
  [-1, -0.78],
];
function slice(u, z, r, space, loop) {
  return loop.map(([x, w]) => [u + x * r, z + w * space]);
}

function shapedLoft(out, slot, u, z, w, d, levels, loop, colors, roof = false) {
  for (let j = 1; j < levels.length; j++) {
    const [a, ra] = levels[j - 1],
      [b, rb] = levels[j];
    const old = slice(u, z, ra * w, ra * d, loop),
      now = slice(u, z, rb * w, rb * d, loop);
    for (const [i, p] of old.entries()) {
      const k = (i + 1) % loop.length;
      const color = tone(colors, 0.9 + 0.2 * shade(i * 11 + j + 43));
      face(out, slot, P(...p, a), P(...old[k], a), P(...now[k], b), P(...now[i], b), color, true);
    }
  }
  const [y, r] = levels.at(-1);
  if (roof && r > 0.006) cap(out, slot, slice(u, z, r * w, r * d, loop), y, colors);
}

function raisedRibs(out, u, z, w, d, levels, loop, main) {
  for (let j = 1; j < levels.length; j++) {
    const [low, ra] = levels[j - 1],
      [high, rb] = levels[j];
    const lower = slice(u, z, ra * w, ra * d, loop),
      upper = slice(u, z, rb * w, rb * d, loop);
    for (const [i, a] of lower.entries()) {
      const k = (i + 1) % loop.length,
        b = lower[k],
        length = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (length < 0.58) continue;
      const x = (b[1] - a[1]) / length,
        z = -(b[0] - a[0]) / length,
        e = main ? 0.125 : 0.097;
      const p = (ring, t, y, v) => {
        const [a, b] = [ring[i], ring[k]];
        return P(mix(a[0], b[0], t) + x * v, mix(a[1], b[1], t) + z * v, y);
      };
      const parts = main && length > 1.45 ? [0.26, 0.72] : [0.51];
      for (const t of parts) {
        const n = Math.min(0.121 / length, 0.16),
          color = tone(pale, 0.85 + 0.145 * shade(i + j));
        face(
          out,
          'relief',
          p(lower, t - n, low, 0),
          p(upper, t - n, high, 0),
          p(upper, t, high, e),
          p(lower, t, low, e),
          color,
        );
        face(
          out,
          'relief',
          p(lower, t, low, e),
          p(upper, t, high, e),
          p(upper, t + n, high, 0),
          p(lower, t + n, low, 0),
          tone(color, 0.87),
        );
      }
    }
  }
}

function shaft(out, u, z, y, h, w, d, detail, kind) {
  const small = kind === 'small',
    central = kind === 'main';
  const loop =
    detail === 0
      ? square
      : small
        ? detail === 3
          ? square
          : []
        : detail === 1 || (detail === 2 && !central)
          ? octagon
          : profile;
  const levels =
    detail === 0
      ? [
          [0, 1],
          [0.81, 0.57],
          [0.965, 0.41],
        ]
      : small
        ? [
            [0, 1],
            [0.38, 0.89],
            [0.65, 0.73],
            [0.877, 0.54],
            [0.965, 0.47],
          ]
        : central
          ? [
              [0, 1],
              [0.1, 0.97],
              [0.24, 0.9],
              [0.39, 0.85],
              [0.56, 0.8],
              [0.7, 0.72],
              [0.81, 0.621],
              [0.914, 0.514],
              [0.966, 0.448],
            ]
          : [
              [0, 1],
              [0.124, 0.99],
              [0.25, 0.935],
              [0.35, 0.87],
              [0.48, 0.772],
              [0.62, 0.67],
              [0.73, 0.56],
              [0.86, 0.46],
              [0.963, 0.367],
            ];
  const crownHeight = central
    ? Math.min(2.38, h * 0.111)
    : small
      ? h * 0.116
      : Math.min(1.2, h * 0.133);
  const shellHeight = h - crownHeight;
  const shellScale = levels.at(-1)[0];
  const actual = levels.map(([a, b]) => [y + (a * shellHeight) / shellScale, b]);
  if (loop.length > 0) shapedLoft(out, 'shaft', u, z, w, d, actual, loop, tan, true);
  else
    lathe(
      out,
      'shaft',
      horizontal(u, z),
      actual.map(([a, b]) => [a, b * w, b * d]),
      6,
      tan,
    );
  const summit = y + shellHeight,
    r = w * (central ? 0.529 : small ? 0.57 : 0.472),
    zR = d * (central ? 0.531 : small ? 0.612 : 0.482);
  const crown =
    detail < 2
      ? [
          [0, 0.79],
          [0.29, 1.07],
          [0.56, 0.83],
          [1, 0],
        ]
      : small
        ? [
            [0, 0.79],
            [0.22, 1.04],
            [0.48, 0.86],
            [0.72, 0.53],
            [0.86, 0.42],
            [1, 0],
          ]
        : [
            [0, 0.75],
            [0.109, 0.925],
            [0.182, 1.065],
            [0.268, 1.1],
            [0.365, 0.937],
            [0.435, 0.76],
            [0.523, 0.681],
            [0.62, 0.49],
            [0.691, 0.31],
            [0.754, 0.245],
            [0.815, 0.324],
            [0.891, 0.309],
            [0.965, 0.147],
            [1, 0],
          ];
  lathe(
    out,
    'cap',
    horizontal(u, z),
    crown.map(([a, b]) => [summit + a * crownHeight, b * r, b * zR]),
    detail === 3 ? (central ? 32 : small ? 8 : 16) : detail === 2 ? (central ? 20 : 8) : 6,
    pale,
  );
  if (detail > 1 && !small) {
    const rings = central
      ? [0.142, 0.316, 0.487, 0.68, 0.855]
      : detail === 3
        ? [0.108, 0.175, 0.26, 0.327, 0.434, 0.514, 0.613, 0.703, 0.782, 0.88]
        : [0.175, 0.327, 0.514, 0.703, 0.88];
    for (const t of rings) {
      const a = levels.findIndex(([u]) => u > t);
      const [lo, ra] = levels[a - 1],
        [hi, rb] = levels[a];
      const radius = mix(ra, rb, (t - lo) / (hi - lo));
      const g = y + (shellHeight * t) / shellScale,
        k = Math.min(0.16, h * 0.016);
      shapedLoft(
        out,
        'relief',
        u,
        z,
        w,
        d,
        [
          [g - k, radius + (central ? 0.022 : 0.054)],
          [g + k, radius + (central ? 0.013 : 0.024)],
        ],
        detail === 3 ? loop : loop.length > 6 ? loop.filter((_, i) => i % 2 === 0) : loop,
        tone(pale, 0.89),
      );
    }
    if (detail === 3 && h > 7.4) raisedRibs(out, u, z, w, d, actual, loop, central);
    if (detail === 3 && central) {
      for (let i = 0; i < 24; i++) {
        const a = (tau * i) / 24,
          b = a + 0.032,
          c = a - 0.041;
        const p = (t, rate, delta) =>
          P(
            u + Math.cos(t) * (r * rate + delta),
            z + Math.sin(t) * (zR * rate + delta),
            summit + crownHeight * (rate > 0.99 ? 0.23 : 0.31),
          );
        tri(
          out,
          'relief',
          p(a, 1.071, 0.045),
          p(b, 0.955, 0.047),
          p(c, 0.968, 0.048),
          tone(ochre, 0.84 + 0.177 * shade(i)),
        );
      }
    }
  }
}

function explicitPillar(out, u, z, y, h, detail, r = 0.24) {
  const c = tone(tan, 0.89 + 0.21 * shade(Math.round(u * 71 + z * 67) + 5000));
  if (detail < 2) {
    box(out, 'wall', u - r, u + r, z - r, z + r, y, y + h, c);
    return;
  }
  const layers = [
    [0, 1.28],
    [0.113, 1.28],
    [0.163, 0.83],
    [0.278, 0.99],
    [0.683, 0.94],
    [0.752, 0.79],
    [0.825, 1.17],
    [0.89, 1.32],
    [1, 1.32],
  ];
  shapedLoft(
    out,
    'wall',
    u,
    z,
    r,
    r,
    layers.map(([a, b]) => [y + a * h, b]),
    square,
    c,
    true,
  );
  if (detail === 3) {
    for (const [a, b, k] of [
      [0.218, 0.261, 1.12],
      [0.616, 0.656, 1.08],
      [0.842, 0.877, 1.36],
    ]) {
      box(
        out,
        'relief',
        u - r * k,
        u + r * k,
        z - r * k,
        z + r * k,
        y + a * h,
        y + b * h,
        tone(pale, 0.91),
      );
    }
  }
}

function veranda(out, u, z, w, d, y, detail, entry = false) {
  const lower = y + 0.18,
    h = 2.39,
    roof = y + h + 0.19;
  const architrave = [
    [-0.16, 1.003],
    [0, 1.042],
    [0.125, 1.08],
    [0.245, 1.11],
    [0.43, 0.964],
    [0.55, 0.917],
  ];
  box(out, 'floor', u - w, u + w, z - d, z + d, y - 0.168, lower, tone(baseStone, 1.08), true);
  if (entry) {
    const back = plane(u - w, z, 0, -1);
    const dark = deep;
    fbox(out, 'wall', back, -d, d, lower, roof - 0.02, -0.15, 0.16, tone(dark, 1.06), true);
  } else {
    box(
      out,
      'wall',
      u - w * 0.68,
      u + w * 0.68,
      z - d * 0.6,
      z + d * 0.6,
      lower,
      roof - 0.065,
      shadow,
    );
  }
  for (const side of [-1, 1]) {
    for (const side2 of [-1, 1]) {
      explicitPillar(out, u + side * w * 0.871, z + side2 * d * 0.858, lower, h, detail, 0.283);
    }
    if (detail > 1) {
      if (!entry) explicitPillar(out, u, z + side * d * 0.859, lower, h, detail, 0.243);
      const edge = plane(u + w * side, z, 0, -side);
      fbox(
        out,
        'relief',
        edge,
        -d * 0.96,
        d * 0.96,
        roof - 0.26,
        roof - 0.048,
        -0.243,
        0.08,
        pale,
        true,
      );
      if (detail === 3)
        for (const v of [-0.78, 0, 0.78]) {
          const at = d * v;
          fbox(
            out,
            'relief',
            edge,
            at - 0.133,
            at + 0.133,
            roof - 0.537,
            roof - 0.256,
            -0.48,
            0.127,
            pale,
          );
        }
    }
  }
  shapedLoft(
    out,
    'relief',
    u,
    z,
    w,
    d,
    architrave.map(([a, b]) => [roof + a, b]),
    square,
    ochre,
    true,
  );
}

function niche(out, F, u, y, w, h, detail, index) {
  const shell = [
    [u - w * 0.41, y],
    [u + w * 0.41, y],
    [u + w * 0.4, y + h * 0.68],
    [u, y + h],
    [u - w * 0.41, y + h * 0.68],
  ];
  for (let j = 1; j < shell.length - 1; j++) {
    tri(
      out,
      'wall',
      F.P(...shell[0], 0.013),
      F.P(...shell[j], 0.013),
      F.P(...shell[j + 1], 0.013),
      tone(shadow, 0.94 + 0.12 * shade(index)),
    );
  }
  for (let i = 1; i < shell.length; i++) {
    const a = shell[i],
      b = shell[(i + 1) % shell.length];
    const offset = ([x, p]) => [u + (x - u) * 1.17, y + h + 0.092 + (p - y - h) * 1.02];
    face(
      out,
      'relief',
      F.P(...b, 0.052),
      F.P(...a, 0.052),
      F.P(...offset(a), 0.068),
      F.P(...offset(b), 0.068),
      tone(pale, 0.88 + 0.13 * shade(index + i)),
    );
  }
  if (detail === 3) {
    const s = w * 0.187,
      spine = u + (shade(index + 10) - 0.5) * s * 0.61,
      pin = y + h * 0.211;
    const shoulders = y + h * 0.61,
      crown = y + h * 0.803,
      boss = h * 0.084;
    const layer = [
      [spine - s * 0.74, pin],
      [spine + s * 0.78, pin + 0.01],
      [spine + s * 0.71, shoulders - 0.13 * h],
      [spine + s * 0.5, shoulders],
      [spine - s * 0.5, shoulders],
      [spine - s * 0.73, shoulders - 0.113 * h],
    ];
    for (let i = 0; i < layer.length; i++) {
      const j = (i + 1) % layer.length;
      tri(
        out,
        'relief',
        F.P(...layer[i], 0.056),
        F.P(...layer[j], 0.056),
        F.P(spine, shoulders - h * 0.121, 0.128),
        tone(pale, 0.81 + shade(index + i) * 0.2),
      );
    }
    for (let i = 0; i < 6; i++) {
      const a = (tau * i) / 6,
        b = (tau * (i + 1)) / 6;
      tri(
        out,
        'relief',
        F.P(spine + boss * Math.cos(a) * 0.72, crown + boss * Math.sin(a), 0.079),
        F.P(spine + boss * Math.cos(b) * 0.72, crown + boss * Math.sin(b), 0.079),
        F.P(spine, crown, 0.132),
        tone(pale, 1.013),
      );
    }
    const turn = index % 2 === 0 ? 1 : -1;
    tri(
      out,
      'relief',
      F.P(spine, shoulders - 0.052, 0.093),
      F.P(spine + turn * s * 1.35, shoulders - 0.267 * h, 0.1),
      F.P(spine + turn * s * 0.81, pin + 0.112, 0.093),
      tone(pale, 0.91),
    );
  }
}

const bodySections = [
  { u: 10.28, z: mid, w: 4.98, d: 4.63, y: base, h: 7.94 },
  { u: 16.54, z: mid, w: 2.88, d: 3.22, y: base, h: 7.88 },
  { u: 22.08, z: mid, w: 4.29, d: 5.3, y: base, h: 8.32 },
  { u: 29.28, z: mid, w: 3.73, d: 3.87, y: base, h: 7.79 },
];

function walls(out, detail) {
  for (const [index, { u, z, w, d, y, h }] of bodySections.entries()) {
    const plan = detail === 0 ? square : profile;
    const tiers =
      detail === 0
        ? [
            [0, 1],
            [0.19, 0.94],
            [1, 0.89],
          ]
        : detail === 1
          ? [
              [0, 1],
              [0.075, 1.057],
              [0.23, 0.94],
              [0.32, 0.99],
              [0.88, 0.94],
              [1, 0.92],
            ]
          : detail === 2
            ? [
                [0, 1.022],
                [0.075, 1.051],
                [0.144, 1.013],
                [0.237, 0.956],
                [0.261, 1.016],
                [0.356, 0.938],
                [0.67, 0.938],
                [0.705, 0.989],
                [0.819, 0.993],
                [0.965, 0.968],
                [1, 0.931],
              ]
            : [
                [0, 1.022],
                [0.072, 1.051],
                [0.106, 1.051],
                [0.123, 1.006],
                [0.154, 1.017],
                [0.184, 0.965],
                [0.237, 0.956],
                [0.261, 1.016],
                [0.314, 0.982],
                [0.356, 0.938],
                [0.67, 0.938],
                [0.705, 0.989],
                [0.788, 0.956],
                [0.819, 0.993],
                [0.848, 0.969],
                [0.925, 0.929],
                [0.965, 0.968],
                [1, 0.931],
              ];
    const layers = tiers.map(([a, b]) => [y + a * h, b]);
    shapedLoft(out, 'wall', u, z, w, d, layers, plan, tan, true);
    if (detail === 0) continue;
    for (const v of detail === 1
      ? [0.339, 0.806]
      : detail === 2
        ? [0.148, 0.353, 0.66, 0.917]
        : [0.148, 0.238, 0.353, 0.499, 0.66, 0.802, 0.917]) {
      const x = y + h * v;
      const idx = tiers.findIndex(([a]) => a > v);
      const [low, a] = tiers[idx - 1],
        [high, b] = tiers[idx],
        r = mix(a, b, (v - low) / (high - low));
      shapedLoft(
        out,
        'relief',
        u,
        z,
        w,
        d,
        [
          [x - 0.08, r + 0.019],
          [x + 0.081, r + 0.014],
        ],
        plan,
        pale,
      );
    }
    if (detail > 1) {
      const contour = slice(u, z, 0.938 * w, 0.938 * d, profile);
      for (const [i, a] of contour.entries()) {
        const b = contour[(i + 1) % contour.length],
          length = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (length < (detail === 3 ? 0.61 : 1.38)) continue;
        const F = plane(b[0], b[1], a[0] - b[0], a[1] - b[1]);
        const count = Math.max(1, Math.round(length / (detail === 3 ? 0.795 : 1.13)));
        for (const q of detail === 3 ? [0.375, 0.533] : [0.45]) {
          const top = y + q * h;
          for (let j = 0; j < count; j++) {
            niche(
              out,
              F,
              ((j + 0.5) * length) / count,
              top,
              (length / count) * 0.79,
              detail === 3 ? 1.03 : 0.91,
              detail,
              123 * index + j + i * 5 + Math.round(q * 100),
            );
          }
        }
      }
    }
  }
  const verandas = [
    [35.92, mid, 2.12, 2.72, true],
    [23.5, mid - 5.49, 1.63, 1.51, false],
    [23.5, mid + 5.49, 1.63, 1.51, false],
    [11.5, mid - 4.33, 1.74, 1.38, false],
    [11.5, mid + 4.33, 1.74, 1.38, false],
  ];
  for (const [i, [u, z, w, d, entry]] of verandas.entries()) {
    if (detail < 2 && i > 2) continue;
    const y = base + 4.91;
    const lower = (entry ? 1.28 : 1) * w;
    if (entry) {
      for (const s of [-1, 1]) {
        const center = z + s * d * 0.71;
        box(
          out,
          'wall',
          u - lower,
          u + lower,
          center - d * 0.23,
          center + d * 0.23,
          base,
          y - 0.075,
          tan,
        );
      }
    } else
      shapedLoft(
        out,
        'wall',
        u,
        z,
        w,
        d,
        [
          [base, 0.937],
          [base + 0.81, 1.008],
          [base + 1.68, 0.92],
          [base + 3.15, 0.95],
          [y, 0.96],
        ],
        detail === 0 ? square : profile,
        ochre,
        true,
      );
    veranda(out, u, z, w, d, y, detail, entry);
  }
  stair(out, 42.34, 37.68, mid, 1.62, base, base + 5.09, 14, detail);
  if (detail > 0) {
    for (const s of [-1, 1]) {
      const z = mid + s * 1.823;
      box(out, 'wall', 38.19, 40.87, z - 0.243, z + 0.243, base, base + 2.36, baseStone);
      box(out, 'relief', 38.11, 41.11, z - 0.261, z + 0.261, base + 2.36, base + 2.55, pale);
    }
  }
}

function roofs(out, detail) {
  const main = [10.28, mid, base + 7.72, roofHeight - (base + 7.72), 4.85, 4.6];
  shaft(out, ...main, detail, 'main');
  for (const [u, y, top, w, d] of [
    [17.01, base + 7.67, 27.19, 2.75, 2.95],
    [22.0, base + 7.73, 23.36, 4.31, 4.9],
    [29.28, base + 7.7, 19.91, 3.64, 3.72],
    [35.91, base + 7.77, 16.61, 2.49, 2.73],
  ]) {
    shaft(out, u, mid, y, top - y, w, d, detail, 'body');
  }
  if (detail === 0) {
    shaft(out, 10.26, mid + 3.7, base + 7.45, 13.2, 2.02, 2.06, 0, 'body');
    return;
  }
  for (const [u, y, h, w, d] of [
    [6.84, base + 7.31, 16.1, 1.48, 1.37],
    [11.33, base + 7.45, 18.22, 1.86, 1.49],
    [16.76, base + 7.87, 12.97, 1.4, 1.49],
    [22.02, base + 7.58, 8.76, 2.13, 2.05],
  ]) {
    for (const s of [-1, 1]) {
      const offset = u > 20 ? 4.63 : u > 14 ? 3.08 : 4.06;
      shaft(out, u, mid + s * offset, y, h, w, d, detail === 1 ? 0 : detail, 'body');
      if (detail > 1) {
        const layers =
          detail === 3
            ? [
                [base, 0.92],
                [base + 0.58, 0.99],
                [base + 0.76, 0.92],
                [base + 1.58, 0.9],
                [base + 1.71, 0.96],
                [base + 2.93, 0.88],
                [base + 3.02, 0.92],
                [base + 4.03, 0.91],
                [base + 4.22, 0.96],
                [base + 5.22, 0.93],
                [base + 5.36, 0.974],
                [y, 1],
              ]
            : [
                [base, 0.92],
                [base + 1.59, 0.9],
                [base + 1.72, 0.94],
                [base + 4.18, 0.91],
                [y, 1],
              ];
        shapedLoft(
          out,
          'wall',
          u,
          mid + s * offset,
          w * 0.98,
          d * 0.91,
          layers,
          detail === 3 ? octagon : square,
          tan,
          true,
        );
      }
    }
  }
  if (detail > 1) {
    const layers = [
      [base + 7.52, 3.48, 4.31],
      [base + 13.7, 3.06, 3.79],
      [base + 19.24, 2.65, 3.18],
    ];
    for (const [i, [y, h, r]] of layers.entries())
      for (const [j, direction] of [
        [0, [1, 0]],
        [1, [0, 1]],
        [2, [-1, 0]],
        [3, [0, -1]],
      ]) {
        if (detail === 2 && i === 2) continue;
        const [a, b] = direction;
        const offsets = detail === 3 ? [-0.95, 0, 0.95] : [0];
        for (const s of offsets) {
          const w = i === 0 ? 0.73 : i === 1 ? 0.59 : 0.441,
            c = 1 - 0.131 * Math.abs(s),
            jiggle = 0.08 * shade(i * 15 + j);
          shaft(
            out,
            10.28 + a * (r + jiggle) - b * s,
            mid + b * r + a * s,
            y,
            h * c,
            w,
            w * 0.84,
            detail,
            'small',
          );
        }
      }
    for (const [u, y, w, d, h] of [
      [23.0, base + 9.71, 2.51, 3.51, 2.66],
      [28.83, base + 8.91, 2.25, 2.84, 2.32],
      [35.93, base + 8.34, 1.65, 1.77, 1.91],
    ]) {
      for (const s of [-1, 1]) {
        for (const t of detail === 3 ? [-0.96, 0.23, 1.15] : [0.25]) {
          shaft(
            out,
            u + t * w * 0.65,
            mid + s * d,
            y,
            h * (1.09 - 0.12 * Math.abs(t)),
            0.566,
            0.619,
            detail,
            'small',
          );
        }
      }
    }
  }
}

function build(out, detail) {
  terrace(out, detail);
  walls(out, detail);
  roofs(out, detail);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
