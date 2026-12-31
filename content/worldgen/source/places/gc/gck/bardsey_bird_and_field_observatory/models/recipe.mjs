// Bardsey Bird and Field Observatory: The Bardsey Bird and Field Observatory on Ynys Enlli, based at Cristin farmhouse: a limewashed two-storey house with steep slate roofs, front gables, sash windows and tall stone chimneys behind a dry stone garden wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bardsey_bird_and_field_observatory',
  title: 'Bardsey Bird and Field Observatory',
  anchor: [-4.7889011,52.7605009],
  heading: -9.462,
  description: 'The Bardsey Bird and Field Observatory on Ynys Enlli, based at Cristin farmhouse: a limewashed two-storey house with steep slate roofs, front gables, sash windows and tall stone chimneys behind a dry stone garden wall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 7,
  ground: false,
  tone: { wall: 'dcdbd4', trim: 'cfcdc4', roof: '6c6e76', base: '8a857a', glass: '26303a', door: '3a4a44' },
  mat: { wall: 'plaster_lime', roof: 'slate', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-0.05,3.15,11.5,5.7,-1] },
      y: 0.02,
      h: 5,
      floors: 2,
      face: { style: 'georgian', bay: 2.7, w: 0.95, h: 0.5, frame: 'f0eee8', trim: 'cfcdc4' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 42, over: 0.15, verge: 'coped' }
    },
    {
      of: { rect: [-1.1,-2.9,6.3,6.6,-1] },
      y: 0.02,
      h: 4.6,
      floors: 2,
      face: { style: 'georgian', bay: 2.7, w: 0.95, h: 0.5, frame: 'f0eee8', trim: 'cfcdc4' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 42, over: 0.15, verge: 'coped' }
    },
    {
      of: { rect: [-3.6,5.1,4.1,4.2,-1] },
      y: 0.02,
      h: 5.05,
      floors: 2,
      face: { style: 'georgian', bay: 2.7, w: 0.95, h: 0.5, frame: 'f0eee8', trim: 'cfcdc4' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 45, over: 0.15, verge: 'coped', dir: 90 }
    },
    {
      of: { rect: [3.6,5,4.1,4.2,-1] },
      y: 0.02,
      h: 5.1,
      floors: 2,
      face: { style: 'georgian', bay: 2.7, w: 0.95, h: 0.5, frame: 'f0eee8', trim: 'cfcdc4' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 45, over: 0.15, verge: 'coped', dir: 90 }
    }
  ],
  parts: [
    { t: 'chimneys', at: [[-5.2,3.1,9.3,1.2,0.7],[0,3.1,9.4,1.4,0.7],[5.2,3.1,9.3,1.2,0.7]], pots: 2 },
    { t: 'door', at: [0,6.12], deg: 0, w: 1.1, h: 2.2 },
    { t: 'wall', path: [[-8.5,7],[-8.5,10],[-1.2,10]], thick: 0.55, h: 1.15, color: '8a857a' },
    { t: 'wall', path: [[1.2,10],[8.5,10],[8.5,3]], thick: 0.55, h: 1.15, color: '8a857a' }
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
