// Art Collections of Holkham Hall: An 18th-century Palladian country house in Norfolk of pale yellow brick: a central block with corner towers and a six-column portico, and four pavilion wings at its corners.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'art_collections_of_holkham_hall',
  title: 'Art Collections of Holkham Hall',
  anchor: [0.80304705,52.95013099],
  heading: 4.399,
  description: 'An 18th-century Palladian country house in Norfolk of pale yellow brick: a central block with corner towers and a six-column portico, and four pavilion wings at its corners.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -57,
    z: -32.7,
    step: 6,
    nx: 20,
    h: [-0.8,-0.6,-0.5,-0.5,-0.4,-0.4,-0.4,-0.4,-0.5,-0.6,-0.6,-0.7,-0.8,-1,-1.1,-1.3,-1.4,-1.5,-1.6,-1.7,-0.5,-0.4,-0.2,-0.1,-0.1,-0.1,-0.2,-0.2,-0.3,-0.4,-0.5,-0.6,-0.7,-0.9,-1,-1.2,-1.3,-1.5,-1.6,-1.8,-0.4,-0.2,-0.1,0,0,0.1,0,-0.1,-0.1,-0.2,-0.3,-0.5,-0.6,-0.8,-0.9,-1.1,-1.2,-1.4,-1.6,-1.8,-0.3,-0.1,0.1,0.2,0.2,0.2,0.1,0.1,0,-0.1,-0.2,-0.4,-0.5,-0.7,-0.9,-1.1,-1.3,-1.5,-1.7,-1.8,-0.3,-0.1,0.1,0.2,0.3,0.3,0.2,0.2,0.1,0,-0.1,-0.3,-0.5,-0.7,-0.9,-1,-1.3,-1.5,-1.7,-1.8,-0.2,-0.1,0.1,0.2,0.3,0.3,0.3,0.2,0.1,0.1,-0.1,-0.2,-0.5,-0.7,-0.9,-1,-1.3,-1.5,-1.7,-1.8,-0.2,-0.1,0.1,0.2,0.3,0.3,0.3,0.2,0.1,0.1,-0.1,-0.2,-0.4,-0.7,-0.9,-1,-1.2,-1.4,-1.6,-1.7,-0.3,-0.1,0,0.1,0.2,0.3,0.3,0.2,0.1,0.1,-0.1,-0.2,-0.4,-0.6,-0.8,-0.9,-1.1,-1.3,-1.4,-1.6,-0.3,-0.2,0,0.1,0.2,0.2,0.2,0.2,0.1,0.1,0,-0.2,-0.4,-0.5,-0.7,-0.8,-1,-1.1,-1.2,-1.4,-0.4,-0.3,-0.1,0,0.1,0.1,0.1,0.1,0.1,0,-0.1,-0.2,-0.3,-0.4,-0.6,-0.7,-0.8,-0.9,-1,-1.1,-0.5,-0.4,-0.2,-0.1,0,0,0.1,0.1,0,-0.1,-0.1,-0.2,-0.3,-0.4,-0.5,-0.5,-0.6,-0.8,-0.8,-0.9,-0.6,-0.5,-0.3,-0.3,-0.2,-0.1,-0.1,-0.1,-0.1,-0.2,-0.2,-0.3,-0.3,-0.4,-0.4,-0.5,-0.5,-0.6,-0.7,-0.7]
  }
};

