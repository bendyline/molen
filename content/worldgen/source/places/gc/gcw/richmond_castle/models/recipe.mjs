// Richmond Castle: Richmond Castle above the Swale: the tall square Norman great tower of honey-buff stone with flat pilaster strips, corner turrets and battlements, rising over the ruined curtain walls of a large triangular ward with Scolland’s Hall at its far corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'richmond_castle',
  title: 'Richmond Castle',
  anchor: [-1.73752808,54.40219202],
  heading: 10.61965528,
  description: 'Richmond Castle above the Swale: the tall square Norman great tower of honey-buff stone with flat pilaster strips, corner turrets and battlements, rising over the ruined curtain walls of a large triangular ward with Scolland’s Hall at its far corner.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-8.28,6.36],[5.52,6.43],[7.92,5.98],[7.74,-7.24],[-8.19,-7.27]]}],
  parts: [],
  ground: {
    x: -71.8,
    z: -11.8,
    step: 6,
    nx: 25,
    h: [-4.1,-3.4,-2.7,-2.1,-1.6,-1.1,-0.7,-0.4,-0.2,0,0,-0.1,-0.4,-0.9,-1.5,-2.2,-3.2,-4.3,-5.4,-6.6,-7.8,-9.1,-10.5,-11.9,-13.2,-4.3,-3.6,-2.9,-2.2,-1.5,-1,-0.6,-0.3,0,0.2,0.2,0.1,-0.2,-0.6,-1.3,-2,-3,-4.1,-5.2,-6.4,-7.7,-9,-10.4,-11.8,-13.1,-4.5,-3.7,-2.9,-2.2,-1.5,-0.9,-0.4,-0.1,0.2,0.3,0.4,0.2,0,-0.5,-1.1,-1.9,-2.8,-3.9,-5,-6.3,-7.6,-8.9,-10.3,-11.6,-12.9,-4.7,-3.8,-3,-2.2,-1.4,-0.8,-0.3,0,0.4,0.5,0.5,0.4,0.2,-0.3,-0.9,-1.7,-2.6,-3.7,-4.8,-6.1,-7.4,-8.7,-10,-11.4,-12.6,-4.9,-3.9,-2.9,-2.1,-1.4,-0.8,-0.3,0.2,0.5,0.6,0.7,0.5,0.3,-0.2,-0.8,-1.6,-2.4,-3.5,-4.6,-5.9,-7.1,-8.4,-9.7,-11,-12.2,-5,-3.9,-2.9,-2,-1.2,-0.6,-0.1,0.3,0.6,0.8,0.8,0.7,0.4,-0.1,-0.6,-1.4,-2.2,-3.3,-4.3,-5.6,-6.8,-8.1,-9.3,-10.5,-11.6,-5,-3.8,-2.8,-1.9,-1.1,-0.3,0.1,0.5,0.7,0.9,0.9,0.8,0.5,0,-0.5,-1.3,-2,-3,-4,-5.1,-6.3,-7.5,-8.7,-9.9,-11,-5,-3.7,-2.6,-1.6,-0.8,-0.1,0.3,0.7,0.9,1,1,0.9,0.6,0.2,-0.4,-1,-1.7,-2.6,-3.6,-4.7,-5.8,-7,-8.1,-9.2,-10.3,-4.8,-3.5,-2.4,-1.3,-0.5,0.1,0.5,0.9,1,1.1,1,1,0.6,0.3,-0.2,-0.8,-1.5,-2.3,-3.2,-4.2,-5.2,-6.3,-7.4,-8.4,-9.5,-4.6,-3.3,-2.1,-1.1,-0.3,0.3,0.7,1,1.1,1.1,1,0.9,0.6,0.3,-0.2,-0.6,-1.3,-2,-2.8,-3.7,-4.7,-5.6,-6.6,-7.6,-8.6,-4.5,-3.2,-1.9,-1,-0.1,0.4,0.8,0.9,1,1,0.9,0.8,0.6,0.3,-0.1,-0.5,-1.1,-1.7,-2.4,-3.2,-4,-4.9,-5.8,-6.7,-7.7,-4.4,-3.1,-1.9,-1,-0.1,0.3,0.7,0.8,0.9,0.8,0.7,0.5,0.3,0.1,-0.2,-0.6,-1,-1.5,-2.1,-2.7,-3.5,-4.3,-5.2,-6,-6.9,-4.5,-3.2,-1.9,-1,-0.2,0.1,0.4,0.3,0.3,0.3,0.2,0.1,0,-0.2,-0.4,-0.8,-1.1,-1.5,-2,-2.5,-3.2,-3.8,-4.6,-5.3,-6.2,-4.8,-3.6,-2.5,-1.6,-1,-0.6,-0.4,-0.3,-0.2,-0.4,-0.5,-0.7,-0.8,-0.9,-1.1,-1.3,-1.5,-1.8,-2.1,-2.5,-3.1,-3.7,-4.5,-5.2,-6,-5.5,-4.2,-3.1,-2.3,-1.9,-1.6,-1.5,-1.5,-1.6,-1.7,-1.8,-1.8,-1.8,-1.8,-2,-2.2,-2.4,-2.6,-2.8,-3.1,-3.5,-3.9,-4.5,-5.2,-6,-6.5,-5.4,-4.6,-3.8,-3.4,-3.1,-3,-2.9,-3,-3.2,-3.4,-3.5,-3.6,-3.6,-3.5,-3.6,-3.6,-3.6,-3.8,-4.1,-4.4,-4.9,-5.5,-6.1,-6.7,-7.8,-6.8,-6,-5.5,-5.3,-5.1,-5.2,-5.2,-5.4,-5.5,-5.6,-5.6,-5.5,-5.6,-5.6,-5.7,-5.7,-5.8,-5.8,-6,-6.1,-6.4,-6.6,-7.2,-7.8,-9.7,-8.9,-8.4,-7.9,-7.7,-7.6,-7.6,-7.7,-8,-8.3,-8.4,-8.6,-8.7,-8.6,-8.5,-8.4,-8.3,-8.2,-8.2,-8.3,-8.4,-8.6,-8.8,-9.2,-9.6,-11.8,-11.2,-10.8,-10.6,-10.6,-10.7,-11,-11.2,-11.5,-11.7,-11.8,-11.9,-11.9,-11.9,-11.9,-11.8,-11.7,-11.5,-11.4,-11.2,-11.1,-11.1,-11.2,-11.6,-11.9,-14.5,-14.2,-14,-14,-14.1,-14.3,-14.5,-14.9,-15.2,-15.6,-15.8,-15.9,-15.9,-15.9,-15.7,-15.6,-15.3,-15,-14.8,-14.6,-14.4,-14.4,-14.4,-14.5,-14.7]
  }
};

