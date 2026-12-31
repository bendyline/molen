// Beida Mosque: Beida Mosque in Qinyang, Henan: a walled mosque laid out like a Chinese temple, with a gate under a steeply upswept turquoise glazed roof, a passage hall, side halls round the court, and at the west end three joined prayer halls with blue-green roofs, the last one of brick with three pointed roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'beida_mosque',
  title: 'Beida Mosque',
  anchor: [112.9362814,35.0949861],
  heading: 277,
  description: 'Beida Mosque in Qinyang, Henan: a walled mosque laid out like a Chinese temple, with a gate under a steeply upswept turquoise glazed roof, a passage hall, side halls round the court, and at the west end three joined prayer halls with blue-green roofs, the last one of brick with three pointed roofs.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -23,
    z: -26.9,
    step: 6,
    nx: 11,
    h: [-1.3,-1.3,-1.3,-0.9,-0.6,-0.4,-0.3,-0.3,-0.6,-1,-1.3,-1.3,-1.2,-1.2,-0.8,-0.4,-0.2,-0.2,-0.2,-0.5,-0.9,-1.3,-0.9,-0.8,-0.8,-0.6,-0.4,-0.2,-0.2,-0.2,-0.5,-0.9,-1.3,-0.5,-0.4,-0.4,-0.3,-0.2,-0.2,-0.3,-0.3,-0.6,-0.9,-1.3,-0.1,0,0,0,-0.1,-0.2,-0.4,-0.6,-0.9,-1.1,-1.3,0.3,0.3,0.4,0.3,0.1,-0.2,-0.5,-0.9,-1.2,-1.3,-1.3,0.6,0.7,0.7,0.6,0.2,-0.1,-0.5,-0.9,-1.3,-1.3,-1.3,0.7,0.7,0.7,0.6,0.3,-0.1,-0.5,-0.9,-1.3,-1.3,-1.3,0.7,0.7,0.7,0.6,0.3,-0.1,-0.4,-0.8,-1.2,-1.3,-1.3,0.7,0.7,0.7,0.7,0.3,0,-0.4,-0.8,-1.2,-1.3,-1.3,0.7,0.7,0.7,0.7,0.4,0,-0.3,-0.7,-1.1,-1.3,-1.3,0.7,0.7,0.7,0.7,0.4,0,-0.4,-0.8,-1.1,-1.3,-1.3,0.7,0.7,0.6,0.4,0.1,-0.3,-0.8,-1,-1.2,-1.3,-1.3,0.7,0.7,0.4,0.1,-0.2,-0.7,-1.1,-1.2,-1.3,-1.3,-1.3,0.7,0.7,0.3,-0.1,-0.5,-0.9,-1.2,-1.3,-1.3,-1.3,-1.3,0.4,0.3,-0.1,-0.5,-0.9,-1.1,-1.2,-1.3,-1.3,-1.3,-1.3,0,0,-0.4,-0.8,-1.2,-1.3,-1.3,-1.3,-1.3,-1.3,-1.3,-0.3,-0.4,-0.7,-1.2,-1.6,-1.5,-1.4,-1.3,-1.3,-1.3,-1.3]
  }
};

