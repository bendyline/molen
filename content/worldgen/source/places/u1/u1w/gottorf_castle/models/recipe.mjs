// Gottorf Castle: Gottorf Castle: a long white palace with dark slate roofs and a middle tower crowned by a green lantern over a sandstone portal.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gottorf_castle',
  title: 'Gottorf Castle',
  anchor: [9.541327,54.5118643],
  heading: 355,
  description: 'Gottorf Castle: a long white palace with dark slate roofs and a middle tower crowned by a green lantern over a sandstone portal.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -67.8,
    z: -38.4,
    step: 6,
    nx: 24,
    h: [-4.7,-4.5,-4.2,-4.1,-3.9,-3.7,-3.5,-3.3,-3.1,-2.9,-2.8,-2.7,-2.7,-2.7,-2.8,-3,-3.1,-3.2,-3.5,-3.7,-4,-4.2,-4.5,-4.7,-4.4,-4.1,-3.9,-3.7,-3.5,-3.3,-3.1,-2.8,-2.6,-2.5,-2.3,-2.2,-2.1,-2.2,-2.3,-2.4,-2.6,-2.8,-3.1,-3.4,-3.7,-3.9,-4.2,-4.4,-4.1,-3.8,-3.5,-3.3,-3.1,-2.9,-2.6,-2.4,-2.2,-2,-1.8,-1.7,-1.6,-1.6,-1.7,-1.8,-2.1,-2.4,-2.7,-3,-3.3,-3.6,-3.9,-4.2,-3.8,-3.5,-3.2,-3,-2.7,-2.4,-2.2,-2,-1.8,-1.6,-1.4,-1.3,-1.2,-1.2,-1.3,-1.4,-1.7,-2,-2.3,-2.6,-3,-3.3,-3.6,-3.9,-3.5,-3.2,-2.9,-2.7,-2.4,-2.1,-1.9,-1.6,-1.4,-1.1,-1,-0.8,-0.8,-0.8,-0.9,-1.1,-1.3,-1.6,-1.9,-2.2,-2.6,-2.9,-3.3,-3.6,-3.3,-3,-2.7,-2.4,-2.1,-1.8,-1.6,-1.3,-1,-0.7,-0.6,-0.4,-0.4,-0.5,-0.6,-0.7,-1,-1.2,-1.6,-1.9,-2.3,-2.6,-3,-3.3,-3,-2.7,-2.4,-2.1,-1.9,-1.6,-1.3,-1,-0.7,-0.4,-0.2,-0.1,-0.1,-0.1,-0.3,-0.4,-0.6,-0.9,-1.2,-1.6,-2,-2.3,-2.7,-3,-2.8,-2.5,-2.2,-1.9,-1.6,-1.3,-1,-0.7,-0.4,-0.1,0,0.1,0.2,0.2,0.1,-0.1,-0.4,-0.6,-1,-1.3,-1.7,-2,-2.4,-2.8,-2.6,-2.3,-2,-1.7,-1.4,-1.1,-0.7,-0.4,-0.2,0.1,0.2,0.3,0.4,0.4,0.3,0.1,-0.1,-0.4,-0.7,-1,-1.4,-1.8,-2.2,-2.6,-2.4,-2.1,-1.8,-1.5,-1.1,-0.8,-0.5,-0.2,0,0.3,0.4,0.5,0.6,0.6,0.5,0.3,0.1,-0.2,-0.5,-0.9,-1.2,-1.6,-2.1,-2.4,-2.3,-2,-1.7,-1.4,-1,-0.6,-0.3,0,0.2,0.4,0.6,0.7,0.8,0.7,0.6,0.4,0.3,-0.1,-0.4,-0.7,-1.1,-1.5,-1.9,-2.4,-2.2,-1.8,-1.5,-1.2,-0.8,-0.4,-0.1,0.2,0.4,0.6,0.8,0.9,0.9,0.9,0.8,0.6,0.3,0,-0.3,-0.7,-1.1,-1.5,-1.9,-2.3,-2.1,-1.6,-1.3,-1,-0.6,-0.2,0.1,0.4,0.6,0.8,0.9,1,1,1,0.9,0.6,0.4,0.1,-0.2,-0.6,-1,-1.4,-1.8,-2.3,-2,-1.6,-1.2,-0.9,-0.4,0,0.3,0.6,0.8,1,1.1,1.1,1.1,1,0.9,0.7,0.4,0.1,-0.2,-0.6,-1.1,-1.5,-2,-2.4,-2,-1.6,-1.2,-0.7,-0.2,0.2,0.5,0.7,1,1.1,1.2,1.3,1.3,1.2,1,0.7,0.4,0.1,-0.3,-0.7,-1.2,-1.7,-2.1,-2.5]
  }
};

