import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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

function fascia(out) {
  const text = 'MINIERE DE BAKWANGA';
  const y = 5.71;
  const z = 14.62;
  const width = 25.4;
  const height = 0.72;
  const stroke = 0.068;
  lettering(out, text, { width, height, y, z, color: sign, slot: 'frame', stroke });
  const extra = {
    W: [
      [0, 1],
      [0.2, 0],
      [0.47, 0.68],
      [0.74, 0],
      [1, 1],
    ],
    G: [
      [0.93, 0.86],
      [0.72, 1],
      [0.2, 1],
      [0, 0.82],
      [0, 0.16],
      [0.19, 0],
      [0.87, 0],
      [1, 0.22],
      [1, 0.5],
      [0.52, 0.5],
    ],
  };
  const advance = width / text.length;
  for (const [i, char] of [...text].entries()) {
    const shape = extra[char];
    if (!shape) continue;
    const p = ([u, v]) => [(i - text.length / 2) * advance + u * advance * 0.75, y + height * v, z];
    for (let j = 1; j < shape.length; j++)
      beam(out, 'frame', p(shape[j - 1]), p(shape[j]), stroke, stroke, sign);
  }
}

function office(out, detail) {
  box(out, 'concrete', [-28.4, 0, -15.3], [28.4, 0.22, 17.9], stone);
  box(out, 'brick', [-26, 0.21, -11.7], [26, 5.04, 9.66], brick);
  box(out, 'plaster', [-26.27, 0.24, -12], [-14.8, 4.79, 10.55], wall);
  box(out, 'plaster', [14.8, 0.24, -12], [26.27, 4.79, 10.55], wall);
  box(out, 'plaster', [-14.62, 4.6, -10.81], [14.62, 6.56, 11.45], wall);
  box(out, 'plaster', [-14.91, 6.32, -11.14], [14.91, 6.71, 11.77], cream);
  skirt(out, -26.58, 26.58, -12.32, 10.81, 4.79, 5.91);
  skirt(out, -14.55, 14.55, -10.9, 11.41, 6.66, 7.66);
  box(out, 'plaster', [-13.64, 4.81, 9.52], [13.64, 5.45, 14.88], cream);
  box(out, 'plaster', [-13.55, 5.38, 10.42], [13.55, 6.53, 14.6], wall);
  box(out, 'frame', [-12.9, 5.47, 14.584], [12.9, 6.484, 14.616], frame);
  box(out, 'concrete', [-13.6, 0.19, 9.52], [13.6, 0.83, 15.11], stone);
  for (const x of [-12.61, -6.53, 6.53, 12.61]) {
    box(out, 'plaster', [x - 0.33, 0.81, 12.62], [x + 0.33, 4.94, 13.39], cream);
  }
  windowRun(out, -12.4, 12.4, 1.32, 4.45, 9.686, detail ? 8 : 5, detail);
  windowRun(out, -25.59, -15.18, 1.58, 4.15, 10.58, detail ? 4 : 3, detail);
  windowRun(out, 15.18, 25.59, 1.58, 4.15, 10.58, detail ? 4 : 3, detail);
  box(out, 'glass', [-20.36, 1.92, -12.021], [20.36, 3.92, -11.91], glass);
  if (detail)
    for (let i = 1; i < 15; i++) {
      const x = -20.3 + (40.6 * i) / 15;
      box(out, 'plaster', [x - 0.136, 1.89, -12.12], [x + 0.136, 3.98, -11.984], wall);
    }
  for (let i = 0; i < (detail ? 5 : 3); i++) {
    box(out, 'concrete', [-9.52, 0.2, 14.91], [9.52, 0.34 + 0.12 * i, 17.64 - i * 0.52], stone);
  }
  if (detail === 2) fascia(out);
}

export const buildSkyline = (out) => office(out, 0);
export const buildDistrict = (out) => office(out, 1);
export const buildMaster = (out) => office(out, 2);
