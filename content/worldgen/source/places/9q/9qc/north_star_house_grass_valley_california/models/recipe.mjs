// North Star House: The North Star House in Grass Valley, designed as a ranch house for a mine manager: a ground storey of rough river stone, a brown shingled upper storey, low hip roofs with deep eaves, porches on stone piers and brick chimneys around an entry court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'north_star_house_grass_valley_california',
  title: 'North Star House',
  anchor: [-121.07631366,39.19435565],
  heading: 0,
  description: 'The North Star House in Grass Valley, designed as a ranch house for a mine manager: a ground storey of rough river stone, a brown shingled upper storey, low hip roofs with deep eaves, porches on stone piers and brick chimneys around an entry court.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8c5034', trim: '6a4430', roof: '5e5048', base: '8e8a80', glass: '2c343a', door: '3a281c' },
  mat: { wall: 'wood_painted_shingle', roof: 'shingle_cedar', trim: 'wood_vertical', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-6.7,0.1,15,27.8,0] },
      h: 3.4,
      floors: 1,
      face: { style: 'cottage', bay: 3.6, w: 1.7, h: 0.55, surround: 'flat', frame: '3a2a20', trim: '5a3a28' },
      color: '8e8a80',
      slot: 'base',
      cornice: 'none',
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: { rect: [7.7,-8.3,13.8,10.8,0] },
      h: 3.4,
      floors: 1,
      face: { style: 'cottage', bay: 3.6, w: 1.7, h: 0.55, surround: 'flat', frame: '3a2a20', trim: '5a3a28' },
      color: '8e8a80',
      slot: 'base',
      cornice: 'none',
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: { rect: [5.6,9.4,9.6,9.4,0] },
      h: 3.4,
      floors: 1,
      face: { style: 'cottage', bay: 3.6, w: 1.7, h: 0.55, surround: 'flat', frame: '3a2a20', trim: '5a3a28' },
      color: '8e8a80',
      slot: 'base',
      cornice: 'none',
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: { rect: [-6.7,0.1,15,27.8,0] },
      y: 3.4,
      h: 2.8,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 3,
        w: 1.3,
        h: 0.5,
        surround: 'flat',
        frame: '3a2a20',
        trim: '5a3a28',
        rows: { "0": { style: 'cottage', w: 1.5, h: 0.5, bay: 3.6 } }
      },
      color: '8c5034',
      cornice: 'eaves',
      corniceColor: '3a2a20',
      roof: { type: 'hip', pitch: 24, over: 1.3 }
    },
    {
      of: { rect: [8,-8.3,13.4,11.4,0] },
      y: 3.4,
      h: 3.6,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 3,
        w: 1.3,
        h: 0.5,
        surround: 'flat',
        frame: '3a2a20',
        trim: '5a3a28',
        rows: { "0": { style: 'cottage', w: 1.5, h: 0.5, bay: 3.6 } }
      },
      color: '8c5034',
      cornice: 'eaves',
      corniceColor: '3a2a20',
      roof: { type: 'hip', pitch: 24, over: 1.3 }
    },
    {
      of: { rect: [5.6,9.4,9.6,9.4,0] },
      y: 3.4,
      h: 2.8,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 3,
        w: 1.3,
        h: 0.5,
        surround: 'flat',
        frame: '3a2a20',
        trim: '5a3a28',
        rows: { "0": { style: 'cottage', w: 1.5, h: 0.5, bay: 3.6 } }
      },
      color: '8c5034',
      cornice: 'eaves',
      corniceColor: '3a2a20',
      roof: { type: 'hip', pitch: 24, over: 1.3 }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 2,
      edge: 0,
      depth: 2.6,
      h: 3,
      bay: 3.2,
      r: 0.34,
      order: 'square',
      color: '8e8a80',
      slot: 'base',
      roofColor: '5e5048',
      rise: 0.7
    },
    {
      t: 'colonnade',
      mass: 0,
      edge: 0,
      depth: 2.6,
      h: 3,
      bay: 3.2,
      r: 0.34,
      order: 'square',
      color: '8e8a80',
      slot: 'base',
      roofColor: '5e5048',
      rise: 0.7
    },
    {
      t: 'colonnade',
      mass: 3,
      edge: 1,
      u0: 0,
      depth: 1.2,
      h: 2.3,
      bay: 2.6,
      r: 0.12,
      color: '5a3020',
      roof: 0,
      rail: 1,
      open: 0.25
    },
    { t: 'door', mass: 0, edge: 1, w: 1.6, h: 2.6 },
    { t: 'door', mass: 1, edge: 1, w: 2, h: 2.6 },
    { t: 'dormers', mass: 3, edge: 1, n: 2, w: 1.6, h: 0.9, roof: 'hip' },
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'a0503a',
      at: [[-7,3.4,-6,1.3,8.2,1],[-7,3.4,7,1.3,7.6,1],[8,3.4,-11,1.3,8.6,1.1]]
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
