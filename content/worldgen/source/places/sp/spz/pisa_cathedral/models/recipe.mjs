// Pisa Cathedral: The cathedral of Pisa, begun in 1064, in pale marble with dark bands. A five-aisled nave and an arcaded transept meet under an oval dome, the apse carries two open galleries, and the west front has four tiers of small columns above seven blind arches.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pisa_cathedral',
  title: 'Pisa Cathedral',
  anchor: [10.3957227,43.7234999],
  heading: 91,
  description: 'The cathedral of Pisa, begun in 1064, in pale marble with dark bands. A five-aisled nave and an arcaded transept meet under an oval dome, the apse carries two open galleries, and the west front has four tiers of small columns above seven blind arches.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 5 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[17.44,48.83],[42.26,48.54],[41.58,-39.93],[5.11,-39.51],[6.23,48.96],[17.45,48.97]] },
    { ring: [[32.77,48.71],[31.66,-39.76],[15.04,-39.68],[15.94,49]] },
    { ring: [[55.58,-28.95],[-8.94,-28.48],[-8.72,-3.66],[56.01,-4.36]] },
    { ring: [[55.71,-21.84],[-9.02,-21.36],[-8.82,-9.7],[55.91,-10.4]] },
    {
      ring: [[20.51,-23.16],[18.6,-21.19],[17.34,-18.79],[17.18,-15.98],[17.45,-12.75],[18.8,-9.75],[21.21,-7.63],[23.16,-7.03],[24.24,-7.25],[26.16,-8.37],[28.27,-11.22],[28.88,-13.17],[29.23,-17.92],[28.54,-20.28],[26.12,-23.26],[22.43,-24.06]]
    }
  ],
  ground: {
    x: -17,
    z: -54.6,
    step: 6,
    nx: 15,
    h: [-2,-1.8,-1.6,-1.5,-1.3,-1.2,-1.1,-1,-0.8,-0.7,-0.7,-0.6,-0.5,-0.5,-0.5,-1.9,-1.7,-1.5,-1.3,-1.1,-1,-0.9,-0.7,-0.6,-0.5,-0.4,-0.4,-0.3,-0.3,-0.3,-1.7,-1.5,-1.3,-1.1,-0.9,-0.8,-0.6,-0.5,-0.3,-0.3,-0.2,-0.1,0,0,0,-1.5,-1.3,-1.1,-0.9,-0.7,-0.6,-0.4,-0.2,-0.1,0,0.1,0.2,0.2,0.3,0.3,-1.3,-1.1,-0.9,-0.7,-0.5,-0.4,-0.2,0,0.2,0.3,0.3,0.4,0.5,0.5,0.5,-1.2,-1,-0.8,-0.6,-0.4,-0.1,0.1,0.3,0.5,0.5,0.6,0.7,0.8,0.8,0.7,-1.1,-0.9,-0.7,-0.4,-0.2,0.1,0.3,0.5,0.7,0.8,0.9,0.9,1,1,0.9,-1,-0.7,-0.5,-0.3,0,0.3,0.5,0.8,1,1.1,1.1,1.2,1.2,1.1,1,-0.9,-0.6,-0.3,-0.1,0.2,0.5,0.7,1,1.2,1.3,1.4,1.4,1.4,1.3,1.2,-0.8,-0.6,-0.3,0,0.3,0.6,0.9,1.2,1.4,1.5,1.6,1.5,1.5,1.4,1.2,-0.7,-0.5,-0.2,0.2,0.5,0.8,1.1,1.4,1.6,1.7,1.8,1.7,1.6,1.4,1.2,-0.7,-0.4,-0.1,0.2,0.6,0.9,1.3,1.5,1.7,1.8,1.9,1.7,1.6,1.4,1.2,-0.6,-0.4,0,0.3,0.7,1,1.4,1.6,1.8,1.9,1.9,1.8,1.6,1.4,1.1,-0.6,-0.3,0,0.4,0.7,1.1,1.5,1.7,1.9,1.9,1.9,1.8,1.6,1.4,1.1,-0.5,-0.2,0.1,0.4,0.8,1.2,1.5,1.7,1.9,1.9,2,1.8,1.6,1.4,1.1,-0.5,-0.2,0.1,0.5,0.8,1.2,1.6,1.8,2,2,1.9,1.8,1.6,1.3,1,-0.5,-0.2,0.1,0.5,0.8,1.2,1.6,1.8,2,1.9,1.9,1.7,1.5,1.3,0.9,-0.5,-0.2,0.1,0.4,0.8,1.2,1.6,1.8,2,1.9,1.8,1.7,1.5,1.2,0.8,-0.5,-0.3,0.1,0.4,0.8,1.2,1.6,1.8,2,1.9,1.8,1.6,1.4,1.1,0.7,-0.6,-0.3,0,0.3,0.7,1.2,1.6,1.8,1.9,1.9,1.8,1.6,1.3,1,0.6]
  }
};

