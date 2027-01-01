// Hazlitt Theatre: The Hazlitt Theatre in the former corn exchange of Maidstone: toward Earl Street a cream front with three arched windows, a small clock gable, a purple name band and a sloping glass canopy; along Market Buildings a long arcade on stout columns.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hazlitt_theatre',
  title: 'Hazlitt Theatre',
  anchor: [0.5215233,51.2746154],
  heading: 0.352783,
  description: 'The Hazlitt Theatre in the former corn exchange of Maidstone: toward Earl Street a cream front with three arched windows, a small clock gable, a purple name band and a sloping glass canopy; along Market Buildings a long arcade on stout columns.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-6.13,12.88],[6.23,12.84],[6.31,-12.81],[-6.22,-12.84]]}], parts: [] };

const design = {
  front: 2,
  tone: { wall: 'ece6d6', roof: '6a6e74', trim: 'f4f1ea', base: '4a4e55', glass: '39434b', door: '3b3a3c', metal: '2c2d30' },
  mat: { wall: 'stucco', roof: 'slate', trim: 'plaster_lime', base: 'stucco' },
  masses: [
    { of: 'plan', h: 8.2, hidden: true },
    {
      of: { ring: [[-6.2,12.8],[6.2,12.8],[6.3,-12.8],[-6.2,-12.8]] },
      y: 5.2,
      h: 3,
      floors: 1,
      face: { style: 'classical', bay: 3.2, w: 0.7, h: 0.36, sillAt: 0.4, head: 'round', surround: 'none', lights: [1,2] },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 27, over: 0.6 },
      faces: { "2": 'blank' }
    },
    {
      of: { rect: [1.6500000000000001,0,9.1,25.5,0] },
      h: 5.3,
      floors: 1,
      face: { style: 'classical', bay: 4.2, w: 1.5, h: 0.46, head: 'flat', surround: 'flat' },
      faces: { "3": { style: 'shop', bay: 3.6, w: 2.8, h: 0.62 } },
      base: { h: 0.5, out: 0.05 },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-4.5,-12.075,3.4000000000000004,1.3499999999999996,0] },
      h: 5.3,
      floors: 1,
      face: 'blank',
      base: { h: 0.9, out: 0.05 },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-5.75,3.8,0.9000000000000004,1.4,0] },
      h: 5.3,
      floors: 1,
      face: 'blank',
      base: { h: 0.9, out: 0.05 },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-4.5,12.325,3.4000000000000004,0.8499999999999996,0] },
      h: 5.3,
      floors: 1,
      face: 'blank',
      base: { h: 0.9, out: 0.05 },
      cornice: 'none',
      roof: { type: 'none' }
    },
    { of: { rect: [-4.575,-4.15,3.1500000000000004,14.5,0] }, h: 5.3, hidden: true },
    { of: { rect: [-4.575,8.2,3.1500000000000004,7.4,0] }, h: 5.3, hidden: true }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 6,
      edge: 3,
      depth: 0,
      thick: 0.8,
      h: 5.3,
      n: 7,
      w: 1.66,
      open: 3.75,
      roof: 0,
      trim: 'f4f1ea',
      keystone: false
    },
    {
      t: 'arcade',
      mass: 7,
      edge: 3,
      depth: 0,
      thick: 0.8,
      h: 5.3,
      n: 3,
      w: 2.04,
      open: 4.4,
      roof: 0,
      trim: 'f4f1ea',
      keystone: false
    },
    { t: 'column', at: [-5.98,1.0285714285714285], h: 2.95, r: 0.25, order: 'doric' },
    { t: 'column', at: [-5.98,-1.0428571428571431], h: 2.95, r: 0.25, order: 'doric' },
    { t: 'column', at: [-5.98,-3.114285714285715], h: 2.95, r: 0.25, order: 'doric' },
    { t: 'column', at: [-5.98,-5.185714285714287], h: 2.95, r: 0.25, order: 'doric' },
    { t: 'column', at: [-5.98,-7.257142857142858], h: 2.95, r: 0.25, order: 'doric' },
    { t: 'column', at: [-5.98,-9.328571428571431], h: 2.95, r: 0.25, order: 'doric' },
    { t: 'column', at: [-5.98,6.966666666666667], h: 3.4, r: 0.28, order: 'doric' },
    { t: 'column', at: [-5.98,9.433333333333334], h: 3.4, r: 0.28, order: 'doric' },
    {
      t: 'turned',
      at: [-5.98,1.0285714285714285],
      slot: 'base',
      color: '4a4e55',
      layers: [[0,0.34],[0.62,0.34],[0.72,0.28]],
      n: 12
    },
    {
      t: 'turned',
      at: [-5.98,-1.0428571428571431],
      slot: 'base',
      color: '4a4e55',
      layers: [[0,0.34],[0.62,0.34],[0.72,0.28]],
      n: 12
    },
    {
      t: 'turned',
      at: [-5.98,-3.114285714285715],
      slot: 'base',
      color: '4a4e55',
      layers: [[0,0.34],[0.62,0.34],[0.72,0.28]],
      n: 12
    },
    {
      t: 'turned',
      at: [-5.98,-5.185714285714287],
      slot: 'base',
      color: '4a4e55',
      layers: [[0,0.34],[0.62,0.34],[0.72,0.28]],
      n: 12
    },
    {
      t: 'turned',
      at: [-5.98,-7.257142857142858],
      slot: 'base',
      color: '4a4e55',
      layers: [[0,0.34],[0.62,0.34],[0.72,0.28]],
      n: 12
    },
    {
      t: 'turned',
      at: [-5.98,-9.328571428571431],
      slot: 'base',
      color: '4a4e55',
      layers: [[0,0.34],[0.62,0.34],[0.72,0.28]],
      n: 12
    },
    {
      t: 'turned',
      at: [-5.98,6.966666666666667],
      slot: 'base',
      color: '4a4e55',
      layers: [[0,0.38],[0.62,0.38],[0.72,0.31]],
      n: 12
    },
    {
      t: 'turned',
      at: [-5.98,9.433333333333334],
      slot: 'base',
      color: '4a4e55',
      layers: [[0,0.38],[0.62,0.38],[0.72,0.31]],
      n: 12
    },
    { t: 'bands', mass: 1, ys: [0.05], h: 0.28, out: 0.12, color: 'f4f1ea' },
    { t: 'rods', color: '2c2d30', lines: [[[-6.2,7,2.2],[-7.5,7,2.2],0.05],[[-6.2,6,2.2],[-7.4,6.9,2.2],0.04]] },
    { t: 'box', at: [-7.1,5.75,2.2], size: [0.7,1.1,0.08], slot: 'glass' },
    { t: 'rods', color: '2c2d30', lines: [[[-6.2,7,-6.6],[-7.5,7,-6.6],0.05],[[-6.2,6,-6.6],[-7.4,6.9,-6.6],0.04]] },
    { t: 'box', at: [-7.1,5.75,-6.6], size: [0.7,1.1,0.08], slot: 'glass' },
    {
      t: 'window',
      at: [-3.9,-12.82],
      deg: 180,
      y: 5.35,
      w: 1.25,
      h: 2.15,
      head: 'round',
      lights: [2,2],
      surround: 'none',
      frame: 'f6f3ec'
    },
    {
      t: 'window',
      at: [0,-12.82],
      deg: 180,
      y: 5.35,
      w: 1.25,
      h: 2.15,
      head: 'round',
      lights: [2,2],
      surround: 'none',
      frame: 'f6f3ec'
    },
    {
      t: 'window',
      at: [3.9,-12.82],
      deg: 180,
      y: 5.35,
      w: 1.25,
      h: 2.15,
      head: 'round',
      lights: [2,2],
      surround: 'none',
      frame: 'f6f3ec'
    },
    { t: 'boxes', slot: 'paint', color: '4a3170', at: [[0,4.1,-12.870000000000001,12.5,0.8,0.12]] },
    {
      t: 'sign',
      text: 'HAZLITT THEATRE',
      at: [0,-12.950000000000001],
      deg: 180,
      y: 4.25,
      h: 0.48,
      w: 5.4,
      color: 'f4f0f6'
    },
    { t: 'boxes', slot: 'paint', color: '6b4a8c', at: [[-1.95,5.5,-13.27,0.06,1.8,0.6],[1.95,5.5,-13.27,0.06,1.8,0.6]] },
    {
      t: 'sheet',
      slot: 'glass',
      color: 'aeb9be',
      faces: [[[-6.2,3.95,-12.82],[6.2,3.95,-12.82],[6.2,3.2,-15.120000000000001],[-6.2,3.2,-15.120000000000001]]]
    },
    {
      t: 'rods',
      slot: 'paint',
      color: 'eceff0',
      near: 1,
      lines: [
        [[-6.2,4,-12.82],[-6.2,3.25,-15.120000000000001],0.045],
        [[-5.511111111111111,4,-12.82],[-5.511111111111111,3.25,-15.120000000000001],0.045],
        [[-4.822222222222223,4,-12.82],[-4.822222222222223,3.25,-15.120000000000001],0.045],
        [[-4.133333333333333,4,-12.82],[-4.133333333333333,3.25,-15.120000000000001],0.045],
        [[-3.4444444444444446,4,-12.82],[-3.4444444444444446,3.25,-15.120000000000001],0.045],
        [[-2.7555555555555555,4,-12.82],[-2.7555555555555555,3.25,-15.120000000000001],0.045],
        [[-2.0666666666666664,4,-12.82],[-2.0666666666666664,3.25,-15.120000000000001],0.045],
        [[-1.3777777777777782,4,-12.82],[-1.3777777777777782,3.25,-15.120000000000001],0.045],
        [[-0.6888888888888891,4,-12.82],[-0.6888888888888891,3.25,-15.120000000000001],0.045],
        [[0,4,-12.82],[0,3.25,-15.120000000000001],0.045],
        [[0.6888888888888891,4,-12.82],[0.6888888888888891,3.25,-15.120000000000001],0.045],
        [[1.3777777777777782,4,-12.82],[1.3777777777777782,3.25,-15.120000000000001],0.045],
        [[2.0666666666666673,4,-12.82],[2.0666666666666673,3.25,-15.120000000000001],0.045],
        [[2.7555555555555555,4,-12.82],[2.7555555555555555,3.25,-15.120000000000001],0.045],
        [[3.4444444444444438,4,-12.82],[3.4444444444444438,3.25,-15.120000000000001],0.045],
        [[4.133333333333334,4,-12.82],[4.133333333333334,3.25,-15.120000000000001],0.045],
        [[4.822222222222222,4,-12.82],[4.822222222222222,3.25,-15.120000000000001],0.045],
        [[5.511111111111112,4,-12.82],[5.511111111111112,3.25,-15.120000000000001],0.045],
        [[6.2,4,-12.82],[6.2,3.25,-15.120000000000001],0.045]
      ]
    },
    { t: 'boxes', slot: 'paint', color: '9a5f9c', at: [[0,2.98,-15.14,12.5,0.3,0.08]] },
    {
      t: 'sheet',
      slot: 'paint',
      color: '8a4f90',
      faces: [[[-1.5,3.25,-15.190000000000001],[1.5,3.25,-15.190000000000001],[0,3.95,-15.190000000000001]]]
    },
    { t: 'boxes', slot: 'paint', color: '2b2c30', at: [[1.6,0.3,-12.85,8.6,2.75,0.08]] },
    {
      t: 'boxes',
      slot: 'paint',
      color: 'e3dfe6',
      near: 1,
      at: [[4.6,0.7,-12.91,1.6,1.9,0.05],[2.5,0.7,-12.91,1.6,1.9,0.05]]
    },
    { t: 'boxes', slot: 'paint', color: '5b3479', near: 1, at: [[0.4,0.4,-12.91,1.6,2.2,0.05]] },
    { t: 'door', at: [-1.7,-12.9], deg: 180, w: 1.7, h: 2.35, lights: [2,1], color: '3a3d42', surround: 'none' },
    {
      t: 'front',
      mass: 1,
      edge: 2,
      w: 3.6,
      h: 2.35,
      thick: 0.6,
      shape: [[0,1],[0.18,0.97],[0.36,0.86],[0.44,0.74],[0.72,0.66],[0.74,0.5],[1,0.42],[1,0]]
    },
    { t: 'clock', at: [0,-12.870000000000001], deg: 180, edge: 0, y: 9.35, r: 0.48, color: '2a2b2d' },
    { t: 'chimneys', color: 'cfc7b4', at: [[-4.9,-10.6,11.8,0.9,0.9],[5.2,-8.5,11,0.8,0.8]], pots: 0 }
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
