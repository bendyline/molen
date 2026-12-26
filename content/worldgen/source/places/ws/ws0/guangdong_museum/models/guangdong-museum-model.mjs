import fs from 'node:fs';
import {
  abox,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

const plan = JSON.parse(fs.readFileSync(new URL('../plan-controls.json', import.meta.url)));
const frame = JSON.parse(fs.readFileSync(new URL('../map-frame.json', import.meta.url)));
const { foundation, floor, shellBase, roofHeight, roofWellFloor, bayDepth } = plan.dimensions;
const outline = frame.geometry.outline;
const [northwest, , , , southwest, southeast, northeast] = outline;

const flat = 'palette:#ffffff';
const surfaces = {
  panel: { slot: 'wall', localRef: flat, roughness: 0.77, metallic: 0.18 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.77 },
  glass: { slot: 'window', localRef: flat, roughness: 0.42, metallic: 0.12 },
  roof: { slot: 'roof', localRef: flat, roughness: 0.9 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94 },
  lawn: { slot: 'foundation', localRef: flat, roughness: 0.98, metallic: 0 },
};
const colors = {
  panel: rgb('565e68'),
  blind: rgb('3a3f46'),
  dark: rgb('262a2f'),
  soffit: rgb('2f3338'),
  roof: rgb('62676f'),
  red: rgb('98333a'),
  glass: rgb('8fa09a'),
  pale: rgb('c9c9b5'),
  light: rgb('d6d4bb'),
  ring: rgb('aab49d'),
  rim: rgb('c6c1b3'),
  storey: rgb('8d908d'),
  recess: rgb('4d4e4d'),
  stone: rgb('63666a'),
  paving: rgb('85827b'),
  path: rgb('9d9382'),
  timber: rgb('8a6d5b'),
  lawn: rgb('80904f'),
  steel: rgb('c97a2c'),
  plant: rgb('bdbbb2'),
};
const mix = (a, b, t) => a + (b - a) * t;
const round = (n) => Math.round(n * 1e6) / 1e6;

// ---------------------------------------------------------------------------------------------
// The box. Everything on it is placed by shares of its sides: s runs from west to east, t from
// north to south, v from the underside to the roof edge. The walls, the roof and the underside use
// the same map, so a slot that opens at the roof edge meets its hole in the roof exactly.

const plate = (s, t, y) => [
  mix(mix(northwest[0], northeast[0], s), mix(southwest[0], southeast[0], s), t),
  y,
  mix(mix(northwest[1], northeast[1], s), mix(southwest[1], southeast[1], s), t),
];
const height = (v) => mix(shellBase, roofHeight, v);
const planes = {
  south: (u, v, w) => plate(u, 1 + w, height(v)),
  east: (u, v, w) => plate(1 + w, 1 - u, height(v)),
  north: (u, v, w) => plate(1 - u, -w, height(v)),
  west: (u, v, w) => plate(-w, u, height(v)),
};

/** Depths are shares too: 0.009 is one meter. */
const shallow = 0.009;
const deep = 0.023;
const cut = (surface, depth) => (list) =>
  list.map(([u0, u1, v0, v1, d = depth]) => ({ u0, u1, v0, v1, w: -d, surface }));
const blind = cut('blind', shallow);
const glazed = cut('glass', deep);
const slots = cut('dark', deep);

/**
 * A cut round a corner of the box. Both walls are open where the two meet, so one of them (east or
 * west, `owner`) draws the small floor and ceiling at the corner and the other leaves it out.
 */
function roundCorner(owner, side, reach, v0, v1) {
  const spans =
    side === 'left' ? [[0, shallow], [shallow, reach]] : [[1 - shallow, 1], [1 - reach, 1 - shallow]];
  const list = [{ u0: spans[0][0], u1: spans[0][1], v0, v1, w: -shallow, corner: owner, open: !owner }];
  if (reach > shallow) list.push(...blind([[...spans[1], v0, v1]]));
  return list.map((part) => ({ ...part, turned: true }));
}

// Read from open photographs, straightened to the four corners of each side; u runs from left to
// right as seen from outside. Sources: reference-rights/open-review.md.
const west = [
  ...blind([
    [0.2355, 0.262, 0.71, 0.8], [0.2, 0.2355, 0.71, 0.73], [0.32, 0.3375, 0.71, 0.8],
    [0.3375, 0.36, 0.71, 0.72], [0.9365, 0.945, 0.73, 0.8], [0.461, 0.4875, 0.735, 0.825],
    [0.4875, 0.513, 0.735, 0.755], [0.611, 0.65, 0.665, 0.8], [0.558, 0.611, 0.665, 0.705],
    [0.817, 0.825, 0.73, 0.8], [0.817, 0.891, 0.685, 0.73], [0.817, 0.825, 0.595, 0.685],
    [0.067, 0.127, 0.685, 0.705], [0.125, 0.16, 0.56, 0.685], [0.162, 0.182, 0.505, 0.525],
    [0.0935, 0.16, 0.415, 0.43], [0.084, 0.0935, 0.345, 0.43], [0.2355, 0.249, 0.297, 0.525],
    [0.249, 0.293, 0.345, 0.39], [0.16, 0.249, 0.287, 0.297], [0.306, 0.346, 0.235, 0.275],
    [0.3335, 0.346, 0.025, 0.235], [0.26, 0.298, 0.665, 0.705], [0.07, 0.1, 0.08, 0.27],
    [0.404, 0.4265, 0.39, 0.435], [0.505, 0.597, 0.403, 0.527], [0.588, 0.597, 0.235, 0.403],
    [0.479, 0.588, 0.235, 0.262], [0.676, 0.7025, 0.21, 0.23], [0.641, 0.65, 0, 0.07],
    [0.69, 0.786, 0.41, 0.455], [0.755, 0.786, 0.37, 0.41], [0.886, 0.962, 0.23, 0.28],
    [0.899, 0.906, 0.28, 0.57], [0.906, 0.95, 0.555, 0.57],
  ]),
  ...roundCorner(true, 'left', 0.048, 0.44, 0.485),
  ...roundCorner(true, 'left', 0.044, 0.085, 0.125),
  ...roundCorner(true, 'right', 0.0255, 0.385, 0.43),
  ...roundCorner(true, 'right', shallow, 0.59, 0.77),
  ...roundCorner(true, 'right', shallow, 0.065, 0.112),
  ...slots([
    [0.0575, 0.08, 0.8, 1, 0.05], [0.1025, 0.1155, 0.8, 1, 0.018], [0.2355, 0.262, 0.8, 1, 0.027],
    [0.32, 0.3375, 0.8, 1, 0.02], [0.5405, 0.5575, 0.8, 1], [0.6855, 0.7025, 0.8, 1],
    [0.911, 0.945, 0.8, 1, 0.027],
  ]),
  ...glazed([
    [0.1155, 0.1375, 0.8, 0.89, 0.018], [0.461, 0.4875, 0.825, 0.96], [0.611, 0.65, 0.8, 0.89],
    [0.637, 0.65, 0.435, 0.665], [0.788, 0.825, 0.8, 0.935], [0.763, 0.825, 0.48, 0.595],
    [0.125, 0.16, 0.43, 0.56], [0.213, 0.249, 0.07, 0.287], [0.36, 0.4265, 0.435, 0.72],
    [0.404, 0.479, 0.07, 0.39], [0.641, 0.676, 0.07, 0.275], [0.755, 0.786, 0.083, 0.37],
    [0.8535, 0.886, 0.07, 0.28],
  ]),
];
const south = [
  ...blind([
    [0.068, 0.082, 0.71, 0.8], [0.274, 0.292, 0.73, 0.8], [0.341, 0.397, 0.735, 0.8],
    [0.341, 0.347, 0.52, 0.735], [0.311, 0.347, 0.44, 0.52], [0.258, 0.311, 0.605, 0.615],
    [0.672, 0.692, 0.73, 0.8], [0.69, 0.703, 0.575, 0.73], [0.703, 0.742, 0.705, 0.725],
    [0.202, 0.208, 0.5, 0.8], [0.208, 0.231, 0.5, 0.525], [0.096, 0.11, 0.235, 0.475],
    [0.11, 0.164, 0.455, 0.475], [0.11, 0.202, 0.235, 0.275], [0.054, 0.115, 0.207, 0.22],
    [0.235, 0.274, 0.19, 0.23], [0.261, 0.274, 0, 0.19], [0.28, 0.38, 0.235, 0.285],
    [0.454, 0.492, 0.26, 0.3], [0.492, 0.502, 0, 0.3], [0.502, 0.549, 0.215, 0.235],
    [0.462, 0.514, 0.64, 0.665], [0.498, 0.514, 0.665, 0.8], [0.512, 0.662, 0.445, 0.64],
    [0.612, 0.695, 0.105, 0.16], [0.782, 0.795, 0.31, 0.57], [0.74, 0.782, 0.557, 0.57],
    [0.862, 0.898, 0.685, 0.725], [0.86, 0.896, 0.29, 0.39], [0.823, 0.86, 0.37, 0.385],
    [0.877, 0.885, 0.015, 0.09],
  ]),
  ...roundCorner(false, 'left', 0.057, 0.385, 0.43),
  ...roundCorner(false, 'left', 0.02, 0.59, 0.77),
  ...roundCorner(false, 'left', 0.027, 0.065, 0.112),
  ...roundCorner(false, 'right', 0.025, 0.53, 0.725),
  ...roundCorner(false, 'right', 0.043, 0.2, 0.235),
  ...slots([
    [0.07, 0.1, 0.8, 1, 0.04], [0.274, 0.292, 0.8, 1, 0.055], [0.341, 0.355, 0.8, 1, 0.012],
    [0.427, 0.44, 0.82, 1, 0.03], [0.672, 0.692, 0.8, 1, 0.012], [0.795, 0.812, 0.8, 1, 0.038],
    [0.96, 0.972, 0.8, 1, 0.012],
  ]),
  ...glazed([
    [0.128, 0.202, 0.8, 0.885], [0.171, 0.202, 0.5, 0.7], [0.355, 0.397, 0.8, 0.885],
    [0.311, 0.341, 0.52, 0.615], [0.115, 0.137, 0.07, 0.235], [0.346, 0.38, 0.08, 0.235],
    [0.38, 0.405, 0.295, 0.46], [0.5, 0.533, 0.8, 0.93], [0.637, 0.672, 0.8, 0.84],
    [0.612, 0.695, 0.16, 0.445], [0.662, 0.695, 0.445, 0.54], [0.745, 0.782, 0.085, 0.26],
    [0.896, 0.912, 0.31, 0.685], [0.86, 0.882, 0.09, 0.29], [0.912, 0.938, 0.8, 0.95],
    [0.76, 0.795, 0.8, 0.885],
  ]),
];
const northBlind = [
  [0.21, 0.25, 0.44, 0.715], [0.264, 0.318, 0.355, 0.385], [0.264, 0.293, 0.21, 0.355],
  [0.264, 0.28, 0, 0.075], [0.337, 0.376, 0.195, 0.21], [0.162, 0.181, 0.22, 0.345],
  [0.181, 0.21, 0.325, 0.345], [0.093, 0.132, 0.21, 0.222], [0.469, 0.484, 0.075, 0.3],
  [0.42, 0.532, 0.345, 0.385], [0.469, 0.532, 0.3, 0.345], [0.581, 0.592, 0.235, 0.385],
  [0.654, 0.698, 0.226, 0.238], [0.644, 0.654, 0, 0.08], [0.575, 0.597, 0.745, 0.765],
  [0.748, 0.82, 0.7, 0.735], [0.622, 0.636, 0.535, 0.785], [0.636, 0.664, 0.45, 0.56],
  [0.671, 0.748, 0.36, 0.395], [0.748, 0.759, 0.285, 0.395], [0.844, 0.934, 0.405, 0.45],
  [0.844, 0.859, 0.245, 0.405], [0.823, 0.859, 0.08, 0.15], [0.972, 0.987, 0.59, 0.79],
];
const northGlazed = [
  [0.171, 0.213, 0.73, 0.93], [0.361, 0.391, 0.79, 0.94], [0.639, 0.673, 0.785, 0.87],
  [0.264, 0.337, 0.075, 0.21], [0.132, 0.181, 0.07, 0.22], [0.581, 0.654, 0.08, 0.235],
  [0.748, 0.781, 0.45, 0.7], [0.795, 0.859, 0.15, 0.245],
];
const north = [
  ...blind([
    ...northBlind, [0.112, 0.128, 0.43, 0.54], [0.474, 0.508, 0.68, 0.71],
    [0.972, 0.987, 0.125, 0.285], [0.03, 0.05, 0.78, 0.97], [0.805, 0.82, 0.735, 0.955],
    [0.557, 0.575, 0.745, 0.8],
  ]),
  ...roundCorner(false, 'right', 0.028, 0.44, 0.485),
  ...roundCorner(false, 'right', 0.028, 0.085, 0.125),
  ...roundCorner(false, 'left', 0.122, 0.395, 0.43),
  ...slots([
    [0.093, 0.112, 0.73, 1, 0.033], [0.445, 0.463, 0.83, 1, 0.017], [0.557, 0.575, 0.8, 1, 0.03],
    [0.888, 0.922, 0.81, 1, 0.03], [0.956, 0.97, 0.81, 1, 0.015],
  ]),
  ...glazed(northGlazed),
];
// No open photograph shows the east side. Its slots at the roof edge are read from the roof in the
// air photograph; below them stands the pattern of the north side, mirrored.
const mirrored = (list) => list.map(([u0, u1, ...v]) => [round(1 - u1), round(1 - u0), ...v]);
const east = [
  ...blind([...mirrored(northBlind.filter(([, u1]) => u1 < 0.97)), [0.18, 0.195, 0.735, 0.8]]),
  ...roundCorner(true, 'left', 0.03, 0.53, 0.725),
  ...roundCorner(true, 'left', shallow, 0.2, 0.235),
  ...roundCorner(true, 'right', 0.025, 0.395, 0.43),
  ...slots([
    [0.963, 0.977, 0.8, 1, 0.012], [0.86, 0.877, 0.8, 1, 0.04], [0.568, 0.58, 0.8, 1, 0.05],
    [0.423, 0.443, 0.8, 1, 0.012], [0.3, 0.315, 0.8, 1, 0.028], [0.18, 0.215, 0.8, 1, 0.019],
    [0.102, 0.115, 0.8, 1, 0.025],
  ]),
  ...glazed(mirrored(northGlazed)),
];
const sides = { south, east, north, west };

/** Where a wall's cuts open into the roof (v = 1) or into the underside (v = 0), as s and t. */
function openings(cuts, edge) {
  const from = (list) => list.filter(({ v0, v1 }) => (edge ? v1 === 1 : v0 === 0));
  return [
    ...from(cuts.west).map(({ u0, u1, w }) => [0, -w, u0, u1]),
    ...from(cuts.east).map(({ u0, u1, w }) => [1 + w, 1, 1 - u1, 1 - u0]),
    ...from(cuts.south).map(({ u0, u1, w }) => [u0, u1, 1 + w, 1]),
    ...from(cuts.north).map(({ u0, u1, w }) => [1 - u1, 1 - u0, 0, -w]),
  ].map((span) => span.map(round));
}

// Cuts in the roof, straightened from the air photograph: s0, s1, t0, t1.
const roofCuts = [
  [0.145, 0.17, 0.025, 0.085], [0.08, 0.145, 0.07, 0.083], [0.08, 0.092, 0.083, 0.107],
  [0.282, 0.315, 0.012, 0.05], [0.21, 0.282, 0.037, 0.05], [0.237, 0.246, 0.05, 0.105],
  [0.42, 0.44, 0.034, 0.078], [0.398, 0.42, 0.065, 0.078], [0.398, 0.41, 0.078, 0.105],
  [0.62, 0.642, 0.017, 0.078], [0.58, 0.62, 0.07, 0.078], [0.698, 0.76, 0.03, 0.055],
  [0.748, 0.76, 0.055, 0.075], [0.855, 0.885, 0.022, 0.035], [0.855, 0.867, 0.035, 0.068],
  [0.92, 0.985, 0.073, 0.087], [0.028, 0.08, 0.16, 0.175], [0.138, 0.185, 0.13, 0.147],
  [0.138, 0.15, 0.147, 0.16], [0.113, 0.15, 0.16, 0.19], [0.263, 0.297, 0.133, 0.185],
  [0.303, 0.34, 0.11, 0.123], [0.303, 0.315, 0.123, 0.185], [0.348, 0.43, 0.133, 0.147],
  [0.415, 0.43, 0.147, 0.172], [0.525, 0.537, 0.065, 0.118], [0.47, 0.537, 0.118, 0.13],
  [0.47, 0.493, 0.13, 0.188], [0.493, 0.56, 0.163, 0.177], [0.683, 0.72, 0.117, 0.13],
  [0.683, 0.692, 0.13, 0.145], [0.658, 0.692, 0.145, 0.183], [0.847, 0.865, 0.128, 0.183],
  [0.827, 0.847, 0.17, 0.183], [0.96, 0.972, 0.1435, 0.158], [0.895, 0.972, 0.158, 0.17],
  [0.895, 0.93, 0.17, 0.187], [0.015, 0.107, 0.2655, 0.277], [0.133, 0.145, 0.232, 0.28],
  [0.133, 0.187, 0.28, 0.295], [0.148, 0.158, 0.352, 0.367], [0.148, 0.192, 0.367, 0.382],
  [0.018, 0.055, 0.405, 0.442], [0.018, 0.03, 0.442, 0.482], [0.083, 0.093, 0.4, 0.413],
  [0.083, 0.147, 0.413, 0.427], [0.135, 0.153, 0.475, 0.505], [0.135, 0.187, 0.505, 0.517],
  [0.135, 0.16, 0.545, 0.557], [0.15, 0.16, 0.557, 0.58], [0.163, 0.187, 0.628, 0.66],
  [0.117, 0.187, 0.66, 0.672], [0.018, 0.027, 0.706, 0.73], [0.018, 0.058, 0.73, 0.75],
  [0.07, 0.083, 0.675, 0.732], [0.143, 0.156, 0.775, 0.803], [0.118, 0.156, 0.803, 0.842],
  [0.04, 0.085, 0.808, 0.82], [0.04, 0.05, 0.82, 0.867], [0.069, 0.11, 0.943, 0.9565],
  [0.26, 0.2705, 0.945, 0.963], [0.23, 0.2705, 0.963, 0.975], [0.558, 0.578, 0.915, 0.988],
  [0.515, 0.558, 0.975, 0.988], [0.663, 0.683, 0.925, 0.952], [0.632, 0.683, 0.952, 0.965],
  [0.738, 0.808, 0.945, 0.9585], [0.87, 0.905, 0.945, 0.985], [0.942, 0.988, 0.915, 0.937],
  [0.975, 0.988, 0.937, 0.985], [0.685, 0.722, 0.82, 0.857], [0.722, 0.75, 0.845, 0.857],
  [0.738, 0.75, 0.857, 0.883], [0.828, 0.867, 0.82, 0.832], [0.828, 0.845, 0.832, 0.857],
  [0.803, 0.845, 0.857, 0.87], [0.85, 0.885, 0.253, 0.265], [0.85, 0.86, 0.265, 0.303],
  [0.815, 0.86, 0.303, 0.325], [0.873, 0.885, 0.265, 0.285], [0.885, 0.945, 0.273, 0.285],
  [0.935, 0.96, 0.34, 0.36], [0.96, 0.973, 0.352, 0.365], [0.828, 0.852, 0.37, 0.42],
  [0.828, 0.887, 0.42, 0.43], [0.815, 0.875, 0.43, 0.44], [0.875, 0.887, 0.43, 0.475],
  [0.913, 0.9465, 0.407, 0.425], [0.947, 0.96, 0.458, 0.502], [0.895, 0.96, 0.502, 0.515],
  [0.85, 0.872, 0.54, 0.595], [0.872, 0.905, 0.58, 0.592], [0.815, 0.867, 0.64, 0.652],
  [0.855, 0.867, 0.652, 0.71], [0.855, 0.905, 0.71, 0.722], [0.94, 0.9685, 0.633, 0.645],
  [0.96, 0.9685, 0.645, 0.698], [0.922, 0.96, 0.725, 0.747], [0.922, 0.935, 0.747, 0.778],
];
const roofLights = [
  [0.03, 0.083, 0.53, 0.541], [0.072, 0.083, 0.541, 0.59], [0.083, 0.102, 0.578, 0.59],
  [0.305, 0.33, 0.82, 0.87], [0.317, 0.33, 0.87, 0.89], [0.33, 0.348, 0.883, 0.89],
  [0.417, 0.443, 0.832, 0.87], [0.417, 0.43, 0.87, 0.892], [0.443, 0.475, 0.832, 0.845],
  [0.475, 0.498, 0.82, 0.845], [0.533, 0.585, 0.852, 0.865], [0.572, 0.585, 0.833, 0.852],
  [0.118, 0.13, 0.895, 0.925], [0.13, 0.187, 0.91, 0.925], [0.175, 0.187, 0.873, 0.91],
  [0.187, 0.2, 0.873, 0.883], [0.243, 0.255, 0.88, 0.93], [0.255, 0.287, 0.88, 0.892],
  [0.425, 0.47, 0.92, 0.937],
];
const well = [0.205, 0.795, 0.2, 0.8];
// The underside is a dark ceiling with a few angular red-edged cuts, seen in photographs from below.
const ceilingCuts = [
  [0.012, 0.1, 0.641, 0.65], [0.14, 0.152, 0.72, 0.81], [0.152, 0.23, 0.798, 0.81],
  [0.05, 0.062, 0.84, 0.9], [0.062, 0.13, 0.84, 0.852], [0.2, 0.26, 0.88, 0.892],
  [0.248, 0.26, 0.892, 0.95], [0.36, 0.44, 0.84, 0.852], [0.36, 0.374, 0.852, 0.9],
  [0.55, 0.562, 0.86, 0.93], [0.562, 0.63, 0.918, 0.93], [0.74, 0.82, 0.87, 0.884],
  [0.06, 0.15, 0.22, 0.232], [0.138, 0.15, 0.232, 0.3], [0.3, 0.4, 0.07, 0.082],
  [0.62, 0.634, 0.05, 0.12], [0.88, 0.892, 0.35, 0.47], [0.892, 0.95, 0.458, 0.47],
];

/**
 * A wall, roof or ceiling with cuts. The plane is divided at every edge of a cut, equal
 * neighbouring cells are joined again and each joined area is filled as one polygon, so the large
 * plain areas cost few triangles and every corner still meets a corner.
 */
function carve(out, point, base, cuts, { spans = [100, 34], tiles, cutColor = colors.blind } = {}) {
  const marks = (a, b, count) =>
    [...new Set([0, 1, ...cuts.flatMap((c) => [c[a], c[b]]),
      ...Array.from({ length: (count ?? 1) - 1 }, (_, i) => (i + 1) / count)].map(round))].sort(
      (x, y) => x - y,
    );
  const us = marks('u0', 'u1', tiles?.[0]);
  const vs = marks('v0', 'v1', tiles?.[1]);
  const nu = us.length - 1;
  const nv = vs.length - 1;
  const cells = [];
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const u = (us[i] + us[i + 1]) / 2;
      const v = (vs[j] + vs[j + 1]) / 2;
      const hit = cuts.findLast((c) => u > c.u0 && u < c.u1 && v > c.v0 && v < c.v1);
      const tile = tiles ? Math.floor(u * tiles[0]) * 97 + Math.floor(v * tiles[1]) : 0;
      cells.push(hit ?? { w: 0, surface: base, tile });
    }
  const same = (a, b) =>
    a.w === b.w && a.surface === b.surface && a.tile === b.tile && !a.open === !b.open &&
    !a.corner === !b.corner;
  const at = (i, j) => (i < 0 || j < 0 || i >= nu || j >= nv ? -1 : j * nu + i);
  // Joined areas.
  const area = new Int32Array(nu * nv).fill(-1);
  const members = [];
  for (let start = 0; start < cells.length; start++) {
    if (area[start] >= 0) continue;
    const id = members.length;
    const list = [start];
    area[start] = id;
    for (let k = 0; k < list.length; k++) {
      const i = list[k] % nu;
      const j = (list[k] - i) / nu;
      for (const next of [at(i - 1, j), at(i + 1, j), at(i, j - 1), at(i, j + 1)])
        if (next >= 0 && area[next] < 0 && same(cells[next], cells[start])) {
          area[next] = id;
          list.push(next);
        }
    }
    members.push(list);
  }
  const areaAt = (i, j) => {
    const k = at(i, j);
    return k < 0 ? -1 : area[k];
  };
  /** A point on an edge matters where the edge turns or a third area joins it. */
  const matters = (i, j) => {
    const a = areaAt(i - 1, j - 1);
    const b = areaAt(i, j - 1);
    const c = areaAt(i - 1, j);
    const d = areaAt(i, j);
    return !((a === b && c === d) || (a === c && b === d));
  };
  const paint = (cell) => {
    if (cell.surface === 'glass') return ['glass', colors.glass];
    if (cell.surface === 'light') return ['glass', colors.light];
    if (cell.surface === 'dark') return ['panel', colors.dark];
    if (cell.surface === 'blind') return ['panel', cutColor];
    const shade = tiles ? 0.965 + ((cell.tile * 11 + 5) % 13) * 0.0055 : 1;
    const color = base === 'soffit' ? colors.soffit : colors[base];
    return [base === 'roof' ? 'roof' : 'panel', color.map((part) => part * shade)];
  };
  members.forEach((list, id) => {
    const cell = cells[list[0]];
    if (cell.open || cell.corner) return;
    // Edges with the area on their left, linked into rings.
    const next = new Map();
    const edge = (i0, j0, i1, j1) => {
      const key = j0 * (nu + 1) + i0;
      next.set(key, [...(next.get(key) ?? []), [i1, j1]]);
    };
    for (const k of list) {
      const i = k % nu;
      const j = (k - i) / nu;
      if (areaAt(i, j - 1) !== id) edge(i, j, i + 1, j);
      if (areaAt(i + 1, j) !== id) edge(i + 1, j, i + 1, j + 1);
      if (areaAt(i, j + 1) !== id) edge(i + 1, j + 1, i, j + 1);
      if (areaAt(i - 1, j) !== id) edge(i, j + 1, i, j);
    }
    const rings = [];
    for (const [key, first] of next)
      while (first.length) {
        const ring = [];
        let i = key % (nu + 1);
        let j = (key - i) / (nu + 1);
        const begin = key;
        let di = 0;
        let dj = 0;
        do {
          const exits = next.get(j * (nu + 1) + i);
          const turn = ([a, b]) => di * (b - j) - dj * (a - i);
          let pick = 0;
          for (let e = 1; e < exits.length; e++) if (turn(exits[e]) > turn(exits[pick])) pick = e;
          const [[a, b]] = exits.splice(pick, 1);
          if (matters(i, j)) ring.push([us[i], vs[j]]);
          di = a - i;
          dj = b - j;
          i = a;
          j = b;
        } while (j * (nu + 1) + i !== begin);
        rings.push(ring);
      }
    const signed = (ring) =>
      ring.reduce((sum, [x, y], k) => {
        const [a, b] = ring[(k + 1) % ring.length];
        return sum + x * b - a * y;
      }, 0);
    rings.sort((a, b) => signed(b) - signed(a));
    const points = rings.flat();
    const starts = [];
    let count = 0;
    for (const ring of rings.slice(0, -1)) {
      count += ring.length;
      starts.push(count);
    }
    const ids = triangulate(points.flatMap(([u, v]) => [u * spans[0], v * spans[1]]), starts, 2);
    const [surface, color] = paint(cell);
    const spot = ([u, v]) => point(u, v, cell.w);
    // The triangulation leaves out points on a straight edge. Another area has a corner there, so
    // they are put back: without them hairline cracks sparkle along the edge.
    const faces = [];
    for (let k = 0; k < ids.length; k += 3) faces.push([ids[k], ids[k + 1], ids[k + 2]]);
    const used = new Set(ids);
    const inside = (x, a, b) => (x - a) * (x - b) < 0;
    points.forEach((q, n) => {
      if (used.has(n)) return;
      for (let f = 0; f < faces.length; f++) {
        const [a, b, c] = faces[f];
        for (const [i, j, k] of [[a, b, c], [b, c, a], [c, a, b]]) {
          const [g, h] = [points[i], points[j]];
          if ((g[0] === q[0] && h[0] === q[0] && inside(q[1], g[1], h[1])) ||
            (g[1] === q[1] && h[1] === q[1] && inside(q[0], g[0], h[0]))) {
            faces.splice(f, 1, [i, n, k], [n, j, k]);
            return;
          }
        }
      }
    });
    for (const face of faces) {
      const [a, b, c] = face.map((n) => points[n]);
      const ccw = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0;
      tri(out, surface, spot(a), spot(ccw ? b : c), spot(ccw ? c : b), color);
    }
  });
  // The red sides of the cuts.
  const step = (a, b) => a && b && !a.open && !b.open && a.w !== b.w;
  const side = (u0, v0, u1, v1, a, b) => {
    const face = [point(u0, v0, a.w), point(u0, v0, b.w), point(u1, v1, b.w), point(u1, v1, a.w)];
    quad4(out, 'trim', ...face, colors.red);
  };
  for (let i = 1; i < nu; i++)
    for (let j = 0; j < nv; ) {
      const a = cells[at(i - 1, j)];
      const b = cells[at(i, j)];
      let end = j + 1;
      if (step(a, b)) {
        while (end < nv && !matters(i, end)) end++;
        side(us[i], vs[j], us[i], vs[end], a, b);
      }
      j = end;
    }
  for (let j = 1; j < nv; j++)
    for (let i = 0; i < nu; ) {
      const a = cells[at(i, j - 1)];
      const b = cells[at(i, j)];
      let end = i + 1;
      if (step(a, b)) {
        while (end < nu && !matters(end, j)) end++;
        side(us[end], vs[j], us[i], vs[j], a, b);
      }
      i = end;
    }
}

