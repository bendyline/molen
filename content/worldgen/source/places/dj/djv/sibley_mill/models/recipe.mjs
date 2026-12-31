// Sibley Mill: A historic cotton mill in Augusta, Georgia. The very long red brick range is built like a castle, with battlements along the parapet and a pair of tall square towers at the middle of the front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sibley_mill',
  title: 'Sibley Mill',
  anchor: [-81.992,33.4873],
  heading: 0,
  description: 'A historic cotton mill in Augusta, Georgia. The very long red brick range is built like a castle, with battlements along the parapet and a pair of tall square towers at the middle of the front.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -61.4,
    z: -76.5,
    step: 7,
    nx: 19,
    h: [-6.6,-4.7,-2.8,-1.6,-0.4,-0.5,-1.1,-1.4,-1.6,-1.7,-1.6,-1.6,-1.4,-1.2,-1.1,-1,-0.7,-0.1,0.5,-4.8,-2.9,-1,-0.5,0,-0.2,-0.7,-1,-1.1,-1.2,-1.3,-1.4,-1.3,-1.1,-1,-1,-0.8,-0.5,-0.1,-3.1,-1.2,0.6,0.5,0.3,0.1,-0.3,-0.5,-0.6,-0.8,-1,-1.2,-1.1,-1,-0.9,-0.9,-0.9,-0.8,-0.7,-1,-0.3,0.5,0.3,0.2,0,-0.1,-0.2,-0.4,-0.6,-0.8,-1,-1,-0.9,-0.9,-0.9,-0.8,-0.8,-0.7,1,0.7,0.3,0.2,0.1,0,0.1,0,-0.2,-0.4,-0.6,-0.8,-0.8,-0.9,-0.9,-0.8,-0.8,-0.7,-0.6,1,0.6,0.2,0.2,0.1,0.1,0.1,0,-0.1,-0.2,-0.4,-0.6,-0.7,-0.8,-0.8,-0.8,-0.8,-0.7,-0.7,0.5,0.3,0.2,0.2,0.1,0.1,0,0,0,-0.1,-0.2,-0.4,-0.6,-0.7,-0.8,-0.8,-0.8,-0.7,-0.7,0.3,0.2,0.2,0.2,0.2,0.1,0.1,0,0,0,-0.1,-0.3,-0.4,-0.6,-0.7,-0.7,-0.8,-0.8,-0.8,0.3,0.3,0.3,0.3,0.3,0.2,0.1,0.1,0,0,-0.1,-0.2,-0.3,-0.5,-0.6,-0.7,-0.8,-0.8,-0.9,0.3,0.3,0.3,0.3,0.3,0.3,0.2,0.1,0.1,0,-0.1,-0.1,-0.3,-0.4,-0.5,-0.7,-0.8,-0.9,-0.9,0.5,0.4,0.4,0.3,0.3,0.3,0.2,0.1,0.1,0,-0.1,-0.1,-0.2,-0.3,-0.5,-0.7,-0.8,-0.9,-0.9,0.6,0.5,0.5,0.4,0.3,0.3,0.2,0.1,0.1,0,-0.1,-0.1,-0.2,-0.3,-0.4,-0.6,-0.8,-0.9,-0.9,0.6,0.5,0.5,0.4,0.3,0.3,0.2,0.1,0.1,0.1,0,-0.1,-0.2,-0.3,-0.4,-0.6,-0.7,-0.8,-0.9,0.6,0.5,0.5,0.4,0.3,0.3,0.2,0.1,0.1,0.1,0.1,0,-0.1,-0.3,-0.4,-0.5,-0.7,-0.8,-0.9,0.6,0.5,0.5,0.4,0.3,0.3,0.2,0.2,0.2,0.1,0.1,0,-0.1,-0.2,-0.4,-0.5,-0.7,-0.8,-0.9,0.6,0.5,0.5,0.4,0.3,0.3,0.3,0.2,0.2,0.1,0.1,0,-0.1,-0.2,-0.3,-0.5,-0.7,-0.8,-0.9,0.6,0.5,0.5,0.4,0.3,0.3,0.3,0.3,0.2,0.1,0.1,0,-0.1,-0.1,-0.3,-0.5,-0.7,-0.8,-0.9,0.6,0.5,0.5,0.4,0.3,0.3,0.3,0.3,0.2,0.1,0.1,0,-0.1,-0.1,-0.3,-0.5,-0.7,-0.8,-0.9,0.6,0.5,0.5,0.4,0.3,0.3,0.3,0.3,0.2,0.1,0.1,0,-0.1,-0.1,-0.3,-0.5,-0.7,-0.8,-0.9,0.6,0.5,0.5,0.4,0.3,0.3,0.2,0.2,0.1,0.1,0,0,-0.1,-0.2,-0.3,-0.5,-0.7,-0.8,-1,0.6,0.5,0.5,0.4,0.3,0.3,0.2,0.1,0.1,0,0,0,-0.1,-0.3,-0.4,-0.5,-0.7,-0.9,-1.1,0.5,0.5,0.4,0.3,0.3,0.2,0.1,0.1,0,-0.1,-0.1,-0.1,-0.2,-0.3,-0.5,-0.6,-0.7,-0.9,-1.1,0.5,0.4,0.3,0.3,0.2,0.1,0.1,0,-0.1,-0.1,-0.1,-0.1,-0.3,-0.4,-0.5,-0.7,-0.8,-0.9,-1.1]
  }
};

