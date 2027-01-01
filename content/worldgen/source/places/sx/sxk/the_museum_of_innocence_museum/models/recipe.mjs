// The Museum of Innocence (museum): The Museum of Innocence in Çukurcuma: a narrow corner house painted deep red, with enclosed bays jutting over the street, red-framed windows and a hanging museum banner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_museum_of_innocence_museum',
  title: 'The Museum of Innocence (museum)',
  anchor: [28.9798334,41.0308523],
  heading: -0.643649,
  description: 'The Museum of Innocence in Çukurcuma: a narrow corner house painted deep red, with enclosed bays jutting over the street, red-framed windows and a hanging museum banner.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[6.73,2.96],[6.78,-2.98],[-6.73,-2.98],[-6.78,2.98]]}], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: '8e2f30', trim: '9d3c3a', roof: '8a4a3a', base: '6c2a2c', glass: '3a444c', door: '3c1a1c' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 11.4,
      floors: [3.6,4,3.8],
      face: { style: 'georgian', bay: 2.6, w: 1, h: 0.66, surround: 'flat', frame: 'c9b9ae', rows: { "0": { w: 0.8, h: 0.55 } } },
      faces: { "0": { style: 'georgian', bay: 2.6, w: 1 }, "3": 'blank' },
      base: { h: 0.7 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    }
  ],
  parts: [
    { t: 'bay', mass: 0, edge: 2, u: 0.42, w: 3.4, depth: 1, y: 3.8, h: 7.4, shape: 'box', floors: 2, roof: 'flat' },
    { t: 'bay', mass: 0, edge: 1, u: 0.66, w: 4, depth: 0.7, y: 3.8, h: 7.4, shape: 'box', floors: 2, roof: 'flat' },
    { t: 'door', mass: 0, edge: 2, u: 0.7, w: 1.1, h: 2.7, steps: 1 },
    { t: 'balcony', mass: 0, edge: 1, u: 0.3, w: 1.8, depth: 0.5, y: 7.6 },
    { t: 'boxes', color: 'a62430', at: [[-7.3,6,-2.3,0.9,4.4,0.18]] }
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
