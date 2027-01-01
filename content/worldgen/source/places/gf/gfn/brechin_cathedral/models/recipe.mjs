// Brechin Cathedral: Brechin Cathedral: a church of dull red sandstone with traceried windows, a square tower with corner turrets and a stone spire at the north-west, and a slender Irish-style round tower with a conical cap at the south-west corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'brechin_cathedral',
  title: 'Brechin Cathedral',
  anchor: [-2.66148927,56.73075126],
  heading: 75.96375653,
  description: 'Brechin Cathedral: a church of dull red sandstone with traceried windows, a square tower with corner turrets and a stone spire at the north-west, and a slender Irish-style round tower with a conical cap at the south-west corner.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -18.2,
    z: -26,
    step: 6,
    nx: 8,
    h: [0.6,0.2,-0.2,-0.5,-0.8,-1.1,-1.3,-1.4,0.8,0.4,0,-0.3,-0.6,-0.9,-1.1,-1.2,0.9,0.5,0.1,-0.2,-0.5,-0.7,-0.9,-1,1,0.6,0.2,-0.1,-0.3,-0.5,-0.7,-0.8,0.9,0.6,0.2,0,-0.2,-0.4,-0.5,-0.6,0.8,0.5,0.2,0,-0.2,-0.3,-0.4,-0.5,0.7,0.4,0.2,0,-0.1,-0.2,-0.3,-0.4,0.6,0.3,0,-0.1,-0.2,-0.3,-0.3,-0.4,0.3,0,-0.2,-0.3,-0.3,-0.4,-0.4,-0.4,0.1,-0.2,-0.4,-0.5,-0.5,-0.5,-0.5,-0.4]
  }
};

const design = {
  front: 3,
  tone: { wall: '957268', trim: 'a98a7d', roof: '68716c', base: '74584f', glass: '2d353d', door: '40301f' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [1.4,1.4,10,26.6,0] },
      h: 11.6,
      floors: [7,4.6],
      face: { style: 'lancet', bay: 3.6, w: 0.9, h: 0.55, rows: { "0": 'blank' } },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [-5.9,1.4,4.8,26.4,0] },
      y: 0.02,
      h: 7,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 2.4, h: 0.6, sillAt: 0.24, lights: [3,4] },
      base: { h: 0.6, out: 0.15 },
      cornice: 'corbel',
      roof: { type: 'shed', down: 180, pitch: 24 }
    },
    {
      of: { rect: [8.9,1.4,5,26.2,0] },
      y: 0.04,
      h: 7,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 2.4, h: 0.6, sillAt: 0.24, lights: [3,4] },
      base: { h: 0.6, out: 0.15 },
      cornice: 'corbel',
      roof: { type: 'shed', down: 0, pitch: 24 }
    },
    {
      of: { rect: [1.9,-16.9,9.4,10,0] },
      y: 0.06,
      h: 8.4,
      floors: 1,
      face: { style: 'lancet', bay: 2.8, w: 1, h: 0.66 },
      base: { h: 0.6, out: 0.15 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [-8.8,-5.8,10.6,12.6,0] },
      y: 0.08,
      h: 8,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 2.4, h: 0.6, sillAt: 0.24, lights: [3,4] },
      base: { h: 0.6, out: 0.15 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 44, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [-9.6,11.4,4.4,4.2,0] },
      y: 0.1,
      h: 4.2,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', pitch: 48, dir: 0, verge: 'coped' }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 0, y: 4.4, w: 5, h: 7, lights: [4,6] },
    { t: 'door', mass: 0, edge: 0, w: 2.2, h: 3.4, head: 'pointed', hood: true },
    { t: 'door', mass: 5, edge: 3, w: 2, h: 3.2, head: 'pointed', hood: true },
    { t: 'window', mass: 3, edge: 2, y: 2.4, w: 4, h: 5.6 },
    { t: 'buttresses', mass: 1, edges: [3], bay: 5, w: 0.8, d: 0.8, h: 6.4, pinnacle: 1 },
    {
      t: 'tower',
      at: [-3.8,18],
      w: 7.4,
      h: 24,
      y: 0.02,
      stages: [2,1.2,1.2],
      shrink: 0.98,
      belfry: { n: 1, w: 2, h: 0.68, head: 'pointed' },
      buttress: 0.8,
      quoins: true,
      clock: { r: 0.8 },
      pinnacles: true,
      top: 'spire',
      topH: 17,
      topColor: 'a08478',
      finial: 'vane'
    },
    {
      t: 'turned',
      at: [11.9,13.9],
      n: 16,
      color: 'a08d7a',
      layers: [[0,2.55],[23.6,1.95],[23.6,2.15],[24.1,2.15],[28.8,0.1]]
    },
    {
      t: 'boxes',
      at: [[11.9,20.6,15.95,0.6,1.4,0.2,0],[14.05,20.6,13.9,0.2,1.4,0.6,0],[11.9,9,16.3,0.5,1.1,0.2,0]],
      color: '2a2624'
    },
    {
      t: 'tower',
      at: [-8.6,1.6],
      r: 1.1,
      n: 8,
      h: 15,
      y: 0.02,
      stages: [1.4,1],
      shrink: 0.95,
      belfry: false,
      quoins: false,
      top: 'spire',
      topH: 3.2,
      topColor: 'a98a7d',
      finial: 'ball'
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
