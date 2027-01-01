// Castle of Banyeres: The castle of Banyeres de Mariola: a tall square ochre keep with spaced merlons above crenellated curtain walls and lower square towers on a rocky hill.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_of_banyeres',
  title: 'Castle of Banyeres',
  anchor: [-0.65793424,38.71546269],
  heading: 94.76364169,
  description: 'The castle of Banyeres de Mariola: a tall square ochre keep with spaced merlons above crenellated curtain walls and lower square towers on a rocky hill.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -12.9,
    z: -18.8,
    step: 6,
    nx: 6,
    h: [0.7,0.4,0.3,0.3,0.2,0,0.8,0.5,0.4,0.3,0.1,-0.1,0.8,0.5,0.3,0.1,-0.2,-0.6,0.6,0.3,0.1,-0.2,-0.5,-1,0.3,0,-0.3,-0.6,-1,-1.6,-0.6,-0.8,-1,-1.4,-1.7,-2.4,-1.5,-1.6,-1.8,-2.1,-2.5,-3.1,-2.6,-2.7,-2.9,-3.2,-3.5,-4.1]
  }
};

const design = {
  tone: { wall: 'bd9e74', trim: 'c9ac84', base: '8d7a60' },
  mat: { wall: 'stone_drywall', trim: 'stone_drywall', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [0,-2.4,6.2,6.4,0] },
      y: 0.02,
      h: 16.5,
      floors: [4,4,4,4.5],
      face: { style: 'slits', bay: 5, n: 1 },
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.8, gap: 0.75, h: 0.95 } }
    },
    {
      of: { rect: [6.2,5.4,5,4.6,0] },
      h: 9.4,
      floors: 2,
      face: { style: 'slits', bay: 4, n: 1 },
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.8, gap: 0.75, h: 0.95 } }
    },
    {
      of: { rect: [5.6,-10.4,3.6,3.6,0] },
      h: 8,
      floors: 2,
      face: { style: 'slits', bay: 4, n: 1 },
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.8, gap: 0.75, h: 0.95 } }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[6.4,3.4],[6.2,-9]],
      h: [6.4,7.4],
      thick: 1.1,
      crenel: { w: 0.8, gap: 0.75, h: 0.95 },
      color: 'a98c66'
    },
    {
      t: 'wall',
      path: [[5,-11],[-5,-9.6],[-5.6,6],[4,6.6]],
      h: [5.6,5.2,4.8,5.8],
      thick: 1.1,
      crenel: { w: 0.8, gap: 0.75, h: 0.95 },
      color: 'a98c66'
    },
    {
      t: 'wall',
      path: [[6.2,8.6],[8.4,11.4],[5.4,13.4],[3.2,10.6],[6.2,8.6]],
      h: [7,6,4.6,5.6,7],
      thick: 1.2,
      ragged: 0.18,
      step: 1.2,
      color: 'bd9e74'
    },
    { t: 'flag', at: [0,-2.4], y: 17, h: 4.2, color: 'e0b020' },
    { t: 'rock', at: [1,0], w: 17, d: 26, h: 2.4, shape: 'table', color: '9a8a72', seed: 3, rough: 0.1 }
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
