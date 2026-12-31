// Grobiņa Castle: Grobina Castle ruins: roofless walls of red brick patched with fieldstone, a taller house block at the south end with rows of rectangular window openings, and a big arched entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'grobi_a_castle',
  title: 'Grobiņa Castle',
  anchor: [21.1626792,56.5344002],
  heading: 11,
  description: 'Grobina Castle ruins: roofless walls of red brick patched with fieldstone, a taller house block at the south end with rows of rectangular window openings, and a big arched entrance.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -27,
    z: -33.7,
    step: 6,
    nx: 9,
    h: [0,0.2,0.4,0.6,0.8,1,1.3,1.6,1.9,-0.1,0.1,0.2,0.4,0.7,0.9,1.1,1.4,1.8,-0.3,-0.1,0.1,0.3,0.5,0.8,1,1.3,1.6,-0.5,-0.3,-0.1,0.1,0.3,0.5,0.8,1.1,1.5,-0.7,-0.5,-0.3,-0.1,0.1,0.3,0.7,1,1.3,-0.9,-0.6,-0.4,-0.3,0,0.2,0.5,0.8,1.1,-1.1,-0.9,-0.6,-0.4,-0.2,0.1,0.3,0.6,0.8,-1.5,-1.2,-0.9,-0.6,-0.4,-0.1,0.2,0.4,0.6,-2,-1.5,-1.1,-0.9,-0.6,-0.4,-0.1,0.1,0.4,-2.7,-2,-1.5,-1.2,-0.9,-0.6,-0.5,-0.2,0,-3.5,-2.5,-2,-1.6,-1.4,-1.2,-1,-0.8,-0.4,-4.5,-3.3,-2.6,-2.1,-1.9,-1.9,-1.8,-1.5,-1.2,-5.5,-4.2,-3.5,-3,-2.9,-2.8,-2.7,-2.4,-2]
  }
};

