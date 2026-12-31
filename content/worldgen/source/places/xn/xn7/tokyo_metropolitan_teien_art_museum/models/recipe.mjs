// Tokyo Metropolitan Teien Art Museum: The Tokyo Metropolitan Teien Art Museum, the 1933 Art Deco residence of Prince Asaka: a cream flat-roofed house facing a lawn, with a square-columned loggia, a rounded glazed bay, tall windows and a raised roof room with a thin projecting slab.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tokyo_metropolitan_teien_art_museum',
  title: 'Tokyo Metropolitan Teien Art Museum',
  anchor: [139.71902773,35.63687553],
  heading: 0,
  description: 'The Tokyo Metropolitan Teien Art Museum, the 1933 Art Deco residence of Prince Asaka: a cream flat-roofed house facing a lawn, with a square-columned loggia, a rounded glazed bay, tall windows and a raised roof room with a thin projecting slab.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'ded6c3', trim: 'ebe5d6', roof: '8f8c84', base: 'b4ad9d', glass: '303b43', door: '3e332a' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: { rect: [24,-4.5,42,33,0] },
      h: 10.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.8, w: 1.4, h: 0.62, sillAt: 0.2, lights: [2,3], frame: '5b584f' },
      base: { h: 0.7, out: 0.1 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7, coping: true }
    },
    {
      of: { rect: [30,14.6,18,5.4,0] },
      y: 5.2,
      h: 5.4,
      face: { style: 'modern', bay: 2.6, w: 2, h: 0.68, sillAt: 0.14 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { apse: [13,13.4,5.2,90,12,2] },
      y: 0.02,
      h: 8.4,
      floors: 2,
      face: { style: 'georgian', bay: 1.7, w: 1.2, h: 0.7, sillAt: 0.14, lights: [2,3], frame: '5b584f', edge: 0.1 },
      base: { h: 0.7, out: 0.1 },
      courses: [1],
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [39.6,16.4,10,11.4,0] },
      y: 0.02,
      h: 13.6,
      floors: 3,
      face: { style: 'georgian', bay: 3.2, w: 1.2, h: 0.55, sillAt: 0.24, frame: '5b584f' },
      base: { h: 0.7, out: 0.1 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [39.6,16.4,7.6,8.6,0] },
      y: 13.6,
      h: 2.4,
      face: { style: 'ribbon', h: 0.55 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [39.2,16.6,11.4,12.4,0] },
      y: 16,
      h: 0.4,
      slot: 'trim',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-17.5,-10.5,41,19,-5] },
      h: 4.6,
      floors: 1,
      face: { style: 'georgian', bay: 4, w: 1.6, h: 0.6 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-32.4,4.5,27,16,-7] },
      h: 3.6,
      floors: 1,
      face: { style: 'ribbon', h: 0.6, sillAt: 0.15 },
      base: false,
      cornice: 'modern',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'box', at: [21.6,2.6,17], size: [0.55,5.2,0.55], color: 'ebe5d6' },
    { t: 'box', at: [24.400000000000002,2.6,17], size: [0.55,5.2,0.55], color: 'ebe5d6' },
    { t: 'box', at: [27.200000000000003,2.6,17], size: [0.55,5.2,0.55], color: 'ebe5d6' },
    { t: 'box', at: [30,2.6,17], size: [0.55,5.2,0.55], color: 'ebe5d6' },
    { t: 'box', at: [32.8,2.6,17], size: [0.55,5.2,0.55], color: 'ebe5d6' },
    { t: 'box', at: [35.6,2.6,17], size: [0.55,5.2,0.55], color: 'ebe5d6' },
    { t: 'box', at: [38.4,2.6,17], size: [0.55,5.2,0.55], color: 'ebe5d6' },
    { t: 'box', at: [30,5.25,14.8], size: [18.8,0.5,6], color: 'ebe5d6' },
    { t: 'box', at: [30,0.25,16], size: [18,0.5,7.6], color: 'b4ad9d' },
    { t: 'door', mass: 0, edge: 0, x: 18, w: 1.6, h: 3.6 },
    { t: 'door', mass: 0, edge: 0, x: 21, w: 1.6, h: 3.6 },
    { t: 'door', mass: 0, edge: 0, x: 24, w: 1.6, h: 3.6 },
    { t: 'door', mass: 0, edge: 0, x: 27, w: 1.6, h: 3.6 },
    { t: 'door', mass: 0, edge: 0, x: 30, w: 1.6, h: 3.6 },
    { t: 'balustrade', mass: 1, edges: [0], y: 5.95, h: 0.8 }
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
