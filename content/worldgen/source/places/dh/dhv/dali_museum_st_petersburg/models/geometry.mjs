import {
  beam,
  beamPath,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.84 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.7 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.89 },
  glass: {
    slot: 'window',
    localRef: 'palette:#9cbbba',
    name: 'Enigma triangular blue-green glazing',
    roughness: 0.48,
  },
};
const stone = rgb('b8b9ad'),
  warm = rgb('ccc8b8'),
  concrete = rgb('bdbeb0'),
  roof = rgb('959b90'),
  frame = rgb('a7b2ac'),
  dark = rgb('637e80');
const glaze = ['72969d', '809da2', '68898b', '86a2a3', '7b9e9e'].map(rgb);
function B(out, slot, x, z, y, w, d, h, c) {
  box(out, slot, [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], c);
}
function core(out, detail) {
  B(out, 'base', 0, 1, -0.44, 85, 56, 1.05, stone);
  B(out, 'concrete', -5.7, -5.4, 0.56, 70.9, 42.8, 17.12, concrete);
  B(out, 'concrete', -17.6, 19.175, 0.56, 47.1, 6.35, 17.12, concrete);
  B(out, 'roof', -5.7, -5.4, 17.6, 71, 42.91, 0.12, roof);
  B(out, 'roof', -17.6, 19.2125, 17.6, 47.2, 6.315, 0.12, roof);
  const lines = detail > 1 ? 12 : detail ? 7 : 4;
  for (let i = 1; i < lines; i++) {
    const x = -41 + (i * 70.6) / lines;
    B(out, 'concrete', x, x < 5.95 ? 22.36 : 16.02, 1.01, 0.1, 0.1, 16.52, stone);
    B(out, 'concrete', x, -26.84, 1.01, 0.1, 0.1, 16.52, stone);
  }
  B(out, 'glass', -26, 22.45, 1.1, 15.12, 0.26, 3.19, dark);
  B(out, 'frame', -26, 23.32, 4.18, 16.36, 2.1, 0.3, frame);
  B(out, 'concrete', -25.9, 24.27, 0.17, 17.1, 3.2, 0.39, warm);
}
function bubble(out, detail) {
  const sides = [10, 14, 20, 24][detail];
  const profiles = [
    [18.6, 18.6, 0.62, 12, 10],
    [17.2, 19.8, 3.12, 17, 13.5],
    [16.4, 19.1, 7.1, 21.2, 16.2],
    [18.1, 17.95, 12.1, 19.6, 14.85],
    [16.52, 15.78, 17.3, 15.9, 10.2],
    [12.26, 14.1, 21.23, 8.72, 7.18],
    [8.9, 13.85, 22.65, 2.7, 2.12],
    [7.84, 13.05, 22.86, 0.22, 0.2],
  ];
  const rings = profiles.map(([x, z, y, rx, rz], row) =>
    Array.from({ length: sides }, (_, i) => {
      const a = ((i + (row % 2) * 0.49) * Math.PI * 2) / sides;
      const swell = 1 + 0.075 * Math.sin(3 * a + row * 0.53);
      return [x + rx * Math.cos(a) * swell, y, z + rz * Math.sin(a) * swell];
    }),
  );
  function tri(a, b, c, color) {
    out.addTriangle(
      'glass',
      'palette:#9cbbba',
      [a, b, c],
      normalFor(a, b, c),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      color,
    );
  }
  for (let r = 0; r < rings.length - 1; r++) {
    for (let i = 0; i < sides; i++) {
      const next = (i + 1) % sides;
      const a = rings[r][i],
        b = rings[r][next],
        c = rings[r + 1][i],
        d = rings[r + 1][next];
      tri(a, c, b, glaze[(r + 2 * i) % 5]);
      tri(b, c, d, glaze[(2 * r + i + 1) % 5]);
      if (detail) {
        if (r % 2 === 0 || detail > 1) beam(out, 'frame', a, c, 0.1, 0.1, frame);
        if (detail > 1) beam(out, 'frame', b, c, 0.1, 0.1, frame);
      }
    }
    if (detail || r % 3 === 0) beamPath(out, 'frame', rings[r], 0.119, 0.108, frame, true);
  }
  const apex = [7.84, 22.86, 13.05];
  const top = rings.at(-1);
  for (let i = 0; i < sides; i++) tri(top[i], apex, top[(i + 1) % sides], glaze[i % 5]);
}
function build(out, detail) {
  core(out, detail);
  bubble(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
