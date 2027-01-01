// Sunpu Castle: The rebuilt southwest corner turret of Sunpu Castle: two white plaster tiers with grey tiled roofs and small barred windows on a battered stone base by the moat.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sunpu_castle',
  title: 'Sunpu Castle',
  anchor: [138.38092077,34.9781731],
  heading: 13.24051992,
  description: 'The rebuilt southwest corner turret of Sunpu Castle: two white plaster tiers with grey tiled roofs and small barred windows on a battered stone base by the moat.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'eeede6', trim: 'd9d6cc', roof: '535b64', base: '8d877c', glass: '2c2a28' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_ashlar', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [0,0.3,14.4,14.4,1] },
      y: 3.6,
      h: 4.8,
      floors: 1,
      face: { style: 'slits', bay: 2.4, w: 0.9, h: 0.3, sillAt: 0.44 },
      cornice: 'eaves',
      corniceColor: 'eeede6',
      roof: { type: 'hip', pitch: 27, over: 1.4, top: 1.7 }
    },
    {
      of: { rect: [0,0.3,9.6,9.6,1] },
      y: 9.8,
      h: 3.4,
      floors: 1,
      face: { style: 'slits', bay: 2.4, w: 0.9, h: 0.3, sillAt: 0.44 },
      cornice: 'eaves',
      corniceColor: 'eeede6',
      roof: { type: 'irimoya', rise: 3.4, over: 1.6, lift: 0.45, gablet: 0.55, gableColor: 'eeede6' }
    }
  ],
  parts: [
    { t: 'prism', of: { rect: [0,0.3,17.4,17.4,1] }, h: 3.6, inset: 1.2, slot: 'base' },
    { t: 'gable', mass: 0, edge: 3, w: 6, h: 0.2, rise: 2.4, out: 0.6 },
    { t: 'gable', mass: 0, edge: 0, w: 6, h: 0.2, rise: 2.4, out: 0.6 },
    { t: 'finial', at: [-2.4,0.3], y: 16.5, h: 1, kind: 'spire' },
    { t: 'finial', at: [2.4,0.3], y: 16.5, h: 1, kind: 'spire' }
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
