/** Reforma forecourt, concrete frame and recessed glazed lobby. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  prism,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.84 },
  podium: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.89 },
  steel: { graph: 'metal_painted', slot: 'trim', metallic: 0.32, roughness: 0.57 },
  roof: { graph: 'membrane', slot: 'roof', metallic: 0, roughness: 0.84 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'recessed lobby glass',
    slot: 'window',
    metallic: 0.15,
    roughness: 0.25,
  },
};
const tau = 2 * Math.PI;
const pale = [0.72, 0.66, 0.56],
  stone = [0.62, 0.58, 0.5],
  ground = [0.53, 0.51, 0.46];
const steel = [0.39, 0.42, 0.38],
  glass = [0.13, 0.22, 0.23];
const membrane = [0.56, 0.55, 0.51];
const tint = (color, t) => color.map((x) => x * t);
function face(out, name, points, dir, color) {
  const n = normalFor(...points.slice(0, 3));
  const oriented =
    n.reduce((sum, x, i) => sum + x * dir[i], 0) >= 0 ? points : [...points].reverse();
  quad(out, name, oriented, normalFor(...oriented.slice(0, 3)), color);
}
function column(out, x, z, sides) {
  for (let i = 0; i < sides; i++) {
    const a = (i * tau) / sides,
      b = ((i + 1) * tau) / sides,
      m = (a + b) / 2;
    const at = (theta, y, r) => [x + r * Math.cos(theta), y, z + r * Math.sin(theta)];
    face(
      out,
      'concrete',
      [at(a, 5, 2.62), at(b, 5, 2.62), at(b, 22, 2.32), at(a, 22, 2.32)],
      [Math.cos(m), 0, Math.sin(m)],
      tint(pale, 0.96 + 0.035 * (i % 4)),
    );
  }
}
function lobby(out, panels, bars) {
  for (let i = 0; i < panels; i++) {
    const x0 = -43.5 + (i * 87) / panels,
      x1 = -43.5 + ((i + 1) * 87) / panels;
    const z0 = 23.1 + 3.8 * (1 - Math.pow(x0 / 43.5, 2)),
      z1 = 23.1 + 3.8 * (1 - Math.pow(x1 / 43.5, 2));
    for (let j = 0; j < 3; j++) {
      const y0 = 5.25 + j * 4.45,
        y1 = y0 + 4.45;
      face(
        out,
        'glass',
        [
          [x0, y0, z0],
          [x1, y0, z1],
          [x1, y1, z1],
          [x0, y1, z0],
        ],
        [0, 0, 1],
        tint(glass, 0.82 + 0.081 * ((i + j * 3) % 6)),
      );
      if (bars) {
        face(
          out,
          'steel',
          [
            [x0, y0, z0 + 0.06],
            [x1, y0, z1 + 0.06],
            [x1, y0 + 0.14, z1 + 0.06],
            [x0, y0 + 0.14, z0 + 0.06],
          ],
          [0, 0, 1],
          steel,
        );
        face(
          out,
          'steel',
          [
            [x0, y0, z0 + 0.08],
            [x0 + 0.11, y0, z0 + 0.08],
            [x0 + 0.11, y1, z0 + 0.08],
            [x0, y1, z0 + 0.08],
          ],
          [0, 0, 1],
          steel,
        );
      }
    }
  }
}
function portico(out, segments, details) {
  for (let i = 0; i < segments; i++) {
    const a = -50 + (i * 100) / segments,
      b = -50 + ((i + 1) * 100) / segments;
    const end = (x) => 35.2 + 5.4 * (1 - Math.pow(x / 50, 2));
    const peak = (x) => 24.2 + 1.7 * (1 - Math.pow(x / 50, 2));
    const za = end(a),
      zb = end(b),
      ya = peak(a),
      yb = peak(b);
    const soffitA = [a, 21.15, za - 1.1],
      soffitB = [b, 21.15, zb - 1.1];
    face(
      out,
      'concrete',
      [[a, ya, za], [b, yb, zb], soffitB, soffitA],
      [0, 0, 1],
      tint(pale, 0.985 + 0.009 * (i % 4)),
    );
    face(
      out,
      'concrete',
      [soffitA, soffitB, [b, 21.15, za - 4.2], [a, 21.15, za - 4.2]],
      [0, -1, 0],
      stone,
    );
    face(
      out,
      'roof',
      [
        [a, ya, za],
        [b, yb, zb],
        [b, 23.75, 20],
        [a, 23.75, 20],
      ],
      [0, 1, 0],
      membrane,
    );
    if (details) {
      const mid = (a + b) / 2,
        front = (za + zb) / 2 - 2.0;
      const lower = [
        [mid - 0.12, 20.2, 23.8],
        [mid + 0.12, 20.2, 23.8],
        [mid + 0.12, 20.2, front],
        [mid - 0.12, 20.2, front],
      ];
      face(out, 'steel', lower, [0, -1, 0], steel);
      for (let j = 0; j < 4; j++) {
        const z0 = 23.8 + (j * (front - 23.8)) / 4,
          z1 = z0 + (front - 23.8) / 4;
        const low = j % 2 ? 20.4 : 21.0,
          high = j % 2 ? 21.0 : 20.4;
        face(
          out,
          'steel',
          [
            [mid, low, z0],
            [mid, high, z1],
            [mid, high + 0.16, z1],
            [mid, low + 0.16, z0],
          ],
          [1, 0, 0],
          steel,
        );
      }
    }
  }
}
function build(out, scale) {
  const detail = scale !== 0;
  const stage = [
    [-33, -58],
    [34, -58],
    [48, -40],
    [52, -13],
    [43.5, 20],
    [-43.5, 20],
    [-52, -13],
    [-48, -40],
  ];
  prism(out, 'concrete', stage, 0, 22, stone);
  prism(out, 'roof', stage, 22, 27.15, membrane);
  box(out, 'concrete', [-27, 22.4, -61], [27, 31, -31], toneForRear());
  box(out, 'roof', [-28.2, 31, -62], [28.2, 31.6, -30], membrane);
  const landing = [
    [-59, 19],
    [59, 19],
    [61, 38],
    [53, 43],
    [-53, 43],
    [-61, 38],
  ];
  prism(out, 'podium', landing, 0, 5, ground);
  const stairs = scale === 2 ? 22 : scale === 1 ? 12 : 7;
  for (let i = 0; i < stairs; i++) {
    const ratio = (i + 1) / stairs,
      z = 67.3 - ratio * 24.3,
      width = 57 - (i / stairs) * 4.0;
    box(
      out,
      'podium',
      [-width, 0, 43],
      [width, 5 * ratio, z + 24.3 / stairs],
      tint(ground, 0.94 + 0.042 * (i % 3)),
    );
  }
  box(out, 'concrete', [-52, 5, 23.5], [-44, 21.2, 35.4], pale);
  box(out, 'concrete', [44, 5, 23.5], [52, 21.2, 35.4], pale);
  for (const side of [-1, 1])
    column(out, side * 34.1, 36.9, scale === 2 ? 28 : scale === 1 ? 18 : 10);
  lobby(out, scale === 2 ? 34 : scale === 1 ? 21 : 7, detail);
  portico(out, scale === 2 ? 28 : scale === 1 ? 15 : 8, detail);
}
function toneForRear() {
  return tint(stone, 0.94);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
