// Panagia Skripou Monastery: Panagia Skripou at Orchomenos: a broad Byzantine church of grey-beige stone with red tile roofs stepping up from low side bays to a cross arm, an arched entrance porch, lattice windows and a low tiled dome on a wide round drum.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'panagia_skripou_monastery',
  title: 'Panagia Skripou Monastery',
  anchor: [22.97639543,38.49389454],
  heading: 80.13419306,
  description: 'Panagia Skripou at Orchomenos: a broad Byzantine church of grey-beige stone with red tile roofs stepping up from low side bays to a cross arm, an arched entrance porch, lattice windows and a low tiled dome on a wide round drum.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'b8ab96', trim: 'cfc5b2', roof: 'b0684e', base: '968a78', glass: '2e2a27', door: '5a3a26' },
  mat: { wall: 'stone_limestone', roof: 'tile_ceramic', trim: 'brick' },
  masses: [
    {
      of: { rect: [0,0.6,6.4,19,0] },
      h: 7.6,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 22, over: 0.35, dir: 90 }
    },
    {
      of: { rect: [0,-1.6,13.2,6.2,0] },
      h: 7.4,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1, h: 0.3, sillAt: 0.45, surround: 'arch', trim: 'a56a52' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 22, over: 0.35, dir: 0 }
    },
    {
      of: { rect: [-4.9,0.6,3.4,19,0] },
      h: 4.8,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.6,
        h: 0.42,
        sillAt: 0.26,
        lights: [5,5],
        surround: 'flat',
        trim: 'd8d0c0',
        frame: 'e8e4da'
      },
      base: { h: 0.6, out: 0.1 },
      cornice: 'corbel',
      roof: { type: 'shed', rise: 1.2, down: 180, over: 0.3 }
    },
    {
      of: { rect: [4.9,0.6,3.4,19,0] },
      h: 4.8,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.6,
        h: 0.42,
        sillAt: 0.26,
        lights: [5,5],
        surround: 'flat',
        trim: 'd8d0c0',
        frame: 'e8e4da'
      },
      base: { h: 0.6, out: 0.1 },
      cornice: 'corbel',
      roof: { type: 'shed', rise: 1.2, down: 0, over: 0.3 }
    },
    {
      of: { rect: [0,9.1,13.2,5,0] },
      h: 4.6,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.6,
        h: 0.42,
        sillAt: 0.26,
        lights: [5,5],
        surround: 'flat',
        trim: 'd8d0c0',
        frame: 'e8e4da'
      },
      base: { h: 0.6, out: 0.1 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 20, over: 0.3 }
    },
    {
      of: { apse: [0,-8.9,2.5,270,8,0.2] },
      h: 5.8,
      floors: 1,
      face: { style: 'arched', bay: 2.4, w: 0.7, h: 0.4, sillAt: 0.3 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 22, over: 0.2 }
    },
    {
      of: { circle: [0,-1.6,3,12,15] },
      y: 8,
      h: 3.2,
      floors: 1,
      face: { style: 'arched', bay: 1.6, n: 1, w: 0.75, h: 0.66, sillAt: 0.18, edge: 0.2, surround: 'arch', trim: 'a56a52' },
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'portal',
      mass: 4,
      edge: 0,
      w: 4,
      h: 3.8,
      d: 1.9,
      rise: 1.3,
      doorW: 2.4,
      doorH: 3.2,
      head: 'round',
      roofColor: 'b0684e'
    },
    { t: 'window', mass: 0, edge: 0, x: 2.25, y: 6, w: 0.7, h: 1.4, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 3.2, y: 6, w: 0.7, h: 1.8, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 4.15, y: 6, w: 0.7, h: 1.4, head: 'round' },
    {
      t: 'turned',
      at: [0,-1.6],
      layers: [[11.2,3.35],[11.45,3.3],[12.3,2.7],[13,1.7],[13.35,0.8],[13.45,0.12]],
      n: 16,
      color: 'b98772'
    },
    {
      t: 'rods',
      color: 'd8d2c4',
      lines: [
        [[0,13.4,-1.6],[0,14.3,-1.6],0.12],
        [[-0.25200000000000006,14.012,-1.6],[0.25200000000000006,14.012,-1.6],0.11]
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
