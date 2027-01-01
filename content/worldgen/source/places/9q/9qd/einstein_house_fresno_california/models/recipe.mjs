// The Einstein House: Large cream stucco house with sweeping brown shingle roofs with clipped gables, tall white chimneys, a columned entrance porch and a small balcony.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'einstein_house_fresno_california',
  title: 'The Einstein House',
  anchor: [-119.79277778,36.7425],
  heading: 0,
  description: 'Large cream stucco house with sweeping brown shingle roofs with clipped gables, tall white chimneys, a columned entrance porch and a small balcony.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e8e0c8', trim: 'f0ead8', roof: '6a5c4c', base: 'b8b0a0', glass: '33332e', door: '5a4030' },
  mat: { wall: 'stucco', roof: 'shingle_cedar' },
  masses: [
    {
      of: {
        ring: [[14.036999999999999,-6.415800000000002],[-3.1440000000000006,8.8792],[5.7669999999999995,18.889],[22.948,3.5939999999999985]]
      },
      h: 6.4,
      floors: 2,
      face: { style: 'classical', bay: 3.2, w: 1.3, h: 0.55, sillAt: 0.22, frame: '4a3a30', trim: 'efe8d4', surround: 'flat' },
      base: { h: 0.6, out: 0.12 },
      cornice: 'eaves',
      corniceColor: '5a4a3a',
      roof: { type: 'halfhip', pitch: 40, over: 1.3, gableColor: 'e8e0c8' }
    },
    {
      of: { ring: [[13.065,-6.7556],[7.089,-1.4356],[15.2685,7.7524999999999995],[21.2445,2.4324999999999997]] },
      y: 0.02,
      h: 6.4,
      floors: 2,
      face: { style: 'classical', bay: 3.2, w: 1.3, h: 0.55, sillAt: 0.22, frame: '4a3a30', trim: 'efe8d4', surround: 'flat' },
      cornice: 'eaves',
      corniceColor: '5a4a3a',
      roof: { type: 'halfhip', dir: 48.3, pitch: 40, over: 1.2, gableColor: 'e8e0c8' }
    },
    {
      of: {
        ring: [[-1.5480000000000005,10.672],[-9.018,17.322000000000003],[-1.7030000000000003,25.539],[5.7669999999999995,18.889]]
      },
      h: 6,
      floors: 2,
      face: { style: 'classical', bay: 3.2, w: 1.3, h: 0.55, sillAt: 0.22, frame: '4a3a30', trim: 'efe8d4', surround: 'flat' },
      cornice: 'eaves',
      corniceColor: '5a4a3a',
      roof: { type: 'halfhip', pitch: 38, over: 1 }
    },
    {
      of: { ring: [[-8.353000000000002,18.069000000000003],[-13.2085,22.3915],[-7.2235,29.1145],[-2.3680000000000003,24.792]] },
      h: 5,
      floors: 2,
      face: { style: 'classical', bay: 3.2, w: 1.3, h: 0.55, sillAt: 0.22, frame: '4a3a30', trim: 'efe8d4', surround: 'flat' },
      roof: { type: 'hip', pitch: 34, over: 1 }
    },
    {
      of: { ring: [[4.572,-2.0068],[-0.6570000000000009,2.6482],[1.4709999999999992,5.0386],[6.7,0.3835999999999995]] },
      y: 0.03,
      h: 0.35,
      face: 'blank',
      hidden: true
    }
  ],
  parts: [
    { t: 'box', at: [4.5392,0,-1.4420000000000002], size: [0.38,3.4,0.38], color: 'f0ead8', deg: -41.7 },
    { t: 'box', at: [4.0163,0,-0.9765000000000006], size: [0.38,3.4,0.38], color: 'f0ead8', deg: -41.7 },
    { t: 'box', at: [0.430699999999999,0,2.2154999999999996], size: [0.38,3.4,0.38], color: 'f0ead8', deg: -41.7 },
    { t: 'box', at: [-0.09220000000000095,0,2.681], size: [0.38,3.4,0.38], color: 'f0ead8', deg: -41.7 },
    { t: 'box', at: [2.955,3.4,1.4411999999999994], size: [7.2,0.7,3.3], color: 'ece4cc', deg: -41.7 },
    {
      t: 'sheet',
      color: '6a5c4c',
      faces: [
        [[4.488200000000001,4.1,-3.0034],[1.4255000000000013,6,-0.27690000000000037],[4.019000000000001,6,2.636399999999999],[7.0817000000000005,4.1,-0.09010000000000051]],
        [[1.4255000000000013,6,-0.27690000000000037],[-1.6372,4.1,2.449600000000001],[0.9562999999999997,4.1,5.362900000000001],[4.019000000000001,6,2.636399999999999]]
      ]
    },
    {
      t: 'sheet',
      color: 'e8e0c8',
      faces: [
        [[4.77105,4.1,-2.384850000000001],[-1.055550000000001,4.1,2.8021499999999993],[1.8577500000000002,5.95,0.20864999999999867]]
      ]
    },
    { t: 'door', u: 0.59, w: 2, h: 2.8 },
    {
      t: 'sheet',
      color: '5e5042',
      faces: [
        [[7.1646,4.1,-0.2978000000000014],[5.8346,3.2,-1.7918000000000012],[13.379299999999999,3.2,-8.508299999999998],[14.709299999999999,4.1,-7.0142999999999995]],
        [[14.709299999999999,4.02,-7.0142999999999995],[13.379299999999999,3.12,-8.508299999999998],[5.8346,3.12,-1.7918000000000012],[7.1646,4.02,-0.2978000000000014]]
      ]
    },
    {
      t: 'sheet',
      color: '5e5042',
      faces: [
        [[-3.1440000000000006,4.1,8.8792],[-4.474,3.2,7.3852],[-0.5896000000000008,3.2,3.9272],[0.7403999999999993,4.1,5.4212]],
        [[0.7403999999999993,4.02,5.4212],[-0.5896000000000008,3.12,3.9272],[-4.474,3.12,7.3852],[-3.1440000000000006,4.02,8.8792]]
      ]
    },
    { t: 'window', edge: 3, u: 0.38, y: 7.1, w: 0.9, h: 1.3 },
    { t: 'window', edge: 3, u: 0.5, y: 7.1, w: 0.9, h: 1.3 },
    { t: 'window', edge: 3, u: 0.62, y: 7.1, w: 0.9, h: 1.3 },
    { t: 'box', at: [-2.2485,3.3,6.8769], size: [4.6,0.3,1.8], color: 'ece4cc', deg: -41.7 },
    { t: 'box', at: [-2.7805,4.5,6.2793], size: [4.6,0.12,0.14], color: 'f0ead8', deg: -41.7 },
    { t: 'box', at: [-1.1371000000000002,3.6,4.816300000000001], size: [0.14,0.9,0.12], color: 'f0ead8', deg: 41.7 },
    { t: 'box', at: [-1.60771,3.6,5.23525], size: [0.14,0.9,0.12], color: 'f0ead8', deg: 41.7 },
    { t: 'box', at: [-2.07832,3.6,5.6542], size: [0.14,0.9,0.12], color: 'f0ead8', deg: 41.7 },
    { t: 'box', at: [-2.5489300000000004,3.6,6.073150000000001], size: [0.14,0.9,0.12], color: 'f0ead8', deg: 41.7 },
    { t: 'box', at: [-3.01954,3.6,6.4921], size: [0.14,0.9,0.12], color: 'f0ead8', deg: 41.7 },
    { t: 'box', at: [-3.49015,3.6,6.91105], size: [0.14,0.9,0.12], color: 'f0ead8', deg: 41.7 },
    { t: 'box', at: [-3.96076,3.6,7.330000000000001], size: [0.14,0.9,0.12], color: 'f0ead8', deg: 41.7 },
    { t: 'box', at: [-4.43137,3.6,7.74895], size: [0.14,0.9,0.12], color: 'f0ead8', deg: 41.7 },
    { t: 'box', at: [-1.153500000000001,0,5.0987], size: [0.34,3.3,0.34], color: 'f0ead8', deg: 41.7 },
    { t: 'box', at: [-4.141500000000001,0,7.7587], size: [0.34,3.3,0.34], color: 'f0ead8', deg: 41.7 },
    {
      t: 'chimneys',
      at: [[16.758,0.40099999999999986,13.6,1.6,1.1,-41.7],[-0.6280000000000001,19.226,12,1.4,1,-41.7]],
      color: 'ded6c0'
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
