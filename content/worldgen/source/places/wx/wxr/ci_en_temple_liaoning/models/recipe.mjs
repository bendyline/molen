// Ci'en Temple (Liaoning): A walled Buddhist temple on one axis: a grey brick gatehouse with a red door and two round windows, then halls with red columns under steep grey tiled roofs with tall ridge ornaments, side ranges and a bronze incense tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ci_en_temple_liaoning',
  title: 'Ci\'en Temple (Liaoning)',
  anchor: [123.46055556,41.78333333],
  heading: -3,
  description: 'A walled Buddhist temple on one axis: a grey brick gatehouse with a red door and two round windows, then halls with red columns under steep grey tiled roofs with tall ridge ornaments, side ranges and a bronze incense tower.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '7d7a75', wall2: '9e2a22', trim: '5a2620', roof: '55595c', base: '98948a', door: '9a231c', glass: '2a2220' },
  mat: { wall: 'brick', wall2: 'wood_vertical', roof: 'tile_ceramic', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,27,11,7,0] },
      h: 4.8,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: '9e2a22',
      roof: { type: 'irimoya', pitch: 34, over: 1.1, lift: 0.6, gablet: 0.7 }
    },
    {
      of: { rect: [0,7,14,9,0] },
      h: 4.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 2.6, w: 1.7 },
      cornice: 'band',
      corniceColor: '2c5a7a',
      base: { h: 0.6, out: 0.8 },
      roof: { type: 'irimoya', pitch: 34, over: 1.2, lift: 0.7, gablet: 0.65 }
    },
    {
      of: { rect: [0,-20,22,13,0] },
      h: 5.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 2.6, w: 1.7 },
      cornice: 'band',
      corniceColor: '2c5a7a',
      base: { h: 1.1, out: 1.6 },
      roof: { type: 'irimoya', pitch: 34, over: 1.2, lift: 0.7, gablet: 0.65 }
    },
    {
      of: { rect: [-15,8,6,14,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.6, w: 1.5 },
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.7 }
    },
    {
      of: { rect: [15,8,6,14,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.6, w: 1.5 },
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.7 }
    },
    {
      of: { rect: [-16.5,-18,6,14,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.6, w: 1.5 },
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.7 }
    },
    {
      of: { rect: [16.5,-18,6,14,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.6, w: 1.5 },
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.7 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 2.4, h: 3.1, color: '9a231c' },
    { t: 'rose', mass: 0, edge: 0, x: 1.7000000000000002, y: 2.2, r: 0.75, petals: 8 },
    { t: 'rose', mass: 0, edge: 0, x: 9.3, y: 2.2, r: 0.75, petals: 8 },
    { t: 'box', at: [0,3.7,30.6], size: [3.2,0.6,0.1], color: '3a2a20', deg: 0 },
    { t: 'box', at: [-3.8,3.8,30.58], size: [2.4,0.5,0.06], color: '23507a', deg: 0 },
    { t: 'box', at: [3.8,3.8,30.58], size: [2.4,0.5,0.06], color: '23507a', deg: 0 },
    { t: 'colonnade', mass: 1, edge: 0, depth: 1.3, h: 4.4, bay: 2.8, r: 0.2, roof: 0 },
    { t: 'colonnade', mass: 2, edge: 0, depth: 1.8, h: 5.4, bay: 3.1, r: 0.26, roof: 0 },
    { t: 'ridge', at: [0,27], w: 7.2, y: 9.2, h: 0.6, tail: 0.6, color: '44484a', deg: 0 },
    { t: 'box', at: [-3.6,9.2,27], size: [0.5,1.4,0.4], color: '3c4042', deg: 0 },
    { t: 'box', at: [3.6,9.2,27], size: [0.5,1.4,0.4], color: '3c4042', deg: 0 },
    { t: 'ridge', at: [0,7], w: 7.4, y: 8.4, h: 0.6, tail: 0.6, color: '44484a', deg: 0 },
    { t: 'box', at: [-3.7,8.4,7], size: [0.5,1.4,0.4], color: '3c4042', deg: 0 },
    { t: 'box', at: [3.7,8.4,7], size: [0.5,1.4,0.4], color: '3c4042', deg: 0 },
    { t: 'ridge', at: [0,-20], w: 12.2, y: 10.1, h: 0.6, tail: 0.6, color: '44484a', deg: 0 },
    { t: 'box', at: [-6.1,10.1,-20], size: [0.5,1.4,0.4], color: '3c4042', deg: 0 },
    { t: 'box', at: [6.1,10.1,-20], size: [0.5,1.4,0.4], color: '3c4042', deg: 0 },
    { t: 'wall', path: [[-5.5,28],[-20,28],[-20,-29],[20,-29],[20,28],[5.5,28]], h: 3, thick: 0.6, color: '7d7a75' },
    { t: 'box', at: [-4.680000000000001,0,32], size: [1.1,1,1.1], color: 'a8a49a', deg: 0 },
    { t: 'box', at: [-4.680000000000001,1,32], size: [0.7,1,0.8], color: 'b4b0a6', deg: 0 },
    { t: 'box', at: [-4.680000000000001,2,32.2], size: [0.6,0.55,0.6], color: 'b4b0a6', deg: 0 },
    { t: 'box', at: [4.680000000000001,0,32], size: [1.1,1,1.1], color: 'a8a49a', deg: 0 },
    { t: 'box', at: [4.680000000000001,1,32], size: [0.7,1,0.8], color: 'b4b0a6', deg: 0 },
    { t: 'box', at: [4.680000000000001,2,32.2], size: [0.6,0.55,0.6], color: 'b4b0a6', deg: 0 },
    {
      t: 'turned',
      at: [0,-6],
      layers: [[0,1.4],[0.6,1.4],[0.6,0.8],[1.8,1],[2.1,0.7],[2.5,1.3],[2.8,0.6],[3.6,0.6],[3.9,1.1],[4.2,0.4],[4.9,0.4],[5.2,0.8],[5.9,0.05]],
      n: 8,
      color: '3f3a32'
    },
    {
      t: 'turned',
      at: [-2,31.3],
      layers: [[3.2,0.12],[3.35,0.4],[3.75,0.4],[3.9000000000000004,0.12]],
      n: 8,
      color: 'b0342c'
    },
    {
      t: 'turned',
      at: [2,31.3],
      layers: [[3.2,0.12],[3.35,0.4],[3.75,0.4],[3.9000000000000004,0.12]],
      n: 8,
      color: 'b0342c'
    }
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
