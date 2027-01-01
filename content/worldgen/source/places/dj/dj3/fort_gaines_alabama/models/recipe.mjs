// Fort Gaines (Alabama): Fort Gaines on Dauphin Island: a brick pentagon with a squat bastion at each corner, long loopholed curtain walls, a turf rampart behind them and brick quarters and a concrete battery on the parade.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_gaines_alabama',
  title: 'Fort Gaines (Alabama)',
  anchor: [-88.0754782,30.2483693],
  heading: 0,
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
      of: { rect: [55.75,-9.1,74.24,2.4,88.16] },
      h: 5.6,
      face: { style: 'slits', bay: 5.5, w: 0.5, h: 0.17, sillAt: 0.52, edge: 1.5 },
      base: { h: 0.6, out: 0.2 },
      cornice: 'band',
      corniceColor: 'b59a7e',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [24.1,52,66.16,2.4,150.07] },
      h: 5.6,
      face: { style: 'slits', bay: 5.5, w: 0.5, h: 0.17, sillAt: 0.52, edge: 1.5 },
      base: { h: 0.6, out: 0.2 },
      cornice: 'band',
      corniceColor: 'b59a7e',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [-44.65,53.1,69.96,2.4,-153.4] },
      h: 5.6,
      face: { style: 'slits', bay: 5.5, w: 0.5, h: 0.17, sillAt: 0.52, edge: 1.5 },
      base: { h: 0.6, out: 0.2 },
      cornice: 'band',
      corniceColor: 'b59a7e',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [-50.3,-25,124.61,2.4,-63.43] },
      h: 5.6,
      face: { style: 'slits', bay: 5.5, w: 0.5, h: 0.17, sillAt: 0.52, edge: 1.5 },
      base: { h: 0.6, out: 0.2 },
      cornice: 'band',
      corniceColor: 'b59a7e',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [17.1,-68.2,71.98,2.4,24.5] },
      h: 5.6,
      face: { style: 'slits', bay: 5.5, w: 0.5, h: 0.17, sillAt: 0.52, edge: 1.5 },
      base: { h: 0.6, out: 0.2 },
      cornice: 'band',
      corniceColor: 'b59a7e',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [55.48,-52.24,13,14,-43.81] },
      h: 7,
      y: 0.02,
      face: { style: 'slits', bay: 5.5, w: 0.5, h: 0.17, sillAt: 0.52, edge: 1.5 },
      base: { h: 0.6, out: 0.2 },
      cornice: 'band',
      corniceColor: 'b59a7e',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [58.4,33.74,13,14,29.74] },
      h: 7,
      y: 0.02,
      face: { style: 'slits', bay: 5.5, w: 0.5, h: 0.17, sillAt: 0.52, edge: 1.5 },
      base: { h: 0.6, out: 0.2 },
      cornice: 'band',
      corniceColor: 'b59a7e',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-9.1,72.49,13,14,97.53] },
      h: 7,
      y: 0.02,
      face: { style: 'slits', bay: 5.5, w: 0.5, h: 0.17, sillAt: 0.52, edge: 1.5 },
      base: { h: 0.6, out: 0.2 },
      cornice: 'band',
      corniceColor: 'b59a7e',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-81.78,35.79,13,14,156.82] },
      h: 7,
      y: 0.02,
      face: { style: 'slits', bay: 5.5, w: 0.5, h: 0.17, sillAt: 0.52, edge: 1.5 },
      base: { h: 0.6, out: 0.2 },
      cornice: 'band',
      corniceColor: 'b59a7e',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-20.55,-86.66,13,14,-103.5] },
      h: 7,
      y: 0.02,
      face: { style: 'slits', bay: 5.5, w: 0.5, h: 0.17, sillAt: 0.52, edge: 1.5 },
      base: { h: 0.6, out: 0.2 },
      cornice: 'band',
      corniceColor: 'b59a7e',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-26.2,-25.7,12,8,-60] },
      h: 4.6,
      face: { style: 'georgian', bay: 3.6, w: 1.1, h: 0.5, frame: '54463c' },
      base: false,
      cornice: 'band',
      roof: { type: 'hip', pitch: 22, over: 0.4 }
    },
    {
      of: { rect: [-36.7,-6.6,11,8,-60] },
      h: 4.2,
      face: { style: 'georgian', bay: 3.6, w: 1.1, h: 0.5, frame: '54463c' },
      base: false,
      cornice: 'band',
      roof: { type: 'hip', pitch: 22, over: 0.4 }
    },
    {
      of: { rect: [-25.3,19.7,16,15,25] },
      h: 5.4,
      face: { style: 'georgian', bay: 3.6, w: 1.1, h: 0.5, frame: '54463c' },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4, color: '2e2d2f' }
    },
    {
      of: { rect: [-31,28.4,13,8,25] },
      y: 0.02,
      h: 3.6,
      face: { style: 'georgian', bay: 3.6, w: 1.1, h: 0.5, frame: '54463c' },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', color: '8a6b5a' }
    },
    {
      of: { rect: [20,10,13,15,20] },
      h: 2.6,
      color: 'b9b4a6',
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.3, color: 'cdc8ba' }
    },
    {
      of: { rect: [39,-9,60,13,88] },
      h: 2.2,
      color: '9d998e',
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: '97948b' }
    },
    {
      of: { rect: [40,-10,30,8,88] },
      y: 0.02,
      h: 3.8,
      color: '8e8a80',
      face: { style: 'slits', bay: 3.5, w: 1.1, h: 0.45, sillAt: 0.3 },
      base: false,
      roof: { type: 'flat', parapet: 0.4, color: '8b887f' }
    },
    {
      of: { rect: [19.5,39.7,20,9,50] },
      h: 3.2,
      face: { style: 'cottage', bay: 3 },
      color: 'e4e2da',
      base: false,
      roof: { type: 'gable', pitch: 20, color: 'e2e2de' }
    },
    {
      of: { rect: [7.5,-48.8,26,5,32] },
      h: 3,
      face: 'blank',
      color: 'b09a7c',
      base: false,
      roof: { type: 'gable', pitch: 20, color: 'a89274' }
    }
  ],
  parts: [
    { t: 'wall', path: [[46.06,-33.72],[47.73,18.63]], h: 3, thick: 4, color: 'a89c7c' },
    { t: 'wall', path: [[40.82,31.97],[-0.2,55.59]], h: 3, thick: 4, color: 'a89c7c' },
    { t: 'wall', path: [[-15.22,55.83],[-59.66,33.57]], h: 3, thick: 4, color: 'a89c7c' },
    { t: 'wall', path: [[-60.9,16.51],[-23.47,-58.32]], h: 3, thick: 4, color: 'a89c7c' },
    { t: 'wall', path: [[-8.75,-67.76],[37.61,-46.62]], h: 3, thick: 4, color: 'a89c7c' },
    { t: 'rods', color: '24241f', lines: [[[54.4,7.3,-51.2],[57.1,7.6,-53.79],0.35]] },
    { t: 'rods', color: '24241f', lines: [[[57.1,7.3,33],[59.94,7.6,34.62],0.35]] },
    { t: 'rods', color: '24241f', lines: [[[-8.9,7.3,71],[-9.37,7.6,74.52],0.35]] },
    { t: 'rods', color: '24241f', lines: [[[-80.4,7.3,35.2],[-84.44,7.6,36.93],0.35]] },
    { t: 'rods', color: '24241f', lines: [[[-20.2,7.3,-85.2],[-21.23,7.6,-89.49],0.35]] },
    { t: 'door', at: [-51.46,-25.53], deg: 116.6, w: 3, h: 3.6 }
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
