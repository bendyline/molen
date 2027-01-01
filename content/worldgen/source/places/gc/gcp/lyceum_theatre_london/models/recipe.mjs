// Lyceum Theatre, London: The Lyceum Theatre in Wellington Street, London: a giant portico of six cream Corinthian columns and a pediment lettered Lyceum Theatre, the tall cream stage house behind and beside it, and a brick corner block of round arched windows under a slate mansard that also bears the name.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lyceum_theatre_london',
  title: 'Lyceum Theatre, London',
  anchor: [-0.1200422,51.5115126],
  heading: 58.325,
  description: 'The Lyceum Theatre in Wellington Street, London: a giant portico of six cream Corinthian columns and a pediment lettered Lyceum Theatre, the tall cream stage house behind and beside it, and a brick corner block of round arched windows under a slate mansard that also bears the name.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 4,
  tone: { wall: 'd9cdb0', trim: 'e8dfc6', roof: '4c5666', base: '8a8272', glass: '2b343c', door: '5a2a1c', wall2: 'a07050' },
  mat: { wall: 'stucco', wall2: 'brick', roof: 'slate' },
  masses: [
    {
      of: { rect: [8.049999999999999,-18.65,21.3,13.3,0] },
      h: 15.5,
      floors: [4.8,4,3.8,2.9],
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.3,
        h: 0.55,
        lights: [2,2],
        surround: 'pediment',
        trim: 'e8dfc6',
        rows: { "0": { style: 'arched', surround: 'none', w: 1.9, h: 0.7 }, "3": { surround: 'none', h: 0.5 } }
      },
      faces: { "0": 'blank' },
      courses: [1,3],
      cornice: 'classical',
      corniceScale: 1.4,
      dentils: true,
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [0.5,-2,36.2,20,0] },
      y: 0.02,
      h: 18,
      floors: 4,
      face: { style: 'georgian', bay: 4.4, w: 1.3, h: 0.55, lights: [2,2], surround: 'none', trim: 'e8dfc6' },
      courses: [3],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [0.20000000000000107,18.7,36.8,21.4,0] },
      y: 0.04,
      h: 23,
      floors: 5,
      face: { style: 'georgian', bay: 6, w: 1.3, h: 0.55, lights: [2,2], surround: 'none', trim: 'e8dfc6' },
      courses: [4],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { ring: [[-17.2,-18.6],[-2.6,-25.4],[-2.6,-12],[-17.6,-12]] },
      y: 0.06,
      h: 13,
      floors: [4.8,4.4,3.8],
      slot: 'wall2',
      face: {
        style: 'arched',
        bay: 2.9,
        w: 1.9,
        h: 0.76,
        sillAt: 0.08,
        surround: 'arch',
        trim: 'e8dfc6',
        rows: { "2": { h: 0.6, w: 1.2 } }
      },
      courses: [1,2],
      cornice: 'classical',
      corniceColor: 'e8dfc6',
      roof: { type: 'mansard', lower: 2, lowerRise: 4.2, deck: true, over: 0.1 }
    }
  ],
  parts: [
    {
      t: 'turned',
      near: 1,
      at: [0.9000000000000004,-29.6],
      color: 'd9cdb0',
      layers: [[0.4,0.65],[0.8680000000000001,0.5720000000000001],[0.92,0.52],[10.559999999999999,0.442]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0.9000000000000004,-29.6],
      color: 'e8dfc6',
      layers: [[10.559999999999999,0.442],[11.288,0.7020000000000001],[11.6,0.754]]
    },
    {
      t: 'turned',
      near: 1,
      at: [3.9000000000000004,-29.6],
      color: 'd9cdb0',
      layers: [[0.4,0.65],[0.8680000000000001,0.5720000000000001],[0.92,0.52],[10.559999999999999,0.442]]
    },
    {
      t: 'turned',
      near: 1,
      at: [3.9000000000000004,-29.6],
      color: 'e8dfc6',
      layers: [[10.559999999999999,0.442],[11.288,0.7020000000000001],[11.6,0.754]]
    },
    {
      t: 'turned',
      near: 1,
      at: [6.9,-29.6],
      color: 'd9cdb0',
      layers: [[0.4,0.65],[0.8680000000000001,0.5720000000000001],[0.92,0.52],[10.559999999999999,0.442]]
    },
    {
      t: 'turned',
      near: 1,
      at: [6.9,-29.6],
      color: 'e8dfc6',
      layers: [[10.559999999999999,0.442],[11.288,0.7020000000000001],[11.6,0.754]]
    },
    {
      t: 'turned',
      near: 1,
      at: [9.9,-29.6],
      color: 'd9cdb0',
      layers: [[0.4,0.65],[0.8680000000000001,0.5720000000000001],[0.92,0.52],[10.559999999999999,0.442]]
    },
    {
      t: 'turned',
      near: 1,
      at: [9.9,-29.6],
      color: 'e8dfc6',
      layers: [[10.559999999999999,0.442],[11.288,0.7020000000000001],[11.6,0.754]]
    },
    {
      t: 'turned',
      near: 1,
      at: [12.9,-29.6],
      color: 'd9cdb0',
      layers: [[0.4,0.65],[0.8680000000000001,0.5720000000000001],[0.92,0.52],[10.559999999999999,0.442]]
    },
    {
      t: 'turned',
      near: 1,
      at: [12.9,-29.6],
      color: 'e8dfc6',
      layers: [[10.559999999999999,0.442],[11.288,0.7020000000000001],[11.6,0.754]]
    },
    {
      t: 'turned',
      near: 1,
      at: [15.9,-29.6],
      color: 'd9cdb0',
      layers: [[0.4,0.65],[0.8680000000000001,0.5720000000000001],[0.92,0.52],[10.559999999999999,0.442]]
    },
    {
      t: 'turned',
      near: 1,
      at: [15.9,-29.6],
      color: 'e8dfc6',
      layers: [[10.559999999999999,0.442],[11.288,0.7020000000000001],[11.6,0.754]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0.9000000000000004,-27],
      color: 'd9cdb0',
      layers: [[0.4,0.65],[0.8680000000000001,0.5720000000000001],[0.92,0.52],[10.559999999999999,0.442]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0.9000000000000004,-27],
      color: 'e8dfc6',
      layers: [[10.559999999999999,0.442],[11.288,0.7020000000000001],[11.6,0.754]]
    },
    {
      t: 'turned',
      near: 1,
      at: [15.9,-27],
      color: 'd9cdb0',
      layers: [[0.4,0.65],[0.8680000000000001,0.5720000000000001],[0.92,0.52],[10.559999999999999,0.442]]
    },
    {
      t: 'turned',
      near: 1,
      at: [15.9,-27],
      color: 'e8dfc6',
      layers: [[10.559999999999999,0.442],[11.288,0.7020000000000001],[11.6,0.754]]
    },
    { t: 'box', at: [8.4,11.6,-27.3], size: [17,2,5.8], color: 'e8dfc6' },
    { t: 'box', at: [8.4,13.6,-27.3], size: [17.8,0.45,6.4], color: 'e8dfc6' },
    { t: 'box', at: [8.4,0,-27.6], size: [17.4,0.4,5.4], color: 'a8a090' },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'd9cdb0',
      faces: [
        [[-0.1999999999999993,14,-30.1],[17,14,-30.1],[8.4,17.4,-30.1]],
        [[-0.5,14,-30.3],[8.4,17.5,-30.3],[8.4,17.5,-24.6],[-0.5,14,-24.6]],
        [[17.3,14,-30.3],[8.4,17.5,-30.3],[8.4,17.5,-24.6],[17.3,14,-24.6]]
      ]
    },
    {
      t: 'rods',
      color: 'e8dfc6',
      lines: [[[-0.5,14.1,-30.3],[8.4,17.6,-30.3],0.25],[[17.3,14.1,-30.3],[8.4,17.6,-30.3],0.25]]
    },
    { t: 'sign', at: [8.4,-30.25], deg: 180, y: 12.1, h: 1, text: 'LYCEUM THEATRE', color: '7a5a20', w: 15 },
    { t: 'box', at: [2.4000000000000004,5.4,-29.6], size: [1.2,5,0.15], color: 'b9982f' },
    { t: 'box', at: [8.4,5.4,-29.6], size: [1.2,5,0.15], color: '9c2c20' },
    { t: 'box', at: [14.4,5.4,-29.6], size: [1.2,5,0.15], color: 'b9982f' },
    { t: 'door', mass: 0, edge: 2, x: 14.799999999999999, w: 2.2, h: 3.6, head: 'round' },
    { t: 'door', mass: 0, edge: 2, x: 10.299999999999999, w: 2.2, h: 3.6, head: 'round' },
    { t: 'door', mass: 0, edge: 2, x: 5.799999999999999, w: 2.2, h: 3.6, head: 'round' },
    {
      t: 'box',
      at: [-10.005551384804903,13.05,-22.226625032081117],
      size: [13,2.1,0.5],
      color: 'e8dfc6',
      deg: 155.0260890941166
    },
    {
      t: 'sign',
      at: [-10.153323323531769,-22.543900076994678],
      deg: 155.0260890941166,
      y: 13.6,
      h: 1.05,
      text: 'LYCEUM THEATRE',
      color: '6a4a2a',
      w: 12
    },
    {
      t: 'box',
      at: [-12.634401756945856,5.4,-21.002228968344234],
      size: [1.5,2.6,0.12],
      color: 'b9982f',
      deg: 155.0260890941166
    },
    {
      t: 'box',
      at: [-10.005551384804903,5.4,-22.226625032081117],
      size: [1.5,2.6,0.12],
      color: 'c0521e',
      deg: 155.0260890941166
    },
    {
      t: 'box',
      at: [-7.3767010126639505,5.4,-23.451021095818],
      size: [1.5,2.6,0.12],
      color: 'b9982f',
      deg: 155.0260890941166
    },
    { t: 'window', mass: 2, edge: 2, y: 17.5, w: 6, h: 3, head: 'round', surround: 'arch' }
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
