// St. Ludger Church, Billerbeck: St. Ludgerus in Billerbeck, a neo-Gothic pilgrimage church of yellow-gray Baumberger sandstone with two very tall slate spires at the west front, a buttressed nave, transept, polygonal choir and a slim crossing turret.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_ludger_church_billerbeck',
  title: 'St. Ludger Church, Billerbeck',
  anchor: [7.29153036,51.97791701],
  heading: 123.69006753,
  description: 'St. Ludgerus in Billerbeck, a neo-Gothic pilgrimage church of yellow-gray Baumberger sandstone with two very tall slate spires at the west front, a buttressed nave, transept, polygonal choir and a slim crossing turret.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -21.9,
    z: -36.5,
    step: 6,
    nx: 9,
    h: [0.3,0.4,0.5,0.5,0.6,0.7,0.7,0.8,0.7,0.2,0.3,0.4,0.5,0.6,0.6,0.7,0.7,0.7,0.1,0.2,0.3,0.4,0.5,0.5,0.6,0.6,0.6,0,0.1,0.2,0.3,0.4,0.4,0.5,0.5,0.5,-0.1,0,0.1,0.2,0.3,0.3,0.4,0.4,0.4,-0.3,-0.2,-0.1,0.1,0.2,0.2,0.2,0.2,0.3,-0.4,-0.3,-0.2,-0.1,0.1,0.1,0,0.1,0.1,-0.6,-0.5,-0.4,-0.3,-0.2,-0.1,-0.1,-0.1,-0.1,-0.8,-0.6,-0.6,-0.5,-0.4,-0.3,-0.3,-0.3,-0.3,-1,-0.8,-0.8,-0.8,-0.7,-0.6,-0.6,-0.6,-0.6,-1.2,-1.1,-1,-1,-0.9,-0.9,-0.8,-0.8,-0.8,-1.3,-1.3,-1.2,-1.2,-1.1,-1.1,-1.1,-1.1,-1.1,-1.5,-1.5,-1.4,-1.4,-1.4,-1.4,-1.4,-1.4,-1.3]
  }
};

