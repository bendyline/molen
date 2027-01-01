// The Third House: Frank Fat’s on L Street, the Sacramento restaurant called the Third House: a narrow dull red stucco front with a round window over a long black entrance awning that carries the name.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'frank_fat_s',
  title: 'The Third House',
  anchor: [-121.49685745,38.57842034],
  heading: -160.821,
  description: 'Frank Fat’s on L Street, the Sacramento restaurant called the Third House: a narrow dull red stucco front with a round window over a long black entrance awning that carries the name.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-3.53,-24.68],[-3.34,24.19],[3.52,24.03],[3.11,-24.77]]}], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: '8a4a4c', trim: '6d3a3d', base: '4a3434', roof: '6e6c68', glass: '35444e', door: '4a2a26' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 6.8,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.06 },
      cornice: 'band',
      corniceColor: '9a8a84',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 1, u: 0.56, w: 1.8, h: 2.7 },
    { t: 'rose', mass: 0, edge: 1, u: 0.56, y: 4.9, r: 0.75, petals: 0, glass: '8aa0ac', trim: '2a2a2c' },
    { t: 'canopy', mass: 0, edge: 1, u: 0.56, y: 3, w: 2.7, depth: 1.9, color: '1c1b1c' },
    { t: 'rods', lines: [[[-1.55,0,26],[-1.55,3,26],0.05],[[0.75,0,26],[0.75,3,26],0.05]], color: '1c1b1c' },
    { t: 'sign', mass: 0, edge: 1, u: 0.56, y: 3.45, h: 0.42, text: 'FRANK FAT\'S', color: 'e8e4d8', board: '1c1b1c' },
    { t: 'window', head: 'flat', mass: 0, edge: 1, u: 0.14, y: 1.1, w: 0.7, h: 1 }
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
