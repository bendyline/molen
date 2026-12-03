import {
  beam,
  loft,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../lion-plan.json' with { type: 'json' };

export const surfaces = {
  basalt: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.98 },
  frame: { slot: 'trim', graph: 'concrete_plain', roughness: 0.94 },
  infill: { slot: 'foundation', graph: 'gravel', roughness: 0.99 },
  rails: { slot: 'trim', graph: 'metal_painted', roughness: 0.87 },
};

const F = facade([0, 0], plan.axis[0]);
const P = F.P,
  turn = 2 * Math.PI;
const stone = rgb('7e796c'),
  rubbed = rgb('8b8273'),
  weather = rgb('6f695e');
const seam = rgb('4c4840'),
  concrete = rgb('8b8c83'),
  gravel = rgb('b5aea0'),
  rail = rgb('353931');
const tone = (c, v) => c.map((n) => n * v);
const noise = (i, j) =>
  ((((i * i * 521 + i * 737 + j * 2893 + 1137) % 10007) + 10007) % 10007) / 10006;
const B = (out, m, u, U, y, Y, v, V, c) => fbox(out, m, F, u, U, y, Y, v, V, c);
const platform = 1.174,
  stoneBase = 1.293;

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const rect = (x, z) => [
  [-x, -z],
  [x, -z],
  [x, z],
  [-x, z],
];

function ringAt(out, slot, foot, y, cap, Y, c) {
  for (let i = 0; i < 4; i++) {
    const k = (i + 1) % 4;
    const [a, b, d, e] = [foot[i], foot[k], cap[i], cap[k]];
    quad4(out, slot, P(b[0], y, b[1]), P(a[0], y, a[1]), P(d[0], Y, d[1]), P(e[0], Y, e[1]), c);
  }
}
function cover(out, slot, r, y, c) {
  const [a, b, d, e] = [...r].reverse();
  quad4(out, slot, P(a[0], y, a[1]), P(b[0], y, b[1]), P(d[0], y, d[1]), P(e[0], y, e[1]), c);
}
function mount(out, rank) {
  const curb = plan.curb.slice().reverse(),
    inset = curb.map(([u, v]) => [u * 0.965, v * 0.953]);
  ringAt(out, 'frame', curb, -0.19, curb, 0.081, concrete);
  ringAt(out, 'frame', inset, 0.081, inset, 0.06, concrete);
  cover(out, 'infill', inset, 0.059, gravel);
  for (let i = 0; i < 4; i++) {
    const k = (i + 1) % 4;
    quad4(
      out,
      'frame',
      P(curb[k][0], 0.081, curb[k][1]),
      P(curb[i][0], 0.081, curb[i][1]),
      P(inset[i][0], 0.081, inset[i][1]),
      P(inset[k][0], 0.081, inset[k][1]),
      tone(concrete, 1.16),
    );
  }

  const base = rect(2.31, 1.61),
    cap = rect(1.91, 1.265);
  if (rank === 0) ringAt(out, 'frame', base, 0.06, cap, 1.096, concrete);
  else {
    for (let j = 0; j < 4; j++) {
      const n = (j + 1) % 4;
      const la = base[j],
        ra = base[n],
        lb = cap[j],
        rb = cap[n];
      const use = (u, t, shift = 0) => {
        const a = mix(la, lb, t),
          b = mix(ra, rb, t),
          p = mix(a, b, u);
        const y = 0.06 + t * 1.036;
        return P(p[0] * (1 + shift), y, p[1] * (1 + shift));
      };
      const panel = (slot, a, b, h, k, c, shift = 0) =>
        quad4(out, slot, use(b, h, shift), use(a, h, shift), use(a, k, shift), use(b, k, shift), c);
      panel('infill', 0, 1, 0, 1, tone(gravel, 0.87), -0.016);
      panel('frame', 0, 0.058, 0, 1, concrete);
      panel('frame', 0.942, 1, 0, 1, tone(concrete, 0.995));
      panel('frame', 0.058, 0.942, 0, 0.095, tone(concrete, 0.99));
      panel('frame', 0.058, 0.942, 0.873, 1, tone(concrete, 1.12));
    }
  }
  cover(out, 'frame', cap, 1.096, concrete);
  B(out, 'frame', -1.96, 1.96, 1.096, 1.143, -1.32, 1.32, tone(concrete, 1.12));
  B(out, 'frame', -1.58, 1.58, 1.143, platform, -1.04, 1.04, tone(concrete, 0.915));
  const foot = [
    [-1.027, -0.64],
    [1.035, -0.6],
    [1.068, 0.58],
    [-1.08, 0.61],
  ];
  const crown = [
    [-1.013, -0.55],
    [0.991, -0.56],
    [1.036, 0.556],
    [-1.05, 0.566],
  ];
  ringAt(out, 'basalt', foot, platform, crown, stoneBase + 0.034, tone(weather, 1.07));
  cover(out, 'basalt', crown, stoneBase + 0.034, rubbed);
  if (rank === 0) return;
  const posts = [];
  for (let i = 0; i < 4; i++) {
    const n = (i + 1) % 4;
    for (let j = 0; j < 3; j++) {
      if (j === 1 && (i === 0 || i === 2) && rank === 1) continue;
      const [u, v] = mix(inset[i], inset[n], j / 3);
      posts.push([u, v]);
      B(out, 'rails', u - 0.033, u + 0.033, 0.061, 0.613, v - 0.033, v + 0.033, rail);
      if (rank > 1)
        B(
          out,
          'rails',
          u - 0.095,
          u + 0.095,
          0.064,
          0.084,
          v - 0.092,
          v + 0.092,
          tone(rail, 1.076),
        );
    }
  }
  if (rank > 1) {
    for (let j = 0; j < posts.length; j++) {
      const [u, v] = posts[j],
        [U, V] = posts[(j + 1) % posts.length];
      const a = P(u, 0.503, v),
        b = P(U, 0.503, V),
        m = P((u + U) * 0.5, 0.486, (v + V) * 0.5);
      beam(out, 'rails', a, m, 0.009, 0.009, rail);
      beam(out, 'rails', m, b, 0.009, 0.009, rail);
    }
  }
}

