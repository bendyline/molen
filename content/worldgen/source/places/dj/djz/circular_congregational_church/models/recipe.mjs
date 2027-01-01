// Circular Congregational Church: Circular Congregational Church in Charleston: a Romanesque red brick church with rounded apses under conical roofs, a gabled front with a rose window, a square crossing tower with corner pinnacles and a pyramid roof, and an octagonal stair turret.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'circular_congregational_church',
  title: 'Circular Congregational Church',
  anchor: [-79.93101812,32.77894216],
  heading: 86.42366563,
  description: 'Circular Congregational Church in Charleston: a Romanesque red brick church with rounded apses under conical roofs, a gabled front with a rose window, a square crossing tower with corner pinnacles and a pyramid roof, and an octagonal stair turret.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '9c5c46', trim: 'b98f74', roof: '6f7f78', base: '7c5446', glass: '2c3034', door: '8a2f24' },
  mat: { wall: 'brick', roof: 'metal_standing_seam', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [1.6,9,15.6,9.6,0] },
      h: 11.5,
      floors: [6,5.5],
      face: {
        style: 'arched',
        bay: 2.6,
        w: 0.95,
        h: 0.5,
        surround: 'arch',
        rows: { "0": { h: 0.55, w: 1.1 }, "1": { h: 0.6, w: 0.7, bay: 1.8 } }
      },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.3, gableColor: '9c5c46', verge: 'coped', gables: [0] }
    },
    {
      of: { rect: [0.2,0,25,11,0] },
      h: 11.5,
      floors: [6,5.5],
      face: {
        style: 'arched',
        bay: 2.6,
        w: 0.95,
        h: 0.5,
        surround: 'arch',
        rows: { "0": { h: 0.55, w: 1.1 }, "1": { h: 0.6, w: 0.7, bay: 1.8 } }
      },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 34, dir: 0, over: 0.3, gableColor: '9c5c46', verge: 'coped', gables: [] }
    },
    {
      of: { rect: [0.2,-3,11,13,0] },
      h: 11.5,
      floors: [6,5.5],
      face: {
        style: 'arched',
        bay: 2.6,
        w: 0.95,
        h: 0.5,
        surround: 'arch',
        rows: { "0": { h: 0.55, w: 1.1 }, "1": { h: 0.6, w: 0.7, bay: 1.8 } }
      },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.3, gableColor: '9c5c46', verge: 'coped', gables: [] }
    },
    {
      of: { apse: [-5.4,0,7.4,180,9,2] },
      h: 9,
      floors: [5,4],
      face: {
        style: 'arched',
        bay: 2.6,
        w: 0.95,
        h: 0.5,
        surround: 'arch',
        rows: { "0": { h: 0.55, w: 1.1 }, "1": { h: 0.6, w: 0.7, bay: 1.8 } }
      },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'spire', rise: 5, finial: 'ball' },
      y: 0.02
    },
    {
      of: { apse: [5.8,0,7.6,0,9,2] },
      h: 9,
      floors: [5,4],
      face: {
        style: 'arched',
        bay: 2.6,
        w: 0.95,
        h: 0.5,
        surround: 'arch',
        rows: { "0": { h: 0.55, w: 1.1 }, "1": { h: 0.6, w: 0.7, bay: 1.8 } }
      },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'spire', rise: 5, finial: 'ball' },
      y: 0.02
    },
    {
      of: { apse: [0.3,-5.6,7.4,270,9,2] },
      h: 9,
      floors: [5,4],
      face: {
        style: 'arched',
        bay: 2.6,
        w: 0.95,
        h: 0.5,
        surround: 'arch',
        rows: { "0": { h: 0.55, w: 1.1 }, "1": { h: 0.6, w: 0.7, bay: 1.8 } }
      },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'spire', rise: 5, finial: 'ball' },
      y: 0.02
    },
    {
      of: { rect: [0.2,0,9,9,0] },
      h: 21,
      floors: [13,3,5],
      face: { style: 'arched', bay: 2, w: 0.9, h: 0.7, rows: { "0": 'blank' } },
      courses: [2],
      cornice: 'corbel',
      corniceScale: 1.4,
      roof: { type: 'pyramid', rise: 6.5, finial: 'ball', color: '6a5248' },
      y: 0.02
    },
    {
      of: { circle: [10.2,11,2.7,8,22.5] },
      h: 15,
      floors: [5,4,3,3],
      face: { style: 'arched', bay: 1.5, w: 0.7, h: 0.55 },
      courses: [2,3],
      cornice: 'corbel',
      roof: { type: 'spire', rise: 3.6, color: '6a5248', finial: 'ball' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'turned', at: [-4.3,-4.5], n: 8, slot: 'trim', layers: [[14,0.9],[23,0.9],[23.2,1.15],[23.4,0.8],[25.6,0.05]] },
    { t: 'turned', at: [4.7,-4.5], n: 8, slot: 'trim', layers: [[14,0.9],[23,0.9],[23.2,1.15],[23.4,0.8],[25.6,0.05]] },
    { t: 'turned', at: [-4.3,4.5], n: 8, slot: 'trim', layers: [[14,0.9],[23,0.9],[23.2,1.15],[23.4,0.8],[25.6,0.05]] },
    { t: 'turned', at: [4.7,4.5], n: 8, slot: 'trim', layers: [[14,0.9],[23,0.9],[23.2,1.15],[23.4,0.8],[25.6,0.05]] },
    { t: 'rose', mass: 0, edge: 0, y: 8.6, r: 1.8, petals: 10 },
    { t: 'front', mass: 0, edge: 0, shape: 'triangle', w: 10, h: 3.2, thick: 0.5, finial: 'cross' },
    { t: 'door', mass: 0, edge: 0, x: 4, w: 2.4, h: 3.8, head: 'round', surround: 'arch' },
    { t: 'steps', mass: 0, edge: 0, x: 4, n: 3, w: 4, h: 0.8, out: 1.6 }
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
