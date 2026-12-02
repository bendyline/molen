import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  cleanRing,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';

export const surfaces = {
  limestone: { graph: 'stone_limestone', slot: 'wall', roughness: 0.76 },
  podium: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.86 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.83 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.51, metallic: 0.22 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.21, metallic: 0.2 },
};
const stone = rgb('c1b298');
const museumStone = rgb('baab93');
const paving = rgb('9e9789');
const roofGray = rgb('555b57');
const roofGreen = rgb('6f8579');
const frameDark = rgb('4a534e');
const glassColors = ['435d62', '4b6466', '536e70', '597576'].map(rgb);
const wallPlan = cleanRing([
  [-84.315, 1.328],
  [-5.197, -42.469],
  [6.509, -38.836],
  [34.16, -31.368],
  [51.921, -26.524],
  [84.012, 34.227],
  [20.435, 37.052],
  [20.435, 39.676],
  [-20.94, 41.493],
  [-21.142, 38.667],
  [-80.48, 41.493],
]);

function poly(out, slot, input, bottom, top, color) {
  const ring = cleanRing(input);
  const signedArea = ring.reduce((sum, a, i) => {
    const b = ring[(i + 1) % ring.length];
    return sum + a[0] * b[1] - b[0] * a[1];
  }, 0);
  if (signedArea < 0) ring.reverse();
  for (let i = 0; i < ring.length; i++) {
    const [x0, z0] = ring[i];
    const [x1, z1] = ring[(i + 1) % ring.length];
    const points = [
      [x1, bottom, z1],
      [x0, bottom, z0],
      [x0, top, z0],
      [x1, top, z1],
    ];
    quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
  }
  const triangles = earcut(ring.flat());
  for (let i = 0; i < triangles.length; i += 3) {
    const xy = triangles.slice(i, i + 3).map((index) => ring[index]);
    for (const y of [bottom, top]) {
      const points = xy.map(([x, z]) => [x, y, z]);
      const ny = y === top ? 1 : -1;
      if (ny * normalFor(...points)[1] < 0) points.reverse();
      out.addTriangle(slot, 'palette:#ffffff', points, [0, ny, 0], xy, color);
    }
  }
}

function facade(out, start, end, bottom, top, panels, detail, windowFraction = 1) {
  const dir = end.map((value, i) => value - start[i]);
  const length = Math.hypot(...dir);
  const unit = dir.map((n) => n / length);
  const inset = [-unit[1], unit[0]];
  const at = (distance, height, shift = 0) => [
    start[0] + distance * unit[0] + shift * inset[0],
    height,
    start[1] + distance * unit[1] + shift * inset[1],
  ];
  const facing = [inset[0], 0, inset[1]].map((n) => -n);
  const strip = (slot, from, to, lo, hi, depth, color) => {
    const face = [at(from, lo, depth), at(to, lo, depth), at(to, hi, depth), at(from, hi, depth)];
    if (
      normalFor(...face.slice(0, 3)).reduce((sum, value, index) => sum + facing[index] * value, 0) <
      0
    )
      face.reverse();
    quad(out, slot, face, facing, color);
  };
  const step = length / panels;
  for (let i = 0; i < panels; i++) {
    const margin = (step * (1 - windowFraction)) / 2;
    strip(
      'glass',
      i * step + margin,
      (i + 1) * step - margin,
      bottom,
      top,
      -0.035,
      glassColors[i % glassColors.length],
    );
    if (detail > 0) {
      beam(
        out,
        'frame',
        at(i * step, bottom, -0.03),
        at(i * step, top, -0.03),
        0.16,
        0.15,
        frameDark,
      );
      for (const height of detail > 1 ? [4.2, 8.4, 12.6] : [8.4])
        if (height < top - bottom)
          strip(
            'frame',
            i * step,
            (i + 1) * step,
            bottom + height,
            bottom + height + 0.09,
            -0.045,
            frameDark,
          );
    }
  }
}

function concertRoof(out, detail) {
  const arcs = detail === 0 ? 6 : detail === 1 ? 10 : 22;
  const profile = Array.from({ length: arcs + 1 }, (_, i) => {
    const theta = (Math.PI * i) / arcs;
    return [20 + Math.cos(theta) * 26, 22.2 + Math.sin(theta) * 3.8];
  });
  const zFront = -9.5;
  const zBack = 15.8;
  for (let i = 1; i < profile.length; i++) {
    const [x0, y0] = profile[i - 1];
    const [x1, y1] = profile[i];
    const points = [
      [x0, y0, zFront],
      [x1, y1, zFront],
      [x1, y1, zBack],
      [x0, y0, zBack],
    ];
    const n = normalFor(...points.slice(0, 3));
    quad(out, 'roof', points, n, roofGreen);
    if (detail > 1) beam(out, 'frame', points[0], points[3], 0.07, 0.06, roofGray);
  }
  for (const z of [zFront, zBack]) {
    const arc = profile.map(([x, y]) => [x, y, z]);
    const winding = z === zBack ? arc : [...arc].reverse();
    out.addConvexPolygon(
      'roof',
      'palette:#ffffff',
      winding,
      normalFor(...winding.slice(0, 3)),
      (p) => [p[0], p[1]],
      roofGreen,
    );
  }
}

