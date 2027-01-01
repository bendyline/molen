// Cabot's Pueblo Museum: Hand-built Hopi-style pueblo of stacked, stepped adobe rooms with dark roof beams sticking out, small square windows and rough stone walls in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cabot_s_pueblo_museum',
  title: 'Cabot\'s Pueblo Museum',
  anchor: [-116.4815213,33.9580225],
  heading: -1.570796,
  description: 'Hand-built Hopi-style pueblo of stacked, stepped adobe rooms with dark roof beams sticking out, small square windows and rough stone walls in front.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -17.6,
    z: -13.1,
    step: 6,
    nx: 7,
    h: [1.9,1.5,1.2,0.8,0.6,0.3,0.1,1.3,1,0.7,0.4,0.2,0,-0.2,0.6,0.4,0.2,0,-0.1,-0.3,-0.5,0.2,0.1,-0.1,-0.2,-0.4,-0.6,-0.8,-0.1,-0.3,-0.4,-0.5,-0.7,-0.9,-1.1,-0.4,-0.6,-0.7,-0.8,-1,-1.2,-1.4]
  }
};

const design = {
  tone: { wall: 'c2b497', wall2: 'b0915f', trim: '5a3f28', roof: '9c8e76', base: '9a8668', glass: '2c2a28', door: '4a3020' },
  mat: { wall: 'earth_adobe', wall2: 'stone_drywall', roof: 'gravel', trim: 'wood_log', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-9,2.5,8,9,0] },
      h: 4.2,
      y: 0,
      floors: 1,
      slot: 'wall',
      face: { style: 'cottage', bay: 2.6, w: 0.8, h: 0.34, lights: [2,2], surround: 'flat', trim: '4a3322' },
      roof: { type: 'flat', parapet: 0.45, coping: 'b7a98c' }
    },
    {
      of: { rect: [-1,4.5,8,9,0] },
      h: 5.4,
      y: 0.02,
      floors: 2,
      slot: 'wall',
      face: { style: 'cottage', bay: 2.6, w: 0.8, h: 0.34, lights: [2,2], surround: 'flat', trim: '4a3322' },
      roof: { type: 'flat', parapet: 0.45, coping: 'b7a98c' }
    },
    {
      of: { rect: [8,3.5,10,9,0] },
      h: 3.8,
      y: 0.02,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 2.6, w: 0.8, h: 0.34, lights: [2,2], surround: 'flat', trim: '4a3322' },
      roof: { type: 'flat', parapet: 0.45, coping: 'b7a98c' }
    },
    {
      of: { rect: [-7,-2,8,10,0] },
      h: 9.4,
      y: 0.02,
      floors: 3,
      slot: 'wall',
      face: { style: 'cottage', bay: 2.6, w: 0.8, h: 0.34, lights: [2,2], surround: 'flat', trim: '4a3322' },
      roof: { type: 'flat', parapet: 0.45, coping: 'b7a98c' }
    },
    {
      of: { rect: [0,-1,6,10,0] },
      h: 12.2,
      y: 0.02,
      floors: 4,
      slot: 'wall',
      face: { style: 'cottage', bay: 2.6, w: 0.8, h: 0.34, lights: [2,2], surround: 'flat', trim: '4a3322' },
      roof: { type: 'flat', parapet: 0.45, coping: 'b7a98c' }
    },
    {
      of: { rect: [7,-3,8,10,0] },
      h: 10.6,
      y: 0.02,
      floors: 4,
      slot: 'wall',
      face: { style: 'cottage', bay: 2.6, w: 0.8, h: 0.34, lights: [2,2], surround: 'flat', trim: '4a3322' },
      roof: { type: 'flat', parapet: 0.45, coping: 'b7a98c' }
    },
    {
      of: { rect: [-5,-6,6,6,0] },
      h: 13.6,
      y: 0.02,
      floors: 5,
      slot: 'wall',
      face: { style: 'cottage', bay: 2.6, w: 0.8, h: 0.34, lights: [2,2], surround: 'flat', trim: '4a3322' },
      roof: { type: 'flat', parapet: 0.45, coping: 'b7a98c' }
    },
    {
      of: { rect: [-11,-3.5,4,7,0] },
      h: 6.4,
      y: 0.02,
      floors: 2,
      slot: 'wall',
      face: { style: 'cottage', bay: 2.6, w: 0.8, h: 0.34, lights: [2,2], surround: 'flat', trim: '4a3322' },
      roof: { type: 'flat', parapet: 0.45, coping: 'b7a98c' }
    },
    {
      of: { rect: [11,-3.5,4,7,0] },
      h: 6.8,
      y: 0.02,
      floors: 2,
      slot: 'wall',
      face: { style: 'cottage', bay: 2.6, w: 0.8, h: 0.34, lights: [2,2], surround: 'flat', trim: '4a3322' },
      roof: { type: 'flat', parapet: 0.45, coping: 'b7a98c' }
    }
  ],
  parts: [
    {
      t: 'rods',
      color: '4f3824',
      lines: [
        [[-12.4,3.75,6.8],[-12.4,3.75,7.75],0.14],
        [[-11.1,3.75,6.8],[-11.1,3.75,7.75],0.14],
        [[-9.8,3.75,6.8],[-9.8,3.75,7.75],0.14],
        [[-8.5,3.75,6.8],[-8.5,3.75,7.75],0.14],
        [[-7.2,3.75,6.8],[-7.2,3.75,7.75],0.14],
        [[-5.9,3.75,6.8],[-5.9,3.75,7.75],0.14],
        [[-4.4,4.95,8.8],[-4.4,4.95,9.75],0.14],
        [[-3.1000000000000005,4.95,8.8],[-3.1000000000000005,4.95,9.75],0.14],
        [[-1.8000000000000003,4.95,8.8],[-1.8000000000000003,4.95,9.75],0.14],
        [[-0.5,4.95,8.8],[-0.5,4.95,9.75],0.14],
        [[0.7999999999999998,4.95,8.8],[0.7999999999999998,4.95,9.75],0.14],
        [[2.0999999999999996,4.95,8.8],[2.0999999999999996,4.95,9.75],0.14],
        [[3.6,3.3499999999999996,7.8],[3.6,3.3499999999999996,8.75],0.14],
        [[4.9,3.3499999999999996,7.8],[4.9,3.3499999999999996,8.75],0.14],
        [[6.2,3.3499999999999996,7.8],[6.2,3.3499999999999996,8.75],0.14],
        [[7.5,3.3499999999999996,7.8],[7.5,3.3499999999999996,8.75],0.14],
        [[8.8,3.3499999999999996,7.8],[8.8,3.3499999999999996,8.75],0.14],
        [[10.1,3.3499999999999996,7.8],[10.1,3.3499999999999996,8.75],0.14],
        [[11.4,3.3499999999999996,7.8],[11.4,3.3499999999999996,8.75],0.14],
        [[-10.4,8.950000000000001,2.8],[-10.4,8.950000000000001,3.75],0.14],
        [[-9.1,8.950000000000001,2.8],[-9.1,8.950000000000001,3.75],0.14],
        [[-7.800000000000001,8.950000000000001,2.8],[-7.800000000000001,8.950000000000001,3.75],0.14],
        [[-6.5,8.950000000000001,2.8],[-6.5,8.950000000000001,3.75],0.14],
        [[-5.2,8.950000000000001,2.8],[-5.2,8.950000000000001,3.75],0.14],
        [[-3.9000000000000004,8.950000000000001,2.8],[-3.9000000000000004,8.950000000000001,3.75],0.14],
        [[-2.4,11.75,3.8],[-2.4,11.75,4.75],0.14],
        [[-1.0999999999999999,11.75,3.8],[-1.0999999999999999,11.75,4.75],0.14],
        [[0.20000000000000018,11.75,3.8],[0.20000000000000018,11.75,4.75],0.14],
        [[1.5000000000000004,11.75,3.8],[1.5000000000000004,11.75,4.75],0.14],
        [[3.6,10.15,1.8],[3.6,10.15,2.75],0.14],
        [[4.9,10.15,1.8],[4.9,10.15,2.75],0.14],
        [[6.2,10.15,1.8],[6.2,10.15,2.75],0.14],
        [[7.5,10.15,1.8],[7.5,10.15,2.75],0.14],
        [[8.8,10.15,1.8],[8.8,10.15,2.75],0.14],
        [[10.1,10.15,1.8],[10.1,10.15,2.75],0.14],
        [[-7.4,13.15,-3.2],[-7.4,13.15,-2.25],0.14],
        [[-6.1000000000000005,13.15,-3.2],[-6.1000000000000005,13.15,-2.25],0.14],
        [[-4.800000000000001,13.15,-3.2],[-4.800000000000001,13.15,-2.25],0.14],
        [[-3.5,13.15,-3.2],[-3.5,13.15,-2.25],0.14],
        [[-12.6,0,9.6],[-12.6,3,9.6],0.14],
        [[-9,0,9.6],[-9,3,9.6],0.14],
        [[-5.4,0,9.6],[-5.4,3,9.6],0.14],
        [[-13,3,9.6],[-5,3,9.6],0.14],
        [[-12.6,3.1,6.8],[-12.6,3.1,10],0.1],
        [[-10.2,3.1,6.8],[-10.2,3.1,10],0.1],
        [[-7.8,3.1,6.8],[-7.8,3.1,10],0.1],
        [[-5.4,3.1,6.8],[-5.4,3.1,10],0.1],
        [[1,12.2,-3],[1,16,-3],0.09],
        [[0.2,15,-3],[1.8,15,-3],0.07]
      ]
    },
    { t: 'wall', path: [[3,10.5],[6,11],[9,10.2],[13.5,10.6]], thick: 0.7, h: [2.6,1.4,2.2,1], ragged: 0.3 },
    { t: 'wall', path: [[-13.6,11],[-9,11.6],[-6,10.8]], thick: 0.6, h: [1,1.6,0.9], ragged: 0.3 },
    { t: 'door', mass: 1, edge: 0, w: 1.2, h: 2.2 },
    { t: 'door', mass: 2, edge: 0, w: 1.1, h: 2.1 }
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
