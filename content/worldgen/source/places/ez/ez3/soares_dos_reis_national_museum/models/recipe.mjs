// Soares dos Reis National Museum: The Soares dos Reis National Museum in the Carrancas Palace in Porto: a long front with a granite ground floor of arched windows, a dusty red upper storey with pedimented windows and iron balconies, a central pediment and stone urns, round a garden court with red walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'soares_dos_reis_national_museum',
  title: 'Soares dos Reis National Museum',
  anchor: [-8.62145387,41.14799166],
  heading: -78.996,
  description: 'The Soares dos Reis National Museum in the Carrancas Palace in Porto: a long front with a granite ground floor of arched windows, a dusty red upper storey with pedimented windows and iron balconies, a central pediment and stone urns, round a garden court with red walls.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'b0645a', wall2: 'a9a293', trim: 'bdb6a6', roof: '8e5a48', base: '8f887a', glass: '36464c', door: '5a3428' },
  mat: { wall: 'stucco', wall2: 'stone_granite', roof: 'tile_ceramic' },
  masses: [
    {
      of: { ring: [[-41.5,23.4],[32.45,20.94],[32.45,12.6],[-41.5,13]] },
      h: 13,
      floors: [6.4,6.6],
      face: {
        style: 'classical',
        bay: 4.1,
        w: 1.6,
        h: 0.62,
        surround: 'pediment',
        rows: { "0": { style: 'arched', bay: 4.1, w: 1.8, h: 0.72, frame: 'd8d4c8' } }
      },
      base: { h: 1.1, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'bdb6a6',
      roof: { type: 'hip', pitch: 22, over: 0.1 }
    },
    {
      of: { ring: [[-41.41,13],[-19.1,13],[-19.3,-14.4],[-41.35,-14.4]] },
      y: 0.02,
      h: 11,
      floors: 2,
      face: { style: 'arched', bay: 4.2, w: 1.5 },
      base: { h: 0.8, out: 0.1 },
      cornice: 'band',
      roof: { type: 'hip', pitch: 22, over: 0.3 }
    },
    {
      of: { ring: [[28,12.6],[40.65,12.47],[40.76,-15.2],[27.8,-15.2]] },
      h: 11,
      floors: 2,
      face: { style: 'arched', bay: 4.2, w: 1.5 },
      base: { h: 0.8, out: 0.1 },
      cornice: 'band',
      roof: { type: 'hip', pitch: 20, over: 0.3 }
    },
    {
      of: { ring: [[-41.35,-14.4],[32.5,-14.8],[32.47,-23.72],[-41.35,-22.89]] },
      h: 11,
      floors: 2,
      face: { style: 'arched', bay: 4.2, w: 1.5 },
      base: { h: 0.8, out: 0.1 },
      cornice: 'band',
      roof: { type: 'hip', pitch: 22, over: 0.3 }
    },
    {
      of: { ring: [[-41.62,23.55],[32.55,21.08],[32.55,19],[-41.62,21]] },
      y: 0.02,
      h: 6.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 4.1, w: 1.9, h: 0.74, frame: 'd8d4c8' },
      faces: { "1": 'blank', "2": 'blank', "3": 'blank' },
      base: { h: 1.1, out: 0.12 },
      cornice: 'band',
      corniceColor: 'bdb6a6',
      roof: { type: 'none' }
    }
  ],
  parts: [
    { t: 'front', mass: 0, edge: 0, shape: 'triangle', w: 17, h: 3.8, thick: 0.7, out: 0.25, color: 'b8b1a0' },
    { t: 'bands', mass: 0, edges: [0], ys: [13.1], h: 0.5, d: 0.3, color: 'bdb6a6' },
    { t: 'relief', mass: 0, edge: 0, w: 4, y: 14, h: 1.6, d: 0.35, color: '8f887a' },
    { t: 'relief', mass: 0, edge: 0, x: 0.6, w: 1, y: 6.4, h: 6.4, d: 0.22, color: 'bdb6a6' },
    { t: 'relief', mass: 0, edge: 0, x: 30.6, w: 1, y: 6.4, h: 6.4, d: 0.22, color: 'bdb6a6' },
    { t: 'relief', mass: 0, edge: 0, x: 43.4, w: 1, y: 6.4, h: 6.4, d: 0.22, color: 'bdb6a6' },
    { t: 'relief', mass: 0, edge: 0, x: 73.4, w: 1, y: 6.4, h: 6.4, d: 0.22, color: 'bdb6a6' },
    {
      t: 'turned',
      near: 1,
      at: [-36,22.766849999999998],
      color: 'bdb6a6',
      layers: [[13.2,0.28],[13.8,0.2],[14.1,0.42],[14.7,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-31.9,22.630319999999998],
      color: 'bdb6a6',
      layers: [[13.2,0.28],[13.8,0.2],[14.1,0.42],[14.7,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-27.8,22.49379],
      color: 'bdb6a6',
      layers: [[13.2,0.28],[13.8,0.2],[14.1,0.42],[14.7,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-23.700000000000003,22.35726],
      color: 'bdb6a6',
      layers: [[13.2,0.28],[13.8,0.2],[14.1,0.42],[14.7,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-19.6,22.22073],
      color: 'bdb6a6',
      layers: [[13.2,0.28],[13.8,0.2],[14.1,0.42],[14.7,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-15.5,22.0842],
      color: 'bdb6a6',
      layers: [[13.2,0.28],[13.8,0.2],[14.1,0.42],[14.7,0.1]]
    },
    { t: 'turned', near: 1, at: [5,21.40155], color: 'bdb6a6', layers: [[13.2,0.28],[13.8,0.2],[14.1,0.42],[14.7,0.1]] },
    {
      t: 'turned',
      near: 1,
      at: [9.099999999999994,21.26502],
      color: 'bdb6a6',
      layers: [[13.2,0.28],[13.8,0.2],[14.1,0.42],[14.7,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [13.199999999999996,21.12849],
      color: 'bdb6a6',
      layers: [[13.2,0.28],[13.8,0.2],[14.1,0.42],[14.7,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [17.299999999999997,20.99196],
      color: 'bdb6a6',
      layers: [[13.2,0.28],[13.8,0.2],[14.1,0.42],[14.7,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [21.39999999999999,20.85543],
      color: 'bdb6a6',
      layers: [[13.2,0.28],[13.8,0.2],[14.1,0.42],[14.7,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [25.499999999999993,20.718899999999998],
      color: 'bdb6a6',
      layers: [[13.2,0.28],[13.8,0.2],[14.1,0.42],[14.7,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [29.599999999999994,20.582369999999997],
      color: 'bdb6a6',
      layers: [[13.2,0.28],[13.8,0.2],[14.1,0.42],[14.7,0.1]]
    },
    {
      t: 'boxes',
      near: 2,
      color: '49564e',
      at: [[-39.45,7.3,23.591735,2.3,0.9,0.12],[-35.342000000000006,7.3,23.4549386,2.3,0.9,0.12],[-31.234,7.3,23.3181422,2.3,0.9,0.12],[-27.126000000000005,7.3,23.1813458,2.3,0.9,0.12],[-23.018000000000004,7.3,23.0445494,2.3,0.9,0.12],[-18.910000000000004,7.3,22.907753,2.3,0.9,0.12],[-14.802000000000007,7.3,22.7709566,2.3,0.9,0.12],[-10.694000000000006,7.3,22.6341602,2.3,0.9,0.12],[-6.586000000000006,7.3,22.4973638,2.3,0.9,0.12],[-2.4780000000000086,7.3,22.3605674,2.3,0.9,0.12],[1.6299999999999955,7.3,22.223771,2.3,0.9,0.12],[5.737999999999992,7.3,22.0869746,2.3,0.9,0.12],[9.84599999999999,7.3,21.9501782,2.3,0.9,0.12],[13.953999999999994,7.3,21.813381800000002,2.3,0.9,0.12],[18.06199999999999,7.3,21.6765854,2.3,0.9,0.12],[22.169999999999995,7.3,21.539789,2.3,0.9,0.12],[26.27799999999999,7.3,21.4029926,2.3,0.9,0.12],[30.385999999999996,7.3,21.2661962,2.3,0.9,0.12]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'bdb6a6',
      at: [[-39.45,7,23.481735,2.6,0.28,0.5],[-35.342000000000006,7,23.3449386,2.6,0.28,0.5],[-31.234,7,23.2081422,2.6,0.28,0.5],[-27.126000000000005,7,23.0713458,2.6,0.28,0.5],[-23.018000000000004,7,22.9345494,2.6,0.28,0.5],[-18.910000000000004,7,22.797753,2.6,0.28,0.5],[-14.802000000000007,7,22.660956600000002,2.6,0.28,0.5],[-10.694000000000006,7,22.5241602,2.6,0.28,0.5],[-6.586000000000006,7,22.3873638,2.6,0.28,0.5],[-2.4780000000000086,7,22.2505674,2.6,0.28,0.5],[1.6299999999999955,7,22.113771,2.6,0.28,0.5],[5.737999999999992,7,21.976974600000002,2.6,0.28,0.5],[9.84599999999999,7,21.8401782,2.6,0.28,0.5],[13.953999999999994,7,21.703381800000002,2.6,0.28,0.5],[18.06199999999999,7,21.5665854,2.6,0.28,0.5],[22.169999999999995,7,21.429789,2.6,0.28,0.5],[26.27799999999999,7,21.2929926,2.6,0.28,0.5],[30.385999999999996,7,21.1561962,2.6,0.28,0.5]]
    },
    { t: 'door', mass: 4, edge: 0, w: 2.8, h: 5, head: 'round', surround: 'bdb6a6' }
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
