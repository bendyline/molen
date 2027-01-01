// Geldrop Castle: Geldrop Castle: a long brick house on a stone plinth beside its moat, with a west pavilion under a dormered slate roof, a tall steep main roof with coped gables, and white windows with dark shutters.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'geldrop_castle',
  title: 'Geldrop Castle',
  anchor: [5.5596185,51.4250719],
  heading: 354,
  description: 'Geldrop Castle: a long brick house on a stone plinth beside its moat, with a west pavilion under a dormered slate roof, a tall steep main roof with coped gables, and white windows with dark shutters.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -21.8,
    z: -17.2,
    step: 6,
    nx: 9,
    h: [-1.1,-1,-0.9,-0.9,-0.8,-0.6,-0.4,-0.3,-0.1,-0.8,-0.8,-0.7,-0.6,-0.5,-0.3,-0.2,0,0.1,-0.6,-0.5,-0.4,-0.3,-0.2,0,0.1,0.2,0.4,-0.3,-0.3,-0.2,0,0.1,0.2,0.3,0.5,0.6,-0.1,0,0.1,0.2,0.3,0.5,0.6,0.7,0.8,0.1,0.2,0.3,0.4,0.6,0.8,0.9,1,1.1,0.4,0.4,0.6,0.7,0.9,1.1,1.2,1.3,1.4]
  }
};