const design = {
  tone: { wall: 'a05a44', base: '8d867a', trim: 'c2b8a8' },
  mat: { wall: 'brick', base: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[15.6,-29],[15.6,8.5]],
      h: [7,8],
      thick: 0.9,
      ragged: 0.22,
      step: 1.8,
      color: 'a05a44',
      holes: [
        { edge: 0, n: 8, bay: 4.5625, sill: 1, w: 1.8, h: 2.3, head: 'flat' },
        { edge: 0, n: 8, bay: 4.5625, sill: 4.4, w: 1.8, h: 2.3, head: 'flat' }
      ]
    },
    { t: 'box', at: [15.6,3.25,-26.21875], size: [2.3,0.36,1.08], color: 'c9bba8', deg: 90, near: 1 },
    { t: 'box', at: [15.6,0.8200000000000001,-26.21875], size: [2.1,0.23,1.06], color: 'c9bba8', deg: 90, near: 2 },
    { t: 'box', at: [15.6,3.25,-21.65625], size: [2.3,0.36,1.08], color: 'c9bba8', deg: 90, near: 1 },
    { t: 'box', at: [15.6,0.8200000000000001,-21.65625], size: [2.1,0.23,1.06], color: 'c9bba8', deg: 90, near: 2 },
    { t: 'box', at: [15.6,3.25,-17.09375], size: [2.3,0.36,1.08], color: 'c9bba8', deg: 90, near: 1 },
    { t: 'box', at: [15.6,0.8200000000000001,-17.09375], size: [2.1,0.23,1.06], color: 'c9bba8', deg: 90, near: 2 },
    { t: 'box', at: [15.6,3.25,-12.53125], size: [2.3,0.36,1.08], color: 'c9bba8', deg: 90, near: 1 },
    { t: 'box', at: [15.6,0.8200000000000001,-12.53125], size: [2.1,0.23,1.06], color: 'c9bba8', deg: 90, near: 2 },
    { t: 'box', at: [15.6,3.25,-7.96875], size: [2.3,0.36,1.08], color: 'c9bba8', deg: 90, near: 1 },
    { t: 'box', at: [15.6,0.8200000000000001,-7.96875], size: [2.1,0.23,1.06], color: 'c9bba8', deg: 90, near: 2 },
    { t: 'box', at: [15.6,3.25,-3.40625], size: [2.3,0.36,1.08], color: 'c9bba8', deg: 90, near: 1 },
    { t: 'box', at: [15.6,0.8200000000000001,-3.40625], size: [2.1,0.23,1.06], color: 'c9bba8', deg: 90, near: 2 },
    { t: 'box', at: [15.6,3.25,1.15625], size: [2.3,0.36,1.08], color: 'c9bba8', deg: 90, near: 1 },
    { t: 'box', at: [15.6,0.8200000000000001,1.15625], size: [2.1,0.23,1.06], color: 'c9bba8', deg: 90, near: 2 },
    { t: 'box', at: [15.6,3.25,5.71875], size: [2.3,0.36,1.08], color: 'c9bba8', deg: 90, near: 1 },
    { t: 'box', at: [15.6,0.8200000000000001,5.71875], size: [2.1,0.23,1.06], color: 'c9bba8', deg: 90, near: 2 },
    {
      t: 'wall',
      path: [[5.6,8.6],[15.6,8.6],[15.6,28],[-14.8,28],[-14.8,18.3]],
      h: [10.5,11,10.5,10,8],
      thick: 0.9,
      ragged: 0.08,
      step: 1.8,
      color: 'a05a44',
      holes: [
        { edge: 1, n: 4, bay: 4.6, sill: 1.2, w: 1.7, h: 2.3, head: 'flat' },
        { edge: 1, n: 4, bay: 4.6, sill: 4.8, w: 1.7, h: 2, head: 'flat' },
        { edge: 2, n: 7, bay: 4.2, sill: 1.2, w: 1.7, h: 2.3, head: 'flat' },
        { edge: 2, n: 7, bay: 4.2, sill: 4.8, w: 1.7, h: 2, head: 'flat' },
        { edge: 3, n: 2, bay: 4.35, sill: 1.2, w: 1.7, h: 2.3, head: 'flat' },
        { edge: 3, n: 2, bay: 4.35, sill: 4.8, w: 1.7, h: 2, head: 'flat' }
      ]
    },
    { t: 'box', at: [15.6,3.45,11.399999999999999], size: [2.2,0.36,1.08], color: 'c9bba8', deg: 90, near: 1 },
    { t: 'box', at: [15.6,1.02,11.399999999999999], size: [2,0.23,1.06], color: 'c9bba8', deg: 90, near: 2 },
    { t: 'box', at: [15.6,3.45,16], size: [2.2,0.36,1.08], color: 'c9bba8', deg: 90, near: 1 },
    { t: 'box', at: [15.6,1.02,16], size: [2,0.23,1.06], color: 'c9bba8', deg: 90, near: 2 },
    { t: 'box', at: [15.6,3.45,20.6], size: [2.2,0.36,1.08], color: 'c9bba8', deg: 90, near: 1 },
    { t: 'box', at: [15.6,1.02,20.6], size: [2,0.23,1.06], color: 'c9bba8', deg: 90, near: 2 },
    { t: 'box', at: [15.6,3.45,25.199999999999996], size: [2.2,0.36,1.08], color: 'c9bba8', deg: 90, near: 1 },
    { t: 'box', at: [15.6,1.02,25.199999999999996], size: [2,0.23,1.06], color: 'c9bba8', deg: 90, near: 2 },
    { t: 'box', at: [15.6,6.75,11.399999999999999], size: [2.2,0.36,1.08], color: 'c9bba8', deg: 90, near: 2 },
    { t: 'box', at: [15.6,4.62,11.399999999999999], size: [2,0.23,1.06], color: 'c9bba8', deg: 90, near: 2 },
    { t: 'box', at: [15.6,6.75,16], size: [2.2,0.36,1.08], color: 'c9bba8', deg: 90, near: 2 },
    { t: 'box', at: [15.6,4.62,16], size: [2,0.23,1.06], color: 'c9bba8', deg: 90, near: 2 },
    { t: 'box', at: [15.6,6.75,20.6], size: [2.2,0.36,1.08], color: 'c9bba8', deg: 90, near: 2 },
    { t: 'box', at: [15.6,4.62,20.6], size: [2,0.23,1.06], color: 'c9bba8', deg: 90, near: 2 },
    { t: 'box', at: [15.6,6.75,25.199999999999996], size: [2.2,0.36,1.08], color: 'c9bba8', deg: 90, near: 2 },
    { t: 'box', at: [15.6,4.62,25.199999999999996], size: [2,0.23,1.06], color: 'c9bba8', deg: 90, near: 2 },
    { t: 'box', at: [13.000000000000002,3.45,28], size: [2.2,0.36,1.08], color: 'c9bba8', deg: 180, near: 1 },
    { t: 'box', at: [13.000000000000002,1.02,28], size: [2,0.23,1.06], color: 'c9bba8', deg: 180, near: 2 },
    { t: 'box', at: [8.8,3.45,28], size: [2.2,0.36,1.08], color: 'c9bba8', deg: 180, near: 1 },
    { t: 'box', at: [8.8,1.02,28], size: [2,0.23,1.06], color: 'c9bba8', deg: 180, near: 2 },
    { t: 'box', at: [4.6,3.45,28], size: [2.2,0.36,1.08], color: 'c9bba8', deg: 180, near: 1 },
    { t: 'box', at: [4.6,1.02,28], size: [2,0.23,1.06], color: 'c9bba8', deg: 180, near: 2 },
    { t: 'box', at: [0.40000000000000036,3.45,28], size: [2.2,0.36,1.08], color: 'c9bba8', deg: 180, near: 1 },
    { t: 'box', at: [0.40000000000000036,1.02,28], size: [2,0.23,1.06], color: 'c9bba8', deg: 180, near: 2 },
    { t: 'box', at: [-3.799999999999999,3.45,28], size: [2.2,0.36,1.08], color: 'c9bba8', deg: 180, near: 1 },
    { t: 'box', at: [-3.799999999999999,1.02,28], size: [2,0.23,1.06], color: 'c9bba8', deg: 180, near: 2 },
    { t: 'box', at: [-8.000000000000002,3.45,28], size: [2.2,0.36,1.08], color: 'c9bba8', deg: 180, near: 1 },
    { t: 'box', at: [-8.000000000000002,1.02,28], size: [2,0.23,1.06], color: 'c9bba8', deg: 180, near: 2 },
    { t: 'box', at: [-12.200000000000001,3.45,28], size: [2.2,0.36,1.08], color: 'c9bba8', deg: 180, near: 1 },
    { t: 'box', at: [-12.200000000000001,1.02,28], size: [2,0.23,1.06], color: 'c9bba8', deg: 180, near: 2 },
    { t: 'box', at: [13.000000000000002,6.75,28], size: [2.2,0.36,1.08], color: 'c9bba8', deg: 180, near: 2 },
    { t: 'box', at: [13.000000000000002,4.62,28], size: [2,0.23,1.06], color: 'c9bba8', deg: 180, near: 2 },
    { t: 'box', at: [8.8,6.75,28], size: [2.2,0.36,1.08], color: 'c9bba8', deg: 180, near: 2 },
    { t: 'box', at: [8.8,4.62,28], size: [2,0.23,1.06], color: 'c9bba8', deg: 180, near: 2 },
    { t: 'box', at: [4.6,6.75,28], size: [2.2,0.36,1.08], color: 'c9bba8', deg: 180, near: 2 },
    { t: 'box', at: [4.6,4.62,28], size: [2,0.23,1.06], color: 'c9bba8', deg: 180, near: 2 },
    { t: 'box', at: [0.40000000000000036,6.75,28], size: [2.2,0.36,1.08], color: 'c9bba8', deg: 180, near: 2 },
    { t: 'box', at: [0.40000000000000036,4.62,28], size: [2,0.23,1.06], color: 'c9bba8', deg: 180, near: 2 },
    { t: 'box', at: [-3.799999999999999,6.75,28], size: [2.2,0.36,1.08], color: 'c9bba8', deg: 180, near: 2 },
    { t: 'box', at: [-3.799999999999999,4.62,28], size: [2,0.23,1.06], color: 'c9bba8', deg: 180, near: 2 },
    { t: 'box', at: [-8.000000000000002,6.75,28], size: [2.2,0.36,1.08], color: 'c9bba8', deg: 180, near: 2 },
    { t: 'box', at: [-8.000000000000002,4.62,28], size: [2,0.23,1.06], color: 'c9bba8', deg: 180, near: 2 },
    { t: 'box', at: [-12.200000000000001,6.75,28], size: [2.2,0.36,1.08], color: 'c9bba8', deg: 180, near: 2 },
    { t: 'box', at: [-12.200000000000001,4.62,28], size: [2,0.23,1.06], color: 'c9bba8', deg: 180, near: 2 },
    { t: 'box', at: [-14.8,3.45,25.325], size: [2.2,0.36,1.08], color: 'c9bba8', deg: -90, near: 1 },
    { t: 'box', at: [-14.8,1.02,25.325], size: [2,0.23,1.06], color: 'c9bba8', deg: -90, near: 2 },
    { t: 'box', at: [-14.8,3.45,20.975], size: [2.2,0.36,1.08], color: 'c9bba8', deg: -90, near: 1 },
    { t: 'box', at: [-14.8,1.02,20.975], size: [2,0.23,1.06], color: 'c9bba8', deg: -90, near: 2 },
    { t: 'box', at: [-14.8,6.75,25.325], size: [2.2,0.36,1.08], color: 'c9bba8', deg: -90, near: 2 },
    { t: 'box', at: [-14.8,4.62,25.325], size: [2,0.23,1.06], color: 'c9bba8', deg: -90, near: 2 },
    { t: 'box', at: [-14.8,6.75,20.975], size: [2.2,0.36,1.08], color: 'c9bba8', deg: -90, near: 2 },
    { t: 'box', at: [-14.8,4.62,20.975], size: [2,0.23,1.06], color: 'c9bba8', deg: -90, near: 2 },
    {
      t: 'wall',
      path: [[-14.8,18.2],[-5.4,18.2]],
      h: 8.5,
      thick: 1.2,
      ragged: 0.2,
      step: 1.8,
      color: '8d867a',
      holes: [{"edge":0,"at":4.5,"w":1.6,"h":3,"head":"round"},{"edge":0,"at":4.5,"w":1.3,"h":1.8,"sill":4.4}]
    },
    {
      t: 'wall',
      path: [[-3.4,18.2],[5.5,18.2],[5.5,8.6]],
      h: [8.5,9.5,8],
      thick: 1.2,
      ragged: 0.2,
      step: 1.8,
      color: '8d867a',
      holes: [{"edge":0,"w":1.3,"h":2,"sill":4},{"edge":1,"w":2,"h":3,"head":"round"}]
    },
    { t: 'wall', path: [[-15,3.4],[-15,18.2]], h: [2.5,7], thick: 1.2, ragged: 0.4, step: 1.8, color: '8d867a' },
    {
      t: 'wall',
      path: [[-7.1,-29],[15.6,-29]],
      h: 7.4,
      thick: 1.4,
      ragged: 0.16,
      step: 1.8,
      color: 'a05a44',
      holes: [
        { edge: 0, at: 11, w: 5.4, h: 6.2, head: 'round' },
        { edge: 0, at: 4, w: 1.6, h: 2.2, sill: 1.2 },
        { edge: 0, at: 4, w: 1.6, h: 2.2, sill: 4.2 },
        { edge: 0, at: 18.5, w: 1.6, h: 2.2, sill: 1.2 },
        { edge: 0, at: 18.5, w: 1.6, h: 2.2, sill: 4.2 }
      ]
    },
    { t: 'wall', path: [[-23,-29],[-13,-29]], h: [2,3.6], thick: 1.2, ragged: 0.4, step: 1.8, color: '8d867a' },
    { t: 'box', at: [16.33,0,-23], size: [0.12,1.4,8], color: '8d867a', deg: 0, near: 1 },
    { t: 'box', at: [16.33,0,-11], size: [0.12,1.2,8], color: '8d867a', deg: 0, near: 1 },
    { t: 'box', at: [16.33,0,1], size: [0.12,1.6,8], color: '8d867a', deg: 0, near: 1 },
    { t: 'box', at: [0.4,0,28.7], size: [30.5,1.6,0.14], color: '8d867a', deg: 0, near: 1 }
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
