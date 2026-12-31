// Clifton Park and Museum: Clifton House, the Clifton Park Museum in Rotherham: a golden-grey ashlar house of 1783 with seven bays, a pedimented three-bay centre, a columned porch with a balcony, an arched window above it, low hipped roofs with tall stone stacks and a lower service wing to one side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'clifton_park_and_museum',
  title: 'Clifton Park and Museum',
  anchor: [-1.34682525,53.42959181],
  heading: -35.538,
  description: 'Clifton House, the Clifton Park Museum in Rotherham: a golden-grey ashlar house of 1783 with seven bays, a pedimented three-bay centre, a columned porch with a balcony, an arched window above it, low hipped roofs with tall stone stacks and a lower service wing to one side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '9e8a68', roof: '575c62', base: '857458', trim: 'b4a282', glass: '2a343a', door: '26282a' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [-6.6000000000000005,10.6,24.4,17.2,0] },
      h: 9.6,
      floors: 1,
      face: 'blank',
      faces: {
        "1": { style: 'georgian', bay: 3.4, w: 1.3, h: 0.55, frame: 'dedacd' },
        "3": { style: 'georgian', bay: 3.4, w: 1.3, h: 0.55, frame: 'dedacd' }
      },
      base: { h: 0.7, out: 0.1 },
      cornice: 'classical',
      corniceColor: 'b4a282',
      roof: { type: 'hip', pitch: 20, over: 0.25 }
    },
    {
      of: { rect: [-6.6000000000000005,-8.649999999999999,24.4,21.5,0] },
      h: 6.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.4, w: 1.3, h: 0.55, frame: 'dedacd' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 0.2 },
      y: 0.02
    },
    {
      of: { rect: [13.5,13.75,16,8.899999999999999,0] },
      h: 6,
      floors: 2,
      face: { style: 'georgian', bay: 4, w: 1.3, h: 0.55, frame: 'dedacd' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 22, over: 0.2 },
      y: 0.03
    },
    {
      of: { rect: [-19.85,13.95,2.3000000000000007,9.299999999999997,0] },
      h: 4,
      floors: 1,
      face: { style: 'georgian', bay: 3.4, w: 1.3, h: 0.55, frame: 'dedacd' },
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.04
    }
  ],
  parts: [
    { t: 'box', at: [-6.7,9.3,19.3], size: [9.6,0.45,0.5], color: 'b4a282' },
    {
      t: 'sheet',
      color: '9e8a68',
      faces: [
        [[-11.5,9.7,19.45],[-1.9000000000000004,9.7,19.45],[-6.7,12.3,19.45]],
        [[-6.7,12.3,19.45],[-1.9000000000000004,9.7,19.45],[-11.5,9.7,19.45]]
      ]
    },
    {
      t: 'rods',
      lines: [[[-11.7,9.75,19.55],[-6.7,12.45,19.55],0.2],[[-6.7,12.45,19.55],[-1.7000000000000002,9.75,19.55],0.2]],
      color: 'b4a282'
    },
    { t: 'box', at: [-11.5,0.7,19.259999999999998], size: [0.35,8.6,0.12], color: 'b4a282' },
    { t: 'box', at: [-1.9000000000000004,0.7,19.259999999999998], size: [0.35,8.6,0.12], color: 'b4a282' },
    {
      t: 'window',
      at: [-16.3,19.25],
      deg: 0,
      y: 1.5,
      w: 1.35,
      h: 2.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'dedacd',
      trim: 'b4a282'
    },
    {
      t: 'window',
      at: [-16.3,19.25],
      deg: 0,
      y: 5.8,
      w: 1.35,
      h: 2.6,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'dedacd',
      trim: 'b4a282'
    },
    {
      t: 'window',
      at: [-13.100000000000001,19.25],
      deg: 0,
      y: 1.5,
      w: 1.35,
      h: 2.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'dedacd',
      trim: 'b4a282'
    },
    {
      t: 'window',
      at: [-13.100000000000001,19.25],
      deg: 0,
      y: 5.8,
      w: 1.35,
      h: 2.6,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'dedacd',
      trim: 'b4a282'
    },
    {
      t: 'window',
      at: [-9.9,19.25],
      deg: 0,
      y: 1.5,
      w: 1.35,
      h: 2.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'dedacd',
      trim: 'b4a282'
    },
    {
      t: 'window',
      at: [-9.9,19.25],
      deg: 0,
      y: 5.8,
      w: 1.35,
      h: 2.6,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'dedacd',
      trim: 'b4a282'
    },
    {
      t: 'window',
      at: [-3.5,19.25],
      deg: 0,
      y: 1.5,
      w: 1.35,
      h: 2.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'dedacd',
      trim: 'b4a282'
    },
    {
      t: 'window',
      at: [-3.5,19.25],
      deg: 0,
      y: 5.8,
      w: 1.35,
      h: 2.6,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'dedacd',
      trim: 'b4a282'
    },
    {
      t: 'window',
      at: [-0.2999999999999998,19.25],
      deg: 0,
      y: 1.5,
      w: 1.35,
      h: 2.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'dedacd',
      trim: 'b4a282'
    },
    {
      t: 'window',
      at: [-0.2999999999999998,19.25],
      deg: 0,
      y: 5.8,
      w: 1.35,
      h: 2.6,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'dedacd',
      trim: 'b4a282'
    },
    {
      t: 'window',
      at: [2.8999999999999995,19.25],
      deg: 0,
      y: 1.5,
      w: 1.35,
      h: 2.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'dedacd',
      trim: 'b4a282'
    },
    {
      t: 'window',
      at: [2.8999999999999995,19.25],
      deg: 0,
      y: 5.8,
      w: 1.35,
      h: 2.6,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'dedacd',
      trim: 'b4a282'
    },
    {
      t: 'window',
      at: [-6.7,19.25],
      deg: 0,
      y: 5.7,
      w: 1.6,
      h: 3,
      head: 'round',
      surround: 'arch',
      lights: [3,4],
      frame: 'dedacd',
      trim: 'b4a282'
    },
    {
      t: 'window',
      at: [-8,19.25],
      deg: 0,
      y: 5.7,
      w: 0.6,
      h: 2.2,
      head: 'flat',
      surround: 'flat',
      lights: [1,3],
      frame: 'dedacd',
      trim: 'b4a282'
    },
    {
      t: 'window',
      at: [-5.4,19.25],
      deg: 0,
      y: 5.7,
      w: 0.6,
      h: 2.2,
      head: 'flat',
      surround: 'flat',
      lights: [1,3],
      frame: 'dedacd',
      trim: 'b4a282'
    },
    { t: 'box', at: [-6.7,4.9,19.279999999999998], size: [24.4,0.2,0.14], color: 'b4a282' },
    { t: 'door', at: [-6.7,19.259999999999998], deg: 0, w: 1.6, h: 3, color: '26282a' },
    { t: 'turned', at: [-9.3,20.9], color: 'b4a282', layers: [[0.3,0.32],[0.55,0.25],[3.7,0.21],[3.95,0.32]] },
    { t: 'turned', at: [-8.3,20.9], color: 'b4a282', layers: [[0.3,0.32],[0.55,0.25],[3.7,0.21],[3.95,0.32]] },
    { t: 'turned', at: [-5.1,20.9], color: 'b4a282', layers: [[0.3,0.32],[0.55,0.25],[3.7,0.21],[3.95,0.32]] },
    { t: 'turned', at: [-4.1,20.9], color: 'b4a282', layers: [[0.3,0.32],[0.55,0.25],[3.7,0.21],[3.95,0.32]] },
    { t: 'box', at: [-6.7,3.95,20.2], size: [6.2,0.6,2], color: 'b4a282' },
    { t: 'box', at: [-9.7,4.55,21.05], size: [0.16,0.65,0.16], color: 'b4a282' },
    { t: 'box', at: [-9.2,4.55,21.05], size: [0.16,0.65,0.16], color: 'b4a282' },
    { t: 'box', at: [-8.7,4.55,21.05], size: [0.16,0.65,0.16], color: 'b4a282' },
    { t: 'box', at: [-8.2,4.55,21.05], size: [0.16,0.65,0.16], color: 'b4a282' },
    { t: 'box', at: [-7.699999999999999,4.55,21.05], size: [0.16,0.65,0.16], color: 'b4a282' },
    { t: 'box', at: [-7.199999999999999,4.55,21.05], size: [0.16,0.65,0.16], color: 'b4a282' },
    { t: 'box', at: [-6.699999999999999,4.55,21.05], size: [0.16,0.65,0.16], color: 'b4a282' },
    { t: 'box', at: [-6.199999999999999,4.55,21.05], size: [0.16,0.65,0.16], color: 'b4a282' },
    { t: 'box', at: [-5.699999999999999,4.55,21.05], size: [0.16,0.65,0.16], color: 'b4a282' },
    { t: 'box', at: [-5.199999999999999,4.55,21.05], size: [0.16,0.65,0.16], color: 'b4a282' },
    { t: 'box', at: [-4.699999999999999,4.55,21.05], size: [0.16,0.65,0.16], color: 'b4a282' },
    { t: 'box', at: [-4.199999999999999,4.55,21.05], size: [0.16,0.65,0.16], color: 'b4a282' },
    { t: 'box', at: [-3.6999999999999993,4.55,21.05], size: [0.16,0.65,0.16], color: 'b4a282' },
    { t: 'box', at: [-6.7,5.2,21.05], size: [6.3,0.18,0.3], color: 'b4a282' },
    { t: 'box', at: [-6.7,0,20.4], size: [6.4,0.3,2.6], color: '8e8470' },
    {
      t: 'chimneys',
      at: [[-14,10.6,14.2,2.2,1],[0.8,10.6,14.2,2.2,1],[-14,-8,10.6,1.6,0.9],[13,14,9.6,1.4,0.8]],
      pots: 3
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
