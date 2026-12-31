// Doncaster Minster: Scott’s 1858 Minster Church of St George in Doncaster: a pale cruciform Gothic church whose tall square crossing tower has deep paired belfry openings and a crown of pinnacles, with a great traceried west window.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'doncaster_minster',
  title: 'Doncaster Minster',
  anchor: [-1.1353851,53.5255731],
  heading: 68,
  description: 'Scott’s 1858 Minster Church of St George in Doncaster: a pale cruciform Gothic church whose tall square crossing tower has deep paired belfry openings and a crown of pinnacles, with a great traceried west window.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'b4a48a', roof: '596068', trim: 'c3b498', base: '8d8069', glass: '232a30', door: '4a3a2c' },
  mat: { wall: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      y: 0,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-2,12.7,11.6,29.4,0] },
      h: 17,
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.25, verge: 'coped' },
      face: { style: 'gothic', bay: 4.4, w: 2.2, h: 0.22, sillAt: 0.7, lights: [3,1], trim: 'c3b498', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-10.6,12.8,5.6,27.6,0] },
      h: 9,
      roof: { type: 'shed', down: 180, pitch: 24, over: 0.15 },
      face: { style: 'gothic', bay: 4.8, w: 2.8, h: 0.62, sillAt: 0.22, lights: [3,2], trim: 'c3b498', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [6.5,12.8,5.4,27.6,0] },
      h: 9,
      roof: { type: 'shed', down: 0, pitch: 24, over: 0.15 },
      face: { style: 'gothic', bay: 4.8, w: 2.8, h: 0.62, sillAt: 0.22, lights: [3,2], trim: 'c3b498', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-2,-19.65,11.6,15.3,0] },
      h: 16,
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.25, verge: 'coped' },
      face: { style: 'gothic', bay: 4.4, w: 2.2, h: 0.22, sillAt: 0.7, lights: [3,1], trim: 'c3b498', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-12.1,-20.05,8.6,14.1,0] },
      h: 9,
      roof: { type: 'shed', down: 180, pitch: 20, over: 0.15 },
      face: { style: 'gothic', bay: 4.8, w: 2.8, h: 0.62, sillAt: 0.22, lights: [3,2], trim: 'c3b498', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [7.95,-20.05,8.3,14.1,0] },
      h: 9,
      roof: { type: 'shed', down: 0, pitch: 20, over: 0.15 },
      face: { style: 'gothic', bay: 4.8, w: 2.8, h: 0.62, sillAt: 0.22, lights: [3,2], trim: 'c3b498', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-12.7,-7,11.4,12,0] },
      h: 16,
      roof: { type: 'gable', pitch: 50, dir: 0, over: 0.25, verge: 'coped' },
      face: { style: 'gothic', bay: 4.8, w: 2.8, h: 0.4, sillAt: 0.22, lights: [3,2], trim: 'c3b498', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [10.3,-7,14.6,12,0] },
      h: 16,
      roof: { type: 'gable', pitch: 50, dir: 0, over: 0.25, verge: 'coped' },
      face: { style: 'gothic', bay: 4.8, w: 2.8, h: 0.4, sillAt: 0.22, lights: [3,2], trim: 'c3b498', frame: '4a4336' }
    }
  ],
  parts: [
    { t: 'window', mass: 6, edge: 3, y: 4, w: 5.4, h: 10, head: 'pointed', lights: [5,3], trim: 'c3b498', rows: 3 },
    { t: 'window', mass: 7, edge: 1, y: 4, w: 5.4, h: 10, head: 'pointed', lights: [5,3], trim: 'c3b498', rows: 3 },
    { t: 'window', mass: 0, edge: 0, y: 6, w: 7.4, h: 11, head: 'pointed', lights: [7,3], trim: 'c3b498', rows: 3 },
    { t: 'portal', mass: 0, edge: 0, w: 4.4, h: 4.8, d: 0.8, rise: 2, doorW: 2.4, doorH: 3.8, head: 'pointed' },
    { t: 'window', mass: 3, edge: 2, y: 3.5, w: 7, h: 11, head: 'pointed', lights: [6,3], trim: 'c3b498', rows: 3 },
    { t: 'window', mass: 1, edge: 0, y: 2, w: 3, h: 5.4, head: 'pointed', lights: [3,2], trim: 'c3b498' },
    { t: 'window', mass: 2, edge: 0, y: 2, w: 3, h: 5.4, head: 'pointed', lights: [3,2], trim: 'c3b498' },
    { t: 'window', mass: 4, edge: 2, y: 2, w: 3, h: 5.4, head: 'pointed', lights: [3,2], trim: 'c3b498' },
    { t: 'window', mass: 5, edge: 2, y: 2, w: 3, h: 5.4, head: 'pointed', lights: [3,2], trim: 'c3b498' },
    { t: 'buttresses', mass: 0, edges: [0], bay: 3, w: 1.3, d: 1.4, h: 17, pinnacle: 6, n: 2 },
    { t: 'buttresses', mass: 6, edges: [3], bay: 5, w: 1.2, d: 1.2, h: 16, pinnacle: 5, n: 2 },
    { t: 'buttresses', mass: 7, edges: [1], bay: 5, w: 1.2, d: 1.2, h: 16, pinnacle: 5, n: 2 },
    { t: 'buttresses', mass: 3, edges: [2], bay: 3, w: 1.2, d: 1.3, h: 16, pinnacle: 5, n: 2 },
    { t: 'buttresses', mass: 1, edges: [3,0], bay: 4.8, w: 0.9, d: 1.1, h: 9, pinnacle: 3 },
    { t: 'buttresses', mass: 2, edges: [1,0], bay: 4.8, w: 0.9, d: 1.1, h: 9, pinnacle: 3 },
    { t: 'buttresses', mass: 4, edges: [3], bay: 4.8, w: 0.9, d: 1.1, h: 9, pinnacle: 3 },
    { t: 'buttresses', mass: 5, edges: [1], bay: 4.8, w: 0.9, d: 1.1, h: 9, pinnacle: 3 },
    { t: 'finial', at: [-2,27.4], y: 23.8, h: 1.8, kind: 'cross' },
    {
      t: 'tower',
      at: [-2,-7],
      w: 11.4,
      d: 11.4,
      h: 46,
      stages: [2.1,1.4,2],
      shrink: 0.98,
      belfry: { n: 2, w: 2, h: 0.82, head: 'pointed' },
      buttress: { w: 1.6, d: 0.9 },
      pinnacles: 8,
      top: 'crenel'
    },
    {
      t: 'turned',
      at: [-2,-12.6],
      layers: [[46,0.4],[48.07,0.4],[48.3,0.54],[48.668,0.34],[50.6,0.03]],
      color: 'b4a48a',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-2,-1.4],
      layers: [[46,0.4],[48.07,0.4],[48.3,0.54],[48.668,0.34],[50.6,0.03]],
      color: 'b4a48a',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.6,-7],
      layers: [[46,0.4],[48.07,0.4],[48.3,0.54],[48.668,0.34],[50.6,0.03]],
      color: 'b4a48a',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [3.6,-7],
      layers: [[46,0.4],[48.07,0.4],[48.3,0.54],[48.668,0.34],[50.6,0.03]],
      color: 'b4a48a',
      n: 4,
      near: 1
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
