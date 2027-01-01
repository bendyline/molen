// Ichinomiya Sengen Shrine: Ichinomiya Sengen Shrine in Ichikawamisato: a red and white worship hall with a railed veranda and a dark hip-and-gable roof on a stone terrace, guardian dogs on the steps, a two-storey red gatehouse to one side and a red torii with a black lintel below.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ichinomiya_sengen_shrine',
  title: 'Ichinomiya Sengen Shrine',
  anchor: [138.4900838,35.5542269],
  heading: 7,
  description: 'Ichinomiya Sengen Shrine in Ichikawamisato: a red and white worship hall with a railed veranda and a dark hip-and-gable roof on a stone terrace, guardian dogs on the steps, a two-storey red gatehouse to one side and a red torii with a black lintel below.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e4dfd2', trim: '8a2a1c', roof: '464a52', base: '8f928c', glass: '2e2826', door: '5a2a20', gold: 'c9a33c' },
  mat: { wall: 'plaster_lime', roof: 'metal_standing_seam', trim: 'wood_painted_lap', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,-4,13.6,11.4,0] },
      h: 1.6,
      floors: 1,
      slot: 'base',
      face: 'blank',
      roof: { type: 'flat', color: '8f928c' }
    },
    {
      of: { rect: [0,-4.8,10,6.6,0] },
      y: 1.6,
      h: 3.6,
      floors: 1,
      face: { style: 'shoji', bay: 2, w: 1.55, h: 0.66, frame: 'b83a26', trim: 'b83a26', glass: '2a2622' },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 3, over: 1.9, lift: 0.8, gableColor: 'e4dfd2' }
    },
    {
      of: { rect: [-12.5,9,4.6,3.6,0] },
      y: 0.2,
      h: 6,
      floors: [3.4,2.6],
      color: 'b83a26',
      face: 'blank',
      courses: [1],
      cornice: 'simple',
      roof: { type: 'irimoya', rise: 2.4, over: 1.4, lift: 0.7, gableColor: 'e4dfd2' }
    }
  ],
  parts: [
    { t: 'box', at: [-5,1.6,-1.35], size: [0.3,3.4,0.3], color: 'b83a26', deg: 0 },
    { t: 'box', at: [-2.5,1.6,-1.35], size: [0.3,3.4,0.3], color: 'b83a26', deg: 0 },
    { t: 'box', at: [0,1.6,-1.35], size: [0.3,3.4,0.3], color: 'b83a26', deg: 0 },
    { t: 'box', at: [2.5,1.6,-1.35], size: [0.3,3.4,0.3], color: 'b83a26', deg: 0 },
    { t: 'box', at: [5,1.6,-1.35], size: [0.3,3.4,0.3], color: 'b83a26', deg: 0 },
    { t: 'box', at: [0,4.7,-1.35], size: [10.2,0.35,0.24], color: 'b83a26', deg: 0 },
    { t: 'box', at: [0,1.6,-1.42], size: [2.4,2.6,0.08], color: '1d1a1a', deg: 0, near: 1 },
    { t: 'box', at: [0,1.6,-0.1], size: [11.4,0.2,2.2], color: '7a2a1c', deg: 0 },
    { t: 'box', at: [-5.6,1.8,0.9], size: [0.18,0.9,0.18], color: 'b83a26', deg: 0, near: 1 },
    { t: 'box', at: [-4.3,1.8,0.9], size: [0.18,0.9,0.18], color: 'b83a26', deg: 0, near: 1 },
    { t: 'box', at: [-3,1.8,0.9], size: [0.18,0.9,0.18], color: 'b83a26', deg: 0, near: 1 },
    { t: 'box', at: [-1.8,1.8,0.9], size: [0.18,0.9,0.18], color: 'b83a26', deg: 0, near: 1 },
    { t: 'box', at: [1.8,1.8,0.9], size: [0.18,0.9,0.18], color: 'b83a26', deg: 0, near: 1 },
    { t: 'box', at: [3,1.8,0.9], size: [0.18,0.9,0.18], color: 'b83a26', deg: 0, near: 1 },
    { t: 'box', at: [4.3,1.8,0.9], size: [0.18,0.9,0.18], color: 'b83a26', deg: 0, near: 1 },
    { t: 'box', at: [5.6,1.8,0.9], size: [0.18,0.9,0.18], color: 'b83a26', deg: 0, near: 1 },
    { t: 'box', at: [-3.7,2.6,0.9], size: [3.9,0.18,0.2], color: 'b83a26', deg: 0 },
    { t: 'box', at: [-3.7,2.15,0.9], size: [3.9,0.12,0.14], color: 'b83a26', deg: 0 },
    { t: 'box', at: [3.7,2.6,0.9], size: [3.9,0.18,0.2], color: 'b83a26', deg: 0 },
    { t: 'box', at: [3.7,2.15,0.9], size: [3.9,0.12,0.14], color: 'b83a26', deg: 0 },
    {
      t: 'sheet',
      slot: 'roof',
      color: '464a52',
      faces: [[[-2.6,5.45,-0.3],[2.6,5.45,-0.3],[2.9,4.55,1.9],[-2.9,4.55,1.9]]],
      near: 1
    },
    { t: 'box', at: [-2.2,1.6,1.6], size: [0.24,3,0.24], color: 'b83a26', deg: 0 },
    { t: 'box', at: [2.2,1.6,1.6], size: [0.24,3,0.24], color: 'b83a26', deg: 0 },
    { t: 'rods', color: 'd8cfae', lines: [[[-2.2,4.3,1.7],[0,3.9,1.7],0.1],[[0,3.9,1.7],[2.2,4.3,1.7],0.1]], near: 1 },
    { t: 'box', at: [-1.2,3.3,1.72], size: [0.22,0.55,0.04], color: 'f4f2ea', deg: 0, near: 1 },
    { t: 'box', at: [0,3.3,1.72], size: [0.22,0.55,0.04], color: 'f4f2ea', deg: 0, near: 1 },
    { t: 'box', at: [1.2,3.3,1.72], size: [0.22,0.55,0.04], color: 'f4f2ea', deg: 0, near: 1 },
    { t: 'box', at: [0,8.1,-4.8], size: [6.4,0.4,0.5], color: '2e3138', deg: 0 },
    { t: 'steps', mass: 0, edge: 0, w: 5, h: 1.6, n: 7, out: 0.4, color: '8f928c' },
    { t: 'box', at: [-4,0,4.4], size: [1.2,1.7,1.2], color: '8f928c', deg: 0, near: 1 },
    { t: 'statue', kind: 'lion', pose: 'sit', at: [-4,4.4], y: 1.7, h: 1.4, deg: 0, color: '8f928c' },
    { t: 'box', at: [4,0,4.4], size: [1.2,1.7,1.2], color: '8f928c', deg: 0, near: 1 },
    { t: 'statue', kind: 'lion', pose: 'sit', at: [4,4.4], y: 1.7, h: 1.4, deg: 0, color: '8f928c' },
    { t: 'box', at: [-6.4,0,4], size: [0.9,0.5,0.9], color: '8f928c', deg: 0, near: 1 },
    { t: 'box', at: [-6.4,0.5,4], size: [0.34,1.3,0.34], color: '8f928c', deg: 0, near: 1 },
    { t: 'box', at: [-6.4,1.8,4], size: [0.8,0.6,0.8], color: '8f928c', deg: 0, near: 1 },
    { t: 'box', at: [-6.4,2.4,4], size: [1.15,0.25,1.15], color: '8f928c', deg: 0, near: 1 },
    { t: 'box', at: [6.4,0,4], size: [0.9,0.5,0.9], color: '8f928c', deg: 0, near: 1 },
    { t: 'box', at: [6.4,0.5,4], size: [0.34,1.3,0.34], color: '8f928c', deg: 0, near: 1 },
    { t: 'box', at: [6.4,1.8,4], size: [0.8,0.6,0.8], color: '8f928c', deg: 0, near: 1 },
    { t: 'box', at: [6.4,2.4,4], size: [1.15,0.25,1.15], color: '8f928c', deg: 0, near: 1 },
    { t: 'box', at: [-12.5,3.4,9], size: [6,0.22,5], color: '7a2a1c', deg: 0 },
    { t: 'box', at: [-12.5,4.3,6.55], size: [6,0.14,0.14], color: 'b83a26', deg: 0 },
    { t: 'box', at: [-12.5,4.3,11.45], size: [6,0.14,0.14], color: 'b83a26', deg: 0 },
    { t: 'box', at: [-15.4,3.6,6.55], size: [0.12,0.75,0.12], color: 'b83a26', deg: 0, near: 1 },
    { t: 'box', at: [-15.4,3.6,11.45], size: [0.12,0.75,0.12], color: 'b83a26', deg: 0, near: 1 },
    { t: 'box', at: [-14.433,3.6,6.55], size: [0.12,0.75,0.12], color: 'b83a26', deg: 0, near: 1 },
    { t: 'box', at: [-14.433,3.6,11.45], size: [0.12,0.75,0.12], color: 'b83a26', deg: 0, near: 1 },
    { t: 'box', at: [-13.467,3.6,6.55], size: [0.12,0.75,0.12], color: 'b83a26', deg: 0, near: 1 },
    { t: 'box', at: [-13.467,3.6,11.45], size: [0.12,0.75,0.12], color: 'b83a26', deg: 0, near: 1 },
    { t: 'box', at: [-12.5,3.6,6.55], size: [0.12,0.75,0.12], color: 'b83a26', deg: 0, near: 1 },
    { t: 'box', at: [-12.5,3.6,11.45], size: [0.12,0.75,0.12], color: 'b83a26', deg: 0, near: 1 },
    { t: 'box', at: [-11.533,3.6,6.55], size: [0.12,0.75,0.12], color: 'b83a26', deg: 0, near: 1 },
    { t: 'box', at: [-11.533,3.6,11.45], size: [0.12,0.75,0.12], color: 'b83a26', deg: 0, near: 1 },
    { t: 'box', at: [-10.567,3.6,6.55], size: [0.12,0.75,0.12], color: 'b83a26', deg: 0, near: 1 },
    { t: 'box', at: [-10.567,3.6,11.45], size: [0.12,0.75,0.12], color: 'b83a26', deg: 0, near: 1 },
    { t: 'box', at: [-9.6,3.6,6.55], size: [0.12,0.75,0.12], color: 'b83a26', deg: 0, near: 1 },
    { t: 'box', at: [-9.6,3.6,11.45], size: [0.12,0.75,0.12], color: 'b83a26', deg: 0, near: 1 },
    { t: 'box', at: [-12.5,0.3,10.82], size: [2.2,2.5,0.08], color: '2a1612', deg: 0, near: 1 },
    { t: 'box', at: [-12.5,4,10.82], size: [3.4,1.4,0.08], color: 'e4dfd2', deg: 0 },
    { t: 'box', at: [-14.8,0.2,10.86], size: [0.26,6,0.26], color: 'b83a26', deg: 0 },
    { t: 'box', at: [-13.65,0.2,10.86], size: [0.26,6,0.26], color: 'b83a26', deg: 0 },
    { t: 'box', at: [-11.35,0.2,10.86], size: [0.26,6,0.26], color: 'b83a26', deg: 0 },
    { t: 'box', at: [-10.2,0.2,10.86], size: [0.26,6,0.26], color: 'b83a26', deg: 0 },
    { t: 'torii', at: [0,16], deg: 0, w: 4.8, h: 5.2, color: 'c8452a', top: '22201f' },
    { t: 'box', at: [-5.4,0,17], size: [1.6,0.9,1.6], color: '8f928c', deg: 0, near: 1 },
    { t: 'box', at: [-5.4,0.9,17], size: [0.8,4.6,0.6], color: 'a9aca4', deg: 0 },
    { t: 'box', at: [4.6,0,15], size: [0.9,0.5,0.9], color: '8f928c', deg: 0, near: 1 },
    { t: 'box', at: [4.6,0.5,15], size: [0.34,1.3,0.34], color: '8f928c', deg: 0, near: 1 },
    { t: 'box', at: [4.6,1.8,15], size: [0.8,0.6,0.8], color: '8f928c', deg: 0, near: 1 },
    { t: 'box', at: [4.6,2.4,15], size: [1.15,0.25,1.15], color: '8f928c', deg: 0, near: 1 }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
