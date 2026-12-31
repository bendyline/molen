// Elizabeth Fort: Star-shaped fort of the 1600s on a low hill above the south channel in Cork. High walls of rough red-brown and grey stone with a walk on top enclose a paved yard with two-storey slate-roofed terraces, entered by a gate from Barrack Street.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'elizabeth_fort',
  title: 'Elizabeth Fort',
  anchor: [-8.47795633,51.89454492],
  heading: 31,
  description: 'Star-shaped fort of the 1600s on a low hill above the south channel in Cork. High walls of rough red-brown and grey stone with a walk on top enclose a paved yard with two-storey slate-roofed terraces, entered by a gate from Barrack Street.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-13.88,25.13],[-9,34.67],[5.62,27.16],[1.54,19.3],[-4.65,22.59],[-17.88,-3],[-25.52,0.74],[-22.7,6.14],[-27.63,8.67],[-26.18,11.45],[-21.82,9.05],[-15.08,22.41],[-18.65,24.34],[-17.39,26.8]]
    },
    { ring: [[5.62,27.16],[13.8,22.89],[9.72,15.03],[1.54,19.3]] },
    { ring: [[19.94,19.86],[15.76,11.84],[9.72,15.03],[13.8,22.89]] }
  ],
  parts: [],
  ground: {
    x: -45.4,
    z: -49.5,
    step: 6,
    nx: 14,
    h: [-4.8,-4.6,-4.4,-4.2,-4,-3.8,-3.5,-3.3,-3.1,-2.8,-2.5,-2.1,-1.8,-1.4,-4.6,-4.4,-4.2,-4,-3.8,-3.6,-3.3,-3.1,-2.8,-2.5,-2.2,-1.8,-1.5,-1.1,-4.4,-4.2,-4,-3.8,-3.6,-3.3,-3,-2.8,-2.5,-2.2,-1.9,-1.5,-1.1,-0.8,-4.1,-3.9,-3.7,-3.5,-3.2,-3,-2.7,-2.4,-2.1,-1.8,-1.5,-1.2,-0.8,-0.4,-3.9,-3.6,-3.4,-3.1,-2.8,-2.6,-2.4,-2.1,-1.8,-1.4,-1.1,-0.8,-0.4,-0.1,-3.6,-3.3,-3.1,-2.8,-2.5,-2.2,-2,-1.7,-1.4,-1,-0.7,-0.3,0,0.4,-3.3,-3,-2.7,-2.4,-2.1,-1.8,-1.5,-1.2,-0.9,-0.6,-0.3,0.1,0.4,0.8,-2.9,-2.6,-2.3,-2,-1.7,-1.4,-1.1,-0.8,-0.5,-0.1,0.2,0.5,0.9,1.2,-2.4,-2.1,-1.9,-1.6,-1.2,-0.9,-0.6,-0.3,0,0.4,0.7,1,1.4,1.7,-2,-1.7,-1.4,-1.1,-0.7,-0.4,-0.1,0.2,0.5,0.8,1.2,1.5,1.9,2.1,-1.5,-1.2,-0.9,-0.6,-0.3,0.1,0.3,0.7,1,1.3,1.6,2,2.3,2.6,-0.9,-0.7,-0.4,-0.1,0.2,0.5,0.9,1.2,1.5,1.8,2.1,2.5,2.8,3.1,-0.4,-0.2,0.1,0.4,0.8,1.1,1.4,1.7,2,2.4,2.7,3,3.3,3.5,0.1,0.3,0.7,1,1.3,1.6,1.9,2.3,2.6,2.9,3.2,3.4,3.7,4,0.6,0.9,1.2,1.5,1.8,2.1,2.5,2.8,3.1,3.4,3.6,3.9,4.2,4.5,1.2,1.4,1.7,2,2.4,2.7,3,3.3,3.5,3.8,4.1,4.4,4.7,4.9,1.8,2,2.2,2.5,2.8,3.2,3.4,3.7,4,4.3,4.6,4.8,5.1,5.3]
  }
};

