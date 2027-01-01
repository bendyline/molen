// Old Stone House (Washington, D.C.): The Old Stone House in Georgetown: an eighteenth-century cottage of rough grey-brown fieldstone with steep shingle roofs, dormers, tall brick gable chimneys on stone breasts and an outside wooden stair on the street front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'old_stone_house_washington_d_c',
  title: 'Old Stone House (Washington, D.C.)',
  anchor: [-77.0603612,38.9053894],
  heading: 0.007734,
  description: 'The Old Stone House in Georgetown: an eighteenth-century cottage of rough grey-brown fieldstone with steep shingle roofs, dormers, tall brick gable chimneys on stone breasts and an outside wooden stair on the street front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 2,
  tone: { wall: '8f7f6a', trim: 'cdb98f', roof: '635e58', base: '7d705e', glass: '343c42', door: 'b79a6c' },
  mat: { wall: 'stone_drywall', roof: 'shingle_cedar' },
  masses: [
    {
      of: { rect: [0,3.6,9.5,6.4,0] },
      h: 5.6,
      floors: [2.8,2.8],
      face: {
        style: 'cottage',
        bay: 3,
        w: 0.95,
        h: 0.58,
        frame: 'e6dcc0',
        surround: 'lintel',
        shutters: { color: 'b49a74', kind: 'board' }
      },
      faces: { "0": 'blank' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 44, dir: 0, over: 0.3, verge: 'board', gableColor: '8f7f6a' }
    },
    {
      of: { rect: [-1.45,-3.2,6.6,7.2,0] },
      h: 5.2,
      floors: [2.7,2.5],
      face: { style: 'cottage', bay: 2.4, w: 0.9, h: 0.58, frame: 'e6dcc0', shutters: { color: 'b49a74', kind: 'board' } },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 44, dir: 90, over: 0.3, verge: 'board', gableColor: '8f7f6a' }
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, edge: 0, n: 2, w: 1.1, h: 1.2, roof: 'gable' },
    { t: 'dormers', mass: 1, edge: 1, n: 2, w: 1.1, h: 1.2, roof: 'gable' },
    { t: 'box', at: [-0.3,0,6.86], size: [1.15,2.15,0.1], color: 'b79a6c' },
    { t: 'box', at: [-0.3,2.9,6.86], size: [1.15,2.15,0.1], color: 'b79a6c' },
    { t: 'window', mass: 0, edge: 0, u: 0.14, y: 0.8, w: 1, h: 1.3, head: 'flat', surround: 'lintel' },
    { t: 'window', mass: 0, edge: 0, u: 0.86, y: 0.8, w: 1, h: 1.3, head: 'flat', surround: 'lintel' },
    { t: 'window', mass: 0, edge: 0, u: 0.14, y: 3.45, w: 0.95, h: 1.6, head: 'flat', surround: 'lintel' },
    { t: 'window', mass: 0, edge: 0, u: 0.86, y: 3.45, w: 0.95, h: 1.6, head: 'flat', surround: 'lintel' },
    { t: 'box', at: [0.2,2.7,7.5], size: [2.8,0.18,1.4], color: 'a58b64' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'a58b64',
      at: [[-4.2,0.15,7.7,0.4,0.16,0.95],[-3.8000000000000003,0.49,7.7,0.4,0.16,0.95],[-3.4000000000000004,0.8300000000000001,7.7,0.4,0.16,0.95],[-3,1.17,7.7,0.4,0.16,0.95],[-2.6,1.51,7.7,0.4,0.16,0.95],[-2.2,1.85,7.7,0.4,0.16,0.95],[-1.7999999999999998,2.19,7.7,0.4,0.16,0.95],[-1.4,2.5300000000000002,7.7,0.4,0.16,0.95]]
    },
    {
      t: 'rods',
      color: 'bfa376',
      lines: [
        [[1.5,0,8.1],[1.5,2.7,8.1],0.09],
        [[-1.1,0,8.1],[-1.1,2.7,8.1],0.09],
        [[-1.1,3.8,8.15],[1.55,3.8,8.15],0.06],
        [[-4.4,1.05,8.2],[-1.2,3.8,8.2],0.06],
        [[-4.4,0.1,8.2],[-4.4,1.05,8.2],0.06],
        [[-2.8,1.45,8.2],[-2.8,2.45,8.2],0.05],
        [[1.55,2.85,8.15],[1.55,3.8,8.15],0.06],
        [[0.2,2.85,8.15],[0.2,3.8,8.15],0.05]
      ]
    },
    { t: 'box', at: [4.95,0,3.6], size: [0.7,5,2.4], slot: 'base' },
    { t: 'box', at: [4.95,5,3.6], size: [0.62,2.4,1.6], slot: 'base', color: '806f5c' },
    { t: 'box', at: [4.95,7.4,3.6], size: [0.66,4.4,1.2], color: '9a4f3c' },
    { t: 'box', at: [-1.45,0,-6.95], size: [1.6,5,0.5], slot: 'base' },
    { t: 'chimneys', at: [[-1.45,-6.4,10,0.9,0.6]], color: '9a4f3c' },
    { t: 'chimneys', at: [[-4.3,3.6,10,0.6,1]], color: '9a4f3c' }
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