const design = {
  front: 0,
  tone: { wall: 'b4a488', trim: 'c6b79a', roof: '3d434d', base: '96886f', glass: '323a44', door: '4a3426', wall2: 'a8987c' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [0.6,12,12.6,34,0] },
      h: 21,
      floors: [11,10],
      face: {
        style: 'lancet',
        bay: 4.8,
        w: 2,
        h: 0.68,
        sillAt: 0.2,
        lights: [2,3],
        rows: { "0": 'blank', "1": { h: 0.75, w: 2.4 } }
      },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 55, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [-9.2,8.5,7,27,0] },
      h: 11.5,
      floors: 1,
      face: { style: 'lancet', bay: 4.8, w: 2, h: 0.68, sillAt: 0.2, lights: [2,3] },
      cornice: 'simple',
      roof: { type: 'shed', down: 180, pitch: 34 }
    },
    {
      of: { rect: [11.4,8.5,9,27,0] },
      h: 11.5,
      floors: 1,
      face: { style: 'lancet', bay: 4.8, w: 2, h: 0.68, sillAt: 0.2, lights: [2,3] },
      cornice: 'simple',
      roof: { type: 'shed', down: 0, pitch: 30 }
    },
    {
      of: { rect: [0,-11,35,13,0] },
      h: 21,
      floors: 1,
      face: { style: 'lancet', bay: 5, w: 2, h: 0.6, sillAt: 0.2, lights: [2,3] },
      faces: { "1": 'blank', "3": 'blank' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 55, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [0.6,-21.5,12.6,8,0] },
      h: 21,
      floors: 1,
      face: { style: 'lancet', bay: 4.8, w: 2, h: 0.6, sillAt: 0.3, lights: [2,3] },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 55, dir: 90, verge: 'none' }
    },
    {
      of: { apse: [0.6,-25.5,6.3,-90,5] },
      h: 21,
      floors: 1,
      face: { style: 'lancet', bay: 3.2, w: 1.7, h: 0.6, sillAt: 0.3, lights: [2,3] },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 9 }
    },
    {
      of: { rect: [0.8,-20,27,7,0] },
      h: 9,
      floors: 1,
      face: { style: 'lancet', bay: 4.8, w: 2, h: 0.68, sillAt: 0.2, lights: [2,3] },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 38 }
    },
    {
      of: { apse: [0.8,-22.5,9.6,-90,7] },
      h: 9,
      floors: 1,
      face: { style: 'lancet', bay: 3.6, w: 1.5, h: 0.68, sillAt: 0.2, lights: [2,3] },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 36 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-10.6,25],
      w: 9,
      h: 54,
      stages: [1.5,1,1.25],
      shrink: 0.95,
      belfry: { n: 2, w: 1.7, h: 0.72, head: 'pointed' },
      buttress: 1.2,
      pinnacles: 8,
      clock: false,
      cornice: 'corbel',
      top: 'spire',
      n: 4,
      topH: 6,
      topColor: '3d434d'
    },
    {
      t: 'tower',
      at: [11.8,25],
      w: 9,
      h: 54,
      stages: [1.5,1,1.25],
      shrink: 0.95,
      belfry: { n: 2, w: 1.7, h: 0.72, head: 'pointed' },
      buttress: 1.2,
      pinnacles: 8,
      clock: false,
      cornice: 'corbel',
      top: 'spire',
      n: 4,
      topH: 6,
      topColor: '3d434d'
    },
    {
      t: 'tower',
      at: [-10.6,25],
      r: 4.3,
      n: 8,
      y: 53,
      h: 5,
      stages: [1],
      belfry: { n: 1, w: 1.2, h: 0.8, head: 'pointed' },
      top: 'spire',
      topH: 41,
      topColor: '3a404a',
      finial: 'cross'
    },
    {
      t: 'tower',
      at: [11.8,25],
      r: 4.3,
      n: 8,
      y: 53,
      h: 5,
      stages: [1],
      belfry: { n: 1, w: 1.2, h: 0.8, head: 'pointed' },
      top: 'spire',
      topH: 41,
      topColor: '3a404a',
      finial: 'cross'
    },
    {
      t: 'tower',
      near: 1,
      at: [-14.3,21.3],
      w: 1.7,
      y: 52,
      h: 7,
      stages: [1],
      belfry: false,
      top: 'spire',
      topH: 8,
      topColor: 'b4a488'
    },
    {
      t: 'tower',
      near: 1,
      at: [-6.8999999999999995,21.3],
      w: 1.7,
      y: 52,
      h: 7,
      stages: [1],
      belfry: false,
      top: 'spire',
      topH: 8,
      topColor: 'b4a488'
    },
    {
      t: 'tower',
      near: 1,
      at: [-14.3,28.7],
      w: 1.7,
      y: 52,
      h: 7,
      stages: [1],
      belfry: false,
      top: 'spire',
      topH: 8,
      topColor: 'b4a488'
    },
    {
      t: 'tower',
      near: 1,
      at: [-6.8999999999999995,28.7],
      w: 1.7,
      y: 52,
      h: 7,
      stages: [1],
      belfry: false,
      top: 'spire',
      topH: 8,
      topColor: 'b4a488'
    },
    {
      t: 'tower',
      near: 1,
      at: [8.100000000000001,21.3],
      w: 1.7,
      y: 52,
      h: 7,
      stages: [1],
      belfry: false,
      top: 'spire',
      topH: 8,
      topColor: 'b4a488'
    },
    {
      t: 'tower',
      near: 1,
      at: [15.5,21.3],
      w: 1.7,
      y: 52,
      h: 7,
      stages: [1],
      belfry: false,
      top: 'spire',
      topH: 8,
      topColor: 'b4a488'
    },
    {
      t: 'tower',
      near: 1,
      at: [8.100000000000001,28.7],
      w: 1.7,
      y: 52,
      h: 7,
      stages: [1],
      belfry: false,
      top: 'spire',
      topH: 8,
      topColor: 'b4a488'
    },
    {
      t: 'tower',
      near: 1,
      at: [15.5,28.7],
      w: 1.7,
      y: 52,
      h: 7,
      stages: [1],
      belfry: false,
      top: 'spire',
      topH: 8,
      topColor: 'b4a488'
    },
    {
      t: 'tower',
      at: [0.6,-11],
      r: 1.5,
      n: 8,
      y: 29,
      h: 7,
      belfry: { n: 1, w: 0.6, h: 0.7 },
      top: 'spire',
      topH: 15,
      topColor: '55665e',
      finial: 'cross'
    },
    { t: 'front', mass: 0, edge: 0, shape: 'triangle', w: 12.6, h: 12, thick: 0.6 },
    { t: 'window', mass: 0, edge: 0, w: 6, y: 11, h: 13, head: 'pointed', lights: [6,5], surround: 'hood' },
    { t: 'rose', mass: 0, edge: 0, y: 26.5, r: 1.5, petals: 10 },
    { t: 'portal', mass: 0, edge: 0, w: 6, h: 7, d: 1.2, doorW: 2.8, doorH: 4.2, rise: 4.2, roofColor: 'b4a488' },
    { t: 'window', mass: 3, edge: 1, w: 6, y: 5, h: 13, head: 'pointed', lights: [5,5], surround: 'hood' },
    { t: 'window', mass: 3, edge: 3, w: 6, y: 5, h: 13, head: 'pointed', lights: [5,5], surround: 'hood' },
    { t: 'rose', mass: 3, edge: 1, y: 23.5, r: 1.6, petals: 10 },
    { t: 'rose', mass: 3, edge: 3, y: 23.5, r: 1.6, petals: 10 },
    { t: 'portal', mass: 3, edge: 1, w: 4, h: 4.2, d: 0.8, doorW: 2, doorH: 3, rise: 2.4, roofColor: 'b4a488' },
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 4.8, w: 0.8, d: 0.7, h: 22, pinnacle: 2.4 },
    { t: 'buttresses', mass: 1, edges: [3], bay: 5.4, w: 1, d: 1.8, h: 12, pinnacle: 2 },
    { t: 'buttresses', mass: 2, edges: [1], bay: 5.4, w: 1, d: 1.8, h: 12, pinnacle: 2 },
    { t: 'buttresses', mass: 3, edges: [1,3], n: 3, w: 1.2, d: 1.2, h: 21, pinnacle: 3 },
    { t: 'buttresses', mass: 5, edges: 'all', n: 1, w: 0.7, d: 1, h: 21, pinnacle: 2 },
    { t: 'buttresses', mass: 7, edges: 'all', n: 1, w: 0.7, d: 1.1, h: 9.5, pinnacle: 1.4 }
  ],
  bury: 1.1
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
