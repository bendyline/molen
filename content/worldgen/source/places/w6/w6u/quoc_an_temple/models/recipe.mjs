// Quốc Ân Temple: A broad temple hall under two tiers of red-brown tiled roofs with a red colonnade, set behind a garden with two small octagonal pavilions and a dark stone gate of four tall posts at the road.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'quoc_an_temple',
  title: 'Quốc Ân Temple',
  anchor: [107.5877555,16.4429989],
  heading: -0.731321,
  description: 'A broad temple hall under two tiers of red-brown tiled roofs with a red colonnade, set behind a garden with two small octagonal pavilions and a dark stone gate of four tall posts at the road.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -26,
    z: -24.6,
    step: 6,
    nx: 9,
    h: [1.7,1.9,2.1,2.4,2.6,2.6,2.5,2.5,2.6,1.1,1.2,1.4,1.7,2,2.2,2.3,2.3,2.3,0.4,0.5,0.7,1,1.3,1.6,1.9,1.8,1.6,-0.3,-0.2,0.1,0.4,0.6,0.9,1.1,1.1,0.9,-1.2,-0.9,-0.6,-0.3,0,0.1,0.2,0.2,0.3,-1.5,-1.6,-1.3,-1,-0.9,-0.8,-0.8,-0.7,-0.7,-1.6,-1.9,-2,-1.8,-1.7,-1.7,-1.8,-1.7,-1.6,-1.6,-1.9,-2.4,-2.5,-2.4,-2.4,-2.6,-2.7,-2.6,-1.5,-1.9,-2.4,-2.9,-3,-3,-3.2,-3.4,-3.5,-1.5,-2,-2.4,-2.9,-3.3,-3.5,-3.7,-3.9,-4.3,-1.8,-2,-2.5,-2.9,-3.4,-3.8,-4.1,-4.3,-4.5,-2,-2.3,-2.5,-2.9,-3.4,-3.9,-4.4,-4.6,-4.8,-2.3,-2.5,-2.7,-3,-3.4,-3.9,-4.4,-4.8,-5,-2.5,-2.7,-2.9,-3.1,-3.5,-4.1,-4.6,-5,-5.2,-2.9,-3,-3.2,-3.4,-3.9,-4.4,-4.9,-5.2,-5.5]
  }
};

