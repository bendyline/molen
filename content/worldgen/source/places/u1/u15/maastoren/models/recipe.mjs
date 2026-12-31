// Maastoren: The Maastoren on the Wilhelminapier in Rotterdam: a very tall pale silver office and apartment slab with a lower dark slab set against it, a stepped glass crown with a mast, and a low entrance with a steel canopy.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'maastoren',
  title: 'Maastoren',
  anchor: [4.4934013,51.908791],
  heading: 33.69,
  description: 'The Maastoren on the Wilhelminapier in Rotterdam: a very tall pale silver office and apartment slab with a lower dark slab set against it, a stepped glass crown with a mast, and a low entrance with a steel canopy.',
  estimates: ["Outline and wall positions follow the mapped building and 9 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[-6.58,6.2],[13.6,6.26],[13.6,-8.36],[-4.23,-8.2],[-24.87,-16.58],[-30.54,-2.17]] },
    { ring: [[10.89,12.49],[11.04,6.41],[-6.58,6.2],[-6.73,12.29]] },
    { ring: [[7.72,6.41],[7.77,0.18],[-3.62,0.02],[-3.77,6.11]] },
    {
      ring: [[-15.73,27.36],[-15.62,28.18],[-5.71,28.43],[-5.66,27.51],[23.86,27.97],[24.12,12.75],[-30.59,12.03],[-30.96,27.1]]
    },
    { ring: [[-6.73,12.29],[-6.58,6.2],[-29.16,-1.76],[-29.98,0.34],[-30.59,12.03]] },
    { ring: [[24.12,12.75],[29.74,12.54],[29.89,-8.81],[13.6,-8.36],[13.6,6.26],[11.04,6.41],[10.89,12.49]] },
    { ring: [[-4.23,-8.2],[20.55,-8.55],[-18.54,-29],[-18.64,-16.53],[-16.8,-15.76],[-17.62,-13.66]] },
    { ring: [[20.55,-8.55],[9.77,-28.38],[-18.54,-29]] },
    { ring: [[20.55,-8.55],[28.67,-8.66],[28.83,-23.38],[30.76,-23.12],[30.81,-27.36],[10.02,-27.66]] }
  ]
};

const design = {
  ground: false,
  front: 1,
  tone: { wall: 'd3d8db', trim: 'eef1f2', roof: '6a6f74', base: '6e7378', glass: '425a6c', door: '2a2e32' },
  mat: { wall: 'metal_painted', roof: 'membrane', base: 'metal_painted' },
  masses: [
    {
      of: 'part:0',
      h: 150,
      floors: 38,
      face: {
        style: 'modern',
        bay: 3,
        w: 1.75,
        h: 0.6,
        sillAt: 0.2,
        lights: [1,1],
        frame: 'b9c2c8',
        glass: '4a6274',
        surround: 'none'
      },
      base: false,
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: 'part:1',
      y: 0.02,
      h: 162,
      floors: 42,
      color: 'c6ced2',
      face: { style: 'curtain', bay: 2.4, frame: 'dfe6e8', glass: '6e93a0' },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: 'part:0',
      grow: -0.5,
      y: 150,
      h: 12,
      floors: 3,
      color: 'a9c0c4',
      face: { style: 'curtain', bay: 2.6, frame: 'e8eeee', glass: '6e93a0' },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 1.4, coping: 'eef1f2' }
    },
    { of: 'part:2', y: 162, h: 4.5, floors: 1, color: 'e4e8ea', face: 'blank', base: false, roof: { type: 'flat' } },
    {
      of: 'part:3',
      h: 108,
      floors: 28,
      color: '39424a',
      face: {
        style: 'modern',
        bay: 2.9,
        w: 1.8,
        h: 0.6,
        sillAt: 0.2,
        lights: [1,1],
        frame: '6c7880',
        glass: '54707e',
        surround: 'none'
      },
      base: false,
      cornice: 'band',
      corniceColor: '8a9298',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: 'part:4',
      h: 45,
      floors: 11,
      color: '4a535b',
      face: {
        style: 'modern',
        bay: 3,
        w: 1.9,
        h: 0.6,
        sillAt: 0.2,
        lights: [1,1],
        frame: '7a858c',
        glass: '4a6272',
        surround: 'none'
      },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: 'part:5',
      h: 45,
      floors: 11,
      color: 'b4bcc0',
      face: {
        style: 'modern',
        bay: 3,
        w: 1.8,
        h: 0.6,
        sillAt: 0.2,
        lights: [1,1],
        frame: '8a949a',
        glass: '4a6272',
        surround: 'none'
      },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: 'part:6',
      h: 20,
      floors: 5,
      color: '8b9298',
      face: { style: 'ribbon', ribbon: true, h: 0.45 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: 'part:7',
      h: 20,
      floors: 5,
      color: '8b9298',
      face: { style: 'ribbon', ribbon: true, h: 0.45 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: 'part:8',
      h: 15,
      floors: 4,
      color: '9aa0a4',
      face: { style: 'ribbon', ribbon: true, h: 0.45 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    {
      t: 'rods',
      color: 'dfe3e6',
      lines: [[[2,166,3],[2,179,3],0.25],[[2,172,3],[4,172,3],0.08],[[-18,162,-6],[-18,168,-6],0.12]]
    },
    { t: 'box', at: [3,6.6,31.2], size: [30,0.35,6], color: '2c3034' },
    {
      t: 'rods',
      near: 1,
      color: 'c9ced2',
      lines: [
        [[-9,0,32.6],[-9,3,32.6],0.16],
        [[-9,3,32.6],[-11.8,6.6,33.6],0.07],
        [[-9,3,32.6],[-6.2,6.6,33.6],0.07],
        [[-9,3,32.6],[-11.2,6.6,29.6],0.07],
        [[-9,3,32.6],[-6.8,6.6,29.6],0.07],
        [[-1,0,32.6],[-1,3,32.6],0.16],
        [[-1,3,32.6],[-3.8,6.6,33.6],0.07],
        [[-1,3,32.6],[1.7999999999999998,6.6,33.6],0.07],
        [[-1,3,32.6],[-3.2,6.6,29.6],0.07],
        [[-1,3,32.6],[1.2000000000000002,6.6,29.6],0.07],
        [[7,0,32.6],[7,3,32.6],0.16],
        [[7,3,32.6],[4.2,6.6,33.6],0.07],
        [[7,3,32.6],[9.8,6.6,33.6],0.07],
        [[7,3,32.6],[4.8,6.6,29.6],0.07],
        [[7,3,32.6],[9.2,6.6,29.6],0.07],
        [[15,0,32.6],[15,3,32.6],0.16],
        [[15,3,32.6],[12.2,6.6,33.6],0.07],
        [[15,3,32.6],[17.8,6.6,33.6],0.07],
        [[15,3,32.6],[12.8,6.6,29.6],0.07],
        [[15,3,32.6],[17.2,6.6,29.6],0.07]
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
