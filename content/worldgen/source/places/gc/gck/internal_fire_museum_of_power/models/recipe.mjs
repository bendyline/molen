// Internal Fire Museum of Power: The Internal Fire Museum of Power at Tan-y-Groes in Ceredigion: plain engine halls clad in corrugated steel sheet, with low gabled roofs and green doors, with exhaust pipes from the working engines.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'internal_fire_museum_of_power',
  title: 'Internal Fire Museum of Power',
  anchor: [-4.49134218,52.11997401],
  heading: 69.775,
  description: 'The Internal Fire Museum of Power at Tan-y-Groes in Ceredigion: plain engine halls clad in corrugated steel sheet, with low gabled roofs and green doors, with exhaust pipes from the working engines.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: '8d9490', roof: '747b7e', base: '77746c', trim: '6e7672', glass: '34424a', door: '3c5e48' },
  mat: { wall: 'metal_painted', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-14.25,-0.40000000000000036,11.299999999999999,22,0] },
      h: 5.4,
      floors: 1,
      face: { style: 'modern', bay: 3.6, w: 1.2, h: 0.25, sillAt: 0.35 },
      base: { h: 0.9, out: 0.06, color: '9a6a54' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 18, over: 0.3, maxGable: 26 }
    },
    {
      of: { rect: [-3.1499999999999995,-0.40000000000000036,11.1,22,0] },
      h: 5.3,
      y: 0.02,
      floors: 1,
      face: { style: 'modern', bay: 3.6, w: 1.2, h: 0.25, sillAt: 0.35 },
      base: { h: 0.9, out: 0.06, color: '9a6a54' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 18, over: 0.3, maxGable: 26 }
    },
    {
      of: { rect: [11.25,1.6500000000000004,17.700000000000003,18.3,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'modern', bay: 3.6, w: 1.2, h: 0.25, sillAt: 0.35 },
      base: { h: 0.9, out: 0.06, color: '9a6a54' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 15, dir: 0, gables: [1,3], over: 0.25, maxGable: 20 },
      y: 0.04
    }
  ],
  parts: [
    { t: 'door', at: [-8.7,10.66], deg: 0, w: 2.6, h: 3, lights: [2,2] },
    { t: 'door', at: [11,10.86], deg: 0, w: 1.6, h: 2.4 },
    {
      t: 'sign',
      at: [-8.7,10.72],
      deg: 0,
      y: 3.6,
      h: 0.55,
      text: 'INTERNAL FIRE\nMUSEUM OF POWER',
      color: 'e8e4d4',
      board: '2c4436',
      w: 9
    },
    {
      t: 'rods',
      lines: [[[-20.5,0,-6],[-20.5,8.6,-6],0.28],[[-20.5,0,-3.5],[-20.5,7.8,-3.5],0.22],[[-20.5,1.2,2],[-20.5,7,2],0.45]],
      color: '5a4a40'
    },
    { t: 'box', at: [15,0,-9.2], size: [4.5,2.4,2.6], color: '3c5e48' }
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
