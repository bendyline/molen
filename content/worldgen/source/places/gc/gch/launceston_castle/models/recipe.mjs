// Launceston Castle: Launceston Castle in Cornwall: on its high mound, a ragged ring of shell keep wall with a taller round stone tower inside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'launceston_castle',
  title: 'Launceston Castle',
  anchor: [-4.36144713,50.63755915],
  heading: -15.9453959,
  description: 'Launceston Castle in Cornwall: on its high mound, a ragged ring of shell keep wall with a taller round stone tower inside it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -18.1,
    z: -18.1,
    step: 6,
    nx: 8,
    h: [-1.7,-0.4,0.7,0.8,0.3,-0.7,-2.1,-3.6,-1.2,-0.1,1,0.9,0.7,-0.4,-1.6,-3.3,-1.4,-0.1,1,0.8,0.4,-0.7,-1.9,-3.5,-1.9,-0.7,-0.1,0,-0.3,-1.2,-2.4,-4,-2.7,-1.5,-1.1,-1,-1.5,-2.3,-3.4,-4.7,-3.6,-2.6,-2.3,-2.1,-2.7,-3.5,-4.5,-5.6,-4.4,-3.8,-3.6,-3.5,-4,-4.6,-5.5,-6.5,-5.2,-4.8,-4.6,-4.7,-5.2,-5.8,-6.5,-7.3]
  }
};

const design = {
  tone: { wall: '807a6c', base: '726c60' },
  mat: { wall: 'stone_drywall' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[0,12.8],[3.96,12.17],[7.52,10.36],[10.36,7.52],[12.17,3.96],[12.8,0],[12.17,-3.96],[10.36,-7.52],[7.52,-10.36],[3.96,-12.17],[0,-12.8],[-3.96,-12.17],[-7.52,-10.36],[-10.36,-7.52],[-12.17,-3.96],[-12.8,0],[-12.17,3.96],[-10.36,7.52],[-7.52,10.36],[-3.96,12.17]],
      closed: true,
      thick: 2.4,
      h: [4.6,4.8,5,6.5,6.8,5,4.2,4.6,5,5,4.4,4.8,5.2,5,4.6,4.4,5,5.4,4.8,4.6],
      ragged: 0.14,
      step: 1.3,
      holes: [{"edge":0,"at":0.5,"w":1.6,"h":2.8,"sill":0,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-0.5,5],[1.8,4.54],[3.74,3.24],[5.04,1.3],[5.5,-1],[5.04,-3.3],[3.74,-5.24],[1.8,-6.54],[-0.5,-7],[-2.8,-6.54],[-4.74,-5.24],[-6.04,-3.3],[-6.5,-1],[-6.04,1.3],[-4.74,3.24],[-2.8,4.54]],
      closed: true,
      thick: 2,
      h: [12,12.4,12,11.6,9,8.6,10.8,11.8,12,12.2,11.8,11,8,9.5,11.5,12],
      ragged: 0.12,
      step: 1.2,
      holes: [
        { edge: 0, at: 0.5, w: 1.3, h: 2.4, sill: 0, head: 'round' },
        { edge: 15, at: 0.5, w: 1, h: 1.6, sill: 6, head: 'round' },
        { edge: 2, at: 0.5, w: 1, h: 1.6, sill: 6, head: 'round' }
      ]
    },
    { t: 'flag', at: [-0.5,-7], y: 11.6, h: 4, color: 'e8e8e8' }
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
