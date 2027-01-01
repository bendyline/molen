// Sanggar Agung: Sanggar Agung in Surabaya: a red-brown timber temple hall under three tiers of green roofs with a gabled entrance porch, and behind it on the shore a red gateway with dragons crowned by a tall white statue of Guan Yin.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sanggar_agung',
  title: 'Sanggar Agung',
  anchor: [112.80230224,-7.24722375],
  heading: 73.30075577,
  description: 'Sanggar Agung in Surabaya: a red-brown timber temple hall under three tiers of green roofs with a gabled entrance porch, and behind it on the shore a red gateway with dragons crowned by a tall white statue of Guan Yin.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-4.88,13.52],[5.82,13.94],[5.9,10.57],[7.4,10.71],[7.37,6.68],[10.47,6.68],[10.53,11.65],[18.21,11.79],[18.61,-2.94],[8.2,-3.28],[8.11,-9.18],[5.67,-9.29],[5.73,-13.61],[-5.05,-13.75],[-5.02,-9.72],[-8.68,-9.89],[-8.97,-3.79],[-19.09,-4.05],[-19.26,5.8],[-18.33,5.77],[-18.36,11.02],[-12.17,11.02],[-12.22,6.05],[-9.51,6.25],[-9.68,9.92],[-4.71,9.85]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: '7a3a28', trim: 'b8402c', roof: '5f9a62', base: 'b88a78', glass: '2e241c', door: '3a2418', wall2: 'e8c060' },
  mat: { wall: 'wood_vertical', roof: 'tile_glazed', trim: 'wood_vertical' },
  masses: [
    {
      of: 'plan',
      h: 4.4,
      floors: 1,
      face: { style: 'shoji', bay: 3 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 20, over: 1.2, top: 7.4 }
    },
    {
      of: { rect: [0.2,-0.5,17,15,0] },
      y: 6.6,
      h: 2.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.4 },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 24, over: 1.8, top: 11.6 }
    },
    {
      of: { rect: [0.2,-0.5,9,8,0] },
      y: 11,
      h: 2,
      floors: 1,
      face: { style: 'shoji', bay: 2 },
      base: false,
      cornice: 'none',
      roof: { type: 'spire', rise: 5, over: 1.6, finial: 'spire' }
    },
    {
      of: { rect: [0.3,13.2,10,4,0] },
      h: 5,
      floors: 1,
      y: 0.02,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 38, dir: 90, over: 0.9 }
    }
  ],
  parts: [
    { t: 'door', mass: 3, edge: 0, w: 4.6, h: 4.4, head: 'pointed', color: '3a2418' },
    { t: 'column', at: [-4.4,15.7], h: 5, r: 0.3, color: 'b8402c' },
    { t: 'column', at: [4.4,15.7], h: 5, r: 0.3, color: 'b8402c' },
    {
      t: 'rods',
      color: 'b8402c',
      lines: [[[-5.6,4.8,16.15],[0.3,9.6,16.15],0.24],[[0.3,9.6,16.15],[6.2,4.8,16.15],0.24]]
    },
    { t: 'box', at: [-9,0,17], size: [1.6,2.6,1.6], color: 'a82c24' },
    { t: 'box', at: [9.6,0,17], size: [1.6,2.6,1.6], color: 'a82c24' },
    { t: 'box', at: [-8.4,0,-34], size: [0.9,5.6,0.9], color: 'a82c24' },
    { t: 'box', at: [-5.6,0,-34], size: [0.9,5.6,0.9], color: 'a82c24' },
    { t: 'box', at: [-4.199999999999999,0,-34], size: [0.9,8,0.9], color: 'a82c24' },
    { t: 'box', at: [4.199999999999999,0,-34], size: [0.9,8,0.9], color: 'a82c24' },
    { t: 'box', at: [5.6,0,-34], size: [0.9,5.6,0.9], color: 'a82c24' },
    { t: 'box', at: [8.4,0,-34], size: [0.9,5.6,0.9], color: 'a82c24' },
    { t: 'box', at: [0,8,-34], size: [9,0.9,2], color: '8c2c22' },
    { t: 'prism', of: { rect: [0,-34,9.6,2.6,0] }, y: 8.9, h: 1, inset: 0.9, color: '8c2c22', slot: 'trim' },
    { t: 'box', at: [-7.2,5.6,-34], size: [5.4,0.7,1.8], color: '8c2c22' },
    { t: 'box', at: [7.2,5.6,-34], size: [5.4,0.7,1.8], color: '8c2c22' },
    { t: 'statue', at: [0,-34], y: 9.8, h: 9, color: 'f2f0ea', pedestal: [0.8,1.4] },
    { t: 'statue', at: [-3.6,-34], y: 8.9, h: 3.6, color: 'e6e2da', pedestal: [0.6,0.8], near: 1 },
    { t: 'statue', at: [3.6,-34], y: 8.9, h: 3.6, color: 'e6e2da', pedestal: [0.6,0.8], near: 1 },
    { t: 'statue', at: [-9,-34], y: 6.3, h: 3, color: '6a5a4a', pedestal: [0.3,0.8], near: 1 },
    { t: 'statue', at: [-6,-34], y: 6.3, h: 3, color: '6a5a4a', pedestal: [0.3,0.8], near: 1 },
    { t: 'statue', at: [6,-34], y: 6.3, h: 3, color: '6a5a4a', pedestal: [0.3,0.8], near: 1 },
    { t: 'statue', at: [9,-34], y: 6.3, h: 3, color: '6a5a4a', pedestal: [0.3,0.8], near: 1 },
    {
      t: 'rods',
      near: 1,
      color: '3a3430',
      lines: [
        [[-14,0.4,-33.6],[-12,2.2,-33.6],0.55],
        [[-12,2.2,-33.6],[-9.5,0.7,-33.6],0.55],
        [[-9.5,0.7,-33.6],[-6,2.6,-33.6],0.55],
        [[-6,2.6,-33.6],[-3.6,1.6,-33.6],0.55],
        [[-3.6,1.6,-33.6],[-1.8,5.2,-33.4],0.5],
        [[-1.8,5.2,-33.4],[-2.8,6,-33.2],0.4]
      ]
    },
    {
      t: 'rods',
      near: 1,
      color: '3a3430',
      lines: [
        [[14,0.4,-33.6],[12,2.2,-33.6],0.55],
        [[12,2.2,-33.6],[9.5,0.7,-33.6],0.55],
        [[9.5,0.7,-33.6],[6,2.6,-33.6],0.55],
        [[6,2.6,-33.6],[3.6,1.6,-33.6],0.55],
        [[3.6,1.6,-33.6],[1.8,5.2,-33.4],0.5],
        [[1.8,5.2,-33.4],[2.8,6,-33.2],0.4]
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
