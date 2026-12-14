import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { shells, fountainRing } from './footprint-controls.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.21, roughness: 0.3 },
  fin: { slot: 'trim', graph: 'metal_painted', metallic: 0.26, roughness: 0.51 },
  wall: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.8 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.85 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.83 },
  water: { slot: 'wall', localRef: 'palette:#ffffff', metallic: 0.11, roughness: 0.42 },
  planting: { slot: 'foundation', localRef: 'palette:#ffffff', metallic: 0, roughness: 0.96 },
};
const palette = {
  glass: rgb('4e718b'),
  glassDark: rgb('3a596c'),
  transom: rgb('5f6f70'),
  aluminum: rgb('a7afb1'),
  concrete: rgb('b4b3a7'),
  warm: rgb('998d79'),
  portal: rgb('9f9687'),
  apron: rgb('a59b8a'),
  paving: rgb('b0a898'),
  roof: rgb('727974'),
  basin: rgb('7d8179'),
  water: rgb('3a7783'),
  leaf: rgb('54674a'),
  bronze: rgb('aca58a'),
};
const glassColors = ['486d87', '4c718b', '547891', '4d748d', '4a6b85'].map(rgb);
const mix = (a, b, u) => a + (b - a) * u;
const mean = (points) =>
  points[0].map((_, i) => points.reduce((sum, p) => sum + p[i], 0) / points.length);
