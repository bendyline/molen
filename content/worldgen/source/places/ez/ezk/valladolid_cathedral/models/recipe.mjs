// Valladolid Cathedral: Valladolid Cathedral, only partly built to the plan of Juan de Herrera. A Baroque upper front over four giant columns stands between a lone octagonal tower with a statue on the right and the square stump of the lost second tower on the left.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'valladolid_cathedral',
  title: 'Valladolid Cathedral',
  anchor: [-4.7233429,41.652696],
  heading: 43,
  description: 'Valladolid Cathedral, only partly built to the plan of Juan de Herrera. A Baroque upper front over four giant columns stands between a lone octagonal tower with a statue on the right and the square stump of the lost second tower on the left.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [{"ring":[[5.74,-19],[5.6,-28.95],[1.91,-36.17],[-7.23,-36.49],[-10.35,-28.72],[-10.22,-18.76]]}],
  ground: {
    x: -40.4,
    z: -41.1,
    step: 6,
    nx: 15,
    h: [-3.3,-3.5,-3.6,-3.7,-3.7,-3.8,-3.6,-3.5,-3.3,-3,-2.6,-2.3,-1.9,-1.5,-1.1,-3,-3.2,-3.3,-3.4,-3.4,-3.3,-3.3,-3.1,-2.8,-2.5,-2.1,-1.8,-1.5,-1.1,-0.7,-2.7,-2.8,-2.9,-3,-3,-2.9,-2.8,-2.6,-2.3,-1.9,-1.6,-1.2,-0.9,-0.6,-0.3,-2.4,-2.5,-2.5,-2.5,-2.6,-2.5,-2.3,-2.1,-1.8,-1.4,-1,-0.7,-0.3,-0.1,0.2,-2,-2.1,-2.1,-2.1,-2.1,-2,-1.8,-1.5,-1.2,-0.9,-0.5,-0.1,0.2,0.5,0.8,-1.6,-1.6,-1.6,-1.6,-1.5,-1.4,-1.2,-0.9,-0.6,-0.3,0.1,0.5,0.9,1.1,1.3,-1.2,-1.2,-1.2,-1.1,-1,-0.9,-0.7,-0.4,0,0.3,0.8,1.2,1.5,1.8,1.9,-0.8,-0.7,-0.7,-0.6,-0.5,-0.4,-0.1,0.2,0.5,1,1.4,1.8,2.2,2.4,2.5,-0.4,-0.3,-0.2,-0.1,0,0.1,0.3,0.6,1.1,1.6,2.1,2.4,2.8,3,3.2,-0.1,0.1,0.2,0.3,0.4,0.6,0.8,1.1,1.5,2.1,2.6,2.9,3.3,3.6,3.7,0.1,0.4,0.5,0.6,0.8,0.9,1.2,1.5,1.9,2.4,2.8,3.4,3.7,4,4.2,0.3,0.5,0.7,0.9,1,1.2,1.4,1.8,2.1,2.6,3.1,3.5,4.1,4.4,4.6,0.4,0.6,0.8,1.1,1.2,1.4,1.6,1.9,2.2,2.7,3.1,3.6,4.1,4.7,4.7,0.3,0.7,0.9,1.1,1.4,1.5,1.7,1.9,2.2,2.6,3,3.5,4,4.4,4.8,0.2,0.6,0.9,1.1,1.3,1.5,1.7,1.9,2,2.3,2.7,3.2,3.6,4,4.5,0.1,0.5,0.8,1.1,1.2,1.4,1.6,1.8,1.9,2,2.4,2.8,3.2,3.7,4]
  }
};

