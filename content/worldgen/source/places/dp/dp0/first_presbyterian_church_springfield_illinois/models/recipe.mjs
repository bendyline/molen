// First Presbyterian Church (Springfield, Illinois): First Presbyterian Church in Springfield: a red brick church with a steep grey roof, a front gable edged in white with a round window and a red arched door, and two towers of unequal height with pyramid caps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'first_presbyterian_church_springfield_illinois',
  title: 'First Presbyterian Church (Springfield, Illinois)',
  anchor: [-89.6470076,39.7985997],
  heading: -1.5948880501597007,
  description: 'First Presbyterian Church in Springfield: a red brick church with a steep grey roof, a front gable edged in white with a round window and a red arched door, and two towers of unequal height with pyramid caps.',
  estimates: ["Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[-3.46,-9.53],[-10.57,-9.36],[-10.65,-22.44],[-26.25,-22.29],[-25.82,14.88],[-10.91,14.75],[-10.89,-3.62],[-3.32,-3.8]]
    }
  ]
};

const design = {
  front: 2,
  ground: false,
  tone: { wall: '8a4a3c', trim: 'd9d0bc', roof: '565c60', base: 'b7ac96', glass: '36404a', door: 'a8352c' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [9.6,-9,16,36,0] },
      h: 12,
      floors: [5,7],
      face: { style: 'romanesque', bay: 5, w: 1.5, h: 0.62 },
      faces: { "2": 'blank' },
      base: { h: 0.9, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 44, dir: 90, over: 0.3, verge: 'coped' }
    },
    {
      of: { rect: [19.6,-25.6,5.8,5.8,0] },
      y: 0.02,
      h: 21,
      floors: [7,6,8],
      face: { style: 'romanesque', bay: 2.1, w: 0.8, h: 0.55, rows: { "2": { style: 'arched', n: 2, w: 1, h: 0.6 } } },
      courses: [1,2],
      quoins: false,
      base: { h: 0.9, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'pyramid', rise: 5.22, over: 0.4, finial: 'ball' }
    },
    {
      of: { rect: [0,-25.6,4.8,4.6,0] },
      y: 0.02,
      h: 17,
      floors: [7,6,4],
      face: { style: 'romanesque', bay: 2.1, w: 0.8, h: 0.55, rows: { "2": { style: 'arched', n: 2, w: 1, h: 0.6 } } },
      courses: [1,2],
      quoins: false,
      base: { h: 0.9, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'pyramid', rise: 4.32, over: 0.4, finial: 'ball' }
    },
    {
      of: 'part:0',
      h: 8.4,
      floors: 2,
      face: { style: 'arched', bay: 4, w: 1.3 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [6.5,12,32,9,0] },
      h: 8,
      floors: 2,
      face: { style: 'arched', bay: 4, w: 1.3 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'front', mass: 0, edge: 2, shape: 'triangle', w: 15.6, h: 8.4, thick: 0.6, color: '8a4a3c' },
    {
      t: 'rods',
      color: 'd9d0bc',
      lines: [[[17.4,12.1,-27.5],[9.6,20.5,-27.5],0.3],[[9.6,20.5,-27.5],[1.8,12.1,-27.5],0.3]]
    },
    { t: 'steps', mass: 0, edge: 2, w: 6, n: 8, out: 0.4 },
    {
      t: 'sheet',
      slot: 'door',
      color: 'a8352c',
      faces: [
        [[11.4,1.4,-27.34],[7.8,1.4,-27.34],[7.8,4.2,-27.34],[7.888,4.756,-27.34],[8.144,5.258,-27.34],[8.542,5.656,-27.34],[9.044,5.912,-27.34],[9.6,6,-27.34],[10.156,5.912,-27.34],[10.658,5.656,-27.34],[11.056,5.258,-27.34],[11.312,4.756,-27.34],[11.4,4.2,-27.34]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '7a2c24',
      faces: [
        [[7.8,4.2,-27.4],[7.35,4.2,-27.4],[7.427,4.782,-27.4],[7.861,4.666,-27.4]],
        [[7.861,4.666,-27.4],[7.427,4.782,-27.4],[7.651,5.325,-27.4],[8.041,5.1,-27.4]],
        [[8.041,5.1,-27.4],[7.651,5.325,-27.4],[8.009,5.791,-27.4],[8.327,5.473,-27.4]],
        [[8.327,5.473,-27.4],[8.009,5.791,-27.4],[8.475,6.149,-27.4],[8.7,5.759,-27.4]],
        [[8.7,5.759,-27.4],[8.475,6.149,-27.4],[9.018,6.373,-27.4],[9.134,5.939,-27.4]],
        [[9.134,5.939,-27.4],[9.018,6.373,-27.4],[9.6,6.45,-27.4],[9.6,6,-27.4]],
        [[9.6,6,-27.4],[9.6,6.45,-27.4],[10.182,6.373,-27.4],[10.066,5.939,-27.4]],
        [[10.066,5.939,-27.4],[10.182,6.373,-27.4],[10.725,6.149,-27.4],[10.5,5.759,-27.4]],
        [[10.5,5.759,-27.4],[10.725,6.149,-27.4],[11.191,5.791,-27.4],[10.873,5.473,-27.4]],
        [[10.873,5.473,-27.4],[11.191,5.791,-27.4],[11.549,5.325,-27.4],[11.159,5.1,-27.4]],
        [[11.159,5.1,-27.4],[11.549,5.325,-27.4],[11.773,4.782,-27.4],[11.339,4.666,-27.4]],
        [[11.339,4.666,-27.4],[11.773,4.782,-27.4],[11.85,4.2,-27.4],[11.4,4.2,-27.4]]
      ]
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '36404a',
      faces: [
        [[13.1,7.6,-27.32],[12.1,7.6,-27.32],[12.1,10.4,-27.32],[12.124,10.555,-27.32],[12.195,10.694,-27.32],[12.306,10.805,-27.32],[12.445,10.876,-27.32],[12.6,10.9,-27.32],[12.755,10.876,-27.32],[12.894,10.805,-27.32],[13.005,10.694,-27.32],[13.076,10.555,-27.32],[13.1,10.4,-27.32]]
      ]
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '36404a',
      faces: [
        [[11.6,7.6,-27.32],[10.6,7.6,-27.32],[10.6,10.4,-27.32],[10.624,10.555,-27.32],[10.695,10.694,-27.32],[10.806,10.805,-27.32],[10.945,10.876,-27.32],[11.1,10.9,-27.32],[11.255,10.876,-27.32],[11.394,10.805,-27.32],[11.505,10.694,-27.32],[11.576,10.555,-27.32],[11.6,10.4,-27.32]]
      ]
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '36404a',
      faces: [
        [[10.1,7.6,-27.32],[9.1,7.6,-27.32],[9.1,10.4,-27.32],[9.124,10.555,-27.32],[9.195,10.694,-27.32],[9.306,10.805,-27.32],[9.445,10.876,-27.32],[9.6,10.9,-27.32],[9.755,10.876,-27.32],[9.894,10.805,-27.32],[10.005,10.694,-27.32],[10.076,10.555,-27.32],[10.1,10.4,-27.32]]
      ]
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '36404a',
      faces: [
        [[8.6,7.6,-27.32],[7.6,7.6,-27.32],[7.6,10.4,-27.32],[7.624,10.555,-27.32],[7.695,10.694,-27.32],[7.806,10.805,-27.32],[7.945,10.876,-27.32],[8.1,10.9,-27.32],[8.255,10.876,-27.32],[8.394,10.805,-27.32],[8.505,10.694,-27.32],[8.576,10.555,-27.32],[8.6,10.4,-27.32]]
      ]
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '36404a',
      faces: [
        [[7.1,7.6,-27.32],[6.1,7.6,-27.32],[6.1,10.4,-27.32],[6.124,10.555,-27.32],[6.195,10.694,-27.32],[6.306,10.805,-27.32],[6.445,10.876,-27.32],[6.6,10.9,-27.32],[6.755,10.876,-27.32],[6.894,10.805,-27.32],[7.005,10.694,-27.32],[7.076,10.555,-27.32],[7.1,10.4,-27.32]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'd9d0bc',
      faces: [[[13.8,7,-27.38],[5.4,7,-27.38],[5.4,7.45,-27.38],[13.8,7.45,-27.38]]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'd9d0bc',
      faces: [
        [[7.7,14.6,-27.7],[7.845,15.327,-27.7],[8.256,15.944,-27.7],[8.873,16.355,-27.7],[9.6,16.5,-27.7],[10.327,16.355,-27.7],[10.944,15.944,-27.7],[11.355,15.327,-27.7],[11.5,14.6,-27.7],[11.355,13.873,-27.7],[10.944,13.256,-27.7],[10.327,12.845,-27.7],[9.6,12.7,-27.7],[8.873,12.845,-27.7],[8.256,13.256,-27.7],[7.845,13.873,-27.7]]
      ]
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '36404a',
      faces: [
        [[8.1,14.6,-27.78],[8.214,15.174,-27.78],[8.539,15.661,-27.78],[9.026,15.986,-27.78],[9.6,16.1,-27.78],[10.174,15.986,-27.78],[10.661,15.661,-27.78],[10.986,15.174,-27.78],[11.1,14.6,-27.78],[10.986,14.026,-27.78],[10.661,13.539,-27.78],[10.174,13.214,-27.78],[9.6,13.1,-27.78],[9.026,13.214,-27.78],[8.539,13.539,-27.78],[8.214,14.026,-27.78]]
      ]
    },
    { t: 'turned', at: [16.9,-28.3], slot: 'trim', color: 'd9d0bc', n: 4, layers: [[21,0.55],[22.8,0.4],[24,0.04]] },
    { t: 'turned', at: [22.3,-28.3], slot: 'trim', color: 'd9d0bc', n: 4, layers: [[21,0.55],[22.8,0.4],[24,0.04]] },
    { t: 'turned', at: [16.9,-22.9], slot: 'trim', color: 'd9d0bc', n: 4, layers: [[21,0.55],[22.8,0.4],[24,0.04]] },
    { t: 'turned', at: [22.3,-22.9], slot: 'trim', color: 'd9d0bc', n: 4, layers: [[21,0.55],[22.8,0.4],[24,0.04]] }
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
