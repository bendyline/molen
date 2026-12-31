// Mariano Procópio Museum: The Villa Ferreira Lage of the Mariano Procópio Museum: a pink brick Renaissance villa with a tall tower block at one side and flat corniced roofs, joined by a raised covered walk to a second brick house.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mariano_procopio_museum',
  title: 'Mariano Procópio Museum',
  anchor: [-43.3600678,-21.74616292],
  heading: -71.075,
  description: 'The Villa Ferreira Lage of the Mariano Procópio Museum: a pink brick Renaissance villa with a tall tower block at one side and flat corniced roofs, joined by a raised covered walk to a second brick house.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 17,
  ground: false,
  tone: { wall: 'c28a5e', trim: 'ddd2bc', base: '9a8c7a', roof: '8a8378', glass: '333d45', door: '4a3020' },
  mat: { wall: 'brick', roof: 'membrane', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[40.6,-15.7],[1.6,-15.7],[1.6,15.3],[40.6,15.3]] },
      h: 10.4,
      floors: [5.2,5.2],
      base: { h: 1.3, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      quoins: true,
      face: { style: 'palazzo', bay: 4.4, w: 1.4, h: 0.62, surround: 'flat' },
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { ring: [[41.2,3],[32,3],[32,15.6],[41.2,15.6]] },
      h: 17.4,
      floors: [5.2,5.2,3.5,3.5],
      y: 0.02,
      base: { h: 1.3, out: 0.12 },
      courses: [1,2,3],
      cornice: 'classical',
      corniceScale: 1.3,
      quoins: true,
      face: { style: 'arched', bay: 3.1, w: 1.2, h: 0.6 },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[44.8,-3.7],[40.6,-3.7],[40.6,3.1],[44.8,3.1]] },
      h: 5.2,
      y: 0.02,
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { ring: [[-20.4,-11.7],[-43.8,-11.7],[-43.8,5.2],[-20.4,5.2]] },
      h: 9,
      floors: 2,
      base: { h: 1, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      quoins: true,
      face: { style: 'arched', bay: 3.8, w: 1.4, h: 0.62 },
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { ring: [[-16,-4],[-20.4,-4],[-20.4,1.5],[-16,1.5]] },
      h: 5.4,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[1.6,-4],[-6,-4],[-6,1.5],[1.6,1.5]] },
      h: 5.4,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-6,-4],[-16,-4],[-16,1.5],[-6,1.5]] },
      y: 4.2,
      h: 1.2,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[1.6,-4],[-20.4,-4],[-20.4,1.5],[1.6,1.5]] },
      y: 8.4,
      h: 0.3,
      color: 'e8e4da',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'hip', pitch: 18, over: 0.4, color: 'e4e0d6' }
    }
  ],
  parts: [
    {
      t: 'rods',
      color: '4a5258',
      lines: [
        [[-19,5.4,1.2],[-19,8.4,1.2],0.11],
        [[-19,5.4,-3.7],[-19,8.4,-3.7],0.11],
        [[-16.2,5.4,1.2],[-16.2,8.4,1.2],0.11],
        [[-16.2,5.4,-3.7],[-16.2,8.4,-3.7],0.11],
        [[-13.4,5.4,1.2],[-13.4,8.4,1.2],0.11],
        [[-13.4,5.4,-3.7],[-13.4,8.4,-3.7],0.11],
        [[-10.600000000000001,5.4,1.2],[-10.600000000000001,8.4,1.2],0.11],
        [[-10.600000000000001,5.4,-3.7],[-10.600000000000001,8.4,-3.7],0.11],
        [[-7.800000000000001,5.4,1.2],[-7.800000000000001,8.4,1.2],0.11],
        [[-7.800000000000001,5.4,-3.7],[-7.800000000000001,8.4,-3.7],0.11],
        [[-5,5.4,1.2],[-5,8.4,1.2],0.11],
        [[-5,5.4,-3.7],[-5,8.4,-3.7],0.11],
        [[-2.200000000000003,5.4,1.2],[-2.200000000000003,8.4,1.2],0.11],
        [[-2.200000000000003,5.4,-3.7],[-2.200000000000003,8.4,-3.7],0.11],
        [[0.5999999999999979,5.4,1.2],[0.5999999999999979,8.4,1.2],0.11],
        [[0.5999999999999979,5.4,-3.7],[0.5999999999999979,8.4,-3.7],0.11]
      ]
    },
    { t: 'door', mass: 0, edge: 3, u: 0.6, w: 2, h: 3.6, head: 'round', surround: 'arch', steps: 3 },
    { t: 'balcony', mass: 0, edge: 3, u: 0.6, w: 5, depth: 1.1, y: 5.3, rail: 'ddd2bc' },
    { t: 'door', mass: 2, edge: 3, w: 1.6, h: 3, head: 'round', steps: 2 },
    {
      t: 'turned',
      at: [51,0],
      slot: 'trim',
      color: 'a8a498',
      layers: [[0,4],[0.6,4],[0.7,0.5],[2,0.3],[2.2,1.2],[2.4,0.2],[3.4,0.15]]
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
