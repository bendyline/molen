// Government Street Presbyterian Church: A Greek Revival church of the 1830s in downtown Mobile, all in white. Two tall Ionic columns stand in an open recess in the middle of the temple front, between plain walls with flat pilasters, under one wide pediment.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'government_street_presbyterian_church',
  title: 'Government Street Presbyterian Church',
  anchor: [-88.0444658,30.6894842],
  heading: 0.352965,
  description: 'A Greek Revival church of the 1830s in downtown Mobile, all in white. Two tall Ionic columns stand in an open recess in the middle of the temple front, between plain walls with flat pilasters, under one wide pediment.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'f1f1ef', trim: 'f5f5f3', roof: '7d8184', base: 'e2e2de', glass: '39434b', door: 'dcdcd8', wall2: 'd9d3c6' },
  mat: { wall: 'stucco', wall2: 'stucco', trim: 'stucco', roof: 'metal_standing_seam', base: 'stucco' },
  masses: [
    {
      of: { rect: [2.3999999999999995,7.699999999999999,21.6,31.4,0] },
      h: 11.2,
      floors: 1,
      face: { style: 'classical', bay: 5.2, w: 1.7, h: 5.8, sillAt: 0.33, lights: [3,6], surround: 'flat' },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 2.6, out: 0.15 },
      pilasters: { bay: 5.2, w: 1, d: 0.2, y: 2.6, edges: [1,3], under: 0 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-5.25,25.15,6.300000000000001,4.300000000000001,0] },
      h: 11.2,
      floors: 1,
      face: 'blank',
      base: { h: 2.6, out: 0.15 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [10.05,25.15,6.299999999999999,4.300000000000001,0] },
      h: 11.2,
      floors: 1,
      face: 'blank',
      base: { h: 2.6, out: 0.15 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [2.4,25.25,9.399999999999999,4.100000000000001,0] },
      h: 2.6,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: 'b9b6ae' }
    },
    {
      of: { rect: [2.3999999999999995,9.65,21.6,35.3,0] },
      grow: 0.08,
      y: 11.2,
      h: 2.7,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      cornice: 'classical',
      corniceScale: 0.9,
      dentils: 0.62,
      roof: {
        type: 'gable',
        dir: 90,
        rise: 2.7,
        over: 0.35,
        verge: 'board',
        maxGable: 26,
        gableColor: 'f1f1ef',
        gableSlot: 'wall'
      }
    },
    {
      of: { ring: [[-14.9,3],[19.2,3],[19.3,-23.3],[17.1,-23.5],[-14.9,-22.7]] },
      h: 8.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.6, w: 1.2, h: 0.54, lights: [2,3], surround: 'flat' },
      base: { h: 0.8 },
      courses: true,
      cornice: 'classical',
      corniceScale: 0.6,
      roof: { type: 'flat', parapet: 0.9 }
    }
  ],
  parts: [
    { t: 'relief', mass: 1, edge: 0, x: 0.7000000000000002, w: 1.1, y: 2.6, h: 8.55, d: 0.24, color: 'eeeeec' },
    { t: 'relief', mass: 1, edge: 0, x: 3.45, w: 1.1, y: 2.6, h: 8.55, d: 0.24, color: 'eeeeec' },
    { t: 'relief', mass: 1, edge: 0, x: 5.65, w: 1.1, y: 2.6, h: 8.55, d: 0.24, color: 'eeeeec' },
    { t: 'relief', mass: 2, edge: 0, x: 0.6499999999999995, w: 1.1, y: 2.6, h: 8.55, d: 0.24, color: 'eeeeec' },
    { t: 'relief', mass: 2, edge: 0, x: 2.8499999999999996, w: 1.1, y: 2.6, h: 8.55, d: 0.24, color: 'eeeeec' },
    { t: 'relief', mass: 2, edge: 0, x: 5.6, w: 1.1, y: 2.6, h: 8.55, d: 0.24, color: 'eeeeec' },
    { t: 'relief', mass: 1, edge: 0, x: 3.45, w: 1.36, y: 2.6, h: 0.4, d: 0.32, color: 'eeeeec' },
    { t: 'relief', mass: 1, edge: 0, x: 3.45, w: 1.36, y: 10.75, h: 0.42, d: 0.32, color: 'eeeeec' },
    { t: 'relief', mass: 1, edge: 0, x: 5.65, w: 1.36, y: 2.6, h: 0.4, d: 0.32, color: 'eeeeec' },
    { t: 'relief', mass: 1, edge: 0, x: 5.65, w: 1.36, y: 10.75, h: 0.42, d: 0.32, color: 'eeeeec' },
    { t: 'relief', mass: 1, edge: 0, x: 0.7000000000000002, w: 1.36, y: 2.6, h: 0.4, d: 0.32, color: 'eeeeec' },
    { t: 'relief', mass: 1, edge: 0, x: 0.7000000000000002, w: 1.36, y: 10.75, h: 0.42, d: 0.32, color: 'eeeeec' },
    { t: 'relief', mass: 2, edge: 0, x: 0.6499999999999995, w: 1.36, y: 2.6, h: 0.4, d: 0.32, color: 'eeeeec' },
    { t: 'relief', mass: 2, edge: 0, x: 0.6499999999999995, w: 1.36, y: 10.75, h: 0.42, d: 0.32, color: 'eeeeec' },
    { t: 'relief', mass: 2, edge: 0, x: 2.8499999999999996, w: 1.36, y: 2.6, h: 0.4, d: 0.32, color: 'eeeeec' },
    { t: 'relief', mass: 2, edge: 0, x: 2.8499999999999996, w: 1.36, y: 10.75, h: 0.42, d: 0.32, color: 'eeeeec' },
    { t: 'relief', mass: 2, edge: 0, x: 5.6, w: 1.36, y: 2.6, h: 0.4, d: 0.32, color: 'eeeeec' },
    { t: 'relief', mass: 2, edge: 0, x: 5.6, w: 1.36, y: 10.75, h: 0.42, d: 0.32, color: 'eeeeec' },
    { t: 'column', at: [0.85,26.6], y: 2.6, h: 8.6, r: 0.52, order: 'ionic' },
    { t: 'column', at: [3.95,26.6], y: 2.6, h: 8.6, r: 0.52, order: 'ionic' },
    { t: 'door', mass: 0, edge: 0, x: 10.8, y: 2.6, w: 2.4, h: 5, surround: 'flat', lights: [2,1] },
    { t: 'relief', mass: 0, edge: 0, x: 10.8, w: 3.6, y: 8, h: 0.4, d: 0.4, color: 'eeeeec' },
    { t: 'steps', mass: 3, edge: 0, n: 14, w: 8, h: 2.6, out: 0.3, going: 0.3, sides: false, color: 'b5b2aa' },
    { t: 'boxes', slot: 'base', color: 'd6d6d2', at: [[-2.5,0,28.6,0.9,2.3,2.4],[7.3,0,28.6,0.9,2.3,2.4]] },
    {
      t: 'rods',
      color: '2c3033',
      lines: [
        [[-0.2,3.5,27.4],[-0.2,0.95,31.6],0.04],
        [[-0.2,2.6,27.4],[-0.2,3.5,27.4],0.04],
        [[-0.2,0,31.6],[-0.2,0.95,31.6],0.04],
        [[5,3.5,27.4],[5,0.95,31.6],0.04],
        [[5,2.6,27.4],[5,3.5,27.4],0.04],
        [[5,0,31.6],[5,0.95,31.6],0.04]
      ]
    },
    { t: 'chimneys', at: [[16,-20,11,1,1]], pots: 0 }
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
