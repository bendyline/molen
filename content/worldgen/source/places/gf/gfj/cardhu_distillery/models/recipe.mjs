// Cardhu distillery: Speyside whisky distillery at Knockando: a white-rendered four-storey range with ventilator roofs, a dark stone malt barn with a slate roof and a low white gabled wing toward the garden.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cardhu_distillery',
  title: 'Cardhu distillery',
  anchor: [-3.3494111,57.4710577],
  heading: -0.34954,
  description: 'Speyside whisky distillery at Knockando: a white-rendered four-storey range with ventilator roofs, a dark stone malt barn with a slate roof and a low white gabled wing toward the garden.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -44.7,
    z: -40.1,
    step: 6,
    nx: 16,
    h: [3.2,3.2,3.1,3,3,2.9,2.8,2.7,2.6,2.4,2.3,2.1,2,1.9,1.8,1.8,2.8,2.8,2.8,2.6,2.6,2.5,2.4,2.3,2.2,2.1,1.9,1.8,1.7,1.5,1.4,1.3,2.4,2.5,2.4,2.3,2.2,2.2,2.1,2,1.8,1.7,1.6,1.4,1.3,1.1,1,0.9,2.1,2.1,2.1,2,1.9,1.8,1.6,1.6,1.5,1.3,1.2,1,0.8,0.7,0.6,0.5,1.7,1.8,1.7,1.6,1.5,1.4,1.3,1.2,1,0.9,0.7,0.6,0.4,0.3,0.2,0.1,1.4,1.4,1.3,1.2,1.1,1.1,0.9,0.8,0.6,0.5,0.3,0.2,0,-0.1,-0.3,-0.4,1,1,0.9,0.8,0.8,0.7,0.5,0.4,0.2,0.1,-0.1,-0.3,-0.4,-0.6,-0.7,-0.9,0.6,0.6,0.6,0.5,0.4,0.2,0.1,-0.1,-0.2,-0.4,-0.5,-0.7,-0.9,-1.1,-1.2,-1.4,0.2,0.2,0.1,0.1,0,-0.2,-0.3,-0.5,-0.6,-0.7,-0.9,-1.1,-1.3,-1.6,-1.7,-1.9,-0.2,-0.2,-0.3,-0.3,-0.4,-0.6,-0.7,-0.8,-1,-1.1,-1.2,-1.5,-1.7,-2,-2.2,-2.4,-0.6,-0.6,-0.6,-0.7,-0.8,-0.9,-1,-1.2,-1.3,-1.5,-1.6,-1.9,-2.1,-2.5,-2.8,-2.9,-0.9,-0.9,-1,-1.1,-1.2,-1.3,-1.4,-1.6,-1.7,-1.9,-2.1,-2.3,-2.6,-2.9,-3.3,-3.4,-1.3,-1.3,-1.4,-1.5,-1.6,-1.7,-1.9,-2,-2.1,-2.3,-2.5,-2.8,-3,-3.3,-3.6,-3.8,-1.6,-1.7,-1.7,-1.8,-2,-2.1,-2.2,-2.3,-2.5,-2.7,-2.9,-3.2,-3.5,-3.8,-4,-4.3,-2,-2,-2.1,-2.2,-2.3,-2.4,-2.5,-2.6,-2.8,-3,-3.2,-3.5,-3.9,-4.2,-4.5,-4.8,-2.4,-2.4,-2.4,-2.5,-2.6,-2.7,-2.8,-2.9,-3.1,-3.3,-3.6,-3.9,-4.2,-4.6,-5,-5.2,-2.7,-2.8,-2.8,-2.8,-2.9,-3,-3.1,-3.2,-3.4,-3.6,-3.9,-4.2,-4.6,-4.9,-5.4,-5.6]
  }
};

