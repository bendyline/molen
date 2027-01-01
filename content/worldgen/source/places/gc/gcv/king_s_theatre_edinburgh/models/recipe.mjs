// King's Theatre, Edinburgh: The King's Theatre on Leven Street: a four-storey red sandstone front with a curved central gable, a great half-round window, a bowed oriel above it and a dark canopy.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'king_s_theatre_edinburgh',
  title: 'King\'s Theatre, Edinburgh',
  anchor: [-3.2028084,55.9419319],
  heading: 79.695,
  description: 'The King\'s Theatre on Leven Street: a four-storey red sandstone front with a curved central gable, a great half-round window, a bowed oriel above it and a dark canopy.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: '99604a', trim: 'b27c66', base: '7c4a3a', roof: '555a60', glass: '2c3238', door: '2e2220' },
  mat: { wall: 'stone_sandstone', roof: 'slate', base: 'stone_sandstone', trim: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[10.2,15],[-13.8,15],[-13.8,27],[10.2,27]] },
      h: 17,
      floors: [4.8,4.2,4.2,3.8],
      face: {
        style: 'classical',
        bay: 3.3,
        w: 1.3,
        h: 0.6,
        surround: 'pediment',
        trim: 'b5806a',
        frame: 'e8e2d8',
        glass: '2c3238',
        rows: { "0": { style: 'shop', bay: 4.6, w: 3 }, "3": { surround: 'flat', h: 0.55 } }
      },
      courses: [1,2,3],
      cornice: 'classical',
      corniceScale: 1.6,
      dentils: true,
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[9.2,-28.6],[-15,-28.6],[-15,15.4],[9.2,15.4]] },
      h: 13.5,
      floors: 3,
      face: { style: 'georgian', bay: 4, w: 1.2 },
      cornice: 'band',
      roof: { type: 'hip', pitch: 22, over: 0.3 }
    },
    {
      of: { ring: [[6,-28],[-13,-28],[-13,-12],[6,-12]] },
      y: 13.5,
      h: 8,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[3.7,23],[-7.3,23],[-7.3,27.6],[3.7,27.6]] },
      h: 17.6,
      floors: [4.8,4.2,4.2,4.4],
      face: 'blank',
      courses: [1,3],
      cornice: 'classical',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: [2,1,3], y: 17.3 },
    { t: 'front', mass: 3, edge: 2, shape: [[0,1],[0.3,0.95],[0.6,0.76],[0.85,0.45],[1,0.05]], h: 3.6, thick: 0.6 },
    { t: 'window', mass: 3, edge: 2, y: 4.9, w: 6.4, h: 3.5, head: 'round' },
    { t: 'bay', mass: 3, edge: 2, w: 4.2, depth: 1.1, y: 9, h: 7.6, shape: 'bow', floors: 2, roof: 'flat' },
    { t: 'balcony', mass: 3, edge: 2, w: 6.4, depth: 1.5, y: 9, color: 'b27c66', rail: 'b27c66' },
    {
      t: 'boxes',
      slot: 'glass',
      color: '2c3238',
      at: [[-3.05,9.8,28.62,0.8,2.3,0.1],[-3.05,13.6,28.62,0.8,2.3,0.1],[-1.8,9.8,28.76,0.8,2.3,0.1],[-1.8,13.6,28.76,0.8,2.3,0.1],[-0.55,9.8,28.62,0.8,2.3,0.1],[-0.55,13.6,28.62,0.8,2.3,0.1]]
    },
    { t: 'column', at: [-6.1,27.75], y: 9, h: 7.4, r: 0.34, order: 'ionic', color: 'b27c66' },
    { t: 'column', at: [2.5,27.75], y: 9, h: 7.4, r: 0.34, order: 'ionic', color: 'b27c66' },
    { t: 'canopy', mass: 3, edge: 2, w: 10, depth: 2.8, y: 3.4, thick: 1, color: '23242a' },
    { t: 'boxes', slot: 'trim', color: 'b8282e', at: [[-1.8,4.4,30.1,9,0.9,0.14]] },
    { t: 'door', mass: 3, edge: 2, w: 5.4, h: 3.1, head: 'flat' },
    { t: 'sign', at: [-1.8,30.23], deg: 0, y: 4.57, h: 0.55, text: 'KING\'S THEATRE', color: 'fbf4e0', w: 8.2 }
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
