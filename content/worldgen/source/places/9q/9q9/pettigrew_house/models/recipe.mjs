// Pettigrew House: White stucco Spanish Colonial Revival house on Cowper Street with low red clay tile roofs, a taller two-storey part, a red awning over the door, an iron-grilled window and a tall white chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pettigrew_house',
  title: 'Pettigrew House',
  anchor: [-122.14863,37.4413466],
  heading: -0.668973,
  description: 'White stucco Spanish Colonial Revival house on Cowper Street with low red clay tile roofs, a taller two-storey part, a red awning over the door, an iron-grilled window and a tall white chimney.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e8e4d8', roof: '96503a', trim: 'e2ddd0', base: 'bfb8a8', glass: '2c3436', door: '4a3a2c' },
  mat: { wall: 'stucco', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [4.550000000000001,-6.6,16.7,8.2,0] },
      h: 4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 24, over: 0.4, gableColor: 'e8e4d8', dir: 0 }
    },
    {
      of: { rect: [-8.4,-1.35,9.2,12.7,0] },
      y: 0.02,
      h: 6.3,
      floors: 2,
      face: { style: 'cottage', bay: 3.2, w: 1, h: 0.45, frame: '4a3a2c', surround: 'none' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 25, over: 0.4, gableColor: 'e8e4d8', dir: 90 }
    },
    {
      of: { ring: [[-17.3,4.8],[-3.8,4.8],[-3.8,10.3],[-5.3,10.3],[-5.4,22.2],[-13.5,22.3],[-13.5,16.9],[-17.2,16.8]] },
      y: 0.03,
      h: 3.6,
      floors: 1,
      face: { style: 'cottage', bay: 3.4, w: 1.1, h: 0.5, frame: '4a3a2c' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: { rect: [18.2,-5.699999999999999,10.6,7.999999999999999,0] },
      y: 0.04,
      h: 3.1,
      floors: 1,
      face: { style: 'cottage', bay: 3.6, w: 1.1, h: 0.45, frame: '4a3a2c' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 22, over: 0.35 }
    }
  ],
  parts: [
    { t: 'door', at: [8.6,-10.72], deg: 180, w: 1.3, h: 2.6, head: 'round', color: '4a3a2c' },
    {
      t: 'sheet',
      slot: 'trim',
      color: '8e2f2a',
      faces: [
        [[10.1,3.2,-10.7],[7.1,3.2,-10.7],[7.1,2.55,-11.9],[10.1,2.55,-11.9]],
        [[10.1,2.55,-11.9],[7.1,2.55,-11.9],[7.1,2.3,-11.9],[10.1,2.3,-11.9]]
      ]
    },
    {
      t: 'rods',
      color: '23211e',
      lines: [[[9.9,2.55,-11.85],[9.9,2,-10.75],0.03],[[7.3,2.55,-11.85],[7.3,2,-10.75],0.03]]
    },
    {
      t: 'window',
      at: [2.2,-10.7],
      deg: 180,
      y: 0.8,
      w: 1.5,
      h: 2.2,
      frame: '4a3a2c',
      surround: 'arch',
      lights: [2,3],
      head: 'round',
      trim: 'e2ddd0'
    },
    {
      t: 'rods',
      color: '23211e',
      lines: [
        [[1.6,0.85,-10.9],[1.6,2.75,-10.9],0.025],
        [[1.9000000000000001,0.85,-10.9],[1.9000000000000001,2.75,-10.9],0.025],
        [[2.2,0.85,-10.9],[2.2,2.75,-10.9],0.025],
        [[2.5,0.85,-10.9],[2.5,2.75,-10.9],0.025],
        [[2.8000000000000003,0.85,-10.9],[2.8000000000000003,2.75,-10.9],0.025],
        [[1.5,0.95,-10.9],[2.9,0.95,-10.9],0.03],
        [[1.5,1.85,-10.9],[2.9,1.85,-10.9],0.03],
        [[1.5,2.55,-10.9],[2.9,2.55,-10.9],0.03]
      ],
      near: 1
    },
    { t: 'window', at: [-1.8,-10.7], deg: 180, y: 1.1, w: 0.9, h: 1.3, frame: '4a3a2c', surround: 'none', lights: [2,3] },
    { t: 'window', at: [11.5,-10.7], deg: 180, y: 1.1, w: 0.9, h: 1.3, frame: '4a3a2c', surround: 'none', lights: [2,3] },
    { t: 'window', at: [5.4,-10.7], deg: 180, y: 1.1, w: 1, h: 1.3, frame: '4a3a2c', surround: 'none', lights: [2,3] },
    { t: 'box', at: [2.2,0.7,-10.85], size: [1.9,0.14,0.35], color: 'cfc8b8' },
    { t: 'chimneys', at: [[-4.6,-5.4,9.4,1.2,0.9,0]], pots: false, color: 'e8e4d8' },
    { t: 'box', at: [-4.6,9.4,-5.4], size: [1.5,0.18,1.2], color: '96503a' }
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
