import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.9 },
  wood: { slot: 'trim', graph: 'wood_painted_lap', roughness: 0.86 },
};
const pale = rgb('b5ac97');
const stone = rgb('9d9a8d');
const gray = ['77776a', '6b7166', '6d7167', '78796e'].map(rgb);
const timber = rgb('875744');
const scarlet = rgb('975f4c');
const stoneDark = rgb('898779');
const shadow = rgb('6f5748');
function roof(out, detail, cx, cz, half, length, eave, ridge) {
  const edges = detail === 'master' ? 24 : detail === 'district' ? 12 : 6;
  const courses = detail === 'master' ? 7 : detail === 'district' ? 5 : 2;
  const at = (u, t, side) => {
    const x = 2 * u - 1;
    const lip = 1.28 * Math.pow(Math.abs(x), 5) * t;
    return [
      cx + x * half * (0.76 + t * 0.24),
      eave + (ridge - eave) * Math.pow(1 - t, 1.52) + lip,
      cz + side * length * t,
    ];
  };
  for (const side of [-1, 1]) {
    for (let i = 0; i < edges; i++)
      for (let j = 0; j < courses; j++) {
        const a = at(i / edges, j / courses, side),
          b = at((i + 1) / edges, j / courses, side),
          c = at((i + 1) / edges, (j + 1) / courses, side),
          d = at(i / edges, (j + 1) / courses, side);
        const shift = ([x, y, z]) => [x, y - 0.16, z];
        if (side === 1) {
          tri(out, 'tile', a, d, c, gray[(i + j) % 4]);
          tri(out, 'tile', a, c, b, gray[i % 4]);
          if (detail === 'master') {
            tri(out, 'tile', shift(a), shift(c), shift(d), gray[1]);
            tri(out, 'tile', shift(a), shift(b), shift(c), gray[1]);
          }
        } else {
          tri(out, 'tile', a, b, c, gray[(i + j) % 4]);
          tri(out, 'tile', a, c, d, gray[i % 4]);
          if (detail === 'master') {
            tri(out, 'tile', shift(a), shift(c), shift(b), gray[1]);
            tri(out, 'tile', shift(a), shift(d), shift(c), gray[1]);
          }
        }
      }
    if (detail !== 'skyline')
      for (let i = 0; i < edges; i++) {
        beam(
          out,
          'tile',
          at(i / edges, 1, side),
          at((i + 1) / edges, 1, side),
          0.12,
          0.24,
          gray[2],
        );
      }
  }
}
function hall(out, detail, z, w, dep, eave, ridge, floor, split) {
  abox(out, 'stone', [-w - 1.3, 0, z - dep - 0.9], [w + 1.3, floor, z + dep + 1.9], stone);
  abox(out, 'wall', [-w, floor, z - dep], [w, eave - 0.72, z + dep - 2.4], pale);
  abox(
    out,
    'wood',
    [-w + 0.18, eave - 1.6, z + dep - 2.2],
    [w - 0.18, eave - 0.54, z + dep - 2.0],
    scarlet,
  );
  const n = detail === 'skyline' ? 4 : 6;
  for (let i = 0; i < n; i++) {
    const x = -w + 0.5 + (2 * (w - 0.5) * i) / (n - 1);
    const r = detail === 'skyline' ? 0.4 : 0.44;
    lathe(
      out,
      'wood',
      [x, z + dep - 0.47],
      [
        [floor, r, r],
        [eave - 0.65, r * 0.85, r * 0.85],
      ],
      detail === 'master' ? 12 : 6,
      timber,
    );
  }
  abox(
    out,
    'wood',
    [-w - 0.43, eave - 0.67, z + dep - 0.91],
    [w + 0.43, eave - 0.1, z + dep + 0.03],
    shadow,
  );
  roof(out, detail, 0, z, w + 2.1, dep + 1.62, eave, ridge);
  if (split) roof(out, detail, 0, z, w * 0.73, dep * 0.6, ridge - 0.3, ridge + 2.5);
  if (detail !== 'skyline') {
    for (const x of [-w * 0.45, 0, w * 0.45]) {
      abox(
        out,
        'wood',
        [x - 0.45, floor, z + dep - 2.43],
        [x + 0.45, eave - 1.32, z + dep - 2.19],
        timber,
      );
    }
  }
}
function build(out, detail) {
  hall(out, detail, -20.0, 15.2, 7.8, 9.55, 13.44, 1.4, true);
  hall(out, detail, 39.1, 11.4, 4.6, 5.81, 8.42, 0.52, false);
  // The terrace stands against the hall's base, its paving runs on over the base to the hall's front.
  abox(out, 'stone', [-16.5, 0, -10.3], [16.5, 1.4, -7.5], pale);
  abox(out, 'stone', [-16.5, 1.3, -16.5], [16.5, 1.4, -10.3], pale);
  for (let i = 0; i < 5; i++) {
    const y = i * 0.28;
    abox(out, 'stone', [-4.02, y, i ? -8.0 - i * 0.33 : -7.5], [4.02, y + 0.3, -4.75 - i * 0.33], stoneDark);
  }
  if (detail !== 'skyline')
    for (const side of [-1, 1]) {
      const x = side * 24.2;
      abox(out, 'wall', [x - 1.55, 0, -10], [x + 1.55, 3.78, 28], pale);
      abox(out, 'tile', [x - 1.72, 3.77, -10], [x + 1.72, 4.11, 28], gray[0]);
      for (let j = 0; j < 5; j++) {
        const z = -7 + j * 8.2;
        abox(out, 'wood', [x - 1.71, 0.27, z - 0.12], [x - 1.48, 4.05, z + 0.12], timber);
      }
    }
}
export const buildMaster = layered((out) => build(out, 'master'));
export const buildDistrict = layered((out) => build(out, 'district'));
export const buildSkyline = layered((out) => build(out, 'skyline'));
