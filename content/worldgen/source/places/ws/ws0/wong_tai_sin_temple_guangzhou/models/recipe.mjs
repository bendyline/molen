// Wong Tai Sin Temple (Guangzhou): Wong Tai Sin Temple in Liwan, Guangzhou: the main hall with red columns under two sweeping orange tile roofs with rows of ridge figures stands between two paved courts, with long orange-roofed ranges on both sides and a pale stone gate with a tile roof towards the street.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wong_tai_sin_temple_guangzhou',
  title: 'Wong Tai Sin Temple (Guangzhou)',
  anchor: [113.22176047,23.098515],
  heading: 0,
  description: 'Wong Tai Sin Temple in Liwan, Guangzhou: the main hall with red columns under two sweeping orange tile roofs with rows of ridge figures stands between two paved courts, with long orange-roofed ranges on both sides and a pale stone gate with a tile roof towards the street.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -42.8,
    z: -32,
    step: 6,
    nx: 16,
    h: [-0.9,-1.2,-1.4,-1.6,-1.6,-1.6,-1.1,-0.2,0.7,1.5,2.2,2.9,3.8,4.8,5.8,6.6,-1.2,-1.4,-1.5,-1.6,-1.6,-1.6,-1.2,-0.3,0.5,1.2,1.9,2.6,3.5,4.5,5.5,6.2,-1.5,-1.5,-1.5,-1.6,-1.6,-1.6,-1.2,-0.5,0.2,0.9,1.6,2.2,3.1,4.1,5.1,5.9,-1.8,-1.7,-1.6,-1.5,-1.4,-1.4,-1,-0.4,0.2,0.8,1.5,2.2,3,3.9,4.8,5.4,-2.1,-1.9,-1.7,-1.5,-1.3,-1.1,-0.8,-0.3,0.2,0.8,1.5,2.2,2.9,3.7,4.5,5,-2.4,-2.1,-1.8,-1.4,-1.1,-0.8,-0.5,-0.1,0.3,0.8,1.5,2.2,2.9,3.6,4.2,4.5,-2.2,-1.9,-1.5,-1.2,-0.8,-0.5,-0.2,0.2,0.5,1,1.6,2.2,2.8,3.4,3.9,4,-1.8,-1.5,-1.2,-0.8,-0.5,-0.2,0.2,0.5,0.8,1.3,1.8,2.2,2.7,3.1,3.6,3.6,-1.5,-1.2,-0.9,-0.5,-0.2,0.2,0.5,0.9,1.2,1.5,1.9,2.3,2.6,2.9,3.3,3.1,-0.8,-0.5,-0.2,0.1,0.5,0.8,1.1,1.4,1.6,1.8,2.1,2.3,2.5,2.8,3,2.8,-0.2,0.1,0.5,0.8,1.2,1.5,1.8,1.9,2,2.1,2.2,2.4,2.5,2.6,2.7,2.5,0.5,0.8,1.1,1.5,1.8,2.2,2.4,2.4,2.4,2.4,2.4,2.4,2.4,2.4,2.4,2.2,1.1,1.4,1.6,1.8,2.2,2.5,2.8,2.9,3,3,2.9,2.7,2.7,2.7,2.7,2.4]
  }
};

