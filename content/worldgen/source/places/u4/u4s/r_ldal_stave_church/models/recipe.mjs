// Røldal Stave Church: Røldal stave church in Vestland: dark tarred timber walls, a low ambulatory with lean-to slate roofs, a tall gabled nave with small white windows, a porch gable over the west door and a square wooden turret with a slate pyramid spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'r_ldal_stave_church',
  title: 'Røldal Stave Church',
  anchor: [6.8227279,59.830859],
  heading: 87,
  description: 'Røldal stave church in Vestland: dark tarred timber walls, a low ambulatory with lean-to slate roofs, a tall gabled nave with small white windows, a porch gable over the west door and a square wooden turret with a slate pyramid spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '58321f', wall2: '4a2a1c', trim: '6a4630', roof: '6f7771', base: '6e6a62', glass: '262c32', door: '7d8250' },
  mat: { wall: 'wood_painted_lap', wall2: 'wood_vertical', roof: 'slate', trim: 'wood_vertical' },
  masses: [
    {
      of: { rect: [0.5,0.5,7.4,15,0] },
      h: 6.5,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.45, verge: 'board', gableColor: '4a2a1c' }
    },
    {
      of: { rect: [-3.95,0.7,1.5,15.4,0] },
      h: 2.9,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'shed', down: 180, pitch: 36, over: 0.35 }
    },
    {
      of: { rect: [4.9,0.7,1.4,15.4,0] },
      h: 2.9,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'shed', down: 0, pitch: 36, over: 0.35 }
    },
    {
      of: { rect: [0.57,9.07,10.05,2.15,0] },
      h: 2.85,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'shed', down: 90, pitch: 30, over: 0.35 }
    },
    {
      of: { rect: [0.4,-8.7,7.9,3.4,0] },
      h: 4.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.35, verge: 'board' }
    },
    {
      of: { rect: [0.6,9.85,3.4,2.5,0] },
      y: 0.02,
      h: 3,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 52, dir: 90, over: 0.35, verge: 'board' }
    },
    {
      of: { rect: [4.8,1.9,2.4,2.6,0] },
      y: 0.02,
      h: 3.1,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 48, dir: 0, over: 0.35, verge: 'board' }
    },
    {
      of: { rect: [0.5,5,3.8,3.8,0] },
      y: 8.6,
      h: 4.4,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      cornice: 'simple',
      roof: { type: 'pyramid', rise: 6, over: 0.4 }
    }
  ],
  parts: [
    { t: 'door', mass: 5, edge: 0, w: 1.4, h: 2.6, head: 'round', surround: 'arch', color: '8a8a50' },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 3.08,
      w: 0.55,
      y: 6.5,
      h: 0.85,
      head: 'flat',
      lights: [2,3],
      frame: 'e3ded0',
      surround: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 3.7,
      w: 0.55,
      y: 6.5,
      h: 0.85,
      head: 'flat',
      lights: [2,3],
      frame: 'e3ded0',
      surround: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 4.32,
      w: 0.55,
      y: 6.5,
      h: 0.85,
      head: 'flat',
      lights: [2,3],
      frame: 'e3ded0',
      surround: 'flat'
    },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      u: 0.1,
      w: 1.15,
      y: 1.35,
      h: 0.8,
      head: 'flat',
      lights: [3,2],
      frame: 'e3ded0',
      surround: 'flat',
      trim: 'e3ded0'
    },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      u: 0.26,
      w: 1.15,
      y: 1.35,
      h: 0.8,
      head: 'flat',
      lights: [3,2],
      frame: 'e3ded0',
      surround: 'flat',
      trim: 'e3ded0'
    },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      u: 0.74,
      w: 1.15,
      y: 1.35,
      h: 0.8,
      head: 'flat',
      lights: [3,2],
      frame: 'e3ded0',
      surround: 'flat',
      trim: 'e3ded0'
    },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      u: 0.9,
      w: 1.15,
      y: 1.35,
      h: 0.8,
      head: 'flat',
      lights: [3,2],
      frame: 'e3ded0',
      surround: 'flat',
      trim: 'e3ded0'
    },
    {
      t: 'window',
      mass: 2,
      edge: 1,
      u: 0.12,
      w: 1,
      y: 1.35,
      h: 0.8,
      head: 'flat',
      lights: [3,2],
      frame: 'e3ded0',
      surround: 'flat',
      trim: 'e3ded0'
    },
    {
      t: 'window',
      mass: 2,
      edge: 1,
      u: 0.28,
      w: 1,
      y: 1.35,
      h: 0.8,
      head: 'flat',
      lights: [3,2],
      frame: 'e3ded0',
      surround: 'flat',
      trim: 'e3ded0'
    },
    {
      t: 'window',
      mass: 2,
      edge: 1,
      u: 0.44,
      w: 1,
      y: 1.35,
      h: 0.8,
      head: 'flat',
      lights: [3,2],
      frame: 'e3ded0',
      surround: 'flat',
      trim: 'e3ded0'
    },
    {
      t: 'window',
      mass: 2,
      edge: 1,
      u: 0.82,
      w: 0.9,
      y: 1.35,
      h: 0.8,
      head: 'flat',
      lights: [3,2],
      frame: 'e3ded0',
      surround: 'flat',
      trim: 'e3ded0'
    },
    {
      t: 'window',
      mass: 2,
      edge: 1,
      u: 0.92,
      w: 0.9,
      y: 1.35,
      h: 0.8,
      head: 'flat',
      lights: [3,2],
      frame: 'e3ded0',
      surround: 'flat',
      trim: 'e3ded0'
    },
    {
      t: 'window',
      mass: 6,
      edge: 1,
      u: 0.5,
      w: 1.1,
      y: 1.5,
      h: 0.9,
      head: 'flat',
      lights: [3,2],
      frame: 'e3ded0',
      surround: 'flat',
      trim: 'e3ded0'
    },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      u: 0.2,
      w: 1.1,
      y: 1.35,
      h: 0.8,
      head: 'flat',
      lights: [3,2],
      frame: 'e3ded0',
      surround: 'flat',
      trim: 'e3ded0'
    },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      u: 0.5,
      w: 1.1,
      y: 1.35,
      h: 0.8,
      head: 'flat',
      lights: [3,2],
      frame: 'e3ded0',
      surround: 'flat',
      trim: 'e3ded0'
    },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      u: 0.8,
      w: 1.1,
      y: 1.35,
      h: 0.8,
      head: 'flat',
      lights: [3,2],
      frame: 'e3ded0',
      surround: 'flat',
      trim: 'e3ded0'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      u: 0.2,
      w: 0.8,
      y: 4.6,
      h: 1,
      head: 'flat',
      lights: [3,2],
      frame: 'e3ded0',
      surround: 'flat',
      trim: 'e3ded0'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      u: 0.34,
      w: 0.8,
      y: 4.6,
      h: 1,
      head: 'flat',
      lights: [3,2],
      frame: 'e3ded0',
      surround: 'flat',
      trim: 'e3ded0'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      u: 0.48,
      w: 0.8,
      y: 4.6,
      h: 1,
      head: 'flat',
      lights: [3,2],
      frame: 'e3ded0',
      surround: 'flat',
      trim: 'e3ded0'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      u: 0.52,
      w: 0.8,
      y: 4.6,
      h: 1,
      head: 'flat',
      lights: [3,2],
      frame: 'e3ded0',
      surround: 'flat',
      trim: 'e3ded0'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      u: 0.66,
      w: 0.8,
      y: 4.6,
      h: 1,
      head: 'flat',
      lights: [3,2],
      frame: 'e3ded0',
      surround: 'flat',
      trim: 'e3ded0'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      u: 0.8,
      w: 0.8,
      y: 4.6,
      h: 1,
      head: 'flat',
      lights: [3,2],
      frame: 'e3ded0',
      surround: 'flat',
      trim: 'e3ded0'
    },
    {
      t: 'window',
      mass: 4,
      edge: 2,
      u: 0.5,
      w: 1.3,
      y: 1.6,
      h: 1.2,
      head: 'flat',
      lights: [3,2],
      frame: 'e3ded0',
      surround: 'flat',
      trim: 'e3ded0'
    },
    {
      t: 'sheet',
      near: 2,
      color: 'e4e0d4',
      slot: 'trim',
      faces: [
        [[-0.13,11.6,6.95],[-0.162,11.7,6.95],[-0.247,11.762,6.95],[-0.353,11.762,6.95],[-0.438,11.7,6.95],[-0.47,11.6,6.95],[-0.438,11.5,6.95],[-0.353,11.438,6.95],[-0.247,11.438,6.95],[-0.162,11.5,6.95]],
        [[-0.13,11.6,3.05],[-0.162,11.7,3.05],[-0.247,11.762,3.05],[-0.353,11.762,3.05],[-0.438,11.7,3.05],[-0.47,11.6,3.05],[-0.438,11.5,3.05],[-0.353,11.438,3.05],[-0.247,11.438,3.05],[-0.162,11.5,3.05]],
        [[2.45,11.6,4.37],[2.45,11.7,4.338],[2.45,11.762,4.253],[2.45,11.762,4.147],[2.45,11.7,4.062],[2.45,11.6,4.03],[2.45,11.5,4.062],[2.45,11.438,4.147],[2.45,11.438,4.253],[2.45,11.5,4.338]],
        [[-1.45,11.6,4.37],[-1.45,11.7,4.338],[-1.45,11.762,4.253],[-1.45,11.762,4.147],[-1.45,11.7,4.062],[-1.45,11.6,4.03],[-1.45,11.5,4.062],[-1.45,11.438,4.147],[-1.45,11.438,4.253],[-1.45,11.5,4.338]],
        [[0.67,11.6,6.95],[0.638,11.7,6.95],[0.553,11.762,6.95],[0.447,11.762,6.95],[0.362,11.7,6.95],[0.33,11.6,6.95],[0.362,11.5,6.95],[0.447,11.438,6.95],[0.553,11.438,6.95],[0.638,11.5,6.95]],
        [[0.67,11.6,3.05],[0.638,11.7,3.05],[0.553,11.762,3.05],[0.447,11.762,3.05],[0.362,11.7,3.05],[0.33,11.6,3.05],[0.362,11.5,3.05],[0.447,11.438,3.05],[0.553,11.438,3.05],[0.638,11.5,3.05]],
        [[2.45,11.6,5.17],[2.45,11.7,5.138],[2.45,11.762,5.053],[2.45,11.762,4.947],[2.45,11.7,4.862],[2.45,11.6,4.83],[2.45,11.5,4.862],[2.45,11.438,4.947],[2.45,11.438,5.053],[2.45,11.5,5.138]],
        [[-1.45,11.6,5.17],[-1.45,11.7,5.138],[-1.45,11.762,5.053],[-1.45,11.762,4.947],[-1.45,11.7,4.862],[-1.45,11.6,4.83],[-1.45,11.5,4.862],[-1.45,11.438,4.947],[-1.45,11.438,5.053],[-1.45,11.5,5.138]],
        [[1.47,11.6,6.95],[1.438,11.7,6.95],[1.353,11.762,6.95],[1.247,11.762,6.95],[1.162,11.7,6.95],[1.13,11.6,6.95],[1.162,11.5,6.95],[1.247,11.438,6.95],[1.353,11.438,6.95],[1.438,11.5,6.95]],
        [[1.47,11.6,3.05],[1.438,11.7,3.05],[1.353,11.762,3.05],[1.247,11.762,3.05],[1.162,11.7,3.05],[1.13,11.6,3.05],[1.162,11.5,3.05],[1.247,11.438,3.05],[1.353,11.438,3.05],[1.438,11.5,3.05]],
        [[2.45,11.6,5.97],[2.45,11.7,5.938],[2.45,11.762,5.853],[2.45,11.762,5.747],[2.45,11.7,5.662],[2.45,11.6,5.63],[2.45,11.5,5.662],[2.45,11.438,5.747],[2.45,11.438,5.853],[2.45,11.5,5.938]],
        [[-1.45,11.6,5.97],[-1.45,11.7,5.938],[-1.45,11.762,5.853],[-1.45,11.762,5.747],[-1.45,11.7,5.662],[-1.45,11.6,5.63],[-1.45,11.5,5.662],[-1.45,11.438,5.747],[-1.45,11.438,5.853],[-1.45,11.5,5.938]]
      ]
    },
    { t: 'relief', near: 2, mass: 7, edge: 0, w: 0.18, y: 0, h: 4.4, d: 0.08, color: '3a2015' },
    { t: 'relief', near: 2, mass: 7, edge: 1, w: 0.18, y: 0, h: 4.4, d: 0.08, color: '3a2015' },
    { t: 'relief', near: 2, mass: 7, edge: 2, w: 0.18, y: 0, h: 4.4, d: 0.08, color: '3a2015' },
    { t: 'relief', near: 2, mass: 7, edge: 3, w: 0.18, y: 0, h: 4.4, d: 0.08, color: '3a2015' },
    { t: 'bands', mass: 0, ys: [6.2], h: 0.22, out: 0.1, color: '3a2015' },
    { t: 'bands', near: 2, mass: 7, ys: [1.6,4.1], h: 0.18, out: 0.08, color: '3a2015' },
    { t: 'finial', at: [0.5,5], y: 18.9, kind: 'cross', h: 1.1, color: '3c3024' },
    { t: 'finial', at: [0.6,8.3], y: 10.9, kind: 'cross', h: 0.8, color: '3c3024' },
    { t: 'finial', at: [0.6,11.2], y: 5.2, kind: 'cross', h: 0.7, color: '3c3024' }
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
