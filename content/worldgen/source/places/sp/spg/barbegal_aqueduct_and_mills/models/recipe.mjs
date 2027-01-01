// Barbegal aqueduct and mills: Ruins of a Roman aqueduct and of the flour mills that it drove. A tall broken wall with round arches leads to a rock edge, and below it two flights of eight chambers step down the hill.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'barbegal_aqueduct_and_mills',
  title: 'Barbegal aqueduct and mills',
  anchor: [4.72119008,43.70271559],
  heading: 13,
  description: 'Ruins of a Roman aqueduct and of the flour mills that it drove. A tall broken wall with round arches leads to a rock edge, and below it two flights of eight chambers step down the hill.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -64.5,
    z: -99.1,
    step: 6,
    nx: 14,
    h: [4.3,4.4,4.6,4.8,5,5.2,5.4,5.6,5.9,6.3,6.5,6.8,7,7,4.4,4.6,4.8,5,5.1,5.3,5.6,5.8,6.1,6.5,6.7,6.9,7.1,7.2,4.6,4.8,5,5.2,5.4,5.6,5.8,6.1,6.3,6.6,6.9,7,7.2,7.3,4.8,5,5.2,5.4,5.6,5.8,6,6.2,6.4,6.6,6.9,7,7.2,7.3,5,5.2,5.3,5.5,5.6,5.8,6,6.2,6.4,6.6,6.8,7,7.2,7.3,4.9,5.1,5.3,5.4,5.6,5.8,6,6.2,6.3,6.5,6.6,6.8,7,7.2,4.8,5,5.2,5.3,5.4,5.6,5.7,5.9,6.1,6.2,6.4,6.7,6.8,6.9,4.5,4.6,4.8,4.9,5,5.2,5.4,5.6,5.8,6,6.1,6.3,6.5,6.6,4,4.2,4.3,4.5,4.6,4.7,4.9,5,5.3,5.5,5.7,5.9,6.1,6.2,3.4,3.5,3.6,3.7,3.8,4,4.2,4.4,4.7,5,5.3,5.5,5.6,5.7,2.5,2.6,2.7,2.8,3,3.2,3.4,3.7,4,4.3,4.6,4.8,5,5.1,1.5,1.6,1.7,1.9,2.1,2.3,2.6,2.8,3.2,3.5,3.8,4.2,4.5,4.5,0.5,0.6,0.7,0.8,1.1,1.3,1.7,2,2.4,2.8,3.1,3.4,3.7,3.8,-0.5,-0.5,-0.4,-0.2,0.1,0.5,0.9,1.3,1.7,2.1,2.5,2.7,3,3.1,-1.4,-1.3,-1.1,-0.9,-0.6,-0.3,0.1,0.6,1,1.4,1.7,2,2.2,2.4,-2.1,-2,-1.8,-1.7,-1.4,-1,-0.6,-0.1,0.3,0.6,0.9,1.2,1.4,1.6,-2.8,-2.6,-2.4,-2.2,-1.9,-1.5,-1.1,-0.8,-0.4,-0.1,0.2,0.4,0.6,0.8,-3.2,-3.1,-2.9,-2.6,-2.4,-2,-1.7,-1.3,-1,-0.7,-0.5,-0.3,-0.1,0.1,-3.7,-3.5,-3.3,-3.1,-2.9,-2.5,-2.2,-1.8,-1.6,-1.3,-1.1,-0.9,-0.8,-0.7,-4.1,-4,-3.8,-3.6,-3.3,-3,-2.7,-2.3,-2.1,-2,-1.8,-1.6,-1.5,-1.4,-4.6,-4.4,-4.2,-4,-3.8,-3.6,-3.3,-3,-2.8,-2.6,-2.4,-2.3,-2.2,-2.2,-5.1,-4.9,-4.8,-4.6,-4.4,-4.2,-4,-3.8,-3.5,-3.3,-3.1,-3,-3,-3,-5.7,-5.5,-5.4,-5.2,-5,-4.8,-4.6,-4.4,-4.2,-4,-3.9,-3.8,-3.7,-3.7,-6.3,-6.1,-5.9,-5.7,-5.5,-5.3,-5.1,-5,-4.8,-4.7,-4.7,-4.6,-4.6,-4.6]
  }
};

