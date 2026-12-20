import {
  chamferedRectangle,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['roof'];

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.86 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.85 },
  glass: {
    slot: 'window',
    localRef: 'palette:#6e8385',
    name: 'Mall entrance glazing',
    roughness: 0.55,
  },
};
const concrete = rgb('aaa89a'),
  sand = rgb('b9b2a0'),
  warm = rgb('c4bcaa'),
  silver = rgb('b9c2bb'),
  gray = rgb('929f9a'),
  dark = rgb('697d80'),
  blue = rgb('818f92'),
  taupe = rgb('9d9181'),
  lilac = rgb('8a838d');
function B(out, s, x, y, z, w, h, d, c) {
  box(out, s, [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], c);
}
function wing(out, x, z, w, d, h, tint) {
  B(out, 'wall', x, 0.42, z, w, h, d, tint);
  const ring = (y, w, d) => chamferedRectangle(x, y, z, w, d, 0.55);
  loft(out, 'roof', [ring(h + 0.52, w + 0.63, d + 0.61), ring(h + 1.51, w * 0.96, d * 0.91)], gray);
}
function build(out, detail) {
  B(out, 'base', 0, -0.42, -3.06, 205, 0.91, 125, concrete);
  wing(out, 0, -7.17, 194.75, 91.7, 9.15, sand);
  wing(out, -65.44, 0.73, 66.8, 90.7, 10.01, warm);
  wing(out, 70.41, 4.19, 58.17, 86.9, 9.71, sand);
  B(out, 'wall', 3.2, 0.45, 30.47, 50.64, 10.21, 21.5, warm);
  B(out, 'trim', 3.2, 10.31, 35.45, 52.57, 1.25, 15.5, gray);
  B(out, 'glass', 3.2, 0.88, 41.32, 35.18, 8.54, 0.25, dark);
  const portico = (y, w, d) => chamferedRectangle(3.2, y, 45.56, w, d, 1.52);
  loft(
    out,
    'trim',
    [portico(8.89, 48.4, 13.53), portico(11.59, 50.1, 12.91), portico(13.9, 38.1, 11.17)],
    silver,
  );
  B(out, 'wall', 3.22, 10.93, 52.1, 25.04, 1.42, 0.18, blue);
  for (const x of [-17, -11.4, 17.75, 23.2])
    B(out, 'trim', x, 0.49, 48.95, 0.78, 8.51, 0.81, silver);
  const bays = detail > 1 ? 14 : detail ? 10 : 6;
  for (let i = 0; i < bays; i++) {
    const x = -15.75 + ((i + 0.5) * 37.9) / bays;
    B(out, 'trim', x, 1.08, 41.52, 0.12, 7.14, 0.17, silver);
  }
  for (const [x, z, w, tint] of [
    [-74.8, 46.19, 28.9, lilac],
    [-43.8, 46.24, 23.95, taupe],
    [65.2, 47.75, 28.75, taupe],
    [87.1, 47.77, 18.08, blue],
  ]) {
    B(out, 'trim', x, 7.35, z, w, 1.62, 0.29, tint);
    B(out, 'glass', x, 0.79, z, w * 0.92, 5.64, 0.28, dark);
    if (detail)
      for (let i = 1; i < 6; i++)
        B(out, 'trim', x - w * 0.47 + (i * w) / 6, 1.01, z + 0.19, 0.12, 5.11, 0.13, silver);
  }
  if (detail)
    for (const x of [-74, -47, -22, 27, 54, 79]) {
      B(out, 'wall', x, 0.52, -53.21, 10.26, 4.96, 6.59, taupe);
      B(out, 'roof', x, 5.3, -53.5, 10.63, 0.33, 7.06, gray);
    }
  if (detail > 1)
    for (const x of [-66, -37, 31, 65]) {
      B(out, 'roof', x, 10.38, -18.2, 9.22, 1.15, 5.97, silver);
      B(out, 'wall', x, 11.27, -18.18, 8.88, 0.22, 5.72, blue);
    }
}
export const buildSkyline = layered((out) => build(out, 0), { over: LAYERS });
export const buildDistrict = layered((out) => build(out, 1), { over: LAYERS });
export const buildStreet = layered((out) => build(out, 2), { over: LAYERS });
export const buildCloseup = layered((out) => build(out, 3), { over: LAYERS });
