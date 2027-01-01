// Drumlanrig Castle: Pink sandstone castle of the late 17th century: four square corner towers, each with four small domed turrets, stand round a court; the north front has an arcaded terrace, a double curved stair and a clock turret with a lead crown. Low wings enclose the forecourt.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'drumlanrig_castle',
  title: 'Drumlanrig Castle',
  anchor: [-3.8093045,55.2740637],
  heading: 8,
  description: 'Pink sandstone castle of the late 17th century: four square corner towers, each with four small domed turrets, stand round a court; the north front has an arcaded terrace, a double curved stair and a clock turret with a lead crown. Low wings enclose the forecourt.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -74.5,
    z: -66.3,
    step: 7,
    nx: 23,
    h: [9.5,8.7,7.9,7.1,6.2,5.3,4.5,3.7,2.9,2.1,1.4,0.7,0.1,-0.6,-1.3,-1.9,-2.6,-3.3,-4,-4.7,-5.5,-6.2,-7,9.1,8.4,7.6,6.8,6,5.1,4.3,3.5,2.7,2,1.3,0.7,0.1,-0.6,-1.2,-1.8,-2.4,-3.1,-3.8,-4.5,-5.3,-6,-6.8,8.8,8,7.3,6.5,5.7,4.9,4.1,3.4,2.6,1.9,1.3,0.7,0.1,-0.5,-1.1,-1.7,-2.3,-2.9,-3.6,-4.3,-5,-5.8,-6.6,8.5,7.7,7,6.3,5.5,4.8,3.9,3.2,2.5,1.8,1.2,0.6,0,-0.5,-1,-1.6,-2.2,-2.8,-3.4,-4.1,-4.8,-5.5,-6.3,8.1,7.4,6.7,6,5.2,4.5,3.7,3,2.3,1.7,1.1,0.6,0,-0.5,-1,-1.6,-2.1,-2.7,-3.3,-3.9,-4.5,-5.2,-6,7.7,7.1,6.4,5.7,4.9,4.2,3.5,2.7,2.1,1.5,1,0.5,-0.1,-0.6,-1.1,-1.5,-2,-2.6,-3.1,-3.7,-4.3,-5,-5.7,7.3,6.7,6,5.3,4.6,3.9,3.2,2.5,1.9,1.3,0.8,0.4,-0.1,-0.6,-1,-1.4,-1.8,-2.4,-2.9,-3.5,-4.1,-4.8,-5.4,6.9,6.3,5.6,5,4.3,3.6,2.9,2.2,1.6,1.1,0.7,0.3,-0.1,-0.6,-1,-1.4,-1.8,-2.2,-2.8,-3.3,-3.9,-4.5,-5.1,6.5,5.8,5.2,4.5,3.9,3.2,2.6,1.9,1.4,0.9,0.5,0.1,-0.2,-0.6,-0.9,-1.3,-1.7,-2.1,-2.6,-3.1,-3.6,-4.2,-4.8,6.1,5.4,4.8,4.1,3.5,2.8,2.2,1.7,1.2,0.7,0.3,0,-0.3,-0.6,-0.9,-1.3,-1.7,-2,-2.4,-2.9,-3.4,-4,-4.6,5.7,5,4.4,3.8,3.1,2.5,1.9,1.4,0.9,0.6,0.1,-0.2,-0.4,-0.7,-1,-1.3,-1.6,-2,-2.3,-2.7,-3.2,-3.8,-4.4,5.3,4.6,4.1,3.5,2.8,2.2,1.6,1.1,0.7,0.3,0,-0.3,-0.5,-0.8,-1,-1.3,-1.6,-1.9,-2.2,-2.6,-3,-3.5,-4.1,4.9,4.3,3.7,3.2,2.5,1.9,1.4,1,0.5,0.1,-0.1,-0.4,-0.6,-0.9,-1.1,-1.3,-1.5,-1.7,-2,-2.4,-2.9,-3.3,-3.9,4.5,3.9,3.4,2.9,2.3,1.7,1.2,0.8,0.4,0.1,-0.2,-0.5,-0.7,-0.9,-1.1,-1.3,-1.5,-1.7,-2,-2.3,-2.7,-3.2,-3.7,4.2,3.6,3.1,2.5,2,1.5,1.1,0.7,0.3,0,-0.3,-0.6,-0.7,-0.9,-1.1,-1.3,-1.5,-1.7,-1.9,-2.2,-2.6,-3,-3.6,3.8,3.3,2.8,2.3,1.8,1.3,0.8,0.5,0.1,-0.2,-0.4,-0.6,-0.8,-0.9,-1.1,-1.2,-1.4,-1.6,-1.8,-2,-2.4,-2.9,-3.5,3.4,2.9,2.5,2,1.6,1.1,0.7,0.3,0.1,-0.2,-0.5,-0.6,-0.8,-1,-1.1,-1.2,-1.4,-1.6,-1.8,-2.1,-2.5,-2.9,-3.4,3,2.6,2.2,1.8,1.4,0.9,0.5,0.2,-0.1,-0.3,-0.6,-0.7,-0.8,-1,-1.1,-1.2,-1.4,-1.6,-1.8,-2.1,-2.5,-2.9,-3.4,2.6,2.3,1.9,1.5,1.1,0.7,0.3,0,-0.2,-0.4,-0.7,-0.8,-0.9,-1,-1.2,-1.3,-1.5,-1.7,-1.9,-2.2,-2.6,-3,-3.5,2.3,1.9,1.5,1.1,0.7,0.4,0.1,-0.2,-0.4,-0.6,-0.7,-0.8,-1,-1.2,-1.3,-1.5,-1.6,-1.8,-2.1,-2.4,-2.7,-3.1,-3.6]
  }
};

