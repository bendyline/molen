// Dolforwyn Castle: Dolforwyn Castle: the low consolidated ruins of a Welsh prince’s castle on a ridge, a long narrow enclosure of broken grey walls with the stump of a square keep at one end and of a round tower towards the other.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dolforwyn_castle',
  title: 'Dolforwyn Castle',
  anchor: [-3.25203,52.5465],
  heading: -41,
  description: 'Dolforwyn Castle: the low consolidated ruins of a Welsh prince’s castle on a ridge, a long narrow enclosure of broken grey walls with the stump of a square keep at one end and of a round tower towards the other.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -37.2,
    z: -18.3,
    step: 6,
    nx: 14,
    h: [-1,-0.7,-0.5,-0.3,-0.1,0.1,0.2,0.2,0.2,0.3,0.2,0,-0.1,-0.3,-0.9,-0.7,-0.4,-0.2,0,0.1,0.2,0.3,0.3,0.3,0.2,0,-0.1,-0.4,-0.9,-0.6,-0.4,-0.2,0,0.1,0.2,0.2,0.2,0.1,0,0,-0.3,-0.6,-0.9,-0.7,-0.4,-0.3,-0.2,0,0,0,-0.1,-0.1,-0.2,-0.4,-0.6,-1,-0.9,-0.7,-0.6,-0.5,-0.4,-0.4,-0.3,-0.3,-0.4,-0.5,-0.7,-0.9,-1.1,-1.5,-0.9,-0.8,-0.8,-0.7,-0.8,-0.8,-0.8,-0.8,-0.8,-1,-1.3,-1.4,-1.8,-2.2,-1.1,-1.2,-1.2,-1.2,-1.3,-1.4,-1.4,-1.5,-1.6,-1.7,-1.9,-2.3,-2.6,-3]
  }
};

const design = {
  front: 0,
  tone: { wall: '8f897c', base: '827c70' },
  mat: { wall: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-32,-8],[-19,-8],[-19,8],[-32,8]],
      h: [5.5,4.5,2.5,4],
      thick: 2.4,
      ragged: 0.45,
      step: 2.2,
      color: '8f897c',
      closed: true
    },
    {
      t: 'wall',
      path: [[-19,-8],[-4,-9.5],[12,-10],[30,-9]],
      h: [3.6,2,3,1.6],
      thick: 1.7,
      ragged: 0.45,
      step: 2.2,
      color: '8f897c'
    },
    {
      t: 'wall',
      path: [[-19,8],[-2,10],[14,10.5],[30,9]],
      h: [1.6,3.2,2,3],
      thick: 1.7,
      ragged: 0.45,
      step: 2.2,
      color: '8f897c'
    },
    { t: 'wall', path: [[30,-9],[34,0],[30,9]], h: [3.5,2.2,3], thick: 1.7, ragged: 0.45, step: 2.2, color: '8f897c' },
    {
      t: 'wall',
      path: [[28.6,-9],[27.72,-6.3],[25.42,-4.63],[22.58,-4.63],[20.28,-6.3],[19.4,-9],[20.28,-11.7],[22.58,-13.37],[25.42,-13.37],[27.72,-11.7]],
      h: [4.2,3.6,5.6,4,2.2,1.6,2.6,3,4,3.4,4.2],
      thick: 1.6,
      ragged: 0.45,
      step: 2.2,
      color: '8f897c',
      closed: true
    },
    { t: 'wall', path: [[2,-9.6],[2.5,1]], h: [2,0.8], thick: 1.2, ragged: 0.45, step: 2.2, color: '8f897c' },
    { t: 'wall', path: [[12,10.3],[12,2],[24,1.5]], h: [1.8,1,0.8], thick: 1, ragged: 0.45, step: 2.2, color: '8f897c' },
    { t: 'wall', path: [[-10,-2],[-10,9]], h: [0.9,1.6], thick: 1, ragged: 0.45, step: 2.2, color: '8f897c' },
    { t: 'wall', path: [[-6.5,-9],[-5.6,-8.9]], h: 4.8, thick: 1.4, ragged: 0.15, step: 0.5, color: '8f897c' }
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
