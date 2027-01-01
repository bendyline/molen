// Castle Fraser: Tower house of 1575 to 1636 on a Z plan: a tall main block with a square tower at one corner and a higher round tower at the opposite one, conical turrets on the upper corners, dormers and stepped gables. Two low wings with round end towers enclose the court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_fraser',
  title: 'Castle Fraser',
  anchor: [-2.46058165,57.20308198],
  heading: 82.64762064,
  description: 'Tower house of 1575 to 1636 on a Z plan: a tall main block with a square tower at one corner and a higher round tower at the opposite one, conical turrets on the upper corners, dormers and stepped gables. Two low wings with round end towers enclose the court.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -32.9,
    z: -20.4,
    step: 6,
    nx: 13,
    h: [0.5,0.2,-0.2,-0.5,-0.8,-1.1,-1.4,-1.7,-1.9,-2.2,-2.5,-2.8,-3,0.9,0.6,0.3,-0.1,-0.4,-0.7,-1,-1.3,-1.6,-1.9,-2.2,-2.5,-2.8,1.3,1,0.7,0.3,0,-0.3,-0.6,-0.9,-1.3,-1.6,-1.9,-2.2,-2.5,1.7,1.4,1.1,0.7,0.4,0,-0.3,-0.6,-0.9,-1.2,-1.6,-1.9,-2.2,2.1,1.8,1.4,1.1,0.8,0.4,0,-0.3,-0.6,-0.9,-1.2,-1.5,-1.9,2.5,2.1,1.7,1.4,1.1,0.8,0.4,0,-0.3,-0.6,-1,-1.3,-1.7,2.8,2.5,2.1,1.8,1.4,1,0.7,0.3,0,-0.3,-0.7,-1.1,-1.4,3.1,2.8,2.5,2.1,1.7,1.3,1,0.6,0.3,-0.1,-0.5,-0.9,-1.2]
  }
};

