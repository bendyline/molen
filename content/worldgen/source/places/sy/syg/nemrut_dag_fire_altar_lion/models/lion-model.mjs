import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import fit from '../group-fit.json' with { type: 'json' };

export const surfaces = { stone: surface('foundation', 'stone_limestone_raw', 0.96) };
const stone = palette({
  light: 'b9b5a3',
  gray: 'a4a28f',
  worn: 'ada694',
  lichen: '989d88',
  groove: '797767',
  fresh: 'b6aa96',
  deep: '67695d',
});
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const map = ([x, y, z]) => [
  x * fit.xAxis[0] + z * fit.front[0],
  y,
  x * fit.xAxis[1] + z * fit.front[1],
];

function sculpt(out, points, normal, color) {
  face(out, 'stone', points.map(map), map(normal), color);
}

function random(a, b) {
  let n = Math.imul(a + 76, 73856093) ^ Math.imul(b + 101, 19349663);
  n = Math.imul(n ^ (n >>> 14), 2246822519);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Section controls describe its present carved profile, from the worn paws to the eroded crown.
const body = [
  [-0.19, 0.225, -0.425, 0.282],
  [-0.015, 0.271, -0.463, 0.33],
  [0.23, 0.281, -0.445, 0.324],
  [0.49, 0.267, -0.391, 0.284],
  [0.76, 0.241, -0.329, 0.26],
  [0.98, 0.253, -0.291, 0.313],
  [1.16, 0.251, -0.244, 0.352],
  [1.34, 0.217, -0.222, 0.288],
  [1.49, 0.191, -0.199, 0.224],
  [1.62, 0.162, -0.176, 0.173],
  [1.72, 0.106, -0.115, 0.115],
];
const skull = [
  [1.49, 0.132, -0.133, 0.186],
  [1.56, 0.169, -0.157, 0.224],
  [1.67, 0.182, -0.171, 0.253],
  [1.76, 0.151, -0.155, 0.217],
  [1.825, 0.103, -0.12, 0.174],
  [1.86, 0.055, -0.086, 0.092],
];
const snout = [
  [1.506, 0.075, 0.144, 0.36],
  [1.535, 0.117, 0.122, 0.416],
  [1.61, 0.133, 0.115, 0.425],
  [1.671, 0.124, 0.104, 0.395],
  [1.715, 0.092, 0.118, 0.298],
];
const jaw = [
  [1.384, 0.069, 0.136, 0.231],
  [1.419, 0.086, 0.14, 0.335],
  [1.455, 0.091, 0.147, 0.374],
  [1.475, 0.068, 0.133, 0.341],
];

function ring([y, width, back, front], count, seed, level) {
  return Array.from({ length: count }, (_, i) => {
    const a = (i * 2 * Math.PI) / count,
      k = Math.cos(a),
      s = Math.sin(a);
    const chip = level >= 2 ? (random(seed, i) - 0.5) * (0.011 + 0.003 * level) : 0;
    const flatX = Math.sign(k) * Math.pow(Math.abs(k), 0.78);
    const flatZ = Math.sign(s) * Math.pow(Math.abs(s), 0.87);
    return [
      width * flatX + chip,
      y + chip * 0.64,
      mix(back, front, 0.5 + 0.5 * flatZ) - chip * 0.4,
    ];
  });
}

function solid(out, sections, level, seed, color) {
  const count = [8, 12, 16, 24][level];
  const rows = sections.map((row, i) => ring(row, count, seed + i, level));
  for (let j = 1; j < rows.length; j++)
    for (let i = 0; i < count; i++) {
      const k = (i + 1) % count,
        a = rows[j - 1][i],
        b = rows[j - 1][k],
        c = rows[j][k],
        d = rows[j][i];
      const normal = [a[0] + b[0], 0.03, a[2] + b[2] - sections[j][2] - sections[j][3]];
      const hue = blend(
        color,
        random(j + seed, i) > 0.62 ? stone.lichen : stone.fresh,
        0.11 + random(i, j + seed) * 0.24,
      );
      sculpt(out, [a, b, c], normal, hue);
      sculpt(out, [a, c, d], normal, blend(hue, stone.light, random(i, seed + j) * 0.11));
    }
  sculpt(out, rows[0], [0, -1, 0], color);
  sculpt(out, rows.at(-1), [0, 1, 0], blend(color, stone.light, 0.2));
}

function frontOf(x, y) {
  const n = Math.max(
      1,
      body.findIndex((row) => row[0] >= y),
    ),
    a = body[n - 1],
    b = body[n];
  const t = (y - a[0]) / (b[0] - a[0]),
    width = mix(a[1], b[1], t);
  const angle = Math.max(0, 1 - Math.pow(Math.abs(x) / width, 2 / 0.78));
  return mix(mix(a[2], b[2], t), mix(a[3], b[3], t), 0.5 + 0.5 * Math.pow(angle, 0.435));
}

function rib(out, path, width, tint, offset = 0.014) {
  const rows = path.map(([x, y], i) => {
    const w = width * (0.3 + 0.7 * Math.sin((Math.PI * (i + 1)) / (path.length + 1)));
    return [
      [x - w, y, frontOf(x - w, y) + offset * 0.45],
      [x, y + 0.009, frontOf(x, y) + offset],
      [x + w, y, frontOf(x + w, y) + offset * 0.4],
    ];
  });
  for (let j = 1; j < rows.length; j++) {
    const [a, b, c] = rows[j - 1],
      [d, e, f] = rows[j];
    sculpt(out, [a, b, e, d], [0, 0, 1], tint);
    sculpt(out, [b, c, f, e], [0, 0, 1], blend(tint, stone.groove, 0.32));
  }
}

function mane(out, level) {
  const count = [2, 4, 5, 7][level];
  for (const s of [-1, 1])
    for (let n = 0; n < count; n++) {
      const y = 1.405 - n * 0.072 + 0.02 * (random(n + 41, s) - 0.5),
        x = 0.13 + n * 0.006,
        drift = 0.02 * (random(n, s) - 0.5);
      rib(
        out,
        [
          [s * (x + 0.029), y],
          [s * (x + 0.018 + drift), y - 0.068],
          [s * (x - 0.016 + drift), y - 0.127],
          [s * (x - 0.053 + drift), y - 0.174],
          [s * (x - 0.072), y - 0.222],
        ],
        0.019 - n * 0.0014,
        blend(stone.light, stone.gray, random(n, s)),
        0.021,
      );
    }
  for (const side of [-1, 1]) {
    // The weathered curve above each haunch is shallow stone relief.
    const sideArc = [
      [0.258, 0.012, -0.362],
      [0.273, 0.119, -0.346],
      [0.284, 0.246, -0.279],
      [0.282, 0.354, -0.209],
      [0.273, 0.437, -0.144],
      [0.266, 0.517, -0.116],
      [0.251, 0.582, -0.137],
    ];
    const step = level === 0 ? 2 : 1;
    for (let i = step; i < sideArc.length; i += step) {
      const a = sideArc[i - step],
        b = sideArc[i];
      const supports = [
        a,
        b,
        [b[0] + 0.011, b[1] - 0.026, b[2] + 0.028],
        [a[0] + 0.008, a[1] - 0.019, a[2] + 0.025],
      ].map(([x, y, z]) => [x * side, y, z]);
      sculpt(out, supports, [side, 0, 0.02], blend(stone.gray, stone.worn, 0.33));
    }
    if (level > 0) {
      const s = side;
      sculpt(
        out,
        [
          [s * 0.09, 1.713, 0.286],
          [s * 0.121, 1.697, 0.271],
          [s * 0.148, 1.699, 0.233],
          [s * 0.133, 1.724, 0.253],
        ],
        [s * 0.54, 0.26, 0.68],
        blend(stone.groove, stone.gray, 0.24),
      );
    }
  }
  if (level >= 2) {
    rib(
      out,
      [
        [0.138, 0.88],
        [0.178, 0.79],
        [0.175, 0.72],
        [0.203, 0.66],
        [0.203, 0.52],
        [0.182, 0.46],
      ],
      0.0065,
      stone.groove,
      0.027,
    );
    rib(
      out,
      [
        [-0.147, 0.47],
        [-0.115, 0.41],
        [-0.135, 0.35],
        [-0.102, 0.25],
        [-0.107, 0.16],
      ],
      0.0049,
      stone.groove,
      0.02,
    );
    rib(
      out,
      [
        [-0.018, 0.64],
        [-0.061, 0.54],
        [-0.043, 0.45],
        [-0.036, 0.39],
      ],
      0.006,
      stone.groove,
      0.022,
    );
  }
}

function build(out, level) {
  solid(out, body, level, 90, stone.gray);
  solid(out, skull, level, 154, stone.worn);
  solid(out, snout, level, 289, stone.light);
  solid(out, jaw, level, 324, stone.worn);
  const shifted = (x0) => ({
    addConvexPolygon: (slot, ref, pts, n, uv, tint) => {
      const dx = fit.xAxis[0] * x0,
        dz = fit.xAxis[1] * x0;
      out.addConvexPolygon(
        slot,
        ref,
        pts.map(([x, y, z]) => [x + dx, y, z + dz]),
        n,
        uv,
        tint,
      );
    },
  });
  for (const s of [-1, 1]) {
    // The narrow original forelegs become broader, worn feet at the rock base.
    const paw = [
      [-0.186, 0.066, -0.18, 0.2 + s * 0.004],
      [-0.022, 0.074, -0.14, 0.392],
      [0.101, 0.072, -0.105, 0.367],
      [0.242, 0.065, -0.049, 0.326],
      [0.491, 0.07, -0.038, 0.292],
      [0.712, 0.079, -0.09, 0.271],
      [0.91, 0.055, -0.053, 0.271],
    ];
    solid(shifted(s * 0.122), paw, level, 400 + s, stone.worn);
    const haunch = [
      [0.016, 0.095, -0.471, 0.02],
      [0.14, 0.116, -0.47, 0.025],
      [0.318, 0.122, -0.432, 0.013],
      [0.459, 0.108, -0.39, -0.005],
      [0.554, 0.068, -0.326, -0.032],
    ];
    solid(shifted(s * 0.186), haunch, level, 498 + s, stone.gray);
  }
  sculpt(
    out,
    [
      [-0.074, 1.466, 0.236],
      [0.075, 1.469, 0.239],
      [0.076, 1.51, 0.251],
      [-0.064, 1.507, 0.263],
    ],
    [0, 0, 1],
    stone.deep,
  );
  mane(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
