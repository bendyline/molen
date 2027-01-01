// Ikon Gallery: Ikon Gallery in Oozells Square, Birmingham: a tall red-brick Victorian Gothic school with steep gables, rows of white-framed windows and pointed arches, a round corner turret with a conical tile roof and a square tower with a tall green spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ikon_gallery',
  title: 'Ikon Gallery',
  anchor: [-1.91239617,52.47771427],
  heading: -53.13,
  description: 'Ikon Gallery in Oozells Square, Birmingham: a tall red-brick Victorian Gothic school with steep gables, rows of white-framed windows and pointed arches, a round corner turret with a conical tile roof and a square tower with a tall green spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 3,
  tone: { wall: '9c5844', trim: 'bba68a', roof: '5e5250', base: '7a4a3c', glass: '34414a', door: '3b2c28' },
  mat: { wall: 'brick', roof: 'tile_flat', base: 'brick' },
  masses: [
    {
      of: { rect: [5.75,-1.5,23.5,15,0] },
      h: 13,
      floors: 3,
      face: {
        style: 'georgian',
        rows: {
          "0": { style: 'georgian', w: 1.15, h: 0.72, sillAt: 0.14, lights: [3,4], surround: 'lintel', bay: 2.4 },
          "1": { style: 'georgian', w: 1.15, h: 0.7, sillAt: 0.14, lights: [3,4], surround: 'arch', head: 'segment', bay: 2.4 },
          "2": { style: 'gothic', w: 1.15, h: 0.74, sillAt: 0.14, head: 'pointed', surround: 'arch', lights: [2,3], bay: 2.4 }
        },
        frame: 'e6e2d6',
        trim: 'b9a488',
        glass: '3a4750',
        edge: 0.5
      },
      base: { h: 0.7, out: 0.08 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.2, maxGable: 18, verge: 'coped', gableColor: '9c5844' }
    },
    {
      of: { rect: [-10,-3.75,8,6.5,0] },
      y: 0.02,
      h: 13,
      floors: 3,
      face: {
        style: 'georgian',
        rows: {
          "0": { style: 'georgian', n: 3, w: 1.15, h: 0.72, sillAt: 0.14, lights: [3,4], surround: 'lintel' },
          "1": { style: 'georgian', n: 3, w: 1.15, h: 0.7, sillAt: 0.14, lights: [3,4], surround: 'arch', head: 'segment' },
          "2": { style: 'gothic', n: 3, w: 1.15, h: 0.74, sillAt: 0.14, head: 'pointed', surround: 'arch', lights: [2,3] }
        },
        frame: 'e6e2d6',
        trim: 'b9a488',
        glass: '3a4750',
        edge: 0.5
      },
      base: { h: 0.7, out: 0.08 },
      courses: true,
      cornice: 'none',
      roof: { type: 'gable', pitch: 52, dir: 0, over: 0.2, verge: 'coped', gableColor: '9c5844' }
    },
    {
      of: { rect: [-10,2.75,8,6.5,0] },
      y: 0.02,
      h: 13,
      floors: 3,
      face: {
        style: 'georgian',
        rows: {
          "0": { style: 'georgian', n: 3, w: 1.15, h: 0.72, sillAt: 0.14, lights: [3,4], surround: 'lintel' },
          "1": { style: 'georgian', n: 3, w: 1.15, h: 0.7, sillAt: 0.14, lights: [3,4], surround: 'arch', head: 'segment' },
          "2": { style: 'gothic', n: 3, w: 1.15, h: 0.74, sillAt: 0.14, head: 'pointed', surround: 'arch', lights: [2,3] }
        },
        frame: 'e6e2d6',
        trim: 'b9a488',
        glass: '3a4750',
        edge: 0.5
      },
      base: { h: 0.7, out: 0.08 },
      courses: true,
      cornice: 'none',
      roof: { type: 'gable', pitch: 52, dir: 0, over: 0.2, verge: 'coped', gableColor: '9c5844' }
    },
    {
      of: { rect: [-11.6,9,8.2,6,0] },
      y: 0.02,
      h: 13.6,
      floors: 3,
      face: {
        style: 'georgian',
        rows: {
          "0": { style: 'georgian', n: 2, w: 1.15, h: 0.72, sillAt: 0.14, lights: [3,4], surround: 'lintel' },
          "1": { style: 'georgian', n: 2, w: 1.15, h: 0.7, sillAt: 0.14, lights: [3,4], surround: 'arch', head: 'segment' },
          "2": { style: 'gothic', n: 2, w: 1.15, h: 0.74, sillAt: 0.14, head: 'pointed', surround: 'arch', lights: [2,3] }
        },
        frame: 'e6e2d6',
        trim: 'b9a488',
        glass: '3a4750',
        edge: 0.5
      },
      base: { h: 0.7, out: 0.08 },
      courses: true,
      cornice: 'none',
      roof: { type: 'gable', pitch: 54, dir: 0, over: 0.2, verge: 'coped', gableColor: '9c5844' }
    },
    {
      of: { rect: [4.6,9.2,5.8,6.2,0] },
      y: 0.02,
      h: 13,
      floors: 3,
      face: {
        style: 'georgian',
        rows: {
          "0": { style: 'georgian', w: 1.15, h: 0.72, sillAt: 0.14, lights: [3,4], surround: 'lintel', bay: 2.4 },
          "1": { style: 'georgian', w: 1.15, h: 0.7, sillAt: 0.14, lights: [3,4], surround: 'arch', head: 'segment', bay: 2.4 },
          "2": { style: 'gothic', w: 1.15, h: 0.74, sillAt: 0.14, head: 'pointed', surround: 'arch', lights: [2,3], bay: 2.4 }
        },
        frame: 'e6e2d6',
        trim: 'b9a488',
        glass: '3a4750',
        edge: 0.5
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 48, dir: 90, over: 0.2, verge: 'coped', gableColor: '9c5844' }
    },
    {
      of: { circle: [-14.4,-8.2,2.9,14,0] },
      y: 0.02,
      h: 11,
      floors: 3,
      face: { style: 'arched', n: 1, w: 0.6, h: 0.5, edge: 0.05, frame: 'e6e2d6', surround: 'arch' },
      base: { h: 0.7, out: 0.08 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'cone', rise: 3.8, over: 0.25, finial: 'ball' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-9.4,-8.4],
      w: 4.8,
      d: 4.8,
      h: 25,
      stages: [4,1.6,1.6],
      belfry: { n: 2, w: 0.9, h: 2.8 },
      clock: { r: 1 },
      pinnacles: true,
      top: 'spire',
      topH: 10,
      topColor: '71877a',
      color: '9c5844'
    },
    { t: 'bands', mass: 1, edges: [3], ys: [4.3,8.6], h: 0.3, out: 0.06, color: 'bba68a' },
    { t: 'rose', mass: 1, edge: 3, y: 15.1, r: 0.75, petals: 6 },
    { t: 'rose', mass: 2, edge: 3, y: 15.1, r: 0.75, petals: 6 },
    { t: 'rose', mass: 3, edge: 3, y: 15.6, r: 0.75, petals: 6 },
    { t: 'chimneys', at: [[-8,-0.4,20,1.1,1.1],[14,-1.5,22,1.4,1],[-11,6,19.6,1.1,1]], color: '8f4e3e' },
    { t: 'door', mass: 3, edge: 0, w: 2, h: 3.2, head: 'pointed', surround: 'arch' },
    { t: 'box', at: [-15.85,6.2,11.2], size: [0.12,7,1.3], color: '22201f' }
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
