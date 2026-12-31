// Benaki Museum: A neoclassical mansion in Athens that became the Benaki Museum: cream walls, a Doric entrance porch and a balustraded roof with a small raised pavilion.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'benaki_museum',
  title: 'Benaki Museum',
  anchor: [23.74034057,37.97601816],
  heading: 9.462,
  description: 'A neoclassical mansion in Athens that became the Benaki Museum: cream walls, a Doric entrance porch and a balustraded roof with a small raised pavilion.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -22,
    z: -17.1,
    step: 6,
    nx: 9,
    h: [1.7,1.7,1.6,1.5,1.5,1.4,1.4,1.5,1.6,1.1,1.1,1.1,1,0.9,0.9,1,1,1.2,0.6,0.6,0.5,0.5,0.4,0.4,0.5,0.6,0.7,0,0,0,-0.1,-0.1,-0.1,0,0.1,0.3,-0.5,-0.5,-0.6,-0.6,-0.6,-0.6,-0.5,-0.4,-0.2,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1,-0.8,-0.6,-1.6,-1.6,-1.7,-1.7,-1.6,-1.5,-1.4,-1.2,-0.9,-2.1,-2.1,-2.1,-2.1,-2,-1.9,-1.8,-1.5,-1.2]
  }
};

const design = {
  tone: { wall: 'e4dbc9', trim: 'eee7d8', roof: 'b9b2a4', base: 'c9bfae', glass: '55595a', door: '5a4636' },
  mat: { wall: 'plaster_lime', trim: 'stone_marble', roof: 'membrane', base: 'stone_marble' },
  masses: [
    {
      of: { ring: [[-1,3],[-0.9,12.3],[17.6,11.8],[16.9,-12.4],[-1,-12]] },
      h: 12.8,
      floors: [1.7,5.6,5.2],
      face: {
        style: 'classical',
        bay: 3.5,
        w: 1.35,
        h: 0.58,
        lights: [2,3],
        surround: 'flat',
        glass: '55595a',
        frame: 'd9d4c8',
        rows: {
          "0": { style: 'modern', bay: 3.5, w: 1.1, h: 0.3, lights: [2,1], sillAt: 0.4 },
          "1": {
            style: 'classical',
            bay: 3.5,
            w: 1.4,
            h: 0.66,
            lights: [2,3],
            surround: 'lintel',
            glass: '55595a',
            frame: 'd9d4c8'
          },
          "2": {
            style: 'classical',
            bay: 3.5,
            w: 1.4,
            h: 0.62,
            lights: [2,3],
            surround: 'pediment',
            glass: '55595a',
            frame: 'd9d4c8'
          }
        }
      },
      base: { h: 1.6 },
      courses: [1,2],
      cornice: 'classical',
      dentils: true,
      corniceScale: 1.15,
      quoins: true,
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-17.3,-11.2],[-16.5,12],[-7.4,12],[-7.6,-11.6]] },
      h: 12.8,
      floors: [1.7,5.6,5.2],
      face: {
        style: 'classical',
        bay: 3.5,
        w: 1.35,
        h: 0.58,
        lights: [2,3],
        surround: 'flat',
        glass: '55595a',
        frame: 'd9d4c8',
        rows: {
          "0": { style: 'modern', bay: 3.5, w: 1.1, h: 0.3, lights: [2,1], sillAt: 0.4 },
          "1": {
            style: 'classical',
            bay: 3.5,
            w: 1.4,
            h: 0.66,
            lights: [2,3],
            surround: 'lintel',
            glass: '55595a',
            frame: 'd9d4c8'
          },
          "2": {
            style: 'classical',
            bay: 3.5,
            w: 1.4,
            h: 0.62,
            lights: [2,3],
            surround: 'pediment',
            glass: '55595a',
            frame: 'd9d4c8'
          }
        }
      },
      faces: {  },
      base: { h: 1.6 },
      courses: [1,2],
      cornice: 'classical',
      dentils: true,
      corniceScale: 1.15,
      quoins: true,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-4.2,-2,7.4,19.4,-1] },
      h: 12.4,
      floors: [1.7,5.6,5.1],
      face: {
        style: 'classical',
        bay: 3.5,
        w: 1.35,
        h: 0.58,
        lights: [2,3],
        surround: 'flat',
        glass: '55595a',
        frame: 'd9d4c8',
        rows: {
          "0": { style: 'modern', bay: 3.5, w: 1.1, h: 0.3, lights: [2,1], sillAt: 0.4 },
          "1": {
            style: 'classical',
            bay: 3.5,
            w: 1.4,
            h: 0.66,
            lights: [2,3],
            surround: 'lintel',
            glass: '55595a',
            frame: 'd9d4c8'
          },
          "2": {
            style: 'classical',
            bay: 3.5,
            w: 1.4,
            h: 0.62,
            lights: [2,3],
            surround: 'pediment',
            glass: '55595a',
            frame: 'd9d4c8'
          }
        }
      },
      base: { h: 1.6 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [8.6,1,8.6,6.4,-1] },
      y: 12.8,
      h: 3,
      floors: 1,
      face: {
        style: 'classical',
        bay: 2.6,
        w: 1.1,
        h: 0.58,
        lights: [2,3],
        surround: 'flat',
        glass: '55595a',
        frame: 'd9d4c8',
        rows: {  }
      },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [3,-7.4,24,6,-1] },
      y: 12.4,
      h: 3.2,
      floors: 1,
      face: { style: 'curtain', h: 0.7, glass: '6d7b80' },
      cornice: 'modern',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: [1,2,0], near: 1 },
    { t: 'balustrade', mass: 1, edges: [0,1,2], near: 1 },
    {
      t: 'portico',
      mass: 0,
      edge: 1,
      w: 9.2,
      depth: 4,
      y: 1.6,
      h: 5.7,
      n: 4,
      r: 0.42,
      order: 'doric',
      entab: 1.25,
      ped: 0,
      rail: true,
      rows: 2,
      color: 'f0ebdf',
      steps: 9
    },
    { t: 'door', mass: 0, edge: 1, y: 1.6, w: 2.2, h: 3.6, head: 'flat', surround: 'flat', color: '3d342c' },
    { t: 'window', mass: 0, edge: 1, y: 8.2, w: 1.7, h: 3.1, head: 'flat', lights: [2,3], glass: '55595a' },
    { t: 'balcony', mass: 0, edge: 2, u: 0.22, w: 3, y: 7.4, depth: 1, color: 'eee7d8', near: 2 },
    { t: 'balcony', mass: 0, edge: 2, u: 0.5, w: 3, y: 7.4, depth: 1, color: 'eee7d8', near: 2 },
    { t: 'balcony', mass: 0, edge: 2, u: 0.78, w: 3, y: 7.4, depth: 1, color: 'eee7d8', near: 2 },
    { t: 'balcony', mass: 1, edge: 1, w: 5, y: 7.4, depth: 0.9, near: 2 },
    { t: 'relief', mass: 1, edge: 1, y: 8.2, w: 5.4, h: 3, d: 0.16, near: 1 },
    {
      t: 'relief',
      mass: 1,
      edge: 1,
      x: 2.8499999999999996,
      y: 8.4,
      w: 1.2,
      h: 2.6,
      d: 0.2,
      slot: 'glass',
      color: '55595a',
      near: 1
    },
    { t: 'relief', mass: 1, edge: 1, x: 4.55, y: 8.4, w: 1.2, h: 2.6, d: 0.2, slot: 'glass', color: '55595a', near: 1 },
    { t: 'relief', mass: 1, edge: 1, x: 6.25, y: 8.4, w: 1.2, h: 2.6, d: 0.2, slot: 'glass', color: '55595a', near: 1 },
    { t: 'finial', at: [-0.6000000000000001,13.7,12], h: 1.1, kind: 'ball', color: 'eee7d8' },
    { t: 'finial', at: [17.3,13.7,11.5], h: 1.1, kind: 'ball', color: 'eee7d8' },
    { t: 'finial', at: [8,13.7,11.75], h: 1.1, kind: 'ball', color: 'eee7d8' },
    { t: 'finial', at: [16.95,13.7,0], h: 1.1, kind: 'ball', color: 'eee7d8' },
    { t: 'finial', at: [16.599999999999998,13.7,-12.1], h: 1.1, kind: 'ball', color: 'eee7d8' },
    { t: 'finial', at: [-16.2,13.7,11.7], h: 1.1, kind: 'ball', color: 'eee7d8' },
    { t: 'finial', at: [-7.1000000000000005,13.7,11.7], h: 1.1, kind: 'ball', color: 'eee7d8' },
    { t: 'flag', at: [4.4,12.8,12.4], h: 4.4, color: '2f55a0' },
    { t: 'flag', at: [10.6,12.8,12.2], h: 4.4, color: '27418c' },
    { t: 'door', mass: 0, edge: 2, x: 9, y: 0.2, w: 1.8, h: 3.4, surround: 'flat', color: '4a3b2e' },
    {
      t: 'wall',
      path: [[-18,17.4],[19.6,16.6],[21,14.4],[20.6,12.4]],
      h: 1.5,
      thick: 0.5,
      slot: 'base',
      color: 'cdbfa9'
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
