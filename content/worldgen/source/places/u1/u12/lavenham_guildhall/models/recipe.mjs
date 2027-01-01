// Lavenham Guildhall: A timber-framed guildhall of about 1530 on Lavenham's market place, with close vertical studs, a jettied upper floor, a gabled porch and a large corner gable.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lavenham_guildhall',
  title: 'Lavenham Guildhall',
  anchor: [0.7966188,52.1087909],
  heading: 0.271731,
  description: 'A timber-framed guildhall of about 1530 on Lavenham\'s market place, with close vertical studs, a jettied upper floor, a gabled porch and a large corner gable.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'eeece4', trim: 'bdb8aa', roof: '66473a', base: '9c5038', glass: '3f474a', door: 'c4c0b2' },
  mat: { wall: 'plaster_lime', trim: 'wood_plain', roof: 'tile_flat', base: 'brick' },
  masses: [
    {
      of: { rect: [-16.2,2.8,6.2,10,0] },
      h: 3.5,
      floors: [0.7,2.8],
      face: {
        style: 'cottage',
        bay: 3.1,
        w: 1.7,
        h: 0.5,
        lights: [5,3],
        glass: '3f474a',
        frame: 'c9c5b8',
        surround: 'flat',
        trim: 'c9c5b8',
        sill: true,
        rows: { "0": null }
      },
      base: { h: 0.75, out: 0.1, color: '9c5038' },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-13.2,-2.4],[-2.8,-3.7],[6.3,-5.6],[19.2,-8.8],[20.6,-2.3],[8.5,1.5],[-1.5,3.4],[-13.2,4.2]] },
      h: 3.1,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 3.1,
        w: 1.7,
        h: 0.5,
        lights: [5,3],
        glass: '3f474a',
        frame: 'c9c5b8',
        surround: 'flat',
        trim: 'c9c5b8',
        sill: true
      },
      base: { h: 0.35, color: '9c5038' },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-10.6,-3.7,4.4,2.6,-4] },
      h: 3,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 3.1,
        w: 1.3,
        h: 0.5,
        lights: [5,3],
        glass: '3f474a',
        frame: 'c9c5b8',
        surround: 'flat',
        trim: 'c9c5b8',
        sill: true
      },
      faces: { "2": 'blank' },
      base: { h: 0.4, color: '9c5038' },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-16.2,2.8,6.9,10.8,0] },
      y: 3.5,
      h: 2.9,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 3.1,
        w: 1.7,
        h: 0.5,
        lights: [5,3],
        glass: '3f474a',
        frame: 'c9c5b8',
        surround: 'flat',
        trim: 'c9c5b8',
        sill: true
      },
      cornice: 'none',
      roof: { type: 'gable', pitch: 52, dir: 90, over: 0.32, verge: 'board', trim: 'bdb8aa' }
    },
    {
      of: { ring: [[-13.2,-2.4],[-2.8,-3.7],[6.3,-5.6],[19.2,-8.8],[20.6,-2.3],[8.5,1.5],[-1.5,3.4],[-13.2,4.2]] },
      grow: 0.32,
      y: 3.1,
      h: 2.5,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 4,
        w: 1.4,
        h: 0.5,
        lights: [5,3],
        glass: '3f474a',
        frame: 'c9c5b8',
        surround: 'flat',
        trim: 'c9c5b8',
        sill: true
      },
      cornice: 'none',
      roof: { type: 'gable', pitch: 48, dir: -7, over: 0.32, verge: 'board', trim: 'bdb8aa' }
    },
    {
      of: { rect: [-10.6,-3.4,5,4.2,-4] },
      y: 3,
      h: 2.6,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 99,
        w: 1.5,
        h: 0.5,
        lights: [5,3],
        glass: '3f474a',
        frame: 'c9c5b8',
        surround: 'flat',
        trim: 'c9c5b8',
        sill: true,
        n: 1
      },
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, dir: 86, over: 0.32, verge: 'board', trim: 'bdb8aa' }
    },
    {
      of: { rect: [-5,7.4,10,8,-7] },
      h: 5,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 3.1,
        w: 1.2,
        h: 0.5,
        lights: [5,3],
        glass: '3f474a',
        frame: 'c9c5b8',
        surround: 'flat',
        trim: 'c9c5b8',
        sill: true
      },
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, dir: 83, over: 0.32, verge: 'board', trim: 'bdb8aa' }
    }
  ],
  parts: [
    {
      t: 'fins',
      mass: 0,
      edges: 'all',
      bay: 0.62,
      w: 0.17,
      d: 0.05,
      color: 'bdb8aa',
      slot: 'trim',
      near: 2,
      y: 0.75,
      h: 2.75
    },
    { t: 'fins', mass: 1, edges: 'all', bay: 0.62, w: 0.17, d: 0.05, color: 'bdb8aa', slot: 'trim', near: 2, h: 3.1 },
    { t: 'fins', mass: 2, edges: 'all', bay: 0.62, w: 0.17, d: 0.05, color: 'bdb8aa', slot: 'trim', near: 2, h: 3 },
    { t: 'fins', mass: 3, edges: 'all', bay: 0.62, w: 0.17, d: 0.05, color: 'bdb8aa', slot: 'trim', near: 2, h: 2.74 },
    { t: 'fins', mass: 4, edges: 'all', bay: 0.62, w: 0.17, d: 0.05, color: 'bdb8aa', slot: 'trim', near: 2, h: 2.34 },
    { t: 'fins', mass: 5, edges: 'all', bay: 0.62, w: 0.17, d: 0.05, color: 'bdb8aa', slot: 'trim', near: 2, h: 2.44 },
    { t: 'bands', mass: 3, ys: [-0.12], h: 0.26, out: 0.09, color: 'bdb8aa', near: 1 },
    { t: 'bands', mass: 4, ys: [-0.12], h: 0.26, out: 0.09, color: 'bdb8aa', near: 1 },
    { t: 'bands', mass: 5, ys: [-0.12], h: 0.26, out: 0.09, color: 'bdb8aa', near: 1 },
    { t: 'bands', mass: 0, ys: [0.75], h: 0.16, out: 0.12, color: 'bdb8aa', near: 2 },
    { t: 'dormers', mass: 4, edge: 5, n: 1, w: 1.3, h: 1, in: 0.8, slot: 'wall', trim: 'bdb8aa' },
    { t: 'dormers', mass: 4, edge: 4, n: 2, w: 1.3, h: 1, in: 0.8, slot: 'wall', trim: 'bdb8aa' },
    {
      t: 'window',
      mass: 3,
      edge: 2,
      y: 3.7,
      w: 1.5,
      h: 1,
      head: 'flat',
      lights: [4,2],
      surround: 'flat',
      trim: 'bdb8aa'
    },
    { t: 'door', mass: 2, edge: 2, w: 1.4, h: 2.2, color: 'c4c0b2', surround: 'flat' },
    { t: 'door', mass: 1, edge: 4, u: 0.1, w: 1.2, h: 2.2, color: 'c4c0b2' },
    { t: 'door', mass: 1, edge: 4, u: 0.62, w: 1.1, h: 2.1, color: 'c4c0b2' },
    { t: 'door', mass: 1, edge: 5, u: 0.6, w: 1.1, h: 2.1, color: 'c4c0b2' },
    { t: 'chimneys', color: '9a5440', at: [[-16.2,6.4,13.4,1.3,1.1],[2,-1,10.8,1.1,0.9]] }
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
