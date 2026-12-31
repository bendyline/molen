// Bungay Castle: Bungay Castle: the two great round gatehouse towers of pale flint rubble with broken tops and pale stone bands at the foot, one carrying a flagpole, with the low ragged walls of the square keep behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bungay_castle',
  title: 'Bungay Castle',
  anchor: [1.4361161,52.4560056],
  heading: 90,
  description: 'Bungay Castle: the two great round gatehouse towers of pale flint rubble with broken tops and pale stone bands at the foot, one carrying a flagpole, with the low ragged walls of the square keep behind.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -18.8,
    z: -22.6,
    step: 6,
    nx: 9,
    h: [-1.6,-1.4,-1.2,-1,-1,-1,-1,-1,-1.1,-1.3,-1.1,-0.9,-0.7,-0.7,-0.7,-0.8,-0.8,-0.9,-1.1,-0.8,-0.6,-0.4,-0.4,-0.4,-0.5,-0.6,-0.7,-0.9,-0.5,-0.3,-0.2,-0.2,-0.2,-0.3,-0.3,-0.5,-0.8,-0.4,-0.2,0,0,0,0,-0.1,-0.3,-0.8,-0.4,-0.1,0.1,0.1,0.2,0.1,0,-0.2,-0.8,-0.4,-0.1,0.1,0.2,0.3,0.2,0.1,-0.1,-0.9,-0.5,-0.2,0,0.2,0.3,0.2,0.1,0,-0.9,-0.6,-0.3,0,0.1,0.3,0.2,0.1,0,-1.1,-0.7,-0.4,-0.1,0,0.2,0.2,0.1,0]
  }
};

const design = {
  tone: { wall: 'b3a488', base: '948768', trim: 'cabd9e' },
  mat: { wall: 'stone_drywall', base: 'stone_drywall', trim: 'stone_limestone' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-0.9,17],[-1.2,18.62],[-2.07,20.02],[-3.38,21.02],[-4.96,21.48],[-6.6,21.34],[-8.08,20.61],[-9.2,19.41],[-9.81,17.88],[-9.83,16.23],[-9.26,14.69],[-8.17,13.45],[-6.71,12.69],[-5.07,12.51],[-3.48,12.93],[-2.14,13.9],[-1.24,15.28]],
      h: [13.2,13.7,12.799999999999999,13.5,12.5,13.2,13.7,12.799999999999999,13.5,12.5,13.2,13.7,12.799999999999999,13.5,12.5,13.2,13.7],
      thick: 2,
      ragged: 0.08,
      step: 0.9
    },
    {
      t: 'wall',
      path: [[12.7,17],[12.4,18.62],[11.53,20.02],[10.22,21.02],[8.64,21.48],[7,21.34],[5.52,20.61],[4.4,19.41],[3.79,17.88],[3.77,16.23],[4.34,14.69],[5.43,13.45],[6.89,12.69],[8.53,12.51],[10.12,12.93],[11.46,13.9],[12.36,15.28]],
      h: [14,14.5,13.6,14.3,13.3,14,14.5,13.6,14.3,13.3,14,14.5,13.6,14.3,13.3,14,14.5],
      thick: 2,
      ragged: 0.08,
      step: 0.9
    },
    { t: 'wall', path: [[-1.4,19.2],[-0.9,17]], h: 0.6, thick: 1.2 },
    { t: 'prism', of: { circle: [-5.4,17,6,16,0] }, y: 0, h: 1.8, inset: 0.45, slot: 'base' },
    { t: 'prism', of: { circle: [-5.4,17,5.62,16,0] }, y: 1.8, h: 0.35, slot: 'trim' },
    { t: 'prism', of: { circle: [-5.4,17,3.4,12,0] }, y: 2.1, h: 8.4, color: '7d7159' },
    { t: 'prism', of: { circle: [8.2,17,6,16,0] }, y: 0, h: 1.8, inset: 0.45, slot: 'base' },
    { t: 'prism', of: { circle: [8.2,17,5.62,16,0] }, y: 1.8, h: 0.35, slot: 'trim' },
    { t: 'prism', of: { circle: [8.2,17,3.4,12,0] }, y: 2.1, h: 8.4, color: '7d7159' },
    { t: 'box', at: [-5,2.3,21.4], size: [2.4,5.2,0.3], color: '6c604a', deg: 0 },
    { t: 'box', at: [-5.3,7.5,21.4], size: [1.3,2,0.3], color: '6c604a', deg: 0, near: 1 },
    { t: 'box', at: [-9.75,6,17], size: [0.5,1.5,0.9], color: '2e2a22', deg: 0 },
    { t: 'box', at: [12.55,8,17], size: [0.5,1.2,0.8], color: '2e2a22', deg: 0 },
    { t: 'box', at: [-5.4,8.4,21.45], size: [0.8,1.2,0.5], color: '2e2a22', deg: 0 },
    { t: 'rods', color: 'e4e2da', lines: [[[-5.4,10,17],[-5.4,19,17],0.1]] },
    {
      t: 'wall',
      path: [[-12,4],[-13,-16],[8,-17],[13,2],[7,5]],
      h: [5.4,6.2,4,5,3],
      thick: 3.2,
      ragged: 0.4,
      step: 1.8,
      holes: [{"edge":0,"n":1,"sill":1.6,"w":1.4,"h":2.2,"head":"round"}]
    },
    { t: 'wall', path: [[-10,16],[-13.5,10],[-12,4]], h: [7,4,4.6], thick: 2.4, ragged: 0.35, step: 1.2 },
    { t: 'wall', path: [[13,17],[18,14],[21,6]], h: [5.6,3.4,2.4], thick: 2.2, ragged: 0.4, step: 1.2 }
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
