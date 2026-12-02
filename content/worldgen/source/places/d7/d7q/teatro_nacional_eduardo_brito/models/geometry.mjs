import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  prism,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  marble: { graph: 'stone_marble', slot: 'wall', roughness: 0.78, metallic: 0 },
  apron: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.93, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.88, metallic: 0 },
  trim: { graph: 'plaster_lime', slot: 'trim', roughness: 0.87, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'recessed modernist glazing',
    slot: 'window',
    roughness: 0.27,
    metallic: 0.2,
  },
};
const chalk = [0.8, 0.77, 0.69],
  pale = [0.86, 0.83, 0.75],
  ground = [0.58, 0.55, 0.46],
  stone = [0.65, 0.61, 0.53];
const dark = [0.16, 0.26, 0.28],
  grey = [0.42, 0.44, 0.43],
  metal = [0.56, 0.57, 0.54];

function section(out, slot, p, target, color) {
  const n = normalFor(...p.slice(0, 3));
  const r = n.reduce((s, v, i) => s + v * target[i], 0) > 0 ? p : p.toReversed();
  quad(out, slot, r, normalFor(...r.slice(0, 3)), color);
}

function arch(out, cx, detail) {
  const n = detail > 1 ? 12 : detail ? 8 : 4,
    radius = 4.56;
  const p = (step, z) => {
    const a = Math.PI * (1 - step / n);
    return [cx + radius * Math.cos(a), 10.35 + 2.52 * Math.sin(a), z];
  };
  const z = 34.9,
    back = 23.9,
    top = 15.87;
  for (let i = 0; i < n; i++) {
    const a = p(i, z),
      b = p(i + 1, z),
      c = p(i, back),
      d = p(i + 1, back);
    section(out, 'marble', [a, b, [b[0], top, z], [a[0], top, z]], [0, 0, 1], pale);
    section(out, 'trim', [c, d, b, a], [0, -1, 0], chalk);
  }
  box(out, 'trim', [cx - radius - 0.22, 13.68, 34.84], [cx + radius + 0.22, 13.87, 35.07], chalk);
}

function theatre(out, detail) {
  box(out, 'apron', [-52.2, 0, -36.5], [52.2, 0.54, 35.3], ground);
  prism(
    out,
    'marble',
    [
      [-45.8, -28],
      [46.7, -28],
      [48.6, -13],
      [48.6, 22],
      [-48.7, 22],
      [-48.7, -15],
    ],
    0.54,
    17.2,
    chalk,
  );
  prism(
    out,
    'marble',
    [
      [-34, -25],
      [34, -25],
      [42.1, -15],
      [42.1, 11],
      [-42.1, 11],
      [-42.1, -15],
    ],
    17.1,
    25.3,
    stone,
  );
  prism(
    out,
    'roof',
    [
      [-32.2, -24],
      [32.2, -24],
      [39.2, -14],
      [39.2, 9],
      [-39.2, 9],
      [-39.2, -14],
    ],
    25.3,
    28.72,
    grey,
  );
  box(out, 'roof', [-49, 15.86, 21.8], [49, 16.46, 35.08], pale);
  box(out, 'marble', [-49.2, 16.46, 21.8], [49.2, 17.22, 35.29], chalk);
  box(out, 'glass', [-47, 2.05, 22.04], [47, 10.9, 22.26], dark);
  for (let i = 0; i < 10; i++) {
    const x = -43.2 + i * 9.6;
    arch(out, x, detail);
    if (detail > 1)
      for (const offset of [-3.22, -1.61, 0, 1.61, 3.22])
        box(
          out,
          'trim',
          [x + offset - 0.054, 2.04, 22.25],
          [x + offset + 0.054, 10.97, 22.31],
          metal,
        );
  }
  for (let i = 0; i < 11; i++) {
    const x = -48 + i * 9.6;
    box(out, 'marble', [x - 0.4, 0.55, 30.54], [x + 0.4, 15.91, 34.92], chalk);
    if (detail) box(out, 'trim', [x - 0.51, 0.64, 30.43], [x + 0.51, 1.19, 35.02], pale);
  }
  for (let i = 0; i < 4; i++) {
    const x = 49.3 - i * 0.31,
      z = 39.6 - i * 1.2;
    box(out, 'apron', [-x, 0, 33.72], [x, 0.127 + i * 0.14, z], i % 2 ? chalk : stone);
  }
}

export const buildSkyline = (out) => theatre(out, 0);
export const buildDistrict = (out) => theatre(out, 1);
export const buildMaster = (out) => theatre(out, 2);
