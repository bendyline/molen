import { createRequire } from 'node:module';
import { quad4, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');
export const surfaces = {
  masonry: { slot: 'wall', graph: 'stone_drywall', roughness: 0.98 },
  wet: { slot: 'trim', graph: 'stone_basalt_raw', roughness: 0.96 },
  brick: { slot: 'trim', graph: 'brick_flemish', roughness: 0.95 },
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.96 },
  soil: { slot: 'foundation', graph: 'gravel', roughness: 0.99 },
};
const colors = {
  core: [0.309, 0.238, 0.181],
  red: [0.429, 0.301, 0.215],
  dark: [0.231, 0.19, 0.154],
  lime: [0.468, 0.44, 0.399],
  crust: [0.445, 0.475, 0.332],
  root: [0.344, 0.249, 0.18],
  sand: [0.532, 0.423, 0.338],
};
const rand = (n) => ((53 * n + 33 * (n % 11) + 17) % 157) / 156;
const shade = (v, weight) => v.map((n) => n * weight);
const lerp = (a, b, t) => a + (b - a) * t;
const { uAxis, vAxis, grade } = site.frame;
const P = (u, y, v) => [
  u * uAxis[0] + v * vAxis[0],
  y + u * grade[0] + v * grade[1],
  u * uAxis[1] + v * vAxis[1],
];

function profile(out, frame, rim, hole, thickness, slot, tone) {
  const path = [...rim, ...hole];
  const cuts = earcut(path.flat(), hole.length ? [rim.length] : []);
  for (let i = 0; i < cuts.length; i += 3) {
    const [a, b, c] = cuts.slice(i, i + 3).map((k) => path[k]);
    tri(out, slot, frame(...a, 0), frame(...b, 0), frame(...c, 0), tone);
    tri(
      out,
      slot,
      frame(...c, thickness),
      frame(...b, thickness),
      frame(...a, thickness),
      shade(tone, 0.86),
    );
  }
  for (const ring of [rim, hole]) {
    const inside = ring === hole;
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        b = ring[(i + 1) % ring.length];
      const corners = [
        frame(...a, 0),
        frame(...a, thickness),
        frame(...b, thickness),
        frame(...b, 0),
      ];
      if (inside) corners.reverse();
      quad4(out, 'wet', ...corners, shade(colors.core, 0.78 + rand(i + 33) * 0.22));
    }
  }
}

function crust(out, frame, points, offset, tint, slot, backside = false) {
  const cuts = earcut(points.flat());
  for (let i = 0; i < cuts.length; i += 3) {
    const order = cuts.slice(i, i + 3);
    if (backside) order.reverse();
    tri(out, slot, ...order.map((k) => frame(...points[k], offset)), tint);
  }
}

