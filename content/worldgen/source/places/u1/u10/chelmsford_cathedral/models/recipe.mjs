// Chelmsford Cathedral: Chelmsford Cathedral: a low Perpendicular church of flint and pale stone with a great east window, battlemented aisles and porch, and a battlemented west tower with corner pinnacles, an open lantern and a slim green needle spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chelmsford_cathedral',
  title: 'Chelmsford Cathedral',
  anchor: [0.4723435,51.735182],
  heading: 98,
  description: 'Chelmsford Cathedral: a low Perpendicular church of flint and pale stone with a great east window, battlemented aisles and porch, and a battlemented west tower with corner pinnacles, an open lantern and a slim green needle spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '968772', trim: 'cdbf9f', roof: '858d86', base: '7c7264', glass: '2c343c', door: '533a28' },
  mat: { wall: 'stone_drywall', roof: 'metal_standing_seam', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-0.1,4.2,9,22.4,0] },
      h: 11.8,
      floors: [7,4.8],
      face: { style: 'gothic', bay: 3.7, w: 1.7, h: 0.6, sillAt: 0.2, lights: [3,3], rows: { "0": 'blank' } },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 19, over: 0.2, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [-0.6,-16.6,8.8,20,0] },
      h: 11.6,
      floors: 1,
      face: { style: 'gothic', bay: 4.4, w: 2, h: 0.55, sillAt: 0.2, lights: [3,3] },
      faces: { "2": 'blank' },
      base: { h: 0.9, out: 0.18 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 33, over: 0.2, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [-10,8.2,11,29.6,0] },
      h: 6.8,
      floors: 1,
      face: { style: 'gothic', bay: 4, w: 2, h: 0.66, sillAt: 0.2, lights: [3,3] },
      base: { h: 0.9, out: 0.18 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.7, gap: 0.6, h: 0.45 }, coping: 'cdbf9f' }
    },
    {
      of: { rect: [6.8,7.4,4.8,30,0] },
      h: 7.2,
      floors: 1,
      face: { style: 'gothic', bay: 4, w: 2, h: 0.66, sillAt: 0.2, lights: [3,3] },
      base: { h: 0.9, out: 0.18 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.7, gap: 0.6, h: 0.45 }, coping: 'cdbf9f' }
    },
    {
      of: { rect: [6.3,-14.9,5,14.6,0] },
      h: 6.6,
      floors: 1,
      face: { style: 'gothic', bay: 3.6, w: 1.8, h: 0.62, sillAt: 0.2, lights: [3,3] },
      base: { h: 0.9, out: 0.18 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.7, gap: 0.6, h: 0.45 }, coping: 'cdbf9f' }
    },
    {
      of: { rect: [11.5,4.8,5.4,6.4,0] },
      h: 7.4,
      floors: [4,3.4],
      face: { style: 'gothic', bay: 2.6, w: 0.9, h: 0.55, sillAt: 0.2, lights: [3,3], rows: { "0": 'blank' } },
      base: { h: 0.7, out: 0.15 },
      cornice: 'band',
      corniceColor: 'cdbf9f',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.7, gap: 0.6, h: 0.45 }, coping: 'cdbf9f' }
    },
    {
      of: { rect: [-11.6,-11.6,13.4,10.6,0] },
      h: 8.4,
      floors: 1,
      face: { style: 'gothic', bay: 4.2, w: 1.8, h: 0.55, sillAt: 0.2, lights: [3,3] },
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.7, gap: 0.6, h: 0.45 }, coping: 'cdbf9f' }
    },
    {
      of: { rect: [-24.7,-11.2,13,10.4,0] },
      h: 7.4,
      floors: 2,
      face: { style: 'gothic', bay: 3, w: 1.1, h: 0.55 },
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.7, gap: 0.6, h: 0.45 }, coping: 'cdbf9f' }
    },
    {
      of: { rect: [-24.1,-19,15,5.2,0] },
      h: 5,
      floors: 1,
      face: { style: 'gothic', bay: 3, w: 1.1, h: 0.55 },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [0.2,19.2,8.8,8.8,0] },
      y: 0,
      h: 24.5,
      floors: [9,8,7.5],
      face: 'blank',
      faces: {
        "0": { style: 'gothic', bay: 3, w: 1.3, h: 0.62, n: 2, lights: [2,3], rows: { "0": 'blank', "1": { n: 1, w: 2.4 } } },
        "1": { style: 'gothic', bay: 3, w: 1.3, h: 0.62, n: 2, lights: [2,3], rows: { "0": 'blank', "1": 'blank' } },
        "2": { style: 'gothic', bay: 3, w: 1.3, h: 0.62, n: 2, lights: [2,3], rows: { "0": 'blank', "1": 'blank' } },
        "3": { style: 'gothic', bay: 3, w: 1.3, h: 0.62, n: 2, lights: [2,3], rows: { "0": 'blank', "1": 'blank' } }
      },
      courses: [1,2],
      cornice: 'corbel',
      base: { h: 1, out: 0.2 },
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.7, gap: 0.6, h: 0.45 }, coping: 'cdbf9f' }
    }
  ],
  parts: [
    { t: 'window', mass: 1, edge: 2, y: 2.4, w: 5.8, h: 8.8, head: 'pointed' },
    { t: 'door', mass: 9, edge: 0, w: 2.8, h: 4.2, head: 'pointed', hood: true },
    { t: 'door', mass: 5, edge: 1, w: 2, h: 3.2, head: 'pointed' },
    { t: 'buttresses', mass: 9, edges: [0,1,3], n: 2, w: 1.1, d: 0.9, h: 22 },
    { t: 'box', at: [-4.7,0,-26.9], size: [1,10,1.2], color: 'b7a98a', deg: 0 },
    { t: 'box', at: [3.5,0,-26.9], size: [1,10,1.2], color: 'b7a98a', deg: 0 },
    { t: 'buttresses', mass: 3, edges: [1], n: 6, w: 0.6, d: 0.7, h: 6.6, pinnacle: 0.8 },
    {
      t: 'turned',
      at: [-3.8999999999999995,15.1],
      layers: [[24.5,0.7],[27.4,0.6],[27.6,0.75],[30.6,0.05]],
      n: 8,
      color: 'cdbf9f'
    },
    { t: 'turned', at: [4.3,15.1], layers: [[24.5,0.7],[27.4,0.6],[27.6,0.75],[30.6,0.05]], n: 8, color: 'cdbf9f' },
    {
      t: 'turned',
      at: [-3.8999999999999995,23.299999999999997],
      layers: [[24.5,0.7],[27.4,0.6],[27.6,0.75],[30.6,0.05]],
      n: 8,
      color: 'cdbf9f'
    },
    {
      t: 'turned',
      at: [4.3,23.299999999999997],
      layers: [[24.5,0.7],[27.4,0.6],[27.6,0.75],[30.6,0.05]],
      n: 8,
      color: 'cdbf9f'
    },
    {
      t: 'turned',
      at: [0.2,19.2],
      layers: [[24.4,2.3],[28.8,2.3],[29.2,2.6],[29.6,2.1]],
      n: 8,
      deg: 22.5,
      color: 'c2b597'
    },
    { t: 'turned', at: [0.2,19.2], layers: [[25.4,2.36],[27.8,2.36]], n: 4, color: '34383a' },
    { t: 'turned', at: [0.2,19.2], layers: [[29.6,1.7],[33,0.9],[46,0.1]], n: 8, color: '5e9c82' },
    { t: 'finial', at: [0.2,19.2], y: 45.8, h: 2.4, kind: 'vane' }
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
