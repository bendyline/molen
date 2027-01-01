// Bulawayo Railway Museum: The railway museum in Bulawayo: a small cream station house under a red corrugated hip roof with a veranda on thin green posts, a gate with a red signal disc, and black steam locomotives and a water tank in the yard behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bulawayo_railway_museum',
  title: 'Bulawayo Railway Museum',
  anchor: [28.57385681,-20.16388335],
  heading: 14.931,
  description: 'The railway museum in Bulawayo: a small cream station house under a red corrugated hip roof with a veranda on thin green posts, a gate with a red signal disc, and black steam locomotives and a water tank in the yard behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'd8d0ba', trim: '2f6a50', roof: 'a44a3c', base: '8a7a66', glass: '2c3430', door: '2f6a50' },
  mat: { wall: 'plaster_lime', roof: 'metal_painted', trim: 'metal_painted' },
  masses: [
    {
      of: { rect: [0.10000000000000009,-0.15000000000000013,11.399999999999999,7.1,0] },
      h: 3.2,
      floors: 1,
      face: { style: 'cottage', bay: 3.4, w: 1.1, h: 0.45, frame: '2f6a50' },
      base: { h: 0.3 },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [0.10000000000000009,-0.1499999999999999,15.399999999999999,10.899999999999999,0] },
      y: 3.2,
      h: 0.12,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 24, over: 0.3 }
    }
  ],
  parts: [
    { t: 'door', edge: 0, w: 1.3, h: 2.4 },
    { t: 'box', at: [-7.3,0,-5.3], size: [0.14,3.2,0.14], color: '2f6a50', deg: 0 },
    { t: 'box', at: [-7.3,0,5.05], size: [0.14,3.2,0.14], color: '2f6a50', deg: 0 },
    { t: 'box', at: [-3.7,0,-5.3], size: [0.14,3.2,0.14], color: '2f6a50', deg: 0 },
    { t: 'box', at: [-3.7,0,5.05], size: [0.14,3.2,0.14], color: '2f6a50', deg: 0 },
    { t: 'box', at: [-0.2,0,-5.3], size: [0.14,3.2,0.14], color: '2f6a50', deg: 0 },
    { t: 'box', at: [-0.2,0,5.05], size: [0.14,3.2,0.14], color: '2f6a50', deg: 0 },
    { t: 'box', at: [3.3,0,-5.3], size: [0.14,3.2,0.14], color: '2f6a50', deg: 0 },
    { t: 'box', at: [3.3,0,5.05], size: [0.14,3.2,0.14], color: '2f6a50', deg: 0 },
    { t: 'box', at: [7.5,0,-5.3], size: [0.14,3.2,0.14], color: '2f6a50', deg: 0 },
    { t: 'box', at: [7.5,0,5.05], size: [0.14,3.2,0.14], color: '2f6a50', deg: 0 },
    { t: 'box', at: [-7.3,0,-1.9], size: [0.14,3.2,0.14], color: '2f6a50', deg: 0 },
    { t: 'box', at: [-7.3,0,1.9], size: [0.14,3.2,0.14], color: '2f6a50', deg: 0 },
    { t: 'box', at: [7.5,0,-1.9], size: [0.14,3.2,0.14], color: '2f6a50', deg: 0 },
    { t: 'box', at: [7.5,0,1.9], size: [0.14,3.2,0.14], color: '2f6a50', deg: 0 },
    { t: 'box', at: [-1,0,8.4], size: [0.22,4,0.22], color: '22242a', deg: 0 },
    { t: 'box', at: [1,0,8.4], size: [0.22,4,0.22], color: '22242a', deg: 0 },
    { t: 'box', at: [0,3.4,8.4], size: [2.2,0.16,0.16], color: '22242a', deg: 0 },
    { t: 'rods', color: 'a83428', lines: [[[0,4.2,8.3],[0,4.2,8.5],0.6]] },
    { t: 'rods', near: 1, color: 'eeeae0', lines: [[[0,4.2,8.27],[0,4.2,8.53],0.36]] },
    { t: 'box', at: [-7.6,0,8.4], size: [0.08,1,0.08], color: 'e8e6de', deg: 0, near: 1 },
    { t: 'box', at: [-6.8,0,8.4], size: [0.08,1,0.08], color: 'e8e6de', deg: 0, near: 1 },
    { t: 'box', at: [-6,0,8.4], size: [0.08,1,0.08], color: 'e8e6de', deg: 0, near: 1 },
    { t: 'box', at: [-5.199999999999999,0,8.4], size: [0.08,1,0.08], color: 'e8e6de', deg: 0, near: 1 },
    { t: 'box', at: [-4.3999999999999995,0,8.4], size: [0.08,1,0.08], color: 'e8e6de', deg: 0, near: 1 },
    { t: 'box', at: [-3.5999999999999996,0,8.4], size: [0.08,1,0.08], color: 'e8e6de', deg: 0, near: 1 },
    { t: 'box', at: [-2.799999999999999,0,8.4], size: [0.08,1,0.08], color: 'e8e6de', deg: 0, near: 1 },
    { t: 'box', at: [-1.9999999999999991,0,8.4], size: [0.08,1,0.08], color: 'e8e6de', deg: 0, near: 1 },
    { t: 'box', at: [2.0000000000000018,0,8.4], size: [0.08,1,0.08], color: 'e8e6de', deg: 0, near: 1 },
    { t: 'box', at: [2.8000000000000007,0,8.4], size: [0.08,1,0.08], color: 'e8e6de', deg: 0, near: 1 },
    { t: 'box', at: [3.6000000000000014,0,8.4], size: [0.08,1,0.08], color: 'e8e6de', deg: 0, near: 1 },
    { t: 'box', at: [4.4,0,8.4], size: [0.08,1,0.08], color: 'e8e6de', deg: 0, near: 1 },
    { t: 'box', at: [5.200000000000001,0,8.4], size: [0.08,1,0.08], color: 'e8e6de', deg: 0, near: 1 },
    { t: 'box', at: [6.000000000000002,0,8.4], size: [0.08,1,0.08], color: 'e8e6de', deg: 0, near: 1 },
    { t: 'box', at: [6.800000000000001,0,8.4], size: [0.08,1,0.08], color: 'e8e6de', deg: 0, near: 1 },
    { t: 'box', at: [7.600000000000001,0,8.4], size: [0.08,1,0.08], color: 'e8e6de', deg: 0, near: 1 },
    { t: 'box', at: [14,0,-9], size: [2,0.15,14], color: '54463a', deg: 0, near: 1 },
    { t: 'box', at: [14,0.9,-9], size: [2.2,0.5,8.4], color: '1e1e20', deg: 0 },
    { t: 'rods', color: '232326', lines: [[[14,2.4,-13.2],[14,2.4,-7.4],0.95]] },
    {
      t: 'rods',
      color: '232326',
      lines: [[[14,3.2,-12.4],[14,4.8,-12.4],0.34],[[14,3.1,-10.4],[14,4,-10.4],0.45],[[14,3.1,-8.8],[14,3.9,-8.8],0.4]]
    },
    { t: 'box', at: [14,1.4,-6.1], size: [2.7,2.7,2.4], color: '232326', deg: 0 },
    { t: 'box', at: [14,4.1,-6], size: [2.9,0.2,2.9], color: '33302e', deg: 0 },
    { t: 'box', at: [12.620000000000001,2.9,-6.1], size: [0.05,0.8,1.1], color: 'b04a34', deg: 0, near: 1 },
    { t: 'box', at: [15.379999999999999,2.9,-6.1], size: [0.05,0.8,1.1], color: 'b04a34', deg: 0, near: 1 },
    { t: 'box', at: [14,0.9,-3], size: [2.6,2,3.2], color: '26262a', deg: 0 },
    { t: 'box', at: [14,0.8,-13.7], size: [2.6,0.5,0.5], color: 'a83428', deg: 0 },
    { t: 'rods', near: 1, color: '3a2a26', lines: [[[12.85,0.75,-11.8],[13.049999999999999,0.75,-11.8],0.7]] },
    { t: 'rods', near: 1, color: '3a2a26', lines: [[[14.950000000000001,0.75,-11.8],[15.15,0.75,-11.8],0.7]] },
    { t: 'rods', near: 1, color: '3a2a26', lines: [[[12.85,0.75,-10.2],[13.049999999999999,0.75,-10.2],0.7]] },
    { t: 'rods', near: 1, color: '3a2a26', lines: [[[14.950000000000001,0.75,-10.2],[15.15,0.75,-10.2],0.7]] },
    { t: 'rods', near: 1, color: '3a2a26', lines: [[[12.85,0.75,-8.6],[13.049999999999999,0.75,-8.6],0.7]] },
    { t: 'rods', near: 1, color: '3a2a26', lines: [[[14.950000000000001,0.75,-8.6],[15.15,0.75,-8.6],0.7]] },
    { t: 'rods', near: 1, color: '3a2a26', lines: [[[12.85,0.75,-6.8],[13.049999999999999,0.75,-6.8],0.7]] },
    { t: 'rods', near: 1, color: '3a2a26', lines: [[[14.950000000000001,0.75,-6.8],[15.15,0.75,-6.8],0.7]] },
    { t: 'rods', near: 1, color: '3a2a26', lines: [[[12.85,0.75,-3.8],[13.049999999999999,0.75,-3.8],0.7]] },
    { t: 'rods', near: 1, color: '3a2a26', lines: [[[14.950000000000001,0.75,-3.8],[15.15,0.75,-3.8],0.7]] },
    { t: 'rods', near: 1, color: '3a2a26', lines: [[[12.85,0.75,-2.2],[13.049999999999999,0.75,-2.2],0.7]] },
    { t: 'rods', near: 1, color: '3a2a26', lines: [[[14.950000000000001,0.75,-2.2],[15.15,0.75,-2.2],0.7]] },
    { t: 'box', at: [20,0,-6], size: [2,0.15,14], color: '54463a', deg: 0, near: 1 },
    { t: 'box', at: [20,0.9,-6], size: [2.2,0.5,8.4], color: '1e1e20', deg: 0 },
    { t: 'rods', color: '232326', lines: [[[20,2.4,-10.2],[20,2.4,-4.4],0.95]] },
    {
      t: 'rods',
      color: '232326',
      lines: [[[20,3.2,-9.4],[20,4.8,-9.4],0.34],[[20,3.1,-7.4],[20,4,-7.4],0.45],[[20,3.1,-5.8],[20,3.9,-5.8],0.4]]
    },
    { t: 'box', at: [20,1.4,-3.1], size: [2.7,2.7,2.4], color: '232326', deg: 0 },
    { t: 'box', at: [20,4.1,-3], size: [2.9,0.2,2.9], color: '33302e', deg: 0 },
    { t: 'box', at: [18.62,2.9,-3.1], size: [0.05,0.8,1.1], color: 'b04a34', deg: 0, near: 1 },
    { t: 'box', at: [21.38,2.9,-3.1], size: [0.05,0.8,1.1], color: 'b04a34', deg: 0, near: 1 },
    { t: 'box', at: [20,0.9,0], size: [2.6,2,3.2], color: '26262a', deg: 0 },
    { t: 'box', at: [20,0.8,-10.7], size: [2.6,0.5,0.5], color: 'a83428', deg: 0 },
    { t: 'rods', near: 1, color: '3a2a26', lines: [[[18.849999999999998,0.75,-8.8],[19.05,0.75,-8.8],0.7]] },
    { t: 'rods', near: 1, color: '3a2a26', lines: [[[20.95,0.75,-8.8],[21.150000000000002,0.75,-8.8],0.7]] },
    { t: 'rods', near: 1, color: '3a2a26', lines: [[[18.849999999999998,0.75,-7.2],[19.05,0.75,-7.2],0.7]] },
    { t: 'rods', near: 1, color: '3a2a26', lines: [[[20.95,0.75,-7.2],[21.150000000000002,0.75,-7.2],0.7]] },
    { t: 'rods', near: 1, color: '3a2a26', lines: [[[18.849999999999998,0.75,-5.6],[19.05,0.75,-5.6],0.7]] },
    { t: 'rods', near: 1, color: '3a2a26', lines: [[[20.95,0.75,-5.6],[21.150000000000002,0.75,-5.6],0.7]] },
    { t: 'rods', near: 1, color: '3a2a26', lines: [[[18.849999999999998,0.75,-3.8],[19.05,0.75,-3.8],0.7]] },
    { t: 'rods', near: 1, color: '3a2a26', lines: [[[20.95,0.75,-3.8],[21.150000000000002,0.75,-3.8],0.7]] },
    {
      t: 'rods',
      near: 1,
      color: '3a2a26',
      lines: [[[18.849999999999998,0.75,-0.7999999999999998],[19.05,0.75,-0.7999999999999998],0.7]]
    },
    {
      t: 'rods',
      near: 1,
      color: '3a2a26',
      lines: [[[20.95,0.75,-0.7999999999999998],[21.150000000000002,0.75,-0.7999999999999998],0.7]]
    },
    {
      t: 'rods',
      near: 1,
      color: '3a2a26',
      lines: [[[18.849999999999998,0.75,0.7999999999999998],[19.05,0.75,0.7999999999999998],0.7]]
    },
    {
      t: 'rods',
      near: 1,
      color: '3a2a26',
      lines: [[[20.95,0.75,0.7999999999999998],[21.150000000000002,0.75,0.7999999999999998],0.7]]
    },
    { t: 'box', at: [29,0,-8], size: [1.8,0.15,12.6], color: '54463a', deg: 0, near: 1 },
    { t: 'box', at: [29,0.81,-8], size: [1.9800000000000002,0.45,7.5600000000000005], color: '1e1e20', deg: 0 },
    { t: 'rods', color: '232326', lines: [[[29,2.16,-11.780000000000001],[29,2.16,-6.56],0.855]] },
    {
      t: 'rods',
      color: '232326',
      lines: [
        [[29,2.8800000000000003,-11.06],[29,4.32,-11.06],0.30600000000000005],
        [[29,2.79,-9.26],[29,3.6,-9.26],0.405],
        [[29,2.79,-7.82],[29,3.51,-7.82],0.36000000000000004]
      ]
    },
    { t: 'box', at: [29,1.26,-5.390000000000001], size: [2.43,2.43,2.16], color: '232326', deg: 0 },
    { t: 'box', at: [29,3.69,-5.3], size: [2.61,0.18000000000000002,2.61], color: '33302e', deg: 0 },
    {
      t: 'box',
      at: [27.758,2.61,-5.390000000000001],
      size: [0.05,0.7200000000000001,0.9900000000000001],
      color: 'b04a34',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [30.242,2.61,-5.390000000000001],
      size: [0.05,0.7200000000000001,0.9900000000000001],
      color: 'b04a34',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [29,0.81,-2.5999999999999996],
      size: [2.3400000000000003,1.8,2.8800000000000003],
      color: '26262a',
      deg: 0
    },
    { t: 'box', at: [29,0.7200000000000001,-12.23], size: [2.3400000000000003,0.45,0.45], color: 'a83428', deg: 0 },
    { t: 'rods', near: 1, color: '3a2a26', lines: [[[27.955,0.675,-10.52],[28.155,0.675,-10.52],0.63]] },
    { t: 'rods', near: 1, color: '3a2a26', lines: [[[29.845,0.675,-10.52],[30.045,0.675,-10.52],0.63]] },
    { t: 'rods', near: 1, color: '3a2a26', lines: [[[27.955,0.675,-9.08],[28.155,0.675,-9.08],0.63]] },
    { t: 'rods', near: 1, color: '3a2a26', lines: [[[29.845,0.675,-9.08],[30.045,0.675,-9.08],0.63]] },
    { t: 'rods', near: 1, color: '3a2a26', lines: [[[27.955,0.675,-7.64],[28.155,0.675,-7.64],0.63]] },
    { t: 'rods', near: 1, color: '3a2a26', lines: [[[29.845,0.675,-7.64],[30.045,0.675,-7.64],0.63]] },
    { t: 'rods', near: 1, color: '3a2a26', lines: [[[27.955,0.675,-6.02],[28.155,0.675,-6.02],0.63]] },
    { t: 'rods', near: 1, color: '3a2a26', lines: [[[29.845,0.675,-6.02],[30.045,0.675,-6.02],0.63]] },
    {
      t: 'rods',
      near: 1,
      color: '3a2a26',
      lines: [[[27.955,0.675,-3.3199999999999994],[28.155,0.675,-3.3199999999999994],0.63]]
    },
    {
      t: 'rods',
      near: 1,
      color: '3a2a26',
      lines: [[[29.845,0.675,-3.3199999999999994],[30.045,0.675,-3.3199999999999994],0.63]]
    },
    { t: 'rods', near: 1, color: '3a2a26', lines: [[[27.955,0.675,-1.88],[28.155,0.675,-1.88],0.63]] },
    { t: 'rods', near: 1, color: '3a2a26', lines: [[[29.845,0.675,-1.88],[30.045,0.675,-1.88],0.63]] },
    { t: 'box', at: [22.8,0,8.8], size: [0.2,6,0.2], color: '6a6c70', deg: 0 },
    { t: 'box', at: [25.2,0,8.8], size: [0.2,6,0.2], color: '6a6c70', deg: 0 },
    { t: 'box', at: [25.2,0,11.2], size: [0.2,6,0.2], color: '6a6c70', deg: 0 },
    { t: 'box', at: [22.8,0,11.2], size: [0.2,6,0.2], color: '6a6c70', deg: 0 },
    { t: 'turned', at: [24,10], n: 12, color: 'c4c8ca', layers: [[6,0.1],[6,1.9],[8.8,1.9],[9.3,0.1]] }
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
