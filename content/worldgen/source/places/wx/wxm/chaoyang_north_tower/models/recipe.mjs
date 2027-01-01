// Chaoyang North Tower: The North Pagoda of Chaoyang: a square brick pagoda on a broad platform, with a tall first storey carved with a seated Buddha and attendants on each face, thirteen close-set eaves above it and a green glazed finial.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chaoyang_north_tower',
  title: 'Chaoyang North Tower',
  anchor: [120.45646094,41.57914491],
  heading: 0,
  description: 'The North Pagoda of Chaoyang: a square brick pagoda on a broad platform, with a tall first storey carved with a seated Buddha and attendants on each face, thirteen close-set eaves above it and a green glazed finial.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8c7a63', trim: 'a08c70', roof: '5e564c', base: '7d705e', glass: '2a221a', door: '3c241a' },
  mat: { wall: 'brick', roof: 'tile_ceramic', base: 'brick' },
  masses: [
    { of: { rect: [0,0,25,25,0] }, h: 2.2, slot: 'base', face: 'blank', roof: { type: 'flat' } },
    { of: { rect: [0,0,22,22,0] }, y: 2.2, h: 2, slot: 'base', face: 'blank', base: false, roof: { type: 'flat' } },
    {
      of: { rect: [0,0,16.6,16.6,0] },
      y: 4.2,
      h: 1.6,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,15.2,15.2,0] },
      y: 5.8,
      h: 1.8,
      face: 'blank',
      color: '6f6152',
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat' }
    },
    { of: { rect: [0,0,13,13,0] }, y: 7.6, h: 9.6, face: 'blank', base: false, roof: { type: 'none' } },
    {
      of: { rect: [0,0,14.2,14.2,0] },
      y: 17.2,
      h: 0.55,
      face: 'blank',
      slot: 'trim',
      base: false,
      roof: { type: 'none' }
    },
    {
      of: { rect: [0,0,13.6,13.6,0] },
      y: 17.75,
      h: 0.3,
      face: 'blank',
      base: false,
      roof: { type: 'hip', rise: 0.75, over: 0.7 }
    },
    { of: { rect: [0,0,10.5,10.5,0] }, y: 18.6, h: 0.75, face: 'blank', base: false, roof: { type: 'none' } },
    {
      of: { rect: [0,0,11.4,11.4,0] },
      y: 19.35,
      h: 0.22,
      face: 'blank',
      slot: 'trim',
      base: false,
      roof: { type: 'hip', rise: 0.55, over: 0.65, color: '5e564c', cap: '6a6054' }
    },
    { of: { rect: [0,0,10.08,10.08,0] }, y: 20.1, h: 0.8, face: 'blank', base: false, roof: { type: 'none' } },
    {
      of: { rect: [0,0,10.98,10.98,0] },
      y: 20.9,
      h: 0.22,
      face: 'blank',
      slot: 'trim',
      base: false,
      roof: { type: 'hip', rise: 0.6, over: 0.65, color: '5e564c', cap: '6a6054' }
    },
    { of: { rect: [0,0,9.66,9.66,0] }, y: 21.7, h: 0.79, face: 'blank', base: false, roof: { type: 'none' } },
    {
      of: { rect: [0,0,10.56,10.56,0] },
      y: 22.49,
      h: 0.22,
      face: 'blank',
      slot: 'trim',
      base: false,
      roof: { type: 'hip', rise: 0.59, over: 0.65, color: '5e564c', cap: '6a6054' }
    },
    { of: { rect: [0,0,9.24,9.24,0] }, y: 23.28, h: 0.78, face: 'blank', base: false, roof: { type: 'none' } },
    {
      of: { rect: [0,0,10.14,10.14,0] },
      y: 24.06,
      h: 0.22,
      face: 'blank',
      slot: 'trim',
      base: false,
      roof: { type: 'hip', rise: 0.58, over: 0.65, color: '5e564c', cap: '6a6054' }
    },
    { of: { rect: [0,0,8.82,8.82,0] }, y: 24.84, h: 0.77, face: 'blank', base: false, roof: { type: 'none' } },
    {
      of: { rect: [0,0,9.72,9.72,0] },
      y: 25.61,
      h: 0.22,
      face: 'blank',
      slot: 'trim',
      base: false,
      roof: { type: 'hip', rise: 0.57, over: 0.65, color: '5e564c', cap: '6a6054' }
    },
    { of: { rect: [0,0,8.4,8.4,0] }, y: 26.38, h: 0.76, face: 'blank', base: false, roof: { type: 'none' } },
    {
      of: { rect: [0,0,9.3,9.3,0] },
      y: 27.14,
      h: 0.22,
      face: 'blank',
      slot: 'trim',
      base: false,
      roof: { type: 'hip', rise: 0.56, over: 0.65, color: '5e564c', cap: '6a6054' }
    },
    { of: { rect: [0,0,7.98,7.98,0] }, y: 27.9, h: 0.75, face: 'blank', base: false, roof: { type: 'none' } },
    {
      of: { rect: [0,0,8.88,8.88,0] },
      y: 28.65,
      h: 0.22,
      face: 'blank',
      slot: 'trim',
      base: false,
      roof: { type: 'hip', rise: 0.55, over: 0.65, color: '5e564c', cap: '6a6054' }
    },
    { of: { rect: [0,0,7.56,7.56,0] }, y: 29.4, h: 0.74, face: 'blank', base: false, roof: { type: 'none' } },
    {
      of: { rect: [0,0,8.46,8.46,0] },
      y: 30.14,
      h: 0.22,
      face: 'blank',
      slot: 'trim',
      base: false,
      roof: { type: 'hip', rise: 0.54, over: 0.65, color: '5e564c', cap: '6a6054' }
    },
    { of: { rect: [0,0,7.14,7.14,0] }, y: 30.88, h: 0.73, face: 'blank', base: false, roof: { type: 'none' } },
    {
      of: { rect: [0,0,8.04,8.04,0] },
      y: 31.61,
      h: 0.22,
      face: 'blank',
      slot: 'trim',
      base: false,
      roof: { type: 'hip', rise: 0.53, over: 0.65, color: '5e564c', cap: '6a6054' }
    },
    { of: { rect: [0,0,6.72,6.72,0] }, y: 32.34, h: 0.72, face: 'blank', base: false, roof: { type: 'none' } },
    {
      of: { rect: [0,0,7.62,7.62,0] },
      y: 33.06,
      h: 0.22,
      face: 'blank',
      slot: 'trim',
      base: false,
      roof: { type: 'hip', rise: 0.52, over: 0.65, color: '5e564c', cap: '6a6054' }
    },
    { of: { rect: [0,0,6.3,6.3,0] }, y: 33.78, h: 0.71, face: 'blank', base: false, roof: { type: 'none' } },
    {
      of: { rect: [0,0,7.2,7.2,0] },
      y: 34.49,
      h: 0.22,
      face: 'blank',
      slot: 'trim',
      base: false,
      roof: { type: 'hip', rise: 0.51, over: 0.65, color: '5e564c', cap: '6a6054' }
    },
    { of: { rect: [0,0,5.88,5.88,0] }, y: 35.2, h: 0.7, face: 'blank', base: false, roof: { type: 'none' } },
    {
      of: { rect: [0,0,6.78,6.78,0] },
      y: 35.9,
      h: 0.22,
      face: 'blank',
      slot: 'trim',
      base: false,
      roof: { type: 'hip', rise: 0.5, over: 0.65, color: '5e564c', cap: '6a6054' }
    },
    { of: { rect: [0,0,5.46,5.46,0] }, y: 36.6, h: 0.69, face: 'blank', base: false, roof: { type: 'none' } },
    {
      of: { rect: [0,0,6.36,6.36,0] },
      y: 37.29,
      h: 0.22,
      face: 'blank',
      slot: 'trim',
      base: false,
      roof: { type: 'hip', rise: 0.49, over: 0.65, color: '5e564c', cap: '6a6054' }
    }
  ],
  parts: [
    {
      near: 1,
      t: 'sculpt',
      at: [0,6.62],
      y: 11.4,
      deg: 0,
      h: 3.9,
      tall: 1,
      color: 'ab9678',
      shapes: [
        { ball: [0,0.55,-0.12], r: [0.46,0.52,0.07] },
        { box: [0,0.08,0.06], size: [0.8,0.16,0.2], round: 0.05 },
        { ball: [0,0.26,0.08], r: [0.34,0.12,0.13] },
        { limb: [[0,0.26,0.06,0.17],[0,0.56,0.05,0.14]] },
        { ball: [0,0.77,0.07], r: 0.11 },
        { ball: [0,0.89,0.06], r: 0.055 }
      ]
    },
    {
      near: 1,
      t: 'statue',
      at: [-3.5,6.75],
      y: 9.2,
      deg: 0,
      h: 2.7,
      pose: 'stand',
      arms: 'pray',
      wear: 'robe',
      halo: true,
      pedestal: [0.5,0.9],
      stone: 'a08c70',
      color: 'a8947a',
      detail: 0.5
    },
    {
      near: 1,
      t: 'statue',
      at: [3.5,6.75],
      y: 9.2,
      deg: 0,
      h: 2.7,
      pose: 'stand',
      arms: 'pray',
      wear: 'robe',
      halo: true,
      pedestal: [0.5,0.9],
      stone: 'a08c70',
      color: 'a8947a',
      detail: 0.5
    },
    { near: 1, t: 'boxes', color: 'a08c70', at: [[-5.3,8.6,6.62,0.9,2.6,0.22,0]] },
    {
      near: 1,
      t: 'turned',
      at: [-5.3,6.55],
      layers: [[11.2,0.55],[11.6,0.25],[11.7,0.42],[12.1,0.18],[12.2,0.3],[13.1,0.04]],
      color: 'a08c70'
    },
    { near: 1, t: 'boxes', color: 'a08c70', at: [[5.3,8.6,6.62,0.9,2.6,0.22,0]] },
    {
      near: 1,
      t: 'turned',
      at: [5.3,6.55],
      layers: [[11.2,0.55],[11.6,0.25],[11.7,0.42],[12.1,0.18],[12.2,0.3],[13.1,0.04]],
      color: 'a08c70'
    },
    {
      near: 1,
      t: 'turned',
      at: [-3.4,6.5],
      layers: [[14.4,1.1],[14.7,1.15],[15,0.7],[15.3,0.9],[15.8,0.1]],
      color: 'a08c70'
    },
    {
      near: 1,
      t: 'turned',
      at: [3.4,6.5],
      layers: [[14.4,1.1],[14.7,1.15],[15,0.7],[15.3,0.9],[15.8,0.1]],
      color: 'a08c70'
    },
    { near: 1, t: 'boxes', color: 'a08c70', at: [[0,15.9,6.6,3.2,0.6,0.25,0]] },
    {
      near: 1,
      t: 'sculpt',
      at: [-6.62,0],
      y: 11.4,
      deg: 90,
      h: 3.9,
      tall: 1,
      color: 'ab9678',
      shapes: [
        { ball: [0,0.55,-0.12], r: [0.46,0.52,0.07] },
        { box: [0,0.08,0.06], size: [0.8,0.16,0.2], round: 0.05 },
        { ball: [0,0.26,0.08], r: [0.34,0.12,0.13] },
        { limb: [[0,0.26,0.06,0.17],[0,0.56,0.05,0.14]] },
        { ball: [0,0.77,0.07], r: 0.11 },
        { ball: [0,0.89,0.06], r: 0.055 }
      ]
    },
    {
      near: 1,
      t: 'statue',
      at: [-6.75,-3.5],
      y: 9.2,
      deg: 90,
      h: 2.7,
      pose: 'stand',
      arms: 'pray',
      wear: 'robe',
      halo: true,
      pedestal: [0.5,0.9],
      stone: 'a08c70',
      color: 'a8947a',
      detail: 0.5
    },
    {
      near: 1,
      t: 'statue',
      at: [-6.75,3.5],
      y: 9.2,
      deg: 90,
      h: 2.7,
      pose: 'stand',
      arms: 'pray',
      wear: 'robe',
      halo: true,
      pedestal: [0.5,0.9],
      stone: 'a08c70',
      color: 'a8947a',
      detail: 0.5
    },
    { near: 1, t: 'boxes', color: 'a08c70', at: [[-6.62,8.6,-5.3,0.9,2.6,0.22,90]] },
    {
      near: 1,
      t: 'turned',
      at: [-6.55,-5.3],
      layers: [[11.2,0.55],[11.6,0.25],[11.7,0.42],[12.1,0.18],[12.2,0.3],[13.1,0.04]],
      color: 'a08c70'
    },
    { near: 1, t: 'boxes', color: 'a08c70', at: [[-6.62,8.6,5.3,0.9,2.6,0.22,90]] },
    {
      near: 1,
      t: 'turned',
      at: [-6.55,5.3],
      layers: [[11.2,0.55],[11.6,0.25],[11.7,0.42],[12.1,0.18],[12.2,0.3],[13.1,0.04]],
      color: 'a08c70'
    },
    {
      near: 1,
      t: 'turned',
      at: [-6.5,-3.4],
      layers: [[14.4,1.1],[14.7,1.15],[15,0.7],[15.3,0.9],[15.8,0.1]],
      color: 'a08c70'
    },
    {
      near: 1,
      t: 'turned',
      at: [-6.5,3.4],
      layers: [[14.4,1.1],[14.7,1.15],[15,0.7],[15.3,0.9],[15.8,0.1]],
      color: 'a08c70'
    },
    { near: 1, t: 'boxes', color: 'a08c70', at: [[-6.6,15.9,0,3.2,0.6,0.25,90]] },
    {
      near: 1,
      t: 'sculpt',
      at: [0,-6.62],
      y: 11.4,
      deg: 180,
      h: 3.9,
      tall: 1,
      color: 'ab9678',
      shapes: [
        { ball: [0,0.55,-0.12], r: [0.46,0.52,0.07] },
        { box: [0,0.08,0.06], size: [0.8,0.16,0.2], round: 0.05 },
        { ball: [0,0.26,0.08], r: [0.34,0.12,0.13] },
        { limb: [[0,0.26,0.06,0.17],[0,0.56,0.05,0.14]] },
        { ball: [0,0.77,0.07], r: 0.11 },
        { ball: [0,0.89,0.06], r: 0.055 }
      ]
    },
    {
      near: 1,
      t: 'statue',
      at: [3.5,-6.75],
      y: 9.2,
      deg: 180,
      h: 2.7,
      pose: 'stand',
      arms: 'pray',
      wear: 'robe',
      halo: true,
      pedestal: [0.5,0.9],
      stone: 'a08c70',
      color: 'a8947a',
      detail: 0.5
    },
    {
      near: 1,
      t: 'statue',
      at: [-3.5,-6.75],
      y: 9.2,
      deg: 180,
      h: 2.7,
      pose: 'stand',
      arms: 'pray',
      wear: 'robe',
      halo: true,
      pedestal: [0.5,0.9],
      stone: 'a08c70',
      color: 'a8947a',
      detail: 0.5
    },
    { near: 1, t: 'boxes', color: 'a08c70', at: [[5.3,8.6,-6.62,0.9,2.6,0.22,180]] },
    {
      near: 1,
      t: 'turned',
      at: [5.3,-6.55],
      layers: [[11.2,0.55],[11.6,0.25],[11.7,0.42],[12.1,0.18],[12.2,0.3],[13.1,0.04]],
      color: 'a08c70'
    },
    { near: 1, t: 'boxes', color: 'a08c70', at: [[-5.3,8.6,-6.62,0.9,2.6,0.22,180]] },
    {
      near: 1,
      t: 'turned',
      at: [-5.3,-6.55],
      layers: [[11.2,0.55],[11.6,0.25],[11.7,0.42],[12.1,0.18],[12.2,0.3],[13.1,0.04]],
      color: 'a08c70'
    },
    {
      near: 1,
      t: 'turned',
      at: [3.4,-6.5],
      layers: [[14.4,1.1],[14.7,1.15],[15,0.7],[15.3,0.9],[15.8,0.1]],
      color: 'a08c70'
    },
    {
      near: 1,
      t: 'turned',
      at: [-3.4,-6.5],
      layers: [[14.4,1.1],[14.7,1.15],[15,0.7],[15.3,0.9],[15.8,0.1]],
      color: 'a08c70'
    },
    { near: 1, t: 'boxes', color: 'a08c70', at: [[0,15.9,-6.6,3.2,0.6,0.25,180]] },
    {
      near: 1,
      t: 'sculpt',
      at: [6.62,0],
      y: 11.4,
      deg: -90,
      h: 3.9,
      tall: 1,
      color: 'ab9678',
      shapes: [
        { ball: [0,0.55,-0.12], r: [0.46,0.52,0.07] },
        { box: [0,0.08,0.06], size: [0.8,0.16,0.2], round: 0.05 },
        { ball: [0,0.26,0.08], r: [0.34,0.12,0.13] },
        { limb: [[0,0.26,0.06,0.17],[0,0.56,0.05,0.14]] },
        { ball: [0,0.77,0.07], r: 0.11 },
        { ball: [0,0.89,0.06], r: 0.055 }
      ]
    },
    {
      near: 1,
      t: 'statue',
      at: [6.75,3.5],
      y: 9.2,
      deg: -90,
      h: 2.7,
      pose: 'stand',
      arms: 'pray',
      wear: 'robe',
      halo: true,
      pedestal: [0.5,0.9],
      stone: 'a08c70',
      color: 'a8947a',
      detail: 0.5
    },
    {
      near: 1,
      t: 'statue',
      at: [6.75,-3.5],
      y: 9.2,
      deg: -90,
      h: 2.7,
      pose: 'stand',
      arms: 'pray',
      wear: 'robe',
      halo: true,
      pedestal: [0.5,0.9],
      stone: 'a08c70',
      color: 'a8947a',
      detail: 0.5
    },
    { near: 1, t: 'boxes', color: 'a08c70', at: [[6.62,8.6,5.3,0.9,2.6,0.22,-90]] },
    {
      near: 1,
      t: 'turned',
      at: [6.55,5.3],
      layers: [[11.2,0.55],[11.6,0.25],[11.7,0.42],[12.1,0.18],[12.2,0.3],[13.1,0.04]],
      color: 'a08c70'
    },
    { near: 1, t: 'boxes', color: 'a08c70', at: [[6.62,8.6,-5.3,0.9,2.6,0.22,-90]] },
    {
      near: 1,
      t: 'turned',
      at: [6.55,-5.3],
      layers: [[11.2,0.55],[11.6,0.25],[11.7,0.42],[12.1,0.18],[12.2,0.3],[13.1,0.04]],
      color: 'a08c70'
    },
    {
      near: 1,
      t: 'turned',
      at: [6.5,3.4],
      layers: [[14.4,1.1],[14.7,1.15],[15,0.7],[15.3,0.9],[15.8,0.1]],
      color: 'a08c70'
    },
    {
      near: 1,
      t: 'turned',
      at: [6.5,-3.4],
      layers: [[14.4,1.1],[14.7,1.15],[15,0.7],[15.3,0.9],[15.8,0.1]],
      color: 'a08c70'
    },
    { near: 1, t: 'boxes', color: 'a08c70', at: [[6.6,15.9,0,3.2,0.6,0.25,-90]] },
    { t: 'rods', near: 1, color: 'a08c70', lines: [[[-6.55,7.6,-6.55],[-6.55,17.2,-6.55],0.42]] },
    { t: 'rods', near: 1, color: 'a08c70', lines: [[[6.55,7.6,-6.55],[6.55,17.2,-6.55],0.42]] },
    { t: 'rods', near: 1, color: 'a08c70', lines: [[[6.55,7.6,6.55],[6.55,17.2,6.55],0.42]] },
    { t: 'rods', near: 1, color: 'a08c70', lines: [[[-6.55,7.6,6.55],[-6.55,17.2,6.55],0.42]] },
    { t: 'door', mass: 4, edge: 0, w: 2.4, h: 3.5, head: 'round', surround: 'arch' },
    { t: 'balustrade', mass: 1, edges: 'all', y: 2, h: 1, kind: 'stone' },
    { t: 'turned', at: [0,0], layers: [[37.779999999999994,2.1],[38.48,2],[38.58,1.2],[38.98,1.1]], color: '6f6152' },
    {
      t: 'turned',
      at: [0,0],
      layers: [[38.98,1.1],[39.48,1.45],[40.379999999999995,1.25],[40.879999999999995,0.55],[41.08,0.2]],
      color: '3f6a54'
    },
    { t: 'rods', color: '4a463e', lines: [[[0,40.98,0],[0,42.6,0],0.1]] }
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
