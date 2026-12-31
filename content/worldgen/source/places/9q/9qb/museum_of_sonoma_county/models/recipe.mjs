// Museum of Sonoma County: The old Santa Rosa post office of 1910, now the county museum: pale yellow walls, a recessed porch of white columns above broad white stairs, a dark frieze and a low red tile roof with deep dark eaves.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_sonoma_county',
  title: 'Museum of Sonoma County',
  anchor: [-122.71841271,38.44187331],
  heading: -23.629,
  description: 'The old Santa Rosa post office of 1910, now the county museum: pale yellow walls, a recessed porch of white columns above broad white stairs, a dark frieze and a low red tile roof with deep dark eaves.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'e3cd94', trim: 'efe8d4', roof: '9b5540', base: 'cfc8b8', glass: '333c42', door: '5a3a26', wall2: '4f3b2c' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', wall2: 'wood_vertical' },
  masses: [
    {
      of: { rect: [-0.2,0.4,28,19,0] },
      h: 8.6,
      floors: 1,
      face: { style: 'palazzo', bay: 4.4, w: 1.7, h: 0.5, sillAt: 0.28, surround: 'hood' },
      base: { h: 1.8, out: 0.12, color: 'cfc8b8' },
      roof: { type: 'none' }
    },
    {
      of: { rect: [-6.9,12,2.8,4.2,0] },
      h: 8.6,
      floors: 1,
      y: 0.02,
      face: { style: 'palazzo', w: 1, h: 0.45, sillAt: 0.3 },
      base: { h: 1.8, out: 0.12, color: 'cfc8b8' },
      roof: { type: 'none' }
    },
    {
      of: { rect: [7.4,12,2.8,4.2,0] },
      h: 8.6,
      floors: 1,
      y: 0.02,
      face: { style: 'palazzo', w: 1, h: 0.45, sillAt: 0.3 },
      base: { h: 1.8, out: 0.12, color: 'cfc8b8' },
      roof: { type: 'none' }
    },
    {
      of: { rect: [0.25,11.95,11.5,4.1,0] },
      h: 1.8,
      floors: 1,
      y: 0.02,
      face: 'blank',
      slot: 'base',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.1,2,29.6,23.8,0] },
      y: 8.6,
      h: 1.3,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      base: false,
      cornice: 'eaves',
      corniceColor: '4f3b2c',
      roof: { type: 'hip', pitch: 17, over: 1.1, top: 12.4 }
    }
  ],
  parts: [
    { t: 'column', at: [-4.6,13.5], y: 1.8, h: 6.8, r: 0.38, order: 'corinthian' },
    { t: 'column', at: [-1.55,13.5], y: 1.8, h: 6.8, r: 0.38, order: 'corinthian' },
    { t: 'column', at: [2.05,13.5], y: 1.8, h: 6.8, r: 0.38, order: 'corinthian' },
    { t: 'column', at: [5.1,13.5], y: 1.8, h: 6.8, r: 0.38, order: 'corinthian' },
    { t: 'relief', mass: 4, edge: 0, y: 0.3, w: 12, h: 0.7, d: 0.06, color: 'e8dfc6' },
    { t: 'door', mass: 0, edge: 0, x: 10.799999999999999, y: 1.8, w: 1.7, h: 3.8 },
    { t: 'door', mass: 0, edge: 0, x: 14.2, y: 1.8, w: 1.7, h: 3.8 },
    { t: 'door', mass: 0, edge: 0, x: 17.599999999999998, y: 1.8, w: 1.7, h: 3.8 },
    { t: 'steps', mass: 3, edge: 0, n: 10, w: 11.5, h: 1.8, out: 3.6 }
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
