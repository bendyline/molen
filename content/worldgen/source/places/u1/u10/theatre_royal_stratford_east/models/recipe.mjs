// Theatre Royal Stratford East: Victorian playhouse on Theatre Square: a buff brick front with a shaped parapet and two ball finials, a curved central bay, a black ground floor with a marquee of lights and tall white letters reading STRATFORD EAST; a modern glazed wing beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'theatre_royal_stratford_east',
  title: 'Theatre Royal Stratford East',
  anchor: [0.00087774,51.54255801],
  heading: -14.931,
  description: 'Victorian playhouse on Theatre Square: a buff brick front with a shaped parapet and two ball finials, a curved central bay, a black ground floor with a marquee of lights and tall white letters reading STRATFORD EAST; a modern glazed wing beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 12,
  tone: { wall: 'bca374', trim: 'cfc2a2', roof: '5a5652', base: '26262a', glass: '2a3038', door: '1c1c20' },
  mat: { wall: 'brick', roof: 'membrane', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [1,-2.5,24,28.6,0] },
      h: 11.4,
      floors: [4,3.7,3.7],
      face: { style: 'victorian', bay: 4, w: 1.1, h: 0.55 },
      faces: { "2": 'blank' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [0,7,16,13,0] },
      y: 11.4,
      h: 5.5,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', pitch: 22 }
    },
    {
      of: { rect: [18,-2.6,9.6,26,0] },
      h: 10.5,
      floors: 3,
      face: { style: 'curtain', bay: 2.4 },
      color: 'c9a653',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    },
    { of: { rect: [-15.8,5.6,9.4,18,0] }, h: 6.4, floors: 2, face: 'modern', cornice: 'band', roof: { type: 'flat' } }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 2,
      shape: [[0,1],[0.5,1],[0.56,0.72],[0.7,0.55],[0.72,0.4],[1,0.4]],
      w: 24,
      h: 4.4,
      y: 11.4,
      thick: 0.6,
      out: 0.1
    },
    {
      t: 'turned',
      at: [10.8,-16.75],
      slot: 'trim',
      layers: [[13.2,0.45],[15,0.45],[15.3,0.6],[15.8,0.35],[16.4,0.5],[16.9,0.1]]
    },
    {
      t: 'turned',
      at: [-9.3,-16.75],
      slot: 'trim',
      layers: [[13.2,0.45],[15,0.45],[15.3,0.6],[15.8,0.35],[16.4,0.5],[16.9,0.1]]
    },
    { t: 'boxes', slot: 'base', at: [[1,0,-16.95,24.2,4.2,0.3,0]] },
    { t: 'boxes', slot: 'trim', color: '17171a', at: [[1,4.2,-17.8,24.6,0.8,2.2,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'f4e2a0',
      near: 2,
      at: [[-10.7,4.28,-18.93,0.18,0.18,0.08,0],[-9.989999999999998,4.28,-18.93,0.18,0.18,0.08,0],[-9.28,4.28,-18.93,0.18,0.18,0.08,0],[-8.57,4.28,-18.93,0.18,0.18,0.08,0],[-7.859999999999999,4.28,-18.93,0.18,0.18,0.08,0],[-7.1499999999999995,4.28,-18.93,0.18,0.18,0.08,0],[-6.4399999999999995,4.28,-18.93,0.18,0.18,0.08,0],[-5.7299999999999995,4.28,-18.93,0.18,0.18,0.08,0],[-5.02,4.28,-18.93,0.18,0.18,0.08,0],[-4.31,4.28,-18.93,0.18,0.18,0.08,0],[-3.5999999999999996,4.28,-18.93,0.18,0.18,0.08,0],[-2.8899999999999997,4.28,-18.93,0.18,0.18,0.08,0],[-2.1799999999999997,4.28,-18.93,0.18,0.18,0.08,0],[-1.4699999999999989,4.28,-18.93,0.18,0.18,0.08,0],[-0.7599999999999998,4.28,-18.93,0.18,0.18,0.08,0],[-0.05000000000000071,4.28,-18.93,0.18,0.18,0.08,0],[0.6600000000000001,4.28,-18.93,0.18,0.18,0.08,0],[1.370000000000001,4.28,-18.93,0.18,0.18,0.08,0],[2.08,4.28,-18.93,0.18,0.18,0.08,0],[2.789999999999999,4.28,-18.93,0.18,0.18,0.08,0],[3.5,4.28,-18.93,0.18,0.18,0.08,0],[4.210000000000001,4.28,-18.93,0.18,0.18,0.08,0],[4.92,4.28,-18.93,0.18,0.18,0.08,0],[5.629999999999999,4.28,-18.93,0.18,0.18,0.08,0],[6.34,4.28,-18.93,0.18,0.18,0.08,0],[7.050000000000001,4.28,-18.93,0.18,0.18,0.08,0],[7.760000000000002,4.28,-18.93,0.18,0.18,0.08,0],[8.469999999999999,4.28,-18.93,0.18,0.18,0.08,0],[9.18,4.28,-18.93,0.18,0.18,0.08,0],[9.89,4.28,-18.93,0.18,0.18,0.08,0],[10.599999999999998,4.28,-18.93,0.18,0.18,0.08,0],[11.309999999999999,4.28,-18.93,0.18,0.18,0.08,0],[12.02,4.28,-18.93,0.18,0.18,0.08,0],[12.73,4.28,-18.93,0.18,0.18,0.08,0]]
    },
    {
      t: 'boxes',
      slot: 'glass',
      color: '3a3430',
      at: [[-8.5,0.1,-17.12,1.8,2.8,0.08,0],[-5,0.1,-17.12,1.8,2.8,0.08,0],[0.2,0.1,-17.12,1.8,2.8,0.08,0],[3.2,0.1,-17.12,1.8,2.8,0.08,0],[8.5,0.1,-17.12,1.8,2.8,0.08,0]]
    },
    { t: 'boxes', slot: 'trim', color: 'a82c28', at: [[-2.2,1.2,-17.14,0.9,1.6,0.06,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      at: [[1,10.4,-17.2,7.4,0.5,1.2,0],[1,12.9,-17.15,7.2,0.4,1,0],[1,8.9,-17.05,5.6,1,0.6,0],[1,8.2,-16.95,3.4,0.7,0.4,0]]
    },
    { t: 'boxes', slot: 'wall', color: 'd8ccb0', at: [[1,10.9,-17,6.6,2,0.6,0]] },
    {
      t: 'boxes',
      slot: 'glass',
      at: [[-1,11.15,-17.33,1.3,1.5,0.08,0],[1,11.15,-17.33,1.3,1.5,0.08,0],[3,11.15,-17.33,1.3,1.5,0.08,0]]
    },
    {
      t: 'rods',
      near: 2,
      color: '3a3a3c',
      lines: [
        [[-9,6.6,-16.9],[-9,6.6,-18.2],0.05],
        [[-3,6.6,-16.9],[-3,6.6,-18.2],0.05],
        [[3,6.6,-16.9],[3,6.6,-18.2],0.05],
        [[9,6.6,-16.9],[9,6.6,-18.2],0.05]
      ]
    },
    { t: 'sign', at: [1,-18.2], deg: 180, y: 5.7, h: 2.2, text: 'STRATFORD EAST', color: 'f4f2ea', w: 19, weight: 0.19 },
    {
      t: 'sign',
      at: [1,-17.45],
      deg: 180,
      y: 8.55,
      h: 0.55,
      text: 'THEATRE\nROYAL',
      color: 'e8c860',
      w: 5,
      board: 'a82c28'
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
