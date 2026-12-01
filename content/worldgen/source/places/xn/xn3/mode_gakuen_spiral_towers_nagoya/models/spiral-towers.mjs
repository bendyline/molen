/** The three tapering classroom wings rotate around the service core in plan. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.5, metallic: 0.18 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.88, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.32, metallic: 0.18 },
};

const tau = 2 * Math.PI;
const glass = [0.244, 0.393, 0.46];
const deep = [0.148, 0.244, 0.295];
const steel = [0.718, 0.762, 0.745];
const spine = [0.458, 0.55, 0.575];
const pavement = [0.582, 0.58, 0.53];
const tint = (color, m) => color.map((v) => v * m);
const y0 = 5.7,
  y1 = 166.9;
const wings = [149, 157, 166.9];
const floorHeight = (y1 - y0) / 36;
const mod = (value, size) => ((value % size) + size) % size;

function panel(out, slot, points, color) {
  const [a, b, c, d] = points;
  const uv = [
    [0, 0],
    [1, 0],
    [0, 1],
  ];
  out.addTriangle(slot, 'palette:#ffffff', [a, b, c], normalFor(a, b, c), uv, color);
  out.addTriangle(slot, 'palette:#ffffff', [a, c, d], normalFor(a, c, d), uv, color);
}

function envelope(phase, y, offset = 0) {
  const floor = Math.max(0, (y - y0) / floorHeight);
  const parameter = Math.min(1, floor / 36);
  const rotation = (floor * Math.PI) / 60 + 0.12;
  const sector = mod(phase + Math.PI / 3, tau) / (tau / 3);
  const wing = Math.floor(sector);
  const core = 13.7 * (1 - 0.55 * parameter);
  const glow = Math.pow(Math.max(0, 0.5 + 0.5 * Math.cos(3 * phase)), 1.45);
  const age = Math.max(0, Math.min(1, (wings[wing] - y) / Math.min(71, wings[wing] - 97)));
  const peak = (14.2 + wing * 1.6) * Math.pow(0.99, 0.5 * floor) * age * glow;
  const radius = core + peak + offset;
  return [
    radius * Math.sin(phase + rotation) * (1 - 0.14 * Math.cos(2 * phase)) + 2.7 * parameter,
    y,
    radius * Math.cos(phase + rotation) * (1 + 0.091 * Math.cos(2 * phase)) - 2.15 * parameter,
  ];
}

function bladeLines(out, count, tier) {
  const jump = tier === 'master' ? 3 : 5;
  const width = tier === 'master' ? 0.028 : 0.037;
  const offset = tier === 'skyline' ? 0.77 : 0.49;
  for (let floor = 0; floor < 36; floor += jump) {
    const lo = y0 + floor * floorHeight,
      hi = y0 + Math.min(36, floor + jump) * floorHeight;
    for (let j = 0; j < count; j++) {
      if (tier === 'skyline' && j % 3 !== 0) continue;
      const a = (j / count) * tau,
        b = ((j + 1) / count) * tau;
      panel(
        out,
        'metal',
        [
          envelope(a, lo, offset),
          envelope(a + width, lo, offset),
          envelope(b + width, hi, offset),
          envelope(b, hi, offset),
        ],
        steel,
      );
      if (tier === 'skyline') continue;
      panel(
        out,
        'metal',
        [
          envelope(b - width, lo, offset),
          envelope(b, lo, offset),
          envelope(a, hi, offset),
          envelope(a - width, hi, offset),
        ],
        tint(steel, 0.84),
      );
    }
  }
}

function tower(out, tier) {
  const count = tier === 'skyline' ? 15 : tier === 'district' ? 27 : 39;
  const rings = tier === 'skyline' ? 14 : tier === 'district' ? 24 : 36;
  for (let row = 0; row < rings; row++) {
    const lo = y0 + (y1 - y0) * (row / rings),
      hi = y0 + (y1 - y0) * ((row + 1) / rings);
    for (let j = 0; j < count; j++) {
      const a = (j / count) * tau,
        b = ((j + 1) / count) * tau;
      const mid = (a + b) / 2;
      const valley = Math.cos(3 * mid) < -0.75;
      const tone = tint(valley ? deep : glass, 0.94 + ((j * 3 + row) % 8) * 0.032);
      panel(
        out,
        'glass',
        [envelope(a, lo), envelope(b, lo), envelope(b, hi), envelope(a, hi)],
        tone,
      );
      if (tier === 'skyline' || row % 2 !== 0) continue;
      panel(
        out,
        'metal',
        [
          envelope(a, lo, 0.19),
          envelope(b, lo, 0.19),
          envelope(b, lo + 0.16, 0.19),
          envelope(a, lo + 0.16, 0.19),
        ],
        spine,
      );
    }
  }
  bladeLines(out, count, tier);
  const cap = (angles, y, shrink) =>
    angles.map((a) => {
      const [x, , z] = envelope(a, y1, 0.08);
      return [2.7 + (x - 2.7) * shrink, y, -2.15 + (z + 2.15) * shrink];
    });
  const angles = Array.from({ length: count }, (_, i) => (i * tau) / count);
  const base = cap(angles, y1, 1),
    top = cap(angles, 170, 0.72);
  for (let i = 0; i < count; i++) {
    const j = (i + 1) % count;
    panel(out, 'metal', [base[i], base[j], top[j], top[i]], steel);
  }
  out.addConvexPolygon('roof', 'palette:#ffffff', top, [0, 1, 0], (p) => [p[0], p[2]], pavement);
}

function access(out, tier) {
  box(out, 'stone', [-28.3, 0, -22.4], [29.2, 0.51, 29], pavement);
  box(out, 'glass', [-19, 0.51, -17.6], [20.4, 5.9, 17.7], deep);
  box(out, 'metal', [-20.15, 5.3, 15.17], [19.42, 5.91, 21.8], steel);
  for (const x of [-15.8, -5.2, 5.8, 16.2])
    box(out, 'metal', [x - 0.237, 0.51, 19.6], [x + 0.237, 5.31, 20.08], steel);
  if (tier === 'skyline') return;
  for (let i = 0; i < 16; i++) {
    const x = -18.9 + i * 2.48;
    box(out, 'metal', [x - 0.09, 0.51, 17.64], [x + 0.09, 5.36, 17.76], spine);
    if (i % 3 === 0) {
      box(out, 'glass', [x + 0.18, 0.52, 17.68], [x + 1.91, 3.2, 17.91], glass);
    }
  }
}

function spiral(out, tier) {
  access(out, tier);
  tower(out, tier);
}

export const buildMaster = (out) => spiral(out, 'master');
export const buildDistrict = (out) => spiral(out, 'district');
export const buildSkyline = (out) => spiral(out, 'skyline');