/** Uprights and cross bars of the glazing at the back of a cut. */
function mullions(out, point, cuts, wide) {
  for (const { u0, u1, v0, v1, w, surface } of cuts) {
    if (surface !== 'glass') continue;
    const across = Math.max(1, Math.round(((u1 - u0) * wide) / 1.5));
    const up = Math.max(1, Math.round(((v1 - v0) * (roofHeight - shellBase)) / 2.4));
    const half = 0.05 / wide;
    for (let i = 1; i < across; i++) {
      const u = mix(u0, u1, i / across);
      const at = w + 0.0005;
      quad4(out, 'panel', point(u - half, v0, at), point(u + half, v0, at), point(u + half, v1, at),
        point(u - half, v1, at), colors.panel);
    }
    for (let j = 1; j < up; j++) {
      const v = mix(v0, v1, j / up);
      const at = w + 0.0009;
      quad4(out, 'panel', point(u0, v - 0.0015, at), point(u1, v - 0.0015, at),
        point(u1, v + 0.0015, at), point(u0, v + 0.0015, at), colors.panel);
    }
  }
}

/** A body standing out of a wall: `shape` in u and v, counterclockwise as seen from outside. */
function bay(out, point, shape, w0, w1, color, inset = []) {
  const ids = triangulate(shape.flatMap(([u, v]) => [u * 100, v * 34]), [], 2);
  for (let k = 0; k < ids.length; k += 3) {
    const [a, b, c] = [ids[k], ids[k + 1], ids[k + 2]].map((n) => shape[n]);
    const ccw = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0;
    tri(out, 'glass', point(...a, w1), point(...(ccw ? b : c), w1), point(...(ccw ? c : b), w1), color);
  }
  shape.forEach((a, i) => {
    const b = shape[(i + 1) % shape.length];
    quad4(out, 'glass', point(...a, w0), point(...b, w0), point(...b, w1), point(...a, w1), color);
  });
  for (const [u0, u1, v0, v1] of inset)
    quad4(out, 'glass', point(u0, v0, w1 + 0.0005), point(u1, v0, w1 + 0.0005),
      point(u1, v1, w1 + 0.0005), point(u0, v1, w1 + 0.0005), colors.glass);
}

