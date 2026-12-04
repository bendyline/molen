/** Library modules, open central entrance and the external diagonal screen. */
import {
  beam,
  chamferedRectangle,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.81 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.81 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.64 },
  glass: {
    slot: 'window',
    localRef: 'palette:#607772',
    name: 'Glazed reading room bands',
    roughness: 0.4,
  },
};
const terracotta = rgb('aa614a'),
  deepRed = rgb('975847'),
  light = rgb('b67051');
const concrete = rgb('b8a99a'),
  roof = rgb('968775'),
  green = rgb('5b746f');
const dark = rgb('405958'),
  frame = rgb('b7a592'),
  band = rgb('79534a');

function slab(out, lo, hi, tint) {
  box(out, 'wall', lo, hi, tint);
  box(
    out,
    'roof',
    [lo[0] - 0.22, hi[1] - 0.18, lo[2] - 0.21],
    [hi[0] + 0.19, hi[1] + 0.35, hi[2] + 0.2],
    roof,
  );
}

function screen(out, detail, x0, x1, z, y0, y1) {
  const number = [4, 7, 10, 14][detail];
  for (let i = 0; i < number; i++) {
    const x = x0 + ((x1 - x0) * (i + 0.35)) / number;
    const f = i / Math.max(1, number - 1);
    const skew = 9.2 + 7.3 * Math.sin(f * Math.PI);
    const sign = i % 3 === 1 ? -1 : 1;
    const top = Math.min(x1 - 1.2, Math.max(x0 + 1.2, x + sign * skew));
    beam(out, 'frame', [x, y0, z], [top, y1, z], 0.138, 0.31, frame);
    if (detail >= 2)
      beam(
        out,
        'frame',
        [x, (y0 + y1) / 2, z - 0.21],
        [(top + x) / 2, (y0 + y1) / 2, z + 1.13],
        0.09,
        0.09,
        band,
      );
  }
  for (const y of [y0, (y0 + y1) / 2, y1])
    beam(out, 'frame', [x0, y, z], [x1, y, z], 0.23, 0.28, band);
}

function contemporary(out, detail) {
  slab(out, [-58, 2.25, -30], [7.8, 28.58, 28.1], terracotta);
  slab(out, [-55.5, 28.44, -26.1], [7.9, 34.85, 20.38], deepRed);
  box(out, 'glass', [-55.42, 2.17, 26.64], [7.6, 8.53, 28.4], dark);
  for (const y of [10.1, 15.0, 19.84, 24.71, 30.02]) {
    const end = y >= 28.4 ? 20.38 : 28.1;
    box(out, 'glass', [-54.15, y, end - 0.18], [3.5, y + 1.94, end + 0.14], green);
    box(out, 'frame', [-55.5, y - 0.14, end - 0.13], [7.6, y + 0.035, end + 0.39], band);
  }
  screen(out, detail, -56.8, 5.85, 29.55, 8.8, 28.3);
  if (detail >= 1) screen(out, detail, -52.7, 6.45, 21.25, 29.44, 34.38);
}

function historic(out, detail) {
  slab(out, [16.9, 2.33, -26.1], [59.15, 24.45, 23.6], deepRed);
  slab(out, [18.16, 24.29, -23.45], [55.12, 28.21, 18.6], light);
  for (const y of [7.13, 12.57, 17.8]) {
    box(out, 'glass', [19.08, y, 23.47], [56.87, y + 2.75, 23.85], dark);
    box(out, 'frame', [18.4, y - 0.1, 23.38], [57.6, y + 0.095, 24.04], band);
  }
  screen(out, detail, 18.3, 57.42, 25.21, 6.63, 23.6);
  if (detail >= 2) {
    for (const z of [-23, -16, -9, -2, 5, 12]) {
      box(out, 'frame', [57.7, 5.3, z - 0.067], [59.83, 24.05, z + 0.067], band);
    }
  }
}

function join(out, detail) {
  loft(
    out,
    'base',
    [
      chamferedRectangle(0.3, -2.95, -0.8, 121, 65, 2.05),
      chamferedRectangle(0.3, 2.31, -0.8, 121, 65, 2.05),
    ],
    concrete,
  );
  box(out, 'glass', [6.07, 2.26, -19.1], [19.13, 20.89, 19.42], green);
  box(out, 'roof', [6.04, 20.87, -20.15], [19.1, 21.74, 20.35], roof);
  const steps = [3, 5, 7, 9][detail];
  for (let i = 0; i < steps; i++) {
    const f = i / steps;
    box(out, 'base', [-11.98, -0.27, 22.42], [27.7, 0.1 + 2.19 * f, 40.0 - 7.8 * f], concrete);
  }
  if (detail >= 1)
    for (const x of [7.0, 10.4, 13.8, 17.2])
      box(out, 'frame', [x - 0.07, 2.27, 19.41], [x + 0.07, 20.82, 19.56], band);
}

function build(out, detail) {
  join(out, detail);
  contemporary(out, detail);
  historic(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