const design = {
  front: 0,
  tone: { wall: '93604a', trim: 'd8d2c2', roof: '3f434a', base: '8a8276', glass: '39444c', door: '3a3026' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_limestone', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [-13.1,5,8.6,12.7,0] },
      h: 9.2,
      floors: [1.5,3.9,3.8],
      face: {
        style: 'classical',
        bay: 3,
        w: 1.25,
        h: 0.6,
        lights: [2,3],
        surround: 'flat',
        trim: 'e6e2d6',
        frame: 'eeeae0',
        n: 2,
        rows: { "0": 'blank' },
        shutters: { color: '3a3f3a', kind: 'board' }
      },
      faces: { "1": 'blank' },
      base: { h: 1.5, out: 0.12 },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'mansard', lower: 1.3, lowerRise: 2.4, upper: 24, over: 0.35 }
    },
    {
      of: { rect: [-0.9,5,15.8,12.5,0] },
      h: 8.8,
      floors: [1.5,3.7,3.6],
      face: {
        style: 'classical',
        bay: 3,
        w: 1.25,
        h: 0.6,
        lights: [2,3],
        surround: 'flat',
        trim: 'e6e2d6',
        frame: 'eeeae0',
        rows: { "0": 'blank' },
        shutters: { color: '3a3f3a', kind: 'board' }
      },
      base: { h: 1.5, out: 0.12 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 50, dir: 0, verge: 'coped', over: 0.3 }
    },
    {
      of: { rect: [10,4.8,6,12.8,0] },
      y: 0.02,
      h: 9,
      floors: [1.5,3.8,3.7],
      face: {
        style: 'classical',
        bay: 3,
        w: 1.25,
        h: 0.6,
        lights: [2,3],
        surround: 'flat',
        trim: 'e6e2d6',
        frame: 'eeeae0',
        rows: { "0": 'blank' },
        shutters: { color: '3a3f3a', kind: 'board' }
      },
      base: { h: 1.5, out: 0.12 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 58, dir: 90, verge: 'coped', over: 0.3 }
    },
    {
      of: { rect: [14,-4.6,6.7,16.6,0] },
      h: 8.6,
      floors: [1.5,3.6,3.5],
      face: {
        style: 'classical',
        bay: 3,
        w: 1.25,
        h: 0.6,
        lights: [2,3],
        surround: 'flat',
        trim: 'e6e2d6',
        frame: 'eeeae0',
        rows: { "0": 'blank' },
        shutters: { color: '3a3f3a', kind: 'board' }
      },
      base: { h: 1.5, out: 0.12 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 52, dir: 90, verge: 'coped', over: 0.3 }
    },
    {
      of: { rect: [10.6,12.6,5,2.4,0] },
      h: 5,
      floors: 1,
      face: 'blank',
      base: { h: 1.5 },
      roof: { type: 'shed', pitch: 30, down: 90 }
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, edge: 0, n: 2, w: 1.3, h: 1.5, in: 0.2, roof: 'round' },
    { t: 'relief', mass: 0, edge: 0, x: 1.8199999999999998, y: 2.35, w: 0.6, h: 2.2, d: 0.1, color: '26332c' },
    { t: 'relief', mass: 0, edge: 0, x: 3.78, y: 2.35, w: 0.6, h: 2.2, d: 0.1, color: '26332c' },
    { t: 'relief', mass: 0, edge: 0, x: 1.8199999999999998, y: 6.2, w: 0.6, h: 2, d: 0.1, color: '26332c' },
    { t: 'relief', mass: 0, edge: 0, x: 3.78, y: 6.2, w: 0.6, h: 2, d: 0.1, color: '26332c' },
    { t: 'relief', mass: 0, edge: 0, x: 4.82, y: 2.35, w: 0.6, h: 2.2, d: 0.1, color: '26332c' },
    { t: 'relief', mass: 0, edge: 0, x: 6.779999999999999, y: 2.35, w: 0.6, h: 2.2, d: 0.1, color: '26332c' },
    { t: 'relief', mass: 0, edge: 0, x: 4.82, y: 6.2, w: 0.6, h: 2, d: 0.1, color: '26332c' },
    { t: 'relief', mass: 0, edge: 0, x: 6.779999999999999, y: 6.2, w: 0.6, h: 2, d: 0.1, color: '26332c' },
    { t: 'relief', mass: 1, edge: 0, x: 0.9199999999999999, y: 2.3, w: 0.6, h: 2.15, d: 0.1, color: '26332c' },
    { t: 'relief', mass: 1, edge: 0, x: 2.88, y: 2.3, w: 0.6, h: 2.15, d: 0.1, color: '26332c' },
    { t: 'relief', mass: 1, edge: 0, x: 0.9199999999999999, y: 5.95, w: 0.6, h: 2, d: 0.1, color: '26332c' },
    { t: 'relief', mass: 1, edge: 0, x: 2.88, y: 5.95, w: 0.6, h: 2, d: 0.1, color: '26332c' },
    { t: 'relief', mass: 1, edge: 0, x: 3.9200000000000004, y: 2.3, w: 0.6, h: 2.15, d: 0.1, color: '26332c' },
    { t: 'relief', mass: 1, edge: 0, x: 5.880000000000001, y: 2.3, w: 0.6, h: 2.15, d: 0.1, color: '26332c' },
    { t: 'relief', mass: 1, edge: 0, x: 3.9200000000000004, y: 5.95, w: 0.6, h: 2, d: 0.1, color: '26332c' },
    { t: 'relief', mass: 1, edge: 0, x: 5.880000000000001, y: 5.95, w: 0.6, h: 2, d: 0.1, color: '26332c' },
    { t: 'relief', mass: 1, edge: 0, x: 6.92, y: 2.3, w: 0.6, h: 2.15, d: 0.1, color: '26332c' },
    { t: 'relief', mass: 1, edge: 0, x: 8.88, y: 2.3, w: 0.6, h: 2.15, d: 0.1, color: '26332c' },
    { t: 'relief', mass: 1, edge: 0, x: 6.92, y: 5.95, w: 0.6, h: 2, d: 0.1, color: '26332c' },
    { t: 'relief', mass: 1, edge: 0, x: 8.88, y: 5.95, w: 0.6, h: 2, d: 0.1, color: '26332c' },
    { t: 'relief', mass: 1, edge: 0, x: 9.92, y: 2.3, w: 0.6, h: 2.15, d: 0.1, color: '26332c' },
    { t: 'relief', mass: 1, edge: 0, x: 11.88, y: 2.3, w: 0.6, h: 2.15, d: 0.1, color: '26332c' },
    { t: 'relief', mass: 1, edge: 0, x: 9.92, y: 5.95, w: 0.6, h: 2, d: 0.1, color: '26332c' },
    { t: 'relief', mass: 1, edge: 0, x: 11.88, y: 5.95, w: 0.6, h: 2, d: 0.1, color: '26332c' },
    { t: 'relief', mass: 1, edge: 0, x: 12.92, y: 2.3, w: 0.6, h: 2.15, d: 0.1, color: '26332c' },
    { t: 'relief', mass: 1, edge: 0, x: 14.88, y: 2.3, w: 0.6, h: 2.15, d: 0.1, color: '26332c' },
    { t: 'relief', mass: 1, edge: 0, x: 12.92, y: 5.95, w: 0.6, h: 2, d: 0.1, color: '26332c' },
    { t: 'relief', mass: 1, edge: 0, x: 14.88, y: 5.95, w: 0.6, h: 2, d: 0.1, color: '26332c' },
    { t: 'balcony', mass: 0, edge: 0, x: 5.8, w: 2.6, depth: 0.7, y: 1.4 },
    {
      t: 'chimneys',
      at: [[-16,2,15,1,0.8],[-6,5,17.4,1.2,0.8],[5.5,5,17.4,1.2,0.8],[14,-11,15.6,0.8,1]],
      color: '8b5844'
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
