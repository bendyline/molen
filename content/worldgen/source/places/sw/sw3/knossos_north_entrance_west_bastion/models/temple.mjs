import {
  beam,
  loft,
  radialRing,
  chamferedRectangle,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  fan,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  limestone: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.97 },
  rubble: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  plaster: { slot: 'trim', graph: 'plaster_lime', roughness: 0.91 },
  paint: { slot: 'roof', graph: 'plaster_lime', roughness: 0.94 },
};
const warm = rgb('bcb29e'),
  pale = rgb('d3c3a1'),
  stone = rgb('b9aa8b'),
  grout = rgb('ada394');
const red = rgb('a6503d'),
  charcoal = rgb('333536'),
  cream = rgb('e0c99b'),
  chalk = rgb('dfdac2');
const gold = rgb('c8a164'),
  blue = rgb('477484'),
  teal = rgb('688b81'),
  bark = rgb('415f55');
const loam = rgb('ad8f79'),
  wine = rgb('793f31'),
  horn = rgb('d2b57a');
const deck = 2.02,
  beamLevel = 4.76;
const tint = (color, key, f = 0.09) =>
  color.map((v, i) => v * (1 + f * Math.sin(key * 3.17 + i * 0.61)));
const block = (out, slot, x0, x1, z0, z1, y0, y1, color) =>
  abox(out, slot, [x0, y0, z0], [x1, y1, z1], color);

function cylindrical(out, slot, x, z, rings, sides, color) {
  loft(
    out,
    slot,
    rings.map(([y, r]) => radialRing(y, r, r, sides, [x, z])),
    color,
  );
}

function pebble(out, x, z, width, depth, lo, hi, color, key) {
  const ring = (y, w, d) =>
    chamferedRectangle(
      x + 0.019 * Math.sin(y * 11 + key),
      y,
      z,
      w,
      d,
      0.043 + 0.027 * Math.sin(key),
    );
  loft(
    out,
    'limestone',
    [
      ring(lo, width * 0.86, depth),
      ring(lo + 0.035, width, depth * 1.09),
      ring(hi - 0.025, width * 0.95, depth * 1.04),
      ring(hi, width * 0.84, depth * 0.96),
    ],
    color,
  );
}

function masonry(out, tier) {
  // Continuous terrace under only the restored west portico and its two southern stumps.
  block(out, 'limestone', -5.94, 3.11, -1.34, 1.14, -0.65, 1.62, warm);
  block(out, 'plaster', -5.96, 3.13, -1.35, 1.16, 1.56, 1.71, gold);
  block(out, 'limestone', -6.0, 3.16, -1.41, 1.22, 1.71, deck, warm);
  if (tier > 0) {
    for (let i = 0; i < 6; i++) {
      const x = -5.9 + i * 1.5;
      block(out, 'limestone', x + 0.025, x + 1.45, 1.143, 1.158, 0.24, 1.54, tint(pale, i));
      block(out, 'plaster', x + 0.019, x + 0.105, 1.148, 1.177, 0.22, 1.52, tint(gold, i, 0.045));
    }
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 6; i++) {
        const x = -5.94 + i * 1.5;
        block(
          out,
          'limestone',
          x + 0.014,
          x + 1.472,
          -1.365,
          -1.336,
          0.12 + j * 0.455,
          0.539 + j * 0.455,
          tint(warm, i + j * 2, 0.07),
        );
      }
  }

  // Exposed southern masonry and the shoulder of the west wall step down from the surviving roof.
  const tiers = [
    [-5.94, -5.28, 2.52],
    [-5.28, -4.66, 2.92],
    [-4.66, -4.08, 3.48],
    [-4.08, -3.56, 4.12],
    [-3.56, -3.04, 4.86],
    [-3.04, -1.2, 5.37],
  ];
  for (const [i, [left, right, height]] of tiers.entries()) {
    block(out, 'rubble', left, right, -1.22, -0.68, deck, height, tint(grout, i, 0.06));
    if (tier < 1) continue;
    const rows = Math.ceil((height - deck) / (tier === 1 ? 0.41 : 0.235));
    for (let j = 0; j < rows; j++) {
      const y = deck + (j * (height - deck)) / rows;
      const h = (height - deck) / rows;
      const cols = Math.ceil((right - left) / (tier === 1 ? 0.66 : 0.38)),
        w = (right - left) / cols;
      for (let k = 0; k < cols; k++) {
        const key = i * 217 + j * 17 + k;
        const x = left + (k + 0.5) * w + Math.sin(key) * 0.025;
        const color = tint(j % 3 === 1 ? pale : stone, key, 0.17);
        if (tier === 1)
          block(
            out,
            'limestone',
            x - w * 0.49,
            x + w * 0.48,
            -0.71,
            -0.621,
            y + 0.014,
            y + h - 0.018,
            color,
          );
        else
          pebble(
            out,
            x,
            -0.672 + 0.014 * Math.sin(key),
            w * (0.91 + 0.06 * Math.sin(key)),
            0.162,
            y + 0.015,
            y + h - 0.013,
            color,
            key,
          );
      }
    }
  }
  block(out, 'rubble', -1.2, 2.93, -1.22, -0.786, deck, 4.75, stone);
  block(out, 'limestone', 2.6, 2.94, -0.79, -0.542, deck, beamLevel, pale);
  block(out, 'rubble', 2.63, 3.04, -1.12, -0.5, 4.61, 4.75, warm);
}

