// Calke Abbey: Calke Abbey in Derbyshire: a three-storey baroque country house of weathered grey-brown stone, with projecting end pavilions between giant pilasters, a pedimented centre on four columns, a porch below them, a balustraded roofline and brick chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'calke_abbey',
  title: 'Calke Abbey',
  anchor: [-1.45597708,52.79976349],
  heading: 72.646,
  description: 'Calke Abbey in Derbyshire: a three-storey baroque country house of weathered grey-brown stone, with projecting end pavilions between giant pilasters, a pedimented centre on four columns, a porch below them, a balustraded roofline and brick chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 1,
  tone: { wall: 'a8997c', trim: 'b8a98a', roof: '5d6068', base: '8a7d66', glass: '39464e', door: '2c2420' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [18.7,0,13.399999999999999,18,0] },
      h: 13.6,
      floors: [4.2,5,4.4],
      face: {
        style: 'georgian',
        w: 1.5,
        h: 0.66,
        sillAt: 0.17,
        lights: [3,5],
        surround: 'lintel',
        frame: 'eeebe2',
        trim: 'a89a7c',
        edge: 0.9,
        bay: 3.8
      },
      faces: {
        "1": {
          style: 'georgian',
          w: 1.5,
          h: 0.66,
          sillAt: 0.17,
          lights: [3,5],
          surround: 'lintel',
          frame: 'eeebe2',
          trim: 'a89a7c',
          edge: 0.9,
          n: 7
        },
        "3": 'blank'
      },
      base: { h: 0.8, out: 0.12 },
      courses: true,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [19.5,15.45,15,12.899999999999999,0] },
      h: 13.6,
      floors: [4.2,5,4.4],
      face: {
        style: 'georgian',
        w: 1.5,
        h: 0.66,
        sillAt: 0.17,
        lights: [3,5],
        surround: 'lintel',
        frame: 'eeebe2',
        trim: 'a89a7c',
        edge: 0.9,
        bay: 3.8
      },
      faces: {
        "1": {
          style: 'georgian',
          w: 1.5,
          h: 0.66,
          sillAt: 0.17,
          lights: [3,5],
          surround: 'lintel',
          frame: 'eeebe2',
          trim: 'a89a7c',
          edge: 0.9,
          n: 3
        },
        "3": 'blank'
      },
      base: { h: 0.8, out: 0.12 },
      courses: true,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [19.7,-16.1,15.399999999999999,14.2,0] },
      h: 13.6,
      floors: [4.2,5,4.4],
      face: {
        style: 'georgian',
        w: 1.5,
        h: 0.66,
        sillAt: 0.17,
        lights: [3,5],
        surround: 'lintel',
        frame: 'eeebe2',
        trim: 'a89a7c',
        edge: 0.9,
        bay: 3.8
      },
      faces: {
        "1": {
          style: 'georgian',
          w: 1.5,
          h: 0.66,
          sillAt: 0.17,
          lights: [3,5],
          surround: 'lintel',
          frame: 'eeebe2',
          trim: 'a89a7c',
          edge: 0.9,
          n: 3
        },
        "3": 'blank'
      },
      base: { h: 0.8, out: 0.12 },
      courses: true,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [-2.5,6,29,12,0] },
      h: 11.6,
      floors: 3,
      face: {
        style: 'georgian',
        w: 1.5,
        h: 0.66,
        sillAt: 0.17,
        lights: [3,5],
        surround: 'lintel',
        frame: 'eeebe2',
        trim: 'a89a7c',
        edge: 0.9,
        bay: 3.8
      },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 26, over: 0.3 }
    },
    {
      of: { rect: [-2.5,-14.2,29,10.2,0] },
      h: 11.6,
      floors: 3,
      face: {
        style: 'georgian',
        w: 1.5,
        h: 0.66,
        sillAt: 0.17,
        lights: [3,5],
        surround: 'lintel',
        frame: 'eeebe2',
        trim: 'a89a7c',
        edge: 0.9,
        bay: 3.8
      },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 26, over: 0.3 }
    },
    {
      of: { rect: [-13,-4.5,8,9.2,0] },
      y: 0.02,
      h: 11.55,
      floors: 3,
      face: {
        style: 'georgian',
        w: 1.5,
        h: 0.66,
        sillAt: 0.17,
        lights: [3,5],
        surround: 'lintel',
        frame: 'eeebe2',
        trim: 'a89a7c',
        edge: 0.9,
        bay: 3.8
      },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 26, over: 0.2 }
    },
    {
      of: { rect: [7.5,-4.5,9,9.2,0] },
      y: 0.02,
      h: 11.55,
      floors: 3,
      face: {
        style: 'georgian',
        w: 1.5,
        h: 0.66,
        sillAt: 0.17,
        lights: [3,5],
        surround: 'lintel',
        frame: 'eeebe2',
        trim: 'a89a7c',
        edge: 0.9,
        bay: 3.8
      },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 26, over: 0.2 }
    },
    {
      of: { rect: [-10.4,17.3,13.4,11.2,0] },
      y: 0.02,
      h: 8.4,
      floors: 2,
      face: {
        style: 'georgian',
        w: 1.5,
        h: 0.66,
        sillAt: 0.17,
        lights: [3,5],
        surround: 'lintel',
        frame: 'eeebe2',
        trim: 'a89a7c',
        edge: 0.9,
        bay: 3.8
      },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.3 }
    },
    {
      of: { rect: [-22,5.2,11,4.7,0] },
      y: 0.02,
      h: 7,
      floors: 2,
      face: {
        style: 'georgian',
        w: 1.5,
        h: 0.66,
        sillAt: 0.17,
        lights: [3,5],
        surround: 'lintel',
        frame: 'eeebe2',
        trim: 'a89a7c',
        edge: 0.9,
        bay: 3.8
      },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 1,
      w: 10.4,
      depth: 0.75,
      h: 9.3,
      y: 4.3,
      n: 4,
      r: 0.46,
      order: 'ionic',
      ped: 2.5,
      open: 0.4
    },
    { t: 'portico', mass: 0, edge: 1, w: 11, depth: 1.7, h: 4.2, n: 6, r: 0.34, order: 'doric', ped: 0 },
    { t: 'door', mass: 0, edge: 1, w: 1.8, h: 3 },
    { t: 'relief', mass: 1, edge: 1, x: 0.55, w: 0.95, y: 0.8, h: 12.6, d: 0.24, slot: 'trim' },
    { t: 'relief', mass: 1, edge: 1, x: 12.35, w: 0.95, y: 0.8, h: 12.6, d: 0.24, slot: 'trim' },
    { t: 'relief', mass: 2, edge: 1, x: 0.55, w: 0.95, y: 0.8, h: 12.6, d: 0.24, slot: 'trim' },
    { t: 'relief', mass: 2, edge: 1, x: 13.5, w: 0.95, y: 0.8, h: 12.6, d: 0.24, slot: 'trim' },
    { t: 'balustrade', mass: 0, edges: [1], kind: 'stone', y: 14.1, d: -0.15 },
    { t: 'balustrade', mass: 1, edges: [1], kind: 'stone', y: 14.1, d: -0.15 },
    { t: 'balustrade', mass: 2, edges: [1], kind: 'stone', y: 14.1, d: -0.15 },
    { t: 'balustrade', mass: 1, edges: [0], kind: 'stone', y: 14.1, d: -0.15 },
    { t: 'balustrade', mass: 2, edges: [2], kind: 'stone', y: 14.1, d: -0.15 },
    {
      t: 'chimneys',
      at: [[18,-5.5,17.6,1.4,1.4],[16,-2.8,17,2,1],[18,6,17.6,1.4,1.4],[17,13,17,1.8,1],[17,-17,17,1.8,1],[-3,6,16,1.6,1]],
      pots: true,
      color: '93583f'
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
