// Cragganmore Distillery: Cragganmore distillery near Ballindalloch on Speyside, founded in 1869: white harled buildings with slate roofs around a yard, entered under an iron arch with the name, and long warehouses beside them. The plan follows the mapped outlines; heights and the uses of the single ranges are estimates.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cragganmore_distillery',
  title: 'Cragganmore Distillery',
  anchor: [-3.39446725,57.40987875],
  heading: -0.1316,
  description: 'Cragganmore distillery near Ballindalloch on Speyside, founded in 1869: white harled buildings with slate roofs around a yard, entered under an iron arch with the name, and long warehouses beside them. The plan follows the mapped outlines; heights and the uses of the single ranges are estimates.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -49.7,
    z: -116.6,
    step: 7,
    nx: 17,
    h: [-5,-4.9,-4.9,-4.8,-4.6,-4.5,-4.3,-4.1,-3.9,-3.6,-3.3,-3,-2.6,-2.2,-1.9,-1.8,-1.8,-4.7,-4.7,-4.6,-4.5,-4.3,-4.2,-4,-3.8,-3.6,-3.3,-3,-2.7,-2.3,-1.9,-1.6,-1.5,-1.5,-4.5,-4.5,-4.4,-4.2,-4.1,-3.9,-3.7,-3.5,-3.2,-3,-2.7,-2.4,-2,-1.6,-1.3,-1.2,-1.2,-4.3,-4.2,-4.1,-4,-3.8,-3.6,-3.4,-3.2,-2.9,-2.7,-2.4,-2.1,-1.7,-1.3,-1,-0.9,-0.8,-4,-3.9,-3.9,-3.7,-3.6,-3.4,-3.1,-2.9,-2.7,-2.4,-2.2,-1.8,-1.5,-1.1,-0.7,-0.5,-0.5,-3.7,-3.7,-3.6,-3.5,-3.3,-3.1,-2.9,-2.6,-2.4,-2.1,-1.9,-1.6,-1.2,-0.9,-0.5,-0.3,-0.3,-3.5,-3.5,-3.4,-3.2,-3,-2.8,-2.6,-2.4,-2.1,-1.9,-1.6,-1.3,-0.9,-0.6,-0.3,-0.1,-0.1,-3.4,-3.3,-3.2,-3,-2.8,-2.7,-2.4,-2.2,-2,-1.7,-1.4,-1.1,-0.8,-0.5,-0.2,0,0.1,-3.2,-3,-2.9,-2.8,-2.6,-2.5,-2.3,-2,-1.8,-1.6,-1.2,-0.9,-0.7,-0.4,-0.1,0.1,0.3,-3,-2.8,-2.7,-2.6,-2.4,-2.3,-2.1,-1.8,-1.6,-1.4,-1.1,-0.8,-0.5,-0.2,0.1,0.3,0.5,-2.8,-2.6,-2.5,-2.4,-2.3,-2.1,-1.9,-1.7,-1.4,-1.2,-1,-0.7,-0.4,-0.1,0.3,0.5,0.7,-2.6,-2.5,-2.3,-2.2,-2.1,-1.9,-1.7,-1.5,-1.3,-1,-0.8,-0.6,-0.2,0.1,0.4,0.7,1,-2.4,-2.3,-2.1,-2,-1.9,-1.7,-1.5,-1.3,-1.1,-0.8,-0.6,-0.4,-0.1,0.3,0.6,1,1.3,-2.2,-2.1,-1.9,-1.8,-1.7,-1.6,-1.4,-1.1,-0.9,-0.6,-0.4,-0.1,0.2,0.5,0.9,1.3,1.7,-2,-1.9,-1.7,-1.6,-1.4,-1.3,-1.1,-0.8,-0.6,-0.4,-0.1,0.1,0.5,0.8,1.3,1.7,2.1,-1.7,-1.6,-1.5,-1.4,-1.2,-1,-0.8,-0.6,-0.3,-0.1,0.2,0.5,0.8,1.2,1.6,2.1,2.6,-1.4,-1.3,-1.2,-1.1,-1,-0.8,-0.5,-0.3,0,0.2,0.5,0.8,1.2,1.6,2.2,2.7,3.2,-1.1,-1,-0.9,-0.8,-0.6,-0.4,-0.2,0.1,0.4,0.6,0.9,1.2,1.6,2.1,2.6,3.3,3.8,-0.8,-0.7,-0.6,-0.5,-0.3,0,0.2,0.5,0.7,1,1.3,1.7,2.1,2.5,3.1,3.8,4.3,-0.5,-0.3,-0.2,-0.1,0.1,0.4,0.6,0.9,1.2,1.4,1.8,2.2,2.5,3.1,3.7,4.4,5,-0.1,0,0.1,0.3,0.5,0.7,1,1.3,1.6,1.9,2.3,2.6,3,3.6,4.2,4.8,5.5,0.4,0.5,0.6,0.8,1,1.2,1.5,1.8,2.1,2.5,2.8,3.2,3.6,4.1,4.7,5.3,6]
  }
};

