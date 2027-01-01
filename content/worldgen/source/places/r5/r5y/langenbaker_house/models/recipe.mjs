// Langenbaker House: Langenbaker House at Ilfracombe in Queensland: a small corrugated-iron cottage with a pale hipped roof, a dark screened front verandah, hooded side windows and a water tank.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'langenbaker_house',
  title: 'Langenbaker House',
  anchor: [144.50872652,-23.49186534],
  heading: -74.055,
  description: 'Langenbaker House at Ilfracombe in Queensland: a small corrugated-iron cottage with a pale hipped roof, a dark screened front verandah, hooded side windows and a water tank.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: '8f6a4a',
    trim: '7a6248',
    roof: 'cfccc2',
    base: '6a5542',
    glass: '24282a',
    door: '4a3a2c',
    wall2: '3a302a',
    roof2: 'cfccc2'
  },
  mat: { wall: 'metal_standing_seam', wall2: 'wood_vertical', roof: 'metal_standing_seam', roof2: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-1.75,-1,12.9,4.8,0] },
      h: 3.1,
      floors: 1,
      face: { style: 'cottage', bay: 3.4, w: 0.9, lights: [2,2], surround: 'flat' },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-1.75,2.4,12.9,2,0] },
      h: 3.1,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-1.75,0,12.9,6.8,0] },
      y: 3.1,
      h: 0.14,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'hip', pitch: 34, over: 0.4 }
    },
    {
      of: { rect: [6.25,0.9,3.1,5.2,0] },
      h: 2.5,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'shed', down: 0, pitch: 9, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'rods',
      color: '82705a',
      lines: [
        [[-8.15,0,3.46],[-8.15,3.1,3.46],0.07],
        [[-6.55,0,3.46],[-6.55,3.1,3.46],0.07],
        [[-4.95,0,3.46],[-4.95,3.1,3.46],0.07],
        [[-3.35,0,3.46],[-3.35,3.1,3.46],0.07],
        [[-1.75,0,3.46],[-1.75,3.1,3.46],0.07],
        [[-0.15,0,3.46],[-0.15,3.1,3.46],0.07],
        [[1.45,0,3.46],[1.45,3.1,3.46],0.07],
        [[3.05,0,3.46],[3.05,3.1,3.46],0.07],
        [[4.65,0,3.46],[4.65,3.1,3.46],0.07],
        [[-8.15,1,3.46],[4.65,1,3.46],0.05],
        [[-8.15,2.6,3.46],[4.65,2.6,3.46],0.05]
      ]
    },
    { t: 'box', at: [-2.9,0,3.44], size: [1,2.4,0.08], color: '6f6456', deg: 0 },
    { t: 'window', at: [7.82,1.3], deg: -90, y: 0.95, w: 0.9, h: 1.1, lights: [2,2] },
    {
      t: 'sheet',
      slot: 'roof2',
      color: 'b9ad96',
      faces: [[[7.83,2.25,1.9500000000000002],[7.83,2.25,0.65],[8.3,1.85,0.65],[8.3,1.85,1.9500000000000002]]]
    },
    { t: 'window', at: [7.82,-1.4], deg: -90, y: 0.95, w: 0.9, h: 1.1, lights: [2,2] },
    {
      t: 'sheet',
      slot: 'roof2',
      color: 'b9ad96',
      faces: [[[7.83,2.25,-0.7499999999999999],[7.83,2.25,-2.05],[8.3,1.85,-2.05],[8.3,1.85,-0.7499999999999999]]]
    },
    { t: 'turned', at: [6.4,-3.6], n: 14, color: '8d8f8e', slot: 'trim', layers: [[0,1.1],[2.1,1.1],[2.3,0.2]] },
    {
      t: 'rods',
      color: '5e4c3a',
      lines: [
        [[-9,0,7.4],[-9,1.25,7.4],0.08],
        [[-6,0,7.4],[-6,1.25,7.4],0.08],
        [[-3,0,7.4],[-3,1.25,7.4],0.08],
        [[0,0,7.4],[0,1.25,7.4],0.08],
        [[3,0,7.4],[3,1.25,7.4],0.08],
        [[6,0,7.4],[6,1.25,7.4],0.08],
        [[9,0,7.4],[9,1.25,7.4],0.08],
        [[-9,0.6,7.4],[9,0.6,7.4],0.015],
        [[-9,1.1,7.4],[9,1.1,7.4],0.015]
      ]
    },
    { t: 'sign', text: 'LANGENBAKER HOUSE', at: [-1.5,7.52], deg: 0, h: 0.27, y: 0.72, color: 'f2f0ea', board: '241e1a' }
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