const design = {
  front: 3,
  tone: {
    wall: 'c3b4a4',
    wall2: 'a09487',
    roof: '666a72',
    trim: 'a8998a',
    base: '9a8d80',
    glass: '3a3f45',
    door: '3c332c',
    metal: '6b7078'
  },
  mat: { wall: 'stucco', wall2: 'stone_granite', roof: 'slate', trim: 'stone_granite', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[12.6,-6.6],[25.8,-6.4],[25.9,8.4],[12.6,8.5]] },
      h: 16.2,
      floors: [3.6,3.6,3.2,3,2.8],
      slot: 'wall2',
      face: { style: 'georgian', bay: 4, w: 1, h: 0.44, surround: 'flat', lights: [2,3] },
      base: { h: 0.6, out: 0.08 },
      cornice: 'corbel',
      roof: { type: 'gable', over: 0.05, verge: 'stepped', pitch: 46, dir: 90 }
    },
    {
      of: { ring: [[10,2.6],[19.5,2.6],[19.6,12.8],[10,12.9]] },
      h: 16.6,
      floors: [3.7,3.7,3.2,3.1,2.9],
      face: { style: 'georgian', bay: 4, w: 1, h: 0.44, surround: 'flat', lights: [2,3], n: 2 },
      base: { h: 0.6, out: 0.08 },
      cornice: 'corbel',
      roof: { type: 'gable', over: 0.05, verge: 'stepped', pitch: 47, dir: 0 }
    },
    {
      of: { circle: [25,-9.9,3.85,16] },
      h: 25.2,
      floors: 7,
      face: { style: 'georgian', bay: 1, w: 0.85, h: 0.44, surround: 'flat', lights: [2,3], n: 1, edge: 0.1 },
      base: { h: 0.6, out: 0.1 },
      courses: [3],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0, slot: 'base', color: '8a8379' }
    },
    {
      of: { ring: [[-12.4,-13.1],[21,-13.4],[21,-6.6],[-12.4,-6.3]] },
      h: 6.4,
      floors: 2,
      face: { style: 'georgian', bay: 4.4, w: 1.1, h: 0.44, surround: 'flat', lights: [2,3] },
      base: { h: 0.5, out: 0.06 },
      cornice: 'simple',
      roof: { type: 'gable', over: 0.05, verge: 'stepped', pitch: 44, dir: 0 }
    },
    {
      of: { ring: [[-12.6,6.9],[10.4,6.8],[10.4,13.3],[-12.6,14.2]] },
      h: 6.4,
      floors: 2,
      face: { style: 'georgian', bay: 4.4, w: 1.1, h: 0.44, surround: 'flat', lights: [2,3] },
      base: { h: 0.5, out: 0.06 },
      cornice: 'simple',
      roof: { type: 'gable', over: 0.05, verge: 'stepped', pitch: 44, dir: 0 }
    },
    {
      of: { circle: [-13.1,-13.4,2.55,14] },
      h: 6.5,
      floors: 2,
      face: { style: 'georgian', bay: 1, w: 0.9, h: 0.44, surround: 'flat', lights: [2,3], n: 1, edge: 0.1 },
      base: { h: 0.5, out: 0.06 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 6.6, over: 0.3, finial: 'ball' }
    },
    {
      of: { circle: [-14.6,14.1,2.55,14] },
      h: 6.5,
      floors: 2,
      face: { style: 'georgian', bay: 1, w: 0.9, h: 0.44, surround: 'flat', lights: [2,3], n: 1, edge: 0.1 },
      base: { h: 0.5, out: 0.06 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 6.6, over: 0.3, finial: 'ball' }
    },
    {
      of: { rect: [-25,-4.4,7,4.7,0] },
      h: 3.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.4, w: 1.4, h: 0.6, surround: 'flat', lights: [3,4] },
      base: false,
      cornice: 'simple',
      roof: { type: 'gable', over: 0.05, verge: 'stepped', pitch: 46, dir: 0 }
    },
    {
      of: { rect: [-25.2,6.5,6.4,4.7,0] },
      h: 3.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.4, w: 1.4, h: 0.6, surround: 'flat', lights: [3,4] },
      base: false,
      cornice: 'simple',
      roof: { type: 'gable', over: 0.05, verge: 'stepped', pitch: 46, dir: 0 }
    },
    {
      of: { ring: [[-23.2,-8.3],[-12.6,-8.4],[-12.6,-6],[-23.2,-6]] },
      h: 3,
      near: 1,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'shed', pitch: 24, down: 90, over: 0.1 }
    },
    {
      of: { ring: [[-22.4,7],[-13,6.9],[-13,8.9],[-22.4,8.9]] },
      h: 3,
      near: 1,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'shed', pitch: 24, down: -90, over: 0.1 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [12.7,-6.5],
      near: 0,
      layers: [[12.200000000000001,0.25],[13.000000000000002,1],[13.700000000000001,1.45],[17.6,1.45]]
    },
    {
      t: 'turned',
      at: [12.7,-6.5],
      near: 0,
      slot: 'roof',
      color: '5f636b',
      layers: [[17.580000000000002,1.7],[23.200000000000003,0.06]]
    },
    {
      t: 'turned',
      at: [12.7,-6.5],
      near: 2,
      slot: 'trim',
      color: '7c828a',
      n: 6,
      layers: [[22.700000000000003,0.16],[23.1,0.2],[23.500000000000004,0.22],[24.000000000000004,0.03]]
    },
    { t: 'turned', at: [10.1,2.8], near: 0, layers: [[12.6,0.25],[13.4,1],[14.1,1.45],[18,1.45]] },
    { t: 'turned', at: [10.1,2.8], near: 0, slot: 'roof', color: '5f636b', layers: [[17.98,1.7],[23.8,0.06]] },
    {
      t: 'turned',
      at: [10.1,2.8],
      near: 2,
      slot: 'trim',
      color: '7c828a',
      n: 6,
      layers: [[23.3,0.16],[23.7,0.2],[24.1,0.22],[24.6,0.03]]
    },
    { t: 'turned', at: [10.1,12.8], near: 0, layers: [[12.6,0.25],[13.4,1],[14.1,1.45],[18,1.45]] },
    { t: 'turned', at: [10.1,12.8], near: 0, slot: 'roof', color: '5f636b', layers: [[17.98,1.7],[23.8,0.06]] },
    {
      t: 'turned',
      at: [10.1,12.8],
      near: 2,
      slot: 'trim',
      color: '7c828a',
      n: 6,
      layers: [[23.3,0.16],[23.7,0.2],[24.1,0.22],[24.6,0.03]]
    },
    { t: 'turned', at: [19.5,12.7], near: 0, layers: [[12.6,0.25],[13.4,1],[14.1,1.45],[18,1.45]] },
    { t: 'turned', at: [19.5,12.7], near: 0, slot: 'roof', color: '5f636b', layers: [[17.98,1.7],[23.8,0.06]] },
    {
      t: 'turned',
      at: [19.5,12.7],
      near: 2,
      slot: 'trim',
      color: '7c828a',
      n: 6,
      layers: [[23.3,0.16],[23.7,0.2],[24.1,0.22],[24.6,0.03]]
    },
    {
      t: 'turned',
      at: [25.8,8.3],
      near: 0,
      layers: [[12.200000000000001,0.25],[13.000000000000002,1],[13.700000000000001,1.45],[17.6,1.45]]
    },
    {
      t: 'turned',
      at: [25.8,8.3],
      near: 0,
      slot: 'roof',
      color: '5f636b',
      layers: [[17.580000000000002,1.7],[23.200000000000003,0.06]]
    },
    {
      t: 'turned',
      at: [25.8,8.3],
      near: 2,
      slot: 'trim',
      color: '7c828a',
      n: 6,
      layers: [[22.700000000000003,0.16],[23.1,0.2],[23.500000000000004,0.22],[24.000000000000004,0.03]]
    },
    { t: 'turned', at: [25,-9.9], layers: [[24.7,3.86],[25.3,4.25],[25.7,4.25],[25.72,3.6]] },
    {
      t: 'rods',
      near: 2,
      slot: 'wall',
      color: 'a8998a',
      lines: [
        [[29.05,25.6,-9.9],[29.05,26.7,-9.9],0.11],
        [[28.96149778297191,25.6,-9.057957652188074],[28.96149778297191,26.7,-9.057957652188074],0.11],
        [[28.699859103452532,25.6,-8.25271659554301],[28.699859103452532,26.7,-8.25271659554301],0.11],
        [[28.27651882721854,25.6,-7.519469728215484],[28.27651882721854,26.7,-7.519469728215484],0.11],
        [[27.709978955753375,25.6,-6.8902634568165535],[27.709978955753375,26.7,-6.8902634568165535],0.11],
        [[27.025,25.6,-6.392597114673024],[27.025,26.7,-6.392597114673024],0.11],
        [[26.251518827218536,25.6,-6.048221109004629],[26.251518827218536,26.7,-6.048221109004629],0.11],
        [[25.423340276233997,25.6,-5.872186323758494],[25.423340276233997,26.7,-5.872186323758494],0.11],
        [[24.576659723766003,25.6,-5.872186323758494],[24.576659723766003,26.7,-5.872186323758494],0.11],
        [[23.748481172781464,25.6,-6.048221109004628],[23.748481172781464,26.7,-6.048221109004628],0.11],
        [[22.975,25.6,-6.392597114673023],[22.975,26.7,-6.392597114673023],0.11],
        [[22.290021044246625,25.6,-6.8902634568165535],[22.290021044246625,26.7,-6.8902634568165535],0.11],
        [[21.72348117278146,25.6,-7.519469728215483],[21.72348117278146,26.7,-7.519469728215483],0.11],
        [[21.300140896547468,25.6,-8.252716595543008],[21.300140896547468,26.7,-8.252716595543008],0.11],
        [[21.03850221702809,25.6,-9.057957652188076],[21.03850221702809,26.7,-9.057957652188076],0.11],
        [[20.95,25.6,-9.9],[20.95,26.7,-9.9],0.11],
        [[21.03850221702809,25.6,-10.742042347811926],[21.03850221702809,26.7,-10.742042347811926],0.11],
        [[21.300140896547468,25.6,-11.54728340445699],[21.300140896547468,26.7,-11.54728340445699],0.11],
        [[21.72348117278146,25.6,-12.280530271784516],[21.72348117278146,26.7,-12.280530271784516],0.11],
        [[22.290021044246625,25.6,-12.909736543183447],[22.290021044246625,26.7,-12.909736543183447],0.11],
        [[22.974999999999998,25.6,-13.407402885326976],[22.974999999999998,26.7,-13.407402885326976],0.11],
        [[23.748481172781464,25.6,-13.751778890995372],[23.748481172781464,26.7,-13.751778890995372],0.11],
        [[24.576659723766003,25.6,-13.927813676241508],[24.576659723766003,26.7,-13.927813676241508],0.11],
        [[25.423340276233994,25.6,-13.927813676241508],[25.423340276233994,26.7,-13.927813676241508],0.11],
        [[26.251518827218536,25.6,-13.751778890995372],[26.251518827218536,26.7,-13.751778890995372],0.11],
        [[27.025,25.6,-13.407402885326977],[27.025,26.7,-13.407402885326977],0.11],
        [[27.709978955753375,25.6,-12.909736543183449],[27.709978955753375,26.7,-12.909736543183449],0.11],
        [[28.27651882721854,25.6,-12.280530271784517],[28.27651882721854,26.7,-12.280530271784517],0.11],
        [[28.699859103452532,25.6,-11.54728340445699],[28.699859103452532,26.7,-11.54728340445699],0.11],
        [[28.96149778297191,25.6,-10.742042347811928],[28.96149778297191,26.7,-10.742042347811928],0.11]
      ]
    },
    {
      t: 'turned',
      at: [25,-9.9],
      near: 1,
      slot: 'wall',
      color: 'a8998a',
      layers: [[26.6,3.8],[26.62,4.25],[26.9,4.25],[26.92,3.8]]
    },
    {
      t: 'dome',
      at: [23.4,-8.2],
      y: 25.2,
      r: 1.35,
      n: 10,
      drum: 3.2,
      wins: 4,
      rise: 2,
      shape: 'bell',
      dome: '6b7078',
      color: 'c3b4a4',
      finial: 'vane',
      finialH: 1.9
    },
    { t: 'flag', at: [26.4,25.4,-11], h: 7, near: 1, color: 'd9b23c' },
    { t: 'dormers', mass: 0, edges: [3], near: 1, n: 2, w: 1.2, h: 1.7, in: 0.05, roof: 'gable', u: 0.3 },
    { t: 'dormers', mass: 0, edges: [1], near: 1, n: 4, w: 1.1, h: 1.6, in: 0.05, roof: 'gable' },
    { t: 'relief', mass: 0, edge: 3, near: 2, x: 4.6, y: 13.4, w: 1.8, h: 3.4, d: 0.2, color: '8d6f5e' },
    { t: 'chimneys', near: 0, at: [[14.6,7.7,24.8,3.6,1.3,0]] },
    {
      t: 'chimneys',
      near: 1,
      at: [[19.2,-6,25.2,2.4,1.1,0],[19.2,8,24.4,2.4,1.1,0],[-12,-9.7,11.6,0.9,2,0],[-12.2,10.6,11.6,0.9,2,0],[4,-9.8,11.4,0.9,1.8,0],[2,10.2,11.2,0.9,1.8,0],[-28.1,-4.4,7.4,0.8,0.8,0],[-28,6.5,7.4,0.8,0.8,0]]
    },
    { t: 'dormers', mass: 3, edges: [0,2], near: 1, n: 6, w: 1.1, h: 1.3, in: 0.05, roof: 'gable' },
    { t: 'dormers', mass: 4, edges: [0,2], near: 1, n: 4, w: 1.1, h: 1.3, in: 0.05, roof: 'gable' },
    { t: 'gate', at: [-28,1], deg: -90, w: 6.2, h: 3.9, thick: 0.9, arches: [{"w":3,"h":3}], color: 'a09487', near: 1 },
    { t: 'door', mass: 0, edge: 3, w: 1.3, h: 2.4, steps: 2, head: 'flat', hood: 'pediment', near: 2, x: 5.4 },
    { t: 'door', mass: 3, edge: 2, w: 1.2, h: 2.2, steps: 1, head: 'flat', hood: false, near: 2 }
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
