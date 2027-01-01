// Brodick Castle: Red sandstone castle on Arran: a battlemented tower of 1844 with corner turrets and a crow-stepped cap house at the west end, a long range over the garden, an older grey corner block and tall gabled tower at the east end, and a low gun battery.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'brodick_castle',
  title: 'Brodick Castle',
  anchor: [-5.1507734,55.5939514],
  heading: 315,
  description: 'Red sandstone castle on Arran: a battlemented tower of 1844 with corner turrets and a crow-stepped cap house at the west end, a long range over the garden, an older grey corner block and tall gabled tower at the east end, and a low gun battery.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -40.1,
    z: -26,
    step: 6,
    nx: 15,
    h: [2.1,2.2,2.3,2.4,2.6,2.7,2.7,2.7,2.7,2.7,2.7,2.6,2.5,2.3,2.1,1.3,1.6,1.7,1.8,2,2.1,2.2,2.2,2.2,2.2,2.1,2.1,2,1.9,1.7,0.6,0.9,1.1,1.2,1.3,1.5,1.5,1.6,1.6,1.6,1.6,1.6,1.6,1.5,1.4,-0.1,0.1,0.4,0.5,0.7,0.8,0.9,0.9,1,1,1,1,1,1,0.9,-0.8,-0.6,-0.4,-0.2,-0.1,0.1,0.2,0.3,0.3,0.4,0.4,0.4,0.4,0.4,0.4,-1.5,-1.3,-1.1,-1,-0.8,-0.7,-0.6,-0.5,-0.4,-0.3,-0.2,-0.2,-0.2,-0.2,-0.2,-2.3,-2,-1.9,-1.8,-1.7,-1.5,-1.4,-1.3,-1.2,-1.1,-1,-0.8,-0.8,-0.8,-0.8,-3.1,-2.9,-2.7,-2.6,-2.5,-2.4,-2.3,-2.1,-2,-1.9,-1.8,-1.7,-1.5,-1.5,-1.6,-3.9,-3.7,-3.6,-3.5,-3.3,-3.2,-3.1,-3,-2.9,-2.7,-2.6,-2.5,-2.4,-2.3,-2.4]
  }
};