const sizeOf = ({ u0, u1, v0, v1 }) => (u1 - u0) * (v1 - v0) * 112 * 33.8;
const smallest = [26, 14, 1.5, 0];
function shell(out, lod) {
  // Far away only the large cuts and the slots at the roof edge are left.
  const keep = (c) =>
    lod === 3 || (!c.turned && sizeOf(c) >= smallest[lod] * (c.v1 === 1 ? 0.6 : 1));
  const cuts = Object.fromEntries(
    Object.entries(sides).map(([name, list]) => [name, list.filter(keep)]),
  );
  // Walls, roof and underside share one grid of panels, so that their corners meet at the edges.
  const grid = [undefined, undefined, 14, 28][lod];
  const tiles = grid && [grid, grid];
  for (const [name, list] of Object.entries(cuts)) {
    carve(out, planes[name], 'panel', list, { tiles: grid && [grid, lod === 3 ? 17 : 9] });
    if (lod === 3) mullions(out, planes[name], list, 112);
  }
  const wide = bayDepth / 112;
  bay(out, planes.west,
    [[0.4785, 0.2605], [0.5885, 0.2605], [0.5885, 0.545], [0.569, 0.545], [0.569, 0.4045], [0.4785, 0.4045]],
    -shallow, wide, colors.pale, lod >= 2 ? [[0.4805, 0.567, 0.29, 0.39]] : []);
  bay(out, planes.south,
    [[0.53, 0.48], [0.637, 0.48], [0.637, 0.25], [0.657, 0.25], [0.657, 0.63], [0.53, 0.63]],
    -deep, wide, colors.pale, lod >= 2 ? [[0.55, 0.635, 0.485, 0.51], [0.639, 0.655, 0.31, 0.365]] : []);
  bay(out, planes.north,
    [[0.465, 0.3835], [0.497, 0.3835], [0.497, 0.6815], [0.465, 0.6815]], -shallow, 0.033, colors.pale,
    lod >= 2 ? [[0.467, 0.495, 0.4, 0.44]] : []);

  const hole = ([s0, s1, t0, t1]) => ({ s0, s1, t0, t1, w: 0, open: true });
  const carved = (surface, depth) => ([s0, s1, t0, t1]) => ({ s0, s1, t0, t1, w: -depth, surface });
  const large = ([s0, s1, t0, t1]) => lod === 3 || (lod === 2 && (s1 - s0) * (t1 - t0) > 0.0002);
  const top = [
    ...openings(cuts, 1).map(hole),
    ...roofCuts.filter(large).map(carved('dark', 1.2)),
    ...(lod >= 2 ? roofLights.map(carved('light', 0.12)) : []),
    carved('dark', roofHeight - roofWellFloor)(well),
  ].map(({ s0, s1, t0, t1, ...c }) => ({ u0: s0, u1: s1, v0: round(1 - t1), v1: round(1 - t0), ...c }));
  carve(out, (u, v, w) => plate(u, 1 - v, roofHeight + w), 'roof', top, { spans: [112, 114], tiles });
  const under = [
    ...openings(cuts, 0).map(hole),
    ...(lod >= 2 ? ceilingCuts.map(carved('blind', 0.6)) : []),
  ].map(({ s0, s1, t0, t1, ...c }) => ({ u0: s0, u1: s1, v0: t0, v1: t1, ...c }));
  carve(out, (u, v, w) => plate(u, v, shellBase - w), 'soffit', under, { spans: [112, 114], tiles });
  atrium(out, lod);
}

