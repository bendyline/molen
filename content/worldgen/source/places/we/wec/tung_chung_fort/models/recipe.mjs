// Tung Chung Fort: Granite fort gate with a round-arched passage under a small grey brick gatehouse with tiled gable roof, the rampart terrace with old cannon on each side, and a stone house behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tung_chung_fort',
  title: 'Tung Chung Fort',
  anchor: [113.93613591,22.27783712],
  heading: -24,
  description: 'Granite fort gate with a round-arched passage under a small grey brick gatehouse with tiled gable roof, the rampart terrace with old cannon on each side, and a stone house behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'b29a74',
    wall2: '8a877e',
    trim: 'c8b694',
    roof: '45484c',
    base: '9a8f7a',
    glass: '26282a',
    door: '3a3430',
    metal: '3c3a38'
  },
  mat: { wall: 'stone_sandstone', wall2: 'stone_granite', roof: 'tile_ceramic', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [0,0,6.4,4.4,0] },
      y: 5.6,
      h: 3.6,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      faces: { "2": { style: 'slits', n: 1, w: 0.9, h: 0.4 } },
      base: false,
      cornice: 'band',
      roof: { type: 'gable', pitch: 24, over: 0.35 }
    },
    {
      of: { ring: [[-13.6,23],[13,7.4],[17,13],[-10,29]] },
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.6, w: 1.1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 27, over: 0.3 }
    }
  ],
  parts: [
    { t: 'gate', at: [0,0], deg: 0, w: 11, h: 5.6, thick: 5.4, arches: [{"w":3.2,"h":4.4}] },
    { t: 'boxes', slot: 'trim', at: [[0,4.65,-2.76,3.6,0.7,0.12,0]] },
    { t: 'wall', path: [[-28,0.6],[-5.6,0.6]], h: 4.2, thick: 4 },
    { t: 'wall', path: [[5.6,0.6],[24,0.6]], h: 4.2, thick: 4 },
    { t: 'boxes', slot: 'base', color: 'a8a398', at: [[-25,4.2,0.3,1.4,0.7,1.4,0]] },
    { t: 'rods', color: '3c3a38', lines: [[[-25,5.3,-1.7],[-25,5.2,1.5],0.27]] },
    { t: 'boxes', slot: 'base', color: 'a8a398', at: [[-20,4.2,0.3,1.4,0.7,1.4,0]] },
    { t: 'rods', color: '3c3a38', lines: [[[-20,5.3,-1.7],[-20,5.2,1.5],0.27]] },
    { t: 'boxes', slot: 'base', color: 'a8a398', at: [[-15,4.2,0.3,1.4,0.7,1.4,0]] },
    { t: 'rods', color: '3c3a38', lines: [[[-15,5.3,-1.7],[-15,5.2,1.5],0.27]] },
    { t: 'boxes', slot: 'base', color: 'a8a398', at: [[-10,4.2,0.3,1.4,0.7,1.4,0]] },
    { t: 'rods', color: '3c3a38', lines: [[[-10,5.3,-1.7],[-10,5.2,1.5],0.27]] },
    { t: 'boxes', slot: 'base', color: 'a8a398', at: [[10,4.2,0.3,1.4,0.7,1.4,0]] },
    { t: 'rods', color: '3c3a38', lines: [[[10,5.3,-1.7],[10,5.2,1.5],0.27]] },
    { t: 'boxes', slot: 'base', color: 'a8a398', at: [[15,4.2,0.3,1.4,0.7,1.4,0]] },
    { t: 'rods', color: '3c3a38', lines: [[[15,5.3,-1.7],[15,5.2,1.5],0.27]] },
    { t: 'boxes', slot: 'base', color: 'a8a398', at: [[20,4.2,0.3,1.4,0.7,1.4,0]] },
    { t: 'rods', color: '3c3a38', lines: [[[20,5.3,-1.7],[20,5.2,1.5],0.27]] }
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
