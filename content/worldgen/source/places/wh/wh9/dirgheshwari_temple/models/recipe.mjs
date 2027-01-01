// Dirgheshwari temple: Dirgheshwari Temple in Guwahati: a small red-pink Shakti temple with a tall ribbed beehive dome and finial over the sanctum, a whitewashed lower dome, a porch with a curved roof edged in green and an arched pink gateway.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dirgheshwari_temple',
  title: 'Dirgheshwari temple',
  anchor: [91.74938889,26.24258333],
  heading: 3,
  description: 'Dirgheshwari Temple in Guwahati: a small red-pink Shakti temple with a tall ribbed beehive dome and finial over the sanctum, a whitewashed lower dome, a porch with a curved roof edged in green and an arched pink gateway.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -10.2,
    z: -14.2,
    step: 6,
    nx: 5,
    h: [3.9,2.7,1.5,0.2,-1.1,2.4,1.4,0.5,-0.7,-1.8,1.1,0.5,-0.2,-1.2,-2.1,1,0.4,-0.2,-0.9,-1.5,0.8,0.3,-0.1,-0.6,-1,0.6,0.3,0,-0.3,-0.6,0.4,0.4,0.4,0.1,-0.2]
  }
};

const design = {
  tone: { wall: 'b8454a', trim: 'e8e2d6', roof: 'a9434a', base: '8a3a3a', glass: '3a2224', door: '3a1a1c', wall2: 'e8e2d6' },
  mat: { wall: 'stucco', roof: 'stucco', wall2: 'stucco', trim: 'stucco' },
  masses: [
    {
      of: { rect: [0,-4.5,7,7,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'arched', bay: 2.6, w: 0.7, h: 0.45, surround: 'arch' },
      base: { h: 0.4 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [0,1.75,6,5.5,0] },
      h: 3,
      floors: 1,
      face: { style: 'arched', bay: 2.6, w: 0.7, h: 0.45, surround: 'arch' },
      base: { h: 0.4 },
      cornice: 'band',
      roof: { type: 'barrel', rise: 1.4, dir: 90 },
      y: 0.02
    },
    {
      of: { rect: [0,5.55,5.6,2.0999999999999996,0] },
      h: 3,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'barrel', rise: 1.9, dir: 90, over: 0.3, color: 'c8686a' },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'cupola',
      at: [0,-4.6],
      y: 3.6,
      r: 3,
      n: 12,
      drum: 1,
      rise: 4.4,
      shape: 'pointed',
      ribs: 12,
      finial: false,
      color: 'b8454a',
      dome: 'c0565c'
    },
    {
      t: 'turned',
      at: [0,-4.6],
      n: 8,
      slot: 'trim',
      color: 'b8454a',
      layers: [[8.9,0.55],[9.3,0.8],[9.6,0.4],[10,0.6],[10.3,0.25],[11.4,0.04]]
    },
    {
      t: 'cupola',
      at: [0,-0.9],
      y: 3.6,
      r: 1.8,
      n: 10,
      drum: 0.8,
      rise: 2.4,
      shape: 'pointed',
      finial: 'ball',
      color: 'e8e2d6',
      dome: 'e6e0d4'
    },
    { t: 'door', mass: 2, edge: 0, w: 2.2, h: 2.8, head: 'round', color: '2c1416' },
    { t: 'box', at: [-2.3,0,6.75], size: [1.1,3,0.3], color: 'b8454a', slot: 'trim' },
    { t: 'box', at: [2.3,0,6.75], size: [1.1,3,0.3], color: 'b8454a', slot: 'trim' },
    { t: 'box', at: [0,3,6.75], size: [5.8,0.2,0.34], color: '2f9a68', slot: 'trim' },
    { t: 'gate', at: [0,13], w: 6, h: 4.2, thick: 0.8, arches: [[0,2,3]] },
    {
      t: 'box',
      near: 2,
      at: [-1.378730854217091,2.317060222083663,13.45],
      size: [0.45,0.24,0.08],
      color: '2f9a68',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [-1.2124355652982142,2.725,13.45], size: [0.45,0.24,0.08], color: '2f9a68', slot: 'trim' },
    {
      t: 'box',
      near: 2,
      at: [-0.8999026535611551,3.0575555538987227,13.45],
      size: [0.45,0.24,0.08],
      color: '2f9a68',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-0.47882820065593634,3.2746157759823857,13.45],
      size: [0.45,0.24,0.08],
      color: '2f9a68',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [-8.572527594031472e-17,3.35,13.45], size: [0.45,0.24,0.08], color: '2f9a68', slot: 'trim' },
    {
      t: 'box',
      near: 2,
      at: [0.47882820065593584,3.2746157759823857,13.45],
      size: [0.45,0.24,0.08],
      color: '2f9a68',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [0.8999026535611551,3.0575555538987227,13.45],
      size: [0.45,0.24,0.08],
      color: '2f9a68',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [1.2124355652982137,2.7250000000000005,13.45],
      size: [0.45,0.24,0.08],
      color: '2f9a68',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [1.378730854217091,2.317060222083663,13.45],
      size: [0.45,0.24,0.08],
      color: '2f9a68',
      slot: 'trim'
    },
    { t: 'box', at: [0,3.65,13.45], size: [4.6,0.4,0.08], color: 'e8e2d6', slot: 'trim' },
    { t: 'wall', path: [[-3,13],[-6,13],[-6,-10],[6,-10],[6,13],[3,13]], h: 2, thick: 0.4, color: 'b8454a' }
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
