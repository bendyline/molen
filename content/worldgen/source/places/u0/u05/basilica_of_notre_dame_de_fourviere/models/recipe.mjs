// Basilica of Notre-Dame de Fourvière: The Basilica of Notre-Dame de Fourvière on the hill above Lyon (1872 to 1884): a white fortress-like church with four eight-sided towers under crown-shaped tops, a high arcaded apse with a bronze Saint Michael on its roof, and beside it the old chapel whose bell tower carries a golden Virgin.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'basilica_of_notre_dame_de_fourviere',
  title: 'Basilica of Notre-Dame de Fourvière',
  anchor: [4.8225427,45.7622917],
  heading: 96,
  description: 'The Basilica of Notre-Dame de Fourvière on the hill above Lyon (1872 to 1884): a white fortress-like church with four eight-sided towers under crown-shaped tops, a high arcaded apse with a bronze Saint Michael on its roof, and beside it the old chapel whose bell tower carries a golden Virgin.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'e3dccc',
    wall2: 'd9cfb8',
    trim: 'eae4d6',
    roof: '9aa09a',
    roof2: '6f7674',
    base: 'cfc5b0',
    glass: '3d4650',
    door: '5a4632',
    gold: 'e0a93c',
    metal: '4f5a55'
  },
  mat: {
    wall: 'stone_limestone',
    wall2: 'stone_limestone',
    trim: 'stone_limestone',
    roof: 'metal_copper',
    roof2: 'slate',
    base: 'stone_limestone'
  },
  masses: [
    {
      of: { ring: [[11.4,33.4],[11.4,-18],[-12,-18],[-12,33.4]] },
      h: 24.6,
      floors: [9,15.6],
      face: { style: 'arched', bay: 10.2, w: 3.4, h: 0.62, surround: 'arch', rows: { "0": { w: 1.6, h: 0.4 } } },
      base: { h: 2, out: 0.4 },
      courses: true,
      cornice: 'corbel',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 1.2, crenel: { w: 0.8, gap: 0.8, h: 0.9, t: 0.4 } }
    },
    {
      of: { ring: [[9,33.3],[9,-19],[-9.8,-19],[-9.8,33.3]] },
      y: 24,
      h: 6.4,
      floors: 1,
      face: { style: 'arched', bay: 5.1, w: 1.6, h: 0.6 },
      base: false,
      cornice: 'corbel',
      roof: { type: 'gable', dir: 90, pitch: 24, verge: 'coped', gables: [], maxGable: 1 }
    },
    {
      of: { circle: [-0.6,-28.6,11.4,12,15] },
      h: 9.6,
      floors: 1,
      face: { style: 'arched', n: 1, bay: 9, w: 2.2, h: 0.6, surround: 'arch' },
      base: { h: 2, out: 0.5 },
      cornice: 'corbel',
      corniceScale: 1.4,
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { circle: [-0.6,-28,9.2,12,15] },
      h: 28.6,
      floors: [10,4,14.6],
      face: {
        style: 'arched',
        n: 1,
        bay: 9,
        w: 1.7,
        h: 0.78,
        surround: 'arch',
        rows: { "0": { none: true, n: 0 }, "1": { none: true, n: 0 } }
      },
      base: false,
      courses: true,
      cornice: 'corbel',
      corniceScale: 1.8,
      roof: { type: 'saucer', rise: 5, ribs: '8a918b', finial: false }
    },
    {
      near: 1,
      of: { circle: [14,7.8,4.6,8,22.5] },
      h: 15,
      floors: 2,
      face: { style: 'arched', n: 1, bay: 9, w: 1.3, h: 0.6 },
      cornice: 'corbel',
      roof: { type: 'saucer', rise: 2.4 }
    },
    {
      of: { rect: [-0.8,35.4,18.6,5] },
      y: 17.4,
      h: 9.4,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1.8, h: 0.7, surround: 'arch' },
      base: false,
      cornice: 'classical',
      roof: { type: 'gable', dir: 90, rise: 6, verge: 'coped', maxGable: 24 }
    },
    {
      of: { ring: [[34.1,13.4],[34.1,-26.6],[29.2,-28.6],[19,-28.1],[16.6,-1.5],[19.4,12.3]] },
      h: 10,
      floors: 2,
      slot: 'wall2',
      color: 'd2bf9b',
      face: { style: 'arched', bay: 5.4, w: 1.5, h: 0.55 },
      base: { h: 1 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 24, slot: 'roof2' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [13.2,-21.3],
      n: 8,
      deg: 22.5,
      r: 4.4,
      h: 39.1,
      stages: [2,2,2,1.7],
      shrink: 0.985,
      belfry: { n: 1, w: 1.35, h: 0.8 },
      face: { style: 'slits', n: 1, bay: 9, w: 0.7, h: 0.4 },
      top: 'none',
      cornice: 'corbel'
    },
    { t: 'turned', at: [13.2,-21.3], slot: 'trim', n: 8, deg: 22.5, layers: [[38.9,4.1],[40.3,5],[41.8,5.35]] },
    {
      t: 'turned',
      at: [13.2,-21.3],
      slot: 'roof2',
      color: '4c5654',
      n: 6,
      layers: [[41.78,3.6],[42.9,1],[49,0.16]],
      capBottom: false
    },
    {
      near: 1,
      t: 'rods',
      slot: 'roof2',
      color: '4c5654',
      lines: [[[13.2,48.8,-21.3],[13.2,52,-21.3],0.14],[[12.1,50.8,-21.3],[14.299999999999999,50.8,-21.3],0.14]]
    },
    {
      near: 2,
      t: 'turned',
      at: [13.2,-21.3],
      slot: 'trim',
      n: 8,
      deg: 22.5,
      layers: [[41.75,5.35],[42.6,5.45],[42.6,4.9],[41.82,4.8]]
    },
    {
      t: 'tower',
      at: [-13.7,-21.4],
      n: 8,
      deg: 22.5,
      r: 4.4,
      h: 39.1,
      stages: [2,2,2,1.7],
      shrink: 0.985,
      belfry: { n: 1, w: 1.35, h: 0.8 },
      face: { style: 'slits', n: 1, bay: 9, w: 0.7, h: 0.4 },
      top: 'none',
      cornice: 'corbel'
    },
    { t: 'turned', at: [-13.7,-21.4], slot: 'trim', n: 8, deg: 22.5, layers: [[38.9,4.1],[40.3,5],[41.8,5.35]] },
    {
      t: 'turned',
      at: [-13.7,-21.4],
      slot: 'roof2',
      color: '4c5654',
      n: 6,
      layers: [[41.78,3.6],[42.9,1],[49,0.16]],
      capBottom: false
    },
    {
      near: 1,
      t: 'rods',
      slot: 'roof2',
      color: '4c5654',
      lines: [[[-13.7,48.8,-21.4],[-13.7,52,-21.4],0.14],[[-14.799999999999999,50.8,-21.4],[-12.6,50.8,-21.4],0.14]]
    },
    {
      near: 2,
      t: 'turned',
      at: [-13.7,-21.4],
      slot: 'trim',
      n: 8,
      deg: 22.5,
      layers: [[41.75,5.35],[42.6,5.45],[42.6,4.9],[41.82,4.8]]
    },
    {
      t: 'tower',
      at: [-14.4,36.1],
      n: 8,
      deg: 22.5,
      r: 4.4,
      h: 37.5,
      stages: [2,2,2,1.7],
      shrink: 0.985,
      belfry: { n: 1, w: 1.35, h: 0.8 },
      face: { style: 'slits', n: 1, bay: 9, w: 0.7, h: 0.4 },
      top: 'none',
      cornice: 'corbel'
    },
    {
      t: 'turned',
      at: [-14.4,36.1],
      slot: 'trim',
      n: 8,
      deg: 22.5,
      layers: [[37.3,4.1],[38.699999999999996,5],[40.199999999999996,5.35]]
    },
    {
      t: 'turned',
      at: [-14.4,36.1],
      slot: 'roof2',
      color: '4c5654',
      n: 6,
      layers: [[40.18,3.6],[41.3,1],[47.4,0.16]],
      capBottom: false
    },
    {
      near: 1,
      t: 'rods',
      slot: 'roof2',
      color: '4c5654',
      lines: [[[-14.4,47.2,36.1],[-14.4,50.4,36.1],0.14],[[-15.5,49.2,36.1],[-13.3,49.2,36.1],0.14]]
    },
    {
      near: 2,
      t: 'turned',
      at: [-14.4,36.1],
      slot: 'trim',
      n: 8,
      deg: 22.5,
      layers: [[40.15,5.35],[41,5.45],[41,4.9],[40.22,4.8]]
    },
    {
      t: 'tower',
      at: [12.7,36.4],
      n: 8,
      deg: 22.5,
      r: 4.4,
      h: 37.5,
      stages: [2,2,2,1.7],
      shrink: 0.985,
      belfry: { n: 1, w: 1.35, h: 0.8 },
      face: { style: 'slits', n: 1, bay: 9, w: 0.7, h: 0.4 },
      top: 'none',
      cornice: 'corbel'
    },
    {
      t: 'turned',
      at: [12.7,36.4],
      slot: 'trim',
      n: 8,
      deg: 22.5,
      layers: [[37.3,4.1],[38.699999999999996,5],[40.199999999999996,5.35]]
    },
    {
      t: 'turned',
      at: [12.7,36.4],
      slot: 'roof2',
      color: '4c5654',
      n: 6,
      layers: [[40.18,3.6],[41.3,1],[47.4,0.16]],
      capBottom: false
    },
    {
      near: 1,
      t: 'rods',
      slot: 'roof2',
      color: '4c5654',
      lines: [[[12.7,47.2,36.4],[12.7,50.4,36.4],0.14],[[11.6,49.2,36.4],[13.799999999999999,49.2,36.4],0.14]]
    },
    {
      near: 2,
      t: 'turned',
      at: [12.7,36.4],
      slot: 'trim',
      n: 8,
      deg: 22.5,
      layers: [[40.15,5.35],[41,5.45],[41,4.9],[40.22,4.8]]
    },
    { near: 1, t: 'statue', at: [-0.6,-28], y: 33, h: 5, pedestal: [1.6,1.6], color: '6f9a88' },
    { near: 1, t: 'finial', at: [-0.4,31.25,-17], h: 6, kind: 'cross', color: '4c5654' },
    { near: 1, t: 'finial', at: [-0.8,32.6,37], h: 3, kind: 'cross', color: '4c5654' },
    {
      t: 'gate',
      at: [-0.8,35.8],
      deg: 0,
      w: 18.4,
      h: 17.4,
      thick: 4.6,
      arches: [{"u":0.2,"w":3.8,"h":13.4},{"u":0.5,"w":4.4,"h":14.4},{"u":0.8,"w":3.8,"h":13.4}],
      cornice: 'classical'
    },
    { t: 'steps', mass: 0, edge: 0, w: 1, n: 2, near: 3 },
    { near: 1, t: 'column', at: [-8.200000000000001,38.6], h: 11, r: 0.55, order: 'corinthian', color: 'b9a692' },
    { near: 1, t: 'column', at: [-3.8,38.6], h: 11, r: 0.55, order: 'corinthian', color: 'b9a692' },
    { near: 1, t: 'column', at: [2.2,38.6], h: 11, r: 0.55, order: 'corinthian', color: 'b9a692' },
    { near: 1, t: 'column', at: [6.6000000000000005,38.6], h: 11, r: 0.55, order: 'corinthian', color: 'b9a692' },
    { near: 1, t: 'buttresses', mass: 0, edges: [1,3], bay: 10.2, w: 2.2, d: 1.5, h: 22 },
    { near: 1, t: 'buttresses', mass: 2, edges: 'all', n: 1, w: 1.1, d: 1.2, h: 8 },
    {
      t: 'tower',
      at: [29.5,7.1],
      w: 8.2,
      h: 19.6,
      stages: [2,1],
      belfry: { n: 2, w: 1.2, h: 0.6 },
      slot: 'wall2',
      color: 'd2bf9b',
      cornice: 'classical',
      top: 'flat',
      parapet: 0.8,
      deg: 0
    },
    {
      t: 'cupola',
      at: [29.5,7.1],
      y: 19.8,
      r: 3.3,
      n: 8,
      columns: 0,
      wins: 8,
      drum: 5,
      rise: 5,
      shape: 'dome',
      color: 'd2bf9b',
      dome: '6d7472',
      roofSlot: 'roof2',
      ribs: 8,
      ribColor: '8b918c',
      finial: false
    },
    { near: 1, t: 'statue', at: [29.5,7.1], y: 29.2, h: 5.6, pedestal: [1.7,1.9], color: 'e0a93c' }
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