/** What stands in the well of the roof: a ring of pale roofs round the glass roof of the hall. */
function atrium(out, lod) {
  // The outline is a little out of square; what stands in the well is square.
  const square = (s, t, y) => [
    mix(plate(0, 0.5, 0)[0], plate(1, 0.5, 0)[0], s),
    y,
    mix(plate(0.5, 0, 0)[2], plate(0.5, 1, 0)[2], t),
  ];
  const box = (surface, [s0, s1, t0, t1], y0, y1, color) => {
    const [x0, , z0] = square(s0, t0, 0);
    const [x1, , z1] = square(s1, t1, 0);
    abox(out, surface, [x0, y0, z0], [x1, y1, z1], color, { bottom: false });
  };
  const ground = roofWellFloor - 0.05;
  const ringTop = roofHeight - 0.9;
  box('glass', [0.262, 0.732, 0.268, 0.326], ground, ringTop, colors.ring);
  box('glass', [0.262, 0.732, 0.684, 0.742], ground, ringTop, colors.ring);
  box('glass', [0.262, 0.32, 0.326, 0.684], ground, ringTop, colors.ring);
  box('glass', [0.675, 0.732, 0.326, 0.684], ground, ringTop, colors.ring);
  const hall = [0.385, 0.605, 0.4, 0.625];
  const hallTop = roofHeight - 0.6;
  box('concrete', hall, ground, hallTop - 0.35, colors.rim);
  box('glass', [0.393, 0.597, 0.408, 0.617], hallTop - 0.4, hallTop, rgb('9fb3a6'));
  if (lod === 0) return;
  // Lower roofs and machines in the gap round the ring.
  const lower = roofHeight - 3.2;
  box('roof', [0.32, 0.675, 0.215, 0.246], ground, lower, colors.plant);
  box('roof', [0.32, 0.7, 0.764, 0.792], ground, lower, colors.plant);
  for (const [s0, s1] of [[0.212, 0.295], [0.703, 0.785]]) {
    box('roof', [s0, s1, 0.208, 0.246], ground, lower + 0.7, colors.pale);
    box('roof', [s0, s1, 0.758, 0.79], ground, lower + 0.7, colors.pale);
  }
  if (lod === 1) return;
  for (let i = 0; i < 6; i++)
    for (const [s0, s1] of [[0.213, 0.238], [0.754, 0.779]]) {
      const t = 0.275 + i * 0.078;
      box('roof', [s0, s1, t, t + 0.052], ground, roofWellFloor + 2.3 + (i % 3) * 0.5, colors.plant);
    }
  // Seams of the ring's pale roofs and of the glass over the hall.
  const seam = (a, b, c, d, y) => {
    const [x0, , z0] = square(a, c, 0);
    const [x1, , z1] = square(b, d, 0);
    quad4(out, 'glass', [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], rgb('8b9683'));
  };
  const count = lod === 3 ? 24 : 8;
  for (let i = 1; i < count; i++) {
    const s = mix(0.262, 0.732, i / count);
    const t = mix(0.268, 0.742, i / count);
    for (const [a, b] of [[0.268, 0.326], [0.684, 0.742]]) seam(s, s + 0.0012, a, b, ringTop + 0.05);
    if (t > 0.33 && t < 0.68)
      for (const [a, b] of [[0.262, 0.32], [0.675, 0.732]]) seam(a, b, t, t + 0.0012, ringTop + 0.05);
  }
  for (let i = 1; i < 6; i++) {
    const s = mix(0.393, 0.597, i / 6);
    seam(s, s + 0.0016, 0.408, 0.617, hallTop + 0.05);
  }
  // Orange steel braces lean out from the hall roof, three on a side.
  const [x0, , z0] = square(hall[0], hall[2], 0);
  const [x1, , z1] = square(hall[1], hall[3], 0);
  const reach = 4.8;
  const high = roofHeight - 1.2;
  const low = roofWellFloor + 1.6;
  for (let i = 0; i < 3; i++) {
    const share = [0.03, 0.17, 0.31].map((n) => n + i * 0.33);
    const xs = share.map((n) => mix(x0, x1, n));
    const zs = share.map((n) => mix(z0, z1, n));
    for (const at of [
      (n, off) => [x0 - off, zs[n]],
      (n, off) => [x1 + off, zs[2 - n]],
      (n, off) => [xs[2 - n], z0 - off],
      (n, off) => [xs[n], z1 + off],
    ]) {
      const spot = (n, off, y) => [at(n, off)[0], y, at(n, off)[1]];
      const [P, Q, T, L] = [
        spot(0, -0.1, high), spot(2, -0.1, high), spot(1, reach, high - 0.7), spot(1, -0.1, low),
      ];
      tri(out, 'trim', P, Q, T, colors.steel);
      tri(out, 'trim', P, T, L, colors.steel);
      tri(out, 'trim', T, Q, L, colors.steel);
    }
  }
  // Cooling plant: white boxes with a dark round fan.
  for (const [a, b, c, d] of [[0.63, 0.668, 0.43, 0.5], [0.63, 0.668, 0.54, 0.61], [0.518, 0.572, 0.333, 0.385]]) {
    const y = roofHeight - 1.7;
    box('roof', [a, b, c, d], ground, y, rgb('dedcd2'));
    const [x, , z] = square((a + b) / 2, (c + d) / 2, 0);
    const ring = Array.from({ length: 12 }, (_, i) => {
      const angle = (i / 12) * Math.PI * 2;
      return [x + Math.cos(angle) * 1.7, y + 0.05, z - Math.sin(angle) * 1.7];
    });
    ring.forEach((p, i) => tri(out, 'panel', [x, y + 0.05, z], p, ring[(i + 1) % 12], colors.dark));
  }
}

