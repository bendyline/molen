import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
/** Water-drop halls on the Jiangsu performing-arts campus. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  terrace: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.89, metallic: 0 },
  shell: { slot: 'roof', graph: 'metal_stainless_beadblasted', roughness: 0.52, metallic: 0.27 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.65, metallic: 0.13 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.83, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#4b6b75',
    name: 'recessed blue-grey glazing',
    roughness: 0.25,
    metallic: 0.16,
  },
  garden: {
    slot: 'foundation',
    localRef: 'palette:#768458',
    name: 'lotus terrace planting',
    roughness: 0.95,
    metallic: 0,
  },
  water: {
    slot: 'foundation',
    localRef: 'palette:#648a8d',
    name: 'entry reflecting basin',
    roughness: 0.36,
    metallic: 0.08,
  },
};
const grey = [0.57, 0.57, 0.54];
const pale = [0.69, 0.68, 0.63];
const dark = [0.27, 0.36, 0.38];
const steel = [0.61, 0.64, 0.66];
const silver = [
  [0.62, 0.65, 0.65],
  [0.65, 0.68, 0.67],
  [0.68, 0.71, 0.7],
  [0.67, 0.7, 0.71],
];
const halls = [
  { center: [-57.6, 132.5], width: 53, depth: 52, height: 51, angle: 0.3 },
  { center: [37.8, 99.1], width: 37, depth: 52, height: 43, angle: -0.55 },
  { center: [71.7, -32.3], width: 53, depth: 54, height: 46, angle: -0.42 },
  { center: [-45.3, -116.9], width: 59, depth: 64, height: 47, angle: 0.63 },
];
const terrace = [
  [-125, -170],
  [-139, 130],
  [-105, 190],
  [34, 199],
  [124, 157],
  [132, -82],
  [80, -159],
  [-28, -182],
];

function terraceAt(y, scale) {
  return terrace.map(([x, z]) => [x * scale, y, z * scale]);
}

function face(out, surface, points, color) {
  quad(out, surface, points, normalFor(...points.slice(0, 3)), color);
}

function envelope(hall, height, size, sides) {
  const {
    center: [x, z],
    width,
    depth,
    angle,
  } = hall;
  return Array.from({ length: sides }, (_, i) => {
    const a = (-2 * Math.PI * i) / sides;
    const fullness = 1 + 0.1 * Math.cos(a);
    const u = Math.cos(a) * width * size * fullness;
    const v = Math.sin(a) * depth * size * fullness;
    return [
      x + u * Math.cos(angle) - v * Math.sin(angle) + height * 0.17,
      height,
      z + u * Math.sin(angle) + v * Math.cos(angle) - height * 0.09,
    ];
  });
}

function pavilion(out, hall, detail) {
  const sides = { master: 48, district: 24, skyline: 12 }[detail];
  loft(out, 'wall', [envelope(hall, 4.9, 0.83, sides), envelope(hall, 8.0, 0.89, sides)], grey);
  loft(out, 'glass', [envelope(hall, 7.86, 0.89, sides), envelope(hall, 14.4, 0.96, sides)], dark);
  const rings = [
    [12.9, 0.98],
    [17.3, 1],
    [25, 0.94],
    [33, 0.77],
    [42, 0.5],
    [48, 0.21],
    [50, 0.035],
  ].map(([height, size]) =>
    envelope(hall, 12.9 + ((height - 12.9) * (hall.height - 12.9)) / 37.1, size, sides),
  );
  const shellBands = detail === 'skyline' ? [rings[0], rings[2], rings[4], rings[6]] : rings;
  for (let j = 1; j < shellBands.length; j++) {
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides;
      const q = [shellBands[j - 1][i], shellBands[j - 1][k], shellBands[j][k], shellBands[j][i]];
      face(out, 'shell', q, silver[Math.floor((i * 16) / sides) % silver.length]);
    }
  }
  const top = shellBands.at(-1);
  out.addConvexPolygon(
    'shell',
    'palette:#ffffff',
    top,
    normalFor(...top.slice(0, 3)),
    (p) => [p[0], p[2]],
    steel,
  );
  if (detail === 'skyline') return;
  loft(
    out,
    'trim',
    [envelope(hall, 12.1, 0.972, sides), envelope(hall, 13.48, 0.995, sides)],
    steel,
  );
  const lower = envelope(hall, 7.9, 0.901, sides),
    upper = envelope(hall, 12.78, 0.972, sides);
  for (let i = 0; i < sides; i += 2) {
    const k = (i + 1) % sides;
    const tip = (a, b) => a.map((v, j) => v + (b[j] - v) * 0.105);
    face(
      out,
      'trim',
      [lower[i], tip(lower[i], lower[k]), tip(upper[i], upper[k]), upper[i]],
      steel,
    );
  }
}

function platform(out, detail) {
  loft(out, 'terrace', [terraceAt(0, 1), terraceAt(2.2, 0.996), terraceAt(5.4, 0.947)], grey);
  loft(out, 'terrace', [terraceAt(5.18, 0.948), terraceAt(5.62, 0.949)], pale);
  const planter = [
    [[-105, -96], 10, 40],
    [[-113, 35], 10, 68],
    [[86, -85], 11, 31],
    [[92, 105], 12, 45],
  ];
  for (const [center, rx, rz] of planter)
    loft(
      out,
      'garden',
      [
        radialRing(5.57, rx, rz, detail === 'skyline' ? 8 : 16, center),
        radialRing(5.92, rx, rz, detail === 'skyline' ? 8 : 16, center),
      ],
      [0.35, 0.42, 0.27],
    );
  for (let i = 0; i < 6; i++)
    box(out, 'terrace', [90 + i * 3.3, 0, -4], [133 + i * 3.3, 5.38 - i * 0.76, 30], pale);
  if (detail === 'skyline') return;
  // Recessed entrance and the red name panel below the metal shells.
  box(out, 'wall', [113, 5.58, -3], [124, 11.85, 31], dark);
  box(out, 'trim', [110, 11.8, -9], [132, 12.3, 38], steel);
  box(out, 'trim', [131.8, 11.72, 2], [132.3, 14, 27], [0.58, 0.1, 0.09]);
  const center = [85, 37];
  loft(
    out,
    'terrace',
    [radialRing(5.58, 17.2, 14.3, 20, center), radialRing(6.48, 17.2, 14.3, 20, center)],
    grey,
  );
  loft(
    out,
    'water',
    [radialRing(6.47, 15.5, 12.9, 20, center), radialRing(6.53, 15.5, 12.9, 20, center)],
    [0.24, 0.42, 0.45],
  );
}

function build(out, detail) {
  platform(out, detail);
  for (const hall of halls) pavilion(out, hall, detail);
}

export const buildModel = outward((out) => build(out, 'master'), { maxTriangles: 16000 });
export const buildDistrict = outward((out) => build(out, 'district'), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => build(out, 'skyline'), { maxTriangles: 1000 });
