// Great Witcombe Roman Villa: The low walls of a Roman villa on a slope below the Cotswold edge: a long corridor between two wings, with two small modern stone sheds that shelter the mosaics of the bath house.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'great_witcombe_roman_villa',
  title: 'Great Witcombe Roman Villa',
  anchor: [-2.1474,51.8267],
  heading: 0,
  description: 'The low walls of a Roman villa on a slope below the Cotswold edge: a long corridor between two wings, with two small modern stone sheds that shelter the mosaics of the bath house.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[1.8,13.39],[-3.18,10.99],[-4.29,12.65],[-8.72,10.25],[-11.12,15.05],[-1.52,20.03],[-0.97,18.55]] },
    { ring: [[-12.96,23.17],[-7.24,25.2],[-5.58,20.4],[-11.12,18.37]] }
  ],
  parts: [],
  ground: {
    x: -24.8,
    z: -35.4,
    step: 6,
    nx: 11,
    h: [3.7,2.7,1.7,0.7,-0.3,-1.3,-2.3,-3.3,-4.1,-4.9,-5.5,3.2,2.3,1.3,0.3,-0.7,-1.7,-2.7,-3.7,-4.5,-5.3,-5.9,2.7,1.8,0.9,-0.1,-1,-2,-3,-4,-4.9,-5.7,-6.3,2.6,1.8,0.9,0,-1.2,-2.3,-3.3,-4.3,-5.2,-6,-6.7,4.4,3.6,2.7,1.8,-0.2,-2.5,-3.6,-4.5,-5.4,-6.3,-6.9,5.7,4.9,4.1,3.2,0.5,-2.6,-3.8,-4.8,-5.6,-6.5,-7.2,5.7,4.9,4.1,3.2,0.4,-2.9,-4,-4.8,-5.7,-6.5,-7.2,5.8,5,4.1,3.3,0.3,-3,-4.2,-4.9,-5.8,-6.6,-7.3,6,5.1,4.3,3.4,0.4,-3.2,-4.3,-5,-5.8,-6.6,-7.3,6.2,5.4,4.5,3.6,0.8,-2.5,-3.6,-4.3,-5.4,-6.6,-7.3,6.7,5.8,4.9,4,2.2,0.3,-0.8,-1.7,-4,-6.5,-7.3,7.1,6.2,5.3,4.3,3.3,2.3,1.3,0.3,-3,-6.4,-7.2,7.7,6.8,5.8,4.8,3.8,2.7,1.7,0.7,-2.8,-6.5,-7.3]
  }
};

