// Kaminoyama Castle: Three-tier castle museum keep with white walls, white gables and a dark red boarded foot on a battered stone base, with a lower gabled gate gallery beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kaminoyama_castle',
  title: 'Kaminoyama Castle',
  anchor: [140.2762482,38.1575269],
  heading: 304,
  description: 'Three-tier castle museum keep with white walls, white gables and a dark red boarded foot on a battered stone base, with a lower gabled gate gallery beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'e9e7e0', wall2: '7a3a30', trim: 'f0eee8', roof: '5a5f68', base: '8f877e', glass: '343a42', door: '4a3226' },
  mat: { wall: 'plaster_lime', wall2: 'wood_vertical', roof: 'tile_ceramic', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-7,0.2,15,15,0] },
      y: 7.4,
      h: 3.2,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flared', rise: 1.4, over: 1.5, lift: 0.4, top: 0.8 }
    },
    {
      of: { rect: [-7,0.2,11.6,11.6,0] },
      y: 10.6,
      h: 4.4,
      floors: 1,
      face: { style: 'shoji', bay: 3.4, w: 1.2, h: 0.4 },
      cornice: 'none',
      base: false,
      roof: { type: 'hip', pitch: 30, over: 1.6 }
    },
    {
      of: { rect: [-7,0.2,7.4,7.4,0] },
      y: 15.4,
      h: 4.2,
      floors: 1,
      face: { style: 'shoji', bay: 2.4, w: 1.2, h: 0.45 },
      cornice: 'none',
      base: false,
      roof: { type: 'irimoya', rise: 3.4, over: 1.5, lift: 0.6, gablet: 0.6, dir: 90, gableColor: 'eeece6' }
    },
    {
      of: { rect: [-7,5.4,5.6,2.6,0] },
      y: 15,
      h: 0.7,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.5, gableColor: 'f2f0ea' }
    },
    {
      of: { rect: [9.2,5.5,14.6,8,0] },
      y: 5.4,
      h: 3.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.6, w: 1.6, h: 0.34, sillAt: 0.45 },
      cornice: 'none',
      base: false,
      roof: { type: 'irimoya', rise: 2.8, over: 1.3, lift: 0.3, gableColor: 'eeece6' }
    }
  ],
  parts: [
    { t: 'prism', of: { rect: [-7,0.2,18.4,18.4,0] }, h: 7.4, inset: 2, slot: 'base', top: '8d897c' },
    { t: 'prism', of: { rect: [11.2,5.5,12,9.6,0] }, h: 5.4, inset: 1.4, slot: 'base', top: '8d897c' },
    { t: 'prism', of: { rect: [2.6,6.2,3.6,6.4,0] }, h: 3.2, inset: 0.2, slot: 'base', top: '8d897c', color: '5a4438' },
    { t: 'boxes', slot: 'roof', at: [[2.6,3.9,9.4,4.6,0.35,2.4,0]] },
    { t: 'boxes', slot: 'trim', color: 'c9a04a', at: [[-10.4,23,0.2,0.4,0.9,0.7,0],[-3.6,23,0.2,0.4,0.9,0.7,0]] }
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
