// Quarry Bank Mill: Quarry Bank Mill at Styal: long red brick cotton mill ranges of up to five storeys with rows of white small-paned windows, a gabled centre with a clock and cupola, a low range along the river and a tall round brick chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'quarry_bank_mill',
  title: 'Quarry Bank Mill',
  anchor: [-2.250186,53.3435954],
  heading: -77.905,
  description: 'Quarry Bank Mill at Styal: long red brick cotton mill ranges of up to five storeys with rows of white small-paned windows, a gabled centre with a clock and cupola, a low range along the river and a tall round brick chimney.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -50.8,
    z: -18.8,
    step: 6,
    nx: 18,
    h: [-2.9,-2.9,-2.9,-3,-3.1,-3.2,-3.3,-3.3,-3.4,-3.4,-3.5,-3.5,-3.4,-3.4,-3.3,-3.3,-3.1,-3,-2.1,-2.2,-2.3,-2.4,-2.4,-2.4,-2.5,-2.5,-2.5,-2.5,-2.6,-2.6,-2.6,-2.5,-2.4,-2.3,-2.1,-1.9,-1.2,-1.3,-1.3,-1.4,-1.4,-1.4,-1.5,-1.5,-1.5,-1.5,-1.4,-1.4,-1.4,-1.3,-1.2,-1.1,-1,-0.8,-0.1,-0.2,-0.3,-0.4,-0.3,-0.3,-0.3,-0.3,-0.2,-0.2,-0.1,-0.2,-0.2,0,0.1,0.2,0.4,0.6,1.2,1,1,0.9,0.9,0.9,0.9,1,1.1,1.2,1.3,1.3,1.4,1.5,1.5,1.7,1.8,2.1,2.7,2.4,2.3,2.3,2.3,2.3,2.4,2.5,2.6,2.7,2.7,2.8,2.9,3,3.1,3.2,3.4,3.7,4.2,3.9,3.8,3.7,3.8,3.8,3.9,4,4.1,4.2,4.3,4.4,4.5,4.6,4.7,4.8,5,5.3,5.7,5.5,5.3,5.3,5.4,5.5,5.6,5.7,5.8,5.8,5.9,6,6.1,6.2,6.3,6.5,6.7,6.9]
  }
};

const design = {
  front: 2,
  tone: { wall: '8a5646', trim: 'cfc6b4', roof: '4e5258', base: '5a453c', glass: '2a323a', door: '2c2c30' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_sandstone', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-0.6000000000000014,-9.3,92,10.6,0] },
      h: 6.6,
      floors: 2,
      face: { style: 'mill', bay: 2.9, w: 1.35, h: 0.6, sillAt: 0.24, frame: 'e8e6de', head: 'flat', lights: [3,4] },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 28, dir: 0, over: 0.2, gableColor: '8a5646' }
    },
    {
      of: { rect: [38.5,4.75,16,19.5,0] },
      h: 7,
      floors: 2,
      y: 0.02,
      face: { style: 'mill', bay: 2.9, w: 1.35, h: 0.6, sillAt: 0.24, frame: 'e8e6de', head: 'flat', lights: [3,4] },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.2, gableColor: '8a5646' }
    },
    {
      of: { rect: [-24.9,8.200000000000001,27.799999999999997,10.200000000000001,0] },
      h: 13.6,
      floors: 4,
      y: 0.04,
      face: { style: 'mill', bay: 2.9, w: 1.35, h: 0.6, sillAt: 0.24, frame: 'e8e6de', head: 'flat', lights: [3,4] },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.2, gableColor: '8a5646' }
    },
    {
      of: { rect: [-4.05,4.8,15.1,19.6,0] },
      h: 16.4,
      floors: 5,
      y: 0.06,
      face: { style: 'mill', bay: 2.9, w: 1.35, h: 0.6, sillAt: 0.24, frame: 'e8e6de', head: 'flat', lights: [3,4] },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.2, gableColor: '8a5646' }
    },
    {
      of: { rect: [17,1.2999999999999998,27,10.6,0] },
      h: 13.6,
      floors: 4,
      y: 0.08,
      face: { style: 'mill', bay: 2.9, w: 1.35, h: 0.6, sillAt: 0.24, frame: 'e8e6de', head: 'flat', lights: [3,4] },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.2, gableColor: '8a5646' }
    }
  ],
  parts: [
    { t: 'clock', mass: 3, edge: 2, y: 17.3, r: 0.9 },
    { t: 'turned', at: [-4,-4], layers: [[19.4,1],[21.4,1]], color: 'e2ded2', slot: 'trim', n: 8 },
    {
      t: 'turned',
      at: [-4,-4],
      layers: [[21.4,1.25],[21.7,1.25],[22.6,0.8],[23.1,0.1]],
      color: '6c7478',
      slot: 'trim',
      n: 8
    },
    { t: 'rods', color: '2c2e30', lines: [[[-4,23,-4],[-4,24.6,-4],0.07]] },
    { t: 'box', at: [24,0,12], size: [3.6,5,3.6], color: '8a5646', deg: 0, slot: 'wall' },
    { t: 'turned', at: [24,12], layers: [[5,1.75],[30,1.15]], color: '8c5a48', slot: 'wall', n: 16 },
    { t: 'turned', at: [24,12], layers: [[30,1.5],[31,1.55],[31.4,1.25]], color: '6e483c', slot: 'trim', n: 16 },
    { t: 'door', mass: 3, edge: 2, w: 2, h: 2.9, head: 'segment' },
    { t: 'door', mass: 0, edge: 2, u: 0.25, w: 1.4, h: 2.5 },
    { t: 'door', mass: 0, edge: 2, u: 0.72, w: 1.4, h: 2.5 },
    { t: 'chimneys', at: [[-34,-9.3,10.6,1.4,0.8,0],[18,-9.3,10.6,1.4,0.8,0],[-22,8.2,17.8,1.4,0.8,0]], pots: 2 }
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
