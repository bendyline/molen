// Church of St. Jaume: The church of Sant Jaume in Alcúdia: a tawny sandstone Gothic Revival front with a large rose window over a deep pointed portal, a gable with a little arcade and twin lancets under a pinnacle, a square bell tower and a domed side chapel.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'church_of_st_jaume',
  title: 'Church of St. Jaume',
  anchor: [3.12052011,39.85154707],
  heading: 63.43494882,
  description: 'The church of Sant Jaume in Alcúdia: a tawny sandstone Gothic Revival front with a large rose window over a deep pointed portal, a gable with a little arcade and twin lancets under a pinnacle, a square bell tower and a domed side chapel.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'b89c74', trim: 'cbb48c', roof: 'a8674a', base: '8f7a5c', glass: '2c2e32', door: '4a3222' },
  mat: { wall: 'stone_sandstone', roof: 'tile_ceramic', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [9.6,-5.4,24.4,38,0] },
      h: 15,
      floors: 1,
      face: { style: 'gothic', bay: 7.6, w: 1.4, h: 0.4, sillAt: 0.45 },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 1, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 20, over: 0.3, verge: 'coped', dir: 90, maxGable: 28 }
    },
    {
      of: { rect: [-11.2,4.4,16.6,13.8,0] },
      h: 10.5,
      floors: 1,
      face: { style: 'romanesque', bay: 6, w: 1.2, h: 0.4, sillAt: 0.4 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22 }
    },
    {
      of: { rect: [-9,17.2,11,12,0] },
      h: 12.5,
      floors: 1,
      face: { style: 'romanesque', bay: 5, w: 1.1, h: 0.35, sillAt: 0.5 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-5.6,-18.5,6.4,6.6,0] },
      y: 0,
      h: 25,
      floors: [11,7,6],
      face: {
        style: 'arched',
        bay: 2.4,
        w: 1,
        h: 0.62,
        n: 2,
        rows: { "0": 'blank', "1": { style: 'slits', n: 1, w: 0.4, h: 0.3 } }
      },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.8, gap: 0.7, h: 0.6 } }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [-9,17.2],
      y: 12.5,
      r: 4.4,
      n: 8,
      drum: 2.6,
      rise: 3.4,
      shape: 'saucer',
      wins: 8,
      lantern: 1.6,
      lanternR: 0.8,
      dome: 'a8674a',
      finial: 'cross'
    },
    { t: 'box', at: [-2.2,0,-25.150000000000002], size: [2,14.6,1.3], color: 'c2a67e', deg: 0 },
    { t: 'box', at: [21.4,0,-25.150000000000002], size: [2,14.6,1.3], color: 'c2a67e', deg: 0 },
    { t: 'buttresses', mass: 0, edges: [1,3], n: 4, w: 1.4, d: 1.6, h: 12 },
    {
      t: 'sheet',
      near: 0,
      color: 'cbb48c',
      faces: [
        [[13.7,0,-24.740000000000002],[5.5,0,-24.740000000000002],[5.5,4.4,-24.740000000000002],[7.058,7.598000000000001,-24.740000000000002],[9.6,9.32,-24.740000000000002],[12.142,7.598000000000001,-24.740000000000002],[13.7,4.4,-24.740000000000002]]
      ]
    },
    {
      t: 'sheet',
      near: 1,
      color: '957c58',
      faces: [
        [[13,0,-24.84],[6.199999999999999,0,-24.84],[6.199999999999999,4.4,-24.84],[7.491999999999999,7.0520000000000005,-24.84],[9.6,8.48,-24.84],[11.708,7.0520000000000005,-24.84],[13,4.4,-24.84]]
      ]
    },
    {
      t: 'sheet',
      near: 0,
      color: 'cbb48c',
      faces: [
        [[12.3,0,-24.94],[6.8999999999999995,0,-24.94],[6.8999999999999995,4.4,-24.94],[7.925999999999999,6.506,-24.94],[9.6,7.640000000000001,-24.94],[11.274,6.506,-24.94],[12.3,4.4,-24.94]]
      ]
    },
    {
      t: 'sheet',
      near: 1,
      color: '4a3222',
      faces: [
        [[11.6,0,-25.040000000000003],[7.6,0,-25.040000000000003],[7.6,4.4,-25.040000000000003],[8.36,5.960000000000001,-25.040000000000003],[9.6,6.800000000000001,-25.040000000000003],[10.84,5.960000000000001,-25.040000000000003],[11.6,4.4,-25.040000000000003]]
      ]
    },
    { t: 'rose', mass: 0, edge: 2, y: 13.2, r: 3.3, petals: 12 },
    { t: 'box', at: [9.6,17.5,-24.150000000000002], size: [6.8,6.6,1], color: 'b89c74', deg: 0 },
    { t: 'box', at: [8.5,18.3,-24.66], size: [1.3,3.8,0.1], color: '2c2e32', deg: 0 },
    { t: 'box', at: [8.5,22.1,-24.66], size: [0.8,0.7,0.1], color: '2c2e32', deg: 0 },
    { t: 'box', at: [8.5,18,-24.720000000000002], size: [1.8,0.3,0.1], color: 'cbb48c', deg: 0 },
    { t: 'box', at: [10.7,18.3,-24.66], size: [1.3,3.8,0.1], color: '2c2e32', deg: 0 },
    { t: 'box', at: [10.7,22.1,-24.66], size: [0.8,0.7,0.1], color: '2c2e32', deg: 0 },
    { t: 'box', at: [10.7,18,-24.720000000000002], size: [1.8,0.3,0.1], color: 'cbb48c', deg: 0 },
    {
      t: 'sheet',
      color: 'b89c74',
      faces: [
        [[5.9,24.1,-24.66],[9.6,26.3,-24.66],[13.3,24.1,-24.66]],
        [[13.3,24.1,-23.700000000000003],[9.6,26.3,-23.700000000000003],[5.9,24.1,-23.700000000000003]]
      ]
    },
    { t: 'box', at: [9.6,25.6,-24.200000000000003], size: [2,2.6,0.9], color: 'cbb48c', deg: 0 },
    { t: 'box', at: [9.6,26.3,-24.720000000000002], size: [0.9,1.1,0.1], color: '5a4c3a', deg: 0 },
    { t: 'turned', at: [9.6,-24.200000000000003], layers: [[28.2,1],[30,0.06]], n: 4, deg: 45, color: 'cbb48c' },
    { t: 'box', at: [5.199999999999999,15.599999999999998,-24.66], size: [0.8,1.5,0.1], color: '3a342c', deg: 0 },
    { t: 'box', at: [5.199999999999999,17.2,-24.700000000000003], size: [1.4,0.3,0.1], color: 'cbb48c', deg: 0 },
    { t: 'box', at: [3.1999999999999993,14.979999999999997,-24.66], size: [0.8,1.5,0.1], color: '3a342c', deg: 0 },
    { t: 'box', at: [3.1999999999999993,16.58,-24.700000000000003], size: [1.4,0.3,0.1], color: 'cbb48c', deg: 0 },
    { t: 'box', at: [1.1999999999999993,14.359999999999998,-24.66], size: [0.8,1.5,0.1], color: '3a342c', deg: 0 },
    {
      t: 'box',
      at: [1.1999999999999993,15.959999999999999,-24.700000000000003],
      size: [1.4,0.3,0.1],
      color: 'cbb48c',
      deg: 0
    },
    { t: 'box', at: [-0.8000000000000007,13.739999999999998,-24.66], size: [0.8,1.5,0.1], color: '3a342c', deg: 0 },
    { t: 'box', at: [-0.8000000000000007,15.34,-24.700000000000003], size: [1.4,0.3,0.1], color: 'cbb48c', deg: 0 },
    { t: 'box', at: [14,15.599999999999998,-24.66], size: [0.8,1.5,0.1], color: '3a342c', deg: 0 },
    { t: 'box', at: [14,17.2,-24.700000000000003], size: [1.4,0.3,0.1], color: 'cbb48c', deg: 0 },
    { t: 'box', at: [16,14.979999999999997,-24.66], size: [0.8,1.5,0.1], color: '3a342c', deg: 0 },
    { t: 'box', at: [16,16.58,-24.700000000000003], size: [1.4,0.3,0.1], color: 'cbb48c', deg: 0 },
    { t: 'box', at: [18,14.359999999999998,-24.66], size: [0.8,1.5,0.1], color: '3a342c', deg: 0 },
    { t: 'box', at: [18,15.959999999999999,-24.700000000000003], size: [1.4,0.3,0.1], color: 'cbb48c', deg: 0 },
    { t: 'box', at: [20,13.739999999999998,-24.66], size: [0.8,1.5,0.1], color: '3a342c', deg: 0 },
    { t: 'box', at: [20,15.34,-24.700000000000003], size: [1.4,0.3,0.1], color: 'cbb48c', deg: 0 }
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