function entry(out, detail) {
  const [x, z] = [-42.1, -21.55];
  const at = (side, forward) => [
    x + 0.874 * side - 0.485 * forward,
    z - 0.485 * side - 0.874 * forward,
  ];
  const treadCount = detail === 0 ? 4 : 15;
  for (let i = 0; i < treadCount; i++) {
    const inside = (i * 6.45) / treadCount;
    const outside = ((i + 1) * 6.45) / treadCount;
    const top = 2.88 - ((i + 1) * 2.64) / treadCount;
    poly(
      out,
      'podium',
      [at(-5.7, inside), at(-5.7, outside), at(5.7, outside), at(5.7, inside)],
      -0.9,
      top,
      paving,
    );
  }
}

function build(out, detail) {
  poly(out, 'podium', wallPlan, -3.75, 2.88, paving);
  poly(
    out,
    'limestone',
    [
      [-80.1, 2.5],
      [-18.5, -31.6],
      [-13.1, -2.5],
      [-12.3, 34.8],
      [-25.1, 37.5],
      [-76.1, 38.4],
    ],
    2.79,
    18.25,
    museumStone,
  );
  poly(
    out,
    'limestone',
    [
      [-13.1, -28.8],
      [2.6, -36.2],
      [45.5, -25.1],
      [51.7, -17.4],
      [47.3, 17.4],
      [-7.8, 18.9],
    ],
    2.76,
    22.25,
    stone,
  );
  poly(
    out,
    'limestone',
    [
      [49.3, -22.7],
      [77.58, 31.4],
      [22.9, 34.4],
      [20.0, 18.8],
      [46.8, 17.3],
    ],
    2.73,
    16.6,
    stone,
  );
  poly(
    out,
    'roof',
    [
      [-77.1, 5.4],
      [-19.1, -27.7],
      [-15.9, 34.4],
      [-72.7, 35.4],
    ],
    18.23,
    18.65,
    roofGray,
  );
  poly(
    out,
    'roof',
    [
      [49.75, -18.8],
      [74.4, 30.4],
      [25.2, 32.4],
      [23.3, 20.0],
      [47.6, 18.3],
    ],
    16.55,
    16.95,
    roofGray,
  );
  concertRoof(out, detail);

  const [start, end] = [
    [-78.75, 0.32],
    [-6.3, -39.78],
  ];
  facade(out, start, end, 2.87, 15.3, detail === 0 ? 7 : detail === 1 ? 13 : 26, detail);
  poly(
    out,
    'limestone',
    [
      [-83.26, 1.38],
      [-6.35, -40.95],
      [-4.8, -37.66],
      [-80.48, 6.0],
    ],
    15.24,
    16.55,
    stone,
  );
  facade(
    out,
    [-4.9, -39.0],
    [50.7, -24.3],
    2.87,
    16.32,
    detail === 0 ? 6 : detail === 1 ? 12 : 23,
    detail,
  );
  poly(
    out,
    'limestone',
    [
      [-5.2, -42.1],
      [51.41, -26.34],
      [51.78, -23.66],
      [-4.31, -38.15],
    ],
    16.26,
    17.46,
    stone,
  );
  const offset = detail === 0 ? 14.2 : 7.1;
  const frameLength = Math.hypot(end[0] - start[0], end[1] - start[1]);
  for (let meter = 6; meter < frameLength - 4; meter += offset) {
    const t = meter / frameLength;
    const x = start[0] + (end[0] - start[0]) * t - 1.2;
    const z = start[1] + (end[1] - start[1]) * t - 1.4;
    beam(out, 'limestone', [x, 2.86, z], [x, 15.27, z], 1.17, 1.6, stone);
  }
  facade(out, [-77.25, 36.6], [-80.1, 2.75], 3.0, 15.2, detail > 1 ? 14 : 5, detail);
  facade(out, [49.8, -21.8], [78.9, 32.0], 3.0, 13.35, detail > 1 ? 21 : 8, detail);
  entry(out, detail);
  if (detail === 0) return;
  facade(out, [-25.1, 37.5], [-76.1, 38.4], 6.7, 12.9, 7, 0, 0.48);
  facade(out, [77.58, 31.4], [22.9, 34.4], 5.75, 11.4, 8, 0, 0.52);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
