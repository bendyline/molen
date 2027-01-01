// St Colman's Cathedral, Cobh: St Colman's Cathedral above Cork Harbour in Cobh: grey Gothic Revival walls with slate roofs, rose windows and pinnacles, and a single tall tower and spire at one side of the west front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_colman_s_cathedral_cobh',
  title: 'St Colman\'s Cathedral, Cobh',
  anchor: [-8.29375463,51.85147131],
  heading: 97.59464337,
  description: 'St Colman\'s Cathedral above Cork Harbour in Cobh: grey Gothic Revival walls with slate roofs, rose windows and pinnacles, and a single tall tower and spire at one side of the west front.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -22.8,
    z: -34.6,
    step: 6,
    nx: 9,
    h: [2.4,1.5,0.6,-0.3,-1.5,-2.6,-3.8,-5,-6.4,2.6,1.7,0.8,-0.1,-1.2,-2.3,-3.4,-4.6,-6,2.8,2,1.1,0.2,-0.8,-1.9,-3,-4.2,-5.6,3,2.2,1.4,0.5,-0.5,-1.6,-2.8,-4,-5.3,3.2,2.4,1.6,0.7,-0.3,-1.4,-2.5,-3.7,-5.1,3.3,2.6,1.7,0.8,-0.2,-1.3,-2.5,-3.8,-5.1,3.3,2.6,1.8,0.8,-0.2,-1.3,-2.5,-3.8,-5.2,3.3,2.5,1.8,0.7,-0.3,-1.5,-2.6,-4,-5.3,3,2.3,1.5,0.5,-0.5,-1.7,-2.8,-4.2,-5.6,2.8,2,1.1,0.1,-0.9,-2.1,-3.3,-4.6,-5.9,2.4,1.5,0.6,-0.4,-1.4,-2.6,-3.7,-5,-6.3,1.9,1,0,-1.1,-2.1,-3.2,-4.4,-5.6,-6.9,1.2,0.2,-0.8,-1.8,-2.9,-4,-5.1,-6.3,-7.5]
  }
};

