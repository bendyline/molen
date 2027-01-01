// Geological Museum of China: A tall pale stone museum block with slender piers and narrow green glazing running up between them, three flagpoles and a low name wall before the entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'geological_museum_of_china',
  title: 'Geological Museum of China',
  anchor: [116.36610503,39.92186237],
  heading: -89.193,
  description: 'A tall pale stone museum block with slender piers and narrow green glazing running up between them, three flagpoles and a low name wall before the entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[18.07,5.84],[-35.74,6.13],[-35.69,25.83],[35.99,25.51],[35.5,-25.56],[17.86,-25.54]]}],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd8d6cc', trim: 'e8e6de', roof: '8a8a86', base: 'a5a29a', glass: '4d8a84', door: '2e4a48' },
  mat: { wall: 'stone_limestone', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 27,
      floors: [5,3.65,3.65,3.65,3.65,3.65,3.65],
      face: { bay: 3.6, w: 2, h: 0.9, sillAt: 0.05, lights: [2,2], surround: 'none', sill: false },
      pilasters: { bay: 3.6, w: 0.8, d: 0.5, caps: false },
      base: { h: 1.2 },
      courses: [1],
      cornice: 'modern',
      roof: { type: 'flat', parapet: 1.1 }
    }
  ],
  parts: [
    { t: 'portal', mass: 0, edge: 0, u: 0.55, w: 9, h: 5.6, d: 1.2, doorW: 5, doorH: 4 },
    { t: 'steps', mass: 0, edge: 0, u: 0.55, w: 12, h: 1.2, n: 6, out: 1.6 },
    { t: 'flag', at: [-10,-9], h: 13 },
    { t: 'flag', at: [-6,-9], h: 13 },
    { t: 'flag', at: [-2,-9], h: 13 },
    { t: 'box', at: [-6,0,-13], size: [11,1.9,0.7], color: '4a4e50' },
    { t: 'box', at: [-6,0,-14], size: [12,0.5,1.1], color: '7a3a30' },
    { t: 'statue', kind: 'bust', at: [-14,-8], h: 1.3, pedestal: [1.2,1.6], color: '4d4a3c', deg: 180 }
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
