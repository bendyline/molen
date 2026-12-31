// La Monnaie: The Royal Theater of La Monnaie in Brussels: a porch of eight Ionic columns with a carved pediment from 1819, long three-storey sides in cream stucco, and the tall white stage house of 1986 with a dark blue band and a shallow glazed roof above it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'la_monnaie',
  title: 'La Monnaie',
  anchor: [4.3542352,50.84960382],
  heading: 34.902,
  description: 'The Royal Theater of La Monnaie in Brussels: a porch of eight Ionic columns with a carved pediment from 1819, long three-storey sides in cream stucco, and the tall white stage house of 1986 with a dark blue band and a shallow glazed roof above it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  bury: 0.93,
  tone: {
    wall: 'e9e1cf',
    wall2: 'f0efeb',
    trim: 'efe9da',
    roof: '7f959e',
    base: 'b7b0a2',
    glass: '424a50',
    door: '3a332d',
    gold: 'c79f4c'
  },
  mat: { wall: 'stucco', wall2: 'stucco', trim: 'stone_limestone', roof: 'metal_standing_seam', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [2.1,-0.15,58.2,34.9,0] },
      h: 13,
      floors: [5.4,4.4,3.2],
      face: {
        style: 'palazzo',
        bay: 3.2,
        w: 1.35,
        h: 0.62,
        lights: [2,3],
        surround: 'flat',
        rows: { "0": { style: 'arched', bay: 3.2, w: 1.9, h: 0.76, sillAt: 0.04, lights: [2,3] } }
      },
      faces: { "3": 'blank' },
      base: { h: 0.7 },
      courses: true,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1, color: 'b9b5aa' }
    },
    {
      of: { rect: [-20,0.1,14.4,24.6,0] },
      y: 12.4,
      h: 0.72,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', dir: 0, rise: 4.4, over: 0, maxGable: 40, verge: 'coped', color: 'b9b5aa' }
    },
    {
      of: { rect: [5,0,42,25.4,0] },
      y: 12.9,
      h: 10.2,
      floors: [4,6.2],
      slot: 'wall2',
      face: 'blank',
      faces: {
        "0": { rows: { "0": 'blank', "1": { bay: 6, w: 1.2, h: 0.3, sillAt: 0.5, surround: 'none' } } },
        "2": { rows: { "0": 'blank', "1": { bay: 6, w: 1.2, h: 0.3, sillAt: 0.5, surround: 'none' } } }
      },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [5,0,42.3,25.7,0] },
      y: 23.1,
      h: 2.5,
      floors: 1,
      color: '2f3650',
      face: { style: 'ribbon', bay: 3.2, w: 2.9, h: 0.5, sillAt: 0.25, lights: [1,1], surround: 'none', glass: '55617a' },
      cornice: 'modern',
      corniceColor: 'e4e4e0',
      roof: { type: 'hip', rise: 4, over: 0.5 }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 3,
      x: 17.45,
      w: 23.4,
      depth: 4.2,
      h: 12.4,
      cols: 8,
      r: 0.62,
      order: 'ionic',
      ped: 4.4,
      steps: 4,
      entab: 2.5
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'b08c42',
      at: [[-31.42,11.55,-9.9,0.08,0.5,0.5,0],[-31.42,11.55,-9.100000000000001,0.08,0.5,0.5,0],[-31.42,11.55,-8.3,0.08,0.5,0.5,0],[-31.42,11.55,-7.500000000000001,0.08,0.5,0.5,0],[-31.42,11.55,-6.700000000000001,0.08,0.5,0.5,0],[-31.42,11.55,-5.9,0.08,0.5,0.5,0],[-31.42,11.55,-5.1000000000000005,0.08,0.5,0.1,0],[-31.42,11.55,-4.300000000000001,0.08,0.5,0.5,0],[-31.42,11.55,-3.5,0.08,0.5,0.5,0],[-31.42,11.55,-2.7,0.08,0.5,0.5,0],[-31.42,11.55,-1.9,0.08,0.5,0.5,0],[-31.42,11.55,-1.1,0.08,0.5,0.5,0],[-31.42,11.55,-0.30000000000000004,0.08,0.5,0.5,0],[-31.42,11.55,0.5,0.08,0.5,0.1,0],[-31.42,11.55,1.3000000000000003,0.08,0.5,0.5,0],[-31.42,11.55,2.1,0.08,0.5,0.5,0],[-31.42,11.55,2.9000000000000004,0.08,0.5,0.5,0],[-31.42,11.55,3.7,0.08,0.5,0.5,0],[-31.42,11.55,4.5,0.08,0.5,0.5,0],[-31.42,11.55,5.3,0.08,0.5,0.5,0],[-31.42,11.55,6.1,0.08,0.5,0.1,0],[-31.42,11.55,6.9,0.08,0.5,0.5,0],[-31.42,11.55,7.7,0.08,0.5,0.5,0],[-31.42,11.55,8.5,0.08,0.5,0.5,0],[-31.42,11.55,9.3,0.08,0.5,0.5,0],[-31.42,11.55,10.1,0.08,0.5,0.5,0]]
    },
    { t: 'window', mass: 0, edge: 3, x: 10.75, y: 1.8, w: 1.6, h: 2.8, head: 'round', lights: [2,3] },
    { t: 'window', mass: 0, edge: 3, x: 14.1, y: 0.9, w: 1.9, h: 4, head: 'round', lights: [2,3], glass: '3a332d' },
    { t: 'window', mass: 0, edge: 3, x: 17.45, y: 0.9, w: 1.9, h: 4, head: 'round', lights: [2,3], glass: '3a332d' },
    { t: 'window', mass: 0, edge: 3, x: 20.8, y: 0.9, w: 1.9, h: 4, head: 'round', lights: [2,3], glass: '3a332d' },
    { t: 'window', mass: 0, edge: 3, x: 24.15, y: 1.8, w: 1.6, h: 2.8, head: 'round', lights: [2,3] },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 7.399999999999999,
      y: 6.3,
      w: 1.4,
      h: 2.7,
      head: 'flat',
      surround: 'flat',
      lights: [2,3]
    },
    { t: 'window', mass: 0, edge: 3, x: 10.75, y: 6.3, w: 1.4, h: 2.7, head: 'flat', surround: 'flat', lights: [2,3] },
    { t: 'window', mass: 0, edge: 3, x: 14.1, y: 6.3, w: 1.4, h: 2.7, head: 'flat', surround: 'flat', lights: [2,3] },
    { t: 'window', mass: 0, edge: 3, x: 17.45, y: 6.3, w: 1.4, h: 2.7, head: 'flat', surround: 'flat', lights: [2,3] },
    { t: 'window', mass: 0, edge: 3, x: 20.8, y: 6.3, w: 1.4, h: 2.7, head: 'flat', surround: 'flat', lights: [2,3] },
    { t: 'window', mass: 0, edge: 3, x: 24.15, y: 6.3, w: 1.4, h: 2.7, head: 'flat', surround: 'flat', lights: [2,3] },
    { t: 'window', mass: 0, edge: 3, x: 27.5, y: 6.3, w: 1.4, h: 2.7, head: 'flat', surround: 'flat', lights: [2,3] },
    { t: 'relief', near: 1, mass: 0, edge: 3, x: 2.8499999999999996, y: 2, w: 2.2, h: 2.6, d: 0.08, color: 'd9cdb4' },
    { t: 'relief', near: 1, mass: 0, edge: 3, x: 2.8499999999999996, y: 6.6, w: 3, h: 1.4, d: 0.1, color: 'd9cdb4' },
    { t: 'relief', near: 1, mass: 0, edge: 3, x: 32.05, y: 2, w: 2.2, h: 2.6, d: 0.08, color: 'd9cdb4' },
    { t: 'relief', near: 1, mass: 0, edge: 3, x: 32.05, y: 6.6, w: 3, h: 1.4, d: 0.1, color: 'd9cdb4' },
    {
      t: 'turned',
      near: 1,
      at: [-31.55,-8.6],
      slot: 'trim',
      color: 'd8cfba',
      n: 6,
      layers: [[13.2,0.42],[13.568839285714285,0.34],[13.790142857142856,0.4],[13.855714285714285,0.16],[14.019642857142856,0.14],[14.069642857142856,0.02]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-31.55,-7.15],
      slot: 'trim',
      color: 'd8cfba',
      n: 6,
      layers: [[13.2,0.42],[13.743616071428571,0.34],[14.069785714285713,0.4],[14.16642857142857,0.16],[14.408035714285713,0.14],[14.458035714285714,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-31.55,-5.7],
      slot: 'trim',
      color: 'd8cfba',
      n: 6,
      layers: [[13.2,0.42],[13.918392857142857,0.34],[14.34942857142857,0.4],[14.477142857142857,0.16],[14.79642857142857,0.14],[14.846428571428572,0.02]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-31.55,-4.25],
      slot: 'trim',
      color: 'd8cfba',
      n: 6,
      layers: [[13.2,0.42],[14.093169642857141,0.34],[14.629071428571427,0.4],[14.787857142857142,0.16],[15.184821428571428,0.14],[15.23482142857143,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-31.55,-2.8],
      slot: 'trim',
      color: 'd8cfba',
      n: 6,
      layers: [[13.2,0.42],[14.267946428571427,0.34],[14.908714285714284,0.4],[15.098571428571429,0.16],[15.573214285714284,0.14],[15.623214285714285,0.02]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-31.55,-1.3499999999999999],
      slot: 'trim',
      color: 'd8cfba',
      n: 6,
      layers: [[13.2,0.42],[14.442723214285714,0.34],[15.188357142857143,0.4],[15.409285714285714,0.16],[15.961607142857142,0.14],[16.011607142857144,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-31.55,0.1],
      slot: 'trim',
      color: 'd8cfba',
      n: 6,
      layers: [[13.2,0.42],[14.6175,0.34],[15.468,0.4],[15.719999999999999,0.16],[16.349999999999998,0.14],[16.4,0.02]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-31.55,1.55],
      slot: 'trim',
      color: 'd8cfba',
      n: 6,
      layers: [[13.2,0.42],[14.442723214285714,0.34],[15.188357142857143,0.4],[15.409285714285714,0.16],[15.961607142857142,0.14],[16.011607142857144,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-31.55,3],
      slot: 'trim',
      color: 'd8cfba',
      n: 6,
      layers: [[13.2,0.42],[14.267946428571427,0.34],[14.908714285714284,0.4],[15.098571428571429,0.16],[15.573214285714284,0.14],[15.623214285714285,0.02]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-31.55,4.449999999999999],
      slot: 'trim',
      color: 'd8cfba',
      n: 6,
      layers: [[13.2,0.42],[14.093169642857141,0.34],[14.629071428571427,0.4],[14.787857142857142,0.16],[15.184821428571428,0.14],[15.23482142857143,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-31.55,5.8999999999999995],
      slot: 'trim',
      color: 'd8cfba',
      n: 6,
      layers: [[13.2,0.42],[13.918392857142857,0.34],[14.34942857142857,0.4],[14.477142857142857,0.16],[14.79642857142857,0.14],[14.846428571428572,0.02]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-31.55,7.35],
      slot: 'trim',
      color: 'd8cfba',
      n: 6,
      layers: [[13.2,0.42],[13.743616071428571,0.34],[14.069785714285713,0.4],[14.16642857142857,0.16],[14.408035714285713,0.14],[14.458035714285714,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-31.55,8.799999999999999],
      slot: 'trim',
      color: 'd8cfba',
      n: 6,
      layers: [[13.2,0.42],[13.568839285714285,0.34],[13.790142857142856,0.4],[13.855714285714285,0.16],[14.019642857142856,0.14],[14.069642857142856,0.02]]
    },
    { t: 'box', slot: 'wall2', color: 'f0efeb', at: [-15.95,17.6,0], size: [1,8.2,5.6] },
    {
      t: 'boxes',
      near: 1,
      slot: 'glass',
      color: '4b5258',
      at: [[-16.44,19.2,-1.7,0.12,5,1.2,0],[-16.44,19.2,0,0.12,5,1.2,0],[-16.44,19.2,1.7,0.12,5,1.2,0]]
    },
    {
      t: 'prism',
      slot: 'trim',
      color: 'dddcd6',
      of: { ring: [[-16.9,3.1],[-15.2,3.1],[-15.2,-3.1],[-16.9,-3.1]] },
      y: 25.8,
      h: 0.5
    },
    {
      t: 'prism',
      near: 1,
      slot: 'trim',
      color: 'dddcd6',
      of: { ring: [[-16.8,2],[-15.2,2],[-15.2,-2],[-16.8,-2]] },
      y: 26.3,
      h: 0.55
    },
    {
      t: 'rods',
      near: 2,
      slot: 'trim',
      color: 'd5dadb',
      lines: [
        [[-12,29.55,-0.4],[-12,25.85,-12.6],0.07],
        [[-7.8,29.55,-0.4],[-7.8,25.85,-12.6],0.07],
        [[-3.5999999999999996,29.55,-0.4],[-3.5999999999999996,25.85,-12.6],0.07],
        [[0.6000000000000014,29.55,-0.4],[0.6000000000000014,25.85,-12.6],0.07],
        [[4.800000000000001,29.55,-0.4],[4.800000000000001,25.85,-12.6],0.07],
        [[9,29.55,-0.4],[9,25.85,-12.6],0.07],
        [[13.200000000000003,29.55,-0.4],[13.200000000000003,25.85,-12.6],0.07],
        [[17.400000000000002,29.55,-0.4],[17.400000000000002,25.85,-12.6],0.07],
        [[21.6,29.55,-0.4],[21.6,25.85,-12.6],0.07],
        [[-12,29.55,0.4],[-12,25.85,12.6],0.07],
        [[-7.8,29.55,0.4],[-7.8,25.85,12.6],0.07],
        [[-3.5999999999999996,29.55,0.4],[-3.5999999999999996,25.85,12.6],0.07],
        [[0.6000000000000014,29.55,0.4],[0.6000000000000014,25.85,12.6],0.07],
        [[4.800000000000001,29.55,0.4],[4.800000000000001,25.85,12.6],0.07],
        [[9,29.55,0.4],[9,25.85,12.6],0.07],
        [[13.200000000000003,29.55,0.4],[13.200000000000003,25.85,12.6],0.07],
        [[17.400000000000002,29.55,0.4],[17.400000000000002,25.85,12.6],0.07],
        [[21.6,29.55,0.4],[21.6,25.85,12.6],0.07]
      ]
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
