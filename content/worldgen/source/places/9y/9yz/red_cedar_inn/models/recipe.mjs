// Red Cedar Inn: The Red Cedar Inn on Route 66 in Pacific, Missouri: a one-storey log roadhouse with dark logs and white chinking, two front gables, a roofed porch on posts and a red sign over it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'red_cedar_inn',
  title: 'Red Cedar Inn',
  anchor: [-90.7177229,38.4816838],
  heading: -0.25,
  description: 'The Red Cedar Inn on Route 66 in Pacific, Missouri: a one-storey log roadhouse with dark logs and white chinking, two front gables, a roofed porch on posts and a red sign over it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '53362a', trim: 'f0eee6', roof: '55565a', base: '8a847a', glass: '262c30', door: '6a2a22' },
  mat: { wall: 'wood_log', roof: 'shingle_asphalt', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [-4.3,-1.5,9,19,0] },
      h: 3.3,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 2.6,
        w: 1.1,
        h: 0.62,
        sillAt: 0.24,
        surround: 'flat',
        trim: '3a2a24',
        frame: '8a2a26',
        lights: [2,3]
      },
      base: { h: 0.4, color: '8a847a' },
      cornice: 'eaves',
      corniceColor: 'f0eee6',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.7, gableColor: 'd8d6cc', verge: 'board' }
    },
    {
      of: { rect: [4.6,-1.5,8.4,19,0] },
      h: 3.6,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 2.6,
        w: 1.1,
        h: 0.62,
        sillAt: 0.24,
        surround: 'flat',
        trim: '3a2a24',
        frame: '8a2a26',
        lights: [2,3]
      },
      base: { h: 0.4, color: '8a847a' },
      cornice: 'eaves',
      corniceColor: 'f0eee6',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.7, gableColor: 'd8d6cc', verge: 'board' },
      y: 0.02
    },
    {
      of: { rect: [-4.6,9.4,10,2.8,0] },
      y: 2.6,
      h: 0.2,
      floors: 1,
      face: 'blank',
      color: 'e8e4da',
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [0.5], h: 0.17, d: 0.04, color: 'e8e6dc', edges: [0,3] },
    { t: 'bands', mass: 0, ys: [0.95], h: 0.17, d: 0.04, color: 'e8e6dc', edges: [0,3] },
    { t: 'bands', mass: 0, ys: [1.4], h: 0.17, d: 0.04, color: 'e8e6dc', edges: [0,3] },
    { t: 'bands', mass: 0, ys: [1.85], h: 0.17, d: 0.04, color: 'e8e6dc', edges: [0,3] },
    { t: 'bands', mass: 0, ys: [2.3], h: 0.17, d: 0.04, color: 'e8e6dc', edges: [0,3] },
    { t: 'bands', mass: 0, ys: [2.75], h: 0.17, d: 0.04, color: 'e8e6dc', edges: [0,3] },
    { t: 'bands', mass: 1, ys: [0.5], h: 0.17, d: 0.04, color: 'e8e6dc', edges: [0,1] },
    { t: 'bands', mass: 1, ys: [0.95], h: 0.17, d: 0.04, color: 'e8e6dc', edges: [0,1] },
    { t: 'bands', mass: 1, ys: [1.4], h: 0.17, d: 0.04, color: 'e8e6dc', edges: [0,1] },
    { t: 'bands', mass: 1, ys: [1.85], h: 0.17, d: 0.04, color: 'e8e6dc', edges: [0,1] },
    { t: 'bands', mass: 1, ys: [2.3], h: 0.17, d: 0.04, color: 'e8e6dc', edges: [0,1] },
    { t: 'bands', mass: 1, ys: [2.75], h: 0.17, d: 0.04, color: 'e8e6dc', edges: [0,1] },
    { t: 'box', at: [-9.3,1.3,10.6], size: [0.24,2.6,0.24], color: 'd8d4c8', deg: 0 },
    { t: 'box', at: [-6.2,1.3,10.6], size: [0.24,2.6,0.24], color: 'd8d4c8', deg: 0 },
    { t: 'box', at: [-3.1,1.3,10.6], size: [0.24,2.6,0.24], color: 'd8d4c8', deg: 0 },
    { t: 'box', at: [0.1,1.3,10.6], size: [0.24,2.6,0.24], color: 'd8d4c8', deg: 0 },
    { t: 'door', mass: 0, edge: 0, w: 1.2, h: 2.3 },
    { t: 'door', mass: 1, edge: 0, u: 0.47, w: 1.2, h: 2.4 },
    { t: 'canopy', mass: 1, edge: 0, u: 0.47, w: 2, depth: 1, y: 2.6, thick: 0.25, color: 'e8e4da' },
    { t: 'box', at: [-4.3,4.55,8.55], size: [3.4,1,0.2], color: 'b02a22', deg: 0 },
    { t: 'box', at: [-4.3,4.55,8.7], size: [2.4,0.3,0.14], color: 'f2f0ea', deg: 0 },
    { t: 'box', at: [4.6,0.25,9], size: [8,0.5,1.8], color: '7a4a3a', deg: 0 },
    { t: 'chimneys', at: [[1.2,-3,6.2,0.7,0.7,0]] }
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
