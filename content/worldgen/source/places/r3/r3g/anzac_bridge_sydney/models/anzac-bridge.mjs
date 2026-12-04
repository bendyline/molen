import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.93 },
  deck: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.98 },
  cable: { slot: 'trim', graph: 'metal_painted', roughness: 0.8 },
  stripe: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 1 },
};
const structure = rgb('b3b1a7'),
  rail = rgb('757c7a'),
  tarmac = rgb('495055');
const cables = rgb('d3d1c4'),
  pale = rgb('d7d2b6');
const deckY = 33;
const halfWidth = 16.1;
const stations = [-402.5, -310, -172.5, 0, 172.5, 310, 402.5];

function levelAt(x) {
  const distance = Math.abs(x);
  if (distance <= 172.5) return deckY - 0.009 * distance;
  return deckY - 1.5525 - 0.023 * (distance - 172.5);
}

function build(out, tier) {
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i - 1],
      b = stations[i];
    beam(out, 'concrete', [a, levelAt(a) - 1.7, 0], [b, levelAt(b) - 1.7, 0], 32.2, 3.4, structure);
    beam(out, 'deck', [a, levelAt(a) + 0.05, 0], [b, levelAt(b) + 0.05, 0], 30.8, 0.09, tarmac);
    for (const side of [-1, 1])
      beam(
        out,
        'cable',
        [a, levelAt(a) + 0.45, side * (halfWidth - 0.2)],
        [b, levelAt(b) + 0.45, side * (halfWidth - 0.2)],
        0.24,
        0.65,
        rail,
      );
    if (tier < 2) continue;
    for (let lane = -2; lane <= 2; lane++) {
      const z = lane * 3.45;
      for (let x = a + 3; x < b - 1; x += 8) {
        const end = Math.min(x + 3, b - 0.05);
        beam(
          out,
          'stripe',
          [x, levelAt(x) + 0.11, z],
          [end, levelAt(end) + 0.11, z],
          0.12,
          0.025,
          pale,
        );
      }
    }
  }
  for (const x of [-402.5, -310, 310, 402.5]) {
    const top = levelAt(x) - 3.2;
    box(out, 'concrete', [x - 4, -1, -6], [x + 4, top, 6], structure);
    box(out, 'concrete', [x - 6, top - 2.2, -11], [x + 6, top, 11], structure);
  }
  for (const side of [-1, 1]) {
    const x = side * 172.5;
    for (const transverse of [-1, 1]) {
      beam(
        out,
        'concrete',
        [x, -2, transverse * 22],
        [x, 84, transverse * 3.6],
        5.4,
        6.6,
        structure,
      );
      beam(out, 'concrete', [x, 83, transverse * 3.6], [x, 104, 0], 4.5, 5.7, structure);
    }
    box(out, 'concrete', [x - 2.2, 96, -3.3], [x + 2.2, 120, 3.3], structure);
    const count = tier === 0 ? 5 : tier === 1 ? 12 : 16;
    for (const direction of [-1, 1]) {
      for (const transverse of [-1, 1]) {
        for (let i = 0; i < count; i++) {
          const step = i / (count - 1);
          const extent = direction === -side ? 163 : 136;
          const endX = x + direction * (20 + extent * step);
          const deckZ = transverse * (halfWidth - 1);
          const y = 87 + 30 * step;
          const cableWidth = tier === 0 ? 0.34 : 0.2;
          beam(
            out,
            'cable',
            [x, y, transverse * 3.2],
            [endX, levelAt(endX) + 0.8, deckZ],
            cableWidth,
            cableWidth,
            cables,
          );
        }
      }
    }
  }
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
