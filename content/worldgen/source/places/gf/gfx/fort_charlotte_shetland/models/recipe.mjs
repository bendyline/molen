// Fort Charlotte, Shetland: Five-sided artillery fort above the harbour of Lerwick, rebuilt in the 1780s. Dark rubble walls with a projecting stone cordon and low cannon on the parapet enclose a parade with a long two-storey barrack range between gabled end blocks.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_charlotte_shetland',
  title: 'Fort Charlotte, Shetland',
  anchor: [-1.1450984,60.1554032],
  heading: 6,
  description: 'Five-sided artillery fort above the harbour of Lerwick, rebuilt in the 1780s. Dark rubble walls with a projecting stone cordon and low cannon on the parapet enclose a parade with a long two-storey barrack range between gabled end blocks.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-18.41,-11.19],[-14.89,20.87],[-2.33,19.55],[-5.7,-12.52]] },
    { ring: [[-14,29.29],[0.76,27.74],[-0.26,19.33],[-14.89,20.87]] },
    { ring: [[-3.93,-12.71],[-4.71,-20.1],[-19.34,-18.56],[-18.41,-11.19]] },
    { ring: [[-21.44,6.92],[-26.45,7.59],[-25.19,16.72],[-20.33,16.06]] }
  ],
  parts: [],
  ground: {
    x: -43.9,
    z: -62.5,
    step: 6,
    nx: 19,
    h: [0.7,0.7,0.8,0.9,0.9,0.9,0.9,0.7,0.4,0.1,-0.3,-0.7,-1.1,-1.4,-1.7,-2,-2.5,-3,-3.3,0.6,0.7,0.8,0.8,0.8,0.8,0.7,0.6,0.3,0,-0.4,-0.7,-1.1,-1.4,-1.6,-1.9,-2.3,-2.6,-3,0.6,0.7,0.7,0.7,0.7,0.7,0.6,0.4,0.2,-0.1,-0.4,-0.8,-1,-1.3,-1.5,-1.8,-2,-2.4,-2.8,0.6,0.6,0.7,0.6,0.6,0.6,0.5,0.3,0.1,-0.1,-0.5,-0.8,-1,-1.2,-1.4,-1.6,-1.9,-2.2,-2.6,0.6,0.6,0.6,0.6,0.5,0.5,0.4,0.2,0,-0.2,-0.5,-0.8,-1,-1.2,-1.4,-1.5,-1.7,-2.1,-2.4,0.6,0.6,0.6,0.6,0.5,0.4,0.3,0.2,0,-0.2,-0.5,-0.8,-1,-1.2,-1.3,-1.5,-1.6,-2,-2.3,0.6,0.6,0.6,0.6,0.5,0.4,0.3,0.2,0,-0.2,-0.5,-0.8,-1,-1.2,-1.2,-1.4,-1.6,-1.9,-2.2,0.6,0.6,0.6,0.6,0.5,0.4,0.3,0.1,0,-0.3,-0.5,-0.8,-1,-1.1,-1.2,-1.4,-1.6,-1.9,-2.2,0.6,0.6,0.5,0.5,0.4,0.4,0.2,0.1,0,-0.3,-0.6,-0.8,-0.9,-1.1,-1.2,-1.4,-1.5,-1.8,-2.1,0.6,0.6,0.5,0.4,0.4,0.4,0.2,0,-0.1,-0.3,-0.5,-0.7,-0.9,-1.1,-1.2,-1.3,-1.4,-1.6,-1.9,0.6,0.6,0.6,0.5,0.4,0.3,0.2,0.1,-0.1,-0.3,-0.5,-0.7,-0.9,-1,-1.2,-1.3,-1.4,-1.6,-1.8,0.6,0.6,0.6,0.5,0.4,0.3,0.2,0.1,-0.1,-0.3,-0.5,-0.7,-0.8,-0.9,-1.1,-1.3,-1.4,-1.5,-1.7,0.7,0.7,0.6,0.5,0.4,0.3,0.2,0.1,-0.1,-0.3,-0.5,-0.6,-0.8,-0.9,-1.1,-1.3,-1.4,-1.5,-1.6,0.7,0.7,0.6,0.5,0.4,0.3,0.2,0.1,-0.1,-0.3,-0.4,-0.6,-0.7,-0.9,-1.1,-1.2,-1.3,-1.4,-1.5,0.8,0.7,0.6,0.5,0.5,0.3,0.2,0.1,-0.1,-0.2,-0.4,-0.5,-0.7,-0.9,-1,-1.1,-1.2,-1.3,-1.5,0.8,0.7,0.7,0.7,0.6,0.4,0.2,0.1,0,-0.2,-0.3,-0.5,-0.7,-0.8,-1,-1.1,-1.2,-1.3,-1.4,0.9,0.8,0.7,0.7,0.6,0.5,0.3,0.2,0,-0.2,-0.3,-0.4,-0.6,-0.8,-1,-1.1,-1.2,-1.3,-1.4,1,0.9,0.8,0.7,0.6,0.5,0.4,0.2,0,-0.1,-0.3,-0.4,-0.6,-0.8,-1,-1.1,-1.2,-1.3,-1.4,1.1,0.9,0.8,0.7,0.6,0.5,0.4,0.2,0.1,0,-0.2,-0.4,-0.6,-0.8,-0.9,-1,-1.2,-1.3,-1.4,1.1,1,0.9,0.8,0.6,0.5,0.4,0.2,0.1,0,-0.2,-0.4,-0.6,-0.7,-0.8,-1,-1.1,-1.2,-1.3,1.1,1,1,0.9,0.7,0.5,0.4,0.3,0.1,0,-0.2,-0.4,-0.6,-0.7,-0.8,-0.9,-1,-1.1,-1.2]
  }
};

