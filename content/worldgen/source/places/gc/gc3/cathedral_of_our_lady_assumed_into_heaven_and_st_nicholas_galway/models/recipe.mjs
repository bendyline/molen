// Galway Cathedral: Galway Cathedral, finished in 1965: a cross-shaped church of rough grey limestone with round-headed windows, roofs of pale green copper, a large green dome over the crossing and two small pointed turrets beside the gable of the front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cathedral_of_our_lady_assumed_into_heaven_and_st_nicholas_galway',
  title: 'Galway Cathedral',
  anchor: [-9.0576652,53.2751969],
  heading: 156,
  description: 'Galway Cathedral, finished in 1965: a cross-shaped church of rough grey limestone with round-headed windows, roofs of pale green copper, a large green dome over the crossing and two small pointed turrets beside the gable of the front.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 12 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[21.19,-14.82],[-26.77,-15.07],[-26.8,0.35],[21.09,0.77]] },
    {
      ring: [[4.11,-3.67],[4.2,-10.47],[0.27,-14.37],[-6.44,-14.23],[-10.34,-10.29],[-10.21,-3.99],[-6.35,0.07],[0.12,0.03]]
    },
    { ring: [[9.81,0.63],[5.66,0.74],[5.44,33.28],[9.52,33.34]] },
    { ring: [[-11.78,0.39],[-15.53,0.49],[-15.64,33.66],[-11.95,33.73]] },
    { ring: [[-11.59,-14.96],[-11.65,-28.86],[-22.2,-28.86],[-22.3,-15.04]] },
    { ring: [[15.46,-28.72],[9.29,-28.92],[9.28,-14.85],[15.28,-14.72]] },
    { ring: [[-0.17,-43.68],[-5.83,-43.67],[-5.91,-34.72],[-0.08,-34.66]] },
    { ring: [[14.62,0.82],[9.81,0.63],[9.7,14.06],[14.5,14.25]] },
    { ring: [[-15.53,0.49],[-20.57,0.39],[-20.65,12.86],[-15.61,12.96]] },
    { ring: [[26.23,-9.46],[21.19,-9.55],[21.16,-1.16],[26.21,-1.06]] },
    { ring: [[-11.95,33.73],[-17.96,33.61],[-17.94,41.04],[-12.11,41.1]] },
    { ring: [[10.89,33.35],[5.44,33.28],[5.31,41.04],[10.91,41.19]] }
  ],
  ground: {
    x: -31.2,
    z: -48.3,
    step: 6,
    nx: 12,
    h: [-0.3,-0.1,0,0,0.1,0.1,0.1,0.2,0.2,0.2,0.2,0.2,-0.2,-0.1,0,0.1,0.1,0.2,0.2,0.3,0.3,0.4,0.3,0.3,-0.2,-0.1,0,0.1,0.2,0.3,0.3,0.4,0.3,0.4,0.4,0.4,-0.2,-0.1,0,0.1,0.2,0.3,0.4,0.4,0.4,0.4,0.5,0.4,-0.3,-0.2,-0.1,0.1,0.2,0.3,0.3,0.4,0.4,0.5,0.5,0.5,-0.4,-0.2,-0.1,0,0.1,0.2,0.3,0.4,0.4,0.5,0.5,0.5,-0.4,-0.3,-0.1,0,0.1,0.2,0.3,0.4,0.4,0.4,0.5,0.5,-0.5,-0.4,-0.2,-0.1,0,0.1,0.2,0.3,0.3,0.4,0.4,0.4,-0.6,-0.5,-0.4,-0.2,-0.1,0,0.1,0.2,0.3,0.3,0.3,0.4,-0.7,-0.6,-0.5,-0.3,-0.2,-0.1,0,0.1,0.2,0.2,0.3,0.3,-0.9,-0.7,-0.6,-0.4,-0.3,-0.2,-0.1,0,0.1,0.1,0.2,0.2,-1,-0.8,-0.7,-0.6,-0.4,-0.3,-0.2,-0.1,0,0.1,0.1,0.1,-1.1,-0.9,-0.8,-0.7,-0.5,-0.4,-0.3,-0.2,-0.1,-0.1,0,0,-1.2,-1.1,-0.9,-0.8,-0.6,-0.5,-0.4,-0.3,-0.3,-0.2,-0.1,-0.1,-1.3,-1.2,-1,-0.9,-0.8,-0.6,-0.5,-0.5,-0.4,-0.3,-0.3,-0.2,-1.4,-1.2,-1.1,-1,-0.9,-0.7,-0.6,-0.6,-0.5,-0.4,-0.4,-0.4,-1.4,-1.3,-1.2,-1,-0.9,-0.8,-0.7,-0.7,-0.6,-0.5,-0.5,-0.5,-1.5,-1.3,-1.2,-1.1,-1,-0.9,-0.8,-0.7,-0.7,-0.7,-0.6,-0.7]
  }
};

