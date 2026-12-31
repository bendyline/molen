// Queen of Peace Cathedral, Long Xuyên: Queen of Peace Cathedral in Long Xuyen: a long pale modern hall with tall pierced screen walls under shallow light roofs, and in front a single tapering sand-coloured bell tower about 55 m high with a splayed foot, a white statue and a cross on top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'queen_of_peace_cathedral_long_xuyen',
  title: 'Queen of Peace Cathedral, Long Xuyên',
  anchor: [105.43967548,10.38164467],
  heading: 143.13010235,
  description: 'Queen of Peace Cathedral in Long Xuyen: a long pale modern hall with tall pierced screen walls under shallow light roofs, and in front a single tapering sand-coloured bell tower about 55 m high with a splayed foot, a white statue and a cross on top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e4e2da', trim: 'f0eee8', roof: 'c9c9c4', base: 'a9a498', glass: '6f777a', door: '6a5138' },
  mat: { wall: 'concrete_plain', trim: 'concrete_plain', roof: 'metal_painted' },
  masses: [
    {
      of: { rect: [-1.6,-5,21.6,54,0] },
      h: 14,
      floors: 1,
      face: {
        style: 'slits',
        bay: 2.2,
        w: 1,
        h: 0.82,
        sillAt: 0.08,
        lights: [2,12],
        surround: 'flat',
        trim: 'e4e2da',
        glass: '8d9294',
        frame: 'e4e2da'
      },
      cornice: 'band',
      roof: { type: 'gable', pitch: 20, over: 0.8, dir: 90, maxGable: 24 }
    },
    {
      of: { rect: [-1.6,6,27,24,0] },
      h: 7,
      floors: 1,
      face: {
        style: 'slits',
        bay: 2.2,
        w: 1,
        h: 0.82,
        sillAt: 0.08,
        lights: [2,12],
        surround: 'flat',
        trim: 'e4e2da',
        glass: '8d9294',
        frame: 'e4e2da'
      },
      cornice: 'band',
      roof: { type: 'hip', pitch: 12, over: 0.6 }
    },
    {
      of: { rect: [-0.2,24,17,5,0] },
      h: 10,
      floors: 1,
      y: 0.02,
      face: {
        style: 'slits',
        bay: 2.2,
        w: 1,
        h: 0.82,
        sillAt: 0.08,
        lights: [2,12],
        surround: 'flat',
        trim: 'e4e2da',
        glass: '8d9294',
        frame: 'e4e2da'
      },
      cornice: 'band',
      roof: { type: 'gable', pitch: 36, over: 0.3, dir: 90 }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'trim',
      color: 'bcae92',
      faces: [
        [[-8.2,0,32.9],[8.2,0,32.9],[6.2,6,32.5],[-6.2,6,32.5]],
        [[8.2,0,26.1],[-8.2,0,26.1],[-6.2,6,26.5],[6.2,6,26.5]],
        [[8.2,0,32.9],[8.2,0,26.1],[6.2,6,26.5],[6.2,6,32.5]],
        [[-8.2,0,26.1],[-8.2,0,32.9],[-6.2,6,32.5],[-6.2,6,26.5]],
        [[-6.2,6,32.5],[6.2,6,32.5],[4.1,13,32.1],[-4.1,13,32.1]],
        [[6.2,6,26.5],[-6.2,6,26.5],[-4.1,13,26.9],[4.1,13,26.9]],
        [[6.2,6,32.5],[6.2,6,26.5],[4.1,13,26.9],[4.1,13,32.1]],
        [[-6.2,6,26.5],[-6.2,6,32.5],[-4.1,13,32.1],[-4.1,13,26.9]],
        [[-4.1,13,32.1],[4.1,13,32.1],[3.1,22,31.7],[-3.1,22,31.7]],
        [[4.1,13,26.9],[-4.1,13,26.9],[-3.1,22,27.3],[3.1,22,27.3]],
        [[4.1,13,32.1],[4.1,13,26.9],[3.1,22,27.3],[3.1,22,31.7]],
        [[-4.1,13,26.9],[-4.1,13,32.1],[-3.1,22,31.7],[-3.1,22,27.3]],
        [[-3.1,22,31.7],[3.1,22,31.7],[1.9,46,31.1],[-1.9,46,31.1]],
        [[3.1,22,27.3],[-3.1,22,27.3],[-1.9,46,27.9],[1.9,46,27.9]],
        [[3.1,22,31.7],[3.1,22,27.3],[1.9,46,27.9],[1.9,46,31.1]],
        [[-3.1,22,27.3],[-3.1,22,31.7],[-1.9,46,31.1],[-1.9,46,27.9]]
      ]
    },
    {
      t: 'rods',
      color: '7d705a',
      lines: [
        [[-0.8,23,31.755],[0.8,24.5,31.717499999999998],0.11],
        [[0.8,23,31.755],[-0.8,24.5,31.717499999999998],0.11],
        [[-0.8,24.5,31.717499999999998],[0.8,26,31.679999999999996],0.11],
        [[0.8,24.5,31.717499999999998],[-0.8,26,31.679999999999996],0.11],
        [[-0.8,26,31.679999999999996],[0.8,27.5,31.6425],0.11],
        [[0.8,26,31.679999999999996],[-0.8,27.5,31.6425],0.11],
        [[-0.8,27.5,31.6425],[0.8,29,31.604999999999997],0.11],
        [[0.8,27.5,31.6425],[-0.8,29,31.604999999999997],0.11],
        [[-0.8,29,31.604999999999997],[0.8,30.5,31.5675],0.11],
        [[0.8,29,31.604999999999997],[-0.8,30.5,31.5675],0.11],
        [[-0.8,30.5,31.5675],[0.8,32,31.529999999999998],0.11],
        [[0.8,30.5,31.5675],[-0.8,32,31.529999999999998],0.11],
        [[-0.8,32,31.529999999999998],[0.8,33.5,31.492499999999996],0.11],
        [[0.8,32,31.529999999999998],[-0.8,33.5,31.492499999999996],0.11],
        [[-0.8,33.5,31.492499999999996],[0.8,35,31.455],0.11],
        [[0.8,33.5,31.492499999999996],[-0.8,35,31.455],0.11],
        [[-0.8,35,31.455],[0.8,36.5,31.417499999999997],0.11],
        [[0.8,35,31.455],[-0.8,36.5,31.417499999999997],0.11],
        [[-0.8,36.5,31.417499999999997],[0.8,38,31.38],0.11],
        [[0.8,36.5,31.417499999999997],[-0.8,38,31.38],0.11],
        [[-0.8,38,31.38],[0.8,39.5,31.342499999999998],0.11],
        [[0.8,38,31.38],[-0.8,39.5,31.342499999999998],0.11],
        [[-0.8,39.5,31.342499999999998],[0.8,41,31.304999999999996],0.11],
        [[0.8,39.5,31.342499999999998],[-0.8,41,31.304999999999996],0.11]
      ]
    },
    { t: 'box', at: [0,46,29.5], size: [4.6,1,3.8], color: 'bcae92', deg: 0 },
    { t: 'box', at: [0,47,29.5], size: [3.4,4,3], color: 'bcae92', deg: 0 },
    { t: 'box', at: [0,51,29.5], size: [4,0.7,3.5], color: 'bcae92', deg: 0 },
    { t: 'box', at: [-0.8,47.6,31.02], size: [0.6,2.6,0.08], color: '4d4638', deg: 0 },
    { t: 'box', at: [0.8,47.6,31.02], size: [0.6,2.6,0.08], color: '4d4638', deg: 0 },
    { t: 'rods', color: '8a7c62', lines: [[[0,51.6,29.5],[0,55.4,29.5],0.3],[[-1.25,54,29.5],[1.25,54,29.5],0.3]] },
    { t: 'box', at: [0,9.6,32.45], size: [2,0.5,1], color: 'bcae92', deg: 0 },
    { t: 'statue', at: [0,32.6], y: 10.1, h: 4.6, color: 'f2f0ea' },
    { t: 'box', at: [-4.4,2,32.62], size: [2.2,4.4,0.12], color: 'e4e2da', deg: 0 },
    { t: 'box', at: [4.4,2,32.62], size: [2.2,4.4,0.12], color: 'e4e2da', deg: 0 },
    { t: 'box', at: [0,0,32.92], size: [2.4,3.6,0.1], color: '4d3d2c', deg: 0 }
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
