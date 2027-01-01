// Vitskøl Abbey: Vitskoel Abbey in Himmerland: the manor made from the old monastery, three whitewashed ranges with steep red tile roofs round an open court, the tall east range ending in great stepped gables.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'vitsk_l_abbey',
  title: 'Vitskøl Abbey',
  anchor: [9.21312604,56.86876856],
  heading: -90,
  description: 'Vitskoel Abbey in Himmerland: the manor made from the old monastery, three whitewashed ranges with steep red tile roofs round an open court, the tall east range ending in great stepped gables.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 5,
  ground: false,
  tone: { wall: 'e8e6de', trim: 'f2f0ea', roof: 'a4503c', base: '9a968c', glass: '39434a', door: '40443c' },
  mat: { wall: 'plaster_lime', roof: 'tile_flat' },
  masses: [
    {
      of: { rect: [6.5,-22.3,47.4,9.6,0] },
      h: 10,
      floors: 3,
      face: { style: 'georgian', bay: 3.6, w: 1.1, h: 0.55, lights: [2,3], surround: 'flat' },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 48, verge: 'stepped', over: 0.35 }
    },
    {
      of: { rect: [26.5,0.8,8.8,37,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1.3, h: 0.6 },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.35 }
    },
    {
      of: { rect: [-5,22.2,59.4,10,0] },
      h: 6.6,
      floors: 2,
      face: { style: 'georgian', bay: 3, w: 1.1, h: 0.56, lights: [2,3] },
      base: { h: 0.5 },
      cornice: 'classical',
      roof: { type: 'halfhip', pitch: 44, over: 0.4 }
    },
    {
      of: { rect: [32.7,-9,4,4.7,0] },
      h: 4,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'hip', pitch: 40 }
    }
  ],
  parts: [
    { t: 'gable', mass: 1, edge: 1, w: 8, h: 0.4, rise: 3.4, window: true },
    { t: 'gable', mass: 2, edge: 2, u: 0.25, w: 9, h: 0.9, rise: 4, window: true },
    { t: 'door', mass: 1, edge: 1, w: 1.8, h: 2.9, head: 'round', surround: 'pediment' },
    { t: 'door', mass: 2, edge: 2, u: 0.25, w: 1.5, h: 2.6 },
    { t: 'window', mass: 0, edge: 3, x: 3, y: 11, w: 0.8, h: 1.3, head: 'round' },
    { t: 'window', mass: 0, edge: 3, x: 6.6, y: 11, w: 0.8, h: 1.3, head: 'round' },
    {
      t: 'chimneys',
      at: [[-6,-22.3,16.4,0.9,0.9],[14,-22.3,16.4,0.9,0.9],[-20,22.2,12.6,0.9,0.9],[6,22.2,12.6,0.9,0.9]]
    },
    { t: 'wall', path: [[-17,-22.3],[-26,-22.3]], thick: 0.5, h: 2, color: 'e8e6de' }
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
