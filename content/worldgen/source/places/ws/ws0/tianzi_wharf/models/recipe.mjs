// Tianzi Wharf: Ferry wharf building in a Lingnan style: a cream front with a taller gate bay between tall red columns, a black name board with gold characters and brown glazed tile eaves.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tianzi_wharf',
  title: 'Tianzi Wharf',
  anchor: [113.2658393,23.1173901],
  heading: -15.461,
  description: 'Ferry wharf building in a Lingnan style: a cream front with a taller gate bay between tall red columns, a black name board with gold characters and brown glazed tile eaves.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-24.6,11.06],[24.63,11.29],[24.67,-11.49],[-24.56,-11.72]]}], parts: [] };

const design = {
  ground: false,
  front: 2,
  tone: { wall: 'dcc3a6', trim: 'eee2d0', roof: '8c5a40', base: '9a9288', glass: '4a626c', door: '55403a', gold: 'd8a640' },
  mat: { wall: 'stucco', roof: 'tile_glazed', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 8.4,
      floors: [4.4,4],
      face: { bay: 3.4, w: 2.6, h: 0.55, lights: [4,2], surround: 'flat', trim: 'e8d6c0', frame: 'd8d4cc', glass: '56707a' },
      faces: {
        "2": {
          bay: 3.4,
          w: 2.6,
          h: 0.55,
          lights: [4,2],
          surround: 'flat',
          trim: 'e8d6c0',
          frame: 'd8d4cc',
          glass: '56707a',
          rows: { "0": 'blank' }
        }
      },
      base: { h: 1 },
      courses: [1],
      cornice: 'none',
      roof: { type: 'flared', over: 1.3, lift: 0.5, trim: '8a4a32', rise: 2.4, top: 2.4 }
    },
    {
      of: { rect: [0,-10,15,5,0] },
      h: 13,
      floors: [4.4,4,4.6],
      face: { bay: 3.2, w: 2.6, h: 0.55, lights: [4,2], surround: 'flat', trim: 'e8d6c0', frame: 'd8d4cc', glass: '56707a' },
      faces: {
        "2": {
          bay: 3.4,
          w: 2.6,
          h: 0.55,
          lights: [4,2],
          surround: 'flat',
          trim: 'e8d6c0',
          frame: 'd8d4cc',
          glass: '56707a',
          rows: { "0": 'blank', "2": 'blank' }
        }
      },
      base: { h: 1 },
      cornice: 'none',
      roof: { type: 'flared', over: 1.9, lift: 0.9, trim: '8a4a32', rise: 2.6, color: '6a6664' }
    }
  ],
  parts: [
    { t: 'column', at: [-6.4,-13.3], y: 1, h: 12.4, r: 0.65, order: 'doric', color: 'a63a34' },
    { t: 'column', at: [6.4,-13.3], y: 1, h: 12.4, r: 0.65, order: 'doric', color: 'a63a34' },
    { t: 'column', at: [-20,12], y: 1, h: 7.4, r: 0.35, order: 'doric', color: 'a63a34' },
    { t: 'column', at: [-12,12], y: 1, h: 7.4, r: 0.35, order: 'doric', color: 'a63a34' },
    { t: 'column', at: [-4,12], y: 1, h: 7.4, r: 0.35, order: 'doric', color: 'a63a34' },
    { t: 'column', at: [4,12], y: 1, h: 7.4, r: 0.35, order: 'doric', color: 'a63a34' },
    { t: 'column', at: [12,12], y: 1, h: 7.4, r: 0.35, order: 'doric', color: 'a63a34' },
    { t: 'column', at: [20,12], y: 1, h: 7.4, r: 0.35, order: 'doric', color: 'a63a34' },
    { t: 'column', at: [-22.5,-12.2], y: 1, h: 8, r: 0.4, order: 'doric', color: 'a63a34' },
    { t: 'column', at: [-16,-12.2], y: 1, h: 8, r: 0.4, order: 'doric', color: 'a63a34' },
    { t: 'column', at: [16,-12.2], y: 1, h: 8, r: 0.4, order: 'doric', color: 'a63a34' },
    { t: 'column', at: [22.5,-12.2], y: 1, h: 8, r: 0.4, order: 'doric', color: 'a63a34' },
    { t: 'box', at: [0,10,-12.62], size: [9.4,1.9,0.12], color: '1e1c1c', deg: 0, slot: 'trim' },
    { t: 'box', at: [-3,10.45,-12.72], size: [1.1,1.05,0.08], color: 'd8a640', deg: 0, slot: 'trim' },
    { t: 'box', at: [-1,10.45,-12.72], size: [1.1,1.05,0.08], color: 'd8a640', deg: 0, slot: 'trim' },
    { t: 'box', at: [1,10.45,-12.72], size: [1.1,1.05,0.08], color: 'd8a640', deg: 0, slot: 'trim' },
    { t: 'box', at: [3,10.45,-12.72], size: [1.1,1.05,0.08], color: 'd8a640', deg: 0, slot: 'trim' },
    { t: 'box', at: [0,6.7,-12.64], size: [7.4,2.8,0.14], color: '2a2430', deg: 0, slot: 'trim' },
    { t: 'box', at: [0,6.95,-12.74], size: [4.4,2.3,0.08], color: '8a2e30', deg: 0, slot: 'trim' },
    { t: 'box', at: [0,5.3,-13.1], size: [11.6,0.55,1.2], color: 'eee2d0', deg: 0, slot: 'trim' },
    { t: 'box', at: [0,9.55,-12.75], size: [11.6,0.3,0.5], color: 'eee2d0', deg: 0, slot: 'trim' },
    { t: 'door', mass: 1, edge: 2, y: 1, w: 5.4, h: 3.4, lights: [4,1] },
    { t: 'steps', mass: 1, edge: 2, n: 6, w: 11, h: 1, out: 2.6 },
    { t: 'box', at: [-15.5,2,-11.6], size: [7,2.6,0.14], color: '9a9288', deg: 0, slot: 'base' },
    { t: 'box', at: [15.5,2,-11.6], size: [7,2.6,0.14], color: '9a9288', deg: 0, slot: 'base' }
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
