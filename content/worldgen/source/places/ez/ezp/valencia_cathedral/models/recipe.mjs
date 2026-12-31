// Valencia Cathedral: Valencia Cathedral: pale limestone with terracotta terraces, the octagonal Micalet tower, the octagonal crossing lantern, the arcaded galleries round the apse, the Gothic Apostles door with its rose and the Baroque Iron Door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'valencia_cathedral',
  title: 'Valencia Cathedral',
  anchor: [-0.3751273,39.4756021],
  heading: 40,
  description: 'Valencia Cathedral: pale limestone with terracotta terraces, the octagonal Micalet tower, the octagonal crossing lantern, the arcaded galleries round the apse, the Gothic Apostles door with its rose and the Baroque Iron Door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'c2a986', trim: 'd6c3a2', roof: 'a9714e', base: 'a89273', glass: '2e3138', door: '4a3020', gold: 'c9a548' },
  mat: { wall: 'stone_limestone', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0,12,15,56,0] },
      h: 23,
      floors: 1,
      face: { style: 'gothic', bay: 8, w: 2.2, h: 0.2, sillAt: 0.7, trim: 'd6c3a2' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 17, dir: 90, over: 0.3, verge: 'coped' }
    },
    {
      of: { rect: [1,-24.5,56,17,0] },
      h: 23,
      floors: 1,
      face: { style: 'gothic', bay: 8, w: 2.2, h: 0.2, sillAt: 0.7, trim: 'd6c3a2' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 17, dir: 0, over: 0.3, verge: 'coped' },
      y: 0.01
    },
    {
      of: { rect: [0.5,-37.5,15,9,0] },
      h: 22,
      floors: 1,
      face: { style: 'gothic', bay: 8, w: 2.2, h: 0.2, sillAt: 0.7, trim: 'd6c3a2' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 17, dir: 90, over: 0.3, verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-11.7,10,8.6,52,0] },
      h: 14,
      floors: 1,
      face: { style: 'gothic', bay: 6, w: 1.8, h: 0.55, trim: 'd6c3a2', rows: { "0": { h: 0.34, sillAt: 0.45 } } },
      base: { h: 1.5, out: 0.25 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, color: 'a9714e' }
    },
    {
      of: { rect: [12.7,11,10.6,54,0] },
      h: 14,
      floors: 1,
      face: { style: 'gothic', bay: 6, w: 1.8, h: 0.55, trim: 'd6c3a2', rows: { "0": { h: 0.34, sillAt: 0.45 } } },
      base: { h: 1.5, out: 0.25 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, color: 'a9714e' }
    },
    {
      of: { rect: [21.9,19,8.2,46,0] },
      h: 12,
      floors: 1,
      face: { style: 'gothic', bay: 6, w: 1.8, h: 0.55, trim: 'd6c3a2', rows: { "0": { h: 0.34, sillAt: 0.45 } } },
      base: { h: 1.5, out: 0.25 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, color: 'a9714e' },
      y: 0.02
    },
    {
      of: { rect: [-20.4,9.5,9.2,49,0] },
      h: 10.5,
      floors: 1,
      face: { style: 'gothic', bay: 6, w: 1.8, h: 0.55, trim: 'd6c3a2', rows: { "0": { h: 0.34, sillAt: 0.45 } } },
      base: { h: 1.5, out: 0.25 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, color: 'a9714e' },
      y: 0.02
    },
    {
      of: { rect: [33.5,31,19,18,0] },
      h: 17,
      floors: 1,
      face: { style: 'gothic', bay: 6, w: 1.8, h: 0.55, trim: 'd6c3a2', rows: { "0": { h: 0.34, sillAt: 0.45 } } },
      base: { h: 1.5, out: 0.25 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, color: 'a9714e' },
      y: 0.03
    },
    {
      of: { ring: [[-17,-33],[18,-33],[17,-44],[9,-51],[1,-54],[-6,-52],[-12,-48],[-16,-42]] },
      y: 0.04,
      h: 13,
      floors: 1,
      face: { style: 'gothic', bay: 6, w: 1.8, h: 0.55, trim: 'd6c3a2' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, color: 'a9714e' }
    },
    {
      of: {
        ring: [[-30,-29],[-29,-39],[-23,-48],[-18,-51],[-10,-56],[-4,-57],[-3,-51],[-11,-48],[-17,-42],[-22,-33],[-22,-29]]
      },
      y: 0.05,
      h: 17.5,
      floors: [7.5,5,5],
      face: {
        style: 'arched',
        bay: 2.5,
        w: 1.75,
        h: 0.78,
        sillAt: 0.12,
        glass: '2b2a2c',
        surround: 'arch',
        trim: 'd6c3a2',
        rows: { "0": { style: 'georgian', bay: 4, w: 1, h: 0.3 } }
      },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.9, color: 'a9714e' }
    },
    {
      of: { rect: [19.5,-45,19,24,0] },
      h: 15.5,
      floors: 1,
      face: { style: 'gothic', bay: 6, w: 1.8, h: 0.55, trim: 'd6c3a2', rows: { "0": { h: 0.34, sillAt: 0.45 } } },
      base: { h: 1.5, out: 0.25 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, color: 'a9714e' },
      y: 0.06
    },
    {
      of: { circle: [0,-25,9,8,22.5] },
      y: 22,
      h: 8,
      floors: 1,
      face: { style: 'gothic', bay: 9, n: 1, w: 4.2, h: 0.78, lights: [3,3], trim: 'd6c3a2' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { circle: [0,-25,8.4,8,22.5] },
      y: 30.4,
      h: 8,
      floors: 1,
      face: { style: 'gothic', bay: 9, n: 1, w: 4, h: 0.75, lights: [3,3], trim: 'd6c3a2' },
      cornice: 'corbel',
      roof: { type: 'pyramid', rise: 3.4, finial: 'cross' }
    },
    {
      of: { circle: [-12.8,51,7.6,8,22.5] },
      y: 0.07,
      h: 36,
      floors: [9,9,9,9],
      face: { style: 'slits', bay: 20, n: 1 },
      courses: [1,2,3],
      base: { h: 2, out: 0.4 },
      cornice: 'corbel',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-12.8,51,7.3,8,22.5] },
      y: 36,
      h: 13,
      floors: 1,
      face: { style: 'gothic', bay: 20, n: 1, w: 2.6, h: 0.66, glass: '2b2a2c', surround: 'arch', trim: 'd6c3a2' },
      cornice: 'corbel',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 1.3, coping: 'd6c3a2' }
    },
    {
      of: { rect: [0,39.5,12,5,0] },
      y: 0.08,
      h: 21,
      floors: [10,11],
      face: 'blank',
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    {
      t: 'cupola',
      near: 1,
      at: [-20,-11],
      y: 10.5,
      r: 2.6,
      n: 8,
      drum: 2,
      wins: 8,
      rise: 2.2,
      dome: '3c5f86',
      color: 'c2a986',
      roofSlot: 'roof',
      finial: 'ball'
    },
    {
      t: 'cupola',
      near: 1,
      at: [-20,3],
      y: 10.5,
      r: 2.6,
      n: 8,
      drum: 2,
      wins: 8,
      rise: 2.2,
      dome: '3c5f86',
      color: 'c2a986',
      roofSlot: 'roof',
      finial: 'ball'
    },
    {
      t: 'cupola',
      near: 1,
      at: [-20,17],
      y: 10.5,
      r: 2.6,
      n: 8,
      drum: 2,
      wins: 8,
      rise: 2.2,
      dome: '3c5f86',
      color: 'c2a986',
      roofSlot: 'roof',
      finial: 'ball'
    },
    {
      t: 'cupola',
      near: 1,
      at: [-20,31],
      y: 10.5,
      r: 2.6,
      n: 8,
      drum: 2,
      wins: 8,
      rise: 2.2,
      dome: '3c5f86',
      color: 'c2a986',
      roofSlot: 'roof',
      finial: 'ball'
    },
    {
      t: 'cupola',
      near: 1,
      at: [21,-10],
      y: 14,
      r: 2.6,
      n: 8,
      drum: 2,
      wins: 8,
      rise: 2.2,
      dome: '3c5f86',
      color: 'c2a986',
      roofSlot: 'roof',
      finial: 'ball'
    },
    {
      t: 'cupola',
      near: 1,
      at: [21,4],
      y: 14,
      r: 2.6,
      n: 8,
      drum: 2,
      wins: 8,
      rise: 2.2,
      dome: '3c5f86',
      color: 'c2a986',
      roofSlot: 'roof',
      finial: 'ball'
    },
    {
      t: 'cupola',
      near: 1,
      at: [21,18],
      y: 14,
      r: 2.6,
      n: 8,
      drum: 2,
      wins: 8,
      rise: 2.2,
      dome: '3c5f86',
      color: 'c2a986',
      roofSlot: 'roof',
      finial: 'ball'
    },
    {
      t: 'cupola',
      near: 1,
      at: [21,30],
      y: 14,
      r: 2.6,
      n: 8,
      drum: 2,
      wins: 8,
      rise: 2.2,
      dome: '3c5f86',
      color: 'c2a986',
      roofSlot: 'roof',
      finial: 'ball'
    },
    {
      t: 'turned',
      near: 1,
      at: [8.31491579260158,-21.55584910871419],
      n: 6,
      slot: 'trim',
      color: 'd6c3a2',
      layers: [[22,0.7],[39,0.55],[39.6,0.75],[43,0.06]]
    },
    {
      t: 'turned',
      near: 1,
      at: [3.4441508912858083,-16.68508420739842],
      n: 6,
      slot: 'trim',
      color: 'd6c3a2',
      layers: [[22,0.7],[39,0.55],[39.6,0.75],[43,0.06]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-3.4441508912858074,-16.68508420739842],
      n: 6,
      slot: 'trim',
      color: 'd6c3a2',
      layers: [[22,0.7],[39,0.55],[39.6,0.75],[43,0.06]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-8.31491579260158,-21.55584910871419],
      n: 6,
      slot: 'trim',
      color: 'd6c3a2',
      layers: [[22,0.7],[39,0.55],[39.6,0.75],[43,0.06]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-8.314915792601582,-28.4441508912858],
      n: 6,
      slot: 'trim',
      color: 'd6c3a2',
      layers: [[22,0.7],[39,0.55],[39.6,0.75],[43,0.06]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-3.4441508912858056,-33.31491579260158],
      n: 6,
      slot: 'trim',
      color: 'd6c3a2',
      layers: [[22,0.7],[39,0.55],[39.6,0.75],[43,0.06]]
    },
    {
      t: 'turned',
      near: 1,
      at: [3.44415089128581,-33.31491579260158],
      n: 6,
      slot: 'trim',
      color: 'd6c3a2',
      layers: [[22,0.7],[39,0.55],[39.6,0.75],[43,0.06]]
    },
    {
      t: 'turned',
      near: 1,
      at: [8.314915792601582,-28.444150891285805],
      n: 6,
      slot: 'trim',
      color: 'd6c3a2',
      layers: [[22,0.7],[39,0.55],[39.6,0.75],[43,0.06]]
    },
    {
      t: 'turned',
      at: [-12.8,51],
      layers: [[49,3],[50,2.8],[54,2.6],[54.6,3],[55,1.6],[58,1.3],[60,0.5],[61,0.6],[63,0.05]],
      n: 8,
      slot: 'wall',
      color: 'c2a986'
    },
    { t: 'finial', at: [-12.8,62.5,51], h: 2.5, kind: 'cross' },
    { t: 'clock', mass: 14, edge: 1, y: 7, r: 1.3, near: 2 },
    { t: 'portal', mass: 1, edge: 3, w: 9, h: 11, d: 1.4, doorW: 4, doorH: 6.5, rise: 4 },
    { t: 'rose', mass: 1, edge: 3, y: 19, r: 3.4, petals: 12 },
    { t: 'front', mass: 1, edge: 3, shape: 'triangle', w: 17, h: 5, thick: 0.6, out: 0.2 },
    { t: 'box', at: [-27.6,0,-31.9], size: [2,27,2], color: 'c2a986' },
    { t: 'box', at: [-27.6,0,-17.1], size: [2,27,2], color: 'c2a986' },
    { t: 'portal', mass: 1, edge: 1, w: 8, h: 9, d: 1, doorW: 3.4, doorH: 5.6, rise: 1 },
    { t: 'front', mass: 15, edge: 0, shape: 'baroque', w: 12, h: 8, thick: 0.8, out: 0.1, finial: 'cross' },
    { t: 'column', at: [-4.6,42.8], y: 1, h: 8.4, r: 0.42, order: 'corinthian', color: 'd6c3a2' },
    { t: 'column', at: [-4.232,42.7], y: 11.4, h: 7, r: 0.34, order: 'corinthian', color: 'd6c3a2' },
    { t: 'column', at: [-2.8,42.8], y: 1, h: 8.4, r: 0.42, order: 'corinthian', color: 'd6c3a2' },
    { t: 'column', at: [-2.576,42.7], y: 11.4, h: 7, r: 0.34, order: 'corinthian', color: 'd6c3a2' },
    { t: 'column', at: [2.8,42.8], y: 1, h: 8.4, r: 0.42, order: 'corinthian', color: 'd6c3a2' },
    { t: 'column', at: [2.576,42.7], y: 11.4, h: 7, r: 0.34, order: 'corinthian', color: 'd6c3a2' },
    { t: 'column', at: [4.6,42.8], y: 1, h: 8.4, r: 0.42, order: 'corinthian', color: 'd6c3a2' },
    { t: 'column', at: [4.232,42.7], y: 11.4, h: 7, r: 0.34, order: 'corinthian', color: 'd6c3a2' },
    { t: 'box', at: [0,9.4,42.4], size: [11.6,1.4,1.6], color: 'd6c3a2', slot: 'trim' },
    { t: 'box', at: [0,18.4,42.4], size: [11,1,1.4], color: 'd6c3a2', slot: 'trim' },
    { t: 'door', mass: 15, edge: 0, w: 3.6, h: 6.6, head: 'round', surround: 'arch' },
    { t: 'rose', mass: 15, edge: 0, y: 14.6, r: 1.6, petals: 8 }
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
