// Allihies Copper Mine Museum: A former Methodist chapel built for Cornish miners: grey rubble stone with three tall pointed windows along the side and a slate roof, with a white rendered wing and a low stone garden wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'allihies_copper_mine_museum',
  title: 'Allihies Copper Mine Museum',
  anchor: [-10.04557251,51.63897361],
  heading: -32.005,
  description: 'A former Methodist chapel built for Cornish miners: grey rubble stone with three tall pointed windows along the side and a slate roof, with a white rendered wing and a low stone garden wall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 7,
  ground: false,
  tone: { wall: '77716a', wall2: 'e6e4de', trim: 'd8d6d0', roof: '4c5058', base: '6a655e', glass: '56646e', door: '8a2e2a' },
  mat: { wall: 'stone_drywall', wall2: 'plaster_lime', roof: 'slate', trim: 'stucco' },
  masses: [
    {
      of: { ring: [[-10.6,-8.8],[-1.2,-8.6],[-1.6,8.1],[-10.9,7.9]] },
      h: 4.6,
      floors: 1,
      face: { style: 'blank' },
      base: { h: 0.3, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.25, gableColor: '77716a' }
    },
    {
      of: { rect: [4.85,1.9000000000000001,12.5,9.6,0] },
      h: 3.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.2, w: 1.1, h: 0.45 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 33, dir: 0, over: 0.2, gableColor: 'e6e4de' }
    }
  ],
  parts: [
    { t: 'box', at: [-10.724400000000001,1.1,-4.6], size: [0.12,2.1,1.25], color: 'd8d6d0', deg: 0 },
    {
      t: 'sheet',
      color: 'd8d6d0',
      faces: [[[-10.7844,3.2,-5.225],[-10.7844,3.2,-3.9749999999999996],[-10.7844,4.1000000000000005,-4.6]]]
    },
    { t: 'box', at: [-10.804400000000001,1.25,-4.6], size: [0.08,1.95,0.95], deg: 0, slot: 'glass' },
    {
      t: 'sheet',
      color: '56646e',
      faces: [[[-10.8544,3.2,-5.074999999999999],[-10.8544,3.2,-4.125],[-10.8544,3.8800000000000003,-4.6]]]
    },
    { t: 'box', at: [-10.8644,1.25,-4.6], size: [0.04,2.3,0.07], color: 'e6e4de', deg: 0, near: 1 },
    { t: 'box', at: [-10.8,1.1,-0.4], size: [0.12,2.1,1.25], color: 'd8d6d0', deg: 0 },
    {
      t: 'sheet',
      color: 'd8d6d0',
      faces: [[[-10.86,3.2,-1.025],[-10.86,3.2,0.22499999999999998],[-10.86,4.1000000000000005,-0.4]]]
    },
    { t: 'box', at: [-10.88,1.25,-0.4], size: [0.08,1.95,0.95], deg: 0, slot: 'glass' },
    {
      t: 'sheet',
      color: '56646e',
      faces: [[[-10.93,3.2,-0.875],[-10.93,3.2,0.07499999999999996],[-10.93,3.8800000000000003,-0.4]]]
    },
    { t: 'box', at: [-10.94,1.25,-0.4], size: [0.04,2.3,0.07], color: 'e6e4de', deg: 0, near: 1 },
    { t: 'box', at: [-10.8756,1.1,3.8], size: [0.12,2.1,1.25], color: 'd8d6d0', deg: 0 },
    {
      t: 'sheet',
      color: 'd8d6d0',
      faces: [
        [[-10.935599999999999,3.2,3.175],[-10.935599999999999,3.2,4.425],[-10.935599999999999,4.1000000000000005,3.8]]
      ]
    },
    { t: 'box', at: [-10.9556,1.25,3.8], size: [0.08,1.95,0.95], deg: 0, slot: 'glass' },
    {
      t: 'sheet',
      color: '56646e',
      faces: [[[-11.0056,3.2,3.3249999999999997],[-11.0056,3.2,4.2749999999999995],[-11.0056,3.8800000000000003,3.8]]]
    },
    { t: 'box', at: [-11.0156,1.25,3.8], size: [0.04,2.3,0.07], color: 'e6e4de', deg: 0, near: 1 },
    { t: 'door', mass: 1, edge: 0, w: 1.3, h: 2.4 },
    { t: 'wall', path: [[-15.5,-8],[-15.5,2]], h: 1.1, thick: 0.55 },
    { t: 'wall', path: [[-15.5,4.5],[-15.5,9]], h: 1.1, thick: 0.55 },
    { t: 'box', at: [-13.4,0,6.5], size: [0.5,0.7,0.5], color: '8a2e2a', deg: 0 },
    { t: 'box', at: [-13.4,0.7,6.5], size: [0.6,0.55,0.6], color: '3f5c36', deg: 0 }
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
