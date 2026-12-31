// Lake Edward Sanatorium: The surviving Couillard annex of the Lake Edward sanatorium: a long pale concrete and brick block of four storeys with closely spaced windows and a flat roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lake_edward_sanatorium',
  title: 'Lake Edward Sanatorium',
  anchor: [-72.29110663,47.64810169],
  heading: 21.801,
  description: 'The surviving Couillard annex of the Lake Edward sanatorium: a long pale concrete and brick block of four storeys with closely spaced windows and a flat roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[29.53,10.99],[29.34,-10.6],[-29.34,-10.53],[-28.44,10.13]]}], parts: [] };

const design = {
  ground: false,
  front: 3,
  tone: { wall: 'ddd3b8', trim: 'ece6d4', roof: '6a625a', base: '8a6a58', glass: '2f3a42', door: '6a3a2c' },
  mat: { wall: 'stucco', base: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 13.2,
      floors: 4,
      face: { style: 'georgian', bay: 2.6, w: 1.35, h: 0.6 },
      base: { h: 1.2, out: 0.08 },
      courses: [1],
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { rect: [0,0,9,21.9,0] },
      h: 14.6,
      floors: 4,
      y: 0.02,
      face: { style: 'georgian', bay: 2.2, w: 1.2, h: 0.6 },
      base: { h: 1.2, out: 0.08 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 0, w: 1.8, h: 2.8, steps: 3, hood: 'pediment' },
    { t: 'chimneys', at: [[20,0,16.5,1.4,1.4]] }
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
