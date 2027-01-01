// The Navy's Tiffany Chapel: St Peter's Chapel on Mare Island: a small shingled chapel with a steep gable over a large three-part window and a white cross, and beside it a square entrance tower with a tall pyramid cap of shingles.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_peter_s_chapel_mare_island',
  title: 'The Navy\'s Tiffany Chapel',
  anchor: [-122.2704376,38.0942648],
  heading: 278,
  description: 'St Peter\'s Chapel on Mare Island: a small shingled chapel with a steep gable over a large three-part window and a white cross, and beside it a square entrance tower with a tall pyramid cap of shingles.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '75463a', trim: 'e4dcc4', roof: '6b5a4c', roof2: '5e4434', base: '5a4a40', glass: '39444c', door: '3a2820' },
  mat: { wall: 'wood_painted_shingle', roof: 'shingle_cedar', roof2: 'shingle_cedar' },
  masses: [
    {
      of: { rect: [-0.75,6.2,10.5,15.4,0] },
      h: 4,
      floors: 1,
      face: { style: 'georgian', bay: 2.2, w: 1.1, h: 0.42, sillAt: 0.3, surround: 'flat', trim: 'e4dcc4', frame: 'e4dcc4' },
      faces: { "0": 'blank' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, over: 0.6, dir: 90, verge: 'board', trim: 'e4dcc4' }
    },
    {
      of: { rect: [-0.35,-5.3,15.8,7.6,0] },
      h: 4,
      floors: 1,
      face: { style: 'georgian', bay: 2.2, w: 1.1, h: 0.42, sillAt: 0.3, surround: 'flat', trim: 'e4dcc4', frame: 'e4dcc4' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, over: 0.5, dir: 0 }
    },
    {
      of: { rect: [-0.7,-10.9,3.9,4.2,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'georgian', bay: 2.2, w: 1.1, h: 0.42, sillAt: 0.3, surround: 'flat', trim: 'e4dcc4', frame: 'e4dcc4' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, over: 0.4, dir: 90 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [6.1,11.4],
      w: 4.2,
      d: 4.6,
      h: 6.8,
      stages: [3.8,2.4],
      shrink: 0.9,
      belfry: { n: 3, w: 0.55, h: 0.55, head: 'flat' },
      faces: { "0": null, "1": { style: 'georgian', n: 1, w: 0.9, h: 0.4 } },
      top: 'pyramid',
      topH: 7,
      topColor: '5e4434',
      topSlot: 'roof2',
      finial: 'cross',
      y: 0.02
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 5.25,
      y: 1.1,
      w: 4.6,
      h: 4.2,
      head: 'round',
      lights: [3,3],
      trim: 'e4dcc4',
      frame: 'e4dcc4'
    },
    { t: 'box', at: [-0.75,6.4,14.1], size: [0.28,2,0.14], color: 'f4f2ea', deg: 0 },
    { t: 'box', at: [-0.75,7.55,14.1], size: [1.2,0.28,0.16], color: 'f4f2ea', deg: 0 },
    { t: 'door', mass: 0, edge: 0, x: 10.1, w: 0.1, h: 0.1 },
    {
      t: 'sheet',
      color: '6b5a4c',
      faces: [
        [[4.3,3.2,15.2],[6.2,5.3,15.2],[6.2,5.3,13.6],[4.3,3.2,13.6]],
        [[6.2,5.3,15.2],[8.1,3.2,15.2],[8.1,3.2,13.6],[6.2,5.3,13.6]]
      ],
      slot: 'roof'
    },
    { t: 'sheet', color: 'e4dcc4', faces: [[[4.6,3.3,15.05],[7.8,3.3,15.05],[6.2,5,15.05]]], slot: 'trim' },
    { t: 'sheet', color: '75463a', faces: [[[5,3.45,15.09],[7.4,3.45,15.09],[6.2,4.7,15.09]]], slot: 'trim' },
    { t: 'box', at: [4.7,0.7,15], size: [0.22,2.6,0.22], color: 'e4dcc4', deg: 0 },
    { t: 'box', at: [7.7,0.7,15], size: [0.22,2.6,0.22], color: 'e4dcc4', deg: 0 },
    { t: 'box', at: [6.2,0,13.8], size: [2,2.7,0.14], color: '3a2820', deg: 0 },
    { t: 'box', at: [6.2,0,15.9], size: [3,0.35,1.2], color: 'b8b0a2', deg: 0 }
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