// ---------------------------------------------------------------------------------------------
// The ground round the box: a wide ramp climbs from the square in the west between dark stone
// banks to the entrance, the lawns on both sides climb with it, and the south lawn ends in a pale
// curved rim over a recessed wall. North and east of the box the street level stays.

/** Value at x of a line through [x, value] points. */
function along(points) {
  return (x) => {
    if (x <= points[0][0]) return points[0][1];
    for (let i = 1; i < points.length; i++)
      if (x <= points[i][0]) {
        const [x0, a] = points[i - 1];
        const [x1, b] = points[i];
        return mix(a, b, (x - x0) / (x1 - x0));
      }
    return points.at(-1)[1];
  };
}
const deckTop = floor + 0.1;
const entry = -31;
const rampSouth = 8;
const rampNorth = -7;
const rampAt = (x) => (floor * (x + 130)) / (entry + 130);
const lawnAt = along([[-160, 0.2], [-147, 0.7], [-130, 1], [-117, 1.7], [-104, 2.4], [-92, 3.5], [-85, 4.2],
  [-76, 5], [-66, 5.75], [-57, deckTop]]);
const bankAt = along([[-158, 25.6], [-57, 9], [entry, 9]]);
const rimSouth = along([[-160, 79.5], [-147, 81.6], [-128, 81.3], [-72, 78], [-32.7, 74.1], [19.4, 75], [53.3, 79.5]]);
const rimSouthTop = along([[-160, 0.1], [-147, 0.4], [-110, 2.2], [-72, 4.5], [-32, 5.3], [0, 5.6], [28, 6.3],
  [45, 5.8], [53.3, 5.2]]);
