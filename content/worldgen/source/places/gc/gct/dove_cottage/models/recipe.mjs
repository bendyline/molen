// Dove Cottage: Dove Cottage at Town End, Grasmere, Wordsworth’s home: a low two-storey whitewashed cottage with steep dark slate roofs, a gable towards the lane, a small slate porch, squat white chimneys, climbing plants and a dry stone garden wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dove_cottage',
  title: 'Dove Cottage',
  anchor: [-3.01634015,54.45432839],
  heading: 42.274,
  description: 'Dove Cottage at Town End, Grasmere, Wordsworth’s home: a low two-storey whitewashed cottage with steep dark slate roofs, a gable towards the lane, a small slate porch, squat white chimneys, climbing plants and a dry stone garden wall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  bury: 4,
  front: 8,
  tone: { wall: 'e6e4de', trim: 'd4d2ca', roof: '4c525a', base: 'b8b4aa', glass: '323e46', door: '3c3a36' },
  mat: { wall: 'plaster_lime', roof: 'slate' },
  masses: [
    {
      of: { rect: [-0.9,0.1,6.6,14.6,0] },
      h: 5,
      floors: 2,
      face: { style: 'cottage', bay: 3.6, w: 1.1, h: 0.46, lights: [3,4], frame: 'f0ede4' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.25, gableColor: 'e6e4de' }
    },
    {
      of: { rect: [-5.8,-0.8,3.4,12.6,0] },
      y: 0.02,
      h: 4.2,
      floors: 2,
      face: { style: 'cottage', bay: 3.2, w: 0.9, h: 0.46, lights: [2,3], frame: 'f0ede4' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.2, gableColor: 'e6e4de' }
    },
    {
      of: { rect: [4,1.6,3.4,11,0] },
      y: 0.02,
      h: 4.7,
      floors: 2,
      face: { style: 'cottage', bay: 3, w: 1.1, h: 0.46, lights: [3,4], frame: 'f0ede4' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 38, dir: 90, over: 0.2, gableColor: 'e6e4de' }
    }
  ],
  parts: [
    { t: 'portal', mass: 1, edge: 0, u: 0.5, w: 2.2, h: 2.4, d: 1.3, rise: 0.8, doorW: 1, doorH: 2, roofColor: '4c525a' },
    {
      t: 'chimneys',
      at: [[-0.9,6.6,9.1,1.1,0.8],[-0.9,-6.6,9.1,1.1,0.8],[4,-3,7.6,0.8,0.8]],
      pots: true,
      color: 'e2e0d8'
    },
    { t: 'ivy', mass: 0, edge: 0, u: 0.25, w: 2.8, h: 2.6, seed: 5, color: '5f6b3c' },
    { t: 'ivy', mass: 2, edge: 0, u: 0.55, w: 2, h: 1.9, seed: 8 },
    { t: 'wall', path: [[-8.4,11],[-3.6,11]], thick: 0.45, h: 1.15, color: '8a857a' },
    { t: 'wall', path: [[-2.3,11],[8.4,11]], thick: 0.45, h: 1.15, color: '8a857a' },
    { t: 'box', at: [-2.95,0.6,11], size: [1.2,1.1,0.08], color: '5d4d3a' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
