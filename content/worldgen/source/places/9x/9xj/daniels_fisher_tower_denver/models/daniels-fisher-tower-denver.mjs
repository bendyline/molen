import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  facade,
  fbox,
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

const pale = rgb('dad0b7'),
  shaft = rgb('bea991'),
  glass = rgb('57666d'),
  black = rgb('50615c'),
  dial = rgb('526c62');
function make(out, detail) {
  const baseDepth = 11.2;
  box(out, 'base', 0, 0, 11.8, baseDepth, -0.12, 1.14, pale);
  box(out, 'stone', 0, 0, 10.8, 10.8, 1.14, 13.22, rgb('c4baa3'));
  box(out, 'stone', 0, 0, 9.7536, 9.7536, 13.22, 74.2, shaft);
  box(out, 'stone', 0, 0, 10.47, 10.47, 74.2, 75.23, pale);
  box(out, 'stone', 0, 0, 10.2, 10.2, 75.23, 85.1, pale);
  box(out, 'stone', 0, 0, 10.63, 10.63, 85.1, 86.42, pale);
  box(out, 'stone', 0, 0, 8.9, 8.9, 86.42, 89.25, pale);
  hip(out, 'roof', 0, 0, 10.37, 10.37, 89, 96.9, black);
  box(out, 'trim', 0, 0, 0.67, 0.67, 96.35, 99.1, black);
  if (detail) {
    // The restored public portal opens from the 16th Street Mall.
    // Align the bronze lower doors with the existing arched transom.
    const mallPortal = facade([-5.9, -1.24], [0, 1]);
    const bronze = rgb('80684b');
    const highlight = rgb('ad8d60');
    fbox(out, 'trim', mallPortal, 0, 2.48, 0, 2.48, 0, 0.13, bronze);
    fbox(out, 'trim', mallPortal, 0, 2.48, 2.31, 2.48, 0.13, 0.16, highlight);
    for (const [left, right] of [
      [0.1, 1.18],
      [1.3, 2.38],
    ]) {
      fbox(out, 'glass', mallPortal, left, right, 0.27, 2.22, 0.13, 0.14, glass);
      const center = (left + right) / 2;
      fbox(
        out,
        'trim',
        mallPortal,
        center - 0.024,
        center + 0.024,
        0.26,
        2.23,
        0.14,
        0.17,
        highlight,
      );
    }
  }
  const front = [
    facade([-4.8768, 4.8768], [1, 0]),
    facade([4.8768, -4.8768], [-1, 0]),
    facade([4.8768, 4.8768], [0, -1]),
    facade([-4.8768, -4.8768], [0, 1]),
  ];
  const cap = [
    facade([-5.1, 5.1], [1, 0]),
    facade([5.1, -5.1], [-1, 0]),
    facade([5.1, 5.1], [0, -1]),
    facade([-5.1, -5.1], [0, 1]),
  ];
  const n = tier(detail, 5, 10, 16);
  for (let nside = 0; nside < 4; nside++) {
    const F = front[nside],
      K = cap[nside],
      w = 9.7536,
      u = w / 2;
    for (let floor = 0; floor < n; floor++)
      for (const k of [-1, 0, 1]) {
        const y = 15.1 + floor * (56 / n);
        const w0 = 0.77,
          w1 = 1.22,
          center = u + k * 2.67;
        quad4(
          out,
          'glass',
          F.P(center - w0, y, 0.04),
          F.P(center + w0, y, 0.04),
          F.P(center + w0, y + w1, 0.04),
          F.P(center - w0, y + w1, 0.04),
          glass,
        );
      }
    const at = (t, r) =>
      K.P((nside < 2 ? 5.1 : 5.1) + Math.cos(t) * r, 79.7 + Math.sin(t) * r, 0.06);
    const count = tier(detail, 10, 16, 24);
    const center = K.P(nside < 2 ? 5.1 : 5.1, 79.7, 0.063);
    for (let i = 0; i < count; i++)
      tri(
        out,
        'dark',
        center,
        at((2 * Math.PI * i) / count, 2.4384),
        at((2 * Math.PI * (i + 1)) / count, 2.4384),
        dial,
      );
    beam(out, 'trim', center, K.P((nside < 2 ? 5.1 : 5.1) + 1.05, 80.82, 0.08), 0.07, 0.08, pale);
    beam(out, 'trim', center, K.P((nside < 2 ? 5.1 : 5.1) - 0.15, 81.43, 0.08), 0.09, 0.08, pale);
    if (detail) {
      for (const x of [1.15, w - 1.15])
        beam(out, 'stone', F.P(x, 13.57, 0.03), F.P(x, 73.8, 0.03), 0.32, 0.31, pale);
      opening(out, F, u, 2.2, 2.48, 6.7, { head: 'round', glass, frame: pale, d: 1.0 });
    }
  }
  for (const y of [13.2, 26.2, 43.6, 60.9, 71.9])
    box(out, 'stone', 0, 0, 10.2, 10.2, y, y + 0.38, pale);
}
export const { buildSkyline, buildDistrict, buildMaster } = exportLevels(make);
