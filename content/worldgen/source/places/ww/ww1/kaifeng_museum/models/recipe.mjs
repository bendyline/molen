// Kaifeng Museum: The new Kaifeng Museum: immense battered walls of golden sandstone, a deep central opening with a broad beamed lintel on slender piers and gilt lettering, and a green glazed-tile roof behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kaifeng_museum',
  title: 'Kaifeng Museum',
  anchor: [114.24798205,34.80454161],
  heading: 0,
  description: 'The new Kaifeng Museum: immense battered walls of golden sandstone, a deep central opening with a broad beamed lintel on slender piers and gilt lettering, and a green glazed-tile roof behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 6,
  ground: false,
  tone: {
    wall: 'd9b57e',
    wall2: 'cda872',
    trim: '4f463c',
    roof: '6f8a64',
    roof2: '6a5a48',
    base: 'b89a70',
    glass: '2b3034',
    door: '2b3034',
    gold: 'd0a640'
  },
  mat: { wall: 'stone_sandstone', wall2: 'stone_sandstone', roof: 'tile_glazed', roof2: 'tile_ceramic' },
  masses: [
    { of: { rect: [-110,2,24,120,0] }, h: 19, hidden: true },
    {
      of: { rect: [0,-1,156,82,0] },
      h: 21,
      floors: 4,
      slot: 'wall2',
      face: { style: 'slits', bay: 6, w: 1.2, h: 0.6 },
      faces: { "2": 'blank' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, color: '8a8478' }
    },
    {
      of: { rect: [0,4,36,36,0] },
      y: 21,
      h: 4,
      floors: 1,
      face: { style: 'modern', bay: 4 },
      base: false,
      cornice: 'eaves',
      roof: { type: 'pyramid', rise: 9, over: 4 }
    },
    {
      of: { rect: [-106.5,-46.5,29,25,0] },
      y: 19,
      h: 3.4,
      floors: 1,
      face: { style: 'slits', bay: 4 },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 28, over: 2.4, lift: 1.2, color: '6a5a48', slot: 'roof2' }
    },
    {
      of: { rect: [109,-46.5,32,25,0] },
      y: 19,
      h: 3.4,
      floors: 1,
      face: { style: 'slits', bay: 4 },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 28, over: 2.4, lift: 1.2, color: '6a5a48', slot: 'roof2' }
    },
    {
      of: { rect: [-106.5,49,29,24,0] },
      y: 19,
      h: 3.4,
      floors: 1,
      face: { style: 'slits', bay: 4 },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 28, over: 2.4, lift: 1.2, color: '6a5a48', slot: 'roof2' }
    },
    {
      of: { rect: [109,49,32,24,0] },
      y: 19,
      h: 3.4,
      floors: 1,
      face: { style: 'slits', bay: 4 },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 28, over: 2.4, lift: 1.2, color: '6a5a48', slot: 'roof2' }
    }
  ],
  parts: [
    { t: 'prism', of: { rect: [-72,49,98,26,0] }, h: 20, inset: 3.4, slot: 'wall', top: 'b89a70' },
    { t: 'prism', of: { rect: [74,49,102,26,0] }, h: 20, inset: 3.4, slot: 'wall', top: 'b89a70' },
    { t: 'prism', of: { rect: [-109.5,-12,23,92,0] }, h: 19, inset: 2.6, slot: 'wall', top: 'b89a70' },
    { t: 'prism', of: { rect: [112,-12,26,92,0] }, h: 19, inset: 2.6, slot: 'wall', top: 'b89a70' },
    { t: 'prism', of: { rect: [0.5,-51,193,14,0] }, h: 19, inset: 2.6, slot: 'wall', top: 'b89a70' },
    { t: 'box', at: [0,13.4,48], size: [52,8.6,17], slot: 'wall' },
    { t: 'box', at: [0,0,40.6], size: [44,13.4,0.4], slot: 'trim', color: '6e5c46' },
    { t: 'box', at: [0,0,41], size: [13,9.5,0.2], slot: 'trim', color: '23272a' },
    {
      t: 'boxes',
      slot: 'trim',
      color: '433c34',
      at: [[0,11.2,54,48,0.9,12,0],[0,12.9,55,50,0.7,12,0],[-22.5,12.1,55.5,0.9,0.8,12,0],[-18,12.1,55.5,0.9,0.8,12,0],[-13.5,12.1,55.5,0.9,0.8,12,0],[-9,12.1,55.5,0.9,0.8,12,0],[-4.5,12.1,55.5,0.9,0.8,12,0],[0,12.1,55.5,0.9,0.8,12,0],[4.5,12.1,55.5,0.9,0.8,12,0],[9,12.1,55.5,0.9,0.8,12,0],[13.5,12.1,55.5,0.9,0.8,12,0],[18,12.1,55.5,0.9,0.8,12,0],[22.5,12.1,55.5,0.9,0.8,12,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '8a7458',
      at: [[-17,0,57,1.5,11.2,1.5,0],[-7,0,57,1.5,11.2,1.5,0],[7,0,57,1.5,11.2,1.5,0],[17,0,57,1.5,11.2,1.5,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e2b33c',
      at: [[-15,16,56.62,4.5,4.6,0.2,0],[-8,16.6,56.6,3.2,3.3,0.16,0],[-3,16.6,56.6,3.2,3.3,0.16,0],[2,16.6,56.6,3.2,3.3,0.16,0],[7,16.6,56.6,3.2,3.3,0.16,0],[12,16.6,56.6,3.2,3.3,0.16,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'bd9a66',
      near: 1,
      at: [[-72,5,60.099999999999994,90,0.25,0.12,0],[74,5,60.099999999999994,90,0.25,0.12,0],[-72,10,59.24999999999999,90,0.25,0.12,0],[74,10,59.24999999999999,90,0.25,0.12,0],[-72,15,58.4,90,0.25,0.12,0],[74,15,58.4,90,0.25,0.12,0]]
    },
    { t: 'box', at: [0,0,60], size: [60,0.5,10], slot: 'base' }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
