// Białystok Cathedral: Bialystok Cathedral: a tall red brick neo-Gothic basilica with white stone trim and two front towers ending in slender dark spires, with the small white parish church of 1626 attached at its side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bia_ystok_cathedral',
  title: 'Białystok Cathedral',
  anchor: [23.16302191,53.13263026],
  heading: 0,
  description: 'Bialystok Cathedral: a tall red brick neo-Gothic basilica with white stone trim and two front towers ending in slender dark spires, with the small white parish church of 1626 attached at its side.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -33.3,
    z: -36.1,
    step: 6,
    nx: 11,
    h: [-0.8,-0.9,-1,-1.2,-1.4,-1.6,-1.8,-1.9,-2.1,-2.2,-2.4,-0.6,-0.7,-0.9,-1,-1.2,-1.4,-1.6,-1.7,-1.8,-1.9,-2,-0.5,-0.5,-0.7,-0.9,-1,-1.2,-1.3,-1.4,-1.5,-1.5,-1.6,-0.4,-0.4,-0.5,-0.7,-0.8,-0.9,-1,-1.1,-1.1,-1.1,-1.2,-0.2,-0.2,-0.4,-0.5,-0.6,-0.6,-0.7,-0.8,-0.8,-0.8,-0.8,-0.1,-0.1,-0.2,-0.3,-0.3,-0.3,-0.4,-0.4,-0.4,-0.4,-0.5,0.1,0.1,0.1,0,0,0,0,-0.1,0,0,-0.1,0.3,0.4,0.4,0.4,0.4,0.4,0.3,0.3,0.4,0.4,0.4,0.5,0.6,0.6,0.6,0.6,0.7,0.7,0.7,0.8,0.8,0.8,0.7,0.7,0.8,0.9,0.9,1,1.1,1.1,1.1,1.1,1.1,0.9,0.9,1,1.1,1.2,1.3,1.3,1.4,1.4,1.4,1.4,1.1,1.2,1.3,1.3,1.4,1.5,1.6,1.6,1.6,1.6,1.6,1.2,1.3,1.4,1.5,1.6,1.7,1.8,1.8,1.8,1.8,1.8,1.3,1.4,1.4,1.5,1.7,1.8,1.9,2,2,1.9,1.9]
  }
};

