// Villa Kerylos: Villa of 1908 by Emmanuel Pontremoli after ancient Greek houses on Delos: cream cubic volumes round a columned courtyard, dark red shutters, roof terraces with wooden pergolas and a tower with a loggia.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'villa_kerylos',
  title: 'Villa Kerylos',
  anchor: [7.33387036,43.70330629],
  heading: -90,
  description: 'Villa of 1908 by Emmanuel Pontremoli after ancient Greek houses on Delos: cream cubic volumes round a columned courtyard, dark red shutters, roof terraces with wooden pergolas and a tower with a loggia.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -33.2,
    z: -17.7,
    step: 6,
    nx: 13,
    h: [-1.4,-0.8,-0.2,0.5,1.2,1.7,2,2.4,2.5,2.7,2.9,3.1,3.3,-1.5,-1,-0.5,0.1,0.8,1.3,1.8,2.3,2.7,3,3.3,3.5,3.7,-1.6,-1.3,-1.1,-0.7,-0.2,0.4,1.1,1.8,2.5,3.3,3.6,4,4.1,-1.7,-1.7,-1.7,-1.5,-1.2,-0.5,0.4,1.4,2.4,3.5,4,4.4,4.6,-1.7,-1.8,-1.9,-1.8,-1.6,-1.1,-0.3,0.6,1.6,2.6,3.3,3.9,4.3,-1.7,-1.9,-2.1,-2,-1.9,-1.5,-1,-0.3,0.6,1.5,2.3,3.1,3.7,-1.7,-1.8,-2,-2,-1.9,-1.8,-1.5,-1.1,-0.4,0.3,1.1,2,2.9,-1.6,-1.6,-1.7,-1.7,-1.7,-1.7,-1.8,-1.8,-1.4,-1.1,-0.2,0.7,1.7]
  }
};

