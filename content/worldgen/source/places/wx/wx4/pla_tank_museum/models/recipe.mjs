// PLA Tank Museum: The PLA Tank Museum: a long pale grey two-storey hall with large gridded windows and a red-columned entrance porch, with a main battle tank on a stone plinth in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pla_tank_museum',
  title: 'PLA Tank Museum',
  anchor: [116.12469727,40.16182807],
  heading: 76.159,
  description: 'The PLA Tank Museum: a long pale grey two-storey hall with large gridded windows and a red-columned entrance porch, with a main battle tank on a stone plinth in front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[35.21,7.28],[35.26,-7.28],[-35.18,-7.47],[-35.25,7.08]]}], parts: [] };

const design = {
  front: 3,
  tone: { wall: 'c8c5bd', trim: 'e0ddd5', roof: '76777a', base: '8a867e', glass: '39434c', door: '5a2620' },
  mat: { wall: 'concrete_panel', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 9.4,
      floors: 2,
      face: { style: 'modern', bay: 4.7, w: 3.3, h: 0.6, sillAt: 0.22, lights: [4,2], frame: '5a5e62', surround: 'none' },
      base: { h: 0.6 },
      cornice: 'band',
      corniceColor: 'e0ddd5',
      roof: { type: 'flat', parapet: 0.6 }
    },
    { of: { rect: [24,0,9,9,0] }, y: 9.4, h: 3, face: 'blank', color: 'a9adb0', roof: { type: 'flat', parapet: 0.3 } }
  ],
  parts: [
    { t: 'box', at: [20,5.6,9.4], size: [11,0.9,4.4], color: 'a03c2e', deg: 0 },
    { t: 'box', at: [15.3,0,11.2], size: [0.7,5.6,0.7], color: 'a03c2e', deg: 0 },
    { t: 'box', at: [24.7,0,11.2], size: [0.7,5.6,0.7], color: 'a03c2e', deg: 0 },
    { t: 'door', mass: 0, edge: 3, x: 55, w: 3.4, h: 3.4, lights: 4 },
    { t: 'box', at: [-6,0,19], size: [10,0.5,5.2], color: 'a59a88', deg: 0, slot: 'base' },
    { t: 'box', at: [-6,0.5,19], size: [7.8,1.1,3.9], color: '8f8474', deg: 0, slot: 'base' },
    { t: 'box', at: [-6,1.6,17.45], size: [7,0.95,0.7], color: '33372c', deg: 0 },
    { t: 'rods', color: 'd8d6cc', lines: [[[-8.5,2.05,17.09],[-8.5,2.05,17.009999999999998],0.36]] },
    { t: 'rods', color: 'd8d6cc', lines: [[[-7.5,2.05,17.09],[-7.5,2.05,17.009999999999998],0.36]] },
    { t: 'rods', color: 'd8d6cc', lines: [[[-6.5,2.05,17.09],[-6.5,2.05,17.009999999999998],0.36]] },
    { t: 'rods', color: 'd8d6cc', lines: [[[-5.5,2.05,17.09],[-5.5,2.05,17.009999999999998],0.36]] },
    { t: 'rods', color: 'd8d6cc', lines: [[[-4.5,2.05,17.09],[-4.5,2.05,17.009999999999998],0.36]] },
    { t: 'rods', color: 'd8d6cc', lines: [[[-3.5,2.05,17.09],[-3.5,2.05,17.009999999999998],0.36]] },
    { t: 'box', at: [-6,1.6,20.55], size: [7,0.95,0.7], color: '33372c', deg: 0 },
    { t: 'rods', color: 'd8d6cc', lines: [[[-8.5,2.05,20.91],[-8.5,2.05,20.990000000000002],0.36]] },
    { t: 'rods', color: 'd8d6cc', lines: [[[-7.5,2.05,20.91],[-7.5,2.05,20.990000000000002],0.36]] },
    { t: 'rods', color: 'd8d6cc', lines: [[[-6.5,2.05,20.91],[-6.5,2.05,20.990000000000002],0.36]] },
    { t: 'rods', color: 'd8d6cc', lines: [[[-5.5,2.05,20.91],[-5.5,2.05,20.990000000000002],0.36]] },
    { t: 'rods', color: 'd8d6cc', lines: [[[-4.5,2.05,20.91],[-4.5,2.05,20.990000000000002],0.36]] },
    { t: 'rods', color: 'd8d6cc', lines: [[[-3.5,2.05,20.91],[-3.5,2.05,20.990000000000002],0.36]] },
    { t: 'box', at: [-6,2.3,19], size: [7.2,0.8,3.3], color: '59604a', deg: 0 },
    { t: 'box', at: [-5.6,3.1,19], size: [3.4,0.85,2.5], color: '59604a', deg: 0 },
    { t: 'box', at: [-5.3,3.95,19], size: [1.2,0.3,1.1], color: '33372c', deg: 0 },
    { t: 'rods', color: '59604a', lines: [[[-7.2,3.5,19],[-13.6,4.3,19],0.17]] },
    { t: 'box', at: [-5.6,3.3,20.29], size: [0.6,0.5,0.06], color: 'b8332a', deg: 0 }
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
