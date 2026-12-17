/** Original Art Deco exterior study of Juan Arellano's Metropolitan Theater. */
import {
  beam,
  chamferedRectangle,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { prism } from '../../../../../../../../packages/worldgen/scripts/attraction-structure-kit.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.75 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.8 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.85 },
  tile: { slot: 'trim', graph: 'plaster_tadelakt', roughness: 0.66 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.28 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Opaque theater stained glass',
    roughness: 0.36,
  },
};
const cream = rgb('e7dfd0');
const pale = rgb('eee9dd');
const mosaic = rgb('c9cdcb');
const terracotta = rgb('b86550');
const darker = rgb('36383e');
const roof = rgb('9b958b');
const wingRoof = rgb('cfc7b6');
const colors = ['36697d', 'af8242', '55744e', '9c514e', '3f7882', '8f8555'].map(rgb);

// Exterior wall lines and the two courtyard openings, measured in the map frame.
const frontage = [
  [-50.9, 5.0], [-49.5, 10.2], [-46.7, 14.6], [-41.7, 17.35], [-19.9, 24.0],
  [-10.5, 28.35], [-4.1, 29.72], [7.45, 29.72], [14.55, 26.75], [20.55, 24.5],
  [24.3, 22.1], [41.76, 16.42], [44.5, 14.4], [47.51, 10.3], [49.3, 4.48],
  [35.0, 0.05], [33.75, 2.45], [25.46, 5.12], [24.01, 0.96], [19.83, 2.22],
  [21.03, 6.48], [17.15, 7.75], [13.05, -6.4], [-13.05, -6.4], [-17.27, 7.8],
  [-21.45, 6.48], [-20.12, 2.12], [-24.5, 0.67], [-25.97, 5.0], [-33.72, 2.58],
  [-34.95, 0.05],
];
const westWing = [
  [35.0, 0.05], [49.3, 4.48], [51.14, 2.81], [51.15, -3.41], [53.85, -4.46],
  [55.31, -7.02], [55.31, -21.78], [53.96, -24.56], [51.24, -25.63],
  [51.15, -32.47], [34.45, -32.64], [34.46, -25.86],
];
const eastWing = [
  [-34.95, 0.05], [-50.9, 5.0], [-50.98, -32.49], [-34.4, -32.65], [-34.39, -25.84],
];
const rear = [
  [-34.4, -32.65], [-17.5, -32.65], [-14.8, -31.6], [14.3, -31.6],
  [17.42, -32.65], [34.45, -32.64], [34.46, -25.86], [17.22, -25.73],
  [-17.22, -25.72], [-34.39, -25.84],
];
const auditorium = [
  [-13.05, -6.4], [13.05, -6.4], [13.05, -12.92], [17.24, -12.92],
  [17.22, -25.73], [-17.22, -25.72], [-17.22, -12.92], [-13.05, -12.92],
];

function range(out, slot, width, depth, z, y0, y1, chamfer, tint) {
  loft(out, slot, [y0, y1].map(y => chamferedRectangle(0, y, z, width, depth, chamfer)), tint);
}

function envelope(out) {
  for (const plan of [frontage, westWing, eastWing, rear, auditorium]) {
    prism(out, 'wall', plan, -0.9, 10.38, cream, { top: false });
    prism(out, 'roof', plan, 10.38, 10.64, wingRoof, { bottom: false });
  }
  // The lower transverse stage-house follows OSM building:part 414893019 (27.9 by 12.6 m).
  // Generic auditorium roof: the 26.1 m bay between the mapped courtyard holes, inset 0.1 m, from
  // the stage-house front to the chord through the mapped frontage shoulders (z 24.25).
  const ring = (y, width, depth, z) => chamferedRectangle(0, y, z, width, depth, 0.45);
  loft(out, 'wall', [ring(9.95, 25.9, 38.75, 4.875), ring(17.35, 25.9, 38.75, 4.875)], cream);
  loft(out, 'roof', [ring(17.32, 26.0, 38.83, 4.875), ring(20.45, 4.05, 37.45, 4.875)], roof);
  range(out, 'wall', 27.9, 12.6, -20.8, 9.8, 14.24, 0.65, cream);
  range(out, 'roof', 27.1, 11.95, -20.8, 14.20, 14.49, 0.55, wingRoof);
  range(out, 'roof', 14.6, 6.9, -20.8, 14.39, 15.08, 0.45, pale);
  // Folded mosaic pylons and central flat-backed window wall. The low pavilions still step back.
  const frontShoulders = [
    [-22.05, 22.7], [-20.2, 23.77], [-14.4, 26.57], [-10.4, 28.31],
    [-7.5, 29.12], [7.42, 29.12], [10.6, 28.35], [14.55, 26.73], [20.5, 24.46],
    [22.05, 23.42], [20.45, 20.65], [-19.9, 20.65],
  ];
  prism(out, 'wall', frontShoulders, 0.0, 19.35, mosaic, { bottom: false });
  range(out, 'wall', 23.4, 4.25, 25.28, 18.98, 24.3, 0.6, pale);
}

function facadePanel(out, slot, start, end, x0, x1, y0, y1, tint) {
  const dx = end[0] - start[0];
  const dz = end[1] - start[1];
  const length = Math.hypot(dx, dz);
  const normal = [-dz / length, 0, dx / length];
  const at = (x, y) => [
    x + 0.035 * normal[0],
    y,
    start[1] + (dz * (x - start[0])) / dx + 0.035 * normal[2],
  ];
  quad(out, slot, [at(x0, y0), at(x1, y0), at(x1, y1), at(x0, y1)], normal, tint);
}

