// Växjö Cathedral: Växjö Cathedral: a red-orange church with green copper roofs and a tall west tower that carries two slender green spires side by side, round-arched windows with pale surrounds and a high nave roof over lower aisle roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'v_xj_cathedral',
  title: 'Växjö Cathedral',
  anchor: [14.8121253,56.8774012],
  heading: 95,
  description: 'Växjö Cathedral: a red-orange church with green copper roofs and a tall west tower that carries two slender green spires side by side, round-arched windows with pale surrounds and a high nave roof over lower aisle roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'b45a3c', trim: 'd8cbb2', roof: '7d998a', base: '8a7a6c', glass: '2d333a', door: '4a3226' },
  mat: { wall: 'stucco', roof: 'metal_copper', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [-0.1,0.4,14.4,37.4,0] },
      h: 18.6,
      floors: 1,
      face: { style: 'arched', bay: 6.2, w: 1.3, h: 0.14, sillAt: 0.82 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 45, over: 0.35, dir: 90, maxGable: 20 }
    },
    {
      of: { rect: [-11.6,4,9.4,44.6,0] },
      h: 12,
      floors: 1,
      face: { style: 'arched', bay: 7.4, w: 2.2, h: 0.55, sillAt: 0.24, lights: [2,4], surround: 'arch', trim: 'd8cbb2' },
      base: { h: 1.1, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'shed', rise: 6, down: 180, over: 0.4 }
    },
    {
      of: { rect: [11.4,4,9.4,44.6,0] },
      h: 12,
      floors: 1,
      face: { style: 'arched', bay: 7.4, w: 2.2, h: 0.55, sillAt: 0.24, lights: [2,4], surround: 'arch', trim: 'd8cbb2' },
      base: { h: 1.1, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'shed', rise: 6, down: 0, over: 0.4 }
    },
    {
      of: { rect: [-0.1,-22.8,13.2,9.4,0] },
      h: 13,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 1.8, h: 0.55, sillAt: 0.24, lights: [2,4], surround: 'arch', trim: 'd8cbb2' },
      base: { h: 1.1, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 38, over: 0.4 }
    },
    {
      of: { rect: [11.2,-20.6,6.6,5,0] },
      h: 6,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1, h: 0.5, sillAt: 0.24, lights: [2,4], surround: 'arch', trim: 'd8cbb2' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.35 }
    },
    {
      of: { rect: [-0.2,21.4,13.6,10.6,0] },
      h: 30,
      floors: [12,8,10],
      face: {
        style: 'arched',
        bay: 4.4,
        w: 1.5,
        h: 0.55,
        sillAt: 0.2,
        surround: 'arch',
        trim: 'd8cbb2',
        rows: { "0": 'blank', "2": { style: 'arched', bay: 3.2, w: 1.4, h: 0.5, sillAt: 0.34, surround: 'arch', trim: 'd8cbb2' } }
      },
      courses: [1,2],
      base: { h: 1.1, out: 0.2 },
      cornice: 'classical',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'door', mass: 5, edge: 0, w: 3, h: 5.4, head: 'pointed', hood: 'pediment', steps: 3 },
    { t: 'window', mass: 5, edge: 0, y: 7, w: 2.2, h: 4.2, head: 'round' },
    { t: 'clock', mass: 5, edge: 1, y: 27, r: 1.3 },
    { t: 'clock', mass: 5, edge: 3, y: 27, r: 1.3 },
    { t: 'clock', mass: 5, edge: 0, y: 18.4, r: 1.5 },
    {
      t: 'tower',
      at: [-3.5,21.4],
      w: 6,
      d: 6,
      y: 30,
      h: 4.6,
      stages: [1],
      belfry: { n: 2, w: 0.9, h: 0.6 },
      top: 'gable',
      topH: 3.4,
      topColor: '7d998a',
      color: 'b45a3c'
    },
    { t: 'turned', at: [-3.5,21.4], layers: [[35,3],[37.6,2.3],[63,0.12]], n: 8, color: '647a6c', deg: 22.5 },
    {
      t: 'rods',
      color: 'b39a52',
      lines: [
        [[-3.5,62.8,21.4],[-3.5,65,21.4],0.12],
        [[-4.116,64.29599999999999,21.4],[-2.884,64.29599999999999,21.4],0.11]
      ]
    },
    {
      t: 'tower',
      at: [3.1,21.4],
      w: 6,
      d: 6,
      y: 30,
      h: 4.6,
      stages: [1],
      belfry: { n: 2, w: 0.9, h: 0.6 },
      top: 'gable',
      topH: 3.4,
      topColor: '7d998a',
      color: 'b45a3c'
    },
    { t: 'turned', at: [3.1,21.4], layers: [[35,3],[37.6,2.3],[63,0.12]], n: 8, color: '647a6c', deg: 22.5 },
    {
      t: 'rods',
      color: 'b39a52',
      lines: [[[3.1,62.8,21.4],[3.1,65,21.4],0.12],[[2.484,64.29599999999999,21.4],[3.716,64.29599999999999,21.4],0.11]]
    },
    {
      t: 'portal',
      mass: 1,
      edge: 3,
      u: 0.6,
      w: 6,
      h: 6.4,
      d: 0.9,
      rise: 3.2,
      doorW: 2.4,
      doorH: 4.2,
      roofColor: '7d998a'
    },
    {
      t: 'portal',
      mass: 2,
      edge: 1,
      u: 0.6,
      w: 6,
      h: 6.4,
      d: 0.9,
      rise: 3.2,
      doorW: 2.4,
      doorH: 4.2,
      roofColor: '7d998a'
    },
    { t: 'rose', mass: 2, edge: 1, u: 0.6, y: 9.6, r: 1.1, petals: 8 },
    { t: 'buttresses', mass: 1, edges: [3], n: 5, w: 1.2, d: 1.1, h: 11 },
    { t: 'buttresses', mass: 2, edges: [1], n: 5, w: 1.2, d: 1.1, h: 11 },
    {
      t: 'rods',
      color: 'b39a52',
      lines: [
        [[-0.1,25.6,-18.2],[-0.1,27.400000000000002,-18.2],0.12],
        [[-0.6040000000000001,26.824,-18.2],[0.40400000000000014,26.824,-18.2],0.11]
      ]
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
