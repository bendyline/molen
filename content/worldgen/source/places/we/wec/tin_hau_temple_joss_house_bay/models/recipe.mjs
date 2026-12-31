// Tin Hau Temple, Joss House Bay: The Great Temple of Tin Hau at Joss House Bay: low halls of pale blue-grey brick under green glazed roofs with white gable ends, a middle porch on stone columns, red arched side doors and a stone altar table on the terrace.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tin_hau_temple_joss_house_bay',
  title: 'Tin Hau Temple, Joss House Bay',
  anchor: [114.28995146,22.27059551],
  heading: 35.53767779,
  description: 'The Great Temple of Tin Hau at Joss House Bay: low halls of pale blue-grey brick under green glazed roofs with white gable ends, a middle porch on stone columns, red arched side doors and a stone altar table on the terrace.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -21,
    z: -12,
    step: 6,
    nx: 8,
    h: [1.6,1.8,2.1,2.3,2.5,3,3.7,4.4,0.1,0.4,0.6,0.9,1.4,1.8,2.4,3.1,-1.3,-1,-0.6,-0.2,0.2,0.7,1.1,1.6,-2.6,-2.2,-1.8,-1.4,-0.9,-0.5,-0.3,0,-3.7,-3.3,-2.9,-2.5,-2.2,-1.9,-1.7,-1.5,-4.9,-4.4,-4,-3.7,-3.5,-3.3,-3.1,-2.9,-6,-5.6,-5.2,-4.9,-4.7,-4.6,-4.5,-4.4]
  }
};

