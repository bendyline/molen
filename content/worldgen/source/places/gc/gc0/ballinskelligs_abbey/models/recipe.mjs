// Ballinskelligs Abbey: Ballinskelligs Priory on the shore of Ballinskelligs Bay: roofless grey rubble buildings among the graves, with several bare pointed gables and, on the west gable of the church, a tall narrow bellcote over a pointed doorway.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ballinskelligs_abbey',
  title: 'Ballinskelligs Abbey',
  anchor: [-10.27210953,51.81570056],
  heading: 85,
  description: 'Ballinskelligs Priory on the shore of Ballinskelligs Bay: roofless grey rubble buildings among the graves, with several bare pointed gables and, on the west gable of the church, a tall narrow bellcote over a pointed doorway.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '8d877c', trim: 'a39d90', base: '6d685e' },
  mat: { wall: 'stone_drywall' },
  ground: true,
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-4.2,9.6],[0,9.6],[4.2,9.6]],
      h: [3.6,6.6,3.6],
      thick: 1,
      color: '8d877c',
      ragged: 0.05,
      step: 0.8,
      holes: [{"edge":0,"at":4.2,"n":1,"sill":0,"w":2.2,"h":3.4,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-1.3,9.6],[-0.45,9.6],[0.45,9.6],[1.3,9.6]],
      h: [4.4,4.4,4.4,4.4],
      thick: 0.8,
      y: 5.8,
      color: '8d877c',
      ragged: 0.001,
      holes: [{"edge":1,"n":1,"sill":1.2,"w":0.7,"h":2.4,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-1.3,9.6],[0,9.6],[1.3,9.6]],
      h: [0.2,1.6,0.2],
      thick: 0.8,
      color: '8d877c',
      ragged: 0.001,
      step: 0.8,
      y: 10.2
    },
    {
      t: 'wall',
      path: [[-4.2,-10],[0,-10],[4.2,-10]],
      h: [3.4,7,3.4],
      thick: 1,
      color: '8d877c',
      ragged: 0.05,
      step: 0.8,
      holes: [{"edge":0,"at":4.2,"n":1,"sill":2.2,"w":0.55,"h":2.6,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-4.2,9.6],[-4.2,-10]],
      h: [3.2,3],
      thick: 0.9,
      color: '8d877c',
      ragged: 0.12,
      holes: [{"edge":0,"at":12,"n":1,"sill":0,"w":1.6,"h":2.3,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[4.2,9.6],[4.2,-10]],
      h: [3.2,3.4],
      thick: 0.9,
      color: '8d877c',
      ragged: 0.14,
      holes: [
        { edge: 0, at: 5, n: 1, sill: 0, w: 1.5, h: 2.4, head: 'round' },
        { edge: 0, at: 13, n: 2, bay: 3, sill: 1, w: 0.8, h: 1.2, head: 'pointed' }
      ]
    },
    {
      t: 'wall',
      path: [[16.2,-19.9],[20,-19.9],[23.8,-19.9]],
      h: [3.4,6.6,3.4],
      thick: 0.9,
      color: '8d877c',
      ragged: 0.05,
      step: 0.8
    },
    {
      t: 'wall',
      path: [[13.5,-7.1],[17.3,-7.1],[21.1,-7.1]],
      h: [3.2,6.2,3.2],
      thick: 0.9,
      color: '8d877c',
      ragged: 0.05,
      step: 0.8,
      holes: [{"edge":0,"at":3.8,"n":1,"sill":2,"w":0.9,"h":1.5,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[16.2,-19.9],[13.5,-7.1]],
      h: [3,2.8],
      thick: 0.9,
      color: '7b766d',
      ragged: 0.15,
      holes: [{"edge":0,"at":6,"n":1,"sill":0,"w":1.4,"h":2.2,"head":"pointed"}]
    },
    { t: 'wall', path: [[23.8,-19.9],[21.1,-7.1]], h: [3,3.2], thick: 0.9, color: '7b766d', ragged: 0.2 },
    { t: 'wall', path: [[4.6,2],[14,1],[17,-6.4]], h: [1.6,2.6,2.2], thick: 0.9, color: '7b766d', ragged: 0.3 },
    { t: 'wall', path: [[4.6,9.4],[12,9.8],[12.6,2]], h: 1.3, thick: 0.7, color: '7b766d', ragged: 0.3 }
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
