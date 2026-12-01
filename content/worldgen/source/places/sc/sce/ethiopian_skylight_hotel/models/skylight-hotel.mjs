/** Ethiopian Skylight Hotel Phase II, three linked slabs, terracotta lobby and planted steps. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  terracotta: { graph: 'brick', slot: 'wall', roughness: 0.87, metallic: 0 },
  cream: { graph: 'concrete_plain', slot: 'wall', roughness: 0.84, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.84, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.54, metallic: 0.15 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.33, metallic: 0.15 },
  planted: { localRef: 'palette:#ffffff', slot: 'roof', roughness: 0.95, metallic: 0 },
};
const plaster = [0.793, 0.712, 0.548];
const copper = [0.62, 0.295, 0.19];
const strong = [0.548, 0.254, 0.154];
const glass = [0.197, 0.314, 0.344];
const dark = [0.28, 0.342, 0.329];
const grass = [0.308, 0.43, 0.253];
const apron = [0.617, 0.59, 0.53];
const tint = (c, s) => c.map((v) => v * s);
const tau = 2 * Math.PI;

function face(out, slot, p, color) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}

function stripeFacade(out, bounds, tier, floors) {
  const [x0, y0, z0, x1, y1, z1] = bounds;
  box(out, 'cream', [x0, y0, z0], [x1, y1, z1], plaster);
  const ends = [
    [x0, z1],
    [x1, z1],
    [x1, z0],
    [x0, z0],
  ];
  const short = tier === 'skyline';
  const division = short ? 5 : tier === 'district' ? 8 : 14;
  const levels = short ? 4 : floors;
  const dy = (y1 - y0) / levels;
  for (let edge = 0; edge < ends.length; edge++) {
    const a = ends[edge],
      b = ends[(edge + 1) % 4];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const dx = (b[0] - a[0]) / length,
      dz = (b[1] - a[1]) / length;
    const locate = (along, y, offset) => [
      a[0] + dx * along - dz * offset,
      y,
      a[1] + dz * along + dx * offset,
    ];
    const n = Math.max(4, Math.round((division * length) / 75));
    for (let j = 0; j < levels; j++) {
      const y = y0 + j * dy;
      const left = 0.63,
        right = length - 0.63;
      face(
        out,
        'terracotta',
        [
          locate(left, y + 0.59, 0.03),
          locate(right, y + 0.59, 0.03),
          locate(right, y + dy - 0.58, 0.03),
          locate(left, y + dy - 0.58, 0.03),
        ],
        tint(copper, j % 4 === 1 ? 0.85 : 0.96),
      );
      for (let bay = 0; bay < n; bay++) {
        const w = (right - left) / n;
        const lo = left + (bay + 0.18) * w,
          hi = lo + w * 0.61;
        face(
          out,
          'glass',
          [
            locate(lo, y + 0.64, 0.055),
            locate(hi, y + 0.64, 0.055),
            locate(hi, y + dy - 0.61, 0.055),
            locate(lo, y + dy - 0.61, 0.055),
          ],
          tint(glass, 0.91 + 0.04 * ((bay + 2 * j) % 7)),
        );
        if (short || j % 3 === 0) continue;
        const lipY = y + 0.57;
        face(
          out,
          'cream',
          [
            locate(lo - 0.15, lipY, 0.063),
            locate(hi + 0.2, lipY, 0.063),
            locate(hi + 0.2, lipY, 0.63),
            locate(lo - 0.15, lipY, 0.63),
          ].reverse(),
          plaster,
        );
        face(
          out,
          'metal',
          [
            locate(lo - 0.15, lipY, 0.63),
            locate(hi + 0.2, lipY, 0.63),
            locate(hi + 0.2, lipY + 0.41, 0.63),
            locate(lo - 0.15, lipY + 0.41, 0.63),
          ],
          dark,
        );
      }
    }
  }
  box(out, 'roof', [x0 - 0.1, y1 - 0.46, z0 - 0.12], [x1 + 0.18, y1 + 0.21, z1 + 0.13], apron);
}

function gardens(out, tier) {
  const terraceRows = [
    [7.1, 31, 41],
    [12.2, 25.6, 29],
    [17.48, 20, 19],
    [22.77, 15.6, 8],
    [27.21, 13.5, 1],
  ];
  for (let i = 0; i < terraceRows.length; i++) {
    const [y, half, front] = terraceRows[i];
    box(out, 'terracotta', [-half, y - 5.6, -25], [half, y, front], tint(strong, 0.9 + i * 0.06));
    box(out, 'base', [-half - 0.32, y, -25.2], [half + 0.32, y + 0.63, front + 0.34], apron);
    box(
      out,
      'planted',
      [-half + 0.64, y + 0.65, front - 5.53],
      [half - 0.64, y + 0.82, front - 0.93],
      tint(grass, 0.86 + i * 0.06),
    );
    if (tier === 'skyline') continue;
    for (let x = -half + 2.4; x < half - 2; x += tier === 'master' ? 3.95 : 11.8) {
      const h = 0.44 + 0.2 * Math.cos(x * 0.67);
      box(
        out,
        'planted',
        [x - 0.62, y + 0.73, front - 3.36],
        [x + 0.62, y + 0.74 + h, front - 1.92],
        tint(grass, 0.76 + 0.12 * i),
      );
    }
    box(
      out,
      'metal',
      [-half + 0.3, y + 0.67, front - 0.73],
      [half - 0.3, y + 0.81, front - 0.59],
      dark,
    );
  }
  box(out, 'glass', [-24.3, 26.0, -40.7], [26.8, 30.51, -16.24], glass);
  if (tier === 'skyline') return;
  for (let z = -40; z < -16; z += 2.9)
    box(out, 'metal', [-24.33, 30.49, z], [26.87, 30.61, z + 0.09], dark);
}

function entrance(out, tier) {
  box(out, 'base', [-69.4, 0, -51], [66.2, 0.37, 49.1], apron);
  box(out, 'terracotta', [-67, 0.35, -49.9], [64.9, 6.21, 43.9], strong);
  box(out, 'glass', [-23.7, 0.39, 43.91], [24.1, 5.91, 44.13], glass);
  for (const x of [-19, -7, 7, 19]) {
    box(out, 'cream', [x - 0.42, 0.38, 53.3], [x + 0.42, 5.83, 54.14], plaster);
  }
  box(out, 'metal', [-22.8, 5.56, 43.82], [22.46, 6.43, 57.6], dark);
  box(out, 'roof', [-74, 0, -7.9], [73.6, 0.24, 74.45], apron);
  const n = tier === 'skyline' ? 12 : tier === 'district' ? 20 : 32;
  const points = Array.from({ length: n }, (_, i) => [
    18.8 * Math.sin((tau * i) / n),
    0.29,
    66.0 + 6.81 * Math.cos((tau * i) / n),
  ]);
  out.addConvexPolygon('planted', 'palette:#ffffff', points, [0, 1, 0], (p) => [p[0], p[2]], grass);
  if (tier === 'skyline') return;
  for (let i = 0; i < 12; i++) {
    const x = -21.7 + i * 3.95;
    box(out, 'metal', [x - 0.067, 0.55, 44.12], [x + 0.067, 5.84, 44.31], dark);
  }
}

function hotel(out, tier) {
  entrance(out, tier);
  stripeFacade(out, [-64.8, 6.2, -48.6, -28.3, 36.7, 41.52], tier, 9);
  stripeFacade(out, [27.2, 6.2, -47.3, 63.1, 34.6, 39.05], tier, 8);
  stripeFacade(out, [-20.45, 6.15, -47.1, 21.55, 36.0, -6.57], tier, 9);
  gardens(out, tier);
}

export const buildMaster = (out) => hotel(out, 'master');
export const buildDistrict = (out) => hotel(out, 'district');
export const buildSkyline = (out) => hotel(out, 'skyline');
