// Quigley's Castle: House faced with small field stones and fossils, two storeys of tall windows filling the middle of the front between stone piers, under a thin, nearly flat white-edged roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'quigley_s_castle',
  title: 'Quigley\'s Castle',
  anchor: [-93.75609662,36.34615407],
  heading: 11.31,
  description: 'House faced with small field stones and fossils, two storeys of tall windows filling the middle of the front between stone piers, under a thin, nearly flat white-edged roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[6.25,5.07],[7.28,4.13],[7.47,-5.96],[-7.25,-5.95],[-7.24,5.08]]}], parts: [] };

const design = {
  front: 4,
  tone: { wall: '9d9383', trim: 'e4e2da', roof: '8b8a84', base: '7d756a', glass: '3f4c54', door: 'e6e4da' },
  mat: { wall: 'stone_drywall', roof: 'metal_painted', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 6.8,
      floors: 2,
      face: { bay: 3.2, w: 1, h: 0.6, lights: [2,3], surround: 'flat' },
      faces: { "4": 'blank' },
      base: { h: 0.5 },
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'sheet', slot: 'trim', color: 'e4e2da', faces: [[[-7.9,7.35,5.7],[7,6.95,5.7],[7,7.17,5.7],[-7.9,7.57,5.7]]] },
    { t: 'sheet', slot: 'roof', color: '8b8a84', faces: [[[-7.9,7.57,5.7],[7,7.17,5.7],[8,7.17,-6.5],[-7.9,7.57,-6.5]]] },
    { t: 'box', at: [-3.35,0.75,5.2], size: [1.91,2.6100000000000003,0.08], color: '6d6a5e', deg: 0, slot: 'trim' },
    { t: 'box', at: [-3.35,0.83,5.23], size: [1.75,2.45,0.1], color: '43574a', deg: 0, slot: 'glass' },
    { t: 'box', at: [-3.35,3.8,5.2], size: [1.91,2.56,0.08], color: '6d6a5e', deg: 0, slot: 'trim' },
    { t: 'box', at: [-3.35,3.88,5.23], size: [1.75,2.4,0.1], color: '43574a', deg: 0, slot: 'glass' },
    { t: 'box', at: [-1.2,0.75,5.2], size: [1.91,2.6100000000000003,0.08], color: '6d6a5e', deg: 0, slot: 'trim' },
    { t: 'box', at: [-1.2,0.83,5.23], size: [1.75,2.45,0.1], color: '43574a', deg: 0, slot: 'glass' },
    { t: 'box', at: [-1.2,3.8,5.2], size: [1.91,2.56,0.08], color: '6d6a5e', deg: 0, slot: 'trim' },
    { t: 'box', at: [-1.2,3.88,5.23], size: [1.75,2.4,0.1], color: '43574a', deg: 0, slot: 'glass' },
    { t: 'box', at: [0.95,0.75,5.2], size: [1.91,2.6100000000000003,0.08], color: '6d6a5e', deg: 0, slot: 'trim' },
    { t: 'box', at: [0.95,0.83,5.23], size: [1.75,2.45,0.1], color: '43574a', deg: 0, slot: 'glass' },
    { t: 'box', at: [0.95,3.8,5.2], size: [1.91,2.56,0.08], color: '6d6a5e', deg: 0, slot: 'trim' },
    { t: 'box', at: [0.95,3.88,5.23], size: [1.75,2.4,0.1], color: '43574a', deg: 0, slot: 'glass' },
    { t: 'box', at: [3.1,0.75,5.2], size: [1.91,2.6100000000000003,0.08], color: '6d6a5e', deg: 0, slot: 'trim' },
    { t: 'box', at: [3.1,0.83,5.23], size: [1.75,2.45,0.1], color: '43574a', deg: 0, slot: 'glass' },
    { t: 'box', at: [3.1,3.8,5.2], size: [1.91,2.56,0.08], color: '6d6a5e', deg: 0, slot: 'trim' },
    { t: 'box', at: [3.1,3.88,5.23], size: [1.75,2.4,0.1], color: '43574a', deg: 0, slot: 'glass' },
    { t: 'box', at: [-5.5,3.9,5.2], size: [1.2,2.3200000000000003,0.08], color: 'e6e4da', deg: 0, slot: 'trim' },
    { t: 'box', at: [-5.5,3.96,5.23], size: [1.04,2.2,0.1], color: '3f4c54', deg: 0, slot: 'glass' },
    { t: 'box', at: [-5.5,3.96,5.27], size: [0.07,2.2,0.1], color: 'e6e4da', deg: 0, slot: 'trim' },
    { t: 'box', at: [-5.5,4.626,5.27], size: [1.04,0.07,0.1], color: 'e6e4da', deg: 0, slot: 'trim' },
    { t: 'box', at: [-5.5,5.352,5.27], size: [1.04,0.07,0.1], color: 'e6e4da', deg: 0, slot: 'trim' },
    { t: 'box', at: [5.15,3.9,5.2], size: [1.2,2.3200000000000003,0.08], color: 'e6e4da', deg: 0, slot: 'trim' },
    { t: 'box', at: [5.15,3.96,5.23], size: [1.04,2.2,0.1], color: '3f4c54', deg: 0, slot: 'glass' },
    { t: 'box', at: [5.15,3.96,5.27], size: [0.07,2.2,0.1], color: 'e6e4da', deg: 0, slot: 'trim' },
    { t: 'box', at: [5.15,4.626,5.27], size: [1.04,0.07,0.1], color: 'e6e4da', deg: 0, slot: 'trim' },
    { t: 'box', at: [5.15,5.352,5.27], size: [1.04,0.07,0.1], color: 'e6e4da', deg: 0, slot: 'trim' },
    { t: 'box', at: [5.15,0.95,5.2], size: [1.2,2.22,0.08], color: 'e6e4da', deg: 0, slot: 'trim' },
    { t: 'box', at: [5.15,1.01,5.23], size: [1.04,2.1,0.1], color: '3f4c54', deg: 0, slot: 'glass' },
    { t: 'box', at: [5.15,1.01,5.27], size: [0.07,2.1,0.1], color: 'e6e4da', deg: 0, slot: 'trim' },
    { t: 'box', at: [5.15,1.643,5.27], size: [1.04,0.07,0.1], color: 'e6e4da', deg: 0, slot: 'trim' },
    { t: 'box', at: [5.15,2.3360000000000003,5.27], size: [1.04,0.07,0.1], color: 'e6e4da', deg: 0, slot: 'trim' },
    { t: 'box', at: [-6.9,0.6,5.14], size: [0.22,0.16,0.06], color: 'c4bba8', deg: 0, near: 2, slot: 'base' },
    {
      t: 'box',
      at: [-3.6894752000000013,3.6075486000000003,5.14],
      size: [0.36,0.24,0.06],
      color: 'a88f78',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [4.715787199999998,2.1613229000000005,5.14],
      size: [0.22,0.28,0.06],
      color: 'dcd6c6',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-5.673688000000006,5.168871500000001,5.14],
      size: [0.36,0.2,0.06],
      color: '6e665c',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [2.7315743999999977,3.722645800000001,5.14],
      size: [0.22,0.24,0.06],
      color: 'a88f78',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [5.942099199999996,0.830194400000001,5.14],
      size: [0.36,0.16,0.06],
      color: 'c4bba8',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-4.447376000000011,3.8377430000000015,5.14],
      size: [0.29000000000000004,0.24,0.06],
      color: 'a88f78',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-6.4315887999999966,5.3990659000000045,5.14],
      size: [0.29000000000000004,0.2,0.06],
      color: '6e665c',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [5.1841983999999925,1.060388800000002,5.14],
      size: [0.29000000000000004,0.16,0.06],
      color: 'c4bba8',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-5.205276800000013,4.067937400000007,5.14],
      size: [0.22,0.24,0.06],
      color: 'a88f78',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [6.4105104,5.629260300000005,5.14],
      size: [0.22,0.2,0.06],
      color: '6e665c',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [4.426297599999991,1.290583200000003,5.14],
      size: [0.22,0.16,0.06],
      color: 'c4bba8',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-5.963177599999992,4.298131800000008,5.14],
      size: [0.36,0.24,0.06],
      color: 'a88f78',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [5.652609599999973,5.859454699999995,5.14],
      size: [0.36,0.2,0.06],
      color: '6e665c',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-4.7368656000000335,2.9670033000000013,5.14],
      size: [0.29000000000000004,0.28,0.06],
      color: 'dcd6c6',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-6.721078400000019,4.528326200000009,5.14],
      size: [0.29000000000000004,0.24,0.06],
      color: 'a88f78',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [4.894708799999995,6.089649099999996,5.14],
      size: [0.29000000000000004,0.2,0.06],
      color: '6e665c',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-5.494766400000012,3.1971977000000025,5.14],
      size: [0.22,0.28,0.06],
      color: 'dcd6c6',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [6.121020800000002,4.75852060000001,5.14],
      size: [0.22,0.24,0.06],
      color: 'a88f78',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [0.9262831999999745,3.3122948999999924,5.14],
      size: [0.29000000000000004,0.28,0.06],
      color: 'dcd6c6',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-6.252667200000039,3.427392100000003,5.14],
      size: [0.36,0.28,0.06],
      color: 'dcd6c6',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [5.363119999999974,4.988715000000011,5.14],
      size: [0.36,0.24,0.06],
      color: 'a88f78',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [0.16838239999999516,3.5424893000000144,5.14],
      size: [0.22,0.28,0.06],
      color: 'dcd6c6',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-5.026355199999983,2.0962636000000168,5.14],
      size: [0.29000000000000004,0.16,0.06],
      color: 'c4bba8',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [6.589431999999981,3.657586500000025,5.14],
      size: [0.29000000000000004,0.28,0.06],
      color: 'dcd6c6',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [4.605219199999947,5.218909399999991,5.14],
      size: [0.29000000000000004,0.24,0.06],
      color: 'a88f78',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-0.5895184000000322,3.772683699999994,5.14],
      size: [0.36,0.28,0.06],
      color: 'dcd6c6',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-5.784256000000011,2.3264579999999966,5.14],
      size: [0.22,0.16,0.06],
      color: 'c4bba8',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [5.831531199999954,3.887780900000005,5.14],
      size: [0.22,0.28,0.06],
      color: 'dcd6c6',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-4.557944000000004,0.9953295000000104,5.14],
      size: [0.36,0.2,0.06],
      color: '6e665c',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-6.542156800000038,2.5566524000000186,5.14],
      size: [0.36,0.16,0.06],
      color: 'c4bba8',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [5.073630399999928,4.117975300000027,5.14],
      size: [0.36,0.28,0.06],
      color: 'dcd6c6',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-5.315844800000031,1.2255238999999905,5.14],
      size: [0.29000000000000004,0.2,0.06],
      color: '6e665c',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [6.299942399999935,2.786846799999999,5.14],
      size: [0.29000000000000004,0.16,0.06],
      color: 'c4bba8',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [4.315729599999997,4.348169700000007,5.14],
      size: [0.29000000000000004,0.28,0.06],
      color: 'dcd6c6',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-6.073745600000058,1.4557183000000125,5.14],
      size: [0.22,0.2,0.06],
      color: '6e665c',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [5.542041600000005,3.017041200000021,5.14],
      size: [0.22,0.16,0.06],
      color: 'c4bba8',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-4.847433600000051,6.024589799999984,5.14],
      size: [0.36,0.24,0.06],
      color: 'a88f78',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-6.831646399999989,1.685912700000034,5.14],
      size: [0.36,0.2,0.06],
      color: '6e665c',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [4.784140799999976,3.2472356000000007,5.14],
      size: [0.36,0.16,0.06],
      color: 'c4bba8',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-5.605334400000078,6.254784200000006,5.14],
      size: [0.29000000000000004,0.24,0.06],
      color: 'a88f78',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-2.3948096000000367,3.362332800000012,5.14],
      size: [0.22,0.16,0.06],
      color: 'c4bba8',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [6.0104527999999835,1.9161070999999725,5.14],
      size: [0.29000000000000004,0.2,0.06],
      color: '6e665c',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [4.02623999999995,3.4774300000000227,5.14],
      size: [0.29000000000000004,0.16,0.06],
      color: 'c4bba8',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-6.363235200000009,6.484978600000028,5.14],
      size: [0.22,0.24,0.06],
      color: 'a88f78',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-3.1527103999999673,3.5925272000000334,5.14],
      size: [0.36,0.16,0.06],
      color: 'c4bba8',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [5.252551999999957,2.146301499999994,5.14],
      size: [0.22,0.2,0.06],
      color: '6e665c',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-5.136923200000002,5.1538501,5.14],
      size: [0.36,0.28,0.06],
      color: 'dcd6c6',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [3.2683391999999216,3.7076244000000447,5.14],
      size: [0.22,0.16,0.06],
      color: 'c4bba8',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [6.478863999999964,0.8151730000000498,5.14],
      size: [0.36,0.24,0.06],
      color: 'a88f78',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [4.494651199999929,2.376495900000016,5.14],
      size: [0.36,0.2,0.06],
      color: '6e665c',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-5.894824000000028,5.384044500000021,5.14],
      size: [0.29000000000000004,0.28,0.06],
      color: 'dcd6c6',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [5.720963199999936,1.045367399999988,5.14],
      size: [0.29000000000000004,0.24,0.06],
      color: 'a88f78',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-4.668512000000021,4.0529159999999935,5.14],
      size: [0.22,0.16,0.06],
      color: 'c4bba8',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-6.652724800000056,5.614238900000044,5.14],
      size: [0.22,0.28,0.06],
      color: 'dcd6c6',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [4.9630623999999095,1.27556180000001,5.14],
      size: [0.22,0.24,0.06],
      color: 'a88f78',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-5.426412800000048,4.283110400000015,5.14],
      size: [0.36,0.16,0.06],
      color: 'c4bba8',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [6.189374399999917,5.844433299999982,5.14],
      size: [0.36,0.28,0.06],
      color: 'dcd6c6',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [4.205161599999883,1.5057562000000317,5.14],
      size: [0.36,0.24,0.06],
      color: 'a88f78',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-6.184313600000076,4.5133048000000375,5.14],
      size: [0.29000000000000004,0.16,0.06],
      color: 'c4bba8',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [5.43147359999989,6.074627700000003,5.14],
      size: [0.29000000000000004,0.28,0.06],
      color: 'dcd6c6',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-4.958001600000069,3.1821763000000094,5.14],
      size: [0.22,0.2,0.06],
      color: '6e665c',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [6.657785599999897,4.743499200000059,5.14],
      size: [0.22,0.16,0.06],
      color: 'c4bba8',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [1.4630480000000148,3.29727350000002,5.14],
      size: [0.29000000000000004,0.2,0.06],
      color: '6e665c',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [4.673572799999862,6.304822100000026,5.14],
      size: [0.22,0.28,0.06],
      color: 'dcd6c6',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-5.715902400000096,3.412370700000031,5.14],
      size: [0.36,0.2,0.06],
      color: '6e665c',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    { t: 'door', edge: 4, x: 1.4, y: 0.5, w: 1.1, h: 2.5, lights: [3,4], color: 'e6e4da' },
    { t: 'steps', edge: 4, x: 1.4, n: 3, w: 1.5, h: 0.5, out: 1 },
    { t: 'rock', at: [-1.5,10], w: 1.6, d: 1.3, h: 1.4, shape: 'boulder', rough: 0.1, seed: 3, color: 'b0a594' },
    { t: 'rock', at: [1.2,10.8], w: 2.2, d: 1.4, h: 1.1, shape: 'boulder', rough: 0.1, seed: 8, color: 'a58f7a' }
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
