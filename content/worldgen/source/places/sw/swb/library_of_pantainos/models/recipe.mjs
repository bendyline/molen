// Library of Pantainos: The remains of the Library of Pantainos beside the Stoa of Attalos: low broken walls of rough stone and brick, a few stepped courses of big ashlar blocks and fallen pieces, with no roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'library_of_pantainos',
  title: 'Library of Pantainos',
  anchor: [23.72442593,37.97438156],
  heading: 14,
  description: 'The remains of the Library of Pantainos beside the Stoa of Attalos: low broken walls of rough stone and brick, a few stepped courses of big ashlar blocks and fallen pieces, with no roof.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -15.8,
    z: -10.7,
    step: 6,
    nx: 7,
    h: [-1.3,-1,-0.7,-0.4,-0.1,0.1,0.4,-1,-0.7,-0.4,-0.1,0.1,0.4,0.6,-0.7,-0.4,-0.1,0.2,0.4,0.7,1,-0.4,-0.1,0.2,0.5,0.8,1.1,1.4,-0.2,0.1,0.4,0.7,1.1,1.4,1.8]
  }
};

const design = {
  front: 0,
  tone: { wall: 'a99c86', wall2: '93674f', trim: 'c6bcaa', base: '9a8f7c' },
  mat: { wall: 'stone_drywall', wall2: 'brick', trim: 'stone_limestone' },
  masses: [],
  parts: [
    { t: 'wall', path: [[-11.5,6.4],[-11.5,-6.4],[1,-6.4]], thick: 0.65, h: [1.1,1.6,1], ragged: 0.45, step: 0.7 },
    { t: 'wall', path: [[1.8,-6.4],[11.5,-6.4],[11.5,6.4]], thick: 0.65, h: [2.4,2,1.2], ragged: 0.45, step: 0.7 },
    { t: 'wall', path: [[10.7,6.4],[4.2,6.4]], thick: 0.65, h: [1.3,0.8], ragged: 0.45, step: 0.7 },
    { t: 'wall', path: [[2.2,6.4],[-10.7,6.4]], thick: 0.65, h: [0.7,0.9], ragged: 0.45, step: 0.7 },
    { t: 'wall', path: [[4.2,-5.6],[4.2,5.6]], thick: 0.6, h: [1.9,1], ragged: 0.45, step: 0.7 },
    { t: 'wall', path: [[5,-0.8],[10.7,-0.8]], thick: 0.55, h: [1.6,1.1], ragged: 0.45, step: 0.7 },
    { t: 'wall', path: [[-7.6,-3.2],[-7.6,3.6]], thick: 0.5, h: [0.7,0.55], ragged: 0.45, step: 0.7 },
    { t: 'wall', path: [[-7.1,-3.2],[0.4,-3.2]], thick: 0.5, h: [0.6,0.8], ragged: 0.45, step: 0.7 },
    {
      t: 'wall',
      slot: 'wall2',
      path: [[6,-5.82],[10.4,-5.82]],
      thick: 0.45,
      h: [2.2,1.9],
      ragged: 0.25,
      step: 0.5,
      holes: [
        { edge: 0, at: 1.2, w: 0.9, h: 1, sill: 0.45, head: 'round' },
        { edge: 0, at: 3.1, w: 0.9, h: 1, sill: 0.45, head: 'round' }
      ]
    },
    {
      t: 'boxes',
      slot: 'trim',
      at: [[9.9,0,5.4,2.4,0.5,1.2,0],[10.2,0.5,5.45,1.75,0.5,1,1],[10.55,1,5.45,1.05,0.48,0.9,-1],[10.75,1.48,5.45,0.65,0.45,0.85,2],[-9.6,0,-5.4,1.4,0.5,0.8,8],[-4.5,0,5.2,1.6,0.4,0.7,-12],[-2.6,0,1.2,0.9,0.35,0.6,30],[1.8,0,-1.5,1.1,0.45,0.7,-20],[7.4,0,2.8,1.3,0.35,0.8,14],[-9.4,0,2.2,0.7,0.55,0.7,40]]
    },
    { t: 'turned', at: [-4.6,-0.6], slot: 'trim', layers: [[0,0.36],[0.85,0.32]] },
    { t: 'turned', at: [-1.6,2.6], slot: 'trim', layers: [[0,0.36],[0.5,0.34]] }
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
