/** Sinuous convention-center roof above a glazed hall and the south water plaza. */
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'concrete_plain', slot: 'wall', roughness: 0.82, metallic: 0 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.9, metallic: 0 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.55, metallic: 0.19 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.59, metallic: 0.16 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.24, metallic: 0.14 },
  pool: { localRef: 'palette:#dcfbf6', slot: 'window', roughness: 0.28, metallic: 0 },
};
const gray = [0.662, 0.68, 0.653],
  dark = [0.479, 0.506, 0.492],
  light = [0.83, 0.814, 0.748],
  concrete = [0.682, 0.651, 0.585];
const timber = [0.445, 0.269, 0.187],
  glass = [0.144, 0.306, 0.349],
  water = [0.15, 0.369, 0.371];
const tint = (rgb, m) => rgb.map((v) => v * m);
const face = (out, slot, v, c) => quad(out, slot, v, normalFor(...v.slice(0, 3)), c);
const heights = [24, 28.5, 40.8, 55, 46.22, 30.4, 18.8, 21.5];
const widths = [21, 20, 22, 28, 24.3, 20.5, 20, 21.1];
const stations = [-75, -57, -35, -13, 7, 26, 53, 75];

function yAt(x, z) {
  let i = stations.findIndex((v) => v > z) - 1;
  if (i < 0) i = z >= 75 ? stations.length - 2 : 0;
  const low = stations[i],
    high = stations[i + 1];
  const t = Math.min(1, Math.max(0, (z - low) / (high - low)));
  const s = t * t * (3 - 2 * t);
  const peak = heights[i] + (heights[i + 1] - heights[i]) * s;
  const side = widths[i] + (widths[i + 1] - widths[i]) * s;
  const v = Math.min(1, Math.max(0, (Math.abs(x + 2.5) - 17.2) / 93.2));
  const swell = (1 + Math.cos(Math.PI * v)) * 0.5;
  const fold = 1.02 * Math.sin(Math.PI * 3 * v) * Math.sin((Math.PI * (z + 75)) / 150);
  return side + (peak - side) * swell + fold;
}
const roofPoint = (x, z, depth = 0) => [x, yAt(x, z) + depth, z];

function roof(out, tier) {
  const nx = tier === 'master' ? 32 : tier === 'district' ? 21 : 9;
  const nz = tier === 'master' ? 28 : tier === 'district' ? 19 : 9;
  for (let i = 0; i < nx; i++) {
    const a = -110 + (220 * i) / nx,
      b = -110 + (220 * (i + 1)) / nx;
    for (let j = 0; j < nz; j++) {
      const u = -75 + (150 * j) / nz,
        v = -75 + (150 * (j + 1)) / nz;
      const q = [roofPoint(a, v), roofPoint(b, v), roofPoint(b, u), roofPoint(a, u)];
      face(out, 'roof', q, tint(gray, 0.94 + (i % 4) * 0.018 + (j % 3) * 0.008));
      if (tier !== 'skyline') {
        face(
          out,
          'roof',
          q.map(([x, y, z]) => [x, y - 1.1, z]).reverse(),
          tint(dark, 0.92 + (i % 3) * 0.036),
        );
        if (i % 3 === 0)
          face(
            out,
            'trim',
            [
              roofPoint(a, v, 0.025),
              roofPoint(a + 0.14, v, 0.025),
              roofPoint(a + 0.14, u, 0.025),
              roofPoint(a, u, 0.025),
            ],
            tint(dark, 1.05),
          );
      }
    }
    for (const s of [-1, 1]) {
      const z = s * 75;
      const q = [roofPoint(a, z, -1.15), roofPoint(b, z, -1.15), roofPoint(b, z), roofPoint(a, z)];
      face(out, 'stone', s === 1 ? q : q.reverse(), tint(concrete, 1.07));
    }
  }
  for (let j = 0; j < nz; j++)
    for (const s of [-1, 1]) {
      const x = s * 110,
        u = -75 + (150 * j) / nz,
        v = -75 + (150 * (j + 1)) / nz;
      const q = [roofPoint(x, v, -1.15), roofPoint(x, u, -1.15), roofPoint(x, u), roofPoint(x, v)];
      face(out, 'stone', s === 1 ? q : q.reverse(), concrete);
    }
}

