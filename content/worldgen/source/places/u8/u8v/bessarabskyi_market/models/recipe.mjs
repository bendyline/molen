// Bessarabskyi Market: The Bessarabsky covered market in Kyiv, opened in 1912: a tan brick hall whose west front rises into a great gable around a huge half-round window, with towers at the corners, a high iron and glass roof over the hall and a rounded east end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bessarabskyi_market',
  title: 'Bessarabskyi Market',
  anchor: [30.52160355,50.44240745],
  heading: 13.449,
  description: 'The Bessarabsky covered market in Kyiv, opened in 1912: a tan brick hall whose west front rises into a great gable around a huge half-round window, with towers at the corners, a high iron and glass roof over the hall and a rounded east end.',
  estimates: ["Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[9.49,30.34],[14.57,29.51],[19.43,27.76],[23.79,25.55],[27.88,22.22],[31.33,18.66],[34.01,14.3],[36.04,9.71],[37.19,4.74],[37.57,-0.23],[37.11,-5.4],[35.92,-10.4],[33.66,-14.94],[30.89,-19.17],[27.29,-22.8],[23.26,-25.75],[18.8,-28.01],[13.93,-29.58],[8.87,-30.32],[-37.95,-29.88],[-37.33,30.78]]
    }
  ],
  parts: [
    {
      ring: [[8.35,15.75],[10.98,15.32],[13.53,14.51],[15.94,13.15],[17.93,11.7],[19.8,9.68],[21.21,7.39],[22.97,2.48],[23.13,-0.1],[22.88,-2.79],[21.09,-7.83],[19.59,-10.01],[17.77,-11.92],[15.66,-13.37],[13.23,-14.56],[8.02,-15.85],[-28.05,-15.43],[-27.72,16.16]]
    }
  ]
};

