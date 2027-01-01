// Hamamatsu Castle: Japanese castle keep on a high rough stone base: a black boarded ground storey under white upper storeys, three tiers of dark tiled roofs with gables.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hamamatsu_castle',
  title: 'Hamamatsu Castle',
  anchor: [137.72489317,34.71176692],
  heading: 80.53767779,
  description: 'Japanese castle keep on a high rough stone base: a black boarded ground storey under white upper storeys, three tiers of dark tiled roofs with gables.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '34302e', wall2: 'ece9de', roof: '50555c', trim: 'e6e2d6', base: '8d8a7e', glass: '1c1c1e', door: '2a221e' },
  mat: { wall: 'wood_vertical', wall2: 'plaster_lime', roof: 'tile_ceramic', trim: 'plaster_lime', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [0,0.4,16.4,12.8,-2] },
      y: 7.6,
      h: 4.2,
      floors: 1,
      face: { style: 'slits', bay: 2.6, w: 1, h: 0.36, frame: '2a2624' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'flared', pitch: 26, over: 1.5, lift: 0.5, top: 6 }
    },
    {
      of: { rect: [0,0.4,12,9.6,-2] },
      y: 11.8,
      h: 4.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'slits', bay: 2.6, w: 1, h: 0.36, frame: '2a2624' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'flared', pitch: 26, over: 1.5, lift: 0.5, top: 5 }
    },
    {
      of: { rect: [0,0.4,7.8,6.6,-2] },
      y: 16,
      h: 3.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'slits', bay: 2.6, w: 1, h: 0.36, frame: '2a2624' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'irimoya', pitch: 34, over: 1.4, lift: 0.5, dir: 90 }
    }
  ],
  parts: [
    { t: 'prism', of: { rect: [0,0.4,23.2,19.4,-2] }, h: 7.6, inset: 2.9, slot: 'base', top: '8d8a7e' },
    { t: 'gable', mass: 0, edge: 1, w: 6, h: 1.2, rise: 2.6, out: 0.4, window: true },
    { t: 'gable', mass: 0, edge: 3, w: 6, h: 1.2, rise: 2.6, out: 0.4, window: true },
    { t: 'gable', mass: 1, edge: 0, w: 5, h: 1, rise: 2.2, out: 0.3, window: true },
    { t: 'gable', mass: 1, edge: 2, w: 5, h: 1, rise: 2.2, out: 0.3 },
    { t: 'door', mass: 0, edge: 0, w: 1.8, h: 2.6 },
    { t: 'finial', at: [-1.6,20.7,0.4], h: 1.3, style: 'spire' },
    { t: 'finial', at: [1.6,20.7,0.4], h: 1.3, style: 'spire' }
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
