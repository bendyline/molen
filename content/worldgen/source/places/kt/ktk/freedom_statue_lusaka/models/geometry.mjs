/** The Independence Avenue bronze and pale stone base. */
import {
  beam,
  beamPath,
  chamferedRectangle,
  loft,
  radialRing,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  foot: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.84 },
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.82 },
  bronze: { slot: 'wall', graph: 'metal_painted', roughness: 0.63, metallic: 0.27 },
  chain: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.23 },
};
const stone = rgb('c6bfa9'),
  pale = rgb('d3cab5'),
  step = rgb('aaa48e');
const warm = rgb('636759'),
  dark = rgb('51584d'),
  light = rgb('717362'),
  cast = rgb('5d6255');

function footing(out, detail) {
  const profile = (y, w, d, c) => chamferedRectangle(0, y, 0, w, d, c);
  loft(
    out,
    'foot',
    [
      profile(-0.35, 4.96, 4.16, 0.16),
      profile(0.19, 4.96, 4.16, 0.16),
      profile(0.39, 4.56, 3.82, 0.17),
    ],
    step,
  );
  loft(
    out,
    'stone',
    [
      profile(0.38, 3.98, 3.16, 0.15),
      profile(1.45, 3.38, 2.71, 0.14),
      profile(1.68, 3.55, 2.82, 0.17),
    ],
    stone,
  );
  loft(out, 'stone', [profile(1.64, 3.6, 2.86, 0.14), profile(1.85, 3.59, 2.86, 0.14)], pale);
  if (detail > 0) box(out, 'bronze', [-0.91, 0.72, 1.471], [0.91, 1.11, 1.492], dark);
}

function limb(out, detail, centers, radii, tone) {
  const n = [6, 7, 9, 11][detail];
  const sections = centers.map(([x, y, z], i) => {
    const a = centers[Math.max(0, i - 1)],
      b = centers[Math.min(centers.length - 1, i + 1)];
    const p = b.map((v, j) => v - a[j]),
      m = Math.hypot(...p);
    const d = p.map((e) => e / m);
    const u = [d[1], -d[0], 0],
      length = Math.hypot(...u);
    const r = u.map((v) => v / length);
    const s = [d[1] * r[2] - d[2] * r[1], d[2] * r[0] - d[0] * r[2], d[0] * r[1] - d[1] * r[0]];
    const [width, depth] = radii[i];
    return Array.from({ length: n }, (_, i) => {
      const t = (2 * Math.PI * i) / n;
      return [x, y, z].map((v, k) => v + r[k] * width * Math.cos(t) + s[k] * depth * Math.sin(t));
    });
  });
  loft(out, 'bronze', sections, tone);
}