const design = {
  front: 0,
  tone: { wall: '9a8663', roof: '57534a', base: '86745a', trim: 'ab9a78', glass: '1c1a18', door: '2e261c' },
  mat: { wall: 'stone_sandstone', roof: 'gravel' },
  masses: [
    {
      of: 'plan',
      h: 27.5,
      floors: 1,
      face: 'blank',
      base: { h: 2.4, out: 0.35 },
      courses: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 1, gap: 0.8, h: 0.9 }, color: '57534a', coping: 'ab9a78' }
    },
    {
      of: { rect: [-6.9,-6,3.6000000000000005,3.5999999999999996,0] },
      y: 0.05,
      h: 30.5,
      floors: 1,
      face: 'blank',
      base: { h: 2.4, out: 0.3 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.8, gap: 0.55, h: 0.9 }, color: '57534a', coping: 'ab9a78' }
    },
    {
      of: { rect: [6.4,-6,3.6000000000000005,3.5999999999999996,0] },
      y: 0.05,
      h: 30.5,
      floors: 1,
      face: 'blank',
      base: { h: 2.4, out: 0.3 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.8, gap: 0.55, h: 0.9 }, color: '57534a', coping: 'ab9a78' }
    },
    {
      of: { rect: [6.4,4.9,3.6000000000000005,3.5999999999999996,0] },
      y: 0.05,
      h: 30.5,
      floors: 1,
      face: 'blank',
      base: { h: 2.4, out: 0.3 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.8, gap: 0.55, h: 0.9 }, color: '57534a', coping: 'ab9a78' }
    },
    {
      of: { rect: [-6.9,5,3.6000000000000005,3.5999999999999996,0] },
      y: 0.05,
      h: 30.5,
      floors: 1,
      face: 'blank',
      base: { h: 2.4, out: 0.3 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.8, gap: 0.55, h: 0.9 }, color: '57534a', coping: 'ab9a78' }
    },
    {
      of: { ring: [[8,5.6],[16.9,3.9],[16.6,6],[22.4,9.6],[21.5,11.2],[11.7,10.4]] },
      h: 5.2,
      floors: 1,
      face: { style: 'slits', bay: 3 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6, color: '57534a', coping: 'ab9a78' }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [9.5,16.5,23], h: 0.3, out: 0.12, color: 'ab9a78' },
    { t: 'box', at: [-0.3000000000000007,2.4,6.55], size: [0.9,25,0.35], color: 'ab9a78' },
    { t: 'box', at: [-0.1999999999999993,2.4,-7.45], size: [0.9,25,0.35], color: 'ab9a78' },
    { t: 'box', at: [8.05,2.4,-0.6], size: [0.35,25,0.9], color: 'ab9a78' },
    { t: 'box', at: [-8.45,2.4,-0.4], size: [0.35,25,0.9], color: 'ab9a78' },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 6.2,
      y: 0.05,
      w: 3.4,
      h: 5,
      head: 'round',
      frame: 'ab9a78',
      glass: '14120f',
      lights: [1,1]
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 4,
      y: 12,
      w: 1,
      h: 1.8,
      head: 'round',
      frame: 'ab9a78',
      glass: '1c1a18',
      lights: [1,1],
      surround: 'none'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 9.8,
      y: 18.5,
      w: 0.6,
      h: 1.3,
      head: 'round',
      frame: 'ab9a78',
      glass: '1c1a18',
      lights: [1,1],
      surround: 'none'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 3.6,
      y: 19,
      w: 0.6,
      h: 1.3,
      head: 'round',
      frame: 'ab9a78',
      glass: '1c1a18',
      lights: [1,1],
      surround: 'none'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 10,
      y: 24.5,
      w: 0.7,
      h: 1.4,
      head: 'round',
      frame: 'ab9a78',
      glass: '1c1a18',
      lights: [1,1],
      surround: 'none'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 4,
      y: 24.5,
      w: 0.7,
      h: 1.4,
      head: 'round',
      frame: 'ab9a78',
      glass: '1c1a18',
      lights: [1,1],
      surround: 'none'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 4.5,
      y: 12,
      w: 1.2,
      h: 2.2,
      head: 'round',
      frame: 'ab9a78',
      glass: '1c1a18',
      lights: [1,1],
      surround: 'none'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 11,
      y: 12,
      w: 1.2,
      h: 2.2,
      head: 'round',
      frame: 'ab9a78',
      glass: '1c1a18',
      lights: [1,1],
      surround: 'none'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 4.5,
      y: 20,
      w: 0.7,
      h: 1.4,
      head: 'round',
      frame: 'ab9a78',
      glass: '1c1a18',
      lights: [1,1],
      surround: 'none'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 11,
      y: 20,
      w: 0.7,
      h: 1.4,
      head: 'round',
      frame: 'ab9a78',
      glass: '1c1a18',
      lights: [1,1],
      surround: 'none'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 4,
      y: 13,
      w: 0.7,
      h: 1.4,
      head: 'round',
      frame: 'ab9a78',
      glass: '1c1a18',
      lights: [1,1],
      surround: 'none'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 9,
      y: 20,
      w: 0.7,
      h: 1.4,
      head: 'round',
      frame: 'ab9a78',
      glass: '1c1a18',
      lights: [1,1],
      surround: 'none'
    },
    {
      t: 'window',
      mass: 0,
      edge: 4,
      x: 4.5,
      y: 13,
      w: 0.7,
      h: 1.4,
      head: 'round',
      frame: 'ab9a78',
      glass: '1c1a18',
      lights: [1,1],
      surround: 'none'
    },
    {
      t: 'window',
      mass: 0,
      edge: 4,
      x: 9,
      y: 19.5,
      w: 0.7,
      h: 1.4,
      head: 'round',
      frame: 'ab9a78',
      glass: '1c1a18',
      lights: [1,1],
      surround: 'none'
    },
    { t: 'flag', at: [-6.9,5], y: 31.4, h: 4, color: 'c03a30' },
    {
      t: 'wall',
      path: [[-6.14,5.22],[-22.18,17.38],[-35.95,36.23],[-47.44,61.78],[-60.04,81.43],[-66.68,94.89]],
      h: [8,6,9,7,8,9],
      thick: 2.6,
      color: '857a63',
      ragged: 0.2,
      step: 1.4,
      holes: [{"edge":1,"bay":9,"w":0.9,"h":1.6,"sill":3,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-66.68,94.89],[-38.24,94.65],[-5.07,92.51],[28.47,92.34],[62.08,87.07]],
      h: [9,6.5,7.5,8,8],
      thick: 2.6,
      color: '857a63',
      ragged: 0.2,
      step: 1.4,
      holes: [{"edge":0,"bay":8,"w":0.9,"h":1.6,"sill":3.5,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[9.58,2.28],[25.3,15.61],[40.53,37.18],[53.98,60.1],[62.08,87.07]],
      h: [7,9,5,9,8],
      thick: 2.6,
      color: '857a63',
      ragged: 0.2,
      step: 1.4,
      holes: [{"edge":2,"bay":9,"w":1.1,"h":2,"sill":4,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[35.84,87.28],[56.84,90.28],[57.84,76.28],[36.84,73.28],[35.84,87.28]],
      h: [10,11,9.5,8.5,10],
      thick: 2.6,
      color: '857a63',
      ragged: 0.14,
      step: 1.4,
      holes: [
        { edge: 0, bay: 4, w: 1.1, h: 2, sill: 5.4, head: 'round' },
        { edge: 2, bay: 4, w: 1.1, h: 2, sill: 5.4, head: 'round' },
        { edge: 2, bay: 8, w: 1.4, h: 2.4, sill: 0.2, head: 'round' },
        { edge: 1, bay: 5, w: 1.1, h: 2, sill: 5, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[5.92,89.64],[5.92,81.64],[13.92,82.64]],
      h: [6,4,3],
      thick: 2.6,
      color: '857a63',
      ragged: 0.2,
      step: 1.4
    },
    {
      t: 'wall',
      path: [[25.29,15.99],[32.29,15.59],[32.69,21.99],[25.69,22.39],[25.29,15.99]],
      h: [13,15,12,14,13],
      thick: 1.8,
      color: '857a63',
      ragged: 0.22,
      holes: [{"edge":1,"bay":3.5,"w":1.1,"h":2,"sill":7,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[43.17,45.24],[49.67,44.84],[50.17,51.24],[43.67,51.64],[43.17,45.24]],
      h: [9,12,8,11,9],
      thick: 1.6,
      color: '756b57',
      ragged: 0.35
    },
    {
      t: 'wall',
      path: [[59.08,83.07],[65.58,83.57],[65.08,91.07],[58.58,90.57],[59.08,83.07]],
      h: [15,14,16,13,15],
      thick: 1.8,
      color: '857a63',
      ragged: 0.18,
      holes: [{"edge":0,"bay":3,"w":1.1,"h":2,"sill":9,"head":"round"}]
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
