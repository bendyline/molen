// Ellisland Farm: Ellisland Farm near Dumfries, the farm Robert Burns built: a low whitewashed farmhouse with green window frames, a steep slate roof and end chimneys, with white outbuildings round a cobbled yard.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ellisland_farm',
  title: 'Ellisland Farm',
  anchor: [-3.68019113,55.13738973],
  heading: 63.435,
  description: 'Ellisland Farm near Dumfries, the farm Robert Burns built: a low whitewashed farmhouse with green window frames, a steep slate roof and end chimneys, with white outbuildings round a cobbled yard.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[8.96,3.97],[8.89,-3.52],[-8.74,-4.12],[-9.28,3.05]]}],
  parts: [],
  ground: {
    x: -36.6,
    z: -25.9,
    step: 6,
    nx: 13,
    h: [-1.6,-1.7,-1.8,-1.8,-1.8,-1.9,-2,-2.1,-2.1,-2.3,-2.7,-3.2,-3.6,-0.8,-0.8,-0.7,-0.9,-0.9,-1,-1,-1.1,-1.2,-1.4,-1.5,-1.9,-2.4,-0.1,-0.2,-0.2,-0.3,-0.3,-0.4,-0.5,-0.6,-0.6,-0.8,-1,-1.2,-1.4,0.2,0.1,0.1,0,-0.1,-0.1,-0.2,-0.3,-0.4,-0.5,-0.6,-0.7,-0.9,0.3,0.2,0.2,0.1,0.1,0,0,-0.1,-0.2,-0.3,-0.4,-0.5,-0.6,0.3,0.3,0.2,0.2,0.1,0.1,0.1,0,-0.1,-0.2,-0.2,-0.3,-0.5,0.4,0.3,0.2,0.2,0.1,0.1,0.1,0,0,-0.1,-0.2,-0.3,-0.3,0.4,0.3,0.3,0.2,0.1,0.1,0.1,0.1,0,-0.1,-0.1,-0.2,-0.3,0.4,0.3,0.3,0.2,0.1,0.1,0.1,0.1,0,-0.1,-0.1,-0.2,-0.2,0.4,0.3,0.3,0.2,0.2,0.1,0.1,0.1,0,0,0,-0.1,-0.1,0.4,0.3,0.3,0.3,0.2,0.1,0.1,0.1,0.1,0.1,0,0,-0.1,0.4,0.3,0.3,0.2,0.2,0.1,0.1,0.1,0.1,0.1,0,0,-0.1]
  }
};

const design = {
  front: 3,
  tone: { wall: 'dedcd4', roof: '4c5056', base: '9a968c', trim: '8a8276', glass: '303c42', door: '2c5a44' },
  mat: { wall: 'plaster_lime', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 3.2,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 3.4,
        w: 0.95,
        h: 0.55,
        sillAt: 0.25,
        frame: '2c5a44',
        surround: 'flat',
        trim: '2c5a44',
        lights: [3,4]
      },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 43, over: 0.12, gableColor: 'dedcd4', gables: [0,2], verge: 'coped' }
    },
    {
      of: { ring: [[-16.5,28.2],[-15,5.3],[-8.4,5.6],[-9.7,28.8]] },
      h: 2.7,
      floors: 1,
      face: { style: 'cottage', bay: 6, w: 0.7, h: 0.35, sillAt: 0.35, frame: '2c5a44' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 38, over: 0.15, gableColor: 'dedcd4', maxGable: 12 },
      y: 0.02
    },
    {
      of: { ring: [[7.2,22],[8,6.6],[14.8,7.1],[14.1,22.4]] },
      h: 2.7,
      floors: 1,
      face: { style: 'cottage', bay: 6, w: 0.7, h: 0.35, sillAt: 0.35, frame: '2c5a44' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 38, over: 0.15, gableColor: 'dedcd4', maxGable: 12 },
      y: 0.02
    },
    {
      of: { ring: [[6.4,31.5],[6.7,26.5],[29.1,27.4],[29,32.3]] },
      h: 2.7,
      floors: 1,
      face: { style: 'cottage', bay: 6, w: 0.7, h: 0.35, sillAt: 0.35, frame: '2c5a44' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 38, over: 0.15, gableColor: 'dedcd4', maxGable: 12 }
    },
    {
      of: { ring: [[-32.2,-7.1],[-31.8,-15.6],[-20,-14.7],[-20.7,-6.1]] },
      h: 2.9,
      floors: 1,
      face: { style: 'cottage', bay: 6, w: 0.7, h: 0.35, sillAt: 0.35, frame: '2c5a44' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 38, over: 0.15, gableColor: 'dedcd4', maxGable: 12 }
    },
    {
      of: { ring: [[-15.2,-14],[-15.3,-21.5],[-6.5,-21.5],[-7.1,-14]] },
      h: 2.5,
      floors: 1,
      face: { style: 'cottage', bay: 6, w: 0.7, h: 0.35, sillAt: 0.35, frame: '2c5a44' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 38, over: 0.15, gableColor: 'dedcd4', maxGable: 12 }
    }
  ],
  parts: [
    {
      t: 'chimneys',
      at: [[-8.2,-0.4,7.8,0.7,1.2],[8.1,0.3,7.8,0.7,1.2],[-0.5,-0.1,7.5,0.7,1]],
      pots: 2,
      color: '8a8276'
    },
    { t: 'door', mass: 0, edge: 3, x: 6.6, w: 1.05, h: 2.1, color: '2c5a44', surround: 'flat' },
    { t: 'door', mass: 1, edge: 1, u: 0.3, w: 2, h: 2.2, color: '2c5a44' },
    { t: 'door', mass: 2, edge: 3, u: 0.6, w: 1.6, h: 2.1, color: '2c5a44' },
    { t: 'box', at: [-5.4,1.35,3.72], size: [1.1,0.75,0.06], color: '3a342c' },
    { t: 'wall', path: [[-24,33],[-3,34]], h: 1.3, thick: 0.6, color: '7c766a' },
    { t: 'wall', path: [[2,34],[6,34]], h: 1.3, thick: 0.6, color: '7c766a' }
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