const design = {
  deg: 0,
  tone: { wall: 'aaa79d', trim: 'c3c0b6', roof: '8aa394', base: '95928a', glass: '2f3a42', door: '4f4032', gold: 'c9a54a' },
  mat: { wall: 'stone_limestone', trim: 'stone_ashlar', roof: 'metal_copper', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-3.15,6.2,17.9,78.6,0] },
      h: 14,
      floors: [8,6],
      face: { style: 'romanesque', bay: 4.4, w: 1.4, h: 0.56, lights: [2,4], rows: { "0": null } },
      faces: { "0": 'blank' },
      base: { h: 1 },
      cornice: 'classical',
      corniceScale: 0.6,
      roof: { type: 'gable', pitch: 38, dir: 90, maxGable: 22, verge: 'coped', over: 0.25 }
    },
    {
      of: 'part:0',
      h: 14,
      floors: [5,9],
      face: {
        style: 'romanesque',
        bay: 4.4,
        w: 1.4,
        h: 0.62,
        lights: [2,4],
        rows: { "0": { style: 'romanesque', bay: 4.4, w: 1.2, h: 0.46, lights: [2,3] } }
      },
      faces: { "1": 'blank', "3": 'blank' },
      base: { h: 1 },
      cornice: 'classical',
      corniceScale: 0.6,
      roof: { type: 'gable', pitch: 41, dir: 0, maxGable: 22, verge: 'coped', over: 0.25 }
    },
    {
      of: 'part:1',
      h: 23.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'flat' }
    },
    {
      of: 'part:2',
      h: 8,
      floors: 1,
      face: { style: 'romanesque', bay: 4.4, w: 1.2, h: 0.46, lights: [2,3] },
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: 'part:3',
      h: 8,
      floors: 1,
      face: { style: 'romanesque', bay: 4.4, w: 1.2, h: 0.46, lights: [2,3] },
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: 'part:4',
      h: 8,
      floors: 1,
      face: { style: 'romanesque', bay: 4.4, w: 1.2, h: 0.46, lights: [2,3] },
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24 }
    },
    {
      of: 'part:5',
      h: 8,
      floors: 1,
      face: { style: 'romanesque', bay: 4.4, w: 1.2, h: 0.46, lights: [2,3] },
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24 }
    },
    {
      of: { rect: [-3.2,-37.8,36,6.9,0] },
      h: 8,
      floors: 1,
      face: { style: 'romanesque', bay: 4.4, w: 1.2, h: 0.46, lights: [2,3] },
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24 }
    },
    {
      of: { rect: [-4.8,-31.8,33,6,0] },
      h: 8,
      floors: 1,
      face: { style: 'romanesque', bay: 4.4, w: 1.2, h: 0.46, lights: [2,3] },
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: 'part:6',
      h: 9.4,
      floors: 1,
      face: { style: 'romanesque', bay: 4.4, w: 1.2, h: 0.46, lights: [2,3] },
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 38, dir: 90, verge: 'coped' }
    },
    {
      of: 'part:7',
      h: 5,
      floors: 1,
      face: { style: 'romanesque', bay: 4.4, w: 1.2, h: 0.46, lights: [2,3] },
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: 'part:8',
      h: 5,
      floors: 1,
      face: { style: 'romanesque', bay: 4.4, w: 1.2, h: 0.46, lights: [2,3] },
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: 'part:9',
      h: 5.6,
      floors: 1,
      face: 'blank',
      faces: {  },
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 36, dir: 0, verge: 'coped' }
    },
    {
      of: 'part:10',
      h: 16.6,
      floors: [8,8.6],
      face: { style: 'romanesque', n: 1, bay: 99, w: 1.2, h: 0.5, lights: [2,3] },
      base: { h: 1 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.6,
      roof: { type: 'hip', pitch: 30, top: 1.2 }
    },
    {
      of: 'part:11',
      h: 16.6,
      floors: [8,8.6],
      face: { style: 'romanesque', n: 1, bay: 99, w: 1.2, h: 0.5, lights: [2,3] },
      base: { h: 1 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.6,
      roof: { type: 'hip', pitch: 30, top: 1.2 }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [-3.1,-7.15],
      y: 23.4,
      r: 7,
      n: 16,
      drum: 5.6,
      rise: 8,
      wins: 16,
      ribs: 16,
      ribColor: 'a3b8aa',
      dome: '8aa394',
      color: 'b5b2a8',
      lantern: 3.4,
      lanternR: 1.3,
      finial: 'cross',
      finialH: 2.4
    },
    {
      t: 'dome',
      at: [-14.95,37.35],
      y: 17.6,
      r: 1.9,
      n: 8,
      drum: 3.2,
      rise: 3.6,
      shape: 'cone',
      wins: 8,
      dome: '6f8a7c',
      color: 'b5b2a8',
      lantern: 0,
      finial: 'cross',
      finialH: 1.2
    },
    {
      t: 'dome',
      at: [8.1,37.25],
      y: 17.6,
      r: 1.9,
      n: 8,
      drum: 3.2,
      rise: 3.6,
      shape: 'cone',
      wins: 8,
      dome: '6f8a7c',
      color: 'b5b2a8',
      lantern: 0,
      finial: 'cross',
      finialH: 1.2
    },
    { t: 'rose', mass: 0, edge: 0, y: 14.2, r: 2.5, petals: 12 },
    { t: 'portal', mass: 0, edge: 0, w: 5.6, h: 7.4, d: 0.8, rise: 2.2, doorW: 2.8, doorH: 5, head: 'round' },
    {
      t: 'portal',
      mass: 0,
      edge: 0,
      x: 2.8499999999999996,
      w: 3.8,
      h: 5.2,
      d: 0.5,
      rise: 1.3,
      doorW: 1.9,
      doorH: 3.6,
      head: 'round'
    },
    {
      t: 'portal',
      mass: 0,
      edge: 0,
      x: 15.049999999999999,
      w: 3.8,
      h: 5.2,
      d: 0.5,
      rise: 1.3,
      doorW: 1.9,
      doorH: 3.6,
      head: 'round'
    },
    { t: 'window', mass: 0, edge: 0, x: 3.3499999999999996, y: 8.6, w: 1.5, h: 3.6, head: 'round', lights: [2,4] },
    { t: 'window', mass: 0, edge: 0, x: 14.549999999999999, y: 8.6, w: 1.5, h: 3.6, head: 'round', lights: [2,4] },
    { t: 'rose', mass: 1, edge: 1, y: 12.4, r: 2.7, petals: 12 },
    { t: 'rose', mass: 1, edge: 3, y: 12.4, r: 2.7, petals: 12 },
    { t: 'steps', mass: 0, edge: 0, n: 5, w: 17, h: 0.8, out: 1.6, going: 0.5 }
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
