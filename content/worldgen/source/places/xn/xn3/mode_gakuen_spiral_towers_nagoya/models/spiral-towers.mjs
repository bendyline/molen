/** Three fan-shaped classrooms spiral above the Sasashima entrance. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.5, metallic: 0.18 },
  // The diagonal strips stand slightly off the glass and are visible on both
  // sides along the edges of the open recesses.
  lattice: { graph: 'metal_painted', slot: 'wall', roughness: 0.53, metallic: 0.18, doubleSided: true },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.88, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.32, metallic: 0.18 },
};

const tau = 2 * Math.PI;
const glass = [0.136, 0.231, 0.28];
const deep = [0.047, 0.067, 0.088];
const steel = [0.718, 0.762, 0.745];
const spine = [0.458, 0.55, 0.575];
const pavement = [0.507, 0.511, 0.489];
const tint = (color, m) => color.map((v) => v * m);
const y0 = 5.7;
const y1 = 165.7;
const floorHeight = (y1 - y0) / 36;

// The south-west doors lie near local +Z. Round the mapped vertices to
// centimetres, then leave a narrow setback from the outline on all sides.
const podium = [
  [-23.85, -0.94], [-21.44, -9.92], [-13.67, -18.72], [-3.66, -25.28], [4.62, -25.28],
  [11.35, -22.69], [18.26, -16.13], [23.26, -8.02], [23.44, 2.51], [18.09, 13.73],
  [7.21, 23.91], [-2.11, 24.6], [-10.39, 22.53], [-19.37, 16.32], [-23.68, 8.2],
].reverse();

function triangle(out, slot, points, color) {
  out.addTriangle(slot, 'palette:#ffffff', points, normalFor(...points), [[0, 0], [1, 0], [0, 1]], color);
}

function panel(out, slot, [a, b, c, d], color) {
  triangle(out, slot, [a, b, c], color);
  triangle(out, slot, [a, c, d], color);
}

function envelope(phase, y, offset = 0) {
  const floor = Math.max(0, (y - y0) / floorHeight);
  const rotation = (floor * Math.PI) / 60 - 0.17;
  const sector = ((phase / tau + 1 / 6) % 1 + 1) % 1 * 3;
  const wing = Math.floor(sector);
  // The short wing exposes the service core below the helipad. The widths
  // and setbacks are estimates from the views of the core from both sides.
  const ends = [175, 117, 151];
  const edge = Math.abs((sector - wing) * 2 - 1);
  const reach = Math.max(0, Math.min(1, (ends[wing] - y) / (wing === 0 ? 6 : 14)));
  const fan = Math.max(0, Math.min(1, (0.935 - edge) / 0.245));
  const radius = (13.5 + (8.7 - edge * edge * 1.3) * reach * fan) * Math.pow(0.99, 0.5 * floor) + offset;
  return [radius * Math.sin(phase + rotation), y, radius * Math.cos(phase + rotation)];
}

function tower(out, tier) {
  const near = tier === 'master';
  const far = tier === 'skyline';
  const count = far ? 15 : near ? 42 : 24;
  const rings = far ? 15 : near ? 36 : 18;
  for (let row = 0; row < rings; row++) {
    const lo = y0 + (y1 - y0) * (row / rings);
    const hi = y0 + (y1 - y0) * ((row + 1) / rings);
    for (let j = 0; j < count; j++) {
      const a = (j / count) * tau;
      const b = ((j + 1) / count) * tau;
      const valley = Math.cos(3 * (a + b) / 2) < -0.59;
      const tone = tint(valley ? deep : glass, 0.87 + ((j * 3 + row) % 8) * 0.036);
      panel(out, 'glass', [envelope(a, lo), envelope(b, lo), envelope(b, hi), envelope(a, hi)], tone);
      if (far) continue;
      const band = valley ? 0.39 : 0.16;
      const r = valley ? 0.46 : 0.12;
      panel(out, 'lattice', [
        envelope(a, lo, r), envelope(b, lo, r),
        envelope(b, lo + band, r), envelope(a, lo + band, r),
      ], valley ? steel : spine);
      if (valley) continue;
      const w = near ? 0.011 : 0.02;
      panel(out, 'lattice', [
        envelope(a, lo, 0.24), envelope(a + w, lo, 0.24),
        envelope(b, hi, 0.24), envelope(b - w, hi, 0.24),
      ], steel);
      panel(out, 'lattice', [
        envelope(b - w, lo, 0.29), envelope(b, lo, 0.29),
        envelope(a + w, hi, 0.29), envelope(a, hi, 0.29),
      ], steel);
    }
  }
  for (let i = 0; i < count; i++)
    triangle(out, 'roof', [[0, y1, 0], envelope(i * tau / count, y1), envelope((i + 1) * tau / count, y1)], deep);
}

function crown(out, tier) {
  const n = tier === 'skyline' ? 12 : 24;
  const rim = (y, r) => radialRing(y, r, r, n, [-5, -2]);
  loft(out, 'metal', [rim(168.7, 9.98), rim(169.7, 10.1)], spine);
  loft(out, 'roof', [rim(169.68, 9.82), rim(169.92, 9.81)], [0.304, 0.473, 0.464]);
  box(out, 'metal', [3.1, 165.45, -5.8], [9.7, 169.1, 5.3], spine);
  for (const x of [-8.7, -1.2])
    for (const z of [-6.1, 3.1])
      beam(out, 'metal', [x, 165.4, z], [x, 168.9, z], 0.74, 0.74, steel);
  const mark = [0.842, 0.641, 0.317];
  for (const x of [-7.3, -2.7])
    box(out, 'roof', [x - 0.41, 169.91, -5.6], [x + 0.41, 170, 1.6], mark);
  box(out, 'roof', [-6.9, 169.91, -2.4], [-3.1, 170, -1.6], mark);
  if (tier === 'skyline') return;
  for (const x of [-5, 1, 7])
    box(out, 'metal', [x - 0.18, 165.55, 3.6], [x + 0.18, 169, 7.8], steel);
}

function access(out, tier) {
  const ring = (y, s) => podium.map(([x, z]) => [x * s, y, z * s]);
  loft(out, 'stone', [ring(0, 0.983), ring(0.42, 0.986)], pavement);
  loft(out, 'glass', [ring(0.39, 0.88), ring(5.61, 0.915)], deep);
  loft(out, 'metal', [ring(5.45, 0.958), ring(5.79, 0.966)], steel);
  box(out, 'metal', [-7.3, 4.96, 19.3], [7.04, 5.51, 23.16], spine);
  for (const x of [-6.3, 6.4])
    box(out, 'metal', [x - 0.18, 0.38, 21.54], [x + 0.18, 5.08, 21.91], steel);
  if (tier === 'skyline') return;
  for (const [x, z] of podium)
    beam(out, 'metal', [x * 0.928, 0.37, z * 0.928], [x * 0.941, 5.6, z * 0.941], 0.29, 0.28, steel);
  for (const x of [-4.5, -1.6, 1.3, 4.2]) {
    box(out, 'glass', [x - 1.34, 0.38, 20.89], [x + 1.34, 3.69, 22.54], glass);
    box(out, 'metal', [x - 0.06, 0.39, 22.48], [x + 0.06, 3.7, 22.64], steel);
  }
}

function spiral(out, tier) {
  access(out, tier);
  tower(out, tier);
  crown(out, tier);
}

export const buildMaster = outward((out) => spiral(out, 'master'), { open: ['lattice'] });
export const buildDistrict = outward((out) => spiral(out, 'district'), { open: ['lattice'] });
export const buildSkyline = outward((out) => spiral(out, 'skyline'), { open: ['lattice'] });
