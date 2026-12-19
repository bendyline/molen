import {
  beam,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  page: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92 },
  plaza: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
  bronze: { slot: 'trim', graph: 'metal_painted', roughness: 0.82, metallic: 0.16 },
};
const pale = rgb('bfbeb1');
const white = rgb('c7c5b9');
const shadow = rgb('a5a397');
const crease = rgb('929087');
const bronze = rgb('75614d');
const oxide = rgb('685b4b');
const granite = rgb('a5a497');

function book(out, detail) {
  const segments = detail === 'master' ? 22 : detail === 'district' ? 14 : 8;
  const width = 50;
  const endHeight = 9.0;
  const y = (t) => 0.4 + endHeight * Math.pow(t, 3.1);
  const z = (t) => 25 - 2.1 * Math.pow(t, 1.7);
  for (const side of [-1, 1]) {
    for (let i = 0; i < segments; i++) {
      const a = i / segments,
        b = (i + 1) / segments;
      const at = (t, far) => [side * width * t, y(t), far * z(t)];
      const top = [at(a, -1), at(a, 1), at(b, 1), at(b, -1)];
      if (side === -1) top.reverse();
      quad4(out, 'page', ...top, i % 2 ? pale : white);
      for (const far of [-1, 1]) {
        const [p, q] = [at(a, far), at(b, far)];
        for (let row = 0; row < (detail === 'master' ? 4 : 2); row++) {
          const t0 = row / 4,
            t1 = (row + 1) / 4;
          const band = [
            p,
            q,
            [q[0], q[1] - 0.28 * (row + 1), q[2]],
            [p[0], p[1] - 0.28 * (row + 1), p[2]],
          ];
          band[0] = [p[0], p[1] - 1.12 * t0, p[2]];
          band[1] = [q[0], q[1] - 1.12 * t0, q[2]];
          band[2] = [q[0], Math.max(0.04, q[1] - 1.12 * t1), q[2]];
          band[3] = [p[0], Math.max(0.04, p[1] - 1.12 * t1), p[2]];
          if (p[1] - 1.12 * t0 < 0.04 || q[1] - 1.12 * t0 < 0.04) continue;
          if (side * far > 0) band.reverse();
          tri(out, 'page', band[0], band[1], band[2], row % 2 ? shadow : pale);
          tri(out, 'page', band[0], band[2], band[3], row % 2 ? shadow : pale);
        }
        if (detail === 'master' && i > 1)
          beam(
            out,
            'page',
            [p[0], p[1] + 0.012, far * (z(a) - 1.34)],
            [q[0], q[1] + 0.012, far * (z(b) - 1.34)],
            0.026,
            0.024,
            crease,
          );
      }
    }
    const end = side * width;
    const wall = [
      [end, 0, -z(1)],
      [end, 0, z(1)],
      [end, y(1), z(1)],
      [end, y(1), -z(1)],
    ];
    if (side === 1) wall.reverse();
    quad4(out, 'page', ...wall, shadow);
  }
  abox(out, 'plaza', [-50.12, 0, -24.5], [50.12, 0.2, 24.5], granite);
  abox(out, 'page', [-0.39, 0.2, -25.0], [0.39, 0.41, 25.0], crease);
}
function relief(out, detail) {
  abox(out, 'plaza', [-2.58, 0, -125], [2.58, 0.22, -25], granite);
  abox(out, 'bronze', [-1.98, 0.21, -124.6], [1.98, 0.24, -25], oxide);
  if (detail === 'skyline') return;
  const rows = detail === 'master' ? 100 : 25;
  const columns = detail === 'master' ? 10 : 4;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < columns; i++) {
      const s = (i + j) % 2 === 0 ? 1 : -1;
      const x = -1.76 + (3.45 * (i + 0.45)) / columns + s * 0.03;
      const z = -124.4 + (98.8 * (j + 0.29 + 0.16 * s)) / rows;
      const len = 0.18 + (0.09 * ((i * 3 + j * 5) % 11)) / 10;
      const w = len * 0.19;
      const y = 0.248;
      const points = [
        [x - w * 0.5, y, z - len * 0.52],
        [x - w, y, z - len * 0.11],
        [x - w * 0.83, y, z + len * 0.33],
        [x + w * 0.46, y, z + len * 0.44],
        [x + w, y, z - len * 0.09],
      ];
      for (let k = 1; k < points.length - 1; k++)
        tri(out, 'bronze', points[0], points[k], points[k + 1], j % 3 ? bronze : granite);
    }
  }
}
function build(out, detail) {
  book(out, detail);
  relief(out, detail);
}
export const buildMaster = outward((out) => build(out, 'master'));
export const buildDistrict = outward((out) => build(out, 'district'));
export const buildSkyline = outward((out) => build(out, 'skyline'));
