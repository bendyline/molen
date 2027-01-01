// Church of Saint Joseph, Waterloo: Church of Saint Joseph in Waterloo, Belgium: the round brick royal chapel of the 1690s under a wide green copper dome with a tall dark lantern, with a two-storey stone porch of columns under a curved gable, and behind it the long slate-roofed nave of the later parish church.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'church_of_saint_joseph_waterloo',
  title: 'Church of Saint Joseph, Waterloo',
  anchor: [4.39699507,50.71748651],
  heading: 82.56859203,
  description: 'Church of Saint Joseph in Waterloo, Belgium: the round brick royal chapel of the 1690s under a wide green copper dome with a tall dark lantern, with a two-storey stone porch of columns under a curved gable, and behind it the long slate-roofed nave of the later parish church.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -15.6,
    z: -43.8,
    step: 6,
    nx: 7,
    h: [-1.1,-0.9,-0.8,-0.7,-0.6,-0.6,-0.5,-1,-0.8,-0.7,-0.6,-0.5,-0.5,-0.4,-0.9,-0.7,-0.6,-0.5,-0.4,-0.4,-0.3,-0.8,-0.6,-0.5,-0.4,-0.3,-0.3,-0.2,-0.7,-0.5,-0.4,-0.3,-0.1,-0.1,-0.1,-0.7,-0.5,-0.3,-0.2,0,0,0,-0.6,-0.4,-0.2,-0.1,0,0.1,0.1,-0.5,-0.3,-0.1,0,0.1,0.2,0.2,-0.4,-0.2,0,0.1,0.2,0.3,0.3,-0.3,-0.1,0.1,0.2,0.3,0.4,0.4,-0.2,0,0.2,0.3,0.4,0.5,0.5,-0.2,0,0.2,0.3,0.4,0.5,0.5,-0.1,0.1,0.2,0.3,0.4,0.5,0.5,-0.1,0.1,0.2,0.4,0.4,0.5,0.5,0,0.1,0.2,0.4,0.4,0.5,0.6,0,0.2,0.3,0.4,0.5,0.6,0.6]
  }
};

