// Hull Minster: Hull Minster (Holy Trinity): a broad medieval church with a pale stone nave and west front of three great traceried windows, red brick transepts and chancel aisles, and a square pinnacled crossing tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hull_minster',
  title: 'Hull Minster',
  anchor: [-0.334315,53.7417848],
  heading: 95,
  description: 'Hull Minster (Holy Trinity): a broad medieval church with a pale stone nave and west front of three great traceried windows, red brick transepts and chancel aisles, and a square pinnacled crossing tower.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'bba785', roof: '596068', trim: 'cab896', base: '8a7c64', glass: '232a30', door: '5a4632' },
  mat: { wall: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      y: 0,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [0.5,20.25,12.8,42.5,0] },
      h: 18,
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.25, verge: 'coped' },
      face: { style: 'gothic', bay: 5, w: 3.4, h: 0.24, sillAt: 0.66, lights: [4,1], trim: 'cab896', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-9.9,20.5,8,42,0] },
      h: 11.5,
      roof: { type: 'shed', down: 180, pitch: 16, over: 0.15 },
      face: { style: 'gothic', bay: 5.6, w: 4, h: 0.68, sillAt: 0.17, lights: [4,3], trim: 'cab896', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [10.9,20.5,8,42,0] },
      h: 11.5,
      roof: { type: 'shed', down: 0, pitch: 16, over: 0.15 },
      face: { style: 'gothic', bay: 5.6, w: 4, h: 0.68, sillAt: 0.17, lights: [4,3], trim: 'cab896', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [0.5,-26.85,12.8,30.7,0] },
      h: 16.5,
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.25, verge: 'coped' },
      face: { style: 'gothic', bay: 5, w: 3.4, h: 0.24, sillAt: 0.66, lights: [4,1], trim: 'cab896', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-9.6,-27,7.4,30,0] },
      h: 10.5,
      roof: { type: 'shed', down: 180, pitch: 16, over: 0.15 },
      face: { style: 'gothic', bay: 5.6, w: 4, h: 0.68, sillAt: 0.17, lights: [4,3], trim: 'cab896', frame: '4a4336' },
      color: '925f4c'
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [10.7,-27,7.6,30,0] },
      h: 10.5,
      roof: { type: 'shed', down: 0, pitch: 16, over: 0.15 },
      face: { style: 'gothic', bay: 5.6, w: 4, h: 0.68, sillAt: 0.17, lights: [4,3], trim: 'cab896', frame: '4a4336' },
      color: '925f4c'
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-11.7,-6.5,12.4,11.2,0] },
      h: 14,
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.25, verge: 'coped' },
      color: '925f4c',
      face: { style: 'gothic', bay: 5.6, w: 4, h: 0.6, sillAt: 0.17, lights: [4,3], trim: 'cab896', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [12.2,-6.5,11.4,11.2,0] },
      h: 14,
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.25, verge: 'coped' },
      color: '925f4c',
      face: { style: 'gothic', bay: 5.6, w: 4, h: 0.6, sillAt: 0.17, lights: [4,3], trim: 'cab896', frame: '4a4336' }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 0, y: 5.4, w: 9.6, h: 14.6, head: 'pointed', lights: [8,4], trim: 'cab896', rows: 4 },
    { t: 'portal', mass: 0, edge: 0, w: 4.8, h: 5, d: 0.8, rise: 1.8, doorW: 3, doorH: 4, head: 'pointed' },
    { t: 'window', mass: 1, edge: 0, y: 2.6, w: 5.8, h: 8.2, head: 'pointed', lights: [6,3], trim: 'cab896', rows: 3 },
    { t: 'window', mass: 2, edge: 0, y: 2.6, w: 5.8, h: 8.2, head: 'pointed', lights: [6,3], trim: 'cab896', rows: 3 },
    { t: 'window', mass: 3, edge: 2, y: 3.5, w: 8.4, h: 12, head: 'pointed', lights: [7,4], trim: 'cab896', rows: 4 },
    { t: 'buttresses', mass: 0, edges: [0], bay: 3, w: 1.4, d: 1.4, h: 18, pinnacle: 7, n: 2 },
    { t: 'buttresses', mass: 1, edges: [0], bay: 5, w: 1.2, d: 1.3, h: 11.5, pinnacle: 5.5, n: 2 },
    { t: 'buttresses', mass: 2, edges: [0], bay: 5, w: 1.2, d: 1.3, h: 11.5, pinnacle: 5.5, n: 2 },
    { t: 'buttresses', mass: 1, edges: [3], bay: 5.6, w: 1, d: 1.3, h: 11.5, pinnacle: 3.6 },
    { t: 'buttresses', mass: 2, edges: [1], bay: 5.6, w: 1, d: 1.3, h: 11.5, pinnacle: 3.6 },
    { t: 'buttresses', mass: 4, edges: [3], bay: 5.6, w: 1, d: 1.3, h: 10.5, pinnacle: 3.6, color: '925f4c' },
    { t: 'buttresses', mass: 5, edges: [1], bay: 5.6, w: 1, d: 1.3, h: 10.5, pinnacle: 3.6, color: '925f4c' },
    {
      t: 'turned',
      at: [-5.9,-42],
      layers: [[16.5,0.3],[17.76,0.3],[17.9,0.405],[18.124,0.255],[19.3,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.9,-42],
      layers: [[16.5,0.3],[17.76,0.3],[17.9,0.405],[18.124,0.255],[19.3,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.9,-36.8],
      layers: [[16.5,0.3],[17.76,0.3],[17.9,0.405],[18.124,0.255],[19.3,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.9,-36.8],
      layers: [[16.5,0.3],[17.76,0.3],[17.9,0.405],[18.124,0.255],[19.3,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.9,-31.6],
      layers: [[16.5,0.3],[17.76,0.3],[17.9,0.405],[18.124,0.255],[19.3,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.9,-31.6],
      layers: [[16.5,0.3],[17.76,0.3],[17.9,0.405],[18.124,0.255],[19.3,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.9,-26.4],
      layers: [[16.5,0.3],[17.76,0.3],[17.9,0.405],[18.124,0.255],[19.3,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.9,-26.4],
      layers: [[16.5,0.3],[17.76,0.3],[17.9,0.405],[18.124,0.255],[19.3,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.9,-21.2],
      layers: [[16.5,0.3],[17.76,0.3],[17.9,0.405],[18.124,0.255],[19.3,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.9,-21.2],
      layers: [[16.5,0.3],[17.76,0.3],[17.9,0.405],[18.124,0.255],[19.3,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.9,-16],
      layers: [[16.5,0.3],[17.76,0.3],[17.9,0.405],[18.124,0.255],[19.3,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.9,-16],
      layers: [[16.5,0.3],[17.76,0.3],[17.9,0.405],[18.124,0.255],[19.3,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.9,4.8],
      layers: [[18,0.3],[19.26,0.3],[19.4,0.405],[19.624,0.255],[20.8,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.9,4.8],
      layers: [[18,0.3],[19.26,0.3],[19.4,0.405],[19.624,0.255],[20.8,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.9,10],
      layers: [[18,0.3],[19.26,0.3],[19.4,0.405],[19.624,0.255],[20.8,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.9,10],
      layers: [[18,0.3],[19.26,0.3],[19.4,0.405],[19.624,0.255],[20.8,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.9,15.2],
      layers: [[18,0.3],[19.26,0.3],[19.4,0.405],[19.624,0.255],[20.8,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.9,15.2],
      layers: [[18,0.3],[19.26,0.3],[19.4,0.405],[19.624,0.255],[20.8,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.9,20.4],
      layers: [[18,0.3],[19.26,0.3],[19.4,0.405],[19.624,0.255],[20.8,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.9,20.4],
      layers: [[18,0.3],[19.26,0.3],[19.4,0.405],[19.624,0.255],[20.8,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.9,25.6],
      layers: [[18,0.3],[19.26,0.3],[19.4,0.405],[19.624,0.255],[20.8,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.9,25.6],
      layers: [[18,0.3],[19.26,0.3],[19.4,0.405],[19.624,0.255],[20.8,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.9,30.8],
      layers: [[18,0.3],[19.26,0.3],[19.4,0.405],[19.624,0.255],[20.8,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.9,30.8],
      layers: [[18,0.3],[19.26,0.3],[19.4,0.405],[19.624,0.255],[20.8,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.9,36],
      layers: [[18,0.3],[19.26,0.3],[19.4,0.405],[19.624,0.255],[20.8,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.9,36],
      layers: [[18,0.3],[19.26,0.3],[19.4,0.405],[19.624,0.255],[20.8,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.9,41.2],
      layers: [[18,0.3],[19.26,0.3],[19.4,0.405],[19.624,0.255],[20.8,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.9,41.2],
      layers: [[18,0.3],[19.26,0.3],[19.4,0.405],[19.624,0.255],[20.8,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.9,41.7],
      layers: [[18,0.6],[21.375,0.6],[21.75,0.81],[22.35,0.51],[25.5,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.9,41.7],
      layers: [[18,0.6],[21.375,0.6],[21.75,0.81],[22.35,0.51],[25.5,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'tower',
      at: [0.5,-6.5],
      w: 11.4,
      d: 11.4,
      h: 40,
      stages: [2,1,1.4],
      belfry: { n: 3, w: 1.6, h: 0.76, head: 'pointed' },
      buttress: { w: 1.4, d: 0.8 },
      pinnacles: 6.5,
      top: 'crenel'
    },
    {
      t: 'turned',
      at: [0.5,-12.1],
      layers: [[40,0.35],[41.8,0.35],[42,0.4725],[42.32,0.2975],[44,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [0.5,-0.9],
      layers: [[40,0.35],[41.8,0.35],[42,0.4725],[42.32,0.2975],[44,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.1,-6.5],
      layers: [[40,0.35],[41.8,0.35],[42,0.4725],[42.32,0.2975],[44,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.1,-6.5],
      layers: [[40,0.35],[41.8,0.35],[42,0.4725],[42.32,0.2975],[44,0.03]],
      color: 'bba785',
      n: 4,
      near: 1
    },
    { t: 'clock', at: [0.5,-0.88], y: 25.5, r: 1.4, deg: 0 },
    { t: 'clock', at: [0.5,-12.12], y: 25.5, r: 1.4, deg: 180 },
    { t: 'clock', at: [-5.12,-6.5], y: 25.5, r: 1.4, deg: 90 },
    { t: 'clock', at: [6.12,-6.5], y: 25.5, r: 1.4, deg: -90 }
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
