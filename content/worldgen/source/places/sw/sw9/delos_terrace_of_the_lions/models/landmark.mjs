import {
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.93 },
  rubble: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.97 },
  coping: { slot: 'trim', graph: 'stone_granite', roughness: 0.94 },
  support: { slot: 'trim', graph: 'metal_painted', roughness: 0.85 },
};
const warmMarble = rgb('e8dfcf'),
  paleMarble = rgb('d7d0c0'),
  wornMarble = rgb('bfb5a6'),
  coolMarble = rgb('c8c1b4'),
  shadow = rgb('8e8276'),
  bronze = rgb('74685a'),
  rubble = rgb('9a8c74'),
  darkRubble = rgb('746d5d'),
  paleCap = rgb('c3b9a7'),
  ash = rgb('918879');
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
const chance = (n) => ((n * 47 + 13 + (n % 13) * 23) % 71) / 70;

function frame(stand) {
  const [x, z] = stand.local,
    rad = (stand.bearing * Math.PI) / 180;
  const fx = Math.sin(rad),
    fz = -Math.cos(rad),
    ax = fz,
    az = -fx;
  const P = (u, y, v) => [x + u * ax + v * fx, y, z + u * az + v * fz];
  const facade = wallFace([x, z], [x + ax, z + az]);
  return { P, facade };
}
const smooth = (out, P, slot, a, b, level, color) => {
  const n = [5, 7, 13, 18][level];
  const rings = a.map(([v, y, r, h, shift = 0]) =>
    Array.from({ length: n }, (_, i) => {
      const angle = (i / n) * 2 * Math.PI + Math.PI / 2;
      return P(shift + r * Math.cos(angle), y + h * Math.sin(angle), v);
    }),
  );
  const first = a[0],
    last = a.at(-1);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    tri(out, slot, P(first[4] ?? 0, first[1], first[0]), rings[0][j], rings[0][i], color);
    for (let k = 1; k < rings.length; k++) {
      const c = mix(color, b ?? color, 0.1 + 0.14 * chance(5 * i + 3 * k));
      // Separate triangles let the sculpted envelope bend across each joint without a folded normal.
      tri(out, slot, rings[k - 1][i], rings[k - 1][j], rings[k][j], c);
      tri(out, slot, rings[k - 1][i], rings[k][j], rings[k][i], c);
    }
    tri(out, slot, P(last[4] ?? 0, last[1], last[0]), rings.at(-1)[i], rings.at(-1)[j], color);
  }
};

function limb(out, P, slices, level, shade) {
  const n = level < 2 ? 4 : 9;
  const rings = slices.map(([y, x, z, r, s]) =>
    Array.from({ length: n }, (_, i) => {
      const a = (-2 * Math.PI * i) / n + Math.PI / 4;
      return P(x + r * Math.cos(a), y, z + s * Math.sin(a));
    }),
  );
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    for (let k = 1; k < rings.length; k++) {
      tri(out, 'marble', rings[k - 1][i], rings[k - 1][j], rings[k][j], shade);
      tri(out, 'marble', rings[k - 1][i], rings[k][j], rings[k][i], shade);
    }
  }
}

