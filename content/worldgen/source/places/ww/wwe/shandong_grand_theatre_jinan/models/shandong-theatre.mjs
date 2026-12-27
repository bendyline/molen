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
  const n = detail === 'master' ? 48 : detail === 'district' ? 24 : 12;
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
  // Lock glazed band edges to the same panel indices all the way up the dome.
  const edge = Math.floor(n * 0.21);
  const at = ([y, sx, sz, pull], i) => {
    const quadrant = Math.floor(i / (n / 4));
    const j = quadrant % 2 ? n / 4 - (i % (n / 4)) : i % (n / 4);
    const bound = Math.acos(Math.min(0.7, 0.245 / sx));
    const arc =
      j <= edge
        ? (j / edge) * bound
        : bound + ((Math.PI / 2 - bound) * (j - edge)) / (n / 4 - edge);
    const a = (quadrant * Math.PI) / 2 + (quadrant % 2 ? Math.PI / 2 - arc : arc);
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
      // The roof photograph shows a continuous glazed strip following each hall.
      const side = j % (n / 2);
      const window = v === 0 || (side >= edge && side < n / 2 - edge);
      const palette = window ? glazing : light;
      const slot = window ? 'glass' : 'steel';
      tri(out, slot, b, a, d, palette[(j + v) % palette.length]);
      tri(out, slot, b, d, c, palette[(j + v + 1) % palette.length]);
      if (detail === 'master' && j % 2 === 0) {
        const lifted = ([x, y, z]) => [x, y + 0.055, z];
        beam(out, 'trim', lifted(a), lifted(d), 0.1, 0.1, silver);
      }
    }
  // Close the cantilevered shell where it projects beyond the podium.
  for (let i = 0; i < n; i++)
    tri(out, 'wall', [x, rows[0][0], z], at(rows[0], i), at(rows[0], i + 1), matte);
  const top = rows.at(-1);
  for (let i = 0; i < n; i++)
    tri(
      out,
      'glass',
      [x + width * top[3] * tilt, height, z + depth * top[3]],
      at(top, i + 1),
      at(top, i),
      glazing[1],
    );
}
function build(out, detail) {
  abox(out, 'stone', [-96, 0, -27], [83, 0.68, 48], stone);
  abox(out, 'wall', [-94, 0.68, -25], [81, 4.72, 46], matte);
  abox(out, 'glass', [-92, 1.54, 43], [79, 4.64, 46.35], glazing[0]);
  abox(out, 'trim', [-101.3, 4.54, -42.6], [96.25, 5.05, 49.83], silver);
  for (const h of [
    { x: -67, z: -6, width: 33, depth: 46, height: 31.5, tilt: -0.5 },
    { x: -6, z: 9, width: 29, depth: 39, height: 25.8, tilt: 0.18 },
    { x: 59, z: -2, width: 36, depth: 52, height: 42, tilt: 0.52 },
  ])
    hall(out, h, detail);
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
