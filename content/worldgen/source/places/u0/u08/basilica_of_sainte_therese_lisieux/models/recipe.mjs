// Basilica of Sainte-Thérèse, Lisieux: The Basilica of Sainte-Thérèse in Lisieux (1929 to 1954), one of the largest churches of France: a high front with one great arch between two slim turrets, a broad stone dome with a tall lantern over the crossing and low arcades that end in pavilions with pointed roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'basilica_of_sainte_therese_lisieux',
  title: 'Basilica of Sainte-Thérèse, Lisieux',
  anchor: [0.2366484,49.1396076],
  heading: 75,
  description: 'The Basilica of Sainte-Thérèse in Lisieux (1929 to 1954), one of the largest churches of France: a high front with one great arch between two slim turrets, a broad stone dome with a tall lantern over the crossing and low arcades that end in pavilions with pointed roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'd9d0bd',
    wall2: 'cfc5b0',
    trim: 'e4dccb',
    roof: '8f948c',
    roof2: 'a89f8b',
    base: 'c2b8a3',
    glass: '3c4853',
    door: '5a4632',
    gold: 'c9a24a',
    metal: '77705f'
  },
  mat: {
    wall: 'stone_limestone',
    wall2: 'stone_limestone',
    trim: 'stone_limestone',
    roof: 'slate',
    roof2: 'stone_limestone',
    base: 'stone_granite'
  },
  masses: [
    {
      of: { ring: [[-14.4,-45],[-14.4,37.4],[15.6,37.6],[15.8,-44.7]] },
      h: 28.6,
      floors: [12,16.6],
      face: { style: 'arched', bay: 7.6, w: 3, h: 0.62, surround: 'arch', rows: { "0": { w: 1.7, h: 0.4 } } },
      base: { h: 2.4, out: 0.4 },
      courses: true,
      cornice: 'corbel',
      corniceScale: 1.5,
      roof: { type: 'gable', dir: 90, pitch: 38, verge: 'coped', maxGable: 34 }
    },
    {
      of: { ring: [[-24.6,-14.9],[-24.6,14.4],[26.1,14.7],[26.1,-14.3]] },
      h: 28.6,
      floors: [12,16.6],
      face: { style: 'arched', bay: 7, w: 3, h: 0.62, surround: 'arch', rows: { "0": { w: 1.7, h: 0.4 } } },
      base: { h: 2.4, out: 0.4 },
      courses: true,
      cornice: 'corbel',
      corniceScale: 1.5,
      roof: { type: 'gable', dir: 0, pitch: 38, verge: 'coped', maxGable: 34 }
    },
    {
      of: { rect: [0.4,0,29,28] },
      y: 26,
      h: 12.6,
      floors: 1,
      face: { style: 'arched', bay: 6, w: 1.8, h: 0.4 },
      base: false,
      cornice: 'corbel',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { apse: [0.3,-46,10.4,180,9,3] },
      h: 25,
      floors: [11,14],
      face: { style: 'arched', n: 1, bay: 9, w: 2, h: 0.62, surround: 'arch' },
      base: { h: 2.4, out: 0.4 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'dome', rise: 7.6, slot: 'roof2', ribs: '9a917e' }
    },
    {
      of: { ring: [[33.6,7],[33.6,-6.8],[25.6,-6.8],[25.6,7]] },
      h: 11,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 2.2, h: 0.66 },
      cornice: 'corbel',
      roof: { type: 'gable', dir: 0, pitch: 26, maxGable: 20 }
    },
    {
      of: { ring: [[-24.2,6.7],[-24.2,-7],[-29.8,-7.2],[-29.9,6.7]] },
      h: 11,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 2.2, h: 0.66 },
      cornice: 'corbel',
      roof: { type: 'gable', dir: 0, pitch: 26, maxGable: 20 }
    },
    {
      of: { rect: [-30.5,40.1,33,7.4] },
      h: 7.8,
      floors: 1,
      face: { style: 'arched', bay: 3.3, w: 2.3, h: 0.62, sillAt: 0.22, glass: '40484c' },
      base: { h: 1.2 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 20 }
    },
    {
      of: { rect: [31.6,40.1,32,7.4] },
      h: 7.8,
      floors: 1,
      face: { style: 'arched', bay: 3.3, w: 2.3, h: 0.62, sillAt: 0.22, glass: '40484c' },
      base: { h: 1.2 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 20 }
    },
    {
      of: { rect: [-51.6,40.2,11.6,9.4] },
      h: 10.2,
      floors: 1,
      face: { style: 'arched', n: 1, bay: 9, w: 4, h: 0.62, surround: 'arch' },
      base: { h: 1.2 },
      quoins: true,
      cornice: 'corbel',
      roof: { type: 'gable', dir: 90, pitch: 34, verge: 'coped', maxGable: 14 }
    },
    {
      of: { rect: [52.2,40.2,11.6,9.4] },
      h: 10.2,
      floors: 1,
      face: { style: 'arched', n: 1, bay: 9, w: 4, h: 0.62, surround: 'arch' },
      base: { h: 1.2 },
      quoins: true,
      cornice: 'corbel',
      roof: { type: 'gable', dir: 90, pitch: 34, verge: 'coped', maxGable: 14 }
    },
    {
      of: { rect: [0.6,43.4,24,2.4] },
      y: 23,
      h: 8.4,
      floors: 1,
      face: { style: 'arched', bay: 1.9, w: 1.1, h: 0.5, sillAt: 0.4 },
      faces: { "1": 'blank', "2": 'blank', "3": 'blank' },
      base: false,
      cornice: 'corbel',
      corniceScale: 1.6,
      roof: { type: 'gable', dir: 90, rise: 11.4, verge: 'coped', maxGable: 30 }
    }
  ],
  parts: [
    { t: 'gate', at: [0.6,43.4], deg: 0, w: 24, h: 23, thick: 2.4, arches: [{"w":14,"h":20.4}], cornice: 'none' },
    {
      near: 1,
      t: 'gate',
      at: [0.6,40.6],
      deg: 0,
      w: 20,
      h: 22.6,
      thick: 3,
      arches: [{"w":11.4,"h":18.6}],
      cornice: 'none',
      slot: 'wall2'
    },
    { t: 'door', mass: 0, edge: 0, x: 11.9, w: 3.4, h: 6.4, head: 'round' },
    { t: 'door', mass: 0, edge: 0, x: 18.3, w: 3.4, h: 6.4, head: 'round' },
    { near: 2, t: 'relief', mass: 0, edge: 0, x: 15.1, w: 10, y: 8.6, h: 6.6, d: 0.4, slot: 'trim', color: 'd2c4a6' },
    { near: 2, t: 'statue', at: [0.6,38.3], y: 2.4, h: 4.4, pedestal: [1.4,2.6], color: 'e4dccb' },
    { near: 1, t: 'statue', at: [0.6,43.8], y: 42.3, h: 4, pedestal: [1,0.8], color: 'e4dccb' },
    { t: 'steps', mass: 0, edge: 0, w: 3, n: 2, near: 3 },
    { t: 'prism', of: { rect: [0.6,48,30,7] }, h: 1.2, slot: 'base' },
    { near: 1, t: 'prism', of: { rect: [0.6,47.4,26,5.4] }, h: 2.4, slot: 'base' },
    {
      t: 'tower',
      at: [-12,45.6],
      n: 8,
      deg: 22.5,
      r: 2.75,
      h: 35,
      stages: [5,4,4],
      shrink: 0.97,
      belfry: false,
      face: 'blank',
      top: 'none',
      cornice: 'simple'
    },
    { t: 'turned', at: [-12,45.6], slot: 'wall2', color: '8f8674', n: 6, layers: [[34.6,1.3],[40,1.5],[44.6,0.2]] },
    {
      near: 1,
      t: 'cupola',
      at: [-12,45.6],
      y: 35,
      r: 2.2,
      n: 8,
      columns: 8,
      drum: 5,
      rise: 4,
      shape: 'pointed',
      color: 'e4dccb',
      dome: 'c2b8a3',
      roofSlot: 'roof2',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [12.9,45.6],
      n: 8,
      deg: 22.5,
      r: 2.75,
      h: 35,
      stages: [5,4,4],
      shrink: 0.97,
      belfry: false,
      face: 'blank',
      top: 'none',
      cornice: 'simple'
    },
    { t: 'turned', at: [12.9,45.6], slot: 'wall2', color: '8f8674', n: 6, layers: [[34.6,1.3],[40,1.5],[44.6,0.2]] },
    {
      near: 1,
      t: 'cupola',
      at: [12.9,45.6],
      y: 35,
      r: 2.2,
      n: 8,
      columns: 8,
      drum: 5,
      rise: 4,
      shape: 'pointed',
      color: 'e4dccb',
      dome: 'c2b8a3',
      roofSlot: 'roof2',
      finial: 'ball'
    },
    {
      near: 1,
      t: 'cupola',
      at: [-12.6,-12.4],
      y: 38.6,
      r: 2,
      n: 8,
      columns: 8,
      drum: 4.2,
      rise: 3.6,
      shape: 'pointed',
      color: 'e4dccb',
      dome: 'b6ac97',
      roofSlot: 'roof2',
      finial: 'ball'
    },
    {
      near: 1,
      t: 'cupola',
      at: [13.4,-12.4],
      y: 38.6,
      r: 2,
      n: 8,
      columns: 8,
      drum: 4.2,
      rise: 3.6,
      shape: 'pointed',
      color: 'e4dccb',
      dome: 'b6ac97',
      roofSlot: 'roof2',
      finial: 'ball'
    },
    {
      near: 1,
      t: 'cupola',
      at: [13.4,12.4],
      y: 38.6,
      r: 2,
      n: 8,
      columns: 8,
      drum: 4.2,
      rise: 3.6,
      shape: 'pointed',
      color: 'e4dccb',
      dome: 'b6ac97',
      roofSlot: 'roof2',
      finial: 'ball'
    },
    {
      near: 1,
      t: 'cupola',
      at: [-12.6,12.4],
      y: 38.6,
      r: 2,
      n: 8,
      columns: 8,
      drum: 4.2,
      rise: 3.6,
      shape: 'pointed',
      color: 'e4dccb',
      dome: 'b6ac97',
      roofSlot: 'roof2',
      finial: 'ball'
    },
    {
      t: 'turned',
      at: [0.3,0],
      slot: 'roof2',
      color: 'a89f8b',
      n: 12,
      layers: [[38,11],[46.6,11.2],[50,10.3],[54,7.4],[57,2.6]]
    },
    {
      near: 1,
      t: 'dome',
      at: [0.3,0],
      y: 38.7,
      r: 11.8,
      n: 24,
      columns: 24,
      wins: 24,
      drum: 8.4,
      rise: 11,
      shape: 'pointed',
      ribs: 12,
      ribColor: 'c8bea9',
      color: 'd9d0bd',
      dome: 'a89f8b',
      roofSlot: 'roof2',
      lantern: false,
      finial: false
    },
    { t: 'turned', at: [0.3,0], slot: 'wall2', color: '8f8674', n: 8, layers: [[56.4,2],[62,2.2],[66.4,0.2]] },
    {
      near: 1,
      t: 'cupola',
      at: [0.3,0],
      y: 56.8,
      r: 3.1,
      n: 8,
      columns: 8,
      drum: 5.2,
      rise: 5,
      shape: 'pointed',
      color: 'e4dccb',
      dome: 'b6ac97',
      roofSlot: 'roof2',
      finial: false
    },
    { t: 'finial', at: [0.3,66.8,0], h: 4, kind: 'cross', color: 'c9a24a' },
    { t: 'buttresses', mass: 0, edges: [0,2], bay: 7.6, w: 1.8, d: 1.3, h: 25, near: 1 },
    {
      t: 'turned',
      at: [-51.6,40.2],
      slot: 'roof2',
      color: '8f8a7c',
      n: 8,
      deg: 22.5,
      layers: [[10,3.5],[15,3.5],[19,2.6],[22.6,0.3]]
    },
    {
      near: 1,
      t: 'dome',
      at: [-51.6,40.2],
      y: 10.4,
      r: 3.8,
      n: 8,
      wins: 8,
      drum: 4.6,
      rise: 8,
      shape: 'pointed',
      color: 'd9d0bd',
      dome: '8f8a7c',
      roofSlot: 'roof2',
      finial: 'spire',
      finialH: 2
    },
    {
      t: 'turned',
      at: [52.2,40.2],
      slot: 'roof2',
      color: '8f8a7c',
      n: 8,
      deg: 22.5,
      layers: [[10,3.5],[15,3.5],[19,2.6],[22.6,0.3]]
    },
    {
      near: 1,
      t: 'dome',
      at: [52.2,40.2],
      y: 10.4,
      r: 3.8,
      n: 8,
      wins: 8,
      drum: 4.6,
      rise: 8,
      shape: 'pointed',
      color: 'd9d0bd',
      dome: '8f8a7c',
      roofSlot: 'roof2',
      finial: 'spire',
      finialH: 2
    }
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