const design = {
  stack: false,
  tone: {
    wall: 'efe9da',
    wall2: 'a89c88',
    trim: '3b3a37',
    roof: '565b60',
    base: '8f877a',
    glass: '333b3f',
    door: '4a3a2c',
    metal: '30353a'
  },
  mat: { wall: 'stucco', wall2: 'stone_sandstone', roof: 'slate', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[7.17,-16.69],[23.32,-16.6],[23.72,6.95],[7.41,8.7]] },
      h: 7.6,
      floors: [3.9,3.7],
      face: { style: 'cottage', bay: 4.2, w: 0.95, h: 0.36, sillAt: 0.34, lights: [2,2], surround: 'none', frame: '3b3a37' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 89.91744129703237, pitch: 33, over: 0.25, gableColor: 'efe9da' }
    },
    {
      of: { ring: [[-3.37,-23.16],[11.96,-23.17],[12.02,-16.62],[-3.51,-16.58]] },
      h: 5.8,
      floors: 1,
      face: { style: 'cottage', bay: 4.2, w: 0.95, h: 0.36, sillAt: 0.34, lights: [2,2], surround: 'none', frame: '3b3a37' },
      base: false,
      cornice: 'none',
      y: 0.01,
      roof: { type: 'gable', dir: -0.037374932411180825, pitch: 42, over: 0.25, gableColor: 'efe9da' }
    },
    {
      of: { ring: [[12.05,-29.34],[19.91,-29.47],[19.93,-16.36],[12.15,-16.44]] },
      h: 5,
      floors: 1,
      face: { style: 'cottage', bay: 4.2, w: 0.95, h: 0.36, sillAt: 0.34, lights: [2,2], surround: 'none', frame: '3b3a37' },
      base: false,
      cornice: 'none',
      y: 0.02,
      roof: { type: 'gable', dir: 89.91744129703237, pitch: 36, over: 0.25, gableColor: 'efe9da' }
    },
    {
      of: { ring: [[20.3,-26.49],[30,-26.36],[30.2,-14.19],[20.4,-14.3]] },
      h: 4.4,
      floors: 1,
      face: { style: 'cottage', bay: 4.2, w: 0.95, h: 0.36, sillAt: 0.34, lights: [2,2], surround: 'none', frame: '3b3a37' },
      base: false,
      cornice: 'none',
      y: 0.03,
      roof: { type: 'gable', dir: 89.91744129703237, pitch: 36, over: 0.25, gableColor: 'efe9da' }
    },
    {
      of: { ring: [[-9.36,-22.67],[-26.82,-22.78],[-26.8,-13.5],[-9.32,-13.29]] },
      h: 5.4,
      floors: 1,
      face: { style: 'cottage', bay: 4.2, w: 0.95, h: 0.36, sillAt: 0.34, lights: [2,2], surround: 'none', frame: '3b3a37' },
      base: false,
      cornice: 'none',
      y: 0.01,
      roof: { type: 'gable', dir: -0.037374932411180825, pitch: 36, over: 0.25, gableColor: 'efe9da' }
    },
    {
      of: { ring: [[-7.65,-13.61],[-7.48,11.28],[-7.41,12.58],[-13.92,12.94],[-13.86,-13.3]] },
      h: 3.6,
      floors: 1,
      face: { style: 'cottage', bay: 4.2, w: 0.95, h: 0.36, sillAt: 0.34, lights: [2,2], surround: 'none', frame: '3b3a37' },
      base: false,
      cornice: 'none',
      y: 0.02,
      roof: { type: 'gable', dir: 89.91744129703237, pitch: 36, over: 0.25, gableColor: 'efe9da' }
    },
    {
      of: { ring: [[-8.19,11.27],[5.24,11.41],[6.16,22.18],[-13.81,21.4],[-13.95,11.93]] },
      h: 4.2,
      floors: 1,
      face: { style: 'cottage', bay: 4.2, w: 0.95, h: 0.36, sillAt: 0.34, lights: [2,2], surround: 'none', frame: '3b3a37' },
      base: false,
      cornice: 'none',
      y: 0.03,
      roof: { type: 'gable', dir: -0.037374932411180825, pitch: 36, over: 0.25, gableColor: 'efe9da' }
    },
    {
      of: { ring: [[5.37,8.57],[23.52,6.97],[23.51,25.23],[6.31,24.79]] },
      h: 5.6,
      floors: 1,
      face: { style: 'cottage', bay: 4.2, w: 0.95, h: 0.36, sillAt: 0.34, lights: [2,2], surround: 'none', frame: '3b3a37' },
      base: false,
      cornice: 'none',
      y: 0.04,
      roof: { type: 'gable', dir: -0.037374932411180825, pitch: 36, over: 0.25, gableColor: 'efe9da' }
    },
    {
      of: { ring: [[27.51,3.62],[27.83,20.53],[23.32,20.72],[23.37,3.56]] },
      y: 0.01,
      h: 3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '6d6f6f' }
    },
    {
      of: { ring: [[-44.99,-44.18],[-43.88,-112.01],[-31.15,-111.75],[-31.97,-43.75]] },
      h: 5.6,
      floors: 1,
      face: { style: 'cottage', bay: 7, w: 0.6, h: 0.16, sillAt: 0.5, lights: [2,2], surround: 'none', frame: '3b3a37' },
      base: false,
      cornice: 'none',
      y: 0,
      slot: 'wall2',
      roof: { type: 'gable', dir: -89.06247030709491, pitch: 27, over: 0.25, gableColor: 'a89c88', color: '6a6f72' }
    },
    {
      of: { ring: [[-31.95,-43.75],[-31.13,-111.75],[-18.41,-111.48],[-18.94,-43.33]] },
      h: 5.6,
      floors: 1,
      face: { style: 'cottage', bay: 7, w: 0.6, h: 0.16, sillAt: 0.5, lights: [2,2], surround: 'none', frame: '3b3a37' },
      base: false,
      cornice: 'none',
      y: 0.01,
      slot: 'wall2',
      roof: { type: 'gable', dir: -89.06247030709491, pitch: 27, over: 0.25, gableColor: 'a89c88', color: '6a6f72' }
    },
    {
      of: { ring: [[-18.92,-43.33],[-18.39,-111.48],[-5.66,-111.22],[-5.9,-42.9]] },
      h: 5.6,
      floors: 1,
      face: { style: 'cottage', bay: 7, w: 0.6, h: 0.16, sillAt: 0.5, lights: [2,2], surround: 'none', frame: '3b3a37' },
      base: false,
      cornice: 'none',
      y: 0.02,
      slot: 'wall2',
      roof: { type: 'gable', dir: -89.06247030709491, pitch: 27, over: 0.25, gableColor: 'a89c88', color: '6a6f72' }
    },
    {
      of: { ring: [[21.7,-43.32],[33.5,-49.42],[18.46,-78.5],[6.14,-72.53]] },
      h: 4.8,
      floors: 1,
      face: { style: 'cottage', bay: 7, w: 0.6, h: 0.16, sillAt: 0.5, lights: [2,2], surround: 'none', frame: '3b3a37' },
      base: false,
      cornice: 'none',
      slot: 'wall2',
      roof: { type: 'gable', dir: -118.04397296230158, pitch: 27, over: 0.25, gableColor: 'a89c88', color: '6a6f72' }
    },
    {
      of: { ring: [[38.01,-29.85],[51,-29.25],[52.01,-64.28],[39.47,-64.54]] },
      h: 4.8,
      floors: 1,
      face: { style: 'cottage', bay: 7, w: 0.6, h: 0.16, sillAt: 0.5, lights: [2,2], surround: 'none', frame: '3b3a37' },
      base: false,
      cornice: 'none',
      slot: 'wall2',
      roof: { type: 'gable', dir: -87.59001155622497, pitch: 27, over: 0.25, gableColor: 'a89c88', color: '6a6f72' }
    }
  ],
  parts: [
    {
      t: 'rods',
      slot: 'metal',
      color: '30353a',
      lines: [
        [[-3.53,0,-23.3],[-3.53,3.6,-23.3],0.07],
        [[-7.61,0,-22.94],[-7.61,3.6,-22.94],0.07],
        [[-3.53,3.3,-23.3],[-7.61,3.3,-22.94],0.05],
        [[-3.53,3.6,-23.3],[-4.04,4.001817603983344,-23.25],0.045],
        [[-4.04,4.001817603983344,-23.25],[-4.55,4.342462120245875,-23.21],0.045],
        [[-4.55,4.342462120245875,-23.21],[-5.06,4.570073509136851,-23.16],0.045],
        [[-5.06,4.570073509136851,-23.16],[-5.57,4.65,-23.12],0.045],
        [[-5.57,4.65,-23.12],[-6.08,4.570073509136851,-23.08],0.045],
        [[-6.08,4.570073509136851,-23.08],[-6.59,4.342462120245875,-23.03],0.045],
        [[-6.59,4.342462120245875,-23.03],[-7.1,4.001817603983344,-22.99],0.045],
        [[-7.1,4.001817603983344,-22.99],[-7.61,3.6,-22.94],0.045]
      ]
    },
    { t: 'sign', text: 'CRAGGANMORE', at: [-5.57,-23.12], deg: 175.05, y: 3.5, h: 0.5, w: 3.7, d: 0.05, color: 'b9c4d2' },
    { t: 'chimneys', slot: 'wall', color: 'efe9da', at: [[17.97,6.2,11.2,0.9,0.7],[-25.61,-18.2,8.4,0.8,0.7]], pots: 2 }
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
