// Pardee Home: The Pardee Home in Oakland: a cream Italianate villa with a central gabled pavilion, a tall square cupola with paired arched windows, bracketed eaves, a balcony over the entrance and a front stair behind a white picket fence.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pardee_home',
  title: 'Pardee Home',
  anchor: [-122.27789826,37.80475791],
  heading: 24.775,
  description: 'The Pardee Home in Oakland: a cream Italianate villa with a central gabled pavilion, a tall square cupola with paired arched windows, bracketed eaves, a balcony over the entrance and a front stair behind a white picket fence.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd4c59c', trim: 'eee9da', roof: '6e5650', base: 'a89a7a', glass: '2e3436', door: '5a3428' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_asphalt', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { ring: [[-9.4,7.8],[9.6,7.8],[9.6,-9.4],[-9.4,-9.4]] },
      h: 10,
      floors: [2,4.1,3.9],
      face: {
        bay: 3.3,
        w: 1.1,
        h: 0.68,
        head: 'round',
        surround: 'hood',
        trim: 'eee9da',
        rows: { "0": { head: 'flat', h: 0.5, surround: 'flat' }, "2": { h: 0.55, head: 'segment' } }
      },
      base: { h: 2, color: 'a89a7a' },
      courses: [1,2],
      quoins: 'eee9da',
      cornice: 'classical',
      corniceScale: 1.4,
      roof: { type: 'hip', pitch: 18, over: 0.8 }
    },
    {
      of: { ring: [[-3.1,9.5],[3.1,9.5],[3.1,4],[-3.1,4]] },
      y: 0.02,
      h: 11,
      floors: [2,4.4,4.6],
      face: { bay: 1.5, w: 0.85, h: 0.62, head: 'round', surround: 'arch', trim: 'eee9da', rows: { "0": 'blank', "1": 'blank' } },
      quoins: 'eee9da',
      cornice: 'classical',
      roof: { type: 'gable', pitch: 26, gables: [0], over: 0.7, gableColor: 'd4c59c' }
    },
    {
      of: { ring: [[-2.6,5.6],[2.6,5.6],[2.6,0.6],[-2.6,0.6]] },
      y: 11,
      h: 4.4,
      floors: 1,
      face: { bay: 1.3, w: 0.75, h: 0.68, head: 'round', surround: 'arch', trim: 'eee9da' },
      quoins: 'eee9da',
      base: false,
      cornice: 'classical',
      roof: { type: 'gable', pitch: 26, gables: [0,2], over: 0.6, gableColor: 'd4c59c' }
    }
  ],
  parts: [
    { t: 'portico', mass: 1, edge: 0, w: 4, depth: 1.6, y: 2, h: 4.1, n: 2, r: 0.18, order: 'corinthian', ped: 0 },
    { t: 'balcony', mass: 1, edge: 0, w: 4.2, depth: 1.6, y: 6.4, color: 'eee9da' },
    { t: 'door', mass: 1, edge: 0, w: 1.6, h: 3.2, y: 2, head: 'round' },
    { t: 'steps', mass: 1, edge: 0, n: 10, w: 2.8, h: 2, out: 3.4 },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 3.1000000000000005,
      y: 2.8,
      w: 1.9,
      h: 3,
      head: 'round',
      surround: 'pediment',
      lights: [2,3]
    },
    { t: 'window', mass: 0, edge: 0, x: 15.7, y: 2.8, w: 1.9, h: 3, head: 'round', surround: 'pediment', lights: [2,3] },
    { t: 'finial', at: [0,3.1], y: 16.8, h: 1.2 },
    { t: 'chimneys', at: [[-6,-3,13.6,0.7,0.7],[6,-3,13.6,0.7,0.7]], color: '8a5a48' },
    {
      t: 'rods',
      color: 'f2efe6',
      near: 1,
      lines: [
        [[-1.8,1.05,13.4],[-11,1.05,13.4],0.08],
        [[-1.8,0,13.4],[-1.8,1.25,13.4],0.06],
        [[-2.2,0,13.4],[-2.2,1.25,13.4],0.06],
        [[-2.6,0,13.4],[-2.6,1.25,13.4],0.06],
        [[-3,0,13.4],[-3,1.25,13.4],0.06],
        [[-3.4000000000000004,0,13.4],[-3.4000000000000004,1.25,13.4],0.06],
        [[-3.8,0,13.4],[-3.8,1.25,13.4],0.06],
        [[-4.2,0,13.4],[-4.2,1.25,13.4],0.06],
        [[-4.6000000000000005,0,13.4],[-4.6000000000000005,1.25,13.4],0.06],
        [[-5,0,13.4],[-5,1.25,13.4],0.06],
        [[-5.4,0,13.4],[-5.4,1.25,13.4],0.06],
        [[-5.8,0,13.4],[-5.8,1.25,13.4],0.06],
        [[-6.2,0,13.4],[-6.2,1.25,13.4],0.06],
        [[-6.6000000000000005,0,13.4],[-6.6000000000000005,1.25,13.4],0.06],
        [[-7,0,13.4],[-7,1.25,13.4],0.06],
        [[-7.4,0,13.4],[-7.4,1.25,13.4],0.06],
        [[-7.8,0,13.4],[-7.8,1.25,13.4],0.06],
        [[-8.200000000000001,0,13.4],[-8.200000000000001,1.25,13.4],0.06],
        [[-8.600000000000001,0,13.4],[-8.600000000000001,1.25,13.4],0.06],
        [[-9,0,13.4],[-9,1.25,13.4],0.06],
        [[-9.4,0,13.4],[-9.4,1.25,13.4],0.06],
        [[-9.8,0,13.4],[-9.8,1.25,13.4],0.06],
        [[-10.200000000000001,0,13.4],[-10.200000000000001,1.25,13.4],0.06],
        [[-10.600000000000001,0,13.4],[-10.600000000000001,1.25,13.4],0.06],
        [[1.8,1.05,13.4],[11,1.05,13.4],0.08],
        [[1.8,0,13.4],[1.8,1.25,13.4],0.06],
        [[2.2,0,13.4],[2.2,1.25,13.4],0.06],
        [[2.6,0,13.4],[2.6,1.25,13.4],0.06],
        [[3,0,13.4],[3,1.25,13.4],0.06],
        [[3.4000000000000004,0,13.4],[3.4000000000000004,1.25,13.4],0.06],
        [[3.8,0,13.4],[3.8,1.25,13.4],0.06],
        [[4.2,0,13.4],[4.2,1.25,13.4],0.06],
        [[4.6000000000000005,0,13.4],[4.6000000000000005,1.25,13.4],0.06],
        [[5,0,13.4],[5,1.25,13.4],0.06],
        [[5.4,0,13.4],[5.4,1.25,13.4],0.06],
        [[5.8,0,13.4],[5.8,1.25,13.4],0.06],
        [[6.2,0,13.4],[6.2,1.25,13.4],0.06],
        [[6.6000000000000005,0,13.4],[6.6000000000000005,1.25,13.4],0.06],
        [[7,0,13.4],[7,1.25,13.4],0.06],
        [[7.4,0,13.4],[7.4,1.25,13.4],0.06],
        [[7.8,0,13.4],[7.8,1.25,13.4],0.06],
        [[8.200000000000001,0,13.4],[8.200000000000001,1.25,13.4],0.06],
        [[8.600000000000001,0,13.4],[8.600000000000001,1.25,13.4],0.06],
        [[9,0,13.4],[9,1.25,13.4],0.06],
        [[9.4,0,13.4],[9.4,1.25,13.4],0.06],
        [[9.8,0,13.4],[9.8,1.25,13.4],0.06],
        [[10.200000000000001,0,13.4],[10.200000000000001,1.25,13.4],0.06],
        [[10.600000000000001,0,13.4],[10.600000000000001,1.25,13.4],0.06]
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
