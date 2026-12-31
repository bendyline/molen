// Song Celebration Museum: The Estonian Song Celebration Museum on Jaama street in Tartu: a pale yellow house with a white four-pilaster front, a pediment with a half-round window, a red door and grey metal roofs behind a gated yard.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'song_celebration_museum',
  title: 'Song Celebration Museum',
  anchor: [26.73263542,58.38652546],
  heading: -67.62,
  description: 'The Estonian Song Celebration Museum on Jaama street in Tartu: a pale yellow house with a white four-pilaster front, a pediment with a half-round window, a red door and grey metal roofs behind a gated yard.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -27.4,
    z: -18,
    step: 6,
    nx: 10,
    h: [-2.1,-1.6,-1.1,-0.6,-0.1,0.5,1,1.5,2.1,2.6,-2.1,-1.6,-1.1,-0.7,-0.1,0.3,0.9,1.4,2,2.5,-2.1,-1.6,-1.1,-0.7,-0.2,0.3,0.8,1.3,1.8,2.4,-2.1,-1.7,-1.2,-0.7,-0.3,0.2,0.8,1.3,1.8,2.3,-2.2,-1.7,-1.3,-0.8,-0.3,0.2,0.8,1.3,1.8,2.2,-2.2,-1.8,-1.3,-0.8,-0.3,0.2,0.8,1.3,1.7,2.1,-2.2,-1.8,-1.3,-0.8,-0.3,0.2,0.8,1.3,1.7,2.1]
  }
};

const design = {
  front: 3,
  tone: { wall: 'e6d9a4', trim: 'f4f2ea', roof: '7d868e', base: '8a6a58', glass: '37424a', door: '7a2a28', wall2: '8d5042' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam', wall2: 'brick' },
  masses: [
    {
      of: { rect: [0,0,23,26,0] },
      h: 7,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.1, h: 0.55, lights: [2,2], trim: 'f4f2ea', frame: '8a3a30' },
      base: { h: 0.8 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.5 }
    },
    {
      of: { rect: [-12.4,-6,3.6,10.6,0] },
      h: 8.6,
      floors: [4.4,4.2],
      y: 0.02,
      face: { style: 'georgian', bay: 2.9, w: 1.1, h: 0.6, n: 3, lights: [2,3], trim: 'f4f2ea', frame: '8a3a30' },
      base: { h: 0.8 },
      cornice: 'classical',
      corniceColor: 'f4f2ea',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.55, gableColor: 'e6d9a4' }
    },
    {
      of: { rect: [-16.6,5.4,8.6,8.8,0] },
      h: 4,
      floors: 1,
      y: 0.03,
      face: { style: 'georgian', bay: 2.6, w: 1, h: 0.5, trim: 'f4f2ea', frame: '8a3a30' },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 26, over: 0.4 }
    },
    {
      of: { rect: [16.2,5,10.8,6.4,7] },
      h: 4,
      floors: 1,
      y: 0.02,
      face: { style: 'georgian', bay: 3, w: 1, h: 0.5, frame: '8a3a30' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 26, over: 0.4 }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 3, w: 1.6, h: 3, color: '7a2a28', steps: 2 },
    { t: 'relief', mass: 1, edge: 3, u: 0.04, w: 0.55, y: 0.8, h: 7.4, d: 0.28, color: 'f4f2ea' },
    { t: 'relief', mass: 1, edge: 3, u: 0.35, w: 0.55, y: 0.8, h: 7.4, d: 0.28, color: 'f4f2ea' },
    { t: 'relief', mass: 1, edge: 3, u: 0.65, w: 0.55, y: 0.8, h: 7.4, d: 0.28, color: 'f4f2ea' },
    { t: 'relief', mass: 1, edge: 3, u: 0.96, w: 0.55, y: 0.8, h: 7.4, d: 0.28, color: 'f4f2ea' },
    { t: 'rose', mass: 1, edge: 3, y: 9.5, r: 0.75, petals: 6 },
    { t: 'wall', path: [[-23,9.8],[-23,0.4]], thick: 0.3, h: 1.5, color: 'f0eee4' },
    { t: 'wall', path: [[-23,-4.2],[-23,-14]], thick: 0.3, h: 1.6, color: 'e8e0c8' },
    { t: 'box', at: [-23,0,0.4], size: [0.8,2.7,0.8], deg: 0, color: 'f4f2ea' },
    { t: 'box', at: [-23,0,-4.2], size: [0.8,2.7,0.8], deg: 0, color: 'f4f2ea' },
    { t: 'flag', at: [-20,-2], h: 5, color: '2a5aa8' },
    { t: 'chimneys', at: [[4,3,11.6,0.8,0.8]] }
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