function survivor(out, detail) {
  const wall = (u, y, thick) => P(u, y, 3.75 - thick);
  const width =
    detail === 0
      ? [
          [-3.9, -0.36],
          [4.12, -0.36],
          [4.05, 1.2],
          [2.4, 1.45],
          [1.4, 2.05],
          [0.53, 3.62],
          [-0.41, 3.92],
          [-3.62, 4.13],
        ]
      : [
          [-3.92, -0.38],
          [4.14, -0.38],
          [4.1, 0.44],
          [4.02, 1.14],
          [3.28, 1.27],
          [2.87, 1.26],
          [2.41, 1.46],
          [1.93, 1.48],
          [1.79, 1.86],
          [1.39, 2.05],
          [0.99, 2.17],
          [0.88, 2.56],
          [0.55, 3.56],
          [0.4, 3.82],
          [-0.39, 3.91],
          [-0.88, 3.93],
          [-1.02, 4.02],
          [-2.55, 4.08],
          [-2.83, 4.03],
          [-3.58, 4.17],
          [-3.73, 3.84],
          [-3.77, 3.39],
          [-3.86, 2.79],
          [-3.92, 1.88],
        ];
  const window = [
    [-2.59, 2.03],
    [-0.98, 2.07],
    [-0.93, 3.33],
    [-2.6, 3.36],
  ];
  const thickness = 0.66;
  profile(out, wall, width, window, thickness, 'masonry', colors.core);
  const westPlaster = [
    [-3.73, 2.91],
    [-3.4, 2.35],
    [-3.12, 2.57],
    [-2.68, 2.64],
    [-2.66, 3.44],
    [-0.86, 3.42],
    [-0.83, 3.11],
    [-0.65, 2.68],
    [-0.19, 2.65],
    [-0.34, 2.39],
    [-0.53, 1.87],
    [0.03, 1.98],
    [0.48, 2.51],
    [0.65, 2.87],
    [0.45, 3.6],
    [-0.2, 3.75],
    [-0.89, 3.67],
    [-1.32, 3.93],
    [-2.51, 3.98],
    [-3.54, 4.07],
  ];
  if (detail >= 1) {
    crust(out, wall, westPlaster, -0.016, colors.lime, 'lime');
    crust(
      out,
      wall,
      westPlaster.map(([x, y]) => [x, y - 0.028]),
      thickness + 0.016,
      shade(colors.lime, 0.81),
      'lime',
      true,
    );
    const topBeam = [
      wall(-2.6, 3.31, -0.025),
      wall(-0.93, 3.28, -0.025),
      wall(-0.92, 3.34, -0.052),
      wall(-2.61, 3.38, -0.052),
    ];
    quad4(out, 'wood', ...topBeam, colors.root);
    for (let i = 0; i < (detail === 1 ? 8 : 13); i++) {
      const x0 = (i / 13) * 7.76 - 3.85,
        x1 = x0 + 0.48 + 0.09 * rand(i + 56);
      const height = 0.068 + 0.04 * rand(i + 4);
      quad4(
        out,
        'wet',
        wall(x0, 0.45, -0.027),
        wall(x1, 0.45, -0.027),
        wall(x1, 0.45 + height, -0.042),
        wall(x0, 0.45 + height, -0.042),
        shade(colors.dark, 0.92 + 0.18 * rand(i)),
      );
    }
  }
  if (detail < 2) return;
  const bands = detail === 2 ? 5 : 7;
  const num = detail === 2 ? 11 : 17;
  for (let j = 0; j < bands; j++) {
    for (let i = 0; i < num; i++) {
      const key = j * num + i;
      if (rand(key + 41) < 0.13) continue;
      const u = -3.72 + ((i + 0.04 + (j % 2) * 0.14 + 0.22 * rand(key)) * 7.3) / num;
      const v = 0.15 + j * (1.39 / bands) + rand(key + 38) * 0.041;
      if (u > 2.1 && v > 0.94 + 0.29 * (3.9 - u)) continue;
      const h = 0.112 + 0.071 * rand(key + 67);
      const w = ((0.57 + 0.32 * rand(key + 13)) * 7.3) / num;
      const pieces = [
        [u, v + h * 0.23],
        [u + w * 0.81, v],
        [u + w, v + h * 0.45],
        [u + w * 0.77, v + h],
        [u + w * 0.18, v + h * 0.87],
      ];
      const tone = shade(colors.red, 0.78 + 0.42 * rand(key + 9));
      crust(out, wall, pieces, -0.025 - 0.018 * rand(key + 57), tone, 'masonry');
      if (rand(key + 13) > 0.54) {
        crust(
          out,
          wall,
          pieces,
          thickness + 0.023,
          shade(colors.core, 0.87 + rand(key + 29) * 0.27),
          'masonry',
          true,
        );
      }
    }
  }
  for (let i = 0; i < 6; i++) {
    const y = 2.02 + 0.19 * i,
      h = 0.13 + rand(i + 31) * 0.05,
      w = 0.12 + rand(i + 5) * 0.16;
    for (const edge of [-2.605 - w, -0.925]) {
      crust(
        out,
        wall,
        [
          [edge, y],
          [edge + w, y + 0.006],
          [edge + w - 0.018, y + h],
          [edge + 0.028, y + h],
        ],
        -0.037,
        shade(colors.red, 0.84 + 0.14 * rand(i + 32)),
        'brick',
      );
    }
  }
}

function rubble(out, detail) {
  for (const [index, item] of site.fragments.entries()) {
    const { start, end, rise, depth } = item;
    const [x, z] = end.map((v, i) => v - start[i]);
    const length = Math.hypot(x, z);
    const face = (u, y, d) =>
      P(start[0] + (x * u + z * d) / length, y, start[1] + (z * u - x * d) / length);
    const rough = detail === 0 ? 3 : Math.max(3, Math.ceil(length / (detail === 1 ? 1.4 : 0.51)));
    const ridge = Array.from({ length: rough + 1 }, (_, i) => {
      const n = i / rough;
      const a = lerp(rise[0], rise[1], n);
      return [n * length, Math.max(0.12, a + 0.22 * (rand(i + index * 19) - 0.45))];
    });
    const rim = [[0, -0.4], [length, -0.4], ...ridge.reverse()];
    profile(
      out,
      face,
      rim,
      [],
      depth,
      'masonry',
      shade(colors.core, 0.9 + 0.19 * rand(index + 27)),
    );
    if (detail < 2) continue;
    for (let i = 0; i < rough; i++) {
      const n = Math.min(length - 0.06, ((i + 0.23) * length) / rough);
      const m = Math.min(length - 0.035, n + (length / rough) * 0.52);
      const c = shade(
        rand(i + index * 7) > 0.6 ? colors.crust : colors.red,
        0.87 + rand(i + 5) * 0.23,
      );
      const h = Math.min(rise[0], rise[1]) * 0.45;
      crust(
        out,
        face,
        [
          [n, 0.12],
          [m, 0.081],
          [m - 0.022, h],
          [n + 0.02, h + 0.04],
        ],
        -0.027,
        c,
        'masonry',
      );
    }
  }
}

function floor(out, detail) {
  const n = [2, 3, 6, 7][detail];
  const width = 8.3;
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const [a, b, c, d] = [i, i + 1, j, j + 1].map((v) => (v / n - 0.5) * width);
      const y = 0.08,
        k = i + j * n;
      quad4(
        out,
        'soil',
        P(a, y, c),
        P(a, y, d),
        P(b, y, d),
        P(b, y, c),
        shade(colors.sand, 0.94 + 0.1 * rand(k)),
      );
    }
  }
}

function build(out, detail) {
  floor(out, detail);
  rubble(out, detail);
  survivor(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
