// Great Witcombe Roman Villa: Great Witcombe Roman villa below the Cotswold edge: low grey-buff stone foundations of corridors and rooms with gravel floors, and two small modern cream-stone buildings with red-brown tiled gable roofs over the baths.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'great_witcombe_roman_villa',
  title: 'Great Witcombe Roman Villa',
  anchor: [-2.1474,51.8267],
  heading: 0,
  description: 'Great Witcombe Roman villa below the Cotswold edge: low grey-buff stone foundations of corridors and rooms with gravel floors, and two small modern cream-stone buildings with red-brown tiled gable roofs over the baths.',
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
    h: [3.7,2.7,1.7,0.7,-0.3,-1.3,-2.3,-3.3,-4.1,-4.9,-5.5,3.2,2.3,1.3,0.3,-0.7,-1.7,-2.7,-3.7,-4.5,-5.3,-5.9,2.7,1.8,0.9,-0.1,-1,-2,-3,-4,-4.9,-5.7,-6.3,2.6,1.8,0.9,0,-1.2,-2.3,-3.3,-4.3,-5.2,-6,-6.7,4.4,3.6,2.7,1.8,-0.2,-2.5,-3.6,-4.5,-5.4,-6.3,-6.9,5.7,4.9,4.1,3.2,0.5,-2.6,-3.8,-4.8,-5.6,-6.5,-7.2,5.7,4.9,4.1,3.2,0.4,-2.9,-4,-4.8,-5.7,-6.5,-7.2,5.8,5,4.1,3.3,0.3,-3,-4.2,-4.9,-5.8,-6.6,-7.3,6,5.1,4.3,3.4,0.4,-3.2,-4.3,-5,-5.8,-6.6,-7.3,6.2,5.4,4.5,3.6,0.8,-2.5,-3.6,-4.3,-5.4,-6.6,-7.3,6.7,5.8,4.9,4,2.2,0.3,-0.8,-1.7,-4,-6.5,-7.3,7.1,6.2,5.3,4.3,3.3,2.3,1.3,0.3,-3,-6.4,-7.2,7.7,6.8,5.8,4.8,3.8,2.7,1.7,0.7,-2.8,-6.5,-7.3,8.2,7.3,6.3,5.3,4.2,3.1,2.1,1,-2.1,-5.5,-6.8]
  }
};

