/** Grande Bibliothèque exterior with its translucent pale wall and visible wooden rooms. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { graph: 'concrete_panel', slot: 'foundation', roughness: 0.83, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.86, metallic: 0 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.54, metallic: 0.25 },
  timber: { graph: 'wood_vertical', slot: 'wall', roughness: 0.73, metallic: 0 },
  paleGlass: {
    localRef: 'palette:#ffffff',
    name: 'frosted pale glazed screen',
    slot: 'window',
    roughness: 0.53,
    metallic: 0.04,
  },
  clearGlass: {
    localRef: 'palette:#ffffff',
    name: 'clear stair and atrium glazing',
    slot: 'window',
    roughness: 0.23,
    metallic: 0.04,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.47],
    doubleSided: true,
  },
};
const frost = [0.57, 0.67, 0.65];
const green = [0.47, 0.59, 0.575];
const clear = [0.4, 0.56, 0.59];
const timber = [0.64, 0.46, 0.3];
const gray = [0.47, 0.48, 0.45];
const trim = [0.47, 0.53, 0.51];
const roof = [0.4, 0.45, 0.44];

function pane(out, slot, a, b, y0, y1, tint) {
  const points = [
    [b[0], y0, b[1]],
    [a[0], y0, a[1]],
    [a[0], y1, a[1]],
    [b[0], y1, b[1]],
  ];
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}

function glazedBlock(out, level, bounds, y0, y1, sidePatterns) {
  const [x0, z0, x1, z1] = bounds;
  box(out, 'base', [x0, 0, z0], [x1, y0, z1], gray);
  box(out, 'roof', [x0, y1, z0], [x1, y1 + 0.75, z1], roof);
  const ring = [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
  for (let i = 0; i < 4; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % 4]];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const count = Math.max(
      2,
      Math.round(length / (level === 'master' ? 2.6 : level === 'district' ? 5 : 12)),
    );
    const line = (t, o = 0) => [
      a[0] + (b[0] - a[0]) * t + ((b[1] - a[1]) * o) / length,
      a[1] + (b[1] - a[1]) * t - ((b[0] - a[0]) * o) / length,
    ];
    for (let j = 0; j < count; j++) {
      const transparent = sidePatterns[i](j / count);
      const tints = [frost, [0.6, 0.68, 0.65], green, frost, [0.54, 0.64, 0.62]];
      pane(
        out,
        transparent ? 'clearGlass' : 'paleGlass',
        line(j / count),
        line((j + 1) / count),
        y0,
        y1,
        transparent ? clear : tints[(i + j) % tints.length],
      );
      if (level !== 'skyline' || j % 2 === 0)
        pane(out, 'frame', line(j / count, 0.035), line((j + 0.045) / count, 0.035), y0, y1, trim);
    }
    for (const h of [6.2, 11.85, 17.7, 23.4, 28.1].filter((h) => h > y0 && h < y1)) {
      pane(out, 'frame', line(0, 0.055), line(1, 0.055), h - 0.07, h + 0.07, trim);
    }
  }
}
function build(out, level) {
  const block = (slot, x0, y0, z0, x1, y1, z1, tint) =>
    box(out, slot, [x0, y0, z0], [x1, y1, z1], tint);
  glazedBlock(out, level, [-39, -31, 39, 26], 0.7, 29.1, [
    (t) => t > 0.57,
    (t) => t > 0.58,
    (t) => t > 0.17 && t < 0.57,
    (t) => t < 0.21,
  ]);
  glazedBlock(out, level, [-39, 25, -12, 35], 0.65, 13.3, [
    () => false,
    () => true,
    () => true,
    () => false,
  ]);
  glazedBlock(out, level, [-32, -41, 19, -30], 0.7, 15.5, [
    () => false,
    () => false,
    () => false,
    () => false,
  ]);
  block('timber', -9, 1.2, -18, 22, 16, 20, timber);
  block('timber', -22, 11, -13, 12, 23.2, 19, [0.68, 0.507, 0.35]);
  for (const h of [4.6, 8.8, 12.2, 16.05, 20.1, 23.2]) {
    block('frame', -20, h, 17.7, 20, h + 0.3, 22.3, trim);
  }
  block('base', -15, 0.1, 25, 13, 0.5, 31.2, gray);
  block('frame', -16, 4.75, 25, 15, 5.08, 31, trim);
  block('clearGlass', -4, 0.5, 26.03, 10, 4.75, 26.2, clear);
  const columns = level === 'master' ? 6 : 4;
  for (let i = 0; i < columns; i++) {
    const x = -15.5 + (29.8 * i) / (columns - 1);
    block('frame', x - 0.18, 0.45, 30.35, x + 0.18, 4.8, 30.76, trim);
  }
  block('roof', -28, 29.25, -20, 15, 30.9, -14, roof);
  block('frame', 20, 29.2, -17, 29, 30.32, -7, trim);
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
