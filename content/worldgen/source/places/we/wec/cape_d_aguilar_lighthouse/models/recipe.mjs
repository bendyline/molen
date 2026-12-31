// Cape D'Aguilar Lighthouse: Cape D’Aguilar Lighthouse in Hong Kong: a short stout white stone tower with a heavy moulded cornice, a rail round its flat top, a small light, and a door framed in rough granite blocks above a few steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cape_d_aguilar_lighthouse',
  title: 'Cape D\'Aguilar Lighthouse',
  anchor: [114.2591425,22.2089858],
  heading: 0,
  description: 'Cape D’Aguilar Lighthouse in Hong Kong: a short stout white stone tower with a heavy moulded cornice, a rail round its flat top, a small light, and a door framed in rough granite blocks above a few steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'eeede7', trim: 'e8e6de', roof: '5f6468', base: '9a958a', glass: '303c45', door: 'e4e2da' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'slate', base: 'stone_granite' },
  masses: [],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 8,
      r: 3.05,
      top: 2.4,
      color: 'eeede7',
      door: { deg: 0, y: 0.9, w: 1.3, h: 2.5, color: 'e4e2da' },
      windows: { n: 1, deg: 0, from: 5.4, to: 5.6, w: 0.8, h: 0.7, frame: false },
      gallery: { out: 0.45, style: 'corbel', color: '4a4e52' },
      lantern: false
    },
    {
      t: 'turned',
      at: [0,0],
      n: 24,
      slot: 'trim',
      color: 'e2e0d8',
      layers: [[7,2.52],[7.02,2.72],[7.2,2.72],[7.22,2.52]]
    },
    {
      t: 'turned',
      at: [0,0],
      n: 20,
      slot: 'base',
      color: '9a958a',
      layers: [[0.02,3.0999999999999996],[0.04,3.3],[0.87,3.3],[0.89,3.0999999999999996]]
    },
    {
      t: 'boxes',
      slot: 'base',
      color: '9a958a',
      at: [[-0.95,1.1,2.95,0.55,0.45,0.45,0],[0.95,1.1,2.95,0.55,0.45,0.45,0],[-1,1.65,2.895,0.55,0.45,0.45,0],[1,1.65,2.895,0.55,0.45,0.45,0],[-0.95,2.2,2.8400000000000003,0.55,0.45,0.45,0],[0.95,2.2,2.8400000000000003,0.55,0.45,0.45,0],[-1,2.75,2.785,0.55,0.45,0.45,0],[1,2.75,2.785,0.55,0.45,0.45,0],[-0.6,3.35,2.72,0.55,0.45,0.45,0],[0,3.55,2.7,0.55,0.5,0.45,0],[0.6,3.35,2.72,0.55,0.45,0.45,0],[0,0,4,1.6,0.3,1.2,0],[0,0,3.6,1.6,0.6,0.8,0]]
    },
    { t: 'rods', color: 'd4d6d8', lines: [[[0,8,0],[0,9.2,0],0.09]] },
    { t: 'turned', at: [0,0], n: 10, slot: 'trim', color: '35424c', layers: [[9.15,0.3],[9.65,0.3],[9.8,0]] }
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
