// First Presbyterian Church: First Presbyterian Church in Wilmington, North Carolina: a grey granite Gothic church with cream stone dressings, a corner tower with an open belfry stage and a tall stone spire, a great pointed window over the entrance, a small gabled chapel, and the partly half-timbered parish house behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'first_presbyterian_church_wilmington_north_carolina',
  title: 'First Presbyterian Church',
  anchor: [-77.94518994,34.2333917],
  heading: 87.51044708,
  description: 'First Presbyterian Church in Wilmington, North Carolina: a grey granite Gothic church with cream stone dressings, a corner tower with an open belfry stage and a tall stone spire, a great pointed window over the entrance, a small gabled chapel, and the partly half-timbered parish house behind.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -39.8,
    z: -42,
    step: 6,
    nx: 12,
    h: [1,1.2,1.4,1.5,1.6,1.7,1.8,1.8,1.8,1.6,1.5,1.4,0.8,0.9,1.1,1.2,1.4,1.5,1.6,1.7,1.6,1.5,1.4,1.2,0.5,0.6,0.8,1,1.1,1.3,1.4,1.5,1.4,1.3,1.2,1,0.3,0.4,0.5,0.7,0.8,1,1.1,1.3,1.2,1.1,1,0.8,0.1,0.1,0.1,0.3,0.4,0.6,0.7,0.9,0.8,0.7,0.6,0.6,-0.2,-0.2,-0.2,-0.1,0.1,0.2,0.3,0.5,0.4,0.4,0.3,0.3,-0.3,-0.4,-0.4,-0.3,-0.1,0,0.1,0.2,0.1,0.1,0,0.1,-0.4,-0.5,-0.5,-0.4,-0.3,-0.2,-0.1,0,-0.1,-0.1,-0.2,-0.2,-0.6,-0.6,-0.6,-0.5,-0.5,-0.4,-0.2,-0.2,-0.3,-0.4,-0.4,-0.4,-0.7,-0.7,-0.7,-0.6,-0.6,-0.5,-0.4,-0.3,-0.4,-0.5,-0.5,-0.5,-0.9,-0.9,-0.8,-0.8,-0.7,-0.6,-0.5,-0.5,-0.6,-0.6,-0.7,-0.7,-1.2,-1.1,-1,-0.9,-0.9,-0.8,-0.7,-0.7,-0.7,-0.8,-0.8,-0.8,-1.4,-1.3,-1.2,-1.2,-1.1,-1,-1,-0.9,-0.9,-0.9,-0.9,-0.8,-1.7,-1.6,-1.5,-1.4,-1.3,-1.3,-1.2,-1.1,-1.1,-1,-1,-0.9,-2,-1.9,-1.8,-1.7,-1.6,-1.5,-1.4,-1.3,-1.2,-1.1,-1.1,-1,-2.4,-2.2,-2.1,-2,-1.9,-1.8,-1.7,-1.5,-1.4,-1.3,-1.2,-1.1]
  }
};