const design = {
  front: 0,
  tone: {
    wall: 'bf8d7f',
    wall2: 'b58375',
    trim: 'c69a8d',
    base: 'aa7e71',
    roof: '8e959c',
    roof2: '7d858d',
    glass: '4a5258',
    door: '4a332c',
    metal: '7f868c'
  },
  mat: {
    wall: 'stone_sandstone',
    wall2: 'stone_sandstone',
    trim: 'stone_sandstone',
    base: 'stone_sandstone',
    roof: 'metal_standing_seam',
    roof2: 'metal_standing_seam'
  },
  masses: [
    {
      of: { ring: [[52.4,12.7],[5.9,12.7],[5.9,59.7],[52.4,60]] },
      h: 4.6,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', color: 'a9a49c', slot: 'roof2' }
    },
    {
      of: { ring: [[51.6,26],[41,26],[41,49.4],[17.4,49.4],[17.4,26],[6.8,26],[6.8,59],[51.6,59]] },
      h: 16.4,
      floors: [4.6,4.3,4.2,3.3],
      face: { style: 'georgian', bay: 3.9, w: 1.35, h: 0.54, lights: [3,4], surround: 'pediment', trim: 'a5776a' },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [11.2,20.6,10,10,0] },
      h: 22.4,
      floors: [4.6,4.6,4.5,4.4,4.3],
      face: {
        style: 'georgian',
        bay: 99,
        w: 1.35,
        h: 0.54,
        lights: [3,4],
        surround: 'pediment',
        trim: 'a5776a',
        n: 1,
        rows: { "0": { h: 0.34, surround: 'none' } }
      },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [47.6,20.6,10,10,0] },
      h: 22.4,
      floors: [4.6,4.6,4.5,4.4,4.3],
      face: {
        style: 'georgian',
        bay: 99,
        w: 1.35,
        h: 0.54,
        lights: [3,4],
        surround: 'pediment',
        trim: 'a5776a',
        n: 1,
        rows: { "0": { h: 0.34, surround: 'none' } }
      },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [11.2,54.6,10,10,0] },
      h: 22.4,
      floors: [4.6,4.6,4.5,4.4,4.3],
      face: {
        style: 'georgian',
        bay: 99,
        w: 1.35,
        h: 0.54,
        lights: [3,4],
        surround: 'pediment',
        trim: 'a5776a',
        n: 1,
        rows: { "0": { h: 0.34, surround: 'none' } }
      },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [47.6,54.6,10,10,0] },
      h: 22.4,
      floors: [4.6,4.6,4.5,4.4,4.3],
      face: {
        style: 'georgian',
        bay: 99,
        w: 1.35,
        h: 0.54,
        lights: [3,4],
        surround: 'pediment',
        trim: 'a5776a',
        n: 1,
        rows: { "0": { h: 0.34, surround: 'none' } }
      },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [18.6,23,5.6,9,0] },
      h: 18,
      floors: [4.6,4.5,4.4,4.4],
      face: { style: 'georgian', bay: 99, w: 1.35, h: 0.54, lights: [3,4], surround: 'pediment', trim: 'a5776a', n: 1 },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [39.8,23,5.6,9,0] },
      h: 18,
      floors: [4.6,4.5,4.4,4.4],
      face: { style: 'georgian', bay: 99, w: 1.35, h: 0.54, lights: [3,4], surround: 'pediment', trim: 'a5776a', n: 1 },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [29.2,18.6,4.8,4,0] },
      y: 4.6,
      h: 10.6,
      floors: [5,5],
      face: 'blank',
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [29.2,23.2,17.4,9.2,0] },
      h: 14.2,
      floors: [4.6,5,4.6],
      face: { style: 'georgian', bay: 3.6, w: 1.35, h: 0.54, lights: [3,4], surround: 'pediment', trim: 'a5776a' },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [29.2,19.4,2.1,8,22.5] },
      y: 15,
      h: 5,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'bell', rise: 1.9, slot: 'roof', finial: 'ball', finialH: 1.2 }
    },
    {
      of: { ring: [[-9.1,-11.5],[-3.9,-11.4],[-3.6,-30.6],[0,-30.6],[-0.3,13],[6,14.4],[6,21.3],[-9.4,21.2]] },
      h: 5.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'georgian', bay: 4.4, w: 1.35, h: 0.46, lights: [3,4], surround: 'flat', trim: 'a5776a' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.3, slot: 'roof2' }
    },
    {
      of: { ring: [[0.1,-60],[0,-31.4],[-9.4,-31.4],[-9.2,-60.1]] },
      h: 5.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'georgian', bay: 4.4, w: 1.35, h: 0.46, lights: [3,4], surround: 'flat', trim: 'a5776a' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.3, slot: 'roof2' }
    },
    {
      of: {
        ring: [[-10,-60.1],[-10,-52.8],[-29.7,-53.1],[-29.8,-48.7],[-46.8,-48.9],[-46.8,-54.1],[-69.5,-54.4],[-69.3,-61.4]]
      },
      h: 5.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'georgian', bay: 4.4, w: 1.35, h: 0.46, lights: [3,4], surround: 'flat', trim: 'a5776a' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.3, slot: 'roof2' }
    },
    {
      of: { ring: [[-18,-35.9],[-69.5,-36.7],[-69.3,-43.9],[-17.8,-43.6]] },
      h: 5.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'georgian', bay: 4.4, w: 1.35, h: 0.46, lights: [3,4], surround: 'flat', trim: 'a5776a' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.3, slot: 'roof2' }
    },
    {
      of: {
        ring: [[52.2,14.6],[50.1,12.7],[50.1,-12.3],[55.8,-12.2],[56.1,-59.8],[67.5,-59.7],[66.8,-7.4],[71,-7.5],[70.7,25.2],[52.8,25]]
      },
      h: 5.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'georgian', bay: 4.4, w: 1.35, h: 0.46, lights: [3,4], surround: 'flat', trim: 'a5776a' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.3, slot: 'roof2' }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 0,
      edge: 0,
      depth: 0.5,
      thick: 0.9,
      u0: 12.4,
      u1: 34,
      h: 4.5,
      bay: 3,
      n: 7,
      w: 2.1,
      open: 3.5,
      roof: 0,
      color: 'b37766'
    },
    { t: 'balustrade', mass: 0, edges: [0], y: 4.62, d: -0.1, color: 'b98475' },
    { near: 2, t: 'balustrade', mass: 9, edges: [2], y: 14.2, d: -0.35, color: 'b98475' },
    { near: 2, t: 'balustrade', mass: 1, edges: 'all', y: 16.4, d: -0.35, color: 'b98475' },
    { near: 2, t: 'balustrade', mass: 2, edges: 'all', y: 22.4, d: -0.35, color: 'b98475' },
    { near: 2, t: 'balustrade', mass: 3, edges: 'all', y: 22.4, d: -0.35, color: 'b98475' },
    { near: 2, t: 'balustrade', mass: 4, edges: 'all', y: 22.4, d: -0.35, color: 'b98475' },
    { near: 2, t: 'balustrade', mass: 5, edges: 'all', y: 22.4, d: -0.35, color: 'b98475' },
    { near: 2, t: 'balustrade', mass: 6, edges: 'all', y: 18, d: -0.35, color: 'b98475' },
    { near: 2, t: 'balustrade', mass: 7, edges: 'all', y: 18, d: -0.35, color: 'b98475' },
    { t: 'box', slot: 'wall2', color: 'a87465', at: [26.9,0,10.6], size: [0.66,4.4,2.2], deg: 27 },
    { t: 'box', slot: 'wall2', color: 'a87465', at: [26.28,0,9.75], size: [0.66,3.78,2.2], deg: 18 },
    { t: 'box', slot: 'wall2', color: 'a87465', at: [25.66,0,9.128], size: [0.66,3.16,2.2], deg: 9 },
    { t: 'box', slot: 'wall2', color: 'a87465', at: [25.04,0,8.9], size: [0.66,2.54,2.2], deg: 0 },
    { t: 'box', slot: 'wall2', color: 'a87465', at: [24.42,0,9.128], size: [0.66,1.92,2.2], deg: -9 },
    { t: 'box', slot: 'wall2', color: 'a87465', at: [23.8,0,9.75], size: [0.66,1.3,2.2], deg: -18 },
    { t: 'box', slot: 'wall2', color: 'a87465', at: [23.18,0,10.6], size: [0.66,0.68,2.2], deg: -27 },
    { t: 'box', slot: 'wall2', color: 'a87465', at: [31.5,0,10.6], size: [0.66,4.4,2.2], deg: -27 },
    { t: 'box', slot: 'wall2', color: 'a87465', at: [32.12,0,9.75], size: [0.66,3.78,2.2], deg: -18 },
    { t: 'box', slot: 'wall2', color: 'a87465', at: [32.74,0,9.128], size: [0.66,3.16,2.2], deg: -9 },
    { t: 'box', slot: 'wall2', color: 'a87465', at: [33.36,0,8.9], size: [0.66,2.54,2.2], deg: 0 },
    { t: 'box', slot: 'wall2', color: 'a87465', at: [33.98,0,9.128], size: [0.66,1.92,2.2], deg: 9 },
    { t: 'box', slot: 'wall2', color: 'a87465', at: [34.6,0,9.75], size: [0.66,1.3,2.2], deg: 18 },
    { t: 'box', slot: 'wall2', color: 'a87465', at: [35.22,0,10.6], size: [0.66,0.68,2.2], deg: 27 },
    { t: 'box', slot: 'wall2', color: 'ad796a', at: [29.2,0,11], size: [4.2,4.56,3] },
    { t: 'door', mass: 8, edge: 2, w: 1.9, h: 3, y: 0.1, surround: 'flat', color: '3c2a25' },
    { t: 'window', mass: 8, edge: 2, y: 5.6, w: 1.4, h: 2.6, head: 'flat', lights: [3,4] },
    { t: 'front', mass: 8, edge: 2, shape: 'arch', w: 4.8, h: 1.7, thick: 0.8 },
    { t: 'clock', mass: 10, edge: 1, y: 2.6, r: 0.75 },
    { t: 'window', mass: 10, edge: 0, y: 1.4, w: 0.7, h: 2, head: 'flat', lights: [1,6], glass: '5b4a44' },
    { t: 'window', mass: 10, edge: 2, y: 1.4, w: 0.7, h: 2, head: 'flat', lights: [1,6], glass: '5b4a44' },
    { t: 'relief', mass: 0, edge: 0, x: 23.2, w: 20.6, y: 0.1, h: 3.9, d: 0.06, slot: 'glass', color: '3a2b27' },
    {
      t: 'turned',
      slot: 'trim',
      at: [29.2,19.4],
      n: 8,
      color: '8f8f8f',
      near: 2,
      layers: [[20.1,2.3],[21,2.55],[21,2.3],[20.1,2.1]]
    },
    { t: 'turned', at: [7,16.4], near: 1, slot: 'wall', layers: [[22.3,1.3],[24.8,1.3],[24.85,1.482],[25.1,1.482]] },
    {
      t: 'turned',
      at: [7,16.4],
      near: 1,
      slot: 'roof',
      color: '7f8890',
      layers: [[25.04,1.43],[25.69,1.274],[26.275,0.806],[26.73,0.286],[27.185,0.104],[27.51,0.208],[27.77,0.039]]
    },
    { t: 'turned', at: [15.4,16.4], near: 1, slot: 'wall', layers: [[22.3,1.3],[24.8,1.3],[24.85,1.482],[25.1,1.482]] },
    {
      t: 'turned',
      at: [15.4,16.4],
      near: 1,
      slot: 'roof',
      color: '7f8890',
      layers: [[25.04,1.43],[25.69,1.274],[26.275,0.806],[26.73,0.286],[27.185,0.104],[27.51,0.208],[27.77,0.039]]
    },
    { t: 'turned', at: [7,24.8], near: 1, slot: 'wall', layers: [[22.3,1.3],[24.8,1.3],[24.85,1.482],[25.1,1.482]] },
    {
      t: 'turned',
      at: [7,24.8],
      near: 1,
      slot: 'roof',
      color: '7f8890',
      layers: [[25.04,1.43],[25.69,1.274],[26.275,0.806],[26.73,0.286],[27.185,0.104],[27.51,0.208],[27.77,0.039]]
    },
    { t: 'turned', at: [15.4,24.8], near: 1, slot: 'wall', layers: [[22.3,1.3],[24.8,1.3],[24.85,1.482],[25.1,1.482]] },
    {
      t: 'turned',
      at: [15.4,24.8],
      near: 1,
      slot: 'roof',
      color: '7f8890',
      layers: [[25.04,1.43],[25.69,1.274],[26.275,0.806],[26.73,0.286],[27.185,0.104],[27.51,0.208],[27.77,0.039]]
    },
    { t: 'turned', at: [43.4,16.4], near: 1, slot: 'wall', layers: [[22.3,1.3],[24.8,1.3],[24.85,1.482],[25.1,1.482]] },
    {
      t: 'turned',
      at: [43.4,16.4],
      near: 1,
      slot: 'roof',
      color: '7f8890',
      layers: [[25.04,1.43],[25.69,1.274],[26.275,0.806],[26.73,0.286],[27.185,0.104],[27.51,0.208],[27.77,0.039]]
    },
    { t: 'turned', at: [51.8,16.4], near: 1, slot: 'wall', layers: [[22.3,1.3],[24.8,1.3],[24.85,1.482],[25.1,1.482]] },
    {
      t: 'turned',
      at: [51.8,16.4],
      near: 1,
      slot: 'roof',
      color: '7f8890',
      layers: [[25.04,1.43],[25.69,1.274],[26.275,0.806],[26.73,0.286],[27.185,0.104],[27.51,0.208],[27.77,0.039]]
    },
    { t: 'turned', at: [43.4,24.8], near: 1, slot: 'wall', layers: [[22.3,1.3],[24.8,1.3],[24.85,1.482],[25.1,1.482]] },
    {
      t: 'turned',
      at: [43.4,24.8],
      near: 1,
      slot: 'roof',
      color: '7f8890',
      layers: [[25.04,1.43],[25.69,1.274],[26.275,0.806],[26.73,0.286],[27.185,0.104],[27.51,0.208],[27.77,0.039]]
    },
    { t: 'turned', at: [51.8,24.8], near: 1, slot: 'wall', layers: [[22.3,1.3],[24.8,1.3],[24.85,1.482],[25.1,1.482]] },
    {
      t: 'turned',
      at: [51.8,24.8],
      near: 1,
      slot: 'roof',
      color: '7f8890',
      layers: [[25.04,1.43],[25.69,1.274],[26.275,0.806],[26.73,0.286],[27.185,0.104],[27.51,0.208],[27.77,0.039]]
    },
    { t: 'turned', at: [7,50.4], near: 1, slot: 'wall', layers: [[22.3,1.3],[24.8,1.3],[24.85,1.482],[25.1,1.482]] },
    {
      t: 'turned',
      at: [7,50.4],
      near: 1,
      slot: 'roof',
      color: '7f8890',
      layers: [[25.04,1.43],[25.69,1.274],[26.275,0.806],[26.73,0.286],[27.185,0.104],[27.51,0.208],[27.77,0.039]]
    },
    { t: 'turned', at: [15.4,50.4], near: 1, slot: 'wall', layers: [[22.3,1.3],[24.8,1.3],[24.85,1.482],[25.1,1.482]] },
    {
      t: 'turned',
      at: [15.4,50.4],
      near: 1,
      slot: 'roof',
      color: '7f8890',
      layers: [[25.04,1.43],[25.69,1.274],[26.275,0.806],[26.73,0.286],[27.185,0.104],[27.51,0.208],[27.77,0.039]]
    },
    { t: 'turned', at: [7,58.8], near: 1, slot: 'wall', layers: [[22.3,1.3],[24.8,1.3],[24.85,1.482],[25.1,1.482]] },
    {
      t: 'turned',
      at: [7,58.8],
      near: 1,
      slot: 'roof',
      color: '7f8890',
      layers: [[25.04,1.43],[25.69,1.274],[26.275,0.806],[26.73,0.286],[27.185,0.104],[27.51,0.208],[27.77,0.039]]
    },
    { t: 'turned', at: [15.4,58.8], near: 1, slot: 'wall', layers: [[22.3,1.3],[24.8,1.3],[24.85,1.482],[25.1,1.482]] },
    {
      t: 'turned',
      at: [15.4,58.8],
      near: 1,
      slot: 'roof',
      color: '7f8890',
      layers: [[25.04,1.43],[25.69,1.274],[26.275,0.806],[26.73,0.286],[27.185,0.104],[27.51,0.208],[27.77,0.039]]
    },
    { t: 'turned', at: [43.4,50.4], near: 1, slot: 'wall', layers: [[22.3,1.3],[24.8,1.3],[24.85,1.482],[25.1,1.482]] },
    {
      t: 'turned',
      at: [43.4,50.4],
      near: 1,
      slot: 'roof',
      color: '7f8890',
      layers: [[25.04,1.43],[25.69,1.274],[26.275,0.806],[26.73,0.286],[27.185,0.104],[27.51,0.208],[27.77,0.039]]
    },
    { t: 'turned', at: [51.8,50.4], near: 1, slot: 'wall', layers: [[22.3,1.3],[24.8,1.3],[24.85,1.482],[25.1,1.482]] },
    {
      t: 'turned',
      at: [51.8,50.4],
      near: 1,
      slot: 'roof',
      color: '7f8890',
      layers: [[25.04,1.43],[25.69,1.274],[26.275,0.806],[26.73,0.286],[27.185,0.104],[27.51,0.208],[27.77,0.039]]
    },
    { t: 'turned', at: [43.4,58.8], near: 1, slot: 'wall', layers: [[22.3,1.3],[24.8,1.3],[24.85,1.482],[25.1,1.482]] },
    {
      t: 'turned',
      at: [43.4,58.8],
      near: 1,
      slot: 'roof',
      color: '7f8890',
      layers: [[25.04,1.43],[25.69,1.274],[26.275,0.806],[26.73,0.286],[27.185,0.104],[27.51,0.208],[27.77,0.039]]
    },
    { t: 'turned', at: [51.8,58.8], near: 1, slot: 'wall', layers: [[22.3,1.3],[24.8,1.3],[24.85,1.482],[25.1,1.482]] },
    {
      t: 'turned',
      at: [51.8,58.8],
      near: 1,
      slot: 'roof',
      color: '7f8890',
      layers: [[25.04,1.43],[25.69,1.274],[26.275,0.806],[26.73,0.286],[27.185,0.104],[27.51,0.208],[27.77,0.039]]
    },
    { t: 'turned', at: [17.8,29], near: 1, slot: 'wall', layers: [[14,2.5],[20,2.5],[20.05,2.85],[20.3,2.85]] },
    {
      t: 'turned',
      at: [17.8,29],
      near: 1,
      slot: 'roof',
      color: '7f8890',
      layers: [[20.24,2.75],[21.49,2.45],[22.615,1.55],[23.49,0.55],[24.365,0.2],[24.99,0.4],[25.49,0.075]]
    },
    { t: 'turned', at: [40.6,29], near: 1, slot: 'wall', layers: [[14,2.5],[20,2.5],[20.05,2.85],[20.3,2.85]] },
    {
      t: 'turned',
      at: [40.6,29],
      near: 1,
      slot: 'roof',
      color: '7f8890',
      layers: [[20.24,2.75],[21.49,2.45],[22.615,1.55],[23.49,0.55],[24.365,0.2],[24.99,0.4],[25.49,0.075]]
    },
    { t: 'turned', at: [17.8,49], near: 1, slot: 'wall', layers: [[14,2.5],[20,2.5],[20.05,2.85],[20.3,2.85]] },
    {
      t: 'turned',
      at: [17.8,49],
      near: 1,
      slot: 'roof',
      color: '7f8890',
      layers: [[20.24,2.75],[21.49,2.45],[22.615,1.55],[23.49,0.55],[24.365,0.2],[24.99,0.4],[25.49,0.075]]
    },
    { t: 'turned', at: [40.6,49], near: 1, slot: 'wall', layers: [[14,2.5],[20,2.5],[20.05,2.85],[20.3,2.85]] },
    {
      t: 'turned',
      at: [40.6,49],
      near: 1,
      slot: 'roof',
      color: '7f8890',
      layers: [[20.24,2.75],[21.49,2.45],[22.615,1.55],[23.49,0.55],[24.365,0.2],[24.99,0.4],[25.49,0.075]]
    },
    { t: 'chimneys', color: 'a56f60', from: 14, at: [[24.6,25.4,19.4,1.6,1.1],[33.8,25.4,19.4,1.6,1.1]] },
    {
      t: 'chimneys',
      color: 'a56f60',
      from: 16,
      at: [[12.4,22,27.4,1.5,1.5],[46.6,22,27.4,1.5,1.5],[12.4,55,27.2,1.5,1.5],[46.6,55,27.2,1.5,1.5],[21.4,24,22.6,1.4,1.8],[37,24,22.6,1.4,1.8],[11,33,20.8,1.3,2.4],[11,44,20.8,1.3,2.4],[47.6,33,20.8,1.3,2.4],[47.6,44,20.8,1.3,2.4],[22,55.2,21,2.4,1.3],[29.2,55.2,21,2.4,1.3],[36.4,55.2,21,2.4,1.3]]
    },
    {
      t: 'boxes',
      slot: 'wall2',
      at: [[29.2,0,61.2,4,4.6,2.6],[32.6,0,61.2,2.8,3,2.4],[25.8,0,61.2,2.8,3,2.4],[35,0,61.2,2,1.5,2.2],[23.4,0,61.2,2,1.5,2.2]]
    },
    { t: 'door', mass: 1, edge: 6, w: 1.8, h: 3, y: 4.7, hood: 'pediment', color: '4a332c' }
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
