// St. James's Cathedral, Riga: Red brick church with green copper roofs and a square brick west tower carrying a very tall copper spire with clocks.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_james_s_cathedral_riga',
  title: 'St. James\'s Cathedral, Riga',
  anchor: [24.1047222,56.9508154],
  heading: 97,
  description: 'Red brick church with green copper roofs and a square brick west tower carrying a very tall copper spire with clocks.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -18,
    z: -31.1,
    step: 6,
    nx: 8,
    h: [-0.8,-0.4,-0.1,0.2,0.4,0.7,0.7,0.8,-0.8,-0.4,-0.1,0.1,0.4,0.6,0.7,0.8,-0.8,-0.5,-0.2,0.1,0.3,0.5,0.6,0.8,-0.8,-0.5,-0.2,0.1,0.3,0.5,0.6,0.7,-0.8,-0.5,-0.2,0,0.3,0.4,0.5,0.6,-0.8,-0.5,-0.3,0,0.2,0.4,0.5,0.6,-0.8,-0.5,-0.3,0,0.2,0.4,0.5,0.6,-0.9,-0.6,-0.3,-0.1,0.2,0.4,0.5,0.6,-1,-0.7,-0.4,-0.2,0.1,0.3,0.4,0.6,-1.1,-0.8,-0.5,-0.3,0,0.2,0.3,0.5,-1.2,-0.8,-0.6,-0.3,0,0.2,0.3,0.4,-1.2,-0.9,-0.6,-0.4,-0.1,0.1,0.3,0.3]
  }
};

const design = {
  front: 0,
  gutter: false,
  tone: { wall: '94503c', trim: 'cdbfa6', roof: '6e9a86', base: '8b8175', glass: '343e48', door: '3f2a1e', wall2: 'c9b79c' },
  mat: { wall: 'brick', wall2: 'stucco', roof: 'metal_copper', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0.3,6.3,26.4,34,0] },
      h: 11.5,
      floors: 1,
      face: { style: 'gothic', bay: 6.8, w: 1.9, h: 0.68, sillAt: 0.2, lights: [2,3] },
      base: { h: 0.9, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.3 }
    },
    {
      of: { rect: [-0.1,1.5,13.4,34.5,0] },
      y: 11.4,
      h: 6.2,
      floors: 1,
      face: { style: 'gothic', bay: 6.8, w: 1.2, h: 0.6 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.35 }
    },
    {
      of: { rect: [-1.6,-18.2,18.4,15.4,0] },
      h: 12.5,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 1.7, h: 0.72, sillAt: 0.2, lights: [2,3] },
      base: { h: 0.9, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 49, dir: 90, over: 0.3, verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-0.5,19.5,11.4,11.4,0] },
      h: 35,
      floors: [13,7.5,7.5,7],
      slot: 'wall',
      face: { style: 'arched', bay: 3.6, w: 1.6, h: 0.74, surround: 'arch', trim: 'cdbfa6', rows: { "0": 'blank' } },
      courses: [1,2,3],
      base: { h: 1.2, out: 0.2 },
      cornice: 'corbel',
      quoins: false,
      roof: { type: 'flat', parapet: 0.5, coping: 'cdbfa6' },
      y: 0.03
    }
  ],
  parts: [
    { t: 'buttresses', mass: 0, edges: 'all', bay: 6.8, w: 1, d: 1.1, h: 10.5 },
    { t: 'buttresses', mass: 2, edges: 'all', bay: 5, w: 1, d: 1.2, h: 12 },
    {
      t: 'turned',
      at: [-0.5,19.5],
      n: 8,
      deg: 22.5,
      layers: [[35.4,6],[38.6,4.3],[46,3.5],[47.5,3.6],[74,0.55],[76,0.9],[77.5,0.08]],
      slot: 'roof'
    },
    { t: 'clock', at: [-0.5,24.25], deg: 0, y: 39.3, r: 1.55 },
    { t: 'clock', at: [4.25,19.5], deg: -90, y: 39.3, r: 1.55 },
    { t: 'clock', at: [-5.25,19.5], deg: 90, y: 39.3, r: 1.55 },
    { t: 'clock', at: [-0.5,14.75], deg: -180, y: 39.3, r: 1.55 },
    { t: 'box', at: [-0.5,37.2,23.65], size: [3.9,3.9,1], slot: 'roof' },
    { t: 'box', at: [3.6500000000000004,37.2,19.5], size: [1,3.9,3.9], slot: 'roof' },
    { t: 'box', at: [-4.65,37.2,19.5], size: [1,3.9,3.9], slot: 'roof' },
    { t: 'box', at: [-0.5,37.2,15.35], size: [3.9,3.9,1], slot: 'roof' },
    { t: 'finial', at: [-0.5,19.5], y: 77, kind: 'cross', h: 2.4 },
    { t: 'portal', mass: 3, edge: 0, w: 4.6, h: 5.2, d: 0.6, rise: 1.6, doorW: 2.4, doorH: 3.6, roofColor: '8b8175' }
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
