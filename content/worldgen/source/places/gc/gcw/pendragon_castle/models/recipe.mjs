// Pendragon Castle: Pendragon Castle in Mallerstang: the low ruin of a square Norman keep with very thick walls of grey-buff rubble broken into tall jagged fragments, with small round-headed openings, on a mound above the River Eden.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pendragon_castle',
  title: 'Pendragon Castle',
  anchor: [-2.33779263,54.41866407],
  heading: 8.53076561,
  description: 'Pendragon Castle in Mallerstang: the low ruin of a square Norman keep with very thick walls of grey-buff rubble broken into tall jagged fragments, with small round-headed openings, on a mound above the River Eden.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  tone: { wall: '8c8266', roof: '5a564a', base: '7a705a', trim: '9a927a', glass: '1c1a16', door: '2a241c' },
  mat: { wall: 'stone_drywall', roof: 'gravel' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-8.7,-9],[-8.7,-5],[-8.7,-2.6]],
      h: [4,6.5,5.5],
      thick: 2.6,
      color: '8c8266',
      ragged: 0.22,
      step: 0.9,
      holes: [{"edge":0,"at":2,"sill":1,"w":1,"h":1.7,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-8.7,-2.6],[-8.7,0],[-8.7,1.6],[-8.7,4.2]],
      h: [7.5,12.5,11.5,6],
      thick: 2.6,
      color: '8c8266',
      ragged: 0.12,
      step: 0.8,
      holes: [
        { edge: 0, at: 2.4, sill: 1.1, w: 1, h: 1.6, head: 'round' },
        { edge: 1, at: 0.9, sill: 7, w: 0.35, h: 1.5, head: 'flat' },
        { edge: 1, at: 1.2, sill: 4, w: 0.35, h: 1.2, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[-8.7,5.8],[-8.7,7.4],[-8.7,9.4]],
      h: [9,10.5,9.5],
      thick: 3,
      color: '8c8266',
      ragged: 0.14,
      step: 0.8,
      holes: [{"edge":1,"at":1,"sill":7,"w":0.4,"h":1,"head":"flat"}]
    },
    {
      t: 'wall',
      path: [[-7.2,8.7],[-2,8.7],[3,8.7],[8.8,8.8]],
      h: [6,3,4.5,7],
      thick: 2.6,
      color: '8c8266',
      ragged: 0.35,
      step: 1,
      holes: [{"edge":2,"at":3,"sill":1.4,"w":0.8,"h":1.3,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[8.6,7.4],[8.6,2],[8.6,-2],[8.6,-8.8]],
      h: [6.5,2,3.5,8],
      thick: 2.6,
      color: '7a705a',
      ragged: 0.35,
      step: 1,
      holes: [{"edge":2,"at":3,"sill":3,"w":0.8,"h":1.4,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[7.2,-8.8],[2,-8.8],[-3,-8.8],[-7.4,-9]],
      h: [7,3.5,5,3],
      thick: 2.6,
      color: '8c8266',
      ragged: 0.35,
      step: 1,
      holes: [{"edge":0,"at":2.4,"sill":0.1,"w":2,"h":3,"head":"round"}]
    },
    { t: 'wall', path: [[-4,-12],[-4,-10]], h: [2.6,3.4], thick: 2.2, color: '7a705a', ragged: 0.3, step: 1.4 },
    { t: 'wall', path: [[0.5,-12],[0.5,-10]], h: [3,2], thick: 2, color: '7a705a', ragged: 0.3, step: 1.4 },
    { t: 'wall', path: [[2,2],[6,2.4]], h: [2.2,1], thick: 1.2, color: '7a705a', ragged: 0.3, step: 1.4 },
    { t: 'ivy', path: [[-10.2,7.6],[-10.2,9]], w: 1.4, h: 1.2, y: 6, color: '5c6a3a' }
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
