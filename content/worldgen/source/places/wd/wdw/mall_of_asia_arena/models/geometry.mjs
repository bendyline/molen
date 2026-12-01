/** Original exterior geometry for the eye-fronted arena at Bay City, Pasay. */
import {
  beam,
  beamPath,
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.81 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.61, metallic: 0.35 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.85 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Opaque blue-gray arena glazing',
    roughness: 0.37,
    metallic: 0.27,
  },
};
const silver = rgb('b2b6b2');
const pale = rgb('d9d9cc');
const bright = rgb('edede0');
const concrete = rgb('c4c3b8');
const roof = rgb('757c79');
const shade = rgb('426777');
const frame = rgb('b5c0bd');
const pane = ['6f98a6', '8fb0b7', '537f91', 'a2bdc1', '618a98', '729ba7'].map(rgb);

function mass(out, slot, profiles, color) {
  loft(
    out,
    slot,
    profiles.map(([z, y, w, d, c]) => chamferedRectangle(0, y, z, w, d, c)),
    color,
  );
}

function tri(out, slot, points, color) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    points,
    normalFor(...points),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    color,
  );
}

function eye(out, detail) {
  const segments = [10, 18, 26, 36][detail];
  const divisions = [2, 3, 4, 5][detail];
  const points = (i) => {
    const fraction = (2 * i) / segments - 1;
    const arc = Math.pow(Math.max(0, 1 - fraction * fraction), 0.78);
    return {
      x: fraction * 59,
      z: 52.1 + arc * 12.1,
      lower: 17.7 - 10.9 * arc,
      upper: 17.7 + 14.7 * arc,
    };
  };
  const edge = (shape) =>
    Array.from({ length: segments + 1 }, (_, i) => {
      const { x, z, lower, upper } = points(i);
      return [x, shape === 'low' ? lower : upper, z + 0.28];
    });
  const position = (i, k) => {
    const { x, z, lower, upper } = points(i);
    return [x, lower + ((upper - lower) * k) / divisions, z];
  };
  for (let i = 0; i < segments; i++) {
    for (let k = 0; k < divisions; k++) {
      const a = position(i, k),
        b = position(i + 1, k),
        c = position(i + 1, k + 1),
        d = position(i, k + 1);
      if (i > 0) tri(out, 'glass', [a, b, d], pane[(i + k * 3) % pane.length]);
      if (i < segments - 1) tri(out, 'glass', [d, b, c], pane[(i + 2 * k + 1) % pane.length]);
      if (detail >= 2 && i > 0 && i < segments - 1) {
        const alpha = detail === 3 ? 0.11 : 0.14;
        beam(
          out,
          'metal',
          [d[0], d[1], d[2] + 0.073],
          [b[0], b[1], b[2] + 0.073],
          alpha,
          0.1,
          frame,
        );
      }
    }
    if (detail && i > 0) {
      const lo = position(i, 0),
        hi = position(i, divisions);
      beam(
        out,
        'metal',
        [lo[0], lo[1], lo[2] + 0.11],
        [hi[0], hi[1], hi[2] + 0.11],
        0.21,
        0.17,
        frame,
      );
    }
  }
  for (const [band, width, depth] of [
    ['low', 3.4, 1.3],
    ['high', 5.2, 1.75],
  ]) {
    const path = edge(band);
    beamPath(out, 'metal', path, width, depth, pale);
    beamPath(
      out,
      'metal',
      path.map(([x, y, z]) => [x, y + (band === 'low' ? -0.88 : 1.31), z + 0.83]),
      0.44,
      0.31,
      bright,
    );
  }
  for (const side of [-1, 1]) {
    beam(out, 'metal', [side * 59, 17.7, 52.1], [side * 64, 19.3, 46.6], 5.8, 3.34, silver);
  }
}

function buildArena(out, detail) {
  mass(
    out,
    'wall',
    [
      [-1, -0.63, 136, 116, 4.8],
      [-0.1, 1.4, 136, 117, 5.4],
      [0, 7.2, 127, 108, 8],
    ],
    concrete,
  );
  mass(
    out,
    'metal',
    [
      [-5, 5.2, 122, 106, 9.3],
      [-5.5, 14.2, 133, 110, 12.5],
      [-5.8, 29.4, 133, 110, 14],
      [-8.8, 35.4, 123, 103, 16],
    ],
    silver,
  );
  mass(
    out,
    'roof',
    [
      [-9.4, 35.17, 123.2, 102, 17],
      [-11.1, 37.35, 98, 81, 13],
      [-11.25, 38.1, 69, 66, 10],
    ],
    roof,
  );
  mass(
    out,
    'glass',
    [
      [45.3, 1.4, 94, 18.5, 5.9],
      [48.2, 9.6, 107, 22, 7.2],
    ],
    shade,
  );
  mass(
    out,
    'metal',
    [
      [56.8, 7.2, 94, 21.1, 7.6],
      [57.7, 8.61, 103, 22, 8.4],
    ],
    bright,
  );
  mass(
    out,
    'metal',
    [
      [61.2, 7.4, 75, 23.5, 4.3],
      [61.2, 8, 80, 24, 5.4],
    ],
    pale,
  );
  const step = [3, 5, 8, 10][detail];
  for (let i = 0; i < step; i++) {
    const half = 36.5 - i * 0.34;
    box(
      out,
      'wall',
      [-half, -0.16, 60],
      [half, ((i + 1) * 1.47) / step, 75.3 - 1.27 * i],
      concrete,
    );
  }
  for (const x of [-36, -24, -12, 0, 12, 24, 36]) {
    beam(out, 'metal', [x, 1.42, 70.1], [x, 7.44, 68.6], 0.72, 0.63, frame);
    if (detail >= 2) {
      box(out, 'glass', [x - 3, 1.52, 58.7], [x + 3, 5.7, 59.12], shade);
      beam(out, 'metal', [x, 1.54, 59.19], [x, 5.67, 59.19], 0.14, 0.15, silver);
    }
  }
  eye(out, detail);
  if (detail) {
    for (const side of [-1, 1]) {
      for (const z of [-46, -34, -22, -10, 2, 14, 26, 35]) {
        const x = side * 66.5;
        box(out, 'glass', [x - 0.18, 12.24, z - 4.74], [x + 0.18, 16.54, z + 4.74], shade);
        if (detail >= 2) beam(out, 'metal', [x, 16.7, z], [x, 28.95, z], 0.24, 0.21, frame);
      }
    }
  }
}

export const buildSkyline = (out) => buildArena(out, 0);
export const buildDistrict = (out) => buildArena(out, 1);
export const buildStreet = (out) => buildArena(out, 2);
export const buildCloseup = (out) => buildArena(out, 3);
