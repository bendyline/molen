// Amsterdam Pipe Museum: The Pipe Cabinet on the Prinsengracht: a dark brick canal house with tall white sash windows, a cream door case with a round clock light, a high stone stoop with iron rails and a basement shop door below.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'amsterdam_pipe_museum',
  title: 'Amsterdam Pipe Museum',
  anchor: [4.88516527,52.36406117],
  heading: -131.186,
  description: 'The Pipe Cabinet on the Prinsengracht: a dark brick canal house with tall white sash windows, a cream door case with a round clock light, a high stone stoop with iron rails and a basement shop door below.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[1.85,-3.38],[2.04,3.33],[-2.87,3.4],[-2.78,2.75],[-1.75,2.68],[-1.56,-2.24],[-4.67,-2.29],[-4.51,15.53],[4.9,15.28],[4.78,-15.59],[-4.79,-15.73],[-4.74,-3.32]]
    }
  ],
  parts: []
};

const design = {
  front: 7,
  tone: { wall: '6e4a3c', trim: 'e6dfcb', roof: '50545a', base: 'b0aaa0', glass: '2e3840', door: '2c2a28' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'wood_painted_lap', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 15.4,
      floors: [2,4.2,3.7,3.1,2.4],
      face: {
        style: 'georgian',
        bay: 2.3,
        w: 1.35,
        h: 0.72,
        lights: [2,4],
        surround: 'flat',
        trim: 'e6dfcb',
        frame: 'f2eee2',
        rows: { "0": { h: 0.55, w: 1.2 }, "4": { h: 0.55, w: 1 } }
      },
      faces: {
        "0": 'blank',
        "1": 'blank',
        "2": 'blank',
        "3": 'blank',
        "4": 'blank',
        "5": 'blank',
        "6": 'blank',
        "7": {
          style: 'georgian',
          bay: 2.3,
          w: 1.45,
          h: 0.74,
          lights: [2,4],
          surround: 'flat',
          frame: 'f2eee2',
          trim: 'e6dfcb',
          n: 3,
          rows: { "0": 'blank', "1": { n: 3, skip: [0] }, "4": { h: 0.55, w: 1.1 } }
        },
        "8": 'blank',
        "10": 'blank',
        "11": 'blank'
      },
      cornice: 'classical',
      corniceColor: 'e6dfcb',
      corniceScale: 1.3,
      roof: { type: 'hip', pitch: 30, over: 0.2 }
    }
  ],
  parts: [
    { t: 'box', at: [-2.9,2.2,15.56], size: [2,3.9,0.18], color: 'e6dfcb', deg: 0 },
    { t: 'box', at: [-2.9,2.2,15.68], size: [1.25,2.6,0.1], color: '26241f', deg: 0 },
    { t: 'clock', edge: 7, x: 1.6, y: 5.4, r: 0.45 },
    { t: 'box', at: [-2.9,0,16.5], size: [2.4,2.2,1.7], color: 'b0aaa0', deg: 0 },
    { t: 'box', at: [-1.55,0,16.5], size: [0.33,1.9100000000000001,1.66], color: 'a8a298', deg: 0 },
    { t: 'box', at: [-1.23,0,16.5], size: [0.33,1.62,1.66], color: 'a8a298', deg: 0 },
    { t: 'box', at: [-0.91,0,16.5], size: [0.33,1.3300000000000003,1.66], color: 'a8a298', deg: 0 },
    { t: 'box', at: [-0.5900000000000001,0,16.5], size: [0.33,1.0400000000000003,1.66], color: 'a8a298', deg: 0 },
    { t: 'box', at: [-0.27,0,16.5], size: [0.33,0.7500000000000002,1.66], color: 'a8a298', deg: 0 },
    { t: 'box', at: [0.050000000000000044,0,16.5], size: [0.33,0.4600000000000004,1.66], color: 'a8a298', deg: 0 },
    { t: 'box', at: [0.3699999999999999,0,16.5], size: [0.33,0.17000000000000037,1.66], color: 'a8a298', deg: 0 },
    {
      t: 'rods',
      color: '232323',
      lines: [
        [[-4.05,3.3,17.3],[-1.7,3.3,17.3],0.05],
        [[-1.7,3.3,17.3],[0.55,1.15,17.3],0.05],
        [[-4.05,2.2,17.3],[-4.05,3.3,17.3],0.04],
        [[-2.9,2.2,17.3],[-2.9,3.3,17.3],0.04],
        [[-1.7,2.2,17.3],[-1.7,3.3,17.3],0.04],
        [[0.55,0,17.3],[0.55,1.15,17.3],0.05]
      ]
    },
    { t: 'box', at: [1.4,0.05,15.52], size: [1.1,1.85,0.12], color: '26241f', deg: 0 },
    { t: 'box', at: [2.9,0.6,15.52], size: [1.4,1.1,0.1], deg: 0, slot: 'glass' },
    { t: 'box', at: [1.4,1.95,15.56], size: [2,0.45,0.14], color: '26241f', deg: 0 },
    { t: 'box', at: [1.4,2.08,15.65], size: [1.6,0.18,0.05], color: 'e6dfcb', deg: 0 },
    { t: 'chimneys', at: [[-3.6,2,19.6,0.9,1.1],[3.6,-11,19.6,0.9,1.1]] }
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
