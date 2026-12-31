// Oudenaarde Town Hall: Late Gothic town hall of 1526 to 1537: a richly carved front over an open arcade, a steep slate roof between stepped gables, and a slim belfry with a crown and a gilded banner bearer.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'oudenaarde_town_hall',
  title: 'Oudenaarde Town Hall',
  anchor: [3.60382234,50.84379022],
  heading: -29.745,
  description: 'Late Gothic town hall of 1526 to 1537: a richly carved front over an open arcade, a steep slate roof between stepped gables, and a slim belfry with a crown and a gilded banner bearer.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'cdb797', trim: 'dfd0b6', roof: '48505e', base: 'b09c80', glass: '39434c', door: '4b3626', gold: 'd8a53c' },
  mat: { wall: 'stone_sandstone', trim: 'stone_limestone', roof: 'slate', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0.1,-1.1,24.2,12.6,0] },
      h: 18.2,
      floors: [6.7,5.9,5.6],
      face: { style: 'gothic', bay: 3.4, w: 1.85, h: 0.66, rows: { "0": { h: 0.5, w: 1.6, head: 'segment' } } },
      courses: true,
      base: { h: 0.9 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 51, dir: 0, over: 0.1, verge: 'none', crest: true }
    },
    { of: { rect: [0,5.4,3.5,4,0] }, h: 6.6, hidden: true }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 0,
      edge: 0,
      depth: 2.2,
      thick: 0.5,
      h: 6.2,
      open: 4.7,
      n: 3,
      w: 2.6,
      u0: 0.35,
      u1: 10.15,
      head: 'round',
      rise: 0.05,
      roofColor: 'b8a586'
    },
    {
      t: 'arcade',
      mass: 0,
      edge: 0,
      depth: 2.2,
      thick: 0.5,
      h: 6.2,
      open: 4.7,
      n: 3,
      w: 2.6,
      u0: 13.95,
      u1: 23.85,
      head: 'round',
      rise: 0.05,
      roofColor: 'b8a586'
    },
    { t: 'boxes', slot: 'trim', at: [[-6.75,6.25,7.25,9.8,0.95,0.22]] },
    { t: 'boxes', slot: 'trim', at: [[6.9,6.25,7.25,9.900000000000002,0.95,0.22]] },
    {
      near: 2,
      t: 'boxes',
      slot: 'roof',
      color: '9a4f4c',
      at: [[-6.8,7.2,7.32,9.6,0.24,0.3],[6.95,7.2,7.32,9.6,0.24,0.3]]
    },
    { t: 'balustrade', mass: 0, edges: [0,1,2,3], y: 18.2, d: 0.05, near: 1 },
    { t: 'buttresses', mass: 0, edges: [0,1,3], bay: 3.45, w: 0.42, d: 0.5, h: 17.6, pinnacle: 3 },
    {
      t: 'front',
      mass: 0,
      edge: 1,
      y: 18.2,
      w: 11.2,
      h: 9.6,
      thick: 0.6,
      out: -0.02,
      shape: 'stepped',
      steps: 6,
      finial: 'ball',
      finialH: 1.8,
      holes: [{"x":0,"y":1,"w":1.5,"h":3,"head":"pointed"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 3,
      y: 18.2,
      w: 11.2,
      h: 9.6,
      thick: 0.6,
      out: -0.02,
      shape: 'stepped',
      steps: 6,
      finial: 'ball',
      finialH: 1.8,
      holes: [{"x":0,"y":1,"w":1.5,"h":3,"head":"pointed"}]
    },
    {
      t: 'tower',
      at: [-12,5.2],
      n: 8,
      w: 1.35,
      h: 22.4,
      stages: 4,
      shrink: 0.96,
      belfry: false,
      face: { none: true },
      top: 'spire',
      topH: 3.4,
      topColor: 'cdb797',
      topSlot: 'wall',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [12.2,5.2],
      n: 8,
      w: 1.35,
      h: 22.4,
      stages: 4,
      shrink: 0.96,
      belfry: false,
      face: { none: true },
      top: 'spire',
      topH: 3.4,
      topColor: 'cdb797',
      topSlot: 'wall',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [12.2,-7.4],
      n: 8,
      w: 1.35,
      h: 22.4,
      stages: 4,
      shrink: 0.96,
      belfry: false,
      face: { none: true },
      top: 'spire',
      topH: 3.4,
      topColor: 'cdb797',
      topSlot: 'wall',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [-12,-7.4],
      n: 8,
      w: 1.35,
      h: 22.4,
      stages: 4,
      shrink: 0.96,
      belfry: false,
      face: { none: true },
      top: 'spire',
      topH: 3.4,
      topColor: 'cdb797',
      topSlot: 'wall',
      finial: 'ball'
    },
    {
      near: 1,
      t: 'dormers',
      mass: 0,
      edge: 0,
      n: 2,
      us: [0.235,0.765],
      w: 2,
      h: 2.3,
      in: 0.5,
      rise: 2.4,
      slot: 'trim',
      roof: 'gable'
    },
    { near: 2, t: 'finial', at: [-6.4,23.2,4.7], h: 1.8, kind: 'ball', color: 'd8a53c' },
    { near: 2, t: 'finial', at: [6.6,23.2,4.7], h: 1.8, kind: 'ball', color: 'd8a53c' },
    {
      near: 2,
      t: 'turned',
      slot: 'trim',
      color: 'd8a53c',
      n: 4,
      at: [-9.6,2.373076923076923],
      layers: [[21.7,0.34],[22.25,0.34],[23.1,0.03]]
    },
    {
      near: 2,
      t: 'turned',
      slot: 'trim',
      color: 'd8a53c',
      n: 4,
      at: [-9.2,0.4297570850202437],
      layers: [[24.099999999999998,0.34],[24.65,0.34],[25.5,0.03]]
    },
    {
      near: 2,
      t: 'turned',
      slot: 'trim',
      color: 'd8a53c',
      n: 4,
      at: [-3.4,0.26781376518218547],
      layers: [[24.3,0.34],[24.85,0.34],[25.700000000000003,0.03]]
    },
    {
      near: 2,
      t: 'turned',
      slot: 'trim',
      color: 'd8a53c',
      n: 4,
      at: [-3.2,2.696963562753035],
      layers: [[21.3,0.34],[21.85,0.34],[22.700000000000003,0.03]]
    },
    {
      near: 2,
      t: 'turned',
      slot: 'trim',
      color: 'd8a53c',
      n: 4,
      at: [9.8,2.373076923076923],
      layers: [[21.7,0.34],[22.25,0.34],[23.1,0.03]]
    },
    {
      near: 2,
      t: 'turned',
      slot: 'trim',
      color: 'd8a53c',
      n: 4,
      at: [9.4,0.4297570850202437],
      layers: [[24.099999999999998,0.34],[24.65,0.34],[25.5,0.03]]
    },
    {
      near: 2,
      t: 'turned',
      slot: 'trim',
      color: 'd8a53c',
      n: 4,
      at: [3.6,0.26781376518218547],
      layers: [[24.3,0.34],[24.85,0.34],[25.700000000000003,0.03]]
    },
    {
      near: 2,
      t: 'turned',
      slot: 'trim',
      color: 'd8a53c',
      n: 4,
      at: [3.4,2.696963562753035],
      layers: [[21.3,0.34],[21.85,0.34],[22.700000000000003,0.03]]
    },
    {
      t: 'tower',
      at: [0,5.35],
      w: 3.5,
      d: 3.9,
      h: 23.6,
      stages: [6.6,5.9,5.7,5.4],
      shrink: 1,
      face: { style: 'gothic', bay: 99, n: 1, w: 2, h: 0.62 },
      faces: [{"style":"gothic","bay":99,"n":1,"w":2.4,"h":0.68,"head":"round","glass":"2f2a28","sillAt":0.02}],
      belfry: { none: true },
      buttress: true,
      pinnacles: 2.4,
      cornice: 'corbel',
      top: 'none'
    },
    {
      t: 'cupola',
      at: [0,5.35],
      y: 23.6,
      r: 1.55,
      n: 8,
      drum: 5.6,
      rise: 0.06,
      wins: 8,
      head: 'pointed',
      finial: false,
      dome: 'cdb797',
      roofSlot: 'wall'
    },
    {
      t: 'cupola',
      at: [0,5.35],
      y: 29.3,
      r: 1.3,
      n: 8,
      drum: 4.4,
      rise: 0.06,
      wins: 8,
      head: 'pointed',
      finial: false,
      dome: 'cdb797',
      roofSlot: 'wall'
    },
    {
      near: 2,
      t: 'boxes',
      slot: 'trim',
      at: [[1.802,23.7,6.096,0.22,2.6,0.22,22.5],[0.746,23.7,7.152,0.22,2.6,0.22,67.5],[-0.746,23.7,7.152,0.22,2.6,0.22,112.5],[-1.802,23.7,6.096,0.22,2.6,0.22,157.5],[-1.802,23.7,4.604,0.22,2.6,0.22,202.5],[-0.746,23.7,3.548,0.22,2.6,0.22,247.5],[0.746,23.7,3.548,0.22,2.6,0.22,292.5],[1.802,23.7,4.604,0.22,2.6,0.22,337.5]]
    },
    {
      near: 2,
      t: 'boxes',
      slot: 'trim',
      at: [[1.543,29.2,5.989,0.22,2.2,0.22,22.5],[0.639,29.2,6.893,0.22,2.2,0.22,67.5],[-0.639,29.2,6.893,0.22,2.2,0.22,112.5],[-1.543,29.2,5.989,0.22,2.2,0.22,157.5],[-1.543,29.2,4.711,0.22,2.2,0.22,202.5],[-0.639,29.2,3.807,0.22,2.2,0.22,247.5],[0.639,29.2,3.807,0.22,2.2,0.22,292.5],[1.543,29.2,4.711,0.22,2.2,0.22,337.5]]
    },
    {
      t: 'dome',
      at: [0,5.35],
      y: 33.7,
      r: 1.42,
      n: 8,
      drum: 0.5,
      rise: 2.7,
      shape: 'pointed',
      dome: 'c4b08e',
      roofSlot: 'wall',
      wins: 0,
      ribs: 8,
      finial: false
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      at: [[1.6,33.3,5.35,0.26,2.3,0.26,0],[1.131,33.3,6.481,0.26,2.3,0.26,45],[0,33.3,6.95,0.26,2.3,0.26,90],[-1.131,33.3,6.481,0.26,2.3,0.26,135],[-1.6,33.3,5.35,0.26,2.3,0.26,180],[-1.131,33.3,4.219,0.26,2.3,0.26,225],[0,33.3,3.75,0.26,2.3,0.26,270],[1.131,33.3,4.219,0.26,2.3,0.26,315]]
    },
    { near: 2, t: 'balustrade', mass: 1, edges: [0,1,2,3], y: 23.6, d: 0.1 },
    { near: 2, t: 'bands', mass: 0, ys: [6.95,12.85], h: 0.4, out: 0.16 },
    { near: 2, t: 'bands', mass: 0, ys: [16.9], h: 0.9, out: 0.08 },
    { near: 3, t: 'statue', at: [-11.6,5.95], y: 8.4, h: 1.45, pedestal: [0.36,0.5], color: 'd5c4a6', stone: 'dfd0b6' },
    { near: 3, t: 'statue', at: [-11.6,5.95], y: 14, h: 1.45, pedestal: [0.36,0.5], color: 'd5c4a6', stone: 'dfd0b6' },
    { near: 3, t: 'statue', at: [-8.35,5.95], y: 8.4, h: 1.45, pedestal: [0.36,0.5], color: 'd5c4a6', stone: 'dfd0b6' },
    { near: 3, t: 'statue', at: [-8.35,5.95], y: 14, h: 1.45, pedestal: [0.36,0.5], color: 'd5c4a6', stone: 'dfd0b6' },
    { near: 3, t: 'statue', at: [-5.1,5.95], y: 8.4, h: 1.45, pedestal: [0.36,0.5], color: 'd5c4a6', stone: 'dfd0b6' },
    { near: 3, t: 'statue', at: [-5.1,5.95], y: 14, h: 1.45, pedestal: [0.36,0.5], color: 'd5c4a6', stone: 'dfd0b6' },
    { near: 3, t: 'statue', at: [-1.95,5.95], y: 8.4, h: 1.45, pedestal: [0.36,0.5], color: 'd5c4a6', stone: 'dfd0b6' },
    { near: 3, t: 'statue', at: [-1.95,5.95], y: 14, h: 1.45, pedestal: [0.36,0.5], color: 'd5c4a6', stone: 'dfd0b6' },
    { near: 3, t: 'statue', at: [2.1,5.95], y: 8.4, h: 1.45, pedestal: [0.36,0.5], color: 'd5c4a6', stone: 'dfd0b6' },
    { near: 3, t: 'statue', at: [2.1,5.95], y: 14, h: 1.45, pedestal: [0.36,0.5], color: 'd5c4a6', stone: 'dfd0b6' },
    { near: 3, t: 'statue', at: [5.3,5.95], y: 8.4, h: 1.45, pedestal: [0.36,0.5], color: 'd5c4a6', stone: 'dfd0b6' },
    { near: 3, t: 'statue', at: [5.3,5.95], y: 14, h: 1.45, pedestal: [0.36,0.5], color: 'd5c4a6', stone: 'dfd0b6' },
    { near: 3, t: 'statue', at: [8.5,5.95], y: 8.4, h: 1.45, pedestal: [0.36,0.5], color: 'd5c4a6', stone: 'dfd0b6' },
    { near: 3, t: 'statue', at: [8.5,5.95], y: 14, h: 1.45, pedestal: [0.36,0.5], color: 'd5c4a6', stone: 'dfd0b6' },
    { near: 3, t: 'statue', at: [11.8,5.95], y: 8.4, h: 1.45, pedestal: [0.36,0.5], color: 'd5c4a6', stone: 'dfd0b6' },
    { near: 3, t: 'statue', at: [11.8,5.95], y: 14, h: 1.45, pedestal: [0.36,0.5], color: 'd5c4a6', stone: 'dfd0b6' },
    { near: 1, t: 'statue', at: [0,5.35], y: 36.6, h: 2, pedestal: [0.5,0.5], color: 'd8a53c' },
    { t: 'boxes', slot: 'trim', near: 1, color: '2c2b2e', at: [[0,19.9,7.34,2.1,2.1,0.12]] },
    {
      near: 2,
      t: 'boxes',
      slot: 'trim',
      color: 'd8a53c',
      at: [[0,20.85,7.44,1.7,0.12,0.08],[0,20.1,7.45,0.12,1.7,0.08]]
    },
    { t: 'boxes', slot: 'trim', at: [[0,13.1,7.42,2,0.3,0.6],[0,7,7.45,2.8,0.3,0.6]], near: 2 }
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
