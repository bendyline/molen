// Jinan Great Southern Mosque: Great Southern Mosque of Jinan: a long walled mosque in Chinese style, entered through a two-storey gate of pale stone and blue-grey brick with round windows, with a call tower in the first court, grey-tiled side halls with red lattice doors, and the large prayer hall of joined roofs on a high stone terrace at the west end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'jinan_great_southern_mosque',
  title: 'Jinan Great Southern Mosque',
  anchor: [117.0034007,36.6584474],
  heading: 269,
  description: 'Great Southern Mosque of Jinan: a long walled mosque in Chinese style, entered through a two-storey gate of pale stone and blue-grey brick with round windows, with a call tower in the first court, grey-tiled side halls with red lattice doors, and the large prayer hall of joined roofs on a high stone terrace at the west end.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -30.6,
    z: -30.8,
    step: 6,
    nx: 10,
    h: [-1.6,-1.6,-1.5,-1.4,-1.4,-1.4,-1.4,-1.1,-0.7,-0.4,-1.6,-1.6,-1.4,-1.1,-1,-1,-1,-0.7,-0.3,0,-1.6,-1.6,-1.2,-0.8,-0.5,-0.5,-0.6,-0.3,0.1,0.3,-1.6,-1.6,-1.2,-0.8,-0.5,-0.4,-0.2,0,0.2,0.4,-1.6,-1.6,-1.2,-0.8,-0.4,-0.2,0.1,0.2,0.3,0.4,-1.6,-1.6,-1.2,-0.8,-0.4,0,0.3,0.4,0.4,0.4,-1.6,-1.6,-1.2,-0.8,-0.4,0,0.3,0.4,0.4,0.4,-1.6,-1.6,-1.2,-0.8,-0.4,0,0.3,0.4,0.4,0.4,-1.6,-1.6,-1.2,-0.8,-0.4,0,0.3,0.4,0.4,0.4,-1.6,-1.6,-1.2,-0.8,-0.4,0,0.3,0.4,0.4,0.4,-1.5,-1.4,-1.1,-0.7,-0.4,0,0.4,0.4,0.4,0.4,-1.2,-1,-0.8,-0.6,-0.4,0,0.4,0.4,0.4,0.3,-1,-0.6,-0.6,-0.6,-0.3,0,0.4,0.4,0.4,0.3,-0.6,-0.2,-0.2,-0.3,-0.1,0.1,0.4,0.3,0.2,0,-0.2,0.1,0.1,0.1,0.2,0.3,0.4,0.1,-0.1,-0.3,0,0.3,0.3,0.4,0.4,0.3,0.3,0,-0.4,-0.5,-0.2,0,0.1,0.3,0.3,0.1,0,-0.2,-0.4,-0.6,-0.5,-0.4,-0.1,0.3,0.2,-0.1,-0.4,-0.5,-0.5,-0.7,-0.5,-0.5,-0.2,0,0,-0.3,-0.5,-0.5,-0.5,-0.7,-0.5,-0.5,-0.4,-0.3,-0.3,-0.4,-0.5,-0.5,-0.5,-0.6,-0.5,-0.5,-0.5,-0.5,-0.5,-0.5,-0.5,-0.5,-0.5,-0.5]
  }
};

