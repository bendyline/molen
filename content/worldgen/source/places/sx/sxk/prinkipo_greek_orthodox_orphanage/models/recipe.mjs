// Prinkipo Greek Orthodox Orphanage: The old Greek orphanage on Büyükada: a very large weathered timber building of five and six storeys, dense with small windows, with many projecting pavilions under low red hip roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'prinkipo_greek_orthodox_orphanage',
  title: 'Prinkipo Greek Orthodox Orphanage',
  anchor: [29.12305703,40.86103442],
  heading: -50.194,
  description: 'The old Greek orphanage on Büyükada: a very large weathered timber building of five and six storeys, dense with small windows, with many projecting pavilions under low red hip roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '74645a', trim: '8d7f70', roof: '9a5a45', base: 'bfae8e', glass: '24221f', door: '5a3a2a' },
  mat: { wall: 'wood_vertical', roof: 'tile_ceramic', trim: 'wood_vertical', base: 'stone_ashlar' },
  masses: [
    {
      of: { ring: [[-53,13.4],[54,13.4],[54,-6.8],[-53,-6.8]] },
      h: 17,
      floors: [4,3.3,3.3,3.3,3.1],
      face: {
        style: 'georgian',
        bay: 2.5,
        w: 1.15,
        h: 0.62,
        lights: [2,3],
        surround: 'flat',
        trim: '8d7f70',
        frame: 'b9ad98',
        glass: '24221f'
      },
      courses: true,
      cornice: 'eaves',
      corniceColor: '5d5048',
      roof: { type: 'hip', pitch: 20, over: 1.1 },
      base: { h: 1.4 }
    },
    {
      of: { ring: [[-10.6,-4],[9.6,-4],[9.6,-19.4],[-10.6,-19.4]] },
      h: 21,
      floors: [4,3.4,3.4,3.4,3.4,3.4],
      face: {
        style: 'georgian',
        bay: 2.5,
        w: 1.15,
        h: 0.62,
        lights: [2,3],
        surround: 'flat',
        trim: '8d7f70',
        frame: 'b9ad98',
        glass: '24221f'
      },
      courses: true,
      cornice: 'eaves',
      corniceColor: '5d5048',
      roof: { type: 'hip', pitch: 20, over: 1.1 },
      y: 0.02
    },
    {
      of: { ring: [[-26.4,-4],[-18.3,-4],[-18.3,-14],[-26.4,-14]] },
      h: 19,
      floors: [4,3,3,3,3,3],
      face: {
        style: 'georgian',
        bay: 2.5,
        w: 1.15,
        h: 0.62,
        lights: [2,3],
        surround: 'flat',
        trim: '8d7f70',
        frame: 'b9ad98',
        glass: '24221f'
      },
      courses: true,
      cornice: 'eaves',
      corniceColor: '5d5048',
      roof: { type: 'hip', pitch: 20, over: 1.1 },
      y: 0.02
    },
    {
      of: { ring: [[-42.2,-4],[-35.3,-4],[-35.3,-12.6],[-42.2,-12.6]] },
      h: 19,
      floors: [4,3,3,3,3,3],
      face: {
        style: 'georgian',
        bay: 2.5,
        w: 1.15,
        h: 0.62,
        lights: [2,3],
        surround: 'flat',
        trim: '8d7f70',
        frame: 'b9ad98',
        glass: '24221f'
      },
      courses: true,
      cornice: 'eaves',
      corniceColor: '5d5048',
      roof: { type: 'hip', pitch: 20, over: 1.1 },
      y: 0.02
    },
    {
      of: { ring: [[-53.4,0],[-45.5,0],[-45.5,-13.8],[-53.4,-13.8]] },
      h: 21.5,
      floors: [4,3.5,3.5,3.5,3.5,3.5],
      face: {
        style: 'georgian',
        bay: 2.5,
        w: 1.15,
        h: 0.62,
        lights: [2,3],
        surround: 'flat',
        trim: '8d7f70',
        frame: 'b9ad98',
        glass: '24221f'
      },
      courses: true,
      cornice: 'eaves',
      corniceColor: '5d5048',
      roof: { type: 'hip', pitch: 20, over: 1.1 },
      y: 0.02
    },
    {
      of: { ring: [[34.5,-4],[39,-4],[39,-13],[34.5,-13]] },
      h: 18,
      floors: [4,3.5,3.5,3.5,3.5],
      face: {
        style: 'georgian',
        bay: 2.5,
        w: 1.15,
        h: 0.62,
        lights: [2,3],
        surround: 'flat',
        trim: '8d7f70',
        frame: 'b9ad98',
        glass: '24221f'
      },
      courses: true,
      cornice: 'eaves',
      corniceColor: '5d5048',
      roof: { type: 'hip', pitch: 20, over: 1.1 },
      y: 0.02
    },
    {
      of: { ring: [[39,0],[54,0],[54,-14],[39,-14]] },
      h: 21,
      floors: [4,3.4,3.4,3.4,3.4,3.4],
      face: {
        style: 'georgian',
        bay: 2.5,
        w: 1.15,
        h: 0.62,
        lights: [2,3],
        surround: 'flat',
        trim: '8d7f70',
        frame: 'b9ad98',
        glass: '24221f'
      },
      courses: true,
      cornice: 'eaves',
      corniceColor: '5d5048',
      roof: { type: 'hip', pitch: 20, over: 1.1 },
      y: 0.02
    },
    {
      of: { ring: [[-53.7,19.4],[-35.6,19.4],[-35.6,6],[-53.7,6]] },
      h: 20,
      floors: [4,3.2,3.2,3.2,3.2,3.2],
      face: {
        style: 'georgian',
        bay: 2.5,
        w: 1.15,
        h: 0.62,
        lights: [2,3],
        surround: 'flat',
        trim: '8d7f70',
        frame: 'b9ad98',
        glass: '24221f'
      },
      courses: true,
      cornice: 'eaves',
      corniceColor: '5d5048',
      roof: { type: 'hip', pitch: 20, over: 1.1 },
      y: 0.02
    },
    {
      of: { ring: [[-3.2,17.8],[8.4,17.8],[8.4,8],[-3.2,8]] },
      h: 21,
      floors: [4,3.4,3.4,3.4,3.4,3.4],
      face: {
        style: 'georgian',
        bay: 2.5,
        w: 1.15,
        h: 0.62,
        lights: [2,3],
        surround: 'flat',
        trim: '8d7f70',
        frame: 'b9ad98',
        glass: '24221f'
      },
      courses: true,
      cornice: 'eaves',
      corniceColor: '5d5048',
      roof: { type: 'hip', pitch: 20, over: 1.1 },
      y: 0.02
    },
    {
      of: { ring: [[35,19.4],[53.9,19.4],[53.9,7],[35,7]] },
      h: 20.5,
      floors: [4,3.3,3.3,3.3,3.3,3.3],
      face: {
        style: 'georgian',
        bay: 2.5,
        w: 1.15,
        h: 0.62,
        lights: [2,3],
        surround: 'flat',
        trim: '8d7f70',
        frame: 'b9ad98',
        glass: '24221f'
      },
      courses: true,
      cornice: 'eaves',
      corniceColor: '5d5048',
      roof: { type: 'hip', pitch: 20, over: 1.1 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'chimneys',
      at: [[-30,2,24,1.3,1],[-15,4,25,1.3,1],[14,4,24,1.3,1],[28,2,24,1.3,1],[-46,8,27,1.2,1],[46,8,26,1.2,1]],
      color: 'b39880'
    },
    { t: 'portico', mass: 1, edge: 2, w: 8, depth: 2.4, h: 7, n: 4, r: 0.18, order: 'square', ped: 0, rail: 1 },
    { t: 'balcony', mass: 1, edge: 2, w: 8, depth: 1, y: 7.4 },
    { t: 'balcony', mass: 1, edge: 2, w: 8, depth: 1, y: 10.8 },
    { t: 'balcony', mass: 1, edge: 2, w: 8, depth: 1, y: 14.2 },
    { t: 'door', mass: 1, edge: 2, w: 2.4, h: 3.6 },
    { t: 'steps', mass: 1, edge: 2, n: 6, w: 6, h: 1.2, out: 2.6 }
  ],
  bury: 0.99
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
