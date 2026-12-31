// McDermott's Castle: McDermott's Castle on its island in Lough Key: the roofless shell of a castellated folly of grey-gold stone with tall pointed windows, small corner turrets and one very tall slender square tower, partly grown over with ivy.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mcdermott_s_castle',
  title: 'McDermott\'s Castle',
  anchor: [-8.2326352,53.9894558],
  heading: 16,
  description: 'McDermott\'s Castle on its island in Lough Key: the roofless shell of a castellated folly of grey-gold stone with tall pointed windows, small corner turrets and one very tall slender square tower, partly grown over with ivy.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '9a9580', trim: 'b5ae96', base: '807b6a', glass: '2b3238' },
  mat: { wall: 'stone_limestone', base: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[5.1,-10.5],[-7.4,-10.5],[-7.5,7.7],[5,7.8],[5.1,-10.5]],
      h: 8.8,
      thick: 0.9,
      ragged: 0.04,
      step: 1.2,
      holes: [
        { edge: 0, n: 3, bay: 3.4, sill: 1.2, w: 1.1, h: 3.6, head: 'pointed' },
        { edge: 0, n: 3, bay: 3.4, sill: 6, w: 0.9, h: 1.6, head: 'pointed' },
        { edge: 1, n: 4, bay: 3.9, sill: 1.2, w: 1.1, h: 3.6, head: 'pointed' },
        { edge: 1, n: 4, bay: 3.9, sill: 6, w: 0.9, h: 1.6, head: 'pointed' },
        { edge: 2, n: 3, bay: 3.4, sill: 1.2, w: 1.1, h: 3.6, head: 'pointed' },
        { edge: 2, n: 3, bay: 3.4, sill: 6, w: 0.9, h: 1.6, head: 'pointed' },
        { edge: 3, n: 4, bay: 3.9, sill: 1.2, w: 1.1, h: 3.6, head: 'pointed' },
        { edge: 3, n: 4, bay: 3.9, sill: 6, w: 0.9, h: 1.6, head: 'pointed' }
      ]
    },
    { t: 'box', at: [5.1,8.7,-9.2], size: [0.95,0.9,1.6], color: '9a9580', deg: 0 },
    { t: 'box', at: [5.1,8.7,-5.199999999999999], size: [0.95,0.9,1.6], color: '9a9580', deg: 0 },
    { t: 'box', at: [5.1,8.7,-1.1999999999999993], size: [0.95,0.9,1.6], color: '9a9580', deg: 0 },
    { t: 'box', at: [5.1,8.7,2.8000000000000007], size: [0.95,0.9,1.6], color: '9a9580', deg: 0 },
    { t: 'box', at: [5.1,8.7,6.800000000000001], size: [0.95,0.9,1.6], color: '9a9580', deg: 0 },
    { t: 'box', at: [-7.45,8.7,-9.2], size: [0.95,0.9,1.6], color: '9a9580', deg: 0 },
    { t: 'box', at: [-7.45,8.7,-5.199999999999999], size: [0.95,0.9,1.6], color: '9a9580', deg: 0 },
    { t: 'box', at: [-7.45,8.7,-1.1999999999999993], size: [0.95,0.9,1.6], color: '9a9580', deg: 0 },
    { t: 'box', at: [-7.45,8.7,2.8000000000000007], size: [0.95,0.9,1.6], color: '9a9580', deg: 0 },
    { t: 'box', at: [-7.45,8.7,6.800000000000001], size: [0.95,0.9,1.6], color: '9a9580', deg: 0 },
    { t: 'box', at: [-6,8.7,-10.5], size: [1.5,0.9,0.95], color: '9a9580', deg: 0 },
    { t: 'box', at: [-2.7,8.7,-10.5], size: [1.5,0.9,0.95], color: '9a9580', deg: 0 },
    { t: 'box', at: [0.5999999999999996,8.7,-10.5], size: [1.5,0.9,0.95], color: '9a9580', deg: 0 },
    { t: 'box', at: [3.8999999999999986,8.7,-10.5], size: [1.5,0.9,0.95], color: '9a9580', deg: 0 },
    { t: 'box', at: [-6,8.7,7.75], size: [1.5,0.9,0.95], color: '9a9580', deg: 0 },
    { t: 'box', at: [-2.7,8.7,7.75], size: [1.5,0.9,0.95], color: '9a9580', deg: 0 },
    { t: 'box', at: [0.5999999999999996,8.7,7.75], size: [1.5,0.9,0.95], color: '9a9580', deg: 0 },
    { t: 'box', at: [3.8999999999999986,8.7,7.75], size: [1.5,0.9,0.95], color: '9a9580', deg: 0 },
    {
      t: 'wall',
      path: [[5.2,3.6],[7.6,3.6],[7.6,-4.2],[5.2,-4.2]],
      h: [8,10,10,8],
      thick: 0.7,
      ragged: 0.04,
      holes: [
        { edge: 1, n: 3, bay: 2.3, sill: 0, w: 1.3, h: 3.4, head: 'pointed' },
        { edge: 1, n: 3, bay: 2.3, sill: 5, w: 0.9, h: 2.6, head: 'pointed' }
      ]
    },
    {
      t: 'tower',
      at: [5.1,-10.5],
      r: 0.75,
      n: 8,
      h: 11,
      stages: [1,1],
      shrink: 1,
      belfry: false,
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'tower',
      at: [-7.4,-10.5],
      r: 0.75,
      n: 8,
      h: 11,
      stages: [1,1],
      shrink: 1,
      belfry: false,
      top: 'crenel',
      y: 0.02
    },
    { t: 'tower', at: [-7.5,7.7], r: 0.75, n: 8, h: 11, stages: [1,1], shrink: 1, belfry: false, top: 'crenel', y: 0.02 },
    { t: 'tower', at: [5,7.8], r: 0.75, n: 8, h: 11, stages: [1,1], shrink: 1, belfry: false, top: 'crenel', y: 0.02 },
    { t: 'tower', at: [7.6,3.6], r: 0.75, n: 8, h: 11, stages: [1,1], shrink: 1, belfry: false, top: 'crenel', y: 0.02 },
    { t: 'tower', at: [7.6,-4.2], r: 0.75, n: 8, h: 11, stages: [1,1], shrink: 1, belfry: false, top: 'crenel', y: 0.02 },
    {
      t: 'tower',
      at: [-5.6,-6],
      w: 3.3,
      h: 19,
      stages: [2.6,1.4,1],
      shrink: 0.97,
      belfry: { n: 1, w: 0.8, h: 0.6, head: 'pointed', surround: 'none' },
      top: 'crenel',
      y: 0.02
    },
    { t: 'wall', path: [[10,8],[10,-10],[4,-13.5]], h: [2.2,3.2,2], thick: 0.8, ragged: 0.3, color: '858070' },
    { t: 'box', at: [5.62,0,-8.4], size: [0.14,5.4,2.6], color: '4d5f33', deg: 0 },
    { t: 'box', at: [5.62,0,6], size: [0.14,3.8,2.2], color: '586a39', deg: 0 },
    { t: 'box', at: [-2.4,0,8.28], size: [3,4.6,0.14], color: '4d5f33', deg: 0 }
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
