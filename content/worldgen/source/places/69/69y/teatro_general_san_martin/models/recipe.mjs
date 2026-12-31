// Teatro General San Martín: The Teatro General San Martín on Avenida Corrientes in Buenos Aires: a tall slab with a dark gridded glass front over a glazed foyer and a street canopy, blank pale side walls, and lower theatre wings running back to Calle Sarmiento.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'teatro_general_san_martin',
  title: 'Teatro General San Martín',
  anchor: [-58.3885632,-34.6047959],
  heading: 358.727,
  description: 'The Teatro General San Martín on Avenida Corrientes in Buenos Aires: a tall slab with a dark gridded glass front over a glazed foyer and a street canopy, blank pale side walls, and lower theatre wings running back to Calle Sarmiento.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 4,
  tone: { wall: 'b3ada2', trim: 'c8c4ba', base: '2e3236', roof: '77746e', glass: '2c3a44', door: '2e3236' },
  mat: { wall: 'concrete_panel', roof: 'membrane' },
  masses: [
    {
      of: { ring: [[24,-60.7],[23.6,-34],[-13.3,-34],[-14.4,-58.6]] },
      h: 40,
      floors: [5,3.6,3.6,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.3],
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: {
        ring: [[23.6,-34],[23.6,58.7],[-17.3,60.3],[-17.4,53.4],[-23,53.5],[-23.6,23.3],[-23,20.1],[-23.9,-17.6],[-12.3,-17.6],[-13.1,-34]]
      },
      y: 0.02,
      h: 22,
      floors: [5,4.3,4.3,4.2,4.2],
      face: 'blank',
      base: { h: 0.8, out: 0.08, color: '6a6660' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [4,14,32,32,0] },
      y: 22.02,
      h: 8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'a8a298',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'box', at: [4.8,9,-59.73], size: [36.6,2.75,0.1], color: '6a7470', slot: 'glass', bars: false, deg: -3.1 },
    { t: 'box', at: [4.8,12.1,-59.73], size: [36.6,2.75,0.1], color: '6a7470', slot: 'glass', bars: false, deg: -3.1 },
    { t: 'box', at: [4.8,15.2,-59.73], size: [36.6,2.75,0.1], color: '2c3a44', slot: 'glass', bars: false, deg: -3.1 },
    { t: 'box', at: [4.8,18.3,-59.73], size: [36.6,2.75,0.1], color: '2c3a44', slot: 'glass', bars: false, deg: -3.1 },
    { t: 'box', at: [4.8,21.4,-59.73], size: [36.6,2.75,0.1], color: '2c3a44', slot: 'glass', bars: false, deg: -3.1 },
    { t: 'box', at: [4.8,24.5,-59.73], size: [36.6,2.75,0.1], color: '2c3a44', slot: 'glass', bars: false, deg: -3.1 },
    { t: 'box', at: [4.8,27.6,-59.73], size: [36.6,2.75,0.1], color: '2c3a44', slot: 'glass', bars: false, deg: -3.1 },
    { t: 'box', at: [4.8,30.7,-59.73], size: [36.6,2.75,0.1], color: '2c3a44', slot: 'glass', bars: false, deg: -3.1 },
    { t: 'box', at: [4.8,33.8,-59.73], size: [36.6,2.75,0.1], color: '2c3a44', slot: 'glass', bars: false, deg: -3.1 },
    {
      t: 'box',
      at: [4.8,36.900000000000006,-59.73],
      size: [36.6,2.75,0.1],
      color: '2c3a44',
      slot: 'glass',
      bars: false,
      deg: -3.1
    },
    { t: 'box', at: [-13.4,5,-58.87], size: [0.18,35,0.3], color: '6a7076', deg: -3.1, near: 1 },
    { t: 'box', at: [-10.36,5,-59.04], size: [0.18,35,0.3], color: '6a7076', deg: -3.1, near: 1 },
    { t: 'box', at: [-7.32,5,-59.21], size: [0.18,35,0.3], color: '6a7076', deg: -3.1, near: 1 },
    { t: 'box', at: [-4.279999999999999,5,-59.37], size: [0.18,35,0.3], color: '6a7076', deg: -3.1, near: 1 },
    { t: 'box', at: [-1.2400000000000002,5,-59.54], size: [0.18,35,0.3], color: '6a7076', deg: -3.1, near: 1 },
    { t: 'box', at: [1.799999999999999,5,-59.71], size: [0.18,35,0.3], color: '6a7076', deg: -3.1, near: 1 },
    { t: 'box', at: [4.840000000000002,5,-59.87], size: [0.18,35,0.3], color: '6a7076', deg: -3.1, near: 1 },
    { t: 'box', at: [7.880000000000001,5,-60.04], size: [0.18,35,0.3], color: '6a7076', deg: -3.1, near: 1 },
    { t: 'box', at: [10.92,5,-60.199999999999996], size: [0.18,35,0.3], color: '6a7076', deg: -3.1, near: 1 },
    { t: 'box', at: [13.959999999999999,5,-60.37], size: [0.18,35,0.3], color: '6a7076', deg: -3.1, near: 1 },
    { t: 'box', at: [17,5,-60.54], size: [0.18,35,0.3], color: '6a7076', deg: -3.1, near: 1 },
    { t: 'box', at: [20.04,5,-60.699999999999996], size: [0.18,35,0.3], color: '6a7076', deg: -3.1, near: 1 },
    { t: 'box', at: [23.080000000000005,5,-60.87], size: [0.18,35,0.3], color: '6a7076', deg: -3.1, near: 1 },
    { t: 'box', at: [4.8,0.2,-59.75], size: [36,4.3,0.14], color: '54646a', slot: 'glass', deg: -3.1 },
    { t: 'box', at: [4.8,4.5,-61.25], size: [38.6,0.55,3.2], color: '3a3c3e', deg: -3.1 },
    { t: 'sign', at: [4.8,-62.93], deg: 176.9, y: 4.55, h: 0.45, text: 'TEATRO SAN MARTIN', color: 'f0ece2', w: 14 },
    { t: 'sign', at: [4.8,-59.9], deg: 176.9, y: 6, h: 0.9, text: 'TEATRO SAN MARTIN', color: 'f0ece2', w: 18 },
    { t: 'box', at: [19.5,14,-61], size: [3.2,12,0.15], color: 'd8d8d4', deg: -3.1 },
    { t: 'sign', at: [19.5,-61.11], deg: 176.9, y: 15, h: 1.2, text: 'B\nA', color: '30343a' },
    { t: 'box', at: [3.1,5.6,59.7], size: [36,2.3,0.12], color: '34424c', slot: 'glass', bars: false, deg: -2.2 },
    {
      t: 'box',
      at: [3.1,8.899999999999999,59.7],
      size: [36,2.3,0.12],
      color: '34424c',
      slot: 'glass',
      bars: false,
      deg: -2.2
    },
    { t: 'box', at: [3.1,12.2,59.7], size: [36,2.3,0.12], color: '34424c', slot: 'glass', bars: false, deg: -2.2 },
    {
      t: 'box',
      at: [3.1,15.499999999999998,59.7],
      size: [36,2.3,0.12],
      color: '34424c',
      slot: 'glass',
      bars: false,
      deg: -2.2
    },
    {
      t: 'box',
      at: [3.1,18.799999999999997,59.7],
      size: [36,2.3,0.12],
      color: '34424c',
      slot: 'glass',
      bars: false,
      deg: -2.2
    },
    { t: 'box', at: [3.1,0,59.7], size: [30,4.2,0.14], color: '2e3236', deg: -2.2 },
    { t: 'box', at: [3.1,4.3,60.6], size: [34,0.45,2.2], color: '8a867e', deg: -2.2 }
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
