// Hereford Cathedral: Hereford Cathedral: grey-pink sandstone with lead roofs, a tall square central tower with four pinnacles, two transepts, a lady chapel and a cloister range.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hereford_cathedral',
  title: 'Hereford Cathedral',
  anchor: [-2.7160292,52.0543168],
  heading: 93,
  description: 'Hereford Cathedral: grey-pink sandstone with lead roofs, a tall square central tower with four pinnacles, two transepts, a lady chapel and a cloister range.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'b09a8c', trim: 'c3afa0', roof: '7b8389', base: '9c887a', glass: '39404a', door: '4a3428' },
  mat: { wall: 'stone_sandstone', roof: 'metal_standing_seam', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [1,29.7,13,44.6,0] },
      h: 19,
      floors: 2,
      face: { style: 'gothic', bay: 4.6, w: 1.7, h: 0.55 },
      base: { h: 1.2, out: 0.25 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.3, verge: 'coped' },
      faces: { "0": 'blank' }
    },
    {
      of: { rect: [0.5,3,48,13.6,0] },
      h: 19,
      floors: 1,
      face: { style: 'lancet', bay: 4.4, w: 1.6, h: 0.66 },
      base: { h: 1.2, out: 0.25 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 34, dir: 0, over: 0.3, verge: 'coped' }
    },
    {
      of: { rect: [0.8,-14,13,21,0] },
      h: 18,
      floors: 2,
      face: { style: 'gothic', bay: 4.6, w: 1.7, h: 0.55 },
      base: { h: 1.2, out: 0.25 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.3, verge: 'coped' }
    },
    {
      of: { rect: [1,-28.5,36,13,0] },
      h: 13,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 2.2, h: 0.6 },
      base: { h: 1.2, out: 0.25 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 34, dir: 0, over: 0.3, verge: 'coped' }
    },
    {
      of: { rect: [1,-43.5,12,19,0] },
      h: 13,
      floors: 1,
      face: { style: 'lancet', bay: 3.6, w: 1.3, h: 0.64 },
      base: { h: 1.2, out: 0.25 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.3, verge: 'coped' }
    },
    {
      of: { rect: [-8.6,29,6.4,39,0] },
      h: 9.5,
      floors: 1,
      face: { style: 'gothic', bay: 4.5, w: 2.1, h: 0.62 },
      base: { h: 1.2, out: 0.25 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.5 } }
    },
    {
      of: { rect: [10.7,29,6.4,39,0] },
      h: 9.5,
      floors: 1,
      face: { style: 'gothic', bay: 4.5, w: 2.1, h: 0.62 },
      base: { h: 1.2, out: 0.25 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.5 } }
    },
    {
      of: { rect: [-9,-14,7,16,0] },
      h: 9,
      floors: 1,
      face: { style: 'gothic', bay: 4.5, w: 2.1, h: 0.62 },
      base: { h: 1.2, out: 0.25 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.5 } }
    },
    {
      of: { rect: [10.5,-14,7,16,0] },
      h: 9,
      floors: 1,
      face: { style: 'gothic', bay: 4.5, w: 2.1, h: 0.62 },
      base: { h: 1.2, out: 0.25 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.5 } }
    },
    {
      of: { rect: [45,28,7.5,37,0] },
      h: 4.5,
      floors: 1,
      face: { style: 'gothic', bay: 4, w: 2.2, h: 0.66 },
      base: false,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.3, verge: 'coped' }
    },
    {
      of: { rect: [27,12,29,4.6,0] },
      h: 4.5,
      floors: 1,
      face: { style: 'gothic', bay: 4, w: 2.2, h: 0.66 },
      base: false,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 34, dir: 0, over: 0.3, verge: 'coped' }
    },
    {
      of: { rect: [38,62,17,11,0] },
      h: 7,
      floors: 2,
      face: { style: 'gothic', bay: 4.6, w: 1.7, h: 0.55 },
      base: false,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 34, dir: 0, over: 0.3, verge: 'coped' }
    },
    {
      of: { rect: [-18,23,12,6,0] },
      h: 9,
      floors: 1,
      face: { style: 'gothic', bay: 4.5, w: 2.1, h: 0.62 },
      base: { h: 1.2, out: 0.25 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.5 } }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [1,3],
      w: 13.4,
      d: 13.6,
      h: 42,
      stages: [4,1.5,1.5],
      shrink: 0.97,
      belfry: { n: 4, w: 1.5, h: 0.7, head: 'pointed' },
      buttress: 1,
      pinnacles: 8,
      crenel: true,
      top: 'crenel'
    },
    { t: 'turned', at: [-5,-3], layers: [[42,1.1],[45,1],[45.4,1.2],[50.5,0.05]], slot: 'wall', color: 'b09a8c' },
    { t: 'turned', at: [7,-3], layers: [[42,1.1],[45,1],[45.4,1.2],[50.5,0.05]], slot: 'wall', color: 'b09a8c' },
    { t: 'turned', at: [-5,9], layers: [[42,1.1],[45,1],[45.4,1.2],[50.5,0.05]], slot: 'wall', color: 'b09a8c' },
    { t: 'turned', at: [7,9], layers: [[42,1.1],[45,1],[45.4,1.2],[50.5,0.05]], slot: 'wall', color: 'b09a8c' },
    { t: 'front', mass: 0, edge: 0, shape: 'triangle', h: 8, thick: 0.7, out: 0.14, finial: 'cross' },
    { t: 'rose', mass: 0, edge: 0, y: 20, r: 2.7, petals: 12 },
    { t: 'window', mass: 0, edge: 0, x: 2.9, y: 15.2, w: 0.8, h: 1.7, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, x: 4.1, y: 15.2, w: 0.8, h: 1.7, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, x: 5.3, y: 15.2, w: 0.8, h: 1.7, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, x: 6.5, y: 15.2, w: 0.8, h: 1.7, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, x: 7.7, y: 15.2, w: 0.8, h: 1.7, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, x: 8.9, y: 15.2, w: 0.8, h: 1.7, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, x: 10.1, y: 15.2, w: 0.8, h: 1.7, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, x: 2.9, y: 6.6, w: 1.2, h: 6.12, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, x: 4.7, y: 6.6, w: 1.2, h: 6.66, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, x: 6.5, y: 6.6, w: 1.2, h: 7.2, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, x: 8.3, y: 6.6, w: 1.2, h: 6.66, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, x: 10.1, y: 6.6, w: 1.2, h: 6.12, head: 'pointed' },
    { t: 'portal', mass: 0, edge: 0, w: 4.6, h: 4.6, d: 0.8, doorW: 2.4, doorH: 3.6, rise: 1.4 },
    {
      t: 'tower',
      at: [-11.6,50],
      w: 3.2,
      n: 8,
      h: 17,
      stages: [2,1],
      belfry: { n: 1, w: 0.7, h: 0.5 },
      top: 'spire',
      topH: 5,
      topColor: 'b09a8c',
      finial: 'cross'
    },
    {
      t: 'tower',
      at: [13.6,50],
      w: 3.2,
      n: 8,
      h: 17,
      stages: [2,1],
      belfry: { n: 1, w: 0.7, h: 0.5 },
      top: 'spire',
      topH: 5,
      topColor: 'b09a8c',
      finial: 'cross'
    },
    { t: 'tower', at: [-5.5,51], w: 2, h: 22, stages: 1, belfry: false, top: 'pyramid', topH: 3.4, topColor: 'b09a8c' },
    { t: 'tower', at: [7.5,51], w: 2, h: 22, stages: 1, belfry: false, top: 'pyramid', topH: 3.4, topColor: 'b09a8c' },
    { t: 'window', mass: 1, edge: 3, y: 5, w: 6.5, h: 13, head: 'pointed', lights: [6,3] },
    {
      t: 'tower',
      at: [-23.2,-3.5],
      w: 2.4,
      n: 8,
      h: 23,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 4,
      topColor: 'b09a8c'
    },
    {
      t: 'tower',
      at: [-23.2,9.5],
      w: 2.4,
      n: 8,
      h: 23,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 4,
      topColor: 'b09a8c'
    },
    {
      t: 'tower',
      at: [24,-3.5],
      w: 2.4,
      n: 8,
      h: 23,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 4,
      topColor: 'b09a8c'
    },
    {
      t: 'tower',
      at: [24,9.5],
      w: 2.4,
      n: 8,
      h: 23,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 4,
      topColor: 'b09a8c'
    },
    { t: 'buttresses', mass: 5, edges: [3], bay: 4.6, w: 0.9, d: 1.1, pinnacle: 1.4 },
    { t: 'buttresses', mass: 6, edges: [1], bay: 4.6, w: 0.9, d: 1.1, pinnacle: 1.4 },
    { t: 'buttresses', mass: 4, edges: [1,3], bay: 4.6, w: 0.9, d: 1.1, pinnacle: 1.4 }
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
