// Carleton Martello Tower: Carleton Martello Tower in Saint John: a broad, gently tapered drum of grey rubble stone with a projecting rim, a few small openings and a two-stage concrete observation post on top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'carleton_martello_tower',
  title: 'Carleton Martello Tower',
  anchor: [-66.07629349,45.25203263],
  heading: 90,
  description: 'Carleton Martello Tower in Saint John: a broad, gently tapered drum of grey rubble stone with a projecting rim, a few small openings and a two-stage concrete observation post on top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '8d8a84', trim: 'a29e95', roof: '55534e', base: '6e6a62' },
  mat: { wall: 'stone_drywall', trim: 'stone_granite', base: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    { t: 'turned', at: [0,0], slot: 'wall', color: '8d8a84', layers: [[-2,8.2],[0.4,7.85],[9.2,6.9]] },
    {
      t: 'turned',
      at: [0,0],
      slot: 'trim',
      color: 'a29e95',
      layers: [[9.2,6.95],[9.45,7.35],[10,7.3],[10.15,6.7],[10.2,0.05]]
    },
    {
      t: 'turned',
      at: [0.4,-0.3],
      slot: 'trim',
      color: '8f8b80',
      layers: [[10.1,4.3],[12.6,4.3],[12.65,4.6],[13,4.5],[13.05,0.05]]
    },
    { t: 'box', at: [-0.8,13,-0.8], size: [4.8,2.2,4.6], color: '8f8b80', deg: 0, slot: 'trim' },
    { t: 'box', at: [-0.8,15.2,-0.8], size: [5.3,0.3,5.1], color: '6c6961', deg: 0, slot: 'trim' },
    { t: 'box', at: [-2.38,11.4,3.0100000000000002], size: [0.9,0.55,0.25], deg: 40, color: '1f1d1a', slot: 'trim' },
    { t: 'box', at: [-0.7200000000000001,11.4,3.87], size: [0.9,0.55,0.25], deg: 15, color: '1f1d1a', slot: 'trim' },
    { t: 'box', at: [1.3,11.4,3.9300000000000006], size: [0.9,0.55,0.25], deg: -12, color: '1f1d1a', slot: 'trim' },
    { t: 'box', at: [3.06,11.4,3.1], size: [0.9,0.55,0.25], deg: -38, color: '1f1d1a', slot: 'trim' },
    { t: 'box', at: [-2.3,13.9,1.52], size: [1,0.5,0.12], color: '1f1d1a', deg: 0 },
    { t: 'box', at: [-0.8,13.9,1.52], size: [1,0.5,0.12], color: '1f1d1a', deg: 0 },
    { t: 'box', at: [0.7,13.9,1.52], size: [1,0.5,0.12], color: '1f1d1a', deg: 0 },
    { t: 'box', at: [-3.46,5.2,6.5], size: [0.8,1,0.4], deg: 28, color: '24221f', slot: 'trim' },
    { t: 'box', at: [4.92,5.2,5.47], size: [0.8,1,0.4], deg: -42, color: '24221f', slot: 'trim' },
    { t: 'box', at: [3.68,5.2,-6.37], size: [0.8,1,0.4], deg: -150, color: '24221f', slot: 'trim' },
    { t: 'box', at: [-4.34,3.2,-6.2], size: [0.6,0.8,0.4], deg: -215, color: '24221f', slot: 'trim' },
    { t: 'box', at: [-6.71,3,3.57], size: [1.3,2.3,0.4], deg: 62, color: '24221f', slot: 'trim' },
    { t: 'box', near: 1, at: [-9.71,0,5.16], size: [1.8,0.38,0.45], deg: 62, color: '6e6a62', slot: 'trim' },
    { t: 'box', near: 1, at: [-9.36,0,4.98], size: [1.8,0.76,0.45], deg: 62, color: '6e6a62', slot: 'trim' },
    {
      t: 'box',
      near: 1,
      at: [-9.01,0,4.79],
      size: [1.8,1.1400000000000001,0.45],
      deg: 62,
      color: '6e6a62',
      slot: 'trim'
    },
    { t: 'box', near: 1, at: [-8.65,0,4.6], size: [1.8,1.52,0.45], deg: 62, color: '6e6a62', slot: 'trim' },
    { t: 'box', near: 1, at: [-8.3,0,4.41], size: [1.8,1.9,0.45], deg: 62, color: '6e6a62', slot: 'trim' },
    {
      t: 'box',
      near: 1,
      at: [-7.95,0,4.23],
      size: [1.8,2.2800000000000002,0.45],
      deg: 62,
      color: '6e6a62',
      slot: 'trim'
    },
    { t: 'box', near: 1, at: [-7.59,0,4.04], size: [1.8,2.66,0.45], deg: 62, color: '6e6a62', slot: 'trim' },
    { t: 'box', near: 1, at: [-7.24,0,3.85], size: [1.8,3.04,0.45], deg: 62, color: '6e6a62', slot: 'trim' }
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