function figure(out, detail) {
  const n = [8, 12, 15, 18][detail];
  const body = [
    [3.4, 0.26, 0.17, -0.11, -0.02],
    [3.61, 0.31, 0.18, -0.15, 0.02],
    [3.79, 0.25, 0.18, -0.17, 0.04],
    [4.04, 0.3, 0.2, -0.19, 0.077],
    [4.28, 0.38, 0.205, -0.21, 0.1],
    [4.46, 0.37, 0.179, -0.185, 0.12],
    [4.56, 0.27, 0.144, -0.17, 0.13],
    [4.66, 0.113, 0.115, -0.161, 0.15],
  ];
  loft(
    out,
    'bronze',
    body.map(([y, x, z, a, b]) => radialRing(y, x, z, n, [a, b])),
    warm,
  );
  sphere(
    out,
    'bronze',
    [-0.14, 4.86, 0.183],
    [0.169, 0.224, 0.157],
    warm,
    [7, 11, 14, 18][detail],
    [5, 7, 9, 10][detail],
  );
  if (detail > 1) {
    sphere(out, 'bronze', [-0.139, 4.827, 0.336], [0.061, 0.062, 0.045], light, 8, 5);
    for (const x of [-0.294, 0.014])
      sphere(out, 'bronze', [x, 4.84, 0.176], [0.036, 0.072, 0.037], warm, 7, 4);
  }
  const front = [
    [-0.52, 1.92, 0.26],
    [-0.49, 2.18, 0.29],
    [-0.48, 2.53, 0.32],
    [-0.42, 2.84, 0.392],
    [-0.31, 3.13, 0.164],
    [-0.23, 3.57, 0.017],
  ];
  const rear = [
    [0.51, 1.94, -0.6],
    [0.47, 2.19, -0.471],
    [0.37, 2.57, -0.384],
    [0.299, 2.91, -0.219],
    [0.139, 3.24, -0.095],
    [0.036, 3.53, -0.018],
  ];
  limb(
    out,
    detail,
    front,
    [
      [0.105, 0.101],
      [0.12, 0.106],
      [0.15, 0.129],
      [0.139, 0.136],
      [0.178, 0.151],
      [0.19, 0.163],
    ],
    cast,
  );
  limb(
    out,
    detail,
    rear,
    [
      [0.096, 0.102],
      [0.114, 0.115],
      [0.145, 0.127],
      [0.137, 0.128],
      [0.161, 0.144],
      [0.183, 0.153],
    ],
    dark,
  );
  sphere(
    out,
    'bronze',
    [-0.525, 1.924, 0.367],
    [0.13, 0.077, 0.22],
    cast,
    [6, 9, 12, 14][detail],
    detail === 0 ? 4 : 6,
  );
  sphere(
    out,
    'bronze',
    [0.523, 1.929, -0.526],
    [0.128, 0.089, 0.189],
    dark,
    [6, 9, 12, 14][detail],
    detail === 0 ? 4 : 6,
  );
  const left = [
    [-0.52, 4.42, 0.127],
    [-0.71, 4.55, 0.149],
    [-0.86, 4.86, 0.124],
    [-0.83, 5.09, 0.126],
    [-0.64, 5.34, 0.212],
    [-0.57, 5.48, 0.246],
  ];
  const right = [
    [0.12, 4.43, 0.125],
    [0.32, 4.58, 0.148],
    [0.47, 4.82, 0.117],
    [0.45, 5.034, 0.167],
    [0.29, 5.28, 0.264],
    [0.24, 5.44, 0.293],
  ];
  limb(
    out,
    detail,
    left,
    [
      [0.109, 0.127],
      [0.129, 0.122],
      [0.099, 0.096],
      [0.11, 0.086],
      [0.078, 0.081],
      [0.06, 0.065],
    ],
    warm,
  );
  limb(
    out,
    detail,
    right,
    [
      [0.102, 0.12],
      [0.124, 0.11],
      [0.099, 0.091],
      [0.096, 0.084],
      [0.082, 0.078],
      [0.057, 0.063],
    ],
    cast,
  );
  sphere(
    out,
    'bronze',
    [-0.553, 5.55, 0.277],
    [0.095, 0.117, 0.084],
    warm,
    [6, 10, 12, 14][detail],
    detail === 0 ? 4 : 6,
  );
  sphere(
    out,
    'bronze',
    [0.213, 5.51, 0.325],
    [0.091, 0.112, 0.087],
    warm,
    [6, 10, 12, 14][detail],
    detail === 0 ? 4 : 6,
  );
  if (detail > 1) {
    sphere(out, 'bronze', [-0.488, 5.537, 0.332], [0.049, 0.077, 0.04], light, 8, 5);
    sphere(out, 'bronze', [0.142, 5.48, 0.362], [0.043, 0.069, 0.039], light, 8, 5);
  }
}
function links(out, detail) {
  const chain = [
    [
      [-0.47, 5.48, 0.31],
      [-0.422, 5.37, 0.341],
      [-0.33, 5.295, 0.363],
      [-0.265, 5.23, 0.364],
    ],
    [
      [0.128, 5.46, 0.362],
      [0.072, 5.36, 0.397],
      [-0.018, 5.28, 0.408],
      [0.035, 5.183, 0.414],
    ],
  ];
  for (const centers of chain) {
    if (detail === 0) {
      beamPath(out, 'chain', centers, 0.061, 0.059, dark);
      continue;
    }
    for (const [i, [x, y, z]] of centers.entries()) {
      const n = [6, 8, 10, 12][detail];
      const points = Array.from({ length: n }, (_, j) => {
        const a = (j * 2 * Math.PI) / n,
          u = 0.077 * Math.cos(a),
          v = 0.1 * Math.sin(a);
        return [x + u * (i % 2 ? 0.35 : 1), y + v, z + u * (i % 2 ? 0.91 : 0.14)];
      });
      beamPath(out, 'chain', points, 0.032, 0.029, dark, true);
    }
  }
  for (const x of [-0.603, 0.269])
    beam(
      out,
      'chain',
      [x - 0.075, 5.38, x < 0 ? 0.245 : 0.289],
      [x + 0.075, 5.38, x < 0 ? 0.245 : 0.289],
      0.101,
      0.068,
      cast,
    );
  beam(out, 'chain', [-0.569, 5.65, 0.28], [-0.513, 5.72, 0.289], 0.029, 0.026, cast);
}
function build(out, detail) {
  footing(out, detail);
  figure(out, detail);
  links(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
