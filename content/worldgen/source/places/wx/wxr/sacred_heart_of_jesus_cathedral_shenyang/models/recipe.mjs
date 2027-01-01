// Sacred Heart of Jesus Cathedral, Shenyang: The Sacred Heart Cathedral of Shenyang: a Gothic church of dark grey-brown brick with two towers ending in pinnacles and slender spires, a gable with a rose window and a gilded statue between them, and three pointed portals.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sacred_heart_of_jesus_cathedral_shenyang',
  title: 'Sacred Heart of Jesus Cathedral, Shenyang',
  anchor: [123.44656402,41.78829939],
  heading: 0,
  description: 'The Sacred Heart Cathedral of Shenyang: a Gothic church of dark grey-brown brick with two towers ending in pinnacles and slender spires, a gable with a rose window and a gilded statue between them, and three pointed portals.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[8.71,26.32],[8.71,-18.21],[6.04,-23.55],[0.7,-26.22],[-4.65,-23.55],[-7.32,-18.21],[-8.21,26.32]] }
  ],
  parts: []
};

const design = {
  front: 6,
  tone: { wall: '75665a', roof: '464a50', trim: 'a09484', base: '625850', glass: '2e3440', door: '3f2a20', gold: 'c9a23c' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 7.4,
      floors: 1,
      face: {
        style: 'lancet',
        bay: 4.4,
        w: 1.4,
        h: 0.62,
        sillAt: 0.18,
        head: 'pointed',
        frame: 'a09484',
        surround: 'arch',
        trim: 'a09484'
      },
      faces: { "6": 'blank' },
      base: { h: 0.7, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: { rect: [0.2,2.6,9.6,41.6,0] },
      y: 0.02,
      h: 13.4,
      floors: 1,
      face: {
        style: 'lancet',
        bay: 4.4,
        w: 1.2,
        h: 0.24,
        sillAt: 0.68,
        head: 'pointed',
        frame: 'a09484',
        surround: 'arch',
        trim: 'a09484'
      },
      faces: { "0": 'blank', "2": 'blank' },
      base: false,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 52, dir: 90, over: 0.25, gableColor: '75665a' }
    },
    {
      of: { apse: [0,-18.2,4.8,180,5,0] },
      y: 0.03,
      h: 13,
      floors: 1,
      face: {
        style: 'lancet',
        bay: 3,
        w: 1.4,
        h: 0.45,
        sillAt: 0.45,
        head: 'pointed',
        frame: 'a09484',
        surround: 'arch',
        trim: 'a09484'
      },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 52, over: 0.4 }
    },
    {
      of: { rect: [0.2,24.5,6.4,3.8,0] },
      y: 0.04,
      h: 14.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 52, dir: 90, over: 0.15, gableColor: '75665a', verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-5.7,24],
      w: 5.4,
      h: 22,
      stages: [1.6,1.1,1],
      belfry: { n: 2, w: 0.9, h: 3.4 },
      buttress: true,
      pinnacles: true,
      top: 'spire',
      topH: 12,
      topColor: '55504c',
      color: '75665a'
    },
    {
      t: 'tower',
      at: [6.1,24],
      w: 5.4,
      h: 22,
      stages: [1.6,1.1,1],
      belfry: { n: 2, w: 0.9, h: 3.4 },
      buttress: true,
      pinnacles: true,
      top: 'spire',
      topH: 12,
      topColor: '55504c',
      color: '75665a'
    },
    { t: 'box', at: [-5.7,8.6,24], size: [5.9,0.35,5.9], color: 'a09484' },
    { t: 'box', at: [-5.7,14.2,24], size: [5.9,0.35,5.9], color: 'a09484' },
    { t: 'box', at: [-5.7,21.6,24], size: [5.9,0.35,5.9], color: 'a09484' },
    { t: 'box', at: [6.1,8.6,24], size: [5.9,0.35,5.9], color: 'a09484' },
    { t: 'box', at: [6.1,14.2,24], size: [5.9,0.35,5.9], color: 'a09484' },
    { t: 'box', at: [6.1,21.6,24], size: [5.9,0.35,5.9], color: 'a09484' },
    { t: 'turned', at: [-7.6,22.1], layers: [[22,0.55],[24.6,0.5],[25,0.62],[27.6,0.04]], color: '75665a', n: 6 },
    { t: 'turned', at: [-7.6,25.9], layers: [[22,0.55],[24.6,0.5],[25,0.62],[27.6,0.04]], color: '75665a', n: 6 },
    {
      t: 'turned',
      at: [-3.8000000000000003,22.1],
      layers: [[22,0.55],[24.6,0.5],[25,0.62],[27.6,0.04]],
      color: '75665a',
      n: 6
    },
    {
      t: 'turned',
      at: [-3.8000000000000003,25.9],
      layers: [[22,0.55],[24.6,0.5],[25,0.62],[27.6,0.04]],
      color: '75665a',
      n: 6
    },
    { t: 'turned', at: [-5.7,24], layers: [[34,0.3],[35,0.04]], color: 'a09484', n: 8, near: 1 },
    { t: 'finial', at: [-5.7,24], y: 34.4, kind: 'cross', h: 1.4 },
    { t: 'door', at: [-5.7,26.75], deg: 0, w: 1.7, h: 3.6, head: 'pointed', color: '3f2a20' },
    {
      t: 'turned',
      at: [4.199999999999999,22.1],
      layers: [[22,0.55],[24.6,0.5],[25,0.62],[27.6,0.04]],
      color: '75665a',
      n: 6
    },
    {
      t: 'turned',
      at: [4.199999999999999,25.9],
      layers: [[22,0.55],[24.6,0.5],[25,0.62],[27.6,0.04]],
      color: '75665a',
      n: 6
    },
    { t: 'turned', at: [8,22.1], layers: [[22,0.55],[24.6,0.5],[25,0.62],[27.6,0.04]], color: '75665a', n: 6 },
    { t: 'turned', at: [8,25.9], layers: [[22,0.55],[24.6,0.5],[25,0.62],[27.6,0.04]], color: '75665a', n: 6 },
    { t: 'turned', at: [6.1,24], layers: [[34,0.3],[35,0.04]], color: 'a09484', n: 8, near: 1 },
    { t: 'finial', at: [6.1,24], y: 34.4, kind: 'cross', h: 1.4 },
    { t: 'door', at: [6.1,26.75], deg: 0, w: 1.7, h: 3.6, head: 'pointed', color: '3f2a20' },
    { t: 'door', mass: 3, edge: 0, w: 2.6, h: 4.6, head: 'pointed', color: '3f2a20' },
    { t: 'rose', mass: 3, edge: 0, y: 9.8, r: 2, petals: 12 },
    { t: 'clock', mass: 3, edge: 0, y: 15.2, r: 0.7 },
    { t: 'bands', mass: 3, ys: [6,12.8], h: 0.3, d: 0.25, color: 'a09484' },
    { t: 'statue', at: [0.2,26.1], y: 18, h: 2, pedestal: [0.9,0.7], color: 'c9a23c', arms: 'out', wear: 'robe' },
    { t: 'buttresses', mass: 0, edges: [0,5], bay: 4.4, w: 0.8, h: 7.2, d: 0.9, pinnacle: true },
    { t: 'steps', at: [0.2,27.4], deg: 0, w: 10, h: 0.6, n: 3, out: 0.4, color: 'a09484' }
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
