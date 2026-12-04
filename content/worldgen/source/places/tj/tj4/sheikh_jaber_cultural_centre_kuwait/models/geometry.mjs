import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  plaza: { graph: 'stone_limestone', slot: 'foundation', metallic: 0, roughness: 0.93 },
  ribs: { graph: 'metal_stainless_beadblasted', slot: 'trim', metallic: 0.42, roughness: 0.52 },
  solid: { graph: 'metal_stainless', slot: 'roof', metallic: 0.42, roughness: 0.48 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'blue-gray triangular curtain glazing',
    slot: 'window',
    metallic: 0.16,
    roughness: 0.34,
  },
};

const stone = [0.73, 0.69, 0.59];
const bronze = [0.67, 0.63, 0.51];
const silver = [0.7, 0.7, 0.66];
const glassTints = [
  [0.23, 0.31, 0.31],
  [0.31, 0.38, 0.38],
  [0.39, 0.44, 0.42],
  [0.47, 0.5, 0.46],
];
const opaqueTints = [
  [0.69, 0.7, 0.66],
  [0.58, 0.59, 0.55],
  [0.77, 0.75, 0.67],
  [0.65, 0.64, 0.54],
];
const masses = [
  { x: -191, z: 6, width: 73, depth: 61, height: 49, twist: -0.14, lean: -12, top: 0.51 },
  { x: -64, z: -6, width: 53, depth: 55, height: 41, twist: 0.11, lean: 11, top: 0.68 },
  { x: 60, z: 9, width: 61, depth: 46, height: 36, twist: -0.23, lean: -15, top: 0.65 },
  { x: 165, z: -17, width: 42, depth: 38, height: 29, twist: 0.21, lean: 11, top: 0.59 },
];

function triangle(out, slot, points, center, tint) {
  const facing = points[0].map((n, i) => n - center[i]);
  const normal = normalFor(...points);
  const order =
    normal.reduce((sum, n, i) => sum + n * facing[i], 0) > 0 ? points : points.toReversed();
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

function jewel(out, shape, level) {
  const { x, z, width, depth, height, twist, lean, top } = shape;
  const count = 8;
  const angle = (i) => ((i + 0.5) * 2 * Math.PI) / count;
  const ring = (wx, wz, base, rotate, offset, variation) =>
    Array.from({ length: count }, (_, i) => {
      const a = angle(i) + rotate;
      const uneven = 1 + [0, 0.03, -0.09, 0.09, 0.04, -0.07, 0.06, -0.04][i];
      return [
        x + offset + Math.cos(a) * width * wx * uneven,
        base + variation * Math.cos(a * 2 + twist),
        z + Math.sin(a) * depth * wz * uneven,
      ];
    });
  const rings = [
    ring(0.72, 0.82, 3.7, 0, 0, 0),
    ring(1, 1, height * 0.6, twist * 0.35, 0, height * 0.16),
    ring(top, 0.7, height - 6, twist, lean, height * 0.078),
  ];
  const crest = [x + lean * 1.2, height, z + depth * 0.06];
  const center = [x, height * 0.43, z];
  const edge = (a, b, scale = 1) =>
    tube(out, 'ribs', a, b, (level > 1 ? 0.61 : 0.72) * scale, level > 1 ? silver : bronze, 4);
  const face = (verts, i, glass = true) => {
    triangle(
      out,
      glass ? 'glass' : 'solid',
      verts,
      center,
      (glass ? glassTints : opaqueTints)[i % 4],
    );
    if (level > 1 && glass) {
      const mid = (a, b) => a.map((n, j) => (n + b[j]) / 2);
      const scaled = verts.map((point) => point.map((n, j) => center[j] + (n - center[j]) * 1.004));
      const [a, b, c] = scaled;
      const mids = [mid(a, b), mid(b, c), mid(c, a)];
      edge(mids[0], mids[1], 0.62);
      edge(mids[1], mids[2], 0.62);
      edge(mids[2], mids[0], 0.62);
    }
  };
  for (let i = 0; i < count; i++) {
    const j = (i + 1) % count;
    for (let tier = 0; tier < 2; tier++) {
      const lower = rings[tier],
        upper = rings[tier + 1];
      face([lower[i], lower[j], upper[j]], i + tier, i % 4 !== 2 || tier === 0);
      face([lower[i], upper[j], upper[i]], i + tier + 1, i % 3 !== 1 || tier === 0);
      if (level) {
        edge(lower[i], lower[j]);
        edge(lower[i], upper[i]);
        edge(lower[i], upper[j]);
      }
    }
    face([rings[2][i], rings[2][j], crest], i, false);
    if (level) {
      edge(rings[2][i], rings[2][j]);
      edge(rings[2][i], crest);
    }
    triangle(out, 'plaza', [[x, 3.7, z], rings[0][i], rings[0][j]], center, stone);
  }
  const pad = [width * 0.71, depth * 0.81];
  for (let step = 0; step < 3; step++) {
    const d = step * 2.22;
    box(
      out,
      'plaza',
      [x - pad[0] + d, step * 1.23, z - pad[1] + d],
      [x + pad[0] - d, (step + 1) * 1.23, z + pad[1] - d],
      stone,
    );
  }
}

function architecture(out, level) {
  for (const mass of masses) jewel(out, mass, level);
  const sharedCourts = [
    [-160, -98, -22, 26],
    [-39, 23, -21, 28],
    [97, 147, -19, 27],
  ];
  for (const [x0, x1, z0, z1] of sharedCourts)
    box(out, 'plaza', [x0, 0, z0], [x1, 0.39, z1], stone);
}

export const buildSkyline = (out) => architecture(out, 0);
export const buildDistrict = (out) => architecture(out, 1);
export const buildMaster = (out) => architecture(out, 2);