const rimNorth = along([[-145, -65], [-139, -66], [-90, -61.6], [-57, -62], [-30, -65], [-4, -67], [14, -68]]);
const rimNorthTop = along([[-145, 0.1], [-139, 0.4], [-130, 0.9], [-110, 2.6], [-90, 4.2], [-75, 5.3], [-57, 6],
  [-44, 5.4], [-30, 4.6], [-16, 4.8], [-4, 5.6], [6, 5.2], [14, 4.2]]);

/** A sheet between lines of points, each line running from west to east, listed from north to south. */
function sheet(out, surface, lines, color) {
  for (let k = 1; k < lines.length; k++)
    for (let i = 1; i < lines[k].length; i++) {
      const [a, b, c, d] = [lines[k - 1][i - 1], lines[k][i - 1], lines[k][i], lines[k - 1][i]];
      tri(out, surface, a, b, c, color);
      tri(out, surface, a, c, d, color);
    }
}
/** An upright face under a line that runs from left to right as seen from its open side. */
function skirt(out, surface, line, bottom, color) {
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const low = (p) => [p[0], typeof bottom === 'function' ? bottom(p) : bottom, p[2]];
    quad4(out, surface, low(a), low(b), b, a, color);
  }
}
/** The pale rim of a raised lawn: slab edge, underside and the wall set back below it. */
function rim(out, edge, wall, thick, wallColor) {
  const lower = edge.map(([x, y, z]) => [x, y - thick, z]);
  skirt(out, 'concrete', edge, ([, y]) => y - thick, colors.rim);
  for (let i = 1; i < edge.length; i++) {
    quad4(out, 'concrete', wall[i - 1], wall[i], lower[i], lower[i - 1], colors.rim);
  }
  skirt(out, 'concrete', wall, foundation, wallColor);
}

