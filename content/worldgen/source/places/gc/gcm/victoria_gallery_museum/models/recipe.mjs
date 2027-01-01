// Victoria Gallery & Museum: The Victoria Gallery and Museum in Liverpool, Alfred Waterhouse's Victoria Building on Brownlow Hill: the original red brick university, with terracotta arches and bands, steep slate roofs and gables, and its tall clock tower with a pale pointed roof over the entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'victoria_gallery_museum',
  title: 'Victoria Gallery & Museum',
  anchor: [-2.96673642,53.40618188],
  heading: -5.964,
  description: 'The Victoria Gallery and Museum in Liverpool, Alfred Waterhouse\'s Victoria Building on Brownlow Hill: the original red brick university, with terracotta arches and bands, steep slate roofs and gables, and its tall clock tower with a pale pointed roof over the entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8e4c3a', roof: '555a62', base: '7a4034', trim: 'a4583e', glass: '33404a', door: '3a2c22' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: { rect: [-9.3,3.25,45.800000000000004,16.5,0] },
      h: 14.5,
      floors: 3,
      face: {
        style: 'gothic',
        bay: 4,
        w: 2.1,
        h: 0.68,
        head: 'segment',
        lights: [3,3],
        trim: 'a4583e',
        frame: 'd8d2c2',
        rows: {
          "0": { style: 'gothic', bay: 4, w: 2.3, h: 0.75, head: 'round', lights: [3,2], trim: 'a4583e', frame: '4a3c30' },
          "2": { style: 'gothic', bay: 4, w: 2, h: 0.7, head: 'pointed', lights: [2,3], trim: 'a4583e', frame: 'd8d2c2' }
        }
      },
      courses: true,
      base: { h: 1.2, out: 0.12 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 50, over: 0.2, maxGable: 20 }
    },
    {
      of: { rect: [24.7,-0.8999999999999995,22.199999999999996,21.4,0] },
      h: 15.5,
      floors: 3,
      face: {
        style: 'gothic',
        bay: 4,
        w: 2.1,
        h: 0.68,
        head: 'segment',
        lights: [3,3],
        trim: 'a4583e',
        frame: 'd8d2c2',
        rows: {
          "0": { style: 'gothic', bay: 4, w: 2.3, h: 0.75, head: 'round', lights: [3,2], trim: 'a4583e', frame: '4a3c30' },
          "2": { style: 'gothic', bay: 4, w: 2, h: 0.7, head: 'pointed', lights: [2,3], trim: 'a4583e', frame: 'd8d2c2' }
        }
      },
      courses: true,
      base: { h: 1.2, out: 0.12 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 50, over: 0.2 },
      y: 0.02
    },
    {
      of: { rect: [-33.95,5.949999999999999,3.5,11.5,0] },
      h: 12,
      floors: 3,
      face: {
        style: 'gothic',
        bay: 3,
        w: 2.1,
        h: 0.68,
        head: 'segment',
        lights: [3,3],
        trim: 'a4583e',
        frame: 'd8d2c2',
        rows: {
          "0": { style: 'gothic', bay: 4, w: 2.3, h: 0.75, head: 'round', lights: [3,2], trim: 'a4583e', frame: '4a3c30' },
          "2": { style: 'gothic', bay: 4, w: 2, h: 0.7, head: 'pointed', lights: [2,3], trim: 'a4583e', frame: 'd8d2c2' }
        }
      },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 50, over: 0.2 },
      y: 0.03
    },
    {
      of: { rect: [-24,10.2,6.799999999999997,4.4,0] },
      h: 16.6,
      floors: 3,
      face: {
        style: 'gothic',
        bay: 3.2,
        w: 2.1,
        h: 0.68,
        head: 'segment',
        lights: [3,3],
        trim: 'a4583e',
        frame: 'd8d2c2',
        rows: {
          "0": { style: 'gothic', bay: 4, w: 2.3, h: 0.75, head: 'round', lights: [3,2], trim: 'a4583e', frame: '4a3c30' },
          "2": { style: 'gothic', bay: 4, w: 2, h: 0.7, head: 'pointed', lights: [2,3], trim: 'a4583e', frame: 'd8d2c2' }
        }
      },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 52, over: 0.2, gables: [0,2], verge: 'coped' },
      y: 0.04
    },
    {
      of: { rect: [-8,10.2,6.800000000000001,4.4,0] },
      h: 16.6,
      floors: 3,
      face: {
        style: 'gothic',
        bay: 3.2,
        w: 2.1,
        h: 0.68,
        head: 'segment',
        lights: [3,3],
        trim: 'a4583e',
        frame: 'd8d2c2',
        rows: {
          "0": { style: 'gothic', bay: 4, w: 2.3, h: 0.75, head: 'round', lights: [3,2], trim: 'a4583e', frame: '4a3c30' },
          "2": { style: 'gothic', bay: 4, w: 2, h: 0.7, head: 'pointed', lights: [2,3], trim: 'a4583e', frame: 'd8d2c2' }
        }
      },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 52, over: 0.2, gables: [0,2], verge: 'coped' },
      y: 0.05
    },
    {
      of: { rect: [28,10.2,6.799999999999997,4.4,0] },
      h: 16.6,
      floors: 3,
      face: {
        style: 'gothic',
        bay: 3.2,
        w: 2.1,
        h: 0.68,
        head: 'segment',
        lights: [3,3],
        trim: 'a4583e',
        frame: 'd8d2c2',
        rows: {
          "0": { style: 'gothic', bay: 4, w: 2.3, h: 0.75, head: 'round', lights: [3,2], trim: 'a4583e', frame: '4a3c30' },
          "2": { style: 'gothic', bay: 4, w: 2, h: 0.7, head: 'pointed', lights: [2,3], trim: 'a4583e', frame: 'd8d2c2' }
        }
      },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 52, over: 0.2, gables: [0,2], verge: 'coped' },
      y: 0.06
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [17.5,8.4],
      w: 8.4,
      d: 8.4,
      h: 33,
      stages: [15,9,9],
      belfry: { n: 3, w: 1.1, h: 3.4 },
      clock: { r: 1.85 },
      buttress: true,
      quoins: false,
      pinnacles: true,
      top: 'pyramid',
      topH: 14.5,
      topColor: '9a9a92',
      finial: 'spire'
    },
    { t: 'box', at: [17.5,15.4,8.4], size: [8.9,0.55,8.9], color: 'b8a58c' },
    { t: 'box', at: [17.5,24.4,8.4], size: [8.9,0.55,8.9], color: 'b8a58c' },
    { t: 'box', at: [17.5,32.3,8.4], size: [9.2,0.8,9.2], color: 'a4583e' },
    { t: 'turned', at: [13.4,4.300000000000001], color: '8e4c3a', layers: [[24,0.75],[36,0.75]] },
    { t: 'turned', at: [13.4,4.300000000000001], color: '9a9a92', layers: [[36,0.95],[40.6,0.05]] },
    { t: 'turned', at: [13.4,12.5], color: '8e4c3a', layers: [[24,0.75],[36,0.75]] },
    { t: 'turned', at: [13.4,12.5], color: '9a9a92', layers: [[36,0.95],[40.6,0.05]] },
    { t: 'turned', at: [21.6,4.300000000000001], color: '8e4c3a', layers: [[24,0.75],[36,0.75]] },
    { t: 'turned', at: [21.6,4.300000000000001], color: '9a9a92', layers: [[36,0.95],[40.6,0.05]] },
    { t: 'turned', at: [21.6,12.5], color: '8e4c3a', layers: [[24,0.75],[36,0.75]] },
    { t: 'turned', at: [21.6,12.5], color: '9a9a92', layers: [[36,0.95],[40.6,0.05]] },
    {
      t: 'portal',
      at: [17.5,12.65],
      deg: 0,
      w: 6.4,
      h: 8,
      d: 0.9,
      rise: 2.6,
      doorW: 3.6,
      doorH: 5.2,
      head: 'pointed',
      roofColor: '555a62'
    },
    { t: 'turned', at: [33.8,8.6], color: '8e4c3a', layers: [[0,3],[20,3]] },
    { t: 'turned', at: [33.8,8.6], color: 'a4583e', layers: [[6,3.15],[6.4,3.15]] },
    { t: 'turned', at: [33.8,8.6], color: 'a4583e', layers: [[10.8,3.15],[11.200000000000001,3.15]] },
    { t: 'turned', at: [33.8,8.6], color: 'a4583e', layers: [[15.6,3.15],[16,3.15]] },
    { t: 'turned', at: [33.8,8.6], color: '555a62', layers: [[20,3.35],[21,2.9],[28,0.15]] },
    {
      t: 'window',
      at: [33.498503081726575,11.604912579139638],
      deg: 5.729577951308231,
      y: 2,
      w: 0.9,
      h: 2.4,
      head: 'round'
    },
    {
      t: 'window',
      at: [35.24786512658469,11.250299336908926],
      deg: -28.64788975654116,
      y: 2,
      w: 0.9,
      h: 2.4,
      head: 'round'
    },
    {
      t: 'window',
      at: [36.49144622738553,9.969860286705243],
      deg: -63.02535746439057,
      y: 2,
      w: 0.9,
      h: 2.4,
      head: 'round'
    },
    {
      t: 'window',
      at: [33.498503081726575,11.604912579139638],
      deg: 5.729577951308231,
      y: 7,
      w: 0.9,
      h: 2.4,
      head: 'round'
    },
    {
      t: 'window',
      at: [35.24786512658469,11.250299336908926],
      deg: -28.64788975654116,
      y: 7,
      w: 0.9,
      h: 2.4,
      head: 'round'
    },
    {
      t: 'window',
      at: [36.49144622738553,9.969860286705243],
      deg: -63.02535746439057,
      y: 7,
      w: 0.9,
      h: 2.4,
      head: 'round'
    },
    {
      t: 'window',
      at: [33.498503081726575,11.604912579139638],
      deg: 5.729577951308231,
      y: 11.8,
      w: 0.9,
      h: 2.4,
      head: 'round'
    },
    {
      t: 'window',
      at: [35.24786512658469,11.250299336908926],
      deg: -28.64788975654116,
      y: 11.8,
      w: 0.9,
      h: 2.4,
      head: 'round'
    },
    {
      t: 'window',
      at: [36.49144622738553,9.969860286705243],
      deg: -63.02535746439057,
      y: 11.8,
      w: 0.9,
      h: 2.4,
      head: 'round'
    },
    { t: 'bay', mass: 0, edge: 0, x: 29.5, w: 3.6, depth: 1.1, y: 5.6, h: 7, shape: 'cant', floors: 2, roof: 'hip' },
    {
      t: 'portal',
      at: [-1,11.52],
      deg: 0,
      w: 4.2,
      h: 4.6,
      d: 0.7,
      rise: 1.8,
      doorW: 2.2,
      doorH: 3.4,
      head: 'round',
      roofColor: '555a62'
    },
    { t: 'dormers', mass: 0, edge: 0, bay: 7, w: 1.4, h: 1.8, in: 1.2, roof: 'gable' },
    {
      t: 'chimneys',
      at: [[-28,2,27,2.4,1],[-16,2,27,2.4,1],[-2,2,27,2.4,1],[8,2,27,2.4,1],[31,-5,28,1,2.4],[17,-7,28,1,2.4]],
      pots: 4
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
