/** Outdoor circulation separates the precast planetarium, aquarium and two science wings. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  white: { graph: 'concrete_plain', slot: 'wall', roughness: 0.79, metallic: 0 },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.82, metallic: 0.02 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.51, metallic: 0.16 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.25, metallic: 0.12 },
  water: { localRef: 'palette:#d7f7ff', slot: 'window', roughness: 0.29, metallic: 0 },
};
const white = [0.848, 0.856, 0.819],
  pearl = [0.76, 0.782, 0.744],
  shadow = [0.542, 0.576, 0.569],
  base = [0.506, 0.518, 0.491];
const gray = [0.299, 0.358, 0.378],
  blue = [0.167, 0.354, 0.399],
  lake = [0.117, 0.366, 0.452],
  light = [0.885, 0.889, 0.855];
const tint = (rgb, m) => rgb.map((x) => x * m);
const face = (out, slot, v, c) => quad(out, slot, v, normalFor(...v.slice(0, 3)), c);
const tri = (out, slot, v, c) =>
  out.addTriangle(
    slot,
    'palette:#ffffff',
    v,
    normalFor(...v),
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    c,
  );
const podium = 3.71;

function wing(out, rect, tier, seed) {
  const [x0, z0, x1, z1] = rect,
    peak = seed === 0 ? 29.12 : 25.73;
  const outline = [
    [x0, z1],
    [x1, z1],
    [x1, z0],
    [x0, z0],
  ];
  const deckY = podium;
  box(
    out,
    'base',
    [x0 - 0.54, deckY - 0.58, z0 - 0.51],
    [x1 + 0.41, deckY + 0.16, z1 + 0.51],
    base,
  );
  box(
    out,
    'roof',
    [x0 - 0.53, peak - 0.08, z0 - 0.4],
    [x1 + 0.45, peak + 0.27, z1 + 0.45],
    tint(pearl, 0.94),
  );
  for (const x of [x0 + 2.41, x1 - 2.3]) {
    for (const z of [z0 + 3.1, z1 - 2.9]) {
      box(
        out,
        'base',
        [x - 0.45, 0, z - 0.47],
        [x + 0.45, deckY - 0.54, z + 0.47],
        tint(base, 0.93),
      );
    }
  }
  const rows = tier === 'master' ? 10 : tier === 'district' ? 6 : 3;
  for (let side = 0; side < 4; side++) {
    const a = outline[side],
      b = outline[(side + 1) % 4];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const columns = Math.max(
      2,
      Math.round(len / (tier === 'master' ? 3.62 : tier === 'district' ? 5.6 : 10.2)),
    );
    const p = (t, y, depth = 0) => [
      a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) * depth) / len,
      y,
      a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) * depth) / len,
    ];
    const open = tier === 'master' && (side === 0 || side === 1) ? 5 : 3;
    for (let i = 0; i < rows; i++)
      for (let k = 0; k < columns; k++) {
        const u = k / columns,
          v = (k + 1) / columns;
        const low = deckY + ((peak - deckY) * i) / rows,
          hi = deckY + ((peak - deckY) * (i + 1)) / rows;
        const colorIndex = (k * 7 + i * 11 + side * 3 + seed) % 13;
        if (colorIndex < open && i < rows - 1) {
          face(
            out,
            'glass',
            [p(u, low), p(v, low), p(v, hi), p(u, hi)],
            tint(blue, 0.81 + colorIndex * 0.07),
          );
          continue;
        }
        const r = p(
          (u + v) * 0.5,
          low + (hi - low) * 0.58,
          tier === 'skyline' ? 0.04 : 0.17 + (colorIndex % 3) * 0.056,
        );
        const a = p(u, low),
          b = p(v, low),
          c = p(v, hi),
          d = p(u, hi);
        if (tier === 'skyline') {
          face(out, 'white', [a, b, c, d], tint(white, 0.84 + colorIndex * 0.013));
        } else {
          tri(out, 'white', [a, b, r], tint(pearl, 0.93 + colorIndex * 0.011));
          tri(out, 'white', [b, c, r], tint(white, 0.84 + colorIndex * 0.014));
          tri(out, 'white', [c, d, r], tint(white, 0.96 + colorIndex * 0.005));
          tri(out, 'white', [d, a, r], tint(pearl, 0.99 - colorIndex * 0.009));
        }
      }
  }
}

function planetarium(out, tier) {
  const center = [-36.2, 13.96, 19.7],
    r = (67 * 0.3048) / 2;
  const segments = tier === 'master' ? 32 : tier === 'district' ? 24 : 14;
  const rings = tier === 'master' ? 16 : tier === 'district' ? 11 : 7;
  sphere(out, 'white', center, [r, r, r], light, segments, rings);
  loft(
    out,
    'base',
    [
      radialRing(0, 7.35, 7.35, segments, [-36.2, 19.7]),
      radialRing(3.95, 7.35, 7.35, segments, [-36.2, 19.7]),
    ],
    tint(base, 1.1),
  );
  box(out, 'glass', [-41.85, 3.72, 24.9], [-31.1, 7.04, 27.32], tint(blue, 0.68));
  if (tier === 'skyline') return;
  const cols = tier === 'master' ? 8 : 4;
  for (let i = 0; i <= cols; i++) {
    const x = -41.85 + (10.75 * i) / cols;
    box(out, 'trim', [x - 0.08, 3.72, 27.31], [x + 0.08, 7.05, 27.49], shadow);
  }
}

function aquarium(out, tier) {
  const s = tier === 'master' ? 36 : tier === 'district' ? 22 : 10;
  const tank = (y, rx, rz, dx = 0) => {
    return radialRing(y, rx, rz, s, [24 + dx, 8.1]).map(([x, y, z]) => {
      const end = (z - 8.1) / rz;
      return [24 + dx + (x - 24 - dx) * (1 - 0.22 * end), y, z];
    });
  };
  loft(out, 'base', [tank(0, 8.4, 9.25, -1.8), tank(7, 8.5, 9.4, -1.8)], tint(base, 1.05));
  loft(
    out,
    'white',
    [
      tank(6.97, 8.5, 9.4, -1.8),
      tank(9.24, 9.43, 10.5, -1.65),
      tank(14.42, 14.4, 15.3, -1.05),
      tank(21.32, 21.8, 25.6),
    ],
    tint(white, 0.97),
  );
  loft(out, 'glass', [tank(21.25, 21.85, 25.63), tank(23.22, 22.04, 25.83)], tint(blue, 1.05));
  loft(out, 'white', [tank(23.23, 22.26, 26.02), tank(23.69, 22.18, 25.9)], pearl);
  loft(out, 'water', [tank(23.71, 12.81, 14.35, 1.4), tank(23.73, 12.8, 14.31, 1.4)], lake);
  const n = tier === 'master' ? 27 : tier === 'district' ? 13 : 0;
  for (let i = 0; i < n; i++) {
    const a = tank(21.25, 21.92, 25.68)[(i * 7) % s];
    const b = tank(23.23, 22.08, 25.89)[(i * 7) % s];
    beam(out, 'trim', a, b, 0.115, 0.12, shadow);
  }
  const sail = [
    [10.2, 25.65, 24.4],
    [31, 29.78, 23.24],
    [44, 25.51, 9.65],
    [18.1, 25.15, 3.98],
  ];
  tri(out, 'roof', sail.slice(0, 3), tint(light, 1.03));
  tri(out, 'roof', [sail[0], sail[2], sail[3]], light);
  for (const [x, y, z] of sail) beam(out, 'trim', [x, 23.64, z], [x, y, z], 0.22, 0.22, shadow);
}

function walkways(out, tier) {
  box(out, 'base', [-51, 0, 24], [-10.3, 0.21, 30.44], tint(base, 1.17));
  box(out, 'base', [-50.92, 3.33, -15.55], [-8.7, 3.71, -6.22], pearl);
  box(out, 'base', [-14.9, 3.33, -17.2], [-8.67, 3.71, 27.8], pearl);
  box(out, 'base', [-9.1, 9.62, -11.1], [3.1, 10, 3.77], pearl);
  box(out, 'base', [-5.51, 15.27, -13.8], [14, 15.72, -6.85], shadow);
  box(out, 'base', [22.71, 23.0, -20.5], [43.8, 23.45, -13.75], pearl);
  const n = tier === 'master' ? 13 : tier === 'district' ? 9 : 3;
  for (let i = 0; i < n; i++) {
    const t = i / n,
      u = (i + 1) / n;
    box(
      out,
      'base',
      [-24.8, 0, 24.8 + u * 9.73],
      [-11.4, 3.44 * (1 - t), 25.05 + u * 9.73 + 9.73 / n],
      tint(base, 0.99 + (i % 4) * 0.052),
    );
  }
  if (tier !== 'skyline') {
    for (const z of [-11.4, 2.25]) {
      box(out, 'base', [57.1, 0, z - 0.52], [57.9, 19.9, z + 0.52], tint(base, 1.12));
      box(out, 'base', [48.45, 0, z - 0.45], [49.14, 19.9, z + 0.45], tint(base, 1.07));
    }
  }
  const levels = tier === 'skyline' ? 2 : 4;
  for (let j = 0; j < levels; j++) {
    const y = 4.15 + j * 5.18;
    box(out, 'base', [48.86, y, -28.65], [58.8, y + 0.26, 4.14], pearl);
    box(out, 'glass', [58.7, y + 0.28, -26.9], [58.83, y + 1.31, 3.95], tint(blue, 1.09));
  }
}
function frost(out, tier) {
  wing(out, [-37, -36.3, 49.5, -15.48], tier, 0);
  wing(out, [-51.2, -30, -33.3, 12.1], tier, 1);
  planetarium(out, tier);
  aquarium(out, tier);
  walkways(out, tier);
}
export const buildMaster = outward((out) => frost(out, 'master'));
export const buildDistrict = outward((out) => frost(out, 'district'));
export const buildSkyline = outward((out) => frost(out, 'skyline'), { maxTriangles: 1000 });
