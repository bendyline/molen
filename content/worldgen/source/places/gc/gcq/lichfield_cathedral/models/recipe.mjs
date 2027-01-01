// Lichfield Cathedral: Lichfield Cathedral, built of red sandstone with three stone spires: one over the crossing and two on the west towers, with a richly tiered west front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lichfield_cathedral',
  title: 'Lichfield Cathedral',
  anchor: [-1.8303894,52.6855188],
  heading: 60,
  description: 'Lichfield Cathedral, built of red sandstone with three stone spires: one over the crossing and two on the west towers, with a richly tiered west front.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 8 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[-10.68,13.35],[-10.45,48.8],[11.93,48.77],[11.96,13.25]] },
    { ring: [[11.87,1.08],[11.91,-42.79],[-10.71,-42.69],[-10.6,1.27]] },
    { ring: [[-5.04,-42.75],[6.48,-42.79],[6.29,-55.86],[-5.18,-55.16]] },
    { ring: [[2.94,-59.47],[-1.78,-59.26],[-5.18,-55.16],[-1.42,-51.54],[3.53,-51.8],[6.29,-55.86]] },
    {
      ring: [[-16.59,-28.52],[-20.72,-28.6],[-23.99,-25.48],[-24.06,-16.32],[-22,-14.09],[-13.81,-14.16],[-13.87,-25.28]]
    },
    { ring: [[-10.74,-14.06],[-22,-14.09],[-22,-8.65],[-10.74,-8.62]] },
    { ring: [[-10.71,-25.33],[-13.87,-25.28],[-13.81,-14.16],[-10.74,-14.06]] },
    { ring: [[19.79,-17.34],[11.93,-17.49],[11.84,-6.47],[19.79,-6.47]] }
  ],
  ground: {
    x: -28.4,
    z: -63.7,
    step: 6,
    nx: 11,
    h: [1.4,1.1,0.6,0.1,-0.3,-0.8,-1.2,-1.7,-2.1,-2.5,-2.9,1.6,1.2,0.8,0.3,-0.2,-0.7,-1.1,-1.5,-2,-2.4,-2.8,1.7,1.3,0.8,0.4,-0.1,-0.6,-1,-1.5,-1.9,-2.4,-2.8,1.8,1.3,0.8,0.4,-0.1,-0.5,-1,-1.4,-1.9,-2.3,-2.8,1.8,1.3,0.8,0.4,0,-0.5,-0.9,-1.4,-1.8,-2.2,-2.7,1.8,1.3,0.9,0.4,0,-0.4,-0.8,-1.3,-1.7,-2.2,-2.7,1.8,1.3,0.9,0.4,0,-0.4,-0.8,-1.3,-1.7,-2.1,-2.6,1.8,1.3,0.9,0.5,0.1,-0.3,-0.7,-1.1,-1.6,-2,-2.4,1.8,1.3,0.9,0.5,0.1,-0.3,-0.6,-1,-1.5,-1.9,-2.3,1.8,1.4,1,0.6,0.2,-0.2,-0.6,-1,-1.4,-1.8,-2.2,1.8,1.4,1,0.6,0.2,-0.1,-0.5,-0.9,-1.3,-1.7,-2.1,1.9,1.5,1.1,0.7,0.3,-0.1,-0.4,-0.8,-1.2,-1.5,-2,1.9,1.5,1.1,0.7,0.4,0,-0.3,-0.7,-1.1,-1.5,-1.9,1.9,1.6,1.2,0.8,0.4,0.1,-0.3,-0.6,-1,-1.3,-1.8,2,1.6,1.2,0.8,0.5,0.2,-0.2,-0.6,-0.9,-1.2,-1.7,2,1.6,1.3,0.9,0.5,0.2,-0.2,-0.5,-0.8,-1.2,-1.7,2.1,1.7,1.3,0.9,0.6,0.2,-0.1,-0.4,-0.8,-1.2,-1.7,2.1,1.7,1.4,1,0.6,0.3,0,-0.3,-0.7,-1.2,-1.7,2.2,1.8,1.4,1.1,0.7,0.4,0.1,-0.3,-0.7,-1.2,-1.7,2.2,1.8,1.5,1.1,0.8,0.5,0.1,-0.3,-0.7,-1.2,-1.7,2.3,1.9,1.6,1.2,0.9,0.5,0.1,-0.3,-0.7,-1.2,-1.6,2.3,2,1.6,1.3,0.9,0.5,0.1,-0.3,-0.7,-1.2,-1.6,2.4,2.1,1.7,1.3,1,0.6,0.2,-0.2,-0.7,-1.2,-1.6]
  }
};