function pad(out, { P, facade }, s, level) {
  const g = s.grade,
    y = g + s.baseHeight;
  const u = 0.59 + chance(s.index + 11) * 0.08,
    v = 1.24 + chance(s.index + 7) * 0.11;
  fbox(
    out,
    'rubble',
    facade,
    -u,
    u,
    g - 0.28,
    y - 0.093,
    -v,
    v,
    mix(rubble, darkRubble, 0.21 + 0.36 * chance(s.index)),
  );
  const c = 0.096;
  fbox(out, 'coping', facade, -u - 0.014, u + 0.014, y - c, y, -v - 0.026, v + 0.028, paleCap, {
    bottom: true,
  });
  if (level === 0) return;
  for (let j = 0, number = level === 1 ? 4 : 7; j < number; j++) {
    const ht = (s.baseHeight - 0.13) / number;
    const top = g + (j + 1) * ht + 0.02;
    const bottom = top - ht * 0.83;
    for (const side of [-1, 1])
      for (let k = 0; k < 5; k++) {
        const p = lerp(-v, v, (k + (j % 2) * 0.25) / 5);
        const b = Math.min(v - 0.016, p + lerp(0.27, 0.46, chance(j * 31 + k + s.index)));
        if (b - p < 0.05) continue;
        const a0 = side * u,
          a1 = side * (u + 0.027 + chance(j + k) * 0.021);
        const points = [
          P(a1, bottom, p),
          P(a1, bottom + 0.009, b),
          P(a1, top, b - 0.036),
          P(a1, top - 0.013, p + 0.014),
        ];
        quad4(
          out,
          'rubble',
          ...(side < 0 ? points : points.toReversed()),
          mix(rubble, j % 4 === 0 ? ash : darkRubble, chance(j * 9 + k * 3) * 0.78),
        );
        if (level < 2) continue;
        const returnFace = [
          P(a0, top - 0.013, p + 0.014),
          P(a1, top - 0.013, p + 0.014),
          P(a1, top, b - 0.036),
          P(a0, top, b - 0.036),
        ];
        quad4(
          out,
          'rubble',
          ...(side < 0 ? returnFace : returnFace.toReversed()),
          mix(paleCap, rubble, 0.4),
        );
      }
    for (const side of [-1, 1])
      for (let k = 0; k < 3; k++) {
        const a = lerp(-u, u, (k + (j % 2) * 0.18) / 3);
        const b = Math.min(u - 0.02, a + 0.25 + chance(j + k * 7) * 0.14);
        if (b - a < 0.05) continue;
        const z = side * (v + 0.026 + chance(j + k) * 0.012);
        const points = [
          P(a, bottom, z),
          P(b, bottom, z),
          P(b - 0.024, top, z),
          P(a + 0.012, top - 0.014, z),
        ];
        quad4(
          out,
          'rubble',
          ...(side > 0 ? points : points.toReversed()),
          mix(rubble, darkRubble, 0.14 + chance(j * 9 + k * 3) * 0.6),
        );
      }
  }
}

const torso = [
  [-0.91, 0.263, 0.1, 0.109],
  [-0.82, 0.345, 0.199, 0.169],
  [-0.65, 0.461, 0.235, 0.207],
  [-0.39, 0.527, 0.233, 0.204],
  [-0.17, 0.591, 0.222, 0.23],
  [0.092, 0.673, 0.214, 0.261],
  [0.317, 0.822, 0.223, 0.312],
  [0.46, 0.989, 0.218, 0.38],
  [0.56, 1.151, 0.196, 0.349],
  [0.634, 1.302, 0.151, 0.263],
  [0.664, 1.43, 0.133, 0.152],
];
const headTop = [
  [0.395, 1.465, 0.051, 0.066],
  [0.488, 1.514, 0.124, 0.126],
  [0.579, 1.56, 0.174, 0.139],
  [0.683, 1.56, 0.157, 0.131],
  [0.774, 1.561, 0.124, 0.082],
  [0.868, 1.569, 0.105, 0.043],
  [0.917, 1.558, 0.093, 0.029],
];
const jaw = [
  [0.526, 1.385, 0.075, 0.085],
  [0.618, 1.363, 0.129, 0.09],
  [0.759, 1.382, 0.106, 0.053],
  [0.842, 1.394, 0.09, 0.037],
  [0.865, 1.411, 0.081, 0.021],
];

const select = (a, ids) => ids.map((i) => a[i]);

