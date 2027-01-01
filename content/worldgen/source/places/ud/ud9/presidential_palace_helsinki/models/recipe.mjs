// Presidential Palace, Helsinki: Neoclassical town palace facing the market square of Helsinki: three storeys of pale yellow plaster round a courtyard, a portico of six columns with a pediment over the ground floor, and two low wings that enclose the forecourt behind an iron fence.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'presidential_palace_helsinki',
  title: 'Presidential Palace, Helsinki',
  anchor: [24.9563196,60.1684329],
  heading: 357,
  description: 'Neoclassical town palace facing the market square of Helsinki: three storeys of pale yellow plaster round a courtyard, a portico of six columns with a pediment over the ground floor, and two low wings that enclose the forecourt behind an iron fence.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 6,
  ground: false,
  tone: { wall: 'e3cb8c', roof: '565a5e', trim: 'f0ead9', base: 'b3a894', glass: '3a4148', door: '6b4a2e', metal: '2f3236' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam', trim: 'stucco', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-18.19,-8,10.78,32.5,0] },
      h: 20.4,
      floors: [6,4.8,5.2,4.4],
      face: {
        style: 'classical',
        bay: 3.55,
        w: 1.35,
        h: 0.6,
        surround: 'flat',
        lights: [2,3],
        rows: {
          "0": { none: true },
          "1": { style: 'arched', bay: 3.55, w: 1.3, h: 0.6, surround: 'flat', lights: [2,3] },
          "2": { style: 'classical', bay: 3.55, w: 1.35, h: 0.62, surround: 'pediment', lights: [2,3] }
        }
      },
      faces: { "1": { style: 'classical', bay: 3.6, w: 1.2, h: 0.56, surround: 'flat', rows: { "0": { none: true } } } },
      cornice: 'classical',
      roof: { rise: 2.6, over: 0.5, type: 'gable', dir: 90, maxGable: 40, verge: 'none' },
      courses: [2],
      y: -11.5,
      base: false
    },
    {
      of: { rect: [18.34,-8,12.88,32.5,0] },
      h: 20.4,
      floors: [6,4.8,5.2,4.4],
      face: {
        style: 'classical',
        bay: 3.55,
        w: 1.35,
        h: 0.6,
        surround: 'flat',
        lights: [2,3],
        rows: {
          "0": { none: true },
          "1": { style: 'arched', bay: 3.55, w: 1.3, h: 0.6, surround: 'flat', lights: [2,3] },
          "2": { style: 'classical', bay: 3.55, w: 1.35, h: 0.62, surround: 'pediment', lights: [2,3] }
        }
      },
      faces: { "3": { style: 'classical', bay: 3.6, w: 1.2, h: 0.56, surround: 'flat', rows: { "0": { none: true } } } },
      cornice: 'classical',
      roof: { rise: 2.6, over: 0.5, type: 'gable', dir: 90, maxGable: 40, verge: 'none' },
      courses: [2],
      y: -11.5,
      base: false
    },
    {
      of: { rect: [0.6,8.25,48.6,13.7,0] },
      h: 20.4,
      floors: [6,4.8,5.2,4.4],
      face: {
        style: 'classical',
        bay: 3.55,
        w: 1.35,
        h: 0.6,
        surround: 'flat',
        lights: [2,3],
        rows: {
          "0": { none: true },
          "1": { style: 'arched', bay: 3.55, w: 1.3, h: 0.6, surround: 'flat', lights: [2,3] },
          "2": { style: 'classical', bay: 3.55, w: 1.35, h: 0.62, surround: 'pediment', lights: [2,3] }
        }
      },
      faces: { "2": { style: 'classical', bay: 3.6, w: 1.2, h: 0.56, surround: 'flat', rows: { "0": { none: true } } } },
      cornice: 'classical',
      roof: { rise: 2.6, over: 0.5, type: 'hip', dir: 0 },
      courses: [2],
      y: -11.5,
      base: false
    },
    {
      of: { rect: [0.6,-24.25,48.6,20.3,0] },
      h: 20.4,
      floors: [6,4.8,5.2,4.4],
      face: {
        style: 'classical',
        bay: 3.55,
        w: 1.35,
        h: 0.6,
        surround: 'flat',
        lights: [2,3],
        rows: {
          "0": { none: true },
          "1": { style: 'arched', bay: 3.55, w: 1.3, h: 0.6, surround: 'flat', lights: [2,3] },
          "2": { style: 'classical', bay: 3.55, w: 1.35, h: 0.62, surround: 'pediment', lights: [2,3] }
        }
      },
      faces: { "0": { style: 'classical', bay: 3.6, w: 1.2, h: 0.56, surround: 'flat', rows: { "0": { none: true } } } },
      cornice: 'classical',
      roof: { rise: 2.6, over: 0.5, type: 'hip', dir: 0 },
      courses: [2],
      y: -11.5,
      base: false
    },
    {
      of: { rect: [0.5,14.2,15,4.4,0] },
      h: 20.4,
      floors: [6,4.8,5.2,4.4],
      face: {
        style: 'classical',
        bay: 2.7,
        w: 1.3,
        h: 0.6,
        surround: 'flat',
        lights: [2,3],
        rows: {
          "0": { none: true },
          "1": { style: 'arched', bay: 3.55, w: 1.3, h: 0.6, surround: 'flat', lights: [2,3] },
          "2": { style: 'classical', bay: 3.55, w: 1.35, h: 0.62, surround: 'pediment', lights: [2,3] }
        }
      },
      courses: [2],
      cornice: 'classical',
      roof: { type: 'gable', dir: 90, pitch: 17, over: 0.4, gables: [0] },
      y: -11.5,
      base: false
    },
    {
      of: { rect: [-19.7,25.8,8.1,21.4,0] },
      h: 11.8,
      floors: [6,5.8],
      face: { style: 'arched', bay: 4, w: 1.35, h: 0.52, surround: 'flat', lights: [2,3], rows: { "0": { none: true } } },
      cornice: 'classical',
      pilasters: { bay: 4, w: 0.55, d: 0.16 },
      roof: { type: 'flat', parapet: 0.2 },
      y: -13.6,
      base: false
    },
    {
      of: { rect: [20.7,25.8,8.1,21.4,0] },
      h: 11.8,
      floors: [6,5.8],
      face: { style: 'arched', bay: 4, w: 1.35, h: 0.52, surround: 'flat', lights: [2,3], rows: { "0": { none: true } } },
      cornice: 'classical',
      pilasters: { bay: 4, w: 0.55, d: 0.16 },
      roof: { type: 'flat', parapet: 0.2 },
      y: -13.6,
      base: false
    },
    {
      of: { rect: [0.5,17.7,16.8,3.5,0] },
      h: 10.98,
      floors: [6,4.98],
      face: { style: 'arched', n: 5, bay: 2.7, w: 1.4, h: 0.66, surround: 'flat', lights: [2,3], rows: { "0": { none: true } } },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'flat', parapet: 0 },
      y: -11.5,
      base: false
    },
    {
      of: { rect: [-24.9,-29.3,2.6,13,0] },
      h: 18,
      near: 1,
      floors: [6,4,4,4],
      face: {
        style: 'classical',
        bay: 3.55,
        w: 1.35,
        h: 0.6,
        surround: 'flat',
        lights: [2,3],
        rows: {
          "0": { none: true },
          "1": { style: 'arched', bay: 3.55, w: 1.3, h: 0.6, surround: 'flat', lights: [2,3] },
          "2": { style: 'classical', bay: 3.55, w: 1.35, h: 0.62, surround: 'pediment', lights: [2,3] }
        }
      },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.3 },
      y: -11.5,
      base: false
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 4,
      edge: 0,
      w: 14.4,
      depth: 1.8,
      y: -0.57,
      h: 9.4,
      cols: 6,
      steps: 0,
      r: 0.46,
      order: 'ionic',
      ped: 2.9,
      back: true
    },
    { t: 'balustrade', mass: 7, edges: [0], near: 1, y: 10.99, h: 1 },
    { t: 'balustrade', mass: 5, edges: [0,1,3], near: 1, y: 11.8, h: 1 },
    { t: 'balustrade', mass: 6, edges: [0,1,3], near: 1, y: 11.8, h: 1 },
    { t: 'door', mass: 7, edge: 0, y: 6.1, w: 1.8, h: 3.2, steps: 0, hood: false },
    {
      t: 'chimneys',
      near: 1,
      at: [[-19.4,8,13.7,2.2,1.1,0],[-13.2,9.4,13.5,2.2,1.1,0],[13.6,9.4,13.5,2.2,1.1,0],[19.6,8.6,13.7,2.2,1.1,0],[-18.6,-6,13.5,1.1,2,0],[19.4,-7,13.5,1.1,2,0],[-14,-24,13.5,2.2,1.1,0],[4,-24.6,13.5,2.2,1.1,0],[17,-24,13.5,2.2,1.1,0]]
    },
    { t: 'flag', at: [0.5,11.8,11.4], h: 12, color: 'e9ecf0', near: 1 },
    {
      t: 'rods',
      near: 2,
      color: '25282b',
      lines: [
        [[-15.6,-9.85,35.9],[16.6,-9.85,35.9],0.035],
        [[-15.6,-8.2,35.9],[16.6,-8.2,35.9],0.035],
        [[-15.4,-10.4,35.9],[-15.4,-7.85,35.9],0.022],
        [[-14.97,-10.4,35.9],[-14.97,-7.85,35.9],0.022],
        [[-14.540000000000001,-10.4,35.9],[-14.540000000000001,-7.85,35.9],0.022],
        [[-14.11,-10.4,35.9],[-14.11,-7.85,35.9],0.022],
        [[-13.68,-10.4,35.9],[-13.68,-7.85,35.9],0.022],
        [[-13.25,-10.4,35.9],[-13.25,-7.85,35.9],0.022],
        [[-12.82,-10.4,35.9],[-12.82,-7.85,35.9],0.022],
        [[-12.39,-10.4,35.9],[-12.39,-7.85,35.9],0.022],
        [[-11.96,-10.4,35.9],[-11.96,-7.85,35.9],0.022],
        [[-11.530000000000001,-10.4,35.9],[-11.530000000000001,-7.85,35.9],0.022],
        [[-11.100000000000001,-10.4,35.9],[-11.100000000000001,-7.85,35.9],0.022],
        [[-10.670000000000002,-10.4,35.9],[-10.670000000000002,-7.85,35.9],0.022],
        [[-10.24,-10.4,35.9],[-10.24,-7.85,35.9],0.022],
        [[-9.81,-10.4,35.9],[-9.81,-7.85,35.9],0.022],
        [[-9.38,-10.4,35.9],[-9.38,-7.85,35.9],0.022],
        [[-8.95,-10.4,35.9],[-8.95,-7.85,35.9],0.022],
        [[-8.52,-10.4,35.9],[-8.52,-7.85,35.9],0.022],
        [[-8.09,-10.4,35.9],[-8.09,-7.85,35.9],0.022],
        [[-7.66,-10.4,35.9],[-7.66,-7.85,35.9],0.022],
        [[-7.23,-10.4,35.9],[-7.23,-7.85,35.9],0.022],
        [[-6.800000000000001,-10.4,35.9],[-6.800000000000001,-7.85,35.9],0.022],
        [[-6.370000000000001,-10.4,35.9],[-6.370000000000001,-7.85,35.9],0.022],
        [[-5.940000000000001,-10.4,35.9],[-5.940000000000001,-7.85,35.9],0.022],
        [[-5.51,-10.4,35.9],[-5.51,-7.85,35.9],0.022],
        [[-5.08,-10.4,35.9],[-5.08,-7.85,35.9],0.022],
        [[-4.65,-10.4,35.9],[-4.65,-7.85,35.9],0.022],
        [[-4.220000000000001,-10.4,35.9],[-4.220000000000001,-7.85,35.9],0.022],
        [[-3.790000000000001,-10.4,35.9],[-3.790000000000001,-7.85,35.9],0.022],
        [[-3.360000000000001,-10.4,35.9],[-3.360000000000001,-7.85,35.9],0.022],
        [[-2.9299999999999997,-10.4,35.9],[-2.9299999999999997,-7.85,35.9],0.022],
        [[-2.5,-10.4,35.9],[-2.5,-7.85,35.9],0.022],
        [[-2.0700000000000003,-10.4,35.9],[-2.0700000000000003,-7.85,35.9],0.022],
        [[-1.6400000000000006,-10.4,35.9],[-1.6400000000000006,-7.85,35.9],0.022],
        [[-1.2100000000000009,-10.4,35.9],[-1.2100000000000009,-7.85,35.9],0.022],
        [[-0.7800000000000011,-10.4,35.9],[-0.7800000000000011,-7.85,35.9],0.022],
        [[-0.3500000000000014,-10.4,35.9],[-0.3500000000000014,-7.85,35.9],0.022],
        [[0.08000000000000007,-10.4,35.9],[0.08000000000000007,-7.85,35.9],0.022],
        [[0.5099999999999998,-10.4,35.9],[0.5099999999999998,-7.85,35.9],0.022],
        [[0.9399999999999995,-10.4,35.9],[0.9399999999999995,-7.85,35.9],0.022],
        [[1.3699999999999992,-10.4,35.9],[1.3699999999999992,-7.85,35.9],0.022],
        [[1.799999999999999,-10.4,35.9],[1.799999999999999,-7.85,35.9],0.022],
        [[2.2299999999999986,-10.4,35.9],[2.2299999999999986,-7.85,35.9],0.022],
        [[2.6599999999999984,-10.4,35.9],[2.6599999999999984,-7.85,35.9],0.022],
        [[3.089999999999998,-10.4,35.9],[3.089999999999998,-7.85,35.9],0.022],
        [[3.519999999999998,-10.4,35.9],[3.519999999999998,-7.85,35.9],0.022],
        [[3.950000000000001,-10.4,35.9],[3.950000000000001,-7.85,35.9],0.022],
        [[4.380000000000001,-10.4,35.9],[4.380000000000001,-7.85,35.9],0.022],
        [[4.8100000000000005,-10.4,35.9],[4.8100000000000005,-7.85,35.9],0.022],
        [[5.24,-10.4,35.9],[5.24,-7.85,35.9],0.022],
        [[5.67,-10.4,35.9],[5.67,-7.85,35.9],0.022],
        [[6.1,-10.4,35.9],[6.1,-7.85,35.9],0.022],
        [[6.529999999999999,-10.4,35.9],[6.529999999999999,-7.85,35.9],0.022],
        [[6.959999999999999,-10.4,35.9],[6.959999999999999,-7.85,35.9],0.022],
        [[7.389999999999999,-10.4,35.9],[7.389999999999999,-7.85,35.9],0.022],
        [[7.8199999999999985,-10.4,35.9],[7.8199999999999985,-7.85,35.9],0.022],
        [[8.249999999999998,-10.4,35.9],[8.249999999999998,-7.85,35.9],0.022],
        [[8.679999999999998,-10.4,35.9],[8.679999999999998,-7.85,35.9],0.022],
        [[9.109999999999998,-10.4,35.9],[9.109999999999998,-7.85,35.9],0.022],
        [[9.540000000000001,-10.4,35.9],[9.540000000000001,-7.85,35.9],0.022],
        [[9.97,-10.4,35.9],[9.97,-7.85,35.9],0.022],
        [[10.4,-10.4,35.9],[10.4,-7.85,35.9],0.022],
        [[10.83,-10.4,35.9],[10.83,-7.85,35.9],0.022],
        [[11.26,-10.4,35.9],[11.26,-7.85,35.9],0.022],
        [[11.69,-10.4,35.9],[11.69,-7.85,35.9],0.022],
        [[12.12,-10.4,35.9],[12.12,-7.85,35.9],0.022],
        [[12.549999999999999,-10.4,35.9],[12.549999999999999,-7.85,35.9],0.022],
        [[12.979999999999999,-10.4,35.9],[12.979999999999999,-7.85,35.9],0.022],
        [[13.409999999999998,-10.4,35.9],[13.409999999999998,-7.85,35.9],0.022],
        [[13.839999999999998,-10.4,35.9],[13.839999999999998,-7.85,35.9],0.022],
        [[14.269999999999998,-10.4,35.9],[14.269999999999998,-7.85,35.9],0.022],
        [[14.699999999999998,-10.4,35.9],[14.699999999999998,-7.85,35.9],0.022],
        [[15.13,-10.4,35.9],[15.13,-7.85,35.9],0.022],
        [[15.56,-10.4,35.9],[15.56,-7.85,35.9],0.022],
        [[15.99,-10.4,35.9],[15.99,-7.85,35.9],0.022],
        [[16.42,-10.4,35.9],[16.42,-7.85,35.9],0.022]
      ]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'cfc3a8',
      at: [[-15.2,-11.4,35.9,0.7,3.8,0.7],[-7.6,-11.4,35.9,0.7,3.8,0.7],[-2.4,-11.4,35.9,0.7,3.8,0.7],[3.4,-11.4,35.9,0.7,3.8,0.7],[8.6,-11.4,35.9,0.7,3.8,0.7],[16.2,-11.4,35.9,0.7,3.8,0.7]]
    },
    {
      t: 'rods',
      near: 2,
      color: '25282b',
      lines: [
        [[-7.6,-7.6,35.9],[-7.6,-6.5,35.9],0.05],
        [[-2.4,-7.6,35.9],[-2.4,-6.5,35.9],0.05],
        [[3.4,-7.6,35.9],[3.4,-6.5,35.9],0.05],
        [[8.6,-7.6,35.9],[8.6,-6.5,35.9],0.05]
      ]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: 'f6f1dc',
      at: [[-7.6,-6.55,35.9,0.34,0.45,0.34],[-2.4,-6.55,35.9,0.34,0.45,0.34],[3.4,-6.55,35.9,0.34,0.45,0.34],[8.6,-6.55,35.9,0.34,0.45,0.34]]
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
