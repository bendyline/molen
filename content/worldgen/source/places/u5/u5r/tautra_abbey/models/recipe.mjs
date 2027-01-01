// Tautra Abbey: The ruined church of the Cistercian abbey on Tautra: thick broken walls of mixed gray and brown field stone round a grass-floored nave, a tall west end with a round-arched doorway and gaps along the sides.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tautra_abbey',
  title: 'Tautra Abbey',
  anchor: [10.6224846,63.5841269],
  heading: 99,
  description: 'The ruined church of the Cistercian abbey on Tautra: thick broken walls of mixed gray and brown field stone round a grass-floored nave, a tall west end with a round-arched doorway and gaps along the sides.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8e8070', trim: '9c8a72', base: '7c7264' },
  mat: { wall: 'stone_drywall', trim: 'stone_drywall' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-13.4,4.6],[-13,7.4],[-12.5,9.6],[-12.2,11.6]],
      thick: 1.7,
      h: [5.8,6.4,2.4,3.6],
      ragged: 0.4,
      step: 1.1,
      color: '8e8070'
    },
    {
      t: 'wall',
      path: [[-11.8,13.6],[-11.2,17.6],[-10.7,21],[-10.2,24.6]],
      thick: 1.6,
      h: [1.6,4.8,5.4,1.4],
      ragged: 0.4,
      step: 1.1,
      color: '9c8a72'
    },
    { t: 'wall', path: [[-9.9,25.8],[-9.6,28]], thick: 1.6, h: [3,6.2], ragged: 0.4, step: 1.1, color: '8e8070' },
    {
      t: 'wall',
      path: [[-1.6,3.8],[-1,8],[-0.5,11],[0,15]],
      thick: 2.2,
      h: [6.4,3,5.6,2],
      ragged: 0.4,
      step: 1.1,
      color: '9c8a72'
    },
    { t: 'wall', path: [[0.3,16.8],[0.7,19.6]], thick: 1.6, h: [1.2,2], ragged: 0.4, step: 1.1, color: '8e8070' },
    {
      t: 'wall',
      path: [[1,21.4],[1.3,24],[1.6,26.6]],
      thick: 1.6,
      h: [5.2,6.4,3.4],
      ragged: 0.4,
      step: 1.1,
      color: '8e8070'
    },
    {
      t: 'wall',
      path: [[-14,4],[1.2,2]],
      thick: 1.5,
      h: [5.6,6],
      ragged: 0.4,
      step: 1.1,
      color: '8e8070',
      holes: [{"edge":0,"n":2,"bay":4.4,"w":1.3,"h":2.8,"sill":1.6,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-10,28.4],[1.6,27]],
      thick: 1.5,
      h: [6.6,7.2],
      ragged: 0.28,
      step: 1.1,
      color: '9c8a72',
      holes: [{"edge":0,"w":2.6,"h":4,"sill":0,"head":"round"}]
    },
    { t: 'wall', path: [[-6.2,9],[-6.4,22]], thick: 0.9, h: 0.6, color: '8e8070' }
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
