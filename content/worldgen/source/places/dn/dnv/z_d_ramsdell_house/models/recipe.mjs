// Z. D. Ramsdell House: Z. D. Ramsdell House in Ceredo, West Virginia: a two-storey painted red brick house with a red metal gable roof, a broad white cornice running up the gables, tall white-framed windows and a two-storey white porch at one end of the long side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'z_d_ramsdell_house',
  title: 'Z. D. Ramsdell House',
  anchor: [-82.55423204,38.39713263],
  heading: -78.69,
  description: 'Z. D. Ramsdell House in Ceredo, West Virginia: a two-storey painted red brick house with a red metal gable roof, a broad white cornice running up the gables, tall white-framed windows and a two-storey white porch at one end of the long side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-7.52,4.96],[7.67,4.55],[7.54,-4.49],[-7.89,-4.03]]}], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'a4574d', roof: '8f3d38', trim: 'ebe8e1', base: '7a4a42', glass: '36414a', door: 'e3dfd6' },
  mat: { wall: 'brick', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 7,
      floors: 2,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'classical',
      corniceColor: 'ebe8e1',
      roof: { type: 'gable', pitch: 26, dir: 0, over: 0.45, gableColor: 'a4574d', verge: 'board' }
    }
  ],
  parts: [
    {
      t: 'window',
      at: [-2.7,4.87],
      deg: -1.51,
      y: 4.3,
      w: 1.05,
      h: 1.85,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'ebe8e1',
      trim: 'ebe8e1'
    },
    {
      t: 'window',
      at: [-0.2,4.81],
      deg: -1.51,
      y: 4.3,
      w: 1.05,
      h: 1.85,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'ebe8e1',
      trim: 'ebe8e1'
    },
    {
      t: 'window',
      at: [2.5,4.74],
      deg: -1.51,
      y: 4.3,
      w: 1.05,
      h: 1.85,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'ebe8e1',
      trim: 'ebe8e1'
    },
    {
      t: 'window',
      at: [5.4,4.66],
      deg: -1.51,
      y: 4.3,
      w: 1.05,
      h: 1.85,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'ebe8e1',
      trim: 'ebe8e1'
    },
    {
      t: 'window',
      at: [-2.7,4.87],
      deg: -1.51,
      y: 1.15,
      w: 1.05,
      h: 2.05,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'ebe8e1',
      trim: 'ebe8e1'
    },
    {
      t: 'window',
      at: [-0.2,4.81],
      deg: -1.51,
      y: 1.15,
      w: 1.05,
      h: 2.05,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'ebe8e1',
      trim: 'ebe8e1'
    },
    {
      t: 'window',
      at: [5.4,4.66],
      deg: -1.51,
      y: 1.15,
      w: 1.05,
      h: 2.05,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'ebe8e1',
      trim: 'ebe8e1'
    },
    { t: 'door', at: [-5.9,5], deg: -1.51, y: 0.5, w: 1.1, h: 2.4, color: 'e3dfd6' },
    {
      t: 'window',
      at: [-5.9,4.96],
      deg: -1.51,
      y: 4,
      w: 1,
      h: 2,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'ebe8e1',
      trim: 'ebe8e1'
    },
    { t: 'box', at: [-5.73,0.23,5.8], size: [3.45,0.22,1.7], color: 'ebe8e1', deg: -1.51 },
    { t: 'turned', at: [-7.26,6.55], layers: [[0.45,0.13],[3.45,0.1105]], color: 'ebe8e1', n: 8 },
    { t: 'turned', at: [-5.66,6.51], layers: [[0.45,0.13],[3.45,0.1105]], color: 'ebe8e1', n: 8 },
    { t: 'turned', at: [-4.16,6.47], layers: [[0.45,0.13],[3.45,0.1105]], color: 'ebe8e1', n: 8 },
    { t: 'box', at: [-5.73,3.45,5.8], size: [3.45,0.32,1.7], color: 'ebe8e1', deg: -1.51 },
    { t: 'box', at: [-5.73,3.73,5.8], size: [3.45,0.22,1.7], color: 'ebe8e1', deg: -1.51 },
    { t: 'turned', at: [-7.26,6.55], layers: [[3.95,0.13],[6.45,0.1105]], color: 'ebe8e1', n: 8 },
    { t: 'turned', at: [-5.66,6.51], layers: [[3.95,0.13],[6.45,0.1105]], color: 'ebe8e1', n: 8 },
    { t: 'turned', at: [-4.16,6.47], layers: [[3.95,0.13],[6.45,0.1105]], color: 'ebe8e1', n: 8 },
    {
      t: 'rods',
      color: 'ebe8e1',
      lines: [
        [[-7.26,4.9,6.55],[-5.66,4.9,6.51],0.06],
        [[-7.26,4.09,6.55],[-5.66,4.09,6.51],0.04],
        [[-5.66,4.9,6.51],[-4.16,4.9,6.47],0.06],
        [[-5.66,4.09,6.51],[-4.16,4.09,6.47],0.04],
        [[-7.3,4.9,5.04],[-7.26,4.9,6.55],0.06],
        [[-7.3,4.09,5.04],[-7.26,4.09,6.55],0.04],
        [[-4.16,4.9,6.47],[-4.2,4.9,4.96],0.06],
        [[-4.16,4.09,6.47],[-4.2,4.09,4.96],0.04]
      ],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ebe8e1',
      at: [[-6.94,4.09,6.54,0.05,0.82,0.05,-1.51],[-6.62,4.09,6.53,0.05,0.82,0.05,-1.51],[-6.3,4.09,6.53,0.05,0.82,0.05,-1.51],[-5.98,4.09,6.52,0.05,0.82,0.05,-1.51],[-5.36,4.09,6.5,0.05,0.82,0.05,-1.51],[-5.06,4.09,6.49,0.05,0.82,0.05,-1.51],[-4.76,4.09,6.49,0.05,0.82,0.05,-1.51],[-4.46,4.09,6.48,0.05,0.82,0.05,-1.51],[-7.29,4.09,5.34,0.05,0.82,0.05,-1.51],[-7.28,4.09,5.64,0.05,0.82,0.05,-1.51],[-7.28,4.09,5.95,0.05,0.82,0.05,-1.51],[-7.27,4.09,6.25,0.05,0.82,0.05,-1.51],[-4.17,4.09,6.17,0.05,0.82,0.05,-1.51],[-4.18,4.09,5.87,0.05,0.82,0.05,-1.51],[-4.18,4.09,5.56,0.05,0.82,0.05,-1.51],[-4.19,4.09,5.26,0.05,0.82,0.05,-1.51]],
      near: 2
    },
    { t: 'box', at: [-5.73,6.45,5.8], size: [3.45,0.32,1.7], color: 'ebe8e1', deg: -1.51 },
    { t: 'box', at: [-5.73,6.77,5.9], size: [3.85,0.14,1.9], color: '8f3d38', deg: -1.51 },
    {
      t: 'window',
      at: [7.66,2.8],
      deg: -91.26,
      y: 4.3,
      w: 1.05,
      h: 1.85,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'ebe8e1',
      trim: 'ebe8e1'
    },
    {
      t: 'window',
      at: [7.54,-2.7],
      deg: -91.26,
      y: 4.3,
      w: 1.05,
      h: 1.85,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'ebe8e1',
      trim: 'ebe8e1'
    },
    {
      t: 'window',
      at: [7.66,2.8],
      deg: -91.26,
      y: 1.15,
      w: 1.05,
      h: 2.05,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'ebe8e1',
      trim: 'ebe8e1'
    },
    {
      t: 'window',
      at: [7.54,-2.7],
      deg: -91.26,
      y: 1.15,
      w: 1.05,
      h: 2.05,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'ebe8e1',
      trim: 'ebe8e1'
    },
    { t: 'door', at: [7.64,0.05], deg: -91.26, y: 0.8, w: 1.2, h: 2.5, color: 'e3dfd6' },
    { t: 'steps', at: [8.3,0.04], deg: -91.26, w: 2.2, n: 5, h: 0.8, out: 0.4, color: '9a948a' },
    {
      t: 'window',
      at: [7.6,0.05],
      deg: -91.26,
      y: 4.3,
      w: 1.05,
      h: 1.85,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'ebe8e1',
      trim: 'ebe8e1'
    },
    {
      t: 'window',
      at: [4.5,-4.4],
      deg: 178.14,
      y: 4.3,
      w: 1.05,
      h: 1.85,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'ebe8e1',
      trim: 'ebe8e1'
    },
    {
      t: 'window',
      at: [-0.1,-4.25],
      deg: 178.14,
      y: 4.3,
      w: 1.05,
      h: 1.85,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'ebe8e1',
      trim: 'ebe8e1'
    },
    {
      t: 'window',
      at: [-4.69,-4.1],
      deg: 178.14,
      y: 4.3,
      w: 1.05,
      h: 1.85,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'ebe8e1',
      trim: 'ebe8e1'
    },
    {
      t: 'window',
      at: [4.5,-4.4],
      deg: 178.14,
      y: 1.15,
      w: 1.05,
      h: 2.05,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'ebe8e1',
      trim: 'ebe8e1'
    },
    {
      t: 'window',
      at: [-0.1,-4.25],
      deg: 178.14,
      y: 1.15,
      w: 1.05,
      h: 2.05,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'ebe8e1',
      trim: 'ebe8e1'
    },
    {
      t: 'window',
      at: [-4.69,-4.1],
      deg: 178.14,
      y: 1.15,
      w: 1.05,
      h: 2.05,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'ebe8e1',
      trim: 'ebe8e1'
    },
    { t: 'flag', at: [8.8,6.2], y: 0, h: 8 }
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
