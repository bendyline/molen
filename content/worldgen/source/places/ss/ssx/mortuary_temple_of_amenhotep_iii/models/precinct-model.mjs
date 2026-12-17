import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.99 },
  sandstone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.96 },
  quartzite: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.95 },
  alabaster: { slot: 'trim', graph: 'stone_marble', roughness: 0.88 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.97 },
};

const colors = {
  rubble: rgb('a89c81'),
  sandstone: rgb('b5a083'),
  quartzite: rgb('bc9c85'),
  alabaster: rgb('d1c5a9'),
  granite: rgb('9e9387'),
};
const shade = (color, factor) => color.map((c) => Math.min(1, c * factor));
const variation = (a, b) => Math.sin(a * 2.399963 + b * 1.4417);

function foundation(out, definition, index, level) {
  const { ring, grades, heights, triangles } = definition;
  const base = ring.map(([x, z], i) => [x, grades[i] - 0.64, z]);
  const top = ring.map(([x, z], i) => [x, grades[i] + heights[i], z]);
  for (let i = 0; i < ring.length; i++) {
    const next = (i + 1) % ring.length;
    quad4(
      out,
      'rubble',
      base[i],
      base[next],
      top[next],
      top[i],
      shade(colors.rubble, 0.92 + 0.09 * variation(i, index)),
    );
    if (level < 2) continue;
    const edge = wallFace(ring[i], ring[next]);
    const ran = Math.floor(edge.length / 1.38);
    for (let j = 0; j < ran; j++) {
      const start = ((j + 0.14) * edge.length) / ran;
      const end = ((j + 0.93) * edge.length) / ran;
      const h = 0.15 + (j % 3) * 0.11;
      const a = grades[i] + ((grades[next] - grades[i]) * start) / edge.length;
      const b = grades[i] + ((grades[next] - grades[i]) * end) / edge.length;
      const d = 0.014;
      quad4(
        out,
        'rubble',
        edge.P(start, a + h, d),
        edge.P(end, b + h, d),
        edge.P(end, b + h + 0.038, d),
        edge.P(start, a + h + 0.038, d),
        shade(colors.rubble, 0.68),
      );
    }
  }
  for (const [a, b, c] of triangles) {
    tri(out, 'sandstone', top[a], top[b], top[c], shade(colors.sandstone, 1.06));
  }
}

function erodedStrip(out, { ends, width, height, grades }, index, level) {
  const F = wallFace(...ends);
  const half = width * 0.5;
  const count = level < 2 ? 1 : Math.ceil(F.length / (level === 3 ? 3.1 : 6.6));
  const points = Array.from({ length: count + 1 }, (_, i) => {
    const t = i / count;
    const grade = grades[0] + t * (grades[1] - grades[0]);
    const h = height * (0.87 + 0.14 * variation(index, i));
    return {
      n: F.P(t * F.length, grade - 0.62, half),
      s: F.P(t * F.length, grade - 0.62, -half),
      N: F.P(t * F.length, grade + h, half * 0.78),
      S: F.P(t * F.length, grade + h - 0.05, -half * 0.81),
    };
  });
  const { n, s, N, S } = points[0];
  quad4(out, 'rubble', s, n, N, S, colors.rubble);
  for (const [i, a] of points.slice(0, -1).entries()) {
    const b = points[i + 1];
    const tint = shade(colors.rubble, 0.93 + 0.091 * variation(index, i + 2));
    quad4(out, 'rubble', a.n, b.n, b.N, a.N, tint);
    quad4(out, 'rubble', b.s, a.s, a.S, b.S, tint);
    quad4(out, 'sandstone', a.N, b.N, b.S, a.S, shade(tint, 1.14));
  }
  const b = points.at(-1);
  quad4(out, 'rubble', b.n, b.s, b.S, b.N, colors.rubble);
}

/** A weathered sculptural section is [height, x, z, half-width, half-depth]. */
function carvedStone(out, F, slot, tint, profile, sides, seed, wear = 0.073) {
  const direction = (i) => {
    const angle = (Math.PI * 2 * i) / sides;
    return [Math.cos(angle), Math.sin(angle)];
  };
  const rings = profile.map(([height, across, forward, width, depth], row) =>
    Array.from({ length: sides }, (_, i) => {
      const [x, z] = direction(i);
      const erosion = 1 + wear * variation(seed + row * 3, i);
      return F.P(
        across + x * width * erosion,
        height + wear * 0.53 * variation(seed, i + row),
        forward + z * depth * erosion,
      );
    }),
  );
  for (let r = 1; r < rings.length; r++) {
    const base = rings[r - 1],
      top = rings[r];
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      const color = shade(tint, 0.97 + 0.095 * variation(seed + r, i));
      tri(out, slot, base[j], base[i], top[i], color);
      tri(out, slot, base[j], top[i], top[j], color);
    }
  }
  const top = rings.at(-1);
  const [height, across, forward] = profile.at(-1);
  const middle = F.P(across, height, forward);
  for (let i = 0; i < sides; i++) {
    tri(out, slot, middle, top[(i + 1) % sides], top[i], shade(tint, 1.025));
  }
}

