// Marlborough-Blenheim Hotel: The Marlborough-Blenheim on the Atlantic City boardwalk, demolished in 1978: the pale concrete Blenheim with a great ribbed dome, two slender chimney towers, two open domed cupolas and pedimented pavilions, a long wing with a red tile roof behind it, and the red brick Marlborough with green gabled roofs across Ohio Avenue, joined by a bridge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'marlborough_blenheim_hotel',
  title: 'Marlborough-Blenheim Hotel',
  anchor: [-74.4317,39.3556],
  heading: 24,
  description: 'The Marlborough-Blenheim on the Atlantic City boardwalk, demolished in 1978: the pale concrete Blenheim with a great ribbed dome, two slender chimney towers, two open domed cupolas and pedimented pavilions, a long wing with a red tile roof behind it, and the red brick Marlborough with green gabled roofs across Ohio Avenue, joined by a bridge.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  deg: -38.6,
  tone: { wall: 'd8d3c4', trim: 'e6e2d4', roof: 'a0563f', roof2: '6d7f76', base: 'b7b0a0', glass: '2f3b42', door: '4a4038' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', roof2: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [1.29,-36.86,32,20,-38.6] },
      h: 31,
      floors: [4.6,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3],
      face: { style: 'classical', bay: 3.2, w: 1.35, h: 0.6, lights: [1,2], surround: 'flat', trim: 'e4e0d2', frame: '6a665c' },
      base: { h: 0.8, out: 0.15 },
      courses: [1,6,8],
      cornice: 'classical',
      corniceScale: 1.6,
      roof: { type: 'flat', color: '8f8b7e', parapet: 1 }
    },
    {
      of: { apse: [7.53,-29.04,8,-38.6,10,1] },
      y: 0.02,
      h: 33.5,
      floors: [4.6,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3],
      face: {
        style: 'classical',
        bay: 2.9,
        w: 1.35,
        h: 0.6,
        lights: [1,2],
        surround: 'flat',
        trim: 'e4e0d2',
        frame: '6a665c',
        rows: {
          "0": { style: 'arched', bay: 4.4, w: 3.2, h: 0.7, lights: [4,3], surround: 'arch', trim: 'd8d3c4', frame: '5a564c' },
          "7": { style: 'arched', bay: 4, w: 3, h: 0.9, lights: [4,3], surround: 'arch', trim: 'd8d3c4', frame: '5a564c' }
        }
      },
      base: false,
      courses: [1,6,8],
      cornice: 'classical',
      corniceScale: 1.6,
      roof: { type: 'flat', color: '8f8b7e', parapet: 0.8 }
    },
    {
      of: { rect: [1.91,-36.07,21,16,-38.6] },
      y: 31,
      h: 5.5,
      floors: 1,
      face: { style: 'arched', bay: 3.2, w: 1.6, h: 0.72, lights: [1,2], surround: 'none', trim: 'e4e0d2', frame: '6a665c' },
      base: false,
      cornice: 'classical',
      roof: { type: 'flat', color: '8f8b7e', parapet: 0.6 }
    },
    {
      of: { rect: [-11.7,-16.25,14,16,-38.6] },
      h: 10.5,
      floors: 2,
      face: { style: 'arched', bay: 4.4, w: 3.2, h: 0.7, lights: [4,3], surround: 'arch', trim: 'd8d3c4', frame: '5a564c' },
      base: { h: 0.7, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.4,
      roof: { type: 'flat', color: '8f8b7e', parapet: 1 }
    },
    {
      of: { rect: [24.25,-44.95,14,16,-38.6] },
      h: 10.5,
      floors: 2,
      face: { style: 'arched', bay: 4.4, w: 3.2, h: 0.7, lights: [4,3], surround: 'arch', trim: 'd8d3c4', frame: '5a564c' },
      base: { h: 0.7, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.4,
      roof: { type: 'flat', color: '8f8b7e', parapet: 1 }
    },
    {
      of: { rect: [-22.11,-62.96,18,52,-38.6] },
      y: 0.02,
      h: 23,
      floors: 7,
      face: { style: 'classical', bay: 3.2, w: 1.35, h: 0.6, lights: [1,2], surround: 'flat', trim: 'e4e0d2', frame: '6a665c' },
      base: false,
      courses: [1,6],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 0.6 }
    },
    {
      of: { rect: [-40.2,-85.63,24,14,-38.6] },
      y: 0.03,
      h: 26,
      floors: 8,
      face: { style: 'classical', bay: 3.2, w: 1.35, h: 0.6, lights: [1,2], surround: 'flat', trim: 'e4e0d2', frame: '6a665c' },
      base: false,
      courses: [1,7],
      cornice: 'classical',
      roof: { type: 'gable', pitch: 34, over: 0.5, dir: 38.6 }
    },
    {
      of: { rect: [-65.73,-16.62,50,17,-38.6] },
      h: 22,
      floors: 7,
      color: '975e50',
      face: { style: 'georgian', bay: 3.1, w: 1.25, h: 0.58, lights: [1,2], surround: 'lintel', trim: 'd8d0bc', frame: 'd8d2c2' },
      base: { h: 1, out: 0.15 },
      courses: [1,5],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 46, over: 0.6, slot: 'roof2', color: '6d7f76' }
    },
    {
      of: { rect: [-81.68,-1.33,12,21,-38.6] },
      y: 0.02,
      h: 24.5,
      floors: 8,
      color: '975e50',
      face: { style: 'georgian', bay: 3.1, w: 1.25, h: 0.58, lights: [1,2], surround: 'lintel', trim: 'd8d0bc', frame: 'd8d2c2' },
      base: false,
      courses: [1,5],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 55, over: 0.6, slot: 'roof2', color: '6d7f76' }
    },
    {
      of: { rect: [-47.29,-28.79,12,21,-38.6] },
      y: 0.02,
      h: 24.5,
      floors: 8,
      color: '975e50',
      face: { style: 'georgian', bay: 3.1, w: 1.25, h: 0.58, lights: [1,2], surround: 'lintel', trim: 'd8d0bc', frame: 'd8d2c2' },
      base: false,
      courses: [1,5],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 55, over: 0.6, slot: 'roof2', color: '6d7f76' }
    },
    {
      of: { rect: [-92.12,-22.43,14,26,-38.6] },
      y: 0.03,
      h: 19,
      floors: 6,
      color: '975e50',
      face: { style: 'georgian', bay: 3.1, w: 1.25, h: 0.58, lights: [1,2], surround: 'lintel', trim: 'd8d0bc', frame: 'd8d2c2' },
      base: false,
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 42, over: 0.5, slot: 'roof2', color: '6d7f76' }
    },
    {
      of: { rect: [-29.8,-32.52,26,6,-38.6] },
      y: 5,
      h: 4.6,
      floors: 1,
      face: { style: 'arched', bay: 2.6, w: 1.9, h: 0.68, lights: [4,3], surround: 'arch', trim: 'd8d3c4', frame: '5a564c' },
      base: false,
      cornice: 'classical',
      roof: { type: 'flat', color: '8f8b7e', parapet: 0.5 }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [2.54,-35.29],
      y: 36.5,
      r: 8.6,
      drum: 3.6,
      rise: 9.4,
      shape: 'dome',
      n: 12,
      ribs: 12,
      wins: 8,
      lantern: { r: 2, h: 3 },
      dome: 'bfc0a6',
      color: 'd8d3c4',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [-0.23,-22.08],
      deg: -38.6,
      w: 3.4,
      d: 3.4,
      h: 50,
      stages: [6,1],
      belfry: false,
      top: 'flat',
      color: 'd8d3c4'
    },
    { t: 'box', near: 1, at: [-0.23,50,-22.08], size: [4.3,2.6,4.3], color: 'b9a77c' },
    { t: 'box', near: 1, at: [-0.23,52.6,-22.08], size: [3,1.2,3], color: 'd8d3c4' },
    {
      t: 'tower',
      at: [16.03,-35.06],
      deg: -38.6,
      w: 3.4,
      d: 3.4,
      h: 50,
      stages: [6,1],
      belfry: false,
      top: 'flat',
      color: 'd8d3c4'
    },
    { t: 'box', near: 1, at: [16.03,50,-35.06], size: [4.3,2.6,4.3], color: 'b9a77c' },
    { t: 'box', near: 1, at: [16.03,52.6,-35.06], size: [3,1.2,3], color: 'd8d3c4' },
    {
      t: 'tower',
      at: [-6.3,-19.92],
      r: 3.9,
      n: 8,
      h: 41,
      stages: [6,1.3],
      belfry: { n: 8, w: 1.7, h: 3.8 },
      top: 'dome',
      topH: 4.4,
      topColor: 'bfc0a6',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [19.49,-40.51],
      r: 3.9,
      n: 8,
      h: 41,
      stages: [6,1.3],
      belfry: { n: 8, w: 1.7, h: 3.8 },
      top: 'dome',
      topH: 4.4,
      topColor: 'bfc0a6',
      finial: 'ball'
    },
    {
      t: 'front',
      near: 1,
      mass: 3,
      edge: 0,
      shape: 'baroque',
      w: 10,
      h: 4,
      thick: 0.6,
      holes: [{"x":0,"y":0.8,"w":2.6,"h":1.8,"head":"round"}],
      finial: 'ball'
    },
    {
      t: 'front',
      near: 1,
      mass: 4,
      edge: 0,
      shape: 'baroque',
      w: 10,
      h: 4,
      thick: 0.6,
      holes: [{"x":0,"y":0.8,"w":2.6,"h":1.8,"head":"round"}],
      finial: 'ball'
    },
    { t: 'canopy', near: 2, mass: 1, edge: 0, y: 4.2, w: 1, depth: 0.1, color: 'd8d3c4' },
    { t: 'box', near: 1, at: [13.39,3.6,-21.69], size: [30,0.5,3.4], deg: -38.6, color: '6a6258' },
    {
      t: 'boxes',
      near: 1,
      color: 'd8d3c4',
      at: [[3.32,0,-11.87,0.4,3.6,0.4,-38.6],[6.06,0,-14.05,0.4,3.6,0.4,-38.6],[8.79,0,-16.23,0.4,3.6,0.4,-38.6],[11.53,0,-18.42,0.4,3.6,0.4,-38.6],[14.26,0,-20.6,0.4,3.6,0.4,-38.6],[17,0,-22.78,0.4,3.6,0.4,-38.6],[19.74,0,-24.97,0.4,3.6,0.4,-38.6],[22.47,0,-27.15,0.4,3.6,0.4,-38.6],[25.21,0,-29.33,0.4,3.6,0.4,-38.6]]
    },
    { t: 'gable', mass: 7, edge: 0, u: 0.2, w: 5.6, rise: 5, h: 1.6, out: 0.5, window: true, color: '975e50', near: 1 },
    { t: 'gable', mass: 7, edge: 0, u: 0.4, w: 5.6, rise: 5, h: 1.6, out: 0.5, window: true, color: '975e50', near: 1 },
    { t: 'gable', mass: 7, edge: 0, u: 0.6, w: 5.6, rise: 5, h: 1.6, out: 0.5, window: true, color: '975e50', near: 1 },
    { t: 'gable', mass: 7, edge: 0, u: 0.8, w: 5.6, rise: 5, h: 1.6, out: 0.5, window: true, color: '975e50', near: 1 },
    { t: 'dormers', near: 2, mass: 7, edge: 0, n: 9, w: 1.6, h: 1.8, roof: 'gable' },
    { t: 'veranda', near: 1, mass: 7, edges: [0], depth: 3, h: 3.6, bay: 3.4, color: 'ded8c8', roof: '6d7f76' },
    {
      t: 'chimneys',
      near: 1,
      at: [[-80.27,-7.58,33,1.4,1.4,-38.6],[-72.45,-13.82,33,1.4,1.4,-38.6],[-61.51,-22.55,33,1.4,1.4,-38.6],[-53.69,-28.79,33,1.4,1.4,-38.6]],
      color: '975e50'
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
