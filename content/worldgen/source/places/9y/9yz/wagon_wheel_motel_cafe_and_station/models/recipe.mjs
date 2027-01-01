// Wagon Wheel Motel, Café and Station: The Route 66 station and cafe of the Wagon Wheel Motel: a low cottage of mottled brown Ozark sandstone with steep grey gables and white trim, red pumps and the tall neon sign hung with a wagon wheel.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wagon_wheel_motel_cafe_and_station',
  title: 'Wagon Wheel Motel, Café and Station',
  anchor: [-91.39615502,38.06469881],
  heading: 0,
  description: 'The Route 66 station and cafe of the Wagon Wheel Motel: a low cottage of mottled brown Ozark sandstone with steep grey gables and white trim, red pumps and the tall neon sign hung with a wagon wheel.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 7,
  ground: false,
  tone: { wall: 'a07c5c', wall2: 'a8845f', trim: 'ece8de', roof: '55565a', base: '8a6e56', glass: '30363c', door: 'ece8de' },
  mat: { wall: 'stone_drywall', roof: 'shingle_asphalt', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [0.2,0,14.4,6.2,0] },
      h: 3.2,
      floors: 1,
      face: { style: 'cottage', bay: 2.9, w: 1.5, h: 0.6, trim: 'ecebe4', frame: 'ecebe4', surround: 'flat' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.3 },
      gableColor: 'a07c5c'
    },
    {
      of: { rect: [7.4,1.2,6.4,9,0] },
      h: 3.25,
      floors: 1,
      face: { style: 'cottage', bay: 2.9, w: 1.5, h: 0.6, trim: 'ecebe4', frame: 'ecebe4', surround: 'flat' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 44, dir: 90, over: 0.3 },
      gableColor: 'a07c5c',
      y: 0.02
    },
    {
      of: { rect: [-7.6,0,6.2,5.6,0] },
      h: 2.9,
      floors: 1,
      face: { style: 'cottage', bay: 2.9, w: 1.5, h: 0.6, trim: 'ecebe4', frame: 'ecebe4', surround: 'flat' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.3 },
      gableColor: 'a07c5c',
      y: 0.03
    },
    {
      of: { rect: [0.6,3.4,4.6,4.2,0] },
      h: 3.3,
      floors: 1,
      face: { style: 'cottage', bay: 2.9, w: 1.5, h: 0.6, trim: 'ecebe4', frame: 'ecebe4', surround: 'flat' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 48, dir: 90, over: 0.3 },
      gableColor: 'a07c5c',
      y: 0.04
    },
    {
      of: { rect: [-1,-4,5.9,4.6,0] },
      h: 3,
      floors: 1,
      face: { style: 'cottage', bay: 2.9, w: 1.5, h: 0.6, trim: 'ecebe4', frame: 'ecebe4', surround: 'flat' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.3 },
      gableColor: 'a07c5c',
      y: 0.05
    }
  ],
  parts: [
    { t: 'door', mass: 3, edge: 2, u: 0.3, w: 1, h: 2.3, steps: 0, color: 'ecebe4' },
    { t: 'bay', mass: 1, edge: 2, w: 2.6, depth: 0.9, h: 2.5, y: 0.2, shape: 'cant' },
    { t: 'boxes', slot: 'trim', color: '26221f', at: [[-8.85,2.75,2.92,3.15,0.55,0.12]] },
    { t: 'chimneys', at: [[-3.6,-0.3,6.6,0.9,0.7],[3.6,-0.3,6.8,0.9,0.7]] },
    { t: 'boxes', slot: 'trim', color: 'b4322a', at: [[-9.6,0,7.4,0.6,1.8,0.45],[-7.2,0,7.4,0.6,1.8,0.45]] },
    { t: 'boxes', slot: 'trim', color: 'ece8de', at: [[-9.6,1.8,7.4,0.5,0.45,0.4],[-7.2,1.8,7.4,0.5,0.45,0.4]] },
    { t: 'boxes', slot: 'base', at: [[-15.5,0,6.5,2.6,0.8,1.4]] },
    {
      t: 'rods',
      color: '4a4a48',
      lines: [
        [[-14.4,0.8,6.5],[-14.4,8.4,6.5],0.14],
        [[-17.6,7.1,6.5],[-12.6,7.1,6.5],0.07],
        [[-17.6,7.1,6.5],[-15.8,3.6,6.5],0.07],
        [[-15.8,3.6,6.5],[-12.6,3.6,6.5],0.07],
        [[-12.6,3.6,6.5],[-12.6,7.1,6.5],0.07],
        [[-16.2,0.8,6.5],[-15.8,3.6,6.5],0.08],
        [[-14.4,8.2,6.5],[-10.9,8.2,6.5],0.07],
        [[-11.4,8.2,6.5],[-11.4,7.4,6.5],0.04]
      ]
    },
    {
      t: 'rods',
      color: '2e2c2a',
      lines: [
        [[-10.200000000000001,6.2,6.5],[-10.291344560986456,6.659220118838108,6.5],0.07],
        [[-10.291344560986456,6.659220118838108,6.5],[-10.551471862576143,7.048528137423857,6.5],0.07],
        [[-10.551471862576143,7.048528137423857,6.5],[-10.940779881161893,7.3086554390135445,6.5],0.07],
        [[-10.940779881161893,7.3086554390135445,6.5],[-11.4,7.4,6.5],0.07],
        [[-11.4,7.4,6.5],[-11.859220118838108,7.3086554390135445,6.5],0.07],
        [[-11.859220118838108,7.3086554390135445,6.5],[-12.248528137423857,7.048528137423857,6.5],0.07],
        [[-12.248528137423857,7.048528137423857,6.5],[-12.508655439013545,6.659220118838108,6.5],0.07],
        [[-12.508655439013545,6.659220118838108,6.5],[-12.6,6.2,6.5],0.07],
        [[-12.6,6.2,6.5],[-12.508655439013545,5.740779881161893,6.5],0.07],
        [[-12.508655439013545,5.740779881161893,6.5],[-12.248528137423857,5.351471862576143,6.5],0.07],
        [[-12.248528137423857,5.351471862576143,6.5],[-11.859220118838108,5.091344560986456,6.5],0.07],
        [[-11.859220118838108,5.091344560986456,6.5],[-11.4,5,6.5],0.07],
        [[-11.4,5,6.5],[-10.940779881161893,5.091344560986457,6.5],0.07],
        [[-10.940779881161893,5.091344560986457,6.5],[-10.551471862576143,5.351471862576143,6.5],0.07],
        [[-10.551471862576143,5.351471862576143,6.5],[-10.291344560986456,5.740779881161893,6.5],0.07],
        [[-10.291344560986456,5.740779881161893,6.5],[-10.200000000000001,6.2,6.5],0.07],
        [[-11.4,6.2,6.5],[-10.200000000000001,6.2,6.5],0.045],
        [[-11.4,6.2,6.5],[-10.551471862576143,7.048528137423857,6.5],0.045],
        [[-11.4,6.2,6.5],[-11.4,7.4,6.5],0.045],
        [[-11.4,6.2,6.5],[-12.248528137423857,7.048528137423857,6.5],0.045],
        [[-11.4,6.2,6.5],[-12.6,6.2,6.5],0.045],
        [[-11.4,6.2,6.5],[-12.248528137423857,5.351471862576143,6.5],0.045],
        [[-11.4,6.2,6.5],[-11.4,5,6.5],0.045],
        [[-11.4,6.2,6.5],[-10.551471862576143,5.351471862576143,6.5],0.045]
      ]
    },
    { t: 'sign', at: [-8.85,3.03], deg: 0, y: 2.89, h: 0.28, text: 'STANDARD OIL PRODUCTS', color: 'f0ede4', w: 2.95 },
    { t: 'sign', at: [-14.9,6.72], deg: 0, y: 6, h: 0.72, text: 'WAGON', color: '2b343c', w: 3.3, weight: 0.18 },
    { t: 'sign', at: [-14.9,6.72], deg: 0, y: 4.95, h: 0.72, text: 'WHEEL', color: '2b343c', w: 3.3, weight: 0.18 },
    { t: 'sign', at: [-14.9,6.72], deg: 0, y: 3.9, h: 0.72, text: 'MOTEL', color: '2b343c', w: 3.1, weight: 0.18 }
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
