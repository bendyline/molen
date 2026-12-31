// Bodleian Library: The old and new buildings of the university library: the Schools Quadrangle with battlements, pinnacles and the Tower of the Five Orders, the Divinity School with its great windows, the round Radcliffe Camera with its lead dome to the south, and the Weston Library with a stepped stone front to the north. The Camera is drawn from general knowledge, since no photograph of it was in the set.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bodleian_library',
  title: 'Bodleian Library',
  anchor: [-1.25438814,51.7540536],
  heading: -14.036,
  description: 'The old and new buildings of the university library: the Schools Quadrangle with battlements, pinnacles and the Tower of the Five Orders, the Divinity School with its great windows, the round Radcliffe Camera with its lead dome to the south, and the Weston Library with a stepped stone front to the north. The Camera is drawn from general knowledge, since no photograph of it was in the set.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -53.4,
    z: -151.9,
    step: 11,
    nx: 9,
    h: [-0.6,-0.6,-0.5,-0.6,-0.7,-0.7,-0.7,-0.7,-0.7,-0.5,-0.5,-0.5,-0.5,-0.6,-0.7,-0.8,-0.8,-0.7,-0.4,-0.4,-0.4,-0.5,-0.6,-0.7,-0.8,-0.8,-0.9,-0.2,-0.2,-0.3,-0.4,-0.6,-0.7,-0.9,-0.9,-1,-0.2,-0.2,-0.3,-0.4,-0.6,-0.8,-0.9,-0.9,-1,-0.2,-0.2,-0.2,-0.4,-0.5,-0.7,-0.8,-0.9,-1,-0.2,-0.2,-0.2,-0.4,-0.5,-0.6,-0.7,-0.8,-0.8,-0.2,-0.2,-0.2,-0.3,-0.4,-0.5,-0.6,-0.7,-0.7,-0.1,0,0,-0.1,-0.2,-0.3,-0.4,-0.5,-0.6,0,0.1,0.1,0.1,0,-0.1,-0.2,-0.3,-0.5,0.2,0.3,0.2,0.2,0.2,0,-0.1,-0.2,-0.4,0.3,0.4,0.4,0.3,0.2,0.1,-0.1,-0.2,-0.3,0.4,0.4,0.4,0.3,0.2,0.2,0,-0.2,-0.4,0.4,0.4,0.4,0.3,0.2,0.1,-0.1,-0.2,-0.3,0.4,0.4,0.3,0.2,0.1,0,-0.2,-0.2,-0.3,0.3,0.3,0.2,0.2,0.1,-0.1,-0.2,-0.3,-0.3,0.3,0.2,0.1,0,-0.1,-0.2,-0.2,-0.4,-0.4,0.2,0.1,0.1,0,-0.2,-0.3,-0.3,-0.4,-0.5,0.1,0,-0.1,-0.2,-0.3,-0.3,-0.5,-0.5,-0.6,0,-0.1,-0.2,-0.2,-0.4,-0.4,-0.5,-0.6,-0.7,0,-0.2,-0.3,-0.4,-0.5,-0.5,-0.5,-0.7,-0.8,0,-0.2,-0.3,-0.5,-0.6,-0.6,-0.7,-0.8,-0.9,-0.1,-0.2,-0.4,-0.6,-0.7,-0.8,-0.9,-1,-1.1,-0.2,-0.4,-0.5,-0.7,-0.9,-1,-1.1,-1.1,-1.2]
  }
};

