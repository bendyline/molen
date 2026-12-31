// King-Lancaster-McCoy-Mitchell House: King-Lancaster-McCoy-Mitchell House on Solar Hill in Bristol, Virginia: a two-storey red brick Victorian house with two front gables trimmed in cream, arched windows, a central porch on slim cream columns and a second porch along the side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'king_lancaster_mccoy_mitchell_house',
  title: 'King-Lancaster-McCoy-Mitchell House',
  anchor: [-82.18720527,36.59731123],
  heading: 30.964,
  description: 'King-Lancaster-McCoy-Mitchell House on Solar Hill in Bristol, Virginia: a two-storey red brick Victorian house with two front gables trimmed in cream, arched windows, a central porch on slim cream columns and a second porch along the side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '8d4f42', roof: '5a4a46', trim: 'd9cba8', base: '6f4c42', glass: '38424a', door: '53301f' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: { ring: [[-7.15,5],[4.75,4.85],[4.6,-4.5],[-7.2,-4.5]] },
      h: 7.2,
      floors: 2,
      face: 'blank',
      base: { h: 0.6, out: 0.08 },
      cornice: 'simple',
      corniceColor: 'd9cba8',
      roof: { type: 'hip', pitch: 38, over: 0.35 }
    },
    {
      of: { rect: [3.9,3.2,2.4,3.3,0] },
      y: 0.02,
      h: 7.5,
      floors: 2,
      face: 'blank',
      base: false,
      cornice: 'simple',
      corniceColor: 'd9cba8',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.35, gableColor: '8d4f42', verge: 'board' }
    },
    {
      of: { rect: [3.9,-2.85,2.4,3.3,0] },
      y: 0.02,
      h: 7.5,
      floors: 2,
      face: 'blank',
      base: false,
      cornice: 'simple',
      corniceColor: 'd9cba8',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.35, gableColor: '8d4f42', verge: 'board' }
    }
  ],
  parts: [
    {
      t: 'window',
      at: [5.1,3.2],
      deg: -90,
      y: 1.3,
      w: 1.15,
      h: 2.1,
      head: 'segment',
      surround: 'hood',
      lights: [2,2],
      frame: 'd9cba8',
      trim: 'd9cba8'
    },
    {
      t: 'window',
      at: [5.1,3.2],
      deg: -90,
      y: 4.6,
      w: 0.95,
      h: 1.9,
      head: 'segment',
      surround: 'hood',
      lights: [2,2],
      frame: 'd9cba8',
      trim: 'd9cba8'
    },
    {
      t: 'window',
      at: [5.1,-2.85],
      deg: -90,
      y: 1.3,
      w: 1.15,
      h: 2.1,
      head: 'segment',
      surround: 'hood',
      lights: [2,2],
      frame: 'd9cba8',
      trim: 'd9cba8'
    },
    {
      t: 'window',
      at: [5.1,-2.85],
      deg: -90,
      y: 4.6,
      w: 0.95,
      h: 1.9,
      head: 'segment',
      surround: 'hood',
      lights: [2,2],
      frame: 'd9cba8',
      trim: 'd9cba8'
    },
    {
      t: 'window',
      mass: 1,
      edge: 1,
      y: 8,
      w: 0.7,
      h: 0.9,
      head: 'round',
      surround: 'arch',
      lights: [2,2],
      frame: 'd9cba8',
      trim: 'd9cba8'
    },
    {
      t: 'window',
      at: [4.69,1],
      deg: -90.91,
      y: 4.6,
      w: 0.8,
      h: 1.9,
      head: 'segment',
      surround: 'hood',
      lights: [2,2],
      frame: 'd9cba8',
      trim: 'd9cba8'
    },
    {
      t: 'window',
      at: [4.66,-0.6],
      deg: -90.91,
      y: 4.6,
      w: 0.8,
      h: 1.9,
      head: 'segment',
      surround: 'hood',
      lights: [2,2],
      frame: 'd9cba8',
      trim: 'd9cba8'
    },
    { t: 'door', at: [4.73,0.2], deg: -90.91, y: 0.8, w: 1.3, h: 2.6, color: '53301f' },
    {
      t: 'window',
      at: [-4.55,4.97],
      deg: -0.72,
      y: 1.3,
      w: 0.95,
      h: 2,
      head: 'segment',
      surround: 'hood',
      lights: [2,2],
      frame: 'd9cba8',
      trim: 'd9cba8'
    },
    {
      t: 'window',
      at: [-1.75,4.93],
      deg: -0.72,
      y: 1.3,
      w: 0.95,
      h: 2,
      head: 'segment',
      surround: 'hood',
      lights: [2,2],
      frame: 'd9cba8',
      trim: 'd9cba8'
    },
    {
      t: 'window',
      at: [1.25,4.89],
      deg: -0.72,
      y: 1.3,
      w: 0.95,
      h: 2,
      head: 'segment',
      surround: 'hood',
      lights: [2,2],
      frame: 'd9cba8',
      trim: 'd9cba8'
    },
    {
      t: 'window',
      at: [3.45,4.87],
      deg: -0.72,
      y: 1.3,
      w: 0.95,
      h: 2,
      head: 'segment',
      surround: 'hood',
      lights: [2,2],
      frame: 'd9cba8',
      trim: 'd9cba8'
    },
    {
      t: 'window',
      at: [-4.55,4.97],
      deg: -0.72,
      y: 4.6,
      w: 0.95,
      h: 1.85,
      head: 'segment',
      surround: 'hood',
      lights: [2,2],
      frame: 'd9cba8',
      trim: 'd9cba8'
    },
    {
      t: 'window',
      at: [-1.75,4.93],
      deg: -0.72,
      y: 4.6,
      w: 0.95,
      h: 1.85,
      head: 'segment',
      surround: 'hood',
      lights: [2,2],
      frame: 'd9cba8',
      trim: 'd9cba8'
    },
    {
      t: 'window',
      at: [1.25,4.89],
      deg: -0.72,
      y: 4.6,
      w: 0.95,
      h: 1.85,
      head: 'segment',
      surround: 'hood',
      lights: [2,2],
      frame: 'd9cba8',
      trim: 'd9cba8'
    },
    {
      t: 'window',
      at: [3.45,4.87],
      deg: -0.72,
      y: 4.6,
      w: 0.95,
      h: 1.85,
      head: 'segment',
      surround: 'hood',
      lights: [2,2],
      frame: 'd9cba8',
      trim: 'd9cba8'
    },
    {
      t: 'window',
      at: [2.1,-4.5],
      deg: 180,
      y: 1.3,
      w: 0.95,
      h: 2,
      head: 'segment',
      surround: 'hood',
      lights: [2,2],
      frame: 'd9cba8',
      trim: 'd9cba8'
    },
    {
      t: 'window',
      at: [-1.3,-4.5],
      deg: 180,
      y: 1.3,
      w: 0.95,
      h: 2,
      head: 'segment',
      surround: 'hood',
      lights: [2,2],
      frame: 'd9cba8',
      trim: 'd9cba8'
    },
    {
      t: 'window',
      at: [-4.7,-4.5],
      deg: 180,
      y: 1.3,
      w: 0.95,
      h: 2,
      head: 'segment',
      surround: 'hood',
      lights: [2,2],
      frame: 'd9cba8',
      trim: 'd9cba8'
    },
    {
      t: 'window',
      at: [2.1,-4.5],
      deg: 180,
      y: 4.6,
      w: 0.95,
      h: 1.85,
      head: 'segment',
      surround: 'hood',
      lights: [2,2],
      frame: 'd9cba8',
      trim: 'd9cba8'
    },
    {
      t: 'window',
      at: [-1.3,-4.5],
      deg: 180,
      y: 4.6,
      w: 0.95,
      h: 1.85,
      head: 'segment',
      surround: 'hood',
      lights: [2,2],
      frame: 'd9cba8',
      trim: 'd9cba8'
    },
    {
      t: 'window',
      at: [-4.7,-4.5],
      deg: 180,
      y: 4.6,
      w: 0.95,
      h: 1.85,
      head: 'segment',
      surround: 'hood',
      lights: [2,2],
      frame: 'd9cba8',
      trim: 'd9cba8'
    },
    {
      t: 'window',
      at: [-7.19,-2.1],
      deg: 89.7,
      y: 1.3,
      w: 0.95,
      h: 2,
      head: 'segment',
      surround: 'hood',
      lights: [2,2],
      frame: 'd9cba8',
      trim: 'd9cba8'
    },
    {
      t: 'window',
      at: [-7.16,2.6],
      deg: 89.7,
      y: 1.3,
      w: 0.95,
      h: 2,
      head: 'segment',
      surround: 'hood',
      lights: [2,2],
      frame: 'd9cba8',
      trim: 'd9cba8'
    },
    {
      t: 'window',
      at: [-7.19,-2.1],
      deg: 89.7,
      y: 4.6,
      w: 0.95,
      h: 1.85,
      head: 'segment',
      surround: 'hood',
      lights: [2,2],
      frame: 'd9cba8',
      trim: 'd9cba8'
    },
    {
      t: 'window',
      at: [-7.16,2.6],
      deg: 89.7,
      y: 4.6,
      w: 0.95,
      h: 1.85,
      head: 'segment',
      surround: 'hood',
      lights: [2,2],
      frame: 'd9cba8',
      trim: 'd9cba8'
    },
    { t: 'box', at: [5.65,0.53,0.19], size: [6.55,0.22,1.95], color: '8a7a6a', deg: -90.91 },
    { t: 'turned', at: [6.53,3.27], layers: [[0.75,0.11],[3.6,0.0935]], color: 'd9cba8', n: 8 },
    { t: 'turned', at: [6.5,1.17], layers: [[0.75,0.11],[3.6,0.0935]], color: 'd9cba8', n: 8 },
    { t: 'turned', at: [6.47,-0.83], layers: [[0.75,0.11],[3.6,0.0935]], color: 'd9cba8', n: 8 },
    { t: 'turned', at: [6.44,-2.93], layers: [[0.75,0.11],[3.6,0.0935]], color: 'd9cba8', n: 8 },
    {
      t: 'rods',
      color: 'd9cba8',
      lines: [
        [[6.53,1.7,3.27],[6.5,1.7,1.17],0.06],
        [[6.53,0.89,3.27],[6.5,0.89,1.17],0.04],
        [[6.47,1.7,-0.83],[6.44,1.7,-2.93],0.06],
        [[6.47,0.89,-0.83],[6.44,0.89,-2.93],0.04],
        [[4.77,1.7,3.3],[6.53,1.7,3.27],0.06],
        [[4.77,0.89,3.3],[6.53,0.89,3.27],0.04],
        [[6.44,1.7,-2.93],[4.68,1.7,-2.9],0.06],
        [[6.44,0.89,-2.93],[4.68,0.89,-2.9],0.04]
      ],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd9cba8',
      at: [[6.53,0.89,2.97,0.05,0.82,0.05,-90.91],[6.52,0.89,2.67,0.05,0.82,0.05,-90.91],[6.52,0.89,2.37,0.05,0.82,0.05,-90.91],[6.51,0.89,2.07,0.05,0.82,0.05,-90.91],[6.51,0.89,1.77,0.05,0.82,0.05,-90.91],[6.5,0.89,1.47,0.05,0.82,0.05,-90.91],[6.47,0.89,-1.13,0.05,0.82,0.05,-90.91],[6.46,0.89,-1.43,0.05,0.82,0.05,-90.91],[6.46,0.89,-1.73,0.05,0.82,0.05,-90.91],[6.45,0.89,-2.03,0.05,0.82,0.05,-90.91],[6.45,0.89,-2.33,0.05,0.82,0.05,-90.91],[6.44,0.89,-2.63,0.05,0.82,0.05,-90.91],[5.06,0.89,3.29,0.05,0.82,0.05,-90.91],[5.36,0.89,3.29,0.05,0.82,0.05,-90.91],[5.65,0.89,3.29,0.05,0.82,0.05,-90.91],[5.94,0.89,3.28,0.05,0.82,0.05,-90.91],[6.24,0.89,3.27,0.05,0.82,0.05,-90.91],[6.15,0.89,-2.93,0.05,0.82,0.05,-90.91],[5.85,0.89,-2.92,0.05,0.82,0.05,-90.91],[5.56,0.89,-2.92,0.05,0.82,0.05,-90.91],[5.27,0.89,-2.91,0.05,0.82,0.05,-90.91],[4.97,0.89,-2.9,0.05,0.82,0.05,-90.91]],
      near: 2
    },
    { t: 'box', at: [5.65,3.6,0.19], size: [6.55,0.5,1.95], color: 'd9cba8', deg: -90.91 },
    { t: 'box', at: [5.75,4.1,0.18], size: [6.95,0.14,2.15], color: '5a4a46', deg: -90.91 },
    { t: 'steps', at: [7.27,0.16], deg: -90.91, w: 1.8, n: 4, h: 0.75, out: 0.3, color: '9a948a' },
    { t: 'box', at: [-4.84,0.43,5.97], size: [4.15,0.22,2], color: '8a7a6a', deg: -0.72 },
    { t: 'turned', at: [-6.73,6.85], layers: [[0.65,0.1],[3.4,0.085]], color: 'd9cba8', n: 8 },
    { t: 'turned', at: [-4.83,6.83], layers: [[0.65,0.1],[3.4,0.085]], color: 'd9cba8', n: 8 },
    { t: 'turned', at: [-2.93,6.81], layers: [[0.65,0.1],[3.4,0.085]], color: 'd9cba8', n: 8 },
    {
      t: 'rods',
      color: 'd9cba8',
      lines: [
        [[-6.73,1.6,6.85],[-4.83,1.6,6.83],0.06],
        [[-6.73,0.79,6.85],[-4.83,0.79,6.83],0.04],
        [[-4.83,1.6,6.83],[-2.93,1.6,6.81],0.06],
        [[-4.83,0.79,6.83],[-2.93,0.79,6.81],0.04],
        [[-6.75,1.6,5.04],[-6.73,1.6,6.85],0.06],
        [[-6.75,0.79,5.04],[-6.73,0.79,6.85],0.04],
        [[-2.93,1.6,6.81],[-2.95,1.6,5],0.06],
        [[-2.93,0.79,6.81],[-2.95,0.79,5],0.04]
      ],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd9cba8',
      at: [[-6.41,0.79,6.85,0.05,0.82,0.05,-0.72],[-6.1,0.79,6.84,0.05,0.82,0.05,-0.72],[-5.78,0.79,6.84,0.05,0.82,0.05,-0.72],[-5.46,0.79,6.84,0.05,0.82,0.05,-0.72],[-5.15,0.79,6.83,0.05,0.82,0.05,-0.72],[-4.51,0.79,6.83,0.05,0.82,0.05,-0.72],[-4.2,0.79,6.82,0.05,0.82,0.05,-0.72],[-3.88,0.79,6.82,0.05,0.82,0.05,-0.72],[-3.56,0.79,6.82,0.05,0.82,0.05,-0.72],[-3.25,0.79,6.81,0.05,0.82,0.05,-0.72],[-6.75,0.79,5.34,0.05,0.82,0.05,-0.72],[-6.74,0.79,5.64,0.05,0.82,0.05,-0.72],[-6.74,0.79,5.95,0.05,0.82,0.05,-0.72],[-6.74,0.79,6.25,0.05,0.82,0.05,-0.72],[-6.73,0.79,6.55,0.05,0.82,0.05,-0.72],[-2.93,0.79,6.51,0.05,0.82,0.05,-0.72],[-2.94,0.79,6.21,0.05,0.82,0.05,-0.72],[-2.94,0.79,5.9,0.05,0.82,0.05,-0.72],[-2.94,0.79,5.6,0.05,0.82,0.05,-0.72],[-2.95,0.79,5.3,0.05,0.82,0.05,-0.72]],
      near: 2
    },
    { t: 'box', at: [-4.84,3.4,5.97], size: [4.15,0.4,2], color: 'd9cba8', deg: -0.72 },
    { t: 'box', at: [-4.84,3.8,6.07], size: [4.55,0.14,2.2], color: '5a4a46', deg: -0.72 },
    {
      t: 'chimneys',
      at: [[1.6,0.3,11.6,1.1,0.8,0],[-4,-3.4,11.2,0.6,1.1,0],[-1,3.8,11.2,0.7,0.7,0]],
      color: '844a3e',
      pots: false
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
