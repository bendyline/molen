/** Oke Are's tapered terracotta lookout and its projecting access gallery. */
import {
  beam,
  chamferedRectangle,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.89 },
  shaft: { slot: 'wall', graph: 'stucco', roughness: 0.87 },
  band: { slot: 'trim', graph: 'concrete_plain', roughness: 0.81 },
  rail: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
  shadow: {
    slot: 'window',
    localRef: 'palette:#484039',
    name: 'Observation and access recess',
    roughness: 0.69,
  },
};

const earth = rgb('b37150'),
  light = rgb('bd825f'),
  dark = rgb('925639');
const slab = rgb('a57558'),
  metal = rgb('44463e'),
  recess = rgb('51483d');

function round(out, slot, levels, n, color) {
  loft(
    out,
    slot,
    levels.map(([y, r]) => radialRing(y, r, r, n)),
    color,
  );
}

function build(out, detail) {
  box(out, 'base', [-3.17, -0.44, -2.83], [3.17, 0.29, 2.83], slab);
  box(out, 'shaft', [-2.75, 0.28, -2.44], [2.75, 1.66, 2.44], earth);
  box(out, 'band', [-2.82, 1.58, -2.51], [2.82, 1.78, 2.51], light);
  const shaft = [
    [1.7, 4.23, 3.71, 0.11],
    [3.0, 4.01, 3.43, 0.12],
    [10.65, 2.83, 2.67, 0.13],
    [12.95, 2.52, 2.46, 0.135],
  ];
  loft(
    out,
    'shaft',
    shaft.map(([y, w, d, c]) => chamferedRectangle(0, y, 0, w, d, c)),
    earth,
  );
  box(out, 'shadow', [-0.51, 0.82, 2.438], [0.51, 2.36, 2.47], recess);
  box(out, 'band', [-0.63, 0.42, 2.47], [0.63, 0.67, 3.05], slab);
  box(out, 'band', [-0.74, 0.15, 2.87], [0.74, 0.43, 3.28], light);
  box(out, 'band', [-0.87, -0.055, 3.0], [0.87, 0.16, 3.49], slab);

  loft(
    out,
    'band',
    [
      chamferedRectangle(0, 12.68, 0, 2.54, 2.61, 0.19),
      chamferedRectangle(0, 13.25, 0, 4.22, 4.07, 0.31),
      chamferedRectangle(0, 13.67, 0, 4.35, 4.18, 0.32),
    ],
    light,
  );
  round(
    out,
    'shaft',
    [
      [13.65, 1.11],
      [14.11, 1.1],
      [17.19, 0.94],
    ],
    [8, 10, 14, 16][detail],
    earth,
  );
  round(
    out,
    'band',
    [
      [17.13, 1.1],
      [17.46, 1.09],
      [18.13, 0.61],
      [18.29, 0.27],
    ],
    [8, 10, 14, 16][detail],
    light,
  );
  const rail = [
    [-1.98, -1.89],
    [-1.98, 1.89],
    [1.98, 1.89],
    [1.98, -1.89],
  ];
  for (let i = 0; i < rail.length; i++) {
    const [x, z] = rail[i],
      [a, b] = rail[(i + 1) % rail.length];
    for (const y of detail === 0 ? [14.72] : [14.12, 14.72])
      beam(out, 'rail', [x, y, z], [a, y, b], 0.093, 0.092, metal);
    const posts = [1, 3, 5, 7][detail];
    for (let j = 0; j < posts; j++) {
      const px = x + ((a - x) * j) / posts,
        pz = z + ((b - z) * j) / posts;
      beam(out, 'rail', [px, 13.64, pz], [px, 14.78, pz], 0.075, 0.072, metal);
    }
  }
  if (detail > 0) {
    for (const s of [-1, 1]) {
      box(
        out,
        'shadow',
        [s * 1.189 - 0.023, 10.59, -0.135],
        [s * 1.189 + 0.045, 11.38, 0.135],
        recess,
      );
      box(out, 'shadow', [-0.14, 15.04, s * 0.99 - 0.022], [0.14, 16.2, s * 0.99 + 0.025], recess);
    }
    for (const [y, r] of [
      [3.0, 1.72],
      [5.6, 1.6],
    ]) {
      const z = r;
      box(out, 'shadow', [-0.15, y, z], [0.15, y + 0.46, z + 0.095], recess);
      if (detail > 1)
        box(out, 'band', [-0.21, y - 0.1, z - 0.015], [0.21, y + 0.02, z + 0.15], dark);
    }
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
