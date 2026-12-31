// Beamish Museum: The 1900s town of Beamish Museum: a cobbled tram street between the Co-operative store with its long shop front and awning and a row of a brick office, the Sun Inn and the terrace of Ravensworth, with the bandstand of the park and an electric tram on its way through.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'beamish_museum',
  title: 'Beamish Museum',
  anchor: [-1.6608428,54.8892163],
  heading: -1.337061833367816,
  description: 'The 1900s town of Beamish Museum: a cobbled tram street between the Co-operative store with its long shop front and awning and a row of a brick office, the Sun Inn and the terrace of Ravensworth, with the bandstand of the park and an electric tram on its way through.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[30.98,10.37],[30.92,-5.71],[27.18,-5.54],[27.16,-10.67],[5.3,-10.76],[5.91,10.4]] },
    { ring: [[5.91,10.4],[5.3,-10.76],[2.63,-10.68],[3.24,10.47]] },
    { ring: [[29.87,-10.91],[39.47,-8.97],[40.53,-14.9],[30.05,-16.87],[30.61,-22.91],[5.16,-22.79],[5.3,-10.76]] },
    { ring: [[30.61,-22.91],[26.4,-33.44],[9.2,-29.42],[7.02,-28.36],[5.59,-25.33],[5.16,-22.79]] },
    {
      ring: [[34.46,-21.29],[41.3,-20.37],[42.49,-25.38],[55.06,-26.27],[54.11,-33.38],[46.66,-32.51],[46.77,-30.71],[44.02,-30.31],[44.38,-31.82],[43.73,-34.26],[40.84,-35.49],[37.13,-35.49],[27.91,-33.08]]
    },
    { ring: [[-9.74,59.1],[-13.55,20.94],[-26.58,22.26],[-22.77,60.41]] },
    { ring: [[-9.39,20.52],[-10.1,13.12],[-20.75,14.11],[-20.53,15.4],[-23.61,15.73],[-22.95,21.89]] },
    { ring: [[-10.1,13.12],[-11.61,-2.07],[-25.71,-0.66],[-24.36,11.49],[-17.67,10.78],[-17.51,13.82]] },
    { ring: [[-11.72,-5.28],[-12.93,-17.21],[-18.72,-16.65],[-18.48,-13.95],[-30.21,-12.86],[-29.24,-3.62]] },
    { ring: [[-15.09,-19.32],[-16.56,-36.09],[-24.14,-35.42],[-22.66,-18.64]] },
    { ring: [[-34.09,16.76],[-35.55,1.4],[-43.5,2.16],[-41.55,23.64],[-22.95,21.89],[-23.61,15.73]] },
    { ring: [[-28.9,0.87],[-30.56,-17.35],[-45.21,-15.89],[-43.5,2.16]] },
    { ring: [[4.85,-50.41],[2.05,-63.08],[-9.38,-60.32],[-6.53,-47.82]] },
    {
      ring: [[19.34,41.49],[22.63,41.74],[25.23,39.71],[25.32,36.37],[23.41,33.99],[19.76,33.82],[17.52,35.76],[17.23,39.22]]
    }
  ],
  parts: [],
  ground: {
    x: -50,
    z: -67.8,
    step: 6,
    nx: 20,
    h: [-6,-5.4,-4.9,-4.4,-4.1,-3.7,-3.5,-3.3,-3.1,-2.9,-2.7,-2.5,-2.3,-2.1,-2,-1.8,-1.7,-1.6,-1.5,-1.4,-5.6,-5,-4.5,-4.1,-3.7,-3.4,-3.3,-3,-2.8,-2.6,-2.4,-2.3,-2.1,-2,-1.8,-1.6,-1.5,-1.4,-1.4,-1.3,-5.1,-4.6,-4.1,-3.7,-3.4,-3.1,-3,-2.8,-2.6,-2.4,-2.2,-2,-1.9,-1.7,-1.6,-1.4,-1.4,-1.3,-1.3,-1.2,-4.7,-4.2,-3.8,-3.4,-3,-2.8,-2.7,-2.5,-2.3,-2.1,-1.9,-1.8,-1.6,-1.5,-1.4,-1.2,-1.2,-1.1,-1.1,-1,-4.3,-3.8,-3.4,-3.1,-2.7,-2.5,-2.3,-2.1,-2,-1.8,-1.7,-1.5,-1.4,-1.3,-1.2,-1,-1,-0.9,-0.9,-0.9,-4,-3.5,-3.1,-2.7,-2.4,-2.1,-1.9,-1.7,-1.6,-1.5,-1.4,-1.3,-1.2,-1.1,-1,-0.8,-0.8,-0.8,-0.7,-0.6,-3.7,-3.2,-2.7,-2.4,-2.1,-1.8,-1.6,-1.4,-1.3,-1.2,-1.1,-1,-1,-0.9,-0.8,-0.7,-0.6,-0.5,-0.4,-0.4,-3.4,-2.9,-2.5,-2.1,-1.8,-1.5,-1.3,-1.1,-1,-0.9,-0.9,-0.8,-0.7,-0.7,-0.6,-0.5,-0.4,-0.3,-0.2,-0.1,-3.2,-2.7,-2.3,-1.9,-1.5,-1.2,-1,-0.8,-0.7,-0.7,-0.6,-0.6,-0.5,-0.4,-0.4,-0.3,-0.2,-0.1,0,0.1,-3,-2.6,-2.1,-1.7,-1.3,-1,-0.7,-0.6,-0.5,-0.4,-0.4,-0.3,-0.3,-0.2,-0.2,0,0.1,0.2,0.3,0.4,-2.9,-2.4,-2,-1.5,-1.1,-0.8,-0.5,-0.4,-0.2,-0.2,-0.2,-0.1,-0.1,0,0.1,0.2,0.4,0.5,0.6,0.8,-2.8,-2.3,-1.8,-1.4,-1,-0.7,-0.4,-0.2,-0.1,0,0,0.1,0.1,0.2,0.3,0.5,0.6,0.7,0.9,1.1,-2.7,-2.2,-1.7,-1.3,-0.9,-0.6,-0.3,-0.1,0.1,0.2,0.2,0.3,0.3,0.5,0.6,0.7,0.9,1,1.2,1.4,-2.6,-2.1,-1.6,-1.2,-0.8,-0.5,-0.2,0,0.2,0.3,0.4,0.4,0.5,0.7,0.8,1,1.1,1.3,1.6,1.8,-2.5,-2,-1.6,-1.1,-0.7,-0.3,-0.1,0.2,0.3,0.5,0.5,0.6,0.7,0.9,1.1,1.3,1.4,1.7,1.9,2.1,-2.4,-2,-1.5,-1,-0.6,-0.2,0,0.3,0.4,0.6,0.7,0.8,0.9,1.1,1.4,1.6,1.7,2,2.2,2.4,-2.3,-1.9,-1.4,-0.9,-0.5,-0.2,0.1,0.3,0.5,0.7,0.8,1,1.2,1.4,1.7,1.9,2,2.3,2.6,2.7,-2.2,-1.8,-1.3,-0.8,-0.4,-0.1,0.2,0.4,0.7,0.8,1,1.2,1.4,1.7,1.9,2.1,2.3,2.6,2.8,3,-2.2,-1.8,-1.3,-0.8,-0.4,0,0.3,0.6,0.8,1,1.2,1.4,1.7,1.9,2.1,2.4,2.6,2.8,3,3.1,-2.3,-1.8,-1.4,-0.9,-0.4,0,0.3,0.6,0.9,1.1,1.4,1.7,2,2.2,2.4,2.7,2.8,3,3.1,3.2,-2.6,-2,-1.5,-0.9,-0.4,0,0.3,0.7,1,1.3,1.6,1.9,2.2,2.5,2.7,2.9,3,3.1,3.1,3.2,-2.8,-2.2,-1.6,-1.1,-0.6,-0.1,0.3,0.7,1,1.4,1.7,2,2.3,2.6,2.8,3,3,3.1,3.1,3.1,-3.1,-2.4,-1.8,-1.3,-0.7,-0.3,0.2,0.7,1.1,1.5,1.8,2.1,2.4,2.7,2.9,3,3,3,3,2.9,-3.5,-2.7,-2.1,-1.5,-0.9,-0.4,0.1,0.6,1.1,1.5,1.8,2.2,2.5,2.7,2.8,2.9,2.9,2.8,2.8,2.6]
  }
};

