// Angkor Borei Museum: A small red museum hall with tiled Khmer roofs, a gabled porch and a spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'angkor_borei_museum',
  title: 'Angkor Borei Museum',
  anchor: [104.97792811,10.99422246],
  heading: 0,
  description: 'A small red museum hall with tiled Khmer roofs, a gabled porch and a spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8e3b32', trim: 'dccfb4', base: '7a362e', roof: 'c0704a', glass: '2c2a28', door: '4a3a2c', gold: 'c9a35c' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic' },
  masses: [
    {
      of: { ring: [[9.8,-5.3],[-9.6,-5.3],[-9.6,5.2],[9.8,5.2]] },
      h: 4.3,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 4.2,
        w: 1.7,
        h: 0.55,
        sillAt: 0.25,
        lights: [5,5],
        surround: 'flat',
        trim: '6a2c26',
        frame: 'b9a98c'
      },
      base: { h: 0.8, out: 0.2 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 24, over: 1.7 }
    },
    {
      of: { ring: [[9.4,-4.2],[-9.2,-4.2],[-9.2,4.1],[9.4,4.1]] },
      y: 5.05,
      h: 0.7,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'gable', pitch: 39, dir: 0, over: 0.5, verge: 'board' }
    },
    {
      of: { ring: [[2.9,-4.4],[-2.9,-4.4],[-2.9,6.4],[2.9,6.4]] },
      y: 5.3,
      h: 1.2,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'gable', pitch: 49, dir: 90, over: 0.45, verge: 'board', gableColor: 'dccfb4' }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 2,
      w: 7,
      depth: 2.6,
      y: 0.8,
      h: 3.5,
      cols: 4,
      r: 0.22,
      ped: 0,
      order: 'doric',
      color: 'a4463a'
    },
    { t: 'sheet', slot: 'roof', color: 'c0704a', faces: [[[-4.2,4.6,8.7],[4.2,4.6,8.7],[3,5.9,5.4],[-3,5.9,5.4]]] },
    {
      t: 'rods',
      color: 'dccfb4',
      lines: [
        [[-4.2,4.6,8.72],[4.2,4.6,8.72],0.14],
        [[-3.25,6.45,6.9],[0,10.25,6.9],0.16],
        [[0,10.25,6.9],[3.25,6.45,6.9],0.16],
        [[-2.4,6.6,6.92],[2.4,6.6,6.92],0.1]
      ]
    },
    { t: 'door', mass: 0, edge: 2, w: 2, h: 2.8, y: 0.8, steps: 0, head: 'flat', surround: 'flat', lights: [2,3] },
    { t: 'steps', mass: 0, edge: 2, w: 4.4, out: 4.4, n: 5 },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'a4463a',
      at: [[-9.4,0.6,6.3,0.34,3.6,0.34],[-6.4,0.6,6.3,0.34,3.6,0.34],[6.4,0.6,6.3,0.34,3.6,0.34],[9.4,0.6,6.3,0.34,3.6,0.34]]
    },
    {
      t: 'turned',
      at: [0,0],
      n: 8,
      slot: 'trim',
      color: 'b9835a',
      layers: [[8,1.7],[9.3,1.55],[9.6,1.85],[9.9,1.25],[10.7,1.15],[11,1.35],[11.3,0.85],[12,0.75],[12.3,0.95],[12.6,0.45],[13.6,0.28],[14,0.42],[14.3,0.14],[16,0.03]]
    },
    {
      t: 'rods',
      color: 'dccfb4',
      lines: [[[-10.1,7.6,0],[-10.65,7.949999999999999,0],0.13],[[-10.65,7.949999999999999,0],[-10.65,8.6,0],0.08]]
    },
    {
      t: 'rods',
      color: 'dccfb4',
      lines: [
        [[10.3,7.6,0],[10.850000000000001,7.949999999999999,0],0.13],
        [[10.850000000000001,7.949999999999999,0],[10.850000000000001,8.6,0],0.08]
      ]
    },
    {
      t: 'rods',
      color: 'dccfb4',
      lines: [
        [[-11.4,4.5,6.9],[-11.950000000000001,4.85,6.9],0.13],
        [[-11.950000000000001,4.85,6.9],[-11.950000000000001,5.5,6.9],0.08]
      ]
    },
    {
      t: 'rods',
      color: 'dccfb4',
      lines: [[[11.6,4.5,6.9],[12.15,4.85,6.9],0.13],[[12.15,4.85,6.9],[12.15,5.5,6.9],0.08]]
    },
    {
      t: 'rods',
      color: 'dccfb4',
      lines: [
        [[-3.3,6.6,6.9],[-3.8499999999999996,6.949999999999999,6.9],0.13],
        [[-3.8499999999999996,6.949999999999999,6.9],[-3.8499999999999996,7.6,6.9],0.08]
      ]
    },
    {
      t: 'rods',
      color: 'dccfb4',
      lines: [
        [[3.3,6.6,6.9],[3.8499999999999996,6.949999999999999,6.9],0.13],
        [[3.8499999999999996,6.949999999999999,6.9],[3.8499999999999996,7.6,6.9],0.08]
      ]
    },
    { t: 'rods', color: 'dccfb4', lines: [[[0,10.2,6.9],[0,11.6,7.2],0.1],[[-9.9,8.1,0],[10,8.1,0],0.1]] }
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
