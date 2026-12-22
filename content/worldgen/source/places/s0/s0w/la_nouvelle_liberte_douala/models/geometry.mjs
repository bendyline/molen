/** Upright gathered-metal silhouette and the raised globe above the clasped left hand. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  steel: { slot: 'wall', graph: 'metal_painted', roughness: 0.71 },
  panels: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
  globe: { slot: 'trim', graph: 'metal_painted', roughness: 0.68 },
};
const concrete = rgb('949487'),
  iron = rgb('525750'),
  grey = rgb('77796a');
const dark = rgb('414940'),
  rust = rgb('886454'),
  mutedBlue = rgb('5e7473');
const warm = rgb('8c8266'),
  black = rgb('3e4441');

function chain(out, points, widths, color) {
  for (let i = 1; i < points.length; i++) {
    const [w, d] = widths[i - 1];
    beam(out, 'steel', points[i - 1], points[i], w, d, color);
  }
}

function torso(out, detail) {
  const n = [8, 10, 14, 18][detail];
  const body = [
    [4.35, 0.47, 0.34, -0.3, -0.03],
    [5.02, 0.69, 0.4, -0.38, -0.02],
    [6.13, 0.52, 0.37, -0.34, 0.03],
    [7.05, 0.82, 0.49, -0.21, 0.07],
    [7.74, 0.83, 0.43, -0.18, 0.04],
    [8.05, 0.42, 0.32, -0.11, 0.025],
    [8.37, 0.24, 0.25, -0.12, 0.015],
  ];
  loft(
    out,
    'steel',
    body.map(([y, w, d, x, z]) => radialRing(y, w, d, n, [x, z])),
    iron,
  );
  sphere(
    out,
    'steel',
    [-0.05, 8.72, 0.035],
    [0.4, 0.54, 0.37],
    grey,
    [9, 12, 14, 16][detail],
    [4, 6, 8, 9][detail],
  );
  box(out, 'steel', [-0.14, 8.53, 0.31], [0.08, 8.8, 0.47], iron);
  const mass = [
    [-0.79, 1.05, -0.02],
    [-0.75, 2.08, 0.02],
    [-0.67, 3.24, 0.06],
    [-0.54, 4.37, 0.06],
    [-0.47, 5.11, 0.025],
  ];
  chain(
    out,
    mass,
    [
      [0.53, 0.49],
      [0.49, 0.47],
      [0.59, 0.57],
      [0.65, 0.58],
    ],
    iron,
  );
  chain(
    out,
    [
      [0.28, 1.05, -0.25],
      [0.43, 2.07, -0.27],
      [0.42, 3.29, -0.25],
      [0.12, 4.44, -0.1],
      [0.07, 5.06, -0.1],
    ],
    [
      [0.4, 0.42],
      [0.44, 0.49],
      [0.53, 0.49],
      [0.6, 0.54],
    ],
    dark,
  );
  box(out, 'steel', [-1.12, 0.94, -0.19], [-0.43, 1.29, 0.49], dark);
  box(out, 'steel', [0.02, 0.95, -0.53], [0.58, 1.26, 0.2], grey);
}

function arms(out, detail) {
  const left = [
    [0.42, 7.65, 0.04],
    [0.9, 8.12, 0.021],
    [1.31, 9.03, 0.06],
    [1.11, 9.48, 0.16],
    [0.68, 10.13, 0.16],
  ];
  chain(
    out,
    left,
    [
      [0.48, 0.43],
      [0.42, 0.37],
      [0.3, 0.35],
      [0.27, 0.29],
    ],
    grey,
  );
  const right = [
    [-0.78, 7.71, 0.07],
    [-1.21, 7.14, 0.08],
    [-1.43, 6.52, 0.13],
    [-1.13, 6.23, 0.18],
    [-0.62, 6.34, 0.27],
  ];
  chain(
    out,
    right,
    [
      [0.51, 0.39],
      [0.41, 0.4],
      [0.35, 0.31],
      [0.34, 0.29],
    ],
    iron,
  );
  sphere(out, 'steel', [-0.61, 6.34, 0.28], [0.21, 0.24, 0.19], grey, 8, 4);
  sphere(out, 'steel', [0.7, 10.1, 0.18], [0.21, 0.29, 0.21], grey, 8, 4);
  const center = [0.63, 10.95, 0.19];
  sphere(
    out,
    'globe',
    center,
    [1.04, 1.05, 1.04],
    dark,
    [10, 14, 18, 24][detail],
    [5, 7, 9, 12][detail],
  );
  if (detail >= 1) {
    const count = [0, 9, 14, 18][detail];
    for (let j = 0; j < count; j++) {
      const angle = (2 * Math.PI * j) / count;
      const a = [center[0] + 0.93 * Math.cos(angle), 11.45, center[2] + 0.93 * Math.sin(angle)];
      const b = [center[0] + 1.054 * Math.cos(angle), 11.02, center[2] + 1.054 * Math.sin(angle)];
      const c = [center[0] + 0.945 * Math.cos(angle), 10.56, center[2] + 0.945 * Math.sin(angle)];
      beam(out, 'panels', a, b, 0.085, 0.058, j % 2 ? grey : rust);
      beam(out, 'panels', b, c, 0.078, 0.053, grey);
    }
  }
}

function fragments(out, detail) {
  if (detail === 0) return;
  const count = [0, 9, 18, 31][detail];
  const colors = [rust, grey, warm, mutedBlue, grey, black];
  for (let i = 0; i < count; i++) {
    const f = i / count;
    const y = 4.55 + 3.49 * f;
    const a = i * 2.3999632297;
    const rx = 0.59 + 0.116 * Math.sin(3 * f),
      rz = 0.39 + 0.072 * Math.sin(Math.PI * f);
    const x = -0.31 + 0.2 * f + rx * Math.cos(a),
      z = 0.034 + rz * Math.sin(a);
    const c = Math.cos(a),
      s = Math.sin(a),
      w = 0.13 + (i % 4) * 0.063,
      h = 0.14 + (i % 3) * 0.046;
    const outward = 0.08 + 0.034 * (i % 3);
    const p = [
      [x + s * w + c * outward, y - h, z - c * w + s * outward],
      [x - s * w + c * outward, y - h * 0.58, z + c * w + s * outward],
      [x - s * w * 0.86 + c * outward, y + h, z + c * w * 0.86 + s * outward],
      [x + s * w * 0.51 + c * outward, y + h * 0.9, z - c * w * 0.51 + s * outward],
    ];
    quad(out, 'panels', p, normalFor(p[0], p[1], p[2]), colors[i % colors.length]);
  }
  if (detail >= 2) {
    for (let i = 0; i < 9; i++) {
      const y = 1.64 + i * 0.304;
      box(
        out,
        'panels',
        [-0.94, y, 0.23],
        [-0.55, y + 0.13, 0.35],
        colors[(i + 1) % colors.length],
      );
      box(
        out,
        'panels',
        [0.16 * (i % 2), y, -0.045],
        [0.48 + 0.06 * (i % 2), y + 0.11, 0.074],
        colors[i % colors.length],
      );
    }
  }
}

function build(out, detail) {
  const n = [10, 12, 16, 18][detail];
  const stash = [
    [1.83, 1.43, -0.52],
    [1.78, 1.4, 0.19],
    [1.54, 1.23, 0.92],
    [1.49, 1.19, 1.13],
  ];
  loft(
    out,
    'base',
    stash.map(([w, d, y]) => radialRing(y, w, d, n, [0, 0])),
    concrete,
  );
  torso(out, detail);
  arms(out, detail);
  fragments(out, detail);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
