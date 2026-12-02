import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'stone_limestone', slot: 'wall', roughness: 0.85, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.78, metallic: 0 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.91, metallic: 0 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.73, metallic: 0.11 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'recessed pavilion glazing',
    slot: 'window',
    roughness: 0.48,
    metallic: 0.05,
  },
  finial: {
    localRef: 'palette:#ffffff',
    name: 'weathered gilded spire',
    slot: 'trim',
    roughness: 0.56,
    metallic: 0.37,
  },
};
const stone = [0.78, 0.73, 0.62],
  pale = [0.88, 0.84, 0.73],
  grey = [0.58, 0.55, 0.48],
  roof = [0.56, 0.57, 0.49],
  gold = [0.68, 0.53, 0.32],
  shadow = [0.28, 0.32, 0.31];
function circle(y, r, count) {
  return Array.from({ length: count }, (_, i) => {
    const a = (i * Math.PI * 2) / count;
    return [r * Math.sin(a), y, r * Math.cos(a)];
  });
}
function solid(out, slot, rows, count, color) {
  loft(
    out,
    slot,
    rows.map(([y, r]) => circle(y, r, count)),
    color,
  );
}
function glazed(out, x, y, z, width, h) {
  const p = [
    [x - width / 2, y, z],
    [x + width / 2, y, z],
    [x + width / 2, y + h, z],
    [x - width / 2, y + h, z],
  ];
  quad(out, 'glass', p, normalFor(...p.slice(0, 3)), shadow);
}
function pavilion(out, detail) {
  box(out, 'base', [-31.82, 0, -24.44], [31.82, 1.7, 25.31], grey);
  box(out, 'wall', [-26.93, 1.67, -20.5], [26.93, 20.84, 20.5], stone);
  box(out, 'trim', [-27.38, 19.87, -20.83], [27.38, 21.25, 20.89], pale);
  box(out, 'wall', [-19.3, 20.82, -16.56], [19.3, 25.41, 16.56], stone);
  box(out, 'trim', [-19.62, 24.8, -16.85], [19.62, 25.64, 16.85], pale);
  box(out, 'wall', [-10.31, 25.41, -10.31], [10.31, 37.96, 10.31], stone);
  box(out, 'trim', [-10.76, 36.58, -10.76], [10.76, 38.19, 10.76], pale);
  box(out, 'trim', [-27.06, 17.24, 18.93], [27.06, 20.91, 24.18], pale);
  box(out, 'trim', [-27.53, 20.63, 18.74], [27.53, 21.23, 24.47], pale);
  const cols = detail === 0 ? 8 : 12;
  for (let i = 0; i < cols; i++) {
    const x = -24.12 + (48.24 * i) / (cols - 1);
    if (detail)
      tube(out, 'trim', [x, 1.72, 23.05], [x, 17.62, 23.05], 0.48, pale, detail === 2 ? 8 : 5);
    else box(out, 'trim', [x - 0.46, 1.7, 22.59], [x + 0.46, 17.72, 23.51], pale);
    if (detail === 2) {
      box(out, 'trim', [x - 0.65, 16.72, 22.39], [x + 0.65, 17.54, 23.71], pale);
      box(out, 'trim', [x - 0.61, 1.69, 22.43], [x + 0.61, 2.31, 23.68], pale);
    }
  }
  solid(
    out,
    'wall',
    [
      [37.88, 9.0],
      [39.28, 8.98],
      [43.62, 6.55],
    ],
    detail ? 16 : 8,
    stone,
  );
  solid(
    out,
    'roof',
    [
      [43.33, 6.63],
      [44.75, 5.82],
      [47.16, 3.92],
      [49.94, 2.8],
    ],
    detail ? 16 : 8,
    roof,
  );
  solid(
    out,
    'finial',
    [
      [49.83, 2.82],
      [51.18, 2.49],
      [55.4, 1.63],
      [61.3, 1.08],
      [68.97, 0.62],
      [73.92, 0.24],
      [75, 0.1],
    ],
    detail ? 14 : 8,
    gold,
  );
  const steps = detail === 2 ? 10 : 4;
  for (let i = 0; i < steps; i++) {
    const z = 25.28 + (i * 6.4) / steps;
    box(out, 'base', [-28.8, 0, z], [28.8, (1.7 * (steps - i)) / steps, z + 6.4 / steps], grey);
  }
  if (detail) {
    for (const x of [-21.3, -15.9, -10.6, -5.3, 0, 5.3, 10.6, 15.9, 21.3]) {
      glazed(out, x, 1.75, 20.56, 2.7, 8.7);
      glazed(out, x, 12.2, 20.56, 2.4, 3.7);
    }
    for (const x of [-6.7, -2.25, 2.25, 6.7]) glazed(out, x, 28.12, 10.37, 1.42, 6.36);
  }
}
export function buildMaster(out) {
  pavilion(out, 2);
}
export function buildDistrict(out) {
  pavilion(out, 1);
}
export function buildSkyline(out) {
  pavilion(out, 0);
}