const design = {
  front: 0,
  tone: { wall: 'd9cbb2', trim: 'e2d6c0', roof: 'a07860', base: 'b7a98f', glass: '3b4044', door: '55402e' },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', base: 'stone_ashlar', roof: 'tile_ceramic' },
  masses: [
    {
      of: { ring: [[-12,36.6],[10.9,36.3],[10.8,28],[-12.2,28.3]] },
      h: 19,
      floors: 1,
      face: 'blank',
      base: { h: 1.6, out: 0.25 },
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-10.6,35.4],[9.5,35.2],[9.4,28.4],[-10.8,28.6]] },
      y: 19,
      h: 12.6,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      corniceScale: 1.1,
      roof: { type: 'gable', dir: 90, rise: 5.2, maxGable: 24, verge: 'coped', over: 0.2 }
    },
    {
      of: { ring: [[-8.6,29],[7.4,29],[7,-19],[-10.4,-18.7]] },
      h: 26,
      floors: [19.6,6.4],
      face: {
        style: 'arched',
        bay: 11.6,
        w: 5.6,
        rows: { "0": { none: true, n: 0 }, "1": { h: 0.62, w: 6, head: 'round', sillAt: 0.2, lights: [3,2], sill: false } }
      },
      cornice: 'classical',
      roof: { type: 'gable', dir: 90, pitch: 24, over: 0.3, maxGable: 20 }
    },
    {
      of: { ring: [[-12.1,34.4],[-14,-18.6],[-33.5,-17.8],[-33.4,17.2],[-34,34.5]] },
      h: 17.6,
      floors: [9,8.6],
      face: { bay: 11.6, w: 2.6, h: 0.46, head: 'flat', surround: 'flat', lights: [2,3], rows: { "0": { w: 1.6, h: 0.3 } } },
      base: { h: 1.6 },
      courses: true,
      cornice: 'classical',
      pilasters: { bay: 11.6, w: 1.4, d: 0.4, under: 1 },
      roof: { type: 'shed', down: 180, pitch: 9, over: 0.3 }
    },
    {
      of: { ring: [[19.2,33.7],[18.7,16.2],[30.7,16],[29.6,-19.6],[6,-19],[8,33.8]] },
      h: 17.6,
      floors: [9,8.6],
      face: { bay: 11.6, w: 2.6, h: 0.46, head: 'flat', surround: 'flat', lights: [2,3], rows: { "0": { w: 1.6, h: 0.3 } } },
      base: { h: 1.6 },
      courses: true,
      cornice: 'classical',
      pilasters: { bay: 11.6, w: 1.4, d: 0.4, under: 1 },
      roof: { type: 'shed', down: 0, pitch: 9, over: 0.3 }
    },
    { of: 'part:0', h: 16, floors: 1, face: { style: 'slits' }, cornice: 'simple', roof: { type: 'hip', pitch: 22 } },
    {
      of: { ring: [[-36.1,17.3],[-35.9,34.5],[-18.4,34.45],[-18.4,17.2]] },
      h: 28,
      floors: [19,9],
      face: 'blank',
      base: { h: 1.6, out: 0.25 },
      courses: [1],
      cornice: 'simple',
      pilasters: { bay: 16, w: 2.4, d: 0.5, under: 0.4 },
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { ring: [[19.2,33.7],[34.7,33.3],[34.5,16.4],[18.7,16.2]] },
      h: 36.8,
      floors: [19,17.8],
      face: 'blank',
      base: { h: 1.6, out: 0.25 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.2,
      pilasters: { bay: 13.2, w: 2.3, d: 0.5, under: 0.8 },
      roof: { type: 'flat' }
    },
    {
      of: { circle: [26.8,24.9,7.7,8,22.5] },
      y: 36.8,
      h: 13,
      floors: 1,
      face: { style: 'arched', bay: 99, n: 1, w: 1.8, h: 0.42, sillAt: 0.14, glass: '2b2d2e' },
      cornice: 'classical',
      corniceScale: 0.8,
      pilasters: { bay: 4.6, w: 0.8, d: 0.22 },
      roof: { type: 'flat' }
    },
    {
      of: { circle: [26.8,24.9,7.2,8,22.5] },
      y: 49.8,
      h: 11.6,
      floors: 1,
      face: { style: 'arched', bay: 99, n: 1, w: 2.4, h: 0.56, sillAt: 0.16, glass: '2b2d2e' },
      cornice: 'classical',
      corniceScale: 0.9,
      pilasters: { bay: 4.4, w: 0.8, d: 0.22 },
      roof: { type: 'dome', rise: 4, slot: 'wall', color: 'c4b8a2' }
    },
    {
      of: { ring: [[-18.4,34.4],[-12.1,34.4],[-12.4,31.4],[-18.4,31.4]] },
      h: 19,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[10.9,33.8],[19.2,33.6],[19.1,30.6],[10.8,30.8]] },
      h: 19,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      near: 1,
      t: 'column',
      at: [-9.8,38.071400000000004],
      y: 2,
      h: 15.6,
      r: 1,
      order: 'doric',
      slot: 'wall',
      color: 'd9cbb2'
    },
    {
      near: 1,
      t: 'column',
      at: [-5.8,38.019400000000005],
      y: 2,
      h: 15.6,
      r: 1,
      order: 'doric',
      slot: 'wall',
      color: 'd9cbb2'
    },
    {
      near: 1,
      t: 'column',
      at: [4.699999999999999,37.8829],
      y: 2,
      h: 15.6,
      r: 1,
      order: 'doric',
      slot: 'wall',
      color: 'd9cbb2'
    },
    { near: 1, t: 'column', at: [8.7,37.8309], y: 2, h: 15.6, r: 1, order: 'doric', slot: 'wall', color: 'd9cbb2' },
    { near: 1, t: 'relief', mass: 0, edge: 0, x: 4.2, w: 6.6, y: 0, h: 2, d: 2.8, slot: 'wall', color: 'd9cbb2' },
    { t: 'relief', mass: 0, edge: 0, x: 4.2, w: 6.6, y: 17.5, h: 1.6, d: 2.8, slot: 'wall', color: 'd9cbb2' },
    { t: 'window', mass: 0, edge: 0, x: 4.2, y: 7, w: 1.5, h: 4, head: 'round', lights: [1,1], glass: 'a99c86' },
    { near: 1, t: 'relief', mass: 0, edge: 0, x: 18.7, w: 6.6, y: 0, h: 2, d: 2.8, slot: 'wall', color: 'd9cbb2' },
    { t: 'relief', mass: 0, edge: 0, x: 18.7, w: 6.6, y: 17.5, h: 1.6, d: 2.8, slot: 'wall', color: 'd9cbb2' },
    { t: 'window', mass: 0, edge: 0, x: 18.7, y: 7, w: 1.5, h: 4, head: 'round', lights: [1,1], glass: 'a99c86' },
    { t: 'relief', mass: 0, edge: 0, x: 11.45, w: 8, y: 17.5, h: 1.6, d: 1.2, slot: 'wall', color: 'd9cbb2' },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 11.45,
      y: 1.2,
      w: 6.4,
      h: 14,
      head: 'round',
      lights: [1,1],
      glass: '6b6257',
      trim: 'e2d6c0'
    },
    { near: 1, t: 'portal', mass: 0, edge: 0, x: 11.45, y: 1.2, w: 5, h: 6, d: 0.7, doorW: 2.6, doorH: 4.6 },
    { t: 'relief', mass: 0, edge: 0, x: 11.45, w: 4.6, y: 8.4, h: 4, d: 0.5, near: 1, slot: 'wall', color: 'd2c3a8' },
    { near: 1, t: 'steps', mass: 0, edge: 0, x: 11.45, n: 7, w: 8, h: 1.2, out: 1.2 },
    { near: 1, t: 'balustrade', mass: 0, edge: 0, kind: 'stone', y: 19.1, d: 1.6 },
    { t: 'relief', mass: 0, edge: 0, w: 22.8, y: 18.7, h: 0.45, d: 1.9, slot: 'wall', color: 'e2d6c0' },
    { t: 'window', mass: 1, edge: 0, y: 2.6, w: 3.4, h: 6.4, head: 'flat', lights: [2,3] },
    { near: 1, t: 'relief', mass: 1, edge: 0, x: 5.65, w: 1.1, y: 0, h: 11.4, d: 0.5, slot: 'wall', color: 'e2d6c0' },
    {
      near: 1,
      t: 'relief',
      mass: 1,
      edge: 0,
      x: 0.8500000000000014,
      w: 1.4,
      y: 0,
      h: 11.4,
      d: 0.5,
      slot: 'wall',
      color: 'e2d6c0'
    },
    {
      near: 1,
      t: 'relief',
      mass: 1,
      edge: 0,
      x: 3.250000000000001,
      w: 2.4,
      y: 7.2,
      h: 2.8,
      d: 0.25,
      slot: 'wall',
      color: 'cbbb9e'
    },
    {
      near: 1,
      t: 'statue',
      at: [-7.35,36.7],
      y: 19.2,
      h: 3,
      pedestal: [1.1,1.5],
      color: 'cfc2aa',
      stone: 'e2d6c0',
      base: 'e2d6c0'
    },
    {
      near: 1,
      t: 'statue',
      at: [-11.15,36.7],
      y: 19.2,
      h: 3,
      pedestal: [1.1,1.5],
      color: 'cfc2aa',
      stone: 'e2d6c0',
      base: 'e2d6c0'
    },
    {
      near: 1,
      t: 'relief',
      mass: 1,
      edge: 0,
      x: 14.450000000000001,
      w: 1.1,
      y: 0,
      h: 11.4,
      d: 0.5,
      slot: 'wall',
      color: 'e2d6c0'
    },
    { near: 1, t: 'relief', mass: 1, edge: 0, x: 19.25, w: 1.4, y: 0, h: 11.4, d: 0.5, slot: 'wall', color: 'e2d6c0' },
    { near: 1, t: 'relief', mass: 1, edge: 0, x: 16.85, w: 2.4, y: 7.2, h: 2.8, d: 0.25, slot: 'wall', color: 'cbbb9e' },
    {
      near: 1,
      t: 'statue',
      at: [6.25,36.7],
      y: 19.2,
      h: 3,
      pedestal: [1.1,1.5],
      color: 'cfc2aa',
      stone: 'e2d6c0',
      base: 'e2d6c0'
    },
    {
      near: 1,
      t: 'statue',
      at: [10.049999999999999,36.7],
      y: 19.2,
      h: 3,
      pedestal: [1.1,1.5],
      color: 'cfc2aa',
      stone: 'e2d6c0',
      base: 'e2d6c0'
    },
    {
      near: 1,
      t: 'turned',
      at: [-10.3,34.6],
      slot: 'wall',
      color: 'e2d6c0',
      n: 8,
      layers: [[31.6,0.7],[33,0.7],[33.1,0.35],[33.6,0.75],[34.300000000000004,0.75],[34.7,0.3],[35.800000000000004,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [9.2,34.6],
      slot: 'wall',
      color: 'e2d6c0',
      n: 8,
      layers: [[31.6,0.7],[33,0.7],[33.1,0.35],[33.6,0.75],[34.300000000000004,0.75],[34.7,0.3],[35.800000000000004,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-5.3,34.6],
      slot: 'wall',
      color: 'e2d6c0',
      n: 8,
      layers: [[34,0.7],[35.4,0.7],[35.5,0.35],[36,0.75],[36.7,0.75],[37.1,0.3],[38.2,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [4.2,34.6],
      slot: 'wall',
      color: 'e2d6c0',
      n: 8,
      layers: [[34,0.7],[35.4,0.7],[35.5,0.35],[36,0.75],[36.7,0.75],[37.1,0.3],[38.2,0.05]]
    },
    { t: 'box', at: [-0.6,36.6,34.6], size: [1.6,1.6,1.6], color: 'e2d6c0' },
    { near: 1, t: 'finial', at: [-0.6,38.1,34.6], h: 3.6, kind: 'cross', color: '4a4a48' },
    {
      near: 1,
      t: 'front',
      mass: 10,
      edge: 0,
      shape: 'arch',
      w: 6,
      h: 3.6,
      thick: 1,
      holes: [{"y":0.8,"w":1.8,"h":1.8,"glass":"b7a98f"}],
      finial: 'ball',
      finialColor: 'e2d6c0'
    },
    {
      near: 1,
      t: 'front',
      mass: 11,
      edge: 0,
      shape: 'arch',
      w: 6,
      h: 3.6,
      thick: 1,
      holes: [{"y":0.8,"w":1.8,"h":1.8,"glass":"b7a98f"}],
      finial: 'ball',
      finialColor: 'e2d6c0'
    },
    { near: 1, t: 'door', mass: 10, edge: 0, w: 2.2, h: 4.2, y: 0.8, steps: 4, hood: 'pediment' },
    { near: 1, t: 'rose', mass: 10, edge: 0, y: 12.4, r: 1.3, petals: 0, glass: 'c6b89f' },
    { near: 1, t: 'door', mass: 11, edge: 0, w: 2.2, h: 4.2, y: 0.8, steps: 4, hood: 'pediment' },
    { near: 1, t: 'rose', mass: 11, edge: 0, y: 12.4, r: 1.3, petals: 0, glass: 'c6b89f' },
    { near: 1, t: 'window', mass: 6, edge: 1, y: 12.8, w: 1.9, h: 2.6, head: 'flat', lights: [2,2] },
    { near: 1, t: 'rose', mass: 6, edge: 1, y: 6.6, r: 1, petals: 0 },
    { near: 1, t: 'window', mass: 6, edge: 0, y: 12.8, w: 1.9, h: 2.6, head: 'flat', lights: [2,2] },
    { near: 1, t: 'rose', mass: 6, edge: 0, y: 6.6, r: 1, petals: 0 },
    { near: 1, t: 'window', mass: 7, edge: 0, y: 21.4, w: 3.4, h: 9.6, head: 'round', lights: [1,1], glass: '3a3a38' },
    { near: 1, t: 'window', mass: 7, edge: 1, y: 21.4, w: 3.4, h: 9.6, head: 'round', lights: [1,1], glass: '3a3a38' },
    { near: 1, t: 'window', mass: 7, edge: 2, y: 21.4, w: 3.4, h: 9.6, head: 'round', lights: [1,1], glass: '3a3a38' },
    { near: 1, t: 'window', mass: 7, edge: 3, y: 21.4, w: 3.4, h: 9.6, head: 'round', lights: [1,1], glass: '3a3a38' },
    { near: 1, t: 'window', mass: 7, edge: 0, y: 11.4, w: 1.6, h: 2.6, head: 'flat', lights: [2,2] },
    { near: 1, t: 'window', mass: 7, edge: 0, y: 4.4, w: 1.6, h: 2.6, head: 'flat', lights: [2,2] },
    { near: 1, t: 'window', mass: 7, edge: 1, y: 11.4, w: 1.6, h: 2.6, head: 'flat', lights: [2,2] },
    { near: 1, t: 'window', mass: 7, edge: 1, y: 4.4, w: 1.6, h: 2.6, head: 'flat', lights: [2,2] },
    { near: 1, t: 'balustrade', mass: 7, edges: 'all', kind: 'stone', y: 36.8, d: -0.4 },
    { near: 1, t: 'clock', mass: 8, edge: 1, y: 9.6, r: 1.1 },
    { near: 1, t: 'clock', mass: 8, edge: 2, y: 9.6, r: 1.1 },
    { near: 1, t: 'balustrade', mass: 9, edges: 'all', kind: 'stone', y: 11.7, d: 0 },
    {
      near: 1,
      t: 'statue',
      at: [26.8,24.9],
      y: 65,
      h: 6,
      pedestal: [2.4,2],
      color: 'b9ab93',
      stone: 'd9cbb2',
      base: 'd9cbb2'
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
