// Sherborne Abbey: Sherborne Abbey in golden Ham stone: a long church with great traceried windows, buttresses with pinnacles and a square crossing tower ringed with slender pinnacles.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sherborne_abbey',
  title: 'Sherborne Abbey',
  anchor: [-2.51657722,50.94667979],
  heading: 77.19573393,
  description: 'Sherborne Abbey in golden Ham stone: a long church with great traceried windows, buttresses with pinnacles and a square crossing tower ringed with slender pinnacles.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 25,
  ground: false,
  tone: { wall: 'bd9355', trim: 'd0ad6e', roof: '6f767a', base: '9c7a48', glass: '34373a', door: '3f2c1e' },
  mat: { wall: 'stone_sandstone', roof: 'metal_standing_seam', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0.6,14.2,13.4,44.4,0] },
      h: 21,
      floors: [10.5,10.5],
      face: {
        style: 'gothic',
        bay: 5.4,
        w: 3.4,
        h: 0.7,
        sillAt: 0.16,
        lights: [4,4],
        trim: 'd0ad6e',
        frame: 'd0ad6e',
        glass: '34373a',
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 20, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [1,14.4,24.4,43,0] },
      h: 10.5,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 5.4,
        w: 2.8,
        h: 0.62,
        sillAt: 0.16,
        lights: [4,4],
        trim: 'd0ad6e',
        frame: 'd0ad6e',
        glass: '34373a'
      },
      base: { h: 1 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.8, gap: 0.7, h: 0.5 } }
    },
    {
      of: { rect: [0.5,-23.5,13.2,23,0] },
      h: 21,
      floors: [10.5,10.5],
      face: {
        style: 'gothic',
        bay: 5.4,
        w: 3.4,
        h: 0.7,
        sillAt: 0.16,
        lights: [4,4],
        trim: 'd0ad6e',
        frame: 'd0ad6e',
        glass: '34373a',
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 20, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [-0.9,-23,21.6,23.6,0] },
      h: 10.5,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 5.4,
        w: 2.8,
        h: 0.62,
        sillAt: 0.16,
        lights: [4,4],
        trim: 'd0ad6e',
        frame: 'd0ad6e',
        glass: '34373a'
      },
      base: { h: 1 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.8, gap: 0.7, h: 0.5 } }
    },
    {
      of: { rect: [0.6,-36,9,2.6,0] },
      h: 12,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 5.4,
        w: 2.8,
        h: 0.62,
        sillAt: 0.16,
        lights: [4,4],
        trim: 'd0ad6e',
        frame: 'd0ad6e',
        glass: '34373a'
      },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [10.6,-2.8,10,12.6,0] },
      y: 0.02,
      h: 19,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 5.4,
        w: 7,
        h: 0.68,
        sillAt: 0.16,
        lights: [7,5],
        trim: 'd0ad6e',
        frame: 'd0ad6e',
        glass: '34373a',
        n: 1
      },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 1 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 24, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [-10.8,-5.4,10.6,22.6,0] },
      h: 17,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 5.4,
        w: 4.6,
        h: 0.7,
        sillAt: 0.16,
        lights: [4,4],
        trim: 'd0ad6e',
        frame: 'd0ad6e',
        glass: '34373a',
        n: 1
      },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 20, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [11.4,31,4.6,7.2,0] },
      y: 0.02,
      h: 7,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 34, dir: 0, verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [0.6,-5.4],
      y: 19,
      w: 12,
      h: 14.5,
      stages: [1,1.5],
      shrink: 1,
      deg: 0,
      faces: { "0": 'blank' },
      belfry: { n: 2, w: 2, h: 0.75, head: 'pointed' },
      cornice: 'corbel',
      top: 'crenel',
      crenel: { w: 1, gap: 0.9, h: 1.1 },
      buttress: false
    },
    {
      t: 'tower',
      at: [-5.4,-11.4],
      y: 19,
      w: 1.5,
      n: 8,
      h: 17,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 4.6,
      topColor: 'd0ad6e',
      topSlot: 'wall',
      finial: false
    },
    {
      t: 'tower',
      at: [6.6,-11.4],
      y: 19,
      w: 1.5,
      n: 8,
      h: 17,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 4.6,
      topColor: 'd0ad6e',
      topSlot: 'wall',
      finial: false
    },
    {
      t: 'tower',
      at: [-5.4,0.6],
      y: 19,
      w: 1.5,
      n: 8,
      h: 17,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 4.6,
      topColor: 'd0ad6e',
      topSlot: 'wall',
      finial: false
    },
    {
      t: 'tower',
      at: [6.6,0.6],
      y: 19,
      w: 1.5,
      n: 8,
      h: 17,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 4.6,
      topColor: 'd0ad6e',
      topSlot: 'wall',
      finial: false
    },
    {
      t: 'tower',
      at: [0.6,-11.4],
      y: 33.5,
      w: 0.8,
      n: 8,
      h: 1.2,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 2.8,
      topColor: 'd0ad6e',
      topSlot: 'wall',
      finial: false,
      near: 1
    },
    {
      t: 'tower',
      at: [0.6,0.6],
      y: 33.5,
      w: 0.8,
      n: 8,
      h: 1.2,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 2.8,
      topColor: 'd0ad6e',
      topSlot: 'wall',
      finial: false,
      near: 1
    },
    {
      t: 'tower',
      at: [-5.4,-5.4],
      y: 33.5,
      w: 0.8,
      n: 8,
      h: 1.2,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 2.8,
      topColor: 'd0ad6e',
      topSlot: 'wall',
      finial: false,
      near: 1
    },
    {
      t: 'tower',
      at: [6.6,-5.4],
      y: 33.5,
      w: 0.8,
      n: 8,
      h: 1.2,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 2.8,
      topColor: 'd0ad6e',
      topSlot: 'wall',
      finial: false,
      near: 1
    },
    { t: 'buttresses', mass: 1, edges: [1,3], bay: 5.4, w: 1, d: 1.2, h: 11, pinnacle: 2.4 },
    { t: 'buttresses', mass: 3, edges: [1,3], bay: 5.4, w: 1, d: 1.2, h: 11, pinnacle: 2.4 },
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 5.4, w: 0.5, d: 0.5, h: 21, pinnacle: 1.8 },
    { t: 'buttresses', mass: 2, edges: [1,3], bay: 5.4, w: 0.5, d: 0.5, h: 21, pinnacle: 1.8 },
    { t: 'clock', mass: 5, edge: 1, y: 20.4, r: 1.3 },
    { t: 'window', mass: 0, edge: 0, y: 7, w: 8.6, h: 11, lights: [7,5], head: 'pointed' },
    { t: 'door', mass: 7, edge: 1, w: 2.4, h: 4, head: 'pointed' }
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