function grounds(out, lod) {
  const pick = (list, coarse) => (lod >= 2 ? list : list.filter((x) => coarse.includes(x)));
  const line = (xs, y, z) => xs.map((x) => [x, y(x), z(x)]);
  const flatLine = (xs, y, z) => xs.map((x) => [x, y, z]);

  // Ramp and its banks.
  quad4(out, 'concrete', [-131, rampAt(-131), rampNorth], [-131, rampAt(-131), rampSouth],
    [entry, floor, rampSouth], [entry, floor, rampNorth], colors.paving);
  const bankXs = pick([-158, -144, -130, -117, -104, -92, -85, -76, -66, -57, -44, entry], [-158, -130, -104, -76, -57, entry]);
  const rampEdge = (x) => (x < -130 ? -0.1 : rampAt(x) - 0.02);
  sheet(out, 'concrete', [line(bankXs, rampEdge, () => rampSouth), line(bankXs, lawnAt, bankAt)], colors.stone);
  const stripAt = (x) => (x < -57 ? Math.min(lawnAt(x), mix(0.05, lawnAt(-104), (x + 130) / 26)) : deckTop);
  const northXs = pick([-130, -117, -104, -92, -85, -76, -66, -57, -44, entry], [-130, -104, -76, -57, entry]);
  sheet(out, 'concrete', [line(northXs, stripAt, () => -9.3), line(northXs, rampEdge, () => rampNorth)], colors.stone);
  sheet(out, 'lawn', [line(northXs, stripAt, () => -11.4), line(northXs, stripAt, () => -9.3)], colors.lawn);
  skirt(out, 'concrete', line(northXs.filter((x) => x <= -117).reverse(), stripAt, () => -11.4), foundation, colors.stone);

  // South lawn with the path along its rim.
  const southXs = pick([-160, -147, -130, -117, -104, -92, -76, -66, -57, -44, -32.7, -16, 0, 19.4, 28, 38, 45, 53.3],
    [-160, -130, -104, -76, -57, -32.7, 0, 28, 53.3]);
  const south = line(southXs, rimSouthTop, rimSouth);
  const pathInner = south.map(([x, y, z]) => [x, y, z - 2.2]);
  const crown = line(southXs, (x) => mix(lawnAt(x), rimSouthTop(x), 0.35), (x) => rimSouth(x) - 13);
  const start = line(southXs, lawnAt, (x) => (x > -57.5 ? 57 : mix(27, 57, (x + 160) / 103)));
  const inner = southXs.filter((x) => x <= -57);
  sheet(out, 'lawn', [line(inner, lawnAt, bankAt), start.slice(0, inner.length)], colors.lawn);
  sheet(out, 'lawn', [start, crown, pathInner], colors.lawn);
  sheet(out, 'concrete', [pathInner, south], colors.path);
  rim(out, south, south.map(([x, y, z]) => [Math.min(x, 49.5), y - 0.6, z - 2]), 0.6, colors.recess);
  skirt(out, 'concrete', [[-160, 0.2, 25.6], [-160, 0.2, 57], pathInner[0], south[0]], foundation, colors.stone);
  // Its east end over the parking places, on white columns.
  const last = start.length - 1;
  const eastEdge = [south[last], pathInner[last], crown[last], start[last]];
  skirt(out, 'concrete', eastEdge, ([, y]) => y - 0.6, colors.rim);
  const [, endY, endZ] = south[last];
  quad4(out, 'concrete', [49.5, endY - 0.6, endZ - 2], [53.3, endY - 0.6, endZ], [53.3, deckTop - 0.6, 57],
    [49.5, deckTop - 0.6, 57], colors.rim);
  skirt(out, 'concrete', [[49.5, endY - 0.6, endZ - 2], [49.5, deckTop - 0.6, 57]], foundation, colors.storey);
  quad4(out, 'concrete', [49.5, deckTop - 0.6, 57], [53.3, deckTop - 0.6, 57], [53.3, deckTop, 57], [49.5, deckTop, 57], colors.rim);
  if (lod >= 2) {
    for (const z of [58.5, 64, 69.5, 75])
      abox(out, 'concrete', [52.3, foundation, z - 0.25], [52.8, 5.1, z + 0.25], rgb('e2e0d8'), { bottom: false });
    // Timber decks at the foot of the south side, level where the lawn falls away.
    for (const [x0, x1, z1] of [[-38, -27, 65], [8, 26, 61.5]])
      abox(out, 'concrete', [x0, 5.2, 56.5], [x1, deckTop + 0.05, z1], colors.timber, { bottom: false });
  }
  if (lod === 3)
    for (let x = 14; x < 44; x += 1.5) {
      const z = rimSouth(x) - 2;
      quad4(out, 'panel', [x, 0.3, z + 0.05], [x + 0.25, 0.3, z + 0.05], [x + 0.25, rimSouthTop(x) - 0.9, z + 0.05],
        [x, rimSouthTop(x) - 0.9, z + 0.05], colors.plant);
    }

  // North lawn; its rim runs on under the box as the wavy roof of the street-level side entrance.
  const farXs = pick([-145, -139, -130, -117], [-145, -117]);
  const nearXs = pick([-117, -104, -92, -85, -76, -66, -57], [-117, -76, -57]);
  const waveXs = pick([-57, -50, -44, -37, -30, -23, -16, -10, -4, 1, 6, 10, 14], [-57, -44, -30, -16, -4, 14]);
  const courtAt = along([[-145, -17.58], [-117, -17.2]]);
  const edgeLine = (xs) => line(xs, rimNorthTop, rimNorth);
  const inside = (points) => points.map(([x, y, z]) => [x, y, z + 2.2]);
  sheet(out, 'lawn', [inside(edgeLine(farXs)), line(farXs, lawnAt, courtAt)], colors.lawn);
  sheet(out, 'lawn', [inside(edgeLine(nearXs)), line(nearXs, lawnAt, () => -45), flatLine(nearXs, 0, -11.4).map(([x, , z]) => [x, lawnAt(x), z])], colors.lawn);
  sheet(out, 'lawn', [inside(edgeLine(waveXs)), flatLine(waveXs, deckTop, -52)], colors.lawn);
  const wholeXs = [...farXs, ...nearXs.slice(1), ...waveXs.slice(1)];
  const northEdge = edgeLine(wholeXs);
  sheet(out, 'concrete', [northEdge, inside(northEdge)], colors.path);
  // Under the raised lawn the wall stands 2 m back; from the box on, 10 to 16 m back.
  const lawnXs = [...farXs, ...nearXs.slice(1)];
  rim(out, edgeLine(lawnXs).reverse(), edgeLine(lawnXs).map(([x, y, z]) => [x, y - 0.6, z + 2]).reverse(), 0.6, colors.recess);
  const wave = edgeLine(waveXs).reverse();
  rim(out, wave, wave.map(([x]) => [x, deckTop - 0.6, -52]), 0.6, colors.storey);
  const [endX, endTop, endAt] = wave[0];
  skirt(out, 'concrete', [[endX, deckTop, -52], [endX, endTop, endAt + 2.2], [endX, endTop, endAt]], ([, y]) => y - 0.6, colors.rim);
  skirt(out, 'concrete', [[-57, deckTop - 0.6, -52], [-57, rimNorthTop(-57) - 0.6, rimNorth(-57) + 2]], foundation, rgb('b5b3ab'));
  skirt(out, 'concrete', [[-145, lawnAt(-145), courtAt(-145)], [-145, 0.1, -62.8], [-145, 0.1, -65]].reverse(), foundation, colors.stone);
  skirt(out, 'concrete', line(farXs, lawnAt, courtAt), foundation, colors.stone);
  skirt(out, 'concrete', [[-117, 1.7, -17.2], [-117, 1.7, -11.4]].reverse(), foundation, colors.stone);

  // Deck under the box, open to the south, west and north.
  const deck = (x0, x1, z0, z1) =>
    quad4(out, 'concrete', [x0, deckTop, z0], [x0, deckTop, z1], [x1, deckTop, z1], [x1, deckTop, z0], colors.stone);
  deck(-57, entry, -52, -11.4);
  deck(-57, entry, 9, 57);
  deck(entry, 48, -52, -32);
  deck(entry, 48, 32, 57);
  deck(43, 48, -32, 32);
  deck(48, 53.3, 56.9, 57);
  skirt(out, 'concrete', [[48, deckTop, 57], [48, deckTop, -52]], foundation, colors.storey);
  skirt(out, 'concrete', [[48, deckTop, -52], [14, deckTop, -52]], foundation, colors.storey);
  skirt(out, 'concrete', [[48, deckTop, 57], [49.5, deckTop, 57]].reverse(), foundation, colors.storey);

  if (lod >= 2) {
    // Doors and louvers of the street-level storey under the north side.
    const F = wallFace([48, -52], [-57, -52]);
    fbox(out, 'glass', F, 62, 76, 0, 3.2, 0, 0.06, colors.glass);
    fbox(out, 'panel', F, 82, 100, 1.6, 3.6, 0, 0.08, colors.recess);
    for (let i = 0; i <= 10; i++)
      fbox(out, 'panel', F, 62 + i * 1.4 - 0.05, 62 + i * 1.4 + 0.05, 0, 3.2, 0.06, 0.12, colors.panel);
  }
  if (lod >= 1) {
    // White parapet that climbs beside the ramp.
    const wallTop = along([[-117, 0.9], [-76, 6.1], [-70, 6.4]]);
    const xs = pick([-117, -104, -92, -85, -76, -70], [-117, -76, -70]);
    const [front, back] = [-11.2, -11.6].map((z) => line(xs, (x) => Math.max(wallTop(x), lawnAt(x) + 0.35), () => z));
    skirt(out, 'concrete', front, foundation, colors.rim);
    skirt(out, 'concrete', [...back].reverse(), foundation, colors.rim);
    sheet(out, 'concrete', [back, front], colors.rim);
    for (const [a, b] of [[back[0], front[0]], [front.at(-1), back.at(-1)]]) skirt(out, 'concrete', [a, b], foundation, colors.rim);
  }
  if (lod >= 2) sideEntrance(out);
}

