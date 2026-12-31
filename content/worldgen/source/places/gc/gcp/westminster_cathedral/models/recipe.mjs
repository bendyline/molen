// Westminster Cathedral: The Roman Catholic cathedral of Westminster, a neo-Byzantine church of red brick banded with pale stone. It is known by its slender striped campanile, the great arched west porch and four shallow domes along the nave.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'westminster_cathedral',
  title: 'Westminster Cathedral',
  anchor: [-0.1394567,51.4958383],
  heading: 328,
  description: 'The Roman Catholic cathedral of Westminster, a neo-Byzantine church of red brick banded with pale stone. It is known by its slender striped campanile, the great arched west porch and four shallow domes along the nave.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 3 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[9.49,48.72],[10.87,37.76],[12.08,36.53],[-6.25,36.04],[-5.19,37.14],[-6.41,46.47],[-2.51,51.1],[4.39,52.34]]
    },
    { ring: [[-2.02,71.35],[25.16,71.01],[24.83,59.63],[-2.09,59.9]] },
    { ring: [[25.59,-33.49],[25.54,-43.61],[15.85,-43.52],[15.73,-33.52]] }
  ],
  ground: {
    x: -29.7,
    z: -59.9,
    step: 6,
    nx: 11,
    h: [0.1,0.1,0.2,0.2,0.2,0.2,0.2,0.1,0,-0.2,-0.4,0.1,0.2,0.2,0.3,0.3,0.2,0.1,0.1,-0.1,-0.2,-0.4,0.1,0.2,0.3,0.3,0.3,0.2,0.1,0,-0.1,-0.2,-0.4,0.2,0.3,0.3,0.4,0.3,0.2,0.1,0,-0.1,-0.3,-0.4,0.1,0.3,0.4,0.4,0.3,0.2,0.2,0.1,-0.1,-0.3,-0.4,0.1,0.2,0.3,0.3,0.3,0.2,0.1,0,-0.1,-0.3,-0.5,0.1,0.2,0.3,0.3,0.2,0.2,0.1,0,-0.2,-0.3,-0.5,0.1,0.2,0.2,0.2,0.2,0.1,0,-0.1,-0.2,-0.4,-0.5,0,0.1,0.1,0.2,0.1,0.1,0,-0.1,-0.3,-0.5,-0.6,0,0,0.1,0.1,0.1,0,0,-0.2,-0.3,-0.5,-0.6,-0.1,0,0,0,0.1,0,-0.1,-0.2,-0.3,-0.5,-0.6,-0.2,-0.1,-0.1,0,0,-0.1,-0.2,-0.3,-0.4,-0.6,-0.7,-0.2,-0.2,-0.2,-0.1,-0.2,-0.2,-0.3,-0.4,-0.5,-0.6,-0.7,-0.4,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.5,-0.6,-0.7,-0.8,-0.5,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.5,-0.7,-0.8,-0.8,-0.6,-0.6,-0.5,-0.5,-0.5,-0.5,-0.5,-0.6,-0.7,-0.9,-0.9,-0.6,-0.7,-0.7,-0.6,-0.6,-0.6,-0.6,-0.7,-0.8,-1,-1,-0.7,-0.8,-0.8,-0.7,-0.7,-0.7,-0.7,-0.8,-0.9,-1,-1,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.9,-1,-1,-1,-0.8,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-1,-1,-1,-1,-0.9,-0.9,-1,-0.9,-1,-1,-1,-1,-1,-1,-0.9,-1,-1,-1,-1,-1,-1,-1,-1,-1,-0.9,-0.9,-1,-1,-1,-1,-1,-1,-1,-1,-1,-0.9,-0.8,-1.1,-1,-1,-1,-1,-1,-1,-1,-0.9,-0.9,-0.8]
  }
};

