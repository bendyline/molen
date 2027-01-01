// Porto Alegre Public Market: Market of 1869 in Porto Alegre: a square two-storey block in pale yellow with white pilasters, a pedimented pavilion in the middle of each side and round-gabled pavilions at the four corners.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'porto_alegre_public_market',
  title: 'Porto Alegre Public Market',
  anchor: [-51.22782861,-30.02747643],
  heading: 72.051,
  description: 'Market of 1869 in Porto Alegre: a square two-storey block in pale yellow with white pilasters, a pedimented pavilion in the middle of each side and round-gabled pavilions at the four corners.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  bury: 7,
  front: 1,
  tone: {
    wall: 'd4ad74',
    trim: 'e4dfd3',
    roof: 'a5623f',
    roof2: 'b9bcbb',
    base: '7f5a45',
    glass: '474a4c',
    door: '4c3b30',
    gold: 'c9a94b'
  },
  mat: { wall: 'stucco', trim: 'plaster_lime', roof: 'tile_ceramic', roof2: 'metal_standing_seam', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[-44.7,44.2],[43.4,44],[43.3,-43],[-44.7,-43]], holes: [[[-37.6,36.9],[-37.6,-36],[36.4,-36],[36.4,36.9]]] },
      h: 11.2,
      floors: [5.9,5.3],
      face: {
        bay: 3.5,
        w: 1.75,
        h: 0.66,
        head: 'round',
        lights: [2,4],
        surround: 'arch',
        sillAt: 0.1,
        rows: { "0": { w: 2.2, h: 0.72, sillAt: 0.02, glass: '55524d', lights: [2,5] } }
      },
      courtFace: 'blank',
      base: { h: 0.6 },
      courses: [1],
      cornice: 'classical',
      pilasters: { bay: 3.5, w: 0.5, d: 0.14 },
      roof: { type: 'flat', parapet: 1, coping: 'eee9dd', color: 'a5623f' }
    },
    {
      of: { rect: [-0.6,0.45,75.6,74.4,0] },
      y: 11,
      h: 2.3,
      floors: 1,
      face: 'blank',
      color: 'c9ccca',
      roof: { type: 'hip', pitch: 6, over: 0, slot: 'roof2' }
    },
    {
      of: { rect: [-39.75,39.15,11.3,11.3,0] },
      y: 0.01,
      h: 12,
      floors: [5.9,6.1],
      face: {
        bay: 3.1,
        n: 3,
        w: 1.75,
        h: 0.66,
        head: 'round',
        lights: [2,4],
        surround: 'arch',
        edge: 1.2,
        sillAt: 0.08,
        rows: { "0": { w: 2.2, h: 0.72, sillAt: 0.02, glass: '55524d', lights: [2,5] } }
      },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.2,
      pilasters: { bay: 9.6, w: 0.9, d: 0.3 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [38.45,39.1,11.3,11.3,0] },
      y: 0.01,
      h: 12,
      floors: [5.9,6.1],
      face: {
        bay: 3.1,
        n: 3,
        w: 1.75,
        h: 0.66,
        head: 'round',
        lights: [2,4],
        surround: 'arch',
        edge: 1.2,
        sillAt: 0.08,
        rows: { "0": { w: 2.2, h: 0.72, sillAt: 0.02, glass: '55524d', lights: [2,5] } }
      },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.2,
      pilasters: { bay: 9.6, w: 0.9, d: 0.3 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [38.35,-38.1,11.3,11.3,0] },
      y: 0.01,
      h: 12,
      floors: [5.9,6.1],
      face: {
        bay: 3.1,
        n: 3,
        w: 1.75,
        h: 0.66,
        head: 'round',
        lights: [2,4],
        surround: 'arch',
        edge: 1.2,
        sillAt: 0.08,
        rows: { "0": { w: 2.2, h: 0.72, sillAt: 0.02, glass: '55524d', lights: [2,5] } }
      },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.2,
      pilasters: { bay: 9.6, w: 0.9, d: 0.3 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-39.75,-38.1,11.3,11.3,0] },
      y: 0.01,
      h: 12,
      floors: [5.9,6.1],
      face: {
        bay: 3.1,
        n: 3,
        w: 1.75,
        h: 0.66,
        head: 'round',
        lights: [2,4],
        surround: 'arch',
        edge: 1.2,
        sillAt: 0.08,
        rows: { "0": { w: 2.2, h: 0.72, sillAt: 0.02, glass: '55524d', lights: [2,5] } }
      },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.2,
      pilasters: { bay: 9.6, w: 0.9, d: 0.3 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.6,41.6,13.6,6.4,0] },
      y: 0.01,
      h: 13,
      floors: [5.9,7.1],
      face: {
        bay: 4,
        n: 3,
        w: 2.3,
        h: 0.72,
        head: 'round',
        lights: [2,4],
        surround: 'arch',
        edge: 1.1,
        sillAt: 0.06,
        rows: { "0": { w: 2.2, h: 0.7, sillAt: 0.02, glass: '55524d', lights: [2,5], skip: [1] } }
      },
      faces: { "2": 'blank' },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      pilasters: { bay: 4, w: 0.8, d: 0.3 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [40.9,0.5,13.6,6.4,270] },
      y: 0.01,
      h: 13,
      floors: [5.9,7.1],
      face: {
        bay: 4,
        n: 3,
        w: 2.3,
        h: 0.72,
        head: 'round',
        lights: [2,4],
        surround: 'arch',
        edge: 1.1,
        sillAt: 0.06,
        rows: { "0": { w: 2.2, h: 0.7, sillAt: 0.02, glass: '55524d', lights: [2,5], skip: [1] } }
      },
      faces: { "2": 'blank' },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      pilasters: { bay: 4, w: 0.8, d: 0.3 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.6,-40.7,13.6,6.4,180] },
      y: 0.01,
      h: 13,
      floors: [5.9,7.1],
      face: {
        bay: 4,
        n: 3,
        w: 2.3,
        h: 0.72,
        head: 'round',
        lights: [2,4],
        surround: 'arch',
        edge: 1.1,
        sillAt: 0.06,
        rows: { "0": { w: 2.2, h: 0.7, sillAt: 0.02, glass: '55524d', lights: [2,5], skip: [1] } }
      },
      faces: { "2": 'blank' },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      pilasters: { bay: 4, w: 0.8, d: 0.3 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-42.2,0.5,13.6,6.4,90] },
      y: 0.01,
      h: 13,
      floors: [5.9,7.1],
      face: {
        bay: 4,
        n: 3,
        w: 2.3,
        h: 0.72,
        head: 'round',
        lights: [2,4],
        surround: 'arch',
        edge: 1.1,
        sillAt: 0.06,
        rows: { "0": { w: 2.2, h: 0.7, sillAt: 0.02, glass: '55524d', lights: [2,5], skip: [1] } }
      },
      faces: { "2": 'blank' },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      pilasters: { bay: 4, w: 0.8, d: 0.3 },
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 2,
      edge: 0,
      y: 12,
      w: 10.4,
      h: 3,
      thick: 0.9,
      shape: [[0,1],[0.12,0.98],[0.3,0.86],[0.46,0.68],[0.6,0.44],[0.68,0.36],[1,0.34],[1,0]],
      out: 0.12
    },
    {
      t: 'front',
      mass: 2,
      edge: 3,
      y: 12,
      w: 10.4,
      h: 3,
      thick: 0.9,
      shape: [[0,1],[0.12,0.98],[0.3,0.86],[0.46,0.68],[0.6,0.44],[0.68,0.36],[1,0.34],[1,0]],
      out: 0.12
    },
    {
      t: 'front',
      mass: 3,
      edge: 0,
      y: 12,
      w: 10.4,
      h: 3,
      thick: 0.9,
      shape: [[0,1],[0.12,0.98],[0.3,0.86],[0.46,0.68],[0.6,0.44],[0.68,0.36],[1,0.34],[1,0]],
      out: 0.12
    },
    {
      t: 'front',
      mass: 3,
      edge: 1,
      y: 12,
      w: 10.4,
      h: 3,
      thick: 0.9,
      shape: [[0,1],[0.12,0.98],[0.3,0.86],[0.46,0.68],[0.6,0.44],[0.68,0.36],[1,0.34],[1,0]],
      out: 0.12
    },
    {
      t: 'front',
      mass: 4,
      edge: 1,
      y: 12,
      w: 10.4,
      h: 3,
      thick: 0.9,
      shape: [[0,1],[0.12,0.98],[0.3,0.86],[0.46,0.68],[0.6,0.44],[0.68,0.36],[1,0.34],[1,0]],
      out: 0.12
    },
    {
      t: 'front',
      mass: 4,
      edge: 2,
      y: 12,
      w: 10.4,
      h: 3,
      thick: 0.9,
      shape: [[0,1],[0.12,0.98],[0.3,0.86],[0.46,0.68],[0.6,0.44],[0.68,0.36],[1,0.34],[1,0]],
      out: 0.12
    },
    {
      t: 'front',
      mass: 5,
      edge: 2,
      y: 12,
      w: 10.4,
      h: 3,
      thick: 0.9,
      shape: [[0,1],[0.12,0.98],[0.3,0.86],[0.46,0.68],[0.6,0.44],[0.68,0.36],[1,0.34],[1,0]],
      out: 0.12
    },
    {
      t: 'front',
      mass: 5,
      edge: 3,
      y: 12,
      w: 10.4,
      h: 3,
      thick: 0.9,
      shape: [[0,1],[0.12,0.98],[0.3,0.86],[0.46,0.68],[0.6,0.44],[0.68,0.36],[1,0.34],[1,0]],
      out: 0.12
    },
    {
      near: 1,
      t: 'front',
      mass: 2,
      edge: 0,
      y: 14.7,
      w: 2.8,
      h: 1.5,
      thick: 0.6,
      color: 'c9c2b2',
      shape: [[0,1],[0.2,0.9],[0.34,0.56],[0.7,0.5],[0.84,0.16],[1,0.1],[1,0]],
      out: 0.05
    },
    {
      near: 1,
      t: 'front',
      mass: 2,
      edge: 3,
      y: 14.7,
      w: 2.8,
      h: 1.5,
      thick: 0.6,
      color: 'c9c2b2',
      shape: [[0,1],[0.2,0.9],[0.34,0.56],[0.7,0.5],[0.84,0.16],[1,0.1],[1,0]],
      out: 0.05
    },
    {
      near: 1,
      t: 'front',
      mass: 3,
      edge: 0,
      y: 14.7,
      w: 2.8,
      h: 1.5,
      thick: 0.6,
      color: 'c9c2b2',
      shape: [[0,1],[0.2,0.9],[0.34,0.56],[0.7,0.5],[0.84,0.16],[1,0.1],[1,0]],
      out: 0.05
    },
    {
      near: 1,
      t: 'front',
      mass: 3,
      edge: 1,
      y: 14.7,
      w: 2.8,
      h: 1.5,
      thick: 0.6,
      color: 'c9c2b2',
      shape: [[0,1],[0.2,0.9],[0.34,0.56],[0.7,0.5],[0.84,0.16],[1,0.1],[1,0]],
      out: 0.05
    },
    {
      near: 1,
      t: 'front',
      mass: 4,
      edge: 1,
      y: 14.7,
      w: 2.8,
      h: 1.5,
      thick: 0.6,
      color: 'c9c2b2',
      shape: [[0,1],[0.2,0.9],[0.34,0.56],[0.7,0.5],[0.84,0.16],[1,0.1],[1,0]],
      out: 0.05
    },
    {
      near: 1,
      t: 'front',
      mass: 4,
      edge: 2,
      y: 14.7,
      w: 2.8,
      h: 1.5,
      thick: 0.6,
      color: 'c9c2b2',
      shape: [[0,1],[0.2,0.9],[0.34,0.56],[0.7,0.5],[0.84,0.16],[1,0.1],[1,0]],
      out: 0.05
    },
    {
      near: 1,
      t: 'front',
      mass: 5,
      edge: 2,
      y: 14.7,
      w: 2.8,
      h: 1.5,
      thick: 0.6,
      color: 'c9c2b2',
      shape: [[0,1],[0.2,0.9],[0.34,0.56],[0.7,0.5],[0.84,0.16],[1,0.1],[1,0]],
      out: 0.05
    },
    {
      near: 1,
      t: 'front',
      mass: 5,
      edge: 3,
      y: 14.7,
      w: 2.8,
      h: 1.5,
      thick: 0.6,
      color: 'c9c2b2',
      shape: [[0,1],[0.2,0.9],[0.34,0.56],[0.7,0.5],[0.84,0.16],[1,0.1],[1,0]],
      out: 0.05
    },
    {
      t: 'front',
      mass: 6,
      edge: 0,
      y: 13,
      w: 13.6,
      h: 2.7,
      thick: 1,
      shape: [[0,1],[0.76,0.3],[0.77,0.26],[1,0.24],[1,0]],
      out: 0.25
    },
    {
      near: 1,
      t: 'front',
      mass: 6,
      edge: 0,
      y: 15.5,
      w: 4.6,
      h: 1.9,
      thick: 0.6,
      color: 'c2bbaa',
      shape: [[0,1],[0.12,0.92],[0.2,0.62],[0.5,0.5],[0.62,0.24],[0.9,0.16],[1,0]],
      out: 0.1
    },
    { near: 2, t: 'relief', mass: 6, edge: 0, u: 0.5, y: 13.45, w: 5, h: 0.9, d: 0.36, slot: 'trim', color: 'c9c2b2' },
    {
      near: 1,
      t: 'window',
      mass: 6,
      edge: 0,
      y: 0,
      w: 3.6,
      h: 5.2,
      head: 'round',
      glass: '35302c',
      lights: [4,4],
      trim: 'eee9dd'
    },
    {
      t: 'front',
      mass: 7,
      edge: 0,
      y: 13,
      w: 13.6,
      h: 2.7,
      thick: 1,
      shape: [[0,1],[0.76,0.3],[0.77,0.26],[1,0.24],[1,0]],
      out: 0.25
    },
    {
      near: 1,
      t: 'front',
      mass: 7,
      edge: 0,
      y: 15.5,
      w: 4.6,
      h: 1.9,
      thick: 0.6,
      color: 'c2bbaa',
      shape: [[0,1],[0.12,0.92],[0.2,0.62],[0.5,0.5],[0.62,0.24],[0.9,0.16],[1,0]],
      out: 0.1
    },
    { near: 2, t: 'relief', mass: 7, edge: 0, u: 0.5, y: 13.45, w: 5, h: 0.9, d: 0.36, slot: 'trim', color: 'c9c2b2' },
    {
      near: 1,
      t: 'window',
      mass: 7,
      edge: 0,
      y: 0,
      w: 3.6,
      h: 5.2,
      head: 'round',
      glass: '35302c',
      lights: [4,4],
      trim: 'eee9dd'
    },
    {
      t: 'front',
      mass: 8,
      edge: 0,
      y: 13,
      w: 13.6,
      h: 2.7,
      thick: 1,
      shape: [[0,1],[0.76,0.3],[0.77,0.26],[1,0.24],[1,0]],
      out: 0.25
    },
    {
      near: 1,
      t: 'front',
      mass: 8,
      edge: 0,
      y: 15.5,
      w: 4.6,
      h: 1.9,
      thick: 0.6,
      color: 'c2bbaa',
      shape: [[0,1],[0.12,0.92],[0.2,0.62],[0.5,0.5],[0.62,0.24],[0.9,0.16],[1,0]],
      out: 0.1
    },
    { near: 2, t: 'relief', mass: 8, edge: 0, u: 0.5, y: 13.45, w: 5, h: 0.9, d: 0.36, slot: 'trim', color: 'c9c2b2' },
    {
      near: 1,
      t: 'window',
      mass: 8,
      edge: 0,
      y: 0,
      w: 3.6,
      h: 5.2,
      head: 'round',
      glass: '35302c',
      lights: [4,4],
      trim: 'eee9dd'
    },
    {
      t: 'front',
      mass: 9,
      edge: 0,
      y: 13,
      w: 13.6,
      h: 2.7,
      thick: 1,
      shape: [[0,1],[0.76,0.3],[0.77,0.26],[1,0.24],[1,0]],
      out: 0.25
    },
    {
      near: 1,
      t: 'front',
      mass: 9,
      edge: 0,
      y: 15.5,
      w: 4.6,
      h: 1.9,
      thick: 0.6,
      color: 'c2bbaa',
      shape: [[0,1],[0.12,0.92],[0.2,0.62],[0.5,0.5],[0.62,0.24],[0.9,0.16],[1,0]],
      out: 0.1
    },
    { near: 2, t: 'relief', mass: 9, edge: 0, u: 0.5, y: 13.45, w: 5, h: 0.9, d: 0.36, slot: 'trim', color: 'c9c2b2' },
    {
      near: 1,
      t: 'window',
      mass: 9,
      edge: 0,
      y: 0,
      w: 3.6,
      h: 5.2,
      head: 'round',
      glass: '35302c',
      lights: [4,4],
      trim: 'eee9dd'
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'c2bbaa',
      at: [[-6.6,13.6,44.2,0.9,2.1,0.9,0],[5.4,13.6,44.2,0.9,2.1,0.9,0],[43.5,13.6,6.5,0.9,2.1,0.9,270],[43.5,13.6,-5.5,0.9,2.1,0.9,270],[5.4,13.6,-43.3,0.9,2.1,0.9,180],[-6.6,13.6,-43.3,0.9,2.1,0.9,180],[-44.8,13.6,-5.5,0.9,2.1,0.9,90],[-44.8,13.6,6.5,0.9,2.1,0.9,90]]
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
