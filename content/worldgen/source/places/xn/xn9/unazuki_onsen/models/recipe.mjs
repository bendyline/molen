// Unazuki Onsen: Hot spring inn in the black and white timber style of the Unazuki streets, three storeys under a dark tiled hip-and-gable roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'unazuki_onsen',
  title: 'Unazuki Onsen',
  anchor: [137.5816211,36.81710448],
  heading: 51.34,
  description: 'Hot spring inn in the black and white timber style of the Unazuki streets, three storeys under a dark tiled hip-and-gable roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[8.27,6.35],[7.67,-5.16],[-8.57,-5.91],[-8.04,6.45]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'ebe7dc', trim: '3a2c24', base: '5a5048', roof: '434a52', glass: '2e3a40', door: '4a3020' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 9,
      floors: [3.4,2.8,2.8],
      face: { style: 'modern', bay: 2.5, w: 1.6, h: 0.55, frame: '3a2c24', trim: '3a2c24' },
      cornice: 'eaves',
      corniceColor: '3a2c24',
      roof: { type: 'irimoya', pitch: 27, over: 0.8 }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [3.3,6.2,8.75], h: 0.24, out: 0.06, color: '3a2c24' },
    { t: 'fins', mass: 0, edges: 'all', bay: 2.5, w: 0.16, depth: 0.07, y: 3.4, h: 5.4, color: '3a2c24' },
    { t: 'canopy', mass: 0, edge: 0, w: 15.6, depth: 1.2, y: 3.2, color: '434a52' },
    { t: 'balcony', mass: 0, edge: 0, w: 9, depth: 0.8, y: 6.2, color: '3a2c24' },
    { t: 'balcony', mass: 0, edge: 1, w: 12, depth: 0.8, y: 6.2, color: '3a2c24' },
    { t: 'balcony', mass: 0, edge: 3, w: 12, depth: 0.8, y: 6.2, color: '3a2c24' },
    { t: 'door', edge: 0, u: 0.5, w: 2.4, h: 2.5, color: '4a3020' },
    { t: 'boxes', slot: 'trim', color: '2c3e6c', at: [[9.55,1.7,-2,0.06,0.9,1.6,0],[9.55,1.7,0.2,0.06,0.9,1.6,0]] },
    { t: 'boxes', slot: 'trim', color: 'f4f0e4', at: [[8.9,3.6,4.6,0.5,2.6,0.18,0]] }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
