import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  steel: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.69, metallic: 0.24 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.72, metallic: 0.16 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.91 },
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.28, metallic: 0.23 },
};
const light = ['c4c9c6', 'c7ccca', 'b8c0bf', 'bdc5c3'].map(rgb);
const silver = rgb('a9b2af');
const glazing = ['536d76', '627980', '596e75'].map(rgb);
const stone = rgb('aca79d');
const matte = rgb('b0b5ad');
function hall(out, shape, detail) {
  const { x, z, width, depth, height, tilt } = shape;
  const n = detail === 'master' ? 48 : detail === 'district' ? 26 : 12;
  const layers = [
    [3.6, 0.77, 0.81, 0],
    [5.8, 0.89, 0.96, 0],
    [9.8, 0.98, 1.0, 0.01],
    [height * 0.48, 1, 0.98, 0.045],
    [height * 0.65, 0.87, 0.86, 0.065],
    [height * 0.81, 0.71, 0.7, 0.1],
    [height * 0.92, 0.51, 0.48, 0.13],
    [height, 0.15, 0.17, 0.16],
  ];
  const rows =
    detail === 'skyline' ? [layers[0], layers[2], layers[3], layers[5], layers.at(-1)] : layers;
  const at = ([y, sx, sz, pull], i) => {
    const a = (i * 2 * Math.PI) / n;
    const r = 1 + 0.035 * Math.sin(3 * a + tilt * 2) + 0.015 * Math.cos(5 * a);
    return [
      x + sx * width * r * Math.cos(a) + width * pull * tilt,
      y,
      z + sz * depth * r * Math.sin(a) + depth * pull,
    ];
  };
  for (let v = 0; v < rows.length - 1; v++)
    for (let j = 0; j < n; j++) {
      const a = at(rows[v], j),
        b = at(rows[v], j + 1),
        c = at(rows[v + 1], j + 1),
        d = at(rows[v + 1], j);
      const window = v === 0 || (v === 1 && j > n * 0.12 && j < n * 0.42);
      const palette = window ? glazing : light;
      const slot = window ? 'glass' : 'steel';
      tri(out, slot, b, a, d, palette[(j + v) % palette.length]);
      tri(out, slot, b, d, c, palette[(j + v + 1) % palette.length]);
      if (detail === 'master' && j % 2 === 0) {
        const lifted = ([x, y, z]) => [x, y + 0.055, z];
        beam(out, 'trim', lifted(a), lifted(d), 0.1, 0.1, silver);
      }
    }
  const top = rows.at(-1);
  for (let i = 0; i < n; i++)
    tri(
      out,
      'steel',
      [x + width * top[3] * tilt, height, z + depth * top[3]],
      at(top, i + 1),
      at(top, i),
      light[0],
    );
}
function build(out, detail) {
  abox(out, 'stone', [-131, 0, -44], [131, 0.68, 67], stone);
  abox(out, 'wall', [-128, 0.68, -42], [126, 4.72, 56], matte);
  abox(out, 'glass', [-126, 1.54, 53], [124, 4.64, 56.35], glazing[0]);
  abox(out, 'trim', [-128.3, 4.54, -42.6], [126.25, 5.05, 56.83], silver);
  for (const h of [
    { x: -80, z: -2, width: 39, depth: 46, height: 31.5, tilt: -0.5 },
    { x: -3, z: 2, width: 33, depth: 39, height: 25.8, tilt: 0.18 },
    { x: 75, z: -5, width: 46, depth: 52, height: 42, tilt: 0.52 },
  ])
    hall(out, h, detail);
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
