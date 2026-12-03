import { createRequire } from 'node:module';
import { normalize } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  outwardRing,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

const terrain = createRequire(
  new URL('../../../../../../../../packages/terrain/package.json', import.meta.url),
);
const worldgen = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const { intersection } = terrain('polygon-clipping');
const earcut = worldgen('earcut').default;

export const surfaces = {
  clay: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.96 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.99 },
};
const clay = rgb('e5d6b5');
const lightClay = rgb('eae2ca');
const salt = rgb('f2e7ca');
const rustSand = rgb('b77a4c');
const dust = rgb('d5bea0');
const crack = rgb('ae9471');
const bark = rgb('594532');
const grayBark = rgb('705b43');
const darkBark = rgb('30241b');
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const clamp = (value) => Math.min(1, Math.max(0, value));
const subtract = (a, b) => a.map((v, i) => v - b[i]);
const cross = ([x, y, z], [a, b, c]) => [y * c - z * b, z * a - x * c, x * b - y * a];
const { gridOrigin, spacing, metersAboveDatum, blendWidth } = site.elevationControl;
const outline = outwardRing(site.outline);
const domain = [[...outline, outline[0]]];
const extent = [0, 1].map((i) => [
  Math.min(...outline.map((v) => v[i])),
  Math.max(...outline.map((v) => v[i])),
]);