function replica(out, { P, facade }, s, level) {
  const g = s.grade + s.baseHeight,
    l = s.width / 1.855,
    h = s.height / 1.694;
  const point = (u, y, v) => P(u, g + y * h, v * l);
  const tint = mix(warmMarble, paleMarble, 0.28 + chance(s.index * 9 + 2) * 0.27);
  const x0 = (s.index % 2 === 0 ? 1 : -1) * (0.01 + 0.015 * chance(s.index));
  const soften = (rings) => rings.map(([z, y, rx, ry, x = 0]) => [z, y, rx, ry, x + x0]);
  smooth(
    out,
    point,
    'marble',
    soften(level === 0 ? select(torso, [0, 3, 7, 10]) : torso),
    coolMarble,
    level,
    tint,
  );
  smooth(
    out,
    point,
    'marble',
    soften(level === 0 ? select(headTop, [0, 2, 6]) : headTop),
    paleMarble,
    level,
    tint,
  );
  smooth(
    out,
    point,
    'marble',
    soften(level === 0 ? select(jaw, [0, 4]) : jaw),
    wornMarble,
    level,
    tint,
  );
  for (const side of [-1, 1]) {
    const b = level === 0 ? 0.162 : 0.145 + chance(s.index + 3) * 0.012;
    const beginning = [
      [0, side * b, 0.735, 0.075, 0.152],
      [0.126, side * b, 0.693, 0.068, 0.113],
      [0.352, side * b, 0.637, 0.06, 0.065],
      [0.607, side * 0.15, 0.56, 0.071, 0.095],
      [0.865, side * 0.142, 0.472, 0.096, 0.113],
    ];
    const outer = [
      [0, side * 0.129, -0.67, 0.08, 0.153],
      [0.133, side * 0.139, -0.737, 0.085, 0.126],
      [0.246, side * 0.148, -0.815, 0.083, 0.106],
      [0.406, side * 0.167, -0.738, 0.104, 0.122],
      [0.624, side * 0.116, -0.603, 0.115, 0.121],
    ];
    limb(
      out,
      point,
      level === 0 ? select(beginning, [0, 4]) : beginning,
      level,
      mix(tint, paleMarble, 0.35),
    );
    limb(
      out,
      point,
      level === 0 ? select(outer, [0, 3, 4]) : outer,
      level,
      mix(tint, wornMarble, 0.21),
    );
  }
  fbox(
    out,
    'marble',
    facade,
    -0.305,
    0.305,
    g - 0.039,
    g + 0.035,
    -0.955 * l,
    1.01 * l,
    mix(tint, ash, 0.14),
  );
  if (level === 0) return;
  for (const side of [-1, 1]) {
    // Small rounded ears set into the high head, and the shallow eye incision.
    const earPoint = (x, y, z) => point(x + side * 0.139, y, z);
    smooth(
      out,
      earPoint,
      'marble',
      [
        [0.516, 1.602, 0.026, 0.05],
        [0.555, 1.622, 0.047, 0.049],
        [0.588, 1.612, 0.025, 0.033],
      ],
      grayEar,
      Math.min(level, 2),
      paleMarble,
    );
    if (level > 1) {
      const cheek = 0.151;
      const a = [
        point(side * cheek, 1.598, 0.652),
        point(side * (cheek - 0.009), 1.583, 0.712),
        point(side * (cheek + 0.005), 1.563, 0.676),
      ];
      tri(out, 'marble', ...(side < 0 ? a : a.toReversed()), mix(shadow, paleMarble, 0.18));
      // Worn nicks vary the surviving top lip without blocking the mouth opening.
      const nm = [
        point(side * 0.064, 1.547, 0.905),
        point(side * 0.021, 1.547, 0.921),
        point(side * 0.045, 1.567, 0.919),
      ];
      tri(out, 'marble', ...(side < 0 ? nm : nm.toReversed()), mix(wornMarble, shadow, 0.31));
    }
  }
  if (s.support)
    fbox(
      out,
      'support',
      facade,
      -0.028,
      0.026,
      g + 0.013,
      g + 0.89 * h,
      0.34 * l,
      0.366 * l,
      bronze,
    );
}
const grayEar = rgb('b7b0a6');

function fragment(out, { P, facade }, s, level) {
  const g = s.grade + s.baseHeight;
  const point = (u, y, v) => P(u, g + y * s.height, v * s.width);
  const first =
    s.index === 3
      ? [
          [-0.331, 0.177, 0.091, 0.16],
          [-0.191, 0.376, 0.186, 0.353],
          [-0.09, 0.459, 0.198, 0.441],
          [0.088, 0.394, 0.161, 0.351],
          [0.288, 0.262, 0.064, 0.173],
        ]
      : [
          [-0.382, 0.145, 0.102, 0.128],
          [-0.262, 0.366, 0.162, 0.313],
          [-0.076, 0.495, 0.171, 0.488],
          [0.061, 0.434, 0.175, 0.411],
          [0.197, 0.321, 0.114, 0.283],
          [0.284, 0.169, 0.064, 0.128],
        ];
  const simple = level === 0 ? select(first, [0, 2, first.length - 1]) : first;
  smooth(
    out,
    point,
    'marble',
    simple,
    wornMarble,
    Math.min(2, level),
    mix(paleMarble, wornMarble, 0.25),
  );
  if (level > 0) {
    const base = 0.2 * s.width;
    fbox(
      out,
      'marble',
      facade,
      -0.184,
      0.186,
      g - 0.036,
      g + 0.12,
      -base - 0.13,
      base + 0.07,
      mix(paleMarble, ash, 0.12),
    );
  }
}

function build(out, level) {
  for (const stand of site.row) {
    const target = frame(stand);
    pad(out, target, stand, level);
    if (stand.kind === 'standing') replica(out, target, stand, level);
    else fragment(out, target, stand, level);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
