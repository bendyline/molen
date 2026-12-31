// Christ Church Cathedral, Dublin: Christ Church Cathedral in Dublin: a grey stone cross with a square central tower bearing corner turrets and a small pointed roof, steep dark roofs, transept gables between pointed turrets and a buttressed nave.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'christ_church_cathedral_dublin',
  title: 'Christ Church Cathedral, Dublin',
  anchor: [-6.2712044,53.3434258],
  heading: 85,
  description: 'Christ Church Cathedral in Dublin: a grey stone cross with a square central tower bearing corner turrets and a small pointed roof, steep dark roofs, transept gables between pointed turrets and a buttressed nave.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -22.8,
    z: -35.6,
    step: 6,
    nx: 9,
    h: [-0.2,-0.1,0,0.1,0.2,0.3,0.3,0.4,0.4,-0.2,-0.1,0,0.1,0.2,0.3,0.3,0.3,0.3,-0.2,-0.1,0,0.1,0.2,0.2,0.3,0.3,0.3,-0.2,0,0.1,0.1,0.1,0.2,0.2,0.3,0.3,-0.3,-0.1,0,0.1,0.1,0.1,0.2,0.2,0.3,-0.4,-0.2,-0.1,0,0.1,0.1,0.2,0.2,0.2,-0.5,-0.3,-0.2,-0.1,0,0.1,0.1,0.1,0.1,-0.6,-0.5,-0.3,-0.1,-0.1,0,0.1,0.1,0.1,-0.8,-0.6,-0.4,-0.2,-0.1,0,0,0.1,0.1,-0.9,-0.7,-0.5,-0.3,-0.2,-0.1,0,0,0.1,-1.1,-0.9,-0.6,-0.4,-0.3,-0.2,0,0,0.1,-1.3,-1,-0.8,-0.5,-0.4,-0.2,0,0,0,-1.5,-1.2,-0.9,-0.7,-0.4,-0.3,-0.1,-0.1,-0.1]
  }
};

