// Gainsborough Old Hall: Late medieval manor: close-set black timber framing on white, low tiled roofs, a stone oriel with tall windows on the great hall and a red-brick corner tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gainsborough_old_hall',
  title: 'Gainsborough Old Hall',
  anchor: [-0.7783446,53.40065483],
  heading: -5.711,
  description: 'Late medieval manor: close-set black timber framing on white, low tiled roofs, a stone oriel with tall windows on the great hall and a red-brick corner tower.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 19,
  tone: { wall: 'e2dac6', wall2: '9e5642', trim: '2e2622', roof: '8a5240', base: 'b0a288', glass: '2c3436', door: '4a3424' },
  mat: { wall: 'plaster_lime', wall2: 'brick', roof: 'tile_flat', trim: 'wood_vertical', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-0.5,-8.1,17,10.600000000000001,0] },
      h: 7.4,
      floors: 2,
      face: { style: 'tudor', bay: 3.6, w: 1.6, h: 0.5 },
      pilasters: { bay: 0.9, w: 0.24, d: 0.07, color: '2e2622', caps: false, slot: 'trim' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, over: 0.45, gableColor: 'ded6c4' },
      faces: { "2": { style: 'tudor', bay: 4, w: 1.7, h: 0.68 } }
    },
    {
      of: { rect: [-11.9,-11.45,5.800000000000001,13.899999999999999,0] },
      h: 6.6,
      floors: 2,
      face: { style: 'tudor', bay: 3.6, w: 1.6, h: 0.5 },
      pilasters: { bay: 0.9, w: 0.24, d: 0.07, color: '2e2622', caps: false, slot: 'trim' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.4, gableColor: 'ded6c4' }
    },
    {
      of: { rect: [-22.700000000000003,-11.5,15.8,13.399999999999999,0] },
      h: 6.2,
      floors: 2,
      slot: 'wall2',
      face: { style: 'tudor', bay: 4, w: 1.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, over: 0.3 }
    },
    {
      of: { rect: [-12.45,7.050000000000001,7.700000000000001,23.1,0] },
      h: 5.6,
      floors: 2,
      face: { style: 'tudor', bay: 3.6, w: 1.6, h: 0.5 },
      pilasters: { bay: 0.9, w: 0.24, d: 0.07, color: '2e2622', caps: false, slot: 'trim' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.45, gableColor: 'ded6c4' },
      y: 0.02
    },
    {
      of: { rect: [10.8,-6,5.6,14.8,0] },
      h: 6.6,
      floors: 2,
      face: { style: 'tudor', bay: 3.6, w: 1.6, h: 0.5 },
      pilasters: { bay: 0.9, w: 0.24, d: 0.07, color: '2e2622', caps: false, slot: 'trim' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, over: 0.45, gableColor: 'ded6c4' },
      y: 0.02
    },
    {
      of: { rect: [18.1,2.5999999999999996,9.2,31.8,0] },
      h: 5.8,
      floors: 2,
      face: { style: 'tudor', bay: 3.6, w: 1.6, h: 0.5 },
      pilasters: { bay: 0.9, w: 0.24, d: 0.07, color: '2e2622', caps: false, slot: 'trim' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.45, gableColor: 'ded6c4' },
      y: 0.02
    },
    {
      of: { ring: [[2.9,-12.9],[8.3,-12.9],[8.1,-14.9],[7,-16.1],[4.6,-16.3],[3,-15]] },
      h: 8.4,
      floors: 1,
      y: 0.02,
      slot: 'base',
      color: 'b8aa90',
      face: { style: 'lancet', bay: 1.5, w: 1, h: 0.68 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.6, gap: 0.5, h: 0.5 } }
    },
    {
      of: { circle: [25.6,-13.6,3.9,8,22.5] },
      h: 13.8,
      floors: 4,
      y: 0.02,
      slot: 'wall2',
      face: { style: 'tudor', bay: 3, w: 1 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.7, gap: 0.6, h: 0.6 } }
    }
  ],
  parts: [
    { t: 'tower', at: [22.6,-16], r: 1.05, n: 8, h: 17, slot: 'wall2', belfry: false, top: 'crenel', topH: 0.8 },
    { t: 'tower', at: [28.8,-16], r: 1.05, n: 8, h: 17, slot: 'wall2', belfry: false, top: 'crenel', topH: 0.8 },
    { t: 'tower', at: [28.8,-10.8], r: 1.05, n: 8, h: 17, slot: 'wall2', belfry: false, top: 'crenel', topH: 0.8 },
    {
      t: 'chimneys',
      at: [[-27,-11.5,13.5,1,1],[-20,-11.5,13.5,1,1],[18,5,12.5,0.9,0.9],[-12,8,12,0.9,0.9]],
      color: '9e5642',
      pots: 2
    },
    { t: 'door', mass: 0, edge: 2, u: 0.85, w: 1.6, h: 2.8, head: 'tudor' },
    {
      t: 'rods',
      color: '2e2622',
      lines: [
        [[-8.6,0,-13.42],[-8.6,6.9,-13.42],0.11],
        [[-6.8,0,-13.42],[-6.8,6.9,-13.42],0.11],
        [[-5,0,-13.42],[-5,6.9,-13.42],0.11],
        [[-3.1999999999999993,0,-13.42],[-3.1999999999999993,6.9,-13.42],0.11],
        [[-1.3999999999999995,0,-13.42],[-1.3999999999999995,6.9,-13.42],0.11],
        [[0.40000000000000036,0,-13.42],[0.40000000000000036,6.9,-13.42],0.11],
        [[2.200000000000001,0,-13.42],[2.200000000000001,6.9,-13.42],0.11],
        [[-14.6,0,-18.42],[-14.6,6.2,-18.42],0.11],
        [[-12.799999999999999,0,-18.42],[-12.799999999999999,6.2,-18.42],0.11],
        [[-11,0,-18.42],[-11,6.2,-18.42],0.11],
        [[-9.2,0,-18.42],[-9.2,6.2,-18.42],0.11],
        [[8.4,0,-13.42],[8.4,6.2,-13.42],0.11],
        [[10.200000000000001,0,-13.42],[10.200000000000001,6.2,-13.42],0.11],
        [[12,0,-13.42],[12,6.2,-13.42],0.11],
        [[13.9,0,-13.32],[13.9,5.4,-13.32],0.11],
        [[15.700000000000001,0,-13.32],[15.700000000000001,5.4,-13.32],0.11],
        [[17.5,0,-13.32],[17.5,5.4,-13.32],0.11],
        [[19.3,0,-13.32],[19.3,5.4,-13.32],0.11],
        [[21.1,0,-13.32],[21.1,5.4,-13.32],0.11],
        [[-16,0,18.62],[-16,5.2,18.62],0.11],
        [[-14.2,0,18.62],[-14.2,5.2,18.62],0.11],
        [[-12.4,0,18.62],[-12.4,5.2,18.62],0.11],
        [[-10.6,0,18.62],[-10.6,5.2,18.62],0.11],
        [[13.9,0,18.52],[13.9,5.4,18.52],0.11],
        [[15.700000000000001,0,18.52],[15.700000000000001,5.4,18.52],0.11],
        [[17.5,0,18.52],[17.5,5.4,18.52],0.11],
        [[19.3,0,18.52],[19.3,5.4,18.52],0.11],
        [[21.1,0,18.52],[21.1,5.4,18.52],0.11]
      ]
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
