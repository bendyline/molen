// Fort Gaines (Alabama): Fort Gaines on Dauphin Island: a brick pentagon with a squat bastion at each corner, long loopholed curtain walls, a turf rampart behind them and brick quarters and a concrete battery on the parade.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_gaines_alabama',
  title: 'Fort Gaines (Alabama)',
  anchor: [-88.07564457,30.24847706],
  heading: -5,
  description: 'Fort Gaines on Dauphin Island: a brick pentagon with a squat bastion at each corner, long loopholed curtain walls, a turf rampart behind them and brick quarters and a concrete battery on the parade.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a26f55', base: '7f6050', roof: '6e6a62', trim: 'b59a7e', glass: '1f1b18', door: '3a2c22' },
  mat: { wall: 'brick', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { rect: [55,-17.5,41.08,2.4,-113.05] },
      h: 5.6,
      face: { style: 'slits', bay: 5.5, w: 0.5, h: 0.17, sillAt: 0.52, edge: 1.5 },
      base: { h: 0.6, out: 0.2 },
      cornice: 'band',
      corniceColor: 'b59a7e',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [11,-44.5,58.36,2.4,-174.12] },
      h: 5.6,
      face: { style: 'slits', bay: 5.5, w: 0.5, h: 0.17, sillAt: 0.52, edge: 1.5 },
      base: { h: 0.6, out: 0.2 },
      cornice: 'band',
      corniceColor: 'b59a7e',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [-48.5,-6,88.27,2.4,121.26] },
      h: 5.6,
      face: { style: 'slits', bay: 5.5, w: 0.5, h: 0.17, sillAt: 0.52, edge: 1.5 },
      base: { h: 0.6, out: 0.2 },
      cornice: 'band',
      corniceColor: 'b59a7e',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [-33.5,44,72.57,2.4,11.17] },
      h: 5.6,
      face: { style: 'slits', bay: 5.5, w: 0.5, h: 0.17, sillAt: 0.52, edge: 1.5 },
      base: { h: 0.6, out: 0.2 },
      cornice: 'band',
      corniceColor: 'b59a7e',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [36,29,64.03,2.4,-38.42] },
      h: 5.6,
      face: { style: 'slits', bay: 5.5, w: 0.5, h: 0.17, sillAt: 0.52, edge: 1.5 },
      base: { h: 0.6, out: 0.2 },
      cornice: 'band',
      corniceColor: 'b59a7e',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [66.49,6.12,13,14,4.69] },
      h: 7,
      y: 0.02,
      face: { style: 'slits', bay: 5.5, w: 0.5, h: 0.17, sillAt: 0.52, edge: 1.5 },
      base: { h: 0.6, out: 0.2 },
      cornice: 'band',
      corniceColor: 'b59a7e',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [46.05,-42.07,13,14,-45.69] },
      h: 7,
      y: 0.02,
      face: { style: 'slits', bay: 5.5, w: 0.5, h: 0.17, sillAt: 0.52, edge: 1.5 },
      base: { h: 0.6, out: 0.2 },
      cornice: 'band',
      corniceColor: 'b59a7e',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-23.72,-49.31,13,14,-118.86] },
      h: 7,
      y: 0.02,
      face: { style: 'slits', bay: 5.5, w: 0.5, h: 0.17, sillAt: 0.52, edge: 1.5 },
      base: { h: 0.6, out: 0.2 },
      cornice: 'band',
      corniceColor: 'b59a7e',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-75.37,36.61,13,14,155.83] },
      h: 7,
      y: 0.02,
      face: { style: 'slits', bay: 5.5, w: 0.5, h: 0.17, sillAt: 0.52, edge: 1.5 },
      base: { h: 0.6, out: 0.2 },
      cornice: 'band',
      corniceColor: 'b59a7e',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [7.09,53.5,13,14,86.63] },
      h: 7,
      y: 0.02,
      face: { style: 'slits', bay: 5.5, w: 0.5, h: 0.17, sillAt: 0.52, edge: 1.5 },
      base: { h: 0.6, out: 0.2 },
      cornice: 'band',
      corniceColor: 'b59a7e',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-17,12,17,11,0] },
      h: 5.4,
      face: { style: 'georgian', bay: 3.6, w: 1.1, h: 0.5, frame: '54463c' },
      base: false,
      cornice: 'band',
      roof: { type: 'hip', pitch: 22, over: 0.4 }
    },
    {
      of: { rect: [25,-3,14,11,-8] },
      h: 4.6,
      face: { style: 'georgian', bay: 3.6, w: 1.1, h: 0.5, frame: '54463c' },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-27,-9,7,12,15] },
      h: 3.6,
      face: { style: 'cottage', bay: 3 },
      color: 'e4e2da',
      base: false,
      roof: { type: 'gable', pitch: 22, color: 'd9d9d4' }
    },
    {
      of: { rect: [37,-12,13,30,14] },
      h: 2.2,
      color: '9d998e',
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: '97948b' }
    },
    {
      of: { rect: [39,-13,8,15,14] },
      h: 4,
      color: '8e8a80',
      face: { style: 'slits', bay: 3.5, w: 1.1, h: 0.45, sillAt: 0.3 },
      base: false,
      roof: { type: 'flat', parapet: 0.4, color: '8b887f' }
    }
  ],
  parts: [
    { t: 'wall', path: [[53.06,0.07],[40.62,-29.15]], h: 3.2, thick: 4, color: '74814a' },
    { t: 'wall', path: [[31.01,-35.04],[-11.25,-39.4]], h: 3.2, thick: 4, color: '74814a' },
    { t: 'wall', path: [[-24.25,-30.99],[-55.95,21.23]], h: 3.2, thick: 4, color: '74814a' },
    { t: 'wall', path: [[-52.67,32.15],[-2.33,42.09]], h: 3.2, thick: 4, color: '74814a' },
    { t: 'wall', path: [[12.85,38.82],[48.91,10.22]], h: 3.2, thick: 4, color: '74814a' },
    { t: 'rods', color: '24241f', lines: [[[65,8,6],[68.05,8.3,6.25],0.35]] },
    { t: 'rods', color: '24241f', lines: [[[45,8,-41],[47.05,8.3,-43.1],0.35]] },
    { t: 'rods', color: '24241f', lines: [[[-23,8,-48],[-24.35,8.3,-50.45],0.35]] },
    { t: 'rods', color: '24241f', lines: [[[-74,8,36],[-77.9,8.3,37.75],0.35]] },
    { t: 'rods', color: '24241f', lines: [[[7,8,52],[7.15,8.3,54.55],0.35]] },
    { t: 'door', at: [-49.3,-4.5], deg: -121, w: 3, h: 3.6 }
  ],
  bury: 0.97
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
