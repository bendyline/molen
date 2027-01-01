// Museum of Reconstruction: The Museum of Reconstruction in Hammerfest: salmon-orange blocks around a square tower with a glazed top storey and a pyramid roof, and a low entrance pavilion glazed in red frames.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_reconstruction',
  title: 'Museum of Reconstruction',
  anchor: [23.6779527,70.66233957],
  heading: 64.799,
  description: 'The Museum of Reconstruction in Hammerfest: salmon-orange blocks around a square tower with a glazed top storey and a pyramid roof, and a low entrance pavilion glazed in red frames.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 7,
  tone: { wall: 'd88a5c', wall2: 'c99568', trim: 'e8e6e0', roof: '6c7176', base: '8d8a85', glass: '3a4a58', door: '9a2f2c' },
  mat: { wall: 'stucco', roof: 'slate' },
  masses: [
    {
      of: {
        ring: [[-18.2,-2.6],[-24.7,-4.9],[-24.7,-12.7],[-21.5,-14.8],[18.1,-14.3],[18.2,-10.3],[17,-10.3],[17,15],[-19.6,14.8]]
      },
      h: 7.6,
      floors: 2,
      face: { style: 'modern', bay: 4, w: 1.6, h: 0.5 },
      cornice: 'band',
      roof: { type: 'hip', pitch: 16, over: 0.3 }
    },
    {
      of: { rect: [18.6,-1.2,10.6,17.8,0] },
      h: 4.2,
      y: 0.02,
      floors: 1,
      face: { style: 'curtain', bay: 2, w: 1.8, h: 0.82, frame: 'a53430', trim: 'a53430' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, coping: 'd88a5c' }
    },
    {
      of: { rect: [10.5,-7,9,8,0] },
      h: 11.2,
      y: 0.02,
      floors: 3,
      face: { style: 'modern', bay: 3, w: 1.4, h: 0.5 },
      faces: { "2": 'blank' },
      cornice: 'band',
      roof: { type: 'gable', pitch: 18, dir: 0, over: 0.3 }
    },
    { of: { rect: [10,7.5,8.4,8.4,0] }, h: 14.4, y: 0.02, floors: 1, face: 'blank', base: false, roof: { type: 'none' } },
    {
      of: { rect: [10,7.5,9,9,0] },
      y: 14.4,
      h: 2.3,
      floors: 1,
      face: { style: 'curtain', bay: 1.5, w: 1.35, h: 0.8, frame: 'e8e6e0' },
      color: 'e8e6e0',
      base: false,
      cornice: 'eaves',
      roof: { type: 'pyramid', rise: 3.2, over: 0.9, finial: 'spire' }
    }
  ],
  parts: [
    { t: 'relief', mass: 2, edge: 1, u: 0.8, w: 1.4, y: 4.6, h: 6, d: 0.16, color: 'a53430' },
    { t: 'relief', mass: 2, edge: 1, u: 0.8, w: 0.8, y: 5, h: 5.2, d: 0.2, color: '3a4a58' },
    { t: 'door', mass: 1, edge: 1, w: 2.6, h: 2.8, color: 'a53430' },
    { t: 'relief', mass: 1, edge: 1, w: 5, y: 3.35, h: 0.75, d: 0.14, color: '1f4f9c' },
    { t: 'relief', mass: 1, edge: 1, w: 3, y: 3.6, h: 0.24, d: 0.18, color: 'f2f4f8' }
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
