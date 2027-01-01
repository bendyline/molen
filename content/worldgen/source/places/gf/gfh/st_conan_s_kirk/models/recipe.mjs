// St Conan's Kirk: St Conan's Kirk above Loch Awe: a rough grey stone church of many parts, with a slender square campanile on the loch side, a square tower under a grey metal spire at the forecourt, a round battlemented tower, a rose window in a cross gable, a low cloister with grey metal roofs, and high retaining walls down the slope.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_conan_s_kirk',
  title: 'St Conan\'s Kirk',
  anchor: [-5.05417868,56.39527894],
  heading: 53.13010235,
  description: 'St Conan\'s Kirk above Loch Awe: a rough grey stone church of many parts, with a slender square campanile on the loch side, a square tower under a grey metal spire at the forecourt, a round battlemented tower, a rose window in a cross gable, a low cloister with grey metal roofs, and high retaining walls down the slope.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -15.6,
    z: -28.9,
    step: 6,
    nx: 7,
    h: [1.5,-1,-4.7,-9,-13.3,-16.8,-19.5,2.4,0,-3.1,-7,-11.3,-15.4,-18.6,3.1,1.2,-1.8,-5.5,-9.6,-13.7,-17.3,3.7,1.9,-0.4,-3.7,-7.8,-12.2,-16,4.3,2.8,0.5,-2.1,-5.8,-10.1,-14.3,4.7,3.3,1.8,-1,-4.3,-8,-12.3,5.1,3.7,2.1,0.2,-2.7,-6.5,-10.5,5.3,4.1,2.7,0.9,-1.6,-4.8,-8.9,5.6,4.4,3.1,1.6,-0.7,-3.7,-7.3,5.9,4.8,3.5,2,0.3,-2.3,-5.8,6.2,5,3.8,2.5,0.8,-1.3,-4.1]
  }
};

