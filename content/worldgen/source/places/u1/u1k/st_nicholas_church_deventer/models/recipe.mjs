// St Nicholas Church, Deventer: The Bergkerk of St Nicholas in Deventer, a brick and tuff church with two unequal west towers carrying tall slender slate spires, a high nave, gabled transept and Gothic choir with ambulatory.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_nicholas_church_deventer',
  title: 'St Nicholas Church, Deventer',
  anchor: [6.1632147,52.252019],
  heading: 90,
  description: 'The Bergkerk of St Nicholas in Deventer, a brick and tuff church with two unequal west towers carrying tall slender slate spires, a high nave, gabled transept and Gothic choir with ambulatory.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '9b6a55', wall2: 'b9ab8d', trim: 'c5b79a', roof: '464c56', base: '8a7a68', glass: '34404a', door: '4a3426' },
  mat: { wall: 'brick', wall2: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [2.17,2.3,11,34,-25] },
      h: 19,
      floors: [12,7],
      face: { style: 'gothic', bay: 5.4, w: 2, h: 0.68, sillAt: 0.18, lights: [3,3], rows: { "0": 'blank', "1": { h: 0.8 } } },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 52, dir: 65, verge: 'coped' }
    },
    {
      of: { rect: [-4.35,8.65,6.2,27,-25] },
      h: 10.5,
      floors: 1,
      face: { style: 'gothic', bay: 5.6, w: 2.6, h: 0.68, sillAt: 0.18, lights: [3,3] },
      cornice: 'simple',
      roof: { type: 'shed', down: 155, pitch: 33 }
    },
    {
      of: { rect: [11.33,1.34,6.4,27,-25] },
      h: 10.5,
      floors: 1,
      face: { style: 'gothic', bay: 5.6, w: 2.6, h: 0.68, sillAt: 0.18, lights: [3,3] },
      cornice: 'simple',
      roof: { type: 'shed', down: -25, pitch: 33 }
    },
    {
      of: { rect: [0.27,-1.78,40,9.6,-25] },
      h: 12,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 2.6, h: 0.68, sillAt: 0.18, lights: [3,3] },
      faces: { "1": 'blank', "3": 'blank' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 50, dir: -25, verge: 'coped' }
    },
    {
      of: { rect: [-6.28,-15.83,11,7,-25] },
      h: 19,
      floors: [12,7],
      face: { style: 'gothic', bay: 3.4, w: 2, h: 0.68, sillAt: 0.18, lights: [3,3], rows: { "0": 'blank', "1": { h: 0.8 } } },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 52, dir: 65, verge: 'none' }
    },
    {
      of: { apse: [-7.76,-19,5.5,-115,5] },
      h: 19,
      floors: [12,7],
      face: { style: 'gothic', bay: 3, w: 1.8, h: 0.68, sillAt: 0.18, lights: [3,3], rows: { "0": 'blank', "1": { h: 0.8 } } },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 7 }
    },
    {
      of: { rect: [-4.17,-11.3,21,13,-25] },
      h: 10,
      floors: 1,
      face: { style: 'gothic', bay: 5.6, w: 2.6, h: 0.68, sillAt: 0.18, lights: [3,3] },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 32 }
    },
    {
      of: { apse: [-6.7,-16.74,10.5,-115,7] },
      h: 10,
      floors: 1,
      face: { style: 'gothic', bay: 4.2, w: 2.2, h: 0.68, sillAt: 0.18, lights: [3,3] },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 34 }
    },
    {
      of: { rect: [4.17,24.09,8.2,8.2,-25] },
      y: 0.02,
      h: 25,
      floors: [8,6,5.5,5.5],
      courses: [2,3],
      cornice: 'corbel',
      face: { style: 'romanesque', bay: 3, w: 1, h: 0.55, rows: { "0": 'blank', "1": 'blank' } },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [4.17,24.09,7.8,7.8,-25] },
      y: 25,
      h: 14,
      floors: [7,7],
      slot: 'wall2',
      color: 'b9ab8d',
      courses: [1],
      cornice: 'corbel',
      face: { style: 'romanesque', bay: 3, w: 1.3, h: 0.68, glass: '1a1412', n: 2 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [17.59,17.84,8.2,8.2,-25] },
      y: 0.02,
      h: 25,
      floors: [8,6,5.5,5.5],
      courses: [2,3],
      cornice: 'corbel',
      face: { style: 'romanesque', bay: 3, w: 1, h: 0.55, rows: { "0": 'blank', "1": 'blank' } },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [17.59,17.84,7.8,7.8,-25] },
      y: 25,
      h: 12,
      floors: [6,6],
      slot: 'wall2',
      color: 'b9ab8d',
      courses: [1],
      cornice: 'corbel',
      face: { style: 'romanesque', bay: 3, w: 1.3, h: 0.68, glass: '1a1412', n: 2 },
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [4.17,24.09],
      deg: -2.5,
      r: 3.8,
      n: 8,
      y: 38.6,
      h: 1.4,
      belfry: false,
      top: 'spire',
      topH: 25,
      topColor: '454b56',
      finial: 'cross'
    },
    {
      t: 'tower',
      at: [17.59,17.84],
      deg: -2.5,
      r: 3.8,
      n: 8,
      y: 36.6,
      h: 1.4,
      belfry: false,
      top: 'spire',
      topH: 23,
      topColor: '454b56',
      finial: 'cross'
    },
    { t: 'obelisk', at: [-0.08,22.55], y: 39, h: 2.4, color: 'b9ab8d' },
    { t: 'obelisk', at: [5.72,19.84], y: 39, h: 2.4, color: 'b9ab8d' },
    { t: 'obelisk', at: [2.63,28.35], y: 39, h: 2.4, color: 'b9ab8d' },
    { t: 'obelisk', at: [8.43,25.64], y: 39, h: 2.4, color: 'b9ab8d' },
    { t: 'obelisk', at: [13.33,16.29], y: 37, h: 2.4, color: 'b9ab8d' },
    { t: 'obelisk', at: [19.13,13.59], y: 37, h: 2.4, color: 'b9ab8d' },
    { t: 'obelisk', at: [16.04,22.09], y: 37, h: 2.4, color: 'b9ab8d' },
    { t: 'obelisk', at: [21.84,19.39], y: 37, h: 2.4, color: 'b9ab8d' },
    { t: 'front', mass: 0, edge: 0, shape: 'triangle', w: 11, h: 8, thick: 0.5 },
    { t: 'box', at: [10.88,0,20.97], size: [6.8,20,7], deg: -25, slot: 'wall2', color: 'b9ab8d' },
    { t: 'sheet', faces: [[[9.28,20,25.58],[15.44,20,22.7],[12.36,26,24.14]]], color: 'b9ab8d' },
    { t: 'window', at: [12.4,24.23], deg: -25, w: 3.8, y: 7, h: 11, head: 'pointed', lights: [4,5], surround: 'hood' },
    { t: 'door', at: [12.4,24.23], deg: -25, w: 2.6, h: 4, head: 'pointed', surround: 'arch' },
    { t: 'window', mass: 3, edge: 1, w: 4, y: 3, h: 7.6, head: 'pointed', lights: [4,4] },
    { t: 'window', mass: 3, edge: 3, w: 4, y: 3, h: 7.6, head: 'pointed', lights: [4,4] },
    { t: 'door', mass: 3, edge: 3, w: 2, h: 3, head: 'pointed', x: 2 },
    { t: 'buttresses', mass: 1, edges: [3], bay: 5.6, w: 0.9, d: 1.5, h: 10 },
    { t: 'buttresses', mass: 2, edges: [1], bay: 5.6, w: 0.9, d: 1.5, h: 10 },
    { t: 'buttresses', mass: 7, edges: 'all', n: 1, w: 0.9, d: 1.4, h: 9 },
    { t: 'buttresses', mass: 5, edges: 'all', n: 1, w: 0.6, d: 0.9, h: 19 },
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 5.4, w: 0.7, d: 0.5, h: 19 }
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