const design = {
  front: 7,
  tone: {
    wall: 'e9e4d6',
    wall2: '6f6a64',
    roof: '5b6064',
    roof2: '9ba1a3',
    trim: 'd9d4c6',
    base: '77726b',
    glass: '39434a',
    door: '5a2622',
    metal: '3d4144'
  },
  mat: {
    wall: 'stucco',
    wall2: 'stone_ashlar',
    roof: 'slate',
    roof2: 'metal_standing_seam',
    trim: 'stone_sandstone',
    base: 'stone_granite'
  },
  masses: [
    {
      of: { rect: [7.8500000000000005,15.999999999999998,17.900000000000002,37.599999999999994,0] },
      h: 13,
      floors: 4,
      face: { style: 'mill', bay: 4.4, w: 1.1, h: 0.4, head: 'flat', surround: 'none', lights: [2,2] },
      base: { h: 0.5, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 21, maxGable: 20, over: 0.15, verge: 'coped' }
    },
    {
      of: { rect: [-22.75,-29.5,35.7,12.799999999999997,0] },
      h: 7,
      floors: 2,
      face: { style: 'mill', bay: 5, w: 1.1, h: 0.36, head: 'flat', surround: 'none', lights: [2,2] },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 24, over: 0.15, verge: 'coped', slot: 'roof2' }
    },
    {
      of: { rect: [-20.775,-16.700000000000003,39.55,12.8,0] },
      h: 7,
      floors: 2,
      face: { style: 'mill', bay: 5, w: 1.1, h: 0.36, head: 'flat', surround: 'none', lights: [2,2] },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 24, over: 0.15, verge: 'coped', slot: 'roof2' }
    },
    {
      of: { rect: [-20.75,-3.95,39.5,12.700000000000001,0] },
      h: 7,
      floors: 2,
      face: { style: 'mill', bay: 5, w: 1.1, h: 0.36, head: 'flat', surround: 'none', lights: [2,2] },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 24, over: 0.15, verge: 'coped', slot: 'roof2' }
    },
    {
      of: { rect: [4.55,-20.8,18.9,14.799999999999999,0] },
      h: 5.4,
      floors: 2,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.8, w: 1, h: 0.44, surround: 'lintel', trim: 'c8bfae' },
      base: { h: 0.4, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 42, maxGable: 20, over: 0.15, verge: 'coped' }
    },
    {
      of: { rect: [24.35,-7.8500000000000005,24.700000000000003,9.9,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'cottage', bay: 4.2, w: 1.1, h: 0.42, surround: 'none' },
      base: { h: 0.3, out: 0.04 },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 40, over: 0.15, verge: 'coped' }
    },
    {
      of: { rect: [20.1,1.95,12.2,9.7,0] },
      h: 6,
      floors: 2,
      face: { style: 'mill', bay: 3.6, w: 1.2, h: 0.4, head: 'flat', surround: 'none' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [19.175,24.349999999999998,10.350000000000001,20.9,0] },
      h: 6.6,
      floors: 2,
      face: { style: 'mill', bay: 3.8, w: 1.1, h: 0.4, head: 'flat', surround: 'none' },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 34, over: 0.15, verge: 'coped' }
    },
    {
      of: { rect: [-6.699999999999999,36.95,28.4,21.9,0] },
      h: 5.6,
      floors: 1,
      face: { style: 'mill', bay: 4.6, w: 1.1, h: 0.3, head: 'flat', surround: 'none' },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 26, maxGable: 24, over: 0.15, verge: 'coped', slot: 'roof2' }
    },
    {
      of: { rect: [-8.95,4.675,17.9,9.35,0] },
      h: 5,
      floors: 1,
      face: { style: 'mill', bay: 4.6, w: 1.1, h: 0.3, head: 'flat', surround: 'none' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    {
      t: 'cupola',
      at: [7.85,4.4],
      y: 15.4,
      n: 4,
      r: 2.5,
      drum: 1.9,
      rise: 0.9,
      shape: 'pyramid',
      wins: 0,
      color: 'e9e4d6',
      finial: false,
      dome: '4b5054'
    },
    {
      t: 'cupola',
      at: [7.85,4.4],
      y: 18.1,
      n: 4,
      r: 1.05,
      drum: 1.1,
      rise: 1.5,
      shape: 'kicked',
      wins: 0,
      color: '4b5054',
      slot: 'trim',
      finial: 'ball',
      finialH: 0.7,
      dome: '4b5054'
    },
    {
      t: 'cupola',
      at: [7.85,24.5],
      y: 15.4,
      n: 4,
      r: 2.5,
      drum: 1.9,
      rise: 0.9,
      shape: 'pyramid',
      wins: 0,
      color: 'e9e4d6',
      finial: false,
      dome: '4b5054'
    },
    {
      t: 'cupola',
      at: [7.85,24.5],
      y: 18.1,
      n: 4,
      r: 1.05,
      drum: 1.1,
      rise: 1.5,
      shape: 'kicked',
      wins: 0,
      color: '4b5054',
      slot: 'trim',
      finial: 'ball',
      finialH: 0.7,
      dome: '4b5054'
    },
    { t: 'door', mass: 5, edge: 1, w: 1.3, h: 2.3, surround: 'none', color: '6b2a24' },
    { t: 'window', mass: 5, edge: 1, u: 0.5, y: 4.6, w: 1, h: 1.2, surround: 'none' },
    { t: 'door', mass: 5, edge: 0, u: 0.35, w: 1.2, h: 2.2, surround: 'none', color: '6b2a24' },
    { t: 'door', mass: 4, edge: 1, u: 0.3, w: 1.6, h: 2.5, head: 'round', surround: 'lintel', color: 'a02a26' },
    { t: 'door', mass: 7, edge: 1, u: 0.5, w: 3, h: 3.2, surround: 'none', color: '4f5a5c' },
    { t: 'door', mass: 8, edge: 0, u: 0.3, w: 3.4, h: 3.8, surround: 'none', color: '4f5a5c' },
    { t: 'door', mass: 8, edge: 0, u: 0.7, w: 3.4, h: 3.8, surround: 'none', color: '4f5a5c' },
    { t: 'door', mass: 1, edge: 3, u: 0.5, w: 3.4, h: 3.8, surround: 'none', color: '4f5a5c' },
    { t: 'chimneys', at: [[-2,-30.6,11.8,1.1,0.9],[4.55,-27.9,13.6,0.9,0.8]], color: '6f6a64' }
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
