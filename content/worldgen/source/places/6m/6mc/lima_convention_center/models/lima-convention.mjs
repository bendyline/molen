/** Exposed concrete halls with a north plaza, stepped terraces and a glazed convention room. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  foundation: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.87, metallic: 0 },
  wall: { graph: 'concrete_plain', slot: 'wall', roughness: 0.9, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.85, metallic: 0 },
  rail: { graph: 'metal_painted', slot: 'trim', roughness: 0.48, metallic: 0.14 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.36, metallic: 0.15 },
  clear: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.32,
    metallic: 0,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.69],
  },
};

const concrete = [0.674, 0.671, 0.632];
const pale = [0.803, 0.794, 0.734];
const paving = [0.641, 0.633, 0.592];
const roof = [0.623, 0.632, 0.604];
const window = [0.209, 0.34, 0.365];
const steel = [0.372, 0.429, 0.418];
const leaves = [0.313, 0.4, 0.283];
const tint = (c, s) => c.map((v) => v * s);

function wallPanel(out, points, slot, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

function glazing(out, x0, x1, z0, z1, y0, y1, tier, upper) {
  const sizes = [
    [x0, z1],
    [x1, z1],
    [x1, z0],
    [x0, z0],
  ];
  const glass = upper && tier !== 'skyline' ? 'clear' : 'glass';
  const points = ([x, z], y) => [x, y, z];
  for (let k = 0; k < sizes.length; k++) {
    const a = sizes[k],
      b = sizes[(k + 1) % sizes.length];
    const span = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const count = Math.max(
      1,
      Math.round(span / (tier === 'master' ? 4.1 : tier === 'district' ? 8.1 : 100)),
    );
    const between = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    for (let i = 0; i < count; i++) {
      const p = between(i / count),
        q = between((i + 1) / count);
      wallPanel(
        out,
        [points(p, y0), points(q, y0), points(q, y1), points(p, y1)],
        glass,
        tint(window, 0.94 + (i % 7) * 0.035),
      );
      if (tier === 'skyline') continue;
      box(out, 'rail', [p[0] - 0.08, y0, p[1] - 0.08], [p[0] + 0.08, y1, p[1] + 0.08], steel);
    }
  }
  if (tier === 'skyline') return;
  for (let i = 1; i < 3; i++) {
    const y = y0 + (i * (y1 - y0)) / 3;
    for (const z of [z0, z1])
      box(out, 'rail', [x0, y, z - 0.075], [x1, y + 0.09, z + 0.075], steel);
    for (const x of [x0, x1])
      box(out, 'rail', [x - 0.075, y, z0], [x + 0.075, y + 0.09, z1], steel);
  }
}

function hall(out, [x0, y0, z0, x1, y1, z1], tier, color) {
  box(out, 'wall', [x0, y0, z0], [x1, y1, z1], color);
  if (tier === 'skyline') return;
  const strips = tier === 'master' ? 3 : 2;
  for (let i = 1; i <= strips; i++) {
    const y = y0 + (y1 - y0) * (i / (strips + 1));
    for (const z of [z0, z1])
      box(
        out,
        'wall',
        [x0 + 0.11, y - 0.059, z - 0.014],
        [x1 - 0.11, y + 0.059, z + 0.014],
        tint(color, 0.913),
      );
  }
}

function terrace(out, tier) {
  const flights = [
    [-43, -30, 10.46, 16.32, 16.4, 29.4],
    [-29.7, -16.2, 16.32, 22.58, 10.5, 27.3],
    [-15.9, -3, 22.58, 29.26, 3.6, 20.5],
  ];
  for (const [x0, x1, y0, y1, z0, z1] of flights) {
    const rows = tier === 'master' ? 13 : tier === 'district' ? 7 : 3;
    const dx = (x1 - x0) / rows;
    for (let i = 0; i < rows; i++) {
      const x = x0 + i * dx;
      const y = y0 + ((y1 - y0) * (i + 1)) / rows;
      box(out, 'wall', [x, y0 - 0.82, z0], [x + dx, y, z1], tint(concrete, 0.95 + i * 0.007));
    }
    if (tier === 'skyline') continue;
    box(out, 'foundation', [x1 - 2.4, y1, z0 + 0.7], [x1 - 0.38, y1 + 0.48, z0 + 5.1], concrete);
    box(out, 'roof', [x1 - 2.25, y1 + 0.48, z0 + 0.83], [x1 - 0.51, y1 + 0.62, z0 + 4.97], leaves);
  }
}

function convention(out, tier) {
  box(out, 'foundation', [-50, 0, -30], [50, 0.37, 30], paving);
  box(out, 'foundation', [-48, 0.37, -29], [47, 2.2, -5], concrete);
  for (const [x, z] of [
    [-44, 23],
    [-26, 23],
    [31, 23],
    [44, 23],
    [-45, -16],
    [44, -18],
  ]) {
    box(out, 'wall', [x - 0.85, 0.37, z - 0.84], [x + 0.85, 11.55, z + 0.84], concrete);
  }
  glazing(out, -41, 42, -26, 14, 0.39, 10.38, tier, false);
  hall(out, [-50, 10.38, 4, 49.9, 11.62, 30], tier, pale);
  hall(out, [-50, 11.62, -30, -22.7, 26.94, 13.2], tier, tint(concrete, 1.014));
  hall(out, [5.4, 11.62, -29.9, 50, 20.04, 30], tier, pale);
  hall(out, [-23, 20.04, -30, 50, 29, 1.35], tier, concrete);
  hall(out, [13.1, 20.04, 1.35, 50, 27.88, 24.65], tier, tint(concrete, 1.04));
  hall(out, [-46, 27.05, -23.8, -20, 35.35, 8.3], tier, tint(concrete, 0.98));
  hall(out, [-19.98, 29.1, -29.1, 49.65, 35.8, 5.2], tier, tint(concrete, 0.97));
  hall(out, [20.87, 27.86, 14.2, 49.45, 35.86, 29.5], tier, pale);
  glazing(out, -19.96, 13.2, -19.2, 3.8, 11.6, 20.02, tier, false);
  glazing(out, -14, 20.8, 2.8, 12.1, 27.94, 34.96, tier, false);
  terrace(out, tier);
  const y = 35.85;
  box(out, 'wall', [-48.55, 34.9, -29.7], [49.6, y, 29.65], concrete);
  box(out, 'roof', [-49.5, 45.59, -29.9], [50, 47, 30], roof);
  glazing(out, -48.75, 49.38, -29.4, 29.45, y, 45.61, tier, true);
  for (const z of [-28.74, 28.8]) {
    const panels = tier === 'skyline' ? 3 : 6;
    for (let i = 0; i < panels; i++) {
      const a = -47.4 + (i * 95.5) / panels,
        b = -47.4 + ((i + 1) * 95.5) / panels;
      const h0 = i % 2 === 0 ? y + 0.1 : 45.3;
      const h1 = i % 2 === 0 ? 45.3 : y + 0.1;
      tube(out, 'rail', [a, h0, z], [b, h1, z], 0.26, steel, 4);
    }
  }
  if (tier === 'skyline') return;
  for (const x of [-25, -7, 12, 30]) {
    box(out, 'roof', [x, 46.85, -18.1], [x + 5.2, 46.99, -8.9], tint(roof, 0.79));
  }
}

export const buildMaster = (out) => convention(out, 'master');
export const buildDistrict = (out) => convention(out, 'district');
export const buildSkyline = (out) => convention(out, 'skyline');