const design = {
  tone: { wall: 'cbb68d', trim: 'd8c8a6', roof: '7f868b', base: 'b9a47c', glass: '3e464b', door: '5a4a38' },
  mat: { wall: 'brick', trim: 'stone_limestone', roof: 'metal_standing_seam', base: 'brick' },
  masses: [
    {
      of: { rect: [-1.9,1.2,50.6,32.4,0] },
      h: 14.2,
      floors: [5.2,9],
      face: {
        style: 'classical',
        bay: 4.4,
        w: 1.6,
        h: 0.62,
        lights: [2,4],
        surround: 'pediment',
        trim: 'd8c8a6',
        rows: {
          "0": { style: 'georgian', bay: 4.4, w: 1.2, h: 0.36, sillAt: 0.42, lights: [2,2], surround: 'flat', trim: 'd8c8a6' }
        }
      },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'hip', pitch: 16, over: 0, top: 3 }
    },
    {
      of: { rect: [-22.4,12.6,10.4,10.6,0] },
      h: 18.6,
      floors: [5.2,8.8,4.6],
      face: {
        style: 'classical',
        bay: 99,
        w: 2.4,
        h: 0.62,
        lights: [4,4],
        surround: 'pediment',
        trim: 'd8c8a6',
        rows: {
          "0": { style: 'georgian', bay: 99, w: 1.2, h: 0.36, sillAt: 0.42, lights: [2,2], surround: 'flat', trim: 'd8c8a6', n: 1 },
          "2": { style: 'georgian', bay: 99, n: 1, w: 1.4, h: 0.4, sillAt: 0.24, surround: 'flat', trim: 'd8c8a6' }
        },
        n: 1
      },
      base: { h: 0.8 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'hip', pitch: 28, over: 0.2 }
    },
    {
      of: { rect: [18.6,12.6,10.4,10.6,0] },
      h: 18.6,
      floors: [5.2,8.8,4.6],
      face: {
        style: 'classical',
        bay: 99,
        w: 2.4,
        h: 0.62,
        lights: [4,4],
        surround: 'pediment',
        trim: 'd8c8a6',
        rows: {
          "0": { style: 'georgian', bay: 99, w: 1.2, h: 0.36, sillAt: 0.42, lights: [2,2], surround: 'flat', trim: 'd8c8a6', n: 1 },
          "2": { style: 'georgian', bay: 99, n: 1, w: 1.4, h: 0.4, sillAt: 0.24, surround: 'flat', trim: 'd8c8a6' }
        },
        n: 1
      },
      base: { h: 0.8 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'hip', pitch: 28, over: 0.2 }
    },
    {
      of: { rect: [-21.8,-12,10.4,10.6,0] },
      h: 18.6,
      floors: [5.2,8.8,4.6],
      face: {
        style: 'classical',
        bay: 99,
        w: 2.4,
        h: 0.62,
        lights: [4,4],
        surround: 'pediment',
        trim: 'd8c8a6',
        rows: {
          "0": { style: 'georgian', bay: 99, w: 1.2, h: 0.36, sillAt: 0.42, lights: [2,2], surround: 'flat', trim: 'd8c8a6', n: 1 },
          "2": { style: 'georgian', bay: 99, n: 1, w: 1.4, h: 0.4, sillAt: 0.24, surround: 'flat', trim: 'd8c8a6' }
        },
        n: 1
      },
      base: { h: 0.8 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'hip', pitch: 28, over: 0.2 }
    },
    {
      of: { rect: [19.6,-12,10.4,10.6,0] },
      h: 18.6,
      floors: [5.2,8.8,4.6],
      face: {
        style: 'classical',
        bay: 99,
        w: 2.4,
        h: 0.62,
        lights: [4,4],
        surround: 'pediment',
        trim: 'd8c8a6',
        rows: {
          "0": { style: 'georgian', bay: 99, w: 1.2, h: 0.36, sillAt: 0.42, lights: [2,2], surround: 'flat', trim: 'd8c8a6', n: 1 },
          "2": { style: 'georgian', bay: 99, n: 1, w: 1.4, h: 0.4, sillAt: 0.24, surround: 'flat', trim: 'd8c8a6' }
        },
        n: 1
      },
      base: { h: 0.8 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'hip', pitch: 28, over: 0.2 }
    },
    {
      of: { rect: [-40.1,17.8,24.200000000000003,18.799999999999997,0] },
      h: 9.4,
      floors: [3.4,4,2],
      face: {
        style: 'georgian',
        bay: 4,
        w: 1.25,
        h: 0.56,
        lights: [2,3],
        surround: 'flat',
        trim: 'd8c8a6',
        rows: {
          "1": { style: 'classical', bay: 4, w: 1.35, h: 0.62, lights: [2,4], surround: 'pediment', trim: 'd8c8a6' },
          "2": { style: 'georgian', bay: 4, w: 1.1, h: 0.62, lights: [2,2], surround: 'flat', trim: 'd8c8a6' }
        }
      },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 20, over: 0.3 }
    },
    {
      of: { rect: [-40.1,17.8,9.6,19.299999999999997,0] },
      h: 11.6,
      floors: [3.4,4,4.2],
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.25,
        h: 0.56,
        lights: [2,3],
        surround: 'flat',
        trim: 'd8c8a6',
        rows: {
          "1": { style: 'classical', bay: 4, w: 1.35, h: 0.62, lights: [2,4], surround: 'pediment', trim: 'd8c8a6' },
          "2": { style: 'georgian', bay: 4, w: 1.1, h: 0.62, lights: [2,2], surround: 'flat', trim: 'd8c8a6' }
        }
      },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'gable', dir: 90, pitch: 25, over: 0.45, maxGable: 20, verge: 'board' }
    },
    {
      of: { rect: [41.2,18.35,21.6,16.3,0] },
      h: 9.4,
      floors: [3.4,4,2],
      face: {
        style: 'georgian',
        bay: 4,
        w: 1.25,
        h: 0.56,
        lights: [2,3],
        surround: 'flat',
        trim: 'd8c8a6',
        rows: {
          "1": { style: 'classical', bay: 4, w: 1.35, h: 0.62, lights: [2,4], surround: 'pediment', trim: 'd8c8a6' },
          "2": { style: 'georgian', bay: 4, w: 1.1, h: 0.62, lights: [2,2], surround: 'flat', trim: 'd8c8a6' }
        }
      },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 20, over: 0.3 }
    },
    {
      of: { rect: [41.2,18.35,9.6,16.8,0] },
      h: 11.6,
      floors: [3.4,4,4.2],
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.25,
        h: 0.56,
        lights: [2,3],
        surround: 'flat',
        trim: 'd8c8a6',
        rows: {
          "1": { style: 'classical', bay: 4, w: 1.35, h: 0.62, lights: [2,4], surround: 'pediment', trim: 'd8c8a6' },
          "2": { style: 'georgian', bay: 4, w: 1.1, h: 0.62, lights: [2,2], surround: 'flat', trim: 'd8c8a6' }
        }
      },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'gable', dir: 90, pitch: 25, over: 0.45, maxGable: 20, verge: 'board' }
    },
    {
      of: { rect: [-41.2,-17.9,20.8,19,0] },
      h: 9.4,
      floors: [3.4,4,2],
      face: {
        style: 'georgian',
        bay: 4,
        w: 1.25,
        h: 0.56,
        lights: [2,3],
        surround: 'flat',
        trim: 'd8c8a6',
        rows: {
          "1": { style: 'classical', bay: 4, w: 1.35, h: 0.62, lights: [2,4], surround: 'pediment', trim: 'd8c8a6' },
          "2": { style: 'georgian', bay: 4, w: 1.1, h: 0.62, lights: [2,2], surround: 'flat', trim: 'd8c8a6' }
        }
      },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 20, over: 0.3 }
    },
    {
      of: { rect: [-41.2,-17.9,9.6,19.5,0] },
      h: 11.6,
      floors: [3.4,4,4.2],
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.25,
        h: 0.56,
        lights: [2,3],
        surround: 'flat',
        trim: 'd8c8a6',
        rows: {
          "1": { style: 'classical', bay: 4, w: 1.35, h: 0.62, lights: [2,4], surround: 'pediment', trim: 'd8c8a6' },
          "2": { style: 'georgian', bay: 4, w: 1.1, h: 0.62, lights: [2,2], surround: 'flat', trim: 'd8c8a6' }
        }
      },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'gable', dir: 90, pitch: 25, over: 0.45, maxGable: 20, verge: 'board' }
    },
    {
      of: { rect: [41,-18.1,21.599999999999998,18.599999999999998,0] },
      h: 9.4,
      floors: [3.4,4,2],
      face: {
        style: 'georgian',
        bay: 4,
        w: 1.25,
        h: 0.56,
        lights: [2,3],
        surround: 'flat',
        trim: 'd8c8a6',
        rows: {
          "1": { style: 'classical', bay: 4, w: 1.35, h: 0.62, lights: [2,4], surround: 'pediment', trim: 'd8c8a6' },
          "2": { style: 'georgian', bay: 4, w: 1.1, h: 0.62, lights: [2,2], surround: 'flat', trim: 'd8c8a6' }
        }
      },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 20, over: 0.3 }
    },
    {
      of: { rect: [41,-18.1,9.6,19.099999999999998,0] },
      h: 11.6,
      floors: [3.4,4,4.2],
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.25,
        h: 0.56,
        lights: [2,3],
        surround: 'flat',
        trim: 'd8c8a6',
        rows: {
          "1": { style: 'classical', bay: 4, w: 1.35, h: 0.62, lights: [2,4], surround: 'pediment', trim: 'd8c8a6' },
          "2": { style: 'georgian', bay: 4, w: 1.1, h: 0.62, lights: [2,2], surround: 'flat', trim: 'd8c8a6' }
        }
      },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'gable', dir: 90, pitch: 25, over: 0.45, maxGable: 20, verge: 'board' }
    },
    {
      of: { rect: [27,14,8,7.6,0] },
      h: 7.6,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.25,
        h: 0.56,
        lights: [2,3],
        surround: 'flat',
        trim: 'd8c8a6',
        rows: {
          "1": { style: 'classical', bay: 4, w: 1.35, h: 0.62, lights: [2,4], surround: 'pediment', trim: 'd8c8a6' },
          "2": { style: 'georgian', bay: 4, w: 1.1, h: 0.62, lights: [2,2], surround: 'flat', trim: 'd8c8a6' }
        }
      },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [27.4,-12,7,5.4,0] },
      h: 7.6,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.25,
        h: 0.56,
        lights: [2,3],
        surround: 'flat',
        trim: 'd8c8a6',
        rows: {
          "1": { style: 'classical', bay: 4, w: 1.35, h: 0.62, lights: [2,4], surround: 'pediment', trim: 'd8c8a6' },
          "2": { style: 'georgian', bay: 4, w: 1.1, h: 0.62, lights: [2,2], surround: 'flat', trim: 'd8c8a6' }
        }
      },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-29,-11.8,6,6.4,0] },
      h: 7.6,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.25,
        h: 0.56,
        lights: [2,3],
        surround: 'flat',
        trim: 'd8c8a6',
        rows: {
          "1": { style: 'classical', bay: 4, w: 1.35, h: 0.62, lights: [2,4], surround: 'pediment', trim: 'd8c8a6' },
          "2": { style: 'georgian', bay: 4, w: 1.1, h: 0.62, lights: [2,2], surround: 'flat', trim: 'd8c8a6' }
        }
      },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-28,12.6,3,8,0] },
      h: 7.6,
      floors: 2,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [1.1,-19.4,15,8,0] },
      h: 6,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 2, h: 0.62, surround: 'arch', trim: 'd8c8a6' },
      base: { h: 0.8 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [0.5,-1,21,28,0] },
      h: 16.6,
      floors: [5.2,8.8,2.6],
      face: {
        style: 'classical',
        bay: 4.4,
        w: 1.6,
        h: 0.62,
        lights: [2,4],
        surround: 'pediment',
        trim: 'd8c8a6',
        rows: { "0": null, "2": { style: 'georgian', bay: 4.4, w: 1.3, h: 0.5, surround: 'flat', trim: 'd8c8a6' } }
      },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 17, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 0,
      x: 25.8,
      w: 18.6,
      depth: 4.6,
      y: 5.2,
      h: 8.6,
      n: 6,
      r: 0.56,
      order: 'corinthian',
      entab: 1.5,
      ped: 3.4,
      rail: true,
      back: 4,
      color: 'd8c8a6',
      roofColor: '7f868b'
    },
    { t: 'door', mass: 0, edge: 0, x: 19.8, y: 5.2, w: 1.5, h: 3.8, surround: 'pediment', lights: [2,4], near: 1 },
    { t: 'door', mass: 0, edge: 0, x: 23.8, y: 5.2, w: 1.5, h: 3.8, surround: 'pediment', lights: [2,4], near: 1 },
    { t: 'door', mass: 0, edge: 0, x: 27.8, y: 5.2, w: 1.5, h: 3.8, surround: 'pediment', lights: [2,4], near: 1 },
    { t: 'door', mass: 0, edge: 0, x: 31.8, y: 5.2, w: 1.5, h: 3.8, surround: 'pediment', lights: [2,4], near: 1 },
    { t: 'relief', mass: 1, edge: 0, y: 6.4, w: 5.4, h: 0.3, d: 0.3, near: 1 },
    { t: 'relief', mass: 2, edge: 0, y: 6.4, w: 5.4, h: 0.3, d: 0.3, near: 1 },
    { t: 'relief', mass: 3, edge: 2, y: 6.4, w: 5.4, h: 0.3, d: 0.3, near: 1 },
    { t: 'relief', mass: 4, edge: 2, y: 6.4, w: 5.4, h: 0.3, d: 0.3, near: 1 },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 3.2,
      y: 6.8,
      w: 0.9,
      h: 3.6,
      head: 'flat',
      lights: [1,4],
      surround: 'flat',
      trim: 'd8c8a6',
      near: 1
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 7.2,
      y: 6.8,
      w: 0.9,
      h: 3.6,
      head: 'flat',
      lights: [1,4],
      surround: 'flat',
      trim: 'd8c8a6',
      near: 1
    },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      x: 3.2,
      y: 6.8,
      w: 0.9,
      h: 3.6,
      head: 'flat',
      lights: [1,4],
      surround: 'flat',
      trim: 'd8c8a6',
      near: 1
    },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      x: 7.2,
      y: 6.8,
      w: 0.9,
      h: 3.6,
      head: 'flat',
      lights: [1,4],
      surround: 'flat',
      trim: 'd8c8a6',
      near: 1
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      x: 3.2,
      y: 6.8,
      w: 0.9,
      h: 3.6,
      head: 'flat',
      lights: [1,4],
      surround: 'flat',
      trim: 'd8c8a6',
      near: 1
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      x: 7.2,
      y: 6.8,
      w: 0.9,
      h: 3.6,
      head: 'flat',
      lights: [1,4],
      surround: 'flat',
      trim: 'd8c8a6',
      near: 1
    },
    {
      t: 'window',
      mass: 2,
      edge: 1,
      x: 3.2,
      y: 6.8,
      w: 0.9,
      h: 3.6,
      head: 'flat',
      lights: [1,4],
      surround: 'flat',
      trim: 'd8c8a6',
      near: 1
    },
    {
      t: 'window',
      mass: 2,
      edge: 1,
      x: 7.2,
      y: 6.8,
      w: 0.9,
      h: 3.6,
      head: 'flat',
      lights: [1,4],
      surround: 'flat',
      trim: 'd8c8a6',
      near: 1
    },
    {
      t: 'window',
      mass: 3,
      edge: 2,
      x: 3.2,
      y: 6.8,
      w: 0.9,
      h: 3.6,
      head: 'flat',
      lights: [1,4],
      surround: 'flat',
      trim: 'd8c8a6',
      near: 1
    },
    {
      t: 'window',
      mass: 3,
      edge: 2,
      x: 7.2,
      y: 6.8,
      w: 0.9,
      h: 3.6,
      head: 'flat',
      lights: [1,4],
      surround: 'flat',
      trim: 'd8c8a6',
      near: 1
    },
    {
      t: 'window',
      mass: 3,
      edge: 3,
      x: 3.2,
      y: 6.8,
      w: 0.9,
      h: 3.6,
      head: 'flat',
      lights: [1,4],
      surround: 'flat',
      trim: 'd8c8a6',
      near: 1
    },
    {
      t: 'window',
      mass: 3,
      edge: 3,
      x: 7.2,
      y: 6.8,
      w: 0.9,
      h: 3.6,
      head: 'flat',
      lights: [1,4],
      surround: 'flat',
      trim: 'd8c8a6',
      near: 1
    },
    {
      t: 'window',
      mass: 4,
      edge: 2,
      x: 3.2,
      y: 6.8,
      w: 0.9,
      h: 3.6,
      head: 'flat',
      lights: [1,4],
      surround: 'flat',
      trim: 'd8c8a6',
      near: 1
    },
    {
      t: 'window',
      mass: 4,
      edge: 2,
      x: 7.2,
      y: 6.8,
      w: 0.9,
      h: 3.6,
      head: 'flat',
      lights: [1,4],
      surround: 'flat',
      trim: 'd8c8a6',
      near: 1
    },
    {
      t: 'window',
      mass: 4,
      edge: 1,
      x: 3.2,
      y: 6.8,
      w: 0.9,
      h: 3.6,
      head: 'flat',
      lights: [1,4],
      surround: 'flat',
      trim: 'd8c8a6',
      near: 1
    },
    {
      t: 'window',
      mass: 4,
      edge: 1,
      x: 7.2,
      y: 6.8,
      w: 0.9,
      h: 3.6,
      head: 'flat',
      lights: [1,4],
      surround: 'flat',
      trim: 'd8c8a6',
      near: 1
    },
    { t: 'door', mass: 17, edge: 2, w: 2.2, h: 3.8, head: 'round', surround: 'arch', steps: 2 },
    {
      t: 'chimneys',
      color: 'cbb68d',
      pots: 0,
      at: [[-12,-3,20.6,2.6,1],[8,8,20.6,2.2,1],[-7,8,20.6,2.2,1],[13,-3,20.6,2.6,1],[-46,17.8,14.6,2,0.9],[-34.4,17.8,14.6,2,0.9],[36,18.4,14.6,2,0.9],[46.4,18.4,14.6,2,0.9],[-46,-18,14.6,2,0.9],[-36.4,-18,14.6,2,0.9],[36,-18,14.6,2,0.9],[46,-18,14.6,2,0.9]]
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
