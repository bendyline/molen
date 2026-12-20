import { box, prism } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  stone: { graph: 'stone_limestone', slot: 'wall', roughness: 0.84, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.76, metallic: 0 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.86, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.84, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'blue-green hotel windows',
    slot: 'window',
    roughness: 0.42,
    metallic: 0.04,
  },
};

const podium = [
  [31.726236, 20.618481],
  [21.175962, 20.574003],
  [19.933663, 17.593977],
  [12.081218, 17.771889],
  [11.840175, 7.497471],
  [-5.885768, 7.908892],
  [-5.811601, 11.456013],
  [-11.429761, 11.589447],
  [-11.30924, 16.915687],
  [-19.106059, 17.093599],
  [-21.0993, 21.07438],
  [-32.975312, 21.51916],
  [-33.781879, -0.063789],
  [-31.046966, -0.808796],
  [-31.009883, -4.244721],
  [-26.726731, -4.189124],
  [-26.671106, -9.61544],
  [-14.071965, -9.482006],
  [-14.034882, -13.17368],
  [-11.031113, -13.140321],
  [-10.938404, -23.492576],
  [14.296961, -23.270186],
  [14.232065, -15.464297],
  [17.19875, -15.442058],
  [17.161667, -10.705151],
  [25.347863, -10.660673],
  [28.972782, -10.638434],
  [28.944969, -5.745854],
  [31.837487, -5.734734],
];
const wall = [0.78, 0.72, 0.61],
  rim = [0.86, 0.81, 0.7],
  base = [0.6, 0.55, 0.46],
  roof = [0.63, 0.61, 0.55],
  pane = [0.26, 0.36, 0.41];
const masses = [
  { start: 7.2, end: 13.8, x: [-20, 21], z: [-16, 16.4], floors: 2 },
  { start: 13.8, end: 48.8, x: [-16.6, 16.9], z: [-15, 13.7], floors: 10 },
  { start: 48.8, end: 62.8, x: [-14, 14.3], z: [-13.8, 10.4], floors: 4 },
  { start: 62.8, end: 73.3, x: [-11.5, 12], z: [-12.1, 7.7], floors: 3 },
  { start: 73.3, end: 80.8, x: [-9.6, 10.4], z: [-10.5, 5.9], floors: 2 },
];

function glazedFloors(out, level, m) {
  if (level === 0) return;
  const [x0, x1] = m.x,
    [z0, z1] = m.z;
  const bays = level === 1 ? 3 : Math.round((x1 - x0) / 4.2);
  const baysSide = level === 1 ? 2 : Math.round((z1 - z0) / 4.5);
  const group = level === 1 ? 2 : 1;
  const fy = (m.end - m.start) / m.floors;
  for (let i = 0; i < m.floors; i += group) {
    const y = m.start + (i + 0.21) * fy;
    const h = Math.min(1.8, fy * 0.64);
    for (let j = 0; j < bays; j++) {
      const x = x0 + ((j + 0.5) * (x1 - x0)) / bays;
      box(out, 'glass', [x - 0.93, y, z1 - 0.04], [x + 0.93, y + h, z1 + 0.03], pane);
      box(out, 'glass', [x - 0.93, y, z0 - 0.03], [x + 0.93, y + h, z0 + 0.04], pane);
      if (level === 2) {
        for (const z of [z0 - 0.055, z1 + 0.017])
          box(out, 'trim', [x - 0.055, y, z], [x + 0.055, y + h, z + 0.035], rim);
      }
    }
    for (let j = 0; j < baysSide; j++) {
      const z = z0 + ((j + 0.5) * (z1 - z0)) / baysSide;
      box(out, 'glass', [x0 - 0.03, y, z - 0.78], [x0 + 0.04, y + h, z + 0.78], pane);
      box(out, 'glass', [x1 - 0.04, y, z - 0.78], [x1 + 0.03, y + h, z + 0.78], pane);
    }
  }
}

function hotel(out, level) {
  // Keep the modeled stone base continuous along the sloping frontage.
  prism(out, 'base', podium, -2.2, 1.2, base);
  prism(out, 'stone', podium, 1.2, 7.5, wall);
  prism(out, 'trim', podium, 7.5, 7.86, rim);
  for (const m of masses) {
    const [x0, x1] = m.x,
      [z0, z1] = m.z;
    box(out, 'stone', [x0, m.start, z0], [x1, m.end, z1], wall);
    box(out, 'trim', [x0 - 0.39, m.end - 0.53, z0 - 0.39], [x1 + 0.39, m.end, z1 + 0.39], rim);
    glazedFloors(out, level, m);
  }
  box(out, 'roof', [-8.9, 80.7, -9.9], [9.4, 82.47, 5.17], roof);
  if (level > 0) {
    for (const x of [-18, -14, -10, -6, -2, 2, 6, 10, 14, 18])
      box(out, 'glass', [x - 1.22, 2, 13.0], [x + 1.22, 4.65, 13.14], pane);
    box(out, 'trim', [-8.2, 5.15, 13.08], [8.2, 5.71, 17.2], rim);
    for (const x of [-7.4, 7.4])
      box(out, 'base', [x - 0.38, -2.2, 16.12], [x + 0.38, 5.2, 16.86], base);
  }
}
export const buildMaster = layered(function buildMaster(out) {
  hotel(out, 2);
});
export const buildDistrict = layered(function buildDistrict(out) {
  hotel(out, 1);
});
export const buildSkyline = layered(function buildSkyline(out) {
  hotel(out, 0);
});
