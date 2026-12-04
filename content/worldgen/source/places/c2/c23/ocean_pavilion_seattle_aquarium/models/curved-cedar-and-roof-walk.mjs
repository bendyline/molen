import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  prism,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  cedar: { graph: 'wood_vertical', slot: 'wall', roughness: 0.88, metallic: 0 },
  brow: { graph: 'concrete_panel', slot: 'wall', roughness: 0.84, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.88, metallic: 0 },
  rise: { graph: 'stone_granite', slot: 'foundation', roughness: 0.93, metallic: 0 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.67, metallic: 0.31 },
  plant: { localRef: 'palette:#ffffff', slot: 'roof', roughness: 0.96, metallic: 0 },
  glazing: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.23, metallic: 0.16 },
};
const cedar = [0.6, 0.36, 0.22];
const cedarShadow = [0.48, 0.28, 0.17];
const pale = [0.88, 0.86, 0.76];
const paving = [0.67, 0.67, 0.6];
const dark = [0.27, 0.31, 0.27];
const glass = [0.16, 0.26, 0.25];
const roofHeight = 50 * 0.3048;

// Local metre ring is the z15 Protomaps building exterior transformed by the seawall-facing heading.
const outline = [
  [34.36, 8.39],
  [13.2, 14.82],
  [-5.44, 19.51],
  [-11.46, 20.01],
  [-15.6, 19.79],
  [-20.33, 18.24],
  [-23.98, 15.71],
  [-26.55, 13.38],
  [-29.21, 10.04],
  [-35.87, -5.08],
  [-34.59, -7.13],
  [-28.36, -12.49],
  [-22.71, -13.92],
  [27.23, -13.93],
  [26.93, -6.27],
  [34.87, -6.03],
];

function surface(out, slot, points, tint) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}

function shell(out, detail) {
  const points = detail === 0 ? outline.filter((_, i) => ![3, 5, 7, 10, 14].includes(i)) : outline;
  const height = (x, z) => 12.04 + Math.max(0, x + 16) * 0.027 - z * 0.041;
  const row = (f, y, shift = 0) =>
    points.map(([x, z]) => [x * f + shift, typeof y === 'function' ? y(x, z) : y, z * f]);
  const base = row(0.94, 0);
  const soffit = row(0.95, 7.42);
  const upper = row(1.0, (x, z) => height(x, z) - 0.63);
  const crown = row(1.0, height);
  const center = [0, height(0, 0), 0];
  for (let i = 0; i < points.length; i++) {
    const j = (i + 1) % points.length;
    surface(
      out,
      'cedar',
      [base[j], base[i], soffit[i], soffit[j]],
      i % 3 === 0 ? cedarShadow : cedar,
    );
    surface(out, 'brow', [soffit[j], soffit[i], upper[i], upper[j]], pale);
    surface(out, 'roof', [upper[j], upper[i], crown[i], crown[j]], pale);
    const cap = [center, crown[j], crown[i]];
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      cap,
      normalFor(...cap),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      paving,
    );
    if (detail > 0 && (i <= 2 || i >= points.length - 2)) {
      const a = base[i],
        b = base[j];
      const normal = normalFor(base[j], base[i], soffit[i]);
      const count = Math.max(
        2,
        Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / (detail === 1 ? 3.1 : 1.45)),
      );
      const point = (t, y) => [
        a[0] + (b[0] - a[0]) * t + normal[0] * 0.28,
        y,
        a[2] + (b[2] - a[2]) * t + normal[2] * 0.28,
      ];
      for (let k = 1; k < count; k++) {
        const lo = (k - 0.2) / count,
          hi = (k + 0.52) / count;
        const p = [point(hi, 0.34), point(lo, 0.34), point(lo, 4.82), point(hi, 4.82)];
        surface(out, 'glazing', p, glass);
        if (detail === 2) beam(out, 'trim', point(lo, 0.31), point(lo, 4.87), 0.15, 0.13, dark);
      }
    }
    if (detail > 0) beam(out, 'trim', crown[i], crown[j], 0.085, 0.1, dark);
  }
}

function slope(out, detail) {
  const terrace = [
    [-28.3, 0.81],
    [-23.3, -3.57],
    [8.2, 1.29],
    [23.7, 6.01],
    [4.56, 9.42],
    [-24.25, 5.67],
  ];
  const bench = [
    [-18.41, -8.52],
    [3.95, -8.32],
    [23.03, -5.7],
    [24.19, -1.45],
    [3.64, -2.49],
    [-19.25, -4.22],
  ];
  prism(out, 'plant', terrace, 12.2, 12.85, [0.33, 0.42, 0.23]);
  prism(out, 'plant', bench, 12.8, 13.42, [0.42, 0.49, 0.26]);
  const levels = detail === 0 ? 4 : 12;
  for (let i = 0; i < levels; i++) {
    const t = i / levels;
    const b = i / (levels + 1);
    box(
      out,
      'roof',
      [21.4 + 7.9 * t, 12.15 + (roofHeight - 12.15) * t, -11.65 + b * 1.55],
      [33.7, 12.15 + ((roofHeight - 12.15) * (i + 1)) / levels, -6.16 - b * 0.5],
      paving,
    );
  }
  if (detail === 2) {
    for (const p of [
      [-22, 12.81, 2.4],
      [-12, 12.83, 4],
      [-3, 12.82, 5.2],
      [6, 13.42, -4.5],
      [14, 13.42, -4.1],
    ]) {
      box(
        out,
        'cedar',
        [p[0] - 2.05, p[1], p[2] - 0.31],
        [p[0] + 2.05, p[1] + 0.49, p[2] + 0.31],
        cedar,
      );
    }
  }
  const outerStair = detail === 0 ? 5 : 12;
  for (let i = 0; i < outerStair; i++) {
    const y = (i * 7.91) / outerStair;
    const z = 10.3 - (i * 7.65) / outerStair;
    box(out, 'rise', [25.26, y, -0.12], [32.11, y + 7.91 / outerStair, z], paving);
  }
}

function build(out, detail) {
  shell(out, detail);
  slope(out, detail);
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
