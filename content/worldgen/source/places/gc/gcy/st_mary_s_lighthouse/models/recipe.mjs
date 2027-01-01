// St Mary's Lighthouse: The white lighthouse on its tidal island off Whitley Bay: a tall smooth tower with gallery and white lantern, the keepers’ house with a hipped slate roof and high chimneys joined to it by a small pavilion, old stone cottages with red pantile roofs, and a white wall round the terrace.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_mary_s_lighthouse',
  title: 'St Mary\'s Lighthouse',
  anchor: [-1.4494578,55.071683],
  heading: 0,
  description: 'The white lighthouse on its tidal island off Whitley Bay: a tall smooth tower with gallery and white lantern, the keepers’ house with a hipped slate roof and high chimneys joined to it by a small pavilion, old stone cottages with red pantile roofs, and a white wall round the terrace.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -46.1,
    z: -37.2,
    step: 6,
    nx: 11,
    h: [-0.1,-0.5,-0.8,-0.8,-0.9,-0.9,-1.2,-1.5,-1.6,-1.6,-0.7,-0.1,-0.9,-1.4,-1.4,-1.4,-1.5,-1.5,-1.5,-1.6,-1.6,-0.7,-0.1,-0.9,-1.4,-1.4,-1.4,-1.4,-1.5,-1.5,-1.5,-1.5,-0.7,-0.1,-0.8,-1.3,-1.4,-1.4,-1.4,-1.4,-1.5,-1.5,-1.5,-0.7,-0.1,-0.8,-1.3,-1.3,-1.4,-1.4,-1.4,-1.4,-1.5,-1.5,-0.7,-0.5,-0.9,-1.2,-1.3,-1.3,-1.4,-1.2,-0.9,-0.9,-1,-0.4,-1.1,-1.2,-1.2,-1.2,-1.3,-1.3,-0.9,-0.2,-0.1,-0.1,-0.1,-1.2,-1.2,-1.2,-1.2,-1.2,-1.3,-0.8,-0.1,0,0,0,-1.1,-1.2,-1.2,-1.2,-1.2,-1.2,-0.8,-0.1,0,0,0,-1.1,-1.1,-1.2,-1.2,-1.2,-1.2,-0.8,-0.1,0,0,0.5,-1,-1,-1.1,-1.2,-1.2,-1.1,-0.7,-0.1,0.1,0.2,0.9,-0.4,-0.8,-1.1,-1.1,-0.9,-0.6,-0.3,0,0.6,1.2,1.2,-0.1,-0.7,-1.1,-1.1,-0.8,-0.2,0.1,0.3,1,1.7,1.3,-0.1,-0.7,-1.1,-1.1,-0.8,-0.2,0.5,1.3,1.4,1.4,1.1]
  }
};