const design = {
  front: 0,
  deg: 0,
  tone: {
    wall: 'a89f8f',
    wall2: '5c352a',
    trim: 'cfc6b4',
    roof: '3f918f',
    roof2: '7b7c78',
    base: 'b9b1a2',
    glass: '4a2a22',
    door: '6d2a22',
    gold: 'd0a03a'
  },
  mat: {
    wall: 'brick',
    wall2: 'wood_vertical',
    trim: 'stone_limestone',
    roof: 'tile_glazed',
    roof2: 'tile_flat',
    base: 'stone_limestone'
  },
  masses: [
    {
      of: { rect: [4.6,61.6,13.2,6.4,0] },
      h: 4.3,
      floors: 1,
      slot: 'wall2',
      color: '5c352a',
      face: 'blank',
      faces: { "0": 'blank' },
      base: { h: 0.35, out: 0.6 },
      cornice: 'none',
      corniceColor: '4f7f78',
      roof: {
        type: 'irimoya',
        rise: 3.6,
        over: 1.9,
        lift: 1.3,
        gablet: 0.55,
        color: '3f918f',
        trim: '5aa39a',
        gableColor: '9a8f7c',
        crest: true
      }
    },
    {
      of: { rect: [4.4,39,17,8.6,0] },
      h: 4.6,
      floors: 1,
      slot: 'wall2',
      color: '5c352a',
      face: 'blank',
      faces: {
        "0": { style: 'shoji', bay: 3, w: 2.3, h: 0.72, sillAt: 0.05, lights: [3,5], frame: '7a3a2a', glass: '4a2a22' },
        "2": { style: 'shoji', bay: 3, w: 2.3, h: 0.72, sillAt: 0.05, lights: [3,5], frame: '7a3a2a', glass: '4a2a22' }
      },
      base: { h: 0.6, out: 0.9 },
      cornice: 'none',
      corniceColor: '4f7f78',
      roof: {
        type: 'irimoya',
        rise: 4.2,
        over: 1.6,
        lift: 0.8,
        gablet: 0.55,
        color: '3f918f',
        trim: '5aa39a',
        gableColor: '9a8f7c'
      }
    },
    {
      of: { rect: [4.2,9.4,20.4,8.4,0] },
      h: 5,
      floors: 1,
      slot: 'wall2',
      color: '5c352a',
      face: 'blank',
      faces: { "0": { style: 'shoji', bay: 3, w: 2.3, h: 0.72, sillAt: 0.05, lights: [3,5], frame: '7a3a2a', glass: '4a2a22' } },
      base: { h: 0.6, out: 0.9 },
      cornice: 'none',
      corniceColor: '4f7f78',
      roof: {
        type: 'irimoya',
        rise: 3.6,
        over: 1.6,
        lift: 0.8,
        gablet: 0.4,
        color: '3f918f',
        trim: '5aa39a',
        gableColor: '9a8f7c'
      }
    },
    {
      of: { rect: [4.1,-1.4,22,12.4,0] },
      h: 6.2,
      floors: 1,
      slot: 'wall2',
      color: '5c352a',
      face: 'blank',
      faces: {
        "1": { style: 'shoji', bay: 3, w: 2.3, h: 0.72, sillAt: 0.05, lights: [3,5], frame: '7a3a2a', glass: '4a2a22' },
        "3": { style: 'shoji', bay: 3, w: 2.3, h: 0.72, sillAt: 0.05, lights: [3,5], frame: '7a3a2a', glass: '4a2a22' }
      },
      base: { h: 0.7, out: 0.5 },
      cornice: 'none',
      corniceColor: '4f7f78',
      roof: {
        type: 'irimoya',
        rise: 5.8,
        over: 1.6,
        lift: 0.8,
        gablet: 0.55,
        color: '3f918f',
        trim: '5aa39a',
        gableColor: '9a8f7c',
        crest: true
      }
    },
    {
      of: { rect: [4,-14.4,20,12.6,0] },
      h: 6.6,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 1.3, h: 0.3, sillAt: 0.4, lights: [2,2] },
      base: { h: 0.6 },
      cornice: 'none',
      corniceColor: '4f7f78',
      roof: { type: 'flared', rise: 2.4, top: 1.1, over: 0.9, lift: 0.4, color: '3f918f', trim: '5aa39a', gableColor: '9a8f7c' }
    },
    {
      of: { rect: [4,-14.4,7.4,7.4,0] },
      y: 7.4,
      h: 2.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      corniceColor: '4f7f78',
      roof: {
        type: 'flared',
        rise: 4.4,
        over: 0.9,
        lift: 0.6,
        finial: 'ball',
        color: '3f918f',
        trim: '5aa39a',
        gableColor: '9a8f7c'
      }
    },
    {
      of: { rect: [-2.6,-14.4,4.6,5.4,0] },
      y: 7.2,
      h: 1.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'corbel',
      corniceColor: '4f7f78',
      roof: {
        type: 'flared',
        rise: 2.9,
        over: 0.6,
        lift: 0.4,
        finial: 'ball',
        color: '3f918f',
        trim: '5aa39a',
        gableColor: '9a8f7c'
      }
    },
    {
      of: { rect: [10.6,-14.4,4.6,5.4,0] },
      y: 7.2,
      h: 1.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'corbel',
      corniceColor: '4f7f78',
      roof: {
        type: 'flared',
        rise: 2.9,
        over: 0.6,
        lift: 0.4,
        finial: 'ball',
        color: '3f918f',
        trim: '5aa39a',
        gableColor: '9a8f7c'
      }
    },
    {
      of: { rect: [-13.6,25,7.4,18,0] },
      h: 3.7,
      floors: 1,
      face: 'blank',
      faces: { "1": { style: 'shoji', bay: 3.2, w: 2.3, h: 0.72, sillAt: 0.05, lights: [3,5], frame: '7a3a2a', glass: '4a2a22' } },
      base: { h: 0.35 },
      cornice: 'corbel',
      corniceScale: 0.6,
      corniceColor: '6b6f6a',
      roof: { type: 'gable', dir: 90, pitch: 31, over: 0.7, slot: 'roof2', verge: 'coped' }
    },
    {
      of: { rect: [22.2,25,7.4,18,0] },
      h: 3.7,
      floors: 1,
      face: 'blank',
      faces: { "3": { style: 'shoji', bay: 3.2, w: 2.3, h: 0.72, sillAt: 0.05, lights: [3,5], frame: '7a3a2a', glass: '4a2a22' } },
      base: { h: 0.35 },
      cornice: 'corbel',
      corniceScale: 0.6,
      corniceColor: '6b6f6a',
      roof: { type: 'gable', dir: 90, pitch: 31, over: 0.7, slot: 'roof2', verge: 'coped' }
    },
    {
      of: { rect: [-13.8,51,6.4,13,0] },
      h: 3.7,
      floors: 1,
      face: 'blank',
      faces: { "1": { style: 'shoji', bay: 3.2, w: 2.3, h: 0.72, sillAt: 0.05, lights: [3,5], frame: '7a3a2a', glass: '4a2a22' } },
      base: { h: 0.35 },
      cornice: 'corbel',
      corniceScale: 0.6,
      corniceColor: '6b6f6a',
      roof: { type: 'gable', dir: 90, pitch: 31, over: 0.7, slot: 'roof2', verge: 'coped' }
    },
    {
      of: { rect: [22.6,51,6.4,13,0] },
      h: 3.7,
      floors: 1,
      face: 'blank',
      faces: { "3": { style: 'shoji', bay: 3.2, w: 2.3, h: 0.72, sillAt: 0.05, lights: [3,5], frame: '7a3a2a', glass: '4a2a22' } },
      base: { h: 0.35 },
      cornice: 'corbel',
      corniceScale: 0.6,
      corniceColor: '6b6f6a',
      roof: { type: 'gable', dir: 90, pitch: 31, over: 0.7, slot: 'roof2', verge: 'coped' }
    },
    {
      of: { rect: [-14.4,5,5.6,14,0] },
      h: 3.7,
      floors: 1,
      face: 'blank',
      faces: { "1": { style: 'shoji', bay: 3.2, w: 2.3, h: 0.72, sillAt: 0.05, lights: [3,5], frame: '7a3a2a', glass: '4a2a22' } },
      base: { h: 0.35 },
      cornice: 'corbel',
      corniceScale: 0.6,
      corniceColor: '6b6f6a',
      roof: { type: 'gable', dir: 90, pitch: 31, over: 0.7, slot: 'roof2', verge: 'coped' }
    },
    {
      of: { rect: [22,5,5.6,14,0] },
      h: 3.7,
      floors: 1,
      face: 'blank',
      faces: { "3": { style: 'shoji', bay: 3.2, w: 2.3, h: 0.72, sillAt: 0.05, lights: [3,5], frame: '7a3a2a', glass: '4a2a22' } },
      base: { h: 0.35 },
      cornice: 'corbel',
      corniceScale: 0.6,
      corniceColor: '6b6f6a',
      roof: { type: 'gable', dir: 90, pitch: 31, over: 0.7, slot: 'roof2', verge: 'coped' }
    }
  ],
  parts: [
    { t: 'column', at: [-1.4,65.6], h: 4.2, r: 0.2, order: 'doric', color: '8f2b27' },
    { t: 'column', at: [2.2,65.6], h: 4.2, r: 0.2, order: 'doric', color: '8f2b27' },
    { t: 'column', at: [7,65.6], h: 4.2, r: 0.2, order: 'doric', color: '8f2b27' },
    { t: 'column', at: [10.6,65.6], h: 4.2, r: 0.2, order: 'doric', color: '8f2b27' },
    { t: 'door', mass: 0, edge: 0, y: 0.3, w: 3.4, h: 3.2, surround: 'none', color: '4a2320' },
    { t: 'door', mass: 0, edge: 2, y: 0.3, w: 3.4, h: 3.2, surround: 'none', color: '4a2320' },
    { t: 'door', mass: 0, edge: 0, x: 2.4, y: 0.3, w: 2, h: 2.8, surround: 'none' },
    { t: 'door', mass: 0, edge: 0, x: 10.8, y: 0.3, w: 2, h: 2.8, surround: 'none' },
    { t: 'boxes', slot: 'trim', at: [[4.6,4.2,66.3,2.6,1,0.15]], color: '26262a', near: 1 },
    { t: 'boxes', slot: 'wall2', at: [[4.6,3.75,65.7,13.2,0.4,0.3]], color: '4f7f78' },
    { t: 'ridge', at: [4.6,61.6], w: 8.4, y: 7.5, h: 0.5, d: 0.35, tail: 0.8, color: '5aa39a', slot: 'roof', near: 1 },
    {
      t: 'colonnade',
      mass: 2,
      edges: [0],
      y: 0.6,
      h: 3.9,
      depth: 1.2,
      inset: 0.4,
      n: 5,
      r: 0.2,
      order: 'doric',
      color: '8f2b27',
      beam: 0.4,
      beamColor: '4f7f78',
      roof: 0
    },
    {
      t: 'colonnade',
      mass: 1,
      edges: [0],
      y: 0.6,
      h: 3.6,
      depth: 1.1,
      inset: 0.4,
      n: 5,
      r: 0.18,
      order: 'doric',
      color: '8f2b27',
      beam: 0.35,
      beamColor: '4f7f78',
      roof: 0
    },
    { t: 'steps', mass: 2, edge: 0, n: 3, w: 6, h: 0.52, out: 1 },
    { t: 'steps', mass: 1, edge: 0, n: 3, w: 4, h: 0.52, out: 1 },
    { t: 'boxes', at: [[-10.6,0,65.2,16.6,3.2,0.7,0.6]], color: 'b5ab99' },
    { t: 'boxes', slot: 'roof', color: '3f918f', at: [[-10.6,3.2,65.2,16.8,0.45,1.3,0.6]] },
    { t: 'boxes', at: [[20.3,0,65.8,17.4,3.2,0.7,0.6]], color: 'b5ab99' },
    { t: 'boxes', slot: 'roof', color: '3f918f', at: [[20.3,3.2,65.8,17.6,0.45,1.3,0.6]] },
    { t: 'wall', path: [[-18.7,64.6],[-18.7,-22.6],[25.4,-20.2],[28.8,65.4]], thick: 0.5, h: 2.9 },
    { t: 'boxes', near: 1, slot: 'trim', color: 'c8c4ba', at: [[14.4,0,68.4,2.6,0.7,1.2,0],[14.4,0.7,68.4,2,1.7,0.4,0]] }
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