function column(out, x, z, tier, key) {
  const sides = [6, 12, 24, 40][tier];
  const stump = key >= 3,
    h = stump ? (key === 3 ? 1.09 : 0.7) : beamLevel - deck - 0.36;
  const lower = stump ? 0.25 : 0.242,
    upper = stump ? 0.27 : 0.31;
  cylindrical(
    out,
    'limestone',
    x,
    z,
    [
      [deck, 0.31],
      [deck + 0.058, 0.31],
    ],
    sides,
    pale,
  );
  cylindrical(
    out,
    'paint',
    x,
    z,
    [
      [deck + 0.058, lower + 0.01],
      [deck + 0.24, lower + 0.013],
    ],
    sides,
    charcoal,
  );
  cylindrical(
    out,
    'paint',
    x,
    z,
    [
      [deck + 0.24, lower + 0.013],
      [deck + 0.38, lower + 0.016],
      [deck + h, upper],
    ],
    sides,
    tint(red, key, 0.075),
  );
  if (stump) {
    cylindrical(
      out,
      'limestone',
      x,
      z,
      [
        [deck + h - 0.012, upper * 0.995],
        [deck + h + 0.014, upper * 0.981],
      ],
      sides,
      stone,
    );
    return;
  }
  const top = deck + h;
  cylindrical(
    out,
    'paint',
    x,
    z,
    tier === 0
      ? [
          [top, upper],
          [top + 0.152, 0.42],
          [top + 0.226, 0.35],
        ]
      : [
          [top, upper],
          [top + 0.035, 0.325],
          [top + 0.093, 0.397],
          [top + 0.152, 0.42],
          [top + 0.195, 0.383],
          [top + 0.226, 0.35],
        ],
    sides,
    charcoal,
  );
  cylindrical(
    out,
    'plaster',
    x,
    z,
    [
      [top + 0.177, 0.412],
      [top + 0.217, 0.417],
    ],
    sides,
    gold,
  );
  block(out, 'paint', x - 0.43, x + 0.43, z - 0.37, z + 0.37, top + 0.217, beamLevel, charcoal);
}

function cover(out, tier) {
  block(out, 'plaster', -3.01, 3.028, -1.17, 1.19, beamLevel, 4.972, cream);
  block(out, 'plaster', -3.012, 3.031, 1.088, 1.22, 4.97, 5.284, gold);
  block(out, 'plaster', -3.021, 3.036, -1.174, 1.226, 5.26, 5.358, tint(cream, 81, 0.034));
  block(out, 'rubble', -3.078, 3.046, -1.229, 1.245, 5.357, 5.51, warm);
  const count = 16,
    steps = tier === 0 ? 6 : tier === 1 ? 10 : 20;
  for (let i = 0; i < count; i++) {
    const x = -2.83 + (i * 5.64) / (count - 1),
      y = 5.106,
      r = 0.152;
    const rim = Array.from({ length: steps }, (_, j) => {
      const a = (j * 2 * Math.PI) / steps;
      return [x + r * Math.cos(a), y + r * Math.sin(a), 1.232];
    });
    fan(out, 'plaster', rim, tint(chalk, i, 0.035));
  }
  if (tier >= 2) {
    for (let i = 0; i < 8; i++) {
      const x = -2.85 + i * 0.78;
      block(
        out,
        'rubble',
        x,
        Math.min(3.04, x + 0.66),
        1.218,
        1.246,
        5.472,
        5.508,
        tint(stone, i, 0.22),
      );
    }
  }
}

