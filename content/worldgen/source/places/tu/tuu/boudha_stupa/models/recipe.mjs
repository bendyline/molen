/**
 * Boudha Stupa, Kathmandu. Geometry is measured from the dome axis. The
 * terraces deliberately retain their asymmetric offsets in the OSM plan.
 * Heights interpolate the open elevation photos to the published total.
 * Each rendering level includes the stepped plan, dome, harmika and spire.
 * Close views add drawn eyes, recessed niches, gilded courses, stairs and
 * three-dimensional strings of windblown flags. See reference-observations.
 */
import {
  abox,
  extrude,
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  lime: { slot: 'wall', graph: 'stucco', roughness: 0.84, metallic: 0 },
  gilding: { slot: 'roof', graph: 'metal_painted', roughness: 0.37, metallic: 0.44 },
  edge: { slot: 'trim', graph: 'concrete_plain', roughness: 0.63, metallic: 0 },
  paint: { slot: 'trim', graph: 'metal_painted', roughness: 0.76, metallic: 0.02 },
  deck: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93, metallic: 0 },
  flag: { slot: 'trim', graph: 'stucco', roughness: 0.91, metallic: 0, doubleSided: false },
};
const plans = [
  [
    [-18.213, 39.911],
    [-18.331, 34.624],
    [-29.952, 35.042],
    [-29.833, 21.845],
    [-37.055, 21.821],
    [-37.402, -18.9],
    [-29.225, -18.888],
    [-28.917, -31.055],
    [-17.258, -30.837],
    [-17.135, -40.058],
    [24.107, -39.389],
    [24.175, -31.121],
    [36.168, -30.357],
    [36.515, -17.694],
    [44.071, -17.575],
    [43.529, 23.587],
    [35.857, 23.553],
    [36.321, 36.266],
    [23.262, 35.892],
    [23.392, 40.163],
  ],
  [
    [-13.192, 24.561],
    [-23.089, 24.522],
    [-23.053, 14.537],
    [-28.261, 14.518],
    [-28.149, -16.632],
    [-21.973, -16.604],
    [-21.933, -26.883],
    [-12.028, -26.856],
    [-12.014, -32.006],
    [18.652, -31.891],
    [18.634, -26.516],
    [29.449, -26.471],
    [29.408, -15.483],
    [34.307, -15.461],
    [34.2, 14.685],
    [28.565, 14.676],
    [28.526, 25.607],
    [18.072, 25.575],
    [18.063, 30.239],
    [-13.213, 30.118],
  ],
  [
    [-9.406, 19.371],
    [-17.867, 19.335],
    [-17.83, 10.33],
    [-21.849, 10.319],
    [-21.765, -13.055],
    [-16.776, -13.036],
    [-16.75, -21.656],
    [-8.689, -21.627],
    [-8.674, -25.019],
    [-0.143, -24.983],
    [-0.142, -26.459],
    [0.786, -26.455],
    [0.778, -24.889],
    [4.658, -24.879],
    [4.656, -26.444],
    [5.444, -26.442],
    [5.443, -24.966],
    [14.002, -24.934],
    [13.992, -21.317],
    [24.217, -21.283],
    [24.181, -11.625],
    [28.041, -11.612],
    [27.961, 10.173],
    [23.38, 10.147],
    [23.343, 20.381],
    [12.889, 20.348],
    [12.869, 24.034],
    [-9.427, 23.958],
  ],
];
const { PI, cos, sin, sqrt } = Math;
const tau = 2 * PI;
const white = rgb('f4f1e7'),
  shade = rgb('d5cdbd'),
  paving = rgb('ba9271'),
  gold = rgb('e9ad35'),
  lit = rgb('ffd567'),
  bronze = rgb('9b591c'),
  black = rgb('211b21'),
  blue = rgb('164b9c'),
  red = rgb('af1923');
const palette = [blue, white, red, rgb('27764c'), rgb('f3c127')];

