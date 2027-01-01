// Castle of Santa Maria da Feira: Castle keep of weathered grey granite with four tall square corner towers, each capped by a stone cone ringed with small pinnacles, merloned walls between them, a stair ramp to the door and low ward walls around.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_of_santa_maria_da_feira',
  title: 'Castle of Santa Maria da Feira',
  anchor: [-8.54260976,40.92087431],
  heading: -53.97262661,
  description: 'Castle keep of weathered grey granite with four tall square corner towers, each capped by a stone cone ringed with small pinnacles, merloned walls between them, a stair ramp to the door and low ward walls around.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-9.63,-5.89],[-9.23,6.92],[9.6,6.35],[9.07,-6.66]]}],
  parts: [],
  ground: {
    x: -34,
    z: -31,
    step: 6,
    nx: 13,
    h: [-3.1,-3.4,-3.7,-4.1,-4.4,-4.7,-5.1,-5.4,-5.8,-6.2,-6.6,-7.1,-7.5,-2,-2.3,-2.7,-3.2,-3.5,-3.9,-4.2,-4.5,-4.9,-5.3,-5.7,-6.2,-6.6,-1,-1.3,-1.8,-2.2,-2.6,-3,-3.3,-3.6,-4,-4.4,-4.8,-5.3,-5.8,0,-0.4,-0.8,-1.2,-1.6,-2,-2.4,-2.7,-3.1,-3.5,-4,-4.4,-4.9,1,0.6,0.3,-0.2,-0.6,-1,-1.4,-1.7,-2.2,-2.6,-3.1,-3.5,-4,2.1,1.7,1.3,0.9,0.5,0.1,-0.3,-0.7,-1.2,-1.7,-2.1,-2.6,-3.1,3.3,2.9,2.4,2,1.6,1.2,0.8,0.2,-0.2,-0.7,-1.2,-1.6,-2.2,4.5,4,3.6,3.2,2.8,2.3,1.8,1.3,0.7,0.3,-0.2,-0.7,-1.2,5.7,5.2,4.8,4.3,3.9,3.4,2.9,2.3,1.8,1.3,0.8,0.3,-0.2,6.9,6.4,6,5.4,4.9,4.4,4,3.4,2.9,2.4,1.9,1.3,0.8]
  }
};

