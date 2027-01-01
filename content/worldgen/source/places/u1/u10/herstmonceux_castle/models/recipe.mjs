// Herstmonceux Castle: A moated pink-brick castle of 1441: a battlemented square round a courtyard with many polygonal towers and tall chimneys, a great gatehouse with twin octagonal towers and turrets on the south, and an arched bridge over the moat.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'herstmonceux_castle',
  title: 'Herstmonceux Castle',
  anchor: [0.3387443,50.8695352],
  heading: 8,
  description: 'A moated pink-brick castle of 1441: a battlemented square round a courtyard with many polygonal towers and tall chimneys, a great gatehouse with twin octagonal towers and turrets on the south, and an arched bridge over the moat.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a8684e', wall2: '9c5f48', trim: 'd8c8ac', base: '93705c', roof: '8a5040', glass: '2e353c', door: '3f2c1e' },
  mat: { wall: 'brick', wall2: 'brick', base: 'brick', roof: 'tile_flat', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0,27,55.8,8,0] },
      h: 11,
      floors: 3,
      face: { style: 'cottage', bay: 4.6, w: 1.4, h: 0.5, surround: 'flat', lights: [3,2] },
      base: { h: 0.7, out: 0.2 },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 1, gap: 0.8, h: 0.9 } }
    },
    {
      of: { rect: [0,-25.3,55.8,10.4,0] },
      h: 11,
      floors: 3,
      face: { style: 'cottage', bay: 4.6, w: 1.4, h: 0.5, surround: 'flat', lights: [3,2] },
      base: { h: 0.7, out: 0.2 },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 1, gap: 0.8, h: 0.9 } }
    },
    {
      of: { rect: [-23.4,0.9,9,44.4,0] },
      h: 11,
      floors: 3,
      face: { style: 'cottage', bay: 4.6, w: 1.4, h: 0.5, surround: 'flat', lights: [3,2] },
      base: { h: 0.7, out: 0.2 },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 1, gap: 0.8, h: 0.9 } }
    },
    {
      of: { rect: [23.3,0.9,9.4,44.4,0] },
      h: 11,
      floors: 3,
      face: { style: 'cottage', bay: 4.6, w: 1.4, h: 0.5, surround: 'flat', lights: [3,2] },
      base: { h: 0.7, out: 0.2 },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 1, gap: 0.8, h: 0.9 } }
    },
    {
      of: { circle: [-27.9,-30.4,3.4,8,22.5] },
      h: 15.6,
      floors: 4,
      face: { style: 'slits', bay: 3, w: 0.5, h: 1, rows: { "0": 'blank' } },
      courses: [3],
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.9, gap: 0.6, h: 0.9 } },
      y: 0.02
    },
    {
      of: { circle: [-27.6,30.8,3.4,8,22.5] },
      h: 15.6,
      floors: 4,
      face: { style: 'slits', bay: 3, w: 0.5, h: 1, rows: { "0": 'blank' } },
      courses: [3],
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.9, gap: 0.6, h: 0.9 } },
      y: 0.02
    },
    {
      of: { circle: [28.1,30.8,3.4,8,22.5] },
      h: 15.6,
      floors: 4,
      face: { style: 'slits', bay: 3, w: 0.5, h: 1, rows: { "0": 'blank' } },
      courses: [3],
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.9, gap: 0.6, h: 0.9 } },
      y: 0.02
    },
    {
      of: { circle: [27.9,-30.6,3.4,8,22.5] },
      h: 15.6,
      floors: 4,
      face: { style: 'slits', bay: 3, w: 0.5, h: 1, rows: { "0": 'blank' } },
      courses: [3],
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.9, gap: 0.6, h: 0.9 } },
      y: 0.02
    },
    {
      of: { circle: [-13,31,2.3,8,22.5] },
      h: 13.4,
      floors: 3,
      face: { style: 'slits', bay: 2.6, w: 0.45, h: 1, rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.7, gap: 0.5, h: 0.6 } },
      y: 0.02,
      near: 1
    },
    {
      of: { circle: [14,31,2.3,8,22.5] },
      h: 13.4,
      floors: 3,
      face: { style: 'slits', bay: 2.6, w: 0.45, h: 1, rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.7, gap: 0.5, h: 0.6 } },
      y: 0.02,
      near: 1
    },
    {
      of: { circle: [28,10,2.3,8,22.5] },
      h: 13.4,
      floors: 3,
      face: { style: 'slits', bay: 2.6, w: 0.45, h: 1, rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.7, gap: 0.5, h: 0.6 } },
      y: 0.02,
      near: 1
    },
    {
      of: { circle: [28,-10,2.3,8,22.5] },
      h: 13.4,
      floors: 3,
      face: { style: 'slits', bay: 2.6, w: 0.45, h: 1, rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.7, gap: 0.5, h: 0.6 } },
      y: 0.02,
      near: 1
    },
    {
      of: { circle: [-28,10,2.3,8,22.5] },
      h: 13.4,
      floors: 3,
      face: { style: 'slits', bay: 2.6, w: 0.45, h: 1, rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.7, gap: 0.5, h: 0.6 } },
      y: 0.02,
      near: 1
    },
    {
      of: { circle: [-28,-10,2.3,8,22.5] },
      h: 13.4,
      floors: 3,
      face: { style: 'slits', bay: 2.6, w: 0.45, h: 1, rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.7, gap: 0.5, h: 0.6 } },
      y: 0.02,
      near: 1
    },
    {
      of: { circle: [-10,-30.6,2.3,8,22.5] },
      h: 13.4,
      floors: 3,
      face: { style: 'slits', bay: 2.6, w: 0.45, h: 1, rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.7, gap: 0.5, h: 0.6 } },
      y: 0.02,
      near: 1
    },
    {
      of: { circle: [10,-30.6,2.3,8,22.5] },
      h: 13.4,
      floors: 3,
      face: { style: 'slits', bay: 2.6, w: 0.45, h: 1, rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.7, gap: 0.5, h: 0.6 } },
      y: 0.02,
      near: 1
    },
    {
      of: { rect: [0,29,10,6,0] },
      h: 17,
      floors: [6,5.5,5.5],
      face: { style: 'gothic', bay: 4, w: 1.6, h: 0.6 },
      faces: { "0": 'blank' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 1, gap: 0.7, h: 0.7 } },
      y: 0.04
    },
    {
      of: { circle: [-5.6,32.2,3.4,8,22.5] },
      h: 20,
      floors: [6,5,4.5,4.5],
      face: { style: 'slits', bay: 3.4, w: 0.5, h: 1.1, rows: { "0": 'blank' } },
      courses: [3],
      cornice: 'corbel',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 1.2, crenel: { w: 0.9, gap: 0.6, h: 0.8 } },
      y: 0.02
    },
    {
      of: { circle: [-5.6,31.4,1.8,10,0] },
      y: 20,
      h: 5,
      floors: 1,
      face: { style: 'slits', bay: 2.4, w: 0.35, h: 1 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.6, gap: 0.4, h: 0.6 } }
    },
    {
      of: { circle: [5.6,32.2,3.4,8,22.5] },
      h: 20,
      floors: [6,5,4.5,4.5],
      face: { style: 'slits', bay: 3.4, w: 0.5, h: 1.1, rows: { "0": 'blank' } },
      courses: [3],
      cornice: 'corbel',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 1.2, crenel: { w: 0.9, gap: 0.6, h: 0.8 } },
      y: 0.02
    },
    {
      of: { circle: [5.6,31.4,1.8,10,0] },
      y: 20,
      h: 5,
      floors: 1,
      face: { style: 'slits', bay: 2.4, w: 0.35, h: 1 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.6, gap: 0.4, h: 0.6 } }
    }
  ],
  parts: [
    { t: 'relief', mass: 16, edge: 0, w: 4.4, y: 0.1, h: 12.6, d: 0.15, slot: 'trim' },
    { t: 'door', at: [0,32.4], deg: 0, w: 3, h: 4.6, head: 'pointed', surround: 'arch', color: '3f2c1e' },
    { t: 'window', at: [0,32.4], deg: 0, y: 6.6, w: 2.6, h: 3.4, head: 'pointed', lights: [3,3] },
    { t: 'flag', at: [-5.6,31.4], y: 25.6, h: 4 },
    { t: 'flag', at: [5.6,31.4], y: 25.6, h: 4 },
    { t: 'boxes', color: 'a89c88', at: [[0,0.9,41.2,5,0.5,17.4,0]] },
    {
      t: 'boxes',
      color: 'a8684e',
      at: [[-2.3,1.4,41.2,0.45,0.9,17.4,0],[2.3,1.4,41.2,0.45,0.9,17.4,0],[0,-1.6,35,5,2.5,1.4,0],[0,-1.6,39.4,5,2.5,1.4,0],[0,-1.6,43.8,5,2.5,1.4,0],[0,-1.6,48.6,5,2.5,1.4,0]]
    },
    { t: 'boxes', color: 'd8c8ac', at: [[-2.3,2.3,41.2,0.6,0.14,17.4,0],[2.3,2.3,41.2,0.6,0.14,17.4,0]] },
    {
      t: 'chimneys',
      at: [[-20,26.5,16.5,1.4,1,0],[19,26.5,16.5,1.4,1,0],[24,3,16.5,1,1.4,0],[24,-19,16.5,1,1.4,0],[-24,-18,16.5,1,1.4,0],[-24,19,16.5,1,1.4,0],[-17,-26,16.5,1.4,1,0],[3,-26,16.5,1.4,1,0],[19,-26,16.5,1.4,1,0],[-11,26.5,16.5,1.4,1,0]],
      pots: 2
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
