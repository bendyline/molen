// Xingtian Temple: Xingtian Temple in Taipei, dedicated to Guan Yu: orange-red tile roofs with swallowtail ridges stacked over a stone-columned gate hall with red lattice doors, red-brick end gables, side ranges and a main hall around the court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'xingtian_temple',
  title: 'Xingtian Temple',
  anchor: [121.5339054,25.06308016],
  heading: 2.91083783,
  description: 'Xingtian Temple in Taipei, dedicated to Guan Yu: orange-red tile roofs with swallowtail ridges stacked over a stone-columned gate hall with red lattice doors, red-brick end gables, side ranges and a main hall around the court.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a8483a', trim: '9c3b2e', roof: 'a4533a', base: '8b8a84', glass: '2e2826', door: '5a2a20', gold: 'c9a33c' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'metal_painted', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,-21.8,51,15.4,180] },
      h: 0.8,
      floors: 1,
      slot: 'base',
      face: 'blank',
      roof: { type: 'flat', color: '8b8a84' }
    },
    {
      of: { rect: [0,-19.1,19,7.2,180] },
      y: 0.8,
      h: 4.9,
      floors: 1,
      color: '6f706a',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-21.5,20,12,180] },
      y: 5.7,
      h: 1.5,
      floors: 1,
      face: 'blank',
      color: 'a53526',
      cornice: 'none',
      roof: { type: 'gable', rise: 2.8, over: 1.5, dir: 0, gableColor: 'a8483a', verge: 'board', trim: 'a63a2c' }
    },
    {
      of: { rect: [14,-19.3,8,7,180] },
      y: 0.8,
      h: 4.2,
      floors: 1,
      color: '6f706a',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-14,-19.3,8,7,180] },
      y: 0.8,
      h: 4.2,
      floors: 1,
      color: '6f706a',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [14,-21.1,8.2,10,180] },
      y: 5,
      h: 1.2,
      floors: 1,
      face: 'blank',
      color: 'a53526',
      cornice: 'none',
      roof: { type: 'gable', rise: 2.2, over: 1, dir: 0, gableColor: 'a8483a', verge: 'board', trim: 'a63a2c' }
    },
    {
      of: { rect: [-14,-21.1,8.2,10,180] },
      y: 5,
      h: 1.2,
      floors: 1,
      face: 'blank',
      color: 'a53526',
      cornice: 'none',
      roof: { type: 'gable', rise: 2.2, over: 1, dir: 0, gableColor: 'a8483a', verge: 'board', trim: 'a63a2c' }
    },
    {
      of: { rect: [21.7,-20.9,7,10,180] },
      y: 0.8,
      h: 4.6,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', rise: 2.4, over: 0.5, dir: 0, gableColor: 'a8483a', verge: 'board', trim: 'a63a2c' }
    },
    {
      of: { rect: [-21.7,-20.9,7,10,180] },
      y: 0.8,
      h: 4.6,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', rise: 2.4, over: 0.5, dir: 0, gableColor: 'a8483a', verge: 'board', trim: 'a63a2c' }
    },
    {
      of: { rect: [-20.8,3.5,8.4,34,0] },
      h: 4.6,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', rise: 2, over: 0.5, dir: 90, gableColor: 'a8483a' }
    },
    {
      of: { rect: [20.8,3.5,8.4,34,0] },
      h: 4.6,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', rise: 2, over: 0.5, dir: 90, gableColor: 'a8483a' }
    },
    {
      of: { rect: [0,23,33,10,180] },
      h: 5.4,
      floors: 1,
      faces: {
        "0": { style: 'shoji', bay: 3.3, w: 2.5, h: 0.75, sillAt: 0.03, frame: 'b52a1e', trim: 'b52a1e', glass: '2e2420' }
      },
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', rise: 2.8, over: 1, dir: 0, gableColor: 'a8483a', verge: 'board', trim: 'a63a2c' }
    },
    {
      of: { rect: [0,1.5,22,15,180] },
      h: 1,
      floors: 1,
      slot: 'base',
      face: 'blank',
      roof: { type: 'flat', color: '8b8a84' }
    },
    {
      of: { rect: [0,2.3,17,9,180] },
      y: 1,
      h: 5.6,
      floors: 1,
      color: '6f706a',
      face: 'blank',
      faces: {
        "0": { style: 'shoji', bay: 3.4, w: 2.5, h: 0.75, sillAt: 0.03, frame: 'b52a1e', trim: 'b52a1e', glass: '2e2420' }
      },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,1.5,20,13,180] },
      y: 6.6,
      h: 1.4,
      floors: 1,
      face: 'blank',
      color: 'a53526',
      cornice: 'none',
      roof: { type: 'irimoya', rise: 4.2, over: 1.7, lift: 1, gableColor: 'a8483a' }
    }
  ],
  parts: [
    { near: 1, t: 'box', at: [9,0.8,-26.8], size: [0.48,3.4000000000000004,0.48], color: '8b8a84', deg: 180 },
    { near: 1, t: 'box', at: [5.6,0.8,-26.8], size: [0.48,3.4000000000000004,0.48], color: '8b8a84', deg: 180 },
    { near: 1, t: 'box', at: [2,0.8,-26.8], size: [0.48,3.4000000000000004,0.48], color: '8b8a84', deg: 180 },
    { near: 1, t: 'box', at: [-2,0.8,-26.8], size: [0.48,3.4000000000000004,0.48], color: '8b8a84', deg: 180 },
    { near: 1, t: 'box', at: [-5.6,0.8,-26.8], size: [0.48,3.4000000000000004,0.48], color: '8b8a84', deg: 180 },
    { near: 1, t: 'box', at: [-9,0.8,-26.8], size: [0.48,3.4000000000000004,0.48], color: '8b8a84', deg: 180 },
    { near: 1, t: 'box', at: [9,4.2,-26.8], size: [0.4,1.5,0.4], color: 'b52a1e', deg: 180 },
    { near: 1, t: 'box', at: [5.6,4.2,-26.8], size: [0.4,1.5,0.4], color: 'b52a1e', deg: 180 },
    { near: 1, t: 'box', at: [2,4.2,-26.8], size: [0.4,1.5,0.4], color: 'b52a1e', deg: 180 },
    { near: 1, t: 'box', at: [-2,4.2,-26.8], size: [0.4,1.5,0.4], color: 'b52a1e', deg: 180 },
    { near: 1, t: 'box', at: [-5.6,4.2,-26.8], size: [0.4,1.5,0.4], color: 'b52a1e', deg: 180 },
    { near: 1, t: 'box', at: [-9,4.2,-26.8], size: [0.4,1.5,0.4], color: 'b52a1e', deg: 180 },
    { near: 2, t: 'box', at: [9,4.800000000000001,-27.1], size: [0.9,0.5,0.5], color: 'c6b89a', deg: 180 },
    { near: 2, t: 'box', at: [5.6,4.800000000000001,-27.1], size: [0.9,0.5,0.5], color: 'c6b89a', deg: 180 },
    { near: 2, t: 'box', at: [2,4.800000000000001,-27.1], size: [0.9,0.5,0.5], color: 'c6b89a', deg: 180 },
    { near: 2, t: 'box', at: [-2,4.800000000000001,-27.1], size: [0.9,0.5,0.5], color: 'c6b89a', deg: 180 },
    { near: 2, t: 'box', at: [-5.6,4.800000000000001,-27.1], size: [0.9,0.5,0.5], color: 'c6b89a', deg: 180 },
    { near: 2, t: 'box', at: [-9,4.800000000000001,-27.1], size: [0.9,0.5,0.5], color: 'c6b89a', deg: 180 },
    { near: 1, t: 'box', at: [17.4,0.8,-25.4], size: [0.48,2.7,0.48], color: '8b8a84', deg: 180 },
    { near: 1, t: 'box', at: [11,0.8,-25.4], size: [0.48,2.7,0.48], color: '8b8a84', deg: 180 },
    { near: 1, t: 'box', at: [17.4,3.5,-25.4], size: [0.4,1.5,0.4], color: 'b52a1e', deg: 180 },
    { near: 1, t: 'box', at: [11,3.5,-25.4], size: [0.4,1.5,0.4], color: 'b52a1e', deg: 180 },
    { near: 2, t: 'box', at: [17.4,4.1000000000000005,-25.7], size: [0.9,0.5,0.5], color: 'c6b89a', deg: 180 },
    { near: 2, t: 'box', at: [11,4.1000000000000005,-25.7], size: [0.9,0.5,0.5], color: 'c6b89a', deg: 180 },
    { near: 1, t: 'box', at: [9,0.8,-4.3], size: [0.48,4.1,0.48], color: '8b8a84', deg: 180 },
    { near: 1, t: 'box', at: [5.4,0.8,-4.3], size: [0.48,4.1,0.48], color: '8b8a84', deg: 180 },
    { near: 1, t: 'box', at: [1.8,0.8,-4.3], size: [0.48,4.1,0.48], color: '8b8a84', deg: 180 },
    { near: 1, t: 'box', at: [-1.8,0.8,-4.3], size: [0.48,4.1,0.48], color: '8b8a84', deg: 180 },
    { near: 1, t: 'box', at: [-5.4,0.8,-4.3], size: [0.48,4.1,0.48], color: '8b8a84', deg: 180 },
    { near: 1, t: 'box', at: [-9,0.8,-4.3], size: [0.48,4.1,0.48], color: '8b8a84', deg: 180 },
    { near: 1, t: 'box', at: [9,4.8999999999999995,-4.3], size: [0.4,1.5,0.4], color: 'b52a1e', deg: 180 },
    { near: 1, t: 'box', at: [5.4,4.8999999999999995,-4.3], size: [0.4,1.5,0.4], color: 'b52a1e', deg: 180 },
    { near: 1, t: 'box', at: [1.8,4.8999999999999995,-4.3], size: [0.4,1.5,0.4], color: 'b52a1e', deg: 180 },
    { near: 1, t: 'box', at: [-1.8,4.8999999999999995,-4.3], size: [0.4,1.5,0.4], color: 'b52a1e', deg: 180 },
    { near: 1, t: 'box', at: [-5.4,4.8999999999999995,-4.3], size: [0.4,1.5,0.4], color: 'b52a1e', deg: 180 },
    { near: 1, t: 'box', at: [-9,4.8999999999999995,-4.3], size: [0.4,1.5,0.4], color: 'b52a1e', deg: 180 },
    { near: 2, t: 'box', at: [9,5.5,-4.6], size: [0.9,0.5,0.5], color: 'c6b89a', deg: 180 },
    { near: 2, t: 'box', at: [5.4,5.5,-4.6], size: [0.9,0.5,0.5], color: 'c6b89a', deg: 180 },
    { near: 2, t: 'box', at: [1.8,5.5,-4.6], size: [0.9,0.5,0.5], color: 'c6b89a', deg: 180 },
    { near: 2, t: 'box', at: [-1.8,5.5,-4.6], size: [0.9,0.5,0.5], color: 'c6b89a', deg: 180 },
    { near: 2, t: 'box', at: [-5.4,5.5,-4.6], size: [0.9,0.5,0.5], color: 'c6b89a', deg: 180 },
    { near: 2, t: 'box', at: [-9,5.5,-4.6], size: [0.9,0.5,0.5], color: 'c6b89a', deg: 180 },
    { near: 1, t: 'box', at: [7.2,0.8,-22.75], size: [2.3,3.9,0.14], color: '5c615c', deg: 180 },
    { near: 1, t: 'box', at: [7.2,0.8,-22.83], size: [1.8,3.4,0.1], color: 'b52a1e', deg: 180 },
    { near: 1, t: 'box', at: [3.6,0.8,-22.75], size: [2.3,3.9,0.14], color: '5c615c', deg: 180 },
    { near: 1, t: 'box', at: [3.6,0.8,-22.83], size: [1.8,3.4,0.1], color: 'b52a1e', deg: 180 },
    { near: 1, t: 'box', at: [0,0.8,-22.75], size: [2.3,3.9,0.14], color: '5c615c', deg: 180 },
    { near: 1, t: 'box', at: [0,0.8,-22.83], size: [1.8,3.4,0.1], color: 'b52a1e', deg: 180 },
    { near: 1, t: 'box', at: [-3.6,0.8,-22.75], size: [2.3,3.9,0.14], color: '5c615c', deg: 180 },
    { near: 1, t: 'box', at: [-3.6,0.8,-22.83], size: [1.8,3.4,0.1], color: 'b52a1e', deg: 180 },
    { near: 1, t: 'box', at: [-7.2,0.8,-22.75], size: [2.3,3.9,0.14], color: '5c615c', deg: 180 },
    { near: 1, t: 'box', at: [-7.2,0.8,-22.83], size: [1.8,3.4,0.1], color: 'b52a1e', deg: 180 },
    { near: 1, t: 'box', at: [14,0.8,-22.85], size: [2.3,3.9,0.14], color: '5c615c', deg: 180 },
    { near: 1, t: 'box', at: [14,0.8,-22.93], size: [1.8,3.4,0.1], color: 'b52a1e', deg: 180 },
    { near: 1, t: 'box', at: [-14,0.8,-22.85], size: [2.3,3.9,0.14], color: '5c615c', deg: 180 },
    { near: 1, t: 'box', at: [-14,0.8,-22.93], size: [1.8,3.4,0.1], color: 'b52a1e', deg: 180 },
    { near: 1, t: 'box', at: [0,5.75,-27.55], size: [4.2,1,0.14], color: '1f1c1a', deg: 180 },
    { near: 1, t: 'box', at: [0,6,-27.64], size: [3,0.5,0.08], color: 'c9a33c', deg: 180 },
    { near: 1, t: 'box', at: [7.6,5.9,-27.52], size: [3,0.6,0.1], color: 'c29a46', deg: 180 },
    { near: 1, t: 'box', at: [3.8,5.9,-27.52], size: [3,0.6,0.1], color: 'c29a46', deg: 180 },
    { near: 1, t: 'box', at: [-3.8,5.9,-27.52], size: [3,0.6,0.1], color: 'c29a46', deg: 180 },
    { near: 1, t: 'box', at: [-7.6,5.9,-27.52], size: [3,0.6,0.1], color: 'c29a46', deg: 180 },
    { near: 1, t: 'box', at: [0,7,-27.52], size: [20,0.22,0.12], color: '5f8a72', deg: 180 },
    { near: 1, t: 'box', at: [14,5.9,-26.12], size: [8,0.2,0.12], color: '5f8a72', deg: 180 },
    { near: 1, t: 'box', at: [-14,5.9,-26.12], size: [8,0.2,0.12], color: '5f8a72', deg: 180 },
    { near: 1, t: 'turned', at: [2,-26.8], layers: [[0.8,0.42],[1.4,0.3],[3.6,0.36],[4.2,0.3]], color: '464b46', n: 8 },
    { near: 1, t: 'turned', at: [-2,-26.8], layers: [[0.8,0.42],[1.4,0.3],[3.6,0.36],[4.2,0.3]], color: '464b46', n: 8 },
    { near: 1, t: 'ridge', at: [0,-21.5], deg: 180, w: 19.5, y: 9.9, h: 0.85, tail: 2.5, color: '7d3b36' },
    { near: 1, t: 'ridge', at: [0,-21.52], deg: 180, w: 18.72, y: 10.72, h: 0.3, tail: 2.9, color: '5f8a72' },
    { near: 1, t: 'turned', at: [6.63,-21.5], layers: [[10.8,0.6],[11.5,0.35],[12.5,0.08]], color: '5f8a72', n: 8 },
    { near: 1, t: 'turned', at: [-6.63,-21.5], layers: [[10.8,0.6],[11.5,0.35],[12.5,0.08]], color: '5f8a72', n: 8 },
    { near: 1, t: 'turned', at: [0,-21.5], layers: [[10.8,0.3],[11.3,0.55],[12,0.05]], color: 'b8432f', n: 8 },
    { near: 1, t: 'ridge', at: [14.4,-21.1], deg: 180, w: 7.6, y: 8.3, h: 0.85, tail: 2.5, color: '7d3b36' },
    {
      near: 1,
      t: 'ridge',
      at: [14.4,-21.12],
      deg: 180,
      w: 7.295999999999999,
      y: 9.120000000000001,
      h: 0.3,
      tail: 2.9,
      color: '5f8a72'
    },
    {
      near: 1,
      t: 'turned',
      at: [16.984,-21.1],
      layers: [[9.200000000000001,0.6],[9.9,0.35],[10.9,0.08]],
      color: '5f8a72',
      n: 8
    },
    {
      near: 1,
      t: 'turned',
      at: [11.816,-21.1],
      layers: [[9.200000000000001,0.6],[9.9,0.35],[10.9,0.08]],
      color: '5f8a72',
      n: 8
    },
    {
      near: 1,
      t: 'turned',
      at: [14.4,-21.1],
      layers: [[9.200000000000001,0.3],[9.700000000000001,0.55],[10.4,0.05]],
      color: 'b8432f',
      n: 8
    },
    { near: 1, t: 'ridge', at: [-14.4,-21.1], deg: 180, w: 7.6, y: 8.3, h: 0.85, tail: 2.5, color: '7d3b36' },
    {
      near: 1,
      t: 'ridge',
      at: [-14.4,-21.12],
      deg: 180,
      w: 7.295999999999999,
      y: 9.120000000000001,
      h: 0.3,
      tail: 2.9,
      color: '5f8a72'
    },
    {
      near: 1,
      t: 'turned',
      at: [-11.816,-21.1],
      layers: [[9.200000000000001,0.6],[9.9,0.35],[10.9,0.08]],
      color: '5f8a72',
      n: 8
    },
    {
      near: 1,
      t: 'turned',
      at: [-16.984,-21.1],
      layers: [[9.200000000000001,0.6],[9.9,0.35],[10.9,0.08]],
      color: '5f8a72',
      n: 8
    },
    {
      near: 1,
      t: 'turned',
      at: [-14.4,-21.1],
      layers: [[9.200000000000001,0.3],[9.700000000000001,0.55],[10.4,0.05]],
      color: 'b8432f',
      n: 8
    },
    { near: 1, t: 'ridge', at: [21.7,-20.9], deg: 180, w: 6.6, y: 7.7, h: 0.85, tail: 2.5, color: '7d3b36' },
    {
      near: 1,
      t: 'ridge',
      at: [21.7,-20.92],
      deg: 180,
      w: 6.335999999999999,
      y: 8.52,
      h: 0.3,
      tail: 2.9,
      color: '5f8a72'
    },
    { near: 1, t: 'turned', at: [23.944,-20.9], layers: [[8.6,0.6],[9.3,0.35],[10.3,0.08]], color: '5f8a72', n: 8 },
    { near: 1, t: 'turned', at: [19.456,-20.9], layers: [[8.6,0.6],[9.3,0.35],[10.3,0.08]], color: '5f8a72', n: 8 },
    { near: 1, t: 'turned', at: [21.7,-20.9], layers: [[8.6,0.3],[9.1,0.55],[9.8,0.05]], color: 'b8432f', n: 8 },
    { near: 1, t: 'ridge', at: [-21.7,-20.9], deg: 180, w: 6.6, y: 7.7, h: 0.85, tail: 2.5, color: '7d3b36' },
    {
      near: 1,
      t: 'ridge',
      at: [-21.7,-20.92],
      deg: 180,
      w: 6.335999999999999,
      y: 8.52,
      h: 0.3,
      tail: 2.9,
      color: '5f8a72'
    },
    { near: 1, t: 'turned', at: [-19.456,-20.9], layers: [[8.6,0.6],[9.3,0.35],[10.3,0.08]], color: '5f8a72', n: 8 },
    { near: 1, t: 'turned', at: [-23.944,-20.9], layers: [[8.6,0.6],[9.3,0.35],[10.3,0.08]], color: '5f8a72', n: 8 },
    { near: 1, t: 'turned', at: [-21.7,-20.9], layers: [[8.6,0.3],[9.1,0.55],[9.8,0.05]], color: 'b8432f', n: 8 },
    { near: 1, t: 'ridge', at: [0,23], deg: 180, w: 31, y: 8.1, h: 0.85, tail: 2.5, color: '7d3b36' },
    { near: 1, t: 'ridge', at: [0,22.98], deg: 180, w: 29.759999999999998, y: 8.92, h: 0.3, tail: 2.9, color: '5f8a72' },
    { near: 1, t: 'turned', at: [10.54,23], layers: [[9,0.6],[9.7,0.35],[10.7,0.08]], color: '5f8a72', n: 8 },
    { near: 1, t: 'turned', at: [-10.54,23], layers: [[9,0.6],[9.7,0.35],[10.7,0.08]], color: '5f8a72', n: 8 },
    { near: 1, t: 'turned', at: [0,23], layers: [[9,0.3],[9.5,0.55],[10.2,0.05]], color: 'b8432f', n: 8 },
    { near: 1, t: 'ridge', at: [0,1.5], deg: 180, w: 13, y: 12.1, h: 0.85, tail: 2.5, color: '7d3b36' },
    { near: 1, t: 'ridge', at: [0,1.48], deg: 180, w: 12.48, y: 12.92, h: 0.3, tail: 2.9, color: '5f8a72' },
    { near: 1, t: 'turned', at: [4.42,1.5], layers: [[13,0.6],[13.7,0.35],[14.7,0.08]], color: '5f8a72', n: 8 },
    { near: 1, t: 'turned', at: [-4.42,1.5], layers: [[13,0.6],[13.7,0.35],[14.7,0.08]], color: '5f8a72', n: 8 },
    { near: 1, t: 'turned', at: [0,1.5], layers: [[13,0.3],[13.5,0.55],[14.2,0.05]], color: 'b8432f', n: 8 },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'd8d0c0',
      faces: [[[-25.31,4.2,-21.6],[-25.31,3.5,-20.9],[-25.31,4.2,-20.2],[-25.31,4.9,-20.9]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5f8a72',
      faces: [[[-25.36,4.2,-21.362],[-25.36,3.7380000000000004,-20.9],[-25.36,4.2,-20.438],[-25.36,4.662,-20.9]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'd8d0c0',
      faces: [
        [[-25.31,0.8,-19.2],[-25.31,0.8,-17.4],[-25.31,2.6,-17.4],[-25.31,2.9444150891285807,-17.469],[-25.31,3.236396103067893,-17.664],[-25.31,3.431491579260158,-17.956],[-25.31,3.5,-18.3],[-25.31,3.431491579260158,-18.644],[-25.31,3.236396103067893,-18.936],[-25.31,2.944415089128581,-19.131],[-25.31,2.6,-19.2]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '2a1f1a',
      faces: [
        [[-25.37,0.8,-18.9],[-25.37,0.8,-17.7],[-25.37,2.6,-17.7],[-25.37,2.829610059419054,-17.746],[-25.37,3.0242640687119287,-17.876],[-25.37,3.1543277195067723,-18.07],[-25.37,3.2,-18.3],[-25.37,3.1543277195067723,-18.53],[-25.37,3.0242640687119287,-18.724],[-25.37,2.829610059419054,-18.854],[-25.37,2.6,-18.9]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'd8d0c0',
      faces: [[[25.31,4.2,-20.2],[25.31,3.5,-20.9],[25.31,4.2,-21.6],[25.31,4.9,-20.9]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5f8a72',
      faces: [[[25.36,4.2,-20.438],[25.36,3.7380000000000004,-20.9],[25.36,4.2,-21.362],[25.36,4.662,-20.9]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'd8d0c0',
      faces: [
        [[25.31,0.8,-22.6],[25.31,0.8,-24.4],[25.31,2.6,-24.4],[25.31,2.9444150891285807,-24.331],[25.31,3.236396103067893,-24.136],[25.31,3.431491579260158,-23.844],[25.31,3.5,-23.5],[25.31,3.431491579260158,-23.156],[25.31,3.236396103067893,-22.864],[25.31,2.944415089128581,-22.669],[25.31,2.6,-22.6]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '2a1f1a',
      faces: [
        [[25.37,0.8,-22.9],[25.37,0.8,-24.1],[25.37,2.6,-24.1],[25.37,2.829610059419054,-24.054],[25.37,3.0242640687119287,-23.924],[25.37,3.1543277195067723,-23.73],[25.37,3.2,-23.5],[25.37,3.1543277195067723,-23.27],[25.37,3.0242640687119287,-23.076],[25.37,2.829610059419054,-22.946],[25.37,2.6,-22.9]]
      ]
    },
    { near: 1, t: 'box', at: [0,0,-29.7], size: [30,0.6000000000000001,0.4], color: '96948c', deg: 180 },
    { near: 1, t: 'box', at: [0,0,-30.1], size: [30,0.4,0.4], color: '96948c', deg: 180 },
    { near: 1, t: 'box', at: [0,0,-30.5], size: [30,0.19999999999999996,0.4], color: '96948c', deg: 180 }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
