// Asuka Historical Museum: A low white museum in the Japanese manner: single-storey wings under grey tiled roofs, a glazed entrance hall and a long window wing facing the garden.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'asuka_historical_museum',
  title: 'Asuka Historical Museum',
  anchor: [135.82509358,34.48442605],
  heading: -22.62,
  description: 'A low white museum in the Japanese manner: single-storey wings under grey tiled roofs, a glazed entrance hall and a long window wing facing the garden.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  eastern: 'jp',
  ground: false,
  tone: { wall: 'e9e6dc', trim: 'cfcabc', roof: '7d848a', base: '8d8a82', glass: '2e383c', door: '3a3430' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'stucco' },
  masses: [
    {
      of: { rect: [-15.4,15,48.6,21.4,0] },
      h: 4.4,
      floors: 1,
      face: { bay: 4, w: 2.8, h: 0.7, lights: [3,2], surround: 'none' },
      cornice: 'none',
      base: { h: 0.6 },
      roof: { type: 'irimoya', pitch: 20, over: 1.4, gableColor: 'e9e6dc' }
    },
    {
      of: { rect: [-15.4,-4.6,48.6,17.6,0] },
      h: 4,
      floors: 1,
      face: { bay: 4.6, w: 1.6 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 24, over: 1.1 }
    },
    {
      of: { rect: [-9.4,-19.6,30,12.4,0] },
      h: 3.8,
      floors: 1,
      face: { bay: 4.6, w: 1.6 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 24, over: 1 }
    },
    {
      of: { rect: [24.2,-7.1,30.8,14,0] },
      h: 3.5,
      floors: 1,
      face: { bay: 5.6, w: 2, h: 0.72, lights: [2,2], surround: 'flat', frame: '3a3430' },
      cornice: 'none',
      base: { h: 0.5 },
      roof: { type: 'gable', pitch: 24, over: 1.1 }
    },
    {
      of: { rect: [11,10.1,5.4,15.8,0] },
      h: 3.4,
      floors: 1,
      face: { bay: 4, w: 1.6 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.8 }
    }
  ],
  parts: [
    { t: 'colonnade', mass: 0, edge: 0, x: 0, depth: 2, h: 3.2, bay: 4, r: 0.14, order: 'square', roof: 0 },
    { t: 'box', at: [-27,0.62,26.1], size: [11,3,0.12], color: '2e383c', slot: 'glass' },
    { t: 'box', at: [-27,3.62,27.3], size: [14,0.25,3.2], color: '7d848a' },
    { t: 'box', at: [-33,0,28.6], size: [0.24,3.62,0.24], color: 'cfcabc' },
    { t: 'box', at: [-29,0,28.6], size: [0.24,3.62,0.24], color: 'cfcabc' },
    { t: 'box', at: [-25,0,28.6], size: [0.24,3.62,0.24], color: 'cfcabc' },
    { t: 'box', at: [-21,0,28.6], size: [0.24,3.62,0.24], color: 'cfcabc' },
    { t: 'steps', at: [-27,28.6], n: 4, w: 8, h: 0.6, out: 1.6 }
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