function ordered(outline) {
  const twice = outline.reduce((sum, [x, z], i) => {
    const [u, v] = outline[(i + 1) % outline.length];
    return sum + x * v - u * z;
  }, 0);
  return twice < 0 ? outline : outline.slice().reverse();
}
function ring(points, y, scale = 1) {
  const [cx, cz] = mean(points);
  return points.map(([x, z]) => [mix(cx, x, scale), y, mix(cz, z, scale)]);
}
function mass(out, slot, points, low, high, color, scale = 1) {
  loft(out, slot, [ring(points, low, scale), ring(points, high, scale)], color);
}
function panel(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}
function tower(out, outline, height, stories, detail) {
  const points = ordered(outline);
  const bottom = -1.95,
    crown = height - 1.62,
    baseTop = 11.83;
  mass(out, 'glass', points, bottom, baseTop, palette.glassDark);
  mass(out, 'base', points, bottom, 0.37, palette.apron, 1.015);
  mass(out, 'wall', points, baseTop - 0.35, baseTop + 0.28, palette.warm, 1.03);
  mass(out, 'glass', points, baseTop, crown, palette.glass, 0.995);
  mass(out, 'fin', points, crown, height - 1.04, palette.aluminum, 1.012);
  mass(out, 'roof', points, crown, height - 1.2, palette.roof, 0.95);
  mass(out, 'wall', points, height - 1.7, height, palette.roof, 0.54);
  for (let i = 0; i < points.length; i++) {
    const [ax, az] = points[i],
      [bx, bz] = points[(i + 1) % points.length];
    const wide = Math.hypot(bx - ax, bz - az);
    const nx = -(bz - az) / wide,
      nz = (bx - ax) / wide;
    const edge = (u, y, d) => [mix(ax, bx, u) + nx * d, y, mix(az, bz, u) + nz * d];
    const bays = detail === 0 ? 4 : detail === 1 ? 7 : Math.round(wide / 2.17);
    for (let j = 0; j < bays; j++) {
      const first = j / bays,
        last = (j + 1) / bays;
      if (detail > 0)
        panel(
          out,
          'glass',
          [
            edge(first, baseTop + 0.2, 0.02),
            edge(last, baseTop + 0.2, 0.02),
            edge(last, crown, 0.02),
            edge(first, crown, 0.02),
          ],
          glassColors[(j + i) % glassColors.length],
        );
      if (detail > 0) {
        beam(
          out,
          'fin',
          edge(first, baseTop + 0.09, 0.145),
          edge(first, height - 0.27, 0.145),
          0.37,
          0.255,
          palette.aluminum,
        );
      } else {
        const u0 = Math.max(0, first - 0.01),
          u1 = first + 0.016;
        panel(
          out,
          'fin',
          [
            edge(u0, baseTop + 0.09, 0.112),
            edge(u1, baseTop + 0.09, 0.112),
            edge(u1, height - 0.27, 0.112),
            edge(u0, height - 0.27, 0.112),
          ],
          palette.aluminum,
        );
      }
      if (detail > 0)
        beam(
          out,
          'fin',
          edge(first, 0.35, 0.134),
          edge(first, baseTop - 0.32, 0.134),
          0.22,
          0.32,
          palette.bronze,
        );
    }
    for (let j = 1; j < stories; j += detail > 1 ? 1 : detail === 1 ? 2 : 5) {
      const y = mix(baseTop + 1.9, crown - 0.7, j / stories);
      const w = detail > 1 ? 0.136 : 0.205;
      panel(
        out,
        'fin',
        [
          edge(0.005, y - w, 0.032),
          edge(0.995, y - w, 0.032),
          edge(0.995, y + w, 0.032),
          edge(0.005, y + w, 0.032),
        ],
        palette.transom,
      );
    }
    if (detail > 0)
      for (const y of [4.13, 8.12]) {
        beam(out, 'wall', edge(0, y, 0.08), edge(1, y, 0.08), 0.46, 0.43, palette.warm);
      }
  }
}
function governmentWing(out, outline, detail) {
  const points = ordered(outline);
  const height = 21.1;
  mass(out, 'wall', points, -1.92, height, palette.concrete);
  mass(out, 'roof', points, height - 0.24, height + 0.24, palette.roof, 0.98);
  for (let i = 0; i < points.length; i++) {
    const [ax, az] = points[i],
      [bx, bz] = points[(i + 1) % points.length];
    const wide = Math.hypot(bx - ax, bz - az);
    const edge = (u, y, d) => [
      mix(ax, bx, u) - ((bz - az) / wide) * d,
      y,
      mix(az, bz, u) + ((bx - ax) / wide) * d,
    ];
    const bays = detail > 0 ? Math.round(wide / 3.95) : 3;
    for (let floor = 0; floor < 5; floor += detail === 0 ? 2 : 1) {
      const bottom = 0.65 + floor * 3.95,
        top = Math.min(height - 0.71, bottom + (detail === 0 ? 7.2 : 3.24));
      for (let bay = 0; bay < bays; bay++) {
        const a = (bay + 0.13) / bays,
          b = (bay + 0.87) / bays;
        panel(
          out,
          'glass',
          [
            edge(a, bottom, 0.029),
            edge(b, bottom, 0.029),
            edge(b, top, 0.029),
            edge(a, top, 0.029),
          ],
          glassColors[(bay + floor) % glassColors.length],
        );
      }
      if (detail > 0)
        beam(
          out,
          'wall',
          edge(0, top + 0.19, 0.042),
          edge(1, top + 0.19, 0.042),
          0.31,
          0.32,
          palette.concrete,
        );
    }
  }
}
function atrium(out, detail) {
  const silver = palette.portal;
  const depth = detail > 0 ? [76.64, 77.96, 79.27, 80.61, 81.95, 83.33] : [77.2, 83.3];
  for (const z of depth) {
    const outer = z > 82.9;
    const left = outer ? -11.5 : -8.8,
      right = outer ? 15.4 : 12.8,
      top = outer ? 11.9 : 10.36;
    const width = outer ? 1.32 : 0.44;
    box(out, 'wall', [left, 0.26, z - 0.56], [left + width, top, z + 0.55], silver);
    box(out, 'wall', [right - width, 0.26, z - 0.56], [right, top, z + 0.55], silver);
    box(out, 'wall', [left + width, top - width, z - 0.56], [right - width, top, z + 0.55], silver);
  }
  const glass = detail > 1 ? 10 : detail === 1 ? 6 : 2;
  for (let j = 0; j < glass; j++) {
    const x0 = mix(-8.5, 12.5, j / glass) + 0.046,
      x1 = mix(-8.5, 12.5, (j + 1) / glass) - 0.046;
    box(out, 'glass', [x0, 0.55, 75.5], [x1, 9.34, 75.67], glassColors[j % glassColors.length]);
    if (detail > 0)
      box(out, 'fin', [x1 - 0.024, 0.55, 75.47], [x1 + 0.027, 9.36, 75.7], palette.transom);
  }
  if (detail > 0) {
    box(out, 'fin', [-8.52, 4.37, 75.45], [12.54, 4.48, 75.75], palette.transom);
    box(out, 'fin', [-4.38, 3.34, 76.0], [7.34, 3.56, 77.01], palette.bronze);
    for (const x of [-4.26, -0.56, 3.41, 7.11])
      box(out, 'fin', [x - 0.1, 0.51, 76.25], [x + 0.1, 3.35, 77.0], palette.bronze);
  }
  box(out, 'base', [-13.21, -1.47, 74.6], [16.63, 0.51, 86.6], palette.paving);
  box(out, 'base', [-11.8, -1.46, 86.58], [15.8, 0.36, 87.41], palette.paving);
  box(out, 'base', [-11.4, -1.42, 87.39], [15.4, 0.2, 88.26], palette.apron);
  box(out, 'base', [-11.0, -1.39, 88.24], [15, 0.07, 89.34], palette.apron);
  box(out, 'base', [-10.5, -1.45, 89.32], [14.7, -0.07, 90.74], palette.paving);
}
function garden(out, detail) {
  const walk = ordered([
    [-14, 34],
    [-6, 15],
    [12, 35],
    [5, 55],
    [-2, 59],
  ]);
  const grade = (z) => -0.88 + (z - 15) * 0.015;
  loft(out, 'base', [ring(walk, -1.74), walk.map(([x, z]) => [x, grade(z), z])], palette.apron);
  if (detail === 0) return;
  for (const [x, z, a, b] of [
    [-7, 34, 2.78, 6.4],
    [5, 44, 2.0, 4.3],
    [-6, 23, 2.1, 3.1],
  ]) {
    const y = grade(z);
    box(out, 'base', [x - a, y - 0.12, z - b], [x + a, y + 0.59, z + b], palette.apron);
    box(
      out,
      'planting',
      [x - a + 0.19, y + 0.58, z - b + 0.17],
      [x + a - 0.19, y + 0.65, z + b - 0.17],
      palette.leaf,
    );
  }
}
function fountain(out, detail) {
  const full = ordered(fountainRing);
  const rim = detail === 0 ? full.filter((_, i) => i % 2 === 0) : full;
  const y = -0.41;
  const outer = ring(rim, y, 1.021),
    inner = ring(rim, y, 0.977),
    water = ring(rim, y - 0.21, 0.976);
  const walk = ring(rim, y - 0.13, 1.079);
  loft(out, 'base', [ring(rim, -3.05, 1.021), outer], palette.basin, { cap: false });
  loft(out, 'base', [water, inner], palette.basin, { cap: false });
  const [cx, cz] = mean(rim);
  for (let i = 0; i < rim.length; i++) {
    const j = (i + 1) % rim.length;
    panel(out, 'base', [outer[i], outer[j], inner[j], inner[i]], palette.paving);
    panel(out, 'base', [walk[i], walk[j], outer[j], outer[i]], palette.apron);
    const triangle = [[cx, y - 0.21, cz], water[i], water[j]];
    const n = normalFor(...triangle);
    out.addTriangle(
      'water',
      'palette:#ffffff',
      triangle,
      n,
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      palette.water,
    );
  }
  if (detail > 0) {
    for (const [x, z] of [
      [-26, 127],
      [48, 142],
      [-10, 129],
      [28, 136],
    ]) {
      loft(
        out,
        'water',
        [radialRing(y - 0.212, 0.21, 0.21, 8, [x, z]), radialRing(y - 0.14, 0.15, 0.15, 8, [x, z])],
        palette.glassDark,
      );
    }
  }
}
function build(out, detail) {
  tower(out, shells[0], 90, 16, detail);
  tower(out, shells[1], 107, 20, detail);
  governmentWing(out, shells[2], detail);
  governmentWing(out, shells[3], detail);
  atrium(out, detail);
  garden(out, detail);
  fountain(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
