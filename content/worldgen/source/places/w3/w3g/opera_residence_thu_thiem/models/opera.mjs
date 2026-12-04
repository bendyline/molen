/** The Scala and Massimo residential blocks and their unified podium. */
import {
  chamferedRectangle,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.24, roughness: 0.29 },
  wall: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.83 },
  edge: { slot: 'trim', graph: 'metal_painted', metallic: 0.22, roughness: 0.5 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.84 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.86 },
};
const silver = rgb('d4d7d0');
const foundation = rgb('b9b3a4');
const glass = rgb('648793');
const darkGlass = rgb('3f6472');
const pool = rgb('5b9fa8');
const roof = rgb('8d9790');
const grass = rgb('859972');
const dark = rgb('778483');

function slab(out, slot, x, z, width, depth, bottom, top, tint, corner = 3) {
  loft(
    out,
    slot,
    [
      chamferedRectangle(x, bottom, z, width, depth, corner),
      chamferedRectangle(x, top, z, width, depth, corner),
    ],
    tint,
  );
}

function curvedEdge(x, z, width, depth, y, phase) {
  const w = width / 2,
    d = depth / 2;
  const wave = 1.14 * Math.sin(phase);
  return [
    [-w + 3, -d],
    [-w, -d + 5],
    [-w - 0.5, -d * 0.1],
    [-w + 0.8, d - 4],
    [-w + 7.7, d + 0.6 + wave],
    [-w * 0.15, d + 2.3 + wave],
    [w * 0.3, d + 1.3 - wave],
    [w - 4, d - 0.25],
    [w, d - 5],
    [w - 1.0, -d + 3.9],
    [w - 5, -d - 0.55],
    [0, -d - 0.5],
  ].map(([u, v]) => [x + u, y, z + v]);
}

function tower(out, detail, x, z, width, depth, height, phase) {
  const base = 16.1;
  const shoulder = height - 3.65;
  slab(out, 'glass', x, z, width - 0.55, depth - 0.45, base, shoulder, glass, 3.8);
  slab(out, 'wall', x, z, width - 3.8, depth - 3.6, shoulder - 0.21, shoulder + 0.43, silver, 3.0);
  slab(
    out,
    'edge',
    x - 1.6,
    z + 0.86,
    width * 0.45,
    depth * 0.69,
    shoulder + 0.2,
    height,
    silver,
    2,
  );
  for (let f = 1; f <= 20; f += detail.floorStep) {
    const y = base + ((shoulder - base) * (f - 0.5)) / 20;
    const angle = phase + f * 0.22;
    const edge = curvedEdge(x, z, width + 0.9, depth + 0.9, y, angle);
    loft(out, 'edge', [edge, edge.map(([x, y, z]) => [x, y + 0.27, z])], silver);
    if (!detail.glassRails) continue;
    const d = depth / 2;
    box(
      out,
      'glass',
      [x - width * 0.33, y + 0.26, z + d + 0.51],
      [x + width * 0.31, y + 1.1, z + d + 0.66],
      darkGlass,
    );
  }
  if (detail.fins === 0) return;
  for (let i = 0; i <= detail.fins; i++) {
    const px = x + (i / detail.fins - 0.5) * (width - 7.8);
    const pz = z + (i / detail.fins - 0.5) * (depth - 7.0);
    for (const side of [-1, 1]) {
      const zz = z + (side * (depth - 0.4)) / 2;
      const xx = x + (side * (width - 0.51)) / 2;
      box(out, 'edge', [px - 0.052, base, zz - 0.07], [px + 0.052, shoulder, zz + 0.07], dark);
      box(out, 'edge', [xx - 0.06, base, pz - 0.06], [xx + 0.06, shoulder, pz + 0.06], dark);
    }
  }
}

function podium(out, detail) {
  slab(out, 'base', 0, -1.2, 111, 72.5, 0, 0.51, foundation, 6);
  slab(out, 'glass', 0, -1.1, 104, 65.8, 0.49, 15.55, darkGlass, 5.5);
  for (const y of [4.5, 8.75, 12.7, 15.75])
    slab(out, 'edge', 0, -1.4, 106.5, 68.0, y, y + 0.43, silver, 6);
  slab(out, 'roof', 0, -1.4, 105.2, 67.0, 16.17, 16.3, roof, 6);
  box(out, 'roof', [-18.0, 16.29, 26], [17.9, 16.7, 30.9], grass);
  box(out, 'glass', [-15.9, 16.306, 5.1], [15.5, 16.333, 13.95], pool);
  if (detail.fins === 0) return;
  for (let i = 0; i <= detail.fins + 5; i++) {
    const x = -47 + (94 * i) / (detail.fins + 5);
    box(out, 'edge', [x - 0.115, 0.52, 31.75], [x + 0.115, 15.74, 31.94], silver);
  }
  for (const x of [-37, 37]) box(out, 'roof', [x - 9.0, 16.3, 25.5], [x + 9.0, 16.85, 30.9], grass);
}

function build(out, detail) {
  podium(out, detail);
  tower(out, detail, -31.6, 8.4, 40.1, 28.7, 94, -0.55);
  tower(out, detail, 31.6, -9.6, 39.9, 31.8, 94, 0.85);
}

export const buildSkyline = (out) => build(out, { floorStep: 4, fins: 0, glassRails: false });
export const buildDistrict = (out) => build(out, { floorStep: 2, fins: 6, glassRails: false });
export const buildStreet = (out) => build(out, { floorStep: 1, fins: 9, glassRails: false });
export const buildCloseup = (out) => build(out, { floorStep: 1, fins: 15, glassRails: true });