const design = {
  front: 2,
  tone: { wall: '9c6450', trim: 'ab7762', roof: '7d8589', base: '7e5142', glass: '2f353c', door: '4a2f26' },
  mat: { wall: 'stone_sandstone', roof: 'metal_standing_seam', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0.6,3,11.4,106,0] },
      h: 19,
      floors: [11,8],
      face: { style: 'lancet', bay: 5, w: 2, h: 0.68, sillAt: 0.2, trim: 'b98a72', glass: '2f353c', rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 50, dir: 90, verge: 'coped' }
    },
    {
      of: 'part:0',
      h: 10.5,
      floors: 1,
      face: { style: 'lancet', bay: 4.2, w: 1.7, h: 0.68, sillAt: 0.2, trim: 'b98a72', glass: '2f353c' },
      base: { h: 0.9 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: 'part:1',
      h: 11.5,
      floors: 1,
      face: { style: 'lancet', bay: 4.2, w: 1.7, h: 0.68, sillAt: 0.2, trim: 'b98a72', glass: '2f353c' },
      base: { h: 0.9 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [0.1,7,48.6,11.6,0] },
      h: 19,
      floors: 1,
      face: { style: 'lancet', bay: 4.6, w: 2.4, h: 0.68, sillAt: 0.2, trim: 'b98a72', glass: '2f353c' },
      base: { h: 0.9 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 48, verge: 'coped' }
    },
    {
      of: 'part:2',
      h: 19,
      floors: 1,
      face: { style: 'lancet', bay: 3.6, w: 2, h: 0.75, sillAt: 0.2, trim: 'b98a72', glass: '2f353c' },
      base: { h: 0.9 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.2, crenel: { w: 0.7, gap: 0.5, h: 0.8, style: 'pointed' } }
    },
    {
      of: 'part:3',
      h: 19,
      floors: 1,
      face: { style: 'lancet', bay: 3.6, w: 1.8, h: 0.75, sillAt: 0.2, trim: 'b98a72', glass: '2f353c' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.2, crenel: { w: 0.7, gap: 0.5, h: 0.8, style: 'pointed' } }
    },
    {
      of: 'part:4',
      h: 12,
      floors: 1,
      face: { style: 'lancet', bay: 4.2, w: 1.7, h: 0.68, sillAt: 0.2, trim: 'b98a72', glass: '2f353c' },
      cornice: 'corbel',
      roof: { type: 'pyramid', rise: 6 }
    },
    {
      of: 'part:5',
      near: 1,
      h: 9,
      floors: 1,
      face: { style: 'lancet', bay: 4.2, w: 1.7, h: 0.68, sillAt: 0.2, trim: 'b98a72', glass: '2f353c' },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'part:6',
      near: 1,
      h: 8,
      floors: 1,
      face: { style: 'lancet', bay: 4.2, w: 1.7, h: 0.68, sillAt: 0.2, trim: 'b98a72', glass: '2f353c' },
      roof: { type: 'flat' }
    },
    {
      of: 'part:7',
      near: 1,
      h: 10,
      floors: 1,
      face: { style: 'lancet', bay: 4.2, w: 1.7, h: 0.68, sillAt: 0.2, trim: 'b98a72', glass: '2f353c' },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [0.8,57.6,9,2.4,0] },
      y: 0.02,
      h: 25,
      floors: [9,5,11],
      face: {
        style: 'lancet',
        bay: 3,
        w: 1.2,
        h: 0.68,
        sillAt: 0.2,
        trim: 'b98a72',
        glass: '2f353c',
        rows: { "0": 'blank', "2": { n: 1, w: 5.6, h: 0.82, lights: [5,6] } }
      },
      courses: true,
      roof: { type: 'gable', pitch: 52, dir: 90, verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [0.8,7.1],
      y: 19,
      w: 9.6,
      h: 22,
      stages: [1,1.1],
      shrink: 1,
      belfry: { n: 2, w: 1.6, h: 0.7, head: 'pointed' },
      cornice: 'corbel',
      top: 'none'
    },
    {
      t: 'tower',
      at: [0.8,7.1],
      y: 41,
      w: 8.4,
      n: 8,
      h: 2,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 34,
      topColor: '9c6450',
      topSlot: 'wall',
      finial: 'cross'
    },
    {
      t: 'tower',
      at: [-3.9,2.4],
      y: 41,
      w: 1.7,
      n: 8,
      h: 4,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 8,
      topColor: '9c6450',
      topSlot: 'wall',
      finial: false,
      near: 1
    },
    {
      t: 'tower',
      at: [5.5,2.4],
      y: 41,
      w: 1.7,
      n: 8,
      h: 4,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 8,
      topColor: '9c6450',
      topSlot: 'wall',
      finial: false,
      near: 1
    },
    {
      t: 'tower',
      at: [-3.9,11.8],
      y: 41,
      w: 1.7,
      n: 8,
      h: 4,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 8,
      topColor: '9c6450',
      topSlot: 'wall',
      finial: false,
      near: 1
    },
    {
      t: 'tower',
      at: [5.5,11.8],
      y: 41,
      w: 1.7,
      n: 8,
      h: 4,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 8,
      topColor: '9c6450',
      topSlot: 'wall',
      finial: false,
      near: 1
    },
    {
      t: 'tower',
      at: [-7.6,53.7],
      w: 9,
      h: 31,
      stages: [9,5,11],
      shrink: 1,
      faces: { "1": { style: 'lancet', bay: 2.2, w: 1, h: 0.7 } },
      belfry: { n: 2, w: 1.5, h: 0.72, head: 'pointed' },
      buttress: true,
      cornice: 'corbel',
      top: 'none'
    },
    {
      t: 'tower',
      at: [9,53.7],
      w: 9,
      h: 31,
      stages: [9,5,11],
      shrink: 1,
      faces: { "1": { style: 'lancet', bay: 2.2, w: 1, h: 0.7 } },
      belfry: { n: 2, w: 1.5, h: 0.72, head: 'pointed' },
      buttress: true,
      cornice: 'corbel',
      top: 'none'
    },
    {
      t: 'tower',
      at: [-7.6,53.7],
      y: 31,
      w: 7.4,
      n: 8,
      h: 2,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 24,
      topColor: '9c6450',
      topSlot: 'wall',
      finial: 'cross'
    },
    {
      t: 'tower',
      at: [9,53.7],
      y: 31,
      w: 7.4,
      n: 8,
      h: 2,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 24,
      topColor: '9c6450',
      topSlot: 'wall',
      finial: 'cross'
    },
    {
      t: 'tower',
      at: [-11.3,50],
      y: 31,
      w: 1.5,
      n: 8,
      h: 3,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 6,
      topColor: '9c6450',
      topSlot: 'wall',
      finial: false,
      near: 1
    },
    {
      t: 'tower',
      at: [-3.8999999999999995,50],
      y: 31,
      w: 1.5,
      n: 8,
      h: 3,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 6,
      topColor: '9c6450',
      topSlot: 'wall',
      finial: false,
      near: 1
    },
    {
      t: 'tower',
      at: [-11.3,57.400000000000006],
      y: 31,
      w: 1.5,
      n: 8,
      h: 3,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 6,
      topColor: '9c6450',
      topSlot: 'wall',
      finial: false,
      near: 1
    },
    {
      t: 'tower',
      at: [-3.8999999999999995,57.400000000000006],
      y: 31,
      w: 1.5,
      n: 8,
      h: 3,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 6,
      topColor: '9c6450',
      topSlot: 'wall',
      finial: false,
      near: 1
    },
    {
      t: 'tower',
      at: [5.3,50],
      y: 31,
      w: 1.5,
      n: 8,
      h: 3,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 6,
      topColor: '9c6450',
      topSlot: 'wall',
      finial: false,
      near: 1
    },
    {
      t: 'tower',
      at: [12.7,50],
      y: 31,
      w: 1.5,
      n: 8,
      h: 3,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 6,
      topColor: '9c6450',
      topSlot: 'wall',
      finial: false,
      near: 1
    },
    {
      t: 'tower',
      at: [5.3,57.400000000000006],
      y: 31,
      w: 1.5,
      n: 8,
      h: 3,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 6,
      topColor: '9c6450',
      topSlot: 'wall',
      finial: false,
      near: 1
    },
    {
      t: 'tower',
      at: [12.7,57.400000000000006],
      y: 31,
      w: 1.5,
      n: 8,
      h: 3,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 6,
      topColor: '9c6450',
      topSlot: 'wall',
      finial: false,
      near: 1
    },
    {
      t: 'portal',
      mass: 10,
      edge: 2,
      x: -3.8999999999999995,
      w: 4.800000000000001,
      h: 5.4,
      d: 5.4,
      doorW: 3.2,
      doorH: 5,
      rise: 2.6,
      head: 'pointed',
      near: 1
    },
    {
      t: 'portal',
      mass: 10,
      edge: 2,
      x: 4.4,
      w: 5.800000000000001,
      h: 7,
      d: 2.3,
      doorW: 4.2,
      doorH: 6.6,
      rise: 2.6,
      head: 'pointed',
      near: 1
    },
    {
      t: 'portal',
      mass: 10,
      edge: 2,
      x: 12.7,
      w: 4.800000000000001,
      h: 5.4,
      d: 5.4,
      doorW: 3.2,
      doorH: 5,
      rise: 2.6,
      head: 'pointed',
      near: 1
    },
    { t: 'rose', mass: 10, edge: 2, y: 24, r: 1.6, petals: 8 },
    { t: 'buttresses', mass: 2, edges: 'all', bay: 6, w: 1, d: 1.3, h: 13, pinnacle: 2.6 },
    { t: 'buttresses', mass: 1, edges: 'all', bay: 5.8, w: 1, d: 1.3, h: 12, pinnacle: 2.6 },
    { t: 'buttresses', mass: 4, edges: 'all', bay: 3.6, w: 0.8, d: 1, h: 21, pinnacle: 2.6 }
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
