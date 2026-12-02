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
function exportLevels(make) {
  return {
    buildSkyline: (out) => make(out, 0),
    buildDistrict: (out) => make(out, 1),
    buildMaster: (out) => make(out, 2),
  };
}

const concrete = rgb('c8cabd'),
  shadow = rgb('a8aea3'),
  blue = rgb('678387'),
  silver = rgb('bcc8c5'),
  bright = rgb('d5d8cd');
function make(out, detail) {
  box(out, 'base', -1.5, -2, 70, 65, 0, 1.14, concrete);
  box(out, 'wall', -10, -4, 50, 61, 1.14, 28, concrete);
  box(out, 'glass', 13, -1.5, 32, 51, 1.14, 43.6, blue);
  box(out, 'wall', -11, 2, 46, 53, 27.6, 53.7, concrete);
  box(out, 'wall', 10, -15.6, 35, 28, 42.8, 55, shadow);
  box(out, 'base', -5, 4, 59, 60, 53.7, 55, bright);
  box(out, 'glass', -6, 8.5, 34, 31, 54.5, 57.3, blue);
  box(out, 'base', 16, 25.5, 34, 16, 1.1, 2.2, shadow);
  for (const side of [-1, 1]) {
    const z = side > 0 ? 28.54 : -30.55,
      rows = tier(detail, 3, 6, 8),
      bays = tier(detail, 4, 8, 14);
    for (let j = 0; j < rows; j++) {
      const y = 3 + (j * 47) / rows;
      box(out, 'trim', -3, z, 61, 1.75, y, y + 0.31, concrete);
      for (let i = 0; i < bays; i++) {
        const x = -30 + ((i + 0.5) * 52) / bays;
        box(
          out,
          'glass',
          x,
          z - side * 0.14,
          (52 / bays) * 0.74,
          0.09,
          y + 0.41,
          y + (47 / rows) * 0.68,
          blue,
        );
      }
    }
  }
  const y0 = 54.92,
    y1 = 77.724,
    cx = -4.5,
    cz = 3.2,
    radius = 21.7932;
  function point(ang, phi) {
    if (phi >= Math.PI / 2) return [cx, y1, cz];
    return [
      cx + radius * Math.cos(phi) * Math.cos(ang),
      y0 + (y1 - y0) * Math.sin(phi),
      cz + radius * Math.cos(phi) * Math.sin(ang),
    ];
  }
  const ribs = 8,
    sections = tier(detail, 4, 7, 12);
  for (let i = 0; i < ribs; i++) {
    const a = (i * 2 * Math.PI) / ribs;
    for (let j = 1; j <= sections; j++) {
      const P = point(a, ((j - 1) * Math.PI) / 2 / sections);
      const Q = point(a, (j * Math.PI) / 2 / sections);
      if (j < sections || detail) {
        const floor = ([x, y, z]) => [x, y - (detail ? 0.17 : 0.24), z];
        beam(out, 'trim', floor(P), floor(Q), detail ? 0.28 : 0.36, detail ? 0.28 : 0.36, silver);
      }
      const low = ((j - 1) * Math.PI) / 2 / sections;
      const high = Math.min(Math.PI / 2, low + (Math.PI / 2 / sections) * 0.52);
      const gap = ((2 * Math.PI) / ribs) * 0.14;
      const width = ((2 * Math.PI) / ribs) * 0.68;
      const from = a + gap,
        to = from + width;
      const U = point(from, low),
        V = point(to, low),
        W = point(to, high),
        X = point(from, high);
      const paint = (i + j) % 2 ? bright : silver;
      quad(out, 'trim', U, X, W, V, paint);
      if (detail) quad(out, 'trim', U, V, W, X, paint);
    }
  }
  const center = [cx, y1, cz];
  for (let i = 0; i < 8; i++) {
    const P = point((i * Math.PI) / 4, Math.PI * 0.484);
    const Q = point(((i + 1) * Math.PI) / 4, Math.PI * 0.484);
    tri(out, 'trim', center, Q, P, silver);
  }
}
export const { buildSkyline, buildDistrict, buildMaster } = exportLevels(make);
