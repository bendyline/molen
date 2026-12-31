// Solignac Abbey: Solignac Abbey church: a Romanesque granite cross church with a tall square porch tower over a deep round-arched portal with bell openings above, a long nave with round-arched windows and blind arches, a broad transept and a round apse with radiating chapels.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'solignac_abbey',
  title: 'Solignac Abbey',
  anchor: [1.27567291,45.75467855],
  heading: 106.69924423,
  description: 'Solignac Abbey church: a Romanesque granite cross church with a tall square porch tower over a deep round-arched portal with bell openings above, a long nave with round-arched windows and blind arches, a broad transept and a round apse with radiating chapels.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -23.7,
    z: -38.5,
    step: 6,
    nx: 9,
    h: [-0.7,-1,-1.2,-1.5,-1.8,-2.2,-2.5,-2.9,-3.2,-0.4,-0.6,-0.9,-1.1,-1.4,-1.8,-2.1,-2.5,-2.8,0,-0.3,-0.5,-0.8,-1,-1.4,-1.7,-2.1,-2.4,0.3,0.1,-0.2,-0.4,-0.7,-1,-1.4,-1.8,-2.1,0.6,0.4,0.1,-0.2,-0.5,-0.8,-1.1,-1.5,-1.8,0.8,0.6,0.3,0,-0.3,-0.6,-0.9,-1.2,-1.6,1.1,0.8,0.5,0.2,-0.1,-0.3,-0.6,-1,-1.3,1.2,1,0.7,0.4,0.1,-0.2,-0.4,-0.8,-1.2,1.4,1.1,0.8,0.5,0.2,0,-0.3,-0.7,-1,1.5,1.2,1,0.7,0.4,0.1,-0.2,-0.6,-0.9,1.5,1.3,1.2,0.8,0.5,0.2,-0.1,-0.5,-0.8,1.6,1.4,1.2,0.9,0.6,0.3,0,-0.4,-0.7,1.8,1.6,1.3,1,0.7,0.4,0.1,-0.3,-0.6,1.9,1.7,1.4,1.1,0.8,0.5,0.2,-0.2,-0.5,1.9,1.7,1.4,1.2,0.9,0.6,0.2,-0.2,-0.5]
  }
};

const design = {
  front: 0,
  tone: { wall: 'a8936f', trim: 'b7a684', roof: '79604e', base: '8c7a5e', glass: '2c3238', door: '4a3322' },
  mat: { wall: 'stone_granite', roof: 'tile_ceramic', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0.7,11.5,16.6,29,0] },
      h: 14,
      floors: 1,
      face: { style: 'romanesque', bay: 5.6, w: 1.7, h: 0.42, sillAt: 0.42, lights: [1,3] },
      base: { h: 1, out: 0.18 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 34, over: 0.35, dir: 90, maxGable: 20 }
    },
    {
      of: { rect: [0,-11.4,37.6,16,0] },
      h: 13.6,
      floors: 1,
      face: { style: 'romanesque', bay: 5.2, w: 1.5, h: 0.4, sillAt: 0.4, lights: [1,3] },
      base: { h: 1, out: 0.18 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 34, over: 0.35, dir: 0, maxGable: 20 }
    },
    {
      of: { apse: [0.6,-23,7.8,270,10,4] },
      h: 11.6,
      floors: 1,
      face: { style: 'romanesque', bay: 3.2, w: 1.1, h: 0.34, sillAt: 0.55, lights: [1,3] },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 28, over: 0.3 }
    },
    {
      of: { apse: [-9.2,-23.5,3.6,250,7,2.5] },
      h: 7.4,
      floors: 1,
      face: { style: 'romanesque', bay: 2.6, w: 0.8, h: 0.45, sillAt: 0.3, lights: [1,3] },
      base: { h: 0.7, out: 0.12 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 30, over: 0.25 }
    },
    {
      of: { apse: [1,-30.5,3.6,270,7,2.5] },
      h: 7.4,
      floors: 1,
      face: { style: 'romanesque', bay: 2.6, w: 0.8, h: 0.45, sillAt: 0.3, lights: [1,3] },
      base: { h: 0.7, out: 0.12 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 30, over: 0.25 }
    },
    {
      of: { apse: [10.6,-23.8,3.6,290,7,2.5] },
      h: 7.4,
      floors: 1,
      face: { style: 'romanesque', bay: 2.6, w: 0.8, h: 0.45, sillAt: 0.3, lights: [1,3] },
      base: { h: 0.7, out: 0.12 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 30, over: 0.25 }
    },
    {
      of: { rect: [0.7,31,12.4,10.6,0] },
      y: 0,
      h: 21,
      floors: 1,
      face: 'blank',
      base: { h: 1, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0.7,31.4,10.2,8.4,0] },
      y: 21,
      h: 7,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', pitch: 27, over: 0.35, dir: 90, verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'portal',
      mass: 6,
      edge: 0,
      w: 9.4,
      h: 10.4,
      d: 0.9,
      rise: 0.8,
      doorW: 5.8,
      doorH: 8.6,
      head: 'round',
      roofColor: 'b7a684'
    },
    { t: 'door', mass: 6, edge: 0, w: 5.2, h: 8, head: 'round', y: 0 },
    { t: 'window', mass: 7, edge: 0, x: 2.9999999999999996, y: 1.6, w: 2.1, h: 4.2, head: 'round' },
    { t: 'box', at: [-1.4000000000000001,22.8,35.85], size: [1,1.2,0.3], color: '4a3d2e', deg: 0 },
    { t: 'window', mass: 7, edge: 0, x: 7.199999999999999, y: 1.6, w: 2.1, h: 4.2, head: 'round' },
    { t: 'box', at: [2.8,22.8,35.85], size: [1,1.2,0.3], color: '4a3d2e', deg: 0 },
    { t: 'window', mass: 6, edge: 0, y: 13.4, w: 1.8, h: 3.4, head: 'round' },
    { t: 'buttresses', mass: 6, edges: [0,1,3], n: 2, w: 1.8, d: 1.1, h: 14 },
    { t: 'buttresses', mass: 0, edges: [1,3], n: 4, w: 1.2, d: 0.9, h: 13.4 },
    { t: 'buttresses', mass: 1, edges: [1,3], n: 2, w: 1.2, d: 0.9, h: 13 },
    {
      t: 'rods',
      color: '45413c',
      lines: [
        [[0.7,30.6,35.4],[0.7,32.2,35.4],0.12],
        [[0.2519999999999999,31.688000000000002,35.4],[1.1480000000000001,31.688000000000002,35.4],0.11]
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