const design = {
  ground: false,
  front: 19,
  tone: { wall: 'b98a64', wall2: 'd4c2a0', roof: '6f706c', trim: 'd4c2a0', base: '7c6a56', glass: '3a4850', door: '4a3a30' },
  mat: { wall: 'brick', roof: 'metal_standing_seam', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 11,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 2,
        h: 0.6,
        lights: [3,3],
        surround: 'flat',
        frame: 'd9d0bc',
        trim: 'd4c2a0',
        rows: { "0": { style: 'arched', bay: 5, w: 3.4, h: 0.76, lights: [3,3], frame: '4a3a30', trim: 'd4c2a0' } }
      },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'd4c2a0',
      roof: { type: 'flat', parapet: 0.9 },
      base: { h: 0.6, color: '7c6a56' }
    },
    {
      of: 'part:0',
      y: 11,
      h: 3.6,
      floors: 1,
      face: { style: 'slits', bay: 3, w: 2, h: 0.7, lights: [3,2], frame: 'd9d0bc' },
      base: false,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, top: 19.5, color: '6f706c', cap: '55564e' }
    },
    {
      of: { rect: [-8,0,40,22,0] },
      y: 16.5,
      h: 2.6,
      floors: 1,
      face: { style: 'ribbon', h: 0.7, frame: 'd9d0bc' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', rise: 3.4, dir: 0, color: '7a8286', cap: '5a5650', gableColor: 'b98a64' }
    },
    {
      of: { rect: [-32.7,0.4500000000000002,11.399999999999999,25.9,0] },
      h: 14.5,
      floors: 2,
      face: 'blank',
      cornice: 'band',
      corniceColor: 'd4c2a0',
      roof: { type: 'barrel', rise: 6.8, dir: 0, color: '6f706c' },
      y: 0.04
    },
    {
      of: { rect: [-35.6,-20.5,6.799999999999997,6.799999999999997,0] },
      h: 16.5,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 2.6,
        w: 1.2,
        h: 0.6,
        lights: [3,3],
        surround: 'flat',
        frame: 'd9d0bc',
        trim: 'd4c2a0',
        rows: {  }
      },
      courses: [2],
      cornice: 'classical',
      corniceColor: 'd4c2a0',
      roof: { type: 'pyramid', rise: 3.2, over: 0.5, color: '6f706c' },
      y: 0.02
    },
    {
      of: { rect: [-35.6,21.5,6.799999999999997,6.799999999999997,0] },
      h: 16.5,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 2.6,
        w: 1.2,
        h: 0.6,
        lights: [3,3],
        surround: 'flat',
        frame: 'd9d0bc',
        trim: 'd4c2a0',
        rows: {  }
      },
      courses: [2],
      cornice: 'classical',
      corniceColor: 'd4c2a0',
      roof: { type: 'pyramid', rise: 3.2, over: 0.5, color: '6f706c' },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'window',
      at: [-38.480000000000004,0.45],
      deg: 90,
      y: 10.6,
      w: 18,
      h: 9.4,
      head: 'round',
      surround: 'arch',
      lights: [9,5],
      frame: '5a5248',
      trim: 'd4c2a0'
    },
    {
      t: 'rods',
      lines: [
        [[-38.6,14.6,-11.15],[-38.6,15.741971594793686,-11.0071847509036],0.55],
        [[-38.6,15.741971594793686,-11.0071847509036],[-38.6,16.855824058937117,-10.58225558902378],0.55],
        [[-38.6,16.855824058937117,-10.58225558902378],[-38.6,17.91413064809869,-9.885675680585068],0.55],
        [[-38.6,17.91413064809869,-9.885675680585068],[-38.6,18.890832341735052,-8.93459713474939],0.55],
        [[-38.6,18.890832341735052,-8.93459713474939],[-38.6,19.761879502661795,-7.752438661763951],0.55],
        [[-38.6,19.761879502661795,-7.752438661763951],[-38.6,20.505824058937115,-6.368308926592688],0.55],
        [[-38.6,20.505824058937115,-6.368308926592688],[-38.6,21.104347626575084,-4.816289796978743],0.55],
        [[-38.6,21.104347626575084,-4.816289796978743],[-38.6,21.54271256895462,-3.13459713474939],0.55],
        [[-38.6,21.54271256895462,-3.13459713474939],[-38.6,21.810124886344504,-1.3646397944666786],0.55],
        [[-38.6,21.810124886344504,-1.3646397944666786],[-38.6,21.9,0.4499999999999993],0.55],
        [[-38.6,21.9,0.4499999999999993],[-38.6,21.810124886344504,2.264639794466675],0.55],
        [[-38.6,21.810124886344504,2.264639794466675],[-38.6,21.54271256895462,4.034597134749389],0.55],
        [[-38.6,21.54271256895462,4.034597134749389],[-38.6,21.104347626575084,5.716289796978742],0.55],
        [[-38.6,21.104347626575084,5.716289796978742],[-38.6,20.505824058937115,7.268308926592687],0.55],
        [[-38.6,20.505824058937115,7.268308926592687],[-38.6,19.7618795026618,8.65243866176395],0.55],
        [[-38.6,19.7618795026618,8.65243866176395],[-38.6,18.890832341735056,9.834597134749389],0.55],
        [[-38.6,18.890832341735056,9.834597134749389],[-38.6,17.91413064809869,10.785675680585065],0.55],
        [[-38.6,17.91413064809869,10.785675680585065],[-38.6,16.855824058937117,11.48225558902378],0.55],
        [[-38.6,16.855824058937117,11.48225558902378],[-38.6,15.741971594793686,11.907184750903596],0.55],
        [[-38.6,15.741971594793686,11.907184750903596],[-38.6,14.600000000000001,12.049999999999999],0.55]
      ],
      color: 'd4c2a0'
    },
    { t: 'box', at: [-38.550000000000004,20.6,0.45], size: [0.5,2.8,8], color: 'b98a64' },
    { t: 'box', at: [-38.6,23.4,0.45], size: [0.7,0.4,8.6], color: 'd4c2a0' },
    { t: 'box', at: [-38.550000000000004,23.8,0.45], size: [0.5,1.1,3.2], color: 'b98a64' },
    { t: 'box', at: [-38.82,21.3,0.45], size: [0.1,1.3,4.6], color: 'd4c2a0' },
    { t: 'box', at: [-38.5,0,-12], size: [0.8,17.5,2.2], color: 'b98a64' },
    { t: 'box', at: [-38.5,17.5,-12], size: [1.1,0.5,2.6], color: 'd4c2a0' },
    { t: 'box', at: [-38.5,18,-12], size: [0.8,1.2,1.2], color: 'd4c2a0' },
    { t: 'box', at: [-38.5,0,12.9], size: [0.8,17.5,2.2], color: 'b98a64' },
    { t: 'box', at: [-38.5,17.5,12.9], size: [1.1,0.5,2.6], color: 'd4c2a0' },
    { t: 'box', at: [-38.5,18,12.9], size: [0.8,1.2,1.2], color: 'd4c2a0' },
    {
      t: 'window',
      at: [-38.440000000000005,-8.4],
      deg: 90,
      y: 6.2,
      w: 1.8,
      h: 2.9,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd9d0bc',
      trim: 'd4c2a0'
    },
    {
      t: 'window',
      at: [-38.440000000000005,-5.45],
      deg: 90,
      y: 6.2,
      w: 1.8,
      h: 2.9,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd9d0bc',
      trim: 'd4c2a0'
    },
    {
      t: 'window',
      at: [-38.440000000000005,-2.5],
      deg: 90,
      y: 6.2,
      w: 1.8,
      h: 2.9,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd9d0bc',
      trim: 'd4c2a0'
    },
    {
      t: 'window',
      at: [-38.440000000000005,0.45000000000000107],
      deg: 90,
      y: 6.2,
      w: 1.8,
      h: 2.9,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd9d0bc',
      trim: 'd4c2a0'
    },
    {
      t: 'window',
      at: [-38.440000000000005,3.4000000000000004],
      deg: 90,
      y: 6.2,
      w: 1.8,
      h: 2.9,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd9d0bc',
      trim: 'd4c2a0'
    },
    {
      t: 'window',
      at: [-38.440000000000005,6.35],
      deg: 90,
      y: 6.2,
      w: 1.8,
      h: 2.9,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd9d0bc',
      trim: 'd4c2a0'
    },
    {
      t: 'window',
      at: [-38.440000000000005,9.300000000000002],
      deg: 90,
      y: 6.2,
      w: 1.8,
      h: 2.9,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd9d0bc',
      trim: 'd4c2a0'
    },
    {
      t: 'window',
      at: [-38.440000000000005,-7.5],
      deg: 90,
      y: 0.5,
      w: 5.4,
      h: 4.2,
      head: 'segment',
      surround: 'arch',
      lights: [4,3],
      frame: '4a3a30',
      trim: 'd4c2a0'
    },
    {
      t: 'window',
      at: [-38.440000000000005,8.4],
      deg: 90,
      y: 0.5,
      w: 5.4,
      h: 4.2,
      head: 'segment',
      surround: 'arch',
      lights: [4,3],
      frame: '4a3a30',
      trim: 'd4c2a0'
    },
    {
      t: 'door',
      at: [-38.46,0.45],
      deg: 90,
      w: 4.6,
      h: 5,
      head: 'round',
      steps: 1,
      color: '4a3a30',
      surround: 'd4c2a0',
      lights: [4,4]
    },
    { t: 'box', at: [-38.6,5.1,0.45], size: [0.3,0.65,24], color: 'b89a3a' }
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
