/** KNUST Great Hall's tropical modernist canopy, brise-soleil and recessed foyer. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  wall: { graph: 'concrete_boardformed', slot: 'wall', roughness: 0.88, metallic: 0 },
  ground: { graph: 'stone_granite', slot: 'foundation', roughness: 0.91, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.8, metallic: 0 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.54, metallic: 0.12 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.23, metallic: 0.12 },
};
const concrete = [0.64, 0.619, 0.555],
  light = [0.756, 0.721, 0.639],
  pad = [0.544, 0.547, 0.503];
const windows = [0.139, 0.277, 0.276],
  metal = [0.25, 0.307, 0.289];
const tint = (rgb, k) => rgb.map((c) => c * k);
const face = (out, slot, p, c) => quad(out, slot, p, normalFor(...p.slice(0, 3)), c);

function foyer(out, tier) {
  box(out, 'ground', [-40.3, 0, -32], [37.8, 0.34, 31.5], pad);
  box(out, 'ground', [-35.5, 0.34, -8.5], [32, 1.48, 21.65], tint(pad, 1.06));
  box(out, 'glass', [-30, 1.48, 9.2], [21, 11.94, 14.1], windows);
  box(out, 'wall', [-36.75, 11.83, 4.82], [32, 13.51, 22.9], light);
  box(out, 'roof', [-36.5, 13.51, 5], [31.75, 13.74, 22.7], tint(pad, 1.05));
  for (const x of [-34, -19, -4, 11, 27]) {
    box(out, 'wall', [x - 0.52, 1.48, 18.37], [x + 0.52, 11.85, 19.42], tint(light, 0.97));
  }
  const stairs = tier === 'master' ? 9 : tier === 'district' ? 6 : 4;
  for (let i = 0; i < stairs; i++) {
    const z = 21.6 + (0.68 * 9 * i) / stairs;
    const top = 0.34 + 1.14 * (1 - i / stairs);
    box(
      out,
      'ground',
      [-28, 0.34, z],
      [18, top, z + (0.68 * 9) / stairs],
      tint(pad, 0.98 + (i % 3) * 0.035),
    );
  }
  const bays = tier === 'master' ? 42 : tier === 'district' ? 21 : 8;
  for (let i = 0; i < bays; i++) {
    const x = -29.8 + (50.6 * i) / bays;
    const e = -29.8 + (50.6 * (i + 1)) / bays - 0.05;
    const z = 14.14;
    face(
      out,
      'glass',
      [
        [x, 1.49, z],
        [e, 1.49, z],
        [e, 11.82, z],
        [x, 11.82, z],
      ],
      tint(windows, 0.79 + 0.043 * ((i * 7) % 13)),
    );
    face(
      out,
      'trim',
      [
        [x, 1.49, z + 0.03],
        [x + 0.096, 1.49, z + 0.03],
        [x + 0.096, 11.82, z + 0.03],
        [x, 11.82, z + 0.03],
      ],
      metal,
    );
  }
  for (const y of [4.16, 7.43, 10.65])
    box(out, 'trim', [-30, y, 14.11], [21, y + 0.118, 14.2], tint(metal, 0.81));
  if (tier !== 'skyline')
    for (let i = 0; i < 9; i++) {
      const x = -19.5 + i * 4.1;
      box(out, 'trim', [x, 1.49, 14.23], [x + 0.083, 4.13, 14.37], tint(metal, 0.79));
    }
}
function assembly(out, tier) {
  box(out, 'wall', [-35, 0.34, -30], [31, 4.75, 8.8], tint(concrete, 0.86));
  box(out, 'wall', [-36.5, 4.75, -30.6], [33, 16.4, 9.2], concrete);
  box(out, 'wall', [-39, 15.63, -32], [35.5, 17.6, 11.21], light);
  box(out, 'roof', [-38.65, 17.59, -31.7], [35.15, 18.06, 10.91], tint(pad, 0.86));
  box(out, 'wall', [-24, 18.04, -22], [-14, 18.44, -13.5], concrete);
  box(out, 'glass', [-36.72, 7.8, -28.9], [-36.44, 12.6, 8.3], tint(windows, 0.76));
  box(out, 'glass', [-33, 7.64, -30.81], [29, 11.87, -30.5], tint(windows, 0.84));
  box(out, 'wall', [-38.12, 11.04, -31.34], [34.27, 11.55, 9.86], tint(concrete, 0.93));
  box(out, 'wall', [32.7, 3.24, -26.5], [39.7, 4.71, 13.7], light);
  box(out, 'glass', [32.9, 4.7, -25], [37.05, 14.34, 12.8], tint(windows, 0.81));
  box(out, 'wall', [32.75, 13.84, -26.61], [40.3, 15.59, 14.43], light);
  box(out, 'ground', [30.5, 0.34, -26.8], [39.68, 0.76, 16], pad);
  const fins = tier === 'master' ? 23 : tier === 'district' ? 13 : 6;
  for (let i = 0; i < fins; i++) {
    const z = -25 + (i * 37.7) / fins;
    box(
      out,
      'wall',
      [36.84, 4.72, z],
      [39.48, 13.85, z + 0.36],
      tint(concrete, 0.88 + ((i * 5) % 9) * 0.017),
    );
  }
  const posts = tier === 'master' ? 8 : tier === 'district' ? 5 : 3;
  for (let i = 0; i < posts; i++) {
    const z = -24 + (i * 34) / posts;
    box(out, 'wall', [37.6, 0.77, z], [38.52, 3.26, z + 0.9], tint(light, 0.94));
  }
  if (tier === 'skyline') return;
  const n = tier === 'master' ? 26 : 11;
  for (let i = 0; i < n; i++) {
    const x = -32.8 + (61.6 * i) / n,
      z = -28.65 + (36.5 * i) / n;
    box(out, 'trim', [x, 7.64, -30.9], [x + 0.095, 11.04, -30.78], metal);
    box(out, 'trim', [-36.82, 7.8, z], [-36.68, 12.6, z + 0.097], metal);
  }
}
function build(out, tier) {
  foyer(out, tier);
  assembly(out, tier);
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
