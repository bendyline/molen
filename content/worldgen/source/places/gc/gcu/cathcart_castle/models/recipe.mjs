// Cathcart Castle: The remains of Cathcart Castle in Linn Park, Glasgow: only low broken stubs of the tower house walls and of the outer enclosure, a few feet high, after the tower was pulled down in 1980.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cathcart_castle',
  title: 'Cathcart Castle',
  anchor: [-4.25590032,55.81277542],
  heading: 26,
  description: 'The remains of Cathcart Castle in Linn Park, Glasgow: only low broken stubs of the tower house walls and of the outer enclosure, a few feet high, after the tower was pulled down in 1980.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -18.6,
    z: -15.5,
    step: 6,
    nx: 8,
    h: [-0.9,-0.4,0.1,0.5,1.1,1.6,2,2.5,-1.1,-0.6,-0.2,0.3,0.8,1.3,1.8,2.3,-1.3,-0.8,-0.4,0.1,0.5,1,1.4,1.9,-1.5,-1.1,-0.6,-0.1,0.3,0.7,1.1,1.6,-1.7,-1.3,-0.9,-0.4,0,0.4,0.8,1.3,-1.9,-1.5,-1.1,-0.7,-0.3,0.1,0.5,0.9,-2.1,-1.7,-1.3,-0.9,-0.5,-0.2,0.3,0.7]
  }
};

const design = {
  front: 0,
  tone: { wall: '77736a', roof: '6a6c58', base: '77736a', trim: '6a6c58', glass: '222222', door: '333333' },
  mat: { wall: 'stone_drywall', roof: 'gravel' },
  masses: [],
  parts: [
    { t: 'wall', path: [[-6.5,-4.5],[6.5,-4.5]], h: [1.8,1.1], thick: 2.2, color: '77736a', ragged: 0.3, step: 1.4 },
    { t: 'wall', path: [[6.5,-3.6],[6.5,4.5]], h: [1.1,2.2], thick: 2.2, color: '77736a', ragged: 0.3, step: 1.4 },
    { t: 'wall', path: [[5.6,4.5],[-6.5,4.5]], h: [2.2,0.8], thick: 2.2, color: '77736a', ragged: 0.3, step: 1.4 },
    { t: 'wall', path: [[-6.5,3.6],[-6.5,-3.6]], h: [0.8,1.8], thick: 2.2, color: '77736a', ragged: 0.3, step: 1.4 },
    { t: 'wall', path: [[-12,-9],[14,-9]], h: [0.8,0.5], thick: 1.2, color: '6a6c58', ragged: 0.3, step: 1.4 },
    { t: 'wall', path: [[14,-8.4],[14,12]], h: [0.5,0.9], thick: 1.2, color: '6a6c58', ragged: 0.3, step: 1.4 },
    { t: 'wall', path: [[13.4,12],[-12,12]], h: [0.6,0.4], thick: 1.2, color: '6a6c58', ragged: 0.3, step: 1.4 },
    { t: 'wall', path: [[-12,11.4],[-12,-8.4]], h: [0.5,0.7], thick: 1.2, color: '6a6c58', ragged: 0.3, step: 1.4 },
    {
      t: 'wall',
      path: [[16.2,-9],[15.78,-7.71],[14.68,-6.91],[13.32,-6.91],[12.22,-7.71],[11.8,-9],[12.22,-10.29],[13.32,-11.09],[14.68,-11.09],[15.78,-10.29],[16.2,-9]],
      h: 1.1,
      thick: 0.8,
      color: '77736a',
      ragged: 0.25,
      step: 1.3
    },
    {
      t: 'wall',
      path: [[16.2,12],[15.78,13.29],[14.68,14.09],[13.32,14.09],[12.22,13.29],[11.8,12],[12.22,10.71],[13.32,9.91],[14.68,9.91],[15.78,10.71],[16.2,12]],
      h: 0.8,
      thick: 0.8,
      color: '77736a',
      ragged: 0.25,
      step: 1.3
    },
    {
      t: 'wall',
      path: [[-9.8,12],[-10.22,13.29],[-11.32,14.09],[-12.68,14.09],[-13.78,13.29],[-14.2,12],[-13.78,10.71],[-12.68,9.91],[-11.32,9.91],[-10.22,10.71],[-9.8,12]],
      h: 0.7,
      thick: 0.8,
      color: '77736a',
      ragged: 0.25,
      step: 1.3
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
