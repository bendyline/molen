// Holy Trinity Church, Sunderland: Holy Trinity Church in Sunderland: a red-brick Georgian church with stone quoins and parapet, a row of tall round-headed windows, a low slate roof, a rounded apse at the east end and a square west tower with a clock, bell openings and four small pinnacles.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'holy_trinity_church_sunderland',
  title: 'Holy Trinity Church, Sunderland',
  anchor: [-1.3686264,54.90778283],
  heading: 71.02959219,
  description: 'Holy Trinity Church in Sunderland: a red-brick Georgian church with stone quoins and parapet, a row of tall round-headed windows, a low slate roof, a rounded apse at the east end and a square west tower with a clock, bell openings and four small pinnacles.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8f4f3d', trim: 'bfab84', roof: '62666a', base: 'a08f6f', glass: '39434c', door: '4a3426' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0,3.6,17.8,33.2,0] },
      h: 9.2,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.4,
        w: 2,
        h: 4.7,
        sillAt: 0.19,
        lights: [4,6],
        surround: 'arch',
        trim: 'bfab84',
        frame: 'e6e2d4'
      },
      base: { h: 0.8, out: 0.15 },
      quoins: 'bfab84',
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0.8, coping: 'bfab84' }
    },
    {
      of: { rect: [0,3.6,16.6,32,0] },
      y: 9.2,
      h: 0.5,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'hip', pitch: 17, over: 0 }
    },
    {
      of: { rect: [0,-13.3,11,1.4,0] },
      y: 0,
      h: 10,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', pitch: 22, over: 0.35, dir: 90 }
    },
    {
      of: { apse: [-0.1,-13.6,4.2,270,10,2.6] },
      h: 8.2,
      floors: 1,
      face: {
        style: 'arched',
        bay: 6,
        w: 1.5,
        h: 4.2,
        sillAt: 0.19,
        lights: [4,6],
        surround: 'arch',
        trim: 'bfab84',
        frame: 'e6e2d4',
        n: 1
      },
      base: { h: 0.8, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.35, color: '80837f' }
    }
  ],
  parts: [
    { t: 'fins', mass: 0, edges: [1,3], bay: 8.2, w: 0.7, d: 0.22, y: 0.8, h: 8.2, color: 'bfab84' },
    { t: 'rose', mass: 2, edge: 2, y: 9.4, r: 0.6, petals: 4 },
    { t: 'door', mass: 0, edge: 0, w: 2.2, h: 3.8, head: 'round', surround: 'arch', steps: 2 },
    {
      t: 'tower',
      at: [0,16.4],
      w: 5.8,
      d: 5.8,
      y: 9,
      h: 12.6,
      stages: [1.1,1],
      shrink: 1,
      belfry: { n: 1, w: 1.5, h: 0.68, head: 'round' },
      clock: { r: 1.15 },
      quoins: 'bfab84',
      top: 'flat',
      color: '8f4f3d'
    },
    { t: 'bands', mass: 0, edges: 'all', ys: [7.9], h: 0.3, out: 0.12, color: 'bfab84' },
    { t: 'box', at: [0,14.2,16.4], size: [6.2,0.4,6.2], color: 'bfab84', deg: 0 },
    { t: 'box', at: [0,21.4,16.4], size: [6.2,0.4,6.2], color: 'bfab84', deg: 0 },
    { t: 'box', at: [0,21.8,19.15], size: [5.8,0.9,0.3], color: '8f4f3d', deg: 0 },
    { t: 'box', at: [0,21.8,13.649999999999999], size: [5.8,0.9,0.3], color: '8f4f3d', deg: 0 },
    { t: 'box', at: [-2.75,21.8,16.4], size: [0.3,0.9,5.2], color: '8f4f3d', deg: 0 },
    { t: 'box', at: [2.75,21.8,16.4], size: [0.3,0.9,5.2], color: '8f4f3d', deg: 0 },
    { t: 'box', at: [-2.65,21.8,13.749999999999998], size: [0.7,1.5,0.7], color: 'bfab84', deg: 0 },
    { t: 'turned', at: [-2.65,13.749999999999998], layers: [[23.3,0.45],[24.4,0.05]], n: 4, color: 'bfab84', deg: 45 },
    { t: 'box', at: [2.65,21.8,13.749999999999998], size: [0.7,1.5,0.7], color: 'bfab84', deg: 0 },
    { t: 'turned', at: [2.65,13.749999999999998], layers: [[23.3,0.45],[24.4,0.05]], n: 4, color: 'bfab84', deg: 45 },
    { t: 'box', at: [2.65,21.8,19.049999999999997], size: [0.7,1.5,0.7], color: 'bfab84', deg: 0 },
    { t: 'turned', at: [2.65,19.049999999999997], layers: [[23.3,0.45],[24.4,0.05]], n: 4, color: 'bfab84', deg: 45 },
    { t: 'box', at: [-2.65,21.8,19.049999999999997], size: [0.7,1.5,0.7], color: 'bfab84', deg: 0 },
    { t: 'turned', at: [-2.65,19.049999999999997], layers: [[23.3,0.45],[24.4,0.05]], n: 4, color: 'bfab84', deg: 45 }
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