const design = {
  front: 0,
  tone: { wall: '8a3a2a', wall2: 'd8cfb8', trim: '6a3024', roof: '8e5040', base: '9a968a', door: '5a2418', glass: '2c201c' },
  mat: { wall: 'wood_vertical', wall2: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-5.2,3.6,25,22,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.6, w: 1.8 },
      base: { h: 0.8, out: 0.4 },
      roof: { type: 'flared', pitch: 24, over: 1.2, lift: 0.6, top: 7 }
    },
    {
      of: { rect: [-5.2,3.6,18,14,0] },
      y: 6.4,
      h: 1.7,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 2.2, w: 1.2, h: 0.55 },
      roof: { type: 'irimoya', pitch: 28, over: 1.3, lift: 0.7, gablet: 0.6 }
    },
    {
      of: { rect: [10.2,-13.8,9.6,13,0] },
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 2.6, w: 1.4 },
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.6 }
    }
  ],
  parts: [
    { t: 'colonnade', mass: 0, edges: 'all', depth: 1.3, h: 4.4, bay: 3.1, r: 0.2, roof: 0, beam: 0.3 },
    { t: 'ridge', at: [-5.2,3.6], w: 11.5, y: 11.6, h: 0.8, tail: 1.2, color: 'a86048', deg: 0 },
    { t: 'box', at: [-5.2,12.2,3.6], size: [0.8,0.8,0.5], color: 'c98a4a', deg: 0 },
    { t: 'steps', mass: 0, edge: 2, w: 9, n: 4, h: 0.8, out: 1.6 },
    {
      t: 'turned',
      at: [-17,29],
      layers: [[0,2.1],[0.6,2.1],[0.6,1.6],[3.4,1.6],[3.4,1.9],[3.7,1.9]],
      n: 8,
      color: 'b4c0c4'
    },
    { t: 'turned', at: [-17,29], layers: [[3.7,2.4],[4.5,1.8],[5.2,0.9],[5.5,0.3],[6.2,0.05]], n: 8, color: 'c06a42' },
    { t: 'box', at: [-17,0.6,30.5], size: [1,2,0.12], color: '5a2a20', deg: 0, near: 2 },
    {
      t: 'turned',
      at: [8,29],
      layers: [[0,2.1],[0.6,2.1],[0.6,1.6],[3.4,1.6],[3.4,1.9],[3.7,1.9]],
      n: 8,
      color: 'b4c0c4'
    },
    { t: 'turned', at: [8,29], layers: [[3.7,2.4],[4.5,1.8],[5.2,0.9],[5.5,0.3],[6.2,0.05]], n: 8, color: 'c06a42' },
    { t: 'box', at: [8,0.6,30.5], size: [1,2,0.12], color: '5a2a20', deg: 0, near: 2 },
    { t: 'box', at: [-10.2,0,52], size: [1.1,5.2,1.1], color: '8b877c', deg: 0 },
    { t: 'box', at: [-10.2,5.2,52], size: [1.5,0.3,1.5], color: '6f6b62', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [-10.2,52],
      layers: [[5.5,0.55],[5.9,0.35],[6.15,0.5],[6.65,0.06]],
      n: 8,
      color: '77736a',
      near: 1
    },
    { t: 'box', at: [-10.2,1.3,52.6], size: [0.5,3,0.06], color: '3a382f', deg: 0, near: 2 },
    { t: 'box', at: [-7,0,52], size: [1.1,6.9,1.1], color: '8b877c', deg: 0 },
    { t: 'box', at: [-7,6.9,52], size: [1.5,0.3,1.5], color: '6f6b62', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [-7,52],
      layers: [[7.2,0.55],[7.6000000000000005,0.35],[7.8500000000000005,0.5],[8.35,0.06]],
      n: 8,
      color: '77736a',
      near: 1
    },
    { t: 'box', at: [-7,1.3,52.6], size: [0.5,4.7,0.06], color: '3a382f', deg: 0, near: 2 },
    { t: 'box', at: [-3,0,52], size: [1.1,6.9,1.1], color: '8b877c', deg: 0 },
    { t: 'box', at: [-3,6.9,52], size: [1.5,0.3,1.5], color: '6f6b62', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [-3,52],
      layers: [[7.2,0.55],[7.6000000000000005,0.35],[7.8500000000000005,0.5],[8.35,0.06]],
      n: 8,
      color: '77736a',
      near: 1
    },
    { t: 'box', at: [-3,1.3,52.6], size: [0.5,4.7,0.06], color: '3a382f', deg: 0, near: 2 },
    { t: 'box', at: [0.2,0,52], size: [1.1,5.2,1.1], color: '8b877c', deg: 0 },
    { t: 'box', at: [0.2,5.2,52], size: [1.5,0.3,1.5], color: '6f6b62', deg: 0, near: 1 },
    { t: 'turned', at: [0.2,52], layers: [[5.5,0.55],[5.9,0.35],[6.15,0.5],[6.65,0.06]], n: 8, color: '77736a', near: 1 },
    { t: 'box', at: [0.2,1.3,52.6], size: [0.5,3,0.06], color: '3a382f', deg: 0, near: 2 },
    { t: 'box', at: [-5,5.2,52], size: [2.9,0.9,0.7], color: '8b877c', deg: 0 },
    { t: 'box', at: [-5,5.34,52.38], size: [2.4,0.58,0.05], color: '34372f', deg: 0, near: 1 },
    { t: 'box', at: [-5,6.1000000000000005,52], size: [2.9,0.25,1], color: '5f5b52', deg: 0, near: 1 },
    { t: 'box', at: [-5,6.4,52], size: [2.9,0.9,0.7], color: '8b877c', deg: 0 },
    { t: 'box', at: [-5,6.54,52.38], size: [2.4,0.58,0.05], color: '34372f', deg: 0, near: 1 },
    { t: 'box', at: [-5,7.300000000000001,52], size: [2.9,0.25,1], color: '5f5b52', deg: 0, near: 1 },
    { t: 'box', at: [-8.6,4.2,52], size: [2.1,0.9,0.7], color: '8b877c', deg: 0 },
    { t: 'box', at: [-8.6,4.34,52.38], size: [1.6,0.58,0.05], color: '34372f', deg: 0, near: 1 },
    { t: 'box', at: [-8.6,5.1000000000000005,52], size: [2.1,0.25,1], color: '5f5b52', deg: 0, near: 1 },
    { t: 'box', at: [-1.4,4.2,52], size: [2.1,0.9,0.7], color: '8b877c', deg: 0 },
    { t: 'box', at: [-1.4,4.34,52.38], size: [1.6,0.58,0.05], color: '34372f', deg: 0, near: 1 },
    { t: 'box', at: [-1.4,5.1000000000000005,52], size: [2.1,0.25,1], color: '5f5b52', deg: 0, near: 1 },
    { t: 'box', at: [-5,7.55,52], size: [1.6,0.6,0.4], color: '6f6b62', deg: 0 },
    { t: 'box', at: [-5,8.15,52], size: [0.6,0.5,0.35], color: '6f6b62', deg: 0 },
    { t: 'wall', path: [[-22,52],[-10.8,52]], h: 1.4, thick: 0.4, color: '8b877c' },
    { t: 'wall', path: [[0.8,52],[13,52]], h: 1.4, thick: 0.4, color: '8b877c' },
    { t: 'box', at: [-22,0,52], size: [0.7,1.9,0.7], color: '77736a', deg: 0, near: 2 },
    { t: 'box', at: [-18,0,52], size: [0.7,1.9,0.7], color: '77736a', deg: 0, near: 2 },
    { t: 'box', at: [-14,0,52], size: [0.7,1.9,0.7], color: '77736a', deg: 0, near: 2 },
    { t: 'box', at: [4.6,0,52], size: [0.7,1.9,0.7], color: '77736a', deg: 0, near: 2 },
    { t: 'box', at: [8.8,0,52], size: [0.7,1.9,0.7], color: '77736a', deg: 0, near: 2 },
    { t: 'box', at: [13,0,52], size: [0.7,1.9,0.7], color: '77736a', deg: 0, near: 2 }
  ],
  eastern: 'vn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
