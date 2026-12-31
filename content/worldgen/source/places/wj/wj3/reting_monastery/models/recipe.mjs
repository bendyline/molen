// Reting Monastery: Reting Monastery north of Lhasa: a Tibetan assembly hall with battered red walls, a dark brush-wood frieze, black door curtains with white endless knots under a white awning, and gilded ornaments on the flat roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'reting_monastery',
  title: 'Reting Monastery',
  anchor: [91.5134659,30.31058],
  heading: 75,
  description: 'Reting Monastery north of Lhasa: a Tibetan assembly hall with battered red walls, a dark brush-wood frieze, black door curtains with white endless knots under a white awning, and gilded ornaments on the flat roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8e3a2e', trim: 'd8d0c0', roof: '8c8478', base: '8a7f70', glass: '2a2220', door: '3a2018', gold: 'c9a046' },
  mat: { wall: 'plaster_lime', roof: 'gravel', trim: 'wood_painted_lap', gold: 'metal_painted' },
  masses: [
    {
      of: { rect: [-6,-26,42,16,0] },
      h: 9,
      floors: 2,
      face: { style: 'slits', bay: 3.4, w: 1.1, h: 0.34, sillAt: 0.5, surround: 'lintel', frame: '221c1c', trim: 'e8e2d6' },
      faces: {  },
      base: { h: 0.6, color: '8a7f70' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, coping: '4a2a24' },
      y: 0.02
    },
    {
      of: { rect: [9,-1.5,13,33,0] },
      h: 6.4,
      floors: 2,
      face: { style: 'slits', bay: 3.4, w: 1.1, h: 0.34, sillAt: 0.5, surround: 'lintel', frame: '221c1c', trim: 'e8e2d6' },
      faces: {  },
      base: { h: 0.6, color: '8a7f70' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, coping: '4a2a24' },
      y: 0.02
    },
    {
      of: { rect: [-21.5,1,11,38,0] },
      h: 6,
      floors: 2,
      face: { style: 'slits', bay: 3.4, w: 1.1, h: 0.34, sillAt: 0.5, surround: 'lintel', frame: '221c1c', trim: 'e8e2d6' },
      faces: {  },
      base: { h: 0.6, color: '8a7f70' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, coping: '4a2a24' },
      y: 0.02
    },
    {
      of: { rect: [0,13.6,32,11,0] },
      h: 4.4,
      floors: 2,
      face: { style: 'slits', bay: 3.4, w: 1.1, h: 0.34, sillAt: 0.5, surround: 'lintel', frame: '221c1c', trim: 'e8e2d6' },
      faces: {  },
      base: { h: 0.6, color: '8a7f70' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, coping: '4a2a24' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'box', at: [-6,7.9,-17.94], size: [42.1,1.05,0.12], color: '4a2a24', slot: 'wall', deg: 0 },
    { t: 'box', at: [-6,7.9,-34.06], size: [42.1,1.05,0.12], color: '4a2a24', slot: 'wall', deg: 0 },
    { t: 'box', at: [-27.06,7.9,-26], size: [0.12,1.05,16], color: '4a2a24', slot: 'wall', deg: 0 },
    { t: 'box', at: [15.06,7.9,-26], size: [0.12,1.05,16], color: '4a2a24', slot: 'wall', deg: 0 },
    { t: 'box', at: [9,5.300000000000001,15.06], size: [13.1,1.05,0.12], color: '4a2a24', slot: 'wall', deg: 0 },
    { t: 'box', at: [9,5.300000000000001,-18.06], size: [13.1,1.05,0.12], color: '4a2a24', slot: 'wall', deg: 0 },
    { t: 'box', at: [2.44,5.300000000000001,-1.5], size: [0.12,1.05,33], color: '4a2a24', slot: 'wall', deg: 0 },
    { t: 'box', at: [15.56,5.300000000000001,-1.5], size: [0.12,1.05,33], color: '4a2a24', slot: 'wall', deg: 0 },
    { t: 'box', at: [-21.5,4.9,20.06], size: [11.1,1.05,0.12], color: '4a2a24', slot: 'wall', deg: 0 },
    { t: 'box', at: [-21.5,4.9,-18.06], size: [11.1,1.05,0.12], color: '4a2a24', slot: 'wall', deg: 0 },
    { t: 'box', at: [-27.06,4.9,1], size: [0.12,1.05,38], color: '4a2a24', slot: 'wall', deg: 0 },
    { t: 'box', at: [-15.94,4.9,1], size: [0.12,1.05,38], color: '4a2a24', slot: 'wall', deg: 0 },
    { t: 'box', at: [0,3.3000000000000003,19.16], size: [32.1,1.05,0.12], color: '4a2a24', slot: 'wall', deg: 0 },
    { t: 'box', at: [0,3.3000000000000003,8.04], size: [32.1,1.05,0.12], color: '4a2a24', slot: 'wall', deg: 0 },
    { t: 'box', at: [-16.06,3.3000000000000003,13.6], size: [0.12,1.05,11], color: '4a2a24', slot: 'wall', deg: 0 },
    { t: 'box', at: [16.06,3.3000000000000003,13.6], size: [0.12,1.05,11], color: '4a2a24', slot: 'wall', deg: 0 },
    { t: 'box', at: [-7,0,-17.75], size: [12,7.6,0.5], color: '6a2a22', slot: 'wall', deg: 0 },
    { t: 'box', at: [-7,4.4,-17.42], size: [11,3,0.1], color: '221c1c', slot: 'glass', deg: 0 },
    { t: 'box', at: [-10.6,5.9,-17.33], size: [0.32,0.26,0.05], color: 'e8e2d6', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-10.2625,6.17,-17.33], size: [0.32,0.26,0.05], color: 'e8e2d6', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-10.9375,6.17,-17.33], size: [0.32,0.26,0.05], color: 'e8e2d6', slot: 'trim', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-10.2625,5.630000000000001,-17.33],
      size: [0.32,0.26,0.05],
      color: 'e8e2d6',
      slot: 'trim',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-10.9375,5.630000000000001,-17.33],
      size: [0.32,0.26,0.05],
      color: 'e8e2d6',
      slot: 'trim',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-10.6,6.44,-17.33], size: [0.32,0.26,0.05], color: 'e8e2d6', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-10.6,5.36,-17.33], size: [0.32,0.26,0.05], color: 'e8e2d6', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-7,5.9,-17.33], size: [0.32,0.26,0.05], color: 'e8e2d6', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-6.6625,6.17,-17.33], size: [0.32,0.26,0.05], color: 'e8e2d6', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-7.3375,6.17,-17.33], size: [0.32,0.26,0.05], color: 'e8e2d6', slot: 'trim', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-6.6625,5.630000000000001,-17.33],
      size: [0.32,0.26,0.05],
      color: 'e8e2d6',
      slot: 'trim',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-7.3375,5.630000000000001,-17.33],
      size: [0.32,0.26,0.05],
      color: 'e8e2d6',
      slot: 'trim',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-7,6.44,-17.33], size: [0.32,0.26,0.05], color: 'e8e2d6', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-7,5.36,-17.33], size: [0.32,0.26,0.05], color: 'e8e2d6', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-3.4,5.9,-17.33], size: [0.32,0.26,0.05], color: 'e8e2d6', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-3.0625,6.17,-17.33], size: [0.32,0.26,0.05], color: 'e8e2d6', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-3.7375,6.17,-17.33], size: [0.32,0.26,0.05], color: 'e8e2d6', slot: 'trim', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-3.0625,5.630000000000001,-17.33],
      size: [0.32,0.26,0.05],
      color: 'e8e2d6',
      slot: 'trim',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-3.7375,5.630000000000001,-17.33],
      size: [0.32,0.26,0.05],
      color: 'e8e2d6',
      slot: 'trim',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-3.4,6.44,-17.33], size: [0.32,0.26,0.05], color: 'e8e2d6', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-3.4,5.36,-17.33], size: [0.32,0.26,0.05], color: 'e8e2d6', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-12.5,0,-17.3], size: [0.4,7.6,0.3], color: 'a02c20', slot: 'wall', deg: 0 },
    { t: 'box', at: [-8.85,0,-17.3], size: [0.4,7.6,0.3], color: 'a02c20', slot: 'wall', deg: 0 },
    { t: 'box', at: [-5.15,0,-17.3], size: [0.4,7.6,0.3], color: 'a02c20', slot: 'wall', deg: 0 },
    { t: 'box', at: [-1.5,0,-17.3], size: [0.4,7.6,0.3], color: 'a02c20', slot: 'wall', deg: 0 },
    { t: 'box', at: [-7,7.55,-17.4], size: [12.4,0.7,0.5], color: 'e8e2d6', slot: 'trim', deg: 0 },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b9bcc4',
      faces: [[[-13.6,4.5,-17.2],[-0.4,4.5,-17.2],[0.4,3,-13.6],[-14.4,3,-13.6]]]
    },
    { t: 'rods', near: 1, color: '5a4030', lines: [[[-13.8,0,-13.8],[-13.8,3.1,-13.8],0.09]] },
    { t: 'rods', near: 1, color: '5a4030', lines: [[[-9.4,0,-13.8],[-9.4,3.1,-13.8],0.09]] },
    { t: 'rods', near: 1, color: '5a4030', lines: [[[-4.6,0,-13.8],[-4.6,3.1,-13.8],0.09]] },
    { t: 'rods', near: 1, color: '5a4030', lines: [[[-0.2,0,-13.8],[-0.2,3.1,-13.8],0.09]] },
    { t: 'door', mass: 0, edge: 0, x: -1, w: 2.6, h: 3.2, color: '2a140e' },
    { t: 'box', at: [-7,0,-16.4], size: [7,0.5,2.4], color: '9a948a', slot: 'base', deg: 0 },
    { t: 'box', at: [-7,9.4,-18.4], size: [4.6,0.35,1], color: 'c9a046', slot: 'trim', deg: 0 },
    {
      t: 'rods',
      near: 1,
      color: 'c9a046',
      lines: [
        [[-5.95,11,-18.3],[-6.090673326026339,11.525,-18.3],0.14],
        [[-6.090673326026339,11.525,-18.3],[-6.475,11.909326673973661,-18.3],0.14],
        [[-6.475,11.909326673973661,-18.3],[-7,12.05,-18.3],0.14],
        [[-7,12.05,-18.3],[-7.5249999999999995,11.909326673973661,-18.3],0.14],
        [[-7.5249999999999995,11.909326673973661,-18.3],[-7.909326673973661,11.525,-18.3],0.14],
        [[-7.909326673973661,11.525,-18.3],[-8.05,11,-18.3],0.14],
        [[-8.05,11,-18.3],[-7.909326673973661,10.475,-18.3],0.14],
        [[-7.909326673973661,10.475,-18.3],[-7.525,10.090673326026339,-18.3],0.14],
        [[-7.525,10.090673326026339,-18.3],[-7,9.95,-18.3],0.14],
        [[-7,9.95,-18.3],[-6.475,10.090673326026339,-18.3],0.14],
        [[-6.475,10.090673326026339,-18.3],[-6.09067332602634,10.475,-18.3],0.14],
        [[-6.09067332602634,10.475,-18.3],[-5.95,11,-18.3],0.14],
        [[-8,11,-18.3],[-6,11,-18.3],0.07],
        [[-7.707106781186548,10.292893218813452,-18.3],[-6.292893218813452,11.707106781186548,-18.3],0.07],
        [[-7,10,-18.3],[-7,12,-18.3],0.07],
        [[-6.292893218813452,10.292893218813452,-18.3],[-7.707106781186548,11.707106781186548,-18.3],0.07]
      ]
    },
    { t: 'box', at: [-8.9,9.75,-18.4], size: [0.9,0.7,0.5], color: 'c9a046', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-8.45,10.3,-18.4], size: [0.3,0.8,0.3], color: 'c9a046', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-5.1,9.75,-18.4], size: [0.9,0.7,0.5], color: 'c9a046', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-5.55,10.3,-18.4], size: [0.3,0.8,0.3], color: 'c9a046', slot: 'trim', deg: 0, near: 1 },
    {
      near: 1,
      t: 'turned',
      at: [-26,-19],
      n: 8,
      deg: 22.5,
      slot: 'trim',
      color: 'c9a046',
      layers: [[8.9,0.45],[9.17,0.5],[9.26,0.3],[10.07,0.38],[10.25,0.18],[10.700000000000001,0.03]]
    },
    {
      near: 1,
      t: 'turned',
      at: [14,-19],
      n: 8,
      deg: 22.5,
      slot: 'trim',
      color: 'c9a046',
      layers: [[8.9,0.45],[9.17,0.5],[9.26,0.3],[10.07,0.38],[10.25,0.18],[10.700000000000001,0.03]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-26,-33],
      n: 8,
      deg: 22.5,
      slot: 'trim',
      color: 'c9a046',
      layers: [[8.9,0.45],[9.17,0.5],[9.26,0.3],[10.07,0.38],[10.25,0.18],[10.700000000000001,0.03]]
    },
    {
      near: 1,
      t: 'turned',
      at: [14,-33],
      n: 8,
      deg: 22.5,
      slot: 'trim',
      color: 'c9a046',
      layers: [[8.9,0.45],[9.17,0.5],[9.26,0.3],[10.07,0.38],[10.25,0.18],[10.700000000000001,0.03]]
    },
    {
      near: 1,
      t: 'turned',
      at: [15,14],
      n: 8,
      deg: 22.5,
      slot: 'trim',
      color: 'c9a046',
      layers: [[5.3,0.45],[5.57,0.5],[5.66,0.3],[6.47,0.38],[6.65,0.18],[7.1,0.03]]
    },
    {
      near: 1,
      t: 'turned',
      at: [3,14],
      n: 8,
      deg: 22.5,
      slot: 'trim',
      color: 'c9a046',
      layers: [[5.3,0.45],[5.57,0.5],[5.66,0.3],[6.47,0.38],[6.65,0.18],[7.1,0.03]]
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
