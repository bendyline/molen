// Archaeological Museum of Nemea: The Archaeological Museum of Ancient Nemea: a low white museum with red tile roofs, a long veranda of slim white posts above a flight of broad steps, and a taller pale yellow block at one side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'archaeological_museum_of_nemea',
  title: 'Archaeological Museum of Nemea',
  anchor: [22.71125644,37.80777331],
  heading: -16.557,
  description: 'The Archaeological Museum of Ancient Nemea: a low white museum with red tile roofs, a long veranda of slim white posts above a flight of broad steps, and a taller pale yellow block at one side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 3,
  tone: { wall: 'ecebe4', trim: 'f4f3ee', roof: 'a86a50', base: 'b4ac9e', glass: '2e3a42', door: '4a4a48' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [2.2,0.2,34,37.2,0] },
      h: 1.2,
      floors: 1,
      face: 'blank',
      color: 'b4ac9e',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.8,0.2,28,37,0] },
      y: 1.2,
      h: 3.6,
      floors: 1,
      face: { style: 'ribbon', h: 0.7 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [2.2,-11,33.5,15,0] },
      y: 1.22,
      h: 3.65,
      floors: 1,
      face: { style: 'modern', bay: 3.6, w: 1.8, h: 0.6 },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 19, over: 0.5 }
    },
    {
      of: { rect: [2.2,11.6,33.5,14,0] },
      y: 1.24,
      h: 3.65,
      floors: 1,
      face: { style: 'modern', bay: 3.6, w: 1.8, h: 0.6 },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 19, over: 0.5 }
    },
    {
      of: { rect: [-9,0.3,11,8.6,0] },
      y: 1.26,
      h: 3.65,
      floors: 1,
      face: { style: 'modern', bay: 3.6, w: 1.8, h: 0.6 },
      faces: {  },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 19, over: 0.5 }
    },
    {
      of: { rect: [10.8,0.3,16,8.6,0] },
      y: 1.28,
      h: 3.65,
      floors: 1,
      face: { style: 'modern', bay: 3.6, w: 1.8, h: 0.6 },
      faces: {  },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 19, over: 0.5 }
    },
    {
      of: { rect: [-10.5,-14.7,14.5,8.6,0] },
      y: 1.25,
      h: 6.6,
      floors: 2,
      color: 'e6d8ac',
      face: { style: 'modern', bay: 3.4, w: 1.4, h: 0.55 },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 21, over: 0.8 }
    }
  ],
  parts: [
    { t: 'veranda', mass: 1, edge: 3, depth: 3.4, h: 3.1, bay: 3.4, r: 0.12, order: 'square', roofColor: 'a86a50' },
    { t: 'door', mass: 1, edge: 3, u: 0.5, w: 3, h: 2.8 },
    { t: 'steps', mass: 0, edge: 3, u: 0.5, w: 14, n: 5, h: 1.2, out: 0.6 }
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
