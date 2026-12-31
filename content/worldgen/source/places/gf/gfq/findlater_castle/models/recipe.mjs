// Findlater Castle: Remains of a castle of the 14th and 15th centuries on a rock headland by the Moray Firth: broken stretches of pale wall along the edges, one tall fragment at the landward corner and a long low wall on the neck.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'findlater_castle',
  title: 'Findlater Castle',
  anchor: [-2.7703932,57.6925707],
  heading: 149,
  description: 'Remains of a castle of the 14th and 15th centuries on a rock headland by the Moray Firth: broken stretches of pale wall along the edges, one tall fragment at the landward corner and a long low wall on the neck.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -18.4,
    z: -47.8,
    step: 6,
    nx: 8,
    h: [8.8,14,17.6,18.3,19.1,19.8,20.5,20.9,4.7,11.6,16.3,15.5,18.3,19.3,20,20.3,7.2,13.7,11.7,8.4,11.5,16.2,19.6,19.9,10.1,12.7,7.6,4.2,4.6,8.7,13.2,17.9,13.1,8.7,3.6,3.3,3.5,3.6,5,9.4,7.9,4.4,2.2,2.3,2.2,2.3,2.5,2.5,2.1,1.1,1.4,1.6,1.4,1.3,1.6,1.8,0.2,0.5,0.9,0.8,0.6,0.8,1.1,1,-0.2,0.1,0.2,0,0,0.2,0.4,0.2,-0.7,-0.4,-0.6,-0.8,-0.5,-0.2,-0.4,-0.6,-1.3,-1.1,-1.3,-1.4,-1,-1,-1.2,-1.4,-1.8,-1.5,-1.6,-1.7,-1.7,-1.8,-2,-2.2,-2.2,-1.9,-2,-2.2,-2.4,-2.6,-2.8,-3,-2.7,-2.4,-2.3,-2.6,-3.2,-3.4,-3.6,-3.8]
  }
};

const design = {
  front: 0,
  tone: { wall: 'b3a78f', wall2: '9c8a6e', trim: 'bdb198', base: '8f8370', roof: '71824e' },
  mat: { wall: 'stone_drywall', wall2: 'stone_drywall', trim: 'stone_drywall' },
  masses: [{"of":{"ring":[[9.6,-16.9],[13.9,-16.9],[13.9,-21.4],[9.6,-21.4]]},"h":6,"hidden":true}],
  parts: [
    { t: 'wall', path: [[9.6,-21.8],[13.6,-21.4]], thick: 1.5, h: [6.6,7.4], ragged: 0.3, step: 1.1, slot: 'wall2' },
    { t: 'wall', path: [[13.4,-21],[13.4,-16.9]], thick: 1.4, h: [7.2,5], ragged: 0.35, step: 1.1, slot: 'wall2' },
    { t: 'wall', path: [[10,-21.2],[10.1,-16.8]], thick: 1.2, h: [6.2,3.4], ragged: 0.4, step: 1.1, slot: 'wall2' },
    { t: 'wall', path: [[9,-16.6],[4.2,-16.6]], thick: 1.4, h: [3.4,4.6], ragged: 0.4, step: 1.2 },
    { t: 'wall', path: [[10,-15.6],[9.1,-9.7],[8.9,-2.7],[-0.6,-3]], thick: 1.6, h: [2.2,1.4,1.8,2.6], ragged: 0.55 },
    { t: 'wall', path: [[-2,-3.6],[-1.8,7.7],[-1.2,20.9]], thick: 1.8, h: [3,1.6,2.4], ragged: 0.55 },
    {
      t: 'wall',
      path: [[-1.2,21.3],[-5.6,22.8],[-7.3,16.6],[-9,9.7],[-11.6,5.4],[-13.7,-1.2]],
      thick: 1.5,
      h: [2.4,2.8,1.6,2,1.4,1.8],
      ragged: 0.55
    },
    {
      t: 'boxes',
      slot: 'wall',
      at: [[6.6,0,-33.2,1.5,2.5,2.1],[6.7,0,-35.2,1.45,2.7,2.1],[6.75,0,-37.2,1.5,2.3,2.1],[6.85,0,-39.2,1.45,2.5,2.1],[6.95,0,-41.2,1.5,2,2.1],[7.05,0,-43,1.45,1.4,1.7]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'wall',
      at: [[3,0,6,1.2,0.5,0.9,20],[-5,0,3,0.9,0.4,1.1,50],[5.4,0,-9,1.3,0.5,1,10],[-4.4,0,14,1,0.4,0.8,70],[12,0,-12.6,1.1,0.5,0.9,30]]
    }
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