function rimDistance(x, z) {
  let closest = Infinity;
  for (let i = 0; i < outline.length; i++) {
    const [a, b] = outline[i];
    const [u, v] = outline[(i + 1) % outline.length];
    const dx = u - a,
      dz = v - b;
    const t = clamp(((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz));
    closest = Math.min(closest, (x - a - t * dx) ** 2 + (z - b - t * dz) ** 2);
  }
  return Math.sqrt(closest);
}

function nativeHeight(x, z) {
  const a = (x - gridOrigin[0]) / spacing,
    b = (z - gridOrigin[1]) / spacing;
  const i = Math.floor(a),
    j = Math.floor(b);
  const first = metersAboveDatum[j],
    second = metersAboveDatum[j + 1];
  const u = a - i,
    v = b - j;
  return (
    (first[i] * (1 - u) + first[i + 1] * u) * (1 - v) +
    (second[i] * (1 - u) + second[i + 1] * u) * v
  );
}

function grade(x, z) {
  const distance = rimDistance(x, z);
  const blend = clamp(distance / blendWidth);
  const smooth = blend * blend * (3 - 2 * blend);
  const dryFloor =
    -0.85 +
    0.0038 * z +
    0.0011 * x +
    0.48 * Math.cos(z * 0.008 - x * 0.004) +
    0.12 * Math.sin(x * 0.04 + z * 0.017);
  return nativeHeight(x, z) * (1 - smooth) + dryFloor * smooth;
}

function tint(x, z) {
  const edge = rimDistance(x, z);
  const saltDeposit =
    0.32 + 0.19 * Math.sin(x * 0.026 + z * 0.016) + 0.24 * Math.cos(-x * 0.009 + z * 0.021);
  const bare = mix(clay, lightClay, clamp(saltDeposit));
  const debris =
    0.13 + 0.095 * Math.cos(x * 0.051 - z * 0.056) + 0.12 * Math.sin(x * 0.07 + z * 0.033);
  const body = mix(mix(bare, dust, clamp(debris)), salt, 0.09);
  const rim = clamp((31 - edge) / 31) * (0.62 + 0.3 * Math.cos(x * 0.046 + z * 0.054));
  return mix(body, rustSand, rim);
}

function upFace(out, a, b, c, color) {
  const orientation = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  if (Math.abs(orientation) < 0.00001) return;
  tri(out, 'clay', a, ...(orientation > 0 ? [b, c] : [c, b]), color);
}

function floorMesh(out, stage) {
  const step = [64, 42, 32, 17][stage];
  const [[minX, maxX], [minZ, maxZ]] = extent;
  for (let x = minX; x < maxX; x += step)
    for (let z = minZ; z < maxZ; z += step) {
      const x1 = Math.min(x + step, maxX),
        z1 = Math.min(z + step, maxZ);
      const cells = intersection(domain, [
        [
          [x, z],
          [x1, z],
          [x1, z1],
          [x, z1],
          [x, z],
        ],
      ]);
      for (const parcel of cells) {
        const contour = parcel[0].slice(0, -1);
        const vertices = contour.map(([u, v]) => [u, grade(u, v), v]);
        const indices = earcut(contour.flat());
        for (let i = 0; i < indices.length; i += 3) {
          const [a, b, c] = indices.slice(i, i + 3).map((v) => vertices[v]);
          upFace(out, a, b, c, tint((a[0] + b[0] + c[0]) / 3, (a[2] + b[2] + c[2]) / 3));
        }
      }
    }
  // Keep the join sealed against the existing ground at each detail level.
  for (let i = 0; i < outline.length; i++) {
    const [x, z] = outline[i],
      [u, v] = outline[(i + 1) % outline.length];
    const a = [x, grade(x, z) + 0.03, z],
      b = [u, grade(u, v) + 0.03, v];
    const c = [u, b[1] - 6, v],
      d = [x, a[1] - 6, z];
    tri(out, 'clay', a, b, c, rustSand);
    tri(out, 'clay', a, c, d, rustSand);
  }
}

const silhouettes = [
  {
    stem: [
      [0, 0, 0, 1.14],
      [-0.024, 0.17, 0.013, 1.01],
      [0.037, 0.35, 0.054, 0.91],
      [0.024, 0.58, 0.027, 0.62],
      [0.135, 0.73, 0.04, 0.39],
      [0.2, 0.88, 0.05, 0.22],
      [0.225, 0.97, 0.013, 0.08],
      [0.184, 1.02, 0.029, 0.027],
    ],
    limbs: [
      [
        [0.037, 0.35, 0.054, 0.6],
        [-0.09, 0.42, 0.11, 0.48],
        [-0.2, 0.55, 0.12, 0.31],
        [-0.35, 0.59, 0.16, 0.17],
        [-0.43, 0.66, 0.18, 0.05],
      ],
      [
        [0.024, 0.58, 0.027, 0.56],
        [0.14, 0.62, -0.085, 0.42],
        [0.2, 0.74, -0.12, 0.25],
        [0.37, 0.78, -0.18, 0.16],
        [0.41, 0.85, -0.18, 0.06],
      ],
      [
        [0.024, 0.58, 0.027, 0.34],
        [-0.005, 0.68, 0.11, 0.28],
        [-0.06, 0.77, 0.19, 0.14],
        [-0.09, 0.87, 0.195, 0.05],
      ],
    ],
  },
  {
    stem: [
      [0, 0, 0, 1.13],
      [0.04, 0.15, -0.012, 0.89],
      [0.1, 0.3, -0.033, 0.73],
      [0.17, 0.43, -0.04, 0.48],
      [0.28, 0.56, -0.065, 0.29],
      [0.33, 0.68, -0.06, 0.17],
      [0.44, 0.77, -0.07, 0.03],
    ],
    limbs: [
      [
        [0.04, 0.15, -0.012, 0.62],
        [-0.08, 0.24, 0.1, 0.52],
        [-0.2, 0.4, 0.12, 0.32],
        [-0.31, 0.46, 0.06, 0.2],
        [-0.41, 0.56, 0.06, 0.06],
      ],
      [
        [0.1, 0.3, -0.033, 0.41],
        [0.05, 0.41, -0.11, 0.34],
        [0.14, 0.57, -0.19, 0.18],
        [0.1, 0.67, -0.21, 0.07],
      ],
      [
        [0.1, 0.3, -0.033, 0.36],
        [0.24, 0.36, 0.04, 0.23],
        [0.35, 0.41, 0.16, 0.18],
        [0.46, 0.49, 0.2, 0.036],
      ],
    ],
  },
  {
    stem: [
      [0, 0, 0, 1.06],
      [0.018, 0.14, 0.015, 1.04],
      [-0.005, 0.3, 0.022, 0.75],
      [-0.022, 0.46, 0.047, 0.51],
      [-0.03, 0.67, 0.065, 0.27],
      [-0.115, 0.79, 0.091, 0.15],
      [-0.13, 0.94, 0.092, 0.028],
    ],
    limbs: [
      [
        [0.018, 0.14, 0.015, 0.64],
        [-0.065, 0.22, 0.065, 0.56],
        [-0.16, 0.31, 0.095, 0.44],
        [-0.29, 0.34, 0.085, 0.29],
        [-0.41, 0.42, 0.125, 0.15],
        [-0.52, 0.56, 0.14, 0.045],
      ],
      [
        [-0.022, 0.46, 0.047, 0.53],
        [0.065, 0.53, -0.025, 0.47],
        [0.16, 0.66, -0.025, 0.33],
        [0.23, 0.84, 0.01, 0.17],
        [0.235, 0.99, 0.03, 0.032],
      ],
      [
        [-0.022, 0.46, 0.047, 0.4],
        [0.066, 0.48, 0.15, 0.32],
        [0.158, 0.52, 0.22, 0.18],
        [0.3, 0.6, 0.23, 0.043],
      ],
    ],
  },
  {
    stem: [
      [0, 0, 0, 1.15],
      [-0.012, 0.19, 0.021, 0.98],
      [-0.072, 0.32, 0.054, 0.7],
      [-0.163, 0.43, 0.079, 0.49],
      [-0.33, 0.53, 0.104, 0.37],
      [-0.47, 0.58, 0.07, 0.2],
      [-0.58, 0.67, 0.058, 0.05],
    ],
    limbs: [
      [
        [-0.072, 0.32, 0.054, 0.58],
        [0.05, 0.39, -0.046, 0.48],
        [0.14, 0.51, -0.1, 0.34],
        [0.16, 0.68, -0.13, 0.19],
        [0.22, 0.86, -0.14, 0.045],
      ],
      [
        [-0.163, 0.43, 0.079, 0.4],
        [-0.13, 0.53, 0.17, 0.33],
        [-0.145, 0.69, 0.23, 0.18],
        [-0.2, 0.74, 0.26, 0.06],
      ],
      [
        [-0.33, 0.53, 0.104, 0.34],
        [-0.39, 0.64, 0.13, 0.24],
        [-0.45, 0.82, 0.165, 0.041],
      ],
    ],
  },
  {
    stem: [
      [0, 0, 0, 1.02],
      [0.015, 0.18, -0.03, 1],
      [0.07, 0.34, -0.067, 0.74],
      [0.063, 0.46, -0.097, 0.56],
      [0.104, 0.55, -0.1, 0.36],
      [0.146, 0.59, -0.12, 0.37],
      [0.183, 0.56, -0.13, 0.2],
    ],
    limbs: [
      [
        [0.015, 0.18, -0.03, 0.67],
        [-0.084, 0.23, -0.056, 0.49],
        [-0.182, 0.28, -0.107, 0.34],
        [-0.3, 0.25, -0.1, 0.17],
        [-0.45, 0.38, -0.14, 0.05],
      ],
      [
        [0.07, 0.34, -0.067, 0.49],
        [0.12, 0.42, 0.041, 0.36],
        [0.18, 0.63, 0.06, 0.26],
        [0.285, 0.73, 0.07, 0.13],
        [0.275, 0.87, 0.1, 0.04],
      ],
      [
        [0.063, 0.46, -0.097, 0.32],
        [-0.025, 0.53, -0.145, 0.24],
        [-0.081, 0.66, -0.15, 0.1],
        [-0.13, 0.69, -0.186, 0.04],
      ],
    ],
  },
];

function tube(out, nodes, sides, color, variation, open = false) {
  const tangent = nodes.map((_, i) =>
    normalize(subtract(nodes[Math.min(i + 1, nodes.length - 1)][0], nodes[Math.max(i - 1, 0)][0])),
  );
  const rings = nodes.map(([base, radius], i) => {
    const u = normalize(cross(tangent[i], Math.abs(tangent[i][2]) > 0.88 ? [1, 0, 0] : [0, 0, 1]));
    const v = normalize(cross(tangent[i], u));
    return Array.from({ length: sides }, (_, j) => {
      const a = (j * 2 * Math.PI) / sides;
      const r =
        radius *
        (1 + variation * (0.6 * Math.sin(j * 2.4 + i * 0.54) + 0.4 * Math.cos(j * 4.8 - i * 0.48)));
      return base.map((p, k) => p + r * (Math.cos(a) * u[k] + Math.sin(a) * v[k]));
    });
  });
  for (let i = 1; i < rings.length; i++)
    for (let j = 0; j < sides; j++) {
      const k = (j + 1) % sides;
      const a = rings[i - 1][j],
        b = rings[i - 1][k],
        c = rings[i][k],
        d = rings[i][j];
      const tone = mix(
        color,
        j % 3 === 1 ? grayBark : darkBark,
        0.04 + 0.15 * (0.5 + 0.5 * Math.cos(j * 1.7 + i * 0.52)),
      );
      tri(out, 'wood', a, b, c, tone);
      tri(out, 'wood', a, c, d, tone);
    }
  if (!open) {
    const last = rings.at(-1);
    for (let j = 0; j < sides; j++)
      tri(out, 'wood', nodes.at(-1)[0], last[j], last[(j + 1) % sides], color);
  }
}

function bentSections(points) {
  const shaped = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const a = points[Math.max(0, i - 2)];
    const b = points[i - 1];
    const c = points[i];
    const d = points[Math.min(i + 1, points.length - 1)];
    const mid = b.map((value, axis) => {
      const center = (value + c[axis]) / 2;
      // Round the centerline without letting the interpolation widen the taper.
      return axis === 3 ? center : center + (value + c[axis] - a[axis] - d[axis]) / 16;
    });
    shaped.push(mid, c);
  }
  return shaped;
}

