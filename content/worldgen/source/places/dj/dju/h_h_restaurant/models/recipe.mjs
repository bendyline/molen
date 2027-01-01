// H&H Restaurant: One-storey red brick diner with a white hanging sign that carries the black mushroom-hair silhouette and the name H&H Restaurant.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'h_h_restaurant',
  title: 'H&H Restaurant',
  anchor: [-83.63489612,32.83582938],
  heading: 86.424,
  description: 'One-storey red brick diner with a white hanging sign that carries the black mushroom-hair silhouette and the name H&H Restaurant.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[12.51,-11.35],[-8.14,-10.88],[-12.19,-6.36],[-9.32,-3.92],[-3.8,-3.82],[-4.27,11.73],[12.3,12.01]] }
  ],
  parts: []
};

const design = {
  front: 6,
  ground: false,
  tone: { wall: '9a5240', trim: 'e8e2d4', base: '6e4638', roof: '6b6660', glass: '2e3a40', door: '3a2a22' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 5,
      floors: 1,
      face: { style: 'modern', bay: 4, w: 1.6, h: 0.45, sillAt: 0.28, trim: 'e8e2d4' },
      faces: { "6": 'blank' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'window', edge: 6, u: 0.24, y: 0.8, w: 4.2, h: 2.1, head: 'flat' },
    { t: 'window', edge: 6, u: 0.8, y: 0.8, w: 4.2, h: 2.1, head: 'flat' },
    { t: 'door', edge: 6, u: 0.52, w: 1.5, h: 2.7, color: '4a3428' },
    { t: 'canopy', edge: 6, u: 0.52, w: 3, depth: 1, y: 3 },
    { t: 'boxes', slot: 'trim', color: 'eeede8', at: [[14.3,2.865,-6.5,3.25,2.47,0.39,0]], near: 0 },
    {
      t: 'boxes',
      slot: 'trim',
      color: '6a4a38',
      at: [[14.105,5.595,-6.5,3.9,0.104,0.104,0],[13.26,5.335,-6.5,0.065,0.286,0.065,0],[15.34,5.335,-6.5,0.065,0.286,0.065,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '17171a',
      at: [[14.3,4.516,-6.285,0.858,0.091,0.026,0],[14.3,4.607,-6.285,0.182,0.182,0.026,0],[14.3,4.75,-6.285,0.598,0.13,0.026,0],[14.3,4.88,-6.285,0.78,0.182,0.026,0],[14.3,5.062,-6.285,0.546,0.13,0.026,0],[14.3,5.192,-6.285,0.286,0.078,0.026,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2a8a5a',
      at: [[13,4.555,-6.285,0.286,0.156,0.026,0],[15.6,4.555,-6.285,0.286,0.156,0.026,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2a62b0',
      at: [[13,4.828,-6.285,0.286,0.156,0.026,0],[15.6,4.828,-6.285,0.286,0.156,0.026,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '17171a',
      at: [[14.3,4.516,-6.715,0.858,0.091,0.026,0],[14.3,4.607,-6.715,0.182,0.182,0.026,0],[14.3,4.75,-6.715,0.598,0.13,0.026,0],[14.3,4.88,-6.715,0.78,0.182,0.026,0],[14.3,5.062,-6.715,0.546,0.13,0.026,0],[14.3,5.192,-6.715,0.286,0.078,0.026,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2a8a5a',
      at: [[13,4.555,-6.715,0.286,0.156,0.026,0],[15.6,4.555,-6.715,0.286,0.156,0.026,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2a62b0',
      at: [[13,4.828,-6.715,0.286,0.156,0.026,0],[15.6,4.828,-6.715,0.286,0.156,0.026,0]]
    },
    { t: 'boxes', slot: 'trim', color: 'b8b8b2', at: [[2,5,0,2.2,0.9,1.8,0],[-2,5,5,1.4,0.6,1.4,0]], near: 1 },
    { t: 'sign', at: [14.3,-6.26], deg: 0, y: 3.7, h: 0.52, text: 'H&H', color: '17171a', w: 1.7, weight: 0.19 },
    { t: 'sign', at: [14.3,-6.26], deg: 0, y: 3.08, h: 0.4, text: 'RESTAURANT', color: '17171a', w: 3.05, weight: 0.19 },
    { t: 'sign', at: [14.3,-6.74], deg: 180, y: 3.7, h: 0.52, text: 'H&H', color: '17171a', w: 1.7, weight: 0.19 },
    {
      t: 'sign',
      at: [14.3,-6.74],
      deg: 180,
      y: 3.08,
      h: 0.4,
      text: 'RESTAURANT',
      color: '17171a',
      w: 3.05,
      weight: 0.19
    }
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