const design = {
  front: 0,
  tone: { wall: 'a4573f', trim: 'd8ccb4', roof: '454a52', base: '8a7a6c', glass: '343c48', door: '4a2c1e' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [1.6,6,11.5,44,-4] },
      h: 25,
      floors: [13,12],
      face: { style: 'lancet', bay: 5.2, w: 1.9, h: 0.72, sillAt: 0.16, frame: 'd8ccb4', rows: { "0": 'blank' } },
      cornice: 'corbel',
      corniceColor: 'd8ccb4',
      roof: { type: 'gable', pitch: 56, dir: 90, over: 0.4, gableColor: 'a4573f', verge: 'coped' }
    },
    {
      of: { rect: [-7.6,8,8,33,-4] },
      h: 16,
      floors: 1,
      face: { style: 'lancet', bay: 5.2, w: 1.9, h: 0.72, sillAt: 0.16, frame: 'd8ccb4' },
      cornice: 'corbel',
      corniceColor: 'd8ccb4',
      roof: { type: 'shed', down: 176, pitch: 38 }
    },
    {
      of: { rect: [10.4,7,8,33,-4] },
      h: 16,
      floors: 1,
      face: { style: 'lancet', bay: 5.2, w: 1.9, h: 0.72, sillAt: 0.16, frame: 'd8ccb4' },
      cornice: 'corbel',
      corniceColor: 'd8ccb4',
      roof: { type: 'shed', down: -4, pitch: 38 }
    },
    {
      of: { rect: [0.4,-9,33,11,-4] },
      h: 23,
      floors: [12,11],
      face: { style: 'lancet', bay: 5.2, w: 1.9, h: 0.72, sillAt: 0.16, frame: 'd8ccb4' },
      cornice: 'corbel',
      corniceColor: 'd8ccb4',
      roof: { type: 'gable', pitch: 54, dir: 0, over: 0.4, gableColor: 'a4573f', verge: 'coped' }
    },
    {
      of: { rect: [0.2,-21,12,14,-4] },
      h: 22,
      floors: 1,
      face: { style: 'lancet', bay: 5.2, w: 1.9, h: 0.72, sillAt: 0.16, frame: 'd8ccb4' },
      cornice: 'corbel',
      corniceColor: 'd8ccb4',
      roof: { type: 'gable', pitch: 54, dir: 90, over: 0.4, gableColor: 'a4573f' }
    },
    {
      of: { ring: [[-5.6,-27],[-3,-31.5],[3,-31.8],[5.8,-27.5]] },
      h: 18,
      floors: 1,
      face: { style: 'lancet', bay: 5.2, w: 1.9, h: 0.72, sillAt: 0.16, frame: 'd8ccb4' },
      roof: { type: 'pyramid', rise: 7 }
    },
    {
      of: { rect: [0,-20,26,11,-4] },
      h: 11,
      floors: 1,
      face: { style: 'lancet', bay: 5.2, w: 1.5, h: 0.72, sillAt: 0.16, frame: 'd8ccb4' },
      cornice: 'corbel',
      corniceColor: 'd8ccb4',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.4 }
    },
    {
      of: { rect: [-21,12.5,14,11.5,-4] },
      h: 8,
      floors: 1,
      color: 'e9e3d6',
      face: { style: 'arched', bay: 4.2, w: 1.4, h: 0.55 },
      cornice: 'classical',
      corniceColor: 'e9e3d6',
      roof: { type: 'hip', pitch: 45, color: 'a0503a', over: 0.5 }
    },
    {
      of: { rect: [1.6,27.4,9,2.4,-4] },
      h: 25,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      corniceColor: 'd8ccb4',
      roof: { type: 'gable', pitch: 58, dir: 90, over: 0.4, gableColor: 'a4573f', verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-6,28.2],
      w: 7.6,
      h: 37,
      stages: [1.1,1,0.9],
      shrink: 0.97,
      deg: -4,
      buttress: true,
      belfry: { n: 2, w: 1.3, h: 0.62, head: 'pointed' },
      top: 'none',
      quoins: false
    },
    {
      t: 'tower',
      at: [-6,28.2],
      r: 3.5,
      n: 8,
      y: 36.6,
      h: 9.5,
      deg: -4,
      belfry: { n: 1, w: 1.1, h: 0.66, head: 'pointed' },
      top: 'spire',
      topH: 24,
      topColor: '3d4a48',
      finial: 'cross'
    },
    {
      t: 'tower',
      at: [-9,25.2],
      w: 1.4,
      y: 36.6,
      h: 4.5,
      deg: -4,
      belfry: false,
      top: 'spire',
      topH: 6.5,
      topColor: '3d4a48',
      near: 1
    },
    {
      t: 'tower',
      at: [-3,25.2],
      w: 1.4,
      y: 36.6,
      h: 4.5,
      deg: -4,
      belfry: false,
      top: 'spire',
      topH: 6.5,
      topColor: '3d4a48',
      near: 1
    },
    {
      t: 'tower',
      at: [-9,31.2],
      w: 1.4,
      y: 36.6,
      h: 4.5,
      deg: -4,
      belfry: false,
      top: 'spire',
      topH: 6.5,
      topColor: '3d4a48',
      near: 1
    },
    {
      t: 'tower',
      at: [-3,31.2],
      w: 1.4,
      y: 36.6,
      h: 4.5,
      deg: -4,
      belfry: false,
      top: 'spire',
      topH: 6.5,
      topColor: '3d4a48',
      near: 1
    },
    {
      t: 'tower',
      at: [10.8,27],
      w: 7.6,
      h: 37,
      stages: [1.1,1,0.9],
      shrink: 0.97,
      deg: -4,
      buttress: true,
      belfry: { n: 2, w: 1.3, h: 0.62, head: 'pointed' },
      top: 'none',
      quoins: false
    },
    {
      t: 'tower',
      at: [10.8,27],
      r: 3.5,
      n: 8,
      y: 36.6,
      h: 9.5,
      deg: -4,
      belfry: { n: 1, w: 1.1, h: 0.66, head: 'pointed' },
      top: 'spire',
      topH: 24,
      topColor: '3d4a48',
      finial: 'cross'
    },
    {
      t: 'tower',
      at: [7.800000000000001,24],
      w: 1.4,
      y: 36.6,
      h: 4.5,
      deg: -4,
      belfry: false,
      top: 'spire',
      topH: 6.5,
      topColor: '3d4a48',
      near: 1
    },
    {
      t: 'tower',
      at: [13.8,24],
      w: 1.4,
      y: 36.6,
      h: 4.5,
      deg: -4,
      belfry: false,
      top: 'spire',
      topH: 6.5,
      topColor: '3d4a48',
      near: 1
    },
    {
      t: 'tower',
      at: [7.800000000000001,30],
      w: 1.4,
      y: 36.6,
      h: 4.5,
      deg: -4,
      belfry: false,
      top: 'spire',
      topH: 6.5,
      topColor: '3d4a48',
      near: 1
    },
    {
      t: 'tower',
      at: [13.8,30],
      w: 1.4,
      y: 36.6,
      h: 4.5,
      deg: -4,
      belfry: false,
      top: 'spire',
      topH: 6.5,
      topColor: '3d4a48',
      near: 1
    },
    { t: 'window', mass: 8, edge: 0, y: 12.5, w: 5.4, h: 10, head: 'pointed', lights: [3,4], frame: 'd8ccb4' },
    { t: 'rose', mass: 8, edge: 0, y: 26.2, r: 1.5, petals: 8 },
    { t: 'portal', mass: 8, edge: 0, w: 6.4, h: 6.6, d: 1.6, rise: 4.2, doorW: 3, doorH: 5, roofColor: 'd8ccb4' },
    {
      t: 'tower',
      at: [2.4,-8.6],
      r: 1.3,
      n: 8,
      y: 34,
      h: 7,
      belfry: { n: 1, w: 0.6, h: 0.7 },
      top: 'spire',
      topH: 11,
      topColor: '3d4a48',
      finial: 'cross'
    },
    { t: 'buttresses', mass: 1, edges: [3], bay: 5.2, w: 0.9, d: 1.1, h: 15, pinnacle: 2.4 },
    { t: 'buttresses', mass: 2, edges: [1], bay: 5.2, w: 0.9, d: 1.1, h: 15, pinnacle: 2.4 },
    { t: 'front', mass: 7, edge: 0, shape: 'stepped', h: 5.5, thick: 0.6, finial: 'cross' }
  ],
  bury: 1.05
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
