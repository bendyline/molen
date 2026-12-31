// Red Oak Creek Covered Bridge: A long covered bridge of the 1840s by Horace King. Closed walls of dark weathered boards end in slanted hoods over both portals, and pale piers carry the span.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'red_oak_creek_covered_bridge',
  title: 'Red Oak Creek Covered Bridge',
  anchor: [-84.55228319,33.038513],
  heading: -12.80427,
  description: 'A long covered bridge of the 1840s by Horace King. Closed walls of dark weathered boards end in slanted hoods over both portals, and pale piers carry the span.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  masses: [],
  tone: { wall: '6a5849', trim: '7d6c5a', roof: '6f6357', base: 'b5b0a4' },
  mat: { wall: 'wood_vertical', trim: 'wood_plain', roof: 'shingle_cedar', base: 'concrete_plain' },
  parts: [
    {
      t: 'coveredbridge',
      at: [0,0],
      len: 41.6,
      w: 4.36,
      h: 4.1,
      rise: 1.45,
      truss: 'x',
      bays: 26,
      portal: { shape: 'flat', w: 3.7, h: 3.7 },
      drop: 6.7,
      abut: 0,
      timber: '5a4a3c',
      piers: [[-19.6,1.1],[19.6,1.1]],
      stone: 'b5b0a4',
      over: 0.42,
      gable: 1.72
    },
    {
      t: 'sheet',
      faces: [
        [[-22.400000000000002,4.159999999999999,-2.5],[-22.400000000000002,4.159999999999999,2.5],[-22.400000000000002,5.53,0]],
        [[-22.400000000000002,3.7499999999999996,-2.18],[-22.400000000000002,3.7499999999999996,2.18],[-22.400000000000002,4.159999999999999,2.18],[-22.400000000000002,4.159999999999999,-2.18]],
        [[22.400000000000002,5.53,0],[22.400000000000002,4.159999999999999,2.5],[22.400000000000002,4.159999999999999,-2.5]],
        [[22.400000000000002,4.159999999999999,-2.18],[22.400000000000002,4.159999999999999,2.18],[22.400000000000002,3.7499999999999996,2.18],[22.400000000000002,3.7499999999999996,-2.18]]
      ],
      color: '85765f',
      slot: 'wall'
    },
    {
      t: 'sheet',
      faces: [
        [[-22.35,4.1,-2.14],[-20.8,4.1,-2.14],[-20.8,0,-2.14]],
        [[-20.8,0,2.14],[-20.8,4.1,2.14],[-22.35,4.1,2.14]],
        [[20.8,0,-2.14],[20.8,4.1,-2.14],[22.35,4.1,-2.14]],
        [[22.35,4.1,2.14],[20.8,4.1,2.14],[20.8,0,2.14]]
      ],
      color: '6a5849',
      slot: 'wall'
    },
    {
      t: 'boxes',
      color: '6a5849',
      slot: 'wall',
      near: 1,
      at: [[0,-0.75,-2.2,41.5,0.95,0.12],[0,-0.75,2.2,41.5,0.95,0.12]]
    },
    { t: 'boxes', color: 'b5b0a4', slot: 'base', at: [[-22,-6.7,0,1,6,4.3],[22,-6.7,0,1,6,4.3]] },
    { t: 'boxes', color: '5a4a3c', slot: 'trim', at: [[-21.68,-0.68,0,1.72,0.62,4.3],[21.68,-0.68,0,1.72,0.62,4.3]] },
    {
      t: 'rods',
      color: '6f6050',
      near: 1,
      lines: [
        [[-20.9,1.05,-2],[-22.5,1.05,-2],0.09],
        [[-20.9,0.6,-2],[-22.5,0.6,-2],0.07],
        [[-22.4,-0.1,-2],[-22.4,1.15,-2],0.1],
        [[-20.9,1.05,2],[-22.5,1.05,2],0.09],
        [[-20.9,0.6,2],[-22.5,0.6,2],0.07],
        [[-22.4,-0.1,2],[-22.4,1.15,2],0.1],
        [[20.9,1.05,-2],[22.5,1.05,-2],0.09],
        [[20.9,0.6,-2],[22.5,0.6,-2],0.07],
        [[22.4,-0.1,-2],[22.4,1.15,-2],0.1],
        [[20.9,1.05,2],[22.5,1.05,2],0.09],
        [[20.9,0.6,2],[22.5,0.6,2],0.07],
        [[22.4,-0.1,2],[22.4,1.15,2],0.1]
      ]
    }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
