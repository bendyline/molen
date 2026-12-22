/** Melbourne's city-block rail roof, vent lanterns and long-span platform structure. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.76, metallic: 0.19 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.72, metallic: 0.12 },
  facade: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.39, metallic: 0.12 },
  yard: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
};

const silver = ['b9bfbc', 'c3c7c1', 'b2bbb7', 'c1c5bc', 'b8c0bd'].map(rgb);
const frame = rgb('737b75');
const rails = rgb('626b68');
const light = rgb('d8d8cc');
const shade = rgb('858980');
const paving = rgb('aaa99c');
const glazing = ['67807b', '778b83', '617c78', '728782'].map(rgb);
const trackbed = rgb('86857b');

const levels = {
  skyline: { x: 20, z: 8, supports: 0, mullions: 0, vents: false },
  district: { x: 30, z: 20, supports: 3, mullions: 15, vents: true },
  street: { x: 50, z: 32, supports: 5, mullions: 24, vents: true },
  closeup: { x: 75, z: 48, supports: 5, mullions: 44, vents: true },
};

function roofHeight(x, z) {
  const waveX = (1 + Math.cos((2 * Math.PI * x) / 42.2)) * 0.5;
  const waveZ = (1 + Math.cos((2 * Math.PI * (z + 21.5)) / 43)) * 0.5;
  return 11.6 + 4.34 * waveX + 1.34 * waveZ + 4.57 * waveX * waveZ;
}

function roof(out, options) {
  const point = (i, j) => {
    const x = -105.5 + (211 * i) / options.x;
    const z = -90 + (180 * j) / options.z;
    return [x, roofHeight(x, z), z];
  };
  for (let i = 0; i < options.x; i++) {
    for (let j = 0; j < options.z; j++) {
      const a = point(i, j);
      const b = point(i, j + 1);
      const c = point(i + 1, j + 1);
      const d = point(i + 1, j);
      const tint = silver[(i * 3 + (j % 5)) % 5];
      tri(out, 'roof', a, b, c, tint);
      tri(out, 'roof', a, c, d, tint);
      if (options.mullions > 20) {
        const below = ([x, y, z]) => [x, y - 0.21, z];
        tri(out, 'roof', below(a), below(c), below(b), tint);
        tri(out, 'roof', below(a), below(d), below(c), tint);
      }
      if (options.mullions > 20 && i % 5 === 0) {
        const seam = ([x, y, z]) => [x, y + 0.032, z];
        beam(out, 'frame', seam(a), seam(b), 0.058, 0.042, silver[2]);
      }
    }
  }
  for (const s of [-1, 1]) {
    for (let i = 0; options.mullions && i < options.x; i++) {
      const a = point(i, s > 0 ? options.z : 0);
      const b = point(i + 1, s > 0 ? options.z : 0);
      beam(out, 'frame', a, b, 0.19, 0.32, frame);
    }
  }
  for (const x of [-84.4, -42.2, 0, 42.2, 84.4]) {
    for (const z of options.vents ? [-64.5, -21.5, 21.5, 64.5] : [-21.5, 21.5]) {
      abox(out, 'frame', [x - 3.35, 21.42, z - 1.5], [x + 3.35, 22.49, z + 1.5], shade);
      abox(out, 'roof', [x - 3.75, 22.47, z - 1.74], [x + 3.75, 23, z + 1.74], light);
      if (options.mullions > 20) {
        for (const side of [-1, 1]) {
          beam(
            out,
            'frame',
            [x - 3.31, 22.03, z + side * 1.54],
            [x + 3.31, 22.03, z + side * 1.54],
            0.09,
            0.14,
            frame,
          );
        }
      }
    }
  }
}

function station(out, options) {
  abox(out, 'yard', [-110, 0, -94], [110, 0.27, 94], trackbed);
  const lines = options.mullions ? [-73, -55, -37, -19, 3, 21, 40, 59] : [-65, -28, 11, 53];
  for (const z of lines) {
    abox(out, 'yard', [-108, 0.22, z - 3.1], [107, 0.98, z + 3.1], paving);
    for (const side of options.mullions ? [-1, 1] : []) {
      const zRail = z + 4.25 + 1.45 * side;
      abox(out, 'frame', [-109, 0.31, zRail - 0.055], [110, 0.46, zRail + 0.055], rails);
    }
  }
  const supportX = Array.from(
    { length: options.supports },
    (_, i) => -80 + (160 * i) / (options.supports - 1),
  );
  for (const x of supportX) {
    for (const z of [-64, -22, 23, 67]) {
      const junction = [x, 7.54, z];
      beam(out, 'frame', [x, 0.28, z], junction, 0.82, 0.84, frame);
      for (const side of [-1, 1]) {
        const endX = x + 7.6 * side;
        beam(out, 'frame', junction, [endX, roofHeight(endX, z) - 0.11, z], 0.37, 0.41, frame);
      }
    }
  }
  for (const x of [-87, 86]) {
    abox(out, 'yard', [x - 5.1, 4.92, -88], [x + 5.1, 5.71, 88], paving);
    abox(out, 'facade', [x - 5.2, 5.68, 65], [x + 5.2, 9.02, 89.45], glazing[2]);
  }
}

function front(out, options) {
  abox(out, 'yard', [-106.8, 0.2, 83.5], [105.6, 0.69, 93.2], paving);
  const z = 89.6;
  const divs = Math.max(options.mullions, 6);
  for (let i = 0; i < divs; i++) {
    const x = -105 + (210 * i) / divs;
    const next = -105 + (210 * (i + 1)) / divs;
    const yA = Math.min(roofHeight(x, z) - 0.2, 12.4);
    const yB = Math.min(roofHeight(next, z) - 0.2, 12.4);
    quad4(out, 'facade', [x, 0.59, z], [next, 0.59, z], [next, yB, z], [x, yA, z], glazing[i % 4]);
    if (options.mullions) {
      beam(out, 'frame', [x, 0.59, z + 0.07], [x, yA, z + 0.07], 0.16, 0.18, shade);
    }
  }
  for (const y of options.mullions ? [3.32, 5.71, 9.54] : [5.71]) {
    beam(out, 'frame', [-105, y, z + 0.05], [105, y, z + 0.05], 0.18, 0.32, frame);
  }
  abox(out, 'roof', [-104.3, 10.41, 88], [-58.3, 10.84, 96], light);
  abox(out, 'facade', [-100.5, 0.65, 90.0], [-68.7, 4.44, 92.0], glazing[2]);
}

function build(out, options) {
  station(out, options);
  front(out, options);
  roof(out, options);
}

export const buildSkyline = outward((out) => build(out, levels.skyline), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, levels.district), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, levels.street));
export const buildCloseup = outward((out) => build(out, levels.closeup));
