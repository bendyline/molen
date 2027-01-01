// The Water Temples of Bali: Balinese water temple court: tall meru towers with many diminishing black palm-fiber roofs on brick and stone bases, a split gate of dark carved stone and low brick walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'subak_irrigation',
  title: 'The Water Temples of Bali',
  anchor: [115.33605977,-8.25462917],
  heading: 0,
  description: 'Balinese water temple court: tall meru towers with many diminishing black palm-fiber roofs on brick and stone bases, a split gate of dark carved stone and low brick walls.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a5604a', trim: 'b6aea0', base: '8c8478', roof: '2e2a28', glass: '2a211c', door: '5a3020' },
  mat: { wall: 'brick', roof: 'thatch', base: 'stone_ashlar', trim: 'stone_granite' },
  masses: [],
  parts: [
    { t: 'boxes', slot: 'base', color: '8c8478', at: [[0,0,-2,5.289999999999999,1.0499999999999998,5.289999999999999]] },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'a5604a',
      at: [[0,1.0499999999999998,-2,3.7719999999999994,1.9500000000000002,3.7719999999999994]]
    },
    { t: 'boxes', slot: 'trim', color: 'b6aea0', near: 1, at: [[0,3,-2,4.508,0.25,4.508]] },
    { t: 'boxes', slot: 'wall', color: '6a3a26', at: [[0,3.25,-2,1.656,1.6,1.656]] },
    {
      t: 'turned',
      at: [0,-2],
      n: 4,
      slot: 'roof',
      color: '2e2a28',
      layers: [[4.6,3.404],[4.8999999999999995,3.312],[5.3999999999999995,1.196]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c89a3c',
      near: 1,
      at: [[0,5.319999999999999,-2,1.1039999999999999,0.5,1.1039999999999999]]
    },
    {
      t: 'turned',
      at: [0,-2],
      n: 4,
      slot: 'roof',
      color: '2e2a28',
      layers: [[5.72,3.2167799999999995],[6.02,3.1298399999999997],[6.52,1.13022]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c89a3c',
      near: 1,
      at: [[0,6.4399999999999995,-2,1.0432799999999998,0.5,1.0432799999999998]]
    },
    {
      t: 'turned',
      at: [0,-2],
      n: 4,
      slot: 'roof',
      color: '2e2a28',
      layers: [[6.84,3.0295599999999996],[7.14,2.9476799999999996],[7.64,1.0644399999999998]]
    },
    { t: 'boxes', slot: 'trim', color: 'c89a3c', near: 1, at: [[0,7.56,-2,0.9825599999999999,0.5,0.9825599999999999]] },
    {
      t: 'turned',
      at: [0,-2],
      n: 4,
      slot: 'roof',
      color: '2e2a28',
      layers: [[7.96,2.8423399999999996],[8.26,2.7655199999999995],[8.76,0.99866]]
    },
    { t: 'boxes', slot: 'trim', color: 'c89a3c', near: 1, at: [[0,8.68,-2,0.9218399999999999,0.5,0.9218399999999999]] },
    {
      t: 'turned',
      at: [0,-2],
      n: 4,
      slot: 'roof',
      color: '2e2a28',
      layers: [[9.08,2.6551199999999997],[9.38,2.5833599999999994],[9.88,0.9328799999999999]]
    },
    { t: 'boxes', slot: 'trim', color: 'c89a3c', near: 1, at: [[0,9.8,-2,0.8611199999999999,0.5,0.8611199999999999]] },
    {
      t: 'turned',
      at: [0,-2],
      n: 4,
      slot: 'roof',
      color: '2e2a28',
      layers: [[10.2,2.4678999999999998],[10.5,2.4012],[11,0.8670999999999999]]
    },
    { t: 'boxes', slot: 'trim', color: 'c89a3c', near: 1, at: [[0,10.92,-2,0.8003999999999999,0.5,0.8003999999999999]] },
    {
      t: 'turned',
      at: [0,-2],
      n: 4,
      slot: 'roof',
      color: '2e2a28',
      layers: [[11.32,2.2806799999999994],[11.620000000000001,2.2190399999999997],[12.120000000000001,0.8013199999999999]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c89a3c',
      near: 1,
      at: [[0,12.040000000000001,-2,0.7396799999999998,0.5,0.7396799999999998]]
    },
    {
      t: 'turned',
      at: [0,-2],
      n: 4,
      slot: 'roof',
      color: '2e2a28',
      layers: [[12.440000000000001,2.09346],[12.740000000000002,2.0368799999999996],[13.240000000000002,0.73554]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c89a3c',
      near: 1,
      at: [[0,13.160000000000002,-2,0.6789599999999999,0.5,0.6789599999999999]]
    },
    {
      t: 'turned',
      at: [0,-2],
      n: 4,
      slot: 'roof',
      color: '2e2a28',
      layers: [[13.560000000000002,1.9062399999999997],[13.860000000000003,1.8547199999999997],[14.360000000000003,0.6697599999999999]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c89a3c',
      near: 1,
      at: [[0,14.280000000000003,-2,0.6182399999999999,0.5,0.6182399999999999]]
    },
    {
      t: 'turned',
      at: [0,-2],
      n: 4,
      slot: 'roof',
      color: '2e2a28',
      layers: [[14.680000000000003,1.71902],[14.980000000000004,1.6725599999999998],[15.480000000000004,0.60398]]
    },
    { t: 'boxes', slot: 'trim', color: 'c89a3c', near: 1, at: [[0,15.400000000000004,-2,0.55752,0.5,0.55752]] },
    {
      t: 'turned',
      at: [0,-2],
      n: 4,
      slot: 'roof',
      color: '2e2a28',
      layers: [[15.800000000000004,1.5317999999999998],[16.100000000000005,1.4903999999999997],[16.600000000000005,0.5382]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c89a3c',
      near: 1,
      at: [[0,16.520000000000003,-2,0.49679999999999996,0.5,0.49679999999999996]]
    },
    { t: 'finial', at: [0,-2], y: 16.820000000000004, h: 1.1, kind: 'ball' },
    { t: 'boxes', slot: 'base', color: '8c8478', at: [[-5.6,0,-1,3.4499999999999997,0.7,3.4499999999999997]] },
    { t: 'boxes', slot: 'wall', color: 'a5604a', at: [[-5.6,0.7,-1,2.46,1.3,2.46]] },
    { t: 'boxes', slot: 'trim', color: 'b6aea0', near: 1, at: [[-5.6,2,-1,2.94,0.25,2.94]] },
    { t: 'boxes', slot: 'wall', color: '6a3a26', at: [[-5.6,2.25,-1,1.08,1.6,1.08]] },
    {
      t: 'turned',
      at: [-5.6,-1],
      n: 4,
      slot: 'roof',
      color: '2e2a28',
      layers: [[3.6,2.2199999999999998],[3.9,2.16],[4.4,0.78]]
    },
    { t: 'boxes', slot: 'trim', color: 'c89a3c', near: 1, at: [[-5.6,4.32,-1,0.72,0.5,0.72]] },
    {
      t: 'turned',
      at: [-5.6,-1],
      n: 4,
      slot: 'roof',
      color: '2e2a28',
      layers: [[4.720000000000001,1.9147500000000002],[5.0200000000000005,1.8630000000000002],[5.5200000000000005,0.6727500000000001]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c89a3c',
      near: 1,
      at: [[-5.6,5.44,-1,0.6210000000000001,0.5,0.6210000000000001]]
    },
    {
      t: 'turned',
      at: [-5.6,-1],
      n: 4,
      slot: 'roof',
      color: '2e2a28',
      layers: [[5.840000000000001,1.6095],[6.140000000000001,1.5659999999999998],[6.640000000000001,0.5655]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c89a3c',
      near: 1,
      at: [[-5.6,6.5600000000000005,-1,0.5219999999999999,0.5,0.5219999999999999]]
    },
    {
      t: 'turned',
      at: [-5.6,-1],
      n: 4,
      slot: 'roof',
      color: '2e2a28',
      layers: [[6.960000000000001,1.3042499999999997],[7.260000000000001,1.2689999999999997],[7.760000000000001,0.45824999999999994]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c89a3c',
      near: 1,
      at: [[-5.6,7.680000000000001,-1,0.42299999999999993,0.5,0.42299999999999993]]
    },
    {
      t: 'turned',
      at: [-5.6,-1],
      n: 4,
      slot: 'roof',
      color: '2e2a28',
      layers: [[8.080000000000002,0.9989999999999999],[8.380000000000003,0.9719999999999999],[8.880000000000003,0.351]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c89a3c',
      near: 1,
      at: [[-5.6,8.800000000000002,-1,0.32399999999999995,0.5,0.32399999999999995]]
    },
    { t: 'finial', at: [-5.6,-1], y: 9.100000000000003, h: 1.1, kind: 'ball' },
    { t: 'boxes', slot: 'base', color: '8c8478', at: [[5.6,0,-1,3.4499999999999997,0.7,3.4499999999999997]] },
    { t: 'boxes', slot: 'wall', color: 'a5604a', at: [[5.6,0.7,-1,2.46,1.3,2.46]] },
    { t: 'boxes', slot: 'trim', color: 'b6aea0', near: 1, at: [[5.6,2,-1,2.94,0.25,2.94]] },
    { t: 'boxes', slot: 'wall', color: '6a3a26', at: [[5.6,2.25,-1,1.08,1.6,1.08]] },
    {
      t: 'turned',
      at: [5.6,-1],
      n: 4,
      slot: 'roof',
      color: '2e2a28',
      layers: [[3.6,2.2199999999999998],[3.9,2.16],[4.4,0.78]]
    },
    { t: 'boxes', slot: 'trim', color: 'c89a3c', near: 1, at: [[5.6,4.32,-1,0.72,0.5,0.72]] },
    {
      t: 'turned',
      at: [5.6,-1],
      n: 4,
      slot: 'roof',
      color: '2e2a28',
      layers: [[4.720000000000001,1.6095],[5.0200000000000005,1.5659999999999998],[5.5200000000000005,0.5655]]
    },
    { t: 'boxes', slot: 'trim', color: 'c89a3c', near: 1, at: [[5.6,5.44,-1,0.5219999999999999,0.5,0.5219999999999999]] },
    {
      t: 'turned',
      at: [5.6,-1],
      n: 4,
      slot: 'roof',
      color: '2e2a28',
      layers: [[5.840000000000001,0.9989999999999999],[6.140000000000001,0.9719999999999999],[6.640000000000001,0.351]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c89a3c',
      near: 1,
      at: [[5.6,6.5600000000000005,-1,0.32399999999999995,0.5,0.32399999999999995]]
    },
    { t: 'finial', at: [5.6,-1], y: 6.860000000000001, h: 1.1, kind: 'ball' },
    {
      t: 'boxes',
      slot: 'wall',
      color: '55504a',
      at: [[-2.1500000000000004,0,7,1.7,0.8,1.2],[-1.9999999999999998,0.8,7,1.4,1.6,1.2],[-2.1000000000000005,2.4000000000000004,7,1.6,0.3,1.2],[-1.8500000000000003,2.7,7,1.1,1.1,1.2],[-1.95,3.8000000000000003,7,1.3,0.25,1.2],[-1.675,4.050000000000001,7,0.75,0.8,1.2],[-1.5000000000000002,4.8500000000000005,7,0.4,0.8,1.2]]
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: '55504a',
      at: [[2.1500000000000004,0,7,1.7,0.8,1.2],[1.9999999999999998,0.8,7,1.4,1.6,1.2],[2.1000000000000005,2.4000000000000004,7,1.6,0.3,1.2],[1.8500000000000003,2.7,7,1.1,1.1,1.2],[1.95,3.8000000000000003,7,1.3,0.25,1.2],[1.675,4.050000000000001,7,0.75,0.8,1.2],[1.5000000000000002,4.8500000000000005,7,0.4,0.8,1.2]]
    },
    { t: 'wall', path: [[-3.4,7],[-8.6,7],[-8.6,-6.5],[8.6,-6.5],[8.6,7],[3.4,7]], thick: 0.45, h: 1.7, color: 'a5604a' },
    { t: 'boxes', slot: 'trim', color: 'd8b63c', at: [[-1.1,0.1,8.4,0.7,1.1,0.7]] },
    {
      t: 'turned',
      at: [-1.1,8.4],
      n: 8,
      slot: 'trim',
      color: 'e3bf2e',
      near: 1,
      layers: [[2.4,0.75],[2.7,0.5],[3,0.05]]
    },
    { t: 'rods', color: '6a4a30', near: 1, lines: [[[-1.1,1,8.4],[-1.1,2.6,8.4],0.06]] },
    { t: 'boxes', slot: 'trim', color: 'd8b63c', at: [[1.1,0.1,8.4,0.7,1.1,0.7]] },
    { t: 'turned', at: [1.1,8.4], n: 8, slot: 'trim', color: 'e3bf2e', near: 1, layers: [[2.4,0.75],[2.7,0.5],[3,0.05]] },
    { t: 'rods', color: '6a4a30', near: 1, lines: [[[1.1,1,8.4],[1.1,2.6,8.4],0.06]] }
  ],
  bury: 1.03
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
