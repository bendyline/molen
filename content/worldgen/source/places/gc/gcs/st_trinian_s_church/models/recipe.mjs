// St Trinian's Church: St Trinian’s roofless chapel below Greeba: low grey slate rubble walls between a tall pointed east gable with a large pointed window and a west gable carrying a small bellcote with two openings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_trinian_s_church',
  title: 'St Trinian\'s Church',
  anchor: [-4.5799,54.19024492],
  heading: 89,
  description: 'St Trinian’s roofless chapel below Greeba: low grey slate rubble walls between a tall pointed east gable with a large pointed window and a west gable carrying a small bellcote with two openings.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  tone: { wall: '7a746a', trim: '948e82', base: '605b52' },
  mat: { wall: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-4,-10],[-2,-10],[0,-10],[2,-10],[4,-10]],
      h: [3,5.2,7.4,5.2,3],
      thick: 1,
      color: '7a746a',
      ragged: 0.04,
      step: 0.7,
      holes: [{"edge":1,"at":2,"n":1,"sill":2.2,"w":1.7,"h":3,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-4,10],[-2,10],[0,10],[2,10],[4,10]],
      h: [2.8,4,5.4,4,2.8],
      thick: 1,
      color: '7a746a',
      ragged: 0.03,
      step: 0.7,
      holes: [{"edge":1,"at":2,"n":1,"sill":2.4,"w":0.9,"h":1.5,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-1.35,10],[1.35,10]],
      h: 2,
      thick: 0.75,
      color: '7a746a',
      ragged: 0.001,
      step: 0.7,
      y: 5.1,
      holes: [{"edge":0,"n":2,"bay":1.1,"sill":0.35,"w":0.6,"h":1.25,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-1.35,10],[0,10],[1.35,10]],
      h: [0.2,1.3,0.2],
      thick: 0.75,
      color: '7a746a',
      ragged: 0.001,
      step: 0.7,
      y: 7.1
    },
    {
      t: 'wall',
      path: [[-4,-10],[-4,-1],[-4,10]],
      h: [2.9,2.3,2.7],
      thick: 0.9,
      color: '7a746a',
      ragged: 0.07,
      step: 0.7,
      holes: [{"edge":1,"at":4,"n":1,"sill":0.4,"w":0.9,"h":1.3,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[4,-10],[4,-2],[4,10]],
      h: [2.4,2.5,2.3],
      thick: 0.9,
      color: '7a746a',
      ragged: 0.07,
      step: 0.7,
      holes: [
        { edge: 1, at: 8, n: 1, sill: 0, w: 1.2, h: 2.1, head: 'pointed' },
        { edge: 0, at: 4, n: 1, sill: 0.8, w: 1, h: 1.2, head: 'flat' }
      ]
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
