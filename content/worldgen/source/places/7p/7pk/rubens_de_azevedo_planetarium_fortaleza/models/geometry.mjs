import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  panel: { graph: 'metal_stainless_beadblasted', slot: 'roof', roughness: 0.59, metallic: 0.33 },
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.88, metallic: 0 },
  rail: { graph: 'metal_painted', slot: 'trim', roughness: 0.7, metallic: 0.17 },
  wood: { graph: 'wood_plain', slot: 'wall', roughness: 0.87, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'warm dark entry glazing',
    slot: 'window',
    roughness: 0.44,
    metallic: 0.08,
  },
};

const plaster = [0.86, 0.85, 0.77];
const concrete = [0.72, 0.72, 0.67];
const domeTints = [
  [0.75, 0.79, 0.79],
  [0.8, 0.82, 0.8],
  [0.84, 0.86, 0.84],
];
const slate = [0.33, 0.41, 0.44];
const blue = [0.32, 0.44, 0.51];
const wood = [0.62, 0.5, 0.37];
const glass = [0.23, 0.29, 0.28];
const marble = [0.85, 0.85, 0.79];

function tri(out, slot, points, facing, tint) {
  const n = normalFor(...points);
  const order = n.reduce((sum, v, j) => sum + v * facing[j], 0) > 0 ? points : points.toReversed();
  out.addTriangle(
    slot,
    'palette:#ffffff',
    order,
    normalFor(...order),
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    tint,
  );
}

function dome(out, detail) {
  const rows = [4, 7, 11][detail];
  const sides = [12, 22, 38][detail];
  const baseY = 7.88,
    rx = 6.18,
    rz = 6.18,
    rise = 5.92,
    z = -3.25;
  const point = (r, index) => {
    const phi = ((r / rows) * Math.PI) / 2;
    const theta = (2 * Math.PI * (index + (r % 2) * 0.5)) / sides;
    return [
      rx * Math.cos(phi) * Math.cos(theta),
      baseY + rise * Math.sin(phi),
      z + rz * Math.cos(phi) * Math.sin(theta),
    ];
  };
  const facets = (points, index) => {
    const facing = [points[0][0], points[0][1] - baseY, points[0][2] - z];
    tri(out, 'panel', points, facing, domeTints[index % domeTints.length]);
  };
  for (let r = 0; r < rows - 1; r++) {
    for (let i = 0; i < sides; i++) {
      const a = point(r, i),
        b = point(r, i + 1);
      const c = point(r + 1, i),
        d = point(r + 1, i + 1);
      if (r % 2) {
        facets([a, b, d], (i + r) * 2);
        facets([a, d, c], (i + r) * 2 + 1);
      } else {
        facets([a, b, c], (i + r) * 2);
        facets([b, d, c], (i + r) * 2 + 1);
      }
    }
  }
  for (let i = 0; i < sides; i++) {
    facets([point(rows - 1, i), point(rows - 1, i + 1), [0, baseY + rise, z]], i);
  }
  profile(
    out,
    [
      [3.78, 5.65, 5.65, 'wall', plaster],
      [6.86, 5.65, 5.65, 'wall', plaster],
      [7.21, 6.45, 6.45, 'concrete', concrete],
      [7.79, 6.45, 6.45, 'wall', plaster],
      [7.88, 6.18, 6.18, 'rail', blue],
    ],
    [16, 26, 40][detail],
    [0, z],
  );
}

function deck(out, detail) {
  box(out, 'concrete', [-12.8, 3.25, -11.15], [12.8, 3.77, 8.62], concrete);
  box(out, 'concrete', [-2.38, 3.3, 8.58], [2.38, 3.78, 17.68], concrete);
  for (const x of [-9.3, 9.3]) {
    for (const z of [-8.68, 6.54]) {
      box(out, 'concrete', [x - 0.54, 0, z - 0.54], [x + 0.54, 0.3, z + 0.54], concrete);
      box(out, 'wall', [x - 0.32, 0.24, z - 0.32], [x + 0.32, 3.28, z + 0.32], plaster);
    }
  }
  for (const x of [-1.66, 1.66]) {
    box(out, 'wall', [x - 0.23, 0, 13.9], [x + 0.23, 3.31, 14.36], plaster);
  }
  const columns = [12, 16, 20][detail],
    rows = [9, 12, 15][detail];
  const left = -12.69,
    top = 8.55,
    width = 25.38 / columns,
    depth = 19.63 / rows;
  for (let z = 0; z < rows; z++)
    for (let x = 0; x < columns; x++) {
      const a = left + x * width,
        b = top - z * depth;
      const corners = [
        [a, 3.78, b],
        [a + width, 3.78, b],
        [a + width, 3.78, b - depth],
        [a, 3.78, b - depth],
      ];
      quad(out, 'concrete', corners, [0, 1, 0], (x + z) % 2 ? slate : marble);
    }
  for (const sign of [-1, 1]) {
    const x = sign * 2.25;
    tube(out, 'rail', [x, 4.94, 8.65], [x, 4.94, 17.48], 0.1, blue, 4);
    const posts = [3, 5, 8][detail];
    for (let i = 0; i < posts; i++) {
      const z = 8.68 + (8.73 * i) / (posts - 1);
      tube(out, 'rail', [x, 3.77, z], [x, 4.94, z], 0.061, blue, 4);
    }
  }
}

function entry(out, detail) {
  box(out, 'wood', [-2.84, 3.77, 0.75], [2.84, 7.14, 3.42], wood);
  box(out, 'wall', [-3.12, 6.91, 0.69], [3.12, 7.6, 3.92], plaster);
  box(out, 'glass', [-1.61, 3.84, 3.4], [1.61, 6.5, 3.5], glass);
  if (!detail) return;
  for (const x of [-1.55, 0, 1.55])
    box(out, 'rail', [x - 0.046, 3.81, 3.5], [x + 0.046, 6.54, 3.59], blue);
}

function architecture(out, detail) {
  dome(out, detail);
  deck(out, detail);
  entry(out, detail);
}

export const buildSkyline = (out) => architecture(out, 0);
export const buildDistrict = (out) => architecture(out, 1);
export const buildMaster = (out) => architecture(out, 2);
