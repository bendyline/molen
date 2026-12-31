// Rosenholm Castle: Rosenholm Castle, a four-winged Renaissance castle on an island in its moat: two tall gabled corner houses on the entrance side, a gate tower with a copper spire between them, low side wings, and a tall rear wing with two round corner towers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rosenholm_castle',
  title: 'Rosenholm Castle',
  anchor: [10.33093583,56.33325482],
  heading: -59.036,
  description: 'Rosenholm Castle, a four-winged Renaissance castle on an island in its moat: two tall gabled corner houses on the entrance side, a gate tower with a copper spire between them, low side wings, and a tall rear wing with two round corner towers.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: {
    wall: 'b4704e',
    trim: 'c4ad8c',
    roof: 'b95833',
    roof2: '84b39c',
    base: 'a68d79',
    glass: '39434a',
    door: '4a3021',
    gold: '8a7a55'
  },
  mat: { wall: 'brick', trim: 'stone_sandstone', roof: 'tile_ceramic', roof2: 'metal_copper', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-20.5,-18.8,11.4,11.6,0] },
      h: 11.4,
      floors: [2.2,4.8,4.4],
      face: {
        style: 'victorian',
        bay: 3.7,
        w: 1.2,
        h: 0.56,
        lights: [2,3],
        surround: 'none',
        frame: 'b9b6a6',
        rows: { "0": { h: 0.7, w: 0.7, bay: 3.7, lights: [1,1] } }
      },
      base: { h: 1.6 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'gable', rise: 6.6, dir: 90, over: 0.3, verge: 'none' }
    },
    {
      of: { rect: [20.4,-19.4,11.2,10.2,0] },
      y: 0.02,
      h: 9.4,
      floors: [1.8,3.9,3.7],
      face: {
        style: 'victorian',
        bay: 3.7,
        w: 1.2,
        h: 0.56,
        lights: [2,3],
        surround: 'none',
        frame: 'b9b6a6',
        rows: { "0": { h: 0.7, w: 0.7, bay: 3.7, lights: [1,1] } }
      },
      base: { h: 1.4 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'gable', rise: 6, dir: 90, over: 0.3, verge: 'none' }
    },
    {
      of: { rect: [0,-18.2,30.5,10.4,0] },
      y: 0.02,
      h: 6.4,
      floors: [1.8,4.6],
      face: {
        style: 'victorian',
        bay: 3.7,
        w: 1.2,
        h: 0.56,
        lights: [2,3],
        surround: 'none',
        frame: 'b9b6a6',
        rows: { "0": { h: 0.6, w: 0.7, bay: 3.7, lights: [1,1] } }
      },
      base: { h: 1.2 },
      cornice: 'simple',
      roof: { type: 'gable', rise: 5.4, dir: 0, over: 0.35, gables: [1,3], verge: 'none' }
    },
    {
      of: { ring: [[-23.4,-13.4],[-13.5,-13.4],[-8.8,12],[-19,12]] },
      y: 0.02,
      h: 6.4,
      floors: [1.8,4.6],
      face: {
        style: 'victorian',
        bay: 3.2,
        w: 1.2,
        h: 0.56,
        lights: [2,3],
        surround: 'none',
        frame: 'b9b6a6',
        rows: { "0": { h: 0.6, w: 0.7, bay: 3.2, lights: [1,1] } }
      },
      base: { h: 1.2 },
      cornice: 'simple',
      roof: { type: 'gable', rise: 5.2, dir: 80, over: 0.35, verge: 'none' }
    },
    {
      of: { ring: [[12.5,-14.6],[23.4,-14.6],[17,12],[6.2,12]] },
      y: 0.02,
      h: 6.4,
      floors: [1.8,4.6],
      face: {
        style: 'victorian',
        bay: 3.2,
        w: 1.2,
        h: 0.56,
        lights: [2,3],
        surround: 'none',
        frame: 'b9b6a6',
        rows: { "0": { h: 0.6, w: 0.7, bay: 3.2, lights: [1,1] } }
      },
      base: { h: 1.2 },
      cornice: 'simple',
      roof: { type: 'gable', rise: 5.2, dir: 100, over: 0.35, verge: 'none' }
    },
    {
      of: { rect: [-1.4,16.1,35,10.2,0] },
      y: 0.02,
      h: 10.8,
      floors: [2.2,4.4,4.2],
      face: {
        style: 'victorian',
        bay: 3.5,
        w: 1.2,
        h: 0.56,
        lights: [2,3],
        surround: 'none',
        frame: 'b9b6a6',
        rows: { "0": { h: 0.6, w: 0.7, bay: 3.5, lights: [1,1] } }
      },
      base: { h: 1.5 },
      courses: [1,2],
      cornice: 'simple',
      roof: { type: 'gable', rise: 6.6, dir: 0, over: 0.35, verge: 'none' }
    },
    {
      of: { rect: [-0.4,-21.8,6.6,6.6,0] },
      y: 0.02,
      h: 16,
      floors: [5,3.7,3.7,3.6],
      face: { style: 'victorian', bay: 2, w: 0.95, h: 0.5, lights: [2,3], surround: 'none', frame: 'b9b6a6' },
      faces: {
        "2": {
          style: 'victorian',
          bay: 2,
          w: 0.95,
          h: 0.5,
          lights: [2,3],
          surround: 'none',
          frame: 'b9b6a6',
          rows: { "0": 'blank' }
        }
      },
      base: { h: 1.2 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'pyramid', rise: 2.4, over: 0, finial: false }
    }
  ],
  parts: [
    {
      t: 'front',
      near: 0,
      mass: 0,
      edge: 2,
      w: 11.6,
      h: 7.6,
      thick: 0.45,
      shape: [[0,1],[0.33,0.86],[0.36,0.62],[0.6,0.52],[0.63,0.34],[0.84,0.24],[1,0]],
      trim: 'c4ad8c',
      holes: [{"x":-1.508,"y":1.292,"w":0.9,"h":1.5},{"x":1.508,"y":1.292,"w":0.9,"h":1.5},{"x":0,"y":4.864,"w":1,"h":1}]
    },
    { t: 'relief', near: 1, mass: 0, edge: 2, w: 6.96, y: 14.136, h: 0.2, d: 0.16, color: 'cbb595' },
    { t: 'relief', near: 1, mass: 0, edge: 2, w: 4.176, y: 16.112000000000002, h: 0.2, d: 0.16, color: 'cbb595' },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 0,
      w: 11.6,
      h: 7.6,
      thick: 0.45,
      shape: [[0,1],[0.33,0.86],[0.36,0.62],[0.6,0.52],[0.63,0.34],[0.84,0.24],[1,0]],
      trim: 'c4ad8c',
      holes: [{"x":-1.508,"y":1.292,"w":0.9,"h":1.5},{"x":1.508,"y":1.292,"w":0.9,"h":1.5},{"x":0,"y":4.864,"w":1,"h":1}]
    },
    { t: 'relief', near: 1, mass: 0, edge: 0, w: 6.96, y: 14.136, h: 0.2, d: 0.16, color: 'cbb595' },
    { t: 'relief', near: 1, mass: 0, edge: 0, w: 4.176, y: 16.112000000000002, h: 0.2, d: 0.16, color: 'cbb595' },
    {
      t: 'front',
      near: 0,
      mass: 1,
      edge: 2,
      w: 11.4,
      h: 6.9,
      thick: 0.45,
      shape: [[0,1],[0.33,0.86],[0.36,0.62],[0.6,0.52],[0.63,0.34],[0.84,0.24],[1,0]],
      trim: 'c4ad8c',
      holes: [
        { x: -1.4820000000000002, y: 1.173, w: 0.9, h: 1.5 },
        { x: 1.4820000000000002, y: 1.173, w: 0.9, h: 1.5 },
        { x: 0, y: 4.416, w: 1, h: 1 }
      ]
    },
    { t: 'relief', near: 1, mass: 1, edge: 2, w: 6.84, y: 11.884, h: 0.2, d: 0.16, color: 'cbb595' },
    { t: 'relief', near: 1, mass: 1, edge: 2, w: 4.104, y: 13.678, h: 0.2, d: 0.16, color: 'cbb595' },
    {
      t: 'front',
      near: 1,
      mass: 1,
      edge: 0,
      w: 11.4,
      h: 6.9,
      thick: 0.45,
      shape: [[0,1],[0.33,0.86],[0.36,0.62],[0.6,0.52],[0.63,0.34],[0.84,0.24],[1,0]],
      trim: 'c4ad8c',
      holes: [
        { x: -1.4820000000000002, y: 1.173, w: 0.9, h: 1.5 },
        { x: 1.4820000000000002, y: 1.173, w: 0.9, h: 1.5 },
        { x: 0, y: 4.416, w: 1, h: 1 }
      ]
    },
    { t: 'relief', near: 1, mass: 1, edge: 0, w: 6.84, y: 11.884, h: 0.2, d: 0.16, color: 'cbb595' },
    { t: 'relief', near: 1, mass: 1, edge: 0, w: 4.104, y: 13.678, h: 0.2, d: 0.16, color: 'cbb595' },
    {
      t: 'front',
      near: 0,
      mass: 5,
      edge: 1,
      w: 10.4,
      h: 7.4,
      thick: 0.45,
      shape: [[0,1],[0.33,0.86],[0.36,0.62],[0.6,0.52],[0.63,0.34],[0.84,0.24],[1,0]],
      trim: 'c4ad8c',
      holes: [
        { x: -1.352, y: 1.2580000000000002, w: 0.9, h: 1.5 },
        { x: 1.352, y: 1.2580000000000002, w: 0.9, h: 1.5 },
        { x: 0, y: 4.736000000000001, w: 1, h: 1 }
      ]
    },
    { t: 'relief', near: 1, mass: 5, edge: 1, w: 6.24, y: 13.464, h: 0.2, d: 0.16, color: 'cbb595' },
    {
      t: 'relief',
      near: 1,
      mass: 5,
      edge: 1,
      w: 3.7439999999999998,
      y: 15.388000000000002,
      h: 0.2,
      d: 0.16,
      color: 'cbb595'
    },
    {
      t: 'front',
      near: 0,
      mass: 5,
      edge: 3,
      w: 10.4,
      h: 7.4,
      thick: 0.45,
      shape: [[0,1],[0.33,0.86],[0.36,0.62],[0.6,0.52],[0.63,0.34],[0.84,0.24],[1,0]],
      trim: 'c4ad8c',
      holes: [
        { x: -1.352, y: 1.2580000000000002, w: 0.9, h: 1.5 },
        { x: 1.352, y: 1.2580000000000002, w: 0.9, h: 1.5 },
        { x: 0, y: 4.736000000000001, w: 1, h: 1 }
      ]
    },
    { t: 'relief', near: 1, mass: 5, edge: 3, w: 6.24, y: 13.464, h: 0.2, d: 0.16, color: 'cbb595' },
    {
      t: 'relief',
      near: 1,
      mass: 5,
      edge: 3,
      w: 3.7439999999999998,
      y: 15.388000000000002,
      h: 0.2,
      d: 0.16,
      color: 'cbb595'
    },
    { t: 'gable', mass: 0, edge: 3, w: 5.2, h: 2.2, rise: 2.6, out: 0.04 },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 3,
      w: 5.6,
      h: 6.2,
      thick: 0.4,
      out: 0.1,
      shape: [[0,1],[0.33,0.86],[0.36,0.62],[0.6,0.52],[0.63,0.34],[0.84,0.24],[1,0]],
      holes: [{"x":-0.8,"y":0.7,"w":0.9,"h":1.4},{"x":0.8,"y":0.7,"w":0.9,"h":1.4},{"x":0,"y":4,"w":0.8,"h":0.8}]
    },
    { t: 'gable', mass: 1, edge: 1, w: 5.2, h: 2, rise: 2.4, out: 0.04 },
    {
      t: 'front',
      near: 1,
      mass: 1,
      edge: 1,
      w: 5.6,
      h: 5.6,
      thick: 0.4,
      out: 0.1,
      shape: [[0,1],[0.33,0.86],[0.36,0.62],[0.6,0.52],[0.63,0.34],[0.84,0.24],[1,0]],
      holes: [{"x":-0.8,"y":0.7,"w":0.9,"h":1.4},{"x":0.8,"y":0.7,"w":0.9,"h":1.4}]
    },
    { t: 'front', mass: 6, edge: 0, w: 6.7, h: 2.4, thick: 0.3, shape: [[0,1],[1,0]] },
    { t: 'front', mass: 6, edge: 1, w: 6.7, h: 2.4, thick: 0.3, shape: [[0,1],[1,0]] },
    { t: 'front', mass: 6, edge: 2, w: 6.7, h: 2.4, thick: 0.3, shape: [[0,1],[1,0]] },
    { t: 'front', mass: 6, edge: 3, w: 6.7, h: 2.4, thick: 0.3, shape: [[0,1],[1,0]] },
    {
      t: 'turned',
      at: [-0.4,-21.8],
      slot: 'roof2',
      color: '84b39c',
      n: 8,
      deg: 22.5,
      layers: [[16.7,3.35],[17.4,3.4],[18.3,3.05],[19.2,2.1],[19.8,1.5],[20.1,1.45]]
    },
    {
      t: 'turned',
      at: [-0.4,-21.8],
      slot: 'roof2',
      color: '3f5148',
      n: 8,
      deg: 22.5,
      layers: [[20.05,1.05],[22.2,1.05]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: '9cc0aa',
      at: [[0.7999999999999999,20.05,-21.8,0.26,2.2,0.26,0],[0.448528137423857,20.05,-20.951471862576145,0.26,2.2,0.26,0],[-0.39999999999999997,20.05,-20.6,0.26,2.2,0.26,0],[-1.248528137423857,20.05,-20.951471862576145,0.26,2.2,0.26,0],[-1.6,20.05,-21.8,0.26,2.2,0.26,0],[-1.2485281374238573,20.05,-22.648528137423856,0.26,2.2,0.26,0],[-0.40000000000000024,20.05,-23,0.26,2.2,0.26,0],[0.4485281374238568,20.05,-22.64852813742386,0.26,2.2,0.26,0]]
    },
    {
      t: 'turned',
      at: [-0.4,-21.8],
      slot: 'roof2',
      color: '84b39c',
      n: 8,
      deg: 22.5,
      layers: [[22.15,1.5],[22.4,1.55],[23,1.15],[24.4,0.9],[26,0.72]]
    },
    {
      t: 'turned',
      at: [-0.4,-21.8],
      slot: 'roof2',
      color: '7d8276',
      n: 8,
      deg: 22.5,
      capBottom: false,
      layers: [[26,0.73],[32.6,0.05]]
    },
    { t: 'finial', near: 1, at: [-0.4,32.5,-21.8], h: 1.8, kind: 'vane' },
    { t: 'clock', near: 1, mass: 6, edge: 2, y: 14.4, r: 0.85 },
    { t: 'door', near: 1, mass: 6, edge: 2, w: 2.1, h: 3.2, head: 'round', surround: 'arch', steps: 0 },
    { t: 'relief', near: 1, mass: 6, edge: 2, w: 2.4, y: 4.1, h: 1.1, d: 0.12, color: 'cbb595' },
    {
      t: 'tower',
      at: [-20.4,20.2],
      n: 'round',
      w: 4.7,
      h: 11.3,
      stages: [2.2,4.6,4.5],
      shrink: 1,
      belfry: false,
      cornice: 'simple',
      top: 'dome',
      topH: 3,
      topColor: 'a9603f',
      topSlot: 'roof',
      ribs: 'c9c6bb',
      over: 0.35,
      finial: 'vane',
      finialH: 1.8
    },
    {
      t: 'tower',
      at: [16,21.7],
      n: 'round',
      w: 4.7,
      h: 11.3,
      stages: [2.2,4.6,4.5],
      shrink: 1,
      belfry: false,
      cornice: 'simple',
      top: 'dome',
      topH: 3,
      topColor: 'a9603f',
      topSlot: 'roof',
      ribs: 'c9c6bb',
      over: 0.35,
      finial: 'vane',
      finialH: 1.8
    },
    {
      t: 'chimneys',
      from: 9,
      at: [[-20.5,-24.3,20.6,1.1,0.8],[-25.9,-18.8,18.9,0.8,1.1],[20.4,-24.2,18,1.1,0.8],[-18.6,16.1,20,0.8,1.1],[15.8,16.1,20,0.8,1.1],[-1.4,16.1,19.4,1.2,0.9]],
      color: '9c5e45'
    },
    {
      t: 'chimneys',
      near: 1,
      from: 9,
      at: [[-20.5,-18.8,19.6,1.1,1.1],[25.7,-19.4,16.4,0.8,1.1],[-12.6,-18.2,14.8,1.1,0.9]],
      color: '9c5e45'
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
