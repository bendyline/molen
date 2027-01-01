// Turton Tower: Turton Tower: a dark gritstone pele tower with battlements on the left, tall black and white timber framed gables in the middle and a stone wing with a shaped gable reaching forward on the right.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'turton_tower',
  title: 'Turton Tower',
  anchor: [-2.4089703,53.6327952],
  heading: -77.471,
  description: 'Turton Tower: a dark gritstone pele tower with battlements on the left, tall black and white timber framed gables in the middle and a stone wing with a shaped gable reaching forward on the right.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: '77695a', wall2: 'e4e0d4', trim: '9a8e7a', roof: '45464a', base: '655a4e', glass: '34424c', door: '3c2c20' },
  mat: { wall: 'stone_sandstone', wall2: 'plaster_lime', roof: 'slate' },
  masses: [
    {
      of: { ring: [[-15.8,-6.1],[-6,-7],[-6,7.7],[-10.3,8.1],[-10.3,2.2],[-14.3,2.5]] },
      h: 13.6,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 4.2,
        w: 1.9,
        h: 1.5,
        sillAt: 0.3,
        head: 'flat',
        lights: [4,3],
        surround: 'hood',
        frame: 'b9b09c',
        trim: '9a8e7a'
      },
      base: { h: 0.5, out: 0.15 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.9, gap: 0.8, h: 0.8 } }
    },
    {
      of: { rect: [-11.2,-10.6,5.6,9,-8] },
      h: 8,
      floors: 2,
      y: 0.01,
      face: {
        style: 'tudor',
        bay: 3,
        w: 1.9,
        h: 1.5,
        sillAt: 0.3,
        head: 'flat',
        lights: [4,3],
        surround: 'hood',
        frame: 'b9b09c',
        trim: '9a8e7a'
      },
      cornice: 'none',
      roof: { type: 'gable', pitch: 38 }
    },
    {
      of: { rect: [-1.2,-1,10,14.2,0] },
      h: 10.4,
      floors: 3,
      y: 0.02,
      slot: 'wall2',
      color: 'e4e0d4',
      timber: { gap: 0.75, w: 0.18, color: '2a2624', braces: 'ends' },
      face: {
        style: 'tudor',
        bay: 2.7,
        w: 1.7,
        h: 1.3,
        sillAt: 0.35,
        head: 'flat',
        lights: [4,3],
        frame: '2a2624',
        trim: '2a2624',
        surround: 'none'
      },
      cornice: 'none',
      base: { h: 0.6, out: 0.08, color: '655a4e' },
      roof: { type: 'gable', pitch: 48, over: 0.35, dir: 90, gableColor: 'e4e0d4', verge: 'board' }
    },
    {
      of: { rect: [-4.4,6.8,5.6,3,0] },
      h: 3.1,
      floors: 1,
      y: 0.03,
      color: '7c5e4c',
      face: {
        style: 'tudor',
        bay: 2.4,
        w: 1.3,
        h: 1.5,
        sillAt: 0.3,
        head: 'flat',
        lights: [4,3],
        surround: 'hood',
        frame: 'b9b09c',
        trim: '9a8e7a'
      },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { ring: [[4,-1.6],[13.4,-1.9],[14,6.5],[16.1,6.4],[16.3,15.5],[4.3,16.1]] },
      h: 9,
      floors: 2,
      y: 0.04,
      face: {
        style: 'tudor',
        bay: 4,
        w: 2.6,
        h: 1.5,
        sillAt: 0.3,
        head: 'flat',
        lights: [4,3],
        surround: 'hood',
        frame: 'b9b09c',
        trim: '9a8e7a'
      },
      base: { h: 0.6, out: 0.12 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'gable', pitch: 40, over: 0.2, dir: 90, gableColor: '77695a', verge: 'coped' }
    }
  ],
  parts: [
    { t: 'box', at: [-4.4,3.1,6.95], size: [5.9,2.8,3.3], color: 'e4e0d4', slot: 'wall2' },
    {
      t: 'rods',
      lines: [
        [[-7.35,3.15,8.64],[-1.45,3.15,8.64],0.1],
        [[-7.35,4.4,8.64],[-1.45,4.4,8.64],0.1],
        [[-7.35,5.85,8.64],[-1.45,5.85,8.64],0.1],
        [[-7.3,3.1,8.64],[-7.3,5.9,8.64],0.08],
        [[-6.57,3.1,8.64],[-6.57,5.9,8.64],0.08],
        [[-5.84,3.1,8.64],[-5.84,5.9,8.64],0.08],
        [[-5.109999999999999,3.1,8.64],[-5.109999999999999,5.9,8.64],0.08],
        [[-4.38,3.1,8.64],[-4.38,5.9,8.64],0.08],
        [[-3.65,3.1,8.64],[-3.65,5.9,8.64],0.08],
        [[-2.92,3.1,8.64],[-2.92,5.9,8.64],0.08],
        [[-2.1900000000000004,3.1,8.64],[-2.1900000000000004,5.9,8.64],0.08],
        [[-1.46,3.1,8.64],[-1.46,5.9,8.64],0.08]
      ],
      color: '2a2624',
      slot: 'paint',
      near: 1
    },
    { t: 'window', at: [-6,8.75], deg: 0, y: 4.45, w: 1.7, h: 1.25, lights: [4,2], color: '2a2624' },
    { t: 'window', at: [-2.8,8.75], deg: 0, y: 4.45, w: 1.7, h: 1.25, lights: [4,2], color: '2a2624' },
    {
      t: 'sheet',
      faces: [[[-7.45,5.9,8.7],[-4.3500000000000005,5.9,8.7],[-5.9,7.7,8.7]]],
      color: 'e4e0d4',
      slot: 'wall2'
    },
    {
      t: 'sheet',
      faces: [
        [[-7.65,5.85,8.9],[-5.9,7.9,8.9],[-5.9,7.9,6],[-7.65,5.85,6]],
        [[-5.9,7.9,8.9],[-4.15,5.85,8.9],[-4.15,5.85,6],[-5.9,7.9,6]]
      ],
      color: '45464a',
      slot: 'roof'
    },
    {
      t: 'rods',
      lines: [
        [[-7.65,5.85,8.92],[-5.9,7.9,8.92],0.14],
        [[-5.9,7.9,8.92],[-4.15,5.85,8.92],0.14],
        [[-5.9,5.9,8.74],[-5.9,7.7,8.74],0.09]
      ],
      color: '2a2624',
      slot: 'paint'
    },
    {
      t: 'sheet',
      faces: [[[-4.45,5.9,8.7],[-1.3499999999999999,5.9,8.7],[-2.9,7.7,8.7]]],
      color: 'e4e0d4',
      slot: 'wall2'
    },
    {
      t: 'sheet',
      faces: [
        [[-4.65,5.85,8.9],[-2.9,7.9,8.9],[-2.9,7.9,6],[-4.65,5.85,6]],
        [[-2.9,7.9,8.9],[-1.15,5.85,8.9],[-1.15,5.85,6],[-2.9,7.9,6]]
      ],
      color: '45464a',
      slot: 'roof'
    },
    {
      t: 'rods',
      lines: [
        [[-4.65,5.85,8.92],[-2.9,7.9,8.92],0.14],
        [[-2.9,7.9,8.92],[-1.15,5.85,8.92],0.14],
        [[-2.9,5.9,8.74],[-2.9,7.7,8.74],0.09]
      ],
      color: '2a2624',
      slot: 'paint'
    },
    { t: 'door', at: [-4.4,8.36], deg: 0, w: 1.7, h: 2.5, head: 'pointed', color: '3c2c20' },
    { t: 'front', mass: 4, edge: 4, shape: 'baroque', w: 12.2, h: 5.8, thick: 0.5 },
    { t: 'window', at: [10.3,16.55], deg: 2.9, y: 9.7, w: 2.6, h: 1.4, lights: [4,2], color: 'b9b09c' },
    { t: 'chimneys', at: [[-0.5,-5,19,1.2,1.2],[9.5,3,17,1.6,1],[13,9,15.5,1,1],[-13.5,-12,13,1,1]] }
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