const design = {
  front: 4,
  tone: {
    wall: 'f1f0ea',
    wall2: 'a08c6c',
    trim: 'eceae2',
    roof: '5c6066',
    roof2: '9a5a45',
    base: 'e6e4dc',
    glass: '3e4a52',
    door: '4a5a62'
  },
  mat: { wall: 'stucco', wall2: 'stone_sandstone', trim: 'stucco', roof: 'slate', roof2: 'tile_ceramic', base: 'stucco' },
  masses: [
    {
      of: { ring: [[-17.9,-28.2],[-10.3,-10.9],[0.2,-15.5],[-7.3,-32.8]] },
      h: 6.6,
      floors: 2,
      face: { style: 'cottage', bay: 3.6, w: 1.05, h: 0.46, lights: [2,2], surround: 'none' },
      base: { h: 0.5 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 29, over: 0.3 }
    },
    {
      of: { rect: [-22,-14.4,19.3,7.6,66.1] },
      h: 3.9,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.36, lights: [2,2], surround: 'lintel', trim: 'c9bfa6' },
      roof: { type: 'gable', pitch: 41, dir: 66.1, over: 0.15, verge: 'coped', slot: 'roof2' }
    },
    {
      of: { rect: [-28.5,-25.7,9,5.1,66.1] },
      h: 3,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3, w: 0.9, h: 0.4, lights: [2,2], surround: 'lintel', trim: 'c9bfa6' },
      roof: { type: 'gable', pitch: 38, dir: 66.1, over: 0.12, verge: 'coped', slot: 'roof2' }
    },
    {
      of: { rect: [-36.4,-24.4,10,3.6,-23.6] },
      h: 2.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.2, w: 0.8, h: 0.4 },
      roof: { type: 'gable', pitch: 32, dir: -23.6, over: 0.12, slot: 'roof2' }
    },
    {
      of: { rect: [-5.2,-9.8,4.2,5,-23.6] },
      h: 4.3,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.9, h: 0.4, lights: [2,2], surround: 'none' },
      cornice: 'simple',
      roof: { type: 'pyramid', rise: 1.7, over: 0.35 }
    },
    {
      of: { rect: [-2.8,-5.6,3,4.6,-23.6] },
      h: 3,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.3 }
    },
    { of: { rect: [-16.2,-19.6,3.2,2.6,66.4] }, h: 3, floors: 1, face: 'blank', roof: { type: 'flat', parapet: 0.2 } },
    {
      of: { rect: [4.7,-15.4,3.4,7.1,-10.6] },
      h: 2.9,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.9, h: 0.4 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { rect: [-23,9.7,5,3.9,-68] },
      h: 2.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3, w: 0.8, h: 0.4 },
      roof: { type: 'gable', pitch: 30, over: 0.15, slot: 'roof2' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-0.45,0.45],
      n: 18,
      slot: 'wall',
      layers: [[-1.4,5.15],[1,5.1],[1.05,4.95],[6,4.45],[14,3.95],[24,3.45],[35.4,3.05],[35.5,3.4],[36.3,3.95],[36.75,3.95],[36.8,2.55],[39.2,2.5],[39.25,0.1]]
    },
    {
      t: 'cupola',
      at: [-0.45,0.45],
      y: 39.2,
      r: 2.3,
      n: 12,
      drum: 2.9,
      wins: 12,
      head: 'flat',
      rise: 2.1,
      color: 'f1f0ea',
      slot: 'trim',
      roofSlot: 'trim',
      dome: 'eceae2',
      ribs: 12,
      ribColor: 'dcdad2',
      finial: 'ball',
      finialH: 1.6
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'e4e2da',
      lines: [
        [[3.35,37.35,0.45],[3.061,37.35,1.904],0.05],
        [[3.061,37.35,1.904],[2.237,37.35,3.137],0.05],
        [[2.237,37.35,3.137],[1.004,37.35,3.961],0.05],
        [[1.004,37.35,3.961],[-0.45,37.35,4.25],0.05],
        [[-0.45,37.35,4.25],[-1.904,37.35,3.961],0.05],
        [[-1.904,37.35,3.961],[-3.137,37.35,3.137],0.05],
        [[-3.137,37.35,3.137],[-3.961,37.35,1.904],0.05],
        [[-3.961,37.35,1.904],[-4.25,37.35,0.45],0.05],
        [[-4.25,37.35,0.45],[-3.961,37.35,-1.004],0.05],
        [[-3.961,37.35,-1.004],[-3.137,37.35,-2.237],0.05],
        [[-3.137,37.35,-2.237],[-1.904,37.35,-3.061],0.05],
        [[-1.904,37.35,-3.061],[-0.45,37.35,-3.35],0.05],
        [[-0.45,37.35,-3.35],[1.004,37.35,-3.061],0.05],
        [[1.004,37.35,-3.061],[2.237,37.35,-2.237],0.05],
        [[2.237,37.35,-2.237],[3.061,37.35,-1.004],0.05],
        [[3.061,37.35,-1.004],[3.35,37.35,0.45],0.05],
        [[3.35,37.9,0.45],[3.061,37.9,1.904],0.05],
        [[3.061,37.9,1.904],[2.237,37.9,3.137],0.05],
        [[2.237,37.9,3.137],[1.004,37.9,3.961],0.05],
        [[1.004,37.9,3.961],[-0.45,37.9,4.25],0.05],
        [[-0.45,37.9,4.25],[-1.904,37.9,3.961],0.05],
        [[-1.904,37.9,3.961],[-3.137,37.9,3.137],0.05],
        [[-3.137,37.9,3.137],[-3.961,37.9,1.904],0.05],
        [[-3.961,37.9,1.904],[-4.25,37.9,0.45],0.05],
        [[-4.25,37.9,0.45],[-3.961,37.9,-1.004],0.05],
        [[-3.961,37.9,-1.004],[-3.137,37.9,-2.237],0.05],
        [[-3.137,37.9,-2.237],[-1.904,37.9,-3.061],0.05],
        [[-1.904,37.9,-3.061],[-0.45,37.9,-3.35],0.05],
        [[-0.45,37.9,-3.35],[1.004,37.9,-3.061],0.05],
        [[1.004,37.9,-3.061],[2.237,37.9,-2.237],0.05],
        [[2.237,37.9,-2.237],[3.061,37.9,-1.004],0.05],
        [[3.061,37.9,-1.004],[3.35,37.9,0.45],0.05]
      ]
    },
    {
      near: 2,
      t: 'rods',
      slot: 'trim',
      color: 'e4e2da',
      lines: [
        [[3.35,36.7,0.45],[3.35,37.95,0.45],0.035],
        [[3.277,36.7,1.191],[3.277,37.95,1.191],0.035],
        [[3.061,36.7,1.904],[3.061,37.95,1.904],0.035],
        [[2.71,36.7,2.561],[2.71,37.95,2.561],0.035],
        [[2.237,36.7,3.137],[2.237,37.95,3.137],0.035],
        [[1.661,36.7,3.61],[1.661,37.95,3.61],0.035],
        [[1.004,36.7,3.961],[1.004,37.95,3.961],0.035],
        [[0.291,36.7,4.177],[0.291,37.95,4.177],0.035],
        [[-0.45,36.7,4.25],[-0.45,37.95,4.25],0.035],
        [[-1.191,36.7,4.177],[-1.191,37.95,4.177],0.035],
        [[-1.904,36.7,3.961],[-1.904,37.95,3.961],0.035],
        [[-2.561,36.7,3.61],[-2.561,37.95,3.61],0.035],
        [[-3.137,36.7,3.137],[-3.137,37.95,3.137],0.035],
        [[-3.61,36.7,2.561],[-3.61,37.95,2.561],0.035],
        [[-3.961,36.7,1.904],[-3.961,37.95,1.904],0.035],
        [[-4.177,36.7,1.191],[-4.177,37.95,1.191],0.035],
        [[-4.25,36.7,0.45],[-4.25,37.95,0.45],0.035],
        [[-4.177,36.7,-0.291],[-4.177,37.95,-0.291],0.035],
        [[-3.961,36.7,-1.004],[-3.961,37.95,-1.004],0.035],
        [[-3.61,36.7,-1.661],[-3.61,37.95,-1.661],0.035],
        [[-3.137,36.7,-2.237],[-3.137,37.95,-2.237],0.035],
        [[-2.561,36.7,-2.71],[-2.561,37.95,-2.71],0.035],
        [[-1.904,36.7,-3.061],[-1.904,37.95,-3.061],0.035],
        [[-1.191,36.7,-3.277],[-1.191,37.95,-3.277],0.035],
        [[-0.45,36.7,-3.35],[-0.45,37.95,-3.35],0.035],
        [[0.291,36.7,-3.277],[0.291,37.95,-3.277],0.035],
        [[1.004,36.7,-3.061],[1.004,37.95,-3.061],0.035],
        [[1.661,36.7,-2.71],[1.661,37.95,-2.71],0.035],
        [[2.237,36.7,-2.237],[2.237,37.95,-2.237],0.035],
        [[2.71,36.7,-1.661],[2.71,37.95,-1.661],0.035],
        [[3.061,36.7,-1.004],[3.061,37.95,-1.004],0.035],
        [[3.277,36.7,-0.291],[3.277,37.95,-0.291],0.035]
      ]
    },
    { near: 1, t: 'boxes', slot: 'glass', color: '4a5a62', at: [[-0.874,1.2,5.301,1.2,2,0.5,5]] },
    { near: 1, t: 'boxes', slot: 'glass', color: '46525a', at: [[-0.814,9.5,4.614,0.8,1.5,0.5,5]] },
    { near: 1, t: 'boxes', slot: 'glass', color: '46525a', at: [[-0.767,19,4.076,0.8,1.5,0.5,5]] },
    { near: 1, t: 'boxes', slot: 'glass', color: '46525a', at: [[-0.727,31,3.618,0.8,1.5,0.5,5]] },
    { near: 1, t: 'boxes', slot: 'glass', color: '46525a', at: [[3.455,13.5,0.792,0.8,1.5,0.5,-85]] },
    { near: 1, t: 'boxes', slot: 'glass', color: '46525a', at: [[2.877,26,0.741,0.8,1.5,0.5,-85]] },
    { near: 1, t: 'boxes', slot: 'glass', color: '46525a', at: [[-4.355,13.5,0.108,0.8,1.5,0.5,95]] },
    { near: 1, t: 'boxes', slot: 'glass', color: '46525a', at: [[-3.777,26,0.159,0.8,1.5,0.5,95]] },
    { near: 1, t: 'boxes', slot: 'glass', color: '46525a', at: [[-0.133,19,-3.176,0.8,1.5,0.5,185]] },
    { near: 1, t: 'dormers', mass: 1, edge: 0, n: 3, w: 1.5, h: 0.95, in: 1, roof: 'gable', color: 'cfc3a8' },
    { near: 1, t: 'dormers', mass: 1, edge: 2, n: 3, w: 1.5, h: 0.95, in: 1, roof: 'gable', color: 'cfc3a8' },
    {
      t: 'chimneys',
      at: [[-14.9,-26,10.8,1.5,0.9,66.4],[-7.8,-28.4,10.8,1.5,0.9,66.4],[-11.6,-16.6,10.8,1.5,0.9,66.4],[-2.6,-18.6,11.2,1.8,1,66.4]],
      color: 'f1f0ea',
      potColor: '9c5b45'
    },
    {
      near: 1,
      t: 'chimneys',
      at: [[-18.2,-5.8,8.8,0.8,1.1,66.1],[-25.7,-22.8,8.8,0.8,1.1,66.1]],
      color: 'a08c6c',
      from: 3,
      potColor: 'a8644a'
    },
    {
      near: 1,
      t: 'wall',
      path: [[-7.8,3.4],[-5.6,6.6],[-1.4,8.3],[4.2,6.6],[6.6,2.6]],
      h: 1.1,
      thick: 0.45,
      color: 'eceae2',
      slot: 'trim'
    },
    {
      t: 'wall',
      path: [[-24.6,20],[-22.4,28],[-19.4,32.6],[-15.8,33.4],[-11.4,31.2],[-8,27],[-2.4,18],[2,11.4]],
      h: 1.5,
      thick: 0.5,
      color: 'eceae2',
      slot: 'trim'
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