const design = {
  front: 2,
  tone: {
    wall: 'b4583f',
    trim: 'e6dac4',
    roof: '7e8783',
    base: 'cfc4b0',
    glass: '39434d',
    door: '4b3426',
    gold: 'd2a23f',
    wall2: 'd9cfbc'
  },
  mat: { wall: 'brick', trim: 'stone_limestone', wall2: 'stone_limestone', roof: 'metal_copper', base: 'stone_granite' },
  masses: [
    {
      of: {
        ring: [[-21.8,10.8],[-22,41.3],[-25.6,41.5],[-25.5,54.9],[-5.6,54.6],[-5.6,52.4],[11.2,43.6],[11.7,41.3],[14.6,41.3],[15.1,38],[18.4,39],[21.2,37.4],[22.3,35.4],[22.3,32.3],[25,32.3],[25,18.9],[25.5,18.9],[25.4,-50.2],[-22.4,-51.2]]
      },
      h: 11,
      floors: [5,6],
      face: { style: 'romanesque', bay: 4.6, w: 1.3, rows: { "0": { head: 'flat', w: 1, h: 0.4, surround: 'flat' } } },
      base: { h: 1.8, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-0.7,-4.6,27,84.6,0] },
      h: 18,
      floors: [11,7],
      face: { style: 'romanesque', bay: 5.1, w: 1.7, h: 0.6, rows: { "0": { none: true } } },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { rect: [-0.7,-4.6,20.4,82.4,0] },
      h: 23.6,
      floors: [18,5.6],
      face: { style: 'romanesque', bay: 5.1, w: 2.2, h: 0.62, rows: { "0": { none: true } } },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [1.1,6.6,45.6,18.6,0] },
      h: 19.5,
      floors: [11,8.5],
      face: { style: 'romanesque', bay: 4.6, w: 1.8, h: 0.66, rows: { "0": { none: true } } },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 20, maxGable: 22, over: 0.3 }
    },
    {
      of: 'part:0',
      h: 19,
      floors: [11,8],
      face: { style: 'romanesque', bay: 4, w: 1.5, h: 0.6, rows: { "0": { none: true } } },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 26, over: 0.3 }
    },
    {
      of: { rect: [20.6,-38.6,9.8,9.8,0] },
      h: 62,
      floors: [14,6,6,6,6,6,6,6,6],
      face: { style: 'romanesque', bay: 3, n: 1, w: 0.9, h: 0.34 },
      pilasters: { bay: 2.9, w: 1.1, d: 0.35, slot: 'wall', color: 'wall', caps: false, y: 2, under: 1.2 },
      cornice: 'corbel',
      corniceScale: 1.4,
      roof: { type: 'none' }
    },
    {
      of: { rect: [20.6,-38.6,10.2,10.2,0] },
      y: 62,
      h: 7,
      floors: 1,
      face: { style: 'arched', bay: 99, n: 2, w: 1.9, h: 0.7, glass: '2a2726' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.8, gap: 0.6, h: 0.7 } }
    },
    {
      of: 'part:1',
      h: 10.4,
      floors: [5,5],
      face: { style: 'romanesque', bay: 4.2, w: 1.2 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24 }
    },
    {
      of: 'part:2',
      h: 10.4,
      floors: 3,
      face: { style: 'romanesque', bay: 3.6, w: 1.1 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24 }
    },
    {
      of: { rect: [0.2,-49.9,17.6,5.2,0] },
      h: 17.6,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      roof: { type: 'flat', parapet: 0.4 }
    },
    { of: { rect: [0.2,-53,17.8,4,0] }, h: 17.6, floors: 1, hidden: true }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [2.6,4.5,6.4,8.3,10.2], h: 0.5, out: 0.05 },
    { t: 'bands', mass: 1, ys: [12,13.6,15.2,16.8], h: 0.5, out: 0.05 },
    { t: 'bands', mass: 2, ys: [19.6,21.4], h: 0.5, out: 0.05 },
    { t: 'bands', mass: 3, ys: [12,13.6,15.2,16.8,18.4], h: 0.5, out: 0.05 },
    { t: 'bands', mass: 4, ys: [12,13.8,15.6,17.4], h: 0.5, out: 0.05 },
    {
      t: 'bands',
      mass: 5,
      ys: [3,5.05,7.1,9.15,11.2,13.25,15.3,17.35,19.4,21.45,23.5,25.55,27.6,29.65,31.7,33.75,35.8,37.85,39.9,41.95,44,46.05,48.1,50.15,52.2,54.25,56.3,58.35,60.4],
      h: 0.62,
      out: 0.06
    },
    { t: 'bands', mass: 6, ys: [0.4,5.6], h: 0.6, out: 0.06 },
    { t: 'bands', mass: 7, ys: [3,5,7,9], h: 0.5, out: 0.05 },
    { t: 'bands', mass: 8, ys: [3,5,7,9], h: 0.5, out: 0.05 },
    {
      t: 'dome',
      at: [-0.8,-35.1],
      y: 23.6,
      r: 9.3,
      drum: 2.6,
      rise: 7.4,
      wins: 0,
      shape: 'dome',
      finial: 'cross',
      finialH: 1.4,
      color: 'c9bda6',
      slot: 'wall2'
    },
    {
      t: 'dome',
      at: [-0.8,-14.7],
      y: 23.6,
      r: 9.3,
      drum: 2.6,
      rise: 7.4,
      wins: 0,
      shape: 'dome',
      finial: 'cross',
      finialH: 1.4,
      color: 'c9bda6',
      slot: 'wall2'
    },
    {
      t: 'dome',
      at: [-0.8,5.9],
      y: 23.6,
      r: 9.3,
      drum: 2.6,
      rise: 7.4,
      wins: 0,
      shape: 'dome',
      finial: 'cross',
      finialH: 1.4,
      color: 'c9bda6',
      slot: 'wall2'
    },
    {
      t: 'dome',
      at: [-0.8,26.1],
      y: 23.6,
      r: 9.3,
      drum: 2.6,
      rise: 9,
      wins: 12,
      shape: 'dome',
      finial: 'cross',
      finialH: 1.4,
      color: 'c9bda6',
      slot: 'wall2'
    },
    { t: 'buttresses', mass: 6, edges: 'all', n: 1, edge0: 0.75, w: 1.4, d: 0.3, h: 8, pinnacle: 3.4 },
    {
      t: 'dome',
      at: [20.6,-38.6],
      y: 69.4,
      r: 3.5,
      n: 8,
      columns: 8,
      drum: 6,
      rise: 3.4,
      ribs: 8,
      finial: 'cross',
      finialH: 3,
      trim: 'e6dac4'
    },
    {
      t: 'arcade',
      mass: 10,
      edge: 2,
      depth: 0,
      thick: 2.2,
      h: 17.6,
      n: 1,
      w: 10.4,
      open: 14.2,
      slot: 'wall2',
      color: 'd9cfbc',
      keystone: true
    },
    {
      t: 'window',
      mass: 9,
      edge: 2,
      y: 8.2,
      w: 9.2,
      h: 5.2,
      head: 'round',
      surround: 'none',
      lights: [5,1],
      glass: '4e6f86',
      trim: 'd2b46a'
    },
    { t: 'door', mass: 9, edge: 2, w: 3, h: 6.2, surround: 'pediment' },
    { t: 'door', mass: 9, edge: 2, x: 5.2, w: 1.7, h: 4.2 },
    { t: 'door', mass: 9, edge: 2, x: 12.4, w: 1.7, h: 4.2 },
    { t: 'balustrade', mass: 10, edge: 2, y: 17.6, d: -0.3, kind: 'stone' },
    { t: 'relief', mass: 10, edge: 2, y: 15.6, w: 12, h: 1, d: 0.2, color: 'c9b88f' },
    { t: 'column', at: [-6.3999999999999995,-55.1], y: 1.6, h: 6.4, r: 0.42, order: 'corinthian', color: 'e2d8c6' },
    { t: 'column', at: [-6.3999999999999995,-54.9], y: 9.4, h: 5, r: 0.32, order: 'corinthian', color: 'e2d8c6' },
    { t: 'column', at: [-8.100000000000001,-55.1], y: 1.6, h: 6.4, r: 0.42, order: 'corinthian', color: 'e2d8c6' },
    { t: 'column', at: [-8.100000000000001,-54.9], y: 9.4, h: 5, r: 0.32, order: 'corinthian', color: 'e2d8c6' },
    { t: 'column', at: [6.8,-55.1], y: 1.6, h: 6.4, r: 0.42, order: 'corinthian', color: 'e2d8c6' },
    { t: 'column', at: [6.8,-54.9], y: 9.4, h: 5, r: 0.32, order: 'corinthian', color: 'e2d8c6' },
    { t: 'column', at: [8.5,-55.1], y: 1.6, h: 6.4, r: 0.42, order: 'corinthian', color: 'e2d8c6' },
    { t: 'column', at: [8.5,-54.9], y: 9.4, h: 5, r: 0.32, order: 'corinthian', color: 'e2d8c6' },
    { t: 'box', at: [-7.2,0,-55], size: [3.6,1.6,1.8], slot: 'trim', color: 'd9cfbc' },
    { t: 'box', at: [-7.2,8,-55], size: [3.8,1.3,1.8], slot: 'trim', color: 'd9cfbc' },
    { t: 'box', at: [-7.2,14.4,-55], size: [3.8,0.8,1.8], slot: 'trim', color: 'd9cfbc' },
    { t: 'box', at: [7.6000000000000005,0,-55], size: [3.6,1.6,1.8], slot: 'trim', color: 'd9cfbc' },
    { t: 'box', at: [7.6000000000000005,8,-55], size: [3.8,1.3,1.8], slot: 'trim', color: 'd9cfbc' },
    { t: 'box', at: [7.6000000000000005,14.4,-55], size: [3.8,0.8,1.8], slot: 'trim', color: 'd9cfbc' },
    { t: 'steps', mass: 10, edge: 2, n: 4, w: 16, h: 0.7, out: 2.2 },
    {
      t: 'tower',
      at: [-12.200000000000001,-49.6],
      n: 8,
      w: 5.4,
      h: 15.4,
      stages: [1.4,1],
      shrink: 1,
      face: { style: 'romanesque', bay: 9, n: 1, w: 0.8, h: 0.4 },
      belfry: { n: 1, w: 0.8, h: 0.4, surround: 'none' },
      top: 'none'
    },
    {
      t: 'dome',
      at: [-12.200000000000001,-49.6],
      y: 15.6,
      r: 2.6,
      drum: 0.8,
      rise: 2.6,
      wins: 0,
      ribs: 12,
      dome: 'dfe0da',
      roofSlot: 'wall2',
      finial: 'cross',
      finialH: 1.4
    },
    {
      t: 'tower',
      at: [12.6,-49.6],
      n: 8,
      w: 5.4,
      h: 15.4,
      stages: [1.4,1],
      shrink: 1,
      face: { style: 'romanesque', bay: 9, n: 1, w: 0.8, h: 0.4 },
      belfry: { n: 1, w: 0.8, h: 0.4, surround: 'none' },
      top: 'none'
    },
    {
      t: 'dome',
      at: [12.6,-49.6],
      y: 15.6,
      r: 2.6,
      drum: 0.8,
      rise: 2.6,
      wins: 0,
      ribs: 12,
      dome: 'dfe0da',
      roofSlot: 'wall2',
      finial: 'cross',
      finialH: 1.4
    },
    { t: 'front', mass: 2, edge: 2, shape: 'stepped', steps: 4, w: 15, h: 3.4, thick: 0.8 },
    { t: 'window', mass: 2, edge: 2, y: 18.6, w: 5, h: 4, head: 'round', lights: [3,2] }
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
