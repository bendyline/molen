// Sababurg: Sababurg in the Reinhardswald: a sandstone hilltop castle with two round towers under bulbous slate caps, a palace with stepped gables and a low modern hotel wing in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sababurg',
  title: 'Sababurg',
  anchor: [9.5371389,51.5436719],
  heading: 41,
  description: 'Sababurg in the Reinhardswald: a sandstone hilltop castle with two round towers under bulbous slate caps, a palace with stepped gables and a low modern hotel wing in front.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-14.2,-10.92],[-11.57,-12.72],[-9.41,-28.36],[-19.91,-21.46],[-20.84,-19.42]]}],
  parts: [],
  ground: {
    x: -34.3,
    z: -44.3,
    step: 6,
    nx: 13,
    h: [-2,-1.9,-1.7,-1.7,-1.7,-1.7,-1.9,-2,-2.2,-2.5,-2.8,-3.2,-3.7,-1.7,-1.6,-1.5,-1.4,-1.4,-1.5,-1.5,-1.7,-1.8,-2.1,-2.4,-2.8,-3.3,-1.4,-1.3,-1.3,-1.2,-1.1,-1.2,-1.3,-1.4,-1.6,-1.8,-2.1,-2.5,-2.9,-1.2,-1.1,-1,-1,-0.9,-0.9,-1,-1.2,-1.3,-1.5,-1.8,-2.2,-2.7,-1,-0.9,-0.9,-0.8,-0.8,-0.8,-0.8,-1,-1.1,-1.3,-1.5,-1.9,-2.4,-0.9,-0.8,-0.7,-0.7,-0.6,-0.6,-0.6,-0.7,-0.8,-1,-1.3,-1.7,-2.2,-0.8,-0.6,-0.6,-0.5,-0.4,-0.4,-0.4,-0.4,-0.6,-0.8,-1,-1.5,-2.2,-0.7,-0.6,-0.5,-0.3,-0.2,-0.2,-0.1,-0.2,-0.4,-0.6,-1,-1.5,-2.1,-0.7,-0.6,-0.4,-0.2,0,0.1,0,-0.1,-0.2,-0.6,-1,-1.5,-2.2,-0.8,-0.6,-0.4,-0.2,0.1,0.1,0.1,0,-0.2,-0.6,-1,-1.7,-2.4,-0.9,-0.7,-0.5,-0.2,0,0.1,0.1,-0.1,-0.3,-0.6,-1.2,-1.8,-2.5,-1.1,-0.9,-0.6,-0.4,-0.1,-0.1,-0.1,-0.1,-0.4,-0.9,-1.4,-2.1,-2.9,-1.4,-1.2,-0.9,-0.7,-0.5,-0.3,-0.3,-0.4,-0.7,-1.2,-1.7,-2.4,-3.2,-1.8,-1.6,-1.3,-1.1,-0.9,-0.8,-0.8,-0.9,-1.1,-1.6,-2.1,-2.7,-3.6,-2.5,-2.1,-1.9,-1.7,-1.4,-1.4,-1.4,-1.5,-1.8,-2.1,-2.6,-3.3,-4,-3.2,-2.9,-2.6,-2.3,-2.2,-2.1,-2.1,-2.2,-2.4,-2.8,-3.2,-3.9,-4.7]
  }
};

