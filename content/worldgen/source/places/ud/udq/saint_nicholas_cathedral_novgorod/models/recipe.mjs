// Saint Nicholas Cathedral, Novgorod: Saint Nicholas Cathedral in Yaroslav's Court, Novgorod: a tall white cube with arched gables and flat pilaster strips, five dark domes on white drums, three east apses and a low white two-storey wing to the west.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'saint_nicholas_cathedral_novgorod',
  title: 'Saint Nicholas Cathedral, Novgorod',
  anchor: [31.28524338,58.51778227],
  heading: 90,
  description: 'Saint Nicholas Cathedral in Yaroslav\'s Court, Novgorod: a tall white cube with arched gables and flat pilaster strips, five dark domes on white drums, three east apses and a low white two-storey wing to the west.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'f0eee7', trim: 'f8f6f0', roof: '6e7478', base: 'd8d4c8', glass: '26292e', door: '6a4428', gold: 'c8a850' },
  mat: { wall: 'plaster_lime', roof: 'metal_standing_seam', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [-0.5,-7,18,23,0] },
      h: 18,
      floors: [6,6,6],
      face: { style: 'arched', bay: 6, w: 1.1, h: 0.5, sillAt: 0.25, surround: 'none', rows: { "0": 'blank' } },
      base: { h: 0.6 },
      pilasters: { bay: 6, w: 1, d: 0.28 },
      cornice: 'none',
      roof: { type: 'hip', rise: 2.6, over: 0 }
    },
    {
      of: { apse: [-6,-18.6,2.6,180,10,0.6] },
      h: 16,
      floors: 3,
      face: { style: 'arched', bay: 3, w: 0.7, h: 0.45, surround: 'none', rows: { "0": 'blank' } },
      cornice: 'simple',
      roof: { type: 'saucer', rise: 1.4 },
      y: 0.02
    },
    {
      of: { apse: [-0.5,-18.6,3.2,180,10,0.6] },
      h: 17,
      floors: 3,
      face: { style: 'arched', bay: 3, w: 0.7, h: 0.45, surround: 'none', rows: { "0": 'blank' } },
      cornice: 'simple',
      roof: { type: 'saucer', rise: 1.4 },
      y: 0.02
    },
    {
      of: { apse: [5,-18.6,2.6,180,10,0.6] },
      h: 16,
      floors: 3,
      face: { style: 'arched', bay: 3, w: 0.7, h: 0.45, surround: 'none', rows: { "0": 'blank' } },
      cornice: 'simple',
      roof: { type: 'saucer', rise: 1.4 },
      y: 0.02
    },
    {
      of: { rect: [-0.2,12.9,16.2,16.8,0] },
      h: 7,
      floors: 2,
      face: { style: 'georgian', bay: 3.4, w: 1.2 },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 20, over: 0.4 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 0,
      u: 0.16666666666666666,
      shape: [[0,1],[0.3,0.95],[0.6,0.78],[0.85,0.5],[1,0]],
      w: 5.85,
      h: 2.8,
      thick: 0.5,
      out: 0.06,
      color: 'f0eee7'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 0,
      u: 0.5,
      shape: [[0,1],[0.3,0.95],[0.6,0.78],[0.85,0.5],[1,0]],
      w: 5.85,
      h: 3.4,
      thick: 0.5,
      out: 0.06,
      color: 'f0eee7'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 0,
      u: 0.8333333333333334,
      shape: [[0,1],[0.3,0.95],[0.6,0.78],[0.85,0.5],[1,0]],
      w: 5.85,
      h: 2.8,
      thick: 0.5,
      out: 0.06,
      color: 'f0eee7'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 1,
      u: 0.16666666666666666,
      shape: [[0,1],[0.3,0.95],[0.6,0.78],[0.85,0.5],[1,0]],
      w: 7.516666666666667,
      h: 2.8,
      thick: 0.5,
      out: 0.06,
      color: 'f0eee7'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 1,
      u: 0.5,
      shape: [[0,1],[0.3,0.95],[0.6,0.78],[0.85,0.5],[1,0]],
      w: 7.516666666666667,
      h: 3.4,
      thick: 0.5,
      out: 0.06,
      color: 'f0eee7'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 1,
      u: 0.8333333333333334,
      shape: [[0,1],[0.3,0.95],[0.6,0.78],[0.85,0.5],[1,0]],
      w: 7.516666666666667,
      h: 2.8,
      thick: 0.5,
      out: 0.06,
      color: 'f0eee7'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 2,
      u: 0.16666666666666666,
      shape: [[0,1],[0.3,0.95],[0.6,0.78],[0.85,0.5],[1,0]],
      w: 5.85,
      h: 2.8,
      thick: 0.5,
      out: 0.06,
      color: 'f0eee7'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 2,
      u: 0.5,
      shape: [[0,1],[0.3,0.95],[0.6,0.78],[0.85,0.5],[1,0]],
      w: 5.85,
      h: 3.4,
      thick: 0.5,
      out: 0.06,
      color: 'f0eee7'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 2,
      u: 0.8333333333333334,
      shape: [[0,1],[0.3,0.95],[0.6,0.78],[0.85,0.5],[1,0]],
      w: 5.85,
      h: 2.8,
      thick: 0.5,
      out: 0.06,
      color: 'f0eee7'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 3,
      u: 0.16666666666666666,
      shape: [[0,1],[0.3,0.95],[0.6,0.78],[0.85,0.5],[1,0]],
      w: 7.516666666666667,
      h: 2.8,
      thick: 0.5,
      out: 0.06,
      color: 'f0eee7'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 3,
      u: 0.5,
      shape: [[0,1],[0.3,0.95],[0.6,0.78],[0.85,0.5],[1,0]],
      w: 7.516666666666667,
      h: 3.4,
      thick: 0.5,
      out: 0.06,
      color: 'f0eee7'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 3,
      u: 0.8333333333333334,
      shape: [[0,1],[0.3,0.95],[0.6,0.78],[0.85,0.5],[1,0]],
      w: 7.516666666666667,
      h: 2.8,
      thick: 0.5,
      out: 0.06,
      color: 'f0eee7'
    },
    {
      t: 'dome',
      at: [-0.5,-7],
      y: 19.5,
      r: 3.7,
      drum: 6.2,
      rise: 4,
      n: 'round',
      wins: 8,
      dome: '3a3c42',
      roofSlot: 'wall',
      finial: 'cross',
      finialH: 2
    },
    {
      t: 'dome',
      at: [-6.2,-14.2],
      y: 19,
      r: 2.4,
      drum: 4.6,
      rise: 2.7,
      n: 'round',
      wins: 8,
      dome: '3a3c42',
      roofSlot: 'wall',
      finial: 'cross',
      finialH: 1.3
    },
    {
      t: 'dome',
      at: [5.8,-14.2],
      y: 19,
      r: 2.4,
      drum: 4.6,
      rise: 2.7,
      n: 'round',
      wins: 8,
      dome: '3a3c42',
      roofSlot: 'wall',
      finial: 'cross',
      finialH: 1.3
    },
    {
      t: 'dome',
      at: [-6.2,0.20000000000000018],
      y: 19,
      r: 2.4,
      drum: 4.6,
      rise: 2.7,
      n: 'round',
      wins: 8,
      dome: '3a3c42',
      roofSlot: 'wall',
      finial: 'cross',
      finialH: 1.3
    },
    {
      t: 'dome',
      at: [5.8,0.20000000000000018],
      y: 19,
      r: 2.4,
      drum: 4.6,
      rise: 2.7,
      n: 'round',
      wins: 8,
      dome: '3a3c42',
      roofSlot: 'wall',
      finial: 'cross',
      finialH: 1.3
    },
    {
      t: 'portico',
      near: 1,
      mass: 4,
      edge: 0,
      w: 9,
      depth: 1.2,
      h: 3.4,
      n: 4,
      r: 0.25,
      order: 'doric',
      ped: 1.4,
      y: 3.6
    },
    { t: 'door', mass: 0, edge: 3, u: 0.5, w: 1.8, h: 3.2, head: 'round', surround: 'arch' }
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