const design = {
  front: 0,
  deg: 54,
  tone: {
    wall: 'a8573f',
    wall2: 'd5dad3',
    trim: 'e6dccb',
    roof: '5c5650',
    base: '8d4a38',
    glass: '33383a',
    door: '4b2f25',
    metal: '3c3a38'
  },
  mat: { wall: 'brick', wall2: 'brick', trim: 'stone_limestone', roof: 'membrane', base: 'brick' },
  masses: [
    {
      of: { rect: [0,0,161,24,54] },
      h: 17.4,
      floors: [4.6,4.2,4,3.8],
      face: { style: 'mill', bay: 3.6, w: 1.35, h: 0.6, lights: [2,4] },
      base: { h: 0.9 },
      courses: [3],
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 1.5, h: 0.8, t: 0.6 } }
    },
    {
      of: { rect: [-37.758586189363264,-50.43906391855846,17,24.6,54] },
      h: 20.6,
      floors: [4.6,4.2,4,3.8,3.2],
      face: { style: 'mill', bay: 3.4, w: 1.35, h: 0.6, lights: [2,4], rows: { "4": { none: true } } },
      base: { h: 0.9 },
      courses: [3,4],
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 1.2, h: 0.8, t: 0.6 } }
    },
    {
      of: { rect: [36.30235559948836,51.49707737268491,17,24.6,54] },
      h: 20.6,
      floors: [4.6,4.2,4,3.8,3.2],
      face: { style: 'mill', bay: 3.4, w: 1.35, h: 0.6, lights: [2,4], rows: { "4": { none: true } } },
      base: { h: 0.9 },
      courses: [3,4],
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 1.2, h: 0.8, t: 0.6 } }
    },
    {
      of: { rect: [8.586449590609297,32.574113701341524,44,0.6,54] },
      h: 9.2,
      floors: [4.7,4.5],
      slot: 'wall2',
      color: 'd5dad3',
      face: { style: 'mill', bay: 3.6, w: 1.35, h: 0.58, lights: [2,4], glass: 'a9806f' },
      base: false,
      roof: { type: 'flat', color: 'd5dad3' }
    },
    {
      of: { rect: [-37.809537535905484,-20.736414138441447,25,14,54] },
      h: 9.6,
      floors: [4.8,4.4],
      face: { style: 'mill', bay: 3.7, w: 1.4, h: 0.6, lights: [2,4] },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 1.3, h: 0.6, t: 0.5 } }
    },
    {
      of: { rect: [-10.517220926874316,7.641208279802151,4.4,3.6,54] },
      h: 14,
      floors: 3,
      face: { style: 'mill', bay: 9, n: 1, w: 1.5, h: 0.62 },
      base: { h: 0.9 },
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-13.720975460857414,3.912139108281897],
      w: 6.4,
      h: 27,
      stages: [4.9,4.4,4.2,4,4.4],
      shrink: 0.99,
      face: { style: 'victorian', bay: 2.4, n: 2, w: 0.95, h: 0.6, head: 'round', surround: 'lintel', lights: [1,2] },
      belfry: { n: 2, w: 0.95, h: 0.62, head: 'round', lights: [1,2], glass: '33383a' },
      cornice: 'corbel',
      quoins: 'e6dccb',
      top: 'crenel',
      parapet: 1.6,
      crenel: { w: 0.8, gap: 0.7 }
    },
    {
      t: 'tower',
      at: [-7.960679988391178,11.840505653156383],
      w: 6.4,
      h: 27,
      stages: [4.9,4.4,4.2,4,4.4],
      shrink: 0.99,
      face: { style: 'victorian', bay: 2.4, n: 2, w: 0.95, h: 0.6, head: 'round', surround: 'lintel', lights: [1,2] },
      belfry: { n: 2, w: 0.95, h: 0.62, head: 'round', lights: [1,2], glass: '33383a' },
      cornice: 'corbel',
      quoins: 'e6dccb',
      top: 'crenel',
      parapet: 1.6,
      crenel: { w: 0.8, gap: 0.7 }
    },
    { t: 'finial', at: [-13.079403408818239,28.2,-0.13858740705362305], h: 2.4, kind: 'spire', color: '4a4541' },
    { t: 'finial', at: [-9.670248945521895,28.2,4.553711160321072], h: 2.4, kind: 'spire', color: '4a4541' },
    { t: 'finial', at: [-17.771701976192936,28.2,3.2705670562427223], h: 3.4, kind: 'spire', color: '4a4541' },
    { t: 'finial', at: [-14.36254751289659,28.2,7.962865623617418], h: 3.4, kind: 'spire', color: '4a4541' },
    { t: 'finial', at: [-7.319107936352001,28.2,7.789779137820863], h: 2.4, kind: 'spire', color: '4a4541' },
    { t: 'finial', at: [-3.9099534730556567,28.2,12.482077705195557], h: 2.4, kind: 'spire', color: '4a4541' },
    { t: 'finial', at: [-12.011406503726697,28.2,11.198933601117208], h: 3.4, kind: 'spire', color: '4a4541' },
    { t: 'finial', at: [-8.602252040430352,28.2,15.891232168491904], h: 3.4, kind: 'spire', color: '4a4541' },
    { t: 'door', mass: 5, edge: 0, w: 2.2, h: 4, head: 'round', surround: 'arch' },
    {
      t: 'front',
      mass: 1,
      edge: 0,
      y: 21.2,
      shape: [[0,1],[0.18,1],[0.18,0.72],[0.44,0.44],[0.44,0.3],[1,0.3],[1,0]],
      h: 4.2,
      w: 9.6,
      thick: 0.6,
      holes: [{"x":0,"y":1,"w":1.4,"h":1.9}]
    },
    {
      t: 'front',
      mass: 2,
      edge: 0,
      y: 21.2,
      shape: [[0,1],[0.18,1],[0.18,0.72],[0.44,0.44],[0.44,0.3],[1,0.3],[1,0]],
      h: 4.2,
      w: 9.6,
      thick: 0.6,
      holes: [{"x":0,"y":1,"w":1.4,"h":1.9}]
    },
    {
      t: 'turret',
      at: [-52.24997383963991,-49.798998320819116],
      y: 16,
      w: 1.9,
      n: 8,
      h: 7,
      corbel: true,
      stages: 1,
      top: 'dome',
      topH: 1.2,
      topSlot: 'wall',
      topColor: 'a8573f',
      slits: false,
      finial: 'spire',
      finialH: 1.6
    },
    {
      t: 'turret',
      at: [-42.84540980296034,-36.85472641081996],
      y: 16,
      w: 1.9,
      n: 8,
      h: 7,
      corbel: true,
      stages: 1,
      top: 'dome',
      topH: 1.2,
      topSlot: 'wall',
      topColor: 'a8573f',
      slits: false,
      finial: 'spire',
      finialH: 1.6
    },
    {
      t: 'turret',
      at: [21.810967949211708,52.13714297042426],
      y: 16,
      w: 1.9,
      n: 8,
      h: 7,
      corbel: true,
      stages: 1,
      top: 'dome',
      topH: 1.2,
      topSlot: 'wall',
      topColor: 'a8573f',
      slits: false,
      finial: 'spire',
      finialH: 1.6
    },
    {
      t: 'turret',
      at: [31.215531985891275,65.08141488042342],
      y: 16,
      w: 1.9,
      n: 8,
      h: 7,
      corbel: true,
      stages: 1,
      top: 'dome',
      topH: 1.2,
      topSlot: 'wall',
      topColor: 'a8573f',
      slits: false,
      finial: 'spire',
      finialH: 1.6
    },
    {
      t: 'turret',
      at: [-50.36427612516481,-26.447678355351997],
      y: 6.6,
      w: 1.5,
      n: 8,
      h: 4.8,
      corbel: true,
      stages: 1,
      top: 'dome',
      topH: 0.9,
      topSlot: 'wall',
      topColor: 'a8573f',
      slits: false,
      finial: false
    },
    {
      t: 'turret',
      at: [-36.25743007014545,-7.0312704903532595],
      y: 6.6,
      w: 1.5,
      n: 8,
      h: 4.8,
      corbel: true,
      stages: 1,
      top: 'dome',
      topH: 0.9,
      topSlot: 'wall',
      topColor: 'a8573f',
      slits: false,
      finial: false
    },
    { t: 'flag', at: [-7.960679988391178,28,11.840505653156383], h: 8 }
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
