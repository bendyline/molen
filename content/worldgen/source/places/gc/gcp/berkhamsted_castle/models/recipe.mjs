// Berkhamsted Castle: Berkhamsted Castle: the tall grassy motte with a straight stair up one side, and the pale broken flint walls of the oval bailey below it, with taller fragments on the west side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'berkhamsted_castle',
  title: 'Berkhamsted Castle',
  anchor: [-0.5582314,51.7643156],
  heading: 0,
  description: 'Berkhamsted Castle: the tall grassy motte with a straight stair up one side, and the pale broken flint walls of the oval bailey below it, with taller fragments on the west side.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -121.9,
    z: -33,
    step: 7,
    nx: 24,
    h: [-2.4,-2.2,-2.1,-2,-2,-2,-2,-2,-1.9,-1.9,-1.8,-1.7,-1.5,-1.3,-1.1,-1.1,-1,-0.9,-1,-1.1,-1.3,-1.4,-1.4,-1.3,-2.5,-2.4,-2.2,-2.1,-2,-2,-2,-2,-2,-2,-1.8,-1.6,-1.4,-1.1,-0.8,-0.7,-0.7,-0.6,-0.7,-0.8,-1.1,-1.3,-1.4,-1.3,-2.6,-2.5,-2.2,-2.1,-2,-2,-2,-2,-2,-1.9,-1.8,-1.5,-1.2,-0.9,-0.6,-0.5,-0.3,-0.3,-0.4,-0.7,-1,-1.3,-1.5,-1.3,-2.7,-2.5,-2.2,-2,-1.9,-1.9,-1.9,-1.9,-1.9,-1.8,-1.6,-1.4,-1,-0.7,-0.5,-0.2,0,0,-0.2,-0.5,-0.9,-1.2,-1.5,-1.4,-2.7,-2.5,-2.1,-1.9,-1.8,-1.7,-1.7,-1.8,-1.7,-1.6,-1.5,-1.2,-0.9,-0.6,-0.3,-0.1,0,0,-0.1,-0.4,-0.8,-1.2,-1.4,-1.3,-2.7,-2.4,-2.1,-1.9,-1.7,-1.6,-1.6,-1.7,-1.6,-1.6,-1.4,-1.2,-0.9,-0.6,-0.3,-0.1,0,0,-0.2,-0.5,-0.9,-1.2,-1.3,-1.2,-2.6,-2.4,-2.1,-1.8,-1.6,-1.5,-1.5,-1.6,-1.6,-1.6,-1.4,-1.2,-0.9,-0.7,-0.5,-0.3,-0.2,-0.2,-0.4,-0.7,-0.9,-1.2,-1.3,-1.1,-2.5,-2.3,-2,-1.8,-1.6,-1.5,-1.5,-1.6,-1.6,-1.6,-1.5,-1.3,-1.1,-1,-0.8,-0.8,-0.7,-0.7,-0.8,-1,-1.2,-1.3,-1.2,-1,-2.4,-2.2,-1.9,-1.7,-1.6,-1.6,-1.6,-1.6,-1.6,-1.6,-1.6,-1.6,-1.4,-1.3,-1.2,-1.2,-1.2,-1.2,-1.3,-1.4,-1.4,-1.4,-1.2,-0.9,-2.4,-2.1,-1.9,-1.8,-1.7,-1.7,-1.7,-1.7,-1.8,-1.8,-1.8,-1.8,-1.7,-1.7,-1.7,-1.7,-1.8,-1.8,-1.8,-1.7,-1.6,-1.5,-1.1,-0.8,-2.3,-2.1,-2,-1.9,-1.8,-1.8,-1.8,-1.8,-1.9,-2,-2,-2,-2,-2.1,-2.1,-2.2,-2.2,-2.2,-2.2,-2,-1.8,-1.5,-1.1,-0.6,-2.3,-2.1,-2,-2,-1.9,-1.9,-1.9,-2,-2,-2,-2.1,-2.2,-2.3,-2.4,-2.5,-2.5,-2.6,-2.6,-2.5,-2.3,-2,-1.6,-1,-0.5,-2.3,-2.2,-2.1,-2,-2,-2,-2,-2,-2.1,-2.1,-2.2,-2.3,-2.4,-2.5,-2.6,-2.7,-2.7,-2.7,-2.6,-2.4,-1.9,-1.5,-1,-0.4,-2.3,-2.2,-2.1,-2.1,-2.1,-2.1,-2.1,-2.1,-2.1,-2.2,-2.3,-2.4,-2.5,-2.6,-2.7,-2.8,-2.8,-2.8,-2.6,-2.3,-1.9,-1.4,-0.9,-0.3,-2.3,-2.2,-2.1,-2.1,-2.1,-2.1,-2.1,-2.1,-2.2,-2.2,-2.3,-2.4,-2.6,-2.7,-2.8,-2.8,-2.8,-2.7,-2.5,-2.3,-1.8,-1.3,-0.8,-0.2,-2.3,-2.2,-2.1,-2.1,-2.1,-2.1,-2.1,-2.2,-2.2,-2.3,-2.3,-2.5,-2.6,-2.7,-2.8,-2.8,-2.8,-2.7,-2.4,-2.2,-1.7,-1.3,-0.7,-0.2,-2.4,-2.3,-2.2,-2.1,-2.1,-2.1,-2.1,-2.2,-2.3,-2.3,-2.4,-2.5,-2.6,-2.7,-2.8,-2.8,-2.8,-2.6,-2.3,-2.1,-1.7,-1.3,-0.7,-0.2,-2.5,-2.3,-2.2,-2.2,-2.1,-2.1,-2.1,-2.2,-2.3,-2.4,-2.5,-2.6,-2.7,-2.8,-2.9,-2.8,-2.7,-2.6,-2.3,-2,-1.7,-1.3,-0.8,-0.2,-2.6,-2.4,-2.2,-2.2,-2.2,-2.2,-2.2,-2.2,-2.3,-2.4,-2.6,-2.7,-2.8,-2.9,-3,-2.9,-2.7,-2.6,-2.3,-2,-1.7,-1.3,-0.8,-0.3,-2.6,-2.4,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.4,-2.6,-2.7,-2.8,-2.9,-2.9,-3,-2.9,-2.7,-2.6,-2.3,-2,-1.7,-1.3,-0.8,-0.3]
  }
};

