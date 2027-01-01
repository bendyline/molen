// The Fort That Changed Hands: Fort Willem II at Ungaran, first called De Ontmoeting (The Meeting): a small square fort of white plastered masonry with four half-bastions, a gate with the year MDCCLXXXVI (1786) under an open tiled roof, and hipped tile roofs behind the walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_willem_ii_ungaran',
  title: 'The Fort That Changed Hands',
  anchor: [110.40472654,-7.12919617],
  heading: 0,
  description: 'Fort Willem II at Ungaran, first called De Ontmoeting (The Meeting): a small square fort of white plastered masonry with four half-bastions, a gate with the year MDCCLXXXVI (1786) under an open tiled roof, and hipped tile roofs behind the walls.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -49.4,
    z: -46,
    step: 6,
    nx: 19,
    h: [-3.3,-3.3,-3.3,-3.3,-3.3,-3.4,-3.4,-3.5,-3.7,-3.9,-4.1,-4.3,-4.7,-5.1,-5.5,-6.1,-6.6,-7.2,-7.7,-3,-3,-3,-3,-3,-3,-3,-3,-3.1,-3.4,-3.7,-4,-4.3,-4.7,-5,-5.6,-6.3,-6.9,-7.5,-2.9,-2.7,-2.7,-2.7,-2.7,-2.7,-2.7,-2.7,-2.8,-3.1,-3.4,-3.7,-4.1,-4.6,-5,-5.6,-6.3,-6.9,-7.5,-2.7,-2.5,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.4,-2.7,-3.1,-3.4,-3.9,-4.5,-5,-5.6,-6.3,-6.9,-7.5,-2.5,-2.2,-2,-2,-2,-2,-2,-2,-2.1,-2.4,-2.8,-3.1,-3.7,-4.4,-5,-5.6,-6.3,-6.9,-7.5,-2.2,-1.9,-1.7,-1.6,-1.4,-1.4,-1.4,-1.4,-1.5,-1.9,-2.3,-2.8,-3.5,-4.3,-5,-5.6,-6.3,-6.9,-7.5,-1.9,-1.6,-1.3,-1.1,-0.9,-0.8,-0.8,-0.8,-0.9,-1.4,-1.9,-2.5,-3.3,-4.1,-5,-5.6,-6.3,-6.9,-7.5,-1.6,-1.3,-1,-0.6,-0.3,-0.1,-0.1,-0.1,-0.3,-0.9,-1.5,-2.1,-3.1,-4,-5,-5.6,-6.3,-6.9,-7.5,-1.1,-0.9,-0.6,-0.3,0,0.3,0.3,0.4,0.4,-0.3,-0.9,-1.5,-2.6,-3.6,-4.7,-5.4,-6.1,-6.9,-7.6,-0.6,-0.5,-0.3,0,0.3,0.6,0.8,1,1,0.4,-0.3,-0.9,-2.1,-3.2,-4.3,-5.2,-6,-6.8,-7.7,-0.2,-0.1,0,0.3,0.6,0.9,1.2,1.5,1.6,1,0.4,-0.3,-1.5,-2.8,-4,-4.9,-5.9,-6.8,-7.7,0.1,0.1,0.3,0.6,0.9,1.2,1.5,1.8,1.8,1.2,0.6,-0.1,-1.3,-2.5,-3.7,-4.7,-5.8,-6.8,-7.7,0.2,0.4,0.6,0.9,1.3,1.5,1.7,1.8,1.8,1.2,0.6,-0.1,-1.2,-2.3,-3.4,-4.5,-5.6,-6.8,-7.6,0.4,0.6,0.9,1.3,1.6,1.8,1.9,1.9,1.8,1.2,0.6,-0.1,-1.1,-2.1,-3.1,-4.3,-5.5,-6.7,-7.5,0.5,0.8,1.1,1.4,1.8,1.9,1.9,1.8,1.6,1,0.4,-0.3,-1.2,-2.1,-3,-4.2,-5.4,-6.6,-7.3,0.5,0.8,1.1,1.4,1.8,1.9,1.7,1.6,1.3,0.7,0.1,-0.6,-1.4,-2.2,-3,-4.1,-5.2,-6.3,-7,0.5,0.8,1.1,1.4,1.8,1.9,1.6,1.3,1,0.3,-0.3,-0.9,-1.6,-2.3,-3,-4,-5,-5.9,-6.7]
  }
};

