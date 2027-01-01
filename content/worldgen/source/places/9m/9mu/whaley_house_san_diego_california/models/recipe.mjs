// Whaley House: The Whaley House in Old Town San Diego: a two-storey red brick block with a white railed gallery beside a low one-storey brick wing, both behind a porch on slender white posts, with dark green shutters and white double doors.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'whaley_house_san_diego_california',
  title: 'Whaley House',
  anchor: [-117.19461046,32.75283259],
  heading: 32.905,
  description: 'The Whaley House in Old Town San Diego: a two-storey red brick block with a white railed gallery beside a low one-storey brick wing, both behind a porch on slender white posts, with dark green shutters and white double doors.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 7,
  tone: { wall: '9c5644', trim: 'eeeae0', roof: '5a4c42', base: 'a5705a', glass: '2b343b', door: 'eeeae0' },
  mat: { wall: 'brick', roof: 'shingle_cedar', base: 'brick' },
  masses: [
    {
      of: { rect: [-5,0.75,10.399999999999999,12.1,0] },
      h: 4,
      floors: 1,
      face: 'blank',
      faces: { "2": { style: 'georgian', bay: 3, w: 1, h: 0.55, shutters: { color: '26402f', kind: 'louvre' } } },
      base: { h: 0.5, out: 0.06 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.4, gableColor: '9c5644' }
    },
    {
      of: { rect: [5.05,0.3999999999999999,9.700000000000001,13.600000000000001,0] },
      y: 0.02,
      h: 7.6,
      floors: 2,
      face: 'blank',
      faces: {
        "1": { style: 'georgian', bay: 3.4, w: 1, h: 0.55, frame: 'eeeae0', shutters: { color: '26402f', kind: 'louvre' } },
        "2": { style: 'georgian', bay: 3.4, w: 1, h: 0.55, frame: 'eeeae0', shutters: { color: '26402f', kind: 'louvre' } }
      },
      base: { h: 0.5, out: 0.06 },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0.8, coping: true }
    },
    {
      of: { rect: [2.5,-7.949999999999999,9.2,3.3,0] },
      y: 0.04,
      h: 3.2,
      floors: 1,
      face: { style: 'georgian', bay: 3, w: 0.9, h: 0.5, shutters: { color: '26402f', kind: 'louvre' } },
      cornice: 'simple',
      roof: { type: 'shed', pitch: 15, down: 270 }
    },
    {
      of: { rect: [-0.14999999999999947,8.35,20.1,3.1000000000000005,0] },
      y: 0.06,
      h: 0.55,
      floors: 1,
      face: 'blank',
      slot: 'base',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '8f8a82' }
    },
    {
      of: { rect: [-5.1000000000000005,8.5,10.4,3.1999999999999993,0] },
      y: 3.6,
      h: 0.12,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      base: false,
      cornice: 'none',
      roof: { type: 'shed', pitch: 12, down: 90, color: 'e4e2da' }
    },
    {
      of: { rect: [5.1,8.65,10,2.8999999999999995,0] },
      y: 3.75,
      h: 0.35,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', color: '9a9a94' }
    }
  ],
  parts: [
    { t: 'box', at: [-10,0.5499999999999998,9.7], size: [0.2,3.1500000000000004,0.2], color: 'eeeae0' },
    { t: 'box', at: [-7.4,0.5499999999999998,9.7], size: [0.2,3.1500000000000004,0.2], color: 'eeeae0' },
    { t: 'box', at: [-4.8,0.5499999999999998,9.7], size: [0.2,3.1500000000000004,0.2], color: 'eeeae0' },
    { t: 'box', at: [-2.2,0.5499999999999998,9.7], size: [0.2,3.1500000000000004,0.2], color: 'eeeae0' },
    { t: 'box', at: [0.4,0.5499999999999998,9.7], size: [0.2,3.1500000000000004,0.2], color: 'eeeae0' },
    { t: 'box', at: [3.5,0.5499999999999998,9.7], size: [0.2,3.1500000000000004,0.2], color: 'eeeae0' },
    { t: 'box', at: [6.6,0.5499999999999998,9.7], size: [0.2,3.1500000000000004,0.2], color: 'eeeae0' },
    { t: 'box', at: [9.7,0.5499999999999998,9.7], size: [0.2,3.1500000000000004,0.2], color: 'eeeae0' },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 1.9,
      y: 1.3,
      w: 1.1,
      h: 2,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'eeeae0'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 8.4,
      y: 1.3,
      w: 1.1,
      h: 2,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'eeeae0'
    },
    {
      t: 'relief',
      mass: 0,
      edge: 0,
      x: 0.9749999999999999,
      y: 1.28,
      w: 0.55,
      h: 2.04,
      d: 0.07,
      color: '2f4a37',
      near: 1
    },
    { t: 'relief', mass: 0, edge: 0, x: 2.825, y: 1.28, w: 0.55, h: 2.04, d: 0.07, color: '2f4a37', near: 1 },
    {
      t: 'relief',
      mass: 0,
      edge: 0,
      x: 7.4750000000000005,
      y: 1.28,
      w: 0.55,
      h: 2.04,
      d: 0.07,
      color: '2f4a37',
      near: 1
    },
    { t: 'relief', mass: 0, edge: 0, x: 9.325000000000001, y: 1.28, w: 0.55, h: 2.04, d: 0.07, color: '2f4a37', near: 1 },
    { t: 'door', mass: 0, edge: 0, x: 5.2, y: 0.55, w: 1.4, h: 2.7, color: 'eeeae0', lights: [2,1] },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 1.7,
      y: 1.3,
      w: 1.1,
      h: 2,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'eeeae0'
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 8,
      y: 1.3,
      w: 1.1,
      h: 2,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'eeeae0'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 0,
      x: 0.7749999999999999,
      y: 1.28,
      w: 0.55,
      h: 2.04,
      d: 0.07,
      color: '2f4a37',
      near: 1
    },
    { t: 'relief', mass: 1, edge: 0, x: 2.625, y: 1.28, w: 0.55, h: 2.04, d: 0.07, color: '2f4a37', near: 1 },
    { t: 'relief', mass: 1, edge: 0, x: 7.075, y: 1.28, w: 0.55, h: 2.04, d: 0.07, color: '2f4a37', near: 1 },
    { t: 'relief', mass: 1, edge: 0, x: 8.925, y: 1.28, w: 0.55, h: 2.04, d: 0.07, color: '2f4a37', near: 1 },
    { t: 'door', mass: 1, edge: 0, x: 4.85, y: 0.55, w: 1.5, h: 2.7, color: 'eeeae0' },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 1.7,
      y: 4.75,
      w: 1.05,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'eeeae0'
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 8,
      y: 4.75,
      w: 1.05,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'eeeae0'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 0,
      x: 0.8124999999999999,
      y: 4.73,
      w: 0.525,
      h: 1.94,
      d: 0.07,
      color: '2f4a37',
      near: 1
    },
    { t: 'relief', mass: 1, edge: 0, x: 2.5875, y: 4.73, w: 0.525, h: 1.94, d: 0.07, color: '2f4a37', near: 1 },
    { t: 'relief', mass: 1, edge: 0, x: 7.1125, y: 4.73, w: 0.525, h: 1.94, d: 0.07, color: '2f4a37', near: 1 },
    { t: 'relief', mass: 1, edge: 0, x: 8.8875, y: 4.73, w: 0.525, h: 1.94, d: 0.07, color: '2f4a37', near: 1 },
    { t: 'door', mass: 1, edge: 0, x: 4.85, y: 4.1, w: 1.3, h: 2.6, color: 'eeeae0' },
    {
      t: 'rods',
      color: 'eeeae0',
      lines: [
        [[0.2,5,9.95],[10,5,9.95],0.06],
        [[0.2,4.22,9.95],[10,4.22,9.95],0.045],
        [[0.2,4.1,9.95],[0.2,5,9.95],0.035],
        [[0.6260869565217392,4.1,9.95],[0.6260869565217392,5,9.95],0.035],
        [[1.0521739130434784,4.1,9.95],[1.0521739130434784,5,9.95],0.035],
        [[1.4782608695652175,4.1,9.95],[1.4782608695652175,5,9.95],0.035],
        [[1.9043478260869566,4.1,9.95],[1.9043478260869566,5,9.95],0.035],
        [[2.330434782608696,4.1,9.95],[2.330434782608696,5,9.95],0.035],
        [[2.7565217391304353,4.1,9.95],[2.7565217391304353,5,9.95],0.035],
        [[3.1826086956521746,4.1,9.95],[3.1826086956521746,5,9.95],0.035],
        [[3.6086956521739135,4.1,9.95],[3.6086956521739135,5,9.95],0.035],
        [[4.034782608695652,4.1,9.95],[4.034782608695652,5,9.95],0.035],
        [[4.460869565217392,4.1,9.95],[4.460869565217392,5,9.95],0.035],
        [[4.8869565217391315,4.1,9.95],[4.8869565217391315,5,9.95],0.035],
        [[5.31304347826087,4.1,9.95],[5.31304347826087,5,9.95],0.035],
        [[5.739130434782609,4.1,9.95],[5.739130434782609,5,9.95],0.035],
        [[6.165217391304349,4.1,9.95],[6.165217391304349,5,9.95],0.035],
        [[6.591304347826087,4.1,9.95],[6.591304347826087,5,9.95],0.035],
        [[7.017391304347827,4.1,9.95],[7.017391304347827,5,9.95],0.035],
        [[7.443478260869567,4.1,9.95],[7.443478260869567,5,9.95],0.035],
        [[7.869565217391305,4.1,9.95],[7.869565217391305,5,9.95],0.035],
        [[8.295652173913043,4.1,9.95],[8.295652173913043,5,9.95],0.035],
        [[8.721739130434782,4.1,9.95],[8.721739130434782,5,9.95],0.035],
        [[9.147826086956522,4.1,9.95],[9.147826086956522,5,9.95],0.035],
        [[9.573913043478262,4.1,9.95],[9.573913043478262,5,9.95],0.035],
        [[10,4.1,9.95],[10,5,9.95],0.035],
        [[10,5,9.95],[10,5,7.2],0.06],
        [[10,4.22,9.95],[10,4.22,7.2],0.045],
        [[10,4.1,9.95],[10,5,9.95],0.035],
        [[10,4.1,9.557142857142857],[10,5,9.557142857142857],0.035],
        [[10,4.1,9.164285714285715],[10,5,9.164285714285715],0.035],
        [[10,4.1,8.77142857142857],[10,5,8.77142857142857],0.035],
        [[10,4.1,8.378571428571428],[10,5,8.378571428571428],0.035],
        [[10,4.1,7.985714285714286],[10,5,7.985714285714286],0.035],
        [[10,4.1,7.592857142857143],[10,5,7.592857142857143],0.035],
        [[10,4.1,7.2],[10,5,7.2],0.035]
      ],
      near: 1
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 3.5,
      y: 1.3,
      w: 0.95,
      h: 1.6,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'eeeae0'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 8.6,
      y: 1.3,
      w: 0.95,
      h: 1.6,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'eeeae0'
    },
    {
      t: 'relief',
      mass: 0,
      edge: 3,
      x: 2.6875,
      y: 1.28,
      w: 0.475,
      h: 1.6400000000000001,
      d: 0.07,
      color: '2f4a37',
      near: 1
    },
    {
      t: 'relief',
      mass: 0,
      edge: 3,
      x: 4.3125,
      y: 1.28,
      w: 0.475,
      h: 1.6400000000000001,
      d: 0.07,
      color: '2f4a37',
      near: 1
    },
    {
      t: 'relief',
      mass: 0,
      edge: 3,
      x: 7.7875,
      y: 1.28,
      w: 0.475,
      h: 1.6400000000000001,
      d: 0.07,
      color: '2f4a37',
      near: 1
    },
    {
      t: 'relief',
      mass: 0,
      edge: 3,
      x: 9.4125,
      y: 1.28,
      w: 0.475,
      h: 1.6400000000000001,
      d: 0.07,
      color: '2f4a37',
      near: 1
    },
    { t: 'window', mass: 0, edge: 3, y: 4.3, w: 0.8, h: 1.1, frame: '2f4a37', lights: [2,2] },
    { t: 'chimneys', at: [[-8.8,0.7,7.4,0.9,0.7],[8.6,-2,9.8,0.9,0.7],[2,-2,9.8,0.9,0.7]], color: '9c5644' }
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
