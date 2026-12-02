import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  prism,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'stone_limestone', slot: 'wall', roughness: 0.83, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.76, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.89, metallic: 0 },
  foundation: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.87, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'dark foyer glazing',
    slot: 'window',
    roughness: 0.44,
    metallic: 0.03,
  },
};
const pale = [0.76, 0.67, 0.53],
  light = [0.83, 0.74, 0.6],
  shade = [0.62, 0.54, 0.42],
  dark = [0.235, 0.28, 0.27],
  roof = [0.67, 0.62, 0.53];
const palette = 'palette:#ffffff';

function archInset(out, x, base, w, h, z, segs, tint) {
  const radius = w / 2;
  const spring = base + h - radius;
  quad(
    out,
    'glass',
    [
      [x - radius, base, z],
      [x + radius, base, z],
      [x + radius, spring, z],
      [x - radius, spring, z],
    ],
    [0, 0, 1],
    tint,
  );
  for (let i = 0; i < segs; i++) {
    const a = (Math.PI * i) / segs,
      b = (Math.PI * (i + 1)) / segs;
    const points = [
      [x, spring, z],
      [x + Math.cos(a) * radius, spring + Math.sin(a) * radius, z],
      [x + Math.cos(b) * radius, spring + Math.sin(b) * radius, z],
    ];
    out.addTriangle(
      'glass',
      palette,
      points,
      normalFor(...points),
      [
        [0.5, 0],
        [1, 1],
        [0, 1],
      ],
      tint,
    );
  }
}
function frontBays(out, detail) {
  for (const x of [-21, -14, -7, 0, 7, 14, 21]) {
    archInset(out, x, 3.6, 3.3, 7.15, 25.7, detail === 2 ? 10 : 5, dark);
    if (detail === 2) {
      box(out, 'trim', [x - 2.02, 3.35, 25.54], [x + 2.02, 3.61, 26.16], light);
      box(out, 'trim', [x - 0.075, 3.62, 25.71], [x + 0.075, 8.96, 25.82], light);
      box(out, 'trim', [x - 1.62, 7.41, 25.71], [x + 1.62, 7.55, 25.82], light);
    }
  }
  for (const x of [-25, -16.7, -8.4, 8.4, 16.7, 25])
    archInset(out, x, 15.2, 2.2, 4.2, 22.07, detail === 2 ? 7 : 4, dark);
  for (const x of [-27, -9, 9, 27]) {
    box(out, 'trim', [x - 2.4, 11.82, 25.65], [x + 2.4, 12.53, 27.32], light);
    if (detail === 2) box(out, 'trim', [x - 2.35, 12.52, 27.13], [x + 2.35, 13.22, 27.34], light);
  }
}
function opera(out, level) {
  prism(
    out,
    'foundation',
    [
      [-43, -24],
      [35, -26],
      [44, -18],
      [44, 13],
      [32, 27],
      [-39, 27],
      [-45, 19],
    ],
    0,
    1.05,
    shade,
  );
  box(out, 'wall', [-39, 1.05, -22], [36, 12.0, 25.62], pale);
  box(out, 'wall', [-35, 11.7, -23], [32, 22.86, 22], pale);
  box(out, 'wall', [-26, 22.4, -21], [24, 29.65, 8], pale);
  box(out, 'roof', [-26.6, 29.64, -21.6], [24.6, 30.37, 8.6], roof);
  box(out, 'wall', [20, 1, -28], [42, 19.3, -6], shade);
  box(out, 'trim', [19.8, 18.67, -28.2], [42.5, 19.4, -5.7], light);
  box(out, 'wall', [-42, 1, -26], [-23, 16.1, -11.8], shade);
  box(out, 'trim', [-42.5, 15.6, -26.5], [-22.5, 16.2, -11.3], light);
  box(out, 'trim', [-35.45, 22.25, -23.6], [32.5, 22.98, 22.45], light);
  box(out, 'trim', [-39.2, 11.46, 25.6], [36.2, 12.13, 26.1], light);
  if (level > 0) {
    frontBays(out, level);
    for (const x of [-29.1, -12.1, 12.1, 29.1])
      box(out, 'trim', [x - 0.52, 1.1, 25.62], [x + 0.52, 12.22, 26.71], light);
    for (let i = 0; i < 5; i++)
      box(
        out,
        'foundation',
        [-13, 0, 25.88 + i * 0.63],
        [13, 1.05 - i * 0.2, 26.52 + i * 0.63],
        shade,
      );
    const floors = level === 2 ? [4.5, 9.8, 14.4, 19.1] : [6.2, 16.2];
    for (const y of floors)
      for (const z of [-17, -10, -3, 4, 11, 18]) {
        box(out, 'glass', [-35.03, y, z - 1.35], [-34.93, y + 1.69, z + 1.35], dark);
        box(out, 'glass', [31.95, y, z - 1.35], [32.05, y + 1.69, z + 1.35], dark);
      }
    for (const z of [-21, -15, -9, -3, 3, 9, 15, 21])
      box(out, 'trim', [-39.75, 1.1, z - 0.27], [-39.0, 11.35, z + 0.27], light);
  }
}
export function buildMaster(out) {
  opera(out, 2);
}
export function buildDistrict(out) {
  opera(out, 1);
}
export function buildSkyline(out) {
  opera(out, 0);
}
