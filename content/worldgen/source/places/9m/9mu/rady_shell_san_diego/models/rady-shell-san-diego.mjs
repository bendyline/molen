import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.88 },
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.77 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.82 },
  membrane: { slot: 'roof', graph: 'membrane', roughness: 0.91 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24 },
  dark: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.94 },
};

const tier = (detail, coarse, middle, fine) =>
  detail === 0 ? coarse : detail === 1 ? middle : fine;
const box = (out, slot, x, z, w, d, bottom, top, paint) =>
  abox(out, slot, [x - w / 2, bottom, z - d / 2], [x + w / 2, top, z + d / 2], paint);
const quad = (out, slot, a, b, c, d, paint) => {
  tri(out, slot, a, b, c, paint);
  tri(out, slot, a, c, d, paint);
};
function shell(out, slot, profile, detail, paint, inner = 0) {
  const section = tier(detail, 8, 16, 24);
  const points = profile.map(([z, span, bottom, crown]) =>
    Array.from({ length: section + 1 }, (_, i) => {
      const angle = (Math.PI * i) / section;
      return [span * Math.cos(angle), bottom + (crown - bottom) * Math.sin(angle), z];
    }),
  );
  for (let j = 0; j < points.length - 1; j++)
    for (let i = 0; i < section; i++) {
      const a = points[j][i],
        b = points[j][i + 1],
        c = points[j + 1][i + 1],
        d = points[j + 1][i];
      quad(out, slot, a, d, c, b, paint);
      if (inner) {
        const sink = ([x, y, z]) => [x * 0.986, y - inner, z];
        quad(out, slot, sink(a), sink(b), sink(c), sink(d), paint);
      }
    }
  return points;
}

function exportLevels(make) {
  return {
    buildSkyline: (out) => make(out, 0),
    buildDistrict: (out) => make(out, 1),
    buildMaster: (out) => make(out, 2),
  };
}

const sail = rgb('f4f2e9'),
  rim = rgb('f5f2e9'),
  concrete = rgb('b8b9ad'),
  black = rgb('3f4a50'),
  glass = rgb('647577');
function make(out, detail) {
  const coat = tier(detail, 0, 1, 2);
  box(out, 'base', 0, -1.5, 34, 27.5, 0, 0.4, concrete);
  box(out, 'base', 0, 2.65, 29.4, 20, 0.4, 1.14, rgb('b9b4a7'));
  box(out, 'dark', 0, -8.5, 24, 7.7, 1.14, 6.4, black);
  box(out, 'wall', 0, -12.5, 28, 6.1, 0.4, 7.05, concrete);
  for (const side of [-1, 1]) {
    box(out, 'wall', side * 12.6, -2.45, 2.7, 15, 1.14, 5.2, concrete);
    box(out, 'glass', side * 12.6, 4.96, 2.3, 0.18, 1.48, 4.95, glass);
  }
  const profiles = [
    [13, 14.0208, 1.14, 17.3736],
    [9.8, 13.28, 1.15, 16.64],
    [6.15, 12.45, 1.24, 15.75],
    [2.6, 11.5, 1.33, 14.82],
    [-1.05, 10.55, 1.4, 13.74],
    [-5.2, 9.85, 1.44, 12.82],
    [-8.65, 9.2, 1.44, 11.6],
  ];
  const rings = shell(out, 'membrane', profiles, detail, sail, coat ? 0.26 : 0);
  if (coat) {
    for (const row of rings.slice(0, 6))
      for (let i = 1; i < row.length; i++)
        beam(
          out,
          'trim',
          row[i - 1].map((v, j) => (j === 1 ? v - 0.18 : v)),
          row[i].map((v, j) => (j === 1 ? v - 0.18 : v)),
          0.28,
          0.32,
          rim,
        );
    for (const row of rings.slice(0, 2))
      for (let j = 1; j < row.length; j++) {
        const lower = ([x, y, z]) => [x * 0.997, y - 0.38, z + 0.03];
        beam(out, 'trim', lower(row[j - 1]), lower(row[j]), 0.65, 0.58, rim);
      }
    for (let i = 0; i < 9; i++) {
      const x = (i - 4) * 2.25;
      box(out, 'dark', x, -7.8, 1.84, 0.26, 2.5, 7.9, rgb(i % 2 ? '5b6261' : '4c5556'));
    }
  }
  // Preserve the measured peak independently of the rib cross-section above.
}
export const { buildSkyline, buildDistrict, buildMaster } = exportLevels(make);
