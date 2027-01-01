// Bo're Temple (Shenyang): Bo're Temple in Shenyang: a grey brick street gate range with a raised middle gate, red doors, two round windows, grey tiled roofs, stone lions and red lanterns.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bo_re_temple_shenyang',
  title: 'Bo\'re Temple (Shenyang)',
  anchor: [123.465812,41.78863],
  heading: 4,
  description: 'Bo\'re Temple in Shenyang: a grey brick street gate range with a raised middle gate, red doors, two round windows, grey tiled roofs, stone lions and red lanterns.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '85827c', roof: '69696a', trim: '8d8a84', base: '9c978d', glass: '2f3a33', door: '9e2b24' },
  mat: { wall: 'brick', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [0,0,8.4,5.4,0] },
      h: 4.1,
      floors: 1,
      face: 'blank',
      base: { h: 0.35, out: 0.1, color: '9c978d' },
      cornice: 'corbel',
      corniceColor: '6c6a66',
      roof: { type: 'gable', rise: 2, dir: 0, over: 0.55, verge: 'coped', cap: '55555a', gableColor: '85827c' }
    },
    {
      of: { rect: [-5.75,0.25,3.1,4.2,0] },
      h: 3.4,
      floors: 1,
      face: 'blank',
      base: { h: 0.35, out: 0.1, color: '9c978d' },
      cornice: 'corbel',
      corniceColor: '6c6a66',
      roof: { type: 'gable', rise: 1.25, dir: 0, over: 0.55, verge: 'coped', cap: '55555a', gableColor: '85827c' }
    },
    {
      of: { rect: [5.75,0.25,3.1,4.2,0] },
      h: 3.4,
      floors: 1,
      face: 'blank',
      base: { h: 0.35, out: 0.1, color: '9c978d' },
      cornice: 'corbel',
      corniceColor: '6c6a66',
      roof: { type: 'gable', rise: 1.25, dir: 0, over: 0.55, verge: 'coped', cap: '55555a', gableColor: '85827c' }
    },
    {
      of: { rect: [-8.9,-0.2,3.2,3.6,0] },
      h: 3.6,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      corniceColor: '6c6a66',
      roof: { type: 'gable', rise: 1.3, over: 0.4, cap: '55555a', gableColor: '85827c' }
    },
    {
      of: { rect: [9.9,-1.6,5.2,7.2,0] },
      h: 4.4,
      floors: 1,
      face: 'blank',
      base: { h: 0.35, out: 0.1, color: '9c978d' },
      cornice: 'corbel',
      corniceColor: '6c6a66',
      roof: { type: 'gable', rise: 2.2, dir: 90, over: 0.4, verge: 'coped', cap: '55555a', gableColor: '85827c' }
    },
    {
      of: { rect: [-10.4,-5.2,5,4.6,0] },
      h: 3.9,
      floors: 1,
      face: 'blank',
      base: { h: 0.35, out: 0.1, color: '9c978d' },
      cornice: 'corbel',
      corniceColor: '6c6a66',
      roof: { type: 'gable', rise: 1.8, dir: 0, over: 0.55, verge: 'coped', cap: '55555a', gableColor: '85827c' }
    },
    {
      of: { rect: [0,-10,12,6.4,0] },
      h: 4.4,
      floors: 1,
      face: 'blank',
      base: { h: 0.35, out: 0.1, color: '9c978d' },
      cornice: 'corbel',
      corniceColor: '6c6a66',
      roof: { type: 'gable', rise: 2.6, dir: 0, over: 0.55, verge: 'coped', cap: '55555a', gableColor: '85827c' }
    }
  ],
  parts: [
    { t: 'box', at: [0,5.95,0], size: [8.6,0.42,0.3], deg: 0, color: '55555a' },
    { t: 'box', at: [-4.1499999999999995,6.2,0], size: [0.32,0.65,0.34], deg: 0, color: '4b4b50' },
    { t: 'box', at: [4.1499999999999995,6.2,0], size: [0.32,0.65,0.34], deg: 0, color: '4b4b50' },
    { t: 'box', at: [-5.75,4.55,0.25], size: [3,0.42,0.3], deg: 0, color: '55555a' },
    { t: 'box', at: [-7.1,4.8,0.25], size: [0.32,0.65,0.34], deg: 0, color: '4b4b50' },
    { t: 'box', at: [-4.4,4.8,0.25], size: [0.32,0.65,0.34], deg: 0, color: '4b4b50' },
    { t: 'box', at: [5.75,4.55,0.25], size: [3,0.42,0.3], deg: 0, color: '55555a' },
    { t: 'box', at: [4.4,4.8,0.25], size: [0.32,0.65,0.34], deg: 0, color: '4b4b50' },
    { t: 'box', at: [7.1,4.8,0.25], size: [0.32,0.65,0.34], deg: 0, color: '4b4b50' },
    { t: 'door', mass: 0, edge: 0, w: 1.9, h: 2.9, color: '9e2b24', surround: 'flat', trim: '9e2b24' },
    { t: 'box', at: [0,0.9,2.78], size: [0.7,1.1,0.08], deg: 0, color: 'b8913f' },
    { t: 'box', at: [0,2.05,2.78], size: [0.34,0.5,0.08], deg: 0, color: 'b8913f' },
    { t: 'box', at: [0,3.3,2.82], size: [2.1,0.66,0.12], deg: 0, color: '1d1c1b' },
    { t: 'box', at: [-0.55,3.45,2.9], size: [0.34,0.36,0.05], deg: 0, color: 'c3a256', near: 2 },
    { t: 'box', at: [0,3.45,2.9], size: [0.34,0.36,0.05], deg: 0, color: 'c3a256', near: 2 },
    { t: 'box', at: [0.55,3.45,2.9], size: [0.34,0.36,0.05], deg: 0, color: 'c3a256', near: 2 },
    { t: 'box', at: [-1.16,0.35,2.76], size: [0.3,3,0.12], deg: 0, color: '9e2b24' },
    { t: 'box', at: [1.16,0.35,2.76], size: [0.3,3,0.12], deg: 0, color: '9e2b24' },
    {
      t: 'window',
      at: [-2.65,2.72],
      deg: 0,
      y: 1.6,
      w: 1.25,
      h: 1.25,
      head: 'round',
      sill: false,
      surround: 'arch',
      frame: '3f5a47',
      trim: '5f7a68'
    },
    {
      t: 'window',
      at: [2.65,2.72],
      deg: 0,
      y: 1.6,
      w: 1.25,
      h: 1.25,
      head: 'round',
      sill: false,
      surround: 'arch',
      frame: '3f5a47',
      trim: '5f7a68'
    },
    {
      t: 'rods',
      lines: [
        [[-1.91,2.22,2.9],[-1.95,2.45,2.9],0.08],
        [[-1.95,2.45,2.9],[-2.05,2.65,2.9],0.08],
        [[-2.05,2.65,2.9],[-2.22,2.82,2.9],0.08],
        [[-2.22,2.82,2.9],[-2.42,2.92,2.9],0.08],
        [[-2.42,2.92,2.9],[-2.65,2.96,2.9],0.08],
        [[-2.65,2.96,2.9],[-2.88,2.92,2.9],0.08],
        [[-2.88,2.92,2.9],[-3.08,2.82,2.9],0.08],
        [[-3.08,2.82,2.9],[-3.25,2.65,2.9],0.08],
        [[-3.25,2.65,2.9],[-3.35,2.45,2.9],0.08],
        [[-3.35,2.45,2.9],[-3.39,2.22,2.9],0.08],
        [[-3.39,2.22,2.9],[-3.35,1.99,2.9],0.08],
        [[-3.35,1.99,2.9],[-3.25,1.79,2.9],0.08],
        [[-3.25,1.79,2.9],[-3.08,1.62,2.9],0.08],
        [[-3.08,1.62,2.9],[-2.88,1.52,2.9],0.08],
        [[-2.88,1.52,2.9],[-2.65,1.48,2.9],0.08],
        [[-2.65,1.48,2.9],[-2.42,1.52,2.9],0.08],
        [[-2.42,1.52,2.9],[-2.22,1.62,2.9],0.08],
        [[-2.22,1.62,2.9],[-2.05,1.79,2.9],0.08],
        [[-2.05,1.79,2.9],[-1.95,1.99,2.9],0.08],
        [[-1.95,1.99,2.9],[-1.91,2.22,2.9],0.08]
      ],
      color: '4f6a58',
      near: 2
    },
    {
      t: 'rods',
      lines: [
        [[3.39,2.22,2.9],[3.35,2.45,2.9],0.08],
        [[3.35,2.45,2.9],[3.25,2.65,2.9],0.08],
        [[3.25,2.65,2.9],[3.08,2.82,2.9],0.08],
        [[3.08,2.82,2.9],[2.88,2.92,2.9],0.08],
        [[2.88,2.92,2.9],[2.65,2.96,2.9],0.08],
        [[2.65,2.96,2.9],[2.42,2.92,2.9],0.08],
        [[2.42,2.92,2.9],[2.22,2.82,2.9],0.08],
        [[2.22,2.82,2.9],[2.05,2.65,2.9],0.08],
        [[2.05,2.65,2.9],[1.95,2.45,2.9],0.08],
        [[1.95,2.45,2.9],[1.91,2.22,2.9],0.08],
        [[1.91,2.22,2.9],[1.95,1.99,2.9],0.08],
        [[1.95,1.99,2.9],[2.05,1.79,2.9],0.08],
        [[2.05,1.79,2.9],[2.22,1.62,2.9],0.08],
        [[2.22,1.62,2.9],[2.42,1.52,2.9],0.08],
        [[2.42,1.52,2.9],[2.65,1.48,2.9],0.08],
        [[2.65,1.48,2.9],[2.88,1.52,2.9],0.08],
        [[2.88,1.52,2.9],[3.08,1.62,2.9],0.08],
        [[3.08,1.62,2.9],[3.25,1.79,2.9],0.08],
        [[3.25,1.79,2.9],[3.35,1.99,2.9],0.08],
        [[3.35,1.99,2.9],[3.39,2.22,2.9],0.08]
      ],
      color: '4f6a58',
      near: 2
    },
    { t: 'door', mass: 1, edge: 0, w: 1.7, h: 2.5, color: '9e2b24', surround: 'flat', trim: '9e2b24' },
    { t: 'box', at: [-5.75,0.85,2.38], size: [0.55,0.85,0.08], deg: 0, color: 'b8913f' },
    { t: 'door', mass: 2, edge: 0, w: 1.7, h: 2.5, color: '9e2b24', surround: 'flat', trim: '9e2b24' },
    { t: 'box', at: [5.75,0.85,2.38], size: [0.55,0.85,0.08], deg: 0, color: 'b8913f' },
    {
      t: 'turned',
      at: [-6.9,2.75],
      layers: [[2.55,0.12],[2.67,0.32],[2.9099999999999997,0.36],[3.11,0.24],[3.17,0.1]],
      color: 'c0342a',
      slot: 'paint',
      near: 2
    },
    {
      t: 'turned',
      at: [-4.6,2.75],
      layers: [[2.55,0.12],[2.67,0.32],[2.9099999999999997,0.36],[3.11,0.24],[3.17,0.1]],
      color: 'c0342a',
      slot: 'paint',
      near: 2
    },
    {
      t: 'turned',
      at: [-1.5,3.1],
      layers: [[2.55,0.12],[2.67,0.32],[2.9099999999999997,0.36],[3.11,0.24],[3.17,0.1]],
      color: 'c0342a',
      slot: 'paint',
      near: 2
    },
    {
      t: 'turned',
      at: [1.5,3.1],
      layers: [[2.55,0.12],[2.67,0.32],[2.9099999999999997,0.36],[3.11,0.24],[3.17,0.1]],
      color: 'c0342a',
      slot: 'paint',
      near: 2
    },
    {
      t: 'turned',
      at: [4.6,2.75],
      layers: [[2.55,0.12],[2.67,0.32],[2.9099999999999997,0.36],[3.11,0.24],[3.17,0.1]],
      color: 'c0342a',
      slot: 'paint',
      near: 2
    },
    {
      t: 'turned',
      at: [6.9,2.75],
      layers: [[2.55,0.12],[2.67,0.32],[2.9099999999999997,0.36],[3.11,0.24],[3.17,0.1]],
      color: 'c0342a',
      slot: 'paint',
      near: 2
    },
    {
      t: 'rods',
      lines: [
        [[-7.8,0,4.4],[-7.8,1.15,4.4],0.03],
        [[-7.5,0,4.4],[-7.5,1.15,4.4],0.03],
        [[-7.2,0,4.4],[-7.2,1.15,4.4],0.03],
        [[-6.9,0,4.4],[-6.9,1.15,4.4],0.03],
        [[-6.6,0,4.4],[-6.6,1.15,4.4],0.03],
        [[-6.3,0,4.4],[-6.3,1.15,4.4],0.03],
        [[-6,0,4.4],[-6,1.15,4.4],0.03],
        [[-5.7,0,4.4],[-5.7,1.15,4.4],0.03],
        [[-5.4,0,4.4],[-5.4,1.15,4.4],0.03],
        [[-5.1,0,4.4],[-5.1,1.15,4.4],0.03],
        [[-4.8,0,4.4],[-4.8,1.15,4.4],0.03],
        [[-4.5,0,4.4],[-4.5,1.15,4.4],0.03],
        [[-4.2,0,4.4],[-4.2,1.15,4.4],0.03],
        [[-3.9,0,4.4],[-3.9,1.15,4.4],0.03],
        [[-3.6,0,4.4],[-3.6,1.15,4.4],0.03],
        [[-3.3,0,4.4],[-3.3,1.15,4.4],0.03],
        [[-3,0,4.4],[-3,1.15,4.4],0.03],
        [[-2.7,0,4.4],[-2.7,1.15,4.4],0.03],
        [[-2.4,0,4.4],[-2.4,1.15,4.4],0.03],
        [[-2.1,0,4.4],[-2.1,1.15,4.4],0.03],
        [[-1.8,0,4.4],[-1.8,1.15,4.4],0.03],
        [[-1.5,0,4.4],[-1.5,1.15,4.4],0.03],
        [[-1.2,0,4.4],[-1.2,1.15,4.4],0.03],
        [[1.2,0,4.4],[1.2,1.15,4.4],0.03],
        [[1.5,0,4.4],[1.5,1.15,4.4],0.03],
        [[1.8,0,4.4],[1.8,1.15,4.4],0.03],
        [[2.1,0,4.4],[2.1,1.15,4.4],0.03],
        [[2.4,0,4.4],[2.4,1.15,4.4],0.03],
        [[2.7,0,4.4],[2.7,1.15,4.4],0.03],
        [[3,0,4.4],[3,1.15,4.4],0.03],
        [[3.3,0,4.4],[3.3,1.15,4.4],0.03],
        [[3.6,0,4.4],[3.6,1.15,4.4],0.03],
        [[3.9,0,4.4],[3.9,1.15,4.4],0.03],
        [[4.2,0,4.4],[4.2,1.15,4.4],0.03],
        [[4.5,0,4.4],[4.5,1.15,4.4],0.03],
        [[4.8,0,4.4],[4.8,1.15,4.4],0.03],
        [[5.1,0,4.4],[5.1,1.15,4.4],0.03],
        [[5.4,0,4.4],[5.4,1.15,4.4],0.03],
        [[5.7,0,4.4],[5.7,1.15,4.4],0.03],
        [[6,0,4.4],[6,1.15,4.4],0.03],
        [[6.3,0,4.4],[6.3,1.15,4.4],0.03],
        [[6.6,0,4.4],[6.6,1.15,4.4],0.03],
        [[6.9,0,4.4],[6.9,1.15,4.4],0.03],
        [[7.2,0,4.4],[7.2,1.15,4.4],0.03],
        [[7.5,0,4.4],[7.5,1.15,4.4],0.03],
        [[7.8,0,4.4],[7.8,1.15,4.4],0.03],
        [[-7.8,1,4.4],[-0.9,1,4.4],0.05],
        [[0.9,1,4.4],[7.8,1,4.4],0.05]
      ],
      color: '26272a',
      near: 2
    },
    {
      t: 'statue',
      kind: 'lion',
      pose: 'sit',
      at: [-1.75,3.7],
      h: 1.15,
      pedestal: [0.75,0.85],
      color: 'cbc7bc',
      stone: 'b9b5aa'
    },
    {
      t: 'statue',
      kind: 'lion',
      pose: 'sit',
      at: [1.75,3.7],
      h: 1.15,
      pedestal: [0.75,0.85],
      color: 'cbc7bc',
      stone: 'b9b5aa'
    },
    { t: 'flag', at: [5.4,4.9], h: 9.5, color: 'c4291f' },
    { t: 'rods', lines: [[[-2.3,0,4.9],[-2.3,10,4.9],0.07]], color: '9a9a98' }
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
