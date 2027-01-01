// Wanhua Lin Mansion: Lin family mansion in Wanhua: a three-storey corner house with red brick walls and arched windows, a pale stone front of three bays with two long balconies, a stone balustrade round the roof and a small tiled roof room.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wanhua_lin_mansion',
  title: 'Wanhua Lin Mansion',
  anchor: [121.49847081,25.03352711],
  heading: -2.291,
  description: 'Lin family mansion in Wanhua: a three-storey corner house with red brick walls and arched windows, a pale stone front of three bays with two long balconies, a stone balustrade round the roof and a small tiled roof room.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[12.4,7.5],[12.71,-7.11],[-6.88,-4.37],[-13.06,7.83]]}], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a4513c', trim: 'cfc6b6', roof: '9b948a', base: '8f8a80', glass: '2c3134', door: '4a2a20', wall2: 'c6bcab' },
  mat: { wall: 'brick', wall2: 'stone_granite', roof: 'gravel', trim: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 11.4,
      floors: [4.2,3.6,3.6],
      face: {
        bay: 4.2,
        w: 1.15,
        h: 1.9,
        sillAt: 0.22,
        lights: [2,3],
        surround: 'arch',
        head: 'round',
        trim: 'cfc6b6',
        glass: '2c3134',
        rows: { "0": { w: 1.1, h: 2.3, sillAt: 0.05, head: 'flat', surround: 'lintel' }, "1": { head: 'segment' } }
      },
      faces: { "2": 'blank' },
      base: { h: 0.6, out: 0.08 },
      courses: [2],
      cornice: 'classical',
      corniceColor: 'cfc6b6',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { ring: [[-7.123,-4.513],[-13.323,7.687],[-12.03,8.344],[-5.83,-3.856]] },
      y: 0.01,
      h: 11.4,
      floors: [4.2,3.6,3.6],
      face: 'blank',
      slot: 'wall2',
      base: false,
      cornice: 'classical',
      corniceColor: 'cfc6b6',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-2.5,2.2,8.5,6,0] },
      y: 11.4,
      h: 2.9,
      floors: 1,
      face: { bay: 2.4, w: 1, h: 1.5, sillAt: 0.3, lights: [2,2] },
      color: 'b3654e',
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.55, color: '8d5446' }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: [0,1,3], kind: 'stone', y: 11.4 },
    { t: 'boxes', slot: 'trim', color: '3a2a24', at: [[-8.407,0,-2.096,3,3.4,0.08,116.94]] },
    { t: 'boxes', slot: 'trim', color: '5a3226', at: [[-8.461,0.1,-2.123,1.2,2.6,0.06,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'e4ddce', at: [[-8.081,8.35,-2.738,1.2,1.75,0.06,116.94]], near: 1 },
    {
      t: 'sheet',
      slot: 'glass',
      color: '2c3134',
      faces: [
        [[-8.339,8.45,-2.364],[-7.931,8.45,-3.166],[-7.931,9.55,-3.166],[-7.958,9.775,-3.112],[-8.033,9.94,-2.966],[-8.135,10,-2.765],[-8.237,9.94,-2.564],[-8.311,9.775,-2.418],[-8.339,9.55,-2.364]]
      ]
    },
    { t: 'boxes', slot: 'trim', color: 'e4ddce', at: [[-8.734,8.35,-1.454,1.2,1.75,0.06,116.94]], near: 1 },
    {
      t: 'sheet',
      slot: 'glass',
      color: '2c3134',
      faces: [
        [[-8.991,8.45,-1.08],[-8.583,8.45,-1.882],[-8.583,9.55,-1.882],[-8.611,9.775,-1.829],[-8.685,9.94,-1.682],[-8.787,10,-1.481],[-8.889,9.94,-1.281],[-8.964,9.775,-1.134],[-8.991,9.55,-1.08]]
      ]
    },
    { t: 'boxes', slot: 'trim', color: 'e4ddce', at: [[-8.407,4.75,-2.096,3,2.45,0.06,116.94]], near: 1 },
    { t: 'boxes', slot: 'glass', color: '2c3134', at: [[-8.461,4.85,-2.123,2.8,2.2,0.05,116.94]] },
    { t: 'boxes', slot: 'trim', color: '6b3a2c', at: [[-8.08,4.85,-2.984,0.09,2.2,0.05,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: '6b3a2c', at: [[-8.506,4.85,-2.146,0.09,2.2,0.05,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: '6b3a2c', at: [[-8.931,4.85,-1.308,0.09,2.2,0.05,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: '3a2a24', at: [[-10.267,0,1.564,3,3.4,0.08,116.94]] },
    { t: 'boxes', slot: 'trim', color: '5a3226', at: [[-10.321,0.1,1.537,1.2,2.6,0.06,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'e4ddce', at: [[-9.941,8.35,0.922,1.2,1.75,0.06,116.94]], near: 1 },
    {
      t: 'sheet',
      slot: 'glass',
      color: '2c3134',
      faces: [
        [[-10.199,8.45,1.296],[-9.791,8.45,0.494],[-9.791,9.55,0.494],[-9.818,9.775,0.548],[-9.893,9.94,0.694],[-9.995,10,0.895],[-10.097,9.94,1.096],[-10.171,9.775,1.242],[-10.199,9.55,1.296]]
      ]
    },
    { t: 'boxes', slot: 'trim', color: 'e4ddce', at: [[-10.594,8.35,2.206,1.2,1.75,0.06,116.94]], near: 1 },
    {
      t: 'sheet',
      slot: 'glass',
      color: '2c3134',
      faces: [
        [[-10.851,8.45,2.58],[-10.443,8.45,1.778],[-10.443,9.55,1.778],[-10.471,9.775,1.831],[-10.545,9.94,1.978],[-10.647,10,2.179],[-10.749,9.94,2.379],[-10.824,9.775,2.526],[-10.851,9.55,2.58]]
      ]
    },
    { t: 'boxes', slot: 'trim', color: 'e4ddce', at: [[-10.267,4.75,1.564,3,2.45,0.06,116.94]], near: 1 },
    { t: 'boxes', slot: 'glass', color: '2c3134', at: [[-10.321,4.85,1.537,2.8,2.2,0.05,116.94]] },
    { t: 'boxes', slot: 'trim', color: '6b3a2c', at: [[-9.94,4.85,0.676,0.09,2.2,0.05,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: '6b3a2c', at: [[-10.366,4.85,1.514,0.09,2.2,0.05,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: '6b3a2c', at: [[-10.791,4.85,2.352,0.09,2.2,0.05,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: '3a2a24', at: [[-12.127,0,5.224,3,3.4,0.08,116.94]] },
    { t: 'boxes', slot: 'trim', color: '5a3226', at: [[-12.181,0.1,5.197,1.2,2.6,0.06,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'e4ddce', at: [[-11.801,8.35,4.582,1.2,1.75,0.06,116.94]], near: 1 },
    {
      t: 'sheet',
      slot: 'glass',
      color: '2c3134',
      faces: [
        [[-12.059,8.45,4.956],[-11.651,8.45,4.154],[-11.651,9.55,4.154],[-11.678,9.775,4.208],[-11.753,9.94,4.354],[-11.855,10,4.555],[-11.957,9.94,4.756],[-12.031,9.775,4.902],[-12.059,9.55,4.956]]
      ]
    },
    { t: 'boxes', slot: 'trim', color: 'e4ddce', at: [[-12.454,8.35,5.866,1.2,1.75,0.06,116.94]], near: 1 },
    {
      t: 'sheet',
      slot: 'glass',
      color: '2c3134',
      faces: [
        [[-12.711,8.45,6.24],[-12.303,8.45,5.438],[-12.303,9.55,5.438],[-12.331,9.775,5.491],[-12.405,9.94,5.638],[-12.507,10,5.839],[-12.609,9.94,6.039],[-12.684,9.775,6.186],[-12.711,9.55,6.24]]
      ]
    },
    { t: 'boxes', slot: 'trim', color: 'e4ddce', at: [[-12.127,4.75,5.224,3,2.45,0.06,116.94]], near: 1 },
    { t: 'boxes', slot: 'glass', color: '2c3134', at: [[-12.181,4.85,5.197,2.8,2.2,0.05,116.94]] },
    { t: 'boxes', slot: 'trim', color: '6b3a2c', at: [[-11.8,4.85,4.336,0.09,2.2,0.05,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: '6b3a2c', at: [[-12.226,4.85,5.174,0.09,2.2,0.05,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: '6b3a2c', at: [[-12.651,4.85,6.012,0.09,2.2,0.05,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'd3cab9', at: [[-7.28,0,-4.425,0.55,11.4,0.25,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'd3cab9', at: [[-9.382,0,-0.289,0.55,11.4,0.25,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'd3cab9', at: [[-11.242,0,3.371,0.55,11.4,0.25,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'd3cab9', at: [[-13.344,0,7.508,0.55,11.4,0.25,116.94]], near: 1 },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'a8453a',
      at: [[-10.669,3.9000000000000004,1.36,13.085028315644802,0.3,1.1,116.94]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd3cab9',
      at: [[-11.114,5.0200000000000005,1.134,13.085028315644802,0.14,0.16,116.94]],
      near: 1
    },
    { t: 'boxes', slot: 'trim', color: 'bdb5a6', at: [[-11.088,4.2,1.147,12.985028315644803,0.82,0.07,116.94]], far: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-8.209,4.2,-4.561,0.3,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-8.385,4.2,-4.215,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-8.56,4.2,-3.87,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-8.736,4.2,-3.524,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-8.911,4.2,-3.179,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-9.087,4.2,-2.834,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-9.262,4.2,-2.488,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-9.438,4.2,-2.143,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-9.613,4.2,-1.798,0.3,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-9.789,4.2,-1.452,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-9.965,4.2,-1.107,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-10.14,4.2,-0.761,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-10.316,4.2,-0.416,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-10.491,4.2,-0.071,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-10.667,4.2,0.275,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-10.842,4.2,0.62,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-11.018,4.2,0.966,0.3,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-11.193,4.2,1.311,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-11.369,4.2,1.656,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-11.544,4.2,2.002,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-11.72,4.2,2.347,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-11.895,4.2,2.692,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-12.071,4.2,3.038,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-12.246,4.2,3.383,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-12.422,4.2,3.729,0.3,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-12.597,4.2,4.074,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-12.773,4.2,4.419,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-12.948,4.2,4.765,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-13.124,4.2,5.11,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-13.299,4.2,5.456,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-13.475,4.2,5.801,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-13.651,4.2,6.146,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-13.826,4.2,6.492,0.3,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-14.002,4.2,6.837,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'a8453a', at: [[-10.669,7.5,1.36,13.085028315644802,0.3,1.1,116.94]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd3cab9',
      at: [[-11.114,8.62,1.134,13.085028315644802,0.14,0.16,116.94]],
      near: 1
    },
    { t: 'boxes', slot: 'trim', color: 'bdb5a6', at: [[-11.088,7.8,1.147,12.985028315644803,0.82,0.07,116.94]], far: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-8.209,7.8,-4.561,0.3,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-8.385,7.8,-4.215,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-8.56,7.8,-3.87,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-8.736,7.8,-3.524,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-8.911,7.8,-3.179,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-9.087,7.8,-2.834,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-9.262,7.8,-2.488,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-9.438,7.8,-2.143,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-9.613,7.8,-1.798,0.3,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-9.789,7.8,-1.452,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-9.965,7.8,-1.107,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-10.14,7.8,-0.761,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-10.316,7.8,-0.416,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-10.491,7.8,-0.071,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-10.667,7.8,0.275,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-10.842,7.8,0.62,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-11.018,7.8,0.966,0.3,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-11.193,7.8,1.311,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-11.369,7.8,1.656,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-11.544,7.8,2.002,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-11.72,7.8,2.347,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-11.895,7.8,2.692,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-12.071,7.8,3.038,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-12.246,7.8,3.383,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-12.422,7.8,3.729,0.3,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-12.597,7.8,4.074,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-12.773,7.8,4.419,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-12.948,7.8,4.765,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-13.124,7.8,5.11,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-13.299,7.8,5.456,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-13.475,7.8,5.801,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-13.651,7.8,6.146,0.13,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-13.826,7.8,6.492,0.3,0.82,0.13,116.94]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-14.002,7.8,6.837,0.13,0.82,0.13,116.94]], near: 2 },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd3cab9',
      at: [[-10.089,11.75,1.655,13.685028315644802,0.16,0.25,116.94]],
      near: 1
    },
    { t: 'boxes', slot: 'trim', color: 'd3cab9', at: [[-10.089,12.55,1.655,13.685028315644802,0.18,0.3,116.94]] },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-7.08,11.9,-4.267,0.4,0.68,0.14,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-7.287,11.9,-3.859,0.14,0.68,0.14,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-7.495,11.9,-3.45,0.14,0.68,0.14,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-7.702,11.9,-3.042,0.14,0.68,0.14,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-7.91,11.9,-2.633,0.14,0.68,0.14,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-8.117,11.9,-2.225,0.14,0.68,0.14,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-8.325,11.9,-1.817,0.14,0.68,0.14,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-8.533,11.9,-1.408,0.4,0.68,0.14,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-8.74,11.9,-1,0.14,0.68,0.14,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-8.948,11.9,-0.591,0.14,0.68,0.14,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-9.155,11.9,-0.183,0.14,0.68,0.14,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-9.363,11.9,0.225,0.14,0.68,0.14,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-9.57,11.9,0.634,0.14,0.68,0.14,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-9.778,11.9,1.042,0.14,0.68,0.14,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-9.985,11.9,1.45,0.4,0.68,0.14,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-10.193,11.9,1.859,0.14,0.68,0.14,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-10.4,11.9,2.267,0.14,0.68,0.14,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-10.608,11.9,2.676,0.14,0.68,0.14,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-10.816,11.9,3.084,0.14,0.68,0.14,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-11.023,11.9,3.492,0.14,0.68,0.14,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-11.231,11.9,3.901,0.14,0.68,0.14,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-11.438,11.9,4.309,0.4,0.68,0.14,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-11.646,11.9,4.718,0.14,0.68,0.14,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-11.853,11.9,5.126,0.14,0.68,0.14,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-12.061,11.9,5.534,0.14,0.68,0.14,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-12.268,11.9,5.943,0.14,0.68,0.14,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-12.476,11.9,6.351,0.14,0.68,0.14,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-12.683,11.9,6.76,0.14,0.68,0.14,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-12.891,11.9,7.168,0.4,0.68,0.14,116.94]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'cfc6b6', at: [[-13.099,11.9,7.576,0.14,0.68,0.14,116.94]], near: 1 },
    { near: 1, t: 'rods', color: '8a857c', lines: [[[4,11.4,-3],[4,15.2,-3],0.3]] }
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
