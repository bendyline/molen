// Pulteney Bridge: A Georgian stone bridge over the Avon that carries a street between two rows of small shops. Three equal arches stand below, and a pedimented pavilion with a Venetian window marks the middle.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pulteney_bridge',
  title: 'Pulteney Bridge',
  anchor: [-2.35791452,51.3830331],
  heading: -30.96376,
  description: 'A Georgian stone bridge over the Avon that carries a street between two rows of small shops. Three equal arches stand below, and a pedimented pavilion with a Venetian window marks the middle.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  masses: [
    {
      of: { rect: [0,7,40,3.7,0] },
      y: 0.02,
      h: 6.4,
      floors: [3.8,2.6],
      face: {
        bay: 3.1,
        w: 1.05,
        h: 0.5,
        sillAt: 0.24,
        lights: [3,3],
        surround: 'none',
        edge: 0.9,
        rows: { "1": { h: 0.26, w: 0.95, sillAt: 0.42, lights: [2,1] } }
      },
      faces: {
        "2": {
          style: 'georgian',
          bay: 3.1,
          w: 1.05,
          h: 0.62,
          surround: 'none',
          rows: { "0": { style: 'shop', bay: 4.2, w: 3.6, frame: '35513f', trim: '35513f' } }
        }
      },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.2 }
    },
    {
      of: { rect: [-2.3,-6.95,45.6,4.3,0] },
      y: 0.03,
      h: 6.4,
      floors: [3.8,2.6],
      face: {
        bay: 3.1,
        w: 1.05,
        h: 0.5,
        sillAt: 0.24,
        lights: [3,3],
        surround: 'none',
        edge: 0.9,
        rows: { "1": { h: 0.26, w: 0.95, sillAt: 0.42, lights: [2,1] } }
      },
      faces: {
        "0": {
          style: 'georgian',
          bay: 3.1,
          w: 1.05,
          h: 0.62,
          surround: 'none',
          rows: { "0": { style: 'shop', bay: 4.2, w: 3.6, frame: '35513f', trim: '35513f' } }
        }
      },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.2 }
    },
    {
      of: { rect: [0,7.05,8.6,4.1,0] },
      y: 0.04,
      h: 7.3,
      floors: [3.8,3.5],
      face: 'blank',
      faces: {
        "2": {
          style: 'georgian',
          bay: 3.1,
          w: 1.05,
          h: 0.62,
          surround: 'none',
          rows: { "0": { style: 'shop', bay: 4.2, w: 3.6, frame: '35513f', trim: '35513f' } }
        }
      },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'gable', dir: 90, rise: 2.1, over: 0.3, verge: 'coped' }
    },
    {
      of: { rect: [0,-7.05,8.6,4.5,0] },
      y: 0.05,
      h: 7.3,
      floors: [3.8,3.5],
      face: 'blank',
      faces: {
        "0": {
          style: 'georgian',
          bay: 3.1,
          w: 1.05,
          h: 0.62,
          surround: 'none',
          rows: { "0": { style: 'shop', bay: 4.2, w: 3.6, frame: '35513f', trim: '35513f' } }
        }
      },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'gable', dir: 90, rise: 2.1, over: 0.3, verge: 'coped' }
    },
    {
      of: { rect: [-17.6,7.05,4.7,4,0] },
      y: 0.06,
      h: 7,
      floors: [3.8,3.2],
      face: 'blank',
      faces: {
        "2": {
          style: 'georgian',
          bay: 3.1,
          w: 1.05,
          h: 0.62,
          surround: 'none',
          rows: { "0": { style: 'shop', bay: 4.2, w: 3.6, frame: '35513f', trim: '35513f' } }
        }
      },
      cornice: 'simple',
      roof: { type: 'dome', rise: 1.7 }
    },
    {
      of: { rect: [17.6,7.05,4.7,4,0] },
      y: 0.06999999999999999,
      h: 7,
      floors: [3.8,3.2],
      face: 'blank',
      faces: {
        "2": {
          style: 'georgian',
          bay: 3.1,
          w: 1.05,
          h: 0.62,
          surround: 'none',
          rows: { "0": { style: 'shop', bay: 4.2, w: 3.6, frame: '35513f', trim: '35513f' } }
        }
      },
      cornice: 'simple',
      roof: { type: 'dome', rise: 1.7 }
    }
  ],
  tone: { wall: 'c9b184', trim: 'd6c194', roof: '6b7076', base: 'b39d74', glass: '39424a', door: '35513f', wall2: '35513f' },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', base: 'stone_limestone', roof: 'slate' },
  parts: [
    {
      t: 'archbridge',
      at: [0,-0.15],
      len: 50.15,
      w: 17.6,
      y: 0,
      drop: 10,
      spans: [[-13.4,11.4,5.3,1.3],[0,11.4,5.3,1.3],[13.4,11.4,5.3,1.3]],
      ring: 0.7,
      cutwaters: 4,
      parapet: false,
      color: 'c9b184',
      ringColor: 'd6c194',
      deck: '6f6d6a'
    },
    { t: 'window', mass: 2, edge: 0, y: 1.2, w: 1.7, h: 4.1, head: 'round', lights: [4,7] },
    { t: 'window', mass: 2, edge: 0, x: 2.55, y: 1.2, w: 0.95, h: 2.9, head: 'flat', lights: [2,5] },
    { t: 'window', mass: 2, edge: 0, x: 6.05, y: 1.2, w: 0.95, h: 2.9, head: 'flat', lights: [2,5] },
    { t: 'window', mass: 3, edge: 2, y: 1.2, w: 1.7, h: 4.1, head: 'round', lights: [4,7] },
    { t: 'window', mass: 3, edge: 2, x: 2.55, y: 1.2, w: 0.95, h: 2.9, head: 'flat', lights: [2,5] },
    { t: 'window', mass: 3, edge: 2, x: 6.05, y: 1.2, w: 0.95, h: 2.9, head: 'flat', lights: [2,5] },
    { t: 'window', mass: 4, edge: 0, y: 1.1, w: 1.5, h: 3.6, head: 'round', lights: [4,6] },
    { t: 'window', mass: 5, edge: 0, y: 1.1, w: 1.5, h: 3.6, head: 'round', lights: [4,6] },
    {
      t: 'chimneys',
      at: [[-9.5,6.6,9.4,1.3,0.7],[9.5,6.6,9.4,1.3,0.7],[-12,-6.8,9.4,1.3,0.7],[11,-6.8,9.4,1.3,0.7]],
      color: 'c9b184'
    }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
