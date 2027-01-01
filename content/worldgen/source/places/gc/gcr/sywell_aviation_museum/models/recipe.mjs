// Sywell Aviation Museum: Sywell Aviation Museum: a row of pale green corrugated Nissen huts with half-round roofs, boxed side windows and a blue museum sign on the end wall, with a Hawker Hunter parked outside.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sywell_aviation_museum',
  title: 'Sywell Aviation Museum',
  anchor: [-0.78711443,52.30201107],
  heading: -53.344,
  description: 'Sywell Aviation Museum: a row of pale green corrugated Nissen huts with half-round roofs, boxed side windows and a blue museum sign on the end wall, with a Hawker Hunter parked outside.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: '9aa294', trim: 'e4e4dc', roof: '8d968a', base: '6e726a', glass: '303a40', door: '6f7d70' },
  mat: { wall: 'metal_painted', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-18.3,0.4,17.4,6.4,0] },
      h: 0.5,
      floors: 1,
      face: 'blank',
      roof: { type: 'barrel', rise: 2.9, dir: 0, over: 0.05, color: '8d968a', gableColor: '9aa294' }
    },
    {
      of: { rect: [0,0.4,17.4,6.4,0] },
      h: 0.5,
      floors: 1,
      face: 'blank',
      roof: { type: 'barrel', rise: 2.9, dir: 0, over: 0.05, color: '8d968a', gableColor: '9aa294' }
    },
    {
      of: { rect: [18.1,0.4,16.4,6.4,0] },
      h: 0.5,
      floors: 1,
      face: 'blank',
      roof: { type: 'barrel', rise: 2.9, dir: 0, over: 0.05, color: '8d968a', gableColor: '9aa294' }
    }
  ],
  parts: [
    { t: 'box', at: [-23,0.9,-2.45], size: [1.7,1.35,0.7], color: '8d968a', deg: 0, near: 1 },
    { t: 'box', at: [-23,1.05,-2.8200000000000003], size: [1.4,1,0.06], color: 'e4e4dc', deg: 0, near: 1 },
    { t: 'box', at: [-23,1.12,-2.87], size: [1.22,0.86,0.05], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [-23,0.9,3.25], size: [1.7,1.35,0.7], color: '8d968a', deg: 0, near: 1 },
    { t: 'box', at: [-23,1.05,3.62], size: [1.4,1,0.06], color: 'e4e4dc', deg: 0, near: 1 },
    { t: 'box', at: [-23,1.12,3.67], size: [1.22,0.86,0.05], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [-17,0.9,-2.45], size: [1.7,1.35,0.7], color: '8d968a', deg: 0, near: 1 },
    { t: 'box', at: [-17,1.05,-2.8200000000000003], size: [1.4,1,0.06], color: 'e4e4dc', deg: 0, near: 1 },
    { t: 'box', at: [-17,1.12,-2.87], size: [1.22,0.86,0.05], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [-17,0.9,3.25], size: [1.7,1.35,0.7], color: '8d968a', deg: 0, near: 1 },
    { t: 'box', at: [-17,1.05,3.62], size: [1.4,1,0.06], color: 'e4e4dc', deg: 0, near: 1 },
    { t: 'box', at: [-17,1.12,3.67], size: [1.22,0.86,0.05], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [-12,0.9,-2.45], size: [1.7,1.35,0.7], color: '8d968a', deg: 0, near: 1 },
    { t: 'box', at: [-12,1.05,-2.8200000000000003], size: [1.4,1,0.06], color: 'e4e4dc', deg: 0, near: 1 },
    { t: 'box', at: [-12,1.12,-2.87], size: [1.22,0.86,0.05], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [-12,0.9,3.25], size: [1.7,1.35,0.7], color: '8d968a', deg: 0, near: 1 },
    { t: 'box', at: [-12,1.05,3.62], size: [1.4,1,0.06], color: 'e4e4dc', deg: 0, near: 1 },
    { t: 'box', at: [-12,1.12,3.67], size: [1.22,0.86,0.05], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [-4.5,0.9,-2.45], size: [1.7,1.35,0.7], color: '8d968a', deg: 0, near: 1 },
    { t: 'box', at: [-4.5,1.05,-2.8200000000000003], size: [1.4,1,0.06], color: 'e4e4dc', deg: 0, near: 1 },
    { t: 'box', at: [-4.5,1.12,-2.87], size: [1.22,0.86,0.05], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [-4.5,0.9,3.25], size: [1.7,1.35,0.7], color: '8d968a', deg: 0, near: 1 },
    { t: 'box', at: [-4.5,1.05,3.62], size: [1.4,1,0.06], color: 'e4e4dc', deg: 0, near: 1 },
    { t: 'box', at: [-4.5,1.12,3.67], size: [1.22,0.86,0.05], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [2,0.9,-2.45], size: [1.7,1.35,0.7], color: '8d968a', deg: 0, near: 1 },
    { t: 'box', at: [2,1.05,-2.8200000000000003], size: [1.4,1,0.06], color: 'e4e4dc', deg: 0, near: 1 },
    { t: 'box', at: [2,1.12,-2.87], size: [1.22,0.86,0.05], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [2,0.9,3.25], size: [1.7,1.35,0.7], color: '8d968a', deg: 0, near: 1 },
    { t: 'box', at: [2,1.05,3.62], size: [1.4,1,0.06], color: 'e4e4dc', deg: 0, near: 1 },
    { t: 'box', at: [2,1.12,3.67], size: [1.22,0.86,0.05], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [13,0.9,-2.45], size: [1.7,1.35,0.7], color: '8d968a', deg: 0, near: 1 },
    { t: 'box', at: [13,1.05,-2.8200000000000003], size: [1.4,1,0.06], color: 'e4e4dc', deg: 0, near: 1 },
    { t: 'box', at: [13,1.12,-2.87], size: [1.22,0.86,0.05], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [13,0.9,3.25], size: [1.7,1.35,0.7], color: '8d968a', deg: 0, near: 1 },
    { t: 'box', at: [13,1.05,3.62], size: [1.4,1,0.06], color: 'e4e4dc', deg: 0, near: 1 },
    { t: 'box', at: [13,1.12,3.67], size: [1.22,0.86,0.05], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [20,0.9,-2.45], size: [1.7,1.35,0.7], color: '8d968a', deg: 0, near: 1 },
    { t: 'box', at: [20,1.05,-2.8200000000000003], size: [1.4,1,0.06], color: 'e4e4dc', deg: 0, near: 1 },
    { t: 'box', at: [20,1.12,-2.87], size: [1.22,0.86,0.05], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [20,0.9,3.25], size: [1.7,1.35,0.7], color: '8d968a', deg: 0, near: 1 },
    { t: 'box', at: [20,1.05,3.62], size: [1.4,1,0.06], color: 'e4e4dc', deg: 0, near: 1 },
    { t: 'box', at: [20,1.12,3.67], size: [1.22,0.86,0.05], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [-27.08,0,0.4], size: [0.14,2.3,1.5], color: '6f7d70', deg: 0, near: 1 },
    { t: 'box', at: [-27.1,2.45,0.4], size: [0.12,0.6,2.7], color: '2b4a9a', deg: 0, near: 1 },
    { t: 'box', at: [-27.19,2.65,0.4], size: [0.06,0.18,2.1], color: 'e8e8e2', deg: 0, near: 1 },
    { t: 'box', at: [-29.4,0,-2.48], size: [0.45,0.8,0.45], color: '8a857a', deg: 0, near: 2 },
    { t: 'box', at: [-29.4,0,0.4], size: [0.45,0.8,0.45], color: '8a857a', deg: 0, near: 2 },
    { t: 'box', at: [-29.4,0,3.28], size: [0.45,0.8,0.45], color: '8a857a', deg: 0, near: 2 },
    { t: 'rods', color: 'd0d0cc', lines: [[[-29,0,5.4],[-29,5.5,5.4],0.06]], slot: 'trim', near: 2 },
    { t: 'rods', color: '1c1e22', lines: [[[-1,2,-11],[-2.96,2,-11],0.54]], slot: 'trim', near: 1 },
    { t: 'rods', color: '9aa0a0', lines: [[[-2.8200000000000003,2,-11],[-9.68,2,-11],0.75]], slot: 'trim' },
    { t: 'rods', color: '9aa0a0', lines: [[[-9.54,2,-11],[-11.780000000000001,2,-11],0.645]], slot: 'trim', near: 1 },
    { t: 'rods', color: '9aa0a0', lines: [[[-11.64,2,-11],[-13.32,2,-11],0.46499999999999997]], slot: 'trim', near: 1 },
    { t: 'rods', color: '9aa0a0', lines: [[[-13.18,2,-11],[-14.3,2,-11],0.27]], slot: 'trim', near: 1 },
    { t: 'rods', color: '1c1e22', lines: [[[-14.16,2,-11],[-15,2,-11],0.09]], slot: 'trim', near: 1 },
    { t: 'rods', color: '39444c', lines: [[[-10.38,2.5625,-11],[-12.2,2.5625,-11],0.3375]], slot: 'trim', near: 1 },
    {
      t: 'sheet',
      faces: [
        [[-8.84,2,-10.4],[-5.899999999999999,2,-5.9],[-4.3599999999999985,2,-5.9],[-5.76,2,-10.4]],
        [[-2.96,2.1,-10.55],[-1.4199999999999997,2.1,-8.552],[-0.7199999999999994,2.1,-8.552000000000001],[-1,2.1,-10.55]],
        [[-8.84,2,-11.6],[-5.9,2,-16.1],[-4.36,2,-16.1],[-5.76,2,-11.6]],
        [[-2.96,2.1,-11.45],[-1.4200000000000002,2.1,-13.448],[-0.7200000000000001,2.1,-13.448000000000002],[-1,2.1,-11.45]]
      ],
      color: '7d8880',
      slot: 'trim'
    },
    {
      t: 'sheet',
      faces: [
        [[-3.8,2.525,-11],[-1.5599999999999996,4.85,-11],[-0.5800000000000001,4.85,-11.000000000000002],[-1,2.45,-11]]
      ],
      color: '7d8880',
      slot: 'trim'
    },
    {
      t: 'rods',
      color: '303236',
      lines: [
        [[-11.08,1.25,-11],[-11.08,0,-11],0.12],
        [[-6.6,1.55,-9.6],[-6.6,0,-9.6],0.16],
        [[-6.6,1.55,-12.4],[-6.6,0,-12.4],0.16]
      ],
      slot: 'trim',
      near: 1
    },
    { t: 'box', at: [-12.6,1.7,-10.2], size: [1.6,0.7,0.08], color: 'b8342c', deg: 0, near: 1 },
    { t: 'box', at: [-12.6,1.7,-11.8], size: [1.6,0.7,0.08], color: 'b8342c', deg: 0, near: 1 }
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