const design = {
  front: 0,
  tone: { wall: 'b4806a', wall2: 'a99d8e', trim: '9c6650', roof: '626a70', base: '9a8576', glass: '3a4248', door: '4a342a' },
  mat: { wall: 'stone_sandstone', wall2: 'stone_ashlar', trim: 'stone_sandstone', roof: 'slate', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [-14,5.6,25.4,10.6,0] },
      h: 11,
      floors: [3.6,3.9,3.5],
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.1,
        h: 0.54,
        lights: [2,3],
        surround: 'none',
        frame: 'eeeae0',
        glass: '3a4248',
        edge: 1.4
      },
      base: { h: 1, out: 0.2 },
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'gable', dir: 0, pitch: 38, over: 0.05 }
    },
    {
      of: { rect: [-6,-2.2,28,6.8,0] },
      h: 9.4,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.1,
        h: 0.54,
        lights: [2,3],
        surround: 'none',
        frame: 'eeeae0',
        glass: '3a4248',
        edge: 1.4
      },
      base: { h: 1, out: 0.2 },
      cornice: 'eaves',
      roof: { type: 'gable', dir: 0, pitch: 38, over: 0.1 }
    },
    {
      of: { rect: [-26.7,-3.3,16,11,0] },
      h: 13.6,
      floors: [4.4,4.6,4.6],
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.1,
        h: 0.54,
        lights: [2,3],
        surround: 'none',
        frame: 'eeeae0',
        glass: '3a4248',
        edge: 1.4
      },
      faces: { "3": 'blank' },
      base: { h: 1, out: 0.2 },
      cornice: 'corbel',
      corniceScale: 0.6,
      roof: { type: 'gable', dir: 0, pitch: 42, verge: 'stepped', over: 0.05 }
    },
    {
      of: { rect: [-30.8,6.75,8.8,9.3,0] },
      h: 20.2,
      floors: [4.4,4.6,4.6,3.6,3],
      face: {
        style: 'georgian',
        bay: 3.9,
        w: 1.1,
        h: 0.54,
        lights: [2,3],
        surround: 'none',
        frame: 'eeeae0',
        glass: '3a4248',
        edge: 1.4
      },
      base: { h: 1.2, out: 0.25 },
      courses: [2],
      cornice: 'corbel',
      corniceScale: 1.5,
      corniceColor: '9c6650',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.9, gap: 0.6, h: 0.55 } }
    },
    {
      of: { rect: [-30.6,6.45,5.8,6,0] },
      y: 19.8,
      h: 3.4,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 9,
        w: 1.1,
        h: 0.5,
        lights: [2,3],
        surround: 'none',
        frame: 'eeeae0',
        glass: '3a4248',
        edge: 1.4
      },
      base: false,
      roof: { type: 'gable', dir: 90, pitch: 48, verge: 'stepped', over: 0.05 }
    },
    {
      of: { rect: [5.1,5.7,13.2,11.8,0] },
      h: 12,
      floors: [4,4.2,3.8],
      slot: 'wall2',
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.1,
        h: 0.54,
        lights: [2,3],
        surround: 'none',
        frame: 'eeeae0',
        glass: '3a4248',
        edge: 1.4
      },
      base: { h: 1.6, out: 0.35 },
      cornice: 'corbel',
      corniceScale: 1.1,
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.9, gap: 0.6, h: 0.55 } }
    },
    {
      of: { rect: [3.4,4.4,7,7.4,0] },
      y: 11.8,
      h: 1.4,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'gable', dir: 0, pitch: 50, verge: 'stepped', over: 0.05 }
    },
    {
      of: { rect: [14.9,-3.2,7,17.6,0] },
      h: 12.4,
      floors: [4,4.2,4.2],
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.1,
        h: 0.54,
        lights: [2,3],
        surround: 'none',
        frame: 'eeeae0',
        glass: '3a4248',
        edge: 1.4
      },
      base: { h: 1, out: 0.2 },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 48, verge: 'stepped', over: 0.05 }
    },
    {
      of: { rect: [24.2,-3.9,10.6,13.6,0] },
      h: 16.2,
      floors: [4,4.2,4.2,3.8],
      face: {
        style: 'georgian',
        bay: 5.4,
        w: 0.95,
        h: 0.42,
        lights: [2,3],
        surround: 'none',
        frame: 'eeeae0',
        glass: '3a4248',
        edge: 1.4
      },
      base: { h: 1, out: 0.2 },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 46, verge: 'stepped', over: 0.05 }
    },
    {
      of: { ring: [[23,2.9],[36.2,3.4],[36.2,0.5],[30.2,-4.5],[23,-4.5]] },
      h: 6.2,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: { h: 0.8, out: 0.2 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 1.3, crenel: { w: 1.6, gap: 0.8, h: 0.8 } }
    },
    {
      of: { rect: [-8.9,-18.7,29,5.7,0] },
      h: 5.6,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 4.4,
        w: 1.1,
        h: 0.54,
        lights: [2,3],
        surround: 'none',
        frame: 'eeeae0',
        glass: '3a4248',
        edge: 1.4
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 42, verge: 'stepped', over: 0.05 }
    },
    {
      of: { rect: [-21.2,-15.2,4.2,12.6,0] },
      y: 0.02,
      h: 5.2,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 4.4,
        w: 1.1,
        h: 0.54,
        lights: [2,3],
        surround: 'none',
        frame: 'eeeae0',
        glass: '3a4248',
        edge: 1.4
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 42 }
    }
  ],
  parts: [
    { t: 'turned', slot: 'wall', at: [-35.1,2.2], n: 10, layers: [[17.4,0.25],[17.9,0.57],[18.5,0.95],[22.6,0.95]] },
    { near: 2, t: 'turned', slot: 'trim', at: [-35.1,2.2], n: 10, capBottom: false, layers: [[18.45,1.09],[18.8,1.09]] },
    { near: 2, t: 'turned', slot: 'trim', at: [-35.1,2.2], n: 10, layers: [[22.1,1.07],[22.65,1.07]] },
    { t: 'turned', slot: 'wall', at: [-35.1,11.3], n: 10, layers: [[17.4,0.25],[17.9,0.57],[18.5,0.95],[22.6,0.95]] },
    { near: 2, t: 'turned', slot: 'trim', at: [-35.1,11.3], n: 10, capBottom: false, layers: [[18.45,1.09],[18.8,1.09]] },
    { near: 2, t: 'turned', slot: 'trim', at: [-35.1,11.3], n: 10, layers: [[22.1,1.07],[22.65,1.07]] },
    { t: 'turned', slot: 'wall', at: [-26.5,11.3], n: 10, layers: [[17.4,0.25],[17.9,0.57],[18.5,0.95],[22.6,0.95]] },
    { near: 2, t: 'turned', slot: 'trim', at: [-26.5,11.3], n: 10, capBottom: false, layers: [[18.45,1.09],[18.8,1.09]] },
    { near: 2, t: 'turned', slot: 'trim', at: [-26.5,11.3], n: 10, layers: [[22.1,1.07],[22.65,1.07]] },
    { t: 'turned', slot: 'wall', at: [-26.5,2.2], n: 10, layers: [[17.4,0.25],[17.9,0.57],[18.5,0.95],[22.6,0.95]] },
    { near: 2, t: 'turned', slot: 'trim', at: [-26.5,2.2], n: 10, capBottom: false, layers: [[18.45,1.09],[18.8,1.09]] },
    { near: 2, t: 'turned', slot: 'trim', at: [-26.5,2.2], n: 10, layers: [[22.1,1.07],[22.65,1.07]] },
    {
      t: 'turned',
      slot: 'roof',
      color: '6f9484',
      at: [-35.1,2.2],
      n: 8,
      capBottom: false,
      layers: [[22.5,1.05],[26,0.05]]
    },
    { t: 'turned', slot: 'wall', at: [-34.7,-8.7], n: 10, layers: [[10.6,0.25],[11.1,0.48],[11.7,0.8],[14.8,0.8]] },
    { near: 2, t: 'turned', slot: 'trim', at: [-34.7,-8.7], n: 10, capBottom: false, layers: [[11.65,0.94],[12,0.94]] },
    { near: 2, t: 'turned', slot: 'trim', at: [-34.7,-8.7], n: 10, layers: [[14.3,0.92],[14.85,0.92]] },
    {
      near: 1,
      t: 'turned',
      slot: 'wall',
      at: [-19,-8.7],
      n: 10,
      layers: [[10.6,0.25],[11.1,0.48],[11.7,0.8],[14.2,0.8]]
    },
    { near: 2, t: 'turned', slot: 'trim', at: [-19,-8.7], n: 10, capBottom: false, layers: [[11.65,0.94],[12,0.94]] },
    { near: 2, t: 'turned', slot: 'trim', at: [-19,-8.7], n: 10, layers: [[13.7,0.92],[14.25,0.92]] },
    { near: 1, t: 'turned', slot: 'wall', at: [11.6,11.5], n: 10, layers: [[9.4,0.25],[9.9,0.6],[10.5,1],[13.6,1]] },
    { near: 2, t: 'turned', slot: 'trim', at: [11.6,11.5], n: 10, capBottom: false, layers: [[10.45,1.14],[10.8,1.14]] },
    { near: 2, t: 'turned', slot: 'trim', at: [11.6,11.5], n: 10, layers: [[13.1,1.12],[13.65,1.12]] },
    { near: 1, t: 'turned', slot: 'wall', at: [-1.4,11.5], n: 10, layers: [[9.4,0.25],[9.9,0.6],[10.5,1],[13.6,1]] },
    { near: 2, t: 'turned', slot: 'trim', at: [-1.4,11.5], n: 10, capBottom: false, layers: [[10.45,1.14],[10.8,1.14]] },
    { near: 2, t: 'turned', slot: 'trim', at: [-1.4,11.5], n: 10, layers: [[13.1,1.12],[13.65,1.12]] },
    {
      t: 'turned',
      slot: 'roof',
      color: '6f9484',
      at: [-34.7,-2.4],
      n: 6,
      capBottom: false,
      layers: [[14.6,0.5],[17.8,0.04]]
    },
    { t: 'dormers', mass: 0, edge: 0, bay: 4.2, w: 1.7, h: 1.5, in: 0.15, roof: 'gable', color: 'b4806a' },
    {
      t: 'chimneys',
      color: '9c6650',
      at: [[-30.7,3.7,27.4,1.3,1.1,90],[-30.5,9.4,27.4,1.3,1.1,90],[-29,-8.2,20.4,2.8,1.1],[-20.6,5.6,17.6,2.4,1.1,90],[-13,5.6,17.2,2.4,1.1,90],[-5.6,5.6,17.2,2.4,1.1,90],[3.4,4.4,19.4,1.6,1.1,90],[24.2,-4.4,24,2.4,1.3],[15,-8,18.6,1.8,1.1,90],[0,-2.4,14.6,1.6,1,90],[-22.4,-18.7,10.4,1.4,1,90],[4.8,-18.7,10.4,1.4,1,90]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'wall',
      color: 'c08e76',
      faces: [
        [[-35.02,2.2,-6],[-35.02,2.2,-6.5],[-35.02,3.243,-6.033],[-35.02,2.871,-5.7]],
        [[-35.02,2.871,-5.7],[-35.02,3.243,-6.033],[-35.02,3.52,-5.567],[-35.02,3.049,-5.4]],
        [[-35.02,3.049,-5.4],[-35.02,3.52,-5.567],[-35.02,3.6,-5.1],[-35.02,3.1,-5.1]],
        [[-35.02,3.1,-5.1],[-35.02,3.6,-5.1],[-35.02,3.52,-4.633],[-35.02,3.049,-4.8]],
        [[-35.02,3.049,-4.8],[-35.02,3.52,-4.633],[-35.02,3.243,-4.167],[-35.02,2.871,-4.5]],
        [[-35.02,2.871,-4.5],[-35.02,3.243,-4.167],[-35.02,2.2,-3.7],[-35.02,2.2,-4.2]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'door',
      color: '4a342a',
      faces: [
        [[-34.96,0.2,-6],[-34.96,0.2,-4.2],[-34.96,2.2,-4.2],[-34.96,2.871,-4.5],[-34.96,3.049,-4.8],[-34.96,3.1,-5.1],[-34.96,3.049,-5.4],[-34.96,2.871,-5.7],[-34.96,2.2,-6]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'eeeae0',
      faces: [
        [[-34.96,5.2,-8.7],[-34.96,5.2,-7.5],[-34.96,7.5,-7.5],[-34.96,7.5,-8.7]],
        [[-34.96,5.2,-6.1],[-34.96,5.2,-4.9],[-34.96,7.5,-4.9],[-34.96,7.5,-6.1]],
        [[-34.96,5.2,-3.1],[-34.96,5.2,-1.9],[-34.96,7.5,-1.9],[-34.96,7.5,-3.1]],
        [[-34.96,9.8,-8.1],[-34.96,9.8,-7],[-34.96,12.2,-7],[-34.96,12.2,-8.1]],
        [[-34.96,9.8,-6.6],[-34.96,9.8,-5.5],[-34.96,12.2,-5.5],[-34.96,12.2,-6.6]],
        [[-34.96,9.8,-3.1],[-34.96,9.8,-2.1],[-34.96,11.8,-2.1],[-34.96,11.8,-3.1]],
        [[-34.96,1,-3.1],[-34.96,1,-2.1],[-34.96,3.2,-2.1],[-34.96,3.2,-3.1]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '3a4248',
      faces: [
        [[-35,5.35,-8.55],[-35,5.35,-7.65],[-35,7.35,-7.65],[-35,7.35,-8.55]],
        [[-35,5.35,-5.95],[-35,5.35,-5.05],[-35,7.35,-5.05],[-35,7.35,-5.95]],
        [[-35,5.35,-2.95],[-35,5.35,-2.05],[-35,7.35,-2.05],[-35,7.35,-2.95]],
        [[-35,9.95,-7.97],[-35,9.95,-7.13],[-35,12.05,-7.13],[-35,12.05,-7.97]],
        [[-35,9.95,-6.47],[-35,9.95,-5.63],[-35,12.05,-5.63],[-35,12.05,-6.47]],
        [[-35,9.95,-2.98],[-35,9.95,-2.22],[-35,11.65,-2.22],[-35,11.65,-2.98]],
        [[-35,1.15,-2.98],[-35,1.15,-2.22],[-35,3.05,-2.22],[-35,3.05,-2.98]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'c9b9a2',
      faces: [[[-34.98,14.6,-4.1],[-34.98,14.6,-2.5],[-34.98,16.6,-2.5],[-34.98,16.6,-4.1]]]
    },
    { t: 'flag', at: [-30.8,6.6], y: 23, h: 7, color: '3f5fa0' }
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
