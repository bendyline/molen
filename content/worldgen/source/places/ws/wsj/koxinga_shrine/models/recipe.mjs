// Koxinga Shrine: Koxinga Shrine in Tainan: a walled group of halls with blue-green glazed tile roofs and bright red columns and lattice panels, with a gate hall, a main hall and a rear hall one behind the other and long side ranges with open walks round two courts.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'koxinga_shrine',
  title: 'Koxinga Shrine',
  anchor: [120.2077244,22.9877957],
  heading: 4,
  description: 'Koxinga Shrine in Tainan: a walled group of halls with blue-green glazed tile roofs and bright red columns and lattice panels, with a gate hall, a main hall and a rear hall one behind the other and long side ranges with open walks round two courts.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -36,
    z: -23.1,
    step: 6,
    nx: 13,
    h: [-1,-0.8,-0.5,-0.2,0.1,0.5,0.9,1.3,1.7,2.1,2.4,2.6,2.9,-1,-0.8,-0.5,-0.2,0.1,0.5,0.8,1.2,1.5,1.8,2.1,2.4,2.7,-0.7,-0.7,-0.4,-0.2,0.1,0.3,0.5,0.8,1.3,1.7,2,2.2,2.4,-0.3,-0.4,-0.3,-0.1,0,0.1,0.2,0.5,1,1.6,2,2.1,2.1,0.1,-0.1,-0.1,0,0,0,0,0.1,0.8,1.4,1.9,1.8,1.8,0.5,0.2,0.1,0.1,0,0,0,0.1,0.6,1.2,1.5,1.5,1.5,0.9,0.6,0.4,0.2,0,0,0,0,0.5,0.9,1.2,1.2,1.2,1.3,1,0.7,0.3,0,0,0,0,0.4,0.7,1,1,1,1.4,1.1,0.7,0.4,0,0,0,0,0.3,0.7,1,1,1]
  }
};