function relief(out, tier) {
  // Shallow authored color shapes interpret the present reconstructed mural and olive.
  // Points are on the plane behind the three columns, with a tiny visible relief separation.
  const point = ([x, y], d) => [x, deck + y, -0.753 + d];
  const patch = (outline, c, d = 0.009) =>
    fan(
      out,
      'paint',
      outline.map((p) => point(p, d)),
      c,
    );
  const path = (outline, c, r, d) => {
    for (let i = 1; i < outline.length; i++)
      beam(out, 'paint', point(outline[i - 1], d), point(outline[i], d), r, r * 0.68, c);
  };
  const panel = [
    [-1.08, 0.095],
    [2.43, 0.095],
    [2.43, 2.505],
    [-0.8, 2.505],
  ];
  patch(panel, blue);
  patch(
    [
      [-1.09, 0.075],
      [2.44, 0.075],
      [2.44, 0.19],
      [-1.09, 0.19],
    ],
    charcoal,
    0.016,
  );
  // Rust-red ground rises under the bull and flattens into the surrounding rocky field.
  for (const [i, x] of [-0.81, -0.2, 0.45, 1.1, 1.77, 2.16].entries()) {
    patch(
      [
        [x - 0.26, 0.18],
        [x + 0.39, 0.18],
        [x + 0.33, 0.57 + 0.07 * Math.sin(i)],
        [x + 0.09, 0.62],
        [x - 0.18, 0.54],
      ],
      tint(wine, i, 0.14),
      0.021 + i * 0.00023,
    );
  }
  const anatomical = [
    [
      [
        [-1.0, 0.62],
        [-0.41, 0.55],
        [0.23, 0.88],
        [0.32, 1.35],
        [-0.04, 1.63],
        [-0.66, 1.71],
        [-0.93, 1.48],
      ],
      wine,
    ],
    [
      [
        [-0.28, 0.84],
        [0.29, 0.58],
        [0.68, 0.62],
        [0.85, 0.82],
        [0.65, 1.14],
        [0.25, 1.42],
        [-0.06, 1.39],
      ],
      red,
    ],
    [
      [
        [0.34, 0.57],
        [0.65, 0.5],
        [0.89, 0.58],
        [0.92, 0.73],
        [0.72, 0.8],
        [0.39, 0.71],
      ],
      wine,
    ],
    [
      [
        [0.31, 1.13],
        [0.65, 1.22],
        [0.59, 1.37],
        [0.36, 1.3],
      ],
      loam,
    ],
  ];
  for (const [i, [p, c]] of anatomical.entries()) patch(p, c, 0.032 + i * 0.005);
  if (tier === 0) return;

  path(
    [
      [0.63, 1.02],
      [0.83, 1.22],
      [1.09, 1.31],
      [1.26, 1.437],
      [1.31, 1.53],
    ],
    horn,
    0.085,
    0.053,
  );
  path(
    [
      [0.56, 1.0],
      [0.78, 1.13],
      [1.01, 1.17],
      [1.19, 1.25],
      [1.29, 1.38],
    ],
    horn,
    0.044,
    0.055,
  );
  patch(
    [
      [0.51, 0.94],
      [0.62, 0.9],
      [0.69, 0.97],
      [0.59, 1.02],
    ],
    charcoal,
    0.062,
  );
  patch(
    [
      [0.61, 0.956],
      [0.633, 0.949],
      [0.648, 0.966],
      [0.62, 0.981],
    ],
    chalk,
    0.063,
  );
  path(
    [
      [1.37, 0.21],
      [1.59, 0.38],
      [1.64, 0.68],
      [1.67, 1.12],
      [1.81, 1.53],
      [1.83, 2.08],
    ],
    bark,
    0.147,
    0.044,
  );
  const branches = [
    [
      [1.67, 1.0],
      [1.44, 1.29],
      [1.3, 1.65],
      [1.12, 1.85],
    ],
    [
      [1.71, 1.3],
      [1.97, 1.59],
      [2.1, 1.88],
      [2.29, 2.08],
    ],
    [
      [1.74, 1.49],
      [1.58, 1.77],
      [1.44, 2.18],
    ],
    [
      [1.81, 1.62],
      [1.97, 1.89],
      [1.95, 2.3],
    ],
  ];
  for (const [i, p] of branches.entries()) {
    path(p, bark, 0.06, 0.052);
    const crown = p.at(-1);
    for (let j = 0; j < [0, 5, 8, 13][tier]; j++) {
      const a = j * 2.399 + i * 0.87,
        t = ((j % 4) + 1) * 0.075,
        x = crown[0] + Math.cos(a) * t,
        y = crown[1] + Math.sin(a) * t;
      if (x < 1.02 || x > 2.34 || y > 2.35) continue;
      patch(
        [
          [x - 0.095, y - 0.029],
          [x + 0.089, y + 0.076],
          [x + 0.059, y + 0.121],
          [x - 0.08, y + 0.023],
        ],
        tint(bark, i * 17 + j, 0.15),
        0.059 + j * 0.00012,
      );
    }
  }
  for (let i = 0; i < 7; i++) {
    const x = -0.86 + i * 0.47;
    path(
      [
        [x - 0.21, 0.21],
        [x - 0.099, 0.29],
        [x + 0.034, 0.41],
        [x + 0.139, 0.335],
        [x + 0.23, 0.19],
      ],
      tint(teal, i, 0.1),
      0.065,
      0.049,
    );
  }
  if (tier >= 2) {
    path(
      [
        [-0.85, 2.38],
        [-0.7, 2.2],
        [-0.47, 2.23],
        [-0.35, 2.39],
      ],
      loam,
      0.09,
      0.033,
    );
    path(
      [
        [0.24, 0.78],
        [0.42, 0.73],
        [0.67, 0.66],
      ],
      loam,
      0.043,
      0.066,
    );
  }
}
function build(out, tier) {
  masonry(out, tier);
  for (const [i, [x, z]] of [
    [-2.2, 0.82],
    [0.04, 0.83],
    [2.28, 0.84],
    [-3.66, 0.77],
    [-5.34, 0.73],
  ].entries())
    column(out, x, z, tier, i);
  cover(out, tier);
  relief(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
