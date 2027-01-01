// Ringebu Stave Church: Ringebu stave church in Gudbrandsdalen: golden-brown board walls, steep two-tier shingle roofs in a cross plan with small gables, and a red central tower with a tall red spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ringebu_stave_church',
  title: 'Ringebu Stave Church',
  anchor: [10.1728947,61.509349],
  heading: 113,
  description: 'Ringebu stave church in Gudbrandsdalen: golden-brown board walls, steep two-tier shingle roofs in a cross plan with small gables, and a red central tower with a tall red spire.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -14.1,
    z: -19.1,
    step: 6,
    nx: 6,
    h: [2.4,1.8,1.3,0.7,0,-0.7,2.1,1.5,1,0.4,-0.3,-1,1.7,1.2,0.6,0.1,-0.5,-1.3,1.2,0.8,0.2,-0.3,-0.8,-1.5,0.7,0.4,-0.1,-0.6,-1.1,-1.8,0.1,-0.2,-0.6,-1,-1.5,-2.1,-0.6,-0.8,-1,-1.6,-2.1,-2.6,-1.3,-1.5,-1.7,-2.1,-2.6,-3.1]
  }
};

const design = {
  front: 0,
  tone: { wall: 'a76a2e', wall2: '8d5426', trim: '6f4020', roof: '7a6c5e', base: '79746a', glass: '2a3238', door: '6a2e1c' },
  mat: { wall: 'wood_vertical', wall2: 'wood_vertical', roof: 'shingle_cedar', trim: 'wood_vertical' },
  masses: [
    {
      of: { rect: [-0.75,4.1,10.1,12.2,0] },
      h: 4.8,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'hip', pitch: 40, over: 0.4 }
    },
    {
      of: { rect: [-0.75,3.8,6.3,12.8,0] },
      h: 8.6,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 52, dir: 90, over: 0.5, verge: 'board', gableColor: 'a76a2e' }
    },
    {
      of: { rect: [-0.3,-5.5,18.2,6.6,0] },
      h: 7.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 52, dir: 0, over: 0.45, verge: 'board', gableColor: 'a76a2e' }
    },
    {
      of: { rect: [-0.75,-10.1,6.3,6.2,0] },
      h: 8.2,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 52, dir: 90, over: 0.45, verge: 'board', gableColor: 'a76a2e' }
    },
    {
      of: { rect: [-2.7,-11.55,12.6,5.9,0] },
      h: 4.2,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'hip', pitch: 42, over: 0.4 }
    },
    {
      of: { rect: [-0.65,12.35,4.9,4.3,0] },
      y: 0.02,
      h: 3.2,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.35, verge: 'board', gableColor: 'a76a2e' }
    },
    {
      of: { rect: [9.5,-5.5,1.4,2.8,0] },
      y: 0.02,
      h: 3,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      cornice: 'none',
      roof: { type: 'gable', pitch: 48, dir: 0, over: 0.35, verge: 'board' }
    },
    {
      of: { rect: [-0.7,-5.6,4,4,0] },
      y: 10,
      h: 8.6,
      floors: 1,
      face: 'blank',
      color: '9a3328',
      cornice: 'simple',
      corniceColor: '9a3328',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'turned', at: [-0.7,-5.6], color: '9a3328', layers: [[18.6,2.55],[19.3,2.2],[21,1.55],[31,0.12],[31.6,0.06]] },
    {
      t: 'turned',
      at: [-2.55,-7.449999999999999],
      color: '9a3328',
      layers: [[18.4,0.38],[19.8,0.38],[20,0.55],[22.6,0.04]]
    },
    {
      t: 'turned',
      at: [1.1500000000000001,-7.449999999999999],
      color: '9a3328',
      layers: [[18.4,0.38],[19.8,0.38],[20,0.55],[22.6,0.04]]
    },
    {
      t: 'turned',
      at: [-2.55,-3.7499999999999996],
      color: '9a3328',
      layers: [[18.4,0.38],[19.8,0.38],[20,0.55],[22.6,0.04]]
    },
    {
      t: 'turned',
      at: [1.1500000000000001,-3.7499999999999996],
      color: '9a3328',
      layers: [[18.4,0.38],[19.8,0.38],[20,0.55],[22.6,0.04]]
    },
    { t: 'finial', at: [-0.7,-5.6], y: 31.4, kind: 'cross', h: 1.6, color: '2c2420' },
    {
      t: 'window',
      near: 1,
      mass: 7,
      edge: 0,
      x: 1.4,
      w: 0.7,
      y: 5.6,
      h: 1.8,
      head: 'round',
      glass: '1c100c',
      lights: [1,1],
      frame: '701f18',
      surround: 'arch',
      trim: '701f18'
    },
    {
      t: 'window',
      near: 1,
      mass: 7,
      edge: 0,
      x: 2.6,
      w: 0.7,
      y: 5.6,
      h: 1.8,
      head: 'round',
      glass: '1c100c',
      lights: [1,1],
      frame: '701f18',
      surround: 'arch',
      trim: '701f18'
    },
    {
      t: 'window',
      near: 1,
      mass: 7,
      edge: 1,
      x: 1.4,
      w: 0.7,
      y: 5.6,
      h: 1.8,
      head: 'round',
      glass: '1c100c',
      lights: [1,1],
      frame: '701f18',
      surround: 'arch',
      trim: '701f18'
    },
    {
      t: 'window',
      near: 1,
      mass: 7,
      edge: 1,
      x: 2.6,
      w: 0.7,
      y: 5.6,
      h: 1.8,
      head: 'round',
      glass: '1c100c',
      lights: [1,1],
      frame: '701f18',
      surround: 'arch',
      trim: '701f18'
    },
    {
      t: 'window',
      near: 1,
      mass: 7,
      edge: 2,
      x: 1.4,
      w: 0.7,
      y: 5.6,
      h: 1.8,
      head: 'round',
      glass: '1c100c',
      lights: [1,1],
      frame: '701f18',
      surround: 'arch',
      trim: '701f18'
    },
    {
      t: 'window',
      near: 1,
      mass: 7,
      edge: 2,
      x: 2.6,
      w: 0.7,
      y: 5.6,
      h: 1.8,
      head: 'round',
      glass: '1c100c',
      lights: [1,1],
      frame: '701f18',
      surround: 'arch',
      trim: '701f18'
    },
    {
      t: 'window',
      near: 1,
      mass: 7,
      edge: 3,
      x: 1.4,
      w: 0.7,
      y: 5.6,
      h: 1.8,
      head: 'round',
      glass: '1c100c',
      lights: [1,1],
      frame: '701f18',
      surround: 'arch',
      trim: '701f18'
    },
    {
      t: 'window',
      near: 1,
      mass: 7,
      edge: 3,
      x: 2.6,
      w: 0.7,
      y: 5.6,
      h: 1.8,
      head: 'round',
      glass: '1c100c',
      lights: [1,1],
      frame: '701f18',
      surround: 'arch',
      trim: '701f18'
    },
    { t: 'door', mass: 5, edge: 0, w: 1.6, h: 2.5, head: 'round', surround: 'arch' },
    { t: 'door', mass: 6, edge: 1, w: 1.2, h: 2.2 },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      u: 0.3,
      w: 0.9,
      y: 1.7,
      h: 1.4,
      head: 'flat',
      lights: [2,3],
      frame: 'b0492c',
      surround: 'flat',
      trim: 'b0492c'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      u: 0.55,
      w: 0.9,
      y: 1.7,
      h: 1.4,
      head: 'flat',
      lights: [2,3],
      frame: 'b0492c',
      surround: 'flat',
      trim: 'b0492c'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      u: 0.8,
      w: 0.9,
      y: 1.7,
      h: 1.4,
      head: 'flat',
      lights: [2,3],
      frame: 'b0492c',
      surround: 'flat',
      trim: 'b0492c'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      u: 0.3,
      w: 0.9,
      y: 1.7,
      h: 1.4,
      head: 'flat',
      lights: [2,3],
      frame: 'b0492c',
      surround: 'flat',
      trim: 'b0492c'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      u: 0.6,
      w: 0.9,
      y: 1.7,
      h: 1.4,
      head: 'flat',
      lights: [2,3],
      frame: 'b0492c',
      surround: 'flat',
      trim: 'b0492c'
    },
    {
      t: 'window',
      mass: 2,
      edge: 1,
      u: 0.28,
      w: 1,
      y: 2,
      h: 1.7,
      head: 'flat',
      lights: [2,3],
      frame: 'b0492c',
      surround: 'flat',
      trim: 'b0492c'
    },
    {
      t: 'window',
      mass: 2,
      edge: 1,
      u: 0.72,
      w: 1,
      y: 2,
      h: 1.7,
      head: 'flat',
      lights: [2,3],
      frame: 'b0492c',
      surround: 'flat',
      trim: 'b0492c'
    },
    {
      t: 'window',
      mass: 2,
      edge: 3,
      u: 0.28,
      w: 1,
      y: 2,
      h: 1.7,
      head: 'flat',
      lights: [2,3],
      frame: 'b0492c',
      surround: 'flat',
      trim: 'b0492c'
    },
    {
      t: 'window',
      mass: 2,
      edge: 3,
      u: 0.72,
      w: 1,
      y: 2,
      h: 1.7,
      head: 'flat',
      lights: [2,3],
      frame: 'b0492c',
      surround: 'flat',
      trim: 'b0492c'
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      u: 0.1,
      w: 0.9,
      y: 2,
      h: 1.4,
      head: 'flat',
      lights: [2,3],
      frame: 'b0492c',
      surround: 'flat',
      trim: 'b0492c'
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      u: 0.9,
      w: 0.9,
      y: 2,
      h: 1.4,
      head: 'flat',
      lights: [2,3],
      frame: 'b0492c',
      surround: 'flat',
      trim: 'b0492c'
    },
    {
      t: 'window',
      mass: 4,
      edge: 2,
      u: 0.3,
      w: 0.9,
      y: 1.6,
      h: 1.4,
      head: 'flat',
      lights: [2,3],
      frame: 'b0492c',
      surround: 'flat',
      trim: 'b0492c'
    },
    {
      t: 'window',
      mass: 4,
      edge: 2,
      u: 0.7,
      w: 0.9,
      y: 1.6,
      h: 1.4,
      head: 'flat',
      lights: [2,3],
      frame: 'b0492c',
      surround: 'flat',
      trim: 'b0492c'
    },
    { t: 'gable', mass: 2, edge: 1, w: 2.6, h: 2.4, out: 0.35 },
    { t: 'gable', mass: 2, edge: 3, w: 2.6, h: 2.4, out: 0.35 },
    { t: 'bands', near: 2, mass: 1, ys: [8.3], h: 0.2, out: 0.1, color: '5a3018' },
    {
      t: 'sheet',
      near: 2,
      slot: 'glass',
      color: '1a100a',
      faces: [
        [[2.46,7.4,1.18],[2.46,7.506,1.146],[2.46,7.571,1.056],[2.46,7.571,0.944],[2.46,7.506,0.854],[2.46,7.4,0.82],[2.46,7.294,0.854],[2.46,7.229,0.944],[2.46,7.229,1.056],[2.46,7.294,1.146]],
        [[2.46,7.4,2.18],[2.46,7.506,2.146],[2.46,7.571,2.056],[2.46,7.571,1.944],[2.46,7.506,1.854],[2.46,7.4,1.82],[2.46,7.294,1.854],[2.46,7.229,1.944],[2.46,7.229,2.056],[2.46,7.294,2.146]],
        [[2.46,7.4,3.18],[2.46,7.506,3.146],[2.46,7.571,3.056],[2.46,7.571,2.944],[2.46,7.506,2.854],[2.46,7.4,2.82],[2.46,7.294,2.854],[2.46,7.229,2.944],[2.46,7.229,3.056],[2.46,7.294,3.146]],
        [[2.46,7.4,4.18],[2.46,7.506,4.146],[2.46,7.571,4.056],[2.46,7.571,3.944],[2.46,7.506,3.854],[2.46,7.4,3.82],[2.46,7.294,3.854],[2.46,7.229,3.944],[2.46,7.229,4.056],[2.46,7.294,4.146]],
        [[2.46,7.4,5.18],[2.46,7.506,5.146],[2.46,7.571,5.056],[2.46,7.571,4.944],[2.46,7.506,4.854],[2.46,7.4,4.82],[2.46,7.294,4.854],[2.46,7.229,4.944],[2.46,7.229,5.056],[2.46,7.294,5.146]],
        [[2.46,7.4,6.18],[2.46,7.506,6.146],[2.46,7.571,6.056],[2.46,7.571,5.944],[2.46,7.506,5.854],[2.46,7.4,5.82],[2.46,7.294,5.854],[2.46,7.229,5.944],[2.46,7.229,6.056],[2.46,7.294,6.146]],
        [[-3.96,7.4,1.18],[-3.96,7.506,1.146],[-3.96,7.571,1.056],[-3.96,7.571,0.944],[-3.96,7.506,0.854],[-3.96,7.4,0.82],[-3.96,7.294,0.854],[-3.96,7.229,0.944],[-3.96,7.229,1.056],[-3.96,7.294,1.146]],
        [[-3.96,7.4,2.18],[-3.96,7.506,2.146],[-3.96,7.571,2.056],[-3.96,7.571,1.944],[-3.96,7.506,1.854],[-3.96,7.4,1.82],[-3.96,7.294,1.854],[-3.96,7.229,1.944],[-3.96,7.229,2.056],[-3.96,7.294,2.146]],
        [[-3.96,7.4,3.18],[-3.96,7.506,3.146],[-3.96,7.571,3.056],[-3.96,7.571,2.944],[-3.96,7.506,2.854],[-3.96,7.4,2.82],[-3.96,7.294,2.854],[-3.96,7.229,2.944],[-3.96,7.229,3.056],[-3.96,7.294,3.146]],
        [[-3.96,7.4,4.18],[-3.96,7.506,4.146],[-3.96,7.571,4.056],[-3.96,7.571,3.944],[-3.96,7.506,3.854],[-3.96,7.4,3.82],[-3.96,7.294,3.854],[-3.96,7.229,3.944],[-3.96,7.229,4.056],[-3.96,7.294,4.146]],
        [[-3.96,7.4,5.18],[-3.96,7.506,5.146],[-3.96,7.571,5.056],[-3.96,7.571,4.944],[-3.96,7.506,4.854],[-3.96,7.4,4.82],[-3.96,7.294,4.854],[-3.96,7.229,4.944],[-3.96,7.229,5.056],[-3.96,7.294,5.146]],
        [[-3.96,7.4,6.18],[-3.96,7.506,6.146],[-3.96,7.571,6.056],[-3.96,7.571,5.944],[-3.96,7.506,5.854],[-3.96,7.4,5.82],[-3.96,7.294,5.854],[-3.96,7.229,5.944],[-3.96,7.229,6.056],[-3.96,7.294,6.146]]
      ]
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