function growTree(out, tree, i, stage) {
  const [x, z, height, radius, template, angle] = tree;
  const [ax, az] = [Math.cos(angle), Math.sin(angle)];
  const base = grade(x, z) - 0.11;
  const scale = 0.8 + 0.19 * Math.cos(i * 3.29);
  const flip = i % 2 === 0 ? 1 : -1;
  const shape = silhouettes[template];
  const detail = stage === 3 && i < 13;
  const sides = detail ? 10 : [3, 4, 6, 8][stage];
  const color = mix(bark, grayBark, 0.27 + 0.22 * Math.cos(i * 0.74));
  const local = ([a, b, c, r]) => [
    [
      x + height * (a * ax * scale - c * az * flip),
      base + height * b,
      z + height * (a * az * scale + c * ax * flip),
    ],
    radius * r,
  ];
  const section = (points) => {
    if (detail) return bentSections(points);
    return stage < 2 ? points.filter((_, j) => j % 2 === 0 || j === points.length - 1) : points;
  };
  tube(out, section(shape.stem).map(local), sides, color, 0.21, stage < 3);
  for (const [j, limb] of shape.limbs.entries()) {
    if (stage === 0 && j > 0) break;
    tube(out, section(limb).map(local), sides, color, 0.17, stage < 3);
    if (stage < 2) continue;
    const [a, b, c, r] = limb[2];
    const direction = j % 2 === 0 ? 1 : -1;
    const reach = 0.105 + 0.049 * Math.cos(i * 0.61 + j * 1.31);
    tube(
      out,
      [
        [a, b, c, r * 0.58],
        [a + reach * direction * 0.6, b + 0.085, c - reach * 0.32, r * 0.32],
        [a + reach * direction, b + 0.125, c - reach * 0.66, r * 0.083],
      ].map(local),
      detail ? 5 : 4,
      color,
      0.13,
    );
  }
  if (!detail) return;
  for (const [j, limb] of [shape.stem, ...shape.limbs].entries()) {
    const [a, b, c, r] = limb.at(-2);
    const delta = j % 2 === 0 ? 1 : -1;
    const reach = 0.05 + 0.023 * Math.cos(i * 1.39 + j * 2.29);
    tube(
      out,
      [
        [a, b, c, r * 0.44],
        [a + delta * reach * 0.38, b + reach * 0.44, c + reach * 0.51, r * 0.25],
        [a + delta * reach, b + reach, c + reach * 0.84, r * 0.035],
      ].map(local),
      4,
      color,
      0.12,
    );
  }
  for (let j = 0; j < 6; j++) {
    const a = (j * 2 * Math.PI) / 6 + angle * 0.5;
    const root = radius * (1.1 + 0.49 * Math.sin(i * 3 + j * 1.96));
    const t = [Math.cos(a), Math.sin(a)];
    const point = (r) => [x + r * t[0], z + r * t[1]];
    const [u, v] = point(root * 0.8),
      [p, q] = point(root * 2.35);
    const nodes = [
      [[x, base + 0.48, z], radius * 0.46],
      [[u, grade(u, v) + 0.16, v], radius * 0.23],
      [[p, grade(p, q) - 0.026, q], radius * 0.055],
    ];
    tube(out, nodes, 5, color, 0.18);
  }
  if (i % 3 === 0) {
    const center = [x - az * height * 0.31, z + ax * height * 0.31];
    const woodfall = [
      [-1.8, 0.03, 0.07],
      [-0.69, 0.09, 0.16],
      [0.26, 0.1, 0.13],
      [1.01, 0.16, 0.07],
      [1.61, 0.02, 0.038],
    ];
    const pieces = woodfall.map(([along, above, width], j) => {
      const u = center[0] + along * ax + 0.28 * Math.sin(j * 1.49);
      const v = center[1] + along * az + 0.2 * Math.sin(j * 2.06);
      return [[u, grade(u, v) + above, v], width];
    });
    tube(out, pieces, 6, mix(color, grayBark, 0.26), 0.22);
  }
}