const design = {
  front: 0,
  deg: 0,
  tone: {
    wall: '9c9a92',
    wall2: '99352e',
    trim: 'cdc9bf',
    roof: '7c7d7a',
    base: 'bcb8ae',
    glass: '4d2420',
    door: '8a2a24',
    gold: 'd0a03a'
  },
  mat: { wall: 'brick', wall2: 'wood_vertical', trim: 'stone_limestone', roof: 'tile_flat', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [2,-5,31.6,41.6,0] },
      h: 2.2,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', slot: 'base' }
    },
    {
      of: { rect: [2,6.6,23,8,0] },
      h: 4.8,
      floors: 1,
      slot: 'wall2',
      color: '99352e',
      face: 'blank',
      faces: { "0": { style: 'shoji', bay: 3, w: 2.3, h: 0.7, sillAt: 0.05, lights: [3,5], frame: 'b0463c', glass: '4d2420' } },
      base: false,
      cornice: 'none',
      corniceColor: '55706a',
      y: 2.2,
      roof: {
        type: 'irimoya',
        rise: 3.6,
        over: 1.6,
        lift: 0.7,
        gablet: 0.35,
        color: '7c7d7a',
        trim: '6a6b69',
        gableColor: '8a8880'
      }
    },
    {
      of: { rect: [2,-5,25,15.4,0] },
      h: 6,
      floors: 1,
      slot: 'wall2',
      color: '99352e',
      face: 'blank',
      faces: {
        "1": { style: 'shoji', bay: 3, w: 2.3, h: 0.7, sillAt: 0.05, lights: [3,5], frame: 'b0463c', glass: '4d2420' },
        "3": { style: 'shoji', bay: 3, w: 2.3, h: 0.7, sillAt: 0.05, lights: [3,5], frame: 'b0463c', glass: '4d2420' }
      },
      base: false,
      cornice: 'none',
      corniceColor: '55706a',
      y: 2.2,
      roof: {
        type: 'irimoya',
        rise: 7.2,
        over: 1.8,
        lift: 0.7,
        gablet: 0.55,
        color: '7c7d7a',
        trim: '6a6b69',
        gableColor: '8a8880',
        crest: true
      }
    },
    {
      of: { rect: [2,-18.4,21,11.8,0] },
      h: 5.6,
      floors: 1,
      slot: 'wall',
      color: '9c9a92',
      face: 'blank',
      faces: {  },
      base: false,
      cornice: 'none',
      corniceColor: '55706a',
      y: 2.2,
      roof: {
        type: 'irimoya',
        rise: 6,
        over: 1.6,
        lift: 0.7,
        gablet: 0.55,
        color: '7c7d7a',
        trim: '6a6b69',
        gableColor: '8a8880'
      }
    },
    {
      of: { rect: [1.8,75.6,8.4,6.4,-11.3] },
      h: 4.7,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      base: { h: 0.6, out: 0.12 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [1.8,75.6,8.2,6.2,-11.3] },
      y: 4.7,
      h: 3.9,
      floors: 1,
      color: '63718f',
      face: 'blank',
      base: false,
      cornice: 'none',
      corniceColor: '55706a',
      roof: {
        type: 'irimoya',
        rise: 2.9,
        over: 1.4,
        lift: 1,
        gablet: 0.5,
        color: '7c7d7a',
        trim: '6a6b69',
        gableColor: '8a8880'
      }
    },
    {
      of: { rect: [2,50,9,7.4,0] },
      h: 4.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.3 },
      cornice: 'none',
      corniceColor: '55706a',
      roof: { type: 'flared', rise: 2, top: 1.1, over: 1.3, lift: 0.5, color: '7c7d7a', trim: '6a6b69', gableColor: '8a8880' }
    },
    {
      of: { rect: [2,50,6.6,5.2,0] },
      h: 3,
      floors: 1,
      slot: 'wall2',
      color: '99352e',
      face: 'blank',
      faces: {
        "0": { style: 'shoji', bay: 2, w: 2.3, h: 0.7, sillAt: 0.05, lights: [3,5], frame: 'b0463c', glass: '4d2420', n: 3 },
        "1": { style: 'shoji', bay: 2, w: 2.3, h: 0.7, sillAt: 0.05, lights: [3,5], frame: 'b0463c', glass: '4d2420', n: 2 },
        "2": { style: 'shoji', bay: 2, w: 2.3, h: 0.7, sillAt: 0.05, lights: [3,5], frame: 'b0463c', glass: '4d2420', n: 3 },
        "3": { style: 'shoji', bay: 2, w: 2.3, h: 0.7, sillAt: 0.05, lights: [3,5], frame: 'b0463c', glass: '4d2420', n: 2 }
      },
      base: false,
      cornice: 'none',
      corniceColor: '55706a',
      y: 5.6,
      roof: {
        type: 'irimoya',
        rise: 3.2,
        over: 1.4,
        lift: 0.8,
        gablet: 0.55,
        color: '7c7d7a',
        trim: '6a6b69',
        gableColor: '8a8880'
      }
    },
    {
      of: { rect: [-10.2,29,7.4,18,0] },
      h: 4.2,
      floors: 1,
      face: 'blank',
      faces: { "1": { style: 'shoji', bay: 3, w: 2.3, h: 0.7, sillAt: 0.05, lights: [3,5], frame: 'b0463c', glass: '4d2420' } },
      base: { h: 0.8, out: 0.8 },
      cornice: 'none',
      corniceScale: 0.7,
      corniceColor: '55706a',
      roof: { type: 'gable', dir: 90, pitch: 32, over: 0.9, verge: 'coped' }
    },
    {
      of: { rect: [14.4,29,7.4,18,0] },
      h: 4.2,
      floors: 1,
      face: 'blank',
      faces: { "3": { style: 'shoji', bay: 3, w: 2.3, h: 0.7, sillAt: 0.05, lights: [3,5], frame: 'b0463c', glass: '4d2420' } },
      base: { h: 0.8, out: 0.8 },
      cornice: 'none',
      corniceScale: 0.7,
      corniceColor: '55706a',
      roof: { type: 'gable', dir: 90, pitch: 32, over: 0.9, verge: 'coped' }
    },
    {
      of: { rect: [14,57.4,7,26,0] },
      h: 6.8,
      floors: 2,
      face: 'blank',
      faces: { "3": { style: 'shoji', bay: 3.2, w: 2.3, h: 0.68, sillAt: 0.05, lights: [3,5], frame: 'b0463c', glass: '4d2420' } },
      base: { h: 0.5, out: 0.3 },
      cornice: 'none',
      corniceScale: 0.7,
      corniceColor: '8a8880',
      roof: { type: 'gable', dir: 90, pitch: 30, over: 0.8 }
    },
    {
      of: { rect: [-13.8,57.4,6.4,22,10] },
      h: 3.6,
      floors: 1,
      face: 'blank',
      faces: { "1": { style: 'shoji', bay: 3, w: 2.3, h: 0.7, sillAt: 0.05, lights: [3,5], frame: 'b0463c', glass: '4d2420' } },
      base: { h: 0.4 },
      cornice: 'corbel',
      corniceScale: 0.6,
      corniceColor: '55706a',
      roof: { type: 'gable', dir: 100, pitch: 30, over: 0.6 }
    },
    { of: { rect: [10,57.4,1.5,26,0] }, y: 3.65, h: 3, hidden: true }
  ],
  parts: [
    { t: 'steps', mass: 0, edge: 0, n: 11, w: 11, h: 2.12, out: 0.2 },
    { t: 'balustrade', mass: 0, edges: [1,3], y: 2.25, d: -0.4, near: 1 },
    {
      t: 'colonnade',
      mass: 1,
      edges: [0],
      y: 0.02,
      h: 4,
      depth: 1.5,
      inset: 0.4,
      n: 7,
      r: 0.22,
      order: 'doric',
      color: '99352e',
      beam: 0.4,
      beamColor: '55706a',
      roof: 0
    },
    { t: 'ridge', at: [2,-5], w: 15.6, y: 14.95, h: 0.5, d: 0.4, tail: 0.5, color: '6a6b69', slot: 'roof', near: 1 },
    { t: 'door', mass: 4, edge: 0, w: 1.9, h: 3.2, head: 'round', surround: 'arch', color: '7a2420' },
    { t: 'door', mass: 4, edge: 2, w: 1.9, h: 3.2, head: 'round', surround: 'arch', color: '7a2420' },
    { t: 'rose', mass: 4, edge: 0, x: 1.7, y: 1.9, r: 0.7, petals: 6 },
    { t: 'rose', mass: 5, edge: 0, x: 1.6, y: 2, r: 0.75, petals: 8 },
    { t: 'rose', mass: 4, edge: 0, x: 6.7, y: 1.9, r: 0.7, petals: 6 },
    { t: 'rose', mass: 5, edge: 0, x: 6.6, y: 2, r: 0.75, petals: 8 },
    { t: 'window', mass: 5, edge: 0, y: 0.7, w: 1.5, h: 2.5, lights: [2,2], surround: 'hood', trim: 'cfcabf' },
    { t: 'relief', mass: 4, edge: 0, w: 2.2, y: 3.75, h: 0.75, d: 0.12, color: '2f3a34' },
    { t: 'relief', near: 2, mass: 5, edge: 0, x: 0.7, w: 0.24, y: 0.8, h: 0.24, d: 0.05, color: 'e3e2da' },
    { t: 'relief', near: 2, mass: 5, edge: 0, x: 1.5, w: 0.24, y: 3.1, h: 0.24, d: 0.05, color: 'e3e2da' },
    { t: 'relief', near: 2, mass: 5, edge: 0, x: 2.9, w: 0.24, y: 2.9, h: 0.24, d: 0.05, color: 'e3e2da' },
    { t: 'relief', near: 2, mass: 5, edge: 0, x: 2.8, w: 0.24, y: 0.6, h: 0.24, d: 0.05, color: 'e3e2da' },
    { t: 'relief', near: 2, mass: 5, edge: 0, x: 5.3, w: 0.24, y: 2.8, h: 0.24, d: 0.05, color: 'e3e2da' },
    { t: 'relief', near: 2, mass: 5, edge: 0, x: 5.4, w: 0.24, y: 0.7, h: 0.24, d: 0.05, color: 'e3e2da' },
    { t: 'relief', near: 2, mass: 5, edge: 0, x: 6.6, w: 0.24, y: 3.2, h: 0.24, d: 0.05, color: 'e3e2da' },
    { t: 'relief', near: 2, mass: 5, edge: 0, x: 7.6, w: 0.24, y: 0.9, h: 0.24, d: 0.05, color: 'e3e2da' },
    { t: 'relief', near: 2, mass: 5, edge: 0, x: 7.7, w: 0.24, y: 2.9, h: 0.24, d: 0.05, color: 'e3e2da' },
    { t: 'relief', near: 2, mass: 5, edge: 0, x: 0.5, w: 0.24, y: 2.6, h: 0.24, d: 0.05, color: 'e3e2da' },
    { t: 'window', mass: 5, edge: 1, y: 1.2, w: 1.1, h: 1.5, head: 'round', lights: [2,2], near: 1 },
    { t: 'window', mass: 5, edge: 3, y: 1.2, w: 1.1, h: 1.5, head: 'round', lights: [2,2], near: 1 },
    { t: 'door', mass: 6, edge: 0, w: 2.6, h: 3.2, head: 'round', surround: 'arch', color: '5a2420' },
    { t: 'door', mass: 6, edge: 2, w: 2.6, h: 3.2, head: 'round', surround: 'arch', color: '5a2420' },
    { t: 'balustrade', mass: 7, edges: 'all', y: 0.15, d: 0.7, color: '99352e', near: 1 },
    {
      t: 'colonnade',
      mass: 12,
      edges: [3],
      y: 0,
      h: 2.6,
      depth: 0.3,
      inset: 0.3,
      bay: 3.3,
      r: 0.12,
      color: '99352e',
      beam: 0.3,
      rail: 'stone',
      roof: 0,
      near: 1
    },
    {
      t: 'rods',
      near: 1,
      slot: 'wall2',
      color: '99352e',
      lines: [
        [[9.3,0,44.8],[9.3,3.4,44.8],0.13],
        [[9.3,0,47.95],[9.3,3.4,47.95],0.13],
        [[9.3,0,51.1],[9.3,3.4,51.1],0.13],
        [[9.3,0,54.25],[9.3,3.4,54.25],0.13],
        [[9.3,0,57.4],[9.3,3.4,57.4],0.13],
        [[9.3,0,60.55],[9.3,3.4,60.55],0.13],
        [[9.3,0,63.7],[9.3,3.4,63.7],0.13],
        [[9.3,0,66.85],[9.3,3.4,66.85],0.13],
        [[9.3,0,70],[9.3,3.4,70],0.13]
      ]
    },
    { t: 'boxes', slot: 'trim', color: 'cdc9bf', at: [[9.75,3.36,57.4,1.4,0.28,26,0]] },
    {
      t: 'wall',
      path: [[-2.6,78.6],[-14.6,80.9],[-26.3,43.6],[-12.9,41.4],[-14.8,28],[-14.1,-26.3],[18,-26.5],[18.9,74.6],[6.2,77.1]],
      thick: 0.5,
      h: 3.1,
      color: '7f8698'
    }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