const design = {
  tone: { wall: 'b4ad9b', trim: 'a09886', base: '7d776a', roof2: '6f7c42' },
  mat: { wall: 'stone_drywall', trim: 'stone_drywall', base: 'stone_drywall', roof2: 'gravel' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      slot: 'roof2',
      color: '6f7c42',
      layers: [[-3,29],[0.5,27],[6,19],[10.5,12.5],[12,9.5],[12.3,1]]
    },
    {
      t: 'wall',
      path: [[7.4,0],[6.67,3.21],[4.61,5.79],[1.65,7.21],[-1.65,7.21],[-4.61,5.79],[-6.67,3.21],[-7.4,0],[-6.67,-3.21],[-4.61,-5.79],[-1.65,-7.21],[1.65,-7.21],[4.61,-5.79],[6.67,-3.21]],
      h: 13.4,
      color: 'a09886',
      thick: 0.9,
      ragged: 0.08,
      step: 1.5,
      closed: true
    },
    { t: 'box', at: [-20.67,0.13,16.15], size: [2.2,1.35,0.62], color: 'b5ac98', deg: 52 },
    { t: 'box', at: [-20.23,0.51,15.81], size: [2.2,1.35,0.62], color: 'b5ac98', deg: 52 },
    { t: 'box', at: [-19.8,0.89,15.47], size: [2.2,1.35,0.62], color: 'b5ac98', deg: 52 },
    { t: 'box', at: [-19.37,1.27,15.13], size: [2.2,1.35,0.62], color: 'b5ac98', deg: 52 },
    { t: 'box', at: [-18.93,1.65,14.79], size: [2.2,1.35,0.62], color: 'b5ac98', deg: 52 },
    { t: 'box', at: [-18.5,2.02,14.45], size: [2.2,1.35,0.62], color: 'b5ac98', deg: 52 },
    { t: 'box', at: [-18.07,2.4,14.11], size: [2.2,1.35,0.62], color: 'b5ac98', deg: 52 },
    { t: 'box', at: [-17.63,2.78,13.78], size: [2.2,1.35,0.62], color: 'b5ac98', deg: 52 },
    { t: 'box', at: [-17.2,3.16,13.44], size: [2.2,1.35,0.62], color: 'b5ac98', deg: 52 },
    { t: 'box', at: [-16.76,3.54,13.1], size: [2.2,1.35,0.62], color: 'b5ac98', deg: 52 },
    { t: 'box', at: [-16.33,3.91,12.76], size: [2.2,1.35,0.62], color: 'b5ac98', deg: 52 },
    { t: 'box', at: [-15.9,4.29,12.42], size: [2.2,1.35,0.62], color: 'b5ac98', deg: 52 },
    { t: 'box', at: [-15.46,4.67,12.08], size: [2.2,1.35,0.62], color: 'b5ac98', deg: 52 },
    { t: 'box', at: [-15.03,5.05,11.74], size: [2.2,1.35,0.62], color: 'b5ac98', deg: 52 },
    { t: 'box', at: [-14.6,5.43,11.41], size: [2.2,1.35,0.62], color: 'b5ac98', deg: 52 },
    { t: 'box', at: [-14.16,5.81,11.07], size: [2.2,1.35,0.62], color: 'b5ac98', deg: 52 },
    { t: 'box', at: [-13.73,6.19,10.73], size: [2.2,1.35,0.62], color: 'b5ac98', deg: 52 },
    { t: 'box', at: [-13.3,6.57,10.39], size: [2.2,1.35,0.62], color: 'b5ac98', deg: 52 },
    { t: 'box', at: [-12.86,6.95,10.05], size: [2.2,1.35,0.62], color: 'b5ac98', deg: 52 },
    { t: 'box', at: [-12.43,7.33,9.71], size: [2.2,1.35,0.62], color: 'b5ac98', deg: 52 },
    { t: 'box', at: [-12,7.71,9.37], size: [2.2,1.35,0.62], color: 'b5ac98', deg: 52 },
    { t: 'box', at: [-11.56,8.09,9.03], size: [2.2,1.35,0.62], color: 'b5ac98', deg: 52 },
    { t: 'box', at: [-11.13,8.47,8.7], size: [2.2,1.35,0.62], color: 'b5ac98', deg: 52 },
    { t: 'box', at: [-10.7,8.86,8.36], size: [2.2,1.35,0.62], color: 'b5ac98', deg: 52 },
    { t: 'box', at: [-10.26,9.24,8.02], size: [2.2,1.35,0.62], color: 'b5ac98', deg: 52 },
    { t: 'box', at: [-9.83,9.61,7.68], size: [2.2,1.35,0.62], color: 'b5ac98', deg: 52 },
    { t: 'box', at: [-9.4,9.89,7.34], size: [2.2,1.35,0.62], color: 'b5ac98', deg: 52 },
    { t: 'box', at: [-8.96,10.16,7], size: [2.2,1.35,0.62], color: 'b5ac98', deg: 52 },
    { t: 'box', at: [-8.53,10.44,6.66], size: [2.2,1.35,0.62], color: 'b5ac98', deg: 52 },
    { t: 'box', at: [-8.1,10.71,6.33], size: [2.2,1.35,0.62], color: 'b5ac98', deg: 52 },
    {
      t: 'wall',
      path: [[-9,8],[-14.5,14],[-20,22],[-25,27]],
      h: [10.5,8,5,4],
      color: 'b4ad9b',
      thick: 1.6,
      ragged: 0.2,
      step: 1.5
    },
    { t: 'wall', path: [[-25,27],[-30,34]], h: [4.5,3.6], color: 'b4ad9b', thick: 1.8, ragged: 0.25, step: 1.5 },
    {
      t: 'wall',
      path: [[-36,42],[-41,55],[-45,70]],
      h: [2.6,3.8,1.6],
      color: 'a09886',
      thick: 1.6,
      ragged: 0.5,
      step: 1.5
    },
    { t: 'wall', path: [[-52,85],[-66,92],[-82,90]], h: [1.8,3,2], color: 'b4ad9b', thick: 1.6, ragged: 0.45, step: 1.5 },
    {
      t: 'wall',
      path: [[-100,82],[-112,68],[-117,50]],
      h: [3.4,6.2,4],
      color: 'b4ad9b',
      thick: 1.8,
      ragged: 0.45,
      step: 1.5,
      holes: [{"edge":1,"at":9.340770846134703,"sill":1.4,"w":1.2,"h":2,"head":"round","n":1}]
    },
    {
      t: 'wall',
      path: [[-117,50],[-114,30],[-105,16]],
      h: [2.4,1.8,3],
      color: 'a09886',
      thick: 1.4,
      ragged: 0.5,
      step: 1.5
    },
    { t: 'wall', path: [[-92,4],[-72,-4],[-52,-6]], h: [1.6,3.2,2], color: 'b4ad9b', thick: 1.5, ragged: 0.5, step: 1.5 },
    {
      t: 'wall',
      path: [[-44,-7],[-30,-12],[-22,-15]],
      h: [3.5,5,4.2],
      color: 'b4ad9b',
      thick: 1.8,
      ragged: 0.35,
      step: 1.5
    },
    {
      t: 'wall',
      path: [[-116,38],[-116,46]],
      h: [4.5,8.5],
      color: 'b4ad9b',
      thick: 1.4,
      ragged: 0.3,
      step: 1.5,
      holes: [{"edge":0,"at":4,"sill":1.6,"w":1.2,"h":2.6,"head":"pointed","n":1}]
    },
    { t: 'wall', path: [[-112,34],[-107,36]], h: [3,5], color: 'b4ad9b', thick: 1.2, ragged: 0.35, step: 1.5 }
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