const design = {
  front: 11,
  tone: { wall: 'efe9dc', trim: 'e2d8c4', roof: 'b0523a', base: 'c9bca2', glass: '4a4444', door: '7e3529', gold: '8a4636' },
  mat: { wall: 'stucco', trim: 'stone_limestone', roof: 'tile_ceramic', base: 'stone_limestone' },
  masses: [
    {
      of: {
        ring: [[-28.9,-12.8],[-27.2,5.2],[-28.5,5.4],[-27.8,13.6],[-19.4,12.7],[-19.6,11.7],[-14.2,11.2],[-13.8,13.8],[0.7,12.5],[0.5,9.9],[-1.9,10.1],[-2.6,3],[-0.6,2.8],[-1.1,-1.1],[-4.3,-8.6],[-4.5,-10.6],[-21.1,-8.9],[-21.6,-13.4]],
        holes: [[[-17,0],[-12.6,-0.4],[-12.9,-5.2],[-17.3,-4.8]]]
      },
      h: 10.6,
      floors: [4,3.2,3.4],
      face: {
        bay: 4.4,
        w: 1.15,
        h: 0.56,
        lights: [2,4],
        surround: 'flat',
        frame: '8c3f30',
        trim: 'e2d8c4',
        shutters: { color: '7a2a24', kind: 'louvre' }
      },
      base: { h: 0.8, out: 0.08 },
      cornice: 'simple',
      corniceColor: 'cbbba0',
      roof: { type: 'flat', parapet: 0.7, coping: 'cbbba0', color: 'd3c9b4' }
    },
    {
      of: { ring: [[-1.1,-1.1],[21.4,-3.3],[27.4,-5],[28.5,-9.7],[11.5,-8.5],[-4.3,-8.6]] },
      h: 6.8,
      floors: 2,
      face: {
        bay: 4,
        w: 1.05,
        h: 0.5,
        lights: [2,3],
        surround: 'flat',
        frame: '8c3f30',
        shutters: { color: '7a2a24', kind: 'louvre' }
      },
      base: { h: 0.6 },
      cornice: 'simple',
      corniceColor: 'cbbba0',
      roof: { type: 'hip', pitch: 14, over: 0.35 }
    },
    {
      of: { ring: [[-12.6,7.6],[0.2,6.5],[-0.4,-0.6],[-13.2,0.5]] },
      y: 10.6,
      h: 3.6,
      floors: 1,
      face: {
        bay: 3.4,
        w: 0.95,
        h: 0.42,
        lights: [2,2],
        surround: 'flat',
        frame: '8c3f30',
        shutters: { color: '7a2a24', kind: 'louvre' }
      },
      cornice: 'simple',
      corniceColor: 'cbbba0',
      roof: { type: 'flat', color: 'd3c9b4' }
    },
    {
      of: { ring: [[-5.6,13.04],[0.62,12.5],[0.1,6.4],[-6.1,7]] },
      y: 10.6,
      h: 3.6,
      floors: 1,
      face: {
        bay: 9,
        w: 2,
        h: 0.5,
        lights: [3,2],
        surround: 'flat',
        frame: '8c3f30',
        shutters: { color: '7a2a24', kind: 'louvre' }
      },
      cornice: 'simple',
      corniceColor: 'cbbba0',
      roof: { type: 'flat', color: 'd3c9b4' }
    },
    {
      of: { rect: [-23.6,-9.6,5,4.6,-5] },
      y: 10.6,
      h: 2.8,
      floors: 1,
      face: { bay: 4, w: 0.9, h: 0.5, lights: [2,3], shutters: { color: '7a2a24', kind: 'louvre' } },
      roof: { type: 'hip', pitch: 16, over: 0.4 }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'wall',
      at: [[0.05,14.2,11.9,1.1,2.9,1.1,-5],[-5.1,14.2,12.35,1,2.9,1.1,-5],[-0.35,14.2,7.2,0.9,2.9,1,-5],[-12.1,14.2,6.95,1,2.9,1.1,-5],[-0.9,14.2,0,1,2.9,1.1,-5],[-12.6,14.2,1,1,2.9,1.1,-5],[-6.6,14.2,6.6,0.8,2.9,0.8,-5],[-6.8,14.2,3.4,5,2.9,5,-5]]
    },
    { t: 'boxes', slot: 'roof', color: 'a34a35', at: [[-6.5,17.1,3.6,14.9,0.3,9.2,-5],[-2.7,17.13,9.9,7.9,0.3,7.4,-5]] },
    {
      near: 2,
      t: 'boxes',
      slot: 'trim',
      color: '8a3f2e',
      at: [[-2.6,14.95,12.85,4.4,0.12,0.12,-5],[-2.6,14.55,12.85,4.4,0.08,0.08,-5],[-9.4,14.95,7.35,4.6,0.12,0.12,-5],[-9.4,14.55,7.35,4.6,0.08,0.08,-5],[-6.8,14.95,0.2,10,0.12,0.12,-5]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: '8a3f2e',
      at: [[-11.691,14.2,7.6,0.08,0.8,0.08,-5],[-11.123,14.2,7.551,0.08,0.8,0.08,-5],[-10.556,14.2,7.501,0.08,0.8,0.08,-5],[-9.988,14.2,7.451,0.08,0.8,0.08,-5],[-9.42,14.2,7.402,0.08,0.8,0.08,-5],[-8.852,14.2,7.352,0.08,0.8,0.08,-5],[-8.284,14.2,7.302,0.08,0.8,0.08,-5],[-7.716,14.2,7.253,0.08,0.8,0.08,-5],[-7.149,14.2,7.203,0.08,0.8,0.08,-5]]
    },
    {
      t: 'boxes',
      slot: 'wall',
      at: [[-27.2,11.3,12.8,0.7,2.1,0.7,-5],[-23.7,11.3,12.5,0.7,2.1,0.7,-5],[-20.1,11.3,12.15,0.7,2.1,0.7,-5],[-27.7,11.3,6.6,0.7,2.1,0.7,-5],[-20.5,11.3,6,0.7,2.1,0.7,-5],[-24,11.3,6.3,0.7,2.1,0.7,-5]]
    },
    {
      t: 'boxes',
      slot: 'roof',
      color: 'a34a35',
      at: [[-23.85,13.4,12.55,9.4,0.24,0.3,-5],[-24.2,13.4,6.3,9.4,0.24,0.3,-5]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'roof',
      color: 'a34a35',
      at: [[-28.383,13.65,9.783,0.16,0.18,7.8,-5],[-27.507,13.65,9.707,0.16,0.18,7.8,-5],[-26.63,13.65,9.63,0.16,0.18,7.8,-5],[-25.753,13.65,9.553,0.16,0.18,7.8,-5],[-24.877,13.65,9.477,0.16,0.18,7.8,-5],[-24,13.65,9.4,0.16,0.18,7.8,-5],[-23.123,13.65,9.323,0.16,0.18,7.8,-5],[-22.247,13.65,9.247,0.16,0.18,7.8,-5],[-21.37,13.65,9.17,0.16,0.18,7.8,-5],[-20.493,13.65,9.093,0.16,0.18,7.8,-5],[-19.617,13.65,9.017,0.16,0.18,7.8,-5]]
    },
    { near: 2, t: 'column', at: [-16.4,-0.6], y: 0, h: 5, r: 0.28, order: 'doric' },
    { near: 2, t: 'column', at: [-14.9,-0.7], y: 0, h: 5, r: 0.28, order: 'doric' },
    { near: 2, t: 'column', at: [-13.3,-0.9], y: 0, h: 5, r: 0.28, order: 'doric' },
    { near: 2, t: 'column', at: [-13.4,-2.8], y: 0, h: 5, r: 0.28, order: 'doric' },
    { near: 2, t: 'column', at: [-13.5,-4.6], y: 0, h: 5, r: 0.28, order: 'doric' },
    { near: 2, t: 'column', at: [-15,-4.5], y: 0, h: 5, r: 0.28, order: 'doric' },
    { near: 2, t: 'column', at: [-16.6,-4.3], y: 0, h: 5, r: 0.28, order: 'doric' },
    { near: 2, t: 'column', at: [-16.5,-2.5], y: 0, h: 5, r: 0.28, order: 'doric' },
    { near: 2, t: 'relief', mass: 0, edge: 7, x: 12.2, y: 5, w: 2.1, h: 3.4, d: 0.05, color: 'dccfb8' },
    {
      near: 2,
      t: 'window',
      mass: 0,
      edge: 7,
      x: 12.2,
      y: 5.2,
      w: 1.5,
      h: 3,
      head: 'flat',
      lights: [2,5],
      frame: '8c3f30',
      d: 0.06
    },
    { near: 2, t: 'balcony', mass: 0, edge: 7, x: 12.2, y: 5, w: 2.3, depth: 0.7 },
    { near: 2, t: 'relief', mass: 0, edge: 7, x: 4.6, y: 5, w: 2.1, h: 3.4, d: 0.05, color: 'dccfb8' },
    {
      near: 2,
      t: 'window',
      mass: 0,
      edge: 7,
      x: 4.6,
      y: 5.2,
      w: 1.5,
      h: 3,
      head: 'flat',
      lights: [2,5],
      frame: '8c3f30',
      d: 0.06
    },
    { near: 2, t: 'balcony', mass: 0, edge: 7, x: 4.6, y: 5, w: 2.3, depth: 0.7 },
    { near: 2, t: 'relief', mass: 0, edge: 3, x: 4.3, y: 5, w: 2.3, h: 3.4, d: 0.05, color: 'dccfb8' },
    {
      near: 2,
      t: 'window',
      mass: 0,
      edge: 3,
      x: 4.3,
      y: 5.2,
      w: 1.7,
      h: 3,
      head: 'flat',
      lights: [2,5],
      frame: '8c3f30',
      d: 0.06
    },
    { near: 2, t: 'balcony', mass: 0, edge: 3, x: 4.3, y: 5, w: 2.5, depth: 0.7 },
    { near: 1, t: 'boxes', slot: 'roof', color: 'a34a35', at: [[-10.8,3.6,13.9,4,0.16,1.4,-5]] }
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
