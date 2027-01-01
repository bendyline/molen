// St. Stanislaus Kostka Church (St. Louis, Missouri): St. Stanislaus Kostka: a dark red brick Romanesque church with two front towers that turn octagonal under green copper spires, a gabled centre with a round window, brick corbel bands, gabled cross arms and a grey roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_stanislaus_kostka_church_st_louis_missouri',
  title: 'St. Stanislaus Kostka Church (St. Louis, Missouri)',
  anchor: [-90.20607514,38.64203526],
  heading: 104.03624347,
  description: 'St. Stanislaus Kostka: a dark red brick Romanesque church with two front towers that turn octagonal under green copper spires, a gabled centre with a round window, brick corbel bands, gabled cross arms and a grey roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 17,
  ground: false,
  tone: { wall: '84453a', trim: 'bcb2a0', roof: '747a82', base: 'a89c8a', glass: '303a48', door: '4a2e22', gold: 'c0983c' },
  mat: { wall: 'brick', roof: 'shingle_asphalt', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-1.6,1.4,18.6,38,0] },
      h: 12.6,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 1.3, h: 0.66, sillAt: 0.18, frame: 'bcb2a0', surround: 'arch', trim: 'a8705c' },
      faces: { "0": 'blank' },
      cornice: 'corbel',
      corniceColor: 'a8705c',
      base: { h: 1.6, out: 0.15, color: 'a89c8a' },
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.25, gableColor: '84453a', verge: 'coped' }
    },
    {
      of: { rect: [0,-1.4,27,11.2,0] },
      y: 0.02,
      h: 12.6,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 1.3, h: 0.66, sillAt: 0.18, frame: 'bcb2a0', surround: 'arch', trim: 'a8705c' },
      cornice: 'corbel',
      corniceColor: 'a8705c',
      base: { h: 1.6, out: 0.15 },
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.25, gableColor: '84453a', verge: 'coped' }
    },
    {
      of: { apse: [-1.6,-17.4,6.4,180,7,0] },
      y: 0.04,
      h: 11,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1.3, h: 0.66, sillAt: 0.18, frame: 'bcb2a0', surround: 'arch', trim: 'a8705c' },
      cornice: 'corbel',
      corniceColor: 'a8705c',
      roof: { type: 'hip', pitch: 34, over: 0.4 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-10.4,18.6],
      w: 5.4,
      h: 19.6,
      stages: [1.5,1,1],
      belfry: false,
      buttress: false,
      quoins: false,
      top: 'none',
      color: '84453a'
    },
    { t: 'box', at: [-10.4,9,18.6], size: [5.75,0.45,5.75], color: 'a8705c' },
    { t: 'box', at: [-10.4,15,18.6], size: [5.75,0.45,5.75], color: 'a8705c' },
    { t: 'box', at: [-10.4,19.2,18.6], size: [5.75,0.45,5.75], color: 'a8705c' },
    { t: 'rose', at: [-10.4,21.35], deg: 0, y: 17.3, r: 0.6, petals: 8 },
    { t: 'window', at: [-10.4,21.34], deg: 0, y: 10.4, w: 0.8, h: 2.4, head: 'round', frame: 'bcb2a0' },
    { t: 'window', at: [-10.4,21.34], deg: 0, y: 3.6, w: 0.8, h: 2.4, head: 'round', frame: 'bcb2a0' },
    { t: 'turned', at: [-10.4,18.6], layers: [[19.6,2.3],[24.6,2.3]], color: '84453a', n: 8 },
    {
      t: 'window',
      at: [-10.4,20.770000000000003],
      deg: 0,
      y: 20.6,
      w: 1.1,
      h: 3,
      head: 'round',
      frame: 'a8705c',
      glass: '1c1a18'
    },
    { t: 'window', at: [-8.23,18.6], deg: -90, y: 20.6, w: 1.1, h: 3, head: 'round', frame: 'a8705c', glass: '1c1a18' },
    { t: 'window', at: [-10.4,16.43], deg: -180, y: 20.6, w: 1.1, h: 3, head: 'round', frame: 'a8705c', glass: '1c1a18' },
    { t: 'window', at: [-12.57,18.6], deg: -270, y: 20.6, w: 1.1, h: 3, head: 'round', frame: 'a8705c', glass: '1c1a18' },
    { t: 'turned', at: [-10.4,18.6], layers: [[24.6,2.65],[25.1,2.65],[25.2,2.35],[31.2,0.1]], color: '6e9486', n: 8 },
    { t: 'finial', at: [-10.4,18.6], y: 31.2, kind: 'cross', h: 1.4 },
    {
      t: 'tower',
      at: [7.2,18.6],
      w: 5.4,
      h: 19.6,
      stages: [1.5,1,1],
      belfry: false,
      buttress: false,
      quoins: false,
      top: 'none',
      color: '84453a'
    },
    { t: 'box', at: [7.2,9,18.6], size: [5.75,0.45,5.75], color: 'a8705c' },
    { t: 'box', at: [7.2,15,18.6], size: [5.75,0.45,5.75], color: 'a8705c' },
    { t: 'box', at: [7.2,19.2,18.6], size: [5.75,0.45,5.75], color: 'a8705c' },
    { t: 'rose', at: [7.2,21.35], deg: 0, y: 17.3, r: 0.6, petals: 8 },
    { t: 'window', at: [7.2,21.34], deg: 0, y: 10.4, w: 0.8, h: 2.4, head: 'round', frame: 'bcb2a0' },
    { t: 'window', at: [7.2,21.34], deg: 0, y: 3.6, w: 0.8, h: 2.4, head: 'round', frame: 'bcb2a0' },
    { t: 'turned', at: [7.2,18.6], layers: [[19.6,2.3],[24.6,2.3]], color: '84453a', n: 8 },
    {
      t: 'window',
      at: [7.2,20.770000000000003],
      deg: 0,
      y: 20.6,
      w: 1.1,
      h: 3,
      head: 'round',
      frame: 'a8705c',
      glass: '1c1a18'
    },
    {
      t: 'window',
      at: [9.370000000000001,18.6],
      deg: -90,
      y: 20.6,
      w: 1.1,
      h: 3,
      head: 'round',
      frame: 'a8705c',
      glass: '1c1a18'
    },
    { t: 'window', at: [7.2,16.43], deg: -180, y: 20.6, w: 1.1, h: 3, head: 'round', frame: 'a8705c', glass: '1c1a18' },
    { t: 'window', at: [5.03,18.6], deg: -270, y: 20.6, w: 1.1, h: 3, head: 'round', frame: 'a8705c', glass: '1c1a18' },
    { t: 'turned', at: [7.2,18.6], layers: [[24.6,2.65],[25.1,2.65],[25.2,2.35],[31.2,0.1]], color: '6e9486', n: 8 },
    { t: 'finial', at: [7.2,18.6], y: 31.2, kind: 'cross', h: 1.4 },
    { t: 'rose', mass: 0, edge: 0, y: 7.6, r: 2.3, petals: 12 },
    { t: 'window', mass: 0, edge: 0, x: 4.4, y: 4.6, w: 1.4, h: 5, head: 'round', frame: 'bcb2a0' },
    { t: 'window', mass: 0, edge: 0, x: 14.200000000000001, y: 4.6, w: 1.4, h: 5, head: 'round', frame: 'bcb2a0' },
    { t: 'window', mass: 0, edge: 0, x: 8.100000000000001, y: 14, w: 0.85, h: 2.2, head: 'round', frame: 'bcb2a0' },
    { t: 'window', mass: 0, edge: 0, x: 9.3, y: 14, w: 0.85, h: 2.8, head: 'round', frame: 'bcb2a0' },
    { t: 'window', mass: 0, edge: 0, x: 10.5, y: 14, w: 0.85, h: 2.2, head: 'round', frame: 'bcb2a0' },
    { t: 'bands', mass: 0, edges: [0], ys: [12.6], h: 0.45, out: 0.3, color: 'a8705c' },
    {
      t: 'portal',
      mass: 0,
      edge: 0,
      w: 4.6,
      h: 4.6,
      d: 1.2,
      rise: 2,
      doorW: 2.4,
      doorH: 3.6,
      roofColor: 'bcb2a0',
      color: '84453a'
    },
    { t: 'steps', at: [-1.6,22.7], deg: 0, w: 5, h: 1.2, n: 6, out: 0.5 },
    { t: 'rose', mass: 1, edge: 1, y: 13.8, r: 0.8, petals: 8 },
    { t: 'rose', mass: 1, edge: 3, y: 13.8, r: 0.8, petals: 8 },
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 4.4, w: 0.7, d: 0.6, h: 10.6 }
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
