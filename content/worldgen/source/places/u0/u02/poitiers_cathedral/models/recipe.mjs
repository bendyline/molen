// Poitiers Cathedral: Poitiers Cathedral: a broad pale limestone hall church whose west front has three deep arched portals, a rose window and a steep gable between two unequal square towers, with one great roof running to a flat east end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'poitiers_cathedral',
  title: 'Poitiers Cathedral',
  anchor: [0.34932743,46.58034068],
  heading: 118.61045967,
  description: 'Poitiers Cathedral: a broad pale limestone hall church whose west front has three deep arched portals, a rose window and a steep gable between two unequal square towers, with one great roof running to a flat east end.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -37.3,
    z: -55.9,
    step: 6,
    nx: 14,
    h: [-2.3,-2.2,-2.1,-2,-1.9,-1.8,-1.7,-1.7,-1.6,-1.5,-1.4,-1.4,-1.4,-1.4,-2,-2,-1.9,-1.8,-1.7,-1.6,-1.5,-1.4,-1.3,-1.2,-1.2,-1.2,-1.1,-1.2,-1.8,-1.8,-1.7,-1.6,-1.5,-1.4,-1.3,-1.2,-1.2,-1.1,-1,-1,-1,-1,-1.6,-1.6,-1.5,-1.4,-1.2,-1.1,-1.1,-1,-1,-0.9,-0.8,-0.8,-0.8,-0.8,-1.4,-1.3,-1.2,-1.1,-1,-0.9,-0.9,-0.8,-0.8,-0.7,-0.7,-0.6,-0.7,-0.7,-1.3,-1.2,-1.1,-1,-0.9,-0.8,-0.7,-0.6,-0.6,-0.5,-0.5,-0.5,-0.6,-0.6,-1.1,-1,-0.9,-0.8,-0.7,-0.6,-0.5,-0.5,-0.4,-0.4,-0.4,-0.4,-0.5,-0.5,-0.9,-0.8,-0.7,-0.6,-0.5,-0.4,-0.4,-0.4,-0.3,-0.3,-0.3,-0.4,-0.4,-0.5,-0.7,-0.6,-0.5,-0.4,-0.3,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.3,-0.4,-0.5,-0.4,-0.3,-0.2,-0.2,-0.1,-0.1,0,-0.1,-0.1,-0.1,-0.1,-0.2,-0.3,-0.4,-0.2,-0.1,0,0,0.1,0.1,0.1,0,0,0,0,-0.1,-0.2,-0.3,0,0.1,0.2,0.2,0.2,0.2,0.2,0.1,0.1,0.1,0,0,-0.1,-0.3,0.2,0.3,0.4,0.4,0.4,0.3,0.3,0.2,0.2,0.2,0.1,0,-0.1,-0.2,0.4,0.5,0.5,0.6,0.5,0.5,0.4,0.4,0.3,0.2,0.2,0,-0.1,-0.1,0.6,0.7,0.7,0.7,0.7,0.6,0.6,0.5,0.4,0.3,0.2,0,-0.1,-0.1,0.8,0.9,0.9,0.8,0.8,0.7,0.7,0.6,0.5,0.3,0.2,0.1,0,-0.1,1,1,1,1,0.9,0.8,0.7,0.7,0.5,0.5,0.4,0.2,0.1,-0.1,1.1,1.2,1.1,1.1,1,0.9,0.9,0.8,0.7,0.6,0.5,0.4,0.2,0.1,1.2,1.3,1.2,1.2,1.2,1.1,1,0.9,0.8,0.7,0.6,0.5,0.3,0.2,1.3,1.4,1.3,1.3,1.2,1.1,1.1,1,0.9,0.8,0.7,0.5,0.4,0.4]
  }
};

