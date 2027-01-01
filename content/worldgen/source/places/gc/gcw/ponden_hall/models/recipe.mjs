// Ponden Hall: A low dark gritstone Pennine farmhouse above Ponden reservoir, with long rows of white mullioned windows, a pedimented porch door, a stone slate roof and two chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ponden_hall',
  title: 'Ponden Hall',
  anchor: [-2.0155497,53.83015128],
  heading: -6.843,
  description: 'A low dark gritstone Pennine farmhouse above Ponden reservoir, with long rows of white mullioned windows, a pedimented porch door, a stone slate roof and two chimneys.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -16.7,
    z: -11.7,
    step: 6,
    nx: 7,
    h: [0.5,0,-0.6,-1.1,-1.6,-2,-2.5,1,0.5,-0.1,-0.6,-1.1,-1.5,-2,1.4,0.9,0.5,-0.1,-0.6,-1.1,-1.5,1.8,1.3,0.8,0.3,-0.2,-0.6,-1.1,2.2,1.7,1.2,0.7,0.3,-0.2,-0.6]
  }
};

const design = {
  front: 0,
  tone: { wall: '776d58', roof: '6c6a54', trim: 'b5ac94', base: '645c4c', glass: '2f373d', door: 'ece9df' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [0.2,2.45,25.2,9.7,-1.6] },
      h: 5.4,
      floors: 2,
      face: 'blank',
      base: false,
      courses: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, over: 0.3, verge: 'coped', gableColor: '776d58' }
    },
    {
      of: { rect: [5.85,-4.6,5.6,5.6,0] },
      h: 5,
      floors: 2,
      face: { style: 'cottage', bay: 2.6, w: 1.4, lights: [3,2] },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.25 }
    }
  ],
  parts: [
    {
      t: 'window',
      head: 'flat',
      mass: 0,
      edge: 0,
      u: 0.14,
      y: 3.3,
      w: 4.6,
      h: 1.4,
      lights: [8,2],
      frame: 'f0ede2',
      surround: 'flat',
      trim: 'b5ac94'
    },
    {
      t: 'window',
      head: 'flat',
      mass: 0,
      edge: 0,
      u: 0.45,
      y: 3.3,
      w: 4.6,
      h: 1.4,
      lights: [8,2],
      frame: 'f0ede2',
      surround: 'flat',
      trim: 'b5ac94'
    },
    {
      t: 'window',
      head: 'flat',
      mass: 0,
      edge: 0,
      u: 0.83,
      y: 3.3,
      w: 4.6,
      h: 1.4,
      lights: [8,2],
      frame: 'f0ede2',
      surround: 'flat',
      trim: 'b5ac94'
    },
    {
      t: 'window',
      head: 'flat',
      mass: 0,
      edge: 0,
      u: 0.1,
      y: 0.8,
      w: 2.2,
      h: 1.5,
      lights: [4,3],
      frame: 'e8d8d0',
      surround: 'flat',
      trim: 'b5ac94'
    },
    {
      t: 'window',
      head: 'flat',
      mass: 0,
      edge: 0,
      u: 0.38,
      y: 0.8,
      w: 2.2,
      h: 1.5,
      lights: [4,3],
      frame: 'e8d8d0',
      surround: 'flat',
      trim: 'b5ac94'
    },
    {
      t: 'window',
      head: 'flat',
      mass: 0,
      edge: 0,
      u: 0.75,
      y: 0.8,
      w: 2.2,
      h: 1.5,
      lights: [4,3],
      frame: 'f0ede2',
      surround: 'flat',
      trim: 'b5ac94'
    },
    {
      t: 'window',
      head: 'flat',
      mass: 0,
      edge: 0,
      u: 0.92,
      y: 0.8,
      w: 2.2,
      h: 1.5,
      lights: [4,3],
      frame: 'f0ede2',
      surround: 'flat',
      trim: 'b5ac94'
    },
    { t: 'door', mass: 0, edge: 0, u: 0.58, w: 1.2, h: 2.2, hood: 'pediment', color: 'ece9df' },
    { t: 'window', head: 'flat', mass: 0, edge: 2, u: 0.5, y: 3.2, w: 3, h: 1.3, lights: [5,2], frame: 'f0ede2' },
    { t: 'window', head: 'flat', mass: 0, edge: 2, u: 0.2, y: 0.9, w: 2.6, h: 1.4, lights: [4,2], frame: 'f0ede2' },
    { t: 'window', head: 'flat', mass: 0, edge: 2, u: 0.7, y: 0.9, w: 2.6, h: 1.4, lights: [4,2], frame: 'f0ede2' },
    { t: 'chimneys', at: [[-4,2.55,9.8,1.2,0.8,-1.6],[11.9,2.1,9.8,1.2,0.8,-1.6]] }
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
