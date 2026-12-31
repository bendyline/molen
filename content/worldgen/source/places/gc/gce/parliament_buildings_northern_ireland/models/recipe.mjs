// Parliament Buildings (Northern Ireland): Stormont, the Parliament Buildings in Belfast: a very long Portland stone block on a rusticated base, a central portico of six giant columns with a sculpted pediment, a raised attic behind it crowned by a figure, and end pavilions.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'parliament_buildings_northern_ireland',
  title: 'Parliament Buildings (Northern Ireland)',
  anchor: [-5.83209771,54.60499012],
  heading: 26.565,
  description: 'Stormont, the Parliament Buildings in Belfast: a very long Portland stone block on a rusticated base, a central portico of six giant columns with a sculpted pediment, a raised attic behind it crowned by a figure, and end pavilions.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'd6cfbd', trim: 'e2ddcd', roof: '8b8a82', base: 'bdb6a4', glass: '3b444a', door: '4a463c' },
  mat: { wall: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: {
        ring: [[-9.1,24.8],[-9.2,28.6],[12.2,28.5],[12.2,24.1],[57.9,22.8],[57.2,11.4],[59.3,11.3],[58.5,-17.1],[57.1,-17.2],[57.1,-27.6],[11,-27],[10.7,-28.8],[-11.8,-28.5],[-11.8,-26.8],[-56.5,-25.9],[-56.9,-14.7],[-58.7,-14.4],[-59.4,14.4],[-57.4,14.6],[-57.6,24.9]]
      },
      h: 6.2,
      floors: 1,
      slot: 'base',
      face: {
        style: 'classical',
        bay: 4.1,
        w: 1.5,
        h: 0.55,
        lights: [2,3],
        surround: 'none',
        trim: 'e2ddcd',
        frame: '6b6a62',
        head: 'flat'
      },
      base: { h: 1.4, out: 0.25 },
      cornice: 'band',
      corniceColor: 'e2ddcd',
      roof: { type: 'flat' }
    },
    {
      of: {
        ring: [[-9.1,24.8],[-9.2,28.6],[12.2,28.5],[12.2,24.1],[57.9,22.8],[57.2,11.4],[59.3,11.3],[58.5,-17.1],[57.1,-17.2],[57.1,-27.6],[11,-27],[10.7,-28.8],[-11.8,-28.5],[-11.8,-26.8],[-56.5,-25.9],[-56.9,-14.7],[-58.7,-14.4],[-59.4,14.4],[-57.4,14.6],[-57.6,24.9]]
      },
      grow: -0.15,
      y: 6.2,
      h: 13.4,
      floors: [5.2,4.4,3.8],
      face: {
        style: 'classical',
        bay: 4.1,
        w: 1.7,
        h: 0.62,
        lights: [2,3],
        surround: 'lintel',
        trim: 'e2ddcd',
        frame: '6b6a62',
        head: 'flat'
      },
      base: false,
      courses: [2],
      cornice: 'classical',
      corniceScale: 1.4,
      dentils: true,
      roof: { type: 'flat', parapet: 1.3 }
    },
    {
      of: { rect: [1.5,16,24,21,0] },
      y: 19.6,
      h: 6.2,
      floors: 1,
      face: { bay: 3.3, w: 1.3, h: 0.45 },
      base: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [1.5,14,13,12,0] },
      y: 25.8,
      h: 2.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 14 }
    }
  ],
  parts: [
    {
      t: 'boxes',
      near: 1,
      color: '57534a',
      at: [[-33,19.7,-12,16,0.12,8,0],[33,19.7,-12,16,0.12,8,0],[-10.5,19.7,-11.5,9,0.12,11,0],[15.5,19.7,-11.5,9,0.12,11,0],[-33,19.7,9.5,16,0.12,8,0],[33,19.7,9.5,16,0.12,8,0]]
    },
    { t: 'box', at: [1.5,0,31.200000000000003], size: [23,6.2,5.2], color: 'bdb6a4' },
    { t: 'door', at: [-5.1,33.82], w: 2, h: 3.8, head: 'round', surround: 'arch' },
    { t: 'door', at: [-1.7999999999999998,33.82], w: 2, h: 3.8, head: 'round', surround: 'arch' },
    { t: 'door', at: [1.5,33.82], w: 2, h: 3.8, head: 'round', surround: 'arch' },
    { t: 'door', at: [4.8,33.82], w: 2, h: 3.8, head: 'round', surround: 'arch' },
    { t: 'door', at: [8.1,33.82], w: 2, h: 3.8, head: 'round', surround: 'arch' },
    { t: 'column', at: [-6.699999999999999,32.6], y: 6.2, h: 11.2, r: 0.8, color: 'e2ddcd', order: 'ionic' },
    { t: 'column', at: [-3.4000000000000004,32.6], y: 6.2, h: 11.2, r: 0.8, color: 'e2ddcd', order: 'ionic' },
    { t: 'column', at: [-0.1399999999999999,32.6], y: 6.2, h: 11.2, r: 0.8, color: 'e2ddcd', order: 'ionic' },
    { t: 'column', at: [3.1399999999999997,32.6], y: 6.2, h: 11.2, r: 0.8, color: 'e2ddcd', order: 'ionic' },
    { t: 'column', at: [6.4,32.6], y: 6.2, h: 11.2, r: 0.8, color: 'e2ddcd', order: 'ionic' },
    { t: 'column', at: [9.7,32.6], y: 6.2, h: 11.2, r: 0.8, color: 'e2ddcd', order: 'ionic' },
    { t: 'box', at: [1.5,17.4,31.150000000000002], size: [21,2.2,5], color: 'e2ddcd' },
    {
      t: 'sheet',
      faces: [
        [[-9,19.6,33.65],[12,19.6,33.65],[1.5,23.4,33.65]],
        [[-9,19.6,33.65],[1.5,23.4,33.65],[1.5,23.4,28.6],[-9,19.6,28.6]],
        [[1.5,23.4,33.65],[12,19.6,33.65],[12,19.6,28.6],[1.5,23.4,28.6]]
      ],
      color: 'd9d3c2'
    },
    {
      t: 'rods',
      color: 'b4ad9c',
      lines: [
        [[-9.3,19.7,33.75],[1.5,23.7,33.75],0.25],
        [[1.5,23.7,33.75],[12.3,19.7,33.75],0.25],
        [[-9.3,19.6,33.75],[12.3,19.6,33.75],0.25]
      ]
    },
    {
      t: 'statue',
      at: [1.5,20],
      y: 28.6,
      h: 3.4,
      pedestal: [1.6,2.4],
      color: 'c9c2b0',
      wear: 'robe',
      arms: ["down","raise"]
    },
    { t: 'steps', at: [1.5,35], w: 25, n: 6, h: 1.4, out: 0.6 }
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
