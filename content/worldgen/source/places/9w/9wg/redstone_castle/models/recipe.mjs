// Redstone Castle: Redstone Castle in the Crystal River valley: a long irregular mansion with a red sandstone ground storey, sage green upper floors with white windows, brown hipped roofs with dormers, a polygonal white-windowed tower and tall red stone chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'redstone_castle',
  title: 'Redstone Castle',
  anchor: [-107.2416786,39.1691397],
  heading: -1.99,
  description: 'Redstone Castle in the Crystal River valley: a long irregular mansion with a red sandstone ground storey, sage green upper floors with white windows, brown hipped roofs with dormers, a polygonal white-windowed tower and tall red stone chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '8a5a4c', wall2: '8e9686', trim: 'e2ded2', roof: '6e524c', base: '6e4c42', glass: '38424a', door: '4a3226' },
  mat: {
    wall: 'stone_sandstone',
    wall2: 'wood_painted_shingle',
    roof: 'shingle_asphalt',
    trim: 'wood_painted_lap',
    base: 'stone_sandstone'
  },
  masses: [
    {
      of: { rect: [-19,0,15,11,0] },
      y: 0,
      h: 4.2,
      floors: 1,
      face: { style: 'arched', bay: 3.2, w: 1.7, h: 0.55, head: 'segment', surround: 'none', frame: 'e2ded2', lights: [3,2] },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-19,0,15,11,0] },
      y: 4.2,
      h: 3.6,
      floors: 1,
      color: '8e9686',
      face: {
        style: 'victorian',
        bay: 2.9,
        w: 1.5,
        h: 0.55,
        head: 'flat',
        surround: 'flat',
        trim: 'e2ded2',
        frame: 'e2ded2',
        lights: [2,2]
      },
      base: false,
      cornice: 'eaves',
      corniceColor: 'e2ded2',
      slot: 'wall2',
      roof: { type: 'hip', pitch: 34, over: 0.8 }
    },
    {
      of: { rect: [-5,-1,15,13,0] },
      y: 0.01,
      h: 4.2,
      floors: 1,
      face: { style: 'arched', bay: 3.2, w: 1.7, h: 0.55, head: 'segment', surround: 'none', frame: 'e2ded2', lights: [3,2] },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-5,-1,15,13,0] },
      y: 4.21,
      h: 4.6,
      floors: 1,
      color: '8e9686',
      face: {
        style: 'victorian',
        bay: 2.9,
        w: 1.5,
        h: 0.55,
        head: 'flat',
        surround: 'flat',
        trim: 'e2ded2',
        frame: 'e2ded2',
        lights: [2,2]
      },
      base: false,
      cornice: 'eaves',
      corniceColor: 'e2ded2',
      slot: 'wall2',
      roof: { type: 'hip', pitch: 42, over: 0.8 }
    },
    {
      of: { rect: [8,1,12,11,0] },
      y: 0.02,
      h: 4.2,
      floors: 1,
      face: { style: 'arched', bay: 3.2, w: 1.7, h: 0.55, head: 'segment', surround: 'none', frame: 'e2ded2', lights: [3,2] },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [8,1,12,11,0] },
      y: 4.22,
      h: 3.8,
      floors: 1,
      color: '8e9686',
      face: {
        style: 'victorian',
        bay: 2.9,
        w: 1.5,
        h: 0.55,
        head: 'flat',
        surround: 'flat',
        trim: 'e2ded2',
        frame: 'e2ded2',
        lights: [2,2]
      },
      base: false,
      cornice: 'eaves',
      corniceColor: 'e2ded2',
      slot: 'wall2',
      roof: { type: 'hip', pitch: 44, over: 0.8 }
    },
    {
      of: { rect: [25.5,-1,8,9,0] },
      y: 0.03,
      h: 4.2,
      floors: 1,
      face: { style: 'arched', bay: 3.2, w: 1.7, h: 0.55, head: 'segment', surround: 'none', frame: 'e2ded2', lights: [3,2] },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [25.5,-1,8,9,0] },
      y: 4.23,
      h: 2.4,
      floors: 1,
      color: '8e9686',
      face: {
        style: 'victorian',
        bay: 2.9,
        w: 1.5,
        h: 0.55,
        head: 'flat',
        surround: 'flat',
        trim: 'e2ded2',
        frame: 'e2ded2',
        lights: [2,2]
      },
      base: false,
      cornice: 'eaves',
      corniceColor: 'e2ded2',
      slot: 'wall2',
      roof: { type: 'hip', pitch: 35, over: 0.8 }
    },
    {
      of: { rect: [-12,-7,9,8,0] },
      y: 0.04,
      h: 12.4,
      floors: [4.2,4,4.2],
      color: 'a9aca0',
      face: {
        style: 'victorian',
        bay: 2.9,
        w: 1.5,
        h: 0.55,
        head: 'flat',
        surround: 'flat',
        trim: 'e2ded2',
        frame: 'e2ded2',
        lights: [2,2]
      },
      cornice: 'eaves',
      corniceColor: 'e2ded2',
      roof: { type: 'hip', pitch: 40, over: 0.8 }
    },
    {
      of: { circle: [17,3.2,4,8,22.5] },
      y: 0.05,
      h: 4.2,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.2,
        w: 1.1,
        h: 0.55,
        head: 'segment',
        surround: 'none',
        frame: 'e2ded2',
        lights: [3,2],
        n: 1
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [17,3.2,3.9,8,22.5] },
      y: 4.25,
      h: 6.6,
      floors: 2,
      color: 'dcd8cc',
      face: {
        style: 'victorian',
        bay: 2.9,
        w: 1.7,
        h: 0.66,
        head: 'flat',
        surround: 'flat',
        trim: 'e2ded2',
        frame: 'e2ded2',
        lights: [2,2],
        n: 1
      },
      base: false,
      cornice: 'eaves',
      corniceColor: 'e2ded2',
      roof: { type: 'cone', rise: 4.6, over: 0.7, finial: 'ball' }
    },
    {
      of: { rect: [13.5,-13,7,16,0] },
      y: 0.05,
      h: 4.2,
      floors: 1,
      face: { style: 'arched', bay: 3.2, w: 1.7, h: 0.55, head: 'segment', surround: 'none', frame: 'e2ded2', lights: [3,2] },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [13.5,-13,7,16,0] },
      y: 4.25,
      h: 2.4,
      floors: 1,
      color: '8e9686',
      face: {
        style: 'victorian',
        bay: 2.9,
        w: 1.5,
        h: 0.55,
        head: 'flat',
        surround: 'flat',
        trim: 'e2ded2',
        frame: 'e2ded2',
        lights: [2,2]
      },
      base: false,
      cornice: 'eaves',
      corniceColor: 'e2ded2',
      slot: 'wall2',
      roof: { type: 'hip', pitch: 35, over: 0.8 }
    }
  ],
  parts: [
    { t: 'dormers', mass: 1, edge: 0, n: 3, w: 1.5, h: 1.2, roof: 'shed' },
    { t: 'dormers', mass: 3, edge: 0, n: 2, w: 1.6, h: 1.2, roof: 'shed' },
    { t: 'dormers', mass: 8, edge: 0, n: 1, w: 3, h: 1.4, roof: 'hip' },
    { t: 'bay', mass: 3, edge: 0, x: 8.4, w: 4.2, depth: 1.2, y: 0, h: 3.6, shape: 'cant', floors: 1, roof: 'flat' },
    { t: 'gable', mass: 5, edge: 0, x: 3.4, w: 4.6, h: 1.4, rise: 2, out: 0.3 },
    { t: 'veranda', mass: 0, edge: 0, depth: 2, h: 2.6, floors: 1, color: 'e2ded2', order: 'square' },
    {
      t: 'chimneys',
      at: [[-25.6,-1,13.6,1.6,2.2],[-6,-3,17.2,1.8,1.4],[9,-1,15.4,2,1.4],[22,5,11.4,2.2,2]],
      color: '8a5a4c',
      from: 0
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
