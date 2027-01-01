// Sultan Sulaiman Mosque: Royal mosque of warm brown-grey stone with a golden-brown dome on an eight-sided base, small white domes and clustered stepped Art Deco minarets.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sultan_sulaiman_mosque',
  title: 'Sultan Sulaiman Mosque',
  anchor: [101.4504442,3.03463239],
  heading: 21.80140949,
  description: 'Royal mosque of warm brown-grey stone with a golden-brown dome on an eight-sided base, small white domes and clustered stepped Art Deco minarets.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-19.02,21.51],[18.86,21.45],[19.25,-21.73],[-18.74,-21.95]]}],
  parts: [],
  ground: {
    x: -23.3,
    z: -26.2,
    step: 6,
    nx: 10,
    h: [-0.5,-1,-1.4,-1.9,-2,-2.1,-2.3,-2.5,-2.7,-3,0.1,-0.4,-0.9,-1.4,-1.7,-1.8,-2.1,-2.4,-2.7,-2.9,0.7,0.1,-0.4,-0.8,-1.3,-1.5,-1.8,-2.2,-2.5,-2.8,1.4,0.6,0.2,-0.3,-0.8,-1.2,-1.5,-2,-2.4,-2.7,1.9,1.2,0.7,0.2,-0.3,-0.7,-1.2,-1.7,-2.3,-2.8,2.2,1.7,1.3,0.8,0.3,-0.3,-1,-1.7,-2.4,-3,2.4,2,1.7,1.1,0.4,-0.3,-1,-1.7,-2.4,-3.1,2.4,2.1,1.7,1.1,0.4,-0.4,-1.1,-1.7,-2.4,-3.2,2.5,2.1,1.6,1,0.3,-0.4,-1.1,-2.1,-2.9,-3.7,2.6,2.1,1.6,0.9,0.2,-0.7,-1.6,-2.7,-3.5,-4.2]
  }
};