const design = {
  front: 1,
  deg: 0,
  tone: {
    wall: 'a92a26',
    wall2: 'e6dfd0',
    trim: 'b9ab98',
    roof: '56908a',
    base: 'a89a88',
    glass: '5a201d',
    door: '7a211d',
    gold: 'd0a03a'
  },
  mat: { wall: 'wood_vertical', wall2: 'stucco', trim: 'stone_granite', roof: 'tile_glazed', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-10.3,-0.1,11.4,19.6,0] },
      h: 5,
      floors: 1,
      face: { style: 'shoji', bay: 2.9, w: 2.2, h: 0.68, sillAt: 0.1, lights: [3,4], frame: 'c03a30', glass: '5a201d', n: 5 },
      base: { h: 0.9, out: 1.1, color: 'a89a88' },
      cornice: 'none',
      faces: { "0": 'blank', "2": 'blank' },
      corniceColor: '3e7f7d',
      roof: {
        type: 'irimoya',
        over: 1.9,
        lift: 0.9,
        gablet: 0.55,
        rise: 5.6,
        dir: 90,
        crest: true,
        color: '56908a',
        trim: '47807a',
        gableColor: 'b8b2a4'
      }
    },
    {
      of: { rect: [0,13.4,60.6,8.8,-0.5] },
      h: 3.7,
      floors: 1,
      face: 'blank',
      base: { h: 0.45, color: 'a89a88' },
      cornice: 'none',
      corniceScale: 0.7,
      corniceColor: '3e7f7d',
      roof: {
        type: 'irimoya',
        rise: 2.9,
        over: 1.2,
        lift: 0.3,
        gablet: 0.6,
        color: '56908a',
        trim: '47807a',
        gableColor: 'b8b2a4'
      },
      faces: { "2": { style: 'shoji', bay: 3.2, w: 2.2, h: 0.68, sillAt: 0.1, lights: [3,4], frame: 'c03a30', glass: '5a201d' } },
      slot: 'wall2'
    },
    {
      of: { rect: [0,-13.4,60.6,8.8,0] },
      h: 3.7,
      floors: 1,
      face: 'blank',
      base: { h: 0.45, color: 'a89a88' },
      cornice: 'none',
      corniceScale: 0.7,
      corniceColor: '3e7f7d',
      roof: {
        type: 'irimoya',
        rise: 2.9,
        over: 1.2,
        lift: 0.3,
        gablet: 0.6,
        color: '56908a',
        trim: '47807a',
        gableColor: 'b8b2a4'
      },
      faces: { "0": { style: 'shoji', bay: 3.2, w: 2.2, h: 0.68, sillAt: 0.1, lights: [3,4], frame: 'c03a30', glass: '5a201d' } },
      slot: 'wall2'
    },
    {
      of: { rect: [26.3,0,7.8,13,0] },
      h: 4.5,
      floors: 1,
      face: { style: 'shoji', bay: 2.9, w: 2.2, h: 0.68, sillAt: 0.1, lights: [3,4], frame: 'c03a30', glass: '5a201d', n: 5 },
      base: { h: 0.45, color: 'a89a88' },
      cornice: 'none',
      corniceScale: 0.7,
      corniceColor: '3e7f7d',
      roof: {
        type: 'irimoya',
        rise: 3.8,
        over: 1.5,
        lift: 0.6,
        gablet: 0.6,
        dir: 90,
        crest: true,
        color: '56908a',
        trim: '47807a',
        gableColor: 'b8b2a4'
      },
      faces: { "0": 'blank', "2": 'blank' }
    },
    {
      of: { rect: [-26.1,0,8.6,18,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'shoji', bay: 2.9, w: 2.2, h: 0.68, sillAt: 0.1, lights: [3,4], frame: 'c03a30', glass: '5a201d', n: 5 },
      base: { h: 0.45, color: 'a89a88' },
      cornice: 'none',
      corniceScale: 0.7,
      corniceColor: '3e7f7d',
      roof: {
        type: 'irimoya',
        rise: 4,
        over: 1.4,
        lift: 0.5,
        gablet: 0.6,
        dir: 90,
        color: '56908a',
        trim: '47807a',
        gableColor: 'b8b2a4'
      },
      faces: { "0": 'blank', "2": 'blank', "3": 'blank' }
    },
    {
      of: { rect: [26.1,7.9,7.4,3.2,0] },
      h: 3.3,
      floors: 1,
      face: 'blank',
      base: { h: 0.45, color: 'a89a88' },
      cornice: 'corbel',
      corniceScale: 0.7,
      corniceColor: '3e7f7d',
      roof: { type: 'gable', dir: 90, rise: 1.5, over: 0.5, color: '56908a' },
      slot: 'wall2'
    },
    {
      of: { rect: [26.1,-8,7.4,3.2,0] },
      h: 3.3,
      floors: 1,
      face: 'blank',
      base: { h: 0.45, color: 'a89a88' },
      cornice: 'corbel',
      corniceScale: 0.7,
      corniceColor: '3e7f7d',
      roof: { type: 'gable', dir: 90, rise: 1.5, over: 0.5, color: '56908a' },
      slot: 'wall2'
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 0,
      edges: [1],
      y: 0.9,
      h: 3.7,
      depth: 1.5,
      inset: 0.4,
      n: 5,
      r: 0.24,
      order: 'doric',
      color: '7c2320',
      beam: 0.35,
      beamColor: '3e7f7d',
      roof: 0
    },
    {
      t: 'colonnade',
      mass: 1,
      edges: [2],
      y: 0.45,
      h: 2.9,
      depth: 1.05,
      inset: 9,
      bay: 3.2,
      r: 0.16,
      order: 'doric',
      color: 'a92a26',
      beam: 0.25,
      beamColor: '3e7f7d',
      roof: 0
    },
    {
      t: 'colonnade',
      mass: 2,
      edges: [0],
      y: 0.45,
      h: 2.9,
      depth: 1.05,
      inset: 9,
      bay: 3.2,
      r: 0.16,
      order: 'doric',
      color: 'a92a26',
      beam: 0.25,
      beamColor: '3e7f7d',
      roof: 0
    },
    {
      t: 'colonnade',
      mass: 3,
      edges: [1,3],
      y: 0.45,
      h: 3.6,
      depth: 1.2,
      inset: 0.3,
      n: 4,
      r: 0.2,
      order: 'doric',
      color: 'a92a26',
      beam: 0.3,
      beamColor: '3e7f7d',
      roof: 0
    },
    { t: 'steps', mass: 0, edge: 1, n: 5, w: 6, h: 0.82, out: 1.2 },
    { t: 'steps', mass: 3, edge: 1, n: 3, w: 4, h: 0.38, out: 0.4 },
    { t: 'steps', mass: 3, edge: 3, n: 3, w: 4, h: 0.38, out: 0.4 },
    { t: 'door', mass: 3, edge: 1, y: 0.45, w: 2.6, h: 3.1, color: '6d1f1c' },
    { t: 'door', mass: 3, edge: 3, y: 0.45, w: 2.6, h: 3.1, color: '6d1f1c' },
    {
      t: 'ridge',
      at: [-10.3,-0.1],
      deg: 90,
      w: 13.4,
      y: 10.15,
      h: 0.6,
      d: 0.4,
      tail: 0.9,
      color: '47807a',
      slot: 'roof',
      near: 1
    },
    {
      t: 'ridge',
      at: [26.3,0],
      deg: 90,
      w: 9.4,
      y: 7.85,
      h: 0.5,
      d: 0.35,
      tail: 0.8,
      color: '47807a',
      slot: 'roof',
      near: 1
    },
    { t: 'boxes', near: 2, slot: 'trim', color: 'b7432f', at: [[14,1,8.1,0.1,0.1,0.1]] }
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
