// Egremont Castle: Egremont Castle: the red sandstone ruin on its mound above the Ehen, with a tall gatehouse pierced by a round Norman arch at the south-west, a high wall with two tall round-headed window openings at the north end, and broken curtain walls between.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'egremont_castle',
  title: 'Egremont Castle',
  anchor: [-3.5296772,54.4799281],
  heading: 8,
  description: 'Egremont Castle: the red sandstone ruin on its mound above the Ehen, with a tall gatehouse pierced by a round Norman arch at the south-west, a high wall with two tall round-headed window openings at the north end, and broken curtain walls between.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -21.4,
    z: -27.7,
    step: 6,
    nx: 8,
    h: [2.5,2.5,2.1,1.6,0.8,-0.3,-1.7,-3.1,2.5,2.5,2.1,1.6,0.8,-0.2,-1.7,-3.1,2.4,2.4,2,1.5,0.6,-0.4,-1.8,-3.3,2.2,2.2,1.8,1.2,0.3,-0.7,-2.1,-3.5,1.9,1.8,1.4,0.8,-0.2,-1.2,-2.6,-4,1.5,1.4,0.9,0.3,-0.7,-1.8,-3.1,-4.5,1.2,0.8,0.3,-0.4,-1.4,-2.4,-3.7,-5.1,0.8,0.3,-0.2,-1.1,-2.1,-3.2,-4.4,-5.7,0.2,-0.3,-1,-1.9,-2.9,-4,-5.2,-6.4,-0.4,-1,-1.7,-2.8,-3.8,-4.9,-6.1,-7.2,-1.2,-1.9,-2.8,-3.8,-4.8,-5.9,-7,-8]
  }
};

const design = {
  front: 0,
  tone: { wall: '8a685a', trim: '8f7466', base: '75574a', glass: '14100c' },
  mat: { wall: 'stone_drywall', trim: 'stone_sandstone' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-15.2,18.8],[-10.6,25.7]],
      h: [10.5,9],
      thick: 1.5,
      ragged: 0.16,
      step: 1.6,
      holes: [{"edge":0,"w":3.4,"h":4.8,"sill":0,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-9.8,15.2],[-5.2,22]],
      h: [8,6.5],
      thick: 1.5,
      ragged: 0.2,
      step: 1.6,
      holes: [{"edge":0,"w":3.2,"h":4.4,"sill":0,"head":"round"}]
    },
    { t: 'wall', path: [[-15.2,18.8],[-9.8,15.2]], h: [10.5,8], thick: 1.5, ragged: 0.15, step: 1.6 },
    { t: 'wall', path: [[-10.6,25.7],[-5.2,22]], h: [9,6], thick: 1.5, ragged: 0.2, step: 1.6 },
    { t: 'wall', path: [[-13.2,16],[-16.4,-1.6],[-11.8,-17.6]], h: [5.5,4.2,6], thick: 1.8, ragged: 0.2, step: 1.6 },
    {
      t: 'wall',
      path: [[-9.6,-18.8],[2.6,-22.8]],
      h: [10.5,10],
      thick: 1.8,
      ragged: 0.18,
      step: 1.2,
      holes: [
        { edge: 0, at: 4.3, w: 2.4, h: 4.6, sill: 3.6, head: 'round' },
        { edge: 0, at: 8.6, w: 2.4, h: 4.6, sill: 3.6, head: 'round' }
      ]
    },
    { t: 'wall', path: [[-11.8,-17.6],[-9.6,-18.8]], h: [6.5,9.5], thick: 1.8, ragged: 0.2, step: 1.6 },
    { t: 'wall', path: [[2.6,-22.8],[9.8,-11.6]], h: [8,3], thick: 1.8, ragged: 0.2, step: 1.6 },
    { t: 'wall', path: [[9.6,-8.4],[15.4,-9]], h: [2.4,3.4], thick: 1.2, ragged: 0.2, step: 1.6 },
    { t: 'wall', path: [[15.4,-9],[15.8,21.4]], h: [3,2.2], thick: 1.4, ragged: 0.45, step: 1.6 },
    { t: 'wall', path: [[15.8,21.4],[11.6,24],[-4.6,21.6]], h: [3,3.5,4.5], thick: 1.8, ragged: 0.2, step: 1.6 },
    { t: 'wall', path: [[9.6,-8.4],[9.4,9]], h: [1.6,1.2], thick: 1, ragged: 0.5, step: 1.6 },
    { t: 'wall', path: [[9.4,2],[15.4,2]], h: [1.4,1.4], thick: 0.9, ragged: 0.5, step: 1.6 }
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
