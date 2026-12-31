// Donington le Heath Manor House: Donington le Heath Manor House near Coalville: a medieval manor house of rough gray-brown stone with a steep stone-slate roof, stone-mullioned windows, a stair wing, tall chimneys and the long low stone barn beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'donington_le_heath_manor_house_museum',
  title: 'Donington le Heath Manor House',
  anchor: [-1.379562,52.7100158],
  heading: 0.379946,
  description: 'Donington le Heath Manor House near Coalville: a medieval manor house of rough gray-brown stone with a steep stone-slate roof, stone-mullioned windows, a stair wing, tall chimneys and the long low stone barn beside it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -39.4,
    z: -15.6,
    step: 6,
    nx: 10,
    h: [1.4,1.3,1.2,1,0.9,0.7,0.7,0.5,0.4,0.2,1.2,1,1,0.8,0.6,0.5,0.5,0.3,0.1,0,1,0.9,0.7,0.6,0.4,0.3,0.2,0.1,-0.1,-0.2,0.8,0.7,0.5,0.4,0.3,0.1,0,-0.2,-0.3,-0.5,0.6,0.5,0.4,0.2,0.1,-0.1,-0.2,-0.4,-0.5,-0.7,0.5,0.3,0.2,0,-0.1,-0.3,-0.4,-0.5,-0.7,-0.9,0.3,0.1,0,-0.2,-0.3,-0.4,-0.5,-0.7,-0.9,-1.1,0.1,0,-0.2,-0.3,-0.4,-0.5,-0.7,-0.9,-1.1,-1.3,-0.1,-0.2,-0.3,-0.4,-0.5,-0.7,-0.8,-1.1,-1.4,-1.6,-0.2,-0.3,-0.4,-0.5,-0.7,-0.8,-1,-1.3,-1.6,-1.8]
  }
};

const design = {
  front: 6,
  tone: { wall: '8e8274', trim: 'b6a68c', roof: '5f6064', base: '776c60', glass: '2c3438', door: '4a3222' },
  mat: { wall: 'stone_drywall', roof: 'slate' },
  masses: [
    {
      of: { rect: [-0.4,-0.1,14.4,8.5,0] },
      h: 6,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.2,
        w: 1.7,
        h: 0.55,
        lights: [3,2],
        head: 'flat',
        surround: 'hood',
        frame: 'b6a68c',
        trim: 'b6a68c'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, dir: 0, over: 0.15, verge: 'coped', gableColor: '8e8274' }
    },
    {
      of: { rect: [4.3,2.05,5,12.3,0] },
      y: 0.02,
      h: 6.1,
      floors: 2,
      face: { style: 'tudor', bay: 2.6, w: 1.6, h: 0.55, lights: [3,2], head: 'flat', surround: 'hood', frame: 'b6a68c' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.15, verge: 'coped', gableColor: '8e8274' }
    },
    {
      of: { rect: [-3.15,-7.9,5,7.2,0] },
      y: 0.02,
      h: 6.6,
      floors: 2,
      face: { style: 'tudor', bay: 2.6, w: 1.2, h: 0.5, lights: [2,2], head: 'flat', surround: 'hood', frame: 'b6a68c' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.15, verge: 'coped', gableColor: '8e8274' }
    },
    {
      of: { ring: [[-35,26.8],[-10.8,29.5],[-10.3,21.9],[-34.2,19.4]] },
      h: 3.6,
      floors: 1,
      face: { style: 'slits', bay: 4, w: 0.7, h: 0.4 },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, over: 0.2, gableColor: '8e8274' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, u: 0.35, w: 1.3, h: 2.4, head: 'pointed' },
    {
      t: 'chimneys',
      at: [[-7,-0.1,11.4,0.8,1.4],[1.2,-0.1,11.6,1,1],[4.3,-2.6,11.4,1.4,0.8]],
      pots: true,
      color: '877a6c'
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
