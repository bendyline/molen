// Museum of Salt and Pepper Shakers: The Salt and Pepper Shaker Museum in Gatlinburg: a long dark log building whose broad low gable carries white lettering on dark boards, with a timber porch, red flower boxes, a green door and red flags on the roof; a lower shop wing continues behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_salt_and_pepper_shakers',
  title: 'Museum of Salt and Pepper Shakers',
  anchor: [-83.502401,35.716244],
  heading: -2.777,
  description: 'The Salt and Pepper Shaker Museum in Gatlinburg: a long dark log building whose broad low gable carries white lettering on dark boards, with a timber porch, red flower boxes, a green door and red flags on the roof; a lower shop wing continues behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  clear: false,
  tone: { wall: '5c3e2c', trim: '7c563e', roof: '3c332e', base: '6a5a4c', glass: '30363a', door: '2f5a46' },
  mat: { wall: 'wood_log', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { ring: [[-0.1,-8],[17.6,-8],[17.6,8.1],[7.5,8.1],[7.5,10],[-5.4,10],[-5.4,8.1],[-0.1,8.1]] },
      h: 3.75,
      floors: 1,
      face: { style: 'cottage', bay: 4.2, w: 1.1, h: 0.4 },
      blank: [1],
      cornice: 'none',
      base: { h: 0.3 },
      roof: { type: 'none' }
    },
    {
      of: { ring: [[-0.1,-8],[17.6,-8],[17.6,8.1],[-0.1,8.1]] },
      y: 3.7,
      h: 0.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', rise: 4.6, dir: 0, over: 0.7, verge: 'board', gableColor: '4c3124' }
    },
    {
      of: { ring: [[-22,-8.4],[0.1,-8.05],[0.1,7.3],[-14.9,7.3],[-14.9,3.3],[-22,3.3]] },
      h: 3.4,
      floors: 1,
      face: { style: 'cottage', bay: 3.6, w: 1.2, h: 0.42 },
      cornice: 'none',
      base: { h: 0.3 },
      y: 0.02,
      roof: { type: 'none' }
    },
    {
      of: { ring: [[-22,-8.4],[0.1,-8.4],[0.1,7.3],[-14.9,7.3],[-14.9,3.3],[-22,3.3]] },
      y: 3.35,
      h: 0.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', rise: 3.1, dir: 0, over: 0.5, gableColor: '4c3124' }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'roof',
      color: '3c332e',
      faces: [
        [[7.6,4.6,8],[-5.5,4.6,8],[-5.7,3.6,10.5],[7.8,3.6,10.5]],
        [[7.8,3.48,10.5],[-5.7,3.48,10.5],[-5.5,4.48,8],[7.6,4.48,8]]
      ]
    },
    { t: 'box', at: [18.85,0,0], size: [2.5,0.25,16], color: '5a4636', deg: 0 },
    { t: 'box', at: [19.900000000000002,0.25,-7.8], size: [0.22,2.6,0.22], color: '6c4a36', deg: 0 },
    { t: 'box', at: [19.900000000000002,0.25,-5.199999999999999], size: [0.22,2.6,0.22], color: '6c4a36', deg: 0 },
    { t: 'box', at: [19.900000000000002,0.25,-2.5999999999999996], size: [0.22,2.6,0.22], color: '6c4a36', deg: 0 },
    { t: 'box', at: [19.900000000000002,0.25,8.881784197001252e-16], size: [0.22,2.6,0.22], color: '6c4a36', deg: 0 },
    { t: 'box', at: [19.900000000000002,0.25,2.6000000000000005], size: [0.22,2.6,0.22], color: '6c4a36', deg: 0 },
    { t: 'box', at: [19.900000000000002,0.25,5.2], size: [0.22,2.6,0.22], color: '6c4a36', deg: 0 },
    { t: 'box', at: [19.900000000000002,0.25,7.800000000000002], size: [0.22,2.6,0.22], color: '6c4a36', deg: 0 },
    {
      t: 'sheet',
      slot: 'roof',
      color: '3c332e',
      faces: [
        [[17.6,3.6,-8.2],[20.450000000000003,2.85,-8.2],[20.450000000000003,2.85,8.3],[17.6,3.6,8.3]],
        [[17.6,3.48,8.3],[20.450000000000003,2.73,8.3],[20.450000000000003,2.73,-8.2],[17.6,3.48,-8.2]]
      ]
    },
    { t: 'box', at: [20.3,2.65,0.05], size: [0.18,0.22,16.4], color: '4a3022', deg: 0 },
    { t: 'box', at: [19.900000000000002,1.05,5.2], size: [0.1,0.12,5], color: '6c4a36', deg: 0 },
    { t: 'box', at: [19.900000000000002,0.25,2.95], size: [0.07,0.85,0.07], color: '6c4a36', deg: 0, near: 2 },
    { t: 'box', at: [19.900000000000002,0.25,3.45], size: [0.07,0.85,0.07], color: '6c4a36', deg: 0, near: 2 },
    { t: 'box', at: [19.900000000000002,0.25,3.95], size: [0.07,0.85,0.07], color: '6c4a36', deg: 0, near: 2 },
    { t: 'box', at: [19.900000000000002,0.25,4.45], size: [0.07,0.85,0.07], color: '6c4a36', deg: 0, near: 2 },
    { t: 'box', at: [19.900000000000002,0.25,4.95], size: [0.07,0.85,0.07], color: '6c4a36', deg: 0, near: 2 },
    { t: 'box', at: [19.900000000000002,0.25,5.45], size: [0.07,0.85,0.07], color: '6c4a36', deg: 0, near: 2 },
    { t: 'box', at: [19.900000000000002,0.25,5.95], size: [0.07,0.85,0.07], color: '6c4a36', deg: 0, near: 2 },
    { t: 'box', at: [19.900000000000002,0.25,6.45], size: [0.07,0.85,0.07], color: '6c4a36', deg: 0, near: 2 },
    { t: 'box', at: [19.900000000000002,0.25,6.95], size: [0.07,0.85,0.07], color: '6c4a36', deg: 0, near: 2 },
    { t: 'box', at: [19.900000000000002,0.25,7.45], size: [0.07,0.85,0.07], color: '6c4a36', deg: 0, near: 2 },
    { t: 'box', at: [19.900000000000002,1.05,0], size: [0.1,0.12,4.8], color: '6c4a36', deg: 0 },
    { t: 'box', at: [19.900000000000002,0.25,-2.15], size: [0.07,0.85,0.07], color: '6c4a36', deg: 0, near: 2 },
    { t: 'box', at: [19.900000000000002,0.25,-1.65], size: [0.07,0.85,0.07], color: '6c4a36', deg: 0, near: 2 },
    { t: 'box', at: [19.900000000000002,0.25,-1.15], size: [0.07,0.85,0.07], color: '6c4a36', deg: 0, near: 2 },
    {
      t: 'box',
      at: [19.900000000000002,0.25,-0.6499999999999999],
      size: [0.07,0.85,0.07],
      color: '6c4a36',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [19.900000000000002,0.25,-0.1499999999999999],
      size: [0.07,0.85,0.07],
      color: '6c4a36',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [19.900000000000002,0.25,0.3500000000000001],
      size: [0.07,0.85,0.07],
      color: '6c4a36',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [19.900000000000002,0.25,0.8500000000000001],
      size: [0.07,0.85,0.07],
      color: '6c4a36',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [19.900000000000002,0.25,1.35], size: [0.07,0.85,0.07], color: '6c4a36', deg: 0, near: 2 },
    { t: 'box', at: [19.900000000000002,0.25,1.85], size: [0.07,0.85,0.07], color: '6c4a36', deg: 0, near: 2 },
    { t: 'box', at: [19.900000000000002,0.25,2.35], size: [0.07,0.85,0.07], color: '6c4a36', deg: 0, near: 2 },
    {
      t: 'sign',
      text: 'SALT & PEPPER SHAKERS',
      at: [20.48,1.6],
      deg: -90,
      y: 2.86,
      h: 0.92,
      color: 'efe9da',
      board: '211a18',
      w: 11.4
    },
    { t: 'sign', text: 'MUSEUM', at: [17.75,0], deg: -90, y: 6.5, h: 0.95, color: 'efe9da', board: '211a18' },
    {
      t: 'window',
      at: [17.630000000000003,-2.05],
      deg: -90,
      y: 4.35,
      w: 1.9,
      h: 1.65,
      head: 'flat',
      glass: 'c99aa6',
      frame: 'efe9da'
    },
    {
      t: 'window',
      at: [17.630000000000003,0],
      deg: -90,
      y: 4.35,
      w: 1.9,
      h: 1.1,
      head: 'flat',
      glass: 'c99aa6',
      frame: 'efe9da'
    },
    {
      t: 'window',
      at: [17.630000000000003,2.05],
      deg: -90,
      y: 4.35,
      w: 1.9,
      h: 1.65,
      head: 'flat',
      glass: 'c99aa6',
      frame: 'efe9da'
    },
    { t: 'sign', text: 'OF', at: [17.78,0], deg: -90, y: 5.62, h: 0.55, color: 'efe9da', board: '211a18' },
    { t: 'door', at: [17.64,-5.06], deg: -90, y: 0.25, w: 1.25, h: 2.3, color: '2f5a46' },
    { t: 'window', at: [17.630000000000003,-6.84], deg: -90, y: 1.1, w: 1.3, h: 1.2, head: 'flat' },
    { t: 'window', at: [17.630000000000003,-1.66], deg: -90, y: 1.1, w: 1.3, h: 1.2, head: 'flat' },
    { t: 'window', at: [17.630000000000003,2.71], deg: -90, y: 1.1, w: 1.3, h: 1.2, head: 'flat' },
    { t: 'window', at: [17.630000000000003,5.95], deg: -90, y: 1.1, w: 1.3, h: 1.2, head: 'flat' },
    {
      t: 'sign',
      text: 'OVER\n20,000\nPAIRS',
      at: [17.700000000000003,-3.28],
      deg: -90,
      y: 1,
      h: 0.28,
      color: 'b0283a',
      board: 'ece8e0'
    },
    { t: 'box', at: [17.700000000000003,1.1,-6.12], size: [0.08,1.2,0.7], color: 'ece8e0', deg: 0 },
    { t: 'box', at: [18.200000000000003,0.25,-0.69], size: [0.6,0.5,2.6], color: '8a6a4a', deg: 0 },
    { t: 'box', at: [17.92,0.75,-0.69], size: [0.1,0.55,2.6], color: '8a6a4a', deg: 0 },
    { t: 'box', at: [17.85,0.75,2.71], size: [0.4,0.32,1.6], color: '6a4430', deg: 0 },
    { t: 'box', at: [17.880000000000003,1.07,2.71], size: [0.34,0.24,1.4], color: 'c4302c', deg: 0 },
    { t: 'box', at: [17.85,0.75,5.95], size: [0.4,0.32,1.6], color: '6a4430', deg: 0 },
    { t: 'box', at: [17.880000000000003,1.07,5.95], size: [0.34,0.24,1.4], color: 'c4302c', deg: 0 },
    { t: 'box', at: [20.3,0,-5.87], size: [0.5,0.3,2.8], color: '5a4636', deg: 0 },
    { t: 'box', at: [20.3,0.3,-5.87], size: [0.42,0.22,2.6], color: 'c4302c', deg: 0 },
    { t: 'flag', at: [17.200000000000003,0], y: 8.3, h: 3.4, color: 'c82828' },
    { t: 'flag', at: [17.200000000000003,-5.1], y: 5.6, h: 3.6, color: 'c82828' },
    { t: 'flag', at: [17.200000000000003,5.1], y: 5.6, h: 3.6, color: 'c82828' }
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
