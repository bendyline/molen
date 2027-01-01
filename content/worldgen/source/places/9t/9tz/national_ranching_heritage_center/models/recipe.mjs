// National Ranching Heritage Center: The red 6666 barn of the National Ranching Heritage Center in Lubbock: a tall gabled centre with the white 6666 and L brand, between lower shed wings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_ranching_heritage_center',
  title: 'National Ranching Heritage Center',
  anchor: [-101.8848682,33.5890565],
  heading: 0.019699,
  description: 'The red 6666 barn of the National Ranching Heritage Center in Lubbock: a tall gabled centre with the white 6666 and L brand, between lower shed wings.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a23d2c', trim: '7e2e24', roof: '6e6258', door: '4a3024', base: '8a7a66' },
  mat: { wall: 'wood_vertical', roof: 'metal_standing_seam', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [0,0,9.2,13.2] },
      h: 7.6,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 33, gables: [0,2], over: 0.35, verge: 'board' }
    },
    {
      of: { rect: [-8.45,0,7.700000000000001,13] },
      h: 2.9,
      face: { style: 'cottage', bay: 3.6, w: 0.8, h: 0.35, frame: 'e8e2d4' },
      cornice: 'none',
      base: false,
      roof: { type: 'shed', down: 180, pitch: 20, over: 0.3 }
    },
    {
      of: { rect: [8.45,0,7.700000000000001,13] },
      h: 2.9,
      face: { style: 'cottage', bay: 3.6, w: 0.8, h: 0.35, frame: 'e8e2d4' },
      cornice: 'none',
      base: false,
      roof: { type: 'shed', down: 0, pitch: 20, over: 0.3 }
    }
  ],
  parts: [
    { t: 'sign', mass: 0, edge: 0, text: '6666', h: 1.5, y: 6.5, color: 'f2efe6', weight: 0.2 },
    { t: 'sign', mass: 0, edge: 0, text: 'L', h: 1.5, y: 4.2, color: 'f2efe6', weight: 0.24 },
    { t: 'box', at: [0,0,6.66], size: [3.2,2.8,0.08], color: '241a14' },
    { t: 'box', at: [-2.4,0,6.8], size: [1.5,2.8,0.12], color: '96653f' },
    { t: 'box', at: [2.4,0,6.8], size: [1.5,2.8,0.12], color: '96653f' },
    { t: 'box', at: [0,2.9,6.72], size: [6.6,0.18,0.12], color: '7e2e24' },
    { t: 'box', at: [0,5.95,6.7], size: [9.2,0.14,0.1], color: '7e2e24' },
    { t: 'box', at: [-4.55,0,6.66], size: [0.22,7.6,0.1], color: '7e2e24' },
    { t: 'box', at: [4.55,0,6.66], size: [0.22,7.6,0.1], color: '7e2e24' },
    { t: 'box', at: [-8.6,0,6.56], size: [2.2,2.4,0.1], color: '241a14' }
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
