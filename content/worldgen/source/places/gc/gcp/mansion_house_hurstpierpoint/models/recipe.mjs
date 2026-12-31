// Mansion House, Hurstpierpoint: Mansion House in Hurstpierpoint, West Sussex, a timber-framed house behind a Georgian front: two storeys of brown-pink brick over a basement, five sash windows wide, white quoins at both ends, white bands below each row and under a brick parapet, and a white doorcase in the middle.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mansion_house_hurstpierpoint',
  title: 'Mansion House, Hurstpierpoint',
  anchor: [-0.17708027,50.93297947],
  heading: -62.103,
  description: 'Mansion House in Hurstpierpoint, West Sussex, a timber-framed house behind a Georgian front: two storeys of brown-pink brick over a basement, five sash windows wide, white quoins at both ends, white bands below each row and under a brick parapet, and a white doorcase in the middle.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: '9a7560', roof: '6a5248', trim: 'e9e6dd', base: '7c5e4c', glass: '333c44', door: '22332e' },
  mat: { wall: 'brick', roof: 'tile_flat' },
  masses: [
    {
      of: { ring: [[13.8,3.9],[13.4,-10.9],[4,-11],[4,4.1]] },
      h: 9.4,
      floors: 2,
      face: 'blank',
      faces: {  },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.35, coping: '8d6a58' }
    },
    {
      of: { ring: [[4.2,9.4],[4.2,-11],[-5.7,-11.2],[-6.8,-1.6],[-14,-0.8],[-13.2,7.3],[-9.8,6.8],[-6.3,11.1]] },
      y: 0.02,
      h: 6.4,
      floors: 2,
      face: { style: 'georgian', bay: 3.2, w: 1, h: 0.55, frame: 'e9e6dd' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 40, over: 0.35 }
    }
  ],
  parts: [
    {
      t: 'window',
      at: [13.75,2.2],
      deg: -91.55,
      y: 5.45,
      w: 1.25,
      h: 2.15,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6dd',
      trim: '8d5848'
    },
    {
      t: 'window',
      at: [13.68,-0.65],
      deg: -91.55,
      y: 5.45,
      w: 1.25,
      h: 2.15,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6dd',
      trim: '8d5848'
    },
    {
      t: 'window',
      at: [13.6,-3.5],
      deg: -91.55,
      y: 5.45,
      w: 1.25,
      h: 2.15,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6dd',
      trim: '8d5848'
    },
    {
      t: 'window',
      at: [13.52,-6.35],
      deg: -91.55,
      y: 5.45,
      w: 1.25,
      h: 2.15,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6dd',
      trim: '8d5848'
    },
    {
      t: 'window',
      at: [13.45,-9.2],
      deg: -91.55,
      y: 5.45,
      w: 1.25,
      h: 2.15,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6dd',
      trim: '8d5848'
    },
    {
      t: 'window',
      at: [13.75,2.2],
      deg: -91.55,
      y: 1.85,
      w: 1.25,
      h: 2.2,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6dd',
      trim: '8d5848'
    },
    {
      t: 'window',
      at: [13.68,-0.65],
      deg: -91.55,
      y: 1.85,
      w: 1.25,
      h: 2.2,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6dd',
      trim: '8d5848'
    },
    {
      t: 'window',
      at: [13.52,-6.35],
      deg: -91.55,
      y: 1.85,
      w: 1.25,
      h: 2.2,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6dd',
      trim: '8d5848'
    },
    {
      t: 'window',
      at: [13.45,-9.2],
      deg: -91.55,
      y: 1.85,
      w: 1.25,
      h: 2.2,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6dd',
      trim: '8d5848'
    },
    {
      t: 'window',
      at: [13.75,2.2],
      deg: -91.55,
      y: 0.2,
      w: 1.2,
      h: 0.7,
      head: 'flat',
      surround: 'none',
      lights: [4,2],
      frame: '3a3a38',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [13.68,-0.65],
      deg: -91.55,
      y: 0.2,
      w: 1.2,
      h: 0.7,
      head: 'flat',
      surround: 'none',
      lights: [4,2],
      frame: '3a3a38',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [13.52,-6.35],
      deg: -91.55,
      y: 0.2,
      w: 1.2,
      h: 0.7,
      head: 'flat',
      surround: 'none',
      lights: [4,2],
      frame: '3a3a38',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [13.45,-9.2],
      deg: -91.55,
      y: 0.2,
      w: 1.2,
      h: 0.7,
      head: 'flat',
      surround: 'none',
      lights: [4,2],
      frame: '3a3a38',
      trim: 'd8d2c4'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e9e6dd',
      at: [[13.85,0.15,3.6,0.72,0.42,0.14,-91.55],[13.85,0.67,3.6,0.45,0.42,0.14,-91.55],[13.85,1.19,3.6,0.72,0.42,0.14,-91.55],[13.85,1.71,3.6,0.45,0.42,0.14,-91.55],[13.85,2.23,3.6,0.72,0.42,0.14,-91.55],[13.85,2.75,3.6,0.45,0.42,0.14,-91.55],[13.85,3.27,3.6,0.72,0.42,0.14,-91.55],[13.85,3.79,3.6,0.45,0.42,0.14,-91.55],[13.85,4.31,3.6,0.72,0.42,0.14,-91.55],[13.85,4.83,3.6,0.45,0.42,0.14,-91.55],[13.85,5.35,3.6,0.72,0.42,0.14,-91.55],[13.85,5.87,3.6,0.45,0.42,0.14,-91.55],[13.85,6.39,3.6,0.72,0.42,0.14,-91.55],[13.85,6.91,3.6,0.45,0.42,0.14,-91.55],[13.85,7.43,3.6,0.72,0.42,0.14,-91.55],[13.85,7.95,3.6,0.45,0.42,0.14,-91.55],[13.85,8.47,3.6,0.72,0.42,0.14,-91.55],[13.47,0.15,-10.6,0.72,0.42,0.14,-91.55],[13.47,0.67,-10.6,0.45,0.42,0.14,-91.55],[13.47,1.19,-10.6,0.72,0.42,0.14,-91.55],[13.47,1.71,-10.6,0.45,0.42,0.14,-91.55],[13.47,2.23,-10.6,0.72,0.42,0.14,-91.55],[13.47,2.75,-10.6,0.45,0.42,0.14,-91.55],[13.47,3.27,-10.6,0.72,0.42,0.14,-91.55],[13.47,3.79,-10.6,0.45,0.42,0.14,-91.55],[13.47,4.31,-10.6,0.72,0.42,0.14,-91.55],[13.47,4.83,-10.6,0.45,0.42,0.14,-91.55],[13.47,5.35,-10.6,0.72,0.42,0.14,-91.55],[13.47,5.87,-10.6,0.45,0.42,0.14,-91.55],[13.47,6.39,-10.6,0.72,0.42,0.14,-91.55],[13.47,6.91,-10.6,0.45,0.42,0.14,-91.55],[13.47,7.43,-10.6,0.72,0.42,0.14,-91.55],[13.47,7.95,-10.6,0.45,0.42,0.14,-91.55],[13.47,8.47,-10.6,0.72,0.42,0.14,-91.55]],
      near: 1
    },
    { t: 'box', at: [13.66,1.45,-3.5], size: [14.61,0.18,0.12], color: 'e9e6dd', deg: -91.55 },
    { t: 'box', at: [13.7,4.75,-3.5], size: [14.61,0.3,0.2], color: 'e9e6dd', deg: -91.55 },
    { t: 'box', at: [13.77,8.1,-3.5], size: [14.61,0.38,0.34], color: 'e9e6dd', deg: -91.55 },
    { t: 'box', at: [13.74,1,-2.5], size: [0.34,3,0.2], color: 'e9e6dd', deg: -91.55 },
    { t: 'box', at: [13.68,1,-4.5], size: [0.34,3,0.2], color: 'e9e6dd', deg: -91.55 },
    { t: 'box', at: [13.85,4,-3.5], size: [2.75,0.42,0.55], color: 'e9e6dd', deg: -91.55 },
    { t: 'box', at: [13.64,1,-3.5], size: [1.6,3,0.07], color: 'e9e6dd', deg: -91.55 },
    { t: 'door', at: [13.7,-3.5], deg: -91.55, y: 1.05, w: 1.15, h: 2.45, color: '22332e', surround: 'none' },
    { t: 'steps', at: [14.25,-3.51], deg: -91.55, w: 2, n: 5, h: 1, out: 0.2, color: 'a8a296' },
    {
      t: 'window',
      at: [10.8,-10.93],
      deg: -179.39,
      y: 5.45,
      w: 1.1,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6dd',
      trim: '8d5848'
    },
    {
      t: 'window',
      at: [6.6,-10.97],
      deg: -179.39,
      y: 5.45,
      w: 1.1,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6dd',
      trim: '8d5848'
    },
    {
      t: 'window',
      at: [10.8,-10.93],
      deg: -179.39,
      y: 1.85,
      w: 1.1,
      h: 2,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6dd',
      trim: '8d5848'
    },
    {
      t: 'window',
      at: [6.6,-10.97],
      deg: -179.39,
      y: 1.85,
      w: 1.1,
      h: 2,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e9e6dd',
      trim: '8d5848'
    },
    { t: 'wall', path: [[13.3,-11],[13,-15.2]], thick: 0.45, h: 3.4, near: 1 },
    { t: 'chimneys', at: [[6,-10.3,12,1.6,0.8,0],[-2,0,11.4,1.3,0.8,0]], color: '8d5c48', pots: false }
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