function entrance(out, detail) {
  const front = 29.75;
  for (let i = 4; i < 11; i++) {
    const a = frontage[i];
    const b = frontage[i + 1];
    facadePanel(out, 'tile', a, b, a[0], b[0], -0.22, 1.12, terracotta);
  }
  box(out, 'wall', [-8.88, 5.05, front - 0.7], [8.88, 12.35, front + 0.12], pale);
  box(out, 'wall', [-8.0, 5.06, front + 0.11], [8.0, 11.53, front + 0.26], cream);
  box(out, 'glass', [-7.34, 5.25, front + 0.26], [7.34, 10.78, front + 0.35], colors[0]);
  // Three individual canopies project over the central doors and marble-patterned columns.
  box(out, 'concrete', [-8.3, -0.28, 28.74], [8.3, 0.12, 31.2], cream);
  box(out, 'concrete', [-8.17, 0.11, 28.74], [8.17, 0.34, 30.87], cream);
  box(out, 'concrete', [-8.07, 0.33, 28.74], [8.07, 0.55, 30.54], pale);
  for (const x of [-5.14, 0, 5.14]) {
    box(out, 'glass', [x - 1.98, 0.53, 29.39], [x + 1.98, 5.06, 29.88], darker);
    const canopy = (y, half, z) => [
      [x - half, y, 29.45], [x - half, y, z - 0.45], [x - half + 0.57, y, z],
      [x + half - 0.57, y, z], [x + half, y, z - 0.45], [x + half, y, 29.45],
    ];
    loft(out, 'wall', [canopy(4.92, 2.42, 31.04), canopy(5.35, 2.65, 31.54)], pale);
  }
  for (const x of [-7.68, -2.55, 2.55, 7.68])
    box(out, 'wall', [x - 0.38, 0.54, 30.18], [x + 0.38, 4.97, 30.90], mosaic);
  const fins = detail > 0 ? 13 : 7;
  for (let i = 0; i < fins; i++) {
    const x = -10.75 + (21.5 * i) / (fins - 1);
    const high = 26.5 - Math.abs(x) * 0.08;
    box(out, 'wall', [x - 0.31, 18.6, 27.3], [x + 0.31, high, 28.17], pale);
    if (detail > 0)
      box(out, 'tile', [x - 0.16, 21.42, 28.16], [x + 0.16, high - 0.56, 28.24], colors[i % 6]);
  }
  if (!detail) return;
  const columns = [0, 6, 8, 11][detail];
  const rows = detail + 1;
  for (let i = 0; i < columns; i++) {
    for (let j = 0; j < rows; j++) {
      const x = -7.28 + (14.56 * i) / columns;
      const y = 5.35 + (5.34 * j) / rows;
      const width = 14.56 / columns;
      const height = 5.34 / rows;
      const z = front + 0.36;
      quad(out, 'glass', [
        [x + 0.045, y + 0.036, z], [x + width - 0.045, y + 0.036, z],
        [x + width - 0.045, y + height - 0.036, z], [x + 0.045, y + height - 0.036, z],
      ], [0, 0, 1], colors[(i * 2 + j * 3 + Math.floor(i / 3)) % 6]);
    }
  }
  for (const sign of [-1, 1]) {
    const x = sign * 11.18;
    box(out, 'tile', [x - 0.52, 1.18, 28.28], [x + 0.52, 17.26, 28.65], colors[2]);
    const tx = sign * 19.55;
    beam(out, 'wall', [tx, 1.14, 24.91], [tx, 20.15, 24.91], 0.58, 0.38, pale);
    box(out, 'metal', [tx - 0.21, 19.92, 24.71], [tx + 0.21, 21.77, 25.08], darker);
    for (const f of [-0.53, 0, 0.53]) {
      const xx = sign * 15.02 + f;
      box(out, 'metal', [xx - 0.07, 0.58, 26.32], [xx + 0.07, 3.99, 26.56], darker);
    }
    const sx = sign * 15.02;
    box(out, 'wall', [sx - 1.6, 3.85, 25.52], [sx + 1.6, 4.26, 27.18], pale);
    box(out, 'tile', [sx - 1.7, 4.23, 25.86], [sx + 1.7, 4.53, 27.11], terracotta);
  }
}

function wingWindows(out, detail) {
  if (!detail) return;
  const levels = detail > 1 ? [2.35, 7.05] : [7.05];
  for (const [start, end] of [[frontage[3], frontage[4]], [frontage[10], frontage[11]]]) {
    for (let i = 1; i < 6; i++) {
      const x = start[0] + (i * (end[0] - start[0])) / 6;
      for (const y of levels)
        facadePanel(out, 'glass', start, end, x - 0.57, x + 0.57, y, y + 1.7, darker);
    }
  }
}

function buildTheater(out, detail) {
  envelope(out);
  entrance(out, detail);
  wingWindows(out, detail);
}

export const buildSkyline = (out) => buildTheater(out, 0);
export const buildDistrict = (out) => buildTheater(out, 1);
export const buildStreet = (out) => buildTheater(out, 2);
export const buildCloseup = (out) => buildTheater(out, 3);
