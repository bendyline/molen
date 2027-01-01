// Hollensbury Spite House: Hollensbury Spite House on Queen Street, Alexandria: a tiny house filling a former alley between two neighbours, its blue painted brick front holding one window and a black door below and one window above, with yellow frames and black shutters.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hollensbury_spite_house',
  title: 'Hollensbury Spite House',
  anchor: [-77.0450946,38.8073005],
  heading: -0.1658062789394613,
  description: 'Hollensbury Spite House on Queen Street, Alexandria: a tiny house filling a former alley between two neighbours, its blue painted brick front holding one window and a black door below and one window above, with yellow frames and black shutters.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[1.6,5.08],[1.29,-5.25],[-1.54,-5.25],[-1.23,5.08]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '2857a0', roof: '45484c', trim: 'cfae5e', base: '33456a', glass: '3a444a', door: '1f2022' },
  mat: { wall: 'brick', roof: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 6.5,
      floors: 2,
      face: 'blank',
      base: { h: 0.35, out: 0.02 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.25, coping: '1e2026' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 0.5599999999999999,
      y: 0.8,
      w: 0.62,
      h: 1.95,
      head: 'flat',
      surround: 'lintel',
      trim: '2857a0',
      frame: 'cfae5e',
      lights: [3,4]
    },
    { t: 'box', at: [-1.19,0.8,5.1899999999999995], size: [0.26,1.95,0.08], color: '1f2022' },
    { t: 'box', at: [-0.11,0.8,5.1899999999999995], size: [0.26,1.95,0.08], color: '1f2022' },
    { t: 'door', at: [0.82,5.13], y: 0.25, w: 0.9, h: 2.3, color: '1f2022', surround: 'lintel' },
    { t: 'box', at: [0.82,2.55,5.159999999999999], size: [1.02,0.4,0.08], color: 'cfae5e' },
    { t: 'box', at: [0.82,2.62,5.21], size: [0.86,0.26,0.03], color: '3a444a', slot: 'glass', bars: false },
    { t: 'box', at: [0.32999999999999996,0.25,5.17], size: [0.08,2.35,0.09], color: 'cfae5e' },
    { t: 'box', at: [1.31,0.25,5.17], size: [0.08,2.35,0.09], color: 'cfae5e' },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 1.25,
      y: 4.1,
      w: 0.85,
      h: 1.6,
      head: 'flat',
      surround: 'lintel',
      trim: '2857a0',
      frame: 'cfae5e',
      lights: [3,4],
      shutters: { color: '1f2022', kind: 'louvre', w: 0.42 }
    },
    { t: 'box', at: [0.05,3.4,5.1499999999999995], size: [0.42,0.3,0.06], color: '2e2620' },
    { t: 'box', at: [-1.15,3.3,5.1499999999999995], size: [0.2,0.2,0.05], color: '1f2022' },
    { t: 'box', at: [1.25,3.3,5.1499999999999995], size: [0.2,0.2,0.05], color: '1f2022' },
    { t: 'box', at: [0.05,6.3,5.22], size: [2.95,0.3,0.28], color: '2b2d33' },
    { t: 'box', at: [0.05,6.6,5.279999999999999], size: [3,0.14,0.4], color: '1e2026' },
    { t: 'chimneys', pots: false, color: '7d4c40', at: [[0.7,-3.8,7.6,0.5,0.6,0]] }
  ],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