const design = {
  tone: { wall: '9fb0ba', trim: 'd8d2c2', roof: '2f8a6a', base: 'b0aa9c', glass: '241410', door: 'b8301c' },
  mat: { wall: 'brick', roof: 'tile_glazed', trim: 'stone_granite', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,-0.8,10,13,0] },
      h: 5,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 28, dir: 0, over: 0.6, verge: 'coped', gableColor: 'eeebe2', color: '2f8a6a' },
      y: 0.02,
      color: '9fb0ba'
    },
    {
      of: { rect: [-8.9,0.1,7.8,15,0] },
      h: 3.9,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 28, dir: 0, over: 0.6, verge: 'coped', gableColor: 'eeebe2', color: '2f8a6a' },
      y: 0.02,
      color: '9fb0ba'
    },
    {
      of: { rect: [8.9,0.1,7.8,15,0] },
      h: 3.9,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 28, dir: 0, over: 0.6, verge: 'coped', gableColor: 'eeebe2', color: '2f8a6a' },
      y: 0.02,
      color: '9fb0ba'
    },
    {
      of: { rect: [-14.5,12.5,3.4,3.4,0] },
      h: 4,
      floors: 1,
      face: 'blank',
      color: '9a5040',
      cornice: 'simple',
      roof: { type: 'flared', pitch: 30, over: 0.8, lift: 0.4, color: '2f8a6a' },
      y: 0.02
    },
    {
      of: { rect: [-14.5,12.5,2.2,2.2,0] },
      y: 4,
      h: 2.2,
      floors: 1,
      face: { style: 'arched', bay: 2, w: 0.7, h: 0.5 },
      color: '2a2a2a',
      cornice: 'simple',
      roof: { type: 'flared', pitch: 36, over: 0.8, lift: 0.4, color: '2f8a6a' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 2.2, h: 3.3, color: '4a140e' },
    { t: 'door', mass: 1, edge: 0, w: 1.7, h: 3, head: 'round' },
    { t: 'door', mass: 2, edge: 0, w: 1.7, h: 3, head: 'round' },
    {
      t: 'colonnade',
      mass: 0,
      edge: 0,
      depth: 2.8,
      h: 3.9,
      n: 3,
      r: 0.2,
      order: 'square',
      color: 'd8d2c2',
      roofColor: '2f8a6a',
      rise: 0.9,
      beamColor: '6a3a2a'
    },
    {
      t: 'turned',
      near: 1,
      at: [-2,8.3],
      n: 8,
      color: 'c42a1e',
      slot: 'trim',
      layers: [[2.9,0.12600000000000003],[3.04,0.28],[3.264,0.28],[3.404,0.12600000000000003]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-0.7,8.3],
      n: 8,
      color: 'c42a1e',
      slot: 'trim',
      layers: [[2.9,0.12600000000000003],[3.04,0.28],[3.264,0.28],[3.404,0.12600000000000003]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0.7,8.3],
      n: 8,
      color: 'c42a1e',
      slot: 'trim',
      layers: [[2.9,0.12600000000000003],[3.04,0.28],[3.264,0.28],[3.404,0.12600000000000003]]
    },
    {
      t: 'turned',
      near: 1,
      at: [2,8.3],
      n: 8,
      color: 'c42a1e',
      slot: 'trim',
      layers: [[2.9,0.12600000000000003],[3.04,0.28],[3.264,0.28],[3.404,0.12600000000000003]]
    },
    { t: 'box', at: [-3.7,0.6,5.76], size: [1.9,2.6,0.08], color: '6a7070', slot: 'trim', deg: 0 },
    { t: 'box', at: [3.7,0.6,5.76], size: [1.9,2.6,0.08], color: '6a7070', slot: 'trim', deg: 0 },
    { t: 'box', at: [0,3.6,5.9], size: [2.8,0.6,0.12], color: 'e8dcc0', slot: 'trim', deg: 0 },
    { t: 'ridge', at: [0,-0.8], w: 10, y: 8.456111305799613, h: 0.7, tail: 1, deg: 0, color: '2f8a6a', d: 0.45 },
    {
      t: 'boxes',
      near: 1,
      color: '2e8a70',
      slot: 'trim',
      at: [[-4.05,9.056111305799613,-0.8,0.45,0.35,0.3,0],[1.735714285714286,9.056111305799613,-0.8,0.45,0.6499999999999999,0.3,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'd8b23c',
      slot: 'trim',
      at: [[-2.8928571428571432,9.056111305799613,-0.8,0.45,0.5,0.3,0],[2.892857142857143,9.056111305799613,-0.8,0.45,0.35,0.3,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: '2f62a8',
      slot: 'trim',
      at: [[-1.735714285714286,9.056111305799613,-0.8,0.45,0.6499999999999999,0.3,0],[4.05,9.056111305799613,-0.8,0.45,0.5,0.3,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'b8402c',
      slot: 'trim',
      at: [[-0.5785714285714287,9.056111305799613,-0.8,0.45,0.35,0.3,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'e8e0cc',
      slot: 'trim',
      at: [[0.5785714285714283,9.056111305799613,-0.8,0.45,1.1,0.3,0]]
    },
    { t: 'ridge', at: [-8.9,0.1], w: 7.8, y: 7.887820737461091, h: 0.55, tail: 0.8, deg: 0, color: '2f8a6a', d: 0.45 },
    { t: 'ridge', at: [-12.605,0.1], w: 9, y: 7.337820737461091, h: 0.5, tail: 0.7, deg: 90, color: 'eeebe2', d: 0.45 },
    { t: 'ridge', at: [-5.195,0.1], w: 9, y: 7.337820737461091, h: 0.5, tail: 0.7, deg: 90, color: 'eeebe2', d: 0.45 },
    { t: 'ridge', at: [8.9,0.1], w: 7.8, y: 7.887820737461091, h: 0.55, tail: 0.8, deg: 0, color: '2f8a6a', d: 0.45 },
    { t: 'ridge', at: [5.195,0.1], w: 9, y: 7.337820737461091, h: 0.5, tail: 0.7, deg: 90, color: 'eeebe2', d: 0.45 },
    { t: 'ridge', at: [12.605,0.1], w: 9, y: 7.337820737461091, h: 0.5, tail: 0.7, deg: 90, color: 'eeebe2', d: 0.45 },
    { t: 'ridge', at: [-14.5,12.5], w: 1.4, y: 7.2, h: 0.3, tail: 0.5, deg: 0, color: '2f8a6a', d: 0.45 },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e0b4a8',
      at: [[-3,0,12,0.6,1.1,1.1],[3,0,12,0.6,1.1,1.1],[0,1.1,12,7.6,0.35,1.2]]
    },
    { t: 'steps', mass: 0, edge: 0, w: 5, n: 3, h: 0.5, out: 3.2 }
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
