// Tsui Sing Lau Pagoda: Tsui Sing Lau at Ping Shan, Hong Kong: a small hexagonal three-storey tower of gray-green brick on a stone base, with tiled eaves between the storeys, a red door and name boards, and a gourd finial.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tsui_sing_lau_pagoda',
  title: 'Tsui Sing Lau Pagoda',
  anchor: [114.00611504,22.44880383],
  heading: 26.56505118,
  description: 'Tsui Sing Lau at Ping Shan, Hong Kong: a small hexagonal three-storey tower of gray-green brick on a stone base, with tiled eaves between the storeys, a red door and name boards, and a gourd finial.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '8c8c86', trim: 'd8d4c8', roof: '4c5052', base: 'a89a8c', glass: '17120e', door: '9a2e24' },
  mat: { wall: 'brick', roof: 'tile_ceramic', base: 'stone_granite' },
  masses: [
    {
      of: { circle: [0.25,-0.4,4.15,6,0] },
      h: 0.6,
      floors: 1,
      slot: 'base',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0.25,-0.4,3.85,6,0] },
      y: 0.6,
      h: 4.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'corbel',
      corniceColor: 'd8d4c8',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0.25,-0.4,3.45,6,0] },
      y: 5.5,
      h: 3.2,
      floors: 1,
      face: {
        style: 'arched',
        bay: 2.2,
        w: 0.62,
        h: 0.9,
        n: 1,
        sillAt: 0.22,
        glass: '17120e',
        frame: 'd8d4c8',
        surround: 'arch',
        trim: 'd8d4c8'
      },
      base: false,
      cornice: 'corbel',
      corniceColor: 'd8d4c8',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0.25,-0.4,3.05,6,0] },
      y: 9.6,
      h: 2.5,
      floors: 1,
      face: {
        style: 'arched',
        bay: 2.2,
        w: 0.62,
        h: 0.9,
        n: 1,
        sillAt: 0.22,
        glass: '17120e',
        frame: 'd8d4c8',
        surround: 'arch',
        trim: 'd8d4c8'
      },
      base: false,
      cornice: 'corbel',
      corniceColor: 'd8d4c8',
      roof: { type: 'pyramid', rise: 1.9, over: 0.7 }
    }
  ],
  parts: [
    { t: 'turned', at: [0.25,-0.4], layers: [[5.2,4.05],[5.35,4.25],[5.75,3.2]], color: '4c5052', n: 6 },
    { t: 'turned', at: [0.25,-0.4], layers: [[8.7,3.65],[8.85,3.85],[9.6,2.8]], color: '4c5052', n: 6 },
    {
      t: 'turned',
      at: [0.25,-0.4],
      layers: [[13.8,0.2],[14.2,0.42],[14.6,0.18],[14.85,0.28],[15.3,0.03]],
      color: '3c3a36',
      n: 8
    },
    { t: 'door', mass: 1, edge: 0, w: 1.3, h: 2.5, color: '9a2e24', surround: 'flat', head: 'flat' },
    { t: 'window', mass: 1, edge: 2, y: 2.4, w: 0.6, h: 0.9, head: 'round' },
    { t: 'window', mass: 1, edge: 4, y: 2.4, w: 0.6, h: 0.9, head: 'round' },
    { t: 'box', at: [0.25,3.6,3.0141], size: [1.5,0.55,0.1], color: '9a2e24', near: 1 },
    { t: 'box', at: [0.25,7.65,2.6677000000000004], size: [1.5,0.55,0.1], color: '9a2e24', near: 1 },
    { t: 'box', at: [0.25,11.75,2.3213], size: [1.5,0.55,0.1], color: '9a2e24', near: 1 }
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