const body = [
  [-0.987, 0.875, 0.185, 0.247, -0.027],
  [-0.91, 0.922, 0.355, 0.413, -0.015],
  [-0.754, 0.974, 0.405, 0.45, -0.021],
  [-0.56, 0.971, 0.397, 0.401, -0.012],
  [-0.31, 0.96, 0.388, 0.38, 0.011],
  [-0.092, 1.01, 0.402, 0.386, 0.014],
  [0.084, 1.15, 0.46, 0.438, 0.007],
  [0.254, 1.187, 0.531, 0.481, 0.001],
  [0.414, 1.251, 0.551, 0.447, 0.008],
  [0.56, 1.321, 0.502, 0.406, 0.022],
  [0.679, 1.369, 0.437, 0.369, 0.027],
  [0.786, 1.351, 0.381, 0.322, 0.019],
  [0.887, 1.349, 0.327, 0.262, 0.015],
  [0.968, 1.386, 0.249, 0.213, 0.001],
  [1.016, 1.387, 0.198, 0.165, -0.005],
  [1.046, 1.399, 0.121, 0.105, -0.013],
];

function lionBody(out, rank) {
  const n = [8, 12, 19, 27][rank];
  const sections = rank === 0 ? body.filter((_v, i) => i % 2 === 0 || i === body.length - 1) : body;
  const rings = sections.map(([x, y, r, s, v], k) =>
    Array.from({ length: n }, (_, j) => {
      const a = (j * turn) / n;
      const b = Math.cos(a),
        c = Math.sin(a);
      const m = 1 + (rank === 0 ? 0.018 : 0.033) * (2 * noise(k, j + 90) - 1);
      const peak = k < n / 2 && b > 0.62 ? 1.013 : 1;
      const thump =
        rank > 1 && k > 0 && k < sections.length - 1 ? 0.008 * (noise(j + 7, k + 9) - 0.5) : 0;
      return P(x + thump, stoneBase + y + b * r * m * peak, v + c * s * m);
    }),
  );
  loft(out, 'basalt', rings, stone, { cap: false });
  const rear = P(-1.003, stoneBase + 0.874, -0.026),
    front = P(1.07, stoneBase + 1.405, -0.016);
  for (let j = 0; j < n; j++) {
    const k = (j + 1) % n;
    tri(out, 'basalt', rear, rings[0][k], rings[0][j], tone(weather, 0.99));
    tri(
      out,
      'basalt',
      front,
      rings.at(-1)[j],
      rings.at(-1)[k],
      tone(stone, 0.81 + 0.09 * noise(j, 17)),
    );
  }
}

function limb(out, levels, detail, tint = stone) {
  const rings = levels.map(([u, y, v, rx, rz], i) =>
    Array.from({ length: detail }, (_, j) => {
      const a = (j * turn) / detail;
      const m = 0.96 + noise(i, j + 51) * 0.073;
      return P(u + Math.cos(a) * rx * m, stoneBase + y, v - Math.sin(a) * rz * m);
    }),
  );
  loft(out, 'basalt', rings, tint);
}

