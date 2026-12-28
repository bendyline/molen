/** A general brick civic facade on the small mapped museum candidate. */
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.91 },
  brick: { graph: 'brick', slot: 'wall', metallic: 0, roughness: 0.9 },
  roof: { graph: 'concrete_plain', slot: 'roof', metallic: 0, roughness: 0.88 },
  trim: { graph: 'stone_limestone', slot: 'trim', metallic: 0, roughness: 0.85 },
  glass: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    name: 'shaded gallery lights',
    metallic: 0.12,
    roughness: 0.45,
  },
  door: {
    localRef: 'palette:#ffffff',
    slot: 'door',
    name: 'timber door and rails',
    metallic: 0,
    roughness: 0.8,
  },
};
const red = [0.66, 0.41, 0.335],
  rust = [0.565, 0.31, 0.25],
  clay = [0.725, 0.48, 0.38],
  lintel = [0.8, 0.73, 0.62],
  dark = [0.295, 0.335, 0.35],
  oak = [0.32, 0.226, 0.174],
  stone = [0.59, 0.555, 0.49];
// Rounded opening. Its brick arch closes against the wall and the dark transom.
function entrance(out, level) {
  const steps = level === 2 ? 18 : 10;
  const r = 1.45,
    R = 1.82,
    y = 2.83,
    back = 9.66,
    front = 10.19;
  const point = (a, d, z) => [Math.cos(a) * d, y + Math.sin(a) * d, z];
  for (let i = 0; i < steps; i++) {
    const a = (i * Math.PI) / steps,
      b = ((i + 1) * Math.PI) / steps,
      mid = (a + b) / 2;
    const key = i % 2 === 0 ? clay : red;
    quad(
      out,
      'brick',
      [point(a, r, front), point(a, R, front), point(b, R, front), point(b, r, front)],
      [0, 0, 1],
      key,
    );
    quad(
      out,
      'brick',
      [point(a, R, front), point(a, R, back), point(b, R, back), point(b, R, front)],
      [Math.cos(mid), Math.sin(mid), 0],
      key,
    );
    quad(
      out,
      'brick',
      [point(a, r, back), point(a, r, front), point(b, r, front), point(b, r, back)],
      [-Math.cos(mid), -Math.sin(mid), 0],
      rust,
    );
    out.addTriangle(
      'glass',
      'palette:#ffffff',
      [[0, y, 9.74], point(a, r, 9.74), point(b, r, 9.74)],
      [0, 0, 1],
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      dark,
    );
  }
  for (const s of [-1, 1]) {
    const x = s * 1.635;
    box(out, 'brick', [x - 0.185, 0.3, 9.65], [x + 0.185, 2.83, 10.19], red);
    box(out, 'trim', [x - 0.255, 2.61, 9.645], [x + 0.255, 2.805, 10.26], lintel);
  }
  box(out, 'door', [-1.45, 0.32, 9.645], [1.45, 2.83, 9.745], oak);
  if (level === 2)
    for (const x of [-0.69, 0.69]) {
      box(out, 'glass', [x - 0.516, 1.19, 9.73], [x + 0.516, 2.5, 9.81], dark);
      box(out, 'door', [x - 0.035, 1.17, 9.8], [x + 0.035, 2.53, 9.858], oak);
      box(out, 'trim', [x - 0.04, 0.82, 9.73], [x + 0.04, 1.12, 9.835], lintel);
    }
}
function build(out, level) {
  const block = (slot, x, y, z, X, Y, Z, c) => box(out, slot, [x, y, z], [X, Y, Z], c);
  block('base', -6.29, 0, -10.42, 6.29, 0.32, 9.78, stone);
  block('brick', -6.05, 0.32, -10.22, 6.05, 8.19, 9.68, red);
  block('roof', -6.24, 8.19, -10.41, 6.24, 8.45, 9.89, lintel);
  block('brick', -2.25, 8.45, 8.34, 2.25, 9.12, 9.8, rust);
  block('trim', -2.38, 9.12, 8.24, 2.38, 9.31, 9.91, lintel);
  block('base', -2.23, 0, 9.78, 2.23, 0.16, 10.44, stone);
  block('base', -2.12, 0.16, 9.78, 2.12, 0.32, 10.15, lintel);
  entrance(out, level);
  for (const s of [-1, 1]) {
    for (const ax of [2.14, 5.76]) {
      const x = s * ax;
      block('brick', x - 0.19, 0.32, 9.6, x + 0.19, 8.19, 9.96, rust);
    }
    for (const y of [1.39, 5.29]) {
      const x = s * 3.95;
      block('glass', x - 0.84, y, 9.656, x + 0.84, y + 1.84, 9.74, dark);
      block('trim', x - 0.95, y - 0.17, 9.63, x + 0.95, y, 9.855, lintel);
      block('brick', x - 0.98, y + 1.84, 9.62, x + 0.98, y + 2.1, 9.81, rust);
      if (level > 0) block('door', x - 0.05, y + 0.01, 9.725, x + 0.05, y + 1.83, 9.8, oak);
    }
  }
  block('glass', -1.31, 5.4, 9.64, 1.31, 7.09, 9.75, dark);
  if (level > 0) {
    for (const x of [-0.44, 0.44])
      block('trim', x - 0.056, 5.38, 9.74, x + 0.056, 7.13, 9.805, lintel);
    block('trim', -1.49, 5.19, 9.635, 1.49, 5.4, 9.89, lintel);
    block('trim', -1.5, 7.09, 9.636, 1.5, 7.29, 9.9, lintel);
    block('brick', -6.12, 4.18, -10.29, 6.12, 4.39, 9.732, rust);
    for (const s of [-1, 1]) {
      for (let j = -2; j <= 2; j++) {
        const z = 3.68 * j - 0.27;
        for (const y of [1.79, 5.63]) {
          const side = (slot, a, b, z1, z2, Y, H, c) =>
            block(slot, s === 1 ? a : -b, Y, z1, s === 1 ? b : -a, Y + H, z2, c);
          side('glass', 6.028, 6.105, z - 0.82, z + 0.82, y, 1.4, dark);
          side('trim', 6.025, 6.2, z - 0.92, z + 0.92, y - 0.15, 0.15, lintel);
          if (level === 2) {
            side('brick', 6.03, 6.16, z - 0.94, z + 0.94, y + 1.4, 0.22, clay);
            side('door', 6.09, 6.158, z - 0.042, z + 0.042, y + 0.03, 1.34, oak);
          }
        }
      }
    }
    for (const x of [-3.8, 0, 3.8])
      for (const y of [1.78, 5.59]) {
        block('glass', x - 0.835, y, -10.28, x + 0.835, y + 1.4, -10.196, dark);
        block('trim', x - 0.96, y - 0.16, -10.37, x + 0.96, y, -10.198, lintel);
      }
    if (level === 2) {
      for (const s of [-1, 1])
        for (let j = -2; j <= 3; j++) {
          const x = s * 6.08,
            z = 3.68 * j - 2.11;
          block('brick', x - 0.092, 0.32, z - 0.155, x + 0.092, 8.19, z + 0.155, rust);
        }
      for (const y of [7.61, 7.89]) block('brick', -6.16, y, -10.34, 6.16, y + 0.14, 9.83, clay);
    }
  }
}
export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
