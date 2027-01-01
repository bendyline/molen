// St. James Church (Accomac, Virginia): St. James Episcopal Church in Accomac: a small white Greek Revival church with four square piers carrying a broad pediment, and a square open belfry with a short spire above the front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_james_church_accomac_virginia',
  title: 'St. James Church (Accomac, Virginia)',
  anchor: [-75.67236941,37.71748251],
  heading: 61.92751306,
  description: 'St. James Episcopal Church in Accomac: a small white Greek Revival church with four square piers carrying a broad pediment, and a square open belfry with a short spire above the front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  deg: -2,
  tone: { wall: 'e4e0d6', trim: 'efece4', roof: '6a6d70', base: '8a5446', door: 'd8d4ca', glass: '3a4046' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam', base: 'brick' },
  masses: [
    {
      of: { rect: [-0.1,-1.7,11.6,13.8,-2] },
      h: 5.6,
      floors: 1,
      face: { style: 'classical', bay: 3.6, w: 1.3, h: 0.66, sillAt: 0.18, surround: 'flat' },
      faces: { "0": 'blank' },
      base: { h: 0.7, out: 0.1, color: '8a5446' },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,11.9,17.4,-2] },
      y: 5.6,
      h: 0.8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'classical',
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.45, gableColor: 'e4e0d6' }
    },
    {
      of: { rect: [0.25,5.6,3.3,3.3,-2] },
      y: 7.6,
      h: 4.6,
      floors: 1,
      base: false,
      face: { style: 'arched', bay: 3, w: 1.1, h: 0.55, sillAt: 0.3, glass: '1e2024' },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0.25,5.6,2.5,2.5,-2] },
      y: 12.2,
      h: 1.1,
      floors: 1,
      base: false,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'spire', rise: 4.2 }
    }
  ],
  parts: [
    { t: 'box', at: [-4.85,0.7,7.747000000000001], size: [0.62,4.9,0.62], color: 'eeeae2' },
    { t: 'box', at: [-1.65,0.7,7.843], size: [0.62,4.9,0.62], color: 'eeeae2' },
    { t: 'box', at: [2.15,0.7,7.957000000000001], size: [0.62,4.9,0.62], color: 'eeeae2' },
    { t: 'box', at: [5.35,0.7,8.053], size: [0.62,4.9,0.62], color: 'eeeae2' },
    { t: 'box', at: [0.28,0,7.05], size: [11.6,0.7,3.2], color: '8a5446' },
    { t: 'door', mass: 0, edge: 0, x: 3.6, w: 1.3, h: 2.9, y: 0.7 },
    { t: 'door', mass: 0, edge: 0, x: 8, w: 1.3, h: 2.9, y: 0.7 },
    { t: 'window', mass: 0, edge: 0, y: 4, w: 1.2, h: 0.9, head: 'round' },
    { t: 'steps', at: [0.3,9.1], deg: -2, w: 5, h: 0.7, n: 4, out: 0.2, color: '8a5446' },
    {
      t: 'box',
      at: [0.25,17.4,5.6],
      size: [0.11200000000000002,1.2000000000000002,0.11200000000000002],
      color: '55585a',
      near: 1
    },
    {
      t: 'box',
      at: [0.25,18.119999999999997,5.6],
      size: [0.6400000000000001,0.11200000000000002,0.15200000000000002],
      color: '55585a',
      near: 1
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
