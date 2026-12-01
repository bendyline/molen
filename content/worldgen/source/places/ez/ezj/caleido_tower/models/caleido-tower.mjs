/** A dark curtainwall shaft over Caleido's perpendicular landscape podium. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  facade,
  fbox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  structure: { slot: 'wall', graph: 'concrete_panel', roughness: 0.81, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.69, metallic: 0.16 },
  plaza: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.32, metallic: 0.19 },
  planting: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 1, metallic: 0 },
};

const soot = rgb('333d40');
const frame = rgb('343c3c');
const parapet = rgb('878e88');
const terrazzo = rgb('b2b0a3');
const plaza = rgb('9f9e90');
const roof = rgb('515857');
const foliage = rgb('727c52');
const garden = rgb('888e66');
const amber = rgb('887c64');
const panes = ['3b484c', '354247', '3b4549', '424c50', '435054'].map(rgb);
const podiumGlass = ['536165', '46565a', '424e4f', '545f5d'].map(rgb);

const levels = {
  skyline: { floors: 5, wide: 6, narrow: 3, blades: 0, podium: 4, terrace: 3, trim: false },
  district: { floors: 12, wide: 14, narrow: 4, blades: 12, podium: 8, terrace: 5, trim: false },
  street: { floors: 32, wide: 34, narrow: 9, blades: 30, podium: 14, terrace: 8, trim: true },
  closeup: { floors: 36, wide: 48, narrow: 12, blades: 48, podium: 20, terrace: 11, trim: true },
};

function outline(y) {
  const t = (y - 19.62) / (181 - 19.62);
  const x = 33.9 - 0.72 * t;
  const z = 8.78 - 0.27 * t;
  return [
    [-x, y, z],
    [x, y, z],
    [x, y, -z],
    [-x, y, -z],
  ];
}

function tower(out, options) {
  const point = (face, span, height, d = 0) => {
    const row = outline(height);
    const a = row[face];
    const b = row[(face + 1) % row.length];
    const n = [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ][face];
    return [a[0] + (b[0] - a[0]) * span + n[0] * d, height, a[2] + (b[2] - a[2]) * span + n[1] * d];
  };

  const base = 19.62;
  const cap = 181;
  const top = outline(cap);
  quad4(out, 'trim', top[0], top[1], top[2], top[3], roof);
  for (let face = 0; face < 4; face++) {
    const broad = face % 2 === 0;
    const columns = broad ? options.wide : options.narrow;
    for (let row = 0; row < options.floors; row++) {
      const lower = base + ((cap - base) * row) / options.floors;
      const upper = base + ((cap - base) * (row + 1)) / options.floors;
      for (let col = 0; col < columns; col++) {
        const left = col / columns;
        const right = (col + 1) / columns;
        const tintIndex = (13 * row + 5 * col + 3 * face + (col % 4)) % panes.length;
        const tint = row === 0 ? soot : panes[tintIndex];
        quad4(
          out,
          'glass',
          point(face, left, lower),
          point(face, right, lower),
          point(face, right, upper),
          point(face, left, upper),
          tint,
        );
      }
    }
    const blades = broad ? options.blades : Math.round(options.blades / 4);
    for (let i = 0; i <= blades; i++) {
      const station = i / (blades || 1);
      beam(
        out,
        'trim',
        point(face, station, base, 0.09),
        point(face, station, cap, 0.09),
        0.112,
        0.32,
        frame,
      );
    }
    if (options.trim) {
      for (let row = 1; row < options.floors; row++) {
        const y = base + ((cap - base) * row) / options.floors - 0.02;
        beam(out, 'trim', point(face, 0, y, 0.076), point(face, 1, y, 0.076), 0.06, 0.09, frame);
      }
    }
  }
}

function plinthFace(out, F, run, options) {
  const cols = options.podium;
  for (let i = 0; i < cols; i++) {
    const width = run / cols;
    const x = (i + 0.5) * width;
    const tint = podiumGlass[i % podiumGlass.length];
    fbox(out, 'glass', F, x - 0.475 * width, x + 0.475 * width, 2.4, 14.7, 0.018, 0.091, tint);
    if (options.trim) {
      for (const y of [6.1, 10.4])
        fbox(
          out,
          'trim',
          F,
          x - 0.475 * width,
          x + 0.475 * width,
          y,
          y + 0.115,
          0.084,
          0.16,
          frame,
        );
      if (i % 4 === 2)
        fbox(out, 'trim', F, x - 0.3 * width, x + 0.23 * width, 3.05, 3.24, 0.085, 0.19, amber);
    }
  }
  fbox(out, 'structure', F, 0, run, 14.73, 16.14, -0.55, 1.05, parapet);
  fbox(out, 'structure', F, 0, run, 19.39, 20.1, -0.59, 0.26, terrazzo);
}

function base(out, options) {
  abox(out, 'plaza', [-48.5, -2.4, -109.4], [44.5, 0.71, 106.0], plaza);
  abox(out, 'structure', [-42.6, 0.67, -105], [39.18, 19.52, 102.3], terrazzo);
  abox(out, 'structure', [-30.4, 19.5, -92.7], [-15.9, 22.25, -28.5], parapet);
  abox(out, 'structure', [7.1, 19.5, 24.2], [29.3, 22.49, 79.9], parapet);
  abox(out, 'glass', [-13.8, 19.49, -46.82], [8.4, 21.95, -32.15], podiumGlass[0]);
  abox(out, 'glass', [-36.4, 15.01, 15.3], [-33.5, 22.34, 32.71], podiumGlass[1]);

  const sides = [
    [facade([-42.6, -105], [0, 1]), 207.3],
    [facade([39.18, 102.3], [0, -1]), 207.3],
    [facade([-42.6, 102.3], [1, 0]), 81.78],
    [facade([39.18, -105], [-1, 0]), 81.78],
  ];
  for (const [face, length] of sides) plinthFace(out, face, length, options);

  const gardens = [
    [-25.9, 9.8, -93.1, -47.7],
    [17.5, 33.8, -96.4, -29.8],
    [-29.8, -9.2, 26.1, 90.6],
    [9.0, 32.15, 52.4, 94.1],
  ];
  for (const [index, [left, right, north, south]] of gardens.entries()) {
    const grade = 19.55 + (index % 2 ? 0.11 : 0.04);
    abox(out, 'planting', [left, grade, north], [right, grade + 0.12, south], garden);
    for (let i = 0; i < options.terrace; i++) {
      const step = ((south - north) * i) / options.terrace;
      const z = north + step + 2.4;
      const x = left + (i % 3) * 1.9;
      abox(out, 'planting', [x, grade + 0.12, z], [x + 2.72, grade + 0.48, z + 1.47], foliage);
    }
  }
  for (const dir of [-1, 1]) {
    const front = dir > 0 ? facade([-34, 104], [1, 0]) : facade([34, -107], [-1, 0]);
    for (let i = 0; i < options.terrace; i++) {
      const fraction = (i + 1) / options.terrace;
      fbox(
        out,
        'plaza',
        front,
        0,
        23,
        i * 0.392,
        fraction * 4.35,
        -0.58 - i * 1.05,
        0.46 - i * 1.05,
        plaza,
      );
    }
  }
}

function build(out, options) {
  base(out, options);
  tower(out, options);
}

export const buildSkyline = (out) => build(out, levels.skyline);
export const buildDistrict = (out) => build(out, levels.district);
export const buildStreet = (out) => build(out, levels.street);
export const buildCloseup = (out) => build(out, levels.closeup);