const design = {
  front: 3,
  tone: {
    wall: 'dedbd0',
    wall2: 'd6d2c4',
    roof: '96543f',
    roof2: 'a9a698',
    trim: 'e6e3da',
    base: '6a675f',
    glass: '3a3a36',
    door: '3b4a42'
  },
  mat: { wall: 'plaster_lime', wall2: 'plaster_lime', roof: 'tile_ceramic', roof2: 'gravel', base: 'plaster_lime' },
  masses: [
    {
      of: { ring: [[-29.8,-7.5],[-17,-8.1],[-15.5,28.1],[-28.3,28.7]] },
      h: 7,
      floors: 2,
      face: { style: 'cottage', bay: 3.6, w: 1.15, h: 0.42, head: 'flat', lights: [2,3], frame: '3f5146', surround: 'none' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 36, over: 1.7 }
    },
    {
      of: { ring: [[-7.5,-14],[13.2,-14],[13.2,-24.6],[-7.5,-24.6]] },
      h: 4.4,
      face: { style: 'cottage', bay: 3.5, w: 1.15, h: 0.5, head: 'flat', lights: [2,3], frame: '3f5146', surround: 'none' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 34, over: 1.2 }
    },
    {
      of: { ring: [[-8.4,21.6],[6.7,21.6],[6.7,-4.5],[-8.4,-4.5]] },
      h: 4.6,
      face: { style: 'cottage', bay: 3.6, w: 1.15, h: 0.5, head: 'flat', lights: [2,3], frame: '3f5146', surround: 'none' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 34, over: 1.2 }
    },
    {
      of: { ring: [[-16.4,3.8],[-8.4,3.8],[-8.4,-2.6],[-16.4,-2.6]] },
      h: 3.4,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 28, over: 0.4, verge: 'none' }
    },
    {
      of: { ring: [[24.5,5],[34.5,5],[34.5,-19.9],[24.5,-19.9]] },
      h: 4,
      face: { style: 'cottage', bay: 3.6, w: 1.15, h: 0.5, head: 'flat', lights: [2,3], frame: '3f5146', surround: 'none' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 32, over: 1 }
    },
    {
      of: { ring: [[34.5,-4],[51,-4],[51,-14],[34.5,-14]] },
      h: 3.8,
      face: { style: 'cottage', bay: 3.6, w: 1.15, h: 0.5, head: 'flat', lights: [2,3], frame: '3f5146', surround: 'none' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 32, over: 0.6 }
    }
  ],
  parts: [
    {
      t: 'rampart',
      closed: false,
      path: [[-33.5,-1.2999999999999998],[-33.5,-6],[-41.5,-8.5],[-43,-30],[4,-30],[6,-38],[22,-39.5],[22,41],[6,39.5],[4,32],[-43,32],[-41.5,11.5],[-33.5,9.5],[-33.5,4.3]],
      h: 4.7,
      batter: 0.42,
      walk: 1.5,
      slope: 0.12,
      parapet: { t: 0.65, h: 0.95 },
      inner: 'wall',
      innerColor: 'cfcbbd',
      color: 'dedbd0',
      top: 'a9a698'
    },
    {
      t: 'rampart',
      closed: false,
      near: 1,
      path: [[-33.5,-1.2999999999999998],[-33.5,-6],[-41.5,-8.5],[-43,-30],[4,-30],[6,-38],[22,-39.5],[22,41],[6,39.5],[4,32],[-43,32],[-41.5,11.5],[-33.5,9.5],[-33.5,4.3]],
      h: 0.75,
      batter: 0.52,
      walk: 0.1,
      slope: 0.05,
      parapet: { t: 0.1, h: 0.05 },
      color: '6a675f',
      top: '6a675f',
      slot: 'base',
      topSlot: 'base',
      y: 0
    },
    {
      t: 'prism',
      of: { ring: [[-34.5,-7.36],[-40.55,-9.25],[-41.93,-29],[-34.5,-29]] },
      h: 3.75,
      color: 'b9b4a4',
      top: '9c9a84'
    },
    { t: 'prism', of: { ring: [[5.28,-31],[6.8,-37.07],[21,-38.4],[21,-31]] }, h: 3.75, color: 'b9b4a4', top: '9c9a84' },
    { t: 'prism', of: { ring: [[21,33],[21,39.9],[6.79,38.57],[5.3,33]] }, h: 3.75, color: 'b9b4a4', top: '9c9a84' },
    {
      t: 'prism',
      of: { ring: [[-41.92,31],[-40.56,12.29],[-34.5,10.78],[-34.5,31]] },
      h: 3.75,
      color: 'b9b4a4',
      top: '9c9a84'
    },
    {
      t: 'gate',
      at: [-32.75,1.5],
      deg: 90,
      w: 5.7,
      h: 5.5,
      thick: 1.9,
      arches: [{"w":1.95,"h":3.2}],
      cornice: 'none',
      color: 'e9e6dd'
    },
    {
      t: 'boxes',
      slot: 'trim',
      near: 1,
      at: [[-33.7,5.1,1.5,0.75,0.42,6.5,0],[-33.82,5.5,1.5,1,0.2,6.9,0],[-33.68,4.15,1.5,0.3,0.16,5.9,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      near: 1,
      at: [[-33.8,0,-0.44999999999999996,0.42,3.75,0.72,0],[-33.84,0,-0.44999999999999996,0.56,0.5,0.9,0],[-33.84,3.72,-0.44999999999999996,0.56,0.18,0.95,0],[-33.82,3.95,-0.44999999999999996,0.5,0.2,0.86,0],[-33.8,0,3.45,0.42,3.75,0.72,0],[-33.84,0,3.45,0.56,0.5,0.9,0],[-33.84,3.72,3.45,0.56,0.18,0.95,0],[-33.82,3.95,3.45,0.5,0.2,0.86,0]]
    },
    { t: 'boxes', slot: 'door', near: 1, at: [[-33.05,0,2.02,0.12,3,0.92,0]] },
    {
      t: 'sign',
      at: [-33.73,1.5],
      deg: 90,
      y: 4.5,
      text: 'MDCCLXXXVI',
      h: 0.42,
      w: 3,
      color: 'c9c5b8',
      board: '55524b',
      near: 2
    },
    {
      t: 'sheet',
      slot: 'roof',
      faces: [
        [[-35.9,8.9,1.5],[-29.2,8.9,1.5],[-29.2,7.05,-2.4],[-35.9,7.05,-2.4]],
        [[-35.9,8.9,1.5],[-29.2,8.9,1.5],[-29.2,7.05,5.4],[-35.9,7.05,5.4]]
      ]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: '4c3a30',
      near: 1,
      lines: [
        [[-33.3,4.6,-1.4],[-33.3,7.4,-1.4],0.1],
        [[-33.3,7.3,-1.9],[-33.3,8.8,1.5],0.08],
        [[-33.3,7.3,-0.10000000000000009],[-33.3,8.1,-0.10000000000000009],0.06],
        [[-35.7,7.15,-2.2],[-29.4,7.15,-2.2],0.07],
        [[-33.3,6,-1.4],[-35.1,7.1,-1.7999999999999998],0.07],
        [[-33.3,4.6,4.4],[-33.3,7.4,4.4],0.1],
        [[-33.3,7.3,4.9],[-33.3,8.8,1.5],0.08],
        [[-33.3,7.3,3.1],[-33.3,8.1,3.1],0.06],
        [[-35.7,7.15,5.2],[-29.4,7.15,5.2],0.07],
        [[-33.3,6,4.4],[-35.1,7.1,4.8],0.07],
        [[-33.3,7.3,-1.9],[-33.3,7.3,4.9],0.08]
      ]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: '4c3a30',
      near: 2,
      lines: [
        [[-28.499,4.6,8],[-29.999,6.5,8],0.08],
        [[-28.3352,4.6,11.9],[-29.8352,6.5,11.9],0.08],
        [[-28.1714,4.6,15.8],[-29.6714,6.5,15.8],0.08],
        [[-28.0076,4.6,19.7],[-29.5076,6.5,19.7],0.08],
        [[-27.843799999999998,4.6,23.6],[-29.343799999999998,6.5,23.6],0.08],
        [[-27.68,4.6,27.5],[-29.18,6.5,27.5],0.08]
      ]
    }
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
