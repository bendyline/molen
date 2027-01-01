// Wren Library: College library built by Christopher Wren, two storeys of yellow Ketton stone: on the river side a plain lower wall with small windows and three doorways, above it thirteen tall round-arched windows between pilasters, a balustrade and a low lead roof. The court side has open arches below, drawn here as dark arches.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wren_library',
  title: 'Wren Library',
  anchor: [0.1148944,52.2070099],
  heading: -75.964,
  description: 'College library built by Christopher Wren, two storeys of yellow Ketton stone: on the river side a plain lower wall with small windows and three doorways, above it thirteen tall round-arched windows between pilasters, a balustrade and a low lead roof. The court side has open arches below, drawn here as dark arches.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: {
    wall: 'd9b982',
    wall2: 'd8c8a2',
    trim: 'dccdaa',
    roof: 'a6a6a6',
    roof2: 'a6a6a6',
    base: 'b9a27a',
    glass: '55635f',
    door: '40372d'
  },
  mat: {
    wall: 'stone_limestone',
    wall2: 'stone_limestone',
    trim: 'stone_limestone',
    roof: 'metal_standing_seam',
    roof2: 'metal_standing_seam',
    base: 'stone_limestone'
  },
  masses: [
    {
      of: { ring: [[30.7,5.8],[30.1,-6.2],[-30.5,-5.1],[-30.1,6.3]] },
      h: 7.7,
      floors: 1,
      faces: {
        "1": {
          style: 'classical',
          n: 15,
          skip: [0,1,7,13,14],
          w: 1.45,
          h: 0.33,
          sillAt: 0.12,
          lights: [2,2],
          surround: 'lintel',
          glass: '3c3a34',
          edge: 0.4
        },
        "3": {
          style: 'arched',
          n: 15,
          skip: [0,14],
          w: 3,
          h: 0.74,
          sillAt: 0.02,
          lights: [1,1],
          surround: 'arch',
          trim: 'dccba0',
          glass: '37312a',
          frame: '37312a',
          sill: false,
          edge: 0.4
        }
      },
      face: 'blank',
      base: { h: 0.5, out: 0.1 },
      cornice: 'classical',
      corniceScale: 0.9,
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[30.6,5.7],[30,-6.1],[-30.4,-5],[-30,6.2]] },
      y: 7.7,
      h: 8.1,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', n: 1, w: 2.9, h: 0.66, sillAt: 0.16, lights: [3,5], surround: 'arch', trim: 'e0d2ac' },
      faces: {
        "1": {
          style: 'arched',
          n: 15,
          skip: [1,13],
          w: 2.55,
          h: 0.66,
          sillAt: 0.16,
          lights: [3,5],
          surround: 'arch',
          trim: 'e0d2ac',
          edge: 0.4
        },
        "3": {
          style: 'arched',
          n: 15,
          skip: [0,14],
          w: 2.55,
          h: 0.66,
          sillAt: 0.16,
          lights: [3,5],
          surround: 'arch',
          trim: 'e0d2ac',
          edge: 0.4
        }
      },
      base: false,
      cornice: 'classical',
      pilasters: { bay: 4.03, w: 0.9, d: 0.22, under: 1.5, caps: true },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0.1,57.6,8.8,1.05] },
      y: 15.8,
      h: 1.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', rise: 3.2, over: 0.1 }
    }
  ],
  parts: [
    { t: 'balustrade', near: 1, mass: 1, edges: 'all', y: 8.15, d: -0.35, color: 'dccdaa' },
    { t: 'door', mass: 0, edge: 1, x: 3.8, w: 2.2, h: 3.6, surround: 'flat', color: '3f362c' },
    { t: 'relief', near: 1, mass: 0, edge: 1, x: 1.85, y: 0, w: 0.72, h: 6.1, d: 0.42, color: 'd8c49a', slot: 'trim' },
    { t: 'relief', near: 1, mass: 0, edge: 1, x: 5.75, y: 0, w: 0.72, h: 6.1, d: 0.42, color: 'd8c49a', slot: 'trim' },
    { t: 'relief', near: 1, mass: 0, edge: 1, x: 3.8, y: 6.1, w: 5, h: 0.9, d: 0.5, color: 'd8c49a', slot: 'trim' },
    { t: 'door', mass: 0, edge: 1, x: 30.3, w: 2.2, h: 3.6, surround: 'flat', color: '3f362c' },
    { t: 'relief', near: 1, mass: 0, edge: 1, x: 28.35, y: 0, w: 0.72, h: 6.1, d: 0.42, color: 'd8c49a', slot: 'trim' },
    { t: 'relief', near: 1, mass: 0, edge: 1, x: 32.25, y: 0, w: 0.72, h: 6.1, d: 0.42, color: 'd8c49a', slot: 'trim' },
    { t: 'relief', near: 1, mass: 0, edge: 1, x: 30.3, y: 6.1, w: 5, h: 0.9, d: 0.5, color: 'd8c49a', slot: 'trim' },
    { t: 'door', mass: 0, edge: 1, x: 56.8, w: 2.2, h: 3.6, surround: 'flat', color: '3f362c' },
    { t: 'relief', near: 1, mass: 0, edge: 1, x: 54.85, y: 0, w: 0.72, h: 6.1, d: 0.42, color: 'd8c49a', slot: 'trim' },
    { t: 'relief', near: 1, mass: 0, edge: 1, x: 58.75, y: 0, w: 0.72, h: 6.1, d: 0.42, color: 'd8c49a', slot: 'trim' },
    { t: 'relief', near: 1, mass: 0, edge: 1, x: 56.8, y: 6.1, w: 5, h: 0.9, d: 0.5, color: 'd8c49a', slot: 'trim' },
    {
      t: 'rock',
      near: 2,
      at: [-6,5.7],
      y: 17,
      w: 0.8,
      d: 0.7,
      h: 2.1,
      rough: 0.08,
      seed: 4,
      slot: 'trim',
      color: 'e0d6bd',
      shape: [[0,1],[0.5,0.9],[0.8,0.75],[0.85,0.45],[1,0.4]]
    },
    {
      t: 'rock',
      near: 2,
      at: [-2,5.7],
      y: 17,
      w: 0.8,
      d: 0.7,
      h: 2.1,
      rough: 0.08,
      seed: 4,
      slot: 'trim',
      color: 'e0d6bd',
      shape: [[0,1],[0.5,0.9],[0.8,0.75],[0.85,0.45],[1,0.4]]
    },
    {
      t: 'rock',
      near: 2,
      at: [2,5.7],
      y: 17,
      w: 0.8,
      d: 0.7,
      h: 2.1,
      rough: 0.08,
      seed: 4,
      slot: 'trim',
      color: 'e0d6bd',
      shape: [[0,1],[0.5,0.9],[0.8,0.75],[0.85,0.45],[1,0.4]]
    },
    {
      t: 'rock',
      near: 2,
      at: [6,5.7],
      y: 17,
      w: 0.8,
      d: 0.7,
      h: 2.1,
      rough: 0.08,
      seed: 4,
      slot: 'trim',
      color: 'e0d6bd',
      shape: [[0,1],[0.5,0.9],[0.8,0.75],[0.85,0.45],[1,0.4]]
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
