// Delgatie Castle: Delgatie Castle near Turriff: a very tall white-harled tower house with a corbelled parapet, cap house gables and many chimneys, a red sandstone oriel over the arched door, and a low two-storey wing with slate roofs and Gothic pinnacles.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'delgatie_castle',
  title: 'Delgatie Castle',
  anchor: [-2.41191913,57.54430185],
  heading: 3.57633437,
  description: 'Delgatie Castle near Turriff: a very tall white-harled tower house with a corbelled parapet, cap house gables and many chimneys, a red sandstone oriel over the arched door, and a low two-storey wing with slate roofs and Gothic pinnacles.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'dbd7cb', trim: 'b9b2a2', roof: '56585c', base: 'a89c8c', glass: '2f3a42', door: '4a2c24' },
  mat: { wall: 'plaster_lime', roof: 'slate', base: 'stone_sandstone', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-4.5,1.4,17.6,14.6,0] },
      h: 20,
      floors: [4,3.4,3.4,3.4,3,2.8],
      face: { bay: 3.6, w: 0.95, h: 0.45, lights: [2,3], surround: 'flat', trim: 'b9b2a2', frame: 'eceae2' },
      cornice: 'corbel',
      corniceColor: 'b9b2a2',
      roof: { type: 'flat', parapet: 1.3 }
    },
    {
      of: { rect: [-10.3,1.4,6,14.6,0] },
      y: 20,
      h: 1.8,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 90, verge: 'stepped', over: 0.15 }
    },
    {
      of: { rect: [9.6,1.4,10.6,11.8,0] },
      h: 7.6,
      floors: 2,
      face: { bay: 3.3, w: 1.1, h: 0.55, lights: [2,3], surround: 'flat', trim: 'b9b2a2', frame: 'eceae2' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 38, dir: 0, over: 0.25 }
    },
    {
      of: { rect: [20,2.2,10.4,10.4,0] },
      h: 6.4,
      floors: 2,
      face: { bay: 3.3, w: 1.1, h: 0.6, lights: [2,3], surround: 'flat', trim: 'b9b2a2', frame: 'eceae2', style: 'lancet' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.2 }
    },
    {
      of: { rect: [27.2,2.2,5,10.6,0] },
      h: 6,
      floors: 2,
      face: { bay: 3.3, w: 1.1, h: 0.6, lights: [2,3], surround: 'flat', trim: 'b9b2a2', frame: 'eceae2', style: 'lancet' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 52, dir: 90, verge: 'coped', over: 0.15 }
    },
    {
      of: { rect: [-21.5,4.6,17,8,0] },
      h: 4.6,
      floors: 1,
      face: { bay: 3.3, w: 1.1, h: 0.55, lights: [2,3], surround: 'flat', trim: 'b9b2a2', frame: 'eceae2' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.3 }
    }
  ],
  parts: [
    { t: 'portal', mass: 0, edge: 0, u: 0.3, w: 5.6, h: 4.2, d: 1.2, rise: 0.8, doorW: 2.2, doorH: 3, color: '9a6454' },
    { t: 'box', at: [-8.1,7.2,9.1], size: [3.8,6,0.9], color: '9a6454', deg: 0 },
    { t: 'box', at: [-8.1,7.9,9.58], size: [3,4.6,0.1], deg: 0, slot: 'glass' },
    { t: 'box', at: [-9.1,7.9,9.66], size: [0.14,4.6,0.08], color: 'b9b2a2', deg: 0 },
    { t: 'box', at: [-8.1,7.9,9.66], size: [0.14,4.6,0.08], color: 'b9b2a2', deg: 0 },
    { t: 'box', at: [-7.1,7.9,9.66], size: [0.14,4.6,0.08], color: 'b9b2a2', deg: 0 },
    { t: 'box', at: [-8.1,10.1,9.66], size: [3,0.16,0.08], color: 'b9b2a2', deg: 0 },
    { t: 'box', at: [-8.1,13.2,9.1], size: [4.2,0.4,1.1], color: 'b9b2a2', deg: 0 },
    {
      t: 'chimneys',
      at: [[-12.4,-4.6,26.6,1.6,1],[-12.4,7.4,25.6,1.6,1],[-5,-5,23.6,1.8,0.9],[-1,7.8,23.2,1.2,0.9],[3.4,-4.8,23.4,1.4,1],[7,1.4,12.6,1,1.6],[14.8,1.4,12.6,1,1.6]],
      color: 'b8b0a0',
      pots: true
    },
    { t: 'turned', at: [-13,8.4], n: 8, color: 'b9b2a2', layers: [[19,0.6],[20.2,1],[22.2,1],[23.4,0.08]] },
    { t: 'turned', at: [4,8.4], n: 8, color: 'b9b2a2', layers: [[19,0.6],[20.2,1],[22.2,1],[23.4,0.08]] },
    { t: 'turned', at: [4,-5.6], n: 8, color: 'b9b2a2', layers: [[19,0.6],[20.2,1],[22.2,1],[23.4,0.08]] },
    { t: 'turned', at: [24.9,7.6], n: 6, color: 'b9b2a2', layers: [[0,0.45],[8,0.4],[8.3,0.55],[10,0.06]] },
    { t: 'turned', at: [29.5,7.6], n: 6, color: 'b9b2a2', layers: [[0,0.45],[8,0.4],[8.3,0.55],[10,0.06]] }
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
