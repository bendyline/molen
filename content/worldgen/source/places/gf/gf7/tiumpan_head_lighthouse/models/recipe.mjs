// Tiumpan Head Lighthouse: Tiumpan Head Lighthouse on the Isle of Lewis: a white round tower with an ochre-banded gallery and black domed lantern, single-storey white keepers’ houses with ochre window surrounds and tall chimneys, and white yard walls with gate piers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tiumpan_head_lighthouse',
  title: 'Tiumpan Head Lighthouse',
  anchor: [-6.13878167,58.2608762],
  heading: -27,
  description: 'Tiumpan Head Lighthouse on the Isle of Lewis: a white round tower with an ochre-banded gallery and black domed lantern, single-storey white keepers’ houses with ochre window surrounds and tall chimneys, and white yard walls with gate piers.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -28.8,
    z: -29.2,
    step: 6,
    nx: 8,
    h: [6.9,5.9,4.9,3.6,2.2,0.7,-0.5,-1.5,6.8,5.8,4.6,3.3,1.9,0.5,-0.6,-1.6,6.7,5.6,4.3,3.1,1.7,0.4,-0.7,-1.7,6.6,5.3,4.1,2.8,1.5,0.2,-0.9,-1.9,6.4,5.2,3.9,2.6,1.3,0,-1.1,-2.1,6.3,5,3.6,2.3,1,-0.2,-1.3,-2.2,6,4.7,3.4,2.1,0.8,-0.4,-1.6,-2.2,5.7,4.4,3.1,1.8,0.5,-0.7,-1.6,-2.2,5.4,4.1,2.8,1.4,0.3,-0.9,-1.6,-2]
  }
};

const design = {
  tone: { wall: 'f2f0e9', trim: 'eceae2', roof: '7c8084', base: 'd8d4c8', glass: '39454d', door: '4a5a52', wall2: 'c6933c' },
  mat: { wall: 'stucco', wall2: 'stucco', trim: 'stucco', roof: 'slate', base: 'stucco' },
  masses: [
    {
      of: { ring: [[-2.4,-2.9],[2.8,-2.9],[2.8,-22.2],[-2.6,-22.1]] },
      h: 4.2,
      floors: 1,
      face: { style: 'cottage', bay: 3.2, w: 0.95, h: 0.45, lights: [2,2], surround: 'flat', trim: 'c6933c' },
      base: { h: 0.35 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.55, coping: 'c6933c' }
    },
    {
      of: { ring: [[-24.5,-13.5],[-24.4,-2.7],[-4.6,-2.8],[-4.7,-13.6]] },
      h: 3.4,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'c6933c' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 17, over: 0.25 }
    },
    {
      of: { rect: [-3.6,-6,2.4,5,0] },
      h: 3.2,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3, coping: 'c6933c' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0.3,0],
      h: 12.2,
      r: 3.1,
      top: 2.25,
      curve: 0.2,
      color: 'f4f2ec',
      door: { deg: 270, w: 1.1, h: 2.3, color: '4a5a52' },
      windows: { n: 2, deg: 270, from: 4.6, to: 8.6, w: 0.55, h: 1, frame: 'c6933c' },
      gallery: { out: 0.75, style: 'corbel', color: 'c6933c' },
      watch: { r: 1.85, h: 1.5, out: 0.4, color: 'c6933c' },
      lantern: { r: 1.55, h: 2, sill: 0.35, n: 14, color: '1f2226', roof: '1f2226', top: 'dome', rise: 1.25, rod: 0.8 }
    },
    {
      t: 'turned',
      at: [0.3,0],
      n: 24,
      slot: 'trim',
      color: 'c6933c',
      layers: [[10.1,2.47],[10.12,2.62],[10.379999999999999,2.62],[10.399999999999999,2.47]]
    },
    {
      t: 'chimneys',
      at: [[0,-6.5,6.9,0.8,0.8,0],[0,-13,6.9,0.8,0.8,0],[0,-20.5,6.9,0.8,0.8,0],[-10,-8,6.6,1.3,0.8,0],[-19,-8,6.6,1.3,0.8,0]],
      color: 'f2f0e9',
      potColor: 'c6933c'
    },
    { t: 'door', mass: 0, edge: 3, u: 0.3, w: 1, h: 2.2 },
    { t: 'wall', path: [[-8,8],[-8,0]], h: 1.4, thick: 0.45, color: 'f2f0e9', slot: 'trim' },
    { t: 'wall', path: [[-8,-3.4],[-8,-24],[4,-25]], h: 1.4, thick: 0.45, color: 'f2f0e9', slot: 'trim', near: 1 },
    { t: 'wall', path: [[-8,8],[3,9],[7,3],[6,-10]], h: 1.3, thick: 0.45, color: 'f2f0e9', slot: 'trim' },
    { t: 'boxes', slot: 'trim', color: 'f2f0e9', near: 1, at: [[-8,0,-3.4,0.9,2.2,0.9,0],[-8,0,0.1,0.9,2.2,0.9,0]] },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'c6933c',
      near: 2,
      at: [[-8,2.2,-3.4,1.05,0.25,1.05,0],[-8,2.2,0.1,1.05,0.25,1.05,0]]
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
