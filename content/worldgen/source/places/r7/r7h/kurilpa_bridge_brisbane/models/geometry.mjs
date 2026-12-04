import {
  beam,
  beamPath,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  deck: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  support: { graph: 'concrete_panel', slot: 'foundation', roughness: 0.88, metallic: 0 },
  cable: { graph: 'metal_painted', slot: 'trim', roughness: 0.68, metallic: 0.32 },
  steel: { graph: 'metal_painted', slot: 'wall', roughness: 0.65, metallic: 0.28 },
  shade: { graph: 'metal_painted', slot: 'roof', roughness: 0.81, metallic: 0.21 },
};
const deck = [0.68, 0.65, 0.57];
const pier = [0.72, 0.7, 0.64];
const mast = [0.91, 0.9, 0.84];
const cable = [0.57, 0.59, 0.56];
const shade = [0.71, 0.72, 0.69];
const route = [
  [-128.48, 8.66],
  [-132.2, 3.02],
  [-135.3, -0.77],
  [-138.51, -4.2],
  [-142.14, -7.33],
  [-145.87, -10.15],
  [-149.9, -12.82],
  [-154.17, -15.11],
  [-157.86, -16.72],
  [-159.87, -17.4],
  [-162.2, -17.75],
  [-164.55, -17.65],
  [-166.84, -17.09],
  [-168.97, -16.09],
  [-170.87, -14.69],
  [-172.45, -12.96],
  [-173.67, -10.93],
  [-174.47, -8.72],
  [-174.83, -6.39],
  [-174.71, -4.04],
  [-174.15, -1.75],
  [-173.15, 0.37],
  [-171.74, 2.28],
  [-167.84, 5.8],
  [-163.17, 9],
  [-159.28, 10.99],
  [-154.39, 12.99],
  [-150.44, 14.44],
  [-145.41, 16.04],
  [-140.74, 17.21],
  [-135.7, 17.75],
  [97.32, 17.75],
  [98.08, 17.75],
  [122.65, 10.29],
  [124.9, 9.61],
  [159.96, -5.39],
  [164.36, -7.52],
  [166.83, -9.06],
  [170.75, -11.68],
  [174.83, -14.23],
];

function plankPath(detail) {
  const path = route.map(([x, z], i) => {
    const y = i < 31 ? 0.55 + (i / 30) * 10.81 : i === 31 ? 11.78 : 11.78 - 0.27 * (i - 31);
    return [x, y, z];
  });
  path.splice(
    31,
    0,
    [-112.6, 11.51, 17.75],
    [-81.5, 11.9, 17.75],
    [-17.5, 12.37, 17.75],
    [46.5, 12.04, 17.75],
    [84, 11.88, 17.75],
  );
  if (detail) return path;
  return path.filter((_, i) => i === path.length - 1 || i >= 30 || i % 4 === 0);
}

function offset(points, side, y) {
  return points.map(([x, py, z], i) => {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(i + 1, points.length - 1)];
    const dx = b[0] - a[0],
      dz = b[2] - a[2],
      norm = Math.hypot(dx, dz);
    return [x - (side * 3.25 * dz) / norm, py + y, z + (side * 3.25 * dx) / norm];
  });
}

function pylon(out, x, z, bottom, height, width, detail) {
  const tower = (y, w, d) => [
    [x - w, y, z + d],
    [x + w, y, z + d],
    [x + w, y, z - d],
    [x - w, y, z - d],
  ];
  loft(
    out,
    'support',
    [
      tower(bottom, width, 1.06),
      tower(height - 2.1, width * 0.64, 0.78),
      tower(height, width * 0.69, 1.24),
    ],
    pier,
  );
  if (detail) {
    box(
      out,
      'support',
      [x - width * 1.13, bottom, z - 1.38],
      [x + width * 1.13, bottom + 0.45, z + 1.38],
      deck,
    );
  }
}

