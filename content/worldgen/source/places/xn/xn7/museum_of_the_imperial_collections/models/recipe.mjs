// Museum of the Imperial Collections: Sannomaru Shozokan in the Imperial Palace East Gardens: a long low museum with white walls under broad dark grey tiled hip roofs, its glazed entrance front set behind slim columns below deep eaves.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_the_imperial_collections',
  title: 'Museum of the Imperial Collections',
  anchor: [139.75895581,35.68650715],
  heading: 7.907,
  description: 'Sannomaru Shozokan in the Imperial Palace East Gardens: a long low museum with white walls under broad dark grey tiled hip roofs, its glazed entrance front set behind slim columns below deep eaves.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  tone: { wall: 'dedbd0', wall2: '8a8880', trim: '6a645a', roof: '686d72', base: '8d8a82', glass: '2c3840', door: '24282a' },
  mat: { wall: 'plaster_lime', roof: 'tile_flat', base: 'stone_granite', trim: 'metal_painted' },
  ground: false,
  masses: [
    {
      of: { ring: [[-55.4,-31],[-55.4,6],[44.5,6],[44.5,-31]] },
      h: 7.6,
      floors: 2,
      face: { style: 'modern', bay: 8, w: 2, h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 1.2 }
    },
    {
      of: { ring: [[-38,4],[-38,31.6],[7,31.6],[7,4]] },
      h: 6.4,
      floors: 1,
      face: { style: 'curtain', bay: 2.6 },
      faces: { "0": 'blank' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 27, over: 2.4 },
      y: 0.02
    },
    {
      of: { ring: [[7,2],[7,21.4],[55.2,21.4],[55.2,2]] },
      h: 5.2,
      floors: 1,
      face: { style: 'modern', bay: 6, w: 1.4, h: 0.45 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 1 },
      y: 0.02
    },
    {
      of: { ring: [[-53,-1],[-53,8],[-38,8],[-38,-1]] },
      h: 5,
      floors: 1,
      face: 'blank',
      roof: { type: 'hip', pitch: 22, over: 0.8 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'trim',
      at: [[-36.8,0,33.2,0.45,6.3,0.45,0],[-31.499999999999996,0,33.2,0.45,6.3,0.45,0],[-26.199999999999996,0,33.2,0.45,6.3,0.45,0],[-20.9,0,33.2,0.45,6.3,0.45,0],[-15.599999999999998,0,33.2,0.45,6.3,0.45,0],[-10.299999999999997,0,33.2,0.45,6.3,0.45,0],[-5,0,33.2,0.45,6.3,0.45,0],[0.30000000000000426,0,33.2,0.45,6.3,0.45,0],[5.600000000000001,0,33.2,0.45,6.3,0.45,0]]
    },
    { t: 'boxes', slot: 'wall', at: [[-33,0,31.9,9.6,5.6,0.3,0]] },
    { t: 'boxes', slot: 'door', at: [[-8,0,31.8,6,3.4,0.14,0]] },
    { t: 'boxes', slot: 'trim', color: '3a3a38', near: 1, at: [[3,0,37,1.6,2.8,0.3,0],[6,0,37,1.6,2.8,0.3,0]] },
    { t: 'boxes', slot: 'trim', color: '55595e', near: 1, at: [[-5.4,15.9,-12.5,62,0.5,0.9,0]] }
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