const design = {
  front: 0,
  tone: { wall: 'ebe8e0', trim: 'd6d0c0', roof: '4a5057', base: 'bdb09a', glass: '353e48', door: '3c3026' },
  mat: { wall: 'stucco', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-0.6,26,124.8,16.6,0] },
      h: 17,
      floors: [3,4.4,4.4,3.6],
      face: {
        style: 'classical',
        bay: 4.2,
        w: 1.5,
        h: 0.6,
        surround: 'flat',
        lights: [2,4],
        rows: { "0": { h: 0.45, surround: 'none' }, "3": { h: 0.45 } }
      },
      base: { h: 2.6, out: 0.15, color: 'c3b7a0' },
      courses: [3],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 46, over: 0.5 }
    },
    {
      of: { rect: [-0.5,29,13.4,13,0] },
      h: 27.5,
      y: 0.02,
      floors: [3,4.4,4.4,3.6,4.2,5.4],
      face: { style: 'classical', bay: 4, w: 1.5, h: 0.55, surround: 'flat', edge: 0.9, rows: { "0": { h: 0.4 } } },
      base: { h: 2.6, out: 0.15, color: 'c3b7a0' },
      courses: [3,4,5],
      cornice: 'classical',
      quoins: 'd6d0c0',
      roof: { type: 'pyramid', rise: 3.6, over: 0.6 }
    },
    {
      of: { ring: [[-56.5,-19.9],[-40.6,-19.9],[-42.6,18],[-63.2,18]] },
      h: 14.5,
      floors: 4,
      face: { style: 'classical', bay: 4.2, w: 1.4, h: 0.55, surround: 'none' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 46, over: 0.4 }
    },
    {
      of: { rect: [-10.7,-18.3,66,21.4,2.9] },
      h: 13.6,
      floors: 4,
      face: { style: 'classical', bay: 4.2, w: 1.4, h: 0.55, surround: 'none' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 42, over: 0.4 }
    },
    {
      of: { ring: [[9.9,-17.2],[21.5,-18.1],[24.7,18],[12.8,18]] },
      h: 14,
      floors: 4,
      face: { style: 'classical', bay: 4, w: 1.3, h: 0.55, surround: 'none' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 44, over: 0.4 }
    },
    {
      of: { circle: [-55.8,-26.6,7,10,18] },
      h: 12,
      floors: 3,
      face: { style: 'classical', bay: 4.4, w: 1.2, edge: 0.3 },
      cornice: 'simple',
      roof: { type: 'cone', rise: 6.5, over: 0.6 }
    },
    {
      of: { rect: [-48.5,-20.5,15,13,0] },
      h: 14.2,
      floors: 4,
      face: { style: 'classical', bay: 4, w: 1.3, surround: 'none' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 44 }
    },
    {
      of: { circle: [-40.3,3.6,3.6,6,0] },
      h: 19,
      y: 0.02,
      floors: 5,
      face: { style: 'classical', bay: 2.6, w: 0.9, edge: 0.3 },
      cornice: 'simple',
      roof: { type: 'bell', rise: 4.2, color: '5d7d6c', finial: 'spire' }
    },
    {
      of: { circle: [10.2,2.1,3.4,6,0] },
      h: 19,
      y: 0.02,
      floors: 5,
      face: { style: 'classical', bay: 2.6, w: 0.9, edge: 0.3 },
      cornice: 'simple',
      roof: { type: 'bell', rise: 4.2, color: '5d7d6c', finial: 'spire' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-0.5,29],
      w: 7,
      n: 8,
      y: 29.6,
      h: 5.4,
      belfry: { n: 1, w: 1.5, h: 0.65 },
      cornice: 'simple',
      top: 'none',
      color: '6b927d'
    },
    {
      t: 'dome',
      at: [-0.5,29],
      y: 35,
      r: 4,
      n: 8,
      drum: 0.2,
      rise: 3.4,
      shape: 'bell',
      ribs: 8,
      wins: 0,
      dome: '6b927d',
      roofSlot: 'wall',
      lantern: 3,
      lanternR: 1.4,
      finial: 'spire',
      finialH: 3.4
    },
    { t: 'clock', near: 1, mass: 1, edge: 0, y: 24.3, r: 1.3 },
    {
      t: 'portico',
      near: 1,
      mass: 1,
      edge: 0,
      w: 7.2,
      depth: 1.1,
      h: 7.4,
      n: 4,
      r: 0.36,
      order: 'ionic',
      ped: 1.8,
      color: 'bfae8c'
    },
    { t: 'door', mass: 1, edge: 0, w: 2.8, h: 4.6, head: 'round', surround: 'arch' },
    { t: 'window', mass: 1, edge: 0, y: 9.9, w: 2.2, h: 3, head: 'round', surround: 'pediment' },
    { t: 'dormers', near: 1, mass: 0, edges: [0,2], bay: 8.4, w: 1.5, h: 1.3, roof: 'hip' },
    { t: 'chimneys', at: [[-52,26,27],[-34,26,27],[-18,26,27],[18,26,27],[34,26,27],[52,26,27]] }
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
