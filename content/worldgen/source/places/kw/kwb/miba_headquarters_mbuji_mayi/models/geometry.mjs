import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { lettering } from '../../../../../../../../packages/worldgen/scripts/stadium-lettering.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  brick: { graph: 'brick_longformat', slot: 'wall', roughness: 0.89, metallic: 0 },
  plaster: { graph: 'plaster_lime', slot: 'wall', roughness: 0.88, metallic: 0 },
  roof: { graph: 'metal_corrugated', slot: 'roof', roughness: 0.87, metallic: 0.08 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.75, metallic: 0.12 },
  glass: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.52,
    metallic: 0.1,
    name: 'Dark glazed administrative entry',
  },
};

const brick = [0.62, 0.44, 0.35];
const wall = [0.81, 0.78, 0.67];
const cream = [0.87, 0.85, 0.77];
const stone = [0.66, 0.64, 0.57];
const tin = [0.56, 0.54, 0.48];
const glass = [0.26, 0.34, 0.35];
const frame = [0.34, 0.38, 0.35];
const sign = [0.79, 0.66, 0.35];

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function skirt(out, x0, x1, z0, z1, y, h) {
  const a = [x0, y, z1];
  const b = [x1, y, z1];
  const c = [x1, y, z0];
  const d = [x0, y, z0];
  const e = [x0 + 1.2, h, z1 - 2.12];
  const f = [x1 - 1.2, h, z1 - 2.12];
  const g = [x1 - 1.2, h, z0 + 2.12];
  const i = [x0 + 1.2, h, z0 + 2.12];
  for (const points of [
    [a, b, f, e],
    [b, c, g, f],
    [c, d, i, g],
    [d, a, e, i],
    [e, f, g, i],
  ])
    face(out, 'roof', points, tin);
}

function windowRun(out, x0, x1, y0, y1, z, count, detail) {
  const w = (x1 - x0) / count;
  for (let i = 0; i < count; i++) {
    const a = x0 + i * w + 0.13;
    const b = x0 + (i + 1) * w - 0.13;
    quad(
      out,
      'glass',
      [
        [a, y0, z],
        [b, y0, z],
        [b, y1, z],
        [a, y1, z],
      ],
      [0, 0, 1],
      glass,
    );
    if (detail) {
      box(out, 'frame', [(a + b) / 2 - 0.035, y0, z], [0.035 + (a + b) / 2, y1, z + 0.062], frame);
      box(out, 'plaster', [a - 0.07, y0 - 0.14, z - 0.02], [b + 0.07, y0, z + 0.07], cream);
    }
  }
}

// Retain only the connected T-shaped office carrying the named office point.
// The short roof to the northwest and the back courts remain native.
function office(out, detail) {
  const part = (a, b, c, d, h) => {
    box(out, 'concrete', [a, 0, b], [c, 4.31, d], stone);
    box(out, 'plaster', [a + 0.06, 4.24, b + 0.06], [c - 0.06, h, d - 0.06], wall);
    box(out, 'plaster', [a - 0.04, h - 0.18, b - 0.07], [c + 0.04, h + 0.11, d + 0.06], cream);
    box(out, 'roof', [a - 0.15, h, b - 0.13], [c + 0.15, h + 0.14, d + 0.15], tin);
    skirt(out, a - 0.14, c + 0.14, b - 0.12, d + 0.14, h + 0.11, h + 1.08);
  };
  part(-24.9, -1.51, 19.81, 14.5, 8.89);
  part(19.74, 3.48, 30.75, 14.4, 8.32);
  part(4.09, -23.61, 19.84, -1.34, 8.52);
  box(out, 'brick', [7.45, 0, -27.42], [12.12, 7.83, -23.49], brick);
  box(out, 'roof', [7.21, 7.76, -27.58], [12.31, 8.11, -23.42], tin);
  // Center the canopy where the office faces the nearest paved service lane.
  box(out, 'concrete', [-6.37, 3.41, 14.46], [6.37, 4.31, 17.74], stone);
  for (let i = 0; i < 3; i++)
    box(
      out,
      'concrete',
      [-6.51 - i * 0.17, 3.34, 17.68 + i * 0.37],
      [6.51 + i * 0.17, 4.17 - i * 0.16, 18.11 + i * 0.37],
      stone,
    );
  box(out, 'brick', [-6.76, 7.35, 14.22], [6.76, 8.71, 17.98], brick);
  box(out, 'plaster', [-6.93, 8.66, 14.27], [6.93, 8.95, 18.09], cream);
  for (const x of [-5.83, -2.45, 2.45, 5.83])
    box(out, 'plaster', [x - 0.2, 4.22, 16.94], [x + 0.2, 7.47, 17.38], cream);
  windowRun(out, -5.81, 5.81, 4.33, 7.34, 14.52, 6, detail);
  windowRun(out, -23.54, -7.13, 5.42, 7.29, 14.49, 6, detail);
  windowRun(out, 7.13, 18.59, 5.42, 7.29, 14.49, 4, detail);
  windowRun(out, 21.1, 29.48, 5.42, 7.29, 14.4, 3, detail);
  if (!detail) return;
  for (const x of [-23, -19, -15, -11, -7, -3, 1])
    box(out, 'glass', [x - 1.12, 5.51, -1.51], [x + 1.12, 7.22, -1.4], glass);
  for (const u of [-24.87, 19.79, 30.73])
    for (const z of u === 19.79 ? [-20.3, -15.8, -11.3, -6.8] : [5.9, 9.28, 12.43]) {
      box(out, 'glass', [u - 0.05, 5.57, z - 0.89], [u + 0.05, 7.25, z + 0.89], glass);
    }
  if (detail === 2)
    lettering(out, 'MIBA', {
      width: 5.8,
      height: 0.72,
      y: 7.69,
      z: 18.04,
      color: sign,
      slot: 'frame',
      stroke: 0.095,
    });
}
export const buildSkyline = (out) => office(out, 0);
export const buildDistrict = (out) => office(out, 1);
export const buildMaster = (out) => office(out, 2);
