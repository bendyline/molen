// Granite Island Lighthouse: Granite Island Lighthouse on Lake Superior: a two-storey gabled keeper’s house of rough grey granite with light stone corners, and a square tower projecting from its front with a railed gallery and small dark octagonal lantern.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'granite_island_lighthouse',
  title: 'Granite Island Lighthouse',
  anchor: [-87.41213444,46.72076596],
  heading: -30,
  description: 'Granite Island Lighthouse on Lake Superior: a two-storey gabled keeper’s house of rough grey granite with light stone corners, and a square tower projecting from its front with a railed gallery and small dark octagonal lantern.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  tone: { wall: '77726a', trim: 'dedbd1', roof: '55524e', base: '6d675e', glass: '36424a', door: '3a3430' },
  mat: { wall: 'stone_drywall', trim: 'stone_limestone', roof: 'shingle_asphalt', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[-6.6,1.2],[6.1,1.1],[6.4,16.4],[-6,16.7]] },
      h: 5.6,
      floors: 2,
      face: { style: 'cottage', bay: 3.6, w: 1, h: 0.58, lights: [2,2], surround: 'lintel', trim: 'dedbd1' },
      base: { h: 0.6 },
      quoins: 'b9b4a8',
      cornice: 'eaves',
      corniceColor: 'e4e1d8',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.4, verge: 'board', maxGable: 16 }
    },
    {
      of: { ring: [[-2.1,2],[2.1,2],[2.1,-2],[-2.1,-2]] },
      y: 0.02,
      h: 10.4,
      floors: 3,
      face: 'blank',
      base: { h: 0.6 },
      quoins: 'b9b4a8',
      cornice: 'simple',
      corniceColor: 'b9b4a8',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 2, w: 1.1, h: 2.3, y: 0.3, steps: 2 },
    { t: 'window', mass: 1, edge: 2, y: 4, w: 1.1, h: 1.7, head: 'flat' },
    { t: 'window', mass: 1, edge: 2, y: 7.5, w: 1.1, h: 1.7, head: 'flat' },
    {
      t: 'beacon',
      at: [0,0],
      y: 10.4,
      h: 0.3,
      r: 1.9,
      top: 1.9,
      n: 4,
      color: '2b2d30',
      door: false,
      windows: false,
      gallery: { out: 0.45, style: 'plain', color: '34363a' },
      lantern: { r: 1.3, h: 1.4, sill: 0.8, n: 8, color: '3a2c2a', roof: '2e2a2a', top: 'dome', rise: 0.85, vane: true }
    },
    { t: 'chimneys', at: [[-3.4,13,10.4,0.8,0.8,0]], color: '8a4a3c' }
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
