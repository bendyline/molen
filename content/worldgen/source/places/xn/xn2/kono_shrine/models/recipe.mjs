// Kono Shrine: Kono Shrine at Amanohashidate: a long, open worship hall of dark timber under a great gray-green thatched roof with billets on the ridge, and behind it the raised main sanctuary with crossed finials inside a wooden fence.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kono_shrine',
  title: 'Kono Shrine',
  anchor: [135.1966584,35.58279143],
  heading: -90,
  description: 'Kono Shrine at Amanohashidate: a long, open worship hall of dark timber under a great gray-green thatched roof with billets on the ridge, and behind it the raised main sanctuary with crossed finials inside a wooden fence.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  eastern: 'jp',
  ground: false,
  tone: { wall: '5a4334', trim: '3e2e24', roof: '6e6a58', base: '9c978c', glass: '241a12', door: '6a4a30' },
  mat: { wall: 'wood_vertical', roof: 'thatch', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-3.2,0,13.6,20,0] },
      h: 0.7,
      floors: 1,
      slot: 'base',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-2.4,0,9.4,17,0] },
      y: 0.7,
      h: 3.5,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 2.2, h: 0.74, sillAt: 0.03, frame: '3e2e24' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 5.4, over: 2.4, lift: 0.5, gablet: 0.6, dir: 90, gableColor: '5a4334', cap: '4a3a2c' }
    },
    {
      of: { rect: [13.8,4.4,13,9.6,0] },
      h: 0.5,
      floors: 1,
      slot: 'base',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [13.8,4.4,6.4,7.4,0] },
      y: 2.2,
      h: 3.2,
      floors: 1,
      color: '7a5c42',
      face: { style: 'shoji', bay: 2.4, w: 1.2, h: 0.6, frame: '3e2e24' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 1.4, gableColor: '7a5c42', color: '4c4038', cap: '342a22' }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 1,
      edges: [3],
      depth: 1.9,
      h: 3.4,
      bay: 2.8,
      r: 0.18,
      order: 'square',
      beam: 0.35,
      roof: 0,
      color: '5a4334'
    },
    { t: 'steps', mass: 0, edge: 3, w: 8, h: 0.7, out: 0.5, slot: 'base' },
    { t: 'door', mass: 1, edge: 3, w: 2.6, h: 3 },
    {
      t: 'rods',
      lines: [[[-7.5,3.5,-2],[-7.5,3,-0.7],0.14],[[-7.5,3,-0.7],[-7.5,3,0.7],0.2],[[-7.5,3,0.7],[-7.5,3.5,2],0.14]],
      color: 'd8bc80'
    },
    { t: 'rods', lines: [[[-3.25,10,-4.6],[-1.5499999999999998,10,-4.6],0.22]], color: '8c7258' },
    {
      t: 'rods',
      lines: [[[-3.25,10,-3.0666666666666664],[-1.5499999999999998,10,-3.0666666666666664],0.22]],
      color: '8c7258'
    },
    {
      t: 'rods',
      lines: [[[-3.25,10,-1.5333333333333332],[-1.5499999999999998,10,-1.5333333333333332],0.22]],
      color: '8c7258'
    },
    { t: 'rods', lines: [[[-3.25,10,0],[-1.5499999999999998,10,0],0.22]], color: '8c7258' },
    {
      t: 'rods',
      lines: [[[-3.25,10,1.5333333333333332],[-1.5499999999999998,10,1.5333333333333332],0.22]],
      color: '8c7258'
    },
    {
      t: 'rods',
      lines: [[[-3.25,10,3.0666666666666673],[-1.5499999999999998,10,3.0666666666666673],0.22]],
      color: '8c7258'
    },
    { t: 'rods', lines: [[[-3.25,10,4.6],[-1.5499999999999998,10,4.6],0.22]], color: '8c7258' },
    { t: 'rods', lines: [[[13.200000000000001,9.1,1.8],[14.4,9.1,1.8],0.22]], color: '8c7258' },
    { t: 'rods', lines: [[[13.200000000000001,9.1,3.1],[14.4,9.1,3.1],0.22]], color: '8c7258' },
    { t: 'rods', lines: [[[13.200000000000001,9.1,4.4],[14.4,9.1,4.4],0.22]], color: '8c7258' },
    { t: 'rods', lines: [[[13.200000000000001,9.1,5.7],[14.4,9.1,5.7],0.22]], color: '8c7258' },
    { t: 'rods', lines: [[[13.200000000000001,9.1,7],[14.4,9.1,7],0.22]], color: '8c7258' },
    {
      t: 'rods',
      lines: [
        [[-3.5,9.4,-6.28],[-1.2999999999999998,11.3,-6.28],0.11],
        [[-1.2999999999999998,9.4,-6.4],[-3.5,11.3,-6.4],0.11],
        [[-3.5,9.4,-6.12],[-1.2999999999999998,11.3,-6.12],0.11],
        [[-1.2999999999999998,9.4,-6],[-3.5,11.3,-6],0.11]
      ],
      color: '8c7258'
    },
    {
      t: 'rods',
      lines: [
        [[-3.5,9.4,6.12],[-1.2999999999999998,11.3,6.12],0.11],
        [[-1.2999999999999998,9.4,6],[-3.5,11.3,6],0.11],
        [[-3.5,9.4,6.28],[-1.2999999999999998,11.3,6.28],0.11],
        [[-1.2999999999999998,9.4,6.4],[-3.5,11.3,6.4],0.11]
      ],
      color: '8c7258'
    },
    {
      t: 'rods',
      lines: [
        [[12.92,8.5,0.7200000000000001],[14.680000000000001,10.02,0.7200000000000001],0.08800000000000001],
        [[14.680000000000001,8.5,0.6000000000000001],[12.92,10.02,0.6000000000000001],0.08800000000000001],
        [[12.92,8.5,0.88],[14.680000000000001,10.02,0.88],0.08800000000000001],
        [[14.680000000000001,8.5,1],[12.92,10.02,1],0.08800000000000001]
      ],
      color: '8c7258'
    },
    {
      t: 'rods',
      lines: [
        [[12.92,8.5,7.92],[14.680000000000001,10.02,7.92],0.08800000000000001],
        [[14.680000000000001,8.5,7.8],[12.92,10.02,7.8],0.08800000000000001],
        [[12.92,8.5,8.08],[14.680000000000001,10.02,8.08],0.08800000000000001],
        [[14.680000000000001,8.5,8.2],[12.92,10.02,8.2],0.08800000000000001]
      ],
      color: '8c7258'
    },
    { t: 'box', at: [11.200000000000001,0.5,1.2000000000000002], size: [0.3,1.9,0.3], color: '7a5c42' },
    { t: 'box', at: [16.400000000000002,0.5,1.2000000000000002], size: [0.3,1.9,0.3], color: '7a5c42' },
    { t: 'box', at: [11.200000000000001,0.5,7.6000000000000005], size: [0.3,1.9,0.3], color: '7a5c42' },
    { t: 'box', at: [16.400000000000002,0.5,7.6000000000000005], size: [0.3,1.9,0.3], color: '7a5c42' },
    { t: 'box', at: [13.8,2.2,4.4], size: [8,0.2,9], color: '7a5c42' },
    {
      t: 'wall',
      path: [[7.6,-0.6],[20.2,-0.6],[20.2,9.4],[7.6,9.4]],
      thick: 0.14,
      h: 1.7,
      closed: true,
      color: '5a4334'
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
