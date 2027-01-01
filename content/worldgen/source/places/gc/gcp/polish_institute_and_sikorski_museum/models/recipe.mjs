// Polish Institute and Sikorski Museum: The Polish Institute and Sikorski Museum at 20 Prince's Gate, South Kensington: a tall ivory stucco terrace house facing Hyde Park, with a columned porch, a balustraded first-floor balcony, pedimented windows, a heavy cornice and an attic storey.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'polish_institute_and_sikorski_museum',
  title: 'Polish Institute and Sikorski Museum',
  anchor: [-0.17286416,51.50143718],
  heading: 174.644,
  description: 'The Polish Institute and Sikorski Museum at 20 Prince\'s Gate, South Kensington: a tall ivory stucco terrace house facing Hyde Park, with a columned porch, a balustraded first-floor balcony, pedimented windows, a heavy cornice and an attic storey.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[3.83,-15.76],[-4.21,-15.77],[-3.4,15.48],[4.06,15.63]]}], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'd8d2c2', roof: '575d64', base: 'cbc4b4', trim: 'e6e1d4', glass: '2a353c', door: '222426' },
  mat: { wall: 'plaster_lime', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 15.6,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'georgian', bay: 2.4, w: 1.1, h: 0.1 } },
      cornice: 'classical',
      dentils: true,
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [0,-0.20000000000000018,7.8,27.6,0] },
      y: 15.6,
      h: 3,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'georgian', bay: 2.4, w: 1.1, h: 0.55 } },
      roof: { type: 'mansard', lower: 0.9, lowerRise: 1.6, upper: 10 }
    }
  ],
  parts: [
    { t: 'box', at: [0,0.55,15.57], size: [7.6,0.12,0.12], color: 'bcb4a4', near: 2 },
    { t: 'box', at: [0,1.3,15.57], size: [7.6,0.12,0.12], color: 'bcb4a4', near: 2 },
    { t: 'box', at: [0,2.05,15.57], size: [7.6,0.12,0.12], color: 'bcb4a4', near: 2 },
    { t: 'box', at: [0,2.8,15.57], size: [7.6,0.12,0.12], color: 'bcb4a4', near: 2 },
    { t: 'box', at: [0,3.55,15.57], size: [7.6,0.12,0.12], color: 'bcb4a4', near: 2 },
    {
      t: 'window',
      at: [-2.4000000000000004,15.59],
      deg: 0,
      y: 1.3,
      w: 1.25,
      h: 2.4,
      head: 'round',
      surround: 'arch',
      lights: [2,4],
      frame: 'eeeae0',
      trim: 'e6e1d4'
    },
    {
      t: 'window',
      at: [-0.2,15.59],
      deg: 0,
      y: 1.3,
      w: 1.25,
      h: 2.4,
      head: 'round',
      surround: 'arch',
      lights: [2,4],
      frame: 'eeeae0',
      trim: 'e6e1d4'
    },
    { t: 'door', at: [2.35,15.610000000000001], deg: 0, w: 1.5, h: 3.1, lights: [2,2], color: '222426' },
    { t: 'portico', mass: 0, edge: 2, x: 5.75, w: 2.9, depth: 1.8, h: 3.8, n: 2, r: 0.2, order: 'doric', ped: 0 },
    { t: 'box', at: [0,4.45,16.1], size: [7.6,0.3,1.1], color: 'e6e1d4' },
    { t: 'balustrade', at: [0,16.55], w: 7.6, y: 4.75 },
    {
      t: 'window',
      at: [-2.45,15.59],
      deg: 0,
      y: 4.8,
      w: 1.25,
      h: 3,
      head: 'flat',
      surround: 'pediment',
      lights: [2,4],
      frame: 'eeeae0',
      trim: 'e6e1d4'
    },
    {
      t: 'window',
      at: [-2.45,15.59],
      deg: 0,
      y: 8.9,
      w: 1.25,
      h: 2.3,
      head: 'flat',
      surround: 'hood',
      lights: [2,4],
      frame: 'eeeae0',
      trim: 'e6e1d4'
    },
    {
      t: 'window',
      at: [-2.45,15.59],
      deg: 0,
      y: 12.3,
      w: 1.25,
      h: 1.85,
      head: 'flat',
      surround: 'flat',
      lights: [2,4],
      frame: 'eeeae0',
      trim: 'e6e1d4'
    },
    {
      t: 'window',
      at: [0,15.59],
      deg: 0,
      y: 4.8,
      w: 1.25,
      h: 3,
      head: 'flat',
      surround: 'pediment',
      lights: [2,4],
      frame: 'eeeae0',
      trim: 'e6e1d4'
    },
    {
      t: 'window',
      at: [0,15.59],
      deg: 0,
      y: 8.9,
      w: 1.25,
      h: 2.3,
      head: 'flat',
      surround: 'hood',
      lights: [2,4],
      frame: 'eeeae0',
      trim: 'e6e1d4'
    },
    {
      t: 'window',
      at: [0,15.59],
      deg: 0,
      y: 12.3,
      w: 1.25,
      h: 1.85,
      head: 'flat',
      surround: 'flat',
      lights: [2,4],
      frame: 'eeeae0',
      trim: 'e6e1d4'
    },
    {
      t: 'window',
      at: [2.45,15.59],
      deg: 0,
      y: 4.8,
      w: 1.25,
      h: 3,
      head: 'flat',
      surround: 'pediment',
      lights: [2,4],
      frame: 'eeeae0',
      trim: 'e6e1d4'
    },
    {
      t: 'window',
      at: [2.45,15.59],
      deg: 0,
      y: 8.9,
      w: 1.25,
      h: 2.3,
      head: 'flat',
      surround: 'hood',
      lights: [2,4],
      frame: 'eeeae0',
      trim: 'e6e1d4'
    },
    {
      t: 'window',
      at: [2.45,15.59],
      deg: 0,
      y: 12.3,
      w: 1.25,
      h: 1.85,
      head: 'flat',
      surround: 'flat',
      lights: [2,4],
      frame: 'eeeae0',
      trim: 'e6e1d4'
    },
    { t: 'box', at: [0,8.25,15.67], size: [7.6,0.22,0.24], color: 'e6e1d4' },
    { t: 'box', at: [0,14.55,15.75], size: [7.6,0.3,0.4], color: 'e6e1d4' },
    {
      t: 'window',
      at: [-2.45,15.59],
      deg: 0,
      y: 16,
      w: 1.25,
      h: 1.5,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      frame: 'eeeae0',
      trim: 'e6e1d4'
    },
    {
      t: 'window',
      at: [0,15.59],
      deg: 0,
      y: 16,
      w: 1.25,
      h: 1.5,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      frame: 'eeeae0',
      trim: 'e6e1d4'
    },
    {
      t: 'window',
      at: [2.45,15.59],
      deg: 0,
      y: 16,
      w: 1.25,
      h: 1.5,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      frame: 'eeeae0',
      trim: 'e6e1d4'
    },
    {
      t: 'rods',
      lines: [
        [[-3.7,0,17.25],[-3.7,1.1,17.25],0.025],
        [[-3.2333333333333334,0,17.25],[-3.2333333333333334,1.1,17.25],0.025],
        [[-2.7666666666666666,0,17.25],[-2.7666666666666666,1.1,17.25],0.025],
        [[-2.3,0,17.25],[-2.3,1.1,17.25],0.025],
        [[-1.8333333333333335,0,17.25],[-1.8333333333333335,1.1,17.25],0.025],
        [[-1.3666666666666667,0,17.25],[-1.3666666666666667,1.1,17.25],0.025],
        [[-0.8999999999999999,0,17.25],[-0.8999999999999999,1.1,17.25],0.025],
        [[-0.4333333333333331,0,17.25],[-0.4333333333333331,1.1,17.25],0.025],
        [[0.033333333333333215,0,17.25],[0.033333333333333215,1.1,17.25],0.025],
        [[0.5,0,17.25],[0.5,1.1,17.25],0.025],
        [[-3.7,1.1,17.25],[0.5,1.1,17.25],0.05]
      ],
      color: '222426',
      near: 2
    },
    { t: 'chimneys', at: [[-3.6,-6,20.8,0.7,3],[3.6,4,20.8,0.7,3]], pots: 5 }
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
