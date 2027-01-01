// Fort Mason: A Fort Mason pier shed in San Francisco: a very long cream warehouse with a low gable roof and a stepped pediment front with red-framed window bays and tall red doors.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_mason',
  title: 'Fort Mason',
  anchor: [-122.430223,37.80835964],
  heading: 80.90972308,
  description: 'A Fort Mason pier shed in San Francisco: a very long cream warehouse with a low gable roof and a stepped pediment front with red-framed window bays and tall red doors.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-88.28,-17.34],[-87.86,17.37],[87.98,17.31],[88.3,-17.52]]}], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'd9d2bc', trim: 'cfc8b2', roof: '75726c', base: '9b968a', glass: '45525c', door: '8c3a32' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam', trim: 'plaster_lime', base: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      h: 10.4,
      floors: [5,5.4],
      face: {
        style: 'modern',
        bay: 5.2,
        w: 3.2,
        h: 0.42,
        sillAt: 0.3,
        lights: [4,3],
        trim: '8c3a32',
        frame: '8c3a32',
        surround: 'none',
        rows: { "0": { h: 0.45, sillAt: 0.3 } }
      },
      faces: { "2": 'blank' },
      base: { h: 0.4 },
      cornice: 'band',
      roof: { type: 'gable', dir: 0, pitch: 13, over: 0.2, verge: 'none' }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 2,
      shape: [[0,1],[0.16,0.98],[0.17,0.84],[0.78,0.38],[0.8,0.22],[1,0.2]],
      w: 34.6,
      h: 6.2,
      thick: 0.6,
      color: 'd9d2bc'
    },
    { t: 'relief', mass: 0, edge: 2, x: 3.950000000000001, y: 0, w: 4.6, h: 5.2, d: 0.14, color: '8c3a32', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 2, x: 3.950000000000001, y: 0, w: 3.6, h: 4.4, d: 0.2, color: '3c4248', slot: 'trim' },
    {
      t: 'relief',
      mass: 0,
      edge: 2,
      x: 3.950000000000001,
      y: 6.3,
      w: 5,
      h: 2.63,
      d: 0.14,
      color: '8c3a32',
      slot: 'trim'
    },
    {
      t: 'relief',
      mass: 0,
      edge: 2,
      x: 3.950000000000001,
      y: 6.55,
      w: 4.5,
      h: 2.13,
      d: 0.2,
      color: '46525c',
      slot: 'trim'
    },
    {
      t: 'relief',
      mass: 0,
      edge: 2,
      x: 10.650000000000002,
      y: 0,
      w: 4.6,
      h: 5.2,
      d: 0.14,
      color: '8c3a32',
      slot: 'trim'
    },
    { t: 'relief', mass: 0, edge: 2, x: 10.650000000000002, y: 0, w: 3.6, h: 4.4, d: 0.2, color: '3c4248', slot: 'trim' },
    {
      t: 'relief',
      mass: 0,
      edge: 2,
      x: 10.650000000000002,
      y: 6.3,
      w: 5,
      h: 2.965,
      d: 0.14,
      color: '8c3a32',
      slot: 'trim'
    },
    {
      t: 'relief',
      mass: 0,
      edge: 2,
      x: 10.650000000000002,
      y: 6.55,
      w: 4.5,
      h: 2.465,
      d: 0.2,
      color: '46525c',
      slot: 'trim'
    },
    { t: 'relief', mass: 0, edge: 2, x: 17.35, y: 0, w: 4.6, h: 5.2, d: 0.14, color: '8c3a32', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 2, x: 17.35, y: 0, w: 3.6, h: 4.4, d: 0.2, color: '3c4248', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 2, x: 17.35, y: 6.3, w: 5, h: 3.3, d: 0.14, color: '8c3a32', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 2, x: 17.35, y: 6.55, w: 4.5, h: 2.8, d: 0.2, color: '46525c', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 2, x: 24.05, y: 0, w: 4.6, h: 5.2, d: 0.14, color: '8c3a32', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 2, x: 24.05, y: 0, w: 3.6, h: 4.4, d: 0.2, color: '3c4248', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 2, x: 24.05, y: 6.3, w: 5, h: 2.965, d: 0.14, color: '8c3a32', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 2, x: 24.05, y: 6.55, w: 4.5, h: 2.465, d: 0.2, color: '46525c', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 2, x: 30.75, y: 0, w: 4.6, h: 5.2, d: 0.14, color: '8c3a32', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 2, x: 30.75, y: 0, w: 3.6, h: 4.4, d: 0.2, color: '3c4248', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 2, x: 30.75, y: 6.3, w: 5, h: 2.63, d: 0.14, color: '8c3a32', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 2, x: 30.75, y: 6.55, w: 4.5, h: 2.13, d: 0.2, color: '46525c', slot: 'trim' },
    {
      t: 'relief',
      near: 2,
      mass: 0,
      edge: 2,
      x: 2.850000000000001,
      y: 6.55,
      w: 0.12,
      h: 2.6,
      d: 0.26,
      color: '8c3a32',
      slot: 'trim'
    },
    {
      t: 'relief',
      near: 2,
      mass: 0,
      edge: 2,
      x: 3.950000000000001,
      y: 6.55,
      w: 0.12,
      h: 2.6,
      d: 0.26,
      color: '8c3a32',
      slot: 'trim'
    },
    {
      t: 'relief',
      near: 2,
      mass: 0,
      edge: 2,
      x: 5.050000000000001,
      y: 6.55,
      w: 0.12,
      h: 2.6,
      d: 0.26,
      color: '8c3a32',
      slot: 'trim'
    },
    {
      t: 'relief',
      near: 2,
      mass: 0,
      edge: 2,
      x: 9.550000000000002,
      y: 6.55,
      w: 0.12,
      h: 2.6,
      d: 0.26,
      color: '8c3a32',
      slot: 'trim'
    },
    {
      t: 'relief',
      near: 2,
      mass: 0,
      edge: 2,
      x: 10.650000000000002,
      y: 6.55,
      w: 0.12,
      h: 2.6,
      d: 0.26,
      color: '8c3a32',
      slot: 'trim'
    },
    {
      t: 'relief',
      near: 2,
      mass: 0,
      edge: 2,
      x: 11.750000000000002,
      y: 6.55,
      w: 0.12,
      h: 2.6,
      d: 0.26,
      color: '8c3a32',
      slot: 'trim'
    },
    {
      t: 'relief',
      near: 2,
      mass: 0,
      edge: 2,
      x: 16.25,
      y: 6.55,
      w: 0.12,
      h: 2.6,
      d: 0.26,
      color: '8c3a32',
      slot: 'trim'
    },
    {
      t: 'relief',
      near: 2,
      mass: 0,
      edge: 2,
      x: 17.35,
      y: 6.55,
      w: 0.12,
      h: 2.6,
      d: 0.26,
      color: '8c3a32',
      slot: 'trim'
    },
    {
      t: 'relief',
      near: 2,
      mass: 0,
      edge: 2,
      x: 18.450000000000003,
      y: 6.55,
      w: 0.12,
      h: 2.6,
      d: 0.26,
      color: '8c3a32',
      slot: 'trim'
    },
    {
      t: 'relief',
      near: 2,
      mass: 0,
      edge: 2,
      x: 22.95,
      y: 6.55,
      w: 0.12,
      h: 2.6,
      d: 0.26,
      color: '8c3a32',
      slot: 'trim'
    },
    {
      t: 'relief',
      near: 2,
      mass: 0,
      edge: 2,
      x: 24.05,
      y: 6.55,
      w: 0.12,
      h: 2.6,
      d: 0.26,
      color: '8c3a32',
      slot: 'trim'
    },
    {
      t: 'relief',
      near: 2,
      mass: 0,
      edge: 2,
      x: 25.150000000000002,
      y: 6.55,
      w: 0.12,
      h: 2.6,
      d: 0.26,
      color: '8c3a32',
      slot: 'trim'
    },
    {
      t: 'relief',
      near: 2,
      mass: 0,
      edge: 2,
      x: 29.65,
      y: 6.55,
      w: 0.12,
      h: 2.6,
      d: 0.26,
      color: '8c3a32',
      slot: 'trim'
    },
    {
      t: 'relief',
      near: 2,
      mass: 0,
      edge: 2,
      x: 30.75,
      y: 6.55,
      w: 0.12,
      h: 2.6,
      d: 0.26,
      color: '8c3a32',
      slot: 'trim'
    },
    {
      t: 'relief',
      near: 2,
      mass: 0,
      edge: 2,
      x: 31.85,
      y: 6.55,
      w: 0.12,
      h: 2.6,
      d: 0.26,
      color: '8c3a32',
      slot: 'trim'
    },
    { t: 'relief', mass: 0, edge: 2, x: 17.35, y: 12.2, w: 3.4, h: 1.6, d: 0.7, color: '8a867a', slot: 'trim' },
    { t: 'flag', at: [89.5,13], h: 17 }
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
