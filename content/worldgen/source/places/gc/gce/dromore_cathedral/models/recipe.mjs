// Dromore Cathedral: Dromore Cathedral: a small church of dark grey rubble with buff stone dressings, a square battlemented clock tower at the west end, steep slate roofs and a rounded apse with a conical roof at the east.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dromore_cathedral',
  title: 'Dromore Cathedral',
  anchor: [-6.15176771,54.4146795],
  heading: 94.39870535,
  description: 'Dromore Cathedral: a small church of dark grey rubble with buff stone dressings, a square battlemented clock tower at the west end, steep slate roofs and a rounded apse with a conical roof at the east.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 7,
  ground: false,
  tone: { wall: '77756f', trim: 'b9a888', roof: '50545c', base: '66645f', glass: '2d333b', door: 'b5621f' },
  mat: { wall: 'stone_drywall', trim: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [0.4,0.6,14,23.6,0] },
      h: 6.2,
      floors: 1,
      face: { style: 'lancet', bay: 4.2, w: 1.3, h: 0.66, sillAt: 0.2, lights: [2,3], surround: 'arch', trim: 'b9a888' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, over: 0.3, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [-8.3,-4,6,12.8,0] },
      h: 5.2,
      floors: 1,
      face: { style: 'lancet', bay: 4.2, w: 1, h: 0.6, sillAt: 0.2, lights: [2,3], surround: 'arch', trim: 'b9a888' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 44, over: 0.3, dir: 0, verge: 'coped' }
    },
    {
      of: { apse: [3,-11.6,5.4,270,16,1] },
      h: 8.2,
      floors: 1,
      face: { style: 'lancet', bay: 3, w: 1.1, h: 0.55, sillAt: 0.2, lights: [2,3], surround: 'arch', trim: 'b9a888' },
      courses: false,
      cornice: 'classical',
      roof: { type: 'cone', rise: 5.4, over: 0.4 }
    },
    {
      of: { rect: [8.9,-11,3.9,5.2,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'lancet', bay: 4.2, w: 0.9, h: 0.5, sillAt: 0.2, lights: [2,3], surround: 'arch', trim: 'b9a888' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, over: 0.3, dir: 90 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [3.9,13.7],
      w: 7,
      d: 7,
      deg: -3,
      h: 19.6,
      stages: [7,6,6.6],
      shrink: 0.975,
      belfry: { n: 1, w: 1.2, h: 0.5, head: 'round' },
      clock: { r: 1, at: 0.84 },
      cornice: 'simple',
      top: 'crenel',
      crenel: { w: 1, gap: 0.8 },
      parapet: 1.6,
      y: 0.02
    },
    { t: 'door', mass: 0, edge: 0, x: 11.2, w: 1.7, h: 3.2, head: 'round', surround: 'arch' },
    { t: 'box', at: [3.9,0,17.3], size: [1.6,2.9,0.12], color: 'b5621f', deg: 0 },
    { t: 'box', at: [3.9,2.9,17.3], size: [1.9,0.35,0.16], color: 'b9a888', deg: 0 },
    { t: 'window', mass: 0, edge: 0, x: 3.4, y: 2, w: 2.2, h: 4.6, head: 'pointed', surround: 'arch', lights: [3,3] },
    { t: 'rose', mass: 1, edge: 3, y: 8, r: 0.8, petals: 6 },
    { t: 'chimneys', at: [[6.6,-9.4,12.6,1.1,1.1]] },
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 4.2, w: 0.6, d: 0.55, h: 4.8 },
    {
      t: 'rods',
      color: '2b2d30',
      lines: [[[3,14.1,-13.33],[3,15.1,-13.33],0.08],[[2.4,14.8,-13.33],[3.6,14.8,-13.33],0.06]]
    }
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
