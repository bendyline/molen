// Kisimul Castle: Castle of the MacNeils on a rock in Castlebay, Barra. A square keep of grey rubble stands at one corner of an irregular curtain wall, with a slated hall, a small tower and low ranges built against the wall inside.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kisimul_castle',
  title: 'Kisimul Castle',
  anchor: [-7.4874612,56.9521617],
  heading: 16,
  description: 'Castle of the MacNeils on a rock in Castlebay, Barra. A square keep of grey rubble stands at one corner of an irregular curtain wall, with a slated hall, a small tower and low ranges built against the wall inside.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[12.12,11.66],[10.34,3.03],[2.21,4.85],[3.97,13.32]]}], parts: [] };

const design = {
  front: 0,
  bury: 2.5,
  tone: {
    wall: '978d7b',
    wall2: 'b9ae96',
    roof: '8b8578',
    roof2: '46444a',
    trim: 'c9c0ad',
    base: '8d8575',
    glass: '333a3e',
    door: '5b4631'
  },
  mat: {
    wall: 'stone_drywall',
    wall2: 'stone_drywall',
    roof: 'slate',
    roof2: 'metal_painted',
    trim: 'stone_limestone',
    base: 'stone_drywall'
  },
  masses: [
    {
      of: 'plan',
      h: 14.2,
      floors: [4.6,3.4,3.2,3],
      face: { style: 'slits', bay: 4, w: 0.55, h: 0.3, skip: [0] },
      base: { h: 1.4, out: 0.3 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 2.9, gap: 1.3, h: 1.5 } }
    },
    {
      of: {
        ring: [[4.5,13.9],[-5.2,15.6],[-6.6,13.7],[-10.1,13.9],[-18.7,9.1],[-16.2,0.7],[-14.3,-2.7],[-12.9,-3.3],[-6.4,-10.5],[-5.1,-11.8],[-3.1,-14],[-0.7,-16.2],[3.1,-15.6],[16,-11.5],[15.2,-0.3],[10.6,3.4],[9.66,2.23],[13.75,-1.06],[14.42,-10.43],[2.75,-14.14],[-0.22,-14.61],[-2.04,-12.94],[-4.01,-10.76],[-5.31,-9.47],[-12.01,-2.05],[-13.24,-1.52],[-14.81,1.29],[-16.92,8.38],[-9.75,12.38],[-5.87,12.16],[-4.54,13.96],[4.24,12.42]]
      },
      h: 5.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.9, out: 0.25 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 1.1 }
    },
    {
      of: { rect: [-4.2,-5.7,14.6,7.6,-44.5] },
      h: 5.4,
      floors: 2,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.4, w: 0.8, h: 0.4 },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 44, over: 0.1, verge: 'coped' }
    },
    {
      of: { ring: [[1.7,-12.1],[2.9,-13.8],[3.1,-15.1],[0.7,-15.8],[-0.6,-15.6],[-2.8,-13.4],[-1.5,-11.9]] },
      h: 9.2,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { ring: [[3.4,-8.9],[14.6,-5.9],[15.2,-10.9],[3.2,-14.4]] },
      h: 3.5,
      floors: 1,
      face: { style: 'cottage', bay: 3.6, w: 0.8, h: 0.4 },
      base: false,
      cornice: 'none',
      roof: { type: 'shed', down: 104, rise: 1.3, slot: 'roof2', color: '46444a' }
    },
    {
      of: { ring: [[8.5,-7.2],[6.5,-4.2],[6,-1.2],[14.4,-0.9],[14.5,-5.7]] },
      h: 2.9,
      floors: 1,
      face: { style: 'cottage', bay: 3.4, w: 0.8, h: 0.4 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.25, slot: 'roof2', color: '55514d' }
    },
    {
      of: { rect: [-1.5,11.2,8.8,5.2,-9] },
      h: 3.7,
      floors: 1,
      face: { style: 'cottage', bay: 2.9, w: 0.8, h: 0.42 },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 44, over: 0.1, verge: 'coped', color: '8a7763' }
    },
    {
      of: { rect: [-12.6,8.5,8.8,5.4,30.5] },
      h: 3.7,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 2.9, w: 0.8, h: 0.42 },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 42, over: 0.1, verge: 'coped', color: '8a7763' }
    },
    {
      of: { rect: [-11.5,1.4,7,4.2,42] },
      h: 3.4,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.7, h: 0.42 },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 42, over: 0.1, verge: 'coped' }
    }
  ],
  parts: [
    { t: 'dormers', mass: 2, edge: 0, n: 3, w: 1.7, h: 1.5, roof: 'shed', color: 'e4dfd2', trim: 'e4dfd2' },
    { t: 'door', mass: 0, edge: 1, x: 2, y: 5.9, w: 1.15, h: 2.3, head: 'round', surround: 'arch', trim: '8d8575' },
    { t: 'relief', mass: 0, edge: 1, x: 2.5, w: 1.5, y: 14.3, h: 1.4, d: 0.75, slot: 'wall', color: '978d7b' },
    { t: 'relief', mass: 0, edge: 1, x: 2.05, w: 0.32, y: 13.7, h: 0.6, d: 0.6, slot: 'wall', color: '8d8575' },
    { t: 'relief', mass: 0, edge: 1, x: 2.95, w: 0.32, y: 13.7, h: 0.6, d: 0.6, slot: 'wall', color: '8d8575' },
    { t: 'window', mass: 0, edge: 1, x: 5.6, y: 8.8, w: 0.7, h: 1.2, head: 'flat', surround: 'none' },
    { t: 'window', mass: 0, edge: 0, x: 4.6, y: 9.4, w: 0.7, h: 1.2, head: 'flat', surround: 'none' },
    { t: 'box', at: [8.05,5.72,2.44], size: [2.5,0.16,1.7], deg: 167.4, slot: 'door', color: '7a6549' },
    {
      t: 'sheet',
      slot: 'door',
      color: '7a6549',
      faces: [[[9.3,5.8,1.4],[9.65,5.8,2.9],[12.6,4.7,2.15],[12.25,4.7,0.65]]]
    },
    {
      t: 'rods',
      near: 1,
      color: '7a6549',
      lines: [
        [[9.3,5.8,1.4],[9.3,6.8,1.4],0.05],
        [[6.8,5.8,1.95],[6.8,6.8,1.95],0.05],
        [[6.8,6.8,1.95],[9.3,6.8,1.4],0.05],
        [[6.8,6.3,1.95],[9.3,6.3,1.4],0.04],
        [[9.3,6.8,1.4],[12.25,5.7,0.65],0.05],
        [[9.3,6.3,1.4],[12.25,5.2,0.65],0.04],
        [[6.9,0,2.05],[6.9,5.8,2.05],0.09],
        [[9.2,0,1.55],[9.2,5.8,1.55],0.09]
      ]
    },
    { t: 'gate', at: [13.05,1.75], deg: -38.8, w: 2.8, h: 3.2, thick: 0.6, arches: [{"w":1.3,"h":2.2}], cornice: 'none' },
    { t: 'box', at: [12.9,-1,1.6], size: [1.6,3.3,0.4], deg: -38.8, slot: 'trim', color: '4a3a2b' },
    {
      t: 'chimneys',
      at: [[2.35,10.6,7.4,0.8,0.8,-9],[-5.3,11.8,7.4,0.8,0.8,-9],[-16.1,6.5,7.2,0.8,0.8,30]],
      from: 4,
      color: '978d7b'
    },
    { t: 'flag', at: [3.1,5.6], y: 14.2, h: 6, color: '3f74b8' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
