// Yamagata Castle: The rebuilt great east gate of Yamagata Castle. A roofed outer gate on the moat leads into a walled square court; there a long white gallery with a grey tiled roof stands on high stone bases and carries over the main timber gate.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yamagata_castle',
  title: 'Yamagata Castle',
  anchor: [140.33079467227955,38.25525549167565],
  heading: -74,
  description: 'The rebuilt great east gate of Yamagata Castle. A roofed outer gate on the moat leads into a walled square court; there a long white gallery with a grey tiled roof stands on high stone bases and carries over the main timber gate.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  bury: 3.5,
  tone: { wall: 'ece9e0', wall2: '5a4433', roof: '565b61', trim: 'd8d4c9', base: '918f86', glass: '33302c', door: '4a3524' },
  mat: { wall: 'plaster_lime', wall2: 'wood_vertical', roof: 'tile_ceramic', trim: 'plaster_lime', base: 'stone_drywall' },
  masses: [
    {
      of: { ring: [[-41.6,-12.29],[-42.63,-2.24],[-12.48,0.82],[-9.06,-34.06],[-20.37,-35.21],[-22.76,-10.38]] },
      y: 5.3,
      h: 3.8,
      floors: 1,
      face: { style: 'slits', bay: 3.7, w: 1.5, h: 0.3, sillAt: 0.42, lights: [5,1] },
      base: false,
      cornice: 'eaves',
      roof: { type: 'irimoya', pitch: 31, over: 1.1, gablet: 0.6, lift: 0.25 }
    },
    {
      of: { ring: [[12.68,2.63],[36.32,5.12],[37.31,-4.19],[13.44,-6.61]] },
      y: 4.9,
      h: 3.6,
      floors: 1,
      face: { style: 'slits', bay: 3.7, w: 1.5, h: 0.3, sillAt: 0.42, lights: [5,1] },
      base: false,
      cornice: 'eaves',
      roof: { type: 'irimoya', pitch: 31, over: 1.1, gablet: 0.6, lift: 0.25 }
    },
    {
      of: { rect: [-0.3,5.05,7.4,1.1,5.1] },
      y: 4.1,
      h: 0.4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 32, over: 0.95 }
    },
    {
      of: { rect: [-3,2.93,1,1.9,5.1] },
      y: 3,
      h: 0.3,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 95.1, pitch: 32, over: 0.5 }
    },
    {
      of: { rect: [2.5,3.43,1,1.9,5.1] },
      y: 3,
      h: 0.3,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 95.1, pitch: 32, over: 0.5 }
    },
    {
      of: { rect: [-8.3,2.5,8.4,1.7,11.4] },
      h: 1.9,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'base', color: '918f86' }
    },
    {
      of: { rect: [-8.3,2.5,8.4,0.5,11.4] },
      y: 1.9,
      h: 1.8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 32, over: 0.4 }
    },
    {
      of: { rect: [8.2,3.6,9.2,1.7,-2] },
      h: 1.9,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'base', color: '918f86' }
    },
    {
      of: { rect: [8.2,3.6,9.2,0.5,-2] },
      y: 1.9,
      h: 1.8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 32, over: 0.4 }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'base',
      color: '918f86',
      faces: [
        [[-21.53,-3,-36.57],[-7.74,-3,-35.23],[-9.1,5.3,-34.1],[-20.4,5.3,-35.2]],
        [[-7.74,-3,-35.23],[-9.47,-3,-16.86],[-10.6,5.3,-18.2],[-9.1,5.3,-34.1]],
        [[-9.47,-3,-16.86],[-23.27,-3,-17.84],[-21.9,5.3,-19],[-10.6,5.3,-18.2]],
        [[-23.27,-3,-17.84],[-21.53,-3,-36.57],[-20.4,5.3,-35.2],[-21.9,5.3,-19]],
        [[-22.7,-3,-11.65],[-9.91,-3,-11.65],[-11.3,5.3,-10.4],[-22.76,5.3,-10.4]],
        [[-9.91,-3,-11.65],[-11.39,-3,2.17],[-12.5,5.3,0.8],[-11.3,5.3,-10.4]],
        [[-11.39,-3,2.17],[-43.97,-3,-1.08],[-42.6,5.3,-2.2],[-12.5,5.3,0.8]],
        [[-43.97,-3,-1.08],[-42.72,-3,-13.67],[-41.6,5.3,-12.3],[-42.6,5.3,-2.2]],
        [[-42.72,-3,-13.67],[-22.7,-3,-11.65],[-22.76,5.3,-10.4],[-41.6,5.3,-12.3]],
        [[11.41,-3,3.68],[37.37,-3,6.43],[36.3,4.9,5.1],[12.7,4.9,2.6]],
        [[37.37,-3,6.43],[38.63,-3,-5.28],[37.3,4.9,-4.2],[36.3,4.9,5.1]],
        [[38.63,-3,-5.28],[12.29,-3,-7.93],[13.4,4.9,-6.6],[37.3,4.9,-4.2]],
        [[12.29,-3,-7.93],[11.41,-3,3.68],[12.7,4.9,2.6],[13.4,4.9,-6.6]]
      ]
    },
    { t: 'box', at: [-16.6,4.75,-14.5], size: [11.6,0.5,8.9], deg: 4.8, slot: 'wall2', color: '5a4433' },
    {
      t: 'boxes',
      slot: 'wall2',
      color: '523c2b',
      at: [[-21.5,-1,-17.9,0.7,5.8,0.7,4.8],[-22,-1,-11.4,0.7,5.8,0.7,4.8],[-21.6,-1,-16.2,0.45,5.8,0.45,4.8],[-21.9,-1,-13,0.45,5.8,0.45,4.8],[-21.75,4.1,-14.6,0.8,0.65,8,4.8],[-11.5,-1,-17.3,0.6,5.8,0.6,4.8],[-12,-1,-11.3,0.6,5.8,0.6,4.8],[-20.2,0.1,-17,2.4,3.9,0.18,12],[-20.6,0.1,-12,2.4,3.9,0.18,-2],[-3.2,-0.5,4.75,0.5,4.7,0.4,5.1],[2.65,-0.5,5.3,0.5,4.7,0.4,5.1],[-3,-0.5,2.6,0.3,3.5,0.3,5.1],[2.5,-0.5,3.05,0.3,3.5,0.3,5.1],[-0.28,3.45,5.05,6.2,0.45,0.36,5.1],[-2.7,0.1,3.7,0.14,3.2,1.9,5.1],[2.1,0.1,4.15,0.14,3.2,1.9,5.1]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '565b61',
      faces: [[[-21.6,5.75,-19.4],[-22.45,5.75,-10.6],[-23.95,5,-10.75],[-23.1,5,-19.55]]]
    }
  ],
  eastern: 'jp'
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
