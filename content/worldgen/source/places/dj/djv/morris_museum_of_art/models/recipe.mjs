// Morris Museum of Art: The Augusta Riverfront Center that houses the Morris Museum of Art: a long salmon brick office block of six storeys with pale stone lower floors, banded brickwork, wide windows and notched corners, entered under a heavy flat-roofed stone porte-cochere on square piers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'morris_museum_of_art',
  title: 'Morris Museum of Art',
  anchor: [-81.96856276,33.4793238],
  heading: -67.218,
  description: 'The Augusta Riverfront Center that houses the Morris Museum of Art: a long salmon brick office block of six storeys with pale stone lower floors, banded brickwork, wide windows and notched corners, entered under a heavy flat-roofed stone porte-cochere on square piers.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-31.14,-11.73],[-32.25,-11.8],[-32.39,12.3],[-31.28,12.38],[-31.18,15.84],[-27.71,15.74],[-27.69,17.07],[27.59,16.82],[27.66,15.71],[31.12,15.61],[31.15,11.81],[32.26,11.89],[32.18,-12.12],[31.16,-11.96],[31.19,-15.76],[27.4,-15.78],[27.37,-17.13],[-27.34,-16.84],[-27.32,-15.49],[-31.11,-15.53]]
    }
  ],
  parts: []
};

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'a86e58', trim: 'c4b8a0', roof: '77736c', base: 'c4b8a0', glass: '33434e', door: '2c3438' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 7.6,
      floors: 2,
      color: 'c4b8a0',
      face: { style: 'modern', bay: 3.9, w: 2.5, h: 2.3, sillAt: 0.22, lights: [3,2], frame: '5a6064', edge: 0.8 },
      base: { h: 0.5, out: 0.1 },
      cornice: 'band',
      corniceColor: 'c4b8a0',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: 'plan',
      y: 7.6,
      h: 15.4,
      floors: 4,
      face: { style: 'modern', bay: 3.9, w: 2.5, h: 2.1, sillAt: 0.22, lights: [3,2], frame: '5a6064', edge: 0.8 },
      courses: [1,3],
      cornice: 'classical',
      corniceColor: 'c4b8a0',
      base: false,
      roof: { type: 'flat', parapet: 0.8, coping: true }
    },
    {
      of: { rect: [0,0,36,20,0] },
      y: 23,
      h: 2.6,
      floors: 1,
      face: 'blank',
      color: 'b0a490',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.2 }
    }
  ],
  parts: [
    { t: 'box', at: [-36.5,4.4,7.5], size: [10.4,1.9,11.4], color: 'c4b8a0' },
    { t: 'box', at: [-36.5,6.3,7.5], size: [10.8,0.25,11.8], color: 'b4a890' },
    { t: 'box', at: [-40.8,0,2.7], size: [1.3,4.4,1.3], color: 'c4b8a0' },
    { t: 'box', at: [-40.8,0,12.3], size: [1.3,4.4,1.3], color: 'c4b8a0' },
    { t: 'box', at: [-33.2,0,2.7], size: [1.3,4.4,1.3], color: 'c4b8a0' },
    { t: 'box', at: [-33.2,0,12.3], size: [1.3,4.4,1.3], color: 'c4b8a0' },
    { t: 'door', edge: 1, u: 0.82, w: 3.6, h: 3.4, lights: [4,1] },
    { t: 'box', at: [-46,0,-10.2], size: [0.14,3.3,0.14], color: 'ecece6' },
    { t: 'box', at: [-46,0,-12.4], size: [0.14,3.3,0.14], color: 'ecece6' },
    { t: 'box', at: [-46,0.9,-11.3], size: [0.12,2.2,2.2], color: 'ecece6' },
    { t: 'sign', at: [-46.1,-11.3], deg: 90, y: 1.65, h: 0.28, text: 'MORRIS\nMUSEUM OF ART', color: '2e6a52', w: 2.1 },
    { t: 'box', at: [-46.08,1,-11.850000000000001], size: [0.03,0.55,0.2], color: '2e6a52', near: 2 },
    { t: 'box', at: [-46.08,1,-11.3], size: [0.03,0.55,0.2], color: '2e6a52', near: 2 },
    { t: 'box', at: [-46.08,1,-10.75], size: [0.03,0.55,0.2], color: '2e6a52', near: 2 }
  ],
  bury: 1.3
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
