// Sun Yat-sen Museum Penang: The Sun Yat-sen Museum at 120 Lebuh Armenian, George Town: a narrow two-storey Straits shophouse in a terrace, its upper floor closed by dark timber shutters under a painted tile frieze, a green-walled five-foot way below with black and gold name boards, white end piers and a clay tile roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sun_yat_sen_museum_penang',
  title: 'Sun Yat-sen Museum Penang',
  anchor: [100.3361325,5.4158492],
  heading: 0.588104,
  description: 'The Sun Yat-sen Museum at 120 Lebuh Armenian, George Town: a narrow two-storey Straits shophouse in a terrace, its upper floor closed by dark timber shutters under a painted tile frieze, a green-walled five-foot way below with black and gold name boards, white end piers and a clay tile roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'e8e4d8', trim: 'ece8de', roof: '9a5c44', base: '8d8a84', glass: '2c3438', door: '3a2a20' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [-1.4,5.2362400000000004,5.8,18.47248,4.1] },
      h: 3.7,
      floors: 1,
      face: 'blank',
      color: '9fb3a2',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-1.4,6.33624,5.8,20.67248,4.1] },
      y: 3.72,
      h: 3.7,
      floors: 1,
      face: 'blank',
      color: '6c7f86',
      base: false,
      cornice: 'band',
      roof: { type: 'gable', pitch: 24, dir: 4.1, over: 0.45, color: '9a5c44', gableColor: '6c7f86' }
    },
    {
      of: { rect: [-7.27,5.024039500000001,5.859999999999999,18.048079,4.1] },
      h: 3.7,
      floors: 1,
      face: 'blank',
      color: 'dedbd0',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-7.27,6.1240395,5.859999999999999,20.248079,4.1] },
      y: 3.72,
      h: 3.7,
      floors: 1,
      face: 'blank',
      color: 'e9e7df',
      base: false,
      cornice: 'band',
      roof: { type: 'gable', pitch: 24, dir: 4.1, over: 0.45, color: '94604c', gableColor: 'e9e7df' }
    },
    {
      of: { rect: [4.470000000000001,5.4484405,5.86,18.896881,4.1] },
      h: 3.7,
      floors: 1,
      face: 'blank',
      color: 'e6d49a',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [4.470000000000001,6.5484405,5.86,21.096881,4.1] },
      y: 3.72,
      h: 3.7,
      floors: 1,
      face: 'blank',
      color: 'ead9a0',
      base: false,
      cornice: 'band',
      roof: { type: 'gable', pitch: 24, dir: 4.1, over: 0.45, color: 'a4654a', gableColor: 'ead9a0' }
    },
    {
      of: { rect: [-14.620000000000001,4.758337000000001,8.76,17.516674000000002,4.1] },
      h: 3.7,
      floors: 1,
      face: 'blank',
      color: 'cfd3c8',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-14.620000000000001,5.858337000000001,8.76,19.716674,4.1] },
      y: 3.72,
      h: 3.7,
      floors: 1,
      face: 'blank',
      color: 'd5dcd6',
      base: false,
      cornice: 'band',
      roof: { type: 'gable', pitch: 24, dir: 4.1, over: 0.45, color: '8c5a48', gableColor: 'd5dcd6' }
    },
    {
      of: { rect: [10.370000000000001,5.661725500000001,5.86,19.323451000000002,4.1] },
      h: 3.7,
      floors: 1,
      face: 'blank',
      color: 'd4ab9a',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [10.370000000000001,6.761725500000001,5.86,21.523451,4.1] },
      y: 3.72,
      h: 3.7,
      floors: 1,
      face: 'blank',
      color: 'd9b3a2',
      base: false,
      cornice: 'band',
      roof: { type: 'gable', pitch: 24, dir: 4.1, over: 0.45, color: '9a5c44', gableColor: 'd9b3a2' }
    },
    {
      of: { rect: [16.27,5.8750105,5.859999999999999,19.750021,4.1] },
      h: 3.7,
      floors: 1,
      face: 'blank',
      color: 'bcc8cc',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [16.27,6.9750105,5.859999999999999,21.950021,4.1] },
      y: 3.72,
      h: 3.7,
      floors: 1,
      face: 'blank',
      color: 'c9d4da',
      base: false,
      cornice: 'band',
      roof: { type: 'gable', pitch: 24, dir: 4.1, over: 0.45, color: '8c5a48', gableColor: 'c9d4da' }
    },
    {
      of: { rect: [20.92,6.043108,3.360000000000003,20.086216,4.1] },
      h: 3.7,
      floors: 1,
      face: 'blank',
      color: 'ddd6c2',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [20.92,7.143108,3.360000000000003,22.286216,4.1] },
      y: 3.72,
      h: 3.7,
      floors: 1,
      face: 'blank',
      color: 'ece6d4',
      base: false,
      cornice: 'band',
      roof: { type: 'gable', pitch: 24, dir: 4.1, over: 0.45, color: '9a5c44', gableColor: 'ece6d4' }
    },
    {
      of: {
        ring: [[-19,-4],[-18.8,-24.5],[-12.6,-26.4],[-2.4,-26.1],[1.2,-25.1],[14.6,-18.3],[15.7,-11.5],[20.4,-10.5],[20.6,-4]]
      },
      y: 0.02,
      h: 6.2,
      floors: 2,
      face: { style: 'cottage', bay: 3.6 },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.3 }
    },
    {
      of: { rect: [23.6,4.4,6.4,15,0] },
      y: 0.02,
      h: 6.4,
      floors: 2,
      face: { style: 'cottage', bay: 3 },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.3 }
    }
  ],
  parts: [
    { t: 'box', at: [-4.3,0,16.21281], size: [0.5,7.3,0.5], color: 'eeebe2', near: 1 },
    { t: 'box', at: [-4.3,0,16.21281], size: [0.62,0.5,0.62], color: '8d8a84', near: 2 },
    { t: 'box', at: [1.5,0,16.63215], size: [0.5,7.3,0.5], color: 'eeebe2', near: 1 },
    { t: 'box', at: [1.5,0,16.63215], size: [0.62,0.5,0.62], color: '8d8a84', near: 2 },
    { t: 'box', at: [-10.2,0,15.78624], size: [0.5,7.3,0.5], color: 'eeebe2', near: 1 },
    { t: 'box', at: [-10.2,0,15.78624], size: [0.62,0.5,0.62], color: '8d8a84', near: 2 },
    { t: 'box', at: [7.4,0,17.05872], size: [0.5,7.3,0.5], color: 'e9d8a0', near: 1 },
    { t: 'box', at: [7.4,0,17.05872], size: [0.62,0.5,0.62], color: '8d8a84', near: 2 },
    { t: 'box', at: [13.3,0,17.48529], size: [0.5,7.3,0.5], color: 'e4d2c6', near: 1 },
    { t: 'box', at: [13.3,0,17.48529], size: [0.62,0.5,0.62], color: '8d8a84', near: 2 },
    { t: 'box', at: [19.2,0,17.91186], size: [0.5,7.3,0.5], color: 'dfe4e6', near: 1 },
    { t: 'box', at: [19.2,0,17.91186], size: [0.62,0.5,0.62], color: '8d8a84', near: 2 },
    { t: 'box', at: [-18.8,0,15.16446], size: [0.5,7.3,0.5], color: 'd5dcd6', near: 1 },
    { t: 'box', at: [-18.8,0,15.16446], size: [0.62,0.5,0.62], color: '8d8a84', near: 2 },
    { t: 'box', at: [-1.4,4.72,16.75248], size: [5.1,1.7,0.1], color: '4d3c33', deg: 4.1, near: 1 },
    { t: 'box', at: [-3.8,4.8,16.65896], size: [0.07,1.55,0.06], color: '2e241f', deg: 4.1, near: 1 },
    { t: 'box', at: [-3.4,4.8,16.68788], size: [0.07,1.55,0.06], color: '6a564a', deg: 4.1, near: 1 },
    { t: 'box', at: [-3,4.8,16.7168], size: [0.07,1.55,0.06], color: '6a564a', deg: 4.1, near: 1 },
    {
      t: 'box',
      at: [-2.5999999999999996,4.8,16.745720000000002],
      size: [0.07,1.55,0.06],
      color: '2e241f',
      deg: 4.1,
      near: 1
    },
    { t: 'box', at: [-2.1999999999999997,4.8,16.77464], size: [0.07,1.55,0.06], color: '6a564a', deg: 4.1, near: 1 },
    { t: 'box', at: [-1.7999999999999998,4.8,16.80356], size: [0.07,1.55,0.06], color: '6a564a', deg: 4.1, near: 1 },
    { t: 'box', at: [-1.3999999999999995,4.8,16.83248], size: [0.07,1.55,0.06], color: '2e241f', deg: 4.1, near: 1 },
    { t: 'box', at: [-0.9999999999999996,4.8,16.8614], size: [0.07,1.55,0.06], color: '6a564a', deg: 4.1, near: 1 },
    { t: 'box', at: [-0.5999999999999996,4.8,16.89032], size: [0.07,1.55,0.06], color: '6a564a', deg: 4.1, near: 1 },
    {
      t: 'box',
      at: [-0.19999999999999973,4.8,16.919240000000002],
      size: [0.07,1.55,0.06],
      color: '2e241f',
      deg: 4.1,
      near: 1
    },
    { t: 'box', at: [0.20000000000000018,4.8,16.94816], size: [0.07,1.55,0.06], color: '6a564a', deg: 4.1, near: 1 },
    { t: 'box', at: [0.6000000000000005,4.8,16.97708], size: [0.07,1.55,0.06], color: '6a564a', deg: 4.1, near: 1 },
    { t: 'box', at: [1.0000000000000009,4.8,17.006], size: [0.07,1.55,0.06], color: '2e241f', deg: 4.1, near: 1 },
    { t: 'box', at: [-1.4,5.7,16.87248], size: [5.1,0.09,0.06], color: '2e241f', deg: 4.1, near: 1 },
    { t: 'box', at: [-1.4,6.5,16.77248], size: [5.4,0.46,0.12], color: '3f6f8e', deg: 4.1, near: 1 },
    { t: 'box', at: [-3.6,6.6,16.70342], size: [0.3,0.26,0.04], color: 'b0563c', deg: 4.1, near: 2 },
    { t: 'box', at: [-3.05,6.6,16.743185], size: [0.3,0.26,0.04], color: 'e4dcc4', deg: 4.1, near: 2 },
    { t: 'box', at: [-2.5,6.6,16.782950000000003], size: [0.3,0.26,0.04], color: 'b0563c', deg: 4.1, near: 2 },
    { t: 'box', at: [-1.95,6.6,16.822715000000002], size: [0.3,0.26,0.04], color: 'e4dcc4', deg: 4.1, near: 2 },
    { t: 'box', at: [-1.4,6.6,16.86248], size: [0.3,0.26,0.04], color: 'b0563c', deg: 4.1, near: 2 },
    { t: 'box', at: [-0.8500000000000001,6.6,16.902245], size: [0.3,0.26,0.04], color: 'e4dcc4', deg: 4.1, near: 2 },
    { t: 'box', at: [-0.2999999999999998,6.6,16.94201], size: [0.3,0.26,0.04], color: 'b0563c', deg: 4.1, near: 2 },
    {
      t: 'box',
      at: [0.25000000000000044,6.6,16.981775000000003],
      size: [0.3,0.26,0.04],
      color: 'e4dcc4',
      deg: 4.1,
      near: 2
    },
    { t: 'box', at: [0.8000000000000003,6.6,17.02154], size: [0.3,0.26,0.04], color: 'b0563c', deg: 4.1, near: 2 },
    { t: 'box', at: [-1.4,3.85,16.79248], size: [5.4,0.1,0.2], color: 'e4ded0', deg: 4.1, near: 1 },
    { t: 'box', at: [-1.4,4.62,16.79248], size: [5.4,0.1,0.2], color: 'e4ded0', deg: 4.1, near: 1 },
    { t: 'box', at: [-3.5,3.98,16.62065], size: [0.8,0.6,0.08], color: '4e8a70', deg: 4.1, near: 2 },
    { t: 'box', at: [-2.45,3.98,16.696565000000003], size: [0.8,0.6,0.08], color: '4e8a70', deg: 4.1, near: 2 },
    { t: 'box', at: [-1.4,3.98,16.77248], size: [0.8,0.6,0.08], color: '4e8a70', deg: 4.1, near: 2 },
    { t: 'box', at: [-0.35,3.98,16.848395000000004], size: [0.8,0.6,0.08], color: '4e8a70', deg: 4.1, near: 2 },
    { t: 'box', at: [0.7,3.98,16.924310000000002], size: [0.8,0.6,0.08], color: '4e8a70', deg: 4.1, near: 2 },
    { t: 'box', at: [-1.4,3.42,14.62248], size: [5.2,0.28,0.1], color: '3a6e8c', deg: 4.1, near: 1 },
    { t: 'box', at: [-1.4,2.75,14.59248], size: [1.5,0.5,0.08], color: '1c1a18', deg: 4.1, near: 2 },
    { t: 'box', at: [-1.4,2.88,14.65248], size: [1.1,0.22,0.04], color: 'c9a44a', deg: 4.1, near: 2 },
    { t: 'box', at: [-3.3,2.55,14.45511], size: [0.9,0.55,0.08], color: '1c1a18', deg: 4.1, near: 2 },
    { t: 'box', at: [-3.3,2.72,14.51511], size: [0.55,0.2,0.04], color: 'b9963f', deg: 4.1, near: 2 },
    { t: 'box', at: [0.5,2.55,14.72985], size: [0.9,0.55,0.08], color: '1c1a18', deg: 4.1, near: 2 },
    { t: 'box', at: [0.5,2.72,14.789850000000001], size: [0.55,0.2,0.04], color: 'b9963f', deg: 4.1, near: 2 },
    { t: 'box', at: [-1.4,0,14.59248], size: [1.3,2.6,0.1], color: '2a1e18', deg: 4.1, near: 1 },
    { t: 'box', at: [-2.35,0,14.543795000000001], size: [0.36,2.5,0.1], color: '9a7636', deg: 4.1, near: 1 },
    { t: 'box', at: [-0.45,0,14.681165000000002], size: [0.36,2.5,0.1], color: '9a7636', deg: 4.1, near: 1 },
    { t: 'box', at: [-3.4,0.8,14.46788], size: [0.9,1.5,0.1], color: '2c2a26', deg: 4.1, near: 2 },
    { t: 'box', at: [0.6,0.8,14.75708], size: [0.9,1.5,0.1], color: '2c2a26', deg: 4.1, near: 2 },
    { t: 'turned', at: [-3.75,15.802575000000001], layers: [[0,0.18],[0.4,0.28],[0.45,0.12]], color: '9a5a40' },
    {
      t: 'sculpt',
      at: [-3.75,15.802575000000001],
      y: 0.4,
      h: 0.9,
      color: '4f7a3c',
      near: 2,
      shapes: [{"ball":[0,0.4,0],"r":[0.38,0.45,0.32]}]
    },
    { t: 'turned', at: [0.9,16.13877], layers: [[0,0.18],[0.4,0.28],[0.45,0.12]], color: '9a5a40' },
    {
      t: 'sculpt',
      at: [0.9,16.13877],
      y: 0.4,
      h: 0.9,
      color: '4f7a3c',
      near: 2,
      shapes: [{"ball":[0,0.4,0],"r":[0.38,0.45,0.32]}]
    },
    {
      t: 'window',
      mass: 4,
      edge: 0,
      x: 1.3599999999999999,
      y: 0.9,
      w: 1.3,
      h: 1.9,
      head: 'round',
      lights: [2,3],
      color: 'b8604a'
    },
    { t: 'window', mass: 4, edge: 0, x: 4.56, y: 0.9, w: 1.3, h: 1.9, head: 'round', lights: [2,3], color: 'b8604a' },
    { t: 'box', at: [-7.27,4.7,16.328079], size: [4.9,2.2,0.1], color: '3c3a3a', deg: 4.1, near: 1 },
    { t: 'box', at: [-9.3,4.8,16.26131], size: [0.08,2,0.05], color: '5c5a58', deg: 4.1, near: 1 },
    { t: 'box', at: [-8.8,4.8,16.29746], size: [0.08,2,0.05], color: '5c5a58', deg: 4.1, near: 1 },
    { t: 'box', at: [-8.3,4.8,16.33361], size: [0.08,2,0.05], color: '5c5a58', deg: 4.1, near: 1 },
    { t: 'box', at: [-7.800000000000001,4.8,16.36976], size: [0.08,2,0.05], color: '5c5a58', deg: 4.1, near: 1 },
    {
      t: 'box',
      at: [-7.300000000000001,4.8,16.405910000000002],
      size: [0.08,2,0.05],
      color: '5c5a58',
      deg: 4.1,
      near: 1
    },
    { t: 'box', at: [-6.800000000000001,4.8,16.44206], size: [0.08,2,0.05], color: '5c5a58', deg: 4.1, near: 1 },
    { t: 'box', at: [-6.300000000000001,4.8,16.47821], size: [0.08,2,0.05], color: '5c5a58', deg: 4.1, near: 1 },
    { t: 'box', at: [-5.800000000000001,4.8,16.51436], size: [0.08,2,0.05], color: '5c5a58', deg: 4.1, near: 1 },
    { t: 'box', at: [-5.300000000000001,4.8,16.55051], size: [0.08,2,0.05], color: '5c5a58', deg: 4.1, near: 1 },
    { t: 'window', mass: 5, edge: 0, x: 1.46, y: 0.6, w: 1, h: 2.3, head: 'round', lights: [2,3], color: 'b8604a' },
    { t: 'window', mass: 5, edge: 0, x: 2.96, y: 0.6, w: 1, h: 2.3, head: 'round', lights: [2,3], color: 'b8604a' },
    { t: 'window', mass: 5, edge: 0, x: 4.46, y: 0.6, w: 1, h: 2.3, head: 'round', lights: [2,3], color: 'b8604a' },
    {
      t: 'sculpt',
      at: [2.4,17.44722],
      y: 3.1,
      h: 0.58,
      color: 'c0302a',
      near: 1,
      shapes: [{"ball":[0,0.3,0],"r":[0.34,0.28,0.34]}]
    },
    {
      t: 'sculpt',
      at: [4.5,17.599050000000002],
      y: 3.1,
      h: 0.58,
      color: 'c0302a',
      near: 1,
      shapes: [{"ball":[0,0.3,0],"r":[0.34,0.28,0.34]}]
    },
    {
      t: 'sculpt',
      at: [6.6,17.750880000000002],
      y: 3.1,
      h: 0.58,
      color: 'c0302a',
      near: 1,
      shapes: [{"ball":[0,0.3,0],"r":[0.34,0.28,0.34]}]
    },
    { t: 'box', at: [-16.7,4.45,15.64629], size: [1.3,2.2,0.1], color: '6a8272', deg: 4.1, near: 1 },
    { t: 'box', at: [-16.7,6.65,15.66629], size: [1.6,0.18,0.18], color: 'ece8de', deg: 4.1, near: 1 },
    { t: 'box', at: [-12.8,4.45,15.92826], size: [1.3,2.2,0.1], color: '6a8272', deg: 4.1, near: 1 },
    { t: 'box', at: [-12.8,6.65,15.94826], size: [1.6,0.18,0.18], color: 'ece8de', deg: 4.1, near: 1 },
    { t: 'box', at: [9,4.45,17.504399999999997], size: [1.3,2.2,0.1], color: '7a5040', deg: 4.1, near: 1 },
    { t: 'box', at: [9,6.65,17.5244], size: [1.6,0.18,0.18], color: 'ece8de', deg: 4.1, near: 1 },
    { t: 'box', at: [11.7,4.45,17.69961], size: [1.3,2.2,0.1], color: '7a5040', deg: 4.1, near: 1 },
    { t: 'box', at: [11.7,6.65,17.719610000000003], size: [1.6,0.18,0.18], color: 'ece8de', deg: 4.1, near: 1 },
    { t: 'box', at: [14.9,4.45,17.93097], size: [1.3,2.2,0.1], color: '7a5040', deg: 4.1, near: 1 },
    { t: 'box', at: [14.9,6.65,17.95097], size: [1.6,0.18,0.18], color: 'ece8de', deg: 4.1, near: 1 },
    { t: 'box', at: [17.6,4.45,18.126179999999998], size: [1.3,2.2,0.1], color: '7a5040', deg: 4.1, near: 1 },
    { t: 'box', at: [17.6,6.65,18.14618], size: [1.6,0.18,0.18], color: 'ece8de', deg: 4.1, near: 1 },
    { t: 'box', at: [20.9,4.45,18.36477], size: [1.3,2.2,0.1], color: '7a5040', deg: 4.1, near: 1 },
    { t: 'box', at: [20.9,6.65,18.384770000000003], size: [1.6,0.18,0.18], color: 'ece8de', deg: 4.1, near: 1 },
    { t: 'box', at: [-14.6,0,13.63812], size: [1.4,2.6,0.1], color: '5a3e2c', deg: 4.1, near: 1 },
    { t: 'box', at: [-7.3,0,14.165910000000002], size: [1.4,2.6,0.1], color: '5a3e2c', deg: 4.1, near: 1 },
    { t: 'box', at: [4.5,0,15.019050000000002], size: [1.4,2.6,0.1], color: '5a3e2c', deg: 4.1, near: 1 },
    { t: 'box', at: [10.4,0,15.44562], size: [1.4,2.6,0.1], color: '5a3e2c', deg: 4.1, near: 1 },
    { t: 'box', at: [16.3,0,15.872190000000002], size: [1.4,2.6,0.1], color: '5a3e2c', deg: 4.1, near: 1 }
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
