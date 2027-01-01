// Lake Crescent Lodge: White shingled lakeside lodge of 1915 with a broad front gable over a hip-roofed porch, dormers on the long roof and a glazed sun porch toward the lake.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lake_crescent_lodge',
  title: 'Lake Crescent Lodge',
  anchor: [-123.79993816,48.05706865],
  heading: -55.62,
  description: 'White shingled lakeside lodge of 1915 with a broad front gable over a hip-roofed porch, dormers on the long roof and a glazed sun porch toward the lake.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  tone: { wall: 'e4e0d2', trim: 'f0ede4', roof: '706b64', base: '7d756a', glass: '35404a', door: '3c2c22' },
  mat: { wall: 'wood_painted_shingle', roof: 'shingle_cedar' },
  masses: [
    {
      of: { rect: [-7,0.6,20.6,29.6,0] },
      h: 6.8,
      floors: 2,
      face: { style: 'cottage', bay: 3.2, w: 1.3, h: 0.6, frame: 'eeebe2' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 1 }
    },
    {
      of: { rect: [10.4,-8.3,14,16,0] },
      h: 5.8,
      floors: 2,
      face: { style: 'cottage', bay: 3, w: 1.6, frame: 'eeebe2' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 32, dir: 0, over: 0.8 }
    },
    {
      of: { rect: [5.6,4,4.6,16,0] },
      h: 3.3,
      floors: 1,
      face: { style: 'curtain', bay: 0.9, frame: 'eeebe2' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 16 }
    }
  ],
  parts: [
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'eeeae0',
      at: [[-16.404,0,18.25,0.22,3.1799999999999997,0.22,0],[-13.202666666666667,0,18.25,0.22,3.1799999999999997,0.22,0],[-10.001333333333335,0,18.25,0.22,3.1799999999999997,0.22,0],[-6.800000000000001,0,18.25,0.22,3.1799999999999997,0.22,0],[-3.5986666666666665,0,18.25,0.22,3.1799999999999997,0.22,0],[-0.3973333333333322,0,18.25,0.22,3.1799999999999997,0.22,0],[2.8039999999999985,0,18.25,0.22,3.1799999999999997,0.22,0],[-6.800000000000001,3.16,16.9,19.6,0.24,3,0]]
    },
    {
      near: 1,
      t: 'rods',
      color: 'eeeae0',
      lines: [
        [[-16.404,0.55,18.28],[2.8039999999999985,0.55,18.28],0.06],
        [[-16.404,1,18.28],[2.8039999999999985,1,18.28],0.06]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'roof',
      color: '706b64',
      faces: [[[-16.6,4.3,15.4],[-16.6,3.4,18.75],[3,3.4,18.75],[3,4.3,15.4]]]
    },
    { t: 'door', edge: 0, w: 1.6, h: 2.6, steps: 0 },
    { t: 'window', edge: 0, y: 8.6, w: 1.3, h: 1.5, head: 'flat', surround: 'flat' },
    { t: 'window', edge: 0, u: 0.3, y: 5.2, w: 1.4, h: 1.5, head: 'flat', surround: 'flat' },
    { t: 'window', edge: 0, u: 0.5, y: 5.2, w: 1.4, h: 1.5, head: 'flat', surround: 'flat' },
    { t: 'window', edge: 0, u: 0.7, y: 5.2, w: 1.4, h: 1.5, head: 'flat', surround: 'flat' },
    { t: 'dormers', mass: 0, edges: [1,3], bay: 13, w: 2.4, h: 1.7, roof: 'gable', in: 0.5 },
    { t: 'chimneys', at: [[-10,-6,14.2,1.6,1.2,0]] }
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
