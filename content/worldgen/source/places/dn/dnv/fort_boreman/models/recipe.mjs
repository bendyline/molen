// Fort Boreman: Fort Boreman on the hill above Parkersburg: a low uneven grassed earth bank round the hilltop with a rail fence and a tall white flagstaff flying the American flag.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_boreman',
  title: 'Fort Boreman',
  anchor: [-81.5685436,39.2613371],
  heading: 21,
  description: 'Fort Boreman on the hill above Parkersburg: a low uneven grassed earth bank round the hilltop with a rail fence and a tall white flagstaff flying the American flag.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -34.2,
    z: -29,
    step: 6,
    nx: 13,
    h: [-3.4,-2.8,-2.4,-3.4,-4.5,-5.8,-7.4,-8.8,-10.2,-11.7,-13.3,-14.6,-16,-2.5,-1.7,-0.9,-1.7,-2.4,-3,-4.4,-5.7,-7.3,-9.2,-11.1,-12.4,-13.7,-2.5,-1.6,-0.6,-0.3,-0.6,-0.8,-2.2,-3.7,-5.1,-7,-8.8,-10.3,-11.7,-3,-1.7,-0.5,0.4,0,-0.1,-0.7,-2,-3.1,-4.8,-7.2,-9.2,-10.7,-3.8,-2.3,-1.2,-0.2,0.1,0.3,0.6,-1,-2.6,-4.5,-6.6,-8.5,-9.8,-4.9,-3.2,-2.1,-0.9,-0.1,-0.1,-0.2,-1.4,-2.9,-4.4,-6.2,-8,-9.7,-5.9,-4.3,-3,-2,-1,-1,-1.2,-1.8,-3.3,-5,-6.9,-8.6,-10.1,-7,-5.4,-4,-3,-2.1,-1.9,-2.3,-2.9,-4.6,-6.3,-8,-9.4,-10.7,-8.1,-6.6,-5.1,-4.1,-3.4,-3,-3.7,-4.6,-6,-7.6,-9.3,-10.5,-11.5,-9.2,-7.7,-6.3,-5.3,-4.7,-4.2,-4.9,-6,-7.3,-8.8,-10.3,-11.5,-12.5,-10.3,-8.9,-7.6,-6.3,-5.9,-5.6,-6,-7.2,-8.4,-9.8,-11.3,-12.7,-13.5]
  }
};

const design = {
  tone: { wall: '647440', roof2: '647440', trim: 'a9a69c', base: '8d8a80', door: '4a3a2a', glass: '222' },
  mat: { wall: 'gravel', roof2: 'gravel' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'rampart',
      path: [[-4,19],[-22,12],[-25,-8],[-10,-20],[13,-18],[24,-3],[19,14],[5,19]],
      h: 2.2,
      batter: 0.9,
      walk: 0.8,
      slope: 2.8600000000000003,
      parapet: { t: 1.2, h: 0.35 },
      color: '647440',
      top: '647440',
      closed: false
    },
    { t: 'rods', color: 'eceae4', lines: [[[2,0,-2],[2,16,-2],0.14]] },
    { t: 'box', at: [3.35,14.2,-2], size: [2.6,1.6,0.04], color: 'e7e3da', deg: 0 },
    { t: 'box', at: [3.35,14.2,-2], size: [2.62,0.2,0.07], color: 'a3353a', deg: 0 },
    { t: 'box', at: [3.35,14.66,-2], size: [2.62,0.2,0.07], color: 'a3353a', deg: 0 },
    { t: 'box', at: [3.35,15.12,-2], size: [2.62,0.2,0.07], color: 'a3353a', deg: 0 },
    { t: 'box', at: [3.35,15.58,-2], size: [2.62,0.2,0.07], color: 'a3353a', deg: 0 },
    { t: 'box', at: [2.65,15,-2], size: [1.15,0.82,0.1], color: '2c3a68', deg: 0 },
    { t: 'box', at: [-22,0,24], size: [0.16,1.1,0.16], color: '6a5844', deg: 0 },
    { t: 'box', at: [-20,0,24], size: [0.16,1.1,0.16], color: '6a5844', deg: 0 },
    { t: 'box', at: [-18,0,24], size: [0.16,1.1,0.16], color: '6a5844', deg: 0 },
    { t: 'box', at: [-16,0,24], size: [0.16,1.1,0.16], color: '6a5844', deg: 0 },
    { t: 'box', at: [-14,0,24], size: [0.16,1.1,0.16], color: '6a5844', deg: 0 },
    { t: 'box', at: [-12,0,24], size: [0.16,1.1,0.16], color: '6a5844', deg: 0 },
    { t: 'box', at: [-10,0,24], size: [0.16,1.1,0.16], color: '6a5844', deg: 0 },
    { t: 'box', at: [-8,0,24], size: [0.16,1.1,0.16], color: '6a5844', deg: 0 },
    { t: 'box', at: [-6,0,24], size: [0.16,1.1,0.16], color: '6a5844', deg: 0 },
    { t: 'rods', color: '6a5844', lines: [[[-22,0.95,24],[-6,0.95,24],0.06],[[-22,0.55,24],[-6,0.55,24],0.06]] },
    { t: 'rods', color: '5a4634', lines: [[[-18,0.3,26.5],[-12,0.3,26.5],0.3]] }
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
