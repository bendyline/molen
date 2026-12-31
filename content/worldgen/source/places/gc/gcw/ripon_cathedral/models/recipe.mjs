// Ripon Cathedral: Ripon Cathedral in pale magnesian limestone: a west front with two square battlemented towers, two tiers of five lancets and three gabled doorways, a broad square crossing tower, deep transepts and a great traceried east window.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ripon_cathedral',
  title: 'Ripon Cathedral',
  anchor: [-1.52024544,54.13504635],
  heading: 85.91438322,
  description: 'Ripon Cathedral in pale magnesian limestone: a west front with two square battlemented towers, two tiers of five lancets and three gabled doorways, a broad square crossing tower, deep transepts and a great traceried east window.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'b3a082', roof: '6b7178', trim: 'c4b294', base: '8d7f68', glass: '232a30', door: '4a3a2c' },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam' },
  masses: [
    {
      y: 0,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-1.333,21.26,14,42.6,3] },
      h: 21,
      roof: { type: 'gable', pitch: 32, dir: 93, over: 0.25, verge: 'coped' },
      face: { style: 'gothic', bay: 5, w: 2.4, h: 0.26, sillAt: 0.64, lights: [2,1], trim: 'c4b294', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-12.146,17.389,8,32,3] },
      h: 11,
      roof: { type: 'shed', down: 183, pitch: 18, over: 0.15 },
      face: { style: 'gothic', bay: 5.2, w: 2.8, h: 0.6, sillAt: 0.22, lights: [3,2], trim: 'c4b294', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [9.824,18.54,8,32,3] },
      h: 11,
      roof: { type: 'shed', down: 3, pitch: 18, over: 0.15 },
      face: { style: 'gothic', bay: 5.2, w: 2.8, h: 0.6, sillAt: 0.22, lights: [3,2], trim: 'c4b294', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [1.299,-28.971,14,28,3] },
      h: 21,
      roof: { type: 'gable', pitch: 32, dir: 93, over: 0.25, verge: 'coped' },
      face: { style: 'gothic', bay: 5, w: 2.4, h: 0.26, sillAt: 0.64, lights: [2,1], trim: 'c4b294', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-9.644,-30.346,8,25.6,3] },
      h: 11.5,
      roof: { type: 'shed', down: 183, pitch: 18, over: 0.15 },
      face: { style: 'gothic', bay: 5.2, w: 2.8, h: 0.6, sillAt: 0.22, lights: [3,2], trim: 'c4b294', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [12.232,-27.397,8,22,3] },
      h: 11.5,
      roof: { type: 'shed', down: 3, pitch: 18, over: 0.15 },
      face: { style: 'gothic', bay: 5.2, w: 2.8, h: 0.6, sillAt: 0.22, lights: [3,2], trim: 'c4b294', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-13.571,-8.922,15.6,19.6,3] },
      h: 20,
      roof: { type: 'gable', pitch: 30, dir: 3, over: 0.25, verge: 'coped' },
      face: { style: 'gothic', bay: 5.2, w: 1.8, h: 0.36, sillAt: 0.15, lights: [3,2], trim: 'c4b294', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [14.191,-7.467,16,19.6,3] },
      h: 20,
      roof: { type: 'gable', pitch: 30, dir: 3, over: 0.25, verge: 'coped' },
      face: { style: 'gothic', bay: 5.2, w: 1.8, h: 0.36, sillAt: 0.15, lights: [3,2], trim: 'c4b294', frame: '4a4336' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 6,
      edge: 3,
      y: 11,
      w: 2,
      h: 6.4,
      head: 'pointed',
      lights: [2,2],
      trim: 'c4b294',
      x: 4.800000000000001
    },
    { t: 'window', mass: 6, edge: 3, y: 11, w: 2, h: 6.4, head: 'pointed', lights: [2,2], trim: 'c4b294', x: 9.8 },
    { t: 'window', mass: 6, edge: 3, y: 11, w: 2, h: 6.4, head: 'pointed', lights: [2,2], trim: 'c4b294', x: 14.8 },
    { t: 'door', mass: 6, edge: 3, w: 2.6, h: 4.4, head: 'pointed', surround: 'arch', hood: true },
    { t: 'buttresses', mass: 6, edges: [3], bay: 6.4, w: 1.6, d: 1.3, h: 21, pinnacle: 5, n: 3 },
    {
      t: 'window',
      mass: 7,
      edge: 1,
      y: 11,
      w: 2,
      h: 6.4,
      head: 'pointed',
      lights: [2,2],
      trim: 'c4b294',
      x: 4.800000000000001
    },
    { t: 'window', mass: 7, edge: 1, y: 11, w: 2, h: 6.4, head: 'pointed', lights: [2,2], trim: 'c4b294', x: 9.8 },
    { t: 'window', mass: 7, edge: 1, y: 11, w: 2, h: 6.4, head: 'pointed', lights: [2,2], trim: 'c4b294', x: 14.8 },
    { t: 'door', mass: 7, edge: 1, w: 2.6, h: 4.4, head: 'pointed', surround: 'arch', hood: true },
    { t: 'buttresses', mass: 7, edges: [1], bay: 6.4, w: 1.6, d: 1.3, h: 21, pinnacle: 5, n: 3 },
    { t: 'window', mass: 3, edge: 2, y: 5.5, w: 8.8, h: 13.5, head: 'pointed', lights: [7,3], trim: 'c4b294', rows: 3 },
    { t: 'window', mass: 3, edge: 2, y: 21.5, w: 2.4, h: 3, head: 'pointed', lights: [3,2], trim: 'c4b294' },
    { t: 'window', mass: 4, edge: 2, y: 2.5, w: 3.4, h: 6, head: 'pointed', lights: [3,2], trim: 'c4b294' },
    { t: 'window', mass: 5, edge: 2, y: 2.5, w: 3.4, h: 6, head: 'pointed', lights: [3,2], trim: 'c4b294' },
    { t: 'box', at: [-12.937,0,-43.937], size: [1.6,12,1.8], deg: 3, color: 'b3a082' },
    { t: 'box', at: [-4.948,0,-43.518], size: [1.6,23,1.8], deg: 3, color: 'b3a082' },
    { t: 'box', at: [9.033,0,-42.785], size: [1.6,23,1.8], deg: 3, color: 'b3a082' },
    { t: 'box', at: [17.022,0,-42.367], size: [1.6,12,1.8], deg: 3, color: 'b3a082' },
    {
      t: 'turned',
      at: [-4.948,-43.518],
      layers: [[23,0.8],[25.7,0.8],[26,1.08],[26.48,0.68],[29,0.03]],
      color: 'b3a082',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [9.033,-42.785],
      layers: [[23,0.8],[25.7,0.8],[26,1.08],[26.48,0.68],[29,0.03]],
      color: 'b3a082',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-12.937,-43.937],
      layers: [[12,0.6],[13.8,0.6],[14,0.81],[14.32,0.51],[16,0.03]],
      color: 'b3a082',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [17.022,-42.367],
      layers: [[12,0.6],[13.8,0.6],[14,0.81],[14.32,0.51],[16,0.03]],
      color: 'b3a082',
      n: 4,
      near: 1
    },
    { t: 'buttresses', mass: 1, edges: [3], bay: 5.2, w: 1.1, d: 1.3, h: 11, pinnacle: 2.6 },
    { t: 'buttresses', mass: 2, edges: [1], bay: 5.2, w: 1.1, d: 1.3, h: 11, pinnacle: 2.6 },
    { t: 'buttresses', mass: 4, edges: [3], bay: 5.2, w: 1.1, d: 1.3, h: 11.5, pinnacle: 2.6 },
    { t: 'buttresses', mass: 5, edges: [1], bay: 5.2, w: 1.1, d: 1.3, h: 11.5, pinnacle: 2.6 },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      y: 7.4,
      w: 1.45,
      h: 5.6,
      head: 'pointed',
      lights: [1,3],
      trim: 'c4b294',
      rows: 3,
      x: 2.4000000000000004
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      y: 14.4,
      w: 1.45,
      h: 5.2,
      head: 'pointed',
      lights: [1,3],
      trim: 'c4b294',
      rows: 3,
      x: 2.4000000000000004
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      y: 7.4,
      w: 1.45,
      h: 5.6,
      head: 'pointed',
      lights: [1,3],
      trim: 'c4b294',
      rows: 3,
      x: 4.7
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      y: 14.4,
      w: 1.45,
      h: 6,
      head: 'pointed',
      lights: [1,3],
      trim: 'c4b294',
      rows: 3,
      x: 4.7
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      y: 7.4,
      w: 1.45,
      h: 5.6,
      head: 'pointed',
      lights: [1,3],
      trim: 'c4b294',
      rows: 3,
      x: 7
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      y: 14.4,
      w: 1.45,
      h: 6.6,
      head: 'pointed',
      lights: [1,3],
      trim: 'c4b294',
      rows: 3,
      x: 7
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      y: 7.4,
      w: 1.45,
      h: 5.6,
      head: 'pointed',
      lights: [1,3],
      trim: 'c4b294',
      rows: 3,
      x: 9.3
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      y: 14.4,
      w: 1.45,
      h: 6,
      head: 'pointed',
      lights: [1,3],
      trim: 'c4b294',
      rows: 3,
      x: 9.3
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      y: 7.4,
      w: 1.45,
      h: 5.6,
      head: 'pointed',
      lights: [1,3],
      trim: 'c4b294',
      rows: 3,
      x: 11.6
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      y: 14.4,
      w: 1.45,
      h: 5.2,
      head: 'pointed',
      lights: [1,3],
      trim: 'c4b294',
      rows: 3,
      x: 11.6
    },
    { t: 'window', mass: 0, edge: 0, y: 21.6, w: 0.9, h: 1.8, head: 'pointed', lights: [1,2], trim: 'c4b294', x: 5.2 },
    { t: 'window', mass: 0, edge: 0, y: 21.6, w: 0.9, h: 2.8, head: 'pointed', lights: [1,2], trim: 'c4b294', x: 7 },
    { t: 'window', mass: 0, edge: 0, y: 21.6, w: 0.9, h: 1.8, head: 'pointed', lights: [1,2], trim: 'c4b294', x: 8.8 },
    {
      t: 'portal',
      mass: 0,
      edge: 0,
      x: 2.5999999999999996,
      w: 3.6,
      h: 4.6,
      d: 0.9,
      rise: 1.8,
      doorW: 1.9,
      doorH: 3.4,
      head: 'pointed'
    },
    { t: 'portal', mass: 0, edge: 0, x: 7, w: 4.2, h: 5.2, d: 0.9, rise: 1.8, doorW: 2.5, doorH: 4.2, head: 'pointed' },
    {
      t: 'portal',
      mass: 0,
      edge: 0,
      x: 11.4,
      w: 3.6,
      h: 4.6,
      d: 0.9,
      rise: 1.8,
      doorW: 1.9,
      doorH: 3.4,
      head: 'pointed'
    },
    {
      t: 'tower',
      at: [-13.014,37.771],
      w: 8.8,
      d: 8.8,
      h: 35.5,
      deg: 3,
      stages: [1.1,1,1,1],
      belfry: { n: 2, w: 1.5, h: 0.66, head: 'pointed' },
      buttress: { w: 1.2, d: 0.7 },
      pinnacles: 2.4,
      top: 'crenel'
    },
    { t: 'window', at: [-14.944,42.126], y: 7.6, w: 1.4, h: 5.6, head: 'pointed', lights: [1,3], deg: 3, trim: 'c4b294' },
    { t: 'window', at: [-11.549,42.304], y: 7.6, w: 1.4, h: 5.6, head: 'pointed', lights: [1,3], deg: 3, trim: 'c4b294' },
    {
      t: 'window',
      at: [-14.944,42.126],
      y: 16.5,
      w: 1.4,
      h: 5.6,
      head: 'pointed',
      lights: [1,3],
      deg: 3,
      trim: 'c4b294'
    },
    {
      t: 'window',
      at: [-11.549,42.304],
      y: 16.5,
      w: 1.4,
      h: 5.6,
      head: 'pointed',
      lights: [1,3],
      deg: 3,
      trim: 'c4b294'
    },
    {
      t: 'tower',
      at: [8.557,38.902],
      w: 8.8,
      d: 8.8,
      h: 35.5,
      deg: 3,
      stages: [1.1,1,1,1],
      belfry: { n: 2, w: 1.5, h: 0.66, head: 'pointed' },
      buttress: { w: 1.2, d: 0.7 },
      pinnacles: 2.4,
      top: 'crenel'
    },
    { t: 'window', at: [6.626,43.257], y: 7.6, w: 1.4, h: 5.6, head: 'pointed', lights: [1,3], deg: 3, trim: 'c4b294' },
    { t: 'window', at: [10.022,43.435], y: 7.6, w: 1.4, h: 5.6, head: 'pointed', lights: [1,3], deg: 3, trim: 'c4b294' },
    { t: 'window', at: [6.626,43.257], y: 16.5, w: 1.4, h: 5.6, head: 'pointed', lights: [1,3], deg: 3, trim: 'c4b294' },
    { t: 'window', at: [10.022,43.435], y: 16.5, w: 1.4, h: 5.6, head: 'pointed', lights: [1,3], deg: 3, trim: 'c4b294' },
    {
      t: 'tower',
      at: [0.2,-8],
      w: 14.6,
      d: 14.6,
      h: 38,
      deg: 3,
      stages: [2,1],
      belfry: { n: 3, w: 2, h: 0.66, head: 'pointed' },
      buttress: { w: 1.6, d: 0.8 },
      pinnacles: 4.5,
      top: 'crenel'
    }
  ],
  bury: 1.32
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
