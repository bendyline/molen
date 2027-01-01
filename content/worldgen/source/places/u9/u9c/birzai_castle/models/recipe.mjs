// Biržai Castle: Biržai Castle: the rebuilt Radziwiłł palace, ivory plaster with two tiers of round arches along the front between two taller end pavilions, steep red tiled roofs with dormers and white chimneys, and the long white arsenal at one side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'birzai_castle',
  title: 'Biržai Castle',
  anchor: [24.7533588,56.2048688],
  heading: 60,
  description: 'Biržai Castle: the rebuilt Radziwiłł palace, ivory plaster with two tiers of round arches along the front between two taller end pavilions, steep red tiled roofs with dormers and white chimneys, and the long white arsenal at one side.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -41,
    z: -82.7,
    step: 6,
    nx: 19,
    h: [-1.3,-1.1,-0.9,-0.8,-0.6,-0.4,-0.2,-0.1,-0.1,0,0.1,0.1,0.1,0.1,0,0,-0.1,-0.1,-0.1,-1.3,-1.1,-0.9,-0.7,-0.6,-0.4,-0.2,-0.1,0,0.1,0.1,0.2,0.2,0.1,0.1,0.1,0,0,-0.1,-1.3,-1.1,-0.9,-0.6,-0.5,-0.3,-0.2,-0.1,0,0.1,0.2,0.2,0.3,0.2,0.2,0.1,0.1,0,-0.1,-1.3,-1.1,-0.8,-0.6,-0.4,-0.3,-0.1,0,0.1,0.2,0.2,0.3,0.3,0.3,0.2,0.2,0.2,0.1,0,-1.3,-1,-0.7,-0.6,-0.4,-0.2,0,0.1,0.3,0.3,0.3,0.4,0.4,0.4,0.3,0.3,0.2,0.1,0,-1.2,-0.9,-0.7,-0.5,-0.4,-0.2,0,0.2,0.3,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.3,0.2,0.1,-1.2,-0.9,-0.6,-0.5,-0.3,-0.1,0,0.2,0.3,0.4,0.5,0.5,0.5,0.5,0.5,0.4,0.4,0.3,0.2,-1.1,-0.9,-0.6,-0.4,-0.2,-0.1,0.1,0.2,0.4,0.5,0.5,0.5,0.6,0.6,0.5,0.5,0.4,0.4,0.3,-1.1,-0.9,-0.6,-0.4,-0.2,0,0.2,0.3,0.4,0.5,0.6,0.6,0.6,0.6,0.6,0.5,0.4,0.4,0.3,-1.1,-0.9,-0.6,-0.3,-0.2,0,0.2,0.4,0.5,0.6,0.6,0.6,0.6,0.6,0.6,0.5,0.4,0.4,0.3,-1.2,-0.9,-0.6,-0.4,-0.2,0,0.2,0.4,0.5,0.6,0.6,0.6,0.6,0.6,0.6,0.5,0.5,0.4,0.3,-1.3,-1,-0.7,-0.5,-0.2,0,0.2,0.4,0.5,0.5,0.6,0.6,0.6,0.6,0.6,0.5,0.5,0.4,0.4,-1.5,-1.2,-0.9,-0.6,-0.3,-0.1,0.1,0.3,0.4,0.5,0.5,0.6,0.6,0.6,0.6,0.6,0.5,0.4,0.4,-1.7,-1.4,-1,-0.7,-0.5,-0.2,0,0.2,0.3,0.4,0.5,0.6,0.5,0.5,0.6,0.6,0.5,0.4,0.3,-1.9,-1.6,-1.3,-1,-0.6,-0.4,-0.2,0,0.1,0.2,0.4,0.5,0.5,0.5,0.5,0.5,0.4,0.4,0.3,-2.1,-1.8,-1.5,-1.2,-1,-0.7,-0.4,-0.2,-0.1,0.1,0.3,0.3,0.3,0.4,0.4,0.4,0.4,0.3,0.2,-2.4,-2.2,-1.8,-1.5,-1.3,-1,-0.7,-0.5,-0.3,-0.2,0,0.1,0.2,0.2,0.3,0.3,0.2,0.2,0.1,-2.7,-2.4,-2.1,-1.8,-1.6,-1.3,-1,-0.8,-0.6,-0.5,-0.3,-0.2,0,0.1,0.1,0.1,0.1,0.1,0]
  }
};

