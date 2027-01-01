// Point of Honor: Point of Honor in Lynchburg, a Federal house of red brick: two polygonal bays either side of a two-storey white porch, tall sash windows with dark green shutters, a fanlit door, a low hip roof and end chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'point_of_honor',
  title: 'Point of Honor',
  anchor: [-79.14388862,37.42062894],
  heading: -30.964,
  description: 'Point of Honor in Lynchburg, a Federal house of red brick: two polygonal bays either side of a two-storey white porch, tall sash windows with dark green shutters, a fanlit door, a low hip roof and end chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8a4a3c', trim: 'e9e6dc', roof: '66686c', base: '7a4438', glass: '2b353c', door: '4a2a24' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: {
        ring: [[-13.4,5.1],[-11.5,6.8],[-8,7],[-5.6,5.3],[-0.4,5.4],[1.9,7.6],[5.5,7.6],[7.5,5.7],[7.5,-2],[1.7,-2.2],[1.7,-5],[-6.8,-5.1],[-7,-2.4],[-13.2,-2.8]]
      },
      h: 8.2,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1,
        h: 0.55,
        lights: [3,4],
        surround: 'lintel',
        trim: 'd8d0c0',
        frame: 'e9e6dc',
        shutters: { color: '26402f', kind: 'louvre' }
      },
      faces: { "0": 'blank', "1": 'blank', "2": 'blank', "3": 'blank', "4": 'blank', "5": 'blank', "6": 'blank' },
      base: { h: 1.2, out: 0.1 },
      cornice: 'classical',
      corniceColor: 'e9e6dc',
      dentils: true,
      roof: { type: 'hip', pitch: 24, over: 0.35 }
    },
    {
      of: { ring: [[7.5,1.9],[10.8,1.9],[10.9,-1.1],[12.9,-1],[13.2,-7.2],[6.9,-7.6],[6.6,-2],[7.5,-2]] },
      h: 5.4,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1,
        h: 0.55,
        lights: [2,3],
        surround: 'lintel',
        trim: 'd8d0c0',
        frame: 'e9e6dc',
        shutters: { color: '26402f', kind: 'louvre' }
      },
      base: { h: 0.8, out: 0.08 },
      cornice: 'simple',
      corniceColor: 'e9e6dc',
      roof: { type: 'hip', pitch: 30, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'window',
      at: [-9.75,6.93],
      deg: 3.27,
      y: 1.7,
      w: 0.95,
      h: 2.1,
      head: 'flat',
      surround: 'lintel',
      trim: 'd8d0c0',
      frame: 'e9e6dc',
      lights: [3,4]
    },
    {
      t: 'window',
      at: [-9.75,6.93],
      deg: 3.27,
      y: 5.5,
      w: 0.95,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      trim: 'd8d0c0',
      frame: 'e9e6dc',
      lights: [3,4]
    },
    {
      t: 'window',
      at: [-6.78,6.17],
      deg: -35.31,
      y: 1.7,
      w: 0.95,
      h: 2.1,
      head: 'flat',
      surround: 'lintel',
      trim: 'd8d0c0',
      frame: 'e9e6dc',
      lights: [3,4]
    },
    {
      t: 'window',
      at: [-6.78,6.17],
      deg: -35.31,
      y: 5.5,
      w: 0.95,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      trim: 'd8d0c0',
      frame: 'e9e6dc',
      lights: [3,4]
    },
    {
      t: 'window',
      at: [0.73,6.52],
      deg: 43.73,
      y: 1.7,
      w: 0.95,
      h: 2.1,
      head: 'flat',
      surround: 'lintel',
      trim: 'd8d0c0',
      frame: 'e9e6dc',
      lights: [3,4]
    },
    {
      t: 'window',
      at: [0.73,6.52],
      deg: 43.73,
      y: 5.5,
      w: 0.95,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      trim: 'd8d0c0',
      frame: 'e9e6dc',
      lights: [3,4]
    },
    {
      t: 'window',
      at: [3.7,7.63],
      deg: 0,
      y: 1.7,
      w: 0.95,
      h: 2.1,
      head: 'flat',
      surround: 'lintel',
      trim: 'd8d0c0',
      frame: 'e9e6dc',
      lights: [3,4]
    },
    {
      t: 'window',
      at: [3.7,7.63],
      deg: 0,
      y: 5.5,
      w: 0.95,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      trim: 'd8d0c0',
      frame: 'e9e6dc',
      lights: [3,4]
    },
    {
      t: 'window',
      at: [6.52,6.67],
      deg: -43.53,
      y: 1.7,
      w: 0.95,
      h: 2.1,
      head: 'flat',
      surround: 'lintel',
      trim: 'd8d0c0',
      frame: 'e9e6dc',
      lights: [3,4]
    },
    {
      t: 'window',
      at: [6.52,6.67],
      deg: -43.53,
      y: 5.5,
      w: 0.95,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      trim: 'd8d0c0',
      frame: 'e9e6dc',
      lights: [3,4]
    },
    {
      t: 'window',
      at: [-4.7,5.38],
      deg: 0,
      y: 1.6,
      w: 1.05,
      h: 2.2,
      head: 'flat',
      surround: 'lintel',
      trim: 'd8d0c0',
      frame: 'e9e6dc',
      lights: [3,4]
    },
    {
      t: 'window',
      at: [-4.7,5.38],
      deg: 0,
      y: 5.4,
      w: 1.05,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      trim: 'd8d0c0',
      frame: 'e9e6dc',
      lights: [3,4]
    },
    {
      t: 'window',
      at: [-1.3,5.38],
      deg: 0,
      y: 1.6,
      w: 1.05,
      h: 2.2,
      head: 'flat',
      surround: 'lintel',
      trim: 'd8d0c0',
      frame: 'e9e6dc',
      lights: [3,4]
    },
    {
      t: 'window',
      at: [-1.3,5.38],
      deg: 0,
      y: 5.4,
      w: 1.05,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      trim: 'd8d0c0',
      frame: 'e9e6dc',
      lights: [3,4]
    },
    {
      t: 'boxes',
      at: [[-10.55,1.7,6.94,0.46,2.1,0.07,3.27],[-8.96,1.7,7.04,0.46,2.1,0.07,3.27],[-10.55,5.5,6.94,0.46,1.9,0.07,3.27],[-8.96,5.5,7.04,0.46,1.9,0.07,3.27],[-7.4,1.7,6.68,0.46,2.1,0.07,-35.31],[-6.1,1.7,5.76,0.46,2.1,0.07,-35.31],[-7.4,5.5,6.68,0.46,1.9,0.07,-35.31],[-6.1,5.5,5.76,0.46,1.9,0.07,-35.31],[0.11,1.7,6.02,0.46,2.1,0.07,43.73],[1.26,1.7,7.11,0.46,2.1,0.07,43.73],[0.11,5.5,6.02,0.46,1.9,0.07,43.73],[1.26,5.5,7.11,0.46,1.9,0.07,43.73],[2.91,1.7,7.69,0.46,2.1,0.07,0],[4.5,1.7,7.69,0.46,2.1,0.07,0],[2.91,5.5,7.69,0.46,1.9,0.07,0],[4.5,5.5,7.69,0.46,1.9,0.07,0],[5.99,1.7,7.26,0.46,2.1,0.07,-43.53],[7.14,1.7,6.17,0.46,2.1,0.07,-43.53],[5.99,5.5,7.26,0.46,1.9,0.07,-43.53],[7.14,5.5,6.17,0.46,1.9,0.07,-43.53],[-5.54,1.6,5.44,0.46,2.2,0.07,0],[-3.86,1.6,5.44,0.46,2.2,0.07,0],[-5.54,5.4,5.44,0.46,1.9,0.07,0],[-3.86,5.4,5.44,0.46,1.9,0.07,0],[-2.15,1.6,5.44,0.46,2.2,0.07,0],[-0.46,1.6,5.44,0.46,2.2,0.07,0],[-2.15,5.4,5.44,0.46,1.9,0.07,0],[-0.46,5.4,5.44,0.46,1.9,0.07,0]],
      color: '27362e',
      near: 1
    },
    { t: 'box', at: [-3,0,6.3], size: [5.5,1.15,2], color: '8a6a5c' },
    { t: 'box', at: [-3,4.55,6.3], size: [5.5,0.3,2], color: 'e9e6dc' },
    { t: 'box', at: [-3,7.75,6.3], size: [5.6,0.3,2.1], color: 'e9e6dc' },
    {
      t: 'boxes',
      at: [[-5.5,1.15,7.15,0.2,3.4,0.2],[-5.5,4.85,7.15,0.16,2.9,0.16],[-4.15,1.15,7.15,0.2,3.4,0.2],[-4.15,4.85,7.15,0.16,2.9,0.16],[-2.1,1.15,7.15,0.2,3.4,0.2],[-2.1,4.85,7.15,0.16,2.9,0.16],[-0.45,1.15,7.15,0.2,3.4,0.2],[-0.45,4.85,7.15,0.16,2.9,0.16]],
      color: 'e9e6dc'
    },
    { t: 'rods', color: 'e9e6dc', lines: [[[-5.5,5.75,7.15],[-0.45,5.75,7.15],0.06]] },
    {
      t: 'boxes',
      at: [[-5.25,4.85,7.15,0.05,0.9,0.05],[-5,4.85,7.15,0.05,0.9,0.05],[-4.75,4.85,7.15,0.05,0.9,0.05],[-4.5,4.85,7.15,0.05,0.9,0.05],[-4.25,4.85,7.15,0.05,0.9,0.05],[-4,4.85,7.15,0.05,0.9,0.05],[-3.75,4.85,7.15,0.05,0.9,0.05],[-3.5,4.85,7.15,0.05,0.9,0.05],[-3.25,4.85,7.15,0.05,0.9,0.05],[-3,4.85,7.15,0.05,0.9,0.05],[-2.75,4.85,7.15,0.05,0.9,0.05],[-2.5,4.85,7.15,0.05,0.9,0.05],[-2.25,4.85,7.15,0.05,0.9,0.05],[-2,4.85,7.15,0.05,0.9,0.05],[-1.75,4.85,7.15,0.05,0.9,0.05],[-1.5,4.85,7.15,0.05,0.9,0.05],[-1.25,4.85,7.15,0.05,0.9,0.05],[-1,4.85,7.15,0.05,0.9,0.05],[-0.75,4.85,7.15,0.05,0.9,0.05]],
      color: 'e9e6dc',
      near: 2
    },
    { t: 'door', at: [-3,5.42], y: 1.15, w: 1.6, h: 2.9, head: 'round', surround: 'arch', trim: 'e9e6dc' },
    { t: 'door', at: [-3,5.42], y: 4.85, w: 1.4, h: 2.6, head: 'round', surround: 'arch', trim: 'e9e6dc' },
    { t: 'steps', at: [-3,7.8], w: 2.6, n: 6, h: 1.15, out: 0.3 },
    { t: 'chimneys', at: [[-10.5,0.5,12.4,1.2,0.8,0],[5.6,0.5,12.4,1.2,0.8,0],[10,-4,8.6,1,0.7,0]], pots: false }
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
