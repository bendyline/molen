// Cardona Island Light: Cardona Island Light off Ponce, Puerto Rico: a low white flat roofed keeper house with a parapet and a round white tower with a black lantern against the middle of one long side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cardona_island_light',
  title: 'Cardona Island Light',
  anchor: [-66.6350855,17.9567994],
  heading: 0,
  description: 'Cardona Island Light off Ponce, Puerto Rico: a low white flat roofed keeper house with a parapet and a round white tower with a black lantern against the middle of one long side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-8.38,4.34],[7.53,4.34],[7.53,-4.47],[-8.38,-4.19]]}], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'eeebe2', trim: 'f6f4ee', roof: 'a58672', base: '8e867a', door: '5d6a60' },
  mat: { wall: 'stucco', roof: 'gravel', base: 'stone_ashlar' },
  masses: [
    {
      of: 'plan',
      h: 4.6,
      floors: 1,
      face: { style: 'classical', bay: 4, w: 1, h: 0.62, surround: 'hood', frame: '6c7a6e', trim: 'f4f2ea' },
      base: { h: 0.7, out: 0.15 },
      quoins: false,
      pilasters: { bay: 16, w: 0.7, d: 0.15, color: 'f6f4ee' },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8, color: 'a58672' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,5.2],
      h: 10.2,
      r: 1.75,
      top: 1.45,
      n: 16,
      color: 'eeebe2',
      trimColor: 'f6f4ee',
      door: { deg: 0, w: 0.9, h: 2 },
      windows: { n: 2, deg: 0, from: 4, to: 8, w: 0.6, h: 0.8 },
      gallery: { out: 0.6, style: 'corbel', rail: 'iron', color: '23262a' },
      lantern: { r: 1.05, h: 1.9, color: '23262a', sillColor: '23262a', roof: '2b2e32', top: 'dome', bars: 'square', vane: false }
    },
    { t: 'door', mass: 0, edge: 0, u: 0.22, w: 1.1, h: 2.7, color: '5d6a60' }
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
