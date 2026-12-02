import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  cladding: { graph: 'tile_ceramic', slot: 'wall', metallic: 0, roughness: 0.79 },
  foundation: { graph: 'stone_limestone', slot: 'foundation', metallic: 0, roughness: 0.93 },
  steel: { graph: 'metal_stainless', slot: 'trim', metallic: 0.39, roughness: 0.55 },
  painted: { graph: 'metal_painted', slot: 'roof', metallic: 0.19, roughness: 0.63 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'blue-gray observation glazing',
    slot: 'window',
    metallic: 0.13,
    roughness: 0.32,
  },
};

const limestone = [0.67, 0.62, 0.54];
const shell = [0.81, 0.79, 0.72];
const pod = [0.68, 0.65, 0.56];
const steel = [0.61, 0.63, 0.61];
const darkGlass = [0.21, 0.29, 0.29];
const vent = [0.36, 0.39, 0.38];
const mast = [0.76, 0.77, 0.74];
const orange = [0.66, 0.37, 0.31];

const layer = (y, r, slot, color) => [y, r, r, slot, color];

function towerShaft(out, sides, detail) {
  profile(
    out,
    [
      layer(0, 13.75, 'foundation', limestone),
      layer(1.12, 13.75, 'foundation', limestone),
      layer(2.2, 11.86, 'foundation', limestone),
      layer(126, 8.37, 'cladding', shell),
      layer(153, 7.92, 'cladding', shell),
      layer(185, 7.05, 'cladding', shell),
      layer(218, 6.08, 'cladding', shell),
      layer(239, 5.65, 'cladding', shell),
      layer(245, 4.73, 'steel', steel),
    ],
    sides,
  );

  if (!detail) return;
  const radius = (y) => 11.86 + ((8.37 - 11.86) * (y - 2.2)) / (126 - 2.2);
  const tint = [
    [0.69, 0.64, 0.56],
    [0.76, 0.73, 0.62],
    [0.73, 0.69, 0.61],
  ];
  for (let band = 0; band < (detail > 1 ? 11 : 8); band++) {
    const y = 12 + band * (detail > 1 ? 9.5 : 13);
    const step = (2 * Math.PI) / sides;
    for (let edge = band % 2; edge < sides; edge += 2) {
      const a = edge * step;
      const p = (h, theta) => [
        (radius(h) + 0.028) * Math.cos(theta),
        h,
        (radius(h) + 0.028) * Math.sin(theta),
      ];
      const points = [
        p(y, a + step * 0.12),
        p(y + 3.75, a + step * 0.5),
        p(y, a + step * 0.88),
        p(y - 3.75, a + step * 0.5),
      ];
      const n = normalFor(...points.slice(0, 3));
      quad(out, 'cladding', points, n, tint[(edge + band) % tint.length]);
    }
  }
}

function crown(out, sides) {
  profile(
    out,
    [
      layer(143.6, 8.5, 'painted', vent),
      layer(148.2, 15.6, 'painted', pod),
      layer(151.0, 19.5, 'steel', steel),
      layer(154.2, 20.6, 'painted', pod),
      layer(159.3, 20.6, 'glass', darkGlass),
      layer(160.7, 21.0, 'steel', steel),
      layer(165.3, 21.0, 'glass', darkGlass),
      layer(168.1, 20.8, 'steel', steel),
      layer(172.1, 18.4, 'painted', pod),
      layer(177.7, 11.5, 'painted', pod),
      layer(178.2, 7.4, 'painted', pod),
    ],
    sides,
  );
  profile(
    out,
    [
      layer(208.6, 6.51, 'painted', vent),
      layer(215.1, 11.0, 'painted', pod),
      layer(218.0, 13.6, 'steel', steel),
      layer(222.0, 14.6, 'painted', pod),
      layer(226.9, 14.6, 'glass', darkGlass),
      layer(229.4, 14.9, 'steel', steel),
      layer(234.6, 13.1, 'painted', pod),
      layer(241.4, 7.0, 'painted', pod),
      layer(242.1, 5.6, 'painted', pod),
    ],
    sides,
  );
}

function mastAndDetails(out, sides, detail) {
  profile(
    out,
    [
      layer(242, 4.73, 'steel', steel),
      layer(251.3, 3.2, 'steel', steel),
      layer(279.0, 2.2, 'painted', mast),
      layer(299.0, 1.6, 'steel', steel),
      layer(310.0, 1.31, 'painted', orange),
      layer(326.8, 1.16, 'painted', mast),
      layer(343.2, 0.85, 'painted', orange),
      layer(358.0, 0.68, 'painted', mast),
      layer(368.9, 0.44, 'painted', orange),
      layer(372, 0.3, 'steel', steel),
    ],
    sides / 2,
  );

  const count = detail > 1 ? 16 : detail ? 12 : 6;
  for (let i = 0; i < count; i++) {
    const a = (2 * Math.PI * i) / count;
    const point = (radius, y) => [radius * Math.cos(a), y, radius * Math.sin(a)];
    tube(out, 'steel', point(8.48, 132.5), point(18.04, 149.7), detail ? 0.66 : 0.79, steel, 4);
    tube(out, 'steel', point(6.43, 202.8), point(12.86, 218.5), 0.47, steel, 4);
    if (detail) {
      tube(out, 'steel', point(20.65, 154.4), point(20.65, 167.2), 0.13, steel, 4);
      tube(out, 'steel', point(14.66, 222.0), point(14.66, 228.64), 0.11, steel, 4);
    }
  }
}

function build(out, detail) {
  const sides = [12, 24, 36][detail];
  towerShaft(out, sides, detail);
  crown(out, sides);
  mastAndDetails(out, sides, detail);
  box(out, 'foundation', [-4.2, 0, 11.6], [4.2, 6.75, 14.52], limestone);
  box(out, 'glass', [-2.65, 0.73, 14.5], [2.65, 5.3, 14.58], darkGlass);
  if (detail) box(out, 'steel', [-5.14, 6.42, 11.62], [5.14, 6.76, 16.03], steel);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
