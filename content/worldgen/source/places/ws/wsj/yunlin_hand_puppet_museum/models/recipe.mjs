// Yunlin Hand Puppet Museum: The old Huwei district office, now a puppet museum: a two-storey yellow center over red brick wings with a stone porch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yunlin_hand_puppet_museum',
  title: 'Yunlin Hand Puppet Museum',
  anchor: [120.4334325,23.7095582],
  heading: 0.459686,
  description: 'The old Huwei district office, now a puppet museum: a two-storey yellow center over red brick wings with a stone porch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '9c5140', wall2: 'c9a865', trim: 'cdbf9f', base: 'a8a094', roof: '4d5258', glass: '37424a', door: '3a2a22' },
  mat: { wall: 'brick', wall2: 'stucco', roof: 'tile_ceramic' },
  masses: [
    {
      of: { ring: [[-8.2,2.6],[-19.3,2.6],[-19.3,17.3],[-8.2,17.3]] },
      h: 4.7,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.4,
        h: 0.62,
        sillAt: 0.22,
        lights: [3,4],
        surround: 'lintel',
        trim: 'cdbf9f',
        frame: 'e6e4da'
      },
      base: { h: 0.9, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 27, over: 0.7 }
    },
    {
      of: { ring: [[19.6,2.6],[7.8,2.6],[7.8,17],[19.6,17]] },
      h: 4.7,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.4,
        h: 0.62,
        sillAt: 0.22,
        lights: [3,4],
        surround: 'lintel',
        trim: 'cdbf9f',
        frame: 'e6e4da'
      },
      base: { h: 0.9, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 27, over: 0.7 }
    },
    {
      of: { ring: [[-6.3,-18],[-19.3,-18],[-19.3,2.6],[-6.3,2.6]] },
      h: 4.7,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.4,
        h: 0.62,
        sillAt: 0.22,
        lights: [3,4],
        surround: 'lintel',
        trim: 'cdbf9f',
        frame: 'e6e4da'
      },
      base: { h: 0.9, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 27, over: 0.7 }
    },
    {
      of: { ring: [[19.5,-17.2],[7.5,-17.2],[7.5,2.6],[19.5,2.6]] },
      h: 4.7,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.4,
        h: 0.62,
        sillAt: 0.22,
        lights: [3,4],
        surround: 'lintel',
        trim: 'cdbf9f',
        frame: 'e6e4da'
      },
      base: { h: 0.9, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 27, over: 0.7 }
    },
    {
      of: { ring: [[7.8,3],[-8.2,3],[-8.2,20],[7.8,20]] },
      h: 4.7,
      floors: 1,
      y: 0.02,
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.4,
        h: 0.62,
        sillAt: 0.22,
        lights: [3,4],
        surround: 'lintel',
        trim: 'cdbf9f',
        frame: 'e6e4da'
      },
      base: { h: 0.9, out: 0.1 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { ring: [[7.8,3],[-8.2,3],[-8.2,20],[7.8,20]] },
      y: 4.72,
      h: 4.3,
      floors: 1,
      slot: 'wall2',
      face: {
        style: 'georgian',
        bay: 3.1,
        w: 1.5,
        h: 0.7,
        sillAt: 0.14,
        lights: [3,4],
        surround: 'flat',
        trim: '6f9c8a',
        frame: 'e6e4da'
      },
      base: false,
      cornice: 'eaves',
      corniceColor: '6f9c8a',
      roof: { type: 'hip', pitch: 28, over: 1.2 }
    }
  ],
  parts: [
    { t: 'gate', at: [-0.2,21.6], deg: 0, w: 7.2, h: 5, thick: 2.8, arches: [{"w":3.3,"h":3.9}], color: 'cdbf9f' },
    { t: 'front', mass: 4, edge: 2, shape: [[0,1],[0.08,1],[1,0.35]], w: 6, h: 2, y: 4.9, thick: 0.5, out: 3 },
    { t: 'boxes', slot: 'trim', color: 'ddd2b4', at: [[-0.2,5,23.05,7.6,0.3,0.2]] },
    { t: 'boxes', slot: 'trim', color: 'a8392f', at: [[-0.2,4.15,23.05,5.8,0.75,0.12]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'b9ad90', at: [[-3.3,0,23.05,0.7,5,0.2],[2.9,0,23.05,0.7,5,0.2]], near: 1 },
    { t: 'boxes', slot: 'wall2', color: 'e6e4da', at: [[-0.2,5.3,20.3,6.2,3.6,0.7]] },
    {
      t: 'boxes',
      slot: 'glass',
      color: '38454c',
      at: [[-2.6,6.4,20.68,0.85,2.1,0.06],[-1.4,6.4,20.68,0.85,2.1,0.06],[-0.2,6.4,20.68,0.85,2.1,0.06],[1,6.4,20.68,0.85,2.1,0.06],[2.2,6.4,20.68,0.85,2.1,0.06]]
    },
    { t: 'boxes', slot: 'trim', color: '6f9c8a', at: [[-0.2,8.75,20.75,6.6,0.3,0.5],[-0.2,6.15,21.2,6.8,0.15,1.1]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '6f9c8a',
      at: [[-3.4,6.3,21.65,0.1,0.8,0.08],[-2.98,6.3,21.65,0.1,0.8,0.08],[-2.56,6.3,21.65,0.1,0.8,0.08],[-2.14,6.3,21.65,0.1,0.8,0.08],[-1.72,6.3,21.65,0.1,0.8,0.08],[-1.3,6.3,21.65,0.1,0.8,0.08],[-0.88,6.3,21.65,0.1,0.8,0.08],[-0.46,6.3,21.65,0.1,0.8,0.08],[-0.04,6.3,21.65,0.1,0.8,0.08],[0.38,6.3,21.65,0.1,0.8,0.08],[0.8,6.3,21.65,0.1,0.8,0.08],[1.22,6.3,21.65,0.1,0.8,0.08],[1.64,6.3,21.65,0.1,0.8,0.08],[2.06,6.3,21.65,0.1,0.8,0.08],[2.48,6.3,21.65,0.1,0.8,0.08],[2.9,6.3,21.65,0.1,0.8,0.08]],
      near: 2
    },
    { t: 'boxes', slot: 'trim', color: '6f9c8a', at: [[-0.2,7.1,21.65,6.8,0.12,0.14]] },
    { t: 'sheet', slot: 'trim', color: 'e6e4da', faces: [[[-3.5,9.05,20.9],[3.1,9.05,20.9],[-0.2,11.1,20.9]]] },
    {
      t: 'sheet',
      slot: 'roof',
      color: '4d5258',
      faces: [
        [[-4,8.95,21.3],[-0.2,11.35,21.3],[-0.2,11.35,15],[-4,8.95,17]],
        [[-0.2,11.35,21.3],[3.6,8.95,21.3],[3.6,8.95,17],[-0.2,11.35,15]]
      ]
    },
    {
      t: 'rods',
      color: '6f9c8a',
      lines: [
        [[-3.9,9,21.32],[-0.2,11.3,21.32],0.14],
        [[-0.2,11.3,21.32],[3.5,9,21.32],0.14],
        [[-0.2,9.1,20.95],[-0.2,11,20.95],0.08],
        [[-1.8,9.1,20.95],[-1.8,10,20.95],0.08],
        [[1.4,9.1,20.95],[1.4,10,20.95],0.08]
      ]
    },
    { t: 'flag', at: [-0.2,22.6], y: 5.3, h: 4.2, color: 'd8d8d8' },
    { t: 'statue', at: [-6,25.5], h: 2, pedestal: [1,1], color: '4f6a4a' }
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