function fragment(out, fragment, index, level) {
  const { p, h, w, d, grade, slot, turn, isColumn } = fragment;
  const f = facade(p, [Math.cos(turn), Math.sin(turn)]);
  if (level === 1 && !isColumn) {
    fbox(out, slot, f, -w / 2, w / 2, grade - 0.35, grade + h, -d / 2, d / 2, colors[slot]);
    return;
  }
  const profile = isColumn
    ? [
        [grade - 0.42, 0, 0, w / 2, d / 2],
        [grade + h * 0.48, 0, 0, w * 0.48, d * 0.5],
        [grade + h, w * 0.07, -d * 0.03, w * 0.43, d * 0.43],
      ]
    : [
        [grade - 0.38, 0, 0, w / 2, d / 2],
        [grade + h * 0.68, 0, 0, w * 0.48, d * 0.44],
        [grade + h, w * 0.12, -d * 0.07, w * 0.35, d * 0.32],
      ];
  carvedStone(
    out,
    f,
    slot,
    colors[slot],
    // District columns are plain tapered hexagonal drums; the mid-height ring starts at street.
    level === 1 ? [profile[0], profile[2]] : profile,
    isColumn ? (level > 2 ? 12 : level > 1 ? 8 : 6) : 6,
    index + 0.58,
    0.15,
  );
}

