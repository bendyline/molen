// Teatro La Caridad: The white theatre on Parque Vidal in Santa Clara: a projecting centre with three porch arches, a great round-headed window over a balcony and a raised attic with the name, between two wings with balustrades.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'teatro_la_caridad',
  title: 'Teatro La Caridad',
  anchor: [-79.96572779,22.40744834],
  heading: 71.147,
  description: 'The white theatre on Parque Vidal in Santa Clara: a projecting centre with three porch arches, a great round-headed window over a balcony and a raised attic with the name, between two wings with balustrades.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'ece8de', trim: 'f8f6ee', base: '9a5a4c', roof: '9a8a7c', glass: '33403c', door: '2f4a40', roof2: 'a86a4c' },
  mat: { wall: 'plaster_lime', roof: 'membrane', roof2: 'tile_ceramic', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[19.4,-18],[8,-18],[8,18.2],[19.4,18.2]] },
      h: 13,
      floors: [5,4.6,3.4],
      face: {
        style: 'classical',
        bay: 3.4,
        w: 1.2,
        h: 0.55,
        surround: 'pediment',
        trim: 'f8f6ee',
        glass: '33403c',
        rows: { "0": { style: 'arched', bay: 3.4, w: 1.5, h: 0.72, sillAt: 0.04 }, "2": { style: 'georgian', w: 1, h: 0.45 } }
      },
      courses: [1,2],
      base: { h: 0.8, out: 0.15 },
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[8,-17.9],[-23.8,-17.9],[-23.8,18.2],[8,18.2]] },
      h: 9,
      floors: 2,
      face: { style: 'arched', bay: 4, w: 1.4 },
      cornice: 'band',
      roof: { type: 'gable', pitch: 11, dir: 0, over: 0.4 },
      slot: 'wall'
    },
    {
      of: { ring: [[24.1,-0.1],[16,-0.1],[16,10.9],[24.1,10.9]] },
      h: 15,
      floors: [5,6.6,3.4],
      face: 'blank',
      faces: {
        "0": { style: 'classical', bay: 3.4, w: 1.2, h: 0.55, surround: 'pediment', trim: 'f8f6ee', glass: '33403c' },
        "2": { style: 'classical', bay: 3.4, w: 1.2, h: 0.55, surround: 'pediment', trim: 'f8f6ee', glass: '33403c' }
      },
      courses: [1],
      base: { h: 0.8, out: 0.15 },
      cornice: 'classical',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: [0,2,3], y: 13.4, color: 'f8f6ee' },
    { t: 'door', mass: 2, edge: 3, x: 2.15, w: 2.5, h: 4.3, head: 'round', surround: 'arch', color: '8d8a82' },
    { t: 'door', mass: 2, edge: 3, x: 5.5, w: 2.5, h: 4.3, head: 'round', surround: 'arch', color: '22282a' },
    { t: 'door', mass: 2, edge: 3, x: 8.85, w: 2.5, h: 4.3, head: 'round', surround: 'arch', color: '8d8a82' },
    { t: 'window', mass: 2, edge: 3, y: 6, w: 3.3, h: 5.6, head: 'round' },
    { t: 'balcony', mass: 2, edge: 3, w: 8.4, depth: 1.2, y: 5.7, rail: '2a2e30' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'f8f6ee',
      at: [[24.26,5.6,0.5,0.35,6.6,0.5],[24.26,5.6,2.8000000000000003,0.35,6.6,0.5],[24.26,5.6,8,0.35,6.6,0.5],[24.26,5.6,10.3,0.35,6.6,0.5]]
    },
    { t: 'boxes', slot: 'wall', color: 'ece8de', at: [[23.650000000000002,15,5.4,0.9,1.9,9.4]] },
    { t: 'boxes', slot: 'trim', color: 'f8f6ee', at: [[23.650000000000002,16.9,5.4,1.1,0.3,9.8]] },
    { t: 'boxes', slot: 'wall', color: 'ece8de', at: [[23.650000000000002,17.2,5.4,0.8,1,4.6]] },
    { t: 'boxes', slot: 'trim', color: 'f8f6ee', at: [[23.650000000000002,18.2,5.4,0.9,0.7,1.6]] },
    { t: 'balcony', mass: 0, edge: 3, x: 4.5, w: 2, depth: 0.6, y: 5.4, rail: '2a2e30' },
    { t: 'balcony', mass: 0, edge: 3, x: 10.5, w: 2, depth: 0.6, y: 5.4, rail: '2a2e30' },
    { t: 'balcony', mass: 0, edge: 3, x: 14.7, w: 2, depth: 0.6, y: 5.4, rail: '2a2e30' },
    { t: 'balcony', mass: 0, edge: 3, x: 32, w: 2, depth: 0.6, y: 5.4, rail: '2a2e30' },
    { t: 'sign', at: [24.14,5.3], deg: -90, y: 15.6, h: 0.62, text: 'TEATRO LA CARIDAD', color: '4a4640', w: 8.4 }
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
