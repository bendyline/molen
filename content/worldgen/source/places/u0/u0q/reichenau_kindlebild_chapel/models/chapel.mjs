import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  limestone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  clay: { slot: 'roof', graph: 'tile_flat', roughness: 0.95 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.92 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.78, metallic: 0.22 },
};
const palette = {
  white: rgb('ecebe0'),
  limestone: rgb('c2bcaa'),
  tile: rgb('776753'),
  timber: rgb('483b30'),
  iron: rgb('454b49'),
  interior: rgb('d4d1c3'),
  paving: rgb('a29c91'),
};
const w = site.width / 2,
  d = site.depth / 2,
  wall = 0.24,
  foot = -0.29,
  top = 3.03;
const radius = 0.86,
  spring = 1.56,
  trim = 0.166;

function face(out, slot, points, color, normal) {
  const n = normalFor(...points.slice(0, 3));
  if (normal && n.reduce((sum, v, i) => sum + v * normal[i], 0) < 0) points.reverse();
  quad(out, slot, points, normal ?? n, color);
}
function arc(angle, r, z) {
  return [r * Math.cos(angle), spring + r * Math.sin(angle), z];
}
function entrance(out, detail) {
  const segments = [9, 14, 20, 28][detail];
  const back = d - wall;
  for (const side of [-1, 1]) {
    const [a, b] = side < 0 ? [-w + wall, -radius] : [radius, w - wall];
    box(out, 'plaster', [a, foot, back], [b, top, d], palette.white);
    const [x0, x1] = side < 0 ? [-radius - trim, -radius] : [radius, radius + trim];
    box(out, 'limestone', [x0, 0.055, d - 0.03], [x1, spring, d + 0.027], palette.limestone);
    if (detail >= 1) {
      box(
        out,
        'limestone',
        [x0 - 0.02, spring - 0.072, d - 0.035],
        [x1 + 0.02, spring + 0.026, d + 0.051],
        palette.limestone,
      );
      box(
        out,
        'limestone',
        [x0 - 0.025, 0.025, d - 0.035],
        [x1 + 0.025, 0.102, d + 0.052],
        palette.limestone,
      );
    }
  }
  for (let i = 0; i < segments; i++) {
    const ta = ((i + 1) * Math.PI) / segments,
      tb = (i * Math.PI) / segments;
    for (const [z, side] of [
      [d, 1],
      [back, -1],
    ]) {
      const a = arc(ta, radius, z),
        b = arc(tb, radius, z);
      face(
        out,
        'plaster',
        [a, b, [b[0], top, z], [a[0], top, z]],
        side > 0 ? palette.white : palette.interior,
        [0, 0, side],
      );
    }
    const innerA = arc(ta, radius, d),
      innerB = arc(tb, radius, d);
    const inward = [-Math.cos((ta + tb) / 2), -Math.sin((ta + tb) / 2), 0];
    face(
      out,
      'limestone',
      [innerA, innerB, arc(tb, radius, back), arc(ta, radius, back)],
      palette.limestone,
      inward,
    );
    face(
      out,
      'limestone',
      [
        arc(ta, radius, d + 0.026),
        arc(tb, radius, d + 0.026),
        arc(tb, radius + trim, d + 0.026),
        arc(ta, radius + trim, d + 0.026),
      ],
      palette.limestone,
      [0, 0, 1],
    );
  }
  const gate = d - 0.13;
  const count = [7, 9, 13, 15][detail];
  for (let i = 0; i < count; i++) {
    const x = -0.785 + (i * 1.57) / (count - 1),
      rise = Math.sqrt(radius * radius - x * x);
    beam(
      out,
      'iron',
      [x, 0.12, gate],
      [x, spring + rise - 0.054, gate],
      0.025,
      0.024,
      palette.iron,
    );
  }
  for (const y of [0.21, 1.19])
    beam(
      out,
      'iron',
      [-radius + 0.022, y, gate],
      [radius - 0.022, y, gate],
      0.033,
      0.035,
      palette.iron,
    );
  if (detail >= 1) {
    beam(
      out,
      'iron',
      [0, 0.084, gate + 0.008],
      [0, 2.397, gate + 0.008],
      0.041,
      0.032,
      palette.iron,
    );
    beam(
      out,
      'iron',
      [0.06, 1.08, gate + 0.028],
      [0.173, 1.08, gate + 0.028],
      0.026,
      0.029,
      palette.iron,
    );
  }
}
function roof(out, detail) {
  const ring = ([x, z0, z1, y]) => [
    [-x, y, z0],
    [-x, y, z1],
    [x, y, z1],
    [x, y, z0],
  ];
  const bands = [
    [w + 0.17, -d - 0.09, d + 0.67, top + 0.015],
    [w + 0.29, -d - 0.26, d + 0.82, top + 0.13],
    [w - 0.17, -d + 0.14, d + 0.38, top + 0.39],
    [0.89, -1.42, 2.02, top + 0.92],
    [0.14, -0.86, 1.02, 4.54],
  ];
  loft(out, 'clay', bands.map(ring), palette.tile);
  box(
    out,
    'timber',
    [-w - 0.206, top - 0.15, d - 0.015],
    [w + 0.206, top + 0.055, d + 0.78],
    palette.timber,
  );
  beam(
    out,
    'timber',
    [-w - 0.21, top - 0.06, d + 0.79],
    [w + 0.21, top - 0.06, d + 0.79],
    0.142,
    0.12,
    palette.timber,
  );
  for (const side of [-1, 1]) {
    const x = side * (w - 0.06);
    beam(
      out,
      'timber',
      [x, 0.1, d + 0.64],
      [x, top - 0.035, d + 0.64],
      0.155,
      0.164,
      palette.timber,
    );
    beam(
      out,
      'timber',
      [x, top - 0.68, d + 0.64],
      [x, top - 0.08, d + 0.055],
      0.125,
      0.135,
      palette.timber,
    );
    if (detail >= 1) {
      beam(
        out,
        'timber',
        [x, top - 0.55, d + 0.64],
        [side * (w - 0.55), top - 0.085, d + 0.64],
        0.115,
        0.12,
        palette.timber,
      );
      box(
        out,
        'limestone',
        [x - 0.125, 0.011, d + 0.51],
        [x + 0.125, 0.165, d + 0.765],
        palette.limestone,
      );
    }
  }
  if (detail >= 2) {
    const n = detail === 3 ? 14 : 8;
    for (let i = 0; i < n; i++) {
      const x = -(w + 0.113) + (i * (2 * w + 0.226)) / (n - 1);
      beam(
        out,
        'timber',
        [x, top - 0.065, d + 0.15],
        [x, top + 0.022, d + 0.709],
        0.041,
        0.049,
        palette.timber,
      );
    }
  }
}
function vault(out, detail) {
  const span = w - wall + 0.012;
  const bottom = 1.63,
    rise = 1.31,
    segments = [7, 12, 16, 21][detail];
  const ends = [-d + wall - 0.01, d - wall + 0.01];
  const point = (i, z, trim = 0) => {
    const a = (i * Math.PI) / segments;
    return [(span - trim) * Math.cos(a), bottom + (rise - trim) * Math.sin(a), z];
  };
  for (let i = 0; i < segments; i++) {
    const a = ((i + 0.5) * Math.PI) / segments;
    const towardInside = [-Math.cos(a), -Math.sin(a), 0];
    face(
      out,
      'plaster',
      [point(i, ends[0]), point(i + 1, ends[0]), point(i + 1, ends[1]), point(i, ends[1])],
      palette.interior,
      towardInside,
    );
    if (detail >= 1)
      for (const z of [-d + wall + 0.025, 0.0, d - wall - 0.09]) {
        face(
          out,
          'limestone',
          [
            point(i, z, 0.042),
            point(i + 1, z, 0.042),
            point(i + 1, z + 0.059, 0.042),
            point(i, z + 0.059, 0.042),
          ],
          palette.limestone,
          towardInside,
        );
      }
  }
}
function build(out, detail) {
  box(
    out,
    'limestone',
    [-w - 0.02, foot - 0.1, -d - 0.026],
    [w + 0.02, 0.075, d + 0.032],
    palette.paving,
  );
  box(out, 'plaster', [-w, foot, -d], [-w + wall, top, d], palette.white);
  box(out, 'plaster', [w - wall, foot, -d], [w, top, d], palette.white);
  box(out, 'plaster', [-w + wall, foot, -d], [w - wall, top, -d + wall], palette.white);
  entrance(out, detail);
  vault(out, detail);
  roof(out, detail);
  box(out, 'limestone', [-1.26, -0.052, d - 0.005], [1.26, 0.066, d + 0.77], palette.paving);
  if (detail >= 1) {
    // A small pale altar mass is visible through the bars; borrow no interior sculpture.
    box(
      out,
      'limestone',
      [-0.58, 0.075, -d + wall + 0.07],
      [0.58, 0.86, -d + wall + 0.62],
      palette.limestone,
    );
    box(
      out,
      'limestone',
      [-0.63, 0.86, -d + wall + 0.03],
      [0.63, 0.95, -d + wall + 0.65],
      palette.limestone,
    );
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
