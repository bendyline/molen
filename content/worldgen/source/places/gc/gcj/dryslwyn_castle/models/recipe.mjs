// Dryslwyn Castle: Hilltop ruin of a Welsh castle: two broken grey masonry towers with window openings and low wall stumps between them.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dryslwyn_castle',
  title: 'Dryslwyn Castle',
  anchor: [-4.10068995,51.86307305],
  heading: -6,
  description: 'Hilltop ruin of a Welsh castle: two broken grey masonry towers with window openings and low wall stumps between them.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -24,
    z: -13.8,
    step: 6,
    nx: 10,
    h: [-0.8,-0.4,-0.1,0.2,0.3,0.5,0.5,0.6,0.6,0.5,-0.7,-0.4,-0.1,0.2,0.3,0.5,0.5,0.6,0.6,0.5,-0.8,-0.6,-0.3,-0.1,0.1,0.2,0.3,0.4,0.5,0.5,-1,-0.8,-0.6,-0.4,-0.2,-0.1,0,0.2,0.3,0.4,-1.4,-1.2,-1,-0.9,-0.7,-0.5,-0.4,-0.2,0,0.1,-1.9,-1.7,-1.5,-1.3,-1.2,-1,-0.8,-0.6,-0.4,-0.3]
  }
};

const design = {
  tone: { wall: '8f8a7e', roof: '7c776c', trim: '9d978a', base: '77726a', glass: '222222', door: '333333' },
  mat: { wall: 'stone_drywall', roof: 'gravel', trim: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,4,4,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-19,-5],[-9,-6]],
      thick: 2,
      h: [11,11.5],
      ragged: 0.14,
      step: 2,
      color: '8f8a7e',
      holes: [{"edge":0,"at":5,"n":3,"bay":2.8,"w":1.4,"h":3,"sill":5.4,"head":"round"}]
    },
    { t: 'wall', path: [[-9,-6],[-8,2]], thick: 2, h: [10,5], ragged: 0.45, step: 2, color: '8f8a7e' },
    { t: 'wall', path: [[-19,-5],[-18,3]], thick: 2, h: [10.5,6], ragged: 0.4, step: 2, color: '8f8a7e' },
    {
      t: 'wall',
      path: [[13,-3],[19,-3.6],[19.6,3],[13.6,3.6]],
      thick: 2,
      h: [10,12,9,7],
      ragged: 0.24,
      step: 2,
      color: '8f8a7e',
      closed: true,
      holes: [
        { edge: 0, at: 3, n: 1, w: 1.1, h: 2, sill: 6, head: 'round' },
        { edge: 2, at: 3, n: 1, w: 1, h: 1.6, sill: 3, head: 'flat' }
      ]
    },
    { t: 'wall', path: [[-8,2],[0,7],[13.6,3.6]], thick: 1.5, h: [2.6,2,3], ragged: 0.5, step: 2, color: '8f8a7e' },
    { t: 'wall', path: [[-9,-6],[2,-9],[13,-3]], thick: 1.5, h: [3,2.2,3.4], ragged: 0.5, step: 2, color: '8f8a7e' },
    { t: 'wall', path: [[-6,-1],[4,-2],[5,5]], thick: 1, h: [2,1.6,2.2], ragged: 0.6, step: 2, color: '8f8a7e' },
    { t: 'wall', path: [[-18,3],[-14,9],[-6,8]], thick: 1.4, h: [3,2.4,1.8], ragged: 0.5, step: 2, color: '8f8a7e' }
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
