// Cedar Key Light: The Cedar Keys light station on Seahorse Key: a white one-storey house on brick piers with verandas, a hipped shingle roof, and a short white faceted lantern tower rising from the middle of the roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cedar_key_light',
  title: 'Cedar Key Light',
  anchor: [-83.06536417,29.09647157],
  heading: 3,
  description: 'The Cedar Keys light station on Seahorse Key: a white one-storey house on brick piers with verandas, a hipped shingle roof, and a short white faceted lantern tower rising from the middle of the roof.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -20,
    z: -13.7,
    step: 6,
    nx: 8,
    h: [0,0,-0.1,-0.2,-0.2,-0.3,-0.4,-0.6,0.3,0.2,0.2,0.2,0.2,0.1,0,-0.2,0,0,0.1,0.1,0.1,0,-0.1,-0.3,-0.7,-0.5,-0.4,-0.2,-0.2,-0.2,-0.3,-0.5,-1.4,-1.1,-0.8,-0.5,-0.5,-0.5,-0.6,-0.8,-2.8,-2.5,-2.3,-2.1,-2.1,-2.1,-2.1,-2.3]
  }
};

const design = {
  tone: { wall: 'efede6', trim: 'e8e5dc', roof: '5f5d58', base: 'd8d4ca', glass: '3b464c', door: '4a4038' },
  mat: { wall: 'wood_painted_lap', trim: 'wood_painted_lap', roof: 'shingle_cedar', base: 'brick' },
  masses: [
    {
      of: { rect: [3.4,-0.6,10.6,10.4,2] },
      y: 1.2,
      h: 3.4,
      floors: 1,
      face: { style: 'cottage', bay: 2.6, w: 1, h: 0.66, sillAt: 0.1, lights: [2,2], surround: 'flat', trim: 'f4f2ec' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 31, over: 0.5 }
    },
    {
      of: { rect: [-8.4,0.7,12.6,7,2] },
      y: 1.2,
      h: 3,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 1, h: 0.48, sillAt: 0.26, lights: [2,2], surround: 'flat', trim: 'eceae2' },
      base: false,
      roof: { type: 'hip', pitch: 24, over: 0.35 }
    },
    {
      of: { rect: [12,1.4,6.4,6.6,2] },
      y: 1.22,
      h: 2.96,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 1, h: 0.48, sillAt: 0.26, lights: [2,2], surround: 'flat', trim: 'eceae2' },
      base: false,
      roof: { type: 'hip', pitch: 24, over: 0.35 }
    }
  ],
  parts: [
    {
      t: 'veranda',
      mass: 0,
      edges: 'all',
      y: 0,
      depth: 1.7,
      h: 3,
      bay: 2.1,
      r: 0.08,
      order: 'square',
      rise: 0.55,
      rail: true
    },
    {
      t: 'boxes',
      slot: 'base',
      color: 'e4e1d8',
      at: [[-3.2,-0.5,6.3,0.55,1.8,0.55,0],[-3.2,-0.5,3,0.55,1.8,0.55,0],[-3.2,-0.5,-1.4,0.55,1.8,0.55,0],[-3.2,-0.5,-5.4,0.55,1.8,0.55,0],[-0.6,-0.5,6.3,0.55,1.8,0.55,0],[2,-0.5,6.3,0.55,1.8,0.55,0],[4.8,-0.5,6.3,0.55,1.8,0.55,0],[7.4,-0.5,6.3,0.55,1.8,0.55,0],[10,-0.5,6.3,0.55,1.8,0.55,0],[10,-0.5,3,0.55,1.8,0.55,0],[10,-0.5,-1.4,0.55,1.8,0.55,0],[10,-0.5,-5.4,0.55,1.8,0.55,0]]
    },
    {
      t: 'boxes',
      slot: 'base',
      color: 'd9d5ca',
      at: [[-11,-0.5,3.2,0.6,1.8,0.6,0],[-11,-0.5,-1.8,0.6,1.8,0.6,0],[-6,-0.5,3.4,0.6,1.8,0.6,0],[-6,-0.5,-1.8,0.6,1.8,0.6,0],[13.6,-0.5,3.6,0.6,1.8,0.6,0],[13.6,-0.5,-1,0.6,1.8,0.6,0]]
    },
    { t: 'steps', mass: 0, edge: 2, w: 3, n: 6, h: 0, out: 1.8 },
    { t: 'door', mass: 0, edge: 0, w: 1.3, h: 2.5, color: '4a4038' },
    { t: 'chimneys', at: [[6.4,-2.6,7.2,0.8,0.8,2]], color: 'b9a89a' },
    {
      t: 'beacon',
      at: [3.4,-0.6],
      y: 6.2,
      h: 4.3,
      r: 1.6,
      top: 1.45,
      n: 8,
      door: false,
      windows: { n: 2, from: 0.8, to: 2.6, w: 0.55, h: 0.9, deg: [2,92,272] },
      gallery: { out: 0.75, style: 'plain', color: 'e8e5dc' },
      iron: '3a3d40',
      lantern: { r: 1.2, h: 1.9, n: 8, color: 'efede6', sillColor: 'efede6', roof: 'd9d7d0', top: 'cone', rise: 1.15, vane: true }
    },
    { t: 'wall', path: [[-16,9],[-1,9.6]], h: 0.8, thick: 0.08, color: 'eceae2', slot: 'trim' },
    { t: 'wall', path: [[8,9.8],[16.5,10]], h: 0.8, thick: 0.08, color: 'eceae2', slot: 'trim' }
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
