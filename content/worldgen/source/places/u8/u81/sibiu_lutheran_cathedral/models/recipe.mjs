// Sibiu Lutheran Cathedral: White-rendered Gothic church with a row of steep gables along the south side, red-brown tile roofs and a tall tower with a clock, four corner turrets and a steep spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sibiu_lutheran_cathedral',
  title: 'Sibiu Lutheran Cathedral',
  anchor: [24.1500835,45.7977731],
  heading: 88,
  description: 'White-rendered Gothic church with a row of steep gables along the south side, red-brown tile roofs and a tall tower with a clock, four corner turrets and a steep spire.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -23.3,
    z: -41.1,
    step: 6,
    nx: 9,
    h: [-2,-1.3,-0.7,-0.2,0.2,0.4,0.5,0.5,0.4,-1.7,-0.9,-0.3,0.2,0.5,0.6,0.7,0.6,0.5,-1.5,-0.7,-0.1,0.4,0.7,0.8,0.8,0.7,0.5,-1.3,-0.4,0.1,0.7,0.9,1,0.9,0.7,0.4,-1.3,-0.5,0.1,0.7,0.9,1,0.9,0.6,0.2,-1.5,-0.7,-0.1,0.5,0.8,0.8,0.7,0.4,0,-1.9,-1.1,-0.4,0.2,0.5,0.6,0.4,0.1,-0.3,-2.5,-1.7,-1,-0.3,-0.1,0.1,-0.1,-0.5,-0.9,-3.1,-2.3,-1.6,-0.9,-0.6,-0.5,-0.7,-1,-1.5,-3.6,-2.9,-2.3,-1.7,-1.5,-1.4,-1.6,-1.9,-2.3,-4.2,-3.5,-3,-2.5,-2.4,-2.4,-2.5,-2.8,-3.2,-4.7,-4.1,-3.6,-3.2,-3.2,-3.2,-3.4,-3.6,-4,-5.3,-4.7,-4.3,-3.9,-4,-4,-4.2,-4.4,-4.8,-5.9,-5.3,-5,-4.6,-4.7,-4.7,-4.9,-5.2,-5.5,-6.4,-5.9,-5.6,-5.3,-5.4,-5.4,-5.6,-5.8,-6.1]
  }
};

