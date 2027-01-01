// Transfer House (Decatur, Illinois): Decatur Transfer House in Central Park, the streetcar shelter of 1896: an octagonal pale stone pavilion with wide round-arched windows under a broad red metal roof, and on top an open octagonal bandstand with a red ribbed dome and finial.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'transfer_house_decatur_illinois',
  title: 'Transfer House (Decatur, Illinois)',
  anchor: [-88.95342285,39.84257636],
  heading: 0,
  description: 'Decatur Transfer House in Central Park, the streetcar shelter of 1896: an octagonal pale stone pavilion with wide round-arched windows under a broad red metal roof, and on top an open octagonal bandstand with a red ribbed dome and finial.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'b4a991', roof: '9c2f33', trim: 'e2ddcf', base: '8f8674', glass: '303a42', door: '6a4a3a' },
  mat: { wall: 'stone_limestone', roof: 'metal_painted' },
  masses: [
    {
      of: { circle: [0,0,7.1437885219298,8,22.5] },
      h: 4.7,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.15 },
      cornice: 'simple',
      corniceColor: 'e2ddcf',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'window',
      at: [0,6.6],
      deg: 0,
      y: 0.2,
      w: 3,
      h: 3.6,
      head: 'round',
      surround: 'arch',
      trim: 'cfc6b0',
      lights: [4,5],
      frame: '6a4a3a'
    },
    { t: 'door', at: [0,6.74], deg: 0, y: 0.15, w: 1.3, h: 2.5, color: '6a4a3a', surround: 'none' },
    { t: 'box', at: [-2.73,0,6.6], size: [0.7,4.6,0.7], color: 'a89d86', deg: 22.5 },
    {
      t: 'window',
      at: [4.67,4.67],
      deg: -45,
      y: 1,
      w: 3.2,
      h: 2.8,
      head: 'round',
      surround: 'arch',
      trim: 'cfc6b0',
      lights: [4,3],
      frame: '6a4a3a'
    },
    { t: 'box', at: [2.73,0,6.6], size: [0.7,4.6,0.7], color: 'a89d86', deg: -22.5 },
    {
      t: 'window',
      at: [6.6,0],
      deg: -90,
      y: 1,
      w: 3.2,
      h: 2.8,
      head: 'round',
      surround: 'arch',
      trim: 'cfc6b0',
      lights: [4,3],
      frame: '6a4a3a'
    },
    { t: 'box', at: [6.6,0,2.73], size: [0.7,4.6,0.7], color: 'a89d86', deg: -67.5 },
    {
      t: 'window',
      at: [4.67,-4.67],
      deg: -135,
      y: 1,
      w: 3.2,
      h: 2.8,
      head: 'round',
      surround: 'arch',
      trim: 'cfc6b0',
      lights: [4,3],
      frame: '6a4a3a'
    },
    { t: 'box', at: [6.6,0,-2.73], size: [0.7,4.6,0.7], color: 'a89d86', deg: -112.5 },
    {
      t: 'window',
      at: [0,-6.6],
      deg: 180,
      y: 1,
      w: 3.2,
      h: 2.8,
      head: 'round',
      surround: 'arch',
      trim: 'cfc6b0',
      lights: [4,3],
      frame: '6a4a3a'
    },
    { t: 'box', at: [2.73,0,-6.6], size: [0.7,4.6,0.7], color: 'a89d86', deg: 202.5 },
    {
      t: 'window',
      at: [-4.67,-4.67],
      deg: 135,
      y: 1,
      w: 3.2,
      h: 2.8,
      head: 'round',
      surround: 'arch',
      trim: 'cfc6b0',
      lights: [4,3],
      frame: '6a4a3a'
    },
    { t: 'box', at: [-2.73,0,-6.6], size: [0.7,4.6,0.7], color: 'a89d86', deg: 157.5 },
    {
      t: 'window',
      at: [-6.6,0],
      deg: 90,
      y: 1,
      w: 3.2,
      h: 2.8,
      head: 'round',
      surround: 'arch',
      trim: 'cfc6b0',
      lights: [4,3],
      frame: '6a4a3a'
    },
    { t: 'box', at: [-6.6,0,-2.73], size: [0.7,4.6,0.7], color: 'a89d86', deg: 112.5 },
    {
      t: 'window',
      at: [-4.67,4.67],
      deg: 45,
      y: 1,
      w: 3.2,
      h: 2.8,
      head: 'round',
      surround: 'arch',
      trim: 'cfc6b0',
      lights: [4,3],
      frame: '6a4a3a'
    },
    { t: 'box', at: [-6.6,0,2.73], size: [0.7,4.6,0.7], color: 'a89d86', deg: 67.5 },
    { t: 'turned', at: [0,0], layers: [[4.55,6.9],[4.75,9.55],[5,9.6]], color: 'd9d3c2', n: 8, deg: 22.5 },
    {
      t: 'turned',
      at: [0,0],
      layers: [[5,9.62],[5.5,8.2],[6.3,6.4],[6.95,5.2],[7.05,4.6]],
      color: '9c2f33',
      n: 8,
      slot: 'roof',
      deg: 22.5,
      capBottom: false
    },
    { t: 'turned', at: [0,0], layers: [[6.7,4.4],[7,4.4]], color: 'e2ddcf', n: 8, deg: 22.5 },
    { t: 'turned', at: [1.47,3.56], layers: [[7,0.17],[9.4,0.14]], color: 'e2ddcf', n: 8 },
    {
      t: 'rods',
      color: 'e2ddcf',
      near: 1,
      lines: [
        [[1.4733312146055957,7.95,3.556936200168454],[3.556936200168454,7.95,1.473331214605596],0.07],
        [[1.4733312146055957,7.05,3.556936200168454],[3.556936200168454,7.95,1.473331214605596],0.035],
        [[1.4733312146055957,7.95,3.556936200168454],[3.556936200168454,7.05,1.473331214605596],0.035],
        [[1.4733312146055957,9.2,3.556936200168454],[3.556936200168454,9.2,1.473331214605596],0.14]
      ]
    },
    { t: 'turned', at: [3.56,1.47], layers: [[7,0.17],[9.4,0.14]], color: 'e2ddcf', n: 8 },
    {
      t: 'rods',
      color: 'e2ddcf',
      near: 1,
      lines: [
        [[3.556936200168454,7.95,1.473331214605596],[3.556936200168454,7.95,-1.4733312146055955],0.07],
        [[3.556936200168454,7.05,1.473331214605596],[3.556936200168454,7.95,-1.4733312146055955],0.035],
        [[3.556936200168454,7.95,1.473331214605596],[3.556936200168454,7.05,-1.4733312146055955],0.035],
        [[3.556936200168454,9.2,1.473331214605596],[3.556936200168454,9.2,-1.4733312146055955],0.14]
      ]
    },
    { t: 'turned', at: [3.56,-1.47], layers: [[7,0.17],[9.4,0.14]], color: 'e2ddcf', n: 8 },
    {
      t: 'rods',
      color: 'e2ddcf',
      near: 1,
      lines: [
        [[3.556936200168454,7.95,-1.4733312146055955],[1.4733312146055961,7.95,-3.556936200168454],0.07],
        [[3.556936200168454,7.05,-1.4733312146055955],[1.4733312146055961,7.95,-3.556936200168454],0.035],
        [[3.556936200168454,7.95,-1.4733312146055955],[1.4733312146055961,7.05,-3.556936200168454],0.035],
        [[3.556936200168454,9.2,-1.4733312146055955],[1.4733312146055961,9.2,-3.556936200168454],0.14]
      ]
    },
    { t: 'turned', at: [1.47,-3.56], layers: [[7,0.17],[9.4,0.14]], color: 'e2ddcf', n: 8 },
    {
      t: 'rods',
      color: 'e2ddcf',
      near: 1,
      lines: [
        [[1.4733312146055961,7.95,-3.556936200168454],[-1.4733312146055952,7.95,-3.5569362001684546],0.07],
        [[1.4733312146055961,7.05,-3.556936200168454],[-1.4733312146055952,7.95,-3.5569362001684546],0.035],
        [[1.4733312146055961,7.95,-3.556936200168454],[-1.4733312146055952,7.05,-3.5569362001684546],0.035],
        [[1.4733312146055961,9.2,-3.556936200168454],[-1.4733312146055952,9.2,-3.5569362001684546],0.14]
      ]
    },
    { t: 'turned', at: [-1.47,-3.56], layers: [[7,0.17],[9.4,0.14]], color: 'e2ddcf', n: 8 },
    {
      t: 'rods',
      color: 'e2ddcf',
      near: 1,
      lines: [
        [[-1.4733312146055952,7.95,-3.5569362001684546],[-3.5569362001684532,7.95,-1.473331214605598],0.07],
        [[-1.4733312146055952,7.05,-3.5569362001684546],[-3.5569362001684532,7.95,-1.473331214605598],0.035],
        [[-1.4733312146055952,7.95,-3.5569362001684546],[-3.5569362001684532,7.05,-1.473331214605598],0.035],
        [[-1.4733312146055952,9.2,-3.5569362001684546],[-3.5569362001684532,9.2,-1.473331214605598],0.14]
      ]
    },
    { t: 'turned', at: [-3.56,-1.47], layers: [[7,0.17],[9.4,0.14]], color: 'e2ddcf', n: 8 },
    {
      t: 'rods',
      color: 'e2ddcf',
      near: 1,
      lines: [
        [[-3.5569362001684532,7.95,-1.473331214605598],[-3.556936200168455,7.95,1.4733312146055932],0.07],
        [[-3.5569362001684532,7.05,-1.473331214605598],[-3.556936200168455,7.95,1.4733312146055932],0.035],
        [[-3.5569362001684532,7.95,-1.473331214605598],[-3.556936200168455,7.05,1.4733312146055932],0.035],
        [[-3.5569362001684532,9.2,-1.473331214605598],[-3.556936200168455,9.2,1.4733312146055932],0.14]
      ]
    },
    { t: 'turned', at: [-3.56,1.47], layers: [[7,0.17],[9.4,0.14]], color: 'e2ddcf', n: 8 },
    {
      t: 'rods',
      color: 'e2ddcf',
      near: 1,
      lines: [
        [[-3.5569362001684537,7.95,1.4733312146055966],[-1.4733312146055948,7.95,3.5569362001684546],0.07],
        [[-3.5569362001684537,7.05,1.4733312146055966],[-1.4733312146055948,7.95,3.5569362001684546],0.035],
        [[-3.5569362001684537,7.95,1.4733312146055966],[-1.4733312146055948,7.05,3.5569362001684546],0.035],
        [[-3.5569362001684537,9.2,1.4733312146055966],[-1.4733312146055948,9.2,3.5569362001684546],0.14]
      ]
    },
    { t: 'turned', at: [-1.47,3.56], layers: [[7,0.17],[9.4,0.14]], color: 'e2ddcf', n: 8 },
    {
      t: 'rods',
      color: 'e2ddcf',
      near: 1,
      lines: [
        [[-1.4733312146055981,7.95,3.5569362001684532],[1.473331214605593,7.95,3.5569362001684555],0.07],
        [[-1.4733312146055981,7.05,3.5569362001684532],[1.473331214605593,7.95,3.5569362001684555],0.035],
        [[-1.4733312146055981,7.95,3.5569362001684532],[1.473331214605593,7.05,3.5569362001684555],0.035],
        [[-1.4733312146055981,9.2,3.5569362001684532],[1.473331214605593,9.2,3.5569362001684555],0.14]
      ]
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[9.35,4.3],[9.55,4.7],[9.75,4.4]],
      color: '9c2f33',
      n: 8,
      slot: 'roof',
      deg: 22.5
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[9.75,3.5],[10.5,3.4],[11.3,2.9],[12,2],[12.45,0.9],[12.6,0.55]],
      color: '9c2f33',
      n: 16,
      slot: 'roof'
    },
    { t: 'turned', at: [0,0], layers: [[12.6,0.55],[13.25,0.55]], color: 'e2ddcf', n: 8 },
    { t: 'turned', at: [0,0], layers: [[13.25,0.75],[13.6,0.55],[13.85,0.12]], color: '9c2f33', n: 8, slot: 'roof' },
    { t: 'turned', at: [0,0], layers: [[13.85,0.12],[14.3,0.22],[14.5,0.04],[15.2,0.03]], color: '5a5248', n: 8 }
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