const design = {
  front: 14,
  tone: {
    wall: 'aaa99f',
    wall2: '9b5a47',
    trim: 'e8d4a4',
    roof: '565b62',
    roof2: 'efeadd',
    base: '96958c',
    glass: '3b4148',
    door: '26282a'
  },
  mat: {
    wall: 'stone_granite',
    wall2: 'brick',
    trim: 'stone_limestone',
    roof: 'slate',
    roof2: 'stucco',
    base: 'stone_granite'
  },
  masses: [
    {
      of: { rect: [12.6,13,16,45.8,0] },
      h: 17.2,
      floors: [6.6,10.6],
      face: { style: 'gothic', bay: 6, w: 3, h: 0.7, sillAt: 0.14, lights: [4,4], rows: { "0": null } },
      faces: { "0": 'blank', "2": { style: 'gothic', n: 1, bay: 99, w: 4.4, rows: { "0": null } } },
      pilasters: { bay: 6, w: 0.7, d: 0.5, y: 6.6, caps: false, under: -0.8, edges: [1,3] },
      cornice: 'band',
      roof: { type: 'gable', pitch: 45, dir: 90, verge: 'coped', over: 0.1 }
    },
    {
      of: { rect: [12.6,13,19,45.5,0] },
      h: 6.4,
      floors: 1,
      face: { style: 'tudor', bay: 5, w: 2.2, h: 0.32, sillAt: 0.42, lights: [3,2], surround: 'flat' },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 1 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-11,-0.4,27.8,13.8,0] },
      h: 5,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 1.6, h: 0.42, sillAt: 0.36, lights: [2,2] },
      faces: { "3": 'blank' },
      base: { h: 0.8 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, dir: 0, verge: 'coped', over: 0.15 }
    },
    {
      of: { rect: [-20,-14.4,31,14.2,0] },
      h: 7,
      floors: 2,
      face: { style: 'tudor', bay: 4.4, w: 2.4, lights: [4,3] },
      faces: { "0": null },
      base: { h: 0.7 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 44, dir: 0, verge: 'coped', over: 0.2 }
    },
    {
      of: { rect: [0.3,-20,10.2,19,0] },
      h: 7,
      floors: 2,
      slot: 'wall2',
      face: { style: 'tudor', bay: 4.4, w: 2.2, lights: [4,3] },
      base: { h: 0.7 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 44, dir: 90, over: 0.2 }
    },
    {
      of: { rect: [7,-32.6,23.8,9.3,0] },
      h: 3.5,
      floors: 1,
      slot: 'wall2',
      face: { style: 'tudor', bay: 4.6, w: 2.4, lights: [4,3], surround: 'flat' },
      faces: { "1": { style: 'tudor', n: 1, bay: 99, w: 3.4, lights: [5,3] } },
      base: { h: 0.6 },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [7,-32.6,24,9.7,0] },
      y: 3.5,
      h: 3,
      floors: 1,
      slot: 'roof2',
      face: { bay: 2.9, w: 1.7, h: 0.5, sillAt: 0.34, lights: [3,2], surround: 'flat', frame: '2c2a28', trim: '2c2a28' },
      pilasters: { bay: 1.45, w: 0.2, d: 0.06, color: '2c2a28', caps: false },
      cornice: 'band',
      corniceColor: '2c2a28',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.35, gableColor: 'aaa99f' }
    },
    {
      of: { rect: [18.45,-32.6,1.3,10,0] },
      y: 0,
      h: 6.6,
      floors: 2,
      face: { style: 'tudor', n: 1, bay: 99, w: 3.2, lights: [4,3] },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 0, verge: 'coped', over: 0.1 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-1.3,31.7],
      w: 8.6,
      h: 20.6,
      y: 0,
      stages: [1,1,0.9],
      shrink: 0.975,
      faces: [{"style":"lancet","n":1,"bay":99,"w":0.8,"h":0.4},{"style":"lancet","n":1,"bay":99,"w":0.7,"h":0.4}],
      belfry: { n: 2, bay: 2.4, w: 0.6, h: 0.36, head: 'pointed', surround: 'flat' },
      buttress: true,
      cornice: 'simple',
      top: 'none'
    },
    {
      t: 'tower',
      at: [-1.3,31.7],
      w: 7.8,
      y: 20.5,
      h: 9.2,
      stages: 1,
      color: 'e8d4a4',
      belfry: { n: 2, bay: 2.6, w: 1.2, h: 0.74, sillAt: 0.1, head: 'pointed', lights: [1,6], glass: '2b2c2e' },
      cornice: 'band',
      top: 'crenel',
      parapet: 1.1,
      crenel: { w: 0.7, gap: 0.5 }
    },
    {
      t: 'turned',
      at: [-5.2,27.8],
      n: 8,
      slot: 'trim',
      color: 'e8d4a4',
      layers: [[20.4,0.85],[28.708,0.765],[28.708,0.9520000000000001],[29.512,0.8075],[33.8,0.04]]
    },
    {
      t: 'turned',
      at: [-5.2,35.6],
      n: 8,
      slot: 'trim',
      color: 'e8d4a4',
      layers: [[20.4,0.85],[28.708,0.765],[28.708,0.9520000000000001],[29.512,0.8075],[33.8,0.04]]
    },
    {
      t: 'turned',
      at: [2.5999999999999996,27.8],
      n: 8,
      slot: 'trim',
      color: 'e8d4a4',
      layers: [[20.4,0.85],[28.708,0.765],[28.708,0.9520000000000001],[29.512,0.8075],[33.8,0.04]]
    },
    {
      t: 'turned',
      at: [2.5999999999999996,35.6],
      n: 8,
      slot: 'trim',
      color: 'e8d4a4',
      layers: [[20.4,0.85],[28.708,0.765],[28.708,0.9520000000000001],[29.512,0.8075],[33.8,0.04]]
    },
    {
      t: 'tower',
      at: [-1.3,31.7],
      n: 8,
      w: 5.2,
      y: 29.6,
      h: 1.4,
      stages: 1,
      belfry: false,
      faces: [null],
      cornice: 'none',
      color: 'a3a198',
      top: 'spire',
      topH: 15.6,
      topColor: '9c9b93',
      topSlot: 'wall',
      finial: 'cross',
      finialH: 1.3
    },
    { t: 'boxes', at: [[-1.2,0,25.6,8.4,9.5,4.2]], slot: 'wall' },
    { t: 'window', mass: 0, edge: 0, y: 7.9, w: 6.4, h: 9.4, head: 'pointed', lights: [5,5], surround: 'arch' },
    { t: 'window', mass: 0, edge: 0, y: 19.4, w: 1, h: 2.8, head: 'pointed' },
    { t: 'portal', mass: 0, edge: 0, w: 5.2, h: 6.6, d: 1, rise: 0, doorW: 3, doorH: 5, head: 'pointed' },
    { t: 'balustrade', mass: 1, edges: [1], kind: 'stone', y: 6.9, d: -0.2 },
    {
      t: 'turned',
      at: [19.9,35.2],
      n: 8,
      slot: 'trim',
      color: 'e8d4a4',
      layers: [[0,1.05],[15.19,0.9450000000000001],[15.19,1.1760000000000002],[16.66,0.9974999999999999],[24.5,0.04]]
    },
    {
      t: 'turned',
      at: [5.6,35.2],
      n: 8,
      slot: 'trim',
      color: 'e8d4a4',
      layers: [[0,0.75],[12.152000000000001,0.675],[12.152000000000001,0.8400000000000001],[13.328000000000001,0.7124999999999999],[19.6,0.04]]
    },
    {
      t: 'turned',
      at: [20.3,-9.4],
      n: 8,
      slot: 'trim',
      color: 'e8d4a4',
      layers: [[0,1],[14.879999999999999,0.9],[14.879999999999999,1.12],[16.32,0.95],[24,0.04]]
    },
    {
      t: 'turned',
      at: [4.9,-9.4],
      n: 8,
      slot: 'trim',
      color: 'e8d4a4',
      layers: [[0,1],[14.879999999999999,0.9],[14.879999999999999,1.12],[16.32,0.95],[24,0.04]]
    },
    { t: 'steps', mass: 1, edge: 0, n: 6, w: 7, h: 1, out: 2.4 },
    { t: 'rose', mass: 2, edge: 3, y: 7.4, r: 1, petals: 6 },
    { t: 'door', mass: 2, edge: 0, x: 22, w: 1.3, h: 2.6, head: 'pointed' },
    { t: 'chimneys', at: [[-3,-30,14.6,1.5,1],[-24,-20.5,15,1.4,1]], color: '8f4a3a' },
    { t: 'door', mass: 3, edge: 2, w: 1.5, h: 2.6, head: 'tudor', steps: 2 }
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
