// Wiston Castle: Wiston Castle: the roofless many sided shell keep of rough rubble on top of a tall round grass motte, entered by an arched doorway at the head of a long flight of steps, with low footings inside.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wiston_castle',
  title: 'Wiston Castle',
  anchor: [-4.8713331,51.826785],
  heading: 0,
  description: 'Wiston Castle: the roofless many sided shell keep of rough rubble on top of a tall round grass motte, entered by an arched doorway at the head of a long flight of steps, with low footings inside.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -26.5,
    z: -26.5,
    step: 6,
    nx: 10,
    h: [0.8,0.8,0.7,0.7,0.6,0.6,0.5,0.4,0.2,0.1,0.7,0.6,0.6,0.6,0.6,0.5,0.4,0.2,0.1,0,0.6,0.5,0.4,0.4,0.4,0.3,0.2,0.1,-0.1,-0.1,0.4,0.3,0.3,0.3,0.3,0.2,0.1,-0.1,-0.2,-0.3,0.2,0.2,0.1,0.1,0.1,0,-0.1,-0.2,-0.4,-0.4,0,0,0,0,-0.1,-0.1,-0.3,-0.4,-0.5,-0.6,-0.2,-0.2,-0.2,-0.2,-0.3,-0.4,-0.5,-0.6,-0.7,-0.8,-0.3,-0.3,-0.4,-0.5,-0.5,-0.6,-0.7,-0.8,-0.9,-1,-0.6,-0.6,-0.6,-0.7,-0.8,-0.8,-0.9,-1,-1.1,-1.3,-0.8,-0.8,-0.8,-0.9,-1,-1.1,-1.2,-1.2,-1.3,-1.5]
  }
};

const design = {
  front: 0,
  tone: { wall: '847a69', base: '736a5b', roof2: '6f7a42' },
  mat: { wall: 'stone_drywall', roof2: 'gravel' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    { t: 'turned', at: [0,0], color: '6f7a42', layers: [[-1,22.5],[2.5,18.4],[5.5,14.6],[8,11.8],[8.4,10.4],[8.42,0.1]] },
    {
      t: 'wall',
      path: [[2.14,9.36],[-2.14,9.36],[-5.99,7.51],[-8.65,4.17],[-9.6,0],[-8.65,-4.17],[-5.99,-7.51],[-2.14,-9.36],[2.14,-9.36],[5.99,-7.51],[8.65,-4.17],[9.6,0],[8.65,4.17],[5.99,7.51]],
      h: [4.6,4.8,5,3.6,4.4,5.2,4.6,3.8,4.8,4.4,3.4,4.6,5,4.6,4.6],
      thick: 1.9,
      ragged: 0.14,
      step: 1.3,
      closed: true,
      color: '847a69',
      y: 8.4,
      holes: [{"edge":0,"w":1.9,"h":3.2,"sill":0.05,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-4.5,-2],[1.5,-2.5],[2,3]],
      h: 0.9,
      thick: 0.7,
      ragged: 0.4,
      step: 1.6,
      color: '847a69',
      y: 8.4
    },
    { t: 'box', at: [0,-0.25,21.9], size: [1.8,0.6,0.9], color: 'a59c89', deg: 0, near: 1 },
    { t: 'box', at: [0,0.1,21.41], size: [1.8,0.6,0.9], color: 'a59c89', deg: 0, near: 1 },
    { t: 'box', at: [0,0.45,20.92], size: [1.8,0.6,0.9], color: 'a59c89', deg: 0, near: 1 },
    { t: 'box', at: [0,0.8,20.43], size: [1.8,0.6,0.9], color: 'a59c89', deg: 0, near: 1 },
    { t: 'box', at: [0,1.15,19.94], size: [1.8,0.6,0.9], color: 'a59c89', deg: 0, near: 1 },
    { t: 'box', at: [0,1.5,19.45], size: [1.8,0.6,0.9], color: 'a59c89', deg: 0, near: 1 },
    { t: 'box', at: [0,1.85,18.96], size: [1.8,0.6,0.9], color: 'a59c89', deg: 0, near: 1 },
    { t: 'box', at: [0,2.2,18.47], size: [1.8,0.6,0.9], color: 'a59c89', deg: 0, near: 1 },
    { t: 'box', at: [0,2.55,17.98], size: [1.8,0.6,0.9], color: 'a59c89', deg: 0, near: 1 },
    { t: 'box', at: [0,2.9,17.49], size: [1.8,0.6,0.9], color: 'a59c89', deg: 0, near: 1 },
    { t: 'box', at: [0,3.25,17], size: [1.8,0.6,0.9], color: 'a59c89', deg: 0, near: 1 },
    { t: 'box', at: [0,3.6,16.51], size: [1.8,0.6,0.9], color: 'a59c89', deg: 0, near: 1 },
    { t: 'box', at: [0,3.95,16.02], size: [1.8,0.6,0.9], color: 'a59c89', deg: 0, near: 1 },
    { t: 'box', at: [0,4.3,15.53], size: [1.8,0.6,0.9], color: 'a59c89', deg: 0, near: 1 },
    { t: 'box', at: [0,4.65,15.04], size: [1.8,0.6,0.9], color: 'a59c89', deg: 0, near: 1 },
    { t: 'box', at: [0,5,14.55], size: [1.8,0.6,0.9], color: 'a59c89', deg: 0, near: 1 },
    { t: 'box', at: [0,5.35,14.06], size: [1.8,0.6,0.9], color: 'a59c89', deg: 0, near: 1 },
    { t: 'box', at: [0,5.7,13.57], size: [1.8,0.6,0.9], color: 'a59c89', deg: 0, near: 1 },
    { t: 'box', at: [0,6.05,13.08], size: [1.8,0.6,0.9], color: 'a59c89', deg: 0, near: 1 },
    { t: 'box', at: [0,6.4,12.59], size: [1.8,0.6,0.9], color: 'a59c89', deg: 0, near: 1 },
    { t: 'box', at: [0,6.75,12.1], size: [1.8,0.6,0.9], color: 'a59c89', deg: 0, near: 1 },
    { t: 'box', at: [0,7.1,11.61], size: [1.8,0.6,0.9], color: 'a59c89', deg: 0, near: 1 },
    { t: 'box', at: [0,7.45,11.12], size: [1.8,0.6,0.9], color: 'a59c89', deg: 0, near: 1 },
    { t: 'box', at: [0,7.8,10.63], size: [1.8,0.6,0.9], color: 'a59c89', deg: 0, near: 1 }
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