const design = {
  tone: { wall: 'b3a78f', trim: 'b3a78f', base: 'b3a78f' },
  mat: { wall: 'stone_limestone_raw', trim: 'stone_limestone_raw', base: 'stone_limestone_raw' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-5.7,-91.5],[-1.2,-45.4]],
      h: [5.2,7.4],
      thick: 2.1,
      ragged: 0.3,
      step: 2.2,
      color: 'b3a78f',
      holes: [{"edge":0,"at":20.5,"n":4,"bay":8.4,"w":4.3,"h":4.5,"sill":0,"head":"round"}]
    },
    { t: 'wall', path: [[-3.2,-42.4],[-19.6,-39.3]], h: [3.6,2.6], thick: 1.7, ragged: 0.5, step: 1.6, color: 'a89a80' },
    { t: 'wall', path: [[-19.6,-39.3],[-36,-39.4]], h: [2.8,2.2], thick: 1.6, ragged: 0.5, step: 1.6, color: 'a89a80' },
    {
      t: 'wall',
      path: [[-36,-39.4],[-42.8,-41.8],[-60.5,-42.4]],
      h: [2.4,2,1.4],
      thick: 1.6,
      ragged: 0.5,
      step: 1.6,
      color: 'a89a80'
    },
    { t: 'wall', path: [[-9.6,-95],[-8.8,-87.5]], h: [2.6,1.8], thick: 2, ragged: 0.5, step: 1.6, color: 'a89a80' },
    { t: 'wall', path: [[-4.3,-36.8],[-3.1,-32.4]], h: [3.4,2.2], thick: 1.6, ragged: 0.45, step: 1.6, color: 'b3a78f' },
    { t: 'wall', path: [[-1,-36.4],[0,-32]], h: [2.9,1.8], thick: 1.5, ragged: 0.45, step: 1.6, color: 'b3a78f' },
    { t: 'wall', path: [[-3.8,-15],[-3.8,29.3]], h: [3.4,2.6], thick: 1.3, ragged: 0.55, step: 1.6, color: 'a89a80' },
    { t: 'wall', path: [[-8.1,-15],[-8.1,29.3]], h: [2.4,1.5], thick: 0.9, ragged: 0.7, step: 1.6, color: 'a89a80' },
    {
      t: 'wall',
      path: [[-7.6499999999999995,-15],[-4.45,-15]],
      h: [2.4,2.8],
      thick: 0.9,
      ragged: 0.6,
      step: 1.1,
      color: 'a89a80',
      near: 0
    },
    {
      t: 'wall',
      path: [[-7.6499999999999995,-9.4625],[-4.45,-9.4625]],
      h: [1.6,2.2],
      thick: 0.9,
      ragged: 0.6,
      step: 1.1,
      color: 'a89a80',
      near: 1
    },
    {
      t: 'wall',
      path: [[-7.6499999999999995,-3.9250000000000007],[-4.45,-3.9250000000000007]],
      h: [2.4,2.8],
      thick: 0.9,
      ragged: 0.6,
      step: 1.1,
      color: 'a89a80',
      near: 0
    },
    {
      t: 'wall',
      path: [[-7.6499999999999995,1.6124999999999972],[-4.45,1.6124999999999972]],
      h: [2.4,2.8],
      thick: 0.9,
      ragged: 0.6,
      step: 1.1,
      color: 'a89a80',
      near: 1
    },
    {
      t: 'wall',
      path: [[-7.6499999999999995,7.149999999999999],[-4.45,7.149999999999999]],
      h: [1.6,2.2],
      thick: 0.9,
      ragged: 0.6,
      step: 1.1,
      color: 'a89a80',
      near: 0
    },
    {
      t: 'wall',
      path: [[-7.6499999999999995,12.6875],[-4.45,12.6875]],
      h: [2.4,2.8],
      thick: 0.9,
      ragged: 0.6,
      step: 1.1,
      color: 'a89a80',
      near: 1
    },
    {
      t: 'wall',
      path: [[-7.6499999999999995,18.224999999999994],[-4.45,18.224999999999994]],
      h: [2.4,2.8],
      thick: 0.9,
      ragged: 0.6,
      step: 1.1,
      color: 'a89a80',
      near: 0
    },
    {
      t: 'wall',
      path: [[-7.6499999999999995,23.762499999999996],[-4.45,23.762499999999996]],
      h: [1.6,2.2],
      thick: 0.9,
      ragged: 0.6,
      step: 1.1,
      color: 'a89a80',
      near: 1
    },
    {
      t: 'wall',
      path: [[-7.6499999999999995,29.299999999999997],[-4.45,29.299999999999997]],
      h: [2.4,2.8],
      thick: 0.9,
      ragged: 0.6,
      step: 1.1,
      color: 'a89a80',
      near: 0
    },
    { t: 'wall', path: [[3.5,-15],[3.5,29.3]], h: [3.4,2.6], thick: 1.3, ragged: 0.55, step: 1.6, color: 'a89a80' },
    { t: 'wall', path: [[8.2,-15],[8.2,29.3]], h: [2.4,1.5], thick: 0.9, ragged: 0.7, step: 1.6, color: 'a89a80' },
    {
      t: 'wall',
      path: [[4.15,-15],[7.749999999999999,-15]],
      h: [2.4,2.8],
      thick: 0.9,
      ragged: 0.6,
      step: 1.1,
      color: 'a89a80',
      near: 0
    },
    {
      t: 'wall',
      path: [[4.15,-9.4625],[7.749999999999999,-9.4625]],
      h: [1.6,2.2],
      thick: 0.9,
      ragged: 0.6,
      step: 1.1,
      color: 'a89a80',
      near: 1
    },
    {
      t: 'wall',
      path: [[4.15,-3.9250000000000007],[7.749999999999999,-3.9250000000000007]],
      h: [2.4,2.8],
      thick: 0.9,
      ragged: 0.6,
      step: 1.1,
      color: 'a89a80',
      near: 0
    },
    {
      t: 'wall',
      path: [[4.15,1.6124999999999972],[7.749999999999999,1.6124999999999972]],
      h: [2.4,2.8],
      thick: 0.9,
      ragged: 0.6,
      step: 1.1,
      color: 'a89a80',
      near: 1
    },
    {
      t: 'wall',
      path: [[4.15,7.149999999999999],[7.749999999999999,7.149999999999999]],
      h: [1.6,2.2],
      thick: 0.9,
      ragged: 0.6,
      step: 1.1,
      color: 'a89a80',
      near: 0
    },
    {
      t: 'wall',
      path: [[4.15,12.6875],[7.749999999999999,12.6875]],
      h: [2.4,2.8],
      thick: 0.9,
      ragged: 0.6,
      step: 1.1,
      color: 'a89a80',
      near: 1
    },
    {
      t: 'wall',
      path: [[4.15,18.224999999999994],[7.749999999999999,18.224999999999994]],
      h: [2.4,2.8],
      thick: 0.9,
      ragged: 0.6,
      step: 1.1,
      color: 'a89a80',
      near: 0
    },
    {
      t: 'wall',
      path: [[4.15,23.762499999999996],[7.749999999999999,23.762499999999996]],
      h: [1.6,2.2],
      thick: 0.9,
      ragged: 0.6,
      step: 1.1,
      color: 'a89a80',
      near: 1
    },
    {
      t: 'wall',
      path: [[4.15,29.299999999999997],[7.749999999999999,29.299999999999997]],
      h: [2.4,2.8],
      thick: 0.9,
      ragged: 0.6,
      step: 1.1,
      color: 'a89a80',
      near: 0
    }
  ],
  bury: 1
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