const design = {
  front: 4,
  deg: 0,
  tone: {
    wall: 'b89b72',
    wall2: 'a05a45',
    roof: '5c6166',
    trim: 'dccfae',
    base: '94836a',
    glass: '3a4247',
    door: '3f4a3c',
    metal: '3f5a48'
  },
  mat: { wall: 'stone_sandstone', wall2: 'brick', roof: 'slate', trim: 'stone_sandstone', base: 'stone_ashlar' },
  masses: [
    {
      of: { ring: [[2.7,10.45],[14.4,10.4],[14.2,-10.7],[2.65,-10.7]] },
      h: 7.4,
      floors: [3.8,3.6],
      face: { style: 'georgian', bay: 3.4, w: 1.1, h: 0.56, lights: [2,2], surround: 'lintel', trim: 'd9c9a4' },
      faces: {
        "0": { style: 'georgian', bay: 9, w: 1.5, h: 0.56, lights: [2,2], surround: 'lintel', trim: 'd9c9a4', n: 1 },
        "3": 'blank'
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 38, maxGable: 24, over: 0.25, verge: 'coped', dir: 90 }
    },
    {
      of: 'plan',
      h: 5.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.1, w: 1.1, h: 0.56, lights: [2,2], surround: 'lintel', trim: 'd9c9a4' },
      roof: { type: 'gable', dir: 0, pitch: 26, maxGable: 30, over: 0.2 }
    },
    { of: 'plan:1', y: 0.01, h: 3, hidden: true },
    {
      of: 'plan:2',
      h: 6.6,
      floors: 2,
      slot: 'wall2',
      face: {
        style: 'georgian',
        bay: 3.1,
        w: 1.1,
        h: 0.56,
        lights: [2,2],
        surround: 'lintel',
        trim: 'd9c9a4',
        rows: { "0": { style: 'shop', bay: 3.6, w: 2.9, h: 0.74, frame: '3f4a3c', trim: '3f4a3c' } }
      },
      cornice: 'simple',
      roof: { type: 'gable', dir: 0, pitch: 34, maxGable: 24, over: 0.2, verge: 'coped' }
    },
    {
      of: 'plan:3',
      h: 7.4,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.1,
        w: 1.1,
        h: 0.56,
        lights: [2,2],
        surround: 'lintel',
        trim: 'd9c9a4',
        rows: { "0": { style: 'shop', bay: 3.6, w: 2.9, h: 0.74, frame: '3f4a3c', trim: '3f4a3c' } }
      },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 32, over: 0.3 }
    },
    {
      of: 'plan:4',
      h: 7,
      floors: 2,
      slot: 'wall2',
      face: {
        style: 'georgian',
        bay: 3.1,
        w: 1.1,
        h: 0.56,
        lights: [2,2],
        surround: 'lintel',
        trim: 'd9c9a4',
        rows: { "0": { style: 'shop', bay: 3.6, w: 2.9, h: 0.74, frame: '3f4a3c', trim: '3f4a3c' } }
      },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 32, over: 0.3 }
    },
    {
      of: 'plan:5',
      h: 7,
      floors: [3.6,3.4],
      face: { style: 'georgian', bay: 3.3, w: 1.1, h: 0.56, lights: [1,2], surround: 'lintel', trim: 'd9c9a4' },
      color: 'b3946c',
      courses: false,
      cornice: 'eaves',
      roof: { type: 'gable', dir: 84.5, pitch: 34, maxGable: 24, over: 0.25, verge: 'coped' }
    },
    {
      of: 'plan:6',
      h: 7.4,
      floors: 2,
      slot: 'wall2',
      face: {
        style: 'georgian',
        bay: 3.1,
        w: 1.1,
        h: 0.56,
        lights: [2,2],
        surround: 'lintel',
        trim: 'e8e0cc',
        rows: { "0": { style: 'shop', bay: 3.6, w: 2.9, h: 0.74, frame: '3f4a3c', trim: '3f4a3c' } }
      },
      cornice: 'simple',
      roof: { type: 'gable', dir: -5.4, pitch: 38, maxGable: 24, over: 0.2, verge: 'coped' }
    },
    {
      of: 'plan:7',
      h: 9.8,
      floors: [3.8,3.2,2.8],
      slot: 'wall2',
      face: {
        style: 'georgian',
        bay: 3.1,
        w: 1.1,
        h: 0.56,
        lights: [2,2],
        surround: 'lintel',
        trim: 'ece4d2',
        rows: { "0": { style: 'shop', bay: 3.6, w: 2.9, h: 0.74, frame: '3f4a3c', trim: '3f4a3c' } }
      },
      quoins: 'e4dac2',
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', pitch: 32, over: 0.3 }
    },
    {
      of: 'plan:8',
      h: 7,
      floors: 2,
      slot: 'wall2',
      face: {
        style: 'georgian',
        bay: 3.1,
        w: 1.1,
        h: 0.56,
        lights: [2,2],
        surround: 'lintel',
        trim: 'd9c9a4',
        rows: { "0": { style: 'shop', bay: 3.6, w: 2.9, h: 0.74, frame: '3f4a3c', trim: '3f4a3c' } }
      },
      cornice: 'simple',
      roof: { type: 'gable', dir: -5.4, pitch: 36, maxGable: 24, over: 0.2, verge: 'coped' }
    },
    {
      of: 'plan:9',
      h: 8.6,
      floors: [3.6,3,2],
      slot: 'wall2',
      face: {
        style: 'georgian',
        bay: 3.1,
        w: 1.1,
        h: 0.56,
        lights: [2,2],
        surround: 'lintel',
        trim: 'ece4d2',
        rows: { "0": { style: 'shop', bay: 3.6, w: 2.9, h: 0.74, frame: '3f4a3c', trim: '3f4a3c' } }
      },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'gable', dir: 85, pitch: 34, maxGable: 24, over: 0.2, verge: 'coped' }
    },
    {
      of: 'plan:10',
      h: 5.2,
      floors: 2,
      face: { style: 'cottage', bay: 4 },
      roof: { type: 'gable', pitch: 32, maxGable: 12, over: 0.2 }
    },
    {
      of: 'plan:11',
      h: 5.6,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 2.4 },
      roof: { type: 'gable', dir: 85, pitch: 26, maxGable: 24, over: 0.2 }
    },
    {
      of: 'plan:12',
      h: 9,
      floors: 2,
      face: { style: 'classical', bay: 3.4, w: 1.4 },
      cornice: 'classical',
      courses: [1],
      roof: { type: 'gable', dir: 77, pitch: 32, maxGable: 24, over: 0.2, verge: 'coped' }
    },
    { of: 'plan:13', h: 1, floors: 1, slot: 'base', face: 'blank', roof: { type: 'flat', slot: 'base' } },
    {
      of: 'plan:13',
      grow: -0.7,
      y: 4.2,
      h: 0.3,
      floors: 1,
      face: 'blank',
      color: 'd9d6c6',
      cornice: 'none',
      roof: { type: 'bell', rise: 2.4, over: 0.5, color: '5f7a6c', finialH: 1.2 }
    },
    {
      of: { rect: [-3.6,30,2.1,8.6,-5] },
      y: 0.9,
      h: 1.1,
      floors: 1,
      slot: 'trim',
      color: '9c2f2a',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-3.6,30,2,7,-5] },
      y: 2,
      h: 1.1,
      floors: 1,
      slot: 'trim',
      color: 'e8dcc0',
      face: { style: 'ribbon', h: 0.8, mullion: 1, sillAt: 0.1, glass: '3d474c', frame: 'e8dcc0' },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-3.6,30,2.2,8.8,-5] },
      y: 3.1,
      h: 1.05,
      floors: 1,
      slot: 'trim',
      color: 'efe8d6',
      face: 'blank',
      cornice: 'simple',
      corniceScale: 0.5,
      roof: { type: 'flat', color: '8a7a62' }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 3, w: 20.6, y: 0.3, h: 2.9, d: 0.14, slot: 'glass', color: '3a4247' },
    { t: 'fins', mass: 0, edge: 3, bay: 1.7, y: 0.1, h: 3.2, w: 0.16, d: 0.26, color: '5a3a2c' },
    { t: 'relief', mass: 0, edge: 3, w: 21, y: 3.3, h: 0.8, d: 0.34, color: '4a2c24' },
    { t: 'relief', mass: 0, edge: 3, near: 2, w: 17, y: 3.5, h: 0.36, d: 0.37, color: 'd9b45a' },
    { t: 'window', mass: 0, edge: 3, x: 2.3, y: 4.7, w: 1.3, h: 1.8, head: 'flat', surround: 'flat', lights: [2,2] },
    { t: 'window', mass: 0, edge: 3, x: 6.45, y: 4.7, w: 1.3, h: 1.8, head: 'flat', surround: 'flat', lights: [2,2] },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 10.600000000000001,
      y: 4.7,
      w: 1.3,
      h: 1.8,
      head: 'flat',
      surround: 'flat',
      lights: [2,2]
    },
    { t: 'window', mass: 0, edge: 3, x: 14.75, y: 4.7, w: 1.3, h: 1.8, head: 'flat', surround: 'flat', lights: [2,2] },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 18.900000000000002,
      y: 4.7,
      w: 1.3,
      h: 1.8,
      head: 'flat',
      surround: 'flat',
      lights: [2,2]
    },
    {
      t: 'veranda',
      mass: 0,
      edge: 3,
      depth: 2.7,
      h: 2.7,
      bay: 5.2,
      r: 0.07,
      rise: 0.7,
      order: 'square',
      beam: 0.16,
      roofColor: 'cfc6b0',
      color: '3f4a3c'
    },
    { t: 'chimneys', at: [[8.5,-9.8,13.6,2.4,0.9],[8.5,9.6,13.4,2.4,0.9]], from: 9, color: '9a5b48', pots: 4 },
    {
      t: 'chimneys',
      from: 7,
      color: '9a5b48',
      pots: 4,
      at: [[-16.65,24.266000000000002,12.6,0.9,1.9,-5.4],[-17.27,30.839600000000004,12.6,0.9,1.9,-5.4],[-17.89,37.4132,12.6,0.9,1.9,-5.4],[-18.509999999999998,43.9868,12.6,0.9,1.9,-5.4],[-19.13,50.5604,12.6,0.9,1.9,-5.4],[-19.75,57.134,12.6,0.9,1.9,-5.4],[-22.4,18.8,13,1.7,0.8,-5.4],[-10.6,17.4,13,1.7,0.8,-5.4],[-20,-27,13.6,1.7,0.8,-5],[-12.8,-11,12.4,1.7,0.8,-5],[12,-28,12.6,1.7,0.8,0],[30,-29,12.4,1.7,0.8,0]]
    },
    { t: 'bay', mass: 6, edge: 0, x: 3.2, w: 2.2, depth: 0.8, h: 3.1, shape: 'cant' },
    { t: 'bay', mass: 6, edge: 0, x: 9.55, w: 2.2, depth: 0.8, h: 3.1, shape: 'cant' },
    { t: 'bay', mass: 6, edge: 0, x: 15.899999999999999, w: 2.2, depth: 0.8, h: 3.1, shape: 'cant' },
    { t: 'bay', mass: 6, edge: 0, x: 22.249999999999996, w: 2.2, depth: 0.8, h: 3.1, shape: 'cant' },
    { t: 'bay', mass: 6, edge: 0, x: 28.599999999999998, w: 2.2, depth: 0.8, h: 3.1, shape: 'cant' },
    { t: 'bay', mass: 6, edge: 0, x: 34.95, w: 2.2, depth: 0.8, h: 3.1, shape: 'cant' },
    { t: 'door', mass: 6, edge: 0, x: 5.6, w: 1, h: 2.4, near: 2, color: '4a3428' },
    { t: 'door', mass: 6, edge: 0, x: 11.95, w: 1, h: 2.4, near: 2, color: '4a3428' },
    { t: 'door', mass: 6, edge: 0, x: 18.299999999999997, w: 1, h: 2.4, near: 2, color: '4a3428' },
    { t: 'door', mass: 6, edge: 0, x: 24.65, w: 1, h: 2.4, near: 2, color: '4a3428' },
    { t: 'door', mass: 6, edge: 0, x: 31, w: 1, h: 2.4, near: 2, color: '4a3428' },
    { t: 'door', mass: 6, edge: 0, x: 37.35, w: 1, h: 2.4, near: 2, color: '4a3428' },
    {
      t: 'colonnade',
      near: 1,
      mass: 15,
      edges: 'all',
      y: -3.2,
      h: 3.2,
      depth: 0.2,
      inset: 0.2,
      bay: 3.2,
      r: 0.08,
      beam: 0.2,
      roof: 0,
      color: '4f6a5c'
    },
    { t: 'balustrade', mass: 14, edges: 'all', y: 1, d: -0.4, near: 1 },
    {
      t: 'rods',
      color: '3f5a48',
      near: 1,
      lines: [
        [[-7.2,0,52],[-7.2,7.6,52],0.09],
        [[-7.2,6.9,52],[-2.8,6.9,52],0.05],
        [[-9.6,0,24],[-9.6,7.6,24],0.09],
        [[-9.6,6.9,24],[-5.199999999999999,6.9,24],0.05],
        [[-8.2,0,-2],[-8.2,7.6,-2],0.09],
        [[-8.2,6.9,-2],[-3.799999999999999,6.9,-2],0.05],
        [[-5.6,0,-30],[-5.6,7.6,-30],0.09],
        [[-5.6,6.9,-30],[-1.1999999999999993,6.9,-30],0.05]
      ]
    },
    { t: 'rods', color: '3c3f40', near: 1, lines: [[[-3.6,4.2,30],[-3.1,6.7,33.6],0.05]] },
    { t: 'boxes', deg: -5, slot: 'base', color: '3f4144', at: [[-3.6,0.1,30,1.7,0.8,4.6]] }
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
