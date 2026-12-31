// Hotel Congress: Hotel Congress of 1919 on Congress Street, Tucson: a two-storey corner block with a tan brick upper floor over cream shopfronts with striped awnings, red tile copings, an arcaded gable over the middle and the big red HOTEL CONGRESS sign on an open steel frame on the roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hotel_congress',
  title: 'Hotel Congress',
  anchor: [-110.96667055,32.22229573],
  heading: -2.291,
  description: 'Hotel Congress of 1919 on Congress Street, Tucson: a two-storey corner block with a tan brick upper floor over cream shopfronts with striped awnings, red tile copings, an arcaded gable over the middle and the big red HOTEL CONGRESS sign on an open steel frame on the roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-28.47,12.53],[28.18,11.77],[28.36,7.23],[28.21,7.22],[28.24,4.18],[14.19,-11.29],[-28.23,-12.48]] }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a57c5e', wall2: 'd2c6aa', trim: 'c8b896', roof: '6a6258', base: '8a7a66', glass: '2f3a40', door: '3e4a3a' },
  mat: { wall: 'brick', wall2: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 4.3,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shop', bay: 5.4, w: 4.2, h: 0.72, frame: '4a4a40' },
      faces: { "6": { style: 'shop', bay: 6, w: 4.2, h: 0.72, frame: '4a4a40' } },
      cornice: 'band',
      corniceColor: 'c8b896',
      roof: { type: 'flat', parapet: 0 },
      base: { h: 0.5, color: '8a7a66' }
    },
    {
      of: 'plan',
      y: 4.3,
      h: 4.1,
      floors: 1,
      face: { style: 'georgian', bay: 4, w: 1.6, h: 0.58, lights: [2,2], surround: 'lintel', trim: 'c8b896', frame: 'd8d2c0' },
      base: false,
      cornice: 'corbel',
      corniceColor: 'c8b896',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [13,10.875,11,3.3500000000000014,0] },
      y: 8.4,
      h: 2.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', rise: 1.7, dir: 90, over: 0.35, color: '95503c', cap: '95503c', gableColor: 'a57c5e' }
    }
  ],
  parts: [
    { t: 'canopy', mass: 0, edge: 0, x: 4.199999999999999, y: 3.05, w: 4.2, depth: 1, color: 'b9a27a' },
    { t: 'box', at: [-25.7,3.06,13.290000000000001], size: [0.5,0.28,0.04], color: '8a6a3a', near: 2 },
    { t: 'box', at: [-24.3,3.06,13.290000000000001], size: [0.5,0.28,0.04], color: '8a6a3a', near: 2 },
    { t: 'box', at: [-22.900000000000002,3.06,13.290000000000001], size: [0.5,0.28,0.04], color: '8a6a3a', near: 2 },
    { t: 'canopy', mass: 0, edge: 0, x: 9.600000000000001, y: 3.05, w: 4.2, depth: 1, color: 'b9a27a' },
    { t: 'box', at: [-20.299999999999997,3.06,13.290000000000001], size: [0.5,0.28,0.04], color: '8a6a3a', near: 2 },
    { t: 'box', at: [-18.9,3.06,13.290000000000001], size: [0.5,0.28,0.04], color: '8a6a3a', near: 2 },
    { t: 'box', at: [-17.5,3.06,13.290000000000001], size: [0.5,0.28,0.04], color: '8a6a3a', near: 2 },
    { t: 'canopy', mass: 0, edge: 0, x: 15, y: 3.05, w: 4.2, depth: 1, color: 'b9a27a' },
    { t: 'box', at: [-14.9,3.06,13.290000000000001], size: [0.5,0.28,0.04], color: '8a6a3a', near: 2 },
    { t: 'box', at: [-13.5,3.06,13.290000000000001], size: [0.5,0.28,0.04], color: '8a6a3a', near: 2 },
    { t: 'box', at: [-12.1,3.06,13.290000000000001], size: [0.5,0.28,0.04], color: '8a6a3a', near: 2 },
    { t: 'canopy', mass: 0, edge: 0, x: 20.400000000000002, y: 3.05, w: 4.2, depth: 1, color: 'b9a27a' },
    { t: 'box', at: [-9.499999999999998,3.06,13.290000000000001], size: [0.5,0.28,0.04], color: '8a6a3a', near: 2 },
    { t: 'box', at: [-8.099999999999998,3.06,13.290000000000001], size: [0.5,0.28,0.04], color: '8a6a3a', near: 2 },
    { t: 'box', at: [-6.6999999999999975,3.06,13.290000000000001], size: [0.5,0.28,0.04], color: '8a6a3a', near: 2 },
    { t: 'canopy', mass: 0, edge: 0, x: 25.8, y: 3.05, w: 4.2, depth: 1, color: 'b9a27a' },
    { t: 'box', at: [-4.1,3.06,13.290000000000001], size: [0.5,0.28,0.04], color: '8a6a3a', near: 2 },
    { t: 'box', at: [-2.6999999999999993,3.06,13.290000000000001], size: [0.5,0.28,0.04], color: '8a6a3a', near: 2 },
    { t: 'box', at: [-1.2999999999999994,3.06,13.290000000000001], size: [0.5,0.28,0.04], color: '8a6a3a', near: 2 },
    { t: 'canopy', mass: 0, edge: 0, x: 31.2, y: 3.05, w: 4.2, depth: 1, color: 'b9a27a' },
    { t: 'box', at: [1.2999999999999994,3.06,13.290000000000001], size: [0.5,0.28,0.04], color: '8a6a3a', near: 2 },
    { t: 'box', at: [2.6999999999999993,3.06,13.290000000000001], size: [0.5,0.28,0.04], color: '8a6a3a', near: 2 },
    { t: 'box', at: [4.1,3.06,13.290000000000001], size: [0.5,0.28,0.04], color: '8a6a3a', near: 2 },
    { t: 'canopy', mass: 0, edge: 0, x: 36.60000000000001, y: 3.05, w: 4.2, depth: 1, color: 'b9a27a' },
    { t: 'box', at: [6.700000000000005,3.06,13.290000000000001], size: [0.5,0.28,0.04], color: '8a6a3a', near: 2 },
    { t: 'box', at: [8.100000000000005,3.06,13.290000000000001], size: [0.5,0.28,0.04], color: '8a6a3a', near: 2 },
    { t: 'box', at: [9.500000000000005,3.06,13.290000000000001], size: [0.5,0.28,0.04], color: '8a6a3a', near: 2 },
    { t: 'canopy', mass: 0, edge: 0, x: 42, y: 3.05, w: 4.2, depth: 1, color: 'b9a27a' },
    { t: 'box', at: [12.100000000000003,3.06,13.290000000000001], size: [0.5,0.28,0.04], color: '8a6a3a', near: 2 },
    { t: 'box', at: [13.500000000000004,3.06,13.290000000000001], size: [0.5,0.28,0.04], color: '8a6a3a', near: 2 },
    { t: 'box', at: [14.900000000000004,3.06,13.290000000000001], size: [0.5,0.28,0.04], color: '8a6a3a', near: 2 },
    { t: 'canopy', mass: 0, edge: 0, x: 47.400000000000006, y: 3.05, w: 4.2, depth: 1, color: 'b9a27a' },
    { t: 'box', at: [17.500000000000004,3.06,13.290000000000001], size: [0.5,0.28,0.04], color: '8a6a3a', near: 2 },
    { t: 'box', at: [18.900000000000002,3.06,13.290000000000001], size: [0.5,0.28,0.04], color: '8a6a3a', near: 2 },
    { t: 'box', at: [20.3,3.06,13.290000000000001], size: [0.5,0.28,0.04], color: '8a6a3a', near: 2 },
    { t: 'canopy', mass: 0, edge: 0, x: 52.8, y: 3.05, w: 4.2, depth: 1, color: 'b9a27a' },
    { t: 'box', at: [22.900000000000002,3.06,13.290000000000001], size: [0.5,0.28,0.04], color: '8a6a3a', near: 2 },
    { t: 'box', at: [24.3,3.06,13.290000000000001], size: [0.5,0.28,0.04], color: '8a6a3a', near: 2 },
    { t: 'box', at: [25.7,3.06,13.290000000000001], size: [0.5,0.28,0.04], color: '8a6a3a', near: 2 },
    {
      t: 'window',
      at: [9.6,12.62],
      deg: 0,
      y: 8.5,
      w: 1.9,
      h: 2,
      head: 'round',
      surround: 'arch',
      lights: [2,3],
      frame: 'd8d2c0',
      trim: 'd2c6aa'
    },
    {
      t: 'window',
      at: [13,12.62],
      deg: 0,
      y: 8.5,
      w: 1.9,
      h: 2,
      head: 'round',
      surround: 'arch',
      lights: [2,3],
      frame: 'd8d2c0',
      trim: 'd2c6aa'
    },
    {
      t: 'window',
      at: [16.4,12.62],
      deg: 0,
      y: 8.5,
      w: 1.9,
      h: 2,
      head: 'round',
      surround: 'arch',
      lights: [2,3],
      frame: 'd8d2c0',
      trim: 'd2c6aa'
    },
    {
      t: 'rods',
      lines: [
        [[-28.4,9.3,12.5],[7.5,9.3,12.5],0.28],
        [[18.5,9.3,12.5],[28.2,9.3,11.9],0.28],
        [[-28.4,9.3,12.5],[-28.4,9.3,-12.5],0.28]
      ],
      color: '95503c'
    },
    {
      t: 'rods',
      lines: [
        [[-7,8.4,9.2],[-7,16.3,9.2],0.08],
        [[-7,8.4,6.4],[-7,14,9.1],0.08],
        [[-3,8.4,9.2],[-3,16.3,9.2],0.08],
        [[-3,8.4,6.4],[-3,14,9.1],0.08],
        [[1,8.4,9.2],[1,16.3,9.2],0.08],
        [[1,8.4,6.4],[1,14,9.1],0.08],
        [[5,8.4,9.2],[5,16.3,9.2],0.08],
        [[5,8.4,6.4],[5,14,9.1],0.08],
        [[-7,10.4,9.2],[5,10.4,9.2],0.08],
        [[-7,12.6,9.2],[5,12.6,9.2],0.08],
        [[-7,14.9,9.2],[5,14.9,9.2],0.08],
        [[-7,8.4,9.2],[-3,12.6,9.2],0.08],
        [[-3,8.4,9.2],[-7,12.6,9.2],0.08],
        [[-3,8.4,9.2],[1,12.6,9.2],0.08],
        [[1,8.4,9.2],[-3,12.6,9.2],0.08],
        [[1,8.4,9.2],[5,12.6,9.2],0.08],
        [[5,8.4,9.2],[1,12.6,9.2],0.08]
      ],
      color: '5a5e62'
    },
    { t: 'sign', at: [-1,9.4], deg: 0, y: 14.9, h: 1.7, text: 'HOTEL', color: 'b9433a', w: 11 },
    { t: 'sign', at: [-1,9.4], deg: 0, y: 12.7, h: 1.7, text: 'CONGRESS', color: 'b9433a', w: 11 },
    { t: 'door', at: [-1.4,12.58], deg: 0, w: 2.4, h: 3, steps: 0, color: '3e4a3a', lights: [2,3] }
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
