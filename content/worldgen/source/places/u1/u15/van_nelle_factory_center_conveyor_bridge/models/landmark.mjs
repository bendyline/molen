import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.08 },
  deck: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.82 },
  glazing: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'clear-blue-gray-conveyor-glass',
    roughness: 0.33,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.31],
    doubleSided: true,
  },
};

const frame = rgb('d4d7d1');
const deck = rgb('8c8c85');
const roof = rgb('a3aaa9');
const glass = rgb('9eb1b6');
const { profile, width } = site;
const half = width / 2;
const { enclosureHeight } = site.derivedSection;

function build(out, level) {
  for (let i = 1; i < profile.length; i++) {
    const [z0, y0] = profile[i - 1];
    const [z1, y1] = profile[i];
    const point = (x, y, t) => [x, y0 + (y1 - y0) * t + y, z0 + (z1 - z0) * t];
    const strip = (slot, y, color, reverse = false) => {
      const ring = [point(-half, y, 0), point(-half, y, 1), point(half, y, 1), point(half, y, 0)];
      if (reverse) ring.reverse();
      quad4(out, slot, ...ring, color);
    };
    strip('deck', 0, deck);
    strip('deck', -0.28, deck, true);
    strip('roof', enclosureHeight, roof);
    strip('roof', enclosureHeight - 0.04, roof, true);

    const bays = Math.max(1, Math.round((z1 - z0) / [4.4, 2.2, 1.5, 1.43][level]));
    for (const sign of [-1, 1]) {
      const x = half * sign;
      const at = (y, t) => point(x, y, t);
      const panel = (slot, low, top, color) => {
        const ring = [at(low, 0), at(top, 0), at(top, 1), at(low, 1)];
        if (sign < 0) ring.reverse();
        quad4(out, slot, ...ring, color);
      };
      panel('frame', -0.28, 0.12, frame);
      panel('frame', enclosureHeight - 0.12, enclosureHeight, frame);
      quad4(
        out,
        'glazing',
        ...[
          at(0.12, 0),
          at(enclosureHeight - 0.12, 0),
          at(enclosureHeight - 0.12, 1),
          at(0.12, 1),
        ].map(([px, y, z]) => [px - sign * 0.04, y, z]),
        glass,
      );
      for (let j = 0; j < bays; j++) {
        const start = j / bays;
        const end = (j + 1) / bays;
        beam(out, 'frame', at(0.11, start), at(enclosureHeight - 0.1, start), 0.066, 0.061, frame);
        const rising = j % 2 === 0;
        beam(
          out,
          'frame',
          at(rising ? 0.12 : enclosureHeight - 0.12, start),
          at(rising ? enclosureHeight - 0.12 : 0.12, end),
          0.085,
          0.058,
          frame,
        );
        if (level >= 2) {
          const mid = (start + end) / 2;
          beam(out, 'frame', at(0.12, mid), at(enclosureHeight - 0.12, mid), 0.031, 0.042, frame);
        }
      }
      if (i === profile.length - 1)
        beam(out, 'frame', at(0.11, 1), at(enclosureHeight - 0.1, 1), 0.069, 0.061, frame);
      if (level >= 1) beam(out, 'frame', at(1.12, 0), at(1.12, 1), 0.043, 0.055, frame);
    }
    if (level === 3) {
      for (let j = 0; j < bays; j++) {
        const t = (j + 0.5) / bays;
        beam(out, 'frame', point(-half, -0.21, t), point(half, -0.21, t), 0.12, 0.19, frame);
      }
    }
  }
}

export const buildSkyline = outward((out) => build(out, 0), { open: ['glazing'] });
export const buildDistrict = outward((out) => build(out, 1), { open: ['glazing'] });
export const buildStreet = outward((out) => build(out, 2), { open: ['glazing'] });
export const buildCloseup = outward((out) => build(out, 3), { open: ['glazing'] });
export const buildMaster = buildCloseup;