const design = {
  bury: 1.2,
  tone: { wall: '8b8a82', trim: '94938a', roof: '8f8577', base: '85847b', glass: '2f3336', door: '5b4a3a' },
  mat: { wall: 'stone_drywall', trim: 'stone_drywall', roof: 'tile_flat', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 2.7,
      floors: 1,
      color: 'b5a88c',
      face: { bay: 4.6, w: 0.8, h: 0.6, sillAt: 0.5, surround: 'none' },
      roof: { type: 'hip', pitch: 33, over: 0.35 }
    },
    {
      of: 'plan:1',
      h: 2.6,
      floors: 1,
      color: 'b5a88c',
      face: { bay: 4.6, w: 0.8, h: 0.6, sillAt: 0.5, surround: 'none' },
      roof: { type: 'gable', pitch: 33, over: 0.35 }
    },
    {
      of: { rect: [4.13,19.48,7.4,6.4,27.4] },
      h: 0.16,
      floors: 1,
      slot: 'wall',
      color: '9c978c',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'wall', color: 'a09b90' }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[8.62,-30.68],[-0.59,-12.92]],
      thick: 0.8,
      h: [1.875,1.625],
      ragged: 0.5,
      step: 2.4,
      color: '8f8d84'
    },
    {
      t: 'wall',
      path: [[-3.35,-7.6],[-11.81,8.74]],
      thick: 0.8600000000000001,
      h: [1.5,1.875],
      ragged: 0.5,
      step: 2.4,
      color: '85857d'
    },
    { t: 'wall', path: [[8.03,-20.85],[-6.7,7.56]], thick: 0.92, h: [0.75,0.5], ragged: 0.5, step: 2.4, color: '8f8d84' },
    {
      t: 'wall',
      path: [[-5.73,-16.04],[-0.76,-13.46]],
      thick: 0.8,
      h: [2.125,1.375],
      ragged: 0.5,
      step: 2.4,
      color: '85857d'
    },
    {
      t: 'wall',
      path: [[-5.54,-16.4],[-8.86,-10]],
      thick: 0.8600000000000001,
      h: [2.375,2.5],
      ragged: 0.5,
      step: 2.4,
      color: '8f8d84'
    },
    {
      t: 'wall',
      path: [[-3.7,-7.78],[-8.67,-10.36]],
      thick: 0.92,
      h: [1.25,2.25],
      ragged: 0.5,
      step: 2.4,
      color: '85857d'
    },
    {
      t: 'wall',
      path: [[8.8,-31.04],[28.33,-20.91]],
      thick: 0.8,
      h: [1.5,0.625],
      ragged: 0.5,
      step: 2.4,
      color: '8f8d84'
    },
    {
      t: 'wall',
      path: [[28.43,-21.09],[24.01,-12.57]],
      thick: 0.8600000000000001,
      h: [0.625,0.5],
      ragged: 0.5,
      step: 2.4,
      color: '85857d'
    },
    {
      t: 'wall',
      path: [[24.27,-12.43],[8.03,-20.85]],
      thick: 0.92,
      h: [0.5,0.875],
      ragged: 0.5,
      step: 2.4,
      color: '8f8d84'
    },
    {
      t: 'wall',
      path: [[17.5,-26.08],[13.54,-18.44]],
      thick: 0.8,
      h: [1,0.625],
      ragged: 0.5,
      step: 2.4,
      color: '85857d'
    },
    {
      t: 'wall',
      path: [[22.82,-23.32],[18.87,-15.68]],
      thick: 0.8600000000000001,
      h: [0.625,1.125],
      ragged: 0.5,
      step: 2.4,
      color: '8f8d84'
    },
    { t: 'wall', path: [[2.15,14.4],[-1.17,20.79]], thick: 0.92, h: [3,2.375], ragged: 0.5, step: 2.4, color: '85857d' },
    { t: 'wall', path: [[2.15,14.4],[9.43,18.17]], thick: 0.8, h: [3.375,1], ragged: 0.5, step: 2.4, color: '8f8d84' },
    {
      t: 'wall',
      path: [[9.61,17.82],[6.11,24.56]],
      thick: 0.8600000000000001,
      h: [0.75,0.875],
      ragged: 0.5,
      step: 2.4,
      color: '85857d'
    },
    {
      t: 'wall',
      path: [[6.47,24.75],[-1.17,20.79]],
      thick: 0.92,
      h: [0.625,1.25],
      ragged: 0.5,
      step: 2.4,
      color: '8f8d84'
    },
    { t: 'wall', path: [[-5.81,8.02],[2.71,12.44]], thick: 0.8, h: [1.625,1.5], ragged: 0.5, step: 2.4, color: '85857d' },
    {
      t: 'wall',
      path: [[-20.37,25.25],[-13.01,11.05]],
      thick: 0.8600000000000001,
      h: [0.875,0.75],
      ragged: 0.5,
      step: 2.4,
      color: '8f8d84'
    },
    {
      t: 'wall',
      path: [[-20.37,25.25],[-8.83,31.23]],
      thick: 0.92,
      h: [0.625,0.625],
      ragged: 0.5,
      step: 2.4,
      color: '85857d'
    },
    { t: 'wall', path: [[-8.83,31.23],[-4.69,23.24]], thick: 0.8, h: [0.625,1], ragged: 0.5, step: 2.4, color: '8f8d84' },
    { t: 'box', at: [4.13,0.1,19.48], size: [1.5,0.42,1.3], color: '8b8a80', deg: 27.4 },
    { t: 'steps', mass: 2, edge: 1, n: 3, w: 2.4, h: 0.5, out: 0.3 },
    { t: 'door', mass: 0, edge: 4, w: 1.1, h: 2.1, color: '5b4a3a' },
    { t: 'door', mass: 1, edge: 0, w: 1.1, h: 2.1, color: '5b4a3a' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
