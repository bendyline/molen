// Gallarus Castle: Gallarus Castle on the Dingle peninsula: a square grey rubble tower house with slightly battered walls, an uneven broken top, small windows in reddish stone surrounds and two plank doors one above the other.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gallarus_castle',
  title: 'Gallarus Castle',
  anchor: [-10.35587728,52.17588723],
  heading: -57.99461679,
  description: 'Gallarus Castle on the Dingle peninsula: a square grey rubble tower house with slightly battered walls, an uneven broken top, small windows in reddish stone surrounds and two plank doors one above the other.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-4.63,3.95],[4.73,3.72],[4.46,-4.32],[-4.96,-3.84]]}], parts: [] };

const design = {
  ground: false,
  tone: { wall: '948c80', trim: '8f6a58', base: '827a6e', door: '8a5a2e' },
  mat: { wall: 'stone_drywall', base: 'stone_drywall', trim: 'stone_sandstone' },
  masses: [{"of":"plan","h":0.5,"hidden":true}],
  parts: [
    {
      t: 'prism',
      of: { ring: [[-4.6,4],[4.7,3.7],[4.5,-4.3],[-5,-3.8]] },
      h: 12.2,
      inset: 0.45,
      color: '948c80',
      rows: [
        { y: 4.6, h: 1, w: 0.38, bay: 4, hood: false, frame: '8f6a58', color: '1d1a17', edges: [0,2,3] },
        { y: 7.6, h: 1, w: 0.38, bay: 3, hood: false, frame: '8f6a58', color: '1d1a17', edges: [0,1,2,3] },
        { y: 10, h: 0.9, w: 0.38, bay: 3.6, hood: false, frame: '8f6a58', color: '1d1a17', edges: [0,1,2,3] }
      ]
    },
    {
      t: 'wall',
      path: [[3.75,2.9],[-3.9,3.15],[-4.25,-3.05],[3.6,-3.45],[3.75,2.9]],
      h: [2.6,1,0.5,1.6,2.6],
      thick: 0.9,
      y: 12.2,
      ragged: 0.25,
      color: '948c80'
    },
    { t: 'box', at: [4.62,0,0.3], size: [0.2,2.6,1.5], color: '8f6a58', deg: 0 },
    { t: 'box', at: [4.72,0,0.3], size: [0.1,2.3,1.05], color: '9a6530', deg: 0 },
    { t: 'box', at: [4.45,3.9,0.35], size: [0.3,2.3,1.6], color: '8f6a58', deg: 0 },
    { t: 'box', at: [4.62,4.05,0.35], size: [0.1,1.95,1.15], color: '9a6530', deg: 0 },
    { t: 'wall', path: [[6.4,6.4],[6.4,1.8]], h: 1.4, thick: 0.6, ragged: 0.2, color: '7d766a' }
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