const design = {
  front: 2,
  deg: 0,
  tone: {
    wall: 'a37a60',
    wall2: 'cfbc94',
    trim: 'cfbc94',
    roof: '55585c',
    roof2: '8fb5a2',
    base: 'b0a084',
    glass: '3b4146',
    door: '4e3a2a',
    metal: '4c4c4a'
  },
  mat: {
    wall: 'brick',
    wall2: 'stone_limestone',
    trim: 'stone_limestone',
    roof: 'slate',
    roof2: 'metal_copper',
    base: 'stone_limestone'
  },
  masses: [
    {
      of: { circle: [0,-21.4,10.75,32] },
      h: 15.4,
      floors: 1,
      face: 'blank',
      base: { h: 1.1, out: 0.2 },
      courses: false,
      cornice: 'classical',
      corniceScale: 1.5,
      roof: { type: 'flat', slot: 'roof2' }
    },
    {
      of: { rect: [0.4,-3,13,44.6,0] },
      h: 10.8,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.7, h: 0.3, sillAt: 0.62, lights: [2,3], surround: 'arch' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 44, dir: 90, over: 0.35 }
    },
    {
      of: { rect: [0.4,-32.3,8,4.6,0] },
      h: 14.6,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: { h: 1.1 },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-8.6,-0.4,4.6,39.6,0] },
      h: 6.6,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.7, h: 0.55, sillAt: 0.26, lights: [2,3], surround: 'arch' },
      pilasters: { bay: 4.6, w: 0.6, d: 0.35, caps: false },
      cornice: 'eaves',
      roof: { type: 'shed', down: 180, rise: 3, over: 0.35 }
    },
    {
      of: { rect: [8.7,-0.4,4.6,39.6,0] },
      h: 6.6,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.7, h: 0.55, sillAt: 0.26, lights: [2,3], surround: 'arch' },
      pilasters: { bay: 4.6, w: 0.6, d: 0.35, caps: false },
      cornice: 'eaves',
      roof: { type: 'shed', down: 0, rise: 3, over: 0.35 }
    },
    {
      of: { ring: [[-5.7,18],[-5.9,34.4],[-3.4,36.9],[3.1,37],[5.5,34.5],[5.8,18]] },
      h: 10.4,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.7, h: 0.5, sillAt: 0.32, lights: [2,4], surround: 'arch' },
      pilasters: { bay: 4.6, w: 0.6, d: 0.35, caps: false },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 44, over: 0.35 }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [0,-21.4],
      y: 15.7,
      r: 10.5,
      drum: 0.9,
      rise: 8.4,
      wins: 0,
      ribs: 24,
      ribColor: '86ad9a',
      slot: 'wall2',
      dome: '8fb5a2',
      roofSlot: 'roof2'
    },
    {
      t: 'tower',
      at: [0,-21.4],
      n: 8,
      w: 6.4,
      y: 24,
      h: 1.3,
      stages: 1,
      belfry: false,
      faces: [null],
      slot: 'roof',
      color: '555a56',
      cornice: 'simple',
      top: 'none'
    },
    {
      t: 'tower',
      at: [0,-21.4],
      n: 8,
      w: 4.7,
      y: 25.2,
      h: 6.2,
      stages: 1,
      faces: [null],
      belfry: { n: 1, bay: 99, w: 0.95, h: 0.6, sillAt: 0.16, head: 'round', lights: [1,6], surround: 'none', glass: '2b2d2e' },
      slot: 'roof',
      color: '4d504e',
      cornice: 'classical',
      top: 'dome',
      topH: 2.2,
      topColor: '6f8f84',
      over: 0.5,
      finial: false
    },
    {
      t: 'turned',
      at: [0,-21.4],
      n: 10,
      slot: 'roof',
      color: '4d504e',
      layers: [[33.2,0.8],[34.3,0.75],[34.35,1],[34.9,0.7],[35.4,0.1]]
    },
    { t: 'finial', at: [0,35.2,-21.4], h: 2.4, kind: 'cross', color: '4d504e' },
    {
      t: 'portico',
      mass: 2,
      edge: 2,
      w: 7.8,
      y: 1.1,
      h: 7.6,
      depth: 2.9,
      n: 4,
      cols: 4,
      r: 0.42,
      order: 'corinthian',
      entab: 1.2,
      ped: 2.1,
      rows: 2,
      steps: 5,
      color: 'd8c69f',
      roofColor: 'b9a781',
      back: 0.1
    },
    { t: 'front', mass: 2, edge: 2, w: 8.6, y: 14.6, h: 2.5, thick: 1.2, out: 0.3, shape: 'arch', trim: 'd8c69f' },
    { t: 'relief', mass: 2, edge: 2, x: 0.8, w: 0.6, y: 10.4, h: 4, d: 0.28, color: 'd8c69f' },
    { t: 'relief', mass: 2, edge: 2, x: 2.3, w: 0.6, y: 10.4, h: 4, d: 0.28, color: 'd8c69f' },
    { t: 'relief', mass: 2, edge: 2, x: 5.7, w: 0.6, y: 10.4, h: 4, d: 0.28, color: 'd8c69f' },
    { t: 'relief', mass: 2, edge: 2, x: 7.2, w: 0.6, y: 10.4, h: 4, d: 0.28, color: 'd8c69f' },
    { t: 'window', mass: 2, edge: 2, y: 11, w: 1.7, h: 2.6, head: 'round', surround: 'arch', lights: [2,3] },
    { t: 'door', mass: 2, edge: 2, y: 1.1, w: 1.8, h: 3.6, head: 'round', surround: 'arch' },
    { t: 'window', mass: 0, edge: 21, y: 10.6, w: 1.3, h: 1.5, head: 'round', surround: 'arch', lights: [1,1], near: 1 },
    { t: 'window', mass: 0, edge: 26, y: 10.6, w: 1.3, h: 1.5, head: 'round', surround: 'arch', lights: [1,1], near: 1 },
    {
      t: 'tower',
      at: [0.4,-7.6],
      n: 8,
      w: 1.9,
      y: 15.6,
      h: 3.2,
      stages: 1,
      belfry: false,
      faces: [null],
      slot: 'roof',
      color: '4d5054',
      cornice: 'simple',
      top: 'spire',
      topH: 9.6,
      topColor: '4d5054',
      finial: 'cross',
      finialH: 1.4
    },
    { t: 'door', mass: 4, edge: 1, x: 6, w: 1.3, h: 2.6 },
    { t: 'door', mass: 3, edge: 3, x: 33, w: 1.3, h: 2.6 }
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