const design = {
  front: 26,
  tone: { wall: 'a9a69a', trim: 'c9c4b4', roof: '6d837c', base: '8a877c', glass: '30363d', door: '4a3526' },
  mat: { wall: 'stone_limestone', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-0.4,9,13,44,0] },
      h: 22,
      floors: [12,10],
      face: { style: 'lancet', bay: 4, w: 1.5, h: 0.7, trim: 'c9c4b4', glass: '30363d', lights: [2,4], rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 52, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [-0.6,12.6,25.6,32,0] },
      h: 11,
      floors: 1,
      face: { style: 'lancet', bay: 4, w: 1.5, h: 0.7, trim: 'c9c4b4', glass: '30363d', lights: [2,4] },
      base: { h: 1.2 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [0,-8.4,35.6,11.4,0] },
      h: 22,
      floors: [12,10],
      face: {
        style: 'lancet',
        bay: 3.6,
        w: 1.5,
        h: 0.7,
        trim: 'c9c4b4',
        glass: '30363d',
        lights: [2,4],
        rows: { "1": { style: 'arched', h: 0.55 } }
      },
      faces: {
        "1": { style: 'lancet', bay: 4, w: 1.5, h: 0.7, trim: 'c9c4b4', glass: '30363d', lights: [2,4], n: 3 },
        "3": { style: 'lancet', bay: 4, w: 1.5, h: 0.7, trim: 'c9c4b4', glass: '30363d', lights: [2,4], n: 3 }
      },
      base: { h: 1.2 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 52, verge: 'coped' }
    },
    {
      of: { rect: [0,-19,13,10,0] },
      h: 22,
      floors: [12,10],
      face: { style: 'lancet', bay: 4, w: 1.5, h: 0.7, trim: 'c9c4b4', glass: '30363d', lights: [2,4] },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 52, dir: 90, verge: 'coped' }
    },
    {
      of: { apse: [0,-23.6,5.2,180,8,0] },
      y: 8.9,
      h: 9.1,
      floors: 1,
      face: { style: 'lancet', bay: 4, w: 1.5, h: 0.7, trim: 'c9c4b4', glass: '30363d', lights: [2,4] },
      base: { h: 1.2 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 7 }
    },
    {
      of: { apse: [0,-21,9.4,180,10,0] },
      h: 9,
      floors: 1,
      face: { style: 'lancet', bay: 3.4, w: 1.5, h: 0.6, trim: 'c9c4b4', glass: '30363d', lights: [2,4] },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'rose', mass: 0, edge: 0, y: 19, r: 3.6, petals: 12, trim: 'c9c4b4' },
    { t: 'window', mass: 0, edge: 0, x: 2.9, y: 9.4, w: 1.4, h: 4.6, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, x: 5.3, y: 9.4, w: 1.4, h: 4.6, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, x: 7.7, y: 9.4, w: 1.4, h: 4.6, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, x: 10.1, y: 9.4, w: 1.4, h: 4.6, head: 'pointed' },
    {
      t: 'portal',
      mass: 0,
      edge: 0,
      w: 6,
      h: 6.4,
      d: 1.4,
      doorW: 3,
      doorH: 4.6,
      head: 'pointed',
      rise: 3.6,
      roofColor: 'c9c4b4'
    },
    {
      t: 'tower',
      at: [-6.6,31],
      w: 2.2,
      n: 8,
      h: 28,
      stages: [2,1],
      belfry: { n: 1, w: 0.6, h: 0.6, head: 'pointed' },
      top: 'spire',
      topH: 8,
      topColor: 'c9c4b4',
      topSlot: 'wall',
      finial: false
    },
    {
      t: 'tower',
      at: [5.8,31],
      w: 2.2,
      n: 8,
      h: 28,
      stages: [2,1],
      belfry: { n: 1, w: 0.6, h: 0.6, head: 'pointed' },
      top: 'spire',
      topH: 8,
      topColor: 'c9c4b4',
      topSlot: 'wall',
      finial: false
    },
    { t: 'rose', mass: 2, edge: 1, y: 17.5, r: 3.2, petals: 12, trim: 'c9c4b4' },
    { t: 'rose', mass: 2, edge: 3, y: 17.5, r: 3.2, petals: 12, trim: 'c9c4b4' },
    {
      t: 'tower',
      at: [-17.6,-14],
      w: 1.9,
      n: 8,
      h: 25,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 7,
      topColor: 'c9c4b4',
      topSlot: 'wall',
      finial: false
    },
    {
      t: 'tower',
      at: [-17.6,-2.8],
      w: 1.9,
      n: 8,
      h: 25,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 7,
      topColor: 'c9c4b4',
      topSlot: 'wall',
      finial: false
    },
    {
      t: 'tower',
      at: [17.6,-14],
      w: 1.9,
      n: 8,
      h: 25,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 7,
      topColor: 'c9c4b4',
      topSlot: 'wall',
      finial: false
    },
    {
      t: 'tower',
      at: [17.6,-2.8],
      w: 1.9,
      n: 8,
      h: 25,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 7,
      topColor: 'c9c4b4',
      topSlot: 'wall',
      finial: false
    },
    {
      t: 'tower',
      at: [13.2,26],
      w: 9.6,
      h: 46,
      stages: [13,11,12,10],
      shrink: 0.97,
      faces: { "1": { style: 'lancet', bay: 3.6, w: 1.3, h: 0.6 }, "2": { style: 'lancet', bay: 3, w: 1.2, h: 0.7 } },
      belfry: { n: 2, w: 1.7, h: 0.74, head: 'pointed' },
      buttress: true,
      cornice: 'corbel',
      top: 'none',
      clock: { r: 1.7, at: 0.52 },
      y: 0.02
    },
    {
      t: 'tower',
      at: [13.2,26],
      y: 46,
      w: 7.4,
      n: 8,
      h: 11,
      stages: 1,
      belfry: { n: 1, w: 1.4, h: 0.7, head: 'pointed' },
      cornice: 'corbel',
      top: 'spire',
      topH: 32,
      topColor: 'a19e93',
      topSlot: 'wall',
      finial: 'cross'
    },
    {
      t: 'tower',
      at: [9.5,22.3],
      y: 46,
      w: 1.7,
      n: 8,
      h: 3,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 11,
      topColor: 'c9c4b4',
      topSlot: 'wall',
      finial: false,
      near: 1
    },
    {
      t: 'tower',
      at: [16.9,22.3],
      y: 46,
      w: 1.7,
      n: 8,
      h: 3,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 11,
      topColor: 'c9c4b4',
      topSlot: 'wall',
      finial: false,
      near: 1
    },
    {
      t: 'tower',
      at: [9.5,29.7],
      y: 46,
      w: 1.7,
      n: 8,
      h: 3,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 11,
      topColor: 'c9c4b4',
      topSlot: 'wall',
      finial: false,
      near: 1
    },
    {
      t: 'tower',
      at: [16.9,29.7],
      y: 46,
      w: 1.7,
      n: 8,
      h: 3,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 11,
      topColor: 'c9c4b4',
      topSlot: 'wall',
      finial: false,
      near: 1
    },
    { t: 'buttresses', mass: 1, edges: [1,3], bay: 5, w: 0.9, d: 1.2, h: 11, pinnacle: 2.6 },
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 5, w: 0.6, d: 0.7, h: 22, pinnacle: 2.2 }
  ],
  bury: 1.15
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