const design = {
  tone: {
    wall: 'd3b783',
    wall2: 'cdb68c',
    trim: 'd9c08f',
    roof: '8d9294',
    roof2: '8f9896',
    base: 'b89d6c',
    glass: '3f4648',
    door: '4a3726'
  },
  mat: {
    wall: 'stone_limestone',
    wall2: 'stone_limestone',
    trim: 'stone_limestone',
    roof: 'metal_standing_seam',
    roof2: 'metal_standing_seam',
    base: 'stone_limestone'
  },
  masses: [
    {
      of: {
        ring: [[-18.4,-24.8],[26.2,-24.2],[25.6,25.4],[-18.9,24.9]],
        holes: [
          [[-15.5,-10.6],[-15.9,10.8],[-11,10.9],[-11,16.4],[12.5,16.8],[12.5,10.7],[18,10.7],[18.4,-10.3],[12.8,-10.4],[12.8,-15.7],[-10.2,-15.9],[-10.2,-10.6]]
        ]
      },
      h: 14,
      floors: 3,
      face: { style: 'tudor', bay: 5.6, w: 2.5, h: 0.48, sillAt: 0.3, lights: [5,2], surround: 'hood', head: 'flat' },
      courtFace: { style: 'tudor', bay: 5.2, w: 2.3, h: 0.48, sillAt: 0.3, lights: [4,2], surround: 'hood', head: 'flat' },
      courses: true,
      base: { h: 0.8, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.45, crenel: { w: 1, gap: 0.7, h: 0.9 } }
    },
    {
      of: { ring: [[-25.5,-14.2],[-18.2,-14.3],[-18.4,14.2],[-25.5,14.2]] },
      h: 14.4,
      floors: [8,6.4],
      face: { style: 'gothic', bay: 5, w: 3, h: 0.66, head: 'tudor', lights: [5,3], surround: 'hood' },
      base: { h: 1 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.45, crenel: { w: 1, gap: 0.7, h: 0.9 } }
    },
    {
      of: { ring: [[-49.3,5],[-25.4,5.2],[-25.1,-5.6],[-49.2,-5.9]] },
      h: 14.6,
      floors: [8.2,6.4],
      face: {
        style: 'gothic',
        n: 5,
        w: 3.3,
        h: 0.72,
        sillAt: 0.16,
        head: 'tudor',
        lights: [6,4],
        surround: 'hood',
        rows: { "1": { n: 10, w: 1.3, h: 0.42, sillAt: 0.22, head: 'segment', lights: [2,2], surround: 'hood' } }
      },
      base: { h: 1.2, out: 0.2 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.45, crenel: { w: 1, gap: 0.7, h: 0.9 } }
    },
    {
      of: { rect: [22,0,8.6,9.6,0.7] },
      h: 21,
      floors: [5.4,4.2,4.2,3.8,3.4],
      face: { style: 'tudor', n: 1, w: 2.6, h: 0.56, lights: [4,2], surround: 'hood', head: 'flat', rows: { "0": null } },
      base: { h: 0.8, out: 0.15 },
      courses: true,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { circle: [9.8,73.2,15.6,16,11.25] },
      h: 7.6,
      floors: 1,
      face: { style: 'arched', n: 1, w: 2.7, h: 0.68, sillAt: 0.12, lights: [2,3], surround: 'arch' },
      base: { h: 1, out: 0.2 },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [9.8,73.2,13.8,16,11.25] },
      y: 7.6,
      h: 12.4,
      floors: [6.6,5.8],
      color: 'dcc696',
      face: {
        style: 'classical',
        n: 1,
        w: 1.8,
        h: 0.52,
        sillAt: 0.24,
        lights: [2,3],
        surround: 'pediment',
        rows: { "1": { n: 1, w: 1.4, h: 0.36, sillAt: 0.2, lights: [2,2], surround: 'flat' } }
      },
      base: false,
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [9.8,73.2,10.2,16,11.25] },
      y: 20,
      h: 5.4,
      floors: 1,
      color: 'dcc696',
      face: { style: 'arched', n: 1, w: 1.5, h: 0.62, lights: [2,3], surround: 'flat' },
      base: false,
      cornice: 'classical',
      roof: { type: 'dome', rise: 9.4, ribs: true }
    },
    {
      of: {
        ring: [[-43.9,-87.4],[-47.6,-142.1],[2.9,-147.6],[5.3,-123.5],[8.2,-101.5],[5.6,-98],[-1,-96.9],[-0.6,-94.3],[-32.4,-90.8],[-31.4,-86.2]]
      },
      h: 13,
      floors: [4.6,5.2,3.2],
      slot: 'wall2',
      face: {
        style: 'modern',
        bay: 4.1,
        w: 1.35,
        h: 0.66,
        sillAt: 0.16,
        lights: [3,6],
        surround: 'none',
        sill: false,
        rows: {
          "0": { bay: 4.1, w: 2.7, h: 0.5, sillAt: 0.2, lights: [4,3] },
          "2": { bay: 2.05, w: 1.2, h: 0.36, sillAt: 0.24, lights: [3,2] }
        }
      },
      base: { h: 0.9, out: 0.15 },
      courses: [1,2],
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-20.4,-119,37,38,-6.2] },
      y: 13,
      h: 3,
      floors: 1,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.4 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-20.6,-120,25,28,-6.2] },
      y: 16,
      h: 4.6,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    {
      t: 'cupola',
      at: [9.8,73.2],
      y: 34.2,
      r: 1.9,
      drum: 3.6,
      rise: 2.4,
      shape: 'dome',
      n: 8,
      wins: true,
      lantern: false,
      dome: '8f9896'
    },
    { t: 'finial', near: 1, at: [9.8,40,73.2], h: 2.2, kind: 'ball' },
    { t: 'column', near: 2, at: [24.125,72.349], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [24.125,74.051], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [23.36,77.896], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [22.709,79.468], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [20.531,82.727], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [19.327,83.931], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [16.068,86.109], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [14.496,86.76], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [10.651,87.525], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [8.949,87.525], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [5.104,86.76], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [3.532,86.109], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [0.273,83.931], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [-0.931,82.727], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [-3.109,79.468], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [-3.76,77.896], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [-4.525,74.051], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [-4.525,72.349], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [-3.76,68.504], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [-3.109,66.932], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [-0.931,63.673], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [0.273,62.469], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [3.532,60.291], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [5.104,59.64], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [8.949,58.875], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [10.651,58.875], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [14.496,59.64], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [16.068,60.291], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [19.327,62.469], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [20.531,63.673], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [22.709,66.932], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'column', near: 2, at: [23.36,68.504], y: 7.7, h: 10.3, r: 0.5, order: 'corinthian', color: 'dfca9c' },
    { t: 'balustrade', near: 2, mass: 5, edges: 'all', y: 12.5, d: -0.4, color: 'dcc696' },
    { t: 'boxes', near: 1, slot: 'wall', color: 'd8c190', at: [[20.589,20,75.346,2,4.6,1.1,11.25]] },
    { t: 'boxes', near: 1, slot: 'wall', color: 'd8c190', at: [[15.911,20,82.346,2,4.6,1.1,56.25]] },
    { t: 'boxes', near: 1, slot: 'wall', color: 'd8c190', at: [[7.654,20,83.989,2,4.6,1.1,101.25]] },
    { t: 'boxes', near: 1, slot: 'wall', color: 'd8c190', at: [[0.654,20,79.311,2,4.6,1.1,146.25]] },
    { t: 'boxes', near: 1, slot: 'wall', color: 'd8c190', at: [[-0.989,20,71.054,2,4.6,1.1,191.25]] },
    { t: 'boxes', near: 1, slot: 'wall', color: 'd8c190', at: [[3.689,20,64.054,2,4.6,1.1,236.25]] },
    { t: 'boxes', near: 1, slot: 'wall', color: 'd8c190', at: [[11.946,20,62.411,2,4.6,1.1,281.25]] },
    { t: 'boxes', near: 1, slot: 'wall', color: 'd8c190', at: [[18.946,20,67.089,2,4.6,1.1,326.25]] },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'dcc697',
      at: [[17.45,0.2,-3.9,0.5,4.8,0.5,0.7],[17.45,0.2,-2.9,0.5,4.8,0.5,0.7],[17.45,0.2,2.9,0.5,4.8,0.5,0.7],[17.45,0.2,3.9,0.5,4.8,0.5,0.7],[17.45,5.8,-3.9,0.5,3.6,0.5,0.7],[17.45,5.8,-2.9,0.5,3.6,0.5,0.7],[17.45,5.8,2.9,0.5,3.6,0.5,0.7],[17.45,5.8,3.9,0.5,3.6,0.5,0.7],[17.45,10,-3.9,0.5,3.6,0.5,0.7],[17.45,10,-2.9,0.5,3.6,0.5,0.7],[17.45,10,2.9,0.5,3.6,0.5,0.7],[17.45,10,3.9,0.5,3.6,0.5,0.7],[17.45,14.2,-3.9,0.5,3.2,0.5,0.7],[17.45,14.2,-2.9,0.5,3.2,0.5,0.7],[17.45,14.2,2.9,0.5,3.2,0.5,0.7],[17.45,14.2,3.9,0.5,3.2,0.5,0.7],[17.45,18,-3.9,0.5,2.6,0.5,0.7],[17.45,18,-2.9,0.5,2.6,0.5,0.7],[17.45,18,2.9,0.5,2.6,0.5,0.7],[17.45,18,3.9,0.5,2.6,0.5,0.7],[17.5,5.2,0,0.8,0.45,9.4,0.7],[17.5,9.4,0,0.8,0.45,9.4,0.7],[17.5,13.6,0,0.8,0.45,9.4,0.7],[17.5,17.4,0,0.8,0.45,9.4,0.7],[17.5,20.6,0,0.8,0.45,9.4,0.7]]
    },
    { t: 'door', mass: 3, edge: 3, w: 3.2, h: 4.4, head: 'round', surround: 'arch', color: '5a4028' },
    { t: 'door', mass: 3, edge: 1, w: 3.2, h: 4.4, head: 'round', surround: 'arch', color: '5a4028' },
    { t: 'boxes', near: 2, slot: 'trim', color: 'e0cfa6', at: [[17.3,14.6,0,0.7,2.2,1.6,0.7]] },
    {
      t: 'turned',
      near: 1,
      at: [18,-4.4],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[21,0.55],[23,0.5],[23.1,0.7],[25.4,0.06]]
    },
    {
      t: 'turned',
      near: 1,
      at: [18,4.4],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[21,0.55],[23,0.5],[23.1,0.7],[25.4,0.06]]
    },
    {
      t: 'turned',
      near: 1,
      at: [26.1,-4.4],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[21,0.55],[23,0.5],[23.1,0.7],[25.4,0.06]]
    },
    {
      t: 'turned',
      near: 1,
      at: [26.1,4.4],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[21,0.55],[23,0.5],[23.1,0.7],[25.4,0.06]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-18,-24.4],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.4,0.42],[16.2,0.38],[16.3,0.55],[18.6,0.05]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-10.75,-24.3],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.4,0.42],[16.2,0.38],[16.3,0.55],[18.6,0.05]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-3.5,-24.2],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.4,0.42],[16.2,0.38],[16.3,0.55],[18.6,0.05]]
    },
    {
      t: 'turned',
      near: 2,
      at: [3.75,-24.1],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.4,0.42],[16.2,0.38],[16.3,0.55],[18.6,0.05]]
    },
    {
      t: 'turned',
      near: 2,
      at: [11,-24],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.4,0.42],[16.2,0.38],[16.3,0.55],[18.6,0.05]]
    },
    {
      t: 'turned',
      near: 2,
      at: [18.25,-23.9],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.4,0.42],[16.2,0.38],[16.3,0.55],[18.6,0.05]]
    },
    {
      t: 'turned',
      near: 2,
      at: [25.5,-23.8],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.4,0.42],[16.2,0.38],[16.3,0.55],[18.6,0.05]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-18.4,24.7],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.4,0.42],[16.2,0.38],[16.3,0.55],[18.6,0.05]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-11.15,24.76],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.4,0.42],[16.2,0.38],[16.3,0.55],[18.6,0.05]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-3.9,24.82],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.4,0.42],[16.2,0.38],[16.3,0.55],[18.6,0.05]]
    },
    {
      t: 'turned',
      near: 2,
      at: [3.35,24.88],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.4,0.42],[16.2,0.38],[16.3,0.55],[18.6,0.05]]
    },
    {
      t: 'turned',
      near: 2,
      at: [10.6,24.94],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.4,0.42],[16.2,0.38],[16.3,0.55],[18.6,0.05]]
    },
    {
      t: 'turned',
      near: 2,
      at: [17.85,25],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.4,0.42],[16.2,0.38],[16.3,0.55],[18.6,0.05]]
    },
    {
      t: 'turned',
      near: 2,
      at: [25.1,25.06],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.4,0.42],[16.2,0.38],[16.3,0.55],[18.6,0.05]]
    },
    {
      t: 'turned',
      near: 2,
      at: [25.6,-17],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.4,0.42],[16.2,0.38],[16.3,0.55],[18.6,0.05]]
    },
    {
      t: 'turned',
      near: 2,
      at: [25.6,-9.8],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.4,0.42],[16.2,0.38],[16.3,0.55],[18.6,0.05]]
    },
    {
      t: 'turned',
      near: 2,
      at: [25.6,9.8],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.4,0.42],[16.2,0.38],[16.3,0.55],[18.6,0.05]]
    },
    {
      t: 'turned',
      near: 2,
      at: [25.6,17.2],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.4,0.42],[16.2,0.38],[16.3,0.55],[18.6,0.05]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-9.4,-15.9],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.4,0.42],[16.2,0.38],[16.3,0.55],[18.6,0.05]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-3.6,-15.9],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.4,0.42],[16.2,0.38],[16.3,0.55],[18.6,0.05]]
    },
    {
      t: 'turned',
      near: 2,
      at: [3.6,-15.9],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.4,0.42],[16.2,0.38],[16.3,0.55],[18.6,0.05]]
    },
    {
      t: 'turned',
      near: 2,
      at: [9.4,-15.9],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.4,0.42],[16.2,0.38],[16.3,0.55],[18.6,0.05]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-9.4,16.5],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.4,0.42],[16.2,0.38],[16.3,0.55],[18.6,0.05]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-3.6,16.5],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.4,0.42],[16.2,0.38],[16.3,0.55],[18.6,0.05]]
    },
    {
      t: 'turned',
      near: 2,
      at: [3.6,16.5],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.4,0.42],[16.2,0.38],[16.3,0.55],[18.6,0.05]]
    },
    {
      t: 'turned',
      near: 2,
      at: [9.4,16.5],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.4,0.42],[16.2,0.38],[16.3,0.55],[18.6,0.05]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'cfb37e',
      at: [[-48.6,0,-6.5,1.05,8.4,1.5,0.5],[-48.6,8.4,-6.2,0.85,5.4,0.9,0.5]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-48.6,-6.2],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.6,0.55],[16.4,0.5],[16.5,0.72],[19.4,0.05]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'cfb37e',
      at: [[-43.88,0,-6.5,1.05,8.4,1.5,0.5],[-43.88,8.4,-6.2,0.85,5.4,0.9,0.5]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-43.88,-6.2],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.6,0.55],[16.4,0.5],[16.5,0.72],[19.4,0.05]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'cfb37e',
      at: [[-39.16,0,-6.5,1.05,8.4,1.5,0.5],[-39.16,8.4,-6.2,0.85,5.4,0.9,0.5]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-39.16,-6.2],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.6,0.55],[16.4,0.5],[16.5,0.72],[19.4,0.05]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'cfb37e',
      at: [[-34.44,0,-6.5,1.05,8.4,1.5,0.5],[-34.44,8.4,-6.2,0.85,5.4,0.9,0.5]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.44,-6.2],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.6,0.55],[16.4,0.5],[16.5,0.72],[19.4,0.05]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'cfb37e',
      at: [[-29.72,0,-6.5,1.05,8.4,1.5,0.5],[-29.72,8.4,-6.2,0.85,5.4,0.9,0.5]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-29.72,-6.2],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.6,0.55],[16.4,0.5],[16.5,0.72],[19.4,0.05]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'cfb37e',
      at: [[-25,0,-6.5,1.05,8.4,1.5,0.5],[-25,8.4,-6.2,0.85,5.4,0.9,0.5]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-25,-6.2],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.6,0.55],[16.4,0.5],[16.5,0.72],[19.4,0.05]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'cfb37e',
      at: [[-48.6,0,5.9,1.05,8.4,1.5,0.5],[-48.6,8.4,5.6,0.85,5.4,0.9,0.5]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-48.6,5.6],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.6,0.55],[16.4,0.5],[16.5,0.72],[19.4,0.05]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'cfb37e',
      at: [[-43.88,0,5.9,1.05,8.4,1.5,0.5],[-43.88,8.4,5.6,0.85,5.4,0.9,0.5]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-43.88,5.6],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.6,0.55],[16.4,0.5],[16.5,0.72],[19.4,0.05]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'cfb37e',
      at: [[-39.16,0,5.9,1.05,8.4,1.5,0.5],[-39.16,8.4,5.6,0.85,5.4,0.9,0.5]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-39.16,5.6],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.6,0.55],[16.4,0.5],[16.5,0.72],[19.4,0.05]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'cfb37e',
      at: [[-34.44,0,5.9,1.05,8.4,1.5,0.5],[-34.44,8.4,5.6,0.85,5.4,0.9,0.5]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.44,5.6],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.6,0.55],[16.4,0.5],[16.5,0.72],[19.4,0.05]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'cfb37e',
      at: [[-29.72,0,5.9,1.05,8.4,1.5,0.5],[-29.72,8.4,5.6,0.85,5.4,0.9,0.5]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-29.72,5.6],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.6,0.55],[16.4,0.5],[16.5,0.72],[19.4,0.05]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'cfb37e',
      at: [[-25,0,5.9,1.05,8.4,1.5,0.5],[-25,8.4,5.6,0.85,5.4,0.9,0.5]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-25,5.6],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.6,0.55],[16.4,0.5],[16.5,0.72],[19.4,0.05]]
    },
    { t: 'door', mass: 2, edge: 2, w: 2, h: 3.6, head: 'tudor', surround: 'hood', color: '5b2f22' },
    { t: 'turned', at: [-0.9,-97.2], n: 16, slot: 'wall2', layers: [[0,3.4],[13.7,3.4],[13.8,3.1]] },
    { t: 'boxes', near: 1, slot: 'glass', color: '3f4648', at: [[-1.2,4.2,-93.76,0.7,6,0.12,0]] },
    { t: 'boxes', near: 1, slot: 'door', color: '4a3726', at: [[4.1,0.4,-97.5,1.9,4,0.5,-14]] },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'c8b083',
      at: [[4.1,4.5,-97.4,3.4,0.7,0.7,-14],[4.1,5.2,-97.4,1.5,1.7,0.5,-14]]
    }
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