const design = {
  front: 1,
  tone: { wall: 'e4dfd0', trim: 'efebdf', base: 'bdb6a4', roof: 'a8493a', glass: '2a3236', door: '4a3426' },
  mat: { wall: 'stucco', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [0,1.6,40.8,19.6,0] },
      h: 13,
      floors: [4.6,4.6,3.8],
      face: {
        style: 'mill',
        bay: 4.5,
        w: 1.15,
        h: 0.55,
        surround: 'flat',
        lights: [2,3],
        trim: 'efebdf',
        frame: '6f7068',
        rows: { "0": { head: 'round' }, "1": { h: 0.7 } },
        shutters: { color: '3a3230', kind: 'board' }
      },
      base: { h: 1.2 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 44, over: 0.4 }
    },
    {
      of: { rect: [-28.4,0,16,26.4,0] },
      y: 0.02,
      h: 14.4,
      floors: [4.6,5,4.8],
      face: {
        style: 'mill',
        bay: 3.2,
        w: 1.15,
        h: 0.55,
        surround: 'flat',
        lights: [2,3],
        trim: 'efebdf',
        frame: '6f7068',
        shutters: { color: '3a3230', kind: 'board' }
      },
      base: { h: 1.2, out: 0.2 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 46, over: 0.5 }
    },
    {
      of: { rect: [28.4,0,16,26.4,0] },
      y: 0.02,
      h: 14.4,
      floors: [4.6,5,4.8],
      face: {
        style: 'mill',
        bay: 3.2,
        w: 1.15,
        h: 0.55,
        surround: 'flat',
        lights: [2,3],
        trim: 'efebdf',
        frame: '6f7068',
        shutters: { color: '3a3230', kind: 'board' }
      },
      base: { h: 1.2, out: 0.2 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 46, over: 0.5 }
    },
    {
      of: { ring: [[48,-19.1],[60.3,-18.8],[61.3,-77.9],[48.9,-78.2]] },
      h: 7,
      floors: 2,
      face: {
        style: 'mill',
        bay: 3.8,
        w: 1.15,
        h: 0.55,
        surround: 'flat',
        lights: [2,3],
        trim: 'efebdf',
        frame: '6f7068',
        shutters: { color: '3a3230', kind: 'board' }
      },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 42, over: 0.4 }
    }
  ],
  parts: [
    { t: 'arcade', mass: 0, edge: 2, u0: 0, u1: 40.8, depth: 3.2, h: 6, n: 7, w: 4.1, open: 4.7, thick: 0.7 },
    { t: 'arcade', mass: 0, edge: 2, u0: 0, u1: 40.8, depth: 3.2, y: 6, h: 5.8, n: 7, w: 4.1, open: 4.4, thick: 0.6 },
    { t: 'box', at: [0,5.85,-9.8], size: [40.8,0.35,3.9], color: 'efebdf', deg: 0 },
    { t: 'box', at: [0,11.8,-9.8], size: [40.8,0.5,4.1], color: 'efebdf', deg: 0 },
    { t: 'sheet', color: 'a8493a', faces: [[[-20.4,12.3,-12],[-20.4,13.6,-8.1],[20.4,13.6,-8.1],[20.4,12.3,-12]]] },
    { t: 'dormers', mass: 0, edges: [0,2], n: 6, w: 1.4, h: 1.6, roof: 'gable' },
    { t: 'dormers', mass: 3, edges: 'all', bay: 8, w: 1.3, h: 1.4, roof: 'gable' },
    { t: 'finial', at: [-28.4,0], y: 22.7, kind: 'vane', h: 2.4 },
    { t: 'finial', at: [28.4,0], y: 22.7, kind: 'vane', h: 2.4 },
    {
      t: 'chimneys',
      color: 'e8e4d8',
      at: [[-14,1.6,24,1.1,1.1],[-5,1.6,24,1.1,1.1],[5,1.6,24,1.1,1.1],[14,1.6,24,1.1,1.1],[-33,-4,23,1.1,1.1],[33,-4,23,1.1,1.1]]
    },
    { t: 'door', mass: 0, edge: 2, u: 0.5, w: 2.4, h: 3.6, head: 'round' },
    { t: 'steps', mass: 0, edge: 2, u: 0.5, w: 8, h: 1.2, out: 3.6, n: 6 }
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
