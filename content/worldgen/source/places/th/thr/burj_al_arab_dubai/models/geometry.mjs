import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  membrane: { graph: 'membrane', slot: 'wall', roughness: 0.83, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.67, metallic: 0.21 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'blue hotel glazing',
    slot: 'window',
    roughness: 0.24,
    metallic: 0.17,
  },
  base: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.92, metallic: 0 },
  deck: { graph: 'concrete_plain', slot: 'roof', roughness: 0.8, metallic: 0 },
};

const fabric = [0.81, 0.81, 0.74];
const white = [0.8, 0.82, 0.79];
const blue = [0.17, 0.36, 0.46];
const deep = [0.12, 0.27, 0.33];
const ivory = [0.62, 0.57, 0.46];
const landing = [0.26, 0.43, 0.32];
const tiers = [
  [3, 42, 20, -33],
  [20, 43, 24.7, -33],
  [51, 43, 26, -33],
  [81, 40.7, 27.5, -33],
  [111, 35.5, 27.8, -32],
  [141, 29.8, 25.1, -31],
  [168, 22.4, 20.5, -28],
  [191, 15.2, 15.3, -23],
  [211, 9.8, 10.2, -17],
  [228, 4.1, 5.1, -11],
  [242, 1.8, 1.4, -7],
];

function front(t, [y, half, peak]) {
  return [t * half, y, peak * (0.65 + 0.35 * (1 - t * t))];
}

function face(out, slot, points, direction, color) {
  const normal = normalFor(...points.slice(0, 3));
  const p = normal.reduce((n, v, i) => n + v * direction[i], 0) > 0 ? points : points.toReversed();
  quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}

function sails(out, segments, detail) {
  for (let row = 0; row < tiers.length - 1; row++) {
    const a = tiers[row];
    const b = tiers[row + 1];
    for (let i = 0; i < segments; i++) {
      const u0 = -1 + (i * 2) / segments;
      const u1 = -1 + ((i + 1) * 2) / segments;
      const color = fabric.map((v) => v * (0.94 + ((i * 3 + row) % 4) * 0.024));
      face(
        out,
        'membrane',
        [front(u0, a), front(u1, a), front(u1, b), front(u0, b)],
        [0, 0, 1],
        color,
      );
    }
    for (const side of [-1, 1]) {
      const p = front(side, a);
      const q = front(side, b);
      const rear = row < 6 ? side * 11.5 : side * 6;
      const rearNext = row + 1 < 6 ? side * 11.5 : side * 6;
      const r = [rear, a[0], a[3]];
      const s = [rearNext, b[0], b[3]];
      face(out, 'glass', [r, p, q, s], [side, 0, 0], row % 2 === 0 ? blue : deep);
      tube(out, 'steel', p, q, detail ? 1.25 : 1.7, white, 6);
      if (detail) {
        for (let j = 1; j < 6; j++) {
          const t = j / 6;
          const at = (start, end) => start.map((v, i) => v + (end[i] - v) * t);
          const rails = [at(r, s), at(p, q)].map(([x, y, z]) => [x + side * 0.17, y, z]);
          tube(out, 'steel', ...rails, 0.22, white, 4);
        }
      }
      if (row % 2 === 0 && row < 8) {
        const railStart = p.map((v, i) => v + [side * 0.6, 0, 0][i]);
        const railEnd = s.map((v, i) => v + [side * 0.6, 0, 0][i]);
        tube(out, 'steel', railStart, railEnd, 1.0, white, 6);
      }
    }
  }
}

function hotel(out, segments, detail) {
  box(out, 'base', [-43, 0, -32], [43, 3.1, 28], ivory);
  box(out, 'glass', [-11.5, 2.8, -34], [11.5, 170, 2.2], deep);
  box(out, 'steel', [-7, 170, -27], [7, 202, 1.8], white);
  box(out, 'steel', [-3.8, 196, -12], [3.8, 244, 1.7], white);
  sails(out, segments, detail);
  profile(
    out,
    [
      [232, 2.05, 2.05, 'steel', white],
      [283, 1.1, 1.1, 'steel', white],
      [321, 0.22, 0.22, 'steel', white],
    ],
    8,
    [0, -5],
  );
  profile(
    out,
    [
      [191, 14.3, 5.1, 'steel', white],
      [192.5, 17.3, 6.4, 'glass', blue],
      [197, 17.3, 6.4, 'glass', blue],
      [199, 16.4, 5.85, 'steel', white],
    ],
    16,
    [0, -36],
  );
  profile(
    out,
    [
      [204.8, 8.4, 8.4, 'steel', white],
      [207.6, 13.2, 13.2, 'steel', white],
      [209, 13.2, 13.2, 'deck', landing],
    ],
    detail ? 28 : 12,
    [-14, -22],
  );
  tube(out, 'steel', [-4, 194, -15], [-14, 206, -22], 1.15, white, 8);
}

export const buildSkyline = (out) => hotel(out, 4, false);
export const buildDistrict = (out) => hotel(out, 12, false);
export const buildMaster = (out) => hotel(out, 28, true);
