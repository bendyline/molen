// Thackray Museum of Medicine: The Thackray Museum of Medicine in the former Leeds workhouse beside St James’s Hospital: a very long three-storey red brick front with stone dressings, curved Dutch gables, and a central tower block carrying two domed turrets over an arched entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'thackray_museum_of_medicine',
  title: 'Thackray Museum of Medicine',
  anchor: [-1.51850908,53.80817236],
  heading: -50.332,
  description: 'The Thackray Museum of Medicine in the former Leeds workhouse beside St James’s Hospital: a very long three-storey red brick front with stone dressings, curved Dutch gables, and a central tower block carrying two domed turrets over an arched entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 8,
  ground: false,
  tone: { wall: '96503e', roof: '555a62', base: '8a7664', trim: 'c0ae90', glass: '35424c', door: '7a2a24' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: { rect: [-0.6499999999999986,-2.6499999999999995,105.7,15.1,0] },
      h: 12.4,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.25,
        h: 0.58,
        sillAt: 0.22,
        surround: 'flat',
        trim: 'c0ae90',
        frame: 'e4e0d6',
        lights: [2,3],
        edge: 1,
        rows: {
          "2": {
            style: 'georgian',
            bay: 3,
            w: 1.25,
            h: 0.58,
            sillAt: 0.22,
            surround: 'lintel',
            trim: 'c0ae90',
            frame: 'e4e0d6',
            lights: [2,3],
            edge: 1,
            head: 'segment'
          }
        }
      },
      courses: true,
      base: { h: 0.8, out: 0.08 },
      cornice: 'simple',
      corniceColor: 'c0ae90',
      roof: { type: 'gable', pitch: 34, over: 0.2, dir: 0, gableColor: '96503e' }
    },
    {
      of: { rect: [-30.9,3.175,5.799999999999997,10.35,0] },
      h: 12.6,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 2.2,
        w: 1.2,
        h: 0.58,
        sillAt: 0.22,
        surround: 'flat',
        trim: 'c0ae90',
        frame: 'e4e0d6',
        lights: [2,3],
        edge: 0.6
      },
      faces: { "2": 'blank' },
      courses: true,
      base: { h: 0.8, out: 0.09 },
      cornice: 'simple',
      corniceColor: 'c0ae90',
      roof: { type: 'gable', pitch: 40, over: 0.05, dir: 90, gableColor: '96503e', verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [32.1,3.1500000000000004,6.599999999999998,10.3,0] },
      h: 12.6,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 2.2,
        w: 1.2,
        h: 0.58,
        sillAt: 0.22,
        surround: 'flat',
        trim: 'c0ae90',
        frame: 'e4e0d6',
        lights: [2,3],
        edge: 0.6
      },
      faces: { "2": 'blank' },
      courses: true,
      base: { h: 0.8, out: 0.09 },
      cornice: 'simple',
      corniceColor: 'c0ae90',
      roof: { type: 'gable', pitch: 40, over: 0.05, dir: 90, gableColor: '96503e', verge: 'coped' },
      y: 0.028
    },
    {
      of: { rect: [-53.1,1.65,8.200000000000003,7.3,0] },
      h: 12.6,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 2.2,
        w: 1.2,
        h: 0.58,
        sillAt: 0.22,
        surround: 'flat',
        trim: 'c0ae90',
        frame: 'e4e0d6',
        lights: [2,3],
        edge: 0.6
      },
      faces: { "2": 'blank' },
      courses: true,
      base: { h: 0.8, out: 0.09 },
      cornice: 'simple',
      corniceColor: 'c0ae90',
      roof: { type: 'gable', pitch: 40, over: 0.05, dir: 90, gableColor: '96503e', verge: 'coped' },
      y: 0.036000000000000004
    },
    {
      of: { rect: [52.8,1.5,7.600000000000001,7,0] },
      h: 12.6,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 2.2,
        w: 1.2,
        h: 0.58,
        sillAt: 0.22,
        surround: 'flat',
        trim: 'c0ae90',
        frame: 'e4e0d6',
        lights: [2,3],
        edge: 0.6
      },
      faces: { "2": 'blank' },
      courses: true,
      base: { h: 0.8, out: 0.09 },
      cornice: 'simple',
      corniceColor: 'c0ae90',
      roof: { type: 'gable', pitch: 40, over: 0.05, dir: 90, gableColor: '96503e', verge: 'coped' },
      y: 0.044
    },
    {
      of: { rect: [-18.3,2.2,6.600000000000001,8.4,0] },
      h: 12.6,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 2.2,
        w: 1.2,
        h: 0.58,
        sillAt: 0.22,
        surround: 'flat',
        trim: 'c0ae90',
        frame: 'e4e0d6',
        lights: [2,3],
        edge: 0.6
      },
      faces: { "2": 'blank' },
      courses: true,
      base: { h: 0.8, out: 0.09 },
      cornice: 'simple',
      corniceColor: 'c0ae90',
      roof: { type: 'gable', pitch: 40, over: 0.05, dir: 90, gableColor: '96503e', verge: 'coped' },
      y: 0.052000000000000005
    },
    {
      of: { rect: [20.7,2.2,6.600000000000001,8.4,0] },
      h: 12.6,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 2.2,
        w: 1.2,
        h: 0.58,
        sillAt: 0.22,
        surround: 'flat',
        trim: 'c0ae90',
        frame: 'e4e0d6',
        lights: [2,3],
        edge: 0.6
      },
      faces: { "2": 'blank' },
      courses: true,
      base: { h: 0.8, out: 0.09 },
      cornice: 'simple',
      corniceColor: 'c0ae90',
      roof: { type: 'gable', pitch: 40, over: 0.05, dir: 90, gableColor: '96503e', verge: 'coped' },
      y: 0.06
    },
    {
      of: { rect: [1.2000000000000002,3.8,19.200000000000003,11.6,0] },
      h: 14,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.25,
        h: 0.58,
        sillAt: 0.22,
        surround: 'flat',
        trim: 'c0ae90',
        frame: 'e4e0d6',
        lights: [2,3],
        edge: 1,
        rows: {
          "2": {
            style: 'georgian',
            bay: 3,
            w: 1.25,
            h: 0.58,
            sillAt: 0.22,
            surround: 'arch',
            trim: 'c0ae90',
            frame: 'e4e0d6',
            lights: [2,3],
            edge: 1,
            head: 'round'
          }
        }
      },
      courses: true,
      base: { h: 0.8, out: 0.09 },
      cornice: 'classical',
      corniceColor: 'c0ae90',
      roof: { type: 'gable', pitch: 36, over: 0.1, dir: 0, gableColor: '96503e' },
      y: 0.08
    },
    {
      of: { rect: [1.2,6.3,9.6,7.799999999999999,0] },
      h: 21.5,
      floors: [4.6,4.6,6,6.3],
      face: {
        style: 'georgian',
        bay: 2.6,
        w: 1.25,
        h: 0.58,
        sillAt: 0.22,
        surround: 'flat',
        trim: 'c0ae90',
        frame: 'e4e0d6',
        lights: [2,3],
        edge: 1,
        rows: {
          "0": 'blank',
          "2": {
            style: 'arched',
            bay: 6,
            w: 3.2,
            h: 0.82,
            head: 'round',
            surround: 'arch',
            trim: 'c0ae90',
            frame: 'e4e0d6',
            lights: [4,5]
          }
        }
      },
      courses: true,
      quoins: 'c0ae90',
      cornice: 'classical',
      corniceColor: 'c0ae90',
      roof: { type: 'flat', parapet: 0.9, coping: 'c0ae90', color: '54565a' },
      y: 0.1
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-2.6,8.6],
      y: 21.5,
      w: 2.6,
      d: 2.6,
      n: 8,
      h: 3.4,
      belfry: { n: 1, w: 0.7, h: 1.9 },
      top: 'ogee',
      topH: 2.6,
      topColor: '6c7880',
      near: 0
    },
    {
      t: 'tower',
      at: [5,8.6],
      y: 21.5,
      w: 2.6,
      d: 2.6,
      n: 8,
      h: 3.4,
      belfry: { n: 1, w: 0.7, h: 1.9 },
      top: 'ogee',
      topH: 2.6,
      topColor: '6c7880',
      near: 0
    },
    { t: 'finial', at: [-2.6,8.6], y: 27.4, kind: 'vane', h: 1.6 },
    { t: 'finial', at: [5,8.6], y: 27.4, kind: 'vane', h: 1.6 },
    {
      t: 'front',
      mass: 8,
      edge: 0,
      shape: [[0,1],[0.14,0.97],[0.24,0.82],[0.3,0.62],[0.55,0.55],[0.64,0.3],[0.7,0.14],[1,0.1],[1,0]],
      w: 4.4,
      h: 2.6,
      thick: 0.4,
      y: 21.5
    },
    { t: 'clock', mass: 8, edge: 0, y: 22.6, r: 0.75 },
    {
      t: 'front',
      mass: 1,
      edge: 0,
      shape: [[0,1],[0.14,0.97],[0.24,0.82],[0.3,0.62],[0.55,0.55],[0.64,0.3],[0.7,0.14],[1,0.1],[1,0]],
      h: 4.2,
      thick: 0.4
    },
    {
      t: 'front',
      mass: 2,
      edge: 0,
      shape: [[0,1],[0.14,0.97],[0.24,0.82],[0.3,0.62],[0.55,0.55],[0.64,0.3],[0.7,0.14],[1,0.1],[1,0]],
      h: 4.2,
      thick: 0.4
    },
    {
      t: 'front',
      mass: 3,
      edge: 0,
      shape: [[0,1],[0.14,0.97],[0.24,0.82],[0.3,0.62],[0.55,0.55],[0.64,0.3],[0.7,0.14],[1,0.1],[1,0]],
      h: 4.2,
      thick: 0.4
    },
    {
      t: 'front',
      mass: 4,
      edge: 0,
      shape: [[0,1],[0.14,0.97],[0.24,0.82],[0.3,0.62],[0.55,0.55],[0.64,0.3],[0.7,0.14],[1,0.1],[1,0]],
      h: 4.2,
      thick: 0.4
    },
    {
      t: 'front',
      mass: 5,
      edge: 0,
      shape: [[0,1],[0.14,0.97],[0.24,0.82],[0.3,0.62],[0.55,0.55],[0.64,0.3],[0.7,0.14],[1,0.1],[1,0]],
      h: 4.2,
      thick: 0.4
    },
    {
      t: 'front',
      mass: 6,
      edge: 0,
      shape: [[0,1],[0.14,0.97],[0.24,0.82],[0.3,0.62],[0.55,0.55],[0.64,0.3],[0.7,0.14],[1,0.1],[1,0]],
      h: 4.2,
      thick: 0.4
    },
    { t: 'door', mass: 8, edge: 0, w: 2.2, h: 3.6, head: 'round', surround: 'arch', color: '7a2a24', steps: 3 },
    { t: 'bay', mass: 7, edge: 0, x: 2.4000000000000004, w: 3, depth: 1, h: 9.4, floors: 2, shape: 'cant' },
    { t: 'bay', mass: 7, edge: 0, x: 16.8, w: 3, depth: 1, h: 9.4, floors: 2, shape: 'cant' },
    {
      t: 'chimneys',
      at: [[-42,-3,19,0.9,1.6],[-14,-3,19,0.9,1.6],[15,-3,19,0.9,1.6],[42,-3,19,0.9,1.6]],
      pots: 3,
      color: '96503e'
    },
    { t: 'turned', at: [34,-6], color: '7a4638', layers: [[12,1.1],[27,0.85],[27.3,1.15],[28.2,1.15],[28.3,0.8]] }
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
