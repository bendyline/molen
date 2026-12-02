import {
  abox,
  facade,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.88 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.78 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.73 },
  stone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.89 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24 },
};
const bright = rgb('ded6c3');
const stucco = rgb('d3ccb8');
const pale = rgb('c6c0ae');
const stone = rgb('a4977f');
const grade = rgb('a6a292');
const dark = rgb('828980');
const glass = ['62797e', '56777a', '627c80', '74868a'].map(rgb);
const zinc = rgb('a3a6a0');

function make(out, detail) {
  const box = (slot, x0, y0, z0, x1, y1, z1, color) =>
    abox(out, slot, [x0, y0, z0], [x1, y1, z1], color);
  box('base', -42.61, 0, -20.57, 42.61, 0.52, 18.1, grade);
  box('base', -32.7, 0, -28.85, 36.21, 0.43, -12.53, grade);
  box('wall', -41.99, 0.49, -18.47, 41.98, 11.55, 14.2, pale);
  box('roof', -42.43, 11.38, -19.11, 42.48, 12.01, 14.63, zinc);
  box('wall', -41.15, 11.69, -18.37, 41.33, 12.76, 13.67, stucco);
  box('wall', -42.02, 12.65, -18.96, 42.23, 13.26, 14.5, bright);
  box('glass', -37.1, 1.01, 13.55, 38.52, 3.85, 14.29, glass[2]);
  box('glass', -40.82, 1.17, -18.67, 38.01, 3.89, -18.4, glass[1]);
  box('wall', 13.22, 0.4, -24.3, 39.87, 5.1, -15.91, stucco);
  box('glass', 13.62, 1.18, -24.53, 39.25, 4.84, -24.2, glass[1]);
  box('roof', 12.75, 5.02, -24.72, 40.28, 5.64, -15.3, zinc);
  box('glass', -11.78, 0.5, 13.04, 13.23, 7.25, 17.23, glass[0]);
  box('stone', -12.5, 0.48, 13.7, -11.58, 7.9, 17.24, stone);
  box('stone', 13.03, 0.48, 13.7, 13.93, 7.9, 17.24, stone);
  box('wall', -12.55, 7.07, 13.59, 13.93, 9.57, 17.47, bright);

  const outline = [
    [-15.36, 16.16],
    [15.75, 16.16],
    [16.2, 23.21],
    [12.8, 25.2],
    [-12.56, 25.2],
    [-16.12, 23.21],
  ];
  const mid = [0, 7.68, 20.7],
    bottom = [0, 6.95, 20.7];
  for (const [i, [x, z]] of outline.entries()) {
    const [x1, z1] = outline[(i + 1) % outline.length];
    tri(out, 'roof', mid, [x1, 7.68, z1], [x, 7.68, z], zinc);
    tri(out, 'wall', bottom, [x, 6.95, z], [x1, 6.95, z1], bright);
    quad4(out, 'wall', [x, 6.95, z], [x, 7.68, z], [x1, 7.68, z1], [x1, 6.95, z1], bright);
  }
  box('base', -16.45, 0, 13.69, 16.55, 0.53, 25.46, grade);
  for (const x of [-13.53, 13.85]) {
    box('stone', x - 0.57, 0.5, 21.32, x + 0.59, 7.08, 22.57, stone);
    box('stone', x - 0.71, 0.51, 21.21, x + 0.74, 1.1, 22.69, pale);
  }
  for (const z of [-18.48, 14.22]) {
    const side = Math.sign(z),
      F = facade([0, z], [side, 0]);
    const panes = detail === 0 ? 12 : detail === 1 ? 22 : 34;
    const pitch = 77.3 / panes;
    for (const y of [4.62, 7.92, 10.63]) {
      const panelHeight = y > 10 ? 1.18 : 2.32;
      for (let i = 0; i < panes; i++) {
        const start = -38.75 + i * pitch,
          end = start + pitch;
        const gap = detail === 0 ? 0.36 : 0.2;
        const v0 = y - 0.06,
          v1 = y + panelHeight;
        quad4(
          out,
          'glass',
          F.P(start + gap, v0, 0.075),
          F.P(end - gap, v0, 0.075),
          F.P(end - gap, v1, 0.075),
          F.P(start + gap, v1, 0.075),
          glass[i % 4],
        );
      }
    }
    for (const y of [4.4, 7.68, 10.42]) {
      box('wall', -41.4, y, z - 0.13, 41.47, y + 0.23, z + 0.18, bright);
    }
  }
  for (const x of [-10.84, -7.66, -4.42, -1.57, 1.53, 4.58, 7.81, 10.93]) {
    box('stone', x - 0.1, 0.54, 17.09, x + 0.1, 6.9, 17.36, stone);
  }
  if (detail < 2) return;
  for (const x of [-39, -34, -29, -24, -19, 19, 24, 29, 34, 39]) {
    box('stone', x, 0.62, 14.14, x + 0.14, 3.87, 14.38, dark);
  }
  const terrace = facade([0, -24.57], [-1, 0]);
  for (const u of [-37, -31, -25, -19, -13]) {
    quad4(
      out,
      'stone',
      terrace.P(u, 1.3, 0.01),
      terrace.P(u + 0.13, 1.3, 0.01),
      terrace.P(u + 0.13, 4.6, 0.01),
      terrace.P(u, 4.6, 0.01),
      bright,
    );
  }
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildMaster = (out) => make(out, 2);
