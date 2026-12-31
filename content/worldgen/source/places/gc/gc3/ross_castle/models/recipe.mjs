// Ross Castle: Ross Castle on Lough Leane: a tall plain limestone tower house with narrow windows, stepped battlements and projecting defensive boxes, inside a bawn wall with round corner turrets, with a ruined range beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ross_castle',
  title: 'Ross Castle',
  anchor: [-9.5314965,52.0411707],
  heading: 5,
  description: 'Ross Castle on Lough Leane: a tall plain limestone tower house with narrow windows, stepped battlements and projecting defensive boxes, inside a bawn wall with round corner turrets, with a ruined range beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '8f8b80', base: '827e73', trim: 'a9a599', roof: '5b6066', glass: '23282a', door: '3b2f25' },
  mat: { wall: 'stone_drywall', roof: 'slate' },
  masses: [
    {
      of: { rect: [-9.3,-21.3,9.6,11,0] },
      h: 20,
      floors: 5,
      face: { style: 'slits', bay: 3.4, w: 0.45, h: 0.3, head: 'flat', edge: 0.8 },
      faces: { "0": { style: 'tudor', bay: 4, w: 0.75, h: 0.34, head: 'flat', edge: 0.8, lights: [2,1], trim: 'a9a599' } },
      base: false,
      cornice: 'none',
      y: 0.02,
      roof: { type: 'flat', parapet: 1.3, crenel: { w: 1.1, gap: 0.9, h: 0.9 } }
    },
    {
      of: { rect: [-9.3,-21.3,6.4,7.6,0] },
      y: 20,
      h: 1.2,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 48, dir: 0, over: 0.1, verge: 'coped' }
    }
  ],
  parts: [
    { t: 'prism', of: { rect: [-9.3,-21.3,10.5,11.9,0] }, h: 2.6, inset: 0.42, slot: 'wall', color: '8f8b80' },
    { t: 'box', at: [-13.05,21.3,-25.75], size: [2.3,1.2,2.3], color: '8f8b80', deg: 0 },
    { t: 'box', at: [-13.5,22.5,-26.2], size: [1.4,0.9,1.4], color: '8f8b80', deg: 0 },
    { t: 'box', at: [-13.8,23.4,-26.5], size: [0.75,0.8,0.75], color: '8f8b80', deg: 0 },
    { t: 'box', at: [-5.550000000000001,21.3,-25.75], size: [2.3,1.2,2.3], color: '8f8b80', deg: 0 },
    { t: 'box', at: [-5.1000000000000005,22.5,-26.2], size: [1.4,0.9,1.4], color: '8f8b80', deg: 0 },
    { t: 'box', at: [-4.800000000000001,23.4,-26.5], size: [0.75,0.8,0.75], color: '8f8b80', deg: 0 },
    { t: 'box', at: [-13.05,21.3,-16.85], size: [2.3,1.2,2.3], color: '8f8b80', deg: 0 },
    { t: 'box', at: [-13.5,22.5,-16.400000000000002], size: [1.4,0.9,1.4], color: '8f8b80', deg: 0 },
    { t: 'box', at: [-13.8,23.4,-16.1], size: [0.75,0.8,0.75], color: '8f8b80', deg: 0 },
    { t: 'box', at: [-5.550000000000001,21.3,-16.85], size: [2.3,1.2,2.3], color: '8f8b80', deg: 0 },
    { t: 'box', at: [-5.1000000000000005,22.5,-16.400000000000002], size: [1.4,0.9,1.4], color: '8f8b80', deg: 0 },
    { t: 'box', at: [-4.800000000000001,23.4,-16.1], size: [0.75,0.8,0.75], color: '8f8b80', deg: 0 },
    { t: 'box', at: [-4.1000000000000005,17.6,-21.3], size: [0.9,2.2,2.4], color: '827e73', deg: 0 },
    { t: 'box', at: [-9.3,17.6,-27.200000000000003], size: [2.4,2.2,0.9], color: '827e73', deg: 0 },
    { t: 'chimneys', at: [[-11.700000000000001,-20.3,25.6,1.1,0.8]] },
    {
      t: 'wall',
      path: [[-13.2,-15.2],[-13,19],[-6.3,19.1],[-6.4,-15.3]],
      h: [8.5,6,7,6],
      thick: 0.9,
      ragged: 0.2,
      step: 1.6,
      color: '827e73',
      holes: [
        { edge: 0, n: 8, bay: 3.8, sill: 1.2, w: 0.9, h: 1.5, head: 'flat' },
        { edge: 0, n: 8, bay: 3.8, sill: 4.2, w: 0.9, h: 1.3, head: 'flat' },
        { edge: 2, n: 8, bay: 3.8, sill: 1.2, w: 0.9, h: 1.5, head: 'flat' },
        { edge: 2, n: 8, bay: 3.8, sill: 4.2, w: 0.9, h: 1.3, head: 'flat' }
      ]
    },
    { t: 'turned', at: [13,-23], color: '8f8b80', layers: [[-0.4,4],[2,3.6],[8.4,3.45],[8.5,3.6],[8.9,3.6]] },
    {
      t: 'boxes',
      at: [[16.24,8.9,-22.54,0.95,0.9,0.55,-102.82],[15.69,8.9,-21.13,0.95,0.9,0.55,-128.48],[14.56,8.9,-20.12,0.95,0.9,0.55,-154.12],[13.1,8.9,-19.73,0.95,0.9,0.55,-180],[11.62,8.9,-20.04,0.95,0.9,0.55,154.12],[10.43,8.9,-20.98,0.95,0.9,0.55,128.48],[9.8,8.9,-22.35,0.95,0.9,0.55,102.82],[9.85,8.9,-23.86,0.95,0.9,0.55,77.18],[10.57,8.9,-25.19,0.95,0.9,0.55,51.52],[11.81,8.9,-26.06,0.95,0.9,0.55,25.88],[13.31,8.9,-26.27,0.95,0.9,0.55,0],[14.75,8.9,-25.78,0.95,0.9,0.55,-25.88],[15.82,8.9,-24.7,0.95,0.9,0.55,-51.52],[16.29,8.9,-23.25,0.95,0.9,0.55,-77.18]],
      color: '8f8b80',
      near: 1
    },
    { t: 'box', at: [16.55,4.6,-23], size: [0.25,0.7,0.45], color: '2b2a27', deg: 0, near: 2 },
    { t: 'box', at: [15.51,4.6,-20.49], size: [0.25,0.7,0.45], color: '2b2a27', deg: -45, near: 2 },
    { t: 'box', at: [15.51,4.6,-25.51], size: [0.25,0.7,0.45], color: '2b2a27', deg: 45, near: 2 },
    { t: 'turned', at: [13,17], color: '8f8b80', layers: [[-0.4,4],[2,3.6],[8.4,3.45],[8.5,3.6],[8.9,3.6]] },
    {
      t: 'boxes',
      at: [[16.24,8.9,17.46,0.95,0.9,0.55,-102.82],[15.69,8.9,18.87,0.95,0.9,0.55,-128.48],[14.56,8.9,19.88,0.95,0.9,0.55,-154.12],[13.1,8.9,20.27,0.95,0.9,0.55,-180],[11.62,8.9,19.96,0.95,0.9,0.55,154.12],[10.43,8.9,19.02,0.95,0.9,0.55,128.48],[9.8,8.9,17.65,0.95,0.9,0.55,102.82],[9.85,8.9,16.14,0.95,0.9,0.55,77.18],[10.57,8.9,14.81,0.95,0.9,0.55,51.52],[11.81,8.9,13.94,0.95,0.9,0.55,25.88],[13.31,8.9,13.73,0.95,0.9,0.55,0],[14.75,8.9,14.22,0.95,0.9,0.55,-25.88],[15.82,8.9,15.3,0.95,0.9,0.55,-51.52],[16.29,8.9,16.75,0.95,0.9,0.55,-77.18]],
      color: '8f8b80',
      near: 1
    },
    { t: 'box', at: [16.55,4.6,17], size: [0.25,0.7,0.45], color: '2b2a27', deg: 0, near: 2 },
    { t: 'box', at: [15.51,4.6,19.51], size: [0.25,0.7,0.45], color: '2b2a27', deg: -45, near: 2 },
    { t: 'box', at: [15.51,4.6,14.49], size: [0.25,0.7,0.45], color: '2b2a27', deg: 45, near: 2 },
    { t: 'wall', path: [[13,-19.5],[13,13.6]], h: 6, thick: 1.1, color: '8f8b80' },
    {
      t: 'boxes',
      at: [[13,5.95,-18.95,1.1,0.85,0.55,-90],[13,5.95,-17.15,1.1,0.85,0.55,-90],[13,5.95,-15.35,1.1,0.85,0.55,-90],[13,5.95,-13.55,1.1,0.85,0.55,-90],[13,5.95,-11.75,1.1,0.85,0.55,-90],[13,5.95,-9.95,1.1,0.85,0.55,-90],[13,5.95,-8.15,1.1,0.85,0.55,-90],[13,5.95,-6.35,1.1,0.85,0.55,-90],[13,5.95,-4.55,1.1,0.85,0.55,-90],[13,5.95,-2.75,1.1,0.85,0.55,-90],[13,5.95,-0.95,1.1,0.85,0.55,-90],[13,5.95,0.85,1.1,0.85,0.55,-90],[13,5.95,2.65,1.1,0.85,0.55,-90],[13,5.95,4.45,1.1,0.85,0.55,-90],[13,5.95,6.25,1.1,0.85,0.55,-90],[13,5.95,8.05,1.1,0.85,0.55,-90],[13,5.95,9.85,1.1,0.85,0.55,-90],[13,5.95,11.65,1.1,0.85,0.55,-90],[13,5.95,13.45,1.1,0.85,0.55,-90]],
      color: '8f8b80',
      near: 1
    },
    { t: 'wall', path: [[-4,-24.5],[9.6,-23.4]], h: 5, thick: 1.1, color: '8f8b80' },
    {
      t: 'boxes',
      at: [[-3.45,4.95,-24.46,1.1,0.85,0.55,-4.62],[-1.66,4.95,-24.31,1.1,0.85,0.55,-4.62],[0.14,4.95,-24.17,1.1,0.85,0.55,-4.62],[1.93,4.95,-24.02,1.1,0.85,0.55,-4.62],[3.72,4.95,-23.88,1.1,0.85,0.55,-4.62],[5.52,4.95,-23.73,1.1,0.85,0.55,-4.62],[7.31,4.95,-23.58,1.1,0.85,0.55,-4.62],[9.11,4.95,-23.44,1.1,0.85,0.55,-4.62]],
      color: '8f8b80',
      near: 1
    },
    { t: 'wall', path: [[-5.6,18],[9.6,17.6]], h: 5, thick: 1.1, color: '8f8b80' },
    {
      t: 'boxes',
      at: [[-5.05,4.95,17.99,1.1,0.85,0.55,1.51],[-3.25,4.95,17.94,1.1,0.85,0.55,1.51],[-1.45,4.95,17.89,1.1,0.85,0.55,1.51],[0.35,4.95,17.84,1.1,0.85,0.55,1.51],[2.15,4.95,17.8,1.1,0.85,0.55,1.51],[3.95,4.95,17.75,1.1,0.85,0.55,1.51],[5.75,4.95,17.7,1.1,0.85,0.55,1.51],[7.55,4.95,17.65,1.1,0.85,0.55,1.51],[9.34,4.95,17.61,1.1,0.85,0.55,1.51]],
      color: '8f8b80',
      near: 1
    },
    { t: 'door', at: [13.62,-1], deg: -90, w: 1.6, h: 2.5, head: 'round' }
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
