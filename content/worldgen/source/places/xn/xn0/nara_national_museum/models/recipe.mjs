// Nara National Museum: The museum hall of 1894 in Nara Park, now the Buddhist Sculpture Hall: a yellow and grey Western-style building with a tall arched entrance between paired columns under a curved pediment, low blind wings and a copper roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nara_national_museum',
  title: 'Nara National Museum',
  anchor: [135.83665672,34.68365508],
  heading: -90,
  description: 'The museum hall of 1894 in Nara Park, now the Buddhist Sculpture Hall: a yellow and grey Western-style building with a tall arched entrance between paired columns under a curved pediment, low blind wings and a copper roof.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[9.24,18.6],[9.24,13.45],[27.41,13.45],[27.41,3.87],[30.11,3.87],[30.11,-1.53],[27.65,-1.53],[27.65,-11.11],[8.26,-11.11],[8.26,-16.75],[4.57,-16.75],[4.57,-18.96],[-3.04,-18.96],[-3.04,-16.51],[-8.44,-16.51],[-8.44,-10.86],[-25.87,-10.86],[-25.87,-1.04],[-29.55,-1.04],[-29.55,4.61],[-26.12,4.61],[-26.12,13.45],[-8.19,13.45],[-8.19,18.6]]
    }
  ],
  parts: [],
  ground: {
    x: -34.2,
    z: -23.7,
    step: 6,
    nx: 13,
    h: [-2.9,-2.5,-2.1,-1.6,-0.9,-0.3,0.4,1.2,1.9,2.5,3.2,3.1,2.9,-2.5,-2.1,-1.7,-1.3,-0.8,-0.3,0.4,1.2,1.9,2.4,2.8,2.9,2.8,-2.1,-1.8,-1.5,-1.1,-0.7,-0.3,0.4,1.1,1.7,2.1,2.5,2.6,2.6,-1.8,-1.6,-1.5,-1.1,-0.7,-0.3,0.3,0.8,1.3,1.7,2.1,2.2,2.2,-1.5,-1.4,-1.4,-1.1,-0.7,-0.3,0.1,0.6,1,1.3,1.7,1.8,1.8,-1.4,-1.4,-1.4,-1.1,-0.7,-0.3,0,0.3,0.6,1,1.3,1.4,1.4,-1.4,-1.4,-1.4,-1.1,-0.7,-0.3,-0.2,0,0.2,0.6,1,1.1,1.1,-1.3,-1.4,-1.4,-1.1,-0.8,-0.4,-0.4,-0.4,-0.2,0.2,0.6,0.7,0.7,-1,-1.2,-1.3,-1.2,-1,-0.8,-0.8,-0.8,-0.6,-0.2,0.2,0.4,0.6]
  }
};