/** The low red side entrance cut into the west end of the north lawn. */
function sideEntrance(out) {
  const plan = [[-139, -12.6], [-116.9, -11.6], [-116.9, -17.3], [-139, -17.6]];
  const tops = [3.3, 2.7, 2.7, 3.3];
  const corner = (i, y) => [plan[i % 4][0], y, plan[i % 4][1]];
  quad4(out, 'lawn', corner(0, 3.3), corner(1, 2.7), corner(2, 2.7), corner(3, 3.3), colors.lawn);
  quad4(out, 'concrete', corner(3, 2.8), corner(2, 2.2), corner(1, 2.2), corner(0, 2.8), colors.rim);
  for (let i = 0; i < 4; i++) {
    const [a, b] = [tops[i], tops[(i + 1) % 4]];
    quad4(out, 'concrete', corner(i, a - 0.5), corner(i + 1, b - 0.5), corner(i + 1, b), corner(i, a), colors.rim);
  }
  // Back, east and west walls, a hand's width thick; the south side is open.
  for (const [i, j] of [[2, 3], [1, 2], [3, 0]]) {
    const F = wallFace(plan[i], plan[j]);
    const [a, b] = [tops[i] - 0.5, tops[j] - 0.5];
    const n = F.length;
    quad4(out, 'concrete', F.P(0, foundation), F.P(n, foundation), F.P(n, b), F.P(0, a), colors.storey);
    quad4(out, 'trim', F.P(n - 0.2, foundation, -0.25), F.P(0.2, foundation, -0.25), F.P(0.2, a, -0.25), F.P(n - 0.2, b, -0.25),
      i === 3 ? colors.rim : colors.red);
  }
  // The guard's window looks out to the square.
  const booth = wallFace(plan[3], plan[0]);
  fbox(out, 'glass', booth, 0.8, 4, 1, 2.5, 0, 0.05, colors.glass);
  for (const [x, z, y] of [[-138.75, -12.85, 2.9], [-117.2, -11.9, 2.3]])
    abox(out, 'concrete', [x - 0.3, foundation, z - 0.3], [x + 0.3, y, z + 0.3], colors.rim, { bottom: false });
}

/** The ground storey under the box, set 26 m back from its west side. */
function entrance(out, lod) {
  const walls = [
    wallFace([entry, 33], [44, 33]),
    wallFace([44, 33], [44, -33]),
    wallFace([44, -33], [entry, -33]),
    wallFace([entry, -33], [entry, 33]),
  ];
  const top = shellBase + 0.2;
  walls.forEach((F, index) => {
    const front = index === 3;
    const u = (z) => (z + 33) / 66;
    const cuts = [];
    if (front) {
      for (const [a, b] of [[-17.2, -12.8], [-10.2, -4.6], [5.4, 11.1], [13.8, 20.1]])
        cuts.push({ u0: u(a), u1: u(b), v0: 0.16, v1: 0.985, w: -0.4, surface: 'glass' });
    }
    const low = floor - 1;
    const point = (a, v, w) => F.P(a * F.length, mix(low, top, v), w);
    carve(out, point, 'panel', cuts, { spans: [F.length, 7] });
    if (!front) return;
    // Red portal with its glass doors.
    const at = (z) => z + 33;
    fbox(out, 'trim', F, at(-4.6), at(5.4), floor - 0.1, shellBase + 0.1, 0, 0.35, colors.red);
    if (lod < 2) return;
    for (const z of [-3.6, -0.9, 1.8])
      fbox(out, 'glass', F, at(z), at(z + 2.5), floor - 0.02, floor + 2.7, 0.35, 0.4, colors.glass);
    for (const [a, b] of [[-17.2, -12.8], [-10.2, -4.6], [5.4, 11.1], [13.8, 20.1]]) {
      const n = Math.round((b - a) / 1.4);
      for (let i = 1; i < n; i++)
        quad4(out, 'panel', F.P(at(mix(a, b, i / n)) - 0.05, floor, -0.35), F.P(at(mix(a, b, i / n)) + 0.05, floor, -0.35),
          F.P(at(mix(a, b, i / n)) + 0.05, shellBase, -0.35), F.P(at(mix(a, b, i / n)) - 0.05, shellBase, -0.35), colors.panel);
    }
  });
}

function build(out, lod) {
  grounds(out, lod);
  entrance(out, lod);
  shell(out, lod);
}
const ground = ['lawn'];
export const skyline = outward((out) => build(out, 0), { ground });
export const district = outward((out) => build(out, 1), { ground });
export const street = outward((out) => build(out, 2), { ground });
export const closeup = outward((out) => build(out, 3), { ground });

const recipe = 'guangdong-museum-model.mjs';
const camera = [-176, 118, 206];
const lookAt = [-14, 18, 0];
const errors = { district: 0.5, street: 0.16, closeup: 0.05 };
export const model = {
  id: plan.model,
  key: plan.model,
  cell: plan.cell,
  recipe,
  title: plan.title,
  wikidataId: plan.wikidataId,
  category: 'civic',
  surfaces,
  build: closeup,
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'active-geographic-preview',
  orientationPolicy: 'mapped-footprint',
  groundContactBasis: frame.terrainContact.basis,
  brief:
    'A dark box cut with red-lined slots and windows, open to the sky at its roof edge, raised over planted decks; a wide ramp climbs between stone banks to the entrance under it.',
  camera,
  lookAt,
  sunDirection: [-50, 65, 38],
  portableGroundY: -0.15,
  mediumFiContext: { scale: 1, groundY: 0 },
  buildingCutout: {
    outline,
    minimumCoverage: 0.95,
    basis: 'Mapped outline of the exhibition building, which the raised box follows.',
  },
  embeddedCanonicalGraphs: [
    ...new Set(Object.values(surfaces).flatMap(({ graph }) => graph ?? [])),
  ],
  recipeDependencies: [
    'place-recipe-kit.mjs',
    'authored-structure-mesh.mjs',
    'outward-faces.mjs',
    'polygon-triangulation.mjs',
  ],
  sourceDocuments: [...plan.requiredSourceDocuments, 'reference-rights/open-review.md'],
  progressLedger: 'qualla-004.PROGRESS.md',
  qaCameras: [
    { name: 'box-roof-and-south-side', position: camera, lookAt },
    { name: 'west-front-from-the-square', position: [-172, 3, -1], lookAt: [-40, 21, -1] },
    { name: 'ramp-banks-and-entrance', position: [-104, 5.5, 3], lookAt: [-31, 7.5, 0] },
    { name: 'south-side-and-terrace', position: [-30, 34, 190], lookAt: [0, 20, 40] },
    { name: 'north-side-and-wavy-deck', position: [-118, 9, -118], lookAt: [-20, 15, -50] },
    { name: 'roof-well-from-above', position: [-70, 122, 82], lookAt: [0, 42, 0] },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: `guangdong-museum-${reviewLod}`,
    position: camera,
    lookAt,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: `content/worldgen/source/places/${plan.cell}/${plan.model}/models/${recipe}`,
    level: 'skyline',
    export: 'skyline',
    errorMeters: 1.4,
    surfaces,
    authoredLevels: Object.fromEntries(
      Object.entries(errors).map(([name, errorMeters]) => [
        name,
        { export: name, errorMeters, surfaces },
      ]),
    ),
  },
  limitations: plan.limitations,
  sourceLicense: 'Original mesh under repository license. © OpenStreetMap contributors.',
};