const design = {
  bury: 6,
  tone: {
    wall: '8d8779',
    wall2: 'a39c8c',
    roof: '59606a',
    roof2: '7f8a5a',
    trim: 'a39c8d',
    base: '7d776b',
    glass: '39434a',
    door: '4a4038'
  },
  mat: {
    wall: 'stone_drywall',
    wall2: 'stone_drywall',
    roof: 'slate',
    roof2: 'thatch',
    trim: 'stone_granite',
    base: 'stone_drywall'
  },
  masses: [
    {
      of: {
        ring: [[-10.08,39.58],[-19.08,40.67],[-18.6,44.64],[-36.54,49.56],[-34.26,31.1],[-30.26,31],[-31.74,-31],[-35.74,-30.91],[-39.56,-48.54],[-21.56,-47.29],[-21.08,-43.32],[24.07,-48.8],[23.59,-52.77],[38.91,-58.13],[41.3,-42.08],[37.56,-40.66],[47.15,-15.48],[50.42,-16.72],[57.95,-8.87],[52.3,0.42],[48.84,-0.08],[45.59,22.12],[49.55,22.7],[51.33,40.51],[33.56,38.3],[33.08,34.33],[-5.52,39.02],[-6.3,32.57],[38.29,27.15],[43.32,-7.27],[29.74,-42.94],[-25.36,-36.26],[-23.67,34.68],[-10.87,33.13]]
      },
      h: 3.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', slot: 'roof2', color: '7f8a5a' }
    },
    {
      of: {
        ring: [[-10.08,39.58],[-19.08,40.67],[-18.6,44.64],[-36.54,49.56],[-34.26,31.1],[-30.26,31],[-31.74,-31],[-35.74,-30.91],[-39.56,-48.54],[-21.56,-47.29],[-21.08,-43.32],[24.07,-48.8],[23.59,-52.77],[38.91,-58.13],[41.3,-42.08],[37.56,-40.66],[47.15,-15.48],[50.42,-16.72],[57.95,-8.87],[52.3,0.42],[48.84,-0.08],[45.59,22.12],[49.55,22.7],[51.33,40.51],[33.56,38.3],[33.08,34.33],[-5.52,39.02],[-5.64,38.03],[33.95,33.22],[34.46,37.4],[50.21,39.36],[48.63,23.58],[44.46,22.96],[48,-1.21],[51.79,-0.66],[56.7,-8.73],[50.16,-15.55],[46.57,-14.19],[36.27,-41.24],[40.19,-42.73],[38.1,-56.79],[24.68,-52.09],[25.18,-47.93],[-21.95,-42.21],[-22.45,-46.35],[-38.3,-47.45],[-34.94,-31.93],[-30.76,-32.02],[-29.24,31.97],[-33.37,32.08],[-35.36,48.2],[-19.7,43.9],[-20.19,39.8],[-10.2,38.59]]
      },
      y: 3.4,
      h: 1.25,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'trim', color: '8d8779' }
    },
    {
      of: 'plan',
      h: 6.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.4, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, over: 0.2, verge: 'coped' }
    },
    {
      of: 'plan:1',
      h: 6.8,
      floors: 2,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.4, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, over: 0.2, verge: 'coped' }
    },
    {
      of: 'plan:2',
      h: 6.8,
      floors: 2,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.4, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, over: 0.2, verge: 'coped' }
    },
    {
      of: 'plan:3',
      h: 3.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, over: 0.2, verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [-8.53,33.29],
      deg: 173.07,
      w: 4.9,
      h: 4.9,
      thick: 0.6,
      arches: [{"w":2.9,"h":3.5}],
      head: 'round',
      color: 'wall',
      slot: 'wall',
      cornice: 'none'
    },
    {
      t: 'gate',
      at: [-7.85,38.85],
      deg: 353.07,
      w: 4.9,
      h: 4.9,
      thick: 0.6,
      arches: [{"w":2.9,"h":3.5}],
      head: 'round',
      color: 'wall',
      slot: 'wall',
      cornice: 'none'
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'wall',
      at: [[-10.19,-3,36.31,0.8400000000000002,7.86,5,173.07],[-6.19,-3,35.83,0.8400000000000002,7.86,5,173.07],[-8.19,3.56,36.07,3.1,1.28,5,173.07]]
    },
    {
      t: 'chimneys',
      at: [[-12.2,-4.6,12.9,1.1,2,-6],[-9.4,12,12.9,1.1,2,-6],[-17.6,-16.4,12.4,1,1.6,-6],[0.2,23.4,12.4,1,1.6,-6]],
      from: 7,
      color: 'a39c8c'
    },
    { t: 'door', mass: 2, edge: 2, w: 1.3, h: 2.5, surround: 'flat' },
    {
      t: 'rods',
      color: '2c2f31',
      lines: [
        [[37.58,4.5,-34.38],[40.36,4.75,-35.23],0.2],
        [[39.91,4.5,-26.71],[42.69,4.75,-27.56],0.2],
        [[42.25,4.5,-19.05],[45.03,4.75,-19.9],0.2],
        [[46.12,4.5,2.3],[48.98,4.75,2.78],0.2],
        [[44.69,4.5,10.8],[47.55,4.75,11.28],0.2],
        [[43.26,4.5,19.3],[46.12,4.75,19.78],0.2],
        [[-8.19,4.5,-42.22],[-8.53,4.75,-45.1],0.2],
        [[10.81,4.5,-44.42],[10.47,4.75,-47.3],0.2]
      ]
    },
    { t: 'flag', at: [40,3,-40], h: 9, color: '2f4f8f' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
