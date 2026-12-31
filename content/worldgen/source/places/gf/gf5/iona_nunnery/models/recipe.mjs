// Iona Nunnery: Iona Nunnery: roofless walls of rough pink and grey granite, with a tall pointed gable at the church end, a nave arcade of three broad round arches with small windows above, a vaulted corner and low walls round the cloister.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'iona_nunnery',
  title: 'Iona Nunnery',
  anchor: [-6.3941606,56.3311882],
  heading: 24,
  description: 'Iona Nunnery: roofless walls of rough pink and grey granite, with a tall pointed gable at the church end, a nave arcade of three broad round arches with small windows above, a vaulted corner and low walls round the cloister.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -18.4,
    z: -18.1,
    step: 6,
    nx: 8,
    h: [2.1,1.5,0.9,0.4,-0.2,-0.8,-1.3,-1.8,2,1.4,0.8,0.3,-0.3,-0.8,-1.3,-1.8,1.9,1.3,0.7,0.2,-0.4,-0.9,-1.4,-1.9,1.9,1.2,0.6,0,-0.5,-1,-1.5,-2,1.9,1.1,0.5,0,-0.5,-1,-1.6,-2.1,1.9,1.1,0.5,-0.1,-0.6,-1.2,-1.7,-2.2,1.8,1.1,0.5,-0.1,-0.7,-1.2,-1.8,-2.3,1.9,1.1,0.5,-0.1,-0.7,-1.3,-1.8,-2.4,1.9,1.2,0.5,-0.1,-0.7,-1.3,-1.8,-2.3]
  }
};

const design = {
  tone: { wall: '958278', trim: 'b49c8e', base: '7d6a62', roof: '6e6a68' },
  mat: { wall: 'stone_drywall', trim: 'stone_granite', base: 'stone_drywall' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-7,-4.6],[9,-4.6]],
      h: [7.2,6.8],
      thick: 1,
      ragged: 0.08,
      step: 1.1,
      color: '958278',
      holes: [{"edge":0,"n":3,"bay":5,"w":3.6,"h":4.4,"sill":0,"head":"round"}]
    },
    { t: 'box', near: 1, at: [-4,5,-4.6], size: [0.8,1.3,1.08], color: '2c2826', slot: 'trim' },
    { t: 'box', near: 1, at: [1,5,-4.6], size: [0.8,1.3,1.08], color: '2c2826', slot: 'trim' },
    { t: 'box', near: 1, at: [6,5,-4.6], size: [0.8,1.3,1.08], color: '2c2826', slot: 'trim' },
    {
      t: 'wall',
      path: [[-7,-13.6],[-7,-4.6]],
      h: [8,8],
      thick: 1.1,
      ragged: 0.04,
      step: 1.1,
      color: '958278',
      holes: [{"edge":0,"n":1,"bay":5,"w":1.3,"h":3.2,"sill":3.6,"head":"round"}]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '958278',
      faces: [
        [[-7.5,8,-13.6],[-7.5,8,-4.6],[-7.5,12.4,-9.1]],
        [[-6.5,12.4,-9.1],[-6.5,8,-4.6],[-6.5,8,-13.6]],
        [[-7.5,8,-13.6],[-7.5,12.4,-9.1],[-6.5,12.4,-9.1],[-6.5,8,-13.6]],
        [[-7.5,12.4,-9.1],[-7.5,8,-4.6],[-6.5,8,-4.6],[-6.5,12.4,-9.1]]
      ]
    },
    {
      t: 'wall',
      path: [[-7,-13.6],[9,-13.6]],
      h: [6,3.5,5],
      thick: 1,
      ragged: 0.3,
      step: 1.1,
      color: '958278',
      holes: [{"edge":0,"n":3,"bay":5,"w":0.9,"h":2,"sill":2.6,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[9,-13.6],[9,-4.6]],
      h: [7,7],
      thick: 1,
      ragged: 0.2,
      step: 1.1,
      color: '958278',
      holes: [{"edge":0,"n":1,"bay":5,"w":2,"h":3.4,"sill":2,"head":"round"}]
    },
    { t: 'box', at: [11.5,0,-9], size: [4,4.2,7], slot: 'wall' },
    {
      t: 'sheet',
      slot: 'roof',
      faces: [
        [[9.5,4.2,-5.4],[13.7,4.2,-5.4],[13.7,6,-9],[9.5,6,-9]],
        [[9.5,6,-9],[13.7,6,-9],[13.7,4.2,-12.6],[9.5,4.2,-12.6]],
        [[9.5,4.2,-5.4],[9.5,6,-9],[9.5,4.2,-12.6]],
        [[13.7,4.2,-12.6],[13.7,6,-9],[13.7,4.2,-5.4]]
      ]
    },
    {
      t: 'wall',
      path: [[14,-4.6],[14.6,19]],
      h: [3.6,2,4.5,3],
      thick: 0.9,
      ragged: 0.4,
      step: 1.1,
      color: '958278',
      holes: [{"edge":0,"n":3,"bay":6,"w":0.6,"h":1.4,"sill":1.2,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[14.6,19],[-7.6,19.6],[-8,13]],
      h: [1.5,1.8,1.2],
      thick: 0.9,
      ragged: 0.45,
      step: 1.1,
      color: '958278'
    },
    {
      t: 'wall',
      path: [[-8,13],[-13.6,13],[-14,-6.4],[-7,-6.4]],
      h: [1.6,1,2.2,3],
      thick: 0.8,
      ragged: 0.45,
      step: 1.1,
      color: '958278'
    },
    {
      t: 'wall',
      path: [[-11,0],[-11,9.6],[4,9.6],[4,0]],
      h: [0.9,0.7,1,0.8],
      thick: 0.6,
      ragged: 0.4,
      step: 1.1,
      color: '958278'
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
