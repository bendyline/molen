// National Museum of the Azulejo: The National Tile Museum in the former Madre de Deus convent in Lisbon: low whitewashed ranges under clay tile roofs round a cloister, with the taller church along the street and its carved Manueline stone doorway.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_museum_of_the_azulejo',
  title: 'National Museum of the Azulejo',
  anchor: [-9.11375061,38.72465137],
  heading: -48.691,
  description: 'The National Tile Museum in the former Madre de Deus convent in Lisbon: low whitewashed ranges under clay tile roofs round a cloister, with the taller church along the street and its carved Manueline stone doorway.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-19.45,3.29],[-21.93,3.3],[-21.73,5.29],[21.82,5.79],[22,-4.6],[-19.4,-5.13]] },
    { ring: [[-19.14,-16.82],[-26.4,-16.97],[-26.88,3.3],[-19.45,3.29]] }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 2,
  tone: { wall: 'eee9da', trim: 'd9cdb4', roof: 'a8654a', base: 'bdb29c', glass: '303c44', door: '4a3020' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 11.6,
      floors: 1,
      face: 'blank',
      base: { h: 1, out: 0.12 },
      quoins: 'd9cdb4',
      cornice: 'classical',
      roof: { type: 'gable', pitch: 27, over: 0.35, dir: 0, gableColor: 'eee9da' }
    },
    {
      of: { rect: [-2.2,-35.8,33.2,4.6,0] },
      y: 0.02,
      h: 8.4,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.2, h: 0.6, lights: [2,3], surround: 'flat', frame: 'e8e2d2' },
      faces: { "0": { style: 'arched', bay: 2.8, w: 1.8, h: 0.76 } },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.35 }
    },
    {
      of: { rect: [-3,-7.2,32.6,4.4,0] },
      y: 0.02,
      h: 8.43,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.2, h: 0.6, lights: [2,3], surround: 'flat', frame: 'e8e2d2' },
      faces: { "2": { style: 'arched', bay: 2.8, w: 1.8, h: 0.76 } },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.35 }
    },
    {
      of: { rect: [-17.2,-21.6,4,24.1,0] },
      y: 0.02,
      h: 8.46,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.2, h: 0.6, lights: [2,3], surround: 'flat', frame: 'e8e2d2' },
      faces: { "1": { style: 'arched', bay: 2.8, w: 1.8, h: 0.76 } },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.35 }
    },
    {
      of: { rect: [11.6,-21.3,4.6,23.6,0] },
      y: 0.02,
      h: 8.49,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.2, h: 0.6, lights: [2,3], surround: 'flat', frame: 'e8e2d2' },
      faces: { "3": { style: 'arched', bay: 2.8, w: 1.8, h: 0.76 } },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.35 }
    },
    {
      of: 'plan:1',
      y: 0.02,
      h: 9.2,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.2, h: 0.6, lights: [2,3], surround: 'flat', frame: 'e8e2d2' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.35 }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 2, x: 5, y: 6.6, w: 1.5, h: 2.8, lights: [2,4], head: 'round', color: 'e4dccb' },
    { t: 'window', mass: 0, edge: 2, x: 11, y: 6.6, w: 1.5, h: 2.8, lights: [2,4], head: 'round', color: 'e4dccb' },
    { t: 'window', mass: 0, edge: 2, x: 28, y: 6.6, w: 1.5, h: 2.8, lights: [2,4], head: 'round', color: 'e4dccb' },
    { t: 'window', mass: 0, edge: 2, x: 34, y: 6.6, w: 1.5, h: 2.8, lights: [2,4], head: 'round', color: 'e4dccb' },
    { t: 'window', mass: 0, edge: 2, x: 39.5, y: 6.6, w: 1.5, h: 2.8, lights: [2,4], head: 'round', color: 'e4dccb' },
    { t: 'box', at: [-1.2,0,5.75], size: [6,7.2,0.3], color: 'ddd0b2' },
    { t: 'door', mass: 0, edge: 2, x: 20.5, w: 2.6, h: 4.4, head: 'round' },
    {
      t: 'rods',
      color: 'cdbd98',
      lines: [
        [[-3.9,0,6.1],[-3.9,7.4,6.1],0.18],
        [[-3.2,0,6.1],[-3.2,7.4,6.1],0.18],
        [[0.8,0,6.1],[0.8,7.4,6.1],0.18],
        [[1.5,0,6.1],[1.5,7.4,6.1],0.18],
        [[-3.2,4.4,6.1],[-2.6,6.2,6.1],0.16],
        [[-2.6,6.2,6.1],[-1.2,7.3,6.1],0.16],
        [[-1.2,7.3,6.1],[0.2,6.2,6.1],0.16],
        [[0.2,6.2,6.1],[0.8,4.4,6.1],0.16],
        [[-1.2,7.3,6.1],[-1.2,9,6.1],0.12]
      ]
    },
    { t: 'box', at: [-1.2,7.2,5.9], size: [6.3,0.35,0.5], color: 'd2c3a0' },
    { t: 'finial', at: [-3.9,6.1], y: 7.4, kind: 'ball', color: 'cdbd98' },
    { t: 'finial', at: [-3.2,6.1], y: 7.4, kind: 'ball', color: 'cdbd98' },
    { t: 'finial', at: [0.8,6.1], y: 7.4, kind: 'ball', color: 'cdbd98' },
    { t: 'finial', at: [1.5,6.1], y: 7.4, kind: 'ball', color: 'cdbd98' },
    { t: 'rods', color: 'b8a67e', lines: [[[-2.5,6.6,5.85],[-2.5,6.6,6.06],0.42]] },
    { t: 'rods', color: 'b8a67e', lines: [[[0.1,6.6,5.85],[0.1,6.6,6.06],0.42]] },
    { t: 'steps', mass: 0, edge: 2, x: 20.5, w: 6, n: 3, h: 0.45, out: 1.4 }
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
