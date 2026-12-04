/** Prempeh II Jubilee Museum: ochre and red courthouses with carved-panel frontage. */
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  wall: { graph: 'earth_rammed', slot: 'wall', roughness: 0.91, metallic: 0 },
  coat: { graph: 'plaster_lime', slot: 'wall', roughness: 0.83, metallic: 0 },
  ground: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.96, metallic: 0 },
  roof: { graph: 'metal_corrugated', slot: 'roof', roughness: 0.69, metallic: 0.08 },
  trim: { graph: 'wood_painted_lap', slot: 'trim', roughness: 0.85, metallic: 0 },
  dark: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.76, metallic: 0 },
};
const yellow = [0.72, 0.52, 0.217],
  ochre = [0.776, 0.637, 0.344],
  brick = [0.489, 0.193, 0.128];
const oxide = [0.425, 0.146, 0.096],
  clay = [0.523, 0.274, 0.183],
  shade = [0.154, 0.131, 0.098],
  paving = [0.599, 0.509, 0.394];
const tint = (rgb, k) => rgb.map((v) => v * k);
const face = (out, slot, p, c) => quad(out, slot, p, normalFor(...p.slice(0, 3)), c);
const view = (out, slot, x, y, z, w, h, c) =>
  face(
    out,
    slot,
    [
      [x - w, y, z],
      [x + w, y, z],
      [x + w, y + h, z],
      [x - w, y + h, z],
    ],
    c,
  );
function roof(out, x, z, w, d, y, h, tier) {
  const ring = (a, b, Y) => [
    [x - a, Y, z + b],
    [x + a, Y, z + b],
    [x + a, Y, z - b],
    [x - a, Y, z - b],
  ];
  loft(out, 'roof', [ring(w, d, y), ring(w - d * 0.42, 0.16, y + h)], oxide);
  const n = tier === 'master' ? 35 : tier === 'district' ? 14 : 0;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    for (const s of [-1, 1]) {
      beam(
        out,
        'roof',
        [x + w * (2 * u - 1), y + 0.05, z + s * d],
        [x + (w - d * 0.42) * (2 * u - 1), y + h + 0.04, z + s * 0.16],
        0.055,
        0.062,
        tint(oxide, 0.87 + (i % 5) * 0.04),
      );
    }
  }
  box(
    out,
    'trim',
    [x - w, y - 0.08, z + d - 0.1],
    [x + w, y + 0.09, z + d + 0.025],
    tint(brick, 0.81),
  );
}
function ornament(out, cx, y, z, tier) {
  box(out, 'coat', [cx - 1.04, y, z - 0.07], [cx + 1.04, y + 1.61, z + 0.08], ochre);
  if (tier === 'skyline') {
    view(out, 'trim', cx, y + 0.47, z + 0.088, 0.54, 0.53, tint(clay, 0.96));
    return;
  }
  const p = (x, yy) => [cx + x, y + yy, z + 0.116];
  for (const w of [0.66, 0.44]) {
    const ring = [p(-w, 0.79), p(0, 0.79 + w * 0.79), p(w, 0.79), p(0, 0.79 - w * 0.79)];
    for (let i = 0; i < 4; i++)
      beam(
        out,
        'coat',
        ring[i],
        ring[(i + 1) % 4],
        0.079,
        0.088,
        tint(clay, w > 0.5 ? 0.94 : 0.78),
      );
  }
  if (tier === 'master')
    for (const k of [-1, 1]) {
      for (const h of [0.29, 1.29]) {
        view(out, 'trim', cx + k * 0.71, y + h, z + 0.093, 0.11, 0.08, tint(clay, 0.88));
      }
    }
}
function hall(out, tier) {
  box(out, 'ground', [-13.12, 0, -10.8], [14.15, 0.25, 14.7], paving);
  box(out, 'wall', [-12.3, 0.25, -8.8], [12.31, 4.32, 5.1], yellow);
  box(out, 'wall', [-12.32, 0.26, 5.04], [12.31, 1.12, 5.18], brick);
  box(out, 'coat', [-12.35, 3.75, 5.04], [12.35, 4.19, 5.23], tint(brick, 0.96));
  roof(out, 0, -1.85, 12.91, 7.48, 4.24, 2.93, tier);
  for (const x of [-9.85, -6.09, -2.33, 1.43]) {
    ornament(out, x, 1.53, 5.19, tier);
    view(out, 'coat', x, 3.23, 5.22, 1.03, 0.16, tint(brick, 0.87));
  }
  for (const x of [-12.31, -8.02, -4.27, -0.51, 3.26, 12.15])
    box(out, 'coat', [x - 0.115, 1.11, 5.07], [x + 0.115, 3.76, 5.29], tint(brick, 0.95));
  for (const x of [-8.7, -3.6, 2.8, 8.9]) {
    box(out, 'trim', [x - 0.65, 2.05, -8.97], [x + 0.65, 3.44, -8.76], oxide);
    box(out, 'dark', [x - 0.48, 2.16, -8.99], [x + 0.48, 3.31, -8.9], shade);
  }
  box(out, 'coat', [-12.65, 0.25, 5.16], [-8.33, 3.03, 10.7], tint(yellow, 0.91));
  box(out, 'wall', [-12.65, 0.25, 5.2], [-8.34, 0.97, 10.7], brick);
  roof(out, -10.49, 7.83, 2.43, 3.3, 3.08, 1.45, 'skyline');
  box(out, 'ground', [-8.34, 0.25, 5.54], [4.45, 0.43, 13.9], tint(paving, 0.94));
}
function portico(out, tier) {
  box(out, 'ground', [4.43, 0.24, 4.93], [12.34, 0.59, 10.7], tint(paving, 1.05));
  for (let i = 0; i < 3; i++) {
    const z = 10.47 + i * 0.27;
    box(out, 'ground', [4.47, 0.24, z], [12.34, 0.6 - 0.1 * i, z + 0.27], tint(paving, 0.96));
  }
  for (const x of [4.75, 11.98]) {
    box(out, 'wall', [x - 0.31, 0.59, 9.7], [x + 0.31, 3.8, 10.33], brick);
    box(out, 'coat', [x - 0.39, 0.58, 9.62], [x + 0.39, 0.84, 10.39], ochre);
    box(out, 'coat', [x - 0.39, 3.43, 9.61], [x + 0.39, 3.68, 10.4], ochre);
  }
  for (const x of [6.12, 10.6])
    box(out, 'coat', [x - 0.16, 0.52, 5.11], [x + 0.16, 3.77, 5.35], tint(brick, 0.91));
  box(out, 'trim', [6.45, 0.56, 5.13], [10.28, 3.48, 5.33], oxide);
  box(out, 'dark', [6.63, 0.59, 5.34], [10.1, 3.34, 5.41], shade);
  box(out, 'coat', [4.46, 3.61, 4.65], [12.29, 4.18, 10.52], ochre);
  roof(out, 8.39, 7.3, 4.29, 3.6, 4.16, 2.11, tier === 'master' ? 'district' : 'skyline');
}
function build(out, tier) {
  hall(out, tier);
  portico(out, tier);
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