const design = {
  front: 0,
  tone: { wall: 'a68c6a', trim: 'bda988', roof: '4d5258', base: '7d6c55', glass: '343c44', wall2: 'e4dac4', door: '4a3424' },
  mat: { wall: 'stone_sandstone', wall2: 'stucco', roof: 'slate' },
  masses: [
    {
      of: { rect: [10.8,-18,18.4,28,0] },
      h: 17,
      floors: 4,
      face: { style: 'tudor', head: 'flat', bay: 3.6, w: 1.5, h: 0.5, surround: 'flat', edge: 1.6 },
      courses: [2],
      cornice: 'simple',
      roof: { type: 'gable', pitch: 48, dir: 90, verge: 'stepped' }
    },
    {
      of: { circle: [2.4,-1.8,6.1,16,11.25] },
      h: 24,
      y: 0.02,
      floors: 6,
      face: { style: 'tudor', head: 'flat', bay: 4.6, w: 1, h: 0.42, edge: 0.3 },
      courses: [5],
      cornice: 'corbel',
      roof: { type: 'none' }
    },
    {
      of: { circle: [3,-33.6,6,16,11.25] },
      h: 25,
      y: 0.02,
      floors: 6,
      face: { style: 'tudor', head: 'flat', bay: 4.6, w: 1, h: 0.42, edge: 0.3 },
      courses: [5],
      cornice: 'corbel',
      roof: { type: 'none' }
    },
    {
      of: { ring: [[-13.1,21.8],[-8,13.6],[-1.2,7.1],[14.9,17.2],[12.6,21.6],[4,33.3]] },
      h: 9.6,
      floors: 3,
      slot: 'wall2',
      face: { style: 'ribbon', bay: 3.2, w: 2.5, h: 0.5 },
      courses: [1,2],
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { ring: [[-27.9,8.7],[-22.5,2.2],[-19.4,4.6],[-9.9,-4.8],[-3.7,0.3],[-1.2,7.1],[-8,13.6],[-13.1,21.8],[-24.4,12.4]] },
      h: 11,
      floors: 3,
      face: { style: 'cottage', bay: 3.6, w: 1.2 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 46, color: '7a4a3c' }
    },
    {
      of: { ring: [[14.9,17.2],[21,8.9],[28.4,14],[21.1,27.1],[12.6,21.6]] },
      h: 6.5,
      floors: 2,
      face: { style: 'cottage', bay: 3.4, w: 1.1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42 }
    },
    {
      of: 'plan',
      h: 7,
      floors: 2,
      face: { style: 'cottage', bay: 3.6 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 45, color: '7a4a3c' }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [2.4,-1.8],
      y: 24,
      r: 6.5,
      n: 'round',
      drum: 0.5,
      rise: 7.6,
      shape: 'bell',
      ribs: 12,
      ribColor: '454c55',
      wins: 0,
      dome: '454c55',
      lantern: 2.6,
      lanternR: 1.1,
      finial: 'spire',
      finialH: 3.4
    },
    {
      t: 'dome',
      at: [3,-33.6],
      y: 25,
      r: 6.4,
      n: 'round',
      drum: 0.5,
      rise: 7.4,
      shape: 'bell',
      ribs: 12,
      ribColor: '454c55',
      wins: 0,
      dome: '454c55',
      lantern: 2.6,
      lanternR: 1.1,
      finial: 'spire',
      finialH: 3.4
    },
    {
      t: 'front',
      mass: 0,
      edge: 0,
      u: 0.7,
      shape: 'baroque',
      w: 10,
      h: 8.5,
      thick: 0.7,
      finial: 'ball',
      urns: false,
      holes: [{"x":-1.6,"y":1.4,"w":1.1,"h":1.7},{"x":1.6,"y":1.4,"w":1.1,"h":1.7},{"x":0,"y":4.4,"w":0.9,"h":1.4}]
    },
    { t: 'gable', mass: 0, edge: 1, u: 0.28, w: 6, h: 2, rise: 4.6, window: true },
    { t: 'gable', mass: 0, edge: 1, u: 0.68, w: 6, h: 2, rise: 4.6, window: true },
    { t: 'gable', mass: 0, edge: 3, u: 0.5, w: 7, h: 2, rise: 5, window: true },
    { t: 'canopy', mass: 3, edges: [3,4], w: 11, depth: 1.5, y: 5.9, thick: 0.18, color: 'd59a2e', near: 1 },
    { t: 'balcony', mass: 3, edges: [3,4], w: 12, depth: 1.6, y: 3.2, near: 2 },
    { t: 'chimneys', at: [[-18,8,18.5],[-8,6,18.5],[10,-12,30],[12,-24,30]] },
    { t: 'dormers', mass: 4, edges: [3,7], n: 2, w: 1.4, h: 1.3, roof: 'gable' },
    { t: 'ivy', path: [[-0.2,3.9],[4.6,3.9]], y: 6, h: 14, thick: 0.25, color: '7c3f35', seed: 3, near: 1 },
    { t: 'ivy', path: [[3,4.3],[8,2.4]], y: 6, h: 9, thick: 0.25, color: '7c3f35', seed: 4, near: 1 },
    { t: 'wall', path: [[-30,10],[-14,25],[3,37],[13,25],[22,29],[30,14]], h: 2.6, thick: 0.8, color: 'a39278' }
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
