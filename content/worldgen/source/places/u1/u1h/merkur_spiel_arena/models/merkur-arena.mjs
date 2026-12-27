/** Rectangular aluminium screen, recessed football bowl and open retractable roof. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.85, metallic: 0 },
  screen: { graph: 'metal_painted', slot: 'wall', roughness: 0.48, metallic: 0.24 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.72, metallic: 0.08 },
  structure: { graph: 'metal_painted', slot: 'trim', roughness: 0.43, metallic: 0.16 },
  turf: { localRef: 'palette:#ffffff', slot: 'foundation', roughness: 0.86, metallic: 0 },
  glass: { localRef: 'palette:#fefefe', slot: 'window', roughness: 0.31, metallic: 0.09 },
};
const color = {
  aluminum: [0.594, 0.632, 0.637],
  steel: [0.786, 0.799, 0.791],
  dark: [0.202, 0.237, 0.249],
  base: [0.536, 0.535, 0.508],
  roof: [0.598, 0.64, 0.646],
  clear: [0.437, 0.535, 0.597],
  glass: [0.199, 0.315, 0.365],
  pitch: [0.212, 0.383, 0.13],
  white: [0.833, 0.846, 0.807],
  seats: [
    [0.515, 0.192, 0.174],
    [0.563, 0.503, 0.364],
    [0.277, 0.32, 0.337],
    [0.382, 0.459, 0.469],
  ],
};
const tint = (rgb, gain) => rgb.map((channel) => channel * gain);
const panel = (out, slot, p, c) => quad(out, slot, p, normalFor(...p.slice(0, 3)), c);

function outerFaces(out, tier) {
  const plan = [
    [-100.5, 117.5],
    [100.5, 117.5],
    [100.5, -117.5],
    [-100.5, -117.5],
  ];
  box(out, 'concrete', [-102.1, 0, -118.5], [102.1, 0.5, 119.0], color.base);
  for (let side = 0; side < 4; side++) {
    const a = plan[side],
      b = plan[(side + 1) % 4];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const p = (t, y, off = 0) => [
      a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) * off) / length,
      y,
      a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) * off) / length,
    ];
    const face = (u, v, y0, y1, slot, c, off = 0) =>
      panel(out, slot, [p(u, y0, off), p(v, y0, off), p(v, y1, off), p(u, y1, off)], c);
    face(0, 1, 0.5, 8.9, 'concrete', tint(color.base, 0.87), -0.62);
    face(0, 1, 8.8, 33.9, 'screen', color.dark, -0.39);
    face(0, 1, 33.9, 37.4, 'screen', color.aluminum);
    const rows = tier === 'master' ? 36 : tier === 'district' ? 14 : 5;
    for (let row = 0; row < rows; row++) {
      const y = 8.95 + (24.94 * row) / rows;
      const depth = 24.94 / rows;
      face(0, 1, y, y + depth * 0.62, 'screen', tint(color.aluminum, 0.78 + (row % 5) * 0.045));
    }
    const bays = Math.round(length / (tier === 'master' ? 5.4 : tier === 'district' ? 9 : 21));
    for (let i = 0; i < bays; i++) {
      const u = i / bays,
        v = (i + 1) / bays;
      face(u, u + 0.16 / bays, 8.82, 33.93, 'structure', tint(color.dark, 0.87), 0.086);
      if (tier === 'skyline') continue;
      const mid = (u + v) * 0.5,
        half = (v - u) * 0.32;
      if ((i + side) % 3 === 0) continue;
      face(
        mid - half,
        mid + half,
        0.69,
        6.62,
        'glass',
        tint(color.glass, 0.7 + (i % 7) * 0.05),
        0.075,
      );
      face(mid - half, mid + half, 3.42, 3.53, 'structure', color.steel, 0.1);
      if (tier === 'master') {
        for (const d of [-0.48, 0, 0.48]) {
          const x = mid + half * d;
          face(x - 0.055 / length, x + 0.055 / length, 0.72, 6.55, 'structure', color.clear, 0.093);
        }
      }
    }
  }
}

function roofs(out, tier) {
  const spans = [
    [-100.5, -117.5, -35, 117.5],
    [35, -117.5, 100.5, 117.5],
    [-35, -117.5, 35, -55],
    [-35, 55, 35, 117.5],
  ];
  for (const [x0, z0, x1, z1] of spans) {
    box(out, 'roof', [x0, 35.36, z0], [x1, 39.01, z1], color.roof);
    const direction = z1 - z0 > x1 - x0;
    const width = direction ? x1 - x0 : z1 - z0;
    const seamCount = tier === 'skyline' ? 0 : Math.round(width / (tier === 'master' ? 3.1 : 6.2));
    for (let i = 1; i < seamCount; i++) {
      const seam = (width * i) / seamCount;
      if (direction)
        box(
          out,
          'structure',
          [x0 + seam - 0.055, 39.01, z0],
          [x0 + seam + 0.055, 39.08, z1],
          tint(color.roof, 0.79),
        );
      else
        box(
          out,
          'structure',
          [x0, 39.01, z0 + seam - 0.055],
          [x1, 39.08, z0 + seam + 0.055],
          tint(color.roof, 0.79),
        );
    }
  }
  for (const side of [-1, 1]) {
    box(
      out,
      'roof',
      [-34.7, 39.02, Math.min(55 * side, 110.6 * side)],
      [34.7, 41.4, Math.max(55 * side, 110.6 * side)],
      tint(color.roof, 0.87),
    );
    box(
      out,
      'structure',
      [-35, 40.86, side * 55 - 0.25],
      [35, 41.48, side * 55 + 0.25],
      tint(color.steel, 0.92),
    );
  }
  const sections = tier === 'master' ? 20 : tier === 'district' ? 14 : 7;
  for (const x of [-37.5, 37.5]) {
    box(out, 'structure', [x - 0.38, 39.0, -95], [x + 0.38, 39.8, 95], color.steel);
    box(out, 'structure', [x - 0.27, 45.9, -95], [x + 0.27, 46.58, 95], color.steel);
    for (let i = 0; i < sections; i++) {
      const a = -95 + (190 * i) / sections,
        b = -95 + (190 * (i + 1)) / sections;
      beam(out, 'structure', [x, 39.76, a], [x, 46.18, b], 0.48, 0.54, color.steel);
      if (tier === 'skyline') continue;
      beam(out, 'structure', [x, 39.76, a], [x, 46.18, a], 0.4, 0.49, color.steel);
    }
  }
}

function bowl(out, tier) {
  // Line the concourse behind the seating up to the roof soffit.
  for (const side of [-1, 1]) {
    const x = 99.45 * side;
    const z = 116.45 * side;
    box(out, 'concrete', [x - 0.2, 0.5, -116.25], [x + 0.2, 35.4, 116.25], color.dark);
    box(out, 'concrete', [-99.65, 0.5, z - 0.2], [99.65, 35.4, z + 0.2], color.dark);
  }
  box(out, 'turf', [-35.1, 0.48, -55.2], [35.1, 0.56, 55.2], color.pitch);
  for (let i = 0; i < 10; i++) {
    const z = -52.5 + i * 10.5;
    if (i % 2 === 0 && tier !== 'skyline')
      box(out, 'turf', [-34, 0.56, z], [34, 0.57, z + 10.5], tint(color.pitch, 0.91));
  }
  for (const x of tier === 'skyline' ? [] : [-34, 34])
    box(out, 'turf', [x - 0.075, 0.57, -52.5], [x + 0.075, 0.58, 52.5], color.white);
  for (const z of tier === 'skyline' ? [] : [-52.5, 0, 52.5])
    box(out, 'turf', [-34, 0.57, z - 0.075], [34, 0.58, z + 0.075], color.white);
  const rows = tier === 'master' ? 10 : tier === 'district' ? 7 : 4;
  const arcs = tier === 'master' ? 8 : tier === 'district' ? 5 : 3;
  const radii = (row) => {
    const width = 35.6 + (22.6 * row) / rows,
      depth = 55.7 + (22.6 * row) / rows;
    const radius = 6.6 + (13.4 * row) / rows;
    return Array.from({ length: 4 * (arcs + 1) }, (_, i) => {
      const corner = Math.floor(i / (arcs + 1));
      const angle = Math.PI * 0.5 * (2 - corner - (i % (arcs + 1)) / arcs);
      const signs = [
        [-1, 1],
        [1, 1],
        [1, -1],
        [-1, -1],
      ][corner];
      const cx = signs[0] * (width - radius),
        cz = signs[1] * (depth - radius);
      return [cx + Math.cos(angle) * radius, cz + Math.sin(angle) * radius];
    });
  };
  for (let row = 0; row < rows; row++) {
    const lo = 1 + (row * 21.4) / rows,
      hi = 1 + ((row + 1) * 21.4) / rows;
    const inner = radii(row),
      outer = radii(row + 1);
    for (let i = 0; i < inner.length; i++) {
      const j = (i + 1) % inner.length;
      const p = (samples, k, y) => [samples[k][0], y, samples[k][1]];
      // A dark circulation band separates the two banks of coloured seating.
      const shade =
        row === Math.floor(rows / 2)
          ? color.dark
          : tint(color.seats[(row * 3 + i * 5) % 4], 0.83 + (i % 6) * 0.049);
      panel(
        out,
        'concrete',
        [p(inner, j, lo), p(inner, i, lo), p(outer, i, hi), p(outer, j, hi)],
        shade,
      );
    }
  }
}

function arrival(out, tier) {
  box(out, 'concrete', [36, 0, 113.4], [85, 9.9, 121], tint(color.base, 0.89));
  box(out, 'screen', [43, 9.9, 112.2], [84, 24.9, 120.2], tint(color.aluminum, 0.68));
  box(out, 'roof', [42.8, 24.9, 112], [84.2, 25.5, 120.41], tint(color.roof, 0.85));
  const n = tier === 'skyline' ? 7 : tier === 'district' ? 12 : 19;
  for (let i = 0; i < n; i++) {
    const x = 44 + (38 * i) / n;
    for (const y of [11.8, 15.65, 19.5, 22.3]) {
      panel(
        out,
        'glass',
        [
          [x, y, 120.31],
          [x + 30 / n, y, 120.31],
          [x + 30 / n, y + 1.6, 120.31],
          [x, y + 1.6, 120.31],
        ],
        tint(color.glass, 0.91 + (i % 6) * 0.04),
      );
    }
  }
  for (let i = 0; i < 6; i++) {
    const run = i * 1.14;
    box(
      out,
      'concrete',
      [-81, 0, 118 - run],
      [-32, 0.55 + 0.44 * i, 125 - run],
      tint(color.base, 1.02 + (i % 2) * 0.06),
    );
  }
}

function arena(out, tier) {
  outerFaces(out, tier);
  roofs(out, tier);
  bowl(out, tier);
  arrival(out, tier);
}
export const buildMaster = outward((out) => arena(out, 'master'));
export const buildDistrict = outward((out) => arena(out, 'district'));
export const buildSkyline = outward((out) => arena(out, 'skyline'));
