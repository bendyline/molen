// Yersin Museum: Museum of the physician Alexandre Yersin in the Pasteur Institute at Nha Trang: a two-storey colonial house with verandas toward the sea and a hipped tile roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yersin_museum',
  title: 'Yersin Museum',
  anchor: [109.1961327,12.2509365],
  heading: -0.139715,
  description: 'Museum of the physician Alexandre Yersin in the Pasteur Institute at Nha Trang: a two-storey colonial house with verandas toward the sea and a hipped tile roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  tone: { wall: 'ead9a8', roof: 'a9583f', trim: 'f4efe0', base: 'b8ac93', glass: '3a4a50', door: '4d6b5c' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'plaster_lime', base: 'stucco' },
  masses: [
    {
      of: { ring: [[-10.4,8.1],[7.7,8.1],[7.7,-8.7],[-7.1,-8.6],[-7.2,-2.7],[-10.4,-2.5]] },
      h: 8,
      floors: 2,
      face: { style: 'classical', bay: 3.2, w: 1.2, h: 0.6, lights: [2,3], surround: 'flat', frame: '5d7d6d', head: 'flat' },
      base: { h: 0.7 },
      courses: true,
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'hip', pitch: 28, over: 0.8 }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 0,
      edge: 1,
      depth: 2.6,
      h: 3.9,
      bay: 3.3,
      w: 2.3,
      open: 3.1,
      y: 0,
      roof: 0,
      keystone: true,
      color: 'ead9a8'
    },
    { t: 'box', at: [9,3.9,-0.3], size: [2.7,0.2,16.8], color: 'f4efe0', slot: 'trim', deg: 0 },
    {
      t: 'arcade',
      mass: 0,
      edge: 1,
      depth: 2.6,
      h: 3.5,
      bay: 3.3,
      w: 2.3,
      open: 2.8,
      y: 4.1,
      color: 'ead9a8',
      roofColor: 'a9583f',
      rise: 0.9
    },
    { t: 'door', mass: 0, edge: 1, u: 0.5, w: 1.7, h: 2.9, y: 0.15, surround: 'flat', lights: [2,2], color: '4d6b5c' },
    { t: 'door', mass: 0, edge: 1, u: 0.5, w: 1.5, h: 2.6, y: 4.15, surround: 'flat', lights: [2,2], color: '4d6b5c' },
    { t: 'steps', mass: 0, edge: 1, u: 0.5, n: 2, w: 3.4, h: 0.3, out: 3.1 },
    { t: 'door', mass: 0, edge: 5, u: 0.5, w: 1.3, h: 2.5, y: 0.3, surround: 'flat', steps: 2, color: '4d6b5c' }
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