const design = {
  front: 1,
  gutter: false,
  tone: {
    wall: 'a08f7a',
    wall2: 'e9e7e0',
    trim: 'b3a48e',
    roof: '8d857a',
    base: '847666',
    glass: '3a3f45',
    door: '4a3628',
    gold: 'c9a15a'
  },
  mat: { wall: 'stone_granite', wall2: 'plaster_lime', roof: 'membrane', trim: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 7.6,
      floors: 1,
      face: { style: 'islamic', bay: 4.4, w: 2.1, h: 0.7, sillAt: 0.08 },
      base: { h: 0.8, out: 0.25 },
      courses: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { circle: [-1,0,11.4,8,22.5] },
      h: 15.5,
      floors: [7.6,7.9],
      face: { style: 'arched', bay: 3, w: 1.1, h: 0.7, rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'turned', at: [-1,0], n: 24, layers: [[15.4,9.4],[17.6,9.4]], color: 'b3a48e', slot: 'trim' },
    {
      t: 'turned',
      at: [-1,0],
      n: 24,
      layers: [[17.5,9.3],[20,9.5],[23,8.6],[25.6,6.6],[27.4,4],[28.4,1.4],[28.7,0.5]],
      color: 'bd9560',
      slot: 'roof2'
    },
    {
      t: 'turned',
      at: [-1,0],
      n: 8,
      layers: [[28.5,1.2],[30.2,1.1],[30.6,1.4],[31.6,0.1]],
      color: 'e9e7e0',
      slot: 'wall2'
    },
    { t: 'finial', at: [-1,0], y: 31.4, kind: 'crescent', h: 2.6 },
    {
      t: 'turned',
      at: [17.4,0],
      n: 4,
      deg: 45,
      layers: [[0,2.1],[22.5,1.8900000000000001],[22.8,1.47],[27.900000000000002,1.26],[30,0.084]],
      color: 'a08f7a',
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [17.4,0],
      n: 8,
      deg: 22.5,
      layers: [[0,2.1],[21.599999999999998,1.974]],
      color: 'a08f7a',
      slot: 'wall',
      near: 1
    },
    {
      t: 'turned',
      at: [17.4,0],
      n: 8,
      deg: 22.5,
      layers: [[21.45,2.3939999999999997],[22.5,2.3939999999999997]],
      color: 'b3a48e',
      slot: 'trim',
      near: 1
    },
    {
      t: 'turned',
      at: [17.4,0],
      n: 8,
      deg: 22.5,
      layers: [[22.2,1.554],[27,1.47]],
      color: 'a08f7a',
      slot: 'wall',
      near: 1
    },
    {
      t: 'turned',
      at: [17.4,0],
      n: 8,
      deg: 22.5,
      layers: [[26.85,1.806],[27.450000000000003,1.806],[27.6,0.9660000000000001],[28.95,0.882]],
      color: 'b3a48e',
      slot: 'trim',
      near: 1
    },
    {
      t: 'turned',
      at: [17.4,0],
      n: 8,
      layers: [[28.799999999999997,1.1760000000000002],[29.55,0.8400000000000001],[30,0.084]],
      color: 'e9e7e0',
      slot: 'wall2',
      near: 1
    },
    { t: 'finial', at: [17.4,0], y: 29.9, kind: 'crescent', h: 1.8900000000000001, near: 1 },
    {
      t: 'box',
      at: [17.4,12,1.9530000000000003],
      size: [0.462,7.800000000000001,0.12],
      deg: 0,
      color: '33302c',
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [16.77,0,1.974],
      size: [0.42000000000000004,21.9,0.462],
      deg: 0,
      color: 'b3a48e',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [18.029999999999998,0,1.974],
      size: [0.42000000000000004,21.9,0.462],
      deg: 0,
      color: 'b3a48e',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [19.352999999999998,12,1.1958675993673905e-16],
      size: [0.462,7.800000000000001,0.12],
      deg: -90,
      color: '33302c',
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [19.374,0,0.6300000000000001],
      size: [0.42000000000000004,21.9,0.462],
      deg: -90,
      color: 'b3a48e',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [19.374,0,-0.6299999999999999],
      size: [0.42000000000000004,21.9,0.462],
      deg: -90,
      color: 'b3a48e',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [17.4,12,-1.9530000000000003],
      size: [0.462,7.800000000000001,0.12],
      deg: -180,
      color: '33302c',
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [18.029999999999998,0,-1.974],
      size: [0.42000000000000004,21.9,0.462],
      deg: -180,
      color: 'b3a48e',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [16.77,0,-1.974],
      size: [0.42000000000000004,21.9,0.462],
      deg: -180,
      color: 'b3a48e',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [15.447,12,-3.5876027981021716e-16],
      size: [0.462,7.800000000000001,0.12],
      deg: -270,
      color: '33302c',
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [15.425999999999998,0,-0.6300000000000003],
      size: [0.42000000000000004,21.9,0.462],
      deg: -270,
      color: 'b3a48e',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [15.425999999999998,0,0.6299999999999997],
      size: [0.42000000000000004,21.9,0.462],
      deg: -270,
      color: 'b3a48e',
      slot: 'trim',
      near: 2
    },
    {
      t: 'turned',
      at: [17.8,-3.9],
      n: 4,
      deg: 45,
      layers: [[0,1.35],[16.875,1.215],[17.1,0.945],[20.925,0.81],[22.5,0.054000000000000006]],
      color: 'a08f7a',
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [17.8,-3.9],
      n: 8,
      deg: 22.5,
      layers: [[0,1.35],[16.2,1.269]],
      color: 'a08f7a',
      slot: 'wall',
      near: 1
    },
    {
      t: 'turned',
      at: [17.8,-3.9],
      n: 8,
      deg: 22.5,
      layers: [[16.0875,1.539],[16.875,1.539]],
      color: 'b3a48e',
      slot: 'trim',
      near: 1
    },
    {
      t: 'turned',
      at: [17.8,-3.9],
      n: 8,
      deg: 22.5,
      layers: [[16.65,0.999],[20.25,0.945]],
      color: 'a08f7a',
      slot: 'wall',
      near: 1
    },
    {
      t: 'turned',
      at: [17.8,-3.9],
      n: 8,
      deg: 22.5,
      layers: [[20.1375,1.161],[20.587500000000002,1.161],[20.7,0.6210000000000001],[21.7125,0.5670000000000001]],
      color: 'b3a48e',
      slot: 'trim',
      near: 1
    },
    {
      t: 'turned',
      at: [17.8,-3.9],
      n: 8,
      layers: [[21.599999999999998,0.7560000000000001],[22.1625,0.54],[22.5,0.054000000000000006]],
      color: 'e9e7e0',
      slot: 'wall2',
      near: 1
    },
    { t: 'finial', at: [17.8,-3.9], y: 22.4, kind: 'crescent', h: 1.215, near: 1 },
    {
      t: 'box',
      at: [17.8,9,-2.6445],
      size: [0.29700000000000004,5.8500000000000005,0.12],
      deg: 0,
      color: '33302c',
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [17.395,0,-2.6310000000000002],
      size: [0.27,16.425,0.29700000000000004],
      deg: 0,
      color: 'b3a48e',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [18.205000000000002,0,-2.6310000000000002],
      size: [0.27,16.425,0.29700000000000004],
      deg: 0,
      color: 'b3a48e',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [19.055500000000002,9,-3.9],
      size: [0.29700000000000004,5.8500000000000005,0.12],
      deg: -90,
      color: '33302c',
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [19.069,0,-3.495],
      size: [0.27,16.425,0.29700000000000004],
      deg: -90,
      color: 'b3a48e',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [19.069,0,-4.305],
      size: [0.27,16.425,0.29700000000000004],
      deg: -90,
      color: 'b3a48e',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [17.8,9,-5.1555],
      size: [0.29700000000000004,5.8500000000000005,0.12],
      deg: -180,
      color: '33302c',
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [18.205000000000002,0,-5.169],
      size: [0.27,16.425,0.29700000000000004],
      deg: -180,
      color: 'b3a48e',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [17.395,0,-5.169],
      size: [0.27,16.425,0.29700000000000004],
      deg: -180,
      color: 'b3a48e',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [16.5445,9,-3.9000000000000004],
      size: [0.29700000000000004,5.8500000000000005,0.12],
      deg: -270,
      color: '33302c',
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [16.531000000000002,0,-4.305000000000001],
      size: [0.27,16.425,0.29700000000000004],
      deg: -270,
      color: 'b3a48e',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [16.531000000000002,0,-3.495],
      size: [0.27,16.425,0.29700000000000004],
      deg: -270,
      color: 'b3a48e',
      slot: 'trim',
      near: 2
    },
    {
      t: 'turned',
      at: [17.8,3.9],
      n: 4,
      deg: 45,
      layers: [[0,1.35],[16.875,1.215],[17.1,0.945],[20.925,0.81],[22.5,0.054000000000000006]],
      color: 'a08f7a',
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [17.8,3.9],
      n: 8,
      deg: 22.5,
      layers: [[0,1.35],[16.2,1.269]],
      color: 'a08f7a',
      slot: 'wall',
      near: 1
    },
    {
      t: 'turned',
      at: [17.8,3.9],
      n: 8,
      deg: 22.5,
      layers: [[16.0875,1.539],[16.875,1.539]],
      color: 'b3a48e',
      slot: 'trim',
      near: 1
    },
    {
      t: 'turned',
      at: [17.8,3.9],
      n: 8,
      deg: 22.5,
      layers: [[16.65,0.999],[20.25,0.945]],
      color: 'a08f7a',
      slot: 'wall',
      near: 1
    },
    {
      t: 'turned',
      at: [17.8,3.9],
      n: 8,
      deg: 22.5,
      layers: [[20.1375,1.161],[20.587500000000002,1.161],[20.7,0.6210000000000001],[21.7125,0.5670000000000001]],
      color: 'b3a48e',
      slot: 'trim',
      near: 1
    },
    {
      t: 'turned',
      at: [17.8,3.9],
      n: 8,
      layers: [[21.599999999999998,0.7560000000000001],[22.1625,0.54],[22.5,0.054000000000000006]],
      color: 'e9e7e0',
      slot: 'wall2',
      near: 1
    },
    { t: 'finial', at: [17.8,3.9], y: 22.4, kind: 'crescent', h: 1.215, near: 1 },
    {
      t: 'box',
      at: [17.8,9,5.1555],
      size: [0.29700000000000004,5.8500000000000005,0.12],
      deg: 0,
      color: '33302c',
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [17.395,0,5.169],
      size: [0.27,16.425,0.29700000000000004],
      deg: 0,
      color: 'b3a48e',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [18.205000000000002,0,5.169],
      size: [0.27,16.425,0.29700000000000004],
      deg: 0,
      color: 'b3a48e',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [19.055500000000002,9,3.9],
      size: [0.29700000000000004,5.8500000000000005,0.12],
      deg: -90,
      color: '33302c',
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [19.069,0,4.305],
      size: [0.27,16.425,0.29700000000000004],
      deg: -90,
      color: 'b3a48e',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [19.069,0,3.495],
      size: [0.27,16.425,0.29700000000000004],
      deg: -90,
      color: 'b3a48e',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [17.8,9,2.6445],
      size: [0.29700000000000004,5.8500000000000005,0.12],
      deg: -180,
      color: '33302c',
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [18.205000000000002,0,2.6310000000000002],
      size: [0.27,16.425,0.29700000000000004],
      deg: -180,
      color: 'b3a48e',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [17.395,0,2.6310000000000002],
      size: [0.27,16.425,0.29700000000000004],
      deg: -180,
      color: 'b3a48e',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [16.5445,9,3.8999999999999995],
      size: [0.29700000000000004,5.8500000000000005,0.12],
      deg: -270,
      color: '33302c',
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [16.531000000000002,0,3.494999999999999],
      size: [0.27,16.425,0.29700000000000004],
      deg: -270,
      color: 'b3a48e',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [16.531000000000002,0,4.305],
      size: [0.27,16.425,0.29700000000000004],
      deg: -270,
      color: 'b3a48e',
      slot: 'trim',
      near: 2
    },
    { t: 'portal', mass: 0, edge: 1, w: 12, h: 9.4, d: 2.4, rise: 0.8, doorW: 4.2, doorH: 6.4 },
    {
      t: 'turned',
      at: [15,-17.5],
      n: 4,
      deg: 45,
      layers: [[0,1.45],[15,1.305],[15.2,1.015],[18.6,0.87],[20,0.057999999999999996]],
      color: 'a08f7a',
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [15,-17.5],
      n: 8,
      deg: 22.5,
      layers: [[0,1.45],[14.399999999999999,1.363]],
      color: 'a08f7a',
      slot: 'wall',
      near: 1
    },
    {
      t: 'turned',
      at: [15,-17.5],
      n: 8,
      deg: 22.5,
      layers: [[14.299999999999999,1.6529999999999998],[15,1.6529999999999998]],
      color: 'b3a48e',
      slot: 'trim',
      near: 1
    },
    {
      t: 'turned',
      at: [15,-17.5],
      n: 8,
      deg: 22.5,
      layers: [[14.8,1.073],[18,1.015]],
      color: 'a08f7a',
      slot: 'wall',
      near: 1
    },
    {
      t: 'turned',
      at: [15,-17.5],
      n: 8,
      deg: 22.5,
      layers: [[17.9,1.2469999999999999],[18.3,1.2469999999999999],[18.400000000000002,0.667],[19.3,0.609]],
      color: 'b3a48e',
      slot: 'trim',
      near: 1
    },
    {
      t: 'turned',
      at: [15,-17.5],
      n: 8,
      layers: [[19.2,0.812],[19.7,0.58],[20,0.057999999999999996]],
      color: 'e9e7e0',
      slot: 'wall2',
      near: 1
    },
    { t: 'finial', at: [15,-17.5], y: 19.9, kind: 'crescent', h: 1.305, near: 1 },
    { t: 'box', at: [15,8,-16.1515], size: [0.319,5.2,0.12], deg: 0, color: '33302c', slot: 'trim', near: 1 },
    { t: 'box', at: [14.565,0,-16.137], size: [0.29,14.6,0.319], deg: 0, color: 'b3a48e', slot: 'trim', near: 2 },
    { t: 'box', at: [15.435,0,-16.137], size: [0.29,14.6,0.319], deg: 0, color: 'b3a48e', slot: 'trim', near: 2 },
    { t: 'box', at: [16.3485,8,-17.5], size: [0.319,5.2,0.12], deg: -90, color: '33302c', slot: 'trim', near: 1 },
    { t: 'box', at: [16.363,0,-17.065], size: [0.29,14.6,0.319], deg: -90, color: 'b3a48e', slot: 'trim', near: 2 },
    { t: 'box', at: [16.363,0,-17.935], size: [0.29,14.6,0.319], deg: -90, color: 'b3a48e', slot: 'trim', near: 2 },
    { t: 'box', at: [15,8,-18.8485], size: [0.319,5.2,0.12], deg: -180, color: '33302c', slot: 'trim', near: 1 },
    { t: 'box', at: [15.435,0,-18.863], size: [0.29,14.6,0.319], deg: -180, color: 'b3a48e', slot: 'trim', near: 2 },
    { t: 'box', at: [14.565,0,-18.863], size: [0.29,14.6,0.319], deg: -180, color: 'b3a48e', slot: 'trim', near: 2 },
    { t: 'box', at: [13.6515,8,-17.5], size: [0.319,5.2,0.12], deg: -270, color: '33302c', slot: 'trim', near: 1 },
    { t: 'box', at: [13.637,0,-17.935], size: [0.29,14.6,0.319], deg: -270, color: 'b3a48e', slot: 'trim', near: 2 },
    { t: 'box', at: [13.637,0,-17.065], size: [0.29,14.6,0.319], deg: -270, color: 'b3a48e', slot: 'trim', near: 2 },
    {
      t: 'turned',
      at: [15,17.5],
      n: 4,
      deg: 45,
      layers: [[0,1.45],[15,1.305],[15.2,1.015],[18.6,0.87],[20,0.057999999999999996]],
      color: 'a08f7a',
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [15,17.5],
      n: 8,
      deg: 22.5,
      layers: [[0,1.45],[14.399999999999999,1.363]],
      color: 'a08f7a',
      slot: 'wall',
      near: 1
    },
    {
      t: 'turned',
      at: [15,17.5],
      n: 8,
      deg: 22.5,
      layers: [[14.299999999999999,1.6529999999999998],[15,1.6529999999999998]],
      color: 'b3a48e',
      slot: 'trim',
      near: 1
    },
    {
      t: 'turned',
      at: [15,17.5],
      n: 8,
      deg: 22.5,
      layers: [[14.8,1.073],[18,1.015]],
      color: 'a08f7a',
      slot: 'wall',
      near: 1
    },
    {
      t: 'turned',
      at: [15,17.5],
      n: 8,
      deg: 22.5,
      layers: [[17.9,1.2469999999999999],[18.3,1.2469999999999999],[18.400000000000002,0.667],[19.3,0.609]],
      color: 'b3a48e',
      slot: 'trim',
      near: 1
    },
    {
      t: 'turned',
      at: [15,17.5],
      n: 8,
      layers: [[19.2,0.812],[19.7,0.58],[20,0.057999999999999996]],
      color: 'e9e7e0',
      slot: 'wall2',
      near: 1
    },
    { t: 'finial', at: [15,17.5], y: 19.9, kind: 'crescent', h: 1.305, near: 1 },
    { t: 'box', at: [15,8,18.8485], size: [0.319,5.2,0.12], deg: 0, color: '33302c', slot: 'trim', near: 1 },
    { t: 'box', at: [14.565,0,18.863], size: [0.29,14.6,0.319], deg: 0, color: 'b3a48e', slot: 'trim', near: 2 },
    { t: 'box', at: [15.435,0,18.863], size: [0.29,14.6,0.319], deg: 0, color: 'b3a48e', slot: 'trim', near: 2 },
    { t: 'box', at: [16.3485,8,17.5], size: [0.319,5.2,0.12], deg: -90, color: '33302c', slot: 'trim', near: 1 },
    { t: 'box', at: [16.363,0,17.935], size: [0.29,14.6,0.319], deg: -90, color: 'b3a48e', slot: 'trim', near: 2 },
    { t: 'box', at: [16.363,0,17.065], size: [0.29,14.6,0.319], deg: -90, color: 'b3a48e', slot: 'trim', near: 2 },
    { t: 'box', at: [15,8,16.1515], size: [0.319,5.2,0.12], deg: -180, color: '33302c', slot: 'trim', near: 1 },
    { t: 'box', at: [15.435,0,16.137], size: [0.29,14.6,0.319], deg: -180, color: 'b3a48e', slot: 'trim', near: 2 },
    { t: 'box', at: [14.565,0,16.137], size: [0.29,14.6,0.319], deg: -180, color: 'b3a48e', slot: 'trim', near: 2 },
    { t: 'box', at: [13.6515,8,17.5], size: [0.319,5.2,0.12], deg: -270, color: '33302c', slot: 'trim', near: 1 },
    { t: 'box', at: [13.637,0,17.065], size: [0.29,14.6,0.319], deg: -270, color: 'b3a48e', slot: 'trim', near: 2 },
    { t: 'box', at: [13.637,0,17.935], size: [0.29,14.6,0.319], deg: -270, color: 'b3a48e', slot: 'trim', near: 2 },
    {
      t: 'turned',
      at: [-15.5,-17.5],
      n: 4,
      deg: 45,
      layers: [[0,1.45],[15,1.305],[15.2,1.015],[18.6,0.87],[20,0.057999999999999996]],
      color: 'a08f7a',
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [-15.5,-17.5],
      n: 8,
      deg: 22.5,
      layers: [[0,1.45],[14.399999999999999,1.363]],
      color: 'a08f7a',
      slot: 'wall',
      near: 1
    },
    {
      t: 'turned',
      at: [-15.5,-17.5],
      n: 8,
      deg: 22.5,
      layers: [[14.299999999999999,1.6529999999999998],[15,1.6529999999999998]],
      color: 'b3a48e',
      slot: 'trim',
      near: 1
    },
    {
      t: 'turned',
      at: [-15.5,-17.5],
      n: 8,
      deg: 22.5,
      layers: [[14.8,1.073],[18,1.015]],
      color: 'a08f7a',
      slot: 'wall',
      near: 1
    },
    {
      t: 'turned',
      at: [-15.5,-17.5],
      n: 8,
      deg: 22.5,
      layers: [[17.9,1.2469999999999999],[18.3,1.2469999999999999],[18.400000000000002,0.667],[19.3,0.609]],
      color: 'b3a48e',
      slot: 'trim',
      near: 1
    },
    {
      t: 'turned',
      at: [-15.5,-17.5],
      n: 8,
      layers: [[19.2,0.812],[19.7,0.58],[20,0.057999999999999996]],
      color: 'e9e7e0',
      slot: 'wall2',
      near: 1
    },
    { t: 'finial', at: [-15.5,-17.5], y: 19.9, kind: 'crescent', h: 1.305, near: 1 },
    { t: 'box', at: [-15.5,8,-16.1515], size: [0.319,5.2,0.12], deg: 0, color: '33302c', slot: 'trim', near: 1 },
    { t: 'box', at: [-15.935,0,-16.137], size: [0.29,14.6,0.319], deg: 0, color: 'b3a48e', slot: 'trim', near: 2 },
    { t: 'box', at: [-15.065,0,-16.137], size: [0.29,14.6,0.319], deg: 0, color: 'b3a48e', slot: 'trim', near: 2 },
    { t: 'box', at: [-14.1515,8,-17.5], size: [0.319,5.2,0.12], deg: -90, color: '33302c', slot: 'trim', near: 1 },
    { t: 'box', at: [-14.137,0,-17.065], size: [0.29,14.6,0.319], deg: -90, color: 'b3a48e', slot: 'trim', near: 2 },
    { t: 'box', at: [-14.137,0,-17.935], size: [0.29,14.6,0.319], deg: -90, color: 'b3a48e', slot: 'trim', near: 2 },
    { t: 'box', at: [-15.5,8,-18.8485], size: [0.319,5.2,0.12], deg: -180, color: '33302c', slot: 'trim', near: 1 },
    { t: 'box', at: [-15.065,0,-18.863], size: [0.29,14.6,0.319], deg: -180, color: 'b3a48e', slot: 'trim', near: 2 },
    { t: 'box', at: [-15.935,0,-18.863], size: [0.29,14.6,0.319], deg: -180, color: 'b3a48e', slot: 'trim', near: 2 },
    { t: 'box', at: [-16.8485,8,-17.5], size: [0.319,5.2,0.12], deg: -270, color: '33302c', slot: 'trim', near: 1 },
    { t: 'box', at: [-16.863,0,-17.935], size: [0.29,14.6,0.319], deg: -270, color: 'b3a48e', slot: 'trim', near: 2 },
    { t: 'box', at: [-16.863,0,-17.065], size: [0.29,14.6,0.319], deg: -270, color: 'b3a48e', slot: 'trim', near: 2 },
    {
      t: 'turned',
      at: [-15.5,17.5],
      n: 4,
      deg: 45,
      layers: [[0,1.45],[15,1.305],[15.2,1.015],[18.6,0.87],[20,0.057999999999999996]],
      color: 'a08f7a',
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [-15.5,17.5],
      n: 8,
      deg: 22.5,
      layers: [[0,1.45],[14.399999999999999,1.363]],
      color: 'a08f7a',
      slot: 'wall',
      near: 1
    },
    {
      t: 'turned',
      at: [-15.5,17.5],
      n: 8,
      deg: 22.5,
      layers: [[14.299999999999999,1.6529999999999998],[15,1.6529999999999998]],
      color: 'b3a48e',
      slot: 'trim',
      near: 1
    },
    {
      t: 'turned',
      at: [-15.5,17.5],
      n: 8,
      deg: 22.5,
      layers: [[14.8,1.073],[18,1.015]],
      color: 'a08f7a',
      slot: 'wall',
      near: 1
    },
    {
      t: 'turned',
      at: [-15.5,17.5],
      n: 8,
      deg: 22.5,
      layers: [[17.9,1.2469999999999999],[18.3,1.2469999999999999],[18.400000000000002,0.667],[19.3,0.609]],
      color: 'b3a48e',
      slot: 'trim',
      near: 1
    },
    {
      t: 'turned',
      at: [-15.5,17.5],
      n: 8,
      layers: [[19.2,0.812],[19.7,0.58],[20,0.057999999999999996]],
      color: 'e9e7e0',
      slot: 'wall2',
      near: 1
    },
    { t: 'finial', at: [-15.5,17.5], y: 19.9, kind: 'crescent', h: 1.305, near: 1 },
    { t: 'box', at: [-15.5,8,18.8485], size: [0.319,5.2,0.12], deg: 0, color: '33302c', slot: 'trim', near: 1 },
    { t: 'box', at: [-15.935,0,18.863], size: [0.29,14.6,0.319], deg: 0, color: 'b3a48e', slot: 'trim', near: 2 },
    { t: 'box', at: [-15.065,0,18.863], size: [0.29,14.6,0.319], deg: 0, color: 'b3a48e', slot: 'trim', near: 2 },
    { t: 'box', at: [-14.1515,8,17.5], size: [0.319,5.2,0.12], deg: -90, color: '33302c', slot: 'trim', near: 1 },
    { t: 'box', at: [-14.137,0,17.935], size: [0.29,14.6,0.319], deg: -90, color: 'b3a48e', slot: 'trim', near: 2 },
    { t: 'box', at: [-14.137,0,17.065], size: [0.29,14.6,0.319], deg: -90, color: 'b3a48e', slot: 'trim', near: 2 },
    { t: 'box', at: [-15.5,8,16.1515], size: [0.319,5.2,0.12], deg: -180, color: '33302c', slot: 'trim', near: 1 },
    { t: 'box', at: [-15.065,0,16.137], size: [0.29,14.6,0.319], deg: -180, color: 'b3a48e', slot: 'trim', near: 2 },
    { t: 'box', at: [-15.935,0,16.137], size: [0.29,14.6,0.319], deg: -180, color: 'b3a48e', slot: 'trim', near: 2 },
    { t: 'box', at: [-16.8485,8,17.5], size: [0.319,5.2,0.12], deg: -270, color: '33302c', slot: 'trim', near: 1 },
    { t: 'box', at: [-16.863,0,17.065], size: [0.29,14.6,0.319], deg: -270, color: 'b3a48e', slot: 'trim', near: 2 },
    { t: 'box', at: [-16.863,0,17.935], size: [0.29,14.6,0.319], deg: -270, color: 'b3a48e', slot: 'trim', near: 2 },
    {
      t: 'turned',
      at: [11,-10.5],
      n: 6,
      layers: [[7.6,3.5],[12.149999999999999,3.5],[14.95,2.1],[15.825,0.17500000000000002]],
      color: 'e9e7e0',
      slot: 'wall2',
      far: 0
    },
    {
      t: 'turned',
      at: [11,-10.5],
      n: 8,
      deg: 22.5,
      layers: [[7.6,3.5],[11.975,3.5]],
      color: 'a08f7a',
      slot: 'wall',
      near: 1
    },
    {
      t: 'turned',
      at: [11,-10.5],
      n: 8,
      deg: 22.5,
      layers: [[11.8,4.0249999999999995],[12.325,4.0249999999999995]],
      color: 'b3a48e',
      slot: 'trim',
      near: 1
    },
    {
      t: 'turned',
      at: [11,-10.5],
      n: 12,
      layers: [[12.149999999999999,3.3249999999999997],[13.55,3.15],[14.774999999999999,2.31],[15.475,1.1900000000000002],[15.825,0.105]],
      color: 'e9e7e0',
      slot: 'wall2',
      near: 1
    },
    { t: 'finial', at: [11,-10.5], y: 15.649999999999999, kind: 'crescent', h: 2.4499999999999997, near: 1 },
    {
      t: 'box',
      at: [11,7.8999999999999995,-7.244999999999999],
      size: [1.47,2.8000000000000003,0.12],
      deg: 0,
      color: '2f3236',
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [14.255,7.8999999999999995,-10.5],
      size: [1.47,2.8000000000000003,0.12],
      deg: -90,
      color: '2f3236',
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [11,7.8999999999999995,-13.755],
      size: [1.47,2.8000000000000003,0.12],
      deg: -180,
      color: '2f3236',
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [7.744999999999999,7.8999999999999995,-10.5],
      size: [1.47,2.8000000000000003,0.12],
      deg: -270,
      color: '2f3236',
      slot: 'trim',
      near: 1
    },
    {
      t: 'turned',
      at: [11,10.5],
      n: 6,
      layers: [[7.6,3.5],[12.149999999999999,3.5],[14.95,2.1],[15.825,0.17500000000000002]],
      color: 'e9e7e0',
      slot: 'wall2',
      far: 0
    },
    {
      t: 'turned',
      at: [11,10.5],
      n: 8,
      deg: 22.5,
      layers: [[7.6,3.5],[11.975,3.5]],
      color: 'a08f7a',
      slot: 'wall',
      near: 1
    },
    {
      t: 'turned',
      at: [11,10.5],
      n: 8,
      deg: 22.5,
      layers: [[11.8,4.0249999999999995],[12.325,4.0249999999999995]],
      color: 'b3a48e',
      slot: 'trim',
      near: 1
    },
    {
      t: 'turned',
      at: [11,10.5],
      n: 12,
      layers: [[12.149999999999999,3.3249999999999997],[13.55,3.15],[14.774999999999999,2.31],[15.475,1.1900000000000002],[15.825,0.105]],
      color: 'e9e7e0',
      slot: 'wall2',
      near: 1
    },
    { t: 'finial', at: [11,10.5], y: 15.649999999999999, kind: 'crescent', h: 2.4499999999999997, near: 1 },
    {
      t: 'box',
      at: [11,7.8999999999999995,13.755],
      size: [1.47,2.8000000000000003,0.12],
      deg: 0,
      color: '2f3236',
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [14.255,7.8999999999999995,10.5],
      size: [1.47,2.8000000000000003,0.12],
      deg: -90,
      color: '2f3236',
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [11,7.8999999999999995,7.244999999999999],
      size: [1.47,2.8000000000000003,0.12],
      deg: -180,
      color: '2f3236',
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [7.744999999999999,7.8999999999999995,10.5],
      size: [1.47,2.8000000000000003,0.12],
      deg: -270,
      color: '2f3236',
      slot: 'trim',
      near: 1
    },
    {
      t: 'turned',
      at: [-12,-10.5],
      n: 6,
      layers: [[7.6,3.5],[12.149999999999999,3.5],[14.95,2.1],[15.825,0.17500000000000002]],
      color: 'e9e7e0',
      slot: 'wall2',
      far: 0
    },
    {
      t: 'turned',
      at: [-12,-10.5],
      n: 8,
      deg: 22.5,
      layers: [[7.6,3.5],[11.975,3.5]],
      color: 'a08f7a',
      slot: 'wall',
      near: 1
    },
    {
      t: 'turned',
      at: [-12,-10.5],
      n: 8,
      deg: 22.5,
      layers: [[11.8,4.0249999999999995],[12.325,4.0249999999999995]],
      color: 'b3a48e',
      slot: 'trim',
      near: 1
    },
    {
      t: 'turned',
      at: [-12,-10.5],
      n: 12,
      layers: [[12.149999999999999,3.3249999999999997],[13.55,3.15],[14.774999999999999,2.31],[15.475,1.1900000000000002],[15.825,0.105]],
      color: 'e9e7e0',
      slot: 'wall2',
      near: 1
    },
    { t: 'finial', at: [-12,-10.5], y: 15.649999999999999, kind: 'crescent', h: 2.4499999999999997, near: 1 },
    {
      t: 'box',
      at: [-12,7.8999999999999995,-7.244999999999999],
      size: [1.47,2.8000000000000003,0.12],
      deg: 0,
      color: '2f3236',
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [-8.745,7.8999999999999995,-10.5],
      size: [1.47,2.8000000000000003,0.12],
      deg: -90,
      color: '2f3236',
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [-12,7.8999999999999995,-13.755],
      size: [1.47,2.8000000000000003,0.12],
      deg: -180,
      color: '2f3236',
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [-15.255,7.8999999999999995,-10.5],
      size: [1.47,2.8000000000000003,0.12],
      deg: -270,
      color: '2f3236',
      slot: 'trim',
      near: 1
    },
    {
      t: 'turned',
      at: [-12,10.5],
      n: 6,
      layers: [[7.6,3.5],[12.149999999999999,3.5],[14.95,2.1],[15.825,0.17500000000000002]],
      color: 'e9e7e0',
      slot: 'wall2',
      far: 0
    },
    {
      t: 'turned',
      at: [-12,10.5],
      n: 8,
      deg: 22.5,
      layers: [[7.6,3.5],[11.975,3.5]],
      color: 'a08f7a',
      slot: 'wall',
      near: 1
    },
    {
      t: 'turned',
      at: [-12,10.5],
      n: 8,
      deg: 22.5,
      layers: [[11.8,4.0249999999999995],[12.325,4.0249999999999995]],
      color: 'b3a48e',
      slot: 'trim',
      near: 1
    },
    {
      t: 'turned',
      at: [-12,10.5],
      n: 12,
      layers: [[12.149999999999999,3.3249999999999997],[13.55,3.15],[14.774999999999999,2.31],[15.475,1.1900000000000002],[15.825,0.105]],
      color: 'e9e7e0',
      slot: 'wall2',
      near: 1
    },
    { t: 'finial', at: [-12,10.5], y: 15.649999999999999, kind: 'crescent', h: 2.4499999999999997, near: 1 },
    {
      t: 'box',
      at: [-12,7.8999999999999995,13.755],
      size: [1.47,2.8000000000000003,0.12],
      deg: 0,
      color: '2f3236',
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [-8.745,7.8999999999999995,10.5],
      size: [1.47,2.8000000000000003,0.12],
      deg: -90,
      color: '2f3236',
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [-12,7.8999999999999995,7.244999999999999],
      size: [1.47,2.8000000000000003,0.12],
      deg: -180,
      color: '2f3236',
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [-15.255,7.8999999999999995,10.5],
      size: [1.47,2.8000000000000003,0.12],
      deg: -270,
      color: '2f3236',
      slot: 'trim',
      near: 1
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