const design = {
  tone: { wall: 'cfc3a8', trim: 'dbd0b6', roof: '55595f', base: 'ab9f86', glass: '353c46', door: '5a4634' },
  mat: { wall: 'stone_limestone', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0.7000000000000011,-1.8000000000000007,37.8,99.6,0] },
      h: 21,
      floors: 1,
      face: { style: 'romanesque', bay: 9.8, w: 2.4, h: 0.6, n: 1 },
      faces: { "0": 'blank' },
      base: { h: 1.6, out: 0.3 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 35, dir: 90, over: 0.3, color: '55595f', gableColor: 'cfc3a8', maxGable: 40, verge: 'coped' }
    },
    {
      of: { rect: [-0.3000000000000007,-9.700000000000001,65.4,18.2,0] },
      h: 19,
      floors: 1,
      face: { style: 'romanesque', bay: 6, w: 2.4, h: 0.6, n: 1 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 34, dir: 0, color: '55595f', gableColor: 'cfc3a8', maxGable: 20, verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-16.8,47.8,8.799999999999999,9.600000000000001,0] },
      h: 37,
      floors: [9,8,8,7,5],
      face: {
        style: 'gothic',
        bay: 2.6,
        w: 1.1,
        h: 0.7,
        surround: 'hood',
        rows: { "0": 'blank', "3": { style: 'arched', w: 0.8 }, "4": { w: 1.4 } }
      },
      courses: [1,2,3,4],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.2 },
      y: 0.02
    },
    {
      of: { rect: [20.9,47.8,9.8,9.600000000000001,0] },
      h: 37,
      floors: [9,8,8,7,5],
      face: {
        style: 'gothic',
        bay: 2.6,
        w: 1.1,
        h: 0.7,
        surround: 'hood',
        rows: { "0": 'blank', "3": { style: 'arched', w: 0.8 }, "4": { w: 1.4 } }
      },
      courses: [1,2,3,4],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.2 },
      y: 0.02
    },
    {
      of: { circle: [-16.8,47.8,3.9,8,22.5] },
      y: 37,
      h: 7,
      floors: 1,
      face: { style: 'gothic', bay: 2.8, w: 1.2, h: 0.7 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 2.4, color: '55595f' }
    }
  ],
  parts: [
    { t: 'front', mass: 0, edge: 0, x: 19.9, w: 28, h: 16, shape: 'triangle', thick: 0.8, out: 0.1, finial: 'cross' },
    { t: 'rose', mass: 0, edge: 0, x: 19.9, y: 16.5, r: 4, petals: 12 },
    { t: 'rose', mass: 0, edge: 0, x: 19.9, y: 28, r: 1.7, petals: 8 },
    { t: 'portal', mass: 0, edge: 0, x: 19.9, w: 10, h: 10, d: 1.6, rise: 5, doorW: 4.4, doorH: 7.6 },
    { t: 'portal', mass: 0, edge: 0, x: 10.299999999999999, w: 7.4, h: 7.6, d: 1.1, rise: 3.6, doorW: 2.8, doorH: 5.6 },
    { t: 'portal', mass: 0, edge: 0, x: 29.5, w: 7.4, h: 7.6, d: 1.1, rise: 3.6, doorW: 2.8, doorH: 5.6 },
    { t: 'turned', at: [19.3,46.4], n: 8, slot: 'trim', layers: [[37,1],[40,1],[44.5,0.1]] },
    { t: 'turned', at: [23.3,46.4], n: 8, slot: 'trim', layers: [[37,1],[40,1],[44.5,0.1]] },
    { t: 'turned', at: [19.3,50.8], n: 8, slot: 'trim', layers: [[37,1],[40,1],[44.5,0.1]] },
    { t: 'turned', at: [23.3,50.8], n: 8, slot: 'trim', layers: [[37,1],[40,1],[44.5,0.1]] },
    { t: 'turned', at: [-12.2,48.6], n: 8, slot: 'trim', layers: [[20,0.8],[31,0.8],[35,0.1]] },
    { t: 'turned', at: [14.6,48.6], n: 8, slot: 'trim', layers: [[20,0.8],[31,0.8],[35,0.1]] },
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 9.8, w: 1.6, d: 1.6, h: 19, pinnacle: 2 },
    { t: 'window', mass: 0, edge: 2, y: 6, w: 5, h: 10, head: 'round' }
  ],
  bury: 1.37
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
