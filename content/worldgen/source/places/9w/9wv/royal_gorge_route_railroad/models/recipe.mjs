// Royal Gorge Route Railroad: The former Santa Fe depot at Canon City, from which the Royal Gorge Route Railroad runs along the Arkansas River: a long low brick station under a wide tiled roof, with an orange excursion train and its dome car at the platform.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'royal_gorge_route_railroad',
  title: 'Royal Gorge Route Railroad',
  anchor: [-105.2405463,38.437991],
  heading: 0.527403,
  description: 'The former Santa Fe depot at Canon City, from which the Royal Gorge Route Railroad runs along the Arkansas River: a long low brick station under a wide tiled roof, with an orange excursion train and its dome car at the platform.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  bury: 2.5,
  tone: {
    wall: 'c9a878',
    trim: '8a5a3a',
    roof: 'b9bdc0',
    base: '9c7c58',
    glass: '37434b',
    door: '5d4030',
    wall2: 'd8731f',
    metal: '2c2e30',
    roof2: '9a4f38'
  },
  mat: {
    wall: 'brick',
    trim: 'wood_painted_lap',
    roof: 'metal_painted',
    base: 'stone_sandstone',
    wall2: 'metal_painted',
    roof2: 'tile_ceramic'
  },
  masses: [
    {
      of: { rect: [-7,0,36,10.6,0] },
      h: 4.5,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 1.5, h: 0.56, head: 'segment', lights: [2,2] },
      base: { h: 1, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'hip', slot: 'roof2', color: '9a4f38', pitch: 27, over: 1.7 }
    },
    {
      of: { rect: [18.1,0,14,10.6,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'mill', bay: 4.6, w: 2.6, h: 0.66, sillAt: 0.04 },
      base: { h: 0.4, out: 0.06 },
      cornice: 'eaves',
      roof: { type: 'hip', slot: 'roof2', color: '9a4f38', pitch: 24, over: 1.5 }
    },
    {
      of: { rect: [-6,-5.9,5,2.4,0] },
      h: 4.5,
      floors: 1,
      face: { style: 'arched', bay: 1.6, w: 1.1, h: 0.56, head: 'segment' },
      faces: { "2": 'blank' },
      cornice: 'eaves',
      roof: { type: 'hip', slot: 'roof2', color: '9a4f38', pitch: 27, over: 1.2 }
    },
    {
      of: { rect: [-9.6,-16.9,24,3,0] },
      y: 1.05,
      h: 2.75,
      floors: 1,
      slot: 'wall2',
      color: 'd8731f',
      face: { style: 'ribbon', h: 0.36, sillAt: 0.42, glass: '2c3238' },
      base: false,
      cornice: 'none',
      roof: { type: 'barrel', rise: 0.55, color: 'b9bdc0' }
    },
    {
      of: { rect: [15.6,-16.9,24,3,0] },
      y: 1.05,
      h: 2.75,
      floors: 1,
      slot: 'wall2',
      color: 'd8731f',
      face: { style: 'ribbon', h: 0.36, sillAt: 0.42, glass: '2c3238' },
      base: false,
      cornice: 'none',
      roof: { type: 'barrel', rise: 0.55, color: 'b9bdc0' }
    },
    {
      of: { rect: [15.6,-16.9,11,2.7,0] },
      y: 3.9,
      h: 1.05,
      floors: 1,
      slot: 'wall2',
      color: 'b9bdc0',
      face: { style: 'ribbon', h: 0.72, sillAt: 0.12, glass: '2c3238' },
      base: false,
      cornice: 'none',
      roof: { type: 'barrel', rise: 0.4, color: '4a565e' }
    },
    {
      of: { rect: [37.2,-16.9,16.6,3,0] },
      y: 1.05,
      h: 3.1,
      floors: 1,
      slot: 'wall2',
      color: 'd8731f',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'barrel', rise: 0.45, color: 'b9bdc0' }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 0,
      edge: 2,
      y: 0,
      h: 3.3,
      depth: 2.9,
      bay: 4.5,
      r: 0.13,
      beam: 0.3,
      roof: 1,
      rise: 0.5,
      color: '8a5a3a',
      roofColor: '9a4f38'
    },
    { t: 'door', mass: 0, edge: 0, w: 1.9, h: 2.6, hood: true },
    { t: 'chimneys', at: [[-14,0,9,1,0.8],[4,0,9,1,0.8]], color: 'b08c62', pots: 0 },
    { t: 'box', at: [2,0,-12], size: [62,0.28,5.4], slot: 'base', color: 'b7aea0' },
    { t: 'box', at: [37.2,1.9,-16.9], size: [16.7,0.5,3.06], slot: 'trim', color: '2c2e30' },
    { t: 'box', at: [45.9,1.05,-16.9], size: [1.1,1.7,2.7], slot: 'wall2', color: 'd8731f' },
    { t: 'box', at: [43.1,3.1,-16.9], size: [1.4,0.75,3.08], slot: 'glass', color: '2c3238' },
    { t: 'box', at: [45.3,3.15,-16.9], size: [0.44,0.7,2.3], slot: 'glass', color: '2c3238' },
    { t: 'box', at: [-17.8,0.2,-16.9], size: [3,0.86,2.1], slot: 'trim', color: '2f3133' },
    { t: 'box', at: [-1.4,0.2,-16.9], size: [3,0.86,2.1], slot: 'trim', color: '2f3133' },
    { t: 'box', at: [7.4,0.2,-16.9], size: [3,0.86,2.1], slot: 'trim', color: '2f3133' },
    { t: 'box', at: [23.8,0.2,-16.9], size: [3,0.86,2.1], slot: 'trim', color: '2f3133' },
    { t: 'box', at: [32,0.2,-16.9], size: [3,0.86,2.1], slot: 'trim', color: '2f3133' },
    { t: 'box', at: [42.6,0.2,-16.9], size: [3,0.86,2.1], slot: 'trim', color: '2f3133' },
    { t: 'box', at: [3,0.75,-16.9], size: [48,0.32,2.2], slot: 'trim', color: '3a3c3e' },
    { t: 'box', at: [37.2,0.62,-16.9], size: [5,0.5,2.6], slot: 'trim', color: '2f3133' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