function structure(out, detail) {
  const points = plankPath(detail);
  beamPath(out, 'deck', points, 6.84, 1.08, deck);
  for (const side of [-1, 1]) {
    const rail = offset(points, side, 1.67);
    beamPath(out, 'steel', rail, 0.12, 0.11, mast);
    if (detail) {
      const floor = offset(points, side, 0.56);
      const segments = detail === 2 ? 2.6 : 8.5;
      for (let i = 1; i < rail.length; i++) {
        const length = Math.hypot(...rail[i].map((v, j) => v - rail[i - 1][j]));
        const count = Math.max(1, Math.ceil(length / segments));
        for (let j = 0; j < count; j++) {
          const interpolate = (p) => p[i - 1].map((v, axis) => v + ((p[i][axis] - v) * j) / count);
          beam(out, 'steel', interpolate(floor), interpolate(rail), 0.065, 0.068, mast);
        }
      }
      if (detail === 2) beamPath(out, 'cable', offset(points, side, 0.98), 0.041, 0.046, cable);
    }
  }
  pylon(out, -165.5, -9.5, 0, 5.6, 0.84, detail);
  pylon(out, -134.9, 17.67, 0, 11.01, 1.85, detail);
  pylon(out, -81.5, 17.75, 0, 11.43, 1.86, detail);
  pylon(out, 46.5, 17.75, 0, 11.55, 1.86, detail);
  pylon(out, 96.0, 17.75, 0, 11.31, 1.42, detail);
  pylon(out, 135.6, 5.0, 1, 10.11, 1.2, detail);

  const layout = [
    [-107, 12.18, -1, 16.0],
    [-91, 12.32, 1, 19.1],
    [-74, 12.43, -1, 22.0],
    [-58, 12.57, 1, 25.7],
    [-42, 12.69, -1, 21.1],
    [-30, 12.76, 1, 24.7],
    [-16, 12.91, -1, 27.7],
    [1, 12.86, 1, 23.4],
    [16, 12.82, -1, 27.4],
    [29, 12.73, 1, 22.3],
    [45, 12.59, -1, 25.0],
    [61, 12.51, 1, 22.4],
    [77, 12.46, -1, 17.7],
    [92, 12.36, 1, 15.3],
  ];
  for (let i = 0; i < layout.length; i++) {
    const [x, y, side, size] = layout[i];
    if (detail === 0 && i % 2 === 1) continue;
    const foot = [x, y - 0.32, 17.75 + side * 2.87];
    const head = [x + (i % 3 === 0 ? -4.2 : 5.9), y + size, 17.75 + side * (5.4 + (i % 3) * 1.11)];
    beam(out, 'steel', foot, head, 0.34, 0.38, mast);
    for (const target of detail ? [-16.3, 18.2] : [16.9]) {
      const ax = Math.max(-125, Math.min(98, x + target));
      beam(
        out,
        'cable',
        head,
        [ax, y - 0.2, 17.75 - side * 2.9],
        detail === 2 ? 0.075 : 0.12,
        0.084,
        cable,
      );
    }
    if (detail > 0 && i < layout.length - 1) {
      const [xx, yy, ss, length] = layout[i + 1];
      const mid = [xx + 2.7, yy + length * 0.63, 17.75 + ss * 5.9];
      beam(out, 'steel', [head[0], head[1] - size * 0.33, head[2]], mid, 0.25, 0.26, mast);
      if (detail === 2)
        beam(out, 'cable', mid, [xx + 9.7, yy, 17.75 + ss * 2.9], 0.062, 0.066, cable);
    }
  }

  const frames = detail === 0 ? 3 : 8;
  for (let i = 0; i < frames; i++) {
    const x = -66 + (i / frames) * 125;
    const end = -66 + ((i + 1) / frames) * 125;
    const y = 15.8 + Math.sin((i / frames) * Math.PI) * 0.31;
    const p = [
      [x, y, 15.88],
      [end, y, 15.88],
      [end, y + 0.26, 20.2],
      [x, y + 0.26, 20.2],
    ].reverse();
    quad(out, 'shade', p, normalFor(...p.slice(0, 3)), shade);
    const back = [...p].reverse().map(([px, py, pz]) => [px, py - 0.09, pz]);
    quad(out, 'shade', back, normalFor(...back.slice(0, 3)), shade);
    if (detail) beam(out, 'steel', [x, 12.6, 20.87], [x, y + 0.25, 20.16], 0.14, 0.19, mast);
  }
}

export const buildSkyline = (out) => structure(out, 0);
export const buildDistrict = (out) => structure(out, 1);
export const buildMaster = (out) => structure(out, 2);
