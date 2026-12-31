// Buckfast Abbey: Buckfast Abbey church: a Norman and early Gothic revival church of grey limestone with honey coloured dressings, green copper roofs, pointed corner turrets on its gables and a tall square central tower with arched belfry openings and pinnacles.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'buckfast_abbey',
  title: 'Buckfast Abbey',
  anchor: [-3.77562195,50.4929698],
  heading: 77.00538321,
  description: 'Buckfast Abbey church: a Norman and early Gothic revival church of grey limestone with honey coloured dressings, green copper roofs, pointed corner turrets on its gables and a tall square central tower with arched belfry openings and pinnacles.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '96928a', roof: '79a08a', trim: 'c2a875', base: '7f7a70', glass: '333b48', door: '5a3b28' },
  mat: { wall: 'stone_limestone', roof: 'metal_copper' },
  masses: [
    {
      of: { rect: [-1.5,16.6,10.8,54,0] },
      y: 0.01,
      h: 17,
      floors: [1.2,1],
      face: {
        style: 'arched',
        bay: 4.4,
        w: 1.3,
        h: 0.5,
        sillAt: 0.3,
        frame: 'c2a875',
        surround: 'arch',
        trim: 'c2a875',
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      corniceColor: 'c2a875',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.4, gableColor: '96928a', verge: 'coped' }
    },
    {
      of: { rect: [-9.2,14.6,4.6,46,0] },
      y: 0.02,
      h: 9,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 1.3, h: 0.5, sillAt: 0.3, frame: 'c2a875', surround: 'arch', trim: 'c2a875' },
      base: { h: 0.9, out: 0.2 },
      cornice: 'corbel',
      corniceColor: 'c2a875',
      roof: { type: 'shed', down: 180, pitch: 22 }
    },
    {
      of: { rect: [5.9,26,4.8,33,0] },
      y: 0.03,
      h: 9,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 1.3, h: 0.5, sillAt: 0.3, frame: 'c2a875', surround: 'arch', trim: 'c2a875' },
      base: { h: 0.9, out: 0.2 },
      cornice: 'corbel',
      corniceColor: 'c2a875',
      roof: { type: 'shed', down: 0, pitch: 22 }
    },
    {
      of: { rect: [0,-13.2,31.4,13.6,0] },
      y: 0.04,
      h: 17,
      floors: [1.2,1],
      face: {
        style: 'arched',
        bay: 4.4,
        w: 1.3,
        h: 0.5,
        sillAt: 0.3,
        frame: 'c2a875',
        surround: 'arch',
        trim: 'c2a875',
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      corniceColor: 'c2a875',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.4, gableColor: '96928a', verge: 'coped' }
    },
    {
      of: { rect: [-1.4,-32.8,14.6,25.6,0] },
      y: 0.05,
      h: 15,
      floors: [1.2,1],
      face: {
        style: 'arched',
        bay: 4.4,
        w: 1.3,
        h: 0.5,
        sillAt: 0.3,
        frame: 'c2a875',
        surround: 'arch',
        trim: 'c2a875',
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      corniceColor: 'c2a875',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.4, gableColor: '96928a', verge: 'coped' }
    },
    {
      of: { rect: [-1.3,-43.6,8.6,4.4,0] },
      y: 0.08,
      h: 9,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 1.3, h: 0.5, sillAt: 0.3, frame: 'c2a875', surround: 'arch', trim: 'c2a875' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.4 }
    },
    {
      of: { rect: [10.2,2.5,4.8,12,0] },
      y: 0.09,
      h: 7,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 1.3, h: 0.5, sillAt: 0.3, frame: 'c2a875', surround: 'arch', trim: 'c2a875' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 28, over: 0.4 }
    }
  ],
  parts: [
    {
      t: 'prism',
      of: { rect: [-1.3,-13.2,12.4,12.4,0] },
      y: 0,
      h: 42,
      inset: 0.15,
      color: '96928a',
      top: 'c2a875',
      rows: [
        { y: 26, h: 5.6, w: 1.3, bay: 3.6, color: '2c2a28', frame: 'c2a875', hood: 'c2a875' },
        { y: 34, h: 5.4, w: 1.3, bay: 3.6, color: '2c2a28', frame: 'c2a875', hood: 'c2a875' }
      ]
    },
    { t: 'box', at: [-1.3,24,-13.2], size: [13.1,0.6,13.1], color: 'c2a875' },
    { t: 'box', at: [-1.3,33,-13.2], size: [13.1,0.6,13.1], color: 'c2a875' },
    { t: 'box', at: [-1.3,41,-13.2], size: [13.1,0.6,13.1], color: 'c2a875' },
    { t: 'box', at: [-5.8,42,-19], size: [1.3,1.1,0.5], color: 'c2a875', near: 1 },
    { t: 'box', at: [-7.1,42,-17.7], size: [0.5,1.1,1.3], color: 'c2a875', near: 1 },
    { t: 'box', at: [-2.8,42,-19], size: [1.3,1.1,0.5], color: 'c2a875', near: 1 },
    { t: 'box', at: [-7.1,42,-14.7], size: [0.5,1.1,1.3], color: 'c2a875', near: 1 },
    { t: 'box', at: [0.19999999999999996,42,-19], size: [1.3,1.1,0.5], color: 'c2a875', near: 1 },
    { t: 'box', at: [-7.1,42,-11.7], size: [0.5,1.1,1.3], color: 'c2a875', near: 1 },
    { t: 'box', at: [3.2,42,-19], size: [1.3,1.1,0.5], color: 'c2a875', near: 1 },
    { t: 'box', at: [-7.1,42,-8.7], size: [0.5,1.1,1.3], color: 'c2a875', near: 1 },
    { t: 'box', at: [-5.8,42,-7.3999999999999995], size: [1.3,1.1,0.5], color: 'c2a875', near: 1 },
    { t: 'box', at: [4.5,42,-17.7], size: [0.5,1.1,1.3], color: 'c2a875', near: 1 },
    { t: 'box', at: [-2.8,42,-7.3999999999999995], size: [1.3,1.1,0.5], color: 'c2a875', near: 1 },
    { t: 'box', at: [4.5,42,-14.7], size: [0.5,1.1,1.3], color: 'c2a875', near: 1 },
    { t: 'box', at: [0.19999999999999996,42,-7.3999999999999995], size: [1.3,1.1,0.5], color: 'c2a875', near: 1 },
    { t: 'box', at: [4.5,42,-11.7], size: [0.5,1.1,1.3], color: 'c2a875', near: 1 },
    { t: 'box', at: [3.2,42,-7.3999999999999995], size: [1.3,1.1,0.5], color: 'c2a875', near: 1 },
    { t: 'box', at: [4.5,42,-8.7], size: [0.5,1.1,1.3], color: 'c2a875', near: 1 },
    { t: 'turned', at: [-7.3,-19.2], layers: [[0,1.05],[44.4,1.05],[44.8,1.3],[50.4,0.05]], color: 'c2a875', n: 8 },
    {
      t: 'turned',
      at: [-7.3,-7.199999999999999],
      layers: [[0,1.05],[44.4,1.05],[44.8,1.3],[50.4,0.05]],
      color: 'c2a875',
      n: 8
    },
    { t: 'turned', at: [4.7,-19.2], layers: [[0,1.05],[44.4,1.05],[44.8,1.3],[50.4,0.05]], color: 'c2a875', n: 8 },
    {
      t: 'turned',
      at: [4.7,-7.199999999999999],
      layers: [[0,1.05],[44.4,1.05],[44.8,1.3],[50.4,0.05]],
      color: 'c2a875',
      n: 8
    },
    { t: 'prism', of: { circle: [-7.4,43.6,1.3,8,22.5] }, y: 0, h: 22, inset: 0, color: '96928a', top: 'c2a875' },
    { t: 'box', at: [-7.4,22,43.6], size: [2.8600000000000003,0.4,2.8600000000000003], color: 'c2a875', near: 1 },
    { t: 'turned', at: [-7.4,43.6], layers: [[22.3,1.3],[26.4,0.05]], color: 'c2a875', n: 8 },
    { t: 'prism', of: { circle: [4.4,43.6,1.3,8,22.5] }, y: 0, h: 22, inset: 0, color: '96928a', top: 'c2a875' },
    { t: 'box', at: [4.4,22,43.6], size: [2.8600000000000003,0.4,2.8600000000000003], color: 'c2a875', near: 1 },
    { t: 'turned', at: [4.4,43.6], layers: [[22.3,1.3],[26.4,0.05]], color: 'c2a875', n: 8 },
    { t: 'prism', of: { circle: [-15.5,-6.6,1.1,8,22.5] }, y: 0, h: 19, inset: 0, color: '96928a', top: 'c2a875' },
    { t: 'box', at: [-15.5,19,-6.6], size: [2.4200000000000004,0.4,2.4200000000000004], color: 'c2a875', near: 1 },
    { t: 'turned', at: [-15.5,-6.6], layers: [[19.3,1.1],[23.4,0.05]], color: 'c2a875', n: 8 },
    { t: 'prism', of: { circle: [-15.5,-19.8,1.1,8,22.5] }, y: 0, h: 19, inset: 0, color: '96928a', top: 'c2a875' },
    { t: 'box', at: [-15.5,19,-19.8], size: [2.4200000000000004,0.4,2.4200000000000004], color: 'c2a875', near: 1 },
    { t: 'turned', at: [-15.5,-19.8], layers: [[19.3,1.1],[23.4,0.05]], color: 'c2a875', n: 8 },
    { t: 'prism', of: { circle: [15.5,-6.6,1.1,8,22.5] }, y: 0, h: 19, inset: 0, color: '96928a', top: 'c2a875' },
    { t: 'box', at: [15.5,19,-6.6], size: [2.4200000000000004,0.4,2.4200000000000004], color: 'c2a875', near: 1 },
    { t: 'turned', at: [15.5,-6.6], layers: [[19.3,1.1],[23.4,0.05]], color: 'c2a875', n: 8 },
    { t: 'prism', of: { circle: [15.5,-19.8,1.1,8,22.5] }, y: 0, h: 19, inset: 0, color: '96928a', top: 'c2a875' },
    { t: 'box', at: [15.5,19,-19.8], size: [2.4200000000000004,0.4,2.4200000000000004], color: 'c2a875', near: 1 },
    { t: 'turned', at: [15.5,-19.8], layers: [[19.3,1.1],[23.4,0.05]], color: 'c2a875', n: 8 },
    { t: 'prism', of: { circle: [-8.4,-45,1.1,8,22.5] }, y: 0, h: 17, inset: 0, color: '96928a', top: 'c2a875' },
    { t: 'box', at: [-8.4,17,-45], size: [2.4200000000000004,0.4,2.4200000000000004], color: 'c2a875', near: 1 },
    { t: 'turned', at: [-8.4,-45], layers: [[17.3,1.1],[21.4,0.05]], color: 'c2a875', n: 8 },
    { t: 'prism', of: { circle: [5.6,-45,1.1,8,22.5] }, y: 0, h: 17, inset: 0, color: '96928a', top: 'c2a875' },
    { t: 'box', at: [5.6,17,-45], size: [2.4200000000000004,0.4,2.4200000000000004], color: 'c2a875', near: 1 },
    { t: 'turned', at: [5.6,-45], layers: [[17.3,1.1],[21.4,0.05]], color: 'c2a875', n: 8 },
    { t: 'door', mass: 0, edge: 0, w: 3, h: 5.4, head: 'round', surround: 'arch' },
    { t: 'rose', mass: 0, edge: 0, y: 12.6, r: 2.4, petals: 12 },
    { t: 'rose', mass: 3, edge: 3, y: 13, r: 2.1, petals: 8 },
    { t: 'door', mass: 3, edge: 3, w: 2.2, h: 3.8, head: 'round', surround: 'arch' },
    { t: 'finial', at: [-1.5,43.4], y: 21, kind: 'cross', h: 1.4 },
    { t: 'buttresses', mass: 1, edges: [3], bay: 4.4, w: 0.7, h: 8, d: 0.7 }
  ],
  bury: 1.05
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
