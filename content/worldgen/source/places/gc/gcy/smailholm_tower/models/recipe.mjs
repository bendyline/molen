// Smailholm Tower: Smailholm Tower in the Scottish Borders: a tall rubble-stone tower house with steep gables and few small windows, beside the ragged wall of its barmkin.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'smailholm_tower',
  title: 'Smailholm Tower',
  anchor: [-2.57611214,55.60430432],
  heading: -23,
  description: 'Smailholm Tower in the Scottish Borders: a tall rubble-stone tower house with steep gables and few small windows, beside the ragged wall of its barmkin.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-6.47,4.99],[6.32,5.48],[6.6,-4.67],[-6.04,-5.09]]}], parts: [] };

const design = {
  bury: 1.5,
  tone: { wall: '857567', trim: 'a8735c', roof: '5d5b58', base: '6f6458', glass: '1d1c1b', door: '3a281c' },
  mat: { wall: 'stone_drywall', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 14.2,
      floors: 4,
      face: 'blank',
      cornice: 'none',
      base: { h: 1.2, out: 0.18 },
      roof: { type: 'gable', pitch: 42, gables: [1,3], verge: 'coped', over: 0.1 }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 0, u: 0.3, y: 4.6, w: 0.55, h: 0.8, lights: [1,1], surround: 'flat' },
    { t: 'window', mass: 0, edge: 0, u: 0.68, y: 7.8, w: 0.7, h: 1.1, lights: [1,1], surround: 'flat' },
    { t: 'window', mass: 0, edge: 0, u: 0.35, y: 11.2, w: 0.65, h: 0.9, lights: [1,1], surround: 'flat' },
    { t: 'window', mass: 0, edge: 0, u: 0.72, y: 11.4, w: 0.55, h: 0.8, lights: [1,1], surround: 'flat' },
    { t: 'window', mass: 0, edge: 3, u: 0.5, y: 9.4, w: 0.6, h: 0.95, lights: [1,1], surround: 'flat' },
    { t: 'window', mass: 0, edge: 3, u: 0.34, y: 13.2, w: 0.4, h: 0.6, lights: [1,1], surround: 'flat' },
    { t: 'window', mass: 0, edge: 1, u: 0.55, y: 6.5, w: 0.55, h: 0.8, lights: [1,1], surround: 'flat' },
    { t: 'window', mass: 0, edge: 1, u: 0.4, y: 11, w: 0.65, h: 0.95, lights: [1,1], surround: 'flat' },
    { t: 'window', mass: 0, edge: 2, u: 0.4, y: 8.2, w: 0.55, h: 0.8, lights: [1,1], surround: 'flat' },
    { t: 'window', mass: 0, edge: 2, u: 0.65, y: 12, w: 0.55, h: 0.8, lights: [1,1], surround: 'flat' },
    { t: 'door', mass: 0, edge: 0, u: 0.14, w: 0.95, h: 2, head: 'round' },
    { t: 'chimneys', at: [[5.7,0.4,18.9,0.9,1.4],[-5.5,-0.1,18.9,0.9,1.4]], pots: 0 },
    {
      t: 'wall',
      path: [[-6.2,-10],[-16,-11.9],[-25.6,-11.4],[-25.9,-5.9],[-12.4,-5.3],[-12.4,2.3],[-6.4,2.7]],
      h: [3.2,4.2,4.6,4.4,3.2,4.3,3.4],
      thick: 1,
      ragged: 0.28,
      step: 1.4
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
