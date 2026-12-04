/** Three stepped glass office blocks over the east-facing court podium. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.82 },
  green: { slot: 'roof', graph: 'membrane', roughness: 0.96 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.38, roughness: 0.43 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Muted double-skin curtain wall',
    metallic: 0.29,
    roughness: 0.34,
  },
};
const concrete = rgb('bbc1ba');
const silver = rgb('d4dbd8');
const dark = rgb('526c75');
const glass = rgb('839fa8');
const bands = ['82a0a9', '89a5ac', '75929c', '73949d'].map(rgb);
const leaf = ['617949', '7e8958', '567449'].map(rgb);

function windowWall(out, x0, x1, y0, y1, z, columns, floors, detail) {
  box(out, 'glass', [x0, y0, z - 0.16], [x1, y1, z + 0.16], glass);
  for (let k = 0; k < floors; k++) {
    const y = y0 + ((y1 - y0) * k) / floors;
    box(out, 'metal', [x0, y, z - 0.23], [x1, y + 0.21, z + 0.23], silver);
  }
  for (let i = 0; i <= columns; i++) {
    const x = x0 + ((x1 - x0) * i) / columns;
    box(out, 'metal', [x - 0.1, y0, z - 0.26], [x + 0.1, y1, z + 0.26], silver);
    if (detail >= 2 && i < columns && i % 3 === 1) {
      const right = x + (x1 - x0) / columns;
      box(
        out,
        'glass',
        [x + 0.18, y0 + 0.55, z - 0.2],
        [right - 0.16, y1 - 0.44, z + 0.2],
        bands[i % 4],
      );
    }
  }
}

function terrace(out, x0, x1, y, z0, z1, detail, i) {
  if (x1 - x0 < 4) return;
  box(out, 'wall', [x0, y - 0.28, z0], [x1, y + 0.22, z1], silver);
  box(out, 'green', [x0 + 1.0, y + 0.22, z0 + 1.4], [x1 - 0.7, y + 0.43, z1 - 1.5], leaf[i % 3]);
  box(out, 'metal', [x0 + 0.18, y + 0.21, z1 - 0.14], [x1 - 0.18, y + 1.15, z1 + 0.07], concrete);
  for (let k = 0; k < detail * 4; k++) {
    const x = x0 + 2.1 + ((x1 - x0 - 4.4) * k) / Math.max(1, detail * 4 - 1);
    const z = z0 + 4 + (k % 3) * 2.5;
    box(out, 'wall', [x - 0.18, y + 0.41, z - 0.17], [x + 0.18, y + 1.65, z + 0.17], concrete);
    box(out, 'green', [x - 0.87, y + 1.52, z - 0.8], [x + 0.78, y + 3.03, z + 0.83], leaf[k % 3]);
  }
}

const tiers = [
  [-62, 48, 30, 76],
  [-53, 31, 76, 121],
  [-44, 13, 121, 160],
];
function courthouse(out, detail) {
  box(out, 'wall', [-80, -0.4, -32], [82, 1.05, 29.1], concrete);
  box(out, 'glass', [-77.5, 1, -29.3], [77.8, 28.95, 26.9], dark);
  box(out, 'wall', [-76.8, 15.5, -29.75], [78.1, 17.15, 27.2], concrete);
  box(out, 'metal', [-79, 27.25, -30.2], [79, 30, 28.5], silver);
  box(out, 'wall', [-44.5, 1.01, -43.5], [64, 24.9, -27.4], concrete);
  box(out, 'metal', [-37.5, 10.1, 26.75], [18, 10.65, 34.2], silver);
  box(out, 'glass', [-29.1, 1.1, 26.8], [17.2, 11.5, 27.3], rgb('374f56'));
  for (const x of [-34, -16, 2, 16])
    beam(out, 'metal', [x, 0.92, 32.6], [x, 10.5, 32.6], 0.31, 0.31, silver);
  const podiumBays = [2, 21, 44, 59][detail];
  windowWall(out, -76.7, 77.2, 1.4, 15.5, 26.92, podiumBays, [1, 2, 3, 4][detail], detail);
  windowWall(out, -76.7, 77.2, 17.16, 27.4, 26.95, podiumBays, [1, 2, 3, 4][detail], detail);
  for (let i = 0; i < tiers.length; i++) {
    const [x0, x1, y0, y1] = tiers[i];
    box(out, 'glass', [x0, y0, -11], [x1, y1, 11], glass);
    box(out, 'metal', [x0 - 0.29, y0, -11.35], [x1 + 0.27, y0 + 1.25, 11.3], silver);
    box(out, 'metal', [x0 - 0.29, y1 - 1.1, -11.35], [x1 + 0.27, y1, 11.3], silver);
    const floors = [1, 6, 11, 12][detail];
    const bays = Math.max(1, [4, 11, 27, 34][detail] - 2 * i);
    windowWall(out, x0 + 0.07, x1 - 0.07, y0 + 1.5, y1 - 1.22, 11.1, bays, floors, detail);
    windowWall(out, x0 + 0.07, x1 - 0.07, y0 + 1.5, y1 - 1.22, -11.09, bays, floors, detail);
    if (i < 2) terrace(out, tiers[i + 1][1] + 0.3, x1 - 0.15, y1, -10.4, 10.9, detail, i);
    if (detail) {
      box(out, 'glass', [x0 - 0.45, y0 + 1.5, -8.7], [x0 + 0.17, y1 - 1.1, 9.7], dark);
      for (const z of [-7.5, -3.4, 1.5, 6.2])
        beam(out, 'metal', [x0 - 0.33, y0 + 1.4, z], [x0 - 0.32, y1 - 0.8, z], 0.21, 0.21, silver);
    }
  }
  terrace(out, 49, 77, 29.8, -10, 25, detail, 2);
  terrace(out, -76, -63, 29.8, -23, 25, detail, 1);
  box(out, 'glass', [-43.8, 29.5, -13.2], [-40, 155, -10.65], dark);
  for (const x of [-44.3, -40.1])
    beam(out, 'metal', [x, 30, -13.25], [x, 159.2, -13.25], 0.31, 0.29, silver);
}

export const buildSkyline = (out) => courthouse(out, 0);
export const buildDistrict = (out) => courthouse(out, 1);
export const buildStreet = (out) => courthouse(out, 2);
export const buildCloseup = (out) => courthouse(out, 3);
