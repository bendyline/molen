// Pillnitz Castle: Summer residence of the Saxon court on the Elbe: the Water Palace and the Hill Palace face each other across a garden, each with three pavilions under curved roofs in the Chinese taste, tall chimneys and a columned porch in the middle; the later New Palace closes the garden, joined to them by curved galleries.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pillnitz_castle',
  title: 'Pillnitz Castle',
  anchor: [13.87059651,51.00865179],
  heading: 41.63353934,
  description: 'Summer residence of the Saxon court on the Elbe: the Water Palace and the Hill Palace face each other across a garden, each with three pavilions under curved roofs in the Chinese taste, tall chimneys and a columned porch in the middle; the later New Palace closes the garden, joined to them by curved galleries.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -126.6,
    z: -92.2,
    step: 11,
    nx: 24,
    h: [5.9,5.6,5.5,5.2,4.8,4.4,3.9,3.5,3.2,2.9,2.7,2.6,2.5,2.4,2.3,2.1,2,1.7,1.5,1.2,0.9,0.7,0.5,0.2,5,4.8,4.6,4.3,4,3.7,3.2,2.8,2.4,2.1,2,1.9,1.9,1.9,1.9,1.8,1.7,1.6,1.4,1.1,0.9,0.7,0.5,0.2,4.2,4,3.8,3.5,3.3,2.9,2.6,2.2,1.8,1.6,1.4,1.4,1.5,1.5,1.6,1.6,1.5,1.4,1.3,1,0.9,0.7,0.5,0.2,3.3,3.2,3,2.7,2.6,2.3,2,1.7,1.4,1.2,1.1,1.1,1.1,1.2,1.3,1.4,1.4,1.3,1.2,1,0.8,0.6,0.4,0.2,2.4,2.4,2.2,2,1.8,1.6,1.5,1.2,1,0.9,0.8,0.8,0.9,0.9,1.1,1.2,1.3,1.2,1.1,1,0.8,0.6,0.4,0.2,1.7,1.7,1.5,1.4,1.3,1.1,1,0.9,0.7,0.6,0.5,0.6,0.7,0.7,0.9,1,1.1,1.1,1.1,1,0.8,0.6,0.4,0.2,1,1,0.9,0.8,0.8,0.7,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.6,0.7,0.7,0.8,0.9,0.9,0.8,0.7,0.6,0.4,0.2,0.4,0.3,0.2,0.2,0.2,0.2,0.1,0.2,0.3,0.3,0.3,0.3,0.3,0.3,0.4,0.5,0.5,0.5,0.6,0.6,0.5,0.4,0.3,0.1,-0.3,-0.3,-0.4,-0.4,-0.4,-0.3,-0.3,-0.2,-0.1,0,0.1,0.1,0.1,0.1,0.1,0.2,0.2,0.1,0.2,0.2,0.2,0.1,0.1,-0.1,-0.9,-0.9,-1,-1,-0.9,-0.9,-0.8,-0.7,-0.6,-0.4,-0.3,-0.2,-0.2,-0.2,-0.2,-0.2,-0.1,-0.2,-0.2,-0.2,-0.3,-0.2,-0.2,-0.3,-1.5,-1.6,-1.6,-1.6,-1.5,-1.5,-1.4,-1.3,-1.1,-0.9,-0.7,-0.6,-0.6,-0.6,-0.6,-0.5,-0.5,-0.6,-0.7,-0.7,-0.7,-0.7,-0.7,-0.7,-2.1,-2.2,-2.2,-2.2,-2.1,-2.1,-2,-1.9,-1.7,-1.5,-1.2,-1.1,-1,-1,-1,-1,-1,-1.1,-1.2,-1.3,-1.3,-1.4,-1.3,-1.3,-2.7,-2.8,-2.9,-2.9,-2.8,-2.7,-2.6,-2.5,-2.3,-2,-1.8,-1.7,-1.5,-1.5,-1.5,-1.5,-1.6,-1.7,-1.8,-1.9,-2,-2.1,-2.1,-2.1,-3.4,-3.4,-3.5,-3.5,-3.4,-3.3,-3.2,-3,-2.8,-2.6,-2.5,-2.3,-2.3,-2.3,-2.1,-2.1,-2.4,-2.6,-2.6,-2.7,-2.9,-3.1,-3.2,-3.1,-4.1,-4.2,-4.3,-4.4,-4.4,-4.1,-3.9,-3.7,-3.4,-3.2,-3.1,-3.2,-3.5,-3.4,-3.1,-2.9,-3.4,-3.8,-4,-3.9,-4.1,-4.4,-4.6,-4.5,-4.8,-4.9,-5.2,-5.4,-5.5,-5.2,-4.9,-4.6,-4.2,-4,-3.9,-4.4,-4.8,-5,-4.6,-4.5,-4.6,-5.3,-5.5,-5.4,-5.5,-5.8,-6.1,-6,-5.6,-5.7,-6.1,-6.3,-6.6,-6.4,-6,-5.7,-5.3,-4.9,-5,-5.5,-6.1,-6.4,-6.4,-6,-6.1,-6.6,-6.9,-6.8,-6.7,-6.9,-7.1,-7.1,-6.3,-6.5,-6.7,-7.1,-7.4,-7.3,-7.2,-6.9,-6.6,-6.2,-6.1,-6.5,-7,-7.5,-7.4,-7.3,-7.2,-7.4,-7.7,-7.6,-7.5,-7.6,-7.6,-7.8,-7.2,-7.1,-7.3,-7.5,-7.8,-7.8,-7.7,-7.6,-7.5,-7.2,-7.1,-7.2,-7.6,-7.8,-7.9,-7.8,-7.7,-7.7,-7.8,-7.8,-7.9,-7.8,-7.9,-7.9]
  }
};

