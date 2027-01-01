// Ozbek Han Mosque: Ozbek Han Mosque at Staryi Krym: a square gray rubble-stone mosque with a low gable, a tall pale carved portal holding a stalactite niche and a round-arched wooden door, and a slender minaret at the left front corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ozbek_han_mosque',
  title: 'Ozbek Han Mosque',
  anchor: [35.094546,45.0323539],
  heading: 186,
  description: 'Ozbek Han Mosque at Staryi Krym: a square gray rubble-stone mosque with a low gable, a tall pale carved portal holding a stalactite niche and a round-arched wooden door, and a slender minaret at the left front corner.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-7.89,9.64],[7.22,9.96],[7.61,-8.54],[-7.49,-8.87]]}], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'a29a8b', trim: 'cfc4ac', roof: '8d6a58', base: '8f887a', glass: '2e3338', door: '5a321c' },
  mat: { wall: 'stone_drywall', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 7.2,
      floors: 1,
      face: 'blank',
      faces: {
        "1": { style: 'arched', bay: 4.6, w: 1.1, h: 0.4, sillAt: 0.3, frame: 'bdb29a' },
        "3": { style: 'arched', bay: 4.6, w: 1.1, h: 0.4, sillAt: 0.3, frame: 'bdb29a' }
      },
      cornice: 'simple',
      corniceColor: 'bdb29a',
      roof: { type: 'gable', pitch: 20, dir: 90, over: 0.4, gableColor: 'a29a8b', verge: 'coped' }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 0, x: 5.6, w: 0.8, y: 0, h: 7.6, d: 0.55, color: 'cfc4ac' },
    { t: 'relief', mass: 0, edge: 0, x: 9.5, w: 0.8, y: 0, h: 7.6, d: 0.55, color: 'cfc4ac' },
    { t: 'relief', mass: 0, edge: 0, w: 4.7, y: 6.7, h: 0.9, d: 0.57, color: 'cfc4ac' },
    { t: 'relief', mass: 0, edge: 0, w: 5.2, y: 7.6, h: 0.3, d: 0.8, color: '8a7a66' },
    { t: 'relief', mass: 0, edge: 0, w: 3.1, y: 0, h: 6.7, d: 0.12, color: 'c4b89c' },
    { t: 'relief', mass: 0, edge: 0, w: 2.7, y: 3.55, h: 0.4, d: 0.5, color: 'd9cfb8' },
    { t: 'relief', mass: 0, edge: 0, w: 2.15, y: 3.95, h: 0.4, d: 0.42, color: 'd9cfb8' },
    { t: 'relief', mass: 0, edge: 0, w: 1.55, y: 4.35, h: 0.4, d: 0.34, color: 'd9cfb8' },
    { t: 'relief', mass: 0, edge: 0, w: 0.95, y: 4.75, h: 0.4, d: 0.26, color: 'd9cfb8' },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      y: 5.25,
      w: 1.7,
      h: 1.25,
      head: 'pointed',
      glass: '5a5146',
      frame: 'cfc4ac',
      lights: [1,1]
    },
    { t: 'door', mass: 0, edge: 0, w: 1.5, h: 2.8, head: 'round', surround: 'cfc4ac', color: '5a321c' },
    { t: 'window', mass: 0, edge: 0, x: 2.3499999999999996, y: 1.4, w: 0.9, h: 1.3, head: 'flat', frame: 'cfc4ac' },
    { t: 'window', mass: 0, edge: 0, x: 12.75, y: 1.4, w: 0.9, h: 1.3, head: 'flat', frame: 'cfc4ac' },
    { t: 'minaret', at: [-6.3,9], r: 1.15, h: 24, balconies: 1, top: 'cone', topColor: '4d535c' },
    { t: 'steps', mass: 0, edge: 0, w: 4, h: 0.5, n: 3, out: 1.4 }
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
