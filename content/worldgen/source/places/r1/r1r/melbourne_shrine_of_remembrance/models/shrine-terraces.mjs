/** Granite terraces, the north and south Doric porticos and the copper pyramid. */
import {
  abox,
  fan,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.89, metallic: 0 },
  plinth: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_copper', roughness: 0.78, metallic: 0.16 },
  recess: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.89, metallic: 0 },
};

const granite = rgb('bdb9a7');
const nearlyWhite = rgb('d3cbb4');
const plinth = rgb('aca693');
const band = rgb('ada794');
const copper = rgb('777b69');
const greenCopper = rgb('808471');
const edge = rgb('6f7261');
const doorway = rgb('3f4035');

const levels = {
  skyline: { columns: 6, steps: 4, seams: 0, relief: 0 },
  district: { columns: 10, steps: 7, seams: 2, relief: 0 },
  street: { columns: 14, steps: 13, seams: 4, relief: 5 },
  closeup: { columns: 20, steps: 18, seams: 8, relief: 10 },
};

function frustum(out, slot, x, z, w0, w1, d0, d1, y0, y1, tint) {
  const ring = (w, d, y) => [
    [x - w, y, z + d],
    [x + w, y, z + d],
    [x + w, y, z - d],
    [x - w, y, z - d],
  ];
  const low = ring(w0, d0, y0);
  const high = ring(w1, d1, y1);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, slot, low[i], low[j], high[j], high[i], tint);
  }
  fan(out, slot, high, tint);
}

function column(out, x, z, segments) {
  const s = (i, radius, y) => {
    const a = (-2 * Math.PI * i) / segments;
    return [x + Math.cos(a) * radius, y, z + Math.sin(a) * radius];
  };
  for (let i = 0; i < segments; i++) {
    const variation = i % 2 === 0 ? 1 : 0.969;
    const nextVariation = (i + 1) % 2 === 0 ? 1 : 0.969;
    quad4(
      out,
      'granite',
      s(i, 0.93 * variation, 5.25),
      s(i + 1, 0.93 * nextVariation, 5.25),
      s(i + 1, 0.68 * nextVariation, 14.72),
      s(i, 0.68 * variation, 14.72),
      i % 2 === 0 ? nearlyWhite : granite,
    );
  }
  frustum(out, 'granite', x, z, 0.71, 1.03, 0.71, 0.96, 14.67, 15.55, nearlyWhite);
  if (segments > 6) {
    abox(out, 'granite', [x - 1.05, 15.24, z - 0.99], [x + 1.05, 15.61, z + 0.99], granite);
  }
}

function terrace(out, steps) {
  abox(out, 'plinth', [-35.5, 0, -31.5], [35.5, 0.62, 31.5], plinth);
  abox(out, 'plinth', [-31.3, 0.6, -26.1], [31.3, 2.11, 26.1], granite);
  abox(out, 'granite', [-29.7, 2.1, -25.6], [29.7, 2.37, 25.6], nearlyWhite);
  abox(out, 'plinth', [-25.6, 2.35, -23.0], [25.6, 5.23, 23.0], granite);
  for (const sign of [-1, 1]) {
    for (let i = 0; i < steps; i++) {
      const progress = (i + 1) / steps;
      const a = sign * (37.2 - (i * 14.9) / steps);
      const b = sign * 23.51;
      const width = progress < 0.33 ? 18.1 : 16;
      abox(
        out,
        'plinth',
        [-width, 0, Math.min(a, b)],
        [width, 5.27 * progress, Math.max(a, b)],
        i % 3 === 0 ? nearlyWhite : granite,
      );
    }
    for (const x of [-17.25, 17.25]) {
      abox(
        out,
        'granite',
        [x - 1.08, 2.35, sign * 27.6 - 2.75],
        [x + 1.08, 4.46, sign * 27.6 + 2.75],
        band,
      );
      abox(
        out,
        'granite',
        [x - 1.16, 4.44, sign * 27.6 - 2.85],
        [x + 1.16, 4.79, sign * 27.6 + 2.85],
        nearlyWhite,
      );
    }
  }
}

