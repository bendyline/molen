// Paisley Abbey: Paisley Abbey: a long dark sandstone church with slate roofs, a nave and a long choir with clerestory, gabled transepts with large traceried windows and a square battlemented crossing tower with corner pinnacles.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'paisley_abbey',
  title: 'Paisley Abbey',
  anchor: [-4.420228,55.84490449],
  heading: 90,
  description: 'Paisley Abbey: a long dark sandstone church with slate roofs, a nave and a long choir with clerestory, gabled transepts with large traceried windows and a square battlemented crossing tower with corner pinnacles.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8f8272', roof: '5a6068', trim: 'a69a88', base: '6f665a', glass: '232a30', door: '4a3a2c' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      y: 0,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-3.5,24.5,12,33,0] },
      h: 17,
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.25, verge: 'coped' },
      face: { style: 'gothic', bay: 4.6, w: 2.2, h: 0.3, sillAt: 0.62, lights: [3,1], trim: 'a69a88', frame: '4a443c' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-12.2,25,5.4,30,0] },
      h: 8.5,
      roof: { type: 'shed', down: 180, pitch: 24, over: 0.15 },
      face: { style: 'gothic', bay: 4.8, w: 2.6, h: 0.62, sillAt: 0.22, lights: [3,2], trim: 'a69a88', frame: '4a443c' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [4.8,25,4.6,30,0] },
      h: 8.5,
      roof: { type: 'shed', down: 0, pitch: 24, over: 0.15 },
      face: { style: 'gothic', bay: 4.8, w: 2.6, h: 0.45, sillAt: 0.45, lights: [3,2], trim: 'a69a88', frame: '4a443c' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-3.35,-22,13.5,38,0] },
      h: 17.5,
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.25, verge: 'coped' },
      face: { style: 'gothic', bay: 5, w: 2.8, h: 0.45, sillAt: 0.45, lights: [4,2], trim: 'a69a88', frame: '4a443c' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [6.35,-15.5,5.9,25,0] },
      h: 8,
      roof: { type: 'shed', down: 0, pitch: 22, over: 0.15 },
      face: { style: 'gothic', bay: 4.8, w: 2.6, h: 0.62, sillAt: 0.22, lights: [3,2], trim: 'a69a88', frame: '4a443c' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-11.1,-21.25,2,36.5,0] },
      h: 7.5,
      roof: { type: 'shed', down: 180, pitch: 26, over: 0.15 },
      face: { style: 'gothic', bay: 4.8, w: 1.8, h: 0.62, sillAt: 0.22, lights: [3,2], trim: 'a69a88', frame: '4a443c' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-16.2,3.3,13.4,12.6,0] },
      h: 17,
      roof: { type: 'gable', pitch: 46, dir: 0, over: 0.25, verge: 'coped' },
      face: { style: 'gothic', bay: 4.8, w: 2.6, h: 0.45, sillAt: 0.3, lights: [3,2], trim: 'a69a88', frame: '4a443c' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [13.6,3.3,22.2,12.6,0] },
      h: 14,
      roof: { type: 'gable', pitch: 46, dir: 0, over: 0.25, verge: 'coped' },
      face: { style: 'gothic', bay: 4.8, w: 2.6, h: 0.5, sillAt: 0.25, lights: [3,2], trim: 'a69a88', frame: '4a443c' }
    }
  ],
  parts: [
    { t: 'window', mass: 6, edge: 3, y: 4.5, w: 7.4, h: 13.5, head: 'pointed', lights: [6,3], trim: 'a69a88', rows: 3 },
    { t: 'window', mass: 7, edge: 1, y: 3, w: 5.4, h: 9.5, head: 'pointed', lights: [4,2], trim: 'a69a88' },
    { t: 'window', mass: 3, edge: 2, y: 5, w: 7.6, h: 12.5, head: 'pointed', lights: [6,3], trim: 'a69a88', rows: 3 },
    { t: 'window', mass: 0, edge: 0, y: 9, w: 6.4, h: 10.5, head: 'pointed', lights: [5,3], trim: 'a69a88', rows: 3 },
    { t: 'door', mass: 0, edge: 0, w: 3.6, h: 5.6, head: 'pointed', surround: 'arch', hood: true },
    { t: 'door', mass: 1, edge: 0, w: 1.8, h: 3.2, head: 'pointed', surround: 'arch' },
    { t: 'window', mass: 1, edge: 0, y: 4.2, w: 1.8, h: 3.4, head: 'pointed', lights: [2,2], trim: 'a69a88' },
    { t: 'window', mass: 2, edge: 0, y: 3, w: 1.8, h: 4, head: 'pointed', lights: [2,2], trim: 'a69a88' },
    { t: 'buttresses', mass: 0, edges: [0], bay: 4, w: 1.4, d: 1.5, h: 16, pinnacle: 4.5, n: 2 },
    { t: 'buttresses', mass: 1, edges: [3], bay: 4.8, w: 1, d: 1.4, h: 8, pinnacle: 2 },
    { t: 'buttresses', mass: 2, edges: [1], bay: 4.8, w: 1, d: 1.2, h: 8, pinnacle: 2 },
    { t: 'buttresses', mass: 3, edges: [1,3], bay: 5, w: 1, d: 1, h: 17, pinnacle: 2.4 },
    { t: 'buttresses', mass: 4, edges: [1], bay: 5, w: 1, d: 1.2, h: 7.5, pinnacle: 2 },
    { t: 'buttresses', mass: 6, edges: [3], bay: 6, w: 1.3, d: 1.4, h: 16, pinnacle: 3.6, n: 2 },
    { t: 'buttresses', mass: 7, edges: [1], bay: 6, w: 1.2, d: 1.2, h: 13, pinnacle: 3, n: 2 },
    {
      t: 'turned',
      at: [-9.5,40.8],
      layers: [[17,0.6],[19.7,0.6],[20,0.81],[20.48,0.51],[23,0.03]],
      color: '8f8272',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [2.5,40.8],
      layers: [[17,0.6],[19.7,0.6],[20,0.81],[20.48,0.51],[23,0.03]],
      color: '8f8272',
      n: 4,
      near: 1
    },
    {
      t: 'tower',
      at: [-3.5,3.2],
      w: 13,
      d: 12.4,
      h: 40,
      stages: [2.3,1],
      belfry: { n: 2, w: 2.2, h: 0.72, head: 'pointed' },
      buttress: { w: 1.6, d: 0.8 },
      pinnacles: 5.5,
      top: 'crenel'
    }
  ],
  bury: 0.94
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
