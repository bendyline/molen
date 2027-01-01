// Cap de Cavalleria Ecomuseum: Whitewashed Menorcan farmhouse at Cap de Cavalleria: low tiled wings, a taller gabled block with a chimney and a small tiled porch at the door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cap_de_cavalleria_ecomuseum',
  title: 'Cap de Cavalleria Ecomuseum',
  anchor: [4.08888109,40.06534894],
  heading: 11.689,
  description: 'Whitewashed Menorcan farmhouse at Cap de Cavalleria: low tiled wings, a taller gabled block with a chimney and a small tiled porch at the door.',
  estimates: ["Outline and wall positions follow the mapped building and 2 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[2.9,-8.17],[-5.44,-7.84],[-5.06,8.65],[3.32,8.54]] },
    { ring: [[3.32,8.54],[15.37,8.15],[14.86,-6.68],[5.82,-6.44],[5.67,-8.27],[2.9,-8.17]] }
  ]
};

const design = {
  front: 3,
  tone: { wall: 'e9e6de', trim: 'f2f0ea', roof: 'a58a70', base: 'd6d2c8', glass: '1f2a26', door: '213a2c' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'plaster_lime' },
  ground: false,
  masses: [
    {
      of: { ring: [[-5.4,-7.8],[-11,-7.6],[-10.8,0.3],[-14.7,0.6],[-14.3,8.9],[-5.1,8.7]] },
      h: 4.1,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.25, maxGable: 12 }
    },
    {
      of: 'part:0',
      h: 6.4,
      floors: 2,
      face: 'blank',
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 22, dir: 0, over: 0.3, maxGable: 18 }
    },
    {
      of: 'part:1',
      h: 4.3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 20, dir: 0, over: 0.25, maxGable: 16 }
    },
    {
      of: { rect: [6.4,9.8,7.6,3,0] },
      y: 0.02,
      h: 2.9,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.35 }
    }
  ],
  gutter: false,
  parts: [
    { t: 'door', mass: 0, edge: 4, u: 0.52, w: 1.1, h: 2.8, steps: 0 },
    { t: 'window', mass: 0, edge: 4, u: 0.17, y: 1.1, w: 0.75, h: 1.7, head: 'flat', surround: 'none', frame: '213a2c' },
    { t: 'window', mass: 0, edge: 4, u: 0.84, y: 1.1, w: 0.75, h: 1.7, head: 'flat', surround: 'none', frame: '213a2c' },
    { t: 'window', mass: 0, edge: 4, u: 0.34, y: 4, w: 0.35, h: 0.5, head: 'flat', surround: 'none', frame: '213a2c' },
    { t: 'window', mass: 0, edge: 4, u: 0.66, y: 4, w: 0.35, h: 0.5, head: 'flat', surround: 'none', frame: '213a2c' },
    { t: 'window', mass: 1, edge: 2, u: 0.5, y: 1.1, w: 2.4, h: 1.6, head: 'flat', surround: 'none', frame: '213a2c' },
    { t: 'window', mass: 1, edge: 2, u: 0.5, y: 4.4, w: 1.2, h: 1.5, head: 'flat', surround: 'none', frame: '213a2c' },
    { t: 'door', mass: 3, edge: 0, u: 0.45, w: 2, h: 2.4, steps: 0, color: '1d201e' },
    { t: 'window', mass: 3, edge: 0, u: 0.84, y: 1.1, w: 0.7, h: 1, head: 'flat', surround: 'none', frame: '213a2c' },
    { t: 'window', mass: 2, edge: 2, u: 0.9, y: 1.2, w: 0.8, h: 1.2, head: 'flat', surround: 'none', frame: '213a2c' },
    { t: 'chimneys', at: [[2.2,0.5,9.2,0.9,0.9,0],[-9.5,-1,6.4,2.4,0.6,90]] },
    { t: 'box', at: [-14.8,0,9.2], size: [0.5,1.2,0.5], color: 'e9e6de' }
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
