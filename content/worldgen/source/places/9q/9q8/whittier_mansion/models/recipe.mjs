// Whittier Mansion: The Whittier Mansion of 1896 on Jackson Street in San Francisco: a yellow sandstone house with round corner towers under low red tile caps, a pedimented front gable and a columned entrance porch carrying a stone balcony.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'whittier_mansion',
  title: 'Whittier Mansion',
  anchor: [-122.42946702,37.79336195],
  heading: 80.538,
  description: 'The Whittier Mansion of 1896 on Jackson Street in San Francisco: a yellow sandstone house with round corner towers under low red tile caps, a pedimented front gable and a columned entrance porch carrying a stone balcony.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 1,
  tone: { wall: 'cdb270', trim: 'e2d3a4', roof: 'a4503c', base: 'c2b394', glass: '27333a', door: '3a2c22' },
  mat: { wall: 'stone_sandstone', roof: 'tile_ceramic', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-1,-0.04999999999999982,22.8,17.299999999999997,0] },
      h: 13,
      floors: [2.4,4,3.7,2.9],
      face: {
        style: 'georgian',
        bay: 2.7,
        w: 1.15,
        h: 0.6,
        lights: [1,2],
        surround: 'hood',
        frame: '4a4438',
        rows: { "0": { style: 'georgian', w: 1, h: 0.45, surround: 'none' }, "2": { style: 'arched', bay: 2.7, w: 1.1, h: 0.66 } }
      },
      faces: { "1": 'blank' },
      base: { h: 1.2, out: 0.12 },
      courses: [1,3],
      cornice: 'classical',
      corniceScale: 1.4,
      dentils: true,
      roof: { type: 'hip', pitch: 27, over: 0.5 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [8.7,6.8],
      r: 2.7,
      n: 'round',
      y: 0.02,
      h: 13.6,
      stages: [1.4,1.2,1.2,1],
      belfry: { n: 8, w: 0.8, h: 0.6 },
      cornice: 'classical',
      top: 'cone',
      topH: 2.3,
      topColor: 'a4503c',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [8.7,-6.8],
      r: 2.7,
      n: 'round',
      y: 0.02,
      h: 13.6,
      stages: [1.4,1.2,1.2,1],
      belfry: { n: 8, w: 0.8, h: 0.6 },
      cornice: 'classical',
      top: 'cone',
      topH: 2.3,
      topColor: 'a4503c',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [-9.6,6.9],
      r: 2.3,
      n: 'round',
      y: 0.02,
      h: 13.2,
      stages: [1.4,1.2,1.2,1],
      belfry: { n: 8, w: 0.8, h: 0.6 },
      cornice: 'classical',
      top: 'cone',
      topH: 2.3,
      topColor: 'a4503c',
      finial: 'ball'
    },
    { t: 'front', mass: 0, edge: 1, u: 0.5, shape: 'triangle', w: 8.8, h: 3.4, thick: 0.7, finial: 'ball' },
    { t: 'window', mass: 0, edge: 1, x: 7.550000000000001, y: 13.5, w: 0.75, h: 1.1, frame: '4a4438', lights: [2,2] },
    { t: 'window', mass: 0, edge: 1, x: 8.65, y: 13.5, w: 0.75, h: 1.1, frame: '4a4438', lights: [2,2] },
    { t: 'window', mass: 0, edge: 1, x: 9.75, y: 13.5, w: 0.75, h: 1.1, frame: '4a4438', lights: [2,2] },
    {
      t: 'portico',
      mass: 0,
      edge: 1,
      u: 0.5,
      w: 6.4,
      depth: 2.8,
      h: 4.3,
      n: 4,
      r: 0.24,
      order: 'ionic',
      y: 2.4,
      ped: 0,
      rail: 0
    },
    { t: 'balustrade', mass: 0, edges: [1], kind: 'stone', y: 13.05, h: 0.01 },
    {
      t: 'rods',
      color: 'e2d3a4',
      lines: [
        [[10.5,8.2,-3.2],[13.2,8.2,-3.2],0.06],
        [[10.5,7.42,-3.2],[13.2,7.42,-3.2],0.045],
        [[10.5,7.3,-3.2],[10.5,8.2,-3.2],0.035],
        [[10.8375,7.3,-3.2],[10.8375,8.2,-3.2],0.035],
        [[11.175,7.3,-3.2],[11.175,8.2,-3.2],0.035],
        [[11.5125,7.3,-3.2],[11.5125,8.2,-3.2],0.035],
        [[11.85,7.3,-3.2],[11.85,8.2,-3.2],0.035],
        [[12.1875,7.3,-3.2],[12.1875,8.2,-3.2],0.035],
        [[12.524999999999999,7.3,-3.2],[12.524999999999999,8.2,-3.2],0.035],
        [[12.862499999999999,7.3,-3.2],[12.862499999999999,8.2,-3.2],0.035],
        [[13.2,7.3,-3.2],[13.2,8.2,-3.2],0.035],
        [[13.2,8.2,-3.2],[13.2,8.2,3.2],0.06],
        [[13.2,7.42,-3.2],[13.2,7.42,3.2],0.045],
        [[13.2,7.3,-3.2],[13.2,8.2,-3.2],0.035],
        [[13.2,7.3,-2.8444444444444446],[13.2,8.2,-2.8444444444444446],0.035],
        [[13.2,7.3,-2.488888888888889],[13.2,8.2,-2.488888888888889],0.035],
        [[13.2,7.3,-2.1333333333333333],[13.2,8.2,-2.1333333333333333],0.035],
        [[13.2,7.3,-1.777777777777778],[13.2,8.2,-1.777777777777778],0.035],
        [[13.2,7.3,-1.4222222222222225],[13.2,8.2,-1.4222222222222225],0.035],
        [[13.2,7.3,-1.0666666666666664],[13.2,8.2,-1.0666666666666664],0.035],
        [[13.2,7.3,-0.7111111111111112],[13.2,8.2,-0.7111111111111112],0.035],
        [[13.2,7.3,-0.3555555555555556],[13.2,8.2,-0.3555555555555556],0.035],
        [[13.2,7.3,0],[13.2,8.2,0],0.035],
        [[13.2,7.3,0.3555555555555552],[13.2,8.2,0.3555555555555552],0.035],
        [[13.2,7.3,0.7111111111111112],[13.2,8.2,0.7111111111111112],0.035],
        [[13.2,7.3,1.0666666666666673],[13.2,8.2,1.0666666666666673],0.035],
        [[13.2,7.3,1.4222222222222225],[13.2,8.2,1.4222222222222225],0.035],
        [[13.2,7.3,1.7777777777777777],[13.2,8.2,1.7777777777777777],0.035],
        [[13.2,7.3,2.133333333333333],[13.2,8.2,2.133333333333333],0.035],
        [[13.2,7.3,2.488888888888889],[13.2,8.2,2.488888888888889],0.035],
        [[13.2,7.3,2.844444444444445],[13.2,8.2,2.844444444444445],0.035],
        [[13.2,7.3,3.2],[13.2,8.2,3.2],0.035],
        [[13.2,8.2,3.2],[10.5,8.2,3.2],0.06],
        [[13.2,7.42,3.2],[10.5,7.42,3.2],0.045],
        [[13.2,7.3,3.2],[13.2,8.2,3.2],0.035],
        [[12.862499999999999,7.3,3.2],[12.862499999999999,8.2,3.2],0.035],
        [[12.524999999999999,7.3,3.2],[12.524999999999999,8.2,3.2],0.035],
        [[12.1875,7.3,3.2],[12.1875,8.2,3.2],0.035],
        [[11.85,7.3,3.2],[11.85,8.2,3.2],0.035],
        [[11.5125,7.3,3.2],[11.5125,8.2,3.2],0.035],
        [[11.175,7.3,3.2],[11.175,8.2,3.2],0.035],
        [[10.8375,7.3,3.2],[10.8375,8.2,3.2],0.035],
        [[10.5,7.3,3.2],[10.5,8.2,3.2],0.035]
      ],
      near: 1
    },
    { t: 'door', mass: 0, edge: 1, u: 0.5, y: 2.4, w: 1.8, h: 3.4, head: 'round' },
    { t: 'steps', mass: 0, edge: 1, u: 0.5, w: 4, n: 12, h: 2.4, out: 0.28 },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 6.3,
      y: 7.5,
      w: 1.1,
      h: 2.4,
      head: 'round',
      surround: 'arch',
      lights: [2,3],
      frame: '4a4438'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 8.7,
      y: 7.5,
      w: 1.1,
      h: 2.4,
      head: 'round',
      surround: 'arch',
      lights: [2,3],
      frame: '4a4438'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 11.1,
      y: 7.5,
      w: 1.1,
      h: 2.4,
      head: 'round',
      surround: 'arch',
      lights: [2,3],
      frame: '4a4438'
    },
    { t: 'chimneys', at: [[2,-4.5,19,1.1,1.1],[3,4.5,19,1.1,1.1],[-6,-3,18,1,1]], color: '8a7a5a' }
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
