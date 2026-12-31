// The Wizarding World of Harry Potter (Universal Orlando Resort): Hogsmeade village in Universal Islands of Adventure, Orlando. Crooked dark-stone shops with very steep snow-covered roofs, small dormers and clusters of tall chimneys line a narrow street, entered past a snow-capped arch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_wizarding_world_of_harry_potter_universal_orlando_resort',
  title: 'The Wizarding World of Harry Potter (Universal Orlando Resort)',
  anchor: [-81.4734,28.4728],
  heading: 0,
  description: 'Hogsmeade village in Universal Islands of Adventure, Orlando. Crooked dark-stone shops with very steep snow-covered roofs, small dormers and clusters of tall chimneys line a narrow street, entered past a snow-capped arch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[14.73,-1.68],[13.15,3.3],[22.86,3.56],[23.13,-0.9]]}], parts: [] };

const design = {
  tone: {
    wall: '6e6258',
    wall2: '5d5048',
    roof: 'eef1f3',
    trim: '4b423c',
    base: '5a5049',
    glass: '3a3a34',
    door: '3a2c22',
    metal: '3c3835'
  },
  mat: { wall: 'stone_drywall', wall2: 'wood_vertical', roof: 'plaster_lime', trim: 'wood_plain', base: 'stone_drywall' },
  masses: [
    {
      of: {
        ring: [[37.6,13.3],[39.7,23],[34.9,24.6],[30.2,30.1],[27.6,27.7],[23.1,29],[22.6,26.9],[21.6,26.6],[20.2,22.5],[20.8,13],[21.6,10.7],[33.4,11.2]]
      },
      h: 3.6,
      floors: 1,
      face: { style: 'shop', bay: 3.4, w: 2.2, lights: [4,3] },
      base: { h: 0.6 },
      roof: { type: 'flat', color: '5a524c' }
    },
    {
      of: { ring: [[28.6,-11.7],[41.2,-16.9],[51.7,-20.8],[54.4,-17.4],[49.1,-9.6],[41.8,-1.4],[37,2],[28.9,1.5],[22.9,-7.5]] },
      h: 3.6,
      floors: 1,
      face: { style: 'shop', bay: 3.4, w: 2.2, lights: [4,3] },
      base: { h: 0.6 },
      roof: { type: 'flat', color: '5a524c' }
    },
    {
      of: 'plan',
      h: 4.2,
      floors: 1,
      face: { style: 'tudor', bay: 3, w: 1.5 },
      roof: { type: 'gable', pitch: 58, over: 0.3, verge: 'board' }
    },
    {
      of: { rect: [24.2,20.2,7.2,17.4,2] },
      h: 5.6,
      floors: 2,
      slot: 'wall',
      face: { style: 'tudor', bay: 3.2, w: 1.3, lights: [3,4], surround: 'flat' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 57, dir: 92, over: 0.35, verge: 'board', trim: '3f3732' }
    },
    {
      of: { rect: [33.6,17,8,10,-10] },
      h: 5.2,
      floors: 2,
      slot: 'wall2',
      face: { style: 'tudor', bay: 3.2, w: 1.3, lights: [3,4], surround: 'flat' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 60, dir: 80, over: 0.35, verge: 'board', trim: '3f3732' }
    },
    {
      of: { rect: [31.4,25,8.4,6.4,-20] },
      h: 5,
      floors: 2,
      slot: 'wall',
      face: { style: 'tudor', bay: 3.2, w: 1.3, lights: [3,4], surround: 'flat' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 60, dir: -20, over: 0.35, verge: 'board', trim: '3f3732' }
    },
    {
      of: { rect: [29.6,13.4,5.4,5.6,0] },
      h: 7,
      floors: 2,
      slot: 'wall',
      face: { style: 'tudor', bay: 3.2, w: 1.3, lights: [3,4], surround: 'flat' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 62, dir: 90, over: 0.35, verge: 'board', trim: '3f3732' }
    },
    {
      of: { rect: [28.4,-3.6,7.4,9.4,-32] },
      h: 5.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'tudor', bay: 3.2, w: 1.3, lights: [3,4], surround: 'flat' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 62, dir: 58, over: 0.35, verge: 'board', trim: '3f3732' }
    },
    {
      of: { rect: [34.6,-2.8,5.6,9.4,4] },
      h: 6.6,
      floors: 2,
      slot: 'wall',
      face: { style: 'tudor', bay: 3.2, w: 1.3, lights: [3,4], surround: 'flat' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 62, dir: 94, over: 0.35, verge: 'board', trim: '3f3732' }
    },
    {
      of: { rect: [39.4,-6.4,6.4,8.6,34] },
      h: 5.4,
      floors: 2,
      slot: 'wall',
      face: { style: 'tudor', bay: 3.2, w: 1.3, lights: [3,4], surround: 'flat' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 60, dir: 124, over: 0.35, verge: 'board', trim: '3f3732' }
    },
    {
      of: { rect: [43.8,-10.2,5.4,8.4,40] },
      h: 6.8,
      floors: 2,
      slot: 'wall2',
      face: { style: 'tudor', bay: 3.2, w: 1.3, lights: [3,4], surround: 'flat' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 62, dir: 130, over: 0.35, verge: 'board', trim: '3f3732' }
    },
    {
      of: { rect: [48.6,-15,6.6,7.4,36] },
      h: 5.2,
      floors: 2,
      slot: 'wall',
      face: { style: 'tudor', bay: 3.2, w: 1.3, lights: [3,4], surround: 'flat' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 60, dir: 126, over: 0.35, verge: 'board', trim: '3f3732' }
    },
    {
      of: { rect: [35.4,-10.6,12,5.4,-20] },
      h: 5,
      floors: 2,
      slot: 'wall',
      face: { style: 'tudor', bay: 3.2, w: 1.3, lights: [3,4], surround: 'flat' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 58, dir: -20, over: 0.35, verge: 'board', trim: '3f3732' }
    }
  ],
  parts: [
    { t: 'dormers', mass: 3, edge: 3, n: 4, w: 1.1, h: 1.1, rise: 1.5, in: 1.6 },
    { t: 'dormers', mass: 4, edge: 1, n: 2, w: 1.1, h: 1.1, rise: 1.5, in: 1.6 },
    { t: 'dormers', mass: 7, edge: 3, n: 1, w: 1.1, h: 1.1, rise: 1.5, in: 1.6 },
    {
      t: 'chimneys',
      from: 3,
      pots: 1,
      potColor: '3c3632',
      color: '5d5249',
      trim: '4b423c',
      at: [[21.6,12.6,13.6,1.1,1],[23.9,14.4,14.6,1,1],[26.8,20.5,13.8,1.1,1],[26.4,27.2,13.4,1,1],[24.4,28,14.8,0.9,0.9],[31.8,12.2,14.4,1,1],[27.6,11.6,15.6,1,1],[36.6,14.2,13.8,1,1],[37.4,20.4,13.4,1,1],[33.4,26.6,13,1,1],[29.6,27.4,14.2,0.9,0.9],[25,-5.6,13.8,1.1,1],[27,-8,14.8,1,1],[31.4,-1,15.2,1,1],[32.4,-6.4,13.6,1,1],[36.8,-1.2,14.6,1,1],[38.2,-9.4,15,1,1],[41.8,-6.2,13.6,1,1],[44,-13.6,14.8,1,1],[46.6,-8.6,13.8,1,1],[50.6,-17,14,1,1],[40.6,-13.6,13.4,1,1],[16.2,0,11.4,1,1],[21.8,2,12,1,1]]
    },
    {
      t: 'tower',
      at: [20.6,27.4],
      n: 8,
      w: 3,
      h: 8.6,
      stages: [1,1],
      shrink: 0.94,
      belfry: { n: 1, w: 0.6, h: 0.5, head: 'pointed', surround: 'none' },
      top: 'spire',
      topH: 8.4,
      topColor: '4d4540',
      finial: 'spire',
      finialH: 1.4,
      color: '625750'
    },
    {
      t: 'tower',
      at: [34.4,-7],
      n: 4,
      w: 2.2,
      h: 12.4,
      stages: [2,1],
      shrink: 0.9,
      belfry: { n: 1, w: 0.9, h: 0.6, surround: 'none' },
      top: 'spire',
      topH: 4.6,
      topColor: '4d4540',
      finial: 'vane',
      finialH: 1.4,
      color: '625750'
    },
    {
      t: 'gate',
      at: [11.55,5.8],
      deg: -72.9,
      w: 16,
      h: 4.4,
      thick: 1.7,
      arches: [{"w":4.4,"h":3.6,"u":0.5,"head":"pointed"}],
      color: '5f544b',
      cornice: 'none'
    },
    { t: 'sheet', slot: 'roof', color: 'eef1f3', faces: [] },
    {
      t: 'boxes',
      slot: 'roof',
      color: 'eef1f3',
      at: [[9.49,4.4,12.49,2.02,0.5,2.1,-72.9],[10.08,4.4,10.58,2.02,0.95,2.1,-72.9],[10.67,4.4,8.67,2.02,1.5,2.1,-72.9],[11.26,4.4,6.76,2.02,2,2.1,-72.9],[11.84,4.4,4.84,2.02,2.2,2.1,-72.9],[12.43,4.4,2.93,2.02,2,2.1,-72.9],[13.02,4.4,1.02,2.02,1.4,2.1,-72.9],[13.61,4.4,-0.89,2.02,0.7,2.1,-72.9]]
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
