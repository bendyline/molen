/** The low stone building and the rounded main entrance in Darulaman. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beamPath,
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.9, metallic: 0 },
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.88, metallic: 0 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.83, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.87, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#616558',
    name: 'Brown-tinted museum glazing',
    roughness: 0.52,
    metallic: 0.14,
  },
  door: {
    slot: 'door',
    localRef: 'palette:#4b3e2b',
    name: 'Wood doors',
    roughness: 0.7,
    metallic: 0,
  },
};
const pale = [0.67, 0.56, 0.43],
  shadow = [0.56, 0.46, 0.35],
  edge = [0.73, 0.62, 0.48],
  white = [0.84, 0.82, 0.71],
  dark = [0.27, 0.29, 0.24];
function face(out, s, p, c) {
  quad(out, s, p, normalFor(...p.slice(0, 3)), c);
}
const zAt = (x) => 10.9 + 3.4 * Math.cos(((x / 11.65) * Math.PI) / 2);
function arch(out, center, y, atZ, w, spring, rise, tier, material = 'glass', trimDepth = 0.16) {
  const n = tier === 2 ? 16 : tier === 1 ? 8 : 5;
  const point = (x, h, l = 0) => [center + x, y + h, atZ(center + x) + l];
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / n,
      b = a + Math.PI / n;
    const x = w * Math.sin(a),
      u = w * Math.sin(b);
    face(
      out,
      material,
      [
        point(x, 0),
        point(u, 0),
        point(u, spring + rise * Math.cos(b)),
        point(x, spring + rise * Math.cos(a)),
      ],
      dark,
    );
  }
  if (tier === 0 && w < 1) return;
  const ring = Array.from({ length: n + 1 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / n;
    return point(w * Math.sin(a), spring + rise * Math.cos(a), 0.12);
  });
  beamPath(
    out,
    'trim',
    [point(-w, 0, 0.12), ...ring, point(w, 0, 0.12)],
    trimDepth,
    trimDepth * 0.8,
    white,
  );
}
function turn(out, tier) {
  const n = tier === 2 ? 20 : tier === 1 ? 12 : 6;
  const section = (y, shift) => [
    [-11.65, y, -0.5],
    ...Array.from({ length: n + 1 }, (_, i) => {
      const x = -11.65 + (i * 23.3) / n;
      return [x, y, zAt(x) + shift];
    }),
    [11.65, y, -0.5],
  ];
  loft(out, 'stone', [section(0.48, 0), section(11.08, 0)], pale);
  loft(out, 'trim', [section(1.1, 0.05), section(1.73, 0.21)], edge);
  loft(out, 'trim', [section(5.55, 0.15), section(5.89, 0.22)], edge);
  loft(out, 'trim', [section(10.72, 0.23), section(11.18, 0.37)], edge);
  const facade = (x) => zAt(x) + 0.23;
  arch(out, 0, 6.1, facade, 2.17, 2.41, 1.53, tier);
  arch(out, 0, 1.0, facade, 1.9, 2.47, 1.24, tier, 'door', 0.48);
  const entryWidth = 2.43,
    nEntry = tier === 2 ? 14 : 8;
  const point = (x, y, z) => [x, y, z];
  const entryCurve = Array.from({ length: nEntry + 1 }, (_, i) => {
    const t = -Math.PI / 2 + (i * Math.PI) / nEntry;
    return point(entryWidth * Math.sin(t), 3.63 + 1.62 * Math.cos(t), 14.89);
  });
  beamPath(
    out,
    'trim',
    [[-entryWidth, 0.7, 14.89], ...entryCurve, [entryWidth, 0.7, 14.89]],
    0.64,
    0.52,
    white,
  );
  box(out, 'base', [-2.84, 0, 14.31], [2.84, 0.68, 16.85], edge);
  for (const side of [-1, 1]) {
    for (const x of [4.87, 8.4]) {
      const cx = x * side;
      arch(out, cx, 6.32, facade, 0.71, 1.63, 0.49, tier, 'glass', 0.14);
      if (tier !== 0) arch(out, cx, 2.34, facade, 0.66, 1.18, 0.48, tier, 'glass', 0.11);
    }
  }
  if (tier === 0) return;
  const top = section(12.06, 0.13).slice(1, -1);
  beamPath(out, 'trim', top, 0.23, 0.28, edge);
  for (let i = 0; i < top.length; i += tier === 2 ? 1 : 2) {
    const [x, , z] = top[i];
    box(out, 'trim', [x - 0.12, 11.1, z - 0.12], [x + 0.12, 12.14, z + 0.16], edge);
  }
}
function wing(out, side, tier) {
  const left = side === 1 ? 10.8 : -31.5,
    right = side === 1 ? 33 : -10.8,
    z = 10.5;
  box(out, 'stone', [left, 0.46, -10.7], [right, 9.97, z], pale);
  box(out, 'roof', [left - 0.14, 9.9, -10.86], [right + 0.14, 10.19, z + 0.16], shadow);
  box(out, 'trim', [left - 0.16, 10.1, -10.86], [right + 0.17, 10.6, z + 0.22], edge);
  for (const y of [1.15, 5.49, 9.39])
    box(out, 'trim', [left - 0.08, y, z - 0.1], [right + 0.08, y + 0.2, z + 0.17], edge);
  const windowZ = () => z + 0.04;
  const n = tier === 0 ? 3 : tier === 1 ? 5 : 7;
  for (let i = 0; i < n; i++) {
    const x = left + 1.25 + ((right - left - 2.5) * (i + 0.5)) / n;
    arch(out, x, 2.05, windowZ, 0.71, 2.1, 0.4, tier);
    if (tier !== 0) arch(out, x, 6.19, windowZ, 0.66, 1.82, 0.45, tier);
  }
  if (tier !== 2) return;
  for (let i = 0; i < 8; i++) {
    const x = left + 1.8 + (i * (right - left - 3.6)) / 7;
    box(out, 'glass', [x - 0.61, 2.15, -10.74], [x + 0.61, 4.51, -10.68], dark);
    box(out, 'glass', [x - 0.58, 6.1, -10.74], [x + 0.58, 8.29, -10.68], dark);
  }
  for (const x of [left + 0.19, right - 0.2])
    box(out, 'stone', [x - 0.2, 0.48, z - 0.1], [x + 0.2, 9.98, z + 0.29], shadow);
}
function museum(out, tier) {
  loft(
    out,
    'base',
    [
      chamferedRectangle(0.8, 0, 0.7, 66.5, 31.8, 1.3),
      chamferedRectangle(0.8, 0.49, 0.7, 66.5, 31.8, 1.3),
    ],
    shadow,
  );
  turn(out, tier);
  wing(out, -1, tier);
  wing(out, 1, tier);
  box(out, 'stone', [-13, 0.49, -13], [13, 9.94, 2.4], pale);
  box(out, 'roof', [-13.1, 9.88, -13.1], [13.1, 10.2, 2.4], shadow);
}
export const buildModel = (out) => museum(out, 2);
export const buildDistrict = (out) => museum(out, 1);
export const buildSkyline = (out) => museum(out, 0);
