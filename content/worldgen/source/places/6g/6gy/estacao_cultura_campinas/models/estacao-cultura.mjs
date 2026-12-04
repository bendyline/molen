import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  brick: { graph: 'brick_longformat', slot: 'wall', roughness: 0.86, metallic: 0 },
  stone: { graph: 'stone_limestone', slot: 'trim', roughness: 0.8, metallic: 0 },
  roof: { graph: 'tile_ceramic', slot: 'roof', roughness: 0.86, metallic: 0 },
  iron: { graph: 'metal_painted', slot: 'trim', roughness: 0.63, metallic: 0.11 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.89, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'old iron frame glazing',
    slot: 'window',
    roughness: 0.39,
    metallic: 0.08,
  },
};
const brick = [0.67, 0.53, 0.38],
  shadow = [0.49, 0.36, 0.27],
  light = [0.81, 0.69, 0.51],
  roof = [0.34, 0.34, 0.29];
const dark = [0.23, 0.28, 0.26],
  deck = [0.61, 0.56, 0.47],
  dial = [0.8, 0.77, 0.62];
function face(out, slot, p, c) {
  const n = normalFor(...p.slice(0, 3));
  if (p.length === 3)
    out.addTriangle(
      slot,
      'palette:#ffffff',
      p,
      n,
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      c,
    );
  else quad(out, slot, p, n, c);
}
function ring(x, z, w, length, y) {
  return [
    [x - w / 2, y, z + length / 2],
    [x + w / 2, y, z + length / 2],
    [x + w / 2, y, z - length / 2],
    [x - w / 2, y, z - length / 2],
  ];
}
function hipped(out, x, z, w, length, y, top) {
  loft(
    out,
    'roof',
    [ring(x, z, w, length, y), ring(x, z, Math.max(w * 0.18, w - length * 0.62), 0.8, top)],
    roof,
  );
}
function arched(out, x, y, z, w, h, detail) {
  const r = w * 0.5,
    spring = y + h - r;
  const n = detail === 2 ? 8 : 4;
  const p = (i, R, d) => [
    x + R * Math.cos((i * Math.PI) / n),
    spring + R * Math.sin((i * Math.PI) / n),
    z + d,
  ];
  face(
    out,
    'glass',
    [
      [x - r, y, z],
      [x + r, y, z],
      [x + r, spring, z],
      [x - r, spring, z],
    ],
    dark,
  );
  for (let i = 0; i < n; i++) {
    face(out, 'glass', [[x, spring, z], p(i, r, 0), p(i + 1, r, 0)], dark);
    face(
      out,
      'stone',
      [p(i, r, 0.03), p(i, r + 0.26, 0.06), p(i + 1, r + 0.26, 0.06), p(i + 1, r, 0.03)],
      light,
    );
  }
  box(out, 'stone', [x - r - 0.22, y - 0.16, z - 0.13], [x + r + 0.22, y + 0.08, z + 0.14], light);
  if (detail === 2)
    box(out, 'iron', [x - 0.047, y, z + 0.02], [x + 0.047, spring + 0.34, z + 0.085], shadow);
}
function clock(out, y, z, detail) {
  const n = detail === 2 ? 24 : 12;
  const p = (a, r, offset) => [r * Math.cos(a), y + r * Math.sin(a), z + offset];
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n;
    face(out, 'iron', [[0, y, z], p(a, 1.44, 0), p(b, 1.44, 0)], dark);
    face(out, 'stone', [[0, y, z + 0.02], p(a, 1.24, 0.02), p(b, 1.24, 0.02)], dial);
  }
  tube(out, 'iron', [0, y, z + 0.09], [-0.5, y + 0.44, z + 0.09], 0.047, dark, 5);
  tube(out, 'iron', [0, y, z + 0.09], [0.123, y + 0.82, z + 0.09], 0.042, dark, 5);
}
function station(out, detail) {
  box(out, 'base', [-55.2, 0, -12.5], [62.0, 0.71, 17.78], deck);
  box(out, 'brick', [-54.6, 0.7, -11.8], [60.3, 11.47, 12.91], brick);
  hipped(out, 2.8, 0.36, 116.6, 25.98, 11.47, 16.32);
  const rooms = [
    [-42, 16.7, 13.41],
    [40.8, 18.65, 13.29],
    [53.2, 12.8, 12.53],
  ];
  for (const [x, w, y] of rooms) {
    box(out, 'brick', [x - w / 2, 0.71, -12], [x + w / 2, y, 15.0], brick);
    box(
      out,
      'stone',
      [x - w / 2 - 0.15, y - 0.3, -12.1],
      [x + w / 2 + 0.15, y + 0.08, 15.23],
      light,
    );
    hipped(out, x, 1.45, w + 0.6, 27.5, y + 0.07, y + 5.24);
  }
  box(out, 'brick', [-8.8, 0.69, 5.75], [8.8, 24.71, 16.66], brick);
  box(out, 'stone', [-9.3, 15.7, 5.45], [9.3, 16.23, 17.0], light);
  box(out, 'stone', [-9.27, 24.25, 5.48], [9.27, 24.84, 17.0], light);
  hipped(out, 0, 11.18, 19.52, 13.5, 24.82, 31.0);
  box(out, 'stone', [-17.7, 5.79, 15.93], [17.7, 6.94, 21.45], light);
  box(out, 'roof', [-18.0, 6.81, 15.78], [18.0, 7.34, 21.81], roof);
  for (const x of [-15.7, -5.8, 5.8, 15.7])
    tube(out, 'iron', [x, 0.71, 20.42], [x, 5.83, 20.42], 0.19, shadow, detail === 2 ? 8 : 5);
  box(out, 'base', [-16.35, 0, 17.78], [16.35, 0.71, 21.65], deck);
  if (!detail) return;
  clock(out, 21.21, 16.713, detail);
  const cols = [-50.5, -45.2, -39.91, -34.25, -29.0, -23.8, -18.6, -13.4, 13.65, 19.0, 24.4, 29.86];
  for (const x of cols) {
    const faceZ = x < -33.1 ? 15.055 : 12.96;
    arched(out, x, 2.1, faceZ, 1.93, 3.58, detail);
    arched(out, x, 7.06, faceZ, 1.73, 3.02, detail);
  }
  for (const x of [35.42, 40.65, 45.9, 51.13, 56.29]) {
    arched(out, x, 2.08, 15.054, 1.92, 3.88, detail);
    arched(out, x, 7.82, 15.054, 1.75, 3.42, detail);
  }
  for (const x of [-5.45, 0, 5.45]) {
    arched(out, x, 0.71, 16.72, 2.9, 4.6, detail);
    arched(out, x, 9.7, 16.72, 2.45, 4.31, detail);
  }
  if (detail === 2)
    for (const x of [-8.25, 8.25]) {
      for (let i = 0; i < 7; i++) {
        const y = 7.77 + i * 2.2;
        box(out, 'stone', [x - 0.35, y, 16.61], [x + 0.35, y + 0.42, 16.88], light);
      }
    }
}
export function buildMaster(out) {
  station(out, 2);
}
export function buildDistrict(out) {
  station(out, 1);
}
export function buildSkyline(out) {
  station(out, 0);
}
