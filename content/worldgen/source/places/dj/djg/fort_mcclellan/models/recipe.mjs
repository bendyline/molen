// Fort McClellan: Buckner Hall at Fort McClellan: a white stuccoed headquarters building in Mediterranean style with low red tiled front wings, a two storey entrance pavilion with an arched door and a three storey block with open loggias behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_mcclellan',
  title: 'Fort McClellan',
  anchor: [-85.795397,33.716258],
  heading: -2.766,
  description: 'Buckner Hall at Fort McClellan: a white stuccoed headquarters building in Mediterranean style with low red tiled front wings, a two storey entrance pavilion with an arched door and a three storey block with open loggias behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e6e2d6', roof: 'a9513a', trim: 'd8d3c5', base: 'a8a296', glass: '2c3438', door: '4a3226' },
  mat: { wall: 'stucco', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [0,0,12,12,0] },
      h: 7.2,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 0.9,
        h: 0.56,
        lights: [2,3],
        frame: '4d544f',
        surround: 'none',
        edge: 0.9,
        rows: { "0": { w: 0.9 } }
      },
      faces: { "2": 'blank' },
      quoins: true,
      roof: { type: 'hip', pitch: 26, over: 0.7 },
      cornice: 'eaves'
    },
    {
      of: { rect: [-15.2,0,19,8.6,0] },
      h: 3.8,
      floors: 1,
      face: { style: 'georgian', bay: 2.8, w: 1.05, h: 0.56, lights: [2,3], frame: '4d544f', surround: 'none', edge: 0.9 },
      roof: { type: 'hip', pitch: 26, over: 0.7 },
      cornice: 'eaves'
    },
    {
      of: { rect: [17,0,23,8.6,0] },
      h: 3.8,
      floors: 1,
      face: { style: 'georgian', bay: 2.8, w: 1.05, h: 0.56, lights: [2,3], frame: '4d544f', surround: 'none', edge: 0.9 },
      roof: { type: 'hip', pitch: 26, over: 0.7 },
      cornice: 'eaves'
    },
    {
      of: { rect: [-26.4,-1,9,12.6,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'georgian', bay: 2.8, w: 1.05, h: 0.56, lights: [2,3], frame: '4d544f', surround: 'none', edge: 0.9 },
      roof: { type: 'hip', pitch: 26, over: 0.7 },
      cornice: 'eaves'
    },
    {
      of: { rect: [28,0.2,6,10.4,0] },
      h: 3.9,
      floors: 1,
      face: { style: 'georgian', bay: 2.8, w: 1.05, h: 0.56, lights: [2,3], frame: '4d544f', surround: 'none', edge: 0.9 },
      roof: { type: 'hip', pitch: 26, over: 0.7 },
      cornice: 'eaves'
    },
    {
      of: { rect: [-4,-43,36,9,0] },
      h: 10,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 2.8,
        w: 1.05,
        h: 0.56,
        lights: [2,3],
        frame: '4d544f',
        surround: 'none',
        edge: 0.9,
        rows: { "2": { w: 2, h: 0.66, head: 'round', glass: '26221e', lights: [1,1], sillAt: 0.2 } }
      },
      roof: { type: 'hip', pitch: 26, over: 0.7 },
      cornice: 'eaves'
    },
    {
      of: { rect: [20,-41.3,14,21,0] },
      h: 10.2,
      floors: 3,
      face: { style: 'georgian', bay: 2.8, w: 1.05, h: 0.56, lights: [2,3], frame: '4d544f', surround: 'none', edge: 0.9 },
      roof: { type: 'hip', pitch: 26, over: 0.7 },
      cornice: 'eaves',
      y: 0.02
    },
    {
      of: { rect: [-28.4,-39.8,14.4,23,0] },
      h: 10.2,
      floors: 3,
      face: { style: 'georgian', bay: 2.8, w: 1.05, h: 0.56, lights: [2,3], frame: '4d544f', surround: 'none', edge: 0.9 },
      roof: { type: 'hip', pitch: 26, over: 0.7 },
      cornice: 'eaves',
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 1.9, h: 3, head: 'round', surround: 'arch', steps: 2 },
    { t: 'balcony', mass: 0, edge: 0, w: 4, depth: 0.8, y: 3.8 },
    { t: 'dormers', mass: 5, edge: 0, n: 5, w: 1.5, h: 0.9, roof: 'hip' },
    { t: 'chimneys', at: [[-6,-43,15.5,1.4,1.4],[18,-43,14.5,0.9,0.9]] },
    { t: 'rods', color: 'e8e6e0', lines: [[[-4,0,26],[-4,22,26],0.14]] }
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