function statue(out, asset, index, level) {
  const { p, grade, width, depth, material, height, variant } = asset;
  const F = facade(p, site.across);
  const broken = variant === 'broken';
  const crown = variant === 'crown';
  const tint = shades(index, material);
  const base = broken ? 0.115 : 0.159;
  const P = (u, y, v) => F.P(u * width, grade + y * height, v * depth);
  const f = { ...F, P };
  const detail = (rows, seed, wear, slot = material) => {
    const sections =
      level === 0
        ? rows.filter(
            (_, i) => i === 0 || i === rows.length - 1 || i === Math.floor(rows.length / 2),
          )
        : rows;
    const point = sections.map(([y, x, z, w, d]) => [
      grade + y * height,
      x * width,
      z * depth,
      w * width,
      d * depth,
    ]);
    carvedStone(out, F, slot, tint, point, [4, 6, 12, 16][level], seed + index * 2.177, wear);
  };
  const side = broken ? 0.47 : 0.5;
  fbox(
    out,
    broken ? material : 'granite',
    f,
    -side,
    side,
    -0.052,
    base - 0.021,
    -0.5,
    0.5,
    broken ? tint : colors.granite,
  );
  fbox(out, material, f, -0.471, 0.471, base - 0.025, base + 0.021, -0.47, 0.47, tint);
  const hip = broken ? 0.51 : 0.48;
  const shoulder = broken ? 0.93 : 0.76;
  // The throne is a massive backrest and side panels with open air ahead of the knees.
  const throneHeight = broken ? 0.61 : 0.54;
  for (const [a, b] of [
    [-0.38, -0.23],
    [0.23, 0.38],
  ]) {
    fbox(out, material, f, a, b, base, throneHeight, -0.36, 0.12, shade(tint, 0.9));
  }
  fbox(out, material, f, -0.248, 0.248, base, throneHeight + 0.05, -0.396, -0.1, shade(tint, 0.94));
  detail(
    [
      [hip - 0.055, 0, -0.055, 0.308, 0.23],
      [hip + 0.025, 0, -0.026, 0.325, 0.254],
      [hip + (shoulder - hip) * 0.41, broken ? 0.045 : 0, -0.104, 0.268, 0.19],
      [shoulder - 0.045, 0.013, -0.107, 0.355, 0.192],
      [shoulder, broken ? -0.032 : 0, -0.121, 0.307, 0.157],
      [broken ? 0.994 : 0.807, broken ? -0.055 : 0.018, -0.127, broken ? 0.221 : 0.131, 0.104],
    ],
    2.9,
    broken ? 0.128 : 0.065,
  );

  for (const sign of [-1, 1]) {
    const u = sign * 0.187;
    const missing = broken && sign > 0 === (index === 0);
    detail(
      [
        [base + 0.014, u, 0.328, 0.147, 0.153],
        [base + 0.067, u + sign * 0.014, 0.313, 0.139, 0.158],
        [base + 0.13, u, 0.207, 0.098, 0.139],
        [hip - 0.118, u, 0.206, 0.122, 0.119],
        [hip - 0.02, u, 0.216, 0.15, 0.12],
        [hip + 0.055, u, 0.138, 0.145, 0.199],
      ],
      7.31 + sign,
      missing ? 0.18 : 0.073,
    );
    if (missing && level === 0) continue;
    detail(
      [
        [hip + 0.064, sign * 0.234, 0.19, 0.106, 0.177],
        [hip + 0.105, sign * 0.274, 0.13, 0.098, 0.236],
        [hip + 0.13, sign * 0.331, -0.021, 0.097, 0.122],
        [shoulder - 0.112, sign * 0.322, -0.113, 0.091, 0.111],
        [shoulder - (missing ? 0.1 : 0.013), sign * 0.295, -0.14, 0.114, 0.13],
      ],
      4.677 + sign,
      missing ? 0.137 : 0.082,
    );
  }
  if (!broken) {
    detail(
      [
        [0.761, 0.011, -0.146, 0.182, 0.107],
        [0.819, 0.011, -0.103, 0.208, 0.153],
        [0.887, 0.014, -0.103, 0.189, 0.172],
        [crown ? 0.931 : 0.986, 0.006, -0.107, 0.162, 0.129],
        [crown ? 0.946 : 0.998, -0.011, -0.122, 0.141, 0.093],
      ],
      13.12,
      crown ? 0.034 : 0.092,
    );
    if (crown)
      detail(
        [
          [0.922, 0, -0.127, 0.124, 0.125],
          [0.958, 0.007, -0.131, 0.102, 0.099],
          [0.998, 0.003, -0.154, 0.062, 0.066],
        ],
        7.8,
        0.035,
      );
    if (level > 0) {
      detail(
        [
          [0.793, 0.009, 0.012, 0.106, 0.073],
          [0.835, 0.012, 0.033, 0.118, 0.081],
          [0.876, 0.005, 0.033, 0.126, 0.077],
          [0.899, 0.018, -0.003, 0.105, 0.066],
        ],
        9.6,
        0.056,
      );
      detail(
        [
          [0.837, 0.017, 0.09, 0.029, 0.034],
          [0.865, 0.013, 0.1, 0.038, 0.052],
          [0.889, 0.009, 0.071, 0.022, 0.035],
        ],
        8.7,
        0.03,
      );
    }
  }
  if (level === 0) return;
  const attendantU = index % 2 === 0 ? -0.31 : 0.307;
  detail(
    [
      [base + 0.026, attendantU, 0.136, 0.038, 0.051],
      [base + 0.118, attendantU, 0.144, 0.034, 0.048],
      [base + 0.224, attendantU + 0.012, 0.151, 0.045, 0.06],
      [base + 0.263, attendantU + 0.011, 0.161, 0.031, 0.048],
      [base + 0.303, attendantU + 0.007, 0.156, 0.038, 0.046],
    ],
    3.16,
    0.023,
  );

  if (level < 2) return;
  // The remaining seams read at pedestrian distance as repaired blocks and carved folds.
  for (const [i, y] of [base + 0.035, hip + 0.023, shoulder - 0.104].entries()) {
    const z = i === 0 ? 0.459 : i === 1 ? 0.298 : 0.055;
    const wa = i === 0 ? 0.434 : 0.236;
    quad4(
      out,
      material,
      P(-wa, y, z),
      P(wa, y + 0.002, z),
      P(wa, y + 0.005, z),
      P(-wa, y + 0.003, z),
      shade(tint, 0.72),
    );
  }
}

function shades(index, material) {
  return shade(colors[material], [0.91, 1.03, 1.015, 0.945][index]);
}

function build(out, level) {
  site.foundations.forEach((item, i) => {
    foundation(out, item, i, level);
  });
  site.strips.forEach((item, i) => {
    if (level > 0 || i % 3 === 0) erodedStrip(out, item, i, level);
  });
  site.masonry.forEach((item, i) => {
    if (level > 1 || (level === 1 && i % 3 !== 0)) fragment(out, item, i, level);
  });
  if (level > 0)
    site.fragments.forEach((item, i) => {
      fragment(out, item, i, level);
    });
  site.colossi.forEach((item, i) => {
    statue(out, item, i, level);
  });
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