const design = {
  tone: { wall: '9a958a', trim: 'b4aea0', roof: '5b6068', base: '807b72', glass: '2c3036', door: '4a3424' },
  mat: { wall: 'stone_limestone', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-2.7,13.95,10.6,30.9,0] },
      h: 15.5,
      floors: [8,7.5],
      face: { style: 'lancet', bay: 2.6, w: 1, h: 0.62, rows: { "0": 'blank' } },
      faces: {  },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.2, color: '5b6068', gableColor: '9a958a', maxGable: 20, verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-10.95,13.799999999999999,5.9,30.8,0] },
      h: 8,
      floors: 1,
      face: { style: 'gothic', bay: 4.4, w: 1.8, h: 0.58, surround: 'hood' },
      cornice: 'simple',
      roof: { type: 'shed', down: 180, pitch: 26, color: '5b6068' },
      y: 0.02
    },
    {
      of: { rect: [5.3,13.9,5.4,30.8,0] },
      h: 8,
      floors: 1,
      face: { style: 'gothic', bay: 4.4, w: 1.8, h: 0.58, surround: 'hood' },
      cornice: 'simple',
      roof: { type: 'shed', down: 0, pitch: 26, color: '5b6068' },
      y: 0.02
    },
    {
      of: { rect: [7.8,-6.7,10.4,10.6,0] },
      h: 16,
      floors: [7,5,4],
      face: { style: 'lancet', bay: 2.6, w: 1, h: 0.62 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.2, color: '5b6068', gableColor: '9a958a', maxGable: 20, verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-12.7,-6.8,9.399999999999999,10.6,0] },
      h: 16,
      floors: [7,5,4],
      face: { style: 'lancet', bay: 2.6, w: 1, h: 0.62 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.2, color: '5b6068', gableColor: '9a958a', maxGable: 20, verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-2.6,-6.75,10.8,10.5,0] },
      h: 32,
      floors: [18,4,10],
      face: { style: 'lancet', bay: 2.8, w: 1.3, h: 0.76, rows: { "0": 'blank', "1": 'blank' } },
      courses: [2],
      cornice: 'corbel',
      corniceScale: 1.4,
      roof: { type: 'flat', parapet: 1.2, crenel: { w: 0.7, gap: 0.5, h: 0.8 } },
      y: 0.02
    },
    {
      of: { rect: [-2.5999999999999996,-17.5,10,11,0] },
      h: 13,
      floors: [6,7],
      face: { style: 'lancet', bay: 2.6, w: 1, h: 0.62 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 44, dir: 90, over: 0.2, color: '5b6068', gableColor: '9a958a', maxGable: 20, verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-2.2,-26.7,6.6,9.399999999999999,0] },
      h: 8.6,
      floors: 1,
      face: { style: 'gothic', bay: 4.4, w: 1.8, h: 0.58, surround: 'hood' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 48, dir: 90, over: 0.2, color: '5b6068', gableColor: '9a958a', maxGable: 20, verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-8.25,-24.700000000000003,5.699999999999999,8.2,0] },
      h: 7.6,
      floors: 1,
      face: { style: 'gothic', bay: 4.4, w: 1.8, h: 0.58, surround: 'hood' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 44, dir: 90, over: 0.2, color: '5b6068', gableColor: '9a958a', maxGable: 20, verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [3.4499999999999997,-24.9,5.3,8.2,0] },
      h: 7.6,
      floors: 1,
      face: { style: 'gothic', bay: 4.4, w: 1.8, h: 0.58, surround: 'hood' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 44, dir: 90, over: 0.2, color: '5b6068', gableColor: '9a958a', maxGable: 20, verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-10.6,-16.5,6,9,0] },
      h: 7,
      floors: 1,
      face: { style: 'gothic', bay: 4.4, w: 1.8, h: 0.58, surround: 'hood' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 34, color: '5b6068' },
      y: 0.02
    },
    {
      of: { rect: [6,-16,7.199999999999999,8,0] },
      h: 7,
      floors: 1,
      face: { style: 'gothic', bay: 4.4, w: 1.8, h: 0.58, surround: 'hood' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 34, color: '5b6068' },
      y: 0.02
    },
    {
      of: { rect: [10.7,26.7,15.399999999999999,5.399999999999999,0] },
      h: 8,
      floors: 1,
      face: { style: 'gothic', bay: 4.4, w: 1.8, h: 0.58, surround: 'hood' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.2, color: '5b6068', gableColor: '9a958a', maxGable: 20, verge: 'coped' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'turned', at: [-2.6,-6.75], n: 4, deg: 45, slot: 'roof', layers: [[33.2,5.6],[41,0.12]] },
    { t: 'finial', at: [-2.6,41,-6.75], h: 2, kind: 'cross' },
    {
      t: 'turned',
      at: [-8,-12],
      n: 8,
      slot: 'wall',
      layers: [[29,1.05],[34.4,1.05],[34.58,1.3125],[34.94,1.05],[38,0.08]]
    },
    {
      t: 'turned',
      at: [2.8,-12],
      n: 8,
      slot: 'wall',
      layers: [[29,1.05],[34.4,1.05],[34.58,1.3125],[34.94,1.05],[38,0.08]]
    },
    {
      t: 'turned',
      at: [-8,-1.5],
      n: 8,
      slot: 'wall',
      layers: [[29,1.05],[34.4,1.05],[34.58,1.3125],[34.94,1.05],[38,0.08]]
    },
    {
      t: 'turned',
      at: [2.8,-1.5],
      n: 8,
      slot: 'wall',
      layers: [[29,1.05],[34.4,1.05],[34.58,1.3125],[34.94,1.05],[38,0.08]]
    },
    {
      t: 'turned',
      at: [13,-12],
      n: 8,
      slot: 'wall',
      layers: [[0,1.15],[13.2,1.15],[13.64,1.4375],[14.520000000000001,1.15],[22,0.08]]
    },
    {
      t: 'turned',
      at: [13,-1.4],
      n: 8,
      slot: 'wall',
      layers: [[0,1.15],[13.2,1.15],[13.64,1.4375],[14.520000000000001,1.15],[22,0.08]]
    },
    {
      t: 'turned',
      at: [-17.4,-12.1],
      n: 8,
      slot: 'wall',
      layers: [[0,1.15],[13.2,1.15],[13.64,1.4375],[14.520000000000001,1.15],[22,0.08]]
    },
    {
      t: 'turned',
      at: [-17.4,-1.5],
      n: 8,
      slot: 'wall',
      layers: [[0,1.15],[13.2,1.15],[13.64,1.4375],[14.520000000000001,1.15],[22,0.08]]
    },
    {
      t: 'turned',
      at: [-8,29.4],
      n: 8,
      slot: 'wall',
      layers: [[0,0.9],[12.6,0.9],[13.02,1.125],[13.860000000000001,0.9],[21,0.08]]
    },
    {
      t: 'turned',
      at: [2.6,29.4],
      n: 8,
      slot: 'wall',
      layers: [[0,0.9],[12.6,0.9],[13.02,1.125],[13.860000000000001,0.9],[21,0.08]]
    },
    { t: 'buttresses', mass: 1, edges: [3], bay: 4.6, w: 0.8, d: 1.2, h: 9, pinnacle: 2.4 },
    { t: 'buttresses', mass: 2, edges: [1], bay: 4.6, w: 0.8, d: 1.2, h: 9, pinnacle: 2.4 },
    { t: 'window', mass: 3, edge: 1, y: 6, w: 4, h: 6, head: 'round' },
    { t: 'door', mass: 3, edge: 1, w: 2.4, h: 4, head: 'round', surround: 'arch' },
    { t: 'window', mass: 0, edge: 0, y: 6, w: 5, h: 7, head: 'pointed' },
    { t: 'door', mass: 0, edge: 0, w: 2.6, h: 4.4, head: 'pointed', surround: 'arch' }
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
