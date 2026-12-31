// Panagia Vlacherna, Arta: Panagia Vlacherna near Arta: a small Byzantine monastery church of rough brown stone and brick with red tile roofs, a cross arm ending in high gables, three octagonal tiled domes, apses at the east end and a slim stone belfry at the south-west corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'panagia_vlacherna_arta',
  title: 'Panagia Vlacherna, Arta',
  anchor: [21.00003644,39.17198505],
  heading: 93.0127875,
  description: 'Panagia Vlacherna near Arta: a small Byzantine monastery church of rough brown stone and brick with red tile roofs, a cross arm ending in high gables, three octagonal tiled domes, apses at the east end and a slim stone belfry at the south-west corner.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '9a7f66', trim: 'c4b49c', roof: 'a9654c', base: '8a7a68', glass: '2e2a28', door: '7a4a30' },
  mat: { wall: 'stone_drywall', roof: 'tile_ceramic', trim: 'brick' },
  masses: [
    {
      of: { rect: [-0.1,1,6.2,17,0] },
      h: 7.4,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 27, over: 0.35, dir: 90 }
    },
    {
      of: { rect: [-0.1,-0.2,13.8,5.8,0] },
      h: 7.4,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 0.9, h: 1.3, sillAt: 0.66, lights: [1,2], surround: 'arch', trim: 'a0604a' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 28, over: 0.35, dir: 0 }
    },
    {
      of: { rect: [-5.1,1,3.8,17,0] },
      h: 5,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 0.7, h: 1.1, sillAt: 0.5, lights: [1,2], surround: 'arch', trim: 'a0604a' },
      roof: { type: 'shed', rise: 1.5, down: 180, over: 0.3 }
    },
    {
      of: { rect: [4.9,1,3.8,17,0] },
      h: 5,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 0.7, h: 1.1, sillAt: 0.5, lights: [1,2], surround: 'arch', trim: 'a0604a' },
      roof: { type: 'shed', rise: 1.5, down: 0, over: 0.3 }
    },
    {
      of: { apse: [-0.1,-7.5,2.4,270,7,0.4] },
      h: 5.6,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 0.6, h: 1.3, sillAt: 0.5, lights: [1,2], surround: 'arch', trim: 'a0604a' },
      roof: { type: 'hip', pitch: 24, over: 0.25 }
    },
    {
      of: { apse: [-5.1,-7.5,1.5,270,6,0.3] },
      h: 4,
      floors: 1,
      face: 'blank',
      roof: { type: 'hip', pitch: 24, over: 0.2 }
    },
    {
      of: { apse: [4.9,-7.5,1.5,270,6,0.3] },
      h: 4,
      floors: 1,
      face: 'blank',
      roof: { type: 'hip', pitch: 24, over: 0.2 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-0.1,-0.2],
      n: 8,
      r: 2.5,
      y: 8.6,
      h: 3.200000000000001,
      stages: [1],
      belfry: { n: 1, w: 1.05, h: 0.62 },
      color: 'a0604a',
      top: 'flat'
    },
    { t: 'turned', at: [-0.1,-0.2], layers: [[11.8,2.85],[12.05,2.8],[13.175,0.12]], n: 8, color: 'a9654c', deg: 22.5 },
    {
      t: 'rods',
      color: '45413c',
      lines: [
        [[-0.1,13.05,-0.2],[-0.1,13.850000000000001,-0.2],0.12],
        [[-0.32400000000000007,13.594000000000001,-0.2],[0.12400000000000003,13.594000000000001,-0.2],0.11]
      ]
    },
    {
      t: 'tower',
      at: [-4.7,-5],
      n: 8,
      r: 1.45,
      y: 5.8,
      h: 2.3999999999999995,
      stages: [1],
      belfry: { n: 1, w: 0.609, h: 0.62 },
      color: 'a0604a',
      top: 'flat'
    },
    {
      t: 'turned',
      at: [-4.7,-5],
      layers: [[8.2,1.7999999999999998],[8.45,1.75],[8.997499999999999,0.12]],
      n: 8,
      color: 'a9654c',
      deg: 22.5
    },
    {
      t: 'rods',
      color: '45413c',
      lines: [[[-4.7,8.924999999999999,-5],[-4.7,9.725,-5],0.12],[[-4.924,9.469,-5],[-4.476,9.469,-5],0.11]]
    },
    {
      t: 'tower',
      at: [4.5,-5],
      n: 8,
      r: 1.45,
      y: 5.8,
      h: 2.3999999999999995,
      stages: [1],
      belfry: { n: 1, w: 0.609, h: 0.62 },
      color: 'a0604a',
      top: 'flat'
    },
    {
      t: 'turned',
      at: [4.5,-5],
      layers: [[8.2,1.7999999999999998],[8.45,1.75],[8.997499999999999,0.12]],
      n: 8,
      color: 'a9654c',
      deg: 22.5
    },
    {
      t: 'rods',
      color: '45413c',
      lines: [[[4.5,8.924999999999999,-5],[4.5,9.725,-5],0.12],[[4.276,9.469,-5],[4.724,9.469,-5],0.11]]
    },
    { t: 'window', mass: 1, edge: 0, y: 3.6, w: 1.2, h: 1.9, head: 'round' },
    { t: 'window', mass: 1, edge: 2, y: 3.6, w: 1.2, h: 1.9, head: 'round' },
    { t: 'door', mass: 3, edge: 1, u: 0.22, w: 1.3, h: 2.4, head: 'flat', surround: 'flat' },
    { t: 'door', mass: 1, edge: 1, w: 1.2, h: 2.3 },
    { t: 'door', mass: 0, edge: 0, w: 1.5, h: 2.8 },
    {
      t: 'tower',
      at: [5.6,8.4],
      w: 2.2,
      d: 2.2,
      h: 10.4,
      stages: [2.6,1],
      belfry: { n: 1, w: 0.75, h: 0.7 },
      top: 'gable',
      topH: 1.3,
      topColor: 'a9654c',
      color: 'a89078'
    },
    {
      t: 'rods',
      color: '45413c',
      lines: [[[5.6,11.6,8.4],[5.6,12.4,8.4],0.12],[[5.3759999999999994,12.144,8.4],[5.824,12.144,8.4],0.11]]
    },
    { t: 'wall', path: [[-6.8,10],[-3,10],[-3,12.5]], h: 2.2, thick: 0.6, color: '8f7c68', ragged: 0.3, step: 0.9 }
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