const design = {
  front: 23,
  tone: {
    wall: 'e2cd98',
    wall2: 'c9c2b0',
    roof: '6f8f83',
    roof2: '5c6460',
    trim: 'c3bdac',
    base: 'b0aa9a',
    glass: '3a4449',
    door: '5d5648',
    metal: 'd9dcd9'
  },
  mat: {
    wall: 'plaster_lime',
    wall2: 'stone_ashlar',
    roof: 'metal_copper',
    roof2: 'slate',
    trim: 'stone_ashlar',
    base: 'stone_ashlar'
  },
  masses: [
    {
      of: 'plan',
      h: 6.3,
      floors: 1,
      face: 'blank',
      base: { h: 1.1, out: 0.12 },
      cornice: 'classical',
      corniceScale: 0.8,
      pilasters: { bay: 4.4, w: 0.8, d: 0.16, y: 1.1 },
      roof: { type: 'flat', parapet: 0.1 }
    },
    {
      of: { rect: [0.5,11.4,17.3,14.5,0] },
      h: 10.6,
      floors: 1,
      face: 'blank',
      base: { h: 1.1, out: 0.12 },
      cornice: 'classical',
      corniceScale: 1.2,
      dentils: 0.6,
      quoins: 'c3bdac',
      roof: { type: 'mansard', lower: 2, lowerRise: 2.2, deck: true, over: 0.1 }
    },
    {
      of: { rect: [0.8,0.8,45,15.6,0] },
      h: 8.2,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'hip', pitch: 13, top: 1.1, over: 0.1 }
    },
    {
      of: { ring: [[-8.4,-8],[8.3,-8],[8.3,-16.8],[4.6,-16.8],[4.6,-19],[-3,-19],[-3,-16.5],[-8.4,-16.5]] },
      h: 8.6,
      floors: 1,
      face: 'blank',
      base: { h: 1.1, out: 0.12 },
      cornice: 'classical',
      pilasters: { bay: 4.2, w: 0.7, d: 0.16, y: 1.1 },
      roof: { type: 'hip', pitch: 20, top: 1.6, over: 0.1 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: 'all', kind: 'stone', y: 6.4, d: -0.3 },
    {
      t: 'portal',
      mass: 1,
      edge: 0,
      w: 5.4,
      h: 8.3,
      d: 0.5,
      doorW: 2.9,
      doorH: 5.3,
      y: 0.3,
      head: 'round',
      slot: 'wall2',
      color: 'e2cd98',
      doorColor: '6a6354'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c3bdac',
      at: [[-3.1,0,19.35,2.3,1.5,1.6],[4.1,0,19.35,2.3,1.5,1.6],[-3.1,8.3,19.35,2.5,1.3,1.5],[4.1,8.3,19.35,2.5,1.3,1.5]]
    },
    { t: 'column', at: [-3.7,19.5], y: 1.5, h: 6.85, r: 0.42, order: 'corinthian', color: 'c9c4b6' },
    { t: 'column', at: [-2.5,19.5], y: 1.5, h: 6.85, r: 0.42, order: 'corinthian', color: 'c9c4b6' },
    { t: 'column', at: [3.5,19.5], y: 1.5, h: 6.85, r: 0.42, order: 'corinthian', color: 'c9c4b6' },
    { t: 'column', at: [4.7,19.5], y: 1.5, h: 6.85, r: 0.42, order: 'corinthian', color: 'c9c4b6' },
    {
      t: 'front',
      mass: 1,
      edge: 0,
      w: 9.9,
      y: 9.6,
      h: 2.9,
      shape: [[0,1],[0.2,0.97],[0.4,0.88],[0.6,0.72],[0.8,0.5],[0.94,0.3],[1,0.26],[1,0]],
      thick: 1.6,
      out: 1.4,
      slot: 'wall2',
      color: 'c9c2b0'
    },
    { t: 'relief', mass: 1, edge: 0, w: 5.6, y: 9.95, h: 1.1, d: 1.48, color: 'b7b09c' },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 2.3500000000000005,
      y: 1.7,
      w: 1.7,
      h: 3.9,
      head: 'round',
      lights: [1,1],
      glass: '5a5f58',
      trim: 'c3bdac'
    },
    { t: 'relief', mass: 1, edge: 0, x: 2.3500000000000005, y: 6.5, w: 1.7, h: 1.5, d: 0.14, color: 'c9c4b6' },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 14.95,
      y: 1.7,
      w: 1.7,
      h: 3.9,
      head: 'round',
      lights: [1,1],
      glass: '5a5f58',
      trim: 'c3bdac'
    },
    { t: 'relief', mass: 1, edge: 0, x: 14.95, y: 6.5, w: 1.7, h: 1.5, d: 0.14, color: 'c9c4b6' },
    { t: 'relief', mass: 1, edge: 0, w: 17, y: 8.4, h: 0.3, d: 0.1, color: 'c3bdac' },
    { t: 'relief', mass: 0, edge: 1, u: 0.12, y: 3.6, w: 2.6, h: 1.1, d: 0.1, color: 'c9c4b6', near: 1 },
    { t: 'relief', mass: 0, edge: 1, u: 0.33, y: 3.6, w: 2.6, h: 1.1, d: 0.1, color: 'c9c4b6', near: 1 },
    { t: 'relief', mass: 0, edge: 1, u: 0.54, y: 3.6, w: 2.6, h: 1.1, d: 0.1, color: 'c9c4b6', near: 1 },
    { t: 'relief', mass: 0, edge: 21, u: 0.88, y: 3.6, w: 2.6, h: 1.1, d: 0.1, color: 'c9c4b6', near: 1 },
    { t: 'relief', mass: 0, edge: 21, u: 0.6699999999999999, y: 3.6, w: 2.6, h: 1.1, d: 0.1, color: 'c9c4b6', near: 1 },
    { t: 'relief', mass: 0, edge: 21, u: 0.45999999999999996, y: 3.6, w: 2.6, h: 1.1, d: 0.1, color: 'c9c4b6', near: 1 },
    { t: 'window', mass: 0, edge: 1, u: 0.86, y: 1.9, w: 1.8, h: 2.7, head: 'flat', lights: [2,3], trim: 'c3bdac' },
    { t: 'gable', near: 1, mass: 0, edge: 1, u: 0.86, w: 3.2, h: -1.2, rise: 0.9, back: 0.2, out: 0.4, low: -1.3 },
    { t: 'window', mass: 0, edge: 21, u: 0.14, y: 1.9, w: 1.8, h: 2.7, head: 'flat', lights: [2,3], trim: 'c3bdac' },
    { t: 'gable', near: 1, mass: 0, edge: 21, u: 0.14, w: 3.2, h: -1.2, rise: 0.9, back: 0.2, out: 0.4, low: -1.3 },
    { t: 'window', mass: 0, edge: 4, u: 0.5, y: 1.9, w: 1.8, h: 2.7, head: 'flat', lights: [2,3], trim: 'c3bdac' },
    { t: 'gable', near: 1, mass: 0, edge: 4, u: 0.5, w: 3.2, h: -1.2, rise: 0.9, back: 0.2, out: 0.4, low: -1.3 },
    { t: 'window', mass: 0, edge: 18, u: 0.5, y: 1.9, w: 1.8, h: 2.7, head: 'flat', lights: [2,3], trim: 'c3bdac' },
    { t: 'gable', near: 1, mass: 0, edge: 18, u: 0.5, w: 3.2, h: -1.2, rise: 0.9, back: 0.2, out: 0.4, low: -1.3 },
    { t: 'window', mass: 0, edge: 7, u: 0.14, y: 1.9, w: 1.8, h: 2.7, head: 'flat', lights: [2,3], trim: 'c3bdac' },
    { t: 'gable', near: 1, mass: 0, edge: 7, u: 0.14, w: 3.2, h: -1.2, rise: 0.9, back: 0.2, out: 0.4, low: -1.3 },
    { t: 'window', mass: 0, edge: 15, u: 0.86, y: 1.9, w: 1.8, h: 2.7, head: 'flat', lights: [2,3], trim: 'c3bdac' },
    { t: 'gable', near: 1, mass: 0, edge: 15, u: 0.86, w: 3.2, h: -1.2, rise: 0.9, back: 0.2, out: 0.4, low: -1.3 },
    {
      t: 'rods',
      near: 2,
      color: 'd9dcd9',
      lines: [
        [[-14,10.5,0.8],[15.6,10.5,0.8],0.06],
        [[-14,10,0.8],[15.6,10,0.8],0.05],
        [[-14,9.2,0.8],[-14,10.8,0.8],0.035],
        [[-12.767,9.2,0.8],[-12.767,10.8,0.8],0.035],
        [[-11.533999999999999,9.2,0.8],[-11.533999999999999,10.8,0.8],0.035],
        [[-10.301,9.2,0.8],[-10.301,10.8,0.8],0.035],
        [[-9.068,9.2,0.8],[-9.068,10.8,0.8],0.035],
        [[-7.834999999999999,9.2,0.8],[-7.834999999999999,10.8,0.8],0.035],
        [[-6.601999999999999,9.2,0.8],[-6.601999999999999,10.8,0.8],0.035],
        [[-5.369,9.2,0.8],[-5.369,10.8,0.8],0.035],
        [[-4.135999999999999,9.2,0.8],[-4.135999999999999,10.8,0.8],0.035],
        [[-2.9029999999999987,9.2,0.8],[-2.9029999999999987,10.8,0.8],0.035],
        [[-1.6699999999999982,9.2,0.8],[-1.6699999999999982,10.8,0.8],0.035],
        [[-0.4369999999999994,9.2,0.8],[-0.4369999999999994,10.8,0.8],0.035],
        [[0.7960000000000012,9.2,0.8],[0.7960000000000012,10.8,0.8],0.035],
        [[2.029,9.2,0.8],[2.029,10.8,0.8],0.035],
        [[3.2620000000000005,9.2,0.8],[3.2620000000000005,10.8,0.8],0.035],
        [[4.495000000000001,9.2,0.8],[4.495000000000001,10.8,0.8],0.035],
        [[5.7280000000000015,9.2,0.8],[5.7280000000000015,10.8,0.8],0.035],
        [[6.961000000000002,9.2,0.8],[6.961000000000002,10.8,0.8],0.035],
        [[8.194000000000003,9.2,0.8],[8.194000000000003,10.8,0.8],0.035],
        [[9.427000000000003,9.2,0.8],[9.427000000000003,10.8,0.8],0.035],
        [[10.660000000000004,9.2,0.8],[10.660000000000004,10.8,0.8],0.035],
        [[11.893,9.2,0.8],[11.893,10.8,0.8],0.035],
        [[13.126000000000001,9.2,0.8],[13.126000000000001,10.8,0.8],0.035],
        [[14.359000000000002,9.2,0.8],[14.359000000000002,10.8,0.8],0.035],
        [[15.592000000000002,9.2,0.8],[15.592000000000002,10.8,0.8],0.035]
      ]
    },
    { t: 'finial', at: [-14.2,9.2,0.8], h: 2.4, kind: 'spire', color: 'd9dcd9' },
    { t: 'finial', at: [15.8,9.2,0.8], h: 2.4, kind: 'spire', color: 'd9dcd9' },
    { t: 'finial', at: [-6,12.7,11.4], h: 1.2, kind: 'ball', color: 'd9dcd9' },
    { t: 'finial', at: [7,12.7,11.4], h: 1.2, kind: 'ball', color: 'd9dcd9' }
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