const design = {
  tone: { wall: 'e9d6a2', roof: '5d6067', trim: 'f1ead6', base: 'c8b993', glass: '474c4f', door: '6f5a3c', metal: '5d6067' },
  mat: { wall: 'stucco', roof: 'metal_copper', trim: 'stone_sandstone', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-42.8,79.6,25.6,12.4,0] },
      h: 8.8,
      floors: 2,
      color: 'e9d6a2',
      face: { style: 'classical', bay: 3.4, w: 1.4, h: 0.62, surround: 'flat', lights: [2,3] },
      base: { h: 0.9 },
      cornice: 'classical',
      pilasters: { bay: 3.4, w: 0.5, d: 0.16 },
      roof: { type: 'flared', rise: 8.4, over: 1.3, lift: 0.35, color: '5d6067', trim: 'c9b88c' }
    },
    {
      of: { rect: [-18.6,80.4,12.6,9.6,0] },
      h: 8,
      floors: 2,
      color: 'e9d6a2',
      face: { style: 'classical', bay: 3.4, w: 1.4, h: 0.62, surround: 'flat', lights: [2,3] },
      base: { h: 0.9 },
      cornice: 'classical',
      pilasters: { bay: 3.4, w: 0.5, d: 0.16 },
      roof: { type: 'flared', rise: 6.6, over: 1.3, lift: 0.35, color: '5d6067', trim: 'c9b88c' }
    },
    {
      of: { rect: [-66.8,80.8,12.6,9.6,0] },
      h: 8,
      floors: 2,
      color: 'e9d6a2',
      face: { style: 'classical', bay: 3.4, w: 1.4, h: 0.62, surround: 'flat', lights: [2,3] },
      base: { h: 0.9 },
      cornice: 'classical',
      pilasters: { bay: 3.4, w: 0.5, d: 0.16 },
      roof: { type: 'flared', rise: 6.6, over: 1.3, lift: 0.35, color: '5d6067', trim: 'c9b88c' }
    },
    { of: { rect: [-42.7,73.2,43,0.2,0] }, h: 0.1, hidden: true },
    {
      of: { rect: [-42.6,81.4,37,8.4,0] },
      h: 7.6,
      floors: 2,
      color: 'e9d6a2',
      face: { style: 'classical', bay: 3.4, w: 1.4, h: 0.62, surround: 'flat', lights: [2,3] },
      base: { h: 0.9 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 24, over: 0.5, color: '5d6067' }
    },
    {
      of: { rect: [13.2,69.7,40.2,11.4,0] },
      h: 7.4,
      floors: 2,
      color: 'efe6cc',
      face: { style: 'classical', bay: 3.5, w: 1.35, h: 0.6, surround: 'flat', lights: [2,3] },
      base: { h: 0.8 },
      cornice: 'classical',
      roof: { type: 'flared', rise: 5, over: 1, lift: 0.2, color: '8fa89a', trim: 'cfc6a8', dir: 0 }
    },
    {
      of: { rect: [-98.6,71.1,39.8,11.2,0] },
      h: 7.4,
      floors: 2,
      color: 'efe6cc',
      face: { style: 'classical', bay: 3.5, w: 1.35, h: 0.6, surround: 'flat', lights: [2,3] },
      base: { h: 0.8 },
      cornice: 'classical',
      roof: { type: 'flared', rise: 5, over: 1, lift: 0.2, color: '8fa89a', trim: 'cfc6a8', dir: 0 }
    },
    {
      of: { rect: [-9.6,79,6.4,5.6,20] },
      h: 4.6,
      near: 1,
      color: 'efe6cc',
      face: { style: 'arched', bay: 3.4, w: 2.1, h: 0.72, sillAt: 0.06, lights: [2,3], glass: '4a4a44', surround: 'none' },
      base: false,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 18, over: 0.3, color: '8fa89a' }
    },
    {
      of: { rect: [-78,79.4,6.4,5.6,-20] },
      h: 4.6,
      near: 1,
      color: 'efe6cc',
      face: { style: 'arched', bay: 3.4, w: 2.1, h: 0.72, sillAt: 0.06, lights: [2,3], glass: '4a4a44', surround: 'none' },
      base: false,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 18, over: 0.3, color: '8fa89a' }
    },
    {
      of: { rect: [-42.6,88,36.4,4.6,0] },
      h: 3.6,
      floors: 1,
      slot: 'base',
      color: 'b5a68a',
      face: { style: 'arched', bay: 6, w: 2.2, h: 0.66, sillAt: 0.05, lights: [1,1], glass: '3a342c' },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-45.2,-79,25.8,12.2,2.1] },
      h: 8.6,
      floors: 2,
      color: 'e9d6a2',
      face: { style: 'classical', bay: 3.4, w: 1.4, h: 0.62, surround: 'flat', lights: [2,3] },
      base: { h: 0.9 },
      cornice: 'classical',
      pilasters: { bay: 3.4, w: 0.5, d: 0.16 },
      roof: { type: 'flared', rise: 8.2, over: 1.3, lift: 0.35, color: '5d6067', trim: 'c9b88c' }
    },
    {
      of: { rect: [-16.4,-78.7,22.6,9.6,2.1] },
      h: 7.9,
      floors: 2,
      color: 'e9d6a2',
      face: { style: 'classical', bay: 3.4, w: 1.4, h: 0.62, surround: 'flat', lights: [2,3] },
      base: { h: 0.9 },
      cornice: 'classical',
      pilasters: { bay: 3.4, w: 0.5, d: 0.16 },
      roof: { type: 'flared', rise: 6.6, over: 1.3, lift: 0.35, color: '5d6067', trim: 'c9b88c' }
    },
    {
      of: { rect: [-73.6,-81,21.6,9.8,2.1] },
      h: 7.9,
      floors: 2,
      color: 'e9d6a2',
      face: { style: 'classical', bay: 3.4, w: 1.4, h: 0.62, surround: 'flat', lights: [2,3] },
      base: { h: 0.9 },
      cornice: 'classical',
      pilasters: { bay: 3.4, w: 0.5, d: 0.16 },
      roof: { type: 'flared', rise: 6.6, over: 1.3, lift: 0.35, color: '5d6067', trim: 'c9b88c' }
    },
    {
      of: { rect: [11.4,-68,39.8,11.2,2.1] },
      h: 7.4,
      floors: 2,
      color: 'efe6cc',
      face: { style: 'classical', bay: 3.5, w: 1.35, h: 0.6, surround: 'flat', lights: [2,3] },
      base: { h: 0.8 },
      cornice: 'classical',
      roof: { type: 'flared', rise: 5, over: 1, lift: 0.2, color: '8fa89a', trim: 'cfc6a8', dir: 0 }
    },
    {
      of: { rect: [-101,-72.2,39.4,11.2,2.1] },
      h: 7.4,
      floors: 2,
      color: 'efe6cc',
      face: { style: 'classical', bay: 3.5, w: 1.35, h: 0.6, surround: 'flat', lights: [2,3] },
      base: { h: 0.8 },
      cornice: 'classical',
      roof: { type: 'flared', rise: 5, over: 1, lift: 0.2, color: '8fa89a', trim: 'cfc6a8', dir: 0 }
    },
    {
      of: { rect: [52,1.7,18.8,25,0.8] },
      h: 11.4,
      floors: [4,4.2,3],
      color: 'e9d6a2',
      face: { style: 'classical', bay: 3.5, w: 1.5, h: 0.64, surround: 'flat' },
      base: { h: 1 },
      cornice: 'classical',
      pilasters: { bay: 3.5, w: 0.6, d: 0.2 },
      roof: { type: 'hip', pitch: 20, over: 0.3, color: '8fa89a' }
    },
    {
      of: { rect: [52.2,1.9,13,82.6,0.8] },
      h: 9,
      floors: 2,
      color: 'e9d6a2',
      face: { style: 'classical', bay: 3.7, w: 1.45, h: 0.6, surround: 'flat' },
      base: { h: 1 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 33, over: 0.4, color: '8fa89a' }
    },
    {
      of: { rect: [89.6,-32.6,62,13.2,0.6] },
      h: 9,
      floors: 2,
      color: 'e9d6a2',
      face: { style: 'classical', bay: 3.7, w: 1.45, h: 0.6, surround: 'flat' },
      base: { h: 1 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 33, over: 0.4, color: '8fa89a' }
    },
    {
      of: { rect: [89.2,-32.6,23,14.4,0.6] },
      h: 11,
      floors: [4,4,3],
      color: 'e9d6a2',
      face: { style: 'classical', bay: 3.8, w: 1.5, h: 0.62, surround: 'flat' },
      base: { h: 1 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 24, over: 0.4, color: '8fa89a' }
    },
    {
      of: { rect: [89.6,37.1,62,13.2,0.6] },
      h: 9,
      floors: 2,
      color: 'e9d6a2',
      face: { style: 'classical', bay: 3.7, w: 1.45, h: 0.6, surround: 'flat' },
      base: { h: 1 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 33, over: 0.4, color: '8fa89a' }
    },
    {
      of: { rect: [89.2,37.1,23,14.4,0.6] },
      h: 11,
      floors: [4,4,3],
      color: 'e9d6a2',
      face: { style: 'classical', bay: 3.8, w: 1.5, h: 0.62, surround: 'flat' },
      base: { h: 1 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 24, over: 0.4, color: '8fa89a' }
    },
    {
      of: {
        ring: [[29.4,54],[29.89,50.61],[31.31,47.5],[33.56,44.92],[36.44,43.07],[39.73,42.12],[40.2,45.48],[37.85,46.17],[35.78,47.49],[34.17,49.34],[33.15,51.57],[32.8,54]]
      },
      h: 4.8,
      near: 1,
      color: 'efe6cc',
      face: { style: 'arched', bay: 3.4, w: 2.1, h: 0.72, sillAt: 0.06, lights: [2,3], glass: '4a4a44', surround: 'none' },
      base: false,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 20, over: 0.4, color: '8fa89a' }
    },
    {
      of: {
        ring: [[26.75,-49.51],[27.77,-45.79],[29.72,-42.45],[32.45,-39.72],[35.79,-37.77],[39.51,-36.75],[39.99,-40.11],[37.1,-40.91],[34.52,-42.41],[32.41,-44.52],[30.91,-47.1],[30.11,-49.99]]
      },
      h: 4.8,
      near: 1,
      color: 'efe6cc',
      face: { style: 'arched', bay: 3.4, w: 2.1, h: 0.72, sillAt: 0.06, lights: [2,3], glass: '4a4a44', surround: 'none' },
      base: false,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 20, over: 0.4, color: '8fa89a' }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 2,
      w: 12.6,
      depth: 4.4,
      h: 7.8,
      cols: 6,
      r: 0.42,
      order: 'corinthian',
      ped: 3.2,
      rows: 1
    },
    {
      t: 'portico',
      mass: 10,
      edge: 0,
      w: 12.6,
      depth: 4.4,
      h: 7.6,
      cols: 6,
      r: 0.42,
      order: 'corinthian',
      ped: 3.2,
      rows: 1
    },
    { t: 'bands', mass: 0, edges: [0,1,2,3], near: 2, ys: [7.05], h: 0.8, out: 0.12, color: 'a8503c' },
    { t: 'bands', mass: 1, edges: [0,1,2,3], near: 2, ys: [7.05], h: 0.8, out: 0.12, color: 'a8503c' },
    { t: 'bands', mass: 2, edges: [0,1,2,3], near: 2, ys: [7.05], h: 0.8, out: 0.12, color: 'a8503c' },
    { t: 'bands', mass: 10, edges: [0,1,2,3], near: 2, ys: [7.05], h: 0.8, out: 0.12, color: 'a8503c' },
    { t: 'bands', mass: 11, edges: [0,1,2,3], near: 2, ys: [7.05], h: 0.8, out: 0.12, color: 'a8503c' },
    { t: 'bands', mass: 12, edges: [0,1,2,3], near: 2, ys: [7.05], h: 0.8, out: 0.12, color: 'a8503c' },
    {
      t: 'chimneys',
      at: [[-52,78.8,16.8,0.9,1.7,0],[-46.5,81.2,16.8,0.9,1.7,0],[-39,78.8,16.8,0.9,1.7,0],[-33.5,81.2,16.8,0.9,1.7,0],[-22,80.6,14.6,0.8,1.4,0],[-15,80.6,14.6,0.8,1.4,0],[-70,80.8,14.6,0.8,1.4,0],[-63,80.8,14.6,0.8,1.4,0]],
      near: 1
    },
    {
      t: 'chimneys',
      at: [[-52,-80.8,16.8,0.9,1.7,0],[-46.5,-78.39999999999999,16.8,0.9,1.7,0],[-39,-80.8,16.8,0.9,1.7,0],[-33.5,-78.39999999999999,16.8,0.9,1.7,0],[-22,-79,14.6,0.8,1.4,0],[-15,-79,14.6,0.8,1.4,0],[-70,-78.8,14.6,0.8,1.4,0],[-63,-78.8,14.6,0.8,1.4,0]],
      near: 1
    },
    {
      t: 'chimneys',
      near: 2,
      at: [[52.2,-30,15.4,1,1.6,0],[52.2,-20,15.4,1,1.6,0],[52.2,24,15.4,1,1.6,0],[52.2,34,15.4,1,1.6,0],[70,-32.6,15.4,1.4,1,0],[70,37.1,15.4,1.4,1,0],[80,-32.6,15.4,1.4,1,0],[80,37.1,15.4,1.4,1,0],[98,-32.6,15.4,1.4,1,0],[98,37.1,15.4,1.4,1,0],[110,-32.6,15.4,1.4,1,0],[110,37.1,15.4,1.4,1,0]]
    },
    {
      t: 'cupola',
      at: [-42.8,79.6],
      near: 1,
      y: 16.4,
      r: 1.6,
      n: 8,
      drum: 1.8,
      wins: 8,
      rise: 2.4,
      shape: 'baroque',
      color: 'e9d6a2',
      dome: '5d6067',
      finial: 'ball'
    },
    {
      t: 'cupola',
      at: [-45.2,-79],
      near: 1,
      y: 16.4,
      r: 1.6,
      n: 8,
      drum: 1.8,
      wins: 8,
      rise: 2.4,
      shape: 'baroque',
      color: 'e9d6a2',
      dome: '5d6067',
      finial: 'ball'
    },
    { t: 'dormers', near: 2, mass: 5, edges: [0,2], n: 6, w: 1.2, h: 1.3, in: 1, roof: 'round' },
    { t: 'dormers', near: 2, mass: 6, edges: [0,2], n: 6, w: 1.2, h: 1.3, in: 1, roof: 'round' },
    { t: 'dormers', near: 2, mass: 13, edges: [0,2], n: 6, w: 1.2, h: 1.3, in: 1, roof: 'round' },
    { t: 'dormers', near: 2, mass: 14, edges: [0,2], n: 6, w: 1.2, h: 1.3, in: 1, roof: 'round' },
    { t: 'portico', mass: 15, edge: 3, w: 11, depth: 2.6, h: 11, cols: 6, r: 0.45, order: 'ionic', ped: 2.6 },
    {
      t: 'dome',
      at: [52,1.7],
      y: 13.6,
      r: 5,
      n: 'round',
      drum: 1.6,
      wins: 8,
      rise: 2.8,
      shape: 'dome',
      dome: '8fa89a',
      color: 'e9d6a2',
      near: 1
    },
    { t: 'dormers', near: 2, mass: 16, edges: [1,3], n: 12, w: 1.2, h: 1.3, in: 0.9, roof: 'round' },
    { t: 'dormers', near: 2, mass: 17, edges: [0,2], n: 8, w: 1.2, h: 1.3, in: 0.9, roof: 'round' },
    { t: 'dormers', near: 2, mass: 19, edges: [0,2], n: 8, w: 1.2, h: 1.3, in: 0.9, roof: 'round' },
    { t: 'steps', mass: 9, edge: 0, w: 9, n: 16, h: 3.6, rise: 0.3, out: 0.4, near: 1, color: 'b9ab8f' },
    { t: 'door', mass: 0, edge: 0, w: 1.8, h: 3.4, steps: 3, near: 2, hood: false },
    { t: 'balustrade', mass: 9, edges: [0], near: 2, y: 3.6, h: 1 }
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
