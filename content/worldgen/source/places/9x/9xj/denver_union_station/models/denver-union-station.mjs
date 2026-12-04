import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  facade,
  opening,
  quad4,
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
function hip(out, slot, x, z, w, d, eave, ridge, paint) {
  const a = [x - w / 2, eave, z - d / 2],
    b = [x + w / 2, eave, z - d / 2];
  const c = [x + w / 2, eave, z + d / 2],
    d0 = [x - w / 2, eave, z + d / 2];
  const p = [x - w * 0.37, ridge, z],
    q = [x + w * 0.37, ridge, z];
  quad(out, slot, d0, c, q, p, paint);
  tri(out, slot, c, b, q, paint);
  quad(out, slot, b, a, p, q, paint);
  tri(out, slot, a, d0, p, paint);
}

function exportLevels(make) {
  return {
    buildSkyline: (out) => make(out, 0),
    buildDistrict: (out) => make(out, 1),
    buildMaster: (out) => make(out, 2),
  };
}

const limestone = rgb('d4c8ae'),
  warm = rgb('a9977e'),
  trim = rgb('cbbfa8'),
  roof = rgb('78827a'),
  glass = rgb('657674'),
  clock = rgb('2e4546');
function faceStrip(out, F, i, y, w, h) {
  quad4(
    out,
    'glass',
    F.P(i - w / 2, y, 0.035),
    F.P(i + w / 2, y, 0.035),
    F.P(i + w / 2, y + h, 0.035),
    F.P(i - w / 2, y + h, 0.035),
    glass,
  );
}
function make(out, detail) {
  box(out, 'base', 0, 0, 156.5, 43.6, 0, 0.86, trim);
  for (const side of [-1, 1]) {
    const x = side * 50.4;
    box(out, 'wall', x, -0.5, 55.8, 35.7, 0.86, 11.8, warm);
    box(out, 'stone', x, -0.5, 56.43, 36.1, 10.6, 11.96, trim);
    hip(out, 'roof', x, -0.5, 56.9, 36.8, 11.89, 15.75, roof);
    const n = tier(detail, 8, 12, 17),
      w = 55.8;
    for (const front of [-1, 1]) {
      const F = facade([x - (front * w) / 2, -0.5 + front * 17.85], [front, 0]);
      for (let j = 0; j < n; j++) {
        const off = ((j + 0.5) * w) / n;
        for (const y of [2.05, 6.68]) {
          if (detail === 2)
            opening(out, F, off, y, 1.5, 2.08, {
              head: 'flat',
              glass,
              frame: trim,
              frameWidth: 0.13,
              frameDepth: 0.07,
              mullions: 1,
            });
          else faceStrip(out, F, off, y, 1.55, 2.08);
        }
      }
    }
  }
  box(out, 'stone', 0, 0, 49.5, 41.8, 0.86, 20.4, limestone);
  box(out, 'stone', 0, 0, 51.02, 42.56, 18.85, 19.6, trim);
  box(out, 'stone', 0, 0, 33.06, 40.42, 20.1, 21.97, limestone);
  for (const face of [-1, 1]) {
    const side = face * 20.9;
    const F = facade([-face * 24.75, side], [face, 0]);
    for (const place of [10.65, 24.75, 38.85]) {
      if (detail)
        opening(out, F, place, 3.1, 6.82, 12.53, {
          head: 'round',
          glass,
          frame: trim,
          frameWidth: 0.34,
          frameDepth: 0.22,
          mullions: 2,
          transoms: 3,
        });
      else faceStrip(out, F, place, 3.1, 6.7, 11.5);
    }
    box(out, 'roof', 0, face * 22.2, 24.8, 4.2, 3.95, 4.49, roof);
    const T = facade([-face * 5.5, face * 21.24], [face, 0]);
    const center = T.P(5.5, 20.42, 0.09);
    const count = tier(detail, 8, 12, 18);
    const at = (t) => T.P(5.5 + Math.cos(t) * 1.93, 20.42 + Math.sin(t) * 1.93, 0.092);
    for (let i = 0; i < count; i++)
      tri(
        out,
        'dark',
        center,
        at((i * 2 * Math.PI) / count),
        at(((i + 1) * 2 * Math.PI) / count),
        clock,
      );
    beam(out, 'trim', center, T.P(6.27, 20.86, 0.15), 0.07, 0.08, limestone);
    beam(out, 'trim', center, T.P(5.4, 21.8, 0.15), 0.09, 0.09, limestone);
    box(out, 'stone', 0, face * 20.23, 5.15, 1.15, 20.46, 23.99, trim);
  }
}
export const { buildSkyline, buildDistrict, buildMaster } = exportLevels(make);