function portico(out, sign, options) {
  const facadeZ = sign * 22.2;
  const backZ = sign * 15.7;
  const z0 = Math.min(facadeZ, backZ);
  const z1 = Math.max(facadeZ, backZ);
  for (let i = 0; i < 8; i++) column(out, (i - 3.5) * 3.93, sign * 20.56, options.columns);
  abox(out, 'granite', [-15.4, 15.54, z0], [15.4, 17.06, z1], granite);
  abox(out, 'granite', [-15.75, 16.9, z0 - 0.17], [15.75, 17.37, z1 + 0.17], nearlyWhite);
  const A = [-15.72, 17.25, facadeZ];
  const B = [15.72, 17.25, facadeZ];
  const C = [0, 21.6, facadeZ];
  tri(out, 'granite', ...(sign > 0 ? [A, B, C] : [B, A, C]), band);
  const D = [-15.72, 17.25, backZ];
  const E = [15.72, 17.25, backZ];
  const F = [0, 21.6, backZ];
  quad4(out, 'granite', ...(sign > 0 ? [D, A, C, F] : [A, D, F, C]), nearlyWhite);
  quad4(out, 'granite', ...(sign > 0 ? [B, E, F, C] : [E, B, C, F]), nearlyWhite);
  for (let i = 0; i < options.relief; i++) {
    const x = ((i + 0.5) * 24) / options.relief - 12;
    const z = facadeZ * 1.004;
    const height = 0.8 + ((12 - Math.abs(x)) * 1.67) / 12;
    abox(
      out,
      'granite',
      [x - 0.37, 17.43, z - 0.13],
      [x + 0.37, 17.43 + height, z + 0.13],
      granite,
    );
  }
  const entryZ = sign * 16.19;
  abox(out, 'recess', [-2.68, 5.3, entryZ - 0.14], [2.68, 12.64, entryZ + 0.14], doorway);
  abox(out, 'granite', [-3.19, 12.65, entryZ - 0.25], [3.19, 13.13, entryZ + 0.25], nearlyWhite);
}

function pyramid(out, seams) {
  frustum(out, 'granite', 0, 0, 19.2, 18.9, 17.1, 16.9, 18.53, 19.24, nearlyWhite);
  for (let row = 0; row < 9; row++) {
    const width = 18.36 - row * 1.697;
    const depth = 16.48 - row * 1.493;
    const y = 19.22 + row * 1.242;
    frustum(
      out,
      'roof',
      0,
      0,
      width,
      width - 0.55,
      depth,
      depth - 0.5,
      y,
      y + 1.243,
      row % 3 === 0 ? greenCopper : copper,
    );
    for (let i = 1; i <= seams; i++) {
      const t = i / (seams + 1) - 0.5;
      for (const sign of [-1, 1]) {
        const x = t * width * 1.85;
        const z = t * depth * 1.85;
        abox(
          out,
          'roof',
          [x - 0.024, y + 1.134, sign * (depth - 0.28) - 0.13],
          [x + 0.024, y + 1.157, sign * (depth - 0.28) + 0.13],
          edge,
        );
        abox(
          out,
          'roof',
          [sign * (width - 0.34) - 0.15, y + 1.135, z - 0.024],
          [sign * (width - 0.34) + 0.15, y + 1.157, z + 0.024],
          edge,
        );
      }
    }
  }
  frustum(out, 'roof', 0, 0, 4.05, 3.64, 3.78, 3.29, 29.49, 30.68, copper);
  frustum(out, 'granite', 0, 0, 2.05, 2.05, 1.94, 1.94, 30.66, 31.06, granite);
  frustum(out, 'granite', 0, 0, 1.48, 0.96, 1.38, 0.96, 31.06, 32.23, nearlyWhite);
  frustum(out, 'granite', 0, 0, 1.18, 0.23, 1.18, 0.23, 32.23, 32.6, nearlyWhite);
}

function build(out, options) {
  terrace(out, options.steps);
  abox(out, 'granite', [-18.3, 5.19, -16.04], [18.3, 18.63, 16.04], granite);
  for (const sign of [-1, 1]) {
    const x = sign * 18.47;
    abox(out, 'granite', [x - 0.3, 5.25, -14.91], [x + 0.3, 6.11, 14.91], nearlyWhite);
    abox(out, 'granite', [x - 0.41, 16.16, -15.63], [x + 0.41, 17.44, 15.63], nearlyWhite);
    portico(out, sign, options);
  }
  pyramid(out, options.seams);
}

export const buildSkyline = layered((out) => build(out, levels.skyline), { grade: 0 });
export const buildDistrict = layered((out) => build(out, levels.district), { grade: 0 });
export const buildStreet = layered((out) => build(out, levels.street), { grade: 0 });
export const buildCloseup = layered((out) => build(out, levels.closeup), { grade: 0 });
