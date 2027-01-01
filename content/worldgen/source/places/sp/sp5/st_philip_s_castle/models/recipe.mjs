// St. Philip's Castle: Low ruins of honey-colored limestone, the last walls above ground of the great fortress at the mouth of Mahon harbor: broken wall stubs, doorways and squared blocks in the grass.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_philip_s_castle',
  title: 'St. Philip\'s Castle',
  anchor: [4.3031269,39.8675099],
  heading: -0.5410520681182421,
  description: 'Low ruins of honey-colored limestone, the last walls above ground of the great fortress at the mouth of Mahon harbor: broken wall stubs, doorways and squared blocks in the grass.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -18.7,
    z: -12,
    step: 6,
    nx: 8,
    h: [-0.8,-1,-1.1,-1.3,-1.4,-1.5,-1.6,-1.8,-0.1,-0.4,-0.5,-0.6,-0.8,-0.9,-1,-1.1,0.6,0.3,0.1,0,-0.1,-0.2,-0.4,-0.5,1.2,1,0.8,0.7,0.5,0.3,0.2,0,1.8,1.6,1.4,1.2,1,0.9,0.7,0.6]
  }
};

const design = {
  tone: { wall: 'c7ab7e', base: 'a88f68', trim: 'd6bf94' },
  mat: { wall: 'stone_limestone', base: 'stone_limestone', trim: 'stone_limestone' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-14,-7],[-2,-7.4],[6,-7.2]],
      thick: 1.1,
      h: [2.8,2.2,2.4],
      ragged: 0.55,
      step: 1.1,
      holes: [{"edge":0,"at":6,"w":1.3,"h":1.9,"head":"round"}]
    },
    { t: 'wall', path: [[-14,-7],[-14.2,6]], thick: 1.1, h: [2.6,1], ragged: 0.6, step: 1.1 },
    { t: 'wall', path: [[-2,-7.4],[-1.8,3]], thick: 0.8, h: [2.2,0.9], ragged: 0.55, step: 1 },
    { t: 'wall', path: [[6,-7.2],[6.3,4],[12,4.2]], thick: 0.9, h: [2.3,1.2,0.9], ragged: 0.6, step: 1 },
    { t: 'wall', path: [[-14.2,6],[-6,6.2]], thick: 0.7, h: 0.9, ragged: 0.6, step: 0.9 },
    { t: 'wall', path: [[11,-7],[15,-6.8],[15.2,0]], thick: 0.8, h: [1.8,1.2,0.6], ragged: 0.6, step: 1 },
    {
      t: 'boxes',
      slot: 'wall',
      at: [[-10,0,-4,1,1.9,0.9,8],[-7,0,-4.1,0.9,1.3,0.9,-5],[3.2,0,-4.6,1.1,2.4,1.1,3],[2.4,0,2,1.4,0.5,0.7,30],[-9,0,3,0.8,0.45,0.8,-20],[9,0,-2,1.2,0.55,0.6,55],[10.2,0,-3,0.7,0.4,0.7,10]]
    },
    { t: 'turned', at: [3.2,-4.6], slot: 'trim', layers: [[2.4,0.75],[2.7,0.75],[2.7,0.45],[3.4,0.3],[3.5,0.05]] }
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