function seams(out, stage) {
  if (stage < 2) return;
  const groups = stage === 3 ? site.trees.slice(0, 24) : site.trees.slice(0, 8);
  for (const [i, [x, z]] of groups.entries())
    for (let j = 0; j < (stage === 3 ? 31 : 12); j++) {
      const angle = j * 2.39996 + i * 0.76;
      const r = 0.91 * Math.sqrt(j + 1) * (stage === 3 ? 1.58 : 2.22);
      const [a, b] = [x + r * Math.cos(angle), z + r * Math.sin(angle)];
      const edges = 5 + ((i + j) % 2);
      const pts = Array.from({ length: edges }, (_, k) => {
        const t = (k * 2 * Math.PI) / edges + angle;
        const rad =
          (0.55 + 0.25 * Math.sin(i * 1.96 + j * 2.33)) * (1 + 0.25 * Math.cos(k * 4.12 + j));
        return [a + rad * Math.cos(t), b + rad * 0.68 * Math.sin(t)];
      });
      for (let k = 0; k < edges - 1; k++) {
        const [u, v] = pts[k],
          [p, q] = pts[k + 1];
        const lift = 0.037;
        const width = 0.012 + 0.023 * (0.5 + 0.5 * Math.sin(i + k * 0.56 + j * 0.87));
        const color = mix(lightClay, crack, 0.49 + 0.29 * Math.cos(j * 0.63 + k * 4));
        upFace(
          out,
          [u, grade(u, v) + lift, v],
          [p, grade(p, q) + lift, q],
          [p + width, grade(p + width, q + width * 0.52) + lift, q + width * 0.52],
          color,
        );
      }
    }
}

function build(out, stage) {
  floorMesh(out, stage);
  const treeCount = [11, 26, 51, site.trees.length][stage];
  for (const [i, tree] of site.trees.slice(0, treeCount).entries()) growTree(out, tree, i, stage);
  seams(out, stage);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
