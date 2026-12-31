// Lochranza Castle: Lochranza Castle: the roofless L-shaped tower house on the Arran shore, with a tall gable and chimney stack, a lower wall with the door, and a square jamb tower with a broken parapet and red sandstone corners.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lochranza_castle',
  title: 'Lochranza Castle',
  anchor: [-5.2911131,55.705318],
  heading: 125,
  description: 'Lochranza Castle: the roofless L-shaped tower house on the Arran shore, with a tall gable and chimney stack, a lower wall with the door, and a square jamb tower with a broken parapet and red sandstone corners.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '8b877d', trim: 'a27d6a', base: '6f6b62' },
  mat: { wall: 'stone_drywall', trim: 'stone_sandstone', base: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[2.5,9.8],[2.6,7.6],[2.7,4.2],[2.8,0.8],[2.85,-1],[2.9,-4.6]],
      h: [9.2,9.6,9.6,9.6,8.8,8.8],
      thick: 1.6,
      color: '8b877d',
      step: 1.2,
      ragged: 0.04,
      holes: [
        { edge: 1, at: 1.7007351351694948, w: 0.8, h: 1.2, sill: 8.6, head: 'flat' },
        { edge: 2, at: 1.3605881081355964, w: 0.8, h: 1.2, sill: 5.8, head: 'flat' },
        { edge: 0, at: 1.1011357772772625, w: 0.7, h: 1.1, sill: 4.6, head: 'flat' },
        { edge: 4, at: 1.8001736027394688, w: 1.4, h: 2.4, sill: 0, head: 'flat' }
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '8b877d',
      faces: [
        [[3.45,9,7.8],[3.45,9,0.4],[3.45,11,1.4],[3.45,15.4,3.6],[3.45,15.4,4.8],[3.45,11.4,6.8]],
        [[1.9,11.4,6.8],[1.9,15.4,4.8],[1.9,15.4,3.6],[1.9,11,1.4],[1.9,9,0.4],[1.9,9,7.8]],
        [[3.45,9,7.8],[1.9,9,7.8],[1.9,9,0.4],[3.45,9,0.4]],
        [[3.45,9,0.4],[1.9,9,0.4],[1.9,11,1.4],[3.45,11,1.4]],
        [[3.45,11,1.4],[1.9,11,1.4],[1.9,15.4,3.6],[3.45,15.4,3.6]],
        [[3.45,15.4,3.6],[1.9,15.4,3.6],[1.9,15.4,4.8],[3.45,15.4,4.8]],
        [[3.45,15.4,4.8],[1.9,15.4,4.8],[1.9,11.4,6.8],[3.45,11.4,6.8]],
        [[3.45,11.4,6.8],[1.9,11.4,6.8],[1.9,9,7.8],[3.45,9,7.8]]
      ]
    },
    {
      t: 'wall',
      path: [[2.5,9.8],[-7.3,9.9]],
      h: [9.2,8.4],
      thick: 1.8,
      color: '8b877d',
      ragged: 0.14,
      step: 1.4,
      holes: [
        { edge: 0, at: 2.940153057240388, w: 0.7, h: 1.1, sill: 4.4, head: 'flat' },
        { edge: 0, at: 6.860357133560905, w: 0.7, h: 1.1, sill: 6, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[-7.3,9.9],[-7.4,2],[-7.5,-4],[-7.5,-9.6]],
      h: [8.4,10.4,9.2,11.6],
      thick: 1.8,
      color: '847f75',
      ragged: 0.15,
      step: 1.5,
      holes: [
        { edge: 0, at: 2.3701898658124416, w: 0.7, h: 1.1, sill: 4.4, head: 'flat' },
        { edge: 0, at: 5.53044302022903, w: 0.7, h: 1.1, sill: 6.4, head: 'flat' },
        { edge: 1, at: 3.0004166377355, w: 1, h: 1.5, sill: 5.4, head: 'flat' },
        { edge: 2, at: 2.2399999999999998, w: 0.7, h: 1.1, sill: 3.4, head: 'flat' },
        { edge: 2, at: 3.6399999999999997, w: 0.7, h: 1.1, sill: 7, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[-7.5,-9.6],[-4,-9.65],[-1.6,-9.7],[2.9,-9.7]],
      h: [11.6,14.4,13.6,13],
      thick: 1.7,
      color: '8b877d',
      ragged: 0.07,
      step: 1.2,
      holes: [
        { edge: 0, at: 1.7501785623187138, w: 0.7, h: 1.1, sill: 6, head: 'flat' },
        { edge: 1, at: 1.2002603884157803, w: 0.7, h: 1.1, sill: 10, head: 'flat' }
      ]
    },
    { t: 'prism', of: { rect: [5.3,-7.3,5,5.2,0] }, y: -1, h: 14.6, color: '8e8a7f', slot: 'wall' },
    {
      t: 'wall',
      path: [[3.1,-4.95],[7.55,-4.95],[7.55,-9.65],[3.1,-9.65]],
      h: [14.8,15.2,14.6,14.2],
      thick: 0.6,
      closed: true,
      color: '8e8a7f',
      ragged: 0.07,
      step: 1
    },
    { t: 'box', at: [7.8,0,-4.7], size: [0.42,13.4,0.42], color: 'a27d6a', deg: 0 },
    { t: 'box', at: [7.8,0,-9.9], size: [0.42,13.4,0.42], color: 'a27d6a', deg: 0 },
    { t: 'box', at: [2.9,0,-4.7], size: [0.42,13.4,0.42], color: 'a27d6a', deg: 0 },
    { t: 'box', at: [5.3,13,-4.62], size: [5.3,0.35,0.3], color: 'a27d6a', deg: 0 },
    { t: 'box', at: [7.88,13,-7.3], size: [0.3,0.35,5.3], color: 'a27d6a', deg: 0 },
    { t: 'box', at: [7.83,5.2,-7], size: [0.2,1.1,0.7], color: '1e1d1a', deg: 0 },
    { t: 'box', at: [7.83,9.4,-7.6], size: [0.2,1.1,0.7], color: '1e1d1a', deg: 0 },
    { t: 'box', at: [5.6,7,-4.68], size: [0.7,1.1,0.2], color: '1e1d1a', deg: 0 },
    { t: 'box', at: [5,10.8,-4.68], size: [0.6,0.8,0.2], color: '1e1d1a', deg: 0 },
    { t: 'box', at: [2.68,14.6,4.2], size: [1.2,2.6,1.3], color: '8b877d', deg: 0 },
    { t: 'box', at: [2.68,17.2,4.2], size: [1.4,0.3,1.5], color: 'a27d6a', deg: 0 },
    {
      t: 'turned',
      at: [3.1,9.9],
      slot: 'wall',
      color: '8b877d',
      layers: [[6.8,0.2],[8,1],[10.4,1],[10.6,1.15],[10.9,1.1]]
    },
    { t: 'box', at: [3.2,9.6,-0.2], size: [1.1,2,1], color: '8b877d', deg: 0 },
    { t: 'box', at: [3.2,11.6,-0.2], size: [1.35,0.3,1.25], color: '77736a', deg: 0 },
    { t: 'box', at: [3.45,4.4,-1.6], size: [0.3,1.5,1.3], color: 'a27d6a', deg: 0 }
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
