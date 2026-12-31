// Tamsui Red Castle: Tamsui Red Castle: a red-brick hillside house of 1899 with two storeys of round-arched verandas on pale impost blocks, green balusters, and a roof terrace with a balustrade under a dark canopy.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tamsui_red_castle',
  title: 'Tamsui Red Castle',
  anchor: [121.4393923,25.1712034],
  heading: 0.476978,
  description: 'Tamsui Red Castle: a red-brick hillside house of 1899 with two storeys of round-arched verandas on pale impost blocks, green balusters, and a roof terrace with a balustrade under a dark canopy.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-5.94,10.91],[2.15,11.14],[6.17,8.05],[10.51,-8.57],[-5.93,-8.55]]}], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'a85a44', trim: 'cfc6b4', roof: '41454a', base: '7d7a72', glass: '2e3236', door: '4a2e20' },
  mat: { wall: 'brick', roof: 'metal_painted', trim: 'plaster_lime', base: 'stone_ashlar' },
  masses: [
    { of: 'plan', y: 1, h: 3.8, hidden: true },
    { of: 'plan', y: 4.8, h: 3.8, hidden: true },
    {
      of: 'plan',
      grow: -1.7,
      y: 1,
      h: 7.6,
      floors: 2,
      face: { style: 'arched', bay: 2.6, w: 1.3, h: 0.62 },
      base: false,
      roof: { type: 'none' }
    },
    {
      of: 'plan',
      grow: 0.25,
      y: 8.6,
      h: 0.45,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: 0.05,
      h: 1,
      floors: 1,
      face: 'blank',
      slot: 'base',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 0,
      edges: 'all',
      depth: 0,
      thick: 0.55,
      h: 3.8,
      bay: 2.4,
      w: 1.85,
      open: 3.2,
      head: 'round',
      color: 'a85a44',
      roof: 0
    },
    { t: 'balustrade', mass: 0, edges: 'all', kind: 'stone', y: 0, d: -0.25, color: '5f8a78' },
    { t: 'bands', mass: 0, edges: 'all', ys: [2.15], h: 0.22, out: 0.34, color: 'cfc6b4' },
    {
      t: 'arcade',
      mass: 1,
      edges: 'all',
      depth: 0,
      thick: 0.55,
      h: 3.8,
      bay: 2.4,
      w: 1.85,
      open: 3.2,
      head: 'round',
      color: 'a85a44',
      roof: 0
    },
    { t: 'balustrade', mass: 1, edges: 'all', kind: 'stone', y: 0, d: -0.25, color: '5f8a78' },
    { t: 'bands', mass: 1, edges: 'all', ys: [2.15], h: 0.22, out: 0.34, color: 'cfc6b4' },
    { t: 'balustrade', mass: 3, edges: 'all', kind: 'stone', y: 0.45, d: -0.2 },
    { t: 'column', at: [-4.4,-7], y: 9.05, h: 2.5, r: 0.09, color: '34363a' },
    { t: 'column', at: [-4.4,-0.5], y: 9.05, h: 2.5, r: 0.09, color: '34363a' },
    { t: 'column', at: [-4.4,6], y: 9.05, h: 2.5, r: 0.09, color: '34363a' },
    { t: 'column', at: [1.5,-7], y: 9.05, h: 2.5, r: 0.09, color: '34363a' },
    { t: 'column', at: [1.5,-0.5], y: 9.05, h: 2.5, r: 0.09, color: '34363a' },
    { t: 'column', at: [1.5,6], y: 9.05, h: 2.5, r: 0.09, color: '34363a' },
    { t: 'column', at: [8,-7], y: 9.05, h: 2.5, r: 0.09, color: '34363a' },
    { t: 'column', at: [5.6,-0.5], y: 9.05, h: 2.5, r: 0.09, color: '34363a' },
    { t: 'column', at: [2.6,8.4], y: 9.05, h: 2.5, r: 0.09, color: '34363a' },
    { t: 'prism', of: { rect: [1.85,-3.8,13.9,8,0] }, y: 11.55, h: 0.25, color: '34363a', slot: 'trim' },
    { t: 'prism', of: { rect: [0.25,4.55,10.7,8.7,0] }, y: 11.55, h: 0.25, color: '34363a', slot: 'trim' },
    { t: 'steps', at: [9.3,0.6], deg: -76, w: 2.6, n: 5, h: 1, out: 0.3 }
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