function draw(out, level) {
  const at = (...a) => a[level];
  const spin = (slot, rings, n, color, center = [0, 0]) =>
    lathe(
      out,
      slot,
      center,
      rings.map(([y, r]) => [y, r, r]),
      n,
      color,
      { capBottom: true },
    );
  const block = (r, a, b, c, slot = 'gilding') => abox(out, slot, [-r, a, -r], [r, b, r], c);
  const side = (i) => facade([0, 0], [cos((i * PI) / 2), sin((i * PI) / 2)]);
  const corners = [
    [-29, 34],
    [-28, -30],
    [35, -29],
    [35, 35],
  ];
  // Plastered stepped platforms. Keep every cornice inside the mapped edge.
  for (let i = 0; i < 3; i++) {
    const ring = plans[i],
      y = [3.12, 5.26, 7.4][i];
    const scaled = (s) => ring.map(([x, z]) => [x * s, z * s]);
    extrude(out, 'lime', scaled(level ? 0.994 : 1), [-3.62, 3.09, 5.23][i], y, white, {
      bottom: i === 0,
      topSlot: 'deck',
      topColor: paving,
    });
    if (level) {
      extrude(out, 'edge', ring, y - 0.24, y - 0.08, white, { bottom: true });
      if (level >= 2) {
        extrude(out, 'edge', scaled(0.998), y - 0.35, y - 0.255, shade, { bottom: true });
        extrude(out, 'edge', scaled(0.999), y - 0.04, y + 0.08, white, {
          bottom: true,
          holes: [scaled(0.985)],
        });
      }
    }
  }
  // The two projections on the north edge mark the stair axis.
  if (level >= 2) {
    for (const [y, x, len] of [
      [3.12, 39.56, 7.7],
      [5.26, 31.84, 6.9],
    ]) {
      const n = at(0, 0, 7, 14);
      for (let j = 0; j < n; j++)
        abox(
          out,
          'edge',
          [0.6, y - 0.14, -x + (j * len) / n],
          [4.8, y + (2.14 * (j + 1)) / n, -x + len + 0.07],
          shade,
        );
      for (const a of [0.1, 4.81]) {
        for (let j = 0; j < n; j++)
          abox(
            out,
            'lime',
            [a, y - 0.1, -x + (j * len) / n],
            [a + 0.48, y + 0.56 + (2.14 * (j + 1)) / n, -x + ((j + 1) * len) / n],
            white,
          );
      }
    }
  }
  const n = at(16, 32, 72, 144);
  spin(
    'lime',
    [
      [7.32, 18.29],
      [8.65, 18.29],
      [8.86, 17.99],
    ],
    n,
    white,
  );
  if (level) {
    spin(
      'edge',
      [
        [7.39, 18.48],
        [7.55, 18.48],
        [7.64, 18.31],
      ],
      n,
      shade,
    );
    spin(
      'edge',
      [
        [8.57, 18.32],
        [8.64, 18.49],
        [8.75, 18.49],
        [8.82, 18.2],
      ],
      n,
      white,
    );
  }
  // Model each of the 108 openings around the drum. At street distance
  // keep just the dark reveal. Small gold insets stand in for reliefs.
  if (level >= 2)
    for (let i = 0; i < 108; i++) {
      const a = (tau * i) / 108,
        F = facade([0, 0], [cos(a), sin(a)]);
      const box = (x, w, y, h, d, l, c, slot = 'edge') =>
        fbox(out, slot, F, x - w / 2, x + w / 2, y, y + h, d, l, c, { bottom: true });
      box(0, 0.419, 7.89, 0.51, 18.245, 18.308, black);
      if (level === 3) {
        for (const s of [-1, 1]) box(s * 0.244, 0.071, 7.83, 0.605, 18.241, 18.394, white);
        box(0, 0.62, 8.41, 0.097, 18.25, 18.43, white);
        box(0, 0.52, 7.8, 0.09, 18.25, 18.376, shade);
        box(0, 0.136, 7.94, 0.23, 18.31, 18.341, bronze, 'gilding');
        box(0, 0.093, 8.16, 0.089, 18.312, 18.355, lit, 'gilding');
      }
    }
  const rows = at(4, 9, 17, 32);
  spin(
    'lime',
    Array.from({ length: rows + 1 }, (_, i) => [
      8.78 + 9.41 * sin((PI * i) / 2 / rows),
      18 * cos((PI * i) / 2 / rows),
    ]),
    n,
    white,
  );
  // Square gilded harmika and projecting textile valance.
  block(3.58, 17.68, 20.51, gold);
  block(4.04, 20.29, 21.33, red, 'paint');
  if (level) {
    for (const [a, r, c] of [
      [21.27, 4.075, blue],
      [21.42, 4.085, lit],
      [21.57, 4.047, blue],
    ])
      block(r, a, a + 0.15, c, 'paint');
  }
  for (let i = 0; i < 4; i++) {
    const F = side(i);
    const disk = (x, y, w, h, d, c, segments) => {
      const p = (j) => F.P(x + w * cos((j * tau) / segments), y + h * sin((j * tau) / segments), d);
      for (let j = 0; j < segments; j++) tri(out, 'paint', F.P(x, y, d), p(j), p(j + 1), c);
    };
    const strip = (f, depth, color, count) => {
      const pair = (t) => {
        const [x, y, w] = f(t);
        return [F.P(x, y - Math.max(0.009, w), depth), F.P(x, y + Math.max(0.009, w), depth)];
      };
      for (let j = 0; j < count; j++) {
        const [a, b] = pair(j / count),
          [c, d] = pair((j + 1) / count);
        // The two eyes sweep away from the center in opposite directions.
        if (f(0)[0] < f(1)[0]) quad4(out, 'paint', a, c, d, b, color);
        else quad4(out, 'paint', b, d, c, a, color);
      }
    };
    if (level === 3)
      for (let j = 0; j < 36; j++) {
        const u = (j - 18) * 0.22;
        fbox(
          out,
          'paint',
          F,
          u,
          u + 0.076,
          20.25 + 0.035 * cos(j),
          21.26,
          4.035,
          4.077,
          rgb('971826'),
          { bottom: true },
        );
      }
    for (const s of [-1, 1]) {
      const m = at(4, 9, 16, 34);
      const eye = (t, w) => [
        s * (0.34 + 2.39 * t),
        19.395 + 0.36 * t - 0.083 * sin(PI * t),
        w * sin(t * PI) ** 0.7,
      ];
      strip((t) => eye(t, 0.383), 3.598, black, m);
      if (level) {
        strip((t) => eye(0.056 + 0.873 * t, 0.295), 3.617, white, m);
        disk(s * 1.42, 19.548, 0.342, 0.261, 3.634, blue, m);
        disk(s * 1.42, 19.566, 0.179, 0.185, 3.65, black, m);
        strip(
          (t) => [
            s * (0.11 + 2.85 * t),
            19.62 + 0.73 * sin(PI * 0.83 * t) ** 0.74,
            0.09 * sin(PI * t) ** 0.4,
          ],
          3.676,
          black,
          m,
        );
        if (level >= 2) {
          disk(s * 1.42 - 0.074, 19.642, 0.05, 0.049, 3.683, white, 12);
          strip(
            (t) => {
              const [x, y, h] = eye(t, 0.383);
              return [x, y - h - 0.051, 0.038 * sin(PI * t)];
            },
            3.606,
            red,
            m,
          );
        }
      }
    }
    if (level) {
      disk(0, 20.134, 0.094, 0.095, 3.66, red, 12);
      const m = at(0, 10, 20, 38);
      const loop = (t) => {
        const a = t * PI * 2.13 - 0.32,
          r = 0.052 + 0.298 * t;
        return [r * cos(a), 18.885 + r * sin(a)];
      };
      const curve = (a, b) => {
        const [x, y] = loop(a),
          [u, v] = loop(b),
          l = Math.hypot(u - x, v - y),
          dx = (0.046 * (v - y)) / l,
          dy = (0.046 * (x - u)) / l;
        quad4(
          out,
          'paint',
          F.P(x + dx, y + dy, 3.651),
          F.P(u + dx, v + dy, 3.651),
          F.P(u - dx, v - dy, 3.651),
          F.P(x - dx, y - dy, 3.651),
          white,
        );
      };
      for (let j = 0; j < m; j++) curve(j / m, (j + 1) / m);
      const [x, y] = loop(1);
      strip((t) => [x - (x + 0.09) * t, y - 0.53 * t, 0.071], 3.657, white, 3);
    }
  }
  // Thirteen square courses narrowing toward the parasol.
  for (let k = 0; k < 13; k++) {
    const y = 21.28 + 0.69 * k,
      r = 3.77 - 0.213 * k;
    block(r, y, y + 0.69, k % 2 ? rgb('e6a235') : gold);
    if (level >= 2) block(r + 0.035, y + 0.602, y + 0.706, lit);
    if (level === 3) {
      const count = Math.ceil((2 * r) / 0.57);
      for (let i = 0; i < 4; i++)
        for (let j = 1; j < count; j++) {
          const u = -r + (2 * r * j) / count;
          fbox(
            out,
            'gilding',
            side(i),
            u - 0.009,
            u + 0.009,
            y + 0.017,
            y + 0.597,
            r - 0.01,
            r + 0.018,
            bronze,
          );
        }
    }
  }
  const crown = at(8, 16, 32, 64);
  spin(
    'gilding',
    [
      [30.19, 1.34],
      [30.42, 1.56],
      [30.6, 1.53],
      [30.72, 1.22],
      [32.36, 1.18],
    ],
    crown,
    bronze,
  );
  if (level) {
    spin(
      'flag',
      [
        [30.86, 1.54],
        [31.93, 1.33],
        [32.19, 1.6],
      ],
      crown,
      rgb('e69829'),
    );
    spin(
      'paint',
      [
        [32, 1.55],
        [32.21, 1.65],
      ],
      crown,
      blue,
    );
  }
  spin(
    'gilding',
    [
      [32.19, 1.87],
      [32.49, 1.9],
      [32.73, 1.76],
      [33.09, 1.09],
      [33.27, 0.5],
      [34.7, 0.19],
      [35.02, 0.31],
      [35.29, 0.26],
      [36, 0],
    ],
    crown,
    lit,
  );
  if (level >= 2)
    for (let j = 0; j < at(0, 0, 16, 48); j++) {
      const a = (tau * j) / at(0, 0, 16, 48);
      spin(
        'gilding',
        [
          [31.92, 0.042],
          [32.12, 0.089],
          [32.38, 0.046],
        ],
        6,
        gold,
        [1.836 * cos(a), 1.836 * sin(a)],
      );
    }
  // Sagged strings radiate to posts just inside the corner returns. The
  // two-sided flag fabric is static. Cloth lengths vary slightly by panel.
  if (level)
    for (const [x, z] of corners) {
      spin(
        'gilding',
        [
          [3.03, 0.111],
          [6.31, 0.087],
          [6.39, 0.02],
        ],
        at(0, 5, 7, 10),
        bronze,
        [x, z],
      );
      const density = at(0, 1, 2, 4),
        span = Math.hypot(x, z);
      for (let j = 0; j < density; j++) {
        const count = at(0, 14, 39, 69),
          sag = at(0, 1, 1.49, 1.7) + 0.71 * j;
        const cloth = (t, h) => {
          const f = (1.21 + (span - 1.21) * t) / span,
            sway = 0.16 * h + 0.49 * (j - 1.5) * sin(PI * t);
          return [
            f * x + (sway * z) / span,
            30.46 - 24.4 * t - 4 * sag * t * (1 - t) - h,
            f * z - (sway * x) / span,
          ];
        };
        for (let k = 0; k < count; k++) {
          const a = (k + 0.005) / count,
            b = (k + 0.995) / count,
            h = (level === 1 ? 0.64 : 0.441) + 0.053 * sin(k * 3.1 + j);
          const c = palette[k % 5];
          // A thin folded hem gives each flag a physical reverse face in the
          // shared renderer, which only draws the front of a triangle.
          const front = [cloth(a, 0), cloth(b, 0), cloth(b, h - 0.027), cloth(a, h)];
          const back = front.map(([u, v, w]) => [
            u - (0.024 * z) / span,
            v,
            w + (0.024 * x) / span,
          ]);
          quad4(out, 'flag', ...front, c);
          quad4(out, 'flag', back[3], back[2], back[1], back[0], c);
          for (let q = 0; q < 4; q++) {
            const j = (q + 1) % 4;
            quad4(out, 'flag', front[j], front[q], back[q], back[j], c);
          }
        }
      }
    }
}
const build = outward(draw, {
  maxTriangles: [1000, 4000, 16000, 64000],
  dropUnseen: true,
  open: [],
});
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

