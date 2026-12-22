/** A translucent harbor gallery cantilevered above folded timber seating. */
import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.2, roughness: 0.36 },
  curtain: { slot: 'wall', localRef: 'palette:#ffffff', metallic: 0.1, roughness: 0.58 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.26, roughness: 0.58 },
  paving: { slot: 'foundation', graph: 'concrete_plain', metallic: 0, roughness: 0.84 },
  timber: { slot: 'trim', graph: 'wood_plain', metallic: 0, roughness: 0.79 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.85 },
};

const glass = ['56747c', '62828b', '6a8a90', '56747a'].map(rgb);
const panels = ['a4b5b4', 'adbdbc', '9badad', 'a0b7b9', 'a7b8b9'].map(rgb);
const timber = rgb('987a62');
const tread = rgb('ad947a');
const pale = rgb('c0c6c3');
const metal = rgb('7d8f90');
const shadow = rgb('637170');
const paving = rgb('a8a59a');
const roof = rgb('888d87');
const top = 21.3106;

function elevation(out, x0, x1, z0, z1, y0, y1, detail) {
  box(out, 'glass', [x0, y0, z0], [x1, y1, z1], glass[0]);
  if (!detail.window) return;
  for (let k = 1; k < detail.window; k++) {
    const x = x0 + ((x1 - x0) * k) / detail.window;
    const z = z0 + ((z1 - z0) * k) / detail.window;
    for (const v of [z0, z1])
      box(out, 'metal', [x, y0, v - 0.04], [x + 0.066, y1, v + 0.04], metal);
    for (const u of [x0, x1])
      box(out, 'metal', [u - 0.04, y0, z], [u + 0.04, y1, z + 0.064], metal);
  }
}

function gallery(out, detail) {
  box(out, 'metal', [-16.25, 13.1, -27.6], [16.25, 13.7, 28.68], pale);
  if (!detail.skin) {
    box(out, 'curtain', [-16.11, 13.58, -27.55], [16.11, 20.89, 28.55], panels[1]);
  } else {
    for (let i = 0; i < detail.skin; i++) {
      const a = i / detail.skin;
      const b = (i + 1) / detail.skin;
      const x0 = -16.11 + 32.22 * a;
      const x1 = -16.11 + 32.22 * b;
      const z0 = -27.55 + 56.1 * a;
      const z1 = -27.55 + 56.1 * b;
      const tone = panels[(i * 7 + Math.floor(i / 5)) % panels.length];
      for (const z of [-27.55, 28.55]) {
        box(out, 'curtain', [x0, 13.59, z - 0.12], [x1, 20.94, z + 0.12], tone);
      }
      for (const x of [-16.11, 16.11]) {
        box(out, 'curtain', [x - 0.12, 13.59, z0], [x + 0.12, 20.94, z1], tone);
      }
    }
  }
  box(out, 'glass', [-13.9, 15.03, 28.58], [13.9, 17.82, 28.81], glass[2]);
  box(out, 'metal', [-14.1, 17.81, 28.59], [14.1, 17.97, 28.88], pale);
  box(out, 'roof', [-16.33, 20.89, -27.7], [16.33, top, 28.82], roof);
  box(out, 'timber', [-15.92, 12.81, 4.04], [15.92, 13.22, 28.67], timber);
  if (detail.skin >= 18) {
    for (let x = -13.8; x <= 14; x += 1.99)
      box(out, 'metal', [x, 15.02, 28.75], [x + 0.09, 17.84, 28.9], metal);
    for (const x of [-10.3, 6.8])
      box(out, 'glass', [x, top - 0.03, -21.9], [x + 2.4, top, 18.7], glass[1]);
  }
}

function fold(out, detail) {
  box(out, 'paving', [-17.25, 0, -28.81], [17.25, 0.41, 30.0], paving);
  elevation(out, -14.55, 14.55, -26.6, 4.29, 0.39, 5.92, detail);
  elevation(out, -15.07, 15.05, -26.55, 3.98, 5.67, 13.19, detail);
  box(out, 'paving', [-12.7, 0.37, -24.9], [10.4, 13.16, -6.4], shadow);
  box(out, 'metal', [-15.51, 5.52, -26.85], [15.51, 5.92, 4.39], metal);
  const first = 6.5;
  const last = 29.1;
  for (let i = 0; i < detail.steps; i++) {
    const z = last - ((last - first) * i) / detail.steps;
    const y1 = 0.55 + ((i + 1) * 5.95) / detail.steps;
    box(out, 'timber', [-13.7, 0.4, 4.15], [13.63, y1, z], i % 2 ? tread : timber);
  }
  const offset = 1.0;
  const media = (y, z, x) => [
    [x + 4.12, y, z + 3.49],
    [x + 4.12, y, z - 3.49],
    [x - 4.12, y, z - 3.49],
    [x - 4.12, y, z + 3.49],
  ];
  loft(
    out,
    'metal',
    [media(8.3, 19.96, offset), media(11.47, 16.21, offset), media(13.12, 13.9, offset)],
    shadow,
  );
  box(out, 'glass', [-2.9, 8.28, 20.2], [4.89, 9.37, 23.26], glass[0]);
  if (!detail.window) return;
  for (const x of [-13.72, 13.65]) {
    beam(out, 'metal', [x, 1.15, 29.06], [x, 7.19, 6.48], 0.075, 0.085, metal);
    for (let i = 0; i <= detail.steps; i += 2) {
      const frac = i / detail.steps;
      const z = last - (last - first) * frac;
      const y = 0.41 + 5.88 * frac;
      beam(out, 'metal', [x, y, z], [x, y + 0.78, z], 0.045, 0.045, metal);
    }
  }
}

function build(out, detail) {
  fold(out, detail);
  gallery(out, detail);
}

export const buildSkyline = layered((out) => build(out, { steps: 4, skin: 0, window: 0 }));
export const buildDistrict = layered((out) => build(out, { steps: 9, skin: 8, window: 5 }));
export const buildStreet = layered((out) => build(out, { steps: 16, skin: 18, window: 9 }));
export const buildCloseup = layered((out) => build(out, { steps: 24, skin: 30, window: 14 }));
