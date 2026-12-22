/** Narrow core, stepped transfer levels and the riverside fluted curtain wall. */
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.24, roughness: 0.34 },
  trim: { slot: 'trim', graph: 'metal_painted', metallic: 0.3, roughness: 0.49 },
  concrete: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.84 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.85 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.83 },
};

const glass = ['527581', '557a84', '5f8792', '62888e', '4c6c78', '6f8c96'].map(rgb);
const dark = rgb('3d565e');
const steel = rgb('81999c');
const shadow = rgb('526067');
const paving = rgb('a0a5a0');
const grasses = rgb('68796a');
const height = 229.2;
const shoulders = [
  [0.42, 24.5, 5.9436],
  [15.1, 24.5, 5.9436],
  [20.1, 25.6, 6.8],
  [23.9, 27.1, 8.25],
  [27.4, 28.6, 10.8],
  [31.0, 30.8, 13.4],
  [35.0, 33.8, 16.5],
  [40.7, 35.8, 18.288],
];

function plan(y, halfX, halfZ, notch = 1.35) {
  return [
    [halfX, y, halfZ],
    [halfX, y, halfZ / 3],
    [halfX - notch, y, halfZ / 3],
    [halfX - notch, y, -halfZ / 3],
    [halfX, y, -halfZ / 3],
    [halfX, y, -halfZ],
    [-halfX, y, -halfZ],
    [-halfX, y, -halfZ / 3],
    [-halfX + notch, y, -halfZ / 3],
    [-halfX + notch, y, halfZ / 3],
    [-halfX, y, halfZ / 3],
    [-halfX, y, halfZ],
  ];
}

function floor(out, y, halfX, halfZ, tint = shadow) {
  box(out, 'trim', [-halfX + 1.4, y - 0.35, -halfZ], [halfX - 1.4, y, halfZ], tint);
  for (const side of [-1, 1])
    for (const face of [-1, 1]) {
      const x = Math.min(side * halfX, side * (halfX - 1.5));
      const z = Math.min(face * halfZ, face * (halfZ / 3));
      box(out, 'trim', [x, y - 0.35, z], [x + 1.5, y, z + (halfZ * 2) / 3], tint);
    }
}

function head(out, detail) {
  const nodes =
    detail.rows < 12
      ? [shoulders[0], shoulders[1], shoulders[3], shoulders[5], shoulders.at(-1)]
      : shoulders;
  const rings = nodes.map(([y, x, z]) => plan(y, x, z));
  loft(out, 'glass', rings, dark, { cap: false });
  if (detail.rows >= 12) {
    for (const [y, x, z] of nodes.slice(1)) floor(out, y - 0.15, x, z + 0.035);
  }
}

function panel(out, slot, a, b, y0, y1, u0, u1, offset, tint) {
  const dx = b[0] - a[0];
  const dz = b[2] - a[2];
  const length = Math.hypot(dx, dz);
  const p = (u, y) => [
    a[0] + dx * u - (dz * offset) / length,
    y,
    a[2] + dz * u + (dx * offset) / length,
  ];
  const corners = [p(u0, y0), p(u1, y0), p(u1, y1), p(u0, y1)];
  quad(out, slot, corners, normalFor(corners[0], corners[1], corners[2]), tint);
}

function shaft(out, detail) {
  const start = shoulders.at(-1)[0];
  const end = height - 2.2;
  const footprint = plan(0, 35.8, 18.288);
  for (let edge = 0; edge < footprint.length; edge++) {
    const a = footprint[edge];
    const b = footprint[(edge + 1) % footprint.length];
    const longFace = edge === 5 || edge === 11;
    const bays = longFace ? detail.bays : Math.max(1, Math.floor(detail.bays / 7));
    for (let row = 0; row < detail.rows; row++) {
      const low = start + (row * (end - start)) / detail.rows;
      const high = start + ((row + 1) * (end - start)) / detail.rows;
      for (let i = 0; i < bays; i++) {
        const l = i / bays;
        const r = (i + 1) / bays;
        panel(
          out,
          'glass',
          a,
          b,
          low,
          high,
          l,
          r,
          0,
          glass[(i * 7 + edge + Math.floor(row / 4)) % glass.length],
        );
        if (detail.bays >= 9 && longFace) {
          const relief = (1 + Math.sin(i * 1.8 + Math.cos((row / detail.rows) * 2.2))) * 0.32;
          panel(out, 'trim', a, b, low, high, l, l + 0.05 / bays, relief + 0.022, steel);
        }
      }
      if (detail.rows > 6) panel(out, 'trim', a, b, high - 0.34, high, 0, 1, 0.035, shadow);
    }
    panel(out, 'trim', a, b, end - 0.1, height, 0, 1, 0.03, dark);
  }
  floor(out, height - 0.15, 35.79, 18.25);
  box(out, 'roof', [-33.9, height - 0.39, -16.8], [33.9, height - 0.11, 16.8], grasses);
  if (detail.bays > 8) box(out, 'trim', [-12, height - 0.21, -8.1], [10.9, height, 8.1], shadow);
}

function base(out, detail) {
  box(out, 'base', [-25.5, 0, -6.7], [25.5, 0.48, 6.95], paving);
  box(out, 'glass', [-23.8, 0.46, -5.99], [23.8, 15.35, 5.99], dark);
  box(out, 'concrete', [-23.8, 0.4, -3.2], [23.8, 15.7, 3.2], shadow);
  if (detail.bays < 9) return;
  for (const z of [-5.99, 5.99])
    for (let i = -22; i <= 22; i += 2.7) {
      box(out, 'trim', [i, 0.48, z - 0.05], [i + 0.07, 15.23, z + 0.05], steel);
    }
}

function build(out, detail) {
  base(out, detail);
  head(out, detail);
  shaft(out, detail);
}

export const buildSkyline = layered((out) => build(out, { rows: 6, bays: 5 }));
export const buildDistrict = layered((out) => build(out, { rows: 12, bays: 8 }));
export const buildStreet = layered((out) => build(out, { rows: 23, bays: 16 }));
export const buildCloseup = layered((out) => build(out, { rows: 46, bays: 23 }));