const design = {
  front: 0,
  tone: {
    wall: 'e3ddcd',
    wall2: 'd3ccba',
    trim: 'efeadd',
    roof: 'a3a8a8',
    base: 'cfc8b7',
    glass: '4b4d4c',
    door: '5d4a36',
    gold: 'b9a16a'
  },
  mat: {
    wall: 'stone_marble',
    wall2: 'stone_marble',
    trim: 'stone_marble',
    roof: 'metal_standing_seam',
    base: 'stone_marble',
    door: 'metal_bronze_cast'
  },
  masses: [
    {
      of: 'part:0',
      h: 19.6,
      floors: [11.8,7.8],
      face: { style: 'arched', bay: 5.2, w: 1.1, h: 0.46, surround: 'arch', rows: { "0": { w: 0.9, h: 0.34, sillAt: 0.42 } } },
      faces: { "0": 'blank', "4": 'blank' },
      base: { h: 1.2, out: 0.2 },
      pilasters: { bay: 5.2, w: 0.45, d: 0.18, y: 12.4, under: 0.6 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 22, top: 3.6, over: 0.3 }
    },
    {
      of: 'part:1',
      h: 29,
      floors: [23,6],
      face: { style: 'arched', bay: 5.2, w: 1.1, h: 0.5, rows: { "0": { none: true } } },
      pilasters: { bay: 5.2, w: 0.4, d: 0.15, y: 22.6, under: 0.6 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 26, dir: 90, maxGable: 22, over: 0.3, verge: 'coped' }
    },
    {
      of: 'part:2',
      h: 19.6,
      floors: [11.8,7.8],
      face: { style: 'arched', bay: 5.2, w: 1.1, h: 0.46, rows: { "0": { w: 0.9, h: 0.34, sillAt: 0.42 } } },
      base: { h: 1.2, out: 0.2 },
      pilasters: { bay: 5.2, w: 0.45, d: 0.18, y: 12.4, under: 0.6 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 22, top: 3.6, over: 0.3 }
    },
    {
      of: 'part:3',
      h: 27.6,
      floors: [21.6,6],
      face: { style: 'arched', bay: 5.2, w: 1.1, h: 0.5, rows: { "0": { none: true } } },
      pilasters: { bay: 5.2, w: 0.4, d: 0.15, y: 21.8, under: 0.6 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 26, dir: 0, maxGable: 22, over: 0.3, verge: 'coped' }
    },
    { of: { circle: [23.3,-15.7,8.4,16] }, h: 36, floors: 1, face: 'blank', cornice: 'simple', roof: { type: 'flat' } },
    {
      of: 'part:4',
      y: 36,
      h: 1.6,
      floors: 1,
      face: 'blank',
      roof: { type: 'pointed', rise: 10.4, ribs: 'c9cccb', finial: 'ball', finialH: 3.6, over: 0.25 }
    },
    {
      of: { apse: [23.3,-41,8.4,-90,8,1.5] },
      h: 25.8,
      floors: [11.8,7,7],
      face: {
        style: 'arched',
        bay: 3,
        w: 0.8,
        h: 0.4,
        rows: { "0": { n: 1, w: 0.8, h: 0.34, sillAt: 0.4 }, "1": { none: true }, "2": { none: true } }
      },
      base: { h: 1.2, out: 0.2 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'cone', at: [23.3,-41], rise: 4.4, over: 0.5, finial: false }
    },
    {
      of: {
        ring: [[-2.2,-22],[-8.047156501530601,-21.755336383148386],[-10.23537860237056,-20.376347733891684],[-11.690286981967512,-18.360021538520247],[-12.2,-16],[-11.690286981967512,-13.639978461479755],[-10.23537860237056,-11.623652266108317],[-8.047156501530601,-10.244663616851614],[-2.2,-10]]
      },
      h: 12.6,
      floors: 1,
      face: { style: 'arched', bay: 99, n: 1, w: 0.8, h: 0.34, sillAt: 0.4 },
      base: { h: 1.2, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'cone', at: [-5.2,-16], rise: 3.2, over: 0.4, finial: false }
    },
    {
      of: {
        ring: [[49.4,-10],[55.2471565015306,-10.244663616851614],[57.435378602370555,-11.623652266108317],[58.89028698196751,-13.639978461479755],[59.4,-16],[58.89028698196751,-18.360021538520247],[57.435378602370555,-20.376347733891684],[55.2471565015306,-21.755336383148386],[49.4,-22]]
      },
      h: 12.6,
      floors: 1,
      face: { style: 'arched', bay: 99, n: 1, w: 0.8, h: 0.34, sillAt: 0.4 },
      base: { h: 1.2, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'cone', at: [52.4,-16], rise: 3.2, over: 0.4, finial: false }
    },
    {
      of: { rect: [24.25,48.9,36.8,1.3,0] },
      h: 18.6,
      floors: 1,
      face: 'blank',
      base: { h: 1.2, out: 0.2 },
      roof: { type: 'flat' }
    },
    { of: { rect: [24.3,48.8,18.4,1.5,0] }, h: 34, floors: 1, face: 'blank', cornice: 'simple', roof: { type: 'flat' } },
    { of: { apse: [23.3,-41,8.4,-90,8,1.5] }, h: 25.8, hidden: true }
  ],
  parts: [
    { t: 'arcade', mass: 0, edges: [1,2,3], depth: 0.42, thick: 0.42, h: 11.8, bay: 5.2, w: 4.1, open: 10.6, roof: 0 },
    { t: 'arcade', mass: 2, edges: [0,1,2,3], depth: 0.42, thick: 0.42, h: 11.8, bay: 5.2, w: 4.1, open: 10.6, roof: 0 },
    { t: 'fins', mass: 11, edges: 'all', y: 0.4, h: 10.6, w: 0.6, d: 0.42, bay: 3.3, slot: 'wall', color: 'efeadd' },
    { t: 'bands', mass: 11, ys: [10.6], h: 0.9, out: 0.34, slot: 'wall', color: 'e3ddcd' },
    {
      t: 'arcade',
      mass: 9,
      edge: 0,
      depth: 0.55,
      thick: 0.55,
      h: 12.2,
      n: 7,
      bay: 5.1,
      w: 4.2,
      open: 11,
      roof: 0,
      color: 'e3ddcd'
    },
    {
      t: 'arcade',
      mass: 9,
      edge: 0,
      y: 12.2,
      depth: 1.1,
      thick: 0.36,
      h: 5.2,
      n: 19,
      bay: 1.9,
      w: 1.45,
      open: 4.5,
      flat: true,
      color: 'efeadd'
    },
    {
      t: 'front',
      mass: 9,
      edge: 0,
      y: 17.6,
      shape: [[0,1],[0.5,1],[1,0]],
      h: 5.4,
      w: 36.4,
      thick: 1.2,
      out: 0.5,
      holes: [
        { x: -12.35, y: 0.5, w: 1.25, h: 2.125, glass: '6b6a64' },
        { x: -10.45, y: 0.5, w: 1.25, h: 3.075, glass: '6b6a64' },
        { x: -8.549999999999999, y: 0.5, w: 1.25, h: 4, glass: '6b6a64' },
        { x: -6.6499999999999995, y: 0.5, w: 1.25, h: 4, glass: '6b6a64' },
        { x: -4.75, y: 0.5, w: 1.25, h: 4, glass: '6b6a64' },
        { x: -2.8499999999999996, y: 0.5, w: 1.25, h: 4, glass: '6b6a64' },
        { x: -0.95, y: 0.5, w: 1.25, h: 4, glass: '6b6a64' },
        { x: 0.95, y: 0.5, w: 1.25, h: 4, glass: '6b6a64' },
        { x: 2.8499999999999996, y: 0.5, w: 1.25, h: 4, glass: '6b6a64' },
        { x: 4.75, y: 0.5, w: 1.25, h: 4, glass: '6b6a64' },
        { x: 6.6499999999999995, y: 0.5, w: 1.25, h: 4, glass: '6b6a64' },
        { x: 8.549999999999999, y: 0.5, w: 1.25, h: 4, glass: '6b6a64' },
        { x: 10.45, y: 0.5, w: 1.25, h: 3.075, glass: '6b6a64' },
        { x: 12.35, y: 0.5, w: 1.25, h: 2.125, glass: '6b6a64' }
      ]
    },
    {
      t: 'arcade',
      mass: 10,
      edge: 0,
      y: 23,
      depth: 1,
      thick: 0.36,
      h: 5.4,
      n: 9,
      bay: 1.95,
      w: 1.45,
      open: 4.6,
      flat: true,
      color: 'efeadd'
    },
    {
      t: 'arcade',
      mass: 10,
      edge: 0,
      y: 28.4,
      depth: 1,
      thick: 0.36,
      h: 5.4,
      n: 9,
      bay: 1.95,
      w: 1.45,
      open: 4.6,
      flat: true,
      color: 'efeadd'
    },
    {
      t: 'front',
      mass: 10,
      edge: 0,
      y: 34,
      shape: 'triangle',
      h: 5,
      w: 18.6,
      thick: 1.2,
      out: 0.3,
      holes: [
        { x: -4.6, y: 0.5, w: 1.1, h: 1.56, glass: '6b6a64' },
        { x: -2.4, y: 0.5, w: 1.1, h: 2.44, glass: '6b6a64' },
        { x: 0, y: 0.5, w: 1.1, h: 3.4, glass: '6b6a64' },
        { x: 2.4, y: 0.5, w: 1.1, h: 2.44, glass: '6b6a64' },
        { x: 4.6, y: 0.5, w: 1.1, h: 1.56, glass: '6b6a64' }
      ]
    },
    { t: 'finial', at: [24.3,38.9,48.6], h: 2.4, kind: 'ball', color: 'e3ddcd' },
    { t: 'door', mass: 9, edge: 0, x: 18.4, y: 0.4, w: 3.4, h: 7.2, surround: 'arch', color: '5d4a36' },
    { t: 'door', mass: 9, edge: 0, x: 8, y: 0.4, w: 2.4, h: 5.2, surround: 'arch', color: '5d4a36' },
    { t: 'door', mass: 9, edge: 0, x: 28.8, y: 0.4, w: 2.4, h: 5.2, surround: 'arch', color: '5d4a36' },
    {
      t: 'arcade',
      mass: 11,
      edges: [1,2,3,4,5,6,7,8],
      y: 11.9,
      depth: 0.95,
      thick: 0.34,
      h: 6.5,
      bay: 1.7,
      w: 1.3,
      open: 5.6,
      flat: true,
      color: 'efeadd'
    },
    {
      t: 'arcade',
      mass: 11,
      edges: [1,2,3,4,5,6,7,8],
      y: 18.9,
      depth: 0.95,
      thick: 0.34,
      h: 6.5,
      bay: 1.7,
      w: 1.3,
      open: 5.6,
      flat: true,
      color: 'efeadd'
    },
    { t: 'fins', mass: 4, edges: 'all', y: 32, h: 3.6, w: 0.2, d: 0.6, bay: 1.1, color: 'efeadd' },
    { t: 'bands', mass: 4, ys: [31.6,35.5], h: 0.45, out: 0.66, color: 'efeadd' },
    { t: 'bands', mass: 0, ys: [2.6,4.4,14.6,17.4], h: 0.18, out: 0.03, color: '8f938f' },
    { t: 'bands', mass: 2, ys: [14.6,17.4], h: 0.18, out: 0.03, color: '8f938f' },
    { t: 'bands', mass: 1, ys: [24.4,26.6], h: 0.18, out: 0.03, color: '8f938f' },
    { t: 'portal', mass: 2, edge: 0, x: 12, w: 3.4, h: 5.6, d: 0.9, doorW: 1.7, doorH: 3.8, rise: 1 }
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
