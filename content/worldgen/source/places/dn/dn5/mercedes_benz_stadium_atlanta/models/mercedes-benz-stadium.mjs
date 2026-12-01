/** Eight open roof petals sit above the folded stadium envelope and city-facing window. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  fan,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  panel: { slot: 'wall', graph: 'metal_painted', roughness: 0.74, metallic: 0.17 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.77, metallic: 0.2 },
  stone: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.33, metallic: 0.14 },
  field: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.97, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.74, metallic: 0.18 },
};

const blade = ['d4d5cd', 'c6cdca', 'd0d2ca', 'bdc8c6'].map(rgb);
const seam = rgb('a0aaa7');
const fixed = rgb('a8aeaa');
const metal = ['b8c2bc', 'c5cbc2', 'a0aeab', 'aab6b1'].map(rgb);
const trim = rgb('6a7774');
const dark = rgb('5c6664');
const glass = ['4c666a', '567174', '586b6c', '587477'].map(rgb);
const turf = rgb('728b55');
const grass = rgb('7d9361');
const seat = rgb('827d73');
const seats = rgb('9a746c');
const paving = rgb('a6a497');
const light = rgb('c6c9bb');

const shell = [
  [-89.9, 80.2, 126.6],
  [81.9, 81.4, 130.9],
  [142.6, 80.3, 66.0],
  [142.0, 84.9, -55.8],
  [68.5, 84.6, -126.1],
  [-70.1, 85.3, -128.2],
  [-143.7, 81.2, -60.8],
  [-144.1, 84.5, 54.7],
];

const hole = [
  [-29.1, 78.18, 42.4],
  [18.8, 80.42, 47.5],
  [47.8, 79.81, 31.6],
  [52.175, 80.02, -7.64],
  [29.6, 80.86, -44.3],
  [-18.4, 81.4, -46.6],
  [-50.48, 79.6, -28.8],
  [-52.175, 80.26, 11.47],
];

const levels = {
  skyline: { columns: 5, rows: 4, bowl: 12, seats: 1, folds: false, fins: 0 },
  district: { columns: 10, rows: 7, bowl: 24, seats: 3, folds: false, fins: 4 },
  street: { columns: 20, rows: 12, bowl: 40, seats: 6, folds: true, fins: 8 },
  closeup: { columns: 28, rows: 17, bowl: 60, seats: 10, folds: true, fins: 14 },
};

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const up = ([x, y, z], amount) => [x, y + amount, z];

function exterior(out, options) {
  for (const [i, a] of shell.entries()) {
    const b = shell[(i + 1) % shell.length];
    const length = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const nx = -(b[2] - a[2]) / length;
    const nz = (b[0] - a[0]) / length;
    const P = (u, v, apply = 0) => {
      const [x, y, z] = mix(a, b, u);
      const lower = 0.927 + 0.073 * v;
      const ridge = Math.max(0, 1 - Math.abs(u * 2 - 1)) * (1 - Math.abs(2 * v - 1));
      const deviation = (i % 3 ? 5.73 : 2.8) * ridge + apply;
      return [x * lower + nx * deviation, 0.65 + y * v, z * lower + nz * deviation];
    };
    const east = i === 0 || i === 1 || i === 7;
    const level = (u) => {
      const rise = 0.52 + 0.45 * u - 0.095 * (i % 3);
      return east ? rise : rise * 0.48;
    };
    const bottom = 0.126;
    const glazingRows = Math.max(1, Math.floor(options.rows * 0.51));
    const panelRows = options.rows - glazingRows - 1;
    const vertical = (u, row) => {
      const opening = level(u);
      if (row === 0) return 0;
      if (row <= glazingRows + 1) return bottom + ((opening - bottom) * (row - 1)) / glazingRows;
      return opening + ((1 - opening) * (row - glazingRows - 1)) / panelRows;
    };
    for (let row = 0; row < options.rows; row++) {
      for (let col = 0; col < options.columns; col++) {
        const left = col / options.columns;
        const right = (col + 1) / options.columns;
        const window = row > 0 && row <= glazingRows;
        const color = window
          ? glass[(col + Math.floor(row / 3)) % glass.length]
          : metal[(i + Math.floor(row / 2) + Math.floor(col / 5)) % metal.length];
        quad4(
          out,
          window ? 'glass' : 'panel',
          P(left, vertical(left, row)),
          P(right, vertical(right, row)),
          P(right, vertical(right, row + 1)),
          P(left, vertical(left, row + 1)),
          row === 0 ? dark : color,
        );
      }
    }
    if (options.folds) {
      for (let j = 1; j < options.fins; j++) {
        const u = j / options.fins;
        beam(out, 'trim', P(u, 0.1, 0.14), P(u, 0.54, 0.14), 0.19, 0.17, seam);
      }
      beam(out, 'trim', P(0, 0.87, 0.15), P(1, 0.31, 0.15), 0.47, 0.46, light);
    }
  }
}

function petalRoof(out, options) {
  for (let i = 0; i < shell.length; i++) {
    const j = (i + 1) % shell.length;
    const a = up(shell[i], 0.64);
    const b = up(shell[j], 0.64);
    const c = hole[j];
    const d = hole[i];
    quad4(out, 'roof', a, b, c, d, fixed);
    quad4(out, 'trim', up(c, -4.03), up(d, -4.03), d, c, dark);

    const p0 = up(mix(a, b, 0.11), 1.93);
    const p1 = up(mix(a, b, 0.96), 2.25);
    const p2 = up(mix(d, c, 0.88), 2.27);
    const p3 = up(mix(a, d, 0.74), 1.92);
    const center = mix(mix(p0, p1, 0.46), p2, 0.38);
    center[1] = i === 4 ? 93 : center[1] + 3.85;
    tri(out, 'roof', p0, p1, center, blade[i % blade.length]);
    tri(out, 'roof', p1, p2, center, blade[(i + 1) % blade.length]);
    tri(out, 'roof', p2, p3, center, blade[(i + 2) % blade.length]);
    tri(out, 'roof', p3, p0, center, blade[i % blade.length]);
    for (const [a, b] of [
      [p0, p1],
      [p1, p2],
      [p2, p3],
      [p3, p0],
    ]) {
      quad4(out, 'trim', up(a, -1.73), up(b, -1.73), b, a, seam);
    }
    if (options.folds) {
      for (const t of [0.13, 0.4, 0.66]) {
        const from = up(mix(p0, p1, t), 0.34);
        const to = up(mix(p3, p2, t), 0.34);
        beam(out, 'roof', from, to, 0.12, 0.18, seam);
      }
    }
  }
}

function spectatorBowl(out, options) {
  const oval = (rx, rz, y) =>
    Array.from({ length: options.bowl }, (_, i) => {
      const angle = (-2 * Math.PI * i) / options.bowl;
      return [rx * Math.cos(angle), y, rz * Math.sin(angle)];
    });
  fan(out, 'stone', oval(119, 116, 0, options.bowl), paving);
  fan(out, 'field', oval(37.83, 67.2, 1.61, options.bowl), turf);
  for (let i = 0; i < options.seats; i++) {
    const f0 = i / options.seats;
    const f1 = (i + 1) / options.seats;
    const inner = oval(40 + 50.5 * f0, 70 + 28.3 * f0, 2.3 + 37.9 * f0);
    const outer = oval(40 + 50.5 * f1, 70 + 28.3 * f1, 2.3 + 37.9 * f1);
    for (let k = 0; k < outer.length; k++) {
      const j = (k + 1) % outer.length;
      quad4(out, 'field', outer[k], outer[j], inner[j], inner[k], i % 3 ? seats : seat);
    }
  }
  if (options.folds) {
    for (let i = 0; i < 10; i++) {
      const z = -55.2 + 11.04 * i;
      abox(out, 'field', [-24.2, 1.612, z], [24.2, 1.622, z + 11.05], i % 2 ? turf : grass);
      abox(out, 'field', [-24.2, 1.621, z], [24.2, 1.638, z + 0.07], light);
    }
  }
}

function approach(out, options) {
  abox(out, 'stone', [-77, 0, 119.6], [45, 1.17, 148.4], paving);
  for (let i = 0; i < Math.max(2, options.fins); i++) {
    const steps = Math.max(2, options.fins);
    const z = 137.01 + (11.45 * i) / steps;
    const h = 1.6 - (1.41 * i) / steps;
    abox(out, 'stone', [-39.7, 0, z], [39.4, h, z + 11.55 / steps], light);
  }
}

function build(out, options) {
  spectatorBowl(out, options);
  exterior(out, options);
  petalRoof(out, options);
  approach(out, options);
}

export const buildSkyline = (out) => build(out, levels.skyline);
export const buildDistrict = (out) => build(out, levels.district);
export const buildStreet = (out) => build(out, levels.street);
export const buildCloseup = (out) => build(out, levels.closeup);