const design = {
  front: 9,
  bury: 1.6,
  tone: { wall: '85837b', trim: 'b5a27c', roof: '6b7f78', roof2: 'a7aaa6', base: '74726b', glass: '39434a', door: '7f8fa3' },
  mat: {
    wall: 'stone_drywall',
    trim: 'stone_sandstone',
    base: 'stone_ashlar',
    roof: 'metal_standing_seam',
    roof2: 'metal_standing_seam'
  },
  masses: [
    {
      of: { rect: [-0.30000000000000027,-0.20000000000000018,8.8,27.6,0] },
      h: 6.3,
      y: 0.01,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 47, dir: 90, over: 0.25, gables: [0], verge: 'coped', gableColor: '85837b' }
    },
    {
      of: { apse: [-0.3,-13.9,4.4,270,8,0.4] },
      h: 6.28,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'hip', pitch: 47, over: 0.25 },
      grow: -0.03
    },
    {
      of: {
        ring: [[-8.1,-13.2],[-8.1,-18.1],[-7.6,-19.8],[-5.4,-23],[-3.8,-24],[-0.7,-24.8],[1.1,-24.9],[3.2,-24.3],[6.3,-21.8],[7.1,-19],[6.9,-13.2]]
      },
      h: 4.9,
      face: {
        style: 'romanesque',
        bay: 3.4,
        w: 1.4,
        h: 2.7,
        sillAt: 0.26,
        head: 'round',
        surround: 'arch',
        trim: 'b5a27c',
        lights: [3,4],
        frame: 'b9ab8e'
      },
      cornice: 'corbel',
      corniceColor: '7d7b73',
      roof: { type: 'flat', parapet: 0.75, crenel: { w: 0.8, gap: 0.55, h: 0.5 }, color: '7d7f7b' },
      grow: -0.09
    },
    {
      of: {
        ring: [[5.1,2.2],[7.3,-0.8],[8.4,-3.5],[10.8,-5.6],[11.2,-8.4],[10.5,-11.2],[9.2,-13],[6.7,-13.4],[3.9,-13.4],[3.9,2.2]]
      },
      h: 5.7,
      face: {
        style: 'romanesque',
        bay: 3.2,
        w: 1.35,
        h: 2.7,
        sillAt: 0.24,
        head: 'round',
        surround: 'arch',
        trim: 'b5a27c',
        lights: [3,4],
        frame: 'b9ab8e'
      },
      cornice: 'corbel',
      corniceColor: 'b5a27c',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.55, h: 0.5 }, color: '7d7f7b' },
      grow: -0.12
    },
    {
      of: { rect: [6.45,9.25,4.9,10.7,0] },
      h: 6.5,
      face: 'blank',
      cornice: 'none',
      roof: {
        type: 'gable',
        pitch: 44,
        dir: 90,
        over: 0.2,
        gables: [0,2],
        verge: 'coped',
        gableColor: '85837b',
        color: '5c646b'
      },
      grow: -0.18
    },
    {
      of: { rect: [6.7,19.7,4.6,10.399999999999999,0] },
      h: 5.1,
      face: {
        style: 'romanesque',
        bay: 3.4,
        w: 0.8,
        h: 1.7,
        sillAt: 0.36,
        head: 'round',
        surround: 'arch',
        trim: 'b5a27c',
        lights: [2,3],
        frame: 'b9ab8e'
      },
      cornice: 'eaves',
      roof: {
        type: 'gable',
        pitch: 43,
        dir: 90,
        over: 0.2,
        gables: [0,2],
        verge: 'coped',
        gableColor: '85837b',
        color: '5c646b'
      },
      grow: -0.21
    },
    {
      of: { rect: [-6.7,17.15,4.4,15.7,0] },
      h: 3.9,
      face: 'blank',
      faces: { "1": { style: 'arched', bay: 1.9, w: 1.1, h: 1.9, sillAt: 0.2, lights: [2,2] } },
      cornice: 'none',
      roof: { type: 'flat', slot: 'roof2' },
      grow: -0.27
    },
    {
      of: { rect: [-0.04999999999999982,22.85,8.9,4.300000000000001,0] },
      h: 3.88,
      face: 'blank',
      faces: { "2": { style: 'arched', bay: 1.9, w: 1.1, h: 1.9, sillAt: 0.2, lights: [2,2] } },
      cornice: 'none',
      roof: { type: 'flat', slot: 'roof2' },
      grow: -0.3
    },
    {
      of: { rect: [-6.35,-8.8,3.5,9.2,0] },
      h: 5.1,
      face: {
        style: 'romanesque',
        bay: 4,
        w: 1.9,
        h: 3.2,
        sillAt: 0.2,
        head: 'round',
        surround: 'arch',
        trim: 'b5a27c',
        lights: [3,4],
        frame: 'b9ab8e'
      },
      cornice: 'corbel',
      corniceColor: '8d8a80',
      roof: { type: 'flat', parapet: 0.55, color: '7d7f7b' },
      grow: -0.36
    },
    {
      of: { rect: [-7.3999999999999995,-1.25,5.6,6.1,0] },
      h: 5.1,
      face: 'blank',
      cornice: 'corbel',
      corniceColor: '8d8a80',
      roof: { type: 'flat', parapet: 0.55, color: '7d7f7b' },
      grow: -0.39
    },
    {
      of: { rect: [-3.3,-1.2500000000000002,6.6,6.300000000000001,0] },
      h: 6.2,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 52, dir: 0, over: 0.15, gables: [3], verge: 'coped', gableColor: '85837b' },
      grow: -0.45
    },
    {
      of: { rect: [-8.8,-11,5,5,0] },
      h: 10.4,
      face: 'blank',
      base: { h: 0.6, out: 0.18 },
      cornice: 'corbel',
      corniceColor: '7d7b73',
      roof: { type: 'pyramid', rise: 6, over: 0.35, slot: 'roof2', color: 'a7aaa6' },
      grow: -0.48
    },
    {
      of: { circle: [-3.3,12.1,2.7,16] },
      h: 9.3,
      face: 'blank',
      cornice: 'corbel',
      corniceScale: 1.4,
      corniceColor: '7d7b73',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.7, gap: 0.5, h: 0.45 }, color: '7d7f7b' },
      grow: -0.54
    },
    {
      of: { rect: [6.949999999999999,5.7,3.499999999999999,3.5,0] },
      h: 15.4,
      face: 'blank',
      cornice: 'corbel',
      corniceScale: 0.9,
      corniceColor: '9a917c',
      roof: { type: 'pyramid', rise: 0.55, over: 0.05, color: '5c646b' },
      grow: -0.57
    },
    {
      of: { circle: [7.9,19.9,2.5,16] },
      h: 4.5,
      face: 'blank',
      cornice: 'corbel',
      corniceScale: 1.4,
      corniceColor: '7d7b73',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.6, gap: 0.45, h: 0.4 }, color: '7d7f7b' },
      grow: -0.63
    },
    {
      of: { rect: [-6.8,8.55,3.4000000000000004,1.7000000000000002,0] },
      h: 3.5,
      face: 'blank',
      cornice: 'none',
      roof: {
        type: 'gable',
        pitch: 48,
        dir: 90,
        over: 0.15,
        gables: [2],
        verge: 'coped',
        gableColor: '85837b',
        slot: 'roof2',
        color: 'a7aaa6'
      },
      grow: -0.66
    },
    {
      of: { ring: [[4.6,14.4],[12.5,14.4],[12.2,24.4],[4.6,24.4]] },
      h: 0.14,
      slot: 'base',
      cornice: 'none',
      roof: { type: 'flat', color: '6d7355', slot: 'roof2' },
      grow: -0.72
    },
    {
      of: { ring: [[8,3],[12,3],[12.5,14.4],[8,14.4]] },
      h: 0.14,
      slot: 'base',
      cornice: 'none',
      roof: { type: 'flat', color: '6d7355', slot: 'roof2' },
      grow: -0.75
    },
    {
      of: { ring: [[6.4,-4],[11.7,-3],[12,3],[6.4,3]] },
      h: 0.14,
      slot: 'base',
      cornice: 'none',
      roof: { type: 'flat', color: '6d7355', slot: 'roof2' },
      grow: -0.81
    },
    { of: { rect: [-15.25,13,21.5,38,0] }, h: 2, hidden: true, grow: -0.84 }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'roof2',
      color: 'b3b7b7',
      faces: [
        [[-9.25,3.95,9.1],[-9.25,3.95,25.3],[-6.7,5.65,22.85],[-6.7,5.65,9.1]],
        [[-4.25,3.95,20.4],[-4.25,3.95,9.1],[-6.7,5.65,9.1],[-6.7,5.65,22.85]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof2',
      color: 'b3b7b7',
      faces: [
        [[-9.25,3.95,25.3],[4.6,3.95,25.3],[4.6,5.65,22.85],[-6.7,5.65,22.85]],
        [[4.6,3.95,20.4],[-4.25,3.95,20.4],[-6.7,5.65,22.85],[4.6,5.65,22.85]]
      ]
    },
    {
      t: 'rods',
      slot: 'paint',
      color: '8b908f',
      near: 1,
      lines: [[[-6.7,5.680000000000001,9.1],[-6.7,5.680000000000001,22.85],0.07]]
    },
    {
      t: 'rods',
      slot: 'paint',
      color: '8b908f',
      near: 1,
      lines: [[[-6.7,5.680000000000001,22.85],[4.6,5.680000000000001,22.85],0.07]]
    },
    {
      t: 'rods',
      slot: 'paint',
      color: '8b908f',
      near: 1,
      lines: [[[-6.7,5.680000000000001,22.85],[-9.25,3.98,25.3],0.07]]
    },
    { t: 'dormers', mass: 0, edge: 3, n: 6, w: 1.2, h: 1.15, in: 0.55, roof: 'gable' },
    { t: 'dormers', mass: 0, edge: 1, n: 6, w: 1.2, h: 1.15, in: 0.55, roof: 'gable' },
    { t: 'rose', mass: 10, edge: 3, y: 8.1, r: 1.25, petals: 6, color: 'b5a27c' },
    {
      t: 'window',
      mass: 9,
      edge: 3,
      y: 1.2,
      w: 2.3,
      h: 3.2,
      head: 'round',
      lights: [4,4],
      surround: 'arch',
      trim: 'b5a27c',
      frame: 'b9ab8e'
    },
    { t: 'door', mass: 11, edge: 3, x: 3.2, w: 1.5, h: 3, head: 'pointed', surround: 'arch', steps: 0, color: '7f8fa3' },
    {
      t: 'window',
      mass: 11,
      edge: 3,
      x: 2.6,
      y: 7.6,
      near: 1,
      w: 0.5,
      h: 1,
      head: 'pointed',
      lights: [1,1],
      surround: 'none',
      trim: '8d8a80',
      glass: '1f1c19'
    },
    {
      t: 'window',
      mass: 11,
      edge: 0,
      near: 1,
      u: 0.5,
      y: 7,
      w: 0.5,
      h: 1.2,
      head: 'pointed',
      lights: [1,1],
      surround: 'none',
      trim: '8d8a80',
      glass: '1f1c19'
    },
    {
      t: 'boxes',
      slot: 'roof2',
      color: '8f938f',
      near: 1,
      at: [[-10.350000000000001,11.3,-11,1,1.75,0.85],[-7.250000000000001,11.3,-11,1,1.75,0.85],[-8.8,11.3,-9.45,0.85,1.75,1],[-8.8,11.3,-12.55,0.85,1.75,1]]
    },
    { t: 'rods', slot: 'paint', color: '3d3b38', near: 1, lines: [[[-8.8,16.2,-11],[-8.8,18.4,-11],0.06]] },
    {
      t: 'rods',
      slot: 'paint',
      color: '3d3b38',
      near: 2,
      lines: [[[-9.3,17.4,-11],[-8.3,17.4,-11],0.04],[[-8.8,17.9,-11.45],[-8.8,17.9,-10.55],0.05]]
    },
    {
      t: 'window',
      mass: 13,
      edge: 0,
      x: 1.2,
      y: 11.6,
      w: 0.62,
      h: 2.1,
      head: 'round',
      lights: [1,2],
      surround: 'arch',
      trim: 'b5a27c',
      glass: '26221d'
    },
    {
      t: 'window',
      mass: 13,
      edge: 0,
      x: 2.3,
      y: 11.6,
      w: 0.62,
      h: 2.1,
      head: 'round',
      lights: [1,2],
      surround: 'arch',
      trim: 'b5a27c',
      glass: '26221d'
    },
    {
      t: 'window',
      mass: 13,
      edge: 1,
      x: 1.2,
      y: 11.6,
      w: 0.62,
      h: 2.1,
      head: 'round',
      lights: [1,2],
      surround: 'arch',
      trim: 'b5a27c',
      glass: '26221d'
    },
    {
      t: 'window',
      mass: 13,
      edge: 1,
      x: 2.3,
      y: 11.6,
      w: 0.62,
      h: 2.1,
      head: 'round',
      lights: [1,2],
      surround: 'arch',
      trim: 'b5a27c',
      glass: '26221d'
    },
    {
      t: 'window',
      mass: 13,
      edge: 2,
      x: 1.2,
      y: 11.6,
      w: 0.62,
      h: 2.1,
      head: 'round',
      lights: [1,2],
      surround: 'arch',
      trim: 'b5a27c',
      glass: '26221d'
    },
    {
      t: 'window',
      mass: 13,
      edge: 2,
      x: 2.3,
      y: 11.6,
      w: 0.62,
      h: 2.1,
      head: 'round',
      lights: [1,2],
      surround: 'arch',
      trim: 'b5a27c',
      glass: '26221d'
    },
    {
      t: 'window',
      mass: 13,
      edge: 3,
      x: 1.2,
      y: 11.6,
      w: 0.62,
      h: 2.1,
      head: 'round',
      lights: [1,2],
      surround: 'arch',
      trim: 'b5a27c',
      glass: '26221d'
    },
    {
      t: 'window',
      mass: 13,
      edge: 3,
      x: 2.3,
      y: 11.6,
      w: 0.62,
      h: 2.1,
      head: 'round',
      lights: [1,2],
      surround: 'arch',
      trim: 'b5a27c',
      glass: '26221d'
    },
    { t: 'bands', mass: 13, ys: [10.8,14.4], h: 0.2, out: 0.12, color: '9a917c' },
    {
      t: 'window',
      mass: 13,
      edge: 1,
      near: 1,
      u: 0.5,
      y: 7.6,
      w: 0.45,
      h: 1.2,
      head: 'round',
      lights: [1,1],
      surround: 'none',
      trim: 'b5a27c',
      glass: '1f1c19'
    },
    { t: 'boxes', slot: 'trim', color: 'b5a27c', at: [[9,5.55,9.2,0.3,0.95,10.8]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'a98f62',
      near: 1,
      at: [[9,5,4.4,0.28,0.55,0.36],[9,5,5.14,0.28,0.55,0.36],[9,5,5.88,0.28,0.55,0.36],[9,5,6.62,0.28,0.55,0.36],[9,5,7.36,0.28,0.55,0.36],[9,5,8.1,0.28,0.55,0.36],[9,5,8.84,0.28,0.55,0.36],[9,5,9.58,0.28,0.55,0.36],[9,5,10.32,0.28,0.55,0.36],[9,5,11.06,0.28,0.55,0.36],[9,5,11.8,0.28,0.55,0.36],[9,5,12.54,0.28,0.55,0.36],[9,5,13.28,0.28,0.55,0.36],[9,5,14.02,0.28,0.55,0.36]]
    },
    {
      t: 'boxes',
      slot: 'base',
      color: '6a6861',
      near: 1,
      at: [[9.02,0,7.2,0.35,5,0.6],[9.02,0,10.9,0.35,5,0.6],[9.02,0,14.1,0.35,5,0.6]]
    },
    { t: 'boxes', slot: 'wall', at: [[8.3,0,0.4,1.1,7.4,1.1]] },
    { t: 'boxes', slot: 'trim', color: 'b5a27c', near: 1, at: [[8.3,7.4,0.4,1.2,0.7,1.2]] },
    { t: 'turned', at: [8.3,0.4], n: 4, deg: 45, slot: 'wall', layers: [[8.1,0.9],[8.2,0.85],[10.6,0.05]] },
    { t: 'finial', at: [6.45,14.5], y: 9, h: 1.2, kind: 'cross', color: '8d8a80', near: 1 },
    { t: 'finial', at: [6.7,24.7], y: 7.5, h: 1.2, kind: 'cross', color: '8d8a80', near: 1 },
    { t: 'finial', at: [-0.3,13.4], y: 11.1, h: 1.2, kind: 'cross', color: '8d8a80', near: 1 },
    { t: 'finial', at: [-6.4,-1.25], y: 10.3, h: 1.2, kind: 'cross', color: '8d8a80', near: 1 },
    { t: 'finial', at: [-6.8,7.8], y: 5.6, h: 1.2, kind: 'cross', color: '8d8a80', near: 1 },
    { t: 'boxes', slot: 'wall', at: [[6.7,6,24.4,0.9,3.3,0.9]] },
    { t: 'door', mass: 15, edge: 2, w: 1.7, h: 2.7, head: 'pointed', surround: 'arch', steps: 0, color: '2a211b' },
    {
      t: 'window',
      at: [-6.8,7.62],
      deg: 180,
      y: 3.75,
      w: 0.5,
      h: 0.9,
      head: 'pointed',
      lights: [1,1],
      surround: 'none',
      trim: 'b5a27c',
      glass: '4a4238',
      near: 1
    },
    {
      t: 'window',
      mass: 14,
      edge: 1,
      near: 1,
      u: 0.5,
      y: 2,
      w: 0.35,
      h: 1.4,
      head: 'round',
      lights: [1,1],
      surround: 'none',
      trim: '8d8a80',
      glass: '1f1c19'
    },
    {
      t: 'boxes',
      slot: 'base',
      color: '7c7a72',
      at: [[12.15,0,19.4,0.4,1.05,10.2,0],[12.1,0,8.6,0.4,1.05,11.6,0],[11.7,0,-0.1,0.4,1.05,6,0]]
    },
    {
      t: 'boxes',
      slot: 'base',
      color: '6c6a63',
      near: 1,
      at: [[7.2,-1.5,-19.6,1.3,14,1.15],[8.45,-1.5,-19.6,1.3,13.05,1.15],[9.7,-1.5,-19.6,1.3,12.1,1.15],[10.95,-1.5,-19.6,1.3,11.15,1.15],[12.2,-1.5,-19.6,1.3,10.2,1.15]]
    },
    {
      t: 'boxes',
      slot: 'base',
      color: '6c6a63',
      near: 1,
      at: [[7.8,-1.5,-16.2,1.3,14,1.15],[9.05,-1.5,-16.2,1.3,13.05,1.15],[10.3,-1.5,-16.2,1.3,12.1,1.15],[11.55,-1.5,-16.2,1.3,11.15,1.15],[12.8,-1.5,-16.2,1.3,10.2,1.15]]
    },
    {
      t: 'boxes',
      slot: 'base',
      color: '6c6a63',
      near: 1,
      at: [[9.8,-1.5,-12.6,1.3,14,1.15],[11.05,-1.5,-12.6,1.3,13.05,1.15],[12.3,-1.5,-12.6,1.3,12.1,1.15],[13.55,-1.5,-12.6,1.3,11.15,1.15],[14.8,-1.5,-12.6,1.3,10.2,1.15]]
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