const design = {
  front: 23,
  gutter: false,
  tone: { wall: 'e6e0cf', wall2: 'cbb488', roof: '8a4f38', trim: 'bba883', base: '968a74', glass: '39434c', door: '4a3020' },
  mat: { wall: 'plaster_lime', wall2: 'stone_sandstone', roof: 'tile_flat', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0.9,-6.5,16.5,43,0] },
      h: 17.5,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', pitch: 56, dir: 90, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [7.45,-24.3,12.9,7.6,0] },
      h: 12.5,
      floors: 1,
      face: { style: 'gothic', bay: 4.2, w: 1.9, h: 0.7, sillAt: 0.2, lights: [3,3], surround: 'arch', trim: 'b7a684' },
      base: { h: 1, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 57, dir: 0, over: 0.15, verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [8.8,-15,15.600000000000001,10.2,0] },
      h: 12.5,
      floors: 1,
      face: { style: 'gothic', bay: 4.2, w: 1.9, h: 0.7, sillAt: 0.2, lights: [3,3], surround: 'arch', trim: 'b7a684' },
      base: { h: 1, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 57, dir: 0, over: 0.15, verge: 'coped' },
      y: 0.032
    },
    {
      of: { rect: [7.45,-4.6,12.9,7.6,0] },
      h: 12.5,
      floors: 1,
      face: { style: 'gothic', bay: 4.2, w: 1.9, h: 0.7, sillAt: 0.2, lights: [3,3], surround: 'arch', trim: 'b7a684' },
      base: { h: 1, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 57, dir: 0, over: 0.15, verge: 'coped' },
      y: 0.044
    },
    {
      of: { rect: [7.35,11.6,12.7,6.8,0] },
      h: 12.5,
      floors: 1,
      face: { style: 'gothic', bay: 4.2, w: 1.9, h: 0.7, sillAt: 0.2, lights: [3,3], surround: 'arch', trim: 'b7a684' },
      base: { h: 1, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 57, dir: 0, over: 0.15, verge: 'coped' },
      y: 0.05600000000000001
    },
    {
      of: { rect: [7.35,18.3,12.7,6.4,0] },
      h: 12.5,
      floors: 1,
      face: { style: 'gothic', bay: 4.2, w: 1.9, h: 0.7, sillAt: 0.2, lights: [3,3], surround: 'arch', trim: 'b7a684' },
      base: { h: 1, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 57, dir: 0, over: 0.15, verge: 'coped' },
      y: 0.068
    },
    {
      of: { rect: [-5.9,-23.9,19,9,0] },
      h: 12,
      floors: 1,
      face: { style: 'gothic', bay: 4.2, w: 1.9, h: 0.7, sillAt: 0.2, lights: [3,3], surround: 'arch', trim: 'b7a684' },
      base: { h: 1, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 57, dir: 0, over: 0.15, verge: 'coped' },
      y: 0.09
    },
    {
      of: { rect: [-6.5,-13.6,25.2,9.8,0] },
      h: 12.2,
      floors: 1,
      face: { style: 'gothic', bay: 4.2, w: 1.9, h: 0.7, sillAt: 0.2, lights: [3,3], surround: 'arch', trim: 'b7a684' },
      base: { h: 1, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 57, dir: 0, over: 0.15, verge: 'coped' },
      y: 0.1
    },
    {
      of: { rect: [-5,-3.6,25,10,0] },
      h: 12.4,
      floors: 1,
      face: { style: 'gothic', bay: 4.2, w: 1.9, h: 0.7, sillAt: 0.2, lights: [3,3], surround: 'arch', trim: 'b7a684' },
      base: { h: 1, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 57, dir: 0, over: 0.15, verge: 'coped' },
      y: 0.11
    },
    {
      of: { ring: [[6.8,-27.9],[6.8,-33.8],[3.8,-36.8],[0,-36.9],[-3.8,-33.9],[-3.8,-27.9]] },
      h: 16,
      floors: 1,
      face: { style: 'gothic', bay: 4, w: 1.5, h: 0.74, sillAt: 0.2, lights: [3,3], surround: 'arch', trim: 'b7a684' },
      base: { h: 1, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 56, over: 0.2 },
      y: 0.12
    },
    {
      of: { rect: [0.9,29.9,25,14.4,0] },
      h: 11.5,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 1.5, h: 0.7, sillAt: 0.2, lights: [3,3], surround: 'arch', trim: 'b7a684' },
      base: { h: 1, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 52, dir: 0, over: 0.2, verge: 'coped' },
      y: 0.13
    },
    {
      of: { rect: [16.6,3.8,6.4,6.8,0] },
      h: 7.5,
      face: 'blank',
      base: { h: 1, out: 0.12 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 55, dir: 0, over: 0.2, verge: 'coped' },
      y: 0.14
    }
  ],
  parts: [
    { t: 'door', at: [19.85,3.8], deg: -90, w: 2.6, h: 4, head: 'pointed', surround: 'arch' },
    { t: 'buttresses', mass: 10, edges: 'all', n: 1, w: 0.9, d: 1.1, h: 14 },
    { t: 'box', at: [14.3,0,-20.1], size: [1.3,11.4,0.9], slot: 'trim' },
    { t: 'box', at: [14.3,0,-9.8], size: [1.3,11.4,0.9], slot: 'trim' },
    { t: 'box', at: [14.3,0,-0.6], size: [1.3,11.4,0.9], slot: 'trim' },
    { t: 'box', at: [14.3,0,8], size: [1.3,11.4,0.9], slot: 'trim' },
    { t: 'box', at: [14.3,0,15], size: [1.3,11.4,0.9], slot: 'trim' },
    { t: 'box', at: [14.3,0,21.7], size: [1.3,11.4,0.9], slot: 'trim' },
    {
      t: 'tower',
      at: [0.9,15.5],
      w: 10.6,
      h: 45,
      stages: [2.6,1,1],
      shrink: 0.97,
      belfry: { n: 2, w: 1.6, h: 0.55 },
      clock: { r: 2 },
      buttress: false,
      cornice: 'corbel',
      top: 'spire',
      topH: 28,
      topColor: '5f4c40',
      finial: 'ball',
      finialH: 2
    },
    { t: 'turned', at: [-3.9,10.7], n: 8, layers: [[43,1.15],[50,1.15]], slot: 'wall' },
    { t: 'turned', at: [-3.9,10.7], n: 8, layers: [[49.9,1.45],[58,0.05]], slot: 'roof2', color: '6b4c3c' },
    { t: 'turned', at: [5.7,10.7], n: 8, layers: [[43,1.15],[50,1.15]], slot: 'wall' },
    { t: 'turned', at: [5.7,10.7], n: 8, layers: [[49.9,1.45],[58,0.05]], slot: 'roof2', color: '6b4c3c' },
    { t: 'turned', at: [-3.9,20.3], n: 8, layers: [[43,1.15],[50,1.15]], slot: 'wall' },
    { t: 'turned', at: [-3.9,20.3], n: 8, layers: [[49.9,1.45],[58,0.05]], slot: 'roof2', color: '6b4c3c' },
    { t: 'turned', at: [5.7,20.3], n: 8, layers: [[43,1.15],[50,1.15]], slot: 'wall' },
    { t: 'turned', at: [5.7,20.3], n: 8, layers: [[49.9,1.45],[58,0.05]], slot: 'roof2', color: '6b4c3c' },
    { t: 'turned', at: [13.6,9], n: 8, layers: [[0,2],[20,1.85]], slot: 'wall2' },
    { t: 'turned', at: [13.6,9], n: 8, layers: [[19.9,2.2],[27,0.05]], slot: 'roof' }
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