const design = {
  bury: 0.4,
  tone: { wall: '9a927e', trim: 'a49c88', roof: '9a5c44', base: '8a8270', glass: '262a2c', door: '2e2c2a' },
  mat: { wall: 'stone_drywall', trim: 'stone_drywall', roof: 'tile_flat', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 3.1,
      floors: 1,
      color: 'c6b28a',
      base: { h: 0.35, out: 0.08 },
      face: { style: 'cottage', bay: 3.4, w: 0.75, h: 0.42, sillAt: 0.42, surround: 'none', lights: [1,2], frame: '2c2a28' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, over: 0.25, color: '9a5c44', gableColor: 'c6b28a', verge: 'board', cap: '7a4636' }
    },
    {
      of: 'plan:1',
      h: 3.1,
      floors: 1,
      color: 'c6b28a',
      base: { h: 0.35, out: 0.08 },
      face: { style: 'cottage', bay: 3.4, w: 0.75, h: 0.42, sillAt: 0.42, surround: 'none', lights: [1,2], frame: '2c2a28' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, over: 0.25, color: '9a5c44', gableColor: 'c6b28a', verge: 'board', cap: '7a4636' }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[8.62,-30.68],[-0.59,-12.92]],
      thick: 0.8,
      h: [0.75,0.65],
      ragged: 0.22,
      step: 0.9,
      color: 'a09883'
    },
    {
      t: 'wall',
      path: [[-3.35,-7.6],[-11.81,8.74]],
      thick: 0.8600000000000001,
      h: [0.87,0.8500000000000001],
      ragged: 0.22,
      step: 0.9,
      color: '938c7a'
    },
    {
      t: 'wall',
      path: [[8.03,-20.85],[-6.7,7.56]],
      thick: 0.92,
      h: [0.99,0.65],
      ragged: 0.22,
      step: 0.9,
      color: 'aaa28c'
    },
    {
      t: 'wall',
      path: [[-5.73,-16.04],[-0.76,-13.46]],
      thick: 0.8,
      h: [0.75,0.8500000000000001],
      ragged: 0.22,
      step: 0.9,
      color: 'a09883'
    },
    {
      t: 'wall',
      path: [[-5.54,-16.4],[-8.86,-10]],
      thick: 0.8600000000000001,
      h: [0.87,0.65],
      ragged: 0.22,
      step: 0.9,
      color: '938c7a'
    },
    {
      t: 'wall',
      path: [[-3.7,-7.78],[-8.67,-10.36]],
      thick: 0.92,
      h: [0.99,0.8500000000000001],
      ragged: 0.22,
      step: 0.9,
      color: 'aaa28c'
    },
    {
      t: 'wall',
      path: [[8.8,-31.04],[28.33,-20.91]],
      thick: 0.8,
      h: [0.75,0.65],
      ragged: 0.22,
      step: 0.9,
      color: 'a09883'
    },
    {
      t: 'wall',
      path: [[28.43,-21.09],[24.01,-12.57]],
      thick: 0.8600000000000001,
      h: [0.87,0.8500000000000001],
      ragged: 0.22,
      step: 0.9,
      color: '938c7a'
    },
    {
      t: 'wall',
      path: [[24.27,-12.43],[8.03,-20.85]],
      thick: 0.92,
      h: [0.99,0.65],
      ragged: 0.22,
      step: 0.9,
      color: 'aaa28c'
    },
    {
      t: 'wall',
      path: [[17.5,-26.08],[13.54,-18.44]],
      thick: 0.8,
      h: [0.75,0.8500000000000001],
      ragged: 0.22,
      step: 0.9,
      color: 'a09883'
    },
    {
      t: 'wall',
      path: [[22.82,-23.32],[18.87,-15.68]],
      thick: 0.8600000000000001,
      h: [0.87,0.65],
      ragged: 0.22,
      step: 0.9,
      color: '938c7a'
    },
    { t: 'wall', path: [[2.15,14.4],[-1.17,20.79]], thick: 0.92, h: [1.7,1.3], ragged: 0.22, step: 0.9, color: 'aaa28c' },
    { t: 'wall', path: [[2.15,14.4],[9.43,18.17]], thick: 0.8, h: [1.7,1.3], ragged: 0.22, step: 0.9, color: 'a09883' },
    {
      t: 'wall',
      path: [[9.61,17.82],[6.11,24.56]],
      thick: 0.8600000000000001,
      h: [1.7,1.3],
      ragged: 0.22,
      step: 0.9,
      color: '938c7a'
    },
    {
      t: 'wall',
      path: [[6.47,24.75],[-1.17,20.79]],
      thick: 0.92,
      h: [1.7,1.3],
      ragged: 0.22,
      step: 0.9,
      color: 'aaa28c'
    },
    {
      t: 'wall',
      path: [[-5.81,8.02],[2.71,12.44]],
      thick: 0.8,
      h: [0.75,0.8500000000000001],
      ragged: 0.22,
      step: 0.9,
      color: 'a09883'
    },
    {
      t: 'wall',
      path: [[-20.37,25.25],[-13.01,11.05]],
      thick: 0.8600000000000001,
      h: [0.87,0.65],
      ragged: 0.22,
      step: 0.9,
      color: '938c7a'
    },
    {
      t: 'wall',
      path: [[-20.37,25.25],[-8.83,31.23]],
      thick: 0.92,
      h: [0.99,0.8500000000000001],
      ragged: 0.22,
      step: 0.9,
      color: 'aaa28c'
    },
    {
      t: 'wall',
      path: [[-8.83,31.23],[-4.69,23.24]],
      thick: 0.8,
      h: [0.75,0.65],
      ragged: 0.22,
      step: 0.9,
      color: 'a09883'
    },
    {
      t: 'wall',
      path: [[13.49,-28.61],[11.93,-18.83]],
      thick: 0.62,
      h: [0.55,0.4675],
      ragged: 0.25,
      step: 0.8,
      color: '9c9480'
    },
    {
      t: 'wall',
      path: [[23.25,-23.54],[20.05,-14.62]],
      thick: 0.62,
      h: [0.55,0.4675],
      ragged: 0.25,
      step: 0.8,
      color: '9c9480'
    },
    {
      t: 'wall',
      path: [[-14.6,28.24],[-7.25,14.03]],
      thick: 0.62,
      h: [0.55,0.4675],
      ragged: 0.25,
      step: 0.8,
      color: '9c9480'
    },
    {
      t: 'wall',
      path: [[-7.8,-7.61],[-2.78,-6.31]],
      thick: 0.62,
      h: [0.55,0.4675],
      ragged: 0.25,
      step: 0.8,
      color: '9c9480'
    },
    {
      t: 'wall',
      path: [[-9.86,0.81],[-4.8,0.83]],
      thick: 0.62,
      h: [0.55,0.4675],
      ragged: 0.25,
      step: 0.8,
      color: '9c9480'
    },
    { t: 'wall', path: [[13,-24.6],[25.2,-18.3]], thick: 7.2, h: [0.14,0.14], color: 'b7a78a' },
    { t: 'wall', path: [[-3.6,-13.5],[-9.4,-1.5]], thick: 4.2, h: [0.14,0.14], color: 'ad9f86' },
    { t: 'wall', path: [[-15.4,19.5],[-7,23.9]], thick: 9, h: [0.14,0.14], color: 'b4a488' },
    { t: 'wall', path: [[6,-27],[-6,-3]], thick: 2.2, h: [0.14,0.14], color: 'a8977a' },
    { t: 'wall', path: [[18.3,-23.2],[18.85,-22.919999999999998]], thick: 0.6, h: [0.75,0.75], color: '8f8672' },
    { t: 'wall', path: [[20.1,-22.3],[20.650000000000002,-22.02]], thick: 0.6, h: [0.75,0.75], color: '8f8672' },
    { t: 'wall', path: [[17.5,-21.6],[18.05,-21.32]], thick: 0.6, h: [0.75,0.75], color: '8f8672' },
    { t: 'wall', path: [[19.3,-20.7],[19.85,-20.419999999999998]], thick: 0.6, h: [0.75,0.75], color: '8f8672' },
    { t: 'wall', path: [[21.1,-19.8],[21.650000000000002,-19.52]], thick: 0.6, h: [0.75,0.75], color: '8f8672' },
    { t: 'wall', path: [[-6.6,-7.4],[-6.05,-7.12]], thick: 0.6, h: [0.75,0.75], color: '8f8672' },
    { t: 'wall', path: [[-7.9,-4.8],[-7.3500000000000005,-4.52]], thick: 0.6, h: [0.75,0.75], color: '8f8672' },
    { t: 'wall', path: [[-19.5,33.5],[-14.8,36]], thick: 0.7, h: [0.7,0.595], ragged: 0.25, step: 0.8, color: '9c9480' },
    { t: 'wall', path: [[-14.8,36],[-12.6,31.8]], thick: 0.7, h: [0.7,0.595], ragged: 0.25, step: 0.8, color: '9c9480' },
    {
      t: 'wall',
      path: [[-12.6,31.8],[-17.3,29.4]],
      thick: 0.7,
      h: [0.7,0.595],
      ragged: 0.25,
      step: 0.8,
      color: '9c9480'
    },
    {
      t: 'wall',
      path: [[-17.3,29.4],[-19.5,33.5]],
      thick: 0.7,
      h: [0.7,0.595],
      ragged: 0.25,
      step: 0.8,
      color: '9c9480'
    },
    { t: 'wall', path: [[-17.9,31.8],[-14.2,33.7]], thick: 3, h: [0.14,0.14], color: '8c806c' },
    { t: 'door', mass: 0, edge: 4, w: 1.1, h: 2.1, color: '3a302a' },
    { t: 'window', mass: 1, edge: 0, y: 3.2, w: 0.8, h: 1.3, head: 'flat', lights: [1,2], color: '2c2a28' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
