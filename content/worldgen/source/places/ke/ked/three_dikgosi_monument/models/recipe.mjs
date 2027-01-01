// Three Dikgosi Monument: The Three Dikgosi Monument in Gaborone: tall bronzes of Khama III, Sebele I and Bathoen I in suits on a pale granite base with a dark sloped panel in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'three_dikgosi_monument',
  title: 'Three Dikgosi Monument',
  anchor: [25.90737287,-24.64488972],
  heading: 0,
  description: 'The Three Dikgosi Monument in Gaborone: tall bronzes of Khama III, Sebele I and Bathoen I in suits on a pale granite base with a dark sloped panel in front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [
    { of: { rect: [0,-0.8,12,4.2,0] }, h: 2.9, floors: 1, face: 'blank', base: false, roof: { type: 'flat' } },
    { of: { rect: [-8.4,-0.4,4.8,3.4,0] }, h: 2.1, floors: 1, face: 'blank', base: false, roof: { type: 'flat' } },
    { of: { rect: [8.4,-0.4,4.8,3.4,0] }, h: 2.1, floors: 1, face: 'blank', base: false, roof: { type: 'flat' } },
    { of: { rect: [-10.2,1.9,1.4,4.4,0] }, h: 1.5, floors: 1, face: 'blank', base: false, roof: { type: 'flat' } },
    { of: { rect: [10.2,1.9,1.4,4.4,0] }, h: 1.5, floors: 1, face: 'blank', base: false, roof: { type: 'flat' } }
  ],
  ground: false,
  tone: { base: 'b9b6ac', trim: 'd2d0c8', wall: 'd2d0c8', roof: 'd2d0c8', metal: '3e4446' },
  mat: { base: 'stone_granite', trim: 'stone_granite', wall: 'stone_ashlar' },
  parts: [
    { t: 'sheet', slot: 'trim', color: '3e4446', faces: [[[-6,0.15,4.6],[6,0.15,4.6],[3.4,1.55,1.33],[-3.4,1.55,1.33]]] },
    { t: 'rods', lines: [[[-4,0.19,4.6],[-2.28,1.59,1.33],0.025]], color: '8b9496', near: 2 },
    { t: 'rods', lines: [[[-2,0.19,4.6],[-1.14,1.59,1.33],0.025]], color: '8b9496', near: 2 },
    { t: 'rods', lines: [[[0,0.19,4.6],[0,1.59,1.33],0.025]], color: '8b9496', near: 2 },
    { t: 'rods', lines: [[[2,0.19,4.6],[1.14,1.59,1.33],0.025]], color: '8b9496', near: 2 },
    { t: 'rods', lines: [[[4,0.19,4.6],[2.28,1.59,1.33],0.025]], color: '8b9496', near: 2 },
    {
      t: 'sculpt',
      at: [0,3],
      y: 0.82,
      h: 0.3,
      shapes: [
        { ball: [0,0.1,0], r: [0.9,0.1,0.55], k: 0.05, color: '8a6a42' },
        { limb: [[-1.3,0.1,0.25,0.1],[-0.4,0.14,0,0.14],[0.5,0.14,-0.1,0.12],[1.4,0.1,0.2,0.08]], k: 0.08, color: '8a6a42' },
        { ball: [0.1,0.16,-0.45], r: [0.35,0.1,0.25], k: 0.05, color: '8a6a42' }
      ],
      near: 1
    },
    { t: 'box', at: [-3.5,2.9,-0.2], size: [2.6,0.5,2.2], color: 'd2d0c8', slot: 'trim' },
    { t: 'box', at: [-3.5,3.4,-0.2], size: [1.8,0.14,1.5], color: '6f6a60', slot: 'trim' },
    { t: 'sign', at: [-3.5,1.34], y: 2.35, text: 'KHAMA III', h: 0.34, color: '6a4e3a', w: 2.7 },
    { t: 'box', at: [0,2.9,-0.2], size: [2.6,0.5,2.2], color: 'd2d0c8', slot: 'trim' },
    { t: 'box', at: [0,3.4,-0.2], size: [1.8,0.14,1.5], color: '6f6a60', slot: 'trim' },
    { t: 'sign', at: [0,1.34], y: 2.35, text: 'SEBELE I', h: 0.34, color: '6a4e3a', w: 2.7 },
    { t: 'box', at: [3.5,2.9,-0.2], size: [2.6,0.5,2.2], color: 'd2d0c8', slot: 'trim' },
    { t: 'box', at: [3.5,3.4,-0.2], size: [1.8,0.14,1.5], color: '6f6a60', slot: 'trim' },
    { t: 'sign', at: [3.5,1.34], y: 2.35, text: 'BATHOEN I', h: 0.34, color: '6a4e3a', w: 2.7 },
    {
      t: 'statue',
      at: [-3.5,-0.2],
      y: 3.54,
      h: 5.6,
      pedestal: [0,0],
      color: '6a4e3a',
      wear: 'suit',
      hair: 'short',
      detail: 1.6,
      arms: [[[0.18,0.62,0],[0.12,0.62,0.11],[0.09,0.635,0.125]],[[0.17,0.62,0],[0.19,0.47,0.05],[0.19,0.43,0.06]]],
      add: [
        { ball: [-0.2,0.425,0.08], r: [0.075,0.018,0.075], k: 0.004, color: '6a4e3a', turn: [0,0,60] },
        { ball: [-0.215,0.43,0.08], r: 0.035, k: 0.006, color: '6a4e3a' },
        { limb: [[0.15,0.64,0.07,0.035],[0.175,0.5,0.08,0.045],[0.17,0.38,0.06,0.025]], k: 0.015, color: '5a4232' }
      ]
    },
    {
      t: 'statue',
      at: [0,-0.2],
      y: 3.54,
      h: 5.2,
      pedestal: [0,0],
      color: '6a4e3a',
      wear: 'suit',
      hair: 'short',
      detail: 1.6,
      beard: true,
      arms: [
        [[0.19,0.64,0.01],[0.07,0.68,0.11],[0.04,0.69,0.115]],
        [[0.18,0.63,-0.02],[0.11,0.51,0.04],[0.085,0.49,0.045]]
      ]
    },
    {
      t: 'statue',
      at: [3.5,-0.2],
      y: 3.54,
      h: 5.3,
      pedestal: [0,0],
      color: '6a4e3a',
      wear: 'suit',
      hair: 'short',
      detail: 1.6,
      arms: [
        [[0.19,0.64,-0.05],[0.09,0.55,-0.12],[0.04,0.54,-0.12]],
        [[0.19,0.63,0.01],[0.21,0.53,0.09],[0.215,0.51,0.11]]
      ],
      add: [
        { ball: [0,0.6,0.012], r: [0.108,0.11,0.08], k: 0.05, color: '6a4e3a' },
        { limb: [[-0.215,0.5,0.12,0.009],[-0.235,0,0.15,0.009]], k: 0.002, color: '3c2e24' }
      ]
    },
    { t: 'box', at: [-14,0,5.5], size: [1.7,3.4,1], color: 'd2d0c8', slot: 'trim' },
    { t: 'box', at: [-14,3.4,5.5], size: [1.9,0.2,1.2], color: 'bcb9b0', slot: 'trim' },
    {
      t: 'sculpt',
      at: [-14,6.02],
      y: 2.1,
      h: 1,
      color: '8d5d3c',
      shapes: [
        { ball: [0,0.5,0], r: [0.5,0.5,0.09], k: 0.01, color: '8d5d3c' },
        { ball: [0,0.5,0.08], r: [0.22,0.27,0.06], k: 0.01, color: '74482e' }
      ],
      near: 1
    },
    { t: 'box', at: [14,0,5.5], size: [1.7,3.4,1], color: 'd2d0c8', slot: 'trim' },
    { t: 'box', at: [14,3.4,5.5], size: [1.9,0.2,1.2], color: 'bcb9b0', slot: 'trim' },
    {
      t: 'sculpt',
      at: [14,6.02],
      y: 2.1,
      h: 1,
      color: '8d5d3c',
      shapes: [
        { ball: [0,0.5,0], r: [0.5,0.5,0.09], k: 0.01, color: '8d5d3c' },
        { ball: [0,0.5,0.08], r: [0.22,0.27,0.06], k: 0.01, color: '74482e' }
      ],
      near: 1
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
