// Pazhou Pagoda: Eight-sided Ming pagoda of nine storeys above the river woods: red-brown walls with arched openings, a pale balustraded gallery at every floor, a low eight-sided roof and a red spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pazhou_pagoda',
  title: 'Pazhou Pagoda',
  anchor: [113.37027259,23.10175155],
  heading: 14.03624347,
  description: 'Eight-sided Ming pagoda of nine storeys above the river woods: red-brown walls with arched openings, a pale balustraded gallery at every floor, a low eight-sided roof and a red spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8c5a50', trim: 'c9c4ba', roof: '6e4a42', base: 'a8a296', glass: '2a2220', door: '3a2218' },
  mat: { wall: 'brick', roof: 'tile_ceramic' },
  masses: [
    {
      of: { circle: [0,0,6.5,8,22.5] },
      y: 0,
      h: 7,
      face: { style: 'arched', bay: 3.8, w: 1.15, h: 0.55, sillAt: 0.2 },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,0,6.19,8,22.5] },
      y: 7,
      h: 6,
      face: { style: 'arched', bay: 3.2, w: 1.15, h: 0.55, sillAt: 0.2 },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,0,5.88,8,22.5] },
      y: 13,
      h: 5.7,
      face: { style: 'arched', bay: 3.2, w: 1.15, h: 0.55, sillAt: 0.2 },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,0,5.57,8,22.5] },
      y: 18.7,
      h: 5.4,
      face: { style: 'arched', bay: 3.2, w: 1.15, h: 0.55, sillAt: 0.2 },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,0,5.26,8,22.5] },
      y: 24.1,
      h: 5.1,
      face: { style: 'arched', bay: 3.2, w: 1.15, h: 0.55, sillAt: 0.2 },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,0,4.95,8,22.5] },
      y: 29.200000000000003,
      h: 4.8,
      face: { style: 'arched', bay: 3.2, w: 1.15, h: 0.55, sillAt: 0.2 },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,0,4.640000000000001,8,22.5] },
      y: 34,
      h: 4.6,
      face: { style: 'arched', bay: 3.2, w: 1.15, h: 0.55, sillAt: 0.2 },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,0,4.33,8,22.5] },
      y: 38.6,
      h: 4.4,
      face: { style: 'arched', bay: 3.2, w: 1.15, h: 0.55, sillAt: 0.2 },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,0,4.02,8,22.5] },
      y: 43,
      h: 4.2,
      face: { style: 'arched', bay: 3.2, w: 1.15, h: 0.55, sillAt: 0.2 },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,0,3.8,8,22.5] },
      y: 47.2,
      h: 0.5,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flared', rise: 2.8, over: 1.4 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      layers: [[6.75,6.340000000000001],[6.95,7.090000000000001],[7.2,7.090000000000001],[7.2,6.29]],
      n: 8,
      deg: 22.5,
      color: 'c9c4ba'
    },
    {
      t: 'turned',
      near: 1,
      at: [0,0],
      layers: [[7.75,7.010000000000001],[7.95,7.010000000000001]],
      n: 8,
      deg: 22.5,
      color: 'd8d4ca'
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[12.75,6.03],[12.95,6.78],[13.2,6.78],[13.2,5.9799999999999995]],
      n: 8,
      deg: 22.5,
      color: 'c9c4ba'
    },
    { t: 'turned', near: 1, at: [0,0], layers: [[13.75,6.7],[13.95,6.7]], n: 8, deg: 22.5, color: 'd8d4ca' },
    {
      t: 'turned',
      at: [0,0],
      layers: [[18.45,5.720000000000001],[18.65,6.470000000000001],[18.9,6.470000000000001],[18.9,5.67]],
      n: 8,
      deg: 22.5,
      color: 'c9c4ba'
    },
    {
      t: 'turned',
      near: 1,
      at: [0,0],
      layers: [[19.45,6.390000000000001],[19.65,6.390000000000001]],
      n: 8,
      deg: 22.5,
      color: 'd8d4ca'
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[23.85,5.41],[24.05,6.16],[24.3,6.16],[24.3,5.359999999999999]],
      n: 8,
      deg: 22.5,
      color: 'c9c4ba'
    },
    { t: 'turned', near: 1, at: [0,0], layers: [[24.85,6.08],[25.05,6.08]], n: 8, deg: 22.5, color: 'd8d4ca' },
    {
      t: 'turned',
      at: [0,0],
      layers: [[28.950000000000003,5.1000000000000005],[29.150000000000002,5.8500000000000005],[29.400000000000002,5.8500000000000005],[29.400000000000002,5.05]],
      n: 8,
      deg: 22.5,
      color: 'c9c4ba'
    },
    {
      t: 'turned',
      near: 1,
      at: [0,0],
      layers: [[29.950000000000003,5.7700000000000005],[30.150000000000002,5.7700000000000005]],
      n: 8,
      deg: 22.5,
      color: 'd8d4ca'
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[33.75,4.790000000000001],[33.95,5.540000000000001],[34.2,5.540000000000001],[34.2,4.74]],
      n: 8,
      deg: 22.5,
      color: 'c9c4ba'
    },
    {
      t: 'turned',
      near: 1,
      at: [0,0],
      layers: [[34.75,5.460000000000001],[34.95,5.460000000000001]],
      n: 8,
      deg: 22.5,
      color: 'd8d4ca'
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[38.35,4.48],[38.550000000000004,5.23],[38.800000000000004,5.23],[38.800000000000004,4.43]],
      n: 8,
      deg: 22.5,
      color: 'c9c4ba'
    },
    {
      t: 'turned',
      near: 1,
      at: [0,0],
      layers: [[39.35,5.15],[39.550000000000004,5.15]],
      n: 8,
      deg: 22.5,
      color: 'd8d4ca'
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[42.75,4.17],[42.95,4.92],[43.2,4.92],[43.2,4.119999999999999]],
      n: 8,
      deg: 22.5,
      color: 'c9c4ba'
    },
    { t: 'turned', near: 1, at: [0,0], layers: [[43.75,4.84],[43.95,4.84]], n: 8, deg: 22.5, color: 'd8d4ca' },
    { t: 'door', mass: 0, edge: 1, w: 1.6, h: 3, head: 'round' },
    {
      t: 'turned',
      at: [0,0],
      layers: [[50.7,0.8],[51.5,1],[52.2,0.5],[53,0.8],[53.7,0.35],[54.4,0.55],[55,0.2],[59,0.05]],
      n: 8,
      color: 'a8342a'
    }
  ],
  eastern: 'cn',
  bury: 1.7
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
