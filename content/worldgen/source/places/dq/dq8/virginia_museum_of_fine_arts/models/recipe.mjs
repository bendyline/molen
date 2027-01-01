// Virginia Museum of Fine Arts: Virginia Museum of Fine Arts in Richmond: the 1930s red brick and limestone front with a pedimented centre on the Boulevard, and the newer pale stone and glass wing on the sculpture garden side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'virginia_museum_of_fine_arts',
  title: 'Virginia Museum of Fine Arts',
  anchor: [-77.47487724,37.55605215],
  heading: -66.114,
  description: 'Virginia Museum of Fine Arts in Richmond: the 1930s red brick and limestone front with a pedimented centre on the Boulevard, and the newer pale stone and glass wing on the sculpture garden side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd6cdb8', wall2: 'c9bfa9', roof: 'b9b3a6', trim: 'e3dccb', base: 'b3aa98' },
  mat: { wall: 'stone_limestone', wall2: 'brick', roof: 'membrane', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-61.95,41.75,9.900000000000006,20.900000000000002] },
      h: 5,
      slot: 'wall',
      face: { style: 'georgian', bay: 6.4, w: 1.7, h: 0.6, surround: 'hood' },
      cornice: 'band',
      base: { h: 0.8, out: 0.2, color: 'b3aa98' },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-47.75,41.35,18.5,20.099999999999998] },
      h: 5,
      slot: 'wall',
      face: { style: 'georgian', bay: 6.4, w: 1.7, h: 0.6, surround: 'hood' },
      cornice: 'band',
      base: { h: 0.8, out: 0.2, color: 'b3aa98' },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-9.6,41.35,18.8,20.099999999999998] },
      h: 5,
      slot: 'wall',
      face: { style: 'georgian', bay: 6.4, w: 1.7, h: 0.6, surround: 'hood' },
      cornice: 'band',
      base: { h: 0.8, out: 0.2, color: 'b3aa98' },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [4.800000000000001,41.75,10,20.900000000000002] },
      h: 5,
      slot: 'wall',
      face: { style: 'georgian', bay: 6.4, w: 1.7, h: 0.6, surround: 'hood' },
      cornice: 'band',
      base: { h: 0.8, out: 0.2, color: 'b3aa98' },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-61.95,41.75,9.900000000000006,20.900000000000002] },
      y: 5,
      h: 7,
      slot: 'wall2',
      color: '9a5443',
      face: { style: 'georgian', bay: 6.4, w: 2, h: 0.66, glass: '86493a', frame: 'd6cdb8', surround: 'lintel', lights: [1,1] },
      cornice: 'classical',
      quoins: 'd9d0bc',
      base: false,
      roof: { type: 'flat', parapet: 1.1, color: 'b9b3a6' }
    },
    {
      of: { rect: [-47.75,41.35,18.5,20.099999999999998] },
      y: 5,
      h: 7,
      slot: 'wall2',
      color: '9a5443',
      face: { style: 'georgian', bay: 6.4, w: 2, h: 0.66, glass: '86493a', frame: 'd6cdb8', surround: 'lintel', lights: [1,1] },
      cornice: 'classical',
      quoins: 'd9d0bc',
      base: false,
      roof: { type: 'flat', parapet: 1.1, color: 'b9b3a6' }
    },
    {
      of: { rect: [-9.6,41.35,18.8,20.099999999999998] },
      y: 5,
      h: 7,
      slot: 'wall2',
      color: '9a5443',
      face: { style: 'georgian', bay: 6.4, w: 2, h: 0.66, glass: '86493a', frame: 'd6cdb8', surround: 'lintel', lights: [1,1] },
      cornice: 'classical',
      quoins: 'd9d0bc',
      base: false,
      roof: { type: 'flat', parapet: 1.1, color: 'b9b3a6' }
    },
    {
      of: { rect: [4.800000000000001,41.75,10,20.900000000000002] },
      y: 5,
      h: 7,
      slot: 'wall2',
      color: '9a5443',
      face: { style: 'georgian', bay: 6.4, w: 2, h: 0.66, glass: '86493a', frame: 'd6cdb8', surround: 'lintel', lights: [1,1] },
      cornice: 'classical',
      quoins: 'd9d0bc',
      base: false,
      roof: { type: 'flat', parapet: 1.1, color: 'b9b3a6' }
    },
    {
      of: { rect: [-28.75,41.95,19.5,21.3] },
      h: 13,
      face: { style: 'blank' },
      faces: { "0": 'blank' },
      cornice: 'classical',
      base: { h: 0.8, out: 0.2 },
      roof: { type: 'gable', pitch: 19, gables: [0,2], color: '8f8a80' }
    },
    {
      of: { rect: [-6.149999999999999,4.800000000000001,138.3,53] },
      h: 11,
      face: { style: 'slits', bay: 7, w: 1 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [33.7,33.35,47.4,4.099999999999998] },
      h: 8,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [25.1,39.25,30.200000000000003,7.700000000000003] },
      h: 8,
      face: { style: 'slits', bay: 5 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    },
    { of: { rect: [-76.8,33.15,3,24.7] }, h: 9, face: 'blank', roof: { type: 'flat' } },
    { of: { rect: [70.6,-25.2,15.200000000000003,7] }, h: 8, face: 'blank', roof: { type: 'flat' } },
    {
      of: { rect: [-22.950000000000003,-32.4,76.3,21.400000000000002] },
      h: 10,
      face: { style: 'ribbon', h: 0.34, rows: { "0": 'blank' } },
      floors: 3,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-68.2,-25.049999999999997,14.199999999999996,6.699999999999999] },
      h: 9,
      face: 'blank',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [42.6,-36.65,54.8,29.900000000000002] },
      h: 16,
      floors: 4,
      face: { style: 'ribbon', h: 0.62, frame: 'cfd4d4', rows: { "2": { style: 'slits', bay: 4.5, w: 0.8, h: 0.6 } } },
      courses: true,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [42,-38,44,22] },
      y: 16,
      h: 4,
      face: 'curtain',
      floors: 1,
      cornice: 'band',
      roof: { type: 'flat', color: 'c8c4ba' },
      base: false
    },
    {
      of: { rect: [73,-47.15,6,8.299999999999997] },
      h: 26,
      floors: 6,
      face: 'curtain',
      roof: { type: 'flat' },
      base: false,
      cornice: 'band',
      color: 'a9bcbc'
    }
  ],
  parts: [
    { t: 'window', mass: 8, edge: 0, y: 6.2, w: 2.8, h: 5.4, head: 'round', surround: 'arch', lights: [3,6] },
    { t: 'window', head: 'flat', mass: 8, edge: 0, x: 3.5, y: 6.3, w: 1.6, h: 3.6, surround: 'hood', lights: [2,4] },
    { t: 'window', head: 'flat', mass: 8, edge: 0, x: 16, y: 6.3, w: 1.6, h: 3.6, surround: 'hood', lights: [2,4] },
    { t: 'portal', at: [-28.75,52.65], deg: 0, w: 4.2, h: 4.4, d: 0.6, doorW: 2, doorH: 3.2, rise: 0.9 },
    { t: 'bands', mass: 8, ys: [5], h: 0.4, out: 0.2 },
    { t: 'box', at: [-37.6,5.2,52.7], size: [0.7,6.9,0.25], slot: 'trim' },
    { t: 'box', at: [-33,5.2,52.7], size: [0.7,6.9,0.25], slot: 'trim' },
    { t: 'box', at: [-24.5,5.2,52.7], size: [0.7,6.9,0.25], slot: 'trim' },
    { t: 'box', at: [-19.9,5.2,52.7], size: [0.7,6.9,0.25], slot: 'trim' },
    { t: 'steps', at: [-28.75,52.7], deg: 0, w: 8, n: 4, h: 0.7, out: 1.6 },
    {
      t: 'boxes',
      at: [[-50,11,0,16,2.4,10],[-20,11,-6,24,1.8,8],[12,11,10,18,2.8,12],[38,11,-4,14,2,10],[-25,11,16,20,0.7,6],[50,11,18,10,1.6,8]],
      color: 'e2e2dc',
      near: 1
    },
    { t: 'box', at: [50,8,-53], size: [24,0.5,2.8], color: 'd6cdb8' },
    { t: 'box', at: [50,8.5,-54.3], size: [24,1,0.12], slot: 'glass', bars: false },
    { t: 'box', at: [28,12,-52.4], size: [20,0.45,1.8], color: 'd6cdb8' }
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