function enclosure(out, tier) {
  const plan = [
    [-103.7, 62.8],
    [103.7, 62.8],
    [103.7, -62.8],
    [-103.7, -62.8],
  ];
  for (let side = 0; side < 4; side++) {
    const a = plan[side],
      b = plan[(side + 1) % 4];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.round(len / (tier === 'master' ? 3.25 : tier === 'district' ? 6.8 : 13.7));
    const point = (s, y, d = 0) => [
      a[0] + (b[0] - a[0]) * s - ((b[1] - a[1]) * d) / len,
      y,
      a[1] + (b[1] - a[1]) * s + ((b[0] - a[0]) * d) / len,
    ];
    const head = (s) => {
      const [x, , z] = point(s, 0);
      return yAt(x, z) - 1.03;
    };
    for (let i = 0; i < n; i++) {
      const u = i / n,
        v = (i + 1) / n;
      const low = 0.75;
      const high1 = head(u),
        high2 = head(v);
      const panel = [point(u, low), point(v, low), point(v, high2), point(u, high1)];
      const openness = (side === 0 && i > n * 0.32 && i < n * 0.67) || i % 3 !== 0;
      face(
        out,
        openness ? 'glass' : 'stone',
        panel,
        tint(openness ? glass : light, 0.81 + ((i * 9 + side * 7) % 13) * 0.03),
      );
      if (tier === 'skyline') continue;
      const width = 0.104 / len,
        end = u + width;
      face(
        out,
        'trim',
        [
          point(u, low, 0.07),
          point(end, low, 0.07),
          point(end, head(end), 0.07),
          point(u, high1, 0.07),
        ],
        tint(dark, 0.91),
      );
      if (!openness) continue;
      const boards = tier === 'master' ? [5.3, 10.13, 15.2] : [8.2, 15.2];
      for (const y of boards) {
        face(
          out,
          'trim',
          [
            point(u, y - 0.08, 0.06),
            point(v, y - 0.08, 0.06),
            point(v, y + 0.08, 0.06),
            point(u, y + 0.08, 0.06),
          ],
          tint(dark, 0.88),
        );
      }
      if ((side === 0 && i > n * 0.32 && i < n * 0.67) || i % 2 === 0) continue;
      face(
        out,
        'trim',
        [
          point(u + 0.085 / n, 1.1, 0.11),
          point(u + 0.31 / n, 1.1, 0.11),
          point(u + 0.31 / n, high1 - 0.9, 0.11),
          point(u + 0.085 / n, high1 - 0.9, 0.11),
        ],
        tint(timber, 0.85 + (i % 7) * 0.05),
      );
    }
  }
  for (const x of [-91.2, -64.2, -39.8, -16.9, 8.7, 34.5, 62.6, 91.2]) {
    const y = yAt(x, 69.9) - 1.05;
    box(out, 'stone', [x - 0.56, 0.51, 69.35], [x + 0.56, y, 70.5], tint(light, 0.95));
  }
  box(out, 'stone', [-31.6, 7.82, 62.9], [29.6, 8.67, 73.1], tint(light, 0.9));
  for (const x of [-31.2, -11.5, 12.5, 28.7]) {
    box(out, 'stone', [x - 0.43, 0.57, 71.7], [x + 0.43, 8.21, 72.54], light);
  }
}

function ponds(out, tier) {
  box(out, 'base', [-107.48, 0, -65.66], [107.48, 0.72, 74.69], tint(concrete, 0.94));
  const n = tier === 'master' ? 21 : tier === 'district' ? 14 : 8;
  for (const side of [-1, 1]) {
    const x = 53.6 * side,
      z = 116.4;
    const r = radialRing(0.226, 47.7, 28.9, n, [x, z]),
      q = radialRing(0, 49.35, 30.1, n, [x, z]),
      p = radialRing(0.22, 46.75, 28.1, n, [x, z]);
    loft(out, 'base', [q, r], tint(concrete, 1.07));
    loft(out, 'pool', [p, radialRing(0.23, 46.75, 28.1, n, [x, z])], tint(water, 1 + 0.05 * side));
  }
  const stairs = tier === 'skyline' ? 3 : 7;
  for (let i = 0; i < stairs; i++) {
    const j = i / stairs,
      k = (i + 1) / stairs;
    box(
      out,
      'base',
      [-36.8, 0, 73.5 + 9.14 * j],
      [36.8, 0.71 - 0.61 * j, 73.6 + 9.14 * k],
      tint(concrete, 0.92 + (i % 3) * 0.031),
    );
  }
}
function convention(out, tier) {
  ponds(out, tier);
  enclosure(out, tier);
  roof(out, tier);
}
export const buildMaster = (out) => convention(out, 'master');
export const buildDistrict = (out) => convention(out, 'district');
export const buildSkyline = (out) => convention(out, 'skyline');
