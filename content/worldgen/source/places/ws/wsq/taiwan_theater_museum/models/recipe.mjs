// Taiwan Theater Museum: Taiwan Theater Museum: a tall sand-brown block with cut corners and blank walls, the red logo and name on top, a narrow dark glass slot over a grey entrance canopy with red lanterns, a pillared wing to the left and a red frame to the right.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'taiwan_theater_museum',
  title: 'Taiwan Theater Museum',
  anchor: [121.74528686,24.74916644],
  heading: 18,
  description: 'Taiwan Theater Museum: a tall sand-brown block with cut corners and blank walls, the red logo and name on top, a narrow dark glass slot over a grey entrance canopy with red lanterns, a pillared wing to the left and a red frame to the right.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'b59a70', wall2: 'c6b08a', trim: 'd8cdb4', roof: '77726a', base: '8a7a62', glass: '2b343a', door: '4a3a2a' },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'membrane', trim: 'stucco' },
  masses: [
    {
      of: { ring: [[-9,4],[-6,7],[6,7],[9,4],[9,-7],[-9,-7]] },
      h: 17.5,
      floors: 1,
      face: 'blank',
      base: { h: 0.6 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-18.5,-1,19,11,0] },
      h: 11.4,
      floors: 3,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.5, sillAt: 0.28 },
      roof: { type: 'flat', parapet: 0.7 }
    }
  ],
  parts: [
    { t: 'box', at: [-27.4,0,5.3], size: [0.9,11.4,1.1], color: 'c6b08a', deg: 0 },
    { t: 'box', at: [-23,0,5.3], size: [0.9,11.4,1.1], color: 'c6b08a', deg: 0 },
    { t: 'box', at: [-18.599999999999998,0,5.3], size: [0.9,11.4,1.1], color: 'c6b08a', deg: 0 },
    { t: 'box', at: [-14.199999999999998,0,5.3], size: [0.9,11.4,1.1], color: 'c6b08a', deg: 0 },
    { t: 'box', at: [-9.799999999999997,0,5.3], size: [0.9,11.4,1.1], color: 'c6b08a', deg: 0 },
    { t: 'box', at: [-18.5,3.6,5], size: [19,0.55,1.3], color: 'd8cdb4', deg: 0 },
    { t: 'box', at: [-18.5,7.4,5], size: [19,0.55,1.3], color: 'd8cdb4', deg: 0 },
    { t: 'box', at: [-18.5,11,5], size: [19,0.55,1.3], color: 'd8cdb4', deg: 0 },
    { t: 'box', at: [0,0,7.05], size: [4.6,12.2,0.14], color: '2b343a', deg: 0 },
    { t: 'box', at: [-2.3,0,7.15], size: [0.18,12.2,0.16], color: '5a5248', deg: 0 },
    { t: 'box', at: [0,0,7.15], size: [0.18,12.2,0.16], color: '5a5248', deg: 0 },
    { t: 'box', at: [2.3,0,7.15], size: [0.18,12.2,0.16], color: '5a5248', deg: 0 },
    { t: 'box', at: [0,4.6,7.18], size: [4.6,0.16,0.14], color: '5a5248', deg: 0 },
    { t: 'box', at: [0,7.2,7.18], size: [4.6,0.16,0.14], color: '5a5248', deg: 0 },
    { t: 'box', at: [0,9.8,7.18], size: [4.6,0.16,0.14], color: '5a5248', deg: 0 },
    { t: 'box', at: [0,4.2,8.6], size: [7.4,0.25,3.4], color: '8d9490', deg: 0 },
    { t: 'rods', color: '8d9490', lines: [[[-3.4,0,10.1],[-3.4,4.3,10.1],0.1]], slot: 'trim', near: 1 },
    { t: 'rods', color: '8d9490', lines: [[[3.4,0,10.1],[3.4,4.3,10.1],0.1]], slot: 'trim', near: 1 },
    {
      t: 'turned',
      at: [-3,9.8],
      n: 8,
      color: 'c4332a',
      slot: 'trim',
      layers: [[3.25,0.08],[3.45,0.32],[3.75,0.32],[3.95,0.08]],
      near: 1
    },
    {
      t: 'turned',
      at: [-2,9.8],
      n: 8,
      color: 'c4332a',
      slot: 'trim',
      layers: [[3.25,0.08],[3.45,0.32],[3.75,0.32],[3.95,0.08]],
      near: 1
    },
    {
      t: 'turned',
      at: [-1,9.8],
      n: 8,
      color: 'c4332a',
      slot: 'trim',
      layers: [[3.25,0.08],[3.45,0.32],[3.75,0.32],[3.95,0.08]],
      near: 1
    },
    {
      t: 'turned',
      at: [0,9.8],
      n: 8,
      color: 'c4332a',
      slot: 'trim',
      layers: [[3.25,0.08],[3.45,0.32],[3.75,0.32],[3.95,0.08]],
      near: 1
    },
    {
      t: 'turned',
      at: [1,9.8],
      n: 8,
      color: 'c4332a',
      slot: 'trim',
      layers: [[3.25,0.08],[3.45,0.32],[3.75,0.32],[3.95,0.08]],
      near: 1
    },
    {
      t: 'turned',
      at: [2,9.8],
      n: 8,
      color: 'c4332a',
      slot: 'trim',
      layers: [[3.25,0.08],[3.45,0.32],[3.75,0.32],[3.95,0.08]],
      near: 1
    },
    {
      t: 'turned',
      at: [3,9.8],
      n: 8,
      color: 'c4332a',
      slot: 'trim',
      layers: [[3.25,0.08],[3.45,0.32],[3.75,0.32],[3.95,0.08]],
      near: 1
    },
    { t: 'box', at: [-3.9,14,7.12], size: [0.7,2.1,0.1], color: 'b5322c', deg: 0, near: 1 },
    { t: 'box', at: [-3.2,13.6,7.12], size: [0.7,1.1,0.1], color: 'b5322c', deg: 0, near: 1 },
    { t: 'box', at: [-3.2,14.7,7.12], size: [0.7,0.9,0.1], color: '2d4f8a', deg: 0, near: 2 },
    { t: 'box', at: [-1.6,14.4,7.1], size: [0.95,1.2,0.08], color: '35302c', deg: 0, near: 1 },
    { t: 'box', at: [-0.30000000000000004,14.4,7.1], size: [0.95,1.2,0.08], color: '35302c', deg: 0, near: 1 },
    { t: 'box', at: [1,14.4,7.1], size: [0.95,1.2,0.08], color: '35302c', deg: 0, near: 1 },
    { t: 'box', at: [2.3000000000000003,14.4,7.1], size: [0.95,1.2,0.08], color: '35302c', deg: 0, near: 1 },
    { t: 'box', at: [3.6,14.4,7.1], size: [0.95,1.2,0.08], color: '35302c', deg: 0, near: 1 },
    { t: 'box', at: [-2.1,13.5,7.1], size: [0.3,0.42,0.08], color: '35302c', deg: 0, near: 2 },
    { t: 'box', at: [-1.6300000000000001,13.5,7.1], size: [0.3,0.42,0.08], color: '35302c', deg: 0, near: 2 },
    { t: 'box', at: [-1.1600000000000001,13.5,7.1], size: [0.3,0.42,0.08], color: '35302c', deg: 0, near: 2 },
    { t: 'box', at: [-0.6900000000000002,13.5,7.1], size: [0.3,0.42,0.08], color: '35302c', deg: 0, near: 2 },
    { t: 'box', at: [-0.2200000000000002,13.5,7.1], size: [0.3,0.42,0.08], color: '35302c', deg: 0, near: 2 },
    { t: 'box', at: [0.24999999999999956,13.5,7.1], size: [0.3,0.42,0.08], color: '35302c', deg: 0, near: 2 },
    { t: 'box', at: [0.7199999999999998,13.5,7.1], size: [0.3,0.42,0.08], color: '35302c', deg: 0, near: 2 },
    { t: 'box', at: [1.19,13.5,7.1], size: [0.3,0.42,0.08], color: '35302c', deg: 0, near: 2 },
    { t: 'box', at: [1.6599999999999997,13.5,7.1], size: [0.3,0.42,0.08], color: '35302c', deg: 0, near: 2 },
    { t: 'box', at: [2.1299999999999994,13.5,7.1], size: [0.3,0.42,0.08], color: '35302c', deg: 0, near: 2 },
    { t: 'box', at: [2.599999999999999,13.5,7.1], size: [0.3,0.42,0.08], color: '35302c', deg: 0, near: 2 },
    { t: 'box', at: [3.07,13.5,7.1], size: [0.3,0.42,0.08], color: '35302c', deg: 0, near: 2 },
    { t: 'box', at: [3.5399999999999996,13.5,7.1], size: [0.3,0.42,0.08], color: '35302c', deg: 0, near: 2 },
    { t: 'box', at: [4.01,13.5,7.1], size: [0.3,0.42,0.08], color: '35302c', deg: 0, near: 2 },
    { t: 'box', at: [11.5,0,4], size: [0.6,7,0.6], color: 'b8332c', deg: 0 },
    { t: 'box', at: [11.5,0,-1], size: [0.6,7,0.6], color: 'b8332c', deg: 0 },
    { t: 'box', at: [18.5,0,4], size: [0.6,7,0.6], color: 'b8332c', deg: 0 },
    { t: 'box', at: [18.5,0,-1], size: [0.6,7,0.6], color: 'b8332c', deg: 0 },
    { t: 'box', at: [15,6.4,4], size: [7.6,0.9,0.6], color: 'b8332c', deg: 0 },
    { t: 'box', at: [15,6.4,-1], size: [7.6,0.9,0.6], color: 'b8332c', deg: 0 },
    { t: 'box', at: [11.5,6.4,1.5], size: [0.6,0.9,4.4], color: 'b8332c', deg: 0 },
    { t: 'box', at: [18.5,6.4,1.5], size: [0.6,0.9,4.4], color: 'b8332c', deg: 0 },
    { t: 'box', at: [-6.2,0,8.6], size: [1.6,2.8,0.25], color: '3a3632', deg: 0, near: 1 }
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
