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
const stone = [0.81, 0.8, 0.77],
  pale = [0.88, 0.87, 0.82],
  grey = [0.58, 0.55, 0.48],
  roof = [0.56, 0.57, 0.49],
  gold = [0.9, 0.71, 0.3],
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
  box(out, 'base', [-27.25, 0, -30.2], [27.25, 1.7, 30.2], grey);
  box(out, 'wall', [-27.15, 1.7, -30], [27.15, 17, 25.75], stone);
  box(out, 'trim', [-27.35, 17, -30.23], [27.35, 17.88, 29.88], pale);
  box(out, 'roof', [-27.38, 17.88, -30.28], [27.38, 18.19, 30], roof);
  box(out, 'trim', [-24, 15.82, 25.75], [24, 17, 29.75], pale);
  box(out, 'wall', [-15.6, 18.19, -15.6], [15.6, 23.18, 15.6], stone);
  box(out, 'trim', [-15.87, 23.18, -15.87], [15.87, 23.6, 15.87], pale);
  const n = detail ? 24 : 12;
  solid(
    out,
    'wall',
    [
      [23.6, 12.98],
      [27.3, 12.7],
      [28, 13],
    ],
    n,
    stone,
  );
  solid(
    out,
    'glass',
    [
      [28, 10.5],
      [37, 10.5],
    ],
    n,
    shadow,
  );
  solid(
    out,
    'trim',
    [
      [37, 12.9],
      [38.4, 13.1],
      [38.9, 12.7],
    ],
    n,
    pale,
  );
  solid(
    out,
    'roof',
    [
      [38.9, 12.4],
      [40.7, 12.25],
      [41.5, 8.1],
      [44, 7.4],
      [44.6, 4.6],
      [50, 4.2],
    ],
    n,
    [0.38, 0.39, 0.36],
  );
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      x = 12 * Math.sin(a),
      z = 12 * Math.cos(a);
    if (detail) {
      tube(out, 'trim', [x, 27.9, z], [x, 37.14, z], 0.58, pale, detail === 2 ? 9 : 5);
      if (detail === 2) {
        tube(out, 'trim', [x, 36.34, z], [x, 37.18, z], 0.82, stone, 8);
        tube(out, 'trim', [x, 38.7, z], [x, 41.15, z], 0.25, pale, 6);
      }
    } else box(out, 'trim', [x - 0.61, 28, z - 0.61], [x + 0.61, 37, z + 0.61], pale);
  }
  solid(
    out,
    'finial',
    [
      [50, 1.48],
      [51, 1.22],
      [72.78, 0.22],
      [73.25, 0.16],
    ],
    detail ? 14 : 8,
    gold,
  );
  solid(
    out,
    'finial',
    [
      [73.25, 0.32],
      [74, 0.94],
      [75, 0.12],
    ],
    detail ? 12 : 6,
    gold,
  );
  const cols = 12;
  for (let i = 0; i < cols; i++) {
    const x = -22.55 + 4.1 * i;
    if (detail) {
      tube(out, 'trim', [x, 1.69, 28.33], [x, 16.06, 28.33], 0.71, pale, detail === 2 ? 10 : 6);
      box(out, 'finial', [x - 0.84, 15.12, 27.49], [x + 0.84, 15.95, 29.17], gold);
      if (detail === 2) box(out, 'trim', [x - 0.82, 1.7, 27.51], [x + 0.82, 2.32, 29.15], pale);
    } else box(out, 'trim', [x - 0.69, 1.7, 27.64], [x + 0.69, 15.88, 29.02], pale);
  }
  const steps = detail === 2 ? 10 : 4;
  for (let i = 0; i < steps; i++) {
    const z = 30.2 + (i * 5.3) / steps;
    box(out, 'base', [-24, 0, z], [24, (1.7 * (steps - i)) / steps, z + 5.3 / steps], grey);
  }
  for (const x of [-12.3, 0, 12.3]) {
    glazed(out, x, 1.75, 25.81, 7.1, 10.5);
    if (detail) {
      for (let i = -3; i <= 3; i++)
        box(out, 'trim', [x + i - 0.045, 1.75, 25.84], [x + i + 0.045, 12.28, 25.95], grey);
      box(out, 'trim', [x - 3.6, 7, 25.85], [x + 3.6, 7.14, 25.98], grey);
    }
  }
  if (detail)
    for (const sign of [-1, 1]) {
      for (let z = -28; z < 24; z += 5.2) {
        const x = sign * 27.17;
        box(out, 'trim', [x - 0.22, 1.74, z - 0.25], [x + 0.22, 16.96, z + 0.25], pale);
      }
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
