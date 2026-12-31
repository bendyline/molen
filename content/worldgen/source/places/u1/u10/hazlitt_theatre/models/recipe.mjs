// Hazlitt Theatre: Theatre in the former corn exchange and market building of Maidstone: a long white building with a round-arched arcade on stout columns along Market Buildings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hazlitt_theatre',
  title: 'Hazlitt Theatre',
  anchor: [0.5215233,51.2746154],
  heading: 0.352783,
  description: 'Theatre in the former corn exchange and market building of Maidstone: a long white building with a round-arched arcade on stout columns along Market Buildings.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-6.13,12.88],[6.23,12.84],[6.31,-12.81],[-6.22,-12.84]]}], parts: [] };

const design = {
  front: 3,
  tone: { wall: 'ece8de', roof: '6a6e74', trim: 'f4f1ea', base: '4a4e55', glass: '39434b', door: '3b3a3c', metal: '2c2d30' },
  mat: { wall: 'stucco', roof: 'slate', trim: 'plaster_lime', base: 'stucco' },
  masses: [
    { of: 'plan', h: 8.2, hidden: true },
    {
      of: { ring: [[-6.2,12.8],[6.2,12.8],[6.3,-12.8],[-6.2,-12.8]] },
      y: 5.2,
      h: 3,
      floors: 1,
      face: { style: 'classical', bay: 3.2, w: 0.7, h: 0.36, sillAt: 0.4, head: 'round', surround: 'none', lights: [1,2] },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 27, over: 0.6 }
    },
    {
      of: { rect: [1.6500000000000001,0,9.1,25.5,0] },
      h: 5.3,
      floors: 1,
      face: { style: 'classical', bay: 4.2, w: 1.5, h: 0.46, head: 'flat', surround: 'flat' },
      faces: { "3": { style: 'shop', bay: 3.6, w: 2.8, h: 0.62 } },
      base: { h: 0.5, out: 0.05 },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-4.5,-12.075,3.4000000000000004,1.3499999999999996,0] },
      h: 5.3,
      floors: 1,
      face: 'blank',
      base: { h: 0.9, out: 0.05 },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-5.75,3.8,0.9000000000000004,1.4,0] },
      h: 5.3,
      floors: 1,
      face: 'blank',
      base: { h: 0.9, out: 0.05 },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-4.5,12.325,3.4000000000000004,0.8499999999999996,0] },
      h: 5.3,
      floors: 1,
      face: 'blank',
      base: { h: 0.9, out: 0.05 },
      cornice: 'none',
      roof: { type: 'none' }
    },
    { of: { rect: [-4.575,-4.15,3.1500000000000004,14.5,0] }, h: 5.3, hidden: true },
    { of: { rect: [-4.575,8.2,3.1500000000000004,7.4,0] }, h: 5.3, hidden: true }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 6,
      edge: 3,
      depth: 0,
      thick: 0.8,
      h: 5.3,
      n: 7,
      w: 1.66,
      open: 3.75,
      roof: 0,
      trim: 'f4f1ea',
      keystone: false
    },
    {
      t: 'arcade',
      mass: 7,
      edge: 3,
      depth: 0,
      thick: 0.8,
      h: 5.3,
      n: 3,
      w: 2.04,
      open: 4.4,
      roof: 0,
      trim: 'f4f1ea',
      keystone: false
    },
    { t: 'column', at: [-5.98,1.0285714285714285], h: 2.95, r: 0.25, order: 'doric' },
    { t: 'column', at: [-5.98,-1.0428571428571431], h: 2.95, r: 0.25, order: 'doric' },
    { t: 'column', at: [-5.98,-3.114285714285715], h: 2.95, r: 0.25, order: 'doric' },
    { t: 'column', at: [-5.98,-5.185714285714287], h: 2.95, r: 0.25, order: 'doric' },
    { t: 'column', at: [-5.98,-7.257142857142858], h: 2.95, r: 0.25, order: 'doric' },
    { t: 'column', at: [-5.98,-9.328571428571431], h: 2.95, r: 0.25, order: 'doric' },
    { t: 'column', at: [-5.98,6.966666666666667], h: 3.4, r: 0.28, order: 'doric' },
    { t: 'column', at: [-5.98,9.433333333333334], h: 3.4, r: 0.28, order: 'doric' },
    {
      t: 'turned',
      at: [-5.98,1.0285714285714285],
      slot: 'base',
      color: '4a4e55',
      layers: [[0,0.34],[0.62,0.34],[0.72,0.28]],
      n: 12
    },
    {
      t: 'turned',
      at: [-5.98,-1.0428571428571431],
      slot: 'base',
      color: '4a4e55',
      layers: [[0,0.34],[0.62,0.34],[0.72,0.28]],
      n: 12
    },
    {
      t: 'turned',
      at: [-5.98,-3.114285714285715],
      slot: 'base',
      color: '4a4e55',
      layers: [[0,0.34],[0.62,0.34],[0.72,0.28]],
      n: 12
    },
    {
      t: 'turned',
      at: [-5.98,-5.185714285714287],
      slot: 'base',
      color: '4a4e55',
      layers: [[0,0.34],[0.62,0.34],[0.72,0.28]],
      n: 12
    },
    {
      t: 'turned',
      at: [-5.98,-7.257142857142858],
      slot: 'base',
      color: '4a4e55',
      layers: [[0,0.34],[0.62,0.34],[0.72,0.28]],
      n: 12
    },
    {
      t: 'turned',
      at: [-5.98,-9.328571428571431],
      slot: 'base',
      color: '4a4e55',
      layers: [[0,0.34],[0.62,0.34],[0.72,0.28]],
      n: 12
    },
    {
      t: 'turned',
      at: [-5.98,6.966666666666667],
      slot: 'base',
      color: '4a4e55',
      layers: [[0,0.38],[0.62,0.38],[0.72,0.31]],
      n: 12
    },
    {
      t: 'turned',
      at: [-5.98,9.433333333333334],
      slot: 'base',
      color: '4a4e55',
      layers: [[0,0.38],[0.62,0.38],[0.72,0.31]],
      n: 12
    },
    { t: 'bands', mass: 1, ys: [0.05], h: 0.28, out: 0.12, color: 'f4f1ea' },
    { t: 'rods', color: '2c2d30', lines: [[[-6.2,7,2.2],[-7.5,7,2.2],0.05],[[-6.2,6,2.2],[-7.4,6.9,2.2],0.04]] },
    { t: 'box', at: [-7.1,5.75,2.2], size: [0.7,1.1,0.08], slot: 'glass' },
    { t: 'rods', color: '2c2d30', lines: [[[-6.2,7,-6.6],[-7.5,7,-6.6],0.05],[[-6.2,6,-6.6],[-7.4,6.9,-6.6],0.04]] },
    { t: 'box', at: [-7.1,5.75,-6.6], size: [0.7,1.1,0.08], slot: 'glass' },
    { t: 'door', mass: 2, edge: 2, u: 0.32, w: 2.2, h: 3.4, head: 'round', surround: 'arch', color: '3b3a3c' },
    { t: 'front', mass: 1, edge: 2, w: 9.4, h: 2.3, shape: 'triangle', thick: 0.5 }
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
