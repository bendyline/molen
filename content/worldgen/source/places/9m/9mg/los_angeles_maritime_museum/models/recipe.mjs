// Los Angeles Maritime Museum: The Los Angeles Maritime Museum in the former municipal ferry terminal at San Pedro: a pale Streamline Moderne building with a tall octagonal block that bears a clock of twelve black dashes between the words LOS ANGELES and MARITIME MUSEUM. Two round-cornered wings enclose the old ferry slip on the water side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'los_angeles_maritime_museum',
  title: 'Los Angeles Maritime Museum',
  anchor: [-118.27865642,33.73881071],
  heading: 88.315,
  description: 'The Los Angeles Maritime Museum in the former municipal ferry terminal at San Pedro: a pale Streamline Moderne building with a tall octagonal block that bears a clock of twelve black dashes between the words LOS ANGELES and MARITIME MUSEUM. Two round-cornered wings enclose the old ferry slip on the water side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 33,
  tone: { wall: 'd5d8d0', trim: 'b3bbb2', roof: '8f8d85', roof2: '8f5a4a', base: 'a7a49b', glass: '2f3b44', door: '2b3238' },
  mat: { wall: 'stucco', roof: 'membrane', roof2: 'tile_ceramic' },
  masses: [
    {
      of: { ring: [[-0.95,0.45],[2,3.75],[12.15,4],[15.25,0.6],[15.35,-3.6],[12.4,-5.8],[2.2,-6.1],[-0.85,-3.6]] },
      h: 15.6,
      y: 0.02,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45 }
    },
    {
      of: { ring: [[1.75,4],[12.4,4.25],[12.65,-6.05],[1.95,-6.35]] },
      h: 16.7,
      y: 0.02,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { ring: [[2.4,5],[2.24,19.7],[12.42,19.92],[12.46,5]] },
      h: 7.5,
      y: 0.02,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45 }
    },
    {
      of: { ring: [[12.4,4],[12.4,18.68],[31.33,18.74],[31.55,4]] },
      h: 6.3,
      y: 0.02,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45 }
    },
    {
      of: {
        ring: [[-31.81,3.47],[-23.11,3.48],[-23.16,4.96],[-20.93,5.03],[-20.91,4.54],[-16.69,4.66],[-16.71,5.15],[-13.73,5.24],[-13.69,3.76],[-6,3.7],[-6,-6.1],[-31.77,-6.22]]
      },
      h: 8.6,
      y: 0.02,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45 }
    },
    {
      of: { ring: [[-6.53,5.45],[2.4,5.71],[2.4,-5],[-6.5,-5]] },
      h: 10.2,
      y: 0.02,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45 }
    },
    {
      of: {
        ring: [[2,3],[1.26,-6.24],[-0.41,-8.53],[-3.53,-20.54],[-11.49,-20.28],[-13.48,-19.84],[-15.27,-18.4],[-16.4,-16.8],[-16.85,-15.22],[-16.87,3]]
      },
      h: 9.6,
      y: 0.02,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45 }
    },
    {
      of: {
        ring: [[12.6,1.5],[31.6,1.5],[31.83,-15.03],[31.2,-16.8],[29.94,-18.31],[28.24,-19.61],[26.26,-20.16],[19.06,-20.12],[15.2,-7.07],[13.43,-5.88],[12.6,-5]]
      },
      h: 9.6,
      y: 0.02,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45 }
    },
    {
      of: { ring: [[12.6,8.44],[19.6,8.54],[21.42,8.04],[22.63,6.73],[23.04,5],[23.1,-4],[12.6,-4]] },
      h: 10.35,
      y: 0.02,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [7.15,-1.0500000000000003,8.899999999999999,7.7,0] },
      h: 0.2,
      y: 16.8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 19, over: 0.25, slot: 'roof2' }
    }
  ],
  parts: [
    { t: 'box', at: [1.95,7,3.9], size: [1.7,9.55,0.5], color: 'd5d8d0', deg: 0, near: 1 },
    { t: 'box', at: [1.3499999999999999,7,4.22], size: [0.22000000000000003,9.2,0.24], color: 'b3bbb2', deg: 0, near: 1 },
    { t: 'box', at: [1.75,7,4.22], size: [0.22000000000000003,9.2,0.24], color: 'b3bbb2', deg: 0, near: 1 },
    { t: 'box', at: [2.15,7,4.22], size: [0.22000000000000003,9.2,0.24], color: 'b3bbb2', deg: 0, near: 1 },
    { t: 'box', at: [2.55,7,4.22], size: [0.22000000000000003,9.2,0.24], color: 'b3bbb2', deg: 0, near: 1 },
    { t: 'box', at: [12.25,7,4.15], size: [1.7,9.55,0.5], color: 'd5d8d0', deg: 0, near: 1 },
    {
      t: 'box',
      at: [11.649999999999999,7,4.470000000000001],
      size: [0.22000000000000022,9.3,0.24],
      color: 'b3bbb2',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [12.05,7,4.470000000000001], size: [0.22000000000000022,9.3,0.24], color: 'b3bbb2', deg: 0, near: 1 },
    { t: 'box', at: [12.45,7,4.470000000000001], size: [0.22000000000000022,9.3,0.24], color: 'b3bbb2', deg: 0, near: 1 },
    {
      t: 'box',
      at: [12.850000000000001,7,4.470000000000001],
      size: [0.22000000000000022,9.3,0.24],
      color: 'b3bbb2',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [1.5,0,-6.42], size: [0.22000000000000006,16.2,0.24], color: 'b3bbb2', deg: 0, near: 1 },
    {
      t: 'box',
      at: [1.9000000000000001,0,-6.42],
      size: [0.22000000000000006,16.2,0.24],
      color: 'b3bbb2',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [2.3000000000000003,0,-6.42],
      size: [0.22000000000000006,16.2,0.24],
      color: 'b3bbb2',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [2.7,0,-6.42], size: [0.22000000000000006,16.2,0.24], color: 'b3bbb2', deg: 0, near: 1 },
    {
      t: 'box',
      at: [11.899999999999999,0,-6.17],
      size: [0.22000000000000022,16.2,0.24],
      color: 'b3bbb2',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [12.3,0,-6.17], size: [0.22000000000000022,16.2,0.24], color: 'b3bbb2', deg: 0, near: 1 },
    { t: 'box', at: [12.7,0,-6.17], size: [0.22000000000000022,16.2,0.24], color: 'b3bbb2', deg: 0, near: 1 },
    {
      t: 'box',
      at: [13.100000000000001,0,-6.17],
      size: [0.22000000000000022,16.2,0.24],
      color: 'b3bbb2',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [7.1,17,4.05], size: [8.4,0.32,0.36], color: 'd5d8d0', deg: 0 },
    { t: 'bands', mass: 1, ys: [16.45], h: 0.34, out: 0.07, color: 'b3bbb2' },
    { t: 'bands', mass: 0, ys: [15.35], h: 0.34, out: 0.07, color: 'b3bbb2' },
    { t: 'sign', at: [7.1,4.32], deg: 0, y: 15.25, h: 0.66, w: 5.5, weight: 0.17, text: 'LOS ANGELES', color: '1f2124' },
    {
      t: 'sign',
      at: [7.1,4.32],
      deg: 0,
      y: 9.85,
      h: 0.68,
      w: 7.5,
      weight: 0.17,
      text: 'MARITIME MUSEUM',
      color: '1f2124'
    },
    {
      t: 'rods',
      color: '1f2124',
      lines: [
        [[7.1,14.5,4.36],[7.1,15.03,4.36],0.085],
        [[7.959999999999999,14.439563694509234,4.36],[8.139999999999999,14.751332839871631,4.36],0.065],
        [[8.589563694509234,13.809999999999999,4.36],[8.901332839871632,13.99,4.36],0.065],
        [[8.65,12.95,4.36],[9.18,12.95,4.36],0.085],
        [[8.589563694509234,12.09,4.36],[8.901332839871632,11.91,4.36],0.065],
        [[7.959999999999999,11.460436305490765,4.36],[8.139999999999999,11.148667160128367,4.36],0.065],
        [[7.1,11.399999999999999,4.36],[7.1,10.87,4.36],0.085],
        [[6.24,11.460436305490765,4.36],[6.0600000000000005,11.148667160128367,4.36],0.065],
        [[5.610436305490765,12.089999999999998,4.36],[5.2986671601283675,11.909999999999998,4.36],0.065],
        [[5.55,12.95,4.36],[5.02,12.95,4.36],0.085],
        [[5.610436305490765,13.809999999999999,4.36],[5.2986671601283675,13.99,4.36],0.065],
        [[6.239999999999998,14.439563694509234,4.36],[6.059999999999999,14.751332839871631,4.36],0.065],
        [[7.1,12.95,4.41],[7.26,14.25,4.41],0.08],
        [[6.8,13.01,4.41],[8.85,12.629999999999999,4.41],0.07]
      ],
      near: 1
    },
    { t: 'box', at: [7.1,14.65,4.3], size: [0.2,0.4,0.16], color: '1f2124', deg: 0 },
    { t: 'box', at: [9,12.85,4.3], size: [0.4,0.2,0.16], color: '1f2124', deg: 0 },
    { t: 'box', at: [7.1,10.85,4.3], size: [0.2,0.4,0.16], color: '1f2124', deg: 0 },
    { t: 'box', at: [5.199999999999999,12.85,4.3], size: [0.4,0.2,0.16], color: '1f2124', deg: 0 },
    { t: 'window', mass: 0, edge: 2, u: 0.5, y: 11.6, w: 0.8, h: 1.7, head: 'flat', lights: [2,3], surround: 'none' },
    { t: 'window', mass: 0, edge: 0, u: 0.5, y: 11.6, w: 0.8, h: 1.7, head: 'flat', lights: [2,3], surround: 'none' },
    {
      t: 'sign',
      at: [7.1,-6.42],
      deg: 180,
      y: 15.1,
      h: 0.66,
      w: 5.5,
      weight: 0.17,
      text: 'LOS ANGELES',
      color: '1f2124'
    },
    {
      t: 'sign',
      at: [7.1,-6.42],
      deg: 180,
      y: 13,
      h: 0.68,
      w: 7.5,
      weight: 0.17,
      text: 'MARITIME MUSEUM',
      color: '1f2124'
    },
    { t: 'box', at: [4.55,5.9,-6.3], size: [1.55,5.9,0.1], color: '2f3b44', deg: 0, slot: 'glass' },
    { t: 'box', at: [6.25,5.9,-6.3], size: [1.55,5.9,0.1], color: '2f3b44', deg: 0, slot: 'glass' },
    { t: 'box', at: [7.949999999999999,5.9,-6.3], size: [1.55,5.9,0.1], color: '2f3b44', deg: 0, slot: 'glass' },
    { t: 'box', at: [9.649999999999999,5.9,-6.3], size: [1.55,5.9,0.1], color: '2f3b44', deg: 0, slot: 'glass' },
    { t: 'box', at: [7.1,5.5,-6.42], size: [7.4,0.35,0.5], color: 'b3bbb2', deg: 0 },
    { t: 'box', at: [7.1,11.9,-6.36], size: [7.4,0.3,0.4], color: 'b3bbb2', deg: 0 },
    { t: 'box', at: [7.1,0,-6.3], size: [5.4,3.6,0.16], color: '2f3b44', deg: 0, slot: 'glass' },
    { t: 'box', at: [7.1,3.7,-7], size: [7.4,0.3,1.8], color: 'b3bbb2', deg: 0 },
    { t: 'box', at: [2.925,0,19.9], size: [1.35,8.2,0.7], color: 'd5d8d0', deg: 0 },
    { t: 'box', at: [2.385,0,20.32], size: [0.14850000000000002,8.05,0.24], color: 'b3bbb2', deg: 0, near: 1 },
    {
      t: 'box',
      at: [2.6550000000000002,0,20.32],
      size: [0.14850000000000002,8.05,0.24],
      color: 'b3bbb2',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [2.925,0,20.32], size: [0.14850000000000002,8.05,0.24], color: 'b3bbb2', deg: 0, near: 1 },
    {
      t: 'box',
      at: [3.1950000000000003,0,20.32],
      size: [0.14850000000000002,8.05,0.24],
      color: 'b3bbb2',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [3.465,0,20.32], size: [0.14850000000000002,8.05,0.24], color: 'b3bbb2', deg: 0, near: 1 },
    { t: 'box', at: [11.6,0,19.9], size: [1.6999999999999993,8.2,0.7], color: 'd5d8d0', deg: 0 },
    { t: 'box', at: [10.92,0,20.32], size: [0.18699999999999994,8.05,0.24], color: 'b3bbb2', deg: 0, near: 1 },
    { t: 'box', at: [11.26,0,20.32], size: [0.18699999999999994,8.05,0.24], color: 'b3bbb2', deg: 0, near: 1 },
    { t: 'box', at: [11.6,0,20.32], size: [0.18699999999999994,8.05,0.24], color: 'b3bbb2', deg: 0, near: 1 },
    { t: 'box', at: [11.94,0,20.32], size: [0.18699999999999994,8.05,0.24], color: 'b3bbb2', deg: 0, near: 1 },
    { t: 'box', at: [12.28,0,20.32], size: [0.18699999999999994,8.05,0.24], color: 'b3bbb2', deg: 0, near: 1 },
    { t: 'box', at: [7.1,4.75,19.95], size: [7.2,0.26,0.5], color: 'b3bbb2', deg: 0 },
    { t: 'box', at: [7.1,7.55,19.93], size: [7.2,0.34,0.5], color: 'b3bbb2', deg: 0 },
    { t: 'box', at: [7.1,0,19.86], size: [7.15,0.5,0.4], color: 'a7a49b', deg: 0 },
    { t: 'box', at: [4.55,0.5,19.84], size: [1.9,2.1,0.1], color: '2f3b44', deg: 0, slot: 'glass' },
    { t: 'box', at: [4.55,2.75,19.84], size: [1.9,1.95,0.1], color: '2f3b44', deg: 0, slot: 'glass' },
    { t: 'box', at: [9.75,0.5,19.84], size: [1.9,2.1,0.1], color: '2f3b44', deg: 0, slot: 'glass' },
    { t: 'box', at: [9.75,2.75,19.84], size: [1.9,1.95,0.1], color: '2f3b44', deg: 0, slot: 'glass' },
    { t: 'box', at: [7.1,0.5,19.88], size: [3.1,4.25,0.24], color: '9db7b1', deg: 0 },
    { t: 'box', at: [7.1,1.15,20.03], size: [2.5,3.25,0.1], color: '3a3568', deg: 0 },
    { t: 'box', at: [7.1,1.15,20.1], size: [2.3,0.5,0.05], color: 'd9c98e', deg: 0, near: 1 },
    {
      t: 'sheet',
      color: 'dcd9e2',
      slot: 'trim',
      near: 1,
      faces: [
        [[6.15,2.15,20.12],[7.85,2.15,20.12],[8.1,2.55,20.12],[6,2.42,20.12]],
        [[6.4,2.5,20.12],[7.7,2.5,20.12],[7.5,2.95,20.12],[6.55,2.95,20.12]]
      ]
    },
    {
      t: 'sign',
      at: [7.1,20.1],
      deg: 0,
      y: 3.55,
      h: 0.24,
      w: 2.1,
      text: 'LOS ANGELES\nMARITIME MUSEUM',
      color: 'e4dff0',
      near: 2
    },
    { t: 'steps', mass: 2, edge: 1, w: 5.6, n: 3, h: 0.5, out: 0.5, near: 1 },
    { t: 'box', at: [21.9,3.95,19.35], size: [18.6,0.3,1.6], color: 'b3bbb2', deg: 0 },
    { t: 'box', at: [31.2,0,18.8], size: [0.7,7.2,0.5], color: 'd5d8d0', deg: 0 },
    { t: 'box', at: [30.96666666666667,0,19.1], size: [0.12833333333333322,7.1,0.24], color: 'b3bbb2', deg: 0, near: 1 },
    { t: 'box', at: [31.200000000000003,0,19.1], size: [0.12833333333333322,7.1,0.24], color: 'b3bbb2', deg: 0, near: 1 },
    { t: 'box', at: [31.433333333333334,0,19.1], size: [0.12833333333333322,7.1,0.24], color: 'b3bbb2', deg: 0, near: 1 },
    { t: 'box', at: [13.9,0.1,18.74], size: [1.05,2.55,0.1], color: '2f3b44', deg: 0, slot: 'glass' },
    { t: 'box', at: [15.05,0.1,18.74], size: [1.05,2.55,0.1], color: '2f3b44', deg: 0, slot: 'glass' },
    { t: 'box', at: [16.2,0.1,18.74], size: [1.05,2.55,0.1], color: '2f3b44', deg: 0, slot: 'glass' },
    { t: 'box', at: [13.9,2.75,18.74], size: [1.05,0.95,0.1], color: '2f3b44', deg: 0, slot: 'glass' },
    { t: 'box', at: [15.05,2.75,18.74], size: [1.05,0.95,0.1], color: '2f3b44', deg: 0, slot: 'glass' },
    { t: 'box', at: [16.2,2.75,18.74], size: [1.05,0.95,0.1], color: '2f3b44', deg: 0, slot: 'glass' },
    { t: 'box', at: [17.3,0,18.76], size: [0.3,3.9,0.16], color: 'b3bbb2', deg: 0 },
    { t: 'box', at: [13.15,0,18.76], size: [0.2,3.9,0.16], color: 'b3bbb2', deg: 0 },
    { t: 'box', at: [27.4,2.6,18.78], size: [1.2,0.8,0.1], color: '2f3b44', deg: 0, slot: 'glass' },
    { t: 'box', at: [28.75,2.6,18.78], size: [1.2,0.8,0.1], color: '2f3b44', deg: 0, slot: 'glass' },
    { t: 'box', at: [30.099999999999998,2.6,18.78], size: [1.2,0.8,0.1], color: '2f3b44', deg: 0, slot: 'glass' },
    { t: 'box', at: [21.9,0,18.75], size: [2.6,3.3,0.12], color: '9aa39c', deg: 0, slot: 'door' },
    { t: 'box', at: [24.2,0.9,18.79], size: [1,1.9,0.1], color: 'e7e4da', deg: 0, near: 1 },
    { t: 'sign', at: [16.2,18.86], deg: 0, y: 4.75, h: 0.42, w: 2.5, board: '23262a', text: 'ENTRANCE', color: 'eceae2' },
    { t: 'window', mass: 4, edge: 0, x: 1.4, y: 4.9, w: 1, h: 2, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 0, x: 2.7, y: 4.9, w: 1, h: 2, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 0, x: 5.6, y: 4.9, w: 1, h: 2, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 0, x: 6.9, y: 4.9, w: 1, h: 2, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 0, x: 1.4, y: 1, w: 1, h: 1.9, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 0, x: 2.7, y: 1, w: 1, h: 1.9, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 0, x: 5.6, y: 1, w: 1, h: 1.9, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 0, x: 6.9, y: 1, w: 1, h: 1.9, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 4, x: 1.4, y: 4.9, w: 1, h: 2, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 4, x: 2.8, y: 4.9, w: 1, h: 2, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 4, x: 1.4, y: 1, w: 1, h: 1.9, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 4, x: 2.8, y: 1, w: 1, h: 1.9, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 8, x: 1.6, y: 4.9, w: 1, h: 2, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 8, x: 2.9, y: 4.9, w: 1, h: 2, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 8, x: 5.2, y: 4.9, w: 1, h: 2, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 8, x: 1.6, y: 1, w: 1, h: 1.9, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 8, x: 2.9, y: 1, w: 1, h: 1.9, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 8, x: 5.2, y: 1, w: 1, h: 1.9, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'door', mass: 4, edge: 6, w: 1.5, h: 2.4, color: '3a4248' },
    { t: 'window', mass: 4, edge: 11, x: 2.6, y: 4.9, w: 1.1, h: 2, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 11, x: 5.4, y: 4.9, w: 1.1, h: 2, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 11, x: 7.6, y: 4.9, w: 1.1, h: 2, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 10, x: 11.5, y: 4.9, w: 1.2, h: 2, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 10, x: 13.5, y: 4.9, w: 1.2, h: 2, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 10, x: 15.5, y: 4.9, w: 1.2, h: 2, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 10, x: 17.5, y: 4.9, w: 1.2, h: 2, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 10, x: 20, y: 4.9, w: 1.2, h: 2, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 10, x: 22.5, y: 4.9, w: 1.2, h: 2, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 10, x: 24.5, y: 4.9, w: 1.2, h: 2, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 10, x: 11.5, y: 1, w: 1.2, h: 1.9, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 10, x: 13.5, y: 1, w: 1.2, h: 1.9, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 10, x: 15.5, y: 1, w: 1.2, h: 1.9, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 10, x: 20, y: 1, w: 1.2, h: 1.9, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'window', mass: 4, edge: 10, x: 22.5, y: 1, w: 1.2, h: 1.9, head: 'flat', surround: 'flat', lights: [2,4] },
    { t: 'box', at: [-10.2,5.4,-20.5], size: [1.7,1.7,0.1], color: '2f3b44', deg: 0, slot: 'glass' },
    { t: 'box', at: [-8.35,5.4,-20.5], size: [1.7,1.7,0.1], color: '2f3b44', deg: 0, slot: 'glass' },
    { t: 'box', at: [-10.2,1.6,-20.5], size: [1.7,1.7,0.1], color: '2f3b44', deg: 0, slot: 'glass' },
    { t: 'box', at: [-8.35,1.6,-20.5], size: [1.7,1.7,0.1], color: '2f3b44', deg: 0, slot: 'glass' },
    { t: 'box', at: [21,5.4,-20.5], size: [1.7,1.7,0.1], color: '2f3b44', deg: 0, slot: 'glass' },
    { t: 'box', at: [22.85,5.4,-20.5], size: [1.7,1.7,0.1], color: '2f3b44', deg: 0, slot: 'glass' },
    { t: 'window', mass: 6, edge: 2, x: 3, y: 5.3, w: 1, h: 1.9, head: 'flat', surround: 'flat', lights: [2,3] },
    { t: 'window', mass: 6, edge: 2, x: 5.2, y: 5.3, w: 1, h: 1.9, head: 'flat', surround: 'flat', lights: [2,3] },
    { t: 'window', mass: 6, edge: 2, x: 7.4, y: 5.3, w: 1, h: 1.9, head: 'flat', surround: 'flat', lights: [2,3] },
    { t: 'window', mass: 6, edge: 2, x: 3, y: 1.3, w: 1, h: 1.9, head: 'flat', surround: 'flat', lights: [2,3] },
    { t: 'window', mass: 6, edge: 2, x: 5.2, y: 1.3, w: 1, h: 1.9, head: 'flat', surround: 'flat', lights: [2,3] },
    { t: 'window', mass: 6, edge: 2, x: 7.4, y: 1.3, w: 1, h: 1.9, head: 'flat', surround: 'flat', lights: [2,3] },
    { t: 'window', mass: 7, edge: 7, x: 4, y: 5.3, w: 1, h: 1.9, head: 'flat', surround: 'flat', lights: [2,3] },
    { t: 'window', mass: 7, edge: 7, x: 6.4, y: 5.3, w: 1, h: 1.9, head: 'flat', surround: 'flat', lights: [2,3] },
    { t: 'door', mass: 7, edge: 6, x: 4.6, w: 1.6, h: 2.5, color: '4a5358' },
    { t: 'window', mass: 7, edge: 1, x: 4, y: 5.3, w: 1.6, h: 1.7, head: 'flat', surround: 'flat', lights: [2,3] },
    { t: 'window', mass: 7, edge: 1, x: 7, y: 5.3, w: 1.6, h: 1.7, head: 'flat', surround: 'flat', lights: [2,3] },
    { t: 'window', mass: 7, edge: 1, x: 10, y: 5.3, w: 1.6, h: 1.7, head: 'flat', surround: 'flat', lights: [2,3] },
    { t: 'window', mass: 7, edge: 1, x: 13, y: 5.3, w: 1.6, h: 1.7, head: 'flat', surround: 'flat', lights: [2,3] },
    { t: 'window', mass: 3, edge: 2, x: 3, y: 3, w: 1.6, h: 1.4, head: 'flat', surround: 'flat', lights: [2,3] },
    { t: 'window', mass: 3, edge: 2, x: 6, y: 3, w: 1.6, h: 1.4, head: 'flat', surround: 'flat', lights: [2,3] },
    { t: 'window', mass: 3, edge: 2, x: 9, y: 3, w: 1.6, h: 1.4, head: 'flat', surround: 'flat', lights: [2,3] },
    { t: 'bands', mass: 2, ys: [7.55], h: 0.34, out: 0.07, color: 'b3bbb2' },
    { t: 'bands', mass: 3, ys: [6.35], h: 0.34, out: 0.07, color: 'b3bbb2' },
    { t: 'bands', mass: 4, ys: [8.65], h: 0.34, out: 0.07, color: 'b3bbb2', near: 1 },
    { t: 'bands', mass: 5, ys: [10.25], h: 0.34, out: 0.07, color: 'b3bbb2', near: 1 },
    { t: 'bands', mass: 6, ys: [9.65], h: 0.34, out: 0.07, color: 'b3bbb2', near: 1 },
    { t: 'bands', mass: 7, ys: [9.65], h: 0.34, out: 0.07, color: 'b3bbb2', near: 1 },
    { t: 'bands', mass: 8, ys: [10.15], h: 0.34, out: 0.07, color: 'b3bbb2' },
    { t: 'rods', color: '5a5c5c', lines: [[[7.1,18.4,-1],[7.1,20.6,-1],0.05]], near: 1 },
    {
      t: 'boxes',
      color: 'a7a8a2',
      near: 1,
      at: [[-24,8.6,-1,1.6,1.1,1.2,0],[-18.5,8.6,0,1,1.4,1,0],[26,9.6,-8,2.4,1.3,1.8,0],[-9,9.6,-12,2.2,1.2,1.6,0]]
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