function sculptFigure(out, rank, n) {
  const point = (pos) => P(pos[0], stoneBase + pos[1], pos[2]);
  const sph = (a, b, c) =>
    sphere(out, 'basalt', point(a), b, c, n, Math.max(4, Math.floor(n * 0.55)));
  const c = tone(rubbed, 0.94);
  sph([0.1, 0.185, 0.075], [0.484, 0.183, 0.259], c);
  sph([0.567, 0.251, 0.187], [0.154, 0.192, 0.158], tone(rubbed, 1.005));
  limb(
    out,
    [
      [-0.502, 0.065, 0.115, 0.225, 0.177],
      [-0.513, 0.207, 0.144, 0.219, 0.161],
      [-0.502, 0.345, 0.147, 0.129, 0.139],
      [-0.523, 0.424, 0.165, 0.079, 0.086],
    ],
    n,
    tone(rubbed, 0.95),
  );
  if (rank > 0) {
    sph([-0.625, 0.129, 0.281], [0.272, 0.104, 0.116], tone(rubbed, 1.01));
    sph([0.328, 0.132, 0.296], [0.235, 0.096, 0.132], tone(rubbed, 1.03));
    sph([0.752, 0.103, 0.229], [0.21, 0.075, 0.117], tone(rubbed, 0.99));
  }
  if (rank > 1) {
    const a = point([0.34, 0.22, 0.313]),
      b = point([0.58, 0.319, 0.317]),
      c0 = point([0.647, 0.25, 0.32]);
    tri(out, 'basalt', a, b, c0, tone(rubbed, 0.92));
  }
}

function details(out, rank, n) {
  for (const side of [-1, 1]) {
    limb(
      out,
      [
        [0.618, 0.028, side * 0.355, 0.256, 0.149],
        [0.616, 0.108, side * 0.35, 0.237, 0.161],
        [0.55, 0.252, side * 0.337, 0.163, 0.135],
        [0.483, 0.444, side * 0.337, 0.144, 0.128],
        [0.453, 0.677, side * 0.328, 0.175, 0.161],
        [0.411, 0.918, side * 0.298, 0.245, 0.171],
        [0.37, 1.085, side * 0.277, 0.266, 0.152],
      ],
      n,
      tone(stone, 1 + side * 0.035),
    );
    limb(
      out,
      [
        [-0.771, 0.028, side * 0.329, 0.158, 0.137],
        [-0.779, 0.165, side * 0.339, 0.137, 0.149],
        [-0.778, 0.353, side * 0.337, 0.143, 0.13],
        [-0.793, 0.544, side * 0.326, 0.154, 0.146],
        [-0.758, 0.741, side * 0.313, 0.221, 0.177],
        [-0.714, 0.95, side * 0.292, 0.263, 0.178],
        [-0.689, 1.079, side * 0.238, 0.219, 0.168],
      ],
      n,
      tone(stone, 0.975),
    );
    limb(
      out,
      [
        [0.695, 1.604, side * 0.22, 0.104, 0.061],
        [0.649, 1.726, side * 0.232, 0.09, 0.07],
        [0.59, 1.786, side * 0.215, 0.062, 0.047],
        [0.577, 1.814, side * 0.215, 0.035, 0.034],
      ],
      Math.max(6, Math.floor(n * 0.82)),
      tone(weather, 1.08),
    );
  }
  limb(
    out,
    [
      [-0.918, 0.098, -0.027, 0.088, 0.067],
      [-0.944, 0.363, -0.032, 0.079, 0.058],
      [-0.943, 0.62, -0.048, 0.063, 0.048],
      [-0.923, 0.866, -0.072, 0.046, 0.043],
      [-0.893, 1.096, -0.072, 0.039, 0.042],
    ],
    Math.max(5, Math.floor(n * 0.7)),
    tone(stone, 0.948),
  );
  if (rank === 0) return;
  // Worn projections across the muzzle and eyes read differently from the broad mane.
  sphere(
    out,
    'basalt',
    P(1.028, stoneBase + 1.439, -0.011),
    [0.058, 0.077, 0.111],
    tone(stone, 0.915),
    n,
    7,
  );
  for (const side of [-1, 1]) {
    const brow = P(0.867, stoneBase + 1.545, side * 0.243);
    sphere(out, 'basalt', brow, [0.105, 0.042, 0.055], tone(stone, 1.015), n, 5);
    const facet = [
      [0.923, 1.506, side * 0.231],
      [0.879, 1.532, side * 0.272],
      [0.791, 1.54, side * 0.29],
    ];
    const p = facet.map(([u, y, v]) => P(u, stoneBase + y, v));
    if (side > 0) tri(out, 'basalt', p[2], p[1], p[0], tone(weather, 0.89));
    else tri(out, 'basalt', p[0], p[1], p[2], tone(weather, 0.89));
    if (rank > 1) {
      const p = P(0.989, stoneBase + 1.351, side * 0.169);
      const q = P(1.046, stoneBase + 1.321, side * 0.106);
      const r = P(1.013, stoneBase + 1.3, side * 0.134);
      if (side > 0) tri(out, 'basalt', r, q, p, tone(seam, 1.06));
      else tri(out, 'basalt', p, q, r, tone(seam, 1.06));
    }
  }
}

function build(out, rank) {
  mount(out, rank);
  lionBody(out, rank);
  const n = [7, 10, 16, 21][rank];
  sculptFigure(out, rank, n);
  details(out, rank, n);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
