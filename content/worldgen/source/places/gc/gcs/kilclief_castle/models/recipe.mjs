// Kilclief Castle: Tower house of the early fifteenth century near the shore at Kilclief, County Down: a plain four-storey gray stone tower with two turrets on the entrance side, joined high up by an arch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kilclief_castle',
  title: 'Kilclief Castle',
  anchor: [-5.5451802,54.335504],
  heading: -0.252133,
  description: 'Tower house of the early fifteenth century near the shore at Kilclief, County Down: a plain four-storey gray stone tower with two turrets on the entrance side, joined high up by an arch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  tone: { wall: 'a39a89', roof: '77736b', trim: 'b3aa98', base: '948b7b', glass: '2b2f33', door: '4a3b2f' },
  mat: { wall: 'stone_drywall', roof: 'stone_granite', trim: 'stone_granite', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-0.875,0.04999999999999982,9.35,9.9,0] },
      h: 14.6,
      floors: 4,
      face: { style: 'slits', bay: 4.6, w: 0.4, h: 0.3 },
      faces: { "0": { style: 'slits', n: 2, w: 0.7, h: 0.36, rows: { "0": { w: 0.25, h: 0.28 } } }, "1": 'blank' },
      base: { h: 0.9, out: 0.28 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1.5, gap: 0.8, h: 0.9 } }
    },
    {
      of: { rect: [0,-3.575,11.1,2.6500000000000004,0] },
      h: 16.8,
      floors: 5,
      face: { style: 'slits', bay: 3.6, w: 0.35, h: 0.3 },
      base: { h: 0.9, out: 0.28 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1, gap: 0.7, h: 0.8 } }
    },
    {
      of: { rect: [3.3499999999999996,3.75,3.4999999999999996,2.5999999999999996,0] },
      h: 17.2,
      floors: 5,
      face: { style: 'slits', bay: 3.4, w: 0.35, h: 0.3 },
      base: { h: 0.9, out: 0.28 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1, gap: 0.7, h: 0.8 } }
    },
    { of: { rect: [4.574999999999999,0.10000000000000009,0.9500000000000002,5.2,0] }, h: 15.4, hidden: true },
    {
      of: { rect: [-1.6,0.9,5.6,6.2,0] },
      y: 14.6,
      h: 0.9,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 38, over: 0.1, verge: 'coped', slot: 'roof' }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 3,
      edge: 1,
      depth: 0,
      thick: 0.8,
      n: 1,
      h: 15.4,
      w: 4.5,
      open: 13.2,
      head: 'round',
      roof: 0,
      keystone: false
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'a39a89',
      at: [[4.65,15.4,-1.5,0.5,0.8,1],[4.65,15.4,0.1,0.5,0.8,1],[4.65,15.4,1.7,0.5,0.8,1]]
    },
    { t: 'door', mass: 0, edge: 1, u: 0.5, w: 1.2, h: 2.2, head: 'pointed', surround: 'arch' },
    { t: 'window', head: 'flat', mass: 0, edge: 1, u: 0.5, y: 5.2, w: 0.6, h: 1.5, lights: [1,1], trim: 'b3aa98' },
    { t: 'window', head: 'flat', mass: 0, edge: 1, u: 0.5, y: 9, w: 0.6, h: 1.5, lights: [1,1], trim: 'b3aa98' },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'a39a89',
      at: [[-5.2,18.4,-4.6,0.5,0.55,0.5],[-5.2,18.4,-2.6,0.5,0.55,0.5],[5.2,18.4,-4.6,0.5,0.55,0.5],[5.2,18.4,-2.6,0.5,0.55,0.5],[1.95,18.8,2.8,0.5,0.55,0.5],[1.95,18.8,4.7,0.5,0.55,0.5],[4.75,18.8,2.8,0.5,0.55,0.5],[4.75,18.8,4.7,0.5,0.55,0.5]]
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
