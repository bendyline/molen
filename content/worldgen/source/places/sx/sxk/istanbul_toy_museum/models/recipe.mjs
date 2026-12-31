// Istanbul Toy Museum: The Istanbul Toy Museum in Goztepe: an old white timber mansion of three storeys with a middle bay of stacked balconies under a pointed gable with carved bargeboards, a tall giraffe by the gate and an iron fence.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'istanbul_toy_museum',
  title: 'Istanbul Toy Museum',
  anchor: [29.0707062,40.97595246],
  heading: 32.471,
  description: 'The Istanbul Toy Museum in Goztepe: an old white timber mansion of three storeys with a middle bay of stacked balconies under a pointed gable with carved bargeboards, a tall giraffe by the gate and an iron fence.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[6.03,6.45],[6.78,-5.79],[-6.08,-6.68],[-6.83,5.56]]}], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'ebe8e0', trim: 'f6f4ee', roof: '8a5b4c', base: 'a59d91', glass: '37434b', door: '5a3428' },
  mat: { wall: 'wood_painted_lap', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 9.9,
      floors: [3.6,3.3,3],
      face: {
        style: 'georgian',
        bay: 2.05,
        w: 0.95,
        h: 0.68,
        sillAt: 0.14,
        lights: [2,3],
        surround: 'hood',
        trim: 'f3f0e8',
        frame: '8d8478',
        edge: 0.5
      },
      base: { h: 0.9, out: 0.08 },
      courses: true,
      cornice: 'eaves',
      corniceColor: 'f6f4ee',
      roof: { type: 'hip', pitch: 27, over: 0.8 }
    },
    {
      of: { rect: [-0.45,6,4.9,2.2,-4] },
      y: 0.02,
      h: 10.5,
      floors: [3.6,3.3,3.6],
      face: {
        style: 'georgian',
        bay: 1.45,
        w: 0.85,
        h: 0.68,
        sillAt: 0.14,
        lights: [2,3],
        surround: 'hood',
        trim: 'f3f0e8',
        frame: '8d8478',
        edge: 0.3
      },
      base: { h: 0.9, out: 0.08 },
      courses: true,
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.75, gableColor: 'ebe8e0', verge: 'board' }
    }
  ],
  parts: [
    { t: 'window', mass: 1, edge: 0, y: 11, w: 1, h: 1.3, head: 'pointed', color: 'f6f4ee' },
    { t: 'balcony', mass: 1, edge: 0, w: 5.3, depth: 1.3, y: 3.7, color: 'f6f4ee' },
    { t: 'balcony', mass: 1, edge: 0, w: 5.3, depth: 1.3, y: 7, color: 'f6f4ee' },
    {
      t: 'rods',
      color: 'f6f4ee',
      lines: [
        [[-3,0,8.66],[-3,10.2,8.66],0.09],
        [[-1.2,0,8.533999999999999],[-1.2,10.2,8.533999999999999],0.09],
        [[0.4,0,8.421999999999999],[0.4,10.2,8.421999999999999],0.09],
        [[2.1,0,8.302999999999999],[2.1,10.2,8.302999999999999],0.09]
      ]
    },
    { t: 'door', mass: 1, edge: 0, w: 1.6, h: 2.8, y: 0.9 },
    { t: 'steps', mass: 1, edge: 0, n: 5, w: 3, h: 0.9, out: 1.6 },
    { t: 'rods', color: 'b8332b', lines: [[[1.3,3.8,8.7],[1.3,5.6,9.2],0.05]] },
    { t: 'box', at: [1.3,4.5,9.35], size: [0.05,1.1,0.5], color: 'b8332b' },
    { t: 'box', at: [-4.3,0,10.8], size: [5.4,0.7,0.35], color: '9a7a68' },
    {
      t: 'rods',
      near: 1,
      color: 'eeece6',
      lines: [
        [[-7,1.55,10.8],[-1.6,1.55,10.8],0.05],
        [[-7,0.7,10.8],[-7,1.7,10.8],0.035],
        [[-6.6,0.7,10.8],[-6.6,1.7,10.8],0.035],
        [[-6.2,0.7,10.8],[-6.2,1.7,10.8],0.035],
        [[-5.8,0.7,10.8],[-5.8,1.7,10.8],0.035],
        [[-5.4,0.7,10.8],[-5.4,1.7,10.8],0.035],
        [[-5,0.7,10.8],[-5,1.7,10.8],0.035],
        [[-4.6,0.7,10.8],[-4.6,1.7,10.8],0.035],
        [[-4.199999999999999,0.7,10.8],[-4.199999999999999,1.7,10.8],0.035],
        [[-3.8,0.7,10.8],[-3.8,1.7,10.8],0.035],
        [[-3.4,0.7,10.8],[-3.4,1.7,10.8],0.035],
        [[-3,0.7,10.8],[-3,1.7,10.8],0.035],
        [[-2.5999999999999996,0.7,10.8],[-2.5999999999999996,1.7,10.8],0.035],
        [[-2.1999999999999993,0.7,10.8],[-2.1999999999999993,1.7,10.8],0.035],
        [[-1.7999999999999998,0.7,10.8],[-1.7999999999999998,1.7,10.8],0.035],
        [[-1.3999999999999995,0.7,10.8],[-1.3999999999999995,1.7,10.8],0.035]
      ]
    },
    { t: 'box', at: [4,0,10.8], size: [6,0.7,0.35], color: '9a7a68' },
    {
      t: 'rods',
      near: 1,
      color: 'eeece6',
      lines: [
        [[1,1.55,10.8],[7,1.55,10.8],0.05],
        [[1,0.7,10.8],[1,1.7,10.8],0.035],
        [[1.4,0.7,10.8],[1.4,1.7,10.8],0.035],
        [[1.8,0.7,10.8],[1.8,1.7,10.8],0.035],
        [[2.2,0.7,10.8],[2.2,1.7,10.8],0.035],
        [[2.6,0.7,10.8],[2.6,1.7,10.8],0.035],
        [[3,0.7,10.8],[3,1.7,10.8],0.035],
        [[3.4000000000000004,0.7,10.8],[3.4000000000000004,1.7,10.8],0.035],
        [[3.8000000000000003,0.7,10.8],[3.8000000000000003,1.7,10.8],0.035],
        [[4.2,0.7,10.8],[4.2,1.7,10.8],0.035],
        [[4.6,0.7,10.8],[4.6,1.7,10.8],0.035],
        [[5,0.7,10.8],[5,1.7,10.8],0.035],
        [[5.4,0.7,10.8],[5.4,1.7,10.8],0.035],
        [[5.800000000000001,0.7,10.8],[5.800000000000001,1.7,10.8],0.035],
        [[6.2,0.7,10.8],[6.2,1.7,10.8],0.035],
        [[6.6000000000000005,0.7,10.8],[6.6000000000000005,1.7,10.8],0.035],
        [[7,0.7,10.8],[7,1.7,10.8],0.035]
      ]
    },
    { t: 'box', at: [-1.6,0,10.8], size: [0.55,2.1,0.55], color: '9a5a48' },
    { t: 'box', at: [1,0,10.8], size: [0.55,2.1,0.55], color: '9a5a48' },
    {
      t: 'sculpt',
      at: [4.4,11.8],
      y: 0,
      h: 5.2,
      tall: 5.2,
      color: 'b89a52',
      detail: 1.4,
      shapes: [
        { limb: [[-0.32,0,-0.45,0.1],[-0.32,1.1,-0.405,0.11],[-0.256,2.1,-0.36000000000000004,0.19]] },
        { limb: [[-0.32,0,0.45,0.1],[-0.32,1.1,0.405,0.11],[-0.256,2.1,0.36000000000000004,0.19]] },
        { limb: [[0.32,0,-0.45,0.1],[0.32,1.1,-0.405,0.11],[0.256,2.1,-0.36000000000000004,0.19]] },
        { limb: [[0.32,0,0.45,0.1],[0.32,1.1,0.405,0.11],[0.256,2.1,0.36000000000000004,0.19]] },
        { ball: [0,2.35,0], r: [0.46,0.46,0.85] },
        { limb: [[0,2.5,0.55,0.32],[0,3.6,0.95,0.2],[0,4.6,1.25,0.15]] },
        { ball: [0,4.75,1.42], r: [0.17,0.17,0.34] },
        { limb: [[-0.09,4.85,1.3,0.04],[-0.09,5.2,1.22,0.05]] },
        { limb: [[0.09,4.85,1.3,0.04],[0.09,5.2,1.22,0.05]] },
        { limb: [[0,2.4,-0.8,0.07],[0,1.5,-1.05,0.05]] }
      ]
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
