// Henry Art Gallery: The Henry Art Gallery at the University of Washington: the 1927 block of patterned brick with a carved arched portal, joined to an addition with a curved metal roof, a sculpture terrace with glass skylights and pyramids.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'henry_art_gallery',
  title: 'Henry Art Gallery',
  anchor: [-122.31167571,47.65629316],
  heading: -89.427,
  description: 'The Henry Art Gallery at the University of Washington: the 1927 block of patterned brick with a carved arched portal, joined to an addition with a curved metal roof, a sculpture terrace with glass skylights and pyramids.',
  estimates: ["Outline and wall positions follow the mapped building and 6 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[43.29,3.16],[43.34,-11.93],[42.34,-11.92],[42.33,-12.72],[37.51,-12.68],[37.51,-12.08],[13.98,-12.04],[13.97,-13.45],[6.73,-13.38],[6.7,3.52],[13.94,3.65],[13.93,3.05],[37.46,3.02],[37.47,3.82],[42.3,3.77],[42.29,3.17]]
    },
    { ring: [[-6.46,16.13],[50.27,16.36],[50.36,6.1],[-6.56,5.87]] },
    {
      ring: [[-6.48,13.71],[-6.56,5.87],[43.32,6.17],[43.29,3.16],[42.29,3.17],[42.3,3.77],[37.47,3.82],[37.46,3.02],[13.93,3.05],[13.94,3.65],[-7.39,3.46],[-9.29,13.73]]
    },
    {
      ring: [[-7.39,3.46],[-5.77,3.65],[-5.74,-13.05],[-12.98,-13.18],[-13.01,3.72],[-33.12,3.72],[-33.1,-13.38],[-36.32,-13.35],[-36.7,-12.13],[-38.1,-10.31],[-40.1,-9.69],[-40.15,5.19],[-49.81,5.29],[-50.1,15.95],[-6.46,16.13],[-6.48,13.71],[-9.29,13.73]]
    },
    { ring: [[-49.81,5.29],[-49.7,15.95],[-39.44,16.05],[-39.47,13.64],[-38.06,13.62],[-38.14,5.38],[-40.15,5.19]] },
    { ring: [[-12.81,-16.19],[-33.13,-16.4],[-33.12,3.72],[-13.01,3.72]] }
  ]
};

const design = {
  ground: false,
  tone: { wall: '9c6448', wall2: 'bfae9e', trim: 'c9bca4', roof: '8d8a86', base: '8a7a6a', glass: '4a6470', door: '3a2c22' },
  mat: { wall: 'brick', wall2: 'stone_granite', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'part:0',
      h: 13.6,
      floors: 1,
      face: 'blank',
      base: { h: 1.6, color: '8a7a6a' },
      courses: false,
      cornice: 'band',
      corniceColor: 'c9bca4',
      corniceScale: 1.8,
      pilasters: { bay: 9, w: 1.1, d: 0.3, color: '9c6448' },
      roof: { type: 'flat', parapet: 1, coping: 'c9bca4' }
    },
    {
      of: 'part:1',
      h: 10,
      floors: 2,
      face: { style: 'modern', bay: 6, w: 1.6, h: 0.4 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    { of: 'part:2', h: 10, floors: 1, face: 'blank', roof: { type: 'flat', parapet: 0.4 }, y: 0.02 },
    {
      of: 'part:3',
      h: 8,
      floors: 2,
      slot: 'wall2',
      face: { style: 'modern', bay: 5, w: 2, h: 0.5 },
      roof: { type: 'flat', parapet: 0.4 }
    },
    { of: 'part:4', h: 11, floors: 2, face: 'blank', roof: { type: 'flat', parapet: 0.5 }, y: 0.02 },
    {
      of: { rect: [-23,10.8,18,9.6,0] },
      y: 8,
      h: 2.6,
      floors: 1,
      face: 'blank',
      color: 'aeb4b8',
      roof: { type: 'barrel', rise: 3.6, dir: 0, color: 'b7bec4' }
    },
    {
      of: { rect: [-27,-1,4.200000000000003,4.2,0] },
      y: 8,
      h: 3.4,
      floors: 1,
      face: { style: 'curtain', bay: 1.2 },
      color: '9fb6bc',
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-37,-6,4.200000000000003,4.199999999999999,0] },
      y: 8,
      h: 3.4,
      floors: 1,
      face: { style: 'curtain', bay: 1.2 },
      color: '9fb6bc',
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-9.6,-9,4.199999999999999,4.199999999999999,0] },
      y: 8,
      h: 3.4,
      floors: 1,
      face: { style: 'curtain', bay: 1.2 },
      color: '9fb6bc',
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-30,-9,3.4,16] },
      y: 8,
      h: 2.8,
      floors: 1,
      face: { style: 'curtain', bay: 1.2 },
      color: '8fa8b0',
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0.5,-0.25,12.6,7.5,0] },
      h: 7.4,
      floors: 1,
      face: { style: 'curtain', bay: 1.8 },
      color: '6a8088',
      roof: { type: 'flat', parapet: 0.2, coping: 'd8d4cc' },
      y: 0.02
    },
    {
      of: 'part:5',
      h: 8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: 'c9bca4',
      roof: { type: 'flat', parapet: 0.6, coping: 'c9bca4' }
    }
  ],
  parts: [
    {
      t: 'portal',
      mass: 0,
      edge: 5,
      w: 7.6,
      h: 8.6,
      d: 0.6,
      doorW: 3,
      doorH: 5.2,
      rise: 0.6,
      head: 'pointed',
      color: 'c9bca4'
    },
    { t: 'bands', mass: 0, edges: [5], ys: [10.4], h: 0.7, d: 0.12, color: 'c9bca4' },
    { t: 'turned', at: [-22,-6], slot: 'glass', color: '8fb0ba', n: 4, layers: [[8,1.8],[10.8,0.05]] },
    { t: 'turned', at: [-17,-2], slot: 'glass', color: '8fb0ba', n: 4, layers: [[8,1.8],[10.8,0.05]] }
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