const design = {
  front: 0,
  deg: 0,
  tone: {
    wall: 'b7b6ae',
    wall2: '9a2f28',
    trim: 'cfccc2',
    roof: 'c8713e',
    base: 'bdb9ae',
    glass: '4a3a32',
    door: '4f2f25',
    gold: 'd9a83a'
  },
  mat: { wall: 'brick', wall2: 'stucco', trim: 'stone_granite', roof: 'tile_glazed', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0.6,5.3,24,14.4,0] },
      h: 6.9,
      floors: 1,
      slot: 'wall2',
      color: '5a3428',
      face: { style: 'shoji', bay: 3.4, w: 2.9, h: 0.72, sillAt: 0.03, lights: [4,5], frame: '6b4030', glass: '3a2b25' },
      base: { h: 0.7, out: 1.9 },
      cornice: 'none',
      roof: { type: 'flared', rise: 5.4, top: 2.6, over: 3.2, lift: 1.1, trim: 'd58a52', gableColor: 'b5653a', color: 'c8713e' }
    },
    {
      of: { rect: [0.6,5.3,18,9,0] },
      y: 9,
      h: 2.1,
      floors: 1,
      slot: 'wall2',
      color: '4a2a22',
      face: 'blank',
      base: false,
      cornice: 'none',
      corniceColor: '6b3a2a',
      roof: {
        type: 'irimoya',
        rise: 4.4,
        over: 2.4,
        lift: 1,
        gablet: 0.55,
        crest: true,
        trim: 'd58a52',
        gableColor: 'b5653a',
        color: 'c8713e'
      }
    },
    {
      of: { rect: [-29.5,-0.2,16.2,53,0] },
      h: 4.7,
      floors: 1,
      face: { style: 'shoji', bay: 3.6, w: 2.4, h: 0.6, sillAt: 0.16, lights: [3,3], frame: '5a3428', glass: '4a3a32' },
      base: { h: 0.4 },
      cornice: 'none',
      corniceScale: 0.7,
      corniceColor: '5a3428',
      roof: {
        type: 'irimoya',
        rise: 3,
        over: 1.1,
        lift: 0.35,
        gablet: 0.6,
        trim: 'd58a52',
        gableColor: 'b5653a',
        color: 'c8713e'
      }
    },
    {
      of: { rect: [29.5,-0.2,17,53,0] },
      h: 4.7,
      floors: 1,
      face: { style: 'shoji', bay: 3.6, w: 2.4, h: 0.6, sillAt: 0.16, lights: [3,3], frame: '5a3428', glass: '4a3a32' },
      base: { h: 0.4 },
      cornice: 'none',
      corniceScale: 0.7,
      corniceColor: '5a3428',
      roof: {
        type: 'irimoya',
        rise: 3,
        over: 1.1,
        lift: 0.35,
        gablet: 0.6,
        trim: 'd58a52',
        gableColor: 'b5653a',
        color: 'c8713e'
      }
    },
    {
      of: { rect: [-0.2,-22.3,42.4,8.8,0] },
      h: 4.7,
      floors: 1,
      face: { style: 'shoji', bay: 3.6, w: 2.4, h: 0.6, sillAt: 0.16, lights: [3,3], frame: '5a3428', glass: '4a3a32' },
      base: { h: 0.4 },
      cornice: 'none',
      corniceScale: 0.7,
      corniceColor: '5a3428',
      roof: {
        type: 'irimoya',
        rise: 2.6,
        over: 1.1,
        lift: 0.35,
        gablet: 0.6,
        trim: 'd58a52',
        gableColor: 'b5653a',
        color: 'c8713e'
      }
    },
    {
      of: { rect: [-17.2,4,8.6,9.6,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'shoji', bay: 3.6, w: 2.4, h: 0.6, sillAt: 0.16, lights: [3,3], frame: '5a3428', glass: '4a3a32' },
      base: { h: 0.4 },
      cornice: 'none',
      corniceScale: 0.7,
      corniceColor: '5a3428',
      roof: {
        type: 'irimoya',
        rise: 2,
        over: 1.1,
        lift: 0.35,
        gablet: 0.6,
        trim: 'd58a52',
        gableColor: 'b5653a',
        color: 'c8713e'
      }
    },
    {
      of: { rect: [17.5,4,7,9.6,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'shoji', bay: 3.6, w: 2.4, h: 0.6, sillAt: 0.16, lights: [3,3], frame: '5a3428', glass: '4a3a32' },
      base: { h: 0.4 },
      cornice: 'none',
      corniceScale: 0.7,
      corniceColor: '5a3428',
      roof: {
        type: 'irimoya',
        rise: 2,
        over: 1.1,
        lift: 0.35,
        gablet: 0.6,
        trim: 'd58a52',
        gableColor: 'b5653a',
        color: 'c8713e'
      }
    },
    {
      of: { rect: [0.2,26.6,8.8,2.6,0] },
      h: 7.4,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      base: { h: 0.5 },
      cornice: 'classical',
      corniceScale: 1.2,
      corniceColor: 'cfccc2',
      roof: { type: 'irimoya', rise: 1.5, over: 0.8, lift: 0.25, trim: 'd58a52', gableColor: 'b5653a', color: 'c8713e' }
    },
    {
      of: { rect: [-12.4,25.6,16.6,4.4,0] },
      h: 4,
      floors: 1,
      face: 'blank',
      base: { h: 0.4 },
      cornice: 'none',
      corniceScale: 0.7,
      corniceColor: '5a3428',
      roof: {
        type: 'irimoya',
        rise: 1.8,
        over: 1.1,
        lift: 0.35,
        gablet: 0.6,
        trim: 'd58a52',
        gableColor: 'b5653a',
        color: 'c8713e'
      },
      faces: { "2": { style: 'shoji', bay: 3.6, w: 2.4, h: 0.6, sillAt: 0.16, lights: [3,3], frame: '5a3428', glass: '4a3a32' } }
    },
    {
      of: { rect: [12.8,25.6,16.6,4.4,0] },
      h: 4,
      floors: 1,
      face: 'blank',
      base: { h: 0.4 },
      cornice: 'none',
      corniceScale: 0.7,
      corniceColor: '5a3428',
      roof: {
        type: 'irimoya',
        rise: 1.8,
        over: 1.1,
        lift: 0.35,
        gablet: 0.6,
        trim: 'd58a52',
        gableColor: 'b5653a',
        color: 'c8713e'
      },
      faces: { "2": { style: 'shoji', bay: 3.6, w: 2.4, h: 0.6, sillAt: 0.16, lights: [3,3], frame: '5a3428', glass: '4a3a32' } }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 0,
      edges: [0,2],
      y: 0.7,
      h: 5.5,
      depth: 2.2,
      inset: 0.6,
      n: 5,
      r: 0.34,
      order: 'doric',
      color: '9a2f28',
      beam: 0.6,
      beamColor: '6b3a2a',
      roof: 0
    },
    { t: 'steps', mass: 0, edge: 0, n: 4, w: 9, h: 0.62, out: 2.6 },
    { t: 'relief', mass: 1, edge: 0, w: 1, y: 0.5, h: 1.6, d: 0.7, color: 'c9962f' },
    { t: 'boxes', at: [[0.6,6.1,15.2,3.4,1,0.2]], slot: 'trim', color: 'c9962f' },
    { t: 'boxes', near: 2, at: [[-9,1.9,14.72,0.5,3,0.1]], slot: 'trim', color: 'c23b2c' },
    { t: 'boxes', near: 2, at: [[-5.3,1.9,14.72,0.5,3,0.1]], slot: 'trim', color: 'c23b2c' },
    { t: 'boxes', near: 2, at: [[6.5,1.9,14.72,0.5,3,0.1]], slot: 'trim', color: 'c23b2c' },
    { t: 'boxes', near: 2, at: [[10.2,1.9,14.72,0.5,3,0.1]], slot: 'trim', color: 'c23b2c' },
    { t: 'ridge', at: [0.6,5.3], w: 15.2, y: 15.1, h: 0.5, d: 0.4, tail: 0.9, color: 'c86a34', slot: 'roof', near: 1 },
    { t: 'boxes', near: 2, slot: 'roof', color: 'c9824a', at: [[-4,15.75,5.3,1.1,0.55,0.3]] },
    { t: 'boxes', near: 2, slot: 'roof', color: 'd9a05a', at: [[-2.4,15.75,5.3,1.1,0.75,0.3]] },
    { t: 'boxes', near: 2, slot: 'roof', color: 'c9824a', at: [[-0.8,15.75,5.3,1.1,0.9500000000000001,0.3]] },
    { t: 'boxes', near: 2, slot: 'roof', color: 'd9a05a', at: [[2,15.75,5.3,1.1,0.55,0.3]] },
    { t: 'boxes', near: 2, slot: 'roof', color: 'c9824a', at: [[3.6,15.75,5.3,1.1,0.75,0.3]] },
    { t: 'boxes', near: 2, slot: 'roof', color: 'd9a05a', at: [[5.2,15.75,5.3,1.1,0.9500000000000001,0.3]] },
    {
      t: 'turned',
      near: 2,
      at: [0.6,5.3],
      n: 8,
      slot: 'roof',
      color: 'd9a83a',
      layers: [[15.7,0.3],[16.2,0.5],[16.7,0.35],[17.2,0.03]]
    },
    { t: 'door', mass: 7, edge: 0, y: 0.05, w: 3.4, h: 4.7, surround: 'none', color: '4a4440' },
    { t: 'door', mass: 7, edge: 2, y: 0.05, w: 3.4, h: 4.7, surround: 'none', color: '4a4440' },
    { t: 'relief', mass: 7, edge: 0, x: 2, w: 0.8, y: 0.5, h: 4.4, d: 0.12, color: 'a5a49c' },
    { t: 'relief', mass: 7, edge: 0, x: 6.8, w: 0.8, y: 0.5, h: 4.4, d: 0.12, color: 'a5a49c' },
    { t: 'relief', mass: 7, edge: 0, w: 5.4, y: 5.4, h: 0.9, d: 0.12, color: 'a5a49c' },
    { t: 'statue', at: [-5.6,29.6], h: 1.6, pedestal: [1.1,1.1], color: 'a8a69d' },
    { t: 'statue', at: [6,29.6], h: 1.6, pedestal: [1.1,1.1], color: 'a8a69d' }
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