const design = {
  bury: 6,
  tone: { wall: '9a8c80', wall2: 'd8cfbc', roof: '5b6069', trim: 'c4bbac', base: '8a7f74', glass: '39434a', door: '5a3a2c' },
  mat: {
    wall: 'stone_drywall',
    wall2: 'plaster_lime',
    roof: 'slate',
    roof2: 'gravel',
    trim: 'stone_limestone',
    base: 'stone_drywall'
  },
  masses: [
    {
      of: {
        ring: [[18.8,-2.4],[28,14.4],[24.2,24.4],[-10,40.4],[-36.8,2],[-41,-8.2],[-25.3,-20],[-12.2,-29.6],[8,-45],[26.6,-11.6],[20,-8.9],[18.71,-12.05],[21.76,-13.3],[6.94,-39.92],[-10.16,-26.88],[-23.27,-17.27],[-36.85,-7.06],[-33.8,0.36],[-8.85,36.11],[21.51,21.9],[24.26,14.66],[15.82,-0.77]]
      },
      h: 3.4,
      floors: 1,
      face: 'blank',
      base: { h: 1, out: 0.35 },
      cornice: 'none',
      roof: { type: 'flat', color: 'a39a8c', slot: 'roof2' }
    },
    {
      of: {
        ring: [[18.8,-2.4],[28,14.4],[24.2,24.4],[-10,40.4],[-36.8,2],[-41,-8.2],[-25.3,-20],[-12.2,-29.6],[8,-45],[26.6,-11.6],[20,-8.9],[19.7,-9.64],[25.46,-12],[7.75,-43.8],[-11.72,-28.96],[-24.82,-19.36],[-40.02,-7.93],[-36.09,1.61],[-9.73,39.39],[23.57,23.81],[27.12,14.46],[18.1,-2.02]]
      },
      y: 3.4,
      h: 1.25,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: 'a79d90', slot: 'wall' }
    },
    {
      of: 'plan',
      h: 5.9,
      floors: 2,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.1, w: 1, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 33, over: 0.3 }
    },
    {
      of: 'plan:1',
      h: 5.9,
      floors: 2,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.1, w: 1, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 33, over: 0.3 }
    },
    {
      of: 'plan:2',
      h: 5.9,
      floors: 2,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.1, w: 1, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 33, over: 0.3 }
    },
    {
      of: { rect: [-23,-3.8,8.7,8.6,-26.5] },
      h: 5.9,
      floors: 2,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.1, w: 1, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 33, over: 0.3 }
    },
    {
      of: { rect: [-25.4,-8.6,8.7,5.1,-26.5] },
      h: 5.9,
      floors: 2,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.1, w: 1, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 33, over: 0.3 }
    },
    {
      of: { rect: [16.1,-17.1,7.5,13,-26.5] },
      h: 5.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.2, w: 1, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 32, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [20.48,-5.83],
      deg: -100,
      w: 6.8,
      h: 4.9,
      thick: 0.6,
      arches: [{"w":3.1,"h":3.8}],
      head: 'round',
      color: 'wall',
      slot: 'wall',
      cornice: 'simple'
    },
    {
      t: 'gate',
      at: [17.92,-5.37],
      deg: 80,
      w: 6.8,
      h: 4.9,
      thick: 0.6,
      arches: [{"w":3.1,"h":3.8}],
      head: 'round',
      color: 'wall',
      slot: 'wall',
      cornice: 'none'
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'wall',
      at: [[18.76,-4,-8.1,1.69,8.86,2,-100],[19.64,-4,-3.1,1.69,8.86,2,-100],[19.2,3.86,-5.6,3.3000000000000003,0.98,2,-100]]
    },
    {
      t: 'chimneys',
      at: [[-20.6,3.6,9.4,1.6,0.8,-26.5],[-14.4,14.4,9.4,1.6,0.8,63.5],[-4.6,27.4,9.4,1.6,0.8,63.5],[7.6,21.1,9.2,1.4,0.8,63.5]],
      from: 6.2,
      color: '9a5b48'
    },
    { t: 'flag', at: [4.8,3.4,-39], h: 9, color: '2f7a4a' },
    {
      t: 'rods',
      color: '2c2f31',
      lines: [
        [[3.69,4.05,-37.42],[2.02,4.3,-39.79],0.2],
        [[23.03,4.05,17.75],[25.86,4.3,18.35],0.2],
        [[-8.39,4.05,35.42],[-8.9,4.3,38.27],0.2],
        [[-34.82,4.05,-6.19],[-37.67,4.3,-6.7],0.2]
      ]
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
