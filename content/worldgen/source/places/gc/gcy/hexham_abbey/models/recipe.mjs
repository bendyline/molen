// Hexham Abbey: Hexham Abbey: a golden-brown sandstone cross-shaped priory church with a squat crossing tower, an east front of tiered lancet windows between pointed turrets, and lower side aisles.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hexham_abbey',
  title: 'Hexham Abbey',
  anchor: [-2.1025422,54.97149566],
  heading: 93.17983012,
  description: 'Hexham Abbey: a golden-brown sandstone cross-shaped priory church with a squat crossing tower, an east front of tiered lancet windows between pointed turrets, and lower side aisles.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'bc9f74', trim: 'cdb48a', roof: '5d646c', base: '9c845f', glass: '2f3848', door: '48301f' },
  mat: { wall: 'stone_sandstone', roof: 'metal_standing_seam', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-3.5,-24.4,11,26.4,0] },
      h: 18,
      floors: [6,6,6],
      face: { style: 'lancet', bay: 4.4, w: 1.5, h: 0.62, sillAt: 0.2, frame: 'cdb48a' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.4, gableColor: 'bc9f74', verge: 'coped' }
    },
    {
      of: { rect: [-11.5,-24.2,5.2,25.8,0] },
      h: 9.4,
      floors: 1,
      face: { style: 'lancet', bay: 4.2, w: 1.5, h: 0.62, sillAt: 0.2, frame: 'cdb48a' },
      roof: { type: 'shed', down: 180, pitch: 24 }
    },
    {
      of: { rect: [4.5,-24.2,5.2,25.8,0] },
      h: 9.4,
      floors: 1,
      face: { style: 'lancet', bay: 4.2, w: 1.5, h: 0.62, sillAt: 0.2, frame: 'cdb48a' },
      roof: { type: 'shed', down: 0, pitch: 24 }
    },
    {
      of: { rect: [-21.3,-2.5,17.6,17,0] },
      h: 17,
      floors: [9,8],
      face: { style: 'lancet', bay: 4.4, w: 1.5, h: 0.62, sillAt: 0.2, frame: 'cdb48a', rows: { "1": { h: 0.6 } } },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 38, dir: 0, over: 0.4, gableColor: 'bc9f74', verge: 'coped' }
    },
    {
      of: { rect: [18.6,-3.7,23,14.6,0] },
      h: 16.8,
      floors: [9,7.8],
      face: { style: 'lancet', bay: 4.4, w: 1.5, h: 0.62, sillAt: 0.2, frame: 'cdb48a', rows: { "1": { h: 0.6 } } },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 38, dir: 0, over: 0.4, gableColor: 'bc9f74', verge: 'coped' }
    },
    {
      of: { rect: [-6.8,22.2,13,31.4,0] },
      h: 14.5,
      floors: [8,6.5],
      face: { style: 'lancet', bay: 4.4, w: 1.5, h: 0.62, sillAt: 0.2, frame: 'cdb48a', rows: { "1": { h: 0.6 } } },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.4, gableColor: 'bc9f74', verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-4.6,-3.6],
      w: 13,
      h: 31,
      stages: [3,1.2],
      belfry: { n: 3, w: 1.3, h: 0.66, head: 'pointed' },
      top: 'pyramid',
      topH: 3.5,
      topColor: '5d646c',
      pinnacles: true
    },
    { t: 'tower', at: [-9.3,-37.5], r: 1.2, n: 8, h: 22.5, belfry: false, top: 'spire', topH: 4.8, topColor: 'cdb48a' },
    { t: 'tower', at: [2.3,-37.5], r: 1.2, n: 8, h: 22.5, belfry: false, top: 'spire', topH: 4.8, topColor: 'cdb48a' },
    { t: 'tower', at: [-14,-37.2], r: 1, n: 8, h: 12.5, belfry: false, top: 'spire', topH: 4.8, topColor: 'cdb48a' },
    { t: 'tower', at: [7,-37.2], r: 1, n: 8, h: 12.5, belfry: false, top: 'spire', topH: 4.8, topColor: 'cdb48a' },
    { t: 'tower', at: [-29.8,-11], r: 1.1, n: 8, h: 19, belfry: false, top: 'spire', topH: 4.8, topColor: 'cdb48a' },
    { t: 'tower', at: [-29.8,6], r: 1.1, n: 8, h: 19, belfry: false, top: 'spire', topH: 4.8, topColor: 'cdb48a' },
    { t: 'window', mass: 0, edge: 2, y: 12.4, w: 1.6, h: 5.4, head: 'pointed' },
    { t: 'buttresses', mass: 0, edges: [2], n: 2, w: 0.8, d: 0.7, h: 17, pinnacle: 0 },
    { t: 'buttresses', mass: 3, edges: [3], n: 3, w: 1, d: 0.9, h: 15, pinnacle: 0 },
    { t: 'door', mass: 5, edge: 0, w: 2.6, h: 4.2, head: 'pointed' }
  ],
  bury: 0.94
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
