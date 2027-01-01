// Dunbeg Fort: Dunbeg Fort on its cliff edge below Mount Eagle: the thick drystone wall across the promontory with a narrow lintelled entrance, and behind it the round stone hut, open to the sky.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dunbeg_fort',
  title: 'Dunbeg Fort',
  anchor: [-10.408494,52.1033869],
  heading: 0,
  description: 'Dunbeg Fort on its cliff edge below Mount Eagle: the thick drystone wall across the promontory with a narrow lintelled entrance, and behind it the round stone hut, open to the sky.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -28.8,
    z: -12.3,
    step: 6,
    nx: 13,
    h: [2.1,1.8,1.6,1.5,1.6,1.6,1.6,1.5,1.4,1.3,1.2,1.1,1.1,1.2,0.9,0.7,0.7,0.8,0.8,0.8,0.7,0.6,0.5,0.4,0.3,0.2,-0.8,0,-0.1,-0.1,0,0,0.1,0,-0.1,-0.2,-0.3,-0.4,-0.4,-2.6,-0.9,-0.9,-0.9,-0.8,-0.7,-0.6,-0.7,-0.8,-0.9,-1,-1,-1,-3.4,-1.8,-1.7,-1.6,-1.5,-1.4,-1.3,-1.3,-1.4,-1.4,-1.5,-1.5,-1.5,-4.2,-2.7,-2.5,-2.4,-2.2,-2.1,-2,-2,-2,-2,-1.9,-1.9,-1.9]
  }
};

const design = {
  front: 0,
  tone: { wall: '98958c', trim: 'a5a299', roof: '8f8c83', base: '8d8a81', glass: '3a3a38' },
  mat: { wall: 'stone_drywall', trim: 'stone_granite', roof: 'stone_drywall', base: 'stone_drywall' },
  masses: [{"of":{"rect":[14,10,1,1,0]},"h":1,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-24,6],[-12,0],[2,-4.6],[12,-6.6]],
      h: [1.6,2.8,3.3],
      thick: 3.4,
      ragged: 0.28,
      step: 1.5,
      color: '98958c'
    },
    {
      t: 'wall',
      path: [[11.4,-6.55],[18.4,-6.6]],
      h: 3.2,
      thick: 3.4,
      ragged: 0.1,
      step: 1.8,
      holes: [{"edge":0,"at":3.2,"w":1.15,"h":1.85,"head":"flat"}],
      color: '98958c'
    },
    {
      t: 'wall',
      path: [[17.8,-6.6],[27,-3.4],[32,5]],
      h: [3.2,2.4,1.3],
      thick: 3.4,
      ragged: 0.32,
      step: 1.5,
      color: '98958c'
    },
    { t: 'wall', path: [[-12,3.2],[2,-1.6],[12,-3.4]], h: 1.5, thick: 2.4, ragged: 0.25, step: 1.5, color: '928f86' },
    {
      t: 'wall',
      path: [[15.29,1.51],[17.31,2.34],[18.86,3.89],[19.69,5.91],[19.69,8.09],[18.86,10.11],[17.31,11.66],[15.29,12.49],[13.11,12.49],[11.09,11.66],[9.54,10.11],[8.71,8.09],[8.71,5.91],[9.54,3.89],[11.09,2.34],[13.11,1.51]],
      closed: true,
      h: 2.2,
      thick: 1.5,
      ragged: 0.2,
      step: 0.9,
      color: '9b988f',
      holes: [{"edge":15,"w":1.05,"h":1.6,"head":"flat"},{"edge":7,"w":1.05,"h":1.6,"head":"flat"}]
    },
    { t: 'box', at: [14.2,1.62,1.1000000000000003], size: [2.5,0.34,1.1], slot: 'trim', color: 'a5a299' },
    { t: 'box', at: [14.6,1.88,-7.2], size: [2.6,0.36,2.2], slot: 'trim', color: 'a5a299' },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: 'a9a69c',
      at: [[14.4,0,-9.6,1.5,0.12,1,8],[14.9,0,-11.2,1.3,0.12,1.1,-20],[14.1,0,-12.8,1.6,0.12,0.9,14],[15,0,-14.4,1.2,0.12,1,30],[14,0,-1.9,1.5,0.12,0.9,-8],[14.6,0,-0.6,1.2,0.12,1,22],[13.6,0,-3,1.1,0.12,0.8,5]]
    }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