const design = {
  front: 1,
  tone: { wall: '9a958a', wall2: '8d887d', trim: 'b9b3a5', roof: '9b958a', base: '837d70', glass: '2b2a28', door: '4a3828' },
  mat: { wall: 'stone_ashlar', wall2: 'stone_drywall', roof: 'stone_ashlar', trim: 'stone_ashlar' },
  masses: [
    {
      of: 'plan',
      h: 17,
      floors: [6,5.5,5.5],
      face: { style: 'slits', bay: 6, w: 0.6, rows: { "2": { style: 'gothic', bay: 6, w: 1, h: 0.4 } } },
      base: { h: 1.4, out: 0.3 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.5, crenel: { w: 1.3, gap: 1, h: 1.1, style: 'pointed' } }
    },
    {
      of: { rect: [-7.9,-7.4,3.9,3.9,0] },
      h: 23,
      floors: [6,6,5.5,5.5],
      face: { style: 'slits', bay: 3.9, w: 0.5 },
      cornice: 'corbel',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.7 },
      y: 0.02
    },
    {
      of: { rect: [3.6,-7.7,3.9,3.9,0] },
      h: 23,
      floors: [6,6,5.5,5.5],
      face: { style: 'slits', bay: 3.9, w: 0.5 },
      cornice: 'corbel',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.7 },
      y: 0.02
    },
    {
      of: { rect: [-8.1,8.4,3.9,3.9,0] },
      h: 23,
      floors: [6,6,5.5,5.5],
      face: { style: 'slits', bay: 3.9, w: 0.5 },
      cornice: 'corbel',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.7 },
      y: 0.02
    },
    {
      of: { rect: [8.2,8.1,3.9,3.9,0] },
      h: 23,
      floors: [6,6,5.5,5.5],
      face: { style: 'slits', bay: 3.9, w: 0.5 },
      cornice: 'corbel',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.7 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'turned', at: [-7.9,-7.4], n: 8, slot: 'roof', color: '9b958a', layers: [[23.7,1.7],[24.3,1.55],[29.2,0.08]] },
    { t: 'finial', at: [-7.9,29.1,-7.4], h: 1, kind: 'ball', color: 'b9b3a5' },
    {
      t: 'turned',
      near: 1,
      at: [-9.5,-9],
      n: 6,
      slot: 'roof',
      color: '9b958a',
      layers: [[23.7,0.38],[24.8,0.36],[26.4,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-6.300000000000001,-9],
      n: 6,
      slot: 'roof',
      color: '9b958a',
      layers: [[23.7,0.38],[24.8,0.36],[26.4,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-6.300000000000001,-5.800000000000001],
      n: 6,
      slot: 'roof',
      color: '9b958a',
      layers: [[23.7,0.38],[24.8,0.36],[26.4,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-9.5,-5.800000000000001],
      n: 6,
      slot: 'roof',
      color: '9b958a',
      layers: [[23.7,0.38],[24.8,0.36],[26.4,0.03]]
    },
    { t: 'turned', at: [3.6,-7.7], n: 8, slot: 'roof', color: '9b958a', layers: [[23.7,1.7],[24.3,1.55],[29.2,0.08]] },
    { t: 'finial', at: [3.6,29.1,-7.7], h: 1, kind: 'ball', color: 'b9b3a5' },
    {
      t: 'turned',
      near: 1,
      at: [2,-9.3],
      n: 6,
      slot: 'roof',
      color: '9b958a',
      layers: [[23.7,0.38],[24.8,0.36],[26.4,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [5.2,-9.3],
      n: 6,
      slot: 'roof',
      color: '9b958a',
      layers: [[23.7,0.38],[24.8,0.36],[26.4,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [5.2,-6.1],
      n: 6,
      slot: 'roof',
      color: '9b958a',
      layers: [[23.7,0.38],[24.8,0.36],[26.4,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [2,-6.1],
      n: 6,
      slot: 'roof',
      color: '9b958a',
      layers: [[23.7,0.38],[24.8,0.36],[26.4,0.03]]
    },
    { t: 'turned', at: [-8.1,8.4], n: 8, slot: 'roof', color: '9b958a', layers: [[23.7,1.7],[24.3,1.55],[29.2,0.08]] },
    { t: 'finial', at: [-8.1,29.1,8.4], h: 1, kind: 'ball', color: 'b9b3a5' },
    {
      t: 'turned',
      near: 1,
      at: [-9.7,6.800000000000001],
      n: 6,
      slot: 'roof',
      color: '9b958a',
      layers: [[23.7,0.38],[24.8,0.36],[26.4,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-6.5,6.800000000000001],
      n: 6,
      slot: 'roof',
      color: '9b958a',
      layers: [[23.7,0.38],[24.8,0.36],[26.4,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-6.5,10],
      n: 6,
      slot: 'roof',
      color: '9b958a',
      layers: [[23.7,0.38],[24.8,0.36],[26.4,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-9.7,10],
      n: 6,
      slot: 'roof',
      color: '9b958a',
      layers: [[23.7,0.38],[24.8,0.36],[26.4,0.03]]
    },
    { t: 'turned', at: [8.2,8.1], n: 8, slot: 'roof', color: '9b958a', layers: [[23.7,1.7],[24.3,1.55],[29.2,0.08]] },
    { t: 'finial', at: [8.2,29.1,8.1], h: 1, kind: 'ball', color: 'b9b3a5' },
    {
      t: 'turned',
      near: 1,
      at: [6.6,6.5],
      n: 6,
      slot: 'roof',
      color: '9b958a',
      layers: [[23.7,0.38],[24.8,0.36],[26.4,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [9.799999999999999,6.5],
      n: 6,
      slot: 'roof',
      color: '9b958a',
      layers: [[23.7,0.38],[24.8,0.36],[26.4,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [9.799999999999999,9.7],
      n: 6,
      slot: 'roof',
      color: '9b958a',
      layers: [[23.7,0.38],[24.8,0.36],[26.4,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [6.6,9.7],
      n: 6,
      slot: 'roof',
      color: '9b958a',
      layers: [[23.7,0.38],[24.8,0.36],[26.4,0.03]]
    },
    { t: 'door', mass: 0, edge: 1, w: 1.8, h: 3.4, head: 'round', y: 3.2 },
    { t: 'steps', mass: 0, edge: 1, n: 12, w: 2.6, h: 3.2, out: 6 },
    {
      t: 'wall',
      path: [[-10,10],[-22,12],[-27,-2],[-21,-18],[-4,-24],[14,-24],[26,-12],[27,4],[19,14],[10.5,10]],
      thick: 1.8,
      h: 4.6,
      color: '8d887d',
      crenel: { w: 1.2, gap: 0.9, h: 1, style: 'pointed' }
    },
    { t: 'tower', near: 1, at: [-27,-2], w: 4.4, h: 7, faces: {  }, belfry: false, top: 'crenel', deg: 20, y: 0.02 },
    { t: 'tower', near: 1, at: [14,-24], w: 4.4, h: 7, faces: {  }, belfry: false, top: 'crenel', deg: 20, y: 0.02 },
    { t: 'tower', near: 1, at: [27,4], w: 4.4, h: 7, faces: {  }, belfry: false, top: 'crenel', deg: 20, y: 0.02 }
  ],
  bury: 0.96
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
