import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.08 },
  deck: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.89 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.82 },
  glazing: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'clear-blue-gray-conveyor-glass',
    roughness: 0.34,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.31],
    doubleSided: true,
  },
};

const steel = rgb('d2d7d5');
const underside = rgb('83898a');
const silverRoof = rgb('a2acae');
const coolGlass = rgb('a0b3bd');
const {
  profile,
  width,
  derivedSection: { enclosureHeight, deckDepth },
  localCorners: { startSlope, endSlope },
} = site;
const half = width / 2;

function crossing(out, lod) {
  for (let i = 1; i < profile.length; i++) {
    const [z0, y0] = profile[i - 1],
      [z1, y1] = profile[i];
    const final = i === profile.length - 1;
    const startX = i === 1 ? startSlope : 0,
      endX = final ? endSlope : 0;
    const point = (x, y, t) => [
      x,
      y0 + (y1 - y0) * t + y,
      z0 + startX * x + (z1 - z0 + (endX - startX) * x) * t,
    ];
    const horizontal = (slot, y, color, down = false) => {
      const ring = [point(-half, y, 0), point(-half, y, 1), point(half, y, 1), point(half, y, 0)];
      if (down) ring.reverse();
      quad4(out, slot, ...ring, color);
    };
    horizontal('deck', 0, underside);
    horizontal('deck', -deckDepth, underside, true);
    horizontal('roof', enclosureHeight, silverRoof);
    horizontal('roof', enclosureHeight - 0.044, silverRoof, true);
    const bays = Math.max(1, Math.round((z1 - z0) / [4.5, 2.25, 1.36, 1.3][lod]));
    for (const sign of [-1, 1]) {
      const x = half * sign;
      const strip = (slot, at, low, high, color) => {
        const ring = [point(at, low, 0), point(at, high, 0), point(at, high, 1), point(at, low, 1)];
        if (sign < 0) ring.reverse();
        quad4(out, slot, ...ring, color);
      };
      strip('frame', x, -deckDepth, 0.09, steel);
      strip('frame', x, enclosureHeight - 0.095, enclosureHeight, steel);
      strip('glazing', x - sign * 0.044, 0.09, enclosureHeight - 0.095, coolGlass);
      const framePoint = (y, t) => point(x, y, t);
      for (let j = 0; j < bays; j++) {
        const t = j / bays,
          next = (j + 1) / bays;
        const low = 0.09,
          high = enclosureHeight - 0.092;
        beam(out, 'frame', framePoint(low, t), framePoint(high, t), 0.057, 0.068, steel);
        const rising = j % 2 === 0;
        beam(
          out,
          'frame',
          framePoint(rising ? low : high, t),
          framePoint(rising ? high : low, next),
          0.06,
          0.061,
          steel,
        );
        if (lod >= 2) {
          const middle = (t + next) / 2;
          beam(
            out,
            'frame',
            framePoint(low, middle),
            framePoint(high, middle),
            0.029,
            0.042,
            steel,
          );
        }
      }
      if (final)
        beam(
          out,
          'frame',
          framePoint(0.09, 1),
          framePoint(enclosureHeight - 0.092, 1),
          0.067,
          0.067,
          steel,
        );
      if (lod >= 1)
        beam(out, 'frame', framePoint(1.15, 0), framePoint(1.15, 1), 0.041, 0.057, steel);
    }
    if (lod >= 2) {
      const n = Math.max(2, Math.round((z1 - z0) / (lod === 2 ? 4.5 : 2.3)));
      for (let n0 = 1; n0 < n; n0++) {
        const p = n0 / n;
        beam(
          out,
          'deck',
          point(-half, -deckDepth + 0.012, p),
          point(half, -deckDepth + 0.012, p),
          0.032,
          0.061,
          underside,
        );
      }
    }
  }
}
export const buildSkyline = outward((out) => crossing(out, 0), { open: ['glazing'] });
export const buildDistrict = outward((out) => crossing(out, 1), { open: ['glazing'] });
export const buildStreet = outward((out) => crossing(out, 2), { open: ['glazing'] });
export const buildCloseup = outward((out) => crossing(out, 3), { open: ['glazing'] });
export const buildMaster = buildCloseup;
